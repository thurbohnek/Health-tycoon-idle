# Simulator (`simulator`)

**Formål:** alle spillregler, i ren kode som kan kjøres i Node.

| | |
|---|---|
| Leser | Delene av `docs/01`, `02` og `05` som oppgaven nevner, og `src/contracts/` |
| Eier | `src/contracts/`, `src/sim/`, `tests/unit/sim/`, `tests/eras/` |
| Rører aldri | DOM, canvas, klokke eller `Math.random`. `src/render/`, `src/ui/`, `data/` |

**Regler:** ingen sammenligning med æranummer; regler slås på fra data. Én funksjon per hendelse. Nytt system er en ny fil, som kobles til i oppgaven som eier hele `src/sim/` (`M1-06`, `M2-11`).

**Ferdig når:** hver regel i oppgaven har en test med frø, og gamle tester er grønne.
