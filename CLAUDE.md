# Til agenter

**Start med `docs/00-VIS-FREM.md`.** Retningen er valgt 25.12.2026 og står øverst i `docs/research/00-KRAV-FRA-EIEREN.md`. Den vinner over alt annet. Nyeste prøve: `prototype/play3b/`, oppskrift i `docs/ideas/SPILLPROVE-3.md` og `SPILLPROVE-3B.md`. Oppgavelista og `docs/01-BESLUTNINGER.md` hører til en eldre plan, så følg dem ikke før de er skrevet om.

Bare plan, data og prøveutgaver så langt. Ingen spillkode før `M0-01` er besvart.

1. Kjør `node tools/next-tasks.mjs`. Får du en oppgave, kjør `node tools/next-tasks.mjs <id>` og les bare det den nevner.
2. `docs/01-BESLUTNINGER.md` vinner når dokumenter er uenige. Kart over resten: `README.md`. Arbeidsmåte: `docs/06-PRODUKSJONSPLAN.md`.
3. Rør bare filene oppgaven eier. Bare lederen endrer `tasks/tasks.json`.
4. Etter endring i `data/`: `node tools/validate-data.mjs` og `node tools/sim-economy.mjs --check`.

**Alltid**

- Spilltekst på engelsk, dokumenter på norsk bokmål. Id-er endres ikke.
- Ingen fakta uten kilde i `docs/research/`. Skriv `ikke bekreftet` når det er usikkert.
- Aldri rødt kors, rød halvmåne eller lignende. Ingen blod, død eller helseråd.
- Repoet kan leses av alle: ingen nøkler, navn eller andre personopplysninger.
- Kopier aldri tekst eller kunst fra andre spill. Molten Mill leses bare.
