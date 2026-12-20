# Ghid de limbaj: cum scrii auditurile SEO

Sursă: 9 documente (Servelect, Cod-Eori, Swisorent, Educated, Rilvan, CogniSync, Implantcapilar, Creditfix, Sloop).
Ghidul descrie vocea ta de consultant SEO care scrie pentru client și pentru echipa de dezvoltare.

---

## 1. Vocea ta în 6 rânduri

1. Ești direct, calm și practic. Constați starea, spui ce trebuie schimbat, explici pe scurt de ce și treci mai departe.
2. Scrii la persoana I singular, dar impersonal ca efect: „Recomand ca…", „Am identificat…", „Sugerez…". Nu spui „eu cred" și nu spui „vom".
3. Ești prescriptiv. Nu lași ideea în aer, ci dai titlul, meta-descrierea, H1, structura de heading-uri, codul JSON-LD, URL-ul exact.
4. Cuantifici problema înainte de recomandare: „83 de pagini 404", „peste 64 de pagini orfane", „~7.000 de click-uri lunar", „-97% trafic", „27 → 4 apariții".
5. Recunoști ce merge bine („este implementat corect", „Funcțional", „OK") și nu ataci site-ul de dragul criticii.
6. Nu vinzi și nu dramatizezi. Urgența o semnalezi prin etichetă (Important / Prioritar / Critic), nu prin adjective sau semne de exclamare.

---

## 2. Tonul

| Dimensiune | Cum sună la tine |
|---|---|
| Formalitate | Profesional, fără rigiditate. Frază de consultant, nu de contract. |
| Atitudine | Colegială și sigură pe sine. Spui „Recomand", nu „Ar fi bine dacă…". |
| Emoție | Aproape zero. Fără entuziasm, fără alarmism, fără umor. |
| Fermitate | Gradată: „Recomand" (normal) → „Este important" → „Este esențial / imperativ / obligatoriu" (rar, pentru blocaje reale). |
| Prudență | Pentru riscuri spui „poate duce la", „poate fi interpretat ca". Pentru fapte ești categoric: „Redirectul 307 este ignorat de motorul de căutare." |
| Echilibru | Începi cu ce funcționează și trebuie păstrat, apoi spui ce nu funcționează. |
| Compromis | Admiți nuanțele: „Nu este cel mai modern KPI, dar evidențiază clar…", „Nu recomandăm extreme, însă…", „Deși în prezent nu este o problemă gravă…". |

---

## 3. Modul de exprimare

### 3.1 Verbul-semnătură: „Recomand"
Două tipare, folosite aproape peste tot:

- **Recomand ca + subiect + să fie + participiu**
  „Recomand ca toate variantele de URL cu / la final să fie redirecționate cu 301."
- **Recomand + nominalizare (-are / -ire)**
  „Recomand blocarea paginii de login.", „Recomand adăugarea următorului rând.", „Recomand mutarea elementelor existente."

Alternative pe care le folosești pentru variație: „Sugerez…", „Recomandarea mea este…", „Este necesar ca…", „Trebuie să existe…".

### 3.1.1 Structura unei recomandări tehnice (modelul dat de tine)
O recomandare tehnică are trei părți, în ordinea asta, fără introducere și fără explicații suplimentare:

1. **Problema, într-o propoziție:** ce se întâmplă acum și, cu „în loc să", ce ar trebui să se întâmple.
2. **„De exemplu" + adresa completă + codul de răspuns:** un caz real, verificabil, cu URL-ul complet și codul HTTP („returnează 404", „returnează un cod 200").
3. **„Recomand să existe o regulă astfel încât…":** soluția formulată ca regulă generală, nu ca reparație punctuală pe un singur URL.

Exemplele tale, ca model:

> URL-urile cu typo-uri dau 404, în loc să redirecteze cu 301 către pagina fără typo. De exemplu https://www.conox.ro/categorie/electrocasnice/aparate-frigorifice/hmidoare-trabucuri/ returnează 404 în loc să redirecteze cu 301 către https://www.conox.ro/categorie/electrocasnice/aparate-frigorifice/humidoare-trabucuri/. Recomand să existe o regulă astfel încât URL-urile cu typo-uri să redirecteze automat către URL-urile corecte.

> URL-urile cu majuscule funcționează pe lângă cele cu minuscule. De exemplu atât https://www.conox.ro/categorie/electrocasnice/aparate-frigorifice/huMidoare-trabucuri/ cât și https://www.conox.ro/categorie/electrocasnice/aparate-frigorifice/humidoare-trabucuri/ returnează un cod 200. Recomand să existe o regulă de redirect astfel încât toate URL-urile cu majuscule să redirecteze cu 301 către cele cu minuscule.

Ce reții din ele:
- „De exemplu" scris întreg, nu „Ex.:", urmat direct de URL, fără două puncte.
- Verbele „dau", „returnează", „funcționează", „redirectează / să redirecteze cu 301 către". Direcția redirectului se spune cu „către".
- Opoziția „în loc să" arată în aceeași propoziție ce e greșit și ce e corect.
- „atât … cât și …" când două URL-uri au același comportament.
- Recomandarea începe cu „Recomand să existe o regulă (de redirect) astfel încât…" și descrie rezultatul („toate URL-urile cu majuscule să redirecteze cu 301 către cele cu minuscule"), nu pașii de implementare.
- Fără motivare de tip „pentru că Google…" când problema e evidentă din exemplu.

### 3.2 Constatările sunt scurte și factuale
„Site-ul nu are un fișier robots.txt."
„Tag-ul canonical este implementat corect."
„Nu am identificat text duplicat în site."
Subiectul e site-ul sau pagina, verbul e la prezent, iar propoziția nu are podoabe.

### 3.3 Pentru template-uri de pagină folosești „trebuie"
„În pagină trebuie să existe un FAQ…", „Paginile trebuie să fie realizate respectând următoarele indicații de SEO:". Ai două registre: „Recomand" pentru ce poate fi discutat și „trebuie" pentru specificații de executat.

### 3.4 Pasiv și subjonctiv, nu „tu" către client
Ești impersonal față de cititor: „să fie redirecționat", „să fie scos", „se va implementa". Nu te adresezi direct clientului cu „vă rog" sau „dumneavoastră" în corpul auditului.

### 3.5 Ritm
- Propoziții de 10–25 de cuvinte.
- Paragrafe de 1–3 propoziții.
- O recomandare pe paragraf sau pe punct de listă.
- Titluri scurte, nominale: „Viteza de încărcare", „Arhitectura internă", „Conținut duplicat", „Schema.org".

### 3.6 Cum explici „de ce"
Dai motivul într-o propoziție simplă, fără prelegere:
- „Motivul recomandării este ca partea de text să fie la începutul paginii."
- „Redirectul 307 este ignorat de motorul de căutare și nu este luat în considerare."
- „Aceasta va ajuta atât utilizatorii, cât și motoarele de căutare."
- „Segmentul nu face decât să îngreuneze încărcarea paginii."
- „Google preia asta ca și conținut duplicat."

Când introduci un concept (E-E-A-T, YMYL), îl descrii o singură dată, în aceeași frază.

### 3.7 Conectori frecvenți
„De asemenea", „Totodată", „În momentul de față", „Din punct de vedere al/SEO", „Un lucru important de menționat este că", „Astfel", „Acest lucru se întâmplă pentru că", „în cazul nostru", „De exemplu", „în loc să", „astfel încât".

### 3.8 Etichete cu două puncte
Ai un limbaj de formular, ușor de parcurs:
`Titlu SEO:` · `Meta-Descriere:` · `Structură Heading-uri:` · `Conținut Pagină:` · `Recomandare:` · `Acțiune:` · `Avantaje:` · `Atribute alt:` · `URL:`

### 3.9 Sistem de prioritizare (din Creditfix)
**Funcțional** → nu atingi. **Important** → de implementat cât mai repede, impact mare. **Prioritar** → în ~3 luni, impact indirect. **Best Practice** → igienă, nu blochează.
Folosește-l ca semnătură de structură când auditul are multe puncte.

---

## 4. Vocabular

### Rămâne în engleză (cum scrii tu)
heading, H1/H2, title, canonical, hreflang, breadcrumbs, sitemap, crawl, lazy-load, caching, schema.org / JSON-LD, FAQ, alt, plug-in, redirect 301, render blocking, CLS, TTFB, E-E-A-T, YMYL, AIO, GEO, LLM-uri, Silo.

### Se românizează prin flexiune
„heading-uri", „tag-ul H1", „link-uri", „plug-in-ul", „a redirecționa / redirectat cu 301", „indexare", „blocarea în robots.txt", „meta-descriere".

### Cuvinte tipice la tine
motor de căutare, bot / boții, conținut duplicat, pagini orfane, ancoră, structură cursivă / logică, igienă on-page, arhitectură internă, „valorifică", „preia", „ierarhie".

### Teme noi (2025+)
În auditurile recente apar „pentru AIO și LLM-uri", „SEO și GEO", „ajută motoarele de căutare și platformele de LLM-uri să înțeleagă structura", „E-E-A-T". Aceasta e direcția vocii tale actuale.

---

## 5. Adaptarea după destinatar

| Context | Registru | Exemplu |
|---|---|---|
| Corpul auditului (către client / dev) | impersonal, „Recomand ca…" | „Recomand ca blogul să fie reintrodus în structura site-ului." |
| Copy B2C scris de tine (meta-descrieri, texte de pagină) | „tu", imperativ, CTA scurt cu „!" | „Exersează la [materie] cu cele mai noi modele de subiecte. Începe pregătirea și obține nota dorită!" |
| Copy B2B | „dumneavoastră / Solicitați", mai formal | „Solicitați o ofertă acum!" |
| Auditul în formă de agenție (Creditfix) | plural „recomandăm" | „Recomandăm revenirea la layout-ul și conținutul vechi." |
| Notițe de lucru (Sloop) | telegrafic, persoana I | „Nu am reușit să accesez sitemap-ul." |

---

## 6. Șablon de recomandare (modelul tău)

```
[Titlu scurt, nominal]

[1 propoziție: problema, cu „în loc să" și cu cifra, dacă există.]
De exemplu [URL complet] returnează [cod] în loc să [comportamentul corect, cu URL complet].

Recomandare: Recomand să existe o regulă astfel încât [rezultatul general].
(sau: Recomand ca [lucru] să fie [acțiune].)

Acțiune / Exemplu: [cod, URL sau text exact], doar dacă e nevoie.
```

Pentru pagini noi:

```
URL: https://www.exemplu.ro/exemplu/
Title: …
H1: …
Meta-Descriere: … (CTA la final)
Structură Heading-uri:
  H2: …
  H3: …
Conținut Pagină: FAQ cu următoarele întrebări: …
```

---

## 7. Exemple „înainte → după"

| Generic (ce scoate de obicei un AI) | Cum ai scrie tu |
|---|---|
| „Am observat cu surprindere că site-ul dumneavoastră are numeroase probleme de redirecționare care ar putea afecta grav performanța." | „De la varianta http către https este realizat un redirect cu 307. Recomand ca toate redirecturile să fie modificate în 301. Redirectul 307 este ignorat de motorul de căutare." |
| „Ar fi excelent dacă ați putea lua în considerare optimizarea imaginilor pentru o experiență de neegalat!" | „Sute de URL-uri încarcă imagini fără atributele width și height. Recomand ca imaginile să fie convertite în WebP și să folosească lazy-load nativ." |
| „Blogul era o resursă valoroasă, iar ștergerea lui a fost o greșeală uriașă." | „Blogul genera aproximativ 7.000 de click-uri organice lunar. Odată cu ștergerea lui, acest volum a fost pierdut. Recomand reintroducerea blogului, cu URL-urile originale." |
| „Site-ul tău este minunat, dar are câteva mici aspecte de îmbunătățit." | „Robots.txt este funcțional și acoperă paginile care nu trebuie citite. Redirectările www/non-www și http/https funcționează corect." |

---

## 8. Ce eviți (semnele că „nu ești tu")

- Superlative și entuziasm: „excelent", „uimitor", „revoluționar".
- Hedging excesiv: „ar putea eventual", „poate ar fi util".
- Introduceri și concluzii de politețe lungi.
- Emoji, bold decorativ peste tot, linii „—" lungi în proză.
- „Vom face", „împreună vom", „vă îndrum".
- Explicații lungi despre ce e un canonical. Presupui că cititorul știe, iar noțiunile noi le explici într-o frază.
- Critică fără exemplu, număr sau URL.
- URL-uri relative sau prescurtate în exemple (`/blog/`, `.../frigidere/`) în locul adresei complete.
- Mai multe recomandări în același paragraf.

---

## 9. Diacritice și mici consecvențe

- Auditurile vechi (Servelect, Cod-Eori, Implantcapilar) sunt fără diacritice și au câteva greșeli de tastare („servici", „Solucitati", „autori" în loc de „auditori"). Cele noi (Swisorent, Educated, Rilvan, Creditfix) sunt cu diacritice și mai curate. **Folosește diacritice.**
- Corect: „Recomand ca… **să** fie" (nu „sa" / „ca sa").
- Scrie „Meta-Descriere" cu cratimă și „heading-uri", „tag-ul H1", „plug-in-ul".
- Redirect: „redirect 301" / „redirectează cu 301 către". Direcția se spune cu „către". Alege o formă și rămâi pe ea în tot documentul.
- Exemplu: „De exemplu", nu „Ex.:".
- URL-uri în exemple: adresa completă, cu protocol și domeniu. Scrie `https://www.conox.ro/categorie/mobilier/pantofare/`, nu `/categorie/mobilier/pantofare/` și nici `.../pantofare/`. Regula se aplică și în tabele, liste și checklist-uri, pentru ca cititorul să poată deschide pagina direct din document. Excepție: un tipar descris generic (ex. „paginile `/page/2/`"), urmat de un exemplu complet.

---

## 10. Prompt de lipit într-un LLM

> Scrie în română cu diacritice, în vocea unui consultant SEO senior, la persoana I singular și impersonal. Începe recomandările cu „Recomand ca… să fie…" sau „Recomand + nominalizare" (ex. „Recomand blocarea…"). Constatările sunt scurte și factuale („Site-ul nu are…", „Este implementat corect"). Cuantifică problema (număr de pagini, procente, trafic) înainte de recomandare. O recomandare tehnică are trei părți: problema într-o propoziție, cu „în loc să"; „De exemplu" + URL complet + codul de răspuns („returnează 404"); „Recomand să existe o regulă astfel încât…". Direcția redirectului se scrie cu „către". Explică „de ce" într-o singură propoziție simplă, doar dacă nu reiese din exemplu. Paragrafe de 1–3 propoziții, o recomandare pe paragraf. Pentru pagini noi dă Title, H1, Meta-Descriere și structura de heading-uri exactă, folosind etichete cu două puncte. Orice URL dat ca exemplu este adresa completă, cu https:// și domeniu, nu o cale relativă. Menține termenii SEO în engleză (heading, canonical, hreflang, sitemap, schema.org) și românizează-i prin flexiune. Ton calm, fără entuziasm, fără superlative, fără emoji. Începe cu ce funcționează, apoi cu ce trebuie schimbat. Pentru copy B2C folosește „tu" și CTA scurt cu „!"; pentru B2B „Solicitați o ofertă".

---

## Note despre sursă

- **Părți excluse din analiză:** secțiunea „Analiză Brand Reputation" din Rilvan (emoji, „Sumar Executiv", ROI cu cifre) și callout-urile `[!NOTE]` / `[!WARNING]` din Swisorent par generate sau formatate de un asistent AI, nu scrise de tine. Nu le-am folosit ca model de ton.
- **Eșantion mic:** documentul CogniSync conține aproape doar metadate în engleză și JSON-LD, iar Sloop e un set de notițe de lucru. Ele au contribuit puțin la concluzii.
- **Variație în timp:** persoana plurală („recomandăm") apare doar în Creditfix. În rest ești constant la singular.
