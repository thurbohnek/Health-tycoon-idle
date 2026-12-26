# Vis frem: hva idéen er nå

Sist oppdatert 26.12.2026. Hovedsaken nå: **stedet vokser foran øynene dine.** **Prøveutgave 4 er klar.** Den bygger videre på 3b, med fire nye bygg.

## Idéen

- **Du starter med ett bål.** Bålet får en hytte rundt seg. Hytta blir et hus, huset blir større, og det kommer flere hus med andre behandlinger. Til slutt er alt ett stort sted.
- **Bålet flytter seg aldri.** Midt i sykehuset står fortsatt ilden du begynte med.
- **Rytmen er som i Molten Mill:** gjør det selv, få hjelp, kjøp bedre utstyr, løs det som er rødt, bygg større. Så om igjen.
- **Hvert kjøp skal synes:** en person, en seng, en maskin eller en vegg. Gammelt utstyr byttes ut på samme sted.
- **Du ser bare neste bygg.** Det som kommer etter, vises ikke. Kartet viser bare det du har gjort.
- **Du kan fortsatt velge hvordan stedet jobber**, og bytte når du vil. Men veksten er hovedsaken.
- **Bål, hytte, sykehus og tannlege er eksempler**, ikke en fast liste.

## Prøveutgave 4

**Åpne [prototype/play4/index.html](../prototype/play4/index.html).** De sju filene som heter `pics-` må ligge i samme mappe. Spillet har tolv bygg og tar omtrent 42 minutter. `Skip ahead` hopper til neste bygg.

| Bålet | Huset | Hold for å lære |
|---|---|---|
| ![Bålet](../prototype/play4/shots/01-fire.png) | ![Huset](../prototype/play4/shots/02-house.png) | ![Hold for å lære](../prototype/play4/shots/12-hold-to-learn.png) |

**Disse bildene avslører de siste byggene:** [rommene](../prototype/play4/shots/09-mega-rooms.png) og [hele stedet](../prototype/play4/shots/11-mega-outside.png).

Dette er nytt:

- **Fire bygg til.** Sykehuset vokser fra ett bygg til en hel by for helse. Rommene er nye, og alle er i bruk.
- **Hold fingeren på noe, så får du vite hva det er.** Det gjelder folk, utstyr, rom og knapper. Trykk en gang til for å lukke.
- **Pengene følger tiden.** Folk betaler på nye måter etter hvert som stedet vokser.
- **Dra for å se deg rundt, og knip for å zoome.** Trykk på ansiktet i kanten for å komme tilbake.
- **Lagret spill fra 3b blir med.** Var du ferdig der, fortsetter du med neste bygg.

## Hva vi har testet

Alt er testet av skript på en datamaskin.

- Hele spillet går å fullføre, og vi fant ingen feil som stopper det.
- De to første nye byggene er omtrent like tunge å tegne som det siste bygget i 3b. De to siste er tyngre, mest når du zoomer ut.
- Om det går jevnt på telefonen din, er `ikke bekreftet`.
- Ingen har hørt på lyden.
- Bygg 2 er noen sekunder kortere enn planen. Bygg 9 kan bli litt for langt på en liten skjerm.

## Neste steg

1. **Du prøver den på telefonen.** Spill gjerne videre fra 3b.
   Hakker det, så trykk `Menu`, `Settings` og `Show speed`, og send et skjermbilde. Se særlig etter det i de to siste byggene.
2. Vi retter det du sier.
3. Når dette føles bra, velger vi sammen hva som kommer etterpå.

## Dette trenger vi svar på

1. **Går det jevnt i de to siste byggene?** Hvis ikke, tegner vi færre ting der når du zoomer ut.
2. **Er det fortsatt gøy etter bygg 8?** Hvert av de nye byggene varer i fire til fem minutter. Vi anbefaler å beholde det til du har prøvd.
3. **Er tekstene passe lange når du holder på noe?** Vi anbefaler å holde dem korte.

## Les mer

- [Oppskriften på prøveutgave 4](ideas/SPILLPROVE-4.md), som bygger på [3b](ideas/SPILLPROVE-3B.md). **Avslører alle byggene.**
- [Behandlingsløpene i alle epokene](ideas/BEHANDLINGSLOP.md). **Avslører hele spillet.**
- [Atlaset](atlas/README.md): 1307 ideer om sykdommer, redskaper, yrker, kurer og feilgrep.
- Eldre prøver: [utgave 3b](../prototype/play3b/index.html), [utgave 3](../prototype/play3/index.html), [utgave 2](../prototype/play2/index.html), [gå selv](../prototype/ways/a-walk.html) og [kartet](../prototype/ways/d-web.html).
