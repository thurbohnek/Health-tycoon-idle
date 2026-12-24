# 17 Motor, juss og butikk

## Kort sagt

- **Motor:** behold HTML5, JavaScript, Capacitor og studio-kit. Start med canvas 2D og ferdige bilder (sprite-atlas).
- **Reserveplan:** legg all tegning bak ett lite grensesnitt. Holder ikke canvas på en rimelig Android-telefon, byttes bare tegningen til PixiJS.
- **Aldri rødt kors.** I Norge er det straffbart, også når merket bare «lett kan forveksles» med emblemet. En tannlegevakt med rødt kors, hvit tann og grønn bakgrunn nådde ikke fram i Høyesterett.
- **Opium, alkohol og tobakk kan løfte aldersgrensen mye:** hyppige referanser gir 18+ hos Apple, og PEGI-merket for rus gir alltid 16 eller 18.
- **Ingen kjøpte lootbokser og ingen straff for å være borte.** Da unngår vi PEGI 16 og 12 på de punktene.
- **Spillet er ikke en medisinsk app.** Bruk spillkategori, ingen helseråd og en kort ansvarsfraskrivelse.
- **Navn:** «Health Tycoon Idle» er ledig som eksakt navn i søkene våre, men drukner blant sykehusspill. Beste forslag: **Leech to Laser**.
- Dette er research, ikke juridisk rådgivning. Navnesøket er **ikke** en juridisk klarering.

## A. Motorvalg

### Versjon, pris og størrelse (sjekket 24.12.2026)

| Motor | Nyeste funnet | Lisens og pris | Størrelse |
| --- | --- | --- | --- |
| Vanlig canvas (Molten Mill) | Følger telefonens WebView | Ingen motorlisens | Ingen motor. Molten Mill-siden er 2,78 MB, 1,07 MB gzip [1] |
| PixiJS | 8.24.0 [2] | MIT, gratis | 920 kB, 257 kB gzip (målt) |
| Phaser | 4.3.0 [3] | MIT, gratis | 1,56 MB, 408 kB gzip (målt) |
| three.js | 0.188.0 [4] | MIT, gratis | 777 kB, 198 kB gzip (målt, to filer). Pakken leveres ukomprimert, så vi komprimerte med esbuild |
| Godot | 4.8, 10.12.2026 [5] | MIT, gratis [6] | Tom Android-app 25,29 MB* |
| Unity | 6000.7.1f1 [7]. Siste LTS vi fant er 6.3 [8] | Personal gratis under 200 000 USD i inntekt og finansiering, Pro fra 2 310 USD per år og plass [9] | Tom Android-app 31,75 MB* |
| Defold | 1.14.2, desember 2026 [10] | Gratis, ingen royalty. Selve motoren kan ikke selges videre [11] | Tom Android-app 2,56 MB* |

\* Tallene for arm64 kommer fra Defolds egen side [12], altså en part i saken. De gjelder eldre versjoner enn tabellen viser: Defold 1.13.0, Godot 4.7.1 og Unity 6.5. Ikke målt av oss.

Capacitor er på 9.2.1 [13]. Studio-kit bruker 8.5 [1]. Oppgradering hører til kitet, ikke dette spillet. Ferdig appstørrelse med Capacitor er **ikke bekreftet**.

### Egnethet (egen vurdering)

| Motor | Gjenbruk av kitet | Agenter og tester | Batteri | Passer spillet? |
| --- | --- | --- | --- | --- |
| Vanlig canvas | Alt: annonser, kjøp, sky, statistikk, live-oppdatering | Best. Ren tekst, og boten spiller i Node uten nettleser | Kan bli dyrt med mange figurer | Ja, med atlas |
| PixiJS | Alt | Svært godt, hvis simuleringen ikke kjenner Pixi | Trolig bedre ved mange figurer, ikke bekreftet | Ja, plan B |
| Phaser | Alt | Godt, men motorens scener blandes lett med spillogikken | Som PixiJS, ikke bekreftet | Mulig, men gir mye vi alt har |
| three.js | Alt | Greit. 3D-modeller er tyngre å lage og sjekke | Trolig dyrere, ikke bekreftet | Bare ved valg av 3D |
| Godot | Lite. Kitets native deler må kobles på nytt | Godt: tekstfiler og kjøring uten skjerm | Ikke bekreftet | Beste valg hvis kitet ikke fantes |
| Defold | Lite | Godt: Lua og små filer | Ikke bekreftet | Liten app, men ny verktøykjede |
| Unity | Lite | Tyngst: stor editor og mange genererte filer | Ikke bekreftet | For tungt for dette |

Vi fant ingen uavhengig batteritest som sammenligner disse motorene. Erfaringen fra Molten Mill er nyttigst: spillere klaget på batteribruk, og bedre mellomlagring kuttet nettleserens arbeid per bilde fra 42 til 15 ms i første era. Virkelig batteribruk ble ikke målt [1].

### Anbefaling

1. **Bruk samme stack, men skriv ny kode** i små moduler. Molten Mill har alt i én stor funksjon, se `04-molten-mill-teknikk.md`.
2. **Tre lag:** `sim` (ren logikk, ingen DOM), `data` (tabeller for eraer og utstyr) og `render` (tegning). Da kan agenter jobbe parallelt.
3. **Testport før innhold lages:** 60 pasienter og 15 ansatte på en ekte, rimelig Android-telefon og en eldre iPhone. Mål bildefrekvens, varme og batteri i 20 minutter.
4. **Består canvas ikke:** bytt `render` til PixiJS. Simulering, lagring, kit og tester står.
5. **Bytt ikke til Godot, Defold eller Unity** uten et konkret krav, for eksempel ekte 3D.

### Live-oppdatering

| Butikk | Regel | Følge |
| --- | --- | --- |
| Google | Forbud mot nedlastet kjørbar kode gjelder ikke JavaScript i WebView [14] | Metoden passer, men innholdet må følge reglene |
| Apple 2.5.2 | Apper kan ikke laste ned kode som innfører eller endrer funksjoner [15] | Gråsone. Bruk live til feil, balanse og innhold. Send store nye systemer i ny butikkversjon |

## B. Juss og butikk

### Røde Kors og andre symboler

| Funn | Kilde |
| --- | --- |
| Straffeloven § 166: bot eller fengsel inntil 6 måneder for uhjemlet og rettsstridig bruk av vernede kjennetegn, også merker som lett kan forveksles med dem | [16] |
| HR-2010-00816-A: rødt kors med hvit tann og bokstaver, på lysegrønn bakgrunn, kunne «lett forveksles». Frifinnelsen i lagmannsretten ble opphevet. Det er ikke det samme som en domfellelse, og vi fant ikke det endelige utfallet. Teksten «TANNLEGEVAKTEN» ved siden av hjalp ikke. Dommen gjaldt den gamle straffeloven § 328, som har samme ordlyd om forveksling. Den gjaldt et skilt og reklame, ikke et spill | [17] |
| *Prison Architect* fikk beskjed om emblemet og gjorde korset grønt. *Among Us* byttet fra rødt til blått | [18] |

| Symbol | Dom |
| --- | --- |
| Rødt kors, rød halvmåne eller rød krystall | **Forbudt** hos oss, i alle eraer, ikon, skilt, uniformer og reklame |
| Hvitt kors på rødt | Unngå. Ligner det sveitsiske flagget |
| Blå Star of Life | Unngå. Registrert sertifiseringsmerke i USA [19] |
| Grønt kors | Unngå som logo. Brukes av apotek, og reglene varierer mellom land |
| Hvitt kors på grønt | Vanlig førstehjelpsskilt (ISO 7010 E003) [20]. Greit på et førstehjelpsskrin, ikke som logo |
| Hjerte, dråpe, blad, morter, tann eller bandasje | **Bruk disse.** Lag ett eget merke som følger alle eraer |

**Automatisk vern:** la bildekontrollen stoppe kors i rødtoner, og se på alle ikoner i liten størrelse. Høyesterett la vekt på hvordan merket ser ut på avstand.

### Aldersgrense

| Innhold | Apple [21] | PEGI [22] |
| --- | --- | --- |
| Helse som tema | 9+ | Ikke eget kriterium funnet |
| Medisinsk informasjon eller behandlingsråd | Sjelden 13+, ofte 16+ | Ikke eget kriterium funnet |
| Alkohol, tobakk eller rusmidler | Sjelden 13+, ofte 18+ | 16 eller 18 med rusmerket |
| Skumle bilder | Sjelden 9+, ofte 13+ | 7, 12 eller 16 etter styrke |
| Lootbokser for penger | 9+, men 16+ i Australia | 16 (18 for sosiale kasinospill) |
| Tidsbegrensede kjøpstilbud | Ikke funnet | 12 (7 hvis kjøp er av som standard) |
| Daglige belønninger | Ikke funnet | 7, eller 12 hvis fravær straffes |

PEGI-reglene om kjøp og daglige belønninger gjelder spill sendt inn fra juni 2026 [22]. Google Plays aldersmerking gis via et skjema. Hvordan akkurat vårt innhold slår ut der, er **ikke bekreftet**.

**Mål: 9+ eller 13+ hos Apple og PEGI 7 eller 12.** Det krever:

- Smertelindring heter «Numbing Draught», «Sleeping Sponge» eller «Ether Mask». Ikke vis rus, røyking eller drikking. Et nytt navn er ikke nok alene: Apple regner også med omtale av lovlige rusmidler [21]. Om historisk medisinsk opium utløser rusmerket, er ikke bekreftet, så svar ærlig i skjemaet.
- Ingen åpne sår, blodsprut eller døde kropper. Bruk støv, stjerner, plaster og grimaser.
- Pasienter som ikke får hjelp, går skuffet hjem. De dør ikke på skjermen.
- Butikkbildene må tåle 4+, uansett spillets aldersgrense (Apple 2.3.8) [15].

### Butikkregler og helseinformasjon

| Regel | Slik gjør vi det |
| --- | --- |
| Apple 1.4.1: medisinske apper granskes strengere [15] | Velg Games, Simulation. Ikke Medical |
| Apple 1.1.6: «for entertainment purposes» redder ikke falsk informasjon [15] | Merk gamle metoder som historie, og ha kilde bak fakta |
| Apple 1.1.7: ikke tjen på aktuelle epidemier [15] | Ingen covid-merking eller kampanjer om pågående utbrudd. Lag fiktive smitter |
| Apple 4.1 og 2.3.7: ikke kopier, unikt navn, maks 30 tegn [15] | Eget navn, ikon og utseende |
| Google: alle utviklere skal fylle ut Health apps-skjemaet [23] | Gjør det, og oppgi riktig at spillet ikke har helsefunksjoner |
| Ekte merkevarer og legemiddelnavn (eget råd) | Bruk stoffgruppe eller oppdiktet navn |

**Tekst i innstillinger og ved første faktakort (forslag):**

> This is a game. Treatments are simplified and many historical methods were harmful. Nothing here is medical advice. If you need help, talk to a health professional.

Historiske kort bør ha tre felt: hva folk trodde, hva som virket, og hva vi vet nå. Ikke gi doser eller oppskrifter.

### Personvern, barn og annonser

| Tema | Status | Valg |
| --- | --- | --- |
| Norsk samtykkealder på nett | 13 år i § 5 på Lovdata [24]. Et forslag om 15 har vært på høring [25]. Vi fant ikke vedtak, og Prop. 40 L fra 18.12.2026 omtaler fortsatt 13 som gjeldende [27] | Gjør grensen til en innstilling, ikke fast kode |
| Aldersgrense for sosiale medier i Norge | Foreslått 18.12.2026, ikke vedtatt: fra 1. januar det året man fyller 16. Dataspill har ikke eget unntak, men departementet mener de fleste faller utenfor [27] | Ikke lag chat eller deling mellom spillere |
| Apple Kids | Strenge grenser for kjøp, lenker, analyse og annonser fra tredjepart [15] | **Ikke velg Kids** |
| Google-målgruppe med barn | Krever nøytral alderssperre og godkjente annonse-SDK-er for barn. Ingen personlige annonser til barn [26] | Sett 13+, og ikke markedsfør mot barn |
| Søt grafikk | Kan likevel vekke spørsmål om målgruppe (egen vurdering) | Unngå barnefigurer i annonser og «for kids» i tekst |
| Alder i kitet | `30-age.js` spør butikken bare der loven krever det. Mindreårige eller ubekreftede får ikke-personlige annonser [1] | Gjenbruk. Det er ikke en nøytral alderssperre |
| Helsedata | Spillet trenger ingen | Aldri spør om spillerens helse, og ikke bruk HealthKit |
| Annonser | Belønnet annonse passer pausene i spillet | Blokker kategorier for legemidler, slanking og mirakelkurer |

### Navn

Søkt 24.12.2026 i App Store (USA), Google Play (USA) og Steam. «Ingen treff» betyr bare at eksakt navn ikke var blant de øverste treffene. **Varemerkeregistre, domener og andre land er ikke sjekket. Dette er ikke en juridisk klarering.**

| Navn | Funn | Dom |
| --- | --- | --- |
| Health Tycoon Idle | Ikke eksakt treff. Tett på *Digital Health Tycoon*, *Hospital Empire Tycoon - Idle* og *Idle Frenzied Hospital Tycoon* | Arbeidsnavn. Beskrivende og vanskelig å huske |
| **Leech to Laser** | Ingen treff, bare laserapper | **Favoritt.** Viser hele reisen og har humor |
| **Herbs to Hospital** | Ingen treff, bare urteapper | God og mild. Sier lite om framtiden |
| **Mending Ages** | Ingen treff. *The Mending Shop* finnes | God, men kan leses som reparasjon |
| Ages of Healing | Ingen treff. Mange meditasjonsapper, og *AdVenture Ages* finnes | Middels |
| Clinic Eras | Ingen treff. *Idle Eras Bar* finnes | Tydelig, litt flat |
| Plague to Pulse | Ingen treff. *Plague Inc.* dominerer søket | Mørkere tone |
| Caveman Clinic | Ingen treff | Morsom, men låst til første era |
| Remedy Row | Ingen treff. Mange apper heter Remedy, og spillstudioet Remedy finnes | Høyere risiko |

Forkastet: *Bandage Age*, fordi appen *BandAge* finnes i begge butikker.

**Mulig butikktittel:** «Leech to Laser: Idle Hospital» (29 tegn).

## Må avklares før bygging

1. Varemerkesøk på favoritten hos Patentstyret, EUIPO og USPTO, i klassene for spill.
2. Ytelsestesten på ekte telefoner (canvas mot PixiJS).
3. Om historisk opium og alkohol skal være med. Det avgjør aldersgrensen.
4. Status for norsk samtykkealder og so-me-loven rett før lansering.

## Faktasjekk

Uavhengig kontroll 24.12.2026. Originalsidene er lest på nytt der det står «stemmer».

| Status | Punkt |
| --- | --- |
| Stemmer | Versjonene av PixiJS, Phaser, three.js, Capacitor, Godot, Unity og Defold. Størrelsen på PixiJS og Phaser er målt på nytt |
| Stemmer | Unity Pro fra 2 310 USD og grensen på 200 000 USD (grensen er lest via søk). Defold-motoren kan ikke selges videre |
| Stemmer | Straffeloven § 166 og HR-2010-00816-A, lest i lovteksten og dommen |
| Stemmer | Apple 1.1.6, 1.1.7, 1.4.1, 2.3.7, 2.3.8, 2.5.2 og 4.1, og Apples alderstabell |
| Stemmer | PEGI: rusmerket er alltid 16 eller 18, kjøpstilbud med frist 12, daglig belønning 7, straff for fravær 12 |
| Stemmer | Google: JavaScript i WebView er unntatt, alle må fylle ut helseskjemaet, nøytral alderssperre ved blandet målgruppe |
| Stemmer | `30-age.js` spør butikken bare der loven krever det. Kommentaren i filen sier at dette blir påkrevd fra januar 2027 i blant annet California og Brasil. Lovkravet er ikke sjekket |
| Stemmer | Samtykkealder 13 år i personopplysningsloven § 5 |
| Stemmer | Navn i App Store: ingen eksakte treff i USA eller Norge på Leech to Laser, Herbs to Hospital, Mending Ages eller Health Tycoon Idle. Leech to Laser gir null treff på Steam |
| Rettet | Størrelsen på three.js, versjonene bak app-størrelsene, dommens rekkevidde, lootbokser i sosiale kasinospill, råd om omdøping av rusmidler, status for norske aldersregler |
| Ubekreftet | Om historisk opium utløser rusmerket hos PEGI eller Apple |
| Ubekreftet | Hvor langt Apple lar live-oppdatering gå (2.5.2), og hvordan Google Plays skjema slår ut |
| Ubekreftet | At navnene er frie som varemerke. «From leeches to lasers» er dessuten en vanlig frase om medisinhistorie, så navnet kan være svakt som kjennetegn (egen vurdering) |
| Ikke sjekket | Star of Life, ISO 7010, sveitsisk flagg, Godot-lisensen, Unity LTS 6.3, Google Play-navn, de andre navnene i tabellen, og batteri i de ulike motorene |

*The Medieval Doctor* er under utvikling på Steam og handler om urter, pasienter og et sykehus som vokser [28]. Den bør være med i konkurrentoversikten.

## Kilder

Hentet 24.12.2026. Merket (s) er bare lest som søketreff.

1. Molten Mill Idle, lokal kildekode: `CHANGES-CLAUDE.md`, `studio-kit/`, og `04-molten-mill-teknikk.md`
2. https://registry.npmjs.org/pixi.js/latest
3. https://registry.npmjs.org/phaser/latest
4. https://registry.npmjs.org/three/latest
5. https://godotengine.org/releases/4.8/ og https://godotengine.org/blog/release/
6. https://godotengine.org/license/
7. https://unity.com/releases/editor/latest
8. https://unity.com/blog/unity-6-3-lts-is-now-available (s)
9. https://unity.com/products/pricing-updates
10. https://defold.com/blog
11. https://defold.com/license/
12. https://defold.com/product/
13. https://registry.npmjs.org/@capacitor/core/latest
14. https://support.google.com/googleplay/android-developer/answer/9888379
15. https://developer.apple.com/app-store/review/guidelines/
16. https://lovdata.no/lov/2005-05-20-28/§166
17. https://www.domstol.no/globalassets/upload/hret/avgjorelser/2010/saknr2010-253anonymisert.pdf
18. https://opiniojuris.org/2026/08/20/from-medkits-to-punk-rock-pop-culture-and-the-non-negotiable-protection-of-the-red-cross-emblem/
19. https://www.govinfo.gov/content/pkg/FR-1994-08-11/html/94-19562.htm (s) og https://www.ems.gov/faqs.html (s)
20. https://www.wikipedia.org/wiki/ISO_7010 (s)
21. https://developer.apple.com/help/app-store-connect/reference/age-ratings
22. https://pegi.info/what-do-the-labels-mean
23. https://support.google.com/googleplay/android-developer/answer/16679511
24. https://lovdata.no/lov/2018-06-15-38/§5
25. https://www.medietilsynet.no/globalassets/dokumenter/horinger/2025-horingssvar/medietilsynets-horingssvar--endringer-i-personopplysningsloven--aldersgrense-for-barns-samtykke-ved-bruk-av-informasjonssamfunnstjenester.pdf
26. https://support.google.com/googleplay/android-developer/answer/9893335
27. https://www.regjeringen.no/contentassets/4858e4380cca48eb80a9ceb95bb856b6/no/pdfs/prp202620270040000dddpdfs.pdf (kapittel 1, 4.2.5 og 12.3.6.1)
28. https://store.steampowered.com/app/4978660/
