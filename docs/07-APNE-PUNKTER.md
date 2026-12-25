## Kort sagt

- **Ingen har spilt dette.** Moro, kølengde og tempo er bare regnet ut. Kast-prototypen (`M0-11`) og moroprøven (`M0-12`) kommer derfor før resten av spillet bygges.
- **Eieren må svare på sju spørsmål** i `01-BESLUTNINGER.md` del 13. Viktigst nå: testtelefoner og privat repo.
- **53 av 124 behandlinger, tiltak og kurs er ikke kontrollert av andre.** 15 av dem vises i æra 1–3. Slippsperren er rød til de er sjekket.
- **Pausene styrer spillet fra æra 6:** 72–80 % av pengene kommer mens spilleren er borte.
- **Én økonomikontroll brøt med 100 frø:** ventetiden gikk over 10 min i 4 av 1500 æraer.
- **500 testspillere mangler fortsatt en kilde.** `M2-31` skal lage planen.
- **Nytt krav er ikke arbeidet inn:** `research/00-KRAV-FRA-EIEREN.md` kom mens denne runden pågikk, se del 1.

Tre gjennomganger ga 60 punkter. Dette er det som ikke ble rettet, bare delvis rettet eller fortsatt er usikkert.

## 1. Må avgjøres av eieren eller lederen

| Punkt | Status | Hvor |
|---|---|---|
| Fila `research/00-KRAV-FRA-EIEREN.md` ber om sykehjem, fengselshelse og andre institusjoner, og minst én i tillegg til sykehuset i første versjon | Kom kl. 14:26 UTC 24.12.2026. Ikke bekreftet av eieren i denne runden, og ikke tatt inn i planen. `18-institusjoner.md` kom like etter og er heller ikke lest inn. Tannstolen i æra 3 er det nærmeste vi har | Fasiten del 4 og 12 |
| Den samme fila har et fornavn i filnavn og tittel | Resten av repoet bruker «eieren», fordi alle kan lese det | `docs/research/` |
| Lansering med æra 1–8 eller 1–12 | Vi anbefaler 1–8. Dette er skjønn | Spørsmål 2 |
| Lav borte-inntekt og gjentatte oppdrag | Lagt inn som anbefalt, kan endres i `economy.json` | Spørsmål 7 |
| Andel som må nå æra 2 og 3 i MVP-testen | Ikke satt. Eieren setter tallet før testen | `M2-31` |

## 2. Avvist eller bare delvis fulgt

| Forslag fra gjennomgangene | Valg | Grunn |
|---|---|---|
| Lansere bare æra 1–6 | Delvis: 1–8 | Med 1–6 mangler kirurgi, såpe, røntgen og tannfløy. Maskiner og tannlege er en del av ønsket |
| Dele data i egne filer per æra | Avvist. Dokumentene er rettet til de flate filene | Filene finnes, og validatoren virker på dem |
| Borte-inntekt høyst 60 % i æra 1–3 | Grensen ble 65 % | Lavere startandel flyttet problemet mellom blandet og lett spilling |
| La spilleren velge neste pasient | Bare i prototypen | Kan gi mer å gjøre, men også mer stress |
| `helper` med 85 % i stedet for 70 % | Bare i prototypen | Avhenger av hvordan `Second Try` føles |
| Stramme inn æra 7–15 nå | Utsatt til M2 har ekte tall | Uten spillerdata blir det ny gjetning |
| Tegne skipet i æra 15 om nå | Utsatt til M5. Bildet brukes ikke i butikken | Æraen lages sist |
| Bytte lader med et helt nytt bygg i æra 13 | Rettet på en enklere måte: rollene i økonomien er byttet | Ingen nye id-er trengs |

## 3. Antakelser som ikke er prøvd

| Antakelse | Hvis den er feil | Prøves i |
|---|---|---|
| Å bære, behandle og ansette er gøy i fem minutter | Prototypen lages om før M1 | `M0-12` |
| `Second Try` lærer bort hvorfor utdanning trengs | Pasienten blir på matta, eller andelen økes | `M0-12`, `M1-19` |
| Minst tre ventende gir travelhet uten irritasjon | Tallet endres | `M1-15`, `M1-19` |
| Fem styrte kjøp på rad føles som hjelp, ikke tvang | Færre styrte kjøp | `M1-19` |
| Gangveiene i det nye kartet er korte nok | Rommene flyttes i `M1-01` | `M1-15` |
| `Assist` gir +25 %, og ansatt nr. 2 og 3 gir ×1,3 og ×1,55 | Prisene må stilles om | `M2-21` |
| 60 pasienter og 15 ansatte går på rimelig telefon | Bytt til PixiJS | `M0-08` |
| Figurer på 50 enheter og pads på 50 × 50 er store nok | Større figurer, færre på skjermen | `M0-08` |
| Smitteringen i æra 5 er forståelig | Enklere regel | `M3-07` |

## 4. Historie og helse

| Punkt | Status |
|---|---|
| `source_only`-rader i æra 1–3 | 15 stykker. `node tools/validate-data.mjs --release 3` lister dem og feiler |
| `outcome` på 116 behandlinger | Satt av oss ut fra kildene. Ingen helseperson har lest dem |
| Barken fra Andes | Kildene er uenige om den ble brukt mot feber før jesuittene. Kortet sier bare at den ble brukt som medisin |
| Når Lister sluttet med sprayen | 1887 eller 1890. Bare lest i søkeutdrag, og ikke nevnt i spilltekst |
| Tall for igler i Frankrike | Fra 33 til 42 millioner. Kortet sier «millions» |
| Y-kromosomet i 2023 | Lest i søkeutdrag fra genome.gov |
| Klær i de fleste æraer | Designvalg, **ikke bekreftet** |
| Aldersgrense | Vi sikter mot Apple 13+ og PEGI 7 eller 12. Endelig merke er **ikke bekreftet** |
| Juss om emblem, kjøp og reklame | Fra r17. Trenger svar fra jurist før lansering |

## 5. Kjente risikoer

| Risiko | Tegn | Tiltak |
|---|---|---|
| Spillet er riktig, men kjedelig | Under tre av fem vil fortsette | Stopp før M1 |
| MVP-en er tom etter 2–4 dager | Folk slutter etter æra 3 | Gjentatte oppdrag (`M2-08`). Dag 7 måles først med æra 1–6 |
| For få testspillere | Under 500 | Tallene er bare en retning |
| Lange æraer sent i spillet | Rundt to timer per æra fra æra 7, og vanlig vent over 3 min fra æra 11 | Stilles om etter M2 |
| Kontrollene er stilt inn etter egne frø | Brudd med 100 frø i æra 9 og 10, høyst 11,4 min | Kjør `--seeds 100` ved hver endring |
| Inntekten faller ved æraskifte uten gulv | Gulvet trengtes i 21 av 294 skifter, 96 av 1400 med 100 frø | `incomeFloorAtNewEra` må bygges i `sim` |
| Alle datafiler har én eier om gangen | `designer` blir flaskehals | Data for neste æra lages mens forrige testes |

## 6. Dette sjekker ikke skriptene

| Skript | Ser ikke |
|---|---|
| `validate-data.mjs` | Om kilden faktisk støtter teksten |
| `sim-economy.mjs` | Gange, køplasser, kurstid, smitte, `Outbreak`, oppdrag og om det er gøy |
| `next-tasks.mjs` | Om en agent holder seg til filene sine |
| Overlapptesten av konseptbildene | Figurer og utstyr, og om skjermen er lesbar på telefon |

## Kilder

- Kjøringer 24.12.2026 av de tre skriptene i `tools/`, med frø 1–21 og 1–100
- Fakta er sjekket mot lenkene i `data/facts.json` og research 05–09, 13 og 17
- Barken: https://pmc.ncbi.nlm.nih.gov/articles/PMC9833075
- Y-kromosomet: https://www.genome.gov/news/news-release/researchers-assemble-the-first-complete-sequence-of-a-human-Y-chromosome
- Lister: https://pmc.ncbi.nlm.nih.gov/articles/PMC9854334/
