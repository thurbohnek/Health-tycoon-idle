# 04 Teknikken i Molten Mill Idle

## Kort sagt

- **Behold oppskriften:** én HTML-fil, canvas 2D, vanlig JS, Capacitor og studio-kit. Den virker i butikkene og gir oppdatering uten ny butikkversjon.
- **Ikke kopier spillkoden.** Alt ligger i én stor funksjon med delt tilstand. Ta med ideene (nav, sparing av bilder, tester) og skriv dem rent.
- **Tegning er flaskehalsen, ikke simulering.** I to målinger uten grafikkbrikke kostet 100 ekstra figurer 42–48 % av bildefrekvensen (56 → 29 og 58 → 34 bilder/s). Simuleringen endret seg knapt i den første.
- **Pasienter:** planlegg for 40 synlige pasienter og 15 ansatte, med tak på 60 pasienter. Resten av køen vises som et tall. Må bekreftes på en ekte, rimelig Android-telefon.
- **Tegn figurer fra ferdige bilder (sprite-atlas) fra dag 1.** I Molten Mill måtte mye av mellomlagringen inn etterpå, blant annet på grunn av klager på batteribruk.
- **Data for eraer må være tabeller, ikke `if (era() >= 8)`.** Molten Mill har 322 kall til `era()` i koden, og 251 av dem sammenlignes med et tall.
- **De vanligste feilene** er bilde og logikk som ikke følger hverandre, eraskifter som etterlater ting, og kort som låser spillet.
- **Beste arv:** en bot som spiller hele spillet i Node, uten nettleser.

Alle stier er relative til `molten-mill-idle/`. Lest og målt 24.12.2026 på v7.18.2.

## Bygg og størrelse

| Hva | Funn | Hvor |
| --- | --- | --- |
| Bygg | `cat` av hodet og 42 JS-filer i fast rekkefølge, fontene bygges inn, kitet legges til, så `node --check` | `build.sh:6-28` |
| Kode | 16 058 linjer, 2,55 MB. Alt ligger inni `function start()` | `src/1_core.js:6` |
| Kit | Legges inn mellom merker og byttes ved neste bygg. Bare kitet komprimeres, ikke spillet | `studio-kit/build/studio-build.mjs` |
| Ferdig side | 2,78 MB, 1,07 MB med gzip | målt |
| Spillkode komprimert med esbuild | 2,55 → 2,01 MB (gzip 945 → 760 kB) | målt, ikke i bruk |
| Største filer | `5_draw` 198 kB, `3_sim` 151 kB, `5b_info` 121 kB, `5p_late` 113 kB | `src/` |

**Modulrekkefølge:** data og lagring (1) → språk (1i) → layout (5h) → tegneverktøy og lyd (2, 2s) → simulering (3) → oppdatering og menyer (4) → tegning (5) → Mars og reiser (5n, 5r) → nytt utseende (5p) → kvalitet (5q) → info og penger (5b, 6b) → oppstart og løkke (6).

Rekkefølgen er skjør: senere filer overstyrer tidligere funksjoner, for eksempel `mrSwap` i `5q_quality.js:42` og `grimeLoad` i `5j_dirt_floor.js:273`. Nye tegninger ligger i `LK.<navn>` og tar over for de gamle, som fortsatt er med (`5_draw.js:67`). Filen bærer derfor to utgaver av mye grafikk.

**Kostnad ved live-oppdatering:** appen laster hele siden på nytt hvert 10. minutt og hver gang den åpnes (`50-live-update.js:66-67`). Se ønskeliste i `CHANGES-CLAUDE.md:50`.

## Tegning

| Teknikk | Slik virker det | Hvor | Dom |
| --- | --- | --- | --- |
| Lagvis `draw()` | Gulv, smuss og skygge, maskiner, folk, kraner, etiketter | `5_draw.js:857` | Behold rekkefølgen, del opp koden |
| Sortering på y | Folk og høye maskindeler sorteres sammen, så man kan gå bak ting | `5_draw.js:895-898` | Behold |
| Utvalg i synsfelt | `inView()` før tegning | `5_draw.js:895` | Behold |
| Gulv i ruter | 512×520 enheter, nærmest kamera først, få per bilde | `5q_quality.js:11-29` | Behold |
| Stille kamera | Gulv, smuss og skygge blir ett bilde | `5_draw.js:825-846` | Enklere hvis kartet er mindre |
| Maskiner bakes | `lkCache`, tak på 30 MB, eldste ut først | `5p_look.js:26-30` | Behold |
| Folk | Deler bakes i 3×, men hver figur settes sammen per bilde | `5p_people.js:8`, `:56`, `:76` | Bytt til ferdige bilder |
| Tilpasset kvalitet | Senker oppløsning (2 → 1,25) eller effekter etter målt tid | `5q_quality.js:51-82` | Behold ideen |

Utsnittet er 2D sett forfra og litt ovenfra, med lys fra venstre. Høyde vises ved å flytte opp på skjermen (`5p_look.js:2-6`). Dette passer også for et sykehus.

## Veifinning og figurer

- **Rutenett:** 20 enheter per rute, 296×120 ruter (`3_sim.js:69`). Kartet bygges på nytt når noe settes opp (`:73`), 3,8 ms i Node.
- **Flytfelt:** ett bredde først-søk per mål, delt av alle som skal dit (`:75-83`). Målt 1,2 ms per felt. Det passer svært godt for pasientkøer: mange figurer, få mål.
- **Rett linje først:** har figuren fri sikt, går den rett fram. Sjekkes med mellomrom (`:86-96`).
- **Minne:** hvert felt tar 213 kB, og inntil 201 felt lagres (`:76`). Det kan bli rundt 43 MB. Bruk kortere tall og færre faste mål.
- **Trykk for å gå:** `planPath` retter ut ruta og ender ved nærmeste ledige punkt (`:99`).
- **Hjelpere:** en tydelig tilstandsmaskin: `toSrc`, `pick`, `toTgt`, `unload`, `toPost`, `post` (`:276`). En fastlåst figur får et lite dytt etter 1,2 s (`:261`).
- **Hjelpere kolliderer ikke med hverandre**, bare med bygg (`:106`). Køplasser må derfor være faste punkter.
- **O(n²):** pultplass finnes ved å gå gjennom alle hjelpere for hver hjelper (`:272-273`). Greit for 30, unødvendig for 100.

## Lagring, språk og lyd

| Del | Slik er det | Hvor | Til nytt spill |
| --- | --- | --- | --- |
| Format | JSON i `localStorage`, `v:6`, prefiks `molten.` slik at skylagringen finner nøkkelen | `1_core.js:533-552` | Behold, eget prefiks |
| Lesing | Fyller på med standardverdier og rydder ugyldige tall | `1_core.js:554-573` | Behold, men som egne migreringer v1 → v2 |
| Reservekopi | Siste gode lagring, fornyes hvert 10. min | `1_core.js:536-539` | Ta med fra dag 1 |
| Når | Hvert 15. s, og når appen skjules | `6_main.js:56-76` | Behold |
| Ting under arbeid | Regnes om til trygge varer (stål i øse → blokker) | `6_main.js:58-70` | Pasient under behandling går tilbake i køen |
| Lokalt | Støvkart (~50 kB), zoom og kjøp holdes utenfor skyen | `6b_money.js:68` | Behold skillet. Støvnøkkelen `molten.dirtA` (`5j_dirt_floor.js:268`) står ikke på unntakslista, og kitet hopper bare over eksakte navn (`10-cloud.js:65`). Den går derfor til skyen |
| Borte-inntekt | Målt inntekt × tid × andel, også fra bakgrunnen | `6_main.js:93` | Behold |
| Språk | Norske setninger er nøkler, engelsk er ordbok. Mangler fanges i en test | `1i_i18n.js:6-11` | Skriv engelsk direkte, med korte ID-er |
| Lyd | Web Audio uten lydfiler, faste stemmer etter avstand til kamera | `2s_sound.js:4`, `:75` | Behold |
| Avbrudd | Telefonsamtale, skjult app og fokus slår av lyden | `6_main.js:80-90` | Kopier logikken |

## Tester og boter

- **Node-harness:** falsk DOM og falskt canvas kjører den ferdige siden (`tests/harness6.js:5-36`). Boten spiller på ordentlig, og `SEED` gir like kjøringer. 10 spillminutter tok 8,4 s her (PASS).
- **Hva den fanger:** unntak, NaN, tomgang, tempo per fase og overlapp mellom pads og skilt.
- **Nettleser:** Playwright for trykk, zoom, bildefrekvens og tekst. `drawcost.js` teller tegnekall, `drawdiff.js` sammenligner bilder.
- **CI:** kjører ved push til `main`, men bare når spillkode, tester, bygg eller kitets kjøredel er endret (`.github/workflows/tests.yml`).
- **Svakheter:** seks tester var ødelagt av et nytt kort uten at noen så det (`CHANGES-CLAUDE.md:111`). `flowtest6` ble stoppet etter 30 min uten svar (`:514`). Tester som når rett inn i spillets indre variabler ryker lett.

## Batteri og ytelse: lærdom

| Lærdom | Tall fra loggen | Hvor |
| --- | --- | --- |
| Færre bilder sparer mest: 30/s etter 6 s uten trykk, og bak kort og menyer | – | `6_main.js:121-135` |
| Mellomlagre det som står stille | Prosessortid per bilde, era 0: 42 → 15 ms (programvaretegning) | `CHANGES:43` |
| Ikke spar mens spilleren betaler på en pad | 30 → 60 bilder/s | `CHANGES:59` |
| Store `drawImage` fra høye bilder kan tvinge fram full tømming | +20–25 ms per bilde | `CHANGES:299` |
| Ikke bak hele kartet på én gang ved ny era | Over 1 s hakk før | `CHANGES:64` |
| Stopp lyd, lagring og nettkall når appen er skjult | – | `CHANGES:47-50` |

Ekte batteribruk og ekte grafikkbrikker er **ikke målt** (`CHANGES:43`). iPhone/Safari er merket som ikke sjekket flere steder.

## Feil som går igjen

| Klasse | Eksempel | Vern i nytt spill |
| --- | --- | --- |
| Bildet følger ikke logikken | Flammer uten strøm, smuss som sto stille mens konverteren tippet. Rundt 80 feil i én runde (`CHANGES:24-25`) | Tegning leser bare tilstand, aldri egne gjetninger |
| Eraskifte etterlater ting | 223 råjernsblokker som ingen kunne selge (`:118`) | Hver era sier hva som skjer med gamle varer. Test alle overganger |
| Kort og reklame låser spillet | Spilleren sto fast mens reklame ble lastet (`:398`). Fra 14.12 kom 2×-tilbudet aldri (`:9`) | Én dialogkø med klare prioriteter |
| To veier til samme ting | Nye salg gikk utenom `sell()` og telte ikke på kontrakter (`:583`) | Én funksjon for hver hendelse |
| Pad utløses av lasting | Vask ble kjøpt fordi spilleren sto på ringen (`:399`) | Krev at spilleren går av og på igjen |
| Tekst og pads dekker hverandre | Pad-skilt som aldri ble tegnet (`:400-405`) | Faste plasser og automatisk overlapptest |
| Noe utelatt ved ny spillrunde | Kort som dukket opp igjen etter New Mill (`:73`) | Skill varig og nullstilt data i to objekter |

## Måling: hvor mange figurer?

**Slik ble det gjort:** Playwright med hodeløs Chromium på en delt Xeon 2,1 GHz med 4 kjerner, 390×844 ved 2×, uten grafikkbrikke. Era 0 med 30 hjelpere, pluss N kopier. Først 240 kall til `update()`, deretter sto kopiene i synsfeltet med gangbevegelse mens spillet var på pause. Bilder/s er talt over 3 s. Kopiene bar ingen last.

| Ekstra figurer | Simulering, ms | Tegning i JS, ms | Bilder/s |
| ---: | ---: | ---: | ---: |
| 0 | 0,46 | 2,1 | 56 |
| 25 | 0,52 | 3,1 | 43 |
| 50 | 0,57 | 4,8 | 37 |
| 100 | 0,55 | 6,6 | 29 |
| 200 | 0,89 | 12,1 | 19 |

**Kontrollmåling** (eget skript, samme oppsett, gående kopier uten last): 58,5 bilder/s uten kopier, 50 med 25, 45 med 50, 34 med 100 og 23 med 200. Retningen er bekreftet, men fallet var litt mindre: 42 % ved 100 figurer, ikke 48 %.

Med 4× bremset prosessor falt det samme fra 14 til 5 bilder/s. Da bremses også programvaretegningen, så tallet er ikke et anslag for en telefon.

**Enkel prøve med sprite-atlas** (ett bakgrunnsbilde, ett `drawImage` per figur, y-sortering, ingen veifinning): 400 figurer ga 60 bilder/s og 0,7 ms JS, 800 ga 57. Med 4× bremsing: 50 ga 47, 100 ga 25 og 400 ga 13. Scenen er mye enklere enn et spill, så dette er en øvre grense.

**Vurdering (skjønn, ikke bekreftet på telefon):**

| Nivå | Synlige pasienter | I tillegg |
| --- | ---: | --- |
| Mål | 40 | 15 ansatte |
| Hardt tak | 60 | 20 ansatte |
| Lett modus | 25 | 10 ansatte |

Er køen lengre, vis «+23» ved døra og hold resten som tall. Det er også lettere å lese på en liten skjerm. Test dette først i prototypen: 60 pasienter på en rimelig Android, 10 minutter, med bildefrekvens og varme notert.

## Konklusjon

**Bruk som det er**

- `studio-kit` med hooks, reklame, kjøp, sky, statistikk og live-oppdatering. Sett eget `storagePrefix` og bruk `Studio.hooks`.
- App-bygg, workflows og rutinen med `main` som beta og `live` som utgave.
- Reglene for bildefrekvens, lydavbrudd og reservekopi av lagring.

**Skriv på nytt, renere**

- Flytfelt, y-sortering, hjelpernes tilstandsmaskin og bakte bilder, som små moduler med klare grenser.
- Én pasientmodell: `arrive → queue → triage → treat → pay → leave`. Køen har faste plasser.
- Data i tabeller: `eras`, `rooms`, `treatments`, `staff`, `upgrades`. Rom og behandling sier selv hvilken era de hører til.
- Fast tidssteg i simuleringen. I dag brukes `dt` fra bildet, med tak på 0,05 s (`6_main.js:135`), så spillet går saktere under 20 bilder/s.
- ES-moduler og esbuild, fortsatt til én HTML-fil. Simuleringen skal kunne kjøre i Node uten falskt canvas.

**Unngå**

- Tett kode skrevet for hånd (linjer på opptil 3 862 tegn, over 200 tegn er vanlig). La byggeverktøyet komprimere. Tett kode er dyr å lese for agenter.
- Delte `S` (80 felt) og `G` (103 felt) som alt kan endre.
- Funksjoner som overstyres fra senere filer, og gammel grafikk som blir liggende.
- 15 eraer, Mars og romskip før grunnspillet er ferdig. Mye av kodestørrelsen kom der.

**Forslag til grenser:** 400 linjer per fil, 120 tegn per linje, 1 MB ferdig side ved lansering, 200 kB per era. Dette er forslag, ikke målte krav.

## Faktasjekk

Uavhengig kontroll 24.12.2026 mot koden på v7.18.2, med egen måling i hodeløs Chromium.

| Status | Punkt |
| --- | --- |
| Stemmer | 42 JS-filer, 16 058 linjer, 2,55 MB, ferdig side 2,78 MB og 1,07 MB gzip, lengste linje 3 862 tegn |
| Stemmer | Rutenett 296×120, 213 kB per flytfelt, inntil 201 felt (ca. 43 MB), ingen kollisjon mellom hjelpere |
| Stemmer | Lagring hvert 15. s, reservekopi hvert 10. min, live-sjekk hvert 10. min og ved åpning |
| Stemmer | 30 bilder/s etter 6 s, oppløsning 2 → 1,25, maskinlager på 30 MB, tidssteg med tak på 0,05 s |
| Stemmer | Tallene fra endringsloggen på linje 43, 59, 64, 111, 118, 299 og 514 er riktig gjengitt |
| Stemmer | 100 ekstra figurer gir et stort fall i bildefrekvens (målt på nytt) |
| Rettet | Antall `era()`-kall (322, ikke 470), når CI kjører, støvnøkkelen i skyen, tidspunkt for 2×-feilen |
| Ubekreftet | Grensene 40 og 60 pasienter er skjønn. Begge målingene bruker programvaretegning, så de sier lite om en telefon med grafikkbrikke |
| Ubekreftet | Batteribruk og varme er ikke målt noe sted |
| Ikke sjekket | Sprite-atlasprøven (400 og 800 figurer), 4× bremsing, simuleringstid per bilde, 3,8 og 1,2 ms for veifinning, esbuild-tallene, antall felt i `S` og `G`, og at appen virker i butikkene |

## Kilder

Bare lokal kode, ingen nettsider: `build.sh`, `package.json`, `CLAUDE.md`, `CHANGES-CLAUDE.md`, `src/`, `tests/`, `.github/workflows/tests.yml`, `studio-kit/README.md`, `studio-kit/build/studio-build.mjs` og `studio-kit/runtime/`. `CHANGES:n` betyr linje n i `CHANGES-CLAUDE.md`. Målingene er egne og ble gjort med midlertidige skript som ikke ligger i repoet.
