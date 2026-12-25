// Game rules only. No drawing, no DOM. Fixed step. Runs in Node too (see bot.mjs).
export const SCENE = {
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
    mudPerPatient: 4, mudLimit: 50, mudSpeed: 0.8, clearTime: 2.0,
    answer: { id: "drain", label: "Stone Drain", cost: 120, places: 5, mud: 0 } },
  herb: { places: 2, treat: 3.5, pay: 16, arrivalEvery: 1.9,
    shopperAfter: 12, shopperEvery: 2.5, shopperBlocks: 1.6, shopperPay: 4, handOutTime: 1.0,
    answer: { id: "stall", label: "Market Stall", cost: 120 } },
  era: { label: "NEW ERA", cost: 300, transform: 6.0, payFactor: 2, crowd: 8,
    upperFloor: 250, endCardAfter: 25 }
};
const S = SCENE;
export const STEP = 1 / 30;

// Places in metres, x right, y towards the player. The queue comes over the dune at the
// upper left instead of from below, so the camera sees the faces of the people who wait.
export const L = {
  fire: { x: 5, y: 9 }, rack: { x: 7.75, y: 10.6 }, stone: { x: 8.5, y: 13.1 },
  mats: [{ x: 3.25, y: 7.0 }, { x: 6.8, y: 7.0 }],
  pool: { x: 4.6, y: 3.6, a: 2.25, b: 1.35 },
  pool2: { x: 9.3, y: 2.5, a: 1.25, b: .95 }, pool3: { x: 9.3, y: 6.9, a: 1.25, b: .95 }, pond: { x: 9.3, y: 6.9, a: .72, b: .55 },
  herbHouse: { x: 5.2, y: 3.2 },
  stall: { x: 8.95, y: 5.1 },
  travW: { x: 2.0, y: 3.0 }, travH: { x: 8.0, y: 3.0 },
  pads: { helper: [3.0, 10.4], mat: [6.8, 7.0], runner: [5.9, 11.5], herbs: [5.9, 11.5], train: [3.0, 10.4], fire: [5, 11.1],
    drain: [7.5, 6.3], stall: [7.7, 7.0], era: [5, 11.1], upper: [2.8, 10.2] },
  clear: { x: 5.4, y: 5.45 }, jars: { x: 2.5, y: 6.5 },
  queue0: [[1.95, 8.1], [1.55, 6.8], [1.3, 5.3], [1.05, 3.6], [.75, 1.6], [.3, -.8], [-.4, -4], [-1.2, -8], [-2.4, -13]],
  queueW: [[1.7, 5.9], [1.1, 4.7], [.95, 3.0], [.7, 1.0], [.2, -1.4], [-.5, -4.6], [-1.3, -8], [-2.5, -13]],
  queueH: [[2.0, 6.0], [1.3, 4.9], [1.0, 3.2], [.7, 1.2], [.2, -1.2], [-.5, -4.6], [-1.3, -8], [-2.5, -13]],
};
const poolSpots = [[3.2, 3.9], [4.4, 4.35], [5.6, 4.0], [4.0, 3.0], [5.3, 2.95]];
const herbSpots = [[4.05, 3.7], [6.45, 3.7]];

export function pathAt(P, s) { // s metres from the front
  for (let i = 0; i < P.length - 1; i++) {
    const dx = P[i + 1][0] - P[i][0], dy = P[i + 1][1] - P[i][1], l = Math.hypot(dx, dy);
    if (s <= l || i === P.length - 2) { const q = s / l; return [P[i][0] + dx * q, P[i][1] + dy * q]; }
    s -= l;
  }
}

export function create(opts = {}) {
  let seed = opts.seed || 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const G = {
    t: 0, coins: S.start.coins, served: 0, owned: [], path: null, phase: 'camp', // camp choice built trouble answered clay
    player: { x: 4.22, y: 7.1, vx: 0, vy: 0, dir: -Math.PI / 2, herbs: 0, ember: false, still: 0, busy: 0 },
    waiting: [], active: [], leaving: [], helpers: [], coinsOnGround: [], places: [], visitors: [], shopLine: [],
    pad: null, arrival: S.start.firstArrival, nid: 1, ev: [],
    choice: null, mud: 0, mudClear: 0, muddy: false, shopT: 0, hand: 0, sinceChoice: 0, troubleSeen: false,
    transform: -1, sinceClay: 0, ended: false, atChoice: null, upper: false, stallServe: 0,
  };
  const has = id => G.owned.includes(id);
  G.has = has;
  const ev = (type, o = {}) => G.ev.push({ type, ...o });
  const dist = (a, x, y) => Math.hypot(a.x - x, a.y - y);
  let lastLook = -1;

  function mkPatient(kind = 'patient') {
    let look = Math.floor(rnd() * 8); if (look === lastLook) look = (look + 3) % 8; lastLook = look;
    return { id: G.nid++, kind, look, need: Math.floor(rnd() * 4), idle: rnd(), s: 0, x: 0, y: 0, dir: 0, state: 'queue', t: 0, speed: 2.1 + rnd() * .5 };
  }
  const Q = () => G.path === 'water' ? L.queueW : G.path === 'herb' ? L.queueH : L.queue0;
  const GAP = .86;
  function spawn(kind, s) { const p = mkPatient(kind); p.s = s ?? Math.max(9.5, G.waiting.length * GAP + 6); [p.x, p.y] = pathAt(Q(), p.s); G.waiting.push(p); return p; }

  function mkPlace(x, y, herbs, helper, wx, wy) { return { x, y, herbs, helper, cur: null, next: null, wx, wy, dry: false }; }
  G.places.push(mkPlace(L.mats[0].x, L.mats[0].y, S.start.herbsMat1, false, 1.95, 7.9));
  for (let i = 0; i < S.start.queue; i++) { spawn('patient', i * GAP); }
  { const p = G.waiting.shift(), m = G.places[0]; p.look = 0; p.need = 2; p.x = m.x; p.y = m.y; p.state = 'settle'; p.prog = 0; m.cur = p; } // the first one already sits by the fire

  // ---- upgrades
  function setPad(id, label, cost) { G.pad = id ? { id, label, cost, paid: 0, x: L.pads[id][0], y: L.pads[id][1], fresh: G.t } : null; if (id) ev('pad', { id }); }
  function nextPad() {
    if (G.path === null) {
      const u = S.upgrades.find(u => !has(u.id));
      if (u && G.phase === 'camp') return setPad(u.id, u.label, u.cost);
      return setPad(null);
    }
    if (G.phase === 'built') return setPad(null);
    if (G.phase === 'trouble') { const a = S[G.path].answer; return setPad(a.id, a.label, a.cost); }
    if (G.phase === 'answered') return setPad('era', S.era.label, S.era.cost);
    if (G.phase === 'clay' && !G.upper) return setPad('upper', 'Upper Floor', S.era.upperFloor);
    setPad(null);
  }
  function addHelper(id, x, y, place) { const h = { id, x, y, hx: x, hy: y, place, dir: 0 }; G.helpers.push(h); return h; }
  function buy(id, quiet) {
    if (has(id)) return;
    G.owned.push(id); ev('buy', { id, quiet });
    if (id === 'helper') { G.places[0].helper = true; addHelper('helperA', L.mats[0].x + .95, L.mats[0].y - .15, 0); }
    if (id === 'mat') { G.places.push(mkPlace(L.mats[1].x, L.mats[1].y, S.start.herbsMat2, true, 5.55, 6.4)); addHelper('helperB', L.mats[1].x + .95, L.mats[1].y - .15, 1); }
    if (id === 'runner') { const r = addHelper('runner', L.rack.x - .9, L.rack.y - .6, null); r.leg = 0; r.herbs = 4; for (const p of G.places) p.herbs = S.matHerbMax; }
    if (id === 'fire') { G.phase = 'choice'; G.choice = { t: 0, hold: null, holdT: 0, done: null, open: false }; G.atChoice = null; }
    if (id === 'drain') { G.phase = 'answered'; G.mud = 0; G.muddy = false; const p = poolSpots[4]; G.places.push(mkPlace(p[0], p[1], 6, true, 2.0, 4.6)); }
    if (id === 'stall') { G.phase = 'answered'; for (const p of G.waiting.filter(p => p.kind === 'shopper')) toStall(p); G.waiting = G.waiting.filter(p => p.kind !== 'shopper'); }
    if (id === 'era') { G.transform = 0; G.phase = 'turning'; }
    if (id === 'upper') { G.upper = true; }
    nextPad();
  }
  function toStall(p) { p.state = 'shop'; if (G.shopLine.length < 4) G.shopLine.push(p); else leave(p, true); }

  function choose(path) {
    G.path = path; G.phase = 'built'; G.sinceChoice = 0; G.choice.done = path; G.choice.doneT = 0; G.player.ember = false;
    for (const pl of G.places) for (const p of [pl.cur, pl.next]) if (p) { leave(p); }
    const spots = path === 'water' ? poolSpots : herbSpots;
    G.places = spots.slice(0, S[path].places).map(([x, y]) => path === 'water' ? mkPlace(x, y, 6, true, 2.0, 4.6) : mkPlace(x, y, 6, true, x - .95, 5.15));
    const at = path === 'water' ? [[2.0, 4.75], [6.7, 4.95]] : [[5.0, 3.35], [7.4, 3.35]];
    G.helpers.forEach((h, i) => { if (h.id !== 'runner') { [h.hx, h.hy] = at[i]; h.place = i; } });
    for (const p of G.waiting) { let best = 0, bd = 1e9; for (let s = 0; s < 14; s += .25) { const [x, y] = pathAt(Q(), s), d = Math.hypot(x - p.x, y - p.y); if (d < bd) { bd = d; best = s; } } p.s = Math.max(best, .2); p.shift = 1; }
    G.arrival = Math.min(G.arrival, S[path].arrivalEvery);
    ev('chosen', { path }); nextPad();
  }

  function leave(p, happy = true) {
    p.state = 'leave'; p.t = 0; p.happy = happy; p.wp = 0;
    const r = rnd();
    p.route = G.phase === 'clay' || G.path ? (r < .55 ? [[7.3, 7.9 + r], [6.9, 11.6], [6.6 + r * 2, 18]] : [[7.6, 5.7], [10.6, 8.6], [13.5, 10.4]])
      : (p.x < 5 ? [[4.1, 10.6 + r * .5], [3.7 + r, 13.4], [3.6 + r * 2, 18]] : [[6.4, 10.0 + r * .5], [5.2 + r, 13.4], [5 + r * 2, 18]]);
    G.leaving.push(p);
  }
  function drop(x, y, v) { G.coinsOnGround.push({ id: G.nid++, x: x + (rnd() - .5) * .5, y: y + .75 + rnd() * .3, v, t: 0 }); }
  const payNow = () => G.path ? S[G.path].pay * (G.phase === 'clay' ? S.era.payFactor : 1) : has('herbs') ? S.payBetter : S.pay;
  const small = () => G.phase === 'clay' ? S.era.payFactor : 1;

  function go(p, x, y, v, dt) {
    const dx = x - p.x, dy = y - p.y, d = Math.hypot(dx, dy);
    if (d > .02) p.dir = Math.atan2(dx, dy);
    if (d <= v * dt) { p.x = x; p.y = y; p.v = 0; return true; }
    p.x += dx / d * v * dt; p.y += dy / d * v * dt; p.v = v; return false;
  }

  // ---- one step. obstacles: [x, y, r] round, or [x, y, r, x2] a lying capsule, so nobody gets wedged
  const obstacles = () => {
    const o = [[L.fire.x, L.fire.y, has('fire') ? 1.0 : .82], [L.stone.x, L.stone.y, .95], [L.rack.x - .8, L.rack.y, .30, L.rack.x + .8]];
    if (G.path === 'herb') o.push([3.0, 4.35, .25]); // walls, cauldron and stall: see minY
    return o;
  };
  // nobody can end up behind the houses or in the pocket between the cauldron and the stall
  const minY = x => G.path === 'water' ? 2.5 : G.path === 'herb' ? (x > 7.1 ? has('stall') ? 5.8 : 4.95 : 2.95) : 1.2;
  function step(dt, input) {
    G.t += dt;
    const P = G.player;
    // player
    let ix = input.x || 0, iy = input.y || 0; const il = Math.hypot(ix, iy);
    if (il > 1) { ix /= il; iy /= il; }
    const k = 1 - Math.exp(-dt * 14);
    P.vx += (ix * S.walkSpeed - P.vx) * k; P.vy += (iy * S.walkSpeed - P.vy) * k;
    P.x += P.vx * dt; P.y += P.vy * dt;
    for (const [ox0, oy, r, ox1] of obstacles()) { const ox = ox1 === undefined ? ox0 : Math.max(ox0, Math.min(ox1, P.x)); const dx = P.x - ox, dy = P.y - oy, d = Math.hypot(dx, dy); if (d < r + .22 && d > 1e-4) { P.x = ox + dx / d * (r + .22); P.y = oy + dy / d * (r + .22); } }
    P.x = Math.max(.1, Math.min(10.2, P.x)); P.y = Math.max(1.2, Math.min(14.6, P.y)); { const m = minY(P.x); if (P.y < m) P.y = Math.min(m, P.y + 7 * dt); }
    const sp = Math.hypot(P.vx, P.vy); P.speed = sp;
    if (sp > .3) P.dir = Math.atan2(P.vx, P.vy);
    P.still = sp < .5 ? P.still + dt : 0;
    P.treating = null; P.act = null;

    // arrivals
    const cap = G.path ? S.queueCapAfterChoice : S.queueCap;
    G.arrival -= dt;
    if (G.arrival <= 0) {
      if (G.waiting.length < cap) { spawn('patient'); }
      const A = S.arrivalEvery;
      G.arrival += G.path ? S[G.path].arrivalEvery : has('train') ? A.train : has('mat') ? A.mat : has('helper') ? A.helper : A.start;
      if (G.arrival < 0) G.arrival = 0;
    }
    if (G.path === 'herb' && !has('stall')) {
      if (G.sinceChoice >= S.herb.shopperAfter) {
        if (G.phase === 'built') trouble();
        G.shopT -= dt;
        if (G.shopT <= 0) { G.shopT += S.herb.shopperEvery; if (G.waiting.length < cap) spawn('shopper'); }
      }
    }
    if (has('stall')) {
      G.shopT -= dt;
      if (G.shopT <= 0) { G.shopT += S.herb.shopperEvery; if (G.shopLine.length < 4) { const p = mkPatient('shopper'); p.x = 12.5; p.y = 8.2; p.state = 'shop'; G.shopLine.push(p); } }
      G.shopLine.forEach((p, i) => { p.at = go(p, L.stall.x - .5 + i * .25, L.stall.y + 1.0 + i * .72, 2.6, dt); if (p.at) p.dir = Math.PI; });
      G.stallServe += dt;
      if (G.stallServe >= S.herb.shopperEvery) { G.stallServe = S.herb.shopperEvery; const p = G.shopLine[0]; if (p && p.at) { G.stallServe = 0; G.shopLine.shift(); p.jar = true; leave(p); p.route = [[11, 7.6], [14, 9.5]]; drop(L.stall.x - .5, L.stall.y + .3, S.herb.shopperPay * small()); } }
    }

    // queue
    const path = Q();
    G.waiting.forEach((p, i) => {
      const want = i * GAP; const v = p.s > want + 3 ? 2.9 : 1.9;
      const o = p.s; p.s = Math.max(want, p.s - v * dt); p.v = (o - p.s) / dt;
      const [x, y] = pathAt(path, p.s), wob = Math.sin(p.id * 2.4) * .16;
      const q = p.shift ? Math.min(1, dt * 5) : 1; if (p.shift && (p.shift -= dt * .5) <= 0) p.shift = 0;
      const nx = x + wob, ny = y + Math.cos(p.id * 1.7) * .08, dx = nx - p.x, dy = ny - p.y;
      if (p.v > .2) p.dir = Math.atan2(dx, dy);
      p.x += dx * q; p.y += dy * q; p.t += dt;
    });

    // treatment places
    const treatT = G.path ? S[G.path].treat : has('train') ? S.trainedTreat : S.helperTreat;
    for (const pl of G.places) {
      const front = G.waiting[0];
      const ready = front && front.s < 1.3;
      if (!pl.cur && pl.next) { pl.cur = pl.next; pl.next = null; pl.cur.state = 'toPlace'; }
      if (!pl.cur && ready) { pl.cur = G.waiting.shift(); pl.cur.state = 'toPlace'; }
      else if (pl.cur && !pl.next && ready && pl.helper && pl.cur.state === 'treat' && pl.cur.left < 1.5) { pl.next = G.waiting.shift(); pl.next.state = 'toWait'; }
      if (pl.next) go(pl.next, pl.wx, pl.wy, 3.0, dt);
      const p = pl.cur; if (!p) continue;
      if (G.path || has('runner')) pl.herbs = S.matHerbMax;
      p.t += dt;
      if (p.state === 'toPlace') { if (go(p, pl.x, pl.y, 3.3, dt)) { p.state = 'settle'; p.t = 0; p.prog = 0; ev('sit', { p, x: pl.x, y: pl.y }); } continue; }
      if (p.kind === 'shopper') { p.state = 'block'; p.prog = p.t / S.herb.shopperBlocks; if (p.t >= S.herb.shopperBlocks) { p.jar = true; drop(pl.x, pl.y, S.herb.shopperPay); pl.cur = null; leave(p); } continue; }
      if (p.state === 'settle') { if (p.t >= S.settle) p.state = 'need'; else continue; }
      if (p.state === 'need') { if (pl.herbs >= 1) { pl.herbs--; p.state = 'treat'; p.prog = 0; pl.dry = false; ev('begin', { x: pl.x, y: pl.y }); } else { if (!pl.dry) { pl.dry = true; ev('dry', { x: pl.x, y: pl.y }); } continue; } }
      const near = dist(P, pl.x, pl.y) < 1.45 && !P.ember;
      let rate = 0;
      if (pl.helper) { rate = 1 / treatT * (near ? S.assist : 1); if (G.path === 'water' && G.muddy) rate *= S.water.mudSpeed; }
      else if (near) rate = 1 / S.playerTreat;
      if (near && !P.treating) P.treating = pl;
      p.prog += rate * dt; p.left = rate ? (1 - p.prog) / rate : 99; p.by = rate > 0;
      if (p.prog >= 1) {
        pl.cur = null; G.served++; leave(p); drop(pl.x, pl.y, payNow());
        ev('healed', { p, x: pl.x, y: pl.y });
        if (G.path === 'water' && !has('drain')) { G.mud = Math.min(80, G.mud + S.water.mudPerPatient); if (G.mud >= S.water.mudLimit && !G.muddy) { G.muddy = true; ev('muddy'); if (G.phase === 'built') trouble(); } }
      }
    }
    // leaving
    for (const p of G.leaving) { p.t += dt; if (p.t < .45) { p.v = 0; continue; } const w = p.route[p.wp]; if (go(p, w[0], w[1], 2.7, dt)) { p.wp++; if (p.wp >= p.route.length) p.gone = true; } }
    G.leaving = G.leaving.filter(p => !p.gone);

    // helpers
    for (const h of G.helpers) {
      if (h.id === 'runner') {
        const stops = G.path ? [[8.0, 9.4], [G.path === 'water' ? 7.0 : 7.6, 5.2]] : [[L.rack.x - .8, L.rack.y - .75], [L.mats[1].x - .9, L.mats[1].y + .9], [L.mats[0].x + .3, L.mats[0].y + 1.0]];
        h.wait = (h.wait || 0) - dt; h.v = 0;
        if (h.wait <= 0 && go(h, ...stops[h.leg % stops.length], 2.6, dt)) { h.herbs = h.leg % stops.length === 0 ? 4 : h.herbs - 2; h.leg++; h.wait = .5; }
      } else {
        const at = go(h, h.hx, h.hy, 2.6, dt); const pl = G.places[h.place] || G.places[0];
        if (at) { // face the busiest patient close by
          let b = pl, bd = 9; for (const q of G.places) if (q.cur && q.cur.state === 'treat') { const d = Math.hypot(q.x - h.x, q.y - h.y); if (d < bd) { bd = d; b = q; } }
          h.dir = Math.atan2(b.x - h.x, b.y - h.y); h.work = !!(b.cur && b.cur.state === 'treat');
        } else h.work = false;
      }
    }

    // herbs by hand
    if (!has('runner') && !G.path && !P.ember) {
      P.busy -= dt;
      if (P.busy <= 0) {
        if (dist(P, L.rack.x, L.rack.y) < 1.6 && P.herbs < S.carry) { P.herbs++; P.busy = .14; ev('pick', { n: P.herbs }); }
        else for (const pl of G.places) if (dist(P, pl.x, pl.y) < 1.5 && P.herbs > 0 && pl.herbs < S.matHerbMax) { P.herbs--; pl.herbs++; P.busy = .14; ev('put', { x: pl.x, y: pl.y }); break; }
      }
    } else if (has('runner') && P.herbs) P.herbs = 0;

    // coins
    for (const c of G.coinsOnGround) {
      c.t += dt;
      if (!c.fly && (c.t >= S.coinAutoCollect || (c.t > .45 && dist(P, c.x, c.y) < 1.25))) { c.fly = 1e-3; ev('coinfly'); }
      if (c.fly) { c.fly += dt * 2.6; if (c.fly >= 1) { G.coins += c.v; c.gone = true; ev('coin', { v: c.v }); } }
    }
    G.coinsOnGround = G.coinsOnGround.filter(c => !c.gone);

    // pads
    const pad = G.pad;
    if (pad) {
      const on = dist(P, pad.x, pad.y) < .85; pad.on = on;
      if (on && P.still > S.padDelay && G.coins > 0) {
        const n = Math.min(G.coins, pad.cost - pad.paid, pad.cost / S.padPay * dt);
        G.coins -= n; pad.paid += n; pad.pouring = n > 0; if (n > 0) ev('pour', { q: pad.paid / pad.cost });
        if (pad.paid >= pad.cost - 1e-6) { G.coins = Math.round(G.coins * 100) / 100; buy(pad.id); }
      } else pad.pouring = false;
    }

    // the choice
    const C = G.choice;
    if (C && !C.done) {
      C.t += dt;
      if (!C.open && C.t >= S.choice.travellersWalkIn) { C.open = true; G.atChoice = G.coins; ev('open'); }
      if (C.open && !P.ember && dist(P, L.fire.x, L.fire.y) < 1.75) { P.ember = true; ev('ember'); }
      C.hold = null;
      if (P.ember) for (const [q, T] of [['water', L.travW], ['herb', L.travH]]) if (dist(P, T.x, T.y) < 1.45) C.hold = q;
      if (C.hold) { C.holdT += dt; if (C.holdT >= S.choice.hold) choose(C.hold); } else C.holdT = Math.max(0, C.holdT - dt * 3);
    } else if (C) { C.doneT += dt; }
    if (G.path) G.sinceChoice += dt;

    // by hand after the choice
    if (G.path === 'water' && G.muddy && !has('drain')) {
      if (dist(P, L.clear.x, L.clear.y) < 1.2 && P.still > .1) { G.mudClear += dt; P.act = 'clear'; if (G.mudClear >= S.water.clearTime) { G.mud = 0; G.muddy = false; G.mudClear = 0; ev('cleared'); } } else G.mudClear = Math.max(0, G.mudClear - dt);
    }
    if (G.path === 'herb' && !has('stall')) {
      const i = G.waiting.findIndex(p => p.kind === 'shopper' && p.s < 9);
      G.canHand = i >= 0;
      if (i >= 0 && dist(P, L.jars.x, L.jars.y) < 1.2 && P.still > .1) { G.hand += dt; P.act = 'hand'; if (G.hand >= S.herb.handOutTime) { G.hand = 0; const p = G.waiting.splice(i, 1)[0]; p.jar = true; leave(p); drop(p.x, p.y, S.herb.shopperPay); ev('handed', { x: p.x, y: p.y }); } } else G.hand = 0;
    } else G.canHand = false;

    // new era
    if (G.transform >= 0 && G.phase === 'turning') { G.transform += dt; if (G.transform >= S.era.transform) clay(); }
    if (G.phase === 'clay') {
      G.sinceClay += dt;
      if (!G.ended && G.sinceClay >= S.era.endCardAfter) { G.ended = true; ev('end'); }
      for (const v of G.visitors) {
        if (v.rest > 0) { v.rest -= dt; v.v = 0; continue; }
        const w = v.route[v.wp]; if (go(v, w[0], w[1], v.speed * .75, dt)) { v.wp++; if (v.wp >= v.route.length) { v.wp = v.loop; } v.rest = 1 + rnd() * 3; }
      }
      G.visitors = G.visitors.filter(v => !v.gone);
    }
  }
  function trouble() { G.phase = 'trouble'; ev('trouble', { path: G.path }); nextPad(); }
  function clay() {
    G.phase = 'clay'; G.sinceClay = 0; G.transform = S.era.transform; ev('clay');
    if (G.path === 'water') { const sp = [poolSpots[0], poolSpots[1], poolSpots[2], [L.pool2.x - .1, L.pool2.y + .2], [L.pool3.x - .1, L.pool3.y]]; G.places.forEach((p, i) => { if (sp[i]) { [p.x, p.y] = sp[i]; if (p.cur && p.cur.state !== 'toPlace') { p.cur.state = 'toPlace'; } if (i > 2) { p.wx = 7.5; p.wy = 6.0; } } }); }
    const spots = [[1.0, 11.5], [2.6, 12.6], [7.6, 9.2], [3.2, 9.0], [6.6, 13.2], [8.0, 11.9], [1.6, 9.6], [9.6, 9.4]];
    for (let i = 0; i < S.era.crowd; i++) { const v = mkPatient('visitor'); v.look = i; v.x = -1.5 - (i % 4) * .9; v.y = 8.6 + i * .55; const a = spots[i], b = spots[(i + 3) % 8]; v.state = 'visit'; v.route = [a, b, [a[0] * .5 + 2.5, a[1] * .5 + 5.8]]; v.loop = 0; v.wp = 0; v.rest = i * .12; G.visitors.push(v); }
    nextPad();
  }

  // ---- jumps (Skip ahead, ?go=, Try the other path)
  const give = ids => { for (const id of ids) buy(id, true); G.pad && 0; };
  G.jump = {
    choice(coins = 20) { give(S.upgrades.map(u => u.id)); G.coins = coins; G.choice.t = S.choice.travellersWalkIn - .6; G.pad = null; for (const h of G.helpers) { h.x = h.hx; h.y = h.hy; } while (G.waiting.length < 6) { const p = spawn('patient', G.waiting.length * GAP); } G.player.x = 5; G.player.y = 11.6; },
    choose(path) { if (!G.choice) G.jump.choice(); G.choice.open = true; if (G.atChoice === null) G.atChoice = G.coins; choose(path); G.helpers.forEach(h => { h.x = h.hx; h.y = h.hy; }); },
    trouble() { if (G.path === 'water') { G.mud = S.water.mudLimit; G.muddy = true; ev('muddy'); } else G.sinceChoice = Math.max(G.sinceChoice, S.herb.shopperAfter); if (G.phase === 'built') trouble(); G.coins = Math.max(G.coins, 120); },
    answer() { if (G.phase === 'built') G.jump.trouble(); buy(S[G.path].answer.id); G.coins = Math.max(G.coins, 300); },
    era() { buy('era'); },
    clay() { G.transform = S.era.transform; if (G.phase === 'turning') clay(); G.coins = Math.max(G.coins, 250); },
    end() { G.sinceClay = Math.max(G.sinceClay, S.era.endCardAfter); },
  };
  G.skip = () => {
    if (G.phase === 'camp') { G.jump.choice(); return 'choice'; }
    if (G.phase === 'choice') { if (!G.choice.open) { G.choice.t = 4; return 'choice'; } return 'must-choose'; }
    if (G.phase === 'built') { G.jump.trouble(); return 'trouble'; }
    if (G.phase === 'trouble') { G.jump.answer(); return 'answer'; }
    if (G.phase === 'answered') { G.jump.era(); return 'era'; }
    if (G.phase === 'turning') { G.jump.clay(); return 'clay'; }
    if (G.phase === 'clay' && !G.upper) { buy('upper'); return 'upper'; }
    G.jump.end(); return 'end';
  };
  G.step = step; G.buy = buy; G.obstacles = obstacles; G.minY = minY;
  nextPad();
  return G;
}
