## Kort sagt

- **Bruk Molten Mill sin inntektsmodell, men uten fullskjermreklame ved lansering:** frivillig video, ett engangskjøp (2× inntekt for alltid) og ingen betalt valuta, lootboks eller abonnement. Molten Mill har kode for fullskjermreklame på gode øyeblikk; kjøpet fjerner den.
- **Markedet er delt:** nedlastinger på mobil falt 7,2 % i 2025, men hybrid-casual økte kjøpsinntektene 20 %. Nye spill må holde på folk, ikke bare bli lastet ned.
- **Vanlig spill beholder lite:** median er litt under 4 % etter 7 dager og ca. 0,7-0,8 % etter 30. Mål for oss: 35 / 8 / 2,5 % (dag 1 / 7 / 30, vårt valg).
- **Ikke kjøp trafikk ved lansering.** Vårt regnestykke gir noen få cent i reklameinntekt per installasjon. En installasjon i Nord-Amerika kostet i snitt $1,68 i 2025.
- **Regn i ventetid, ikke i penger:** kostnad ×1,35-1,55 per nivå, og hver ny epoke skal gjøre flaskehalsen raskere og så flytte den.
- **«Ny klinikk» (prestige):** kvadratrot av inntekten i denne runden, som i Molten Mill. Først når spilleren har sett flere epoker.
- **Søk:** «hospital» og «doctor» er fulle av store spill. Vinkelen er sykehus + historie. Søkevolum er ikke bekreftet.
- **Juridisk risiko:** EUs forslag til Digital Fairness Act (11.11.2026) vil forby betaling for fremgang overfor barn. Et advokatfirma mener at nesten alle spill med aldersgrense under 18 trolig rammes. «2× inntekt» må derfor vurderes på nytt hvis det blir vedtatt.

**Merking:** *Kilde* = tall med lenke. *Kode* = lest i Molten Mill. *Anslag* = vår vurdering, må testes.

## Økonomi: formler

| Del | Formel eller praksis | Type |
|---|---|---|
| Pris på neste nivå | `pris = grunnpris × vekst^nivå`. AdVenture Capitalist sin limonadebod: vekst 1,07 | [Kilde](https://www.gamedeveloper.com/design/the-math-of-idle-games-part-i) |
| Molten Mill | Vekst 1,2-1,9 per nivå. Tidlige spor mest 1,5-1,65, sene spor ofte 1,2-1,42. Tak på 6-30 nivåer. Noen spor har faste pristrinn | Kode |
| Prestige | Oftest kvadratrot eller kubikkrot. Kvadratrot: ca. 3-4× forrige runde for å doble. Kubikkrot: ca. 8× | [Kilde](https://www.gamedeveloper.com/design/the-math-of-idle-games-part-iii) |
| Molten Mill «New Mill» | `poeng = floor(sqrt(inntekt i dette verket / 8 mrd.))`, der inntekten er regnet om til faste «designdollar». Nullstilles for hvert verk. Hvert poeng gir +50 % inntekt | Kode |
| Borte-inntekt i Molten Mill | Tak 2, 4, 6, 8, 12 timer. Andel 30-60 % av vanlig inntekt. Begge kan oppgraderes. Krever minst to hjelpere og over 60 s borte | Kode |

**Hvorfor høyere vekst enn 1,07?** 1,07 passer når man kjøper hundrevis av nivåer med trykk. Her går man til et felt, så hvert kjøp må merkes.

| Vekst per nivå | Pris etter 10 nivåer | Passer til |
|---|---|---|
| 1,07 | 2× | Trykkespill |
| 1,35 | 20× | Billige forbedringer: bære, gå, benker |
| 1,5 | 58× | Hovedutstyr og kurs |
| 1,6 | 110× | Sterke, få nivåer: maskiner |

**Tommelfingerregel (utregnet):** Har en epoke seks spor, alle med vekst 1,5, må hvert nivå gi ca. 7 % mer samlet inntekt for at ventetiden skal stå stille (1,07^6 ≈ 1,5). Gir det 5 %, øker ventetiden ca. 12 % per runde. Bruk dette til å stille inn, og la en robot spille gjennom, slik Molten Mill gjør.

### Foreslått modell (anslag)

| Del | Forslag |
|---|---|
| Inntekt | `behandlede per minutt × honorar × kvalitet × omdømme` |
| Behandlede per minutt | Laveste av: innsjekk, behandler, seng, medisin, renhold. Dette er den synlige flaskehalsen |
| Kø | Full kø stopper nye pasienter. Ingen straff i penger, bare tapt mulighet |
| Kurs for ansatte | Vekst 1,5. Gir fart, og hvert tredje nivå en ny ferdighet |
| Hygiene | Ikke skatt. Gir færre tilbakefall og dermed ledige senger |
| Ny epoke | Honorar ca. ×6-10, priser litt mer |
| Start | Første oppgradering innen 30 s, første ansatt innen 3 min |
| Tid mellom kjøp | 10-20 s først, 1-3 min i en vanlig økt, maks 10 min aktiv venting |
| Epokelengde | Første 15-20 min, senere 1-3 timer fordelt på flere dager |
| Borte-tak | Start på 2 t, opp til 12 t. Aldri tap eller døde pasienter mens man er borte |
| Prestige | Første gang etter ca. 3-5 dager. Behold bok over oppdagelser og pynt |

Døgneksempel: 8 timer borte med 40 % andel tilsvarer 3,2 timer full drift. Tre økter på 8 minutter er 24 minutter. Borte-inntekten kan altså bli langt større enn spillingen. Derfor bør den kunne kjøpe *nivåer*, mens *ny epoke* også krever et mål man gjør selv, for eksempel 50 behandlede.

## Marked 2025-2026

| Funn | Tall | Kilde |
|---|---|---|
| Mobilspill, kjøp i app | $81,75 mrd. i 2025 (+1,3 %) | [Sensor Tower](https://gamedevreports.substack.com/p/sensor-tower-state-of-gaming-2026) |
| Nedlastinger | 50,41 mrd. (-7,2 %) | Samme |
| Nye spill på Google Play | Over 150 000 (+45,9 %) | Samme |
| Hybrid-casual, kjøpsinntekt | +20 %, eneste segment med tydelig vekst | Samme |
| Visninger av belønnet reklame | 17,7 % av alle visninger, +53,9 % | Samme |
| Simulering, 1. halvår 2026 | Ca. $1,1 mrd., svak vekst. Farming er rundt halvparten | [AppMagic](https://appmagic.rocks/research/casual-report-H12026/) |
| Topp 50 arcade idle, oktober 2024 | $6,3 mill. den måneden | [Udonis/AppMagic](https://www.blog.udonis.co/mobile-marketing/mobile-games/arcade-idle) |

Eksempler i sjangeren, iOS i USA, 3. kvartal 2025 ([Sensor Tower](https://sensortower.com/blog/2025-q3-ios-top-5-idler%20games-units-us-602ae7fb241bc16eb874f8e1)):

| Spill | Ukeinntekt, topp | Nedlastinger per uke, slutten av september |
|---|---|---|
| My Perfect Hotel | $42,8K | 28,5K |
| Chainsaw Juice King | $41,2K (tidlig september) | Ikke oppgitt |
| Pizza Ready! | $15,5K | Ca. 42K |

Reklameinntekt er trolig ikke med her (ikke bekreftet). Nyere tall for hvor mye arcade idle tjener på reklame mot kjøp fant vi ikke.

## Hvor lenge blir spillerne?

16 262 mobilspill, alle sjangre, tall for 2025 ([GameAnalytics 2026](https://investgame.net/wp-content/uploads/2026/01/2026-01-27-2026-mobile-pc-benchmarks_compressed.pdf), [sammendrag](https://gamedevreports.substack.com/p/gameanalytics-mobile-and-pc-game)):

| Mål | Median | Topp 25 % | Topp 10 % | Vårt mål (anslag) |
|---|---|---|---|---|
| Dag 1 | Ca. 22 % | Litt over 30 % | 40 % | 35 % |
| Dag 7 | Litt under 4 % | 6-7 % | 11-12 % | 8 % |
| Dag 30 | 0,69-0,79 % | 1,6-1,8 % | Ikke funnet | 2,5 % |
| Øktlengde | 3,1-3,5 min | 5,2 min | 8 min | 6-8 min |
| Økter per dag | 3,8-3,9 | 5,3-5,7 | 9,6 | 3-5 |

- **Idle for seg:** topp 25 % hadde 39,4 % dag 1, 21 min spilletid og 6 min økt. Tallene er fra [2020](https://wnhub.io/news/marketing/item-3203), altså gamle.
- **Første økt avgjør:** snittet er 1,65 økter på installasjonsdagen ([Adjust](https://gamedevreports.substack.com/p/adjust-gaming-app-insights-report)). Første epokeskifte bør derfor komme i første økt, eller i det minste være synlig.

## Inntekter

| Kilde | Anbefaling | Begrunnelse |
|---|---|---|
| Video: 2× i 10 min | Ja, stables til 2 t | Finnes i Molten Mill |
| Video: doble borte-inntekt | Ja, etter minst 10 min borte | Finnes i Molten Mill |
| Video: hasteleveranse av medisin | Test, maks få ganger om dagen | Passer handlingen. Aldri selg med sykdom, død eller skyld |
| Fullskjermreklame | Av ved lansering. Test senere på én liten gruppe | Reklame er største klage hos konkurrentene (se fil 01) |
| 2× inntekt for alltid | Ja, ca. $4,99-6,99 (anslag) | Ett tydelig kjøp. Tar også bort fullskjermreklame |
| Utseendepakke | Senere, fast pris | Uniformer og bygg gir ingen fordel |
| Sesongpass, abonnement, betalt valuta, lootboks | Nei | Krever stadig nytt innhold og gir mer juridisk ansvar |

- **Idle og video hører sammen:** Appodeal målte 73,2 belønnede videoer per bruker i idle, Android, juni 2024-januar 2025 ([omtale](https://appdevelopermagazine.com/mobile-casual-benchmarks-report-2025/)). Tidsrommet per bruker er ikke oppgitt i omtalen.
- **Google ber om naturlige pauser** for fullskjermreklame. For spill uten nivåer, som idle, må utvikleren selv vise skjønn og ikke forstyrre spillingen. Belønnet video spilleren velger selv, rammes ikke ([Google](https://support.google.com/googleplay/android-developer/answer/12271244?hl=en)).
- **Reklamepris spriker:** leverandører oppgir ca. $13-30 per 1000 belønnede visninger i USA. Appodeal målte ca. $13,6 (iOS) og $9,0 (Android) i Nord-Amerika, 4. kvartal 2024. Bruk egne AdMob-tall.

### Butikkavgift

| Butikk | Avgift |
|---|---|
| Apple | 15 % for små utviklere, under $1 mill. i året. Man må melde seg inn ([Apple](https://developer.apple.com/app-store/small-business-program/)) |
| Google (EØS, UK, USA fra 30.6.2026) | 10 % av første $1 mill. + 5 % ved Google-betaling ([Google](https://support.google.com/googleplay/android-developer/answer/16954621?hl=en)) |

### Regnestykke for reklame (anslag)

Forutsetning: 2 videoer per aktiv dag og $3-12 per 1000 visninger, blandet over land.

| Tilfelle | Resultat |
|---|---|
| 1000 daglige spillere | $180-720 i måneden |
| Én installasjon, median spill (ca. 2,0 aktive dager på 30 dager) | $0,01-0,05 |
| Én installasjon, topp 25 % (ca. 2,6 aktive dager) | $0,02-0,06 |

Kjøp kommer i tillegg. Selv 2 % kjøpere à $5 gir bare ca. $0,08 mer per installasjon etter avgift.

## Etikk og regler

| Regel for spillet | Hvorfor |
|---|---|
| Vis ekte pris, aldri nedtelling eller falsk rabatt | EUs forbrukermyndigheter reagerte på tidspress i Star Stable ([CMS](https://cms.law/en/gbr/legal-updates/level-up-compliance-video-games-industry-in-the-spotlight-again-for-consumer-law-compliance)) |
| Ingen betalt valuta eller tilfeldig kjøp | Forslaget til Digital Fairness Act stiller egne krav til begge ([Pinsent Masons](https://www.pinsentmasons.com/out-law/analysis/digital-fairness-act-proposal-puts-video-game-monetisation-models-in-focus)) |
| Alt kan nås gratis, uten kunstig vegg | Forslaget nevner kunstige hindre og gratisvei som er en illusjon. Det er ikke vedtatt. Utkastet gir 12 måneders overgang etter vedtak ([MoFo](https://www.mofo.com/resources/insights/261217-game-changer-eu-digital-fairness-act)) |
| Oppgi riktig aldersgruppe, og ikke lag barnlig butikkgrafikk | Google har egne krav når barn er målgruppe ([Google](https://support.google.com/googleplay/android-developer/answer/9893335?hl=en)) |
| Ikke gi inntrykk av medisinske råd | Apple ser strengere på medisinske apper med mulig feil informasjon ([Apple 1.4.1](https://developer.apple.com/app-store/review/guidelines/)) |

## Synlighet i butikkene

Eget søk i Apples åpne søk, USA, 24.12.2026. Tallet er median antall vurderinger blant inntil 10 treff. Det viser konkurranse, **ikke søkevolum**, og rekkefølgen kan avvike fra App Store.

| Søk | Median | Vurdering |
|---|---|---|
| dentist games | 54 261 | Svært hardt, mye barnespill |
| hospital game / doctor games | 25 348 / 28 181 | Svært hardt |
| evolution tycoon | 10 558 | Middels |
| idle history | 6 603 | Blandede treff, svak konkurranse på tema |
| hospital tycoon | 3 462 | Mulig, riktig publikum |
| idle hospital | 2 124 | **Beste kjerneord** |
| plague doctor | 1 159 | Godt sideord, blandede treff |
| history of medicine | 2 234 | Mest fagapper. Lite spillkonkurranse, ukjent etterspørsel |

| Felt | Grense | Forslag |
|---|---|---|
| Navn | 30 tegn i begge butikker | `<Navn>: Idle Hospital` |
| Undertittel, iOS | 30 tegn | `Medicine Through the Ages` |
| Nøkkelord, iOS | 100 tegn, ikke gjenta ord fra navnet | `tycoon,doctor,dentist,clinic,nurse,medieval,plague,surgery,history,evolution,ancient,patient` |
| Kort tekst, Google | 80 tegn | `Run a hospital from the Stone Age to the future. Heal, upgrade, discover!` |

- **Egne produktsider på iOS:** opptil 70, og de kan knyttes til nøkkelord ([Apple](https://developer.apple.com/app-store/custom-product-pages/)). Lag tre: pest/middelalder, tannlege, fremtid.
- **Bilder:** vis samme rom i tre epoker, fra ekte spill.
- **Ikke skriv «Free» eller «No Ads» i navnet på Google Play** ([Google](https://support.google.com/googleplay/android-developer/answer/13393723?hl=en)).

## Få spillere alene

Installasjon kostet i snitt $0,56 globalt i 2025 (+30 %), $0,53 i Europa og $1,68 i Nord-Amerika ([Adjust](https://gamedevreports.substack.com/p/adjust-gaming-app-insights-report)). Tall for hvor mange nye spillere et vanlig mobilspill får, fant vi ikke. Regn likevel med en rolig start.

| Prioritet | Tiltak | Kostnad |
|---|---|---|
| 1 | Kryssreklame i Molten Mill, ett diskret kort | Gratis |
| 2 | Korte videoer: «slik ble tannpine behandlet i år 1350», så samme rom i dag | Tid |
| 3 | Forhåndspåmelding og test på Google Play | Gratis |
| 4 | Presse og miljøer for medisinhistorie, museer | Tid |
| 5 | Betalt test, $100-200, bare for å måle ikon og video | Lite |
| 6 | Utgiver, hvis dag 1 er over 40 % og dag 7 over 12 % | Deler inntekt |

Kortvideo har støtte, men ikke bevis: en soloutvikler av et daglig gåtespill meldte rundt 1000 brukere uten reklamekjøp, med TikTok-karuseller som viktigste kanal ([PocketGamer.biz](https://www.pocketgamer.biz/how-a-solo-creator-scaled-a-daily-game-to-1000-users-without-writing-a-single-line-of-code)).

## Anbefaling og stoppunkter

1. **Lag de tre første epokene først**, med kjøpet og de to videoene fra studio-kit.
2. **Mål:** dag 1 / 7 / 30, tid til første ansatt, epoke der folk slutter, videoer per aktiv dag, andel kjøpere.
3. **Gå videre** når dag 1 er minst 30 % og dag 7 minst 6 % med minst 500 nye spillere. Under 22 % / 4 %: rett første økt før det lages flere epoker.
4. **Ikke skaler betalt trafikk** før målt inntekt per installasjon er høyere enn prisen.
5. **Sjekk Digital Fairness Act igjen** før lansering. Ha et bryteralternativ der kjøpet bare fjerner reklame og gir utseende.

## Faktasjekk

Uavhengig kontroll 2026-12-24 mot kildesidene og Molten Mill-koden.

| Påstand | Resultat |
|---|---|
| Molten Mill: 2× i 10 min, stables til 2 t, dobling etter 10 min borte, tak 2-12 t, andel 30-60 % | Bekreftet i koden. Krav om to hjelpere **lagt til** |
| Molten Mill: vekst 1,5-1,9 og tak 8-23 | **Rettet:** 1,2-1,9 og 6-30 (73 spor med vekstfaktor) |
| Molten Mill: prestige av samlet inntekt | **Rettet:** bare inntekten i dette verket teller, og den nullstilles |
| Molten Mill uten fullskjermreklame | **Rettet:** koden har det på gode øyeblikk. Om det er slått på nå, er ikke sjekket |
| 1,07 i AdVenture Capitalist; kvadratrot 3-4×, kubikkrot 8× | Bekreftet |
| Sensor Tower-tallene (81,75 mrd., -7,2 %, +20 %, 17,7 %) | Bekreftet i sammendraget |
| GameAnalytics: dag 1/7/30, øktlengde, økter per dag | Bekreftet i sammendrag og rapport |
| GameAnalytics: 600-900 nye spillere i måneden | **Fjernet:** tallet gjelder PC-spill, ikke mobil |
| Adjust: $0,56, $0,53, $1,68 og 1,65 økter | Bekreftet i sammendraget |
| AppMagic, Udonis, Sensor Tower-spilltabellen, Appodeal 73,2, idle-tall fra 2020 | Bekreftet |
| Google 10 % + 5 %, Apple 15 %, 70 produktsider, «No Ads» i navn | Bekreftet hos Google og Apple |
| Google om idle og fullskjermreklame | **Rettet:** skjønn, ikke et absolutt krav |
| Reklamepris $15-30 | **Rettet:** nedre ende er lavere |
| Digital Fairness Act, 11.11.2026 | Bekreftet hos to advokatfirmaer. Rekkevidden er **presisert** |
| Median i App Store-søk | **Oppdatert** for seks søk. Tallene hopper mellom målinger, så bruk rangeringen |
| Regnestykkene for reklame og vekst | Regnet på nytt, stemmer |

**Fortsatt ubekreftet**

- Om et engangskjøp av 2× inntekt regnes som «pay-to-progress». Forslaget gjelder kjøp som er, eller fremstilles som, nødvendige for fremgang. MoFo nevner betalte boosts som mulig eksempel. Dette krever juridisk vurdering.
- Søkevolum, reklameandel i arcade idle, ferske idle-tall og alle rader merket «anslag».

**Ikke sjekket:** originalrapportene fra Sensor Tower og Adjust, EUs egen lovtekst, Apple 1.4.1, Googles regler for barn, tegngrensene i butikkene, og Molten Mill sine egne spilltall.

## Kilder

Alle hentet 2026-12-24. Lenker står ved tallene. Forbehold:

- Sensor Tower og Adjust er lest gjennom sammendrag hos GameDev Reports, ikke i originalrapportene.
- Reklamepriser: [MAF](https://maf.ad/en/blog/rewarded-ads-stats/) og [Playio](https://blog.playio.co/mobile-game-ecpm-benchmarks-2026). Begge selger reklametjenester.
- Star Stable-saken og Digital Fairness Act er lest hos advokatfirmaer, ikke i EUs egen tekst.
- Molten Mill: `src/1_core.js`, `src/3_sim.js`, `src/6b_money.js` (bare lest).
- **Ikke bekreftet:** søkevolum, reklameandel i arcade idle, virkning av borte-tak på hvor lenge folk blir, og ferske tall for idle alene.

## Penger gjennom historien (til spillteksten i `prototype/play4`)

Lagt til 2026-12-26. Brukes i «hold for å se hva det er».

- **Mynter:** De første myntene ble trolig laget i Lydia, i dagens Tyrkia, rundt 650 f.Kr. De var av elektrum og hadde fast vekt. Kilde: [British Museum, opphavet til myntene](https://www.britishmuseum.org/explore/themes/money/the_origins_of_coinage.aspx) og [teksten til pengesalen](https://www.britishmuseum.org/sites/default/files/2021-05/Money_Gallery_LPG_2020_Room_68.pdf).
- **Kassaapparat:** James og John Ritty i Dayton, USA, fikk patent på et mekanisk kassaapparat 4. november 1879. Kilde: [Smithsonian](https://www.si.edu/object/nmah_694231) og [Wikipedia om James Ritty](https://en.wikipedia.org/wiki/James_Ritty).
- **Betaling med kort og telefon:** ikke bekreftet årstall, så spillet nevner ingen.
- Oppgjør ved døren (steg 9) og lystråder til bålet (steg 10 og 11) er oppdiktet.
