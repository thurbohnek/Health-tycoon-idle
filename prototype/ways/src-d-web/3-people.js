// People. Drawn once per look, pose and frame, then reused. About four heads tall.
const SKIN = ["#f0c39c", "#d99a6c", "#b87547", "#8d5534", "#643a26", "#e8b088", "#a5663f", "#4d2d20"];
const LOOKS = [
  { h: .98, w: 1, sk: 1, hair: "bun", hc: "#33231f", a: "#8c5a3f", b: "#d8b483", cut: "robe" },
  { wrap: 0, h: 1.03, w: 1.05, sk: 4, hair: "beard", hc: "#1f1614", a: "#6d4a52", b: "#c98f55", cut: "tunic" },
  { h: .9, w: .98, sk: 0, hair: "whitebun", hc: "#e9e2d8", a: "#5e7280", b: "#d9c7a8", cut: "robe", old: 1, cane: 1 },
  { h: .68, w: .92, sk: 2, hair: "curly", hc: "#2a1b17", a: "#c57a45", b: "#f0d6a4", cut: "tunic", kid: 1 },
  { wrap: 0, h: 1, w: 1.22, sk: 5, hair: "short", hc: "#7a4326", a: "#7e8a5a", b: "#e2cf9d", cut: "tunic" },
  { h: 1.02, w: .92, sk: 7, hair: "wrap", hc: "#c4623f", a: "#d59a4e", b: "#7a3b3a", cut: "robe" },
  { wrap: 0, h: .95, w: 1.02, sk: 3, hair: "braids", hc: "#17110f", a: "#4f7480", b: "#e7b66c", cut: "robe" },
  { h: .97, w: 1.1, sk: 0, hair: "baldbeard", hc: "#cfc6bb", a: "#84604a", b: "#c9b08a", cut: "robe", old: 1 },
  { wrap: 0, h: 1.0, w: .95, sk: 6, hair: "long", hc: "#2b1c18", a: "#a14f45", b: "#eac58c", cut: "robe" },
  { h: .74, w: .9, sk: 4, hair: "tuft", hc: "#1c1310", a: "#6f8f86", b: "#f1ddb4", cut: "tunic", kid: 1 },
  { wrap: 0, h: 1.04, w: 1, sk: 1, hair: "short", hc: "#241916", a: "#5c4a6b", b: "#d3a066", cut: "tunic" },
  { h: .96, w: 1.18, sk: 3, hair: "afro", hc: "#1d1413", a: "#b98043", b: "#543a35", cut: "robe" }
];
const WHO = {
  player: { h: 1.04, w: 1, sk: 2, hair: "topbun", hc: "#241612", a: "#ece0c8", b: "#b98a5a", cut: "robe", scarf: 1 },
  helperA: { h: 1, w: 1, sk: 4, hair: "wrap", hc: "#8CCDB8", a: "#7f9a86", b: "#e9d9b4", cut: "robe", staff: 1 },
  helperB: { h: .98, w: 1.08, sk: 0, hair: "short", hc: "#a2582f", a: "#7f9a86", b: "#e9d9b4", cut: "tunic", staff: 1 },
  helperC: { h: 1.02, w: .95, sk: 6, hair: "braids", hc: "#1d1412", a: "#7f9a86", b: "#e9d9b4", cut: "robe", staff: 1 },
  runner: { h: .92, w: .92, sk: 1, hair: "tuft", hc: "#3a221a", a: "#c08a4a", b: "#5f7d3f", cut: "tunic", pack: 1 },
  waterT: { h: 1.02, w: .98, sk: 6, hair: "wrap", hc: "#2f86a0", a: "#3d7f96", b: "#cfe9ea", cut: "robe", jug: 1 },
  herbT: { h: 1.04, w: 1.1, sk: 3, hair: "beard", hc: "#20130f", a: "#5f8038", b: "#dfe3a4", cut: "tunic", seeds: 1 }
};
const TOWNCLOTH = { water: ["#e9e6dc", "#d8e6e6", "#8fb9c4", "#e8d3b0", "#c9dcd8"], herb: ["#e6cfa6", "#c97f56", "#93a860", "#d9a25f", "#efe2c4"] };
const TOWNTRIM = { water: ["#1F6F8B", "#3f97ab", "#9A4B2C"], herb: ["#4F7A2E", "#8b3f2e", "#d6a23e"] };

function limb(c, x0, y0, ex, ey, x1, y1, w, col) { c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(ex, ey, x1, y1); c.lineWidth = w; c.strokeStyle = col; c.lineCap = "round"; c.stroke(); }
function hairBack(c, L, x, y) {
  c.fillStyle = L.hc;
  switch (L.hair) {
    case "long": c.beginPath(); c.moveTo(x - 7.6, y - 2); c.quadraticCurveTo(x - 9.5, y + 11, x - 6, y + 14); c.lineTo(x + 6, y + 14); c.quadraticCurveTo(x + 9, y + 11, x + 7.6, y - 2); c.fill(); break;
    case "braids": for (const s of [-1, 1]) for (let i = 0; i < 5; i++) el(c, x + s * (7 + i * .2), y + 1 + i * 3, 1.9 - i * .15, 2, L.hc); break;
    case "afro": blob(c, x, y - 2.6, 11.4, 10.6, 3, .05, 14, L.hc); break;
    case "curly": blob(c, x, y - 1.8, 9.2, 8.8, 9, .08, 11, L.hc); break;
    case "topbun": el(c, x - .5, y - 11, 3.4, 3.6, L.hc); break;
    case "bun": case "whitebun": el(c, x - 6, y - 5, 4, 3.8, L.hc); break;
    case "wrap": c.beginPath(); c.moveTo(x - 7, y - 3); c.quadraticCurveTo(x - 11, y + 7, x - 6.5, y + 12); c.lineTo(x - 2, y + 6); c.fill(); break;
  }
}
function hairFront(c, L, x, y) {
  c.fillStyle = L.hc; const cap = (dy, k = 1) => { c.beginPath(); c.moveTo(x - 7.3, y + 1); c.bezierCurveTo(x - 8.8, y - 10.6 * k, x + 8.8, y - 10.6 * k, x + 7.3, y + 0); c.bezierCurveTo(x + 6.2, y - 4 + dy, x - 2, y - 6 + dy, x - 7.3, y + 1); c.fill(); };
  switch (L.hair) {
    case "baldbeard": for (const s of [-1, 1]) el(c, x + s * 6.6, y - .2, 1.5, 3, L.hc); break;
    case "wrap": c.beginPath(); c.moveTo(x - 7.8, y - .5); c.bezierCurveTo(x - 9, y - 11.5, x + 9, y - 11.5, x + 7.8, y - 1.5); c.quadraticCurveTo(x, y - 5, x - 7.8, y - .5); c.fill(); c.strokeStyle = "rgba(255,255,255,.28)"; c.lineWidth = .8; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(x - 7 + i, y - 2 - i * 2); c.quadraticCurveTo(x, y - 6.4 - i * 1.4, x + 7 - i, y - 2.8 - i * 2); c.stroke(); } break;
    case "tuft": cap(.6); poly(c, [x - 2, y - 7, x + 1, y - 11.5, x + 3, y - 7], L.hc); break;
    default: cap(L.hair === "afro" ? 0 : .6);
  }
  if (/beard/.test(L.hair)) { c.fillStyle = L.hc; c.beginPath(); c.moveTo(x - 6.4, y + .6); c.quadraticCurveTo(x - 6.4, y + 8.6, x + .6, y + 10.4); c.quadraticCurveTo(x + 7, y + 8.4, x + 6.6, y + .2); c.quadraticCurveTo(x + 4.6, y + 3, x + 1, y + 2.6); c.quadraticCurveTo(x - 3.6, y + 3, x - 6.4, y + .6); c.fill(); }
}
function face(c, L, x, y, mood) {
  const d = "#2a1a1c", fx = x + 1.3; c.strokeStyle = d; c.lineCap = "round";
  const beard = /beard/.test(L.hair);
  el(c, x - 3.4, y + 2.6, 1.8, 1.2, "rgba(226,96,70,.22)"); el(c, x + 5, y + 2.5, 1.5, 1.2, "rgba(226,96,70,.25)");
  c.lineWidth = .95;
  for (const s of [-1, 1]) { const ex = fx + s * 2.55;
    if (mood === "sad") { el(c, ex, y + .5, .85, 1.05, d); c.beginPath(); c.moveTo(ex - 1.5 * s * -1 - .2, y - 1.6 - .3); c.lineTo(ex + 1.5 * s, y - 1.5 + .5); c.stroke(); }
    else if (mood === "calm" || mood === "happy") { c.beginPath(); const k = mood === "happy" ? -1.3 : 1; c.moveTo(ex - 1.3, y + .5); c.quadraticCurveTo(ex, y + .5 + k, ex + 1.3, y + .5); c.stroke(); c.beginPath(); c.lineWidth = .7; c.moveTo(ex - 1.3, y - 1.9); c.quadraticCurveTo(ex, y - 2.6, ex + 1.3, y - 1.9); c.stroke(); c.lineWidth = .95; }
    else { el(c, ex, y + .4, .85, 1.15, d); el(c, ex + .3, y, .3, .3, "#fff"); c.beginPath(); c.lineWidth = .75; c.moveTo(ex - 1.3, y - 1.9); c.quadraticCurveTo(ex, y - 2.5, ex + 1.3, y - 1.9); c.stroke(); c.lineWidth = .95; }
  }
  c.strokeStyle = "rgba(90,40,30,.45)"; c.lineWidth = .8; c.beginPath(); c.moveTo(fx + .5, y + .6); c.quadraticCurveTo(fx + 1.4, y + 2, fx + .2, y + 2.1); c.stroke();
  c.strokeStyle = beard ? "#f0c4ae" : "#7c2f2b"; c.lineWidth = .95; c.beginPath();
  if (mood === "sad") { c.moveTo(fx - 1.4, y + 4.5); c.quadraticCurveTo(fx, y + 3.5, fx + 1.4, y + 4.5); } else if (mood === "happy") { c.moveTo(fx - 1.9, y + 3.5); c.quadraticCurveTo(fx, y + 5.8, fx + 2, y + 3.4); } else { c.moveTo(fx - 1.4, y + 3.8); c.quadraticCurveTo(fx, y + 4.7, fx + 1.5, y + 3.7); }
  c.stroke();
}
// pose: walk ail glad treat sit bathe wave carry stand ; f: 0..1 phase
function figure(c, L, pose, f, need, era) {
  const p = f * TAU, sk = SKIN[L.sk], skD = mix(sk, "#3a1c26", .3), A = L.a, B = L.b, AD = mix(A, "#2a2140", .32), w = L.w;
  const walk = pose === "walk" || pose === "glad" || pose === "carry" || pose === "ail"; const sw = 7.3 * w, hw = (L.cut === "robe" ? 8.4 : 9) * w;
  let bob = walk ? -abs(sin(p)) * 1.3 : 0, lean = 0, dy = 0, hx = .6, hy = -50.4, mood = "ok", hem = L.cut === "robe" ? -5 : -15;
  if (pose === "ail") { mood = "sad"; lean = 2.2; hx = 2.6; hy = -48.6; } if (pose === "glad") { mood = "happy"; bob *= 1.7; hy = -51.2; }
  if (pose === "treat") { dy = 13; lean = 2.5; hx = 3.6; mood = "calm"; } if (pose === "sit" || pose === "sitglad") { dy = 17; mood = pose === "sit" ? "sad" : "calm"; }
  if (pose === "bathe") { dy = 24; mood = "calm"; } if (pose === "wave") mood = "happy";
  c.save(); c.scale(L.h, L.h);
  if (pose === "bathe") { c.beginPath(); c.rect(-40, -80, 80, 80); c.clip(); }
  c.translate(0, bob + dy);
  const sh = [-sw + 1.2 + lean * .7, -39, sw - 1.2 + lean * .7, -39], sleeve = 5.2 * min(1.1, w);
  const leg = (s, far) => { let fx = s * 3.1, fy = -dy - bob, kx = s * 3.2;
    if (walk) { const q = sin(p) * s; fx = s * 1.6 + q * 6.2; fy = -max(0, cos(p) * s) * 3 - bob; kx = s * 2 + q * 2.6 + 1.2; }
    limb(c, s * 3, -20, kx, -9, fx, fy - 1.6, 4.5 * min(1.15, w), far ? skD : sk); el(c, fx + 1.3, fy - .9, 3.4, 1.7, far ? "#4a2f25" : "#6b4532"); };
  // things on the back
  if (L.pack && pose !== "treat") { c.fillStyle = lin(c, -14, -44, -2, -18, ["#d7a35c", "#8a5a30"]); rr(c, -13.5, -40, 12, 20, 4); c.fill(); c.strokeStyle = "rgba(80,45,20,.5)"; c.lineWidth = .7; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-13, -36 + i * 4.4); c.lineTo(-2, -36 + i * 4.4); c.stroke(); } const r = rng(4); for (let i = 0; i < 9; i++) el(c, -12 + i * 1.3, -42 - r() * 5, 1.8, 4, i % 2 ? "#6f9a3c" : "#a9c863", (r() - .5) * 1.2); }
  hairBack(c, L, hx, hy);
  // far arm
  const hand = (x, y, far) => el(c, x, y, 2.3, 2.3, far ? skD : sk);
  const arm = (s, ex, ey, x, y, far) => { const X = s < 0 ? sh[0] : sh[2]; limb(c, X, -38, ex, ey, x, y, 3.7, far ? skD : sk); const mx = lerp(lerp(X, ex, .55), lerp(ex, x, .55), .55), my = lerp(lerp(-38, ey, .55), lerp(ey, y, .55), .55); limb(c, X, -38, lerp(X, ex, .55), lerp(-38, ey, .55), mx, my, sleeve, far ? AD : A); hand(x, y, far); };
  let near, farA;
  const sw1 = sin(p) * 6;
  switch (pose) {
    case "ail": if (need === "tooth") { near = [sw + 3, -33, hx + 6.4, hy + 5]; farA = [-sw - 2, -30, -4, -25]; } else if (need === "arm") { near = [sw + 3, -30, -1, -29]; farA = [-sw - 3, -31, 3, -26]; } else if (need === "tired") { near = [sw + 2, -30, sw + 2 + sw1 * .4, -19]; farA = [-sw - 1, -30, -sw + 1 - sw1 * .4, -19]; } else { near = [sw + 5, -31, 3.4, -26]; farA = [-sw - 4, -31, -1.5, -25]; } break;
    case "glad": near = [sw + 5, -38, sw + 6, -50 + sin(p * 2) * 2]; farA = [-sw - 4, -34, -sw - 4 - sw1 * .5, -26]; break;
    case "treat": { const q = sin(p) * 2.6; near = [sw + 7, -31, 17 + q, -27 + q * .5]; farA = [2, -28, 14 - q, -24]; break; }
    case "sit": near = [sw + 4, -31, 4, -27]; farA = [-sw - 4, -30, -2, -26]; break;
    case "sitglad": near = [sw + 3, -30, 8, -24]; farA = [-sw - 3, -30, -8, -24]; break;
    case "bathe": near = [sw + 6, -33, sw + 9 + sin(p) * 1.5, -25]; farA = [-sw - 6, -33, -sw - 8, -25 + cos(p)]; break;
    case "wave": near = [sw + 6, -42, sw + 5 + sin(p) * 4, -55]; farA = [-sw - 2, -30, -sw, -22]; break;
    case "carry": near = [sw + 3, -30, 7, -28]; farA = [-sw - 2, -30, 1, -27]; break;
    case "talk": near = [sw + 5, -33, 12, -34 + sin(p) * 3]; farA = [-sw - 2, -30, -sw + 1, -21]; break;
    default: near = [sw + 2, -30, sw + 1 + (walk ? sw1 : 0) + sin(p) * .6, -21]; farA = [-sw - 2, -30, -sw - 1 - (walk ? sw1 : 0), -21];
  }
  if (pose !== "treat") arm(-1, ...farA, true);
  // legs
  if (pose === "sit" || pose === "sitglad") { hem = -19; }
  else if (pose === "treat") { limb(c, 0, -17, 10, -18, 9, -14.6, 6, sk); hem = -14; }
  else if (pose !== "bathe") { leg(-1, true); leg(1, false); }
  else hem = -10;
  // body
  const sway = walk ? sin(p) * 1.6 : 0, belly = w > 1.1 ? 2.2 : 0;
  c.beginPath(); c.moveTo(sh[0] - .6, -37); c.quadraticCurveTo(lean * .7, -44, sh[2] + .6, -37); c.bezierCurveTo(sw + belly, -28, hw - 1 + belly, -20, hw + sway, hem); c.quadraticCurveTo(sway * .5, hem + 2.8, -hw + sway * .6, hem); c.bezierCurveTo(-hw + 1, -20, -sw, -28, sh[0] - .6, -37); c.closePath();
  c.fillStyle = lin(c, 0, -42, 0, hem, [A, mix(A, "#231c3a", .2)]); c.fill(); c.save(); c.clip();
  // folds, trim and wrap
  c.strokeStyle = al("#231c3a", .2); c.lineWidth = 1.2; for (let i = -1; i < 2; i++) { c.beginPath(); c.moveTo(i * 3 + lean * .3, -25); c.quadraticCurveTo(i * 4.4, -16, i * 5 + sway, hem + 2); c.stroke(); }
  c.fillStyle = B; c.beginPath(); c.moveTo(sh[0] - 1, -39); c.lineTo(sh[0] + 5, -41); c.lineTo(sw + 2, -25); c.lineTo(sw, -21); c.closePath(); if (!L.scarf && !L.kid && L.wrap !== 0) c.fill(); if (L.wrap === 0) { for (let i = 0; i < 7; i++) el(c, lean * .7 - 5.4 + i * 1.8, -36.6 + sin(i / 6 * PI) * 3, 1.1, 1.1, i % 2 ? B : "#c4623f"); for (let i = 0; i < 3; i++) { c.strokeStyle = al(B, .8); c.lineWidth = 1.1; c.beginPath(); c.moveTo(-12, -33 + i * 2.8); c.lineTo(12, -33 + i * 2.8); c.stroke(); } }
  c.strokeStyle = B; c.lineWidth = 2.1; c.beginPath(); c.moveTo(-hw - 2, hem - 2.6); c.quadraticCurveTo(0, hem + .4, hw + 2, hem - 2.6); c.stroke();
  if (era || L.staff) { c.lineWidth = .7; c.beginPath(); c.moveTo(-hw - 2, hem - 5.6); c.quadraticCurveTo(0, hem - 2.8, hw + 2, hem - 5.6); c.stroke(); }
  c.fillStyle = mix(B, "#4a2b1c", .45); c.fillRect(-14, -25.6, 28, 2.6); c.restore();
  if (L.sash) { c.strokeStyle = C.celadon; c.lineWidth = 3; c.beginPath(); c.moveTo(sh[0], -39); c.quadraticCurveTo(2, -31, sw, -24); c.stroke(); c.strokeStyle = "#e8fff6"; c.lineWidth = .7; c.stroke(); }
  if (pose === "sit" || pose === "sitglad") { c.fillStyle = lin(c, 0, -24, 0, -14, [A, AD]); c.beginPath(); c.moveTo(-6, -22); c.quadraticCurveTo(-17, -21, -15, -16.6); c.quadraticCurveTo(0, -13.4, 15, -16.6); c.quadraticCurveTo(17, -21, 6, -22); c.fill(); el(c, -6, -15.8, 3.8, 1.8, sk); el(c, 6, -15.6, 3.8, 1.8, sk); }
  // neck, head
  limb(c, lean * .7, -40, lean * .8, -42, hx - .4, hy + 6, 4.6, skD);
  el(c, hx - 6.7, hy + .8, 1.5, 2, skD);
  c.beginPath(); c.moveTo(hx - 6.9, hy - 1); c.bezierCurveTo(hx - 7, hy - 9.4, hx + 7.2, hy - 9.4, hx + 7.1, hy - 1); c.bezierCurveTo(hx + 7, hy + 4.4, hx + 3.6, hy + 7.4, hx + .8, hy + 7.4); c.bezierCurveTo(hx - 3, hy + 7.4, hx - 6.6, hy + 4.4, hx - 6.9, hy - 1); c.fillStyle = sk; c.fill();
  hairFront(c, L, hx, hy); face(c, L, hx, hy, mood);
  if (L.scarf) { c.fillStyle = C.coral; c.beginPath(); c.moveTo(lean * .6 - 7, -41.5); c.quadraticCurveTo(lean * .7, -45.4, lean * .6 + 7.4, -41.4); c.quadraticCurveTo(lean * .6 + 3, -35.6, lean * .6 - 7, -41.5); c.fill(); c.beginPath(); c.moveTo(-5, -41); c.quadraticCurveTo(-11 - sin(p) * 2, -33, -9 - cos(p) * 1.5, -24); c.lineTo(-4.6, -25); c.quadraticCurveTo(-5, -34, -1, -39.5); c.fill(); }
  // things in hand
  if (L.jug && pose !== "bathe") { c.fillStyle = lin(c, 6, 0, 18, 0, ["#7a3d28", "#d58557"]); c.beginPath(); c.ellipse(11, -26, 5.8, 6.6, 0, 0, TAU); c.fill(); rr(c, 8.5, -36, 5, 6, 1.4); c.fill(); el(c, 11, -36, 3.2, 1.2, "#e9a677"); c.strokeStyle = "#a9e3ec"; c.lineWidth = 1.2; c.beginPath(); c.moveTo(5.5, -26); c.quadraticCurveTo(11, -23.6, 16.6, -26); c.stroke(); near = [sw + 7, -34, 14, -25]; }
  if (L.seeds) { basket(c, 9, -25, 7.5, 7); for (let i = 0; i < 7; i++) el(c, 4 + i * 1.7, -30.6 - (i % 3), 1.7, 3, i % 2 ? "#9dbb58" : "#6d9440", (i - 3) * .25); near = [sw + 6, -32, 14, -22]; }
  if (L.shopper) { basket(c, 9.5, -22, 6, 6); }
  if (L.cane && pose !== "bathe" && !/sit/.test(pose)) { ln(c, [sw + 6, -25, sw + 7 + (walk ? sw1 * .5 : 0), -dy - bob], 1.5, "#6b4a30"); if (pose !== "glad") near = [sw + 5, -32, sw + 6, -26]; }
  if (pose === "treat") arm(-1, ...farA, true);
  arm(1, ...near, false);
  c.restore();
}
function basket(c, x, y, r, h) { c.fillStyle = lin(c, x - r, 0, x + r, 0, ["#8a5a30", "#dcab66"]); c.beginPath(); c.moveTo(x - r, y - h * .5); c.quadraticCurveTo(x - r * .9, y + h * .6, x - r * .5, y + h * .6); c.lineTo(x + r * .5, y + h * .6); c.quadraticCurveTo(x + r * .9, y + h * .6, x + r, y - h * .5); c.closePath(); c.fill(); c.strokeStyle = "rgba(80,45,20,.45)"; c.lineWidth = .7; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(x - r, y - h * .2 + i * 2); c.lineTo(x + r, y - h * .2 + i * 2); c.stroke(); } el(c, x, y - h * .5, r, r * .28, "#5d3a20"); }

const FR = { walk: 10, glad: 10, ail: 10, carry: 10, treat: 8, wave: 8, bathe: 8, talk: 8, stand: 1, sit: 1, sitglad: 1 };
function person(who, pose, phase, need, era) { // -> sprite
  const n = FR[pose] || 1, f = floor(((phase % 1) + 1) % 1 * n); const nk = pose === "ail" ? need : "";
  const key = `p${SASH ? 1 : 0}|${typeof who === "string" ? who : who.k}|${pose}|${f}|${nk}|${era || ""}`;
  let s = SPR.get(key); if (s) return s;
  let L = typeof who === "string" ? WHO[who] : Object.assign({}, LOOKS[who.i % LOOKS.length], who.shopper ? { shopper: 1 } : 0);
  if (typeof who === "object" && who.v) { L.a = mix(L.a, L.b, .35); L.sk = (L.sk + who.v * 3) % 8; }
  if (era) { const t = TOWNCLOTH[era], u = TOWNTRIM[era]; const i = typeof who === "string" ? who.length : who.i; L = Object.assign({}, L, L.staff ? { a: "#8CCDB8", b: "#fff4e2" } : { a: t[i % t.length], b: u[i % u.length] }); if (L.scarf) L.a = "#fff4e2"; }
  if (who && who.sash || SASH && L.staff) L = Object.assign({}, L, { sash: 1 });
  const o = era ? { cs: .2, ws: .2, warm: "#fff0c8", cool: "#5a6a9a" } : { cs: .4, ws: .3 };
  return rimmed(key, 74, 82, 34, 74, c => { figure(c, L, pose, (f + .5) / n, need, era); lit(c, 50, 82, 25, 74, o); }, era ? "#fff6dc" : "#ffcf94", .7);
}
let SASH = false;
