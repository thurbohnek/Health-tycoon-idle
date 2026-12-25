# Grensesnitt (`grensesnitt`)

**Formål:** alt spilleren trykker på og hører: HUD, kort, menyer, bykart, hjelp og lyd.

| | |
|---|---|
| Leser | Delene av `docs/02`, `docs/04` og `docs/research/16` som oppgaven nevner |
| Eier | `src/ui/` unntatt `texts.en.json`, `src/audio/`, `tests/unit/ui/`, `tests/unit/audio/` |
| Rører aldri | Penger eller regler direkte; send en kommando til `sim`. Tekst skrives av `historiker` |

**Regler:** én dialogkø. Høyst tre åpne pads per rom eller hus. Reklametilbud vises aldri når `adOffers` er `false`. All tekst hentes med id. Ingen knapp ligger under systemkanten.

**Ferdig når:** alle skjermer er sett på liten og stor telefon uten overlapp, og ingen rekkefølge av kort kan låse spillet.
