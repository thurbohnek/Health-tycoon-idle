#!/usr/bin/env node
// Sjekker innholdsdatabasen i data/. Ingen avhengigheter.
// Bruk: node tools/validate-data.mjs [datamappe] [researchmappe] [--release N]
//   --release N  stopper hvis noe som vises som historie i æra 1–N bare har kilde og ikke er kontrollert
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const relAt = args.indexOf('--release');
const releaseTo = relAt < 0 ? 0 : Number(args.splice(relAt, 2)[1]);
if (relAt >= 0 && !(releaseTo >= 1 && releaseTo <= 15)) { console.error('--release trenger et æranummer 1–15'); process.exit(1); }
const dataDir = resolve(args[0] ?? join(root, 'data'));
const researchDir = resolve(args[1] ?? join(root, 'docs/research'));

// Faste id-er fra docs/01-BESLUTNINGER.md. Endres bare når den filen endres.
const ERAS = 'stone_age first_clinics classical_world healing_houses plague_port anatomy_age ether_soap germ_lab miracle_drugs scanner_age genome_ai organ_foundry nano_clinic red_clinic living_ship'.split(' ');
const OPENS = {
  departments: { treatment: 1, pharmacy: 1, reception: 2, hygiene: 2, school: 2, dental: 3, ward: 4, isolation: 5, prevention: 6, surgery: 7, diagnostics: 8, blood_bank: 9, intensive_care: 10, day_clinic: 11, organ_lab: 12 },
  items: { remedy: 1, waste: 2, tool: 3, linen: 4, vaccine: 6, sample: 8, blood: 9, part: 10 },
  roles: { healer: 1, porter: 1, cleaner: 2, maker: 2, dentist: 3, carer: 4, surgeon: 7, tech: 8 },
  ranks: { helper: 1, trained: 1, qualified: 3, specialist: 6 },
};
const ENUM = {
  tier: ['simple', 'medium', 'hard'],
  triage: ['red', 'yellow', 'green'],
  ailmentKind: ['person', 'world'],
  stationKind: ['treat', 'make', 'sort', 'clean', 'train', 'diagnose'],
  basis: ['history', 'trial', 'plausible', 'fiction', 'game'],
  evidence: ['supported', 'recorded', 'inferred', 'none'],
  outcome: ['cures', 'eases', 'comforts', 'prevents'],
  origin: ['maker', 'wash', 'patient', 'any'],
  target: ['dirt', 'infection', 'outbreak', 'tool', 'linen', 'waste', 'mood', 'resistance', 'water'],
  look: ['none', 'fog', 'germs'],
  check: ['confirmed', 'caveat', 'source_only'],
  release: ['mvp', 'launch', 'update'],
};
const MIN = { ailments: 4, treatments: 4, stations: 3, hygiene: 1, facts: 2 };
const MAX = { name: 26, short: 13, title: 30, text: 120, rule: 40 };
const MAX_PADS_MVP = 6; // stasjoner med egne pads i en MVP-æra
const BANNED = /\b(red cross|red crescent|red crystal|star of life|opium|poppy|cocaine|morphine|heroin|cannabis|alcohol|wine|beer|leper|licensed|died|dead|killed|dosage)\b/i;
const MONEY_KEY = /price|cost|coin|income|payout|fee/i;

const errors = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);

function load(file, ...keys) {
  let json;
  try {
    json = JSON.parse(readFileSync(join(dataDir, `${file}.json`), 'utf8'));
  } catch (e) {
    err(`${file}.json`, `kan ikke leses (${e.message})`);
    json = {};
  }
  if (json.schema !== 1) err(`${file}.json`, 'schema må være 1');
  return keys.map((k) => {
    if (Array.isArray(json[k])) return json[k];
    err(`${file}.json`, `mangler listen "${k}"`);
    return [];
  });
}

const [eras] = load('eras', 'eras');
const [ailments] = load('ailments', 'ailments');
const [treatments] = load('treatments', 'treatments');
const [items, variants] = load('items', 'items', 'variants');
const [departments, stations] = load('stations', 'departments', 'stations');
const [ranks, roles, courses] = load('staff', 'ranks', 'roles', 'courses');
const [eraRules, measures] = load('hygiene', 'eraRules', 'measures');
const [facts] = load('facts', 'facts');
const [notices] = load('notices', 'notices');

const LISTS = { eras, ailments, treatments, items, variants, departments, stations, ranks, roles, courses, measures, facts, notices };

// 1. Unike id-er, gyldig format
const maps = {};
for (const [list, rows] of Object.entries(LISTS)) {
  maps[list] = new Map();
  for (const row of rows) {
    if (!/^[a-z][a-z0-9_]*$/.test(row.id ?? '')) err(list, `ugyldig id "${row.id}"`);
    if (maps[list].has(row.id)) err(list, `id "${row.id}" finnes to ganger`);
    maps[list].set(row.id, row);
  }
}

const at = (id) => ERAS.indexOf(id) + 1;
const arr = (v) => (Array.isArray(v) ? v : []);
const inEra = (row, era) => arr(row?.eras).includes(era);
const oneOf = (where, field, value, allowed) => {
  if (!allowed.includes(value)) err(where, `${field} "${value}" er ikke en av ${allowed.join(', ')}`);
};
// Slår opp alle id-er i feltet. Manglende felt og ukjente id-er er feil.
function refs(where, field, ids, list) {
  if (!Array.isArray(ids)) { err(where, `${field} må være en liste`); return []; }
  return ids.flatMap((id) => {
    const hit = maps[list].get(id);
    if (!hit) err(where, `${field} viser til ukjent ${list} "${id}"`);
    return hit ? [hit] : [];
  });
}
const ref = (where, field, id, list) => refs(where, field, [id], list)[0];

function checkEras(where, row) {
  if (!arr(row.eras).length) err(where, 'mangler eras');
  for (const e of arr(row.eras)) if (!at(e)) err(where, `ukjent æra "${e}"`);
  if (new Set(arr(row.eras)).size !== arr(row.eras).length) err(where, 'samme æra står to ganger');
}

// 2. Faste lister
if (eras.map((e) => e.id).join() !== ERAS.join()) err('eras', 'id-er eller rekkefølge avviker fra 01-BESLUTNINGER.md');
for (const [list, expected] of Object.entries(OPENS)) {
  for (const id of Object.keys(expected)) if (!maps[list].has(id)) err(list, `mangler "${id}"`);
  for (const row of LISTS[list]) {
    if (!(row.id in expected)) err(list, `"${row.id}" står ikke i 01-BESLUTNINGER.md`);
    else if (at(row.from) !== expected[row.id]) err(`${list}.${row.id}`, `skal åpne i æra ${expected[row.id]}`);
  }
}

// 3. Kilder
const research = existsSync(researchDir)
  ? readdirSync(researchDir).filter((f) => f.endsWith('.md')).map((f) => readFileSync(join(researchDir, f), 'utf8')).join('\n')
  : null;
if (research === null) err('research', `finner ikke ${researchDir}`);
// Hele lenken må stå i researchen, ikke bare starten av en lengre lenke.
const known = new Set();
for (const m of (research ?? '').matchAll(/https?:\/\/[^\s|<>"»\]]+/g)) {
  let u = m[0];
  known.add(u);
  while (/[.,;:)]$/.test(u)) known.add(u = u.slice(0, -1));
}
function checkSources(where, sources, required) {
  if (!Array.isArray(sources)) return err(where, 'sources må være en liste');
  if (required && !sources.length) err(where, 'mangler kilde');
  for (const url of sources) {
    if (!/^https?:\/\/\S+$/.test(url)) err(where, `ugyldig lenke "${url}"`);
    else if (research !== null && !known.has(url)) err(where, `kilden står ikke i docs/research: ${url}`);
  }
}
let sourceOnly = 0;
function checkBasis(where, row) {
  if (row.check === 'source_only') {
    sourceOnly += 1;
    const first = Math.min(...(row.eras ?? [row.era]).map(at));
    if (first <= releaseTo) err(where, `slippsperre: check er source_only, men raden vises som historie i æra ${first}`);
  }
  oneOf(where, 'basis', row.basis, ENUM.basis);
  const sourced = ['history', 'trial', 'plausible'].includes(row.basis);
  checkSources(where, row.sources, sourced);
  if (sourced) oneOf(where, 'check', row.check, ENUM.check);
  else if ('check' in row) err(where, 'check hører bare til rader med kilde');
  if ('evidence' in row) {
    oneOf(where, 'evidence', row.evidence, ENUM.evidence);
    if ((row.basis === 'history') === (row.evidence === 'none')) err(where, `evidence "${row.evidence}" passer ikke med basis "${row.basis}"`);
  }
  // Ekte metode som også brukes i fremtiden: spillet må vite hvor fiksjonen starter.
  const future = eras.filter((e) => e.fiction && inEra(row, e.id)).map((e) => e.id);
  const wants = row.basis === 'history' ? future[0] : undefined;
  if (row.fictionFrom !== wants) err(where, wants ? `mangler fictionFrom "${wants}"` : 'fictionFrom hører bare til historie som fortsetter i fremtiden');
  if (row.basis === 'fiction' && row.sources?.length) err(where, 'fiksjon skal ikke ha kilder');
}

// 4. Hver liste
for (const e of eras) {
  const w = `eras.${e.id}`;
  if (e.order !== at(e.id)) err(w, 'order er feil');
  oneOf(w, 'release', e.release, ENUM.release);
  const opened = Object.keys(OPENS.items).filter((i) => OPENS.items[i] === e.order);
  if (arr(e.newItems).join() !== opened.join()) err(w, `newItems skal være [${opened}]`);
  for (const s of [...refs(w, 'keyStations', e.keyStations, 'stations'), ...refs(w, 'bottleneckStation', [e.bottleneckStation], 'stations')])
    if (!inEra(s, e.id)) err(w, `stasjonen "${s.id}" finnes ikke i denne æraen`);
}
for (const i of items) oneOf(`items.${i.id}`, 'origin', i.origin, ENUM.origin);
for (const v of variants) {
  const w = `variants.${v.id}`;
  checkEras(w, v);
  const item = ref(w, 'item', v.item, 'items');
  if (!item) continue;
  for (const e of arr(v.eras)) {
    if (at(e) < at(item.from)) err(w, `varen "${item.id}" er ikke åpnet i ${e}`);
    if (['maker', 'wash'].includes(item.origin) && !stations.some((s) => inEra(s, e) && arr(s.makes).includes(v.id)))
      err(w, `ingen stasjon lager den i ${e}`);
  }
}
for (const s of stations) {
  const w = `stations.${s.id}`;
  checkEras(w, s);
  oneOf(w, 'kind', s.kind, ENUM.stationKind);
  const dep = ref(w, 'department', s.department, 'departments');
  const role = ref(w, 'role', s.role, 'roles');
  for (const e of arr(s.eras)) {
    if (dep && at(e) < at(dep.from)) err(w, `avdelingen "${dep.id}" er ikke åpnet i ${e}`);
    // I æra 1 gjør spilleren jobben selv til rollen maker åpner i æra 2.
    if (role && at(e) < at(role.from) && !(e === 'stone_age' && s.kind === 'make')) err(w, `rollen "${role.id}" finnes ikke i ${e}`);
  }
  if (s.replaces !== undefined) {
    const old = ref(w, 'replaces', s.replaces, 'stations');
    if (old && at(old.eras?.[0]) > at(s.eras?.[0])) err(w, `kan ikke avløse nyere "${old.id}"`);
  }
  if (s.makes !== undefined) refs(w, 'makes', s.makes, 'variants');
}
// Skiltet over en pad har plass til 13 tegn.
for (const [w, r] of [...stations.map((s) => [`stations.${s.id}`, s]), ...roles.flatMap((r) => arr(r.titles).map((t) => [`roles.${r.id}`, t]))])
  if (r.name?.length > MAX.short && !r.short) err(w, `"${r.name}" er over ${MAX.short} tegn og mangler short`);
for (const a of ailments) {
  const w = `ailments.${a.id}`;
  checkEras(w, a);
  oneOf(w, 'tier', a.tier, ENUM.tier);
  oneOf(w, 'triage', a.triage, ENUM.triage);
  oneOf(w, 'kind', a.kind, ENUM.ailmentKind);
  if (typeof a.dental !== 'boolean') err(w, 'dental må være true eller false');
  if (!a.sign) err(w, 'mangler sign');
  for (const e of arr(a.eras)) {
    if (!treatments.some((t) => inEra(t, e) && arr(t.ailments).includes(a.id))) err(w, `kan ikke behandles i ${e}`);
    if (!ranks.some((r) => at(r.from) <= at(e) && arr(r.treats).includes(a.tier))) err(w, `ingen rang tar "${a.tier}" i ${e}`);
  }
}
for (const t of treatments) {
  const w = `treatments.${t.id}`;
  checkEras(w, t);
  checkBasis(w, t);
  oneOf(w, 'outcome', t.outcome, ENUM.outcome);
  // Spillet skal ikke si at noe kurerte uten at kilden sier det.
  if (t.outcome === 'cures' && t.basis === 'history' && t.evidence !== 'supported') err(w, `outcome "cures" krever evidence "supported", ikke "${t.evidence}"`);
  const ail = refs(w, 'ailments', t.ailments, 'ailments');
  const sts = refs(w, 'stations', t.stations, 'stations');
  const needs = refs(w, 'needs', t.needs, 'variants');
  const diag = refs(w, 'diagnosis', t.diagnosis, 'stations');
  if (!ail.length) err(w, 'mangler ailments');
  for (const s of sts) if (!['treat', 'clean'].includes(s.kind)) err(w, `"${s.id}" kan ikke behandle`);
  for (const s of diag) if (s.kind !== 'diagnose') err(w, `"${s.id}" er ikke en undersøkelse`);
  for (const e of arr(t.eras)) {
    if (!ail.some((a) => inEra(a, e))) err(w, `ingen av plagene finnes i ${e}`);
    if (!sts.some((s) => inEra(s, e))) err(w, `ingen stasjon i ${e}`);
    for (const item of new Set(needs.map((v) => v.item)))
      if (!needs.some((v) => v.item === item && inEra(v, e))) err(w, `mangler vare av typen "${item}" i ${e}`);
    // Undersøkelse før behandling er regelen fra æra 8.
    if (diag.length && at(e) >= 8 && !diag.some((s) => inEra(s, e))) err(w, `ingen undersøkelse i ${e}`);
  }
  for (const [kind, rows] of [['stasjonen', sts], ['varen', needs], ['undersøkelsen', diag], ['plagen', ail]])
    for (const r of rows) if (!arr(t.eras).some((e) => inEra(r, e))) err(w, `${kind} "${r.id}" brukes aldri`);
}
for (const v of variants) {
  if (['waste', 'sample'].includes(v.item)) continue; // oppstår av drift og undersøkelser
  if (!treatments.some((t) => arr(t.needs).includes(v.id))) err(`variants.${v.id}`, 'brukes ikke av noen behandling');
}
for (const r of roles) {
  const w = `roles.${r.id}`;
  for (const e of ERAS.slice(at(r.from) - 1)) {
    const n = arr(r.titles).filter((t) => inEra(t, e)).length;
    if (n !== 1) err(w, `skal ha nøyaktig ett navn i ${e}, har ${n}`);
  }
}
for (const r of ranks) for (const t of arr(r.treats)) oneOf(`ranks.${r.id}`, 'treats', t, ENUM.tier);
for (const c of courses) {
  const w = `courses.${c.id}`;
  if (!at(c.era)) err(w, `ukjent æra "${c.era}"`);
  checkBasis(w, c);
  for (const r of refs(w, 'roles', c.roles, 'roles')) if (at(r.from) > at(c.era)) err(w, `rollen "${r.id}" er ikke åpnet`);
  const school = ref(w, 'taughtAt', c.taughtAt, 'stations');
  if (school && (school.kind !== 'train' || !inEra(school, c.era))) err(w, `"${school.id}" er ikke en skole i ${c.era}`);
  for (const s of refs(w, 'unlocks', c.unlocks, 'stations')) if (!inEra(s, c.era)) err(w, `"${s.id}" finnes ikke i ${c.era}`);
}
for (const m of measures) {
  const w = `measures.${m.id}`;
  checkEras(w, m);
  checkBasis(w, m);
  for (const t of arr(m.targets)) oneOf(w, 'targets', t, ENUM.target);
  if (!arr(m.targets).length) err(w, 'mangler targets');
  const sts = refs(w, 'stations', m.stations, 'stations');
  if (sts.length) for (const e of arr(m.eras)) if (!sts.some((s) => inEra(s, e))) err(w, `ingen stasjon i ${e}`);
}
if (eraRules.map((r) => r.era).join() !== ERAS.join()) err('eraRules', 'skal ha én regel per æra, i rekkefølge');
for (const r of eraRules) oneOf(`eraRules.${r.era}`, 'look', r.look, ENUM.look);
for (const f of facts) {
  const w = `facts.${f.id}`;
  if (!at(f.era)) err(w, `ukjent æra "${f.era}"`);
  oneOf(w, 'check', f.check, ENUM.check);
  if (f.check === 'source_only') err(w, 'faktakort må være kontrollert');
  if (f.check === 'caveat' && !f.note) err(w, 'forbehold krever note');
  checkSources(w, f.sources, true);
  if (!arr(f.links).length) err(w, 'mangler links');
  for (const id of arr(f.links)) {
    const hits = ['stations', 'treatments', 'measures'].map((l) => maps[l].get(id)).filter(Boolean);
    if (!hits.length) err(w, `links viser til ukjent "${id}"`);
    else if (!hits.some((h) => inEra(h, f.era))) err(w, `"${id}" finnes ikke i ${f.era}`);
  }
}

if (!notices.some((n) => n.id === 'not_medical_advice' && ['first_start', 'discoveries', 'settings'].every((p) => arr(n.shownAt).includes(p)))) err('notices', 'ansvarsfraskrivelsen mangler eller vises ikke alle tre steder');

// 4b. economy.json må bruke de samme stasjonene, avdelingene og rollene
const padStations = {};
{
  let eco = { eras: [], staff: {} };
  try { eco = JSON.parse(readFileSync(join(dataDir, 'economy.json'), 'utf8')); } catch (e) { err('economy.json', `kan ikke leses (${e.message})`); }
  if (eco.eras.map((e) => e.id).join() !== ERAS.join()) err('economy.json', 'æraene avviker');
  for (const list of ['roles', 'ranks']) for (const r of arr(eco.staff[list])) if (OPENS[list][r.id] !== r.fromEra) err(`economy.${list}.${r.id}`, 'ukjent id eller feil fromEra');
  for (const e of eco.eras) {
    const pads = new Set();
    for (const b of arr(e.keyBuildings)) {
      const w = `economy.${e.id}.${b.id}`;
      const s = ref(w, 'keyBuildings', b.id, 'stations');
      if (s && !inEra(s, e.id)) err(w, 'nøkkelbygget finnes ikke i denne æraen');
      pads.add(b.id);
    }
    for (const st of arr(e.steps)) {
      const w = `economy.${e.id}.${st.id}`;
      ref(w, 'department', st.department, 'departments');
      if (st.role) ref(w, 'role', st.role, 'roles');
      if (st.station === null && st.id === 'supply') continue; // bæring har ingen egen stasjon
      const s = ref(w, 'station', st.station, 'stations');
      if (!s) continue;
      if (!inEra(s, e.id)) err(w, `stasjonen "${s.id}" finnes ikke i denne æraen`);
      if (s.department !== st.department) err(w, `"${s.id}" står i ${s.department}, ikke ${st.department}`);
      if (st.role && s.role !== st.role) err(w, `rollen er ${st.role}, men "${s.id}" har ${s.role}`);
      if (arr(e.keyBuildings).some((b) => b.id === s.id) && st.build !== s.id) err(w, `"${s.id}" er nøkkelbygg, så steget må ha build`);
      pads.add(s.id);
    }
    padStations[e.id] = pads.size;
    const info = maps.eras.get(e.id);
    if (info?.release === 'mvp') {
      if (pads.size > MAX_PADS_MVP) err(`economy.${e.id}`, `${pads.size} stasjoner med pads, maks ${MAX_PADS_MVP} i MVP`);
      if (!(info.activeGoal?.event && info.activeGoal.count > 0 && info.activeGoal.text?.length <= 40)) err(`eras.${e.id}`, 'mangler gyldig activeGoal');
    }
  }
}

// 5. Hver æra er komplett
const summary = [];
for (const e of ERAS) {
  const count = {
    ailments: ailments.filter((a) => inEra(a, e)).length,
    treatments: treatments.filter((t) => inEra(t, e)).length,
    stations: stations.filter((s) => inEra(s, e)).length,
    hygiene: measures.filter((m) => inEra(m, e)).length,
    facts: facts.filter((f) => f.era === e).length,
  };
  for (const [k, min] of Object.entries(MIN)) if (count[k] < min) err(e, `har ${count[k]} ${k}, trenger minst ${min}`);
  const dental = ailments.filter((a) => a.dental && a.kind === 'person' && inEra(a, e)).length;
  if (!dental) err(e, 'mangler tannplage');
  for (const d of departments) if (at(d.from) <= at(e) && !stations.some((s) => s.department === d.id && inEra(s, e))) err(e, `avdelingen "${d.id}" står tom`);
  if (!courses.some((c) => c.era === e)) err(e, 'mangler kurs');
  for (const i of items) if (at(i.from) <= at(e) && !variants.some((v) => v.item === i.id && inEra(v, e))) err(e, `varen "${i.id}" har ikke utseende`);
  summary.push({ æra: e, ...count, 'med pads': padStations[e], dental, roller: roles.filter((r) => at(r.from) <= at(e)).length });
}

// 6. Språk, lengde og ingen økonomitall. "note" vises ikke i spillet.
(function walk(value, path) {
  if (typeof value === 'string') {
    if (!/https?:/.test(value) && BANNED.test(value)) err(path, `ord som ikke skal i spillet: "${value.match(BANNED)[0]}"`);
    if (/[æøåÆØÅ]/.test(value)) err(path, 'spilltekst skal være engelsk');
    const key = path.split('.').pop();
    if (MAX[key] && !path.startsWith('data.notices') && value.length > MAX[key]) err(path, `${value.length} tegn, maks ${MAX[key]}`);
    return;
  }
  if (!value || typeof value !== 'object') return;
  for (const [k, v] of Object.entries(value)) {
    if (k === 'note') continue;
    if (MONEY_KEY.test(k)) err(path, `feltet "${k}" hører hjemme i økonomifilen`);
    walk(v, `${path}.${v?.id ?? k}`);
  }
})({ ...LISTS, eraRules }, 'data');

if (errors.length) {
  console.error(`FEIL: ${errors.length}\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.table(summary);
console.log(`Har kilde, men er ikke uavhengig kontrollert: ${sourceOnly} rader (check: source_only)`);
console.log(`OK: ${Object.entries(LISTS).map(([k, v]) => `${v.length} ${k}`).join(', ')}`);
