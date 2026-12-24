## Kort sagt

- **Dette dokumentet sier hvordan spillet oppfører seg.** Priser, plager og utstyr hører hjemme i datafilene. `01-BESLUTNINGER.md` (kalt B) vinner ved uenighet.
- **De første ti minuttene:** fire pasienter venter når spillet åpner. Spilleren kurerer den første etter ca. 14 s og ansetter `healer` innen 60 s.
- **Kartet har 16 faste felt langs en køgate.** Hver avdeling får sitt felt i sin æra og blir der. Bare æra 14 og 15 har nye kart.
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
| 10:00 | Omrisset av `Beeswax Pot` (240) vises med pris | Får et mål for resten av æraen | `Next: a wax pot for sore teeth` | Vil spille videre |

Nøkkelbygg i æra 1 er `Teaching Fire` (tidlig og billig) og `Beeswax Pot` (åpner etter 60 behandlede). De fem første kjøpene vises én om gangen (`guide` i `economy.json`). `NEW ERA` kom etter 19–20 min i alle 21 frø.

**Køen må synes.** En egen, enkel prøvebot (ikke i repoet) hadde bare 0,6–0,9 ventende i snitt etter de to første minuttene ved 90 % belastning. Regelen er derfor: **minst tre venter i æra 1, også mellom rush**. Er det færre, kommer neste pasient straks. Dette er ikke prøvd i et ekte spill.

## 3. Opplæring

| Prinsipp | Regel |
|---|---|
| Én pil om gangen | Pilen forsvinner når spilleren går riktig vei i 1 s |
| Én setning | Høyst sju ord ved figuren, aldri dialogboks. Forklaring av nye regler kan ha to setninger på ærakortet |
| Vis, så forklar | Regelen skjer én gang før teksten kommer |
| Spilleren kan ikke gjøre feil | Bare neste pad er synlig til de fem første kjøpene er gjort |
| Hjelp ved stillstand | Etter 12 s uten framgang kommer pilen tilbake. Den maser ikke mer enn én gang i minuttet **(ny)** |
| Ny æra | Ett kort: årstall, nyhet, oppgave. Så ett øvingsoppdrag med den nye regelen, uten tidspress |
| Tilbakekomst | Mål og flaskehals vises med én gang. Ingen repetisjon |

Bestått når fem nye testere kommer til `HIRE Healer` uten hjelp, og minst fire kan si hva som står fast.

## 4. Kartet

Køen har egen gate langs venstre side, som i konseptbildene. Rommene står i to rader til høyre, 280 × 240 enheter hver. Hele kartet er 8 × 240 = 1920 høyt og passer i 64 × 96 ruter à 20 **(ny)**. Et rom tar ca. 1,5 s å krysse med 160 enheter i sekundet. Porten er nederst, og bygget vokser oppover. I æra 1 står porten ved rad 2, så gangveien er kort **(ny)**. Tallet er æraen feltet åpner i.

```
 kø (120)   A (280)            B (280)
+-------+------------------+------------------+
|       | DAY CLINIC    11 | NEW CLINIC     6 |  8
|       +------------------+------------------+
|       | ORGAN LAB     12 | BLOOD BANK     9 |  7
| MUSE- +------------------+------------------+
| UM  2 | SURGERY        7 | INTENSIVE     10 |  6
| (vegg)+------------------+------------------+
|       | WARD           4 | DIAGNOSTICS    8 |  5
+-------+------------------+------------------+
|   K   | TREATMENT      1 | DENTAL         3 |==> DENTAL WING 7
|   Ø   +------------------+------------------+
|   G   | PHARMACY       1 | HYGIENE        2 |  3
|   A   +------------------+------------------+
|   T   | RECEPTION      2 | SCHOOL         2 |  2
|   A   +------------------+------------------+
|       | ISOLATION      5 | PREVENTION     6 |  1
+-------+------------------+------------------+
   ^ port: pasienter inn
```

**Slik føles veksten:**

| Æra | Åpne rom |
|--:|---|
| 1 | Matter, urter, bål. Alt får plass på én skjerm |
| 3 | + mottak, vann, skole, én tannstol |
| 7 | + sengesal, isolat, forebygging, kirurgi og hel tannfløy |

| Tema | Regel |
|---|---|
| Tomme felt | Vises som gress, sand eller grunnmur. Bare neste felt har omriss og pris |
| Bålet | Står mellom matter og urter i æra 1. Fra æra 2 flytter lærestedet til skolefeltet |
| Pads | Høyst seks stasjoner med pads per MVP-æra (kontrolleres). Andre stasjoner er utstyr uten pad: de følger med rommet |
| Kø | Går fra porten og opp gata. Maks 12 figurer, resten som `+23`. Køen går aldri over en pad |
| Dører | Rent går inn på venstre side av rommet, skittent ut til høyre **(ny)** |
| Museum | Får én gjenstand per æra. Ingen utgift, ingen riving |
| Kamera | Følger spilleren. Dobbelttrykk viser hele kartet i oversikt **(ny)** |
| Æra 13 | Samme kart, snudd: ladestasjoner i midten, pasienter langs veggene. Spilleren går ut med kuren |

**Nye kart**

```
Æra 14: Red Clinic                 Æra 15: The Living Ship
 (garden)---(ward)---(lab)         [Voice][Memory][Eyes]
     |         |        |                 [Spine]
 (water )===(HUB )===(dental)      [Skin][Lungs][Heart][Immune]
     |         |        |          [Hands][Veins][Stomach][Kidneys]
 (school)---(airlock)-(parts)             [Dock] <- worlds
```

På Mars er `===` vannrøret. Alt som vasker eller dyrker, må ligge langs det. På skipet er hvert felt ett organ.

## 5. Pads

| Type | Utseende | Koster | Gjør | Forsvinner |
|---|---|---|---|---|
| `BUILD` | Stor, stiplet omriss | `coins` | Åpner avdeling eller nøkkelbygg | Når bygget står |
| `HIRE` | Person med pluss | `coins` | Én ansatt til, maks tre | Etter 3/3, blir liten flis |
| `TRAIN` | Bok og streker | `coins` | Neste rang for hele rollen | Etter `specialist` |
| `COURSE` | Bok med maskinikon | `coins`, lite | Fjerner halv fart på nye maskiner | Når kurset er tatt |
| `UPGRADE` | Ikon for hva som blir bedre | `coins` | Ett nivå | Ved maks, blir liten flis |
| `ASSIST` | Åpen hånd, blå | Gratis | +50 % på én plass mens du står der | Aldri |
| `READY` | Klokke | Gratis | Starter `Outbreak` | Når ingen plakat henger |
| `NEW ERA` | Port med solstråler | `coins` | Skifter æra | Etter bruk |
| `NEW CLINIC` | Frø | Gratis | Prestige, krever bekreftelse | Aldri etter æra 6 |

**Betaling** følger B del 2. I tillegg:

- **Valg av tre pads:** er flere enn tre klare i et rom, vises de i denne rekkefølgen: løser flaskehalsen, `COURSE`, `BUILD`, `HIRE`/`TRAIN`, billigste `UPGRADE` **(ny)**.
- **Delbetalte pads bytter aldri plass** og skjules aldri.
- **Vis virkningen før kjøp**, for eksempel `Beds 4 → 5`. Hjelper ikke kjøpet nå, vises en liten `Later` **(ny)**.
- **Skriv alltid ordene.** `HIRE` betyr flere, `TRAIN` betyr bedre.

## 6. Pasienten

```
arrive -> [isolate] -> queue -> [triage] -> [test] -> treat -> [bed] -> pay -> leave
                         ^                              |
                         +-------- Second Try ----------+
```

Klammer betyr at steget åpner i en senere æra. En pasient har høyst fem stopp, også sent i spillet. Enkle plager hopper over prøve og seng.

| Tilstand | Regel |
|---|---|
| Ankomst | Følger kapasiteten til hele løypa, ikke bare første stasjon. Minst tre venter i æra 1 |
| Kø | Pasienten går selv. Ett ikon viser plagen. Bare den fremste viser full bestilling |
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
- **Blokkert smitte vises:** en liten `Blocked!` når håndvask eller luft stoppet ringen. Ellers merker ingen tiltaket (r12).
- **Før æra 8** ser spilleren tåke. `Microscope` gjør tåken om til små, runde bakterier og viser naboene. Reglene er de samme, men nå skjønner man dem.
- **Resistens** går fra 0 til 5. Antibiotika uten prøve gir +1, etter prøve −1. På 5 virker flasken halvt så fort til tallet synker. Skaden er aldri varig.
- **Smittede betaler likt.** Ellers lønner det seg å smitte folk.
- **Historien er ærlig:** `Herb Smoke` roer køen, men stopper ingen smitte. Det sier spillet rett ut.

## 9. Tannfløyen

| Æra | Innhold | Ny jobb for spilleren |
|--:|---|---|
| 1–2 | Tannpine behandles på vanlig matte | – |
| 3 | `Tooth Stall`: én stol, egen kort kø, `dentist` | Rene `tool` fra vasken ved siden av |
| 4–6 | Samme stol. Barberen tar tenner fra ca. år 1000, og første lærebok kommer i 1728 | Enkle oppgraderinger |
| 7 | **`Dental Wing`**: egen dør, tre stoler, `Dental School` | Trampe på `Treadle Drill` = `Assist` med lyd |
| 8–9 | Røntgen og bedøvelse | `sample` til bilde |
| 10–11 | Luftbor, implantat, fres | `part` (krone) til stolen |
| 12+ | Dyrkede tenner, merket som fremtid | `part` fra vekstkaret |

- **Fem linjer:** `Drill` gir fart, `Numbing` gir roligere kø, `Clean Tray` gir rene sett, `Tooth Lab` gir dyrere arbeid og `Prevention` gir faste kontroller.
- **`Prevention` må lønne seg:** hver kontroll gir jevn inntekt. Friske pasienter er aldri tapt inntekt.
- **Fløyen er valgfri å fullføre**, men skolen i æra 7 er et fint sted å nå `specialist` på `dentist`.
- **Tone:** myk borelyd som kan slås av. Ingen nål mot øyet, tang i nærbilde eller vitser om dårlige tenner.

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
| Æra | Nøkkelbygg + `coins` + aktivt mål | `NEW ERA` |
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
| Går videre | Kurs og vekstkar |
| Står stille | Smitte, tålmodighet, bølger og aktive mål |
| Tilbake | Ett kort: tid, beløp, valgfri video for dobbelt. Så rett til flaskehalsen |
| Klokka er stilt | Negativ tid gir null. Lang tid stopper på taket. Ingen straff |

Mange bygg må ikke kunne kjøpes rett etter en pause. Bygg krever derfor at forrige bygg er brukt av ti pasienter **(ny)**.

**`New Clinic`**

| Beholdes | Nullstilles |
|---|---|
| `knowledge`, `trust`, `Discoveries`, `Hall of Health`, kjøp, innstillinger | `coins`, bygg, ansatte, rang, æra |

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
| Tone | Ingen død, blod, rødt kors, helseråd eller vits om pasienten |

**Må prøves:** kølengden, om `Second Try` er morsom eller irriterende, om `helper` bør få til 85 % og ikke 70, om spilleren bør velge neste pasient (`Call Next`), og om kurs på 60 s er for lange. Smitteringen prøves i M3.

## Kilder

Kilder til kortene står i `data/facts.json`. Tid og kø bygger på r14, smitte på r12, roller på r13, tann på r10, pads på r03 og finalen på r09, alle i `docs/research/`.

1. Barber som trakk tenner: https://en.wikipedia.org/wiki/Barber_surgeon og Fauchard 1728: https://en.wikipedia.org/wiki/Pierre_Fauchard (via r10)
