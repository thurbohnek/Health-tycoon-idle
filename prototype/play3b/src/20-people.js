/* ===== people: baked clay body and head, live limbs and faces ===== */
const SKIN = ['#6B4230', '#8A5638', '#A96F48', '#C68E63', '#DDAE84', '#EBC6A0'];
const LOOKS = [
  /* 0 the healer (player) */ { s: 1.04, w: 1, skin: 1, hair: '#2B1D1C', hs: 'topknot', beard: '#2B1D1C', cloth: '#F1E3CB', trim: '#8A5A3A', cut: 'robe', belt: '#3E6B62', scarf: 1 },
  /* 1 first patient */ { s: .98, w: 1.02, skin: 3, hair: '#E9E2DA', hs: 'bun', cloth: '#7F9BA8', trim: '#E8D9BF', cut: 'robe', old: 1, shawl: '#A9B9B5' },
  { s: 1.08, w: 1.14, skin: 0, hair: '#1E1717', hs: 'short', beard: '#1E1717', cloth: '#B9783F', trim: '#F0D9AE', cut: 'tunic', belt: '#5A3526' },
  { s: .72, w: .98, skin: 4, hair: '#A55A2C', hs: 'mop', cloth: '#C9A94E', trim: '#7A5A2E', cut: 'tunic', kid: 1, belt: '#7A4A2E' },
  { s: 1, w: .94, skin: 2, hair: '#2A1B1A', hs: 'long', cloth: '#A85A52', trim: '#F2D7A6', cut: 'robe', belt: '#E2B25B' },
  { s: 1.02, w: 1.3, skin: 4, hair: '#6E4A32', hs: 'bald', beard: '#7A5236', cloth: '#6F7F5A', trim: '#D9C79A', cut: 'tunic', belt: '#4A3226' },
  { s: .97, w: 1, skin: 0, hair: '#241A1C', hs: 'puffs', cloth: '#D8A35C', trim: '#6E3B34', cut: 'robe', belt: '#6E3B34' },
  { s: .95, w: .92, skin: 5, hair: '#D9D2C8', hs: 'bald', beard: '#E9E4DC', cloth: '#8C6F88', trim: '#E6D3B3', cut: 'robe', old: 1, stick: 1 },
  { s: 1.03, w: .96, skin: 3, hair: '#3A2620', hs: 'wrap', wrap: '#4F7F86', cloth: '#E0C9A2', trim: '#4F7F86', cut: 'robe', belt: '#4F7F86' },
  { s: .8, w: .94, skin: 1, hair: '#221819', hs: 'braids', cloth: '#7FA08A', trim: '#F0DDB6', cut: 'robe', kid: 1 },
  { s: 1.1, w: 1.04, skin: 2, hair: '#1F1818', hs: 'long', beard: '#1F1818', cloth: '#5C6E8E', trim: '#D9BE8C', cut: 'tunic', belt: '#8B4E34' },
  { s: .99, w: 1.18, skin: 5, hair: '#B4582E', hs: 'bun', cloth: '#8FA36A', trim: '#F2E3C2', cut: 'robe', shawl: '#C98A5E' },
  { s: 1.01, w: 1.06, skin: 1, hair: '#CFC7BE', hs: 'wrap', wrap: '#B5523F', cloth: '#C9B089', trim: '#B5523F', cut: 'robe', old: 1, stick: 1 },
  { s: .68, w: 1, skin: 0, hair: '#1E1717', hs: 'puffs', cloth: '#C7705A', trim: '#F2D7A6', cut: 'tunic', kid: 1 }
];
const STAFF = {
  helper1: { s: 1, w: .96, skin: 4, hair: '#7A3E24', hs: 'braids', cloth: '#E3D2B2', trim: '#B98652', cut: 'robe', belt: '#8A5A3A', staff: 1 },
  helper2: { s: 1.05, w: 1.06, skin: 0, hair: '#1E1717', hs: 'short', cloth: '#DCCBAF', trim: '#9A6B45', cut: 'robe', belt: '#8A5A3A', staff: 1 },
  runner: { s: .93, w: .9, skin: 2, hair: '#2A1B1A', hs: 'mop', cloth: '#D9B27A', trim: '#7A4A2E', cut: 'tunic', belt: '#6E8F4E', basket: 1, staff: 1 },
  waterT: { s: 1.03, w: .96, skin: 1, hair: '#2A1B1A', hs: 'wrap', wrap: '#3E8FA8', cloth: '#A9D3DA', trim: '#1F6F8B', cut: 'robe', belt: '#1F6F8B', jug: 1, staff: 1 },
  herbT: { s: 1.08, w: 1.12, skin: 3, hair: '#5E3A26', hs: 'wrap', wrap: '#6E8F3E', beard: '#5E3A26', cloth: '#C6D09A', trim: '#4F7A2E', cut: 'robe', belt: '#4F7A2E', seeds: 1, staff: 1 }
};
let LKN = 0;
for (const l of LOOKS.concat(Object.values(STAFF))) l.id = 'p' + LKN++;
const lookKey = l => l.id + (l.v || '');

/* body, anchor = middle of the hem line at the hips (0,0), neck at (0,-32) */
function bodySprite(l, kind) {                     // kind: stand | sit | back
  return spr('body' + kind + lookKey(l), [-34, -46, 34, 34], c => {
    const w = l.w, sh = 11.5 * w, hip = 12 * w, long = l.cut === 'robe', bot = kind === 'sit' ? 7 : long ? 22 : 10, hem = (long ? 15.5 : 14.5) * w;
    const belly = w > 1.1 ? 3.5 : 0;
    const p = path(q => {
      q.moveTo(-4, -33); q.bezierCurveTo(-sh, -33, -sh - 1.5, -28, -sh, -20);
      q.bezierCurveTo(-hip + 1 - belly, -8, -hip - 1 - belly, 0, -hem, bot); q.quadraticCurveTo(0, bot + 5, hem, bot);
      q.bezierCurveTo(hip + 1 + belly, 0, hip - 1 + belly, -8, sh, -20); q.bezierCurveTo(sh + 1.5, -28, sh, -33, 4, -33); q.closePath();
    });
    clay(c, p, l.cloth, { d: 8 });
    c.save(); c.clip(p);
    /* folds */
    for (const [x, b, k] of [[-6, -1, 1], [-1.5, 2, .8], [4, 1, 1], [8.5, -2, .7]]) { stroke(c, line(x * w * .75, -3 + b, x * w * 1.05, 8, x * w * 1.35, bot + 4), dim(l.cloth, .5), 1.7, .38 * k); stroke(c, line(x * w * .75 + 1.7, -3 + b, x * w * 1.05 + 1.8, 8, x * w * 1.35 + 2, bot + 4), lit(l.cloth, .6), 1, .4 * k); }
    /* hem band with a small woven pattern */
    const hb = line(-hem - 2, bot - 3.2, 0, bot + 1.8, hem + 2, bot - 3.2); stroke(c, hb, l.trim, 4.4); stroke(c, hb, lit(l.trim, .45), .9, .7);
    c.save(); c.setLineDash([1.6, 2.6]); stroke(c, hb, lit(l.cloth, .5), 1.5, .8); c.restore();
    /* belt */
    if (l.belt) { const b = line(-hip - 6, -6, 0, -3, hip + 6, -6); stroke(c, b, dim(l.belt, .4), 5.4, .7); stroke(c, b, l.belt, 4.4); stroke(c, b, lit(l.belt, .5), 1, .5); if (kind !== 'back') { stroke(c, line(4, -4, 6, 1, 5, 6), l.belt, 2.8); stroke(c, line(5, -4, 9, 0, 9, 4), dim(l.belt, .15), 2.4); } }
    if (kind !== 'back' && !l.shawl && !l.scarf) { /* neckline */ const n = path(q => { q.moveTo(-5, -34); q.quadraticCurveTo(1.5, -21, 7, -34); q.closePath(); }); c.fillStyle = mix(SKIN[l.skin], '#5a2b22', .22); c.fill(n); stroke(c, line(-5.5, -34, 1.5, -20.5, 7.5, -34), l.trim, 2.2); }
    if (l.apron) { const a = kind === 'back' ? path(q => { q.moveTo(-hip, -8); q.lineTo(hip, -8); q.lineTo(hip, -4); q.lineTo(-hip, -4); q.closePath(); }) : path(q => { q.moveTo(-5, -26); q.lineTo(7, -26); q.lineTo(8, -8); q.lineTo(11 * w, -6); q.lineTo(12.5 * w, bot - 1); q.lineTo(-9 * w, bot); q.lineTo(-9 * w, -6); q.lineTo(-6, -8); q.closePath(); }); clay(c, a, l.apron, { d: 4, g: 0 }); }
    if (l.sash) { /* trained helpers */ const s = line(-sh - 2, -29, 0, -14, hip + 2, -4); stroke(c, s, dim(l.sash, .35), 6.4, .6); stroke(c, s, l.sash, 5.2); stroke(c, line(-sh - 2, -30, 0, -15.4, hip + 2, -5.4), lit(l.sash, .6), 1.1, .8); }
    c.restore();
    if (l.shawl) { const s = path(q => { q.moveTo(-sh - 2.5, -22); q.bezierCurveTo(-sh - 1, -35, -4, -37, 0, -36); q.bezierCurveTo(5, -37, sh + 1, -35, sh + 2.5, -22); q.bezierCurveTo(sh, -15, 6, -16, 2, -11); q.bezierCurveTo(-3, -15, -sh, -15, -sh - 2.5, -22); q.closePath(); }); clay(c, s, l.shawl, { d: 5 }); }
    if (l.scarf) { /* the healer's coral scarf */
      const s = path(q => { q.moveTo(-sh * .82, -31); q.bezierCurveTo(-7, -38, 7, -38, sh * .82, -31); q.bezierCurveTo(sh * .9, -26, 5, -22, 0, -22.5); q.bezierCurveTo(-6, -22, -sh * .95, -26, -sh * .82, -31); q.closePath(); });
      clay(c, s, P.coral, { d: 4 }); stroke(c, line(-7, -31, 0, -26, 8, -30), dim(P.coral, .4), 1, .4); stroke(c, line(-5, -34, 1, -30, 8, -33.5), dim(P.coral, .4), 1, .35);
      if (kind !== 'back') { const t = path(q => { q.moveTo(3, -26); q.bezierCurveTo(8, -20, 7, -12, 9, -7); q.lineTo(3.4, -6); q.bezierCurveTo(3, -13, 1, -18, -1, -24); q.closePath(); }); clay(c, t, P.coral, { d: 3 }); stroke(c, line(3.3, -8.6, 8.8, -9.4), '#FFE1C9', 1.3, .9); }
    }
  });
}
/* head, anchor = bottom of the neck; drawn turned a little to the right */
function headSprite(l, back) {
  return spr('head' + (back ? 'b' : 'f') + lookKey(l), [-26, -44, 26, 14], c => {
    const sk = SKIN[l.skin], H = l.hair, r = 11.6, cy = -14.5, k = l.kid ? 1.12 : 1; c.save(); c.scale(k, k);
    const hairClay = (p, d = 4) => { clay(c, p, H, { d, hi: .5 }); };
    /* behind the head */
    if (l.hs === 'long') hairClay(blob([[-13, -24], [0, -32], [13, -24], [13.5, -8], [11, 3], [2, 1], [-6, 5], [-14, 4], [-14.5, -10]]));
    if (l.hs === 'braids' && !back) { for (const x of [-11.5, 10.5]) for (let i = 0; i < 4; i++) clay(c, oval(x + (x < 0 ? -1 : 1) * i * .4, -7 + i * 4.4, 3.5 - i * .35, 2.9), H, { d: 2, hi: .5 }); }
    if (l.hs === 'puffs') { clay(c, oval(-11.5, -23, 7), H, { d: 3.5, hi: .45 }); clay(c, oval(11, -24, 6.4), H, { d: 3.5, hi: .45 }); }
    if (l.hs === 'bun') clay(c, oval(back ? 0 : -6, -30, 6.2, 5.6), H, { d: 3, hi: .5 });
    if (l.hs === 'topknot') clay(c, oval(back ? 0 : -3, -31, 5, 5.4), H, { d: 3, hi: .5 });
    /* neck */ if (!back) clay(c, rrect(-4, -7, 8.4, 9, 3), mix(sk, '#5a2b22', .25), { d: 3 });
    /* skull with a soft jaw */
    const face = path(q => { q.moveTo(-r, cy - 1); q.bezierCurveTo(-r, cy - 15, r + .6, cy - 15, r + .6, cy - .5); q.bezierCurveTo(r + 1, cy + 6, 7.5, cy + 12.4, 2.6, cy + 12.2); q.bezierCurveTo(-4, cy + 12.4, -r, cy + 7, -r, cy - 1); q.closePath(); });
    if (back) { if (l.hs === 'bald') clay(c, face, sk, { d: 6 }); else hairClay(face, 6); }
    else {
      clay(c, face, sk, { d: 6, lo: .5 });
      c.save(); c.clip(face); const g = c.createRadialGradient(8, cy + 5, 0, 8, cy + 5, 6); g.addColorStop(0, 'rgba(226,92,70,.34)'); g.addColorStop(1, 'rgba(226,92,70,0)'); c.fillStyle = g; c.fillRect(-20, -40, 40, 50); const g2 = c.createRadialGradient(-4.4, cy + 5, 0, -4.4, cy + 5, 6); g2.addColorStop(0, 'rgba(226,92,70,.3)'); g2.addColorStop(1, 'rgba(226,92,70,0)'); c.fillStyle = g2; c.fillRect(-20, -40, 40, 50); c.restore();
      /* nose */ clay(c, path(q => { q.moveTo(2.8, cy - 1); q.bezierCurveTo(4.4, cy, 6.4, cy + 3.4, 4.6, cy + 4.2); q.bezierCurveTo(3, cy + 4.8, 1, cy + 4.4, 1.2, cy + 3.2); q.bezierCurveTo(2, cy + 2, 2, cy, 2.8, cy - 1); q.closePath(); }), lit(sk, .05), { d: 1.8, lo: .5, hi: .35, g: 0 });
      if (l.old) { stroke(c, line(-6, cy - 8, 1, cy - 9.2, 8, cy - 8), dim(sk, .5), .7, .4); stroke(c, line(-2, cy + 4.4, -3, cy + 6.4, -2, cy + 8), dim(sk, .5), .7, .5); }
    }
    /* beard */
    if (l.beard && !back) { const b = path(q => { q.moveTo(-r - .3, cy + 1); q.bezierCurveTo(-r, cy + 12, -3, cy + 17, 2.6, cy + 17); q.bezierCurveTo(8, cy + 16.6, r + 1.4, cy + 8, r + .9, cy + 1); q.bezierCurveTo(9.4, cy + 4.6, 8, cy + 5, 2.8, cy + 5); q.bezierCurveTo(-4, cy + 5, -8, cy + 5, -r - .3, cy + 1); q.closePath(); }); clay(c, b, l.beard, { d: 4, hi: .5 }); }
    /* ear */ if (!back && l.hs !== 'long') { clay(c, oval(-r + .6, cy + 1.6, 2.7, 3.6, .15), sk, { d: 2 }); stroke(c, oval(-r + .8, cy + 1.8, 1.1, 1.9, .15), dim(sk, .5), .7, .5); }
    /* hair on top */
    if (!back) {
      const cap = (a, b, f) => path(q => { q.moveTo(-r - 1, cy + a); q.bezierCurveTo(-r - 2.4, cy - 17.4, r + 2, cy - 17.8, r + 1.4, cy + b); q.bezierCurveTo(r - 1.6, cy - 7 + f, 4, cy - 9 + f, -1, cy - 7.4 + f); q.bezierCurveTo(-5, cy - 6 + f, -7.6, cy - 4, -r - 1, cy + a); q.closePath(); });
      if (l.hs === 'short' || l.hs === 'topknot') hairClay(cap(0, -3, 0)); if (l.hs === 'bun' || l.hs === 'braids') hairClay(cap(2, -2, 1)); if (l.hs === 'puffs') hairClay(cap(0, -3, -1)); if (l.hs === 'long') hairClay(cap(6, 4, 1));
      if (l.hs === 'mop') hairClay(blob([[-13, -10], [-14.5, -22], [-8, -30], [0, -28], [6, -31], [14, -24], [13.5, -14], [10, -19], [6, -16.5], [2, -20.5], [-3, -17], [-7, -18], [-8.6, -11]]));
      if (l.hs === 'bald') { clay(c, path(q => { q.moveTo(-r - 1, cy + 3); q.bezierCurveTo(-r - 3, cy - 7, -r + .6, cy - 9, -r + 3, cy - 8.6); q.bezierCurveTo(-7, cy - 4, -7.6, cy - 1, -r - 1, cy + 3); q.closePath(); }), H, { d: 2.4 }); }
      if (['short', 'topknot', 'bun', 'long', 'braids'].includes(l.hs)) for (const x of [-7, -3, 1.4, 6]) stroke(c, line(x, cy - 7.6, x * .8 - 1, cy - 11, x * .5 - 1.5, cy - 13.6), lit(H, .45), .7, .35);
    } else if (l.hs === 'braids') { for (const x of [-6, 6]) for (let i = 0; i < 5; i++) clay(c, oval(x, -6 + i * 4.2, 3.4 - i * .3, 2.8), H, { d: 2, hi: .5 }); }
    if (l.cap) { const y = l.hs === 'wrap' ? cy - 15 : cy - 12; clay(c, path(q => { q.moveTo(-9, y + 3); q.quadraticCurveTo(-10, y - 7, 0, y - 7); q.quadraticCurveTo(10, y - 7, 10, y + 2); q.quadraticCurveTo(0, y - 1, -9, y + 3); q.closePath(); }), l.cap, { d: 3, g: 0 }); }
    if (l.hs === 'wrap' && !l.cap) {
      const W = l.wrap, w = path(q => { q.moveTo(-r - 2, cy - 1); q.bezierCurveTo(-r - 4.4, cy - 20, r + 4, cy - 20.6, r + 2, cy - 4); q.bezierCurveTo(6, cy - 8.6, -5, cy - 7.4, -r - 2, cy - 1); q.closePath(); }); clay(c, w, W, { d: 5 });
      c.save(); c.clip(w); stroke(c, line(-13, cy - 5, -2, cy - 14, 13, cy - 9), lit(W, .6), 1.2, .6); stroke(c, line(-14, cy - 9, -3, cy - 18, 10, cy - 15), dim(W, .45), 1.1, .5); stroke(c, line(-13, cy - 3, 0, cy - 10, 14, cy - 5.6), dim(W, .45), 1.1, .5); c.restore();
      clay(c, blob([[-13, cy - 4], [-17, cy + 1], [-17.6, cy + 9], [-13.6, cy + 10], [-12, cy + 2]]), W, { d: 3 });
    }
    c.restore();
  });
}
/* live face over the head. mood 0 (unwell) .. 1 (glad) */
function face(c, l, t, mood, o) {
  const k = l.kid ? 1.12 : 1, cy = -14.5; c.save(); c.scale(k, k);
  const sk = SKIN[l.skin], dk = dim(sk, .8), br = l.old ? '#CFC6BB' : l.hair;
  const bl = o.closed ? 1 : ((t * .31 + l.id.charCodeAt(1) * .37) % 1) > .965 ? 1 : 0, joy = mood > .85 && !o.busy ? 1 : 0;
  for (const [x, s] of [[-2.7, 1], [7.1, .86]]) {
    if (bl || joy) { c.strokeStyle = dk; c.lineWidth = 1.25; c.lineCap = 'round'; c.beginPath(); if (joy && !bl) c.arc(x, cy + 1.6, 1.9 * s, PI * 1.12, PI * 1.88); else c.arc(x, cy - 1.2, 2 * s, PI * .15, PI * .85); c.stroke(); }
    else {
      const op = lerp(.62, 1, mood); c.save(); c.beginPath(); c.ellipse(x, cy + .1, 2.15 * s, 2.35 * op, 0, 0, TAU); c.fillStyle = '#FFF8EC'; c.fill(); c.clip();
      c.fillStyle = '#2A1A18'; c.beginPath(); c.ellipse(x + .45 * s + (o.look || 0), cy + .3 + (o.down || 0), 1.5 * s, 1.85, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.arc(x + .1 * s, cy - .5, .55, 0, TAU); c.fill(); c.restore();
      c.strokeStyle = dk; c.lineWidth = 1; c.lineCap = 'round'; c.beginPath(); c.ellipse(x, cy + .1, 2.2 * s, 2.4 * op, 0, PI * 1.08, PI * 1.92); c.stroke();
    }
    /* brows: worried slant when unwell */
    const wy = lerp(1.5, .35, mood), d = x < 2 ? 1 : -1; c.strokeStyle = br; c.lineWidth = 1.35; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 2.4 * s, cy - 4 + (d > 0 ? wy : -wy)); c.quadraticCurveTo(x, cy - 5.3 - mood * 1.1, x + 2.4 * s, cy - 4 + (d > 0 ? -wy : wy)); c.stroke();
  }
  const mc = l.beard ? '#6E2B26' : dim(mix(sk, '#A0342C', .45), .35); c.strokeStyle = mc; c.lineWidth = 1.3; c.lineCap = 'round'; const my = cy + 7.4;
  if (l.beard) { c.fillStyle = mix(sk, '#A0342C', .3); c.beginPath(); c.ellipse(2.8, my + .2, 3.4, 2, 0, 0, TAU); c.fill(); }
  c.beginPath(); if (mood > .7) { c.moveTo(-1.4, my - 1.3); c.bezierCurveTo(-.4, my + 3.6, 6.4, my + 3.6, 7.2, my - 1.3); c.quadraticCurveTo(2.9, my + .2, -1.4, my - 1.3); c.closePath(); c.fillStyle = '#7E2A26'; c.fill(); c.save(); c.clip(); c.fillStyle = '#FFF6E8'; c.fillRect(-2, my - 2.4, 10, 2.9); c.restore(); }
  else { const q = lerp(-1.7, 1.7, mood / .7); c.moveTo(.6, my); c.quadraticCurveTo(2.9, my + q, 5.4, my); c.stroke(); }
  c.restore();
}
/* limbs: soft capsules through a bent joint */
function limb(c, x0, y0, x1, y1, bend, w0, col0, w1, col1, cut = .52) {
  const dx = x1 - x0, dy = y1 - y0, d = hypot(dx, dy) || 1, L = 27, h = sqrt(max(0, (L * L - d * d))) * .5 * bend, mx = (x0 + x1) / 2 - dy / d * h, my = (y0 + y1) / 2 + dx / d * h;
  c.lineCap = 'round'; c.lineJoin = 'round';
  const seg = (ax, ay, bx, by, cx, cy, w, col) => { c.strokeStyle = dim(col, .26); c.lineWidth = w; c.beginPath(); c.moveTo(ax, ay); c.quadraticCurveTo(bx, by, cx, cy); c.stroke(); c.strokeStyle = col; c.lineWidth = w * .72; c.beginPath(); c.moveTo(ax - .5, ay - .7); c.quadraticCurveTo(bx - .5, by - .7, cx - .5, cy - .7); c.stroke(); c.strokeStyle = rgba(lit(col, .7), .42); c.lineWidth = w * .24; c.beginPath(); c.moveTo(ax - w * .18, ay - w * .2); c.quadraticCurveTo(bx - w * .18, by - w * .2, cx - w * .18, cy - w * .2); c.stroke(); };
  seg(mx, my, (mx + x1) / 2, (my + y1) / 2, x1, y1, w1, col1); seg(x0, y0, lerp(x0, mx, .7), lerp(y0, my, .7), lerp(mx, x1, cut - .4), lerp(my, y1, cut - .4), w0, col0);
}
function hand(c, x, y, sk) { c.fillStyle = dim(sk, .32); c.beginPath(); c.arc(x, y, 3.7, 0, TAU); c.fill(); c.fillStyle = sk; c.beginPath(); c.arc(x - .4, y - .6, 3, 0, TAU); c.fill(); c.fillStyle = rgba(lit(sk, .8), .5); c.beginPath(); c.arc(x - 1.1, y - 1.5, 1.1, 0, TAU); c.fill(); }

/* o: x,y feet; f 1/-1 facing; back; pose; ph walk phase; mood; t; hold: function drawn in the hands */
function drawPerson(c, l, o) {
  const s = l.s, sk = SKIN[l.skin], t = o.t, back = !!o.back, pose = o.pose || 'idle', mood = o.mood ?? 1;
  const walking = pose === 'walk', ph = o.ph || 0, sit = pose === 'sit' || pose === 'soak', kneel = pose === 'kneel', sad = 1 - mood;
  const br = sin(t * 2.1 + l.id.length + (o.x || 0)) * .5;
  c.save(); c.translate(o.x, o.y); if (o.sq) c.scale(1 / (1 + o.sq * .6), 1 + o.sq); c.scale(s * (o.f || 1), s);
  const bob = walking ? abs(sin(ph)) * 2.6 : br * .5, hipY = (sit ? -8 : kneel ? -15 : -24) - bob, lean = (walking ? .05 : 0) + (sit ? sad * .1 : kneel ? .17 + sin(t * 4) * .02 : sad * .13) + (l.old && !sit ? .07 : 0) + (o.lean || 0) + (pose === 'bend' ? .34 : 0);
  const legc = l.cut === 'robe' ? dim(l.cloth, .15) : sk, shoe = '#6B432E';
  /* legs */
  if (sit) {
    if (pose !== 'soak') { const lc = l.pants || (l.cut === 'robe' ? l.cloth : sk); for (const d of [-1, 1]) { c.strokeStyle = dim(lc, .36); c.lineWidth = 11.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(d * 5, -7); c.quadraticCurveTo(d * 23 * l.w, -9, d * 13, -2.4); c.lineTo(-d * 4, -1.6); c.stroke(); c.strokeStyle = lc; c.lineWidth = 8.4; c.beginPath(); c.moveTo(d * 5, -8); c.quadraticCurveTo(d * 23 * l.w, -10, d * 13, -3.4); c.lineTo(-d * 3, -2.6); c.stroke(); } c.fillStyle = shoe; c.beginPath(); c.ellipse(-8, -.6, 5, 2.8, 0, 0, TAU); c.ellipse(8, -.6, 5, 2.8, 0, 0, TAU); c.fill(); }
  } else if (kneel) {
    const lc = l.pants || (l.cut === 'robe' ? l.cloth : sk); c.lineCap = 'round'; c.strokeStyle = dim(lc, .4); c.lineWidth = 13; c.beginPath(); c.moveTo(-9, -5.5); c.lineTo(8, -5.5); c.stroke(); c.strokeStyle = lc; c.lineWidth = 9.6; c.beginPath(); c.moveTo(-9, -6.8); c.lineTo(8, -6.8); c.stroke(); c.fillStyle = shoe; c.beginPath(); c.ellipse(-16, -3, 5, 3, 0, 0, TAU); c.fill();
  } else for (const d of [-1, 1]) {
    const a = walking ? sin(ph + (d > 0 ? PI : 0)) : 0, fx = d * 5.2 + a * (back ? 2 : 6.4), lift = walking ? max(0, cos(ph + (d > 0 ? PI : 0))) * 5 : 0;
    const lg = l.pants || sk; c.strokeStyle = dim(lg, .38); c.lineWidth = l.pants ? 10 : 7.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(d * 5, hipY + 4); c.lineTo(fx, -4 - lift); c.stroke(); c.strokeStyle = lg; c.lineWidth = l.pants ? 7.4 : 5; c.beginPath(); c.moveTo(d * 5 - .6, hipY + 4); c.lineTo(fx - .6, -5 - lift); c.stroke();
    c.fillStyle = dim(shoe, .3); c.beginPath(); c.ellipse(fx + (back ? 0 : 1.8), -1.9 - lift, 5.6, 3.3, a * .2, 0, TAU); c.fill(); c.fillStyle = lit(shoe, .15); c.beginPath(); c.ellipse(fx + (back ? 0 : 1.6), -2.7 - lift, 4.5, 2.2, a * .2, 0, TAU); c.fill();
  }
  /* upper body */
  c.save(); c.translate(0, hipY); c.rotate(lean);
  const sx = 10.2 * l.w, sy = -27, sl = l.cloth, slD = dim(l.cloth, .1); let A, B;   // hand targets: A near arm, B far arm
  const sw = walking ? sin(ph) : 0;
  A = [sx + 3 + sw * 6, -4 - abs(sw) * 1.4, -.8]; B = [-sx - 2 - sw * 6, -4 - abs(sw) * 1.4, .8];
  if (back) { A[0] = sx + 4; B[0] = -sx - 4; A[1] -= sw * 3; B[1] += sw * 3; }
  if (o.hold || pose === 'carry') { A = [10, -11, -1]; B = [-3, -11, 1]; if (back) { A[0] = 8; B[0] = -8; } }
  if (sit) { A = [13, -1, -.7]; B = [-12, -1, .7]; }
  if (sad > .3 && !kneel && !walking || walking && sad > .5) { if (o.need === 'belly') { A = [4, -8, -1]; B = [-3, -7, 1]; } else if (o.need === 'tooth') A = [9, -36, -1.2]; else if (o.need === 'arm') { A = [2, -14, -1]; B = [-8, -13, .5]; } else if (o.need === 'tired') A = [8, -44, -1.2]; }
  if (kneel) { const w = sin(t * 5); A = [21, -8 + w * 2, -.5]; B = [16, -11 - w * 2, .4]; }
  if (pose === 'stir') { const w = t * 3.4; A = [16 + cos(w) * 4, -13 + sin(w) * 2.5, -.7]; B = [9 + cos(w) * 4, -17 + sin(w) * 2.5, .5]; }
  if (pose === 'work') { const w = sin(t * 6); A = [15 + w * 2.5, -9 + abs(w) * 2, -.6]; B = [8 - w * 2.5, -11, .5]; }
  if (pose === 'chop') { const w = max(0, sin(t * 3.2)) ** .6; A = [lerp(17, 6, w), lerp(-3, -50, w), -.5]; B = [lerp(13, 1, w), lerp(-6, -46, w), .6]; }
  if (pose === 'bend') { A = [17, 4 + sin(t * 9) * 2, -.5]; B = [10, 3 - sin(t * 9) * 2, .4]; }
  if (pose === 'pour') { const w = sin(t * 2.4) * 2; A = [16, -20 + w, -1]; B = [8, -18 + w, 1]; }
  if (pose === 'wave') A = [17 + sin(t * 9) * 3, -45, -.3];
  if (pose === 'cheer') { A = [16, -46 + sin(t * 9) * 3, -.3]; B = [-16, -46 - sin(t * 9) * 3, .3]; }
  if (l.jug && !back) A = [9, -13, -1]; if (l.seeds) { A = [9, -9, -1]; B = [-3, -9, 1]; }
  const arm = (h, d) => { limb(c, d * sx, sy, h[0], h[1], h[2], 8.4, d > 0 ? sl : slD, 6, sk); hand(c, h[0], h[1], sk); };
  if (l.basket && back === false) backBasket(c, 0);
  if (!back) arm(B, -1); else { arm(A, 1); arm(B, -1); }
  c.save(); if (walking) c.transform(1, 0, -sw * .05, 1, 0, 0); put(c, bodySprite(l, back ? 'back' : sit || kneel ? 'sit' : 'stand')); c.restore();
  if (l.basket && back) backBasket(c, 1);
  if (l.scarf) scarfTail(c, t, walking, back);
  /* head */
  c.save(); c.translate(0, -30); c.rotate((sad * (sit ? .16 : .14)) + (kneel ? .12 : 0) + (walking ? sin(ph * 2) * .02 : sin(t * 1.3 + l.id.length) * .025) - lean * .5 + (o.tilt || 0)); c.scale(1.12, 1.12);
  put(c, headSprite(l, back)); if (!back) face(c, l, t + (o.x || 0) * .01, mood, { closed: o.closed, busy: kneel, look: o.eye || 0, down: kneel ? .5 : sad * .5 }); c.restore();
  if (!back) { if (o.hold) o.hold(c, 4, -13); if (l.jug) put(c, jugSprite('#4E8FA6'), 12, -4); if (l.seeds) put(c, basketSprite('seeds'), 5, -4); if (pose === 'pour') { c.save(); c.translate(17, -22 + sin(t * 2.4) * 2); c.rotate(1.15); put(c, jugSprite(o.jugc || '#4E8FA6'), 0, 8); c.restore(); } if (pose === 'stir') { c.strokeStyle = P.woodD; c.lineWidth = 3; c.beginPath(); c.moveTo(A[0] - 2, A[1] - 16); c.lineTo(A[0] + 9, A[1] + 15); c.stroke(); } if (pose === 'chop') axe(c, A[0], A[1], max(0, sin(t * 3.2)) ** .6); arm(A, 1); if (o.hold || l.seeds) hand(c, B[0], B[1], sk); }
  if (l.stick && !sit && !back) { c.strokeStyle = P.woodD; c.lineWidth = 3; c.beginPath(); c.moveTo(A[0] + 1, A[1] - 9); c.lineTo(A[0] + 4, -hipY); c.stroke(); hand(c, A[0], A[1], sk); }
  c.restore(); c.restore();
}
function scarfTail(c, t, walking, back) {
  const w = sin(t * (walking ? 9 : 2.6)), k = walking ? 1 : .35, x = -8, y = -31; const p = path(q => { q.moveTo(x + 3, y - 1); q.bezierCurveTo(x - 6, y - 1 + w * 2, x - 12 * k - 4, y + 4 + w * 4 * k, x - 16 * k - 3, y + 9 + (1 - k) * 12 + w * 3); q.lineTo(x - 11 * k - 1, y + 15 + (1 - k) * 9 + w * 3); q.bezierCurveTo(x - 8 * k, y + 9, x - 3, y + 6, x + 4, y + 5); q.closePath(); });
  c.fillStyle = dim(P.coral, .22); c.fill(p); c.save(); c.clip(p); c.translate(-.6, -1.4); c.fillStyle = P.coral; c.fill(p); c.restore(); stroke(c, line(x + 2, y + 1, x - 6, y + 2 + w * 2, x - 12 * k - 4, y + 9 + w * 3 + (1 - k) * 9), '#FFD2BD', 1.1, .6);
}
const jugSprite = col => spr('jug' + col, [-12, -24, 14, 4], c => {
  stroke(c, line(5, -15, 13, -14, 5.5, -5), dim(col, .25), 2.4); clay(c, path(p => { p.moveTo(-4, -20); p.bezierCurveTo(-3, -16, -9, -13, -8.4, -7); p.bezierCurveTo(-8, 0, -4, 1, 0, 1); p.bezierCurveTo(4, 1, 8, 0, 8.4, -7); p.bezierCurveTo(9, -13, 3, -16, 4, -20); p.closePath(); }), col, { d: 5 });
  c.fillStyle = dim(col, .7); c.beginPath(); c.ellipse(0, -20, 4.4, 1.7, 0, 0, TAU); c.fill(); stroke(c, oval(0, -20, 4.6, 1.9), lit(col, .4), 1.1); stroke(c, line(-7.4, -9, 0, -6.6, 7.4, -9), '#E9F6F2', 1.7, .85);
});
const basketSprite = (fill, sc = 1) => spr('bsk' + fill + sc, [-20 * sc, -26 * sc, 20 * sc, 5], c => {
  c.scale(sc, sc); const w = '#C08A4E';
  if (fill === 'herbs' || fill === 'full') for (const [x, y, a, g] of [[-7, -12, -.5, '#6E9A3E'], [6, -13, .5, '#7FAE48'], [0, -15, 0, '#8FBF56'], [-3, -11, -.2, '#5B8534'], [3, -11, .3, '#6E9A3E']]) leafCluster(c, x, y, a, g, .8);
  if (fill === 'seeds') { clay(c, oval(0, -10, 10.5, 5), '#D6B25C', { d: 3 }); const r = rng(3); for (let i = 0; i < 26; i++) { c.fillStyle = r() > .5 ? '#F2DC96' : '#8A6A2A'; c.beginPath(); c.ellipse((r() - .5) * 17, -11 + (r() - .5) * 6, 1.4, .9, r() * 3, 0, TAU); c.fill(); } }
  const b = path(p => { p.moveTo(-12, -9); p.quadraticCurveTo(-11, 1, -7, 2); p.quadraticCurveTo(0, 4, 7, 2); p.quadraticCurveTo(11, 1, 12, -9); p.quadraticCurveTo(0, -4, -12, -9); p.closePath(); }); clay(c, b, w, { d: 5 });
  c.save(); c.clip(b); for (let j = 0; j < 4; j++) for (let i = -6; i < 7; i++) stroke(c, line(i * 2.6 + (j % 2) * 1.3 - .9, -6 + j * 2.6, i * 2.6 + (j % 2) * 1.3 + .9, -5.4 + j * 2.6), dim(w, .45), .8, .6); c.restore(); stroke(c, line(-12, -9, 0, -4, 12, -9), lit(w, .35), 2.2);
  if (fill === 'empty') { c.fillStyle = dim(w, .55); c.beginPath(); c.ellipse(0, -9, 11, 3, 0, 0, TAU); c.fill(); stroke(c, oval(0, -9, 11.6, 3.4), lit(w, .3), 1.8); }
});
function backBasket(c, front) { c.save(); c.translate(front ? 0 : -9, -8); if (!front) c.rotate(-.12); put(c, basketSprite('full', 1.15)); c.restore(); }
function leafCluster(c, x, y, a, col, s = 1) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s);
  for (const [r, l] of [[-.75, 9], [.75, 9], [-.35, 12], [.35, 12], [0, 14]]) { c.save(); c.rotate(r); const p = path(q => { q.moveTo(0, 2); q.bezierCurveTo(-4, -l * .35, -2.4, -l * .8, 0, -l); q.bezierCurveTo(2.4, -l * .8, 4, -l * .35, 0, 2); }); clay(c, p, mix(col, r < 0 ? '#D8E68A' : '#2F5A34', .16), { d: 2.4, g: 0 }); stroke(c, line(0, 0, 0, -l + 2), lit(col, .5), .6, .5); c.restore(); } c.restore();
}
/* a hand-sized bundle of herbs */
const bundleSprite = () => spr('bundle', [-14, -22, 14, 8], c => { leafCluster(c, -4, -2, -.4, '#6E9A3E', .9); leafCluster(c, 4, -2, .4, '#7FAE48', .9); leafCluster(c, 0, -3, 0, '#93C257', 1); for (const [x, y] of [[-5, -13], [5, -12], [0, -17]]) { c.fillStyle = '#F6E7F0'; c.beginPath(); c.arc(x, y, 1.7, 0, TAU); c.fill(); c.fillStyle = '#E7A6B4'; c.beginPath(); c.arc(x, y, .8, 0, TAU); c.fill(); } stroke(c, line(-3, 3, 0, 6, 3, 3), '#6E8F4E', 4); stroke(c, line(-3.4, 0, 0, 1.6, 3.4, 0), '#E8D3A6', 2.4); });

/* cast shadow: long, from the low sun behind the hills; k = length, dx = slant */
function castShadow(c, x, y, h, w, k, dx, a) {
  c.save(); c.translate(x, y); c.fillStyle = `rgba(66,34,44,${a})`; c.beginPath(); c.ellipse(0, 0, w * 1.05, w * .46, 0, 0, TAU); c.fill();
  c.transform(1, 0, dx * k, k, 0, 0); c.globalAlpha *= .6; c.beginPath(); c.moveTo(-w * .82, 0); c.bezierCurveTo(-w * 1.05, h * .5, -w * .7, h, 0, h); c.bezierCurveTo(w * .7, h, w * 1.05, h * .5, w * .82, 0); c.closePath(); c.fill(); c.restore();
}
/* a stone axe on a wooden handle */
function axe(c, x, y, w) { c.save(); c.translate(x, y); c.rotate(lerp(1.5, -.7, w)); c.strokeStyle = P.woodD; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 6); c.lineTo(0, -22); c.stroke(); c.fillStyle = '#7F7C84'; c.beginPath(); c.moveTo(-4, -24); c.lineTo(10, -26); c.quadraticCurveTo(14, -20, 10, -14); c.lineTo(-4, -17); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-2, -24, 10, 2); c.restore(); }
