## Kort sagt

- **Anbefaling:** behold canvas 2D og utsnittet fra Molten Mill (sett forfra og litt ovenfra). Tegn figurer og utstyr med kode, men **bak dem til et sprite-atlas** når epoken lastes. Ikke bygg spillet i 3D.
- **Fargen forteller tiden:** jord og ild → stein og urter → karbol og emalje → hvitt og blått → lilla framtid. Ni paletter med hex under.
- **HUD, pads og statusfarger er like i alle epoker.** Bare gulv, vegg, klær og utstyr skifter.
- **Gull direkte på gulvet virker ikke:** beregnet kontrast er bare 1,0–1,5:1. Gull skal alltid ligge på mørkt panel (11,2:1).
- **Farge er aldri eneste signal.** Rundt 1 av 12 menn har nedsatt fargesyn [1]. Hver status får også ikon og form.
- **Alle figurer trenger mørk omriss.** Vi testet seks hudtoner: ingen gulvfarge gir god kontrast til alle.
- **Humoren rettes mot tidens metoder, aldri mot pasienten.** Ingen blod, skrik eller død. Pasienten går alltid bedre ut enn inn.
- **Ikke bruk rødt kors på hvit bunn.** Merket er vernet, også i spill [2][3]. Bruk eget merke.

## Hva Molten Mill viser

Sett på: åtte App Store-bilder og `feature-1024x500.png`.

| Virker, ta med | Virker dårligere, gjør annerledes |
|---|---|
| Epoken leses på et sekund: brun jord 1880, hvitt gulv i robottiden, rødt på Mars | Små pad-skilt i to linjer (`Level 0/8`) blir svært små på telefon |
| Én lysende helt midt i bildet (ovnen) | Opptil sju pads på rad, og mørke skilt dekker mye av kartet |
| Mørkt panel med gull rundt pads, tydelig på alle gulv | Skilt og pads havner bak HUD-en øverst |
| Fargede soner med navneskilt | Ledninger og skygger krysser figurer |
| Rødt skilt med utropstegn og `Bottleneck: the furnace` | På oversiktskartet blir figurene nesten borte |
| Store hoder og hjelm gjør yrket lesbart | Få folk om gangen. Et sykehus må vise mange |

**Størst forskjell:** i stålverket er maskinen helten. Her er **menneskene** helten. Figurene bør derfor være større i bildet, og gulvet roligere.

## Lesbarhet på telefon

Sjangeren bruker vanligvis kamera litt på skrå ovenfra, styrespak og synlig figur [4]. Tallene merket «forslag» er våre startverdier og må prøves på telefon.

| Tema | Regel |
|---|---|
| Figur | Forslag: 44–52 pt høy, 2,5 hoder høy. Yrke vises med hodeplagg og farge på overkropp |
| Tre lag | Gulv: lys og lite kontrast. Utstyr: middels. Folk, varer og pads: sterkest |
| Kø | Faste plasser i en myk bue. Vis 8–12 personer, resten som `+37` |
| Pasientens behov | Ett ikon i boble over hodet. Bare fremst i køen viser fullt behov, de andre et lite merke |
| Stabel | Én form per vare: urtebunt, flaske, eske, brett. Maks åtte synlige, deretter tall |
| Seng og behandling | Ring rundt senga viser framdrift. Ingen tekst nødvendig |
| Vegger | Lave, så ingen skjules |
| Pads | Maks tre åpne pads per rom. Navn, pris og ikon. Nivå vises først når man står nær |
| Flaskehals | Ett sted om gangen: rolig pulserende ring, ikon og kort tekst |
| Renhold | Skitt vises som fotspor og flekker, smitte som stiliserte prikker med eget ikon |

## Paletter per epoke

Beregnet med WCAG-formelen for relativ lysstyrke. `Tekst` er `#1B1F2A`. Alle verdier er mot gulvfargen; «aksent B» er mot gulv B.

| Epoke | Gulv A | Gulv B | Vegg | Aksent | Tekst | Vegg | Aksent | Aksent B |
|---|---|---|---|---|---:|---:|---:|---:|
| 1 Forhistorie | `#C9A97C` | `#B8946A` | `#6B4A32` | `#7A2E14` oker | 7,4 | 3,6 | 4,2 | 3,4 |
| 2 Oldtid og antikk | `#E6D3AE` | `#D8BF92` | `#9A5B3C` | `#1F5F8B` lapis | 11,2 | 3,6 | 4,7 | 3,8 |
| 3 Middelalder | `#B9B39F` | `#A69F8A` | `#55503F` | `#34501F` urt | 7,8 | 3,8 | 4,3 | 3,4 |
| 4 1500–1800 | `#C9A581` | `#B48E6B` | `#5A3A2A` | `#6A2445` vin | 7,2 | 4,4 | 4,7 | 3,6 |
| 5 1800–1900 | `#C4C8BD` | `#AEB5A9` | `#3E5A50` | `#7A2E2A` murstein | 9,7 | 4,4 | 5,5 | 4,4 |
| 6 1900–1950 | `#DDE5D8` | `#C5D3C3` | `#4F7A6B` | `#1D5A56` emalje | 12,8 | 3,8 | 6,1 | 5,1 |
| 7 1950–2000 | `#DCE6EA` | `#C6D5DB` | `#5B8296` | `#9A4A12` retro | 13,0 | 3,3 | 4,9 | 4,1 |
| 8 2000–i dag | `#EAF0F4` | `#D5E0E8` | `#4A7FA5` | `#0B6478` petrol | 14,3 | 3,8 | 5,9 | 5,0 |
| 9 Framtid | `#DFE3F4` | `#C9D0EA` | `#5A5FA8` | `#5A35A8` fiolett | 12,9 | 4,5 | 6,5 | 5,5 |

- Alle vegger og aksenter er over 3:1. På gulv B er tekst lavest i epoke 4, med 5,5:1.
- Hvit tekst på aksent er 6,2:1 eller bedre i alle epoker.
- Fargene er kunstneriske valg, ikke historiske påstander.
- Epoke 7–9 er alle lyse. Skill dem med form: runde retro-maskiner, rette skjermer, svevende glass.

### Faste farger i HUD og pads

| Bruk | Hex | Mot panel `#171B26` | Må også ha |
|---|---|---:|---|
| Hovedtekst | `#FFFFFF` | 17,2 | – |
| Støttetekst | `#B4BCCB` | 9,0 | – |
| Penger, vent | `#FFC928` | 11,2 | Mynt / timeglass |
| Ferdig, frisk | `#8CF0CF` | 12,7 | Hake |
| Kritisk | `#FF6257` | 5,8 | Utropstegn i trekant |
| Info, rent | `#5AA2FF` | 6,6 | Rund «i» / dråpe |

Panelet har minst 7,5:1 mot alle ni gulv A. Mørk tekst på gull gir 10,7:1.

### Test av fargesyn

Simulert med full protanopi, deuteranopi og tritanopi (matriser etter Machado, våre utregninger). Tallet er fargeavstand ΔE76; lavere betyr likere.

| Par | Normalt | Protan | Deutan | Tritan |
|---|---:|---:|---:|---:|
| Ferdig / kritisk | 104 | 39 | 44 | 120 |
| Vent / kritisk | 70 | 62 | 38 | 54 |
| Ferdig / info | 77 | 64 | 64 | **24** |

Et første utkast (`#4FD1A5` og `#FF7A6B`) falt til 19 for ferdig/kritisk. Løsningen var å gjøre grønn lysere, altså forskjell i lysstyrke. Ikonet er likevel det sikre signalet.

### Hud og omriss

Hudtoner: `#FFE0C4`, `#F0BF98`, `#D29A6C`, `#A86F47`, `#7A4A2E`, `#4A2C1D`. Mot gulvene er lyse toner nede i 1,0:1, mens mørkeste ligger på 5,5–10,9:1. Mot mørk omriss er det omvendt: 13,1 for lysest og 1,3 for mørkest.

**Løsning:** mørk omriss `#1B1F2A` rundt hele figuren, pluss tynn lys kant innenfor på mørke hudtoner. Klær har alltid annen lysstyrke enn huden.

## Tilgjengelighet

| Krav | Mål | Kilde |
|---|---|---|
| Vanlig tekst og viktige symboler | 4,5:1 | Xbox 102 [5] |
| Stor tekst | 3:1 | Xbox 102 [5] |
| Valg for høy kontrast | 7:1 | Xbox 102 [5] |
| Tekststørrelse mobil | 18 px ved 100 DPI, 72 px ved 400 DPI | Xbox 101 [6] |
| Trykkflate | 44×44 pt på iPhone, 48×48 dp på Android | Apple [7], Google [8] |
| Blink | Maks tre per sekund | WCAG 2.3.1 [9] |
| Farge og lyd | Aldri eneste bærer av viktig informasjon | GAG [10] |

Xbox-målet for tekst er strengt på et lite kart. Bruk det i menyer og kort; på pads er store tall og ikon viktigst. I spillet: `Text size`, `High contrast`, `Reduce motion`, egne valg for lyd, musikk og vibrasjon. `Reduce motion` bør også følge telefonens valg, slik Molten Mill leser det (`src/1_core.js:11`).

## Animasjon

| Hendelse | Bevegelse |
|---|---|
| Ny pasient | Litt lut gange og rolig ansikt |
| Venter | Skifter vekt, ser på klokka, vifter. Aldri skriker |
| Behandling | Ansatt og redskap beveger seg, forheng eller røyk skjuler inngrepet |
| Frisk | Retter ryggen, farge i kinnene, vinker. **Dette er belønningen** |
| Pad betales | Mynter flyr inn, ring fylles, ny ting «spretter» på plass én gang |
| Ny epoke | Gulvet skifter i en bølge fra døra, klær og lyd følger etter |

**Mengde per figur (forslag):** tre tegnede retninger (foran, bak, side; venstre er speilet) og 12 bilder per retning: 6 gange, 2 stå, 2 arbeid, 2 bære.

## Lyd per epoke

Lag lyden med Web Audio som i Molten Mill, uten lydfiler. Der skifter den allerede fra damp og bjeller til strøm og rene toner (`src/2s_sound.js:8`).

| Epoke | Grunnlyd | Signal ved frisk pasient |
|---|---|---|
| 1–2 | Bål, vind, vann, morter | Bein- eller strengetone |
| 3–4 | Klokke, penn, tregulv | Liten bjelle |
| 5–6 | Hestesko, damp, metallbrett | Resepsjonsklokke |
| 7–8 | Lav summing, tastatur, myke pip | To rene toner |
| 9 | Luft og dype sinustoner | Varm akkord |

Unngå skrik, gråt, hoste på gjentakelse, flat hjertelinje og ekte alarmer. 

## Humor, tone og verdighet

Two Point-folkene ville ikke ta seg selv for høytidelig. Mark Webley sa at sykdom ikke er særlig moro, og at man ikke vil dvele ved det [11]. De løste det med oppdiktede sykdommer. Vi bruker ekte historie og må være varsommere.

| Ja | Nei |
|---|---|
| Tørr humor om metoden: `Four humours. Zero evidence.` | Vitser om diagnose, kropp, tro eller dialekt |
| Milde plager som hovedflyt: tannpine, forkjølelse, brukket arm | Barn, kreft, fødselsdød og psykiatri som komikk |
| `Feeling better!`, `Transferred` | Død som straff, dødstall som poeng |
| Bandasje, plaster, røyk, forheng | Blod, åpne sår, amputasjon, nærbilde av nål |
| Overraskende sant: `Honey really helped.` | Medisinske råd, doser eller løfter om kur |

**Mangfold:** alle yrker finnes i alle kjønn, hudtoner og aldre, også sjefen. Rullestol, protese, høreapparat, briller og hijab er vanlige kjennetegn, både hos ansatte og pasienter, og blir ikke «kurert». AbleGamers peker på at funksjonshemmede i spill ofte blir stereotyper [12]. Klær følger tid og sted; en europeisk klesdrakt er ikke standard for hele verden.

**Symbol:** bruk et hjerte med en liten spire eller et hus med hjerte. *Prison Architect* fikk brev om et rødt kors på bare fem piksler [2], og byttet det til grønt [3]. Unngå også rød halvmåne.

## Sammenligning av grafikk

| Valg | Fordeler | Ulemper | Dom |
|---|---|---|---|
| **Kode tegnet direkte hvert bilde** (mye av dagens) | Skarpt, lite å laste, lett å farge om, Claude kan lage alt | Dyrt med mange folk: 100 ekstra figurer ga 56 → 29 bilder/s (`04-molten-mill-teknikk.md`) | Bare effekter, tall og ringer |
| **Kode bakt til atlas** | Samme fordeler, men én kopi per figur. MDN råder til forhåndstegning og hele koordinater [13] | Krever minnebudsjett og korte lasteøkter | **Velg dette** |
| **Ferdige sprites** (tegnet, eller 3D fra Blender) | Finest detalj, forutsigbart | Mange filer per epoke, stil kan sprike, større nedlasting | Reserve for helter og butikkbilder |
| **Isometrisk 2.5D** | Pen dybde. 4 retninger krever ca. 2–2,5× sprites mot 3–3,5× for skrå ovenfra [14] | Vegger skjuler folk, styring på skrå, dagens tegneverktøy må skrives om | Nei |
| **Ekte 3D** (three.js) | Fri kamera og lys. `InstancedMesh` gir færre tegnekall [15] | Ny teknikk, modeller og rigg. Biblioteket er ca. 830 kB minifisert, 200 kB gzip (hele v0.188.0, målt). Ytelse i app-WebView **ikke bekreftet** | Nei nå |
| **Spine eller lignende** | Myk animasjon, bytte av klær | Professional koster $379 nå [16]. Canvas-versjonen støtter ikke mesh og full farging [17]. Må rigges for hånd i eget program | Nei. Lag enkel dukke i kode |

### Minnebudsjett for atlas (regnet)

- Ett ark på 2048×2048 bruker ca. 16,8 MB i minnet.
- Ruter på 64×96 piksler gir 672 ruter. Med 36 bilder per figur får vi **18 utseender per ark**.
- Ruter på 96×144 gir 294 ruter og bare 8 utseender. Forslag: bruk disse til spilleren og nærbilder.
- Bak bare inneværende epoke: to ark med folk, ett med utstyr, ett med varer. Rundt 67 MB, frigis ved ny epoke. Må måles på rimelig Android.
- Hudfarge og klær kombineres før baking, ikke ved hvert bilde.

## Rekkefølge når spillet skal lages

1. Én side med ni gulv, seks figurer og ett pad. Se den på ekte telefon i sollys og i gråtoner.
2. Atlas med 60 pasienter i kø. Mål bilder/s og minne **før** mer grafikk lages.
3. Ferdig epoke 1 og epoke 8, for å prøve ytterpunktene.
4. Palettene i én datafil, med en test som stopper bygget når tekst < 4,5 eller aksent < 3.
5. Resten av epokene fra samme mal: 1 gulv, 1 vegg, 6 yrker, 12 utstyr, 8 varer (forslag).

**Vurder på nytt hvis** punkt 2 ikke holder 30 bilder/s: prøv da WebGL med samme atlas, ikke 3D.

## Kilder

1. NEI: https://www.nei.nih.gov/learn-about-eye-health/eye-conditions-and-diseases/color-blindness
2. The Next Web, 2017: https://thenextweb.com/news/video-games-red-cross-trouble
3. Opinio Juris, 2026: https://opiniojuris.org/2026/08/20/from-medkits-to-punk-rock-pop-culture-and-the-non-negotiable-protection-of-the-red-cross-emblem/
4. ironSource (bare lest i søkeutdrag): https://medium.com/ironsource-levelup/arcade-idle-creating-the-new-hybridcasual-genre-10d7f9dac21f
5. Xbox 102: https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/102
6. Xbox 101: https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/101
7. Apple: https://developer.apple.com/design/human-interface-guidelines/accessibility
8. Google: https://support.google.com/accessibility/android/answer/7101858
9. WCAG 2.2: https://www.w3.org/TR/WCAG22/
10. Game Accessibility Guidelines: https://gameaccessibilityguidelines.com/full-list/
11. PC Gamer, intervju: https://www.pcgamer.com/uk/two-point-hospital-is-the-first-of-many-throwback-sims-say-its-creators/
12. AbleGamers (bare lest i søkeutdrag): https://www.ablegamers.org/?p=10592
13. MDN: https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas
14. cxong, sprites per utsnitt: https://cxong.github.io/2022/03/how-many-sprites-do-different-perspectives-need
15. three.js: https://threejs.org/docs/pages/InstancedMesh.html
16. Spine, pris sjekket 24.12.2026: https://esotericsoftware.com/spine-purchase
17. spine-ts 4.2: https://github.com/EsotericSoftware/spine-runtimes/blob/4.2/spine-ts/README.md

Lokale kilder: `molten-mill-idle/.github/asc/media/screens/01–08.png`, `store/play/feature-1024x500.png`, `docs/research/04-molten-mill-teknikk.md`.
