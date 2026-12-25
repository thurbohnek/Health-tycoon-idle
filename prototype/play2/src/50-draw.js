/* ===== putting the picture together ===== */
const cv = document.getElementById('cv'), ctx = cv.getContext('2d', { alpha: false });
let W = 390, H = 844, DPR = 1, Z = 1, BZ = 1, UZ = 1, T = 0, CAP = 2.25, LOW = 0;
const CAM = { x: 13 * M, y: 16 * MY, free: false, fling: null };
const V = { own: {}, sw: {}, nw: {}, town: 99, ground: 'first', prev: null, rev: 1, coin: 0, warp: 0, shake: 0, sq: 0, dirt: 0, staff: {}, dt: 0 };
const FX = [], TX = [], FLY = [], DUCKS = [0, 1, 2].map(i => ({ i, x: 21 + i * .5, y: 6.8, f: 1 }));
function resize() {
  const r = cv.getBoundingClientRect(), w = max(200, r.width), h = max(200, r.height), d = min(CAP, window.devicePixelRatio || 1); if (w === W && h === H && d === DPR && cv.width === Math.round(w * d)) return;
  /* turning the phone may push the picture aside; turning it back finds the same spot again */ if (w !== W || h !== H) { if (!CAM.kept) CAM.kept = [CAM.x, CAM.y]; if (CAM.free) [CAM.x, CAM.y] = CAM.kept; }
  W = w; H = h; DPR = d; cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); BZ = clamp(min(W / (9.1 * M), H / 905), .5, 1.35); const want = WANT; setZoom(want); WANT = want;
  const s = clamp(BZ * min(2.25, window.devicePixelRatio || 1) * 1.15, 1.2, 2.4); if (abs(s - SCALE) > .25) { SCALE = s; SPR.clear(); }
}
const zoomMin = () => max(.4, H / (WORLD.h * MY + 420), W / (GW - 90)) / BZ;
let WANT = 1;                                 // the zoom the player chose; turning the phone may limit it for a while
function setZoom(v) { UZ = clamp(v, min(1, zoomMin()), 2.4); Z = BZ * UZ; WANT = UZ; }
const sx = x => (x * M - CAM.x) * Z + W / 2, sy = y => (y * MY - CAM.y) * Z + H / 2;   // metres -> screen px
const unproject = (x, y) => [((x - W / 2) / Z + CAM.x) / M, ((y - H / 2) / Z + CAM.y) / MY];
/* the nearest camera spot that shows only the world */
function keepIn(cx, cy) {
  const hw = W / 2 / Z, hh = H / 2 / Z, L = -1.6 * M, R = 27.6 * M, U = -330, D = WORLD.h * MY + 30, x = R - L > hw * 2 ? clamp(cx, L + hw, R - hw) : (L + R) / 2, y = D - U > hh * 2 ? clamp(cy, U + hh, D - hh) : (U + D) / 2;
  return [clamp(x, GX + hw + 4, GX + GW - hw - 4), y];
}
/* the camera follows her only until the first swipe. After that it stays where it was put, until the bubble is tapped */
function camera(dt) {
  const p = S.p; if (!CAM.free) { const tx = (p.x + p.vx * .12) * M, ty = (p.y + p.vy * .12) * MY - 34 / Z, k = min(1, dt * (CAM.home > 0 ? 4 : 6)); if (CAM.snap) { CAM.x = tx; CAM.y = ty; CAM.snap = 0; } CAM.x = lerp(CAM.x, tx, k); CAM.y = lerp(CAM.y, ty, k); if (CAM.home > 0) CAM.home -= dt; }
  if (CAM.fling) { const f = CAM.fling, k = Math.exp(-dt * f.k); CAM.x += f.vx * dt; CAM.y += f.vy * dt; f.vx *= k; f.vy *= k; if (hypot(f.vx, f.vy) * Z < 18) CAM.fling = null; }
  const [x, y] = keepIn(CAM.x, CAM.y); if (CAM.fling && (x !== CAM.x || y !== CAM.y)) { CAM.bump = T; if (x !== CAM.x) CAM.fling.vx = 0; if (y !== CAM.y) CAM.fling.vy = 0; } CAM.x = x; CAM.y = y;
}
const seen = (x, y, r) => abs(x * M - CAM.x) < W / 2 / Z + r && y * MY - CAM.y < H / 2 / Z + r * 1.4 && y * MY - CAM.y > -H / 2 / Z - 40;
/* ---------- particles ---------- */
const fx = o => { if (FX.length < 260) FX.push({ t: 0, vx: 0, vy: 0, g: 0, l: 1, r: 3, a: 1, ...o }); };
const rnd = (a = 1, b = 0) => b + Math.random() * (a - b);
function burst(x, y, n, o) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = rnd(1, .3); fx({ x: x * M, y: y * MY, vx: cos(a) * v * (o.v || 90), vy: sin(a) * v * (o.v || 90) * .6 - (o.up || 0), ...o, l: (o.l || 1) * rnd(1.2, .7), r: (o.r || 3) * rnd(1.3, .6), col: Array.isArray(o.col) ? o.col[i % o.col.length] : o.col }); } }
const dust = (x, y, n = 8, v = 60) => burst(x, y, n, { k: 'dust', v, l: .8, r: 9, col: ENV.day > .5 ? '#F6E6CB' : '#E7C296', a: .5 });
const say = (x, y, s, o = {}) => { TX.push({ x, y, s, t: 0, l: o.l || 1.3, c: o.c || P.ink, bg: o.bg, sz: o.sz || 14 }); if (TX.length > 9) TX.shift(); };
function drawFx(dt) {
  for (const p of FX) {
    p.t += dt; const u = p.t / p.l; if (u >= 1) { p.dead = 1; continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; if (p.k === 'dust' || p.k === 'steam') { p.vx *= 1 - dt * 2.4; p.vy *= 1 - dt * 2.4; } const a = p.a * (1 - u), c = ctx;
    if (p.k === 'dust') { puff(c, p.x, p.y, p.r * (.8 + u * 1.5), p.col, a * 1.4); }
    else if (p.k === 'steam') { puff(c, p.x + sin(p.t * 3 + p.r) * 4, p.y, p.r * (.9 + u * 1.5), p.col, p.a * 1.3 * sin(u * PI)); }
    else if (p.k === 'spark') { const f = .6 + .4 * sin(p.t * 22 + p.r * 9); c.fillStyle = rgba(p.col, a * f); c.beginPath(); c.arc(p.x + sin(p.t * 4 + p.r * 7) * 5, p.y, p.r * (1 - u * .5), 0, TAU); c.fill(); if (p.r > 1.7) glow(c, p.x + sin(p.t * 4 + p.r * 7) * 5, p.y, p.r * 6, p.col, a * .5); }
    else if (p.k === 'star') { c.save(); c.translate(p.x, p.y); c.rotate(p.t * 2 + p.r); c.fillStyle = rgba(p.col, min(1, a * 1.6)); const r = p.r * (1 - u * .4); c.beginPath(); for (let i = 0; i < 8; i++) { const q = i % 2 ? r * .36 : r; c.lineTo(cos(i * PI / 4) * q, sin(i * PI / 4) * q); } c.fill(); c.restore(); }
    else if (p.k === 'drop') { c.fillStyle = rgba(p.col, min(1, a * 1.5)); c.beginPath(); c.arc(p.x, p.y, p.r, 0, TAU); c.fill(); }
    else if (p.k === 'ring') ring(c, p.x, p.y, p.r + u * p.R, a, p.col);
    else if (p.k === 'leaf') { c.save(); c.translate(p.x + sin(p.t * 2.4 + p.r) * 12, p.y); c.rotate(sin(p.t * 3 + p.r) * 1.1); c.scale(1, .5 + .5 * abs(sin(p.t * 2.5))); c.fillStyle = rgba(p.col, min(1, a * 2)); c.beginPath(); c.ellipse(0, 0, p.r, p.r * .48, 0, 0, TAU); c.fill(); c.restore(); }
    else if (p.k === 'fly') { const f = max(0, sin(p.t * 2.2 + p.r * 5)); glow(c, p.x + sin(p.t * .9 + p.r * 9) * 26, p.y + cos(p.t * .7 + p.r * 4) * 14, 9, '#F6F08A', f * sin(u * PI)); }
  }
  for (let i = FX.length; i--;) if (FX[i].dead) FX.splice(i, 1);
}
let ambT = 0;
const onScreen = (x, y) => seen(x, y, 120);
function ambient(dt) {
  if (RM) dt *= .3; const f = 1.2, dusk = 1 - ENV.day; if (onScreen(...FIRE)) { if (Math.random() < dt * (6 + dusk * 7)) fx({ k: 'spark', x: 13 * M + rnd(16, -16), y: 14.4 * MY - 30, vx: rnd(16, -16), vy: -rnd(100, 50) * f, l: rnd(1.9, .9), r: rnd(2.2, .9), col: Math.random() > .4 ? '#FFC45E' : '#FF8A3A' }); }
  if (Math.random() < dt * .8) fx({ k: 'leaf', x: CAM.x + rnd(W, -W) / 2 / Z, y: CAM.y - H * .3 / Z + rnd(30, -30), vx: rnd(22, 6), vy: 20, l: 7, r: rnd(5, 3.4), col: ['#C9A24E', '#A8B25A', '#E0B860'][floor(rnd(3))], a: 1 });
  if (ENV.day < .5 && Math.random() < dt * 3 * (1 - ENV.day)) fx({ k: 'fly', x: CAM.x + rnd(W, -W) / 2 / Z, y: CAM.y + rnd(H, -H) / 2.4 / Z, l: 6, r: Math.random() * 3, vy: -3 });
  if (has('bath') && Math.random() < dt * 7 && onScreen(21.4, 7)) fx({ k: 'steam', x: rnd(23.4, 19.4) * M, y: rnd(8, 6.2) * MY, vy: -20, l: 2.2, r: rnd(14, 6), col: '#FFFFFF', a: .22 });
}
/* ---------- things that stand in the world ----------
   up: shown when this is bought (n = level)   e: 0 only first age, 1 only town, none = both   b: how long after it pops up */
const GR = (() => { const r = rng(31), g = []; let n = 0; while (g.length < 120 && n++ < 4000) { const x = -5 + r() * 36, y = .6 + r() * 32; let bad = 0; for (const o of CLEAR) if (hypot((x - o[0]) / o[2], (y - o[1]) / o[3]) < 1.05) bad = 1; for (const L of ROADS) if (lineD(x, y, L) < 1) bad = 1; if (bad || hypot((x - 21.4) / 1.35, y - 6.8) < 2.7 || lineD(x, y, STREAM) < .9 || inPlaza(x, y) || abs(x - 13) < 5 && y < 6) continue; g.push({ x, y, pl: inPlaza(x, y), i: g.length % 6, s: .55 + r() * .5, p: r() * 9 }); } return g; })();
const scaled = (s, f) => (c, t, k) => { c.scale(s, abs(s)); f(c, t, k); };
const treeB = k => spr('treeB' + k, [-110, -230, 110, 20], c => { const r = rng(k * 7 + 5), g = ['#7E9A44', '#5F8A44', '#94A64A'][k % 3]; soft(c, oval(6, 3, 34, 9), '#42222c', .4, 9); woodPole(c, 0, 6, -4, -96, 17, '#7B4F3A'); woodPole(c, -3, -70, 34, -124, 9, '#7B4F3A'); woodPole(c, -4, -80, -36, -130, 8, '#7B4F3A'); const cl = [[-40, -128, 44, 34], [36, -126, 46, 36], [-4, -168, 56, 42], [2, -122, 48, 30], [-26, -190, 30, 22], [30, -186, 32, 24]]; for (const [x, y, w, h] of cl) { const pts = []; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, q = .86 + r() * .28; pts.push([x + cos(a) * w * q, y + sin(a) * h * q]); } clay(c, blob(pts), dim(g, .18), { d: 13, hi: .5 }); } for (let i = 0; i < 620; i++) { const q = cl[floor(r() * cl.length)], a = r() * TAU, u = sqrt(r()) * 1.02, v = clamp(.5 - sin(a) * u * .5 + (r() - .5) * .5); c.fillStyle = v > .55 ? mix(g, '#EFF2A6', (v - .55) * 1.4) : mix(g, '#33402E', (.55 - v) * .9); c.beginPath(); c.ellipse(q[0] + cos(a) * q[2] * u, q[1] + sin(a) * q[3] * u, 4.4, 2.6, r() * 3, 0, TAU); c.fill(); } if (k === 2) for (let i = 0; i < 26; i++) { const q = cl[floor(r() * cl.length)]; clay(c, oval(q[0] + (r() - .5) * q[2] * 1.5, q[1] + (r() - .3) * q[3], 4.6, 4.6), '#D9683E', { d: 2.4, g: 0 }); } });
const bushS = k => spr('bush' + k, [-48, -56, 48, 12], c => { const r = rng(k + 9), g = ['#6F9444', '#8AA24A', '#5E8650'][k % 3]; soft(c, oval(0, 2, 34, 8), '#42222c', .45, 6); for (const [x, y, w] of [[-18, -14, 22], [18, -13, 23], [0, -24, 26]]) clay(c, oval(x, y, w, w * .84), dim(g, .15), { d: 9 }); for (let i = 0; i < 190; i++) { const a = r() * TAU, u = sqrt(r()), x = cos(a) * u * 40, y = -18 + sin(a) * u * 26, v = clamp(.55 - sin(a) * u * .5 + (r() - .5) * .4); c.fillStyle = v > .5 ? mix(g, '#EFF2A6', (v - .5) * 1.3) : mix(g, '#33402E', (.5 - v)); c.beginPath(); c.ellipse(x, y, 4, 2.3, r() * 3, 0, TAU); c.fill(); } if (k % 2) for (let i = 0; i < 13; i++) { c.fillStyle = ['#D94F4A', '#F2B8C2'][k > 2 ? 1 : 0]; c.beginPath(); c.arc((r() - .5) * 66, -10 - r() * 32, 2.8, 0, TAU); c.fill(); } });
const PROPS = [
  /* both ages: trees frame the place */
  ...[[-2.2, 6.4, 0], [28, 5.6, 1], [1.4, 5.8, 2], [24.7, 20.2, 0], [28.2, 17.8, 2], [-1.6, 16.8, 1], [27.9, 31, 0], [-1.4, 32, 2], [24.6, 31.4, 1]].map(q => ({ x: q[0], y: q[1], r: 120, sh: .62, d: c => put(c, treeB(q[2])) })),
  { x: 2.6, y: 19.6, r: 190, e: 0, sh: 1, d: c => put(c, treeS(1)) }, { x: 3.9, y: 23.1, r: 120, e: 0, sh: .6, d: scaled(.9, c => put(c, treeB(1))) }, { x: -.6, y: 22.6, r: 120, sh: .6, d: c => put(c, treeB(0)) },
  ...[[.6, 12.6, 0], [2.2, 8.2, 1], [25.6, 13.2, 2], [25.7, 23.8, 3], [9.6, 29.6, 0], [17.4, 30.2, 1], [.8, 25.2, 4], [18.6, 13.2, 1], [4.2, 30.8, 2], [22.2, 30.4, 5], [26.8, 8.2, 3]].map((q, i) => ({ x: q[0], y: q[1], r: 60, sw: i, sk: .3, d: c => put(c, bushS(q[2])) })),
  { x: 3.6, y: 4.6, r: 90, d: scaled(.9, c => put(c, rockS(0))) }, { x: 25.6, y: 4.6, r: 90, d: c => put(c, rockS(1)) }, { x: 10.2, y: 27.8, r: 60, d: scaled(.42, c => put(c, rockS(2))) }, { x: 23.6, y: 25.4, r: 60, d: scaled(.5, c => put(c, rockS(0))) },
  { x: 5.6, y: 21.9, r: 70, d: c => put(c, chopS()) }, { x: 21.4, y: 5.25, r: 110, d: (c, t) => spring(c, t) },
  /* first age */
  { x: 13, y: 5.3, e: 0, r: 250, d: c => put(c, shelterS()) }, { x: 24.2, y: 17, e: 0, r: 110, sh: .55, d: scaled(.8, c => put(c, treeB(2))) },
  { x: 7, y: 16.4, e: 0, r: 60, d: c => put(c, seatS(0)) }, { x: 16.9, y: 17.3, e: 0, r: 60, no: 'hut', d: c => put(c, seatS(1)) }, { x: 17, y: 11.4, e: 0, r: 60, d: c => put(c, hideS()) }, { x: 11.4, y: 26.4, e: 0, r: 50, d: c => put(c, seatS(2)) }, { x: 9.9, y: 11.3, e: 0, r: 40, d: c => { put(c, basketSprite('full', 1.15)); } }, { x: 5.1, y: 11, e: 0, r: 40, d: c => put(c, basketSprite('empty', 1.15)) },
  ...[[18.8, 7.6, 1], [24.2, 7.3, 0], [18.6, 6.1, 2], [24.3, 6, 1]].map((q, i) => ({ x: q[0], y: q[1], e: 0, r: 60, sw: i, d: c => put(c, reedS(q[2])) })),
  { x: 22.3, y: 14.2, up: 'hives', e: 0, r: 100, d: (c, t) => { put(c, logHiveS(min(2, lv('hives')))); bees(c, t, 5 + lv('hives') * 3); } }, { x: 20.8, y: 20.6, up: 'hut', e: 0, r: 150, sh2: [150, 90], d: c => put(c, hutS()) },
  { x: 5.6, y: 25, up: 'stall', e: 0, r: 80, d: (c, t) => { put(c, stallS('e')); lantern(c, -52, -84, t); } }, { x: 23.6, y: 21.4, up: 'hut', e: 0, r: 40, d: c => put(c, splintsS()) },
  ...[[8, 14.9], [19.2, 24.6], [15.3, 24.4]].map((q, i) => ({ x: q[0], y: q[1], e: 0, r: 50, up: ['gather', 'hut', 'mat'][i], n: i === 2 ? 2 : 1, d: (c, t) => lampPost(c, t + i) })),
  /* first towns */
  { x: 12.7, y: 7.25, e: 1, b: 1, r: 360, d: c => { put(c, townBackW(0)); for (const x of [-160, 160]) { c.save(); c.translate(x, -74); put(c, bannerS('w')); c.restore(); } } },
  { x: 12.7, y: 7.3, e: 1, b: 1.6, up: 'house', r: 200, d: (c, t) => { for (const x of [-84, 84]) lantern(c, x, -66, t); put(c, shelfS(66, 2, 77), -134, 4); put(c, shelfS(66, 2, 78), 134, 4); } },
  { x: 22.3, y: 14.2, up: 'hives', e: 1, b: 1.2, r: 110, d: (c, t) => { put(c, clayHiveS(lv('hives'))); bees(c, t, 6 + lv('hives') * 3); } }, { x: 20.8, y: 20.6, e: 1, b: 1.5, r: 170, d: c => put(c, townHutS()) },
  { x: 5.6, y: 25, e: 1, b: 1.8, r: 80, d: (c, t) => { put(c, stallS('w')); lantern(c, -52, -84, t); lantern(c, 52, -84, t); } }, { x: 17.6, y: 12.5, e: 1, b: 1.3, r: 60, d: c => put(c, wellS()) },
  { x: 6.2, y: 16.9, e: 1, up: 'loom', r: 100, d: (c, t) => loom(c, t, (t * .05) % 1) }, { x: 3.2, y: 17.4, e: 1, up: 'loom', b: .3, r: 70, d: dryLine }, { x: 18.2, y: 16.6, e: 1, up: 'scribe', r: 90, d: c => put(c, deskS()) }, { x: 19.9, y: 17.5, e: 1, up: 'scribe', b: .25, r: 50, d: c => put(c, desk2S()) },
  ...Array.from({ length: 21 }, (_, i) => ({ x: .9 + (i % 7) * .68 + (floor(i / 7) % 2) * .3, y: 13.3 + floor(i / 7) * .72, e: 1, up: 'loom', b: .1 + i * .03, r: 40, sw: i, d: c => put(c, flaxS(i % 4)) })),
  { x: 9.6, y: 17.35, e: 1, b: 1.9, r: 130, d: (c, t) => scaled(.8, () => cloths(c, t, 132, '#8CC8D6', 104))(c, t) }, { x: 14.3, y: 17.35, e: 1, b: 2, r: 130, d: (c, t) => scaled(.8, () => cloths(c, t + 2, 132, '#F2E3C4', 104))(c, t) },
  ...[[7.2, 10.6, 0], [25.9, 12.7, 1], [8, 23.2, 1], [16.2, 26.6, 0], [24.8, 4.9, 0], [3.9, 23.3, 1], [24.6, 17.4, 0]].map((q, i) => ({ x: q[0], y: q[1], e: 1, b: 1.4 + i * .1, r: 90, sw: i, sk: .3, sh: .35, d: c => put(c, palmS(q[2])) })),
  ...[[7.6, 7.7], [17.4, 7.7], [11.3, 7.6], [14.1, 7.6], [18.6, 5.7], [24.3, 8.7], [9.2, 23.4], [16.8, 23.4], [17.7, 21.2], [23.9, 22.6], [3.6, 25.6]].map((q, i) => ({ x: q[0], y: q[1], e: 1, b: 1.8 + i * .07, r: 50, d: c => planter(c, 'w', i) })),
  ...[[9.2, 20], [16.8, 20], [17.2, 10.3], [10.2, 27.2]].map((q, i) => ({ x: q[0], y: q[1], e: 1, b: 2.2 + i * .1, r: 60, d: (c, t) => lampPost(c, t + i) })),
  { x: 9.2, y: 4.1, e: 1, b: 1.1, r: 150, d: c => put(c, houseS(1, 'w')) }, { x: 17.2, y: 3.9, e: 1, b: 1.2, r: 150, d: c => put(c, houseS(0, 'w')) }, { x: 13.4, y: 2.7, e: 1, b: 1, r: 150, d: c => put(c, houseS(4, 'w')) }, { x: 6.4, y: 4.7, e: 1, b: 1.4, r: 90, sw: 3, sk: .3, d: c => put(c, palmS(1)) }, { x: 11.3, y: 4, e: 1, b: 1.5, r: 90, sw: 5, sk: .3, d: c => put(c, palmS(0)) }, { x: 15.4, y: 3.6, e: 1, b: 1.6, r: 90, sw: 6, sk: .3, d: c => put(c, palmS(1)) }, { x: 1, y: 20.6, e: 1, b: 1.2, r: 120, d: c => put(c, treeB(1)) }, { x: 24.6, y: 13.4, e: 1, b: 1.4, r: 60, d: c => put(c, bushS(0)) },
  { x: 8.6, y: 29.2, e: 1, b: 2.3, r: 60, d: c => put(c, benchS('w')) }, { x: 17, y: 28.9, e: 1, b: 2.4, r: 80, d: c => put(c, rugS('w')) },
  ...[[-2.9, 13], [-3.1, 24.9], [-2.8, 30.6], [29, 14.6], [29.2, 24.8], [29, 30.4], [3.2, 5.2], [-3, 7.8]].map((q, i) => ({ x: q[0], y: q[1], e: 1, b: 1.2 + i * .12, r: 150, d: c => { if (q[0] > 13) c.scale(-1, 1); put(c, houseS(i, 'w')); } }))
];
const HERBS = Array.from({ length: 32 }, (_, i) => ({ x: 5.55 + (i % 8) * .52 + (floor(i / 8) % 2) * .22, y: 11.05 + floor(i / 8) * .74, i }));
/* clothes change with the times */
const CL = {};
function wear(name, tint) {
  const k = name + (S.town && V.town > 2 ? 't' : '') + (has('train') ? 's' : '') + (tint || ''); if (CL[k]) return CL[k]; const b = name === 'me' ? LOOKS[0] : STAFF[name], o = { ...b, v: k };
  if (tint) Object.assign(o, TINTS[tint]); if (has('train') && name.startsWith('helper')) o.sash = P.celadon; if (S.town && V.town > 2) { o.cut = 'robe'; if (name === 'me') { o.cloth = '#F6F4EA'; o.trim = '#2F86A3'; o.belt = '#2F86A3'; } else { o.cloth = mix(o.cloth, '#F2F7F2', .62); o.trim = o.belt = '#2F86A3'; } } return CL[k] = o;
}
const TINTS = { a: { skin: 2, hair: '#1E1717', hs: 'bun', cloth: '#D9B9A0', trim: '#9A5A4A' }, b: { skin: 5, hair: '#8A5A34', hs: 'short', beard: '#8A5A34', cloth: '#BFC8A6', trim: '#6B7F4A' }, c: { skin: 1, hair: '#241A1C', hs: 'wrap', wrap: '#B5523F', cloth: '#E2CDA8', trim: '#B5523F' }, d: { skin: 3, hair: '#4A2E22', hs: 'mop', cloth: '#A9BEB2', trim: '#4F7F86' }, e: { skin: 0, hair: '#1E1717', hs: 'puffs', cloth: '#E7C98E', trim: '#8A5A3A' }, w: { skin: 4, hair: '#A55A2C', hs: 'short', beard: '#A55A2C', cloth: '#9C7A54', trim: '#5A3526', w: 1.16, basket: 0 } };
const looks = q => LOOKS[q.t === 'birth' ? [4, 6, 8, 11][q.id % 4] : q.look];
function man(c, l, e, o = {}) {          // e in metres
  const x = e.x * M, y = e.y * MY, wet = o.wet, pose = o.pose || (e.moving ? 'walk' : 'idle'), a = { x, y, f: e.f, back: e.back, ph: e.ph, t: T, mood: e.mood ?? 1, need: NEEDPOSE[e.need], ...o, pose };
  if (wet) { const d = 17; c.save(); c.beginPath(); c.rect(x - 70, y - 160, 140, 160); c.ellipse(x, y, 24, 5, 0, 0, PI); c.clip(); a.y = y + d + sin(T * 1.6 + x) * 1.2; drawPerson(c, l, a); const g = c.createLinearGradient(0, y - 12, 0, y + 5), m = V.dirt; g.addColorStop(0, 'rgba(90,170,184,0)'); g.addColorStop(1, m > .6 ? 'rgba(138,107,69,.7)' : 'rgba(90,170,184,.65)'); c.fillStyle = g; c.fillRect(x - 24, y - 12, 48, 18); c.restore(); const u = (T * .7 + x * .01) % 1; ring(c, x, y + 1, 17, .75); ring(c, x, y + 1, 18 + u * 20, .5 * (1 - u)); }
  else drawPerson(c, l, a);
}
const NEEDPOSE = { belly: 'belly', fever: 'tired', wound: 'arm', deep: 'arm', bone: 'arm', tooth: 'tooth', eye: 'tired', birth: 'belly', tired: '', sore: 'belly' };
const SHD = () => [lerp(.9, .4, ENV.day), lerp(-.34, -.55, ENV.day), lerp(.3, .2, ENV.day)];
function shadowOf(c, e, l, sit) {
  const h = (sit ? 44 : 76) * l.s, w = 13 * l.w * (sit ? 1.5 : 1), q = SHD(); castShadow(c, e.x * M, e.y * MY, h, w, q[0], q[1], q[2]);
  const dx = (e.x - 13) * M, dy = (e.y - 14.4) * MY, d = hypot(dx, dy), R = 330; if (!LOW && d < R && d > 20 && ENV.day < .5) { const a = .3 * (1 - d / R) * (1 - ENV.day * 2); c.save(); c.translate(e.x * M, e.y * MY); c.rotate(Math.atan2(dy, dx) - PI / 2); c.fillStyle = `rgba(56,24,34,${a})`; c.beginPath(); c.moveTo(-w * .7, 0); c.bezierCurveTo(-w, h * .5, -w * .9, h, 0, h); c.bezierCurveTo(w * .9, h, w, h * .5, w * .7, 0); c.fill(); c.restore(); }
}

function drops(c, d) { { const n = min(6, 2 + floor(d.v / 5)); for (let i = 0; i < n; i++) { const a = i * 2.4 + d.id, u = clamp(d.t / .5 - i * .06), r = 9 + (i % 3) * 6, x = d.x * M + cos(a) * r * u, y = d.y * MY + sin(a) * r * .55 * u, h = abs(sin(u * PI * 1.5)) * (1 - u) * 46 + sin(T * 4 + i) * 1.2; c.fillStyle = 'rgba(56,24,34,.25)'; c.beginPath(); c.ellipse(x, y + 5, 7, 3, 0, 0, TAU); c.fill(); c.save(); c.translate(x, y - h - 2); c.scale(cos((1 - u) * 9), 1); put(c, coinS()); c.restore(); if (sin(T * 3 + i * 2 + d.id) > .96) { c.fillStyle = '#FFF8E0'; c.beginPath(); c.arc(x - 3, y - 6, 2, 0, TAU); c.fill(); } } } }
/* ---------- pads: a leaf shaped stone that fills with light ---------- */
function drawPad(c, d) {
  const k = backOut(d.age / .5), can = S.coins >= d.cost - d.paid, f = d.paid / d.cost, x = d.x * M, y = d.y * MY, u = .5 + .5 * sin(T * 4), big = d.id === 'era' ? 1.35 : 1; c.save(); c.translate(x, y); c.scale(k * big, k * big * (d.on ? .95 : 1)); if (d.on) c.translate(0, 2);
  if (can) { glow(c, 0, 0, 92, P.coral, .34 + u * .26); c.save(); c.scale(1.1 + u * .05, 1.1 + u * .05); stroke(c, PADP, P.coral, 3.4, .55 + u * .45); c.restore(); }
  put(c, padS()); if (f > 0) { c.save(); c.clip(PADP); const h = 62 * f; c.fillStyle = P.coral; c.globalAlpha = .92; c.beginPath(); c.moveTo(-60, 40); c.lineTo(-60, 31 - h); for (let i = -60; i <= 60; i += 12) c.lineTo(i, 31 - h + sin(T * 7 + i * .1) * 2); c.lineTo(60, 40); c.fill(); c.globalAlpha = 1; c.restore(); stroke(c, PADP, '#FFE0C8', 2, .8); }
  c.save(); c.translate(1, 2 - (can ? abs(sin(T * 3.2)) * 3 : 0)); padIcon(c, d.id); c.restore(); c.restore();
}
function padIcon(c, id) {
  const who = l => { c.translate(-1, 11); c.scale(.92, .92); put(c, headSprite(l, 0)); face(c, l, 1, 1, {}); }, fit = (s, k, dy = 14) => { c.translate(0, dy); c.scale(k, k); put(c, s); };
  if (id === 'helper') who(STAFF.helper1); else if (id === 'gather') who(STAFF.herbT); else if (id === 'runner') who(STAFF.runner); else if (id === 'wood') who({ ...STAFF.runner, ...TINTS.w }); else if (id === 'midwife') who({ ...STAFF.helper1, ...TINTS.c }); else if (id === 'train') { who(STAFF.helper2); stroke(c, line(-16, 5, 0, 9, 16, 3), P.celadon, 5); }
  else if (id === 'mat') fit(S.town ? bedS() : matS(0), .56, 0); else if (id === 'hives') fit(S.town ? clayHiveS(3) : logHiveS(2), .38, 18); else if (id === 'stall') fit(stallS('e'), .42, 18); else if (id === 'pot2') { c.translate(0, 14); c.scale(.55, .55); put(c, kettleS()); } else if (id === 'hut') fit(hutS(), .26, 18); else if (id === 'era') { c.fillStyle = '#FFC45E'; for (let i = 0; i < 9; i++) { c.save(); c.rotate(PI + i * PI / 8 + PI / 2 - PI / 2); c.beginPath(); c.moveTo(15, -2.6); c.lineTo(27, 0); c.lineTo(15, 2.6); c.fill(); c.restore(); } clay(c, path(p => { p.arc(0, 0, 12, PI, 0); p.closePath(); }), '#FF9A4A', { d: 3, g: 0 }); stroke(c, line(-28, 3, 0, 0, 28, 3), '#7A4F36', 4); }
  else if (id === 'loom') fit(loomS(), .4, 20); else if (id === 'bath') { stroke(c, oval(0, 2, 24, 13), '#2F86A3', 5); c.fillStyle = '#7FD0DC'; c.fill(oval(0, 2, 22, 11)); ring(c, 0, 2, 12, .9); } else if (id === 'drain') { for (const [x, y] of [[-16, 6], [0, 9], [16, 5]]) pebble(c, x, y, 9, () => .3); c.fillStyle = '#5FB3C4'; c.beginPath(); c.moveTo(0, -20); c.bezierCurveTo(12, -6, 10, 4, 0, 4); c.bezierCurveTo(-10, 4, -12, -6, 0, -20); c.fill(); }
  else if (id === 'house') fit(townBackW(0), .13, 12); else if (id === 'scribe') fit(goodS('tablet'), 1.5, 14); else if (id === 'basket') fit(basketSprite('full'), 1.35, 11);
}
/* ---------- the switch stones ---------- */
function drawSwitch(c, r) { const R = ROUTES[r], on = S.sw && S.sw.r === r, a = V.sw[r] ?? 9; c.save(); c.translate(R.at[0] * M, R.at[1] * MY + (on ? 2 : 0)); if (S.fresh[r]) glow(c, 0, 0, 84, '#9FE6CC', .35 + .2 * sin(T * 4)); const q = 1 + .12 * Math.exp(-a * 5) * sin(a * 24); c.scale(q, q); put(c, switchS()); if (on && !S.sw.done) { c.strokeStyle = '#FFF4E2'; c.lineWidth = 4; c.beginPath(); c.ellipse(0, 0, 33, 22, 0, -PI / 2, -PI / 2 + TAU * clamp(S.sw.t / RULE.swWait)); c.stroke(); } c.translate(0, -1); if (a < .3) c.scale(cos(a / .3 * PI) ** 2, 1); c.scale(1.05, 1.05); optIcon(c, r, S.route[r]); c.restore(); }

/* ---------- water ---------- */
/* the herb bath: green water with leaves that drift about */
function herbWater(c, a) {
  const g = TP[0]; c.save(); c.clip(rr(...g)); c.globalAlpha = a; c.fillStyle = 'rgba(92,142,58,.5)'; c.fillRect((g[0] - g[2] / 2) * M, (g[1] - g[3] / 2) * MY, g[2] * M, g[3] * MY);
  for (let i = 0; i < 26; i++) { const u = i * .7549 % 1, v = i * .5698 % 1, x = (g[0] + (((u + T * .006 * (i % 2 ? 1 : -1)) % 1 + 1) % 1 - .5) * (g[2] - .3)) * M, y = (g[1] + (v - .5) * (g[3] - .4) + sin(T * .5 + i) * .04) * MY; c.save(); c.translate(x, y); c.rotate(i * 1.7 + sin(T * .3 + i) * .4); c.scale(1, .55); c.fillStyle = 'rgba(30,60,40,.35)'; c.beginPath(); c.ellipse(1, 3, 8, 4.4, 0, 0, TAU); c.fill(); c.fillStyle = ['#A9CC63', '#7FAE48', '#C9DB86'][i % 3]; c.beginPath(); c.moveTo(-8, 0); c.quadraticCurveTo(0, -6.5, 8, 0); c.quadraticCurveTo(0, 6.5, -8, 0); c.fill(); if (i % 5 === 0) { c.fillStyle = '#F2B8D0'; c.beginPath(); c.arc(0, 0, 4.6, 0, TAU); c.fill(); c.fillStyle = '#FFF3C4'; c.beginPath(); c.arc(0, 0, 1.8, 0, TAU); c.fill(); } c.restore(); } c.restore();
}
/* nothing for sale just now: a sheet over the stall */
const sheetS = () => spr('sheet', [-70, -84, 70, 14], c => { const p = path(q => { q.moveTo(-58, -66); q.quadraticCurveTo(-30, -74, 0, -69); q.quadraticCurveTo(32, -75, 58, -66); q.lineTo(65, -18); for (let i = 8; i > 0; i--) { const x = lerp(-65, 65, i / 8), x1 = lerp(-65, 65, (i - 1) / 8); q.quadraticCurveTo((x + x1) / 2, i % 2 ? -8 : -14, x1, -18); } q.closePath(); }); soft(c, p, '#42222c', .4, 5, 0, 3); clay(c, p, '#E9D9B8', { d: 6 }); c.save(); c.clip(p); for (let i = 0; i < 9; i++) { const x = -54 + i * 13.5; stroke(c, line(x * .9, -70, x, -40, x * 1.08, -10), '#B79C74', 3, .32); stroke(c, line(x * .9 + 4, -70, x + 4, -40, x * 1.08 + 4, -10), '#FFFFFF', 2, .4); } stroke(c, line(-66, -26, 66, -26), '#2F86A3', 4, .75); c.restore(); });
function pools(c) {
  const day = ENV.day, m = V.dirt, late = S.town && V.town > .6; if (!onScreen(21.4, 7) && !onScreen(26, 10) && !onScreen(24, 9)) return;
  c.save(); if (!late) water(c, streamB.p, T, { day, y0: 6.4 * MY, y1: 11 * MY }); if (!late) { c.save(); c.setLineDash([16, 34]); c.lineDashOffset = -T * 46; stroke(c, midPath, '#F4FCFA', 2, .5); c.lineDashOffset = -T * 38 + 20; c.translate(6, 7); stroke(c, midPath, '#D9F2F2', 1.6, .4); c.translate(-13, -13); stroke(c, midPath, '#D9F2F2', 1.4, .35); c.restore(); }
  if (!late) { water(c, POOL, T, { day, y0: 5.3 * MY, y1: 8.2 * MY }); c.save(); c.clip(POOL); glow(c, 22 * M, 6.4 * MY, 100, mix('#FFB878', '#FFFBE4', day), .4); c.restore(); for (const [x, y, r] of [[19.8, 7.1, 11], [20.3, 7.6, 9], [23, 7.1, 11], [22.7, 7.6, 9]]) lily(c, x * M, y * MY + sin(T + x) * 1.2, r, x > 22.8 || x < 20); for (let i = 0; i < 3; i++) { const u = (T * .4 + i / 3) % 1; ring(c, 21.4 * M, 5.8 * MY, 16 + u * 60, .5 * (1 - u)); } }
  else { const q = clamp((V.town - .8) / 1); for (const g of TP) water(c, rr(...g), T, { day, mud: m, a: q, y0: (g[1] - g[3] / 2) * MY, y1: (g[1] + g[3] / 2) * MY }); if (V.herb > .02) herbWater(c, V.herb * q); if (m > .6) for (const [x, y, w] of [[19.4, 8.9, 34], [23.4, 9, 40], [21.4, 9.1, 46]]) { c.fillStyle = `rgba(138,107,69,${(m - .6) * 1.1})`; c.beginPath(); c.ellipse(x * M, y * MY, w, w * .36, 0, 0, TAU); c.fill(); } }
  if (has('drain')) { const a = clamp((V.own.drain ?? 9) / .8), s = spr('drain', [23.4 * M, 6.6 * MY, 34 * M, 11.8 * MY], c => { for (const q of CAN) { const p = rr(q[0], q[1], q[2] + .34, q[3] + .34, .1); soft(c, p, '#5a3426', .4, 6, 0, 3); clay(c, p, '#EFDDBB', { d: 4 }); } for (const q of CAN) { const p = rr(q[0], q[1], q[2], q[3], q[4]); c.fillStyle = '#6E8F86'; c.fill(p); inner(c, p, '#1c3c44', .7, 6, 0, 5); } for (const y of [8.4, 9.6, 10.6]) clay(c, rrect(25 * M, y * MY, .84 * M, 15, 3), '#E3CBA2', { d: 3 }); }); c.save(); c.globalAlpha = a; put(c, s); for (let i = 0; i < 9; i++) { const u = (T * .25 + i / 9) % 1, y = lerp(7.2, 11, u) * MY, x = 25.4 * M + (i % 3 - 1) * 8; if ([8.4, 9.6, 10.6].some(q => y > q * MY - 12 && y < q * MY + 15)) continue; stroke(c, line(x, y, x, y + 10), '#DCEFE8', 1.7, .7); } c.restore(); }
  c.restore();
}
function ducks(push, dt) {
  for (const d of DUCKS) { const w = T * .3 + d.i * 2.1, on = !S.town || has('bath') === false; let tx = on ? 21.5 + cos(w) * 1.5 : 26.6 + d.i * .6 + sin(w) * .8, ty = on ? 7 + sin(w * 1.3) * .5 : 9.2 + d.i * .25 + sin(w) * .2; const dx = tx - d.x, dy = ty - d.y, q = hypot(dx, dy), v = min(q, 1.2 * dt); if (q > .001) { d.x += dx / q * v; d.y += dy / q * v; if (abs(dx) > .03) d.f = dx > 0 ? 1 : -1; }
    if (onScreen(d.x, d.y)) push(d.y, c => { c.save(); c.translate(d.x * M, d.y * MY + sin(T * 3 + d.i) * 1.4); if (d.y < 8.2) ring(c, 0, 3, 17, .6); c.scale(d.f * 1.05, 1.05); c.rotate(sin(T * 2.4 + d.i) * .06); put(c, duckS()); c.restore(); }); }
}
/* ---------- one prop: pops up, sways, and fades when the healer is behind it ---------- */
function propTime(p) { let t = 99; if (p.e === 1) t = min(t, V.town); if (p.up) { if (lv(p.up) < (p.n || 1)) return -1; t = min(t, V.own[p.up] ?? 99); } return t - (p.b || 0); }
function propShown(p) { if (p.no && has(p.no)) return 0; if (p.e === 1 && !S.town) return 0; if (p.e === 0 && S.town) return p.up && !has(p.up) ? 0 : clamp(1 - V.town / 1.2); return 1; }
function propDraw(c, p, k, a) {
  c.save(); const me = S.p, tall = p.r >= 100; if (tall && me.y < p.y - .1 && me.y > p.y - 3.3 && abs(me.x - p.x) < min(3, p.r / M * .72)) { p.fa = lerp(p.fa ?? 1, .42, .15); } else p.fa = lerp(p.fa ?? 1, 1, .15); c.globalAlpha *= a * p.fa; c.translate(p.x * M, p.y * MY);
  const s = k < 1 ? backOut(k) : 1; if (s !== 1) c.scale(lerp(.7, 1, s), s); if (p.sw !== undefined) c.transform(1, 0, sin(T * 1.3 + p.sw * 1.7) * .05 * (p.sk || 1) + sin(T * 2.9 + p.sw) * .015, 1, 0, 0); p.d(c, T, k); c.restore();
}
/* ---------- the goods that lie waiting: what you see is what there is ---------- */
const at_ = (c, x, y, f) => { c.save(); c.translate(x * M, y * MY); f(c); c.restore(); };
function stocks(push) {
  const c = ctx, h = (k, g) => here(k, g), P_ = (y, x, g, n, w, k = 1, dy = 0) => { if (n > 0 && onScreen(x, y)) push(y, () => at_(c, x, y, () => { c.translate(0, dy); pile(c, g, n, w, k); })); };
  push(15.62, () => at_(c, 13, 15.62, () => { put(c, ridgeS()); c.translate(-14, -4); pile(c, 'tea', min(6, h('pot', 'tea')), 2, .92); c.translate(29, 0); pile(c, 'salve', min(6, h('pot', 'salve')), 2, .84); }));
  P_(14.65, 11.42, 'herb', min(6, Math.ceil(h('pot', 'herb') / 1.6)), 2, .86); P_(13.75, 11.5, 'water', min(4, Math.ceil(h('pot', 'water') / 3)), 2, .95); if (route('brew') !== 'tea' || h('pot', 'honey') > 0) P_(13.2, 12.2, 'honey', min(4, Math.ceil(h('pot', 'honey') / 2)), 2, .86);
  if (has('hives')) { P_(14.95, 21, 'honey', min(6, h('hives', 'honey')), 3, .84); P_(14.95, 23.3, 'wax', min(4, h('hives', 'wax')), 2, .84); }
  P_(21.25, 6.7, 'wood', min(6, h('grove', 'wood')), 1.99, .8);
  push(18.96, () => at_(c, 13, 18.96, () => { put(c, slabS(S.town && V.town > 1 ? 1 : 0)); const L = ['tea', 'salve', 'linen', 'tablet'].filter(g => h('mats', g) > 0 || wants('mats', g)); L.forEach((g, i) => { c.save(); c.translate((i - (L.length - 1) / 2) * (100 / max(2, L.length)), -17); pile(c, g, min(L.length > 2 ? 4 : 6, h('mats', g)), L.length > 2 ? 1 : 3, L.length > 2 ? .8 : .84); c.restore(); }); }));
  if (has('stall')) push(25.02, () => at_(c, 5.6, 25.02, () => { const L = ['salve', 'linen', 'tablet'].filter(g => h('stall', g) > 0); L.forEach((g, i) => { c.save(); c.translate((i - (L.length - 1) / 2) * 38, -32); pile(c, g, min(3, h('stall', g)), 3, L.length > 1 ? .7 : 1); c.restore(); }); if (!S.sells.length) put(c, sheetS()); }));
  if (has('hut')) { P_(21, 18.9, 'honey', min(4, h('hut', 'honey')), 2, .84); P_(21, 20.8, 'wax', min(3, h('hut', 'wax')), 3, .84); P_(21, 23, 'wood', min(4, h('hut', 'wood')), 1.99, .74); }
  if (has('loom')) P_(17.2, 7.5, 'linen', min(6, h('loom', 'linen')), 2, .9); if (has('bath')) P_(8.55, 19, 'herb', min(6, h('bath', 'herb')), 3, .84);
  if (has('house')) { P_(8, 12.2, 'linen', min(4, Math.ceil(h('house', 'linen') / 2)), 2, .84); P_(8.05, 13.2, 'water', min(3, Math.ceil(h('house', 'water') / 2)), 3, .84); P_(8, 14.1, 'herb', min(3, Math.ceil(h('house', 'herb') / 2)), 3, .84); }
  if (has('scribe')) P_(17.52, 20.4, 'tablet', min(3, h('scribe', 'tablet')), 3, .74);
}
/* what the hands use while they help */
const USED = { tea: 'tea', rest: 'water', salve: 'salve', dress: 'linen', wounds: 'honey', teeth: 'wax', birth: 'linen', eyes: 'water' };
const babe = (c, x, y) => { c.save(); c.translate(x + 2, y); c.rotate(-.35); clay2(c, -11, -6, 22, 12, '#FBF5E8'); c.fillStyle = '#5FB3C4'; c.fillRect(-3, -6, 3, 12); c.fillStyle = '#C68E63'; c.beginPath(); c.arc(8, 0, 4.6, 0, TAU); c.fill(); c.strokeStyle = '#4A2A1E'; c.lineWidth = .9; c.beginPath(); c.arc(7, -.4, 1, .2, PI - .2); c.moveTo(11, -.4); c.arc(10, -.4, 1, .2, PI - .2); c.stroke(); c.restore(); };
const bag = q => (c, x, y) => { c.save(); c.translate(x + 2, y + 8); c.scale(.8, .8); put(c, basketSprite('empty')); if (q.full) { c.translate(0, -7); put(c, goodS(q.full)); } c.restore(); };
/* the hired people who stay at one place. [look, x, y, facing, pose] */
function crewAt() {
  const o = [], t2 = S.town && V.town > 2; for (const k in CARE) for (const m of S.care[k].pl) { const d = m.x < CARE[k].q[0] ? 1 : -1; if (k === 'bath' || k === 'mats' && !m.i && !has('helper')) continue; const near = m.who && m.who.st !== 'go', nm = k === 'mats' ? ['helper1', 'helper2', 'helper1a', 'helper2d'][m.i] : k === 'hut' ? ['helper2b', 'helper1a'][m.i] : ['helper1c', 'helper2d', 'helper1e'][m.i]; o.push({ l: wear(nm.slice(0, 7), nm[7]), x: m.x - d * (near ? 1 : 1.12), y: m.y + .02, f: d, pose: m.working && m.who ? (m.who.t === 'bones' || m.who.t === 'birth' ? 'work' : 'kneel') : 'idle', id: k + m.i }); }
  if (has('bath')) { o.push({ l: wear('waterT'), x: 18.75, y: 7.5, f: 1, pose: S.care.bath.pl.some(m => m.working) ? 'pour' : 'idle', id: 'b1' }); if (has('bath', 2)) o.push({ l: wear('helper2', 'd'), x: 24.1, y: 7.7, f: -1, pose: 'pour', id: 'b2' }); }
  if (has('pot2')) o.push({ l: wear('helper2', 'e'), x: 16.35, y: 14.75, f: -1, pose: S.pots[1] && S.pots[1].job ? 'stir' : 'idle', id: 'cook' }); if (has('stall')) o.push({ l: wear('helper1', 'c'), x: 3.85, y: 25.1, f: 1, pose: V.sold > 0 ? 'wave' : 'idle', id: 'seller' });
  if (has('loom')) o.push({ l: wear('helper1', 'e'), x: 4.65, y: 17.1, f: 1, pose: here('loom', 'linen') < 8 ? 'work' : 'idle', id: 'weaver' }); if (has('scribe')) o.push({ l: wear('helper2', 'b'), x: 19.55, y: 17.3, f: 1, pose: here('scribe', 'tablet') < 6 ? 'work' : 'idle', id: 'scribe' }); return o;
}
/* ---------- the frame ---------- */
let drawnPeople = 0;
function render(dt) {
  V.dt = dt; const c = ctx; camera(dt); const day = ENV.day; c.setTransform(DPR, 0, 0, DPR, 0, 0); const hz = (-14 - CAM.y) * Z + H / 2; c.fillStyle = S.town ? '#A9B06A' : '#A8925A'; c.fillRect(0, 0, W, H);
  if (hz > -60) { sky(c, W, hz, CAM.x * Z, T, day); const hw = HW * Z, ox = W / 2 - hw / 2 - (CAM.x - 13 * M) * Z * .45; c.save(); c.translate(ox, hz - 12 * Z); c.scale(Z, Z); if (day < .98) put(c, hills(0)); if (day > .02) { c.globalAlpha = day; put(c, hills(1)); } c.restore(); }
  c.save(); c.translate(W / 2, H / 2); c.scale(Z, Z); c.translate(-CAM.x + (V.shake ? sin(T * 60) * V.shake : 0), -CAM.y);
  const gd = g => c.drawImage(bakeGround(g), GX, GY, GW, GH); if (V.rev < 1 && V.prev) { gd(V.prev); const R = max(0, V.rev) * 24 * M; c.save(); c.beginPath(); c.ellipse(13 * M, 14 * MY, R, R * .92, 0, 0, TAU); c.clip(); gd(V.ground); c.restore(); } else gd(V.ground);
  pools(c); const E = [], push = (y, f) => E.push([y * MY, f]), t2 = S.town ? clamp(V.town - 1.4) : 0;
  /* on the ground: beds and mats, then pads and switch stones */
  for (const k in CARE) if (k !== 'bath') for (const m of S.care[k].pl) { if (!onScreen(m.x, m.y)) continue; const b = m.i === placeCount(k) - 1 && !(k === 'mats' && !m.i) ? backOut((V.own[k === 'mats' ? 'mat' : k] ?? 9) / .5) : 1, bed = k === 'house' || t2 > 0; at_(c, m.x, m.y, () => { c.scale(b, b); if (bed && t2 < 1 && k !== 'house') put(c, matS(k === 'hut' ? 1 : 0)); if (bed) { const q = k === 'house' ? 1 : backOut(t2); c.scale(q, q); put(c, bedS()); } else put(c, matS(k === 'hut' ? 1 : 0)); }); }
  for (const r in ROUTES) if (routeOpen(r) && !(S.town && S.turnT > 0)) drawSwitch(c, r); for (const d of S.pads) drawPad(c, d);
  /* shadows */
  const q = SHD(); for (const p of PROPS) if (p.sh && seen(p.x, p.y, 260)) { const a = propShown(p); if (!a) continue; c.save(); c.globalAlpha = q[2] * 1.5 * a; c.translate(p.x * M, p.y * MY); c.transform(p.sh, 0, q[1] * 1.1, q[0] * p.sh, 0, 0); put(c, treeShadow()); c.restore(); }
  const me = S.p, st = [], bathers = w => w.st !== 'go' && w.st !== 'q' && w.t && TREAT[w.t].st === 'bath' && S.care.bath.pl.some(m => m.who === w); for (const p of S.people) if (onScreen(p.x, p.y) && !bathers(p)) st.push([p, looks(p), p.st === 'sit' || p.st === 'treat']); const cr = crewAt().filter(p => onScreen(p.x, p.y)); for (const p of cr) st.push([p, p.l, 0]); const W_ = S.workers.filter(p => onScreen(p.x, p.y)); for (const p of W_) st.push([p, STAFF.runner, 0]); st.push([me, LOOKS[0], 0]); drawnPeople = st.length; for (const s of st) shadowOf(c, ...s);
  /* plants, props, goods */
  for (const g of GR) if (seen(g.x, g.y, 60) && !(S.town && (g.pl || hypot(g.x - 17, g.y - 28.6) < 1.7 || hypot(g.x - 8.6, g.y - 29) < 1.3))) push(g.y, () => sway(c, grassS(g.i, S.town ? 1 : 0), g.x * M, g.y * MY, sin(T * 1.2 + g.p + g.x * .5) * .1 + sin(T * 3.1 + g.p) * .02, g.s));
  const hb = here('patch', 'herb'); if (onScreen(7.4, 12)) for (const h of HERBS) { const full = (h.i * 7 % 32) < hb * 2.7; push(h.y, () => sway(c, plantS([1, 0, 5, 4][floor(h.i / 8)]), h.x * M, h.y * MY, sin(T * 1.3 + h.i) * .06, full ? .74 : .34)); }
  for (const p of PROPS) { if (!seen(p.x, p.y, p.r + 60)) continue; const a = propShown(p); if (!a) continue; const pt = propTime(p); if (pt <= 0) continue; const k = clamp(pt / .65); push(p.y, () => propDraw(c, p, k, a)); if (p.b && pt < .04 + dt && !LOW) dust(p.x, p.y, 4, 60); } stocks(push);
  /* the pots */
  push(FIRE[1], () => at_(c, ...FIRE, () => cookFire(c, T, S.pots[0], 1.08 * (1 + V.warp * .12), 1))); if (has('pot2')) push(14.35, () => at_(c, 15.4, 14.35, () => { const b = backOut((V.own.pot2 ?? 9) / .6); c.scale(b, b); cookFire(c, T + 3, S.pots[1], .86, 0); }));
  /* births are behind a curtain */
  if (V.birth > .02) for (const m of S.care.house.pl) if (onScreen(m.x, m.y)) push(m.y - .3, () => at_(c, m.x - .92, m.y - .3, () => { c.globalAlpha *= V.birth; c.scale(1, lerp(.7, 1, V.birth)); cloths(c, T + m.i, 104, '#8CC8D6', 98); }));
  /* people */
  for (const p of S.people) { if (!onScreen(p.x, p.y)) continue; const l = looks(p), sit = p.st === 'sit' || p.st === 'treat', bath = sit && bathers(p), o = { eye: p.moving ? 0 : sin(T * .5 + p.t0) * .5, ...(p.shopper ? { hold: bag(p) } : p.st === 'out' && p.t === 'birth' && p.mood > .9 ? { hold: babe } : {}) }; if (bath) push(p.y + .1, () => man(c, l, p, { ...o, pose: 'soak', wet: 1, closed: p.mood > .4 })); else if (sit) push(p.y + .12, () => { c.save(); if (t2 >= 1 || p.t === 'birth' || p.t === 'eyes') c.translate(0, -7); man(c, l, p, { ...o, pose: 'sit', closed: p.t === 'eyes' && p.st === 'treat' }); c.restore(); }); else push(p.y, () => man(c, l, p, { ...o, f: !p.moving && p.st === 'q' && sin(T * .23 + p.t0) > .3 && p.back !== 1 ? -p.f : p.f })); }
  for (const k in CARE) for (const m of S.care[k].pl) if (m.working && m.who && k !== 'bath' && onScreen(m.x, m.y)) { const u = USED[m.who.t], d = m.x < CARE[k].q[0] ? 1 : -1; push(m.y + .16, () => { glow(c, m.x * M - d * 12, m.y * MY - 26, 32 + sin(T * 5) * 4, '#FFF0C0', .4); at_(c, m.x - d * .52, m.y + .3, () => { c.scale(.8, .8); put(c, m.who.t === 'bones' ? splintsS() : goodS(u)); }); }); }
  for (const p of cr) push(p.y + .02, () => man(c, p.l, { x: p.x, y: p.y, f: p.f, back: 0, ph: 0, moving: 0 }, { pose: p.pose, jugc: '#4E8FA6' }));
  for (const w of W_) push(w.y + .01, () => { const l = w.r === 'gather' ? wear(['herbT', 'helper1', 'helper2'][w.i], w.i ? 'a' : 0) : w.r === 'wood' ? wear('runner', 'w') : wear('runner', w.i ? 'b' : 0), rest = w.st === 'idle' && w.r === 'wood' && hypot(w.x - 5.3, w.y - 20.9) < 1; man(c, l, rest ? { ...w, f: 1 } : w, { pose: w.moving ? 'walk' : w.st === 'load' ? (w.job.g === 'wood' ? 'chop' : 'bend') : rest ? 'chop' : 'idle', ...(w.good ? { hold: armful(w.good, w.n) } : {}) }); });
  push(me.y + .015, () => { const a = !me.moving && me.act; let f = me.f; if (a) f = me.actX > me.x ? 1 : -1; const pick = !me.moving && me.ht > .02 && !a; man(c, wear('me'), { ...me, f }, { pose: me.moving ? 'walk' : V.cheer > 0 ? 'cheer' : a === 'stir' ? 'stir' : a ? 'kneel' : pick && me.n && me.ho && !nearNode(me.ho) ? 'bend' : 'idle', mood: 1, hold: me.good && !a ? armful(me.good, me.n) : null, sq: V.sq ? V.sq * sin(T * 24) : 0 }); });
  ducks((y, f) => push(y, () => f(c)), dt); for (const d of S.drops) if (onScreen(d.x, d.y)) push(d.y + .27, () => drops(c, d));
  E.sort((a, b) => a[0] - b[0]); for (const e of E) e[1](); ambient(dt); c.restore();
  light(c, hz, day); c.save(); c.translate(W / 2, H / 2); c.scale(Z, Z); c.translate(-CAM.x, -CAM.y); drawFx(dt); if (S.turnT > 0) turnFx(c); c.restore(); labels(c); fly(c, dt);
}
const LM = mkCanvas(8, 8);
const LAMPS = [[8.3, 14.9, 'gather', 0], [19.5, 24.6, 'hut', 0], [15.6, 24.4, 'mat', 0], [4.7, 25, 'stall', 2], [9.5, 20, 'era', 1], [17, 20, 'era', 1], [17.5, 10.3, 'era', 1], [10.5, 27.2, 'era', 1], [12.7, 7.6, 'house', 1], [20.8, 20.8, 'hut', 2], [15.4, 14.3, 'pot2', 2]];
function light(c, hz, day) {
  const g0 = c.createLinearGradient(0, hz - 30, 0, hz + 230 * Z), hc = mix('#FFB878', '#FFF6DE', day); if (hz > -240 * Z) { g0.addColorStop(0, rgba(hc, 0)); g0.addColorStop(.14, rgba(hc, lerp(.44, .3, day))); g0.addColorStop(1, rgba(hc, 0)); c.fillStyle = g0; c.fillRect(0, hz - 30, W, 260 * Z); }
  const x = sx(13), y = sy(14.1), R = (560 + sin(T * 8) * 6 + sin(T * 13) * 4) * Z, lamps = LAMPS.filter(l => has(l[2]) && (l[3] === 2 || l[3] === (S.town ? 1 : 0)) && seen(l[0], l[1], 300));
  if (day < .97) { const k = LOW ? .125 : .25, w = Math.ceil(W * k), h = Math.ceil(H * k); if (LM.width !== w || LM.height !== h) { LM.width = w; LM.height = h; } const l = LM.getContext('2d'), q = a => mix(a, '#FFFFFF', ease(day)); l.setTransform(k, 0, 0, k, 0, 0); l.globalCompositeOperation = 'source-over'; const g = l.createRadialGradient(x, y, 20 * Z, x, y, R * 1.3);
    g.addColorStop(0, q('#FFF4E0')); g.addColorStop(.3, q('#FBE0C8')); g.addColorStop(.66, q('#D9B2B4')); g.addColorStop(1, q('#AC96C0')); l.fillStyle = g; l.fillRect(0, 0, W + 4, H + 4); if (hz > -260 * Z) { const f = l.createLinearGradient(0, hz - 34, 0, hz + 250 * Z); f.addColorStop(0, '#FFFFFF'); f.addColorStop(.12, 'rgba(255,255,255,.95)'); f.addColorStop(1, 'rgba(255,255,255,0)'); l.fillStyle = f; l.fillRect(0, 0, W + 4, min(H + 4, max(0, hz + 250 * Z))); }
    for (const p of lamps) glow(l, sx(p[0]), sy(p[1]), 190 * Z, '#FFC88A', .55 * (1 - day)); c.globalCompositeOperation = 'multiply'; c.drawImage(LM, 0, 0, w / k, h / k); c.globalCompositeOperation = 'source-over'; }
  if (seen(13, 14, 400)) { glow(c, x, y, R * .62, '#FF9A48', lerp(.27, .05, day) * (1 + V.warp)); glow(c, x, y - 26 * Z, 80 * Z, '#FF9E48', .26 * (1 - day * .6)); } for (const p of lamps) glow(c, sx(p[0]), sy(p[1]) - 40 * Z, 105 * Z, '#FFB25A', .3 * (1 - day));
  if (day > .4 && !LOW) { const a = (day - .4) / .6, g = c.createLinearGradient(W, 0, 0, H * .9); g.addColorStop(0, `rgba(255,246,214,${.24 * a})`); g.addColorStop(.5, 'rgba(255,246,214,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  const v = c.createLinearGradient(0, H * .6, 0, H); v.addColorStop(0, 'rgba(52,22,48,0)'); v.addColorStop(1, `rgba(52,22,48,${lerp(.34, .1, day)})`); c.fillStyle = v; c.fillRect(0, H * .6, W, H * .4);
}
function turnFx(c) { const t = RULE.turn - S.turnT, x = 13 * M, y = 14.4 * MY; for (let i = 0; i < 3; i++) { const u = (t - .5 - i * .22) / 3; if (u <= 0 || u >= 1) continue; const R = u * 24 * M; c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = rgba(['#FFE7A8', '#FF9A62', '#8CCDB8'][i], (1 - u) * .9); c.lineWidth = (28 - i * 7) * (1 - u) + 2; c.beginPath(); c.ellipse(x, y, R, R * .92, 0, 0, TAU); c.stroke(); c.restore(); } const f = clamp(1 - abs(t - .7) / .7); if (f > 0) glow(c, x, y - 30, 760 * f, '#FFE0A0', f); if (t > .5 && t < 4 && Math.random() < .5) { const u = (t - .5) / 3, a = Math.random() * TAU; burst(13 + cos(a) * u * 24, 14 + sin(a) * u * 21, 3, { k: 'star', col: ['#FFF0B0', '#FF8F70', '#8CCDB8'], v: 60, r: 6, l: .9, up: 40 }); } }
