/* ===== goods, coins, pads, switches, small pictures and clothes. What is built stands in 30 to 32 ===== */
const jarS2 = (key, col, lid, mark) => spr('g' + key, [-12, -26, 12, 5], c => { soft(c, oval(0, 1, 9, 3), '#42222c', .5, 3); clay(c, path(p => { p.moveTo(-5, -17); p.bezierCurveTo(-11, -13, -10, -2, -6, 1); p.quadraticCurveTo(0, 3, 6, 1); p.bezierCurveTo(10, -2, 11, -13, 5, -17); p.closePath(); }), col, { d: 4 }); clay(c, rrect(-6.4, -21, 12.8, 5, 2), lid, { d: 2 }); if (mark) mark(c); });
const E3 = () => S ? S.stage : 0;                       // goods look newer as the place grows
/* herb, med (tea in a cup, later a flask, a bottle, a box of pills), linen, kit (clean tools on a tray) */
function goodS(g, n = E3()) {
  if (g === 'vac') return vacS(); if (g === 'organ') return organS(); if (g === 'herb') return bundleSprite(); if (g === 'linen') return linenS(); if (g === 'kit') return kitS();
  if (n < 3) return cupS(); if (n < 5) return jarS2('flask', '#7FA08A', '#EAD9B4', c => stroke(c, line(-8, -9, 0, -6.6, 8, -9), '#F2E3C2', 3));
  if (n < 7) return spr('gbottle', [-12, -28, 12, 5], c => { soft(c, oval(0, 1, 9, 3), '#42222c', .5, 3); clay(c, path(p => { p.moveTo(-3, -23); p.lineTo(-3, -17); p.quadraticCurveTo(-8, -15, -8, -11); p.lineTo(-8, 1); p.lineTo(8, 1); p.lineTo(8, -11); p.quadraticCurveTo(8, -15, 3, -17); p.lineTo(3, -23); p.closePath(); }), '#A9652E', { d: 4 }); c.fillStyle = '#FFF4E2'; c.fillRect(-7, -11, 14, 8); c.fillStyle = P.coral; c.fillRect(-5, -8, 10, 2); clay(c, rrect(-4.4, -27, 8.8, 5, 1.6), '#F4E9D2', { d: 2, g: 0 }); });
  return spr('gpills', [-14, -22, 14, 5], c => { soft(c, oval(0, 1, 11, 3), '#42222c', .5, 3); clay(c, rrect(-11, -18, 22, 19, 3), '#FBFAF2', { d: 3, g: 0 }); c.fillStyle = '#5FA8A0'; c.fillRect(-11, -8, 22, 5); c.fillStyle = P.coral; c.beginPath(); c.roundRect(-5, -15, 10, 5, 2.5); c.fill(); c.fillStyle = '#FFF4E2'; c.beginPath(); c.roundRect(0, -15, 5, 5, 2.5); c.fill(); });
}
const cupS = () => spr('gtea', [-11, -16, 13, 5], c => { soft(c, oval(0, 1, 8, 3), '#42222c', .5, 3); stroke(c, path(p => p.arc(8, -6, 3.6, -1.4, 1.6)), '#B5694A', 2.4); clay(c, path(p => { p.moveTo(-8, -11); p.quadraticCurveTo(-7, 2, 0, 2); p.quadraticCurveTo(7, 2, 8, -11); p.closePath(); }), '#C67B57', { d: 4 }); c.fillStyle = '#7E9A3C'; c.beginPath(); c.ellipse(0, -11, 8, 2.8, 0, 0, TAU); c.fill(); stroke(c, oval(0, -11, 8, 2.9), '#EBB48E', 1.4); });
const linenS = () => spr('glinen', [-17, -18, 17, 5], c => { soft(c, oval(0, 1, 14, 3), '#42222c', .5, 3); clay(c, rrect(-14, -14, 28, 15, 6), '#F7F0E0', { d: 4, g: .3 }); clay(c, oval(13, -6.6, 4.4, 7), '#FFFBF0', { d: 2, g: 0 }); stroke(c, path(p => { for (let i = 0; i < 14; i++) { const a = i * .6, r = i * .3; p[i ? 'lineTo' : 'moveTo'](13 + cos(a) * r * .7, -6.6 + sin(a) * r); } }), '#C9B48E', .9); stroke(c, line(-7, -14, -7, 1), '#4E8FA6', 3); });
const kitS = () => spr('gkit', [-18, -14, 18, 5], c => { soft(c, oval(0, 1, 14, 3), '#42222c', .5, 3); clay(c, rrect(-15, -8, 30, 9, 4), '#C3D0CF', { d: 3, g: 0 }); c.fillStyle = '#5E7A7E'; c.fillRect(-12, -7, 24, 4); for (const [x, k] of [[-8, 0], [0, 1], [8, 0]]) { stroke(c, line(x, -4, x + 1, -12), '#F4F8F6', 2.4); if (k) stroke(c, line(x + 1, -12, x + 4, -13), '#F4F8F6', 2.4); } });
const GW_ = { herb: 17, med: 16, linen: 25, kit: 28, vac: 26, organ: 28 };
/* a tidy pile of n goods. w: how many side by side */
function pile(c, g, n, w = 4, k = 1) { n = min(12, floor(n)); const dx = GW_[g] * k, s = goodS(g), h = g === 'linen' ? 12 : g === 'vac' ? 17 : g === 'organ' ? 20 : 9; for (let r = Math.ceil(n / w) - 1; r >= 0; r--) for (let i = 0; i < w; i++) { if (r * w + i >= n) continue; c.save(); c.translate((i - (w - 1) / 2) * dx + (r % 2) * 4 * k, -r * h * k); c.scale(k, k); put(c, s); c.restore(); } }
/* what somebody carries: a stack that really gets taller */
const armful = (g, n) => (c, x, y) => { const s = goodS(g), tall = g === 'vac' ? 17 : g === 'organ' ? 21 : 0, one = g === 'linen' || g === 'kit' || tall, m = min(tall ? 4 : one ? 7 : 14, n), w = one ? 1 : 2; for (let i = 0; i < m; i++) { const r = one ? i : i >> 1; put(c, s, x + (one ? 0 : -6 + (i % 2) * 12) + sin(r * 2) * 1.2, y + (g === 'herb' ? 0 : 8) - r * (tall || (one ? 11 : 9))); } };
/* a low table under the goods */
const trayS = n => spr('tray' + (n < 2 ? 0 : n < 5 ? 1 : 2), [-44, -14, 44, 12], c => { const k = n < 2 ? 0 : n < 5 ? 1 : 2; soft(c, oval(0, 5, 36, 6), '#42222c', .45, 5); clay(c, rrect(-37, -7, 74, 13, k ? 4 : 7), ['#A98A6E', '#8B5E3C', '#EDF1EC'][k], { d: 4, g: k > 1 ? 0 : .5 }); if (k > 1) { c.fillStyle = '#5FA8A0'; c.fillRect(-34, 1, 68, 2.5); } });
const coinS = () => spr('coin', [-11, -11, 11, 12], c => { clay(c, oval(0, 1.4, 8.6, 8.2), '#9A5A18', { d: 2, g: 0 }); clay(c, oval(0, 0, 8.6, 8), '#F2B23E', { d: 3, g: 0, hi: 1 }); stroke(c, oval(0, 0, 5.6, 5.1), '#A8641C', 1.2, .75); c.fillStyle = '#A8641C'; c.beginPath(); c.moveTo(0, -4); c.quadraticCurveTo(4, 0, 2.4, 2.6); c.quadraticCurveTo(0, 4.6, -2.4, 2.6); c.quadraticCurveTo(-4, 0, 0, -4); c.fill(); });
/* a stack of n coins lying flat */
const stackS = n => spr('stk' + n, [-13, -n * 4.4 - 12, 13, 9], c => { soft(c, oval(1, 2, 11, 5), '#42222c', .5, 3); for (let i = 0; i < n; i++) { const y = -i * 4.4, x = sin(i * 2.7) * 1.3; c.fillStyle = '#9A5A18'; c.beginPath(); c.ellipse(x, y, 10.5, 5.6, 0, 0, TAU); c.fill(); c.fillStyle = i === n - 1 ? '#FFCF66' : '#E8A636'; c.beginPath(); c.ellipse(x, y - 1.8, 10.5, 5.4, 0, 0, TAU); c.fill(); } stroke(c, oval(sin((n - 1) * 2.7) * 1.3, -(n - 1) * 4.4 - 1.8, 6.6, 3), '#B87420', 1.2); });

const PADP = path(p => { p.moveTo(-44, 4); p.bezierCurveTo(-40, -22, -14, -34, 12, -30); p.bezierCurveTo(30, -28, 44, -16, 47, -4); p.bezierCurveTo(38, 20, 10, 31, -14, 27); p.bezierCurveTo(-30, 25, -42, 16, -44, 4); p.closePath(); });
const padS = () => spr('pad', [-62, -46, 64, 48], c => { soft(c, PADP, '#3a1c26', .7, 6, 1, 6); c.save(); c.translate(0, 5); c.fillStyle = '#6E6266'; c.fill(PADP); c.restore(); clay(c, PADP, '#B9AAA0', { d: 8 }); c.save(); c.clip(PADP); stroke(c, line(-42, 4, 0, -2, 46, -4), '#7A6A68', 1.8, .55); for (const [x, d] of [[-22, 1], [-2, 1], [18, 1], [-14, -1], [6, -1], [26, -1]]) stroke(c, line(x, 1 - x * .06, x + 9, d * 9, x + 15, d * 19), '#7A6A68', 1.4, .4); c.restore(); });
const switchS = () => spr('switch', [-48, -36, 48, 40], c => { const p = oval(0, 0, 38, 26); soft(c, p, '#3a1c26', .7, 6, 1, 6); c.save(); c.translate(0, 5); c.fillStyle = '#3F6B5E'; c.fill(p); c.restore(); clay(c, p, '#7DB8A2', { d: 7 }); const q = oval(0, -1, 28, 18.5); clay(c, q, '#F3E6CC', { d: 4 }); for (const s of [-1, 1]) { c.fillStyle = '#FFF4E2'; c.beginPath(); c.moveTo(s * 36, 0); c.lineTo(s * 30.6, -4.6); c.lineTo(s * 30.6, 4.6); c.fill(); } });
/* the large pad of the next building: planks and pegs, like a building site */
const BIGP = rrect(-80, -54, 160, 108, 20);
const bigS = () => spr('bigpad', [-96, -72, 100, 82], c => { soft(c, BIGP, '#3a1c26', .7, 8, 1, 8); c.save(); c.translate(0, 8); c.fillStyle = '#6E5246'; c.fill(BIGP); c.restore(); clay(c, BIGP, '#D8B98A', { d: 9 }); c.save(); c.clip(BIGP); for (let y = -54; y < 54; y += 18) stroke(c, line(-84, y, 84, y + 1), '#8A6242', 1.6, .55); for (let i = 0; i < 26; i++) { const x = -78 + (i * 61 % 156), y = -46 + (i * 18 % 100); stroke(c, line(x, y, x + 16, y + .6), '#8A6242', 1, .35); } c.restore(); stroke(c, rrect(-71, -45, 142, 90, 13), '#FFF0D2', 2.6, .85); for (const x of [-72, 72]) for (const y of [-46, 46]) { clay(c, oval(x, y, 5, 4.4), '#8B5E3C', { d: 2, g: 0 }); } });
const ringE = (c, x, y, r, a, col = '#FFF4E2', w = 2.2, k = .62) => { if (a <= .01 || r <= 0) return; c.strokeStyle = rgba(col, min(1, a)); c.lineWidth = w; c.beginPath(); c.ellipse(x, y, r, r * k, 0, 0, TAU); c.stroke(); };

/* ---------- clothes change with the times ----------
   0 fire and hut, 1 house, 2 hall and cloister (European middle ages), 3 infirmary (1800s), 4 hospital (1930s to 50s), 5 today, an ordinary Nordic city, 6 the years just after (stages 8-9: the same clothes, a little lighter), 7 later (stages 10-11: softer cuts, one thin line of colour).
   Up to 2 people wear robes and tunics (cut), from 3 on cut and sewn clothes (top, see fitBody in 20-people.js) */
const AGE = [0, 0, 1, 2, 2, 3, 4, 5, 6, 6, 7, 7], CL = {};
const WHO = {                                           // who they are; what they wear comes from the age below
  me: LOOKS[0],
  carer: [STAFF.helper1, STAFF.helper2, { ...STAFF.helper1, skin: 1, hair: '#241A1C', hs: 'bun' }, { ...STAFF.helper2, skin: 5, hair: '#8A5A34', beard: '#8A5A34', bs: 'short' }, { ...STAFF.helper1, skin: 5, hair: '#B98A4E', hs: 'bun' }, { ...STAFF.helper2, skin: 3, hair: '#4A2E22', hs: 'mop' }, { ...STAFF.helper1, skin: 4, hair: '#A55A2C', hs: 'long' }],
  gatherer: [{ ...STAFF.herbT, seeds: 0 }, { ...STAFF.herbT, seeds: 0, skin: 1, hair: '#2A1B1A', beard: 0, hatc: '#C99A52' }],
  porter: [STAFF.runner, { ...STAFF.runner, skin: 0, hair: '#1E1717', hs: 'short' }, { ...STAFF.runner, skin: 5, hair: '#B4582E' }, { ...STAFF.runner, skin: 3, hs: 'braids', fem: 1 }],
  keeper: { ...STAFF.helper2, skin: 4, hair: '#D9D2C8', hs: 'bald', beard: '#E9E4DC', old: 1, belt: '#D9A54E' },
  bonesetter: { ...STAFF.helper2, s: 1.1, w: 1.2, skin: 2, hs: 'bald', hair: '#2A1B1A', beard: '#2A1B1A' }, toothhealer: { ...STAFF.helper1, skin: 4, hair: '#5A3626', hs: 'bun' }, washer: { ...STAFF.waterT, jug: 0 }, midwife: { ...STAFF.helper1, skin: 3, w: 1.1, hs: 'wrap', wrap: '#B5523F', hair: '#4A2E22' },
  eyehealer: { ...STAFF.helper2, skin: 5, hair: '#CFC7BE', hs: 'bald', beard: '#CFC7BE', old: 1 }, surgeon: { ...STAFF.helper2, skin: 3, hair: '#3A2620' }, musician: { ...STAFF.helper1, skin: 2, hs: 'long', hair: '#2A1B1A' }, bearers: { ...STAFF.runner, basket: 0, skin: 4, hair: '#6E4A32', hs: 'short', s: 1.04 }, radiographer: { ...STAFF.helper1, skin: 1, hs: 'bun', hair: '#1E1717' }
};
{ /* those who are hired from stage 8 on. Where two or three do the same work, there are two different ones */
  const w = (n, o = {}) => ({ ...STAFF.helper1, basket: 0, ...o }), m = (n, o = {}) => ({ ...STAFF.helper2, ...o });
  Object.assign(WHO, { homehelper: [w(), m()], trainer: [m(), w()], teacher: w(), childnurse: [w(), m()], vaccinator: [m(), w()], labworker: w(), roundteam: [m(), w()], grower: m(), organdoctor: [w(), m()], limbmaker: [m(), w()], sleepguide: w(), microguide: [m(), w()], townteam: [w(), m()], memoryguide: m(), headcore: w(), headcentre: m(), headdistrict: w(), headcity: m() }); }
/* the staff from the 1800s on: skin and hair as in a Nordic town, about one in four brown or black */
const TEAM = {
  carer: [{ skin: 6, hair: '#D8B26A', hs: 'updo' }, { skin: 6, hair: '#9A7048', hs: 'side' }, { skin: 1, hair: '#241A1C', hs: 'updo' }, { skin: 5, hair: '#A8683A', hs: 'crop', beard: '#A8683A', bs: 'short' }, { skin: 6, hair: '#7A5236', hs: 'bob' }, { skin: 2, hair: '#2A1C1A', hs: 'side' }, { skin: 7, hair: '#B4582E', hs: 'updo' }],
  gatherer: [{ skin: 5, hair: '#A07848', beard: '#A07848', bs: 'short', hs: 'side' }, { skin: 6, hair: '#C9C0B4', beard: '#C9C0B4', bs: 'stache', hs: 'side' }],
  porter: [{ skin: 6, hair: '#C8A05A', hs: 'side' }, { skin: 0, hair: '#1E1717', hs: 'crop' }, { skin: 7, hair: '#B4582E', hs: 'mop' }, { skin: 5, hair: '#8A6040', hs: 'pony' }],
  keeper: { skin: 6, bs: 'stache' }, bonesetter: { skin: 1, bs: 'short' }, toothhealer: { skin: 6, hair: '#9A6A40', hs: 'updo' }, washer: { skin: 6, hair: '#C99A56', hs: 'updo' }, midwife: { skin: 5, hair: '#6E452E', hs: 'updo' },
  eyehealer: { skin: 7, bs: 'short', specs: '#6E5240' }, surgeon: { skin: 6, hair: '#8A6242', hs: 'side' }, musician: { skin: 2, hair: '#2E1E1A', hs: 'curly' }, bearers: { skin: 5, hair: '#7A5236', hs: 'crop' }, radiographer: { skin: 3, hair: '#2A1C1A', hs: 'bob' },
  homehelper: [{ skin: 6, hair: '#D9B06A', hs: 'pony', w: 1.06 }, { skin: 5, hair: '#5E4030', hs: 'side', beard: '#5E4030', bs: 'short' }], trainer: [{ skin: 1, hair: '#1E1717', hs: 'crop', s: 1.07 }, { skin: 7, hair: '#C2622E', hs: 'pony' }], teacher: { skin: 5, hair: '#8E8A86', hs: 'bob', specs: '#7A4A3A', w: 1.04 },
  childnurse: [{ skin: 2, hair: '#2A1C1A', hs: 'curly' }, { skin: 6, hair: '#C8A05A', hs: 'mop' }], vaccinator: [{ skin: 6, hair: '#7A5236', hs: 'crop' }, { skin: 5, hair: '#B98A4E', hs: 'bun' }], labworker: { skin: 4, hair: '#1E1717', hs: 'bob', specs: '#3E4A52' }, roundteam: [{ skin: 6, hair: '#9A7048', hs: 'side', beard: '#9A7048', bs: 'short', w: 1.12 }, { skin: 0, hair: '#1E1717', hs: 'bun' }],
  grower: { skin: 5, hair: '#C9C0B4', hs: 'side', beard: '#C9C0B4', bs: 'short', old: 1 }, organdoctor: [{ skin: 6, hair: '#5A3E2C', hs: 'updo' }, { skin: 3, hair: '#241A1C', hs: 'crop' }], limbmaker: [{ skin: 7, hair: '#B4582E', hs: 'mop', beard: '#B4582E', bs: 'short', w: 1.1 }, { skin: 1, hair: '#241A1C', hs: 'curly' }], sleepguide: { skin: 6, hair: '#E4DED6', hs: 'long' },
  microguide: [{ skin: 4, hair: '#2A1C1A', hs: 'side' }, { skin: 6, hair: '#D8B26A', hs: 'bob' }], townteam: [{ skin: 6, hair: '#9A5A34', hs: 'pony' }, { skin: 0, hair: '#1E1717', hs: 'crop' }], memoryguide: { skin: 5, hair: '#8A6040', hs: 'side', specs: '#5A4032' },
  headcore: { skin: 6, hair: '#C9A266', hs: 'bun', specs: '#3E4A52' }, headcentre: { skin: 2, hair: '#4A3E3A', hs: 'crop', beard: '#8A8480', bs: 'short' }, headdistrict: { skin: 1, hair: '#241A1C', hs: 'curly' }, headcity: { skin: 7, hair: '#8A5A34', hs: 'side' }
};
const WEARS = [null,
  { cut: 'robe', cloth: '#F2E7CE', trim: '#2F86A3', belt: '#2F86A3' },
  { cut: 'robe', cloth: '#7F9476', trim: '#EAD9B4', belt: '#5A3B28', apron: '#F4EAD6' }];
/* 3 to 5: what a woman and what a man wears at work */
const DUTY = { 3: { fem: { top: 'dress', cloth: '#5E7C9C', skirt: '#5E7C9C', long: 1, collar: '#FFFDF6', apron: '#FFFDF6', cap: '#FFFDF6', shoe: '#3E2E2A' }, man: { top: 'vest', cloth: '#5E6A78', under: '#F4EEE0', sleeve: '#F4EEE0', bare: 1, tuck: 1, pants: '#4A4650', apron: '#FFFDF6', shoe: '#3E2E2A' } },
  4: { fem: { top: 'dress', cloth: '#F7F8F3', skirt: '#F7F8F3', bare: 1, button: 1, belt: '#5FA8A0', collar: '#FFFFFF', cap: '#FFFFFF', capline: '#5FA8A0', sock: '#E9DCCB', shoe: '#F1EEE4' }, man: { top: 'coat', cloth: '#FBFBF6', under: '#A9C4D4', tie: '#3F6B7E', tuck: 1, pants: '#5A6472', bot: 11, shoe: '#4A342A' } },
  5: { fem: { top: 'scrub', cloth: '#3FA097', pants: '#37908A', trim: '#BFE6DF', bare: 1, bot: 3, badge: '#4E86A8', shoe: '#F4F4EE', sole: '#B9C7C4' }, man: { top: 'scrub', cloth: '#3FA097', pants: '#37908A', trim: '#BFE6DF', bare: 1, bot: 3, badge: '#4E86A8', shoe: '#E9EDEC', sole: '#9FB2B0' } } };
const COAT4 = DUTY[4].man, SCRUB = (cloth, pants, o = {}) => ({ cloth, pants, trim: lit(cloth, .6), ...o });
const SPEC = {
  surgeon: { 3: { top: 'shirt', cloth: '#F4EEE0', apron: '#DCE8DC', brace: '#5A4A42', pants: '#4E4A46' }, 4: { top: 'scrub', cloth: '#8CC0A0', trim: '#DDEFE2', tie: 0, bot: 7, bare: 1, tuck: 0, pants: '#74A888', hat: 'surgeon', hatc: '#8CC0A0', shoe: '#F1EEE4' }, 5: SCRUB('#4F92BC', '#4585AE', { hat: 'surgeon', hatc: '#4F92BC' }) },
  bonesetter: { 4: { top: 'shirt', cloth: '#FBFBF6', tie: 0, bare: 1, tuck: 0, bot: 6, openneck: 1 }, 5: SCRUB('#3E7E9A', '#36708A') },
  toothhealer: { 4: { ...COAT4, under: '#E9C9BC', tie: 0, skirt: '#6E7F8E', pants: 0, belt: 0, cap: 0, sock: 0, bare: 0, shoe: '#4A342A' }, 5: { ...COAT4, top: 'coat', bot: 10, under: '#6FB8B0', tie: 0, tuck: 0, bare: 0, collar: 0, pants: '#3E5A6A', shoe: '#F4F4EE' } },
  eyehealer: { 3: { top: 'jacket', cloth: '#4A5464', sleeve: 0, bare: 0, under: '#F7F2E6', tie: '#7A3E48', apron: 0, bot: 6 }, 5: { ...COAT4, under: '#8FB4CE', tie: '#4A5E86', tuck: 0, bare: 0, pants: '#4A5464', shoe: '#5A4032', sole: 0 } },
  midwife: { 3: { cloth: '#8A5A64', skirt: '#8A5A64' }, 4: { cloth: '#DCE9EE', skirt: '#DCE9EE', belt: '#B5707A', capline: '#B5707A' }, 5: SCRUB('#A8527A', '#96486C') },
  washer: { 3: { top: 'blouse', cloth: '#E6DCC8', skirt: '#6E7F8E', bare: 1, tuck: 1, cap: 0, hat: 'bonnet', hatc: '#F4EEE0' }, 4: { cloth: '#9CC3D6', skirt: '#9CC3D6', apron: '#FFFDF6', belt: 0, cap: 0, sock: 0, shoe: '#5A4032' }, 5: { top: 'polo', cloth: '#5B93B8', pants: '#3E4E5E', trim: 0, badge: 0 } },
  musician: { 3: { top: 'blouse', cloth: '#EADBC0', skirt: '#7A4E5E', tuck: 1, apron: 0, cap: 0, shawl: '#B07A4A' }, 4: { top: 'cardigan', cloth: '#C9883E', under: '#F4EEE0', skirt: '#5A6E7E', tuck: 1, belt: 0, cap: 0, bare: 0, button: 0, sock: 0, shoe: '#5A4032' }, 5: { top: 'knit', cloth: '#C9883E', yoke: '#FFF4E2', bare: 0, pants: '#44587A', denim: 1, badge: 0, shoe: '#7A4A32' } },
  radiographer: { 5: SCRUB('#5470A8', '#4A6498') },
  keeper: { 2: { cloth: '#8A6A4A', apron: 0 }, 3: { cloth: '#6E4A3E', under: '#F4EEE0', chain: 1, bare: 0, apron: 0, hat: 'bowler', hatc: '#3E383C' }, 4: { top: 'cardigan', cloth: '#7E5F4A', under: '#F4EEE0', tie: '#4F6E6A', bot: 2, specs: '#5A4032' }, 5: { top: 'cardigan', cloth: '#5A6E86', under: '#E9EEF0', bare: 0, tuck: 0, pants: '#6E6254', bot: 2, badge: 0, specs: '#3E4A52', shoe: '#5A4032', sole: 0 } },
  porter: { 2: { cut: 'tunic', cloth: '#B98652', pants: '#6E5240', apron: 0 }, 3: { cloth: '#8A6A4A', pants: '#4A3E3E', apron: 0, hat: 'flat', hatc: '#6E5F52' }, 4: { top: 'shirt', cloth: '#B9C9CC', tie: 0, bare: 1, brace: '#6E4A36', pants: '#54606A', skirt: 0, belt: 0, cap: 0, tuck: 1, button: 0, sock: 0, shoe: '#4A342A', openneck: 1, bot: 1 }, 5: { top: 'polo', cloth: '#E8A24E', pants: '#3E4C5A', badge: 0, trim: 0, bot: 1.6, shoe: '#4A4A50', sole: '#D9DEDC' } },
  gatherer: { 2: { cloth: '#8FA94E' }, 3: { top: 'vest', cloth: '#6E8A4A', under: '#EFE4CB', sleeve: '#EFE4CB', apron: 0, pants: '#5E4A3E', hat: 'straw', hatc: '#D9B466' }, 4: { top: 'shirt', cloth: '#C9D2A0', tie: 0, bare: 1, brace: 0, bib: 1, tuck: 0, pants: '#5E7A4E', bot: 1, shoe: '#5E4432', hat: 'straw', hatc: '#D9B466' }, 5: { top: 'tee', cloth: '#8FC05E', bib: 1, pants: '#4E6A4A', badge: 0, bot: 1, shoe: '#4E6A4A', sole: 0, hat: 0 } },
  bearers: { 4: { top: 'jacket', cloth: '#4E6078', under: '#F4EEE0', tie: '#2E3A48', bot: 4, pants: '#3E4A5A', shoe: '#3A2E2A' }, 5: { top: 'rain', cloth: '#E8743E', pants: '#2E4A5E', bare: 0, badge: 0, trim: 0, bot: 3, shoe: '#3A3E46', sole: 0 } }
};
/* from stage 8 on: a tunic and trousers, one colour for each wing. Everybody in a wing can be told by it */
const WINGC = { core: ['#3FA59A', '#37908A', '#D9F2EC'], centre: ['#8DB083', '#6F9268', '#F0F6E4'], district: ['#6BA8D6', '#4E86B4', '#E9F5FC'], city: ['#A491CE', '#7E6CAA', '#F3EDFC'], mega: ['#FBF5E8', '#DDD0B4', '#E3B44E'] };
for (const a of [6, 7]) {
  const L = a > 6 ? { hem: '#F2C879' } : {}, of = (w, o = {}) => ({ top: 'tunic', cloth: a > 6 ? lit(WINGC[w][0], .1) : WINGC[w][0], pants: WINGC[w][1], trim: WINGC[w][2], bare: 1, bot: 5, badge: a > 6 ? 0 : '#4E86A8', shoe: '#F7F6F0', sole: a > 6 ? WINGC[w][0] : '#B9C7C4', tie: 0, tuck: 0, ...L, ...o }), put_ = (k, o) => { (SPEC[k] = SPEC[k] || {})[a] = o; };
  DUTY[a] = { fem: of('core'), man: of('core') }; const jacket = (w, col) => ({ top: 'jacket', cloth: col, under: WINGC[w][2] === '#E3B44E' ? '#FFF9EC' : lit(WINGC[w][0], .55), collar: 0, bare: 0, bot: 4, pants: '#4A5866', badge: 0, hem: WINGC[w][0], shoe: '#6E5240', sole: '#E9E2D2' });
  put_('surgeon', of('core', { cloth: '#3B8FA6', pants: '#337E94', hat: 'surgeon', hatc: '#3B8FA6' })); put_('bonesetter', of('core', { cloth: '#4C9A7E', pants: '#3F856C' })); put_('toothhealer', of('core', { cloth: '#FBFCF8', trim: '#5FBFB2' })); put_('eyehealer', of('core', { cloth: '#FBFCF8', trim: '#8A90CC', specs: '#3E4A52' })); put_('midwife', of('core', { cloth: '#D9869C', pants: '#B5687E', trim: '#FBE6EA' })); put_('radiographer', of('core', { cloth: '#4F8FB4', pants: '#437C9E' }));
  put_('washer', of('core', { top: 'polo', trim: 0, badge: 0 })); put_('musician', { top: 'knit', cloth: '#D29A4E', yoke: '#FFF4E2', bare: 0, pants: '#56708C', denim: 1, badge: 0, bot: 3, shoe: '#8A5A3A', ...L }); put_('keeper', { ...jacket('core', '#6E7F92'), under: '#F4F2EA', specs: '#3E4A52' });
  put_('porter', { top: 'polo', cloth: '#F0AE5A', pants: '#4E6272', bare: 1, badge: 0, trim: 0, bot: 2, shoe: '#F4F4EE', sole: '#F0AE5A', ...L }); put_('gatherer', { top: 'tee', cloth: '#A9CE76', bare: 1, bib: 1, pants: '#5E8056', badge: 0, bot: 1, shoe: '#5A6E4A', sole: 0, hat: 0 }); put_('bearers', { top: 'rain', cloth: '#F08548', pants: '#3A5A70', bare: 0, badge: 0, bot: 4, hem: '#FFF4D6', shoe: '#4A5058', sole: 0 });
  const wings = { homehelper: 'centre', trainer: 'centre', teacher: 'centre', childnurse: 'district', vaccinator: 'district', labworker: 'district', roundteam: 'district', grower: 'city', organdoctor: 'city', limbmaker: 'city', sleepguide: 'city', microguide: 'mega', townteam: 'mega', memoryguide: 'mega' }; for (const k in wings) put_(k, of(wings[k]));
  put_('trainer', of('centre', { top: 'polo', trim: 0, badge: 0, bot: 2.4, pants: '#4E5E66' })); put_('teacher', of('centre', { top: 'cardigan', cloth: '#7FA276', under: '#FBF6EA', bare: 0, bot: 4, badge: 0 })); put_('labworker', of('district', { top: 'coat', cloth: '#FFFFFF', under: WINGC.district[0], collar: 0, bare: 0, bot: 10 })); put_('roundteam', of('district', { top: 'rain', cloth: '#4E93C9', bare: 0, bot: 4, badge: 0, hem: '#FFF4D6', shoe: '#5A5E66', sole: 0 }));
  put_('grower', of('city', { top: 'shirt', cloth: '#BBAEDC', bib: 1, pants: '#6E8A62', bot: 1, badge: 0, openneck: 1, shoe: '#6E5A48', sole: 0, hem: 0 })); put_('organdoctor', of('city', { hat: 'surgeon', hatc: lit(WINGC.city[0], .2) })); put_('limbmaker', of('city', { apron: '#B98A5E', top: 'tee', bot: 1, badge: 0, hem: 0 })); put_('sleepguide', of('city', { top: 'knit', cloth: '#B7A6DC', bare: 0, bot: 5, badge: 0 })); put_('memoryguide', of('mega', { top: 'cardigan', cloth: '#E2C58E', under: '#FFFCF4', bare: 0, bot: 5, badge: 0, pants: '#8A7A5E' }));
  put_('headcore', jacket('core', '#3E6E76')); put_('headcentre', jacket('centre', '#5E7A5C')); put_('headdistrict', jacket('district', '#44688E')); put_('headcity', jacket('city', '#6A5A94'));
}
/* you. Always with coral: first the scarf, then a neckerchief, a pullover, a shirt */
const ME3 = { hs: 'side', bs: 'short', scarf: 2, cut: 'tunic', belt: 0 };
const MEW = [{}, { cloth: '#F6F0DF', trim: '#2F86A3', belt: '#2F86A3' }, { cloth: '#EFE4CB', trim: '#6B4A34', belt: '#6B4A34' },
  { ...ME3, top: 'vest', cloth: '#34586A', under: '#FBF6EA', sleeve: '#FBF6EA', cravat: P.coral, chain: 1, tuck: 1, pants: '#4A4048', shoe: '#3E2E2A' },
  { ...ME3, top: 'coat', cloth: '#FFFFFF', under: P.coral, collar: '#FFFDF6', tie: '#34586A', tuck: 1, pants: '#4A5A6A', bot: 11, scope: 1, shoe: '#4A342A' },
  { ...ME3, hs: 'crop', top: 'coat', cloth: '#FFFFFF', under: P.coral, pants: '#35546E', bot: 11, scope: 1, badge: '#4E86A8', shoe: '#F4F4EE', sole: '#FF8F70' },
  { ...ME3, hs: 'crop', top: 'coat', cloth: '#FFFFFF', under: P.coral, collar: 0, pants: '#44687E', bot: 7, scope: 1, badge: '#4E86A8', hem: P.coral, shoe: '#F7F6F0', sole: '#FF8F70' },
  { ...ME3, hs: 'crop', top: 'tunic', cloth: '#FFFDF6', trim: P.coral, pants: '#E8795C', bot: 6, hem: P.coral, shoe: '#F7F6F0', sole: '#FF8F70' }];
const packs = () => S.c && S.c.hands === 1 ? 1 : 0;
function wear(who, i = 0) {
  const a = AGE[V.era ?? S.stage], pk = who === 'porter' || who === 'me' || who === 'gatherer' ? packs() : 0, k = who + i + a + pk; if (CL[k]) return CL[k]; let b = WHO[who]; if (Array.isArray(b)) b = b[i % b.length]; const add = who !== 'me' && (SPEC[who] || {})[a] || {};
  const o = who === 'me' ? { ...b, ...MEW[a] } : a < 3 ? { ...b, ...WEARS[a], ...add } : { ...b, cut: 'tunic', belt: 0, wrap: 0, hat: 0, ...[TEAM[who]].flat()[i % [TEAM[who]].flat().length], ...DUTY[a][b.fem && who !== 'porter' ? 'fem' : 'man'], ...add }; o.v = 'w' + k; o.basket = pk || who === 'gatherer' && a < 3 ? 1 : 0;
  if (a === 2 && who === 'carer' && b.fem) { o.hs = 'updo'; o.hat = 'coif'; o.hatc = '#F7F0E0'; } if (a === 2 && o.hs === 'wrap') { o.hs = 'updo'; o.hat = 'coif'; o.hatc = '#E9D9B8'; } if (a > 4 && o.hs === 'updo') o.hs = i === 2 || who === 'midwife' ? 'bun' : 'pony'; o.duty = who; return CL[k] = o;
}
/* the middle ages: hose under the tunic, a hood, a linen cap. The others keep their robes and tunics */
const MED = { 2: { pants: '#6E5A48' }, 5: { pants: '#4E4A56', hat: 'hood', hatc: '#8A4A3E', bs: 'short' }, 10: { pants: '#7A4A3E' }, 12: { hs: 'updo', hat: 'coif', hatc: '#F4EEE0', skin: 5, cloth: '#8A6E7E', trim: '#EAD9B4' } };
/* who comes, from the 1800s on: as one meets them in a Nordic town. 2, 6 and 9 are brown or black, dressed like everybody else */
const FOLK = [0, { skin: 6, hair: '#E4DED6', hs: 'updo' }, { skin: 0, hair: '#1E1717', hs: 'crop', bs: 'short' }, { skin: 7, hair: '#C2622E', hs: 'mop' }, { skin: 6, hair: '#DDB868', hs: 'long' }, { skin: 5, hair: '#9A6A42', beard: '#9A6A42', bs: 'short' }, { skin: 1, hair: '#241A1C', hs: 'curly' }, { skin: 6, bs: 'stache', stick: 1 }, { skin: 5, hair: '#8A5E3C', hs: 'bob' }, { skin: 2, hair: '#2A1C1A', hs: 'braids' }, { skin: 5, hair: '#4E3626', hs: 'side', beard: 0 }, { skin: 7, hair: '#B4582E', hs: 'updo' }, { skin: 5, hair: '#BDB6AE', hs: 'bob' }, { skin: 6, hair: '#D9AE62', hs: 'pigtails', ribbon: '#C7705A' },
  /* 14-21 have their skin and hair in LOOKS */ {}, {}, {}, {}, {}, {}, {}, {}];
const shoe3 = { shoe: '#4A3428', tuck: 1 }, shoe4 = { shoe: '#5A3E2E', tuck: 1 }, J1 = '#4F6E96', J2 = '#34465E', J3 = '#7E97B4', snk = (shoe, sole = '#FFFDF6') => ({ shoe, sole });
/* no hats that would look silly in a bed: caps and bowlers are for those who work here */
const DRESS = { 3: [0,
    { top: 'dress', cloth: '#5E5668', skirt: '#5E5668', long: 1, collar: '#EFE6D6', shawl: '#A9B0B4', hat: 'bonnet', hatc: '#F4EEE0', fillet: '#8A8296', ...shoe3 },
    { top: 'vest', cloth: '#7A5A3A', under: '#F1E8D6', sleeve: '#F1E8D6', chain: 1, pants: '#4E4A52', ...shoe3 },
    { top: 'shirt', cloth: '#E6DCC6', brace: '#6E4A36', pants: '#6A5A4C', ...shoe3 },
    { top: 'blouse', cloth: '#F1E6D4', skirt: '#4F7F86', long: 1, belt: '#3E3A40', hs: 'updo', ...shoe3 },
    { top: 'vest', cloth: '#5A6A4E', under: '#D9CDB6', sleeve: '#D9CDB6', bare: 1, pants: '#5E4E44', ...shoe3 },
    { top: 'dress', cloth: '#A0693E', skirt: '#A0693E', long: 1, collar: '#F4EAD6', button: 1, hs: 'updo', ...shoe3 },
    { top: 'jacket', cloth: '#4E4A5A', under: '#F4EEE0', cravat: '#7A6A8A', bs: 'chops', bot: 7, pants: '#6E6862', ...shoe3 },
    { top: 'blouse', cloth: '#C9D6D8', skirt: '#7A4A56', long: 1, shawl: '#B98A5A', hs: 'updo', ...shoe3 },
    { top: 'dress', cloth: '#6E8A7A', skirt: '#6E8A7A', long: 0, collar: '#F4EEE0', apron: '#F7F0E0', sock: '#4A4448', ...shoe3 },
    { top: 'jacket', cloth: '#7A6248', under: '#E9E0CC', pants: '#4A4A54', beard: '#4E3626', bs: 'stache', ...shoe3 },
    { top: 'blouse', cloth: '#E4D2B0', skirt: '#5E7048', long: 1, shawl: '#A8604A', ...shoe3 },
    { top: 'dress', cloth: '#7A3E48', skirt: '#7A3E48', long: 1, shawl: '#5A5662', hs: 'updo', ...shoe3 },
    { top: 'dress', cloth: '#C98A72', skirt: '#C98A72', collar: '#F7F0E0', belt: '#7A4A4E', sock: '#F1E8D8', ...shoe3 }],
  4: [0,
    { top: 'cardigan', cloth: '#8296A8', under: '#F1E6DA', skirt: '#6A6474', specs: '#8A6A4A', sock: '#D9BFA6', ...shoe4 },
    { top: 'shirt', cloth: '#EFF0EA', tie: '#B5523F', brace: '#4A3A36', pants: '#5E5A56', ...shoe4 },
    { top: 'shirt', cloth: '#A9C4D4', brace: '#6E4A36', bare: 1, openneck: 1, pants: '#6E6048', shorts: 1, sock: 0, ...shoe4 },
    { top: 'dress', cloth: '#C7584E', skirt: '#C7584E', dots: '#FFF4E2', collar: '#FFF4E2', belt: '#7A3230', bare: 1, hs: 'waves', ...shoe4 },
    { top: 'vest', cloth: '#6E7E5A', under: '#EDE6D2', sleeve: '#EDE6D2', pants: '#5A4E46', tie: '#7A4A32', ...shoe4 },
    { top: 'dress', cloth: '#2F8088', skirt: '#2F8088', collar: '#F7F0E0', button: 1, belt: '#1F5A62', bare: 1, ...shoe4 },
    { top: 'jacket', cloth: '#8A7458', under: '#F4EEE0', tie: '#5A6E4A', bot: 5, pants: '#6A6460', specs: '#5A4032', ...shoe4 },
    { top: 'coat', cloth: '#C79A62', under: '#F4EEE0', collar: '#F4EEE0', skirt: '#6E4A56', bot: 6.4, hs: 'waves', ...shoe4 },
    { top: 'blouse', cloth: '#F7F0E0', bib: 1, pants: '#B5523F', skirt: '#B5523F', sock: '#F7F2E6', ribbon: '#F2C14E', ...shoe4 },
    { top: 'jacket', cloth: '#5A6A7E', under: '#F1EEE4', tie: '#C98A3E', bot: 5, pants: '#4A5464', ...shoe4 },
    { top: 'cardigan', cloth: '#5E8A5A', under: '#F4E9D2', skirt: '#8A6242', hs: 'waves', ...shoe4 },
    { top: 'coat', cloth: '#7E5A78', under: '#E9DCCB', skirt: '#4E4652', bot: 7, hs: 'waves', sock: '#D9BFA6', ...shoe4 },
    { top: 'dress', cloth: '#E9A6A0', skirt: '#E9A6A0', collar: '#FFFDF6', bare: 1, sock: '#FFFDF6', ribbon: '#FFFDF6', ...shoe4 }],
  5: [0,
    { top: 'cardigan', cloth: '#8F7FB4', under: '#F6F1E6', bot: 3, pants: '#5E6472', specs: '#7A4A6A', hs: 'bob', ...snk('#8A8F9A') },
    { top: 'hoodie', cloth: '#E3AE3E', pants: J2, denim: 1, bot: 2, ...snk('#F4F4EE', '#B9C4CC') },
    { top: 'tee', cloth: '#F4F1E6', stripe: '#3E7FA8', neck: '#3E7FA8', bare: 1, pants: J1, denim: 1, ...snk('#D9503E') },
    { top: 'knit', cloth: '#3E6E8E', yoke: '#FFF4E2', bot: 2.4, pants: J3, denim: 1, ...snk('#F4F4EE', '#C9B8A4') },
    { top: 'shirt', cloth: '#B5483E', check: '#4A2A32', openneck: 1, bot: 3, pants: J1, denim: 1, shoe: '#8A5A34', sole: '#E9DCC0' },
    { top: 'hoodie', cloth: '#3FA58C', pants: '#3A3E4C', denim: 1, bot: 2, ...snk('#F4F4EE', '#3FA58C') },
    { top: 'cardigan', cloth: '#6E7F5E', under: '#DCE4EA', tuck: 0, bot: 3, pants: '#A08C6C', specs: '#3E4A52', shoe: '#6E4A32' },
    { top: 'puffer', cloth: '#5B7FC0', pants: '#3A3E4C', denim: 1, bot: 2.4, shoe: '#5A4032', sole: '#D9C7A6' },
    { top: 'tee', cloth: '#F2C14E', bare: 1, pants: J3, denim: 1, bot: 1.6, ribbon: '#3FA0B4', ...snk('#8C6FC0') },
    { top: 'jacket', cloth: '#4A5A52', under: '#F4F2EA', collar: 0, bot: 1.6, pants: J2, denim: 1, ...snk('#F4F4EE', '#A9B4B8') },
    { top: 'knit', cloth: '#7DB07A', bot: 4, pants: '#3E4658', denim: 1, hs: 'bun', shoe: '#7A4A32', sole: '#D9C7A6' },
    { top: 'rain', cloth: '#C4567A', bot: 5, pants: J1, denim: 1, hs: 'side', ...snk('#6E7480') },
    { top: 'tee', cloth: '#F7D9D2', stripe: '#6FB8C4', bib: 1, bare: 1, pants: J1, denim: 1, ...snk('#E8B93E') }] };
/* the years after today: the same people, the same kind of clothes. No costumes */
{ const w = '#F7F6F0', L6 = '#8FB0CC', L7 = '#9DB6C6'; Object.assign(DRESS, { 6: [0,
    { top: 'cardigan', cloth: '#B39BCF', under: '#FFF9EE', bot: 4, pants: '#7E8896', specs: '#7A4A6A', hs: 'bob', ...snk(w, '#B39BCF') },
    { top: 'jacket', cloth: '#E9B95A', under: '#FBF7EC', collar: 0, bot: 2, pants: '#4E6480', denim: 1, ...snk(w, '#E9B95A') },
    { top: 'tee', cloth: '#8FD0C4', stripe: '#FFF9EE', bare: 1, pants: '#5E7FA6', denim: 1, ...snk('#F08A5A') },
    { top: 'knit', cloth: '#EFE6D2', yoke: '#5E93A8', bot: 3, pants: L6, denim: 1, ...snk(w, '#C9B8A4') },
    { top: 'shirt', cloth: '#7FA3B8', check: '#E9F0F0', openneck: 1, bot: 3, pants: '#8A7A62', shoe: '#8A5A34', sole: '#F2E6CE' },
    { top: 'dress', cloth: '#E98A5E', skirt: '#E98A5E', collar: 0, bare: 1, sock: '#5A3A30', ...snk(w, '#E98A5E') },
    { top: 'cardigan', cloth: '#8FA57E', under: '#E9EEF0', bot: 3, pants: '#B9A684', specs: '#3E4A52', shoe: '#8A6242', sole: '#EFE4CC' },
    { top: 'rain', cloth: '#7FA9D9', bot: 5, pants: '#5E6E84', denim: 1, ...snk(w, '#7FA9D9') },
    { top: 'tee', cloth: '#F6D06A', bare: 1, pants: L6, denim: 1, bot: 1.6, ribbon: '#4FB0BE', ...snk('#9A84CC') },
    { top: 'polo', cloth: '#5E8A7A', bare: 1, bot: 2, pants: '#C9BC9E', ...snk(w, '#A9B4B8') },
    { top: 'knit', cloth: '#A3C98E', bot: 4, pants: '#56657E', denim: 1, hs: 'bun', shoe: '#A06A44', sole: '#EFE4CC' },
    { top: 'puffer', cloth: '#D97A98', bot: 3, pants: '#6E84A4', denim: 1, hs: 'side', ...snk(w, '#D97A98') },
    { top: 'dress', cloth: '#F4B6A4', skirt: '#F4B6A4', dots: '#FFFDF6', collar: '#FFFDF6', bare: 1, sock: '#FFFDF6', ribbon: '#6FB8C4', ...snk('#F2C14E') },
    { top: 'vest', cloth: '#6E8CA6', under: '#F9F4E8', sleeve: '#F9F4E8', pants: '#8E8A80', specs: '#5A4032', shoe: '#7A5A42', sole: '#E9DCC0' },
    { top: 'cardigan', cloth: '#C77A4E', under: '#F9E6B8', bot: 4, pants: '#5A5E72', ...snk('#8A6A8A', w) },
    { top: 'shirt', cloth: '#F4EEE0', brace: '#7A4A32', bot: 1, pants: '#6E7F6A', shoe: '#7A5A42', sole: '#E9DCC0' },
    { top: 'hoodie', cloth: '#6FB4D0', pants: '#5E6E84', denim: 1, bot: 2, ...snk('#F2C14E') },
    { top: 'tee', cloth: '#FFF4DC', stripe: '#F08A7A', bib: 1, bare: 1, pants: '#6E9AB8', denim: 1, ...snk('#F08A7A') },
    { top: 'tee', cloth: '#D9705E', bare: 1, pants: '#5E7490', denim: 1, bot: 2, ...snk(w, '#D9705E') },
    { top: 'tee', cloth: '#5E9A80', bare: 0, pants: '#5A6272', denim: 1, bot: 2, ...snk(w, '#5E9A80') },
    { top: 'hoodie', cloth: '#9AA0DC', pants: '#5E6E84', denim: 1, bot: 2, ...snk('#F4C85E') }],
  7: [0,
    { top: 'tunic', cloth: '#C6B2E2', trim: '#FFF9EE', bot: 5, hem: '#8A6FB8', pants: '#8E96A6', specs: '#7A4A6A', hs: 'bob', ...snk(w, '#C6B2E2') },
    { top: 'hoodie', cloth: '#F1C870', hem: '#FFFDF6', bot: 3, pants: '#5E7690', ...snk(w, '#F1C870') },
    { top: 'tee', cloth: '#7FCDBE', hem: '#FFF4DC', bare: 1, bot: 2, pants: '#7898BC', ...snk('#F59A6A') },
    { top: 'tunic', cloth: '#F6EFDF', trim: '#6FA3B6', bot: 6, hem: '#6FA3B6', pants: L7, ...snk(w, '#6FA3B6') },
    { top: 'knit', cloth: '#8FB2C6', bot: 3, hem: '#FFF4DC', pants: '#A39478', shoe: '#9A6A44', sole: '#F2E6CE' },
    { top: 'dress', cloth: '#F09A70', skirt: '#F09A70', collar: 0, bare: 1, hem: 0, sock: '#6A463A', ...snk(w, '#F09A70') },
    { top: 'cardigan', cloth: '#A3BA90', under: '#F6F2E6', hem: '#F6F2E6', bot: 5, pants: '#C6B596', specs: '#3E4A52', shoe: '#9A7250', sole: '#F2E6CE' },
    { top: 'jacket', cloth: '#92B8E2', under: '#FFFDF6', collar: 0, hem: '#FFFDF6', bot: 5, pants: '#74849C', ...snk(w, '#92B8E2') },
    { top: 'tunic', cloth: '#F8D982', trim: '#5FBCC8', hem: '#5FBCC8', bare: 1, bot: 4, pants: L7, ribbon: '#5FBCC8', ...snk('#AE98DA') },
    { top: 'polo', cloth: '#74A694', hem: '#F6F2E6', bare: 1, bot: 3, pants: '#D6CAAE', ...snk(w, '#74A694') },
    { top: 'knit', cloth: '#B6D8A2', bot: 5, hem: '#6E9A62', pants: '#6E7E98', hs: 'bun', shoe: '#B07A52', sole: '#F2E6CE' },
    { top: 'rain', cloth: '#E48FAA', bot: 5, hem: '#FFF4DC', pants: '#8296B2', hs: 'side', ...snk(w, '#E48FAA') },
    { top: 'dress', cloth: '#F9C6B4', skirt: '#F9C6B4', collar: '#FFFDF6', bare: 1, sock: '#FFFDF6', ribbon: '#7CC6D0', ...snk('#F4CE66') },
    { top: 'cardigan', cloth: '#86A6BE', under: '#FBF6EA', hem: '#FBF6EA', bot: 4, pants: '#A09C90', specs: '#5A4032', shoe: '#8E6C50', sole: '#F2E6CE' },
    { top: 'tunic', cloth: '#D98E60', trim: '#FBE9BE', hem: '#FBE9BE', bot: 7, pants: '#6E7288', ...snk('#9A7A9A', w) },
    { top: 'shirt', cloth: '#F9F4E6', hem: '#8FA57E', bot: 3, openneck: 1, pants: '#82937C', shoe: '#8E6C50', sole: '#F2E6CE' },
    { top: 'hoodie', cloth: '#86C4DC', hem: '#FFF4DC', pants: '#74849C', bot: 3, ...snk('#F4CE66') },
    { top: 'tee', cloth: '#FFF6E0', stripe: '#F49C8C', bib: 1, bare: 1, pants: '#86AEC8', ...snk('#F49C8C') },
    { top: 'tee', cloth: '#E2826E', hem: '#FFF4DC', bare: 1, pants: '#748CA8', bot: 3, ...snk(w, '#E2826E') },
    { top: 'polo', cloth: '#74AE94', hem: '#FFF4DC', bare: 0, pants: '#6E7888', bot: 3, ...snk(w, '#74AE94') },
    { top: 'hoodie', cloth: '#ACB2E6', hem: '#FFF4DC', pants: '#74849C', bot: 3, ...snk('#F6D274') }] }); }
/* a student at the school: their own sweater, working trousers. pin 1: done, with the gold badge */
const SWEATER = ['#E3AE5A', '#D97A6A', '#8FB07E', '#8A9CD0', '#F0E6D0', '#C98AB0', '#6FA9B4'];
function student(n, done = 0) { const a = max(6, AGE[V.era ?? S.stage]), k = 's' + n + a + (done ? 1 : 0); if (CL[k]) return CL[k]; const b = patient(n); return CL[k] = { ...b, hk: b.v, skirt: 0, dots: 0, stripe: 0, check: 0, brace: 0, bib: 0, sock: 0, under: 0, collar: 0, top: 'knit', cloth: SWEATER[n % 7], yoke: 0, bare: 0, bot: 3, pants: WINGC.centre[1], denim: 0, hem: 0, ...snk('#F7F6F0', '#B9C7C4'), v: 's' + n + a, pin: done ? 1 : 0 }; }
/* how somebody in the rules looks just now. w: one of S.people */
const lookOf = w => S.stage > 7 && w.k === 'school' ? student(w.look, w.badge) : patient(w.look, w.well);
function patient(n, well = 0) {
  const a = AGE[V.era ?? S.stage]; if (a > 2 && !n) n = LOOKN; /* number 0 is you: in the crowd of the last scene somebody else stands there */ well = well && LOOKS[n] && (LOOKS[n].leg || LOOKS[n].arm) ? 1 : 0; const k = 'p' + n + a + (well ? 'w' : ''); if (CL[k]) return CL[k]; if (well) { const o = patient(n), q = CL[k] = { ...o, hk: o.v, v: k }; if (q.leg) q.leg = 2; if (q.arm) q.arm = 2; return q; } const b = LOOKS[n]; if (a < 3) return CL[k] = a === 2 && MED[n] ? { ...b, ...MED[n], v: k } : b;
  return CL[k] = { ...b, cut: 'tunic', belt: 0, shawl: 0, wrap: 0, stick: n > LOOKN ? b.stick : 0, ...FOLK[n], ...(DRESS[a][n] || DRESS[6][n]), v: k };
}

/* what somebody needs, as a small picture */
function needIcon(c, n) {
  const I = P.ink, L = (col, w, f) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); f(); c.stroke(); }; c.lineCap = c.lineJoin = 'round';
  if (n === 'tooth') { c.fillStyle = '#FFFDF6'; c.strokeStyle = I; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-6, -5); c.bezierCurveTo(-5, -9, -1, -7, 0, -6.4); c.bezierCurveTo(1, -7, 5, -9, 6, -5); c.bezierCurveTo(7, 0, 4.6, 1, 4, 7); c.bezierCurveTo(3, 9, 1.6, 7, 1, 2.6); c.quadraticCurveTo(0, 1.4, -1, 2.6); c.bezierCurveTo(-1.6, 7, -3, 9, -4, 7); c.bezierCurveTo(-4.6, 1, -7, 0, -6, -5); c.fill(); c.stroke(); }
  else if (n === 'belly') { c.fillStyle = '#E8B48C'; c.strokeStyle = I; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-5, -7.5); c.quadraticCurveTo(-9.5, 1, -5, 7.5); c.lineTo(5, 7.5); c.quadraticCurveTo(9.5, 1, 5, -7.5); c.closePath(); c.fill(); c.stroke(); L(P.coral, 1.8, () => { for (let i = 0; i < 16; i++) { const a = i * .6, r = i * .27; c[i ? 'lineTo' : 'moveTo'](cos(a) * r, 1.5 + sin(a) * r); } }); }
  else if (n === 'wound' || n === 'deep') { const d = n === 'deep'; L(I, 9, () => { c.moveTo(-7, 5); c.lineTo(7, -5); }); L('#D79C70', 6.2, () => { c.moveTo(-7, 5); c.lineTo(7, -5); }); L('#FFFDF6', d ? 7 : 5, () => { c.moveTo(-2.4, 1.6); c.lineTo(2.4, -1.6); }); if (d) for (const s of [-1.6, 1.6]) L('#C9A06A', 1, () => { c.moveTo(s - 1.6, 2 - s * .7 - 3.4); c.lineTo(s + 1.6, 2 - s * .7 + .6); }); else L('#C9B48E', .9, () => { c.moveTo(-1, 3); c.lineTo(-3, -1); c.moveTo(3, .4); c.lineTo(1, -3.4); }); }
  else if (n === 'bone') { for (const [col, w, r] of [[I, 6.4, 4], ['#FFF6E0', 3.6, 2.7]]) { L(col, w, () => { c.moveTo(-4.4, 4); c.lineTo(4.4, -4); }); c.fillStyle = col; for (const [x, y] of [[-7, 3.4], [-4, 6.6], [7, -3.4], [4, -6.6]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } } }
  else if (n === 'eye') { c.fillStyle = '#FFFDF6'; c.strokeStyle = I; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-9, 0); c.quadraticCurveTo(0, -9.5, 9, 0); c.quadraticCurveTo(0, 8.5, -9, 0); c.fill(); c.stroke(); c.fillStyle = '#3E8FA8'; c.beginPath(); c.arc(0, -.4, 3.9, 0, TAU); c.fill(); c.fillStyle = '#12343B'; c.beginPath(); c.arc(0, -.4, 1.8, 0, TAU); c.fill(); }
  else if (n === 'birth') { c.fillStyle = '#5FB3C4'; c.strokeStyle = I; c.lineWidth = 1.4; c.beginPath(); c.ellipse(0, 2.6, 6, 7, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#E8B48C'; c.beginPath(); c.arc(0, -4, 4.6, 0, TAU); c.fill(); c.stroke(); L(I, 1.1, () => { c.arc(-1.8, -4, 1, .2, PI - .2); c.moveTo(2.8, -4); c.arc(1.8, -4, 1, .2, PI - .2); }); }
  else if (n === 'tired') { c.fillStyle = '#7FD0DC'; c.strokeStyle = I; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, -9); c.bezierCurveTo(8, -1, 7.4, 7.6, 0, 7.6); c.bezierCurveTo(-7.4, 7.6, -8, -1, 0, -9); c.fill(); c.stroke(); L('#EAF9F6', 1.6, () => c.arc(0, 2, 4, PI * .75, PI * 1.15)); }
  else if (n === 'sore') { c.fillStyle = '#7FD0DC'; c.strokeStyle = I; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-2, -8); c.bezierCurveTo(5, -1, 4.6, 7, -2, 7); c.bezierCurveTo(-8.6, 7, -9, -1, -2, -8); c.fill(); c.stroke(); c.save(); c.translate(5, 5); c.rotate(.6); c.fillStyle = '#7FAE48'; c.beginPath(); c.ellipse(0, -3, 3, 6, 0, 0, TAU); c.fill(); c.stroke(); c.restore(); }
  else if (n === 'mind') { c.fillStyle = '#C9B2E4'; c.strokeStyle = I; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-3, 8); c.lineTo(-3, 4); c.bezierCurveTo(-10, 2, -9, -9, 0, -9); c.bezierCurveTo(7, -9, 8, -4, 7, -1); c.lineTo(9, 2.4); c.lineTo(6.6, 3); c.quadraticCurveTo(6.6, 6, 3, 5.4); c.lineTo(3, 8); c.closePath(); c.fill(); c.stroke(); L('#6E4F92', 1.5, () => { for (let i = 0; i < 12; i++) { const a = i * .6, r = i * .33; c[i ? 'lineTo' : 'moveTo'](-.6 + cos(a) * r, -2.6 + sin(a) * r); } }); }
  else if (n === 'music') { L(I, 2.4, () => { c.moveTo(-4, 5); c.lineTo(-4, -8); c.lineTo(6, -10); c.lineTo(6, 3); }); c.fillStyle = '#8A6FA8'; c.lineWidth = 1.3; for (const [x, y] of [[-6.4, 5.4], [3.6, 3.4]]) { c.beginPath(); c.ellipse(x, y, 3.6, 2.8, -.3, 0, TAU); c.fill(); c.stroke(); } }
  else if (n === 'scan') { c.fillStyle = '#FFFDF6'; c.strokeStyle = I; c.lineWidth = 1.5; c.beginPath(); c.arc(0, 0, 9, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#16303E'; c.beginPath(); c.arc(0, 0, 5.4, 0, TAU); c.fill(); L('#7FE0C8', 1.8, () => c.arc(0, 0, 7.2, T * 2, T * 2 + 2.2)); }
  else if (LATE_NEED[n]) LATE_NEED[n](c, I, L);
  else { c.fillStyle = '#F0A06E'; c.strokeStyle = I; c.lineWidth = 1.5; c.beginPath(); c.arc(0, 0, 7.6, 0, TAU); c.fill(); c.stroke(); L(I, 1.4, () => { c.moveTo(-5, -1); c.lineTo(-1.8, 0); c.moveTo(5, -1); c.lineTo(1.8, 0); c.moveTo(-2.2, 4.4); c.quadraticCurveTo(0, 2.6, 2.2, 4.4); }); c.fillStyle = '#A9E3EC'; c.beginPath(); c.ellipse(6.4, -4.6, 1.7, 2.6, .3, 0, TAU); c.fill(); }
}
/* small pictures for the switches, drawn round 0,0 in about 24 px */
function optIcon(c, r, v) {
  const g = (n, x = 0, y = 8, k = 1) => { c.save(); c.translate(x, y); c.scale(k, k); put(c, goodS(n)); c.restore(); }, coin = (x, y, k = .8) => { c.save(); c.translate(x, y); c.scale(k, k); put(c, coinS()); c.restore(); };
  if (LATE_OPT[v]) LATE_OPT[v](c, g); else if (v === 'tea') { g('med', -7, 8, .85); g('med', 7, 8, .85); } else if (v === 'drops') { c.fillStyle = '#5FA8A0'; c.strokeStyle = P.ink; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-4, -11); c.bezierCurveTo(4, -3, 4, 6, -4, 6); c.bezierCurveTo(-12, 6, -12, -3, -4, -11); c.fill(); c.stroke(); coin(8, 4); }
  else if (r === 'ward') { c.save(); c.scale(.24, .24); c.translate(0, 26); drawEquip(c, 'ward', max(1, gen('ward')), 0, 0); c.restore(); if (v === 'rest') coin(11, -6, .7); else { c.strokeStyle = P.coral; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(-8, -10); c.lineTo(8, -10); c.moveTo(3, -14); c.lineTo(8, -10); c.lineTo(3, -6); c.stroke(); } }
  else if (v === 'both') { g('linen', -6, 6, .7); g('kit', 7, 10, .7); } else if (v === 'linen' || v === 'kit') g(v, 0, 8, 1); else needIcon(c, v === 'music' ? 'music' : 'mind');
}
