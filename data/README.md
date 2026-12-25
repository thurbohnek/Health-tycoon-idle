## Kort sagt

- Innholdet i spillet ligger her som data: 15 æraer, 75 plager, 119 behandlinger, 113 stasjoner, 8 roller, 17 kurs, 33 hygienetiltak og 61 faktakort. Disse flate filene er formatet; de skal ikke deles opp per æra.
- Id-ene følger `docs/01-BESLUTNINGER.md`. Tekst i spillet er engelsk. `note` er til oss og vises aldri.
- Alt som bygger på historie eller forskning, har lenke til en kilde som står i `docs/research/`.
- **71 av 126 behandlinger, tiltak og kurs med kilde er med i faktasjekken i researchen. 55 er det ikke** (`check: source_only`). De må sjekkes før spillet omtaler dem som ekte historie.
- Priser og andre økonomitall ligger bare i `economy.json`. Den peker på stasjonene her med `station` og `keyBuildings`.
- Kjør `node tools/validate-data.mjs` etter hver endring.
- **Ingen utgave slippes** før `--release N` er grønn for æraene som er med.

## Filer

| Fil | Lister | Innhold |
|---|---|---|
| `eras.json` | `eras` | Tid, krok, ny regel, nye varer, flaskehals, palett |
| `ailments.json` | `ailments` | Plagene i køen. `kind: world` er verdenene i siste æra |
| `treatments.json` | `treatments` | Hva som behandler hva, hvor og med hvilke varer |
| `items.json` | `items`, `variants` | De åtte varene, og utseendet deres i hver æra |
| `stations.json` | `departments`, `stations` | Avdelinger, og det som står i dem |
| `staff.json` | `ranks`, `roles`, `courses` | Ranger, roller med navn gjennom tiden, kurs |
| `hygiene.json` | `eraRules`, `measures` | Én hygieneregel per æra, og tiltakene |
| `facts.json` | `facts` | Kort til `Discoveries` |
| `notices.json` | `notices` | Ansvarsteksten, og hvor den vises |
| `economy.json` | `eras`, `staff`, `tracks` | Priser, pads, mål og borte-inntekt. Se `docs/03-OKONOMI.md` |

Hver fil har `"schema": 1` og én rad per linje, så endringer er lette å lese.

## Felles felt

| Felt | Verdi |
|---|---|
| `id` | Små bokstaver, tall og `_`. Unik i sin liste. Endres ikke etter at spillet er ute |
| `name` | Navnet spilleren ser, maks 26 tegn |
| `short` | Navnet på skiltet, maks 13 tegn. Påkrevd for stasjoner og rolletitler når `name` er lengre |
| `fictionFrom` | Æraen der en ekte metode brukes i oppdiktet fremtid. Påkrevd for `history`-rader som gjelder i æra 12 eller senere |
| `eras` | Alle æraer raden gjelder i |
| `from` | Æraen der raden åpner, og alt etter den |
| `sources` | Lenker. Påkrevd for `history`, `trial` og `plausible` |

| `basis` | Betyr |
|---|---|
| `history` | Kilden viser at det ble brukt |
| `trial` | Prøves på mennesker nå |
| `plausible` | Virker i dyr, laboratorium eller prototype |
| `fiction` | Vår oppfinnelse. Har aldri kilde |
| `game` | Spillregel uten påstand om historien |

| `evidence` | Betyr |
|---|---|
| `supported` | Kilden sier at det hjalp |
| `recorded` | Kilden viser bruk. **Ikke si at det virket** |
| `inferred` | Forskere tolker det slik |
| `none` | Ingen påstand |

| `outcome` | Spillet kan si |
|---|---|
| `cures` | `All better!` Krever `supported` hvis det er historie |
| `eases` | `Feeling better!` For eksempel insulin, dialyse og smertelindring |
| `comforts` | `Feeling calmer` Trøst eller tro, uten påstand om virkning |
| `prevents` | `Protected!` Vaksine og kontroll |

| `check` | Betyr |
|---|---|
| `confirmed` | Hovedpåstanden er med i faktasjekken i researchen. Noen er bare lest på nytt i Wikipedia |
| `caveat` | Stemmer med forbehold, se `note` |
| `source_only` | Har kilde, men er ikke kontrollert av andre. Ikke lov i `facts` |

## Felt per liste

| Liste | Felt |
|---|---|
| `eras` | `order`, `years`, `from`/`to` (årstall, minus er f.Kr.), `hook`, `newRule`, `newItems`, `bottleneck`, `bottleneckStation`, `keyStations`, `palette`, `activeGoal` (hendelse, antall, tekst), `release` (`mvp` 1–3, `launch` 4–8, `update` 9–15), `fiction`, `newMap` |
| `ailments` | `tier` (`simple`, `medium`, `hard`), `triage` (vanlig merke), `sign` (det tegneren viser), `kind`, `dental` |
| `treatments` | `ailments`, `stations`, `needs` (varianter), `diagnosis` (undersøkelse først), `basis`, `evidence`, `outcome`, `check`, `steps` (bare verdener) |
| `items` | `origin`: `maker` lages, `wash` vaskes, `patient` tas av pasienten, `any` oppstår i drift. `hasDirtyState` |
| `variants` | `item`, `eras` |
| `departments` | `from` |
| `stations` | `department`, `kind`, `role`, `replaces`, `makes`, `institution` (huset den hører til), `houseKind` (`comfort` eller `pack`: hva stasjonen gjør i huset. `kind` har den nærmeste vanlige typen) |
| `ranks` | `treats`: vanskegradene rangen klarer |
| `roles` | `job`, `titles` (ett navn i hver æra) |
| `courses` | `era`, `roles`, `taughtAt`, `unlocks` |
| `eraRules` | `rule`, `look` (`none`, `fog`, `germs`) |
| `measures` | `stations` (kan være tom), `targets` |
| `facts` | `era`, `title` (maks 30 tegn), `text` (maks 120), `links` (id til stasjon, behandling eller tiltak) |

**Slik leses en behandling:** Bruk stasjonen, undersøkelsen og variantene som finnes i æraen du er i. **I spillet passer enhver `remedy` til enhver plage.** Variantene i `needs` bestemmer bare utseendet. Har den flere varianter av samme vare, gjelder den som finnes nå. Har den ulike varer, trengs én av hver. Rollen kommer fra stasjonen, og rangen fra plagens `tier`. Finnes ingen undersøkelse i æraen, hoppes den over. Det kan bare skje før æra 8.

`keyStations` er stasjonene som preger æraen. Det spilleren kjøper, står i `economy.json`: høyst seks stasjoner med pads per MVP-æra. Resten er utstyr uten pad.

I æra 1 og 2 behandles tenner på `healing_mat`, fordi `dental` åpner i æra 3. I æra 1 lager spilleren `remedy` selv.

## Validering

| Kommando | Gjør |
|---|---|
| `node tools/validate-data.mjs` | Sjekker `data/` |
| `node tools/validate-data.mjs <mappe>` | Sjekker en annen kopi |
| `node tools/validate-data.mjs --release 3` | Stopper også hvis noe i æra 1–3 bare har `source_only` |
| `node tools/sim-economy.mjs --check` | Sjekker tempo og borte-inntekt |

| Sjekk | Feiler når |
|---|---|
| Id-er | To like, feil format, eller avvik fra `01-BESLUTNINGER.md` |
| Koblinger | Noe viser til en id som ikke finnes, eller som ikke finnes i samme æra |
| Plager | En plage mangler behandling, rang, stasjon eller vare i en av æraene sine |
| Økonomi | Stasjon, avdeling eller rolle i `economy.json` ikke passer med dataene her |
| Påstander | `cures` uten støtte i kilden, manglende `fictionFrom`, eller ansvarsteksten mangler |
| Varer | Ingen stasjon lager varen, eller ingen bruker den |
| Æraer | Under 4 plager, 4 behandlinger, 3 stasjoner, 1 tiltak eller 2 fakta. Også når tannplage eller kurs mangler, eller en åpen avdeling er tom |
| Kilder | Kilde mangler, eller hele lenken ikke står i `docs/research/` |
| Tekst | For lang, norsk, om rusmidler eller død, eller med økonomifelt |

Skriptet sjekker at lenken finnes i researchen. Det sjekker **ikke** at siden støtter teksten; det må et menneske eller en egen agent gjøre.

Prøvd 24.12.2026: dataene besto. 17 kopier med hver sin feil ble alle stoppet, blant annet ukjent stasjon, dobbel id, fakta uten kilde, `cures` uten støtte, manglende ansvarstekst og feil rolle i `economy.json`.

## Valg og åpne punkter

| Punkt | Status |
|---|---|
| Opium, vin og øl | Utelatt fra spilltekst (anbefalingen i del 13). Noen kilder nevner dem, og da står det i `note` hvis det endrer bildet |
| `tummy_worms` fra fil 05 | Utelatt. Fant ingen bekreftet romersk behandling |
| Hiv, brystkreft, overvekt | Ikke pasientplager, av hensyn til tonen |
| `outcome` | Satt av oss ut fra kildene, ikke av helsepersonell. Bør leses av en fagperson før lansering |
| Mangler | `rulesOn`, `onLeave`, `workSec`, `slots`, kart og skjema lages i `M1-01` |
| Balanse | Æra 11 har 27 plager og æra 14 har 8. Antallet er ikke testet i spill |

## Kilder

- Hver rad har sine egne lenker i `sources`. Alle står også i `docs/research/`.
- Id-er, regler og åpningstider: `docs/01-BESLUTNINGER.md`.
- `check` bygger på faktasjekkene i `docs/research/05` til `13`. Lenkene er ikke åpnet på nytt her.
