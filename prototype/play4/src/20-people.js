/* Loops that can be baked: LP is the length of the round that is drawn just now (seconds, 0 = free running).
   wv(w): the nearest speed for sin(t * wv(w)) that fits a whole number of times, fq(f) the same for (t * fq(f)) % 1. n: turns alike after 1/n */
let LP = 0; const wv = w => LP ? max(1, Math.round(w * LP / TAU)) * TAU / LP : w, fq = (f, n = 1) => LP ? max(1, Math.round(f * LP * n)) / LP / n : f;
/* ===== people: baked clay body and head, live limbs and faces ===== */
const SKIN = ['#6B4230', '#8A5638', '#A96F48', '#C68E63', '#DDAE84', '#EBC6A0', '#F1CDAF', '#F5D8C0'];
/* their number, sex and age stay the same through all times (41-sim.js counts on it: 3, 9, 13 children, 4, 6, 8, 11 grown women, 1, 12 old women). What they wear from the middle ages on: 35-props.js.
   scarf: this is the player (other files ask for it). 1 the coral scarf is drawn, 2 the coral is somewhere else in the clothes */
const LOOKS = [
  /* 0 the healer (player) */ { s: 1.04, w: 1, skin: 1, hair: '#2B1D1C', hs: 'topknot', beard: '#2B1D1C', cloth: '#F1E3CB', trim: '#8A5A3A', cut: 'robe', belt: '#3E6B62', scarf: 1 },
  /* 1 first patient */ { s: .98, w: 1.02, skin: 3, hair: '#E9E2DA', hs: 'bun', cloth: '#7F9BA8', trim: '#E8D9BF', cut: 'robe', old: 1, shawl: '#A9B9B5' },
  { s: 1.08, w: 1.14, skin: 0, hair: '#1E1717', hs: 'short', beard: '#1E1717', bs: 'short', cloth: '#B9783F', trim: '#F0D9AE', cut: 'tunic', belt: '#5A3526' },
  { s: .72, w: .98, skin: 4, hair: '#A55A2C', hs: 'mop', cloth: '#C9A94E', trim: '#7A5A2E', cut: 'tunic', kid: 1, belt: '#7A4A2E' },
  { s: 1, w: .94, skin: 5, hair: '#C2924E', hs: 'long', cloth: '#A85A52', trim: '#F2D7A6', cut: 'robe', belt: '#E2B25B' },
  { s: 1.02, w: 1.3, skin: 4, hair: '#6E4A32', hs: 'bald', beard: '#7A5236', cloth: '#6F7F5A', trim: '#D9C79A', cut: 'tunic', belt: '#4A3226' },
  { s: .97, w: 1, skin: 0, hair: '#241A1C', hs: 'bun', cloth: '#D8A35C', trim: '#6E3B34', cut: 'robe', belt: '#6E3B34' },
  { s: .95, w: .92, skin: 5, hair: '#D9D2C8', hs: 'bald', beard: '#E9E4DC', cloth: '#8C6F88', trim: '#E6D3B3', cut: 'robe', old: 1, stick: 1 },
  { s: 1.03, w: .96, skin: 3, hair: '#7A4E30', hs: 'braids', cloth: '#E0C9A2', trim: '#4F7F86', cut: 'robe', belt: '#4F7F86' },
  { s: .8, w: .94, skin: 1, hair: '#221819', hs: 'braids', cloth: '#7FA08A', trim: '#F0DDB6', cut: 'robe', kid: 1 },
  { s: 1.1, w: 1.04, skin: 3, hair: '#4A3022', hs: 'mop', beard: '#4A3022', bs: 'short', cloth: '#5C6E8E', trim: '#D9BE8C', cut: 'tunic', belt: '#8B4E34' },
  { s: .99, w: 1.18, skin: 5, hair: '#B4582E', hs: 'bun', cloth: '#8FA36A', trim: '#F2E3C2', cut: 'robe', shawl: '#C98A5E' },
  { s: 1.01, w: 1.06, skin: 2, hair: '#CFC7BE', hs: 'wrap', wrap: '#B5523F', cloth: '#C9B089', trim: '#B5523F', cut: 'robe', old: 1 },
  { s: .68, w: 1, skin: 0, hair: '#1E1717', hs: 'puffs', cloth: '#C7705A', trim: '#F2D7A6', cut: 'tunic', kid: 1 },
  /* from stage 8 on, always in cut and sewn clothes (FOLK and DRESS in 35-props.js). frame: a walking frame on wheels, wheel: a wheelchair (they move over to the equipment),
     leg, arm: 1 missing (a crutch, a sleeve pinned up), 2 a new one. patient(n, 1) in 35-props.js is the same person afterwards */
  /* 14 old man */ { s: 1.03, w: .96, skin: 6, hair: '#EFEBE4', hs: 'side', cloth: '#7E93A6', trim: '#E6D3B3', cut: 'tunic', old: 1, frame: 1 },
  /* 15 old woman */ { s: .95, w: 1.12, skin: 1, hair: '#C9C2BA', hs: 'curly', cloth: '#B5704A', trim: '#E6D3B3', cut: 'tunic', old: 1 },
  /* 16 old man */ { s: .97, w: 1.16, skin: 5, hair: '#DAD4CA', hs: 'bald', beard: '#EDE8E0', bs: 'short', cloth: '#6E7F5E', trim: '#E6D3B3', cut: 'tunic', old: 1, stick: 1 },
  /* 17 boy */ { s: .74, w: .96, skin: 6, hair: '#E3C27A', hs: 'crop', cloth: '#5FA8C0', trim: '#F2D7A6', cut: 'tunic', kid: 1 },
  /* 18 girl */ { s: .66, w: 1, skin: 3, hair: '#2A1C1A', hs: 'bob', cloth: '#E0A24E', trim: '#F2D7A6', cut: 'tunic', kid: 1 },
  /* 19 woman, a new leg */ { s: 1.01, w: .96, skin: 6, hair: '#8A5230', hs: 'pony', cloth: '#C7705A', trim: '#F2D7A6', cut: 'tunic', leg: 1 },
  /* 20 man, a new arm */ { s: 1.06, w: 1.06, skin: 2, hair: '#1E1717', hs: 'crop', beard: '#1E1717', bs: 'short', cloth: '#4E7F68', trim: '#F2D7A6', cut: 'tunic', arm: 1 },
  /* 21 young, in a wheelchair */ { s: .95, w: .92, skin: 5, hair: '#B4582E', hs: 'mop', cloth: '#7F86C4', trim: '#F2D7A6', cut: 'tunic', wheel: 1 }
];
const STAFF = {                                       // fem: a woman (which working clothes)
  helper1: { s: 1, w: .96, skin: 4, hair: '#7A3E24', hs: 'braids', cloth: '#E3D2B2', trim: '#B98652', cut: 'robe', belt: '#8A5A3A', staff: 1, fem: 1 },
  helper2: { s: 1.05, w: 1.06, skin: 0, hair: '#1E1717', hs: 'short', cloth: '#DCCBAF', trim: '#9A6B45', cut: 'robe', belt: '#8A5A3A', staff: 1 },
  runner: { s: .93, w: .9, skin: 2, hair: '#5A3A28', hs: 'mop', cloth: '#D9B27A', trim: '#7A4A2E', cut: 'tunic', belt: '#6E8F4E', basket: 1, staff: 1 },
  waterT: { s: 1.03, w: .96, skin: 3, hair: '#5A3626', hs: 'braids', cloth: '#A9D3DA', trim: '#1F6F8B', cut: 'robe', belt: '#1F6F8B', jug: 1, staff: 1, fem: 1 },
  herbT: { s: 1.08, w: 1.12, skin: 3, hair: '#5E3A26', hs: 'short', hat: 'straw', hatc: '#D9B466', wrap: '#6E8F3E', beard: '#5E3A26', bs: 'short', cloth: '#C6D09A', trim: '#4F7A2E', cut: 'robe', belt: '#4F7A2E', seeds: 1, staff: 1 }
};
let LKN = 0;
for (const l of LOOKS.slice(0, 14).concat(Object.values(STAFF), LOOKS.slice(14))) l.id = 'p' + LKN++;
const lookKey = l => l.id + (l.v || '');

/* body, anchor = middle of the hem line at the hips (0,0), neck at (0,-32) */
function bodySprite(l, kind) {                     // kind: stand | sit | back
  if (l.top) return fitBody(l, kind);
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
/* cut and sewn clothes, from the 1800s until today (l.top). The seat of the trousers or the skirt belongs to it, the legs come from person_.
   top     tee shirt polo scrub tunic hoodie knit puffer rain blouse dress: cloth is all of it. vest jacket cardigan coat: cloth is worn open over l.under
   pants, shorts (1: ends above the knee) or skirt (long: 1 down to the shoe), sock, shoe, sole. sleeve: other colour than cloth, bare: bare forearms
   more    tuck, collar, tie, brace, bib, apron, shawl, stripe, check, yoke, belt, cravat, scope (stethoscope), badge, bot (where the outer one ends), hem (one thin line of colour round the bottom) */
const OUTER = { vest: 1, jacket: 1, cardigan: 1, coat: 1 };
function fitBody(l, kind) {
  return spr('body' + kind + lookKey(l), [-34, -46, 34, 34], c => {
    const w = l.w, back = kind === 'back', seat = kind === 'sit', T_ = l.top, outer = OUTER[T_], base = outer ? l.under || '#F4EEE0' : l.cloth, sk = SKIN[l.skin], sh = 11.2 * w, belly = w > 1.1 ? 2.6 : 0, hip = 11 * w, wst = l.fem || l.skirt ? 1.3 : 0, gx = back ? 0 : 1.6;
    const torso = (bot, hw, g = 0) => path(q => { q.moveTo(-4, -33.4); q.bezierCurveTo(-sh - g, -33, -sh - 1.5 - g, -28, -sh - g, -20); q.bezierCurveTo(-hip + 1 - belly - g + wst, -9, -hip - belly - g, -5, -hw, bot); q.quadraticCurveTo(0, bot + 2.6, hw, bot); q.bezierCurveTo(hip + belly + g, -5, hip - 1 + belly + g - wst, -9, sh + g, -20); q.bezierCurveTo(sh + 1.5 + g, -28, sh + g, -33, 4, -33.4); q.closePath(); });
    const crease = (col, L) => { for (const [x0, y0, x1, y1, x2, y2] of L) { stroke(c, line(x0 * w, y0, x1 * w, y1, x2 * w, y2), dim(col, .5), 1.5, .34); stroke(c, line(x0 * w + 1.4, y0, x1 * w + 1.4, y1, x2 * w + 1.4, y2), lit(col, .6), .9, .36); } };
    const inside = (p, f) => { c.save(); c.clip(p); f(); c.restore(); }, band = (y, col, wd, a = 1, dip = 2.4) => stroke(c, line(-20 * w, y, 0, y + dip, 20 * w, y), col, wd, a);
    /* below the waist */
    const lower = y0 => {
      if (l.skirt) {
        const bot = seat ? 7 : l.long ? 19.5 : 9.5, hw = (seat ? 12.6 : l.long ? 15.6 : 14.4) * w, p = path(q => { q.moveTo(-hip * .88 - belly, y0); q.bezierCurveTo(-hip - 2 - belly, y0 + 5, -hw + .8, bot - 8, -hw, bot); q.quadraticCurveTo(0, bot + 4.4, hw, bot); q.bezierCurveTo(hw - .8, bot - 8, hip + 2 + belly, y0 + 5, hip * .88 + belly, y0); q.quadraticCurveTo(0, y0 + 2, -hip * .88 - belly, y0); q.closePath(); });
        clay(c, p, l.skirt, { d: 6 }); inside(p, () => { crease(l.skirt, [[-5, y0 + 5, -7, (y0 + bot) / 2, -9, bot + 3], [-.5, y0 + 6, -1, (y0 + bot) / 2, -2, bot + 4], [4, y0 + 5, 5.4, (y0 + bot) / 2, 6.4, bot + 3], [7.4, y0 + 6, 9.4, (y0 + bot) / 2, 11, bot + 2]]); if (l.dots) { const r = rng(4); for (let i = 0; i < 46; i++) { c.fillStyle = rgba(l.dots, .85); c.beginPath(); c.arc((r() - .5) * 34 * w, y0 + r() * (bot - y0 + 4), .95, 0, TAU); c.fill(); } } });
      } else {
        const b = seat ? 5 : 9.4, k = min(1.16, max(.96, w)), e = 10.2 * k, p = path(q => { q.moveTo(-hip * .9 - belly, y0); q.bezierCurveTo(-hip - .6 - belly, y0 + 4, -e - .4, 2, -e, b); if (!seat) { q.lineTo(-.7, b); q.quadraticCurveTo(0, 5, .7, b); } q.lineTo(e, b); q.bezierCurveTo(e + .4, 2, hip + .6 + belly, y0 + 4, hip * .9 + belly, y0); q.quadraticCurveTo(0, y0 + 2, -hip * .9 - belly, y0); q.closePath(); });
        clay(c, p, l.pants, { d: 5 }); inside(p, () => { if (l.tuck || l.denim) band(y0 + 1.4, dim(l.pants, .3), 1, .7, 2); if (back) for (const s of [-1, 1]) stroke(c, l.denim ? rrect(s * 5.4 * w - 2.8, 1.4, 5.6, 5, 1.4) : line(s * 3 * w, 1.6, s * 8 * w, 1.2), dim(l.pants, .4), .9, .75); else { stroke(c, line(.6, y0 + 2, 1.4, 2, .4, 5.4), dim(l.pants, .42), 1, .7); if (l.denim) stroke(c, line(-9.6 * w, y0 + 3, -7, 1.4, -6 * w, y0 + 2.4), '#D9B98C', .7, .8); } });
      }
    };
    const top = (bot, col) => { const p = torso(bot, (l.tuck ? 10.4 : 11.6) * w + belly * .9); clay(c, p, col, { d: 7 }); inside(p, () => crease(col, [[-7, -12, -7.6, -6, -6, bot + 1], [7, -13, 8, -7, 6.6, bot + 1], [-9, -19, -6.4, -16.6, -4, -17]])); return p; };
    const tuck = l.tuck || l.skirt, bot = seat ? 1.6 : l.bot && !outer ? l.bot : 1; let P0;
    if (tuck) { P0 = top(-1, base); lower(-8); } else { lower(-7); P0 = top(outer ? 0 : bot, base); }
    /* what is seen of the cloth itself */
    const rib = (y, col) => { band(y, dim(col, .2), 3.4, .9); c.save(); c.setLineDash([.9, 1.5]); band(y, dim(col, .42), 3, .55); c.restore(); };
    const lap = (s, col, a = 1) => clay(c, path(q => { q.moveTo(gx + s * .3, -26.4); q.lineTo(s * 7 + .8, -28.4); q.lineTo(s * 5.6 + .4, -35); q.lineTo(s * 2, -33.4); q.closePath(); }), col, { d: 1.6, g: 0 }), throat = (r = 5, d = 4.4) => { c.fillStyle = mix(sk, '#5a2b22', .22); c.beginPath(); c.ellipse(1, -34, r, d, 0, 0, TAU); c.fill(); };
    inside(P0, () => {
      if (l.dots) { const r = rng(9); for (let i = 0; i < 46; i++) { c.fillStyle = rgba(l.dots, .85); c.beginPath(); c.arc((r() - .5) * 30 * w, -31 + r() * 30, .95, 0, TAU); c.fill(); } }
      if (l.check) { for (let i = -3; i < 4; i++) stroke(c, line(i * 5.4, -34, i * 5.8, 4), l.check, 2, .55); for (let y = -30; y < 2; y += 5.6) band(y, l.check, 2, .55); }
      if (l.stripe) for (let y = -27; y < 2; y += 6) band(y, l.stripe, 2.6, .95);
      if (l.yoke) { band(-21, l.yoke, 1.3, .95, 5); c.save(); c.setLineDash([.1, 3.2]); band(-24, l.yoke, 2, .95, 5); band(-18.4, l.yoke, 1.7, .9, 5); c.restore(); c.save(); c.setLineDash([2, 2.6]); band(-27, l.yoke, 1.5, .9, 5); c.restore(); }
      if (T_ === 'puffer') for (let y = -25; y < bot; y += 6.4) { band(y, dim(l.cloth, .5), 1.4, .6); band(y + 1.5, lit(l.cloth, .7), 1.3, .55); }
      if (T_ === 'hoodie' || T_ === 'knit') rib(bot - .6, l.cloth);
      if (l.bib && back) for (const s of [-1, 1]) stroke(c, line(s * 6, -34, -s * 4, -6), l.pants, 3);
      if (l.brace) for (const s of [-1, 1]) stroke(c, back ? line(s * 6.4, -34, 0, -15) : line(s * 6 + .6, -34, s * 6.6 + .6, -18, s * 6 + .6, -5), l.brace, 2.1); if (l.brace && back) stroke(c, line(0, -15, 0, -5), l.brace, 2.1);
    });
    if (!back) {
      if (l.bib) { const p = path(q => { q.moveTo(-5, -21); q.lineTo(7, -21); q.quadraticCurveTo(7.6, -11, 10 * w, -7); q.lineTo(10 * w, 0); q.lineTo(-9.4 * w, 0); q.lineTo(-9.4 * w, -7); q.quadraticCurveTo(-5.6, -11, -5, -21); q.closePath(); }); for (const s of [-1, 1]) stroke(c, line(s * 5 + 1, -20, s * 6.6 + .6, -33), l.pants, 3); clay(c, p, l.pants, { d: 3 }); stroke(c, rrect(-2, -16.6, 6.4, 5.4, 1.4), dim(l.pants, .4), .9, .8); for (const s of [-1, 1]) { c.fillStyle = '#F2D08A'; c.beginPath(); c.arc(s * 4.6 + 1, -19.4, 1.1, 0, TAU); c.fill(); } }
      if (T_ === 'tee' || T_ === 'hoodie' || T_ === 'knit') { throat(4.8, 3.6); stroke(c, path(q => q.ellipse(1, -34, 5.4, 4.4, 0, .1, PI - .1)), l.neck || dim(l.cloth, .22), 2); }
      if (T_ === 'scrub') { c.fillStyle = mix(sk, '#5a2b22', .22); c.fill(path(q => { q.moveTo(-4.4, -34.4); q.lineTo(gx, -24.4); q.lineTo(6.6, -34.4); q.closePath(); })); stroke(c, path(q => { q.moveTo(-5, -34); q.lineTo(gx, -23.8); q.lineTo(7.2, -34); }), l.trim || lit(l.cloth, .4), 1.9); stroke(c, rrect(5, -20, 5, 5.4, 1), dim(l.cloth, .42), .9, .8); }
      if (T_ === 'tunic') { /* closed at the side, a low collar that stands */ const tr = l.trim || lit(l.cloth, .5); throat(4.4, 3); clay(c, path(q => { q.moveTo(-5.4, -35.4); q.quadraticCurveTo(1, -29.4, 7.4, -35.4); q.lineTo(8, -31.6); q.quadraticCurveTo(1, -25.4, -6, -31.6); q.closePath(); }), tr, { d: 1.6, g: 0 }); stroke(c, line(4.4, -28.6, 9 * w, -21, 8.6 * w, bot), dim(l.cloth, .34), 1.1, .7); stroke(c, line(3.2, -28.4, 7.8 * w, -21, 7.4 * w, bot), tr, 1.3, .95); stroke(c, line(-8.6 * w, -5.4, -3 * w, -4.6), dim(l.cloth, .4), 1.1, .75); }
      if (T_ === 'shirt' || T_ === 'polo' || T_ === 'blouse' || T_ === 'dress' || outer) {
        if (l.collar !== 0) { if (T_ === 'polo' || outer && !l.tie && !l.cravat || l.openneck) throat(4, 5.4); for (const s of [-1, 1]) lap(s, l.collar || lit(base, .3)); } else throat(4.6, 3.4);
        if (T_ !== 'dress' || l.button) { const y1 = T_ === 'polo' ? -19 : -8; stroke(c, line(gx, -26, gx + .2, y1), dim(base, .36), .9, .55); for (let y = -23.4; y < y1; y += 4.4) { c.fillStyle = dim(base, .5); c.beginPath(); c.arc(gx + .1, y, .75, 0, TAU); c.fill(); } }
        if (l.tie) { clay(c, path(q => { q.moveTo(gx - 1.3, -25); q.lineTo(gx + 1.5, -25); q.lineTo(gx + 2.5, -12); q.lineTo(gx + .2, -8.6); q.lineTo(gx - 2.1, -12); q.closePath(); }), l.tie, { d: 1.8, g: 0 }); clay(c, oval(gx + .1, -26.2, 2, 1.7), l.tie, { d: 1.2, g: 0 }); }
      }
      if (T_ === 'puffer' || T_ === 'rain') { stroke(c, line(gx, -30, gx + .3, bot + 1), dim(l.cloth, .45), 1.5, .8); if (T_ === 'rain') { stroke(c, line(gx + 2.6, -29, gx + 3, bot + 1), dim(l.cloth, .3), .9, .6); for (let y = -24; y < bot; y += 6.4) { c.fillStyle = lit(l.cloth, .75); c.beginPath(); c.arc(gx + 1.5, y, .9, 0, TAU); c.fill(); } for (const s of [-1, 1]) stroke(c, line(s * 5 + 1, -7, s * 9 + 1, -8.2), dim(l.cloth, .42), 1.3, .8); } }
      if (T_ === 'hoodie') { const p = path(q => { q.moveTo(-5, -10.6); q.lineTo(8, -10.6); q.lineTo(10.4, -2.4); q.lineTo(-7.6, -2.4); q.closePath(); }); stroke(c, p, dim(l.cloth, .4), 1, .7); }
    }
    /* worn over it: open in front */
    if (outer) {
      const col = l.cloth, B = seat ? min(3, l.bot ?? 2) : l.bot ?? 2, hw = (B > 6 ? 13.4 : 11.8) * w + belly, shut = T_ === 'vest', g0 = shut ? .1 : T_ === 'cardigan' ? 2.6 : 3, g1 = shut ? 1.4 : B > 6 ? 4.6 : 3.6, v = shut ? -19 : T_ === 'cardigan' ? -15 : -17;
      if (back) { const p = torso(B, hw, .7); clay(c, p, col, { d: 7 }); inside(p, () => { if (B > 6) { stroke(c, line(0, -4, .4, B + 3), dim(col, .45), 1.3, .7); clay(c, rrect(-6 * w, -9.6, 12 * w, 3.4, 1.6), col, { d: 1.4, g: 0 }); } else if (T_ === 'cardigan') rib(B - .6, col); else if (shut) { stroke(c, line(-6, -8, 6, -8), dim(col, .4), 1.6, .8); } else stroke(c, line(0, -30, 0, B + 2), dim(col, .4), 1, .55); crease(col, [[-7, -14, -8, -6, -7, B + 1], [7, -14, 8, -6, 7, B + 1]]); }); }
      else for (const s of [-1, 1]) {
        const p = path(q => { q.moveTo(s * 4.6 + .6, -34.4); q.bezierCurveTo(s * (sh + .7), -33.4, s * (sh + 2.2), -28, s * (sh + .7), -20); q.bezierCurveTo(s * (hip - .4 + belly), -9, s * (hip + .8 + belly), -5, s * hw, B); q.quadraticCurveTo(s * hw * .6, B + 1.8, gx + s * g1, B + 2.2); q.lineTo(gx + s * g0, v); q.quadraticCurveTo(gx + s * (g0 + 1), v - 8, s * 4.6 + .6, -34.4); q.closePath(); });
        clay(c, p, col, { d: 5 }); inside(p, () => { crease(col, [[s * 8, -16, s * 9, -8, s * 8.6, B + 1]]); if (T_ === 'cardigan') { rib(B - .4, col); stroke(c, line(gx + s * (g0 + 1), v - 6, gx + s * (g0 + .9), v, gx + s * (g1 + .8), B + 2), dim(col, .28), 2.2, .8); } if (!shut) stroke(c, line(s * 6.4 + (s > 0 ? .4 : -.4), B > 6 ? -2 : -6, s * 10.4 * w, B > 6 ? -3 : -7), dim(col, .45), 1.4, .8); else stroke(c, line(s * 5.4 + .5, -10, s * 9 * w, -11), dim(col, .45), 1.2, .8); });
        if (T_ === 'coat' || T_ === 'jacket') clay(c, path(q => { q.moveTo(s * 4.2 + .6, -34.6); q.lineTo(s * 8.2 + .8, -30); q.lineTo(s * 8 + .8, -25.6); q.lineTo(gx + s * g0, v + .6); q.quadraticCurveTo(gx + s * (g0 + 1), v - 8, s * 4.2 + .6, -34.6); q.closePath(); }), lit(col, .16), { d: 1.6, g: 0 });
      }
      if (!back && (shut || T_ === 'cardigan')) for (let y = v + 2.4, i = 0; y < B; y += 4.4, i++) { c.fillStyle = T_ === 'cardigan' ? lit(col, .6) : '#E2BE74'; c.beginPath(); c.arc(shut ? gx + 1 : gx + 3.8, y, .95, 0, TAU); c.fill(); }
      if (!back && shut && l.chain) stroke(c, line(gx + 1, -11, 5, -7, 8.4, -10.4), '#E9C468', 1);
    }
    if (l.hem) { const y = outer ? (seat ? min(3, l.bot ?? 2) : l.bot ?? 2) : bot, L = line(-16 * w, y - 1.6, 0, y + .9, 16 * w, y - 1.6); inside(torso(y, 11.8 * w + belly, outer ? .7 : 0), () => stroke(c, L, l.hem, 1.9)); }
    /* collars that stand round the neck */
    if (T_ === 'puffer') clay(c, rrect(-7.4, -36.6, 16, 7.4, 3.4), l.cloth, { d: 2.6 });
    if (T_ === 'hoodie' || T_ === 'rain') { if (back) { const p = path(q => { q.moveTo(-9.6, -33); q.bezierCurveTo(-11, -24, -5, -17.6, 0, -17.4); q.bezierCurveTo(5, -17.6, 11, -24, 9.6, -33); q.quadraticCurveTo(0, -37, -9.6, -33); q.closePath(); }); clay(c, p, l.cloth, { d: 4 }); stroke(c, line(-7.4, -28, 0, -20.6, 7.4, -28), dim(l.cloth, .4), 1.1, .55); } else { for (const s of [-1, 1]) clay(c, path(q => { q.moveTo(gx + s * .8, -26); q.bezierCurveTo(s * 7, -26, s * 11.4, -29, s * 9.6, -34); q.bezierCurveTo(s * 8.6, -37, s * 6, -37, s * 5, -35); q.bezierCurveTo(s * 6, -31, s * 4, -28.6, gx + s * .8, -26); q.closePath(); }), l.cloth, { d: 2.4 }); if (T_ === 'hoodie') for (const s of [-1, 1]) stroke(c, line(gx + s * 2.2, -26.6, gx + s * 2.8, -22, gx + s * 2.4, -18.6), '#FFF4E2', 1.1); } }
    if (l.belt) inside(torso(1, 20), () => { band(-7.4, dim(l.belt, .3), 4, .8); band(-7.6, l.belt, 3.2); if (!back) stroke(c, rrect(gx - 2, -7.2, 4, 3.4, .8), '#E9C468', 1); });
    if (l.apron) {
      const y = seat ? 5 : l.skirt ? l.long ? 16.4 : 6.6 : 7, a = back ? path(q => { q.moveTo(-hip - 1, -9); q.lineTo(hip + 1, -9); q.lineTo(hip + 1, -6); q.lineTo(-hip - 1, -6); q.closePath(); }) : path(q => { q.moveTo(-5, -25); q.lineTo(7, -25); q.lineTo(8, -8); q.quadraticCurveTo(10.6 * w, -7, 11.4 * w, y - 1); q.quadraticCurveTo(1, y + 3.4, -9.4 * w, y - .4); q.quadraticCurveTo(-9 * w, -7, -6, -8); q.closePath(); });
      for (const s of [-1, 1]) stroke(c, back ? line(s * 6, -33, -s * 5, -8) : line(s * 6 + 1, -24, s * 5.6 + .8, -33), l.apron, 2.6); clay(c, a, l.apron, { d: 3, g: 0 });
      if (back) { for (const s of [-1, 1]) { clay(c, oval(s * 4, -7.4, 4.2, 2.6, s * .3), l.apron, { d: 1.6, g: 0 }); stroke(c, line(s * 1, -6, s * 2.6, 0, s * 3, 5), l.apron, 2.2); } } else { stroke(c, line(-6, -7.8, 1, -6.4, 8.4, -7.8), dim(l.apron, .22), 1.2, .8); stroke(c, line(3, 0, 5.6, 1, 8, 0), dim(l.apron, .22), 1, .7); }
    }
    if (l.shawl) { const s = path(q => { q.moveTo(-sh - 2, -21); q.bezierCurveTo(-sh - 1.6, -35, -4, -37, 0, -36); q.bezierCurveTo(5, -37, sh + 1.6, -35, sh + 2, -21); q.bezierCurveTo(sh - 1, -15, 6, -15, back ? 0 : 2, back ? -7 : -10); q.bezierCurveTo(-3, -15, -sh, -15, -sh - 2, -21); q.closePath(); }); clay(c, s, l.shawl, { d: 5 }); inside(s, () => { if (!back) stroke(c, line(-5, -35, 1, -24, 2, -10), dim(l.shawl, .42), 1.3, .7); c.save(); c.setLineDash([1, 1.8]); stroke(c, line(-sh - 2, -20, -4, -15, back ? 0 : 2, back ? -9 : -12, sh + 2, -20), lit(l.shawl, .7), 1.4, .7); c.restore(); }); }
    if (l.cravat) { clay(c, path(q => { q.moveTo(-6, -34); q.quadraticCurveTo(1, -38, 8, -34); q.quadraticCurveTo(8, -29, 1.6, -27.4); q.quadraticCurveTo(-5.6, -29, -6, -34); q.closePath(); }), l.cravat, { d: 2.4 }); if (!back) for (const s of [-1, 1]) clay(c, path(q => { q.moveTo(gx, -29); q.lineTo(gx + s * 4.4 - 1, -20.4); q.lineTo(gx + s * 1 - .4, -19.4); q.closePath(); }), l.cravat, { d: 1.6, g: 0 }); }
    if (l.scope && !back) { stroke(c, line(-4.4, -35, -8.6, -24, -3.4, -18.6), '#3E5056', 1.8); stroke(c, line(6.6, -35, 10.4, -26, 8.4, -17), '#3E5056', 1.8); clay(c, oval(8.2, -15.6, 2.5, 2.5), '#C3D0CF', { d: 1.2, g: 0 }); } if (l.scope && back) stroke(c, line(-6, -34, 0, -29.4, 6, -34), '#3E5056', 2);
    if (l.badge && !back) { clay(c, rrect(-8.6, -20, 4.6, 6, 1), '#FFFDF6', { d: 1, g: 0 }); c.fillStyle = l.badge; c.fillRect(-7.8, -19, 3, 1.8); }
  });
}
/* head, anchor = bottom of the neck; drawn turned a little to the right */
function headSprite(l, back) {
  return spr('head' + (back ? 'b' : 'f') + lookKey(l), [-26, -44, 26, 14], c => {
    const sk = SKIN[l.skin], H = l.hair, r = 11.6, cy = -14.5, k = l.kid ? 1.12 : 1; c.save(); c.scale(k, k);
    const hairClay = (p, d = 4) => { clay(c, p, H, { d, hi: .5 }); };
    const tail = (L, rib_) => { hairClay(blob(L), 3); if (rib_) { c.save(); c.translate(...rib_); clay(c, rrect(-2.4, -1.5, 4.8, 3, 1.4), l.ribbon || dim(H, .4), { d: 1.4, g: 0 }); c.restore(); } }, neat = l.hs === 'crop' || l.hs === 'side';
    /* behind the head */
    if (l.hs === 'long') hairClay(blob(back ? [[-13, -24], [0, -32], [13, -24], [13.5, -8], [12, 5], [5, 7], [-5, 7], [-12, 5], [-13.5, -8]] : [[-13, -24], [0, -32], [13, -24], [13.4, -8], [12.6, 3], [8, 5], [2, 1], [-6, 6], [-13, 5], [-14, -10]]));
    if (l.hs === 'bob' || l.hs === 'waves') hairClay(blob(l.hs === 'bob' ? [[-12.6, -24], [0, -31.4], [12.8, -24], [14, -11], [13, -2.6], [4, -1], [-6, -.6], [-14, -2], [-14.4, -12]] : [[-12.6, -24], [0, -31], [12.8, -24], [15, -14], [13.4, -9], [14.4, -3.4], [6, -2.4], [-6, -1.6], [-15, -3], [-13.6, -9], [-15.4, -14]]));
    if (l.hs === 'pony' && !back) tail([[-8, -29], [-14, -28.4], [-18, -20], [-17.4, -9], [-13.6, -4], [-12.4, -12], [-11, -20]], [-11.4, -26]);
    if (l.hs === 'pigtails') for (const s of [-1, 1]) tail([[s * 10, -21], [s * 15.4, -22], [s * 18, -14], [s * 16.4, -6], [s * 13, -8], [s * 11.4, -14]], [s * 12, -19]);
    if (l.hs === 'curly') for (const [x, y, q] of [[-10.6, -9, 5.4], [-13, -16, 6], [-10.6, -23.4, 6.4], [-4.6, -28, 6.6], [3, -29, 6.6], [9.6, -25, 6.4], [13, -18, 6], [11.6, -10.4, 5]]) clay(c, oval(x, y, q), H, { d: 3, hi: .45 });
    if (l.hs === 'braids' && !back) { for (const x of [-11.5, 10.5]) for (let i = 0; i < 4; i++) clay(c, oval(x + (x < 0 ? -1 : 1) * i * .4, -7 + i * 4.4, 3.5 - i * .35, 2.9), H, { d: 2, hi: .5 }); }
    if (l.hs === 'puffs') { clay(c, oval(-11.5, -23, 7), H, { d: 3.5, hi: .45 }); clay(c, oval(11, -24, 6.4), H, { d: 3.5, hi: .45 }); }
    if (l.hs === 'bun' && !l.hat) clay(c, oval(back ? 0 : -6, -30, 6.2, 5.6), H, { d: 3, hi: .5 }); if (l.hs === 'updo' && !l.hat) clay(c, oval(back ? 0 : -8.6, back ? -29 : -26.6, 6, 5.4), H, { d: 3, hi: .5 });
    if (l.hs === 'topknot') clay(c, oval(back ? 0 : -3, -31, 5, 5.4), H, { d: 3, hi: .5 });
    /* neck */ if (!back) clay(c, rrect(-4, -7, 8.4, 9, 3), mix(sk, '#5a2b22', .25), { d: 3 });
    /* skull with a soft jaw */
    const face = path(q => { q.moveTo(-r, cy - 1); q.bezierCurveTo(-r, cy - 15, r + .6, cy - 15, r + .6, cy - .5); q.bezierCurveTo(r + 1, cy + 6, 7.5, cy + 12.4, 2.6, cy + 12.2); q.bezierCurveTo(-4, cy + 12.4, -r, cy + 7, -r, cy - 1); q.closePath(); });
    if (back) {
      if (l.hs === 'bald' || neat) { for (const x of [-r + .2, r + .2]) clay(c, oval(x, cy + 2, 2.4, 3.4), sk, { d: 1.8 }); clay(c, face, sk, { d: 6 }); hairClay(l.hs === 'bald' ? path(q => { q.moveTo(-r - .8, cy - 4); q.bezierCurveTo(-r + 1, cy + 1, -6, cy + 1.4, 0, cy + 1.4); q.bezierCurveTo(6, cy + 1.4, r - 1, cy + 1, r + 1.2, cy - 4); q.bezierCurveTo(r + 1.4, cy + 6, 6, cy + 8.4, 0, cy + 8.4); q.bezierCurveTo(-6, cy + 8.4, -r - 1, cy + 6, -r - .8, cy - 4); q.closePath(); }) : path(q => { q.moveTo(-r - .5, cy + 2); q.bezierCurveTo(-r - 2.6, cy - 17.6, r + 3.2, cy - 17.6, r + 1.1, cy + 2); q.bezierCurveTo(r - 1, cy + 7.4, 5, cy + 8.4, 0, cy + 8); q.bezierCurveTo(-5, cy + 8.4, -r + 1, cy + 7.4, -r - .5, cy + 2); q.closePath(); }), l.hs === 'bald' ? 2.4 : 5); }
      else if (l.hs !== 'curly') hairClay(face, 6); else for (const [x, y, q] of [[-6, -10, 6.6], [6, -10, 6.6], [0, -7, 6], [-7, -19, 7], [6.6, -19, 7], [0, -24, 7], [0, -15, 7]]) clay(c, oval(x, y, q), H, { d: 3, hi: .4 });
      if (!['bald', 'curly', 'puffs', 'wrap'].includes(l.hs)) for (const x of [-7.4, -3.6, 0, 3.6, 7.4]) stroke(c, line(x * .5, cy - 12, x * 1.1, cy - 5, x, cy + (neat ? 4 : l.hs === 'long' ? 15 : 8)), lit(H, .4), .8, .32);
      if (l.hs === 'pony') tail([[-3.4, -25], [3.4, -25], [6, -16], [5, -5], [0, 2], [-5, -5], [-6, -16]], [0, -23]);
    }
    else {
      clay(c, face, sk, { d: 6, lo: .5 });
      c.save(); c.clip(face); const g = c.createRadialGradient(8, cy + 5, 0, 8, cy + 5, 6); g.addColorStop(0, 'rgba(226,92,70,.34)'); g.addColorStop(1, 'rgba(226,92,70,0)'); c.fillStyle = g; c.fillRect(-20, -40, 40, 50); const g2 = c.createRadialGradient(-4.4, cy + 5, 0, -4.4, cy + 5, 6); g2.addColorStop(0, 'rgba(226,92,70,.3)'); g2.addColorStop(1, 'rgba(226,92,70,0)'); c.fillStyle = g2; c.fillRect(-20, -40, 40, 50); c.restore();
      /* nose */ clay(c, path(q => { q.moveTo(2.8, cy - 1); q.bezierCurveTo(4.4, cy, 6.4, cy + 3.4, 4.6, cy + 4.2); q.bezierCurveTo(3, cy + 4.8, 1, cy + 4.4, 1.2, cy + 3.2); q.bezierCurveTo(2, cy + 2, 2, cy, 2.8, cy - 1); q.closePath(); }), lit(sk, .05), { d: 1.8, lo: .5, hi: .35, g: 0 });
      if (l.old) { stroke(c, line(-6, cy - 8, 1, cy - 9.2, 8, cy - 8), dim(sk, .5), .7, .4); stroke(c, line(-2, cy + 4.4, -3, cy + 6.4, -2, cy + 8), dim(sk, .5), .7, .5); }
    }
    /* beard */
    if (l.beard && !back && l.bs) {
      if (l.bs === 'short') clay(c, path(q => { q.moveTo(-r - .1, cy + .6); q.bezierCurveTo(-r + .2, cy + 9.6, -3.4, cy + 13.6, 2.6, cy + 13.6); q.bezierCurveTo(8, cy + 13.4, r + .9, cy + 7, r + .8, cy + .6); q.bezierCurveTo(9.8, cy + 5.2, 8, cy + 4.6, 2.8, cy + 4.6); q.bezierCurveTo(-3.4, cy + 4.6, -7.4, cy + 6.4, -r - .1, cy + .6); q.closePath(); }), l.beard, { d: 3, hi: .5 });
      else { if (l.bs === 'chops') for (const s of [-1, 1]) clay(c, path(q => { q.moveTo(s * (r - .1) + .3, cy - 2); q.bezierCurveTo(s * (r + 1.4), cy + 5, s * 9.6, cy + 10, s * 5.6 + 1, cy + 10.4); q.bezierCurveTo(s * 7 + 1, cy + 6, s * 8 + .6, cy + 3, s * (r - .1) + .3, cy - 2); q.closePath(); }), l.beard, { d: 2.4, hi: .5 }); clay(c, path(q => { q.moveTo(-3.8, cy + 7); q.bezierCurveTo(-2.4, cy + 3.4, 1.4, cy + 3.4, 2.9, cy + 4.6); q.bezierCurveTo(4.4, cy + 3.4, 8, cy + 3.4, 9.2, cy + 6.8); q.bezierCurveTo(6.4, cy + 7.2, 4.4, cy + 6.8, 2.9, cy + 6.2); q.bezierCurveTo(1.2, cy + 7, -1, cy + 7.4, -3.8, cy + 7); q.closePath(); }), l.beard, { d: 1.6, hi: .5, g: 0 }); }
    } else if (l.beard && !back) { const b = path(q => { q.moveTo(-r - .3, cy + 1); q.bezierCurveTo(-r, cy + 12, -3, cy + 17, 2.6, cy + 17); q.bezierCurveTo(8, cy + 16.6, r + 1.4, cy + 8, r + .9, cy + 1); q.bezierCurveTo(9.4, cy + 4.6, 8, cy + 5, 2.8, cy + 5); q.bezierCurveTo(-4, cy + 5, -8, cy + 5, -r - .3, cy + 1); q.closePath(); }); clay(c, b, l.beard, { d: 4, hi: .5 }); }
    /* ear */ if (!back && !['long', 'bob', 'waves', 'curly'].includes(l.hs)) { clay(c, oval(-r + .6, cy + 1.6, 2.7, 3.6, .15), sk, { d: 2 }); stroke(c, oval(-r + .8, cy + 1.8, 1.1, 1.9, .15), dim(sk, .5), .7, .5); }
    /* hair on top */
    if (!back) {
      const cap = (a, b, f) => path(q => { q.moveTo(-r - 1, cy + a); q.bezierCurveTo(-r - 2.4, cy - 17.4, r + 2, cy - 17.8, r + 1.4, cy + b); q.bezierCurveTo(r - 1.6, cy - 7 + f, 4, cy - 9 + f, -1, cy - 7.4 + f); q.bezierCurveTo(-5, cy - 6 + f, -7.6, cy - 4, -r - 1, cy + a); q.closePath(); });
      if (l.hs === 'short' || l.hs === 'topknot') hairClay(cap(0, -3, 0)); if (l.hs === 'bun' || l.hs === 'braids') hairClay(cap(2, -2, 1)); if (l.hs === 'puffs') hairClay(cap(0, -3, -1)); 
      if (l.hs === 'updo' || l.hs === 'pony' || l.hs === 'pigtails') hairClay(cap(1, -2, 0));
      const lock = (y1, x1) => { for (const s of [-1, 1]) hairClay(path(q => { q.moveTo(s * 4 + .6, cy - 13); q.bezierCurveTo(s * (r + 2.4), cy - 13, s * (r + 2.6), cy - 2, s * (r + x1), y1 - 2); q.quadraticCurveTo(s * (r - .6), y1 + 1.6, s * (r - 2.6) + .4, y1); q.bezierCurveTo(s * (r - 1), cy + 2, s * (r - 1.6) + .3, cy - 5, s * 4 + .6, cy - 13); q.closePath(); }), 2.6); };
      if (l.hs === 'long' || l.hs === 'bob' || l.hs === 'waves') { hairClay(cap(0, -3, 0)); lock(...(l.hs === 'long' ? [3, 1.4] : l.hs === 'bob' ? [-3.4, 2] : [-4.6, 2.6])); if (l.hs === 'waves') for (const s of [-1, 1]) stroke(c, line(s * (r + .8), cy - 6, s * (r - .4), cy - 1, s * (r + 1.4), cy + 2, s * (r - .2), cy + 7), lit(H, .5), .9, .5); }
      if (neat) {
        clay(c, path(q => { q.moveTo(-r - .4, cy + 2.4); q.bezierCurveTo(-r - 2, cy - 8, -r + 1, cy - 10, -r + 3.6, cy - 9.6); q.bezierCurveTo(-8, cy - 4, -8.4, cy - 1, -r - .4, cy + 2.4); q.closePath(); }), mix(H, sk, .28), { d: 2 });
        hairClay(l.hs === 'crop' ? path(q => { q.moveTo(-r - .4, cy - 5); q.bezierCurveTo(-r - 1, cy - 15.8, r + 1.2, cy - 16.4, r + .9, cy - 5.4); q.bezierCurveTo(r - 1.4, cy - 9.4, 4, cy - 10.4, -1, cy - 9.2); q.bezierCurveTo(-5, cy - 8.4, -8, cy - 7.6, -r - .4, cy - 5); q.closePath(); }) : path(q => { q.moveTo(-r - .9, cy - 4); q.bezierCurveTo(-r - 2.6, cy - 14, -7, cy - 17.4, 1, cy - 18); q.bezierCurveTo(9.6, cy - 19, r + 3.4, cy - 12.6, r + 1.3, cy - 4); q.bezierCurveTo(r - .4, cy - 8, 10, cy - 10, 8.4, cy - 11.2); q.bezierCurveTo(3, cy - 7, -3.6, cy - 6.8, -6.8, cy - 10.6); q.bezierCurveTo(-8, cy - 8, -9.6, cy - 6, -r - .9, cy - 4); q.closePath(); }), 3.4);
        if (l.hs === 'side') for (const x of [0, 3, 6]) stroke(c, line(-6 + x * .6, cy - 12.6, x, cy - 14.6 - x * .1, 8 + x * .4, cy - 12.4 + x * .3), lit(H, .5), .8, .42);
      }
      if (l.hs === 'curly') for (const [x, y, q] of [[-9.4, cy - 7.6, 4], [-5, cy - 10.4, 4.6], [.4, cy - 11.4, 4.6], [5.8, cy - 11, 4.6], [10, cy - 7.8, 3.8]]) clay(c, oval(x, y, q, q * .9), H, { d: 2.4, hi: .5 });
      if (l.hs === 'mop') hairClay(blob([[-13, -10], [-14.5, -22], [-8, -30], [0, -28], [6, -31], [14, -24], [13.5, -14], [10, -19], [6, -16.5], [2, -20.5], [-3, -17], [-7, -18], [-8.6, -11]]));
      if (l.hs === 'bald') { clay(c, path(q => { q.moveTo(-r - 1, cy + 3); q.bezierCurveTo(-r - 3, cy - 7, -r + .6, cy - 9, -r + 3, cy - 8.6); q.bezierCurveTo(-7, cy - 4, -7.6, cy - 1, -r - 1, cy + 3); q.closePath(); }), H, { d: 2.4 }); }
      if (['short', 'topknot', 'bun', 'long', 'braids'].includes(l.hs)) for (const x of [-7, -3, 1.4, 6]) stroke(c, line(x, cy - 7.6, x * .8 - 1, cy - 11, x * .5 - 1.5, cy - 13.6), lit(H, .45), .7, .35);
      if (l.specs) { for (const [x, q] of [[-2.7, 3.7], [7.1, 3.3]]) { c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.arc(x, cy + .2, q, 0, TAU); c.fill(); stroke(c, oval(x, cy + .2, q), l.specs, 1.1); } stroke(c, line(1, cy - .4, 2.4, cy - 1.4, 3.8, cy - .4), l.specs, 1.1); stroke(c, line(-6.4, cy - .4, -r + .8, cy - 1), l.specs, 1.1); }
    } else if (l.hs === 'braids') { for (const x of [-6, 6]) for (let i = 0; i < 5; i++) clay(c, oval(x, -6 + i * 4.2, 3.4 - i * .3, 2.8), H, { d: 2, hi: .5 }); }
    if (l.cap) { /* the folded cap of a nurse */ const y = cy - 12.4; clay(c, path(q => { q.moveTo(-8, y + 2.6); q.lineTo(-9.8, y - 5); q.quadraticCurveTo(0, y - 10.6, 10.4, y - 5.6); q.lineTo(9, y + 1.6); q.quadraticCurveTo(0, y - 2.4, -8, y + 2.6); q.closePath(); }), l.cap, { d: 2.6, g: 0 }); stroke(c, line(-9, y - 1.8, 0, y - 6.4, 9.6, y - 2.4), l.capline || dim(l.cap, .25), 1.3, .85); }
    if (l.hat) hatOn(c, l, back, r, cy);
    if (l.hs === 'wrap' && !l.cap) {
      const W = l.wrap, w = path(q => { q.moveTo(-r - 2, cy - 1); q.bezierCurveTo(-r - 4.4, cy - 20, r + 4, cy - 20.6, r + 2, cy - 4); q.bezierCurveTo(6, cy - 8.6, -5, cy - 7.4, -r - 2, cy - 1); q.closePath(); }); clay(c, w, W, { d: 5 });
      c.save(); c.clip(w); stroke(c, line(-13, cy - 5, -2, cy - 14, 13, cy - 9), lit(W, .6), 1.2, .6); stroke(c, line(-14, cy - 9, -3, cy - 18, 10, cy - 15), dim(W, .45), 1.1, .5); stroke(c, line(-13, cy - 3, 0, cy - 10, 14, cy - 5.6), dim(W, .45), 1.1, .5); c.restore();
      clay(c, blob([[-13, cy - 4], [-17, cy + 1], [-17.6, cy + 9], [-13.6, cy + 10], [-12, cy + 2]]), W, { d: 3 });
    }
    c.restore();
  });
}
/* what is worn on the head (l.hat, l.hatc): hood coif bonnet flat bowler straw surgeon */
function hatOn(c, l, back, r, cy) {
  const C = l.hatc, h = l.hat, dome = (top, lo) => path(q => { q.moveTo(-r - 1.7, cy - lo); q.bezierCurveTo(-r - 3.6, cy - top, r + 3.8, cy - top - .4, r + 2.1, cy - lo - .8); q.quadraticCurveTo(0, cy - lo - (back ? -1.6 : 4), -r - 1.7, cy - lo); q.closePath(); });
  /* round the face, or all of it from behind */ const round = (g, y1) => back ? path(q => { q.moveTo(-r - g, cy); q.bezierCurveTo(-r - g - 1, cy - 19 - g, r + g + 1, cy - 19 - g, r + g, cy); q.bezierCurveTo(r + g, y1 - 2, 7, y1 + 1, 0, y1 + 1); q.bezierCurveTo(-7, y1 + 1, -r - g, y1 - 2, -r - g, cy); q.closePath(); }) : path(q => { q.moveTo(-r - g + .6, y1); q.quadraticCurveTo(-r - g - .8, (cy + y1) / 2, -r - g, cy); q.bezierCurveTo(-r - g - .6, cy - 19.4 - g, r + g + 1, cy - 20 - g, r + g + .4, cy); q.quadraticCurveTo(r + g + .8, (cy + y1) / 2, r + g - .4, y1 - .6); q.lineTo(r - 2, y1); q.bezierCurveTo(r + 1.6, cy - 3, 7, cy - 8.4, 1, cy - 8.4); q.bezierCurveTo(-6, cy - 8.4, -r + .6, cy - 3, -r + 2.4, y1 + 1); q.closePath(); });
  if (h === 'hood') { if (!back) clay(c, blob([[-11, cy - 13], [-18, cy - 12], [-20, cy - 4], [-17, cy + 1], [-12, cy - 2]]), C, { d: 3 }); clay(c, round(2, 2), C, { d: 4 }); if (back) clay(c, blob([[-3, cy - 8], [4, cy - 8], [3.6, cy + 6], [1, cy + 14], [-2, cy + 6]]), C, { d: 2.6 }); clay(c, path(q => { q.moveTo(-13, 5); q.quadraticCurveTo(-13, -2.6, -7, -3.4); q.quadraticCurveTo(1, back ? -4 : 1.4, 8, -3.4); q.quadraticCurveTo(14, -2.6, 13.6, 5); q.quadraticCurveTo(0, 9, -13, 5); q.closePath(); }), C, { d: 3 }); }
  else if (h === 'coif') { clay(c, round(.8, cy + 3.4), C, { d: 3, g: 0 }); if (!back) stroke(c, line(-r + 1.6, cy + 3.4, -5, cy + 12, 2.4, cy + 13), dim(C, .18), 1.4); }
  else if (h === 'bonnet') { clay(c, round(1.8, cy + 3.4), C, { d: 4, g: 0 }); if (!back) { stroke(c, path(q => { q.moveTo(-r + 1.2, cy + 3.4); q.bezierCurveTo(-r - .4, cy - 4, -6, cy - 9.6, 1, cy - 9.6); q.bezierCurveTo(7.6, cy - 9.6, r + 1.4, cy - 4, r - .8, cy + 2.8); }), lit(C, .5), 2); stroke(c, line(-r + 1.4, cy + 3.6, -6, cy + 12.4, 2.4, cy + 13), l.fillet || '#8C5A6A', 1.8); } else stroke(c, line(-r - 1, cy + 1, 0, cy + 4, r + 1, cy + 1), l.fillet || '#8C5A6A', 2); }
  else if (h === 'flat') { if (!back) clay(c, path(q => { q.moveTo(.4, cy - 10.4); q.quadraticCurveTo(9, cy - 12.4, r + 6.4, cy - 6.6); q.quadraticCurveTo(r, cy - 6.4, .4, cy - 8); q.closePath(); }), dim(C, .22), { d: 1.8, g: 0 }); clay(c, path(q => { q.moveTo(-r - 2, cy - 6); q.bezierCurveTo(-r - 5, cy - 15.4, -4, cy - 19.4, 3, cy - 18.6); q.bezierCurveTo(r + 1, cy - 18, r + 5, cy - 13, r + 2.6, cy - 9.4); q.quadraticCurveTo(0, cy - (back ? 5 : 12), -r - 2, cy - 6); q.closePath(); }), C, { d: 3.4 }); stroke(c, line(-9, cy - 14, 0, cy - 16.6, 9, cy - 13.4), dim(C, .35), .9, .5); }
  else if (h === 'bowler') { const p = dome(23.4, 8); clay(c, p, C, { d: 4 }); c.save(); c.clip(p); stroke(c, line(-15, cy - 9.4, 0, cy - 13.4 + (back ? 4 : 0), 15, cy - 10), dim(C, .5), 3.4); c.restore(); clay(c, path(q => { q.moveTo(-r - 6, cy - 9); q.quadraticCurveTo(0, cy - (back ? 6 : 13.6), r + 6.6, cy - 10); q.quadraticCurveTo(r + 5, cy - 5.6, r, cy - 6.4); q.quadraticCurveTo(0, cy - (back ? 2.4 : 9.4), -r, cy - 5.4); q.quadraticCurveTo(-r - 5, cy - 4.8, -r - 6, cy - 9); q.closePath(); }), C, { d: 2 }); }
  else if (h === 'straw') { const p = dome(22, 8); clay(c, p, C, { d: 4 }); c.save(); c.clip(p); stroke(c, line(-15, cy - 10, 0, cy - 14 + (back ? 4 : 0), 15, cy - 10.6), l.fillet || '#6E8F3E', 3.2); c.restore(); const b = path(q => { q.moveTo(-r - 8.4, cy - 7.4); q.quadraticCurveTo(0, cy - (back ? 8 : 15), r + 9, cy - 8.4); q.quadraticCurveTo(r + 4, cy - 3.4, r - 1, cy - 5); q.quadraticCurveTo(0, cy - (back ? 1 : 8.4), -r + 1, cy - 4); q.quadraticCurveTo(-r - 5, cy - 2.4, -r - 8.4, cy - 7.4); q.closePath(); }); clay(c, b, C, { d: 2.4 }); c.save(); c.clip(b); for (const y of [-9, -7]) stroke(c, line(-22, cy + y + 1, 0, cy + y - 3 + (back ? 4 : 0), 22, cy + y), dim(C, .3), .7, .5); c.restore(); }
  else { /* surgeon */ const p = dome(19.6, 5); clay(c, p, C, { d: 4, g: 0 }); c.save(); c.clip(p); stroke(c, line(-15, cy - 6, 0, cy - 10.4 + (back ? 7 : 0), 15, cy - 6.8), dim(C, .25), 1.2, .8); c.restore(); if (back) for (const s of [-1, 1]) stroke(c, line(0, cy - 2, s * 3, cy + 2, s * 4, cy + 5), C, 2); }
}
/* live face over the head. mood 0 (unwell) .. 1 (glad) */
function face(c, l, t, mood, o) {
  const k = l.kid ? 1.12 : 1, cy = -14.5; c.save(); c.scale(k, k);
  const sk = SKIN[l.skin], dk = dim(sk, .8), br = l.old ? '#CFC6BB' : l.hair;
  const bl = o.closed !== undefined ? +!!o.closed : ((t * .31 + l.id.charCodeAt(1) * .37) % 1) > .965 ? 1 : 0, joy = mood > .85 && !o.busy ? 1 : 0;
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
  if (o.ah) { c.fillStyle = '#6E2326'; c.beginPath(); c.ellipse(2.9, my + .8, 3.6, 4.1, 0, 0, TAU); c.fill(); c.fillStyle = '#FFF6E8'; c.fillRect(.6, my - 2.6, 4.6, 1.5); c.fillStyle = '#D9706A'; c.beginPath(); c.ellipse(2.9, my + 3, 2.3, 1.4, 0, 0, TAU); c.fill(); c.restore(); return; }
  c.beginPath(); if (mood > .7 && !o.busy) { c.moveTo(-1.4, my - 1.3); c.bezierCurveTo(-.4, my + 3.6, 6.4, my + 3.6, 7.2, my - 1.3); c.quadraticCurveTo(2.9, my + .2, -1.4, my - 1.3); c.closePath(); c.fillStyle = '#7E2A26'; c.fill(); c.save(); c.clip(); c.fillStyle = '#FFF6E8'; c.fillRect(-2, my - 2.4, 10, 2.9); c.restore(); }
  else { const q = o.busy ? 2.6 : lerp(-1.7, 1.7, mood / .7); c.moveTo(.6, my); c.quadraticCurveTo(2.9, my + q, 5.4, my); c.stroke(); }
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

/* poses: n = frames enough for a smooth round, t = seconds a round takes (drawPerson looks the same at t and t + this; walk goes by ph instead, one round = TAU).
   seat 1: x,y is where they touch the seat, not the floor (o.drop: px from there to the floor, 24). lie 1: x,y is the lower edge of the body, middle of its length.
   act 1: something that is done, with o.tool in the hand. */
const POSES = {
  idle: { n: 6, t: 3 }, walk: { n: 8, t: 1 }, cheer: { n: 6, t: .7 }, carry: { n: 1, t: 3 }, wave: { n: 6, t: .7 },
  sit: { n: 1, t: 3 }, chair: { n: 6, t: 3, seat: 1 }, leanback: { n: 6, t: 3, seat: 1 }, leanin: { n: 6, t: 3, seat: 1 }, recline: { n: 6, t: 3, seat: 1 }, lie: { n: 6, t: 3, lie: 1 },
  tread: { n: 8, t: 1 },                                  // walking on the spot
  work: { n: 6, t: 1.05, act: 1 }, tend: { n: 6, t: 1.5, act: 1 }, reach: { n: 6, t: 1.5, act: 1 }, press: { n: 6, t: 1.5, act: 1 }, scrub: { n: 6, t: 1, act: 1 }, crank: { n: 8, t: 2, act: 1 }, point: { n: 6, t: 3, act: 1 }, lookin: { n: 6, t: 3, act: 1 },
  stir: { n: 8, t: 1.85, act: 1 }, kneel: { n: 6, t: 1.25, act: 1 }, play: { n: 6, t: 1, seat: 1, act: 1 }, write: { n: 6, t: 1, seat: 1, act: 1 }
};
const TOOLS = ['cup', 'spoon', 'splint', 'plaster', 'plate', 'pick', 'bow', 'drill', 'cloth', 'jug', 'glasses', 'pointer', 'needle', 'mask', 'scope', 'bandage', 'pad', 'lute', 'drum', 'shaker', 'tablet', 'teddy'];

/* o: x,y feet; f 1/-1 facing; back; pose; ph walk phase; mood; t; hold: function drawn in the hands */
function drawPerson(c, l, o) { const keep = LP, q = POSES[o.pose || 'idle']; LP = q ? q.t : 0; person_(c, l, o); LP = keep; }
const SWIM = {};      // a plain bathing shirt, for those who train in water
function person_(c, l, o) {
  if (o.tool === 'swim') l = SWIM[lookKey(l)] || (SWIM[lookKey(l)] = { ...l, v: (l.v || '') + '~', top: 'tee', cloth: ['#3E9FA8', '#E8795C', '#5E7FB8', '#8A6FB0'][l.s * 100 % 4 | 0], stripe: 0, check: 0, dots: 0, skirt: 0, bib: 0, brace: 0, under: 0, yoke: 0, hem: 0, trim: 0, bare: 1, bot: 1, pants: SKIN[l.skin], denim: 0, shoe: SKIN[l.skin], sole: 0, sock: 0, stick: 0 });
  if (o.pose === 'tread' && l.stick) l = { ...l, stick: 0 };
  if (l.wheel && !o.inWheel && ROLLS[o.pose || 'idle']) return rolling(c, l, o);
  const s = l.s, sk = SKIN[l.skin], t = o.t, back = !!o.back, pose = o.pose || 'idle', mood = o.mood ?? 1;
  const walking = pose === 'walk' || pose === 'tread', ph = pose === 'tread' ? t * TAU : o.ph || 0, frame = l.frame && !o.hold && (pose === 'walk' || pose === 'idle') ? 1 : 0, suit = o.tool === 'suit', onSeat = pose === 'chair' || pose === 'leanback' || pose === 'leanin' || pose === 'play' || pose === 'write' || pose === 'recline', lie = pose === 'lie', rec = pose === 'recline', sit = pose === 'sit' || pose === 'soak' || onSeat, kneel = pose === 'kneel', sad = lie || rec ? 0 : 1 - mood, W2 = wv(2.1);
  const br = POSES[pose] && POSES[pose].act ? 0 : sin(t * W2 + l.id.length) * .5;
  c.save(); c.translate(o.x, o.y); if (o.sq) c.scale(1 / (1 + o.sq * .6), 1 + o.sq); c.scale(s * (o.f || 1), s);
  if (o.stool) seatFor(c, o.stool, (o.drop || 24) / s); if (lie) { c.translate(0, -12 / s); c.scale(1, 1 + br * .02); c.rotate(-PI / 2); c.scale(-1, 1); c.translate(0, 87 - 52 / s); }
  const bob = walking ? abs(sin(ph)) * 2.6 : br * (lie ? 0 : .5), hipY = (sit ? onSeat ? -6 : -8 : kneel ? -15 : -24) - bob, lean = (rec ? -.86 : pose === 'leanback' ? -.34 : pose === 'leanin' ? .24 : pose === 'scrub' ? .2 : pose === 'lookin' ? .16 : pose === 'press' ? .06 : 0) + (walking ? .05 : 0) + (lie ? 0 : sit ? sad * .1 : kneel ? .17 + sin(t * wv(5)) * .02 : sad * .13) + (l.old && !sit && !lie ? .07 : 0) + (o.lean || 0) + (frame ? .06 : 0) + (pose === 'bend' ? .34 : 0);
  const fit = l.top ? 1 : 0, lx = fit ? 5 * clamp(l.w, .96, 1.16) : 5, shoe = l.shoe || '#6B432E', lap = fit ? l.skirt || l.pants : l.pants || (l.cut === 'robe' ? l.cloth : sk);
  if (frame && back) rollator(c, 1);
  /* legs */
  if (onSeat) seatLegs(c, l, -1, rec, (o.drop || 24) / s);
  else if (sit) {
    if (pose !== 'soak') { const lc = lap; for (const d of [-1, 1]) { c.strokeStyle = dim(lc, .36); c.lineWidth = 11.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(d * 5, -7); c.quadraticCurveTo(d * 23 * l.w, -9, d * 13, -2.4); c.lineTo(-d * 4, -1.6); c.stroke(); c.strokeStyle = lc; c.lineWidth = 8.4; c.beginPath(); c.moveTo(d * 5, -8); c.quadraticCurveTo(d * 23 * l.w, -10, d * 13, -3.4); c.lineTo(-d * 3, -2.6); c.stroke(); } c.fillStyle = shoe; c.beginPath(); c.ellipse(-8, -.6, 5, 2.8, 0, 0, TAU); c.ellipse(8, -.6, 5, 2.8, 0, 0, TAU); c.fill(); }
  } else if (kneel) {
    const lc = lap; c.lineCap = 'round'; c.strokeStyle = dim(lc, .4); c.lineWidth = 13; c.beginPath(); c.moveTo(-9, -5.5); c.lineTo(8, -5.5); c.stroke(); c.strokeStyle = lc; c.lineWidth = 9.6; c.beginPath(); c.moveTo(-9, -6.8); c.lineTo(8, -6.8); c.stroke(); c.fillStyle = shoe; c.beginPath(); c.ellipse(-16, -3, 5, 3, 0, 0, TAU); c.fill();
  } else for (const d of [-1, 1]) {
    const a = walking ? sin(ph + (d > 0 ? PI : 0)) : 0, fx = d * (lx + .2) + a * (back ? 2 : 6.4), lift = walking ? max(0, cos(ph + (d > 0 ? PI : 0))) * 5 : 0;
    const lg = fit && (l.skirt || l.shorts) ? l.sock || sk : l.pants || sk, thick = l.pants && !l.shorts && !l.skirt, bar = (x0, y0, x1, y1, col, a, b) => { c.lineCap = 'round'; c.strokeStyle = dim(col, .38); c.lineWidth = a; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.strokeStyle = col; c.lineWidth = b; c.beginPath(); c.moveTo(x0 - .6, y0); c.lineTo(x1 - .6, y1 - 1); c.stroke(); };
    if (l.leg && d > 0) { newLeg(c, l, d * lx, hipY + 4, fx, -4 - lift, back); continue; }
    bar(d * lx, hipY + 4, fx, -4 - lift, lg, thick ? 10 : 7.4, thick ? 7.4 : 5); if (fit && l.shorts) bar(d * lx, hipY + 4, lerp(d * lx, fx, .42), lerp(hipY + 4, -4 - lift, .42), l.pants, 11, 8.4); if (fit && thick) { c.strokeStyle = rgba(lit(l.pants, .7), .3); c.lineWidth = 1.8; c.beginPath(); c.moveTo(d * lx - 2.2, hipY + 8); c.lineTo(fx - 2.2, -6 - lift); c.stroke(); }
    if (lie) { const ft = fit ? l.sock || '#E9E2D2' : sk; c.fillStyle = dim(ft, .3); c.beginPath(); c.ellipse(fx, -2.6, 4.6, 5, 0, 0, TAU); c.fill(); c.fillStyle = ft; c.beginPath(); c.ellipse(fx, -3, 3.8, 4.4, 0, 0, TAU); c.fill(); continue; }
    c.fillStyle = dim(shoe, .3); c.beginPath(); c.ellipse(fx + (back ? 0 : 1.8), -1.9 - lift, 5.6, 3.3, a * .2, 0, TAU); c.fill(); c.fillStyle = lit(shoe, .15); c.beginPath(); c.ellipse(fx + (back ? 0 : 1.6), -2.7 - lift, 4.5, 2.2, a * .2, 0, TAU); c.fill(); if (l.sole) { c.strokeStyle = l.sole; c.lineWidth = 1.5; c.beginPath(); c.ellipse(fx + (back ? 0 : 1.8), -1.9 - lift, 5, 2.7, a * .2, .25, PI - .25); c.stroke(); }
    if (suit) { /* a light frame along the leg, with a dot of light at the knee */ const kx = (d * lx + fx) / 2 + 2.6 + max(0, a) * 2, ky = (hipY - 4 - lift) / 2, F = d > 0 ? '#F4F6F2' : '#B9C8C6'; for (const [k, w] of [[dim(F, .45), 4.4], [F, 2.8]]) { c.strokeStyle = k; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(d * lx + 1, hipY + 2); c.lineTo(kx, ky); c.lineTo(fx - 1, -4 - lift); c.lineTo(fx + 5, -1.6 - lift); c.stroke(); } if (d > 0) { c.fillStyle = 'rgba(95,214,196,.35)'; c.beginPath(); c.arc(kx, ky, 5.4, 0, TAU); c.fill(); } c.fillStyle = '#5FD6C4'; c.beginPath(); c.arc(kx, ky, 2.8, 0, TAU); c.fill(); }
  }
  /* upper body */
  c.save(); c.translate(0, hipY); c.rotate(lean);
  const sx = 10.2 * l.w, sy = -27, sl = l.sleeve || l.cloth, slD = dim(sl, .1), long = fit && !l.bare, fat = l.top === 'puffer' ? 1.4 : 0; let A, B;   // hand targets: A near arm, B far arm
  const sw = walking ? sin(ph) : 0;
  A = [sx + 3 + sw * 6, -4 - abs(sw) * 1.4, -.8]; B = [-sx - 2 - sw * 6, -4 - abs(sw) * 1.4, .8];
  if (back) { A[0] = sx + 4; B[0] = -sx - 4; A[1] -= sw * 3; B[1] += sw * 3; }
  if (o.hold || pose === 'carry') { A = [10, -11, -1]; B = [-3, -11, 1]; if (back) { A[0] = 8; B[0] = -8; } }
  if (frame) { A = back ? [12, -11, -.7] : [19, -13, -.7]; B = back ? [-12, -11, .7] : [14, -15, .5]; } if (l.leg === 1 && !sit && !lie) { A = [sx + 6, -9, -.9]; if (back) A = [sx + 6, -9, -.8]; }
  if (sit) { A = onSeat ? rec ? [12, -9, -.7] : [14, -6, -.7] : [13, -1, -.7]; B = onSeat ? [rec ? 4 : 8, -7, .7] : [-12, -1, .7]; } if (lie) { A = [10, -7, -.6]; B = [-10, -7, .6]; }
  if ((sad > .3 || lie && 1 - mood > .3) && !kneel && !walking && !o.tool || walking && sad > .5) { if (o.need === 'belly') { A = [4, -8, -1]; B = [-3, -7, 1]; } else if (o.need === 'tooth') A = [9, -36, -1.2]; else if (o.need === 'arm') { A = [2, -14, -1]; B = [-8, -13, .5]; } else if (o.need === 'tired') A = [8, -44, -1.2]; }
  if (kneel) { const w = sin(t * wv(5)); A = [21, -8 + w * 2, -.5]; B = [16, -11 - w * 2, .4]; }
  if (pose === 'stir' && fit) { /* nobody stirs a boiler: it is read and written down */ A = [13 + sin(t * wv(6)) * 2.4, -12, -.8]; B = [7, -9, .5]; } else if (pose === 'stir') { const w = t * wv(3.4); A = [16 + cos(w) * 4, -13 + sin(w) * 2.5, -.7]; B = [9 + cos(w) * 4, -17 + sin(w) * 2.5, .5]; }
  if (pose === 'work') { const w = sin(t * wv(6)); A = [15 + w * 2.5, -9 + abs(w) * 2, -.6]; B = [8 - w * 2.5, -11, .5]; }
  if (pose === 'tend') { const w = sin(t * wv(4.2)), v = sin(t * wv(8.4)); A = [22 + v * 1.2, -21 + w * 2, -.7]; B = [15, -16 - w * 1.2, .5]; }
  if (pose === 'reach') { const w = sin(t * wv(4.2)); A = [21, -31 + w * 1.6, -.6]; B = [13, -20 - w, .5]; }
  if (pose === 'press') { const w = max(0, sin(t * wv(4.2))) * 3; A = [19, -17 + w, -.7]; B = [12, -14 + max(0, -sin(t * wv(4.2))) * 3, .5]; }
  if (pose === 'scrub') { const w = sin(t * wv(6)) * 5; A = [17 + w, -5, -.6]; B = [9 - w, -6, .5]; if (back) { A = [11 + w * .5, -8, -.6]; B = [-11 + w * .5, -8, .6]; } }
  if (pose === 'crank') { const w = t * wv(3); A = [20 + cos(w) * 5, -15 + sin(w) * 6, -.6]; B = [16 - cos(w) * 4, -16 - sin(w) * 5, .5]; }
  if (pose === 'point') { A = [20, -35 + sin(t * wv(2)) * 5, -.4]; B = [-sx - 1, -6, .8]; }
  if (pose === 'lookin') { A = [18, -19 + sin(t * wv(4)) * 1.4, -.8]; B = [14, -15, .5]; }
  if (pose === 'play') { const w = sin(t * wv(6)); A = o.tool === 'lute' ? [6 + w * 1.5, -12 + w * 2.4, -.8] : o.tool === 'drum' ? [15, -12 - max(0, w) * 9, -.7] : [17, -26 + w * 4, -.6]; B = o.tool === 'lute' ? [24, -20, .5] : o.tool === 'drum' ? [6, -12 - max(0, -w) * 9, .6] : [10, -9, .6]; }
  if (pose === 'write') { A = [13 + sin(t * wv(6)) * 2.4, -12, -.8]; B = [7, -9, .5]; }
  if (pose === 'chop') { const w = max(0, sin(t * 3.2)) ** .6; A = [lerp(17, 6, w), lerp(-3, -50, w), -.5]; B = [lerp(13, 1, w), lerp(-6, -46, w), .6]; }
  if (pose === 'bend') { A = [17, 4 + sin(t * 9) * 2, -.5]; B = [10, 3 - sin(t * 9) * 2, .4]; }
  if (pose === 'pour') { const w = sin(t * 2.4) * 2; A = [16, -20 + w, -1]; B = [8, -18 + w, 1]; }
  if (pose === 'wave') A = [17 + sin(t * wv(9)) * 3, -45, -.3];
  if (pose === 'cheer') { A = [16, -46 + sin(t * wv(9)) * 3, -.3]; B = [-16, -46 - sin(t * wv(9)) * 3, .3]; }
  if (o.rim) { const w = sin(ph) * (walking || o.rolls ? 7 : 0); A = [7 + w, -3, -.8]; B = [3 + w, -4, .7]; } if (o.up) { A = [16, -46 + sin(t * wv(9)) * 3, -.3]; B = [-10, -46 - sin(t * wv(9)) * 3, .3]; } if (suit) { A = [sx + 5 + sw * 3, -9, -.8]; B = [-sx - 3 - sw * 3, -9, .8]; }
  if (l.jug && !back && !lie && !onSeat) A = [9, -13, -1]; if (l.seeds && !lie && !onSeat) { A = [9, -9, -1]; B = [-3, -9, 1]; }
  const arm = (h, d) => { if (l.arm && d > 0) return newArm(c, l, sx, sy, h, sl, sk, fat); limb(c, d * sx, sy, h[0], h[1], h[2], 8.4 + fat, d > 0 ? sl : slD, long ? 7.4 + fat : 6, long ? d > 0 ? sl : slD : sk); hand(c, h[0], h[1], sk); };
  if (l.basket && back === false) backBasket(c, 0);
  if (!back) arm(B, -1); else { arm(A, 1); arm(B, -1); }
  c.save(); if (walking) c.transform(1, 0, -sw * .05, 1, 0, 0); put(c, bodySprite(l, back ? 'back' : sit || kneel ? 'sit' : 'stand')); c.restore(); if (onSeat) { c.save(); c.rotate(-lean); c.translate(0, -hipY); seatLegs(c, l, 1, rec, (o.drop || 24) / s); c.restore(); }
  if (l.basket && back) backBasket(c, 1);
  if (l.scarf === 1 && !lie) scarfTail(c, t, walking, back);
  if (suit && !back) { stroke(c, line(-11 * l.w, 2, -13 * l.w, -14, -8, -31), dim('#F4F6F2', .45), 4.4); stroke(c, line(-11 * l.w, 2, -13 * l.w, -14, -8, -31), '#F4F6F2', 2.8); stroke(c, line(-11 * l.w, -1, 0, 1.6, 11 * l.w, -1), '#5FA8A0', 3.6); stroke(c, line(-10 * l.w, -20, 0, -17, 10 * l.w, -20), '#5FA8A0', 3); }
  /* head */
  c.save(); c.translate(0, -30); c.rotate((sad * (sit ? .16 : .14)) + (kneel ? .12 : 0) + (walking ? sin(ph * 2) * .02 : POSES[pose] && POSES[pose].act ? 0 : sin(t * wv(2) + l.id.length) * .025) - lean * .5 + (o.tilt || 0)); c.scale(1.12, 1.12);
  put(c, headSprite(l, back)); if (!back) face(c, l, t + (o.x || 0) * .01, mood, { closed: o.face === 'sleep' ? 1 : o.closed, ah: o.face === 'ah', busy: kneel || o.busy || POSES[pose] && POSES[pose].act && pose !== 'play', look: o.eye || 0, down: kneel || POSES[pose] && POSES[pose].act ? .5 : sad * .5 }); c.restore();
  if (!back) { if (o.hold) o.hold(c, 4, -13); if (l.jug) put(c, jugSprite('#4E8FA6'), 12, -4); if (l.seeds) put(c, basketSprite('seeds'), 5, -4); if (pose === 'pour') { c.save(); c.translate(17, -22 + sin(t * 2.4) * 2); c.rotate(1.15); put(c, jugSprite(o.jugc || '#4E8FA6'), 0, 8); c.restore(); } if (pose === 'stir' && fit) tool(c, 'pad', A, B, t); else if (pose === 'stir') { c.strokeStyle = P.woodD; c.lineWidth = 3; c.beginPath(); c.moveTo(A[0] - 2, A[1] - 16); c.lineTo(A[0] + 9, A[1] + 15); c.stroke(); } if (o.tool && !back) tool(c, o.tool, A, B, t); if (pose === 'chop') axe(c, A[0], A[1], max(0, sin(t * 3.2)) ** .6); arm(A, 1); if (o.hold || l.seeds) hand(c, B[0], B[1], sk); }
  if (l.stick && pose !== 'cheer' && !sit && !lie && !back) { c.strokeStyle = P.woodD; c.lineWidth = 3; c.beginPath(); c.moveTo(A[0] + 1, A[1] - 9); c.lineTo(A[0] + 4, -hipY); c.stroke(); hand(c, A[0], A[1], sk); }
  c.restore(); if (frame && !back) rollator(c, 0); if (l.leg === 1 && !sit && !lie) crutch(c, l, hipY, A, walking ? sin(ph) * 5 : 0, back, sk); c.restore();
}
/* ---------- people who move about in other ways ---------- */
const LIMB = ['#F39B80', '#FFF4E8', '#3E5662'];             // a new leg or arm: shell, line, joints. Made to be seen
const stick = (c, L, col, w) => { stroke(c, L, dim(col, .42), w + 1.5); stroke(c, L, col, w); stroke(c, L, lit(col, .7), w * .26, .6); };
function newLeg(c, l, x0, y0, x1, y1, back) {
  const kx = lerp(x0, x1, .5), ky = lerp(y0, y1, .5), P_ = l.pants || SKIN[l.skin], shoe = l.shoe || '#6B432E';
  if (l.leg > 1) { stick(c, line(kx, ky + 1, x1, y1 + 1), LIMB[2], 3.4); stick(c, line(kx, ky + 2.4, lerp(kx, x1, .62), lerp(ky, y1, .62)), LIMB[0], 6); stroke(c, line(kx - 1, ky + 3, lerp(kx, x1, .6) - 1, lerp(ky, y1, .6)), LIMB[1], 1.2, .9); }
  c.lineCap = 'round'; for (const [k, w, d] of [[dim(P_, .38), 10, 0], [P_, 7.6, .7]]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.moveTo(x0 - d, y0); c.lineTo(kx - d, ky - (l.leg > 1 ? 1 : 0)); c.stroke(); } if (l.leg < 2) { stroke(c, line(kx - 3.4, ky + 2.6, kx, ky + 4.2, kx + 3.4, ky + 2.4), dim(P_, .5), 1.4, .9); return; } stroke(c, line(kx - 4, ky + 2, kx, ky + 3.4, kx + 4, ky + 1.8), lit(P_, .35), 2);
  const dx = back ? 0 : 1.7; c.fillStyle = dim(shoe, .3); c.beginPath(); c.ellipse(x1 + dx, y1 + 2.1, 5.6, 3.3, 0, 0, TAU); c.fill(); c.fillStyle = lit(shoe, .15); c.beginPath(); c.ellipse(x1 + dx - .2, y1 + 1.3, 4.5, 2.2, 0, 0, TAU); c.fill();
}
function newArm(c, l, x, y, h, sl, sk, fat) {
  if (l.arm < 2) { /* the sleeve is folded up and pinned */ const ex = x + 3.4, ey = y + 14; c.lineCap = 'round'; for (const [k, w, d] of [[dim(sl, .26), 9.6 + fat, 0], [sl, 7 + fat, .6]]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.moveTo(x - d, y - d); c.lineTo(ex - d, ey - d); c.stroke(); } stroke(c, line(ex - 3.6, ey + .6, ex, ey - 1.6, ex + 3.6, ey - .4), dim(sl, .45), 1.4, .9); c.fillStyle = '#F2D08A'; c.beginPath(); c.arc(ex + .4, ey - 2.6, 1.3, 0, TAU); c.fill(); return; }
  limb(c, x, y, h[0], h[1], h[2], 8.4 + fat, sl, 6.4, LIMB[0], .46); hand(c, h[0], h[1], LIMB[2]); c.fillStyle = LIMB[1]; c.beginPath(); c.arc(h[0] - .6, h[1] - .8, 1.5, 0, TAU); c.fill();
}
function crutch(c, l, hipY, A, sw, back, sk) { const x = A[0], y = hipY + A[1], fx = x + 3 + sw; stick(c, line(x, y - 13, x, y, fx, -1), '#C9D4D2', 2.6); stroke(c, line(x - 4.6, y - 13, x, y - 11, x + 3.4, y - 14), '#4E7F9C', 3.4); stroke(c, line(x - 2.4, y + .4, x + 5, y - 1), '#4E7F9C', 3.2); c.fillStyle = '#3E4C5A'; c.beginPath(); c.ellipse(fx, -.8, 2.8, 1.9, 0, 0, TAU); c.fill(); hand(c, x, y, sk); }
/* a walking frame on wheels, as half the old people in a Nordic town have */
function rollator(c, back) {
  const F = '#B5483E', W = '#34444C', wh = (x, r = 4.6) => { c.fillStyle = W; c.beginPath(); c.ellipse(x, -r + .4, back ? r * .5 : r, r, 0, 0, TAU); c.fill(); c.fillStyle = '#D9E0DE'; c.beginPath(); c.ellipse(x, -r + .2, back ? r * .2 : r * .42, r * .42, 0, 0, TAU); c.fill(); };
  if (back) { for (const s of [-1, 1]) { stick(c, line(s * 14, -36, s * 15, -20, s * 15, -6), F, 2.6); stroke(c, line(s * 12, -36, s * 16, -36), W, 4); wh(s * 15); } return; }
  stick(c, line(16, -26, 13, -6), dim(F, .12), 2.6); wh(13); stick(c, line(17, -38, 27, -24, 32, -6), F, 2.8); stick(c, line(16, -26, 27, -25), F, 2.6); stroke(c, line(13, -39, 20, -38), W, 4.4); clay(c, rrect(17, -25, 12, 10, 2), '#5A6E78', { d: 2, g: 0 }); wh(32);
}
/* somebody in a wheelchair. They sit; the hands push the wheels */
const ROLLS = { idle: 1, walk: 1, cheer: 1, carry: 1, wave: 1 };
function rolling(c, l, o) {
  const s = l.s, mv = o.pose === 'walk', ph = o.ph || 0, up = o.pose === 'cheer' || o.pose === 'wave', C = '#3E5662', T_ = '#5FA8A0', at = f => { c.save(); c.translate(o.x, o.y); if (o.sq) c.scale(1 / (1 + o.sq * .6), 1 + o.sq); c.scale(s * (o.f || 1), s); f(); c.restore(); };
  const big = (x, y, a, w, r = 15) => { stroke(c, oval(x, y, r * w, r), '#2E3A42', 4); stroke(c, oval(x, y, r * w * .8, r * .8), '#C9D4D2', 1.8); if (w > .5) { c.save(); c.translate(x, y); c.rotate(a); for (let i = 0; i < 8; i++) { c.rotate(TAU / 8); stroke(c, line(0, 0, 0, -r * .84), '#A9B8B8', .9, .8); } c.restore(); c.fillStyle = C; c.beginPath(); c.arc(x, y, 3, 0, TAU); c.fill(); } };
  if (o.back) { at(() => { for (const d of [-1, 1]) { c.fillStyle = '#2E3A42'; c.beginPath(); c.ellipse(d * 9, -3, 2, 3, 0, 0, TAU); c.fill(); } }); c.save(); at(() => { }); c.beginPath(); c.rect(o.x - 60, o.y - 140 * s, 120, 122 * s); c.clip(); person_(c, l, { ...o, y: o.y - 5 * s, pose: up ? 'cheer' : 'idle', inWheel: 1 }); c.restore();
    at(() => { clay(c, rrect(-13.4, -45, 26.8, 24, 5), C, { d: 4, g: 0 }); stroke(c, line(-10, -26, 10, -26), T_, 2); for (const d of [-1, 1]) { stick(c, line(d * 13, -50, d * 13.4, -20), '#C9D4D2', 2.4); stroke(c, line(d * 13, -51, d * 13, -47), '#2E3A42', 4.4); big(d * 18, -14.6, 0, .24); } clay(c, rrect(-14, -23, 28, 6, 3), dim(C, .15), { d: 2, g: 0 }); }); return; }
  at(() => { big(3, -16.4, ph * .5, .94); stick(c, line(-14, -50, -13, -24, -11, -20), '#C9D4D2', 2.6); stroke(c, line(-19, -50, -13, -50), '#2E3A42', 4.2); clay(c, rrect(-15, -46, 7, 26, 3), C, { d: 2.6, g: 0 }); clay(c, rrect(-13, -24, 30, 7, 3), C, { d: 2.4, g: 0 }); stick(c, line(16, -20, 24, -14, 26, -4), '#C9D4D2', 2.4); stroke(c, line(22, -2.6, 33, -3.4), C, 3); });
  person_(c, l, { ...o, y: o.y - 25 * s, pose: 'chair', drop: 25 * s, inWheel: 1, rim: up ? 0 : 1, rolls: mv, up, need: 0 });
  at(() => { c.fillStyle = '#2E3A42'; c.beginPath(); c.arc(21, -3.6, 4, 0, TAU); c.fill(); c.fillStyle = '#C9D4D2'; c.beginPath(); c.arc(21, -3.8, 1.6, 0, TAU); c.fill(); big(-2, -15, ph, 1); });
}
function scarfTail(c, t, walking, back) {
  const w = sin(t * wv(walking ? 9 : 2.6)), k = walking ? 1 : .35, x = -8, y = -31; const p = path(q => { q.moveTo(x + 3, y - 1); q.bezierCurveTo(x - 6, y - 1 + w * 2, x - 12 * k - 4, y + 4 + w * 4 * k, x - 16 * k - 3, y + 9 + (1 - k) * 12 + w * 3); q.lineTo(x - 11 * k - 1, y + 15 + (1 - k) * 9 + w * 3); q.bezierCurveTo(x - 8 * k, y + 9, x - 3, y + 6, x + 4, y + 5); q.closePath(); });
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

/* ---------- legs of somebody on a chair (side -1 the far one, 1 the near one) or lying back in one ---------- */
function seatLegs(c, l, d, rec, drop) {
  const sk = SKIN[l.skin], fit = l.top ? 1 : 0, robe = !fit && l.cut === 'robe' && !l.pants, bareL = fit && (l.skirt || l.shorts), up = fit ? l.skirt || l.pants : l.pants || l.cloth, low = bareL ? l.sock || sk : l.pants || sk, shade = d < 0 ? .22 : 0, w = 12.5 * min(1.15, l.w), y0 = -6 + d * .8, kx = 19 + d, ky = rec ? -9 + d : -6 + d, fx = rec ? 40 + d * 1.5 : 20 + d * 2.4, fy = rec ? -7 + d * 1.6 : min(drop - 3, 21) + d;
  const seg = (pts, col, wd) => { c.lineCap = c.lineJoin = 'round'; for (const [k, q, o] of [[dim(col, .3 + shade * .6), 1, 0], [dim(col, shade), .74, .8]]) { c.strokeStyle = k; c.lineWidth = wd * q; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1] - o) : c.moveTo(p[0], p[1] - o)); c.stroke(); } };
  if (l.leg && d > 0) { if (l.leg > 1) { stick(c, line(kx, ky, fx, fy), LIMB[2], 3.8); stick(c, line(lerp(kx, fx, .1), lerp(ky, fy, .1), lerp(kx, fx, .62), lerp(ky, fy, .62)), LIMB[0], 6.6); stroke(c, line(lerp(kx, fx, .12) - 1, lerp(ky, fy, .12), lerp(kx, fx, .6) - 1, lerp(ky, fy, .6)), LIMB[1], 1.3, .9); } seg([[d * 2, y0], [kx, ky]], up, w); if (l.leg < 2) { stroke(c, line(kx + 3.4, ky - 4, kx + 4.8, ky, kx + 3, ky + 4), dim(up, .5), 1.4, .9); return; } }
  else seg([[kx, ky], [fx, fy]], low, l.pants && !bareL ? 9.4 : 7.4); const m = robe ? .62 : fit && l.long ? .74 : .12; if (!l.leg || d < 0) seg([[d * 2, y0], [kx, ky], [lerp(kx, fx, m), lerp(ky, fy, m)]], up, w); if (robe) seg([[lerp(kx, fx, m) - (rec ? 0 : 4), lerp(ky, fy, m) - (rec ? 4 : 0)], [lerp(kx, fx, m) + (rec ? 0 : 5), lerp(ky, fy, m) + (rec ? 4 : 0)]], l.trim, 3.4);
  const shoe = l.shoe || '#6B432E'; c.fillStyle = dim(shoe, .3 + shade); c.beginPath(); if (rec) c.ellipse(fx + 3, fy - 3, 3.4, 5.8, .2, 0, TAU); else c.ellipse(fx + 3, fy + 2, 6, 3.4, 0, 0, TAU); c.fill(); c.fillStyle = dim(lit(shoe, .15), shade); c.beginPath(); if (rec) c.ellipse(fx + 2.4, fy - 3.4, 2.4, 4.8, .2, 0, TAU); else c.ellipse(fx + 2.8, fy + 1.2, 4.8, 2.3, 0, 0, TAU); c.fill();
}
/* what a seated helper brings to sit on. 1 a stool, 2 an armchair */
function seatFor(c, k, drop) {
  if (k > 1) put(c, spr('ownchair' + (drop | 0), [-40, -60, 40, drop + 14], q => { soft(q, oval(0, drop + 2, 28, 6), '#42222c', .45, 5); for (const x of [-20, 18]) { q.fillStyle = '#5E3D2A'; q.fillRect(x - 2, drop - 8, 5, 11); } clay(q, rrect(-27, -46, 18, 62, 8), '#5F8F80', { d: 6, g: 0 }); clay(q, rrect(-24, -4, 46, 20, 7), '#7FB0A0', { d: 5, g: 0 }); }));
  else put(c, spr('ownstool' + (drop | 0), [-26, -10, 26, drop + 14], q => { soft(q, oval(0, drop + 2, 18, 5), '#42222c', .45, 4); for (const x of [-11, 9]) { q.fillStyle = '#6B432E'; q.fillRect(x - 1, 2, 4, drop); } clay(q, rrect(-16, -3, 32, 8, 4), '#B98652', { d: 3, g: 0 }); }));
}
/* ---------- what is held while working. A, B: the two hands. Facing right ---------- */
function tool(c, k, A, B, t) {
  const at = (h, a, f) => { c.save(); c.translate(h[0], h[1]); c.rotate(a); f(); c.restore(); }, rod = (x0, y0, x1, y1, col, w) => { stroke(c, line(x0, y0, x1, y1), dim(col, .4), w + 1.2); stroke(c, line(x0, y0, x1, y1), col, w); };
  if (k === 'cup' || k === 'spoon') at(A, .25, () => { if (k === 'cup') { clay(c, path(p => { p.moveTo(1, -9); p.lineTo(13, -9); p.quadraticCurveTo(12, 3, 7, 3); p.quadraticCurveTo(2, 3, 1, -9); p.closePath(); }), '#C67B57', { d: 2, g: 0 }); c.fillStyle = '#7E9A3C'; c.beginPath(); c.ellipse(7, -9, 6, 2, 0, 0, TAU); c.fill(); } else { rod(0, 0, 14, 3, '#C3D0CF', 2); c.fillStyle = '#E4ECE8'; c.beginPath(); c.ellipse(16, 3.4, 4, 2.6, .2, 0, TAU); c.fill(); } });
  else if (k === 'splint') { at(A, .3, () => { rod(-4, 3, 16, 3, '#D9B07C', 4); rod(-4, 9, 16, 9, '#C99A6A', 4); stroke(c, line(3, 0, 3, 12), '#FFF4E2', 3); stroke(c, line(10, 0, 10, 12), '#FFF4E2', 3); }); }
  else if (k === 'plaster' || k === 'bandage') { stroke(c, line(A[0], A[1] + 2, A[0] + 12, A[1] + 14), '#FFFDF4', 5); at(A, 0, () => { clay(c, oval(5, 1, 6.4, 6.4), '#FFFDF4', { d: 2, g: 0 }); stroke(c, oval(5, 1, 2.6, 2.6), '#C9B48E', 1.2); }); }
  else if (k === 'plate') at(A, .1, () => { clay(c, rrect(-1, -7, 22, 26, 3), '#3E5056', { d: 3, g: 0 }); c.fillStyle = '#8CB8C0'; c.fillRect(2, -4, 16, 20); });
  else if (k === 'pick') at(A, .7, () => { rod(-4, 0, 14, 0, '#DDE8E8', 2.2); rod(14, 0, 17, 3, '#DDE8E8', 1.8); });
  else if (k === 'needle') at(A, .8, () => { rod(-5, 0, 10, 0, '#C3D0CF', 3); rod(10, 0, 17, 0, '#F4F8F6', 1.8); });
  else if (k === 'bow') { const w = sin(t * wv(8.4)) * 7; at(A, .55, () => { rod(0, 0, 17, 0, '#8B5E3C', 3); c.save(); c.translate(6, w); rod(-1, -14, 1, 14, '#A9784E', 3); stroke(c, line(-1, -14, 8, 0, 1, 14), '#F1E3CB', 1.2); c.restore(); }); }
  else if (k === 'drill') { stroke(c, line(A[0], A[1], A[0] - 8, A[1] - 12, A[0] - 14, A[1] - 8), '#5E7076', 2.4); at(A, .6, () => { rod(-4, 0, 11, 0, '#E4ECE8', 4.4); rod(11, 0, 16, 3, '#C3D0CF', 2.2); }); if (sin(t * wv(16)) > 0) { c.fillStyle = '#A9E3EC'; c.beginPath(); c.arc(A[0] + 14, A[1] + 14, 1.8, 0, TAU); c.fill(); } }
  else if (k === 'cloth') { const p = path(q => { q.moveTo(A[0] - 6, A[1] - 3); q.lineTo(A[0] + 9, A[1] - 2); q.quadraticCurveTo(A[0] + 11, A[1] + 8, A[0] + 8, A[1] + 15); q.quadraticCurveTo(A[0], A[1] + 11, A[0] - 7, A[1] + 14); q.closePath(); }); clay(c, p, '#FFF8E8', { d: 3, g: 0 }); }
  else if (k === 'jug') { c.save(); c.translate(A[0] + 3, A[1] + 3 + sin(t * wv(4)) * 1.2); c.rotate(1.05); c.scale(.8, .8); put(c, jugSprite('#D9A54E'), 0, 8); c.restore(); stroke(c, line(A[0] + 17, A[1] + 1, A[0] + 21, A[1] + 7, A[0] + 21, A[1] + 17), '#8FD6E4', 2.6, .9); }
  else if (k === 'glasses') at(A, 0, () => { for (const x of [6, 17]) { c.fillStyle = 'rgba(207,242,244,.75)'; c.beginPath(); c.arc(x, 0, 4.6, 0, TAU); c.fill(); stroke(c, oval(x, 0, 4.8, 4.8), '#C98A2E', 2); } stroke(c, line(10.6, 0, 12.4, 0), '#C98A2E', 2); });
  else if (k === 'pointer') rod(A[0], A[1], A[0] + 26, A[1] - 9, '#8A5A3A', 2.6);
  else if (k === 'mask') at(A, .5, () => { clay(c, path(p => { p.moveTo(2, -7); p.quadraticCurveTo(16, -7, 17, 3); p.quadraticCurveTo(9, 9, 0, 5); p.closePath(); }), '#E8DCC0', { d: 3, g: 0 }); stroke(c, line(4, -5, 2, -14), '#B98652', 3); });
  else if (k === 'scope') { at(A, .95, () => { rod(-8, 0, 6, 0, '#3E5056', 5); rod(6, 0, 21, 0, '#C3D0CF', 2.4); }); at(B, 1.2, () => rod(0, 0, 15, 0, '#C3D0CF', 2.2)); }
  else if (k === 'pad') at(B, -.15, () => { clay(c, rrect(-2, -9, 18, 15, 2), '#FFFBF0', { d: 2, g: 0 }); for (let i = 0; i < 3; i++) stroke(c, line(1, -5 + i * 4, 12, -5 + i * 4), '#8A7A6A', 1); rod(6, -1, 11, -10, '#3E5056', 1.6); });
  else if (k === 'tablet') at(B, -.12, () => { clay(c, rrect(-3, -11, 19, 15, 2.6), '#F4F6F2', { d: 2, g: 0 }); c.fillStyle = '#1F4450'; c.fillRect(-1, -9, 15, 11); stroke(c, line(1, -2, 4, -2, 6, -6), '#7FE0C8', 1.3); stroke(c, line(6, -6, 9, -1, 12, -4), '#7FE0C8', 1.3); });
  else if (k === 'teddy') at(A, .1, () => { const T_ = '#B9824E'; for (const s of [-1, 1]) clay(c, oval(8 + s * 5, 7, 3.2, 3.8), T_, { d: 1.6, g: 0 }); clay(c, oval(8, 0, 6.6, 7.4), T_, { d: 2.6, g: 0 }); clay(c, oval(8, 1.4, 3.6, 4.4), '#EBCB9C', { d: 1.4, g: 0 }); for (const s of [-1, 1]) { clay(c, oval(8 + s * 7, -2, 2.6, 3.6, s * -.6), T_, { d: 1.4, g: 0 }); clay(c, oval(8 + s * 4.8, -16, 2.8, 2.8), T_, { d: 1.4, g: 0 }); } clay(c, oval(8, -11, 6.4, 5.8), T_, { d: 2.4, g: 0 }); clay(c, oval(8, -9, 3, 2.2), '#EBCB9C', { d: 1, g: 0 }); c.fillStyle = '#2A1A18'; for (const [x, y] of [[5.6, -12], [10.4, -12], [8, -9.6]]) { c.beginPath(); c.arc(x, y, 1, 0, TAU); c.fill(); } });
  else if (k === 'lute') { c.save(); c.translate(10, -14); c.rotate(-.28); rod(8, 0, 32, 0, '#7A4F36', 4.4); clay(c, oval(-3, 0, 14, 10.5), '#C98A4E', { d: 4, g: 0 }); c.fillStyle = '#3A2020'; c.beginPath(); c.arc(1, 0, 3.4, 0, TAU); c.fill(); for (const i of [-1.4, 1.4]) stroke(c, line(-12, i, 31, i * .6), '#F4E6CC', .8); c.restore(); }
  else if (k === 'drum') { c.save(); c.translate(12, -2); clay(c, rrect(-12, -7, 24, 16, 5), '#B5523F', { d: 4, g: 0 }); clay(c, oval(0, -7, 12.6, 4.4), '#F7EFDC', { d: 2, g: 0 }); c.restore(); }
  else if (k === 'shaker') at(A, .35, () => { rod(0, 0, 0, -9, '#8B5E3C', 3); clay(c, oval(0, -14, 6, 7), '#E8A636', { d: 3, g: 0 }); stroke(c, line(-5, -14, 5, -14), '#B5523F', 2); });
}
/* a newborn in a cloth, to be carried home: hold(c, x, y) of drawPerson */
const babyS = () => spr('newborn', [-18, -12, 18, 12], q => { soft(q, oval(1, 2, 15, 8), '#42222c', .4, 3); clay(q, oval(3, 0, 13, 7.6), '#FFF4E2', { d: 4, g: 0 }); clay(q, oval(-9, -1.4, 6, 6), '#E3B28E', { d: 3, g: 0 }); stroke(q, line(-11.4, -1.4, -10, -.4, -8.6, -1.4), '#4A2A26', 1); stroke(q, line(2, -6, 5, 0, 3, 7), '#8CCDB8', 2.4); });
const holdBaby = (c, x, y) => put(c, babyS(), x, y - 2);
