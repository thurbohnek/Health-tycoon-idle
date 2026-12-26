/* ===== the rules. Knows nothing about drawing. Fixed step: call step(1/30). ========================
   VIEW         [x0, y0, x1, y1] what the screen shows, in metres. The drawing sets it. From stage 8 on, places outside it are counted together (S.dept[k].far)
   S.c.ride     generation of moving floor or train. e.ride = { gen, kind, dx, dy } while e is carried, else null
   S.cls        { what, who, t, T } somebody is at school for a badge.   badgeOf(who) 0..2
   S            the whole state. S.stage 0..11, S.scene > 0 while a building goes up (S.sceneFrom, S.sceneT0)
   S.dept[k]    a treatment: { q:[people], pl:[places], open, on (somebody or you works there), busy 0..1 }
   place        { i, x, y, wx, wy, who, next, p 0..1, working }    who.st: go -> sit -> treat.  x,y middle of the unit, wx,wy where they get on and off
                Somebody who sits or is treated is still at wx,wy in the rules. Draw them at useOf(k, i).patient; who.t1 counts seconds since they came
   useOf(k, i)  how unit i of station k is used just now: { k, g, i, x, y, front, walk, patient, staff } in metres of the world (lift in px)
   staffAt(k)   where the hired people of station k stand: one for each unit, or EQUSE.hands of them
   S.h[place][good]  goods that lie at heart, wash, garden and in the rooms
   S.workers    hired people who walk. role gather | carry | coins; good, n = what they carry
   S.staffed    people who stand at a station: hired(k)
   S.piles      money on the floor: { k, i, x, y, v }.  Walk through to take it
   S.pads       what can be bought now: { id, x, y, cost, paid, big, wait }  wait > 0: this many other things first (only the building)
   S.neck       { k: station, why: 'staff'|'goods'|'carry'|'room', g } what holds everything up: draw it red
   EV           things that happened, for sound and pictures: emit(type, data)
   gen(k)       generation of the equipment at a station (-1: nothing there yet)
================================================================================================= */
let S = null, EV = [], UID = 1, VIEW = null;
const LOOKN = 13;
const emit = (type, d = {}) => { EV.push({ type, ...d }); if (EV.length > 400) EV.splice(0, 200); };
const INPUT = { x: 0, y: 0 };
const has = id => S.own[id] === 1;
const ST_ = () => STAGES[S.stage];
/* counted from what is owned; kept in S.c so that it is only done when something is bought */
function recount() {
  const c = { gen: {}, hire: {}, beds: 1, hands: 0, tubes: 0, ride: 0, drones: 0, bots: 0, great: 0, badge: { carer: 0, healer: 0, walker: 0 }, head: {} }; for (const k in GENS) c.gen[k] = FROM_NONE.includes(k) ? -1 : 0;
  for (const b of BUYS) if (has(b.id)) { if (b.kind === 'gear') c.gen[b.what]++; else if (b.kind === 'hire') c.hire[b.what] = (c.hire[b.what] || 0) + 1; else if (b.kind === 'beds') c.beds += b.what; else if (b.kind === 'hands') c.hands++; else if (b.kind === 'tubes' || b.kind === 'drones' || b.kind === 'bots' || b.kind === 'great') c[b.kind] = 1; else if (b.kind === 'ride') c.ride++; else if (b.kind === 'head') c.head[b.what] = 1; else if (b.kind === 'badge') { for (const k in c.badge) if (b.what === 'all' || b.what === k) c.badge[k]++; } else if (b.kind === 'build') S.stage = max(S.stage, b.what); }
  if (c.hire.keeper) c.gen.desk = 0; c.beds = min(c.beds, ST_().beds.length); S.c = c;
  if (S.stage > 8) S.own.card = S.own.tap = 1;            // from here on it is in the door: nobody has to buy the readers any more
  c.fix = {}; for (const b of BUYS) if (!has(b.id) && b.st <= S.stage) c.fix[b.kind === 'beds' ? 'ward' : b.what] = 1;      // stations that something can be bought for now
  c.warm = 1 + RULE.warmPay * (c.gen.light + 1 + c.gen.bench + 1 + c.gen.store) * RULE.fame ** BUYS.filter(b => b.st > 7 && has(b.id)).length; S.hauls = hauls();
}
const gen = k => S.c.gen[k] ?? 0, hired = who => S.c.hire[who] || 0;
const headed = k => !!S.c.head[WINGOF[k]], kindOfStaff = who => who === 'carer' ? 'carer' : HIRES[who] && HIRES[who].role ? 'walker' : 'healer', badgeOf = who => HIRES[who] ? S.c.badge[kindOfStaff(who)] : 0;
const isOpen = k => k in MAKE ? S.stage >= MAKE[k].from : S.stage >= CARE[k].from && (!CARE[k].need || has(CARE[k].need));
const staffOf = k => k === 'ward' ? hired('carer') : hired(DOES[k]);
/* what people pay with now. From the card readers on it comes by itself, and nothing lies on the floor any more but thank-you gifts */
const payKind = () => { const n = S.stage; return n > 9 ? 'thread' : n > 8 ? 'door' : has('tap') ? 'tap' : has('card') ? 'card' : n > 5 ? 'cash' : ['gifts', 'gifts', 'silver', 'coins', 'coins', 'coins'][n]; }, selfPay = () => S.stage > 8 || has('card') || has('tap');
const route = r => has(ROUTES[r].need) ? S.route[r] : ROUTES[r].o[0][0];
const routeOpen = r => has(ROUTES[r].need);
const here = (k, g) => (S.h[k] && S.h[k][g]) || 0;
const put_ = (k, g, n) => { const h = S.h[k] || (S.h[k] = {}); h[g] = max(0, (h[g] || 0) + n); };
const roomFor = g => RULE.stock[g][0] + RULE.stock[g][1] * S.stage;

function newState() {
  return { v: 1, t: 0, stage: 0, coins: RULE.start, earned: 0, own: {}, paid: {}, route: Object.fromEntries(Object.keys(ROUTES).map(r => [r, ROUTES[r].o[0][0]])), fresh: {}, served: 0, count: {}, h: {}, res: {}, inc: {}, dept: {}, people: [], workers: [], piles: [], pads: [], loss: {}, neck: null, nkT: 0, scene: 0, sceneFrom: 0, brew: { on: 0, p: 0 }, wash: { on: null, p: 0 }, mk: {}, cls: null, wingT: 0, droneT: 0, herbT: 0, tubeT: 0, rate: 0, ra: 0, rt: 0, seq: 0, sw: null, buyT: 0, gift: 0, hint: 'take', ended: 0, endT: 0, c: null,
    p: { x: 31.3, y: 23.7, vx: 0, vy: 0, v: 5, f: 1, back: 0, ph: 0, good: null, n: 0, act: 0, idle: 0, moving: 0 } };
}

/* ---------- walls and things in the way: a grid, and the shortest way round ---------- */
const PC = .5; let PW = 1, PH = 1, OX = 0, OY = 0, PGRID = new Uint8Array(1), PCACHE = new Map(), PV = 1, SAME = 0;      // SAME: goes up when the grid gets a new size
const sizeGrid = () => { const [x0, y0, x1, y1] = ST_().bounds, w = (x1 - x0) / PC, h = (y1 - y0) / PC; if (w !== PW || h !== PH || x0 !== OX || y0 !== OY) { PW = w; PH = h; OX = x0; OY = y0; PGRID = new Uint8Array(w * h); AG = new Float32Array(w * h); AP = new Int32Array(w * h); AS = new Uint32Array(w * h); AT = 0; SAME++; } };
let AG, AP, AS, AT = 0;
const EQW = { medicine: [.95, .4], garden: [1.15, .55], wash: [1.2, .4], ward: [.55, .3], desk: [.75, .3], bench: [.95, .3], bones: [.8, .4], teeth: [.7, .4], birth: [.8, .4], eyes: [.8, .4], mind: [.45, .35], surgery: [.8, .4], rescue: [.8, .4], scan: [[1.95, .4], [1.95, .4], [1.95, .4], [1.2, .4]], vehicle: [1.6, .55],
  home: [[.7, .4], [.95, .45], [.75, .4]], pool: [[1.7, .5], [1.15, .5], [.8, .45]], school: [[.6, .4], [1.05, .4], [.8, .45]], kids: [[.6, .4], [1.05, .45], [.95, .5]], vaccine: [[.6, .4], [.6, .3]], lab: [1.45, .45], rounds: [[1.7, .55], [1.2, .55]], vats: [1.7, .45], organs: [1.05, .45], limbs: [.95, .45], sleep: [1.1, .5], micro: [[1.1, .5], [.7, .4]], town: [[1.2, .45], [1.4, .5]], memory: [1.2, .5] };
/* walls as lines: [x0, y0, x1, y1] with the doors cut out */
function wallLines(n) {
  const s = STAGES[n], L = [], cut = (x0, y0, x1, y1, D) => { const hor = y0 === y1, a = hor ? x0 : y0, b = hor ? x1 : y1; let c = a; for (const [p, w] of D.filter(d => hor ? abs(d[1] - y0) < .1 && d[0] > x0 && d[0] < x1 : abs(d[0] - x0) < .1 && d[1] > y0 && d[1] < y1).map(d => [hor ? d[0] : d[1], d[2] / 2]).sort((q, r) => q[0] - r[0])) { if (p - w > c) L.push(hor ? [c, y0, p - w, y0] : [x0, c, x0, p - w]); c = p + w; } if (b > c) L.push(hor ? [c, y0, b, y0] : [x0, c, x0, b]); };
  const box = (x, y, w, d, D) => { cut(x, y, x + w, y, D); cut(x, y + d, x + w, y + d, D); cut(x, y, x, y + d, D); cut(x + w, y, x + w, y + d, D); };
  if (s.w) box(30 - s.w / 2, 22 - s.d / 2, s.w, s.d, [s.door, ...(s.gates || [])]);
  for (const r of s.rooms) if (!r.open) box(r.x, r.y, r.w, r.d, [[...r.door, 2]]);
  for (const h of s.houses) if (!h.buy || !S || has(h.buy)) box(h.x - h.w / 2, h.y - h.d / 2, h.w, h.d, [[...h.door, 2]]);
  return L;
}
function solids() {                                      // boxes [x0, y0, x1, y1]
  const s = ST_(), L = [[30 - s.heart[0], s.heart[1], 30 + s.heart[0], s.heart[2]]];
  for (const [x, y] of s.metro || []) L.push([x - 1.3, y - 1, x + 1.3, y - .25]);
  if (S.stage > 7) { const b = s.bounds; L.push([b[0], b[1], b[2], NORTH - .3]); for (const d of s.decor) L.push([d.x, d.y, d.x + d.w, d.y + d.d]); L.push([s.tower[0] - .55, s.tower[1] - .35, s.tower[0] + .55, s.tower[1] + .2]); for (const k in s.heads) L.push([s.heads[k][0] - .5, s.heads[k][1] - .3, s.heads[k][0] + .5, s.heads[k][1] + .25]); }
  for (const k in s.spots) { let e = EQW[k]; if (e && Array.isArray(e[0])) e = e[min(gen(k), e.length - 1)]; if (!e || k in CARE && k !== 'ward' && !isOpen(k) || gen(k) < 0 && k in GENS) continue; if (k in MAKE && S.stage < MAKE[k].from) continue; for (const [x, y] of k in CARE && k !== 'ward' ? useGen(k, gen(k)).units.map((q, i) => unitAt(k, i)) : [s.spots[k]]) L.push(k === 'garden' && gen(k) > 1 ? [x - (gen(k) > 2 ? 1.6 : 1.15), y - (gen(k) > 2 ? 1.9 : 1.1), x + (gen(k) > 2 ? 1.6 : 1.15), y + .5] : [x - e[0], y - e[1], x + e[0], y + e[1]]); }
  for (let i = 0; i < S.c.beds; i++) { const [x, y] = s.beds[i]; L.push([x - .95, y - .4, x + .95, y + .4]); } return L;
}
function buildGrid() {
  sizeGrid(); PCACHE.clear(); PV++; const g = .24, B = solids().map(b => [b[0] - g, b[1] - g, b[2] + g, b[3] + g]).concat(wallLines(S.stage).map(l => [l[0] - .3, l[1] - .3, l[2] + .3, l[3] + .3]));
  PGRID.fill(0);
  for (const b of B) for (let j = max(0, floor((b[1] - OY) / PC)); j < min(PH, Math.ceil((b[3] - OY) / PC)); j++) for (let i = max(0, floor((b[0] - OX) / PC)); i < min(PW, Math.ceil((b[2] - OX) / PC)); i++) { const x = OX + (i + .5) * PC, y = OY + (j + .5) * PC; if (x > b[0] && x < b[2] && y > b[1] && y < b[3]) PGRID[j * PW + i] = 1; }
  /* corners that nobody can get into count as filled, so that nobody is ever sent there */
  const d = ST_().door, seen = new Uint8Array(PW * PH), Q = [floor((d[1] + 1 - OY) / PC) * PW + floor((d[0] - .9 - OX) / PC)]; seen[Q[0]] = 1; while (Q.length) { const c = Q.pop(), i = c % PW; for (const n of [i ? c - 1 : -1, i < PW - 1 ? c + 1 : -1, c - PW, c + PW]) if (n >= 0 && n < PW * PH && !seen[n] && !PGRID[n]) { seen[n] = 1; Q.push(n); } } for (let c = 0; c < PW * PH; c++) if (!seen[c]) PGRID[c] = 1;
}
const cellOf = (x, y) => clamp(floor((y - OY) / PC), 0, PH - 1) * PW + clamp(floor((x - OX) / PC), 0, PW - 1), mid = c => [OX + (c % PW + .5) * PC, OY + (floor(c / PW) + .5) * PC];
const blocked = (x, y) => PGRID[cellOf(x, y)] === 1;
function freeCell(x, y) { const c = cellOf(x, y); if (!PGRID[c]) return c; let best = -1, bd = 1e9; const ci = c % PW, cj = floor(c / PW), R = S.stage > 7 ? 13 : 8; for (let j = max(0, cj - R); j < min(PH, cj + R + 1); j++) for (let i = max(0, ci - R); i < min(PW, ci + R + 1); i++) if (!PGRID[j * PW + i]) { const d = hypot(OX + (i + .5) * PC - x, (OY + (j + .5) * PC - y) * 1.01 - .001); if (d < bd) { bd = d; best = j * PW + i; } } return best; }
function clearLine(x0, y0, x1, y1) { const d = hypot(x1 - x0, y1 - y0), n = Math.ceil(d / .17); for (let i = 1; i < n; i++) if (blocked(lerp(x0, x1, i / n), lerp(y0, y1, i / n))) return false; return true; }
let HF = new Float64Array(1024), HC = new Int32Array(1024);
/* the marks of the last search are told from the new ones by a number (AT), so nothing has to be wiped. In the big stages it looks only near the straight line first */
function cells(a, b) {                                   // A* between two free squares, remembered both ways
  const key = a * 1e5 + b, got = PCACHE.get(key); if (got !== undefined) return got; const back = PCACHE.get(b * 1e5 + a); if (back !== undefined) { const r = back && back.slice().reverse(); PCACHE.set(key, r); return r; }
  let out = null; for (const room of S.stage > 7 ? [16, 60, 1e4] : [1e4]) if ((out = search(a, b, room))) break;
  if (PCACHE.size > 6000) PCACHE.clear(); PCACHE.set(key, out); return out;
}
function search(a, b, room) {
  if (AT > 4e9) { AS.fill(0); AT = 0; } AT += 2; const T = AT, D = AT + 1, ai = a % PW, aj = floor(a / PW), bi = b % PW, bj = floor(b / PW), I0 = max(0, min(ai, bi) - room), I1 = min(PW - 1, max(ai, bi) + room), J0 = max(0, min(aj, bj) - room), J1 = min(PH - 1, max(aj, bj) + room), h = (i, j) => { const dx = abs(i - bi), dy = abs(j - bj); return max(dx, dy) + .414 * min(dx, dy); }; let n = 0;
  const push = (c, f) => { if (n === HF.length) { const q = new Float64Array(n * 2), r = new Int32Array(n * 2); q.set(HF); r.set(HC); HF = q; HC = r; } let i = n++; while (i) { const p = i - 1 >> 1; if (HF[p] <= f) break; HF[i] = HF[p]; HC[i] = HC[p]; i = p; } HF[i] = f; HC[i] = c; };
  const pop = () => { const r = HC[0], f = HF[--n], c = HC[n]; if (n) { let i = 0; for (;;) { let k = i * 2 + 1; if (k >= n) break; if (k + 1 < n && HF[k + 1] < HF[k]) k++; if (HF[k] >= f) break; HF[i] = HF[k]; HC[i] = HC[k]; i = k; } HF[i] = f; HC[i] = c; } return r; };
  AG[a] = 0; AP[a] = -1; AS[a] = T; push(a, h(ai, aj));
  while (n) { const c = pop(); if (AS[c] === D) continue; AS[c] = D; if (c === b) { const out = []; for (let q = b; q >= 0; q = AP[q]) out.push(q); return out.reverse(); } const ci = c % PW, cj = floor(c / PW);
    for (let dj = -1; dj < 2; dj++) for (let di = -1; di < 2; di++) { if (!di && !dj) continue; const i = ci + di, j = cj + dj; if (i < I0 || j < J0 || i > I1 || j > J1) continue; const m = j * PW + i; if (PGRID[m] || AS[m] === D || di && dj && (PGRID[cj * PW + i] || PGRID[j * PW + ci])) continue; const g = AG[c] + (di && dj ? 1.414 : 1); if (AS[m] !== T || g < AG[m]) { AS[m] = T; AG[m] = g; AP[m] = c; push(m, g + h(i, j)); } } }
  return null;
}
/* ---------- moving floors and the train ---------- */
/* the lines of one generation, made ready: length up to each corner, where each stop lies on it, and the two lanes (each to the right of its direction) */
const LANES = []; function lanes(g) { return LANES[g] || (LANES[g] = RIDES[g].lines.map(l => { const P = l.pts, len = [0]; for (let i = 1; i < P.length; i++) len.push(len[i - 1] + hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const at = s => { let i = 1; while (i < P.length - 1 && s > len[i]) i++; const k = (s - len[i - 1]) / (len[i] - len[i - 1]); return [lerp(P[i - 1][0], P[i][0], k), lerp(P[i - 1][1], P[i][1], k), i]; }, sOf = q => { let b = 0, bd = 1e9; for (let i = 1; i < P.length; i++) { const L = len[i] - len[i - 1], k = clamp(((q[0] - P[i - 1][0]) * (P[i][0] - P[i - 1][0]) + (q[1] - P[i - 1][1]) * (P[i][1] - P[i - 1][1])) / (L * L)), d = hypot(lerp(P[i - 1][0], P[i][0], k) - q[0], lerp(P[i - 1][1], P[i][1], k) - q[1]); if (d < bd - 1e-6) { bd = d; b = len[i - 1] + k * L; } } return b; };
  const dir = i => { const L = len[i] - len[i - 1]; return [(P[i][0] - P[i - 1][0]) / L, (P[i][1] - P[i - 1][1]) / L]; };
  /* the way from s0 to s1 on the right-hand lane */
  const way = (s0, s1) => { const f = s1 > s0 ? 1 : -1, off = (i, j) => { const a = dir(i), b = i === j ? [0, 0] : dir(j); return [-(a[1] + b[1]) * .5 * f, (a[0] + b[0]) * .5 * f]; }, out = [], put = (x, y, o) => out.push([x + o[0], y + o[1], g]); let a = at(s0), b = at(s1), i = a[2], e = b[2]; if (f > 0 && i < P.length - 1 && s0 >= len[i] - 1e-6) i++; if (f < 0 && i > 1 && s0 <= len[i - 1] + 1e-6) i--; if (f < 0 && e < P.length - 1 && s1 >= len[e] - 1e-6) e++; put(a[0], a[1], off(i, i)); for (let q = i; q !== e; q += f) { const c = P[f > 0 ? q : q - 1]; put(c[0], c[1], off(q, q + f)); } put(b[0], b[1], off(e, e)); return out; };
  return { stops: l.stops.map(q => ({ x: q[0], y: q[1], s: sOf(q) })), way }; })); }
/* is it quicker to be carried? -> [[x, y, 0 | generation]...] or null. Counted in seconds, walking ways a bit longer than the straight line */
function carried(x0, y0, x1, y1, v) {
  const g = S.c.ride; if (!g || hypot(x1 - x0, y1 - y0) < RULE.ride.from) return null; const R = RIDES[g], L = lanes(g), W = 1.18 / v, V = 1 / (R.kind === 'floor' ? v + RULE.ride.floor : RULE.ride.train), wk = (a, b, c, d) => hypot(a - c, b - d) * W, B = R.kind === 'train' ? RULE.ride.board : .1; let best = wk(x0, y0, x1, y1) * .92 - .25, way = null;
  const on = l => l.stops.map(q => wk(x0, y0, q.x, q.y)), off = l => l.stops.map(q => wk(q.x, q.y, x1, y1)), A = L.map(on), Z = L.map(off);
  L.forEach((l, k) => { for (let i = 0; i < l.stops.length; i++) for (let j = 0; j < l.stops.length; j++) if (i !== j) { const t = A[k][i] + Z[k][j] + B + abs(l.stops[i].s - l.stops[j].s) * V; if (t < best) { best = t; way = [[l, i, j]]; } } });
  L.forEach((l, k) => L.forEach((m, n) => { if (k === n) return; let c = null, cd = 1e9; l.stops.forEach((p, i) => m.stops.forEach((q, j) => { const d = hypot(p.x - q.x, p.y - q.y); if (d < cd) { cd = d; c = [i, j]; } })); let a = null, z = null, at = 1e9, zt = 1e9; l.stops.forEach((p, i) => { const t = A[k][i] + abs(p.s - l.stops[c[0]].s) * V; if (i !== c[0] && t < at) { at = t; a = i; } }); m.stops.forEach((p, j) => { const t = Z[n][j] + abs(p.s - m.stops[c[1]].s) * V; if (j !== c[1] && t < zt) { zt = t; z = j; } }); const t = at + zt + cd * W + 2 * B; if (t < best) { best = t; way = [[l, a, c[0]], [m, c[1], z]]; } }));
  return way && way.map(([l, i, j]) => l.way(l.stops[i].s, l.stops[j].s));
}
/* -> points to walk through. exact: go all the way onto a bed or chair at the end. null: no way */
/* v: how fast somebody walks who may use moving floors and the train. Points with a third number are reached by being carried */
function findPath(x0, y0, x1, y1, exact, v) {
  const R = v && S.c.ride ? carried(x0, y0, x1, y1, v) : null; if (R) { const out = []; let x = x0, y = y0; for (const r of R) { const a = findPath(x, y, r[0][0], r[0][1]); if (!a) return findPath(x0, y0, x1, y1, exact); out.push(...a, ...r.slice(1)); [x, y] = r[r.length - 1]; } const z = findPath(x, y, x1, y1, exact); return z ? out.concat(z) : findPath(x0, y0, x1, y1, exact); }
  const a = freeCell(x0, y0), b = freeCell(x1, y1); if (a < 0 || b < 0) return null; const bad = blocked(x1, y1), end = bad ? mid(b) : [x1, y1], out = [];
  if (blocked(x0, y0)) { out.push(mid(a)); [x0, y0] = mid(a); }
  if (clearLine(x0, y0, end[0], end[1])) out.push(end);
  else { const c = cells(a, b); if (!c) return null; const pts = c.slice(1, -1).map(mid).concat([end]); let cx = x0, cy = y0, i = 0; while (i < pts.length) { let j = i; for (let k = i + 1; k < pts.length; k++) if (clearLine(cx, cy, pts[k][0], pts[k][1])) j = k; else if (k - j > 6) break; out.push(pts[j]); [cx, cy] = pts[j]; i = j + 1; } }
  if (bad && exact) out.push([x1, y1]); return out;
}
/* move e towards x,y. true when it is there */
let WAYS = 0; /* a long way costs time to find: only a few in one step. The others stand still for a moment */
function go(e, x, y, dt) {
  if (e.gx !== x || e.gy !== y || e.pv !== PV) { const near = hypot(x - e.x, y - e.y), step1 = near < .9 || S.stage > 7 && near < 3.5 && !blocked(e.x, e.y) && !blocked(x, y) && clearLine(e.x, e.y, x, y); /* one place further in the line: no search */ if (!step1 && ++WAYS > (S.stage > 7 ? 3 : 4)) { e.moving = 0; return false; } e.gx = x; e.gy = y; e.pv = PV; e.path = step1 ? [[x, y]] : findPath(e.x, e.y, x, y, 1, e.look === undefined ? e.v : 0) || [[x, y]]; e.pi = 0; }
  let t = dt, mv = 0; e.ride = null; while (t > 1e-7 && e.pi < e.path.length) { const q = e.path[e.pi], v = q[2] ? rideV(q[2], e.v) : e.v, dx = q[0] - e.x, dy = q[1] - e.y, d = hypot(dx, dy); if (d < 1e-3) { e.pi++; continue; } const k = min(1, v * t / d); e.x += dx * k; e.y += dy * k; if (q[2]) e.ride = { gen: q[2], kind: RIDES[q[2]].kind, dx: dx / d, dy: dy / d }; else mv += d * k; if (abs(dx) > .08) e.f = dx > 0 ? 1 : -1; e.back = dy < -abs(dx) * .6 ? 1 : 0; t -= d * k / v; if (k === 1) e.pi++; }
  e.moving = mv > 1e-4 ? 1 : 0; e.ph += mv * 3.3; return e.pi >= e.path.length;
}
const rideV = (g, v) => RIDES[g].kind === 'floor' ? v + RULE.ride.floor : RULE.ride.train;

/* ---------- goods ---------- */
function hauls() { const o = [{ g: 'herb', from: 'garden', to: 'heart' }]; for (const k in CARE) if (isOpen(k)) { for (const g in CARE[k].use) o.push({ g, from: FROM[g], to: k }); if (CARE[k].extra && S.stage >= 3) for (const g in CARE[k].extra) o.push({ g, from: FROM[g], to: k, extra: 1 }); } return o; }
const capOf = h => h.to === 'ward' || h.to === 'heart' ? roomFor(h.g) : min(8, floor(roomFor(h.g) * .5) + 1);
const incOf = (k, g) => S.inc[k + g] || 0, resOf = (k, g) => S.res[k + g] || 0;
const lack = h => 1 - (here(h.to, h.g) + incOf(h.to, h.g)) / capOf(h);
const free = (k, g) => here(k, g) - resOf(k, g);
const stageDrop = k => ST_().drop[k], nearP = (a, r) => a && hypot(S.p.x - a[0], (S.p.y - a[1]) * 1.05) < r;
const outRoom = g => roomFor(g) * 1.2;
function makeGoods(dt) {
  const n = S.stage, R = RULE; if (n < 1) { S.selfT = (S.selfT || 0) + dt; if (S.selfT > R.selfEvery) { S.selfT = 0; if (!hired('gatherer') && here('heart', 'herb') < 1 && here('garden', 'herb') >= 1) { put_('garden', 'herb', -1); put_('heart', 'herb', 1); } if ((S.served > 0 || S.t > 20) && here('ward', 'med') < 1 && here('heart', 'med') >= 1) { put_('heart', 'med', -1); put_('ward', 'med', 1); } } }
  S.herbT += dt * R.herb * (1 + R.herbGear * gen('garden')) * R.grow[n]; if (S.herbT >= 1) { S.herbT = 0; if (here('garden', 'herb') < outRoom('herb')) put_('garden', 'herb', 1); }
  /* the pot, later the still, the boiler ... */
  const b = S.brew, strong = route('medicine') === 'drops', atH = nearP(stageDrop('heart'), R.near) && !S.p.moving; if (!b.on && here('heart', 'herb') >= 1 && here('heart', 'med') < outRoom('med')) { put_('heart', 'herb', -1); b.on = 1; b.p = 0; }
  if (b.on) { if (atH && !S.p.act) { S.p.act = 'stir'; S.p.actX = 30; } b.p += dt / R.brew * (1 + R.brewGear * (gen('medicine') + 1)) * R.grow[n] * (atH ? R.help : 1) * (strong ? .75 : 1); if (b.p >= 1) { b.on = 0; b.p = 0; put_('heart', 'med', strong ? 1.5 : R.brewMakes); emit('brewed', {}); } }
  /* washing: linen, and from the infirmary on clean tools */
  if (n >= 3) { const w = S.wash, me = nearP(ST_().staff.wash, R.near) && !S.p.moving, on = hired('washer') || me, need = g => here('wash', g) + S.hauls.filter(h => h.g === g).reduce((a, h) => a + here(h.to, g) * .3, 0), tools = isOpen('surgery'), r = route('wash');
    w.busy = 0; if (!w.on) { const L = ['linen', ...(tools ? ['kit'] : [])].filter(g => here('wash', g) < outRoom(g)); if (L.length) { L.sort((a, b2) => need(a) / roomFor(a) * (r === a ? .4 : 1) - need(b2) / roomFor(b2) * (r === b2 ? .4 : 1)); w.on = L[0]; w.p = 0; } }
    if (w.on && on) { w.busy = 1; if (me && !S.p.act) { S.p.act = 'wash'; S.p.actX = ST_().spots.wash[0]; } w.p += dt / R.wash * (1 + R.washGear * gen('wash')) * (n > 7 ? R.grow[n] / 4 : 1) * (me && hired('washer') ? R.help : 1); if (w.p >= 1) { put_('wash', w.on, w.on === 'kit' ? 1 : 2); emit('washed', { g: w.on }); w.on = null; } } }
  /* lab and organ garden: one thing all the time */
  for (const k in MAKE) { const M_ = MAKE[k]; if (n < M_.from) continue; const w = S.mk[k] || (S.mk[k] = { p: 0, busy: 0 }), me = nearP(ST_().staff[k], R.near) && !S.p.moving, r = route(k); w.busy = 0; if (!(hired(DOES[k]) || me) || here(k, M_.good) >= outRoom(M_.good)) continue; w.busy = 1; if (me && !S.p.act) { S.p.act = 'wash'; S.p.actX = ST_().spots[k][0]; }
    w.p += dt / M_.time * (1 + R.makeGear * gen(k)) * R.grow[n] / R.grow[M_.from] * (1 + R.badge.heal * S.c.badge.healer) * (me && hired(DOES[k]) ? R.help : 1) * (r === 'slow' ? .62 : 1); if (w.p >= 1) { w.p = 0; put_(k, M_.good, M_.makes * (r === 'strong' ? .5 : 1)); emit('made', { k, g: M_.good }); } }
  /* a wing with a head gets its goods by itself, by small lifts in the wall. Drones bring anything anywhere */
  if (n > 7) { const send = (all, m, ev) => { const h = S.hauls.filter(h => (all || headed(h.to)) && lack(h) > .15 && free(h.from, h.g) >= 1).sort((a, b2) => lack(b2) * (b2.extra ? .75 : 1) * (b2.g === 'herb' ? .6 : 1) - lack(a) * (a.extra ? .75 : 1) * (a.g === 'herb' ? .6 : 1))[0]; if (!h) return; const q = min(m, floor(free(h.from, h.g)), max(1, floor(lack(h) * capOf(h)))); put_(h.from, h.g, -q); put_(h.to, h.g, q); if (ev) emit(ev, { from: h.from, to: h.to, g: h.g }); };
    S.wingT += dt; if (S.wingT > R.wingEvery) { S.wingT = 0; for (const w in S.c.head) send(0, 4); } if (S.c.drones) { S.droneT += dt; if (S.droneT > R.droneEvery) { S.droneT = 0; send(1, 4, 'drone'); } } }
  /* air tubes: medicine flies to where it is missing */
  if (S.c.tubes) { S.tubeT += dt; if (S.tubeT > R.tube) { S.tubeT = 0; if (free('heart', 'med') >= 2) { const h = S.hauls.filter(h => h.g === 'med' && lack(h) > .15).sort((a, b2) => lack(b2) - lack(a))[0]; if (h) { put_('heart', 'med', -2); put_(h.to, 'med', 2); emit('tube', { to: h.to }); } } } }
}

/* ---------- people who come ---------- */
function person(o) { S.seq++; return { id: UID++, look: 1 + (S.seq * 5 + 1) % LOOKN, x: 0, y: 0, v: RULE.people + S.stage * .1, f: 1, back: 0, ph: Math.random() * 6, mood: .1 + Math.random() * .25, t0: Math.random() * 9, moving: 0, ...o }; }
function qSpot(Q, i) { if (Q[5]) { const r = i >> 1; return [Q[0] + (Q[4] < 6 && i === 4 ? -.15 : i % 2 ? .52 : -.52) + Q[2] * r, Q[1] + Q[3] * r + (i % 2 ? .6 : 0)]; } return [Q[0] + Q[2] * i + (i ? ((i * 7) % 3 - 1) * .1 : 0), Q[1] + Q[3] * i]; }
const placesOf = k => k === 'ward' ? S.c.beds : useGen(k, gen(k)).units.length;
function unitAt(k, i) { const s = ST_(); if (k === 'ward') return s.beds[i]; const a = s.spots[k], u = useGen(k, gen(k)).units[i]; return [a[0] + u[0], a[1] + u[1]]; }
/* the same answer until something is bought or built, so it is kept */
let USES = new Map(), USEC = null, USES_ = -1; const keptUse = () => { if (USEC !== S.c || USES_ !== S.stage) { USES.clear(); USEC = S.c; USES_ = S.stage; } return USES; };
function useOf(k, i, at, g) { if (at !== undefined || g !== undefined) return useOf_(k, i, at, g); const U = keptUse(); let L = U.get(k); if (!L) U.set(k, L = []); return L[i] || (L[i] = useOf_(k, i)); }
function useOf_(k, i, at = unitAt(k, i), g = gen(k)) { const E = useGen(k, g), one = q => { q = Array.isArray(q) ? q[i % q.length] : q; return q && { lift: 0, f: 1, tool: 0, face: 0, ...q, x: at[0] + q.dx, y: at[1] + q.dy }; }, w = E.walk || [.35, .95]; return { k, g, i, x: at[0], y: at[1], front: E.front, walk: [at[0] + w[0], at[1] + w[1]], patient: one(E.patient), staff: one(E.staff) }; }
const staffAt = k => { const U = keptUse(), q = 's|' + k; let L = U.get(q); if (!L) U.set(q, L = staffAt_(k)); return L; }, staffAt_ = k => { const n = placesOf(k), h = min(n, useGen(k, gen(k)).hands || n); return Array.from({ length: h }, (q, i) => useOf(k, i).staff); };
/* the right people for each treatment. LOOKS: 3, 9 and 13 are children; 4, 6, 8 and 11 grown women */
const KIDS = [3, 9, 13], WOMEN = [4, 6, 8, 11], GROWN = { surgery: 1, mind: 1, rescue: 1, scan: 1 };
/* looks that are drawn already (the rules can run without the drawing) */
const drawn_ = n => typeof LOOKS === 'undefined' || !!LOOKS[n], WHOIS = {}, whoOf = k => WHOIS[k] || (WHOIS[k] = CARE[k].who.filter(drawn_).length ? CARE[k].who.filter(drawn_) : [2, 4, 5, 6, 8, 10]);
const lookFor = (k, n) => { if (CARE[k].who) { const L = whoOf(k); return L[n % L.length]; } if (k === 'birth') { S.mum = (S.mum || 0) + 1; return WOMEN[S.mum % 4]; } return GROWN[k] && KIDS.includes(n) ? [1, 5, 12][KIDS.indexOf(n)] : n; };
const timeOf = k => { const c = CARE[k]; let t = c.time; if (k === 'ward') { t *= RULE.wardTime[S.stage] / (1 + RULE.wardGear * gen('ward')); if (route('ward') === 'rest') t *= 1.6; } else t *= (1 + .05 * S.stage) / (1 + RULE.gearFast * gen(k)); if (k === 'mind' && route('mind') === 'talk') t *= 1.25; if (S.stage > 7) { t /= 1 + RULE.badge.heal * S.c.badge[k === 'ward' ? 'carer' : 'healer']; if (route('school') === 'hands' && routeOpen('school')) t *= .93; if (k === 'organs' && route('vats') === 'slow') t *= 1.2; } return t; };
const payOf = (k, x) => { const c = CARE[k]; let v = c.pay * RULE.mul[S.stage] * (1 + RULE.gearPay * gen(k)) * S.c.warm; if (x) v *= RULE.extraPay; if (c.use.med && route('medicine') === 'drops') v *= 1.4; if (k === 'ward' && route('ward') === 'rest') v *= 1.5; if (routeOpen('mind') && hired('musician')) { if (route('mind') === 'music') v *= 1.06; else if (k === 'mind') v *= 1.9; } if (S.stage > 7) { if (routeOpen('school') && route('school') === 'words') v *= 1.08; if (c.use.vac && route('lab') === 'strong') v *= 1.6; if (k === 'organs' && route('vats') === 'slow') v *= 1.75; if (S.c.great) v *= RULE.great; } return max(1, Math.round(v)); };
const can = k => Object.entries(CARE[k].use).every(([g, n]) => here(k, g) >= n);
/* a small extra to pick up by hand: flowers, a drawing, a cake. Nobody needs it */
function thanks(k, v) { const G = RULE.thanks; if (S.scene > 0 || S.t - (S.thT || 0) < G[0] || S.piles.filter(p => p.k === 'thanks').length >= G[1]) return; const a = !headed(k) && ST_().coins[k] && ST_().coins[k][0]; if (!a || hypot(a[0] - S.p.x, a[1] - S.p.y) > 24 || S.piles.some(p => hypot(p.x - a[0] - .8, p.y - a[1] - .35) < .3)) return; const f = freeCell(a[0] + .8, a[1] + .35), q = f >= 0 ? mid(f) : a; S.thT = S.t; v = Math.round(max(v, S.rate * G[2])); S.earned += v; S.piles.push({ id: UID++, k: 'thanks', x: q[0], y: q[1], v, t: 0 }); }
const TOWER = () => { const a = ST_().tower; return [a[0], a[1] + .9]; };
function tops(v) { const G = RULE.gift; if (S.gift || !S.pads.length || S.t - S.buyT <= (S.t < G[2] ? G[0] : G[1])) return 0; const c = min(...S.pads.filter(d => !d.wait).map(d => d.cost - d.paid)), have = S.coins + v + S.piles.reduce((a, q) => a + q.v, 0); if (!(have < c && have >= c * G[3])) return 0; S.gift = 1; return Math.ceil(c - have); }
function pay(k, i, v) { if (selfPay()) { const m = S.dept[k] && S.dept[k].pl[i]; const x = m ? m.x : FIRE[0], y = m ? m.y : FIRE[1], g = tops(v); if (g) emit('gift', { x, y, v: g }); v += g; S.coins += v; S.earned += v; S.ra += v; emit('paid', { k, i, v, x, y, kind: payKind(), far: S.dept[k] && S.dept[k].far ? 1 : 0 }); thanks(k, v); return; }
  const L = headed(k) ? [TOWER()] : ST_().coins[k]; let a = L[0]; if (L.length > 1) { const b = ST_().beds[i]; a = L.reduce((q, r) => hypot(r[0] - b[0], r[1] - b[1]) < hypot(q[0] - b[0], q[1] - b[1]) ? r : q); } let p = S.piles.find(p => p.x === a[0] && p.y === a[1]); if (!p) S.piles.push(p = { id: UID++, k, x: a[0], y: a[1], v: 0, t: 0 }); 
  /* a long wait and nearly enough: this one is so thankful that it pays the rest. Once for each purchase */
  const g = tops(v); if (g) { v += g; p.gift = 1; emit('gift', { x: a[0], y: a[1], v: g }); }
  p.v += v; p.t = 0; S.earned += v; S.ra += v; if (headed(k)) p.k = 'tower'; if (!(S.dept[k] && S.dept[k].far)) emit('pay', { k, i, x: a[0], y: a[1], v }); }
/* people come up the path and go back down it, past the lower edge of the world: nobody appears or vanishes in the open. With a busy road: through the door of the underground */
const LANE = [.6, .8, 1.1, 1.3, 1.5, 1.7, 1.9, 0], EDGE_Y = 51.9, metroAt = q => { const L = ST_().metro; if (S.stage > 7) return liftBy(q.x, q.y); return L && L.reduce((a, b) => abs(b[0] - q.x) < abs(a[0] - q.x) ? b : a); };
const outAt = q => { const m = metroAt(q); return m ? [m[0], m[1] + .1] : [30 + (q.x < 30 ? -1 : 1) * LANE[S.stage] * (.75 + (q.id % 5) * .1), EDGE_Y]; };
/* from stage 8 on: the lift that is nearest. The beds have many people, so they use the two of the old station by turns */
const liftBy = (x, y) => ST_().metro.reduce((a, b) => hypot(b[0] - x, b[1] - y) < hypot(a[0] - x, a[1] - y) ? b : a);
const inAt = k => { const L = ST_().metro; if (S.stage > 7 && k !== 'ward') { const q = ST_().q[k], m = liftBy(q[0], q[1]); return [m[0] + (Math.random() - .5) * .8, m[1] + .1]; } if (L) { if (S.stage > 7) { const m = L[S.seq % 2]; return [m[0], m[1] + .1]; } const m = L[S.seq % L.length]; return [m[0], m[1] + .1]; } return [30 + (Math.random() - .5) * LANE[S.stage], EDGE_Y]; };
/* wagons on the road, told by the drawing: { x, dir, v }. People wait at the kerb, never in the road, until there is room to cross */
let TRAFFIC = []; const waits = (q, d) => { if (!TRAFFIC.length) return false; const R_ = ST_().road || [38.2, 43.1], kerb = d < 0 ? R_[1] + q.id % 7 * .5 : R_[0] - q.id % 5 * .5, g = (q.y - kerb) * d; if (g < 0 || g > .3) return false; for (const b of TRAFFIC) { const r = (b.x - q.x) * b.dir; if (r < 2.8 && r > -2.8 - b.v * 6 / q.v) return true; } return false; };
function leave(q) { q.st = 'out'; q.v = 4; q.to = outAt(q); }
const bedsEach = () => RULE.carerBeds * (1 + RULE.badge.beds * S.c.badge.carer);
/* the work goes out instead of people coming in: buses and drones, and the town on the wall. m.go: load (somebody works at it) -> out -> back */
function rounds(k, C, D, dt) {
  const s = ST_(), me = nearP(s.staff[k], RULE.near) && !S.p.moving, h = staffOf(k), T = timeOf(k), wt = payOf(k) / (T + C.out); D.on = me || h ? 1 : 0; D.busy = 0;
  for (const m of D.pl) { if (!m.go) { m.go = 'load'; m.p = 0; m.full = 0; m.dest = m.i % 3; } m.working = 0; m.t = (m.t || 0) + dt;
    if (m.go === 'load') { if (!m.full) { if (!can(k)) { for (const g in C.use) if (here(k, g) < C.use[g]) loseGood(k, g, wt, dt); continue; } for (const g in C.use) put_(k, g, -C.use[g]); m.full = 1; } const sp = me ? (h ? RULE.help : RULE.alone) : h ? 1 : 0; if (!sp) { lose(k, 'staff', null, wt, dt); continue; } if (me) { S.p.act = 'care'; S.p.actX = m.x; } m.working = 1; D.busy = 1; m.p += dt * sp / T; if (m.p >= 1) { m.go = 'out'; m.p = 0; emit('goOut', { k, i: m.i, dest: m.dest }); } }
    else if (m.go === 'out') { m.p += dt / (C.out / (1 + RULE.gearFast * gen(k))); if (m.p >= 1) { m.go = 'back'; m.p = 0; } }
    else { m.p += dt / RULE.back; if (m.p >= 1) { m.go = 'load'; m.p = 0; m.full = 0; S.served++; S.count[k] = (S.count[k] || 0) + 1; pay(k, m.i, payOf(k)); emit('cameBack', { k, i: m.i, dest: m.dest, x: m.x, y: m.y }); m.dest = (m.dest + 1) % 3; } } }
}
/* ---------- wings out of view are counted together: capacity x time, nobody walks ---------- */
const RECTS = {}; function rectsOf(k) { const key = S.stage + k; if (RECTS[key]) return RECTS[key]; const s = ST_(), r = s.rooms.filter(r => r.id === k || k === 'ward' && /^sunward/.test(r.id)).map(r => [r.x, r.y, r.x + r.w, r.y + r.d + 2]); if (k === 'ward') r.push([20, 9, 45, 36]); return RECTS[key] = r; }
const inView = (r, m) => r[0] - m < VIEW[2] && r[2] + m > VIEW[0] && r[1] - m < VIEW[3] && r[3] + m > VIEW[1];
function farOrNear(k, C, D, Q) {
  const m = RULE.farBy, far = S.stage > 7 && VIEW && staffOf(k) && !rectsOf(k).some(r => inView(r, D.far ? m : m + 2) || S.p.x > r[0] - m && S.p.x < r[2] + m && S.p.y > r[1] - m && S.p.y < r[3] + m) ? 1 : 0; if (far === (D.far || 0)) return; D.far = far;
  if (far) { const out = new Set(D.q); for (const p of D.pl) { if (p.who) out.add(p.who); if (p.next) out.add(p.next); p.who = p.next = null; p.p = 0; p.working = 0; } D.q = []; D.acc = 0; S.people = S.people.filter(q => !out.has(q)); return; }
  /* somebody looks this way again: everybody is where they would be */
  const one = o => { const q = person({ k, need: C.needs[floor(Math.random() * C.needs.length)], ...o }); q.look = lookFor(k, C.who ? S.lk = (S.lk || 0) + 1 : q.look); S.people.push(q); return q; }; const ok = can(k) || D.lastOk;
  for (const p of D.pl) { const u = useOf(k, p.i); p.x = u.x; p.y = u.y; [p.wx, p.wy] = u.walk; if (!ok) continue; p.p = Math.random() * .9; p.x2 = 0; p.who = one({ st: 'treat', t1: 2, x: p.wx, y: p.wy, i: p.i, bx: p.wx, by: p.wy }); p.who.mood = .1 + p.p * .6; }
  for (let i = 0; i < min(4, Q[4]); i++) { const a = qSpot(Q, i); D.q.push(one({ st: 'q', ready: 1, back: 1, x: a[0], y: a[1], bx: a[0], by: a[1] })); }
}
function counted(k, C, D, dt) {
  const n = D.pl.length, h = staffOf(k), cap = k === 'ward' ? min(1, h * bedsEach() / n) : 1, T = timeOf(k) / cap * (k === 'ward' ? .88 : 1) + (k === 'ward' ? 0 : RULE.gap), come = k === 'ward' ? (1 + S.stage * .22) * .83 / C.every : 1 / C.every, rate = min(n / T, come); D.on = 1; D.busy = 1; D.acc = min(4, (D.acc || 0) + dt * rate); D.lastOk = 1;
  while (D.acc >= 1) { if (!can(k)) { D.lastOk = 0; for (const g in C.use) if (here(k, g) < C.use[g]) loseGood(k, g, payOf(k) * rate, dt); break; } D.acc--; let x2 = 0; for (const g in C.use) put_(k, g, -C.use[g]); if (C.extra && here(k, 'linen') >= 1) { put_(k, 'linen', -1); x2 = 1; } D.turn = ((D.turn || 0) + 1) % n; S.served++; S.count[k] = (S.count[k] || 0) + 1; pay(k, D.turn, payOf(k, x2)); }
  for (const p of D.pl) p.working = 1; if (S.c.fix[k] && n / T < come) lose(k, 'room', null, payOf(k) * .2 * rate, dt); if (cap < 1) lose(k, 'staff', null, payOf(k) * rate * (1 - cap), dt);
}
function people(dt) {
  const R = RULE;
  for (const k in CARE) {
    if (!isOpen(k)) continue; const C = CARE[k], D = S.dept[k] || (S.dept[k] = { q: [], pl: [], at: .5 }), s = ST_(), Q = s.q[k], n = placesOf(k); D.n = n; if (D.pl.length > n && k !== 'ward') { for (const m of D.pl.splice(n)) { if (m.who) leave(m.who); if (m.next) leave(m.next); } }
    while (D.pl.length < n) D.pl.push({ k, i: D.pl.length, who: null, next: null, p: 0 }); for (const m of D.pl) if (m.gen !== gen(k) || m.st !== S.stage) { const u = useOf(k, m.i); m.gen = gen(k); m.st = S.stage; m.x = u.x; m.y = u.y; [m.wx, m.wy] = u.walk; }
    if (C.away) { rounds(k, C, D, dt); continue; } if (S.stage > 7 || D.far) { farOrNear(k, C, D, Q); if (D.far) { counted(k, C, D, dt); continue; } }
    D.at -= dt; if (D.at <= 0) { if (D.q.length < Q[4]) { const [x, y] = inAt(k), q = person({ st: 'q', k, need: C.needs[floor(Math.random() * C.needs.length)], x, y }); q.bx = x; q.by = y; q.look = lookFor(k, q.look); /* not two alike in one room */ if (C.who) { const L = whoOf(k), o = S.lk = (S.lk || 0) + 1; for (let j = 0; j < L.length; j++) { q.look = L[(o + j) % L.length]; if (!D.q.some(p => p.look === q.look) && !D.pl.some(m => m.who && m.who.look === q.look || m.next && m.next.look === q.look)) break; } } else if (k !== 'birth') for (let j = 0, l0 = q.look; j < LOOKN && (D.q.some(p => p.look === q.look) || D.pl.some(m => m.who && m.who.look === q.look || m.next && m.next.look === q.look)); j++) q.look = lookFor(k, 1 + (l0 + j) % LOOKN); if (k === 'rescue') { const v = s.spots.vehicle; q.x = v[0] - 1.6; q.y = v[1] + .9; q.by = 0; } D.q.push(q); S.people.push(q); } D.at = C.every / (k === 'ward' ? 1 + S.stage * .22 : 1) * (.7 + Math.random() * .6); }
    D.q.forEach((q, i) => { const a = qSpot(Q, i); if (!q.ready && waits(q, -1)) q.moving = 0; else if (go(q, a[0], a[1], dt)) { q.back = 1; q.ready = 1; } });
    const me0 = k !== 'ward' && nearP(s.staff[k], R.near) && !S.p.moving, hiredN = staffOf(k), capW = k === 'ward' ? min(1, hiredN * bedsEach() / max(1, D.pl.filter(m => m.who).length)) : hiredN ? 1 : 0; D.on = me0 || hiredN ? 1 : 0; D.busy = 0; const wt = payOf(k) / timeOf(k); let idle = 0;
    for (const m of D.pl) {
      const near = k === 'ward' ? nearP([m.x, m.y], 1.9) && !S.p.moving : me0, w = m.who; m.working = 0; let left = 9;
      if (w) {
        if (w.st === 'go') { if (go(w, m.wx, m.wy, dt)) { w.st = 'sit'; w.t1 = 0; w.back = 0; w.f = 1; w.i = m.i; } }
        else if (w.st === 'sit') { w.t1 += dt; if (w.t1 > .25) { if (can(k)) { for (const g in C.use) put_(k, g, -C.use[g]); m.x2 = 0; if (C.extra && here(k, 'linen') >= 1) { put_(k, 'linen', -1); m.x2 = 1; } w.st = 'treat'; m.p = 0; } } }
        else if (w.st === 'treat') { w.t1 += dt; const T = timeOf(k), sp = near ? (hiredN ? max(capW * R.help, R.alone) : R.alone) : S.stage < 1 && !hiredN && (S.served > 0 || S.t > 20) ? R.self : capW; if (near) { S.p.act = 'care'; S.p.actX = m.x; if (S.hint === 'help') S.hint = null; } else if (!sp && S.hint === 'bring') S.hint = 'help';
          m.p += dt * sp / T; m.working = sp > R.self ? 1 : 0; if (sp > 0) D.busy = 1; w.mood = max(w.mood, .1 + m.p * .6); left = sp ? (1 - m.p) * T / sp : 9; if (sp < 1) lose(k, 'staff', null, wt * (1 - sp), dt); if (k === 'ward' && !m.x2 && S.stage >= 3) loseGood(k, 'linen', wt * .13, dt);
          if (m.p >= 1) { m.who = null; m.p = 0; S.served++; S.count[k] = (S.count[k] || 0) + 1; w.mood = 1; w.well = 1; if (k === 'birth') w.baby = 1; if (k === 'school') w.badge = 1; pay(k, m.i, payOf(k, m.x2)); emit('better', { x: w.x, y: w.y, k, n: S.served }); leave(w); } }
      }
      /* from the hospital on it is far from the line to the beds: the next one sets off in time and waits at the foot of the bed, so that beds are not empty for half of the day */ const early = k === 'ward' && S.stage > 5, lead = early ? clamp(hypot(m.wx - Q[0], m.wy - Q[1]) * 1.3 / (4 + S.stage * .1), 1.6, 9) : 1.6;
      if (early && m.next && m.who && m.who.st === 'treat') go(m.next, m.wx + .35, m.wy + .55, dt); if (!m.next && D.q.length && (!m.who || left < lead)) { const f = D.q.findIndex(q => q.ready); if (f >= 0) { m.next = D.q.splice(f, 1)[0]; m.next.v = 4 + S.stage * .1; } }
      if (m.next && !m.who) { m.who = m.next; m.who.st = 'go'; m.next = null; } if ((m.who && m.who.st === 'sit' && !can(k))) for (const g in C.use) if (here(k, g) < C.use[g]) loseGood(k, g, wt, dt);
    }
    if (S.c.fix[k] && D.pl.every(m => m.who && m.who.st === 'treat') && D.on && D.q.filter(q => q.ready).length > 2) lose(k, 'room', null, wt * .2 * D.pl.length, dt);
  }
  if (VIEW && S.stage > 7) for (const q of S.people) if (q.st === 'out' && !inView([q.x, q.y, q.x, q.y], 6)) q.gone = 1; for (const q of S.people) if (q.st === 'out') { if (waits(q, 1)) q.moving = 0; else if (go(q, q.to[0], q.to[1], dt)) q.gone = 1; } S.people = S.people.filter(q => !q.gone);
}
/* ---------- what holds everything up. Lost money a second is added up for each cause ---------- */
function lose(k, why, g, v, dt) { const id = k + ':' + why, o = S.loss[id] || (S.loss[id] = { k, why, g, v: 0 }); o.v += v * dt; }
function loseGood(k, g, v, dt) {                          // who is to blame that good g is missing at k?
  const f = FROM[g]; if (here(f, g) >= (S.stage > 7 ? min(3 + S.stage * .7, outRoom(g) * .5) : 3 + S.stage * .7)) return lose(k, 'carry', g, v, dt);
  if (g === 'med' && here('heart', 'herb') < 1) return free('garden', 'herb') >= 2 ? lose('heart', 'carry', 'herb', v, dt) : lose('garden', 'goods', 'herb', v, dt);
  if (f === 'wash' && !hired('washer')) return lose('wash', 'staff', g, v, dt); if (f in MAKE && !hired(DOES[f])) return lose(f, 'staff', g, v, dt); lose(f, 'goods', g, v, dt);
}
function neck(dt) { S.nkT += dt; const k = Math.exp(-dt / 7); for (const i in S.loss) S.loss[i].v *= k; if (S.nkT < 1) return; S.nkT = 0; let b = null; for (const i in S.loss) if (!b || S.loss[i].v > b.v) b = S.loss[i]; const o = S.neck && S.loss[S.neck.k + ':' + S.neck.why]; if (b && b.v > .5 && (!o || b.v > o.v * 1.25)) { if (!S.neck || S.neck.k !== b.k || S.neck.why !== b.why) { S.neck = { k: b.k, why: b.why, g: b.g }; emit('neck', S.neck); } } else if (!b || b.v <= .5) S.neck = null; }

/* ---------- hired people who walk ---------- */
/* somebody just hired stands beside you, and walks to work from there */
const bornAt = who => S.born && S.born.who === who && S.t - S.born.t < 1.5 ? { x: S.born.x, y: S.born.y } : null;
function crew() { for (const [who, role] of [['gatherer', 'gather'], ['porter', 'carry'], ['keeper', 'coins']]) for (let i = 0; i < hired(who); i++) if (!S.workers.some(w => w.role === role && w.i === i)) S.workers.push({ id: UID++, role, i, ...(bornAt(who) || (S.stage > 7 ? { x: 30 + (1 - i) * .8, y: 37.4 } : 0) || { x: ST_().door[0] + 1 - i, y: ST_().door[1] + 2 }), v: 3, f: 1, back: 0, ph: 0, moving: 0, st: 'idle', t: 0, n: 0, good: null }); }
const spotFor = (k, w) => { const a = stageDrop(k); if (S.stage > 7) return [a[0] + (w.i % 4 - 1.5) * .6 + (w.role === 'gather' ? .3 : 0), a[1] + (w.i % 2) * .4 + (w.role === 'gather' ? .5 : 0)]; return [a[0] + (w.i % 3 - 1) * .35, a[1] + (w.i % 2) * .3]; };
function workers(dt) {
  for (const w of S.workers) { w.v = RULE.worker[S.stage] * (1 + RULE.badge.walk * S.c.badge.walker) * (S.c.bots && w.role === 'carry' ? 1.4 : 1); const cap = floor(RULE.load[S.c.hands] * RULE.badge.load ** S.c.badge.walker * (S.c.bots && w.role === 'carry' ? 1.5 : 1));
    if (w.role === 'coins') { if (!w.to || !S.piles.includes(w.to)) { w.to = S.piles.filter(p => p.v > 0 && p.k !== 'thanks').sort((a, b) => b.v / (4 + hypot(b.x - w.x, b.y - w.y)) - a.v / (4 + hypot(a.x - w.x, a.y - w.y)))[0]; w.v *= 1.15; } if (w.to) { if (go(w, w.to.x, w.to.y, dt)) { take(w.to, w); w.to = null; } } else { const a = ST_().spots.desk; if (a && !go(w, a[0] - 1.7, a[1] + .75, dt)) continue; w.moving = 0; w.back = 0; w.f = -1; } continue; }
    if (w.st === 'idle') { w.t -= dt; w.moving = 0; if (w.t > 0) continue; let b = null, bs = .1;
      for (const h of S.hauls) { if (S.stage > 7 && headed(h.to) && h.g !== 'herb') continue; const mine = w.role === 'gather' ? h.g === 'herb' : h.g !== 'herb' || !hired('gatherer'); if (!mine) continue; const av = floor(free(h.from, h.g)), l = lack(h), m = floor(l * capOf(h) + .01); if (av < 1 || m < 1) continue; const n = min(cap, av, m); if (n < min(3, cap) && l < .75) continue; const a = stageDrop(h.from), sc = l * (h.extra ? .75 : 1) * (.6 + .4 * n / cap) - hypot(a[0] - w.x, a[1] - w.y) * (S.stage > 7 ? .002 : .006); if (sc > bs) { bs = sc; b = { h, n }; } }
      if (!b) { w.t = .35; continue; } w.job = b.h; w.n = b.n; w.st = 'fetch'; S.res[b.h.from + b.h.g] = resOf(b.h.from, b.h.g) + b.n; S.inc[b.h.to + b.h.g] = incOf(b.h.to, b.h.g) + b.n; }
    else if (w.st === 'fetch') { const a = spotFor(w.job.from, w); if (go(w, a[0], a[1], dt)) { w.st = 'load'; w.t = .45; } }
    else if (w.st === 'load') { w.t -= dt; w.moving = 0; if (w.t <= 0) { const { g, from, to } = w.job; S.res[from + g] -= w.n; const n = min(w.n, floor(here(from, g))); S.inc[to + g] -= w.n - n; w.n = n; put_(from, g, -n); w.good = n ? g : null; w.st = n ? 'bring' : 'idle'; } }
    else if (w.st === 'bring') { const a = spotFor(w.job.to, w); if (go(w, a[0], a[1], dt)) { w.st = 'drop'; w.t = .3; } }
    else { w.t -= dt; w.moving = 0; if (w.t <= 0) { S.inc[w.job.to + w.good] -= w.n; put_(w.job.to, w.good, w.n); emit('carry', { k: w.job.to, g: w.good, x: w.x, y: w.y }); w.good = null; w.n = 0; w.st = 'idle'; w.t = 0; } }
  }
}
function take(p, by) { S.coins += p.v; emit('coins', { x: p.x, y: p.y, v: p.v, k: p.k, you: by === S.p ? 1 : 0, by: by.id }); S.piles.splice(S.piles.indexOf(p), 1); }

/* ---------- you ---------- */
function yourHands(dt) {
  const p = S.p; for (const c of S.piles.slice()) if (hypot(p.x - c.x, p.y - c.y) < RULE.sweep) take(c, p);
  p.ht = (p.ht || 0) - dt; if (p.ht > 0) return; const at = k => nearP(stageDrop(k), 1.35);
  if (p.good) { const h = S.hauls.filter(h => h.g === p.good && at(h.to) && here(h.to, h.g) < capOf(h) + 1)[0]; if (h) { p.n--; put_(h.to, h.g, 1); emit('putDown', { g: h.g, k: h.to }); p.ht = .09; if (p.n < 1) { p.good = null; p.n = 0; p.ht = .4; } return; }
    /* hands full of something nobody has room for, or you wait at other goods: put it back */
    if (!p.moving) { const o = S.hauls.some(h => h.g !== p.good && at(h.from) && free(h.from, h.g) >= 1 && lack(h) > .25), room = S.hauls.some(h => h.g === p.good && lack(h) > .05); p.swap = o || !room ? (p.swap || 0) + dt : 0; if (p.swap > .8) { put_(FROM[p.good], p.good, p.n); p.good = null; p.n = 0; p.swap = 0; p.ht = .15; return; } } else p.swap = 0; }
  if (p.n >= RULE.hands[S.c.hands]) return; let b = null, bs = .1; for (const h of S.hauls) if (at(h.from) && (!p.good || p.good === h.g) && free(h.from, h.g) >= 1) { const s = lack(h) - (h.extra ? .3 : 0); if (s > bs) { bs = s; b = h; } }
  if (b) { p.good = b.g; p.n++; put_(b.from, b.g, -1); p.ht = .1; p.ho = b.to; emit('pick', { g: b.g, n: p.n }); }
}
function walkTo(x, y) { if (S.scene > 0) return false; const p = S.p, B = ST_().bounds, q = findPath(p.x, p.y, clamp(x, B[0] + .4, B[2] - .4), clamp(y, S.stage > 7 ? NORTH + .8 : B[1] + 1, B[3] - .5), 0, RULE.walk[S.stage]); if (!q) return false; p.go = { pts: q, i: 0, t: 0 }; return true; }
function movePlayer(dt) {
  const p = S.p, B = ST_().bounds; p.act = 0; p.ride = null; let ix = INPUT.x, iy = INPUT.y; if (ix || iy) p.go = null;
  else if (p.go && p.go.pts[p.go.i][2] && hypot(p.go.pts[p.go.i][0] - p.x, p.go.pts[p.go.i][1] - p.y) > .01) { /* carried */ const g = p.go; let t = dt; while (t > 1e-7 && g.i < g.pts.length && g.pts[g.i][2]) { const q = g.pts[g.i], V = rideV(q[2], RULE.walk[S.stage]), dx = q[0] - p.x, dy = q[1] - p.y, d = hypot(dx, dy) || 1e-6, k = min(1, V * t / d); p.x += dx * k; p.y += dy * k; t -= d * k / V; if (d > .01) { p.ride = { gen: q[2], kind: RIDES[q[2]].kind, dx: dx / d, dy: dy / d }; p.vx = dx / d * RULE.walk[S.stage]; p.vy = dy / d * RULE.walk[S.stage]; if (abs(dx / d) > .3) p.f = dx > 0 ? 1 : -1; p.back = dy < -abs(dx) * .7 ? 1 : 0; } if (k === 1) g.i++; else break; } if (g.i >= g.pts.length) p.go = null; g.sx = undefined; p.moving = 1; p.idle = 0; return; }
  else if (p.go) { const g = p.go; g.t += dt; let q = g.pts[g.i]; while (g.i < g.pts.length - 1 && !q[2] && hypot(q[0] - p.x, q[1] - p.y) < (g.exact ? .06 : .25)) q = g.pts[++g.i]; const dx = q[0] - p.x, dy = q[1] - p.y, d = hypot(dx, dy), last = g.i === g.pts.length - 1; if (last && d < .1 || g.t > 40) p.go = null; else { const k = last ? min(1, d * 2.6 + .12) : 1; ix = dx / d * k; iy = dy / d * k; } }
  const k = min(1, dt * 14), V = RULE.walk[S.stage]; p.vx = lerp(p.vx, ix * V, k); p.vy = lerp(p.vy, iy * V, k); const v = hypot(p.vx, p.vy), nx = clamp(p.x + p.vx * dt, B[0] + .3, B[2] - .3), ny = clamp(p.y + p.vy * dt, B[1] + .6, B[3] - .4), stuck = blocked(p.x, p.y);
  if (stuck || !blocked(nx, ny)) { p.x = nx; p.y = ny; } else if (!blocked(nx, p.y)) p.x = nx; else if (!blocked(p.x, ny)) p.y = ny;
  if (stuck && !p.go && !ix && !iy) { const c = freeCell(p.x, p.y); if (c >= 0) { const m = mid(c); p.x = lerp(p.x, m[0], min(1, dt * 6)); p.y = lerp(p.y, m[1], min(1, dt * 6)); } }
  if (p.go) { const g = p.go; if (g.sx === undefined || hypot(p.x - g.sx, p.y - g.sy) > .2) { g.sx = p.x; g.sy = p.y; g.st = 0; } else if ((g.st += dt) > .35) { const e = g.pts[g.pts.length - 1], m = mid(freeCell(p.x, p.y)), q = (g.n || 0) < 3 && hypot(e[0] - p.x, e[1] - p.y) > .3 && findPath(m[0], m[1], e[0], e[1]); p.go = q ? { pts: [m, ...q], i: 0, t: g.t, n: (g.n || 0) + 1, exact: 1 } : null; } }
  p.moving = v > .4 ? 1 : 0; if (p.moving) { p.ph += v * dt * 3.3; p.idle = 0; if (abs(p.vx) > .3) p.f = p.vx > 0 ? 1 : -1; p.back = p.vy < -abs(p.vx) * .7 ? 1 : 0; } else { p.idle += dt; if (p.idle > .4) p.back = 0; }
}

/* ---------- pads ---------- */
/* does purchase b help against what is red? When nothing in this stage does, the next building is the way out */
const helps = (n, b) => n.why === 'staff' ? (b.kind === 'hire' && (n.k === 'ward' ? b.what === 'carer' : b.what === DOES[n.k]) || b.kind === 'badge' && n.k === 'ward' && b.what === 'carer') : n.why === 'carry' ? b.kind === 'hands' || b.what === 'porter' || b.kind === 'tubes' || b.kind === 'drones' || b.kind === 'bots' || b.kind === 'head' && WINGOF[n.k] === b.what || n.g === 'herb' && b.what === 'gatherer' : n.why === 'room' ? b.kind === 'beds' && n.k === 'ward' || b.what === n.k : b.what === (n.k === 'heart' ? 'medicine' : n.k);
const helper = n => BUYS.find(b => b.kind !== 'build' && b.st <= S.stage && !has(b.id) && helps(n, b)) || null;
const fixes = d => { const n = S.neck; if (!n) return false; const b = BUY[d.id]; return b.kind === 'build' ? !helper(n) : helps(n, b); };
const nextBuild = () => BUYS.find(b => b.kind === 'build' && b.what === S.stage + 1);
function padList() { if (S.scene > 0) return []; const o = [], used = {}; const F = S.fix = (S.fix || []).filter(id => !has(id)); if (S.neck && F.length < 2) { const f = helper(S.neck); if (f && !F.includes(f.id)) F.push(f.id); } /* they stay out until they are bought, so that pads do not jump about */ for (const b of [...F.map(id => BUY[id]), ...BUYS]) { if (!b || b.kind === 'build' || has(b.id) || b.st > S.stage || b.kind === 'great' && BUYS.some(q => q !== b && !has(q.id))) continue; /* the very last thing waits for all the others */ if (used[b.pad] || !ST_().pads[b.pad] || o.includes(b)) continue; used[b.pad] = 1; o.push(b); if (o.length >= RULE.show + (F.length > 1 ? 1 : 0)) break; } const n = nextBuild(); if (n) o.push(n); return o; }
let BUILDOK = null;       // the drawing puts a question here: are the pictures of stage n there? If not, the next building waits and the game goes on
let PADK = { L: [] }; const padKept = () => { const o = PADK, sc = S.scene > 0, f = S.fix ? S.fix.length : 0; if (o.S !== S || o.c !== S.c || o.st !== S.stage || o.n !== S.neck || o.sc !== sc || o.f !== f) { const L = padList(); PADK = { S, c: S.c, st: S.stage, n: S.neck, sc, f: S.fix ? S.fix.length : 0, L, wait: nextBuild() ? max(0, BUYS.filter(b => b.st === S.stage && b.kind !== 'build' && !has(b.id)).length - RULE.gate[S.stage]) : 0 }; } return PADK; };
function pads(dt) {
  const { L, wait } = padKept(), p = S.p, P = ST_().pads; S.pads = L.map(b => S.pads.find(d => d.id === b.id && d.st === S.stage) || { id: b.id, st: S.stage, n: b.n, kind: b.kind, x: P[b.pad][0], y: P[b.pad][1], cost: b.cost, paid: S.paid[b.id] || 0, big: b.kind === 'build' ? 1 : 0, dw: 0, age: 0, acc: 0 });
  for (const d of S.pads) { d.wait = d.big ? wait : 0; d.age += dt; const on = hypot(p.x - d.x, (p.y - d.y) * 1.1) < (d.big ? 1.35 : .8); if (!on) { d.dw = d.on = d.lock = 0; continue; } if (d.age < .1) d.lock = 1; else if (d.age > 2.2) d.lock = 0;     // a pad that comes up under your feet waits a moment, or until you tap it
    if (d.lock || p.moving || d.wait || d.big && BUILDOK && !BUILDOK(nextBuild().what)) { d.dw = 0; d.on = 0; continue; } d.on = 1; d.dw += dt; if (d.dw < RULE.padWait) continue; d.acc += d.cost * dt / RULE.padPay; const n = min(floor(d.acc), floor(S.coins), d.cost - d.paid); d.acc = min(d.acc - n, d.cost); if (n > 0) { S.coins -= n; d.paid += n; S.paid[d.id] = d.paid; emit('coinIn', { x: d.x, y: d.y, n, id: d.id }); } if (d.paid >= d.cost) { buy(d.id); return; } }
}
const unlockPad = () => { for (const d of S.pads) if (d.lock && hypot(S.p.x - d.x, S.p.y - d.y) < 1.4) { d.lock = 0; d.dw = RULE.padWait; return true; } return false; };
function buy(id) {
  const b = BUY[id], from = S.stage, before = b.kind === 'gear' ? gen(b.what) : 0, eased = S.neck && b.kind !== 'build' && helps(S.neck, b) ? S.neck : null; if (b.kind === 'hire') S.born = { who: b.what, x: S.p.x + .9, y: S.p.y + .1, t: S.t }; S.own[id] = 1; delete S.paid[id]; S.buyT = S.t; S.gift = 0; recount();
  /* new equipment with fewer places than the old: whoever sat on the last one gets up at once, not one picture later */ if (b.kind === 'gear' && b.what in CARE && b.what !== 'ward' && S.dept[b.what]) for (const m of S.dept[b.what].pl.splice(placesOf(b.what))) { if (m.who) leave(m.who); if (m.next) leave(m.next); }
  if (b.kind === 'pay') { S.own.card = 1; delete S.paid.card; for (const p of S.piles.slice()) if (p.k !== 'thanks') take(p, { id: 0 }); } /* nothing that lies there is lost */
  if (b.kind === 'build') startBuild(from, b.what); else { buildGrid(); crew(); if (blocked(S.p.x, S.p.y)) S.p.go = null; }
  if (b.kind === 'badge') S.cls = { what: b.what, who: b.what === 'carer' ? 'carer' : b.what === 'walker' ? 'porter' : 'surgeon', t: 0, T: RULE.class };
  const at = b.kind === 'head' && b.what === 'core' ? ST_().tower : b.kind === 'head' ? ST_().heads[b.what] : b.kind === 'badge' ? ST_().spots.school : ST_().spots[b.what] || ST_().pads[b.pad] || FIRE; emit('buy', { id, kind: b.kind, what: b.what, from: before, to: b.kind === 'gear' ? gen(b.what) : 0, x: at[0], y: at[1], eased, line: b.kind === 'gear' && GENS[b.what][gen(b.what)].line || null });
  if (eased) { delete S.loss[eased.k + ':' + eased.why]; S.neck = null; S.nkT = -3; }
  for (const r in ROUTES) if (ROUTES[r].need === id) { S.fresh[r] = 1; emit('route', { r }); }
}
/* ---------- the big scene: everybody steps back, and the place is another one afterwards ---------- */
function startBuild(from, to) {
  S.scene = RULE.scene; S.pads = []; S.sceneFrom = from; S.sceneT0 = S.t; S.loss = {}; S.neck = null; S.p.go = null; S.sw = null;
  /* from stage 8 on the old rooms stay, so everybody goes on where they are, and the new ring rises round them */
  if (to > 7) { [S.p, ...S.workers].forEach(e => { e.moving = 0; e.ride = null; e.go = null; }); buildGrid(); emit('build', { from, to, t: sceneLen(to) }); return; }
  for (const k in S.dept) for (const m of S.dept[k].pl) { if (m.who) { if (m.who.st === 'treat') { S.coins += payOf(k); S.earned += payOf(k); } m.who.mood = 1; leave(m.who); m.who = null; } if (m.next) { leave(m.next); m.next = null; } m.p = 0; }
  for (const p of S.piles.slice()) take(p, S.p); for (const w of S.workers) { if (w.good && w.job) put_(w.job.to, w.good, w.n); w.st = 'idle'; w.good = null; w.n = 0; w.t = RULE.scene; w.to = null; } S.res = {}; S.inc = {};
  if (S.p.good) { put_(FROM[S.p.good], S.p.good, S.p.n); S.p.good = null; S.p.n = 0; }
  const y = ST_().door[1]; [S.p, ...S.workers].forEach((e, i) => { e.sx = e.x; e.sy = e.y; e.tx = 30 + (i ? (i % 2 ? 1 : -1) * (1.2 + (i >> 1) * 1.1) : 0); e.ty = min(42.5, y + 1.8 + (i % 3) * .5); });
  buildGrid(); emit('build', { from, to, t: RULE.scene });
}
const sceneLen = n => n > 7 ? 7 : RULE.scene;               // S.scene always runs from RULE.scene down to 0, only slower
function sceneStep(dt) {
  S.scene -= dt * RULE.scene / sceneLen(S.stage); if (S.stage > 7) { if (S.scene <= 0) { S.scene = 0; S.buyT = S.t - 5; crew(); welcome(); emit('built', { n: S.stage }); } return; } const k = clamp((RULE.scene - S.scene) / .9), y = ST_().door[1]; [S.p, ...S.workers].forEach(e => { if (e.tx === undefined) return; e.moving = k < 1 ? 1 : 0; e.ph += k < 1 ? dt * 14 : 0; e.x = lerp(e.sx, e.tx, ease(k)); e.y = lerp(e.sy, e.ty, ease(k)); e.back = k < 1 ? 0 : 1; });
  for (const kk in S.dept) S.dept[kk].q.forEach((q, i) => { const ward = kk === 'ward', tx = 30 + (i % 2 ? 1 : -1) * (ward ? .5 + (i >> 1) * .5 : 3 + i * .7 + kk.charCodeAt(0) % 5), ty = min(42.8, y + (ward ? .8 + (i >> 1) * .5 : 3 + i % 3 * .6)); const d = hypot(tx - q.x, ty - q.y); if (d > .1) { q.x += (tx - q.x) / d * min(d, 7 * dt); q.y += (ty - q.y) / d * min(d, 7 * dt); q.moving = 1; q.ph += dt * 12; } else { q.moving = 0; q.back = 1; } q.ready = ward ? 1 : 0; });
  for (const q of S.people) if (q.st === 'out') { const d = hypot(q.to[0] - q.x, q.to[1] - q.y); if (d < .2) q.gone = 1; else { q.x += (q.to[0] - q.x) / d * min(d, 8 * dt); q.y += (q.to[1] - q.y) / d * min(d, 8 * dt); q.moving = 1; q.ph += dt * 12; } } S.people = S.people.filter(q => !q.gone);
  if (S.scene <= 0) { S.scene = 0; S.buyT = S.t - 5; S.piles = []; for (const e of [S.p, ...S.workers]) { delete e.tx; e.vx = e.vy = 0; } crew(); welcome(); emit('built', { n: S.stage }); }
}
/* everybody brings something for the new house: enough for the first three things, in a line that shows the way to the first */
function welcome() {
  const L = padList().filter(b => b.kind !== 'build'); if (L.length < 2 || L[0].cost > 1e14) return; /* no prices yet: the price finder is at work */ const need = L[0].cost + L[1].cost + (L[2] || L[1]).cost - S.coins, n = 7, v = Math.ceil(max(need, L[0].cost * .5) / n), a = ST_().pads[L[0].pad], P_ = findPath(S.p.x, S.p.y, a[0], a[1]) || [a], pts = [[S.p.x, S.p.y], ...P_], len = pts.slice(1).map((q, i) => hypot(q[0] - pts[i][0], q[1] - pts[i][1])), all = len.reduce((q, r) => q + r, 0);
  for (let i = 0; i < n; i++) { let d = all * (i + .8) / n, j = 0; while (j < len.length - 1 && d > len[j]) d -= len[j++]; const k = clamp(d / (len[j] || 1)); S.piles.push({ id: UID++, k: 'gift', x: lerp(pts[j][0], pts[j + 1][0], k), y: lerp(pts[j][1], pts[j + 1][1], k) + i * 1e-4, v, t: 0 }); }
}
/* ---------- switches ---------- */
function setRoute(r, v) { if (!routeOpen(r) || S.route[r] === v || !ROUTES[r].o.some(o => o[0] === v)) return false; S.route[r] = v; delete S.fresh[r]; emit('switch', { r, v }); return true; }
function nextRoute(r) { const o = ROUTES[r].o, i = o.findIndex(q => q[0] === S.route[r]); return setRoute(r, o[(i + 1) % o.length][0]); }
function switches(dt) { let on = null; for (const r in ROUTES) if (routeOpen(r) && nearP(ST_().sw[r], .6)) on = r; if (!on) { S.sw = null; return; } if (!S.sw || S.sw.r !== on) S.sw = { r: on, t: 0, done: 0 }; if (S.p.moving) { S.sw.t = 0; return; } if (S.sw.done) return; S.sw.t += dt; if (S.sw.t >= RULE.swWait) { S.sw.done = 1; nextRoute(on); } }

/* ---------- one step ---------- */
const allDone = () => S.stage === LAST && BUYS.every(b => has(b.id));
function step(dt) { WAYS = 0;
  S.t += dt; S.rt += dt; if (S.rt >= 5) { const r = S.ra / S.rt; S.rate = S.rate ? lerp(S.rate, r, .2) : r; S.rt = S.ra = 0; } if (S.scene > 0) { sceneStep(dt); S.rt = S.ra = 0; return; }
  firstSteps(); movePlayer(dt); makeGoods(dt); people(dt); workers(dt); yourHands(dt); if (S.cls && (S.cls.t += dt) > S.cls.T) { emit('badge', S.cls); S.cls = null; } neck(dt); pads(dt); if (S.scene <= 0) switches(dt);
  if (allDone() && !S.ended) { S.endT += dt; if (S.endT > RULE.endAfter) { S.ended = 1; emit('end'); } }
}
/* the very first round: take tea, bring it, stay and help */
function firstSteps() { const p = S.p, m = S.dept.ward && S.dept.ward.pl[0]; if (!S.hint) return; if (S.stage || hired('carer') || S.served > 1) { S.hint = null; return; } if (m && m.who && m.who.st === 'treat') S.hint = 'help'; else if (here('ward', 'med') >= 1 || p.good === 'med') S.hint = 'bring'; else S.hint = 'take'; }
/* the one thing to do now. s: short text, x,y: where the arrow points, buy: a pad, ok: enough money. big: the next building, with how far you are */
function goalNow() {
  if (S.scene > 0) return null; const n = nextBuild(), big = n ? { id: n.id, n: n.n, cost: n.cost, wait: (S.pads.find(q => q.big) || {}).wait || 0, have: min(n.cost, S.coins + (S.paid[n.id] || 0)) } : null, d = stageDrop;
  if (S.hint === 'take') return { s: 'Take tea from the fire', x: d('heart')[0], y: d('heart')[1], big }; if (S.hint === 'bring') return { s: 'Bring it to the mat', x: d('ward')[0], y: d('ward')[1], big }; if (S.hint === 'help') return { s: 'Stay close and help', x: 28.9, y: 25.4, big };
  const left = q => q.cost - q.paid, B = S.pads.find(q => q.big); if (B && !B.wait && S.coins >= left(B)) return { s: 'Build: ' + B.n, x: B.x, y: B.y, buy: 1, ok: 1, big }; const c = S.pads.filter(q => !q.big).sort((a, b) => left(a) - left(b))[0];
  if (c && S.coins >= left(c)) return { s: c.n, x: c.x, y: c.y, buy: 1, ok: 1, big }; /* the money is there, it only lies on the floor */ if (c && !hired('keeper')) { const m = S.piles.filter(p => p.v > 0 && p.k !== 'thanks').sort((a, b) => b.v - a.v)[0]; if (m && S.coins + S.piles.reduce((a, p) => a + p.v, 0) >= left(c)) return { s: 'Pick up the ' + ({ gifts: 'gifts', silver: 'silver', cash: 'money' }[payKind()] || 'coins'), x: m.x, y: m.y, big }; } const w = Object.keys(CARE).find(k => isOpen(k) && !staffOf(k)); if (w && (S.dept[w] || { pl: [] }).pl.some(m => m.who || m.full)) { const a = w === 'ward' ? ST_().beds[0] : ST_().staff[w]; return { s: CARE[w].n + ': help by hand', x: a[0], y: a[1], big }; }
  if (S.stage >= 3 && !hired('washer')) { const a = ST_().staff.wash; return { s: 'Wash linen by hand', x: a[0], y: a[1], big }; } for (const k in MAKE) if (S.stage >= MAKE[k].from && !hired(DOES[k])) { const a = ST_().staff[k]; return { s: MAKE[k].n + ': work by hand', x: a[0], y: a[1], big }; } const q = c || B; return q ? { s: q.n, x: q.x, y: q.y, buy: 1, ok: 0, big } : null;
}

/* ---------- start, save, load, jump ---------- */
function fillUp(k = .6) { put_('garden', 'herb', 8); for (const g of ['herb', 'med']) S.h.heart = { ...S.h.heart, [g]: floor(roomFor(g) * k) }; if (S.stage >= 3) put_('wash', 'linen', 4); if (S.stage >= 5) put_('wash', 'kit', 3); for (const m in MAKE) if (S.stage >= MAKE[m].from) put_(m, MAKE[m].good, 3); for (const h of S.hauls) if (h.to !== 'heart') put_(h.to, h.g, floor(capOf(h) * k)); }
function startGame() { S = newState(); recount(); buildGrid(); put_('garden', 'herb', 8); put_('heart', 'herb', 5); put_('heart', 'med', 4); S.dept.ward = { q: [], pl: [], at: 1.5 }; for (let i = 0; i < 4; i++) { const a = qSpot(ST_().q.ward, i), q = person({ st: 'q', k: 'ward', need: ['belly', 'fever'][i % 2], x: a[0], y: a[1], ready: 1 }); if (!i) q.look = 1; q.back = 1; S.dept.ward.q.push(q); S.people.push(q); } }
const packGame = () => ({ v: 3, t: S.t, coins: floor(S.coins + S.piles.reduce((a, p) => a + p.v, 0)), earned: S.earned, own: Object.keys(S.own), paid: S.paid, route: S.route, fresh: S.fresh, served: S.served, count: S.count, rate: S.rate, ended: S.ended, px: S.p.x, py: S.p.y, h: S.h, up: S.scene > 0 ? 1 : 0 });
const num = (v, a = 0, b = 1e15) => Number.isFinite(+v) ? clamp(+v, a, b) : a;
/* a save can be old, cut off or changed by hand: take only what makes sense */
function unpackGame(o) {
  o = Object(o); startGame(); for (const k of ['t', 'earned', 'served', 'rate']) S[k] = num(o[k]); S.t = min(S.t, 1e7); S.earned = min(S.earned, 1e15); S.rate = min(S.rate, 1e9); S.served = min(S.served, 1e7); S.coins = floor(num(o.coins)); 
  const own = Array.isArray(o.own) ? o.own : []; let st = 0; while (st < LAST && own.includes(BUYS.find(b => b.kind === 'build' && b.what === st + 1).id)) st++; for (const b of BUYS) if (own.includes(b.id) && (b.kind === 'build' ? b.what <= st : b.st <= st)) S.own[b.id] = 1; tidy(); recount(); S.ended = o.ended && BUYS.every(b => has(b.id)) ? 1 : 0;
  for (const b of BUYS) { const n = floor(num(Object(o.paid)[b.id], 0, b.cost - 1)); if (n && !has(b.id)) S.paid[b.id] = n; } for (const r in ROUTES) { const v = Object(o.route)[r]; if (ROUTES[r].o.some(q => q[0] === v)) S.route[r] = v; if (routeOpen(r) && Object(o.fresh)[r]) S.fresh[r] = 1; } for (const k in CARE) { const n = num(Object(o.count)[k]); if (n) S.count[k] = n; }
  if (S.stage || S.served) { S.hint = null; S.people = []; S.dept = {}; } S.h = {}; for (const k of ['garden', 'heart', 'wash', ...Object.keys(MAKE), ...Object.keys(CARE)]) for (const g in FROM) { const n = floor(num(Object(Object(o.h)[k])[g], 0, 60)); if (n) put_(k, g, n); } if (!Object.keys(S.h).length) fillUp();
  S.buyT = S.t; if (S.stage) fullHouse(); buildGrid(); crew(); settle(); const B = ST_().bounds, f = freeCell(num(o.px, B[0] + .5, B[2] - .5), num(o.py, B[1] + 1, B[3] - 1)), d = ST_().door; [S.p.x, S.p.y] = o.px && f >= 0 && findPath(...mid(f), d[0], d[1] + 1) ? mid(f) : [d[0], d[1] + 1.2]; if (o.up && S.stage && S.stage === st) welcome(); /* closed while the building went up: the coins people brought still lie there */ return S;
}
/* the second generation cannot stand there without the first */
function tidy() { const seen = {}; for (const b of BUYS) if (b.kind === 'gear' || b.kind === 'hire' || b.kind === 'beds' || b.kind === 'hands') { const k = b.kind + (b.kind === 'beds' || b.kind === 'hands' ? '' : b.what); if (seen[k] && has(b.id)) { delete S.own[b.id]; S.own[seen[k].shift()] = 1; if (!seen[k].length) delete seen[k]; } if (!has(b.id)) (seen[k] = seen[k] || []).push(b.id); } }
function settle() { for (const w of S.workers) { const a = stageDrop(w.role === 'gather' ? 'garden' : 'heart'); w.x = a[0] + w.i * .5; w.y = a[1]; } }
/* only what works by itself earns while you are away */
function awayPay(sec) { if (!(sec > RULE.awayAfter) || !(S.rate > 0) || !hired('carer') || !hired('gatherer')) return 0; const top = BUYS.filter(b => !has(b.id) && b.st <= S.stage && b.kind !== 'build').slice(0, RULE.awayBuys).reduce((a, b) => a + b.cost, 0) || S.rate * 60, n = floor(min(max(top, S.rate * 60), S.rate * RULE.awayShare * min(sec, RULE.awayCap) * (hired('porter') ? 1 : .5))); S.coins += n; S.earned += n; return n; }
/* after a skip or a loaded game nobody has to wait for people to come in: where somebody is hired, the places are in use at once (farOrNear puts them there) */
function fullHouse() { for (const k in CARE) if (isOpen(k) && !CARE[k].away && staffOf(k)) S.dept[k] = { q: [], pl: [], at: .5, far: 1 }; }
/* Skip ahead: the start of stage n, or n = LAST + 1: nearly done */
function jumpTo(n) { startGame(); S.hint = null; for (const b of BUYS) if (b.st < n) S.own[b.id] = 1; if (n > LAST) delete S.own.great; S.people = []; S.dept = {}; recount(); for (const r in ROUTES) if (routeOpen(r)) delete S.fresh[r]; S.served = [0, 20, 80, 200, 450, 900, 1700, 3000, 5000, 9000, 16000, 28000, 45000][n]; const L = BUYS.filter(b => b.st === min(n, LAST) && b.kind !== 'build'); S.coins = n ? floor(L[n > LAST ? L.length - 1 : 0].cost * 1.2) : 0; fillUp(); buildGrid(); crew(); settle(); const d = ST_().door; S.p.x = 31; S.p.y = n ? 24.6 : 23.7; if (n && blocked(31, 24.6)) { S.p.x = d[0]; S.p.y = d[1] + 1.2; } fullHouse(); }
