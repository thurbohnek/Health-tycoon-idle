/* ===== the rules. Knows nothing about drawing. Fixed step. ===== */
const SCENE = {
  start: { coins: 0, queue: 3, herbsMat1: 2, herbsMat2: 4, firstArrival: 3.0 },
  carry: 4, matHerbMax: 6, settle: 0.6, playerTreat: 2.5, helperTreat: 5.0, trainedTreat: 3.5,
  assist: 1.5, pay: 5, payBetter: 8, coinAutoCollect: 3.0,
  walkSpeed: 3.4, padDelay: 0.3, padPay: 0.9,
  queueCap: 8, queueCapAfterChoice: 12,
  arrivalEvery: { start: 4.0, helper: 3.6, mat: 2.6, train: 2.2 },
  upgrades: [
    { id: "helper", label: "HIRE Helper", cost: 15 },
    { id: "mat", label: "Second Mat", cost: 20 },
    { id: "runner", label: "Herb Runner", cost: 30 },
    { id: "herbs", label: "Better Herbs", cost: 35 },
    { id: "train", label: "TRAIN Helpers", cost: 45 },
    { id: "fire", label: "Big Fire", cost: 60 }
  ],
  choice: { travellersWalkIn: 4.0, hold: 3.0 },
  water: { places: 4, treat: 3.5, pay: 8, arrivalEvery: 1.0,
    mudPerPatient: 4, mudLimit: 50, mudSpeed: 0.5, clearTime: 2.0,
    answer: { id: "drain", label: "Stone Drain", cost: 120, places: 5, mud: 0 } },
  herb: { places: 2, treat: 3.5, pay: 16, arrivalEvery: 1.9,
    shopperAfter: 12, shopperEvery: 2.5, shopperBlocks: 2.4, shopperPay: 4, handOutTime: 1.0,
    answer: { id: "stall", label: "Market Stall", cost: 120 } },
  era: { label: "NEW ERA", cost: 300, transform: 6.0, payFactor: 2, crowd: 8,
    upperFloor: 250, endCardAfter: 25 }
};
const PADS = { helper: [3.1, 9.3], mat: [7, 7], runner: [6.5, 11.7], herbs: [6.5, 11.7], train: [3.1, 9.3], fire: [5, 11.1], drain: [7.6, 6.2], stall: [6.5, 11.7], era: [5, 11.1], floor: [5, 11.1] };
const FIRE = [5, 9], RACK = [8.2, 10.5], TRAV = { water: [2, 2.6], herb: [8, 2.6] };
const NEEDS = ['belly', 'tooth', 'arm', 'tired'];
let S = null, EV = [], UID = 1;
const emit = (type, d = {}) => EV.push({ type, ...d });
function newState() {
  return { t: 0, coins: SCENE.start.coins, owned: {}, path: null, phase: 'play', served: 0, queue: [], people: [], drops: [], next: SCENE.start.firstArrival, paid: {}, pad: null, padT: 0, answer: 0, town: 0, mud: 0, mudJob: 0, trouble: 0, troubleT: 0, shopT: SCENE.herb.shopperAfter, shops: [], stallT: 0, handT: 0, hint: 'herbs', holdT: 0, holdOn: null, ember: 0, travT: 0, choiceAt: 0, townT: 0, trT: 0, crowd: [], ended: 0, seenTrouble: 0, seq: 0,
    p: { x: 5.2, y: 11.2, vx: 0, vy: 0, f: 1, back: 0, ph: 0, herbs: 0, act: 0 }, helpers: [], runner: null, mats: [mat(0, SCENE.start.herbsMat1)] };
}
const mat = (i, h) => ({ i, x: HPLACES[i][0], y: HPLACES[i][1], herbs: h, who: null, next: null, k: 0, helper: 0 });
const has = id => !!S.owned[id];
const QX = i => 1 + ((i * 7) % 3 - 1) * .13, QY = i => 8.55 + i * .9;
const door = m => [m.x + (m.x < 5 ? -.9 : .9), m.y + .75];

function person(look, o) { return { id: UID++, look, x: 1, y: 18.6, tx: 1, ty: 9, v: 1.9, f: 1, back: 1, ph: Math.random() * 6, mood: 0, st: 'q', need: NEEDS[UID % 4], t0: Math.random() * 9, moving: 0, ...o }; }
function addPatient(shopper) {
  const cap = S.path ? SCENE.queueCapAfterChoice : SCENE.queueCap; if (S.queue.length >= cap) return null;
  S.seq++; const look = S.seq === 1 ? 1 : 1 + (S.seq * 5 + 1) % (LOOKS.length - 1), q = person(look, { y: 18.2 + (S.queue.length > 8 ? 1.4 : 0), shopper: shopper ? 1 : 0, mood: shopper ? .9 : .1 + Math.random() * .25 }); S.queue.push(q); S.people.push(q); return q;
}
function startGame() { S = newState(); for (let i = 0; i < SCENE.start.queue; i++) { const q = addPatient(); q.y = QY(i); q.x = QX(i); } }

function walkTo(e, dt) {
  const dx = e.tx - e.x, dy = e.ty - e.y, d = hypot(dx, dy), s = e.v * dt; if (d < .02) { e.moving = 0; return true; }
  const k = min(1, s / d); e.x += dx * k; e.y += dy * k; e.moving = 1; e.ph += s * 3.3; if (abs(dx) > .1) e.f = dx > 0 ? 1 : -1; e.back = dy < -abs(dx) * .6 ? 1 : 0; return d <= s;
}
const arriveEvery = () => S.path === 'water' ? SCENE.water.arrivalEvery : S.path === 'herb' ? SCENE.herb.arrivalEvery : has('train') ? SCENE.arrivalEvery.train : has('mat') ? SCENE.arrivalEvery.mat : has('helper') ? SCENE.arrivalEvery.helper : SCENE.arrivalEvery.start;
const treatTime = m => !m.helper ? SCENE.playerTreat : S.path ? SCENE[S.path].treat : has('train') ? SCENE.trainedTreat : SCENE.helperTreat;
const payNow = () => (S.path ? SCENE[S.path].pay : has('herbs') ? SCENE.payBetter : SCENE.pay) * (S.town ? SCENE.era.payFactor : 1);
function nextUpgrade() {
  if (S.phase === 'choice' || S.phase === 'turn') return null;
  if (!S.path) return SCENE.upgrades.find(u => !has(u.id)) || null;
  const a = SCENE[S.path].answer; if (!S.answer) return S.trouble && S.troubleT > 5 ? a : null;   // let the trouble be seen before its answer is offered
  if (!S.town) return { id: 'era', label: SCENE.era.label, cost: SCENE.era.cost };
  return has('floor') ? null : { id: 'floor', label: 'Upper Floor', cost: SCENE.era.upperFloor };
}
function drop(x, y, v) { S.drops.push({ id: UID++, x, y, v, t: 0 }); emit('drop', { x, y, v }); }
function better(q, m) { S.served++; q.mood = 1; S.path === 'water' ? drop(clamp(m.x + (m.x < 5 ? -.25 : .25), 2.2, 8), 5.45, payNow()) : drop(m.x + (m.x < 5 ? .75 : -.75), m.y + .5, payNow()); emit('better', { x: q.x, y: q.y, n: S.served }); if (S.path === 'water' && !S.answer) { const o = S.mud; S.mud = min(60, S.mud + SCENE.water.mudPerPatient); if (o < SCENE.water.mudLimit && S.mud >= SCENE.water.mudLimit) startTrouble(); } }
function startTrouble() { S.trouble = 1; S.troubleT = 0; emit('trouble', { first: !S.seenTrouble }); S.seenTrouble = 1; }
function leave(q, m) { q.st = 'out'; q.v = 3; q.leg = 0; const L = (m ? m.x : q.x) < 5 && !S.leaveR; const y = q.y; q.route = S.path === 'water' || S.town ? (q.x < 5 ? [[-.9, 6.2], [-6, 6.6]] : [[10.9, 6.2], [16, 6.6]]) : L ? [[-1, y - .5], [-7, y - .3]] : [[11, y - .5], [17, y - .3]]; }

function step(dt) {
  S.t += dt; const p = S.p; p.act = 0;
  if (S.phase === 'title') return;
  movePlayer(dt);
  /* arrivals */
  S.next -= dt; if (S.next <= 0) { S.next = addPatient() ? arriveEvery() : .25; }
  /* trouble on the herb road: shoppers */
  if (S.path === 'herb' && S.phase !== 'turn') {
    S.shopT -= dt; if (S.shopT <= 0) { S.shopT = SCENE.herb.shopperEvery;
      if (!S.answer) { addPatient(1); if (!S.trouble) startTrouble(); } else if (S.shops.length < 5) { const q = person(1 + (S.seq++ * 3) % (LOOKS.length - 1), { x: 12, y: 12.4, mood: .9, shopper: 1, st: 'shop', v: 2.2 }); S.shops.push(q); S.people.push(q); } }
  }
  S.shops.forEach((q, i) => { q.tx = 7.7 + i * .85; q.ty = 12.1 + (i % 2) * .16; const at = walkTo(q, dt); if (at) { q.f = -1; q.back = i === 0 ? 1 : 0; } });
  if (S.answer && S.path === 'herb') { S.stallT += dt; if (S.stallT >= SCENE.herb.shopperEvery) { S.stallT = 0; const q = S.shops[0]; if (q && !q.moving) { S.shops.shift(); q.full = 1; q.st = 'out'; q.v = 2.8; q.leg = 0; q.route = [[7, 13.4], [11, 14.2], [16, 14.4]]; q.mood = 1; } drop(7.6, 11.6, SCENE.herb.shopperPay * (S.town ? SCENE.era.payFactor : 1)); emit('sale', { x: 8.2, y: 10.6 }); } }
  /* queue */
  S.queue.forEach((q, i) => { const s = min(i, 8); q.tx = QX(s); q.ty = QY(s) + (i > 8 ? 1.6 : 0); if (!(q.moving === 0 && hypot(q.tx - q.x, q.ty - q.y) < .02)) { q.v = 2.4; walkTo(q, dt); if (!q.moving) { q.back = 0; q.f = 1; } } });
  /* places */
  for (const m of S.mats) {
    const tt = treatTime(m); const near = hypot(p.x - m.x, p.y - m.y) < 1.75;
    /* herbs from the player's arms */
    if (!has('runner') && !S.path && near && p.herbs > 0 && m.herbs < SCENE.matHerbMax) { m.dl = (m.dl || 0) - dt; if (m.dl <= 0) { m.dl = .13; p.herbs--; m.herbs++; emit('herbTo', { m }); if (S.hint === 'herbs' && p.herbs === 0) S.hint = 'help'; } }
    if (has('runner')) m.herbs = SCENE.matHerbMax;
    const w = m.who; let left = 9;
    if (w) {
      if (w.st === 'go') { w.tx = m.x; w.ty = m.y; if (walkTo(w, dt)) { w.st = 'settle'; w.t = 0; w.x = m.x; w.y = m.y; w.back = 0; w.f = m.x < 5 ? 1 : -1; w.moving = 0; emit('settle', { m }); } left = 9; }
      else if (w.st === 'settle') { w.t += dt; left = tt + .6; if (w.t >= SCENE.settle) { if (w.shopper) { w.st = 'block'; w.t = 0; } else if (m.herbs > 0 || S.path) { if (!S.path) m.herbs--; w.st = 'treat'; m.k = 0; } } }
      else if (w.st === 'block') { w.t += dt; left = SCENE.herb.shopperBlocks - w.t; if (left <= 0) { drop(m.x - .7, m.y + .5, SCENE.herb.shopperPay * (S.town ? 2 : 1)); m.who = null; w.full = 1; leave(w, m); } }
      else if (w.st === 'treat') {
        const helping = near && hypot(p.vx, p.vy) < 1.2; let sp = m.helper ? (helping ? SCENE.assist : 1) : helping ? 1 : 0; if (helping) { p.act = 1; p.actAt = m; if (S.hint === 'help' && !m.helper) S.hint = null; }
        if (S.path === 'water' && S.mud >= SCENE.water.mudLimit) sp *= SCENE.water.mudSpeed;
        m.k += dt * sp / tt; w.mood = max(w.mood, .1 + m.k * .6); m.working = sp > 0; m.idle = sp > 0 ? 0 : (m.idle || 0) + dt; if (m.idle > 1.5 && !S.hint && S.served < 3) S.hint = 'help';   // someone sits waiting: point there again
         left = sp ? (1 - m.k) * tt / sp : 9; if (m.k >= 1) { m.who = null; m.k = 0; better(w, m); leave(w, m); }
      }
    }
    /* the next one starts walking before the place is free, so no time is lost */
    if (!m.next && S.queue.length && S.phase !== 'turn' && S.queue[0].y < 9.6) { const d = hypot(m.x - S.queue[0].x, m.y - S.queue[0].y); if (!m.who || left < d / 2.7 + .15) { const q = S.queue.shift(); q.st = 'go'; q.v = 2.7; m.next = q; } }
    if (m.next) { const q = m.next; if (!m.who) { m.who = q; m.next = null; } else { const dd = door(m); q.tx = dd[0]; q.ty = dd[1]; walkTo(q, dt); if (!q.moving) { q.back = 0; q.f = m.x > q.x ? 1 : -1; } } }
  }
  /* people on their way out, and the helpers */
  for (const q of S.people) if (q.st === 'out') { const r = q.route[q.leg]; q.tx = r[0]; q.ty = r[1]; if (walkTo(q, dt) && ++q.leg >= q.route.length) q.gone = 1; }
  S.people = S.people.filter(q => !q.gone);
  for (const h of S.helpers) { const m = S.mats[h.m]; if (!m) continue; h.tx = m.x + h.dx; h.ty = m.y + h.dy; walkTo(h, dt); if (!h.moving) { h.f = h.dx < 0 ? 1 : -1; h.back = 0; } h.busy = !h.moving && m.who && m.who.st === 'treat'; }
  /* a helper works from the moment it has arrived */
  for (const m of S.mats) if (!m.helper && S.helpers.some(h => (h.m === m.i || S.path) && (!h.moving || S.path))) m.helper = 1;
  if (S.runner) { const r = S.runner, W = runnerStops(), w = W[r.leg % W.length]; r.tx = w[0]; r.ty = w[1]; if (r.wait > 0) { r.wait -= dt; r.moving = 0; } else if (walkTo(r, dt)) { r.leg++; r.wait = .5; emit('carry', { x: r.x, y: r.y }); } }
  /* loose coins */
  for (const d of S.drops) { d.t += dt; if (d.t >= SCENE.coinAutoCollect || d.t > .45 && hypot(p.x - d.x, p.y - d.y) < 1.25) { d.got = 1; S.coins += d.v; emit('coin', { x: d.x, y: d.y, v: d.v, near: hypot(p.x - d.x, p.y - d.y) < 1.4 }); } } S.drops = S.drops.filter(d => !d.got);
  /* rack */
  if (!has('runner') && !S.path && hypot(p.x - RACK[0], p.y - RACK[1] - .3) < 1.6 && p.herbs < SCENE.carry) { S.rk = (S.rk || 0) - dt; if (S.rk <= 0) { S.rk = .16; p.herbs++; emit('pick', {}); } }
  /* the trouble by hand */
  S.job = null;
  if (S.trouble && S.path === 'water' && !S.answer && S.mud > 0 && S.troubleT > 1) { const n = hypot(p.x - 5, p.y - 5.6) < 1.1; S.job = { k: S.mudJob / SCENE.water.clearTime, on: n }; if (S.mud >= SCENE.water.mudLimit || S.mudJob > 0) { if (n) { S.mudJob += dt; p.act = 1; if (S.mudJob >= SCENE.water.clearTime) { S.mudJob = 0; S.mud = 0; emit('cleared'); } } else S.mudJob = 0; } }
  if (S.trouble && S.path === 'herb' && !S.answer) { const q = S.queue.find(a => a.shopper && a.y < 16); const n = q && hypot(p.x - 2.15, p.y - 9.6) < 1; S.job = { k: S.handT / SCENE.herb.handOutTime, on: !!n }; if (n) { S.handT += dt; p.act = 1; if (S.handT >= SCENE.herb.handOutTime) { S.handT = 0; S.queue.splice(S.queue.indexOf(q), 1); q.full = 1; q.mood = 1; q.st = 'out'; q.v = 3; q.leg = 0; q.route = [[-1, q.y - .6], [-7, q.y - .4]]; drop(1.9, 9.4, SCENE.herb.shopperPay); emit('sale', { x: 2, y: 9 }); } } else S.handT = 0; }
  if (S.trouble) S.troubleT += dt;
  pads(dt); if (S.phase === 'choice') choice(dt);
  if (S.phase === 'turn') { S.trT += dt; if (S.trT >= SCENE.era.transform) { S.phase = 'play'; S.townT = 0; } }
  if (S.town && S.phase === 'play') { S.townT += dt; if (!S.ended && S.townT >= SCENE.era.endCardAfter) { S.ended = 1; emit('end'); } }
  for (const q of S.crowd) { q.wait -= dt; if (q.wait > 0) continue; if (walkTo(q, dt) || !q.moving) { q.back = 0; if (!q.set) { q.set = 1; q.f = q.x < 5 ? 1 : -1; } } }
  if (S.guide) { const g = S.guide, q = S.path === 'water' ? (S.town ? [7.6, 5.35] : [8.95, 3.5]) : S.town ? [5, 6.5] : [5.75, 5.95]; g.tx = q[0]; g.ty = q[1]; g.v = 1.9; walkTo(g, dt); if (!g.moving) { g.back = 0; g.f = -1; } }
  for (const h of S.trav || []) if (h.leaving) { h.tx = h.k === 'water' ? .5 : 9.5; h.ty = -.8; h.v = 1.5; walkTo(h, dt); if (h.y < -.6) h.gone = 1; } S.trav = (S.trav || []).filter(h => !h.gone);
}
const runnerStops = () => S.path === 'herb' ? [[8.0, 11.3], [6.2, 8], [4.1, 8], [6.2, 8]] : S.path === 'water' ? [[9.2, 6.6], [9, 3.2], [9.2, 6.6], [8.3, 11.3]] : [[7.6, 11.3], [6.1, 8], [4, 8], [6.1, 8]];
function movePlayer(dt) {
  const p = S.p, I = INPUT; let ix = I.x, iy = I.y; if (!ix && !iy && I.go) { const dx = I.go[0] - p.x, dy = I.go[1] - p.y, d = hypot(dx, dy); if (d < .1 || (I.goT -= dt) < 0) I.go = null; else { const k = min(1, d * 2.6); ix = dx / d * k; iy = dy / d * k; const fx = FIRE[0] - p.x, fy = FIRE[1] - p.y, al = fx * ix + fy * iy, sd = ix * fy - iy * fx; if (d > .9 && al > 0 && hypot(fx, fy) < 1.5 && abs(sd) < .95) { const s = sd > 0 ? 1 : -1; [ix, iy] = [ix * .35 + iy * s, iy * .35 - ix * s]; } }   /* a tap walks round the fire */ }
  const k = min(1, dt * 13); p.vx = lerp(p.vx, ix * SCENE.walkSpeed, k); p.vy = lerp(p.vy, iy * SCENE.walkSpeed, k); const v = hypot(p.vx, p.vy); p.x += p.vx * dt; p.y += p.vy * dt; p.moving = v > .35 ? 1 : 0; if (p.moving) { p.ph += v * dt * 3.3; p.idle = 0; if (abs(p.vx) > .3) p.f = p.vx > 0 ? 1 : -1; p.back = p.vy < -abs(p.vx) * .7 ? 1 : 0; } else { p.idle = (p.idle || 0) + dt; if (p.idle > .5) p.back = 0; }
  const push = (x, y, r) => { const dx = p.x - x, dy = p.y - y, d = hypot(dx, dy); if (d < r && d > .001) { p.x = x + dx / d * r; p.y = y + dy / d * r; } };
  push(FIRE[0], FIRE[1], has('fire') ? .95 : .8); if (!S.town) push(8.6, 13, .75); if (S.path !== 'water' && !(S.town && S.path === 'herb')) { push(RACK[0] - .55, RACK[1], .5); push(RACK[0] + .55, RACK[1], .5); } if (S.path === 'water') push(5, S.town ? 1.6 : 1.7, 1.1);
  p.x = clamp(p.x, .15, 9.85); p.y = clamp(p.y, S.town ? (S.path === 'herb' ? 5.3 : 2.4) : S.path === 'herb' ? 4.9 : 1.3, 15.8);
}
function pads(dt) {
  const u = nextUpgrade(), p = S.p; if (!u) { S.pad = null; return; }
  if (!S.pad || S.pad.id !== u.id) { S.pad = { id: u.id, label: u.label, cost: u.cost, x: PADS[u.id][0], y: PADS[u.id][1], paid: S.paid[u.id] || 0, dw: 0, age: 0 }; if (hypot(p.x - S.pad.x, p.y - S.pad.y) < .72) S.pad.away = 1; }
  const d = S.pad; d.age += dt; const on = hypot(p.x - d.x, (p.y - d.y) * 1.15) < .72; if (!on) { d.dw = 0; d.away = 0; d.on = 0; return; } if (d.away && p.moving) d.away = 0; if (d.away || hypot(p.vx, p.vy) > 1.1) { d.dw = 0; return; }
  d.on = 1; d.dw += dt; if (d.dw < SCENE.padDelay) return; const want = d.cost * dt / SCENE.padPay; d.acc = (d.acc || 0) + want; const n = min(floor(d.acc), S.coins, d.cost - d.paid); d.acc = min(1.5, d.acc - floor(d.acc)); if (n > 0) { S.coins -= n; d.paid += n; S.paid[d.id] = d.paid; emit('pay', { x: d.x, y: d.y, n }); }
  if (d.paid >= d.cost) { S.pad = null; buy(d.id); }
}
function addHelper(i, from) { const l = i ? 'helper2' : 'helper1'; S.helpers.push({ look: l, m: i, dx: i ? .8 : -.8, dy: .14, x: from ? from[0] : i ? 12 : -2.4, y: from ? from[1] : 7.6, v: 2.8, f: 1, ph: 0, moving: 1, mood: 1 }); }
function buy(id) {
  S.owned[id] = 1; const d = PADS[id]; emit('buy', { id, x: d[0], y: d[1] });
  if (id === 'helper') addHelper(0); if (id === 'mat') { S.mats.push(mat(1, SCENE.start.herbsMat2)); addHelper(1); }
  if (id === 'runner') { S.p.herbs = 0; S.runner = { x: 11, y: 12, v: 2.5, leg: 0, wait: 0, ph: 0, f: -1, moving: 1, mood: 1 }; }
  if (id === 'fire') openChoice(); if (id === 'drain' || id === 'stall') answer(); if (id === 'era') startTown();
}
function openChoice() { S.phase = 'choice'; S.travT = 0; S.holdT = 0; S.ember = 1; S.choiceAt = S.coins; S.trav = [{ k: 'water', x: 3.6, y: -.8, v: 1, f: -1, ph: 0, tx: 2, ty: 2.6 }, { k: 'herb', x: 6.6, y: -.8, v: 1, f: 1, ph: 2, tx: 8, ty: 2.6 }]; for (const h of S.trav) h.v = hypot(h.tx - h.x, h.ty - h.y) / SCENE.choice.travellersWalkIn; emit('choice'); }
function choice(dt) {
  const p = S.p; S.travT += dt; for (const h of S.trav) { walkTo(h, dt); if (!h.moving) { h.back = 0; h.f = h.k === 'water' ? 1 : -1; } }
  if (S.ember === 1 && S.travT > .8 && hypot(p.x - 5, p.y - 9) < 2.4) { S.ember = 2; emit('ember'); }
  let on = null; if (S.ember === 2 && S.travT > SCENE.choice.travellersWalkIn) for (const h of S.trav) if (hypot(p.x - h.x, p.y - h.y) < 1.45) on = h.k;
  if (on && on !== S.holdK) { S.holdT = 0; S.holdK = on; } S.holdOn = on; if (!on) S.holdT = max(0, S.holdT - dt); if (on) {   // stepping out for a moment does not lose it all
    S.holdT += dt; if (S.holdT >= SCENE.choice.hold) choose(on); }
}
function choose(k) {
  S.path = k; S.phase = 'play'; S.ember = 0; S.holdOn = null; S.holdT = 0; S.mud = 0; S.trouble = 0; S.shopT = SCENE.herb.shopperAfter; S.chosenAt = S.t; S.p.herbs = 0;
  for (const h of S.trav || []) if (h.k !== k) h.leaving = 1; const me = (S.trav || []).find(h => h.k === k); if (me) S.guide = { ...me, moving: 1 }; S.trav = (S.trav || []).filter(h => h.k !== k);
  if (!S.runner) S.runner = { x: 8, y: 11.3, v: 2.5, leg: 0, wait: 0, ph: 0, f: -1, moving: 1, mood: 1 };
  if (k === 'water') { relocate(WPLACES.house.slice(0, SCENE.water.places)); for (const [i, h] of S.helpers.entries()) { h.m = i ? 1 : 0; h.dx = i ? 1.55 : -1.45; h.dy = .25; } }
  else S.mats.forEach(m => { m.helper = 1; });
  emit('chosen', { k });
}
function relocate(pl) { const old = S.mats; S.mats = pl.map((q, i) => ({ ...mat(0, 6), i, x: q[0], y: q[1], helper: 1, who: old[i] ? old[i].who : null, next: old[i] ? old[i].next : null, k: old[i] ? old[i].k : 0 })); for (const m of S.mats) if (m.who && m.who.st !== 'go') { m.who.st = 'go'; m.who.v = 2.7; m.k = 0; } for (const o of old.slice(pl.length)) for (const q of [o.who, o.next]) if (q) { q.st = 'q'; S.queue.unshift(q); } }
function answer() { S.answer = 1; S.trouble = 0; S.mud = 0; S.job = null; if (S.path === 'water') relocate(WPLACES.house); else { for (const q of S.queue.filter(q => q.shopper)) { S.queue.splice(S.queue.indexOf(q), 1); q.st = 'shop'; q.v = 3; S.shops.push(q); } S.shopT = 1; } emit('answer', { k: S.path }); }
function startTown() {
  S.town = 1; S.phase = 'turn'; S.trT = 0; if (S.path === 'water') { relocate(WPLACES.town); for (const [i, h] of S.helpers.entries()) { h.m = i ? 1 : 0; h.dx = i ? 1.35 : -1.35; h.dy = .1; } }
  S.crowd = []; const spots = [[3.1, 11.8], [3.7, 13.4], [4.5, 14.5], [5.5, 14.7], [6.4, 13.6], [6.9, 11], [3.2, 10.6], [6.9, 14.6]]; for (let i = 0; i < SCENE.era.crowd; i++) S.crowd.push(person(1 + (i * 5) % 13, { x: i % 2 ? 3 + i * .5 : 11 + i, y: i % 2 ? 18.6 : 14 + i * .3, tx: spots[i][0], ty: spots[i][1], mood: 1, v: 2.3, wait: 2.6 + i * .25, st: 'crowd' })); emit('town', { k: S.path });
}
/* put the game at a given moment (used by Skip ahead, Try the other path, and the ?go= addresses) */
function jump(to, coins) {
  startGame(); const s = S; s.hint = null; for (const u of SCENE.upgrades) s.owned[u.id] = 1; s.mats.push(mat(1, 6)); addHelper(0, [2.2, 7.1]); addHelper(1, [7.8, 7.1]); s.mats.forEach(m => { m.helper = 1; m.herbs = 6; }); s.runner = { x: 7.6, y: 11.3, v: 2.5, leg: 0, wait: 0, ph: 0, f: -1, moving: 0, mood: 1 };
  while (s.queue.length < 6) { const q = addPatient(); q.y = QY(s.queue.length - 1); q.x = QX(s.queue.length - 1); } s.served = 26; s.p.x = 5; s.p.y = 10.9; s.next = 1; openChoice(); if (coins != null) s.coins = s.choiceAt = coins; else s.coins = s.choiceAt = 12;
  if (to === 'choice') return; const [k, town] = to.split('-'); choose(k); s.p.y = k === 'water' ? 5.8 : 8; s.p.x = k === 'water' ? 3.4 : 3.6; s.trav = [];
  if (town) { s.answer = 1; s.seenTrouble = 1; s.trouble = 0; if (k === 'water') relocate(WPLACES.house); s.owned[SCENE[k].answer.id] = 1; s.owned.era = 1; s.p.y = 10.9; startTown(); s.trT = SCENE.era.transform; for (const q of s.crowd) { q.x = q.tx; q.y = q.ty; q.wait = 0; } EV = []; }
}
const INPUT = { x: 0, y: 0, go: null, goT: 0 };
