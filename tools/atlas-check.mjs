// Sjekker formen på docs/atlas/*.json og skriver tellinger.
// Bruk: node tools/atlas-check.mjs            sjekk og tabeller
//       node tools/atlas-check.mjs --write    oppdaterer også telletabellene i docs/atlas/README.md
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'docs', 'atlas');
const KINDS = ['tool', 'machine', 'medicine', 'vaccine', 'cure', 'discovery', 'disease', 'event', 'mistake', 'practice', 'place', 'profession'];
const FIELDS = ['id', 'name_en', 'kind', 'from', 'to', 'region', 'what_no', 'game_no', 'leads_to', 'source', 'fiction'];
const THIS_YEAR = 2026;
const PERIODS = [
  ['Før 3000 f.Kr.', -Infinity, -3001], ['3000–501 f.Kr.', -3000, -501], ['500 f.Kr.–499', -500, 499],
  ['500–1499', 500, 1499], ['1500–1799', 1500, 1799], ['1800–1899', 1800, 1899], ['1900–1945', 1900, 1945],
  ['1946–1999', 1946, 1999], ['2000–i dag', 2000, THIS_YEAR],
];

const errors = [];
const entries = [];
let mergedIds = {};
for (const file of readdirSync(dir).filter((f) => f.endsWith('.json')).sort()) {
  let data;
  try { data = JSON.parse(readFileSync(join(dir, file), 'utf8')); } catch (e) { errors.push(`${file}: ugyldig JSON (${e.message})`); continue; }
  if (typeof data.domain !== 'string') errors.push(`${file}: mangler domain`);
  if (!Array.isArray(data.entries)) { errors.push(`${file}: mangler entries`); continue; }
  if (data.merged_ids) mergedIds = { ...mergedIds, ...data.merged_ids };
  for (const e of data.entries) entries.push({ file, e });
}

const byId = new Map();
for (const { file, e } of entries) {
  const at = `${file}/${e.id}`;
  const bad = (m) => errors.push(`${at}: ${m}`);
  for (const f of FIELDS) if (!(f in e)) bad(`mangler ${f}`);
  for (const f of Object.keys(e)) if (!FIELDS.includes(f)) bad(`ukjent felt ${f}`);
  if (!/^[a-z0-9_]+$/.test(e.id ?? '')) bad('id må være små bokstaver, tall og _');
  if (byId.has(e.id)) bad(`samme id finnes i ${byId.get(e.id)}`); else byId.set(e.id, file);
  if (!KINDS.includes(e.kind)) bad(`ukjent kind ${e.kind}`);
  for (const f of ['name_en', 'region', 'what_no', 'game_no', 'source']) if (typeof e[f] !== 'string' || !e[f].trim()) bad(`${f} er tom`);
  for (const f of ['from', 'to']) if (e[f] !== null && !Number.isInteger(e[f])) bad(`${f} må være heltall eller null`);
  if (e.from !== null && e.to !== null && e.from > e.to) bad('from er etter to');
  if (typeof e.fiction !== 'boolean') bad('fiction må være true eller false');
  if (e.fiction === false && e.from > THIS_YEAR) bad('ekte oppføring med startår i fremtiden');
  if (e.fiction === true && e.from !== null && e.from < THIS_YEAR) bad('fiksjon med startår i fortiden');
  if (!Array.isArray(e.leads_to)) bad('leads_to må være liste');
}
for (const { file, e } of entries) for (const t of e.leads_to ?? []) {
  if (t === e.id) errors.push(`${file}/${e.id}: peker på seg selv`);
  else if (!byId.has(t)) errors.push(`${file}/${e.id}: leads_to finnes ikke: ${t}${mergedIds[t] ? ` (slått sammen til ${mergedIds[t]})` : ''}`);
}
for (const [a, b] of Object.entries(mergedIds)) {
  if (byId.has(a)) errors.push(`merged_ids: ${a} finnes fortsatt`);
  if (!byId.has(b)) errors.push(`merged_ids: målet ${b} finnes ikke`);
}

const all = entries.map((x) => x.e);
const period = (e) => e.fiction ? 'Fremtid (fiksjon)' : e.from === null ? 'Uten sikkert år' : PERIODS.find(([, a, b]) => e.from >= a && e.from <= b)?.[0];
const cols = [...PERIODS.map((p) => p[0]), 'Fremtid (fiksjon)', 'Uten sikkert år'];
const count = (f) => all.filter(f).length;
const row = (c) => `| ${c.join(' | ')} |`;
const table = (head, rows) => [row(head), row(head.map((_, i) => (i ? '---:' : '---'))), ...rows.map(row)].join('\n');

const kindRows = KINDS.map((k) => [k, count((e) => e.kind === k)]).sort((a, b) => b[1] - a[1]);
const REGIONS = [
  ['Europa og Middelhavet', /europa|england|skottland|london|storbritannia|frankrike|paris|tyskland|berlin|italia|roma|hellas|spania|norge|sverige|danmark|nederland|sveits|østerrike|wien|russland|ukraina|belgia|bysants|middelhav|sovjet|portugal|alpene|al-andalus|córdoba|irland|sápmi|estland|sicilia|polen|lwów|tsjekk|vestfronten|dubrovnik|venezia|kurgan|\bkrim|genève|edinburgh|liverpool|belfast|preussen|kreta|(?<!new )york|rhinland/i],
  ['Nord-Amerika', /nord-amerika|\busa\b|canada|alaska|boston|new york|statene|hawaii|chicago/i],
  ['Latin-Amerika og Karibia', /latin-amerika|sør-amerika|mellom-amerika|mexico|brasil|andes|peru|cuba|karibia|argentina|panama|colombia|\brio\b|haiti|jamaica|buenos/i],
  ['Afrika', /afrika|egypt|etiopia|nigeria|rwanda|uganda|kongo|ghana|kenya|mali|zimbabwe|nubia|aleksandria|alexandria|tunis|somalia|guinea|tanzania|cape town/i],
  ['Midtøsten og Sentral-Asia', /midtøsten|mesopotamia|persia|iran|irak|islamske|bagdad|babylon|osmansk|tyrkia|anatolia|vest-asia|arabia|syria|israel|kasakh|sentral-asia|balkh/i],
  ['Sør-Asia', /sør-asia|india|pakistan|bangladesh|bombay|calcutta|sri lanka|indus|himalaya/i],
  ['Øst- og Sørøst-Asia', /(^|[^a-zæøå])øst-asia|sørøst-asia|kina|japan|korea|tibet|mongolia|vietnam|thailand|kambodsja|indonesia|java|borneo|hongkong|singapore|malaysia|mandsjuria|shanghai|manila|taiwan/i],
  ['Oseania', /oseania|australia|new zealand|aotearoa|fiji|samoa|papua|polynesia|stillehav|tasmania/i],
  ['Arktis, Antarktis, hav og rom', /arktis|antarktis|sjøs|havet|jordbane|rommet|orbit|bane|månen|mars/i],
  ['Hele verden', /hele verden|verden|mange land|overalt|globalt|tropene|jorda/i],
];
const regionRows = REGIONS.map(([n, rx]) => [n, count((e) => !e.fiction && rx.test(e.region))]);
const outside = count((e) => !e.fiction && !REGIONS.some(([, rx]) => rx.test(e.region)));
const src = (e) => /^ikke bekreftet/i.test(e.source) ? 'uten kilde' : /ikke bekreftet/i.test(e.source) ? 'kilde, men en detalj er ikke bekreftet' : /https?:/.test(e.source) ? 'nettkilde' : 'egen research-fil';
const real = all.filter((e) => !e.fiction);
const srcRows = ['nettkilde', 'egen research-fil', 'kilde, men en detalj er ikke bekreftet', 'uten kilde'].map((s) => [s, real.filter((e) => src(e) === s).length]);
const fileNames = [...new Set(entries.map((x) => x.file))];

const md = [
  `**${all.length} oppføringer**, der ${real.length} er historie eller nåtid og ${all.length - real.length} er oppdiktet fremtid.`,
  '### Etter type og periode (startår)',
  table(['Type', ...cols, 'Sum'], [
    ...kindRows.map(([k, n]) => [k, ...cols.map((c) => count((e) => e.kind === k && period(e) === c)), n]),
    ['**Sum**', ...cols.map((c) => count((e) => period(e) === c)), all.length],
  ]),
  '### Etter fil',
  table(['Fil', 'Oppføringer'], fileNames.map((f) => [`\`${f}\``, entries.filter((x) => x.file === f).length])),
  '### Etter region (uten fiksjon, en oppføring kan telle flere steder)',
  table(['Region', 'Antall'], [...regionRows, ['Traff ingen gruppe', outside]]),
  '### Kildestatus (uten fiksjon)',
  table(['Status', 'Antall'], srcRows),
].join('\n\n');

console.log(md);
const noLinks = count((e) => !(e.leads_to ?? []).length);
console.log(`\nUten leads_to: ${noLinks}. Sammenslåtte gamle id-er: ${Object.keys(mergedIds).length}.`);

if (process.argv.includes('--write')) {
  const p = join(dir, 'README.md');
  const t = readFileSync(p, 'utf8');
  const [a, b] = ['<!-- telling:start -->', '<!-- telling:slutt -->'];
  if (!t.includes(a) || !t.includes(b)) errors.push('README.md mangler tellemerkene');
  else writeFileSync(p, `${t.slice(0, t.indexOf(a) + a.length)}\n${md}\n${t.slice(t.indexOf(b))}`);
}
if (errors.length) { console.error(`\nFEIL: ${errors.length}\n- ${errors.join('\n- ')}`); process.exit(1); }
console.log('\nOK: formen stemmer.');
