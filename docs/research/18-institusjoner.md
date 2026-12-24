## Kort sagt

- **Sykehuset er sentrum.** De andre institusjonene er egne hus langs veien ut fra det, på samme kart.
- **Fire kjernehus:** `hospital`, `dental`, `nursing_home` og `prison_health`. Alle kan åpne før æra 9, altså innenfor anbefalt lansering.
- **Resten kommer som utvidelser.** Lab, blodbank, apotek, isolat og skole er avdelinger i sykehuset først.
- **Nettet er belønningen:** hvert hus løser én flaskehals for et annet, for eksempel sykehus → rehab → sykehjem.
- **Ett nytt hus gir én ny regel**, og gjenbruker kø, pads, ansatte, hygiene og de åtte varene.
- **Mange første-påstander er omstridt.** Skriv «tidlig», ikke «verdens første».
- **Verdighet er en regel, ikke pynt:** pasienten er en person med navn på plagen, aldri en vits eller en trussel.
- **Nye hus lages mest i data**, med én fil: `institutions.json` (forslag).

**Lesemåte:** Tall i klammer viser til kildene. Nesten alle er lest som søkesammendrag, så åpne siden før noe blir spilltekst. (ib) = ikke bekreftet. (r12) = fil 12 her i mappen. Spillregler, navn og tall uten kilde er forslag. Æra-id-er følger `01-BESLUTNINGER.md`.

## 1. Katalog: historien

| `id` | Tidlig eller typisk tid | Hva skjedde der | Slik ble det bedre |
|---|---|---|---|
| `hospital` | Basileias ca. 372; Mihintale (800-tallet) nevnes som eldste arkeologiske spor. «Først» er omstridt [1][2] | Omsorg, mat, seng, behandling | Avdelinger, renhold, kirurgi, diagnose (r06–r08) |
| `gp_clinic` | London 1696–1725, bredere fra ca. 1770 (dispensary) [3] | Råd og medisin uten innleggelse | Fast lege, time, hjemmeoppfølging (ib) |
| `dental` | Se r10; tannlegeskole 1840 | Trekking, senere fylling | Bedøvelse, raskere bor, forebygging (r10) |
| `nursing_home` | Almshouse på 900-tallet, tradisjonelt; eldste bevarte trolig ca. 990 [4] | Bolig og omsorg for fattige og eldre. Senere fattighus med ofte dårlig sykestue [5] | USA: private hjem vokste etter 1935, offentlig betaling fra 1965, kvalitetskrav fra 1987 [6] |
| `prison_health` | Engelsk lov 1774 [7] | Loven krevde sykerom, bad og lønnet kirurg eller apoteker. Praksis kunne svikte [7][8] | Mandela-reglene: samme standard som i samfunnet, gratis [9] |
| `mind_care` | Bethlem 1247, nevnt med psykisk syke 1403 [10]; York Retreat 1796 [11] | Fra innesperring til ro og respekt. Også «moral treatment» er kritisert som tvang [11] | Medisin fra 1950-årene, men politikk drev mye av nedleggingen [12]. Hjelp nær hjemmet |
| `secure_mind_care` | Dundrum 1850, Broadmoor 1863 [13] | Behandling av pasienter som også trenger sikring | Mindre enheter og vei tilbake (ib) |
| `maternity` | Dublin 1745, eget hus 1757 [14] | Fødselshjelp og opplæring | Håndvask (r07), jordmorutdanning (r13), trygg oppfølging (ib) |
| `childrens_hospital` | Paris 1802, London 1852 med 10 senger [15] | Egne senger for barn | Foreldre til stede, lek, tilpasset utstyr (ib) |
| `quarantine_station` | Ragusa 1377, Venezia 1423 [16] | Venting før innreise, pleie av pestsyke | Isolat, test, vaksine (r12) |
| `leprosy_house` | Middelalder; anslagsvis 300–400 i England [17]; Bergen, drift fra 1411 [18] | Bolig og pleie. Funn støtter ikke at utstøting var hovedregelen [17] | Bakterien funnet i Bergen 1873 [18]. Kan helbredes i dag (ib) |
| `sanatorium` | Görbersdorf 1854 [19] | Hvile, luft og mat ved tuberkulose | Streptomycin (1943–44) og isoniazid (1952) gjorde mange overflødige [20] |
| `pharmacy` | Bagdad 754, omstridt som «først» [21] | Salg og blanding av medisin | Tilsyn og prøver på 800-tallet, ifølge kildene [21] |
| `field_hospital` | Roma, ca. 1. århundre. Noen bygg kan være feiltolket [22] | Pleie av soldater i faste leirer | Sortering, rask transport, telt og moduler (ib) |
| `hospital_ship_train` | Skip på 1600-tallet; *Goodwill* 1608 er omstridt [23]. Tog under Krimkrigen [24] | Flyttet syke og sårede | Behandling underveis (ib) |
| `ambulance` | Larrey i 1790-årene; Cincinnati 1865 eller 1866 [25]; fly i Australia 1928 [26] | Hente pasienten | Opplært mannskap, behandling på stedet (ib) |
| `rehab_center` | Stoke Mandeville 1944, 28 senger [27] | Trening, arbeid og sport etter ryggskade | Tverrfaglige lag, tilpassede hjelpemidler (ib) |
| `addiction_care` | New York-asyl, første pasienter 1864 [28]; metadon fra 1964 [29] | Rusproblemer behandlet som sykdom | Medisin sammen med rehabilitering [29] |
| `hospice` | St Christopher's 1967, første *moderne* [30] | Lindring og tid sammen | Smertelindring, forskning og undervisning [30] |
| `blood_bank` | Chicago 1937 [31]. Leningrad 1932 (ib) | Lagret blod, ca. ti dager [31] | Typing, deling, lengre holdbarhet (ib) |
| `laboratory` | Guy's midt på 1800-tallet; Pennsylvania 1895 [32] | Undersøkte prøver | Automatisering, gentest (r08) |
| `public_health` | Koppevaksine 1796 (r06) | Vaksine, rent vann, råd | Faste programmer og overvåking (ib) |
| `school_health` | London 1892, New York 1902 [33] | Sykepleier så til elevene | Offentlig ordning i Storbritannia fra 1907 [33] |
| `senses_center` | Tå-protese 950–710 f.Kr. [34]; blindehjem i Paris ca. 1260; øyeklinikk i London 1805 [35] | Syn, hørsel, proteser | Briller, høreapparat, implantat, printede deler (ib) |
| `vet_clinic` | Lyon 1761 [36] | Skole mot husdyrsykdom | Kjæledyr, felles smittevern (ib) |
| `medical_school` | Salerno, 800- eller 900-tallet [37]; sykepleierskole 1860 (r13) | Undervisning | Praksis, eksamen, simulering (r13) |
| `research_institute` | Institut Pasteur, stiftet 1887, åpnet 1888 [38] | Rabiesbehandling, forskning og undervisning | Forsøk med kontroll og samtykke (ib) |
| `supply_laundry` | Scutari, etter november 1854 [39] | Kjeler, ansatte og rent tøy | Sterilsentral, sporing, roboter (ib) |
| `space_med_bay` | Romstasjonen: opplært mannskap, ultralyd, ikke røntgen [40] | Hjelp fra bakken | Mer selvstendig støtte prøves [40]. Koloni er fiksjon |

## 2. Katalog: spillet

**Nivå:** K = kjerne, U = utvidelse, S = senere. **Avd.** = avdeling i sykehuset først, eget hus bare om det trengs. Alle bruker kø, pads og ansatte; «Gjenbruk» viser det som kommer i tillegg.

| `id` | Navn i spillet | Unik regel | Gjenbruk | Gir de andre | Åpner | Nivå |
|---|---|---|---|---|---|---|
| `hospital` | Hospital | Alle avdelinger på én tomt, vokser synlig | Alt | Pasienter til alle | `stone_age` | K |
| `dental` | Tooth Stall → Dental Clinic | Korte besøk i stol, innkalling | `tool`, `part` | Mindre tannkø på sykehuset | `classical_world` | K |
| `nursing_home` | Almshouse → Care Home | Beboere blir. `Comfort` øker med mat, besøk og hage | `linen`, `carer` | Tar imot ferdigbehandlede, frigjør senger | `healing_houses` | K |
| `prison_health` | Prison Clinic | Faste runder: bagen fylles, klinikken kommer til pasienten | `remedy`, hygiene | Færre utbrudd i byen | `anatomy_age` | K |
| `pharmacy` | Pharmacy | Lager med etterfylling | `remedy`, `maker` | Medisin til alle hus | `stone_age` | K, avd. |
| `medical_school` | Teaching Hospital | Én går på kurs, resten jobber | `TRAIN` | Rang for rollen i alle hus | `first_clinics` | K, avd. |
| `quarantine_station` | Quarantine Yard | Kø før køen | Smittering | Stopper smitte ved porten | `plague_port` | K, avd. |
| `public_health` | Vaccine Table → Health Office | Vogn til byen: fjerner kø før den oppstår | `vaccine` | Færre smittede i alle hus | `anatomy_age` | K, avd. |
| `laboratory` | Laboratory | Svar før behandling | `sample`, `tech` | Raskere valg i alle hus | `germ_lab` | K, avd. |
| `blood_bank` | Blood Bank | Giverbesøk, varen har kort holdbarhet | `blood` | Kirurgi, føde og ambulanse | `miracle_drugs` | K, avd. |
| `gp_clinic` | Family Clinic | Løser lett, henviser vanskelig | Triage | Tar grønne pasienter fra sykehuskøen | `anatomy_age` | U |
| `maternity` | Birth House | Lang plass med ro. Uten hastverk, to blir tre | `linen`, vann | `Trust`, barn til helsestasjon | `anatomy_age` | U |
| `mind_care` | Quiet House | Samme ansatt følger pasienten. Støy senker farten | `carer`, uro | Mindre uro i sykehusets kø | `anatomy_age` | U |
| `ambulance` | Ambulance Station | Velg oppdrag, kjør, behandle underveis | Triage, `porter` | Røde kommer klare for rett rom | `ether_soap` | U |
| `supply_laundry` | Laundry & Supply | Stort hjul: skittent inn, rent ut til alle | `linen`, `tool` | Fjerner bæring mellom hus | `ether_soap` | U |
| `research_institute` | Research Institute | Velg ett prosjekt, lever prøver | `sample`, `Discoveries` | Én fordel til ett valgt hus | `germ_lab` | U |
| `rehab_center` | Recovery Center | Pasienten øver i små mål, spilleren heier | Venteplasser, `part` | Kortere sykehusopphold | `miracle_drugs` | U |
| `senses_center` | Sight & Sound Clinic | Tilpass: prøv, juster, ferdig | `part`, `tech` | Kortere øving på rehab | `ether_soap` | U |
| `field_hospital` | Relief Camp | Telt settes opp raskt, pakkes ned med bonus | Triage, senger | Avlaster ved `Outbreak` | `classical_world` | U |
| `childrens_hospital` | Children's House | Lek mens man venter, forelder ved senga | Senger, `carer` | `Trust` | `ether_soap` | S |
| `school_health` | School Nurse | Årlig runde etter skoleklokka | `vaccine` | Færre tann- og smitteplager | `germ_lab` | S |
| `sanatorium` | Mountain Rest | Lange opphold, frisk luft; bygges om når medisinen kommer | Senger, isolat | Lokalet blir rehab | `germ_lab` | S |
| `leprosy_house` | Garden House | Et hjem med hage og besøk | `Comfort` | Kort i `Discoveries`, `Trust` | `healing_houses` | S |
| `secure_mind_care` | Safe Harbor | Trygghet bygges i steg fram mot hjemreise | Som `mind_care` | Pasienter videre til `mind_care` | `ether_soap` | S |
| `hospital_ship_train` | Hospital Train | Rute med avgang: fyll plassene i tide | Senger, vogn | Flytter mange mellom fulle hus | `ether_soap` | S |
| `addiction_care` | New Start | Pasienten kommer igjen. Tilbakefall er ikke tap | Innkalling | Mindre akuttkø | `scanner_age` | S |
| `hospice` | Lantern House | Ingen kø eller klokke: ro, ønsker, familie | `Comfort` | `Trust`, ikke penger per person | `scanner_age` | S |
| `vet_clinic` | Animal Clinic | Dyr og eier i par | Alt likt | Tidlig varsel om smitte | `anatomy_age` | S, valgfri |
| `space_med_bay` | Med Bay | Lite rom, knapt vann, ingen fjernhjelp | Æra 14-regler | Egen økonomi | `red_clinic` | S, nytt kart |

### Pasientnettet

| Kjede | Hva spilleren merker |
|---|---|
| Hospital → Recovery Center → Care Home | Sengene blir ledige raskere |
| Family Clinic → Hospital → Family Clinic | Lette plager forsvinner fra køen |
| Ambulance → Hospital → Recovery Center | Røde går rett til riktig rom |
| Prison Clinic ↔ Hospital | Samme behandling som alle andre, og tilbake |
| Quiet House ↔ Family Clinic | Oppfølging nær hjemmet |
| Laundry, Pharmacy, Laboratory → alle | Én bedre leverandør hjelper hele byen |

**Regler:** Høyst ett videre stopp per pasient i første versjon. Er neste hus fullt eller ikke bygd, går pasienten hjem med `Feeling better!`; sykehuset låses aldri. Et nytt hus skal alltid lette noe, ikke bare lage mer kø. Sykehjem er et hjem, ikke et sted man blir «sendt bort».

## 3. Anbefalt struktur

| | A: Én bygning med alt | **B: Ett kart som vokser** | C: Verdenskart med mange steder |
|---|---|---|---|
| Sykehuset i sentrum | God | **Best** | Svak, blir ett av mange |
| Institusjoner føles egne | Svak | **God** | Best |
| Arbeid for én utvikler | Lavt | **Middels** | Høyt: flere kart, lasting og balanse |
| Spilleren mister oversikt | Trangt | **Lite, om husene driver seg selv** | Ofte |

**Valgt: B, `Health Town`.** Sykehuset ligger midt på. En vei går ut til faste tomter, og husene får eget skilt, egen inngang og egen kø. Det bygger videre på `Same Ground` i stedet for å erstatte den. Ikke lag eget kart før æra 14–15, der nytt kart alt er planlagt.

### Slik holdes det enkelt

1. **Høyst ett nytt hus per æra**, og høyst to hus som trenger spilleren samtidig. Med K og U samlet åpner flere hus i samme æra; da velger spilleren rekkefølge.
2. **Hus styrer seg selv** når de har én ansatt i hver rolle og `Manager`. Besøk gir fart, ikke redning fra straff.
3. **Hus utenfor skjermen regnes samlet:** kapasitet × tid, uten figurer. Taket på 40–60 synlige pasienter gjelder skjermen.
4. **Tre drakter per hus:** `old`, `modern`, `future`. Bare sykehuset bygges om i hver æra. Ellers blir 29 hus × 15 æraer for mye tegning.
5. **Snarvei:** en vogn fra sykehusdøra når bygda blir lang. Et enkelt bykart i menyen viser bare status: `Queue`, `Ready to build`, `OK`.
6. **Hvert hus har fem pads:** `BUILD`, `HIRE`, `TRAIN`, `UPGRADE`, `LINK`. Høyst tre vises samtidig.

### Slik vokser sykehuset synlig

| Trinn | Bygget | Det spilleren ser |
|---|---|---|
| Æra 1–2 | Matte, bål, så tak og mottak | Første vegg og første skilt |
| Æra 3–4 | Gårdsrom og sengesal | Tannhus og Almshouse langs veien |
| Æra 5–6 | Port, isolat og vaksinebord | Byen får bakgate og Prison Clinic |
| Æra 7–8 | Operasjonsstue, laboratorium, ny etasje på fasaden | Vaskeri og ambulanse knyttes til |
| Æra 9–11 | Tårn, blodbank, intensiv | Lys i flere vinduer, kjørevei, landingsplass |
| Æra 12–13 | Levende fasade | Byens hus kobles til med lysende linjer |

**Tre visuelle regler:** Sykehuset er alltid høyest og ligger i midten. Hver `LINK` tegner en synlig vei til hovedinngangen. Hver tredje oppgradering av en avdeling endrer fasaden, ikke bare et tall. Etasjer vises utenfra; spilleren går fortsatt på ett plan.

### Rekkefølge

| Trinn | Hus |
|---|---|
| M1 | Hospital, med én stengt tomt og skilt |
| M2 (æra 1–3) | + Tooth Stall som **eget lite hus**. Oppfyller kravet om minst én annen institusjon |
| M3 (æra 1–8) | + Almshouse og Prison Clinic. Så én U om tiden rekker, helst `supply_laundry` eller `ambulance` |
| Etter lansering | Én U per oppdatering, så S etter hva spillerne bruker |

**Må avklares i `01-BESLUTNINGER.md`:** tannlegen er der en avdeling i sykehuset, og andre hus er ikke med ennå. Er M1 «første spillbare versjon», må tannstedet flyttes fram dit for å følge kravet fullt ut.

## 4. Tone og verdighet

**Hovedregel:** Humoren gjelder gamle metoder, merkelige apparater og spillerens travle dag. Aldri pasienten, diagnosen, alderen, dommen eller kroppen. Person-først-språk anbefales av blant andre ICRC og APA [41].

| Sted | Gjør | Ikke gjør |
|---|---|---|
| Fengsel | Vanlig klinikk, samme behandling, navn og høflighet | Tvangsarbeid, straff, flukt, lovbrudd som tekst, penger på fanger |
| Psykisk helse | Rolig rom, valg, samtale, `person with anxiety` | «Mad», «Bedlam», tvangstrøye, sjokk som spillhandling, skrekkmusikk |
| Sikker psykiatri | Trygghet, faste folk, framgang | Farlige pasienter, celler, vold. Utelates heller enn å gjøres dårlig |
| Eldre | Hage, hobby, besøk, egne valg | Glemsomhet eller lukt som vits, dødsfall, «tømme» senger |
| Hospice | Lindring, ønsker, lys i vinduet | Teller for døde, inntekt per person, klokke, reklameknapp |
| Rus | Støtte, vaner, vei tilbake | «Addict», bilder av bruk, navn på rusmidler, tap ved tilbakefall |
| Lepra | Hjem, venner, håndverk, `people with leprosy` | «Leper», klokke, deformitet, smitteskrekk, utstøting som oppgave |
| Føde, barn | Glad og kort, familie sammen | Dødsfall, smerte, blod, vits om barseldød |

**Språk:** Historiske navn som «asylum» og «almshouse» brukes bare i `Discoveries`, med kort forklaring. `Almshouse` kan stå på skiltet i æra 4. Si ærlig at tidligere behandling kunne være tvang og urett, men la aldri spilleren utføre den. La helst en med erfaring lese tekstene for psykisk helse, rus og hospice før utgivelse.

### Aldersgrense

| Innhold | Apple, sjelden / hyppig [42] | Følge |
|---|---|---|
| Medisin og behandlingsinformasjon | 13+ / 16+ | Hold tegningen enkel og uten råd, sikt mot 13+ |
| Alkohol, tobakk, rus | 13+ / 18+ | `addiction_care` uten stoffnavn, bruk eller utstyr |
| Skrekk og frykt | 9+ / 13+ | Ingen skrekkversjon av psykiatri, isolat eller fengsel |

- PEGIs rusmerke gir alltid 16 eller 18 (r17). Om `addiction_care` uten bilder av bruk utløser det, er **ikke bekreftet**. Derfor S, og skjemaet fylles ut før huset bygges.
- Hvordan butikkene vurderer hospice, fengsel og psykiatri i et vennlig spill, er **ikke bekreftet**.
- Butikkbilder viser sykehus, tannlege og sykehjem. Ikke bruk fengsel, psykiatri eller hospice som blikkfang.
- Ikke rødt kors på ambulanse, felthus eller skip. Bruk hjerte med spire.
- Ingen reklametilbud i `hospice`, `mind_care`, `secure_mind_care` eller `addiction_care`.

## 5. Datamal

Forslag til `data/institutions.json`. Priser hører hjemme i `economy.json`, stasjoner i `stations.json` og tekster om historie i `facts.json`. Tallene er startverdier.

```json
{
  "schema": 1,
  "institutions": [
    {
      "id": "nursing_home",
      "name": "Care Home",
      "names": [
        {"name": "Almshouse", "eras": ["healing_houses", "plague_port", "anatomy_age"]}
      ],
      "from": "healing_houses",
      "release": "launch",
      "priority": "core",
      "placement": {"mode": "building", "plot": "east_1"},
      "skins": [
        {"id": "old", "from": "healing_houses"},
        {"id": "modern", "from": "miracle_drugs"},
        {"id": "future", "from": "organ_foundry"}
      ],
      "rule": {
        "type": "residents",
        "params": {"startPlaces": 4, "maxPlaces": 12, "comfortFrom": ["linen", "visit", "garden"]}
      },
      "queue": {"mode": "referral", "maxWaiting": 4, "triage": false},
      "stations": ["care_room", "garden_bench", "linen_shelf"],
      "roles": ["carer", "cleaner"],
      "items": ["linen", "remedy"],
      "hygiene": {"dirt": true, "infection": "same_as_hospital"},
      "pads": ["build", "hire", "train", "upgrade", "link"],
      "links": [
        {"from": "hospital", "to": "nursing_home", "type": "patient",
         "when": "ward_done", "share": 0.1, "effect": {"bedTime": -0.1}, "ifFull": "go_home"}
      ],
      "economyId": "nursing_home",
      "tone": {"ads": false, "timer": false, "jokes": "methods_only", "review": "standard"},
      "facts": ["early_almshouse"],
      "sources": ["https://www.almshouses.org/history-of-almshouses/"],
      "check": "source_only"
    }
  ]
}
```

`east_1`, `care_room`, `garden_bench`, `linen_shelf` og `early_almshouse` er eksempler som må opprettes i sine filer.

**Koden trenger bare noen få regeltyper:**

| `rule.type` | Brukes av |
|---|---|
| `visit` | Tann, fastlege, syn og hørsel, dyr |
| `residents` | Sykehjem, hospice, lepra, sanatorium |
| `rounds` | Fengsel, skole, vaksine |
| `steps` | Rehab, psykisk helse, rus, føde |
| `dispatch` | Ambulanse, tog, felthus |
| `supply` | Vaskeri, apotek, blodbank, lab |

Skole og forskning bruker `TRAIN` og `Discoveries`, isolat bruker smitteringen. Barnesykehus er `residents` med egen drakt, og Med Bay følger reglene i æra 14.

**Slik legges et nytt hus til:** 1) én rad her, 2) stasjoner, 3) pris, 4) tre drakter, 5) kilde og faktakort, 6) tonesjekk, 7) kjør kontrollen. Ny kode trengs bare for en ny `rule.type`.

**Kontrollen (`tools/validate-data.mjs`) bør få disse reglene:** id-er finnes, æraen er gyldig, `links` peker på ekte hus, høyst fem pads, `ifFull` er satt, og `ads` er `false` for husene i lista over.

## Kilder

Søkesammendrag hvis ikke annet står. «Lest» = lest med verktøy, delvis.

1. https://en.wikipedia.org/wiki/Basileias og https://hekint.org/2017/02/24/reconstructing-the-worlds-first-hospital-the-basiliad/
2. https://en.wikipedia.org/wiki/Ancient_Mihintale_Hospital_Complex
3. https://bjgp.org/content/67/655/81 og https://www.rcpe.ac.uk/heritage/eighteenth-century-dispensary-movement
4. https://www.almshouses.org/history-of-almshouses/ og https://www.countrylife.co.uk/architecture/almshouses-in-the-21st-century-239951
5. https://www.wikipedia.com/wiki/Workhouse_infirmary og https://www.bgs.org.uk/resources/the-elderly-and-the-workhouse
6. https://www.kff.org/medicaid/timeline/long-term-care-in-the-united-states-a-timeline/ og https://daily.jstor.org/the-trouble-with-nursing-homes
7. https://statutes.org.uk/site/the-statutes/eighteenth-century/1774-14-george-3-c-59-health-of-prisoners-act/
8. https://virtual-library.culturalservices.net/bedfordshire/vlib/0.digitised_resources/howard_digitisation_county_gaol.htm
9. https://www.unodc.org/documents/justice-and-prison-reform/UNODC_Checklist_-_Nelson_Mandela_Rules.pdf og https://pmc.ncbi.nlm.nih.gov/articles/PMC7002953
10. https://en.wikipedia.org/wiki/Bethlem_Royal_Hospital og https://slam.nhs.uk/our-history (nøyaktig stiftelsesdato er omstridt)
11. https://en.wikipedia.org/wiki/The_Retreat og https://hekint.org/2018/03/29/the-york-retreat/
12. https://www.cambridge.org/core/product/A84AA14AA02A7DC0DCC3A9528B189ED1/core-reader og https://www.wikipedia.com/wiki/Deinstitutionalization
13. https://en.wikipedia.org/wiki/Broadmoor_Hospital og https://www.nationalarchives.gov.uk/hospital-records/hospitals/3095/
14. https://rotunda.ie/history-of-rotunda-hospital/
15. https://gosh.nhs.uk/about-us/our-history/ og https://neonatology.net/gallery/hospitals/lhopital-des-enfants-malades-paris/
16. https://www.npr.org/2021/07/06/1012490871/how-a-medieval-city-dealing-with-the-black-death-invented-quarantine og https://www.history.com/articles/quarantine-black-death-medieval
17. https://etheses.durham.ac.uk/id/eprint/14018/1/Filipek_-_Front_Matter.pdf og https://archaeology.co.uk/articles/features/treating-leprosy.htm
18. https://snl.no/Sankt_J%C3%B8rgens_Hospital og https://bymuseet.no/museum/lepramuseet/?lang=en
19. https://en.wikipedia.org/wiki/Hermann_Brehmer
20. https://en.wikipedia.org/wiki/Sanatorium og https://department.va.gov/history/100-objects/089-tb/
21. https://en.wikipedia.org/wiki/History_of_pharmacy og https://www.aramcoworld.com/articles/2016/the-islamic-roots-of-modern-pharmacy
22. https://www.worldhistory.org/image/10479/roman-military-hospital-novae/ og https://www.ucl.ac.uk/~ucgajpd/medicina%20antiqua/sa_ArchaeologicalRemains.pdf
23. https://journals.gold.ac.uk/index.php/bjmh/article/download/1687/1792 og https://www.nationalarchives.gov.uk/explore-the-collection/explore-by-topic/health-and-welfare/hospital-ships
24. https://en.wikipedia.org/wiki/Hospital_train
25. https://en.wikipedia.org/wiki/History_of_the_ambulance
26. https://www.flyingdoctor.org.au/about-the-rfds/history/
27. https://paralympichistory.org.au/article/the-worlds-first-spinal-unit/
28. https://www.nps.gov/places/new-york-state-inebriate-asylum.htm og https://muse.jhu.edu/article/187121
29. https://pmc.ncbi.nlm.nih.gov/articles/PMC4781801
30. https://en.wikipedia.org/wiki/Cicely_Saunders og https://www.kcl.ac.uk/cicelysaunders/about-us/cicely-saunders
31. https://www.smithsonianmag.com/smart-news/first-ever-blood-bank-opened-80-years-ago-today-180962486/ og https://www.wbez.org/shows/wbez-news/cook-county-hospital-makes-history/fc531e36-025b-4cba-83a3-bfc79e6a870b
32. https://www.northamptongeneral.nhs.uk/About/OurHistory/History-of-Pathology.aspx og https://pathology.med.upenn.edu/node/11
33. https://en.wikipedia.org/wiki/Amy_Hughes_(administrator) og https://nursing.virginia.edu/news/flashback-school-nurses/
34. https://guinnessworldrecords.com/world-records/457581-oldest-prosthesis
35. https://en.wikipedia.org/wiki/Quinze-Vingts_National_Ophthalmology_Hospital og https://collection.sciencemuseumgroup.org.uk/people/cp61969/moorfields-eye-hospital
36. https://www.avma.org/javma-news/2011-01-01/pioneering-profession
37. https://en.wikipedia.org/wiki/Schola_Medica_Salernitana
38. https://www.pasteur.fr/en/about-us/our-dna/history og https://www.pasteur.fr/en/home/research-journal/news/130-years-ago-institut-pasteur-opened-its-doors-first-time
39. https://www.ebsco.com/research-starters/history/florence-nightingale-and-crimean-war
40. https://www.nasa.gov/mission_pages/station/research/benefits/ultrasound-scans-in-space-transform-medicine og https://ntrs.nasa.gov/api/citations/20240012964/downloads/Amos%20Paper%20with%20Figures%20and%20Legends.pdf
41. https://www.icrc.org/en/document/four-things-not-say-when-talking-about-mental-health og https://www.apa.org/monitor/2024/07/stigma-against-patients
42. Lest: https://developer.apple.com/help/app-store-connect/reference/age-ratings
