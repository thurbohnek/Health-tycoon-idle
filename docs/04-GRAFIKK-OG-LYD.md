## Kort sagt

- **Stil:** myke, lubne figurer med mørk ytterkant, varmt lys fra venstre og ett lysende midtpunkt per rom. Samme familie som Molten Mill, men menneskene er helten.
- **Samme tomt, ny drakt:** kø, rom og pads står på samme sted i alle æraer. Da ser spilleren at tiden går.
- **Fast i alle æraer:** HUD, pads, statusfarger, rollefarger og triagemerker. **Skifter:** gulv, vegg, klær, utstyr og lyd.
- **Farge er aldri alene.** Hver status har også form eller ikon. Gråtoneprøven viste at pads man har råd til trengte et eget pilmerke. Det er lagt inn.
- **Pasientene er slitne, aldri skremte.** De går ut raskere og gladere enn de kom.
- **Priser på pads bør ha høyst tre tegn** (`2.9K`, ikke `2,900`). Fire sifre ble for små i første skisse, og bildene er rettet.
- **Merke:** hjerte med spire. Aldri rødt kors, halvmåne eller krystall, se del 6.
- **Konseptbildene er skisser, ikke spillkode.** Ytelse og lesbarhet er ikke prøvd på telefon.

ID-er og regler følger `01-BESLUTNINGER.md`. `(r16)` betyr fil 16 i `docs/research/`. Alt om stil er forslag.

## Konseptbilder

![Tre æraer side om side](../concept/concept-three-eras.png)

| Fil | Viser |
|---|---|
| [`concept-01-stone-age.png`](../concept/concept-01-stone-age.png) | Matter, bål med gryte, urter. Flaskehals: `No staff` |
| [`concept-01-first-minute.png`](../concept/concept-01-first-minute.png) | Det første spilleren ser: ett bål, én matte, fire pasienter og én pil |
| [`concept-07-ether-soap.png`](../concept/concept-07-ether-soap.png) | Operasjonsbord, vaskekjele, rene brett. Flaskehals: `Dirty` |
| [`concept-15-living-ship.png`](../concept/concept-15-living-ship.png) | Kapsler, vekstkar, en planet med plaster. Flaskehals: `No medicine` |
| [`concept.html`](../concept/concept.html) | Levende versjon. Velg med `?era=stone_age`, `ether_soap`, `living_ship`, `first_minute` eller `all`. `&still=1` fryser bildet |

- Alt er tegnet i kode, uten bilder utenfra. Prisene i æra 1 er fra `economy.json`. Andre tall er eksempler. I spillet kommer padsene én etter én, ikke alle samtidig.
- En enkel test fant ingen overlapp mellom skilt, pads og HUD. Den sjekker ikke figurer og utstyr.
- Figurene er ferdigtegnet én gang og kopiert, slik planen er for spillet.

**Kjente avvik i bildene:** Æra 1 viser rommet *sent* i æraen. [`concept-01-first-minute.png`](../concept/concept-01-first-minute.png) viser hvor rolig første minutt skal være. Skipet i æra 15 leses ikke som et skip med organer. Det brukes ikke i butikken og tegnes om i M5 med tydelig `Heart`, `Lungs` og `Spine` og en kø av planeter.

## 1. Stil og proporsjoner

| Tema | Regel |
|---|---|
| Utsnitt | Forfra og litt ovenfra. Stående, tegnet for 412×860 |
| Figur | 50 enheter høy, 2,5 hoder. Hodet er 21 bredt |
| Ytterkant | `#1B1F2A`, 1,5 enheter, bare rundt hele formen. Ikke streker mellom kroppsdeler |
| Lys | Fra venstre: lys kant oppe til venstre, skygge ned til høyre |
| Overflate | Myk overgang, ett blankt punkt. Ingen fotostruktur |
| Kontrast | Gulv svakest, utstyr middels, folk og pads sterkest |
| Midtpunkt | Ett lyst og varmt objekt per skjerm: bål, kjele, vekstkar |
| Rekkefølge | Gulv → skygger → folk og utstyr etter y → lys → skilt → HUD |
| Unngå | Rent svart, tynne streker, tekst på gulvet, helt like figurer |

## 2. Farger

### Per æra

Gulv og vegg kommer fra paletten. Den siste kolonnen er æraens eget kjennetegn, slik at æraer med samme palett ikke blir like.

| Æra | Palett | Gulv A / B | Vegg | Aksent | Kjennetegn |
|---|---|---|---|---|---|
| `stone_age` | P1 | `#C9A97C` `#B8946A` | `#6B4A32` | `#7A2E14` | Bållys `#FF9A3A` |
| `first_clinics` | P2 | `#E6D3AE` `#D8BF92` | `#9A5B3C` | `#1F5F8B` | Vann og blå bånd |
| `classical_world` | P2 | samme | samme | samme | Søyler, røde takstein `#B5552F` |
| `healing_houses` | P3 | `#B9B39F` `#A69F8A` | `#55503F` | `#34501F` | Hage, fontene, mønstrede fliser |
| `plague_port` | P3 | samme | samme | samme | Sjø `#4F7F8F`, tau og flagg |
| `anatomy_age` | P4 | `#C9A581` `#B48E6B` | `#5A3A2A` | `#6A2445` | Mørkt tre, bøker, stearinlys |
| `ether_soap` | P5 | `#C4C8BD` `#AEB5A9` | `#3E5A50` | `#7A2E2A` | Gasslys, kobber, murstein |
| `germ_lab` | P5 | samme | samme | samme | Hvit frakk, elektrisk lys, glass |
| `miracle_drugs` | P6 | `#DDE5D8` `#C5D3C3` | `#4F7A6B` | `#1D5A56` | Emalje, gyllen mugg `#C9A83C` |
| `scanner_age` | P7 | `#DCE6EA` `#C6D5DB` | `#5B8296` | `#9A4A12` | Runde maskiner, grønn skjerm |
| `genome_ai` | P8 | `#EAF0F4` `#D5E0E8` | `#4A7FA5` | `#0B6478` | Rette skjermer, planter, glass |
| `organ_foundry` | P9 | `#DFE3F4` `#C9D0EA` | `#5A5FA8` | `#A32F55` | Rosa vekstkar |
| `nano_clinic` | P9 | samme | samme | `#1F5F9E` | Mørke kroker med lysende prikker |
| `red_clinic` | P9 Mars | `#D9A07C` `#C78A66` | `#7A3E2C` | `#74210F` | Kuppel, støv, varmt innelys |
| `living_ship` | P9 | `#DFE3F4` `#C9D0EA` | `#5A5FA8` | `#5A35A8` | Levende vegger, turkise årer `#5FF0E0` |

P1–P8 er målt i r16. Nye aksenter er målt her med samme WCAG-formel: Mars 4,7:1 på gulv A og 3,7:1 på gulv B. De tre andre i P9 har minst 4,3:1. Mørk tekst på Mars-gulvet har 7,3:1.

### Faste farger

| Bruk | Hex | Form |
|---|---|---|
| Panel | `#171B26` | – |
| Penger, vent, gul triage | `#FFC928` | Mynt / rombe med strek |
| Ferdig, frisk, grønn triage | `#8CF0CF` | Hake i sirkel |
| Kritisk, flaskehals, rød triage | `#FF6257` | Trekant med utropstegn |
| Info, rent | `#5AA2FF` | Dråpe eller bånd |
| Ny æra | `#8FC2FF` på `#10233C` | Stor pil opp |

## 3. Folk

| Del | Regel |
|---|---|
| Hud | `#FFE0C4` `#F0BF98` `#D29A6C` `#A86F47` `#7A4A2E` `#4A2C1D`. De to mørkeste får en tynn lys kant |
| Variasjon | Bland hud, hår, alder, kropp og klær. Regel: aldri to like ved siden av hverandre |
| Hverdagstrekk | Stokk, rullestol, høreapparat, protese, briller og hijab. Finnes hos ansatte og pasienter og blir aldri «kurert» |
| Ansikt | Prikkøyne og små munner. Blunk hvert 3.–6. sekund |
| Spilleren | 15–20 % større enn andre, med korallrød ring på gulvet og korallrødt bånd `#E8553F` i alle æraer. Bærer stabelen ved siden av kroppen, så ansiktet synes |
| Kultur | Unngå kostymeklisjeer, som fjærpannebånd i steinalderen. Klær skal passe sted og tid |

### Roller

Fargen ligger som et skrått bånd over drakten og på `HIRE`-ikonet.

| Rolle | Farge | Verktøy som viser yrket |
|---|---|---|
| `healer` | `#1FA39A` | Urter → stetoskop → skannebånd |
| `porter` | `#E58A2B` | Kurv → bæreseler → robot |
| `cleaner` | `#3E8EDE` | Vannkrukke → mopp → dampstav |
| `maker` | `#5FA83C` | Morter → vekt → pipette |
| `dentist` | `#D9B92E` | Lite speil |
| `carer` | `#E0699A` | Teppe → brett |
| `surgeon` | `#7A5BD0` | Forkle → hette og maske |
| `tech` | `#3C5A78` | Plate → nettbrett → visir. Trenger lys kant rundt båndet |

### Rang

| Rang | Merke | Endring i silhuett |
|---|---|---|
| `helper` | Ingen strek | Enkel drakt |
| `trained` | 1 gullstrek | Belte eller forkle |
| `qualified` | 2 gullstreker | Yrkets verktøy |
| `specialist` | 3 gullstreker | Eget hodeplagg |

**Strekene blir små:** på kartet er silhuetten det tydeligste signalet. Vis strekene stort på `TRAIN`-kortet.

### Drakter gjennom tiden

| Æra | Behandlere | Pasienter |
|---|---|---|
| 1 | Skinn, bladkrans | Skinn og vevd tunika |
| 2–3 | Lin, tunika, kappe | Tunika, sjal |
| 4–5 | Lang kappe, turban eller hette etter sted. Lang ullkappe og hette i æra 5. Ingen voksdrakt eller nebbmaske | Ull, kapper |
| 6 | Mørk frakk, krage | Skjorte, skjørt, trekantet hatt |
| 7 | **Mørk frakk og rent forkle** | Flosshatt, skyggelue, kyse |
| 8–9 | **Hvit frakk**, hette | Hverdagsklær |
| 10–11 | Operasjonstøy, hvit frakk | Hverdagsklær |
| 12–13 | Lys drakt med lysbånd | Myk drakt |
| 14–15 | Drakt med krage, visir | Skipsdrakt |

- Skiftet fra æra 7 til 8 er ekte historie: kirurger brukte mørke, uvaskede frakker før hvite kom [1]. Vi viser rene klær, men lar et kort i `Discoveries` fortelle det.
- Voksdrakt og nebbmaske er først beskrevet på 1600-tallet (r06). `plague_port` slutter i 1540, så de brukes aldri der.
- Andre klær i tabellen er designvalg og er **ikke bekreftet**.

## 4. Plager, vist med varme

| Plage | På figuren | Ikon |
|---|---|---|
| Tannverk | Tøy knyttet rundt kjeven, hånd på kinn | Tann med sprekk |
| Forkjølelse | Rosa nese, sjal | Dråpe |
| Vond arm | Fatle | Arm med bandasje |
| Hodepine | Pannebånd, lukkede øyne | Lyn |
| Vond fot | Stokk, forsiktig gange | Støvel med bandasje |
| Hjerte | Hånd på bryst, sakte gange | Hjerte med kurve |
| Smittsom | Stiplet fiolett ring | Prikker i ring |

- Fremst i køen: stor boble med **varen som trengs**. Resten: liten boble med plagen.
- Rosa nese blandes med hudfargen. Sterk rød nese ser ut som en klovn.
- Inngrep skjules bak teppe, damp, forheng eller lys. Ingen blod, nåler i nærbilde, skrik eller død.
- Rettes humoren mot noe, er det metoden: `Four humours. Zero evidence.`

## 5. Bygg og rom

Køen går langs venstre side. Behandling ligger øverst, forsyning under og æra-paden nederst til høyre. Vegger er lave.

| Æra | Bygg | Lysende midtpunkt |
|---|---|---|
| 1 | Hulevegg, steinring, skinntak | Bål med gryte |
| 2 | Leirtegl, tak av siv | Kar med vann og sol |
| 3 | Søylegang, takstein | Åpen gårdsplass |
| 4 | Buer, hage, sengesal | Fontene |
| 5 | Havnebrygge, tømmer, telt | Fyrlykt |
| 6 | Trepanel, sirkelformet sal | Vaksinebord i lys |
| 7 | Mur, grønne fliser, gasslamper | Vaskekjele i kobber |
| 8 | Hvite fliser, store vinduer | Røntgenrør |
| 9 | Emalje, stålvinduer | Tank med gyllen mugg |
| 10 | Betong, lange korridorer | Rund skanner |
| 11 | Tre, glass, planter | Robotarm med skjerm |
| 12 | Hvite skall, veksthus | Vekstkar |
| 13 | Rom uten vegger | Sverm av prikker |
| 14 | Kupler under rød himmel | Vannresirkulator |
| 15 | Grodde vegger, vindu mot rommet | Planeten som er pasient |

Skiftet er en bølge fra døra: først gulv, så vegger, klær og lyd. Maks 3 s, og spilleren kan gå hele tiden.

## 6. Pads og skilt

| Tilstand | Utseende |
|---|---|
| Har råd | Gullstiplet ramme, svak glød, rund pil i hjørnet |
| Mangler penger | Grå stiplet ramme, hvit pris |
| Delvis betalt | Grønt fylles nedenfra. Hvit pris med mørk kant |
| Løser flaskehalsen | Rød ramme i rolig puls og ikonet for årsaken |
| Maks | Liten dempet flis med hake |
| Ny æra | Større, blå, pil opp |

- **Mål:** flis 50×50, navneskilt 85×31, 5 mellomrom. Høyst tre åpne per rom.
- **Tekst:** navn 11,5, undertekst 10,5, pris 12,5. Nivå skjules til man står nær. Skissen viser alt samtidig, og det er tettere enn spillet skal være.
- **Navn:** høyst 13 tegn per linje. Er navnet lengre, brukes `short` fra dataene. Blir `HIRE` + navn for langt, står `HIRE 1/3` på egen linje over navnet.
- **Ett flaskehalsskilt om gangen**, med de fire faste årsakene: `No bed`, `No medicine`, `No staff`, `Dirty`.

### Merker vi ikke bruker

| Merke | Regel (r17) |
|---|---|
| Rødt kors, rød halvmåne, rød krystall | Forbudt i alle æraer, ikoner, skilt, klær og reklame |
| Hvitt kors på rødt | Unngå. Ligner det sveitsiske flagget |
| Blå Star of Life | Unngå. Registrert merke i USA |
| Grønt kors | Unngå som logo. Brukes av apotek |
| Hvitt kors på grønt | Bare på et førstehjelpsskrin, aldri som logo |

**Pluss-tegn** (som på `HIRE`) er hvitt eller mørkt på nøytral flis. Aldri rødt på hvitt, hvitt på rødt eller alene på klær og bygg.

## 7. HUD og menyer

| Felt | Plass | Innhold |
|---|---|---|
| Penger | Oppe til venstre | Æraens ikon og tall |
| Æra | Oppe i midten | Nummer, navn, fremdrift |
| `MAP` og meny | Oppe til høyre | Minst 44×44 |
| Mål | Rad to | Ett mål, tall og linje |
| `TRUST` | Rad to | Fem stjerner |

- **Skrift:** Rubik 700 og 800, som i Molten Mill. Lisensen er SIL OFL. Lisenstekst følger med skriften når den legges i spillet [2].
- **Innstillinger:** `Text size`, `High contrast`, `Reduce motion`, `Sound`, `Music`, `Vibration`.
- Kart, skole og `Discoveries` bruker samme mørke panel. Vanlig tekst der er minst 16.

## 8. Animasjon

| Hendelse | Bevegelse | Tid |
|---|---|---|
| Gå | Lite hopp, armer svinger | 6 bilder |
| Vente | Skifter vekt, ser seg rundt | Tilfeldig start |
| Ta opp vare | Hopper i bue til stabelen | 0,15 s per vare |
| Betale | Mynter flyr inn, paden fylles | Ca. 1,5 s |
| Kjøpt | Ny ting spretter opp én gang | 0,35 s |
| Frisk | Retter ryggen, vinker, mynt og boble | 0,8 s |
| Bestått kurs | Nytt merke, konfetti | 1 s |
| Flaskehals | Rolig puls | 1 per 1,6 s |

`Reduce motion` fjerner puls, rist og partikler. Ingenting blinker mer enn tre ganger i sekundet.

## 9. Lyd

Lyden lages med Web Audio, uten lydfiler, som i Molten Mill (r16).

| Æra | Grunnlyd | Klang i musikk | Frisk pasient |
|---|---|---|---|
| 1–3 | Bål, vind, vann, morter | Tre, fløyte, strenger | Dyp strengetone |
| 4–6 | Fontene, måker, penn, tregulv | Lutt, klokke | Liten bjelle |
| 7–9 | Gasslys, damp, metallbrett | Piano, messing | Resepsjonsklokke |
| 10–11 | Lav summing, myke pip | Varm synth | To rene toner |
| 12–15 | Luft, bobler, dyp puls | Glass og kor | Varm akkord |

| Regel | Valg |
|---|---|
| Kjennemelodi | Fire toner som følger spillet, nytt instrument per æra |
| Betaling | Stigende tikk, stopper når paden er full |
| Flaskehals | Én myk tone når den oppstår, aldri gjentatt |
| Mange lyder | Høyst åtte samtidig. Like lyder innen 80 ms slås sammen |
| Vibrasjon | Bare kjøp, kurs og ny æra |
| Unngå | Skrik, gråt, hoste i løkke, flat hjertelinje, ekte alarm |

Lydverdiene er startverdier. Ingen lyd er laget eller prøvd ennå.

## 10. Produksjon

| Per æra | Antall |
|---|---:|
| Gulv, vegg, ute | 1 av hver |
| Yrkesdrakter | Rollene som er åpne, høyst 8 |
| Pasienter | 12 utseender, blandet hud og hår |
| Utstyr | Ca. 12 |
| Varer | Bare de som er i bruk, høyst 8 |

**Ferdig når:**

1. Æraen kjennes igjen på ett sekund uten tekst.
2. Rolle, rang og status kan leses i gråtoner.
3. Ingen skilt, bobler eller ansikter dekker hverandre.
4. Vanlig tekst har minst 4,5:1, vegg og aksent minst 3:1.
5. Bildet er sett på ekte telefon i sollys.
6. Ingen røde kors, blod eller figurer som gjør narr av noen.

**Første jobb:** prøv æra 1 med 60 figurer på en rimelig Android i M0. Prøv samtidig om 50 enheter høye figurer og 50×50 pads er store nok.

## Kilder

1. Royal College of Surgeons of England: https://www.rcseng.ac.uk/library-and-publications/library/blog/frock-coats-to-scrubs
2. SIL, spørsmål og svar om OFL: https://openfontlicense.org/ofl-faq/

Lokale kilder: `docs/01-BESLUTNINGER.md`, `docs/research/06`, `12`, `13` og `16`. Molten Mill: butikkbilder, `src/5_draw.js`, `src/5p_people.js`, `THIRD_PARTY_NOTICES.md`.
