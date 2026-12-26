/* ===== the picture machine: a small canvas-like pen (G2) that hands everything to WebGL as textured quads =====
   It knows the part of the canvas pen that the game uses while it runs: save, restore, move, scale, turn, alpha, 'lighter', paths,
   fill, stroke, dashes, clip, straight and round gradients in rectangles, ready-made pictures and letters.
   Nothing is painted: a path becomes triangles, a picture or a letter becomes one quad. One buffer and a handful of draw calls a frame.
   No shadows, patterns or filters: such things belong in a picture (spr).                                                         */
const NT_ = 12, QMAX = 16000;                  // textures in one draw call, quads in one frame
const _col = new Map();
/* any css colour -> [r, g, b, a], a 0..1 */
function colour(s) {
  if (typeof s !== 'string') return s;
  let c = _col.get(s); if (c) return c;
  if (s[0] === '#') { const h = s.length < 6 ? '#' + s[1] + s[1] + s[2] + s[2] + s[3] + s[3] : s; c = [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16), 1]; }
  else if (s[0] === 'r') { const i = s.indexOf('('), q = s.slice(i + 1, -1).split(','); c = [+q[0], +q[1], +q[2], q.length > 3 ? +q[3] : 1]; }
  else c = s === 'white' ? [255, 255, 255, 1] : s === 'transparent' ? [0, 0, 0, 0] : [0, 0, 0, 1];
  if (_col.size > 3000) _col.clear(); _col.set(s, c); return c;
}
/* packed with alpha already multiplied in. add: no cover, only light */
const pack = (r, g, b, a, add) => ((add ? 0 : a * 255 + .5 | 0) << 24 | (b * a + .5 | 0) << 16 | (g * a + .5 | 0) << 8 | (r * a + .5 | 0)) >>> 0;
class Grad { constructor(k, p) { this.k = k; this.p = p; this.s = []; } addColorStop(t, c) { this.s.push([t, colour(c)]); } at(t) { const L = this.s; if (t <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (t <= L[i][0]) { const a = L[i - 1], b = L[i], u = (t - a[0]) / (b[0] - a[0] || 1); return [0, 1, 2, 3].map(j => lerp(a[1][j], b[1][j], u)); } return L[L.length - 1][1]; } }

const VS = `#version 300 es
in vec2 p; in vec2 u; in vec4 k; in vec4 n; uniform vec2 z; out vec2 v; out vec4 c; flat out int s;
void main() { gl_Position = vec4(p.x * z.x - 1., 1. - p.y * z.y, 0., 1.); v = u; c = k; s = int(n.x + .5); }`;
/* soft: four looks instead of one when the picture is shown much smaller than it is, so that nothing flickers */
const FS = soft => { const L = i => `texture(t[${i}], ${soft ? 'q' : 'v'})`, tree = (a, b) => b - a === 1 ? `o = ${L(a)};` : `if (s < ${a + b >> 1}) { ${tree(a, a + b >> 1)} } else { ${tree(a + b >> 1, b)} }`; return `#version 300 es
precision mediump float; precision highp int; in highp vec2 v; in vec4 c; flat in int s; uniform mediump sampler2D t[${NT_}]; out vec4 r;
vec4 look(highp vec2 q) { vec4 o; ${tree(0, NT_)} return o; }
void main() { ${soft ? 'highp vec2 a = dFdx(v) * .25, b = dFdy(v) * .25; r = (look(v + a + b) + look(v + a - b) + look(v - a + b) + look(v - a - b)) * .25 * c;' : 'r = look(v) * c;'} }`; };

class G2 {
  constructor(canvas) {
    this.gl = 1; this.canvas = canvas; this.dry = !canvas; this.st = []; this.sp = 0; this.ab = new ArrayBuffer((QMAX + 8) * 80); this.F = new Float32Array(this.ab); this.U = new Uint32Array(this.ab); this.S = new Uint16Array(this.ab); this.B = new Uint8Array(this.ab);
    this.nq = 0; this.bat = []; this.cur = null; this.bid = 0; this.calls = this.quads = this.peakQ = 0; this.path = new Pth(); this.W = this.H = 1; this.bx = 0; this.echoing = 0; this.kept = new Map(); this.T = []; this.reset(); if (canvas) this.start();
  }
  reset() { this.a = this.d = 1; this.b = this.c = this.e = this.f = 0; this.ga = 1; this.add = 0; this.fs = '#000'; this.ss = '#000'; this.lineWidth = 1; this.lineCap = 'butt'; this.lineJoin = 'miter'; this.dash = null; this.lineDashOffset = 0; this.font = ''; this.textAlign = 'left'; this.textBaseline = 'alphabetic'; this.cl = null; this.sp = 0; }
  /* ---------- the card ---------- */
  start() {
    const g = this.g = this.canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: false }); if (!g) throw new Error('no webgl2'); this.lost = 0;
    const sh = (k, s) => { const q = g.createShader(k); g.shaderSource(q, s); g.compileShader(q); if (!g.getShaderParameter(q, g.COMPILE_STATUS) && !g.isContextLost()) throw new Error(g.getShaderInfoLog(q)); return q; };
    this.pr = [0, 1].map(soft => { const p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, VS)); g.attachShader(p, sh(g.FRAGMENT_SHADER, FS(soft))); ['p', 'u', 'k', 'n'].forEach((n, i) => g.bindAttribLocation(p, i, n)); g.linkProgram(p); g.useProgram(p); g.uniform1iv(g.getUniformLocation(p, 't'), Array.from({ length: NT_ }, (_, i) => i)); return { p, z: g.getUniformLocation(p, 'z') }; });
    this.vb = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, this.vb); g.bufferData(g.ARRAY_BUFFER, this.ab.byteLength, g.STREAM_DRAW); const ix = new Uint16Array(QMAX * 6); for (let i = 0, j = 0; i < QMAX; i++) { const v = i * 4; ix[j++] = v; ix[j++] = v + 1; ix[j++] = v + 2; ix[j++] = v; ix[j++] = v + 2; ix[j++] = v + 3; }
    this.ib = g.createBuffer(); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, this.ib); g.bufferData(g.ELEMENT_ARRAY_BUFFER, ix, g.STATIC_DRAW);
    g.vertexAttribPointer(0, 2, g.FLOAT, false, 20, 0); g.vertexAttribPointer(1, 2, g.UNSIGNED_SHORT, true, 20, 8); g.vertexAttribPointer(2, 4, g.UNSIGNED_BYTE, true, 20, 12); g.vertexAttribPointer(3, 4, g.UNSIGNED_BYTE, false, 20, 16); for (let i = 0; i < 4; i++) g.enableVertexAttribArray(i);
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.disable(g.DEPTH_TEST); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.pixelStorei(g.UNPACK_ALIGNMENT, 1);
    this.white = this.texture(4, 4, 0); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, 4, 4, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(64).fill(255));
    try { const e = g.getExtension('WEBGL_debug_renderer_info'); this.name = String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER)); } catch (_) { this.name = 'WebGL'; }
  }
  /* solid 1: no see-through anywhere, half the memory. mip 1: two smaller copies come with it (mips() makes them when all of it has been laid on), for what is seen from very far away */
  texture(w, h, solid, mip) { const g = this.g, t = { id: g.createTexture(), w, h, solid, b: -1, s: 0, mb: w * h * (solid ? 2 : 4) * (mip ? 1.32 : 1) / 1e6 }; g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, t.id); g.texStorage2D(g.TEXTURE_2D, mip ? 3 : 1, solid ? g.RGB565 : g.RGBA8, w, h); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, mip ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); return t; }
  upload(t, y, img) { const g = this.g; g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, t.id); t.solid ? g.texSubImage2D(g.TEXTURE_2D, 0, 0, y, g.RGB, g.UNSIGNED_SHORT_5_6_5, img) : g.texSubImage2D(g.TEXTURE_2D, 0, 0, y, g.RGBA, g.UNSIGNED_BYTE, img); }
  mips(t) { if (!t.id || this.lost) return; const g = this.g; g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, t.id); g.generateMipmap(g.TEXTURE_2D); }
  drop(t) { if (t.id && !this.lost) this.g.deleteTexture(t.id); t.id = null; }
  /* ---------- one frame ---------- */
  begin(w, h) { this.W = w; this.H = h; this.nq = 0; this.bat.length = 0; this.cur = null; this.bid++; this.reset(); }
  end(soft) {
    this.calls = this.bat.length; this.quads = this.nq; this.peakQ = max(this.peakQ, this.nq); if (this.dry || this.lost || !this.nq) return; const g = this.g, p = this.pr[soft ? 1 : 0]; g.viewport(0, 0, this.W, this.H); g.useProgram(p.p); g.uniform2f(p.z, 2 / this.W, 2 / this.H);
    g.bindBuffer(g.ARRAY_BUFFER, this.vb); g.bufferData(g.ARRAY_BUFFER, this.B, g.STREAM_DRAW, 0, this.nq * 80);
    for (let i = 0; i < this.bat.length; i++) { const b = this.bat[i], n = (i + 1 < this.bat.length ? this.bat[i + 1].at : this.nq) - b.at; for (let j = 0; j < b.t.length; j++) { g.activeTexture(g.TEXTURE0 + j); g.bindTexture(g.TEXTURE_2D, b.t[j].id); } for (let j = b.t.length; j < NT_; j++) if (!i) { g.activeTexture(g.TEXTURE0 + j); g.bindTexture(g.TEXTURE_2D, this.white.id); } g.drawElements(g.TRIANGLES, n * 6, g.UNSIGNED_SHORT, b.at * 12); }
  }
  /* a drawing that is the same as last time, or hardly changes: its quads are kept and only moved along. hz: how often it is really drawn again (0: only
     when its size changes). The key must say everything that decides how it looks. Not for things that are cut by somebody else's edge */
  echo(key, hz, f) {
    if (this.dry || this.b || this.c || this.cl || this.echoing || this.add) return f(); let r = this.kept.get(key); const e = this.e, y = this.f;
    if (!r || r.a !== this.a || r.d !== this.d || r.ga !== this.ga || r.v !== PIC.ver || hz && (T < r.at || T - r.at > 1 / hz - .004)) {
      const n0 = this.nq, st = this.sp; if (!r) { if (this.kept.size > 1500) this.kept.clear(); this.kept.set(key, r = { n: 0, room: 0, t: [] }); } r.a = this.a; r.d = this.d; r.ga = this.ga; r.v = PIC.ver; r.at = hz ? T : 0;
      this.save(); this.e = this.f = 0; this.echoing = 1; try { f(); } finally { this.echoing = 0; this.sp = st + 1; this.restore(); }
      const n = r.n = this.nq - n0; if (!n) { r.t.length = 0; return; } if (r.room < n) { r.room = n + 8; const b = new ArrayBuffer(r.room * 80); r.F = new Float32Array(b); r.U = new Uint32Array(b); } r.U.set(this.U.subarray(n0 * 20, this.nq * 20)); r.t.length = n; for (let i = 0; i < n; i++) r.t[i] = this.T[n0 + i];
      const F = this.F; for (let i = n0 * 20, z = this.nq * 20; i < z; i += 5) { F[i] += e; F[i + 1] += y; } return;
    }
    let n = r.n; if (this.nq + n > QMAX) return; const F = this.F, U = this.U, G = r.F, V_ = r.U; for (let j = 0, q = 0; q < n; q++) { const t = r.t[q]; if (!t.id) { j += 20; continue; } const s = this.slot(t); let i = this.nq++ * 20; for (let c = 0; c < 4; c++, i += 5, j += 5) { F[i] = G[j] + e; F[i + 1] = G[j + 1] + y; U[i + 2] = V_[j + 2]; U[i + 3] = V_[j + 3]; U[i + 4] = s; } }
  }
  /* something that never moves: its quads are kept in world points on o.q_ and only put where the camera says, until other pictures come. Nothing turned, no changing alpha */
  still(o, f) {
    if (this.dry || this.b || this.c || this.cl || this.echoing || this.ga !== 1) return f(); const { a, d, e, f: y } = this, F = this.F, U = this.U; let r = o.q_;
    if (!r || r.v !== PIC.ver) {
      r = o.q_ = { v: PIC.ver, t: [], q: [], odd: 0 }; const n0 = this.nq, st = this.sp; this.save(); this.setTransform(1, 0, 0, 1, 0, 0); this.echoing = 1; try { f(); } finally { this.echoing = 0; this.sp = st + 1; this.restore(); }
      for (let n = n0; n < this.nq; n++) { const i = n * 20; if (F[i + 1] !== F[i + 6] || F[i + 5] !== F[i + 10] || F[i] !== F[i + 15]) r.odd = 1; r.t.push(this.T[n]); r.q.push(F[i], F[i + 1], F[i + 10], F[i + 11], U[i + 2], U[i + 7], U[i + 12], U[i + 17], U[i + 3]); }
      for (let i = n0 * 20, z = this.nq * 20; i < z; i += 5) { F[i] = F[i] * a + e; F[i + 1] = F[i + 1] * d + y; } return;
    }
    if (r.odd) return f(); const t = r.t, q = r.q; for (let k = 0, j = 0; k < t.length; k++, j += 9) { const x0 = q[j] * a + e, y0 = q[j + 1] * d + y, x1 = q[j + 2] * a + e, y1 = q[j + 3] * d + y; if (max(x0, x1) <= 0 || max(y0, y1) <= 0 || min(x0, x1) >= this.W || min(y0, y1) >= this.H || !t[k].id || this.nq >= QMAX) continue;
      const s = this.slot(t[k]), i = this.nq++ * 20, c = q[j + 8]; F[i] = x0; F[i + 1] = y0; U[i + 2] = q[j + 4]; U[i + 3] = c; U[i + 4] = s; F[i + 5] = x1; F[i + 6] = y0; U[i + 7] = q[j + 5]; U[i + 8] = c; U[i + 9] = s; F[i + 10] = x1; F[i + 11] = y1; U[i + 12] = q[j + 6]; U[i + 13] = c; U[i + 14] = s; F[i + 15] = x0; F[i + 16] = y1; U[i + 17] = q[j + 7]; U[i + 18] = c; U[i + 19] = s; }
  }
  slot(t) { if (t.b === this.bid) return t.s; let b = this.cur; if (!b || b.t.length >= NT_) { b = this.cur = { at: this.nq, t: [] }; this.bat.push(b); this.bid++; } t.b = this.bid; t.s = b.t.length; b.t.push(t); return t.s; }
  /* one quad, corners in screen px, going round; u, v 0..65535; one packed colour */
  quad(t, x0, y0, x1, y1, x2, y2, x3, y3, u0, v0, u1, v1, k) {
    if (!t.id) return;                        // gone from the card, or not there again yet
    const L = min(x0, x1, x2, x3), R = max(x0, x1, x2, x3), T_ = min(y0, y1, y2, y3), D = max(y0, y1, y2, y3); if ((R <= 0 || D <= 0 || L >= this.W || T_ >= this.H) && !this.echoing) return; const c = this.cl;
    if (c) { if (R <= c.x0 || D <= c.y0 || L >= c.x1 || T_ >= c.y1) return; if (c.p || L < c.x0 || T_ < c.y0 || R > c.x1 || D > c.y1) return this.cutQuad(t, [x0, y0, u0, v0, x1, y1, u1, v0, x2, y2, u1, v1, x3, y3, u0, v1], k); }
    if (this.nq >= QMAX) return; const s = this.slot(t); this.put4(s, x0, y0, x1, y1, x2, y2, x3, y3, u0, v0, u1, v1, k);
  }
  put4(s_, x0, y0, x1, y1, x2, y2, x3, y3, u0, v0, u1, v1, k) {
    const n = this.nq++, i = n * 20, F = this.F, U = this.U; if (this.echoing) this.T[n] = this.cur.t[s_];
    F[i] = x0; F[i + 1] = y0; U[i + 2] = v0 << 16 | u0; U[i + 3] = k; U[i + 4] = s_; F[i + 5] = x1; F[i + 6] = y1; U[i + 7] = v0 << 16 | u1; U[i + 8] = k; U[i + 9] = s_; F[i + 10] = x2; F[i + 11] = y2; U[i + 12] = v1 << 16 | u1; U[i + 13] = k; U[i + 14] = s_; F[i + 15] = x3; F[i + 16] = y3; U[i + 17] = v1 << 16 | u0; U[i + 18] = k; U[i + 19] = s_;
  }
  /* a many-sided piece [x, y, u, v ...] with colour k, or a colour for each corner (K) */
  fan(t, P, k, K) {
    const n = P.length / 4; if (n < 3) return; const F = this.F, U = this.U; for (let j = 1; j < n - 1; j += 2) { if (this.nq >= QMAX) return; const s = this.slot(t); if (this.echoing) this.T[this.nq] = t; let i = this.nq++ * 20; for (const q of [0, j, j + 1, min(j + 2, n - 1)]) { const o = q * 4; F[i] = P[o]; F[i + 1] = P[o + 1]; U[i + 2] = (P[o + 3] | 0) << 16 | P[o + 2] | 0; U[i + 3] = K ? K[q] : k; U[i + 4] = s; i += 5; } }
  }
  cutQuad(t, P, k) { const c = this.cl; if (c.p) { let all = 1; for (let i = 0; i < c.p.length && all; i += 3) { const A = c.p[i], B = c.p[i + 1], C = c.p[i + 2]; let n = 0; for (let j = 0; j < P.length; j += 4) if (A * P[j] + B * P[j + 1] + C >= 0) n++; if (!n) return; if (n * 4 < P.length) all = 0; } if (all) return this.fan(t, P, k); } if (!c.p) P = cut(cut(cut(cut(P, 1, 0, -c.x0), -1, 0, c.x1), 0, 1, -c.y0), 0, -1, c.y1); else for (let i = 0; i < c.p.length && P.length; i += 3) P = cut(P, c.p[i], c.p[i + 1], c.p[i + 2]); if (P.length > 8) this.fan(t, P, k); }
  poly(P, k, K) {                              // plain colour, corners [x, y, 0, 0 ...] in screen px
    if (!K && P.length > 16 && dented(P)) { for (const q of ears(P)) this.poly(q, k); return; }
    const c = this.cl; if (c) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let i = 0; i < P.length; i += 4) { x0 = min(x0, P[i]); x1 = max(x1, P[i]); y0 = min(y0, P[i + 1]); y1 = max(y1, P[i + 1]); } if (x1 <= c.x0 || y1 <= c.y0 || x0 >= c.x1 || y0 >= c.y1) return; if (c.p || x0 < c.x0 || y0 < c.y0 || x1 > c.x1 || y1 > c.y1) { if (!K) return this.cutQuad(this.white, P, k); } }
    this.fan(this.white, P, k, K);
  }
  /* ---------- the pen ---------- */
  save() { const s = this.st[this.sp] || (this.st[this.sp] = {}); this.sp++; s.a = this.a; s.b = this.b; s.c = this.c; s.d = this.d; s.e = this.e; s.f = this.f; s.ga = this.ga; s.add = this.add; s.fs = this.fs; s.ss = this.ss; s.lw = this.lineWidth; s.lc = this.lineCap; s.lj = this.lineJoin; s.ds = this.dash; s.dq = this.lineDashOffset; s.ft = this.font; s.ta = this.textAlign; s.tb = this.textBaseline; s.cl = this.cl; }
  restore() { if (!this.sp) return; const s = this.st[--this.sp]; this.a = s.a; this.b = s.b; this.c = s.c; this.d = s.d; this.e = s.e; this.f = s.f; this.ga = s.ga; this.add = s.add; this.fs = s.fs; this.ss = s.ss; this.lineWidth = s.lw; this.lineCap = s.lc; this.lineJoin = s.lj; this.dash = s.ds; this.lineDashOffset = s.dq; this.font = s.ft; this.textAlign = s.ta; this.textBaseline = s.tb; this.cl = s.cl; }
  setTransform(a, b, c, d, e, f) { this.a = a; this.b = b; this.c = c; this.d = d; this.e = e; this.f = f; }
  transform(a, b, c, d, e, f) { const A = this.a, B = this.b, C = this.c, D = this.d; this.a = A * a + C * b; this.b = B * a + D * b; this.c = A * c + C * d; this.d = B * c + D * d; this.e += A * e + C * f; this.f += B * e + D * f; }
  translate(x, y) { this.e += this.a * x + this.c * y; this.f += this.b * x + this.d * y; }
  scale(x, y) { this.a *= x; this.b *= x; this.c *= y; this.d *= y; }
  rotate(r) { const s = sin(r), k = cos(r); this.transform(k, s, -s, k, 0, 0); }
  get globalAlpha() { return this.ga; } set globalAlpha(v) { if (v >= 0 && v <= 1) this.ga = v; }
  get globalCompositeOperation() { return this.add ? 'lighter' : 'source-over'; } set globalCompositeOperation(v) { this.add = v === 'lighter' ? 1 : 0; if (v !== 'lighter' && v !== 'source-over') missed('mode ' + v); }
  get fillStyle() { return this.fs; } set fillStyle(v) { this.fs = v; } get strokeStyle() { return this.ss; } set strokeStyle(v) { this.ss = v; }
  set shadowColor(v) { missed('shadow'); } set filter(v) { missed('filter'); } setLineDash(d) { this.dash = d.length ? d : null; }
  createLinearGradient(...p) { return new Grad(0, p); } createRadialGradient(...p) { return new Grad(1, p); } createPattern() { missed('pattern'); return '#888888'; }
  paint(s, w = 1) { if (s.k !== undefined) s = s.at(.5); else if (typeof s === 'string') s = colour(s); return pack(s[0], s[1], s[2], min(1, s[3] * this.ga * w), this.add); }
  zoom() { return sqrt(abs(this.a * this.d - this.b * this.c)) || .001; }
  /* paths */
  beginPath() { const p = this.path; p.wait = null; if (p._L.length) p._L = []; p.q = p.one = null; p.n = 0; } closePath() { this.path.closePath(); }
  moveTo(x, y) { this.path.moveTo(x, y); } lineTo(x, y) { this.path.lineTo(x, y); } quadraticCurveTo(a, b, x, y) { this.path.quadraticCurveTo(a, b, x, y); } bezierCurveTo(a, b, c, d, x, y) { this.path.bezierCurveTo(a, b, c, d, x, y); }
  arc(...o) { this.path.arc(...o); } ellipse(...o) { this.path.ellipse(...o); } rect(...o) { this.path.rect(...o); } roundRect(...o) { this.path.roundRect(...o); }
  row(q, x0 = 0, y0 = 0) { const o = new Array(q.length * 2), { a, b, c, d, e, f } = this; for (let i = 0, j = 0; i < q.length; i += 2, j += 4) { o[j] = a * q[i] + c * q[i + 1] + e; o[j + 1] = b * q[i] + d * q[i + 1] + f; o[j + 2] = o[j + 3] = 30000; } return o; }
  fill(p) {
    if (this.dry) return; p = p instanceof Pth ? p : this.path; const o = p.one, k = this.paint(this.fs); if (!(k >>> 24) && !this.add) return;
    if (o) { if (!o[0]) return this.disc(o[1], o[2], o[3], o[4], o[5], k); if (!o[5]) return this.fillRect(o[1], o[2], o[3], o[4]); return this.plate(o[1], o[2], o[3], o[4], o[5], k); }
    const thin = (k >>> 24) > 140 || this.add; for (const q of p.L) { if (q.length < 6) continue; this.poly(this.row(q), k); if (thin) this.line(q, 1 / this.zoom(), k, 1); }
  }
  /* an ellipse is one quad with a round picture */
  disc(x, y, rx, ry, rot, k, s = roundP(max(rx, ry) * this.zoom())) { if (!s) return; const { a, b, c, d } = this, C = cos(rot) * rx * s.m, S_ = sin(rot) * rx * s.m, C2 = cos(rot) * ry * s.m, S2 = sin(rot) * ry * s.m, X = a * x + c * y + this.e, Y = b * x + d * y + this.f, ux = a * C + c * S_, uy = b * C + d * S_, vx = -a * S2 + c * C2, vy = -b * S2 + d * C2; this.quad(s.t, X - ux - vx, Y - uy - vy, X + ux - vx, Y + uy - vy, X + ux + vx, Y + uy + vy, X - ux + vx, Y - uy + vy, s.u0, s.v0, s.u1, s.v1, k); }
  /* a round rectangle: four corners of the round picture and what is between them */
  plate(x, y, w, h, r, k) {
    const s = roundP(r * this.zoom()); if (!s) return; const X = [x, x + r, x + w - r, x + w], Y = [y, y + r, y + h - r, y + h], m = (1 - 1 / s.m) / 2, u0 = s.u0 + (s.u1 - s.u0) * m, u1 = s.u1 - (s.u1 - s.u0) * m, v0 = s.v0 + (s.v1 - s.v0) * m, v1 = s.v1 - (s.v1 - s.v0) * m, um = (u0 + u1) / 2, vm = (v0 + v1) / 2, UU = [u0, um, um, u1], VV = [v0, vm, vm, v1], { a, b, c, d, e, f } = this;
    const q = (i, j, i1, j1) => { const L = X[i], R = X[i1], T_ = Y[j], D = Y[j1]; if (R - L < .01 || D - T_ < .01) return; this.quad(s.t, a * L + c * T_ + e, b * L + d * T_ + f, a * R + c * T_ + e, b * R + d * T_ + f, a * R + c * D + e, b * R + d * D + f, a * L + c * D + e, b * L + d * D + f, UU[i], VV[j], UU[i1], VV[j1], k); };
    q(0, 0, 1, 1); q(1, 0, 2, 1); q(2, 0, 3, 1); q(0, 1, 3, 2); q(0, 2, 1, 3); q(1, 2, 2, 3); q(2, 2, 3, 3);
  }
  fillRect(x, y, w, h) {
    if (this.dry) return; const g = this.fs, { a, b, c, d, e, f } = this; if (g.k !== undefined) return this.gradRect(g, x, y, w, h); const k = this.paint(g), x1 = x + w, y1 = y + h; this.quad(this.white, a * x + c * y + e, b * x + d * y + f, a * x1 + c * y + e, b * x1 + d * y + f, a * x1 + c * y1 + e, b * x1 + d * y1 + f, a * x + c * y1 + e, b * x + d * y1 + f, 30000, 30000, 30000, 30000, k);
  }
  strokeRect(x, y, w, h) { const p = new Pth(); p.rect(x, y, w, h); this.stroke(p); }
  gradRect(g, x, y, w, h) {
    const K = s => pack(s[0], s[1], s[2], min(1, s[3] * this.ga), this.add), [x0, y0, r0, x1, y1, r1] = g.p; if (!g.k) { const vert = abs(g.p[3] - g.p[1]) >= abs(g.p[2] - g.p[0]), A = vert ? g.p[1] : g.p[0], B = vert ? g.p[3] : g.p[2], lo = vert ? y : x, hi = vert ? y + h : x + w, T_ = [lo, ...g.s.map(s => lerp(A, B, s[0])).sort((p, q) => p - q).filter(v => v > lo && v < hi), hi]; for (let i = 0; i < T_.length - 1; i++) { const p = T_[i], q = T_[i + 1], cp = K(g.at((p - A) / (B - A))), cq = K(g.at((q - A) / (B - A))); vert ? this.poly(this.row([x, p, x + w, p, x + w, q, x, q]), 0, [cp, cp, cq, cq]) : this.poly(this.row([p, y, q, y, q, y + h, p, y + h]), 0, [cp, cq, cq, cp]); } return; }
    /* round: rings, cut to the rectangle */
    const old = this.cl; this.box(x, y, w, h); const far = hypot(max(abs(x - x1), abs(x + w - x1)), max(abs(y - y1), abs(y + h - y1))) + 1, R = [0, ...g.s.map(s => lerp(r0, r1, s[0]))], C = [K(g.s[0][1]), ...g.s.map(s => K(s[1]))]; if (far > r1 && (C[C.length - 1] >>> 0)) { R.push(far); C.push(C[C.length - 1]); } const m = 28;
    for (let j = 0; j < R.length - 1; j++) { if (R[j + 1] - R[j] < .01 || !C[j] && !C[j + 1]) continue; for (let i = 0; i < m; i++) { const p = i / m * TAU, q = (i + 1) / m * TAU; this.ringCut(this.row([x1 + cos(p) * R[j], y1 + sin(p) * R[j], x1 + cos(q) * R[j], y1 + sin(q) * R[j], x1 + cos(q) * R[j + 1], y1 + sin(q) * R[j + 1], x1 + cos(p) * R[j + 1], y1 + sin(p) * R[j + 1]]), C[j], C[j + 1]); } } this.cl = old;
  }
  /* a piece of a ring, inner colour p, outer colour q. When it must be cut the colour is carried along as if it were a picture spot */
  ringCut(P, p, q) { P[2] = P[6] = 0; P[10] = P[14] = 60000; const c = this.cl; let O = P; if (c) { if (!c.p) O = cut(cut(cut(cut(P, 1, 0, -c.x0), -1, 0, c.x1), 0, 1, -c.y0), 0, -1, c.y1); else for (let i = 0; i < c.p.length && O.length; i += 3) O = cut(O, c.p[i], c.p[i + 1], c.p[i + 2]); } if (O.length < 12) return; const K = []; for (let i = 0; i < O.length; i += 4) { const t = O[i + 2] / 60000; let k = 0; for (const s of [0, 8, 16, 24]) k |= (lerp(p >>> s & 255, q >>> s & 255, t) + .5 | 0) << s; K.push(k >>> 0); O[i + 2] = O[i + 3] = 30000; } this.fan(this.white, O, 0, K); }
  /* lines: one quad for each piece, joined at the corners, with soft edges from a ready-made strip */
  stroke(p) { if (this.dry) return; p = p instanceof Pth ? p : this.path; let w = this.lineWidth, f = 1; const z = this.zoom(); if (w * z < 1) { f = w * z; w = 1 / z; } const k = this.paint(this.ss, f), o = p.one; if (o && !o[0] && !this.dash && max(o[3], o[4]) * z < 16 && abs(o[3] - o[4]) < .3 * o[3]) { const R_ = o[3] + w / 2, t = (o[3] - w / 2) / R_; let i = 0; while (i < 5 && RINGS[i + 1] <= t + .06) i++; const s = PIC.kit('_ring' + i); if (s) { s.m = 26 / 24; this.disc(o[1], o[2], R_, o[4] + w / 2, o[5], k, s); return; } } if (o && !o[0] && !this.dash && !o[5] && !this.b && !this.c) return this.hoop(o, w, k); for (const q of p.L) this.dash ? this.dashed(q, w, k) : this.line(q, w, k, q.closed); }
  /* a whole oval line: worked out straight from the angle */
  hoop(o, w, k) {
    const z = this.zoom(), s = lineP(w * z); if (!s) return; const X = this.a * o[1] + this.e, Y = this.d * o[2] + this.f, sx_ = this.a, sy_ = this.d, h = w / 2 * (s.lw + 2) / s.lw, rx = o[3], ry = o[4], mx = abs(rx * sx_) + w * z + 2, my = abs(ry * sy_) + w * z + 2; if (!this.echoing && (X + mx < 0 || Y + my < 0 || X - mx > this.W || Y - my > this.H)) return;
    const um = (s.u0 + s.u1) / 2 | 0, n = max(8, segs(max(rx, ry) * z * 1.6) * 2), st = TAU / n, C = cos(st), S_ = sin(st); let u = 1, v = 0, ax = 0, ay = 0, bx = 0, by = 0; for (let i = 0; i <= n; i++) { let nx = u * ry, ny = v * rx; const l = h / (sqrt(nx * nx + ny * ny) || 1); nx *= l; ny *= l; const x = u * rx, y = v * ry, cx = X + (x + nx) * sx_, cy = Y + (y + ny) * sy_, dx = X + (x - nx) * sx_, dy = Y + (y - ny) * sy_; if (i) this.quad(s.t, ax, ay, cx, cy, dx, dy, bx, by, um, s.v0, um, s.v1, k); ax = cx; ay = cy; bx = dx; by = dy; const t = u * C - v * S_; v = u * S_ + v * C; u = t; }
  }
  dashed(q, w, k) {
    if (q.length === 4 && !q.closed && this.lineCap === 'butt') { /* a straight one: every dash is one quad, and only those on the screen */
      const D = this.dash, all = D.reduce((a, b) => a + b, 0) * (D.length % 2 ? 2 : 1), L = hypot(q[2] - q[0], q[3] - q[1]); if (L < .01) return; const { a, b, c, d, e, f } = this, z = this.zoom(), ux = (q[2] - q[0]) / L, uy = (q[3] - q[1]) / L, s = lineP(w * z); if (!s) return; const h = w / 2 * (s.lw + 2) / s.lw, nx = -uy * h, ny = ux * h, um = (s.u0 + s.u1) / 2 | 0;
      let i = 0, x = -(((this.lineDashOffset % all) + all) % all); while (x < L) { const l = D[i % D.length], p = max(0, x), r = min(L, x + l); if (i % 2 === 0 && r > p) { const X = q[0] + ux * p, Y = q[1] + uy * p, X1 = q[0] + ux * r, Y1 = q[1] + uy * r, px = X + nx, py = Y + ny, qx = X1 + nx, qy = Y1 + ny, rx = X1 - nx, ry = Y1 - ny, tx = X - nx, ty = Y - ny; this.quad(s.t, a * px + c * py + e, b * px + d * py + f, a * qx + c * qy + e, b * qx + d * qy + f, a * rx + c * ry + e, b * rx + d * ry + f, a * tx + c * ty + e, b * tx + d * ty + f, um, s.v0, um, s.v1, k); } x += l; i++; } return; }
    const D = this.dash, n = q.length / 2 + (q.closed ? 1 : 0), all = D.reduce((a, b) => a + b, 0) * (D.length % 2 ? 2 : 1); let o = ((this.lineDashOffset % all) + all) % all, i = 0; while (o >= D[i % D.length]) { o -= D[i % D.length]; i++; } let left = D[i % D.length] - o, on = i % 2 === 0, x = q[0], y = q[1], cur = [x, y]; for (let j = 1; j < n; j++) { const X = q[j * 2 % q.length], Y = q[(j * 2 + 1) % q.length]; let l = hypot(X - x, Y - y); while (l > left) { const u = left / l; x += (X - x) * u; y += (Y - y) * u; l -= left; if (on) { cur.push(x, y); this.line(cur, w, k, 0); } on = !on; i++; left = D[i % D.length]; cur = [x, y]; } left -= l; x = X; y = Y; cur.push(x, y); } if (on && cur.length > 2) this.line(cur, w, k, 0); }
  line(q, w, k, closed) {
    if (q.length === 4) { /* one straight piece: one quad */
      const { a, b, c, d, e, f } = this, z = this.zoom(); let dx = q[2] - q[0], dy = q[3] - q[1]; const L = hypot(dx, dy); if (L > 1e-3) { dx /= L; dy /= L; const s = lineP(w * z); if (!s) return; const round = this.lineCap !== 'butt', o = round ? w * .4 : 0, h = w / 2 * (s.lw + 2) / s.lw, nx = -dy * h, ny = dx * h, x0 = q[0] - dx * o, y0 = q[1] - dy * o, x1 = q[2] + dx * o, y1 = q[3] + dy * o, X = a * x0 + c * y0 + e, Y = b * x0 + d * y0 + f, X1 = a * x1 + c * y1 + e, Y1 = b * x1 + d * y1 + f, ux = a * nx + c * ny, uy = b * nx + d * ny, um = (s.u0 + s.u1) / 2 | 0; this.quad(s.t, X + ux, Y + uy, X1 + ux, Y1 + uy, X1 - ux, Y1 - uy, X - ux, Y - uy, um, s.v0, um, s.v1, k); if (this.lineCap === 'round' && w * z > 7) { this.disc(q[0], q[1], w / 2, w / 2, 0, k); this.disc(q[2], q[3], w / 2, w / 2, 0, k); } return; } }
    const z = this.zoom(); if (!this.echoing) { /* nothing of it on the screen: done */ let l = 1e9, r = -1e9, t = 1e9, d = -1e9; const A = this.a, B = this.b, C = this.c, D = this.d; for (let i = 0; i < q.length; i += 2) { const x = A * q[i] + C * q[i + 1], y = B * q[i] + D * q[i + 1]; if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > d) d = y; } const m = w * z * 1.3 + 2; if (r + this.e < -m || l + this.e > this.W + m || d + this.f < -m || t + this.f > this.H + m) return; }
    const s = lineP(w * z); if (!s) return; const W0 = s.lw, h = w / 2 * (W0 + 2) / W0, P = []; for (let i = 0; i < q.length; i += 2) { const m = P.length; if (m && abs(P[m - 2] - q[i]) + abs(P[m - 1] - q[i + 1]) < 1e-3) continue; P.push(q[i], q[i + 1]); } let n = P.length / 2; if (closed && n > 2 && abs(P[0] - P[n * 2 - 2]) + abs(P[1] - P[n * 2 - 1]) < 1e-3) { n--; P.length = n * 2; }
    const { a, b, c, d, e, f } = this, round = this.lineCap === 'round' || this.lineCap === 'square'; if (n < 2) { if (n && round) this.disc(P[0], P[1], w / 2, w / 2, 0, k); return; } closed = closed && n > 2; const m = closed ? n : n - 1, um = (s.u0 + s.u1) / 2 | 0; let lx = 0, ly = 0, rx = 0, ry = 0;
    const side = i => { let x = P[i * 2], y = P[i * 2 + 1], ux, uy, vx, vy, p = i ? i - 1 : closed ? n - 1 : -1, q = i < n - 1 ? i + 1 : closed ? 0 : -1; if (p >= 0) { ux = x - P[p * 2]; uy = y - P[p * 2 + 1]; const l = hypot(ux, uy) || 1; ux /= l; uy /= l; } if (q >= 0) { vx = P[q * 2] - x; vy = P[q * 2 + 1] - y; const l = hypot(vx, vy) || 1; vx /= l; vy /= l; } if (p < 0) { ux = vx; uy = vy; if (round) { x -= vx * w * .4; y -= vy * w * .4; } } if (q < 0) { vx = ux; vy = uy; if (round) { x += ux * w * .4; y += uy * w * .4; } } let nx = -(uy + vy), ny = ux + vx, l = hypot(nx, ny); if (l < .3) { nx = -vy; ny = vx; l = 1; } nx /= l; ny /= l; const g = h / max(.45, abs(nx * -vy + ny * vx)); lx = x + nx * g; ly = y + ny * g; rx = x - nx * g; ry = y - ny * g; };
    side(0); for (let i = 0; i < m; i++) { const a0 = lx, a1 = ly, b0 = rx, b1 = ry; side((i + 1) % n); this.quad(s.t, a * a0 + c * a1 + e, b * a0 + d * a1 + f, a * lx + c * ly + e, b * lx + d * ly + f, a * rx + c * ry + e, b * rx + d * ry + f, a * b0 + c * b1 + e, b * b0 + d * b1 + f, um, s.v0, um, s.v1, k); }
    if (this.lineCap === 'round' && w * z > 7 && !closed) { this.disc(P[0], P[1], w / 2, w / 2, 0, k); this.disc(P[n * 2 - 2], P[n * 2 - 1], w / 2, w / 2, 0, k); }
  }
  /* only inside: a rectangle, or any shape without dents */
  box(x, y, w, h) { const { a, b, c, d, e, f } = this; if (abs(b) + abs(c) > 1e-6) { const p = new Pth(); p.rect(x, y, w, h); return this.clip(p, 1); } const X0 = a * x + e, X1 = a * (x + w) + e, Y0 = d * y + f, Y1 = d * (y + h) + f, o = this.cl; this.cl = { x0: max(min(X0, X1), o ? o.x0 : -1e9), x1: min(max(X0, X1), o ? o.x1 : 1e9), y0: max(min(Y0, Y1), o ? o.y0 : -1e9), y1: min(max(Y0, Y1), o ? o.y1 : 1e9), p: null }; if (o && o.p) this.cl.p = [...o.p, 1, 0, -this.cl.x0, -1, 0, this.cl.x1, 0, 1, -this.cl.y0, 0, -1, this.cl.y1]; }
  clip(p, force) {
    p = p instanceof Pth ? p : this.path; if (this.dry || !p.L.length) return; if (p.one && p.one[0] && !force) return this.box(p.one[1], p.one[2], p.one[3], p.one[4]); const q = this.row(p.L[0]), n = q.length / 4, o = this.cl; let A = 0, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let i = 0; i < n; i++) { const j = (i + 1) % n; A += q[i * 4] * q[j * 4 + 1] - q[j * 4] * q[i * 4 + 1]; x0 = min(x0, q[i * 4]); x1 = max(x1, q[i * 4]); y0 = min(y0, q[i * 4 + 1]); y1 = max(y1, q[i * 4 + 1]); }
    const s = A > 0 ? 1 : -1, E = []; for (let i = 0; i < n; i++) { const j = (i + 1) % n, ex = q[j * 4] - q[i * 4], ey = q[j * 4 + 1] - q[i * 4 + 1]; if (abs(ex) + abs(ey) < 1e-3) continue; const nx = -ey * s, ny = ex * s; E.push(nx, ny, -(nx * q[i * 4] + ny * q[i * 4 + 1])); }
    if (o) { E.push(1, 0, -o.x0, -1, 0, o.x1, 0, 1, -o.y0, 0, -1, o.y1); x0 = max(x0, o.x0); y0 = max(y0, o.y0); x1 = min(x1, o.x1); y1 = min(y1, o.y1); if (o.p) E.push(...o.p); } this.cl = { x0, y0, x1, y1, p: E };
  }
  /* ---------- ready-made pictures ---------- */
  /* s: from PIC. Its spot 0,0 goes to x, y */
  pic(s, x = 0, y = 0, fr = 0, k) {
    if (!s || this.dry) return; if (k === undefined) k = this.tint(); const S_ = s.s; for (let i = 0; i < S_.length; i++) this.one(S_[i], x, y, k); if (s.r) for (let i = 0; i < s.r.length; i++) this.one(s.r[i][fr % s.r[i].length], x, y, k);
  }
  tint(a = 1) { const g = min(1, this.ga * a) * 255 + .5 | 0; return ((this.add ? 0 : g) << 24 | g << 16 | g << 8 | g) >>> 0; }
  one(q, x, y, k) {
    const { a, b, c, d } = this, e = this.e + a * x + c * y, f = this.f + b * x + d * y; if (b === 0 && c === 0) { const L = a * q.x + e, R = a * q.x1 + e, U = d * q.y + f, D = d * q.y1 + f; if (!this.cl && a > 0 && d > 0) { const t = q.t; if (!t.id || (R <= 0 || D <= 0 || L >= this.W || U >= this.H) && !this.echoing || this.nq >= QMAX) return; this.put4(this.slot(t), L, U, R, U, R, D, L, D, q.u0, q.v0, q.u1, q.v1, k); return; } this.quad(q.t, L, U, R, U, R, D, L, D, q.u0, q.v0, q.u1, q.v1, k); return; }
    this.quad(q.t, a * q.x + c * q.y + e, b * q.x + d * q.y + f, a * q.x1 + c * q.y + e, b * q.x1 + d * q.y + f, a * q.x1 + c * q.y1 + e, b * q.x1 + d * q.y1 + f, a * q.x + c * q.y1 + e, b * q.x + d * q.y1 + f, q.u0, q.v0, q.u1, q.v1, k);
  }
  /* a white soft picture in any colour, stretched over x +- rx, y +- ry */
  blot(s, x, y, rx, ry, col, al, add) { if (!s || this.dry) return; const q = s.s[0], C = colour(col), { a, b, c, d, e, f } = this, k = pack(C[0], C[1], C[2], min(1, al * this.ga), add || this.add), X = a * x + c * y + e, Y = b * x + d * y + f, ux = a * rx, uy = b * rx, vx = c * ry, vy = d * ry; this.quad(q.t, X - ux - vx, Y - uy - vy, X + ux - vx, Y + uy - vy, X + ux + vx, Y + uy + vy, X - ux + vx, Y - uy + vy, q.u0, q.v0, q.u1, q.v1, k); }
  /* the way a canvas does it: img is the cv of a sprite. (img, x, y), (img, x, y, w, h) or with a cut-out of it first */
  drawImage(h, ...o) {
    if (this.dry || !h || !h.p) return; const n = o.length, W = h.width, H = h.height, [sx, sy, sw, sh] = n > 4 ? o : [0, 0, W, H], [dx, dy, dw, dh] = n > 4 ? o.slice(4) : n > 2 ? o : [o[0], o[1], W, H], B = h.box, kx = W / (B[2] - B[0]), ky = H / (B[3] - B[1]), k = this.tint(), fx = dw / sw, fy = dh / sh;
    for (const q of h.p.s) { const x0 = (q.x - B[0]) * kx, x1 = (q.x1 - B[0]) * kx, y0 = (q.y - B[1]) * ky, y1 = (q.y1 - B[1]) * ky, a = max(x0, sx), b = min(x1, sx + sw), c = max(y0, sy), d = min(y1, sy + sh); if (b <= a || d <= c) continue; const U = v => lerp(q.u0, q.u1, (v - x0) / (x1 - x0)) + .5 | 0, V_ = v => lerp(q.v0, q.v1, (v - y0) / (y1 - y0)) + .5 | 0; this.one({ t: q.t, x: dx + (a - sx) * fx, x1: dx + (b - sx) * fx, y: dy + (c - sy) * fy, y1: dy + (d - sy) * fy, u0: U(a), u1: U(b), v0: V_(c), v1: V_(d) }, 0, 0, k); }
  }
  /* ---------- letters ---------- */
  face() { const o_ = FACES.get(this.font); if (o_) return o_; const m = /([\d.]+)px\s*"?(\w+)/.exec(this.font) || [0, 14, 'Atkinson'], k = m[2] === 'Fraunces' ? 'F' : 'A'; const o = { k, z: +m[1], w: new Map() }; FACES.set(this.font, o); return o; }
  measureText(t) { const f = this.face(), A = PIC.adv[f.k]; let w = f.w.get(t); if (w === undefined) { w = 0; if (A) for (const c of t) w += A[c] ?? .5; else return { width: t.length * .55 * f.z }; if (f.w.size > 400) f.w.clear(); f.w.set(t, w); } return { width: w * f.z }; }
  fillText(t, x, y) { this.write(t, x, y, '', this.fs); } strokeText(t, x, y) { this.write(t, x, y, 'o', this.ss); }
  write(t, x, y, o, col) {
    if (this.dry) return; const f = this.face(), A = PIC.adv[f.k]; if (!A) return; if (this.textAlign === 'center') x -= this.measureText(t).width / 2; else if (this.textAlign === 'right') x -= this.measureText(t).width; if (this.textBaseline === 'middle') y += f.z * (f.k === 'F' ? .29 : .29); const k = this.paint(col), z = f.z / 100, { a, b, c, d, e, f: F } = this; this.a *= z; this.b *= z; this.c *= z; this.d *= z;
    for (const h of t) { if (h !== ' ') { const g = PIC.get('_' + f.k + o + h); this.e = a * x + c * y + e; this.f = b * x + d * y + F; if (g) this.pic(g, 0, 0, 0, k); else missed('letter ' + h); } x += (A[h] ?? .5) * f.z; } this.a = a; this.b = b; this.c = c; this.d = d; this.e = e; this.f = F;
  }
}
/* a shape that is not convex is cut into triangles first */
const turn = (P, a, b, c) => (P[b] - P[a]) * (P[c + 1] - P[a + 1]) - (P[b + 1] - P[a + 1]) * (P[c] - P[a]);
function dented(P) { const n = P.length; let a = 0, b = 0; for (let i = 0; i < n; i += 4) { const v = turn(P, i, (i + 4) % n, (i + 8) % n); if (v > .5) a = 1; else if (v < -.5) b = 1; } return a && b; }
function ears(P) {
  const I = [], out = []; let s = 0; for (let i = 0; i < P.length; i += 4) { I.push(i); const j = (i + 4) % P.length; s += P[i] * P[j + 1] - P[j] * P[i + 1]; } s = s < 0 ? -1 : 1; const at = i => [P[i], P[i + 1], P[i + 2], P[i + 3]];
  for (let miss = 0, k = 0; I.length > 3 && miss <= I.length;) { const n = I.length; k %= n; const a = I[(k + n - 1) % n], b = I[k], c = I[(k + 1) % n]; let ok = turn(P, a, b, c) * s >= 0; for (let j = 0; ok && j < n; j++) { const q = I[j]; if (q !== a && q !== b && q !== c && turn(P, a, b, q) * s > 0 && turn(P, b, c, q) * s > 0 && turn(P, c, a, q) * s > 0) ok = false; } if (ok) { out.push([...at(a), ...at(b), ...at(c)]); I.splice(k, 1); miss = 0; } else { k++; miss++; } }
  if (I.length > 2) out.push(I.flatMap(at)); return out;
}
/* rings for thin round strokes: how wide the hole is */
const RINGS = [.3, .45, .6, .72, .82, .9];
/* the round picture that fits best: radius in px */
const ROUND = [4, 10, 24, 60], KITS = { v: -1, r: [], l: [] }, kits = () => { KITS.v = PIC.ver; ROUND.forEach((n, i) => { const s = KITS.r[i] = PIC.kit('_disc' + n); if (s) s.m = (n + 2) / n; }); LINEW.forEach((n, i) => { KITS.l[i] = PIC.kit('_line' + n); }); },
  roundP = r => { if (KITS.v !== PIC.ver) kits(); return KITS.r[r * .8 <= 4 ? 0 : r * .8 <= 10 ? 1 : r * .8 <= 24 ? 2 : 3]; }, lineP = w => { if (KITS.v !== PIC.ver) kits(); let i = 0; while (i < LINEW.length - 1 && LINEW[i] < w - .3) i++; return KITS.l[i]; };
const FACES = new Map(), LINEW = [1, 1.5, 2, 3, 4, 6, 8, 12, 18, 30];
/* keep the part of [x, y, u, v ...] where nx * x + ny * y + o >= 0 */
function cut(P, nx, ny, o) { const n = P.length, R = []; if (!n) return R; let i = n - 4, dp = nx * P[i] + ny * P[i + 1] + o; for (let j = 0; j < n; j += 4) { const dj = nx * P[j] + ny * P[j + 1] + o; if (dj >= 0 !== dp >= 0) { const t = dp / (dp - dj); R.push(P[i] + (P[j] - P[i]) * t, P[i + 1] + (P[j + 1] - P[i + 1]) * t, P[i + 2] + (P[j + 2] - P[i + 2]) * t, P[i + 3] + (P[j + 3] - P[i + 3]) * t); } if (dj >= 0) R.push(P[j], P[j + 1], P[j + 2], P[j + 3]); i = j; dp = dj; } return R; }

/* the same pen for a phone without WebGL: a real canvas that also understands our pictures, paths and letters */
function plainPen(c) {
  const R = CanvasRenderingContext2D.prototype, P = p => p instanceof Pth ? p.real() : p; c.plain = 1; c.begin = (w, h) => { c.setTransform(1, 0, 0, 1, 0, 0); }; c.end = () => { }; c.calls = c.quads = 0; c.name = 'Canvas'; c.lost = 0; c.echo = c.still = (k, hz, f) => (f || hz)();
  c.fill = (p, r) => p ? R.fill.call(c, P(p), r || 'nonzero') : R.fill.call(c); c.stroke = p => p ? R.stroke.call(c, P(p)) : R.stroke.call(c); c.clip = p => p ? R.clip.call(c, P(p)) : R.clip.call(c);
  c.box = (x, y, w, h) => { const p = new Path2D(); p.rect(x, y, w, h); R.clip.call(c, p); };
  c.pic = (s, x = 0, y = 0, fr = 0) => { if (s) { for (const q of s.s) c.one(q, x, y); if (s.r) for (const r of s.r) c.one(r[fr % r.length], x, y); } };
  c.one = (q, x, y) => { const t = q.t; if (t && t.cv) R.drawImage.call(c, t.cv, q.sx, q.sy, q.sw, q.sh, x + q.x, y + q.y, q.x1 - q.x, q.y1 - q.y); };
  c.drawImage = (h, ...o) => { if (!h.p) return R.drawImage.call(c, h, ...o); const W = h.width, H = h.height, n = o.length, [sx, sy, sw, sh] = n > 4 ? o : [0, 0, W, H], [dx, dy, dw, dh] = n > 4 ? o.slice(4) : n > 2 ? o : [o[0], o[1], W, H], B = h.box; c.save(); c.box(dx, dy, dw, dh); c.translate(dx, dy); c.scale(dw / sw, dh / sh); c.translate(-sx, -sy); c.scale(W / (B[2] - B[0]), H / (B[3] - B[1])); c.pic(h.p, -B[0], -B[1]); c.restore(); };
  return c;
}
