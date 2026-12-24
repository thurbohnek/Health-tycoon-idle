## Kort sagt

- **Tempoet holder i simulatoren:** første ansatt etter 40 s, æra 1 på 19 min, æra 3 ferdig etter 2,6 t, æra 8 etter 11,2 t og æra 12 etter 19,0 t aktiv spilling. Hele spillet tar 26 t.
- **Utdanning kommer tidlig:** `TRAIN Healer` etter 3–4 min, ikke etter 13.
- **Borte-inntekten er dempet:** tak 2 t og andel 10–30 %. Den gir 52–61 % av pengene i æra 1–3. Med de gamle tallene var det 77–88 %.
- **MVP-en varer til dag 2–4, ikke til dag 7.** Derfor måles dag 7 først når æra 4–6 er med, og MVP-en får gjentatte oppdrag.
- **Lansering med æra 1–8 varer til dag 8** for den som spiller fire korte økter, og dag 18 for den som spiller to.
- **Sent i spillet styrer pausene fortsatt:** fra æra 6 kommer over 70 % av pengene mens spilleren er borte.
- **Alle 13 kontroller er OK med 21 frø**, men tallene er stilt inn etter de samme frøene. Med 100 frø brøt én: ventetiden gikk over 10 min i 4 av 1500 æraer, høyst 11,4 min (æra 9 og 10).
- **Ingen ekte spiller har prøvd dette.** Gangtid, kø på skjermen og moro er ikke målt.

Tall: `data/economy.json`. Simulator: `node tools/sim-economy.mjs`. Alt er forslag.

## 1. Formler

| Del | Formel |
|---|---|
| Kapasitet i et steg | `basePerMin × 1,12^nivå × antall ansatte × rang × kurs` |
| Antall ansatte 0 / 1 / 2 / 3 | ×0,85 (spilleren gjør jobben) / 1 / 1,3 / 1,55. Uten ansatt mens du er borte: ×0,4 |
| Rang | `fart × riktig første gang`, delt på verdien for `helper`: 1 / 1,43 / 1,64 / 2,22 |
| Pasienter per min | `0,9 × laveste steg`. Hygiene kan aldri senke farten under ×0,75 (æra 2) eller ×0,7 |
| `Assist` | ×1,25 på det trangeste steget, bare når spilleren er der |
| Betaling per pasient | `fee × 1,045^nivå × bygg × pasienttype × tann × (1 + 0,05 × trust) × (1 + 0,5 × knowledge)` |
| Pris | `kostnad × priceUnit × vekst^nivå`. Vekst 1,40 for stasjoner og 1,35 for `Better Care` |
| Borte | `inntekt uten spiller × min(tid, tak) × andel` |

`Assist` er +50 % på én plass i fasiten. Simulatoren bruker +25 % på hele steget, fordi spilleren også går og bærer. Det er en gjetning.

**`basePerMin` gjelder hele klinikken.** Trenger bare 30 % av pasientene seng, må sengene regnes om til dette tallet.

## 2. Priser i én æra

Kostnad før `priceUnit`, fra æra 2:

| Pad | Kostnad | Nivåer |
|---|---:|---|
| `COURSE` på ny maskin | 50 | 1 |
| Stasjon | 90–120 | 2–4 i æra 2, 6 i æra 3, ellers 7. 3 når rollen er ny |
| `Better Care` (honorar) | 110 | 7 → 9 → 10 |
| Nøkkelbygg 1 og 2 | 600 / 1000 | Gir ×1,10 betaling hver |
| `HIRE` 1 / 2 / 3 | 90–200 / 300–500 / 300–900 | Nr. 3 kommer æraen etter rollen |
| `TRAIN` | 160 / 450 / 1100 | `trained`, `qualified`, `specialist`. Unntak: healer til `trained` koster 65 |
| `NEW ERA` | 1100 (1400 i æra 2) | 1 |

Regler som simulatoren viste at vi trenger:

| Regel | Hvorfor |
|---|---|
| Ansatte og kurs koster det de kostet i æraen de åpnet | Den som ligger etter, tar det igjen billig |
| Ingen pad for en rolle eller vare uten jobb i æraen | Ellers sparer spilleren til noe som ikke hjelper |
| Er rollen ny, er første `HIRE` oppgaven, ikke `COURSE` (æra 4, 7, 8) | Begge deler ga for stort fall i antall pasienter |
| `incomeFloorAtNewEra`: inntekten holdes på gammelt nivå til den nye er høyere | Trengtes i 21 av 294 skifter. Laveste uten gulv: ×0,73 |
| Nøkkelbygg åpner etter 20 % og 60 % av målet (æra 1: med en gang og 67 %) | Sprer oppgavene gjennom æraen |
| De fem første kjøpene kommer én om gangen (`guide`) | Alle får healer, matte, bål, kurs og bærer i en rekkefølge som lærer bort spillet |

### Æra 1 i detalj (frø 1)

| Tid | Kjøp | Pris | Tid | Kjøp | Pris |
|---:|---|---:|---:|---|---:|
| 0:40 | Healer | 25 | 9:40 | Healer 2 | 120 |
| 1:20 | `Second Mat` | 30 | 10:32 | Gå fortere | 90 |
| 2:13 | `Teaching Fire` | 40 | 11:16 | Bedre stell 2 | 80 |
| 3:36 | Kurs, healer | 65 | 12:41 | Kurs, bærer | 160 |
| 4:48 | Bærer | 60 | 13:31 | Bedre stell 3 | 110 |
| 5:34 | Urter, nivå 1 | 55 | 15:13 | `Beeswax Pot` | 240 |
| 6:05 | `Third Mat` | 40 | 16:14 | Bærer 2 | 170 |
| 6:56 | Bære mer | 70 | 16:58 | Bedre stell 4 | 150 |
| 7:48 | Urter, nivå 2 | 75 | 19:28 | `NEW ERA` | 550 |
| 8:28 | Bedre stell 1 | 60 | | | |

Ventetiden ligger på 31–83 s de første ti minuttene. Æra 1 tok 19–20 min i alle 21 frø.

## 3. Aktiv spilling

Median av 21 frø. Ingen videoer, kjøp, `Outbreak` eller borte-inntekt.

| # | `id` | Minutter | Laveste–høyeste | Ferdig (t) | Kjøp | Vanlig vent (s) | Lengste vent (min) |
|--:|---|--:|--:|--:|--:|--:|--:|
| 1 | `stone_age` | 19 | 19–20 | 0,3 | 19 | 52 | 3,2 |
| 2 | `first_clinics` | 45 | 44–48 | 1,1 | 30 | 73 | 4,8 |
| 3 | `classical_world` | 89 | 81–97 | 2,6 | 43 | 112 | 6,4 |
| 4 | `healing_houses` | 92 | 75–122 | 4,0 | 35 | 148 | 6,8 |
| 5 | `plague_port` | 95 | 75–142 | 5,8 | 33 | 154 | 8,7 |
| 6 | `anatomy_age` | 100 | 89–127 | 7,4 | 36 | 155 | 7,3 |
| 7 | `ether_soap` | 112 | 84–136 | 9,3 | 37 | 163 | 7,2 |
| 8 | `germ_lab` | 106 | 91–144 | 11,2 | 35 | 171 | 9,3 |
| 9 | `miracle_drugs` | 119 | 97–141 | 13,1 | 36 | 174 | 9,4 |
| 10 | `scanner_age` | 115 | 89–149 | 15,1 | 34 | 175 | 9,1 |
| 11 | `genome_ai` | 113 | 98–160 | 17,1 | 33 | 185 | 9,6 |
| 12 | `organ_foundry` | 121 | 92–160 | 19,0 | 35 | 192 | 9,6 |
| 13 | `nano_clinic` | 139 | 104–164 | 21,4 | 38 | 203 | 9,3 |
| 14 | `red_clinic` | 127 | 111–168 | 23,8 | 38 | 196 | 9,8 |
| 15 | `living_ship` | 126 | 104–150 | 25,8 | 37 | 190 | 9,3 |

- **Svakhet:** vanlig ventetid er litt over 3 min i æra 11–15. Æra 7–15 varer rundt to timer hver uten at mye nytt skjer. Dette ligger etter lansering og stilles om når M2 har ekte tall.
- Molten Mill er målt til 34 t (r03).

## 4. Pasienter og inntekt

| # | Pasienter/min inn → ut | Vist inntekt/min inn → ut | Hopp ved skiftet | Penger |
|--:|---|---|--:|---|
| 1 | 7,5 → 25,7 | 37 → 216 | – | Skjell |
| 2 | 8,4 → 26,6 | 297 → 1,5K | ×1,38 | Skjell |
| 3 | 10,3 → 29,4 | 220 → 1,4K | ×1,41 | Sølv |
| 6 | 6,4 → 25,3 | 166K → 1,1M | ×1,44 | Sølv |
| 7 | 8,4 → 36,6 | 202 → 1,7K | ×1,88 | Mynt |
| 10 | 5,2 → 29,4 | 116K → 995K | ×1,00 | Mynt |
| 11 | 8,3 → 32,8 | 155 → 954 | ×1,56 | Kreditt |
| 15 | 8,3 → 34,2 | 975K → 6,6M | ×1,28 | Kreditt |

- **Visning:** pengene veksles når ikonet skifter: 10 skjell = 1 sølv, 10 000 sølv = 1 mynt og 10 000 mynt = 1 kreditt. Priser veksles likt, så ingen taper. Vis vekslingen på æra-kortet. Tallene passerer aldri noen millioner per minutt.
- **Honorar:** ×6–10 per æra, som i fasiten. Halv fart på nye maskiner krever opp mot ×10.
- **Startflaskehalsen** fra fasiten var riktig i alle 294 skifter. Den er trangest 34–71 % av tiden, bortsett fra æra 1, 2 og 6. Der tar `supply`, `making` og `treatment` over.
- Fullt utbygd gir ingen æra mer enn 38,3 pasienter/min. Med 60 s inne blir det ca. 38 på skjermen.

## 5. Spilling i økter

Blandet: fire økter à 8 min om dagen. Lett: to à 7 min. Første økt er 12 min. «2x» gjelder både spilling og borte-inntekt. Tabellen viser hvilken dag æraen er ferdig.

| Etter æra | Blandet | Borte-andel i æraen | Lett | Blandet med 2x | Blandet med halv borte-andel |
|--:|--:|--:|--:|--:|--:|
| 1 | 0,2 | 52 % | 0,3 | 0,0 | 0,2 |
| 2 | 1,0 | 59 % | 2,0 | 0,4 | 1,2 |
| **3 (MVP)** | 2,2 | 60 % | 4,3 | 1,2 | 3,0 |
| 6 | 6,0 | 72 % | 13,0 | 3,6 | 8,2 |
| **8 (lansering)** | 8,2 | 72 % | 18,0 | 5,4 | 11,2 |
| 10 | 10,2 | 77 % | 22,0 | 7,0 | 14,4 |
| 12 | 12,4 | 79 % | 26,3 | 8,2 | 17,4 |
| 15 | 15,4 | 80 % | 33,0 | 10,4 | 22,2 |

Hver pause gir høyst 12 min full drift i æra 1–4 (2 t × 10 %). Fire økter gir 32 min spilling om dagen.

## 6. Slik er borte-inntekten valgt

| Prøve | Æra 3 (dag) | Æra 12 (dag) | Alt kjøpt, bare målet igjen* |
|---|--:|--:|--:|
| **Som nå** | 2,2 | 12,4 | 0 % |
| Dobbel borte-andel | 1,6 | 9,4 | 1 % |
| Tak 12 t | 1,4 | 8,4 | 12 % |
| Ingen borte-inntekt | 4,4 | 36,6 | 0 % |
| Mål ×2 | 2,6 | 15,6 | 13 % |

*Andel av spilletiden i æra 4–12 der spilleren ikke har noe å kjøpe.

1. **Høye mål alene er en felle.** De gir flere dager, men spilleren står bare og venter.
2. **Langt tak gjør det samme.** Med 12 t er æra 12 ferdig på dag 8, og 12 % av tiden er tom.
3. **Kontrollen sier høyst 65 % i æra 1–3.** Vi prøvde 60 %, men blandet og lett spilling traff ikke grensen samtidig: startandel 10, 12 og 15 % ga rundt 62, 66 og 73 % på det høyeste.
4. **Ingen variant redder dag 7 i MVP-en.** Tre æraer varer 2–4 dager uansett. Gjentatte oppdrag (`M2-08`) hjelper, men er ikke målt.

Andelen øker i æra 5, 8 og 11. Eieren svarer på dette i spørsmål 7 i fasiten.

## 7. Mål per æra

| Æra | Behandlede mens man spiller | Nøkkelbygg |
|--:|--:|---|
| 1 | 90 | `teaching_fire`, `wax_pot` |
| 2 | 375 | `water_place`, `house_of_life` |
| 3 | 600 | `tooth_stall`, `melon_school` |
| 4–6 | 600 | Se `economy.json` |
| 7–15 | 675 | Se `economy.json` |

I tillegg kommer ett mål med æraens nye regel (`activeGoal` i `eras.json`). Validatoren stopper stasjoner, avdelinger og roller her som ikke passer med resten av dataene.

## 8. `New Clinic`

`knowledge = floor(sqrt(verdi / 180 000))`, der `verdi = inntekt × prestigeRate` for æraen.

**Hvorfor `prestigeRate`:** inntekten vokser rundt ×8 per æra. Uten omregning ga en tidlig utgave over 3000 poeng i æra 12. Molten Mill regner også om til faste «designdollar» (r03).

| Flytter etter æra | Poeng | Inntekt | Runde 1 | Runde 2 til samme sted |
|--:|--:|--:|--:|--:|
| 6 | 2 | ×2,0 | 7,4 t | 3,6 t |
| 8 | 5 | ×3,5 | 11,2 t | 3,4 t |
| 10 | 10 | ×6,0 | 15,1 t | 3,5 t |
| 12 | 19 | ×10,5 | 19,0 t | 3,8 t |

Det lønner seg altså å vente til æra 8–10. Vis poengene på paden, så valget er ærlig.

## 9. Hvor sikkert er dette?

| Endret antakelse | Æra 3 (t) | Æra 12 (t) | Lengste vent (min) |
|---|--:|--:|--:|
| Som nå | 2,6 | 19,0 | 9,8 |
| Spilleren følger ikke pila i 40 % av valgene | 2,7 | 21,1 | 10,9 |
| `Assist` hjelper ikke | 2,8 | 19,9 | 11,6 |
| 20 % færre pasienter | 3,1 | 23,6 | 11,6 |
| Dobbel gangtid mellom pads | 2,6 | 19,5 | 11,4 |

**Rene gjetninger som må måles i M1 og M2:**

| Antakelse | Verdi |
|---|---|
| Virkning av `Assist` | +25 % |
| Verdien av ansatt nr. 2 og 3 | ×1,3 og ×1,55 |
| Tid per kjøp, med gange | 6–12 s |
| Spilleren velger noe annet enn pila | 15 % |
| Ekstra lønn når healer kan vanskeligere plager | ×1,2 og ×1,5 |
| Omdømme | 3,5 stjerner, +0,25 per benknivå |
| Økter per dag og lengde | 4 × 8 min, 2 × 7 min |

**Ikke med i simulatoren:** gange og bæring i sanntid, pasienter som går, køplasser, kurstid, smittede pasienter, `Outbreak`, oppdrag og grensen på tre pads per rom. Køen må testes i spillets egen `sim`.

## 10. Bruk og vedlikehold

| Vil du endre | Rør dette |
|---|---|
| Lengden på én æra | `priceUnit` |
| Hvor fort økt-spilleren går | `goalTreated` og `afterTreated` |
| Hvilken flaskehals som kommer | `basePerMin` og `maxLevel` |
| Hoppet ved ny æra | `fee` (deretter `priceUnit` og `prestigeRate`) |

Kommandoer: `--sens` lager tabellene i del 6 og 9, `--check` gir feilkode ved brudd, `--log 3` viser alle kjøp i æra 3, og `--seeds 100` prøver flere frø. Endre én æra om gangen, fra æra 1 og opp, fordi alt etter påvirkes. Bruk desimaltall (`double`) for penger, ikke heltall. Seksjonen `simulation` skal ikke leses av spillet.

## Kilder

- `docs/01-BESLUTNINGER.md`: rammer og id-er
- (r03) `docs/research/03-molten-mill-spillstruktur.md`: pads, borte-inntekt, tempo
- (r14) `docs/research/14-pasientflyt-ko.md`: 90 % belastning og første æra
- (r15) `docs/research/15-okonomi-marked.md`: vekst per nivå og økter per dag
- Prisvekst og prestige i idle-spill, via r15: https://www.gamedeveloper.com/design/the-math-of-idle-games-part-i og https://www.gamedeveloper.com/design/the-math-of-idle-games-part-iii
- Egen kjøring av `tools/sim-economy.mjs` 24.12.2026, frø 1–21. Alle tabeller med tider kommer derfra.
