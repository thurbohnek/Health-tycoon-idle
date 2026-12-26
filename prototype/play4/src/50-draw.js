/* ===== putting the picture together: ground, building, equipment, people, coins, pads, effects =====
   Everything big is drawn by 30 to 32. Here it is sorted, cut to what is on screen, and moved by the camera. */
const cv = document.getElementById('cv'), cv2 = document.getElementById('cv2');
/* the pen: WebGL when the phone has it. Without it the same ready-made pictures on a plain canvas that lies on top (?test=1&2d=1 to try) */
const QS = new URLSearchParams(location.search), TEST = QS.has('test');
let ctx = null, W = 390, H = 844, DPR = 1, Z = 1, BZ = 1, UZ = 1, ZS = 1, T = 0, LOW = 0;
const CAPS = [2.25, 1.9, 1.6]; let CAP = CAPS[0];
function plainNow() { PENGL = 0; cv2.style.display = 'block'; CAP = min(CAP, 1.5); ctx = plainPen(cv2.getContext('2d', { alpha: false })); PIC.pen = ctx; }
function makePen() { if (BAKING) { ctx = PIC.pen = new G2(null); return; } if (!(TEST && QS.has('2d'))) try { ctx = PIC.pen = new G2(cv); PENGL = 1; return; } catch (_) { } plainNow(); }
cv.addEventListener('webglcontextlost', e => { e.preventDefault(); if (!ctx || !ctx.gl) return; ctx.lost = 1; PIC.again(); clearTimeout(makePen.t); makePen.t = setTimeout(() => { if (ctx.lost) { plainNow(); PIC.again(); resize(1); } }, 4000); });
cv.addEventListener('webglcontextrestored', () => { if (!ctx || !ctx.gl) return; try { ctx.start(); } catch (_) { plainNow(); } PIC.again(); });
let VX = FIRE[0] * M, VY = FIRE[1] * MY;                  // the middle of the picture, world px
const CAM = { x: VX, y: VY, free: false, fling: null };  // where the player has put the camera
const CINE = { k: 0, on: 0, hold: 0, z: .3, x: VX, y: VY };   // the camera steps back to show the whole place, and returns
const V = { sw: {}, rt: {}, nw: {}, bed: [], bedSw: null, house: null, crew: {}, pile: {}, use: {}, coin: 0, shake: 0, sq: 0, cheer: 0, dt: 0, stage: 0, neckT: 0 };
const FX = [], TX = [], FLY = [];
const ZST = [1, .97, .91, .85, .79, .73, .67, .61, .59, .57, .55, .53];      // the picture widens a little with each building
const HOUSES = n => STAGES[n].houses.filter(h => !h.buy || !S || has(h.buy));

function resize(force) {
  const r = cv.getBoundingClientRect(), w = max(200, r.width), h = max(200, r.height), d = min(CAP, window.devicePixelRatio || 1); if (force !== 1 && w === W && h === H && d === DPR && cv.width === Math.round(w * d)) return;
  /* turning the phone may push the picture aside; turning it back finds the same spot again */ if (w !== W || h !== H) { if (!CAM.kept) CAM.kept = [CAM.x, CAM.y]; if (CAM.free) [CAM.x, CAM.y] = CAM.kept; }
  W = w; H = h; DPR = d; const q = ctx && ctx.plain ? cv2 : cv; q.width = Math.round(W * DPR); q.height = Math.round(H * DPR); if (q !== cv) cv.width = q.width; BZ = clamp(min(W / (9.1 * M), H / 905), .5, 1.35); const want = WANT; setZoom(want); WANT = want;
}
const fitOf = n => { const i = Build.info(n), hs = HOUSES(n), x0 = min(n ? i.x0 : 24, ...hs.map(h => h.x - h.w / 2)) - 1.4, x1 = max(n ? i.x1 : 36, ...hs.map(h => h.x + h.w / 2)) + 1.4, y0 = i.top - 1.2, y1 = (n ? i.y1 : 28) + 4.4, t = MARG.t, z = min(W / ((x1 - x0) * M), (H - t - 20) / ((y1 - y0) * MY), BZ * ZST[n] * .92); return { z, x: (x0 + x1) / 2 * M, y: (y0 + y1) / 2 * MY - t / 2 / z }; };
const zoomMin = () => { const n = S ? S.stage : 0, b = gbox(n); return max(W / ((b[2] - b[0] - 2) * M), fitOf(n).z * .85) / (BZ * ZS); };
let WANT = 1;                                            // the zoom the player chose; turning the phone may limit it for a while
function setZoom(v) { UZ = clamp(v, min(1, zoomMin()), 2.2); WANT = UZ; aim(); }
const sx = x => (x * M - VX) * Z + W / 2, sy = y => (y * MY - VY) * Z + H / 2;   // metres -> screen px
const unproject = (x, y) => [((x - W / 2) / Z + VX) / M, ((y - H / 2) / Z + VY) / MY];
/* the nearest camera spot that shows only the world */
function keepIn(cx, cy, z = Z) {
  const n = S ? S.stage : 0, b = gbox(n), hw = W / 2 / z, hh = H / 2 / z, E = landBox(n); let L = b[0] * M + 4, R = b[2] * M - 4, U = min(b[1] * MY - 84, Build.info(n).top * MY - 200), D = b[3] * MY - 6;
  if (E && R - L <= hw * 2) { L = E[0] * M + 4; R = E[2] * M - 4; } if (E && D - U <= hh * 2) { U = E[1] * MY - 300; D = E[3] * MY - 6; }      // more is seen than the ground: there is a rough country round it
  return [R - L > hw * 2 ? clamp(cx, L + hw, R - hw) : (b[0] + b[2]) / 2 * M, D - U > hh * 2 ? clamp(cy, U + hh, D - hh) : D - hh];
}
/* from where the player put the camera, and the step back for a new building, to what is shown */
function aim() {
  const z = BZ * ZS * UZ, e = ease(clamp(CINE.k)); if (e <= 0) { Z = z; VX = CAM.x; VY = CAM.y; return; }
  Z = Math.exp(lerp(Math.log(z), Math.log(CINE.z), e)); const q = z === CINE.z ? e : clamp((1 / Z - 1 / z) / (1 / CINE.z - 1 / z)); [VX, VY] = keepIn(lerp(CAM.x, CINE.x, q), lerp(CAM.y, CINE.y, q));
}
/* from far away only the small copies are used (46-pic.js). Sharpness of the screen decides: points of glass for one world px */
const FARZ = .4; function farNow() { const z = Z * DPR; PIC.setFar(S.stage >= BIG && (PIC.far ? z < FARZ * 1.1 : z < FARZ)); if (PIC.far && (V.era === BIG - 1 || V.era < S.stage && S.scene <= 0)) V.era = undefined; /* the small people come with the building itself, and only in the new clothes */ }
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
    p.t += dt; const u = p.t / p.l; if (u >= 1) { p.dead = 1; continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; if (p.k === 'dust' || p.k === 'steam') { p.vx *= 1 - dt * 2.4; p.vy *= 1 - dt * 2.4; } const a = p.a * (1 - u), c = ctx; if (PIC.far && p.k !== 'star') continue;
    if (p.k === 'dust') { puff(c, p.x, p.y, p.r * (.8 + u * 1.5), p.col, a * 1.4); }
    else if (p.k === 'steam') { puff(c, p.x + sin(p.t * 3 + p.r) * 4, p.y, p.r * (.9 + u * 1.5), p.col, p.a * 1.3 * sin(u * PI)); }
    else if (p.k === 'spark') { const f = .6 + .4 * sin(p.t * 22 + p.r * 9); c.fillStyle = rgba(p.col, a * f); c.beginPath(); c.arc(p.x + sin(p.t * 4 + p.r * 7) * 5, p.y, p.r * (1 - u * .5), 0, TAU); c.fill(); if (p.r > 1.7) glow(c, p.x + sin(p.t * 4 + p.r * 7) * 5, p.y, p.r * 6, p.col, a * .5); }
    else if (p.k === 'star') star8(c, p.x, p.y, p.r * (1 - u * .4), p.col, a * 1.6, p.t * 2 + p.r);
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
/* ---------- people: ready-made frames (47-parts.js), a shadow, and what they hold ---------- */
function man(c, l, e, o = {}) {                          // e in metres
  const x = e.x * M, y = e.y * MY, pose = o.pose || (e.moving ? 'walk' : 'idle'), Q = POSES[pose] || POSES.idle, low = Q.seat || Q.lie, lift = o.lift || 0, mood = o.mood ?? e.mood ?? 1, back = o.back ?? e.back; if (PIC.far) return manFar(c, l, x, y - lift, o.f ?? e.f, tinyOf(pose, back), pose === 'walk' ? ((e.ph / TAU) % 1 + 1) % 1 : (T + (e.id || 0) * .37) % 1);
  if (!o.noSh && !(low && !o.stool)) { const h = (low ? 34 : 58) * l.s, w = 12 * l.w * (low ? 1.4 : 1); if (c.gl) { const a = .36 * c.ga; c.disc(x, y - 1, w * 1.45, w * .56, 0, pack(66, 34, 44, a, 0)); if (!low && Z > .4) { const { a: A, b: B, c: C, d: D, e: E, f: F } = c; c.transform(1, 0, -.26, .34, x, y); c.disc(0, h * .38, w * .95, h * .5, 0, pack(66, 34, 44, a * .5, 0)); c.setTransform(A, B, C, D, E, F); } } else { c.fillStyle = 'rgba(66,34,44,.36)'; c.beginPath(); /* wide enough to be seen round the feet: they stand, they do not hang */ c.ellipse(x, y - 1, w * 1.45, w * .56, 0, 0, TAU); c.fill(); if (!low) { c.save(); c.globalAlpha *= .5; c.transform(1, 0, -.26, .34, x, y); c.beginPath(); c.ellipse(0, h * .38, w * .95, h * .5, 0, 0, TAU); c.fill(); c.restore(); } } }
  const s = folk(l, { pose, back, mood, need: NEEDPOSE[e.need], tool: o.tool, hold: o.hold, stool: o.stool, drop: o.drop }), id = e.id || 0; if (!s) return; const n = s.r ? s.r[0].length : 1, still = n < 2, fr = pose === 'walk' ? floor(((e.ph / TAU) % 1 + 1) % 1 * n) : still ? 0 : floor((((T / s.L + id * .37) % 1 + 1) % 1) * n);
  const head = back && pose !== 'cheer' ? 'back' : o.face === 'ah' ? 'ah' : o.face === 'sleep' ? 'sleep' : o.closed ? mood > .5 ? 'blink' : 'sleep' : Q.act && pose !== 'play' ? 'busy' : mood > .5 ? (T * .3 + id * .41) % 1 > .965 ? 'blink' : 'glad' : 'sad';
  c.save(); c.translate(x, y - lift); if (o.sq) c.scale(1 / (1 + o.sq * .6), 1 + o.sq); if (still) c.scale(1, 1 + sin(T * 2.1 + id) * .008); if ((o.f ?? e.f) < 0) c.scale(-1, 1); drawFolk(c, l, s, fr, head); if (S.stage > 7 && !back) { const n = badgeNo(l), b = n && badgeSpot(pose); if (b) { c.save(); c.translate(b[0] * l.s, b[1] * l.s); c.scale(.9, .9); put(c, badgeS(n)); c.restore(); } } if (o.hold && !back) { c.scale(l.s, l.s); o.hold(c, 4, -37); } c.restore();
}
const NEEDPOSE = { belly: 'belly', fever: 'tired', wound: 'arm', deep: 'belly', bone: 'arm', tooth: 'tooth', eye: 'tired', birth: 'belly', mind: 'tired', scan: 'arm' };
/* ---------- the hired people who stay: nurses go from bed to bed, the others stand at their station. They come in through the gate ---------- */
const newMan = (who, i, snap, at) => ({ who, i, id: i * 7 + who.length, x: snap ? at[0] : 30 + rnd(1.5, -1.5), y: snap ? at[1] : gbox(S.stage)[3] - 7.6, ...(!snap && S.stage >= BIG ? (m => ({ x: m[0], y: m[1] + .3 }))(liftBy(...at)) : {}), ...(!snap && bornAt(who) || {}), v: 5 + S.stage * .5, f: 1, back: 0, ph: 0, moving: 0, t: 0, mood: 1, come: snap ? 0 : 1 });
function crewStep(dt, snap) { const w0 = WAYS; WAYS = 0;
  V.cn = (V.cn || 0) + 1; let ways = S.stage < BIG ? 2 : w0 && V.cn % 4 ? 0 : 1;      // so many new ways are looked for in one go. The others start a moment later
  const s = ST_(), C = V.crew, use = (id, who, i, u, on) => {      // u: where and how they work, from useOf()
    let a = C[id]; const at = [u.x, u.y]; if (!a) a = C[id] = newMan(who, i, snap, at); a.t += dt; a.pose = 'idle'; a.use = null; a.seen = V.cn;
    if (S.scene > 0 && S.stage >= BIG) { a.moving = 0; if (S.scene < 1) { a.pose = 'cheer'; a.back = 0; } return a; } /* the old rooms stay: nobody has to leave */ if (S.scene > 0) { if (a.sx === undefined) { a.sx = a.x; a.sy = a.y; const n = Object.keys(C).indexOf(id); a.tx = 30 + (n % 2 ? 1 : -1) * (2.6 + (n >> 1) * .85); a.ty = min(gbox(S.stage)[3] - 7.2, s.door[1] + 2.6 + (n % 3) * .55); } const k = clamp((RULE.scene - S.scene) / 1); a.x = lerp(a.sx, a.tx, ease(k)); a.y = lerp(a.sy, a.ty, ease(k)); a.moving = k < 1 ? 1 : 0; a.ph += k < 1 ? dt * 14 : 0; a.back = k < 1 ? 0 : 1; a.f = a.tx > a.sx ? 1 : -1; if (k >= 1 && S.scene < 1) a.pose = 'cheer'; return a; }
    delete a.sx; a.v = 4.4 + S.stage * .45; if (!snap && (a.gx !== at[0] || a.gy !== at[1] || a.pv !== PV) && hypot(at[0] - a.x, at[1] - a.y) >= .9 && --ways < 0) { a.moving = 0; return a; } if (go(a, at[0], at[1], dt)) { a.moving = 0; a.back = on && u.back ? 1 : 0; a.come = 0; a.pose = on ? u.pose : u.stool ? 'chair' : 'idle'; a.f = u.f || 1; a.use = u; a.on = on; } return a; };
  const n = hired('carer'), D = S.dept.ward, B = D ? D.pl : []; for (let i = 0; i < n; i++) {
    const a0 = C['c' + i]; let m = a0 && a0.m; if (!m || !B.includes(m) || !m.who || a0.t > 2.4 && !(m.working && m.p < .92)) { const L = B.filter((q, j) => floor(j * n / B.length) === i % B.length || n > B.length && j === i % B.length), f = L.filter(q => q.who && q.who.st === 'treat').sort((a, b) => a.p - b.p); m = f[0] || (m && B.includes(m) ? m : L[0]) || B[i % B.length]; if (a0) { a0.t = 0; a0.m = m; } }
    if (!m) { use('c' + i, 'carer', i, { x: s.drop.ward[0] + i, y: s.drop.ward[1] + .8, pose: 'idle' }, 0); continue; } let u = useOf('ward', m.i).staff; if (S.stage < 7 && blocked(u.x, u.y)) { const x = 2 * m.x - u.x; if (!blocked(x, u.y)) u = { ...u, x, f: -u.f }; } use('c' + i, 'carer', i, u, m.working && m.who && m.who.st === 'treat' ? 1 : 0).m = m; }
  for (const k in DOES) { const who = DOES[k]; if (!hired(who) || !s.spots[k] || k !== 'wash' && !(k in MAKE) && !isOpen(k)) continue; const d = S.dept[k]; staffAt(k).forEach((u, i) => { if (!u) return; const m = d && d.pl, on = k === 'wash' ? S.wash.busy : k in MAKE ? (S.mk[k] || 0).busy : CARE[k].away ? m && m[i] && m[i].working : useGen(k, gen(k)).hands ? d && d.busy : m && m[i] && m[i].working && m[i].who && m[i].who.st === 'treat'; use(k + i, who, i, u, on ? 1 : 0); }); }
  /* newer equipment that needs fewer hands: nobody is left standing about */ if (!(S.scene > 0)) for (const id in C) if (C[id].seen !== V.cn) { const a = C[id]; delete C[id]; if (!snap) dust(a.x, a.y, 6); }
}
/* when you help where nobody is hired yet, you are seen at the very place of the one who will be: beside the patient, with the tool. Only the picture: in the rules you stand where you walked to */
function handWork(dt) {
  const p = S.p, o = V.hw || (V.hw = { k: null, i: 0, a: 0, on: 0 }); let k = null, i = 0, on = 0;
  if (!p.moving && !(S.scene > 0) && !V.quiet) { const n = RULE.near; if (S.stage >= 3 && !hired('washer') && nearP(ST_().staff.wash, n)) { k = 'wash'; on = S.wash.busy; }
    else for (const q in CARE) { const D_ = S.dept[q]; if (k || !D_ || !isOpen(q) || staffOf(q) || V.house && V.house.id === q || q !== 'ward' && !nearP(ST_().staff[q], n)) continue; let bd = q === 'ward' ? 2 : 99; for (const m of D_.pl) { const w = m.who && m.who.st === 'treat', mine = o.k === q && o.i === m.i, d = hypot(m.x - p.x, m.y - p.y) + (w ? 0 : q === 'ward' && !mine ? 99 : 5) - (mine ? 1 : 0); if (d < bd) { bd = d; k = q; i = m.i; on = w; } } } }
  if (k && (o.a <= 0 || o.k === k && o.i === i)) { o.k = k; o.i = i; o.on = on; o.a = min(1, o.a + dt / .28); } else { o.on = 0; o.a = max(0, o.a - dt / .2); } if (o.a <= 0) return null;
  const u = useOf(o.k, o.k === 'wash' ? 0 : min(o.i, (useGen(o.k, gen(o.k)).hands || 99) - 1)).staff; return u && { u, a: ease(o.a), on: o.on, full: o.a >= 1 };
}
/* ---------- coins: piles you can sweep up, and money in the air ---------- */
function coinPile(c, p) {
  const u = p.v / max(1, payOf('ward')), n = clamp(Math.round(2.2 * u ** .62), 2, 30), a = V.pile[p.id] || (V.pile[p.id] = { t: 0, v: 0 }); if (a.v !== p.v) { a.v = p.v; a.t = .3; } a.t = max(0, a.t - V.dt); const x = p.x * M, y = p.y * MY, h = 1 + a.t * .5 * sin(a.t * 30); c.save(); c.translate(x, y); if (n > 8) glow(c, 0, -6, 46, '#FFD36A', .28 + .08 * sin(T * 4)); c.scale(1 / h, h);
  const m = Math.ceil(n / 6), P_ = [[0, 0], [-19, 4], [19, 5], [-10, -9], [11, -8]], L = []; for (let i = 0; i < m; i++) L.push([...P_[i], i < m - 1 ? 6 : (n - 1) % 6 + 1]); L.sort((q, r) => q[1] - r[1]); for (const q of L) put(c, stackS(q[2]), q[0], q[1]); if (sin(T * 3 + p.id) > .9) star8(c, 4, -10, 7, '#FFF6D0'); c.restore();
}
/* ---------- pads: a stone that fills with light. The next building has a large one of planks ---------- */
function drawPad(c, d) {
  const k = backOut(d.age / .5), left = d.cost - d.paid, can = !d.wait && S.coins >= left, f = d.paid / d.cost, x = d.x * M, y = d.y * MY, u = .5 + .5 * sin(T * 4), big = d.big, PA = big ? BIGP : PADP, hh = big ? 54 : 31; c.save(); c.translate(x, y); c.scale(k * (d.on ? .95 : 1), k * (d.on ? .95 : 1)); if (d.on) c.translate(0, 2); const fix = !d.wait && fixes(d);
  if (can) { glow(c, 0, 0, big ? 170 : 92, P.coral, .34 + u * .26); c.save(); c.scale(1.08 + u * .05, 1.08 + u * .05); stroke(c, PA, P.coral, big ? 5 : 3.4, .55 + u * .45); c.restore(); }
  if (fix && !can) { c.save(); c.scale(1.08, 1.08); stroke(c, PA, '#D6303C', big ? 6 : 4.4, .6 + u * .4); c.restore(); }
  put(c, big ? bigS() : padS()); if (f > 0) { c.save(); c.clip(PA); const h = hh * 2 * f; c.fillStyle = P.coral; c.globalAlpha *= .92; c.beginPath(); c.moveTo(-90, 60); c.lineTo(-90, hh - h); for (let i = -90; i <= 90; i += 12) c.lineTo(i, hh - h + sin(T * 7 + i * .1) * 2); c.lineTo(90, 60); c.fill(); c.restore(); stroke(c, PA, '#FFE0C8', 2, .8); }
  c.save(); c.translate(1, 2 - (can ? abs(sin(T * 3.2)) * 3 : 0)); if (big && d.wait) c.globalAlpha *= .62; padIcon(c, BUY[d.id]); c.restore(); c.restore();
}
function padIcon(c, b) {
  const eq = (id, g, k, dy = 16) => { c.translate(0, dy); c.scale(k, k); gearAll(c, id, g); };
  if (b.kind === 'hire') { c.translate(-1, 12); c.scale(.95, .95); const e = V.era; V.era = undefined; put(c, headS2(wear(b.what, hired(b.what)))); V.era = e; } else if (b.kind === 'build') put(c, thumbS(b.what), 0, 44);
  else if (b.kind === 'gear') { const g = min(gen(b.what) + 1, GENS[b.what].length - 1), w = Equip.size(b.what, g)[0]; b.what === 'light' ? eq('light', g, .34, g > 0 ? 18 : 12) : b.what === 'garden' ? eq('garden', g, .27, 8) : b.what === 'rescue' ? eq('rescue', g, .28, 14) : eq(b.what, g, min(.42, 62 / w), b.what === 'ward' ? 10 : 18); }
  else if (b.kind === 'beds') eq('ward', gen('ward'), .5, 8); else if (b.kind === 'tubes') eq('tubes', 0, .34, 20); else if (b.kind === 'hands') handsIcon(c, S.c.hands + 1); else if (b.kind === 'house') { c.scale(1.7, 1.7); put(c, needS(b.what === 'eyes' ? 'eye' : 'mind')); } else latePad(c, b);
}
function handsIcon(c, n) { if (n < 2) { c.translate(0, 13); put(c, basketSprite('full', 1.5)); } else if (n < 3) { stroke(c, line(-26, -10, 0, -15, 26, -10), '#8B5E3C', 4); c.translate(-19, 14); put(c, basketSprite('full')); c.translate(38, 0); put(c, basketSprite('full')); } else { c.translate(0, 20); c.scale(.55, .55); cartS(c, 0); } }
/* a two-wheeled hand cart. Newer from the infirmary on */
function cartS(c, a) { const n = S.stage > 4 ? S.stage > 6 ? 2 : 1 : 0; put(c, spr('hcart' + n, [-44, -44, 44, 10], q => { const C = ['#A9784E', '#C3D0CF', '#FFFFFF'][n], D = ['#6B432E', '#5E7A7E', '#5FA8A0'][n]; soft(q, oval(0, 3, 32, 6), '#42222c', .45, 5); stroke(q, line(-28, -14, -40, -36), D, 4); clay(q, rrect(-30, -24, 60, 16, 4), C, { d: 4, g: n ? 0 : .5 }); clay(q, rrect(-32, -28, 64, 6, 3), D, { d: 2, g: 0 }); for (const x of [-16, 16]) { stroke(q, oval(x, -5, 8, 8), '#4A3228', 4); stroke(q, oval(x, -5, 8, 8), lit(D, .3), 1.5); } })); }
/* how things are carried: arms, basket, pole, cart. The load is as tall as it is large */
const cartLoad = (g, n) => c => { cartS(c, 0); if (g) { c.translate(0, -26); const s = goodS(g), w = g === 'linen' || g === 'kit' ? 2 : 3; for (let i = 0; i < min(15, n); i++) { const r = floor(i / w); put(c, s, (i % w - (w - 1) / 2) * (w < 3 ? 27 : 17) + r % 2 * 3, -r * 10); } } };
function carryPole(c, x, y, g, n) { c.save(); c.translate(x, y); stroke(c, line(-38, -46, 0, -53, 38, -46), '#8B5E3C', 4); for (const s of [-1, 1]) { stroke(c, line(s * 35, -46, s * 31, -24), '#D9C08E', 1.6); stroke(c, line(s * 35, -46, s * 43, -24), '#D9C08E', 1.6); c.save(); c.translate(s * 37, -14); if (g) pile(c, g, min(6, Math.ceil(n / 2)), 2, .62); c.translate(0, 4); put(c, basketSprite('empty', .95)); c.restore(); } c.restore(); }
/* the bigger basket: held in front, with a heap over the rim */
const basketful = (g, n) => (c, x, y) => { c.save(); c.translate(x, y + 10); c.save(); c.translate(0, -15); pile(c, g, n, 3, .9); c.restore(); put(c, basketSprite('empty', 1.55)); c.restore(); };
function carrier(c, l, e, good, n, o = {}) { if (PIC.far) return man(c, l, e, o);
  const h = S.c.hands, x = e.x * M, y = e.y * MY; if (!good || h < 2) return man(c, l, e, { ...o, hold: good ? h ? basketful(good, n) : armful(good, n) : null });
  if (h === 2) { if (e.back) carryPole(c, x, y, good, n); man(c, l, e, o); if (!e.back) carryPole(c, x, y, good, n); return; }
  const cart = () => { c.save(); c.translate(x + (e.back ? 0 : e.f * 44), y + (e.back ? -16 : 3)); c.scale(e.f < 0 ? -1 : 1, 1); cartLoad(good, n)(c); c.restore(); }; if (e.back) cart(); man(c, l, e, { ...o, hold: e.back ? null : noHold }); if (!e.back) cart();
}
/* ---------- the switch stones ---------- */
function drawSwitch(c, r, at) { const on = S.sw && S.sw.r === r, a = V.rt[r] ?? 9; c.save(); c.translate(at[0] * M, at[1] * MY + (on ? 2 : 0)); if (S.fresh[r]) glow(c, 0, 0, 84, '#9FE6CC', .35 + .2 * sin(T * 4)); const q = 1 + .12 * Math.exp(-a * 5) * sin(a * 24); c.scale(q, q); put(c, switchS()); if (on && !S.sw.done) { c.strokeStyle = '#FFF4E2'; c.lineWidth = 4; c.beginPath(); c.ellipse(0, 0, 33, 22, 0, -PI / 2, -PI / 2 + TAU * clamp(S.sw.t / RULE.swWait)); c.stroke(); } c.translate(0, -1); if (a < .3) c.scale(cos(a / .3 * PI) ** 2, 1); put(c, optS(r, S.route[r])); c.restore(); }
const at_ = (c, x, y, f) => { c.save(); c.translate(x * M, y * MY); f(c); c.restore(); };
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
function drawDim(c) { const a = V.dim || 0; if (a < .01 || S.scene > 0 || !Build.ST[S.stage]) return; const s = ST_(), y0 = (22 - s.d / 2) * MY - Build.ST[S.stage].H, y1 = (22 + s.d / 2) * MY - 20, x0 = (30 - s.w / 2) * M, x1 = (30 + s.w / 2) * M, r = (s.w * .5 + 1.5) * M; const X = 30 * M, Y = 21.6 * MY, col = `rgba(30,16,52,${.62 * a})`; c.fillStyle = col; const l = max(x0, X - r), q = min(x1, X + r), u = max(y0, Y - r), w = min(y1, Y + r); if (l > x0) c.fillRect(x0, y0, l - x0, y1 - y0); if (q < x1) c.fillRect(q, y0, x1 - q, y1 - y0); if (u > y0) c.fillRect(l, y0, q - l, u - y0); if (w < y1) c.fillRect(l, w, q - l, y1 - w);
  c.save(); c.beginPath(); c.rect(l, u, q - l, w - u); c.clip(); c.globalAlpha *= a; c.translate(X, Y); c.scale(r / 100, r / 100); put(c, dimS()); c.restore(); }
/* the room gets darker round the fire: one soft picture, laid over the whole room */
const dimS = () => spr('dim', [-100, -100, 100, 100], c => { const g = c.createRadialGradient(0, 0, 170 / (STAGES[4].w * 50 + 150) * 14, 0, 0, 100); g.addColorStop(0, 'rgba(38,20,56,0)'); g.addColorStop(.45, 'rgba(38,20,56,.34)'); g.addColorStop(1, 'rgba(30,16,52,.62)'); c.fillStyle = g; c.fillRect(-103, -103, 206, 206); });
/* ---------- what stands on the floor ---------- */
const swapNow = k => { const w = V.sw[k]; return w && w.t < .6 ? w : null; };
/* is the thing being used just now? Only then it moves and lights up */
const inUse = k => k === 'medicine' ? S.brew.on : k === 'wash' ? S.wash.busy : k in MAKE ? (S.mk[k] || 0).busy : (V.use[k] || 0) > 0 || k === 'vehicle' && S.dept.rescue && S.dept.rescue.busy;
/* the heart as one little picture, for when you look at all of it from far away */
const heartFar = n => PIC.anim('hf|' + n + (S.c.great ? 'g' : ''), [-460, -640, 460, 110], 2, 4, (q, i) => { q.save(); q.translate(-30 * M, -22 * MY); Build.heart(q, n, i / 2, 1); q.restore(); });
/* old: the stage we come from, while a new ring goes up round the old rooms. What stood there goes on standing there. ready: the new floors lie, so the new things are there too */
function equipment(push, view, old, ready) {
  const s = ST_(), c = ctx, thing = (id, g, x, y, on, f, d = 0) => { for (const p of partsOf(id, g)) push(y + d + (p === 'front' ? .02 : 0), () => at_(c, x, y, () => { if (f) f(p); else gear(c, id, g, p, on, T); })); };
  for (const k in s.spots) {
    if (old && !ready && !STAGES[old].spots[k] || k === 'heart' || k === 'ward' || k === 'light' || V.house && V.house.id === k) continue; const [x, y] = s.spots[k], id = k === 'rescue' ? 'stretcher' : k === 'vehicle' ? 'rescue' : S.stage > 7 && (k === 'tubes' || k === 'desk') ? k + 8 : k, src = k === 'vehicle' ? 'rescue' : k; if (src in CARE && !isOpen(src) || !seen(x, y, 260)) continue; const g = k === 'tubes' ? (S.c.tubes ? 0 : -1) : gen(src), w = swapNow(src); if (g < 0 && !w) continue; const q = w ? clamp(w.t / .6) : 1, room = k in CARE;
    const sw = (a, b) => p => { if (p !== 'front') gearSwap(c, id, a, b, q); }; if (room && g > 0) push(y - 1.2, () => at_(c, x, y + .62, () => { const u = w ? backOut(clamp((w.t - .1) / .4)) : 1; c.scale(u, u); put(c, rugS(k, k === 'scan' ? g + 2 : g)); }));
    if (!room) { w ? push(y, () => at_(c, x, y, () => gearSwap(c, id, w.from, w.to, q))) : thing(id, g, x, y, inUse(k), 0, k === 'vehicle' ? .3 : 0); if (k === 'bench' && !w) for (let i = 0; i < (g ? 3 : 2); i++) { const u = useOf('bench', i, [x, y]).patient; push(y + .04, () => man(c, patient(5 + i * 3), { ...u, f: i ? -1 : 1, id: 90 + i, mood: 1 }, { pose: u.pose, lift: u.lift, noSh: 1 })); } continue; }
    if (w && q < .35 && w.from >= 0) { for (const u of useGen(k, w.from).units) thing(id, w.from, x + u[0], y + u[1], 0, sw(w.from, g)); continue; } const D = S.dept[k];
    for (let i = 0; i < placesOf(k); i++) { const a = unitAt(k, i), m = D && D.pl[i]; if (k === 'rounds' && !w && lateRounds(push, g, i, m, a)) continue; thing(id, g, a[0], a[1], m && m.working && (CARE[k].away || m.who && m.who.st === 'treat'), w ? sw(w.from, g) : 0); }
  }
  for (let i = 0; i < S.c.beds; i++) { const [x, y] = s.beds[i]; if (!seen(x, y, 90)) continue; const w = V.bedSw && V.bedSw.t - i * .05 < .6 ? V.bedSw : null, m = S.dept.ward && S.dept.ward.pl[i], a = V.bed[i] ?? 9, g = gen('ward'); thing('ward', g, x, y, m && m.who && m.who.st === 'treat', w ? p => { if (p !== 'front') gearSwap(c, 'ward', w.from, w.to, clamp((w.t - i * .05) / .6)); } : a < .5 ? p => { const b = backOut(a / .5); c.scale(b, b); gear(c, 'ward', g, p, 0, 0); } : 0); }
  if (old) return;
  /* the heart, and goods that lie ready: what you see is what there is */
  if (seen(30, 22, 330)) push(22.3, () => { const e = PIC.far && heartFar(S.stage); if (e) return c.pic(e, 30 * M, 22 * MY, PIC.fr(e, T)); c.echo('heart' + S.stage + (S.brew.on ? 1 : 0), 20, () => Build.heart(c, S.stage, T, S.brew.on ? 1 : .35)); });
  /* goods on the tables are too small to see from far away */
  if (PIC.far) return; const tr = (at, L) => { const n = L.filter(q => here(q[0], q[1]) >= 1 || q[2]); if (!n.length || !onScreen(at[0], at[1])) return; push(at[1] - .32, () => at_(c, at[0], at[1] - .32, () => { put(c, trayS(S.stage)); n.forEach(([k, g], i) => { c.save(); c.translate((i - (n.length - 1) / 2) * 38, 0); const h = here(k, g); if (h >= 1) pile(c, g, clamp(Math.ceil(h / roomFor(g) * 7), 1, 10), n.length > 1 ? 2 : 3, n.length > 1 ? .8 : .95); c.restore(); }); })); };
  for (const k in s.drop) { if (k in CARE && !isOpen(k)) continue; tr(s.drop[k], k === 'garden' ? [[k, 'herb', 1]] : k === 'heart' ? [[k, 'herb', 1], [k, 'med', 1]] : k === 'wash' ? [[k, 'linen', 1], [k, 'kit', isOpen('surgery') ? 1 : 0]] : k in MAKE ? S.stage < MAKE[k].from ? [] : [[k, MAKE[k].good, 1]] : Object.keys(CARE[k].use).map(g => [k, g, 1]).concat(CARE[k].extra && S.stage >= 3 ? [[k, 'linen', 0]] : [])); }
}
/* where the next building will stand: pegs and a rope */
function nextPlot(c) { const d = S.pads.find(q => q.big); if (!d || d.wait || S.scene > 0) return; const s = STAGES[S.stage + 1]; if (!s) return; const x0 = (30 - s.w / 2) * M, y0 = (22 - s.d / 2) * MY, w = s.w * M, h = s.d * MY; const k_ = max(1, .42 / Z), k1 = max(1, .24 / Z); /* from far away: fewer and longer dashes, not hundreds of dots */ c.save(); c.setLineDash([26 * k_, 18 * k_]); /* only the dashes that can be seen */ const vb = viewBox(), side = (ax, ay, bx, by, at) => { const L = hypot(bx - ax, by - ay), ux = (bx - ax) / L, uy = (by - ay) / L; let a = 0, b = L; if (ux) { if (ay < vb[1] - 20 || ay > vb[3] + 20) return; const p = (vb[0] - ax) / ux, q = (vb[2] - ax) / ux; a = max(a, min(p, q) - 20); b = min(b, max(p, q) + 20); } else { if (ax < vb[0] - 20 || ax > vb[2] + 20) return; const p = (vb[1] - ay) / uy, q = (vb[3] - ay) / uy; a = max(a, min(p, q) - 20); b = min(b, max(p, q) + 20); } if (b <= a) return; c.lineDashOffset = -T * 20 * k_ + at + a; for (const [lw, col, o] of [[7 * k1, 'rgba(58,28,38,.3)', 4 * k1], [5 * k1, '#FFF4E2', 0]]) { c.lineWidth = lw; c.strokeStyle = col; c.beginPath(); c.moveTo(ax + ux * a, ay + uy * a + o); c.lineTo(ax + ux * b, ay + uy * b + o); c.stroke(); } };
  side(x0, y0, x0 + w, y0, 0); side(x0 + w, y0, x0 + w, y0 + h, w); side(x0 + w, y0 + h, x0, y0 + h, w + h); side(x0, y0 + h, x0, y0, w * 2 + h); c.restore(); for (const x of [x0, x0 + w]) for (const y of [y0, y0 + h]) { put(c, spr('plotpole', [-10, -42, 10, 14], q => PR.woodPole(q, 0, 6, 0, -34, 9)), x, y); c.fillStyle = P.coral; c.beginPath(); c.moveTo(x + 3, y - 34); c.lineTo(x + 26, y - 26 + sin(T * 4 + x) * 2); c.lineTo(x + 3, y - 16); c.fill(); } }
/* in and out of the dark doorway of the underground: 0 gone, 1 all there */
const doorway = q => { const a = q.st === 'out' ? q.to : q.by && q.st === 'q' ? [q.bx, q.by] : null; return a ? clamp((hypot(q.x - a[0], q.y - a[1]) - .05) / .55) : 1; };
/* ---------- the frame ---------- */
/* Other files add what is theirs without a change here: DRAW_MORE.push((push, view, n) => ...). It is called in every frame when no building goes up.
   push(y, f) puts f among the people and things, sorted by y in metres; view is [x0, y0, x1, y1] of the screen in world points; use seen(x, y, margin) and leave out what is not in view.
   SCENE_MORE the same with (push, view, from, to, p) while a building goes up */
const DRAW_MORE = [], SCENE_MORE = [];
/* seen from far away: trees, houses and low walls are the same quads in every frame. They are worked out once (c.still in 45-gl.js) */
const still_ = (c, q) => q.st_ || (q.st_ = () => c.still(q, () => q.draw(c, T, STILLO))), STILLO = { light: 0, heli: 0 };
/* what is drawn in one frame, sorted from the back to the front. A number says both how far down it stands and which one it is, so that the sorting is plain numbers and costs next to nothing */
const ORD = { y: new Float64Array(1024), f: [], grow() { const q = new Float64Array(this.y.length * 2); q.set(this.y); this.y = q; } };
/* somebody who is carried stands on the moving floor or sits in the train */
const gait = q => q.ride ? q.ride.kind === 'floor' ? 'idle' : 'chair' : q.moving ? 'walk' : 'idle', onRide = q => q.ride && q.ride.kind !== 'floor' ? { lift: 20, stool: 1, drop: 20, noSh: 1 } : 0;
let drawnPeople = 0; const ITEMS = {}; let REVEAL = 1, PREV = -1;
const itemsOf = (n, hs) => { const k = n + hs.map(h => h.id).join(); return ITEMS[k] || (ITEMS[k] = Build.items(n, hs)); };
const PROPS = {}, propsOf = (n, hs) => { const k = n + hs.map(h => h.id).join(); return PROPS[k] || (PROPS[k] = Ground.props(n, hs)); };
function sky_(c, n) { const hz = ((landBox(n) || gbox(n))[1] * MY - VY) * Z + H / 2; if (hz > -60) Ground.sky(c, W, hz + 20 * Z, 0, T, n); }
const toWorld = c => { c.save(); c.translate(W / 2, H / 2); c.scale(Z, Z); c.translate(-VX + (V.shake ? sin(T * 60) * V.shake : 0), -VY + (V.shake ? cos(T * 47) * V.shake * .6 : 0)); };
const viewBox = () => [VX - W / 2 / Z, VY - H / 2 / Z, VX + W / 2 / Z, VY + H / 2 / Z];
/* the rough country round the ground: only when more than the ground can be seen */
const LANDQ = .125; function land(c, n, view) { const E = landBox(n), b = gbox(n); if (!E || !Ground.land || view && !(PIC.rec || view[0] < b[0] * M || view[1] < b[1] * MY || view[2] > b[2] * M || view[3] > b[3] * MY)) return; PIC.on ? PIC.big(c, 'land|' + n, [E[0] * M, E[1] * MY, E[2] * M, E[3] * MY], q => Ground.land(q, n)) : Ground.land(c, n); }
const hillsAt = (c, n, view) => { if (view[1] < ((landBox(n) || gbox(n))[1] + 3) * MY) Ground.hills(c, n); };
function render(dt) {
  V.dt = dt; const c = ctx; camera(dt); farNow(); c.setTransform(DPR, 0, 0, DPR, 0, 0); c.fillStyle = '#8FB05A'; c.fillRect(0, 0, W, H); const n = S.stage, sc = S.scene > 0, p = sc ? clamp(1 - S.scene / RULE.scene) : 1, from = S.sceneFrom, view = viewBox(), hs = HOUSES(n); VIEW = [view[0] / M, view[1] / MY, view[2] / M, view[3] / MY]; sky_(c, sc && p < .3 ? from : n); toWorld(c); hillsAt(c, sc && p < .3 ? from : n, view);
  /* the old ground gives way in a ring that runs out from the fire */
  if (sc) { const r = clamp((p - .2) / .45); const gb = gbox(n), RX = 44 * (gb[2] - gb[0]) / 76, RY = 38 * RX / 44; if (r < 1) { land(c, n, view); /* the new land is larger: it lies under the old one at once */ land(c, from, view); Ground.draw(c, from, T, view); } if (r > 0) { c.save(); if (r < 1) { c.beginPath(); c.ellipse(30 * M, 22 * MY, r * RX * M, r * RY * MY, 0, 0, TAU); c.clip(); } land(c, n, view); Ground.draw(c, n, T, view); c.restore(); if (r < 1) for (let i = 0; i < 44; i++) { const q = i / 44 * TAU + r * 2, X = 30 * M + cos(q) * r * RX * M, Y = 22 * MY + sin(q) * r * RY * MY; if (X > view[0] - 90 && X < view[2] + 90 && Y > view[1] - 90 && Y < view[3] + 90) puff(c, X, Y, 46 + r * 260 + i % 3 * 16, '#E9D6B0', .75 * (1 - r)); } } } else { land(c, n, view); Ground.draw(c, n, T, view); nextPlot(c); }
  let en = 0; const push = (y, f) => { ORD.f[en++] = f; if (en > ORD.y.length) ORD.grow(); ORD.y[en - 1] = floor((y + 400) * 1e4) * 8192 + en - 1; }, O = { view, light: gen('light'), heli: n > 6 && gen('rescue') > 1 ? 1 : 0 }, inV = q => q.x0 === undefined || q.x1 * M + 70 > view[0] && q.x0 * M - 70 < view[2];
  const gn = sc && p < .4 ? from : n, plot = S.pads.find(d => d.big); /* from stage 8 on the trees and houses follow the ring in which the new ground comes to light */ const ring = sc && n >= BIG && p < .65, rk = clamp((p - .2) / .45) * 44 * (gbox(n)[2] - gbox(n)[0]) / 76, inRing = q => hypot((q.x - 30) / 44, (q.y - 22) / 38) * 44 < rk, ST = STAGES[n], inNew = q => p > .2 && abs(q.x - 30) < ST.w / 2 + 1 && abs(q.y - 22) < ST.d / 2 + 1;
  for (const q of ring ? [...propsOf(from, HOUSES(from)).filter(q => !inRing(q) && !inNew(q)), ...propsOf(n, HOUSES(n)).filter(inRing)] : propsOf(gn, sc ? HOUSES(gn) : hs)) if (seen(q.x, q.y, 120) && !(plot && abs(q.x - plot.x) < 1.9 && q.y > plot.y - 1.1 && q.y < plot.y + 1.9)) push(q.y, PIC.far ? still_(c, q) : () => q.draw(c, T)); TRAFFIC = []; if (!sc) for (const q of Ground.movers(gn, T)) { if (gn < 7) TRAFFIC.push({ x: q.x + q.dir * .7, dir: q.dir, v: q.v }); if (seen(q.x, q.y, 180)) push(q.y, () => q.draw(c, T)); }
  if (sc && n >= BIG) equipment(push, view, from, p > .72);
  if (sc) push(22, () => buildScene(c, from, n, p, T, { houses: HOUSES(from), newHouses: hs, view, light: O.light, heli: O.heli }));
  else {
    for (const q of itemsOf(n, V.house ? hs.filter(h => h.id !== V.house.id) : hs)) if (inV(q) && (q.y * MY > view[1] - 40 || q.x1 - q.x0 > 5) /* wide things carry the whole floor: their line lies far above what you see of them */ && (q.y * MY - 130 < view[3] || q.x1 - q.x0 > 5)) push(q.y, PIC.far && q.x1 - q.x0 < 30 ? still_(c, q) : () => q.draw(c, T, O));
    if (V.house) { const h = hs.find(h => h.id === V.house.id); if (h) push(h.y + h.d / 2, () => houseScene(c, h, n, clamp(V.house.t / 2.4), T)); }
    for (const r in ROUTES) if (routeOpen(r) && ST_().sw[r]) push(ST_().sw[r][1] - .55, () => drawSwitch(c, r, ST_().sw[r])); if (!S.hint) for (const d of S.pads) if (seen(d.x, d.y, 110)) push(d.y - (d.big ? 1.05 : .62), () => drawPad(c, d)); neckMark(c, push); equipment(push, view);
    for (const q of S.piles) if (q.v > 0 && seen(q.x, q.y, 40)) push(q.y + .1, () => moneyPile(c, q));
  }
  for (const f of sc ? SCENE_MORE : DRAW_MORE) sc ? f(push, view, from, n, p) : f(push, view, n);
  /* people. Those who are treated lie or sit where the thing says so (useOf in 41-sim.js) */
  const L = S.people.filter(q => seen(q.x, q.y, 110)), st = Object.values(V.crew).filter(q => seen(q.x, q.y, 60)), wk = S.workers.filter(q => seen(q.x, q.y, 70)), me = S.p, glad = sc && S.scene < 1.1; drawnPeople = L.length + st.length + wk.length + 1;
  for (const q of L) {
    const l = lookOf(q), gone = ST_().metro && !sc ? doorway(q) : 1; if (gone < 1) { push(q.y, () => { c.save(); c.globalAlpha *= gone; man(c, l, q, { pose: q.moving ? 'walk' : 'idle', noSh: 1, hold: q.baby && !q.back ? holdBaby : null }); c.restore(); }); continue; } if (q.st !== 'sit' && q.st !== 'treat' || q.i === undefined || sc && n < BIG) { const b = q.seat && !sc ? .2 * (1 - clamp((T - q.seat[3]) / .2)) : 0, e = b > 0 ? { ...q, x: lerp(q.x, q.seat[0], b), y: lerp(q.y, q.seat[1], b) } : q; /* they land in front of it: nobody stands on a bed */ push(q.y, () => man(c, l, e, { pose: glad && !q.moving ? 'cheer' : gait(q), hold: q.baby && !q.back ? holdBaby : null, lift: b * 26, ...onRide(q) })); continue; }
    const U = useOf(q.k, q.i), u = U.patient, a = clamp(q.t1 / .3), on = a > .4; if (!u) continue; q.seat = [u.x, u.y, u.lift, T]; /* up they go on their feet, and only then do they sit or lie down */
    if (!on) { const b = a; push(q.y, () => man(c, l, { ...q, x: lerp(q.x, u.x, b), y: lerp(q.y, u.y, b), f: u.f }, { pose: 'walk', back: 0, lift: b * 26 })); continue; } const b = clamp((a - .4) / .6); push(U.y + .01, () => man(c, l, { ...q, x: u.x, y: u.y, f: u.f }, { pose: u.pose, lift: u.lift + 14 * (1 - b), sq: b < 1 ? -.1 * sin(b * PI) : 0, tool: u.tool, face: q.st === 'treat' ? u.face : 0, back: u.back || 0, stool: u.stool, drop: u.lift || 24, closed: q.st === 'treat' && u.pose === 'lie' && q.mood > .4 }));
  }
  for (const a of st) { const u = a.use; push(u && !a.moving ? (u.dy < 0 ? u.y - u.dy - .1 : a.y + .03) : a.y + .02, () => man(c, dress(a.who, a.i), a, a.moving || !u ? a.ride ? { pose: gait(a), ...onRide(a) } : { pose: a.moving ? 'walk' : V.cheer > 0 ? 'cheer' : a.pose } : { pose: V.cheer > 0 && !u.stool ? 'cheer' : a.pose, tool: a.on && (V.cheer <= 0 || u.stool) ? u.tool : 0, lift: u.lift || 0, stool: u.stool, drop: u.lift || 24, back: a.back })); }
  for (const w of wk) push(w.y + .01, () => S.c.bots && w.role === 'carry' ? bot(c, w.x * M, w.y * MY - (w.ride && w.ride.kind !== 'floor' ? 8 : 0), { f: w.f, back: w.back, id: w.id, moving: w.moving, t: T }, w.good, w.n) : carrier(c, dress(w.role === 'gather' ? 'gatherer' : w.role === 'carry' ? 'porter' : 'keeper', w.i), w, w.good, w.n, w.ride ? { pose: gait(w), ...onRide(w) } : { pose: w.moving ? 'walk' : glad || V.cheer > 0 ? 'cheer' : w.st === 'load' ? 'work' : 'idle' }));
  const hw = handWork(dt); if (hw) { const u = hw.u, x = lerp(me.x, u.x, hw.a), y = lerp(me.y, u.y, hw.a), full = hw.full; push(u.dy < 0 && hw.a > .5 ? u.y - u.dy - .1 : max(me.y, y) + .03, () => { if (!u.stool) ringE(c, x * M, y * MY, 21 + sin(T * 4), .8, P.coral, 3, .5); man(c, wear('me'), { ...me, x, y, f: full ? u.f : u.x > me.x ? 1 : -1 }, full ? { pose: hw.on ? u.pose : u.stool ? 'chair' : 'idle', tool: hw.on ? u.tool : 0, lift: u.lift, stool: u.stool, drop: u.lift || 24, back: hw.on && u.back ? 1 : 0, mood: 1 } : { pose: 'walk', back: 0, mood: 1, lift: sin(hw.a * PI) * 22 }); }); }
  else push(me.y + .015, () => { const a = !me.moving && me.act; let f = me.f; if (a) f = me.actX > me.x ? 1 : -1; const up = a === 'care' && abs(me.actX - me.x) < .7; if (!sc && !V.quiet) ringE(c, me.x * M, me.y * MY, 21 + sin(T * 4), .8, P.coral, 3, .5); const e = { ...me, f, back: a === 'stir' ? 0 : up ? 1 : me.back }; carrier(c, wear('me'), e, a ? null : me.good, me.n, me.ride ? { pose: gait(me), mood: 1, ...onRide(me) } : { pose: me.moving ? 'walk' : V.cheer > 0 || glad ? 'cheer' : a === 'stir' ? 'stir' : a ? S.stage ? 'work' : 'kneel' : 'idle', mood: 1, sq: V.sq ? V.sq * sin(T * 24) : 0 }); });
  V.dim = lerp(V.dim || 0, sc ? 0 : dimNow(), min(1, dt * (sc ? 9 : 2.6))); /* before the front wall: who stands outside is in the daylight */ push(22 + ST_().d / 2 - .12, () => drawDim(c)); { const L = ORD.y.subarray(0, en).sort(); for (let i = 0; i < en; i++) ORD.f[L[i] % 8192](); ORD.f.fill(null, 0, en); } if (!sc && V.ghost > 0) drawGhost(c, dt); if (!sc) ambient(dt); drawFx(dt); c.restore();
  const v = c.createLinearGradient(0, H * .75, 0, H); v.addColorStop(0, 'rgba(52,22,48,0)'); v.addColorStop(1, 'rgba(52,22,48,.16)'); c.fillStyle = v; c.fillRect(0, H * .75, W, H * .25); if (sc && p > .84) { const a = sin((p - .84) / .16 * PI) * .16; c.fillStyle = `rgba(255,236,190,${a})`; c.fillRect(0, 0, W, H); }
  labels(c); fly(c, dt);
}
/* ---------- red: what holds everything up ---------- */
const NECKW = { staff: 'Needs a helper', carry: 'Carry ', goods: 'More ', room: 'Too few places' };
function neckAt(n = S.neck) { const s = ST_(); if (!n) return null; if (n.k === 'heart') return s.spots.heart; if (n.k === 'ward' && n.why !== 'carry' && n.why !== 'goods') return s.beds[min(1, S.c.beds - 1)]; return n.why === 'carry' || n.k === 'ward' ? s.drop[n.k] : s.spots[n.k] || s.drop[n.k]; }
const neckText = () => { const n = S.neck, g = n.g && GOODS[n.g] ? GOODS[n.g].n.toLowerCase() : ''; return n.why === 'carry' ? 'Bring ' + g : n.why === 'goods' ? 'More ' + g : n.why === 'staff' ? 'Needs hands' : 'Too slow'; };
function neckMark(c, push) { const a = S.neck && S.stage + S.served > 3 && neckAt(); if (!a || !seen(a[0], a[1], 200)) return; const u = (T * .9) % 1, r = S.neck.k === 'heart' ? 62 + S.stage * 22 : S.neck.k === 'garden' ? 100 : 66; push(a[1] - .1, () => { c.save(); c.translate(a[0] * M, a[1] * MY + 4); c.fillStyle = `rgba(214,48,60,${.16 + .08 * sin(T * 5)})`; c.beginPath(); c.ellipse(0, 0, r, r * .55, 0, 0, TAU); c.fill(); ringE(c, 0, 0, r, .85, '#D6303C', 4, .55); ringE(c, 0, 0, r * (1 + u * .35), .7 * (1 - u), '#D6303C', 3, .55); c.restore(); }); }
