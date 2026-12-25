// The land: sky, the ridges of coming ages, the near slope and the ground of the place.
const P2S = (x, y) => [195 + (x - 5) * 37, 408 + y * 24.5];
const crest = x => 298 - 15 * Math.exp(-(((x - 195) / 72) ** 2)) + 12 * Math.exp(-(((x - 60) / 46) ** 2)) + 12 * Math.exp(-(((x - 332) / 46) ** 2)) + 4 * sin(x * .045) + (x < -40 || x > 430 ? -14 * (1 - cos(clamp(abs(x - 195) - 235, 0, 160) / 160 * PI)) : 0);
const ROAD = {
  water: curve([[195, 628], [166, 566], [118, 516], [84, 480]], 14), herb: curve([[195, 628], [226, 566], [272, 516], [306, 480]], 14),
  waterUp: curve([[84, 480], [48, 430], [62, 372], [50, 330], [60, 306]], 12), herbUp: curve([[306, 480], [344, 430], [328, 372], [342, 330], [332, 306]], 12)
};
const NODEAT = { helper: [195, 420], mat: [122, 372], runner: [268, 372], herbs: [84, 318], train: [306, 318], fire: [195, 298], drain: [62, 352], stall: [326, 352], era: [195, 612], upper: [195, 236] };
const LINKS = [["hub", "helper"], ["helper", "mat"], ["helper", "runner"], ["mat", "runner"], ["mat", "herbs"], ["runner", "train"], ["mat", "fire"], ["runner", "fire"], ["herbs", "fire"], ["train", "fire"]];

const PAL = {
  "": { top: "#9a6f63", mid: "#c08d66", low: "#b07a58", dark: "#6b4650", rim: "#ffd29a", hi: "#e9b884", grass: ["#7a7446", "#99864b", "#5d5a44", "#c0a45c"], path: "#d9ab79" },
  water: { top: "#a9b98a", mid: "#d9c69c", low: "#e2c99c", dark: "#a58d72", rim: "#fff3cf", hi: "#fbeccb", grass: ["#7f9b58", "#a9b96a", "#5f7f56", "#d0cd86"], path: "#f1dfba" },
  herb: { top: "#8ea860", mid: "#cfa678", low: "#cf9a70", dark: "#8f5f4c", rim: "#ffeebc", hi: "#f0c795", grass: ["#5f8a3c", "#8fae50", "#456d39", "#c3cb72"], path: "#e8bd8c" }
};
let GM = 60; // how far the ground reaches outside the phone frame on each side
function ground(era) {
  const P = PAL[era], w = 390 + GM * 2, y0 = 210, h = 860 - y0;
  return spr("ground" + era, w, h, GM, -y0, c => {
    const r = rng(11), X0 = -GM, X1 = 390 + GM;
    // near slope
    c.beginPath(); c.moveTo(X0, 860); for (let x = X0; x <= X1; x += 4) c.lineTo(x, crest(x)); c.lineTo(X1, 860); c.closePath(); c.save(); c.clip();
    c.fillStyle = lin(c, 0, 270, 0, 860, [[0, P.top], [.16, mix(P.top, P.mid, .55)], [.34, P.mid], [.62, P.low], [1, P.dark]]); c.fillRect(X0, y0, w, h);
    // light from the low sun: right side warm, left side cool
    c.fillStyle = lin(c, X0, 0, X1, 0, [al(P.dark, .5), al(P.dark, 0), al(P.hi, .32)]); c.fillRect(X0, 230, w, 640);
    for (let i = 0; i < 26; i++) { const x = X0 + r() * w, y = 330 + r() * 500, q = 50 + r() * 90, warm = r() < .5; c.save(); c.translate(x, y); c.scale(1, .34); c.fillStyle = rad(c, 0, 0, 0, q, [al(warm ? P.hi : P.dark, .26), al(warm ? P.hi : P.dark, .12), al(P.dark, 0)]); c.fillRect(-q, -q, q * 2, q * 2); c.restore(); }
    const sl = (x) => (crest(x + 6) - crest(x - 6)) / 12;
    brush(c, r, w * 3.4, X0, X1, 290, 450, [P.dark, P.hi, P.top, P.grass[0], P.grass[1]], 20, sl, .24, 2);
    // folds of the hillside
    for (let k = 0; k < 0; k++) { const x = X0 + r() * w, y = crest(x) + 6 + r() * 60; c.fillStyle = lin(c, x - 40, y, x + 50, y + 40, [al(P.dark, .26), al(P.dark, 0)]); c.beginPath(); c.moveTo(x, y - 6); c.quadraticCurveTo(x - 46, y + 30, x - 30, y + 90); c.quadraticCurveTo(x + 20, y + 60, x, y - 6); c.fill(); }
    // map contours
    for (let k = 1; k < 8; k++) { c.beginPath(); for (let x = X0; x <= X1; x += 5) { const y = crest(x) + k * k * 1.3 + k * 8 + sin(x * .02 + k) * (2 + k); x === X0 ? c.moveTo(x, y) : c.lineTo(x, y); } c.strokeStyle = al("#fff1d6", era ? .2 : .15); c.lineWidth = .9; c.setLineDash(k % 3 ? [] : [5, 4]); c.stroke(); c.setLineDash([]); }
    // rim of light on the crest
    c.beginPath(); for (let x = X0; x <= X1; x += 4) c.lineTo(x, crest(x) + 1); c.strokeStyle = al(P.rim, .75); c.lineWidth = 2.4; c.stroke();
    c.beginPath(); for (let x = X0; x <= X1; x += 4) c.lineTo(x, crest(x) + 5); c.strokeStyle = al(P.rim, .22); c.lineWidth = 8; c.stroke();
    // sand and its ripples
    brush(c, r, w * 5, X0, X1, 440, 860, [P.dark, P.hi, P.low, P.mid], 26, (x, y) => sin(x * .02 + y * .01) * .12, .17, 2.4);
    for (let y = 552; y < 860; y += 7 + (y - 552) * .012) { let on = false; for (let x = X0; x < X1; x += 6) { const n = sin(x * .013 + y * .05) + sin(x * .031 - y * .021) * .7; const yy = y + sin(x * .035 + y * .12) * 3 + sin(x * .011 + y) * 3; const a = clamp((n - .1) * .5) * (era ? .16 : .3) * smooth(545, 600, y); if (a > .02) { c.strokeStyle = al(P.dark, a); c.lineWidth = 2.2; c.beginPath(); c.moveTo(x, yy); c.lineTo(x + 6.4, y + sin((x + 6.4) * .035 + y * .12) * 3 + sin((x + 6.4) * .011 + y) * 3); c.stroke(); c.strokeStyle = al(P.rim, a * .8); c.lineWidth = 1.1; c.beginPath(); c.moveTo(x, yy - 1.9); c.lineTo(x + 6.4, y - 1.9 + sin((x + 6.4) * .035 + y * .12) * 3 + sin((x + 6.4) * .011 + y) * 3); c.stroke(); } } }
    // worn paths
    const worn = (pts, wd) => { c.lineCap = c.lineJoin = "round"; for (const [k, a] of [[1.5, .16], [1, .3], [.6, .3]]) { pathOf(c, pts); c.lineWidth = wd * k; c.strokeStyle = al(P.path, a); c.stroke(); } for (let i = 0; i < pts.length * 3; i++) { const q = along(pts, r()); el(c, q[0] + (r() - .5) * wd, q[1] + (r() - .5) * wd * .5, 1.4, .7, al(P.dark, .3)); } };
    worn(ROAD.water, 15); worn(ROAD.herb, 15); worn(ROAD.waterUp, 9); worn(ROAD.herbUp, 9);
    worn(curve([[112, 590], [74, 598], [54, 632], [48, 700], [54, 780], [40, 870]], 12), 32); worn(curve([[195, 640], [186, 720], [180, 800], [176, 870]], 12), 20);
    if (!era) {
      // dry stream bed (left) and bare earth (right)
      const bed = curve([[60, 306], [26, 352], [44, 410], [30, 452], [80, 494], [40, 530]], 12);
      c.lineCap = "round"; for (let k = 0; k < 3; k++) for (let i = 0; i < bed.length * 3; i++) { const u = i / (bed.length * 3), q = along(bed, u), s = [13, 9.5, 5][k] * (.8 + r() * .45) * lerp(.7, 1.1, u); c.save(); c.translate(q[0] + (r() - .5) * 2, q[1]); c.scale(1, .62); c.fillStyle = rad(c, 0, 0, s * .2, s, [al(["#5b3c40", "#80584d", "#b4886c"][k], [.3, .3, .26][k]), al(["#5b3c40", "#80584d", "#b4886c"][k], 0)]); c.fillRect(-s, -s, s * 2, s * 2); c.restore(); }
      for (let i = 0; i < 40; i++) { const q = along(bed, r()); ln(c, [q[0] - 5 + r() * 4, q[1] + (r() - .5) * 6, q[0] + r() * 6, q[1] + (r() - .5) * 8], .8, al("#4a2f38", .35)); }
      for (let i = 0; i < 60; i++) { const q = along(bed, .25 + r() * .75), s = 1.2 + r() * 2.8; stone(c, q[0] + (r() - .5) * 16, q[1] + (r() - .5) * 7, s * 1.3, s * .9, i, mix("#8d8580", "#b59e8e", r())); }
      c.save(); c.translate(316, 474); c.save(); c.scale(1, .5); c.fillStyle = rad(c, 0, 0, 10, 72, [al("#5c3a35", .75), al("#5c3a35", .5), al("#5c3a35", 0)]); c.fillRect(-74, -74, 148, 148); c.restore();
      for (let i = 0; i < 7; i++) { const y = -25 + i * 8.4, hw = 50 * Math.sqrt(max(0, 1 - (y / 33) ** 2)); for (let x = -hw; x < hw; x += 3) { const q = y + sin(x * .06 + i) * 1.6; el(c, x, q + 1.6, 3.6, 1.7, al("#43282d", .5)); el(c, x + 1, q - .4, 3, 1.3, al(r() < .5 ? "#97664c" : "#b07f5c", .75)); } } for (let i = 0; i < 9; i++) tuft(c, -40 + i * 10, -18 + (i * 17 % 40), 6, P.grass, r, 5); c.restore();
    } else {
      // town floor: worn slabs around the fire
      for (let i = 0; i < 210; i++) { const a = r() * TAU, d = Math.sqrt(r()), x = 195 + cos(a) * d * 176, y = 612 + sin(a) * d * 74; if (Math.hypot((x - 195) / 34, (y - 628) / 18) < 1) continue; const rx = 8 + r() * 7; blob(c, x, y, rx, rx * .42, i, .14, 8, al(mix(P.hi, P.low, r()), .62)); c.strokeStyle = al(P.dark, .3); c.lineWidth = .8; c.stroke(); }
    }
    // plants
    for (let i = 0; i < w * .22; i++) { const x = X0 + r() * w, up = r() < .5, y = up ? crest(x) + 8 + r() * 110 : 560 + r() * 300; if (x > 26 && x < 362 && !up) continue; if (up && y > 420 && x > 30 && x < 360) continue; el(c, x - 4, y + .5, 7, 1.8, al("#2d1c34", .22)); tuft(c, x, y, up ? 6 + r() * 5 : 11 + r() * 12, P.grass, r, 9); }
    c.restore();
    // little trees on the skyline sides
    for (const [x, s] of [[14, 1], [378, 1.12], [-34, .9], [424, .95], [148, .5], [238, .46]].concat(GM > 100 ? [...Array(10)].map((_, i) => [i % 2 ? 470 + r() * (GM - 90) : -80 - r() * (GM - 90), .7 + r() * .7]) : [])) tree(c, x, crest(x) + 9, 40 * s, era, floor(x * 7));
  });
}
function tree(c, x, y, h, era, seed) {
  const r = rng(seed + 900), g = era ? ["#3f6b3c", "#6f9a4a", "#a5c060"] : ["#3c3f46", "#6b6244", "#c99a55"];
  shadow(c, x - h * .3, y + 1, h * .5, h * .07, .25);
  const tr = era ? "#6b4a35" : "#49303a"; c.strokeStyle = tr; c.lineCap = "round";
  c.lineWidth = h * .08; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + h * .05, y - h * .4, x - h * .08, y - h * .6); c.stroke(); c.lineWidth = h * .05; c.beginPath(); c.moveTo(x + h * .02, y - h * .35); c.quadraticCurveTo(x + h * .15, y - h * .5, x + h * .25, y - h * .62); c.stroke();
  for (let k = 0; k < 3; k++) for (let i = 0; i < 26; i++) { const a = r() * TAU, d = Math.sqrt(r()), px = x + cos(a) * d * h * .5, py = y - h * .74 + sin(a) * d * h * .2 - k * h * .035; el(c, px + k * .8, py, h * .07, h * .045, al(g[k], k ? .75 : .95), r() * 3); }
}

// --- ridges: each one is an age waiting further on -----------------------------------
const RW = 860, RH = 470, RB = 210; // period, height, baseline from the top
const AGES = [
  { y: "", kind: "near" }, { y: "3000 BC", kind: "clay" }, { y: "400 BC", kind: "column" }, { y: "1136", kind: "dome" }, { y: "1377", kind: "port" }, { y: "1796", kind: "study" },
  { y: "1846", kind: "brick" }, { y: "1895", kind: "electric" }, { y: "1955", kind: "modern" }, { y: "2020", kind: "glass" }, { y: "2120?", kind: "garden" }, { y: "2300?", kind: "star" }
];
const RCOL = ["", "#8f6a78", "#7d6684", "#72688c", "#5f6c92", "#666493", "#6d5a84", "#54628f", "#4c6694", "#3f6796", "#3c6f8c", "#4a4f92"];
const rcrest = (i, x) => { const a = x / RW * TAU; return RB - 46 - 20 * sin(a * 2 + i * 1.7) - 11 * sin(a * 3 + i * 2.9) - 5 * sin(a * 7 + i); };
// where the light points sit on each ridge (x in the ridge's own middle strip)
const RN = AGES.map((_, i) => { const r = rng(i * 31 + 3); return [-1, 0, 1].map(k => ({ x: RW / 2 + k * (92 + r() * 16) + (r() - .5) * 34 })); });
RN.forEach((n, i) => n.forEach(p => p.y = rcrest(i, p.x) + 16));
function windows(c, pts, col = "#ffd98f") { for (const p of pts) { c.fillStyle = al(col, .95); c.fillRect(p[0], p[1], p[2] || 2.4, p[3] || 3.4); c.fillStyle = al(col, .16); c.beginPath(); c.arc(p[0] + 1.2, p[1] + 1.7, 7, 0, TAU); c.fill(); } }
function town(c, kind, x, y, r, F, D, H) { // F front colour, D shade, H light
  const box = (x, y, w, h, roof) => { c.fillStyle = lin(c, x, 0, x + w, 0, [D, F, mix(F, H, .45)]); c.fillRect(x, y - h, w, h); if (roof) roof(x, y - h, w); };
  const flat = (x, y, w) => { c.fillStyle = H; c.fillRect(x - 1, y - 1.6, w + 2, 2.2); };
  const gable = k => (x, y, w) => { poly(c, [x - 2, y + .5, x + w * .5, y - w * k, x + w + 2, y + .5], mix(D, F, .3)); poly(c, [x + w * .5, y - w * k, x + w + 2, y + .5, x + w - 1, y + .5, x + w * .5 - 1, y - w * k + 1.4], H); };
  const dome = (x, y, w) => { c.beginPath(); c.moveTo(x, y + .5); c.bezierCurveTo(x - 1, y - w * .55, x + w * .4, y - w * .62, x + w / 2, y - w * .84); c.bezierCurveTo(x + w * .6, y - w * .62, x + w + 1, y - w * .55, x + w, y + .5); c.fillStyle = lin(c, x, 0, x + w, 0, [D, F, H]); c.fill(); };
  const W = [];
  const lamps = (x, y, w, h, nx, ny) => { for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) if (r() < .62) W.push([x + (i + .5) * w / nx - 1.2, y - h + (j + .5) * h / ny - 1.6, 2.4, 3.2]); };
  const B = (dx, w, h, roof, nx = 2, ny = 1) => { box(x + dx, y + 9, w, h + 9, roof); lamps(x + dx, y, w, h, nx, ny); };
  switch (kind) {
    case "clay": B(-46, 24, 16, flat); B(20, 28, 18, flat); B(-24, 46, 24, flat, 3); B(-14, 28, 40, flat); B(-6, 14, 54, flat, 1); for (const q of [-58, 56]) palm(c, x + q, y + 6, 40, D, H); break;
    case "column": for (const [d, s] of [[-52, .7], [6, 1]]) { const w = 50 * s, h = 26 * s; c.fillStyle = D; c.fillRect(x + d, y - h, w, h + 9); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? H : F; c.fillRect(x + d + 2 + i * (w - 6) / 5, y - h, 3.6 * s, h); } c.fillStyle = F; c.fillRect(x + d - 3, y - h - 3, w + 6, 4); poly(c, [x + d - 4, y - h - 3, x + d + w / 2, y - h - 14 * s, x + d + w + 4, y - h - 3], mix(F, H, .5)); c.fillStyle = H; c.fillRect(x + d - 5, y, w + 10, 3); c.fillStyle = F; c.fillRect(x + d - 8, y + 3, w + 16, 6); W.push([x + d + w / 2 - 2, y - h * .6, 4, h * .6]); } for (const q of [-66, -58, 64, 74]) { c.beginPath(); c.ellipse(x + q, y - 12, 4, 22, 0, 0, TAU); c.fillStyle = D; c.fill(); } break;
    case "dome": B(-62, 38, 16, flat, 4); B(24, 40, 16, flat, 4); B(-22, 44, 26, dome, 4); B(-44, 16, 24, dome); B(30, 16, 24, dome); for (const q of [-66, 60]) { box(x + q, y + 9, 6, 60, (a, b, w) => dome(a - 1, b, w + 2)); W.push([x + q + 2, y - 40]); } break;
    case "port": { c.fillStyle = al("#a9cfe0", .5); c.fillRect(x - 90, y + 4, 190, 12); c.fillStyle = al(H, .5); for (let i = 0; i < 12; i++) c.fillRect(x - 86 + i * 15, y + 6 + (i % 3) * 3, 9, 1.2); B(38, 18, 22, gable(.7)); B(56, 22, 28, gable(.6), 2, 2); B(24, 15, 16, gable(.7)); for (const [d, s] of [[-54, 1], [-8, .75]]) { const m = x + d; c.strokeStyle = D; c.lineWidth = 2 * s; for (const q of [-12, 2, 14]) { c.beginPath(); c.moveTo(m + q * s, y + 4); c.lineTo(m + q * s, y - (46 - abs(q)) * s); c.stroke(); c.fillStyle = lin(c, m, 0, m + 30 * s, 0, [F, H]); for (const [u, v, l] of [[-36, 13, 14], [-20, 14, 10]]) { c.beginPath(); c.moveTo(m + (q - 1) * s, y + u * s); c.quadraticCurveTo(m + (q + l * .9) * s, y + (u + v * .5) * s, m + (q - 1) * s, y + (u + v) * s); c.fill(); } } c.beginPath(); c.moveTo(m - 27 * s, y - 7 * s); c.quadraticCurveTo(m - 18 * s, y + 9 * s, m, y + 9 * s); c.quadraticCurveTo(m + 22 * s, y + 9 * s, m + 27 * s, y - 9 * s); c.quadraticCurveTo(m, y - 1 * s, m - 27 * s, y - 7 * s); c.fillStyle = D; c.fill(); W.push([m + 18 * s, y - 2]); } break; }
    case "study": B(-60, 20, 24, gable(.8), 2, 2); B(-40, 26, 30, gable(.5), 3, 2); B(-10, 34, 34, gable(.4), 4, 2); B(28, 20, 26, gable(.8), 2, 2); box(x + 2, y - 30, 10, 26, (a, b, w) => poly(c, [a - 1, b + 1, a + w / 2, b - 26, a + w + 1, b + 1], D)); W.push([x + 6, y - 46]); for (const q of [58, 70]) palm(c, x + q, y + 8, 24, D, H); break;
    case "brick": B(-68, 40, 28, gable(.35), 5, 2); B(-24, 48, 38, gable(.3), 5, 3); B(28, 40, 28, gable(.35), 5, 2); for (const q of [-58, -12, 14, 52]) box(x + q, y - 26, 5, 30, flat); for (const q of [-78, 74]) { c.fillStyle = D; c.fillRect(x + q, y - 26, 1.6, 34); W.push([x + q - 1, y - 31, 4, 5]); } break;
    case "electric": B(-66, 36, 32, flat, 4, 3); B(30, 38, 32, flat, 4, 3); B(-26, 52, 28, (a, b, w) => { c.beginPath(); c.ellipse(a + w / 2, b + 1, w / 2, 20, 0, PI, TAU); c.fillStyle = al("#ffe9b8", .8); c.fill(); c.strokeStyle = D; c.lineWidth = 1.2; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(a + w * i / 6, b); c.quadraticCurveTo(a + w * i / 6, b - 12, a + w / 2, b - 19); c.stroke(); } }, 5, 2); for (const q of [-84, 78]) { ln(c, [x + q, y + 8, x + q, y - 40], 2, D); ln(c, [x + q - 9, y - 41, x + q + 9, y - 41], 2, D); for (const u of [-8, -3, 3, 8]) ln(c, [x + q + u, y - 41, x + q + u, y - 45], 1.4, H); } ln(c, [x - 76, y - 44, x - 60, y - 34, x - 40, y - 32], .8, D); break;
    case "modern": B(-70, 60, 40, flat, 8, 4); B(-4, 26, 62, flat, 3, 6); B(28, 48, 30, flat, 6, 3); ln(c, [x + 9, y - 62, x + 9, y - 80], 1.4, D); c.fillStyle = D; for (const q of [84]) { ln(c, [x + q - 6, y + 8, x + q - 2, y - 26], 1.6, D); ln(c, [x + q + 6, y + 8, x + q + 2, y - 26], 1.6, D); el(c, x + q, y - 32, 11, 8, F); } break;
    case "glass": B(-60, 22, 62, flat, 3, 7); B(-34, 26, 88, (a, b, w) => poly(c, [a, b + .5, a + w, b - 12, a + w, b + .5], H), 3, 10); B(-2, 32, 54, flat, 4, 6); B(36, 22, 74, (a, b, w) => poly(c, [a, b - 9, a + w, b + .5, a, b + .5], H), 3, 8); break;
    case "garden": for (const [d, w, h] of [[-62, 34, 26], [-18, 50, 44], [38, 36, 30]]) { c.beginPath(); c.ellipse(x + d + w / 2, y + 8, w / 2, h + 8, 0, PI, TAU); c.fillStyle = lin(c, x + d, 0, x + d + w, 0, [al("#79c7b4", .55), al("#d8fff0", .75)]); c.fill(); c.strokeStyle = al(H, .8); c.lineWidth = 1; for (let i = -1; i < 2; i++) { c.beginPath(); c.ellipse(x + d + w / 2, y + 8, abs(i) * w * .28 + .1, h + 8, 0, PI, TAU); c.stroke(); } for (let i = 0; i < 9; i++) el(c, x + d + w * (.2 + r() * .6), y + 4 - r() * h * .5, 4.5, 3.6, al("#5fae7a", .9)); W.push([x + d + w / 2, y - h * .4]); } for (const q of [-30, 34]) { ln(c, [x + q, y + 6, x + q + 2, y - 70], 3, F); el(c, x + q + 2, y - 74, 13, 5, F); el(c, x + q + 2, y - 76, 9, 3, H); W.push([x + q - 6, y - 76, 14, 2]); } break;
    case "star": for (const [d, h] of [[-58, 70], [48, 84]]) { poly(c, [x + d - 7, y + 9, x + d, y - h, x + d + 7, y + 9], F); poly(c, [x + d, y - h, x + d + 7, y + 9, x + d + 3, y + 9], H); W.push([x + d - 1.4, y - h - 3, 3, 3]); } c.strokeStyle = H; c.lineWidth = 2.4; c.beginPath(); c.ellipse(x - 4, y + 4, 40, 15, 0, 0, TAU); c.stroke(); c.lineWidth = 1; c.beginPath(); c.ellipse(x - 4, y - 2, 52, 20, 0, PI, TAU); c.stroke(); for (let i = 0; i < 9; i++) W.push([x - 42 + i * 9.6, y + 3, 2.6, 2.6]); break;
  }
  windows(c, W, kind === "glass" || kind === "garden" || kind === "star" ? "#c9f6ff" : "#ffd98f");
}
function palm(c, x, y, h, D, H) { c.strokeStyle = D; c.lineWidth = h * .06; c.lineCap = "round"; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + h * .1, y - h * .5, x + h * .04, y - h * .9); c.stroke(); for (let i = 0; i < 8; i++) { const a = -PI * .5 + (i - 3.5) * .5; c.beginPath(); c.moveTo(x + h * .04, y - h * .9); c.quadraticCurveTo(x + cos(a) * h * .3, y - h * .98 + sin(a) * h * .26, x + cos(a) * h * .44, y - h * .74 + sin(a) * h * .1); c.lineWidth = h * .055; c.strokeStyle = i > 4 ? H : D; c.stroke(); } }
function ridgeLow(i) { // the part of the slope that slides past close to the eye, soft on purpose
  return spr("rlow" + i, RW, 420, 0, 0, c => { const r = rng(i * 13 + 8), F = RCOL[i], D = mix(F, "#1f2148", .45), H = mix(F, "#ffd0a0", .4); c.fillStyle = lin(c, 0, 0, 0, 420, [D, mix(D, "#141534", .5)]); c.fillRect(0, 0, RW, 420); brush(c, r, 500, 0, RW, 0, 420, [F, H, "#1f2148"], 40, () => 0, .2, 3);
    for (let k = 1; k < 9; k++) { c.beginPath(); for (let x = 0; x <= RW; x += 8) c.lineTo(x, k * 46 + 9 * sin(x / RW * TAU * 3 + k)); c.strokeStyle = al("#fff1d6", .09); c.lineWidth = 1.4; c.stroke(); }
    for (let k = 0; k < 34; k++) { const x = r() * RW, y = 10 + r() * 390, n = 3 + floor(r() * 5); for (let q = 0; q < n; q++) { const X = x + (q - n / 2) * 13 + r() * 5, Y = y + r() * 9, s = 7 + r() * 6; ln(c, [X, Y, X, Y - s], 2, D); blob(c, X, Y - s * 1.7, s * .85, s * 1.15, q + k, .12, 8, mix(D, i > 8 ? "#3f8f86" : "#59603f", .3)); el(c, X + s * .28, Y - s * 2, s * .42, s * .6, al(H, .25)); } }
  }, .45);
}
function ridge(i) {
  return spr("ridge" + i, RW, RH, 0, 0, c => {
    const r = rng(i * 77 + 5), F = RCOL[i], D = mix(F, "#1f2148", .45), H = mix(F, "#ffd0a0", i > 8 ? .3 : .55);
    // a softer hill behind
    c.beginPath(); c.moveTo(0, RH); for (let x = 0; x <= RW; x += 6) c.lineTo(x, rcrest(i, x + 300) - 16 - 14 * sin(x / RW * TAU * 4 + i)); c.lineTo(RW, RH); c.closePath(); c.fillStyle = al(mix(F, "#ffd0b0", .28), .8); c.fill();
    // places
    for (const n of RN[i]) { const y = rcrest(i, n.x) + 4; town(c, AGES[i].kind, n.x + (n === RN[i][1] ? 0 : (r() - .5) * 8), y, r, mix(F, "#ffdcb8", .3), mix(D, F, .35), mix(H, "#fff0d8", .35)); }
    town(c, AGES[i].kind, 90, rcrest(i, 90) + 4, r, mix(F, "#ffdcb8", .2), mix(D, F, .4), H); town(c, AGES[i].kind, RW - 100, rcrest(i, RW - 100) + 4, r, mix(F, "#ffdcb8", .2), mix(D, F, .4), H);
    c.beginPath(); c.moveTo(0, RH); for (let x = 0; x <= RW; x += 5) c.lineTo(x, rcrest(i, x)); c.lineTo(RW, RH); c.closePath(); c.save(); c.clip();
    c.fillStyle = lin(c, 0, 130, 0, RH, [mix(F, H, .25), F, D]); c.fillRect(0, 0, RW, RH);
    brush(c, r, 900, 0, RW, 130, RH, [D, H, F], 26, x => (rcrest(i, x + 6) - rcrest(i, x - 6)) / 12, .2, 2.2);
    for (let k = 1; k < 9; k++) { c.beginPath(); for (let x = 0; x <= RW; x += 6) c.lineTo(x, rcrest(i, x) + k * 13 + 3 * sin(x / RW * TAU * 5 + k)); c.strokeStyle = al("#fff1d6", .13); c.lineWidth = 1; c.stroke(); }
    c.beginPath(); for (let x = 0; x <= RW; x += 5) c.lineTo(x, rcrest(i, x) + 1); c.strokeStyle = al(H, .8); c.lineWidth = 2.4; c.stroke();
    // fields, woods and lone houses further down the slope
    for (let k = 0; k < 9; k++) { const x = r() * RW, y = rcrest(i, x) + 56 + r() * 180, w = 26 + r() * 34; c.save(); c.translate(x, y); c.transform(1, .06, -.5, 1, 0, 0); c.fillStyle = al(k % 2 ? H : mix(F, i > 8 ? "#6fc0b0" : "#8a9a5c", .5), .3); c.fillRect(-w, -9, w * 2, 18); c.strokeStyle = al(D, .3); c.lineWidth = 1.2; for (let q = -w + 6; q < w; q += 7) { c.beginPath(); c.moveTo(q, -9); c.lineTo(q, 9); c.stroke(); } c.restore(); }
    for (let k = 0; k < 7; k++) { const x = 30 + r() * (RW - 60), y = rcrest(i, x) + 48 + r() * 190; for (let q = 0; q < 3; q++) { const X = x + q * 13 - 13, Y = y + (q % 2) * 5, w = 9 + r() * 4, h = 8 + r() * 6; el(c, X - 3, Y + 1, w, 3, al(D, .4)); c.fillStyle = lin(c, X - w / 2, 0, X + w / 2, 0, [mix(D, F, .3), H]); c.fillRect(X - w / 2, Y - h, w, h); if (i > 2 && i < 8) poly(c, [X - w / 2 - 1.4, Y - h, X, Y - h - 6, X + w / 2 + 1.4, Y - h], D); if (r() < .75) windows(c, [[X - 1, Y - h * .7]]); } }
    for (let k = 0; k < 26; k++) { const x = r() * RW, y = rcrest(i, x) + 14 + r() * 230, n = 3 + floor(r() * 5); for (let q = 0; q < n; q++) { const X = x + (q - n / 2) * 8 + r() * 4, Y = y + r() * 6, s = 4 + r() * 3.4; ln(c, [X, Y, X, Y - s], 1.2, D); blob(c, X, Y - s * 1.7, s * .85, s * 1.15, q + k, .12, 8, mix(D, i > 8 ? "#3f8f86" : "#59603f", .3)); el(c, X + s * .28, Y - s * 2, s * .42, s * .6, al(H, .28)); } }
    c.restore();
  }, .8);
}
