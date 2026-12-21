#!/usr/bin/env python3
"""Caută termeni interzisi în .md, .csv, .txt, .py, .js, .docx, .pptx, .xlsx.
Folosire: python3 -I verifica_confidential.py director nume-interzise.txt
(nume-interzise.txt: un termen pe linie; nu îl pune în repo)."""
import os, re, sys, zipfile
root, listf = sys.argv[1], sys.argv[2]
terms = [t.strip() for t in open(listf, encoding="utf-8") if t.strip()]
rx = re.compile("|".join(r"\b%s\b" % re.escape(t) for t in terms), re.I)
hits = 0
for dp, _, fs in os.walk(root):
    if ".git" in dp: continue
    for f in fs:
        p = os.path.join(dp, f)
        try:
            if f.endswith((".docx", ".pptx", ".xlsx")):
                z = zipfile.ZipFile(p)
                t = " ".join(z.read(n).decode("utf-8", "ignore") for n in z.namelist() if n.endswith(".xml"))
            elif f.endswith((".md", ".csv", ".txt", ".py", ".js", ".php", ".json")):
                t = open(p, encoding="utf-8", errors="ignore").read()
            else:
                continue
        except Exception:
            continue
        m = rx.search(t)
        if m:
            hits += 1
            print("TERMEN INTERZIS în", p)
print(f"{hits} fișiere cu termeni interziși")
sys.exit(1 if hits else 0)
