# Teknologikjeder som følger historien

## Kort sagt

- **26 kjeder, 155 steg.** 27 av stegene er oppdiktet fremtid. I tillegg ender hver kjede i en av romvesen-maskinene fra `20-romvesener-og-finale.md`.
- **Samme maskin, samme plass.** Et nytt steg bytter ut maskinen i rommet. Spilleren ser hele historien på ett sted i megabygget.
- **Årstallet styrer.** En teknologi vises aldri før året den kunne brukes. Den kan komme senere, aldri tidligere.
- **`DISCOVERY!` er spillets store øyeblikk:** lyset dempes, årshjulet stopper, maskinen bygger seg selv.
- **Første løp:** de elleve kjedene merket «første løp», for eksempel røntgen, narkose, rent utstyr og vaksiner. Resten kommer i oppdateringer.
- **Må rettes i dataene:** to stasjoner åpner i dag før året sitt, se «Avvik i `data/`».

**Status:** Forslag 24.12.2026. Ikke testet i spill. Følger `00-KRAV-FRA-EIEREN.md`.

## Årshjulet

`Year Wheel` er et stort hjul i hallen som viser året. Det går av fremgang, ikke av klokketid, og hopper fra oppdagelse til oppdagelse.

| Regel | Slik virker den |
|---|---|
| 1. To årstall | `yearFound` er når noe ble funnet. `yearUsable` er når det kunne hjelpe pasienter. **Bare `yearUsable` åpner paden** |
| 2. Eksempel | Penicillin: funnet 1928, brukt renset 1942. I 1928 vises bare et kort. Paden kommer i 1942 |
| 3. Æra | Steget ligger i æraen som inneholder året, eller en senere. Aldri en tidligere |
| 4. Rekkefølge | Oppdagelser i samme æra kommer etter årstall |
| 5. Omtrentlig år | Står det et spenn, brukes siste år som port. Teksten sier `around` |
| 6. Forrige steg | Neste steg krever at forrige steg i kjeden er bygget |
| 7. Snikvisning | Før tiden vises bare en tildekket form med `?`. Ikke navn, ikke bruk |
| 8. Butikk | Ingen reklame, gave, kjøp eller hendelse kan åpne noe før året |
| 9. Utprøving | Metoder som bare prøves ut, merkes `Trial` |
| 10. Fremtid | Steg fra 2030 merkes `Future idea`. Årene er spillvalg, ikke spådommer |
| 11. Romvesen | Åpner først etter `First Patient` i fil 20, og bare når kjedens siste jordiske steg er bygget |
| 12. Etter ny start | Årshjulet starter på nytt. Kunnskap kan gi fart, aldri tidligere år |

**Sjekk i kode:** valideringen skal stoppe bygget når `yearUsable` er større enn æraens `to`, når kilde mangler på et historisk steg, eller når to steg i en kjede står i feil rekkefølge. Grensene i `eras.json` overlapper i noen æraer. Et år på grensen hører til den nye æraen.

## Øyeblikket `DISCOVERY!`

| Trinn | Tid | Spilleren ser |
|---|---|---|
| 1. Forvarsel | Mens man spiller | Et laken over noe stort i rommet. Lys lekker ut nederst. En forsker mumler og tegner |
| 2. Hjulet stopper | 1 s | Årshjulet klikker på plass, for eksempel `1895`. Musikken holder pusten |
| 3. Avdukingen | 2 s | Lakenet glir av. Rommet blir mørkt, maskinen er eneste lys. Ett bilde viser hva den gjør, for røntgen en lysende hånd |
| 4. Navnet | 1 s | `DISCOVERY!` og `X-Ray, 1895`. Folk i rommet snur seg og klapper |
| 5. Paden | Spilleren velger | Padsteinen stiger opp av gulvet (utseende: `22-visuell-identitet.md`). Stå på den og betal |
| 6. Bygging | 3 turer | Bær tre kasser fra porten til paden. For hver kasse klikker en del på plass |
| 7. Første pasient | 5 s | Første bruk går sakte og viser hele animasjonen. Så normal fart |

- **Høyst fire sekunder uten styring.** Trykk hopper over. Den kan ses igjen i `Discoveries`.
- **Én om gangen.** Er flere klare, venter de i kø. Minst tre minutter mellom hver (startforslag, ikke testet).
- **Ingen ny valuta.** Paden bruker `coins`, som alle andre.
- **Mangler rett ansatt,** kan maskinen bygges, men står med lampen av og viser `Needs X-Ray Tech`. Da vet spilleren hva som er neste mål.
- **Rolig skjerm:** innstillingen `Reduce flashes` bytter lysglimt med myk toning.
- **Alt gammelt får hedersplass.** Den utbyttede maskinen flyttes til `Museum Hall` i megabygget.
- **Eget uttrykk:** laken, årshjul, mørke og ett varmt lys er kjennetegnet. Ikke konfetti og roterende stråler som i andre spill.
- **To små varianter:** `UPGRADE!` for steg som bare er raskere (kort, uten mørke), og `FIRST CONTACT` for romvesen-steg (lyset kommer fra vinduet).

## Slik virker et steg

| Del | Regel |
|---|---|
| Steg og nivå | **Steg** er ny maskin med nytt utseende. **Nivå 1–5** er fart på maskinen man har |
| Start | Nytt steg starter på nivå 1, men er aldri tregere enn det gamle på sitt siste nivå. Et unntak er ny type undersøkelse, som CT |
| Gevinst | Hvert steg fjerner én synlig ting: en bæretur, en ventetid, en ansatt som må stå der, eller en pasienttype |
| Bygg | Avdelinger er vinger i megabygget. Steg øker aldri gulvplassen, bortsett fra første maskin i kjeden |
| Bevegelse | Minst én del går alltid, én del reagerer på pasienten, og svaret kommer som lys eller bilde |
| Pasienten | Ingen sår, nåler i nærbilde, blod som renner eller skrik |

## Slik leses kjedene

- **Krever** viser rolle og lavest rang, med id-er fra `data/staff.json`. Rang er spillregel, ikke et historisk krav.
- **Raskere** er spillvirkning, ikke et medisinsk løfte.
- **Kilde:** `07` betyr `docs/research/07-…`. `11/63` betyr rad 63 i fil 11. `S1` og videre er nye kilder nederst. (ib) betyr ikke bekreftet.
- År fra `11` er i hovedsak hentet fra Wikipedia og ikke kontrollert mot kilde nummer to.
- Æra-id-ene er de som sto i `data/eras.json` 24.12.2026. En egen romvesen-æra finnes ikke der ennå. Romvesen-stegene har derfor ingen æra-id.

## Kjedene

### `xray` Røntgen og CT

**Bruker:** `xray_room`, `ct_scanner`, `body_scanner`. **Bygges:** første løp.

| År | Steg | Æra | Spilleren ser og det som beveger seg | Raskere | Krever | Kilde |
|---|---|---|---|---|---|---|
| 1895 | `X-Ray Room` | `germ_lab` | Røret gløder grønt. Lyskjegle sveiper over armen, og knokkelbildet kommer sakte fram på platen | Brudd finnes uten å kjenne etter | `tech trained` | 07 |
| 1913 | `Hot-Wire Tube` | `germ_lab` | Glødetråd varmes, målerne stiger jevnt | Kortere og jevnere bilde | `tech trained` | S1 |
| 1971 | `CT Scanner` | `scanner_age` | Ringen snurrer, benken glir inn, snittbilder legger seg i bunke | Ser inni kroppen; treg først | `tech qualified` | 08 |
| 1983 | `Digital Plate` | `scanner_age` | Platen går i leseren, bildet flyr til skjermen | Bæreturen med plate forsvinner | `tech qualified` | S2 |
| 1989–90 | `Spiral CT` | `genome_ai` | Ring og benk går samtidig; lysspiral rundt pasienten | Ett drag i stedet for snitt for snitt | `tech qualified` | S3 |
| 1998 | `Multi-Slice CT` | `genome_ai` | Mange lysbånd samtidig, hjertet bygges i 3D | Hele organer på ett drag | `tech specialist` | S3 |
| 2021 | `Photon-Counting CT` | `genome_ai` | Enkeltprikker av lys telles og blir et skarpt fargebilde | Færre nye bilder | `tech specialist` | S4 |
| 2075+ | `Walk-Through Scan` | `nano_clinic` | Pasienten går gjennom en bue, et lysende kroppskart går ved siden av | Skann mens man går i kø | `tech specialist` | fiksjon |

**Romvesen (fiksjon):** `borrowed_shadow` hos Duskan → `Shadow Stitcher`: skyggebilder viser hvor skyggen løsnet.

### `microscope` Mikroskop

**Bruker:** `microscope`. **Bygges:** første løp.

| År | Steg | Æra | Spilleren ser og det som beveger seg | Raskere | Krever | Kilde |
|---|---|---|---|---|---|---|
| ca. 1620 | `Brass Microscope` | `anatomy_age` | Speilet vippes mot vinduet, rund lyssirkel med korn og fibre | Bare kunnskap, ingen kur | `healer specialist` | 11/24 |
| 1683 | `Tiny Creatures` | `anatomy_age` | Små vesener svømmer i lyssirkelen | Faktakort; sier ikke at de gir sykdom ennå | `healer specialist` | 06 |
| 1882 | `Germ Hunter` | `germ_lab` | Dråpe farges, mikrobene lyser opp én og én | Riktig rom første gang | `healer qualified` | 07 |
| 1931/1933 | `Electron Microscope` | `miracle_drugs` | Høy søyle summer, stråle tegner grått bilde linje for linje | Åpner virusprøver | `tech specialist` | S5 |
| 2000–2006 | `Super-Sharp Microscope` | `genome_ai` | Punkter blinker av og på til bildet blir skarpt | Finner sjeldne plager | `tech specialist` | S6 |
| 2075+ | `Living Cell View` | `nano_clinic` | Spilleren ser en celle som et rom i full størrelse | Prøve og svar i samme rom | `tech specialist` | fiksjon |

**Romvesen (fiksjon):** `extra_one` hos Mirrimi → `Colony Sorter`: finner hvem av de 13 som hører hjemme et annet sted.

### `mri` MR

**Bruker:** `mri_scanner`. **Bygges:** oppdatering.

| År | Steg | Æra | Spilleren ser og det som beveger seg | Raskere | Krever | Kilde |
|---|---|---|---|---|---|---|
| 1977 | `MRI Scanner` | `scanner_age` | Stor magnet dunker, ett lag av gangen lyser opp. Nøkler henger i luften ved `Metal Check` | Bløtvev; svært treg start | `tech qualified` | 08 |
| 1992 | `Brain Activity Scan` | `genome_ai` | Områder i hjernen blusser når pasienten ser et bilde | Riktig rom for hjerneplager | `tech specialist` | S7 |
| 2020 | `Bedside MRI` | `genome_ai` | Skanner på hjul ruller bort til sengen | Pasienten slipper å flyttes | `tech qualified` | S8 |
| 2075+ | `Quiet Ring` | `nano_clinic` | Tynn ring svever lydløst rundt stolen | Ingen kø foran magneten | `tech specialist` | fiksjon |

**Romvesen (fiksjon):** `loose_end` hos Ayra → `Loop Lathe`: magnetfelt fører båndet tilbake til starten.

### `ultrasound` Ultralyd

**Bruker:** `ultrasound`. **Bygges:** oppdatering.

| År | Steg | Æra | Spilleren ser og det som beveger seg | Raskere | Krever | Kilde |
|---|---|---|---|---|---|---|
| sent 1950-tall | `Ultrasound` | `scanner_age` | Bølger sprer seg fra hodet, kornete stillbilde | Kontroll uten stråling | `tech qualified` | 08, 11/98 |
| 1965 | `Live Ultrasound` | `scanner_age` | Bildet beveger seg: et lite hjerte slår | Svar mens pasienten ligger der | `tech qualified` | S9 |
| 2017 | `Pocket Ultrasound` | `genome_ai` | Hodet kobles til en håndskjerm | Undersøkelse rett i køen | `healer qualified` | S10 |
| 2030+ | `Ultrasound Patch` | `organ_foundry` | Plaster med bølgeringer følger pasienten | Kontroll skjer i sengen | `carer qualified` | fiksjon |

**Romvesen (fiksjon):** `echo_debt` hos Thoom → `Echo Bank`: lydbølger samler ekkoet som kom for sent.

### `heartbeat` Stetoskop og EKG

**Bruker:** `heart_machine`. **Bygges:** første løp.

| År | Steg | Æra | Spilleren ser og det som beveger seg | Raskere | Krever | Kilde |
|---|---|---|---|---|---|---|
| 1816 | `Wooden Stethoscope` | `ether_soap` | Papirrull blir til trerør; synlige hjerteslag | Raskere undersøkelse | `healer qualified` | 07 |
| 1851 | `Two-Ear Stethoscope` | `ether_soap` | Slanger svinger, to lydbølger møtes | Mindre feil | `healer qualified` | 07 |
| 1901–05 | `Heart Machine` | `germ_lab` | Hender i vannkar, en tråd danser og tegner bølger på papir | Hjertekø får eget svar | `tech trained` | 07 |
| 1972 | `Finger Light` | `scanner_age` | Rødt lys gjennom fingeren, tallet teller opp | Sjekk uten eget rom | `carer qualified` | 11/110 |
| 2075+ | `Heart Hologram` | `nano_clinic` | Hjertet svever og slår i luften | Alle i rommet sjekkes samtidig | `carer specialist` | fiksjon |

**Romvesen (fiksjon):** `quiet_member` hos Mirrimi → `Choir Loom`: lytter fram klokken som ikke synger.

### `pacemaker` Hjertestarter og pacemaker

**Bruker:** `parts_store`. **Bygges:** oppdatering.

| År | Steg | Æra | Spilleren ser og det som beveger seg | Raskere | Krever | Kilde |
|---|---|---|---|---|---|---|
| 1947 | `Heart Starter` | `scanner_age` | Kondensator lader, varm puls går gjennom rommet | Hastekø løses på stedet | `healer specialist` | 11/88 |
| 1958 | `Implanted Pacemaker` | `scanner_age` | Rund boks blinker i takt med hjertet | Færre gjenbesøk | `surgeon specialist` | 08 |
| 1965 | `Portable Heart Starter` | `scanner_age` | Tung kasse rulles inn i ambulansen | Behandling starter før porten | `healer specialist` | S11 |
| 1980 | `Implanted Heart Guard` | `scanner_age` | Liten vakt sover, våkner og gir én puls | Færre hastepasienter | `surgeon specialist` | S12 |
| 2012 (USA 2016) | `Capsule Pacemaker` | `genome_ai` | Kapsel folder ut små ankre i hjertet | Kort opphold | `surgeon specialist` | S13 |
| 2030+ | `Self-Charging Pacemaker` | `organ_foundry` | Hjertet lader kapselen med hvert slag | Ingen batteribytte | `surgeon specialist` | fiksjon |

**Romvesen (fiksjon):** `lost_moon` hos Thoom → `Pocket Moon`: gir tidevannet en ny, jevn takt.

### `anaesthesia` Narkose

**Bruker:** `ether_theatre`, `clean_theatre`. **Bygges:** første løp.

| År | Steg | Æra | Spilleren ser og det som beveger seg | Raskere | Krever | Kilde |
|---|---|---|---|---|---|---|
| 1844 | `Laughing Gas` | `ether_soap` | Pose blåses opp, pasienten smiler, skuldrene synker | Uro ned | `dentist qualified` | 10 |
| 1846 | `Ether Inhaler` | `ether_soap` | Glasskule damper, lampelyset blir mykt, salen blir stille | Operasjon uten uro | `surgeon qualified` | 07 |
| 1917 | `Gas Trolley` | `miracle_drugs` | Flasker, ventiler og bobler i takt med pusten | Jevnere søvn, kortere oppvåkning | `carer qualified` | S14 |
| 1942 | `Muscle Relaxant` | `miracle_drugs` | Anspente skuldre senkes | Kortere operasjon | `carer specialist` | 11/84 |
| 1986 | `Quick-Wake Sleep` | `scanner_age` | Pumpe skyver jevnt, pasienten våkner klar | Sengen blir fri raskere | `carer specialist` | 11/120 |
| 2075+ | `Dream Pod` | `nano_clinic` | Rolig drøm vises på taket | Nesten ingen oppvåkning | `carer specialist` | fiksjon |

**Romvesen (fiksjon):** `split_vote` hos Mirrimi → `Round Table`: ro, så alle 12 kan bli enige.

### `sterile` Rent utstyr

**Bruker:** `wash_basin`, `autoclave`, `sterile_centre`, `uv_ceiling`. **Bygges:** første løp.

| År | Steg | Æra | Spilleren ser og det som beveger seg | Raskere | Krever | Kilde |
|---|---|---|---|---|---|---|
| 1847 | `Wash Basin` | `ether_soap` | Vann skvetter, mørkt støv løsner og blir borte | Færre får ekstra steg | `cleaner trained` | 07 |
| 1865 (spray 1871) | `Carbolic Mist` | `ether_soap` | Gyllen tåke ruller over bordet | Færre infeksjoner | `cleaner trained` | 07 |
| 1879 | `Steam Autoclave` | `germ_lab` | Ratt snurrer, trykket stiger, damp og rene brett ut | Mange brett samtidig | `cleaner trained` | 07 |
| 1950-tallet | `Cool Gas Steriliser` | `scanner_age` | Tett skap, lampe går fra gul til grønn | Tåler plast og skop | `cleaner qualified` | S15 |
| tidlig 1990-tall | `Plasma Steriliser` | `genome_ai` | Fiolett glød bølger mellom hyllene | Ingen lufting etterpå | `cleaner qualified` | S16 |
| 2009 | `Hand Rub at the Bed` | `genome_ai` | Dispenser ved hver seng, hender glitrer | Ingen gange til vasken | `cleaner trained` | 11/128 |
| 2030+ | `UV Ceiling` | `organ_foundry` | Mykt lysgardin glir over taket | Rommet rengjøres mellom pasienter | `cleaner specialist` | 09, fiksjon |

**Romvesen (fiksjon):** `borrowed_moss` hos Hoom → `Memory Rake`: rengjør uten å viske ut minner.

### `drill` Tannlegebor

**Bruker:** `tooth_mat`, `fauchard_chair`, `treadle_drill_chair`, `electric_drill_chair`, `air_drill_chair`, `robot_dentist`. **Bygges:** første løp.

| År | Steg | Æra | Spilleren ser og det som beveger seg | Raskere | Krever | Kilde |
|---|---|---|---|---|---|---|
| ca. 7000–5500 f.Kr. | `Flint Drill` | `stone_age` | Hender ruller et skaft, fint støv | Langsomt, men virker | `healer helper` | 10 |
| 1728 | `Hand Drill` | `anatomy_age` | Streng dras fram og tilbake, boret snurrer | Raskere enn fil | `dentist qualified` | 06, 10 |
| 1871 | `Treadle Drill` | `ether_soap` | Foten tramper, snor og hjul går rundt | Spilleren tramper for fart | `dentist qualified` | 10 |
| 1875 | `Electric Drill` | `germ_lab` | Spole gnistrer rolig, ledning svinger | Jevn fart uten tramping | `dentist qualified` | 10 |
| 1957 | `Air Drill` | `scanner_age` | Liten turbin synger, vannstråle glitrer | Stort fartshopp | `dentist specialist` | 10 |
| 2017 | `Guide Arm` | `genome_ai` | Arm med lyspunkt følger hånden | Færre omtak | `dentist specialist` | 10 |
| 2030+ | `Robot Dentist` | `organ_foundry` | Tre små armer danser rundt stolen | To stoler per tannlege | `dentist specialist` | 10, fiksjon |

**Romvesen (fiksjon):** `second_arch` hos Karrok → `Arch Tuner`: stiller steinen med lyd, uten å bore.

### `teeth` Nye tenner

**Bruker:** `tooth_stall`, `tooth_lab`, `tooth_seed_lab`. **Bygges:** oppdatering.

| År | Steg | Æra | Spilleren ser og det som beveger seg | Raskere | Krever | Kilde |
|---|---|---|---|---|---|---|
| ca. 630 f.Kr. | `Gold Band` | `classical_world` | Gulltråd bøyes rundt en løs tann | Færre gjenbesøk | `dentist trained` | 10 |
| ca. 1770 | `Porcelain Teeth` | `anatomy_age` | Ovnsluke åpnes, hvite tenner gløder og avkjøles | Ferdige sett på lager | `dentist qualified` | 10 |
| 1850-årene | `Rubber Plate` | `ether_soap` | Kjele damper, formen klikker opp | Billig sett til flere | `dentist qualified` | 10 |
| 1965 | `Tooth Implant` | `scanner_age` | Skrue settes, beinet gror synlig rundt | Fast tann, høy betaling | `dentist specialist` | 10 |
| 1985 | `Crown Mill` | `scanner_age` | Kamera ser, fres skjærer ut en krone | Ferdig på ett besøk | `dentist specialist` | 10 |
| 1999 | `Clear Aligners` | `genome_ai` | Rekke med klare skinner flytter tennene litt | Passiv inntekt | `dentist specialist` | 10 |
| 2045+ | `Tooth Seed` | `organ_foundry` | Et frø spirer til en tann i glass | Gror mens du er borte | `dentist specialist` | fiksjon |

**Romvesen (fiksjon):** `keystone_drift` hos Karrok → `Keystone Kiln`: former en midtstein som passer.

### `prosthetics` Proteser

**Bruker:** `toe_workshop`, `parts_store`, `tissue_printer`. **Bygges:** oppdatering.

| År | Steg | Æra | Spilleren ser og det som beveger seg | Raskere | Krever | Kilde |
|---|---|---|---|---|---|---|
| 950–710 f.Kr. | `Wooden Toe` | `first_clinics` | Høvelspon, reim strammes, pasienten går | Pasienten går selv ut | `healer trained` | 05 |
| 1500-tallet | `Spring Hand` | `anatomy_age` | Fingrer av metall lukkes med fjær | Bedre passform | `healer specialist` | 06 |
| 1948/1960 | `Muscle-Signal Hand` | `scanner_age` | Bølge fra armen tennes, hånden griper en kopp | Mindre trening | `tech specialist` | S17 |
| 1997 | `Smart Knee` | `genome_ai` | Kneet justerer seg steg for steg i trapp | Kortere trening | `tech specialist` | S18 |
| 2075+ | `Feeling Limb` | `nano_clinic` | Lystråder kobles, pasienten kjenner gresset | Ett besøk | `tech specialist` | fiksjon |

**Romvesen (fiksjon):** `quiet_member` hos Mirrimi → `Choir Loom`: et lånt kne mens klokken hviler.

### `surgery` Kirurgi

**Bruker:** `ether_theatre`, `clean_theatre`, `keyhole_theatre`, `auto_surgeon`. **Bygges:** første løp.

| År | Steg | Æra | Spilleren ser og det som beveger seg | Raskere | Krever | Kilde |
|---|---|---|---|---|---|---|
| ca. 1000 | `Tool Rack` | `healing_houses` | Hundre blanke redskaper folder seg ut på veggen | Riktig redskap med en gang | `healer qualified` | 06 |
| 1564 | `Thread Ties` | `anatomy_age` | Tråd knytes i rolig løkke | Færre gjenbesøk | `healer specialist` | 06 |
| 1889–90 | `Rubber Gloves` | `germ_lab` | Hansker smekker på plass, teamet løfter hendene | Færre infeksjoner | `surgeon qualified` | 11/61 |
| 1953 | `Heart-Lung Machine` | `scanner_age` | Ruller går rundt, rør pulserer; hjertet får hvile | Åpner hjerteoperasjon | `surgeon specialist` | 08 |
| 1985 | `Keyhole Surgery` | `genome_ai` | Kamera glir inn, stor skjerm viser vei | Kortere sengetid | `surgeon specialist` | 11/118 |
| 2000 | `Surgical Robot` | `genome_ai` | Fire armer følger kirurgens hender ved konsollen | Færre omtak | `surgeon specialist` | 08 |
| 2075+ | `Auto Surgeon` | `nano_clinic` | Armer folder seg ut av gulvet som en blomst | Flere bord per kirurg | `surgeon specialist` | 09, fiksjon |

**Romvesen (fiksjon):** `flat_dream` hos Issil → `Crease Table`: bretter pasienten ut igjen, uten snitt.

### `endoscope` Skop og kapsler

**Bruker:** `treatment_room`, `keyhole_theatre`, `bot_dock`. **Bygges:** oppdatering.

| År | Steg | Æra | Spilleren ser og det som beveger seg | Raskere | Krever | Kilde |
|---|---|---|---|---|---|---|
| 1868 | `Stiff Scope` | `ether_soap` | Lampe og speil, smal lysstripe | Sjelden pasient, treg | `healer specialist` | S19 |
| 1957 | `Flexible Scope` | `scanner_age` | Bøyelig slange med lys i tuppen bukter seg | Undersøkelse uten operasjon | `healer specialist` | S19 |
| 2001 | `Camera Capsule` | `genome_ai` | Kapsel blinker på reise gjennom et tunnelkart | Pasienten går rundt imens | `healer qualified` | S19 |
| 2075+ | `Microbots` | `nano_clinic` | Stim av lysprikker svømmer til riktig sted | Kuren går til pasienten | `tech specialist` | 09, fiksjon |

**Romvesen (fiksjon):** `stuck_fold` hos Veluun → `Breath Organ`: små hjelpere finner folden som sitter fast.

### `blood` Blod

**Bruker:** `blood_bank`, `blood_maker`. **Bygges:** oppdatering.

| År | Steg | Æra | Spilleren ser og det som beveger seg | Raskere | Krever | Kilde |
|---|---|---|---|---|---|---|
| 1901 | `Blood Types` | `germ_lab` | Dråper klumper seg eller flyter; fire merker lyser | Riktig giver | `tech trained` | 11/67 |
| 1914–16 | `Bottled Blood` | `miracle_drugs` | Glassflaske fylles og vendes sakte | Giveren kan gå hjem | `carer qualified` | 07 |
| 1930 | `Blood Bank` | `miracle_drugs` | Kjøleskapsdør med frost, rader av flasker | Lager klart før ulykken | `carer qualified` | 11/78 |
| 1950 | `Blood Bag` | `scanner_age` | Myk pose henger, deles i tre farger | Én giver hjelper flere | `carer qualified` | S20 |
| 2075+ | `Blood Maker` | `nano_clinic` | Tank bobler, poser fylles på bånd | Ingen mangel, alle typer | `tech specialist` | 09, fiksjon |

**Romvesen (fiksjon):** `day_leak` hos Duskan → `Sunset Lamp`: fyller på det lyset som har lekket ut.

### `vaccines` Vaksiner

**Bruker:** `vaccine_table`. **Bygges:** første løp.

| År | Steg | Æra | Spilleren ser og det som beveger seg | Raskere | Krever | Kilde |
|---|---|---|---|---|---|---|
| 1721 | `Early Inoculation` | `anatomy_age` | Liten prikk på armen, kalenderblad faller | Litt kortere kø, trenger ro etterpå | `healer specialist` | 06 |
| 1796 | `Smallpox Vaccine` | `anatomy_age` | Skjold av lys sprer seg fra én til flere i køen | Færre nye syke | `healer specialist` | 06 |
| 1885 | `Rabies Vaccine` | `germ_lab` | Rekke av glass settes i orden | Bitt blir enkel sak | `healer qualified` | 07 |
| 1955 | `Polio Vaccine` | `scanner_age` | Kø av barn med klistremerker går rett gjennom | Pustekø forsvinner | `carer qualified` | 08 |
| 2020 | `mRNA Vaccine` | `genome_ai` | Bånd med kode rulles inn i små kuler, frostrøyk | Ny vaksine lages fort | `maker specialist` | 08 |
| 2075+ | `Shield Cloud` | `nano_clinic` | Pust inn en glitrende sky | Hele bygget på én gang | `maker specialist` | fiksjon |

**Romvesen (fiksjon):** `foreign_crease` hos Issil → `Pattern Press`: lærer kroppen sitt eget mønster.

### `medicine` Medisin

**Bruker:** `mortar_table`, `hospital_pharmacy`, `apothecary`, `mould_farm`, `gene_mixer`. **Bygges:** første løp.

| År | Steg | Æra | Spilleren ser og det som beveger seg | Raskere | Krever | Kilde |
|---|---|---|---|---|---|---|
| ca. 35 000 f.Kr. | `Mortar` | `stone_age` | Stein knuser urter, grønt støv | Flere kurer per tur | `healer helper` | 11/1 |
| ca. 1550 f.Kr. | `Remedy Scroll` | `first_clinics` | Rull på 20 meter glir ut over benken | Færre feilblandinger | `maker trained` | 05 |
| 754 | `Apothecary Shop` | `healing_houses` | Skuffer åpnes selv, krukker i alle farger | Hylle nær køen | `maker qualified` | 11/17 |
| 1843 | `Tablet Press` | `ether_soap` | Hammer slår, runde tabletter hopper ut | Stor bunke i én bæretur | `maker qualified` | S21 |
| 1922 | `Insulin` | `miracle_drugs` | Små flasker klirrer på bånd | Faste, glade gjengangere | `maker qualified` | 07 |
| funnet 1928, brukt 1942 | `Mould Farm` | `miracle_drugs` | Blågrønn mugg brer seg, gyllent pulver igjen | Infeksjoner går raskt | `maker qualified` | 07, 11/83 |
| 1982 | `Lab-Grown Insulin` | `scanner_age` | Stål-tank med mikrober som små arbeidere | Jevn strøm | `maker specialist` | 11/116 |
| 2015 | `Printed Pills` | `genome_ai` | Skriver bygger tabletten lag for lag | Riktig pille til én pasient | `maker specialist` | S22 |
| 2045+ | `Gene Mixer` | `organ_foundry` | DNA-stiger vris og klikker sammen | Én kur per pasient | `maker specialist` | 09, fiksjon |

**Romvesen (fiksjon):** `long_wait` hos Hoom → `Time Garden`: en kur som virker over dager.

### `incubator` Kuvøse

**Bruker:** `clean_ward`, `hospital_ward`, `growth_tank`. **Bygges:** oppdatering.

| År | Steg | Æra | Spilleren ser og det som beveger seg | Raskere | Krever | Kilde |
|---|---|---|---|---|---|---|
| 1857 | `Warm Tub` | `ether_soap` | Dobbel balje med varmt vann og damp | Varme uten vakt hele tiden | `carer trained` | S23 |
| 1880 | `Baby Incubator` | `germ_lab` | Glasslokk, lampe under, liten hånd vinker | Flere plasser per pleier | `carer qualified` | 11/55, S23 |
| 1947 | `Clear Incubator` | `scanner_age` | Gjennomsiktig kasse, luftbobler i filteret | Stell uten å åpne lokket (ib) | `carer specialist` | S24 |
| 2045+ | `Growing Nest` | `organ_foundry` | Myk boble gynger i varmt lys | Rolig vekst mens du er borte | `carer specialist` | S25, fiksjon |

**Romvesen (fiksjon):** `giggle_lift` hos Tunk → `Heavy Cradle`: trygg vugge som holder pasienten nede.

### `ventilator` Pustehjelp

**Bruker:** `iron_lung`, `hand_pump`, `ventilator`, `smart_icu`. **Bygges:** oppdatering.

| År | Steg | Æra | Spilleren ser og det som beveger seg | Raskere | Krever | Kilde |
|---|---|---|---|---|---|---|
| 1928 | `Iron Lung` | `miracle_drugs` | Belg går inn og ut, speil viser et smil | Plass til få; mye stell | `carer qualified` | 07 |
| 1952 | `Hand Pump` | `scanner_age` | Studenter klemmer posen i takt | Spilleren pumper selv først | `carer qualified` | 08 |
| 1952–53 | `Ventilator` | `scanner_age` | Stempel tar over takten, studentene klapper | Frigjør studentene | `carer specialist` | 08, S26 |
| 1971 | `Smart Valve Ventilator` | `scanner_age` | Kurve på skjerm følger pusten | En pleier ser flere senger | `carer specialist` | S26 |
| 2075+ | `Breathing Room` | `nano_clinic` | Hele rommet puster i sakte lys | Ingen slanger | `carer specialist` | fiksjon |

**Romvesen (fiksjon):** `stuck_fold` hos Veluun → `Breath Organ`: puster folden rolig opp.

### `dialysis` Nyrehjelp

**Bruker:** `drum_dialyser`, `dialysis_chair`, `growth_tank`. **Bygges:** oppdatering.

| År | Steg | Æra | Spilleren ser og det som beveger seg | Raskere | Krever | Kilde |
|---|---|---|---|---|---|---|
| 1943–45 | `Drum Dialyser` | `miracle_drugs` | Stor trommel ruller i badekar | Åpner nyrekø; én plass | `carer qualified` | 08 |
| 1960 | `Regular Dialysis` | `scanner_age` | Slange kobles til med et klikk | Faste timer | `carer qualified` | 08 |
| 1966 | `Vein Link` | `scanner_age` | To årer lyser og møtes | Færre problemer mellom timene | `surgeon specialist` | S27 |
| 2025–26 (utprøving) | `Donor Kidney Trial` | `genome_ai` | Kjøleboks åpnes, nyren blir rosa | Stol blir ledig; merkes `Trial` | `surgeon specialist` | 08 |
| 2045+ | `Grown Kidney` | `organ_foundry` | Nyre vokser i tank | Fast kur | `surgeon specialist` | fiksjon |

**Romvesen (fiksjon):** `inner_weather` hos Veluun → `Cloud Comb`: siler ut tordenværet.

### `bed` Seng

**Bruker:** `healing_mat`, `ward_hall`, `hospital_ward`, `rest_pods`. **Bygges:** første løp.

| År | Steg | Æra | Spilleren ser og det som beveger seg | Raskere | Krever | Kilde |
|---|---|---|---|---|---|---|
| start | `Healing Mat` | `stone_age` | Skinn rulles ut ved bålet | Første plass | `healer helper` | spillregel |
| 1136 | `Ward Bed` | `healing_houses` | Rader med tre-senger, laken blafrer | Flere hviler samtidig | `carer trained` | 06 |
| 1909 | `Crank Bed` | `germ_lab` | Sveiv går rundt, ryggen heves | Mindre løfting | `carer trained` | 11/71 |
| 1945 | `Push-Button Bed` | `miracle_drugs` | Knapper lyser, sengen former seg | Pasienten ordner selv | `carer qualified` | S28 |
| 2030+ | `Smart Bed` | `organ_foundry` | Sengen kjører selv og skifter laken | Ingen venting på portør | `carer qualified` | fiksjon |
| 2075+ | `Rest Pod` | `nano_clinic` | Kapsel lukkes som et kronblad | Kortere hvile | `carer qualified` | fiksjon |

**Romvesen (fiksjon):** `weight_slip` hos Tunk → `Mass Anchor`: sengen drar vekten tilbake til kroppen.

### `ambulance` Ambulanse

**Bruker:** `docking_bay`. **Bygges:** oppdatering.

| År | Steg | Æra | Spilleren ser og det som beveger seg | Raskere | Krever | Kilde |
|---|---|---|---|---|---|---|
| 1487 | `Horse Cart` | `plague_port` | Vogn humper inn porten | Flere pasienter per tur | `porter trained` | 11/19 |
| 1792–93 | `Flying Ambulance` | `anatomy_age` | Lett vogn med fjærer suser forbi | Hastepasienter kommer først | `porter qualified` | S29 |
| 1899 | `Motor Ambulance` | `germ_lab` | Elektrisk vogn summer, lykter tennes | Dobbel fart | `porter qualified` | S29 |
| 1967–68 | `Paramedic Crew` | `scanner_age` | Dører åpnes, teamet arbeider under kjøring | Behandling starter i bilen | `porter specialist` | S30 |
| 2021 | `Rescue Drone` | `genome_ai` | Drone firer ned hjertestarter i snor | Hjelp før bilen | `tech qualified` | S31 |
| 2075+ | `Sky Ambulance` | `nano_clinic` | Stille kapsel lander på taket | Egen luftport | `tech specialist` | fiksjon |

**Romvesen (fiksjon):** `giggle_lift` hos Tunk → `Heavy Cradle`: henter dem som har lettet.

### `lab` Laboratorium

**Bruker:** `blood_analyser`, `test_bench`, `cell_lab`. **Bygges:** oppdatering.

| År | Steg | Æra | Spilleren ser og det som beveger seg | Raskere | Krever | Kilde |
|---|---|---|---|---|---|---|
| 1884 | `Gram Stain` | `germ_lab` | Fiolett og rosa renner over glasset | To prøvetyper | `healer qualified` | 11/58 |
| 1887 | `Petri Dish` | `germ_lab` | Prikker vokser til mønster | Flere prøver på vent | `healer qualified` | 11/60 |
| 1957 | `Blood Analyser` | `scanner_age` | Karusell med glass, penner tegner topper | Mange svar om gangen | `tech qualified` | 11/100 |
| 1983 | `DNA Copier` | `scanner_age` | To blir fire, blir åtte lysende tråder | Svar uten dyrking | `tech specialist` | 11/117 |
| 1988 | `Quick Test` | `scanner_age` | Strek vokser fram på liten brikke | Prøven bæres ikke lenger | `carer qualified` | 11/123 |
| 2003 | `Gene Lab` | `genome_ai` | Vegg av fire farger ruller | Åpner sjeldne plager | `tech specialist` | 08 |
| 2030+ | `One-Drop Lab` | `organ_foundry` | Dråpe deler seg i hundre små baner | Alle svar samtidig | `tech specialist` | fiksjon |

**Romvesen (fiksjon):** `extra_one` hos Mirrimi → `Colony Sorter`: prøven viser hvem den ekstra hører til.

### `records` Journal og KI

**Bruker:** `house_of_life`, `reception_desk`, `triage_arch`. **Bygges:** første løp.

| År | Steg | Æra | Spilleren ser og det som beveger seg | Raskere | Krever | Kilde |
|---|---|---|---|---|---|---|
| ca. 1600 f.Kr. | `Case Scroll` | `first_clinics` | Penn tegner 48 små tilfeller | Tre merker i køen | `healer trained` | 05 |
| 1136 | `Ward Book` | `healing_houses` | Stor bok blar seg selv på runden | Færre dobbeltbesøk | `carer trained` | 06 |
| 1968 | `Problem List` | `scanner_age` | Rotete ark blir én ryddig liste | Mindre leting | `healer qualified` | S32 |
| 1972 | `Computer Record` | `scanner_age` | Grønn tekst løper, arkivskap krymper | Journalen bæres ikke lenger | `tech qualified` | S32 |
| 2018 | `AI Eye Check` | `genome_ai` | Øyet blir et kart der små merker tennes | Enkel kontroll uten spesialist | `tech qualified` | 11/131 |
| 2023–26 | `AI Image Helper` | `genome_ai` | To blikk møtes: KI markerer, legen godkjenner | Halverer nesten bildelesing (én studie) | `tech specialist` | 08 |
| 2030+ | `Triage Arch` | `organ_foundry` | Bue farger lysstier på gulvet | Køen sorterer seg | `tech specialist` | 09, fiksjon |

**Romvesen (fiksjon):** `split_vote` hos Mirrimi → `Round Table`: 12 journaler blir til én samtale.

### `eyes` Syn

**Bruker:** `eye_chair`. **Bygges:** oppdatering.

| År | Steg | Æra | Spilleren ser og det som beveger seg | Raskere | Krever | Kilde |
|---|---|---|---|---|---|---|
| ca. 1290 | `Reading Glasses` | `healing_houses` | Uklar verden blir skarp gjennom glasset | Rett ut igjen | `maker qualified` | 11/18 |
| 1747–50 | `Lens Extraction` | `anatomy_age` | Tåke løftes bort | Bedre syn enn nålemetoden | `healer specialist` | 06 |
| 1851 | `Eye Mirror` | `ether_soap` | Lite speil, oransje solnedgang inni øyet | Riktig svar tidligere | `healer qualified` | 11/46 |
| 1888 | `Contact Lens` | `germ_lab` | Glasskål blinker | Alternativ til briller | `healer specialist` | S33 |
| 1949–50 | `Lens Implant` | `scanner_age` | Klar linse svever på plass | Ingen tykke briller etterpå | `surgeon specialist` | S34 |
| 1967 | `Ultrasonic Lens Surgery` | `scanner_age` | Bølger løser opp tåken | Kort dagbesøk | `surgeon specialist` | 11/105 |
| 2075+ | `Light Sense Implant` | `nano_clinic` | Farger tennes én etter én | Hjelper flere øyeplager | `surgeon specialist` | fiksjon |

**Romvesen (fiksjon):** `flat_dream` hos Issil → `Crease Table`: gir dybdesynet tilbake.

### `hearing` Hørsel

**Bruker:** `parts_store`, `cell_lab`. **Bygges:** oppdatering.

| År | Steg | Æra | Spilleren ser og det som beveger seg | Raskere | Krever | Kilde |
|---|---|---|---|---|---|---|
| 1895–98 | `Electric Hearing Aid` | `germ_lab` | Boks på bordet, notene blir større | Samtalen går raskere | `tech trained` | 11/64 |
| 1952–53 | `Pocket Hearing Aid` | `scanner_age` | Liten brikke gløder, boksen krymper | Tilpasning på ett besøk | `tech qualified` | S35 |
| første 1961, godkjent 1984 | `Cochlear Implant` | `scanner_age` | Sneglehus lyser opp, tone for tone | Ny pasienttype | `surgeon specialist` | S36 |
| 1996 | `Digital Hearing Aid` | `genome_ai` | Støygrå bølger filtreres til klar lyd | Færre justeringer | `tech qualified` | S35 |
| 2026 | `Hearing Gene Lab` | `genome_ai` | Hårceller tennes som et orgel | Sjelden pasient, høy verdi | `healer specialist` | 08 |
| 2075+ | `Sound Weaver` | `nano_clinic` | Pasienten velger hva hen vil høre | Selvbetjent | `tech qualified` | fiksjon |

**Romvesen (fiksjon):** `home_static` hos Ayra → `Star Tuner`: stiller inn på en ny stasjon.

### `rays` Strålebehandling

**Bruker:** `treatment_room`. **Bygges:** oppdatering.

| År | Steg | Æra | Spilleren ser og det som beveger seg | Raskere | Krever | Kilde |
|---|---|---|---|---|---|---|
| 1951 | `Cobalt Unit` | `scanner_age` | Tung port, stort hode dreier rundt | Åpner ny avdeling | `tech specialist` | 11/91 |
| 1953 | `Linear Accelerator` | `scanner_age` | Lyspunkter løper langs et rør | Kortere time | `tech specialist` | S37 |
| 1954 | `Proton Beam` | `scanner_age` | Stråle stopper presist i målet | Sjelden og dyr | `tech specialist` | S38 |
| 1967–68 | `Many-Beam Helmet` | `scanner_age` | Mange tynne stråler møtes i ett punkt | Ett besøk | `tech specialist` | S37 |
| 2017 | `Trained Cells` | `genome_ai` | Egne celler får nye merker og svømmer tilbake | To besøk, høy betaling | `healer specialist` | 11/129 |
| 2075+ | `Pinpoint Light` | `nano_clinic` | Mykt punkt av lys følger pusten | Går i stolen | `tech specialist` | fiksjon |

**Romvesen (fiksjon):** `day_leak` hos Duskan → `Sunset Lamp`: styrt lys lukker de små prikkene.

## Romvesen-stegene samlet

Arter, plager og maskiner eies av `20-romvesener-og-finale.md`. Her står bare hvilken jordisk kjede som fører dit.

| Regel | Hvorfor |
|---|---|
| Alle 19 plagene der er dekket. Sju av dem trenger to kjeder | Bygget virker som én helhet, og gammelt utstyr får ny bruk |
| Maskinen kan bygges når kjedene som peker på den, er på sitt siste jordiske steg | Teknologien kommer av noe spilleren har laget selv |
| Forskningen følger trinnene i fil 20: `Listen`, `Build`, `Train`, `Share` | Samme gå, bær og stå som før |
| På romskipet tar maskinen plass i fløyen kjeden kommer fra | Kjedene lever videre i finalen |

## Avvik i `data/`

Lest, ikke endret. Den som eier filene, må rette dem.

| Sted | Avvik | Forslag |
|---|---|---|
| `vaccine_table` i `anatomy_age` (1540–1800) | Hele æraen har vaksine, men vaksinen kom i 1796 | Start med `Early Inoculation` 1721. Vaksinen blir æraens siste oppdagelse |
| `ether_theatre` i `ether_soap` (1800–1879) | Eter kom i 1846 | Åpnes av årshjulet i 1846, etter stetoskopet |
| Andre stasjoner i samme æra som året | For eksempel `blood_bank` (1930), `ct_scanner` (1971) og `mri_scanner` (1977) har bare æra, ikke år | Legg til `yearUsable` på alle maskiner |
| `autoclave` og `electric_drill_chair` | Åpner i `germ_lab`, men er fra 1879 og 1875 | Greit. Senere er lov |
| 37 av 155 steg | Stasjonene i kjeden er ikke åpne i stegets æra, for eksempel `microscope` i `anatomy_age` og `eye_chair` etter `anatomy_age` | Forleng `eras` på stasjonen, eller la maskinen stå på fløyens stasjon i den æraen |
| Manglende stasjoner | Kuvøse, strålebehandling, ambulanse før romskipet og hørsel har ingen egen stasjon | Lag når kjeden bygges |

Nye felt som trengs i en `techChains`-liste: `id`, `station`, `steps[]` med `name`, `yearFound`, `yearUsable`, `approx`, `era`, `role`, `rank`, `basis` og `sources`.

## Usikkert

- **Spredte årstall:** spiral-CT (1989 eller 1990), høreapparat med transistor (1952 eller 1953), første digitale høreapparat (enkelte oppgir 1983), kuvøse (1880, 1881 eller 1884), paramedisinere (stiftet 1967, i drift 1968) og sengen fra 1945 (oppfinneren er omstridt).
- **«Første» er ofte produsentens egen påstand:** håndholdt ultralyd, smart kne, bærbar MR og flere CT-steg. Ikke skriv `world's first` i spillet.
- **Utvikling er ikke vanlig bruk.** De fleste maskiner ble vanlige senere enn året i tabellen.
- **Kikkhull 1985** ligger i `genome_ai` fordi kilden bare viser første galleoperasjon. Når det ble vanlig, er ikke bekreftet.
- **Kunstig livmor:** prøvd på lam i 2017. Fant ingen bekreftelse på forsøk med mennesker. `Growing Nest` er derfor fiksjon.
- **Ikke funnet kilde:** når kuvøsen fikk håndhull, når hjemmedialyse ble vanlig, og år for ørehorn. Ørehorn er derfor ikke et steg.
- Tider, turer og pauser i `DISCOVERY!` er startforslag.

## Kilder

Alle S-kilder er lest som søkesammendrag 24.12.2026, ikke som hele sider. Åpne siden før et årstall brukes i spilltekst.

| Nr. | Gjelder | Kilde |
|---|---|---|
| S1 | Rør med glødetråd 1913 | https://en.wikipedia.org/wiki/William_D._Coolidge og https://orau.org/health-physics-museum/collection/x-ray-coolidge/index.html |
| S2 | Digital plate 1983 | https://pmc.ncbi.nlm.nih.gov/articles/PMC5448636 og https://wikipedia.com/wiki/Digital_X-ray |
| S3 | Spiral-CT og flere snitt | https://www.siemens-healthineers.com/perspectives/PC-Milestones (produsent) og https://www.ctisus.com/learning/features/rsna-2021/history-of-ct |
| S4 | Fotontellende CT 2021 | https://www.fda.gov/news-events/press-announcements/fda-clears-first-major-imaging-device-advancement-computed-tomography-nearly-decade |
| S5 | Elektronmikroskop 1931 og 1933 | https://www.nobelprize.org/prizes/physics/1986/ruska/auto-biography/ |
| S6 | Superskarpt mikroskop 2000 og 2006 | https://www.nobelprize.org/prizes/chemistry/2014/press-release/ |
| S7 | Hjerneaktivitet i MR 1992 | https://www.nmr.mgh.harvard.edu/history-fMRI |
| S8 | MR på hjul 2020 | https://www.businesswire.com/news/home/20200813005219/en (produsent) |
| S9 | Levende ultralyd 1965 | https://collection.sciencemuseumgroup.org.uk/objects/co8710773/mechanical-real-time-scanner-vidoson-635-ultrasound-scanner |
| S10 | Håndholdt ultralyd 2017 | https://spectrum.ieee.org/new-ultrasound-on-a-chip-tool-could-revolutionize-medical-imaging |
| S11 | Bærbar hjertestarter 1965 | https://en.wikipedia.org/wiki/Frank_Pantridge |
| S12 | Innsatt hjertestarter 1980 | https://bcmj.org/articles/implantable-cardioverter-defibrillator-mirowski-its-current-use |
| S13 | Pacemaker uten ledning 2012 og 2016 | https://www.fda.gov/news-events/press-announcements/fda-approves-first-leadless-pacemaker-treat-heart-rhythm-disorders og https://pubmed.ncbi.nlm.nih.gov/30341551/ |
| S14 | Narkoseapparat 1917 | https://collection.sciencemuseumgroup.org.uk/objects/co75992/boyle-type-anaesthetic-apparatus-london-england-1918 og https://www.woodlibrarymuseum.org/museum/boyle-apparatus/ |
| S15 | Gass-sterilisering fra 1950-årene | https://www.cdc.gov/infection-control/hcp/disinfection-sterilization/low-temperature-sterilization.html |
| S16 | Plasma tidlig i 1990-årene, nøyaktig år ikke bekreftet | https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/6790410 |
| S17 | Hånd styrt av muskler 1948 og 1960 | https://spectrum.ieee.org/prosthetic-arm |
| S18 | Smart kne 1997 | https://corporate.ottobock.com/en/media/media-information/c-leg (produsent) |
| S19 | Skop 1868 og 1957, kapsel 2001 | https://artsci.case.edu/dittrick/?p=2327 , https://hekint.org/2023/07/11/from-candles-and-swallowing-swords-to-gastroscopy/ og https://pmc.ncbi.nlm.nih.gov/articles/PMC5438796 |
| S20 | Blodpose 1950 | https://www.aabb.org/news-resources/resources/transfusion-medicine/highlights-of-transfusion-medicine-history |
| S21 | Tablettpresse 1843 | https://collection.sciencemuseumgroup.org.uk/objects/co131280/brockedon-metal-pill-die-europe-1843-1900 |
| S22 | Printet tablett 2015 | https://www.npr.org/sections/thetwo-way/2015/08/04/429341196/your-pill-is-printing-fda-approves-first-3d-printed-drug |
| S23 | Kuvøse 1857 og 1880-årene. Dobbel balje er vår tegning, ikke bekreftet | https://embryo.asu.edu/pages/infant-incubator-europe-1860-1890 |
| S24 | Klar kuvøse 1947 | https://neonatology.net/technology/chapple-incubator/ |
| S25 | Lam i kunstig livmor 2017 | https://www.chop.edu/news/unique-womb-device-could-reduce-mortality-and-disability-extremely-premature-babies |
| S26 | Respirator 1950–52 og elektronisk 1971 | https://www.wikipedia.com/wiki/Carl-Gunnar_Engstr%C3%B6m og https://news.getinge.com/us/50-years-of-servo-ventilators-meet-one-of-the-pioneers (produsent) |
| S27 | Åre-kobling 1966 | https://www.research.va.gov/research_in_action/Making-dialysis-safer.cfm |
| S28 | Seng med knapper 1945 | https://www.zocdoc.com/blog/the-surprising-origins-of-the-modern-hospital-bed/ |
| S29 | Vogn 1792–93 og motor 1899 | https://en.wikipedia.org/wiki/History_of_the_ambulance |
| S30 | Paramedisinere 1967–68 | https://en.wikipedia.org/wiki/Freedom_House_Ambulance_Service |
| S31 | Drone med hjertestarter 2021 | https://www.thelocal.se/20220107/swedish-doctor-saves-heart-attack-patients-life-with-defibrillator-drone |
| S32 | Problemliste 1968 og datajournal 1972 | https://en.wikipedia.org/wiki/Lawrence_Weed og https://lhncbc.nlm.nih.gov/assets/files/Pioneers_McDonald.pdf |
| S33 | Kontaktlinse 1888 | https://college-optometrists.org/the-british-optical-association-museum/the-history-of-contact-lenses |
| S34 | Innsatt linse 1949–50 | https://blog.sciencemuseum.org.uk/a-visionary-innovation-harold-ridley-and-the-first-intra-ocular-surgery/ |
| S35 | Høreapparat 1952 og 1996 | https://en.wikipedia.org/wiki/History_of_hearing_aids og https://beckerexhibits.wustl.edu/did/20thcent/part6.htm |
| S36 | Øreimplantat 1961 og 1984 | https://pmc.ncbi.nlm.nih.gov/articles/PMC4391344 |
| S37 | Lineær akselerator 1953, mange stråler 1967–68 | https://pmc.ncbi.nlm.nih.gov/articles/PMC11256706 og https://stanmed.stanford.edu/from-a-car-jack-to-precision-cancer-care/ |
| S38 | Protoner 1954 | https://atap.lbl.gov/particle-beam-therapy-a-longtime-area-of-lbnl-expertise/ |

Eldre årstall: `05` til `11` i denne mappen. Æraer, roller og stasjoner: `data/`.
