# Krav fra Ørjan (BINDENDE, går foran all research)

## Kort sagt
- Spillet handler om **alt som har med helse å gjøre**, ikke bare ett sykehus. Sjanger: tycoon + idle.
- **Å bygge og oppgradere sykehus er kjernen.** Spilleren skal se bygget vokse.
- Andre institusjoner skal også være med og kunne bygges og oppgraderes: eldrehjem/sykehjem, fengselssykehus/helse i fengsel, tannlege og andre helseinstitusjoner (se `18-institusjoner.md`).
- Starter langt tilbake i tid med datidens behandling; teknologi gjør alt bedre, helt inn i fremtiden.
- Folk som skal behandles, og kø. Oppgraderinger gir raskere kø.
- Utdanning og kvalifikasjoner for de ansatte.
- Alt av utstyr, medisiner, maskiner, apparater, hygiene og smitte.
- Oppgraderinger som i Molten Mill: man stiller seg på pads og oppgraderer.

## Følger for design
- Beslutningsdokumentet skal ha en egen liste over institusjoner: id, navn, hvilken epoke de åpner, og hva som er unikt i spillet for hver.
- Alle institusjoner skal ha plass i helheten. Første spillbare versjon kan være mindre, men skal vise retningen (sykehuset + minst én annen institusjon).
- Institusjonene skal dele de samme systemene (kø, pads, personale, hygiene), så innholdet kan vokse gjennom data og ikke ny kode for hver.
