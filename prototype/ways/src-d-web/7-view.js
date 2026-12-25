// Everything you see each frame.
const cv = document.getElementById("c"), X = cv.getContext("2d", { alpha: false });
let sim = simAt(null), W = 390, H0 = 844, SC = 1, EX = 0, DPR = 1, VW = 390, VH = 844;
const Q = new URLSearchParams(location.search);
const CALM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const HOR = 172;
let LOW = false;
const V = { t: 0, look: 0, lookT: 0, era: 0, pan: 0, born: {}, parts: [], fly: [], em: { path: "", s: 0, hold: 0, drag: false, to: 0 }, pl: { x: 4.3, y: 8.6, tx: 4.3, ty: 8.6, pose: "stand", dir: -1 }, front: -1, ducks: 0, mud: 0, shoppers: [], pay: {}, shake: {}, hum: 0, press: 0, focus: -1, glowUp: 0, ring: -1, dim: 0, ghost: "", flash: 0 };
function resetView() { Object.assign(V, { look: 0, lookT: 0, era: 0, born: {}, parts: [], fly: [], em: { path: "", s: 0, hold: 0, drag: false, to: 0 }, pl: { x: 4.3, y: 8.6, tx: 4.3, ty: 8.6, pose: "stand", dir: -1 }, front: -1, ducks: 0, mud: 0, shoppers: [], pay: {}, shake: {}, press: 0, glowUp: 0, ring: -1, dim: 0, flash: 0 }); }
function resize() {
  VW = innerWidth; VH = innerHeight; // Wide screens: cut some empty sky so the place gets bigger. A phone on its side: cut more.
  LOW = VW > VH && VH < 520; const cut = LOW ? 160 : VW > VH ? 86 : 0;
  SC = cut ? VH / (LOW ? 660 : 752) : min(VW / 390, VH / 844); W = VW / SC; H0 = VH / SC; EX = cut ? -cut : H0 - 844;
  DPR = min(devicePixelRatio || 1, 2, Math.sqrt(3.0e6 / (VW * VH))); DPR = max(1, DPR);
  cv.width = Math.round(VW * DPR); cv.height = Math.round(VH * DPR); cv.style.width = VW + "px"; cv.style.height = VH + "px";
  const r2 = Math.round(SC * DPR * 100) / 100, g2 = Math.ceil((W / .84 - 390) / 2 + 24); if (abs(r2 - R) > .01 || g2 !== GM) { R = r2; GM = max(60, g2); SPR = new Map(); }
}
// ---- camera ----
const kE = () => lerp(1, .86, V.era);
let LOC = false;
function PT(x, y) { if (LOC) return [x, y, 1]; const e = kE(), k = 1 / max(.12, 1 - V.look), X1 = 195 + (x - 195) * e, Y1 = 826 + (y - 826) * e; return [195 + (X1 - 195) * k, HOR + (Y1 - HOR) * k, e * k]; }
function UNPT(sx, sy) { const e = kE(), k = 1 / max(.12, 1 - V.look); return [195 + ((sx - 195) / k) / e, 826 + ((sy - HOR) / k + HOR - 826) / e]; }
const RK = i => { const rel = i - V.look - .32 * V.era; return { rel, k: 1 / max(.18, rel + 1) }; };
function RP(i, j) { const { rel, k } = RK(i), n = RN[i][j]; return [195 + (n.x - RW / 2) * k, HOR + 240 * k + (n.y - RB) * k, k, rel]; }

const SKY = { dusk: ["#35456f", "#5B6C8F", "#b98a8f", "#f0ab7c", "#FFC98A"], morn: ["#6fb0cf", "#a5d2de", "#dbeadd", "#fdeccb", "#ffe3b0"], eve: ["#1a2350", "#39417a", "#76608f", "#c97f82", "#f2ae83"], space: ["#070a22", "#101642", "#252a68", "#4b4488", "#8a6aa0"] };
let skyNow = SKY.dusk;
function sky(c) {
  const a = smooth(1.2, 5, V.look), b = smooth(6.5, 10, V.look);
  skyNow = SKY.dusk.map((d, i) => mix(mix(mix(d, SKY.morn[i], V.era), SKY.eve[i], a), SKY.space[i], b));
  const y0 = -EX, bot = 420; c.fillStyle = lin(c, 0, y0, 0, bot, [[0, skyNow[0]], [.3, skyNow[1]], [.52, skyNow[2]], [.68, skyNow[3]], [1, skyNow[4]]]); c.fillRect(195 - W / 2, y0, W, H0);
  // stars
  const st = max((1 - V.era) * .5, a, b); if (st > 0) { const r = rng(2), n = 60 + b * 160; for (let i = 0; i < n; i++) { const x = 195 + (r() - .5) * W, y = y0 + r() * r() * (260 + b * 300), s = .5 + r() * 1.1, tw = .55 + .45 * sin(V.t * (1 + r() * 2) + i); c.globalAlpha = st * tw * (1 - clamp(y / (240 + b * 300))); c.fillStyle = i % 7 ? "#fff6e4" : "#ffd3a8"; c.fillRect(x, y, s, s); } c.globalAlpha = 1; }
  // sun
  const sx = lerp(286, 300, V.era), sy = lerp(196, 118, V.era) + V.look * 8; const sa = 1 - b;
  if (sa > 0) { c.globalAlpha = sa; c.fillStyle = rad(c, sx, sy, 12, 250, [[0, "rgba(255,226,160,.95)"], [.12, "rgba(255,204,132,.72)"], [.35, "rgba(255,170,112,.34)"], [.7, "rgba(250,140,110,.1)"], [1, "rgba(250,140,110,0)"]]); c.fillRect(sx - 250, sy - 250, 500, 500); el(c, sx, sy, 25, 25, rad(c, sx, sy, 6, 25, [[0, "#fffef2"], [.8, "#fff4cf"], [1, "rgba(255,238,190,0)"]])); c.globalAlpha = 1; }
  // clouds
  for (let i = 0; i < 6; i++) { const s = cloud(i % 3), w = W + 340, x = 195 - w / 2 + ((i * 197 + V.t * (CALM ? 0 : 1.4 + i * .35)) % w), y = [92, 140, 60, 118, 164, 30][i] - EX * .4; put(c, s, x, y, 1 + (i % 2) * .35, 1, (.62 - .1 * (i % 3)) * (1 - b * .8)); }
  if (V.look < 2) for (let i = 0; i < 5; i++) { const x = 195 + ((V.t * 9 + i * 13 + 60) % (W + 80)) - W / 2 - 40, y = 128 + abs(i - 2) * 6 + sin(V.t * .7) * 5; put(c, S.bird(floor(V.t * 5 + i * 1.3) % 4), x, y, .34, .34, .75); }
  if (b > 0) starship(c, 195 + sin(V.t * .2) * 12, lerp(-120, 128, smooth(8.6, 11, V.look)) + sin(V.t * .5) * 5, 1, b);
}
function cloud(i) { return spr("cloud" + i, 240, 60, 120, 30, c => { const r = rng(i + 60); for (let k = 0; k < 46; k++) { const x = (r() + r() - 1) * 100, y = (r() - .5) * 18 * (1 - abs(x) / 130), w = 16 + r() * 34; c.save(); c.translate(x, y); c.scale(1, .2); c.fillStyle = rad(c, 0, 0, 0, w, [al("#ffe2c0", .3), al("#f6b9a0", .14), al("#e6a0a0", 0)]); c.fillRect(-w, -w, w * 2, w * 2); c.restore(); } }, .6); }
function starship(c, x, y, s, a) {
  const o = c.globalAlpha; c.globalAlpha = o * a; glow(c, x, y, 150 * s, "#7fe0e0", .35 * a);
  const sp = rimmed("ship", 320, 130, 160, 65, c => { // a seed-shaped hull with a garden under glass
    c.beginPath(); c.moveTo(-142, 6); c.bezierCurveTo(-90, -30, 60, -34, 146, -2); c.bezierCurveTo(70, 36, -80, 38, -142, 6); c.fillStyle = lin(c, 0, -30, 0, 34, ["#e8f3ee", "#8CCDB8", "#33566f", "#16213f"]); c.fill();
    c.beginPath(); c.ellipse(4, -14, 66, 30, 0, PI, TAU); c.fillStyle = lin(c, -60, 0, 66, 0, [al("#5fb8b0", .5), al("#eafff4", .75)]); c.fill(); const r = rng(4); for (let i = 0; i < 34; i++) el(c, -54 + r() * 112, -16 - r() * 14, 5, 4, ["#4F7A2E", "#8fb347", "#b9d477"][i % 3]); c.strokeStyle = al("#fff", .6); c.lineWidth = 1; for (let i = -2; i < 3; i++) { c.beginPath(); c.ellipse(4, -14, abs(i) * 24 + .1, 30, 0, PI, TAU); c.stroke(); }
    for (let i = 0; i < 26; i++) { const u = i / 25; c.fillStyle = i % 3 ? "#ffe6a8" : "#bff4ff"; c.fillRect(-112 + u * 224, 4 + sin(u * PI) * 5, 3.4, 2.2); c.fillRect(-90 + u * 180, 13 + sin(u * PI) * 4, 2.6, 1.8); }
    c.strokeStyle = "#ff8f70"; c.lineWidth = 2; c.beginPath(); c.moveTo(-138, 6); c.bezierCurveTo(-80, 22, 60, 22, 142, -1); c.stroke();
    for (const q of [-1, 1]) { c.beginPath(); c.moveTo(-96, 6 * q); c.quadraticCurveTo(-130, 34 * q, -152, 40 * q); c.quadraticCurveTo(-128, 16 * q, -128, 4 * q); c.fillStyle = "#6fb6ae"; c.fill(); }
  }, "#ffe0b8", 1.2);
  put(c, sp, x, y, s); glow(c, x - 142 * s, y + 4, 34 * s, "#ff9f70", .7 + .2 * sin(V.t * 6)); c.globalAlpha = o;
}
function haze(c, y, h, a, col) { c.fillStyle = lin(c, 0, y - h, 0, y + h * .5, [al(col, 0), al(col, a), al(col, 0)]); c.fillRect(195 - W / 2, y - h, W, h * 1.5); }

function ridges(c) {
  const hz = mix(skyNow[3], skyNow[4], .5);
  for (let i = AGES.length - 1; i > 0; i--) {
    const { rel, k } = RK(i); if (rel > 5.6 || rel < -.77) continue; const fa = (1 - smooth(4.6, 5.6, rel));
    const s = ridge(i), y = HOR + (240 - RB) * k, w = RW * k; let x = 195 - (RW / 2) * k; while (x > 195 - W / 2) x -= w;
    c.globalAlpha = fa; for (; x < 195 + W / 2; x += w) put(c, s, x, y, k * 1.003, k);
    const yb = y + RH * k - 2; if (yb < 844) { const l = ridgeLow(i); x = 195 - (RW / 2) * k; while (x > 195 - W / 2) x -= w; for (; x < 195 + W / 2; x += w) put(c, l, x, yb, k * 1.003, k); }
    c.globalAlpha = 1;
    // air between the ridges
    const d = clamp((rel - .15) / 3.6), top = y + 70 * k, hh = 330 * k; if (d > 0) { c.globalAlpha = fa; const m = .5 * Math.sqrt(d); c.fillStyle = lin(c, 0, top, 0, top + hh, [[0, al(hz, 0)], [.3, al(hz, m * .75)], [.5, al(hz, m)], [1, al(hz, 0)]]); c.fillRect(195 - W / 2, top, W, hh); c.globalAlpha = 1; }
  }
}
function dayTint(c) { if (V.era < .02) return; const a = V.era * (1 - smooth(1.2, 4, V.look)); if (a <= 0) return; c.globalCompositeOperation = "color"; c.fillStyle = lin(c, 0, 185, 0, 330, [al("#c9b98c", 0), al("#a9b277", .6 * a)]); c.fillRect(195 - W / 2, 185, W, H0); c.globalCompositeOperation = "soft-light"; c.fillStyle = lin(c, 0, 185, 0, 360, [al("#fff2cc", 0), al("#fff3c4", .95 * a)]); c.fillRect(195 - W / 2, 185, W, H0); c.globalCompositeOperation = "source-over"; }
const HUE = { water: "#6fd6ea", herb: "#b9e060" }, OTHER = { water: "herb", herb: "water" };
// ---- threads of light ----
function thread(c, pts, o) { // o: col, a, w, flow, dots
  const k = o.k || 1;
  if (o.dots) { c.setLineDash([.1, 6 * k]); c.lineDashOffset = 0; pathOf(c, pts); c.lineWidth = (o.w || 2) * k; c.lineCap = "round"; c.strokeStyle = al(o.col, o.a); c.stroke(); c.setLineDash([]); return; }
  c.globalCompositeOperation = "lighter"; c.lineCap = c.lineJoin = "round"; pathOf(c, pts);
  c.lineWidth = 11 * k; c.strokeStyle = al(o.col, .07 * o.a); c.stroke(); c.lineWidth = 5.4 * k; c.strokeStyle = al(o.col, .2 * o.a); c.stroke(); c.lineWidth = 1.7 * k; c.strokeStyle = al(mix(o.col, "#ffffff", .55), .85 * o.a); c.stroke(); c.globalCompositeOperation = "source-over";
  const n = o.flow || 0; for (let i = 0; i < n; i++) { const u = ((V.t * (o.sp || .22) + i / n) % 1), p = along(pts, u); glow(c, p[0], p[1], 8 * k, o.col, o.a * sin(u * PI)); glow(c, p[0], p[1], 3.4 * k, "#ffffff", o.a * sin(u * PI)); }
}
function farWeb(c) { // roads that lead on through the ages
  if (V.t < 0) return; const chosen = sim.path, own = i => i === 1 && chosen;
  const R1 = rng(77);
  for (let i = 0; i < AGES.length - 1; i++) {
    const { rel } = RK(i + 1); if (rel > 4.4 || rel < -.62) { R1(); R1(); continue; } const flip = R1() < .5, mid = R1() < .5;
    const fa = (1 - smooth(2.6, 4.4, rel)) * smooth(-.62, -.3, rel);
    const L = i === 0 ? [[0, 0], [0, 1], [2, 2], [2, 1]] : [[0, 0], [1, 1], [2, 2], flip ? [0, 1] : [1, 0], mid ? [2, 1] : [1, 2]];
    for (const [a, b] of L) {
      let A; if (i === 0) { const n = a ? [332, 306] : [60, 306]; A = PT(...n); if (V.look > .8) continue; } else { A = RP(i, a); if (A[3] < -.7) continue; }
      const B = RP(i + 1, b), pts = curve([[A[0], A[1]], [lerp(A[0], B[0], .3) + (a - 1) * 14 * B[2], lerp(A[1], B[1], .45)], [lerp(A[0], B[0], .75), lerp(A[1], B[1], .82)], [B[0], B[1]]], 8);
      const side = chosen && i === 0 ? (a === 0) === (chosen === "water") : true, big = chosen && i === 0 && side;
      if (big) thread(c, pts, { col: HUE[chosen], a: .55 * fa, k: .8, flow: 1, sp: .2 }); else thread(c, pts, { col: side ? "#fff0cf" : "#cfc3cf", a: (side ? .5 : .16) * fa, w: 2.1, dots: 1, k: clamp(B[2] * 1.5, .5, 1.6) });
    }
  }
  for (let i = AGES.length - 1; i > 0; i--) {
    const { rel, k } = RK(i); if (rel > 4.2 || rel < -.6) continue; const fa = (1 - smooth(2.4, 4.2, rel)) * smooth(-.6, -.3, rel);
    for (let j = 0; j < 3; j++) {
      const p = RP(i, j); let col = "#ffdca0", a = .75; const closed = chosen && i === 1 && j === (chosen === "water" ? 2 : 0), tw = .8 + .2 * sin(V.t * 1.7 + i * 2 + j * 4);
      if (closed && i === 1) { const m = OTHER[chosen], gr = V.bye < 0 ? 1 : smooth(5, 13, V.bye), q = k * .62, B = m === "water" ? ["wA", "wC", "wS1"] : ["hA", "hC", "hT"]; const T0 = TOWN[m], pick = m === "water" ? [T0[0], T0[2], T0[5]] : [T0[0], T0[2], T0[5]]; glow(c, p[0], p[1] - 14 * k, 70 * k, HUE[m], .55 * fa); c.globalAlpha = fa; pick.forEach((b, u) => { const h = clamp(gr * 3 - u); if (h > 0) put(c, b[2](), p[0] + (u - 1) * 36 * k, p[1] + (u % 2 ? -7 : 2) * k, q, q * h); }); c.globalAlpha = 1; }
      if (closed) col = HUE[OTHER[chosen]]; else if (chosen && i === 1) col = HUE[chosen];
      glow(c, p[0], p[1], (closed ? 34 : 20) * k + 7, col, fa * a * tw);
      const near = smooth(.42, .8, k); if (near > 0 && !(closed)) { const q = 15 * min(1.35, k + .12); c.globalAlpha = near * fa; el(c, p[0], p[1], q, q, al("#1d2c4c", .82)); c.beginPath(); c.arc(p[0], p[1], q, 0, TAU); c.lineWidth = 1.6; c.strokeStyle = al(col, .9); c.setLineDash([3, 3]); c.stroke(); c.setLineDash([]); glyph(c, AGEICON[i][j], p[0], p[1], q / 17, "#fff0d2"); c.globalAlpha = 1; }
      else { glow(c, p[0], p[1], 4 + 5 * k, "#fff7e0", fa * tw); }
    }
    const ya = fa * smooth(.56, .74, k) * (V.look > .1 ? 1 : 0) * (1 - smooth(1.7, 2.3, k)); if (ya > 0) { const p = RP(i, 1), fs = 38 * min(k, 1.3); c.globalAlpha = ya; c.font = `600 ${fs}px ${SERIF}`; c.textAlign = "center"; c.lineWidth = 4; c.strokeStyle = al("#1b2342", .35); c.lineJoin = "round"; c.strokeText(AGES[i].y, 195, HOR + 312 * k); c.fillStyle = "#FFF4E2"; c.fillText(AGES[i].y, 195, HOR + 312 * k); c.globalAlpha = 1; }
  }
}
const SERIF = `"Iowan Old Style","Palatino Linotype",Palatino,"Book Antiqua",Georgia,serif`, SANS = `ui-rounded,"SF Pro Rounded","Avenir Next",Avenir,"Segoe UI",system-ui,sans-serif`;

// ---- the place ----------------------------------------------------------------------
const pop = (id, d = 0, l = .7) => V.born[id] == null ? 0 : backOut((V.t - V.born[id] - d) / l);
const pscale = y => lerp(.93, 1.06, clamp((y - 430) / 380));
function man(c, who, pose, x, y, ph, dir, need, era, a = 1, sc = 1) { const s = person(who, pose, ph, need, era), k = pscale(y) * sc; if (pose !== "bathe") { put(c, manSh(), x - 9 * k, y + 1, k, k, a); } const br = FR[pose] === 1 ? 1 + .012 * sin(V.t * 2.2 + x) : 1; put(c, s, x, y, (dir < 0 ? -1 : 1) * k, k * br, a); }
function manSh() { return spr("msh", 60, 20, 30, 10, c => softShadow(c, 0, 0, 20, 5, .34), 1); }
function lookOf(e) { return { k: "c" + (e.look % 12) + (e.shopper ? "s" : "") + (floor(e.look / 12) % 3), i: e.look % 12, v: floor(e.look / 12) % 3, shopper: e.shopper }; }

function place(c, era) {
  const T = V.t, path = sim.path, town = !!era;
  put(c, ground(era), 0, 0); if (path) { LOC = true; web(c, 1); LOC = false; }
  // mist lies in the valleys until a road is taken
  const L = []; const add = (y, f) => L.push([y, f]);
  if (path === "water") stream(c, 1, era); if (V.ghost === "water" && !path) stream(c, V.gA, era);
  const wP = path === "water" ? min(1, max(0, pop("path"))) : 0, hP = path === "herb" ? pop("path", .1, .9) : 0;
  // hub ring and place threads
  const hub = [195, 628];
  if (!path) {
    if (!sim.has("mat")) { c.save(); c.translate(269, 580); c.setLineDash([5, 5]); c.lineWidth = 1.6; c.strokeStyle = al("#fff0d2", .4); c.beginPath(); c.moveTo(-37, -10); c.lineTo(31, -10); c.lineTo(37, 11); c.lineTo(-31, 11); c.closePath(); c.stroke(); c.setLineDash([]); c.restore(); }
    placeThreads(c);
    put(c, S.mat(""), 121, 580); if (sim.has("mat")) { const k = pop("mat"); put(c, S.mat(""), 269, 580, k, k, clamp(k)); }
  }
  if (path === "water") {
    c.globalAlpha = clamp(wP * 1.4); put(c, S.poolBase(era), 0, 0); c.globalAlpha = 1;
    c.save(); if (wP < 1) { c.beginPath(); c.ellipse(195, 500, 170 * wP, 60 * wP, 0, 0, TAU); c.clip(); } put(c, S.water(), 0, 0); if (V.mud > .01) put(c, S.waterM(), 0, 0, 1, 1, V.mud); waterFx(c, era); c.restore();
    for (const [x, d] of [[108, .3], [128, .4]]) { const k = pop("path", d); add(596 + x * .01, () => put(c, S.roll(), x + 176, 588 + (x - 108) * .4, k, k, clamp(k))); }
    add(455, () => rise(c, S.pavilion(), 0, 0, pop("path", .3, .9), 458)); add(474, () => put(c, S.steps(), 196, 527, 1, 1, clamp(wP * 2 - 1)));
    for (const [i, x, y] of [[0, 30, 480], [1, 364, 484], [2, 22, 536], [3, 370, 540]]) add(y, () => put(c, S.reeds(i), x, y, 1, max(0, pop("path", .3 + i * .1)), 1, CALM ? 0 : sin(T * 1.1 + i) * .025));
    for (const [x, y] of [[84, 462], [304, 462]]) add(y, () => lamp(c, x, y, pop("path", .7)));
    if (sim.has("drain")) { const k = pop("drain"); add(543, () => { put(c, S.drain(), 322, 540, k, k, clamp(k)); }); add(566, () => { put(c, S.duckpond(), 340, 574, k, k, clamp(k)); }); }
  }
  if (path === "herb") {
    put(c, S.mat("herb"), 121, 580); put(c, S.mat("herb"), 269, 580);
    add(553, () => { rise(c, S.herbBack(era), 0, 0, hP, 552); });
    add(554, () => { const k = clamp(pop("path", .5, .9)); put(c, S.herbRoof(era), 0, (1 - k) * -26, 1, 1, k); for (let i = 0; i < 9; i++) put(c, S.hang(i), 46 + i * 37.4, 434 + (i % 2) * 5, .95, .95 * k, k, CALM ? 0 : sin(T * 1.2 + i * 1.3) * .09); });
    for (const x of [22, 368]) add(598, () => rise(c, S.post(), x, 598, hP, 598));
    for (const [x, y, d] of [[195, 566, .7]]) add(y, () => { const k = pop("path", d); put(c, S.pot(), x, y, k, k, clamp(k)); if (k > .5) smoke(c, x, y - 26, .8, x, era ? .3 : .34); });
    for (const [x, y, d, s] of [[26, 520, .9, 1], [364, 520, 1, 1]]) if (!town) add(y, () => { const k = pop("path", d); put(c, S.bed(), x, y, k * s, k * s, clamp(k)); });
    for (let i = 0; i < 6; i++) { const x = [172, 184, 216, 228, 205, 60][i], y = 572 + (i % 3) * 4; add(y, () => { const k = pop("path", 1 + i * .08); put(c, S.jar(i), x, y, k, k, clamp(k)); }); }
    if (sim.has("stall")) add(688, () => rise(c, S.stall(era), 312, 688, pop("stall"), 688));
  }
  if (town) townBuild(c, add, path);
  // rack, stone, fire
  if (!(path === "herb" && sim.has("stall"))) add(665, () => { const k = sim.has("herbs") ? pop("herbs") : 1; put(c, S.rack(sim.has("herbs") ? 1 : 0, era), 318, 665, 1, lerp(.9, 1, k)); if (!path && !sim.has("runner") && sim.opened) spot(c, 318, 646, sim.slots.some(s => s.herbs < 1 && s.who) || sim.slots.every(s => s.herbs < 2), 34); });
  add(727, () => { put(c, S.old(), 334, 742); if (V.hum > 0) { glow(c, 336, 724, 60, "#8CCDB8", V.hum * .7); for (let i = 0; i < 3; i++) { c.globalAlpha = V.hum * (1 - ((T * .7 + i / 3) % 1)); c.strokeStyle = "#dffff2"; c.lineWidth = 1.3; c.beginPath(); c.ellipse(334, 726, 22 + 40 * ((T * .7 + i / 3) % 1), 14 + 22 * ((T * .7 + i / 3) % 1), 0, 0, TAU); c.stroke(); c.globalAlpha = 1; } } });
  add(622, () => put(c, S.fireBack(), 195, 628)); const fs = sim.has("fire") ? lerp(1.05, 1.95, clamp(V.glowUp)) : 1.05;
  add(628, () => { if (sim.opened || sim.phase !== "x") flame(c, 195, 630, fs * (V.press ? 1 + V.press * .5 : 1), CALM ? 1 : T); put(c, S.fireStones(), 195, 628); smoke(c, 195, 628 - 40 * fs, .7, 1, era ? .14 : .2); });
  folk(c, add, era);
  L.sort((a, b) => a[0] - b[0]); for (const l of L) l[1]();
  // firelight on everything
  const fl = 1 + (CALM ? 0 : .05 * sin(T * 7.3) + .04 * sin(T * 11.9)), g = town ? .24 : .5; glow(c, 195, 618, 150 * fs * .8 * fl, "#ff8a3c", g, 104 * fs * .8 * fl); glow(c, 195, 606, 52 * fs * fl, "#ffb050", g * .5, 46 * fs * fl); if (fs > 1.3 && !town) glow(c, 195, 470, 330, "#ff9a50", .3 * fl, 260);
}
function rise(c, s, x, y, k, base) { if (k <= 0) return; if (k >= .999 && k <= 1.001) return put(c, s, x, y); c.save(); c.translate(0, base); c.scale(1, k); c.translate(0, -base); put(c, s, x, y, 1, 1, clamp(k * 1.5)); c.restore(); }
function lamp(c, x, y, k) { if (k <= 0) return; put(c, S.lamp(), x, y, k); const f = 1 + .1 * sin(V.t * 8 + x); flame(c, x, y - 34, .24 * k * f, V.t + x); glow(c, x, y - 38, 30 * f, "#ffb060", .55); }
function spot(c, x, y, hot, r = 30) { const p = (V.t * (hot ? 1.1 : .5)) % 1; c.save(); c.globalAlpha = hot ? 1 : .55; c.strokeStyle = hot ? "#fff0d6" : "#ffd9b0"; c.lineWidth = hot ? 2.6 : 1.6; c.beginPath(); c.ellipse(x, y + 18, r, r * .36, 0, 0, TAU); c.stroke(); if (hot) { c.globalAlpha = 1 - p; c.beginPath(); c.ellipse(x, y + 18, r * (1 + p * .5), r * .36 * (1 + p * .5), 0, 0, TAU); c.stroke(); glow(c, x, y + 14, r * 1.5, C.coral, .45, r * .7); const b = abs(sin(V.t * 3.4)) * 6; poly(c, [x - 7, y - 50 - b, x + 7, y - 50 - b, x, y - 41 - b], "#fff4e2"); } c.restore(); }
function placeThreads(c) {
  const h = [195, 628], col = C.coral;
  if (sim.opened) thread(c, curve([h, [160, 612], [121, 592]], 8), { col, a: .85, k: .8, flow: 1 }); else thread(c, curve([h, [160, 612], [121, 592]], 8), { col: "#fff0d2", a: .5, dots: 1, w: 2 });
  if (sim.has("mat")) thread(c, curve([h, [232, 612], [269, 592]], 8), { col, a: .85, k: .8, flow: 1 });
  if (sim.opened) thread(c, curve([h, [258, 650], [304, 662]], 8), { col: "#d8e08a", a: .7, k: .7, flow: sim.has("runner") ? 2 : 0 });
}
function smoke(c, x, y, s, seed, a) { if (CALM) return; for (let i = 0; i < 5; i++) { const u = (V.t * .16 + i / 5 + seed * .13) % 1; put(c, puff("#e9dcd6"), x + sin(u * 5 + seed + i) * 7 * u + u * 14, y - u * 78 * s, .2 + u * .75 * s, .2 + u * .75 * s, a * sin(u * PI)); } }
function stream(c, a, era) {
  const p = [[60, 306], [26, 352], [44, 410], [30, 452], [80, 494], [96, 500]], pts = SPR.sp || (SPR.sp = curve(p, 12)); const m = V.mud, g = clamp((sim.path === "water" ? pop("path", 0, 1.2) : 1) * 1.02); const q = g < 1 ? pts.slice(0, max(2, floor(pts.length * g))) : pts;
  c.lineCap = c.lineJoin = "round"; for (const [w, col, al1] of [[15, "#124f6c", .55], [11.5, mix("#2f8fa8", "#8A6B45", m), 1], [5, mix("#8fdbe4", "#b99763", m), .75]]) { pathOf(c, q); c.lineWidth = w; c.strokeStyle = al(col, al1 * a); c.stroke(); }
  c.setLineDash([7, 13, 3, 17]); c.lineDashOffset = -V.t * 26; pathOf(c, q); c.lineWidth = 1.5; c.strokeStyle = al("#f3ffff", .75 * a); c.stroke(); c.lineDashOffset = -V.t * 19 + 9; c.setLineDash([3, 21]); c.lineWidth = 3; c.strokeStyle = al("#ffe3b8", .5 * a); c.stroke(); c.setLineDash([]);
}
function waterFx(c, era) {
  const T = V.t; c.save(); poolPath(c, .97); c.clip();
  c.globalCompositeOperation = "lighter"; for (let i = 0; i < 34; i++) { const x = 44 + ((i * 53.7 + T * (3 + i % 4)) % 304), y = 462 + (i * 29.3 % 78), a = max(0, sin(T * (1.2 + i % 3 * .4) + i * 2.1)); c.globalAlpha = a * .5 * (1 - V.mud * .75); el(c, x, y, 5 + i % 5 * 2.2, .9, i % 3 ? "#d8ffff" : "#ffdca8"); }
  c.globalAlpha = .2 * (1 - V.mud * .6); el(c, 286, 470, 36 + sin(T) * 4, 5, "#ffd9a0"); el(c, 278, 484, 20 + sin(T * 1.4) * 4, 2.4, "#ffe9c0"); c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
  sim.slots.forEach((s, i) => { if (!s.who || s.who.st === "settle" && s.who.mv) return; const [x, y] = P2S(s.p.x, s.p.y); for (let k = 0; k < 3; k++) { const u = (T * .45 + k / 3 + i * .2) % 1; c.globalAlpha = (1 - u) * .6; c.strokeStyle = "#e8ffff"; c.lineWidth = 1.2; c.beginPath(); c.ellipse(x, y, 13 + u * 24, 4.6 + u * 8.5, 0, 0, TAU); c.stroke(); } c.globalAlpha = 1; }); c.restore();
}
function townBuild(c, add, path) {
  const base = V.born.town ?? V.t - 99, k = d => backOut((V.t - base - d) / .9);
  if (path === "herb") add(300, () => { put(c, terraces(), 0, 0, 1, 1, clamp((V.t - base) * 1.2)); });
  else add(300, () => canals(c));
  TOWN[path].forEach((b, i) => add(b[1] - (path === "herb" ? 0 : 0), () => { const q = k(b[3]); if (q > 0) put(c, b[2](), b[0], b[1], 1, max(0, q)); if (b[2].toString().includes('"hT"') && q > .9) smoke(c, b[0], b[1] - 126, 1.2, 3, .5); }));
  if (sim.has("upper")) UPPER[path].forEach((b, i) => add(b[1] + (path === "herb" ? 70 : 55) - .5 + (i ? .2 : 0), () => { const q = backOut((V.t - (V.born.upper ?? 0) - b[3]) / .9); if (q > 0) put(c, b[2](), b[0], b[1], 1, max(0, q)); }));
  const pl = path === "water" ? [[-14, 446, .9], [402, 450, 1], [74, 404, .7], [320, 404, .72]] : [[-18, 470, .95], [410, 474, 1]];
  pl.forEach(([x, y, s], i) => add(y, () => put(c, S.palm(i), x, y, s, s * max(0, k(.8 + i * .1)), 1, CALM ? 0 : sin(V.t * .8 + i) * .02)));
  if (path === "water") { for (const [x, y] of [[-2, 562], [392, 520]]) add(y - 20, () => { put(c, S.sidepool(), x, y, 1.1); }); add(545, () => put(c, S.bridge(), 48, 544, 1, k(1))); add(520, () => put(c, S.bridge(), 354, 512, .9, .9 * k(1.1))); }
  for (const [x, y] of path === "water" ? [[92, 600], [298, 604]] : [[70, 612], [322, 604]]) add(y, () => lamp(c, x, y, clamp(k(1.2))));
}
function canals(c) { c.lineCap = "round"; for (const p of [[[-2, 562], [30, 552], [54, 536]], [[340, 508], [366, 512], [392, 520]]]) { const q = curve(p, 8); for (const [w, col] of [[19, "#dcc79c"], [12, "#2f86a0"], [6, "#8fd8de"]]) { pathOf(c, q); c.lineWidth = w; c.strokeStyle = col; c.stroke(); } c.setLineDash([5, 12]); c.lineDashOffset = -V.t * 16; c.lineWidth = 1.4; c.strokeStyle = "#f4ffff"; pathOf(c, q); c.stroke(); c.setLineDash([]); } }
function terraces() { return rimmed("terr", 480, 260, 45, -300, c => { const w = (x0, x1, y0, y1, col, seed) => { c.beginPath(); c.moveTo(x0 + 6, y0); c.lineTo(x1 - 6, y0); c.lineTo(x1 + 2, y1); c.lineTo(x0 - 2, y1); c.closePath(); c.fillStyle = lin(c, x0, 0, x1, 0, [mix(col, "#4a2f50", .35), col, mix(col, "#ffe9c0", .35)]); c.fill(); const r = rng(seed); for (let i = 0; i < 90; i++) { c.fillStyle = al(r() < .5 ? "#ffeccb" : "#5a2a28", .1); c.fillRect(x0 + r() * (x1 - x0), lerp(y0, y1, r()), 9, 3); } c.fillStyle = mix(col, "#fff0d0", .5); c.fillRect(x0 + 4, y0 - 2, x1 - x0 - 8, 4); for (let i = 0; i < (x1 - x0) / 5; i++) { const x = x0 + 6 + i * 5; for (let j = 0; j < r() * 5; j++) el(c, x + r() * 3, y0 + j * 3.4, 2.8, 2, ["#4F7A2E", "#8fb347", "#6d9440"][j % 3], r() * 3); } }; w(84, 304, 340, 372, "#b8704f", 1); w(38, 350, 364, 424, "#a9603f", 2); w(-40, 430, 420, 470, "#b06a48", 3); }, "#fff2d0", .8); }

function folk(c, add, era) {
  const T = V.t, path = sim.path; SASH = sim.has("train") || !!path;
  const others = sim.people.length - sim.queue.length + 5 + V.shoppers.length + (sim.phase === "choice" ? 2 : 0), room = max(4, 24 - others), hide = new Set(sim.queue.slice(room));
  if (hide.size) { const p = P2S(sim.queue[room - 1].x, sim.queue[room - 1].y); add(1001, () => { rr(c, p[0] + 16, p[1] - 30, 34, 23, 11, "#FFF4E2"); c.fillStyle = C.ink; c.font = `800 14.5px ${SANS}`; c.textAlign = "center"; c.fillText("+" + hide.size, p[0] + 33, p[1] - 13.4); }); }
  for (const e of sim.people) { if (hide.has(e)) continue;
    const [x, y] = P2S(e.x, e.y); if (y > 905) continue; const inS = sim.slots.find(s => s.who === e), w = lookOf(e);
    let pose = "stand", ph = T * 1.7 + e.id * .37, dir = e.dir || 1, yy = y;
    if (inS && !e.mv) { pose = path === "water" ? "bathe" : e.shopper ? "talk" : inS.st === "treat" && inS.left < inS.dur * .5 ? "sitglad" : "sit"; ph = T * .5 + e.id * .3; dir = 1; }
    else if (e.mv) pose = e.st === "leave" ? "glad" : "ail"; else if (e.st === "queue" || e.st === "called" || e.st === "wait" || e.st === "settle") { pose = e.shopper ? "talk" : "ail"; ph = e.shopper ? T * .6 + e.id : .02; if (!e.shopper && path === "herb" && e.id % 3 === 0) { pose = "talk"; ph = T * .5 + e.id; } dir = 1; }
    if (e.shopper && e.mv && e.st !== "leave") pose = "walk";
    const idle = pose === "ail" && !e.mv ? sin(T * 1.6 + e.id) * .6 : 0;
    add(yy, () => { man(c, w, pose, x + idle, yy, ph, dir, e.need, era); if (!e.mv && e.st === "queue" && !e.shopper && sim.queue.indexOf(e) < 3) need(c, x + 15, y - 58 * LOOKS[w.i].h - 6, e.need); if (inS && inS.st === "treat" && !e.shopper) ringAt(c, x + (path === "water" ? 0 : -4), y - (path === "water" ? 48 : 58), 1 - inS.left / inS.dur); });
  }
  // helpers
  const H = [];
  if (!path) { sim.slots.forEach((s, i) => { if (i === 0 && !sim.has("helper")) return; H.push([i ? "helperB" : "helperA", s.p.x + 1.18, s.p.y + .18, s.st === "treat" ? "treat" : "stand", -1, i ? "mat" : "helper"]); }); }
  else if (path === "water") { const b = i => sim.slots[i] && sim.slots[i].st === "treat"; H.push(["helperA", 3.4, 5.0, b(0) ? "treat" : "stand", -1], ["helperB", 6.7, 5.0, b(2) ? "treat" : "stand", 1], ["waterT", 9.0, 5.9, "wave", -1], ["helperC", 5.3, 1.75, "carry", 1]); }
  else { sim.slots.forEach((s, i) => H.push([i ? "helperB" : "helperA", s.p.x + 1.18, s.p.y + .18, s.st === "treat" ? "treat" : "stand", -1])); H.push(["herbT", sim.has("stall") ? 8.05 : 5.9, sim.has("stall") ? 10.95 : 6.9, "talk", -1]); }
  for (const [w, x, y, pose, d, b] of H) { const p = P2S(x, y), a = b ? clamp((T - (V.born[b] ?? -9)) * 2) : 1; add(p[1] + (path === "herb" && w === "herbT" && sim.has("stall") ? -14 : .2), () => man(c, w, pose, p[0], p[1], T * (pose === "treat" ? .9 : .5) + x, d, "", era, a)); }
  // runner
  if (sim.has("runner")) { const u = (T * .16) % 1, go = u < .5, tgt = path === "herb" ? [6.2, 8.2] : path === "water" ? [6.8, 5.6] : floor(T * .16) % 2 ? [6.1, 8.0] : [4.3, 8.1], k = go ? smooth(.04, .46, u) : 1 - smooth(.54, .96, u), x = lerp(8.0, tgt[0], k), y = lerp(11.0, tgt[1], k), p = P2S(x, y), mv = k > .01 && k < .99; add(p[1], () => man(c, "runner", mv ? "walk" : "stand", p[0], p[1], T * 1.9, go ? -1 : 1, "", era)); }
  // you
  const P = V.pl, pp = P2S(P.x, P.y); add(pp[1] + .1, () => { glow(c, pp[0], pp[1] - 2, 26, C.coral, .35, 10); man(c, "player", P.mv ? "walk" : P.pose, pp[0], pp[1], T * (P.mv ? 1.9 : 1), P.dir, "", era); });
  // travellers at the fork
  if (sim.phase === "choice") { const u = clamp(sim.choiceT / SCENE.choice.travellersWalkIn), s = smooth(0, 1, u); for (const k of ["water", "herb"]) { const r = ROAD[k + "Up"], q = along(r, 1 - s), sc = lerp(.42, 1, s), d = k === "water" ? 1 : -1; add(q[1] + 1, () => man(c, k + "T", u < 1 ? "walk" : V.em.path === k && V.em.s > .5 ? "wave" : "talk", q[0], q[1], T * (u < 1 ? 1.7 : .5), d, "", era, 1, sc)); } }
  if (V.bye >= 0 && path) { const o = OTHER[path], u = clamp(V.bye / 6), q = along(ROAD[o + "Up"], smooth(.22, 1, u)); if (u < 1) add(q[1], () => man(c, o + "T", u < .22 ? "wave" : "walk", q[0], q[1], T * 1.6, o === "water" ? -1 : 1, "", era, 1 - smooth(.9, 1, u), lerp(1, .42, smooth(.22, 1, u)))); }
  // ducks and shoppers that came with the trouble
  if (path === "water") { const n = 5; for (let i = 0; i < n; i++) { const st = duckAt(i); if (!st) continue; add(st.y, () => { if (st.fly) put(c, S.bird(floor(T * 9 + i) % 4), st.x, st.y, -st.s, st.s); else { put(c, S.duck(floor(T * 1.3 + i) % 2), st.x, st.y, st.d * 1.05, 1.05); } }); } }
  for (const s of V.shoppers) { const q = P2S(s.x, s.y), y = max(q[1], 306), k = lerp(.4, 1, clamp((y - 306) / 180)); add(y, () => man(c, lookOf(s), s.mv ? "walk" : "talk", q[0], y, T * (s.mv ? 1.8 : .6) + s.look, s.d || -1, "", era, clamp(s.a), k)); }
  // coins
  for (const d of sim.drops) { const p = P2S(d.x, d.y), u = clamp(d.age / .45), h = sin(u * PI) * 20, a = 1; add(p[1] + 2, () => { for (let i = 0; i < min(4, 1 + floor(d.v / 5)); i++) coin(c, p[0] + (i % 2) * 6 - 3, p[1] - h - i * 3.4, 6.4); }); }
  // herbs on their way
  for (const b of sim.bundles) { const u = b.t / .6, p = along(curve([[304, 646], [230, 612], P2S(MATS[b.i].x, MATS[b.i].y)], 10), u); add(999, () => { glow(c, p[0], p[1] - 16, 26, "#cfe07a", .7); put(c, S.hang(0), p[0], p[1] - 34 - sin(u * PI) * 14, .95); }); }
  if (!path && sim.opened && !sim.has("runner")) sim.slots.forEach((s, i) => { const p = P2S(s.p.x, s.p.y); add(p[1] + 13, () => { for (let k = 0; k < SCENE.matHerbMax; k++) { const x = p[0] - 20 + k * 8; if (k < s.herbs) { el(c, x, p[1] + 14, 2.4, 4.4, "#8fb347", .5); el(c, x + 1, p[1] + 13, 1, 2.6, "#dbe99a", .5); } else el(c, x, p[1] + 15, 1.5, 1.5, "rgba(50,30,40,.4)"); } }); });
  // points of light you can touch on the mats
  if (!path) sim.slots.forEach((s, i) => { const p = P2S(s.p.x, s.p.y), hot = (!sim.opened && !i) || (s.st === "wait" && !s.tapped && !sim.has("helper") && (s.herbs > 0 || sim.has("runner"))); if (hot) add(1000, () => spot(c, p[0], p[1] - 14, true, 40)); });
}
function duckAt(i) {
  const n = V.ducks; if (n < 0 || !V.duckT) return null; const t = V.t - V.duckT - i * .35; if (t < 0) return null;
  const pond = sim.has("drain"), T = V.t, bx = pond ? 340 + (i - 2) * 9 : 96 + i * 48 + sin(T * .4 + i) * 12, by = pond ? 570 + (i % 3) * 4 : 474 + (i * 23 % 52) + sin(T * .5 + i * 2) * 3;
  if (V.duckOut) { const u = clamp((V.t - V.duckOut - i * .12) / 1.6); if (u >= 1) return null; if (u > 0) return { x: bx + u * 160, y: by - u * 260, s: .8 - u * .4, fly: 1 }; }
  if (pond && V.born.drain != null) { const u = clamp((T - V.born.drain - i * .15) / 1.2); const ax = 96 + i * 48, ay = 474 + (i * 23 % 52); return { x: lerp(ax, bx, u), y: lerp(ay, by, u) - sin(u * PI) * 20, d: 1, fly: 0 }; }
  const u = clamp(t / 2.6); if (u < 1) { const e = 1 - (1 - u) * (1 - u); return { x: lerp(-10 + i * 12, bx, e), y: lerp(190, by, e * e), s: lerp(.35, 1.1, e), fly: 1 }; }
  return { x: bx, y: by + sin(T * 2 + i) * .8, d: sin(T * .4 + i + 1.4) > 0 ? 1 : -1, fly: 0 };
}
function need(c, x, y, k) { el(c, x, y, 10, 10, "#FFF4E2"); poly(c, [x - 7, y + 6, x - 9, y + 13, x - 1, y + 9], "#FFF4E2"); c.save(); c.translate(x, y); c.strokeStyle = C.ink; c.fillStyle = C.ink; c.lineWidth = 1.5; c.lineCap = "round"; c.scale(.62, .62); c.beginPath(); if (k === "tooth") { G.tooth(c); } else if (k === "belly") { c.moveTo(-6, -8); c.quadraticCurveTo(-11, 2, -5, 9); c.moveTo(6, -8); c.quadraticCurveTo(11, 2, 5, 9); c.moveTo(3, 1); c.arc(0, 1, 3, 0, 5); } else if (k === "arm") { c.moveTo(-8, -7); c.quadraticCurveTo(-7, 7, 0, 6); c.quadraticCurveTo(4, 5, 9, 1); c.moveTo(-3, -7); c.quadraticCurveTo(-3, 0, 1, 0); c.lineTo(8, -4); } else { c.arc(0, 0, 9, 0, TAU); c.moveTo(-5, -1); c.lineTo(-2, -1); c.moveTo(2, -1); c.lineTo(5, -1); c.moveTo(-2, 5); c.lineTo(2, 5); } c.lineWidth = 2.2; c.stroke(); c.restore(); }
function ringAt(c, x, y, u) { c.lineCap = "round"; c.lineWidth = 3.4; c.strokeStyle = "rgba(24,44,56,.45)"; c.beginPath(); c.arc(x, y, 7, 0, TAU); c.stroke(); c.strokeStyle = "#b8f2df"; c.beginPath(); c.arc(x, y, 7, -PI / 2, -PI / 2 + TAU * clamp(u)); c.stroke(); }
function coinS() { return spr("coin", 22, 22, 11, 11, c => { el(c, 0, 1, 9, 9, "#6d2f1a"); el(c, 0, 0, 9, 9, lin(c, -8, 8, 8, -8, ["#9A4B2C", "#d07a48", "#ffc798"])); el(c, 0, 0, 6.6, 6.6, lin(c, -6, -6, 6, 6, ["#a4522f", "#cf7d4c"])); c.strokeStyle = "#ffe2bd"; c.lineWidth = 1.4; c.lineCap = "round"; c.beginPath(); c.moveTo(0, 4.4); c.lineTo(0, -1); c.quadraticCurveTo(-4, -1, -4, -4.6); c.quadraticCurveTo(0, -4.6, 0, -1); c.quadraticCurveTo(4, -1.6, 4, -4); c.stroke(); }, 1.3); }
function coin(c, x, y, r) { put(c, coinS(), x, y, r / 9); }

// ---- points you can light --------------------------------------------------------------
function nodePos(id) { if (id === "era") return PT(195, 612); if (id === "upper") { const p = PT(...(sim.path === "water" ? [322, 172] : [62, 172])); return p; } return PT(...NODEAT[id]); }
function nodeR(id) { return 25; }
function web(c, under) {
  if (V.look > .75) return; if (sim.path && !under && !LOC) return webTop(c); const fade = 1 - smooth(.35, .7, V.look), after = sim.path ? 1 : 0, townA = 1 - smooth(.1, .5, V.era);
  const open = sim.phase === "start" ? [] : sim.open(); c.globalAlpha = fade;
  const old = clamp(fade * (after ? (LOC && V.era < .02 ? .7 : 0) : 1));
  if (old > 0) for (const [a, b] of LINKS) { if (after && a === "hub") continue;
    const A = a === "hub" ? PT(195, 600) : PT(...NODEAT[a]), B = PT(...NODEAT[b]), litB = sim.has(b) && (a === "hub" || sim.has(a)); const mx = (A[0] + B[0]) / 2 + (B[1] - A[1]) * .08, my = (A[1] + B[1]) / 2 - abs(B[0] - A[0]) * .07; const pts = curve([[A[0], A[1]], [mx, my], [B[0], B[1]]], 8);
    if (litB) thread(c, pts, { col: "#ffb48a", a: .95 * old, k: A[2] * .85, flow: 1, sp: .3 }); else if (a === "hub" || sim.has(a)) thread(c, pts, { col: "#ffe6c0", a: .75 * old, dots: 1, w: 2.5, k: A[2] }); else thread(c, pts, { col: "#ffe6c0", a: .45 * old, dots: 1, w: 2, k: A[2] });
  }
  if (sim.path && V.look < .7) { // the road you took, and the one you did not
    const p = sim.path, up = ROAD[p + "Up"].map(q => PT(q[0], q[1])), dn = ROAD[p].map(q => PT(q[0], q[1])); thread(c, up, { col: HUE[p], a: .95 * fade, k: up[0][2], flow: 3, sp: .16 }); if (V.era < .5) thread(c, dn, { col: HUE[p], a: .5 * fade, k: dn[0][2], flow: 2, sp: .16 });
    const o = ROAD[OTHER[p] + "Up"].map(q => PT(q[0], q[1])); thread(c, o, { col: "#d9cfd8", a: .3 * fade, w: 2, dots: 1, k: o[0][2] });
  }
  for (const u of SCENE.upgrades) if (sim.has(u.id) && old > 0) bead(c, PT(...NODEAT[u.id]), u.id, old);
  if (!sim.path && sim.phase !== "start") for (const u of SCENE.upgrades) if (!sim.has(u.id) && !open.includes(u.id)) { const p = PT(...NODEAT[u.id]); const near = NEEDS[u.id].some(n => open.includes(n) || sim.has(n)); c.globalAlpha = fade * (near ? 1 : .72); glow(c, p[0], p[1], 24, "#ffd9a8", .3); el(c, p[0], p[1], 12, 12, al("#2a2f55", .72)); el(c, p[0], p[1], 3, 3, "#ffe6c0"); c.lineWidth = 1.5; c.strokeStyle = al("#ffe6c0", .75); c.setLineDash([3, 3]); c.beginPath(); c.arc(p[0], p[1], 12, 0, TAU); c.stroke(); c.setLineDash([]); c.globalAlpha = fade; }
  if (!sim.path) webTop(c); else for (const id of ["drain", "stall", "upper"]) if (sim.has(id) && id !== "upper") { bead(c, nodePos(id), id, fade * townA); }
  c.globalAlpha = 1;
}
function webTop(c) { const fade = 1 - smooth(.35, .7, V.look), open = sim.phase === "start" ? [] : sim.open();
  for (const id of open) if (id !== "era") bigNode(c, id, nodePos(id), fade);
  if (open.includes("era")) eraMark(c, fade);
  if (sim.trouble) troubleMark(c, fade);
  c.globalAlpha = 1;
}
function bead(c, p, id, a) { const k = p[2], b = V.t - (V.born[id] ?? -9), g = b < 1 ? 1 - b : 0; glow(c, p[0], p[1], 26 * k + g * 60, "#ffc090", (.55 + g * .5) * a); c.globalAlpha = a; el(c, p[0], p[1], 15 * k, 15 * k, rad(c, p[0] + 4, p[1] - 6, 1, 18 * k, ["#fdfff4", "#c9eadd", "#7fc0ac"])); c.lineWidth = 1.5; c.strokeStyle = "#fff4e2"; c.beginPath(); c.arc(p[0], p[1], 15 * k, 0, TAU); c.stroke(); c.save(); c.beginPath(); c.arc(p[0], p[1], 14 * k, 0, TAU); c.clip(); c.translate(p[0], p[1]); c.scale(.62 * k, .62 * k); picS(c, id); c.restore(); c.globalAlpha = 1; }
function picS(c, id) { const key = "pic" + id + (id === "upper" ? sim.path : ""); put(c, spr(key, 48, 48, 24, 24, cc => { cc.beginPath(); cc.arc(0, 0, 23, 0, TAU); cc.clip(); PIC[id](cc); }), 0, 0); }
function tag(c, x, y, name, price, can, col) { // linen label
  const f = max(14.5, 14 / SC), g = f, z = f / 14.5; c.font = `700 ${f}px ${SANS}`; const w1 = c.measureText(name).width; c.font = `800 ${g}px ${SANS}`; const w2 = price == null ? 0 : c.measureText(price).width + 20 * z; const w = max(w1, w2) + 20, h = (price == null ? 26 : 43) * z; x = clamp(x, 195 - W / 2 + w / 2 + 5, 195 + W / 2 - w / 2 - 5);
  c.fillStyle = "rgba(24,20,48,.3)"; rr(c, x - w / 2 + 1, y + 3, w, h, 11); c.fill(); rr(c, x - w / 2, y, w, h, 11, can ? "#FFF4E2" : "#f3e4d0"); c.lineWidth = 1.6; c.strokeStyle = col || (can ? C.coral : al(C.ink, .45)); c.stroke();
  c.fillStyle = C.ink; c.textAlign = "center"; c.textBaseline = "alphabetic"; c.font = `700 ${f}px ${SANS}`; c.fillText(name, x, y + 18 * z); if (price != null) { c.font = `800 ${g}px ${SANS}`; c.fillStyle = C.copper; const pw = c.measureText(price).width; coin(c, x - pw / 2 - 3, y + 31 * z, 6.6 * z); c.fillText(price, x + 9 * z, y + 36 * z); }
}
function bigNode(c, id, p, a) {
  const got = sim.paid[id] || 0, need = COST[id] - got, can = sim.coins >= need, T = V.t, r = 25, sh = V.shake[id] ? sin((T - V.shake[id]) * 40) * 4 * max(0, 1 - (T - V.shake[id]) * 3) : 0, x = p[0] + sh, y = p[1], pu = can ? 1 + .04 * sin(T * 5) : 1;
  c.globalAlpha = a; glow(c, x, y, can ? 70 + 8 * sin(T * 5) : 44, can ? C.coral : "#ffd9a8", can ? .75 : .35);
  if (can) { const u = (T * .8) % 1; c.globalAlpha = a * (1 - u); c.lineWidth = 2; c.strokeStyle = "#ffd9c4"; c.beginPath(); c.arc(x, y, r + u * 17, 0, TAU); c.stroke(); c.globalAlpha = a; }
  el(c, x, y + 3, r + 1, r + 1, "rgba(24,20,48,.35)"); el(c, x, y, r * pu, r * pu, rad(c, x + 7, y - 9, 2, 32, can ? ["#fff8ea", "#ffd9b4", "#f2a57c"] : ["#b9a8a6", "#8a7a8a", "#5f5674"]));
  c.save(); c.beginPath(); c.arc(x, y, r - 3, 0, TAU); c.clip(); c.translate(x, y); if (!can) c.globalAlpha = a * .85; picS(c, id); c.restore();
  c.lineWidth = 4; c.strokeStyle = can ? C.coral : al("#fff4e2", .5); c.beginPath(); c.arc(x, y, r * pu, 0, TAU); c.stroke();
  const prog = clamp((got + min(sim.coins, need)) / COST[id]); if (!can) { c.strokeStyle = C.coral; c.lineCap = "round"; c.beginPath(); c.arc(x, y, r, -PI / 2, -PI / 2 + TAU * prog); c.stroke(); }
  if (V.focus === id) { c.lineWidth = 2; c.strokeStyle = "#fff"; c.beginPath(); c.arc(x, y, r + 6, 0, TAU); c.stroke(); }
  tag(c, x + Math.sign(Math.round(p[0] - 195)) * max(0, 14 / SC - 14.5) * 2, y + r + 5, LABEL[id], need, can); c.globalAlpha = 1;
}
function eraMark(c, a) { const p = PT(195, 628), need = COST.era - (sim.paid.era || 0), can = sim.coins >= need, T = V.t, u = clamp(V.press), pr = clamp((COST.era - need + min(sim.coins, need)) / COST.era); c.globalAlpha = a; c.lineCap = "round"; c.lineWidth = 5; c.strokeStyle = "rgba(24,30,60,.4)"; c.beginPath(); c.ellipse(p[0], p[1], 52, 23, 0, 0, TAU); c.stroke(); c.strokeStyle = can ? "#ffe9c0" : C.coral; c.beginPath(); c.ellipse(p[0], p[1], 52, 23, 0, PI / 2, PI / 2 + TAU * (u > 0 ? u : pr)); c.stroke(); if (can) { glow(c, p[0], p[1], 120 + 10 * sin(T * 4), "#ffc060", .6, 60); const q = (T * .7) % 1; c.globalAlpha = a * (1 - q); c.lineWidth = 2.4; c.strokeStyle = "#fff0cc"; c.beginPath(); c.ellipse(p[0], p[1], 52 + q * 40, 23 + q * 18, 0, 0, TAU); c.stroke(); c.globalAlpha = a; } tag(c, p[0], p[1] + 27, "NEW ERA", need, can); c.globalAlpha = 1; }
function troubleAt() { return sim.path === "water" ? PT(196, 446) : PT(66, 640); }
function troubleMark(c, a) { const p = troubleAt(), T = V.t, b = abs(sin(T * 3)) * 5, busy = sim.fix > 0; c.globalAlpha = a; glow(c, p[0], p[1] - b, 54, "#ff6a6a", .5); el(c, p[0], p[1] + 3 - b, 21, 21, "rgba(24,20,48,.35)"); el(c, p[0], p[1] - b, 21, 21, "#FFF4E2"); c.lineWidth = 3.4; c.strokeStyle = C.trouble; c.beginPath(); c.arc(p[0], p[1] - b, 21, 0, TAU); c.stroke(); if (busy) { const f = sim.path === "water" ? 2 : 1; c.lineWidth = 5; c.strokeStyle = C.celadon; c.beginPath(); c.arc(p[0], p[1] - b, 21, -PI / 2, -PI / 2 + TAU * (1 - sim.fix / f)); c.stroke(); } glyph(c, sim.path === "water" ? "duck" : "crowd", p[0] - 3, p[1] - b + 1, 1.05, C.ink, 2); el(c, p[0] + 16, p[1] - 15 - b, 8.6, 8.6, C.trouble); c.fillStyle = "#fff"; c.font = `800 13px ${SANS}`; c.textAlign = "center"; c.fillText("!", p[0] + 16, p[1] - 10.4 - b); c.globalAlpha = 1; }

// ---- the fork ----------------------------------------------------------------------------
function fork(c) {
  const e = V.em, T = V.t, ready = sim.choiceT >= SCENE.choice.travellersWalkIn, a = smooth(1.5, 4, sim.choiceT);
  c.fillStyle = al("#141a3c", .34 * a); c.fillRect(195 - W / 2, -EX, W, H0);
  for (const k of ["water", "herb"]) {
    const on = e.path === k ? e.s : 0, off = e.path && e.path !== k ? e.s : 0, up = ROAD[k + "Up"].map(q => PT(q[0], q[1])), dn = ROAD[k].map(q => PT(q[0], q[1]));
    // mist lifts from the valley the ember comes near
    for (let i = 0; i < 7; i++) { const x = (k === "water" ? 40 : 350) + sin(i * 2.4) * 58 + sin(T * .25 + i) * 10, y = 306 + (i * 37 % 96); const p = PT(x, y); put(c, puff("#cfc6dc"), p[0], p[1], 1.9, 1.1, a * .55 * (1 - on)); }
    if (on > .02) { const p = PT(k === "water" ? 90 : 300, 470); glow(c, p[0], p[1], 220, HUE[k], .42 * on, 150); }
    thread(c, dn, { col: HUE[k], a: a * (.7 + on * .4 - off * .5), flow: 3, sp: .3 }); thread(c, up, { col: HUE[k], a: a * (.3 + on * .8) * (1 - off), flow: 2, sp: .2 });
    const tp = PT(...(k === "water" ? [84, 480] : [306, 480])); if (ready) { c.globalAlpha = a * (1 - off * .8); c.lineWidth = 2.4; c.strokeStyle = HUE[k]; const u = (T * .7) % 1; c.beginPath(); c.ellipse(tp[0], tp[1], 24, 9, 0, 0, TAU); c.stroke(); c.globalAlpha *= 1 - u; c.beginPath(); c.ellipse(tp[0], tp[1], 24 + u * 20, 9 + u * 8, 0, 0, TAU); c.stroke(); c.globalAlpha = 1; }
  }
  // travellers stay bright on top of the dusk
  const s = smooth(0, 1, clamp(sim.choiceT / 4)); c.save(); const o = PT(0, 0), k0 = o[2]; c.translate(o[0], o[1]); c.scale(k0, k0);
  // the house that could stand here, seen through
  if (V.ghost && V.gA > .05) { const g = clamp((V.gA - .1) * 1.1) * (.9 + .1 * sin(T * 3)); c.globalAlpha = g; if (V.ghost === "water") { put(c, S.poolBase(""), 0, 0); put(c, S.water(), 0, 0); put(c, S.pavilion(), 0, 0); } else { put(c, S.herbBack(""), 0, 0); put(c, S.herbRoof(""), 0, 0); } c.globalAlpha = 1; glow(c, 195, 490, 230, HUE[V.ghost], .3 * g, 110); }
  for (const k of ["water", "herb"]) { const q = along(ROAD[k + "Up"], 1 - s), u = clamp(sim.choiceT / 4); glow(c, q[0], q[1] - 26, 60, HUE[k], .3 * a); man(c, k + "T", u < 1 ? "walk" : e.path === k && e.s > .5 ? "wave" : "talk", q[0], q[1], T * (u < 1 ? 1.7 : .5), k === "water" ? 1 : -1, "", "", 1, lerp(.42, 1, s) * 1.06); }
  flame(c, 195, 630, 1.95, T); put(c, S.fireStones(), 195, 628); glow(c, 195, 610, 120, "#ff9a4c", .5, 90); c.restore();
  // ember
  if (sim.choiceT > 2) { const ep = emberPos(), b = e.s < .02 ? sin(T * 2.4) * 4 : 0, x = ep[0], y = ep[1] + b; glow(c, x, y, 62, C.coral, .95); glow(c, x, y, 26, "#fff0c8", 1); el(c, x, y, 8.4, 8.4, rad(c, x + 2, y - 3, 1, 9, ["#ffffff", "#ffd9a0", "#FF8F70"])); if (!e.drag && e.s < .02 && ready) { const u = (T * .6) % 1; for (const d of [-1, 1]) { for (let i = 0; i < 3; i++) { const v = clamp(u * 1.4 - i * .16); const q = along(ROAD[d < 0 ? "water" : "herb"], .12 + v * .5), Q2 = PT(q[0], q[1]); glow(c, Q2[0], Q2[1] - 14, 9, "#fff0d0", sin(v * PI) * .9); } } c.lineWidth = 2; c.strokeStyle = al("#fff4e2", 1 - u); c.beginPath(); c.arc(x, y, 15 + u * 16, 0, TAU); c.stroke(); }
    if (e.hold > 0) { c.lineCap = "round"; c.lineWidth = 7; c.strokeStyle = "rgba(20,26,60,.5)"; c.beginPath(); c.arc(x, y, 30, 0, TAU); c.stroke(); c.strokeStyle = HUE[e.path]; c.beginPath(); c.arc(x, y, 30, -PI / 2, -PI / 2 + TAU * e.hold / 3); c.stroke(); } }
}
function emberPos() { const e = V.em, u = max(0, e.s), q = along(ROAD[e.path || "water"], u), lift = lerp(76, 24, u) + sin(u * PI) * 8, p = PT(q[0], q[1] - lift); return p; }

// ---- weather of a trouble ------------------------------------------------------------------
function front(c) {
  if (V.front < 0) return; const t = V.front, p = sim.path, col = p === "water" ? "#7a5c3c" : "#f0cd96", road = ROAD[p + "Up"], live = sim.trouble && !sim.has(p === "water" ? "drain" : "stall"); const a = min(1, t * 1.2) * (live ? 1 : 0) + (V.frontOut || 0);
  if (a <= 0) return; const dk = min(1, a) * (t < 6 ? smooth(0, 1.2, t) : max(.35, 1 - (t - 6) * .2)); c.fillStyle = lin(c, 0, 150, 0, 520, [al("#2c1c30", 0), al("#2c1c30", .42 * dk), al("#2c1c30", 0)]); c.fillRect(195 - W / 2, 150, W, 370);
  for (let i = 0; i < 40; i++) { const u = clamp(t * .3 - i * .012), v = 1 - u, q = along(road, v), sp = 34 + 60 * (1 - v), x = q[0] + sin(i * 2.7) * sp + sin(V.t * .5 + i) * 7, y = q[1] - 14 + cos(i * 3.1) * 15, P = PT(x, y); put(c, puff(col), P[0], P[1], (.9 + (i % 4) * .3) * P[2], (.62 + (i % 3) * .18) * P[2], .62 * min(1, a) * (t < 5 ? 1 : max(.45, 1 - (t - 5) * .2))); }
}

// ---- small lights and dust ----------------------------------------------------------------
function spark(x, y, n, col, sp = 50, up = 40, l = 1) { for (let i = 0; i < n && V.parts.length < 260; i++) { const a = Math.random() * TAU, v = sp * (.3 + Math.random()); V.parts.push({ x, y, vx: cos(a) * v, vy: sin(a) * v * .6 - up * Math.random(), l: l * (.5 + Math.random() * .7), t: 0, col, r: 3 + Math.random() * 5 }); } }
function particles(c, dt) { for (const p of V.parts) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .97; p.vy = p.vy * .97 + (p.g || 0) * dt; const q = PT(p.x, p.y); glow(c, q[0], q[1], p.r * q[2], p.col, 1 - p.t / p.l); } V.parts = V.parts.filter(p => p.t < p.l); }
function motes(c) { if (V.look > .7) return; const n = 26; for (let i = 0; i < n; i++) { const T = CALM ? 3 : V.t, x = 195 + (((i * 91.7 + T * (4 + i % 5)) % (W + 40)) - W / 2 - 20), y = 330 + (i * 67.3 % 460) + sin(T * .6 + i) * 14, a = max(0, sin(T * .9 + i * 1.7)); glow(c, x, y, 4 + i % 3 * 2, V.era > .5 ? "#fff3c8" : i % 3 ? "#ffd48a" : "#ff9f70", a * (V.era > .5 ? .4 : .75) * (1 - V.look)); }
  // sparks from the fire
  if (!CALM) { const f = sim.has("fire") ? 14 : 7; for (let i = 0; i < f; i++) { const u = (V.t * (.28 + i * .013) + i / f) % 1, p = PT(195 + sin(u * 7 + i * 2) * (6 + 22 * u), 606 - u * (sim.has("fire") ? 230 : 120)); glow(c, p[0], p[1], 3.4 * (1 - u) + 1.4, "#ffb45c", (1 - u) * .95); } } }
function frame(c) { // foreground plants and a soft edge
  const k = 1 - smooth(.05, .4, V.look); if (k > 0) { for (const [x, y, s, i] of [[2, 852, 1.15, 0], [388, 856, 1.3, 1], [195 - W / 2 + 6, 850, 1.4, 2], [195 + W / 2 - 8, 850, 1.2, 3]]) put(c, fg(i), x, y + V.look * 260, s, s, k * .96, CALM ? 0 : sin(V.t * .9 + i) * .03); }
  c.fillStyle = lin(c, 0, 640, 0, 860, [al("#1b1638", 0), al("#1b1638", lerp(.42, .22, V.era))]); c.fillRect(195 - W / 2, 640, W, 230);
  c.fillStyle = lin(c, 195 - W / 2, 0, 195 + W / 2, 0, [[0, al("#1b1638", .26)], [.14, al("#1b1638", 0)], [.86, al("#1b1638", 0)], [1, al("#1b1638", .2)]]); c.fillRect(195 - W / 2, -EX, W, H0);
}
function fg(i) { return spr("fg" + i, 130, 120, 65, 112, c => { const r = rng(i + 15); tuft(c, 0, 4, 62, ["#2c2742", "#3b2f4a", "#4c3a4e", "#20203a"], r, 22); for (let k = 0; k < 5; k++) { const x = (k - 2) * 12 + r() * 6, h = 46 + r() * 32; c.strokeStyle = "#3b2f4a"; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x * .4, 0); c.quadraticCurveTo(x * .5, -h * .6, x, -h); c.stroke(); for (let q = 0; q < 6; q++) el(c, x + (q % 2 ? 2 : -2) - q * .3, -h + q * 4, 2, 3.4, q < 2 ? "#a8705a" : "#6b4a55", q % 2 ? .5 : -.5); } }, .7); }

function flyers(c, dt) { for (const f of V.fly) { f.t += dt / f.d; const u = clamp(f.t), e = u * u * (3 - 2 * u), x = lerp(f.a[0], f.b[0], e), y = lerp(f.a[1], f.b[1], e) - sin(u * PI) * f.h; if (f.k === "coin") coin(c, x, y, 7.5); else { glow(c, x, y, 13, f.col, 1); glow(c, x, y, 5, "#fff", 1); } } V.fly = V.fly.filter(f => f.t < 1); }

function draw(dt) {
  const c = X; c.setTransform(SC * DPR, 0, 0, SC * DPR, (VW / 2 - 195 * SC) * DPR, EX * SC * DPR);
  sky(c); ridges(c); dayTint(c); farWeb(c);
  if (V.look < .82) {
    const o = PT(0, 0), k = o[2]; const under = () => { c.translate(o[0], o[1]); c.scale(k, k); }; c.save(); c.globalAlpha = 1 - smooth(.55, .82, V.look);
    const tr = sim.phase === "era", tw = sim.phase === "town" ? sim.path : "";
    if (V.look < .55) haze(c, PT(0, 300)[1] + 6, 60 * k, .5 * (1 - V.look), mix(skyNow[3], "#ffffff", .1));
    if (tr) {
      const f = P2S(5, 9), rr1 = max(0, V.ring) * 620; c.save(); under(); place(c, ""); c.restore();
      if (rr1 > 0) { c.save(); under(); c.beginPath(); c.ellipse(f[0], f[1], rr1 * 1.15, rr1 * .92, 0, 0, TAU); c.clip(); place(c, sim.path); c.restore(); c.save(); under(); c.globalCompositeOperation = "lighter"; for (const [w, a] of [[46, .12], [22, .25], [7, .8]]) { c.lineWidth = w; c.strokeStyle = al("#ffd99a", a * (1 - clamp(V.ring * .75))); c.beginPath(); c.ellipse(f[0], f[1], rr1 * 1.15, rr1 * .92, 0, 0, TAU); c.stroke(); } c.restore(); }
      if (sim.eraT < 1.2) glow(c, f[0], o[1] + f[1] * k, 420, "#ffd48a", sin(clamp(sim.eraT / 1.2) * PI));
    } else { c.save(); under(); place(c, tw); c.restore(); }
    c.restore(); front(c); if (sim.phase !== "choice") web(c); else { web(c); fork(c); }
  }
  motes(c); particles(c, dt); frame(c); flyers(c, dt);
}
