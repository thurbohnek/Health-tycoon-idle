// Input, sound, texts and the loop.
const $ = id => document.getElementById(id);
const SPEED = clamp(+Q.get("speed") || 1, .1, 12);
let bakeT = 0, bakeN = 1, hintT = 0, msgs = [], seenBundle = false, stepAcc = 0, last = 0, snapShown = false, ended = false, frames = [], simClock = 0;

// ---- sound: made by the browser, off at the start ----
const A = { on: false, ctx: null };
function audio(on) { A.on = on; if (on && !A.ctx) { try { const X = A.ctx = new (window.AudioContext || window.webkitAudioContext)(); A.out = X.createGain(); A.out.gain.value = .5; A.out.connect(X.destination); const n = X.createBuffer(1, X.sampleRate * 2, X.sampleRate), d = n.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { b = b * .97 + (Math.random() * 2 - 1) * .03; d[i] = b * 2 + (Math.random() < .0009 ? (Math.random() - .5) * 1.6 : 0); } const s = X.createBufferSource(); s.buffer = n; s.loop = true; const g = X.createGain(); g.gain.value = .22; s.connect(g).connect(A.out); s.start(); } catch (e) { A.ctx = null; } } if (A.ctx) on ? A.ctx.resume() : A.ctx.suspend(); $("snd").setAttribute("aria-pressed", on); $("snd").classList.toggle("on", on); }
function note(f, t = 0, d = .5, v = .16, type = "sine") { if (!A.on || !A.ctx) return; const X = A.ctx, o = X.createOscillator(), g = X.createGain(), n = X.currentTime + t; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + .012); g.gain.exponentialRampToValueAtTime(.0005, n + d); o.connect(g).connect(A.out); o.start(n); o.stop(n + d + .05); }
const chord = (a, d = .08, l = .8, v = .12) => a.forEach((f, i) => note(f, i * d, l, v, i % 2 ? "triangle" : "sine"));

// ---- texts ----
function say(t, l = 3.2, tr) { msgs.push({ t, l, tr }); }
function hud(dt) {
  $("coins").textContent = floor(sim.coins); const m = msgs[0]; let t = "", tr = false;
  if (m) { m.l -= dt; t = m.t; tr = m.tr; if (m.l <= 0) msgs.shift(); }
  else if (sim.phase === "work" && !sim.opened) t = "Light the first place";
  else if (sim.phase === "work" && !sim.has("helper") && sim.served < 1 && !sim.slots[0].tapped) t = "Now tap to help";
  else if (sim.phase === "work" && !sim.has("runner") && sim.slots.some(s => s.st === "wait" && s.herbs < 1)) t = "No herbs left. Tap the rack";
  else if (sim.phase === "work" && !sim.has("helper") && sim.coins >= COST.helper - (sim.paid.helper || 0)) t = "Tap the glowing point";
  else if (sim.phase === "after" && sim.trouble) t = sim.path === "water" ? "Tap the duck to clear the water" : "Tap the crowd to serve them";
  else if (sim.phase === "after" && !sim.helped && sim.tPath > 4) t = "Tap someone to help them faster";
  else if (sim.phase === "after" && sim.open().includes("era")) t = V.press > 0 ? "" : sim.coins >= COST.era - (sim.paid.era || 0) ? "Hold the fire" : "Save up. A new era is near";
  else if (sim.phase === "choice" && sim.choiceT > 4) t = "Take the ember to one of them"; else if (sim.phase === "choice") t = "Two travellers. One ember.";
  if (V.look > .6) t = "";
  const h = $("hint"); if (t && h.dataset.t !== t) { h.textContent = t; h.dataset.t = t; } h.classList.toggle("show", !!t); h.classList.toggle("bad", !!tr);
  $("back").classList.toggle("show", V.look > .3); $("skip").classList.toggle("hide", sim.phase === "start" || V.look > .3);
  $("era").textContent = sim.phase === "town" || sim.phase === "era" && sim.eraT > 3 ? "Clay Town" : "First Fire"; $("sub").textContent = $("era").textContent === "Clay Town" ? "3000 BC" : "Long ago";
  $("eracard").classList.toggle("show", V.cardT > 0); V.cardT = max(0, (V.cardT || 0) - dt);
  const ch = sim.phase === "choice" && sim.choiceT > 3 && V.look < .3, e = V.em;
  for (const k of ["water", "herb"]) { const d = $("card-" + k); d.classList.toggle("show", ch); const on = e.path === k ? e.s : 0, off = e.path && e.path !== k ? e.s : 0; d.style.opacity = ch ? 1 - off * .85 : 0; d.style.transform = `translateY(${(ch ? 0 : 14) - on * 26}px) scale(${1 + on * .04})`; }
}
function place2D() { // place the two cards over the hills
  const px = (x, y) => [(x - 195) * SC + VW / 2, (y + EX) * SC];
  const w = min(186, (min(VW, 460) - 24) / 2); for (const [k, q] of [["water", -1], ["herb", 1]]) { const d = $("card-" + k); d.style.width = w + "px"; const mid = VW / 2 + q * (LOW ? 155 * SC + w / 2 : w / 2 + 4); d.style.left = clamp(mid - w / 2, 8, VW - w - 8) + "px"; d.style.bottom = (LOW ? VH - 290 : VH - px(0, 398)[1]) + "px"; }
  const cs = ["water", "herb"].map(k => $("card-" + k)); for (const d of cs) d.style.minHeight = ""; const mh = max(...cs.map(d => d.offsetHeight)); for (const d of cs) d.style.minHeight = mh + "px";
}

// ---- events from the rules ----
function onEvents() {
  for (const e of sim.ev.splice(0)) {
    const at = i => { const s = sim.slots[i]; return s ? P2S(s.p.x, s.p.y) : [195, 600]; };
    switch (e.k) {
      case "open": V.born.open = V.t; spark(121, 585, 26, C.coral, 70, 60); chord([330, 440, 554]); go(3.9, 7.9); break;
      case "bundle": note(523, 0, .2, .1); go(6.9, 10.4, 1); break; case "stocked": { const p = at(e.i); spark(p[0], p[1], 8, "#cfe07a", 30, 20); note(660, 0, .25, .1); break; }
      case "treat": { const m = MATS[e.i]; go(sim.has("helper") ? m.x - 1.2 : m.x + 1.1, m.y + (sim.has("helper") ? -.35 : .2), sim.has("helper") ? 1 : -1, "treat"); note(392, 0, .3, .1); break; }
      case "assist": { const m = sim.slots[e.i].p, p = at(e.i); if (sim.path !== "water") go(m.x - 1.25, m.y - .3, 1, "treat"); spark(p[0], p[1] - 20, 12, "#b8f2df", 40, 40); note(494, 0, .3, .1); break; }
      case "healed": { const p = P2S(e.x, e.y); spark(p[0], p[1] - 24, 14, "#b8f2df", 46, 50); chord([659, 880], .07, .5, .07); if (!e.shopper && ((sim.served < 4 || sim.served % 8 === 0) && !V.words.length && sim.phase !== "choice")) V.words.push({ t: ["Better!", "Thank you!", "Oh, nice."][sim.served % 3], x: p[0] + 10, y: p[1] - 64, a: 0 }); if (V.pl.pose === "treat" && !sim.path) V.pl.pose = "stand"; break; }
      case "coin": { const p = P2S(e.x, e.y), q = PT(p[0], p[1] - 6); if (V.look < .4) V.fly.push({ k: "coin", a: q, b: coinHome(), t: 0, d: .6, h: 40 }); note(1175, 0, .16, .05, "triangle"); break; }
      case "pay": { const n = min(9, 2 + e.v / 12), b = e.id === "era" ? PT(195, 610) : nodePos(e.id); for (let i = 0; i < n; i++) V.fly.push({ k: "spark", a: PT(195, 606), b, t: -i * .11, d: .55, h: 26 + (i % 3) * 14, col: "#ffb070" }); note(700, 0, .2, .08); break; }
      case "short": V.shake[e.id] = V.t; note(196, 0, .2, .08); break; case "noherbs": say("No herbs", 1.4); note(196, 0, .2, .08); break;
      case "own": own(e.id); break;
      case "choose": V.born.path = V.t; V.bye = 0; V.ghost = ""; V.em = { path: "", s: 0, hold: 0, drag: false, to: 0 }; msgs = []; say("They will build it over there.", 4); chord(e.path === "water" ? [392, 523, 659, 784, 1047] : [330, 415, 494, 659, 831], .11, 1.4); { const p = e.path === "water" ? [84, 480] : [306, 480]; spark(p[0], p[1] - 20, 60, HUE[e.path], 130, 90, 1.6); for (let i = 0; i < 40; i++) spark(40 + i * 8, 500 + sin(i) * 34, 1, HUE[e.path], 30, 50, 1.8); go(e.path === "water" ? 4.9 : 4.7, e.path === "water" ? 5.1 : 7.5, 1); } break;
      case "trouble": if (e.first) { V.front = 0; say("Every cure brings a new problem.", 3.4, true); say(sim.path === "water" ? "The ducks moved in!" : "Everybody wants some!", 3.4, true); chord([311, 262, 220], .16, .7); } V.duckT = V.t; V.duckOut = 0; break;
      case "fixing": note(440, 0, .4, .1); if (sim.path === "water") { go(5, 4.9, 1, "treat"); V.duckOut = V.t + .4; for (let i = 0; i < 22; i++) spark(60 + i * 13, 500 + sin(i * 2) * 26, 1, "#a9e3ec", 50, 60, 1.5); } else go(2.1, 9.4, -1, "talk"); break;
      case "fixed": if (!sim.trouble) msgs = msgs.filter(m => !m.tr); chord([523, 659, 784], .07, .6); if (sim.path === "water") { for (let i = 0; i < 24; i++) spark(60 + i * 12, 500 + sin(i * 2) * 26, 1, "#d8ffff", 40, 60, 1.4); V.pl.pose = "stand"; } break;
      case "town": V.cardT = 2.6; V.born.town = V.born.town ?? V.t - 2.4; break; case "end": showEnd(); break;
      case "sold": note(988, 0, .15, .05, "triangle"); break;
    }
  }
}
function own(id) {
  msgs = msgs.filter(m => !m.tr); V.born[id] = V.t; const p = NODEAT[id] || [195, 600]; if (id !== "era") { spark(p[0], p[1], 34, "#ffc090", 100, 60, 1.3); chord([440, 554, 659, 880], .07, .8, .1); }
  if (id === "helper") say("She learns by watching you.", 3); if (id === "runner") say("It runs without you now.", 3.4);
  if (id === "mat") spark(269, 580, 24, C.celadon, 70, 50); if (id === "herbs") spark(318, 620, 26, "#cfe07a", 70, 50);
  if (id === "fire") { V.glowUp = 0; spark(195, 600, 70, "#ffb45c", 170, 170, 1.8); chord([196, 294, 392, 587, 784], .1, 1.6); V.hum = 1; note(98, .3, 2.6, .16); V.lookT = 0; msgs = []; V.pl.pose = "stand"; }
  if (id === "drain") { say("Clear again. The ducks approve.", 3.4); spark(322, 540, 40, "#a9e3ec", 100, 70, 1.4); V.frontOut = 1; V.duckOut = 0; if (!V.duckT) V.duckT = V.t; }
  if (id === "stall") { say("A line for shopping. A line for help.", 3.6); spark(312, 660, 40, HUE.herb, 100, 70, 1.4); V.frontOut = 1; }
  if (id === "era") { V.ring = 0; V.lookT = 0; msgs = []; chord([131, 196, 262, 392, 523, 784], .24, 3, .12); spark(195, 600, 90, "#ffd99a", 220, 190, 2.2); setTimeout(() => ground(sim.path || "water"), 30); }
  if (id === "upper") { spark(195, 330, 60, "#fff0c0", 160, 60, 1.6); chord([523, 659, 784, 1047, 1319], .08, 1.2); }
}
const coinHome = () => { const r = $("purse").getBoundingClientRect(); return [(r.left + 24 - VW / 2) / SC + 195, (r.top + 23) / SC - EX]; };
function go(x, y, dir, pose) { const P = V.pl; P.tx = x; P.ty = y; P.then = pose || "stand"; P.td = dir || 0; }

// ---- time for the picture ----
function tick(dt) { // dt in play time
  V.t += dt; const P = V.pl, dx = P.tx - P.x, dy = P.ty - P.y, d = Math.hypot(dx, dy), m = 4.4 * dt;
  if (d > m) { P.mv = true; P.x += dx / d * m; P.y += dy / d * m; if (abs(dx) > .05) P.dir = Math.sign(dx); } else { P.x = P.tx; P.y = P.ty; if (P.mv || P.then) { P.mv = false; if (P.then) P.pose = P.then; if (P.td) P.dir = P.td; P.then = ""; } }
  if (P.pose === "treat" && !sim.path && !sim.slots.some(s => s.st === "treat" || s.st === "wait" || s.st === "settle")) P.pose = "stand";
  V.glowUp += ((sim.has("fire") ? 1 : 0) - V.glowUp) * min(1, dt * 1.6); V.mud += (clamp((sim.path === "water" && !sim.has("drain") ? sim.mud : 0) / 50) - V.mud) * min(1, dt * 2.4); V.hum = max(0, V.hum - dt * .28);
  if (V.front >= 0) V.front += dt; V.frontOut = max(0, (V.frontOut || 0) - dt * .7); if (V.bye >= 0) V.bye += dt;
  if (sim.phase === "era") { V.ring = smooth(.7, 5, sim.eraT) * 1.55; V.era += (smooth(.9, 5.4, sim.eraT) - V.era) * min(1, dt * 5); if (V.born.town == null && sim.eraT > .9) V.born.town = V.t; } else if (sim.phase === "town") { V.ring = 2; V.era += (1 - V.era) * min(1, dt * 3); }
  // people who came over the hill to shop
  if (sim.path === "herb" && (sim.troubleSeen)) { if (V.shoppers.length < 5 && (V.shN = (V.shN || 0) - dt) <= 0) { V.shN = 1.1; const i = V.shoppers.length; V.shoppers.push({ look: 37 + i * 5, shopper: 1, x: 8.7, y: -4.2, a: 0, i, w: 0 }); } }
  for (const s of V.shoppers) { const st = sim.has("stall"), wp = [[9.0, .9], [9.35, 5.2], st ? [6.5 - (s.i % 2) * .25 + .2, 12.4 + s.i * .75] : [9.1 - (s.i % 2) * .9, 8.4 + s.i * .62 - (s.i % 2) * .2]]; const g = wp[min(2, s.w)], x = g[0] - s.x, y = g[1] - s.y, q = Math.hypot(x, y); s.a = min(1, s.a + dt * 1.4); s.mv = q > .06; if (s.mv) { const v = min(q, 2.7 * dt); s.x += x / q * v; s.y += y / q * v; s.d = x < 0 ? -1 : 1; } else if (s.w < 2) s.w++; else s.d = st ? 1 : -1; }
  // ember
  const e = V.em; if (sim.phase === "choice") { e.s += clamp((e.drag ? e.to : 0) - e.s, -dt * 2.6, dt * 2.1); if (e.s <= .004 && !e.drag) { e.s = 0; e.path = ""; } if (e.drag && e.s > .92) { e.hold += dt; if (floor(e.hold * 3) !== floor((e.hold - dt) * 3)) note(330 + e.hold * 120, 0, .35, .07); } else e.hold = 0; V.ghost = e.path; V.gA = e.path ? clamp(e.s * .55 + e.hold * .12) : 0; if (e.hold >= SCENE.choice.hold) { sim.choose(e.path); onEvents(); } }
  if (V.press > 0 || V.pressing) { V.press = clamp(V.press + (V.pressing ? dt / 1.0 : -dt * 3)); if (V.press >= 1) { V.press = 0; V.pressing = false; sim.buy("era"); } }
  for (const w of V.words) w.a += dt; V.words = V.words.filter(w => w.a < 1.6);
}
V.words = [];
function wordsDraw(c) { c.setTransform(SC * DPR, 0, 0, SC * DPR, (VW / 2 - 195 * SC) * DPR, EX * SC * DPR); for (const w of V.words) { const p = PT(w.x, w.y - w.a * 16); if (V.look > .4) continue; c.globalAlpha = min(1, w.a * 6) * (1 - smooth(1.1, 1.6, w.a)); c.font = `italic 600 ${max(15, 14 / SC)}px ${SERIF}`; c.textAlign = "center"; c.lineWidth = 4; c.lineJoin = "round"; c.strokeStyle = "rgba(40,24,48,.65)"; c.strokeText(w.t, p[0], p[1]); c.fillStyle = "#fff4e2"; c.fillText(w.t, p[0], p[1]); } c.globalAlpha = 1; }
function loop(now) {
  requestAnimationFrame(loop); let raw = min(.1, (now - last) / 1000 || 0); last = now; if (document.hidden) return; frames.push(raw); if (frames.length > 120) frames.shift();
  const dt = raw * SPEED; stepAcc += dt; const F = 1 / 30; let g = 0; while (stepAcc >= F && g++ < 60) { stepAcc -= F; sim.step(F); onEvents(); }
  if (sim.phase !== "start" && (bakeT += raw) > .5 && bakeN < AGES.length && !P0.pts.size) { bakeT = 0; ridge(bakeN++); }
  let q = dt; while (q > 0) { const s = min(q, .05); tick(s); q -= s; }
  if (!P0.pan) { V.lookT = clamp(V.lookT, 0, 11.1); if (V.lookT < .22) V.lookT += (0 - V.lookT) * min(1, raw * 4); } V.look += (V.lookT - V.look) * min(1, raw * (P0.pan ? 16 : 5)); if (V.look < .002) V.look = 0;
  draw(dt); wordsDraw(X); hud(raw);
}

// ---- touch, mouse, keys ----
const P0 = { id: null, x: 0, y: 0, pan: false, moved: false, pts: new Map(), pd: 0 };
const toD = e => [(e.clientX - VW / 2) / SC + 195, e.clientY / SC - EX];
function hit(x, y) {
  const near = (p, r) => Math.hypot(p[0] - x, p[1] - y) < r, m = 22 / SC + 4;
  if (V.look > .5) return null;
  if (sim.phase === "choice" && sim.choiceT >= SCENE.choice.travellersWalkIn) { const e = emberPos(); if (near(e, 46) || near(PT(195, 612), 44)) return ["ember"]; for (const [k, a] of [["water", 84], ["herb", 306]]) { const p = PT(a, 450); if (abs(p[0] - x) < 50 && abs(p[1] - y) < 62) return ["trav", k]; } }
  if (sim.trouble && near(troubleAt(), 34)) return ["trouble"];
  const open = sim.phase === "start" ? [] : sim.open(); let best = null; for (const id of open) if (id !== "era") { const p = nodePos(id), dx = abs(p[0] - x), d = Math.hypot(p[0] - x, p[1] - y); if ((d < 40 || dx < 62 && y > p[1] && y < p[1] + 78) && (!best || d < best[2])) best = ["node", id, d]; } if (best) return best;
  if (open.includes("era")) { const p = PT(195, 626); if (abs(p[0] - x) < 70 && y > p[1] - 74 && y < p[1] + 76) return ["era"]; }
  const [px, py] = UNPT(x, y);
  if (!sim.path) { if (!sim.has("runner") && sim.opened && abs(px - 318) < 46 && py > 585 && py < 690) return ["rack"]; for (let i = 0; i < sim.slots.length; i++) { const s = sim.slots[i], p = P2S(s.p.x, s.p.y); if (abs(p[0] - px) < 54 && py > p[1] - 72 && py < p[1] + 26) return ["mat", i]; } }
  if (sim.path) { let b = -1, bd = 34; sim.slots.forEach((s, i) => { const p = P2S(s.p.x, s.p.y), q = Math.hypot(p[0] - px, (p[1] - 20 - py) * .8); if (s.who && s.st === "treat" && !s.assist && q < bd) { bd = q; b = i; } }); if (b >= 0) return ["mat", b]; }
  for (const d of sim.drops) { const p = P2S(d.x, d.y); if (Math.hypot(p[0] - px, p[1] - py) < 26) return ["drop", d]; }
  if (Math.hypot(px - 334, py - 726) < 32) return ["old"]; return null;
}
function act(h) {
  if (!h) return; if (h[0] === "trouble") sim.tapTrouble(); if (h[0] === "node") sim.buy(h[1]); if (h[0] === "rack") sim.tapRack(); if (h[0] === "mat") { if (!sim.tapMat(h[1])) { const d = sim.drops.find(d => abs(d.x - sim.slots[h[1]].p.x) < 1.6); if (d) sim.tapDrop(d); } } if (h[0] === "drop") sim.tapDrop(h[1]); if (h[0] === "old") { V.hum = .6; note(110, 0, 1.6, .12); } onEvents();
}
function emberTo(x, y) { const e = V.em, side = x < 195 ? "water" : "herb"; if (!e.path || e.s < .1) e.path = side; let b = 0, bd = 1e9; const r = ROAD[e.path]; for (let i = 0; i < r.length; i++) { const p = PT(r[i][0], r[i][1] - lerp(76, 24, i / (r.length - 1))), d = Math.hypot(p[0] - x, p[1] - y); if (d < bd) { bd = d; b = i / (r.length - 1); } } if (e.path !== side && abs(x - 195) > 26) b = 0; e.to = b > .84 ? 1 : b; }
cv.addEventListener("pointerdown", e => {
  if (sim.phase === "start") return; P0.pts.set(e.pointerId, [e.clientX, e.clientY]); if (P0.pts.size > 1 && (sim.phase === "choice" || sim.phase === "era")) return; if (P0.pts.size === 2) { const [a, b] = [...P0.pts.values()]; P0.pd = Math.hypot(a[0] - b[0], a[1] - b[1]); P0.pan = true; P0.h = null; V.em.drag = false; V.pressing = false; return; } if (P0.pts.size > 2) return;
  try { cv.setPointerCapture(e.pointerId); } catch (_) { } const [x, y] = toD(e); P0.id = e.pointerId; P0.x = e.clientX; P0.y = e.clientY; P0.l0 = V.lookT; P0.moved = P0.pan = false; P0.h = sim.phase === "era" ? ["skip"] : hit(x, y);
  if (P0.h) { if (P0.h[0] === "ember") { V.em.drag = true; V.em.to = 0; } if (P0.h[0] === "trav") { V.em.drag = true; if (V.em.s < .1) V.em.path = P0.h[1]; V.em.to = V.em.path === P0.h[1] ? 1 : 0; } if (P0.h[0] === "era") { if (sim.coins >= COST.era - (sim.paid.era || 0)) V.pressing = true; else sim.buy("era"); onEvents(); } }
});
cv.addEventListener("pointermove", e => {
  if (!P0.pts.has(e.pointerId)) { const [x, y] = toD(e); cv.style.cursor = sim.phase !== "start" && hit(x, y) ? "pointer" : "grab"; return; } P0.pts.set(e.pointerId, [e.clientX, e.clientY]);
  if (P0.pts.size >= 2 && !P0.pan) { if (e.pointerId !== P0.id) return; } else if (P0.pts.size >= 2) { const [a, b] = [...P0.pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); V.lookT = clamp(V.lookT + (d - P0.pd) * .008, 0, 11.1); P0.pd = d; return; }
  const dx = e.clientX - P0.x, dy = e.clientY - P0.y; if (Math.hypot(dx, dy) > 9) P0.moved = true;
  if (V.em.drag) { const [x, y] = toD(e); if (P0.h[0] === "ember" || P0.moved) emberTo(x, y); return; }
  if (P0.h && P0.h[0] === "era") return; if (P0.moved && sim.phase !== "era" && sim.phase !== "choice") { P0.pan = true; P0.h = null; V.lookT = clamp(P0.l0 + dy * .0085 / SC * .8, 0, 11.1); }
});
function up(e) { P0.pts.delete(e.pointerId); if (P0.pan && P0.pts.size === 1) { const [[id, p]] = P0.pts; P0.id = id; P0.x = p[0]; P0.y = p[1]; P0.l0 = V.lookT; P0.moved = true; P0.h = null; return; } if (e.pointerId !== P0.id && P0.pts.size) return; V.em.drag = false; V.em.to = 0; V.pressing = false; if (P0.h && !P0.moved && e.type !== "pointercancel") { if (P0.h[0] === "skip") { if (sim.eraT > .8) skipEra(); } else act(P0.h); } P0.h = null; if (!P0.pts.size) P0.pan = false; }
cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
cv.addEventListener("wheel", e => { e.preventDefault(); if (sim.phase !== "start" && sim.phase !== "choice" && sim.phase !== "era") V.lookT = clamp(V.lookT - e.deltaY * .0022, 0, 11.1); }, { passive: false });
addEventListener("keydown", e => {
  if (sim.phase === "start" || e.target.closest && e.target.closest("#end.show") || (e.target.tagName === "BUTTON" && (e.key === "Enter" || e.key === " "))) return; const k = e.key;
  if (sim.phase === "choice" && (k === "ArrowLeft" || k === "ArrowRight")) { e.preventDefault(); if (sim.choiceT < 4) return; const w = k === "ArrowLeft" ? "water" : "herb", m = V.em; m.drag = true; if (m.path && m.path !== w && m.s > .05) m.to = 0; else { m.path = w; m.to = 1; } return; }
  if (sim.phase !== "choice" && sim.phase !== "era" && k === "ArrowUp") { e.preventDefault(); V.lookT = V.lookT < .3 ? .75 : min(11.1, V.lookT + .5); } if (k === "ArrowDown") { e.preventDefault(); V.lookT = V.lookT < .8 ? 0 : V.lookT - .5; } if (k === "Escape") V.lookT = 0;
  if (e.repeat && k !== " ") return; const open = sim.open(); if ((k === "1" || k === "2") && open[k - 1]) { open[k - 1] === "era" ? (sim.buy("era"), onEvents()) : act(["node", open[k - 1]]); }
  if (k === " " || k === "Enter") { e.preventDefault(); if (sim.phase === "era") { if (sim.eraT > .8) skipEra(); return; } if (e.repeat && !open.includes("era")) return; if (open.includes("era") && sim.coins >= 300) { V.pressing = true; return; } if (sim.trouble) return act(["trouble"]); if (sim.path) { const q = sim.slots.findIndex(s => s.who && !s.who.shopper && s.st === "treat" && !s.assist); if (q >= 0) act(["mat", q]); return; } if (!sim.path) { const w = sim.slots.findIndex(s => !sim.opened || (s.st === "wait" && !s.tapped && !sim.has("helper") && s.herbs > 0)); if (w >= 0) return act(["mat", w]); if (sim.slots.some(s => s.herbs < 3) && !sim.has("runner")) return act(["rack"]); const q = sim.slots.findIndex(s => s.who && s.st === "treat" && !s.assist && sim.has("helper")); if (q >= 0) act(["mat", q]); } }
});
addEventListener("keyup", e => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { V.em.drag = false; V.em.to = 0; } if (e.key === " " || e.key === "Enter") V.pressing = false; });
cv.addEventListener("contextmenu", e => e.preventDefault());
addEventListener("blur", () => { V.em.drag = false; V.pressing = false; P0.pts.clear(); });

// ---- flow ----
function skipEra() { sim.eraT = SCENE.era.transform; V.ring = 2; V.era = 1; if (V.born.town == null) V.born.town = V.t - 2; }
function jump(go, coins) { sim = simAt(go, coins); resetView(); V.bye = -1; V.duckT = 0; V.duckOut = 0; V.frontOut = 0; V.words = []; V.shN = 0; msgs = []; ended = false; $("end").classList.remove("show"); $("title").classList.toggle("show", sim.phase === "start"); for (const id of sim.owned) V.born[id] = V.t - 9; if (sim.path) V.born.path = V.t - 9; if (sim.has("fire")) V.glowUp = 1; if (sim.phase === "town") { V.era = 1; V.born.town = V.t - 9; V.duckT = V.t - 99; } sim.ev = []; }
function skip() { // small helper for whoever wants to see the fork and the next age at once
  V.lookT = 0; if (sim.phase === "work") { const c = sim.coins; jump("choice", max(c, 20)); sim.choiceT = 0; V.glowUp = 0; own("fire"); return; }
  if (sim.phase === "choice") { say("Take the ember to one of them", 2.5); return; } if (sim.phase === "era") return skipEra();
  if (sim.phase === "after") { const a = sim.path === "water" ? "drain" : "stall"; if (!sim.troubleSeen) { if (sim.path === "water") sim.mud = 50; else sim.nextShopper = 0; sim.coins = max(sim.coins, 60); return; } if (!sim.has(a)) { sim.coins = max(sim.coins, 120); sim.buy(a); onEvents(); return; } sim.coins = max(sim.coins, 300); sim.buy("era"); onEvents(); return; }
  if (sim.phase === "town") { if (!sim.has("upper")) { sim.tTown = max(sim.tTown, 3); sim.coins = max(sim.coins, 250); sim.buy("upper"); onEvents(); return; } if (!sim.ended) { sim.ended = true; showEnd(); } else showEnd(); }
}
function showEnd() { $("endT").textContent = sim.path === "water" ? "You built The Water Town." : "You built The Herb Town."; $("end").classList.add("show"); }
$("begin").onclick = () => { sim.phase = "work"; $("title").classList.remove("show"); };
$("restart").onclick = $("over").onclick = () => { jump(null); $("begin").focus({ preventScroll: true }); }; $("snd").onclick = () => audio(!A.on); $("skip").onclick = () => skip(); $("back").onclick = () => { V.lookT = 0; };
$("other").onclick = () => { const s = sim.snap || { coins: 0 }; jump("choice", s.coins); }; $("keep").onclick = () => $("end").classList.remove("show");
for (const [id, k, p] of [["cgw", "g", "water"], ["cbw", "b", "water"], ["cgh", "g", "herb"], ["cbh", "b", "herb"]]) { const q = $(id), c = q.getContext("2d"); c.scale(q.width / 44, q.width / 44); c.translate(22, 22); R = 3; if (p === "water") { if (k === "g") { el(c, 0, 8, 20, 9, "#1F6F8B"); el(c, 0, 6, 17, 6, "#7fcad2"); for (const [x, i] of [[-9, 0], [1, 5], [10, 3]]) { c.save(); c.translate(x, 9 + (i % 2)); c.scale(.42, .42); figure(c, LOOKS[i], "bathe", .2, "", "water"); c.restore(); } } else { el(c, 0, 9, 20, 8, "#8A6B45"); put(c, S.duck(0), -5, 10, 1.1); put(c, S.duck(1), 9, 13, -.8, .8); } } else { if (k === "g") { put(c, S.jar(0), -9, 16, 1.25); put(c, S.jar(2), 7, 17, 1.3); put(c, S.hang(0), 0, -20, .6); } else { for (const [x, i] of [[-13, 5], [0, 1], [12, 8]]) { c.save(); c.translate(x, 20); c.scale(.56, .56); figure(c, Object.assign({}, LOOKS[i], { shopper: 1 }), "talk", .2); c.restore(); } } } } SPR = new Map();
window.proto = { state: () => ({ t: +sim.t.toFixed(2), coins: floor(sim.coins), helped: sim.helped || 0, queue: sim.queue.length, owned: [...sim.owned], path: sim.path, phase: sim.phase, served: sim.served, look: V.look, open: sim.phase === "start" ? [] : sim.open(), trouble: sim.trouble, fps: +(frames.length / frames.reduce((a, b) => a + b, 0)).toFixed(1) }),
  at: id => { const f = p => [(p[0] - 195) * SC + VW / 2, (p[1] + EX) * SC]; if (id === "ember") return f(emberPos()); if (id === "waterT") return f(PT(84, 456)); if (id === "herbT") return f(PT(306, 456)); if (id === "rack") return f(PT(318, 640)); if (id === "mat0") return f(PT(121, 560)); if (id === "mat1") return f(PT(269, 560)); if (id === "trouble") return f(troubleAt()); if (id === "era") return f(PT(195, 612)); return f(nodePos(id)); }, slotAt: i => { const s = sim.slots[i], q = P2S(s.p.x, s.p.y), p = PT(q[0], q[1] - 20); return [(p[0] - 195) * SC + VW / 2, (p[1] + EX) * SC]; }, slots: () => sim.slots.map(s => ({ st: s.st, herbs: s.herbs, tapped: s.tapped, assist: s.assist })) };
addEventListener("resize", () => { resize(); place2D(); }); resize(); jump(Q.get("go")); place2D(); requestAnimationFrame(loop);
