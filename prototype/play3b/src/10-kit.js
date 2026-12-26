/* ===== drawing kit: units, colour, noise, soft-clay shading, sprite cache ===== */
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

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
function mix(a, b, t) {
  const k = a + b + (t * 100 | 0); let r = _mx.get(k);
  if (!r) { const A = rgb(a), B = rgb(b); r = hex(A.map((v, i) => lerp(v, B[i], t))); if (_mx.size > 4000) _mx.clear(); _mx.set(k, r); }
  return r;
}
const lit = (h, t) => mix(h, '#FFF0D2', t), dim = (h, t) => mix(h, '#3A2233', t);
const rgba = (h, a) => { const c = rgb(h); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; };

/* value noise, one shared table */
const NT = new Float32Array(65536); { const r = rng(77); for (let i = 0; i < 65536; i++) NT[i] = r(); }
function vnoise(x, y) {
  const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = NT[(xi & 255) + ((yi & 255) << 8)], b = NT[(xi + 1 & 255) + ((yi & 255) << 8)], c = NT[(xi & 255) + ((yi + 1 & 255) << 8)], d = NT[(xi + 1 & 255) + ((yi + 1 & 255) << 8)];
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const fbm = (x, y) => vnoise(x, y) * .55 + vnoise(x * 2.1 + 9, y * 2.1 + 3) * .28 + vnoise(x * 4.3 + 5, y * 4.3 + 7) * .17;

function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = max(1, Math.ceil(w)); c.height = max(1, Math.ceil(h)); return c; }
let GRAIN; {
  GRAIN = mkCanvas(160, 160); const g = GRAIN.getContext('2d'), d = g.createImageData(160, 160), r = rng(5);
  for (let i = 0; i < 25600; i++) { const v = r(); d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v > .5 ? 255 : 0; d.data[i * 4 + 3] = abs(v - .5) * 46; }
  g.putImageData(d, 0, 0);
}

/* path helpers */
const path = f => { const p = new Path2D(); f(p); return p; };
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
  c.save(); c.clip(p); c.shadowColor = rgba(col, a); c.shadowBlur = blur * BS; c.shadowOffsetX = dx * BS; c.shadowOffsetY = dy * BS;
  const o = new Path2D(); o.rect(-2000, -2000, 4000, 4000); o.addPath(p); c.fillStyle = col; c.fill(o, 'evenodd'); c.restore();
}
/* o: d depth of shading, hi highlight strength, lo shade strength, g grain */
function clay(c, p, col, o = {}) {
  const d = o.d || 6;
  c.fillStyle = col; c.fill(p);
  inner(c, p, dim(col, .62), o.lo ?? .62, d * 1.5, -d * .55, -d * .85);
  inner(c, p, lit(col, .72), o.hi ?? .75, d * .7, d * .22, d * .34);
  if (o.g !== 0) { c.save(); c.clip(p); c.globalCompositeOperation = 'overlay'; c.globalAlpha = o.g || .5; c.scale(.5, .5); c.fillStyle = c.createPattern(GRAIN, 'repeat'); c.fillRect(-2000, -2000, 4000, 4000); c.restore(); }
}
/* soft contact shade under/behind something while baking */
function soft(c, p, col, a, blur, dx = 0, dy = 0) {
  c.save(); c.shadowColor = rgba(col, a); c.shadowBlur = blur * BS; c.shadowOffsetX = (dx + 5000) * BS; c.shadowOffsetY = dy * BS; c.translate(-5000, 0); c.fillStyle = '#000'; c.fill(p); c.restore();
}
const stroke = (c, p, col, w, a = 1) => { c.save(); c.globalAlpha *= a; c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(p); c.restore(); };
const line = (x0, y0, ...r) => path(p => { p.moveTo(x0, y0); if (r.length === 2) p.lineTo(...r); else if (r.length === 4) p.quadraticCurveTo(...r); else p.bezierCurveTo(...r); });

/* sprite cache. box = [left, top, right, bottom] around the anchor point */
let TILE_S = 0;                              // sharpness of the big pictures (ground, buildings) for just now; 0 = the one of the stage
const STAGE_S = [];                          // sharpness for each stage; empty = as SCALE
const sharpOf = n => TILE_S || STAGE_S[n] || SCALE;
let SCALE = 2; const SPR = new Map();
/* phones have little room for pictures: everything remembers when it was last seen (NOW, seconds), and the oldest go when there are too many */
let NOW = 0; const mbOf = c => c.width * c.height * 4 / 1e6, drop = c => { c.width = c.height = 1; };
/* L: [{ u, cv, kill }]. Throws away the longest unseen until there are at most max MB. What was seen in the last few seconds stays */
function slim(L, max, rest = 4) { let a = 0; for (const q of L) a += mbOf(q.cv); if (a <= max) return a; for (const q of L.sort((p, q) => p.u - q.u)) { if (a <= max * .8 || NOW - q.u < rest) break; a -= mbOf(q.cv); q.kill(); drop(q.cv); } return a; }
const sprSlim = (max, keep) => slim([...SPR].filter(([k]) => !k.startsWith(keep)).map(([k, s]) => ({ u: s.u, cv: s.cv, kill: () => SPR.delete(k) })), max);
function spr(key, box, draw) {
  let s = SPR.get(key); if (s) { s.u = NOW; return s; }
  const w = box[2] - box[0], h = box[3] - box[1], k = min(SCALE, 3200 / max(w, h)), cv = mkCanvas(w * k, h * k), c = cv.getContext('2d');
  c.scale(k, k); c.translate(-box[0], -box[1]); const old = BS; BS = k; draw(c); BS = old;
  s = { cv, x: box[0], y: box[1], w, h, u: NOW }; SPR.set(key, s); return s;
}
const put = (c, s, x = 0, y = 0) => c.drawImage(s.cv, x + s.x, y + s.y, s.w, s.h);
/* put with a sway: the base stays, the top leans */
function sway(c, s, x, y, k, sc = 1) { c.save(); c.transform(sc, 0, k, abs(sc), x, y); put(c, s); c.restore(); }

/* round glow, cached per colour */
const GL = {};
function glow(c, x, y, r, col, a) {
  if (a <= .004) return;
  let g = GL[col]; if (!g) { g = GL[col] = mkCanvas(128, 128); const q = g.getContext('2d'), d = q.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, rgba(col, 1)); d.addColorStop(.25, rgba(col, .55)); d.addColorStop(.55, rgba(col, .17)); d.addColorStop(1, rgba(col, 0)); q.fillStyle = d; q.fillRect(0, 0, 128, 128); }
  const o = c.globalCompositeOperation, ga = c.globalAlpha; c.globalCompositeOperation = 'lighter'; c.globalAlpha = ga * min(1, a); c.drawImage(g, x - r, y - r, r * 2, r * 2); c.globalCompositeOperation = o; c.globalAlpha = ga;
}
/* a soft cloud of steam, smoke or dust, cached per colour */
const PF_ = {};
function puff(c, x, y, r, col, a) {
  if (a <= .004) return; let g = PF_[col]; if (!g) { g = PF_[col] = mkCanvas(64, 64); const q = g.getContext('2d'), d = q.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, rgba(col, .8)); d.addColorStop(.45, rgba(col, .5)); d.addColorStop(1, rgba(col, 0)); q.fillStyle = d; q.fillRect(0, 0, 64, 64); }
  const ga = c.globalAlpha; c.globalAlpha = ga * min(1, a); c.drawImage(g, x - r, y - r, r * 2, r * 2); c.globalAlpha = ga;
}
