#!/usr/bin/env python3
"""
Transformă rezultate.json (din monitor.py) într-o listă de oportunități de brand mentions.

Pentru fiecare URL citat/consultat de ChatGPT:
  - îl descarcă și verifică dacă e listicle / comparație / forum
  - detectează ce competitori sunt menționați pe pagină
  - verifică dacă SEOmonitor lipsește
  - exclude site-urile proprii ale competitorilor (nu pot fi "obținute" prin outreach)
  - calculează un scor de prioritate

Utilizare:
  python opportunities.py rezultate.json -o oportunitati
  python opportunities.py rezultate.json --competitors "Ahrefs,Semrush,SE Ranking,AccuRanker"
"""
import argparse
import csv
import json
import re
import sys
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import urlparse

import requests
from bs4 import BeautifulSoup

TARGET = re.compile(r"seo[\s\-_.]?monitor", re.I)
TARGET_DOMAIN = "seomonitor.com"
UA = {"User-Agent": "Mozilla/5.0 (compatible; BrandMentionResearch/1.0)"}

LISTICLE_RE = re.compile(
    r"\b(best|top|\d{1,2}\s+(best|top|free|tools|software|platforms|alternatives)|"
    r"alternatives?|vs\.?|versus|compar(e|ison)|review(s)?|roundup|cele mai bune|top \d+|"
    r"\d+\s+(tool|instrument|platform|solu))",
    re.I,
)
FORUM_DOMAINS = ("reddit.com", "quora.com", "news.ycombinator.com", "stackexchange.com",
                 "stackoverflow.com", "linkedin.com", "medium.com", "facebook.com")
SKIP_DOMAINS = ("google.com", "youtube.com", "wikipedia.org", "openai.com", "chatgpt.com")


def domain(url):
    return urlparse(url).netloc.lower().removeprefix("www.")


def slug(s):
    return re.sub(r"[^a-z0-9]", "", s.lower())


def fetch(url, timeout=15):
    try:
        r = requests.get(url, headers=UA, timeout=timeout)
        if r.status_code != 200 or "html" not in r.headers.get("content-type", ""):
            return None
        return r.text
    except requests.RequestException:
        return None


def analyze_page(html):
    soup = BeautifulSoup(html, "html.parser")
    for t in soup(["script", "style", "noscript"]):
        t.decompose()
    title = (soup.title.string or "").strip() if soup.title else ""
    h1 = soup.find("h1")
    h1 = h1.get_text(" ", strip=True) if h1 else ""
    headings = [h.get_text(" ", strip=True) for h in soup.find_all(["h2", "h3"])]
    text = soup.get_text(" ", strip=True)
    return {"title": title, "h1": h1, "headings": headings, "text": text}


def find_brands(text, brands):
    found = []
    for b in brands:
        if re.search(r"(?<![A-Za-z0-9])" + re.escape(b) + r"(?![A-Za-z0-9])", text, re.I):
            found.append(b)
    return found


def classify(url, page):
    d = domain(url)
    if any(d.endswith(f) for f in FORUM_DOMAINS):
        return "forum/community"
    signal = f"{page['title']} {page['h1']} {url}"
    n_tool_headings = sum(1 for h in page["headings"] if re.match(r"^(\d+[\.\)]|#\d+)", h)) 
    if LISTICLE_RE.search(signal) or n_tool_headings >= 3:
        return "listicle/comparatie"
    return "altele"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("results", help="rezultate.json generat de monitor.py")
    ap.add_argument("-o", "--output", default="oportunitati")
    ap.add_argument("--competitors", help="listă separată prin virgulă; implicit: toate brand-urile găsite")
    ap.add_argument("--workers", type=int, default=8)
    args = ap.parse_args()

    results = json.load(open(args.results, encoding="utf-8"))
    results = [r for r in results if "error" not in r]

    # brand-uri / competitori
    if args.competitors:
        competitors = [c.strip() for c in args.competitors.split(",") if c.strip()]
    else:
        seen = {}
        for r in results:
            for b in r["brands"]:
                if not TARGET.search(b):
                    seen.setdefault(b.lower(), b)
        competitors = list(seen.values())
    comp_slugs = {c: slug(c) for c in competitors}

    # agregare URL-uri
    urls = defaultdict(lambda: {"questions": set(), "cited": 0, "source": 0, "title_hint": ""})
    for r in results:
        for c in r["cited_urls"]:
            u = urls[c["url"]]
            u["questions"].add(r["question"]); u["cited"] += 1; u["title_hint"] = c.get("title", "")
        for s in r["source_urls"]:
            u = urls[s]
            u["questions"].add(r["question"]); u["source"] += 1

    todo = [u for u in urls if not any(domain(u).endswith(s) for s in SKIP_DOMAINS)]
    print(f"{len(todo)} URL-uri unice de analizat...")

    def work(url):
        html = fetch(url)
        return url, (analyze_page(html) if html else None)

    with ThreadPoolExecutor(args.workers) as ex:
        pages = dict(ex.map(work, todo))

    rows = []
    for url in todo:
        info, page = urls[url], pages[url]
        d = domain(url)
        owner = next((c for c, s in comp_slugs.items() if s and s in slug(d)), None)
        if TARGET_DOMAIN in d:
            continue
        if page is None:
            rows.append({"url": url, "domeniu": d, "tip": "nu s-a putut descarca", "titlu": info["title_hint"],
                         "competitori_pe_pagina": "", "seomonitor_pe_pagina": "?", "owner_competitor": owner or "",
                         "citat_de_ori": info["cited"], "sursa_de_ori": info["source"],
                         "nr_intrebari": len(info["questions"]), "scor": 0,
                         "intrebari": " | ".join(sorted(info["questions"]))})
            continue
        found = find_brands(page["text"], competitors)
        has_target = bool(TARGET.search(page["text"]))
        kind = classify(url, page)
        # scor: pagină terță, fără SEOmonitor, cu competitori, listicle, citată des
        score = 0
        if not owner and not has_target:
            score = (len(found) * 2
                     + (10 if kind == "listicle/comparatie" else 4 if kind == "forum/community" else 0)
                     + info["cited"] * 5 + info["source"] * 2 + len(info["questions"]) * 3)
            if not found:
                score = 0
        rows.append({"url": url, "domeniu": d, "tip": kind, "titlu": page["title"] or info["title_hint"],
                     "competitori_pe_pagina": ", ".join(found),
                     "seomonitor_pe_pagina": "DA" if has_target else "NU",
                     "owner_competitor": owner or "",
                     "citat_de_ori": info["cited"], "sursa_de_ori": info["source"],
                     "nr_intrebari": len(info["questions"]), "scor": score,
                     "intrebari": " | ".join(sorted(info["questions"]))})

    rows.sort(key=lambda r: r["scor"], reverse=True)
    if not rows:
        sys.exit("Nu am găsit URL-uri.")
    with open(f"{args.output}.csv", "w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        w.writeheader(); w.writerows(rows)

    opp = [r for r in rows if r["scor"] > 0]
    print(f"{len(opp)} oportunități (pagini terțe cu competitori, fără SEOmonitor). Salvat: {args.output}.csv")
    for r in opp[:10]:
        print(f"  [{r['scor']:>3}] {r['tip']:<20} {r['url']}  ({r['competitori_pe_pagina']})")


if __name__ == "__main__":
    main()
