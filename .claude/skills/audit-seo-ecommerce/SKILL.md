---
name: audit-seo-ecommerce
description: Conduce un audit SEO complet pentru un magazin online, de la intrări (Screaming Frog, Search Console, Keyword Planner, Ahrefs) până la 4 documente Google Docs, prezentare, liste de URL-uri în Drive și repo. Folosește când utilizatorul cere un audit SEO, keyword research cu crawl, prioritizarea acțiunilor, executive summary sau prezentarea auditului. Textul se scrie cu skill-ul scrie-ca-mine.
---

# Audit SEO pentru magazine online

Auditul se scrie în română, în vocea utilizatorului. Înainte de a scrie orice text, invocă skill-ul `scrie-ca-mine`. Înainte de a edita Google Docs, Sheets sau Slides, invocă `anthropic-skills:google-workspace`.

Citește, în ordine:
1. `references/faze.md`: cele 16 faze, cu ce se face și ce rezultă.
2. `references/reguli-calitate.md`: regulile care nu se negociază.
3. `references/structura-documentelor.md`: cele 4 documente și capitolele.
4. `references/google-workspace.md`: ordinea operațiilor și capcanele din Docs, Slides, Sheets.

## Rezultatul final
- **1. Executive Summary**: titlu și sumar, cu link către celelalte documente.
- **2. Prioritizarea acțiunilor**: legendă, checklist cu căsuțe, link către fiecare secțiune din documentul 3.
- **3. Recomandări**: cuprins, legendă, Părțile I–IV (tehnic, on-page, blog și sezonalitate, GEO și off-page).
- **4. Audit Off-Page**: profil de link-uri, spam, gap, publicații țintă.
- Prezentarea (template-ul clientului), listele de URL-uri (Sheets, partajate cu link) și repo-ul cu exporturile și scripturile.
- Totul în folderul „audit [site]” din Drive, partajat cu oricine are link-ul (vizualizare).

## Intrări necesare (cere-le la început)
1. Domeniul. Nu pune numele clientului sau al proiectului în cereri către servicii externe.
2. Screaming Frog: crawl complet cu JS și, separat, crawl în mod listă pentru URL-urile vechi, cu „Always Follow Redirects”.
3. Search Console: performanță (an la an), indexare (404, redirect, noindex, canonical), Product snippets.
4. Keyword Planner: loturile exportate. Ahrefs: backlink-uri, link intersect, DR-ul site-ului.
5. HTML-ul salvat al paginilor-cheie (homepage, contact, despre noi, produs, categorie), pentru că site-ul poate bloca accesul din mediul de lucru. Nu ocoli blocarea.
6. Datele despre firmă și lista informațiilor care nu se publică (de exemplu numele fondatorului).
7. Template-ul de prezentare.

## Reguli de scriere esențiale
- Voce impersonală: „Recomand ca…”, „Prioritate:” pe fiecare secțiune, „Recomandare:” fără bold.
- Problema se cantifică înainte de recomandare.
- Recomandare tehnică în 3 părți: problema cu „în loc să”, „De exemplu” + URL complet + cod de răspuns, „Recomand să existe o regulă astfel încât…”.
- **Fiecare recomandare are un exemplu real**, din datele auditului (vezi `references/reguli-calitate.md`, regula 9).
- „către”, nu „spre”, pentru redirect, link, canonical. „Meta-Descriere”. Fără liniuță lungă în proză.
- Culori: Urgent roșu (0.8, 0, 0), Prioritar albastru (0.067, 0.333, 0.8), Nice to have verde (0.22, 0.463, 0.114). Pe slide-uri, cifra pozitivă e verde, cea negativă roșie.

## Verificări înainte de orice export
```bash
python3 -I scripts/verifica_recomandari.py audit/3.\ Recomandări.md
python3 -I scripts/verifica_confidential.py <director> nume-interzise.txt
```
Ambele trebuie să iasă curate. Niciun export în repo până atunci.

## Ce decide utilizatorul
Deciziile de business (de exemplu pragul unic de livrare gratuită), datele despre firmă, accesul la Ahrefs pentru DR. Dacă un fapt nu e verificat pe date sau pe site, nu intră în audit.
