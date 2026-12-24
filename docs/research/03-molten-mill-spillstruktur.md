## Kort sagt

- Alt kjøp skjer på **ruter (pads)**: stå stille på ruta i 0,3 s, så renner pengene inn og ruta er fullt betalt etter ca. 1,2 s til (rundt 1,5 s i alt). Delbetaling blir stående. Ett nivå per besøk.
- Spillet er **data først**: 29 bygg, 117 oppgraderinger, 14 ansettelser og 15 eraer ligger i tabeller. Rutene lages av tabellene.
- Rytmen er: bær → produser → selg → rød flaskehals → fiks → spar til neste bygg. Målet, pilen og den røde ruta sier det samme.
- Kostnader vokser typisk ×1,42–1,75 per nivå (×1,2–1,5 sent i spillet), mens effekten ofte vokser 15–25 %. Neste **bygg** gir det store hoppet.
- En era **bytter prosess på samme tomt**, med nye krav og ny flaskehals. Det gamle legges ned på en reservetomt.
- Fra 1975 bærer ingen lenger. Spilleren styrer da fra pulter og får +10–15 %. Dette er den største designrisikoen å ta med videre: kjernehandlingen forsvinner allerede etter ca. 4,3 t, altså etter 13 % av 34 t.
- Målt med bot: første oppgradering 76 s, første bygg 7 min, tredje 42 min, fjerde 103 min. Kaia (Nytt verk) kommer etter 8,9 t. Slutten er tidligere målt til 34 t aktiv spilling.
- Til helse: ståltonn blir pasienter, skrotlager blir venterom, slaggpotte blir smitte/avfall, hjelpernivå blir utdanning. **Tålmodighet i kø finnes ikke i Molten Mill og må lages nytt.**

Linjenumre gjelder commit `04edac0` (v7.18.2). `1_core` betyr `src/1_core.js`, og så videre. «Tolkning» er min vurdering, ikke noe koden sier.

## 1. Ruter (pads)

| Regel | Verdi | Kilde |
|---|---|---|
| Typer | `up`, `hire`, `build`, `prestige`, `demol`, `restart` | 3_sim:902-906 |
| Når betaling starter | Innen 34 px, fart under 70, stått i over 0,3 s | 3_sim:1043-1046 |
| Betalingsfart | `max(40, 85 % av prisen)` per sekund | 3_sim:1046 |
| Delbetaling | Lagres per rute i `S.paid` | 3_sim:913, 1046 |
| Sperre etter kjøp | Gå mer enn 40 px bort, eller trykk på ruta | 3_sim:1037, 1042, 1048 |
| Vern mot feilkjøp | Ruta er låst ved oppstart, og når den flytter seg inn under spilleren | 3_sim:1039, 921-922 |
| Plassering | Faste plasser i en rad per stasjon (`UPROW`), fylt i tabellrekkefølge | 1_core:443-468, 3_sim:918-922 |
| Synlig når | Stasjonen er bygd, `req()` er sann og 2 charger er tappet (unntak: `intro`) | 1_core:815, 3_sim:950-957 |
| Maks nivå | Blir liten flis med hake og beholder plassen | 3_sim:914-916 |
| Neste bygg | Kun ett om gangen, på byggets egen plass | 2_gfx:441, 3_sim:953 |
| Brytere | Stå 0,35 s for å bytte rute for produktet | 3_sim:1050-1052 |

Utseendet har faste koder: grå = for dyrt, gul puls = har råd, grønn fylling = delbetalt, rød med «!» = flaskehals, blå med + = bygg, NEXT = neste nivå klart (4k_padkey:32-44, 5_draw:543).

## 2. Bæring og hjelpere

| Del | Hvordan | Kilde |
|---|---|---|
| Stabel | 4 + 2 per nivå | 1_core:600 |
| Gangfart | 160 px/s, +8 % per nivå | 1_core:602 |
| Plukk/lever | Automatisk nær punktet, én ting per 0,07–0,08 s | 3_sim:198-205 |
| Overfylling | Plukker bare det mottakerne har plass til | 3_sim:207 |
| Ansettelse | 14 stasjoner, 3 plasser hver, egen rute | 1_core:424-439 |
| Hjelperpris, tidlig | Malm $70 / 900 / 9000, skrap $90 / 900 / 9000 | 1_core:425-426 |
| Hjelper-AI | Til kilde → plukk → til mål → lever alt → tilbake | 3_sim:276-303 |
| Felles nivå | Fart og kapasitet for alle hjelpere kjøpes på salgskontoret | 1_core:341-342 |
| Hjelpernes salg | Legges som kontanter ved salgspunktet, spilleren henter | 3_sim:180, 188 |
| Tapper | Én person (1500) fjerner den manuelle tappingen | 1_core:307 |
| Fra era 3 | Hjelpere blir operatører ved pult, vogner bærer | 1_core:480, 3_sim:254, 278 |

Hjelpere har ingen utdanning, lønn eller slitasje. Antallet er det eneste nivået per stasjon.

## 3. Kostnader, effekt og penger

| Formel | Innhold | Kilde |
|---|---|---|
| Oppgradering | `base × m^nivå`, avrundet til 5. 73 av 117 bruker denne, 44 har fast prisliste | 1_core:294-419, 796 |
| Vekst `m` | 1,2–1,3 sent i spillet, 1,42 i valseverk, 1,5 vanligst, opptil 1,9 | 1_core:294-419 |
| Forsyning | Kapasitet ×1,24 per nivå | 1_core:614 |
| Valseverk | Fart ×1,16 per nivå, pris ×1,42 | 1_core:351, 670 |
| Ovn | Størrelse +18 %, effekt +15 % per nivå (lineært) | 1_core:604-606 |
| Salgsavtale | Pris ×1,15 per nivå, kostnad ×1,5, maks 30 | 1_core:340, 776 |
| Salgspris | Tonn × produktpris × kvalitet × utsalgssted × `gm` | 1_core:781, 795, 3_sim:175 |
| `gm` | (1 + 0,5 × ekspertise) × (1 + 0,03 × verksnivå) × 2×-boost | 1_core:752 |
| Verksnivå | Terskel 400 × 3,2^n, bonus 10 % av terskelen | 1_core:792, 4_game:89 |
| Prisnivå per fase | Viste tall flates ut: `(1e4/C)^0,3` over $10k | 1_core:282-285, 757-775 |

Prisnivået gjør at siste bygg vises som $4,8 mrd. i stedet for $1,3 bill., uten å endre tempoet i en fase. **Ta det med fra dag én** (tolkning). Her måtte gamle lagringer regnes om (1_core:777).

## 4. Eraer og bygg

15 eraer: 1880, 1910, 1960, 1975, 1985, 1995, 2030, 2035, 2040, 2045, 2050, 2060, 2070, 2085, 2100 (1_core:211-228). Byggene ligger i én fast rekke (1_core:240-273). Bare noen bytter era. De andre legger til stasjoner som forlenger kjeden og gir dyrere produkter.

| Eraskifte | Hva endres for spilleren | Kilde |
|---|---|---|
| Ny hovedovn, samme tomt | Ny størrelse, råvaremiks og krav, for eksempel kalk og oksygen | 1_core:211-228 |
| Gammelt anlegg | Reservetomt med liten vedlikeholdskostnad. Riv, eller start igjen når en senere era trenger det | 1_core:500-529, 4_game:53 |
| 1975 | Jernverket stenger, utlegg til malmhjelpere betales tilbake, automatikk | 3_sim:999-1013 |
| Era 7–10 | Nytt anlegg starter på samme andel av maks, så inntekten ikke faller | 4_game:525-534 |
| Fortelling | Era-kort med årstall, hva som er nytt og hva spilleren gjør | 4_game:255-275 |
| Etter jorda | Månen og asteroider (5g_new_eras:18-26), så Mars-by og romskip | CHANGES-CLAUDE:29-33 |

Kartet vokser utover: øvre rader først, reservetomter under, nye felt til venstre, jordbånd nederst (1_core:80-127). En malt flytlinje viser materialets vei (5h_layout:15-22).

## 5. Flaskehals, mål og opplæring

| System | Hvordan | Kilde |
|---|---|---|
| Status per stasjon | 0 = går, 1 = venter, 2 = flaskehals, med kort tekst | 3_sim:1076-1125 |
| Kobling til kjøp | `urgentIds()` peker fra årsak til riktig oppgradering | 3_sim:925-943 |
| Falske alarmer | Dempes med treghet. Fullt utbygd stasjon vises rolig | 3_sim:1062-1075, 1186-1190 |
| Hard stopp | Full slaggpotte stopper ovnen til den tømmes | 3_sim:401, 1080 |
| Anbefaling | Laveste `gjenstår / vekt`: bygg 40, flaskehals 6, ansettelse 3, vanlig 1 | 4_game:141-146 |
| Sparing | Mens man sparer til bygg foreslås bare småkjøp (≤ 4 %) og flaskehals (≤ 20 %) | 4_game:149-151 |
| Prioritet i målbaren | Tapp → full potte → bygg har råd → tom forsyning → flaskehals over 30 s → kjøp → hent penger → bær | 4_game:164-195 |
| Målstreken | Teller tjent siden målet startet, så småkjøp ikke krymper den | 4_game:152-158 |
| Opplæring | Ett startkort, så pil og én setning per steg i de to første chargene | 4_game:118-140, 165, 313 |

Først etter to charger åpnes de fleste rutene. Det gjør starten ren.

## 6. Kontrakter og andre avbrekk

| System | Innhold | Kilde |
|---|---|---|
| Kontrakt | Første etter 180 aktive s, så hver 3.–6. min. Tilbudet varer 45 s | 4c_contracts:13-17 |
| Krav | Vanlig: 1,3–1,9 × det verket selger nå, på 5–8 min. Hastejobb: 1,25–1,5 × på 3 min. Skipsordre: 1,3–1,8 × på 6–8 min | 4c_contracts:20 |
| Belønning | 240–360 s inntekt og +1 omdømme (+2 % pris, avtar etter 20) | 4c_contracts:21-27 |
| Feilet | Ingen straff | 4c_contracts:71 |
| Byggeplassordre | Fra era 3, blandet ordre på 5 min, bonus 50 % av verdien | 3_sim:864-880 |
| Vask | Koster 30 s inntekt (minst $200) for inntil to skitne haller, så 15 s til per hall. Gir +3 % i 10 min. Vaskeavtale gjør det automatisk | 5c_grime:106, 120, 132 |

## 7. Nytt verk, borte-inntekt og inntjening

| System | Innhold | Kilde |
|---|---|---|
| Nytt verk | Rute fra kaia (bygg 15). Ekspertise = `floor(sqrt(tjent / 8e9))`, +50 % inntekt per poeng. «Tjent» er i interne «design-dollar» (`S.lvE`), ikke beløpet spilleren ser. Krever minst 1 poeng | 1_core:286-288, 752, 788 |
| Beholdes | Ekspertise, omdømme, statistikk, samlet inntekt, Mars og innstillinger. Kjøpt 2× ligger utenfor lagringen og beholdes. Penger, bygg, nivåer og ansatte nullstilles | 3_sim:1142 |
| Borte-inntekt | Snittinntekt × tid × andel. Krever over 60 s og minst 2 hjelpere | 3_sim:1361 |
| Oppgradering | Tid 2 → 4 → 6 → 8 → 12 t, andel 30 → 60 % | 1_core:800 |
| Video | +10 min 2×, samlet opptil 2 t. Doble borte-penger etter minst 10 min | 6b_money:9-13, 61 |
| Kjøp | 2× for alltid (`molten_income2x`), legges ikke oppå video | 6b_money:9, 28 |
| Helskjermsannonse | Bare etter bygg: tidligst etter 20 min spilt, fra økt 2, 3 min ut i økta, minst 4 min mellom, aldri for 2×-kjøpere | CHANGES-CLAUDE:3-4, studio-kit/runtime/40-ads.js:75-79 |

Kommentaren «No forced ads anywhere» (6b_money:8) er utdatert. Helskjermsannonser finnes (6b_money:77-86).

## 8. Tempo

Målt for denne rapporten med `STREAM=1 SEED=7 PACE=1 node harness6.js 2100 bot` på en kopi. Boten har ingen annonser, borte-inntekt eller kontrakter.

| Bygg nr. | Ferdig (min) | Ventetid (min) |
|---|---|---|
| 1 Siemens-Martin (1910) | 7 | 7 |
| 2 Øseovn | 16 | 9 |
| 3 LD-konverter (1960) | 42 | 26 |
| 4 Stranggjuting | 103 | 61 |
| 5 Valseverk | 146 | 42 |
| 6 El-råjernsovn | 181 | 35 |
| 7 Jernbane | 227 | 47 |
| 8 Lysbueovn (1975) | 258 | 31 |
| 9 UHP (1985) | 298 | 40 |
| 10 Bråkjøling | 337 | 39 |
| 11 Valstråd | 369 | 32 |
| 12 Nettverk | 404 | 36 |
| 13 Båndovn (1995) | 446 | 42 |
| 14 Klipp og bøy | 487 | 41 |
| 15 Kai (Nytt verk åpner) | 534 | 48 |

Kjøringen ble stoppet etter kaia, så resten er fra tidligere måling (CHANGES-CLAUDE:115): kaia 8,3 t (8,9 t nå), slutten 34,0 t, og ventetid opp mot ca. 3 t per bygg for de siste. Hoppet 26 → 61 min ved bygg 4 er det bratteste tidlig og bør jevnes ut i helsespillet (tolkning). `tests/pacingtest.js` måler bildefrekvens og borte-inntekt, ikke spilltempo. Botene ligger i `harness6.js` og `marsbot.js`.

De siste byggene ble gjort dyrere fordi en ekte spiller tjente 72 % i to pauser og kjøpte fem bygg på to minutter (1_core:277-280). Test derfor også med borte-inntekt, ikke bare med aktiv bot.

## 9. Fra stål til helse

Forslag, ikke vedtatt. Spilltekst er på engelsk.

| Stål | Helse | Merknad |
|---|---|---|
| Skrot-/malmlager som fylles | `Waiting area`: pasienter kommer jevnt | Lageret har tak og påfyll (1_core:616-617) |
| Bære skrot til ovn | Følge pasient eller bære vann, urter, bandasjer | Stabel passer best til varer. Pasienter bør gå selv |
| Ovn med charge | `Treatment room` med plasser | Størrelse = senger, effekt = behandlingsfart |
| Kalk, O₂, kull | `Medicine`, `Clean water`, `Oxygen` | Mangel senker farten, ikke full stopp (3_sim:308-312) |
| Øse og øsekran | `Stretcher`, `Porter` | For få gir kø |
| Øseovn (kvalitet) | `Diagnosis`: riktig behandling, høyere betaling | Lik `qLF` (1_core:663) |
| Støping og valsing | `Ward`, `Surgery`, `Dental`, `Rehab` | Bygg som forlenger kjeden |
| Produkter ×pris | Pasienttyper, enkel → sammensatt | Utskrevet frisk = salg |
| Slaggpotte som stopper ovnen | `Waste & infection` | Beste ferdige mekanikk for smitte |
| Støv og vask | `Hygiene` | Bør få større effekt enn +3 % |
| Hjelper 1–3 | Antall ansatte | Beholdes |
| Finnes ikke | `Training`: nivå per ansatt som åpner utstyr | **Nytt.** Kan være en `up`-rute med `req` |
| Finnes ikke | Tålmodighet, hastegrad og triage | **Nytt.** Uten straff som stopper spillet |
| Tapper | `Healer`/`Doctor` som starter behandling | Første store automatisering |
| Pult +10 % | Lege tar en vanskelig pasient selv | Holder spilleren aktiv i moderne tid |
| Bryter | `Triage`: akutt / vanlig / tann | Stå 0,35 s |
| Kontrakt, hastejobb | `Outbreak`, `Emergency` | Krav ut fra målt kapasitet |
| Omdømme | `Trust` | Beholdes ved nytt sykehus |
| Bil → tog → skip → maglev | Apotek → forsikring → helsefond → globalt nett | Bedre betaling per pasient |
| Nedlagt ovn | Gammel stue blir `Museum` | Kan gi liten bonus i stedet for utgift |
| Nytt verk, ekspertise | `New hospital`, `Medical knowledge` | Samme rotformel som start |
| Nattskift, skiftleder | `Night shift`, `Head nurse` | Passer rett inn |

### Hva vi bør ta med og endre

| Ta med | Endre |
|---|---|
| Rutelogikk, sperre og delbetaling | Skill kø-data, simulering og tegning fra start |
| Tabellstyrte bygg, oppgraderinger og eraer | Færre oppgraderinger i første versjon (forslag: 30–40) |
| `status` → `urgentIds` → rød rute → pil | Vis køen fysisk, så flaskehalsen er synlig uten tekst |
| Prisnivå per fase | Jevnere ventetid mellom bygg 3 og 5 |
| Overføring av nivå ved eraskifte | La spilleren ha noe å gjøre med hendene i alle eraer |
| Tempo-bot og layouttest i node | Bot med pauser og borte-inntekt fra første uke |

## Faktasjekk

Uavhengig kontroll 24.12.2026 mot koden på commit `04edac0`, med ny kjøring av boten på en kopi.

| Status | Punkt |
|---|---|
| Stemmer | 29 bygg, 117 oppgraderinger (73 med formel, 44 med prisliste), 14 ansettelser, 15 eraer og alle årstall |
| Stemmer | Ruteregler: 34 px, fart 70, 0,3 s, 85 % per sekund, sperre 40 px, to charger før rutene åpnes |
| Stemmer | Bæring stopper fra 1975 (`AUTO`), pult gir +10 % (støping +15 %) |
| Stemmer | Formlene for pris, forsyning, valsefart, ovn, `gm`, verksnivå og prisnivå. Siste bygg regnet om: $1,32 bill. → $4,8 mrd. |
| Stemmer | Anbefalingsvektene 40/6/3/1, sparereglene 4 % og 20 %, borte-inntekten |
| Stemmer | Hele tempotabellen i del 8: ny kjøring med samme frø ga samme tider til og med kaia (534 min) |
| Rettet | Betalingstid, når bæringen forsvinner, kontraktkrav, vaskepris, hva Nytt verk beholder, enheten bak ekspertise, vilkår for helskjermsannonse, ventetid sist i spillet |
| Ubekreftet | Kaia på 8,3 t og slutten på 34,0 t er bare lest i endringsloggen (linje 115), ikke kjørt på nytt |
| Ubekreftet | Tempo for ekte spillere. Boten er én kjøring med ett frø |
| Ikke sjekket | Mars og romskip, kartlinjene (1_core:80-127, 5h_layout), fargekodene i del 1, `status0` linje for linje, og resten av linjenumrene |

Del 9 er forslag og er ikke faktasjekket.

## Kilder

- `molten-mill-idle/`, commit `04edac0`: `src/1_core.js`, `2_gfx.js`, `3_sim.js`, `4_game.js`, `4c_contracts.js`, `4k_padkey.js`, `5_draw.js`, `5c_grime.js`, `5g_new_eras.js`, `5h_layout.js`, `6b_money.js`
- `CHANGES-CLAUDE.md` og `tests/harness6.js`, `tests/pacingtest.js` i samme mappe
- Egen botkjøring 24.12.2026 på kopi av `index.html` (tabellen i del 8)
- Ingen nettkilder er brukt. Mars-delen er bare lest i endringsloggen, ikke i koden.
