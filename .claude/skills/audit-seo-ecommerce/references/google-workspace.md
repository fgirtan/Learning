# Google Docs, Sheets, Slides: ordinea operațiilor

- Citește documentul cu `read_doc` (rezultatul mare se salvează într-un fișier; extrage cu Python) înainte de fiecare lot guardat; pune `requiredRevisionId` luat dintr-o citire proaspătă, nu din răspunsul unei scrieri. Excepție: loturi doar din `replaceAllText`.
- Indecșii Docs sunt UTF-16. Într-un lot, pune ștergerile și inserările de la sfârșit către început; `replaceAllText` la final.
- Tabel nou: inserează tabelul, apoi textul din celule de la ultima celulă către prima.
- Link intern: `{"heading":{"id","tabId"}}`; între documente: URL cu `?tab=t.0#heading=<id>`. Copiile păstrează ID-urile de heading.
- Slides: `duplicateObject` cu ID-uri alese; `createTable`, apoi `insertText` pe celule; lățimea casetelor de text se setează cu `scaleX` (dimensiunea de bază e 3.000.000 EMU).
- Puncte verzi într-o listă: culoarea verde pe tot paragraful, inclusiv newline, apoi culoarea de text pe intervale.
- Ștergerea unui slide: actualizează trimiterile „slide N” din celelalte slide-uri.
- Verificare: export PDF prin Drive, `pdftoppm`, privește fiecare slide modificat.
- Sheets: `update_values` interpretează textul ca UI-ul; verifică numerele și datele după scriere.
- Drive poate refuza mutarea sau partajarea fișierelor create în altă parte; raportează fișierele sărite, nu încerca ocoliri.
