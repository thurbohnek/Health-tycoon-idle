/* ===== what moves about from stage 8 on: train cars, helper robots, drones, the desks of the hired heads, the tower, the class at school.
   Hangs on DRAW_MORE and BAKE_ASK (50-draw.js, 46-pic.js). The pictures are in 36-props-late.js. No rules here ===== */
/* badges on the chest: badgeSpot(pose) -> [x, y] in the person's own px (before their size), or null when it cannot be seen */
const BSPOT = { idle: [6, -43], walk: [7, -44], cheer: [6, -45], carry: null, tend: [9, -42], press: [8, -43], point: [7, -43], reach: [8, -43], wave: [6, -43], crank: [8, -42], lookin: [10, -40], scrub: null, stir: null };
const badgeSpot = p => p in BSPOT ? BSPOT[p] : null;
const badgeNo = l => l.pin ? 1 : l.duty && S.stage > 7 ? badgeOf(l.duty) : 0;
/* ---------- the train ---------- */
const trainDir = d => abs(d[0]) >= abs(d[1]) ? 0 : d[1] > 0 ? 1 : -1;
function trainCar(push, x, y, dx, dy) { const d = trainDir([dx, dy]), f = dx < 0 ? -1 : 1, at = part => () => { const c = ctx; c.save(); c.translate(x * M, y * MY); if (!d && f < 0) c.scale(-1, 1); put(c, carPart(d, part)); c.restore(); }; push(y - .03, at('back')); push(y + .05, at('front')); }
/* an empty car comes by now and then on each line, in its right-hand lane */
const LOOPS_ = {}; function passing(g) { if (LOOPS_[g]) return LOOPS_[g]; return LOOPS_[g] = lanes(g).flatMap(l => { const s = l.stops.map(q => q.s), a = min(...s), b = max(...s); return [l.way(a, b), l.way(b, a)].map(P => { const len = [0]; for (let i = 1; i < P.length; i++) len.push(len[i - 1] + hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return { P, len }; }); }); }
function onWay(w, s) { let i = 1; while (i < w.P.length - 1 && s > w.len[i]) i++; const a = w.P[i - 1], b = w.P[i], L = w.len[i] - w.len[i - 1] || 1e-6, k = clamp((s - w.len[i - 1]) / L); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), (b[0] - a[0]) / L, (b[1] - a[1]) / L]; }
/* ---------- drones: the rules tell of one with the event { type: 'drone', from, to, g } ---------- */
V.dr = []; const lateDrone = e => { if (V.dr.length < 8) { const a = stageDrop(e.from), b = stageDrop(e.to); if (a && b) V.dr.push({ a, b, g: e.g, t: 0, T: 1.2 + hypot(a[0] - b[0], a[1] - b[1]) / 11 }); } };
/* ---------- the clinic buses and the big drones: packed, on their way, home again. m: one of S.dept.rounds.pl ---------- */
EQLOOP.bus1 = [2]; EQLOOP.tubes8 = EQLOOP.desk8 = [2]; EQLOOP.rdpad = [1]; EQLOOP.rdfly = [1];
function lateRounds(push, g, i, m, a) {
  const c = ctx, id = g ? 'rounds' : i % 2 ? 'bus1' : 'rounds', G = g, go = m && m.go || 'load', on = m && m.working ? 1 : 0, X = a[0] * M, Y = a[1] * MY; if (go === 'load') { push(a[1], () => { c.save(); c.translate(X, Y); gearAll(c, id, id === 'bus1' ? 0 : G, on, T); c.restore(); }); return 1; }
  const sec = CARE.rounds.out / (1 + RULE.gearFast * g), s = m.p * sec, far = go === 'back' ? 0 : s < 1.2 ? (s / 1.2) ** 2 : sec - s < 1.2 ? ((sec - s) / 1.2) ** 2 : 1, home = go === 'back' || s > sec / 2;
  if (g) { push(a[1] - .02, () => { c.save(); c.translate(X, Y); gearAll(c, 'rdpad', 0, 0, 0); c.restore(); }); if (far < 1) push(a[1] + .4, () => { c.save(); c.globalAlpha *= clamp((1 - far) * 3); c.translate(X + (go === 'back' ? 0 : sin(T * 2 + i) * 6 * far), Y - far * 620 - (go === 'back' ? (1 - m.p) * 5 : 0)); gearAll(c, 'rdfly', 0, go === 'back' && m.p > .5 ? 0 : 1, T); c.restore(); }); return 1; }
  if (far >= 1) return 1; const x = lerp(X, 72.6 * M, far), turn = go === 'back' ? cos(clamp(m.p * 2) * PI) * -1 : home ? -1 : 1, fx = abs(turn) < .12 ? .12 * (turn < 0 ? -1 : 1) : turn;
  push(a[1], () => { c.save(); c.beginPath(); c.rect(X - 400, Y - 300, 70.6 * M - X + 400, 400); c.clip(); c.translate(x, Y + (far > 0 ? sin(T * 17) * .7 : 0)); c.scale(fx, 1); gearAll(c, id, id === 'bus1' ? 0 : G, 0, 0); c.restore(); }); return 1;
}
/* ---------- who sits in the class for a badge: two of them, on stools behind the teacher ---------- */
const CLASS_AT = [[-1.75, .95], [-.55, 1.1]];
DRAW_MORE.push((push, view, n) => {
  if (n < 8) return; const c = ctx, s = STAGES[n];
  if (S.c.ride && RIDES[S.c.ride].kind === 'train') { const R = [S.p, ...S.workers, ...Object.values(V.crew)].filter(e => e.ride && e.ride.kind === 'train'); for (const e of R) if (seen(e.x, e.y, 90)) trainCar(push, e.x, e.y, e.ride.dx, e.ride.dy);
    if (!PIC.far) passing(S.c.ride).forEach((w, i) => { const L = w.len[w.len.length - 1], q = (T * 6.5 + i * 47) % (L + 34); if (q > L) return; const [x, y, dx, dy] = onWay(w, q); if (seen(x, y, 90) && !R.some(e => hypot(e.x - x, e.y - y) < 2.6)) trainCar(push, x, y, dx, dy); }); }
  const lit_ = n > 8 ? 1 : 0; if (s.tower && Object.keys(S.c.head).length && seen(s.tower[0], s.tower[1], 170)) { const own_ = selfPay(), p = own_ ? { v: S.coins } : S.piles.find(p => p.k === 'tower'), left = S.pads.filter(d => !d.wait).map(d => d.cost - d.paid), goal = left.length ? min(...left) : 1; V.tw = lerp(V.tw || 0, p ? clamp(.06 + p.v / max(1, goal)) : 0, .08); push(s.tower[1], () => coinTower(c, s.tower[0] * M, s.tower[1] * MY, V.tw, lit_, T)); }
  for (const w in s.heads || {}) if (S.c.head[w]) { const [x, y] = s.heads[w]; if (!seen(x, y, 110)) continue; push(y - .35, () => man(c, wear('head' + w), { x: x + .03, y: y - .35, f: 1, id: x | 0, mood: 1 }, { pose: V.cheer > 0 ? 'cheer' : 'tend', tool: V.cheer > 0 ? 0 : 'tablet' })); push(y, () => headDesk(c, x * M, y * MY, w, T)); }
  if (S.cls && s.spots.school) CLASS_AT.forEach(([dx, dy], i) => { const x = s.spots.school[0] + dx, y = s.spots.school[1] + dy, a = clamp(min(S.cls.t, S.cls.T - S.cls.t) * 2.5); if (seen(x, y, 90) && a > 0) push(y, () => { c.save(); c.globalAlpha *= a; man(c, dress(S.cls.who, i), { x, y, f: -1, back: 0, id: 60 + i, mood: 1 }, { pose: 'write', tool: 'pad', lift: 18, stool: 1, drop: 18 }); c.restore(); }); });
  for (const d of V.dr) { d.t += V.dt; const u = clamp(d.t / d.T), k = ease(u), x = lerp(d.a[0], d.b[0], k), y = lerp(d.a[1], d.b[1], k), z = 34 + 96 * sin(min(1, u * 1.0) * PI) ** .5; if (seen(x, y, 220)) push(y + 1.2, () => drone1(c, x * M, y * MY, z, T, PIC.far ? 0 : d.g)); } if (V.dr.length) V.dr = V.dr.filter(d => d.t < d.T);
});
/* ---------- pictures on the pads for the new kinds of purchases ---------- */
function latePad(c, b) {
  if (b.kind === 'pay') { c.translate(0, b.what === 'card' ? 31 : 27); c.scale(b.what === 'card' ? .86 : 1, b.what === 'card' ? .86 : 1); put(c, counterS(b.what === 'card' ? 'card' : 'post')); } else if (b.kind === 'head') { c.translate(-1, 12); c.scale(.95, .95); put(c, headS2(wear('head' + b.what))); } else if (b.kind === 'badge') { c.scale(3.6, 3.6); put(c, badgeS(b.what === 'all' ? 2 : 1)); }
  else if (b.kind === 'ride') { if (RIDES[b.what] && RIDES[b.what].kind === 'train') { c.translate(0, 12); c.scale(.6, .6); put(c, carPart(0, 'back')); put(c, carPart(0, 'front')); } else put(c, spr('lpbelt', [-34, -22, 34, 22], q => { clay(q, rrect(-31, -12, 62, 24, 12), '#C9D4D2', { d: 4, g: 0 }); clay(q, rrect(-26, -8, 52, 16, 8), '#3E4C56', { d: 2, g: 0 }); for (let i = 0; i < 3; i++) { stroke(q, line(-15 + i * 14, -5, -9 + i * 14, 0), '#FFD36E', 3); stroke(q, line(-9 + i * 14, 0, -15 + i * 14, 5), '#FFD36E', 3); } })); }
  else if (b.kind === 'drones') { c.translate(0, 2); drone1(c, 0, 12, 14, 0, 'med'); } else if (b.kind === 'bots') { c.translate(0, 22); c.scale(.58, .58); bot(c, 0, 0, { f: 1, t: 1 }, 'med', 4); }
  else if (b.kind === 'great') put(c, spr('lpgreat', [-34, -34, 34, 34], q => { for (const [r, k, w] of [[25, '#A9772C', 7], [25, '#F2C95E', 4.6]]) stroke(q, oval(0, 0, r, r), k, w); for (const [k, w] of [['#A9772C', 4.4], ['#F6D67E', 2.8]]) { q.save(); q.rotate(-.5); stroke(q, oval(0, 0, 20, 8), k, w); q.restore(); } q.save(); q.translate(0, 9); q.scale(.24, .24); PR.flames(q, 0, 0, 1, 0); q.restore(); }));
}
/* ---------- pictures the baker would not come past by itself ---------- */
BAKE_ASK.push((n, { folk, at }) => {
  if (n < 8) return; const s = STAGES[n], P3 = [{ pose: 'idle' }, { pose: 'idle', back: 1 }, { pose: 'idle', mood: .2, need: 'sad' }, { pose: 'walk' }, { pose: 'walk', back: 1 }, { pose: 'cheer' }];
  for (const i of CARE.school.who) { const l = student(i), d = student(i, 1); for (const o of P3) folk(l, o, 'school'); for (const g of EQUSE.school) { const u = g.patient; folk(l, { pose: u.pose, tool: u.tool, drop: u.lift || 24 }, 'school'); } for (const o of P3.slice(3)) folk(d, o, 'school'); for (const k of ['back', 'glad', 'blink', 'busy', 'sad']) at('school', () => headPic(l, k)); for (const k of ['back', 'glad', 'blink']) at('school', () => headPic(d, k)); }
  if (n > 9) for (const i of CARE.limbs.who) { const l = patient(i, 1); if (l === patient(i) || !l.hk) continue; for (const o of [P3[0], P3[1], ...P3.slice(3)]) folk(l, o, 'limbs'); for (const g of EQUSE.limbs) folk(l, { pose: g.patient.pose, drop: g.patient.lift || 24 }, 'limbs'); for (const k of ['back', 'glad', 'blink', 'sad']) at('limbs', () => headPic(l, k)); }
  for (const w in s.heads || {}) { const l = wear('head' + w); folk(l, { pose: 'tend', tool: 'tablet' }); folk(l, { pose: 'cheer' }); for (const k of ['glad', 'blink', 'busy']) headPic(l, k); headDeskS(w); }
  for (const who of ['carer', 'surgeon', 'porter']) for (const i of [0, 1]) { const l = dress(who, i); folk(l, { pose: 'write', tool: 'pad', stool: 1, drop: 18 }, 'school'); at('school', () => headPic(l, 'busy')); }
  /* the second, third.. of the hired ones at one station (the baker only comes past the first) */ for (const k in DOES) if (STAGES[n].spots[k] && hired(DOES[k])) for (let i = 1; i < staffAt(k).length; i++) { const l = dress(DOES[k], i); for (const g of [max(0, gen(k) - 1), gen(k)]) for (const u of [useGen(k, g).staff].flat()) if (u) { folk(l, { pose: u.pose, tool: u.tool, back: u.back, stool: u.stool, drop: u.lift || 24 }, k); folk(l, { pose: u.stool ? 'chair' : 'idle', stool: u.stool, drop: u.lift || 24 }, k); } for (const o of [P3[0], P3[1], P3[3], P3[4], P3[5]]) folk(l, o, k); for (const q of ['back', 'glad', 'blink', 'busy']) at(k, () => headPic(l, q)); }
  for (const w in s.heads || {}) headS2(wear('head' + w)); for (const b of BUYS) if (b.st === n && b.kind === 'hire' && HIRES[b.what] && HIRES[b.what].of) for (let i = 0; i < 3; i++) headS2(dress(b.what, i));
  for (const b of [0, 1]) for (const k of ['tubes8', 'desk8']) for (const p of partsOf(k, 0)) gearPic(k, 0, p, b);
  if (n > 8) at('rounds', () => { for (const b of [0, 1]) { gearPic('bus1', 0, 'all', b); if (n > 8) { gearPic('rdpad', 0, 'all', 0); gearPic('rdfly', 0, 'all', b); } } });
  for (const k of [0, 2, n > 8 ? 3 : 1]) towerS(k); badgeS(1); badgeS(2);
  if (n > 8) { drone1S(); for (const g in FROM) goodS(g); }
  if (n > 9) { botS(0); botS(1); for (const d of [0, 1, -1]) for (const p of ['back', 'front']) carPart(d, p); for (const l of [wear('me'), ...[0, 1, 2, 3].map(i => wear('porter', i)), dress('gatherer', 0), dress('gatherer', 1), dress('keeper', 0)]) for (const back of [0, 1]) { folk(l, { pose: 'chair', back, stool: 1, drop: 20 }); if (!back) folk(l, { pose: 'chair', stool: 1, drop: 20, hold: noHold }); } }
});
