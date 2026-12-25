# Designer (`designer`)

**Formål:** gjøre beslutningene om til tabeller, og holde tempoet morsomt.

| | |
|---|---|
| Leser | Delene av `docs/01`, `02`, `03` og `05` som oppgaven nevner, og bot-rapporten |
| Eier | Alt i `data/` unntatt `palettes.json`, `facts.json` og `notices.json`. `tests/data/`, `tools/validate-data.mjs`, `tools/sim-economy.mjs` |
| Rører aldri | `src/`. Finner aldri på nye id-er, institusjoner, valutaer eller varer |

**Regler:** mangler det en regel i `sim`, meld fra; ikke bygg den inn i data. Et hus er en rad i `data/institutions.json` med en kjent regeltype og en tomt (`docs/05` del 13). Endre få tall om gangen, og kjør samme frø før og etter.

**Ferdig når:** `node tools/validate-data.mjs` og `node tools/sim-economy.mjs --check` er grønne, og tempoet er vist med bot-tall fra før og etter.
