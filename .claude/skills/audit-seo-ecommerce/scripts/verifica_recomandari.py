#!/usr/bin/env python3
"""Listează recomandările fără exemplu. Folosire: python3 -I verifica_recomandari.py fisier.md

Un paragraf care conține „Recomand” este valid dacă el sau paragraful următor
conține „De exemplu”, „de exemplu”, un URL complet sau un bloc de cod.
"""
import re, sys
text = open(sys.argv[1], encoding="utf-8").read()
paras = [p.strip() for p in re.split(r"\n\s*\n", text) if p.strip()]
ok = re.compile(r"(?i)de exemplu|https?\\?://|```|→")
bad = []
for i, p in enumerate(paras):
    if re.search(r"Recomand(are)?\b", p) and not p.startswith("#"):
        nxt = paras[i + 1] if i + 1 < len(paras) else ""
        if not (ok.search(p) or ok.search(nxt)):
            bad.append(p[:160].replace("\n", " "))
for b in bad:
    print("FĂRĂ EXEMPLU:", b)
print(f"{len(bad)} recomandări fără exemplu")
sys.exit(1 if bad else 0)
