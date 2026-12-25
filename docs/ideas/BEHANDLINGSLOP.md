# Behandlingsløp: hele spillet, fra første bål til romskip

Forslag 25.12.2026. Bygger på eierens valg i [kravene](../research/00-KRAV-FRA-EIEREN.md) og [SPILLPROVE-2.md](SPILLPROVE-2.md). Erstatter «ett stort valg per epoke» i [00-SAMLET.md](00-SAMLET.md). **Ikke bygd og ikke prøvd.** Navn og tall kan endres. Ingenting her er helseråd.

## Kort sagt
- **Du velger hva stedet lager og hvem det behandler**, slik man velger ståltype i Molten Mill. Kan byttes når som helst, gratis.
- **Oppgraderinger låser opp løp.** Ingen valgkort, ingen enten-eller, ingenting går tapt.
- **Alle løp virker alltid.** Hva som lønner seg, avhenger av varer, kø, hender og plass akkurat nå.
- **Fokus kommer av bruk.** Folk snakker om det du er god på, og flere av dem kommer.
- **Alt ligger i en datatabell.** Nye sykdommer, yrker og maskiner er nye rader, ikke ny kode.
- **Spilleren får aldri vite hva som kommer.** Denne fila er for oss som lager spillet.

## 1. Slik virker et løp
**Pasient med et behov → vare → stasjon → stell → betaling.** Mangler et ledd, er det flaskehalsen.

| Bryter | Spørsmål | Eksempel |
|---|---|---|
| **Hva lages** | Hva gjør denne stasjonen? | `Brew`: `Herb tea` / `Honey salve` / `Both` |
| **Hvem gjør hva** | Hva jobber de opplærte med? | `Healer's craft`: `Wounds` / `Bones` / `Teeth` |
| **Hvor går det** | Brukes varen her? | `Use in care` / `Sell`. Fra epoke 6 heter `Sell` `Send out`: varer til andre klinikker |

**Tatt med fra Molten Mill:** kort i menyen og bryter på bakken styrer det samme. Nye valg får `Show me`, prikk og `NEW`. En blandet linje veksler. Er neste ledd fullt, går varen til lager i stedet for å stoppe alt.

**Nytt her:** I stål er lengst kjede ofte best betalt. Her begrenser *pasientene* også, så det dyreste løpet hjelper ikke når ingen trenger det.

- Påbegynt arbeid gjøres ferdig før stasjonen bytter. Går varen tom, brukes det enkleste løpet så lenge.
- `Both` eller `Auto` er trygt, men taper litt tid på hvert bytte.
- **Ingen sendes bort.** Den som trenger noe du ikke gjør nå, får `First help`: enkel hjelp og lav betaling.
- En bryter har høyst tre løp pluss `Both`/`Auto`, og vises først når det finnes to. Høyst seks kort er åpne. Eldre kort foldes sammen under `Earlier care`, og arbeidet fortsetter.
- `NEW ERA` krever penger og et antall hjulpne pasienter **av hvilket som helst slag**. Aldri et bestemt løp.
- Varer kan selges. Pasienter, organer og blod kan aldri selges.

## 2. Ingenting som kommer, vises
- **Grensen:** Det du kan kjøpe eller bruke nå, vises med navn. Alt annet finnes ikke i bildet.
- Ingen låste ikoner, omriss, spørsmålstegn, `3 of 7`, antall epoker, «kommer snart» eller tomme rader i menyen.
- `NEW ERA`-ruta sier bare `NEW ERA` og prisen. Navn og årstall kommer etterpå.
- Pasienter får ikke eget behovsikon før løpet finnes. Før det er de bare uvel og får `First help`.
- Kartet er tåke der du ikke har vært. Oppnåelser, varsler, hjelpetekst og butikkbilder følger samme regel.
- **I koden:** bare én funksjon, `known(state)`, gir data til skjermen. En test sjekker hvert steg: finnes navnet på noe uåpnet i skjermteksten, feiler den.

## 3. Epokene
**Lønn** er per pasient, der `1` er en vanlig pasient i samme epoke. «Mange» betyr lav lønn, men høyt antall. Løp med samme bryternavn velges mot hverandre. Varer kan også få bryteren `Use in care` / `Sell`, bortsett fra blod og organer. Årstall er fra atlaset, og de eldste er omtrentlige. Epokegrensene er justert litt fra 00-SAMLET så årstallene går fremover. Noen få ting kommer litt senere i spillet enn i virkeligheten.

### Fra bål til havneby
| Epoke | Bryter: løp | Låses opp av | Varer → stasjon | Hvem kommer | Arbeid og flaskehals | Lønn |
|---|---|---|---|---|---|---|
| **1 `First Fire`** før 3000 f.Kr. | `Brew`: `Herb tea` | Fra start | Urter, vann → bål | Mage, feber | Korte turer. Urter går tomt | 1, mange |
| 1 | `Brew`: `Honey salve` | `Bee Tree` | Honning, urter → bål | Sår | Lang gåtur, tregere koking. Honning | 2,3 |
| 1 | `Healer's craft`: `Wounds` | `Train Healer` | Salve → matte | Sår, kutt | Hender ved matta. Bruker opp salven | 2,3 |
| 1 | `Healer's craft`: `Bones` | `Splint Bench` | Tre, snor → benk | Brudd | Få varer, men matta er opptatt lenge | 3 |
| 1 | `Healer's craft`: `Teeth` | `Stone Drill` | Flint, bivoks → stein | Tannverk | Healeren står og borer. Hender | 2 |
| 1 | `Night watch`: `Birth` / `Rest` | `Long Hut` | Varmt vann / suppe → hytte | Fødende / gamle og slitne | Fødsel binder én hjelper. Hvile fyller sengene | 3 / 1 |
| **2 `First Towns`** 3000 f.Kr.–499 | `Tablet house`: `Rolled pills` / `Fresh brews` | `Clay Recipes`, `Pill Board` | Urter, deig / urter, vann → bord | Smerter / feber | Piller lagres til rush. Brygg må brukes straks | 1,5 / 1 |
| 2 | `Treatment room`: `Birth care` | `Birthing Stool` | Lin, rent vann → stol | Fødende | Kommer når de kommer. Lin | 3 |
| 2 | `Treatment room`: `Eye care` | `Fine Needle` | Salve, lin → lys plass | Uklart syn | Presist arbeid. Bare opplærte hender | 3 |
| 2 | `Water`: `Bath house` / `House jars` | `Stone Drain` | Vann, såpe → bad / krukker → hjem | Mange på én gang / naboer | Avløp blir trangt / bærere er borte lenge | 1, mange |
| 2 | `Yard`: `Soldiers` / `Oxen` | `Yard Gate` | Lin, tre → gård | Sårede i puljer / arbeidsdyr | Alt på én gang / stort dyr tar to plasser | 2 / 2,5 |
| **3 `Healing Houses`** 500–1299 | `Drug shop`: `Weighed powders` / `Clear waters` | `Brass Scales`, `Still` | Krydder, urter / vann, brensel → butikk | Faste kunder / mange plager | Veiing tar tid / ilden må mates | 2 / 1,5 |
| 3 | `Wards`: `Long beds` / `Quiet court` | `Courtyard` | Mat, rent tøy / musikk, te → sal | Svært syke / urolige sinn | Senger er fulle / trenger tid og ro | 2,5 / 2 |
| 3 | `Tool bench`: `Stitching` | `Gut Thread` | Tråd, lin → bord | Dype sår | Redskap må vaskes mellom hver | 3 |
| 3 | `Tool bench`: `Hollow needle` / `Silver fillings` | `Glass Tube`, `Silver Paste` | Nål, lin / sølvmasse → bord | Uklart syn / hull i tenner | Få mestere / massen må brukes fersk | 3 / 2 |
| 3 | `Rounds`: `Teach` / `Caravan` | `Book Room`, `Pack Camels` | Bøker / telt, medisin → vei | Elever med pasienter / landsbyer | Saktere nå, folk lærer fortere / lang tur | 1 / 2 |
| **4 `Plague Port`** 1300–1499 | `Harbour`: `Waiting quay` | `Yellow Flags` | Mat, vann → kai | Friske reisende som må vente | Plass. Holder køen inne kort | 1, mange |
| 4 | `Harbour`: `Island beds` | `Row Boats` | Lin, mat → øy | Smittede | Båter. Uten retur av lin stopper det | 3 |
| 4 | `Quiet care`: `Water music` / `Family homes` | `Fountain Hall`, `Host Families` | Lyd, duft → sal / matkurv → hjem | Urolige sinn | Få plasser / mange adresser | 2 / 1,5 |
| 4 | `Workshop`: `Reading glasses` | `Lens Bench` | Glass, horn → benk | Eldre håndverkere | Sliping. Fin salgsvare | 2 |
| 4 | `Carts`: `Bring in` / `Bring food` | `Horse Cart` | Hest, båre / brød → vei | Sårede / stengte hus | Fyller mattene / kjerra er borte | 2,5 / 1 |

| Epoke | Eldre løp blir bedre | Ekte ting og yrker fra atlaset | Feilgrep som rettes |
|---|---|---|---|
| 1 | – | `cooking_fire`, `chewed_herbs`, `bone_setter`, `stone_tooth_drill`, `beeswax_filling`, `borneo_amputation` | Skittent vann: drikkevann hentes for seg (`first_wells`, oppdiktet scene) |
| 2 | `Honey salve` → `Linen dressing`. `Bones` → `Wooden toe` | `peseshet`, `birthing_chair`, `cataract_couching`, `clay_prescriptions`, `first_pills`, `kahun_vet_papyrus`, `army_infirmary` | `tooth_worm`: det var ingen orm. `roman_baths_parasites`: badevannet må skiftes |
| 3 | `Herb tea` → `Measured dose`. `Rest` → `House of rest` | `bimaristan`, `first_drugstore`, `dose_math`, `al_zahrawi_tools`, `silver_paste`, `camel_hospital`, `house_for_the_dying` | `powdered_mummy` og `metal_medicines` ut av hylla |
| 4 | `House jars` → `Door baskets`. `Weighed powders` → `Town pharmacy` | `quarantine`, `quarantine_island`, `black_death`, `geel`, `edirne_music_hospital`, `reading_glasses`, `horse_cart_ambulance` | `miasma_theory`: lukten var ikke årsaken. Forfølgelse av syndebukker er bare et stille historiekort |

### Fra åpne bøker til mirakelmedisin
| Epoke | Bryter: løp | Låses opp av | Varer → stasjon | Hvem kommer | Arbeid og flaskehals | Lønn |
|---|---|---|---|---|---|---|
| **5 `Open Books`** 1500–1799 | `Theatre`: `Tied vessels` / `Lens lifting` | `Silk Ligature`, `Daylight Chair` | Tråd, lin / fine redskaper → bord | Store skader / grå stær | Stell etterpå fyller senger / dagslys og mesterhender | 4 / 3 |
| 5 | `Tooth chair`: `Fillings` / `Straightening` | `Bow Drill`, `Gold Band` | Metallfolie / bånd → stol | Tannverk / skjeve tenner | Raske, én stol / kommer tilbake flere ganger | 1,5 / 3 |
| 5 | `Shield table`: `Arm to arm`, senere `Cowpox shield` | `Village Practice`, `Milkmaid's Clue` | Lansett, venteplass → bord | Friske familier | Trenger tillit og hvileplass. Færre syke etterpå | 1, mange |
| 5 | `Rounds`: `Ship crates` / `Jail round` / `Home boxes` | `Citrus Crate`, `Jail Room`, `Medicine Box` | Sitrus / såpe, rene klær / piller → vei | Sjøfolk / innsatte / familier | Sitrus kommer i laster / fast rute / betaling neste gang | 1,5 / 2 / 1 |
| 5 | `House of care`: `Trained midwives` / `Quiet house` / `Animal school` | `Midwife Exam`, `Garden Home`, `Stable School` | Lin / hage og ro / fôr → hus | Fødende / sårbare sinn / husdyr | Utdanning / plasser / plass til store dyr | 3 / 2 / 2 |
| **6 `Ether & Soap`** 1800–1879 | `Theatre`: `Sleep surgery` / `Painless teeth` | `Sleep Mask`, `Foot Drill` | Eter, rent tøy → sal / stol | Vanskelige operasjoner / vonde tenner | Rent tøy og oppvåkning / kort og jevnt | 4 / 2 |
| 6 | `Bone room`: `Plaster` / `Movement` | `Plaster Bench`, `Exercise Hall` | Gips, gas / matter → rom | Brudd / stive ledd | Tørketid / lærere | 2 / 1,5 |
| 6 | `Water works`: `Street taps` / `Clean instruments` | `Sand Filter`, `Wash Basins` | Sand, vann / såpe, damp → verk | Hele gater / egne saler | Graving / kapasitet deles med operasjoner | 1, mange / + færre sår |
| 6 | `Medicine works`: `Pressed tablets` / `Salt water bottles` | `Pill Press`, `Glass Works` | Bark, pulver / salt, glass → presse | Malaria / uttørkede | Bark kommer sjelden / glass er tungt | 1,5 / 2 |
| 6 | `Nurse school`: `Ward nurses` / `Home rounds` / `Dots & lenses` | `Lamp School`, `Eye Chart` | Uniform, veske, glass → skole | Innlagte / hjemme / dårlig syn eller blinde | Halve staben er i timen | 2 / 1,5 / 2 |
| **7 `Germ Lab`** 1880–1914 | `Lab`: `Find the germ` / `Make serum` | `Gel Plate`, `Serum Stable` | Prøver, skåler / hester, flasker → lab | Ukjent feber / difteri | Dyrking tar tid / serum må holdes kaldt | 1,5 / 3 |
| 7 | `Picture room`: `Bones` / `Chest` / `Heart trace` | `Glowing Tube`, `Heart Machine` | Plater, strøm → mørkerom | Skader / hoste / hjerte | Fremkalling er trang. Riktig svar gir raskere stell | 2 / 2 / 3 |
| 7 | `Small ones`: `Warm cots` / `School visits` | `Warm Cot`, `School Bag` | Varme, melk / såpe, kam → rom, skole | For tidlig fødte / skolebarn | Vakt hele døgnet / nurse er ute | 4 / 1, mange |
| 7 | `Talking room`: `Talk` / `Hearing` | `Two Chairs`, `Carbon Ear` | Tid / batteri → stille rom | Tunge tanker / tunghørte | Én time er én time / tilpasning | 2 / 2 |
| 7 | `Road`: `Motor ambulance` / `Herd care` | `Motor Van`, `Herd Papers` | Drivstoff / serum → garasje | Ulykker / kveg | Fyller mottaket / lange turer | 3 / 2 |
| **8 `Miracle Drugs`** 1915–1945 | `Culture hall`: `Mould tanks` | `Kitchen Trays` → `Deep Tank` | Mugg, sukker, luft → tank | Mange infeksjoner | Alt må gjennom samme tank | 1,5, mange |
| 8 | `Culture hall`: `Matched drops` | `River Samples` | Vannprøver, prøve fra pasienten → små flasker | Gjenstridige sår | Én flaske per pasient. Trenger laboratoriet | 3 |
| 8 | `Cold room`: `Blood` / `Insulin` | `Blood Fridge`, `Sugar Hormone` | Givere, is / råstoff fra kjøttverk → kjøl | Operasjoner / diabetes | Går ut på dato / samme folk kommer trofast tilbake | 3 / 1,5 |
| 8 | `Long ward`: `Breathing tanks` / `Up again` | `Iron Tank`, `Walking Bars` | Strøm / krykker, trening → sal | Polio / eldre og skadde | Maskiner er opptatt lenge / tid. Folk får reise hjem | 4 / 2 |
| 8 | `Rounds`: `School teeth` / `Bush plane` | `School Chair`, `Radio & Plane` | Fyllinger / drivstoff → skole, flystripe | Barn / øde gårder | Mange små stoler / ett fly | 1, mange / 4 |

| Epoke | Eldre løp blir bedre | Ekte ting og yrker fra atlaset | Feilgrep som rettes |
|---|---|---|---|
| 5 | `Stitching` → `Tied vessels`. `Soldiers` → `Flying cart` | `vesalius_fabrica`, `ligature`, `fauchard_drill`, `variolation`, `smallpox_vaccine`, `scurvy_trial`, `prison_health_act`, `midwives_sweden`, `toyama_peddler`, `vet_school`, `york_retreat` | `smoke_enema`, `lamb_transfusion`, `straitjacket` |
| 6 | `Birth care` → `Clean hands`. `Bath house` → `Laundry`. `Lens lifting` → `Eye mirror` | `ether_day`, `antisepsis`, `semmelweis`, `cholera_map`, `slow_sand_filter`, `saline_drip`, `nursing_school_wave`, `district_nurse`, `raised_dot_writing`, `eye_mirror` | `soothing_syrup` ut av hylla. `asylum_boom`: store hus ble for fulle |
| 7 | `Bones` → bilde først. `Street taps` → `Treated water`. `Ship crates` → `Better meals` | `xray_tube`, `agar_plate`, `diphtheria_antitoxin`, `baby_incubator`, `school_nurse`, `ecg_machine`, `electric_hearing_aid`, `rabies_vaccine`, `takaki_beriberi`, `rinderpest`, `blood_types` | `tuberculin_flop`: kuren ble en nyttig prøve. `heroin_cough` |
| 8 | `Movement` → `Daily skills`. `Cowpox shield` → flere vaksiner. `Dots & lenses` → `Guide dogs` | `insulin`, `penicillin`, `deep_tank`, `phage_therapy`, `blood_bank`, `iron_lung`, `geriatric_ward`, `school_dental_nurse`, `flying_doctor`, `guide_dog`, `iodised_salt` | `shoe_xray`, `sulfa_elixir`: alt må prøves først. `lobotomy` er bare et historiekort |

### Fra én verden til dagens sykehus
| Epoke | Bryter: løp | Låses opp av | Varer → stasjon | Hvem kommer | Arbeid og flaskehals | Lønn |
|---|---|---|---|---|---|---|
| **9 `One World`** 1946–1969 | `Shield teams`: `Sugar drops` / `Ring teams` | `Drop Bottles`, `Forked Needle` | Vaksine, is → biler | Alle barn / smittede og naboene | Mange adresser / må finne første syke raskt | 1, mange / 3 |
| 9 | `Breathing ward`: `Hands` / `Machines` | `Air Bag`, `Air Machine` | Frivillige / strøm → sal | Svært syke | Du klemmer selv, mange hender / dyrt og få | 3 / 4 |
| 9 | `Heart & joints`: `Heartbeat box` / `New hips` | `Small Battery`, `Smooth Joint` | Deler, sterilt utstyr → sal | Trege hjerter / eldre som ikke kan gå | Batteribytte senere / opptrening må ha plass | 4 / 3 |
| 9 | `Simple care`: `Salt & sugar` / `Light feet` | `Mixing Table`, `Rubber Foot` | Salt, sukker, vann / gummi, tre → bord | Uttørkede barn / folk som mangler et bein | Vann og poser / tilpasning på én dag | 0,7, svært mange / 2 |
| 9 | `Time to talk`: `Night phone` / `Last days` | `Phone Desk`, `Garden Rooms` | Vakter / ro, lindring → rom | Mennesker i krise / døende og familier | Nattvakter / rommet er ditt så lenge du trenger | 1 / 2 |
| **10 `The Map Inside`** 1970–1995 | `Scanner hall`: `Slices` / `Soft parts` / `Little ones` | `Ring Scanner`, `Magnet`, `Sound Picture` | Strøm, kjøling → hall | Skader / nerver og ledd / gravide | Kø foran maskinen / treg / rask | 3 / 4 / 1,5 |
| 10 | `Theatre`: `Small holes` / `Open` | `Camera Tube` | Kamera, sterilt utstyr → sal | Planlagte / det vanskeligste | Tregere inngrep, tomme senger / omvendt | 3 / 5 |
| 10 | `Senses`: `Eye line` / `Inner ear` | `Two Tables`, `Ear Implant` | Linser / implantat → senter | Svært mange med grå stær / døve som ønsker det | Rytme mellom to bord / mye øving etterpå | 1,5, mange / 4 |
| 10 | `Open doors`: `Town rooms` / `Street van` | `Shared House`, `Night Van` | Hjem, følge / rent utstyr, mat → by | Psykisk syke / folk med rusproblemer | Boliger må finnes først / tillit før behandling | 2 / 1,5 |
| 10 | `Cold chain`: `Village fridge` / `Skin to skin` | `Ice Box`, `Warm Wrap` | Vaksiner, is / tid, sjal → landsby, barsel | Barn langt unna / små nyfødte | Isen tiner / nesten ingen varer, men mye plass | 1, mange / 2 |
| **11 `Code & Signals`** 1996–2029 | `Printer lab`: `One for all` / `One for one` | `Message Vaccine`, `Gene Reader` | Kode, frysevarer → skriver | Hele byen / én sjelden pasient | Utdeling / måneder med arbeid for ett navn | 1, mange / 8 |
| 11 | `Robot room`: `Steady arms` / `Clot team` | `Robot Arms`, `Fast Door` | Sterile armer / fine tråder → sal | Planlagte / slag | Lang klargjøring / teamet må stå klart | 4 / 5 |
| 11 | `At home`: `Home ward` / `Bench talks` | `Sensor Patch`, `Park Bench` | Sensorer, droner / opplærte bestemødre → by | Kronisk syke / ensomme og nedstemte | Dekning og batteri / tid | 1,5 / 1, mange |
| 11 | `Village`: `Memory village` / `Equal care` | `Small Shops`, `Same Standard` | Hverdagsliv / vanlig utstyr → eget nabolag, fengsel | Demens / innsatte | Faste ansikter / sluser tar tid | 2,5 / 2 |
| 11 | `Early watch`: `Water samples` / `Barn & forest` | `Drain Sensor`, `Animal Map` | Prøver → delt lab | Ingen ennå / dyr | Betaler lite nå. Demper neste bølge | 0,5 / 2 |

| Epoke | Eldre løp blir bedre | Ekte ting og yrker fra atlaset | Feilgrep som rettes |
|---|---|---|---|
| 9 | `Breathing tanks` → `Machines`. `Fillings` → `Quiet drill`. `Lens lifting` → `New lens`. `Quiet house` → medisin og samtale | `polio_vaccine`, `ring_vaccination`, `hand_pump`, `pacemaker`, `hip_joint`, `oral_rehydration`, `jaipur_foot`, `hospice`, `crisis_line`, `paramedic`, `newborn_score` | `antibiotic_overuse`: `Mould tanks` får `Right drug first`. `thalidomide` nøkternt |
| 10 | `Sugar drops` → `Cold chain`. `Heartbeat box` → `Open vessels`. `Motor ambulance` → `Hospital train` | `ct_scanner`, `mri_scanner`, `keyhole_surgery`, `cochlear_implant`, `assembly_line_eye_hospital`, `kangaroo_care`, `cold_chain`, `harm_reduction`, `lifeline_express`, `smallpox_eradicated`, `independent_living` | `deinstitutionalisation`: hjem først, så stenge. `contaminated_factor`: `Blood` får bedre prøver |
| 11 | `Bush plane` → `Drones`. `Straightening` → `Printed teeth`. `Matched drops` kommer til nytte igjen | `mrna_vaccine`, `surgical_robot`, `clot_retrieval`, `friendship_bench`, `dementia_village`, `mandela_rules`, `blood_drones`, `wastewater_watch`, `one_health`, `hiv_combination`, `covid19` | `mmr_fraud`, `opioid_crisis`. `ransomware`: ha en plan på papir |

### Fremtiden, alt er fiksjon
| Epoke | Bryter: løp | Låses opp av | Varer → stasjon | Hvem kommer | Arbeid og flaskehals | Lønn |
|---|---|---|---|---|---|---|
| **12 `Grown & Mended`** 2030–2119 | `Glass garden`: `Organs` / `Teeth` / `Limbs` | `Seed Cells`, `Tooth Seeds`, `Regrow Bath` | Egne celler, næring → drivhus | Trette organer / tannløse / skadde | Vokser i sitt eget tempo. Bedplass | 6 / 2 / 5 |
| 12 | `Small helpers`: `Clean vessels` / `Repair` | `Charging Dock` | Svermer, strøm → dokk | Mange, før de blir syke / vanskelige skader | Lading. Svermen pynter hvis den kjeder seg | 1, mange / 4 |
| 12 | `Long life`: `Renewal` / `Memory care` | `Renewal Pod`, `Memory Rooms` | Energi / kjente lyder, lukter → rom | Slitte kropper / glemsomme | Kapselen er opptatt lenge / faste folk | 5 / 2 |
| 12 | `First breath`: `Growing nest` / `Dream room` | `Warm Nest`, `Dream Guide` | Varme, næring / veileder → stille fløy | De aller minste / mareritt | Kan aldri skyndes / én veileder per drøm | 5 / 2 |
| **13 `One Roof`** 2120–2199 | `Great hall`: `Shared table` / `Listening` | `Long Table`, `Good Chairs` | Mat, folk / tid → hall | Ensomme | Tar hele kvelden / alle har mye å si | 1, mange / 2 |
| 13 | `Living walls`: `Good microbes` / `Cool rooms` | `Moss Walls`, `Shade Towers` | Mikrober / kjøling → bygget | Hele byen / hetesyke | Må stelles, demper køer andre steder | 0,5 / 2 |
| 13 | `Care streets`: `Fresh start` / `Animal wing` / `Old ways` | `Open Gate`, `Barn Wing`, `Fire Class` | Kurs / fôr / urter, honning, lin → gate | Løslatte / dyr / elever | Plass i bygget. `Old ways` bruker varer fra epoke 1 | 2 / 2 / 1 |
| 13 | `Any-body ward`: `Quick doors` / `Hard cases` | `Light Paths` | Alt fra egne fløyer → sal | Alle slags / de mest sammensatte | Går bare så fort som din tregeste fløy | 1, mange / 6 |
| **14 `Star Port`** 2200–2299 | `Bay climate`: `Warm` / `Cold` / `Garden` | `Climate Cards`, `Frost Shelf`, `Pollen Lamp` | Damp / metan / lys, luft → klimarom | `Karrok` / `Issil` / `Mirrimi` | Omstilling mellom klima. `Karrok` varmer naborom, `Issil` må ha varer før de tiner, tolv små `Mirrimi` må alle svare | 4 / 4 / 5 |
| 14 | `Translator`: `Ask` / `Watch` | `Many-Voice Horn`, `Quiet Lamp` | Lydkort / tid → mottak | De som prater / de som lyser eller er stille | Feil svar gir ny runde / treg, men trygg | 3 / 3 |
| 14 | `Ring`: `Waiting ring` / `Sky clinic` | `Docking Ring`, `Orbit Lift` | Luft, mat → ring | Skip på vent / romarbeidere | Kaiplass / heis | 1, mange / 3 |
| 14 | `Star kitchen`: `Light meals` / `Stone meals` | `Glow Stove` | Lys / varm stein → kjøkken | Gjester på bedringens vei | Halve behandlingen er mat. Bæring | 1,5 |
| **15 `The Living Ship`** 2300 → | `Course`: `Many small worlds` / `One sick world` | `First Sail` | Drivstoff, mat, medisin → skrog | Mange korte besøk / en hel klode | Lasterom / tid og prøver | 2 / 10 |
| 15 | `Decks`: `Remedies` / `Hands` / `Homes` | `Deck Seeds` | Fra skipshagen → dekk | Det verdenen trenger | Skroget har begrenset plass. Kan stokkes om i havn | 3 |
| 15 | `Landing`: `Heal` / `Teach` | `Shore Boat`, `Gift Fire` | Medisin / bok, frø, glo → ny leir | Pasienter / nye healere | Kø / du er borte, men de klarer seg selv etterpå | 3 / 1 |

| Epoke | Eldre løp blir bedre | Hentet fra atlasets fiksjon | Feilgrep som rettes |
|---|---|---|---|
| 12 | `Theatre` → `Auto surgeon`. `Matched drops` → ferdige på minutter. `Light feet` → føler berøring | `organ_garden`, `tooth_garden`, `micro_medics`, `renewal_pod`, `growing_nest`, `dream_theatre`, `memory_guard`, `forever_workshop` | `swarm_drift`, `ai_companion_trap` |
| 13 | Alle eldre stasjoner får plass i ett bygg. `Birth` / `Rest` fra epoke 1 er fortsatt i bruk | `city_of_all_care`, `garden_of_company`, `city_microbiome`, `heat_refuge`, `fair_queue`, `empty_ward`, `old_ways_school` | `the_quiet_day`: strømmen går, og `Old ways` bærer byen |
| 14 | `Waiting quay` → `Waiting ring`. `Water music` → `Listening room` | `climate_bay`, `quarantine_ring`, `split_vote`, `inner_weather`, `second_arch`, `alien_guest_teacher`, `xeno_canteen` | `climate_mixup`, `borrowed_cure`: spør før du behandler |
| 15 | `Herb tea` dyrkes om bord. De mest brukte fløyene er blitt skipets største dekk | `living_ship_heart`, `greenhouse_healer`, `sick_planet`, `light_lag`, `slow_medicine`, `long_wait`, `firstlight_healer` | `golden_door`: ingen skal kjøpe seg foran i køen |

**Er alt med?** Tenner: 1, 3, 5, 6, 8, 9, 11, 12. Øyne og ører: 2–10. Fødsel og barn: 1, 2, 5–10, 12. Sinn: 3–5, 7, 9–13. Eldre, lindring og opptrening: 1, 3, 6, 8, 9, 11–13. Forebygging: 2, 4–13. Kirurgi: 1–3, 5, 6, 9–12. Medisin: 1–9, 11, 15. Prøver og bilder: 7, 8, 10, 11. Fengsel: 5, 11, 13. Dyr: 2, 5, 7, 11, 13. Rus: 10. Ambulanse, hjem og øde steder: 2–11, 14, 15.

## 4. Fokus kommer av seg selv
1. **Folk snakker (`word`).** Hver behandlede pasient gjør det litt vanligere at noen med samme behov kommer. Bytter du løp, følger køen etter på noen minutter.
2. **Øvelse (`practice`).** Folk blir opptil 25 % raskere i det de gjør mye. Det går aldri tapt.
3. **Mester-ruta.** Et mye brukt løp får en ekstra oppgradering med eget utseende. Ruta dukker bare opp, uten forvarsel.
4. **Plassen.** Stasjoner du bruker, vokser. De andre blir små, men virker.

**Regnet, ikke målt i spill:** Fire like vanlige behov, der du klarer 100 % av ett og 20–40 % av de andre. Da vokser det ene fra 25 til 40 % av køen. Det merkes, men ingen gruppe forsvinner.

| | Spiller A: `Birth`, `House jars`, mye `Use in care` | Spiller B: `Teeth`, `Eye care`, mye `Sell` |
|---|---|---|
| Epoke 1–2 | Hytta er størst. Gravide og naboer på stien. Mangler lin | Borestein og bod er størst. Håndverkere og kjøpere. Mangler opplærte hender |
| Epoke 5–6 | `Trained midwives`, `Home rounds`. Folk er ute i byen | `Tooth chair`, `Theatre`. Én lang kø inn, blanke redskaper |
| Epoke 9–11 | `Salt & sugar`, `Skin to skin`, `Home ward`. Mange, lav lønn. Trangt på veiene | `New hips`, `Eye line`, `Steady arms`. Færre, høy lønn. Trangt på sterilt utstyr |
| Romskipet | Bredt, mange små dører og båter | Høyt, lyst verksted under glass |
| Bytter i epoke 9 | Slår på `New hips`: virker med en gang, og køen endrer seg gradvis | Slår på `Salt & sugar` når en kolerabølge kommer |

Ingen av dem har valgt en vei på et kort. Begge kan åpne alt.

## 5. Hvorfor ingen innstilling alltid er best
Et løp er aldri raskere enn sitt trangeste ledd: **varer, stasjon, hender, senger eller pasienter**. Oppgraderinger, kø og bølger flytter det leddet. Regneeksempel for `Brew`, mynter per minutt med løpstallene i del 6:

| Situasjon | `Herb tea` | `Honey salve` | `Both` |
|---|---:|---:|---:|
| Alene, honningen er langt unna | **61** | 44 | 59 |
| Birøkter ansatt, stasjonen er liten | 74 | **128** | 113 |
| Stor stasjon og mange hjelpere | 107 | 170 | **211** |
| Feberbølge | **148** | 97 | 121 |

Dette er en enkel regnemodell med oppdiktede situasjoner. Den regner også med `First help` (8 s, 3 mynter), og salg i boden i de tre siste. Den viser at reglene *kan* gi skifte, ikke at spillet er balansert. **Krav når det bygges:** mål tre stadier per bryter. Hvert løp skal vinne minst én situasjon, og det svakeste skal gi minst halvparten av det beste.

## 6. Datatabellen
Seks små lister holder: `goods`, `needs`, `stations`, `routes`, `switches`, `upgrades`. Tider er i sekunder, `hands` er arbeid per pasient, `walk` er ekstra gange til hjelperen er ansatt. `versions` gir bedre utgave i en senere epoke uten ny bryter.
```json
{
 "goods":    { "herb": {"name":"Herbs","from":"herb_patch"}, "honey": {"name":"Honey","from":"bee_tree","helper":"beekeeper"} },
 "needs":    { "belly": {"icon":"belly","base":0.5}, "wound": {"icon":"wound","base":0.5} },
 "stations": { "fire": {"name":"Fire","epoch":1,"queue":4,"changeover":2} },
 "routes": {
  "tea":   {"name":"Herb tea","family":"medicine","station":"fire","needs":["belly"],"uses":{"herb":1},"make":4,"hands":7,"walk":0,"pay":6,"sell":2,"line":"Quick and warm, for bellies and fever."},
  "salve": {"name":"Honey salve","family":"wounds","station":"fire","needs":["wound"],"uses":{"herb":1,"honey":1},"make":9,"hands":11,"walk":11,"pay":14,"sell":7,"line":"Slow to make, for wounds. Needs honey.",
            "versions":[{"epoch":2,"name":"Linen dressing","uses":{"linen":1,"honey":1},"pay":20,"atlas":"honey_dressing"}]}
 },
 "switches": {
  "brew":  {"title":"Brew","at":"fire","kind":"make","options":["tea","salve"],"both":true,"default":"tea"},
  "salve_to": {"title":"Salve","at":"stall","kind":"where","options":["care","sell"],"default":"care"}
 },
 "upgrades": {
  "bee_tree": {"name":"Bee Tree","epoch":1,"cost":60,"after":["herb_basket"],"unlocks":["salve"]},
  "stall":    {"name":"Trading Stall","epoch":1,"cost":120,"after":["bee_tree"],"unlocks":["salve_to"]}
 }
}
```
Prisene er eksempler. En sjekk stopper ukjente navn, brytere med én mulighet, årstall før epoken og løp uten varekilde. `atlas` peker på kilden bak kartkortet. Spillnavn kan være oppdiktet, men kortet må si hva som faktisk skjedde.

## 7. Svakheter
- **Rundt 140 løp er mye å tegne og balansere.** De fleste må dele stasjon, bevegelser og kjerne. Epoke 1–2 må føles gode før resten lages.
- **Honning på sår** er først belagt ca. 1600 f.Kr., altså etter epoke 1. Kartkortet må si det.
- **Forenklet historie:** ting fra ulike steder står i samme by. Epoke 12–15 er ideer på papir.
- **Kan bli for mange brytere.** Taket på seks kort er en gjetning og må prøves.
