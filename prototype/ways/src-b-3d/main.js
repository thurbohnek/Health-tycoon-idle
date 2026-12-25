import * as THREE from 'three';
import { C, U, GU, WU, M, clamp, lerp, smooth, initMaterials, loadModels, model, drawIcon } from './gfx.js';
import { Person, POSE, needPose } from './people.js';
import { World, X, Z, H } from './world.js';
import { create, SCENE, L, STEP } from './sim.js';
import { Sound } from './sound.js';

const $ = s => document.querySelector(s), Qs = new URLSearchParams(location.search);
const SPEED = +(Qs.get('speed') || 1), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), T0 = V3(), T1 = V3(), M4 = new THREE.Matrix4(), QT = new THREE.Quaternion(), EU = new THREE.Euler(), ONE = V3(1, 1, 1);

// ------------------------------------------------ start
let renderer; const canvas = $('#c');
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', stencil: false }); } catch (e) { $('#nogl').style.display = 'flex'; throw e; }
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.02;
{ const b = atob(window.__PACK), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); window.__PACK = null; loadModels(window.__MAN, a.buffer); }
initMaterials();
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(56, 1, .2, 400), snd = new Sound();
let G, W, people, cam, ui, ended, started = false, day = 0, fireK = 1, time = 0, housePath = null, shotLock = null;

// ------------------------------------------------ quality
const TIERS = { high: { dpr: 2, shadow: 2048, refl: true }, med: { dpr: 1.5, shadow: 1024, refl: false }, low: { dpr: 1, shadow: 0, refl: false } };
let tier = Qs.get('q') || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4 && /Android/.test(navigator.userAgent) ? 'med' : 'high'), auto = !Qs.get('q');
const rt = new THREE.WebGLRenderTarget(256, 512, { type: THREE.HalfFloatType, samples: 0 }); WU.tR.value = rt.texture;
function setTier(t) { tier = t; const q = TIERS[t]; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, q.dpr)); renderer.shadowMap.enabled = q.shadow > 0; W && W.setShadow(q.shadow); scene.traverse(o => { if (o.material) for (const m of [].concat(o.material)) m.needsUpdate = true; }); WU.uRA.value = 0; resize(); $('#q').textContent = { high: 'HD', med: 'MD', low: 'Lite' }[t]; $('#q').title = 'Picture quality: ' + t; }
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); const k = Math.min(1, 640 / h); rt.setSize(Math.max(64, w * k | 0), Math.max(64, h * k | 0)); }
addEventListener('resize', resize);
let slow = 0, fast = 0, msAvg = 16;
function watch(ms) { msAvg = lerp(msAvg, ms, .05); if (!auto || document.hidden || time < 3) return; if (msAvg > 27) slow++; else slow = Math.max(0, slow - 2); if (slow > 70) { slow = 0; msAvg = 16; if (tier === 'high') setTier('med'); else if (tier === 'med') setTier('low'); } }

// ------------------------------------------------ input: drag anywhere, tap to walk, WASD / arrows
const inp = { x: 0, y: 0 }, keys = {}, joy = { on: false }; let walkTo = null;
canvas.addEventListener('pointerdown', e => { if (joy.on && e.pointerId !== joy.id && !e.isPrimary) return; joy.on = true; joy.id = e.pointerId; joy.x0 = joy.x = e.clientX; joy.y0 = joy.y = e.clientY; joy.t = e.timeStamp; joy.moved = false; walkTo = null; try { canvas.setPointerCapture(e.pointerId); } catch (_) { } snd.wake(); });
canvas.addEventListener('pointermove', e => { if (!joy.on || e.pointerId !== joy.id) return; joy.x = e.clientX; joy.y = e.clientY; const dx = joy.x - joy.x0, dy = joy.y - joy.y0, d = Math.hypot(dx, dy); if (d > 10) joy.moved = true; if (d > 58) { joy.x0 = joy.x - dx / d * 58; joy.y0 = joy.y - dy / d * 58; } });
const up = e => { if (e.pointerId !== joy.id) return; if (joy.on && !joy.moved && e.timeStamp - joy.t < 450) tap(e.clientX, e.clientY); joy.on = false; };
canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
addEventListener('keydown', e => { keys[e.code] = 1; if (e.target.tagName === 'BUTTON' && /Space|Enter/.test(e.code)) return; if (/Arrow|Space/.test(e.code)) e.preventDefault(); if (e.code === 'Enter' && !started) begin(); walkTo = null; }); addEventListener('keyup', e => { keys[e.code] = 0; }); addEventListener('blur', () => { for (const k in keys) keys[k] = 0; joy.on = false; });
const ray = new THREE.Raycaster(), plane = new THREE.Plane(V3(0, 1, 0), 0);
const over = (el, x, y) => { if (el.dataset.on !== '1') return false; const b = el.getBoundingClientRect(); return x >= b.left && x <= b.right && y >= b.top && y <= b.bottom; };
const spot = g => g.x === 5 && g.y === 9 ? [5, 10.45] : g.x === L.rack.x && g.y === L.rack.y ? [7.3, 9.75] : [g.x, g.y];
// tap to walk finds a way round fires, racks and walls: breadth-first over a 25 cm grid, then straightened
function route(ax, ay, bx, by) {
  const S = .25, W0 = 42, N = W0 * 59, O = G.obstacles(), free = (x, y, m = .27) => y >= G.minY(x) - .01 && O.every(([ox, oy, r, ox1]) => Math.hypot(x - (ox1 === undefined ? ox : clamp(x, ox, ox1)), y - oy) >= r + m);
  const clear = (x0, y0, x1, y1) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / .1); for (let i = 1; i < n; i++) if (!free(lerp(x0, x1, i / n), lerp(y0, y1, i / n), .23)) return false; return true; };
  if (clear(ax, ay, bx, by)) return [[bx, by]];
  const cell = (x, y) => clamp(Math.round(x / S), 0, W0 - 1) + clamp(Math.round(y / S), 5, 58) * W0, px = c => [c % W0 * S, Math.floor(c / W0) * S], near = c => { if (free(...px(c))) return c; let b = c, m = 1e9; for (let n = 5 * W0; n < N; n++) { const [x, y] = px(n), d = Math.hypot(x - ax, y - ay); if (d < m && n % W0 && n % W0 < 41 && free(x, y)) { m = d; b = n; } } return b; }, a = near(cell(ax, ay)), from = new Int32Array(N).fill(-1), q = [a]; from[a] = a; let best = a, bd = 1e9;
  for (let i = 0; i < q.length; i++) { const c = q[i], [x, y] = px(c), d = Math.hypot(x - bx, y - by); if (d < bd - 1e-6) { bd = d; best = c; } if (d < .2) break; const cx = c % W0, cy = Math.floor(c / W0); for (const [i1, j1] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) { const nx = cx + i1, ny = cy + j1; if (nx < 1 || nx > 40 || ny < 5 || ny > 58) continue; const n = nx + ny * W0; if (from[n] < 0 && free(nx * S, ny * S)) { from[n] = c; q.push(n); } } }
  const P = []; for (let c = best; c !== a; c = from[c]) P.unshift(px(c)); if (!free(ax, ay)) P.unshift(px(a)); if (free(bx, by, .2)) P.push([bx, by]); const out = []; let cx = ax, cy = ay; for (let i = 0; i < P.length;) { let j = P.length - 1; while (j > i && !clear(cx, cy, ...P[j])) j--; out.push(P[j]); [cx, cy] = P[j]; i = j + 1; } return out;
}
function go(x, y, next) { walkTo = { path: route(G.player.x, G.player.y, x, y), t: 0, next }; }
function tap(x, y) {
  if (!started || ui.end) return;
  // a tap on a card or a sign means "go there"
  if (G.choice && !G.choice.done) for (const [el, T, s] of [[lbl.cw, L.travW, 1], [lbl.ch, L.travH, -1]]) if (over(el, x, y)) { const to = [T.x + s * .4, T.y + .95]; return G.player.ember ? go(...to) : go(5, 10.45, to); }
  if (G.pad && over(lbl.pad, x, y)) return go(G.pad.x, G.pad.y); if (W.actOn && over(lbl.clear, x, y)) return go(W.actOn.x, W.actOn.y);
  if (+lbl.edge.style.opacity) { const b = lbl.edge.getBoundingClientRect(), g = guide(); if (g && Math.hypot(b.left + b.width / 2 - x, b.top + b.height / 2 - y) < 34) return go(...spot(g)); }
  ray.setFromCamera(new THREE.Vector2(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1), camera); if (ray.ray.intersectPlane(plane, T0)) { go(clamp(T0.x + 5, .1, 10.2), clamp(T0.z + 9, 1.2, 14.6)); W.parts.add({ x: T0.x, y: .1, z: T0.z, s0: .05, s1: .5, life: .4, a: .6, r: 1, gr: .7, b: .5, k: 1 }); } }
function readInput(dt) {
  let x = 0, y = 0; if (joy.on && joy.moved) { x = (joy.x - joy.x0) / 46; y = (joy.y - joy.y0) / 46; const l = Math.hypot(x, y); if (l < .14) x = y = 0; }
  if (keys.KeyA || keys.ArrowLeft) x -= 1; if (keys.KeyD || keys.ArrowRight) x += 1; if (keys.KeyW || keys.ArrowUp) y -= 1; if (keys.KeyS || keys.ArrowDown) y += 1;
  if (x || y) { const c = Math.cos(cam.yaw), s = Math.sin(cam.yaw);[x, y] = [x * c + y * s, -x * s + y * c]; }
  else if (walkTo) { const P = G.player, w = walkTo.path[0]; walkTo.t += dt * SPEED; const last = walkTo.path.length < 2, dx = w ? w[0] - P.x : 0, dy = w ? w[1] - P.y : 0, d = Math.hypot(dx, dy); if (d < (last ? .16 : .22)) { walkTo.t = 0; walkTo.path.shift(); if (!walkTo.path.length) { const n = walkTo.next; walkTo = null; if (n) go(...n); } } else if (walkTo.t > 6) walkTo = null; else { const m = last ? Math.min(1, d * 2.6 + .2) : 1; x = dx / d * m; y = dy / d * m; } }
  inp.x = x; inp.y = y;
}

// ------------------------------------------------ actors
const LOOK0 = ['p1', 'p3', 'p5', 'p2', 'p4', 'p6', 'p7', 'p8'], LOOK1 = ['c1', 'c2', 'c3', 'p7', 'c4', 'p5', 'c2', 'p2'];
class Cast {
  constructor() { this.m = new Map(); }
  get(id, key, scale) { let a = this.m.get(id); if (a && a.key !== key) { this.drop(id); const o = a; a = null; const n = this.make(id, key, scale); n.p.dir = o.p.dir; n.p.cur.set(o.p.cur); n.p.fresh = false; n.born = o.born; return n; } return a || this.make(id, key, scale); }
  make(id, key, scale) { const p = new Person(key, scale), a = { p, key, seen: 0, born: time }; scene.add(p.mesh); this.m.set(id, a); a.fresh = true; return a; }
  drop(id) { const a = this.m.get(id); if (!a) return; scene.remove(a.p.mesh); for (const t of a.p.att) scene.remove(t.obj); a.p.dispose(); this.m.delete(id); }
  clear() { for (const id of [...this.m.keys()]) this.drop(id); }
}
const sinkAt = (x, y) => { if (G.path !== 'water') return 0; const ps = G.phase === 'clay' ? [L.pool, L.pool2, L.pool3] : [L.pool]; let s = 0; for (const p of ps) { const r = Math.hypot((x - p.x) / (p.a - .1), (y - p.y) / (p.b - .1)); s = Math.max(s, smooth(1.05, .74, r)); } return s * .52; };
function drawPerson(a, x, y, dir, base, upper, sp, dt, o = {}) {
  const wx = X(x), wz = Z(y), sink = sinkAt(x, y); let h = H(wx, wz) - sink + (o.lift || 0); const p = a.p; if (a.fresh) { p.dir = dir; a.fresh = false; a.h = h; } a.h = lerp(a.h, h, Math.min(1, dt * 9)); a.seen = frame;
  p.pose(base, upper, sp, time, dt, o); p.place(wx, a.h, wz, dir, dt, o.turn);
  if (sp > .4 && p.step !== a.step) { a.step = p.step; if (sink > .1) { W.dropAt(wx, wz, .9); if (Math.random() < .7) splash(wx, .2, wz, 3); } else if (!sink && H(wx, wz) < 9 && y < 17) { if (GU.uPave.value < Math.hypot(wx, wz)) W.foot(wx, wz, p.dir, p.step % 2 ? 1 : -1); if (sp > 2 && Math.random() < .5) W.parts.add({ x: wx, y: .06, z: wz, vx: (Math.random() - .5) * .5, vy: .35, vz: .1, drag: 2, s0: .07, s1: .24, life: .6, a: .25, r: .85, gr: .62, b: .40 }); } }
  if (sink < .1 && nb < 60) { M4.makeScale(.42, 1, .36); M4.setPosition(wx, H(wx, wz) + .035, wz); W.blobs.setMatrixAt(nb++, M4); }
  return p;
}
let frame = 0, nb = 0, bubbles = [], pours = [], floats = [];
function splash(x, y, z, n) { for (let i = 0; i < n; i++) W.parts.add({ x, y, z, vx: (Math.random() - .5) * 1.6, vy: 1 + Math.random() * 1.4, vz: (Math.random() - .5) * 1.6, g: 5.5, s0: .035, s1: .015, life: .55, k: 3, a: .8, r: .82, gr: .96, b: 1, fade: .02 }); }
function sparkle(x, y, z, n = 10, col = [1, .75, .4]) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = .4 + Math.random() * .9; W.parts.add({ x, y, z, vx: Math.cos(a) * v, vy: .8 + Math.random() * 1.2, vz: Math.sin(a) * v, drag: 1.6, g: -.1, s0: .075, s1: .015, life: .9 + Math.random() * .5, k: 1, a: 1, r: col[0], gr: col[1], b: col[2], fade: .05 }); } }

function sash(p, col) { if (p.sashed) return; p.sashed = true; const g = new THREE.TorusGeometry(.235, .030, 6, 26); g.scale(1, 1.18, .74); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: col })); m.castShadow = true; scene.add(m); p.attach(m, 'chest', [0, .02, .01], (o, q) => { o.rotation.order = 'YXZ'; o.rotation.set(-.25 + q.cur[6] * .017, q.dir, .62); o.scale.setScalar(q.B.g * q.B.h / 1.62 * q.scale * .98); }); }

function actors(dt) {
  frame++; nb = 0; const S = W.signs, clayR = GU.uRing.value; S.begin();
  const inRing = (x, y) => G.phase === 'clay' || (G.phase === 'turning' && Math.hypot(X(x), Z(y)) < clayR);
  // player
  const P = G.player; { const a = people.get('player', inRing(P.x, P.y) ? 'healer2' : 'healer', 1.2); const pl = P.treating && P.still > .12 ? P.treating : null; let base = POSE.stand, up2 = null, o = { look: 8 }, dir = P.dir; const sp = P.speed > .25 ? P.speed : 0;
    if (P.ember) up2 = POSE.hold; else if (P.herbs > 0 && !G.has('runner') && !(pl && pl.cur && pl.cur.state === 'treat')) up2 = POSE.carry;
    if (pl && pl.cur && ['treat'].includes(pl.cur.state)) { dir = Math.atan2(pl.x - P.x, pl.y - P.y); if (G.path === 'water') { up2 = POSE.reach; o.work = 1; } else { base = POSE.care; o.work = 1; } }
    if (!started) { base = POSE.care; o.work = .5; dir = -Math.PI / 2; }
    if (P.act === 'clear') { up2 = POSE.reach; dir = Math.PI; o.work = 1; } if (P.act === 'hand') { up2 = POSE.talk; dir = -1.9; }
    if (G.choice && G.choice.hold) { const T = G.choice.hold === 'water' ? L.travW : L.travH; if (P.still > .1) dir = Math.atan2(T.x - P.x, T.y - P.y); }
    people.player = drawPerson(a, P.x, P.y, dir, base, up2, sp, dt, o); a.p.dirOut = dir; }
  const pp = people.player;
  // who is drawn: at most 24
  const maxQ = 8; let budget = 24 - 1 - G.helpers.length - (G.choice ? 2 : 0);
  const treatAll = []; for (const pl of G.places) { if (pl.cur) treatAll.push([pl.cur, pl]); if (pl.next) treatAll.push([pl.next, pl]); }
  budget -= treatAll.length; const nq = Math.min(maxQ, G.waiting.length, Math.max(3, budget - 4)); budget -= nq;
  const look = p => { const ring = inRing(p.x, p.y) || p.kind === 'visitor'; if (ring) p.clay = 1; return (p.clay ? LOOK1 : LOOK0)[p.look % 8]; };
  const base4 = p => p.kind === 'shopper' ? null : needPose(p.need);
  G.waiting.slice(0, nq).forEach((p, i) => {
    const a = people.get(p.id, look(p)); let d = p.dir, b = POSE.stand, u = base4(p), o = { limp: p.need !== 1, look: 26 }; const still = p.v < .2;
    if (still) { const [fx, fy] = i ? [G.waiting[i - 1].x, G.waiting[i - 1].y] : [L.fire.x - 1.5, L.fire.y - 1]; d = Math.atan2(fx - p.x, fy - p.y); d = lerp(d, .35, .45); if (i > 1 && p.idle > .70 && p.kind !== 'shopper') { b = POSE.sit; if (p.need === 3) u = null; else u = null; } if (p.kind === 'shopper') { u = POSE.jug; if (G.path === 'herb' && i % 2) o.bounce = .5; } if (G.path === 'herb' && p.kind !== 'shopper' && (i + Math.floor(time / 4)) % 3 === 0) u = POSE.talk; }
    drawPerson(a, p.x, p.y, d, b, u, p.v, dt, o); if (p.kind === 'shopper') basket(a, p);
    if (i < 5) { const y = a.p.world('head', [0, .40, 0], T0); S.put(T0.x, T0.y + .12, T0.z, i === 0 ? .27 : .215, p.kind === 'shopper' ? 4 : p.need, -1, clamp((time - a.born) * 2)); }
  });
  for (const [p, pl] of treatAll) {
    const a = people.get(p.id, look(p)); let b = POSE.stand, u = null, d = p.dir, o = { look: 10 }; const seated = ['settle', 'need', 'treat', 'block'].includes(p.state), sp = seated ? 0 : p.state === 'toPlace' || Math.hypot(p.x - pl.wx, p.y - pl.wy) > .1 ? 3 : 0;
    if (seated) { if (G.path === 'water') { u = p.state === 'treat' && p.prog > .55 ? POSE.stand : POSE.soak; if (p.prog > .55) u = null, b = POSE.soak; d = p.id % 2 ? .5 : -.35; o.lift = Math.sin(time * 1.6 + p.id) * .03; if (Math.random() < dt * 1.1) W.dropAt(X(p.x), Z(p.y), .7); } else if (p.kind === 'shopper') { b = POSE.stand; u = POSE.jug; d = .2; } else { b = POSE.sit; d = .12; if (p.prog < .5 && p.need < 3) { u = null; } } }
    else { u = base4(p); if (sp === 0) d = Math.atan2(pl.x - p.x, pl.y - p.y); }
    drawPerson(a, p.x, p.y, d, b, u, sp, dt, o); if (p.kind === 'shopper') basket(a, p);
    a.p.world('head', [0, .40, 0], T0); if (p === pl.cur) { const no = p.state === 'need' && pl.herbs < 1; S.put(T0.x, T0.y + .16, T0.z, no ? .30 + .03 * Math.sin(time * 8) : .30, p.kind === 'shopper' ? 4 : no ? 7 : p.need, no ? -1 : p.state === 'treat' || p.state === 'block' ? clamp(p.prog) : 0); }
    if (p.state === 'treat' && Math.random() < dt * 5) W.parts.add({ x: X(p.x) + (Math.random() - .5) * .7, y: .4, z: Z(p.y) + (Math.random() - .5) * .5, vy: .55, drag: .4, s0: .045, s1: .01, life: 1.2, k: 1, r: .55, gr: 1, b: .72, a: .9 });
  }
  // happy people on their way out
  G.leaving.forEach((p, i) => { if (i < G.leaving.length - Math.max(2, budget)) return; const a = people.get(p.id, look(p)); const start = p.t < .5; let u = start ? POSE.cheer : p.t < 2.6 && p.id % 3 === 0 ? POSE.wave : null; if (p.jar) u = POSE.jug; drawPerson(a, p.x, p.y, start ? .25 : p.dir, POSE.stand, u, start ? 0 : 2.7, dt, { bounce: start ? 1.4 : .5, fast: 18, wave: 1 }); if (p.kind === 'shopper') basket(a, p); if (p.t < 1.15 && p.kind !== 'shopper') { a.p.world('head', [0, .45, 0], T0); S.put(T0.x, T0.y + .1 + p.t * .25, T0.z, .27, 5, -1, clamp((1.15 - p.t) * 4)); } });
  for (const p of G.shopLine) { const a = people.get(p.id, look(p)); drawPerson(a, p.x, p.y, p.dir, POSE.stand, POSE.jug, p.at ? 0 : 2.6, dt, {}); basket(a, p); }
  G.visitors.forEach((p, i) => { if (i >= Math.max(3, budget - 1)) return; const a = people.get(p.id, look(p)); const w = p.rest > 0; drawPerson(a, p.x, p.y, w ? p.dir + Math.sin(p.id) * .5 : p.dir, POSE.stand, w ? (p.id + Math.floor(time / 3)) % 3 ? POSE.talk : POSE.wave : null, w ? 0 : p.speed * .75, dt, { wave: 1, bounce: G.sinceClay < 6 ? .7 : 0 }); });
  // helpers
  for (const h of G.helpers) {
    const a = people.get(h.id, h.id); if (h.id === 'runner') { drawPerson(a, h.x, h.y, h.dir, POSE.stand, h.wait > .1 && h.v === 0 ? POSE.reach : null, h.v, dt, {}); if (!a.back) { a.back = 1; const b = model('herbbasket', { s: .92 }); scene.add(b); a.p.attach(b, 'chest', [0, -.16, -.30]); } }
    else { let b = POSE.stand, u = null, o = {}; if (h.v < .1) { if (G.path === 'water') { u = h.work ? POSE.reach : POSE.jug; o.work = h.work; } else if (h.work) { b = POSE.care; o.work = 1; } else b = POSE.kneel; } drawPerson(a, h.x, h.y, h.dir, b, u, h.v, dt, o); if (G.has('train')) sash(a.p, '#E8674A'); }
  }
  // the two travellers
  if (G.choice) for (const [q, T, key, thing] of [['water', L.travW, 'travW', 'jug'], ['herb', L.travH, 'travM', 'herbbasket']]) {
    const Ch = G.choice, st = people.trav[q] ||= { x: T.x + (q === 'water' ? -.2 : 1.2), y: -7.5, d: 0 }; const a = people.get(key, key, 1.2); if (!a.thing) { a.thing = model(thing, { s: q === 'water' ? 1.0 : .82 }); scene.add(a.thing); a.p.attach(a.thing, 'hands', q === 'water' ? [0, -.18, .06] : [0, -.17, .12]); }
    let u = POSE.jug, sp = 0, d = q === 'water' ? .55 : -.55, o = { look: 12 };
    const walk = (x, y, v) => { const dx = x - st.x, dy = y - st.y, l = Math.hypot(dx, dy); if (l < v * dt) { st.x = x; st.y = y; return false; } st.x += dx / l * v * dt; st.y += dy / l * v * dt; d = Math.atan2(dx, dy); sp = v; return true; };
    if (!Ch.done) { const k = smooth(0, 4, Ch.t); const oy = st.y; const ny = lerp(-7.5, T.y, clamp(Ch.t / 4)); st.x = lerp(T.x + (q === 'water' ? -.2 : 1.2), T.x, k); st.y = ny; sp = Ch.t < 4 ? (ny - oy) / Math.max(dt, .001) : 0; if (Ch.t < 4) d = 0; else { const pd = Math.atan2(P.x - T.x, P.y - T.y); d = lerp(d, pd, .6); if (Ch.hold === q) { u = POSE.cheer; o.wave = 1; } else if (Math.floor(time * .5) % 3 === 0) u = POSE.jug; } }
    else if (Ch.done === q) { const [hx, hy] = q === 'water' ? [7.4, 4.3] : [7.35, 2.5]; if (!walk(hx, hy, 2.2)) { d = q === 'water' ? -1.2 : -.3; u = Math.floor(time * .4) % 2 ? POSE.jug : POSE.reach; } }
    else { if (Ch.doneT < 1.6) { u = POSE.wave; o.wave = 1; } else if (!st.gone) { if (!walk(q === 'water' ? 1.5 : 10.5, -24, 2.9)) st.gone = true; } if (st.gone) { if (people.m.has(key)) people.drop(key); continue; } }
    drawPerson(a, st.x, st.y, d, POSE.stand, u, Math.min(sp, 4), dt, o);
  }
  for (const [id, a] of people.m) if (a.seen !== frame) people.drop(id);
  W.blobs.count = nb; W.blobs.instanceMatrix.needsUpdate = true; S.end();
}
function basket(a, p) { if (!a.bk) { a.bk = model('basket', { s: .85 }); scene.add(a.bk); a.p.attach(a.bk, 'hands', [0, -.12, .10]); } if (p.jar && !a.jr) { a.jr = model('jarB', { s: 1.0 }); a.jr.position.y = .10; a.bk.add(a.jr); } }

// ------------------------------------------------ things: herbs, coins, ember, fire, ducks
let ni = 0; const YA = V3(0, 1, 0);
function bundle(x, y, z, s, ry = 0, rz = 0, sy = 1) { if (ni >= 48) return; EU.set(0, ry, rz); QT.setFromEuler(EU); M4.compose(T0.set(x, y, z), QT, T1.set(s, s * sy, s)); for (const b of W.bundle) b.setMatrixAt(ni, M4); ni++; }
function things(dt) {
  const P = G.player, pp = people.player; ni = 0;
  if (!G.path) {
    const n = G.has('herbs') ? 14 : 8, sz = G.has('herbs') ? 1.5 : 1.15; for (let i = 0; i < n; i++) { const top = i < n / 2, k = top ? i / (n / 2 - 1) : (i - n / 2) / (n / 2 - 1); bundle(X(L.rack.x) + lerp(-.86, .86, k), top ? 1.60 : 1.02, Z(L.rack.y) + (top ? .02 : .20), sz, i * 1.3, Math.PI + Math.sin(time * 1.4 + i) * .07); }
    G.places.forEach((pl, i) => { for (let j = 0; j < Math.min(pl.herbs, 6); j++) bundle(X(pl.x) - .98 + (j % 2) * .16, .04 + Math.floor(j / 2) * .10, Z(pl.y) + .36 - (j % 2) * .1, .72, j * 2, 1.35); });
  } else if (G.path === 'herb') for (let i = 0; i < 9; i++) bundle(X(5.2) - 2 + i * .5, 2.86 + (i % 2) * .03, Z(L.herbHouse.y) + 1.06, 1.35, i, Math.PI + Math.sin(time * 1.2 + i) * .08);
  if (P.herbs > 0 && pp) { pp.world('hands', [0, .02, .08], T1); const bx = T1.x, by = T1.y, bz = T1.z; for (let j = 0; j < P.herbs; j++) bundle(bx, by + j * .115 + Math.sin(time * 9 + j) * .006 * P.speed, bz, .95, pp.dir + j * .3, 1.5); }
  for (const b of W.bundle) { b.count = ni; b.instanceMatrix.needsUpdate = true; }
  // coins
  let nc = 0; const coin = (x, y, z, rx, ry, s = 1) => { if (nc >= 90) return; EU.set(rx, ry, 0); QT.setFromEuler(EU); M4.compose(T0.set(x, y, z), QT, T1.set(s, s, s)); W.coins.setMatrixAt(nc++, M4); };
  const cx = pp ? pp.x : 0, cz = pp ? pp.z : 0;
  for (const c of G.coinsOnGround) { const n = c.v <= 5 ? 3 : c.v <= 8 ? 4 : c.v <= 16 ? 6 : 8; for (let j = 0; j < n; j++) { const a = j * 2.4 + c.id, r = .07 + .05 * j ** .8, x = X(c.x) + Math.cos(a) * r, z = Z(c.y) + Math.sin(a) * r; const f = clamp(c.t * 2.6 - j * .10), hop = Math.sin(f * Math.PI) * .75 * (1 - f * .4); let y = .06 + (j % 3 === 2 ? .05 : 0) + hop; if (c.fly) { const q = clamp(c.fly * 1.25 - j * .035), e = q * q; coin(lerp(x, cx, e), lerp(y, 1.05, e) + Math.sin(q * Math.PI) * .9, lerp(z, cz, e), time * 9 + j, time * 5, 1 - .35 * e); } else coin(x, y + .10 * Math.max(0, Math.sin(time * 3.2 + j + c.id)) * (j === 0 ? 1 : 0), z, f < 1 ? f * 12 : -Math.PI / 2 + .12 * Math.sin(a), f < 1 ? j : a); } }
  pours = pours.filter(p => (p.t += dt) < .42); for (const p of pours) { const q = p.t / .42; coin(lerp(p.x, p.tx, q), lerp(1.05, .08, q) + Math.sin(q * Math.PI) * .95, lerp(p.z, p.tz, q), time * 14 + p.r, p.r, .95); }
  W.coins.count = nc; W.coins.instanceMatrix.needsUpdate = true;
  // fire
  const big = G.has('fire') ? 1 : 0, flare = G.phase === 'turning' ? Math.sin(clamp(G.transform / 1.6) * Math.PI) * 1.2 : 0; fireK = lerp(fireK, 1 + big * .85 + flare, Math.min(1, dt * 2.2)); const fl = .86 + .10 * Math.sin(time * 11) + .07 * Math.sin(time * 17.3) + .05 * Math.sin(time * 29);
  W.flames.children.forEach((f, i) => { W.flameM[i].uniforms.uS.value = f.userData.s * (.92 * fireK) * (.95 + .06 * Math.sin(time * 7 + i * 2)); }); const dk = 1 - day * .72;
  W.fireL.intensity = (13 + 20 * big + 40 * flare) * fl * (1 - day * .6); W.fireL.distance = 11 + big * 9; W.fireL.position.y = .9 + .4 * fireK; W.glow.scale.setScalar(1.7 * fireK); W.glow.material.uniforms.uA.value = .36 * fl * dk; W.pool.scale.setScalar(3.1 + 2.6 * (fireK - 1)); W.pool.material.uniforms.uA.value = .20 * fl * dk;
  if (Math.random() < dt * (9 + 10 * big)) { const a = Math.random() * 6.28, r = Math.random() * .25; W.parts.add({ x: Math.cos(a) * r, y: .5, z: Math.sin(a) * r, vx: (Math.random() - .4) * .5, vy: 1.3 + Math.random() * 1.2, vz: (Math.random() - .5) * .4, drag: .25, s0: .038, s1: .01, life: 1.4 + Math.random(), k: 1, r: 1, gr: .52, b: .16, a: 1, fade: .05 }); }
  if (Math.random() < dt * 3.5) W.parts.add({ x: (Math.random() - .5) * .2, y: 1.3 * fireK, z: 0, vx: .16, vy: .62, vz: -.05, s0: .16, s1: .75, life: 3.4, a: .10, r: .62, gr: .52, b: .50, vr: .3 });
  // drifting sand near the ground
  if (Math.random() < dt * (calm ? 1 : 5) * (1 - day)) W.parts.add({ x: -9 + Math.random() * 14, y: .15 + Math.random() * .3, z: -8 + Math.random() * 14, vx: 1.6 + Math.random(), vz: .5, s0: .3, s1: .9, life: 2.4, a: .085, r: .98, gr: .76, b: .52 });
  // ember
  const Ch = G.choice, E = W.ember; if (Ch && (!Ch.done || Ch.doneT < 1.1)) { E.visible = true; const q = smooth(.4, 2.2, Ch.t); if (Ch.done) { const T = Ch.done === 'water' ? L.pool : L.herbHouse, k = smooth(0, 1, Ch.doneT); E.position.lerpVectors(T0.set(X(P.x), 1.3, Z(P.y)), T1.set(X(T.x), .3, Z(T.y)), k); E.position.y += Math.sin(k * Math.PI) * 2.2; } else if (P.ember && pp) { pp.world('hands', [0, .12, .10], T0); E.position.lerp(T0, Math.min(1, dt * 14)); } else E.position.set(0, lerp(.7, 2.35, q) + Math.sin(time * 2.4) * .06, .2 * q);
    W.emberL.position.copy(E.position); W.emberL.intensity = 7 * q * (.9 + .1 * Math.sin(time * 13)); if (Math.random() < dt * 16) W.parts.add({ x: E.position.x, y: E.position.y, z: E.position.z, vx: (Math.random() - .5) * .3, vy: .5 + Math.random() * .4, vz: (Math.random() - .5) * .3, s0: .04, s1: .01, life: .9, k: 1, r: 1, gr: .5, b: .2 }); } else { E.visible = false; W.emberL.intensity = 0; }
  // rings and ghosts
  if (Ch && !Ch.done && Ch.t > 2.6) { W.makeGhosts(); W.ringW.visible = W.ringH.visible = Ch.open; const hq = Ch.hold, hk = Ch.holdT / SCENE.choice.hold; for (const [q, r, mt] of [['water', W.ringW, M.ghostW], ['herb', W.ringH, M.ghostH]]) { const on = hq === q; r.material.uniforms.uP.value = on || (people.lastHold === q) ? hk : 0; const g = W.ghost[q], want = !Ch.open ? .0 : on ? .46 : hq ? .14 : .36; mt.uniforms.uA.value = lerp(mt.uniforms.uA.value, want, Math.min(1, dt * 3)); g.visible = true; const s = .62 + (on ? .16 * smooth(0, 1, hk) : 0); g.scale.setScalar(lerp(g.scale.x === 1 ? .5 : g.scale.x, s, Math.min(1, dt * 4))); } if (hq) people.lastHold = hq; }
  else { W.ringW.visible = W.ringH.visible = false; if (W.ghost) for (const [q, mt] of [['water', M.ghostW], ['herb', M.ghostH]]) { mt.uniforms.uA.value = Math.max(0, mt.uniforms.uA.value - dt * 1.2); if (mt.uniforms.uA.value <= 0) W.ghost[q].visible = false; } }
  // pad
  const pad = G.pad; W.pad.visible = !!pad && started; if (pad) { const af = G.coins + pad.paid >= pad.cost, gy = H(X(pad.x), Z(pad.y)); W.pad.position.set(X(pad.x), gy, Z(pad.y)); const s = smooth(0, .4, G.t - pad.fresh), bg = pad.id === 'era' ? 1.25 : pad.id === 'mat' ? 1.15 : 1; W.pad.scale.setScalar(Math.max(.01, s * bg * (1 + (pad.pouring ? .03 * Math.sin(time * 30) : 0)))); const q = pad.paid / pad.cost; W.padM.uniforms.uP.value = q; W.padM.uniforms.uOn.value = af ? 1 : .25; const c = new THREE.Color(); for (let i = 0; i < 14; i++) { const lit = i / 14 < q; if (lit) c.setRGB(2.2, 1.7, 1.45); else if (af) c.setRGB(1.0, .74 + .1 * Math.sin(time * 3 + i * .45), .62); else c.setRGB(.78, .72, .68); W.pebbles.setColorAt(i, c); } W.pebbles.instanceColor.needsUpdate = true; }
  W.prints.visible = G.phase !== 'clay'; for (const m of W.small) m.visible = G.phase !== 'clay';
  W.outline.visible = !G.path && !G.has('mat') && !(pad && pad.id === 'mat'); W.mats[1].visible = G.has('mat') && !G.path;
  if (G.path) W.mats.forEach(m => { if (m.visible && m.scale.x > .02) { m.scale.x = Math.max(.02, m.scale.x - dt * 1.4); if (m.scale.x <= .03) m.visible = false; } });
  // water life
  if (G.path === 'water') {
    const mud = smooth(8, 52, G.mud); WU.uMud.value = lerp(WU.uMud.value, mud, Math.min(1, dt * 1.6)); const dk2 = G.muddy || G.has('drain'); W.ducks && W.ducks.forEach((d, i) => { if (!dk2) { if (d.visible && (d.userData.out = (d.userData.out || 0) + dt) > .1) { d.visible = false; d.userData.q = 0; } return; } d.userData.out = 0; if (!d.visible) { d.visible = true; d.userData.q = 0; } d.userData.q = Math.min(1, (d.userData.q || 0) + dt * .8); const p = G.has('drain') ? (G.phase === 'clay' ? L.pool3 : L.pond) : L.pool, a = time * (.32 + i * .07) + i * 2.1, k = G.has('drain') ? .55 : .72; const tx = X(p.x + Math.cos(a) * p.a * k), tz = Z(p.y + Math.sin(a) * p.b * k); if (d.userData.q < .05) d.position.set(tx + 2, 1.4, tz - 1); const ox = d.position.x, oz = d.position.z; d.position.lerp(T0.set(tx, .12 + .015 * Math.sin(time * 3 + i), tz), Math.min(1, dt * 2.2)); const mvx = d.position.x - ox, mvz = d.position.z - oz; if (Math.hypot(mvx, mvz) > 1e-4) d.rotation.y = Math.atan2(mvx, mvz); d.rotation.z = .06 * Math.sin(time * 4 + i); if (Math.random() < dt * .8) W.dropAt(d.position.x, d.position.z, .5); });
    if (Math.random() < dt * 9) { const f = W.fall; f && splash(f[0] + (Math.random() - .5) * .3, f[1], f[2], 1); if (Math.random() < .2) W.dropAt(f[0], f[2], .6); } if (G.upper && W.fall2 && Math.random() < dt * 14) splash(W.fall2[0] + (Math.random() - .5) * .8, W.fall2[1], W.fall2[2], 1);
  }
  if (G.path === 'herb') { for (const [x, y, s] of [[8.05, 4.35, 1], [2.2, 3.9, .7]]) if (Math.random() < dt * 3.4) W.parts.add({ x: X(x) + (Math.random() - .5) * .2, y: .8 * s, z: Z(y), vx: .10, vy: .55, s0: .13, s1: .6, life: 2.6, a: .20, r: .93, gr: .98, b: .86, vr: .4 }); if (Math.random() < dt * 1.7) W.parts.add({ x: X(2.6 + Math.random() * 5.4), y: 3.1, z: Z(2 + Math.random() * 3), vx: .3, vy: -.42, vz: .15, k: 2, s0: .075, s1: .07, life: 5, vr: 2.2, a: .95, r: .52 + Math.random() * .4, gr: .66, b: .20, floor: .05 }); }
}

// ------------------------------------------------ light and air: evening to morning
const EVE = { sun: V3(-.165, .092, -1), light: V3(-.50, .50, -.62), hor: C('#FFB873'), mid: C('#E79A80'), zen: C('#4A7698'), glow: C('#FF9A48'), cloud: C('#FFC79C'), ca: .85, sunC: C('#FFC48C'), sunI: 3.5, hS: C('#B8C0E2'), hG: C('#DC9466'), hI: 1.45, fC: C('#FFCDB0'), fI: 1.15, rim: C('#FFA85E'), fog: [15, .0185], sA: C('#C08450'), sB: C('#E2AF74') };
const MOR = { sun: V3(-.62, .52, -.62), light: V3(-.60, .74, -.10), hor: C('#D3EAF0'), mid: C('#74B8DE'), zen: C('#2A78BC'), glow: C('#FFE2AE'), cloud: C('#FFFFFF'), ca: .75, sunC: C('#FFEBC8'), sunI: 3.5, hS: C('#BFE0F5'), hG: C('#D9B083'), hI: 1.30, fC: C('#FFF0DC'), fI: .55, rim: C('#FFE6BC'), fog: [24, .0105], sA: C('#CDA06A'), sB: C('#EBCB98') };
function air(dt) {
  const target = G.phase === 'clay' ? 1 : G.phase === 'turning' ? smooth(1.2, 5.6, G.transform) : 0; day = target; const q = day, m = (a, b, o) => o.copy(a).lerp(b, q);
  U.uSun.value.copy(EVE.sun).lerp(MOR.sun, q).normalize(); m(EVE.hor, MOR.hor, U.uHor.value); m(EVE.mid, MOR.mid, U.uMid.value); m(EVE.zen, MOR.zen, U.uZen.value); m(EVE.glow, MOR.glow, U.uGlow.value).multiplyScalar(1 - .45 * q); m(EVE.cloud, MOR.cloud, U.uCloud.value); U.uCloudA.value = lerp(EVE.ca, MOR.ca, q); m(EVE.rim, MOR.rim, U.uRim.value).multiplyScalar(1 - .3 * q); U.uFog.value.set(lerp(EVE.fog[0], MOR.fog[0], q), lerp(EVE.fog[1], MOR.fog[1], q)); m(EVE.sA, MOR.sA, GU.uSandA.value); m(EVE.sB, MOR.sB, GU.uSandB.value);
  W.sun.color.copy(EVE.sunC).lerp(MOR.sunC, q); W.sun.intensity = lerp(EVE.sunI, MOR.sunI, q); W.hemi.color.copy(EVE.hS).lerp(MOR.hS, q); W.hemi.groundColor.copy(EVE.hG).lerp(MOR.hG, q); W.hemi.intensity = lerp(EVE.hI, MOR.hI, q); W.fill.color.copy(EVE.fC).lerp(MOR.fC, q); W.fill.intensity = lerp(EVE.fI, MOR.fI, q);
  T0.copy(EVE.light).lerp(MOR.light, q).normalize(); const r = W.sr, tx = Math.round(cam.tx * 2) / 2, tz = Math.round((cam.tz - 2.2) * 2) / 2; W.sun.target.position.set(tx, 0, tz); W.sun.position.set(tx, 0, tz).addScaledVector(T0, 34); W.fill.position.set(tx + 3, 7, tz + 14); W.fill.target.position.set(tx, 0, tz);
  // the ring that turns a camp into a town
  if (G.phase === 'turning') { const t = G.transform, rr = t < .9 ? -10 : Math.pow((t - .9) / 4.3, 1.25) * 32; GU.uRing.value = rr; GU.uPave.value = Math.min(9.6, Math.max(0, rr)); W.wall.visible = rr > 0 && rr < 31; if (rr > 0) { W.wall.scale.set(rr, 2.6 + rr * .05, rr); W.wall.material.uniforms.uA.value = .85 * (1 - smooth(18, 31, rr)); if (!calm) for (let i = 0; i < 2; i++) { const a = Math.random() * 6.28; W.parts.add({ x: Math.cos(a) * rr, y: .3, z: Math.sin(a) * rr, vy: 1.4 + Math.random(), s0: .09, s1: .02, life: 1, k: 1, r: 1, gr: .7, b: .35 }); } } }
  else { GU.uRing.value = -10; W.wall.visible = false; GU.uPave.value = G.phase === 'clay' ? 9.6 : 0; }
  const far = G.choice && G.choice.done; for (const k of ['water', 'herb']) { const l = W.lightsFar[k], on = far && G.path !== k; const c = on ? smooth(6, 9, G.choice.doneT) : 0; l.material.uniforms.uA.value = c * (.75 + .12 * Math.sin(time * 2)) * (1 - day * .75); l.visible = c > 0; if (on) l.position.set(...W.farPos(G.path)); }
}

// ------------------------------------------------ camera
function camera0() { return { tx: 0, ty: .8, tz: 0, dist: 9, pitch: 9, yaw: 0, fov: 50 }; }
function camUpdate(dt, snap) {
  const P = G.player, px = X(P.x), pz = Z(P.y), wide = camera.aspect > .8, Ch = G.choice; let t;
  const look = joy.on && joy.moved ? 0 : 0;
  if (!started) t = { tx: -.72, ty: 1.35, tz: -1.4, dist: wide ? 7.6 : 7.9, pitch: 8.5, yaw: .08 * Math.sin(time * .16) + .02, fov: 50, k: 1.5 };
  else {
    t = { tx: px * .62, ty: .55, tz: pz * .46 - 2.7, dist: 14.2, pitch: 23, yaw: -px * .016, fov: 56, k: 3.2 };
    if (Ch && !Ch.done && Ch.t > .4) { const q = P.ember; t = { tx: px * .45, ty: 1.55, tz: pz * .42 - 2.6, dist: q ? 14.4 : 15.2, pitch: 15.5, yaw: -px * .03, fov: 56, k: 1.8 }; if (Ch.hold) { const s = Ch.hold === 'water' ? -1 : 1; t = { tx: s * 1.75, ty: 1.9, tz: -6.4, dist: 13, pitch: 13.5, yaw: s * -.12, fov: 52, k: 1.6 }; } }
    if (Ch && Ch.done && G.phase !== 'turning' && G.phase !== 'clay') { t.dist = 14.8; t.pitch = 22.5; t.tz -= .5; if (Ch.doneT < 3.8) { const s = G.path === 'water' ? -1 : 1; t = { tx: s * .2, ty: 1.2, tz: -4.6, dist: 12.8, pitch: 19, yaw: s * -.14 + s * .05 * Ch.doneT, fov: 54, k: 1.6 }; } }
    if (G.phase === 'turning') { const q = G.transform / 6; t = { tx: 0, ty: 1.4, tz: -2.4, dist: lerp(11, 22, smooth(.05, .9, q)), pitch: lerp(13, 27, smooth(.1, .9, q)), yaw: Math.sin(q * Math.PI) * -.42, fov: 56, k: 2.4 }; }
    if (G.phase === 'clay') { const e = smooth(0, 6, G.sinceClay); t.dist = lerp(21, 16, e); t.pitch = lerp(27, 22, e); t.ty = 1.3; t.tz = pz * .45 - lerp(2.6, 4.4, e); if (ui.end) { t.dist = 22; t.pitch = 21; t.tz -= 1.4; t.yaw = Math.sin(time * .1) * .12; } }
  }
  if (wide) { t.dist *= started ? innerHeight < 560 ? .72 : .86 : 1; t.tx *= .6; }
  if (shotLock) Object.assign(t, shotLock);
  const k = snap ? 1 : 1 - Math.exp(-dt * t.k); for (const q of ['tx', 'ty', 'tz', 'dist', 'pitch', 'yaw', 'fov']) cam[q] = lerp(cam[q], t[q], q === 'tx' || q === 'tz' ? Math.min(1, k * 1.25) : k);
  const a = cam.pitch * Math.PI / 180, sway = calm ? 0 : .06 * Math.sin(time * .5); camera.position.set(cam.tx + Math.sin(cam.yaw) * Math.cos(a) * cam.dist + sway, cam.ty + Math.sin(a) * cam.dist + sway * .5, cam.tz + Math.cos(cam.yaw) * Math.cos(a) * cam.dist); camera.position.y = Math.max(camera.position.y, H(camera.position.x, camera.position.z) + .6); camera.lookAt(cam.tx, cam.ty, cam.tz); if (Math.abs(camera.fov - cam.fov) > .01) { camera.fov = cam.fov; camera.updateProjectionMatrix(); } camera.updateMatrixWorld(); U.uSunV.value.copy(U.uSun.value).transformDirection(camera.matrixWorldInverse);
}

// mirror picture for the water (HD only)
const mcam = new THREE.PerspectiveCamera(), rp = new THREE.Plane(), clipP = new THREE.Vector4(), qv = new THREE.Vector4(); let hideForMirror = [];
function mirror() {
  const h = .15; mcam.fov = camera.fov; mcam.aspect = camera.aspect; mcam.near = camera.near; mcam.far = camera.far; mcam.position.copy(camera.position); mcam.position.y = 2 * h - camera.position.y; mcam.up.set(0, -1, 0); mcam.lookAt(cam.tx, 2 * h - cam.ty, cam.tz); mcam.updateMatrixWorld(); mcam.projectionMatrix.copy(camera.projectionMatrix);
  WU.uRM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(mcam.projectionMatrix).multiply(mcam.matrixWorldInverse);
  rp.set(V3(0, 1, 0), -h - .02).applyMatrix4(mcam.matrixWorldInverse); clipP.set(rp.normal.x, rp.normal.y, rp.normal.z, rp.constant); const p = mcam.projectionMatrix; qv.set((Math.sign(clipP.x) + p.elements[8]) / p.elements[0], (Math.sign(clipP.y) + p.elements[9]) / p.elements[5], -1, (1 + p.elements[10]) / p.elements[14]); clipP.multiplyScalar(2 / clipP.dot(qv)); p.elements[2] = clipP.x; p.elements[6] = clipP.y; p.elements[10] = clipP.z + 1; p.elements[14] = clipP.w; mcam.projectionMatrixInverse.copy(p).invert();
  const hide = [W.land, W.signs.mesh, W.parts.mesh, W.blobs, W.prints, W.pool, W.glow, W.sky, W.pad, W.arrow]; for (const k in W.groups) for (const m of W.groups[k].children) if (m.userData.water && m.visible) hide.push(m); if (W.ghost) hide.push(W.ghost.water, W.ghost.herb); const was = hide.map(m => m.visible); hide.forEach(m => m.visible = false);
  const sv = U.uSunV.value.clone(); U.uSunV.value.copy(U.uSun.value).transformDirection(mcam.matrixWorldInverse); const au = renderer.shadowMap.autoUpdate, tm = renderer.toneMapping; renderer.shadowMap.autoUpdate = false; renderer.toneMapping = THREE.NoToneMapping; renderer.setRenderTarget(rt); renderer.setClearColor(T2.copy(U.uMid.value).lerp(U.uHor.value, .55), 1); renderer.clear(); renderer.render(scene, mcam); renderer.setRenderTarget(null); renderer.shadowMap.autoUpdate = au; renderer.toneMapping = tm; U.uSunV.value.copy(sv); hide.forEach((m, i) => m.visible = was[i]); WU.uRA.value = .85;
}
const T2 = new THREE.Color();

// ------------------------------------------------ words on top
const lbl = { pad: $('#pad'), clear: $('#act'), more: $('#more'), cw: $('#cw'), ch: $('#ch'), edge: $('#edge') };
function at(el, x, y, z, show, o = {}) { if (!show) { if (el.dataset.on !== '0') { el.dataset.on = '0'; el.style.opacity = 0; el.style.visibility = 'hidden'; } return; } T0.set(x, y, z).project(camera); if (T0.z > 1) return at(el, 0, 0, 0, false); const w = innerWidth, h = innerHeight; let sx = (T0.x * .5 + .5) * w, sy = (-T0.y * .5 + .5) * h; const hw = (el.offsetWidth || 100) / 2 + 6; sx = clamp(sx, hw + (o.l || 0), w - hw - (o.r || 0)); if (o.below) sy += el.offsetHeight + 2; sy = clamp(sy, (o.top || 90) + el.offsetHeight, h - (ui.hint ? 80 : 14)); el.style.transform = `translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px) translate(-50%,-100%)`; if (el.dataset.on !== '1') { el.dataset.on = '1'; el.style.opacity = 1; el.style.visibility = 'visible'; } }
let toastT = 0, toastQ = []; function toast(s, t = 3) { toastQ.push([s, t]); if (toastQ.length > 3) toastQ.shift(); }
function news(s, t) { toastQ = []; toastT = 0; toast(s, t); }
function float(x, y, z, s, cls = '') { const e = document.createElement('div'); e.className = 'fl ' + cls; e.textContent = s; $('#fls').append(e); floats.push({ e, x, y, z, t: 0, say: cls === 'say', w: e.offsetWidth / 2 + 6 }); if (floats.length > 9) { floats[0].e.remove(); floats.shift(); } }
const coinHtml = '<i class="coin"></i>'; let lastPad = '', lastCoins = -1, praise = 0;
function hintNow() {
  if (!started) return ''; const Ch = G.choice; if (Ch && !Ch.done) return Ch.open ? (G.player.ember ? 'Take the ember to one of them' : 'Pick up the ember') : '';
  if (G.phase === 'camp' && !ui.firstHeal) return !ui.firstPut && G.player.herbs === 0 ? 'Bring herbs to the mat' : ui.firstPut || G.player.herbs ? (ui.firstPut ? 'Now help her' : 'Bring herbs to the mat') : ''; return '';
}
const cardOn = () => $('#card').classList.contains('on');
function hud(dt) {
  const c = Math.floor(G.coins + 1e-6); if (c !== lastCoins) { $('#coins b').textContent = c; if (c > lastCoins) { $('#coins').classList.remove('pop'); void $('#coins').offsetWidth; $('#coins').classList.add('pop'); } lastCoins = c; }
  const p = G.pad; if (p) { const left = Math.ceil(p.cost - p.paid - 1e-6), af = G.coins >= p.cost - p.paid, k = p.label + left + af; if (k !== lastPad) { lastPad = k; lbl.pad.innerHTML = `<span>${p.label}</span><span class="cost">${coinHtml}${left}</span>`; lbl.pad.className = 'tag' + (af ? ' ok' : '') + (p.id === 'era' ? ' era' : ''); } }
  const mt = p && p.id === 'mat'; at(lbl.pad, p ? X(p.x) : 0, mt ? .25 : .02, p ? Z(p.y) + (mt ? -.75 : .85) : 0, !!p && started && !ui.end && G.phase !== 'turning' && !cardOn(), { top: 60, below: !mt });
  const wa = G.path === 'water' && G.muddy && !G.has('drain'), ha = G.path === 'herb' && G.canHand && !G.has('stall') && G.phase === 'trouble', A = wa ? L.clear : L.jars, q = wa ? G.mudClear / 2 : G.hand; if (wa || ha) { const s = wa ? 'Clear the pool' : 'Hand out jars'; if (lbl.clear.dataset.s !== s) { lbl.clear.dataset.s = s; lbl.clear.querySelector('span').textContent = s; } lbl.clear.style.setProperty('--p', (q * 100).toFixed(0) + '%'); } at(lbl.clear, X(A.x), .02, Z(A.y) + .35, (wa || ha) && !ui.end, { top: 100, below: 1 }); W.actOn = wa || ha ? A : null;
  if (wa || ha) { // two signs never sit on top of each other: this one moves up
    const a = lbl.clear, up = ui.up || 0, A1 = a.getBoundingClientRect(), B1 = lbl.pad.getBoundingClientRect(), bot = A1.bottom + up, hit = lbl.pad.dataset.on === '1' && A1.left < B1.right + 6 && B1.left < A1.right + 6 && A1.top + up < B1.bottom + 6 && B1.top < bot + 6;
    ui.up = hit ? bot - B1.top + 6 : 0; a.style.marginTop = -ui.up + 'px';
  }
  const more = G.waiting.length - 8; if (more > 0) { lbl.more.textContent = '+' + more; const w = G.waiting[7]; at(lbl.more, X(w.x) - .3, H(X(w.x), Z(w.y)) + 2.5, Z(w.y) - 1, !ui.end, { top: 100 }); } else at(lbl.more, 0, 0, 0, false);
  const Ch = G.choice, co = Ch && Ch.open && !Ch.done && !ui.end; const low = innerHeight < 560 && innerWidth > innerHeight, sx = low ? 2.6 : 0, sy = low ? 1.2 : 2.75; at(lbl.cw, X(L.travW.x) - sx, sy, Z(L.travW.y), co, { r: innerWidth / 2 - 6, top: 96 }); at(lbl.ch, X(L.travH.x) + sx, sy, Z(L.travH.y), co, { l: innerWidth / 2 - 6, top: 96 }); if (co) { const m = Math.max(+lbl.cw.style.transform.split(',')[1].slice(0, -3).split('px')[0], +lbl.ch.style.transform.split(',')[1].slice(0, -3).split('px')[0]); for (const e of [lbl.cw, lbl.ch]) { const a = e.style.transform.split(','); a[1] = m.toFixed(1) + a[1].slice(a[1].indexOf('px')); e.style.transform = a.join(','); } lbl.cw.classList.toggle('dim', Ch.hold === 'herb'); lbl.ch.classList.toggle('dim', Ch.hold === 'water'); lbl.cw.classList.toggle('hot', Ch.hold === 'water'); lbl.ch.classList.toggle('hot', Ch.hold === 'herb'); }
  const h = ui.end ? '' : hintNow(); if (ui.hint !== h) { ui.hint = h; $('#hint').textContent = h; $('#hint').classList.toggle('on', !!h); } document.body.classList.toggle('turning', G.phase === 'turning'); document.body.classList.toggle('fork', !!co);
  toastT -= dt; if (toastT <= 0) { const n = toastQ.shift(); if (n) { $('#toast').textContent = n[0]; $('#toast').classList.add('on'); toastT = n[1]; } else $('#toast').classList.remove('on'); }
  floats = floats.filter(f => { f.t += dt; T0.set(f.x, f.y + f.t * .9, f.z).project(camera); f.e.style.transform = `translate(${clamp((T0.x * .5 + .5) * innerWidth, f.w, innerWidth - f.w).toFixed(1)}px,${((-T0.y * .5 + .5) * innerHeight).toFixed(1)}px) translate(-50%,-50%)`; f.e.style.opacity = clamp((1.3 - f.t) * 3) * clamp(f.t * 9); if (f.t > 1.3) { f.e.remove(); return false; } return true; });
  // joystick
  const j = $('#joy'); if (joy.on && joy.moved) { j.style.opacity = 1; j.style.transform = `translate(${joy.x0}px,${joy.y0}px)`; j.firstElementChild.style.transform = `translate(${joy.x - joy.x0}px,${joy.y - joy.y0}px)`; } else j.style.opacity = 0;
  // pointer to the next step
  const g = started && !ui.end ? guide() : null; W.arrow.visible = !!g && started && !ui.end; if (g) { const gy = g.h ?? 1.9; W.arrow.position.set(X(g.x), gy + .14 * Math.sin(time * 4.2), Z(g.y)); W.arrow.rotation.y = time * 1.6; T0.set(X(g.x), .4, Z(g.y)).project(camera); const off = Math.abs(T0.x) > .96 || T0.y < -.98 || T0.y > .95; lbl.edge.style.opacity = off ? 1 : 0; if (off) { const x = clamp(T0.x, -.88, .88), y = clamp(T0.y, g.sign ? -.55 : -.8, .7) + (g.sign ? 100 / innerHeight : 0), a = Math.atan2(-(T0.y - y) || 0, T0.x - x) * 57.3; lbl.edge.style.transform = `translate(${(x * .5 + .5) * innerWidth - 22}px,${(-y * .5 + .5) * innerHeight - 22}px) rotate(${a}deg)`; } } else lbl.edge.style.opacity = 0;
}
function guide() {
  const P = G.player, p = G.pad, Ch = G.choice; if (Ch && !Ch.done) return Ch.open && !P.ember ? { x: 5, y: 9, h: 3.3 } : null;
  if (p && (G.coins >= p.cost - p.paid || (p.on && p.paid > 0 && G.coins > 0))) return p.on ? null : { x: p.x, y: p.y, h: 2.15, sign: 1 }; // never lure anyone off a pad while they pay
  if (G.phase === 'camp' && !G.has('runner')) { const pl = G.places.find(q => q.herbs < 1) || (!ui.firstPut ? G.places[0] : null); if (pl && P.herbs === 0) return { x: L.rack.x, y: L.rack.y, h: 2.35 }; if (pl) return { x: pl.x, y: pl.y, h: 2.3 }; if (!G.has('helper')) { const m = G.places[0]; if (Math.hypot(P.x - m.x, P.y - m.y) > 1.45) return { x: m.x, y: m.y, h: 2.3 }; } }
  if (W.actOn) return { x: W.actOn.x, y: W.actOn.y, h: 2.0, sign: 1 }; return null;
}

// ------------------------------------------------ what happens
const PR = ['Better!', 'Thank you!', 'Oh, nice.'];
function events() {
  for (const e of G.ev) {
    if (e.type === 'healed') { ui.firstHeal = true; const x = X(e.x), z = Z(e.y); sparkle(x, .9, z, 9, [.6, 1, .75]); if (praise++ % 4 === 0 && G.phase !== 'choice' && !cardOn() && !floats.some(f => f.say)) float(x, 2.3, z, PR[(praise >> 2) % 3], 'say'); snd.play('heal'); if (G.path === 'water') { splash(x, .2, z, 8); W.dropAt(x, z, 1); } }
    if (e.type === 'sit' && G.path === 'water') { splash(X(e.x), .2, Z(e.y), 9); W.dropAt(X(e.x), Z(e.y), 1.2); snd.play('splash'); }
    if (e.type === 'pick') snd.play('pick', e.n); if (e.type === 'put') { ui.firstPut = true; snd.play('put'); }
    if (e.type === 'dry') float(X(e.x), 2.2, Z(e.y), 'No herbs', 'say');
    if (e.type === 'coin') { snd.play('coin'); ui.plus = (ui.plus || 0) + e.v; }
    if (e.type === 'pour') { if (time - (ui.lp || 0) > .045) { ui.lp = time; const p = people.player, d = G.pad; if (p && d) pours.push({ x: p.x, z: p.z, tx: X(d.x) + (Math.random() - .5) * .6, tz: Z(d.y) + (Math.random() - .5) * .6, t: 0, r: Math.random() * 9 }); snd.play('pour', e.q); } }
    if (e.type === 'buy' && !e.quiet) { const pd = L.pads[e.id]; const x = X(pd[0]), z = Z(pd[1]); sparkle(x, .3, z, 26, [1, .66, .38]); for (let i = 0; i < 8; i++) W.parts.add({ x, y: .1, z, vx: Math.cos(i * .8) * 1.5, vy: .4, vz: Math.sin(i * .8) * 1.5, drag: 2, s0: .16, s1: .6, life: .9, a: .3, r: .9, gr: .66, b: .42 }); snd.play('buy'); if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) try { navigator.vibrate(18); } catch (_) { } }
    if (e.type === 'buy') {
      if (e.id === 'helper' && !e.quiet) news('She learns by watching you.', 3); if (e.id === 'runner' && !e.quiet) news('It runs without you now.', 3);
      if (e.id === 'drain') { W.makeAnswer('water'); W.raise('waterA', 0, .22); W.repaint(paintState()); if (!e.quiet) news('Clear again. The ducks approve.', 3.4); }
      if (e.id === 'stall') { W.makeAnswer('herb'); W.raise('herbA', 0, .2); if (!e.quiet) news('A line for shopping. A line for help.', 3.4); }
      if (e.id === 'era') startTurn(); if (e.id === 'upper') { W.makeUpper(G.path); W.raise(G.path + 'U', 0, .35); snd.play('rise'); }
    }
    if (e.type === 'open') { if (innerHeight < 720) toastT = 0, $('#toast').classList.remove('on'); else news('Two travellers. One ember.', 3.2); snd.play('open'); }
    if (e.type === 'ember') snd.play('ember');
    if (e.type === 'chosen') { build(e.path); news('They will build it over there.', 3.6); snd.play('chosen'); }
    if (e.type === 'trouble') { news('Every cure brings a new problem.', 3); toast(e.path === 'water' ? '! The ducks moved in!' : '! Everybody wants some!', 3); snd.play('trouble'); }
    if (e.type === 'cleared') { sparkle(X(4.6), .4, Z(3.8), 24, [.6, .9, 1]); snd.play('splash'); }
    if (e.type === 'handed') { sparkle(X(e.x), 1.2, Z(e.y), 12, [.8, 1, .5]); snd.play('coin'); }
    if (e.type === 'clay') { $('#card').classList.add('on'); setTimeout(() => $('#card').classList.remove('on'), 2600 / Math.max(1, SPEED * .6)); $('#skipT').classList.remove('on'); W.instant(G.path + 'T'); W.repaint(paintState()); }
    if (e.type === 'end') showEnd();
  }
  if (ui.plus && time - (ui.pt || 0) > .34) { const p = people.player; ui.pt = time; if (p) float(p.x + .25 + ((ui.pk = (ui.pk || 0) + 1) % 3) * .28, 2.45, p.z, '+' + ui.plus, 'plus'); ui.plus = 0; }
  G.ev.length = 0;
}
const paintState = () => ({ path: G.path, drain: G.has('drain'), clay: G.phase === 'clay' || G.phase === 'turning' });
function build(path, now) { housePath = path; W.makeHouse(path); W.makeFar(path); if (now) { W.instant(path); W.instant('far'); } else { W.raise(path, .55, .16); W.raise('far', 6.5, .3); } W.groups.camp.visible = false; W.repaint(paintState()); for (const k in W.grassM) W.grassM[k].visible = k === 'dry' || k === path; }
function startTurn() { W.makeTown(G.path); const d0 = m => { const r = Math.hypot(m.position.x, m.position.z); return .9 + 4.3 * Math.pow(Math.min(r, 31) / 32, .8); }; W.raise(G.path + 'T', 0, 0, d0); W.repaint(paintState()); W.range(15); $('#skipT').classList.add('on'); snd.play('era'); }
function showEnd() { if (ui.end || ui.kept) return; ui.end = true; $('#endT').textContent = G.path === 'water' ? 'You built The Water Town.' : 'You built The Herb Town.'; $('#end').classList.add('on'); document.body.classList.add('ended'); snd.play('era'); }

// ------------------------------------------------ runs
function reset(go, coins) {
  if (people) people.clear(); if (W) { scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); }); W.sun.shadow.dispose(); W.pt.dispose(); scene.clear(); }
  floats.forEach(f => f.e.remove()); floats = []; pours = []; toastQ = []; toastT = 0; joy.on = false; walkTo = null; lastPad = ''; lastCoins = -1; for (const id of ['#end', '#card', '#skipT', '#toast']) $(id).classList.remove('on'); document.body.classList.remove('ended'); $('#skip').textContent = 'Skip ahead \u203a'; if (W && W.ghost) { M.ghostW.uniforms.uA.value = M.ghostH.uniforms.uA.value = 0; } WU.uMud.value = 0; GU.uPave.value = 0; GU.uRing.value = -10; WU.uDrop.value.forEach(d => d.z = -99);
  G = create({ seed: 11 }); W = new World(scene); W.signs.cam = camera; people = new Cast(); people.trav = {}; cam = cam || camera0(); ui = {}; fireK = 1; W.repaint(paintState());
  window.proto.G = G; window.proto.guide = guide;
  if (go) {
    ui.firstHeal = ui.firstPut = true; const [p, stage] = go === 'choice' ? [null] : go.split('-'); G.jump.choice(coins ?? 20); if (p) { G.jump.choose(p); if (stage === 'town') { G.ev.length = 0; build(p, true); G.jump.answer(); W.makeAnswer(p); W.instant(p + 'A'); W.makeTown(p); W.instant(p + 'T'); W.range(15); G.jump.clay(); G.phase === 'answered' && (G.jump.era(), G.jump.clay()); G.choice.doneT = 60; } } begin(); if (!p) G.ev.length = 0;
  }
  setTier(tier); camUpdate(0, true);
}
function begin() { if (started) return; started = true; $('#title').classList.remove('on'); document.body.classList.add('play'); snd.wake(); }
function restart() { started = false; document.body.classList.remove('play'); $('#title').classList.add('on'); cam = null; reset(); }
$('#begin').onclick = begin; $('#restart').onclick = restart; $('#over').onclick = restart;
$('#other').onclick = () => { const o = G.atChoice; started = true; cam = null; reset('choice', o ?? 20); };
$('#keep').onclick = () => { ui.end = false; ui.kept = true; $('#end').classList.remove('on'); document.body.classList.remove('ended'); $('#skip').textContent = 'Other path \u203a'; };
$('#snd').onclick = () => { snd.toggle(); $('#snd').classList.toggle('on', snd.on); $('#snd').setAttribute('aria-pressed', snd.on); $('#snd').setAttribute('aria-label', snd.on ? 'Sound on' : 'Sound off'); };
$('#q').onclick = () => { auto = false; setTier({ high: 'med', med: 'low', low: 'high' }[tier]); };
function skip() { if (!started) begin(); ui.firstHeal = ui.firstPut = true; if (ui.end) return; const r = G.skip(); if (r === 'must-choose') { toast('Take the ember to one of them', 2.4); if (!G.player.ember) { G.player.x = 5; G.player.y = 11; } } if (r === 'choice') { const c = G.player; cam.pitch = 20; } }
$('#skip').onclick = () => ui.kept ? $('#other').onclick() : skip(); $('#skipT').onclick = () => { if (G.phase === 'turning') G.jump.clay(); };
for (const [id, i] of [['iw', 6], ['ih', 7]]) { const c = $('#' + id), s = 128; c.width = c.height = s; drawIcon(c.getContext('2d'), i, s); }

// ------------------------------------------------ loop
let acc = 0, last = 0, steps = 0;
function tick(dt) { // dt real seconds of game
  if (started) { acc += dt * SPEED; let n = 0; readInput(dt); while (acc >= STEP && n++ < 16 * Math.max(1, SPEED)) { G.step(STEP, inp); acc -= STEP; steps++; } if (acc > STEP * 4) acc = 0; }
}
function draw(dt) { time += dt; events(); W.update(dt, time); actors(dt); things(dt); camUpdate(dt); air(dt); W.parts.update(dt); W.parts.mesh.renderOrder = 20; hud(dt); snd.update(dt, G, started); if (TIERS[tier].refl && G.path === 'water' && (frame & 1 || WU.uRA.value === 0)) mirror(); else if (!TIERS[tier].refl) WU.uRA.value = 0; renderer.render(scene, camera); }
function loop(now) { requestAnimationFrame(loop); const ms = now - last; last = now; if (window.__manual) return; const dt = Math.min(ms / 1000, .4); if (dt <= 0) return; tick(dt); draw(Math.min(dt, .1)); watch(ms); }
window.proto = { scene, go, reset: go => reset(go), mem: () => ({ ...renderer.info.memory, programs: renderer.info.programs.length }), state: () => ({ t: G.t, coins: G.coins, queue: G.waiting.length, owned: [...G.owned], path: G.path, phase: G.phase, served: G.served }), G: null, get fps() { return 1000 / msAvg; }, info: () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles, tier, ms: msAvg }), run(sec, x, y) { window.__manual = true; const n = Math.round(sec * 30); for (let i = 0; i < n; i++) { if (x !== undefined) { inp.x = x; inp.y = y; } else readInput(STEP); G.step(STEP, inp); if (i < n - 1) events0(); } acc = 0; }, draw(dt = 1 / 30) { draw(dt); }, lock(o) { shotLock = o; }, skip, get player() { return G.player; }, L, screen(x, y) { T0.set(X(x), .1, Z(y)).project(camera); return [(T0.x * .5 + .5) * innerWidth, (-T0.y * .5 + .5) * innerHeight]; } };
function events0() { }
addEventListener('visibilitychange', () => { snd.hidden(document.hidden); last = performance.now(); });
reset(Qs.get('go')); if (!started) $('#title').classList.add('on'); $('#load').classList.add('off'); requestAnimationFrame(t => { last = t; loop(t); });
