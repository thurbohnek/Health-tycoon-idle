/* ===== the ready-made pictures: where they are, and getting them onto the graphics card a little at a time =====
   build.mjs (with bake-page.js) paints everything beforehand and puts it into the page: <script id="px"> says where each picture lies, and
   <script id="p-<pack>-<page>-<strip>"> hold the strips (WebP, 2048 x 256 at most). A pack belongs to one stage, two stages or all.
   PIC.go([n], [n + 1])   wanted now: the packs of stage n and, when there is peace, those of n + 1. Everything else is let go
   PIC.pump()     once a frame: at most one strip goes to the card, never while a finger is moving
   PIC.has(n)     true when stage n can be shown
   (S = picture points for each world px, P.pics = 7 numbers a piece: page, x, y, w, h and where its corner lies)
   PIC.spr / anim / big / ground     what the drawing code asks for by name. PIC.get(key) the raw entry: { b: box, s: [still pieces], r: [[frames]], n, L }
   While baking (PIC.rec) the same calls only write down what is needed, and how it is painted.                                       */
/* 5 letters for every 4 bytes: a little shorter than base64. Letters: see build.mjs */
const L85 = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ.-:+=^!/*?()[]{}@%$#_~|', D85 = new Uint8Array(128); for (let i = 0; i < 85; i++) D85[L85.charCodeAt(i)] = i;
function un85(s) { const n = s.length / 5 | 0, u = new Uint8Array(n * 4); for (let i = 0, k = 0, o = 0; i < n; i++) { const v = D85[s.charCodeAt(k++)] * 52200625 + D85[s.charCodeAt(k++)] * 614125 + D85[s.charCodeAt(k++)] * 7225 + D85[s.charCodeAt(k++)] * 85 + D85[s.charCodeAt(k++)] >>> 0; u[o++] = v >>> 24; u[o++] = v >>> 16; u[o++] = v >>> 8; u[o++] = v; } return u; }
const PIC = {
  packs: {}, pen: null, adv: {}, rec: null, on: !BAKING, mb: 0, busy: 0, worst: 0, more: [], q: [], got: [], cur: new Map(), done: 0,
  /* ---------- asking ---------- */
  get(k) {
    let e = this.cur.get(k); if (e !== undefined) return e; e = null; const L = this.where.get(k), known = L; if (L) for (const p of L) if (p.ok && (!e || p.rank > e.rank)) e = this.open(p, k, p.e[k]);
    if (e) this.cur.set(k, e); else if (!known) { missed(k); this.cur.set(k, null); } return e;
  },
  /* packed numbers -> pieces ready to draw */
  open(p, k, q) {
    const old = p.o.get(k); if (old) return old; const S_ = q.S || p.S, one = i => { const o = i * 7,  P = p.pics, t = p.tex[P[o]], sx = P[o + 1], sy = P[o + 2], w = P[o + 3], h = P[o + 4], U = 65535 / t.w, V_ = 65535 / t.h; return { t, x: P[o + 5] / S_, y: P[o + 6] / S_, x1: (P[o + 5] + w) / S_, y1: (P[o + 6] + h) / S_, u0: sx * U + .5 | 0, v0: sy * V_ + .5 | 0, u1: (sx + w) * U + .5 | 0, v1: (sy + h) * V_ + .5 | 0, sx, sy, sw: w, sh: h }; };
    const e = { s: (q.s || []).map(one), r: q.r ? q.r.map(L => L.map(one)) : null, n: q.n || 1, L: q.L || 1, g: q.g, h: q.h, rank: p.rank, k }; p.o.set(k, e); return e;
  },
  kit(k) { const e = this.get(k); if (!e) return null; const q = e.s[0]; if (q && k.startsWith('_line')) q.lw = +k.slice(5); return q; },
  spr(key, box, draw) {
    if (this.rec) this.rec.add({ key, b: box, draw }); const w = box[2] - box[0], h = box[3] - box[1], p = this.rec ? null : this.get(key), s = { cv: { p, box, width: w * 2, height: h * 2 }, x: box[0], y: box[1], w, h, u: NOW, p }; if (p) SPR.set(key, s); return s;
  },
  /* moving things: L seconds a round, n frames. draw(c, t) */
  anim(key, box, L, n, draw, still) { if (this.rec) { this.rec.add({ key, b: box, L, n, draw, still }); return null; } return this.get(key); },
  fr: (e, t) => e ? floor(((t / e.L) % 1 + 1) % 1 * e.n + 1e-6) : 0,
  /* big things cut into cells: only those on the screen are drawn */
  big(c, key, box, draw) { if (this.rec) return void this.rec.add({ key, b: box, draw, big: 1 }); const e = this.get(key); if (e) c.pic(e, 0, 0); },
  /* ---------- fetching ---------- */
  init(pen) {
    this.pen = pen; const d = JSON.parse(document.getElementById('px').textContent); this.adv = d.adv; Object.assign(window.LIVE_ || (window.LIVE_ = {}), d.live); for (const id in d.packs) { const p = this.packs[id] = d.packs[id]; p.id = id; p.o = new Map(); p.tex = []; p.ok = 0; p.want = 0; p.left = 0; p.rank = p.st ? (p.st[1] - p.st[0] > 5 ? 0 : 1) : 0; if (p.st && p.st[1] === p.st[0]) p.rank = 2; p.mb = p.pages.reduce((a, g) => a + g.w * g.h * (g.solid ? 2 : 4) / 1e6, 0); for (const k in p.e) { const L = this.where.get(k); L ? L.push(p) : this.where.set(k, [p]); } }
  },
  inS: (p, n) => !p.st || n >= p.st[0] && n <= p.st[1],
  /* what is needed: now (2) for the stages in L, soon (1) for those in N. folk: people of the soon ones too */
  go(L, N = [], folk = 0) { this.ask(L + '>' + N, p => { if (this.bare && (p.kind === 'people' || p.kind === 'equip')) return 0; return L.some(n => this.inS(p, n)) ? 2 : N.some(n => this.inS(p, n)) && (p.kind !== 'people' || folk) ? 1 : 0; }); },
  ask(goal, f) {
    this.goal = goal; for (const id in this.packs) { const p = this.packs[id]; p.want = p.kind === 'x' ? this.want.has(id) ? 2 : 0 : f(p); if (!p.want && (p.ok || p.left)) this.free(p); } this.sort();
  },
  /* a pack of its own, like the map: call go() or more() after changing want */
  want: new Set(), bare: 0, goal: '',
  more(id, on = 1) { on ? this.want.add(id) : this.want.delete(id); const p = this.packs[id]; if (!p) return; p.want = on ? 2 : 0; if (!on && (p.ok || p.left)) this.free(p); this.sort(); },
  free(p) { for (const t of p.tex) if (t) { this.mb -= t.mb; if (this.pen.gl && t.id) this.pen.drop(t); if (t.cv) t.cv.width = 1; } p.tex = []; p.ok = p.left = 0; p.v = (p.v || 0) + 1; p.o.clear(); this.q = this.q.filter(j => j.p !== p); this.got = this.got.filter(j => { if (j.p === p) { j.im.close && j.im.close(); return false; } return true; }); this.fresh(); },
  ver: 0, memo: {}, where: new Map(), fresh() { this.ver++; this.memo = {}; this.cur.clear(); SPR.clear(); },
  sort() { const R = { all: 0, build: 1, ground: 2, sprites: 3, equip: 4, people: 5, x: 6 }; for (const id in this.packs) { const p = this.packs[id]; if (!p.want || p.ok || p.left) continue; p.left = p.pages.reduce((a, g) => a + g.n, 0); p.v = p.v || 0; p.tex = p.pages.map((_, i) => p.tex[i] || null); p.pages.forEach((g, i) => { for (let j = 0; j < g.n; j++) this.q.push({ p, i, j, v: p.v }); }); if (!p.left) { p.ok = 1; this.memo = {}; } } this.q.sort((a, b) => b.p.want - a.p.want || R[a.p.kind] - R[b.p.kind] || a.i - b.i || a.j - b.j); },
  /* light: without the things to use */
  has(n, light) { const k = 'h' + n + (light ? 1 : 0) + this.bare; return this.memo[k] ?? (this.memo[k] = this.has_(n, light)); },
  has_(n, light) { for (const id in this.packs) { const p = this.packs[id]; if (p.kind !== 'x' && p.kind !== 'people' && !((this.bare || light) && p.kind === 'equip') && this.inS(p, n) && !p.ok) return false; } return true; },
  folk(n) { return this.memo[n] ?? (this.memo[n] = this.folk_(n)); },
  folk_(n) { for (const id in this.packs) { const p = this.packs[id]; if (p.kind === 'people' && this.inS(p, n) && !p.ok) return false; } return true; },
  got_(id) { const p = this.packs[id]; return !!(p && p.ok); },
  loading() { return this.q.length + this.got.length + this.busy > 0; },
  urgent() { return this.q.some(j => j.p.want === 2) || this.got.some(j => j.p.want === 2); },
  /* still: nobody is touching the picture. hurry: something is needed right now */
  pump(still, hurry) {
    if (this.pen.lost) return; let did = 0; if (this.got.length && (still || hurry)) { const t0 = performance.now(); let k = hurry ? 3 : 1; did = !hurry; while (k-- && this.got.length && performance.now() - t0 < (hurry ? 10 : 3)) this.put(this.got.shift()); this.worst = max(this.worst, performance.now() - t0); }
    /* reading a strip and laying one on the card: not in the same frame */
    if (!did && (still || hurry) && this.busy < (hurry ? 4 : 1) && this.got.length < (hurry ? 6 : 2)) { let n = hurry ? 2 : 1; while (n-- && this.q.length) this.fetch(this.q.shift()); }
  },
  /* the packed bytes of one strip. In a quiet moment they are made ready for the next building (ahead), one in a frame, so that its scene has less to do */
  blob(p, i, k) { const kept = p.bl && p.bl[i * 99 + k]; if (kept) return kept; const el = document.getElementById(`p-${p.id}-${i}-${k}`); return new Blob([un85(el.textContent)], { type: 'image/webp' }); },
  ahead(n) { if (this.q.length || this.got.length || this.busy || this.aheadOf === n) return; for (const id in this.packs) { const p = this.packs[id]; if (p.kind === 'x' || p.ok || p.left || !this.inS(p, n)) continue; if (!p.bl) p.bl = []; for (let i = 0; i < p.pages.length; i++) for (let k = 0; k < p.pages[i].n; k++) if (!p.bl[i * 99 + k]) { p.bl[i * 99 + k] = this.blob(p, i, k); return; } } this.aheadOf = n; },
  fetch(j) {
    const b = this.blob(j.p, j.i, j.j); if (j.p.bl) j.p.bl[j.i * 99 + j.j] = null;
    this.busy++; const ok = im => { this.busy--; if (j.p.v !== j.v || !j.p.left) { im.close && im.close(); return; } j.im = im; this.got.push(j); }, bad = () => { this.busy--; j.tries = (j.tries || 0) + 1; if (j.tries < 3) this.q.unshift(j); else ok(mkCanvas(2, 2)); this.busy = max(0, this.busy); };
    if (window.createImageBitmap) createImageBitmap(b).then(ok, bad); else { const im = new Image(), url = URL.createObjectURL(b); im.onload = () => { URL.revokeObjectURL(url); ok(im); }; im.onerror = bad; im.src = url; }
  },
  put(j) {
    const p = j.p, g = p.pages[j.i], gl = this.pen.gl; let t = p.tex[j.i]; if (t && !gl && !t.cv) { /* the card is gone for good: the same place on a plain canvas */ t.mb = g.w * g.h * 4 / 1e6; t.cv = mkCanvas(g.w, g.h); t.cx = t.cv.getContext('2d'); this.mb += t.mb; } if (t && gl && !t.id) { Object.assign(t, this.pen.texture(g.w, g.h, g.solid)); this.mb += t.mb; } if (!t) { t = p.tex[j.i] = gl ? this.pen.texture(g.w, g.h, g.solid) : { w: g.w, h: g.h, mb: g.w * g.h * 4 / 1e6, id: 0 }; if (!gl || p.cpu) { t.cv = mkCanvas(g.w, g.h); t.cx = t.cv.getContext('2d'); if (gl) this.mb += 0; } this.mb += t.mb; }
    if (gl) this.pen.upload(t, j.j * 256, j.im); if (t.cx) t.cx.drawImage(j.im, 0, j.j * 256); if (j.im.close) j.im.close(); j.im = null; if (--p.left === 0) { p.ok = 1; this.fresh(); }
  },
  /* the card forgot everything (another app took it): fetch it all again, into the same places, since others may hold on to a picture */
  again() { for (const id in this.packs) { const p = this.packs[id]; for (const t of p.tex) if (t) t.id = null; p.ok = p.left = 0; p.v = (p.v || 0) + 1; } this.q = []; for (const j of this.got) j.im.close && j.im.close(); this.got = []; this.mb = 0; this.fresh(); this.sort(); },
  /* a picture on a small canvas of the menu: only from the pack that is kept for that */
  on2d(c, e, x = 0, y = 0) { const p = this.packs.ui; if (!e || !p.ok) return; const q = p.e[e.k]; if (!q) return missed('menu ' + e.k); for (const s of this.open(p, e.k, q).s) if (s.t.cv) c.drawImage(s.t.cv, s.sx, s.sy, s.sw, s.sh, x + s.x, y + s.y, s.x1 - s.x, s.y1 - s.y); }
};
