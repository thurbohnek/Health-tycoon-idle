/* ===== the rules. Knows nothing about drawing. Fixed step. ===== */
let S = null, EV = [], UID = 1;
const LOOKN = 13;                                       // how many different patients there are
const emit = (type, d = {}) => EV.push({ type, ...d });
const INPUT = { x: 0, y: 0 };                           // keys only; a tap sets a walk with walkTo()
const lv = id => S.own[id] || 0, has = (id, n = 1) => lv(id) >= n;
const route = id => has(ROUTES[id].need) ? S.route[id] : ROUTES[id].o[0][0];
const routeOpen = id => has(ROUTES[id].need);
const R0 = () => Object.fromEntries(Object.keys(ROUTES).map(k => [k, ROUTES[k].o[0][0]]));

function newState() {
  const s = { t: 0, coins: 0, earned: 0, own: {}, route: R0(), seen: {}, fresh: {}, used: {}, served: 0, count: {}, people: [], drops: [], paid: {}, pads: [], sw: null, nodes: {}, care: {}, shop: { q: [], t: 0, next: 2 }, pots: [], workers: [], town: 0, turnT: 0, dirt: 0, recipe: 0, wave: 0, waveT: 0, rate: 0, rt: 0, ra: 0, hint: 'herb', ended: 0, endT: 0, seq: 0,
    p: { x: 12.1, y: 16.6, vx: 0, vy: 0, f: 1, back: 0, ph: 0, good: null, n: 0, act: 0, idle: 0 } };
  for (const k in NODES) s.nodes[k] = { h: {}, inc: {}, res: {}, tm: {} };
  for (const k in CARE) s.care[k] = { q: [], pl: [], arr: {} };
  return s;
}
const nodeAt = k => S.town && NODES[k].at2 || NODES[k].at;
const node = k => S.nodes[k], here = (k, g) => node(k).h[g] || 0;
const put_ = (k, g, n) => { node(k).h[g] = (node(k).h[g] || 0) + n; };

/* ---------- ways through the world: a grid, and the shortest way round things ---------- */
const PX0 = -3, PY0 = 0, PC = .5, PW = 64, PH = 72;
const PGRID = new Uint8Array(PW * PH); let PCACHE = new Map(), PV = 1;
function solidList() { const L = SOLID.all.concat(S.town ? SOLID.town : SOLID.first); for (const k in SOLID) if (has(k)) L.push(...SOLID[k]); return L; }
function buildGrid() {
  const L = solidList(), g = .28; PCACHE.clear(); PV++;
  for (let j = 0; j < PH; j++) for (let i = 0; i < PW; i++) {
    const x = PX0 + (i + .5) * PC, y = PY0 + (j + .5) * PC; let b = y < (S.town ? 5 : 3.2) ? 1 : 0;
    for (const o of L) { if (o[0] === 'c') { if (hypot(x - o[1], y - o[2]) < o[3] + g) b = 1; } else if (o[0] === 'e') { if (((x - o[1]) / (o[3] + g)) ** 2 + ((y - o[2]) / (o[4] + g)) ** 2 < 1) b = 1; } else if (x > o[1] - g && x < o[1] + o[3] + g && y > o[2] - g && y < o[2] + o[4] + g) b = 1; if (b) break; }
    PGRID[j * PW + i] = b;
  }
}
const cellOf = (x, y) => clamp(floor((y - PY0) / PC), 0, PH - 1) * PW + clamp(floor((x - PX0) / PC), 0, PW - 1);
const blocked = (x, y) => PGRID[cellOf(x, y)] === 1;
function freeCell(x, y) { let c = cellOf(x, y); if (!PGRID[c]) return c; let best = -1, bd = 1e9; const ci = c % PW, cj = floor(c / PW); for (let j = max(0, cj - 9); j < min(PH, cj + 10); j++) for (let i = max(0, ci - 9); i < min(PW, ci + 10); i++) if (!PGRID[j * PW + i]) { const d = hypot(PX0 + (i + .5) * PC - x, PY0 + (j + .5) * PC - y); if (d < bd) { bd = d; best = j * PW + i; } } return best; }
function clearLine(x0, y0, x1, y1) { const d = hypot(x1 - x0, y1 - y0), n = Math.ceil(d / .2); for (let i = 1; i < n; i++) if (blocked(lerp(x0, x1, i / n), lerp(y0, y1, i / n))) return false; return true; }
const AG = new Float32Array(PW * PH), AP = new Int32Array(PW * PH), AS = new Uint8Array(PW * PH);
function findPath(x0, y0, x1, y1) {                     // -> list of points to walk through, or null
  const a = freeCell(x0, y0), b = freeCell(x1, y1); if (a < 0 || b < 0) return null;
  const end = blocked(x1, y1) ? [PX0 + (b % PW + .5) * PC, PY0 + (floor(b / PW) + .5) * PC] : [x1, y1];
  if (!blocked(x0, y0) && clearLine(x0, y0, end[0], end[1])) return [end];
  const key = a * 5000 + b; let mid = PCACHE.get(key);
  if (mid === undefined) {
    AG.fill(1e9); AS.fill(0); const H = [], bi = b % PW, bj = floor(b / PW), h = c => { const dx = abs(c % PW - bi), dy = abs(floor(c / PW) - bj); return max(dx, dy) + .414 * min(dx, dy); };
    const push = (c, f) => { let i = H.length; H.push([f, c]); while (i) { const p = i - 1 >> 1; if (H[p][0] <= f) break; H[i] = H[p]; i = p; } H[i] = [f, c]; };
    const pop = () => { const r = H[0], l = H.pop(); if (H.length) { let i = 0; for (;;) { let k = i * 2 + 1; if (k >= H.length) break; if (k + 1 < H.length && H[k + 1][0] < H[k][0]) k++; if (H[k][0] >= l[0]) break; H[i] = H[k]; i = k; } H[i] = l; } return r[1]; };
    AG[a] = 0; AP[a] = -1; push(a, h(a)); let ok = false;
    while (H.length) { const c = pop(); if (AS[c]) continue; AS[c] = 1; if (c === b) { ok = true; break; } const ci = c % PW, cj = floor(c / PW);
      for (let dj = -1; dj < 2; dj++) for (let di = -1; di < 2; di++) { if (!di && !dj) continue; const i = ci + di, j = cj + dj; if (i < 0 || j < 0 || i >= PW || j >= PH) continue; const n = j * PW + i; if (PGRID[n] || AS[n] || di && dj && (PGRID[cj * PW + i] || PGRID[j * PW + ci])) continue; const g = AG[c] + (di && dj ? 1.414 : 1); if (g < AG[n]) { AG[n] = g; AP[n] = c; push(n, g + h(n)); } } }
    mid = null; if (ok) { mid = []; for (let c = AP[b]; c >= 0 && c !== a; c = AP[c]) mid.push([PX0 + (c % PW + .5) * PC, PY0 + (floor(c / PW) + .5) * PC]); mid.reverse(); }
    if (PCACHE.size > 4000) PCACHE.clear(); PCACHE.set(key, mid);
  }
  if (!mid) return null; const pts = mid.concat([end]), out = []; let cx = x0, cy = y0, i = 0; if (blocked(x0, y0)) { const f = [PX0 + (a % PW + .5) * PC, PY0 + (floor(a / PW) + .5) * PC]; out.push(f); cx = f[0]; cy = f[1]; }
  while (i < pts.length) { let j = i; for (let k = pts.length - 1; k > i; k--) if (clearLine(cx, cy, pts[k][0], pts[k][1])) { j = k; break; } out.push(pts[j]); cx = pts[j][0]; cy = pts[j][1]; i = j + 1; }
  return out;
}
/* move e towards x,y. true when it is there */
function go(e, x, y, dt) {
  if (e.gx !== x || e.gy !== y || e.pv !== PV) { e.gx = x; e.gy = y; e.pv = PV; e.path = hypot(x - e.x, y - e.y) < .9 ? [[x, y]] : findPath(e.x, e.y, x, y) || [[x, y]]; e.pi = 0; }
  let s = e.v * dt, mv = 0; while (s > 1e-6 && e.pi < e.path.length) { const q = e.path[e.pi], dx = q[0] - e.x, dy = q[1] - e.y, d = hypot(dx, dy); if (d < 1e-3) { e.pi++; continue; } const k = min(1, s / d); e.x += dx * k; e.y += dy * k; mv += min(s, d); if (abs(dx) > .08) e.f = dx > 0 ? 1 : -1; e.back = dy < -abs(dx) * .6 ? 1 : 0; s -= d; if (k === 1) e.pi++; }
  e.moving = mv > 1e-4 ? 1 : 0; e.ph += mv * 3.3; return e.pi >= e.path.length;
}

/* ---------- goods: who needs what, given the routes chosen now ---------- */
const TREATNOW = () => {
  const b = route('brew'), o = [], useSalve = b !== 'tea' && route('salve') === 'use';
  if (b !== 'salve') o.push('tea'); else if (!useSalve) o.push('rest'); if (useSalve) o.push(has('loom') && route('linen') === 'use' ? 'dress' : 'salve');
  if (has('hut')) o.push(route('craft')); if (has('house')) o.push(route('house')); if (has('bath')) o.push(route('bath')); return o;
};
const SELLNOW = () => { const o = []; if (!has('stall')) return o; if (route('brew') !== 'tea' && route('salve') === 'sell') o.push('salve'); if (has('loom') && route('linen') === 'sell') o.push('linen'); if (has('scribe') && route('tablet') === 'sell') o.push('tablet'); return o; };
function wants(k, g) {                                   // does place k have a use for good g right now?
  if (k === 'pot') return g === 'herb' || g === 'water' && route('brew') !== 'salve' || g === 'honey' && route('brew') !== 'tea';
  if (k === 'stall') return S.sells.includes(g);
  if (k === 'mats' && g === 'tablet') return has('scribe') && route('tablet') === 'keep';
  for (const t of S.treats) if (TREAT[t].st === k && TREAT[t].use[g]) return true; return false;
}
const FROM = { herb: 'patch', water: 'spring', honey: 'hives', wax: 'hives', wood: 'grove', tea: 'pot', salve: 'pot', linen: 'loom', tablet: 'scribe' };
function hauls() { const o = []; for (const k in NODES) { const n = NODES[k]; if (!n.stock || n.need && !has(n.need)) continue; for (const g in n.stock) if (wants(k, g) && (!NODES[FROM[g]].need || has(NODES[FROM[g]].need))) o.push({ g, from: FROM[g], to: k, cap: n.stock[g] }); } return o; }
function refresh() { S.treats = TREATNOW(); S.sells = SELLNOW(); S.hauls = hauls(); for (const k in CARE) for (const t in S.care[k].arr) if (!S.treats.includes(t)) delete S.care[k].arr[t]; }
const lack = h => 1 - (here(h.to, h.g) + (node(h.to).inc[h.g] || 0)) / h.cap;
const free = (k, g) => here(k, g) - (node(k).res[g] || 0);
const srcRate = (k, g) => { let r = NODES[k].src[g][0]; if (k === 'hives') r /= [1, 1.3, 2.7, 8][lv('hives')]; if (k === 'grove' && has('wood')) r /= 1.6; if (S.town && k === 'patch') r /= 1.8; return r; };
function sources(dt) { for (const k in NODES) { const n = NODES[k]; if (!n.src || n.need && !has(n.need)) continue; for (const g in n.src) { const q = node(k); if ((q.h[g] || 0) >= n.src[g][1]) continue; q.tm[g] = (q.tm[g] || 0) + dt; const r = srcRate(k, g); if (q.tm[g] >= r) { q.tm[g] -= r; put_(k, g, 1); } } } }

/* ---------- the pots ---------- */
function pots(dt) {
  const n = has('pot2') ? 2 : 1; while (S.pots.length < n) S.pots.push({ job: null, last: null, k: 0, wash: 0 });
  const b = route('brew'), L = b === 'both' ? ['tea', 'salve'] : [b], out = NODES.pot.out;
  S.pots.forEach((p, i) => {
    if (p.wash > 0) { p.wash -= dt; return; }
    if (!p.job) { const can = j => here('pot', j) < out[j] && Object.keys(BREW[j].from).every(g => here('pot', g) >= BREW[j].from[g]);
      let c = L.filter(can); if (!c.length) return; let j = c[0]; if (p.clean && c.includes(p.clean)) j = p.clean; else if (c.length > 1) j = n > 1 ? L[i] : p.run < 2 && p.last ? p.last : p.last === 'tea' ? 'salve' : 'tea';
      if (p.last && p.last !== j && p.clean !== j) { p.wash = BREW.wash; p.clean = j; emit('wash', { i }); return; } p.clean = null;
      for (const g in BREW[j].from) put_('pot', g, -BREW[j].from[g]); p.run = p.last === j ? (p.run || 0) + 1 : 1; p.job = p.last = j; p.k = 0; }
    const near = hypot(S.p.x - 13, S.p.y - 14.8) < 2 && !S.p.moving; if (near) { S.p.act = 'stir'; S.p.actX = 13; }
    p.k += dt / BREW[p.job].time * (near ? RULE.assist : 1); if (p.k >= 1) { put_('pot', p.job, BREW[p.job].makes); emit('brewed', { j: p.job, i }); if (S.hint === 'wait') S.hint = 'tea'; p.job = null; }
  });
}

/* ---------- people ---------- */
function person(o) { S.seq++; return { id: UID++, look: S.seq === 1 ? 1 : 1 + (S.seq * 5 + 1) % LOOKN, x: 0, y: 0, v: 2.3, f: 1, back: 0, ph: Math.random() * 6, mood: .1 + Math.random() * .25, t0: Math.random() * 9, moving: 0, ...o }; }
const qSpot = (Q, i) => [Q[0] + Q[2] * i + (i ? ((i * 7) % 3 - 1) * .1 : 0), Q[1] + Q[3] * i];
const waveNow = () => routeOpen('brew') ? WAVES[S.wave % WAVES.length] : WAVES[0];
const fame = () => (S.served < 8 ? 1 : .85) / (1 + .06 * lv('mat'));
function arrivals(dt) {
  for (const id of S.treats) { const t = TREAT[id], c = S.care[t.st], Q = CARE[t.st].q; let a = c.arr[id]; if (a === undefined) a = 1.2; a -= dt * (waveNow().w[id] || 1) / fame();
    if (a <= 0) { const same = S.treats.filter(k => TREAT[k].st === t.st).length > 1 ? Q[4] - 3 : Q[4]; if (c.q.length < Q[4] && c.q.filter(q => q.t === id).length < same) { const r = CARE[t.st].in, q = person({ st: 'q', t: id, need: t.needs[floor(Math.random() * t.needs.length)], x: r[0] + (Math.random() - .5), y: r[1] }); c.q.push(q); S.people.push(q); a = t.every * (.8 + Math.random() * .4); } else a = .4; }
    c.arr[id] = a; }
  if (S.sells.length) { S.shop.next -= dt; if (S.shop.next <= 0) { S.shop.next = 2.2; if (S.shop.q.length < SHOP.q[4]) { const q = person({ st: 'shop', shopper: 1, mood: .9, x: SHOP.in[0], y: SHOP.in[1] }); S.shop.q.push(q); S.people.push(q); } } }
}
function leave(q, k) { const o = k === 'shop' ? [SHOP.out] : CARE[k].out; q.st = 'out'; q.v = 2.9; q.to = o.reduce((a, b) => hypot(b[0] - q.x, b[1] - q.y) < hypot(a[0] - q.x, a[1] - q.y) ? b : a); }
function pay(x, y, v) { S.drops.push({ id: UID++, x, y, v, t: 0 }); S.earned += v; }
const placeCount = k => k === 'mats' ? 1 + lv('mat') : k === 'hut' ? lv('hut') : k === 'house' ? lv('house') + (lv('house') ? 1 : 0) : has('bath') ? lv('bath') > 1 ? 6 : 4 : 0;
const payOf = t => Math.round(TREAT[t].pay * (S.town && ['tea', 'rest', 'salve', 'dress', 'teeth', 'bones', 'wounds'].includes(t) ? RULE.townPay : 1));
const can = t => Object.keys(TREAT[t].use).every(g => here(TREAT[t].st, g) >= TREAT[t].use[g]);
function speedOf(k, t) { let v = 1; if (has('train') && (k === 'mats' || k === 'hut')) v *= RULE.trained; if (k !== 'bath' && S.recipe > 0) v *= RULE.recipes; if (t === 'birth') v *= has('midwife') ? 2 : .32; if (k === 'bath' && S.dirt >= DIRT.full && !has('drain')) v *= DIRT.slow; return v; }
function care(dt) {
  const p = S.p;
  for (const k in CARE) {
    const c = S.care[k], C = CARE[k], n = placeCount(k); while (c.pl.length < n) { const i = c.pl.length; c.pl.push({ k, i, x: C.places[i][0], y: C.places[i][1], who: null, next: null, p: 0 }); }
    /* people who came for something you no longer make go home, calmly */
    for (const q of c.q) if (!S.treats.includes(q.t) && !can(q.t)) { q.bye = (q.bye || 0) + dt; if (q.bye > 2.5) { q.gone1 = 1; q.mood = .55; leave(q, k); } } c.q = c.q.filter(q => !q.gone1);
    c.q.forEach((q, i) => { const s = qSpot(C.q, i); q.v = 2.5; if (go(q, s[0], s[1], dt)) { q.back = C.q[3] > .5 ? 1 : 0; if (!C.q[3] || C.q[3] < .5) q.f = C.q[2] > 0 ? -1 : 1; q.ready = 1; } });
    for (const m of c.pl) {
      const staffed = k !== 'mats' || m.i > 0 || has('helper'), near = hypot(p.x - m.x, p.y - m.y) < 1.7 && !p.moving, w = m.who; m.working = 0; let left = 9;
      if (w) {
        if (w.st === 'go') { if (go(w, m.x, m.y, dt)) { w.st = 'sit'; w.t1 = 0; w.back = 0; w.f = m.x < C.q[0] ? 1 : -1; emit('settle', { m }); } }
        else if (w.st === 'sit') { w.t1 += dt; if (w.t1 > RULE.settle) { if (can(w.t)) { const T_ = TREAT[w.t]; for (const g in T_.use) put_(k, g, -T_.use[g]); w.st = 'treat'; m.p = 0; } else { m.lack = (m.lack || 0) + dt; if (!S.treats.includes(w.t) && m.lack > 3) { m.who = null; m.lack = 0; w.mood = .55; leave(w, k); } } } else m.lack = 0; }
        else if (w.st === 'treat') { const T_ = TREAT[w.t], sp = speedOf(k, w.t) * (staffed ? near ? RULE.assist : 1 : near ? 1.35 : 0); if (near) { p.act = 'care'; p.actX = m.x; if (S.hint === 'help') S.hint = null; }
          m.p += dt * sp / T_.time; m.working = sp > 0 ? 1 : 0; w.mood = max(w.mood, .1 + m.p * .6); left = sp ? (1 - m.p) * T_.time / sp : 9; if (S.hint === 'tea' && !staffed) S.hint = 'help';
          if (m.p >= 1) { m.who = null; m.p = 0; S.served++; S.count[w.t] = (S.count[w.t] || 0) + 1; w.mood = 1; pay(m.x + (m.x < C.q[0] ? .95 : -.95), m.y + .45 + (k === 'bath' ? 1.2 : 0), payOf(w.t)); if (T_.dirt && !has('drain')) { const o = S.dirt; S.dirt = min(DIRT.full + 8, S.dirt + T_.dirt); if (o < DIRT.full && S.dirt >= DIRT.full) emit('dirty'); } emit('better', { x: w.x, y: w.y, n: S.served, k }); leave(w, k); } }
      }
      /* the next one: the first in line whose goods are here */
      if (!m.next && c.q.length && (!m.who || left < 1.8)) { let q = c.q.find(q => q.ready && can(q.t)); if (!q && !m.who && c.q[0].ready && !S.served) q = c.q[0]; if (q) { c.q.splice(c.q.indexOf(q), 1); q.v = 3; m.next = q; } }
      if (m.next && !m.who) { m.who = m.next; m.who.st = 'go'; m.next = null; m.lack = 0; } else if (m.next) go(m.next, m.x + (m.x < C.q[0] ? 1 : -1), m.y + .8, dt);
    }
  }
  if (S.dirt > 0) S.dirt = has('drain') ? max(0, S.dirt - dt * 14) : max(0, S.dirt - dt * DIRT.seep);
  if (S.recipe > 0) S.recipe -= dt; else if (here('mats', 'tablet') >= 1 && route('tablet') === 'keep') { put_('mats', 'tablet', -1); S.recipe = RULE.recipeTime; }
  /* the stall */
  const q0 = S.shop.q; if (!S.sells.length && q0.length) { for (const q of q0) leave(q, 'shop'); q0.length = 0; }
  q0.forEach((q, i) => { const s = qSpot(SHOP.q, i); q.v = 2.5; if (go(q, s[0], s[1], dt)) { q.back = i ? 0 : 1; q.f = -1; q.ready = 1; } });
  const a = q0[0]; if (a && a.ready) { const g = S.sells.filter(g => here('stall', g) >= 1).sort((x, y) => here('stall', y) - here('stall', x))[0]; if (g) { S.shop.t += dt; if (S.shop.t >= SHOP.time) { S.shop.t = 0; put_('stall', g, -1); q0.shift(); a.full = g; a.mood = 1; pay(6.6, 25.7, PRICE[g] * (g === 'salve' && S.town ? 2 : 1)); emit('sale', { g }); leave(a, 'shop'); } } }
  for (const q of S.people) if (q.st === 'out' && go(q, q.to[0], q.to[1], dt)) q.gone = 1;
  S.people = S.people.filter(q => !q.gone);
}

/* ---------- helpers who carry. They pick whatever is missing most ---------- */
function crew() {
  const L = []; if (has('gather')) for (let i = 0; i < lv('gather'); i++) L.push(['gather', i]); for (let i = 0; i < lv('runner'); i++) L.push(['runner', i]); if (has('wood')) L.push(['wood', 0]);
  for (const [r, i] of L) if (!S.workers.some(w => w.r === r && w.i === i)) { const h = r === 'gather' ? [2, 11] : r === 'wood' ? [1, 21] : [i ? 24 : 2, 27]; S.workers.push({ r, i, x: h[0], y: h[1], v: 2.9, f: 1, back: 0, ph: 0, moving: 0, mood: 1, st: 'idle', t: 0, n: 0, good: null }); }
}
const workCap = w => (w.r === 'wood' ? 4 : 3) + (has('basket') ? 2 : 0) + (S.town ? 1 : 0);
const mayHaul = (w, g) => w.r === 'gather' && !has('runner') ? true : w.r === 'wood' ? g === 'wood' || route('craft') !== 'bones' && !RAW.includes(g) : w.r === 'gather' ? RAW.includes(g) && !(g === 'wood' && has('wood')) : !RAW.includes(g) || !has('gather');
const spotOf = (k, w) => { const a = nodeAt(k); return a[(w.i + (w.r === 'runner' ? 1 : 0)) % a.length]; };
function workers(dt) {
  crew(); for (const w of S.workers) {
    if (w.st === 'idle') {
      w.t -= dt; w.moving = 0; if (w.t > 0) continue; let b = null, bs = .12; const cap = workCap(w);
      for (const h of S.hauls) { if (!mayHaul(w, h.g)) continue; const av = free(h.from, h.g), l = lack(h); if (av < 1 || l * h.cap < 1) continue; const n = min(cap, floor(av), floor(l * h.cap)); if (n < min(2, cap) && l < .7) continue; const a = spotOf(h.from, w), d = hypot(a[0] - w.x, a[1] - w.y), sc = l * (.6 + .4 * n / cap) - d * .012; if (sc > bs) { bs = sc; b = { h, n }; } }
      if (!b) { w.t = .5; continue; } const { h, n } = b; w.job = h; w.n = n; w.st = 'fetch'; node(h.from).res[h.g] = (node(h.from).res[h.g] || 0) + n; node(h.to).inc[h.g] = (node(h.to).inc[h.g] || 0) + n;
    } else if (w.st === 'fetch') { const a = spotOf(w.job.from, w); if (go(w, a[0], a[1], dt)) { w.st = 'load'; w.t = .7; } }
    else if (w.st === 'load') { w.t -= dt; w.moving = 0; if (w.t <= 0) { const g = w.job.g, k = w.job.from; node(k).res[g] -= w.n; const n = min(w.n, here(k, g)); node(w.job.to).inc[g] -= w.n - n; w.n = n; put_(k, g, -n); w.good = g; w.st = n ? 'bring' : 'idle'; if (!n) w.good = null; } }
    else if (w.st === 'bring') { const a = spotOf(w.job.to, w); if (go(w, a[0], a[1], dt)) { w.st = 'drop'; w.t = .4; } }
    else if (w.st === 'drop') { w.t -= dt; w.moving = 0; if (w.t <= 0) { node(w.job.to).inc[w.good] -= w.n; put_(w.job.to, w.good, w.n); emit('carry', { k: w.job.to, g: w.good, x: w.x, y: w.y }); w.good = null; w.n = 0; w.st = 'idle'; w.t = 0; } }
  }
}
/* the healer carries too: she picks up what is missing where she stands, and puts it down where it is used */
const nearNode = (k, r = 1.25) => nodeAt(k).some(a => hypot(S.p.x - a[0], S.p.y - a[1]) < r) || k === 'patch' && S.p.x > 5.3 && S.p.x < 9.8 && S.p.y > 10.6 && S.p.y < 13.9;
function healerHands(dt) {
  const p = S.p; p.ht = (p.ht || 0) - dt; if (p.ht > 0) return;
  if (p.good) { for (const h of S.hauls) if (h.g === p.good && nearNode(h.to) && here(h.to, h.g) < h.cap + 2) { p.n--; put_(h.to, h.g, 1); emit('putDown', { g: h.g, k: h.to }); p.ht = RULE.pick * .8; if (!p.n) { p.good = null; p.ht = .7; if (S.hint === 'herb') S.hint = 'wait'; } return; } if (!S.hauls.some(h => h.g === p.good)) { p.drop = (p.drop || 0) + dt; if (p.drop > .3) { p.good = null; p.n = 0; p.drop = 0; } return; } }
  /* hands full of something nobody has room for, or she stands and waits at other goods: put it back and take those instead */
  if (p.good && !p.moving) { const o = S.hauls.some(h => h.g !== p.good && nearNode(h.from) && free(h.from, h.g) >= 1 && lack(h) > .2), room = S.hauls.some(h => h.g === p.good && here(h.to, h.g) < h.cap + 2); p.swap = o ? (p.swap || 0) + dt : 0; if (p.swap > (room ? .9 : .3)) { put_(FROM[p.good], p.good, p.n); p.good = null; p.n = 0; p.swap = 0; p.ht = .15; return; } } else p.swap = 0;
  if (p.n >= RULE.carry + (has('basket') ? 4 : 0)) return; let b = null, bs = .1;
  for (const h of S.hauls) if (nearNode(h.from) && (!p.good || p.good === h.g) && free(h.from, h.g) >= 1) { const s = lack(h) - (p.good ? 0 : 0) - p.n / h.cap; if (s > bs) { bs = s; b = h; } }
  if (b) { p.good = b.g; p.n++; put_(b.from, b.g, -1); p.ht = RULE.pick; p.ho = b.to; emit('pick', { g: b.g, n: p.n }); }
}

/* ---------- the healer walks where you tapped ---------- */
function walkTo(x, y) { const p = S.p, q = findPath(p.x, p.y, clamp(x, .3, WORLD.w - .3), clamp(y, S.town ? 5 : 3.4, WORLD.h - .5)); if (!q) return false; p.go = { pts: q, i: 0, t: 0 }; return true; }
function movePlayer(dt) {
  const p = S.p; p.act = 0; let ix = INPUT.x, iy = INPUT.y; if (ix || iy) p.go = null;
  else if (p.go) { const g = p.go; g.t += dt; let q = g.pts[g.i]; while (q && g.i < g.pts.length - 1 && hypot(q[0] - p.x, q[1] - p.y) < (g.exact ? .06 : .3)) q = g.pts[++g.i]; const dx = q[0] - p.x, dy = q[1] - p.y, d = hypot(dx, dy), last = g.i === g.pts.length - 1; if (last && d < .08 || g.t > 40) p.go = null; else { const k = last ? min(1, d * 3 + .12) : 1; ix = dx / d * k; iy = dy / d * k; } }
  const k = min(1, dt * 13); p.vx = lerp(p.vx, ix * RULE.walk, k); p.vy = lerp(p.vy, iy * RULE.walk, k); const v = hypot(p.vx, p.vy);
  const nx = clamp(p.x + p.vx * dt, .2, WORLD.w - .2), ny = clamp(p.y + p.vy * dt, .2, WORLD.h - .3), stuck = blocked(p.x, p.y);
  if (stuck || !blocked(nx, ny)) { p.x = nx; p.y = ny; } else if (!blocked(nx, p.y)) p.x = nx; else if (!blocked(p.x, ny)) p.y = ny; else if (p.go) p.go.st = 1;
  if (stuck && !p.go && !ix && !iy) { const c = freeCell(p.x, p.y), cx = PX0 + (c % PW + .5) * PC, cy = PY0 + (floor(c / PW) + .5) * PC; p.x = lerp(p.x, cx, min(1, dt * 6)); p.y = lerp(p.y, cy, min(1, dt * 6)); }
  /* caught on a corner: step to the middle of this square and find the way again. After three tries she just stops */
  if (p.go) { const g = p.go; if (g.sx === undefined || hypot(p.x - g.sx, p.y - g.sy) > .25) { g.sx = p.x; g.sy = p.y; g.st = 0; } else if ((g.st += dt) > .4) { const e = g.pts[g.pts.length - 1], c = freeCell(p.x, p.y), m = [PX0 + (c % PW + .5) * PC, PY0 + (floor(c / PW) + .5) * PC], q = (g.n || 0) < 3 && hypot(e[0] - p.x, e[1] - p.y) > .3 && findPath(m[0], m[1], e[0], e[1]); p.go = q ? { pts: [m, ...q], i: 0, t: g.t, n: (g.n || 0) + 1, exact: 1 } : null; } }
  p.moving = v > .4 ? 1 : 0; if (p.moving) { p.ph += v * dt * 3.3; p.idle = 0; if (abs(p.vx) > .3) p.f = p.vx > 0 ? 1 : -1; p.back = p.vy < -abs(p.vx) * .7 ? 1 : 0; } else { p.idle += dt; if (p.idle > .4) p.back = 0; }
}

/* ---------- pads: stand still, the coins flow in, part payment stays ---------- */
const needOk = s => { const [k, n] = s.split(':'); return has(k, +n || 1); };
function padList() {
  const o = []; if (S.town && S.turnT > 0) return o; for (const u of UPS) { const l = lv(u.id); if (l >= u.cost.length || !!u.era !== !!S.town && !(S.town && u.id !== 'era')) continue; const nd = u.need && (u.need[l] !== undefined ? u.need[l] : u.era ? u.need[0] : null); if (u.id === 'era' && !eraReady() || nd && u.id !== 'era' && !needOk(nd)) continue; o.push({ id: u.id, l, label: u.n[l], cost: u.cost[l], x: u.at[0], y: u.at[1] }); } return o;
}
const eraReady = () => ['pot2', 'wood', 'train'].every(k => has(k)) && has('mat', 3) && has('hives', 2) && has('hut', 2) && has('gather', 2);
const allDone = () => S.town && UPS.every(u => lv(u.id) >= u.cost.length);
function pads(dt) {
  const L = padList(), p = S.p; for (const n of L) { const o = S.pads.find(d => d.id === n.id && d.l === n.l); if (!o) S.pads.push({ ...n, paid: S.paid[n.id] || 0, dw: 0, age: 0, acc: 0 }); } S.pads = S.pads.filter(d => L.some(n => n.id === d.id && n.l === d.l));
  for (const d of S.pads) { d.age += dt; const on = hypot(p.x - d.x, (p.y - d.y) * 1.15) < .75; if (!on) { d.dw = 0; d.lock = 0; d.on = 0; continue; } if (d.age < .1) d.lock = 1;
    if (d.lock || p.moving) { d.dw = 0; d.on = 0; continue; } d.on = 1; d.dw += dt; if (d.dw < RULE.padWait) continue; d.acc += d.cost * dt / RULE.padPay; const n = min(floor(d.acc), floor(S.coins), d.cost - d.paid); d.acc = min(d.cost, d.acc - floor(d.acc) + 0); if (n > 0) { S.coins -= n; d.paid += n; S.paid[d.id] = d.paid; emit('pay', { x: d.x, y: d.y, n, id: d.id }); } if (d.paid >= d.cost) { buy(d.id); return; } }
}
const unlockPad = () => { for (const d of S.pads) if (d.lock && hypot(S.p.x - d.x, S.p.y - d.y) < .8) { d.lock = 0; d.dw = RULE.padWait; return true; } return false; };
function buy(id) {
  S.own[id] = lv(id) + 1; delete S.paid[id]; const u = UP[id]; if (id === 'era') { S.town = 1; S.turnT = RULE.turn; for (const c of S.care.mats.pl) if (c.who && c.who.st !== 'go') c.p = max(c.p, 0); }
  if (id === 'hives' && lv(id) === 1) { put_('hives', 'honey', 3); put_('hives', 'wax', 3); } if (id === 'loom') put_('loom', 'linen', 3); if (id === 'gather' && lv(id) === 1 && S.hint) S.hint = null;
  if (id === 'hut') put_('hut', 'wax', 2);
  buildGrid(); refresh(); emit('buy', { id, l: S.own[id], x: u.at[0], y: u.at[1] });
  for (const r in ROUTES) if (routeOpen(r) && !S.seen[r]) { S.seen[r] = 1; S.fresh[r] = 1; S.used[r + ':' + S.route[r]] = 1; emit('route', { r }); } if (id === 'era') emit('town');
}
/* ---------- routes: from the menu, or the switch stones on the ground ---------- */
function setRoute(r, v) { if (!routeOpen(r) || S.route[r] === v) return false; S.route[r] = v; S.used[r + ':' + v] = 1; delete S.fresh[r]; refresh(); emit('switch', { r, v }); return true; }
function nextRoute(r) { const o = ROUTES[r].o, i = o.findIndex(q => q[0] === S.route[r]); setRoute(r, o[(i + 1) % o.length][0]); }
function switches(dt) {
  const p = S.p; let on = null; for (const r in ROUTES) if (routeOpen(r) && hypot(p.x - ROUTES[r].at[0], (p.y - ROUTES[r].at[1]) * 1.15) < .62) on = r;
  if (!on) { S.sw = null; return; } if (!S.sw || S.sw.r !== on) S.sw = { r: on, t: 0, done: 0 }; if (S.sw.done || p.moving) { if (p.moving) S.sw.t = 0; return; } S.sw.t += dt; if (S.sw.t >= RULE.swWait) { S.sw.done = 1; nextRoute(on); }
}

/* ---------- one step ---------- */
function step(dt) {
  S.t += dt; if (S.turnT > 0) { S.turnT -= dt; if (S.turnT <= 0) { S.turnT = 0; emit('turned'); } }
  firstSteps(); movePlayer(dt); sources(dt); arrivals(dt); pots(dt); care(dt); workers(dt); healerHands(dt);
  for (const d of S.drops) { d.t += dt; const n = hypot(S.p.x - d.x, S.p.y - d.y) < 1.3; if (d.t >= RULE.coinWait || d.t > .45 && n) { d.got = 1; S.coins += d.v; S.ra += d.v; emit('coin', { x: d.x, y: d.y, v: d.v, near: n }); } } S.drops = S.drops.filter(d => !d.got);
  pads(dt); switches(dt);
  S.rt += dt; if (S.rt >= 5) { S.rate = S.rate ? lerp(S.rate, S.ra / S.rt, .14) : S.ra / S.rt; S.rt = S.ra = 0; }
  if (routeOpen('brew')) { S.waveT += dt; if (S.waveT > RULE.waveEvery) { S.waveT = 0; S.wave++; const w = waveNow(); if (w.n) emit('wave', w); } }
  if (allDone() && !S.ended) { S.endT += dt; if (S.endT > RULE.endAfter) { S.ended = 1; emit('end'); } }
}
/* the first steps follow what is really there, whatever the player did before */
function firstSteps() {
  const h = S.hint, p = S.p; if (!h || h === 'help') return; const m = S.care.mats.pl[0]; if (m && m.who && m.who.st === 'treat') { S.hint = 'help'; return; }
  const tea = p.good === 'tea' || here('pot', 'tea') >= 1 || here('mats', 'tea') >= 1; if (tea) { S.hint = 'tea'; return; }
  if (h === 'tea') S.hint = 'wait'; if (S.hint === 'wait' && !(S.pots[0] && S.pots[0].job) && here('pot', 'herb') < 1) S.hint = 'herb'; else if (S.hint === 'herb' && S.pots[0] && S.pots[0].job && !p.good) S.hint = 'wait';
}
/* ---------- the one thing to do now ---------- */
function goalNow() {
  const p = S.p; if (S.turnT > 0) return null; const t = [13, 17.9];
  if (S.hint === 'herb') return p.good === 'herb' ? { s: 'Bring the herbs to the pot', x: 11.7, y: 15.4 } : { s: 'Pick herbs in the patch', x: 8.6, y: 12.6 };
  if (S.hint === 'wait') return here('pot', 'water') >= 1 || S.pots[0] && S.pots[0].job ? { s: 'The tea is brewing', x: 13, y: 15.8 } : p.good === 'water' ? { s: 'Bring the water to the pot', x: 11.7, y: 15.4 } : { s: 'Fetch water from the spring', x: 19.4, y: 8.8 };
  if (S.hint === 'tea') return p.good === 'tea' || here('mats', 'tea') > 0 ? { s: 'Bring the tea to the mat', x: t[0], y: t[1] } : { s: 'Take the tea from the pot', x: 12.3, y: 15.9 };
  if (S.hint === 'help') return { s: 'Stand beside her and help', x: 11.5, y: 19.2 };
  const L = S.pads.filter(d => d.id !== 'era').concat(S.pads.filter(d => d.id === 'era')); if (!L.length) return null; const d = L.reduce((a, b) => b.cost - b.paid < a.cost - a.paid ? b : a), left = d.cost - d.paid, ok = S.coins >= left;
  if (!has('helper') && !ok) { const m = S.care.mats.pl[0]; if (m && m.who && m.who.st === 'treat') return { s: 'Stay beside them and help', x: 11.5, y: 19.2, pad: d }; }
  if (!has('gather')) { if (ok) return { s: 'Step on: ' + d.label, buy: 1, ok, x: d.x, y: d.y, pad: d }; if (p.good) { const h = S.hauls.find(h => h.g === p.good && lack(h) > 0); if (h) { const a = nodeAt(h.to)[0]; return { s: p.good === 'tea' ? 'Bring the tea to the mats' : 'Bring it to the pot', x: a[0], y: a[1], pad: d }; } }
    if (here('mats', 'tea') < 2) { if (here('pot', 'tea') > 0) return { s: 'Take the tea to the mats', x: 12.3, y: 15.9, pad: d }; if (here('pot', 'herb') < 1) return { s: 'More herbs for the pot', x: 8.6, y: 12.6, pad: d }; if (here('pot', 'water') < 1) return { s: 'Fetch water from the spring', x: 19.4, y: 8.8, pad: d }; } }
  return { s: d.label, x: d.x, y: d.y, pad: d, buy: 1, ok };
}
/* ---------- start, save, load, jump ---------- */
function startGame() {
  S = newState(); put_('patch', 'herb', 10); put_('spring', 'water', 12); put_('grove', 'wood', 6); put_('pot', 'water', 10); S.nodes.pot.h.tea = 0; buildGrid(); refresh();
  for (let i = 0; i < 4; i++) { const s = qSpot(CARE.mats.q, i), q = person({ st: 'q', t: 'tea', need: ['belly', 'fever'][i % 2], x: s[0], y: s[1], ready: 1 }); q.back = 1; S.care.mats.q.push(q); S.people.push(q); }
}
const packGame = () => ({ v: 1, t: S.t, coins: floor(S.coins + S.drops.reduce((a, d) => a + d.v, 0)), earned: S.earned, own: S.own, route: S.route, seen: S.seen, fresh: S.fresh, used: S.used, served: S.served, count: S.count, paid: S.paid, town: S.town, rate: S.rate, wave: S.wave, hint: S.hint, ended: S.ended, px: S.p.x, py: S.p.y, h: Object.fromEntries(Object.entries(S.nodes).map(([k, n]) => [k, n.h])) });
/* a save can be old, cut off or changed by hand: take only what makes sense */
const num = (v, a = 0, b = 1e12) => Number.isFinite(+v) ? clamp(+v, a, b) : a;
function unpackGame(o) {
  startGame(); for (const k of ['t', 'coins', 'earned', 'served', 'rate', 'wave']) S[k] = num(o[k]); S.wave = floor(S.wave); S.coins = floor(S.coins); S.ended = o.ended ? 1 : 0;
  const own = Object(o.own); for (const u of UPS) { const n = floor(num(own[u.id], 0, u.cost.length)); if (n) S.own[u.id] = n; } S.town = has('era') ? 1 : 0;
  for (const u of UPS) { const n = floor(num(Object(o.paid)[u.id], 0, u.cost[lv(u.id)] || 0)); if (n) S.paid[u.id] = n; } for (const r in ROUTES) { const v = Object(o.route)[r]; if (ROUTES[r].o.some(q => q[0] === v)) S.route[r] = v; if (routeOpen(r)) { S.seen[r] = 1; S.used[r + ':' + S.route[r]] = 1; if (Object(o.fresh)[r]) S.fresh[r] = 1; } for (const q of ROUTES[r].o) if (Object(o.used)[r + ':' + q[0]]) S.used[r + ':' + q[0]] = 1; }
  for (const t in TREAT) { const n = num(Object(o.count)[t]); if (n) S.count[t] = n; } S.hint = ['herb', 'wait', 'tea', 'help'].includes(o.hint) ? o.hint : null; S.p.x = num(o.px, .5, 25.5); S.p.y = num(o.py, 4, 31); if (!o.px || !o.py) { S.p.x = 13; S.p.y = 16.6; }
  for (const k in S.nodes) for (const g in FROM) { const n = num(Object(Object(o.h)[k])[g], 0, 40); if (n) S.nodes[k].h[g] = n; } if (has('hives')) { S.care.mats.q.length = 0; S.people.length = 0; } buildGrid(); refresh(); settle();
}
/* helpers start at their work, not at the edge of the world */
function settle() { crew(); for (const w of S.workers) { const a = spotOf(w.r === 'runner' ? 'pot' : w.r === 'wood' ? 'grove' : 'patch', w); w.x = a[0]; w.y = a[1]; } }
function awayPay(sec) { if (sec < RULE.awayAfter || !(S.rate > 0) || !has('helper') || !has('gather')) return 0; const n = floor(S.rate * RULE.awayShare * min(sec, RULE.awayCap)); S.coins += n; S.earned += n; return n; }
function grant(list) { for (const [id, n] of list) while (lv(id) < n) { S.own[id] = lv(id) + 1; } for (const r in ROUTES) if (routeOpen(r)) { S.seen[r] = 1; S.used[r + ':' + S.route[r]] = 1; } }
const STAGE = {
  first: [['helper', 1], ['gather', 1], ['mat', 1]],
  routes: [['helper', 1], ['gather', 2], ['mat', 2], ['hives', 2], ['runner', 1], ['stall', 1], ['pot2', 1], ['hut', 1]],
  era: [['helper', 1], ['gather', 2], ['mat', 3], ['hives', 2], ['runner', 1], ['stall', 1], ['pot2', 1], ['hut', 2], ['wood', 1], ['train', 1]],
  end: [['helper', 1], ['gather', 3], ['mat', 3], ['hives', 3], ['runner', 2], ['stall', 1], ['pot2', 1], ['hut', 2], ['wood', 1], ['train', 1], ['era', 1], ['loom', 1], ['bath', 2], ['drain', 1], ['house', 2], ['scribe', 1], ['midwife', 1], ['basket', 1]]
};
function jumpTo(k) {                                     // used by Skip ahead
  startGame(); S.hint = null; grant(STAGE[k]); S.served = { first: 14, routes: 90, era: 170, end: 500 }[k]; S.coins = { first: 65, routes: 60, era: 1500, end: 900 }[k]; if (k === 'end') { S.town = 1; S.endT = RULE.endAfter - 4; } refresh();
  for (const n in NODES) { const N = NODES[n]; if (N.need && !has(N.need)) continue; for (const g in N.stock || {}) if (S.hauls.some(h => h.to === n && h.g === g)) S.nodes[n].h[g] = floor(N.stock[g] * .6); for (const g in N.src || {}) S.nodes[n].h[g] = floor(N.src[g][1] * .7); } S.nodes.pot.h.tea = 6; S.t = 1; buildGrid(); refresh(); settle(); S.p.x = 13; S.p.y = k === 'era' ? 12.5 : 16.6;
}
