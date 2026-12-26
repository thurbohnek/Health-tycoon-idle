/* ===== the buildings: the star of the game =====================================================
   Metres in, world pixels out (M across, MY into the scene), as everywhere else. Light: upper left, warm.
   All functions draw in WORLD pixels: the caller has already moved and scaled the canvas.

   Build.back(c, stage, t, o)      floor, back wall with everything above it, side walls. Draw before people.
   Build.parts(stage)              [{ y, x0, x1, draw(c, t) }] low inner walls, low front, door posts. y in metres.
                                   Sort these with people and equipment on y (bigger y = nearer = later).
   Build.front(c, stage, t)        only the low front, if you do not sort.
   Build.heart(c, stage, t, busy)  what stands where the fire was. Put it at y = 22 in the sorted list.
   Build.houseParts(h, stage)      a free-standing side house as two parts: the back half at its north edge, the
                                   low front at its south edge. h: { id, x, y, w, d } (middle, metres) or an id from the plan.
   Build.items(stage, houses)      ALL of the above as one list to sort with trees, people and equipment. Easiest.
                                   Call q.draw(c, t, o) on each. o: { view, has(id), light: 0..2, heli: 1, live: 0 }.
                                   light = generation of the lamps on the walls, heli = the helicopter is bought.
   o.has(id) (optional) says if an outside place is there yet.
   buildScene(c, from, to, p, t)   the big scene, p 0..1: down with dust, frame, walls, roof, light on.
                                   Draws all of it (both layers) and the fire, which burns all the way through and turns
                                   into the next hearth at about p = .8. No people: leave them outside the walls.
                                   o: { houses, newHouses: side houses before and after, keep: 1 = houses do not change,
                                   view, light, heli, heart: 0 = do not draw the fire }. Ground: old one until p = .3.
   houseScene(c, id, stage, p, t)  the same for one side house.
   Build.prepare(stage, houses)    a generator: bakes a few big pieces a step, so that the scene does not stutter.
   Build.release(stage)            forget the pieces of a stage that is gone.
   Build.reset()                   after STAGES has changed. Build.memory() = MB in pictures.
   Build.info(stage)               { x0, y0, x1, y1 } footprint, { top } highest point (all metres), door [x, y], floors.
   o.view = [x0, y0, x1, y1] in world pixels skips what is off screen.  Build.detail 0..1: less moves when low.
================================================================================================= */
const Build = (() => {
  const CX = 30, CY = 22, SH = '#3a1c26';
  let Q = 1;                                   // detail
  /* ---------- big pictures in tiles, so that they stay sharp and can be skipped off screen ---------- */
  const TILES = new Map(), TS = 900;
  function big(key, box, draw) {
    const S = min(sharpOf(/(\d)[a-z]+$/.exec(key)[1]), 1.5); key = S + '|' + key; let b = TILES.get(key); if (b) return b;
    const nx = Math.ceil((box[2] - box[0]) / TS), ny = Math.ceil((box[3] - box[1]) / TS); b = { t: [], draw, S };
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = box[0] + i * TS, y = box[1] + j * TS; b.t.push({ x, y, w: min(TS, box[2] - x), h: min(TS, box[3] - y), cv: null }); }
    TILES.set(key, b); return b;
  }
  function bakeTile(b, q) {
    const S = b.S, cv = mkCanvas(q.w * S + 2, q.h * S + 2), c = cv.getContext('2d'), o = BS; BS = S; c.scale(S, S); c.translate(-q.x, -q.y);
    c.beginPath(); c.rect(q.x, q.y, q.w + 2, q.h + 2); c.clip(); b.draw(c); BS = o; q.cv = cv; q.u = NOW;
  }
  function putBig(c, b, x, y, view) {
    const S = b.S;
    for (const q of b.t) { if (view && (x + q.x > view[2] || x + q.x + q.w < view[0] || y + q.y > view[3] || y + q.y + q.h < view[1])) continue; if (!q.cv) bakeTile(b, q); q.u = NOW; c.drawImage(q.cv, q.x, q.y, q.cv.width / S, q.cv.height / S); }
  }

  /* ---------- materials ---------- */
  const vgrad = (c, y0, y1, ...s) => { const g = c.createLinearGradient(0, y0, 0, y1); s.forEach((q, i) => g.addColorStop(i / (s.length - 1), q)); return g; };
  const hgrad = (c, x0, x1, ...s) => { const g = c.createLinearGradient(x0, 0, x1, 0); s.forEach((q, i) => g.addColorStop(i / (s.length - 1), q)); return g; };
  const box = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  function grain(c, x, y, w, h, a = .4) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.globalCompositeOperation = 'overlay'; c.globalAlpha = a; c.scale(.6, .6); c.fillStyle = c.createPattern(GRAIN, 'repeat'); c.fillRect(x / .6, y / .6, w / .6, h / .6); c.restore(); }
  /* rows of blocks: bw x bh, gap, how much the colour and the length vary */
  function blocks(c, x, y, w, h, col, bw, bh, o = {}) {
    const r = rng((o.seed || 1) + (w | 0)), n = Math.ceil(h / bh), g = o.gap ?? 1.4, V = o.v ?? .35;
    box(c, x, y, w, h, dim(col, o.mortar ?? .42)); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    for (let j = 0; j < n; j++) { let u = x - (j % 2 ? bw * .5 : 0) - r() * (o.wild || 0) * bw; while (u < x + w) { const l = bw * (1 + (r() - .5) * (o.wild || 0)), v = (r() - .5) * 2 * V, k = v > 0 ? lit(col, v) : dim(col, -v); c.fillStyle = o.alt && r() < o.alt[1] ? o.alt[0] : k; if (o.round) { c.beginPath(); c.roundRect(u + g / 2, y + j * bh + g / 2, l - g, bh - g, o.round); c.fill(); } else c.fillRect(u + g / 2, y + j * bh + g / 2, l - g, bh - g);
      if (bh > 9) { c.fillStyle = 'rgba(255,240,206,.22)'; c.fillRect(u + g, y + j * bh + g / 2, l - g * 2, 1.6); c.fillStyle = 'rgba(58,28,38,.14)'; c.fillRect(u + g, y + j * bh + bh - g / 2 - 2.4, l - g * 2, 2.4); } u += l; } }
    c.restore();
  }
  function blotch(c, x, y, w, h, col, n, a = .12, seed = 3) { const r = rng(seed + (w | 0)); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); for (let i = 0; i < n; i++) { c.fillStyle = r() > .5 ? rgba(lit(col, .6), a) : rgba(dim(col, .6), a * .8); c.beginPath(); c.ellipse(x + r() * w, y + r() * h, 8 + r() * 26, 4 + r() * 12, r() - .5, 0, TAU); c.fill(); } c.restore(); }
  /* one wall surface */
  function tex(c, x, y, w, h, kind, col, seed = 1) {
    if (w <= 0 || h <= 0) return; const r = rng(seed * 7 + (w | 0));
    if (kind === 'mud') { box(c, x, y, w, h, col); blotch(c, x, y, w, h, col, w * h / 900, .14, seed); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); for (let i = 0; i < w * h / 260; i++) { const u = x + r() * w, v = y + r() * h, a = r() * 3; stroke(c, line(u, v, u + cos(a) * 7, v + sin(a) * 4), r() > .4 ? '#F2DDA6' : dim(col, .5), 1.1, .5); } c.restore(); }
    else if (kind === 'mudbrick') { blocks(c, x, y, w, h, col, 30, 14, { seed, v: .22, mortar: .22, gap: 2, wild: .25, round: 3 }); blotch(c, x, y, w, h, col, w * h / 2200, .2, seed); }
    else if (kind === 'stone') blocks(c, x, y, w, h, col, 34, 19, { seed, v: .3, wild: .7, round: 5, gap: 2.2, mortar: .4, alt: [mix(col, '#B98A62', .4), .16] });
    else if (kind === 'ashlar') { blocks(c, x, y, w, h, col, 46, 23, { seed, v: .13, wild: .3, round: 2, gap: 1.4, mortar: .26 }); blotch(c, x, y, w, h, col, w * h / 3000, .1, seed); }
    else if (kind === 'brick') blocks(c, x, y, w, h, col, 19, 8.4, { seed, v: .26, gap: 1.3, mortar: -.0 + .3, wild: .1, alt: [dim(col, .3), .07] });
    else if (kind === 'plank') { box(c, x, y, w, h, dim(col, .45)); for (let u = x, i = 0; u < x + w; i++) { const l = 17 + r() * 8, v = (r() - .5) * .5; box(c, u, y, min(l - 1.6, x + w - u), h, v > 0 ? lit(col, v) : dim(col, -v)); for (let k = 0; k < 3; k++) stroke(c, line(u + 3 + r() * (l - 6), y + 2, u + 3 + r() * (l - 6), y + h - 2), dim(col, .55), .8, .28); u += l; } }
    else if (kind === 'panel') { box(c, x, y, w, h, col); for (let u = x + 46; u < x + w; u += 46) box(c, u, y, 1.4, h, rgba(dim(col, .5), .4)); }
    else { box(c, x, y, w, h, col); blotch(c, x, y, w, h, col, w * h / 1600, .1, seed); }
  }
  const lightOn = (c, x, y, w, h, a = 1) => { c.fillStyle = vgrad(c, y, y + h, `rgba(255,240,206,${.26 * a})`, 'rgba(255,240,206,0)', `rgba(58,28,38,${.24 * a})`); c.fillRect(x, y, w, h); c.fillStyle = hgrad(c, x, x + w, `rgba(255,236,196,${.2 * a})`, 'rgba(255,236,196,0)', `rgba(58,28,38,${.16 * a})`); c.fillRect(x, y, w, h); };
  const under = (c, x, y, w, h = 22, a = .5) => { c.fillStyle = vgrad(c, y, y + h, rgba(SH, a), rgba(SH, 0)); c.fillRect(x, y, w, h); };
  /* a beam or a moulding with a lit upper edge */
  function bar(c, x, y, w, h, col, o = {}) { under(c, x + 1, y + h, w, o.sh ?? h * .7, .42); c.fillStyle = vgrad(c, y, y + h, lit(col, .4), col, dim(col, .35)); c.fillRect(x, y, w, h); box(c, x, y, w, max(1, h * .14), rgba(lit(col, .8), .8)); }
  function post(c, x, y0, y1, w, col) { c.fillStyle = 'rgba(58,28,38,.3)'; c.fillRect(x + w / 2, y0, w * .4, y1 - y0); c.fillStyle = hgrad(c, x - w / 2, x + w / 2, lit(col, .35), col, dim(col, .4)); c.fillRect(x - w / 2, y0, w, y1 - y0); }
  function column(c, x, y, h, w, col) { post(c, x, y - h, y, w, col); bar(c, x - w * .85, y - h - w * .3, w * 1.7, w * .55, lit(col, .15), { sh: 5 }); bar(c, x - w * .85, y - w * .45, w * 1.7, w * .5, col, { sh: 0 }); }

  /* ---------- roofs ---------- */
  function tiles(c, pts, y0, y1, col, kind) {
    const p = poly(pts), xs = pts.map(q => q[0]), x0 = min(...xs), x1 = max(...xs), r = rng(x1 - x0 | 0); c.save(); c.fillStyle = col; c.fill(p); c.clip(p);
    const bw = kind === 'slate' ? 17 : kind === 'shingle' ? 15 : 15, bh = kind === 'slate' ? 11 : kind === 'shingle' ? 15 : 13;
    for (let y = y1, j = 0; y > y0 - bh; y -= bh, j++) { for (let x = x0 - (j % 2) * bw / 2; x < x1; x += bw) { const v = (r() - .5) * .62, k = v > 0 ? lit(col, v) : dim(col, -v); c.fillStyle = k; if (kind === 'tile') { c.beginPath(); c.roundRect(x + .6, y - bh * 1.35, bw - 1.2, bh * 1.35, [0, 0, 6, 6]); c.fill(); c.fillStyle = 'rgba(255,236,196,.25)'; c.fillRect(x + 3, y - bh, 2.6, bh - 3); } else { c.fillRect(x + .5, y - bh, bw - 1, bh - 1 - (kind === 'shingle' ? r() * 3 : 0)); } }
      c.fillStyle = 'rgba(58,28,38,.3)'; c.fillRect(x0, y - bh * 0 - 1.4, x1 - x0, 1.8); }
    c.fillStyle = vgrad(c, y0, y1, 'rgba(255,238,200,.42)', 'rgba(255,238,200,.05)', 'rgba(58,28,38,.3)'); c.fillRect(x0, y0, x1 - x0, y1 - y0); c.fillStyle = hgrad(c, x0, x1, 'rgba(255,238,200,.22)', 'rgba(255,238,200,0)', 'rgba(58,28,38,.28)'); c.fillRect(x0, y0, x1 - x0, y1 - y0); c.restore();
  }
  /* the slope that faces us: eaves at y, ridge at y - h, pulled in left and right */
  function slope(c, x0, x1, y, h, il, ir, col, kind, o = {}) {
    under(c, x0 + 8, y, x1 - x0 - 16, 26, .55); tiles(c, [[x0, y], [x1, y], [x1 - ir, y - h], [x0 + il, y - h]], y - h, y, col, kind);
    if (il > 4) stroke(c, line(x0, y, x0 + il, y - h), lit(col, .5), 5, .9); if (ir > 4) stroke(c, line(x1, y, x1 - ir, y - h), dim(col, .35), 5, .9);
    c.fillStyle = vgrad(c, y - h - 7, y - h + 4, lit(col, .55), dim(col, .15)); c.beginPath(); c.roundRect(x0 + il - 5, y - h - 7, x1 - ir - x0 - il + 10, 11, 5); c.fill();
    bar(c, x0 - 3, y - 3, x1 - x0 + 6, o.gut || 8, o.trim || dim(col, .45), { sh: 0 });
  }
  /* a gable facing us, with its wall */
  function gable(c, x, y, w, h, wall, wcol, rcol, o = {}) {
    const p = poly([[x - w / 2, y], [x, y - h], [x + w / 2, y]]); c.save(); c.clip(p); tex(c, x - w / 2, y - h, w, h + 1, wall, wcol, w | 0); lightOn(c, x - w / 2, y - h, w, h, .8); if (o.in) o.in(c); c.restore();
    for (const [s, k] of [[-1, .35], [1, 0]]) { const e = o.eave ?? 14, dy = e * h / (w / 2), g = path(q => { q.moveTo(x + s * (w / 2 + e), y + dy); q.lineTo(x, y); q.closePath(); }); const a = [x + s * (w / 2 + e), y + dy], b = [x, y - h - 4]; stroke(c, line(a[0], a[1] + 5, b[0], b[1] + 5), SH, 11, .35); stroke(c, line(a[0], a[1], b[0], b[1]), dim(rcol, k ? .1 : .35), 12); stroke(c, line(a[0], a[1] - 3, b[0], b[1] - 3), lit(rcol, k ? .6 : .25), 4); }
  }
  function pyramid(c, x, y, w, h, col, kind) { under(c, x - w / 2 + 4, y, w - 8, 18, .5); tiles(c, [[x - w / 2, y], [x + w / 2, y], [x + 2, y - h], [x - 2, y - h]], y - h, y, col, kind); c.save(); c.clip(poly([[x, y - h], [x + w / 2, y], [x + w * .12, y]])); box(c, x, y - h, w / 2, h, 'rgba(58,28,38,.24)'); c.restore(); stroke(c, line(x + w * .12, y, x, y - h), lit(col, .5), 2.5, .7); bar(c, x - w / 2 - 3, y - 3, w + 6, 8, dim(col, .4), { sh: 0 }); clay(c, oval(x, y - h - 5, 5, 6), '#E2B25B', { d: 2, g: 0 }); }
  function chimney(c, L, x, y, w, h, kind, col, o = {}) {
    tex(c, x - w / 2, y - h, w, h, kind, col, x | 0); lightOn(c, x - w / 2, y - h, w, h, 1.3); c.fillStyle = 'rgba(58,28,38,.3)'; c.fillRect(x + w * .2, y - h, w * .3, h); bar(c, x - w / 2 - 5, y - h - 5, w + 10, 11, lit(col, .15), { sh: 8 });
    const n = o.pots ?? 2; for (let i = 0; i < n; i++) { const px = x + (i - (n - 1) / 2) * min(20, w / n); clay(c, path(q => { q.moveTo(px - 7, y - h - 4); q.lineTo(px - 5, y - h - 23); q.lineTo(px + 5, y - h - 23); q.lineTo(px + 7, y - h - 4); q.closePath(); }), '#C4714A', { d: 3, g: 0 }); }
    L.smoke.push([x, y - h - (n ? 24 : 6), o.steam || 0, o.k || 1]);
  }

  /* ---------- windows ---------- */
  /* somebody inside, seen from the waist up. Painted into the wall picture: cut by the frame, under the bars, and it costs nothing later */
  function looker(c, L, x, y, w, h) {
    const k = vnoise(x * .37 + 3, y * .23 + 7), m = (abs(Math.round(x * 1.7 + y * 3.1)) * 7 + 3) % 11; if (w < 28 || h < 38 || m > 3 || typeof wear !== 'function') return; const s = min(.84, (h - 8) / 66), i = abs(Math.round(x + y * 2)), l = m % 2 ? patient(1 + i % 13) : wear(['carer', 'toothhealer', 'washer', 'eyehealer'][i % 4], i % 3), kid = (l.s || 1) < .8;
    if (kid && s < .7) return; c.save(); c.translate(x + (k - .5) * max(0, w - 44 * s), y + (kid ? 14 : 27) * s); c.scale(s, s); drawPerson(c, l, { x: 0, y: 0, t: 1, closed: 0, mood: 1, pose: m === 1 ? 'wave' : 'idle', f: k > .5 ? -1 : 1 }); c.restore(); box(c, x - w / 2, y - h, w, h, 'rgba(255,196,120,.16)');
  }
  /* lit rooms behind glass. st: hole arch sash tall wide */
  function win(c, L, x, y, w, h, st, o = {}) {           // x middle, y sill
    const ar = st === 'arch' || st === 'tallarch', F = o.f || '#F3E4C6', r = rng((x * 3 + y * 7) | 0), p = path(q => { const l = x - w / 2; if (ar) { q.moveTo(l, y); q.lineTo(l, y - h + w / 2); q.arc(x, y - h + w / 2, w / 2, PI, 0); q.lineTo(l + w, y); q.closePath(); } else q.roundRect(l, y - h, w, h, st === 'hole' ? 6 : 2); });
    c.save(); c.shadowColor = rgba(SH, .5); c.shadowBlur = 4 * BS; c.shadowOffsetY = 2 * BS; stroke(c, p, F, o.fw || 8); c.restore(); stroke(c, p, lit(F, .6), 2, .8);
    const lamp = o.lit ?? 1; c.fillStyle = o.gallery ? vgrad(c, y - h, y, '#6A4238', '#C98F58') : vgrad(c, y - h, y, mix('#5E7F92', '#FFD58A', lamp), mix('#40647A', '#FFB765', lamp), mix('#35566B', '#E98F52', lamp)); c.fill(p);
    c.save(); c.clip(p);
    if (o.room !== 0 && w > 30) { /* what you see of the room */
      box(c, x - w / 2, y - h * .2, w, h * .2, 'rgba(122,66,46,.35)'); const k = r();
      if (k < .4) { box(c, x - w * .4, y - 20, w * .5, 9, '#FFF8E8'); box(c, x - w * .4, y - 26, 10, 8, '#FFFFFF'); box(c, x - w * .4, y - 12, w * .55, 4, '#8CCDB8'); }
      else if (k < .7) { box(c, x + w * .08, y - h * .55, w * .3, 4, '#8A5638'); for (let i = 0; i < 4; i++) box(c, x + w * (.1 + i * .07), y - h * .55 - 9, w * .05, 9, ['#7FA653', '#FF8F70', '#FFF4E2', '#1F6F8B'][i]); }
      else { c.fillStyle = '#5E8F3A'; for (const a of [-1, 0, 1]) { c.beginPath(); c.ellipse(x + w * .25 + a * 5, y - 20, 3.4, 11, a * .5, 0, TAU); c.fill(); } box(c, x + w * .25 - 6, y - 11, 12, 11, '#C98062'); }
      c.fillStyle = 'rgba(255,250,220,.9)'; c.beginPath(); c.ellipse(x, y - h * .86, 5, 3.4, 0, 0, TAU); c.fill();
    }
    if (w > 26) L.win.push([x - w / 2, y - h, w, h, o.gallery ? 1 : 0]); looker(c, L, x, y, w, h);
    c.restore(); L.panes.push([p, x, y, w, h]);
    /* curtains and bars */
    c.save(); c.clip(p); if (o.cur && st !== 'hole') for (const s of [-1, 1]) { c.fillStyle = hgrad(c, x + s * w / 2, x + s * w * .22, o.cur, lit(o.cur, .45), o.cur); c.beginPath(); c.moveTo(x + s * w / 2, y - h); c.lineTo(x + s * w * .1, y - h); c.quadraticCurveTo(x + s * w * .2, y - h * .5, x + s * w * .4, y); c.lineTo(x + s * w / 2, y); c.fill(); }
    if (st === 'sash' || st === 'tall' || st === 'tallarch') { const n = w > 60 ? 3 : 2, m = st === 'sash' ? 2 : 3; for (let i = 1; i < n; i++) box(c, x - w / 2 + w * i / n - 1.4, y - h, 2.8, h, F); for (let i = 1; i < m; i++) box(c, x - w / 2, y - h * i / m - 1.4, w, 2.8, F); }
    if (st === 'arch' && !o.gallery && w < 60) { box(c, x - 1.4, y - h, 2.8, h, F); }
    c.fillStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.moveTo(x - w * .5, y - h * .4); c.lineTo(x + w * .1, y - h); c.lineTo(x + w * .3, y - h); c.lineTo(x - w * .5, y - h * .05); c.fill(); under(c, x - w / 2, y - h, w, 9, .45); c.restore();
    if (o.sill !== 0) bar(c, x - w / 2 - 7, y, w + 14, 6, F, { sh: 6 });
    if (o.shut) for (const s of [-1, 1]) { const sx = x + s * (w / 2 + 12); box(c, sx - 7, y - h, 15, h, 'rgba(58,28,38,.3)'); c.fillStyle = hgrad(c, sx - 8, sx + 7, lit(o.shut, .3), o.shut); c.fillRect(sx - 8, y - h, 15, h); for (let v = y - h + 5; v < y - 3; v += 5) box(c, sx - 6, v, 11, 1.4, dim(o.shut, .4)); }
    if (o.box) { box(c, x - w / 2, y - 3, w, 8, '#8A5638'); const G = ['#5E8F3A', '#7FAE48']; for (let i = 0; i < w / 5; i++) { c.fillStyle = G[i % 2]; c.beginPath(); c.arc(x - w / 2 + 3 + i * 5, y - 5 - r() * 4, 4, 0, TAU); c.fill(); if (i % 2) { c.fillStyle = [P.coral, '#FFE3A0', '#F2B8C2'][floor(r() * 3)]; c.beginPath(); c.arc(x - w / 2 + 3 + i * 5, y - 8 - r() * 4, 2.6, 0, TAU); c.fill(); } } }
  }
  /* the mark of the place: a flame. It used to be a fire. */
  function flameMark(c, x, y, r, bg = '#12343B', ring = '#FFF4E2') {
    if (bg) { c.fillStyle = bg; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.strokeStyle = ring; c.lineWidth = r * .12; c.beginPath(); c.arc(x, y, r * .86, 0, TAU); c.stroke(); }
    for (const [k, col] of [[1, '#FF8F70'], [.62, '#FFC98A'], [.3, '#FFF8E0']]) { const h = r * 1.15 * k, w = r * .46 * k, b = y + r * .5; c.fillStyle = col; c.beginPath(); c.moveTo(x, b); c.bezierCurveTo(x - w * 1.7, b, x - w * 1.5, b - h * .5, x - w * .3, b - h * .72); c.quadraticCurveTo(x, b - h * .85, x + w * .1, b - h); c.bezierCurveTo(x + w * .5, b - h * .7, x + w * 1.7, b - h * .5, x + w * 1.1, b - h * .16); c.quadraticCurveTo(x + w * .7, b, x, b); c.fill(); }
  }
  function sign(c, x, y, w, h, txt, bg, fg, o = {}) { soft(c, rrect(x - w / 2, y - h / 2, w, h, 6), SH, .5, 5, 0, 4); clay(c, rrect(x - w / 2, y - h / 2, w, h, 6), bg, { d: 4, g: 0 }); if (o.line !== 0) stroke(c, rrect(x - w / 2 + 5, y - h / 2 + 5, w - 10, h - 10, 4), fg, 1.4, .8); c.fillStyle = fg; c.font = `700 ${h * .56}px Fraunces, Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, x, y + h * .04, w - 20); }

  /* ================= the eight stages ================= */
  /* W, D in metres; H inner wall height in px; t wall thickness; hf low front height; door width in m */
  const ST = [
    { w: 0, d: 0 },
    { w: 9, d: 7, H: 128, t: 24, hf: 24, door: 2.4, wall: 'mud', wc: '#C99A66', cap: '#E4C08C', floor: 'earth', fc: '#C69663', up: 200, side: 70 },
    { w: 13, d: 10, H: 136, t: 24, hf: 20, door: 2.8, wall: 'mudbrick', wc: '#DDB684', cap: '#F2D9AC', floor: 'claytile', fc: '#CF9A66', up: 230, side: 40 },
    { w: 18, d: 12, H: 152, t: 24, hf: 26, door: 3.2, wall: 'stone', wc: '#B3A493', cap: '#DCCDB6', floor: 'plank', fc: '#B07B4E', up: 330, side: 70 },
    { w: 22, d: 14, H: 160, t: 26, hf: 30, door: 3.4, wall: 'ashlar', wc: '#E2CFA8', cap: '#F6E8C8', floor: 'flag', fc: '#C9B493', up: 520, side: 60 },
    { w: 28, d: 16, H: 164, t: 26, hf: 30, door: 3.6, wall: 'plaster', wc: '#F0DFBE', cap: '#D98F6C', floor: 'redtile', fc: '#C67F5C', up: 560, side: 60 },
    { w: 36, d: 20, H: 168, t: 26, hf: 30, door: 4.2, wall: 'plaster', wc: '#DDEBDD', cap: '#F2E6CE', floor: 'checker', fc: '#EFE3CB', up: 860, side: 70 },
    { w: 46, d: 26, H: 170, t: 24, hf: 34, door: 5, wall: 'panel', wc: '#F2F4EC', cap: '#FFFFFF', floor: 'terrazzo', fc: '#E9E6DA', up: 1150, side: 60 }
  ];
  const OFF = 20;                                      // side walls lean out this much, like an open doll's house
  const LIVE = {};
  const newL = () => ({ win: [], panes: [], smoke: [], flag: [], clock: [], lamp: [], lift: [], heli: [], spin: [], water: [] });

  /* ---------- floors ---------- */
  function floorTex(c, x, y, w, h, kind, col, seed = 1) {
    const r = rng(seed + (w | 0) * 3); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); box(c, x, y, w, h, col);
    if (kind === 'earth') { blotch(c, x, y, w, h, col, w * h / 1500, .16); for (let i = 0; i < w * h / 380; i++) { const u = x + r() * w, v = y + r() * h, a = r() * 3; stroke(c, line(u, v, u + cos(a) * 9, v + sin(a) * 5), r() > .4 ? '#F0D795' : '#8F6238', 1.2, .55); } }
    else if (kind === 'plank') { const bh = 21; for (let v = y, j = 0; v < y + h; v += bh, j++) { let u = x - r() * 120; while (u < x + w) { const l = 130 + r() * 110, k = (r() - .5) * .42; box(c, u, v, l - 1.6, bh - 1.6, k > 0 ? lit(col, k) : dim(col, -k)); box(c, u, v, l - 1.6, 1.3, 'rgba(255,238,200,.3)'); for (let q = 0; q < 2; q++) stroke(c, line(u + 5, v + 5 + r() * 11, u + l * .5, v + 3 + r() * 14, u + l - 6, v + 5 + r() * 11), dim(col, .5), .8, .25); c.fillStyle = 'rgba(50,26,28,.5)'; c.fillRect(u + 4, v + 9, 2, 2); u += l; } } box(c, x, y, w, 0, col); }
    else if (kind === 'claytile') blocks(c, x, y, w, h, col, 44, 40, { seed, v: .16, gap: 2.4, mortar: .2, round: 4 });
    else if (kind === 'flag') blocks(c, x, y, w, h, col, 62, 42, { seed, v: .17, gap: 2.4, mortar: .28, round: 6, wild: .6, alt: ['#B9A78C', .12] });
    else if (kind === 'redtile') { const a = 34, b = 31; for (let v = y, j = 0; v < y + h; v += b, j++) for (let u = x, i = 0; u < x + w; u += a, i++) { const k = (r() - .5) * .2, q = (i + j) % 2 ? '#D9A078' : col; box(c, u, v, a - 1.4, b - 1.4, k > 0 ? lit(q, k) : dim(q, -k)); } }
    else if (kind === 'checker') { const a = 40, b = 37; for (let v = y, j = 0; v < y + h; v += b, j++) for (let u = x, i = 0; u < x + w; u += a, i++) { const k = (r() - .5) * .1, q = (i + j) % 2 ? mix(col, seed % 3 === 1 ? '#8CCDB8' : seed % 3 === 2 ? '#E7A98A' : '#8FB3BE', .5) : col; box(c, u, v, a - 1.2, b - 1.2, k > 0 ? lit(q, k) : dim(q, -k)); box(c, u, v, a - 1.2, 1.4, 'rgba(255,255,255,.35)'); } }
    else if (kind === 'terrazzo') { for (let i = 0; i < w * h / 150; i++) { c.fillStyle = [rgba('#8CCDB8', .5), rgba('#C9B9A0', .55), rgba('#FF8F70', .25), rgba('#FFFFFF', .8), rgba('#8FA3A8', .4)][i % 5]; c.fillRect(x + r() * w, y + r() * h, 1.5 + r() * 3.4, 1.2 + r() * 2.4); } for (let u = x; u < x + w; u += 112) box(c, u, y, 1.3, h, 'rgba(90,110,112,.22)'); for (let v = y; v < y + h; v += 104) box(c, x, v, w, 1.3, 'rgba(90,110,112,.22)'); }
    c.restore();
  }
  const GEO = n => { const S = ST[n], W = S.w * M, D = S.d * MY; return { S, W, D, x0: -W / 2, x1: W / 2, yN: -D / 2, yS: D / 2 }; };
  const roomsOf = n => (typeof STAGES !== 'undefined' && STAGES[n] && roomsFrom(STAGES[n], n)) || ROOMS0[n] || [];
  /* rooms if the plan has none: [id, x0, y0, x1, y1] in metres from the centre */
  const ROOMS0 = { 2: [['r1', 2, -5, 6.5, -1]], 3: [], 4: [], 5: [], 6: [], 7: [] };
  const DW = 1.7;                                       // width of a room door, metres
  const RF = { 2: ['claytile', '#E2BC88'], 3: ['flag', '#C6B69C'], 4: ['claytile', '#E6CFA2'], 5: ['checker', '#F1E2C4'], 6: ['claytile', '#F3EEDD'], 7: ['terrazzo', '#F2F4EC'] };
  let roomsFrom = (S, n) => S.rooms && S.rooms.filter(r => !r.out).map(r => { const x0 = r.x - CX, y0 = r.y - CY, x1 = x0 + r.w, y1 = y0 + r.d, doors = (r.door ? [r.door] : []).map(([a, b]) => { const X = a - CX, Y = b - CY, side = abs(Y - y1) < .2 ? 's' : abs(Y - y0) < .2 ? 'n' : abs(X - x0) < .2 ? 'w' : 'e'; return { side, at: side === 's' || side === 'n' ? X : Y, w: DW }; }), f = RF[n] || []; return { id: r.id, x0, y0, x1, y1, doors, open: r.open, floor: f[0], col: f[1], seed: r.id.length }; });
  const outRooms = n => typeof STAGES !== 'undefined' && STAGES[n] ? STAGES[n].rooms.filter(r => r.out) : [];

  /* the stones of the first fire stay in every floor; later, lines on the floor lead to the rooms */
  function fireRing(c, n, rooms) {
    if (n < 2) return; const rx = [0, 0, 128, 158, 196, 214, 262, 318][n], ry = rx * .56, y0 = 26;
    /* a carpet or a row of slabs from the door to the fire, and a mat of colour under each group of beds */
    const yS = ST[n].d / 2 * MY, st = typeof STAGES !== 'undefined' && STAGES[n], rw = [0, 0, 0, 58, 66, 62, 84, 96][n], col = [0, 0, 0, '#8D9A93', '#C9A878', '#3F7F74', '#F2E3C6', '#FFD9C4'][n];
    if (st && st.beds && n > 3) { const G = []; for (const [bx, by] of st.beds) { const x = (bx - CX) * M, y = (by - CY) * MY, q = G.find(a => x > a[0] - 170 && x < a[2] + 170 && y > a[1] - 190 && y < a[3] + 190); if (q) { q[0] = min(q[0], x); q[1] = min(q[1], y); q[2] = max(q[2], x); q[3] = max(q[3], y); } else G.push([x, y, x, y]); } for (const a of G) { const p = rrect(a[0] - 84, a[1] - 62, a[2] - a[0] + 168, a[3] - a[1] + 122, 14); c.fillStyle = rgba([0, 0, 0, 0, '#6F9A6A', '#2F6F68', '#F0A08A', '#8FD0C6'][n], n > 5 ? .3 : .24); c.fill(p); stroke(c, rrect(a[0] - 77, a[1] - 55, a[2] - a[0] + 154, a[3] - a[1] + 108, 10), n > 5 ? '#FFFFFF' : '#FFF0D0', 3, .55); } }
    if (rw) { const y = y0 + ry * .8, h = yS - y; if (n < 5) { const r = rng(5); for (let v = y; v < yS - 6; v += 31) for (let i = 0; i < 2; i++) clay(c, rrect(-rw + i * rw + 2 + r() * 3, v, rw - 6 + r() * 3, 28, 7), mix(col, r() > .5 ? '#FFF4E2' : '#7A6A60', r() * .2), { d: 3, g: 0 }); } else { soft(c, rrect(-rw, y, rw * 2, h, 3), '#42222c', .3, 4); box(c, -rw, y, rw * 2, h, col); for (const u of [-1, 1]) { box(c, u * (rw - 9) - 2.5, y, 5, h, n > 5 ? P.coral : '#E9C46A'); if (n > 5) box(c, u * (rw - 19) - 1.5, y, 3, h, '#5FA8A0'); } if (n > 5) for (let v = yS - 40; v > y + 60; v -= 74) { const q = path(p => { p.moveTo(-20, v + 8); p.lineTo(0, v - 10); p.lineTo(20, v + 8); }); stroke(c, q, P.coral, 7, .45); } else for (let v = y + 24; v < yS; v += 46) stroke(c, poly([[0, v - 12], [12, v], [0, v + 12], [-12, v]]), '#E9C46A', 2.4, .6); } }
    if (n > 5) rooms.forEach((r, i) => { const d = (r.doors || [])[0]; if (!d || !ACC[r.id]) return; const X = (d.side === 's' ? d.at : d.side === 'w' ? r.x0 : r.x1) * M, Y = (d.side === 's' ? r.y1 : d.at) * MY, u = i % 4, k = d.side === 's' ? 22 + u * 12 : 0, s = X < 0 ? -1 : 1, gx = s * (rx + 44 + u * 12); const p = path(q => { q.moveTo(X, Y); q.lineTo(X, Y + k); q.lineTo(gx, Y + k); q.lineTo(gx, y0 + (u - 1.5) * 13); q.lineTo(s * rx * .9, y0 + (u - 1.5) * 13); }); c.save(); c.lineJoin = 'round'; c.strokeStyle = rgba(ACC[r.id], .8); c.lineWidth = 6; c.stroke(p); c.restore(); });
    c.fillStyle = [0, 0, '#C98F62', '#A39386', '#E2CFA8', '#EBD0A8', '#DCE9E2', '#F6EBD6'][n]; c.beginPath(); c.ellipse(0, y0, rx, ry, 0, 0, TAU); c.fill(); if (n > 5) for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? rgba('#FF8F70', .35) : rgba('#FFC98A', .4); c.beginPath(); c.moveTo(0, y0); c.ellipse(0, y0, rx * .82, ry * .82, 0, i / 16 * TAU, (i + 1) / 16 * TAU); c.fill(); }
    const r = rng(8), m = 22 + n * 4; for (let ring = 0; ring < (n > 3 ? 2 : 1); ring++) for (let i = 0; i < m; i++) { const a = (i + ring * .5) / m * TAU, k = 1 - ring * .11, w = PI * rx / m * .8, col = ['#A8968A', '#8A7875', '#B9A48C', '#9A8580'][floor(r() * 4)]; c.save(); c.translate(cos(a) * rx * k, y0 + sin(a) * ry * k); c.rotate(Math.atan2(cos(a) * ry, -sin(a) * rx)); c.fillStyle = dim(col, .35); c.beginPath(); c.roundRect(-w, -7, w * 2, 16, 7); c.fill(); c.fillStyle = lit(col, n > 4 ? .3 : .1); c.beginPath(); c.roundRect(-w, -8, w * 2, 14, 7); c.fill(); c.fillStyle = 'rgba(255,248,226,.35)'; c.fillRect(-w * .6, -6, w, 2); c.restore(); }
  }
  /* ---------- the shell: floor, back wall, side walls ---------- */
  function shell(c, g, n, o = {}) {
    const { S, W, D, x0, x1, yN, yS } = g, H = S.H, t = S.t;
    /* shade the house throws to the lower right */
    c.save(); c.filter = 'none'; const sp = poly([[x1 - 10, yN - 20], [x1 + OFF + t + 60, yN + 40], [x1 + t + 60, yS + 34], [x0 + 20, yS + 34], [x0 - t, yS - 10]]); soft(c, sp, '#42222c', .42, 16); c.restore();
    /* foundation */
    clay(c, rrect(x0 - t - 6, yN - 10, W + t * 2 + 12, D + 24, n === 1 ? 60 : 8), n > 5 ? '#D9D3C4' : n > 2 ? '#A99C8C' : '#B08558', { d: 6, g: 0 });
    if (o.small) { const r = rng(W | 0), k = n > 4 ? '#D6CBB6' : '#D3B88E'; for (let i = 0; i < 46; i++) { const u = i < 30 ? lerp(x0 - 50, x1 + 60, (i % 15) / 14) : -34 + (i % 3) * 34, v = i < 30 ? yS + 32 + floor(i / 15) * 24 : yS + 78 + floor((i - 30) / 3) * 23; clay(c, rrect(u - 17 + r() * 5, v - 10 + r() * 4, 33 + r() * 7, 21, 7), r() > .5 ? k : dim(k, .1), { d: 3, g: 0 }); } }
    floorTex(c, x0 - 2, yN, W + 4, D, S.floor, S.fc, n); if (o.small && n > 2) { const ac = ACC[g.h.id] || ACC[g.h.kind] || P.coral; c.save(); c.globalAlpha = .26; box(c, x0, yN, W, D, ac); c.restore(); clay(c, rrect(-W * .3, yS - 64, W * .6, 44, 7), ac, { d: 5 }); stroke(c, rrect(-W * .3 + 6, yS - 58, W * .6 - 12, 32, 4), '#FFF4E2', 2.4, .8); }
    if (o.rooms) for (const r of o.rooms) roomFloor(c, r, n);
    if (!o.small) fireRing(c, n, o.rooms || []);
    /* light: bright upper left, shade along the walls, sun through the windows */
    c.fillStyle = hgrad(c, x0, x0 + min(150, W * .25), rgba(SH, .4), rgba(SH, 0)); c.fillRect(x0, yN, min(150, W * .25), D); c.fillStyle = vgrad(c, yN, yN + 74, rgba(SH, .42), rgba(SH, 0)); c.fillRect(x0, yN, W, 74); c.fillStyle = vgrad(c, yS - 90, yS, rgba('#FFE7B8', 0), rgba('#FFE7B8', .22)); c.fillRect(x0, yS - 90, W, 90);
    if (S.floor !== 'earth') grain(c, x0, yN, W, D, .22);
    /* back wall */
    const bw = poly([[x0, yN], [x1, yN], [x1 + OFF, yN - H], [x0 - OFF, yN - H]]); c.save(); c.clip(bw); tex(c, x0 - OFF, yN - H, W + OFF * 2, H, S.wall, S.wc, n); inside(c, g, n, o); if (o.rooms && n > 1) for (const r of o.rooms) if (abs(r.y0 + S.d / 2) < .3 && ACC[r.id]) { const a = r.x0 * M, w = (r.x1 - r.x0) * M, hh = n < 3 ? 36 : n < 5 ? 50 : n < 7 ? 64 : 50; c.save(); c.globalAlpha = .5; box(c, a, yN - hh, w, hh, ACC[r.id]); c.restore(); bar(c, a, yN - hh - 3, w, 5, ACC[r.id], { sh: 3 }); for (const x of [a, a + w]) post(c, x, yN - H, yN, 13, n < 3 ? '#E8C795' : n < 5 ? '#D9C49C' : '#FFFFFF'); } lightOn(c, x0 - OFF, yN - H, W + OFF * 2, H, .7); under(c, x0 - OFF, yN - H, W + OFF * 2, 40, .5); c.restore();
    bar(c, x0, yN - 9, W, 9, n > 4 ? '#8E6A52' : dim(S.wc, .3), { sh: 6 });
    side(c, g, -1); side(c, g, 1);
  }
  /* side wall, cut down towards the front so that the room is open */
  function side(c, g, s) {
    const { S, x0, x1, yN, yS, D } = g, H = S.H, hf = S.hf, t = S.t, x = s < 0 ? x0 : x1, yc = yN + D * .24, ym = yN + D * .62, off = h => OFF * h / H * s, h2 = lerp(H, hf, .72);
    const top = [[x + off(H), yN - H], [x + off(H), yc - H], [x + off(h2), ym - h2], [x + off(hf), yS - hf]];
    const inn = poly([[x, yN], ...top, [x, yS]]); c.save(); c.clip(inn); box(c, x - 40, yN - H, 80, D + H, s < 0 ? dim(S.wc, .34) : lit(S.wc, .12)); if (S.wall !== 'panel' && S.wall !== 'plaster') for (let y = yN - H; y < yS; y += 17) box(c, x - 40, y, 80, 1.6, rgba(dim(S.wc, .7), .3)); c.restore();
    const cap = poly([...top, ...top.slice().reverse().map((q, i) => [q[0] + s * t, q[1]])]); c.save(); c.shadowColor = rgba(SH, .4); c.shadowBlur = 5 * BS; c.shadowOffsetX = 2 * BS; c.fillStyle = S.cap; c.fill(cap); c.restore(); c.save(); c.clip(cap); if (S.wall === 'mudbrick' || S.wall === 'stone' || S.wall === 'ashlar') { for (let y = yN - H; y < yS; y += 24) box(c, x - 70, y, 140, 2, rgba(dim(S.cap, .6), .35)); } c.restore(); stroke(c, cap, lit(S.cap, .6), 1.6, .8);
    /* the end of the wall that faces us */
    const fx = s < 0 ? x + off(hf) - t : x + off(hf); tex(c, fx, yS - hf, t, hf, S.wall === 'plaster' ? (g.n === 5 ? 'brick' : 'ashlar') : S.wall, S.wall === 'plaster' ? (g.n === 5 ? '#B4583E' : '#E6D8BC') : S.wc, 5);
  }
  /* low front with a door opening. returns parts */
  function frontWall(c, g, n) {
    const { S, W, x0, x1, yS } = g, t = S.t, hf = S.hf, dw = S.door * M / 2, k = S.wall === 'plaster' ? (n === 5 ? 'brick' : 'ashlar') : S.wall, col = S.wall === 'plaster' ? (n === 5 ? '#B4583E' : '#E6D8BC') : S.wc;
    const gates = !g.h && typeof STAGES !== 'undefined' && STAGES[n] && STAGES[n].gates || [], cuts = [[-dw, dw], ...gates.map(q => [(q[0] - CX - q[2] / 2) * M, (q[0] - CX + q[2] / 2) * M])].sort((a, b) => a[0] - b[0]), SEG = []; let at0 = x0 - t; for (const [a, b] of cuts) { SEG.push([at0, a]); at0 = b; } SEG.push([at0, x1 + t]);
    for (const [a, b] of SEG) { const w = b - a; soft(c, rrect(a, yS - 6, w, 14, 5), '#42222c', .5, 6, 3, 5); tex(c, a, yS - hf, w, hf + 4, k, col, n); lightOn(c, a, yS - hf, w, hf + 4); c.fillStyle = S.cap; c.beginPath(); c.roundRect(a - 2, yS - hf - 13, w + 4, 16, n < 3 ? 7 : 2); c.fill(); box(c, a, yS - hf - 13, w, 2.4, lit(S.cap, .7)); under(c, a, yS - hf + 3, w, 9, .4);
      if (n >= 3) for (let x = a + 60; x < b - 40; x += n > 5 ? 168 : 124) { /* flower boxes or bushes along the front */ bush(c, x + 12, yS + 6, n, x | 0); } }
    for (const [a, b] of cuts) { doorPost(c, a, yS + 3, n, -1); doorPost(c, b, yS + 3, n, 1); }
  }
  function bush(c, x, y, n, seed) { const r = rng(seed); c.fillStyle = 'rgba(66,34,44,.28)'; c.beginPath(); c.ellipse(x + 4, y + 3, 30, 8, 0, 0, TAU); c.fill(); if (n > 5) { clay(c, rrect(x - 26, y - 13, 52, 16, 4), n > 6 ? '#DDE3DC' : '#C98062', { d: 4, g: 0 }); y -= 11; } for (let i = 0; i < 15; i++) { const a = r() * PI, k = r() * 22; c.fillStyle = mix('#4F7A2E', '#A9C95E', r() * .8); c.beginPath(); c.ellipse(x + cos(a) * k * 1.1, y - 3 - sin(a) * k * .7, 7, 5.5, r() * 3, 0, TAU); c.fill(); } for (let i = 0; i < 6; i++) { c.fillStyle = [P.coral, '#FFE3A0', '#F2B8C2', '#FFF4E2'][(seed + (i >> 1)) % 4]; c.beginPath(); c.arc(x - 20 + r() * 40, y - 6 - r() * 12, 2.7, 0, TAU); c.fill(); } }
  function doorPost(c, x, y, n, s) {
    if (n === 1) { PR.woodPole(c, x, y + 4, x + s * 3, y - 74, 13, '#8B5E3C'); for (let i = 0; i < 3; i++) stroke(c, line(x - 7, y - 60 + i * 5, x + 8, y - 58 + i * 5), '#E8D3A6', 2.6); return; }
    const col = [0, 0, '#E8C795', '#9A6B45', '#EBD9B4', '#C2694A', '#F0E4CC', '#F6F7F2'][n], h = [0, 0, 66, 84, 84, 84, 92, 74][n], w = n === 3 ? 18 : 26;
    soft(c, oval(x + 4, y + 2, w * .8, 7), '#42222c', .5, 5); if (n === 5) { tex(c, x - w / 2, y - h, w, h, 'brick', '#B4583E', 3); lightOn(c, x - w / 2, y - h, w, h, 1.4); } else post(c, x, y - h, y + 3, w, col);
    bar(c, x - w / 2 - 5, y - h - 6, w + 10, 10, lit(col, .3), { sh: 6 }); bar(c, x - w / 2 - 4, y - 8, w + 8, 11, dim(col, .1), { sh: 0 });
    if (n === 2) { c.save(); c.setLineDash([6, 3]); stroke(c, line(x - w / 2, y - h + 16, x + w / 2, y - h + 16), '#2F86A3', 5); c.restore(); clay(c, oval(x, y - h - 14, 10, 9), '#3E9DB6', { d: 4, g: 0 }); }
    else if (n > 2) { const ly = y - h - 7; if (n < 6) { clay(c, rrect(x - 7, ly - 21, 14, 21, 3), '#FFD98A', { d: 3, g: 0, hi: 1 }); bar(c, x - 9, ly - 25, 18, 5, '#5B3B2A', { sh: 0 }); bar(c, x - 9, ly - 3, 18, 4, '#5B3B2A', { sh: 0 }); } else clay(c, oval(x, ly - 11, 12, 12), '#FFF3C8', { d: 4, g: 0, hi: 1 }); }
  }
  /* ---------- the inner side of the back wall ---------- */
  function sun(c, x, y, w, h, ar, F, o = {}) {          // a window seen from inside: sky and light
    const p = path(q => { const l = x - w / 2; if (ar) { q.moveTo(l, y); q.lineTo(l, y - h + w / 2); q.arc(x, y - h + w / 2, w / 2, PI, 0); q.lineTo(l + w, y); q.closePath(); } else q.roundRect(l, y - h, w, h, 3); });
    stroke(c, p, dim(F, .3), 11, .5); stroke(c, p, F, 8); c.fillStyle = vgrad(c, y - h, y, '#8CC6DA', '#D9EFE4', '#F4F1C8'); c.fill(p); c.save(); c.clip(p); c.fillStyle = '#A9C66E'; c.beginPath(); c.ellipse(x - w * .3, y + 4, w * .6, h * .24, 0, 0, TAU); c.ellipse(x + w * .4, y + 6, w * .5, h * .3, 0, 0, TAU); c.fill(); const n = max(1, Math.round(w / 26)); for (let i = 1; i < n; i++) box(c, x - w / 2 + w * i / n - 1.3, y - h, 2.6, h, F); if (h > 40) for (let i = 1; i < 3; i++) box(c, x - w / 2, y - h * i / 3 - 1.2, w, 2.4, F); c.restore(); if (o.sill !== 0) bar(c, x - w / 2 - 6, y, w + 12, 6, lit(F, .2), { sh: 5 });
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,238,180,.13)'; c.fill(poly([[x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2 + 46, y + 60], [x - w / 2 + 16, y + 60]])); c.restore();
  }
  function wallShelf(c, x, y, w, seed, st) { const r = rng(seed); under(c, x - w / 2, y + 4, w, 14, .4); for (let u = x - w / 2 + 9; u < x + w / 2 - 6; u += 13 + r() * 5) { if (st > 4) { const h = 11 + r() * 9, C = ['#8A5A2E', '#4E7F68', '#EFE7D2', '#2F6F8B', '#C98A3E'][floor(r() * 5)]; c.fillStyle = C; c.beginPath(); c.roundRect(u - 4.5, y - h, 9, h, 2); c.fill(); box(c, u - 2.4, y - h - 4, 4.8, 5, lit(C, .3)); box(c, u - 4.5, y - h * .62, 9, h * .32, '#FFF6E0'); box(c, u - 3.4, y - h + 1, 1.6, h - 2, 'rgba(255,255,255,.4)'); } else if (r() < .2) PR.leaf(c, u, y, 0, '#7FAE48', .9); else PR.jar(c, u, y, .9 + r() * .4, PR.jarC[floor(r() * 7)], r() > .5 ? '#7FA653' : 0); } bar(c, x - w / 2, y, w, 6, st > 5 ? '#D9E4DE' : P.wood, { sh: 3 }); }
  function hang(c, x, y, n, seed) { const r = rng(seed); stroke(c, line(x - n * 9, y, x, y + 5, x + n * 9, y), '#6B432E', 2.4); for (let i = 0; i < n; i++) { const u = x + (i - (n - 1) / 2) * 17, h = 20 + r() * 9, col = ['#7FA04A', '#A3A14F', '#8F9A5E', '#C7A0C4'][floor(r() * 4)]; for (let k = -2; k < 3; k++) { c.fillStyle = mix(col, k % 2 ? '#3F5A2E' : '#EEE0A0', .22); c.beginPath(); c.ellipse(u + k * 2.8, y + h * .75, 3, h * .5, k * -.14, 0, TAU); c.fill(); } stroke(c, line(u - 3, y + 8, u + 3, y + 8), '#E8D3A6', 2.6); } }
  function innerDoor(c, x, y, w, h, col) { box(c, x - w / 2 - 7, y - h - 7, w + 14, h + 7, dim(col, .35)); c.fillStyle = hgrad(c, x - w / 2, x + w / 2, lit(col, .25), col); c.fillRect(x - w / 2, y - h, w, h); for (const [a, b] of [[.08, .4], [.54, .4]]) { c.fillStyle = rgba(dim(col, .5), .45); c.fillRect(x - w * .34, y - h + h * a, w * .68, h * b * .92); c.fillStyle = rgba(lit(col, .4), .5); c.fillRect(x - w * .34, y - h + h * a + h * b * .92 - 2, w * .68, 2); } clay(c, oval(x + w * .34, y - h * .46, 3, 3), '#E2B25B', { d: 1, g: 0 }); }
  function inside(c, g, n, o) {
    const { S, W, x0, x1, yN } = g, H = S.H, T = yN - H, small = o.small, mid = small ? 1e9 : 0, r = rng(n * 13 + (W | 0));
    if (n === 1) { /* clay with a painted band, two peep holes */
      for (let x = x0; x < x1; x += 27) { c.fillStyle = '#A4432E'; c.beginPath(); c.moveTo(x, yN - 26); c.lineTo(x + 13, yN - 44); c.lineTo(x + 26, yN - 26); c.fill(); } stroke(c, line(x0, yN - 22, x1, yN - 22), '#A4432E', 3); stroke(c, line(x0, yN - 48, x1, yN - 48), '#F2DDB0', 3);
      for (const x of [-150, 150]) { c.fillStyle = '#6E4433'; c.beginPath(); c.arc(x, yN - 74, 17, 0, TAU); c.fill(); c.fillStyle = vgrad(c, yN - 90, yN - 58, '#8CC6DA', '#F4F1C8'); c.beginPath(); c.arc(x + 1.5, yN - 72, 13, 0, TAU); c.fill(); } for (const x of [-228, -76, 76, 228]) PR.woodPole(c, x, yN + 3, x * 1.03, T - 5, 12, '#8B5E3C'); hang(c, 0, T + 26, 7, 4); return; }
    if (n === 2) { c.save(); c.setLineDash([14, 4]); stroke(c, line(x0, yN - 40, x1, yN - 40), '#2F86A3', 7); c.lineDashOffset = 9; stroke(c, line(x0, yN - 40, x1, yN - 40), '#8FD0DA', 2); c.restore(); box(c, x0 - 30, yN - 36, W + 60, 36, rgba('#B5694A', .3)); for (let x = x0 + 14; x < x1; x += 46) clay(c, oval(x, T + 15, 6.5, 6), P.wood, { d: 3, g: 0 });
      for (const x of small ? [-W * .3, W * .3] : [-W * .37, -W * .13, W * .13, W * .37]) sun(c, x, yN - 60, 34, 46, 1, '#F2D9AC'); if (!small) { wallShelf(c, -W * .25, yN - 62, 84, 5, n); hang(c, 0, T + 28, 5, 9); wallShelf(c, W * .25, yN - 62, 84, 8, n); } return; }
    if (n === 3) { box(c, x0 - 30, yN - 50, W + 60, 50, 'rgba(94,61,42,.0)'); tex(c, x0 - 30, yN - 52, W + 60, 52, 'plank', '#94623F', 3); bar(c, x0 - 30, yN - 57, W + 60, 8, '#7A4F36');
      for (let x = x0 + 4; x <= x1 + 1; x += (W - 8) / (small ? 2 : 6)) { post(c, x, T, yN, 17, '#7F5237'); stroke(c, line(x, yN - H + 60, x + 34, T + 6), '#7F5237', 11); stroke(c, line(x, yN - H + 60, x - 34, T + 6), '#7F5237', 11); } bar(c, x0 - 30, T, W + 60, 15, '#8B5E3C');
      const k = (W - 8) / 6; if (small) sun(c, 0, yN - 72, 50, 54, 0, '#8B5E3C'); else for (const i of [.5, 5.5, 1.5, 4.5]) { if (i === 1.5 || i === 4.5) wallShelf(c, x0 + k * i, yN - 74, k - 34, i * 7 | 0, n); else sun(c, x0 + k * i, yN - 70, 62, 50, 0, '#8B5E3C'); } if (!small) { hang(c, x0 + k * 1.5, T + 26, 7, 3); hang(c, x0 + k * 4.5, T + 26, 7, 6); chimneyBreast(c, 0, yN, 190, H, n); } return; }
    if (n === 4) { const k = small ? W / 2 : W / 8; box(c, x0 - 30, yN - 30, W + 60, 30, rgba('#8A6B45', .35)); for (let i = 0; i < (small ? 2 : 8); i++) { const x = x0 + k * (i + .5), w = k * .78; if (!small && (i === 3 || i === 4)) continue; const p = path(q => { q.moveTo(x - w / 2, yN); q.lineTo(x - w / 2, T + 24 + w / 2); q.arc(x, T + 24 + w / 2, w / 2, PI, 0); q.lineTo(x + w / 2, yN); q.closePath(); }); c.save(); c.clip(p); box(c, x - w / 2, T, w, H, '#F1E3C6'); inner(c, p, SH, .5, 9, 3, 8); c.restore(); stroke(c, p, '#F8ECD0', 6); if (i % 2 || small) { wallShelf(c, x, yN - 66, w - 24, i + 3, n); wallShelf(c, x, yN - 38, w - 24, i + 13, n); } else sun(c, x, yN - 52, w * .52, 74, 1, '#F8ECD0'); }
      for (let i = 0; i <= (small ? 2 : 8); i++) if (i !== 4 || small) column(c, x0 + k * i, yN, H - 40, 15, '#EBD9B4'); if (!small) chimneyBreast(c, 0, yN, 230, H, n); return; }
    /* 5..7: painted lower wall, tall windows, cupboards, doors */
    const low = ['#8FB6A6', '#6FA99B', '#BFD8D2'][n - 5], hi = ['#F3E5C8', '#F1EFDC', '#F4F6F0'][n - 5]; box(c, x0 - 30, T, W + 60, H, hi);
    if (n < 7) { box(c, x0 - 30, yN - 64, W + 60, 64, low); for (let x = x0 - 20; x < x1 + 20; x += 21) for (let y = 0; y < 3; y++) { c.fillStyle = (x / 21 | 0) + y & 1 ? rgba('#FFFFFF', .1) : rgba('#1F4A44', .07); c.fillRect(x + 1, yN - 63 + y * 21, 19.5, 19.5); } bar(c, x0 - 30, yN - 70, W + 60, 8, n === 5 ? '#8E6A52' : '#F2E6CE'); } else { box(c, x0 - 30, yN - 50, W + 60, 50, low); box(c, x0 - 30, yN - 56, W + 60, 5, '#FF8F70'); }
    bar(c, x0 - 30, T, W + 60, 12, n === 5 ? '#8E6A52' : '#FFFFFF');
    const k = 118, m = Math.max(1, Math.round(W / k)), kk = W / m; for (let i = 0; i < m; i++) { const x = x0 + kk * (i + .5), q = small ? [0, 1][i % 2] : [0, 2, 0, 1][i % 4]; if (!small && n < 7 && abs(x) < 130) continue; const F = n === 5 ? '#FFF6E2' : '#FFFFFF';
      if (q === 0) sun(c, x, yN - 78, n > 6 ? 92 : 48, n > 6 ? 60 : 68, n === 5, F); else if (q === 1) { box(c, x - 40, yN - 128, 80, 52, n > 6 ? '#FFFFFF' : '#A77650'); under(c, x - 40, yN - 76, 80, 9, .4); wallShelf(c, x, yN - 104, 70, i + 3, n); wallShelf(c, x, yN - 81, 70, i + 9, n); c.save(); c.globalAlpha = .2; box(c, x - 38, yN - 126, 36, 48, '#DDF3F4'); c.restore(); } else innerDoor(c, x, yN, 58, 108, n > 6 ? '#5FA8A0' : n === 6 ? '#D9785A' : '#7A5540'); }
    if (!small && n < 7) chimneyBreast(c, 0, yN, 240, H, n);
  }
  function chimneyBreast(c, x, y, w, H, n) { const k = n === 3 ? 'stone' : n === 4 ? 'ashlar' : 'brick', col = n === 3 ? '#9C8C80' : n === 4 ? '#D9C49C' : '#B4583E'; box(c, x - w / 2 - 6, y - H, w + 16, H, 'rgba(58,28,38,.3)'); tex(c, x - w / 2, y - H, w, H, k, col, 4); lightOn(c, x - w / 2, y - H, w, H, 1.2); bar(c, x - w / 2 - 12, y - 104, w + 24, 13, n === 3 ? '#8B5E3C' : '#F0E0BC'); wallShelf(c, x, y - 109, w - 20, n + 20, n); const p = path(q => { q.moveTo(x - 62, y); q.lineTo(x - 62, y - 46); q.quadraticCurveTo(x, y - 104, x + 62, y - 46); q.lineTo(x + 62, y); q.closePath(); }); stroke(c, p, lit(col, .3), 9); c.fillStyle = vgrad(c, y - 90, y, '#2A1720', '#5A2A24', '#C85A2C'); c.fill(p); for (let i = 0; i < 5; i++) { c.fillStyle = ['#5E3628', '#7A4632'][i % 2]; c.beginPath(); c.roundRect(x - 40 + i * 12, y - 12 - (i % 2) * 8, 34, 9, 4); c.fill(); } }

  /* ---------- above the back wall: what makes it big. pass: 'wall' or 'roof' ---------- */
  const FAC = {
    1(c, g, L, pass) { if (pass !== 'roof') return; const { x0, x1, yN, S } = g, T = yN - S.H;
      for (const [a, b] of [[-34, 30], [30, -26], [2, 6]]) PR.woodPole(c, a * 2.2, T - 120, b, T - 196, 9, '#7A4F36');
      PR.thatch(c, [[x0 - 74, T + 34], [x0 - 60, T - 4], [x0 + 24, T - 74], [-74, T - 146], [0, T - 166], [74, T - 146], [x1 - 24, T - 74], [x1 + 60, T - 4], [x1 + 74, T + 34], [x1 - 60, T + 36], [0, T + 26], [x0 + 60, T + 36]], '#D0A552', 5, 1500);
      for (const [k, w] of [[.32, 6], [.66, 6]]) { const y = lerp(T + 16, T - 150, k), u = lerp(W1(g) / 2 + 40, 60, k); stroke(c, line(-u, y + 14, 0, y - 6, u, y + 14), '#8F6238', w, .7); stroke(c, line(-u, y + 11, 0, y - 9, u, y + 11), '#F0D795', 2, .8); }
      /* smoke hole */ c.fillStyle = '#4A2A26'; c.beginPath(); c.ellipse(0, T - 148, 34, 13, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,140,60,.45)'; c.beginPath(); c.ellipse(0, T - 144, 24, 7, 0, 0, TAU); c.fill(); stroke(c, oval(0, T - 148, 36, 14), '#E8C87C', 7); L.smoke.push([0, T - 152, 0, 1.5]);
    },
    2(c, g, L, pass) { const { x0, x1, yN, S, W } = g, T = yN - S.H, C = S.wc;
      if (pass === 'wall') { const X0 = x0 - OFF - S.t, X1 = x1 + OFF + S.t; soft(c, rrect(X0, T - 40, X1 - X0, 50, 5), SH, .4, 8, 0, 4);
        /* roof terrace */ box(c, X0, T - 66, X1 - X0, 60, lit(C, .32)); blotch(c, X0, T - 66, X1 - X0, 60, C, 60, .2);
        /* upper rooms */ const ux = x0 + 6, uw = W * .47, uh = 112; tex(c, ux, T - 40 - uh, uw, uh, 'mudbrick', lit(C, .06), 7); lightOn(c, ux, T - 40 - uh, uw, uh, 1); under(c, ux + 8, T - 40, uw + 26, 16, .45); for (const [i, x] of [.2, .5, .8].entries()) win(c, L, ux + uw * x, i === 1 ? T - 40 : T - 66, i === 1 ? 44 : 32, i === 1 ? 76 : 44, 'arch', { f: '#F6E2B8', sill: i === 1 ? 0 : 1, cur: i === 1 ? '#3E8FA8' : 0 }); for (let x = ux + 18; x < ux + uw - 6; x += 32) { clay(c, oval(x, T - 40 - uh + 18, 6, 5.5), P.wood, { d: 2.4, g: 0 }); }
        /* front rim */ tex(c, X0, T - 24, X1 - X0, 30, 'mudbrick', C, 2); lightOn(c, X0, T - 24, X1 - X0, 30); bar(c, X0 - 4, T - 31, X1 - X0 + 8, 10, '#F6E2B8'); for (let x = X0 + 20; x < X1; x += 40) { box(c, x + 3, T + 2, 7, 12, 'rgba(58,28,38,.3)'); clay(c, oval(x, T - 5, 7, 6.6), P.wood, { d: 3, g: 0 }); }
        /* on the terrace */ const tx = x1 - 170; for (const s of [-78, 78]) PR.woodPole(c, tx + s, T - 36, tx + s, T - 122, 7); for (let i = 0; i < 6; i++) { const a = tx - 88 + i * 176 / 6, w = 176 / 6; const p = path(q => { q.moveTo(a + 6, T - 150); q.lineTo(a + w + 6, T - 150); q.lineTo(a + w, T - 114); q.quadraticCurveTo(a + w / 2, T - 104, a, T - 114); q.closePath(); }); clay(c, p, i % 2 ? '#F4E6CC' : '#3E8FA8', { d: 4, g: 0 }); } for (let i = 0; i < 5; i++) PR.jar(c, tx - 52 + i * 26, T - 38, 1.7, PR.jarC[i + 1]); put(c, PR.plantS(3), x1 - 26, T - 34); put(c, PR.plantS(1), x0 + W * .55, T - 34); }
      else { const ux = x0 + 6, uw = W * .47, y = T - 152; bar(c, ux - 8, y - 8, uw + 16, 12, '#F6E2B8'); c.save(); c.setLineDash([9, 3]); stroke(c, line(ux, y + 12, ux + uw, y + 12), '#2F86A3', 6); c.restore(); PR.dome(c, ux + uw * .5, y - 8, 62, '#EBD3A2'); PR.dome(c, ux + uw * .14, y - 8, 24, '#3E9DB6', 1); PR.dome(c, ux + uw * .86, y - 8, 24, '#3E9DB6', 1); clay(c, oval(ux + uw * .5, y - 60, 6, 9), '#E2B25B', { d: 3, g: 0 }); /* oven pipe */ tex(c, 52, T - 124, 46, 94, 'mudbrick', '#C98F62', 3); lightOn(c, 52, T - 124, 46, 94, 1.4); bar(c, 46, T - 130, 58, 11, '#EBD3A2'); L.smoke.push([75, T - 132, 0, 1.3]); } },
    3(c, g, L, pass) { const { x0, x1, yN, S, W } = g, T = yN - S.H, X0 = x0 - OFF - S.t, X1 = x1 + OFF + S.t;
      if (pass === 'wall') { const h = 62; tex(c, X0, T - h, X1 - X0, h, 'plaster', '#F0DDB6', 5); for (let i = 0, k = (X1 - X0) / 12; i <= 12; i++) { post(c, X0 + k * i, T - h, T, 13, '#7A4F36'); if (i < 12 && i % 3 !== 1) stroke(c, line(X0 + k * i + (i % 2 ? k : 0), T, X0 + k * (i + .5), T - h * .5, X0 + k * i + (i % 2 ? 0 : k), T - h), '#7A4F36', 9); else if (i < 12) win(c, L, X0 + k * (i + .5), T - 13, 40, 36, 'sash', { f: '#7A4F36', fw: 6, sill: 0 }); } bar(c, X0 - 4, T - 6, X1 - X0 + 8, 14, '#8B5E3C'); bar(c, X0 - 4, T - h, X1 - X0 + 8, 11, '#8B5E3C'); }
      else { const y = T - 58, h = 186; chimney(c, L, 0, y - h + 60, 116, 108, 'stone', '#A39386', { pots: 0, k: 2 }); slope(c, X0 - 38, X1 + 38, y, h, 44, 44, '#A5704A', 'shingle'); 
        for (const x of [-W * .3, W * .3]) { const w = 104; tex(c, x - w / 2, y - 92, w, 76, 'plaster', '#F0DDB6', 3); post(c, x - w / 2 + 6, y - 92, y - 16, 11, '#7A4F36'); post(c, x + w / 2 - 6, y - 92, y - 16, 11, '#7A4F36'); win(c, L, x, y - 28, 50, 50, 'sash', { f: '#7A4F36', box: 1, cur: '#D9785A' }); gable(c, x, y - 90, w + 16, 56, 'plank', '#94623F', '#8A5638'); }
        /* stone chimney with ledges */ tex(c, -62, y - h * .55, 124, h * .55 + 2, 'stone', '#A39386', 9); lightOn(c, -62, y - h * .55, 124, h * .55, 1.3); tex(c, -50, y - h - 70, 100, h * .5 + 70, 'stone', '#A39386', 4); lightOn(c, -50, y - h - 70, 100, h * .5 + 70, 1.5); box(c, 22, y - h - 70, 28, h + 40, 'rgba(58,28,38,.18)'); bar(c, -68, y - h * .55 - 4, 136, 12, '#C2B2A0'); bar(c, -58, y - h - 78, 116, 15, '#C2B2A0'); c.fillStyle = '#4A2A26'; c.beginPath(); c.ellipse(0, y - h - 77, 34, 6, 0, 0, TAU); c.fill(); L.smoke.length = 0; L.smoke.push([0, y - h - 80, 0, 2]); L.lamp.push([0, y - h - 76, 40, '#FF8A3A', .4]);
        for (const s of [-1, 1]) { const x = s < 0 ? X0 + 6 : X1 - 6; stroke(c, line(x, y - h - 4, x + s * 16, y - h - 40), '#7A4F36', 9); stroke(c, line(x + s * -22, y - h - 4, x + s * 2, y - h - 34), '#5E3D2A', 7); } } },
    4(c, g, L, pass) { const { x0, x1, yN, S, W } = g, T = yN - S.H, X0 = x0 - OFF - S.t, X1 = x1 + OFF + S.t, C = '#EBD9B4', R = '#C2694A', h = 128, tw = 178, tx = X1 - tw / 2;
      if (pass === 'wall') { box(c, X0, T - h, X1 - X0, h, '#8A5A48'); tex(c, X0, T - h, X1 - X0, h, 'ashlar', C, 8); const a = X0 + 176, b = X1 - tw, n = 9, k = (b - a) / n; for (let i = 0; i < n; i++) win(c, L, a + k * (i + .5), T - 8, k - 24, h - 28, 'arch', { gallery: 1, f: '#F8ECD0', sill: 0, fw: 7 }); for (let i = 0; i <= n; i++) column(c, a + k * i, T - 4, h - 62, 13, '#F6E8C8'); /* balustrade */ for (let x = a + 8; x < b; x += 13) { box(c, x, T - 34, 6, 28, '#F6E8C8'); box(c, x + 4, T - 34, 3, 28, 'rgba(58,28,38,.25)'); } bar(c, a, T - 40, b - a, 8, '#FFF3D8', { sh: 3 });
        /* left wing with a gable */ tex(c, X0 - 8, T - h - 34, 184, h + 34, 'ashlar', lit(C, .08), 5); lightOn(c, X0 - 8, T - h - 34, 184, h + 34); for (const x of [-46, 46]) win(c, L, X0 + 84 + x, T - 36, 40, 86, 'tallarch', { f: '#F8ECD0', shut: 0, box: 1 });
        /* tower */ const th = 352; tex(c, tx - tw / 2, T - th, tw, th, 'ashlar', lit(C, .1), 6); lightOn(c, tx - tw / 2, T - th, tw, th, 1.5); box(c, tx + tw * .3, T - th, tw * .2, th, 'rgba(58,28,38,.14)'); for (const y of [40, 150]) win(c, L, tx, T - y, 44, 72, 'tallarch', { f: '#F8ECD0', box: y > 100 }); bar(c, tx - tw / 2 - 8, T - 246, tw + 16, 12, '#FFF3D8'); bar(c, tx - tw / 2 - 6, T - 134, tw + 12, 8, '#FFF3D8'); for (const x of [-42, 42]) { const p = path(q => { q.moveTo(tx + x - 27, T - 252); q.lineTo(tx + x - 27, T - 308); q.arc(tx + x, T - 308, 27, PI, 0); q.lineTo(tx + x + 27, T - 252); q.closePath(); }); stroke(c, p, '#FFF3D8', 7); c.fillStyle = vgrad(c, T - 336, T - 252, '#5E7F92', '#B9D3C8'); c.fill(p); inner(c, p, SH, .6, 8, 3, 6); } L.bell = [[tx - 42, T - 318], [tx + 42, T - 318]];
        bar(c, X0 - 12, T - 6, X1 - X0 + 24, 13, '#FFF3D8'); }
      else { const y = T - h, a = X0 + 176, b = X1 - tw; chimney(c, L, -150, y - 96, 74, 96, 'ashlar', '#D9C49C', { pots: 2, k: 1.5 }); chimney(c, L, 120, y - 96, 58, 74, 'ashlar', '#D9C49C', { pots: 1, steam: 1 }); slope(c, a - 22, b + 2, y + 6, 138, 4, 0, R, 'tile'); for (let i = 0; i < 4; i++) { const x = lerp(a + 90, b - 90, i / 3); tex(c, x - 28, y - 66, 56, 44, 'plaster', '#F6E8C8', i); win(c, L, x, y - 26, 28, 32, 'arch', { f: '#F8ECD0', sill: 0, fw: 5 }); gable(c, x, y - 64, 62, 32, 'plaster', '#F6E8C8', R, { eave: 8 }); }
        gable(c, X0 + 84, T - h - 32, 196, 104, 'ashlar', lit(C, .08), R, { in: q => { const X = X0 + 84, Y = T - h - 66; q.fillStyle = '#7A4A3A'; q.beginPath(); q.arc(X, Y, 23, 0, TAU); q.fill(); for (let i = 0; i < 8; i++) { q.fillStyle = i % 2 ? '#FFD58A' : '#8FD0DA'; q.beginPath(); q.moveTo(X, Y); q.arc(X, Y, 20, i * PI / 4 + .06, (i + 1) * PI / 4 - .06); q.fill(); } stroke(q, oval(X, Y, 23), '#FFF3D8', 5); } }); pyramid(c, tx, T - 350, tw + 34, 132, R, 'tile'); L.flag.push([tx, T - 488, '#FF8F70']); } },
    5(c, g, L, pass) { const { x0, x1, yN, S, W } = g, T = yN - S.H, X0 = x0 - OFF - S.t, X1 = x1 + OFF + S.t, B = '#C06446', Tm = '#F6E6C6', h = 176, ew = 232, cw = 330;
      const wing = (a, b, n, hh, box_) => { tex(c, a, T - hh, b - a, hh, 'brick', B, 3); lightOn(c, a, T - hh, b - a, hh); const k = (b - a) / n; for (let i = 0; i < n; i++) win(c, L, a + k * (i + .5), T - 34, 54, hh - 66, 'tallarch', { f: Tm, cur: '#FFF4E2', box: box_ }); bar(c, a, T - 20, b - a, 9, Tm); bar(c, a, T - hh, b - a, 12, Tm); };
      if (pass === 'wall') { wing(X0 + ew, -cw / 2, 5, h, 1); wing(cw / 2, X1 - ew, 5, h, 1);
        for (const [a, b] of [[X0, X0 + ew], [X1 - ew, X1]]) { box(c, b - 2, T - h, 14, h, 'rgba(58,28,38,.25)'); tex(c, a, T - 260, ew, 260, 'brick', lit(B, .06), 5); lightOn(c, a, T - 260, ew, 260, 1.2); for (const x of [-58, 58]) win(c, L, (a + b) / 2 + x, T - 34, 58, 104, 'tallarch', { f: Tm, cur: '#8CCDB8' }); win(c, L, (a + b) / 2, T - 172, 104, 66, 'tall', { f: Tm, cur: '#FFF4E2', box: 1 }); for (const x of [a + 9, b - 9]) for (let y = T - 260; y < T; y += 22) box(c, x - (y / 22 & 1 ? 13 : 9), y, y / 22 & 1 ? 26 : 18, 20, Tm); bar(c, a - 4, T - 154, ew + 8, 9, Tm); bar(c, a - 6, T - 20, ew + 12, 9, Tm); }
        /* middle */ box(c, cw / 2, T - 290, 14, 290, 'rgba(58,28,38,.25)'); tex(c, -cw / 2, T - 290, cw, 290, 'brick', lit(B, .1), 6); lightOn(c, -cw / 2, T - 290, cw, 290, 1.3); for (const x of [-100, 0, 100]) { win(c, L, x, T - 44, 68, 118, 'tallarch', { f: Tm, cur: '#D9785A' }); win(c, L, x, T - 198, 62, 70, 'tall', { f: Tm, cur: '#FFF4E2' }); } for (const x of [-150, -50, 50, 150]) column(c, x, T - 6, 268, 15, Tm); bar(c, -cw / 2 - 8, T - 180, cw + 16, 9, Tm); sign(c, 0, T - 14, 250, 32, 'INFIRMARY', '#12343B', '#FFE9C0'); }
      else { const yy = T - h; for (const x of [-430, -240, 240, 430]) chimney(c, L, x, yy - 100, 56, 78, 'brick', B, { pots: 3 }); slope(c, X0 + ew - 6, -cw / 2 + 4, yy, 122, 0, 0, '#5E7484', 'slate'); slope(c, cw / 2 - 4, X1 - ew + 6, yy, 122, 0, 0, '#5E7484', 'slate');
        for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const x = s * (cw / 2 + 74 + i * 126); tex(c, x - 26, yy - 78, 52, 56, 'plaster', Tm, i); win(c, L, x, yy - 28, 30, 38, 'sash', { f: '#FFF6E2', sill: 0, fw: 5 }); gable(c, x, yy - 76, 58, 30, 'plaster', Tm, '#5E7484', { eave: 7 }); }
        for (const [a, b] of [[X0, X0 + ew], [X1 - ew, X1]]) { slope(c, a - 14, b + 14, T - 258, 118, 74, 74, '#5E7484', 'slate'); const x = (a + b) / 2; clay(c, oval(x - 40, T - 384, 5, 7), '#E2B25B', { d: 2, g: 0 }); clay(c, oval(x + 40, T - 384, 5, 7), '#E2B25B', { d: 2, g: 0 }); }
        bar(c, -cw / 2 - 12, T - 298, cw + 24, 14, Tm); gable(c, 0, T - 296, cw + 6, 110, 'brick', lit(B, .1), '#5E7484', { eave: 16 }); L.clock.push([0, T - 334, 27]); clockFace(c, 0, T - 334, 27); 
        /* small lantern tower */ tex(c, -34, T - 470, 68, 62, 'plaster', Tm, 3); lightOn(c, -34, T - 470, 68, 62, 1.4); win(c, L, 0, T - 414, 28, 42, 'arch', { f: '#FFF6E2', sill: 0, fw: 5 }); bar(c, -40, T - 474, 80, 9, '#FFF6E2'); PR.dome(c, 0, T - 474, 40, '#5F9C94'); clay(c, oval(0, T - 512, 5, 7), '#E2B25B', { d: 2, g: 0 }); L.flag.push([0, T - 516, '#FF8F70']); } },
    6(c, g, L, pass) { const { x0, x1, yN, S, W } = g, T = yN - S.H, X0 = x0 - OFF - S.t, X1 = x1 + OFF + S.t, A = '#EFE0C0', B = '#C46C4E', Tm = '#FFF6E2', f = 122, ew = 300, cw = 430, R = '#4F8A86';
      if (pass === 'wall') { const h2 = f * 2 + 10;
        for (const s of [-1, 1]) { const a = s < 0 ? X0 + ew : cw / 2, b = s < 0 ? -cw / 2 : X1 - ew, n = 5, k = (b - a) / n; tex(c, a, T - h2, b - a, h2, 'brick', B, 3); lightOn(c, a, T - h2, b - a, h2); for (let j = 0; j < 2; j++) for (let i = 0; i < n; i++) win(c, L, a + k * (i + .5), T - 22 - j * f, 66, 80, j ? 'tall' : 'tallarch', { f: Tm, cur: j ? '#FFF4E2' : '#8CCDB8', box: j ? 0 : 1 });
          /* sunny balcony of iron */ bar(c, a, T - f - 2, b - a, 9, Tm); for (let x = a + 4; x < b; x += 9) box(c, x, T - f - 26, 2, 25, '#2F5A58'); box(c, a, T - f - 28, b - a, 3.4, '#2F5A58'); bar(c, a, T - h2 - 2, b - a, 12, Tm); }
        for (const s of [-1, 1]) { const a = s < 0 ? X0 : X1 - ew, hh = f * 3 + 6; box(c, a + ew - 2, T - h2, 14, h2, 'rgba(58,28,38,.22)'); tex(c, a, T - hh, ew, hh, 'ashlar', A, 4); lightOn(c, a, T - hh, ew, hh, 1.2); for (let j = 0; j < 3; j++) { for (const x of [-92, 0, 92]) win(c, L, a + ew / 2 + x, T - 22 - j * f, 64, 80, j === 2 ? 'arch' : 'tall', { f: Tm, cur: ['#D9785A', '#FFF4E2', '#8CCDB8'][j], box: j === 1 }); bar(c, a - 5, T - j * f - 4, ew + 10, 9, Tm); } for (const x of [a + 8, a + ew - 8]) for (let y = T - hh; y < T; y += 26) box(c, x - 11, y, 22, 23, '#FFF1D2'); }
        /* middle: three floors with columns, then the clock tower */ const hh = f * 3 + 30; box(c, cw / 2, T - hh, 18, hh, 'rgba(58,28,38,.24)'); tex(c, -cw / 2, T - hh, cw, hh, 'ashlar', lit(A, .2), 7); lightOn(c, -cw / 2, T - hh, cw, hh, 1.3); for (let j = 0; j < 3; j++) for (const x of [-138, -46, 46, 138]) win(c, L, x, T - 40 - j * f, 58, j ? 84 : 76, j === 2 ? 'arch' : 'tall', { f: Tm, cur: ['#D9785A', '#FFF4E2', '#8CCDB8'][j] }); for (const x of [-190, -92, 0, 92, 190]) column(c, x, T - 26, hh - 44, 19, '#FFF1D2'); bar(c, -cw / 2 - 10, T - hh, cw + 20, 16, Tm); sign(c, 0, T - 2, 330, 44, 'HOSPITAL', '#12343B', '#FFE9C0');
        tex(c, -76, T - hh - 236, 152, 236, 'ashlar', lit(A, .1), 8); lightOn(c, -76, T - hh - 236, 152, 236, 1.5); box(c, 44, T - hh - 236, 32, 236, 'rgba(58,28,38,.14)'); for (const x of [-34, 34]) win(c, L, x, T - hh - 98, 34, 64, 'arch', { f: Tm }); bar(c, -84, T - hh - 186 + 8, 168, 9, Tm); bar(c, -86, T - hh - 238, 172, 14, Tm); }
      else { const h2 = f * 2 + 10, hh = f * 3 + 30, ty = T - hh - 238;
        chimney(c, L, X1 - ew - 96, T - h2 - 90, 62, 236, 'brick', '#A9543C', { pots: 0, steam: 1, k: 2 }); for (const x of [-560, -330, 330]) chimney(c, L, x, T - h2 - 96, 54, 62, 'brick', B, { pots: 3 });
        slope(c, X0 + ew - 6, -cw / 2 + 2, T - h2, 116, 0, 0, R, 'slate'); slope(c, cw / 2 - 2, X1 - ew + 6, T - h2, 116, 0, 0, R, 'slate'); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const x = s * (cw / 2 + 70 + i * 110); tex(c, x - 25, T - h2 - 76, 50, 52, 'plaster', Tm, i); win(c, L, x, T - h2 - 30, 30, 36, 'sash', { f: '#FFFFFF', sill: 0, fw: 5 }); gable(c, x, T - h2 - 74, 56, 28, 'plaster', Tm, R, { eave: 7 }); }
        for (const s of [-1, 1]) { const a = s < 0 ? X0 : X1 - ew, y = T - f * 3 - 4; slope(c, a - 16, a + ew + 16, y, 112, 90, 90, R, 'slate'); gable(c, a + ew / 2, y + 2, 170, 84, 'ashlar', A, R, { in: q => flameMark(q, a + ew / 2, y - 26, 20) }); L.flag.push([a + ew / 2, y - 112, s < 0 ? '#FF8F70' : '#FFC98A']); }
        slope(c, -cw / 2 - 14, -70, T - hh, 74, 60, 0, R, 'slate'); slope(c, 70, cw / 2 + 14, T - hh, 74, 0, 60, R, 'slate'); L.clock.push([0, T - hh - 200, 42]); /* clock */ clockFace(c, 0, T - hh - 200 + 2, 42);
        tex(c, -52, ty - 72, 104, 74, 'plaster', Tm, 2); lightOn(c, -52, ty - 72, 104, 74, 1.5); for (const x of [-26, 26]) { win(c, L, x, ty - 10, 28, 50, 'arch', { f: '#FFFFFF', sill: 0, fw: 5 }); } bar(c, -62, ty - 78, 124, 11, '#FFFFFF'); PR.dome(c, 0, ty - 78, 60, R); stroke(c, line(0, ty - 128, 0, ty - 160), '#E2B25B', 5); clay(c, oval(0, ty - 146, 9, 9), '#E2B25B', { d: 3, g: 0 }); L.flag.push([0, ty - 156, '#FF8F70']); } },
    7(c, g, L, pass) { const { x0, x1, yN, S, W } = g, T = yN - S.H, X0 = x0 - OFF - S.t, X1 = x1 + OFF + S.t, f = 104, wh = '#F4F5EF';
      /* a glass floor: white edge, rooms behind */
      const glass = (a, b, y, k0, col, o = {}) => { const n = max(1, Math.round((b - a) / 74)), k = (b - a) / n, h = f - 18; for (let i = 0; i < n; i++) { const r = vnoise(a * .13 + i * 2.7, y * .11); win(c, L, a + k * (i + .5), y, k - 5, h, 'wide', { f: '#DCE6E4', fw: 4, sill: 0, lit: r > .34 ? .8 + r * .2 : .12, cur: r > .72 ? '#FFF4E2' : 0 }); } under(c, a, y - h, b - a, 16, .28); bar(c, a - (o.lip ?? 8), y, b - a + (o.lip ?? 8) * 2, 18, col || wh, { sh: 9 }); };
      const block = (a, b, fl, base = 0, col) => { const h = fl * f; box(c, b, T - base - h, 22, h, 'rgba(58,28,38,.2)'); box(c, a, T - base - h, b - a, h, '#8FA8AE'); for (let j = 0; j < fl; j++) glass(a + 6, b - 6, T - base - 18 - j * f, 1, col); };
      const lw = 640, rw = 700, tw = 520;
      if (pass === 'wall') { /* podium across everything */ box(c, X0, T - f, X1 - X0, f, '#8FA8AE'); glass(X0 + 4, X1 - 4, T - 18, 1, '#FFFFFF');
        block(X0 + 60, X0 + 60 + lw, 3, f, '#EAD9BE'); block(X1 - 60 - rw, X1 - 60, 4, f, wh); block(X0 + 60 + lw - 30, -tw / 2 + 20, 1, f, wh); block(tw / 2 - 20, X1 - 40 - rw, 2, f, wh);
        /* warm side tower with a stair window */ const sx = X1 - 60 - rw + 74; tex(c, sx - 62, T - f * 6.1, 124, f * 5.1, 'brick', '#C97A56', 3); lightOn(c, sx - 62, T - f * 6.1, 124, f * 5.1, 1.4); for (let j = 0; j < 4; j++) win(c, L, sx, T - f * 1.25 - j * f * 1.15, 46, 82, 'wide', { f: '#FFFFFF', fw: 5, sill: 0 });
        /* middle tower */ block(-tw / 2, tw / 2, 7, f, wh); for (const s of [-1, 1]) { tex(c, s * tw / 2 - (s < 0 ? 34 : 0), T - f * 8.1, 34, f * 7.1, 'panel', s < 0 ? '#FFFFFF' : '#D5DEDA', 2); }
        /* lift shaft */ const h = f * 7; box(c, -48, T - f - h, 96, h, '#47646E'); c.fillStyle = hgrad(c, -48, 48, 'rgba(200,236,240,.7)', 'rgba(120,170,182,.35)', 'rgba(60,96,108,.6)'); c.fillRect(-48, T - f - h, 96, h); for (let y = T - f - h; y < T - f; y += f / 2) box(c, -48, y, 96, 3, '#E6EFEC'); for (const x of [-48, -1.5, 45]) box(c, x, T - f - h, 3.4, h, '#E6EFEC'); L.lift.push([-24, T - f - 6, T - f - h + 90], [24, T - f - 6, T - f - h + 90]);
        /* entrance hall sign */ sign(c, 0, T - f + 8, 420, 54, 'HOSPITAL', '#12343B', '#FFF4E2', { line: 0 }); flameMark(c, -166, T - f + 8, 21, '#FFF4E2', '#FF8F70'); flameMark(c, 166, T - f + 8, 21, '#FFF4E2', '#FF8F70'); }
      else { const roof = (a, b, y, green) => { c.fillStyle = vgrad(c, y - 34, y, green ? '#A9C95E' : '#DCE2DA', green ? '#6E9440' : '#B9C4BE'); c.fillRect(a, y - 34, b - a, 34); bar(c, a - 8, y - 6, b - a + 16, 14, '#FFFFFF'); box(c, a - 4, y - 38, b - a + 8, 5, '#F4F5EF'); if (green) { const r = rng(a | 0); for (let x = a + 14; x < b - 8; x += 17) { const k = 7 + r() * 13; c.fillStyle = mix('#4F7A2E', '#A9C95E', r()); c.beginPath(); c.ellipse(x, y - 14 - k * .6 - r() * 10, k * .8, k, 0, 0, TAU); c.fill(); if (r() > .6) { c.fillStyle = ['#FF8F70', '#FFE3A0', '#F2B8C2'][floor(r() * 3)]; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(x - 8 + r() * 16, y - 18 - r() * 14, 2.6, 0, TAU); c.fill(); } } } } };
        roof(X0, X0 + 58, T - f, 1); roof(X1 - 58, X1, T - f, 1); roof(X0 + 60 + lw, -tw / 2 - 34, T - f * 2, 1); roof(X0 + 60, X0 + 60 + lw, T - f * 4, 1); roof(tw / 2 + 34, X1 - 62 - rw, T - f * 3, 1); roof(X1 - 60 - rw + 140, X1 - 60, T - f * 5, 0); bar(c, X1 - 60 - rw + 4, T - f * 6.1 - 8, 140, 14, '#FFFFFF');
        /* sun panels */ for (let i = 0; i < 5; i++) { const x = X0 + 120 + i * 112, y = T - f * 4 - 26; const p = poly([[x, y], [x + 86, y], [x + 98, y - 34], [x + 12, y - 34]]); c.fillStyle = '#5A6A6E'; c.fillRect(x + 20, y - 8, 5, 16); c.fillRect(x + 72, y - 8, 5, 16); c.fillStyle = vgrad(c, y - 34, y, '#6FB4CF', '#22587A'); c.fill(p); c.save(); c.clip(p); for (let k = 0; k < 6; k++) box(c, x + k * 17, y - 34, 1.4, 34, 'rgba(255,255,255,.45)'); box(c, x, y - 17, 110, 1.4, 'rgba(255,255,255,.45)'); c.restore(); stroke(c, p, '#EAF4F2', 2); }
        /* helicopter deck on the right wing */ const hx = X1 - 60 - 250, hy = T - f * 5 - 48; for (const s of [-1, 0, 1]) box(c, hx + s * 130 - 4, hy, 8, 34, '#8A9A9C'); soft(c, oval(hx, hy + 6, 190, 30), SH, .5, 8, 0, 8); clay(c, oval(hx, hy + 5, 190, 31), '#7E8E92', { d: 5, g: 0 }); clay(c, oval(hx, hy, 190, 31), '#A9B8B8', { d: 5, g: 0 }); stroke(c, oval(hx, hy, 160, 24), '#FFE3A0', 5); L.heli.push([hx, hy + 6]);
        /* top of the middle tower: a crown with the flame */ const y = T - f * 8; roof(-tw / 2 - 34, tw / 2 + 34, y, 0); tex(c, -170, y - 116, 340, 92, 'panel', '#F4F5EF', 2); lightOn(c, -170, y - 116, 340, 92); c.fillStyle = '#12343B'; c.beginPath(); c.roundRect(-150, y - 104, 300, 70, 10); c.fill(); bar(c, -178, y - 122, 356, 10, '#FFFFFF'); flameMark(c, 0, y - 82, 58, '#12343B', '#FFC98A'); stroke(c, line(118, y - 122, 118, y - 236), '#C9D4D2', 6); stroke(c, line(118, y - 236, 118, y - 276), '#FF8F70', 4); for (let i = 0; i < 4; i++) stroke(c, line(118 - 20 + i * 4, y - 150 - i * 24, 118 + 20 - i * 4, y - 150 - i * 24), '#C9D4D2', 3); L.lamp.push([118, y - 278, 34, '#FF6A50', .9, 1]); L.spin.push([-112, y - 128]); L.lamp.push([0, y - 80, 110, '#FFB25A', .4]); } }
  };
  const W1 = g => g.W;
  function clockFace(c, x, y, r) { clay(c, oval(x, y, r + 7, r + 7), '#E2B25B', { d: 4, g: 0 }); c.fillStyle = '#FFF8E6'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; stroke(c, line(x + sin(a) * r * .74, y + cos(a) * r * .74, x + sin(a) * r * .9, y + cos(a) * r * .9), '#12343B', i % 3 ? 1.6 : 3); } }
  /* ---------- small free-standing houses with their own treatment ---------- */
  const ACC = { teeth: '#5FA8A0', wash: '#4E9FC0', birth: '#E08F7A', eyes: '#7F86C4', bones: '#D9A54E', surgery: '#6FA96B', scan: '#5B8FA8', rescue: '#E2784E', store: '#8FA94E', ward: '#FF8F70', heart: '#E2784E', garden: '#7FA653', medicine: '#8FA94E', mind: '#A886B8' };
  function houseG(h, n) { const B = ST[clamp(n, 1, 7)], S = { ...B, w: h.w, d: h.d, H: 122, t: 18, hf: 26, door: min(2, h.w * .34), up: n < 3 ? 190 : 330, side: 50, fc: B.fc }; const W = S.w * M, D = S.d * MY; return { S, W, D, n, x0: -W / 2, x1: W / 2, yN: -D / 2, yS: D / 2, h }; }
  function houseFac(c, g, L, pass) {
    const { x0, x1, yN, S, W, n, h } = g, T = yN - S.H, X0 = x0 - OFF - S.t, X1 = x1 + OFF + S.t, w = X1 - X0, ac = ACC[h.id] || ACC[h.kind] || P.coral;
    if (n < 3) { if (pass === 'wall') { tex(c, X0, T - 22, w, 26, n < 2 ? 'mud' : 'mudbrick', S.wc, 3); bar(c, X0 - 4, T - 28, w + 8, 9, S.cap); badge(c, 0, T - 40, h, ac); } else PR.thatch(c, [[X0 - 30, T - 12], [X0 - 6, T - 50], [-w * .3, T - 104], [w * .3, T - 104], [X1 + 6, T - 50], [X1 + 30, T - 12], [0, T - 20]], '#C9A052', 7, 700); return; }
    const k = ['', '', '', 'plaster', 'plaster', 'brick', 'brick', 'panel'][n], col = ['', '', '', '#F0DDB6', '#F0E0BE', '#C97A56', '#C46C4E', '#F4F5EF'][n], R = ['', '', '', '#A5704A', '#C2694A', '#5E7484', '#4F8A86', '#4F8A86'][n], ht = n > 4 ? 124 : 96;
    if (pass === 'wall') { tex(c, X0, T - ht, w, ht, k, col, 4); lightOn(c, X0, T - ht, w, ht, 1.1); if (n < 5) { for (const x of [X0 + 7, X1 - 7, -w * .17, w * .17]) post(c, x, T - ht, T, 13, '#7A4F36'); stroke(c, line(X0 + 8, T, -w * .18, T - ht), '#7A4F36', 9, .0); bar(c, X0 - 3, T - ht, w + 6, 10, '#8B5E3C'); }
      const m = w > 380 ? [-.36, -.17, .17, .36] : [-.33, .33]; for (const u of m) win(c, L, u * w, T - 26, 46, ht - 46, n > 4 ? 'tallarch' : 'sash', { f: n > 4 ? '#FFF6E2' : '#7A4F36', cur: lit(ac, .35), box: 1 }); bar(c, X0 - 4, T - 7, w + 8, 12, n > 4 ? '#FFF6E2' : '#8B5E3C'); }
    else { chimney(c, L, X1 - 60, T - ht - 58, 42, 72, n > 4 ? 'brick' : 'stone', n > 4 ? '#B4583E' : '#A39386', { pots: n > 4 ? 2 : 1 }); slope(c, X0 - 20, X1 + 20, T - ht + 4, 108, 26, 26, R, n > 4 ? 'slate' : n > 3 ? 'tile' : 'shingle', { trim: dim(ac, .3) }); tex(c, -58, T - ht - 24, 116, 34, k, col, 2); gable(c, 0, T - ht - 22, 130, 76, k, col, R, { eave: 11 }); badge(c, 0, T - ht - 34, h, ac); }
  }
  function badge(c, x, y, h, ac) { ac = ac || P.coral; soft(c, oval(x, y, 29, 29), SH, .6, 6, 0, 4); clay(c, oval(x, y, 29, 29), '#FFF4E2', { d: 4, g: 0 }); clay(c, oval(x, y, 24, 24), ac, { d: 4, g: 0 }); icon(c, h.kind || h.id, x, y, 1.25); }
  /* small pictures of what is done here; white on the colour of the house */
  function icon(c, id, x, y, k = 1) {
    c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = c.strokeStyle = '#FFFBF0'; c.lineCap = c.lineJoin = 'round'; c.lineWidth = 3; const b = f => { c.beginPath(); f(); };
    if (id === 'teeth') { b(() => { c.moveTo(-9, -8); c.quadraticCurveTo(-4, -12, 0, -8); c.quadraticCurveTo(4, -12, 9, -8); c.quadraticCurveTo(12, 0, 7, 11); c.quadraticCurveTo(4, 12, 2.6, 3); c.quadraticCurveTo(0, 1, -2.6, 3); c.quadraticCurveTo(-4, 12, -7, 11); c.quadraticCurveTo(-12, 0, -9, -8); }); c.fill(); }
    else if (id === 'wash') { b(() => { c.moveTo(0, -12); c.bezierCurveTo(10, 0, 9, 11, 0, 11); c.bezierCurveTo(-9, 11, -10, 0, 0, -12); }); c.fill(); }
    else if (id === 'eyes') { b(() => { c.moveTo(-13, 0); c.quadraticCurveTo(0, -13, 13, 0); c.quadraticCurveTo(0, 13, -13, 0); }); c.fill(); c.fillStyle = '#12343B'; b(() => c.arc(0, 0, 4.6, 0, TAU)); c.fill(); }
    else if (id === 'birth') { b(() => c.arc(0, -5, 5.5, 0, TAU)); c.fill(); b(() => c.ellipse(0, 6, 9, 7, 0, 0, TAU)); c.fill(); }
    else if (id === 'bones') { c.lineWidth = 5; b(() => { c.moveTo(-7, 7); c.lineTo(7, -7); }); c.stroke(); for (const [u, v] of [[-10, 6], [-6, 10], [10, -6], [6, -10]]) { b(() => c.arc(u, v, 4, 0, TAU)); c.fill(); } }
    else if (id === 'surgery') { b(() => { c.moveTo(-8, 9); c.lineTo(8, -9); }); c.stroke(); b(() => { c.moveTo(-8, -9); c.lineTo(8, 9); }); c.stroke(); for (const s of [-1, 1]) { b(() => c.arc(s * 9, 10, 3.6, 0, TAU)); c.stroke(); } }
    else if (id === 'scan') { b(() => c.arc(0, 0, 10, 0, TAU)); c.stroke(); b(() => c.arc(0, 0, 4, 0, TAU)); c.fill(); }
    else if (id === 'rescue') { b(() => { c.moveTo(-12, 5); c.lineTo(-12, -7); c.lineTo(3, -7); c.lineTo(3, -3); c.lineTo(9, -3); c.lineTo(12, 1); c.lineTo(12, 5); c.closePath(); }); c.fill(); for (const u of [-6, 6]) { b(() => c.arc(u, 7, 3.4, 0, TAU)); c.fill(); } }
    else if (id === 'mind') { b(() => c.arc(0, -1, 10, 0, TAU)); c.stroke(); b(() => { c.moveTo(-4, 1); c.quadraticCurveTo(0, 5, 4, 1); }); c.stroke(); }
    else { b(() => { c.moveTo(-4, -12); c.lineTo(4, -12); c.lineTo(4, -5); c.lineTo(9, 7); c.quadraticCurveTo(9, 11, 5, 11); c.lineTo(-5, 11); c.quadraticCurveTo(-9, 11, -9, 7); c.lineTo(-4, -5); c.closePath(); }); c.fill(); }
    c.restore();
  }

  /* ---------- rooms inside the big building: own floor, low walls ---------- */
  function roomFloor(c, r, n) { const x = r.x0 * M, y = r.y0 * MY, w = (r.x1 - r.x0) * M, h = (r.y1 - r.y0) * MY, ac = ACC[r.id]; if (!r.floor) return; floorTex(c, x, y, w, h, r.floor, r.col || '#EFE3CB', r.seed || 2); if (ac) { c.save(); c.globalAlpha = n > 4 ? .26 : .2; box(c, x, y, w, h, ac); c.restore(); if (n > 3) { c.strokeStyle = rgba(ac, .75); c.lineWidth = 5; c.strokeRect(x + 13, y + 13, w - 26, h - 26); } } }
  const PW = n => n < 3 ? { h: 34, t: 13 } : n < 5 ? { h: 36, t: 14 } : n < 7 ? { h: 40, t: 13 } : { h: 46, t: 9 };
  /* low wall across the view; a, b in px */
  function lowWall(c, a, b, y, n) { const { h, t } = PW(n), S = ST[n], w = b - a; if (w < 4) return; c.fillStyle = vgrad(c, y, y + 26, 'rgba(66,34,44,.34)', 'rgba(66,34,44,0)'); c.fillRect(a + 6, y, w, 26);
    if (n === 7) { c.fillStyle = vgrad(c, y - h, y, 'rgba(178,226,226,.62)', 'rgba(140,205,196,.4)'); c.fillRect(a, y - h, w, h); for (let x = a + 40; x < b; x += 82) { c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(x, y - h); c.lineTo(x + 14, y - h); c.lineTo(x - 6, y); c.lineTo(x - 20, y); c.fill(); } box(c, a, y - 11, w, 11, '#E4ECE8'); box(c, a, y - h - 6, w, 7, '#FFFFFF'); for (let x = a; x < b + 1; x += 164) box(c, min(x, b - 4), y - h, 4, h, '#C6D4D0'); return; }
    const k = n < 3 ? 'mudbrick' : n === 3 ? 'plank' : n === 4 ? 'ashlar' : 'plaster', col = n < 3 ? S.wc : n === 3 ? '#94623F' : n === 4 ? '#E2CFA8' : n === 5 ? '#EFE0C2' : '#F4EEDC'; tex(c, a, y - h, w, h, k, col, n + 3); lightOn(c, a, y - h, w, h); if (n > 4) box(c, a, y - h * .55, w, h * .55, n === 5 ? '#8FB6A6' : '#6FA99B'); box(c, a - 1, y - h - t + 2, w + 2, t, S.cap === '#D98F6C' ? '#A5704A' : S.cap); box(c, a - 1, y - h - t + 2, w + 2, 2, lit(S.cap, .7)); under(c, a, y - h + 2, w, 7, .35); }
  function lowSide(c, x, y0, y1, n) { const { h, t } = PW(n), S = ST[n], L = y1 - y0; if (L < 4) return; c.fillStyle = hgrad(c, x + t / 2, x + t / 2 + 34, 'rgba(66,34,44,.34)', 'rgba(66,34,44,0)'); c.fillRect(x + t / 2, y0 - h * .3, 34, L + h * .3); const top = n === 7 ? '#FFFFFF' : S.cap === '#D98F6C' ? '#A5704A' : S.cap;
    if (n === 7) { c.fillStyle = 'rgba(150,212,206,.4)'; c.fillRect(x - t / 2, y0 - h, t, L + h); box(c, x - t / 2, y0 - h - 5, t, L, 'rgba(255,255,255,.92)'); box(c, x - t / 2, y1 - h - 5, t, h + 5, '#D5E2DE'); return; }
    box(c, x - t / 2, y0 - h - t + 2, t, L + t - 2, top); box(c, x - t / 2, y0 - h - t + 2, 2.4, L + t - 2, lit(top, .6)); const fc = n < 3 ? S.wc : n === 3 ? '#94623F' : n === 4 ? '#D9C49C' : n === 5 ? '#D9C6A2' : '#E4DCC6'; c.fillStyle = vgrad(c, y1 - h, y1, lit(fc, .15), dim(fc, .2)); c.fillRect(x - t / 2, y1 - h, t, h); }

  /* ---------- what moves on the outside ---------- */
/* the one who rides the glass lift, standing on its floor */
  const wp = i => { const l = typeof wear === 'function' ? i % 2 ? patient(1 + i % 13) : wear('carer', i) : LOOKS[i % 13]; return spr('b3wp' + (l.v || l.id), [-30, -112, 30, 6], c => drawPerson(c, l, { x: 0, y: 0, t: 1, mood: 1, closed: 0, pose: 'idle' })); };
  function live(c, key, t, view, ox, oy, o = {}) {
    for (const pass of ['wall', 'roof']) { const L = LIVE[key + pass]; if (!L) continue; const vis = (x, y, m = 60) => !view || x + ox + m > view[0] && x + ox - m < view[2] && y + oy + m > view[1] && y + oy - m < view[3];
      for (const [x, y, st, k] of L.smoke) if (vis(x, y - 60, 160)) PR.smoke(c, x, y, t, st ? '#FFFFFF' : '#E3D6CA', st ? .34 : .2, 130 * k, st ? 1.7 : 1);
      for (const [x, y, col] of L.flag) { if (!vis(x, y)) continue; stroke(c, line(x, y, x, y - 58), '#F4E6CC', 4); c.fillStyle = col; c.beginPath(); c.moveTo(x + 2, y - 56); const w = i => sin(t * 4 - i * 1.4) * 3.4 * i * .5; c.quadraticCurveTo(x + 16, y - 60 + w(1), x + 40, y - 53 + w(2)); c.lineTo(x + 34, y - 43 + w(2)); c.lineTo(x + 40, y - 32 + w(2)); c.quadraticCurveTo(x + 16, y - 36 + w(1), x + 2, y - 34); c.fill(); }
      for (const [x, y, r] of L.clock) { if (!vis(x, y)) continue; for (const [a, l, w] of [[t * .05, .5, 4.4], [t * .6, .76, 3]]) stroke(c, line(x, y, x + sin(a) * r * l, y - cos(a) * r * l), '#12343B', w * r / 34); }
      for (const [x, y, r, col, a, bl] of L.lamp) if (vis(x, y)) glow(c, x, y, r, col, bl ? a * clamp(sin(t * 3) * 2) : a * (.85 + .15 * sin(t * 7 + x)));
      if (L.bell) L.bell.forEach(([x, y], i) => { const a = sin(t * 2.2 + i) * .22 * clamp(sin(t * .4) * 3); c.save(); c.translate(x, y); c.rotate(a); put(c, spr('b3bell', [-20, -4, 20, 44], q => clay(q, path(p => { p.moveTo(-5, 0); p.quadraticCurveTo(-9, 18, -16, 31); p.quadraticCurveTo(0, 37, 16, 31); p.quadraticCurveTo(9, 18, 5, 0); p.closePath(); }), '#C9953E', { d: 5 }))); c.restore(); });
      L.lift.forEach(([x, y0, y1], i) => { const u = (t * .07 + i * .5) % 1, z = ease(clamp(abs(u * 2 - 1) * 1.3 - .15)), y = lerp(y0, y1, z); if (!vis(x, y)) return; box(c, x - 1, y1 - 80, 2, y - y1, '#2E454C'); box(c, x - 19, y - 84, 38, 84, '#FFE9B8'); box(c, x - 19, y - 84, 38, 5, '#5FA8A0'); const er = typeof V === 'object' ? V.era : 0; if (typeof V === 'object') V.era = 7; const s = wp(i * 5 + 4); if (typeof V === 'object') V.era = er; const kx = s.cv.width / s.w; c.drawImage(s.cv, 6 * kx, 0, 48 * kx, 112 * kx, x - 16.5, y - 82, 33, 77); box(c, x - 19, y - 5, 38, 5, '#5FA8A0'); glow(c, x, y - 40, 44, '#FFD58A', .25); });
      for (const [x, y] of L.spin) { put(c, spr('b3dish', [-34, -70, 34, 10], q => { stroke(q, line(0, 6, 0, -26), '#8A9A9C', 6); stroke(q, line(-9, 6, 9, 6), '#8A9A9C', 5); q.save(); q.translate(0, -36); q.rotate(-.5); clay(q, path(p => { p.moveTo(-28, -4); p.quadraticCurveTo(0, 30, 28, -4); p.closePath(); }), '#EAF0EC', { d: 5, g: 0 }); clay(q, oval(0, -4, 28, 7), '#C6D3D0', { d: 3, g: 0 }); stroke(q, line(0, -4, 0, -24), '#8A9A9C', 3); clay(q, oval(0, -26, 4, 4), '#FF8F70', { d: 2, g: 0 }); q.restore(); }), x, y); }
      if (o.heli) for (const [x, y] of L.heli) if (vis(x, y, 220)) heli(c, x, y, t); }
  }
  function heli(c, x, y, t) { const u = (t / 26) % 1, up = u > .55 && u < .95 ? ease(clamp(min(u - .55, .95 - u) * 9)) : 0, spin = u > .45 ? 1 : clamp((.12 - u) * 9), hx = x + up * 260, hy = y - up * 330 + sin(t * 2) * 3 * up; c.save(); c.translate(hx, hy); c.rotate(up * .05); c.scale(1.25, 1.25); put(c, spr('b3heli', [-110, -84, 110, 20], q => { for (const s of [-1, 1]) stroke(q, line(-34 + s * 5, -14, -38 + s * 5, 2), '#6E7E82', 4); stroke(q, line(-60, 3, 44, 3), '#6E7E82', 5); for (const v of [20]) stroke(q, line(v, -12, v + 6, 2), '#6E7E82', 4); const p = path(k => { k.moveTo(-104, -40); k.lineTo(-30, -52); k.quadraticCurveTo(10, -66, 38, -48); k.quadraticCurveTo(64, -30, 46, -14); k.quadraticCurveTo(0, -4, -34, -14); k.lineTo(-104, -32); k.closePath(); }); clay(q, p, '#F7F5EC', { d: 7, g: 0 }); clay(q, path(k => { k.moveTo(8, -52); k.quadraticCurveTo(34, -50, 48, -30); k.lineTo(12, -28); k.closePath(); }), '#5FA8C0', { d: 4, g: 0 }); q.fillStyle = '#FF8F70'; q.fillRect(-60, -34, 66, 6); flameMark(q, -14, -40, 10, '#12343B'); clay(q, path(k => { k.moveTo(-104, -40); k.lineTo(-116, -64); k.lineTo(-102, -64); k.lineTo(-88, -40); k.closePath(); }), '#FF8F70', { d: 3, g: 0 }); post(q, 2, -70, -56, 6, '#6E7E82'); })); c.fillStyle = `rgba(60,80,86,${spin ? .28 : 0})`; c.beginPath(); c.ellipse(2, -72, 92, 8, 0, 0, TAU); c.fill(); const a = spin ? t * 26 : .4; for (const k of [0, PI]) stroke(c, line(2, -72, 2 + cos(a + k) * 90, -72 + sin(a + k) * 7), '#3E5056', 4); c.restore(); }

  /* ---------- putting it together ---------- */
  const G = {};
  function geo(n) { return G[n] || (G[n] = { ...GEO(n), n }); }
  function layer(key, g, n, pass, o) {                     // pass: shell | wall | roof | front
    const { S, x0, x1, yN, yS } = g, T = yN - S.H, e = OFF + S.t + S.side + 10, b = pass === 'shell' ? [x0 - 74, T - 4, x1 + 110, yS + (o.small ? 230 : 56)] : pass === 'front' ? [x0 - 50, yS - 118, x1 + 60, yS + 34] : pass === 'wall' ? [x0 - e, T - (n === 7 && !o.small ? 870 : n === 6 && !o.small ? 660 : S.up * .84), x1 + e, T + 26] : [x0 - e, T - S.up - (o.small || n < 4 ? 40 : 0), x1 + e, T + 44];
    return big(key + pass, b, c => { if (pass === 'shell') shell(c, g, n, o); else if (pass === 'front') frontWall(c, g, n); else { const L = LIVE[key + pass] = newL(), was = V.era; V.era = n; (o.small ? houseFac : FAC[n])(c, g, L, pass); V.era = was; } });
  }
  const at = (c, x, y, f) => { c.save(); c.translate(x * M, y * MY); f(); c.restore(); };
  const LAY = ['shell', 'wall', 'roof'];
  const roomList = n => roomsOf(n).map((r, i) => Array.isArray(r) ? { id: r[0], x0: r[1], y0: r[2], x1: r[3], y1: r[4] } : r);
  /* places under the open sky that belong to the house: a floor and a cloth or glass roof at the back */
  function outRoom(c, r, n) { const W = r.w * M, D = r.d * MY, ac = ACC[r.id] || P.coral; put(c, spr('b3out' + r.id + n, [-60, -150, W + 60, D + 40], q => { soft(q, rrect(4, 4, W, D, 14), SH, .4, 8, 2, 5); if (n < 4) { clay(q, rrect(0, 0, W, D, 30), '#CFA06C', { d: 8 }); blotch(q, 20, 14, W - 40, D - 28, '#CFA06C', 40, .2); } else { clay(q, rrect(0, 0, W, D, 8), '#E6E1D2', { d: 6, g: 0 }); q.strokeStyle = ac; q.lineWidth = 6; q.strokeRect(12, 12, W - 24, D - 24); }
      const wood = n < 4; for (const x of [16, W - 16]) if (wood) PR.woodPole(q, x, 14, x, -98, 9); else post(q, x, -112, 14, 9, '#4F8A86'); const m = 7, w = (W + 16) / m; for (let i = 0; i < m; i++) { const x = -8 + i * w, p = path(k => { k.moveTo(x + 9 - i * 2.6, -138); k.lineTo(x + w + 9 - (i + 1) * 2.6, -138); k.lineTo(x + w, -92); k.quadraticCurveTo(x + w / 2, -78, x, -92); k.closePath(); }); clay(q, p, i % 2 ? '#F6E8CC' : ac, { d: 5, g: 0 }); } badge(q, W / 2, -112, r, ac); }), r.x * M, r.y * MY); }
  function back(c, n, t, o = {}) { if (n < 1) return; const g = geo(n), k = 'm' + n; at(c, CX, CY, () => { for (const p of LAY) putBig(c, layer(k, g, n, p, { rooms: roomList(n) }), CX * M, CY * MY, o.view); if (o.light >= 0) wallLamps(c, g, n, o.light, t); if (o.live !== 0) live(c, k, t, o.view, CX * M, CY * MY, o); }); }
  function wallLamps(c, g, n, k, t) { const m = max(2, Math.round(g.W / 260)); for (let i = 0; i < m; i++) { const x = lerp(g.x0, g.x1, (i + .5) / m) + (m % 2 && i === m >> 1 ? 60 : 0), y = g.yN - g.S.H + 58; put(c, spr('b3wl' + k, [-18, -30, 18, 22], q => { if (k < 1) clay(q, path(p => { p.moveTo(-12, 0); p.quadraticCurveTo(0, 16, 12, 0); p.closePath(); }), '#B5694A', { d: 3, g: 0 }); else if (k < 2) { stroke(q, line(0, -28, 0, -12), '#5E3D2A', 3); clay(q, rrect(-9, -12, 18, 24, 5), '#FFD48A', { d: 3, g: 0, hi: 1 }); bar(q, -11, -15, 22, 5, '#5E3D2A', { sh: 0 }); bar(q, -11, 10, 22, 4, '#5E3D2A', { sh: 0 }); } else { stroke(q, line(0, 16, 0, 4), '#E2B25B', 5); clay(q, oval(0, -6, 11, 12), '#FFF6D6', { d: 3, g: 0, hi: 1 }); } }), x, y); if (k < 1) PR.flames(c, x, y, .26, t + x); glow(c, x, y - 4, 60 + k * 16, '#FFC56A', .4 + .04 * sin(t * 6 + x)); } }
  function front(c, n, t, o = {}) { if (n < 1) return; const g = geo(n); at(c, CX, CY, () => { putBig(c, layer('m' + n, g, n, 'front', {}), CX * M, CY * MY, o.view); doorGlow(c, g, n, t); }); }
  function doorGlow(c, g, n, t) { if (n < 3) return; const h = [0, 0, 0, 84, 84, 84, 92, 74][n]; for (const s of [-1, 1]) glow(c, s * g.S.door * M / 2, g.yS - h - 16, 44, '#FFC56A', .34 + .05 * sin(t * 5 + s)); }
  /* low walls inside: from the edges of the rooms, with an opening where the room says so */
  const WALLS = {};
  function walls(n) {
    if (WALLS[n]) return WALLS[n]; const S = ST[n], out = [], hw = S.w / 2, hd = S.d / 2, near = (a, b) => abs(a - b) < .3, V = [], Hz = [];
    for (const r of roomList(n)) { if (r.open) continue; const d = r.doors || [];
      const cut = (a, b, side) => { let L = [[a, b]]; for (const q of d) if (q.side === side) L = L.flatMap(([u, v]) => [[u, min(v, q.at - q.w / 2)], [max(u, q.at + q.w / 2), v]]).filter(([u, v]) => v - u > .15); return L; };
      if (!near(r.y1, hd)) for (const [a, b] of cut(r.x0, r.x1, 's')) Hz.push([a, b, r.y1]); if (!near(r.y0, -hd)) for (const [a, b] of cut(r.x0, r.x1, 'n')) Hz.push([a, b, r.y0]);
      if (!near(r.x0, -hw)) for (const [a, b] of cut(r.y0, r.y1, 'w')) V.push([r.x0, a, b]); if (!near(r.x1, hw)) for (const [a, b] of cut(r.y0, r.y1, 'e')) V.push([r.x1, a, b]); }
    const uniq = (L, f) => L.filter((q, i) => L.findIndex(z => f(z, q)) === i);
    for (const [a, b, y] of uniq(Hz, (p, q) => near(p[0], q[0]) && near(p[1], q[1]) && near(p[2], q[2]))) out.push({ y, x0: a, x1: b, h: 1, f: c => lowWall(c, a * M, b * M, y * MY, n), box: [a * M - 6, y * MY - 70, b * M + 14, y * MY + 30] });
    /* long side walls in pieces, so that people sort right along them */
    for (const [x, a, b] of uniq(V, (p, q) => near(p[0], q[0]) && near(p[1], q[1]) && near(p[2], q[2]))) { const m = Math.ceil((b - a) / 1.2); for (let i = 0; i < m; i++) { const u = lerp(a, b, i / m), v = lerp(a, b, (i + 1) / m); out.push({ y: v, x0: x - .2, x1: x + .2, f: c => lowSide(c, x * M, u * MY, v * MY + (i < m - 1 ? 0 : 0), n), box: [x * M - 12, u * MY - 66, x * M + 46, v * MY + 6] }); } }
    for (const r of roomList(n)) for (const d of r.doors || []) if (d.side === 's' && ACC[r.id]) { const x = (d.at + d.w / 2 + .5) * M, y = r.y1 * MY; out.push({ y: r.y1 + .02, x0: d.at, x1: d.at + 1, box: [x - 24, y - 60, x + 24, y + 6], f: c => { const Y = y - (n === 7 ? 30 : 22); soft(c, oval(x, Y, 17, 17), SH, .5, 4, 0, 3); clay(c, oval(x, Y, 17, 17), '#FFF4E2', { d: 3, g: 0 }); clay(c, oval(x, Y, 14, 14), ACC[r.id], { d: 3, g: 0 }); icon(c, r.id, x, Y, .74); } }); }
    return WALLS[n] = out;
  }
  function parts(n) {
    if (n < 1) return []; const S = ST[n], L = walls(n).map((w, i) => ({ y: CY + w.y, x0: CX + w.x0, x1: CX + w.x1, draw: c => at(c, CX, CY, () => put(c, spr('b3w' + n + '_' + i, w.box, w.f))) }));
    L.push({ y: CY + S.d / 2, x0: CX - S.w / 2, x1: CX + S.w / 2, front: 1, draw: (c, t, o) => front(c, n, t, o) }); for (const r of outRooms(n)) L.push({ id: r.id, y: r.y + .02, x0: r.x, x1: r.x + r.w, draw: (c, t, o) => { if (!o || !o.has || o.has(r.id)) outRoom(c, r, n); } }); return L;
  }
  /* ---------- side houses. h: { id, x, y, w, d } with x, y the middle in metres; an id is looked up in the plan ---------- */
  let findHouse = (id, n) => typeof STAGES !== 'undefined' && STAGES[n] ? STAGES[n].houses.find(h => h.id === id) : null; const HG = {};
  const hh = (h, n) => typeof h === 'string' ? findHouse(h, n) : h, hk = (h, n) => 'h' + h.id + n;
  const hgeo = (h, n) => HG[hk(h, n)] || (HG[hk(h, n)] = houseG(h, n));
  function house(c, h, n, t, o = {}) { h = hh(h, n); if (!h) return; const g = hgeo(h, n), k = hk(h, n); at(c, h.x, h.y, () => { for (const p of LAY) putBig(c, layer(k, g, n, p, { small: 1 }), h.x * M, h.y * MY, o.view); if (o.live !== 0) live(c, k, t, o.view, h.x * M, h.y * MY); }); }
  function houseFront(c, h, n, t, o = {}) { h = hh(h, n); if (!h) return; at(c, h.x, h.y, () => putBig(c, layer(hk(h, n), hgeo(h, n), n, 'front', { small: 1 }), h.x * M, h.y * MY, o.view)); }
  const houseParts = (h, n) => { h = hh(h, n); return h ? [{ y: h.y - h.d / 2, x0: h.x - h.w / 2, x1: h.x + h.w / 2, draw: (c, t, o) => house(c, h, n, t, o) }, { y: h.y + h.d / 2, x0: h.x - h.w / 2, x1: h.x + h.w / 2, front: 1, draw: (c, t, o) => houseFront(c, h, n, t, o) }] : []; };

  /* everything of a stage in one list: main building (its back half at its north edge), walls, front, houses */
  const items = (n, houses = []) => (n < 1 ? [] : [{ y: CY - ST[n].d / 2, x0: CX - ST[n].w / 2, x1: CX + ST[n].w / 2, draw: (c, t, o) => back(c, n, t, o) }, ...parts(n)]).concat(houses.flatMap(h => houseParts(h, n)));

  /* ---------- the big scene ---------- */
  /* boxes the frame is made of: [left, right, height over the inner wall] in px */
  const SKY = n => { const g = geo(n), a = g.x0 - OFF - g.S.t, b = g.x1 + OFF + g.S.t; return [[], [[a - 20, b + 20, 120]], [[a, b, 30], [g.x0 + 6, g.x0 + 6 + g.W * .47, 150]], [[a, b, 62]], [[a, b, 128], [b - 178, b, 350]], [[a, b, 176], [a, a + 232, 260], [b - 232, b, 260], [-165, 165, 290]], [[a, b, 254], [a, a + 300, 372], [b - 300, b, 372], [-215, 215, 396], [-76, 76, 630]], [[a, b, 104], [a + 60, a + 700, 416], [b - 760, b - 60, 520], [-260, 260, 832]]][n]; };
  function frame(c, g, boxes, u, n) {                      // u 0..1
    const T = g.yN - g.S.H, wood = n < 6, col = wood ? '#B98452' : '#C4573E', R = rng(9), dark = dim(col, .5), bm = (x0, y0, x1, y1, w, k) => { k = backOut(k); if (k <= 0) return; const X = lerp(x0, x1, k), Y = lerp(y0, y1, k); c.lineCap = 'butt'; c.strokeStyle = dark; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(X, Y); c.stroke(); c.strokeStyle = col; c.lineWidth = w * .66; c.beginPath(); c.moveTo(x0 - 1, y0 - 1); c.lineTo(X - 1, Y - 1); c.stroke(); };
    const w = n < 3 ? 9 : 12;
    for (const [i, x] of [[0, g.x0], [1, g.x1]]) { bm(x, g.yS, x, g.yS - 60, w, u * 5); bm(x, g.yS, x, g.yN, w * .7, u * 4 - .3); bm(x, lerp(g.yS, g.yN, .5), x + (i ? 9 : -9), lerp(g.yS, g.yN, .5) - g.S.H * .8, w, u * 5 - .4); }
    bm(g.x0, g.yN, g.x1, g.yN, w * .7, u * 4);
    boxes.forEach(([a, b, h], j) => { const m = max(2, Math.round((b - a) / (n < 4 ? 120 : 150))), fl = max(1, Math.round((h + g.S.H) / 116)), top = T - h; for (let i = 0; i <= m; i++) bm(lerp(a, b, i / m), g.yN, lerp(a, b, i / m), top, w, u * 2.6 - .25 - R() * .35 - j * .18); for (let k = 1; k <= fl; k++) { const y = lerp(g.yN, top, k / fl); bm(a, y, b, y, w, u * 2.6 - .7 - k * .1 - j * .18); if (k > 1) for (let i = 0; i < m; i += 2) bm(lerp(a, b, i / m), y, lerp(a, b, (i + 1) / m), lerp(g.yN, top, (k - 1) / fl), w * .5, u * 2.6 - 1 - k * .1 - j * .18); } });
  }
  function dustLine(c, x0, x1, y, a, t, k = 1) { if (a <= 0) return; const n = floor((14 + (x1 - x0) / 42) * (.5 + Q * .5)); k *= 1 + (x1 - x0) / 4200; for (let i = 0; i < n; i++) { const u = (t * .9 + i * .377) % 1, x = lerp(x0, x1, (i * .618) % 1) + sin(i * 7 + t) * 20; puff(c, x + (u - .5) * 60 * sin(i), y + 10 - u * 70 * k, (38 + u * 74) * k, i % 3 ? '#F0DDBC' : '#CDAA82', a * sin(u * PI) * 1.1); } }
  function chips(c, x0, x1, y, a, t, col) { if (a <= 0) return; for (let i = 0; i < 26 * (.4 + Q * .6); i++) { const u = (t * .8 + i * .23) % 1, x = lerp(x0, x1, (i * .618 + .1) % 1) + sin(i * 5) * 120 * u, yy = y - 110 * u * (1 + i % 3 * .4) + 260 * u * u; c.save(); c.globalAlpha = a * (1 - u * .6); c.translate(x, yy); c.rotate(i + t * 7); box(c, -8, -4, 13 + i % 4 * 3, 8, [col, dim(col, .3), lit(col, .3)][i % 3]); c.restore(); } }
  /* one building going down (q 0..1) or coming up (q 0..1), origin at its middle */
  function down(c, g, n, key, q, t, o, view, wx, wy) {
    const top = g.yN - g.S.H - g.S.up, e = ease(clamp(q)), cut = lerp(top, g.yS + 50, e), sh = sin(t * 60) * 5 * (1 - q); if (q >= 1) return; const drop = (cut - top) * .25;
    c.save(); c.beginPath(); c.rect(g.x0 - 200, cut, g.W + 460, g.yS + 250 - cut); c.clip(); c.translate(sh, min(drop, 60)); for (const p of LAY) putBig(c, layer(key, g, n, p, o), wx, wy, null); putBig(c, layer(key, g, n, 'front', o), wx, wy, null); c.restore();
    chips(c, g.x0, g.x1, cut + 30, 1 - q, t, g.S.wc); dustLine(c, g.x0 - 60, g.x1 + 60, cut + 40, min(1, (1 - q) * 3), t, 1.5); dustLine(c, g.x0 - 90, g.x1 + 90, g.yS + 20, min(1, q * 4), t + 3, 1.3);
  }
  function up(c, g, n, key, q, t, o, wx, wy, boxes) {       // q: 0 .3 frame, .3 .72 walls, .72 .84 roof, .86 1 light
    if (q <= 0) return; const T = g.yN - g.S.H, top = T - g.S.up, fl = ease(clamp(q / .22)), wl = ease(clamp((q - .26) / .44)), rf = clamp((q - .68) / .16), li = clamp((q - .86) / .14);
    /* the floor spreads from the fire outwards */
    const A = p => putBig(c, layer(key, g, n, p, o), wx, wy, null);
    c.save(); c.beginPath(); c.rect(g.x0 * fl, lerp(0, g.yN, fl), g.W * fl, lerp(0, g.yS - g.yN, fl)); c.clip(); A('shell'); c.restore();
    if (q < .74) frame(c, g, boxes, clamp(q / .34) * 1.1, n);
    if (wl > 0) { const cut = lerp(g.yS + 60, T - g.S.up * .8, wl); c.save(); c.beginPath(); c.rect(g.x0 - 220, cut, g.W + 460, g.yS + 250 - cut); c.clip(); A('shell'); A('wall'); if (wl < 1) { c.restore(); c.save(); c.beginPath(); c.rect(g.x0 - 220, cut, g.W + 460, g.yS + 250 - cut); c.clip(); } A('front'); c.restore(); if (wl < 1) { dustLine(c, g.x0 - 40, g.x1 + 40, cut + 14, .6, t, .8); chips(c, g.x0, g.x1, cut, .7, t, g.S.wc); } }
    if (rf > 0) { const k = rf < 1 ? 1 - backOut(rf) : 0; c.save(); c.globalAlpha *= clamp(rf * 4); c.translate(0, -k * 260); A('roof'); c.restore(); if (rf > .5) dustLine(c, g.x0 - 60, g.x1 + 60, T, (1 - rf) * 1.6, t, 1.1); }
    /* lights out until the end, then all on */
    if (wl > .1 && li < 1) { c.save(); c.globalAlpha = .34 * (1 - li) * min(1, wl * 2); c.fillStyle = '#1C2C44'; c.fillRect(g.x0, g.yN, g.W, g.yS - g.yN); for (const p of ['wall', 'roof']) { const L = LIVE[key + p]; if (L && (p === 'wall' ? wl > .9 : rf >= 1)) for (const [x, y, w, h] of L.win) { c.globalAlpha = .62 * (1 - li); c.fillRect(x, y, w, h); } } c.restore(); }
    if (li > 0) { const a = sin(li * PI), R = g.W * .62; glow(c, 0, 0, R * 1.5, '#FFC56A', a * .42 * min(1, 900 / g.W)); for (const p of ['wall', 'roof']) { const L = LIVE[key + p]; if (L) L.win.forEach(([x, y, w, h], i) => glow(c, x + w / 2, y + h / 2, w * 1.5, '#FFD58A', a * .6 * (Q > .5 || i % 2 ? 1 : 0))); } for (let i = 0; i < 22 * Q + 6; i++) { const u = (i * .618) % 1, x = lerp(g.x0 - 40, g.x1 + 40, u), y = T - g.S.up * .6 * ((i * .37) % 1) + 200 * ((i * .73) % 1), s = (9 + g.W / 180) * sin(clamp(li * 1.6 - (i % 5) * .12) * PI); if (s > 0) star(c, x, y, s); } }
  }
  function star(c, x, y, s) { if (c.gl) return star8(c, x, y, s, '#FFF6D0', 1); c.fillStyle = '#FFF6D0'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, r = i % 2 ? s * .3 : s; c.lineTo(x + cos(a) * r, y + sin(a) * r); } c.fill(); }
  /* o.houses: side houses that stand now; o.keep: they stay (only the main building changes). o.view as in back() */
  function scene(c, from, to, p, t, o = {}) {
    const d = clamp(p / .24), u = clamp((p - .18) / .82), HF = o.houses || [], HT = o.newHouses || HF;
    if (HF.length && d < 1) for (const h of HF) { const g = hgeo(h, from); at(c, h.x, h.y, () => o.keep ? 0 : down(c, g, from, hk(h, from), d, t, { small: 1 }, null, h.x * M, h.y * MY)); }
    at(c, CX, CY, () => { if (from > 0 && d < 1) down(c, geo(from), from, 'm' + from, d, t, { rooms: roomList(from) }, null, CX * M, CY * MY); if (to > 0) up(c, geo(to), to, 'm' + to, u, t, { rooms: roomList(to) }, CX * M, CY * MY, SKY(to)); });
    /* the fire never goes out: the old hearth burns in the open until the walls are up, then it becomes the new one */
    if (o.heart !== 0) at(c, CX, CY, () => { const a = clamp((u - .7) / .16); if (a <= 0) echo(c, 'oldheart' + from, 30, () => Equip.heart(c, from, t, .6)); else if (a < 1) Equip.swap(c, 'heart', from, to, a, t); else echo(c, 'newheart' + to, 30, () => Equip.heart(c, to, t, 1)); });
    if (to < 6) for (const [i, h] of HT.entries()) { if (o.keep) { house(c, h, u > .5 ? to : from, t, o); houseFront(c, h, u > .5 ? to : from, t, o); } else houseUp(c, h, to, clamp(u * 1.25 - .1 * i), t); }
    if (from === 0 && d < 1) at(c, CX, CY, () => dustLine(c, -160, 160, 40, 1 - d, t));
    if (to > 0 && p > .97) at(c, CX, CY, () => { c.globalAlpha *= clamp((p - .97) * 33); if (o.light >= 0) wallLamps(c, geo(to), to, o.light, t); live(c, 'm' + to, t, o.view, CX * M, CY * MY, o); });
  }
  function houseUp(c, h, n, q, t) { h = hh(h, n); if (!h) return; const g = hgeo(h, n), a = g.x0 - OFF - g.S.t, b = g.x1 + OFF + g.S.t; at(c, h.x, h.y, () => up(c, g, n, hk(h, n), q, t, { small: 1 }, h.x * M, h.y * MY, [[a, b, n < 3 ? 40 : 100]])); }
  function* prepare(n, houses = []) { const L = []; if (n > 0) for (const p of [...LAY, 'front']) L.push(layer('m' + n, geo(n), n, p, { rooms: roomList(n) })); for (let h of houses) { h = hh(h, n); if (h) for (const p of [...LAY, 'front']) L.push(layer(hk(h, n), hgeo(h, n), n, p, { small: 1 })); } for (const b of L) for (const q of b.t) if (!q.cv) { bakeTile(b, q); yield; } for (const [i, w] of (n > 0 ? walls(n) : []).entries()) { spr('b3w' + n + '_' + i, w.box, w.f); if (i % 12 === 11) yield; } }
  function release(n, only) { for (const K of [...TILES.keys()]) { const [s, k] = K.split('|'); if (only && +s !== only) continue; if (k.startsWith('m' + n) || /^h/.test(k) && new RegExp(n + '(shell|wall|roof|front)$').test(k)) { for (const q of TILES.get(K).t) if (q.cv) { q.cv.width = q.cv.height = 1; q.cv = null; } TILES.delete(K); } } if (!only) for (const k of [...SPR.keys()]) if (k.startsWith('b3w' + n + '_')) SPR.delete(k); }
  const info = n => { const S = ST[n]; if (n < 1) return { x0: CX, y0: CY, x1: CX, y1: CY, top: CY - 3, door: [CX, CY + 3], floors: 0 }; return { x0: CX - S.w / 2, y0: CY - S.d / 2, x1: CX + S.w / 2, y1: CY + S.d / 2, top: CY - S.d / 2 - (S.H + S.up * .95) / MY, door: [CX, CY + S.d / 2], doorW: S.door, floors: [0, 1, 2, 2, 2, 3, 4, 9][n] }; };
  return { back, front, parts, house, houseFront, houseParts, houseUp, scene, prepare, release, info, icon, items, heli, flameMark, badge, ACC, ST, star, puffs: dustLine, tex, tiles, bar, post, box, vgrad, hgrad, lightOn, under,
    pics: n => { const o = []; for (const [K, b] of TILES) { const k = K.split('|')[1]; if (k.startsWith('m' + n) || /^h/.test(k) && k.replace(/[a-z]+$/, '').endsWith(n)) for (const q of b.t) if (q.cv) o.push({ u: q.u, cv: q.cv, kill: () => { q.cv = null; } }); } return o; },
    memory: () => { let n = 0; for (const b of TILES.values()) for (const q of b.t) if (q.cv) n += q.cv.width * q.cv.height * 4; return n / 1e6; },
    set detail(v) { Q = clamp(v); }, get detail() { return Q; }, set rooms(f) { roomsFrom = f; }, set houses(f) { findHouse = f; }, reset() { for (const k in WALLS) delete WALLS[k]; },
    /* for 33-mega.js, which draws stages 8 to 11 */ kit: { win, looker, sign, sun, wallShelf, innerDoor, floorTex, blotch, column, inside, side, fireRing, FAC, newL, geo, grain, doorPost, bush, wp, hang },
    heart: (c, n, t, busy) => at(c, CX, CY, () => Equip.heart(c, n, t, busy)) };
})();
const buildScene = (c, fromStage, toStage, p, t, o) => Build.scene(c, fromStage, toStage, p, t ?? performance.now() / 1000, o);
const houseScene = (c, h, stage, p, t) => Build.houseUp(c, h, stage, p, t ?? performance.now() / 1000);
