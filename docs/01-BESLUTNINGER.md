## Kort sagt

- **Dette er fasiten for alle som designer.** Del 1–12 er *låst forslag* til eieren sier noe annet. Del 13 må han svare på.
- **Spillet:** ett helsested på samme tomt, fra en matte ved bålet til et levende sykehusskip. 15 æraer.
- **Kjernen:** gå, bær, stå på pads. Spilleren har alltid noe å bære.
- **Hver æra gir en ny regel og en ny flaskehals**, aldri bare ny grafikk.
- **Få tall:** `Coins`, `Trust` og `Knowledge`, pluss åtte varetyper.
- **Ingen dør.** Feil, smitte og kø koster tid, ikke liv.
- **MVP er æra 1–3.** Anbefalt lansering er æra 1–8. Æra 9–12 og fremtiden kommer som oppdateringer.
- **Teknikk:** canvas 2D, Capacitor og studio-kit, med ny kode.

Alle tall er startverdier og må testes. `(r05)` betyr fil 05 i `docs/research/`.

## 1. Valg av konsept

Poeng 1–5 er skjønn.

| | A: `Same Ground` | B: `Time Clinics` | C: `Plague Town` |
|---|---|---|---|
| Idé | Ett sykehus bygges om gjennom alle tider | Mange klinikker i hver sin tid, portal mellom | Én by mot smitte, 1347–1900 |
| Treffer ønsket | 5 | 4 | 2 |
| Skiller seg ut | 4 | 3 | 4 |
| Gjenbruk av Molten Mill-ideer | 5 | 3 | 3 |
| Holder på spilleren | 4 | 4 | 3 |
| Lav risiko (tone, omfang) | 3 | 3 | 2 |
| **Sum** | **21** | **17** | **14** |

**Valgt: A.** Søkene fant ingen utgitt idle/tycoon med samme idé, men det er ikke bevis (r01, r02). B ligner *A Stitch in Time*. C møter *Germ Theory*, og pesten blir æra 5 i stedet.

**Pitch:** *Start with a mat, a fire and a handful of herbs. Heal the queue, train your people and rebuild the same clinic through every age, from the Stone Age to the stars.*

## 2. Kjerneløkke

`Patient arrives` → `queue` → `carry remedy` → `treat` → `coins` → `stand on pad` → `new bottleneck`

| Regel | Startverdi |
|---|---|
| Betale | Stå stille 0,3 s, ferdig etter ca. 1,5 s. Delbetaling blir stående. Gå av paden før neste nivå |
| Pads synlig | Maks 3 åpne per rom |
| Bæring | 4 varer, automatisk opp og ned. Rent og skittent aldri i samme stabel |
| `Treat` | Spilleren behandler selv ved matta |
| `Assist` | Stå ved en stasjon: +50 % fart på én plass |
| Flaskehals | Én om gangen, med årsak: `No bed`, `No medicine`, `No staff`, `Dirty` |
| **Hånd-regelen** | Nyeste varekjede bæres av spilleren først. Bærere tar den over senere i æraen. Høyst tre stopp per kjede, høyst én ny kjede per æra |

Hånd-regelen finnes fordi bæringen i Molten Mill forsvinner etter ca. 4,3 av 34 timer (r03).

## 3. Æraene

ID-ene er faste. Årene er spillets inndeling, og fremtiden er fiksjon. «Kjede» er varen som er ny.

| # | `id` | Navn | Tid | Krok på én linje | Ny regel | Kjede |
|--:|---|---|---|---|---|---|
| 1 | `stone_age` | Stone Age | før 3000 f.Kr. | Et bål, en matte og urter | Kø og behandling | `remedy` |
| 2 | `first_clinics` | First Clinics | 3000–500 f.Kr. | Egypt sorterer køen | Triage, skitt | `waste` |
| 3 | `classical_world` | Classical World | 500 f.Kr.–500 | Elever øver på meloner | Rene redskaper, `Qualified` | `tool` |
| 4 | `healing_houses` | Healing Houses | 500–1300 | Ekte sykehus, ikke «mørk middelalder» | Senger | `linen` |
| 5 | `plague_port` | Plague Port | 1300–1540 | Kø før køen: karantene | Isolat, smittering, `Outbreak` | – |
| 6 | `anatomy_age` | Anatomy Age | 1540–1800 | Vaksinen gjør køen kortere | Forebygging, `Specialist` | `vaccine` |
| 7 | `ether_soap` | Ether & Soap | 1800–1879 | Smerten forsvinner, så vasker legen hendene | Kirurgi og uro | – |
| 8 | `germ_lab` | Germ Lab | 1880–1913 | Mikroskopet viser hva som smitter | Diagnose før behandling | `sample` |
| 9 | `miracle_drugs` | Miracle Drugs | 1914–1945 | Dyrk mugg, redd byen | Medisin lages i trinn | `blood` |
| 10 | `scanner_age` | Scanner Age | 1946–1989 | Studenter pumper luft til maskinen kommer | Intensivplasser, dyre maskiner | `part` |
| 11 | `genome_ai` | Genome & AI | 1990–2029 | Små hull, hjem samme dag | Prøve før antibiotika (resistens) | – |
| 12 | `organ_foundry` | Organ Foundry | 2030–2075 | Organer vokser mens du er borte | Vekstkar med tid | `part` dyrkes |
| 13 | `nano_clinic` | Nano Clinic | 2075–2160 | Kuren går til pasienten | Rommet snus, lading | – |
| 14 | `red_clinic` | Red Clinic | 2160–2300 | Mars: hjelpen er for langt unna | Knapt vann, ingen fjernhjelp | – |
| 15 | `living_ship` | The Living Ship | 2300 → | Et skip med 12 organer, og verdener i kø | `Scan, Stabilise, Cure, Teach` | alle |

Der kjeden er «–», får en gammel kjede nytt ledd: 5 isolatrunde, 7 damp og vask, 11 prøver, 13 ladde kapsler, 14 vann. Æra 14 og 15 har nye kart. I den siste verdenen lærer du opp en healer ved et bål.

**Flaskehals ved start av hver æra:** 1 behandler · 2 sortering · 3 rene redskaper · 4 senger · 5 isolat · 6 vaksinelager · 7 operasjonsbord · 8 laboratorium · 9 medisinproduksjon · 10 skanner og intensiv · 11 oppfølging · 12 vekstkar · 13 lading · 14 vann · 15 neste verden.

## 4. Avdelinger

Samme avdeling står på samme sted og får ny drakt.

| `id` | Åpner | Første form → senere |
|---|--:|---|
| `treatment` | 1 | Healing Mat → Treatment Room |
| `pharmacy` | 1 | Herb Garden → Apothecary → Pharmacy |
| `reception` | 2 | Triage Mat → Reception |
| `hygiene` | 2 | Water Place → Sterile Centre |
| `school` | 2 | House of Life → Melon School → Teaching Hospital |
| `dental` | 3 | Tooth Stall, én stol. **`Dental Wing` åpner i æra 7** med `Dental School` |
| `ward` | 4 | Ward |
| `isolation` | 5 | Quarantine Yard → Isolation Room |
| `prevention` | 6 | Vaccine Table |
| `surgery` | 7 | Ether Theatre → Keyhole Theatre |
| `diagnostics` | 8 | Microscope, X-Ray → CT, MRI |
| `blood_bank` | 9 | Blood Bank |
| `intensive_care` | 10 | Hand Pump → Ventilator |
| `day_clinic` | 11 | Day Clinic, hjemmeoppfølging |
| `organ_lab` | 12 | Growth Tank |

Tannfløyen har fem oppgraderingslinjer: `Drill`, `Numbing`, `Clean Tray`, `Tooth Lab`, `Prevention` (r10). Fødeavdeling vurderes etter lansering.

## 5. Ressurser

| Type | `id` | Regel |
|---|---|---|
| Penger | `coins` | Eneste valuta man bruker på pads. Ikonet følger æraen: skjell, sølv, mynt, kreditt |
| Omdømme | `trust` | 0–5 stjerner. Kjøpes og brukes ikke. Lønn × (1 + 0,05 × stjerner). Lavt nivå stopper aldri pasientene |
| Varig bonus | `knowledge` | Bare fra `New Clinic`, se del 9 |

**Varer i stabelen (bare disse åtte):** `remedy`, `waste`, `tool`, `linen`, `vaccine`, `sample`, `blood`, `part`. `tool` og `linen` har rent og skittent. Bandasjer og sprøyter er utseender av `remedy`, og tannvarer er `tool` eller `part`. Prøvesvar bæres ikke.

`Discoveries` er en samlebok med ekte historie, ikke valuta.

## 6. Ansatte og kvalifikasjoner

| Rolle | `id` | Fra | Navn gjennom tiden |
|---|---|--:|---|
| Behandler | `healer` | 1 | Healer → Physician → Doctor |
| Bærer | `porter` | 1 | Runner → Porter → Porter Bot |
| Renholder | `cleaner` | 2 | Water Carrier → Ward Cleaner → Hygiene Tech |
| Medisinmaker | `maker` | 2 | Herb Gatherer → Apothecary → Pharmacist |
| Tannbehandler | `dentist` | 3 | Tooth Healer → Barber → Dentist |
| Pleier | `carer` | 4 | Ward Attendant → Nurse |
| Kirurg | `surgeon` | 7 | Surgeon → Robot Surgeon Lead |
| Tekniker | `tech` | 8 | X-Ray Tech → Scan Tech → Microbot Pilot |

| Rang | Åpner | Fart | Riktig første gang | Gir |
|---|--:|--:|--:|---|
| `helper` | 1 | ×1,00 | 70 % | Enkle plager |
| `trained` | 1 | ×1,25 | 80 % | Fart |
| `qualified` | 3 | ×1,25 | 92 % | Middels plager |
| `specialist` | 6 | ×1,60 | 97 % | Vanskelige plager |

- Navnet er `Qualified`, ikke `Licensed`, fordi det passer i alle tider. Bagdad (eksamen beordret i 931; om det ble en fast ordning, er omstridt) og Sicilias legelisens på 1200-tallet kan bli kort i `Discoveries`.
- Rang gjelder hele rollen. Hver rolle har én `HIRE` (maks 3) og én `TRAIN`, som står ved rollens første stasjon.
- **Utdanning er med fra start:** `Teaching Fire` (40) og `TRAIN Healer` (65) er tredje og fjerde kjøp i æra 1.
- I æra 1 skjer kurset ved bålet, fra æra 2 på skolen. Én ansatt går, de andre jobber. Er det bare én, kommer en vikar med halv fart. Kurs varer 10–60 s.
- Feil gir `Second Try`: pasienten går bakerst i køen. Første feil kommer aldri før `TRAIN` er synlig. Prototypen (`M0-11`) prøver også om pasienten heller skal bli på matta.
- Teksten følger `outcome` i dataene: `All better!`, `Feeling better!` eller `Feeling calmer`. Spillet sier aldri at noe kurerte når kilden ikke gjør det.

## 7. Hygiene, smitte og kø

| Hygiene | Regel |
|---|---|
| Skitt (æra 2) | Synlige trinn på gulvet. Farten synker høyst 25 % |
| Smittering (æra 5) | Fylles bare hos naboen i køen. Ingen terning. Kommer sammen med isolatet, så spilleren har et svar |
| Smittet pasient | Behandling tar ×1,5, samme lønn |
| Uten rene redskaper | Fart ×0,7, aldri full stopp |
| Utseende | Tåke før æra 8, bakterier etterpå |
| `Outbreak` (æra 5) | Spilleren ringer selv i klokka. 90 s bølge med bonus, aldri tap |
| Borte | Ingen ny smitte |

| Kø | Startverdi |
|---|---|
| Ankomst | `0,9 × kapasitet`, jevnet over 20 s |
| Rush | 110 % i 30 s, varslet 10 s før, hvert 3.–5. minutt |
| Synlig kø | Minst tre venter i æra 1, også mellom rush |
| Triage | Æra 1 har ingen merker. Fra æra 2 tre merker: rød, gul, grønn, med egen form. Rød går aldri |
| Tålmodighet | Gul 75 s, grønn 90 s. Går pasienten, synker `Trust` litt |
| Plass | Samme type stasjon deler kø. Æra 1 har 8 køplasser |
| På skjermen | Mål 40 pasienter, tak 60. Resten vises som `+23` |

## 8. Overgang mellom æraer

1. Kravet er æraens nøkkelbygg, penger **og** et aktivt mål: 90 behandlede i æra 1, deretter også et mål som bruker æraens nye regel. Borte-inntekt alene er altså ikke nok.
2. Spilleren står på `NEW ERA`. Gulvet skifter i en bølge fra døra, og et kort viser årstall, nyhet og oppgave. Kortet `Then / Now` følger tannpine gjennom tiden: tid, `Second Try` og ubehag, før og nå.
3. Gammelt utstyr flyttes til `Museum`. Gamle varer gjøres om, så ingenting blir liggende.
4. Rang beholdes. Nye maskiner går på halv fart til et billig `COURSE` er tatt. Unntak: æra 4, 7 og 8, der første oppgave er å ansette den nye rollen.
5. Inntekten faller aldri. Honoraret øker ca. ×6–10, og en ny flaskehals tar over.

## 9. Økonomi, prestige og slutt

| Del | Startverdi |
|---|---|
| Pris per nivå | ×1,35–1,40. Simulatoren kjøper ca. 90 nivåer i æra 1–3 |
| Første kjøp | `healer` 25 innen 60 s → `Second Mat` 30 → `Teaching Fire` 40 → `TRAIN Healer` 65 → bærer 60. Renholder i æra 2 |
| Ventetid | Kjøp hvert 30.–90. s de første 10 min, siden 1–3 min i en vanlig økt. Fra æra 11 viser simulatoren litt over 3 min |
| Æralengde | Æra 1: 15–20 min. Æra 2: ca. 45 min. Æra 3: ca. 90 min. Senere 1,5–3 t |
| Visning | Prisnivå per æra fra første dag, så tallene holdes små |
| Borte | Tak 2 t. Andel 10 → 20 → 25 → 30 % (æra 5, 8 og 11). Krever to ansatte. Høyst 65 % av pengene i æra 1–3 |
| `New Clinic` | Åpner etter æra 6. `knowledge = floor(sqrt(sum(inntekt × prestigeRate) / K))`, der `prestigeRate` er æraens omregning, +50 % inntekt per poeng. `K` = 180 000, så første runde gir 1–3 poeng |
| Beholdes | `knowledge`, `trust`, `Discoveries`, kjøp |
| Slutt | `The Living Ship`, så endeløse verdener eller `Begin Again` |

En bot spiller gjennom hver endring, både aktivt og med borte-inntekt.

## 10. Inntjening

- **Ja:** frivillig video for 2× i 10 min (maks 2 t samlet), frivillig video for doblet borte-inntekt, og ett engangskjøp.
- **Nei:** tvungen reklame, betalt valuta, lootboks, abonnement, sesongpass, nedtelling og straff for fravær.
- Kjøpet ligger bak en bryter: `2x income` eller `supporter pack` (pynt). EUs forslag til Digital Fairness Act kan ramme det første [1].

## 11. Utseende, tone og teknikk

| Tema | Valg |
|---|---|
| Kamera | Sett forfra og litt ovenfra, som Molten Mill. Stående skjerm. |
| Tegning | Figurer lages i kode og bakes til atlas for hver æra. Ingen 3D |
| Farger | Ni paletter (r16): 1 → P1, 2–3 → P2, 4–5 → P3, 6 → P4, 7–8 → P5, 9 → P6, 10 → P7, 11 → P8, 12–15 → P9 (Mars får egen variant) |
| Signaler | Pads og statusfarger er like i alle æraer. Farge har alltid ikon ved siden av |
| Humor | Rettes mot metoden, aldri pasienten. Ingen blod, skrik, død eller helseråd |
| Ansvar | Teksten i `data/notices.json` vises ved første start, i `Discoveries` og i innstillinger |
| Merke | Hjerte med spire. **Aldri rødt kors, rød halvmåne eller rød krystall**, eller noe som ligner, for eksempel et rødt plusstegn på hvit bunn. Det kan være straffbart [2][3]. Liste i `04-GRAFIKK-OG-LYD.md` del 6 |
| Motor | Canvas 2D, Capacitor, studio-kit. ES-moduler bygges til én HTML-fil |
| Kode | `sim` (uten DOM, fast tidssteg), `data` (tabeller), `render` (kan byttes til PixiJS), `kit` |
| Regel | Ingen `if (era >= 8)`. Æraer slår på regler i data |

## 12. Omfang

| Trinn | Innhold | Videre når |
|---|---|---|
| M0 Teknikk | 60 pasienter og 15 ansatte på ekte, rimelig Android i 20 min | Minst 30 bilder/s uten plagsom varme. Ellers PixiJS |
| Moroprøve | Kast-prototype, før M1 bygges | Minst tre av fem vil spille videre |
| M1 Første spillbare del | Æra 1 og skiftet til æra 2 | En ny spiller klarer seg uten hjelp |
| **M2 MVP** | **Æra 1–3:** seks avdelinger (tann med én stol), tre varer, fem roller, tre ranger, skole, skitt, triage, lagring, borte-inntekt, to videoer, kjøp | Dag 1 ≥ 30 % og nok spillere når æra 2 og 3 (eieren setter grensen før testen). Minst 500 nye spillere |
| M3 Lansering | Æra 1–8, `Outbreak`, `New Clinic`, hele tannfløyen, røntgen | Dag 7 ≥ 6 % målt når æra 4–6 er med. Bot og ekte spillere kommer gjennom |
| M3 Oppdateringer | Æra 9–10, så 11–12 | Mange nok når æra 8 |
| M4–M5 Fremtid | Æra 13–14, så 15 | Mange nok når æra 12 |

**Ikke mål:** chat, konkurranse, varemerker på legemidler, helseråd, data om spillerens helse, barnekategori i butikkene (sikt mot Apple 13+ og PEGI 7 eller 12; endelig merke er ikke bekreftet), flere språk, 3D, betalt trafikk.

### Avklart der researchen spriket

| Spørsmål | Avgjort |
|---|---|
| Første ansatt: behandler (r14) eller renholder (r12)? | Behandler. Skitt og smitte venter til renholder finnes |
| Fem triagemerker etter 1994 (r14)? | Nei, tre hele veien |
| Lansere uten fremtid (r09)? | Ja, anbefalt. Butikkteksten lover bare æraene som er med. Pitchen «to the stars» brukes først når de finnes |
| Smittering i æra 3 (r12) eller senere? | Æra 5, sammen med isolatet. Æra 3 lærer bort rene redskaper og `Qualified` |
| Dag 7 som krav til MVP (r15)? | Nei. Tre æraer varer 2–4 dager, så dag 7 måles med æra 1–6 |

## 13. Eieren må bestemme

| # | Spørsmål | Anbefaling |
|--:|---|---|
| 1 | Hva skal spillet hete? | `Leech to Laser`, med `Idle Hospital` som tillegg i butikken. Sjekk varemerker først; navnet ligner en vanlig frase |
| 2 | Hvor mye skal være med ved lansering? | Æra 1–8: kirurgi, såpe, røntgen, tannfløy og `New Clinic`. 1–12 koster to bølger til før noen har spilt det |
| 3 | Skal opium og alkohol nevnes? | Nei. PEGIs rusmerke gir alltid 16 eller 18 [4]. Om historisk medisin utløser det, er ikke bekreftet |
| 4 | Hva skal kjøpet være? | `2x income` med ferdig bryter. Få juridisk svar før lansering |
| 5 | Hvilke telefoner kan du teste på? | Én rimelig Android og én eldre iPhone. M0 kan ikke gjøres uten |
| 6 | Skal repoet være åpent videre? | Gjør det privat før spillkode legges inn. Nå kan alle lese planen |
| 7 | Er lav borte-inntekt greit, og hva skal MVP-en ha etter æra 3? | Ja: tak 2 t, andel 10–30 % og 1,5 × større mål. MVP-en får gjentatte oppdrag etter æra 3 (`M2-08`) |

## Kilder

Flere lenker ligger i `docs/research/`. Sjekk historiske tall der før de blir spilltekst.

1. https://www.mofo.com/resources/insights/261217-game-changer-eu-digital-fairness-act (via r15)
2. https://lovdata.no/lov/2005-05-20-28/§166 (via r17)
3. https://www.domstol.no/globalassets/upload/hret/avgjorelser/2010/saknr2010-253anonymisert.pdf (via r17)
4. https://pegi.info/what-do-the-labels-mean (via r17)
