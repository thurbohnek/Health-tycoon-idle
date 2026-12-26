/* ===== the ready-made pictures: where they are, and getting them onto the graphics card a little at a time =====
   build.mjs (with bake-page.js) paints everything beforehand and puts it into the page: <script id="px"> says where each picture lies, and
   <script id="p-<pack>-<page>-<strip>"> hold the strips (WebP, 2048 x 256 at most). A pack belongs to one stage, two stages or all.
   PIC.go([n], [n + 1])   wanted now: the packs of stage n and, when there is peace, those of n + 1. Everything else is let go
   PIC.pump()     once a frame: at most one strip goes to the card, never while a finger is moving
   PIC.has(n)     true when stage n can be shown
   (S = picture points for each world px, P.pics = 7 numbers a piece: page, x, y, w, h and where its corner lies)
   PIC.spr / anim / big / ground     what the drawing code asks for by name. PIC.get(key) the raw entry: { b: box, s: [still pieces], r: [[frames]], n, L }
   While baking (PIC.rec) the same calls only write down what is needed, and how it is painted.

   From the health centre on (stage 8 and up) the place is too large to lie on the card all at once:
   - Its pictures are in files beside the page: pics-8.js ... Each holds all that its stage needs and index.html does not have. PIC.file(n) fetches it, PIC.fileOk(n) says it is there
   - Every PIC.big() picture is cut into squares of 16 x 16 m. A square has a small copy that is always there (pack 'far<n>') and a sharp one (pack 'area<n>_<x>_<y>')
     that comes and goes with the camera: PIC.near(). big() shows the sharp one when it is there and lets it fade in over the small one
   - What belongs to one station only (its equipment, people sitting in it) is a pack of its own as well ('equip<n>-teeth', 'people<n>-teeth'), and has small copies too
   - PIC.far = 1: seen from far away. Then only the small copies are used, and people are one little picture each (tiny() in 47-parts.js)
   STAGES[n].ground = [x0, y0, x1, y1] metres: what is painted sharp, and where the camera may go. STAGES[n].land = the same, larger: a rough picture of the country round it */
const TW = 16 * M, TH = 16 * MY, BIG = 8;                  // one square in world px; the first stage that is cut into squares
/* For the baker only. Push a function (n, { folk, at }) for pictures that are seldom asked for in play: folk(look, { pose, tool, ... }, station) for a person,
   at(station, () => ...) round anything else that is only seen at one station */
const BAKE_ASK = [];
const gbox = n => STAGES[n] && (STAGES[n].ground || n >= BIG && STAGES[n].bounds) || Ground.box, landBox = n => STAGES[n] && STAGES[n].land || null;
/* 5 letters for every 4 bytes: a little shorter than base64. Letters: see build.mjs */
const L85 = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ.-:+=^!/*?()[]{}@%$#_~|', D85 = new Uint8Array(128); for (let i = 0; i < 85; i++) D85[L85.charCodeAt(i)] = i;
function un85(s) { const n = s.length / 5 | 0, u = new Uint8Array(n * 4); for (let i = 0, k = 0, o = 0; i < n; i++) { const v = D85[s.charCodeAt(k++)] * 52200625 + D85[s.charCodeAt(k++)] * 614125 + D85[s.charCodeAt(k++)] * 7225 + D85[s.charCodeAt(k++)] * 85 + D85[s.charCodeAt(k++)] >>> 0; u[o++] = v >>> 24; u[o++] = v >>> 16; u[o++] = v >>> 8; u[o++] = v; } return u; }
const PIC = {
  packs: {}, pen: null, adv: {}, rec: null, on: !BAKING, mb: 0, busy: 0, worst: 0, more: [], q: [], got: [], cur: new Map(), curN: new Map(), curF: new Map(), done: 0, far: 0, here: -1, room: 0, files: {}, cuts: new Map(), loc: [],
  /* ---------- asking ---------- */
  get(k) {
    let e = this.cur.get(k); if (e !== undefined) return e; e = null; const L = this.where.get(k), known = L; let b = null; if (L) for (const p of L) if (p.ok && (!b || (this.far && (p.rank < 0) !== (b.rank < 0) ? p.rank < 0 : p.rank > b.rank))) b = p; if (b) e = this.open(b, k, b.e[k]);
    if (e) this.cur.set(k, e); else if (!known) { missed(k); this.cur.set(k, null); } return e;
  },
  /* the small copy, also when the sharp one is there */
  low(k) { const L = this.where.get(k); if (L) for (const p of L) if (p.ok && p.rank < 0) return this.open(p, k, p.e[k]); return null; },
  /* seen from far away or not. Nothing is forgotten: there is one list for each */
  setFar(v) { v = v ? 1 : 0; if (v === this.far) return; this.far = v; this.cur = v ? this.curF : this.curN; this.ver++; SPR.clear(); },
  /* packed numbers -> pieces ready to draw */
  open(p, k, q) {
    const old = p.o.get(k); if (old) return old; const S_ = q.S || p.S, one = i => { const o = i * 7,  P = p.pics, t = p.tex[P[o]], sx = P[o + 1], sy = P[o + 2], w = P[o + 3], h = P[o + 4], U = 65535 / t.w, V_ = 65535 / t.h; return { t, x: P[o + 5] / S_, y: P[o + 6] / S_, x1: (P[o + 5] + w) / S_, y1: (P[o + 6] + h) / S_, u0: sx * U + .5 | 0, v0: sy * V_ + .5 | 0, u1: (sx + w) * U + .5 | 0, v1: (sy + h) * V_ + .5 | 0, sx, sy, sw: w, sh: h }; };
    const e = { s: (q.s || []).map(one), r: q.r ? q.r.map(L => L.map(one)) : null, n: q.n || 1, L: q.L || 1, g: q.g, h: q.h, rank: p.rank, k, p }; p.o.set(k, e); return e;
  },
  kit(k) { const e = this.get(k); if (!e) return null; const q = e.s[0]; if (q && k.startsWith('_line')) q.lw = +k.slice(5); return q; },
  spr(key, box, draw) {
    if (this.rec) this.rec.add({ key, b: box, draw }); const w = box[2] - box[0], h = box[3] - box[1], p = this.rec ? null : this.get(key), s = { cv: { p, box, width: w * 2, height: h * 2 }, x: box[0], y: box[1], w, h, u: NOW, p }; if (p) SPR.set(key, s); return s;
  },
  /* moving things: L seconds a round, n frames. draw(c, t) */
  anim(key, box, L, n, draw, still) { if (this.rec) { this.rec.add({ key, b: box, L, n, draw, still }); return null; } return this.get(key); },
  fr: (e, t) => e ? floor(((t / e.L) % 1 + 1) % 1 * e.n + 1e-6) : 0,
  /* big things cut into cells: only those on the screen are drawn */
  big(c, key, box, draw) { if (this.rec) return void this.rec.add({ key, b: box, draw, big: 1 }); const L = this.cuts.get(key); if (!L) { const e = this.get(key); if (e) c.pic(e, 0, 0); return; }
    let a, d, e, f, W_, H_; if (c.gl) { a = c.a; d = c.d; e = c.e; f = c.f; W_ = c.W; H_ = c.H; } else { const m = c.getTransform(); a = m.a; d = m.d; e = m.e; f = m.f; W_ = c.canvas.width; H_ = c.canvas.height; }
    const u0 = -e / a, u1 = (W_ - e) / a, v0 = -f / d, v1 = (H_ - f) / d; for (let i = 0; i < L.length; i++) { const q = L[i]; if (!c.echoing && (q.x1 <= u0 || q.x0 >= u1 || q.y1 <= v0 || q.y0 >= v1)) continue; const s = this.get(q.k); if (!s) continue; const n = s.rank > 0 ? (NOW - s.p.t0) / .35 : 1; if (n < 1) { const o = this.low(q.k), g = c.globalAlpha; if (o) c.pic(o, 0, 0); c.globalAlpha = g * max(0, n); c.pic(s, 0, 0); c.globalAlpha = g; } else c.pic(s, 0, 0); } },
  /* ---------- fetching ---------- */
  init(pen) {
    this.pen = pen; this.cur = this.curN; const d = JSON.parse(document.getElementById('px').textContent); this.adv = d.adv; for (const n in d.files) this.files[n] = { h: d.files[n], s: 0, tries: 0, at: 0 }; this.add(d);
  },
  add(d, n = 0) {
    Object.assign(window.LIVE_ || (window.LIVE_ = {}), d.live); for (const id in d.packs) {
      const p = this.packs[id] = d.packs[id]; p.id = id; p.o = new Map(); p.tex = []; p.ok = 0; p.want = 0; p.left = 0; p.t0 = -9; p.file = n; p.data = n ? d.strips[id] : null; const z = p.st && min(p.st[1], BIG - 1); p.rank = p.kind === 'far' ? -1 : p.at || p.k ? 3 : p.st ? (p.st[1] === p.st[0] ? 2 : z - p.st[0] > 5 ? 0 : 1) : 0;
      p.mb = p.pages.reduce((a, g) => a + g.w * g.h * (g.solid ? 2 : 4) * (p.mip ? 1.32 : 1) / 1e6, 0); if (p.at || p.k) this.loc.push(p); const E = {}; for (const k in p.e) { const L = this.where.get(k); L ? L.push(p) : this.where.set(k, [p]); if (p.kind === 'far') { const i = k.indexOf('#'); if (i > 0) (E[k.slice(0, i)] = E[k.slice(0, i)] || []).push(k); } }
      for (const b in E) { const o = this.cuts.get(b) || [], S_ = q => p.e[q].S || p.S; if (!this.cuts.has(b)) this.cuts.set(b, o); for (const k of E[b]) if (!o.some(q => q.k === k)) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const i of p.e[k].s || []) { const j = i * 7, P = p.pics; x0 = min(x0, P[j + 5]); y0 = min(y0, P[j + 6]); x1 = max(x1, P[j + 5] + P[j + 3]); y1 = max(y1, P[j + 6] + P[j + 4]); } const r = S_(k), g = 3; o.push({ k, x0: x0 / r - g, y0: y0 / r - g, x1: x1 / r + g, y1: y1 / r + g }); } }
    }
  },
  /* ---------- the files beside the page. s: 0 not asked for, 1 on its way, 2 here, 3 did not come (tried again by itself, later and later), 4 here, but waits for its second half (pics-<n>b.js, when one file would be over 5 MB) ---------- */
  fileOk(n) { const f = this.files[n]; return n < BIG || !f || f.s === 2; },
  file(n, now) {
    const f = this.files[n]; if (f && f.s === 4) return this.file(n + 'b', now); if (!f || f.s === 1 || f.s === 2 || f.s === 3 && !now && performance.now() < f.at) return; f.s = 1; const url = 'pics-' + n + '.js' + (f.old ? '?v=' + f.h : ''), id = f.id = (f.id || 0) + 1, el = document.createElement('script');
    const bad = () => { if (f.id !== id || f.s !== 1) return; clearTimeout(t); el.remove(); f.s = 3; f.at = performance.now() + [2, 5, 12, 30, 60][min(4, f.tries++)] * 1000; }, t = setTimeout(bad, 90000);
    /* a tag works everywhere, also when the page is opened from a disk. When it is not allowed, the same file is read as text */
    const text = () => { if (!window.fetch || location.protocol === 'file:') return bad(); fetch(url).then(r => r.ok ? r.text() : Promise.reject()).then(s => { if (f.s === 1 && f.id === id) window.PICS_(...JSON.parse('[' + s.slice(s.indexOf('(') + 1, s.lastIndexOf(')')) + ']')); if (f.s === 1) bad(); }).catch(bad); };
    el.async = true; el.src = url; el.onload = () => { clearTimeout(t); el.remove(); if (f.s !== 2 && f.s !== 4) bad(); }; el.onerror = () => { if (f.id === id) text(); }; document.head.append(el);
  },
  came(n, h, d) { const f = this.files[n]; if (!f || f.s === 2 || f.s === 4) return; if (f.h !== h) { f.old = 1; return; } /* an old file from the phone's own store: asked for again with another address */ f.tries = 0; const b = this.files[n + 'b']; if (b) { f.s = 4; f.d = d; return this.file(n + 'b', 1); } f.s = 2; if (typeof n === 'string') { n = parseInt(n); const m = this.files[n]; Object.assign(m.d.strips, d.strips); d = m.d; m.d = null; m.s = 2; } this.add(d, n); this.curN.clear(); this.curF.clear(); this.memo = {}; this.goal = ''; },
  inS: (p, n) => !p.st || n >= p.st[0] && n <= p.st[1],
  /* what is needed: now (2) for the stages in L, soon (1) for those in N. folk: people of the soon ones too */
  go(L, N = [], folk = 0) { this.ask(L + '>' + N, p => { if (this.bare && (p.kind === 'people' || p.kind === 'equip')) return 0; return L.some(n => this.inS(p, n)) ? 2 : N.some(n => this.inS(p, n)) && (p.kind !== 'people' || folk) ? 1 : 0; }); },
  ask(goal, f) {
    this.goal = goal; for (const id in this.packs) { const p = this.packs[id]; if (p.at || p.k) { if (!this.locOk(p) && (p.ok || p.left)) this.free(p); if (!this.locOk(p)) p.want = 0; continue; } p.want = p.kind === 'x' ? this.want.has(id) ? 2 : 0 : f(p); if (!p.want && (p.ok || p.left)) this.free(p); } this.sort();
  },
  locOk(p) { return this.here >= 0 && this.inS(p, this.here); },
  /* which squares and stations are needed. v: what is seen, in metres [x0, y0, x1, y1]; dx, dy: where the camera is heading, metres. The nearest first, and never more than there is room for */
  near(n, v, dx = 0, dy = 0) {
    if (n !== this.here) { this.here = n; for (const p of this.loc) if (!this.locOk(p)) { p.want = 0; if (p.ok || p.left) this.free(p); } } if (n < 0) return; let room = this.room, ch = 0; for (const id in this.packs) { const p = this.packs[id]; if (!p.at && !p.k && p.want) room -= p.mb; }
    const L = [], cx = (v[0] + v[2]) / 2, cy = (v[1] + v[3]) / 2; for (const p of this.loc) if (this.locOk(p)) { const b = p.at || (p.box && p.boxN === n ? p.box : (p.boxN = n, p.box = placeOf(p.k, n))), gap = (x, y) => max(b[0] - v[2] - x, v[0] + x - b[2], b[1] - v[3] - y, v[1] + y - b[3], 0); p.d = min(gap(0, 0), gap(dx, dy) + .5); p.c = hypot((b[0] + b[2]) / 2 - cx, (b[1] + b[3]) / 2 - cy); L.push(p); }
    L.sort((a, b) => a.d - b.d || a.c - b.c); for (const p of L) { const need = p.d < NEARBY && !this.far, live = p.ok || p.left; if ((need || p.ok) && p.mb <= room) { room -= p.mb; if (need && !live) { p.want = p.d <= .5 ? 1.9 : 1.5; ch = 1; } else if (need) p.want = p.d <= .5 ? 1.9 : 1.5; } else { p.want = 0; if (live) { this.free(p); ch = 1; } } }
    if (ch) this.sort();
  },
  /* are the squares that can be seen all there? */
  sharpAll() { return this.far || !this.loc.some(p => p.want === 1.9 && !p.ok); },
  /* a pack of its own, like the map: call go() or more() after changing want */
  want: new Set(), bare: 0, goal: '',
  more(id, on = 1) { on ? this.want.add(id) : this.want.delete(id); const p = this.packs[id]; if (!p) return; p.want = on ? 2 : 0; if (!on && (p.ok || p.left)) this.free(p); this.sort(); },
  free(p) { for (const t of p.tex) if (t) { this.mb -= t.mb; if (this.pen.gl && t.id) this.pen.drop(t); if (t.cv) t.cv.width = 1; } p.tex = []; p.ok = p.left = 0; p.v = (p.v || 0) + 1; p.o.clear(); this.q = this.q.filter(j => j.p !== p); this.got = this.got.filter(j => { if (j.p === p) { j.im.close && j.im.close(); return false; } return true; }); this.changed(p); },
  /* only squares came or went: nobody else holds on to those, so nothing else has to be looked up again */
  changed(p) { if (p.at) { for (const k in p.e) { this.curN.delete(k); this.curF.delete(k); } } else this.fresh(); },
  ver: 0, memo: {}, where: new Map(), fresh() { this.ver++; this.memo = {}; this.curN.clear(); this.curF.clear(); SPR.clear(); },
  sort() { const R = { all: 0, far: .5, build: 1, ground: 2, sprites: 3, equip: 4, people: 5, x: 6 }; for (const id in this.packs) { const p = this.packs[id]; if (!p.want || p.ok || p.left) continue; p.left = p.pages.reduce((a, g) => a + g.n, 0); p.v = p.v || 0; p.tex = p.pages.map((_, i) => p.tex[i] || null); p.pages.forEach((g, i) => { for (let j = 0; j < g.n; j++) this.q.push({ p, i, j, v: p.v }); }); if (!p.left) { p.ok = 1; this.memo = {}; } } this.q.sort((a, b) => b.p.want - a.p.want || (a.p.d || 0) - (b.p.d || 0) || (a.p.c || 0) - (b.p.c || 0) || R[a.p.kind] - R[b.p.kind] || a.i - b.i || a.j - b.j); },
  /* light: without the things to use */
  has(n, light) { const k = 'h' + n + (light ? 1 : 0) + this.bare; return this.memo[k] ?? (this.memo[k] = this.has_(n, light)); },
  has_(n, light) { if (!this.fileOk(n)) return false; for (const id in this.packs) { const p = this.packs[id]; if (!p.at && !p.k && p.kind !== 'x' && p.kind !== 'people' && !((this.bare || light) && p.kind === 'equip') && this.inS(p, n) && !p.ok) return false; } return true; },
  folk(n) { return this.memo[n] ?? (this.memo[n] = this.folk_(n)); },
  folk_(n) { if (!this.fileOk(n)) return false; for (const id in this.packs) { const p = this.packs[id]; if (p.kind === 'people' && !p.k && this.inS(p, n) && !p.ok) return false; } return true; },
  got_(id) { const p = this.packs[id]; return !!(p && p.ok); },
  loading() { return this.q.length + this.got.length + this.busy > 0; },
  urgent() { return this.q.some(j => j.p.want === 2) || this.got.some(j => j.p.want === 2); },
  /* still: nobody is touching the picture. hurry: something is needed right now */
  pump(still, hurry) {
    if (this.pen.lost) return; const all = still || hurry, may = j => all || j.p.at || j.p.k, quick = j => j.p.at || j.p.k; let did = 0; /* squares are small, and they are needed just when the picture moves: they may come while a finger swipes */
    if (this.got.length) { const t0 = performance.now(); let k = hurry ? 3 : 1; while (k--) { const i = this.got.findIndex(may); if (i < 0 || performance.now() - t0 > (hurry ? 10 : 3)) break; const j = this.got.splice(i, 1)[0]; did = !hurry && !quick(j); this.put(j); } this.worst = max(this.worst, performance.now() - t0); }
    /* reading a strip and laying one on the card: not in the same frame */
    if (!did && this.q.length) { const i = this.q.findIndex(may), j = this.q[i]; if (!j) return; const sm = quick(j); if (this.busy < (hurry ? 4 : sm ? 3 : 1) && this.got.length < (hurry ? 6 : sm ? 5 : 2)) { this.fetch(this.q.splice(i, 1)[0]); if (hurry && this.q.length) this.fetch(this.q.shift()); } }
  },
  /* the packed bytes of one strip. In a quiet moment they are made ready for the next building (ahead), one in a frame, so that its scene has less to do */
  blob(p, i, k) { const kept = p.bl && p.bl[i * 99 + k]; if (kept) return kept; if (p.data) return new Blob([un85(p.data[i][k])], { type: 'image/webp' }); const el = document.getElementById(`p-${p.id}-${i}-${k}`); return new Blob([un85(el.textContent)], { type: 'image/webp' }); },
  ahead(n) { if (this.q.length || this.got.length || this.busy || this.aheadOf === n) return; for (const id in this.packs) { const p = this.packs[id]; if (p.kind === 'x' || p.at || p.k || p.ok || p.left || !this.inS(p, n)) continue; if (!p.bl) p.bl = []; for (let i = 0; i < p.pages.length; i++) for (let k = 0; k < p.pages[i].n; k++) if (!p.bl[i * 99 + k]) { p.bl[i * 99 + k] = this.blob(p, i, k); return; } } this.aheadOf = n; },
  fetch(j) {
    const b = this.blob(j.p, j.i, j.j); if (j.p.bl) j.p.bl[j.i * 99 + j.j] = null;
    this.busy++; const ok = im => { this.busy--; if (j.p.v !== j.v || !j.p.left) { im.close && im.close(); return; } j.im = im; this.got.push(j); }, bad = () => { this.busy--; j.tries = (j.tries || 0) + 1; if (j.tries < 3) this.q.unshift(j); else ok(mkCanvas(2, 2)); this.busy = max(0, this.busy); };
    if (window.createImageBitmap) createImageBitmap(b).then(ok, bad); else { const im = new Image(), url = URL.createObjectURL(b); im.onload = () => { URL.revokeObjectURL(url); ok(im); }; im.onerror = bad; im.src = url; }
  },
  put(j) {
    const p = j.p, g = p.pages[j.i], gl = this.pen.gl; let t = p.tex[j.i]; if (t && !gl && !t.cv) { /* the card is gone for good: the same place on a plain canvas */ t.mb = g.w * g.h * 4 / 1e6; t.cv = mkCanvas(g.w, g.h); t.cx = t.cv.getContext('2d'); this.mb += t.mb; } if (t && gl && !t.id) { Object.assign(t, this.pen.texture(g.w, g.h, g.solid, p.mip)); this.mb += t.mb; } if (!t) { t = p.tex[j.i] = gl ? this.pen.texture(g.w, g.h, g.solid, p.mip) : { w: g.w, h: g.h, mb: g.w * g.h * 4 / 1e6, id: 0 }; if (!gl || p.cpu) { t.cv = mkCanvas(g.w, g.h); t.cx = t.cv.getContext('2d'); if (gl) this.mb += 0; } this.mb += t.mb; }
    if (gl) this.pen.upload(t, j.j * 256, j.im); if (t.cx) t.cx.drawImage(j.im, 0, j.j * 256); if (j.im.close) j.im.close(); j.im = null; if (--p.left === 0) { p.ok = 1; p.t0 = NOW; if (p.mip && gl) for (const q of p.tex) this.pen.mips(q); this.changed(p); }
  },
  /* the card forgot everything (another app took it): fetch it all again, into the same places, since others may hold on to a picture */
  again() { for (const id in this.packs) { const p = this.packs[id]; for (const t of p.tex) if (t) t.id = null; p.ok = p.left = 0; p.v = (p.v || 0) + 1; } this.q = []; for (const j of this.got) j.im.close && j.im.close(); this.got = []; this.mb = 0; this.fresh(); this.sort(); },
  /* a picture on a small canvas of the menu: only from the pack that is kept for that */
  on2d(c, e, x = 0, y = 0) { const p = this.packs.ui; if (!e || !p.ok) return; const q = p.e[e.k]; if (!q) return missed('menu ' + e.k); for (const s of this.open(p, e.k, q).s) if (s.t.cv) c.drawImage(s.t.cv, s.sx, s.sy, s.sw, s.sh, x + s.x, y + s.y, s.x1 - s.x, s.y1 - s.y); }
};
window.PICS_ = (n, h, d) => PIC.came(n, h, d); addEventListener('online', () => { for (const n in PIC.files) PIC.files[n].at = 0; });
const NEARBY = 7;                                          // metres outside the picture from which squares are fetched
/* where a station is, in metres, with its units and the people round it */
function placeOf(k, n) { const s = STAGES[n], U = k === 'ward' ? s.beds : GENS[k] && s.spots[k] ? (EQUSE[k] || []).flatMap(g => g.units || []).map(u => [s.spots[k][0] + u[0], s.spots[k][1] + u[1]]).concat([s.spots[k]]) : s.spots[k] ? [s.spots[k]] : []; if (k === 'rescue' && s.spots.vehicle) U.push(s.spots.vehicle); if (!U.length) return [-999, -999, 999, 999]; const X = U.map(q => q[0]), Y = U.map(q => q[1]); return [min(...X) - 3, min(...Y) - 3.5, max(...X) + 3, max(...Y) + 3]; }
