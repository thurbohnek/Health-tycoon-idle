## Kort sagt

- **Sju milepæler, M0–M6.** Hver har en port. Ingen går videre uten bevis, og eieren har siste ord.
- **Tavla er `tasks/tasks.json`:** 143 oppgaver. M0–M2 er delt fint opp. M3–M5 er grove og deles først når porten før er bestått.
- **Én kommando viser hva som kan gjøres nå:** `node tools/next-tasks.mjs`. Den stopper også sykler, manglende avhengigheter og to oppgaver som eier samme fil samtidig.
- **Åtte roller, ikke åtte agenter hele tiden.** Start bare de rollene som har en klar oppgave.
- **Hver fil har én eier om gangen.** Den som lager noe, godkjenner det aldri selv.
- **Tokens spares ved å lese lite:** agenten får bare delene av dokumentene som oppgaven nevner.
- **Første steg er eierens:** svar på `M0-01` (telefoner og privat repo). `M2-01` (navn, omfang og borte-inntekt) kan også avklares nå. Så lages en kast-prototype før noe annet spill bygges.
- **Sykehuset vokser i hver milepæl, og husene kommer ett om gangen.** M1 har `Tooth Tent`, M2 `Tooth Stall`, lansering alle fire kjernebygg.
- **Ingen datoer eller kostnader er anslått.** S, M og L sier noe om omfang, ikke tid.

`(05)` betyr `docs/05-TEKNIKK.md`. Mappene følger del 3 der.

## 1. Milepæler og porter

| # | Innhold | Ferdig når | Oppgaver |
|---|---|---|--:|
| M0 Teknikk | Kast-prototype og moroprøve. Byggeskjelett, kjerne, 60 pasienter og 15 ansatte på et kart i bystørrelse, prøvescene på telefon | Minst tre av fem vil spille prototypen videre. Minst 30 bilder/s i 20 min på ekte, rimelig Android uten plagsom varme. Ellers byttes tegningen til PixiJS og M0 måles på nytt | 12 |
| M1 Første spillbare del | Æra 1 og skiftet til æra 2. Sykehuset utvides synlig, og `Tooth Tent` står på egen tomt | Boter klarer det. Fem nye spillere når `HIRE Healer` uten hjelp, og minst fire kan si hva som står fast | 22 |
| M2 MVP | Æra 1–3, sykehus med fem avdelinger, `Tooth Stall` som bygges, bemannes og oppgraderes, bykart, gjentatte oppdrag, lagring, to videoer, kjøp | Dag 1 ≥ 30 % og nok spillere når æra 2 og 3. Eieren setter grensen før testen. Minst 500 nye spillere | 35 |
| M3 Lansering | Æra 4–8 i to bølger, `Outbreak`, `New Clinic`, `Almshouse`/`Care Home`, `Prison Clinic` og `Dental Clinic`. Etterpå hus H1–H9 og æra 9–12 | Dag 7 ≥ 6 % med æra 1–6 (`M3-35`). Bot og ekte spillere kommer gjennom. Eieren godkjenner slipp | 55 |
| M4 Fremtid | Æra 13–14 med `Med Bay` | Mange nok når æra 12 | 8 |
| M5 Slutten | Æra 15, `The Living Ship` | Slutten, `New Worlds` og `Begin Again` virker | 8 |
| M6 Drift | Faste runder: les tall, velg høyst tre endringer, vedlikehold. «Senere»-husene velges her | Gjentas. Lederen lager nye oppgaver hver runde | 3 |

**Rekkefølgen i M3:** æra 4–6 med `Almshouse` og `Prison Clinic` → dag 7-måling → 7–8 med `Dental Clinic` → lansering → H1–H2 → 9–10 → H3–H4 → 11–12 → H5–H9. Hver husgruppe er grove oppgaver som lederen deler per hus, for hvert hus slippes alene.

Vil eieren heller lansere med æra 1–12, gjør lederen dette: `M3-15` venter på `M3-14`, `M3-22` på `M3-21`, og `M3-29`, `M3-30` og `M3-31` på `M3-28`. `M3-44` venter på `M3-43`, og `M3-50` på `M3-49`. Tavla er prøvd slik og er ren.

### Slik lages et hus

| Rolle | Leverer | Egen fil |
|---|---|---|
| `designer` | Rad, stasjoner, pris, tomt | `data/institutions.json` med flere |
| `simulator` | Bare hvis regeltypen mangler | `src/sim/institutions/rules/` |
| `grafiker` | Drakter, nær og fjern | `src/render/houses/<id>/` |
| `historiker` | Tekst med kilde, tonesjekk | `texts.en.json`, `facts.json` |
| `plattform` | Lagring og sammensetting | `src/app/`, `src/save/` |
| `tester` | Nær, fjern, fullt, ubemannet, hoppet over | `docs/porter/` |

Teknikken står i (05) del 13. Husene er ført i `docs/01-BESLUTNINGER.md` del 4.

**Hvor kommer 500 spillere fra?** Betalt trafikk er ikke et mål. `M2-31` lager en plan med lenke fra Molten Mill, korte `Then / Now`-videoer og forhåndsregistrering. Får vi under 500, er tallene bare en retning.

## 2. Slik går arbeidet

```text
Eieren svarer → leder deler ut → spesialister jobber samtidig → plattform setter sammen
      ↑                                                              ↓
  leder: port  ←  eieren prøver på telefon  ←  tester prøver på nytt ←┘
```

Mønsteret er hentet fra oppskriften eieren viste til [1]: leder med spesialister, og oppgaver som åpnes når forgjengeren er ferdig. Vi legger til fileierskap og egen testrolle.

| Fra oppskriften [1] | Hos oss |
|---|---|
| Leder med spesialister | `leder` og sju roller i `agents/` |
| Oppgaver med `blockedBy` | `tasks/tasks.json` i git, så tavla overlever økta |
| Arbeidere som tar oppgaver selv | Brukes ikke. Lederen deler ut, så to aldri tar samme fil |
| Innboks og melding til alle | Kort overlevering. Aldri fellesmelding, fordi den går til hver enkelt agent [1] |
| Kontroll som eget steg | `tester` på hver port |

**Største bredde i M2:** etter `M2-03` og `M2-20` er tolv oppgaver klare samtidig. Kjør likevel bare 3–5 om gangen (del 4).

## 3. Roller

| Rolle | Eier | Kort |
|---|---|---|
| `leder` | Tavla og `docs/` | [leder](../agents/leder.md) |
| `designer` | `data/`, balanse | [designer](../agents/designer.md) |
| `simulator` | `src/contracts`, `src/sim` | [simulator](../agents/simulator.md) |
| `grafiker` | `src/render`, paletter, butikkbilder | [grafiker](../agents/grafiker.md) |
| `grensesnitt` | `src/ui`, `src/audio` | [grensesnitt](../agents/grensesnitt.md) |
| `historiker` | Spilltekst, `facts.json`, `notices.json`, butikktekst | [historiker](../agents/historiker.md) |
| `plattform` | `src/app`, `src/save`, `src/kit`, bygg | [plattform](../agents/plattform.md) |
| `tester` | `bots`, kontroller, `docs/porter` | [tester](../agents/tester.md) |

Nøyaktige mapper står under `roles` i tavla og kontrolleres av skriptet. En oppgave eier ofte bare én undermappe. Én forskjell er valgt med vilje: `tester` eier botene, så den som setter prisene ikke også lager prøven.

## 4. Én agent eller mange?

Anthropic oppgir at systemer med mange agenter brukte rundt 15 ganger så mange tokens som vanlig chat, og at de fleste kodeoppgaver har mindre som virkelig kan gjøres samtidig enn research [2]. Dokumentasjonen til Claude Code anbefaler å starte med 3–5 agenter, og sier at to som endrer samme fil, skriver over hverandre [3].

| Situasjon | Bruk |
|---|---|
| Kontrakter, bygg, sammensetting, æraskifte | **Én** agent |
| En feil med ukjent årsak | **Én** som finner årsaken først |
| Liten retting (S) uten andre klare oppgaver | **Én**, gjerne i lederens økt |
| Ulike mapper, ferdig dataformat, egne tester | **3–5** samtidig |
| Æragrafikk eller historietekst | Én per æra, etter at første æra er godkjent |
| Nytt hus med kjent regeltype | Data først, så grafikk og tekst samtidig |
| Research med mange kilder | Mange, men hver får eget spørsmål og ordgrense |
| Kontroll av en port | Én ny `tester` uten forhistorie. To bare ved penger, lagring eller personvern |

**Skaler opp bare når alle fire er sanne:** formatet er låst, filene overlapper ikke, hver oppgave har egen prøve, og lederen rekker å lese svarene.

## 5. Spar tokens

1. Gi agenten teksten fra `node tools/next-tasks.mjs M1-04`. Den har rolle, lesestoff, filer og krav.
2. Les bare de oppgitte delene. `docs/01-BESLUTNINGER.md#6,7` betyr del 6 og 7.
3. Trengs mer, les `Kort sagt` først. Åpne hele filen bare hvis svaret mangler.
4. Søk etter navn før du åpner kodefiler. Les kontrakten, ikke koden bak.
5. Store logger skrives til fil. Overleveringen har bare kommandoen og feillinjene.
6. Lederen leser overleveringen, ikke hele samtalen.
7. Ny oppgave i en annen mappe betyr ny agent. Retting av samme oppgave går til samme agent.
8. Enkelt søk kan gå til en mindre modell. Kontrakter, `sim` og porter får den sterkeste.
9. Samme feil to ganger: stopp. Lederen skriver oppgaven om i stedet for å sende flere agenter.
10. Research gjøres ikke på nytt. Funn som mangler, legges i riktig fil med kilde.

## 6. Overlevering

Høyst 150 ord, alltid slik:

```text
OPPGAVE: M1-04   STATUS: ferdig | delvis | stoppet
ENDRET: filer, én linje per fil
BEVIS: kommando -> resultat, eller skjermbilde
VALG: høyst tre valg jeg tok, med grunn
NESTE MÅ VITE: høyst tre punkter
UTENFOR MITT: feil jeg så, men ikke rørte (fil og linje)
IKKE PRØVD: det som gjenstår å kontrollere
```

| Felt | Regel |
|---|---|
| `BEVIS` | Mangler det, er oppgaven ikke ferdig |
| `UTENFOR MITT` | Lederen lager ny oppgave til eieren. Ingen retter i andres filer |
| `stoppet` | Si hva som mangler og hvem som kan svare. Ikke gjett |

## 7. Regler for tavla

| Regel | Hvorfor |
|---|---|
| Bare lederen endrer `tasks.json` | Ellers blir den selv en filkonflikt |
| `todo` → `doing` → `done` | `done` settes når prøven i `accept` er kjørt av en annen enn den som laget det |
| `fin` kan startes, `grov` må deles | Delene får egne filer, krav og avhengigheter |
| L startes aldri direkte | Del til S eller M først |
| En port som feiler, åpner oppgavene igjen | Lederen lager `må rettes`-oppgaver som porten venter på |
| Én arbeidsgren per oppgave | Lederen slår sammen, én om gangen, når testene er grønne |
| Eierens oppgaver gjøres av eieren | Ingen agent svarer, slipper i butikk eller godkjenner for ham |

**Lederens runde**

1. `node tools/next-tasks.mjs`
2. Velg 3–5 klare oppgaver, sett `doing`, og kjør skriptet igjen.
3. Send ut én oppdragstekst per agent.
4. Ta imot, la en annen prøve, slå sammen, sett `done`.
5. Gi eieren én kort status: ferdig, neste og høyst tre spørsmål.

## 8. Størrelser

| | Betyr |
|---|---|
| S | Ett tema, få filer, én enkel prøve |
| M | Én mappe eller ett system med tester. Én agent klarer det i én økt |
| L | For stort for én agent. Må deles |

## 9. Risiko

| Risiko | Tidlig tegn | Tiltak |
|---|---|---|
| Telefonen klarer ikke folkemengden | `M0-08` under 30 bilder/s | Bytt bare tegnemotor. Ikke lag æragrafikk før porten |
| Ventetid på eieren stopper alt | Skriptet viser bare `VENTER PÅ EIEREN` | Data og `sim` for M1 kan starte etter `M0-05`, uten å vente på telefontesten |
| Mange agenter gjentar samme feil | Like funn i to æraer | Godkjenn én æra først |
| Grønne tester, kjedelig spill | Folk slutter i æra 1 | Moroprøve med fem personer i `M0-12`, før M1. Ekte spillere igjen i `M1-19` |
| Byen vokser over hodet på én utvikler | Et hus krever egen kode | Ett hus per slipp. Mangler regeltypen, lages den før tegningen. Kutt husnivåer og pynt først |
| Husene stjeler oppmerksomhet fra sykehuset | Spillere bygger hus, men ikke `EXPAND` | Sykehuset først: husnivå følger etasjene. Se etter det i `M1-19` og `M2-29` |
| Lagring ryker ved oppdatering | Gammel lagring åpner ikke | Eksempellagringer fra hver utgave |
| Dokumentene spriker | To ulike tall | `01-BESLUTNINGER.md` vinner. Lederen retter det andre |

## 10. Skriptet er prøvd

Kjørt 24.12.2026: 143 oppgaver, 587 mulige samtidige par, ingen feil. Vi ødela også en kopi med vilje. Skriptet fanget sykel, ukjent avhengighet, delt fil, delt mappe, manglende lesestoff, feil eier og gal status.

**Det sjekker ikke** om en agent faktisk holder seg til filene sine. Det skal `tools/check-boundaries.mjs` og lederens gjennomgang gjøre fra `M0-04`.

## Kilder

Lest 24.12.2026.

1. Claude Code Swarm Orchestration: https://gist.github.com/kieranklaassen/4f2aba89594a4aea4ad64d753984b2ea (bygger på en eldre versjon, 2.1.19. Kommandoene kan ha endret seg)
2. Anthropic, multi-agent research system: https://www.anthropic.com/engineering/multi-agent-research-system
3. Claude Code, agent teams: https://code.claude.com/docs/en/agent-teams

Lokalt: `docs/01-BESLUTNINGER.md`, `docs/02-SPILLDESIGN.md`, `docs/05-TEKNIKK.md`, research 04, 14, 16, 17 og 18. Resten er egne valg.
