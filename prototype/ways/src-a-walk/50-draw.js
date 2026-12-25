/* ===== putting the picture together ===== */
const cv = document.getElementById('cv'), ctx = cv.getContext('2d', { alpha: false });
let W = 390, H = 844, DPR = 1, Z = 1, CAM = { x: 5 * M, y: 200, z: 1, init: 0 }, T = 0;
const V = { path: 0, ans: 0, town: 0, floor: 0, own: {}, ground: 'fire', prev: null, rev: 1, ro: [5, 9], other: 0, shake: 0, coin: 0, warp: 0, hum: 0 };
const FX = [], TX = [], FLY = [], DUCKS = [0, 1, 2].map(i => ({ i, x: -1, y: 4.4, f: 1 }));
let CAP = 2.25;
function resize() {
  const r = cv.getBoundingClientRect(), w = max(280, r.width), h = max(360, r.height), d = min(CAP, window.devicePixelRatio || 1); if (w === W && h === H && d === DPR && cv.width === Math.round(w * d)) return;
  if (w !== W || h !== H) CAM.z = 0; W = w; H = h; DPR = d; cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); const s = clamp(baseZoom() * min(2.25, window.devicePixelRatio || 1) * 1.12, 1.2, 2.6); if (abs(s - SCALE) > .25) { SCALE = s; SPR.clear(); for (const k in GROUND) delete GROUND[k]; }
}
const baseZoom = () => max(min(W / (9.1 * M), H / 905), W / 1330);
const sx = x => (x * M - CAM.x) * Z + W / 2, sy = y => (y * MY - CAM.y) * Z + H / 2;   // metres -> screen px
const unproject = (x, y) => [((x - W / 2) / Z + CAM.x) / M, ((y - H / 2) / Z + CAM.y) / MY];

function camera(dt) {
  const p = S.p, bz = baseZoom(); let z = bz, fy, fx; const choice = S.phase === 'choice', turn = S.phase === 'turn';
  fx = 5 + (p.x + p.vx * .16 - 5) * .45; fy = (7.4 + (p.y + p.vy * .16 - 7.4) * .72) * MY - (S.town ? 92 : 58);
  if (S.phase === 'title') { fy = 600 - (H * .5 - 128) / bz + sin(T * .3) * 6; fx = 5; }
  if (choice) { fy = max(min(fy, 40 + (H / 2 - (V.cards || 240) - 12) / z), p.y * MY - (H / 2 - 74) / z); if (S.travT < 4.6) fx = 5; }
  if (V.path < 3.4 && S.path && V.path > 0) { fy = min(fy, 235); fx = 5; }
  if (turn) { const k = ease(clamp(S.trT / 5)); fx = 5; fy = lerp(9 * MY, 190, k); z = max(bz * lerp(1.1, .86, k), W / 1330); }
  if (V.town > 0 && V.town < 3 && !turn) { fx = 5; fy = min(fy, 210); z = max(bz * .9, W / 1330); }
  if (V.floor > 0 && V.floor < 2.6) fy = min(fy, 170);
  const half = W / 2 / z; fx = fx * M; const L = -1.1 * M, R = 11.1 * M; if (R - L > half * 2) fx = clamp(fx, L + half, R - half); else fx = 5 * M; fx = clamp(fx, GX + half + 6, GX + GW - half - 6);
  const hh = H / 2 / z; fy = clamp(fy, -300 + hh - 60, GY + GH - hh - 4);
  const k = CAM.init ? min(1, dt * (S.phase === 'title' ? 2 : choice || turn || V.path < 4 && S.path ? 2.6 : 5.5)) : 1; CAM.init = 1; CAM.x = lerp(CAM.x, fx, k); CAM.y = lerp(CAM.y, fy, k); CAM.z = CAM.z ? lerp(CAM.z, z, min(1, dt * 2.4)) : z; Z = CAM.z;
}
/* ---------- particles ---------- */
const fx = o => { if (FX.length < 260) FX.push({ t: 0, vx: 0, vy: 0, g: 0, l: 1, r: 3, a: 1, ...o }); };
const rnd = (a = 1, b = 0) => b + Math.random() * (a - b);
function burst(x, y, n, o) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = rnd(1, .3); fx({ x: x * M, y: y * MY, vx: cos(a) * v * (o.v || 90), vy: sin(a) * v * (o.v || 90) * .6 - (o.up || 0), ...o, l: (o.l || 1) * rnd(1.2, .7), r: (o.r || 3) * rnd(1.3, .6), col: Array.isArray(o.col) ? o.col[i % o.col.length] : o.col }); } }
const dust = (x, y, n = 8, v = 60) => burst(x, y, n, { k: 'dust', v, l: .8, r: 9, col: ENV.day > .5 ? '#F6E6CB' : '#E7C296', a: .5 });
const say = (x, y, s, o = {}) => { TX.push({ x, y, s, t: 0, l: o.l || 1.3, c: o.c || P.ink, bg: o.bg, sz: o.sz || 14 }); if (TX.length > 9) TX.shift(); };
function drawFx(dt) {
  for (const p of FX) {
    p.t += dt; const u = p.t / p.l; if (u >= 1) { p.dead = 1; continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; if (p.k === 'dust' || p.k === 'steam') { p.vx *= 1 - dt * 2.4; p.vy *= 1 - dt * 2.4; } const a = p.a * (1 - u), c = ctx;
    if (p.k === 'dust') { c.fillStyle = rgba(p.col, a); c.beginPath(); c.arc(p.x, p.y, p.r * (.5 + u), 0, TAU); c.fill(); }
    else if (p.k === 'steam') { c.fillStyle = rgba(p.col, p.a * sin(u * PI)); c.beginPath(); c.arc(p.x + sin(p.t * 3 + p.r) * 4, p.y, p.r * (.6 + u), 0, TAU); c.fill(); }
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
function ambient(dt) {
  ambT += dt; const f = has('fire') ? 1.9 : 1; if (Math.random() < dt * 9 * f && !S.town) fx({ k: 'spark', x: 5 * M + rnd(14, -14), y: 9 * MY - 24 * f, vx: rnd(12, -12), vy: -rnd(85, 40) * (f > 1 ? 1.35 : 1), l: rnd(2, .9), r: rnd(2.2, .9), col: Math.random() > .4 ? '#FFC45E' : '#FF8A3A' }); else if (S.town && Math.random() < dt * 5) fx({ k: 'spark', x: 5 * M + rnd(14, -14), y: 9 * MY - 44, vy: -rnd(70, 40), l: 1.2, r: rnd(2, 1), col: '#FFB85E' });
  if (Math.random() < dt * 3) fx({ k: 'steam', x: 5 * M + rnd(8, -8), y: 9 * MY - 58 * (f > 1 ? 1.5 : 1), vx: rnd(8, 2), vy: -34, l: 2.6, r: rnd(13, 7), col: ENV.day > .5 ? '#FFFFFF' : '#E9C3B4', a: .13 });
  if (Math.random() < dt * .7) fx({ k: 'leaf', x: -1 * M + rnd(150, -160), y: 6.4 * MY - 210 + rnd(30, -30), vx: rnd(22, 6), vy: 20, l: 7, r: rnd(5, 3.4), col: ['#C9A24E', '#A8B25A', '#E0B860'][floor(rnd(3))], a: 1 });
  if (ENV.day < .5 && Math.random() < dt * 1.4) fx({ k: 'fly', x: rnd(11, -1) * M, y: rnd(16, 3) * MY, l: 6, r: Math.random() * 3, vy: -3 });
  if (S.path === 'water' && Math.random() < dt * 6) { const q = S.mats[floor(rnd(S.mats.length))]; if (q) fx({ k: 'steam', x: q.x * M + rnd(34, -34), y: q.y * MY - 8, vy: -20, l: 2.2, r: rnd(13, 6), col: '#FFFFFF', a: .2 }); }
}
/* ---------- things that stand in the world ---------- */
let GRASS = null;
function grasses() { if (GRASS) return GRASS; const r = rng(31), g = []; while (g.length < 46) { const x = -6.5 + r() * 23, y = .4 + r() * 16.4; if (x > .2 && x < 9.8 && y > 1 && !(x > 9.2 || x < .4) || min(lineD(x, y, PATHWALK), lineD(x, y, PATH2)) < 1.1 || hypot(x - 5, y - 9) < 2.6 || lineD(x, y, STREAM) < .7) continue; g.push({ x, y, i: g.length % 6, s: .6 + r() * .5, p: r() * 9, n: hypot(x - 5, y - 3) }); } return GRASS = g; }
const PR = {
  base: [
    { x: -1.55, y: 6.3, sh: [96, 210, .5], d: (c, t) => { put(c, treeS(0)); } },
    { x: 12.3, y: 2.6, sh: [70, 150, .4], d: c => { c.scale(-.72, .72); put(c, treeS(0)); } }, { x: 10.9, y: 5.6, d: c => put(c, rockS(1)) }, { x: -3.4, y: 2.2, d: c => { c.scale(.8, .8); put(c, rockS(0)); } }, { x: 11.6, y: 14.4, d: c => put(c, rockS(2)) }, { x: -1.9, y: 13.3, d: c => { c.scale(.7, .7); put(c, rockS(1)); } }],
  camp: [
    { x: 3.75, y: 10.6, no: 'fire', d: c => put(c, seatS(0)) }, { x: 6.4, y: 9.2, d: c => put(c, seatS(1)) }, { x: 4.6, y: 5.5, d: c => put(c, hideS()) }, { x: 9.3, y: 11.9, d: c => put(c, basketSprite('empty', 1.1)) }, { x: 8.9, y: 7.9, d: c => { put(c, jugSprite('#B5694A')); c.translate(-20, 5); c.scale(.8, .8); put(c, jugSprite('#D9A05A')); } }, { x: 9.5, y: 4.4, d: c => { c.scale(.55, .55); put(c, rockS(0)); } }, { x: 6.6, y: 4.2, d: c => { c.scale(.36, .36); put(c, rockS(2)); } }, { x: 2.6, y: 13.9, d: c => put(c, seatS(2)) }, { x: 6, y: 14.6, d: c => { c.scale(.4, .4); put(c, rockS(1)); } }],
  water: [
    { x: 5, y: 1.9, b: .5, d: spring }, { x: 1.2, y: 1.72, b: 1, d: (c, t) => cloths(c, t, 132, '#8CC8D6', 104) }, { x: 6.45, y: 1.72, b: 1.15, d: (c, t) => cloths(c, t + 2, 132, '#F2E3C4', 104) },
    ...[[1.45, 5], [8.75, 4.95], [1.25, 2.6], [8.95, 2.35], [.4, 3.7]].map((q, i) => ({ x: q[0], y: q[1], b: .9 + i * .1, sw: i, d: (c, t, k) => put(c, reedS(i % 3)) })),
    ...[[2.3, 5.35, 1], [7.4, 5.35, 2], [9.5, 3.3, 4], [.2, 5.2, 0], [9.7, 1.9, 3]].map((q, i) => ({ x: q[0], y: q[1], b: 1.2 + i * .1, sw: i, d: c => { c.scale(.75, .75); put(c, plantS(q[2])); } })),
    { x: 9.15, y: 10.2, b: .6, d: c => { put(c, rollS()); c.translate(-26, 10); put(c, rollS()); } }, { x: 9.35, y: 6.9, b: 1.5, no: 'drain', d: (c, t) => { put(c, jugSprite('#4E8FA6')); c.translate(-18, 6); put(c, jugSprite('#D98E68')); } }, { x: .3, y: 6.4, b: 1.4, d: (c, t) => lampPost(c, t) }, { x: 9.7, y: 7.9, b: 1.5, d: (c, t) => lampPost(c, t + 1) }],
  drain: [{ x: 10.6, y: 6.95, b: .5, sw: 1, d: c => { c.scale(.8, .8); put(c, reedS(1)); } }, { x: 8.75, y: 6.7, b: .6, sw: 2, d: c => { c.scale(.7, .7); put(c, plantS(1)); } }, { x: 11.2, y: 5.6, b: .7, sw: 3, d: c => put(c, reedS(2)) }],
  herb: [
    ...Array.from({ length: 30 }, (_, i) => { const row = i % 3, k = floor(i / 3); return { x: .35 + k * 1.03 + row * .3, y: .5 + row * .72, b: .5 + k * .05 + row * .12, sw: i, d: c => { c.scale(1 + row * .08, 1 + row * .08); put(c, plantS((i * 7) % 6)); } }; }),
    ...[[.1, 3], [.25, 4.2], [.05, 5.3], [9.75, 3], [9.9, 4.3], [9.75, 5.5], [.3, 6.5], [9.8, 6.7]].map((q, i) => ({ x: q[0], y: q[1], b: 1 + i * .06, sw: i + 40, d: c => { c.scale(1.05, 1.05); put(c, plantS((i * 5 + 1) % 6)); } })),
    { x: 3.05, y: 5.3, b: 1.1, d: c => put(c, shelfS(146, 3, 4)) }, { x: 6.95, y: 5.3, b: 1.2, d: c => put(c, shelfS(146, 3, 9)) }, { x: 5, y: 5.75, b: 1.4, d: (c, t) => pot(c, t, 1) },
    { x: 5, y: 6.25, b: 1.3, roof: 1, d: (c, t) => { for (const x of [-196, 196]) put(c, spr('hpole', [-12, -160, 12, 10], q => { soft(q, oval(0, 2, 9, 4), '#42222c', .5, 4); woodPole(q, 0, 4, 0, -152, 11, '#8B5E3C'); }), x, 0); c.translate(0, -150); herbRoof(c, t); } }],
  stall: [{ x: 8.2, y: 10.75, b: .1, d: (c, t) => { put(c, stallS(0)); lantern(c, -52, -84, t); lantern(c, 52, -84, t); } }],
  wtown: [
    { x: 2.7, y: 15.6, b: 2.2, d: c => put(c, rugS('w')) }, { x: 7.6, y: 15.9, b: 2.3, d: c => { put(c, stallS('w')); } }, { x: .2, y: 15.2, b: 2.4, d: c => planter(c, 'w', 1) }, { x: 8.9, y: 10.6, b: 2.1, d: c => put(c, benchS('w')) },
    { x: 5, y: 2.05, b: 1.2, d: c => { put(c, townBackW(V.floor ? 1 : 0)); for (const x of [-160, 160]) { c.save(); c.translate(x, -74); put(c, bannerS('w')); c.restore(); } } }, { x: 2.52, y: 4.25, b: 1.7, flat: 1, d: c => put(c, bridgeS()) }, { x: 7.48, y: 4.25, b: 1.8, flat: 1, d: c => put(c, bridgeS()) }, { x: 9.78, y: 9.3, b: 2, d: c => { c.scale(.8, 1); put(c, bridgeS()); } },
    ...[[-.75, 6.6, 0], [10.75, 6.9, 1], [-.6, 13.4, 1], [10.9, 13.6, 0]].map((q, i) => ({ x: q[0], y: q[1], b: 1.6 + i * .12, sw: i, sk: .3, sh: [22, 110, .7], d: c => put(c, palmS(q[2])) })),
    ...[[3.1, 5.35], [6.9, 5.35], [.2, 5.4], [9.05, 5.5], [9.1, 12.2], [.1, 10.6]].map((q, i) => ({ x: q[0], y: q[1], b: 2 + i * .08, d: c => planter(c, 'w', i) }))],
  htown: [
    { x: 2.7, y: 15.6, b: 2.2, d: c => put(c, rugS('h')) }, { x: .2, y: 15.2, b: 2.4, d: c => planter(c, 'h', 2) }, { x: 6.6, y: 16.1, b: 2.3, d: c => put(c, benchS('h')) }, { x: 9, y: 16, b: 2.4, d: c => { put(c, basketSprite('herbs', 1.3)); c.translate(-34, 6); put(c, basketSprite('seeds', 1.2)); } },
    { x: 5.75, y: 4.85, b: 1.2, d: (c, t) => { put(c, townBackH(V.floor ? 1 : 0)); smoke(c, -180, -150, t, '#FFF6E6', .3, 90); smoke(c, 40, -150, t + 3, '#FFF6E6', .25, 80); } }, { x: 9.15, y: 4.95, b: 1.5, d: c => put(c, towerS()) },
    { x: 3, y: 6.1, b: 1.8, d: (c, t) => nook(c, t, 4) }, { x: 7, y: 6.1, b: 1.95, d: (c, t) => nook(c, t + 1, 9) }, { x: 5, y: 5.8, b: 2, d: (c, t) => pot(c, t, 1) },
    ...[[.1, 5.8], [9.9, 6.4], [.2, 10.9], [9.7, 9.2], [9.6, 14.6], [4.2, 5.5], [5.8, 5.5]].map((q, i) => ({ x: q[0], y: q[1], b: 2 + i * .08, d: c => planter(c, 'h', i) }))]
};
for (const k of ['w', 'h']) for (const [i, q] of [[-3.3, 5.2], [-3.5, 8.7], [-3.2, 12.2], [-3.5, 15.9], [13.3, 5.4], [13.5, 8.9], [13.2, 12.4], [13.5, 16]].entries()) PR[k + 'town'].push({ x: q[0] + (k === 'h' ? 0 : 0), y: q[1], b: 1.4 + abs(q[1] - 9) * .12, d: c => { if (i > 3) c.scale(-1, 1); put(c, houseS(i, k)); } });
const seatS = i => spr('seat' + i, [-44, -26, 44, 14], c => { if (i === 1) { soft(c, oval(0, 2, 20, 8), '#42222c', .5, 5); clay(c, blob([[-20, 2], [-19, -10], [-6, -16], [10, -15], [20, -7], [19, 4], [0, 8]]), '#A08C80', { d: 7 }); return; } soft(c, oval(0, 4, 36, 8), '#42222c', .5, 5); clay(c, rrect(-34, -13, 66, 18, 8), '#7E5038', { d: 6 }); for (let k = 0; k < 7; k++) stroke(c, line(-26 + k * 8, -9 + k % 3 * 4, -14 + k * 8, -8 + k % 3 * 4), '#4E2E26', 1.1, .45); clay(c, oval(32, -4, 6, 9), '#C99A6A', { d: 3 }); stroke(c, oval(32, -4, 3, 5), '#8A5A3A', 1); if (!i) { clay(c, rrect(-18, -17, 26, 13, 3), '#B5523F', { d: 3 }); stroke(c, line(-14, -16, -14, -5), '#F0D9AE', 2); stroke(c, line(3, -16, 3, -5), '#F0D9AE', 2); } });
const hideS = () => spr('hide', [-50, -92, 50, 10], c => { soft(c, oval(2, 3, 36, 7), '#42222c', .4, 5); woodPole(c, -36, 4, -30, -84, 6); woodPole(c, 36, 4, 30, -84, 6); woodPole(c, -40, -76, 40, -76, 6, '#9A6B45'); const p = blob([[-26, -72], [0, -69], [26, -72], [25, -48], [28, -24], [12, -16], [4, -22], [-8, -14], [-27, -24], [-24, -48]]); clay(c, p, '#C08A5C', { d: 8 }); c.save(); c.clip(p); /* small handprints and a sun, painted */ for (const [x, y] of [[-12, -50], [10, -40]]) { c.fillStyle = 'rgba(142,58,44,.75)'; c.beginPath(); c.ellipse(x, y, 4, 4.6, 0, 0, TAU); c.fill(); for (let k = 0; k < 5; k++) stroke(c, line(x + (k - 2) * 1.7, y - 3, x + (k - 2) * 2.6, y - 9 + abs(k - 2)), '#8E3A2C', 1.7, .75); } stroke(c, oval(9, -58, 4), '#8E3A2C', 1.6, .7); c.restore(); for (let k = 0; k < 6; k++) stroke(c, line(-24 + k * 9.6, -78, -23 + k * 9.6, -70), '#EAD9B4', 1.4); });
function lampPost(c, t) { put(c, spr('lamppost', [-10, -86, 26, 8], q => { soft(q, oval(0, 2, 8, 4), '#42222c', .5, 4); woodPole(q, 0, 3, 0, -80, 6.5); woodPole(q, -2, -74, 18, -78, 4.5); })); lantern(c, 15, -76, t); }
const rugS = k => spr('rug' + k, [-70, -50, 70, 14], c => { const p = rrect(-62, -40, 124, 46, 5), A = k === 'w' ? '#3E8FA8' : '#A6493C'; soft(c, p, '#42222c', .4, 5, 0, 3); clay(c, p, A, { d: 5 }); stroke(c, rrect(-55, -34, 110, 34, 4), '#F2DDB2', 2.4); for (let i = 0; i < 7; i++) { c.fillStyle = i % 2 ? '#F2DDB2' : '#E0A24E'; c.beginPath(); c.moveTo(-42 + i * 14, -26); c.lineTo(-35 + i * 14, -17); c.lineTo(-42 + i * 14, -8); c.lineTo(-49 + i * 14, -17); c.fill(); } for (const [x, y, q] of [[-34, -14, 0], [-14, -20, 1], [8, -12, 2], [30, -18, 3]]) jar(c, x, y, 1.5, jarC[(q * 2 + (k === 'w' ? 2 : 0)) % 7], q % 2 ? '#7FA653' : 0); });
const benchS = k => spr('bench' + k, [-50, -34, 50, 12], c => { const C = k === 'w' ? '#EBD5AE' : '#C98062'; soft(c, oval(0, 4, 42, 7), '#42222c', .5, 5); for (const x of [-30, 30]) clay(c, rrect(x - 7, -12, 14, 17, 3), dim(C, .15), { d: 3 }); clay(c, rrect(-42, -21, 84, 13, 5), C, { d: 5 }); c.save(); c.setLineDash([8, 3]); stroke(c, line(-36, -12, 36, -12), k === 'w' ? '#2F86A3' : '#5E8A3A', 3.4); c.restore(); });
const nookS = () => spr('nook', [-92, -152, 92, 14], c => { c.save(); c.translate(0, 2); put(c, shelfS(118, 3, 21)); c.restore(); for (const s of [-1, 1]) { const p = rrect(s * 70 - 9, -104, 18, 110, 5); soft(c, p, '#42222c', .5, 5, 3, 2); clay(c, p, lit(P.red, .1), { d: 6 }); } clay(c, rrect(-86, -118, 172, 20, 7), lit(P.red, .2), { d: 6 }); const r = rng(2); for (let i = 0; i < 74; i++) leafCluster(c, (r() - .5) * 166, -112 - r() * 20, (r() - .5) * 1.8, ['#5E8F3A', '#7FAE48', '#93B350'][i % 3], 1 + r() * .6); for (let i = 0; i < 12; i++) { c.fillStyle = ['#F5C3CF', '#FFF0C2'][i % 2]; c.beginPath(); c.arc((r() - .5) * 150, -118 - r() * 16, 3, 0, TAU); c.fill(); } });
function nook(c, t) { put(c, nookS()); for (let i = 0; i < 6; i++) { c.save(); c.translate(-74 + i * 29.6, -100); c.rotate(sin(t * 1.2 + i) * .07); c.scale(.9, .45 + (i * 7 % 5) / 12); put(c, vineS(i % 4)); c.restore(); } }
function planter(c, k, i) { put(c, spr('planter' + k + i % 3, [-34, -70, 34, 10], q => { soft(q, oval(2, 2, 18, 6), '#42222c', .5, 5); q.save(); q.translate(0, -15); q.scale(.8, .8); put(q, plantS(i % 3 + (k === 'w' ? 0 : 3))); q.restore(); clay(q, path(p => { p.moveTo(-15, -18); p.lineTo(15, -18); p.quadraticCurveTo(13, 2, 9, 3); p.lineTo(-9, 3); p.quadraticCurveTo(-13, 2, -15, -18); p.closePath(); }), k === 'w' ? '#EFE0C2' : '#C98062', { d: 5 }); if (k === 'w') stroke(q, line(-14, -12, 0, -9, 14, -12), '#2F86A3', 3); else stroke(q, line(-14, -12, 0, -9, 14, -12), '#F0D2A4', 2); })); }

const inWater = (x, y) => S.path !== 'water' ? 0 : S.town ? +(V.town > 2 && TP.some(q => abs(x - q[0]) < q[2] / 2 - .08 && abs(y - q[1]) < q[3] / 2 - .05)) : +(V.path > .8 && (x - 5.15) ** 2 / 10.6 + (y - 3.5) ** 2 / 2.05 < 1);
/* clothes change with the times */
const CL = {};
function wear(name) {
  const k = name + (S.town ? 't' : '') + (S.path || '') + (has('train') ? 's' : ''); if (CL[k]) return CL[k]; const b = name === 'me' ? LOOKS[0] : STAFF[name], o = { ...b, v: k };
  if (has('train') && name.startsWith('helper')) o.sash = P.celadon; const late = S.town && !(S.phase === 'turn' && S.trT < 2.4);
  if (S.path && name !== 'me' && name !== 'waterT' && name !== 'herbT') { o.cloth = S.path === 'water' ? '#D3E7E6' : '#DDDDAE'; o.trim = S.path === 'water' ? P.water : P.herb; o.belt = o.trim; }
  if (S.town) { o.cut = 'robe'; if (name === 'me') { o.cloth = S.path === 'water' ? '#F4F7F2' : '#F3EFD4'; o.trim = S.path === 'water' ? '#2F86A3' : '#5E8A3A'; o.belt = o.trim; } else o.cloth = S.path === 'water' ? '#EAF5F4' : '#EFEBC2'; }
  return CL[k] = o;
}
const armful = n => (c, x, y) => { for (let i = 0; i < n; i++) put(c, bundleSprite(), x - 6 + (i % 2) * 11 + (i > 1 ? 1 : 0), y - (i > 1 ? 9 : 0)); };
function man(c, l, e, o = {}) {          // e in metres; handles water, shadow is drawn before
  const x = e.x * M, y = e.y * MY, wet = inWater(e.x, e.y), pose = o.pose || (e.moving ? 'walk' : 'idle');
  const a = { x, y, f: e.f, back: e.back, ph: e.ph, t: T, mood: e.mood ?? 1, need: e.need, ...o, pose };
  if (wet) { const sit = pose === 'soak', d = sit ? 17 : 15; c.save(); c.beginPath(); c.rect(x - 70, y - 160, 140, 160); c.ellipse(x, y, 24, 5, 0, 0, PI); c.clip(); a.y = y + d; if (sit) a.y += sin(T * 1.6 + x) * 1.2; drawPerson(c, l, a); const g = c.createLinearGradient(0, y - 12, 0, y + 5); g.addColorStop(0, 'rgba(90,170,184,0)'); g.addColorStop(1, S.mud >= 50 ? 'rgba(138,107,69,.7)' : 'rgba(90,170,184,.65)'); c.fillStyle = g; c.fillRect(x - 24, y - 12, 48, 18); c.restore(); const u = (T * .7 + x * .01) % 1; ring(c, x, y + 1, 17, .75); ring(c, x, y + 1, 18 + u * 20, .5 * (1 - u)); }
  else drawPerson(c, l, a);
}
const SHD = () => [lerp(.92, .42, ENV.day), lerp(-.32, -.5, ENV.day), lerp(.3, .2, ENV.day)];
function shadowOf(c, e, l, sit) {
  if (inWater(e.x, e.y)) return; const h = (sit ? 44 : 76) * l.s, w = 13 * l.w * (sit ? 1.5 : 1), q = SHD(); castShadow(c, e.x * M, e.y * MY, h, w, q[0], q[1], q[2]);
  const dx = (e.x - 5) * M, dy = (e.y - 9) * MY, d = hypot(dx, dy), R = has('fire') ? 330 : 210; if (d < R && d > 20 && ENV.day < .6) { const a = .3 * (1 - d / R) * (.85 + .15 * sin(T * 9)); c.save(); c.translate(e.x * M, e.y * MY); c.rotate(Math.atan2(dy, dx) - PI / 2); c.fillStyle = `rgba(56,24,34,${a})`; c.beginPath(); c.moveTo(-w * .7, 0); c.bezierCurveTo(-w, h * .5, -w * .9, h, 0, h); c.bezierCurveTo(w * .9, h, w, h * .5, w * .7, 0); c.fill(); c.restore(); }
}
/* ---------- pads: a leaf shaped stone that fills with light ---------- */
const treeShadow = () => spr('treesh', [-230, -20, 230, 330], c => { const r = rng(21), p = new Path2D(); p.addPath(poly([[-20, -4], [24, -4], [16, 190], [-12, 190]])); for (const [x, y, w, h] of [[-96, 206, 60, 38], [-30, 258, 70, 46], [60, 242, 66, 44], [112, 206, 58, 36], [10, 214, 78, 40], [-56, 226, 64, 38]]) { const pts = []; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, q = .84 + r() * .32; pts.push([x + cos(a) * w * q, y + sin(a) * h * q]); } p.addPath(blob(pts)); } soft(c, p, '#42222c', .5, 9); });

const PADP = path(p => { p.moveTo(-44, 4); p.bezierCurveTo(-40, -22, -14, -34, 12, -30); p.bezierCurveTo(30, -28, 44, -16, 47, -4); p.bezierCurveTo(38, 20, 10, 31, -14, 27); p.bezierCurveTo(-30, 25, -42, 16, -44, 4); p.closePath(); });
const padS = () => spr('pad', [-62, -46, 64, 48], c => { soft(c, PADP, '#3a1c26', .7, 6, 1, 6); c.save(); c.translate(0, 5); c.fillStyle = '#6E6266'; c.fill(PADP); c.restore(); clay(c, PADP, '#B9AAA0', { d: 8 }); c.save(); c.clip(PADP); stroke(c, line(-42, 4, 0, -2, 46, -4), '#7A6A68', 1.8, .55); for (const [x, d] of [[-22, 1], [-2, 1], [18, 1], [-14, -1], [6, -1], [26, -1]]) stroke(c, line(x, 1 - x * .06, x + 9, d * 9, x + 15, d * 19), '#7A6A68', 1.4, .4); c.restore(); });
function drawPad(c, d) {
  const k = backOut(d.age / .5), can = S.coins >= d.cost - d.paid, f = d.paid / d.cost, x = d.x * M, y = d.y * MY, u = .5 + .5 * sin(T * 4); c.save(); c.translate(x, y); c.scale(k, k * (d.on ? .95 : 1)); if (d.on) c.translate(0, 2);
  if (can) { glow(c, 0, 0, 92, P.coral, .34 + u * .26); c.save(); c.scale(1.1 + u * .05, 1.1 + u * .05); stroke(c, PADP, P.coral, 3.4, .55 + u * .45); c.restore(); }
  put(c, padS()); if (f > 0) { c.save(); c.clip(PADP); const h = 62 * f; c.fillStyle = d.paid >= d.cost ? '#FFF4E2' : P.coral; c.globalAlpha = .92; c.beginPath(); c.moveTo(-60, 40); c.lineTo(-60, 31 - h); for (let i = -60; i <= 60; i += 12) c.lineTo(i, 31 - h + sin(T * 7 + i * .1) * 2); c.lineTo(60, 40); c.fill(); c.globalAlpha = 1; c.restore(); stroke(c, PADP, '#FFE0C8', 2, .8); }
  c.save(); c.translate(1, 2 - (can ? abs(sin(T * 3.2)) * 3 : 0)); padIcon(c, d.id); c.restore(); c.restore();
}
function padIcon(c, id) {
  c.globalAlpha = 1; if (id === 'helper') { c.translate(-1, 11); c.scale(.92, .92); put(c, headSprite(STAFF.helper1, 0)); face(c, STAFF.helper1, 1, 1, {}); } else if (id === 'mat') { c.scale(.62, .62); put(c, matS(0)); } else if (id === 'runner') { c.translate(0, 11); c.scale(1.35, 1.35); put(c, basketSprite('full')); } else if (id === 'herbs') { c.translate(0, 9); c.scale(1.5, 1.5); put(c, bundleSprite()); }
  else if (id === 'train') { c.translate(-1, 11); c.scale(.92, .92); put(c, headSprite(STAFF.helper2, 0)); face(c, STAFF.helper2, 1, 1, {}); stroke(c, line(-16, 5, 0, 9, 16, 3), P.celadon, 5); } else if (id === 'fire') { c.translate(0, 14); flames(c, 0, 0, .7, T); } else if (id === 'drain') { c.scale(.5, .5); for (const [x, y] of [[-34, 6], [0, 12], [34, 4]]) pebble(c, x, y, 18, () => .3); c.fillStyle = '#5FB3C4'; c.beginPath(); c.moveTo(0, -46); c.bezierCurveTo(24, -14, 20, 4, 0, 4); c.bezierCurveTo(-20, 4, -24, -14, 0, -46); c.fill(); }
  else if (id === 'stall') { c.translate(0, 18); c.scale(.42, .42); put(c, stallS(0)); } else if (id === 'era') { c.translate(0, 13); c.scale(.3, .3); put(c, houseS(1, S.path === 'water' ? 'w' : 'h')); } else if (id === 'floor') { c.translate(0, 14); c.scale(.28, .28); put(c, houseS(0, S.path === 'water' ? 'w' : 'h')); }
}
/* ---------- coins ---------- */
const coinS = () => spr('coin', [-11, -11, 11, 12], c => { clay(c, oval(0, 1.4, 8.6, 8.2), '#7E3A20', { d: 2, g: 0 }); clay(c, oval(0, 0, 8.6, 8), '#D98A4E', { d: 3, g: 0, hi: 1 }); stroke(c, oval(0, 0, 5.6, 5.1), '#9A4B2C', 1.2, .75); stroke(c, path(p => { for (let i = 0; i < 22; i++) { const a = i * .42, r = i * .17; p[i ? 'lineTo' : 'moveTo'](cos(a) * r, sin(a) * r * .92); } }), '#8A3F24', 1.3, .85); });
function drops(c, d) { { const n = min(6, 2 + floor(d.v / 5)); for (let i = 0; i < n; i++) { const a = i * 2.4 + d.id, u = clamp(d.t / .5 - i * .06), r = 9 + (i % 3) * 6, x = d.x * M + cos(a) * r * u, y = d.y * MY + sin(a) * r * .55 * u, h = abs(sin(u * PI * 1.5)) * (1 - u) * 46 + sin(T * 4 + i) * 1.2; c.fillStyle = 'rgba(56,24,34,.25)'; c.beginPath(); c.ellipse(x, y + 5, 7, 3, 0, 0, TAU); c.fill(); c.save(); c.translate(x, y - h - 2); c.scale(cos((1 - u) * 9), 1); put(c, coinS()); c.restore(); if (sin(T * 3 + i * 2 + d.id) > .96) { c.fillStyle = '#FFF8E0'; c.beginPath(); c.arc(x - 3, y - 6, 2, 0, TAU); c.fill(); } } } }

/* ---------- the frame ---------- */
function pathProps(c, list, time, a, push) { if (a <= 0) return; for (const p of list) { if (p.no && has(p.no)) continue; const k = clamp((time - (p.b || 0)) / .65); if (k <= 0) continue; push(p.flat ? p.y * MY - 30 : p.y * MY, () => propDraw(c, p, k, a)); if (p.b && time - p.b < .05 + V.dt && a === 1) dust(p.x, p.y, 5, 60); } }
function propDraw(c, p, k, a) { c.save(); let q = a; if (p.roof && a === 1) { const e = S.p; if (e.y < 6.1 && e.y > 2.4) q *= .5; } c.globalAlpha *= q; c.translate(p.x * M, p.y * MY); const s = k < 1 ? backOut(k) : 1; c.scale(lerp(.7, 1, s), s); if (p.sw !== undefined) c.transform(1, 0, sin(T * 1.3 + p.sw * 1.7) * .05 * (p.sk || 1) + sin(T * 2.9 + p.sw) * .015, 1, 0, 0); p.d(c, T, k); c.restore(); }
function pools(c, a, time) {
  const o = { day: ENV.day, mud: V.mud, a };
  if (S.town && V.town > .6) { const q = a * clamp((time - .8) / 1); for (const g of CAN) water(c, rr(g[0], g[1], g[2], g[3], g[4]), T, { ...o, a: q, y0: (g[1] - g[3] / 2) * MY - 10, y1: (g[1] + g[3] / 2) * MY + (g[3] > 4 ? 0 : 30) }); for (const g of TP) { water(c, rr(g[0], g[1], g[2], g[3], g[4]), T, { ...o, a: q, y0: (g[1] - g[3] / 2) * MY, y1: (g[1] + g[3] / 2) * MY }); }
    for (let i = 0; i < 22; i++) { const u = (T * .11 + i / 22) % 1; stroke(c, line(9.6 * M + (i % 3) * 9, lerp(5, 18.6, u) * MY, 9.6 * M + (i % 3) * 9, lerp(5, 18.6, u) * MY + 16), '#EFFBFA', 1.6, .5 * q); } return; }
  const k = a < 1 ? 1 : clamp(time / 1.6), sp = streamB.p; c.save(); c.clip(DUNE); if (a === 1) { c.beginPath(); c.rect(-9 * M, -60, 30 * M, lerp(0, 8.5 * MY, ease(k)) + 60); c.clip(); }
  if (S.path === 'water' || a < 1) { water(c, sp, T, { ...o, mud: o.mud * .4, y0: -20, y1: 6 * MY }); water(c, FEED.p, T, { ...o, mud: o.mud * .4, y0: -20, y1: 6 * MY }); water(c, POOL, T, { ...o, y0: 1.9 * MY, y1: 5.1 * MY });
    c.save(); c.clip(POOL); c.fillStyle = `rgba(16,48,64,${.26})`; c.fillRect(0, 1.8 * MY, 10 * M, 20); glow(c, 6.1 * M, 2.7 * MY, 90, mix('#FFB878', '#FFFBE4', ENV.day), .4 * (1 - V.mud * .6)); c.restore();
    c.save(); c.setLineDash([16, 34]); c.lineDashOffset = -T * 46; stroke(c, midPath, '#F4FCFA', 2, .5); c.lineDashOffset = -T * 38 + 20; c.translate(6, 7); stroke(c, midPath, '#D9F2F2', 1.6, .4); c.translate(-13, -13); stroke(c, midPath, '#D9F2F2', 1.4, .35); c.restore();
    for (const [x, y, r] of [[2.35, 3, 11], [2.7, 4.4, 9], [7.7, 2.9, 10], [7.85, 4.1, 12], [7.4, 4.45, 8]]) lily(c, x * M, y * MY + sin(T + x) * 1.2, r, x > 7.8 || x < 2.4);
    if (S.answer && a === 1) { const q = clamp((V.ans - .2) / .8); soft2(c, DPOND, q); soft2(c, DUCKC.p, q); water(c, DUCKC.p, T, { ...o, a: q, mud: 0, y0: 4 * MY, y1: 6 * MY }); water(c, DPOND, T, { ...o, a: q, mud: 0, y0: 5.3 * MY, y1: 6.9 * MY }); const r = rng(4); for (let i = 0; i < 30; i++) { const an = i / 30 * TAU; c.globalAlpha = q; pebble(c, (10 + cos(an) * 1.13) * M, (6.1 + sin(an) * .78) * MY, 5 + r() * 4, r, '#A99A8C'); } c.globalAlpha = 1; } }
  c.restore();
}
function soft2(c, p, a) { c.save(); c.globalAlpha = .5 * a; stroke(c, p, '#5a3426', 12); c.restore(); }
function lily(c, x, y, r, fl) { c.fillStyle = 'rgba(16,48,64,.3)'; c.beginPath(); c.ellipse(x + 2, y + 3, r, r * .55, 0, 0, TAU); c.fill(); c.fillStyle = '#6E9A4A'; c.beginPath(); c.moveTo(x, y); c.ellipse(x, y, r, r * .55, 0, .5, TAU - .1); c.closePath(); c.fill(); c.fillStyle = 'rgba(220,236,150,.5)'; c.beginPath(); c.ellipse(x - r * .2, y - r * .12, r * .55, r * .25, 0, 0, TAU); c.fill(); if (fl) for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? '#FFE3EA' : '#F7B9C8'; c.beginPath(); c.ellipse(x + cos(i * 1.257) * 3.4, y - 4 + sin(i * 1.257) * 2, 3, 2.2, i, 0, TAU); c.fill(); } }
function ducks(push, dt) {
  const on = S.path === 'water' && (S.trouble || S.answer); for (const d of DUCKS) {
    if (!on) { d.x = -1.2 - d.i * .7; d.y = 4.4 + d.i * .2; continue; } const w = T * .35 + d.i * 2.1; let tx, ty; if (S.town) { const u = (T * .025 + d.i * .09) % 1; tx = 9.78; ty = 7 + u * 9 + d.i * .1; if (abs(ty - d.y) > 4 || abs(tx - d.x) > .4) { d.x = tx; d.y = ty; } } else if (S.answer) { tx = 10 + cos(w) * .62; ty = 6.15 + sin(w) * .36; } else { tx = 5 + cos(w) * 2.5; ty = 3.65 + sin(w * 1.3) * .75; }
    const dx = tx - d.x, dy = ty - d.y, q = hypot(dx, dy), v = min(q, 1.7 * dt); if (q > .001) { d.x += dx / q * v; d.y += dy / q * v; if (abs(dx) > .03) d.f = dx > 0 ? 1 : -1; }
    push(d.y * MY, c => { c.save(); c.translate(d.x * M, d.y * MY + sin(T * 3 + d.i) * 1.4); ring(c, 0, 3, 17, .6); c.scale(d.f * 1.1, 1.1); c.rotate(sin(T * 2.4 + d.i) * .06); put(c, duckS()); c.restore(); });
  }
}
function render(dt) {
  V.dt = dt; const c = ctx, k = Z * DPR; camera(dt); const day = ENV.day; c.setTransform(DPR, 0, 0, DPR, 0, 0); const hz = (-14 - CAM.y) * Z + H / 2;
  c.fillStyle = '#B98A5E'; c.fillRect(0, 0, W, H);
  if (hz > -60) { sky(c, W, hz, CAM.x * Z, T, day); const hw = HW * Z, ox = W / 2 - hw / 2 - (CAM.x - 5 * M) * Z * .45; c.save(); c.translate(ox, hz - 12 * Z); c.scale(Z, Z); if (day < 1) put(c, hills(0)); if (day > 0) { c.globalAlpha = day; put(c, hills(1)); } c.globalAlpha = 1; c.restore(); }
  c.save(); c.translate(W / 2, H / 2); c.scale(Z, Z); c.translate(-CAM.x + (V.shake ? sin(T * 60) * V.shake : 0), -CAM.y);
  /* the light of the other place, on the hills */
  if (V.other > 0 && S.path) { const w = S.path === 'water', x = (w ? 8.9 : .75) * M, y = -58, a = clamp(V.other / 2); if (S.town) { c.save(); c.globalAlpha = clamp((V.town - 2) / 1.5); c.translate(x, y + 8); c.scale(.92, .92); put(c, farTown(w ? 'h' : 'w')); smoke(c, 10, -24, T, '#FFFFFF', .3, 40); c.restore(); } glow(c, x, y - 4, 44 + sin(T * 3) * 4, w ? '#A6E04E' : '#5FD0F0', a * lerp(.95, .4, day)); glow(c, x, y - 2, 12, '#FFF8D8', a * lerp(1, 0, day)); if (!S.town) { flames(c, x, y + 4, .16, T); } }
  /* ground, with the ring of change running over it */
  const gd = g => c.drawImage(bakeGround(g), GX, GY, GW, GH); if (V.rev < 1 && V.prev) { gd(V.prev); const R = max(0, V.rev) * 15.5 * M; c.save(); c.beginPath(); c.ellipse(V.ro[0] * M, V.ro[1] * MY, R, R * .92, 0, 0, TAU); c.clip(); gd(V.ground); c.restore(); } else gd(V.ground);
  if (S.path === 'water') pools(c, 1, S.town ? V.town : V.path); 
  const E = [], push = (y, f) => E.push([y, f]);
  /* ghost of what could be */
  if (S.phase === 'choice' && S.holdOn) { const a = .16 + .5 * ease(S.holdT / 3); if (S.holdOn === 'water') { const s2 = S.path; pools(c, a * .8, 9); S.path = s2; } pathProps(c, PR[S.holdOn], 9, a, push); }
  /* floor level: mats, shadows, pad */
  const mk = S.path === 'water' ? 1 - clamp(V.path / .5) : 1; if (mk > 0) { for (const m of S.path === 'water' ? HPLACES.map((q, i) => ({ x: q[0], y: q[1], herbs: 0 })) : S.mats) { c.save(); c.translate(m.x * M, m.y * MY); const b = m.i === 1 ? backOut((V.own.mat ?? 9) / .5) : 1; c.scale(b * mk, b); put(c, matS(S.path === 'herb' ? 1 : 0)); c.restore(); } if (!has('mat') && !S.path) { c.save(); c.translate(7 * M, 7 * MY); c.setLineDash([7, 7]); stroke(c, rrect(-50, -29, 100, 58, 6), '#FFF4E2', 2, .5); c.restore(); } }
  if (S.path === 'water' && !S.town && V.path > 1.4) for (const [x, y, r] of [[4.2, 5.55, 13], [4.85, 5.85, 14], [5.5, 5.55, 13], [5, 6.45, 12], [4.6, 7, 11]]) pebble(c, x * M, y * MY, r * clamp((V.path - 1.4) * 3), () => .3, '#B4A698');
  if (S.path && S.trouble && S.job && !S.answer) spot(c);
  if (V.hum > 0) { const u = 1 - V.hum; for (let i = 0; i < 3; i++) ring(c, 8.6 * M, 13 * MY, 30 + (u * 3 - i * .4) * 40, clamp(V.hum) * .8, '#8CCDB8'); }
  if (S.pad) drawPad(c, S.pad);
  if (S.phase === 'choice' && S.travT > 3.8) for (const h of S.trav) { const u = (T * .8 + (h.k === 'herb' ? .5 : 0)) % 1, col = h.k === 'water' ? '#A9E3EC' : '#CBE38A'; ring(c, h.x * M, h.y * MY, 26 + u * 40, 1 - u, col); ring(c, h.x * M, h.y * MY, 34, .8, col); glow(c, h.x * M, h.y * MY - 20, 70, col, .3); }
  /* cast shadows */
  for (const p of PR.base) if (p.sh && (!S.town || p.y < 3)) { const q = SHD(); c.save(); c.globalAlpha = q[2] * 1.5; c.translate(p.x * M, p.y * MY); c.transform(p.sh[1] / 210, 0, q[1] * 1.1, q[0] * p.sh[1] / 210, 0, 0); put(c, treeShadow()); c.restore(); }
  if (!S.town) { castShadow(c, 8.6 * M, 13 * MY, 46, 34, .9, -.3, .25 * (1 - day * .4)); if (V.rackK > .05 && S.path !== 'water') castShadow(c, 8.2 * M, 10.5 * MY, 90, 46, .55, -.32, .2); }
  const me = S.p, st = [], Q = S.queue, hid = max(0, Q.length - 8);
  for (const q of S.people) { if (q.st === 'q' && Q.indexOf(q) >= 8) continue; st.push([q, LOOKS[q.look], q.st === 'settle' || q.st === 'treat' || q.st === 'block']); } for (const h of S.helpers) st.push([h, wear(h.look), h.busy]); if (S.runner) st.push([S.runner, wear('runner'), 0]); st.push([me, wear('me'), 0]); for (const h of S.trav || []) st.push([h, STAFF[h.k + 'T'], 0]); if (S.guide && S.path) st.push([S.guide, wear(S.path + 'T'), 0]); const crowd = S.crowd.filter(q => q.wait <= 0).slice(0, max(0, 24 - st.length)); for (const q of crowd) st.push([q, LOOKS[q.look], 0]);
  for (const q of st) shadowOf(c, ...q);
  drawnPeople = st.length;
  if (!S.town) for (const q of S.mats) if (S.path !== 'water') push(q.y * MY + 12, () => { c.save(); c.translate(q.x * M + (q.x < 5 ? -1 : 1) * 64, q.y * MY + 14); put(c, bowlS()); for (let i = 0; i < min(6, q.herbs); i++) { c.save(); c.translate(-9 + (i % 3) * 9, -3 - floor(i / 3) * 5); c.scale(.72, .72); put(c, bundleSprite()); c.restore(); } c.restore(); });
  /* standing things */
  for (const g of grasses()) if (!S.town || g.x > -1.9 && g.x < 11.9 || g.x < -5.4 || g.x > 15.4) push(g.y * MY, () => { const gk = S.path && V.path * 5 > g.n || S.town ? 1 : 0; sway(c, grassS(g.i, gk), g.x * M, g.y * MY, sin(T * 1.2 + g.p + g.x * .5) * .1 + sin(T * 3.1 + g.p) * .02, g.s * (gk ? 1.1 : 1)); });
  if (S.town) { const o = clamp(1 - V.town / 1.2); if (o > 0) pathProps(c, PR[S.path], 9, o, push); pathProps(c, PR[S.path[0] + 'town'], V.town, 1, push); for (const p of PR.base) if (p.x < -1 && p.y < 6 || p.x > 11.9 && p.y < 3) push(p.y * MY, () => propDraw(c, p, 1, 1)); }
  else { for (const p of PR.base) push(p.y * MY, () => propDraw(c, p, 1, 1)); pathProps(c, PR.camp, 9, S.path ? 1 - clamp(V.path / .6) : 1, push); if (S.path) { pathProps(c, PR[S.path], V.path, 1, push); if (S.answer) pathProps(c, PR[S.path === 'water' ? 'drain' : 'stall'], V.ans, 1, push); } }
  push(13 * MY, () => { c.save(); c.translate(8.6 * M, 13 * MY); put(c, oldStone()); if (V.hum > 0) glow(c, 0, -22, 60, '#8CCDB8', V.hum); c.restore(); });
  V.rackK = S.path === 'water' || S.answer && S.path === 'herb' ? clamp(1 - (S.path === 'water' ? V.path : V.ans) / .4) : 1; if (S.town && S.path === 'herb') pathProps(c, PR.stall, 9, 1, push); else if (V.rackK > 0 && !S.town) push(10.5 * MY, () => { c.save(); c.translate(8.2 * M, 10.5 * MY); c.scale(1, V.rackK); rack(c, T, has('herbs') ? 1 : 0); c.restore(); });
  push(9 * MY, () => { c.save(); c.translate(5 * M, 9 * MY); const big = has('fire') ? 2 : 1; if (S.town) c.scale(1.08, 1.08); put(c, hearth(big)); put(c, logs()); const gr = has('fire') ? lerp(.85, 1.55, backOut((V.own.fire ?? 9) / .9)) : .85 + min(.2, S.served * .01); flames(c, 0, -2, (S.town ? 1.15 : gr) * (1 + V.warp * .7), T); if (S.ember === 1) emberAt(c, 0, -92 * min(1, S.travT) + sin(T * 2) * 4, 1); c.restore(); });
  /* people */
  Q.forEach((q, i) => { if (i >= 8) return; const idle = !q.moving; push(q.y * MY, () => man(c, LOOKS[q.look], q, { eye: idle ? sin(T * .5 + q.t0) * .5 : 0, f: idle && i > 0 && sin(T * .23 + q.t0) > .3 ? -1 : q.f, ...(q.shopper ? { hold: bag(q) } : {}) })); });
  for (const m of S.mats) { const w = m.who; if (w) { const lie = w.st !== 'go', soak = lie && S.path === 'water'; push(w.y * MY + (lie ? 1 : 0), () => man(c, LOOKS[w.look], w, { pose: soak ? 'soak' : w.st === 'block' ? 'idle' : lie ? 'sit' : 'walk', closed: soak && m.k > .5, ...(w.shopper ? { hold: bag(w) } : {}) })); if (w.st === 'treat' && m.working && S.path !== 'water') push(w.y * MY + 2, () => { glow(c, w.x * M + w.f * 12, w.y * MY - 26, 30 + sin(T * 5) * 4, '#D9F0B0', .5); }); } if (m.next) push(m.next.y * MY, () => man(c, LOOKS[m.next.look], m.next, m.next.shopper ? { hold: bag(m.next) } : {})); }
  for (const q of S.people) if (q.st === 'out') push(q.y * MY, () => man(c, LOOKS[q.look], q, { pose: 'walk', ...(q.shopper ? { hold: bag(q) } : {}) })); for (const [i, q] of S.shops.entries()) push(q.y * MY, () => man(c, LOOKS[q.look], q, { hold: bag(q) }));
  for (const q of crowd) push(q.y * MY, () => man(c, LOOKS[q.look], q, { pose: q.moving ? 'walk' : (sin(T * .9 + q.id * 1.7) > .55 || V.town < 8 && sin(T * 2 + q.id) > -.2) ? 'cheer' : 'idle' }));
  for (const h of S.helpers) push(h.y * MY + 1.5, () => man(c, wear(h.look), h, { pose: h.moving ? 'walk' : S.path === 'water' ? 'pour' : h.busy ? 'kneel' : 'idle', jugc: '#4E8FA6' }));
  if (S.runner) { const r = S.runner; push(r.y * MY, () => man(c, wear('runner'), r, {})); } for (const h of S.trav || []) push(h.y * MY, () => man(c, STAFF[h.k + 'T'], h, { pose: h.moving && !h.leaving ? 'walk' : h.leaving && S.t - S.chosenAt < 1.3 ? 'wave' : h.moving ? 'walk' : S.holdOn === h.k ? 'cheer' : 'idle' })); if (S.guide && S.path) push(S.guide.y * MY, () => man(c, wear(S.path + 'T'), S.guide, {}));
  push(me.y * MY + .5, () => { const a = me.act && !me.moving; let f = me.f; if (a && me.actAt) f = me.actAt.x > me.x ? 1 : -1; man(c, wear('me'), { ...me, f }, { pose: me.moving ? 'walk' : a ? (S.path === 'water' ? 'pour' : 'kneel') : S.phase === 'turn' && S.trT > 4 ? 'cheer' : 'idle', mood: a ? .8 : 1, hold: S.ember === 2 ? (q, x, y) => emberAt(q, x + 8, y - 2, .8) : me.herbs ? armful(me.herbs) : null, jugc: '#D98E68', sq: V.sq ? V.sq * sin(T * 24) : 0 }); });
  ducks((y, f) => push(y, () => f(c)), dt); drops2(push, c);
  E.sort((a, b) => a[0] - b[0]); for (const e of E) e[1]();
  if (S.helpers.length && S.path === 'water') for (const h of S.helpers) if (!h.moving) { const x = h.x * M + h.f * 27, y = h.y * MY - 40; for (let i = 0; i < 5; i++) { const u = (T * 1.7 + i / 5) % 1; c.fillStyle = rgba('#CFEFF2', .9 - u * .5); c.beginPath(); c.arc(x + h.f * u * 7, y + u * u * 42, 2.2, 0, TAU); c.fill(); } }
  ambient(dt); 
  /* light of the hour */
  c.restore(); light(c, hz, day); c.save(); c.translate(W / 2, H / 2); c.scale(Z, Z); c.translate(-CAM.x, -CAM.y); drawFx(dt);
  if (S.phase === 'turn') turnFx(c); c.restore(); frontGrass(c, day); labels(c, hid); fly(c, dt);
  if (S.phase === 'title') { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(60,28,54,.25)'); g.addColorStop(.3, 'rgba(60,28,54,0)'); g.addColorStop(.75, 'rgba(60,28,54,0)'); g.addColorStop(1, 'rgba(60,28,54,.5)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
}
let drawnPeople = 0;
const bag = q => (c, x, y) => { c.save(); c.translate(x + 2, y + 8); c.scale(.8, .8); put(c, basketSprite(q.full ? 'full' : 'empty')); c.restore(); };
function drops2(push, c) { for (const d of S.drops) push(d.y * MY + 14, () => drops(c, d)); }
function emberAt(c, x, y, s) { glow(c, x, y, 50 * s, '#FF7A4A', .5); glow(c, x, y, 20 * s, '#FFE2A0', .9); c.fillStyle = '#FFF6DC'; c.beginPath(); c.arc(x, y, 6.5 * s + sin(T * 7) * .8, 0, TAU); c.fill(); for (let i = 0; i < 4; i++) { const a = T * 2.2 + i * 1.57; c.fillStyle = '#FFB26A'; c.beginPath(); c.arc(x + cos(a) * 15 * s, y + sin(a) * 9 * s, 2.2 * s, 0, TAU); c.fill(); } }
function spot(c) { const w = S.path === 'water'; if (w && S.mud < 50 && !S.mudJob) return; const x = (w ? 5 : 2.15) * M, y = (w ? 5.6 : 9.6) * MY, u = .5 + .5 * sin(T * 5); c.save(); c.translate(x, y); c.fillStyle = rgba(P.linen, .3 + u * .2); c.beginPath(); c.ellipse(0, 0, 40, 24, 0, 0, TAU); c.fill(); c.strokeStyle = P.linen; c.lineWidth = 3; c.beginPath(); c.ellipse(0, 0, 40 + u * 3, 24 + u * 2, 0, 0, TAU); c.stroke(); if (S.job.k > 0) { c.strokeStyle = P.coral; c.lineWidth = 6; c.beginPath(); c.ellipse(0, 0, 40, 24, 0, -PI / 2, -PI / 2 + TAU * min(1, S.job.k)); c.stroke(); } c.restore(); }
const LM = mkCanvas(8, 8);
function light(c, hz, day) {
  /* warm haze where the land meets the sky */
  const g0 = c.createLinearGradient(0, hz - 30, 0, hz + 230 * Z); const hc = mix('#FFB878', '#FFF6DE', day); g0.addColorStop(0, rgba(hc, 0)); g0.addColorStop(.14, rgba(hc, lerp(.44, .3, day))); g0.addColorStop(1, rgba(hc, 0)); c.fillStyle = g0; c.fillRect(0, hz - 30, W, 260 * Z);
  const x = sx(5), y = sy(8.7), big = has('fire') ? 1.4 : 1, R = (430 + sin(T * 8) * 6 + sin(T * 13) * 4) * big * Z;
  if (day < 1) { /* light map at a quarter of the size: bright by the fire, violet far away, fading into the haze at the horizon */
    const k = .25, w = Math.ceil(W * k), h = Math.ceil(H * k); if (LM.width !== w || LM.height !== h) { LM.width = w; LM.height = h; } const l = LM.getContext('2d'); l.setTransform(k, 0, 0, k, 0, 0); const g = l.createRadialGradient(x, y, 20 * Z, x, y, R * 1.3), q = a => mix(a, '#FFFFFF', day);
    g.addColorStop(0, q('#FFF4E0')); g.addColorStop(.3, q('#FBE0C8')); g.addColorStop(.66, q('#DDB4B0')); g.addColorStop(1, q('#A98FBC')); l.fillStyle = g; l.fillRect(0, 0, W + 4, H + 4); const f = l.createLinearGradient(0, hz - 34, 0, hz + 250 * Z); f.addColorStop(0, '#FFFFFF'); f.addColorStop(.12, 'rgba(255,255,255,.95)'); f.addColorStop(1, 'rgba(255,255,255,0)'); l.fillStyle = f; l.fillRect(0, 0, W + 4, H + 4);
    c.globalCompositeOperation = 'multiply'; c.drawImage(LM, 0, 0, w / k, h / k); c.globalCompositeOperation = 'source-over'; }
  glow(c, x, y, R * .6, '#FF9A48', lerp(big > 1 ? .24 : .32, .06, day) * (1 + V.warp)); glow(c, x, y - 26 * Z, 74 * big * Z, '#FF9E48', .26 * (1 - day * .6)); if (day > .5) { const g = c.createLinearGradient(W, 0, 0, H * .9); g.addColorStop(0, `rgba(255,246,214,${.3 * day})`); g.addColorStop(.5, 'rgba(255,246,214,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  const v = c.createLinearGradient(0, H * .5, 0, H); v.addColorStop(0, 'rgba(52,22,48,0)'); v.addColorStop(1, `rgba(52,22,48,${lerp(.42, .12, day)})`); c.fillStyle = v; c.fillRect(0, H * .5, W, H * .5);
}
function turnFx(c) { const t = S.trT, x = 5 * M, y = 9 * MY; for (let i = 0; i < 3; i++) { const u = (t - 1 - i * .22) / 2.6; if (u <= 0 || u >= 1) continue; const R = u * 15.5 * M; c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = rgba(['#FFE7A8', '#FF9A62', '#8CCDB8'][i], (1 - u) * .9); c.lineWidth = (26 - i * 7) * (1 - u) + 2; c.beginPath(); c.ellipse(x, y, R, R * .92, 0, 0, TAU); c.stroke(); c.restore(); } const f = clamp(1 - abs(t - 1.1) / .7); if (f > 0) glow(c, x, y - 30, 700 * f, '#FFE0A0', f); if (t > 1 && t < 4 && Math.random() < .5) { const u = (t - 1) / 2.6, a = Math.random() * TAU; burst(5 + cos(a) * u * 15.5, 9 + sin(a) * u * 14, 3, { k: 'star', col: ['#FFF0B0', '#FF8F70', '#8CCDB8'], v: 60, r: 6, l: .9, up: 40 }); } }
/* out of focus grass close to the eye: gives depth */
const blurG = d => spr('blurG' + d, [-130, -150, 130, 20], c => { c.filter = 'blur(' + 3 * BS + 'px)'; const r = rng(3); for (let i = 0; i < 26; i++) { const x = (r() - .5) * 170, h = 60 + r() * 80, a = (r() - .5) * 1.1; stroke(c, line(x, 20, x + sin(a) * h * .3, -h * .5, x + sin(a) * h, -h), d ? ['#5E7F3E', '#7F9E4A', '#46663A'][i % 3] : ['#6B4636', '#8A5F3E', '#4E3038'][i % 3], 7); } c.filter = 'none'; });
function frontGrass(c, day) { if (S.town && V.town > 1) return; const o = (CAM.x - 5 * M) * Z * 1.35, by = H + 34 + (GY + GH - CAM.y - H / 2 / Z) * Z * .35; c.save(); c.globalAlpha = .9; for (const [x, s, i] of [[-6, 1, 0], [W + 8, 1.1, 1], [W * .5 - 420, 1, 2], [W * .5 + 420, 1, 3]]) { c.save(); c.translate(x - o * .6, by); c.transform(s * (i % 2 ? -1 : 1), 0, sin(T * .8 + i) * .05, s, 0, 0); put(c, blurG(day > .5 ? 1 : 0)); c.restore(); } c.restore(); }
