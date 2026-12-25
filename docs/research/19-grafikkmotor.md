# Grafikkmotor: hvordan spillet blir fantastisk å se på

Sist oppdatert 24.12.2026. Følger `00-KRAV-FRA-EIEREN.md`. Går foran motorrådet i fil 04, 16 og 17, som ble skrevet før det nye grafikkravet.

## Kort sagt

- **Blender er ikke en spillmotor.** Der lager vi modeller, animasjon og lys. Noe annet må vise dem på telefonen.
- **Velg Blender → glTF → three.js, tegnet med WebGL2,** inne i samme Capacitor-app og studio-kit som før.
- **Reserve:** samme Blender-modeller, ferdig rendret til bilder og vist med PixiJS.
- **Bytt hvis** ekte, rimelig Android ikke holder 30 bilder/s i 20 minutter med 60 pasienter og 15 ansatte (del 6).
- **Unity og Godot velges bort** fordi reklame, kjøp, skylagring, statistikk og live-oppdatering må kobles på nytt.
- **Løypa virker i skyen:** en agent lagde, animerte, eksporterte og viste 60 figurer uten skjerm. Farten på telefon er **ikke bekreftet**.
- **Kitet må utvides** før modellene kan ligge som egne filer. Live-oppdateringen tar bare med én HTML-fil.

## 1. Hvem gjør hva

| Ledd | Verktøy | Jobb |
|---|---|---|
| Lage | Blender | Form, skjelett, bevegelse, farger, bakt lys |
| Pakke | glTF (`.glb`), glTF-Transform | Én fil med modell og animasjon, gjort mindre |
| Vise | three.js | Tegner scenen på telefonen, bilde for bilde |
| Spille | Vår egen kode | Kø, penger, pads. Vet ikke at three.js finnes |
| Levere | Capacitor og studio-kit | App, reklame, kjøp, sky, oppdatering |

Blender er gratis. Det vi lager, er vårt og kan selges [1]. Skript som bruker Blenders Python-kode, må være GPL hvis de publiseres [1]. Repoet er offentlig, så `tools/blender/` trenger egen GPL-lisensfil. Skriptene skal ikke inn i appen.

## 2. Versjon, lisens og pris

| Valg | Versjon | Lisens og pris | Størrelse |
|---|---|---|---|
| three.js | 0.188.0 [2] | MIT, gratis | 665 kB, **167 kB gzip** (målt) |
| Babylon.js | 9.40.0 [2] | Apache 2.0, gratis | 3,98 MB, **933 kB gzip** (målt, med alle glTF-tillegg; kan trolig slankes) |
| PixiJS | 8.24.0 [2] | MIT, gratis | 625 kB, 183 kB gzip (målt) |
| Unity | 6000.7.1f1, LTS 6.3 (r17) | Personal gratis under 200 000 USD, Pro fra 2 310 USD per år [3] | Tom Android-app 31,75 MB* |
| Godot | 4.8 [4] | MIT, gratis (r17) | Tom Android-app 25,29 MB* |
| Canvas 2D | Følger telefonen | Ingen motor | 0 |
| Blender | 5.2 LTS, støttes til juli 2028 [5]. Python-pakken `bpy` er 5.3.1 [6] | GPL, gratis | Ikke i appen |

Målt her: minste oppsett vi trenger, pakket med esbuild. \*Fra Defolds side, en konkurrent, og for eldre versjoner (r17). Modeller og lyd kommer i tillegg for alle.

## 3. Sammenligning

| | Utseende | 40–60 animerte folk | Bakt lys | Gjenbruk av kitet | Agent i skyen |
|---|---|---|---|---|---|
| **three.js** | Ekte dybde, lys, skygge og kamerazoom | Vanlige figurer går. Skjelett i `InstancedMesh` er ikke ferdig løst og krever egen shader | Ja, `lightMap` | Alt på siden | Best: tekst, Node og nettleser |
| **Babylon.js** | Som three.js | **Innebygd:** bakt animasjon med instanser [7] | Ja | Alt | God, men tyngre pakke |
| **Blender-bilder + PixiJS** | Svært fine stillbilder. Fast vinkel og lys | Lettest å tegne, mest bildeminne | Ligger i bildet | Alt | God, men mye rendring |
| **Unity 6** | Høyest tak | Sterk | Ja | Nesten ingenting på klienten | Svakest: Personal kan ikke aktiveres manuelt uten Hub [8] |
| **Godot 4** | Høyt | God | Ja | Nesten ingenting på klienten | Middels: `--headless` er laget for tjenere uten skjerm [9], så bildetest trenger annet oppsett |
| **Canvas 2D** | Lavest tak, og nærmest Molten Mill | Var flaskehalsen i Molten Mill (r04) | Bare malt | Alt | Best |

**Batteri:** Vi fant ingen pålitelig måling mellom valgene. Alt om batteri er **ikke bekreftet** til vi måler selv.

**Hvorfor ikke bare bilder?** Regneeksempel: 128 × 128 punkter, 5 retninger og 52 bilder per retning gir 260 bilder, altså 16 MB ukomprimert minne for *én* figur i ett antrekk. Med 15 æraer og romvesener vokser det fort. I 3D deler alle samme skjelett og bevegelser, og et nytt antrekk er en ny modell.

### WebGL2 eller WebGPU

- **WebGL2 er grunnlaget.** Alt må virke og se riktig ut der.
- WebGPU er på som standard i iOS 26. I Chrome på Android avhenger det av brikke og Android-versjon [10]. Googles plan oppgir WebView 146 for kompatibilitetsmodus [11]. WKWebView i vår app er **ikke bekreftet**.
- three.js har `WebGPURenderer`, som faller tilbake til WebGL2 [12]. Vent med den til M0 er bestått.

## 4. Poeng

1–5 er vårt skjønn, ikke målinger.

| Vekt | | three.js | Babylon | PixiJS | Unity | Godot | Canvas |
|--:|---|--:|--:|--:|--:|--:|--:|
| 25 % | Utseende | 4 | 4 | 4 | 5 | 4 | 2 |
| 20 % | Gjenbruk av kitet | 5 | 5 | 5 | 1 | 1 | 5 |
| 15 % | Mange figurer | 3 | 4 | 5 | 5 | 4 | 2 |
| 15 % | Agent kan bygge og teste | 5 | 4 | 4 | 1 | 3 | 5 |
| 10 % | Størrelse og batteri | 4 | 3 | 3 | 2 | 3 | 4 |
| 10 % | Tåler 15 æraer og romvesener | 5 | 5 | 2 | 5 | 5 | 2 |
| 5 % | Lav risiko | 3 | 3 | 4 | 2 | 3 | 4 |
| | **Sum** | **4,25** | **4,15** | **4,05** | **3,15** | **3,20** | **3,35** |

De tre første er nesten like. Derfor avgjør telefontesten, ikke tabellen. three.js foran Babylon skyldes mindre pakke. PixiJS er reserve, ikke Babylon, fordi Babylon har samme svakhet: ekte 3D i WebView.

## 5. Prøvd i skyen 24.12.2026

| Steg | Resultat |
|---|---|
| `bpy` 5.3.1 uten skjerm (Python 3.13) | Lagde enkel figur med skjelett og gange på 1 728 trekanter. Hele skriptet: 2,6 s |
| Eksport til `.glb` | 71 kB |
| Ett bilde til reserveløypa, 256 × 256, Cycles på prosessor | 0,75 s |
| 60 figurer med skygge i three.js, Chrome uten skjermkort | Virker, og skjermbildet ble riktig. 241 tegnekall, 207 000 trekanter |
| Tid per bilde der | ca. 107 ms. Bare animasjonen: under 1 ms |

**Les dette riktig:** Chrome tegnet med prosessoren, så 107 ms sier ingenting om telefoner. Det viser bare at en agent kan bygge og se resultatet selv. Figuren var kuler, så testen sier heller ikke noe om hvor pent det blir. Draco og meshopt manglet i `bpy`, så modellene må komprimeres etterpå med glTF-Transform.

**Faste tester:** simulering i Node uten grafikk, skjermbilder med fast kamera og frø, tak på tegnekall og trekanter, og kontroll av hver `.glb`. Fart måles bare på ekte telefoner.

## 6. M0: telefontesten som avgjør

**Scene:** ett ferdig pent rom, utsnitt av bygget rundt, 60 pasienter, 15 ansatte, pads, damp og én maskin i bevegelse. 20 minutter i den ekte appen, på én rimelig Android og én iPhone. Eieren velger telefonene.

| Krav | Grense |
|---|---|
| Fart på Android | Minst 95 % av bildene på 33 ms eller mindre, også de siste 5 minuttene |
| Fart på iPhone | Minst 95 % på 17 ms eller mindre |
| Stabilitet | Ingen krasj og ingen tapt WebGL-kontekst |
| Batteri | Høyst 20 % mer enn Molten Mill på samme telefon, lysstyrke og tid |
| Oppstart | Spillbar innen 5 s på Android |

**Hvis noe feiler, gjør dette i rekkefølge:** (1) enkel rund skygge under folk, (2) lavere oppløsning, (3) felles bakt animasjon med instanser, (4) enklere figurer langt unna. Mål etter hvert steg.

**Bytt til reserven** hvis fart, stabilitet eller batteri fortsatt feiler etter alle fire. Ikke finpuss lenger enn det. Blender-kildene, simuleringen, HUD-en og kitet beholdes. Bare tegnelaget byttes.

Alle grenser er startverdier.

## 7. Regler for bygging

- **Kamera:** ortografisk med fast vinkel. Zoom og panorering er lov, fri rotasjon ikke. Da passer reserven også.
- **Lys:** bakt i bygget, én sol i sanntid for det som beveger seg.
- **Figurer:** én mesh og ett materiale hver, høyst 1 500 trekanter, felles skjelett. Bare det som synes, animeres.
- **Budsjett per bilde:** 150 tegnekall og 250 000 trekanter.
- **Bygget vokser i biter** som lastes per fløy. Fjerne bydeler er én enkel modell med bakt lys.
- **HUD og tekst er HTML** over scenen, så den er skarp.
- **Grense mellom spill og grafikk:** simuleringen sender bare id, sted, tilstand og æra.

**Eget uttrykk, ikke Molten Mill:** et lysende diorama i ekte dybde, med åpnet tak, myke former, bakt sollys og store zoom-ut når senteret vokser. Ingen modeller, farger, HUD eller skjermoppsett hentes fra Molten Mill eller andre spill. Hver pakke fra andre må ha avklart lisens.

## 8. Hva kitet tåler

Reklame, kjøp, sky, statistikk og aldersvalg virker som før, fordi siden fortsatt er HTML. To ting i dagens kit stopper egne modellfiler:

1. App-skriptene kopierer bare `index.html` (`apps/*/scripts/prepare.sh`).
2. Live-oppdateringen lagrer bare ny `index.html` og flytter appen til den mappa (`runtime/50-live-update.js`). Modeller som ligger ved siden av den gamle siden, ville da ikke bli funnet.

**Beslutning:** M0 legger modellene inne i HTML-filen (base64, ca. en tredel større). Før første æra er ferdig utvides kitet med en `assets`-liste med filnavn og hash, som kopierer eller henter filene **før** den nye siden tas i bruk. Tak: 12 MB HTML før utvidelsen må være på plass. Testes i kitet, ikke bare i spillet.

Apple tillater ikke nedlastet kode som innfører eller endrer funksjoner (2.5.2) [13]. Nye æraer bør derfor komme som ny butikkversjon. Live-oppdatering brukes til rettinger, balanse og bilder.

## 9. Risiko

| Risiko | Tiltak |
|---|---|
| 3D i WebView blir for tregt eller varmt | M0 før noe annet innhold lages |
| Agentlagde modeller ser billige ut | **Største risiko for utseendet.** Lag ett rom og fem figurer ferdig først, og la eieren godkjenne stilen |
| Ulik stil mellom æraer | Én Blender-mal med felles lys, skala, skjelett og materialer |
| Flotte bilder, men uleselig spill | Pads og kø prøves på liten skjerm i samme test |
| Ny versjon ødelegger løypa | Lås versjoner. Bruk `bpy` fra Blender 5.2 LTS hvis den kan installeres, ellers 5.3.1. **Ikke bekreftet** |

## Kilder

(s) = lest i søkesammendrag, ikke på selve siden. (r04), (r17) = filene i denne mappa.

1. https://www.blender.org/support/faq/ og https://docs.blender.org/manual/en/4.3/getting_started/about/license.html (s)
2. https://registry.npmjs.org/three/latest , https://registry.npmjs.org/@babylonjs/core/latest , https://registry.npmjs.org/pixi.js/latest
3. https://unity.com/products/pricing-updates
4. https://godotengine.org/releases/4.8/
5. https://www.blender.org/releases/5-2/ (s)
6. https://pypi.org/project/bpy/
7. https://doc.babylonjs.com/features/featuresDeepDive/animation/baked_texture_animations
8. https://docs.unity.com/en-us/engine/6000.3/manual/get-started/install-and-upgrade/licenses-and-activation/manual-license-activation/manual-activation-guide . Siden avklarer ikke aktivering fra kommandolinje.
9. https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_dedicated_servers.html
10. https://github.com/gpuweb/gpuweb/wiki/Implementation-Status
11. https://groups.google.com/a/chromium.org/g/blink-dev/c/N3RlLGCOTJ4
12. https://threejs.org/docs/pages/WebGPURenderer.html
13. https://developer.apple.com/app-store/review/guidelines/
14. Figurer med skjelett i three.js, brukt i del 3: https://discourse.threejs.org/t/instancedmesh-animations-like-with-skinnedmesh/12388 (s)
15. Kitet: `studio-kit/README.md`, `runtime/50-live-update.js` og `apps/*/scripts/prepare.sh` i Molten Mill, versjon 1.4.13
