#!/usr/bin/env node
// Leser tasks/tasks.json og viser hva som kan gjøres nå. Ingen avhengigheter.
//   node tools/next-tasks.mjs            klare oppgaver + kontroll av hele tavla
//   node tools/next-tasks.mjs M1-04      ferdig oppdragstekst til én agent
//   node tools/next-tasks.mjs --check    bare kontroll (til CI)
//   --file <sti>                         annen oppgavefil (til test)
// Avslutter med kode 1 ved feil i tavla.
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const fileArg = args.indexOf('--file');
if (fileArg >= 0 && !args[fileArg + 1]) { console.error('--file mangler sti'); process.exit(1); }
const boardPath = fileArg >= 0 ? resolve(args[fileArg + 1]) : join(root, 'tasks/tasks.json');
const checkOnly = args.includes('--check');
const wanted = args.find((a, i) => !a.startsWith('--') && (fileArg < 0 || i !== fileArg + 1));

const { roles, tasks } = JSON.parse(readFileSync(boardPath, 'utf8'));
const errors = [];
const byId = new Map();
const FIELDS = ['id', 'title', 'milestone', 'role', 'files', 'blockedBy', 'reads', 'accept', 'size', 'status', 'detail'];

// Mønstre: nøyaktig sti, eller mappe med /** på slutten.
const base = p => p.replace(/\*\*$/, '');
const isDir = p => p.endsWith('/**');
const covers = (outer, inner) => outer === inner || (isDir(outer) && base(inner).startsWith(base(outer)));
const overlaps = (a, b) => covers(a, b) || covers(b, a);

for (const t of tasks) {
  if (byId.has(t.id)) errors.push(`${t.id}: id brukt to ganger`);
  byId.set(t.id, t);
  for (const f of FIELDS) if (t[f] === undefined || t[f] === '') errors.push(`${t.id}: mangler ${f}`);
  if (!/^M[0-6]-\d\d$/.test(t.id) || !t.id.startsWith(t.milestone + '-')) errors.push(`${t.id}: id og milepæl passer ikke`);
  if (!['S', 'M', 'L'].includes(t.size)) errors.push(`${t.id}: ugyldig size`);
  if (!['todo', 'doing', 'done'].includes(t.status)) errors.push(`${t.id}: ugyldig status`);
  if (!['fin', 'grov'].includes(t.detail)) errors.push(`${t.id}: ugyldig detail`);
  if (!t.files?.length) errors.push(`${t.id}: eier ingen filer`);
  for (const f of t.files ?? []) {
    if (f.startsWith('/') || f.includes('..') || f.replace(/\/\*\*$/, '').includes('*')) errors.push(`${t.id}: ugyldig filmønster ${f}`);
    if (roles[t.role] && !roles[t.role].owns.some(o => covers(o, f))) errors.push(`${t.id}: ${t.role} eier ikke ${f}`);
  }
  if (!roles[t.role]) errors.push(`${t.id}: ukjent rolle ${t.role}`);
}
for (const [name, r] of Object.entries(roles)) {
  if (r.card && !existsSync(join(root, r.card))) errors.push(`rolle ${name}: finner ikke ${r.card}`);
}
for (const t of tasks) for (const b of t.blockedBy ?? []) {
  if (!byId.has(b)) errors.push(`${t.id}: blockedBy finnes ikke: ${b}`);
  else if (t.status !== 'todo' && byId.get(b).status !== 'done') errors.push(`${t.id}: er ${t.status}, men ${b} er ikke done`);
}

// Sykler
const color = new Map();
const visit = (id, path) => {
  if (color.get(id) === 2) return;
  if (color.get(id) === 1) { errors.push('sykel: ' + [...path.slice(path.indexOf(id)), id].join(' -> ')); return; }
  color.set(id, 1);
  for (const b of byId.get(id).blockedBy ?? []) if (byId.has(b)) visit(b, [...path, id]);
  color.set(id, 2);
};
for (const id of byId.keys()) visit(id, []);

// Alle forgjengere til en oppgave (tåler sykler)
const memo = new Map();
const before = id => {
  if (memo.has(id)) return memo.get(id);
  const seen = new Set(), stack = [...(byId.get(id).blockedBy ?? [])];
  while (stack.length) {
    const x = stack.pop();
    if (seen.has(x) || !byId.has(x)) continue;
    seen.add(x); stack.push(...(byId.get(x).blockedBy ?? []));
  }
  memo.set(id, seen);
  return seen;
};

// Lesestoff: fila må finnes, eller lages av en forgjenger. #2,6 = «## 2.» og «## 6.»
for (const t of tasks) for (const r of t.reads ?? []) {
  const [path, sections] = r.split('#');
  if (!existsSync(join(root, path))) {
    if (![...before(t.id)].some(b => (byId.get(b).files ?? []).some(f => covers(f, path)))) errors.push(`${t.id}: lesestoff finnes ikke: ${path}`);
  } else if (sections) {
    const heads = readFileSync(join(root, path), 'utf8').split('\n').filter(l => l.startsWith('## ')).map(l => l.slice(3));
    for (const s of sections.split(',')) {
      const start = /^(\d+|[A-Z])$/.test(s) ? s + '.' : s;
      if (!heads.some(h => h.startsWith(start))) errors.push(`${t.id}: finner ikke del «${s}» i ${path}`);
    }
  }
}

// To oppgaver uten rekkefølge kan kjøre samtidig og må ikke eie samme fil
let pairs = 0;
for (let i = 0; i < tasks.length; i++) for (let j = i + 1; j < tasks.length; j++) {
  const a = tasks[i], b = tasks[j];
  if (a.id === b.id || before(a.id).has(b.id) || before(b.id).has(a.id)) continue;
  pairs++;
  for (const x of a.files ?? []) for (const y of b.files ?? []) if (overlaps(x, y)) errors.push(`filkonflikt: ${a.id} og ${b.id} kan kjøre samtidig og eier ${x === y ? x : x + ' / ' + y}`);
}

if (errors.length) {
  console.error(`FEIL I TAVLA (${errors.length}):\n` + errors.map(e => '  - ' + e).join('\n'));
  process.exit(1);
}

const list = a => a.map(x => '  - ' + x).join('\n');
const ready = tasks.filter(t => t.status === 'todo' && t.blockedBy.every(b => byId.get(b).status === 'done'));

if (wanted) {
  const t = byId.get(wanted);
  if (!t) { console.error(`Ukjent oppgave: ${wanted}`); process.exit(1); }
  const open = t.blockedBy.filter(b => byId.get(b).status !== 'done');
  if (t.detail === 'grov') console.log('MÅ DELES OPP AV LEDEREN FØR START.\n');
  if (open.length) console.log(`IKKE KLAR. Venter på: ${open.join(', ')}\n`);
  console.log(`OPPGAVE ${t.id} (${t.milestone}, ${t.size}): ${t.title}
ROLLE: ${t.role}${roles[t.role].card ? ` (les ${roles[t.role].card} først)` : ''}
LES BARE DETTE:\n${list(t.reads.map(r => r.replace('#', '  del ')))}
DU EIER BARE:\n${list(t.files)}
FERDIG NÅR: ${t.accept}
LEVER: overlevering på maks 150 ord, se docs/06-PRODUKSJONSPLAN.md del 6. Endre ikke tasks/tasks.json.`);
  process.exit(0);
}

const count = s => tasks.filter(t => t.status === s).length;
console.log(`Tavla er ren: ${tasks.length} oppgaver, ${pairs} mulige samtidige par sjekket, ingen sykler eller filkonflikter.`);
if (checkOnly) process.exit(0);
console.log(`Ferdig ${count('done')} | i arbeid ${count('doing')} | gjenstår ${count('todo')}`);
const show = (title, rows) => rows.length && console.log(`\n${title}\n` + rows.map(t => `  ${t.id}  ${t.size}  ${t.role.padEnd(12)} ${t.title}`).join('\n'));
show('KLARE FOR AGENTER (kan kjøres samtidig):', ready.filter(t => t.role !== 'eier' && t.detail === 'fin'));
show('VENTER PÅ EIEREN:', ready.filter(t => t.role === 'eier'));
show('KLARE, MEN MÅ DELES OPP FØRST:', ready.filter(t => t.role !== 'eier' && t.detail === 'grov'));
show('I ARBEID:', tasks.filter(t => t.status === 'doing'));
