## Kort sagt

- **La pasientstrømmen følge kapasiteten.** Med fast strøm var køen borte etter 4–6 minutter i simuleringen. Sikt på 90 % belastning: da ble det en synlig kø på 1–2 pasienter, og nesten ingen gikk.
- **Køen står foran feil dør.** I den sene epoken sto køen ved behandling, men det var sengene som manglet. Én seng ga mer enn dobbelt så mye som ett behandlingsrom.
- **Spillet må si hvorfor noe står:** `No bed`, `No medicine`, `No staff`. Ren «prosent i bruk» peker på feil rom.
- **Triage endrer hvem som venter, ikke hvor mange du rekker.** Ventetiden for de mest syke falt fra 51 til 6 sekunder, med samme antall behandlede.
- **Kapasitet over 85–90 % gir hopp i ventetid.** Det gjelder både i teorien og for ekte senger [1].
- **Selg første hjelper billig og tidlig.** Ved pris 25 kom den etter ca. 1 minutt. Som femte kjøp til 120 kom den etter 8,7.
- **Spilleren står ledig rundt halve tiden** etter tidlig fase. Spillet trenger små jobber: bære, vaske seng, hjelpe til.
- **Ingen dør i køen.** De går hjem, og omdømmet faller litt.

**Lesemåte:** **L** i kildelisten = lest direkte. **S** = bare søkesammendrag. Spilltall er forslag. Simuleringstall er egne målinger fra en enkel modell, ikke fra et ferdig spill.

## 1. Triage i virkeligheten

| Når | Hva | Mekanikk | Kilde |
| --- | --- | --- | --- |
| 1790-årene | Larrey tok de hardest skadde først, uansett rang. Vogner hentet sårede. Ordet «triage» finnes ikke i hans egne skrifter | `Sorting Post`: første gang køen kan snus | [2][3] |
| 1994–95 | Manchester: fem farger. Lengste ventetid 0, 10, 60, 120 og 240 minutter | Fem fargemerker over hodet | [4][5] |
| 1998 | ESI (USA): fem nivåer. Først fare, så hvor mange ressurser pasienten trenger | `Fast Track`: enkle pasienter får egen dør | [6] |
| 2003 | Asplin: trengsel har tre deler: inn, gjennom og ut | Tre felt på flytkartet | [7] |

**Forslag:** tre nivåer fram til moderne tid (Edwin Smith-papyrusen i fil 05 gir en tredeling), fem etterpå. Vis form i tillegg til farge, for fargeblinde.

## 2. Køteori som spillet trenger

| Regel | Formel | Bruk |
| --- | --- | --- |
| Little [8] | `L = λ × W` (antall inne = ankomst × tid inne) | Tak på figurer. 40 synlige og 60 s inne gir maks 40 pasienter/min |
| Belastning | `ρ = λ × t / c` (ankomst × tid per pasient / plasser) | Fargen på hver stasjon |
| Kingman [9], én plass | `kø ≈ ρ/(1−ρ) × (ca² + cs²)/2 × t` | Jevnere ankomst gir kortere kø uten flere rom |
| Flyt | `kapasitet = minste av alle c/t` | Bare den minste gir flere behandlede |

**Snittventetid i antall behandlingstider** (tilfeldig ankomst og behandlingstid):

| Belastning | 1 plass | 4 plasser |
| ---: | ---: | ---: |
| 70 % | 2,3 | 0,4 |
| 85 % | 5,7 | 1,2 |
| 95 % | 19,0 | 4,5 |

Fire plasser med felles kø er altså mye bedre enn fire små køer. **La stasjoner av samme type dele kø.**

**Senger:** en kjent simulering fra 1999 fant merkbar risiko over ca. 85 % belegg og jevnlig sengemangel fra 90 % [1]. Det gjaldt et tenkt engelsk sykehus.

**Utskriving:** i en modell fra 2012 falt ventingen på seng fra 77 til 3 timer per døgn når 75 % ble skrevet ut før kl. 12 [10]. Det er en modell, ikke et forsøk. I spillet: `Early Discharge`.

## 3. Hele løypa

| Steg | Hva spilleren ser | Trenger | Vanlig stopp | Oppgradering |
| --- | --- | --- | --- | --- |
| Arrival | Folk kommer inn porten | Omdømme | For få eller en bølge | `Signal Fire`, senere `Ambulance` |
| Reception | Kort stopp ved bord | 1 ansatt | Sjelden | Flere bord, selvinnsjekk |
| Triage | Merke over hodet | Pleier | Bølger | `Sorting Post`, opplæring |
| Waiting | Faste køplasser og benk | Plass | Tålmodighet | Benk, vann, tavle |
| Diagnosis | Lampe, prøve, bilde | Utstyr og kvalifisert ansatt | Fra ca. 1880 | Mikroskop, røntgen, skanner |
| Treatment | Framdriftsring | Rom, ansatt, vare | Tidlig epoke | Bedre metode, flere rom |
| Recovery | Seng med pasient | Ren seng | Sen epoke | Flere senger, kortere opphold |
| Discharge | Frisk figur går ut | 1 ansatt | Sjelden | `Early Discharge` |
| Payment | Mynter på en haug | Spilleren samler | Ingen | Kasserer |

**Innfør ett steg om gangen.** Første epoke har bare ankomst, venting, behandling og betaling. Triage kommer når køen har to typer pasienter. Seng kommer når noen må bli. Hygiene henger på seng og behandling: skitten seng kan ikke brukes.

## 4. Gå, bære og stå på pads

| Handling | Regel | Hvorfor |
| --- | --- | --- |
| Bære varer | Start med 4, som i Molten Mill. Ta og legg automatisk | Kjent grep |
| Behandle selv | Stå ved matta til ringen er full | Spilleren er første healer |
| Hjelpe en stasjon | Stå på `Assist`-feltet: +50 % fart på én plass | Riktig valg gir utslag, feil valg gir ingenting |
| Vaske seng | Bær rent sengetøy til skitten seng | God jobb i sen epoke |
| Pasient | Går selv. Bæres eller trilles bare ved rød | Unngå å slepe alle |
| Betale | Stå på pad. Må gå av og på igjen for neste kjøp | Hindrer feilkjøp (se fil 04) |

**Tallregel for varer:** `leveranse = bæremengde / rundetid`. Den må ligge minst 30 % over forbruket. Ellers blir medisin den skjulte flaskehalsen.

## 5. Tålmodighet og omdømme

| Funn | I spillet | Kilde |
| --- | --- | --- |
| Opptatt tid føles kortere | Benk, ildsted: tålmodighet × 1,5 | [11] |
| Ukjent og urettferdig venting føles lengre | Tavle med plass i køen. Vis fargen når noen går forbi | [11] |
| «Lang ventetid» var vanligste grunn til å gå (79 % i én kanadisk studie) | Pasient går med et tydelig ikon | [12] |
| Andelen som går varierer fra 0,1 til 15 % | Målet i spillet: under 5 % | [13] |

| Merke | Andel | Tålmodighet | Mål før behandling | Lønn |
| --- | ---: | ---: | ---: | ---: |
| Red | 5 % | går aldri | 10 s | ×3 |
| Orange | 12 % | går aldri | 20 s | ×2 |
| Yellow | 33 % | 75 s | 45 s | ×1,4 |
| Green | 35 % | 90 s | 60 s | ×1 |
| Blue | 15 % | 110 s | 90 s | ×0,8 |

Lønnen er ikke testet. **Omdømme** (0–5 stjerner): `ny = gammel × 0,98 + pasientens karakter × 0,02`. Karakter: 5 innen målet, 3 etter målet, 1 hvis pasienten går. Høyt omdømme gir bedre betaling. **Lavt omdømme skal ikke tømme sykehuset**, for da kan spilleren ikke hente seg inn.

## 6. Synlig flaskehals

Hver stasjon viser én av fire tilstander:

| Tilstand | Ikon | Teller som | Pil peker på |
| --- | --- | --- | --- |
| Jobber | Ring | Belastning her | Seg selv |
| Venter på plass videre | Seng | Belastning på **neste** steg | Senger |
| Venter på vare | Flaske | Belastning på **bæring** | Lager |
| Ledig | Ingen | Ledig | Ingen |

`flaskehals = steget med høyest (jobbtid / mulig tid)`, snitt siste 60 s. Bytt pil bare når et nytt steg har ligget minst 5 prosentpoeng høyere i 10 s. Ellers hopper pila.

## 7. Simulering

**Slik:** Python med `simpy`, hendelse for hendelse. Motoren for enkel kø ble sjekket mot fasit: 5,64 mot 5,67 ved 85 %, og 19,65 mot 19,00 ved 95 %. Gangfart (160 og 130) og bæremengde (4) er fra Molten Mill. Skriptene var midlertidige og ligger ikke i repoet.

### Tidlig epoke: `Stone Age`, 12 minutter, 200 kjøringer

Oppsett: én matte, behandling 5 s av spilleren og 9 s av hjelper, urter 240 enheter unna, 5 mynter per pasient, tålmodighet ca. 45 s, 8 køplasser. En bot kjøper pads i fast rekkefølge.

| Variant | Behandlet | Mistet | Kø 6–8 min | Ventetid 6–8 min | Første hjelper |
| --- | ---: | ---: | ---: | ---: | ---: |
| A: første gjetning, ny pasient hvert 8. s, dyr hjelper (50) | 85 | 5 % | 0,1 | 1 s | 105 s |
| C: som D0, men flere pasienter kjøpes først og hjelper er femte kjøp (120) | 93 | 0 % | 0,3 | 3 s | 521 s |
| D0: fast strøm, hvert 10. s | 71 | 0 % | 0,0 | 0 s | 60 s |
| D: strøm følger kapasitet, 80 % | 128 | 0 % | 0,7 | 4 s | 60 s |
| **D: 90 % (anbefalt)** | **147** | **0 %** | **2,4** | **12 s** | **56 s** |
| D: 100 % | 159 | 4 % | 5,4 | 26 s | 53 s |
| D: 110 % | 162 | 11 % | 6,7 | 31 s | 50 s |

**Kjøp ved 90 % (median):**

| Pad | Pris | Tid |
| --- | ---: | ---: |
| `Healer` | 25 | 0:56 |
| `Second Mat` | 45 | 2:40 |
| `Better Herbs` (+3 mynter) | 60 | 3:47 |
| `Herb Runner` | 90 | 4:48 |
| `Healer 2` | 130 | 6:01 |
| `Third Mat` | 170 | 7:58 |
| `Better Herbs 2` | 220 | 9:37 |
| `Training` | 300 | 11:10 |

- **Hull på 104 s** mellom første og andre kjøp. Senk `Second Mat` til ca. 30 (ikke testet).
- **Spilleren var ledig 50 % av tiden** ved 90 %. Dobbel avstand til urtene (480) endret nesten ingenting (147 behandlede, 46 % ledig). Gi heller nye jobber enn lengre vei.
- 100 % passer til korte rush, ikke som hverdag.
- C behandlet flere enn D0, fordi strømmen økte. Rekkefølgen er altså ikke feil i seg selv, men spilleren må gjøre alt selv lenge (61 % av tiden gikk til behandling).

### Sen epoke: moderne sykehus, 30 minutter målt, 60 kjøringer

Oppsett: 20 pasienter/min. 2 resepsjoner og 2 triage (4 s), 2 skannere (8 s, 65 % av pasientene), 4 behandlingsrom (10 s), 5 senger (40 s + 6 s vask, 30 %), 1 utskriving (2 s).

| Variant | Behandlet/min | Gikk | Snitt ventetid | Rød/oransje | Inne samtidig |
| --- | ---: | ---: | ---: | ---: | ---: |
| Start | 17,4 | 8,9 % | 19 s | 6 s | 24 |
| Uten triage | 17,4 | 7,7 % | 48 s | 51 s | 32 |
| +1 resepsjon | 17,3 | 9,8 % | 19 s | 6 s | 24 |
| +1 skanner | 17,4 | 9,0 % | 17 s | 5 s | 23 |
| +1 behandlingsrom | 17,9 | 6,4 % | 16 s | 5 s | 23 |
| **+1 seng** | **18,6** | **3,6 %** | **14 s** | **5 s** | **21** |
| Opphold 40 → 30 s | 18,7 | 3,1 % | 13 s | 5 s | 20 |
| +2 senger | 19,1 | 1,5 % | 11 s | 5 s | 19 |
| +2 senger, +1 skanner, +1 rom | 19,4 | 0,1 % | 4 s | 3 s | 17 |
| Medisinbærer 14 → 40 s per runde | 11,5 | 36,9 % | 28 s | 11 s | 32 |

Usikkerhet: ca. ±0,2 behandlede/min. Tallet er ca. 3 % for lavt, fordi pasienter som er inne ved slutt ikke telles.

- **Beviset for riktig pil:** behandlingsrommene var opptatt 95 % av tiden, men 21 prosentpoeng var ferdige pasienter som ventet på seng. Ekte jobb var ca. 74 %. Sengene lå på 89 %.
- **Samme felle med medisin:** med treg bærer viste rommene 100 % i bruk. To ekstra senger hjalp ikke (11,5/min).
- **Hjelp på feil sted ga ingenting:** `Assist` ved skanner eller resepsjon ga 17,2/min, altså innenfor usikkerheten. Ved behandling ga den 17,7.
- **Bølger:** 12 ekstra pasienter hvert 3. minutt ga 21 % som gikk i startoppsettet, men 2,9 % etter alle oppgraderinger. Godt grunnlag for hendelser.
- **Fullt oppgradert** tålte sykehuset 22 pasienter/min med 0,7 % tap, og 26/min med 6,5 %. Startoppsettet med bølger og uten triage hadde 42 inne i snitt. Det er over målet på 40 synlige i fil 04, så resten må vises som tall.

**Ikke testet:** trengsel mellom figurer, smitte, ansattes kvalifikasjoner, sen epoke med ekte spiller, og om dette er gøy.

## 8. Startregler for prototypen

1. `ankomst = 0,9 × kapasitet`, jevnet ut over 20 s. Aldri under epokens minste strøm, og aldri over `40 / tid inne`.
2. Rush hvert 3.–5. minutt: 110 % i 30 s. Varsles 10 s før.
3. Første hjelper innen 60 s. Nytt kjøp hvert 45.–90. s de første 10 minuttene.
4. Hver epoke starter med ett steg på 85–95 % og resten under 75 %.
5. Etter hvert kjøp skal en ny stasjon bli trangest innen 1–3 kjøp.
6. Opplæring gir 30 % kortere behandling. Er neste steg fullt, hjelper det lite, så vis forventet effekt på paden.
7. Bygg simuleringen som ren kode uten tegning, så samme test kan kjøre i Node.

## Kilder

| Nr. | Kilde | Lest |
| --- | --- | --- |
| 1 | Bagust m.fl. 1999, https://pubmed.ncbi.nlm.nih.gov/10406748/ | L, sammendrag |
| 2 | LITFL om Larrey, https://litfl.com/dominique-jean-larrey/ | L, utdrag |
| 3 | «Evolution of triage systems», https://pubmed.ncbi.nlm.nih.gov/16439754/ | L, sammendrag |
| 4 | Manchester-studie, https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5289484/ | L for 0 og 240 min, S for 1994–95 |
| 5 | Farger og tider, https://casrai.org/guides/manchester-triage-system | S |
| 6 | ESI Handbook, 5. utg., https://emscimprovement.center/documents/2177/Emergency_Severity_Index_Handbook.pdf | L, utdrag |
| 7 | Asplin m.fl. 2003, https://pubmed.ncbi.nlm.nih.gov/12883504/ | L, sammendrag |
| 8 | Little's law, https://en.wikipedia.org/wiki/Little%27s_law | L, utdrag |
| 9 | Kingman's formula, https://en.wikipedia.org/wiki/Kingman%27s_formula | L, utdrag |
| 10 | Utskrivingstid 2012, https://pubmed.ncbi.nlm.nih.gov/20888163/ | L, sammendrag |
| 11 | Maister, https://davidmaister.com/articles/the-psychology-of-waiting-lines/ | L, utdrag |
| 12 | Pasienter som går, Canadian Journal of Emergency Medicine, https://www.cambridge.org/core/product/28C4881BFF198518FFB60CB7A5D15282/core-reader | S, tallet bør sjekkes |
| 13 | Sveitsisk oversikt, https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4075075/ | S |

Lokalt: `molten-mill-idle/src/1_core.js:600-603` (bæremengde og fart), samt fil 04 og 05 i denne mappen.
