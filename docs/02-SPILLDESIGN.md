## Kort sagt

- **Dette dokumentet sier hvordan spillet oppfører seg.** Priser, plager og utstyr hører hjemme i datafilene. `01-BESLUTNINGER.md` (kalt B) vinner ved uenighet.
- **De første ti minuttene:** fire pasienter venter når spillet åpner. Spilleren kurerer den første etter ca. 14 s og ansetter `healer` innen 60 s.
- **Stedet heter `Health Town`.** Sykehuset står midt på og vokser i hver æra. På hver side går en vei med seks tomter til andre hus.
- **Fire kjernebygg føles ulike:** sykehuset har kø og rom, tannhuset korte stolbesøk, sykehjemmet beboere som blir, og fengselsklinikken runder med bag.
- **Husene passer seg selv når de er bemannet.** Spilleren besøker dem for å bygge, lære og hjelpe til, aldri for å redde dem.
- **Spilleren har alltid én jobb ingen ansatt gjør ennå:** bære den nyeste varen, behandle ved en ubemannet plass eller stå på `Assist`.
- **Køen forteller hva som mangler.** Feil gir ny tur, smitte gir lengre behandling, og ingen dør.
- **Utdanning åpner nye pasienter**, ikke bare fart. Derfor er `TRAIN` like viktig som `HIRE`.
- **Største usikkerhet:** er det gøy? En kast-prototype prøves på fem personer før M1 bygges (`M0-11`, `M0-12`).
- **(ny)** betyr et forslag som ikke står i B. Alle tall er startverdier.

**Hvor innholdet ligger** (se `data/README.md`)

| Innhold | Fil i `data/` |
|---|---|
| Æraer og aktive mål | `eras.json` |
| Plager og behandlinger | `ailments.json`, `treatments.json` |
| Avdelinger og stasjoner | `stations.json` |
| Institusjoner og `LINK` | `institutions.json` (lages) |
| Roller, rang og kurs | `staff.json` |
| Varer, hygiene | `items.json`, `hygiene.json` |
| Priser, kø, borte | `economy.json` |
| Historiekort og ansvarstekst | `facts.json`, `notices.json` |
| Kart (lages i `M1-01`) | `maps/` |

## 1. De fire løkkene

| Løkke | Lengde | Spilleren gjør | Belønning |
|---|---|---|---|
| Hånd | 10–30 s | Henter vare, fyller stasjon, plukker mynter | Pasienten retter ryggen og vinker |
| Pad | 45 s – 3 min | Ser flaskehalsen, står på pad, ser neste | Ny person eller ting spretter på plass |
| Avdeling | 10–40 min | Sparer til bygg, lærer én kjede, utdanner | Nye plager, ny plass på kartet |
| Æra | 15 min – 3 t | Nøkkelbygg, aktivt mål, `NEW ERA` | Alt skifter drakt, ny regel |

**Byen binder løkkene sammen:** større sykehus gir flere pasienter, et nytt hus letter køen, og pengene går til neste fløy.

Etter æra 6 kommer en femte: `New Clinic` (del 13).

**Regel for hver æra:** en ny regel vises først alene, så sammen med køen, så med en ansatt som tar over. Spilleren skal ha gjort jobben selv før den kan kjøpes bort.

## 2. De første ti minuttene

Kjøpstidene og prisene er fra `node tools/sim-economy.mjs --log 1`. Et menneske er tregere, så målene er romsligere.

| Tid | På skjermen | Spilleren gjør | Tekst (engelsk) | Mål |
|---|---|---|---|---|
| 0:00 | Ingen meny. Et bål tennes. Fire pasienter venter, én matte er tom | Drar fingeren | `Drag to walk` | I bevegelse innen 5 s |
| 0:04 | Pil til urtene | Går innom. Fire `remedy` hopper opp i stabelen | `Pick up remedies` | 0:10 |
| 0:08 | Pil til matta. Første pasient legger seg | Står ved matta mens ringen fylles i 5 s | `Stay to treat` | 0:15 |
| 0:14 | Pasienten retter ryggen, vinker og legger 5 skjell | Går over skjellene | `Feeling better!` | Første glede før 0:20 |
| 0:15–0:35 | Fire til. Køen rykker fram | Gjentar uten pil | – | Skjønner løkka alene |
| 0:40 | `HIRE Healer` (25) | Står stille på paden. Healeren tar matta | `Your healer treats. You carry` | Kjøpt innen 0:60 |
| 1:20 | `Second Mat` (30) | Kjøper og behandler selv der | – | 2:00 |
| 2:13 | `Teaching Fire` (40): en krets av steiner ved bålet | Kjøper | `A place to learn` | 3:00 |
| ca. 2:20 | Første `Second Try`, styrt av data (`firstMissAfter`): healeren bommer | Ser boblen, og `TRAIN` lyser | `Trained healers get it right more often` | Ser hvorfor utdanning finnes |
| 3:36 | `TRAIN Healer` (65) | Kjøper. Healeren sitter 10 s ved bålet og får én strek. Vikaren jobber halvt så fort | `Learning by the fire` | 4:30 |
| 4:00 | Tromme, 10 s varsel, så 30 s rush | Fyller mattene først | `Busy moment coming` | Køen vokser synlig |
| 4:48 | `HIRE Runner` (60) | Kjøper. Løperen rekker bare de to første mattene | `Your runner helps with carrying` | 5:30 |
| 5:34–6:05 | Flere urter (55), `Third Mat` (40) | Kjøper, bærer dit selv | – | 7:00 |
| 6:56–8:28 | Bære mer (70), flere urter (75), `Better Care` (60) | Velger selv blant tre pads | – | 9:30 |
| 9:40 | `HIRE Healer` 2/3 (120) | Kjøper | – | 11:00 |
| 10:00 | Kameraet viser en tom tomt over veien i 2 s: omrisset av `Tooth Tent` (240) | Får et mål for resten av æraen | `Next: a tent for sore teeth` | Vil spille videre |

Nøkkelbygg i æra 1 er `Teaching Fire` (tidlig og billig) og `Tooth Tent` (id `wax_pot`, åpner etter 60 behandlede). Simulatoren kjøper teltet ca. 15:13, så spilleren har den andre institusjonen i noen minutter før æraskiftet. De fem første kjøpene vises én om gangen (`guide` i `economy.json`). `NEW ERA` kom etter 19–20 min i alle 21 frø.

**Køen må synes.** En egen, enkel prøvebot (ikke i repoet) hadde bare 0,6–0,9 ventende i snitt etter de to første minuttene ved 90 % belastning. Regelen er derfor: **minst tre venter i æra 1, også mellom rush**. Er det færre, kommer neste pasient straks. Dette er ikke prøvd i et ekte spill.

## 3. Opplæring

| Prinsipp | Regel |
|---|---|
| Én pil om gangen | Pilen forsvinner når spilleren går riktig vei i 1 s |
| Én setning | Høyst sju ord ved figuren, aldri dialogboks. Forklaring av nye regler kan ha to setninger på ærakortet |
| Vis, så forklar | Regelen skjer én gang før teksten kommer |
| Spilleren kan ikke gjøre feil | Bare neste pad er synlig til de fem første kjøpene er gjort |
| Hjelp ved stillstand | Etter 12 s uten framgang kommer pilen tilbake. Den maser ikke mer enn én gang i minuttet **(ny)** |
| Nytt hus | Tre steg: `BUILD` → gjør jobben selv én gang → `HIRE`. Første gang vises også `This house runs itself now`. `LINK` og `UPGRADE` vises etterpå |
| Ett nytt om gangen | Nytt hus og ny æraregel læres aldri samtidig. Huset kommer etter at æraregelen er brukt **(ny)** |
| Ny æra | Ett kort: årstall, nyhet, oppgave. Så ett øvingsoppdrag med den nye regelen, uten tidspress |
| Tilbakekomst | Mål og flaskehals vises med én gang. Ingen repetisjon |

**Når husene læres bort**

| Æra | Først i sykehuset | Så huset |
|--:|---|---|
| 1 | Kø, bæring, `TRAIN` | `Tooth Tent`: gå over veien og behandle selv |
| 3 | Rene redskaper | `Tooth Stall`: første hus som går selv |
| 4 | Sengefløy og vaskeri | `Almshouse`: beboere, `Comfort` og første `LINK` for pasienter som flytter |
| 6 | Vaksiner og `Specialist` | `Prison Clinic`: pakk bagen, gå runden |
| 7 | Kirurgi | `Dental Clinic`: kjent hus, større |

Bestått når fem nye testere kommer til `HIRE Healer` uten hjelp, og minst fire kan si hva som står fast.

## 4. Kartet

`Health Town` er ett kart på ca. 1440 × 1920 enheter, altså 72 × 96 ruter à 20 (måles i `M0-08`). Sykehuset er 680 bredt og står i midten: køgate til venstre og to rader rom à 280 × 240. På hver side ligger en vei (120) og seks tomter (260 × 240) **(ny)**. Porten er nederst, og bygget vokser oppover. I æra 1 står porten ved rad 2, så gangveien er kort **(ny)**. Tallet er æraen feltet åpner i.

```
 WEST       vei   kø (120)   A (280)          B (280)        vei   EAST
                 +-------+----------------+----------------+
                 |       | DAY CLINIC  11 | NEW CLINIC   6 |          8
                 | MUSE- +----------------+----------------+
                 | UM  2 | ORGAN LAB   12 | BLOOD BANK   9 |          7
+----------+  |  | (vegg)+----------------+----------------+  |  +----------+
| west_6   |  |  |       | SURGERY      7 | INTENSIVE   10 |  |  | east_6   | 6
+----------+  |  |       +----------------+----------------+  |  +----------+
| CARE   4 |==+==| dør 4 | WARD         4 | DIAGNOSTICS  8 |  |  | east_5   | 5
+----------+  |  +-------+----------------+----------------+  |  +----------+
| west_4   |  |  |   K   | TREATMENT    1 | MAIN HALL    1 |==+==| DENTAL 1 | 4
+----------+  |  |   Ø   +----------------+----------------+  |  +----------+
| west_3   |  |  |   G   | PHARMACY     1 | HYGIENE      2 |  |  | east_3   | 3
+----------+  |  |   A   +----------------+----------------+  |  +----------+
| west_2   |  |  |   T   | RECEPTION    2 | SCHOOL       2 |  +==| PRISON 6 | 2
+----------+  |  |   A   +----------------+----------------+  |  +----------+
| west_1   |  |  |       | ISOLATION    5 | PREVENTION   6 |  |  | east_1   | 1
+----------+  +--+-------+----------------+----------------+--+  +----------+
                    ^ port: pasienter inn
```

`MAIN HALL` er gangvei og første utgang til byen. Den har ingen stasjon. `==` er veien som lyser når huset har `LINK`.

**Tomter til H1–H9 (ny):** husene bygges i slipprekkefølgen i B del 4, men plassen er fast.

| Vest | Hus | Øst | Hus |
|---|---|---|---|
| `west_1` | `ambulance`, ved porten | `east_1` | `field_hospital`, nær isolatet |
| `west_2` | `gp_clinic`, ved mottaket | `east_3` | `supply_laundry`, ved vasken |
| `west_3` | `research_institute` | `east_5` | `senses_center` |
| `west_4` | `maternity` | `east_6` | `mind_care`, lengst fra køen |
| `west_6` | `rehab_center`, ved kirurgien | | |

**Slik vokser byen**

| Trinn | Sykehuset | Rundt |
|---|---|---|
| Æra 1 | Matter, urter og bål på én skjerm, åpen himmel | Gress, sti og `Tooth Tent` |
| Æra 2–3 | Vegger og tak, mottak, vann, skole. 1 etasje | `Tooth Stall` med eget skilt, brolagt vei |
| Æra 4–5 | Sengefløy, vaskeri, isolat. 2 etasjer | `Almshouse` med hage i vest |
| Æra 6 | Anatomisal og vaksinerom. 3 etasjer | `Prison Clinic` i øst |
| Æra 7–8 | Operasjon, laboratorium, røntgen. 3 → 4 etasjer | `Dental Clinic`, `Care Home`, så H1 og H2 |
| Æra 9–13 | Blodbank, intensiv, dagklinikk, organlab. 4 → 8 etasjer | H3–H9 i drakt `modern`, så `future` |

**Når sykehuset vokser (`EXPAND`):**

1. Omrisset av fløyen viser pris og hva som kommer, for eksempel `Ward: beds for 4`.
2. Betalingen reiser veggene. Pasientene fortsetter som før, og ingen rom stenger.
3. Kameraet zoomer ut i 2 s og viser hele fasaden ved siden av husene. Et trykk hopper over.
4. Fasaden står bak øverste rad og dekker aldri rom eller pads. Hvert tredje stasjonsnivå gir nytt lys, skilt eller vindu.

Bygg uten egen fløy, som `Teaching Fire` og `House of Life`, får samme zoom. Etasjer per æra står i B del 4.

| Tema | Regel |
|---|---|
| Tomme felt | Vises som gress, sand eller grunnmur. Bare neste felt eller tomt har omriss og pris |
| Bålet | Står mellom matter og urter i æra 1. Fra æra 2 flytter lærestedet til skolefeltet |
| Pads | Høyst seks stasjoner med pads per MVP-æra (kontrolleres). Andre stasjoner er utstyr uten pad: de følger med rommet |
| Kø | Går fra porten og opp gata. Maks 12 figurer, resten som `+23`. Køen går aldri over en pad |
| Veien | Østveien nås fra `MAIN HALL`. Vestveien nås fra døra i rad 5, over køen. En overgang i rad 3 åpner med første hus på `west_1`–`west_4` **(ny)** |
| Gangtid | Regnet med 160 enheter i sekundet fra `TREATMENT`: tannhuset ca. 4 s, sykehjemmet ca. 5 s, fengselsklinikken ca. 7 s, `east_1` ca. 9 s. Mål i spillet; over 8 s kan gi vogn |
| Dører | Rent går inn på venstre side av rommet, skittent ut til høyre **(ny)** |
| Museum | Får én gjenstand per æra. Ingen utgift, ingen riving |
| Kamera | Følger spilleren. Dobbelttrykk viser hele byen med `Queue`, `Ready to build` eller `OK` over hvert hus **(ny)** |
| Æra 13 | Samme kart, sykehuset snudd: ladestasjoner i midten, pasienter langs veggene. Spilleren går ut med kuren |

**Nye kart**

```
Æra 14: Red Clinic                    Æra 15: The Living Ship
 (garden)---(ward)---(lab)            [Voice][Memory][Eyes]
     |         |        |                    [Spine]
 (water )===(HUB )===(Smile Bay)      [Skin][Lungs][Heart][Immune]
     |         |        |             [Hands][Veins][Stomach][Kidneys]
 (school)---(airlock)-(parts)                [Dock] <- worlds
```

På Mars er `===` vannrøret. Alt som vasker eller dyrker, må ligge langs det. På skipet er hvert felt ett organ. Tannhuset blir med. De andre husene blir igjen i byen og sender fortsatt sin andel.

## 5. Pads

| Type | Utseende | Koster | Gjør | Forsvinner |
|---|---|---|---|---|
| `EXPAND` | Stor, omriss av fløyen | `coins` | Sykehusets nøkkelbygg: ny del å gå inn i | Når den står |
| `BUILD` | Stor, stiplet omriss | `coins` | Åpner et hus på egen tomt | Når huset står |
| `HIRE` | Person med pluss | `coins` | Én ansatt til, maks tre | Etter 3/3, blir liten flis |
| `TRAIN` | Bok og streker | `coins` | Neste rang for hele rollen | Etter `specialist` |
| `LINK` | To hus og en vei | `coins`, pris i data | Slår på husets ene virkning i sykehuset | Når veien lyser |
| `COURSE` | Bok med maskinikon | `coins`, lite | Fjerner halv fart på nye maskiner | Når kurset er tatt |
| `UPGRADE` | Ikon for hva som blir bedre | `coins` | Ett nivå | Ved maks, blir liten flis |
| `ASSIST` | Åpen hånd, blå | Gratis | +50 % på én plass mens du står der | Aldri |
| `READY` | Klokke | Gratis | Starter `Outbreak` | Når ingen plakat henger |
| `NEW ERA` | Port med solstråler | `coins` | Skifter æra | Etter bruk |
| `NEW CLINIC` | Frø | Gratis | Prestige, krever bekreftelse | Aldri etter æra 6 |

**Betaling** følger B del 2. I tillegg:

- **Valg av tre pads:** er flere enn tre klare i et rom, vises de i denne rekkefølgen: løser flaskehalsen, `COURSE`, `EXPAND`/`BUILD`, `HIRE`/`TRAIN`, billigste `UPGRADE` **(ny)**.
- **Delbetalte pads bytter aldri plass** og skjules aldri.
- **Vis virkningen før kjøp**, for eksempel `Beds 4 → 5`. Hjelper ikke kjøpet nå, vises en liten `Later` **(ny)**.
- **Hus har bare fire typer:** `BUILD`, `HIRE`, `UPGRADE` (nivå 1–5) og `LINK`. Unntaket er `TRAIN` for `dentist`. Høyst tre vises samtidig.
- **Sykehuset først:** er husnivået lik sykehusets etasjer + 1, viser paden `Expand the hospital first`.
- **Skriv alltid ordene.** `HIRE` betyr flere, `TRAIN` betyr bedre.

## 6. Pasienten

```
arrive -> [isolate] -> queue -> [triage] -> [test] -> treat -> [bed] -> pay -> leave
                         ^                              |
                         +-------- Second Try ----------+
```

Klammer betyr at steget åpner i en senere æra. En pasient har høyst fem stopp i sykehuset, også sent i spillet, og høyst ett hus etterpå (del 9). Enkle plager hopper over prøve og seng.

| Tilstand | Regel |
|---|---|
| Ankomst | Følger kapasiteten til hele løypa, ikke bare første stasjon. Minst tre venter i æra 1 |
| Kø | Pasienten går selv. Ett ikon viser plagen. Bare den fremste viser full bestilling |
| Riktig dør | Pasienter til et hus går rett dit langs veien og bruker husets korte kø (høyst fire). De tar ikke plass i sykehuskøen |
| Triage | Æra 1 har ingen merker, og alle venter i 90 s. Fra æra 2 går rød foran gul foran grønn |
| Behandling | Trenger plass, ansatt og vare. Spilleren er alltid riktig første gang **(ny)** |
| `Second Try` | Betaling kommer først når pasienten er frisk. Andre forsøk lykkes alltid, så ingen går i ring **(ny)**. Prototypen prøver to varianter: bakerst i køen, eller bli på matta i halv ekstra tid |
| Vare | **Enhver `remedy` passer til enhver plage.** Urt, salve og flaske er bare utseende. Lageret har altså åtte varetyper, ikke 75 |
| Tekst når ferdig | Følger `outcome`: `cures` gir `All better!`, `eases` gir `Feeling better!`, `comforts` gir `Feeling calmer`, `prevents` gir `Protected!`. Betalingen er lik |
| For vanskelig | Høyst én av ti spør om en plage rollen ikke kan ennå. Pasienten sendes vennlig videre, uten tap av `Trust`, og plagen vises på `TRAIN` **(ny)** |
| Tålmodigheten er slutt | Går med ikon og et lite skuldertrekk. `Trust` synker litt |
| Betaling | Mynter på en haug ved utgangen. Fra æra 2 kan `Payment Desk` samle dem **(ny)** |

**Flaskehals:** Spillet måler hvor pasienter faktisk venter, ikke hvor det er travelt. Er behandlingsrommet fullt av ferdige pasienter uten seng, peker pilen på sengene (r14). Pilen bytter mål først når noe annet har vært verst i 10 s.

## 7. Ansatte og utdanning

| Del | Regel |
|---|---|
| Ansatte i hus | Ansettes på husets egen pad og blir der. Høyst to per rolle, tre `dentist`. De får samme rang som rollen har i sykehuset |
| Ansettelse | Hver ansatt hører til én stasjon. Går selv, trenger ikke styres |
| Kurs | Én går til skolen, resten jobber. Når kurset er ferdig, får hele rollen rangen |
| Tidspunkt | I æra 1 krever `TRAIN` at `Teaching Fire` står. `HIRE` og `TRAIN` står ved rollens første stasjon. `HIRE` og `TRAIN` skal veksle på å lønne seg best |
| `Trained` | Raskere, færre `Second Try` |
| `Qualified` | Samme fart, men nye og bedre betalte plager. Vis plagene på paden, ellers virker kjøpet tomt |
| `Specialist` | Vanskelige plager, nytt hodeplagg og stor synlig forskjell |
| Diplom | Henges på veggen i avdelingen og blir der gjennom alle æraer |
| `COURSE` | Kort og billig. Spilleren ser grått spørsmålstegn på maskinen til det er tatt |
| Skolen | Tre linjer: `Desks`, `Teacher`, `Library` (flere kurs, kortere, billigere) |
| Borte | Et kurs som er i gang, blir ferdig |

**Hva kvalitet betyr:** For `porter` er det større stabel, for `cleaner` renere rom, for `carer` kortere tid i seng, og for `maker` mer medisin per runde. De andre får færre `Second Try`.

**Robotene bærer først, leser bilder senere og hjelper til slutt i kirurgi.** Mennesker leder og trøster hele veien. Kvinner og menn, alle hudtoner og aldre finnes i alle roller. Ingen ansatte kan kjøpes som slaver; historisk urett omtales nøkternt i `Discoveries`.

## 8. Hygiene og smitte

Innføres én om gangen:

| Æra | Kilde | Spilleren gjør | Tar over |
|--:|---|---|---|
| 2 | Skitt og `waste` | Går over flekker, bærer avfall til gropa | `cleaner` |
| 3 | Brukt `tool` | Bærer brukt → vask → rent tilbake | `porter`, `cleaner` |
| 4 | `linen` | Skifter sengetøy | `carer` |
| 5 | Smittering | Flytter smittede til isolat og holder gulvet rent | `carer`, `cleaner` |
| 7 | Hender og damp | Bygger vask på gangveien, kjører damp | `COURSE` |
| 11 | Resistens | Tar `sample` før antibiotika | `tech` |

- **Smitteringen** er stiplet og fylles bare hos naboen. Spilleren kan peke på hvem og hvorfor. Den kommer i æra 5, samtidig med isolatet, så spilleren har et svar fra første ring.
- **Aldri mellom hus:** ringen gjelder bare innenfor samme bygg. Et utbrudd starter aldri i fengselsklinikken eller sykehjemmet.
- **Blokkert smitte vises:** en liten `Blocked!` når håndvask eller luft stoppet ringen. Ellers merker ingen tiltaket (r12).
- **Før æra 8** ser spilleren tåke. `Microscope` gjør tåken om til små, runde bakterier og viser naboene. Reglene er de samme, men nå skjønner man dem.
- **Resistens** går fra 0 til 5. Antibiotika uten prøve gir +1, etter prøve −1. På 5 virker flasken halvt så fort til tallet synker. Skaden er aldri varig.
- **Smittede betaler likt.** Ellers lønner det seg å smitte folk.
- **Historien er ærlig:** `Herb Smoke` roer køen, men stopper ingen smitte. Det sier spillet rett ut.

## 9. Husene i Health Town

Alle hus bruker samme kø, stasjoner, varer og penger. Bare regeltypen er ny. B del 4 har hele lista med 29 institusjoner, også dem som er avdelinger i sykehuset.

### Tannhuset (`dental`, `visit`)

**Følelsen:** korte, blide stolbesøk. Inn, sitt, smil i speilet, ut.

| Æra | Innhold | Ny jobb for spilleren |
|--:|---|---|
| 1–2 | `Tooth Tent`: ett lite telt, én matte, egen kø. Ingen ansatte og ingen `UPGRADE` | Går over med `remedy` og behandler selv. Er ingen der, bruker tannpasientene sykehusets matter |
| 3 | `Tooth Stall`: én stol og `dentist` | Rene `tool` fra vasken i `HYGIENE` |
| 4–6 | Samme stol i ny form. Barberen tar tenner fra ca. år 1000, og første lærebok kommer i 1728 [1] | Tannlab i æra 6 |
| 7 | **`Dental Clinic`**: tre stoler og `Dental School` | Trampe på `Treadle Drill` = `Assist` med lyd |
| 8–9 | Røntgen og sprøyte som bedøver | `sample` til bilde |
| 10–11 | Luftbor, implantat, fres | `part` (krone) til stolen |
| 12–13 | Dyrkede tenner, merket som fremtid | `part` fra vekstkaret |

- **Fem linjer, én per husnivå (ny):** 1 `Clean Tray` gir rene sett, 2 `Drill` gir fart, 3 `Numbing` gir roligere kø, 4 `Tooth Lab` gir dyrere arbeid, 5 `Prevention` gir flere faste kontroller. Nivåene følger etasjene: høyst 2 i æra 3, 4 i æra 6 og 5 i æra 8.
- **Kontroller:** en frisk pasient kommer igjen etter en stund med et smil-ikon. Besøket er halvt så langt og gir jevn inntekt. Friske tenner er aldri tapt inntekt.
- **`dentist`** ansettes først når boden står. Skolen i æra 7 er et fint sted å nå `specialist`.
- **Tone:** myk borelyd som kan slås av. Ingen nål mot øyet, tang i nærbilde eller vitser om dårlige tenner.

### Sykehjemmet (`nursing_home`, `residents`)

**Følelsen:** et hjem, ikke en kø. Beboerne har navn og en favorittplass, og de blir.

| Del | Regel (startverdi, **ny** der B ikke sier det) |
|---|---|
| Bygget | `Almshouse` i æra 4: 4 plasser, felles rom og hage. `Care Home` fra æra 7. Opp til 12 plasser på nivå 5 |
| Hvem | 10 % av ferdige sengepasienter spør om å flytte inn. De velger selv |
| `Comfort` | Tre hjerter for hele huset: `Fresh linen` (bær `linen`), `Warm meal` (stå ved gryta i 3 s) og `Garden visit` (sett deg på benken) |
| Synker | Ett hjerte om gangen, sakte, aldri under ett. Står stille når appen er lukket |
| Gir | Fulle hjerter gir litt `Trust`. Pengene følger husnivået |
| Ansatte | `carer` tar tøy og mat, `cleaner` tar rommene. Med én av hver holder huset to hjerter selv. Spillerens besøk gir det tredje |
| Ledig plass | En beboer kan velge å flytte til familien, som kommer og henter. Beboeren kommer senere på besøk i hagen. Er huset fullt, går pasienten hjem |
| `LINK` | Seng i sykehuset blir ledig 10 % raskere |

- **Nivåene ses:** flere rom, større hage, hobbybord, terrasse og musikkrom.
- **Teksten er** `Would you like to move in?` og `Welcome home`. Aldri `free up beds`.

### Fengselsklinikken (`prison_health`, `rounds`)

**Følelsen:** pakk riktig, gå runden. Her kommer klinikken til pasienten.

1. **Se:** en tavle viser hvem som venter i to til fire vanlige behandlingsrom, med ikon for hva hver trenger.
2. **Pakk:** spilleren fyller bagen fra hylla: `remedy`, `vaccine` og rene `tool`. Bagen er den vanlige stabelen.
3. **Gå:** rom for rom langs gangen, med samme behandling og ring som på sykehuset.
4. **Tilbake:** `Round complete`. Fast betaling per runde, og brukte `tool` legges til vask.

| Del | Regel (startverdi, **ny**) |
|---|---|
| Runden | Ca. 45 s for spilleren. Ny tavle kommer etterpå, uten nedtelling |
| Mangler en vare | Pasienten venter til neste runde. Ingen straff |
| Ansatte | `porter` pakker bagen, `healer` går runden. Spilleren kan ta en egen runde samtidig, som husets `Assist` |
| Nivåene | Flere rom, større bag, lysere venterom, tannstol på besøk, eget samtalerom |
| `LINK` | Smitteringen i sykehuskøen fylles 10 % saktere |

- **Samme standard som i byen.** En pasient som trenger mer, bruker sykehuset som alle andre.
- **Utseende:** en lys klinikk med vinduer og eget skilt. Vanlige klær og navn.

### Utvidelsene

Ett hus per oppdatering, i denne rekkefølgen. Virkningene er forslag **(ny)** og følger grensen på 20 % per steg.

| # | Hus | Spilleren gjør | `LINK` gir sykehuset |
|---|---|---|---|
| H1 | Ambulance Station | Velger ett av to oppdrag, blir med og fyller én ring underveis | Røde går rett til riktig rom |
| H2 | Birth House | Bærer `linen`, blir stående rolig til familien er tre | Litt mer `Trust` |
| H3 | Recovery Center | Heier ved tre små mål: stå, gå, trapp | Kortere tid i seng |
| H4 | Laundry & Supply | Bærer skittent inn, sender en rent-vogn til husene | Raskere vask av `tool` |
| H5 | Family Clinic | Løser lette plager, vinker vanskelige videre | Færre grønne i køen |
| H6 | Quiet House | Går sakte og sitter sammen med pasienten. Samme ansatt hele veien | Mindre uro i køen |
| H7 | Sight & Sound Clinic | Prøver to eller tre `part` til bildet eller lyden er klar | Raskere prøver |
| H8 | Research Institute | Velger ett prosjekt, leverer `sample` | Én valgt fordel om gangen |
| H9 | Relief Camp | Setter opp telt før `Outbreak`, pakker ned etterpå | Flere plasser i bølgen |

«Senere»-husene får egen beskrivelse når de velges ut. Krokene står i B del 4.

### Pasientnettet

```
by --> HOSPITAL --(ferdig)--> hjem   eller ett hus: Care Home, Recovery Center
by --> DENTAL --> hjem
PRISON CLINIC <--> HOSPITAL
AMBULANCE --> HOSPITAL
```

- **Høyst ett hus etter sykehuset.** Er det fullt eller ikke bygd, går pasienten hjem med `Feeling better!`. Sykehuset stopper aldri.
- **Synlig virkning:** når `LINK` kjøpes, lyser veien, og paden viser før og etter, for eksempel `Bed time 20 s → 18 s`.
- **Virkningen er fast** så lenge huset er bemannet. Den faller ikke når huset er fullt **(ny)**.
- **Betaling** skjer én gang per behandling. Å flytte inn koster ikke pasienten noe **(ny)**.

### Når spilleren går dit

| Grunn | Hvor ofte | Hvordan spillet sier det |
|---|---|---|
| Nytt hus | Én gang | Omriss og kamera i 2 s |
| `HIRE`, `UPGRADE` eller `LINK` er råd til | Hvert 5.–10. min **(ny)** | `Ready to build` på bykartet |
| `Assist` eller tredje hjerte | Når spilleren vil | Åpen hånd på skiltet, uten lyd |
| Mål i æraen | Av og til | Målbaren |

- **Mål:** 70–80 % av aktiv tid i sykehuset **(ny)**. Er spilleren mer i husene, er de for krevende.
- **Bare ett ubemannet hus om gangen.** Neste `BUILD` åpner når forrige går selv. `Tooth Tent` teller ikke, fordi det ikke har ansatte.
- **Pilen peker på et hus** bare når sykehusets flaskehals er løst. Et hus kan aldri være flaskehalsen.
- **Et hus uten spiller venter.** Ingen går, blir dårligere eller mister hjerter under gulvet på ett.

### Verdighet

| Sted | Gjør | Aldri |
|---|---|---|
| Alle hus | Navn, øyekontakt og takk. Humor om metoden | Vits om pasient, alder, diagnose, kropp eller dom |
| Sykehjem | Egne valg, hobby, besøk | Glemsomhet eller lukt som vits, dødsfall, «tømme» senger |
| Fengselsklinikk | Samme behandling, fast betaling per runde | Lovbrudd som tekst, lenker, straff, flukt, penger per person |
| `Quiet House` og andre hus for psykisk helse | Ro, samtale, valg | Skrekk, tvang, «mad» |
| `Birth House` | Familie sammen, glad og kort | Smerte, blod, dødsfall |
| `Lantern House` | Ro, ønsker, lys i vinduet. Bare `Trust` | Kø, klokke, teller, penger |

`Lantern House`, `Quiet House`, `Safe Harbor` og `New Start` har aldri reklametilbud. En person med erfaring bør lese tekstene deres før utgivelse. Flere regler: r18 del 4.

## 10. Hendelser og epidemier

| Hendelse | Fra | Start | Forløp | Hvis spilleren ikke gjør noe |
|---|--:|---|---|---|
| Rush | 1 | Automatisk, 10 s varsel | 110 % i 30 s | Litt lengre kø |
| `Group Visit` **(ny)** | 4 | Spilleren sier ja ved porten | Åtte pasienter med samme plage, bonus for hele gruppen | Tilbudet går, ingen straff |
| `Outbreak` (vises som `Ships Arriving`) | 5 | Spilleren trykker `READY` | 90 s, 1,5 × pasienter, 40 % smittsomme | Plakaten blir hengende |
| Gjentatte oppdrag | etter 3 | Automatisk når æra 3 er ferdig og æra 4 ikke finnes ennå | Ett oppdrag om gangen med kjente regler, merker og litt `coins` | Oppdraget venter |

**`Outbreak` steg for steg** (id-en `outbreak` brukes bare i koden)

1. En plakat ved porten viser skip på vei inn (`Ships Arriving`), plagen og tre pads som hjelper.
2. Spilleren forbereder seg så lenge hen vil, og trykker `READY`.
3. Bølgen kommer. Musikken får trommer, og isolatet blir viktigst.
4. Resultatet er 1–3 stjerner for hvor mange som fikk hjelp, aldri for fart. Alle tre krever `Everyone cared for`. Én stjerne gir også penger.
5. Ny plakat kommer etter ca. 10 min spilling **(ny)**.

Lukkes appen midt i, avbrytes bølgen uten tap. Navnene er oppdiktede, som `Harbour Fever` og `Grey Cough` **(ny)**. Ekte epidemier omtales bare i `Discoveries`, uten poeng for døde og uten at noen gruppe får skylden. Vi selger aldri hjelp mot en bølge.

## 11. Mål og æraskifte

| Nivå | Eksempel | Belønning |
|---|---|---|
| Nå | `Bring clean tools` | Pilen, ingen bonus |
| Avdeling | `Hire 2 healers`, `Train to Qualified` | Litt `coins` |
| Hus | `Build the Almshouse`, `Complete 3 rounds` | Litt `coins` |
| Æra | Nøkkelbygg (også kjernehusene) + `coins` + aktivt mål | `NEW ERA` |
| Langt | Alle kort i en æra, tre stjerner i alle bølger | Pynt i `Museum` |

**Målbaren viser én ting**, valgt i denne rekkefølgen: ny regel → tom vare → råd til bygg → flaskehals i 30 s → anbefalt kjøp → hent mynter.

**Aktivt mål:** telleren øker bare mens appen er åpen. Skiftet krever også et antall behandlede (`goalTreated`).

| Æra | Målet som bruker den nye regelen | Behandlede i alt |
|--:|---|--:|
| 1 | `Treat 90 patients` | 90 |
| 2 | `Treat 10 red patients first` | 375 |
| 3 | `Deliver 30 clean tools` | 600 |
| 4 | Forslag: `Send 20 rested patients home` **(ny)** | 600 |

**`Then / Now`** vises ved hvert skifte i æra 1–11 **(ny)**. Kortet følger tannpine: behandlingstid, andel `Second Try` og ubehag (tre fjes), i forrige æra og nå. Første gang nytt utstyr brukes, kommer én kort linje, for eksempel `No more pain during surgery`. Tallene er spillregler, ikke historiske målinger, og kortet sier det.

**Trust:** 0–5 stjerner som et glidende snitt. Rask behandling trekker opp, og folk som går, trekker litt ned. Det gir høyst 25 % mer lønn og kan alltid hentes inn igjen.

## 12. Discoveries

Kodeksen er en bok med ekte historie. Den gir ingen fordel i spillet, så ingen må lese den.

| Regel | Innhold |
|---|---|
| Kort | 2–6 per æra, 57 i alt i `data/facts.json`. Tittel høyst 30 tegn, tekst høyst 120 |
| Åpnes av | Første bruk av et utstyr, en behandling eller et bygg (`links`). Aldri tilfeldig |
| Felt i data | `id`, `era`, `title`, `text`, `links`, `sources`, `check`, `note` |
| `check` | `confirmed` eller `caveat`. `source_only` er ikke lov i kort |
| Fremtid | Styres av `fiction` på æraen og `fictionFrom` på raden. Vises som eget ikon |
| Krav | Ingen kort uten kilde som er åpnet og lest. Usikkert får `may have` eller `around` |
| Ansvar | Teksten i `data/notices.json` står nederst i boken. Ingen doser eller oppskrifter |

Kortene om Onesimus og kinabarken gir æren til dem som visste det først. De skal være nøkterne og uten spøk.

## 13. Borte og prestige

**Borte**

`coins = snittinntekt × tid borte × andel`

| Del | Regel |
|---|---|
| Krav | Minst to ansatte og over 60 s borte |
| Tak og andel | Fast tak på 2 t. Andelen er 10 %, og økes til 20, 25 og 30 % i æra 5, 8 og 11 på `Night Fire`, senere `Night Shift` **(ny)** |
| Snittinntekt | Vanlig drift de siste ti aktive minuttene. Rush, bølger og videobonus teller ikke **(ny)** |
| Går videre | Kurs, vekstkar og andelen fra bemannede hus |
| Står stille | Smitte, tålmodighet, `Comfort`, bølger og aktive mål |
| Tilbake | Ett kort: tid, beløp, valgfri video for dobbelt. Så rett til flaskehalsen |
| Klokka er stilt | Negativ tid gir null. Lang tid stopper på taket. Ingen straff |

Mange bygg må ikke kunne kjøpes rett etter en pause. Bygg krever derfor at forrige bygg er brukt av ti pasienter **(ny)**.

**`New Clinic`**

| Beholdes | Nullstilles |
|---|---|
| `knowledge`, `trust`, `Discoveries`, `Hall of Health`, kjøp, innstillinger | `coins`, sykehus og hus, ansatte, rang, æra |

- Skjermen viser nøyaktig hva spilleren får og mister før bekreftelse. Paden pulserer aldri før minst 1 poeng er klart.
- Formelen står i B del 9. Første runde skal gi 1–3 poeng, altså 1,5–2,5 × inntekt.
- **Runde to er kortere, ikke bare lik:** ærakort og opplæring vises ikke på nytt, og gamle regler åpner fra start av æraen **(ny)**.
- Spillet kan fullføres uten prestige. Det er en snarvei, ikke et krav.

## 14. Finalen: `The Living Ship`

**Del 1: våkne.** Spilleren bygger 12 organer. Rekkefølge og roller står i r09, del `Finale`. Hvert organ får puls når det åpner, og `Heart` styrer rytmen for alle. Når alle lever, tar skipet sitt første åndedrag.

**Del 2: verdener i kø.** En verden er en pasient med kort, puls og fire trinn:

| Trinn | Gammel regel som brukes | Spilleren bærer |
|---|---|---|
| `Scan` | Diagnose (8), prøve (11) | `sample` |
| `Stabilise` | Triage (2), intensiv (10) | `blood`, `linen` |
| `Cure` | Medisin i trinn (9), dyrking (12) | `remedy`, `vaccine`, `part` |
| `Teach` | Skole og rang (2, 3, 6) | Ingenting. Hen underviser |

`tool` og `waste` går rundt på skipet hele tiden. Slik brukes alle åtte varer. `Teach` er kravet for å dra videre: verdenen skal klare seg uten skipet.

**Slutten:** Den siste verdenen, `Firstlight`, har mistet all teknologi. Spilleren går av med tomme hender. Kartet er æra 1, og samme matte ligger ved et bål. En ung healer går ved siden av og gjør det samme som spilleren gjorde i minutt null: plukker, bærer, blir stående. Når hen klarer det alene, er køen tom for første gang. Lampen på venterommet slukkes. Så tennes en ny, langt borte.

Etterpå velger spilleren `New Worlds` (endeløst) eller `Begin Again`. Ingenting går tapt ved å vente.

## 15. Godkjent når

| Test | Krav |
|---|---|
| Første minutt | `healer` kjøpt innen 60 s hos minst fire av fem nye testere |
| Kø | 3–6 synlige i vanlig drift, under 5 % går |
| Hender | Spilleren har en nyttig jobb minst 70 % av tiden i alle æraer **(ny)** |
| Flaskehals | Testeren peker riktig uten å lese tekst |
| Smitte | Testeren kan si hvem som smitter hvem |
| Bot | Aktiv bot og bot med pauser fullfører alle æraer uten stopp |
| Byen | Testeren finner `Tooth Tent` uten hjelp og kan si at sykehuset er størst og viktigst |
| Hus | Et bemannet hus går 10 min uten besøk, og sykehuset stopper aldri når et hus er fullt |
| Tone | Ingen død, blod, rødt kors, helseråd eller vits om pasienten |

**Må prøves:** kølengden, om `Second Try` er morsom eller irriterende, om `helper` bør få til 85 % og ikke 70, om spilleren bør velge neste pasient (`Call Next`), og om kurs på 60 s er for lange. Smitteringen, `Comfort` og fengselsrunden prøves i M3. Gangtiden til husene måles fra M1.

## Kilder

Kilder til kortene står i `data/facts.json`. Tid og kø bygger på r14, smitte på r12, roller på r13, tann på r10, institusjoner på r18, pads på r03 og finalen på r09, alle i `docs/research/`.

1. Barber som trakk tenner: https://en.wikipedia.org/wiki/Barber_surgeon og Fauchard 1728: https://en.wikipedia.org/wiki/Pierre_Fauchard (via r10)
