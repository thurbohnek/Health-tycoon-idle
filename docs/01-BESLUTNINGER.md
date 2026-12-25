# Beslutninger

> **Tidligere forslag, ikke vedtatt.** Dette er en rett linje der alle får det samme. Eieren har siden sagt at veien ikke trenger å være lineær, og at valg skal få konsekvenser. Det nye forslaget står i [ideas/00-SAMLET.md](ideas/00-SAMLET.md), og kortversjonen i [00-VIS-FREM.md](00-VIS-FREM.md). Alt under er råstoff til eieren har valgt, også der det står «fasiten» eller «låst».

Sist oppdatert 24.12.2026. Følger `research/00-KRAV-FRA-EIEREN.md`, som går foran alt.

## Kort sagt

- **Dette er fasiten.** Del 1–12 er *låst forslag* til eieren sier noe annet. Del 13 må eieren svare på.
- **Spillet:** Én healer ved et bål → ett helsesenter stort som en by → romvesener på besøk → et levende romskip som hjelper andre verdener.
- **Seks akter, 16 æraer.** `red_clinic` (Mars) er ute. `health_city` og `star_port` er nye.
- **Alt ligger i ett bygg.** De 29 institusjonene er fløyer rundt det første bålet.
- **Teknologi kommer i riktig år.** Røntgen kommer i 1895 og blir så bedre steg for steg.
- **Grafikk (forslag):** Blender → three.js i stilen `Living Glaze`. Telefontesten i M0 avgjør.
- **Lansering:** æra 1–8, til og med røntgen, med sykehus, tannlege, eldrehjem, fengselshelse og psykisk helse. Romvesener og skip må vente, men anes fra første minutt.

Alle tall er startverdier og er ikke testet. `(r20)` betyr fil 20 i `docs/research/`.

## 1. Pitch

*It starts with you: one healer, one fire, one patient. Treat the queue, train your people and discover each new cure when history did. Grow one building into a city that cares for everyone. Then something lands on the roof and asks for help.*

**Kjennetegnene:**

1. Hele helsehistorien står i ett bygg, lagt som årringer rundt det første bålet.
2. Steinen ved bålet har stått i kø siden første minutt (del 10).
3. Den som er leget, og det som er oppgradert, går fra matt til blankt.

*Galacticare* har alt romsykehus med mange arter (r20). Vi må skille oss tydelig.

## 2. Kjerneløkke

`Patient arrives` → `queue` → `carry` → `treat` → `coins` → `stand on pad` → `new bottleneck`

| Regel | Startverdi |
|---|---|
| Betale | Stå stille 0,3 s, ferdig etter ca. 1,5 s. Delbetaling blir stående. Gå av før neste nivå |
| Pads synlig | Høyst tre åpne per fløy |
| Bæring | Fire varer, automatisk opp og ned. Rent og skittent aldri sammen |
| `Treat` og `Assist` | Spilleren behandler selv, eller gir +50 % fart på én plass |
| Flaskehals | Vis én, med årsak: `No bed`, `No medicine`, `No staff`, `Dirty` |
| Hånd-regelen | Ny varekjede bæres av spilleren først. Bærere tar over senere i æraen |

**I stort:** nytt utstyr → flere pasienter → ny fløy → ny ring → neste tid.

## 3. Akter og æraer

Årene er spillets inndeling. Fra 2030 er alt fiksjon. «Steg» er senterets størrelse (del 4).

| Akt | # | `id` | Navn | Tid | Ny regel | Steg |
|---|--:|---|---|---|---|--:|
| **I The Healer** | 1 | `stone_age` | Stone Age | før 3000 f.Kr. | Kø og behandling | 1 |
| | 2 | `first_clinics` | First Clinics | 3000–500 f.Kr. | Triage og skitt | 2 |
| **II The House** | 3 | `classical_world` | Classical World | 500 f.Kr.–500 | Rene redskaper, `Qualified` | 3 |
| | 4 | `healing_houses` | Healing Houses | 500–1300 | Senger | 4 |
| | 5 | `plague_port` | Plague Port | 1300–1540 | Isolat og smittering | 4 |
| **III The Hospital** | 6 | `anatomy_age` | Anatomy Age | 1540–1800 | Forebygging, `Specialist` | 5 |
| | 7 | `ether_soap` | Ether & Soap | 1800–1879 | Kirurgi og uro | 5 |
| | 8 | `germ_lab` | Germ Lab | 1880–1913 | Diagnose før behandling | 5 |
| | 9 | `miracle_drugs` | Miracle Drugs | 1914–1945 | Medisin lages i trinn | 6 |
| **IV The Health City** | 10 | `scanner_age` | Scanner Age | 1946–1989 | Intensiv og dyre maskiner | 6 |
| | 11 | `genome_ai` | Genome & AI | 1990–2029 | Prøve før antibiotika | 7 |
| | 12 | `organ_foundry` | Organ Foundry | 2030–2075 | Vekstkar som tar tid | 7 |
| | 13 | `nano_clinic` | Nano Clinic | 2075–2160 | Kuren går til pasienten, lading | 8 |
| | 14 | `health_city` | **One Roof** (ny) | 2160–2200 | `Care Plan`: én pasient, flere fløyer | 8 |
| **V The Visitors** | 15 | `star_port` | **Star Port** (ny) | 2200–2300 | `Climate` | 8 |
| **VI The Starship** | 16 | `living_ship` | The Living Ship | 2300 → | `Scan, Stabilise, Cure, Teach` | 9 |

**Nye varer:** 1 `remedy` · 2 `waste` · 3 `tool` · 4 `linen` · 6 `vaccine` · 8 `sample` · 9 `blood` · 10 `part`. Ellers får en gammel kjede et nytt ledd.

**Flaskehals ved start:** 1 behandler · 2 sortering · 3 rene redskaper · 4 senger · 5 isolat · 6 vaksinasjon · 7 undersøkelse, så operasjonsbord fra 1846 · 8 laboratorium · 9 medisinproduksjon · 10 intensiv, så skanner fra 1971 · 11 oppfølging · 12 vekstkar · 13 lading · 14 flyt mellom fløyer · 15 klima · 16 neste verden.

**`health_city`** er stedet der alle fløyer kobles sammen. En pasient kan nå følge én plan gjennom inntil tre fløyer. Når alle kjernefløyer er koblet, tennes lyset som romvesenene ser. Utstyret er mest fra `nano_clinic`.

**`star_port`** har ett kapittel per art. Ny regel gjelder da per kapittel.

### ID-endringer

Ingen har lagret spill ennå. Etter denne runden endres ikke id-er.

| Hva | Før | Nå |
|---|---|---|
| Æra | `red_clinic` (14) | Utgår. Molten Mill har Mars (r20) |
| Æra | – | `health_city` (14) og `star_port` (15) |
| Æra | `living_ship` (15) | Samme id, nr. 16 |
| Institusjon | `space_med_bay`, Med Bay på Mars | Samme id, nytt navn `Visitor Wing`, åpner i `star_port` |
| Institusjon | `mind_care`, æra 10, utvidelse | Æra 7, kjerne |
| Plassering | `hospital`, `house`, `hospital_form`, `plot` | `centre`, `wing`, `department`, med `dir` og `ring` |
| Stasjoner som utgår | `med_dome`, `garden_room`, `ray_shelter` | – |
| Stasjoner som flyttes til `living_ship` | `spin_bed`, `water_loop`, `dust_shower`, `smile_bay`, `tissue_printer` | `dust_shower` tar romstøv |
| Nye stasjoner | – | `old_stone`, `quiet_room`, `care_core`, `listening_room`, `habitat_bay`, `buffer_lock`, `suit_room`, `star_school` |

Dataeieren rydder resten av `red_clinic` og forlenger stasjoner fra `nano_clinic`.

## 4. Ett senter

**Bålet er midten og blir aldri revet.** Hver tid legger en ring utenpå i sitt eget materiale. Inni får gamle rom nytt utstyr.

| Steg | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---|---|---|---|---|---|---|---|---|
| Navn | Fire | Shelter | Courtyard | House | Hospital | Centre | District | Health City | Ship |
| Radius ca. | 5 m | 12 m | 30 m | 60 m | 110 m | 200 m | 350 m | 600 m | egen |

**Faste retninger.** Hver type helsehjelp eier én himmelretning gjennom hele spillet.

| `dir` | Hva | Avdelinger |
|---|---|---|
| `core` | Bålet, steinen, skole, forskning, `Museum Hall` | `treatment`, `school` |
| `north` | Akutt, senger og kirurgi | `ward`, `surgery`, `intensive_care` |
| `north_east` | Laboratorium og bilder | `diagnostics`, `blood_bank`, `organ_lab` |
| `east` | Tenner, syn og hørsel | – |
| `south_east` | Medisin og forsyning | `pharmacy`, `hygiene` |
| `south` | Inngang, kø og smittevern | `reception`, `isolation`, `prevention`, `day_clinic` |
| `south_west` | Barn, fødsel og familie | – |
| `west` | Opptrening og eldre | – |
| `north_west` | Ro, psykisk helse og sikret helsehjelp | – |
| `crown` | Havna på toppen, fra æra 15 | – |

### Alle institusjoner

`Æra` er tidligste åpning. H1–H8 er oppdateringer med én fløy hver. H9 er resten, også én om gangen.

| `id` | Navn | Æra | `dir` | Regeltype | Slipp |
|---|---|--:|---|---|---|
| `hospital` | Hospital | 1 | `core` → `north` | `hub` | M1 |
| `dental` | Tooth Tent → Tooth Stall → Dental Clinic | 1 | `east` | `visit` | M1 |
| `pharmacy` | Pharmacy | 1 | `south_east` | avdeling | M1 |
| `medical_school` | Teaching Hospital | 2 | `core` | avdeling | M2 |
| `nursing_home` | Almshouse → Care Home | 4 | `west` | `residents` | M3 |
| `quarantine_station` | Quarantine Yard | 5 | `south` | avdeling | M3 |
| `prison_health` | Prison Clinic | 6 | `north_west` | `rounds` | M3 |
| `public_health` | Vaccine Table → Health Office | 6 | `south` | avdeling | M3 |
| `mind_care` | Quiet House | 7 | `north_west` | `steps` | M3 |
| `laboratory` | Laboratory | 8 | `north_east` | avdeling | M3 |
| `blood_bank` | Blood Bank | 9 | `north_east` | avdeling | Med æra 9 |
| `ambulance` | Ambulance Station | 7 | `north` | `dispatch` | H1 |
| `maternity` | Birth House | 7 | `south_west` | `steps` | H2 |
| `rehab_center` | Recovery Center | 9 | `west` | `steps` | H3 |
| `supply_laundry` | Laundry & Supply | 8 | `south_east` | `supply` | H4 |
| `gp_clinic` | Family Clinic | 10 | `south` | `visit` | H5 |
| `senses_center` | Sight & Sound Clinic | 11 | `east` | `visit` | H6 |
| `research_institute` | Research Institute | 8 | `core` | `steps` | H7 |
| `field_hospital` | Relief Camp | 5 | `south` | `dispatch` | H8 |
| `childrens_hospital` | Children's House | 7 | `south_west` | `residents` | H9 |
| `school_health` | School Nurse | 8 | `south_west` | `rounds` | H9 |
| `sanatorium` | Mountain Rest | 8 | `west` | `residents` | H9 |
| `leprosy_house` | Garden House | 4 | `west` | `residents` | H9 |
| `hospice` | Lantern House | 10 | `west` | `residents` | H9 |
| `hospital_ship_train` | Hospital Train | 7 | `north` | `dispatch` | H9 |
| `addiction_care` | New Start | 10 | `north_west` | `steps` | H9, sjekk aldersgrense først |
| `secure_mind_care` | Safe Harbor | 7 | `north_west` | `steps` | H9 |
| `vet_clinic` | Animal Clinic | 6 | `south_east` | `visit` | H9 |
| `space_med_bay` | Visitor Wing | 15 | `crown` | `hub` | R1 |

- **Tannhelse** er telt i æra 1, bod i æra 3 og klinikk i æra 7.
- **Psykisk helse** åpner i æra 7, der ny regel er *uro*. Rommet demper uroen med ro, hage og én fast ansatt. Aldri tvang som spillhandling. Nøkkelbygget `quiet_room` tar plassen til `dental_school`, som følger tannfløya.
- **Fengselshelse** har egen inngang og blandes aldri med psykisk helse i bilde eller tekst.
- H9 må være ferdig før `health_city` slippes.

### Fløyer

- Pads: `BUILD`, `HIRE`, `UPGRADE` (1–5) og `LINK`. En bemannet fløy går selv og venter uten straff.
- Bare kjernefløyene kreves for `NEW ERA`. Utvidelser er frivillige.
- Høyst ett ekstra stopp per pasient til æra 14, deretter tre. Er neste fløy full, går pasienten hjem med `Feeling better!`.
- Hver fløy letter **ett** steg i sykehuset. Samlet høyst 20 % per steg.

### Slik blir en by mulig for én utvikler

| Grense | Verdi |
|---|---|
| Spillbar flate | Hver fløy har **én** hall på ett til to skjermbilder. Resten av byen er enkle fasader |
| Etasjer | Ses bare utenfra. Spilleren går på ett plan |
| Reise | Høyst 8 s. Fra steg 5 har hver fløy en stein som sender spilleren til bålet og tilbake |
| Utseende | Bare den nye ringen og de nye maskinene lages per æra. Fløyer har tre drakter: `old`, `modern`, `future` |
| Utenfor skjermen | Kapasitet × tid, uten figurer |
| Kode | Seks regeltyper i tillegg til `hub`. Ny fløy er data og modeller, ikke ny kode |

## 5. Ressurser

| `id` | Regel |
|---|---|
| `coins` | Eneste valuta på pads, også hos romvesenene |
| `trust` | 0–5. Lønn × (1 + 0,05 × trinn). Vises som varme i det første bålet |
| `knowledge` | Varig bonus, bare fra `New Clinic` |

**Bare åtte varetyper:** `remedy`, `waste`, `tool`, `linen`, `vaccine`, `sample`, `blood`, `part`. Klimaceller er utseende av `part`. `Discoveries` og `Keepsakes` er samlinger, ikke valuta.

## 6. Ansatte

**Åtte roller:** `healer` (1), `porter` (1), `cleaner` (2), `maker` (2), `dentist` (3), `carer` (4), `surgeon` (7), `tech` (8). Tallet er første æra. Navnene per tid står i `data/staff.json`.

| Rang | Åpner | Fart | Riktig første gang |
|---|--:|--:|--:|
| `helper` | 1 | ×1,00 | 70 % |
| `trained` | 1 | ×1,25 | 80 % |
| `qualified` | 3 | ×1,25 | 92 % |
| `specialist` | 6 | ×1,60 | 97 % |

- Rang gjelder rollen i hele senteret. Hver rolle har én `HIRE` (maks 3) og én `TRAIN`.
- Andre fløyer har egne ansatte: høyst to per rolle, men tre `dentist`.
- Utdanning er med fra start (del 9).
- Feil gir `Second Try`, aldri skade. Første feil kommer ikke før `TRAIN` er synlig.
- Artskurs er ikke en ny rang. Friske romvesener kan bli kolleger.

## 7. Hygiene, smitte og kø

| Tema | Regel |
|---|---|
| Skitt (2) | Synlig på gulvet. Farten synker høyst 25 % |
| Uten rene redskaper (3) | Fart ×0,7, aldri stopp |
| Smittering (5) | Fylles bare hos naboen i køen, aldri mellom fløyer. Smittet tar ×1,5 tid, samme lønn |
| `Outbreak` (5) | Spilleren ringer selv i klokka. 90 s med bonus, aldri tap |
| Borte | Ingen ny smitte |
| Ankomst | `0,9 × kapasitet`. Rush: 110 % i 30 s, varslet 10 s før |
| Triage | Fra æra 2: rød, gul og grønn med hver sin form. Rød går aldri |
| Tålmodighet | Gul 75 s, grønn 90 s. Den som går, senker `trust` litt |
| På skjermen | Mål 40 pasienter, tak 60. Resten vises som `+23` |

**Ingen dør.** Feil, smitte og kø koster tid.

## 8. Teknologi og ny æra

26 kjeder med 155 steg står i r21. Reglene:

1. **To årstall:** `yearFound` og `yearUsable`. Bare det siste åpner paden. Aldri før, gjerne senere.
2. **Året går med fremgang**, ikke klokke. Ingen reklame, gave, kjøp eller ny start kan hoppe over et år.
3. **Samme plass, ny maskin.** Den gamle flyttes til `Museum Hall`.
4. **`DISCOVERY!`:** laken over maskinen → året stopper → mørkt rom → avduking. Høyst 4 s, kan hoppes over. Betal, bær tre kasser, behandle første pasient.
5. Mangler rett ansatt, står maskinen mørk med `Needs X-Ray Tech`.

`Year Wheel` er hjulet i hallen. HUD-ens `Growth Ring` viser samme år og framgangen mot neste tid.

**Kjeder i første løp:** `xray`, `microscope`, `heartbeat`, `anaesthesia`, `sterile`, `drill`, `surgery`, `vaccines`, `medicine`, `bed`, `records`. `anatomy_age` starter med `Early Inoculation` (1721) og ender med vaksinen (1796).

**`NEW ERA` krever** nøkkelbygg, penger og et aktivt mål med æraens nye regel. Neste ring tegnes rundt bålet i nytt lys (5–7 s, kan hoppes over). Rang beholdes, og inntekten faller aldri.

## 9. Økonomi og inntjening

| Del | Startverdi |
|---|---|
| Første kjøp | `healer` 25 innen 60 s → `Second Mat` 30 → `Teaching Fire` 40 → `TRAIN Healer` 65 → bærer 60 |
| Pris per nivå | ×1,35–1,40 |
| Ventetid | Kjøp hvert 30.–90. s de første 10 min, siden 1–3 min |
| Æralengde | 15–20 min, ca. 45 min, ca. 90 min, så 1,5–3 t |
| Fløyer | En **andel av sykehusets inntekt**, samlet høyst 55 %. `hospice` gir bare `trust` |
| Verdighet | Fengselshelse har fast betaling per runde, aldri penger per person |
| Borte | Tak 2 t, andel 10 → 30 %. Krever to ansatte |
| `New Clinic` | Frivillig etter æra 6: nytt bål, årene starter på nytt, `knowledge` gir fart |

**Ja:** frivillig video for 2× i 10 min og for doblet borte-inntekt, og ett engangskjøp bak en bryter. **Nei:** tvungen reklame, betalt valuta, lootboks, abonnement, nedtelling og straff for fravær. Ingen reklametilbud i `hospice`, `mind_care`, `secure_mind_care` eller `addiction_care`, eller hos Hoom.

## 10. Romvesener og finale

Detaljer: r20. Alt er oppdiktet og merkes `fiction: true`.

**`The First in Line`.** `old_stone` ligger ved bålet fra første minutt, kan ikke flyttes og har 2 m fri plass. Den brummer én gang i æra 3, 6, 9 og 12. Steinen er Hoom, som har stått i kø hele spillet. De andre finner oss fordi den avanserte medisinen lyser. Hoom har fortalt at folk her er snille.

- **Ni arter, 19 plager:** Mirrimi, Duskan, Veluun, Tunk, Thoom, Karrok, Issil, Ayra, Hoom. De bygges av fem formfamilier: skjell, slør, klynge, ring og sverm (r22).
- **`Climate`:** ferdige kort for gass, tyngde, varme og lys. Naborom lekker, og `Buffer Lock` fikser det. Feil klima gir pause, aldri skade.
- **Forskning:** `Listen → Build → Train → Share`. Jordas kjede må være ferdig først.
- **`Star Port`:** seks blader over senteret, én plass på hvert.
- **`The Living Ship`:** **ti seksjoner**, `First Fire` i midten og ni blader. Hver vokser fra en fløy. Senteret blir igjen og går videre. Skipet er en frøkapsel, ikke et hjul på en akse.
- **Åtte planeter:** sju hjemverdener og `Firstlight`.
- **Slutten:** spilleren har aldri vært pasient selv. På `Firstlight` setter spilleren seg på matta, og eleven behandler.
- **Etterpå:** `New Worlds` (endeløst), `Go Home` eller `Begin Again`.

**Tidlig smak av stjernene:** steinen fra første minutt · én stjerne som blinker i takt med lampa fra æra 3 · etter siste æra i hver versjon stiger kameraet til stjernehimmelen, og steinen brummer.

## 11. Utseende, tone og teknikk

**Stil: `Living Glaze`** (r22). Matt leire, stein og tre. Det som er leget eller oppgradert, får glasur og en lysende søm. `Lifeline` er lysåren fra bålet til hver fløy.

| Tema | Valg |
|---|---|
| Kamera | Låst vinkel: 42° ned, 30° på skrå, 28° linse. `Wander`, `Rise` og `Orbit` viser himmel og by |
| Pads | `Sprout Stone`: bladformet stein, lys til delen som mangler, pris på linlapp ved tingen. «Pad» er fortsatt ordet i data og kode |
| Folk | Fire hoder høye, uten omriss. Kroppen viser følelsen |
| HUD | Mørk tekst på lin, `Growth Ring`, én bladmeny. Fraunces og Atkinson Hyperlegible Next |
| Ikke bruk | Stiplede pads, mørke piller, gul `MAP`, Rubik, kamera rett forfra, prikkøyne |
| Tone | Humor om metoden, aldri pasienten. Ingen blod, skrik, død eller helseråd |
| Merke | Hjerte med spire. **Aldri rødt kors, halvmåne, krystall** eller noe som ligner |

**Første hovedbilde:** `art/renders/01-one-healer.png`. Lys og komposisjon er retningen. Hår, ansikter og løv bør bli mykere, og lyset i hendene svakere, så det ikke ligner magi. Bildet er en Blender-render på ca. 15 minutter. **Spillet på telefon vil være enklere.** Hvor nær det kommer, er ikke bekreftet.

**Teknikk (forslag, r19):** Blender lager modellene, glTF pakker dem, three.js med WebGL2 viser dem i Capacitor og studio-kit.

- **Reserve:** samme modeller som ferdige bilder i PixiJS. Derfor er vinkelen låst, og alle rom må også kunne leses uten perspektiv.
- **Kode:** `sim` vet ikke at grafikken finnes. Ingen `if (era >= 8)` og ingen kode for én bestemt fløy eller art.
- **Kitet** må få en `assets`-liste før æra 1 er ferdig. Til da ligger modellene i HTML-filen, høyst 12 MB.
- **Nye æraer** kommer som ny butikkversjon, ikke live-oppdatering.
- **Blender-kilder** ligger i `art/blender/`, med egen GPL-lisensfil. De skal ikke inn i appen.

## 12. Omfang

| Trinn | Innhold | Videre når |
|---|---|---|
| **M0 Bevis** | Ett ferdig rom ved bålet, røntgenrommet og fem figurer. 60 pasienter og 15 ansatte i 20 min på ekte telefoner. Grå kast-prototype | Eieren godkjenner stilen. Android: 95 % av bildene på 33 ms eller mindre. Tre av fem vil spille mer |
| **M1 Første spillbare** | Æra 1, tannteltet, steinen, første `DISCOVERY!` og `Rise` til æra 2 | Ny spiller klarer seg uten hjelp |
| **M2 MVP** | Æra 1–3: fem avdelinger, tannbod, fem roller, tre ranger, lagring, to videoer, kjøp | Dag 1 ≥ 30 %, minst 500 nye spillere |
| **M3 Lansering** | Æra 1–8: de fem kjernefløyene, `Outbreak`, `New Clinic`, de elleve kjedene så langt årene rekker | Dag 7 ≥ 6 %. Bot og spillere kommer gjennom |
| **M4 Helsebyen** | H1–H2 → æra 9–10 → H3–H4 → 11–12 → H5–H8 → 13 → H9 → 14 | Mange nok når æra 8. Hver fløy brukes |
| **M5 Besøk** | R1: havn, klima og tre arter. R2: fire arter | Mange nok når æra 14 |
| **M6 Skipet** | R3: Ayra, Hoom og skipet. R4: tre planeter og hele slutten. R5: fem planeter og `New Worlds` | – |

**Ærlig sagt:**

- Byen, romvesenene og skipet er det meste av arbeidet og kommer **etter** lansering. Butikken viser bare det som finnes i spillet.
- 3D er trolig mer arbeid enn 2D. Etter M1 vet vi hva én æra krever, og setter omfanget på nytt.
- Får spillet for få spillere, stopper vi. Æra 1–8 må derfor føles helt.

**Kutt i denne rekkefølgen:** pynt → fløynivåer → planet 3–7 → én plage per art. **Aldri:** steinen, `DISCOVERY!`, årringene, Karrok mot Issil, `Teach` og slutten.

**Ikke mål:** chat, konkurranse, varemerker på legemidler, helseråd, helsedata om spilleren, barnekategori, flere språk eller betalt trafikk ved lansering. Navn på opium og alkohol utelates.

## 13. Eieren må bestemme

| # | Spørsmål | Anbefaling |
|--:|---|---|
| 1 | Er stilen i `01-one-healer.png` riktig retning? | Ja, med rettingene i del 11. |
| 2 | Kan vi satse på Blender og three.js, og hvilke telefoner kan du teste på? | Ja. Én rimelig Android og én eldre iPhone. M0 kan ikke gjøres uten |
| 3 | Er det greit å lansere med æra 1–8 og ta by, romvesener og skip etterpå? | Ja. Ellers ser ingen spillet før alt er laget |
| 4 | Kan Mars gå ut? | Ja. Molten Mill har Mars, og romhavna passer kravet ditt bedre |
| 5 | Hva skal spillet hete? | `First Fire: Health Tycoon Idle`. Ett enkelt søk fant ingen spill med det navnet. Varemerke er ikke bekreftet |
| 6 | Hva skal kjøpet være, og er lav borte-inntekt greit? | `2x income` bak bryter, med juridisk svar først. Ja til tak på 2 t |
| 7 | Skal repoet bli privat, og er GPL greit for Blender-skriptene? | Ja til begge. Gjør det privat før spillkode legges inn |

## Hva dette erstatter

Utgått er: helseby med egne hus og tomter, canvas 2D, «samme familie som Molten Mill», Mars, skipet med tolv organer og lansering uten psykisk helse. Dessuten:

- `data/`, `tools/`, `tasks/` og `02`–`07` følger fortsatt den gamle planen til eierne har rettet dem.
- Skipet i Blender-kitet har tolv blader og må få ni.
- Bildene i `concept/` er utgått som stilmal.
