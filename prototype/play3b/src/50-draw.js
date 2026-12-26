/* ===== putting the picture together: ground, building, equipment, people, coins, pads, effects =====
   Everything big is drawn by 30 to 32. Here it is sorted, cut to what is on screen, and moved by the camera. */
const cv = document.getElementById('cv'), ctx = cv.getContext('2d', { alpha: false });
let W = 390, H = 844, DPR = 1, Z = 1, BZ = 1, UZ = 1, ZS = 1, T = 0, CAP = 2.25, LOW = 0;
let VX = FIRE[0] * M, VY = FIRE[1] * MY;                  // the middle of the picture, world px
const CAM = { x: VX, y: VY, free: false, fling: null };  // where the player has put the camera
const CINE = { k: 0, on: 0, hold: 0, z: .3, x: VX, y: VY };   // the camera steps back to show the whole place, and returns
const V = { sw: {}, rt: {}, nw: {}, bed: [], bedSw: null, house: null, crew: {}, pile: {}, coin: 0, shake: 0, sq: 0, cheer: 0, dt: 0, stage: 0, neckT: 0 };
const FX = [], TX = [], FLY = [];
const ZST = [1, .97, .91, .85, .79, .73, .67, .61];      // the picture widens a little with each building
const HOUSES = n => STAGES[n].houses.filter(h => !h.buy || !S || has(h.buy));
const tileS = n => clamp(Math.round(BZ * ZST[n] * min(CAP, window.devicePixelRatio || 1) * 1.05 * 20) / 20, .6, [1.4, 1.4, 1.4, 1.3, 1.2, 1.15, 1.1, 1.05][n]);
function resize() {
  const r = cv.getBoundingClientRect(), w = max(200, r.width), h = max(200, r.height), d = min(CAP, window.devicePixelRatio || 1); if (w === W && h === H && d === DPR && cv.width === Math.round(w * d)) return;
  /* turning the phone may push the picture aside; turning it back finds the same spot again */ if (w !== W || h !== H) { if (!CAM.kept) CAM.kept = [CAM.x, CAM.y]; if (CAM.free) [CAM.x, CAM.y] = CAM.kept; }
  W = w; H = h; DPR = d; cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); BZ = clamp(min(W / (9.1 * M), H / 905), .5, 1.35); const want = WANT; setZoom(want); WANT = want;
  const s = clamp(BZ * min(2.25, window.devicePixelRatio || 1) * 1.1, 1.2, 2.2); if (abs(s - SCALE) > .25) { SCALE = s; sprSlim(0, '-'); SPR.clear(); stampClear(); }
  if (S) newSharp();
}
/* the big pictures are as sharp as the screen needs at this stage, not more: that saves a lot of memory */
function newSharp() { let ch = 0; for (let n = 0; n < 8; n++) { const s = tileS(n), o = STAGE_S[n]; if (s === o) continue; ch = 1; STAGE_S[n] = s; if (o) { Build.release(n, min(o, 1.5)); Ground.release(n, min(o, 1.1)); } } if (ch) { PREP.done = -1; PREP.gen = null; } }
const fitOf = n => { const i = Build.info(n), hs = HOUSES(n), x0 = min(n ? i.x0 : 24, ...hs.map(h => h.x - h.w / 2)) - 1.4, x1 = max(n ? i.x1 : 36, ...hs.map(h => h.x + h.w / 2)) + 1.4, y0 = i.top - 1.2, y1 = (n ? i.y1 : 28) + 4.4, t = MARG.t, z = min(W / ((x1 - x0) * M), (H - t - 20) / ((y1 - y0) * MY), BZ * ZST[n] * .92); return { z, x: (x0 + x1) / 2 * M, y: (y0 + y1) / 2 * MY - t / 2 / z }; };
const zoomMin = () => max(W / (74 * M), fitOf(S ? S.stage : 0).z * .85) / (BZ * ZS);
let WANT = 1;                                            // the zoom the player chose; turning the phone may limit it for a while
function setZoom(v) { UZ = clamp(v, min(1, zoomMin()), 2.2); WANT = UZ; aim(); }
const sx = x => (x * M - VX) * Z + W / 2, sy = y => (y * MY - VY) * Z + H / 2;   // metres -> screen px
const unproject = (x, y) => [((x - W / 2) / Z + VX) / M, ((y - H / 2) / Z + VY) / MY];
/* the nearest camera spot that shows only the world */
function keepIn(cx, cy, z = Z) {
  const b = Ground.box, hw = W / 2 / z, hh = H / 2 / z, L = b[0] * M + 4, R = b[2] * M - 4, U = min(-240, Build.info(S ? S.stage : 0).top * MY - 200), D = b[3] * MY - 6;
  return [R - L > hw * 2 ? clamp(cx, L + hw, R - hw) : (L + R) / 2, D - U > hh * 2 ? clamp(cy, U + hh, D - hh) : D - hh];
}
/* from where the player put the camera, and the step back for a new building, to what is shown */
function aim() {
  const z = BZ * ZS * UZ, e = ease(clamp(CINE.k)); if (e <= 0) { Z = z; VX = CAM.x; VY = CAM.y; return; }
  Z = Math.exp(lerp(Math.log(z), Math.log(CINE.z), e)); const q = z === CINE.z ? e : clamp((1 / Z - 1 / z) / (1 / CINE.z - 1 / z)); [VX, VY] = keepIn(lerp(CAM.x, CINE.x, q), lerp(CAM.y, CINE.y, q));
}
/* the camera follows until the first swipe. After that it stays where it was put, until the bubble is tapped */
function camera(dt) {
  const p = S.p, want = ZST[S.stage]; ZS = abs(ZS - want) < .002 ? want : lerp(ZS, want, min(1, dt * 1.6)); const z = BZ * ZS * UZ;
  if (S.scene > 0) CINE.on = 1; else if (CINE.on) { CINE.hold -= dt; if (CINE.hold <= 0) CINE.on = 0; } /* first the old place fills the picture, then the camera has to back away to get the new one in */ if (CINE.on) { let f = fitOf(S.stage); if (S.scene > 0) { const a = fitOf(S.sceneFrom), q = ease(clamp((1 - S.scene / RULE.scene - .24) / .5)); f = { z: Math.exp(lerp(Math.log(max(a.z, f.z)), Math.log(f.z), q)), x: lerp(a.x, f.x, q), y: lerp(a.y, f.y, q) }; } CINE.z = f.z; CINE.x = f.x; CINE.y = f.y; } CINE.k = clamp(CINE.k + (CINE.on ? dt / .75 : -dt / 1.1));
  if (!CAM.free) { const tx = (p.x + p.vx * .12) * M, ty = (p.y + p.vy * .12) * MY - min(62, H * .07) / z, k = min(1, dt * (CAM.home > 0 ? 4 : 6)); if (CAM.snap || CINE.k >= 1) { CAM.x = tx; CAM.y = ty; CAM.snap = 0; } CAM.x = lerp(CAM.x, tx, k); CAM.y = lerp(CAM.y, ty, k); if (CAM.home > 0) CAM.home -= dt; }
  if (CAM.fling) { const f = CAM.fling, k = Math.exp(-dt * f.k); CAM.x += f.vx * dt; CAM.y += f.vy * dt; f.vx *= k; f.vy *= k; if (hypot(f.vx, f.vy) * Z < 18) CAM.fling = null; }
  const [x, y] = keepIn(CAM.x, CAM.y, z); if (CAM.fling && (x !== CAM.x || y !== CAM.y)) { CAM.bump = T; if (x !== CAM.x) CAM.fling.vx = 0; if (y !== CAM.y) CAM.fling.vy = 0; } CAM.x = x; CAM.y = y; aim();
}
const seen = (x, y, r) => abs(x * M - VX) < W / 2 / Z + r && y * MY - VY < H / 2 / Z + r * 1.4 && y * MY - VY > -H / 2 / Z - 40, onScreen = (x, y) => seen(x, y, 120);
/* ---------- particles ---------- */
const fx = o => { if (FX.length < 260) FX.push({ t: 0, vx: 0, vy: 0, g: 0, l: 1, r: 3, a: 1, ...o }); };
const rnd = (a = 1, b = 0) => b + Math.random() * (a - b);
function burst(x, y, n, o) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = rnd(1, .3); fx({ x: x * M, y: y * MY, vx: cos(a) * v * (o.v || 90), vy: sin(a) * v * (o.v || 90) * .6 - (o.up || 0), ...o, l: (o.l || 1) * rnd(1.2, .7), r: (o.r || 3) * rnd(1.3, .6), col: Array.isArray(o.col) ? o.col[i % o.col.length] : o.col }); } }
const dust = (x, y, n = 8, v = 60) => burst(x, y, n, { k: 'dust', v, l: .8, r: 9, col: '#F3E2C4', a: .5 });
const say = (x, y, s, o = {}) => { TX.push({ x, y, s, t: 0, l: o.l || 1.3, c: o.c || P.ink, bg: o.bg, sz: o.sz || 14 }); if (TX.length > 9) TX.shift(); };
function drawFx(dt) {
  for (const p of FX) {
    p.t += dt; const u = p.t / p.l; if (u >= 1) { p.dead = 1; continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; if (p.k === 'dust' || p.k === 'steam') { p.vx *= 1 - dt * 2.4; p.vy *= 1 - dt * 2.4; } const a = p.a * (1 - u), c = ctx;
    if (p.k === 'dust') { puff(c, p.x, p.y, p.r * (.8 + u * 1.5), p.col, a * 1.4); }
    else if (p.k === 'steam') { puff(c, p.x + sin(p.t * 3 + p.r) * 4, p.y, p.r * (.9 + u * 1.5), p.col, p.a * 1.3 * sin(u * PI)); }
    else if (p.k === 'spark') { const f = .6 + .4 * sin(p.t * 22 + p.r * 9); c.fillStyle = rgba(p.col, a * f); c.beginPath(); c.arc(p.x + sin(p.t * 4 + p.r * 7) * 5, p.y, p.r * (1 - u * .5), 0, TAU); c.fill(); if (p.r > 1.7) glow(c, p.x + sin(p.t * 4 + p.r * 7) * 5, p.y, p.r * 6, p.col, a * .5); }
    else if (p.k === 'star') { c.save(); c.translate(p.x, p.y); c.rotate(p.t * 2 + p.r); c.fillStyle = rgba(p.col, min(1, a * 1.6)); const r = p.r * (1 - u * .4); c.beginPath(); for (let i = 0; i < 8; i++) { const q = i % 2 ? r * .36 : r; c.lineTo(cos(i * PI / 4) * q, sin(i * PI / 4) * q); } c.fill(); c.restore(); }
    else if (p.k === 'drop') { c.fillStyle = rgba(p.col, min(1, a * 1.5)); c.beginPath(); c.arc(p.x, p.y, p.r, 0, TAU); c.fill(); }
    else if (p.k === 'ring') ringE(c, p.x, p.y, p.r + u * p.R, a, p.col);
    else if (p.k === 'leaf') { c.save(); c.translate(p.x + sin(p.t * 2.4 + p.r) * 12, p.y); c.rotate(sin(p.t * 3 + p.r) * 1.1); c.scale(1, .5 + .5 * abs(sin(p.t * 2.5))); c.fillStyle = rgba(p.col, min(1, a * 2)); c.beginPath(); c.ellipse(0, 0, p.r, p.r * .48, 0, 0, TAU); c.fill(); c.restore(); }
    else if (p.k === 'fly') { const f = max(0, sin(p.t * 2.2 + p.r * 5)); glow(c, p.x + sin(p.t * .9 + p.r * 9) * 26, p.y + cos(p.t * .7 + p.r * 4) * 14, 9, '#F6F08A', f * sin(u * PI)); }
  }
  for (let i = FX.length; i--;) if (FX[i].dead) FX.splice(i, 1);
}
/* numbers that jump up where the money is */
const pop = (x, y, s, o = {}) => { TX.push({ x, y, s, t: 0, l: o.l || 1.1, c: o.c || '#9A4B2C', sz: o.sz || 19, big: 1 }); if (TX.length > 12) TX.shift(); };
function ambient(dt) {
  if (RM) dt *= .3; if (S.stage < 5 && onScreen(...FIRE) && Math.random() < dt * 6) fx({ k: 'spark', x: FIRE[0] * M + rnd(16, -16), y: (FIRE[1] + .2) * MY - 34 - S.stage * 8, vx: rnd(16, -16), vy: -rnd(100, 50), l: rnd(1.6, .8), r: rnd(2.2, .9), col: Math.random() > .4 ? '#FFC45E' : '#FF8A3A' });
  if (Math.random() < dt * .7) fx({ k: 'leaf', x: VX + rnd(W, -W) / 2 / Z, y: VY - H * .3 / Z + rnd(30, -30), vx: rnd(22, 6), vy: 20, l: 7, r: rnd(5, 3.4), col: ['#C9A24E', '#A8B25A', '#8FBF56'][floor(rnd(3))], a: 1 });
}
/* ---------- people. Near ones are drawn live; when they are small or many, from little ready-made pictures ---------- */
const STAMP = new Map(), LOOP = { work: 6, stir: 3.4, kneel: 5, cheer: 9, wave: 9 }, noHold = () => { }; let stampS = 1;
const stampClear = () => { for (const s of STAMP.values()) drop(s); STAMP.clear(); };
function man(c, l, e, o = {}) {                          // e in metres
  const x = e.x * M, y = e.y * MY, pose = o.pose || (e.moving ? 'walk' : 'idle'), sit = pose === 'sit', lift = o.lift || 0;
  c.fillStyle = 'rgba(66,34,44,.26)'; if (!o.noSh) { const h = (sit ? 34 : 58) * l.s, w = 12 * l.w * (sit ? 1.4 : 1); c.beginPath(); c.ellipse(x, y, w, w * .44, 0, 0, TAU); c.fill(); if (!LOW) { c.save(); c.globalAlpha *= .55; c.transform(1, 0, -.26, .34, x, y); c.beginPath(); c.moveTo(-w * .8, 0); c.bezierCurveTo(-w, h * .5, -w * .7, h, 0, h); c.bezierCurveTo(w * .7, h, w, h * .5, w * .8, 0); c.fill(); c.restore(); } }
  if (o.live || !stampS) { drawPerson(c, l, { x, y: y - lift, f: e.f, back: e.back, ph: e.ph, t: T, mood: e.mood ?? 1, need: NEEDPOSE[e.need], ...o, pose }); return; }
  const mood = (e.mood ?? 1) > .86 ? 1 : (e.mood ?? 1) > .5 ? .7 : .2, w = LOOP[pose], fr = pose === 'walk' ? floor(((e.ph / TAU) % 1 + 1) % 1 * 8) : w ? floor((T * w / TAU + (e.id || 0) * .37) % 1 * 6) : 0, blink = !w && pose !== 'walk' && (T * .3 + (e.id || 0) * .41) % 1 > .965 || o.closed ? 1 : 0, need = mood < .5 ? NEEDPOSE[e.need] || '' : '', k = lookKey(l) + pose + fr + (e.back ? 'b' : '') + mood + blink + need + (o.hold ? 'h' : '');
  let s = STAMP.get(k); if (s) s.u = NOW; else { const q = stampS; s = mkCanvas(104 * q, 132 * q); const g = s.getContext('2d'); g.scale(q, q); g.translate(52, 114); drawPerson(g, l, { x: 0, y: 0, f: 1, back: e.back, ph: (fr + .5) / 8 * TAU, t: w ? fr / 6 * TAU / w : 1.1, mood, need, pose, closed: blink, hold: o.hold ? noHold : null }); s.u = NOW; STAMP.set(k, s); }
  c.save(); c.translate(x, y - lift); if (pose === 'idle' || sit) c.scale(1, 1 + sin(T * 2.1 + (e.id || 0)) * .008); if (e.f < 0) c.scale(-1, 1); c.drawImage(s, -52, -114, 104, 132); if (o.hold && !e.back) { c.scale(l.s, l.s); o.hold(c, 4, -37); } c.restore();
}
const NEEDPOSE = { belly: 'belly', fever: 'tired', wound: 'arm', deep: 'belly', bone: 'arm', tooth: 'tooth', eye: 'tired', birth: 'belly', mind: 'tired', scan: 'arm' };
/* ---------- the hired people who stay: nurses go from bed to bed, the others stand at their station. They come in through the gate ---------- */
const newMan = (who, i, snap, at) => ({ who, i, id: i * 7 + who.length, x: snap ? at[0] : 30 + rnd(1.5, -1.5), y: snap ? at[1] : 42.4, ...(!snap && bornAt(who) || {}), v: 5 + S.stage * .5, f: 1, back: 0, ph: 0, moving: 0, t: 0, mood: 1, come: snap ? 0 : 1 });
function crewStep(dt, snap) {
  const s = ST_(), C = V.crew, use = (id, who, i, at, pose, face) => {
    let a = C[id]; if (!a) a = C[id] = newMan(who, i, snap, at); a.t += dt; a.pose = 'idle';
    if (S.scene > 0) { if (a.sx === undefined) { a.sx = a.x; a.sy = a.y; const n = Object.keys(C).indexOf(id); a.tx = 30 + (n % 2 ? 1 : -1) * (2.6 + (n >> 1) * .85); a.ty = min(42.8, s.door[1] + 2.6 + (n % 3) * .55); } const k = clamp((RULE.scene - S.scene) / 1); a.x = lerp(a.sx, a.tx, ease(k)); a.y = lerp(a.sy, a.ty, ease(k)); a.moving = k < 1 ? 1 : 0; a.ph += k < 1 ? dt * 14 : 0; a.back = k < 1 ? 0 : 1; a.f = a.tx > a.sx ? 1 : -1; if (k >= 1 && S.scene < 1) a.pose = 'cheer'; return a; }
    delete a.sx; a.v = 4.4 + S.stage * .45; if (go(a, at[0], at[1], dt)) { a.moving = 0; a.back = 0; a.come = 0; a.pose = pose; if (face) a.f = face; } return a; };
  const n = hired('carer'), D = S.dept.ward, B = D ? D.pl : []; for (let i = 0; i < n; i++) {
    const a0 = C['c' + i]; let m = a0 && a0.m; if (!m || !B.includes(m) || !m.who || a0.t > 2.4 && !(m.working && m.p < .92)) { const L = B.filter((q, j) => floor(j * n / B.length) === i % B.length || n > B.length && j === i % B.length), f = L.filter(q => q.who && q.who.st === 'treat').sort((a, b) => a.p - b.p); m = f[0] || (m && B.includes(m) ? m : L[0]) || B[i % B.length]; if (a0) { a0.t = 0; a0.m = m; } }
    if (!m) { use('c' + i, 'carer', i, [s.drop.ward[0] + i, s.drop.ward[1] + .8], 'idle'); continue; } let d = m.i % 2 ? 1 : -1; if (S.stage < 7 && blocked(m.x + d * 1.3, m.y + .3)) d = -d; const a = use('c' + i, 'carer', i, [m.x + d * 1.12, m.y + .32], m.working ? S.stage ? 'work' : 'kneel' : 'idle', -d); a.m = m; }
  for (const k in DOES) { const who = DOES[k]; if (!hired(who) || !s.staff[k] || k !== 'wash' && !isOpen(k)) continue; const at = s.staff[k], d = S.dept[k], b = k === 'wash' ? S.wash.busy : d && d.busy, m = d && d.pl.find(m => m.working), x = m ? m.x : at[0] + 1; use(k, who, 0, at, b ? 'work' : 'idle', x > at[0] ? 1 : -1); if (k === 'rescue') use('rescue2', who, 0, [at[0] + 1.1, at[1] - .1], b ? 'work' : 'idle', -1); }
}
/* ---------- coins: piles you can sweep up, and money in the air ---------- */
function coinPile(c, p) {
  const u = p.v / max(1, payOf('ward')), n = clamp(Math.round(2.2 * u ** .62), 2, 30), a = V.pile[p.id] || (V.pile[p.id] = { t: 0, v: 0 }); if (a.v !== p.v) { a.v = p.v; a.t = .3; } a.t = max(0, a.t - V.dt); const x = p.x * M, y = p.y * MY, h = 1 + a.t * .5 * sin(a.t * 30); c.save(); c.translate(x, y); if (n > 8) glow(c, 0, -6, 46, '#FFD36A', .28 + .08 * sin(T * 4)); c.scale(1 / h, h);
  const m = Math.ceil(n / 6), P_ = [[0, 0], [-19, 4], [19, 5], [-10, -9], [11, -8]], L = []; for (let i = 0; i < m; i++) L.push([...P_[i], i < m - 1 ? 6 : (n - 1) % 6 + 1]); L.sort((q, r) => q[1] - r[1]); for (const q of L) put(c, stackS(q[2]), q[0], q[1]); if (sin(T * 3 + p.id) > .9) Build.star(c, 4, -10, 7); c.restore();
}
/* ---------- pads: a stone that fills with light. The next building has a large one of planks ---------- */
function drawPad(c, d) {
  const k = backOut(d.age / .5), left = d.cost - d.paid, can = !d.wait && S.coins >= left, f = d.paid / d.cost, x = d.x * M, y = d.y * MY, u = .5 + .5 * sin(T * 4), big = d.big, PA = big ? BIGP : PADP, hh = big ? 54 : 31; c.save(); c.translate(x, y); c.scale(k * (d.on ? .95 : 1), k * (d.on ? .95 : 1)); if (d.on) c.translate(0, 2); const fix = !d.wait && fixes(d);
  if (can) { glow(c, 0, 0, big ? 170 : 92, P.coral, .34 + u * .26); c.save(); c.scale(1.08 + u * .05, 1.08 + u * .05); stroke(c, PA, P.coral, big ? 5 : 3.4, .55 + u * .45); c.restore(); }
  if (fix && !can) { c.save(); c.scale(1.08, 1.08); stroke(c, PA, '#D6303C', big ? 6 : 4.4, .6 + u * .4); c.restore(); }
  put(c, big ? bigS() : padS()); if (f > 0) { c.save(); c.clip(PA); const h = hh * 2 * f; c.fillStyle = P.coral; c.globalAlpha *= .92; c.beginPath(); c.moveTo(-90, 60); c.lineTo(-90, hh - h); for (let i = -90; i <= 90; i += 12) c.lineTo(i, hh - h + sin(T * 7 + i * .1) * 2); c.lineTo(90, 60); c.fill(); c.restore(); stroke(c, PA, '#FFE0C8', 2, .8); }
  c.save(); c.translate(1, 2 - (can ? abs(sin(T * 3.2)) * 3 : 0)); if (big && d.wait) c.globalAlpha *= .62; padIcon(c, BUY[d.id]); c.restore(); c.restore();
}
const THUMB = {}, thumbSharp = n => { const i = Build.info(n); return 300 / max((i.x1 - i.x0 + 2.4) * M, (i.y1 - i.top + 1.4) * MY * 1.25) * 1.4; };
/* a small picture of a whole building, made from its own drawing */
function thumb(n) {
  if (THUMB[n]) return THUMB[n]; const i = Build.info(n), w = (i.x1 - i.x0 + 2.4) * M, h = (i.y1 - i.top + 1.4) * MY, k = 300 / max(w, h * 1.25), old = TILE_S, r = mkCanvas(w * k, h * k), c = r.getContext('2d'), sc = thumbSharp(n); TILE_S = sc; c.scale(k, k); c.translate(-(i.x0 - 1.2) * M, -i.top * MY); const s0 = S; Build.back(c, n, 1, { live: 0 }); Build.front(c, n, 1); Build.release(n, sc); TILE_S = old; return THUMB[n] = { cv: r, w: w * k, h: h * k };
}
function padIcon(c, b) {
  const who = l => { c.translate(-1, 12); c.scale(.95, .95); put(c, headSprite(l, 0)); face(c, l, 1, 1, {}); }, eq = (id, g, k, dy = 16) => { c.translate(0, dy); c.scale(k, k); drawEquip(c, id, g, T, 0); };
  if (b.kind === 'hire') who(wear(b.what, hired(b.what))); else if (b.kind === 'build') { const q = thumb(b.what), k = min(128 / q.w, 108 / q.h); c.drawImage(q.cv, -q.w * k / 2, 44 - q.h * k, q.w * k, q.h * k); }
  else if (b.kind === 'gear') { const g = gen(b.what) + 1, w = Equip.size(b.what, g)[0]; b.what === 'light' ? eq('light', g, .34, g > 0 ? 18 : 12) : b.what === 'garden' ? eq('garden', g, .27, 8) : b.what === 'rescue' ? eq('rescue', g, .28, 14) : eq(b.what, g, min(.42, 62 / w), b.what === 'ward' ? 10 : 18); }
  else if (b.kind === 'beds') eq('ward', gen('ward'), .5, 8); else if (b.kind === 'tubes') eq('tubes', 0, .34, 20); else if (b.kind === 'hands') handsIcon(c, S.c.hands + 1); else if (b.kind === 'house') { c.scale(1.7, 1.7); needIcon(c, b.what === 'eyes' ? 'eye' : 'mind'); }
}
function handsIcon(c, n) { if (n < 2) { c.translate(0, 13); put(c, basketSprite('full', 1.5)); } else if (n < 3) { stroke(c, line(-26, -10, 0, -15, 26, -10), '#8B5E3C', 4); c.translate(-19, 14); put(c, basketSprite('full')); c.translate(38, 0); put(c, basketSprite('full')); } else { c.translate(0, 20); c.scale(.55, .55); cartS(c, 0); } }
/* a two-wheeled hand cart. Newer from the infirmary on */
function cartS(c, a) { const n = S.stage > 4 ? S.stage > 6 ? 2 : 1 : 0; put(c, spr('hcart' + n, [-44, -44, 44, 10], q => { const C = ['#A9784E', '#C3D0CF', '#FFFFFF'][n], D = ['#6B432E', '#5E7A7E', '#5FA8A0'][n]; soft(q, oval(0, 3, 32, 6), '#42222c', .45, 5); stroke(q, line(-28, -14, -40, -36), D, 4); clay(q, rrect(-30, -24, 60, 16, 4), C, { d: 4, g: n ? 0 : .5 }); clay(q, rrect(-32, -28, 64, 6, 3), D, { d: 2, g: 0 }); for (const x of [-16, 16]) { stroke(q, oval(x, -5, 8, 8), '#4A3228', 4); stroke(q, oval(x, -5, 8, 8), lit(D, .3), 1.5); } })); }
/* how things are carried: arms, basket, pole, cart. The load is as tall as it is large */
const cartLoad = (g, n) => c => { cartS(c, 0); if (g) { c.translate(0, -26); const s = goodS(g), w = g === 'linen' || g === 'kit' ? 2 : 3; for (let i = 0; i < min(15, n); i++) { const r = floor(i / w); put(c, s, (i % w - (w - 1) / 2) * (w < 3 ? 27 : 17) + r % 2 * 3, -r * 10); } } };
function carryPole(c, x, y, g, n) { c.save(); c.translate(x, y); stroke(c, line(-38, -46, 0, -53, 38, -46), '#8B5E3C', 4); for (const s of [-1, 1]) { stroke(c, line(s * 35, -46, s * 31, -24), '#D9C08E', 1.6); stroke(c, line(s * 35, -46, s * 43, -24), '#D9C08E', 1.6); c.save(); c.translate(s * 37, -14); if (g) pile(c, g, min(6, Math.ceil(n / 2)), 2, .62); c.translate(0, 4); put(c, basketSprite('empty', .95)); c.restore(); } c.restore(); }
/* the bigger basket: held in front, with a heap over the rim */
const basketful = (g, n) => (c, x, y) => { c.save(); c.translate(x, y + 10); c.save(); c.translate(0, -15); pile(c, g, n, 3, .9); c.restore(); put(c, basketSprite('empty', 1.55)); c.restore(); };
function carrier(c, l, e, good, n, o = {}) {
  const h = S.c.hands, x = e.x * M, y = e.y * MY; if (!good || h < 2) return man(c, l, e, { ...o, hold: good ? h ? basketful(good, n) : armful(good, n) : null });
  if (h === 2) { if (e.back) carryPole(c, x, y, good, n); man(c, l, e, o); if (!e.back) carryPole(c, x, y, good, n); return; }
  const cart = () => { c.save(); c.translate(x + (e.back ? 0 : e.f * 44), y + (e.back ? -16 : 3)); c.scale(e.f < 0 ? -1 : 1, 1); cartLoad(good, n)(c); c.restore(); }; if (e.back) cart(); man(c, l, e, { ...o, hold: e.back ? null : noHold }); if (!e.back) cart();
}
/* ---------- the switch stones ---------- */
function drawSwitch(c, r, at) { const on = S.sw && S.sw.r === r, a = V.rt[r] ?? 9; c.save(); c.translate(at[0] * M, at[1] * MY + (on ? 2 : 0)); if (S.fresh[r]) glow(c, 0, 0, 84, '#9FE6CC', .35 + .2 * sin(T * 4)); const q = 1 + .12 * Math.exp(-a * 5) * sin(a * 24); c.scale(q, q); put(c, switchS()); if (on && !S.sw.done) { c.strokeStyle = '#FFF4E2'; c.lineWidth = 4; c.beginPath(); c.ellipse(0, 0, 33, 22, 0, -PI / 2, -PI / 2 + TAU * clamp(S.sw.t / RULE.swWait)); c.stroke(); } c.translate(0, -1); if (a < .3) c.scale(cos(a / .3 * PI) ** 2, 1); optIcon(c, r, S.route[r]); c.restore(); }
const at_ = (c, x, y, f) => { c.save(); c.translate(x * M, y * MY); f(c); c.restore(); };
const stoolS = a => spr('stool' + a, [-24, -18, 24, 8], c => { soft(c, oval(0, 2, 18, 5), '#42222c', .45, 4); if (a < 1) clay(c, rrect(-19, -5, 38, 10, 5), '#C98A5E', { d: 4 }); else { const k = a > 3 ? '#C3D0CF' : '#7A4F36'; for (const x of [-13, 13]) { c.fillStyle = k; c.fillRect(x - 2, -8, 4, 12); } clay(c, rrect(-18, -12, 36, 8, 4), a > 3 ? '#7FC4BA' : '#B98652', { d: 3, g: 0 }); } });
/* the floor of a treatment room: woven, tiled, then with a ring of light. Another one for every generation */
const rugS = (k, g) => { const a = (2.0 + g * .16) * M, b = (.98 + g * .05) * MY, col = Build.ACC[k] || '#C98A5E'; return spr('rug' + k + g, [-a - 14, -b - 12, a + 14, b + 16], c => {
  const p = rrect(-a, -b, a * 2, b * 2, g < 3 ? 12 : 22); soft(c, p, '#3a1c26', .4, 6, 0, 4); c.fillStyle = g === 1 ? lit(col, .3) : g === 2 ? lit(col, .08) : g === 3 ? '#F2EADA' : '#E9F6F3'; c.fill(p); c.save(); c.clip(p);
  if (g < 3) { c.fillStyle = g === 1 ? 'rgba(255,248,232,.5)' : 'rgba(255,240,206,.6)'; for (let x = -a + 26; x < a - 10; x += 44) for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x, s * b * .8); c.lineTo(x + 9, s * b * .62); c.lineTo(x + 18, s * b * .8); c.lineTo(x + 9, s * b * .98); c.fill(); } }
  else { c.fillStyle = rgba(col, g === 3 ? .34 : .22); const t = 26; for (let y = -b, j = 0; y < b; y += t * .8, j++) for (let x = -a + (j % 2) * t; x < a; x += t * 2) c.fillRect(x, y, t, t * .8); } c.restore();
  stroke(c, rrect(-a + 6, -b + 5, a * 2 - 12, b * 2 - 10, g < 3 ? 8 : 17), g === 1 ? col : g === 2 ? '#FFE9BE' : col, g < 3 ? 3 : 5, .9); if (g === 2) stroke(c, p, lit(col, -.25), 3); if (g > 3) stroke(c, rrect(-a + 12, -b + 10, a * 2 - 24, b * 2 - 20, 13), '#FFFFFF', 2.5, .95);
  if (g < 3) for (const s of [-1, 1]) for (let y = -b + 8; y < b - 4; y += 10) stroke(c, line(s * a, y, s * (a + 8), y + 1), lit(col, .4), 2.4); }); };
/* right after a new building: a bright line where the old one stood. That was all it was */
function drawGhost(c, dt) { V.ghost -= dt; const s = STAGES[S.stage - 1]; if (!s || !s.w) return; const a = clamp(V.ghost / .7) * (.75 + .25 * sin(T * 6)), x = (30 - s.w / 2) * M, y = (22 - s.d / 2) * MY, w = s.w * M, h = s.d * MY; c.save(); const k = max(1, 1 / Z); c.setLineDash([18 * k, 10 * k]); c.lineDashOffset = -T * 20 * k; c.lineWidth = 8 * k; c.strokeStyle = `rgba(90,38,40,${.45 * a})`; c.strokeRect(x, y + 2 * k, w, h); c.lineWidth = 5 * k; c.strokeStyle = `rgba(255,214,110,${a})`; c.strokeRect(x, y, w, h); c.restore(); }
/* rooms are dim until the lamps are bought. Then it is bright for good */
const dimNow = () => S.stage === 1 && gen('light') < 0 || S.stage === 3 && gen('light') < 1 || S.stage === 5 && gen('light') < 2 ? 1 : 0;
function drawDim(c) { const a = V.dim || 0; if (a < .01 || S.scene > 0) return; const s = ST_(), y0 = (22 - s.d / 2) * MY - Build.ST[S.stage].H, y1 = (22 + s.d / 2) * MY - 20, x0 = (30 - s.w / 2) * M, x1 = (30 + s.w / 2) * M, r = (s.w * .5 + 1.5) * M, g = c.createRadialGradient(30 * M, 21.6 * MY, 1.7 * M, 30 * M, 21.6 * MY, r); g.addColorStop(0, 'rgba(38,20,56,0)'); g.addColorStop(.45, `rgba(38,20,56,${.34 * a})`); g.addColorStop(1, `rgba(30,16,52,${.62 * a})`); c.fillStyle = g; c.fillRect(x0, y0, x1 - x0, y1 - y0); }
/* ---------- what stands on the floor ---------- */
const swapNow = k => { const w = V.sw[k]; return w && w.t < .6 ? w : null; };
function equipment(push, view) {
  const s = ST_(), c = ctx; for (const k in s.spots) {
    if (k === 'heart' || k === 'ward' || k === 'light' || V.house && V.house.id === k) continue; const [x, y] = s.spots[k], id = k === 'rescue' ? 'stretcher' : k === 'vehicle' ? 'rescue' : k, src = k === 'vehicle' ? 'rescue' : k; if (src in CARE && !isOpen(src) || !seen(x, y, 190)) continue; const g = k === 'tubes' ? (S.c.tubes ? 0 : -1) : gen(src), w = k === 'rescue' ? null : swapNow(src); if (g < 0 && !w) continue; if (k === 'bench' && g > 0) { for (const i of [-1, 1]) push(y + .05, () => at_(c, x + i * 1.2, y, () => { const q = w ? backOut(clamp(w.t / .5)) : 1; c.scale(q, q); drawEquip(c, id, g, T, .5); })); continue; }
    const d = S.dept[src], b = k === 'medicine' ? S.brew.on : k === 'wash' ? S.wash.busy : d ? d.busy : .5; const room = s.slots[k] && k in CARE, z = room ? 1.12 + .06 * max(0, g) : k === 'wash' || k === 'store' ? 1.08 + .05 * max(0, g) : k === 'medicine' ? 1.1 : 1; if (room && g > 0) push(y - 1.2, () => at_(c, x, y + .62, () => { const q = w ? backOut(clamp((w.t - .1) / .4)) : 1; c.scale(q, q); put(c, rugS(k, k === 'scan' ? g + 2 : g)); })); push(y + (k === 'vehicle' ? .3 : .05), () => at_(c, x, y, () => (c.scale(z, z), w) ? Equip.swap(c, id, w.from, w.to, w.t / .6, T) : drawEquip(c, id, g, T, b)));
    if (s.slots[k]) for (let i = 0; i < placesOf(k); i++) { const q = s.slots[k][i]; if (q) push(q[1] - .02, () => at_(c, q[0], q[1], () => put(c, stoolS(AGE[S.stage])))); }
  }
  for (let i = 0; i < S.c.beds; i++) { const [x, y] = s.beds[i]; if (!seen(x, y, 90)) continue; const w = V.bedSw && V.bedSw.t - i * .05 < .6 ? V.bedSw : null, m = S.dept.ward && S.dept.ward.pl[i], a = V.bed[i] ?? 9; push(y + .05, () => at_(c, x, y, () => { if (a < .5) { const b = backOut(a / .5); c.scale(b, b); } w ? Equip.swap(c, 'ward', w.from, w.to, clamp((w.t - i * .05) / .6), T) : drawEquip(c, 'ward', gen('ward'), T + i * .3, m && m.who ? 1 : 0); })); }
  if (gen('bench') >= 0 && s.spots.bench) { const [x, y] = s.spots.bench; if (onScreen(x, y)) for (const i of gen('bench') ? [-1, 0, 1, 2] : [0, 1]) push(y + .1, () => man(c, patient(5 + i * 3), { x: x - .5 + i * (gen('bench') ? 1.2 : 1), y: y - .08, f: i > 0 ? -1 : 1, id: 90 + i, mood: .7 }, { pose: 'sit', lift: 16, noSh: 1 })); }
  /* the heart, and goods that lie ready: what you see is what there is */
  if (seen(30, 22, 330)) push(22.3, () => Build.heart(c, S.stage, T, S.brew.on ? 1 : .35));
  const tr = (at, L) => { const n = L.filter(q => here(q[0], q[1]) >= 1 || q[2]); if (!n.length || !onScreen(at[0], at[1])) return; push(at[1] - .32, () => at_(c, at[0], at[1] - .32, () => { put(c, trayS(S.stage)); n.forEach(([k, g], i) => { c.save(); c.translate((i - (n.length - 1) / 2) * 38, 0); const h = here(k, g); if (h >= 1) pile(c, g, clamp(Math.ceil(h / roomFor(g) * 7), 1, 10), n.length > 1 ? 2 : 3, n.length > 1 ? .8 : .95); c.restore(); }); })); };
  for (const k in s.drop) { if (k in CARE && !isOpen(k)) continue; tr(s.drop[k], k === 'garden' ? [[k, 'herb', 1]] : k === 'heart' ? [[k, 'herb', 1], [k, 'med', 1]] : k === 'wash' ? [[k, 'linen', 1], [k, 'kit', isOpen('surgery') ? 1 : 0]] : Object.keys(CARE[k].use).map(g => [k, g, 1]).concat(CARE[k].extra && S.stage >= 3 ? [[k, 'linen', 0]] : [])); }
}
/* where the next building will stand: pegs and a rope */
function nextPlot(c) { const d = S.pads.find(q => q.big); if (!d || d.wait || S.scene > 0) return; const s = STAGES[S.stage + 1]; if (!s) return; const x0 = (30 - s.w / 2) * M, y0 = (22 - s.d / 2) * MY, w = s.w * M, h = s.d * MY; c.save(); c.setLineDash([26, 18]); c.lineDashOffset = -T * 20; c.lineWidth = 7; c.strokeStyle = 'rgba(58,28,38,.3)'; c.strokeRect(x0, y0 + 4, w, h); c.lineWidth = 5; c.strokeStyle = '#FFF4E2'; c.strokeRect(x0, y0, w, h); c.restore(); for (const x of [x0, x0 + w]) for (const y of [y0, y0 + h]) { PR.woodPole(c, x, y + 6, x, y - 34, 9); c.fillStyle = P.coral; c.beginPath(); c.moveTo(x + 3, y - 34); c.lineTo(x + 26, y - 26 + sin(T * 4 + x) * 2); c.lineTo(x + 3, y - 16); c.fill(); } }
/* once a second: the pictures that nobody has looked at for a while go, so that a phone does not run out of room. Those made ready for the next building stay */
const ROOM = { spr: 70, stamp: 45, big: 120 };
function tidyPictures() { sprSlim(ROOM.spr, 'b3w' + (S.stage + 1) + '_'); slim([...STAMP].map(([k, s]) => ({ u: s.u, cv: s, kill: () => STAMP.delete(k) })), ROOM.stamp, 1.5); if (S.scene <= 0) slim([...Build.pics(S.stage), ...Ground.pics(S.stage)], ROOM.big, 8); }
/* ---------- the frame ---------- */
let drawnPeople = 0; const ITEMS = {}; let REVEAL = 1, PREV = -1;
const itemsOf = (n, hs) => { const k = n + hs.map(h => h.id).join(); return ITEMS[k] || (ITEMS[k] = Build.items(n, hs)); };
function sky_(c, n) { const hz = (Ground.box[1] * MY - VY) * Z + H / 2; if (hz > -60) Ground.sky(c, W, hz + 20 * Z, 0, T, n); }
const toWorld = c => { c.save(); c.translate(W / 2, H / 2); c.scale(Z, Z); c.translate(-VX + (V.shake ? sin(T * 60) * V.shake : 0), -VY + (V.shake ? cos(T * 47) * V.shake * .6 : 0)); };
const viewBox = () => [VX - W / 2 / Z, VY - H / 2 / Z, VX + W / 2 / Z, VY + H / 2 / Z];
function render(dt) {
  V.dt = dt; const c = ctx; camera(dt); c.setTransform(DPR, 0, 0, DPR, 0, 0); c.fillStyle = '#8FB05A'; c.fillRect(0, 0, W, H); const n = S.stage, sc = S.scene > 0, p = sc ? clamp(1 - S.scene / RULE.scene) : 1, from = S.sceneFrom, view = viewBox(), hs = HOUSES(n); sky_(c, sc && p < .3 ? from : n); toWorld(c); if (view[1] < 0) Ground.hills(c, sc && p < .3 ? from : n);
  /* the old ground gives way in a ring that runs out from the fire */
  if (sc) { const r = clamp((p - .2) / .45); if (r < 1) Ground.draw(c, from, T, view); if (r > 0) { c.save(); if (r < 1) { c.beginPath(); c.ellipse(30 * M, 22 * MY, r * 44 * M, r * 38 * MY, 0, 0, TAU); c.clip(); } Ground.draw(c, n, T, view); c.restore(); if (r < 1) for (let i = 0; i < 44; i++) { const q = i / 44 * TAU + r * 2, X = 30 * M + cos(q) * r * 44 * M, Y = 22 * MY + sin(q) * r * 38 * MY; if (X > view[0] - 90 && X < view[2] + 90 && Y > view[1] - 90 && Y < view[3] + 90) puff(c, X, Y, 46 + r * 260 + i % 3 * 16, '#E9D6B0', .75 * (1 - r)); } } } else { Ground.draw(c, n, T, view); nextPlot(c); }
  const E = [], push = (y, f) => E.push([y, f]), O = { view, light: gen('light'), heli: n > 6 && gen('rescue') > 1 ? 1 : 0 }, inV = q => q.x0 === undefined || q.x1 * M + 70 > view[0] && q.x0 * M - 70 < view[2];
  const gn = sc && p < .4 ? from : n, plot = S.pads.find(d => d.big); for (const q of Ground.props(gn, sc ? HOUSES(gn) : hs)) if (seen(q.x, q.y, 120) && !(plot && abs(q.x - plot.x) < 1.9 && q.y > plot.y - 1.1 && q.y < plot.y + 1.9)) push(q.y, () => q.draw(c, T)); for (const q of Ground.movers(gn, T)) if (seen(q.x, q.y, 160)) push(q.y, () => q.draw(c, T));
  if (sc) push(22, () => buildScene(c, from, n, p, T, { houses: HOUSES(from), newHouses: hs, view, light: O.light, heli: O.heli }));
  else {
    for (const q of itemsOf(n, V.house ? hs.filter(h => h.id !== V.house.id) : hs)) if (inV(q) && (q.y * MY > view[1] - 40 || q.x1 - q.x0 > 5) /* wide things carry the whole floor: their line lies far above what you see of them */ && (q.y * MY - 130 < view[3] || q.x1 - q.x0 > 5)) push(q.y, () => q.draw(c, T, O));
    if (V.house) { const h = hs.find(h => h.id === V.house.id); if (h) push(h.y + h.d / 2, () => houseScene(c, h, n, clamp(V.house.t / 2.4), T)); }
    for (const r in ROUTES) if (routeOpen(r) && ST_().sw[r]) push(ST_().sw[r][1] - .55, () => drawSwitch(c, r, ST_().sw[r])); if (!S.hint) for (const d of S.pads) if (seen(d.x, d.y, 110)) push(d.y - (d.big ? 1.05 : .62), () => drawPad(c, d)); neckMark(c, push); equipment(push, view);
    for (const q of S.piles) if (q.v > 0 && seen(q.x, q.y, 40)) push(q.y + .1, () => coinPile(c, q));
  }
  /* people */
  const L = S.people.filter(q => seen(q.x, q.y, 50)), st = Object.values(V.crew).filter(q => seen(q.x, q.y, 50)), wk = S.workers.filter(q => seen(q.x, q.y, 60)), me = S.p; drawnPeople = L.length + st.length + wk.length + 1; const near = Z * DPR, q_ = min(SCALE, Math.ceil(near * 4) / 4); if (drawnPeople > 14 || near < 1.2 || LOW) { if (stampS !== q_) { stampClear(); stampS = q_; } } else stampS = 0;
  for (const q of L) { const sit = q.st === 'sit' || q.st === 'treat', w = q.k === 'ward', l = patient(q.look); push(q.y + (sit ? .22 : 0), () => sit ? man(c, l, { ...q, x: q.x + (w ? .1 : 0), y: q.y + (w ? .16 : .04) }, { pose: 'sit', lift: w ? S.stage ? 13 : 0 : AGE[n] ? 11 : 4, closed: q.st === 'treat' && w && q.mood > .4, noSh: 1 }) : man(c, l, q, { pose: q.moving ? 'walk' : sc && S.scene < 1.1 ? 'cheer' : 'idle' })); }
  for (const a of st) if (!(a.who === 'musician' && !a.moving && gen('mind') === 0 && !sc)) push(a.y + .02, () => man(c, wear(a.who, a.i), a, { pose: a.moving ? 'walk' : V.cheer > 0 ? 'cheer' : a.pose }));
  for (const w of wk) push(w.y + .01, () => carrier(c, wear(w.role === 'gather' ? 'gatherer' : w.role === 'carry' ? 'porter' : 'keeper', w.i), w, w.good, w.n, { pose: w.moving ? 'walk' : sc && S.scene < 1.1 || V.cheer > 0 ? 'cheer' : w.st === 'load' ? 'work' : 'idle' }));
  push(me.y + .015, () => { const a = !me.moving && me.act; let f = me.f; if (a) f = me.actX > me.x ? 1 : -1; if (!sc && !V.quiet) { ringE(c, me.x * M, me.y * MY, 21 + sin(T * 4), .8, P.coral, 3, .5); } const e = { ...me, f, back: a === 'stir' ? 0 : me.back }; carrier(c, wear('me'), e, a ? null : me.good, me.n, { live: 1, pose: me.moving ? 'walk' : V.cheer > 0 || sc && S.scene < 1.1 ? 'cheer' : a === 'stir' ? 'stir' : a ? S.stage ? 'work' : 'kneel' : 'idle', mood: 1, sq: V.sq ? V.sq * sin(T * 24) : 0 }); });
  E.sort((a, b) => a[0] - b[0]); for (const e of E) e[1](); V.dim = lerp(V.dim || 0, sc ? 0 : dimNow(), min(1, dt * (sc ? 9 : 2.6))); drawDim(c); if (!sc && V.ghost > 0) drawGhost(c, dt); if (!sc) ambient(dt); drawFx(dt); c.restore();
  const v = c.createLinearGradient(0, H * .75, 0, H); v.addColorStop(0, 'rgba(52,22,48,0)'); v.addColorStop(1, 'rgba(52,22,48,.16)'); c.fillStyle = v; c.fillRect(0, H * .75, W, H * .25); if (sc && p > .84) { const a = sin((p - .84) / .16 * PI) * .16; c.fillStyle = `rgba(255,236,190,${a})`; c.fillRect(0, 0, W, H); }
  labels(c); fly(c, dt);
}
/* ---------- red: what holds everything up ---------- */
const NECKW = { staff: 'Needs a helper', carry: 'Carry ', goods: 'More ', room: 'Too few places' };
function neckAt(n = S.neck) { const s = ST_(); if (!n) return null; if (n.k === 'heart') return s.spots.heart; if (n.k === 'ward' && n.why !== 'carry' && n.why !== 'goods') return s.beds[min(1, S.c.beds - 1)]; return n.why === 'carry' || n.k === 'ward' ? s.drop[n.k] : s.spots[n.k] || s.drop[n.k]; }
const neckText = () => { const n = S.neck, g = n.g && GOODS[n.g] ? GOODS[n.g].n.toLowerCase() : ''; return n.why === 'carry' ? 'Bring ' + g : n.why === 'goods' ? 'More ' + g : n.why === 'staff' ? 'Needs hands' : 'Too slow'; };
function neckMark(c, push) { const a = S.neck && S.stage + S.served > 3 && neckAt(); if (!a || !seen(a[0], a[1], 200)) return; const u = (T * .9) % 1, r = S.neck.k === 'heart' ? 62 + S.stage * 22 : S.neck.k === 'garden' ? 100 : 66; push(a[1] - .1, () => { c.save(); c.translate(a[0] * M, a[1] * MY + 4); c.fillStyle = `rgba(214,48,60,${.16 + .08 * sin(T * 5)})`; c.beginPath(); c.ellipse(0, 0, r, r * .55, 0, 0, TAU); c.fill(); ringE(c, 0, 0, r, .85, '#D6303C', 4, .55); ringE(c, 0, 0, r * (1 + u * .35), .7 * (1 - u), '#D6303C', 3, .55); c.restore(); }); }
