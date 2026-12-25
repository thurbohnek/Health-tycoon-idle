# Retning: The Discovery Web

## Kort sagt
- **Ingen rett tidslinje.** Oppdagelsene henger sammen som et nett. Etter hver epoke står spilleren foran høyst tre veier og går dit hen vil.
- **Motoren er én setning:** *Every cure brings a new problem.* Hvert gjennombrudd gir en varig gave og en ny bakside. Baksiden peker mot neste oppdagelse.
- **Først eller sist, begge er bra.** Er du først ute, får du full gave og hele baksiden. Tar du oppdagelsen senere, får du 60 % av gaven, halv pris og ingen bakside.
- **Hva om?** Du kan finne bakteriene i 1350. Spillet viser alltid også det virkelige årstallet.
- **Alt kan nås i ett og samme liv.** Veier du ikke valgte, kommer tilbake som fløyer.
- **Hånda gjør det samme som i Molten Mill:** gå, bær, stå på ruta, finn flaskehalsen, se stedet forvandles.
- **25 epoker må lages, og spilleren ser 17 i ett liv.** Det er den store prisen for denne retningen.

**Status:** forslag. Bare den lille tallmodellen i del 9 er kjørt. Ingenting er spilt av mennesker.
## 1. Nettet
Spillet veksler mellom **møteplasser**, som alle kommer til, og **åpne nett**, der spilleren velger.

| Del | Epoker | Du velger |
|---|---|--:|
| Møteplass 1 | `First Fire` | – |
| Nett 1 | `Herb House`, `Water House`, `Quiet House`, `Bone Yard` | 2 av 4 |
| Møteplass 2 | `Great Hospital`: mange senger, lærere og bøker | – |
| Nett 2 | `Lens Room`, `Anatomy Hall`, `Sleep Theatre`, `Quarantine Port`, `Pox Garden` | 3 av 5 |
| Møteplass 3 | `City Hospital`: strøm, ambulanse, sykepleierskole | – |
| Nett 3 | `Mould Farm`, `Phage Garden`, `Ray Hall`, `Breath Ward`, `Open Doors` | 3 av 5 |
| Møteplass 4 | `Code Library`: gener og KI | – |
| Nett 4 | `Organ Garden`, `Micro Medics`, `Home Ward`, `Renewal Pod` | 2 av 4 |
| Møteplass 5–7 | `One Roof` → `Star Port` → `Living Ship` | Rekkefølge på arter |

**Flere dører til samme rom.** En epoke åpner når *én* av inngangene er funnet:

| Epoke | Innganger, én holder |
|---|---|
| `Lens Room` | `Water House` (samme brønn, samme feber) · `Quarantine Port` (det smitter) · `Anatomy Hall` · `Pox Garden` |
| `Sleep Theatre` | `Herb House` (søvnurter) · `Bone Yard` · `Anatomy Hall` |
| `Phage Garden` | `Lens Room` · `Water House` · `Quarantine Port` |
| `Home Ward` | `Open Doors` · `Breath Ward` · `Pox Garden` |

Inngangen avgjør hvem som gjør funnet i åpningsscenen: en brønngraver, en havnevakt eller en tegner.

**Smått fyller nettet.** `docs/atlas/` har nå 778 oppføringer og 1057 koblinger; 832 peker på noe som finnes. Hver epoke får 15–30 av dem som pasienter, redskaper, yrker og kort. Det er her «alt som er helse» får plass, uten nye epoker.

## 2. Slik spilles en epoke
| Trinn | Hva skjer | Omtrent tid i `Lens Room` |
|---|---|--:|
| 1. `The Problem` | En ny pasient ingen klarer. Baksiden av forrige gjennombrudd er synlig | 3 min |
| 2. `By Hand` | Spilleren bærer den nye varekjeden selv | 7 min |
| 3. `The Crew` | Ansett, lær opp og oppgrader. Flaskehalsen flytter seg | 20 min |
| 4. `The Answer` | Bygg ett svar på baksiden, valgt blant to eller tre | 5 min |
| 5. `The Breakthrough` | Nøkkelbygg + 40 pasienter med ny metode → stedet forvandles | 10 min |

**Forvandlingen:** Veggene reiser seg i nytt materiale, lyset skifter, klærne byttes og folk ser opp. 5–7 sekunder, kan hoppes over. Bålet står alltid i midten.

**Så kommer `Crossroads`.** Tre stier lyses opp fra bålet. Ved hver sti står en person med et problem og en halvferdig ting. Spilleren går bort og står stille i to sekunder. Senteret tjener penger hele tiden, og det er ingen klokke.

## 3. De første ti minuttene
Tidene til og med 4:50 bygger på simuleringen i `research/14`. Resten er ikke målt, heller ikke at `Second Mat` settes ned til 30.

| Tid | Spilleren | Lærer |
|---|---|---|
| 0:00 | Ett bål, én matte, én som holder seg til magen. Hent urter, stå ved matta | Bære og behandle |
| 0:55 | Kjøper `Healer` (25) | Ruter og hjelpere |
| 2:00 | `Second Mat` (30). Køen vokser | Flaskehals |
| 3:45 | `Better Herbs` (60) | Oppgradering |
| 4:50 | `Herb Runner` (90). Hendene blir fri | Automatikk |
| 5:30 | **Første lille valg:** To reisende kommer, én med bitter bark (feber) og én med flintbor (tannverk). Du følger én | Å velge er å gå |
| 8:00 | Den andre kommer igjen: `I learned a bit more. Interested?` Billigere nå | **Ingenting er tapt** |
| 9:00 | Nøkkelbygget `Big Fire`. Tre stier begynner å gløde | Sparemål |
| 10:00 | Første `Crossroads`: urter, vann, ro eller bein. Tre av fire vises | Nettet åpner seg |
## 4. Valgene
Regler for alle valg: **gaven varer hele livet. Baksiden varer til du bygger et svar.** Svaret du velger, blir en vane som også varer. Selve plassen, materialet og merket `Found here first` flyttes aldri.
### A. Etter `First Fire`: hva slags sted er dette?
| Vei | Varig gave | Bakside | Synlig | Svar |
|---|---|---|---|---|
| `Herb House` | Hyllene fylles raskere | Alle vil ha urter, og køen blir trang | Grønt klatrer over alt, røyk og farger | `Gatekeeper`, `Market Stall` |
| `Water House` | Folk hviler ut fortere | Bassenget blir skittent, og noen må bære vann | Kanaler og speilblankt vann mellom rommene | `Drain`, `Water Wheel` |
| `Quiet House` | Nesten ingen går fra køen | De blir lenge, og mattene er opptatt | Sovesal, klokker, lave stemmer | `Morning Walk`, `Guest House` |
| `Bone Yard` | Kort behandling, mange per time | Bråk gjør de andre urolige | Skinner, strikk, folk som øver på å gå | `Music Corner`, `Thick Walls` |
### B. Etter `Great Hospital`: hva om bakteriene ble funnet tidlig?
| Vei | Varig gave | Bakside | Synlig | Svar |
|---|---|---|---|---|
| `Lens Room` | Smitte stopper ved hver vask | **Ingen tror deg.** Alle må forbi vasken, og opplæring tar lenger tid | Hvite vegger, fat ved hver dør, glasslinser som kaster lys. Pestflaggene i byen er borte | `Public Show`, `Nurse School`, `Soap Works` |
| `Sleep Theatre` | Operasjoner uten uro, god betaling | Flere operasjoner gir flere sår som må ligge | Rund sal, dempet lampelys | `Steam Kettle`, `Clean Linen`, `Lens Room` |
| `Quarantine Port` | Tåler store bølger | Halve gården er ventehus, og veiene blir lange | Skip, flagg, egen brygge | `Rope Ferry`, `Harbor Clinic` |

*Virkeligheten:* Leeuwenhoek så mikrober fra tennene i 1683, og Koch påviste tuberkulosebakterien i 1882. Funn i 1350 er **ren fantasi** og merkes slik.
### C. Etter `City Hospital`: mugg eller fager?
| Vei | Varig gave | Bakside | Synlig | Svar |
|---|---|---|---|---|
| `Mould Farm` | Én medisin til nesten alle, tomme senger | **Bakteriene lærer.** Medisinen virker gradvis litt saktere, aldri under 80 % | Kobbertanker, varmt gult lys | `Test First`, `Clean Air`, `Phage Garden` |
| `Phage Garden` | Treffer nøyaktig, ingen motstand bygger seg opp | Hver pasient må få sin egen flaske, og det gir mye bæring | Hundrevis av små lysende glass, elveprøver | `Phage Library`, `Bottle Rail` |
| `Ray Hall` | Riktig rom første gang | Alle vil ha bilde, så køen flyttes dit | Mørk sal, lysende bilder på veggen | `Referral Desk`, `Second Reader` |

*Virkeligheten:* Fager er brukt mot bakterier siden 1917, og et institutt i Tbilisi har arbeidet med dem siden 1923. Penicillin tok over det meste. «Ingen motstand» er en spillforenkling.
### D. Etter `Code Library`: hvor går kuren?
| Vei | Varig gave | Bakside | Synlig | Svar |
|---|---|---|---|---|
| `Organ Garden` | Løser det ingen andre kan | Organer trenger tid og plass til å gro | Drivhus med svevende, bankende former | `Growth Lamps`, `Shared Garden` |
| `Micro Medics` | Behandling på sekunder | Svermen pynter blodårene og må lades | Sølvstøv som danser i lyset | `Swarm School`, `Charging Pool` |
| `Home Ward` | Færre senger, pasienten er hjemme | Lang vei ut, så hjelperne er lenge borte | Lys i hvert vindu i byen, droner | `Night Riders`, `Neighbor Nurse` |
| `Renewal Pod` | Personalet blir erfarne mestere | **Alle lever lenger**, så køen av små plager vokser | Kapsler som blader, folk med 150 lys på kaka | `Birthday Check`, `Garden of Company` |
### E. I `Star Port`: hvem svarer vi først?
Tre lys blinker. Arten du svarer først, bestemmer havnas grunnklima og blir læremester for resten. `Karrok` gir gratis varme, men naborommene lekker. `Issil` holder varer friske lenge, men alt må bæres raskt. `Mirrimi` er lette å huse, men tolv skal svare hver gang. Alle ni arter fra `research/20` kommer til slutt.

**Ikke tegnet ut ennå:** `Anatomy Hall`, `Pox Garden`, `Breath Ward` og `Open Doors` (psykisk helse i nærmiljøet) trenger samme gave, bakside og svar.

## 5. Det du ikke valgte, kommer tilbake
| Vei | Når | Slik |
|---|---|---|
| `Letter` | Etter neste møteplass | Noen et annet sted fant det. En lærer banker på. Fløy til halv pris, 60 % gave, ingen bakside |
| `Need` | Når en bakside plager deg | Svaret kan være en vei du gikk forbi |
| `One Roof` | Sent på 2100-tallet | Åpner bare når alle løse tråder er koblet. Derfor kan **alt** nås i ett liv |
| `Another Fire` | Etter `Great Hospital`, frivillig | Nytt liv, og nye tråder kan bli først |

Én løs tråd ligger fremme om gangen, som et tau ved bålet. Resten er i `Thread Wall`.

**Ingen feller:** De første fem minuttene kan man gå tilbake og velge om uten tap. En bakside kan ikke ta mer enn 20 % av ett steg. Svarene får flaskehalspila når baksiden faktisk er årsaken. Selve veiskillet har ingen pil.
## 6. Året og «hva om»
`Year Wheel` får to visere: **`Our World`** og **`History`**.

| Regel | Eksempel |
|---|---|
| Kortet viser begge år | `Found here: 1350 · In real history: 1882` |
| Er du tidlig, er den `Ahead of Its Time` | Opplæring og deler koster 25 % mer |
| Er du sen, er den `Well Known` | Prisen og læreren i del 5 |
| Fysiske krav kan aldri hoppes over | Røntgen krever strøm og glassrør. Den kan derfor ikke komme i steinalderen |
| Fremtid og oppdiktet historie har stiplet søm | Spilleren vet alltid hva som er ekte |

**Dette bøyer et eldre krav** om at teknologi kommer når den ble oppdaget. Se spørsmål 1 i del 12.
## 7. Idle og borte
- **Ingen valg tas mens du er borte.** Ingen bakside vokser, og ingen blir sykere.
- Tak på 2 timer og 10–30 % av inntekten, som i dagens forslag. Alle veier gir **like mye** i verdi.
- Valget bestemmer **hva du kommer hjem til**, hver verdt ca. tre minutters inntekt:
  - `Herb House`: fulle hyller. `Water House`: alt er rent. `Quiet House`: en rad uthvilte pasienter betaler på vei ut.
  - `Phage Garden`: nye flasker ferdig dyrket. `Home Ward`: dronene kommer inn på rekke med betaling.
- **`Night Study`:** legg én løs tråd ved bålet før du går. Den blir inntil en tredel billigere. Borte-penger kan kjøpe nivåer og fløyer, men et gjennombrudd krever 40 pasienter med spilleren til stede.

## 8. Enkelt på telefon, og grunn til å spille igjen
- **Høyst tre stier, tre ruter og ett mål om gangen.** Er flere enn tre åpne, vises de to som passer pasientene dine best, og én fra et område du har brukt lite.
- Hver sti viser tre ting: bilde av stedet, `+` med ett ikon, `!` med ett ikon. Høyst åtte ord.
- **Nettet er aldri en meny man må lese.** `Thread Wall` er for den som vil. Den som bare går mot det fineste lyset, klarer seg også.
- **Nytt liv:** hver epoke du er først med for første gang, gir `knowledge`. Den gir fart, ikke hopp over epoker. `Thread Wall` samler verdenene dine: `The world that saw germs in 1350`. Ingen *må* starte på nytt for å se slutten.
## 9. Liten tallmodell
**Oppsett:** fire steg (inngang, behandling, senger, varer). Inntekten er det svakeste steget. Gave ×1,35 på ett steg, bakside ×0,80 på et annet, svar koster 10 % av nøkkelbygget. Sen fløy gir ×1,21 og koster halvparten av et nøkkelbygg fra sitt eget nett. Åtte oppgraderinger per epoke. Priser følger epokens nummer, ikke hvilken vei man tok.

| Kjøring, 3 000 tilfeldige av 255 840 lovlige rekkefølger | Raskest | Midt | Tregest |
|---|--:|--:|--:|
| Kjøper alltid det svakeste steget | 14,8 t | 15,2 t | 15,6 t |
| Kjøper på måfå halve tiden | 16,2 t | 17,4 t | 18,7 t |
| Bygger aldri et svar | 21,1 t | 21,6 t | 22,2 t |
| Tar aldri tilbake en løs tråd | 17,3 t | 17,9 t | 18,3 t |

- **2 331 ulike utvalg** av epoker. Hvert veiskille hadde minst to åpne veier.
- Ingen enkelt epoke endret totaltiden mer enn ca. 0,3 %. Gjør vi gaven i `Lens Room` mye for sterk (×1,6), blir livet 3–4 % kortere.
- Å overse alle ti baksidene gjennom et helt liv gir ca. 40 % lengre tid, men stopper aldri spillet.

**Hva modellen ikke viser:** Inngangene i `waysIn` er våre egne forslag. Balansen følger mye av at alle gaver er like store og at oppgraderinger retter opp det svakeste. Kø, gåing, borte-tid, årstillegget i del 6 og ulike regler er ikke med. «Like raskt» er heller ikke «like gøy». Timene er grove. Skriptet var midlertidig og ligger ikke i repoet.

## 10. Slik kan én utvikler bygge det
```json
{"id":"lens_room","web":2,"waysIn":["water_house","quarantine_port","anatomy_hall","pox_garden"],
 "realYear":1882,"earliest":1350,"fiction":"early",
 "gift":{"rule":"spread","value":0},"burden":{"rule":"extra_step","value":0.8},
 "answers":["public_show","nurse_school","soap_works"],
 "kit":"whitewash","keyStation":"lens_table","awayReturn":"clean_rooms","atlas":["…"]}
```
- **Seks bakside-regler dekker alt:** `spread`, `extra_step`, `long_stay`, `extra_item`, `wave`, `slow_drift`. Ingen kode per epoke.
- **Fast plass:** hver epoke er én hall med samme fotavtrykk. Den kan stå som ny ring (først) eller fløy (sen) med samme modeller. Midten bytter drakt til siste epoke. Vi lager altså 25 drakter, ikke alle kombinasjoner.
- **Lagring:** rekkefølgen av valg, fløyer og nivåer. Ingenting mer.
- **Automatisk sjekk:** minst to åpne veier ved hvert skille, minst to svar per bakside, `One Roof` kan alltid nås, og en bot spiller tilfeldige ruter hver natt.

| Trinn | Innhold | Spørsmål det svarer på |
|---|---|---|
| Prøve | `First Fire`, `Water House`, `Bone Yard`, én løs tråd. Grå klosser | Merker folk at valget betyr noe? |
| Første versjon | Møteplass 1–2 og nett 1: 6 epoker, spilleren ser 4 | Spiller de videre? |
| Lansering | + nett 2 og `City Hospital`: 12 epoker, spilleren ser 8 | Starter de et nytt liv? |
| Senere | Nett 3–4, `One Roof`, romvesener, skip | – |

## 11. Fremtid, romvesener og romskip
- **Fremtidige kurer** er vanlige noder i nettet, med samme regel: også de får en bakside. Slik blir ikke fremtiden bare «mer av alt».
- **`One Roof`** kobler alle trådene. Lyset fra det ferdige nettet er det romvesenene ser.
- **Romvesenene har hatt sitt eget nett.** `Thoom` ser ikke og fant aldri linsen, men de kan lyd bedre enn oss. Man bytter tråder: vi gir én, de gir én.
- **`The Living Ship` er nettet ditt som skip.** Seksjonene vokser ut i den rekkefølgen du fant trådene. To spillere får ulik form av de samme delene.
- **Slutten:** På `Firstlight` sitter en ung healer ved et bål. Eleven spør: `Which way first?` og går mot en vei du selv aldri tok først. Så kan du følge etter, i et nytt liv.

## 12. Svakheter og spørsmål
**Ærlig om svakhetene**
1. **Mer arbeid:** 25 epoker mot 16 i den rette planen. En spiller ser 8 av 12 epoker i lanseringen som hovedepoke; resten som fløy.
2. **Valgene kan føles like.** Trygge og jevne valg blir lett kjedelige. Forskjellen må ligge i bevegelse, lyd og arbeid, ikke i prosenter.
3. **Baksiden kan oppleves som straff** rett etter en seier. Den må komme noen minutter senere, og med humor.
4. **Historien blir løsere.** Noen kan tro at «hva om» er sant. To årstall hjelper, men er ikke testet.
5. **Møteplassene gjør nettet mindre fritt** enn det høres ut. Uten dem blir fortelling, balanse og grafikk for mye for én person.
6. **Rekkefølgen kan bli rar.** Sene epoker må se bra ut ved siden av hvilken som helst tidlig. Dette er største risiko i grafikken.
7. **Lite nytt i sjangeren er bekreftet.** Vi har ikke søkt etter andre idle-spill med forgrenet historie.

**Billigere utgave:** 2 av 3 i nett 1, 2 av 4 i nett 2 og 3, 1 av 3 i nett 4. Da må 21 epoker lages, og spilleren ser 14.

**Eieren bør svare på**
1. Kan ting oppdages tidligere enn i virkeligheten når kortet viser det ekte årstallet? *Anbefalt: ja, ellers faller mye av ideen.*
2. Skal det du ikke valgte komme tilbake i samme liv? *Anbefalt: ja, som svakere fløy uten bakside.*
3. Hva frister mest: baksidene, «hva om» eller at skipet får din form? *Det bør prøves først.*
