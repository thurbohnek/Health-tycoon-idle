// Rules only. No drawing in here. Runs in the browser and in node (test bot).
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
    mudPerPatient: 4, mudLimit: 50, mudSpeed: 0.8, clearTime: 2.0,
    answer: { id: "drain", label: "Stone Drain", cost: 120, places: 5, mud: 0 } },
  herb: { places: 2, treat: 3.5, pay: 16, arrivalEvery: 1.9,
    shopperAfter: 12, shopperEvery: 2.5, shopperBlocks: 1.6, shopperPay: 4, handOutTime: 1.0,
    answer: { id: "stall", label: "Market Stall", cost: 120 } },
  era: { label: "NEW ERA", cost: 300, transform: 6.0, payFactor: 2, crowd: 8,
    upperFloor: 250, endCardAfter: 25 }
};
// The web: what must be lit before a point can be lit. Two points can be open at once.
const NEEDS = { helper: [], mat: ["helper"], runner: ["helper"], herbs: ["mat", "runner"], train: ["mat", "runner"], fire: ["herbs", "train"] };
const COST = Object.fromEntries(SCENE.upgrades.map(u => [u.id, u.cost]));
Object.assign(COST, { drain: 120, stall: 120, era: SCENE.era.cost, upper: SCENE.era.upperFloor });
const ANSWER_AFTER = 6; // seconds the trouble is felt before the web shows an answer (only in this version)
const LABEL = Object.fromEntries(SCENE.upgrades.map(u => [u.id, u.label]));
Object.assign(LABEL, { drain: "Stone Drain", stall: "Market Stall", era: "NEW ERA", upper: "Upper Floor" });

const FIRE = { x: 5, y: 9 }, RACK = { x: 8.2, y: 10.5 };
const MATS = [{ x: 3, y: 7 }, { x: 7, y: 7 }];
const POOL = [{ x: 2.5, y: 3.6 }, { x: 4.3, y: 2.9 }, { x: 6.1, y: 3.7 }, { x: 7.8, y: 2.9 }, { x: 4.4, y: 4.35 }];
const NEEDICONS = ["belly", "tooth", "arm", "tired"];

class Sim {
  constructor() {
    this.t = 0; this.coins = 0; this.served = 0; this.earned = 0;
    this.phase = "start"; this.path = null; this.owned = new Set(); this.paid = {};
    this.queue = []; this.people = []; this.nid = 1; this.drops = []; this.ev = [];
    this.nextArrival = SCENE.start.firstArrival; this.rnd = 7;
    this.slots = [this.mkSlot(MATS[0], SCENE.start.herbsMat1)];
    this.opened = false; this.bundles = [];
    this.mud = 0; this.ducks = false; this.fix = 0; this.troubleSeen = false; this.trouble = false;
    this.tPath = 0; this.nextShopper = SCENE.herb.shopperAfter; this.stallT = 0;
    this.eraT = 0; this.tTown = 0; this.choiceT = 0; this.nudge = 0;
    for (let i = 0; i < SCENE.start.queue; i++) this.arrive(true);
  }
  mkSlot(p, herbs) { return { p, herbs, who: null, next: null, st: "idle", left: 0, dur: 1, tapped: false, assist: false }; }
  r() { this.rnd = (this.rnd * 16807) % 2147483647; return this.rnd / 2147483647; }
  emit(k, d) { this.ev.push(Object.assign({ k }, d)); }
  has(id) { return this.owned.has(id); }
  get cap() { return this.path ? SCENE.queueCapAfterChoice : SCENE.queueCap; }
  get rate() {
    if (this.path) return SCENE[this.path].arrivalEvery;
    const a = SCENE.arrivalEvery;
    return this.has("train") ? a.train : this.has("mat") ? a.mat : this.has("helper") ? a.helper : a.start;
  }
  get pay() {
    let p = this.path ? SCENE[this.path].pay : this.has("herbs") ? SCENE.payBetter : SCENE.pay;
    return this.has("era") && this.phase === "town" ? p * SCENE.era.payFactor : p;
  }
  get treatTime() {
    if (this.path) return SCENE[this.path].treat;
    return this.has("train") ? SCENE.trainedTreat : SCENE.helperTreat;
  }
  queuePos(i) {
    const n = this.cap, gap = Math.min(.9, 7 / n);
    return { x: 1 + (i % 2 ? .42 : -.1) + Math.sin(i * 2.3) * .12, y: 8.5 + i * gap };
  }
  arrive(now, shopper) {
    if (this.queue.length >= this.cap) return null;
    const i = this.queue.length, q = this.queuePos(i), id = this.nid++;
    const e = { id, x: now ? q.x : .2 + this.r(), y: now ? q.y : 18.2, tx: q.x, ty: q.y, st: "queue", sp: 2.6,
      need: NEEDICONS[Math.floor(this.r() * 4)], shopper: !!shopper, look: id + 1, happy: false, wait: 0 };
    this.queue.push(e); this.people.push(e); return e;
  }
  requeue() { this.queue.forEach((e, i) => { const q = this.queuePos(i); e.tx = q.x; e.ty = q.y; }); }
  leave(e, how) {
    e.st = "leave"; e.happy = true; e.sp = 3.3;
    const right = e.tx > 5;
    e.way = this.path === "water" && !e.shopper ? [{ x: right ? 8.9 : 1.7, y: 5.6 }, { x: right ? 7.2 : 3.2, y: 11.5 }, { x: right ? 6 : 4.2, y: 18.6 }]
      : [{ x: right ? 6.7 : 3.4, y: 10.9 }, { x: 4.3 + this.r() * 1.8, y: 18.6 }];
    const w = e.way.shift(); e.tx = w.x; e.ty = w.y;
  }
  // --- what the player can do -------------------------------------------------
  open() { return openNodes(this); }
  tapRack() {
    if (this.has("runner") || this.path) return false;
    let best = null;
    this.slots.forEach((s, i) => { if (s.herbs < SCENE.matHerbMax && (!best || s.herbs < best.s.herbs)) best = { s, i }; });
    if (!best) return false;
    if (this.bundles.some(b => b.i === best.i && b.t < .45)) return false;
    this.bundles.push({ i: best.i, t: 0 }); this.emit("bundle", { i: best.i }); return true;
  }
  tapMat(i) {
    const s = this.slots[i]; if (!s) return false;
    if (this.path) { // after the fork a tap still helps: that one gets well faster
      if (!s.who || s.who.shopper || s.st !== "treat" || s.assist) return false;
      s.assist = true; this.helped = (this.helped || 0) + 1; this.emit("assist", { i }); return true;
    }
    if (!this.opened) { this.opened = true; this.emit("open"); return true; }
    if (s.who && !s.who.shopper) {
      if (s.st === "wait" && s.herbs < 1 && !this.has("runner")) { this.emit("noherbs", { i }); return false; }
      if (this.has("helper") && s.st !== "wait" && !s.assist) { s.assist = true; this.emit("assist", { i }); return true; }
      if (!s.tapped) { s.tapped = true; this.emit("treat", { i }); return true; }
    }
    return false;
  }
  tapDrop(d) { if (d.done) return; d.done = true; this.coins += d.v; this.emit("coin", { x: d.x, y: d.y, v: d.v }); }
  buy(id) {
    if (!this.open().includes(id)) return false;
    const need = COST[id] - (this.paid[id] || 0), pay = Math.min(need, Math.floor(this.coins));
    if (pay <= 0) { this.emit("short", { id, need }); return false; }
    this.coins -= pay; this.paid[id] = (this.paid[id] || 0) + pay;
    this.emit("pay", { id, v: pay });
    if (this.paid[id] >= COST[id]) this.own(id); else this.emit("short", { id, need: need - pay });
    return true;
  }
  own(id) {
    this.owned.add(id); this.emit("own", { id });
    if (id === "mat") this.slots.push(this.mkSlot(MATS[1], SCENE.start.herbsMat2));
    if (id === "fire") { this.phase = "choice"; this.choiceT = 0; }
    if (id === "drain") { this.slots.push(this.mkSlot(POOL[4], 0)); this.mud = 0; this.trouble = false; this.fix = 0; }
    if (id === "stall") {
      this.trouble = false; this.fix = 0; this.stallT = 0;
      this.queue.filter(e => e.shopper).forEach(e => { e.stall = true; this.leaveShopper(e); });
      this.queue = this.queue.filter(e => !e.shopper); this.requeue();
    }
    if (id === "era") { this.phase = "era"; this.eraT = 0; }
  }
  leaveShopper(e) { e.happy = true; e.st = "leave"; e.sp = 3; e.tx = 9; e.ty = 11.5; e.way = [{ x: 7, y: 18.6 }]; }
  choose(path) {
    if (this.phase !== "choice" || this.choiceT < SCENE.choice.travellersWalkIn * .6) return false;
    this.snap = { coins: this.coins, t: this.t, served: this.served };
    this.path = path; this.phase = "after"; this.tPath = 0;
    this.slots.forEach(s => { [s.who, s.next].forEach(e => { if (e) this.leave(e); }); });
    const P = path === "water" ? POOL.slice(0, 4) : MATS;
    this.slots = P.map(p => this.mkSlot(p, 0));
    this.nextArrival = 0.4; this.requeue(); this.emit("choose", { path }); return true;
  }
  tapTrouble() {
    if (!this.trouble || this.fix > 0) return false;
    if (this.path === "herb" && !this.queue.some(e => e.shopper)) return false;
    this.fix = this.path === "water" ? SCENE.water.clearTime : SCENE.herb.handOutTime;
    this.emit("fixing"); return true;
  }
  // --- time --------------------------------------------------------------------
  step(dt) {
    if (this.phase === "start") return;
    this.t += dt;
    if (this.phase === "choice") this.choiceT += dt;
    if (this.path) this.tPath += dt;
    // arrivals
    this.nextArrival -= dt;
    if (this.nextArrival <= 0) { this.nextArrival += this.rate; this.arrive(); }
    // bundles
    for (const b of this.bundles) { b.t += dt; if (b.t >= .6 && !b.done) { b.done = true; const s = this.slots[b.i]; if (s) s.herbs = Math.min(SCENE.matHerbMax, s.herbs + SCENE.carry); this.emit("stocked", { i: b.i }); } }
    this.bundles = this.bundles.filter(b => !b.done);
    // walking
    for (const e of this.people) {
      const dx = e.tx - e.x, dy = e.ty - e.y, d = Math.hypot(dx, dy), m = e.sp * dt;
      e.mv = d > .03;
      if (d <= m) { e.x = e.tx; e.y = e.ty; if (e.st === "leave") { if (e.way && e.way.length) { const w = e.way.shift(); e.tx = w.x; e.ty = w.y; } else e.gone = true; } }
      else { e.x += dx / d * m; e.y += dy / d * m; e.dir = Math.abs(dx) > .02 ? Math.sign(dx) : e.dir; }
    }
    this.people = this.people.filter(e => !e.gone);
    this.slots.forEach((s, i) => this.stepSlot(s, i, dt));
    // coins on the ground
    for (const d of this.drops) { d.age += dt; if (!d.done && d.age >= SCENE.coinAutoCollect) this.tapDrop(d); }
    this.drops = this.drops.filter(d => !d.done);
    this.stepPath(dt);
    if (this.phase === "era") { this.eraT += dt; if (this.eraT >= SCENE.era.transform) this.finishEra(); }
    if (this.phase === "town") { this.tTown += dt; if (this.tTown >= SCENE.era.endCardAfter && !this.ended) { this.ended = true; this.emit("end"); } }
  }
  finishEra() { this.phase = "town"; this.tTown = 0; for (let i = 0; i < SCENE.era.crowd; i++) this.arrive(); this.emit("town"); }
  stepSlot(s, i, dt) {
    const callAhead = () => {
      if (s.next || !this.opened || !this.queue.length) return;
      const e = this.queue[0]; if (Math.hypot(e.tx - e.x, e.ty - e.y) > 3) return;
      // a new arrival still far down the road is not called
      this.queue.shift(); s.next = e; e.sp = 5.2; e.st = "called";
      const water = this.path === "water";
      e.tx = s.p.x + (water ? (s.p.x < 5 ? -.9 : .9) : -1.05); e.ty = s.p.y + (water ? 1.0 : .35); this.requeue();
    };
    if (!s.who) { callAhead(); if (s.next) { s.who = s.next; s.next = null; s.who.st = "settle"; s.who.tx = s.p.x; s.who.ty = s.p.y; s.left = SCENE.settle; s.st = "settle"; s.tapped = false; s.assist = false; } }
    const e = s.who; if (!e) return;
    if (s.st === "settle") {
      s.left -= dt;
      if (s.left <= 0 && !e.mv) { s.st = "wait"; e.st = "wait"; }
    }
    if (s.st === "wait") {
      const auto = this.path || (this.has("helper")), shop = e.shopper;
      const needHerb = !this.path && !this.has("runner") && !shop;
      if (shop) { s.st = "treat"; s.dur = s.left = SCENE.herb.shopperBlocks; }
      else if ((auto || s.tapped) && (!needHerb || s.herbs > 0)) {
        if (needHerb) s.herbs--;
        s.st = "treat"; e.st = "treat"; s.dur = s.left = auto ? this.treatTime : SCENE.playerTreat;
        this.emit("start", { i });
      }
    } else if (s.st === "treat") {
      const v = (s.assist ? SCENE.assist : 1) * (this.path === "water" && this.mud >= SCENE.water.mudLimit && !this.has("drain") ? SCENE.water.mudSpeed : 1);
      s.left -= dt * v;
      if (s.left < 1.1) callAhead();
      if (s.left <= 0) {
        const v = e.shopper ? SCENE.herb.shopperPay * (this.phase === "town" ? 2 : 1) : this.pay;
        this.drops.push({ x: s.p.x + .75 + this.r() * .4, y: s.p.y + (this.path === "water" ? 1.5 : .75), v, age: 0, id: this.nid++ });
        this.earned += v; if (!e.shopper) { this.served++; if (this.path === "water" && !this.has("drain")) this.mud = Math.min(60, this.mud + SCENE.water.mudPerPatient); }
        this.emit("healed", { i, x: s.p.x, y: s.p.y, shopper: e.shopper, who: e.id }); this.leave(e); s.who = null; s.st = "idle";
      }
    }
  }
  stepPath(dt) {
    if (this.path === "water" && !this.has("drain") && !this.trouble && this.mud >= SCENE.water.mudLimit) { this.trouble = true; this.emit("trouble", { first: !this.troubleSeen }); if (!this.troubleSeen) this.troubleAt = this.t; this.troubleSeen = true; }
    if (this.path === "herb") {
      if (!this.has("stall")) {
        this.nextShopper -= dt;
        if (this.nextShopper <= 0) {
          this.nextShopper += SCENE.herb.shopperEvery; const e = this.arrive(false, true);
          if (e && !this.trouble) { this.trouble = true; this.emit("trouble", { first: !this.troubleSeen }); if (!this.troubleSeen) this.troubleAt = this.t; this.troubleSeen = true; }
        }
      } else {
        this.stallT += dt;
        if (this.stallT >= SCENE.herb.shopperEvery) { this.stallT -= SCENE.herb.shopperEvery; const v = SCENE.herb.shopperPay * (this.phase === "town" ? 2 : 1);
          this.drops.push({ x: 7.9 + this.r() * .5, y: 12.2, v, age: 0, id: this.nid++ }); this.earned += v; this.emit("sold", {}); }
      }
    }
    if (this.fix > 0) {
      this.fix -= dt;
      if (this.fix <= 0) {
        this.fix = 0;
        if (this.path === "water") { this.mud = 0; this.trouble = false; this.emit("fixed", {}); }
        else {
          const k = this.queue.findIndex(e => e.shopper);
          if (k >= 0) { const e = this.queue.splice(k, 1)[0]; this.leaveShopper(e); this.requeue(); this.drops.push({ x: e.x + .7, y: e.y, v: SCENE.herb.shopperPay, age: 0, id: this.nid++ }); this.earned += 4; }
          if (!this.queue.some(e => e.shopper)) this.trouble = false;
          this.emit("fixed", {});
        }
      }
    }
  }
}
function openNodes(s) {
  const o = [];
  if (!s.opened) return o;
  if (!s.path) { for (const u of SCENE.upgrades) if (!s.has(u.id) && NEEDS[u.id].every(n => s.has(n))) o.push(u.id); return o; }
  const ans = s.path === "water" ? "drain" : "stall";
  if (!s.has(ans)) { if (s.troubleSeen && s.t - (s.troubleAt || 0) > ANSWER_AFTER) o.push(ans); return o; }
  if (!s.has("era")) o.push("era");
  else if (s.phase === "town" && s.tTown > 2.8 && !s.has("upper")) o.push("upper");
  return o;
}
// Jump to a place in the story (test links, "Skip ahead" and "Try the other path").
function simAt(go, coins) {
  const s = new Sim(); s.phase = "work"; s.opened = true;
  if (!go) { s.phase = "start"; s.opened = false; return s; }
  if (go === "work") return s;
  ["helper", "mat", "runner", "herbs", "train", "fire"].forEach(id => { s.paid[id] = COST[id]; s.own(id); });
  for (let i = 0; i < 4; i++) s.arrive(true);
  s.coins = coins || 0; s.choiceT = SCENE.choice.travellersWalkIn; s.t = 115;
  if (go === "choice") return s;
  s.choose(go.startsWith("water") ? "water" : "herb");
  if (go.endsWith("town")) {
    const a = s.path === "water" ? "drain" : "stall"; s.troubleSeen = true; s.paid[a] = 120; s.own(a);
    s.paid.era = 300; s.own("era"); s.finishEra(); s.coins = 120;
  }
  s.ev = [{ k: "jump" }]; return s;
}
if (typeof module !== "undefined") module.exports = { Sim, simAt, SCENE, COST, openNodes };
