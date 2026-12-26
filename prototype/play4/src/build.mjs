// node build.mjs  ->  ../index.html (stages 0-7 inside) and ../pics-8.js ... (one for each stage from 8 on; the page fetches them by relative path)
//   Paints every picture beforehand in Chromium (Playwright) and puts them into the page as WebP. What has not changed since last time
//   is taken from a cache in the temp folder (BAKE_CACHE=... to choose another).  --fresh forgets the cache, --only=people,equip3 paints just those (for trying out).
//   --out=folder puts the result somewhere else, --extra=a.js,b.js adds files of code (sorted in by name, like 42-try.js): only for trying things out.
//   PLAYWRIGHT=... when the module lies somewhere else.
import { readFileSync as r, writeFileSync as w, readdirSync, mkdirSync, existsSync, rmSync } from 'node:fs';
import { dirname, join, basename } from 'node:path'; import { fileURLToPath } from 'node:url'; import { createHash } from 'node:crypto'; import { tmpdir } from 'node:os'; import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const d = dirname(fileURLToPath(import.meta.url)) + '/', b64 = f => r(d + 'fonts/' + f).toString('base64'), arg = k => (process.argv.find(a => a === '--' + k || a.startsWith('--' + k + '=')) || '').split('=')[1] ?? (process.argv.includes('--' + k) ? '1' : ''), t0 = Date.now(), log = s => console.log(((Date.now() - t0) / 1000).toFixed(0).padStart(4) + ' s  ' + s);
/* the small doors in the drawing files through which the ready-made pictures come in. Stops when a place is not found */
const HOOKS = {
  '30-buildings.js': [
    ['b = { t: [], draw, S };', 'b = { t: [], draw, S, key: key.slice(key.indexOf("|") + 1), box };'],
    ['function putBig(c, b, x, y, view) {', 'function putBig(c, b, x, y, view) { if (PIC.on) return PIC.big(c, "big|" + b.key, b.box, b.draw);'],
    ['const LIVE = {};', 'const LIVE = window.LIVE_ || (window.LIVE_ = {});']],
  '32-ground.js': [['function flames(c, x, y, s, t) {', 'function flames(c, x, y, s, t) { if (PIC.on) return flame(c, x, y, s, t);'], [/(function draw\(c, n, t, view\) \{\n)( *const W = set\(n\).*)\n/, (m, a, b) => `${a}    if (PIC.on) { const g = gbox(n); PIC.big(c, 'ground|' + n, [g[0] * M, g[1] * MY, g[2] * M, g[3] * MY], q => draw(q, n, 0)); } else {\n${b} }\n`]]
};
const extra = Object.fromEntries(arg('extra').split(',').filter(Boolean).map(f => [basename(f), f])), files = [...new Set(readdirSync(d).filter(f => /^\d\d-.*\.js$/.test(f)).concat(Object.keys(extra)))].sort(), src = {}, OUT = (arg('out') || join(d, '..')) + '/'; mkdirSync(OUT, { recursive: true });
for (const f of files) { let s = r(extra[f] || d + f, 'utf8'); for (const [a, b] of HOOKS[f] || []) { const n = s.replace(a, b); if (n === s) throw new Error('build.mjs: the place for a hook is gone in ' + f + ': ' + a); s = n; } src[f] = s; }
const js = files.map(f => src[f]).join('\n');
const fonts = [['Fraunces', 'fraunces-latin-700-normal.woff2'], ['Atkinson', 'atkinson-hyperlegible-next-latin-700-normal.woff2']]
  .map(([n, f]) => `@font-face{font-family:"${n}";font-weight:700;src:url(data:font/woff2;base64,${b64(f)}) format("woff2")}`).join('\n');
const lic = ['Fraunces', 'Atkinson'].map(n => `--- ${n} ---\n` + r(d + `fonts/OFL-${n}.txt`, 'utf8')).join('\n').replace(/--/g, '- -');
const page = (pics, code) => { let h = r(d + 'shell.html', 'utf8'); for (const [k, v] of [['/*FONTS*/', fonts], ['/*LICENCE*/', lic], ['<!--PICTURES-->', pics], ['/*JS*/', code]]) h = h.split(k).join(v); return h; };

/* ---------- the pictures ---------- */
const QUAL = { ground: .54, build: .6, people: .36, equip: .68, sprites: .7, all: .8, ui: .85, crowd: .5, map: .7, far: .5, area: .36 };
const USES = { ground: ['10', '30', '32', '40', '50'], build: ['10', '20', '30', '32', '35', '40'], people: ['10', '20', '35', '40', '41', '47'], equip: ['10', '20', '30', '31', '32', '40', '47'], x: ['10', '20', '30', '31', '32', '35', '40', '47', '55'] };
/* files that the pictures of a kind do not depend on are left out. One that is not known here (a new drawing file) always counts */
const KNOWN = ['10', '20', '30', '31', '32', '35', '40', '41', '45', '46', '47', '50', '53', '55', '58', '59', '60'], LOGIC = ['41', '45', '46', '50', '53', '55', '58', '59', '60'], counts = (kind, f) => { const k = f.slice(0, 2), u = USES[kind]; if (k === '49') return kind === 'stage' || kind === 'ui' || kind === 'x'; return kind === 'stage' ? !LOGIC.includes(k) : !u || f < '10' || !KNOWN.includes(k) && k !== '58' || u.includes(k); };
const hash = s => createHash('sha1').update(s).digest('hex').slice(0, 20), bakeJs = r(d + 'bake-page.js', 'utf8'), cache = process.env.BAKE_CACHE || join(tmpdir(), 'first-fire-bake'); if (arg('fresh')) rmSync(cache, { recursive: true, force: true }); mkdirSync(cache, { recursive: true });
const load = f => existsSync(join(cache, f)) ? JSON.parse(r(join(cache, f), 'utf8')) : null, keep = (f, o) => w(join(cache, f), JSON.stringify(o));
let browser = null; const chromium = async () => { const q = createRequire(import.meta.url); let m; try { m = q(process.env.PLAYWRIGHT || 'playwright'); } catch (_) { m = q(join(execSync('npm root -g').toString().trim(), 'playwright')); } return m.chromium; };
async function open() { browser = browser || await (await chromium()).launch(); const p = await browser.newPage({ viewport: { width: 420, height: 800 } }); p.on('pageerror', e => { console.error('in the page: ' + e.stack); process.exitCode = 1; }); const f = join(cache, 'bake.html'); w(f, page('', js + '\n;' + bakeJs)); await p.goto('file://' + f); await p.evaluate(() => Promise.all([document.fonts.load('700 100px Atkinson'), document.fonts.load('700 100px Fraunces')])); return p; }
const planKey = 'plan-' + hash(js + bakeJs) + '.json'; let plan = load(planKey), pages = [];
const ready = async () => { const p = await open(), o = await p.evaluate(() => { const packs = BK.plan(); return { packs, adv: BK.adv(), miss: BK.miss() }; }); pages.push(p); return [p, o]; };
if (!plan) { const [p, o] = await ready(); plan = o; log(`${o.packs.length} packs, ${o.packs.reduce((a, q) => a + q.keys.length, 0)} pictures needed`); if (o.miss.length) log('drawn by hand while playing: ' + o.miss.join(', ')); }
const only = arg('only').split(',').filter(Boolean), todo = [], packs = {};
for (const p of plan.packs) { const h = 'pack-' + p.id + '-' + hash(JSON.stringify([p, p.kind === 'stage' ? QUAL : QUAL[p.kind === 'x' ? p.id : p.kind], bakeJs, files.filter(f => counts(p.kind, f)).map(f => src[f])])) + '.json', o = load(h); if (o) packs[p.id] = o; else if (!only.length || only.some(q => p.id.startsWith(q))) todo.push([p, h]); }
if (todo.length) {
  while (pages.length < min2(todo.length)) pages.push((await ready())[0]); todo.sort((a, b) => (b[0].kind === 'stage') - (a[0].kind === 'stage') || b[0].keys.length - a[0].keys.length); let i = 0;
  await Promise.all(pages.map(async p => { while (i < todo.length) { const [q, h] = todo[i++], t = Date.now(), o = await p.evaluate(([id, q]) => BK.paint(id, q), [q.id, { q: QUAL }]); keep(h, o); packs[q.id] = o; log(o.stage ? `stage ${o.stage}: ${o.packs.length} packs, ${((Date.now() - t) / 1000).toFixed(1)} s` : `${q.id}: ${q.keys.length} pictures, ${(o.pages.reduce((a, g) => a + g.w * g.h, 0) / 1e6).toFixed(1)} Mpx, ${(o.strips.flat().join('').length / 1024).toFixed(0)} kB, ${((Date.now() - t) / 1000).toFixed(1)} s`); } }));
  if (packs && todo.some(q => q[0].kind === 'build')) keep('live-' + planKey, await pages[0].evaluate(() => BK.live()));
}
function min2(n) { return Math.min(2, n); }
let live = load('live-' + planKey); if (!live) { const p = pages[0] || (await ready())[0]; live = await p.evaluate(() => BK.live()); keep('live-' + planKey, live); }
if (browser) await browser.close();
/* base64 -> 5 letters for 4 bytes (un85 in 46-pic.js reads it). A WebP does not mind up to 3 zeros at the end */
const L85 = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ.-:+=^!/*?()[]{}@%$#_~|', to85 = s => { const b = Buffer.from(s, 'base64'), n = Math.ceil(b.length / 4), u = Buffer.alloc(n * 4), o = Buffer.alloc(n * 5); b.copy(u); for (let i = 0; i < n; i++) { let v = u.readUInt32BE(i * 4); for (let j = 4; j >= 0; j--) { o[i * 5 + j] = L85.charCodeAt(v % 85); v = Math.floor(v / 85); } } return o.toString('latin1'); };
const strips = [], idx = {}, fileOf = {}, MBS = L => L.reduce((a, p) => a + p.pages.reduce((b, g) => b + g.w * g.h * (g.solid ? 2 : 4) * (p.mip ? 1.32 : 1) / 1e6, 0), 0); for (const f of readdirSync(OUT)) if (/^pics-\d+b?\.js$/.test(f)) rmSync(OUT + f);
for (const p of plan.packs) { const o = packs[p.id]; if (!o) { log('LEFT OUT: ' + p.id); continue; }
  if (p.kind === 'stage') { const D_ = { packs: {}, live: o.live, strips: {} }; for (const q of o.packs) { const { strips: st, id, ...e } = q; D_.packs[id] = e; D_.strips[id] = st.map(g => g.map(to85)); } const put_ = (n, D) => { const body = JSON.stringify(D), v = hash(body), t = `window.PICS_&&PICS_(${JSON.stringify(n)},"${v}",${body})`; fileOf[n] = v; w(OUT + `pics-${n}.js`, t); return t.length / 1048576; }; const len = o => JSON.stringify(o).length, all = len(D_); let mb;
    if (all > 4.95 * 1048576) { /* two halves: whole packs move to the second one */ const B = {}; let left = all; for (const id of Object.keys(D_.strips).sort((a, b) => len(D_.strips[b]) - len(D_.strips[a]))) { const q = len(D_.strips[id]); if (all - left + q <= all / 2 + 2e5 && all - left < all * .47) { B[id] = D_.strips[id]; delete D_.strips[id]; left -= q; } } mb = put_(p.n, D_).toFixed(2) + ' + ' + put_(p.n + 'b', { strips: B }).toFixed(2); } else mb = put_(p.n, D_).toFixed(2); const K = k => o.packs.filter(q => q.kind === k), A = K('area'), big = A.map(q => MBS([q])).sort((a, b) => b - a);
    log(`pics-${p.n}.js ${mb} MB. On the card: small copies ${MBS(K('far')).toFixed(1)} MB, ${A.length} squares ${MBS(A).toFixed(1)} MB (largest ${(big[0] || 0).toFixed(1)}), ` + ['people', 'equip', 'sprites'].map(k => `${k} always ${MBS(K(k).filter(q => !q.k)).toFixed(1)} and by station ${MBS(K(k).filter(q => q.k)).toFixed(1)}`).join(', ')); delete packs[p.id]; continue; }
  const { strips: st, id, ...e } = o; idx[id] = e; st.forEach((g, i) => g.forEach((s, j) => strips.push(`<script type="text/plain" id="p-${id}-${i}-${j}">${to85(s)}</script>`))); }
const h = page(`<script type="application/json" id="px">${JSON.stringify({ adv: plan.adv, live, packs: idx, files: Object.keys(fileOf).length ? fileOf : undefined }).replace(/</g, '\\u003c')}</script>\n` + strips.join('\n'), js); w(OUT + 'index.html', h);
const by = {}; for (const id in packs) { const k = packs[id].kind; by[k] = (by[k] || 0) + packs[id].strips.flat().join('').length; } log(Object.entries(by).map(([k, v]) => k + ' ' + (v / 1048576).toFixed(2)).join(', ') + ' MB, list ' + (JSON.stringify(idx).length / 1048576).toFixed(2) + ' MB'); log('index.html ' + (Buffer.byteLength(h) / 1048576).toFixed(2) + ' MB');
