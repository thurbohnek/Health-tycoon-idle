// Small drawing kit: colour, noise, cached sprites, light.
const C = { ink: "#12343B", linen: "#FFF4E2", coral: "#FF8F70", copper: "#9A4B2C", celadon: "#8CCDB8", trouble: "#A8243C",
  sand: "#C99B6B", shade: "#7A5A48", dusk: "#5B6C8F", sun: "#FFC98A", water: "#1F6F8B", waterL: "#A9E3EC", mud: "#8A6B45",
  herb: "#4F7A2E", herbL: "#B9D477", clay: "#D9B98C", red: "#B5694A" };
const TAU = Math.PI * 2, { sin, cos, abs, min, max, floor, PI } = Math;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const backOut = t => { t = clamp(t) - 1; return 1 + 2.2 * t * t * t + 1.2 * t * t; };
function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hex(h) { if (h.length < 7) h = "#" + h[1] + h[1] + h[2] + h[2] + h[3] + h[3]; return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
function mix(a, b, t) { const x = hex(a), y = hex(b); return "#" + x.map((v, i) => Math.round(lerp(v, y[i], t)).toString(16).padStart(2, "0")).join(""); }
function al(h, a) { const x = hex(h); return `rgba(${x[0]},${x[1]},${x[2]},${a})`; }
function mk(w, h) { const c = document.createElement("canvas"); c.width = max(1, Math.ceil(w)); c.height = max(1, Math.ceil(h)); return c; }
function lin(c, x0, y0, x1, y1, st) { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => Array.isArray(s) ? g.addColorStop(s[0], s[1]) : g.addColorStop(i / (st.length - 1), s)); return g; }
function rad(c, x, y, r0, r1, st) { const g = c.createRadialGradient(x, y, r0, x, y, r1); st.forEach((s, i) => Array.isArray(s) ? g.addColorStop(s[0], s[1]) : g.addColorStop(i / (st.length - 1), s)); return g; }
function el(c, x, y, rx, ry, f, rot = 0) { c.beginPath(); c.ellipse(x, y, abs(rx), abs(ry), rot, 0, TAU); if (f) { c.fillStyle = f; c.fill(); } }
function ln(c, pts, w, st, cap = "round") { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.lineWidth = w; c.strokeStyle = st; c.lineCap = cap; c.lineJoin = "round"; c.stroke(); }
function poly(c, pts, f) { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); if (f) { c.fillStyle = f; c.fill(); } }
function rr(c, x, y, w, h, r, f) { r = min(r, abs(w) / 2, abs(h) / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); if (f) { c.fillStyle = f; c.fill(); } }
// organic closed blob
function blob(c, x, y, rx, ry, seed, wob = .08, n = 14, f) {
  const R = rng(seed), p = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, k = 1 + (R() - .5) * 2 * wob; p.push([x + cos(a) * rx * k, y + sin(a) * ry * k]); }
  c.beginPath(); for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; i ? c.quadraticCurveTo(a[0], a[1], mx, my) : c.moveTo((p[n - 1][0] + a[0]) / 2, (p[n - 1][1] + a[1]) / 2), c.quadraticCurveTo(a[0], a[1], mx, my); }
  c.closePath(); if (f) { c.fillStyle = f; c.fill(); }
}
// Catmull curve sampled to points
function curve(p, n = 16) {
  const o = []; const g = i => p[clamp(i, 0, p.length - 1)];
  for (let i = 0; i < p.length - 1; i++) { const a = g(i - 1), b = g(i), d = g(i + 1), e = g(i + 2);
    for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; o.push([0, 1].map(j => .5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t3))); } }
  o.push(p[p.length - 1].slice()); return o;
}
function pathOf(c, pts) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); }
function along(pts, t) { const f = clamp(t) * (pts.length - 1), i = min(pts.length - 2, floor(f)), k = f - i; return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)]; }

// ---- sprite cache. R = device pixels per design unit
let R = 2; let SPR = new Map();
function spr(key, w, h, ox, oy, draw, res = 1) {
  let s = SPR.get(key); if (s) return s;
  const cv = mk(w * R * res, h * R * res), c = cv.getContext("2d"); c.scale(R * res, R * res); c.translate(ox, oy); draw(c);
  s = { cv, w, h, ox, oy }; SPR.set(key, s); return s;
}
function put(c, s, x, y, sx = 1, sy = sx, a = 1, rot = 0) {
  if (a <= 0) return; const o = c.globalAlpha; if (a < 1) c.globalAlpha = o * a;
  if (rot) { c.save(); c.translate(x, y); c.rotate(rot); c.drawImage(s.cv, -s.ox * sx, -s.oy * sy, s.w * sx, s.h * sy); c.restore(); }
  else if (sx < 0) { c.save(); c.translate(x, y); c.scale(-1, 1); c.drawImage(s.cv, s.ox * sx, -s.oy * sy, -s.w * sx, s.h * sy); c.restore(); }
  else c.drawImage(s.cv, x - s.ox * sx, y - s.oy * sy, s.w * sx, s.h * sy);
  c.globalAlpha = o;
}
function glowSpr(col) { return spr("glow" + col, 64, 64, 32, 32, c => { c.fillStyle = rad(c, 0, 0, 0, 32, [[0, al(col, 1)], [.18, al(col, .62)], [.45, al(col, .2)], [.75, al(col, .05)], [1, al(col, 0)]]); c.fillRect(-32, -32, 64, 64); }, 1); }
function glow(c, x, y, r, col, a = 1, ry = r) { if (a <= 0) return; const s = glowSpr(col), o = c.globalCompositeOperation, ga = c.globalAlpha; c.globalCompositeOperation = "lighter"; c.globalAlpha = ga * min(1, a); c.drawImage(s.cv, x - r, y - ry, r * 2, ry * 2); c.globalCompositeOperation = o; c.globalAlpha = ga; }
function puff(col) { return spr("puff" + col, 64, 64, 32, 32, c => { const r = rng(5); for (let i = 0; i < 16; i++) { const a = r() * TAU, d = r() * 14, q = 9 + r() * 9; c.fillStyle = rad(c, cos(a) * d, sin(a) * d, 0, q, [al(col, .22), al(col, .12), al(col, 0)]); c.fillRect(-32, -32, 64, 64); } }, .6); }
// light on a finished drawing: cool shade from the left, sun from upper right, thin rim
function lit(c, w, h, ox, oy, o = {}) {
  c.save(); c.globalCompositeOperation = "source-atop";
  c.fillStyle = lin(c, -ox, 0, w - ox, 0, [[0, al(o.cool || "#33305c", o.cs ?? .42)], [.55, al(o.cool || "#33305c", 0)], [1, al(o.warm || "#ffc98a", o.ws ?? .28)]]); c.fillRect(-ox, -oy, w, h); c.restore();
}
function rimmed(key, w, h, ox, oy, draw, rim = "#ffd9a0", d = .8, ra = .9) {
  let s = SPR.get(key); if (s) return s;
  const a = mk(w * R, h * R), c = a.getContext("2d"); c.scale(R, R); c.translate(ox, oy); const sl = SHL = []; draw(c); SHL = null;
  const b = mk(a.width, a.height), e = b.getContext("2d"); e.drawImage(a, 0, 0); e.globalCompositeOperation = "source-in"; e.fillStyle = rim; e.fillRect(0, 0, b.width, b.height);
  const f = mk(a.width, a.height), g = f.getContext("2d"); g.save(); g.scale(R, R); g.translate(ox, oy); for (const q of sl) softShadow(g, ...q); g.restore(); g.globalAlpha = ra; g.drawImage(b, d * R, -d * .8 * R); g.globalAlpha = 1; g.drawImage(a, 0, 0);
  s = { cv: f, w, h, ox, oy }; SPR.set(key, s); return s;
}
// short brush strokes that follow a slope: the painted look of the land
function brush(c, r, n, x0, x1, y0, y1, cols, len = 14, slope = () => 0, a = .16, w = 1.6) {
  c.lineCap = "round";
  for (let i = 0; i < n; i++) { const x = lerp(x0, x1, r()), y = lerp(y0, y1, r()), l = len * (.4 + r()), s = slope(x, y); c.globalAlpha = a * (.3 + r()); c.strokeStyle = cols[floor(r() * cols.length)]; c.lineWidth = w * (.4 + r()); c.beginPath(); c.moveTo(x - l / 2, y - l / 2 * s); c.quadraticCurveTo(x, y - 1.2, x + l / 2, y + l / 2 * s); c.stroke(); }
  c.globalAlpha = 1;
}
function tuft(c, x, y, h, cols, r, n = 9) { for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * 1.5 + (r() - .5) * .3, l = h * (.6 + r() * .5), bx = x + (i - n / 2) * h * .06; c.beginPath(); c.moveTo(bx - .7, y); c.quadraticCurveTo(bx + sin(a) * l * .35, y - l * .6, bx + sin(a) * l, y - cos(a) * l); c.quadraticCurveTo(bx + sin(a) * l * .35 + .9, y - l * .5, bx + .7, y); c.fillStyle = cols[floor(r() * cols.length)]; c.fill(); } }
function stone(c, x, y, rx, ry, seed, col = "#8b7b74") {
  blob(c, x, y, rx, ry, seed, .1, 9, col); c.save(); c.clip();
  c.fillStyle = lin(c, x - rx, y + ry, x + rx, y - ry, [al("#2b2745", .65), al("#2b2745", .1), al("#ffd6a0", .6)]); c.fillRect(x - rx * 1.2, y - ry * 1.2, rx * 2.4, ry * 2.4); c.restore();
}
let SHL = null; // inside "rimmed" shadows are kept apart so the rim light does not touch them
function shadow(c, x, y, rx, ry, a = .3) { if (SHL) { SHL.push([x, y, rx, ry, a]); return; } softShadow(c, x, y, rx, ry, a); }
function softShadow(c, x, y, rx, ry, a) { c.save(); c.translate(x - rx * .08, y + ry * .1); c.scale(1, ry / rx); const g = c.createRadialGradient(0, 0, rx * .3, 0, 0, rx * 1.1); g.addColorStop(0, `rgba(38,22,52,${a * 1.35})`); g.addColorStop(.55, `rgba(38,22,52,${a * .8})`); g.addColorStop(1, "rgba(38,22,52,0)"); c.fillStyle = g; c.fillRect(-rx * 1.1, -rx * 1.1, rx * 2.2, rx * 2.2); c.restore(); }
