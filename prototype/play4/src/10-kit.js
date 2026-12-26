/* ===== drawing kit: units, colour, noise, soft-clay shading, sprite cache ===== */
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const BAKING = !document.getElementById('px');   // no ready-made pictures in the page: then everything is painted, as in build.mjs and the view-*.html pages
const MISS = new Set(), missed = k => { if (MISS.size < 200) MISS.add(k); };   // what was asked for but not baked. Must stay empty (?test=1: play3.perf().miss)

const P = {
  ink: '#12343B', linen: '#FFF4E2', coral: '#FF8F70', copper: '#9A4B2C', celadon: '#8CCDB8', trouble: '#A8243C',
  sand: '#C99B6B', shade: '#7A5A48', dusk: '#5B6C8F', sun: '#FFC98A', water: '#1F6F8B', waterL: '#A9E3EC',
  mud: '#8A6B45', herb: '#4F7A2E', herbL: '#B9D477', clay: '#D9B98C', red: '#B5694A',
  wood: '#8B5E3C', woodD: '#5E3D2A', stone: '#9C8C80'
};
const _hx = {};
const rgb = h => _hx[h] || (_hx[h] = [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)));
const hex = a => '#' + a.map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
const _mx = new Map();
let WIDE = 1;               // how far clay(), inner() and soft() reach: 2000 x WIDE from 0,0. The baker sets 5 for the large stages (8 and up)
function mix(a, b, t) {
  const k = a + b + (t * 100 | 0); let r = _mx.get(k);
  if (!r) { const A = rgb(a), B = rgb(b); r = hex(A.map((v, i) => lerp(v, B[i], t))); if (_mx.size > 4000) _mx.clear(); _mx.set(k, r); }
  return r;
}
const lit = (h, t) => mix(h, '#FFF0D2', t), dim = (h, t) => mix(h, '#3A2233', t);
let PENGL = 0;                                // the WebGL pen takes a colour as four numbers: no text to write and read again
const rgba = (h, a) => { const c = rgb(h); return PENGL ? [c[0], c[1], c[2], a] : `rgba(${c[0]},${c[1]},${c[2]},${a})`; };

/* value noise, one shared table */
const NT = new Float32Array(65536); { const r = rng(77); for (let i = 0; i < 65536; i++) NT[i] = r(); }
function vnoise(x, y) {
  const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = NT[(xi & 255) + ((yi & 255) << 8)], b = NT[(xi + 1 & 255) + ((yi & 255) << 8)], c = NT[(xi & 255) + ((yi + 1 & 255) << 8)], d = NT[(xi + 1 & 255) + ((yi + 1 & 255) << 8)];
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const fbm = (x, y) => vnoise(x, y) * .55 + vnoise(x * 2.1 + 9, y * 2.1 + 3) * .28 + vnoise(x * 4.3 + 5, y * 4.3 + 7) * .17;

function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = max(1, Math.ceil(w)); c.height = max(1, Math.ceil(h)); return c; }
let GRAIN; if (BAKING) {
  GRAIN = mkCanvas(160, 160); const g = GRAIN.getContext('2d'), d = g.createImageData(160, 160), r = rng(5);
  for (let i = 0; i < 25600; i++) { const v = r(); d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v > .5 ? 255 : 0; d.data[i * 4 + 3] = abs(v - .5) * 46; }
  g.putImageData(d, 0, 0);
}

/* path helpers */
/* in the game a path is only a list of points: the graphics card gets triangles. While baking it is the real thing */
class Pth {
  constructor() { this._L = []; this.wait = null; this.q = null; this.one = null; this.n = 0; }                    // L: closed or open rows of points [x, y, x, y ...]; one: the whole path is a single ellipse or round rectangle
  /* a whole ellipse or round rectangle alone needs no points at all, so they are worked out only when somebody asks */
  get L() { const w = this.wait; if (w) { this.wait = null; w.length > 5 ? this.oval_(...w) : this.plate_(...w); } return this._L; }
  moveTo(x, y) { this.L; this.one = null; this.q = [x, y]; this.L.push(this.q); this.n++; }
  lineTo(x, y) { if (this.wait) this.L; this.one = null; if (!this.q) return this.moveTo(x, y); this.q.push(x, y); this.n++; }
  quadraticCurveTo(a, b, x, y) { if (!this.q) this.moveTo(a, b); const q = this.q, X = q[q.length - 2], Y = q[q.length - 1], n = segs(hypot(a - X, b - Y) + hypot(x - a, y - b)); for (let i = 1; i <= n; i++) { const t = i / n, u = 1 - t; q.push(u * u * X + 2 * u * t * a + t * t * x, u * u * Y + 2 * u * t * b + t * t * y); } this.n++; }
  bezierCurveTo(a, b, e, f, x, y) { if (!this.q) this.moveTo(a, b); const q = this.q, X = q[q.length - 2], Y = q[q.length - 1], n = segs(hypot(a - X, b - Y) + hypot(e - a, f - b) + hypot(x - e, y - f)); for (let i = 1; i <= n; i++) { const t = i / n, u = 1 - t, A = u * u * u, B = 3 * u * u * t, C = 3 * u * t * t, D = t * t * t; q.push(A * X + B * a + C * e + D * x, A * Y + B * b + C * f + D * y); } this.n++; }
  ellipse(x, y, rx, ry, rot = 0, a0 = 0, a1 = TAU, ccw) { if (!this.n && !ccw && a1 - a0 >= TAU - .001) { this.one = [0, x, y, rx, ry, rot]; this.wait = [x, y, rx, ry, rot, a0, a1]; this.n = 1; return; } this.L; this.one = null; this.oval_(x, y, rx, ry, rot, a0, a1, ccw); this.n++; }
  oval_(x, y, rx, ry, rot, a0, a1, ccw) {
    if (ccw) { const t = a0; a0 = a1; a1 = t; } while (a1 < a0) a1 += TAU; const full = a1 - a0 >= TAU - .001, d = min(TAU, a1 - a0); const n = max(4, Math.ceil(segs(max(rx, ry) * 3.2) * 2 * d / TAU)), C = cos(rot), S_ = sin(rot); if (full || !this.q) { this.q = []; this.L.push(this.q); }
    for (let i = 0; i <= (full ? n - 1 : n); i++) { const a = ccw ? a1 - d * i / n : a0 + d * i / n, u = cos(a) * rx, v = sin(a) * ry; this.q.push(x + u * C - v * S_, y + u * S_ + v * C); } if (full) this.q.closed = 1;
  }
  arc(x, y, r, a0, a1, ccw) { this.ellipse(x, y, r, r, 0, a0, a1, ccw); }
  rect(x, y, w, h) { this.L; this.q = [x, y, x + w, y, x + w, y + h, x, y + h]; this.q.closed = 1; this.L.push(this.q); this.one = this.n ? null : [1, x, y, w, h, 0]; this.n++; }
  roundRect(x, y, w, h, r) { r = min(+(r.length ? r[0] : r) || 0, abs(w) / 2, abs(h) / 2); if (r < .01) return this.rect(x, y, w, h); if (!this.n) { this.one = [1, x, y, w, h, r]; this.wait = [x, y, w, h, r]; this.n = 1; return; } this.L; this.one = null; this.plate_(x, y, w, h, r); this.n++; }
  plate_(x, y, w, h, r) { this.q = []; const n = max(2, segs(r * 1.6)); for (const [X, Y, a] of [[x + w - r, y + r, -PI / 2], [x + w - r, y + h - r, 0], [x + r, y + h - r, PI / 2], [x + r, y + r, PI]]) for (let i = 0; i <= n; i++) { const t = a + PI / 2 * i / n; this.q.push(X + cos(t) * r, Y + sin(t) * r); } this.q.closed = 1; this._L.push(this.q); }
  addPath(p) { if (p.L) this.L.push(...p.L); this.one = null; this.n += 2; }
  closePath() { if (this.wait) return; if (this.q) { this.q.closed = 1; const q = this.q; this.q = null; if (q.length > 1) this.last = q; } }
  /* the same for a plain canvas (used only when the phone has no WebGL) */
  real() { if (this._r && this._n === this.n) return this._r; const p = new Path2D(); for (const q of this.L) { for (let i = 0; i < q.length; i += 2) i ? p.lineTo(q[i], q[i + 1]) : p.moveTo(q[i], q[i + 1]); if (q.closed) p.closePath(); } this._n = this.n; return this._r = p; }
}
const segs = l => l < 6 ? 3 : l < 20 ? 5 : l < 60 ? 8 : l < 200 ? 12 : 20;
const newPath = () => BAKING ? new Path2D() : new Pth(), path = f => { const p = newPath(); f(p); return p; };
const oval = (x, y, rx, ry = rx, a = 0) => path(p => p.ellipse(x, y, rx, ry, a, 0, TAU));
const rrect = (x, y, w, h, r) => path(p => p.roundRect(x, y, w, h, r));
/* closed soft blob through points */
function blob(pts) {
  return path(p => {
    const n = pts.length, m = i => [(pts[i % n][0] + pts[(i + 1) % n][0]) / 2, (pts[i % n][1] + pts[(i + 1) % n][1]) / 2];
    const s = m(n - 1); p.moveTo(s[0], s[1]);
    for (let i = 0; i < n; i++) { const e = m(i); p.quadraticCurveTo(pts[i][0], pts[i][1], e[0], e[1]); } p.closePath();
  });
}
const poly = pts => path(p => { pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); p.closePath(); });

/* shadow falling INTO a shape from outside: this is what makes things look like soft clay */
let BS = 2;                                  // scale of the sprite being baked (shadow offsets ignore transforms)
function inner(c, p, col, a, blur, dx, dy) {
  if (!BAKING) return missed('inner');
  c.save(); c.clip(p); c.shadowColor = rgba(col, a); c.shadowBlur = blur * BS; c.shadowOffsetX = dx * BS; c.shadowOffsetY = dy * BS;
  const o = newPath(); o.rect(-2000 * WIDE, -2000 * WIDE, 4000 * WIDE, 4000 * WIDE); o.addPath(p); c.fillStyle = col; c.fill(o, 'evenodd'); c.restore();
}
/* o: d depth of shading, hi highlight strength, lo shade strength, g grain */
function clay(c, p, col, o = {}) {
  const d = o.d || 6; if (!BAKING) { missed('clay'); c.fillStyle = col; c.fill(p); return; }
  c.fillStyle = col; c.fill(p);
  inner(c, p, dim(col, .62), o.lo ?? .62, d * 1.5, -d * .55, -d * .85);
  inner(c, p, lit(col, .72), o.hi ?? .75, d * .7, d * .22, d * .34);
  if (o.g !== 0) { c.save(); c.clip(p); c.globalCompositeOperation = 'overlay'; c.globalAlpha = o.g || .5; c.scale(.5, .5); c.fillStyle = c.createPattern(GRAIN, 'repeat'); c.fillRect(-2000 * WIDE, -2000 * WIDE, 4000 * WIDE, 4000 * WIDE); c.restore(); }
}
/* soft contact shade under/behind something while baking */
function soft(c, p, col, a, blur, dx = 0, dy = 0) {
  if (!BAKING) return missed('soft');
  c.save(); c.shadowColor = rgba(col, a); c.shadowBlur = blur * BS; c.shadowOffsetX = (dx + 5000 * WIDE) * BS; c.shadowOffsetY = dy * BS; c.translate(-5000 * WIDE, 0); c.fillStyle = '#000'; c.fill(p); c.restore();
}
const stroke = (c, p, col, w, a = 1) => { c.save(); c.globalAlpha *= a; c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(p); c.restore(); };
const line = (x0, y0, ...r) => path(p => { p.moveTo(x0, y0); if (r.length === 2) p.lineTo(...r); else if (r.length === 4) p.quadraticCurveTo(...r); else p.bezierCurveTo(...r); });

/* ---------- pictures ----------
   While the game is being built (BAKING, see bake-page.js) spr() paints, just as it always did.
   In the finished game nothing is painted: spr() finds the ready-made picture with the same key in PIC (45-pic.js). */
let TILE_S = 0;                              // sharpness of the big pictures for just now, while they are being painted
let SCALE = 2; const sharpOf = () => TILE_S || SCALE, SPR = new Map();
let NOW = 0;
/* box = [left, top, right, bottom] around the anchor point */
function spr(key, box, draw) {
  if (!BAKING) return SPR.get(key) || PIC.spr(key, box, draw); if (window.PIC_REC) return PIC.spr(key, box, draw); const s = SPR.get(key); if (s) return s;
  const w = box[2] - box[0], h = box[3] - box[1], k = min(SCALE, 3200 / max(w, h)), cv = mkCanvas(w * k, h * k), c = cv.getContext('2d');
  c.scale(k, k); c.translate(-box[0], -box[1]); const old = BS; BS = k; draw(c); BS = old;
  const q = { cv, x: box[0], y: box[1], w, h }; SPR.set(key, q); return q;
}
const put = (c, s, x = 0, y = 0) => s.note ? noteHead(c) : c.gl || c.plain ? c.pic(s.p, x, y) : s.p ? PIC.on2d(c, s.p, x, y) : c.drawImage(s.cv, x + s.x, y + s.y, s.w, s.h);
/* put with a sway: the base stays, the top leans */
function sway(c, s, x, y, k, sc = 1) { c.save(); c.transform(sc, 0, k, abs(sc), x, y); put(c, s); c.restore(); }

/* see G2.echo: kept quads. Anywhere else it is simply drawn */
const echo = (c, k, hz, f) => c.echo ? c.echo(k, hz, f) : f();
/* round glow, cached per colour */
const GL = {}, glowS = () => spr('_glow', [-64, -64, 64, 64], q => { const d = q.createRadialGradient(0, 0, 0, 0, 0, 64); d.addColorStop(0, 'rgba(255,255,255,1)'); d.addColorStop(.25, 'rgba(255,255,255,.55)'); d.addColorStop(.55, 'rgba(255,255,255,.17)'); d.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = d; q.fillRect(-64, -64, 128, 128); });
function glow(c, x, y, r, col, a) {
  if (a <= .004) return; if (c.gl) return c.blot(glowS().p, x, y, r, r, col, min(1, a), 1);
  let g = GL[col]; if (!g) { g = GL[col] = mkCanvas(128, 128); const q = g.getContext('2d'), d = q.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, rgba(col, 1)); d.addColorStop(.25, rgba(col, .55)); d.addColorStop(.55, rgba(col, .17)); d.addColorStop(1, rgba(col, 0)); q.fillStyle = d; q.fillRect(0, 0, 128, 128); }
  const o = c.globalCompositeOperation, ga = c.globalAlpha; c.globalCompositeOperation = 'lighter'; c.globalAlpha = ga * min(1, a); c.drawImage(g, x - r, y - r, r * 2, r * 2); c.globalCompositeOperation = o; c.globalAlpha = ga;
}
/* a soft cloud of steam, smoke or dust, cached per colour */
const PF_ = {}, puffS = () => spr('_puff', [-32, -32, 32, 32], q => { const d = q.createRadialGradient(0, 0, 0, 0, 0, 32); d.addColorStop(0, 'rgba(255,255,255,.8)'); d.addColorStop(.45, 'rgba(255,255,255,.5)'); d.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = d; q.fillRect(-32, -32, 64, 64); });
function puff(c, x, y, r, col, a) {
  if (a <= .004) return; if (c.gl) return c.blot(puffS().p, x, y, r, r, col, min(1, a), 0);
  let g = PF_[col]; if (!g) { g = PF_[col] = mkCanvas(64, 64); const q = g.getContext('2d'), d = q.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, rgba(col, .8)); d.addColorStop(.45, rgba(col, .5)); d.addColorStop(1, rgba(col, 0)); q.fillStyle = d; q.fillRect(0, 0, 64, 64); }
  const ga = c.globalAlpha; c.globalAlpha = ga * min(1, a); c.drawImage(g, x - r, y - r, r * 2, r * 2); c.globalAlpha = ga;
}
