## Kort sagt

- **Motor:** canvas 2D, Capacitor og `studio-kit`, med ny spillkode i små ES-moduler som bygges til én HTML-fil.
- **Fire deler:** `sim` regner, `data` bestemmer, `render` tegner, `app` kobler sammen. Simuleringen vet ikke at skjermen finnes.
- **Fast tidssteg, 30 ganger i sekundet.** Samme kode kjører i spillet og i Node, så boter kan spille timer på sekunder eller minutter.
- **En ny æra eller et nytt hus er nye rader i `data/` og én tegnemappe.** Husene går på seks felles regeltyper (del 13). Hver fil har én eier om gangen, så mange agenter kan jobbe samtidig.
- **Lagring har versjonsnummer.** En feil på `live` rettes framover, fordi eldre kode ikke kan lese nyere lagring.
- **M0 avgjør tegningen:** 60 pasienter og 15 ansatte på ekte, rimelig Android. Holder det ikke 30 bilder/s, byttes bare tegnemotoren til PixiJS.
- **Google Play får minnegrenser fra 15. februar 2027** [1]. Vi måler minne fra M0.

ID-er følger `01-BESLUTNINGER.md`. Alle budsjetter er forslag til de er målt. `(r04)` betyr fil 04 i `docs/research/`. `MM` betyr `molten-mill-idle/`, lest 24.12.2026 på v7.18.2.

## 1. Motorvalg

| Valg | Grunn | Dom |
|---|---|---|
| **Canvas 2D** | Hele kitet kan brukes, og ren tekst passer agenter. Bakte bilder løser tegneproblemet fra Molten Mill (r04) | **Velges** |
| PixiJS | Kitet virker fortsatt, men siden vokser med 257 kB gzip (r17) | Reserve hvis M0 feiler |
| Phaser, three.js | Mer enn vi trenger uten 3D | Nei |
| Godot, Unity, Defold | Reklame, kjøp, sky og live-oppdatering må kobles på nytt | Nei |

**Språk:** JavaScript med typer i kommentarer (JSDoc), sjekket av `tsc --noEmit`. esbuild sjekker ikke typer selv [2]. Simuleringen kan da kjøres i Node uten bygging.

## 2. Slik henger det sammen

`data/*.json` → `sim.step(state, input)` → `events` + `view` → `render`, `ui`, `audio`, `stats`

| Regel | Følge |
|---|---|
| `sim` importerer bare `contracts` og får data inn som argument | Ingen DOM, klokke, lagring eller `Math.random` |
| `render` leser bare `view` | Bildet kan ikke gjette noe annet enn logikken |
| Spiller og bot bruker samme `input` | `{move, commands}`, aldri direkte endring av `state` |
| Alt som skjer, blir én hendelse | Lyd, kort og statistikk leser samme `patient_treated` |
| Bare `sim/economy` endrer `coins` | Ingen salg utenom regnskapet |

**Løkka i `app/loop.js`:** samle opp tid, kjør hele steg på 1/30 s, og tegn mellom forrige og nåværende posisjon. Metoden er kjent [3]. Høyst fem steg per bilde. Er appen skjult i over 60 s, brukes formelen for borte-inntekt i stedet.

**Tilfeldighet:** egen generator med frø i `state`. Opptak spilles likt i samme Node-versjon. Noen `Math`-funksjoner kan gi litt ulike svar i andre motorer [4].

## 3. Mapper og eiere

```text
health-tycoon-idle/
├─ data/
│  ├─ eras.json  ailments.json  treatments.json  items.json
│  ├─ stations.json  staff.json  hygiene.json  economy.json
│  ├─ facts.json  notices.json
│  ├─ institutions.json             sykehuset og alle hus (del 13)
│  ├─ palettes.json                 lages i M0-06
│  └─ maps/  schema/                bykart med tomter, lages i M1-01
├─ src/
│  ├─ contracts/            typer: state, input, events, view, era
│  ├─ sim/
│  │  ├─ core/              step, rng, rekkefølge, borte-inntekt
│  │  ├─ patients/          ankomst, kø, triage, tålmodighet
│  │  ├─ stations/          plasser, behandling, flaskehals
│  │  ├─ staff/             roller, rang, HIRE, TRAIN, COURSE
│  │  ├─ carry/             stabel, lager, varekjeder
│  │  ├─ hygiene/           skitt, smittering, Outbreak
│  │  ├─ institutions/      tomter, drift, nær/fjern, overføring, LINK
│  │  │  └─ rules/          én fil per regeltype
│  │  ├─ economy/           coins, pads, husandel, trust, New Clinic
│  │  ├─ progress/          mål, gjentatte oppdrag, NEW ERA, Discoveries
│  │  └─ nav/               rutenett, flytfelt, kollisjon
│  ├─ save/                 lesing, reservekopi, migrations/
│  ├─ render/
│  │  ├─ core/              kamera, lag, sortering, kvalitet
│  │  ├─ backend/           canvas2d.js, eventuelt pixi.js
│  │  ├─ actors/            dukke, gange, atlas for folk
│  │  ├─ fx/                mynter, ringer, skitt, smitte
│  │  ├─ eras/<era_id>/     gulv, utstyr, klær, sykehusets fasade
│  │  └─ houses/<id>/       ett hus: old, modern, future
│  ├─ ui/                   HUD, kort, menyer, bykart, texts.en.json
│  ├─ audio/                stemmer og lyd per æra
│  ├─ kit/                  eneste sted som bruker window.Studio
│  └─ app/                  oppstart, løkke, input, bildefrekvens
├─ bots/                    active, casual, newbie, clumsy
├─ tests/                   unit, invariants, eras, saves, browser
├─ tools/                   bygg, grensesjekk, størrelse, ikonsjekk
├─ prototype/               kast-prototype fra M0-11, slettes etter M0-12
├─ studio-kit/              kopi, endres bare av kit-eieren
├─ .github/  app-assets/  store/
└─ studio.config.json
```

Rollene og mappene deres står under `roles` i `tasks/tasks.json`, og `next-tasks.mjs` kontrollerer dem. Data eies slik:

| Rolle | Filer i `data/` |
|---|---|
| `designer` | Alle tabeller unntatt de under, pluss `maps/` og `schema/` |
| `historiker` | `facts.json`, `notices.json` |
| `grafiker` | `palettes.json` |

**Slik unngår vi konflikter**

1. Trenger du noe i en annen mappe, be eieren.
2. Kontrakten endres først, i en egen liten endring.
3. Tabellene er felles filer. Derfor har bare én oppgave om gangen `designer`-filene. Bygget finner grafikkmappene selv.
4. `dist/` lages bare ved utgivelse, ikke på arbeidsgrener.
5. `tools/check-boundaries.mjs` stopper ulovlige importer og filer utenfor eierens mappe.

### Størrelsesgrenser

| Hva | Mål | Stopper bygget |
|---|---:|---:|
| Kodefil | 250 linjer | 400 linjer |
| Funksjon | 40 linjer | 80 linjer |
| Linje | 100 tegn | 120 tegn |
| `sim`-mappe | 1 000 linjer | 1 500 linjer |
| Æramappe med grafikk | 35 kB minifisert | 60 kB |
| Husmappe med alle drakter | 12 kB minifisert | 20 kB |
| Tabell i `data/` | Én rad per linje | 250 rader |
| Ferdig side ved lansering | 1 MB, 400 kB gzip | 1,3 MB |

Molten Mill er 2,78 MB (r04). Kitet tar 62 kB av den (målt).

## 4. Data i stedet for æra- og hustester

`eras.json` slik den er i dag, pluss feltene `M1-01` legger til (merket):

```json
{
  "id": "classical_world", "order": 3,
  "newRule": "Clean tools and the Qualified rank",
  "activeGoal": { "event": "clean_tool_delivered", "count": 30, "text": "Deliver 30 clean tools" },
  "newItems": ["tool"], "bottleneckStation": "instrument_rack",
  "palette": "P2", "release": "mvp", "fiction": false,

  "rulesOn": ["clean_tools", "rank_qualified"],
  "onLeave": { "tool": "coins" }
}
```

De to siste feltene er nye i `M1-01`. Samme oppgave gir hver stasjon `workSec` og `slots`. `economy.json` peker på stasjonene med `station`, og bare de har pads.

- Regler slås på og samles gjennom æraene. Koden spør `rules.has('clean_tools')`, aldri om æranummer. Et søk i CI stopper `era >=` og navnet på et bestemt hus i `src/sim/`.
- `onLeave` sier hva gamle varer blir til. Mangler en vare, stopper bygget.
- Skjemaet sjekker format. En test sjekker at ID-er finnes, stasjoner kan nås, og varekjeder har høyst tre stopp.

## 5. Tilstand og lagring

| Del av `state` | Innhold | `New Clinic` |
|---|---|---|
| `run` | æra, `coins`, bygg, nivåer, ansatte, lager, mål, `houses` | Nullstilles |
| `keep` | `knowledge`, `trust`, `discoveries`, statistikk | Beholdes |
| `live` | figurer, stabler, framdrift, flytfelt | Lagres ikke direkte |

| Nøkkel (forslag) | Innhold | Til skyen? |
|---|---|---|
| `health.save` | `{v, savedAt, run, keep}` | Ja |
| `health.saveBak` | Siste gode lagring | Nei |
| `health.own2x`, `health.boost` | Kjøp og 2×-tid | Nei, kjøp hentes fra butikken |
| `health.device` | Zoom, lyd, kvalitet | Nei |

Prefikset `health.` er uavhengig av spillnavnet og må aldri endres etter lansering. Nøkler som ikke skal til skyen, legges i `Studio.cloud.skip` med **eksakt** navn.

**Når:** hvert 15. sekund, etter kjøp og æraskifte, og når appen skjules. Lagringen må skje før kitets skykopi. Pasienter under behandling går tilbake i køen, og varer i hendene går til lageret.

**Migreringer**

1. `src/save/migrations/001-to-002.js` er en ren funksjon. Utgitte filer endres aldri.
2. Les → sjekk → migrer stegvis → rydd ugyldige tall. Reservekopien overskrives først når spillet har startet.
3. Hver utgitt versjon får eksempellagringer i `tests/saves/`, som alltid må kunne åpnes.
4. ID-er slettes ikke. De får en erstatning i en liste.
   Et nytt hus trenger ingen migrering: mangler det i lagringen, er det ikke bygd.
5. Er lagringen nyere enn koden, skrives ingenting. Spillet viser `Update needed`.

Punkt 5 gjelder også tilbakerulling: kitet godtar en ny side når versjonsnummeret er **likt** (`MM/studio-kit/runtime/50-live-update.js:42`). En gammel side kan altså møte en ny lagring.

**Størrelse:** mål 50 kB, test stopper ved 200 kB. Kitet dropper skylagring over 500 000 tegn uten varsel (`10-cloud.js:74`). Capacitor advarer om at telefonen kan slette `localStorage` når den mangler plass [5]. Skykopien hjelper bare spillere med nett.

## 6. Pasienter, kø og ansatte

| Tilstand | Neste | Lagres som |
|---|---|---|
| `arrive` | `queue` | Antall per triagemerke |
| `queue` | `triage` eller `treat` | Merke og ventetid |
| `triage` | `queue` | Samme |
| `diagnose` (fra æra 8) | `queue` | Samme |
| `treat` | `recover`, `pay` eller `Second Try` | Tilbake i køen |
| `recover` (fra æra 4) | `pay` | Seng opptatt, resttid |
| `pay` | `leave` | Penger utbetalt |

- **Køplasser er faste punkter.** Figurer trenger derfor ikke unngå hverandre. Smitte ser bare på nabopunktet.
- **Én reservasjon om gangen:** en pasient eier køplass, stasjon eller seng. Alt slippes samlet når pasienten går.
- **Overskudd bak `+23`** er poster med merke og ventetid, ikke figurer.
- **Stasjoner deler kø per type.** De melder `working`, `no_staff`, `no_medicine`, `no_bed` eller `dirty`. Flaskehalsen bruker snitt over 60 s og bytter først etter 10 s (r14).
- **Ansatte:** `idle → fetch → deliver → work → course`. Oppgaver deles ut fra én liste, fem ganger i sekundet, i fast rekkefølge.

### Veifinning

- Ett kart på ca. 72 × 96 ruter à 20 enheter. Ett flytfelt per mål deles av alle som skal dit.
- Hvert felt lagrer bare retning: 6 912 byte. Molten Mill bruker 213 kB per felt (r04). Høyst 64 felt gir ca. 0,44 MB.
- Et hus trenger bare ett felt, til døra. Innenfor tomta går figurene faste linjer mellom dør, kø, plass og utgang.
- Egen prøve i Node på 64 × 96 ruter: 0,25–0,32 ms per felt. Større kart måles i `M0-05`. 80 figurer brukte 0,14 s på én spilltime, men prøven hadde **bare gange**.
- Felt lages på nytt når noe bygges. Trykk for å gå bruker samme felt.

## 7. Tegning

| Lag, bakerst først | Hvordan |
|---|---|
| 1 Gulv | Bakte ruter, nærmest kamera først |
| 2 Skitt og smittering | Små merker, tegnes bare ved behov |
| 3 Pads | Lik form i alle æraer |
| 4 Utstyr, figurer og varer | Fra atlas, sortert på føttenes y |
| 5 Effekter | Mynter og ringer, med fast tak |
| 6 Skilt og flaskehals | Faste plasser |
| 7 HUD og kort | HTML over canvas |

`backend` har få kall: `loadAtlas`, `sprite`, `rect`, `text`, `flush`, `dispose`. Æra- og husmapper leverer bare tegnefunksjoner til bakingen, så PixiJS kan ta samme atlas.

**Baking:** folk, klær og hudtone settes sammen på forhånd, slik MDN anbefaler [6]. Arbeidet deles i biter på høyst 8 ms bak ærakortet. Gammelt atlas frigis etterpå. Fjerne hus tegnes som ett ferdig bilde med skilt; stoler og folk bakes bare for nære hus.

## 8. Ytelse og batteri

| Budsjett | Grense | Måles |
|---|---:|---|
| Ett `sim`-steg i Node, 60 pasienter og 12 hus | 0,1 ms i snitt | Hver endring |
| `sim` + tegning i JS på testtelefonen | 10 ms, 95 av 100 bilder | M0 og hver utgave |
| Bilder/s ved bevegelse | Mål 60, minst 30 | M0 |
| Bilder/s i ro, i menyer og kort | 30 | Automatisk test |
| Atlas i minnet | 70 MB | Egen teller |
| Alle canvas samlet | 120 MB | Egen teller |
| Første spillbare bilde | 3 s etter introen | M0 |
| Batteri, 20 min og halv lysstyrke | Høyst 5 prosentpoeng | M0, begge telefoner |

**Google Play, lest 24.12.2026:**

| Måling | Grense | Følge |
|---|---|---|
| Minne for spill på 4 GB-telefon | 2,25 GB i forgrunnen, 2 GB i bakgrunnen [1] | God margin, hvis vi ikke lekker |
| Bildeminne | 200 MB i bakgrunnen, 400 MB når appen er mellomlagret [1] | Om canvas i WebView telles, er **ikke bekreftet** |
| Treg økt | Over 25 % av bildene tar mer enn 50 ms. Egen måling ved 34 ms [7] | 30 bilder/s ligger tett på 34 ms. Følg tallet etter lansering |

**Kvalitet senkes i denne rekkefølgen:** effekter → oppløsning (2 → 1,25) → færre synlige figurer (25 pasienter og 10 ansatte). `Battery saver` gir alltid 30 bilder/s. Skjult app lagrer, og stopper løkke og lyd.

## 9. Tester og boter

| Test | Fanger | Når |
|---|---|---|
| Typer, grenser, størrelse, skjema | Ulovlige avhengigheter og feil ID | Hver endring |
| Enhetstester per `sim`-mappe | Feil i reglene | Hver endring |
| Invarianter | NaN, negative penger, mistet vare, pasient med to plasser, låst figur | Hvert steg i botkjøring |
| Hus nær og fjern | Ulike `coins` eller tapt pasient når spilleren går fram og tilbake | Hver endring |
| Alle æraskifter med fullt lager og full kø | Ting som blir liggende | Hver endring |
| Lagre, last og spill videre fra alle tilstander | Tapt framgang | Hver endring |
| Gamle lagringer | Migreringer | Hver endring |
| Playwright | Pad av og på, tilbakeknapp, kort, tekst over tekst | Før sammenslåing |
| Bilder per æra | Kontrast, rødt kors, uventet endring | Før sammenslåing |
| Ekte telefoner | Varme, batteri, minne, lydavbrudd | M0 og hver utgave |

| Bot | Spiller slik | Må vise |
|---|---|---|
| `active` | Kjøper det flaskehalsen peker på, og bygger neste hus når det åpner | Tempoet i del 9 i fasiten |
| `casual` | Tre korte økter per dag | Borte-inntekt er nyttig, men hopper ikke over æraer |
| `newbie` | Venter 2 s, går feil av og til | Første `healer` innen 60 s |
| `clumsy` | Kjøper dårlig og lar skitt ligge | Kommer alltid videre |

Boter ser bare det spilleren ser. Æra 1–12 gir ca. 16–30 spilltimer. Med 0,1 ms per steg tar det ca. 3–5 minutter pluss botens egen tid. Kort bot kjører ved hver endring, hele spillet hver natt. Feil lagrer frø og input. Alle tester har tidsgrense, og rød test stopper sammenslåing.

## 10. Studio-kit, bygg og live

| Hook | Vårt svar |
|---|---|
| `isPlaying` | `true` når ingen kort eller meny er åpne |
| `canReload` | `false` under reklame, kort, `Outbreak` og æraskifte |
| `pause`, `resume`, `audioReset` | Stopp løkka, bygg lyden på nytt |
| `grant`, `owned` | Skriv kjøpet i `health.own2x`, utenfor lagringen |
| `back` | Lukk øverste kort |
| `statsInfo` | Æra, minutter og antall behandlede. Ingen helsedata |

2× fra video og kjøp beregnes i `app` og sendes til `sim` som tall. Bruk samme kit-moduler som Molten Mill.

**Bygg:** sjekk data → lag lister → esbuild til én minifisert fil → bygg inn font → `studio-build.mjs` → størrelseskontroll. I `studio.config.json`: `game.html` = `build/game.html`, `game.out` = `dist/index.html`.

**Utgivelse**

1. `main` går til beta. Testet kode går til `live`, etter prøve på begge telefoner med lagring fra forrige utgave.
2. `Games live` kopierer til nettsiden. Om den godtar `dist/index.html`, er **ikke sjekket**.
3. Går noe galt, rett framover. Ikke legg ut kode med lavere lagringsversjon.
4. Apple forbyr nedlastet kode som innfører eller endrer funksjoner [8]. Send nye æraer, hus, systemer og plugins i ny butikkversjon. Bruk live til feil og balanse.

**Ønske til kit-eieren:** siden lastes helt ned hvert 10. minutt (`50-live-update.js:67`). En liten versjonsfil ville spart data og batteri.

## 11. Fra Molten Mill

| Del | Hvor i `MM` | Gjør slik |
|---|---|---|
| `studio-kit` og app-workflows | `studio-kit/`, `.github/workflows/studio-*.yml` | **Kopier** med kitets `install.mjs` |
| Lydavbrudd | `src/6_main.js:80-90` | **Port** til `src/audio` |
| Bildefrekvens og hvile | `src/6_main.js:121-135` | **Port** til `src/app` |
| Tilpasset kvalitet | `src/5q_quality.js:51-82` | **Port**, men egne mål |
| Pad: stå stille, delbetal, gå av | `src/3_sim.js:1037-1048` | **Port regelen**, skriv ny kode |
| Reservekopi | `src/1_core.js:533-540` | **Port** til `src/save` |
| Zoom rundt fingrene | `src/6_main.js:109-117` | **Port** |
| Video og 2×-kjøp | `src/6b_money.js:9-29` | **Port reglene** |
| Telling av tegnekall og bildesammenligning | `tests/drawcost.js`, `tests/drawdiff.js` | **Port** |
| Flytfelt og trykk for å gå | `src/3_sim.js:69-105` | Skriv om, mindre felt |
| Ansattes tilstander | `src/3_sim.js:258-280` | Skriv om, sentral oppgaveliste |
| Gulv i ruter | `src/5q_quality.js:11-29` | Skriv om |
| Dybdesortering | `src/5_draw.js:895-898` | Skriv om |
| Bakte bilder | `src/5p_look.js:26-30`, `src/5p_people.js:7-8` | Skriv om, hele figurer i atlas |
| Borte-inntekt | `src/6_main.js:93` | Skriv om som ren funksjon |
| Bot | `tests/harness6.js:5-36` | Skriv om, uten falsk DOM |
| Lagring av én bestemt fabrikk | `src/6_main.js:56-73` | Ikke bruk |
| Overstyrte funksjoner, norsk ordbok | `src/5q_quality.js:42`, `src/1i_i18n.js:6-11` | Ikke bruk |

## 12. Rekkefølge

| Steg | Kan gå samtidig | Ferdig når |
|---|---|---|
| 1 Kontrakter, bygg, grensesjekk | Nei, én agent | Tom app bygger og testes |
| 2 M0: atlas, 60 figurer og bykart | Tegnemotor + veifinning | Målt på to telefoner |
| 3 M1: æra 1 med `Tooth Tent` | Alle `sim`-eiere, grensesnitt, lagring | Bot og ekte ny spiller klarer æra 2 |
| 4 M2: æra 2–3 med `Tooth Stall` | Først data (én agent), så én grafikkagent per æra og én for husene | Kravene i del 12 i fasiten |
| 5 M3: `residents` og `rounds` | Regeltyper og husgrafikk | `Care Home` og `Prison Clinic` går selv i bot |
| 6 Husoppdateringer | Ett hus om gangen | Ingen ny kode når regeltypen finnes |

Ikke start mange æra-agenter før steg 3 er godkjent. Ellers må samme feil rettes mange steder. Det samme gjelder hus: `Tooth Stall` godkjennes før neste hus bygges.

**Trengs fra eieren:** repoet privat før spillkode, én rimelig Android og én eldre iPhone.

## 13. Helsebyen: hus fra data

Hva husene er, står i fasiten del 4. Dette er hvordan de lages. Sykehuset (`hub`) bruker vanlig kode i `sim`; alt annet med eget bygg er et «hus». Rader merket som avdeling lager ikke noe hus.

### Data

Én rad per institusjon i `data/institutions.json`. Alle 29 står der. `status` er `connected` når stasjoner og plager er koblet på, ellers `planned`.

| Felt | Brukes til |
|---|---|
| `id`, `stages`, `from`, `release` | Navn og plasser i hver æra, og når `BUILD` vises |
| `placement` | Eget hus på en tomt, eller avdeling i sykehuset |
| `rule` | Regeltype (`type`) og tallene den trenger (`params`) |
| `stations`, `roles`, `items`, `ailments`, `pads` | Peker på felles kode og andre tabeller |
| `links` | Hvem som sendes hvor, og den ene virkningen av `LINK` |
| `adOffers` | Om reklametilbud er lov |

Øverst i fila ligger felles grenser (`defaults`) og hvilke æraer hver drakt gjelder (`skins`).

Priser og andeler står i `economy.json`. En tomt i `data/maps/` har rute, dør, skilt, køpunkter og utgang. Tomtene er like store, så et hus kan flyttes uten ny kode.

### Regeltyper

| Type | Egen tilstand | Lages i |
|---|---|---|
| `visit` | Plass opptatt, resttid | M1 |
| `residents` | Beboere, `Comfort` | M3 |
| `rounds` | Innhold i bagen, neste stopp | M3 |
| `dispatch` | Oppdrag, plass, tid igjen | H1 |
| `steps` | Pasientens trinn og faste ansatt | H2 |
| `supply` | Skittent inn, rent ut | H4 |

Hver fil i `rules/` har de samme funksjonene: `init`, `step` (nær), `capacity` (fjern), `enter` og `leave`. Kø, pads, ansatte, varer og skitt kommer fra de andre `sim`-mappene. Trenger et hus noe eget, blir det et tall i `rule`, aldri en `if` på husets navn.

### Nær og fjern

| | Nær | Fjern |
|---|---|---|
| Når | Spilleren er innen ca. 24 ruter, og til han er 28 unna (må prøves) | Ellers |
| Regning | Figurer, hvert steg | Kapasitet × tid, én gang i sekundet. Brøkdeler spares |
| Vises | Folk, kø og plasser | Fasade, skilt og status |

1. Avstanden regnes i `sim`. Kamera og zoom påvirker aldri resultatet. Sykehuset er alltid nær.
2. `leave` gjør figurer om til tall, og `enter` gjør tall om til figurer på faste plasser. Ingen pasient, beboer eller vare forsvinner.
3. Taket på 60 pasienter gjelder sykehuset og nære hus samlet.
4. `sim/economy` legger husets andel på sykehusets inntekt etter `economy.json`. Andelen er lik nær og fjern, så det lønner seg aldri å gå vekk. Taket for alle hus sjekkes samme sted.
5. Et hus uten nok ansatte venter når spilleren er borte. Status blir `Queue`, aldri tap.
6. Borte-inntekt bruker samme andel. Overføringer og smitte står stille.

### Overføring og `LINK`

- **Ved ankomst:** plagen peker på et hus. Er huset bygd og har plass, går pasienten dit. Ellers går tannpasienter til vanlig matte.
- **Etter behandling:** plassen reserveres før pasienten går. Er den opptatt, går pasienten hjem. Et flagg hindrer mer enn ett stopp.
- **Underveis til fjernt hus:** en post med mål og ankomsttid, ikke en figur. Den lagres som ventende hos målet.
- **`LINK`:** virkningene samles per steg i sykehuset og kuttes ved grensen i fasiten. Virkningen gjelder så lenge huset er bemannet, også når det er fullt.

**Lagres per hus:** byggsteg, nivå, ansatte, `LINK`, ventende, lager og regeltypens egen tilstand.

**Nytt hus:** rad, stasjoner, pris, tomt, drakt, tekst med kilde, tonesjekk (r18 del 4) og botkjøring.

## Kilder

Hentet 24.12.2026.

1. Google Play, minnegrenser: https://developer.android.com/google/play/vitals og https://support.google.com/googleplay/android-developer/answer/18852573
2. esbuild, typer og JSON: https://esbuild.github.io/content-types/
3. Fast tidssteg: https://gafferongames.com/post/fix_your_timestep/
4. ECMAScript, `Math`: https://tc39.es/ecma262/multipage/numbers-and-dates.html
5. Capacitor, lagring: https://capacitorjs.com/docs/guides/storage
6. MDN, canvas: https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas
7. Google Play, trege økter: https://developer.android.com/google/play/vitals/slow-session
8. Apple 2.5.2: https://developer.apple.com/app-store/review/guidelines/

Lokalt: `MM` på v7.18.2, `docs/01-BESLUTNINGER.md`, og r04, r14, r16, r17 og r18. Veifinningsprøven var et midlertidig skript og ligger ikke i repoet.
