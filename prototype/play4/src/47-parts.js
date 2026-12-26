/* ===== people, equipment and signs as ready-made pictures. The names (keys) are made here, for the game and for the bake alike ===== */
const AREA = [-430, -470, 430, 210], MANBOX = [-95, -150, 95, 90];
/* fire: one round of flames, painted beforehand. The light around it is laid on here */
const FLAMES = 28, FIRE_L = 2.4, flame = (c, x, y, s, t) => { glow(c, x, y - 20 * s, (66 + sin(t * 9) * 3) * s, '#FF8A3A', .6); const e = PIC.anim('flame', [-42, -78, 42, 10], FIRE_L, FLAMES, (q, i) => { const o = LP; LP = FIRE_L; PR.flames(q, 0, 0, 1, (i + .5) / FLAMES * FIRE_L); LP = o; }, 3); if (!e) return; c.save(); c.translate(x, y); c.scale(s, s); c.pic(e, 0, 0, PIC.fr(e, t)); c.restore(); };
/* two people of the same trade look the same: one set of pictures will do */
const dress = (who, i) => wear(who, Array.isArray(WHO[who]) ? i % WHO[who].length : 0);
/* ---------- people: a body for each look, pose, frame, side and tool, and a few heads that are laid on it. That is far fewer pictures than whole people ----------
   Where the head sits is noted while the body is painted: e.h = [[x, y, turn] ...], one for each frame */
const BLINKS = { idle: 1, sit: 1, chair: 1, lie: 1, recline: 1, leanback: 1, leanin: 1 };   // hardly move: one picture. Breathing is done by stretching it a little
const HEADBOX = [-32, -56, 32, 20], HEADS = { back: 0, glad: { mood: 1 }, blink: { mood: 1, closed: 1 }, sad: { mood: .22, down: .4 }, sleep: { mood: .6, closed: 1 }, ah: { mood: .5, ah: 1 }, busy: { mood: 1, busy: 1, down: .5 } };
const headPic = (l, k) => PIC.anim((V.crowd ? 'c|' : 'p|') + lookKey(l) + '|head|' + k, HEADBOX, 1, 1, c => { put(c, headSprite(l, k === 'back')); if (HEADS[k]) face(c, l, 1.1, HEADS[k].mood, { closed: 0, ...HEADS[k] }); });
function folk(l, o) {                                      // remembered with the look, so that no long names have to be made for every person in every frame
  if (PIC.rec) return folk_(l, o); let K = l.kept; if (!K || K.l !== l || K.v !== PIC.ver || K.c !== V.crowd) K = l.kept = { l, v: PIC.ver, c: V.crowd, b: {}, h: {} }; const A = K.b[o.pose] || (K.b[o.pose] = []), hold = o.hold ? 1 : 0, back = o.back ? 1 : 0, glad = o.mood > .5 ? 1 : 0, st = o.stool || 0, dr = o.drop || 0, need = o.need || 0, tool = o.tool || 0;
  for (let i = 0; i < A.length; i++) { const q = A[i]; if (q.hold === hold && q.back === back && q.glad === glad && q.need === need && q.tool === tool && q.st === st && q.dr === dr) return q.e; } const e = folk_(l, o); if (A.length > 40) A.length = 0; A.push({ hold, back, glad, need, tool, st, dr, e }); return e;
}
function folk_(l, o) {                                       // o: pose, back, mood 0..1, need, tool, hold, stool, drop. -> the body
  let pose = o.pose; if (!POSES[pose]) pose = 'idle'; const Q = POSES[pose], me = !!l.scarf, back = o.back && pose !== 'cheer' ? 1 : 0, need = pose !== 'idle' || o.mood > .5 || back ? '' : o.need || 'sad', hold = o.hold && !back && !Q.act && pose !== 'cheer' ? 1 : 0, drop = Q.seat ? min(o.stool ? 99 : 24, o.drop || 24) | 0 : 0, still = BLINKS[pose] && !me, n = still ? 1 : pose === 'cheer' && !me ? 4 : Q.n;
  const key = (V.crowd ? 'c|' : 'p|') + lookKey(l) + '|' + pose + '|' + back + hold + '|' + need + '|' + (o.tool || '') + '|' + (Q.seat ? (o.stool || 0) + '_' + drop : '');
  const e = PIC.anim(key, MANBOX, Q.t, n, (c, i) => drawPerson(c, l, { x: 0, y: 0, f: 1, back, ph: (i + .5) / n * TAU, t: still ? 1.1 : (i + .5) / n * Q.t, mood: need ? .22 : 1, need, pose, tool: o.tool, closed: 0, hold: hold ? noHold : null, stool: o.stool, drop: Q.seat ? drop : undefined }), 2);
  if (e || PIC.rec) return e; return pose !== 'idle' || need || hold ? folk(l, { pose: 'idle', back, mood: 1 }) : null;
}
/* body and head at 0,0. head: one of HEADS */
function drawFolk(c, l, s, fr, head) { c.pic(s, 0, 0, fr); if (!s.h) return; const q = s.h[fr % s.h.length], K = l.kept && l.kept.l === l && l.kept.v === PIC.ver && l.kept.c === V.crowd ? l.kept.h : {}, e = K[head] !== undefined ? K[head] : K[head] = headPic(l, head) || headPic(l, 'glad'); if (!q || !e) return; const k = 1.12 * l.s, a = c.a, b = c.b, d = c.c, f = c.d, x = c.e, y = c.f; if (c.gl) { const C = cos(q[2]) * k, D = sin(q[2]) * k; if (q[3]) c.transform(C, D, D, -C, q[0], q[1]); else c.transform(C, D, -D, C, q[0], q[1]); c.pic(e); c.setTransform(a, b, d, f, x, y); } else { c.save(); c.translate(q[0], q[1]); c.rotate(q[2]); c.scale(k, q[3] ? -k : k); c.pic(e); c.restore(); } }
const noHold = () => { };
/* seen from far away a whole person is one small picture, with the shadow in it: 't|' + look + kind. Kinds: idle, back, walk, walkb, sit, lie, cheer */
const TINY = { idle: ['idle', 0, 1], back: ['idle', 1, 1], walk: ['walk', 0, 4], walkb: ['walk', 1, 4], sit: ['chair', 0, 1], lie: ['lie', 0, 1], cheer: ['cheer', 0, 2] };
const tinyOf = (pose, back) => { const Q = POSES[pose] || POSES.idle; return Q.lie || pose === 'recline' ? 'lie' : Q.seat ? 'sit' : pose === 'cheer' ? 'cheer' : pose === 'walk' ? back ? 'walkb' : 'walk' : back ? 'back' : 'idle'; };
const tinyPic = (l, k) => { const [pose, back, n] = TINY[k], Q = POSES[pose]; return PIC.anim('t|' + lookKey(l) + '|' + k, MANBOX, Q.t, n, (c, i) => { if (!Q.lie && !Q.seat) { c.fillStyle = 'rgba(66,34,44,.36)'; c.beginPath(); c.ellipse(0, -1, 17 * l.w, 6.7 * l.w, 0, 0, TAU); c.fill(); } drawPerson(c, l, { x: 0, y: 0, f: 1, back, ph: (i + .5) / n * TAU, t: (i + .5) / n * Q.t, mood: 1, pose, closed: 0, drop: Q.seat ? 24 : undefined }); }); };
function manFar(c, l, x, y, f, k, ph) {
  let K = l.tiny; if (!K || K.v !== PIC.ver) K = l.tiny = { v: PIC.ver }; let s = K[k]; if (s === undefined) s = K[k] = tinyPic(l, k) || (k === 'idle' ? null : tinyPic(l, 'idle')); if (!s) return; const R = s.r && s.r[0], q = R ? R[floor(ph * R.length) % R.length] : s.s[0]; if (!q) return;
  if (c.gl) { const a = c.a, e = c.e; if (f < 0) { c.e = e + a * x; c.a = -a; c.one(q, 0, y, c.tint()); c.a = a; c.e = e; } else c.one(q, x, y, c.tint()); } else { c.save(); c.translate(x, y); if (f < 0) c.scale(-1, 1); c.one(q, 0, 0); c.restore(); }
}
/* ---------- equipment: a still picture, and a round of frames for when it is used ---------- */
const FRAMES = L => clamp(Math.round(L * 9), 8, 24), partsOf = (id, g) => Equip.hasFront(id, g) ? ['back', 'front'] : ['all'];
const GEARS = { v: -1, m: new Map() };
function gearPic(id, g, part, on) {
  if (PIC.rec) return gearPic_(id, g, part, on); if (GEARS.v !== PIC.ver) { GEARS.v = PIC.ver; GEARS.m.clear(); } let A = GEARS.m.get(id); if (!A) GEARS.m.set(id, A = []); const n = (g + 1) * 6 + (part === 'all' ? 0 : part === 'back' ? 2 : 4) + (on ? 1 : 0); return A[n] !== undefined ? A[n] : A[n] = gearPic_(id, g, part, on);
}
function gearPic_(id, g, part, on) {
  const Ls = EQLOOP[id], L = Ls ? Ls[clamp(g, 0, Ls.length - 1)] : 1, p = part === 'all' ? undefined : part; if (!on) return PIC.anim('eq|' + id + '|' + g + '|' + part, AREA, 1, 1, c => drawEquip(c, id, g, 0, 0, p), 1);
  const n = FRAMES(L); return PIC.anim('eqb|' + id + '|' + g + '|' + part, AREA, L, n, (c, i) => drawEquip(c, id, g, i / n * L, 1, p), 1);
}
/* draws a part at 0,0. on: it is being used, only then it moves */
/* somebody who left an old thing unbought for many buildings: its picture is not loaded any more. Then the nearest newer one is shown, never nothing */
const loaded = (id, g) => ['all', 'back'].some(p => (PIC.where.get('eq|' + id + '|' + g + '|' + p) || []).some(q => q.ok)), nearGear = (id, g) => { for (let d = 1; d < 6; d++) for (const q of [g + d, g - d]) if (q >= 0 && loaded(id, q)) return q; return -1; };
function gear(c, id, g, part, on, t) {
  if (PIC.far) on = 0; let e = gearPic(id, g, part, on); if (!e && on && !PIC.rec) e = gearPic(id, g, part, 0); if (!e && !PIC.rec && !loaded(id, g)) { const q = nearGear(id, g); if (q >= 0) for (const p of partsOf(id, q)) if (part === 'all' || (p === 'front') === (part === 'front')) gear(c, id, q, p, on, t); return; } if (!e) return; const f = PIC.fr(e, t); c.pic(e, 0, 0, f); if (e.g) for (const q of e.g[f % e.g.length]) glow(c, q[0], q[1], q[2], q[3], q[4]); }
const gearAll = (c, id, g, on = 0, t = 0) => { for (const p of partsOf(id, g)) gear(c, id, g, p, on, t); };
/* the old one is squeezed flat, dust, and the new one pops up. p 0..1 */
function gearSwap(c, id, a, b, p, part) {
  const q = clamp(p); c.save(); if (q < .35) { const u = q / .35; c.scale(1 + u * .25, 1 - u * .8); if (a >= 0) part ? partsOf(id, a).includes(part) && gear(c, id, a, part, 0, 0) : gearAll(c, id, a); } else { const u = max(.05, backOut((q - .35) / .5)); c.scale(u, u * (1 + .16 * sin(clamp((q - .35) / .5) * PI))); gearAll(c, id, b); } c.restore(); if (part === 'front') return;
  for (let i = 0; i < 12; i++) { const n = i / 12 * TAU, r = 20 + ease(q) * 80; puff(c, cos(n) * r, -8 + sin(n) * r * .4, 16 + q * 26, i % 2 ? '#F0DDBC' : '#D9BE98', sin(q * PI) * .7); }
  if (q > .4) for (let i = 0; i < 9; i++) { const n = i * 2.4, r = 30 + (q - .4) * 90; star8(c, cos(n) * r, -50 + sin(n) * r * .7, 9 * sin(clamp((q - .4) / .6) * PI), '#FFF6D0', 1); }
}
/* ---------- white shapes in any colour, and small signs ---------- */
const starS = () => spr('_star', [-20, -20, 20, 20], c => { c.fillStyle = '#FFFFFF'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, r = i % 2 ? 6.2 : 19; c.lineTo(cos(a) * r, sin(a) * r); } c.fill(); });
function star8(c, x, y, r, col, a = 1, turn = 0) { if (r <= .1 || a <= .01) return; const s = starS(), k = r / 19 * 20; if (c.gl) { if (turn) { c.save(); c.translate(x, y); c.rotate(turn); c.blot(s.p, 0, 0, k, k, col, min(1, a), 0); c.restore(); } else c.blot(s.p, x, y, k, k, col, min(1, a), 0); return; } c.save(); c.translate(x, y); c.rotate(turn); c.globalAlpha *= min(1, a); c.fillStyle = col; c.beginPath(); for (let i = 0; i < 8; i++) { const q = i / 8 * TAU, R = i % 2 ? r * .33 : r; c.lineTo(cos(q) * R, sin(q) * R); } c.fill(); c.restore(); }
const needS = n => spr('need' + n, [-12, -13, 12, 12], c => needIcon(c, n));
const optS = (r, v) => spr('opt' + r + v, [-20, -20, 20, 20], c => optIcon(c, r, v));
/* the round sign over somebody: what they need. side: which way the tip points */
const bubbleS = (n, side) => spr('bub' + n + side, [-17, -17, 17, 21], c => { c.fillStyle = 'rgba(52,22,48,.22)'; c.beginPath(); c.arc(0, 2, 14.5, 0, TAU); c.fill(); c.fillStyle = P.linen; c.beginPath(); c.arc(0, 0, 14, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-9 * side, 8); c.lineTo(-11 * side, 18); c.lineTo(0, 12); c.fill(); needIcon(c, n); });
/* small pictures of whole buildings, for the pad, the sign and the replay */
const thumbS = n => { const i = Build.info(n), w = (i.x1 - i.x0 + 2.4) * M, h = (i.y1 - i.top + 1.4) * MY, k = min(128 / w, 108 / h); return spr('thumb' + n, [-w * k / 2, -h * k, w * k / 2, 0], c => { c.scale(k, k); c.translate(-(i.x0 - 1.2) * M - w / 2, -i.top * MY - h); BS *= k; Build.back(c, n, 1, { live: 0 }); Build.front(c, n, 1); }); };
const headS2 = l => spr('face' + lookKey(l), [-32, -56, 32, 20], c => { put(c, headSprite(l, 0)); face(c, l, 1, 1, {}); });
/* one frame of the white kit: letters, round spots, lines */
const LET = []; for (let i = 33; i < 127; i++) LET.push(String.fromCharCode(i));
function kitAll() { for (const n of ROUND) spr('_disc' + n, [-n - 2, -n - 2, n + 2, n + 2], c => { c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(0, 0, n, 0, TAU); c.fill(); }); for (const w of LINEW) spr('_line' + w, [0, -w / 2 - 1, 8, w / 2 + 1], c => { c.fillStyle = '#FFFFFF'; c.fillRect(-2, -w / 2, 12, w); }); RINGS.forEach((t, i) => spr('_ring' + i, [-26, -26, 26, 26], c => { c.strokeStyle = '#FFFFFF'; c.lineWidth = 24 * (1 - t); c.beginPath(); c.arc(0, 0, 12 * (1 + t), 0, TAU); c.stroke(); })); glowS(); puffS(); starS();
  for (const [f, n] of [['A', 'Atkinson'], ['F', 'Fraunces']]) for (const h of LET) { spr('_' + f + h, [-14, -104, 124, 40], c => { c.font = `700 100px "${n}"`; c.fillStyle = '#FFFFFF'; c.fillText(h, 0, 0); }); spr('_' + f + 'o' + h, [-34, -124, 144, 60], c => { c.font = `700 100px "${n}"`; c.lineJoin = 'round'; c.lineWidth = 28; c.strokeStyle = '#FFFFFF'; c.strokeText(h, 0, 0); }); } }
