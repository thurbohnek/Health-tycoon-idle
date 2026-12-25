# Helseatlas

Råstoff til spillet: alt vi har funnet om helse i menneskets historie, og ideer om fremtiden. Dette er **idémateriale, ikke en byggeliste**. Ingen spillidé her er testet.

## Slik er det bygd opp
- Hver fil har et tema. `gaps.json` fyller hull de andre hadde.
- Hver oppføring har `id`, `name_en`, `kind`, `from`, `to`, `region`, `what_no`, `game_no`, `leads_to`, `source` og `fiction`.
- År før vår tidsregning er negative tall. `null` i `from` betyr at vi ikke har et sikkert startår. `null` i `to` betyr at det varer ennå, eller at slutten er ukjent.
- `leads_to` er forslag til grener i spillet, ikke påstander om historisk årsak. Alle peker på en id som finnes.
- Dobbeltoppføringer er slått sammen. Gamle id-er står i `merged_ids` i `gaps.json`, med ny id ved siden av. Ideene fra dem ligger etter «Andre ideer».

Sjekk formen: `node tools/atlas-check.mjs`. Oppdater tabellene under: `node tools/atlas-check.mjs --write`.

## Tellinger
<!-- telling:start -->
**1307 oppføringer**, der 1178 er historie eller nåtid og 129 er oppdiktet fremtid.

### Etter type og periode (startår)

| Type | Før 3000 f.Kr. | 3000–501 f.Kr. | 500 f.Kr.–499 | 500–1499 | 1500–1799 | 1800–1899 | 1900–1945 | 1946–1999 | 2000–i dag | Fremtid (fiksjon) | Uten sikkert år | Sum |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| tool | 4 | 10 | 9 | 12 | 17 | 26 | 14 | 39 | 22 | 4 | 10 | 167 |
| machine | 0 | 0 | 1 | 3 | 7 | 18 | 22 | 44 | 29 | 36 | 4 | 164 |
| event | 1 | 2 | 4 | 8 | 10 | 19 | 21 | 47 | 29 | 4 | 0 | 145 |
| practice | 4 | 3 | 10 | 5 | 10 | 12 | 16 | 36 | 13 | 6 | 18 | 133 |
| mistake | 1 | 1 | 9 | 3 | 15 | 23 | 23 | 25 | 10 | 10 | 4 | 124 |
| discovery | 1 | 5 | 6 | 11 | 18 | 22 | 22 | 24 | 10 | 1 | 2 | 122 |
| place | 0 | 4 | 5 | 22 | 7 | 11 | 5 | 18 | 3 | 39 | 7 | 121 |
| medicine | 2 | 5 | 5 | 2 | 3 | 8 | 14 | 31 | 26 | 3 | 3 | 102 |
| disease | 1 | 3 | 1 | 3 | 1 | 16 | 8 | 14 | 5 | 16 | 26 | 94 |
| profession | 0 | 4 | 3 | 9 | 3 | 13 | 8 | 10 | 1 | 4 | 12 | 67 |
| vaccine | 0 | 0 | 0 | 0 | 1 | 4 | 6 | 11 | 8 | 2 | 2 | 34 |
| cure | 0 | 0 | 1 | 0 | 2 | 4 | 4 | 9 | 9 | 4 | 1 | 34 |
| **Sum** | 14 | 37 | 54 | 78 | 94 | 176 | 163 | 308 | 165 | 129 | 89 | 1307 |

### Etter fil

| Fil | Oppføringer |
| --- | ---: |
| `body-surgery.json` | 178 |
| `future.json` | 145 |
| `gaps.json` | 182 |
| `infections.json` | 151 |
| `machines-tools.json` | 156 |
| `medicines.json` | 117 |
| `mind.json` | 110 |
| `public-health.json` | 106 |
| `senses-life.json` | 84 |
| `world-traditions.json` | 78 |

### Etter region (uten fiksjon, en oppføring kan telle flere steder)

| Region | Antall |
| --- | ---: |
| Europa og Middelhavet | 456 |
| Nord-Amerika | 300 |
| Latin-Amerika og Karibia | 46 |
| Afrika | 106 |
| Midtøsten og Sentral-Asia | 55 |
| Sør-Asia | 50 |
| Øst- og Sørøst-Asia | 123 |
| Oseania | 31 |
| Arktis, Antarktis, hav og rom | 23 |
| Hele verden | 214 |
| Traff ingen gruppe | 24 |

### Kildestatus (uten fiksjon)

| Status | Antall |
| --- | ---: |
| nettkilde | 986 |
| egen research-fil | 129 |
| kilde, men en detalj er ikke bekreftet | 45 |
| uten kilde | 18 |
<!-- telling:slutt -->

## 40 vendepunkter for menneskeheten
Utvalget er vår vurdering. Årene er startår i atlaset, og de eldste er omtrentlige.

1. **ca. 400000 f.Kr.** – Mat blir tryggere og lettere å fordøye (`cooking_fire`)
2. **ca. 9500 f.Kr.** – Flere folk, flere sykdommer og de første byene (`farming_tradeoff`)
3. **ca. 6500 f.Kr.** – Tidlig kirurgi, og noen overlevde (`trepanation`)
4. **ca. 1600 f.Kr.** – Første kjente sortering av skader (`edwin_smith_papyrus`)
5. **800** – Store sykehus med avdelinger, apotek og opplæring (`bimaristan`)
6. **1000** – Første vern mot kopper, med risiko (`variolation`)
7. **1025** – Én lærebok samler verdens kunnskap (`canon_of_medicine`)
8. **1346** – Pesten viser hva en verden uten kur er (`black_death`)
9. **1377** – Å vente blir et våpen mot smitte (`quarantine`)
10. **1492** – Nye sykdommer rammer Amerikas urfolk katastrofalt (`columbian_epidemics`)
11. **1543** – Kroppen tegnes slik den er (`vesalius_fabrica`)
12. **1628** – Blodet går i ring (`harvey_circulation`)
13. **1676** – En usynlig verden blir synlig (`animalcules`)
14. **1747** – Man begynner å sammenligne behandlinger (`scurvy_trial`)
15. **1796** – Den første vaksinen (`smallpox_vaccine`)
16. **1842** – Smertefri kirurgi (`ether_day`)
17. **1847** – Rene hender redder liv, men få vil høre (`semmelweis`)
18. **1854** – Kart og tall finner kilden (`cholera_map`)
19. **1854** – Pleie blir et fag, og tall viser hva som virker (`nightingale_lamp`)
20. **1858** – Sykdom sitter i cellene (`cell_pathology`)
21. **1861** – Mikrober får skylden, med rette (`germ_theory`)
22. **1865** – Operasjoner blir langt tryggere (`antisepsis`)
23. **1895** – Man ser inn i kroppen uten snitt (`xray_tube`)
24. **1897** – Noen sykdommer skyldes mangel, ikke smitte (`vitamin_discovery`)
25. **1897** – Myggen avsløres (`mosquito_malaria`)
26. **1901** – Trygg blodoverføring blir mulig (`blood_types`)
27. **1908** – Rent vann til hele byer (`chlorination`)
28. **1918** – En pandemi på størrelse med en verdenskrig (`influenza_1918`)
29. **1922** – En dødsdom blir en sykdom man lever med (`insulin`)
30. **1928** – Infeksjoner kan kureres (`penicillin`)
31. **1943** – Første effektive medisin mot tuberkulose (`streptomycin`)
32. **1950** – Forebygging blir like viktig som kur (`smoking_cancer`)
33. **1953** – Arvestoffets form er kjent (`dna_shape`)
34. **1955** – Jernlungene blir stående tomme (`polio_vaccine`)
35. **1960** – Folk får styre når de får barn (`birth_control_pill`)
36. **1968** – Den billigste store livredderen (`oral_rehydration`)
37. **1977** – Første menneskesykdom som er helt borte (`smallpox_eradicated`)
38. **1990** – Oppskriften på mennesket ligger åpen (`genome_map`)
39. **1996** – Fra dødsdom til kronisk sykdom (`hiv_combination`)
40. **2020** – Vaksine på under ett år, bygd på tiår med forskning (`mrna_vaccine`)

## De 25 beste spillideene
Valgt fordi de gir et tydelig valg, en konsekvens senere, eller noe som er gøy å se på.

1. **Den siste pasienten.** Hver sykdom du utrydder forlater spillet for godt, gir en statue og en varig bonus. (`smallpox_eradicated`, `eradication_wall`)
2. **Muggbryggeriet.** Fra bekken på kjøkkenbenken til boblende stortanker. Det mest Molten-aktige øyeblikket i atlaset. (`bedpan_factory`, `deep_tank`)
3. **Regningen kommer senere.** Overforbruk av antibiotika gir dobbel inntekt nå og svakere medisin i alle senere epoker. (`antibiotic_overuse`, `superbug_crisis`)
4. **Den glemte grenen.** Fagterapi virker unyttig i flere epoker og blir gull verdt når resistensen kommer. (`phage_therapy`, `designer_phage`)
5. **Den gamle boka på hylla.** Ta vare på en urteoppskrift i år 340, og lås opp malariakuren 1600 år senere. (`sweet_wormwood`, `artemisinin`)
6. **Ventende øy.** Karantene gir mindre skipsinntekt og færre utbrudd. Kommer tilbake som ring i bane for romskip. (`quarantine_island`, `quarantine_ring`)
7. **Finn pumpen.** Et lite kart med prikker. Finn kilden, og kolerakøen stopper. (`cholera_map`, `wastewater_watch`)
8. **Verst først eller betalt først.** Velg køregel. Byen husker valget i alle epoker. (`flying_ambulance_triage`, `triage_arch`)
9. **Tallene avslører deg.** En resultattavle viser hvilke av dine egne pads som ikke virker. (`louis_counts`, `ward_statistics`)
10. **Seddel i boksen.** Sett medisinskrin i hjemmene og hent betaling neste gang. Ekte historisk idle-inntekt. (`toyama_peddler`)
11. **Stiftelsen.** Kjøp jord og butikker som betaler for sykehuset mens du er borte. (`waqf_endowment`, `qalawun_hospital`)
12. **De som kan, betaler for de andre.** Øyesykehus på samlebånd der betalende pasienter finansierer den gratis køen. (`assembly_line_eye_hospital`, `low_cost_lens`)
13. **Hemmelig eller delt.** Behold fødselstangen i familien for penger, eller del den og gjør alle byer bedre. (`birthing_forceps`)
14. **Plante som forsvinner.** Høst for mye silfium, og den er borte for alltid. (`silphium`)
15. **Vaksinetvang eller feltlag.** Tvang er rask, men tilliten faller. Feltlag er tregere og varer. (`compulsory_vaccination`, `leicester_method`, `vaccine_revolt`)
16. **Hundespann til droner.** Samme leveringsrute i to epoker, først med hunder, så med droner. (`serum_run`, `blood_drones`)
17. **Klem, ansett, bygg.** Pump luft selv, få studenter til å overta, bygg så respiratoren. (`hand_pump`, `icu_ventilator`)
18. **Billigste kur, størst virkning.** En drikk av salt og sukker slår den dyreste maskinen i bygget. (`oral_rehydration`)
19. **Hud mot hud.** Når kuvøsene ikke rekker, åpner mangelen en ny og billig gren. (`kangaroo_care`, `baby_incubator`)
20. **Riv murene.** Steng de store anstaltene, men bygg hjelp hjemme først, ellers slår det tilbake. (`deinstitutionalisation`, `friendship_bench`)
21. **Kloakken under byen.** Stanken gjør et enormt underjordisk megabygg nesten gratis. (`great_stink`, `london_sewers`)
22. **Rask løsning, ødelagt natur.** DDT, spurvejakt og kuer med feil medisin: alt må repareres etterpå. (`ddt`, `four_pests`, `vulture_crisis`)
23. **Du solgte det, du eier det.** Selger du implantater, må du også holde dem i live når de blir gamle. (`orphaned_bionic_eyes`, `forever_workshop`)
24. **Den stille dagen.** Alt av teknikk går i svart, og ferdighetene fra epoke 1 redder byen. (`the_quiet_day`, `ransomware`, `old_ways_school`)
25. **Den lange ventetiden.** Steinen ved det første bålet har stått i kø siden minutt én. (`long_wait`, `slow_medicine`)

## Kjente hull og svakheter
**Kilder**
- Mange kilder er engelsk Wikipedia. De fleste er sjekket med søk etter årstall og stikkord, ikke lest i sin helhet. Åpne kilden før noe blir tekst i spillet.
- Oppføringer uten kilde har `ikke bekreftet` i `source`. Der bare en detalj er usikker, står det i parentes.
- Oppføringer som viser til `docs/research/`, arver usikkerheten i de filene.
- Regiontabellen er laget med ordsøk og er omtrentlig.

**Tynt dekket**
- **Steder:** Afrika sør for Sahara før 1800, Sentral-Asia, Sibir, Grønland, Melanesia og Mikronesia, Karibia utenom Cuba, Haiti og Jamaica, og urfolk i Nord-Amerika. Europa og Nord-Amerika dominerer etter 1800.
- **Tid:** få oppføringer før 3000 f.Kr. og lite mellom år 250 og 750 utenom Kina og Middelhavet.
- **Fag:** dyresykehus, idrettsmedisin, rettsmedisin i nyere tid, fotpleie, audiografi, logopedi, optikere og tolker.
- **Utstyr:** heis, bårer, gass- og plasmasterilisering, blodgassmåler, hodelykt, sykehusrenseri i nyere tid og hjelpemidler for spising og lek.
- **Sykdommer:** leversykdom, nyresvikt utenom dialyse, hjertesvikt, ryggsmerter, fedme, eksem, tinnitus, OCD, personlighetsforstyrrelser, soppinfeksjoner, yaws som egen sykdom og chikungunya.
- **System:** legemiddelpriser, privat forsikring i USA, helsehjelp for papirløse og helse i krigssoner i dag.

**Må behandles varsomt**
- Bare historiekort, aldri en handling i spillet: `killing_programme`, `tuskegee`, `stolen_consent`, `lobotomy`, `drapetomania`, `persecution_of_scapegoats`, `atomic_survivors`, `bhopal`, `eating_disorders`, `baby_fae`, `organ_trade`.
- Levende tradisjoner (`rongoa`, `ngangkari`, `noaidi`, `sweat_lodge`, `smoke_baby_welcome`, `san_healing_dance`) bør lages sammen med folk som eier dem. Vi lover ikke at de virker.
- Noen `name_en` og mange `what_no` nevner ekte personer eller produkter. Bytt til nøytrale navn før de brukes i spillet.
- Aldri rødt kors eller rød halvmåne, heller ikke ved `battlefield_convention`.
- Ingenting her er helseråd.
