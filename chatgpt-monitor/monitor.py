#!/usr/bin/env python3
"""
Rulează o listă de întrebări în ChatGPT (OpenAI Responses API + web search) și extrage:
  1. brand-urile / companiile menționate în răspuns
  2. URL-urile citate (url_citation din textul răspunsului)
  3. URL-urile consultate ca resursă (toate sursele căutate de web search)
  4. dacă SEOmonitor apare (în text, în brand-uri sau în URL-uri)

Utilizare:
  export OPENAI_API_KEY=sk-...
  python monitor.py questions.txt -o rezultate
Produce rezultate.csv (o linie / întrebare) și rezultate.json (detalii complete).
"""
import argparse
import csv
import json
import os
import re
import sys
import time
from urllib.parse import urlparse

from openai import OpenAI

ANSWER_MODEL = os.getenv("ANSWER_MODEL", "gpt-4.1")        # modelul care răspunde (cu web search)
EXTRACT_MODEL = os.getenv("EXTRACT_MODEL", "gpt-4.1-mini")  # modelul care extrage brand-urile
TARGET_PATTERN = re.compile(r"seo[\s\-_.]?monitor", re.IGNORECASE)
TARGET_DOMAIN = "seomonitor.com"

BRAND_SCHEMA = {
    "type": "object",
    "properties": {
        "brands": {
            "type": "array",
            "items": {"type": "string"},
            "description": "Brand-uri, companii, produse software sau servicii menționate, fără duplicate.",
        }
    },
    "required": ["brands"],
    "additionalProperties": False,
}


def clean_url(url: str) -> str:
    """Scoate parametrii de tracking (utm_*) ca să putem deduplica."""
    p = urlparse(url)
    query = "&".join(q for q in p.query.split("&") if q and not q.startswith("utm_"))
    return p._replace(query=query, fragment="").geturl()


def domain(url: str) -> str:
    return urlparse(url).netloc.lower().removeprefix("www.")


def dedupe(items):
    seen, out = set(), []
    for i in items:
        if i and i not in seen:
            seen.add(i)
            out.append(i)
    return out


def ask(client: OpenAI, question: str, country: str | None):
    tool = {"type": "web_search"}
    if country:
        tool["user_location"] = {"type": "approximate", "country": country}
    return client.responses.create(
        model=ANSWER_MODEL,
        input=question,
        tools=[tool],
        include=["web_search_call.action.sources"],
    )


def parse_response(resp):
    """Întoarce (text, citări[{url,title}], surse_consultate[url])."""
    data = resp.model_dump()
    text, citations, sources = "", [], []
    for item in data.get("output", []):
        if item.get("type") == "web_search_call":
            for s in (item.get("action") or {}).get("sources") or []:
                if s.get("url"):
                    sources.append(clean_url(s["url"]))
        elif item.get("type") == "message":
            for part in item.get("content", []):
                if part.get("type") == "output_text":
                    text += part.get("text", "")
                    for a in part.get("annotations", []):
                        if a.get("type") == "url_citation" and a.get("url"):
                            citations.append({"url": clean_url(a["url"]), "title": a.get("title", "")})
    # deduplicare citări după URL
    seen, uniq = set(), []
    for c in citations:
        if c["url"] not in seen:
            seen.add(c["url"])
            uniq.append(c)
    return text, uniq, dedupe(sources)


def extract_brands(client: OpenAI, text: str):
    if not text.strip():
        return []
    r = client.responses.create(
        model=EXTRACT_MODEL,
        instructions=(
            "Extrage din text toate brand-urile, companiile, produsele software și serviciile "
            "menționate (ex: Ahrefs, Semrush, SEOmonitor). Folosește numele canonic, fără duplicate. "
            "Nu include termeni generici sau nume de persoane."
        ),
        input=text,
        text={"format": {"type": "json_schema", "name": "brands", "schema": BRAND_SCHEMA, "strict": True}},
    )
    return json.loads(r.output_text)["brands"]


def check_target(text, brands, citations, sources):
    in_text = bool(TARGET_PATTERN.search(text))
    in_brands = any(TARGET_PATTERN.search(b) for b in brands)
    cited = [c["url"] for c in citations if TARGET_DOMAIN in domain(c["url"])]
    used = [u for u in sources if TARGET_DOMAIN in domain(u)]
    return {
        "mentioned_in_text": in_text or in_brands,
        "cited_url": bool(cited),
        "used_as_source": bool(used),
        "seomonitor_urls": dedupe(cited + used),
        "appears": in_text or in_brands or bool(cited) or bool(used),
    }


def process(client, question, country, retries=3):
    for attempt in range(retries):
        try:
            resp = ask(client, question, country)
            text, citations, sources = parse_response(resp)
            brands = extract_brands(client, text)
            return {
                "question": question,
                "answer": text,
                "brands": brands,
                "cited_urls": citations,
                "source_urls": sources,
                "seomonitor": check_target(text, brands, citations, sources),
            }
        except Exception as e:  # rate limit / erori de rețea
            wait = 2 ** (attempt + 1)
            print(f"  ! eroare ({e}); reîncerc în {wait}s", file=sys.stderr)
            time.sleep(wait)
    return {"question": question, "error": "failed after retries"}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("questions", help="fișier text, o întrebare pe linie (liniile cu # se ignoră)")
    ap.add_argument("-o", "--output", default="rezultate", help="prefix fișiere output")
    ap.add_argument("--country", default=None, help="cod țară ISO pentru web search, ex: RO, US")
    ap.add_argument("--delay", type=float, default=1.0, help="pauză între întrebări (secunde)")
    args = ap.parse_args()

    if not os.getenv("OPENAI_API_KEY"):
        sys.exit("Setează OPENAI_API_KEY în environment.")

    with open(args.questions, encoding="utf-8") as f:
        questions = [l.strip() for l in f if l.strip() and not l.startswith("#")]

    client = OpenAI()
    results = []
    for i, q in enumerate(questions, 1):
        print(f"[{i}/{len(questions)}] {q}")
        results.append(process(client, q, args.country))
        time.sleep(args.delay)

    with open(f"{args.output}.json", "w", encoding="utf-8") as f:
        json.dump(results, f, ensure_ascii=False, indent=2)

    with open(f"{args.output}.csv", "w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f)
        w.writerow(["intrebare", "brand_uri", "url_uri_citate", "url_uri_sursa",
                    "seomonitor_apare", "seomonitor_in_text", "seomonitor_url_citat",
                    "seomonitor_url_sursa", "seomonitor_urls"])
        for r in results:
            if "error" in r:
                w.writerow([r["question"], "ERROR"])
                continue
            s = r["seomonitor"]
            w.writerow([
                r["question"],
                " | ".join(r["brands"]),
                "\n".join(c["url"] for c in r["cited_urls"]),
                "\n".join(r["source_urls"]),
                "DA" if s["appears"] else "NU",
                s["mentioned_in_text"], s["cited_url"], s["used_as_source"],
                "\n".join(s["seomonitor_urls"]),
            ])

    hits = sum(1 for r in results if r.get("seomonitor", {}).get("appears"))
    print(f"\nGata. SEOmonitor apare în {hits}/{len(results)} răspunsuri. "
          f"Salvat: {args.output}.csv, {args.output}.json")


if __name__ == "__main__":
    main()
