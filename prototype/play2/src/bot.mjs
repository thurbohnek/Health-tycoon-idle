/* Plays the rules without drawing.   node bot.mjs [play|routes|all|mixes|switch]
   play:   three kinds of player walk through the whole test, and the times are printed.
   routes: income per minute of every route setting at three stages (nobody helps, only the hired people work).
   mixes:  every mix of settings in the full town: how often each setting is part of the better choice (add 0..3 to run a quarter).
   switch: routes changed at random moments, by nobody's plan, to look for anything that stops (add a seed). */
import { readFileSync as rd } from 'node:fs'; import { dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
const d = dirname(fileURLToPath(import.meta.url)) + '/', src = ['05-math.js', '40-data.js', '41-sim.js'].map(f => rd(d + f, 'utf8')).join('\n');
const G = new Function('Math', src + `;return{S:()=>S,ev:()=>EV.splice(0),step,startGame,walkTo,setRoute,padList,goalNow,NODES,ROUTES,UPS,TREAT,grant,buildGrid,refresh,settle,here,lack,has,lv,unlockPad,packGame,unpackGame,awayPay,findPath,allDone,routeOpen,free,TREATNOW}`);
const mk = seed => { let s = seed; const m = {}; for (const k of Object.getOwnPropertyNames(Math)) m[k] = Math[k]; m.random = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; return G(m); };
const DT = 1 / 30, mmss = t => t == null ? '-' : floor(t / 60) + ':' + String(floor(t % 60)).padStart(2, '0'), floor = Math.floor;

export function play(kind, seed = 1, log) {
  const g = mk(seed); g.startGame(); const S = g.S, think = { quick: .3, normal: 1.1, slow: 2.6 }[kind], T = {}, buys = []; let wait = 1, mode = null, seenR = {}, idle = 0;
  const goto = (x, y) => { g.walkTo(x, y); };
  for (let i = 0; i < 45 * 60 / DT; i++) {
    g.step(DT); const s = S();
    for (const e of g.ev()) { if (e.type === 'buy') { buys.push([e.id + e.l, s.t, s.rate]); if (!T.first) T.first = s.t; if (e.id === 'era') T.era = s.t; } if (e.type === 'route') { if (!T.route) T.route = s.t; seenR[e.r] = s.t; } if (e.type === 'end') { T.end = s.t; T.buys = buys; return T; } }
    if (s.p.go || s.p.moving) continue; wait -= DT; if (wait > 0) continue; const p = s.p;
    /* try each new route a while after it opens, sometimes change it */
    for (const r in seenR) if (s.t - seenR[r] > 12) { const o = g.ROUTES[r].o; g.setRoute(r, o[kind === 'slow' ? 1 : o.length - 1][0]); delete seenR[r]; }
    const pad = s.pads.filter(d => s.coins >= d.cost - d.paid).sort((a, b) => a.cost - b.cost)[0];
    if (pad) { if (Math.hypot(p.x - pad.x, p.y - pad.y) < .3) { if (pad.lock) g.unlockPad(); continue; } goto(pad.x, pad.y); wait = think; continue; }
    const near = s.pads.find(d => Math.hypot(p.x - d.x, p.y - d.y) < .4 && d.on && s.coins > 0 && kind === 'quick');
    if (near && near.cost - near.paid < s.rate * 6) continue;
    const go = g.goalNow(); if (go && !go.buy && (s.hint || !g.has('gather'))) { if (Math.hypot(p.x - go.x, p.y - go.y) > .4) goto(go.x, go.y); wait = think * .6; if (s.hint || go.x) { if (Math.hypot(p.x - go.x, p.y - go.y) < .5) wait = .4; } 
      if (go.s.startsWith('The tea') ) wait = .3; continue; }
    /* no pad to buy: carry something, or help at a place */
    if (p.good) { const h = s.hauls.filter(h => h.g === p.good).sort((a, b) => g.lack(b) - g.lack(a))[0]; if (h) { const a = g.NODES[h.to].at[0]; if (Math.hypot(p.x - a[0], p.y - a[1]) > .5) goto(a[0], a[1]); wait = think; idle += DT; if (idle > 3) { p.good = null; p.n = 0; idle = 0; } continue; } }
    idle = 0; const h = s.hauls.filter(h => g.free(h.from, h.g) >= 2 && g.lack(h) > .45).sort((a, b) => g.lack(b) - g.lack(a))[0];
    if (h && kind !== 'slow') { const a = g.NODES[h.from].at[0]; if (Math.hypot(p.x - a[0], p.y - a[1]) > .5) { goto(a[0], a[1]); wait = think + .5; continue; } }
    const m = s.care.mats.pl.find(m => m.who && m.who.st === 'treat'); if (m && kind !== 'slow') { if (Math.hypot(p.x - m.x, p.y - m.y) > 1.5) goto(m.x + (m.x < 13 ? 1.1 : -1.1), m.y + .5); wait = 4; continue; } wait = 2;
  }
  T.buys = buys; T.unfinished = S().t; T.left = g.padList().map(p => p.id); return T;
}
/* the three stages. Every other route stays at its first option unless the stage says something else */
const E1a = [['helper', 1], ['gather', 1], ['mat', 1], ['hives', 1]], full1 = [['helper', 1], ['gather', 2], ['mat', 3], ['hives', 2], ['runner', 1], ['stall', 1], ['pot2', 1], ['hut', 2], ['wood', 1], ['train', 1]];
const T1 = full1.concat([['era', 1], ['loom', 1]]), full2 = [['helper', 1], ['gather', 3], ['mat', 3], ['hives', 3], ['runner', 2], ['stall', 1], ['pot2', 1], ['hut', 2], ['wood', 1], ['train', 1], ['era', 1], ['loom', 1], ['bath', 2], ['drain', 1], ['house', 2], ['scribe', 1], ['midwife', 1], ['basket', 1]];
const w = (l, o) => { const m = Object.fromEntries(l); Object.assign(m, o); return Object.entries(m); };
export const STAGES = {
  brew: [['hives just built', E1a, {}], ['runner and more honey, one pot', w(E1a, { runner: 1, hives: 2, stall: 1 }), {}], ['full First Fire', full1, {}], ['full First Towns, honey to the hut', full2, { craft: 'wounds', house: 'birth' }]],
  salve: [['stall and second pot, two mats', w(E1a, { runner: 1, hives: 2, stall: 1, pot2: 1 }), { brew: 'both' }], ['full First Fire', full1, { brew: 'both' }], ['full First Towns', full2, { brew: 'both' }]],
  craft: [['hut just built', w(E1a, { gather: 1, runner: 1, hives: 2, stall: 1, pot2: 1, hut: 1 }), { brew: 'both' }], ['full First Fire', full1, { brew: 'both' }], ['hive wall in First Towns', w(T1, { hives: 3, gather: 3 }), { brew: 'both' }]],
  linen: [['loom just built', T1, { brew: 'both' }], ['tea is what the pot makes', T1, { brew: 'tea' }], ['full First Towns', full2, { brew: 'both' }]],
  bath: [['bath house, no drain', w(T1, { bath: 1 }), { brew: 'both' }], ['drain built', w(T1, { bath: 1, drain: 1, gather: 3 }), { brew: 'both' }], ['full First Towns', full2, { brew: 'both' }]],
  house: [['rooms just built', w(T1, { bath: 1, drain: 1, gather: 3, runner: 2, house: 1 }), { brew: 'both' }], ['midwives trained', w(T1, { bath: 1, drain: 1, gather: 3, runner: 2, house: 1, midwife: 1 }), { brew: 'both' }], ['full First Towns', full2, { brew: 'both' }]],
  tablet: [['scribe hired, two mats', w(T1, { mat: 1, bath: 1, drain: 1, house: 1, scribe: 1 }), { brew: 'both' }], ['full First Towns', full2, { brew: 'both' }], ['full First Towns, tea only', full2, { brew: 'tea' }]]
};
export function income(own, routes, seed = 5, secs = 440) { const g = mk(seed); g.startGame(); const s = g.S(); s.hint = null; g.grant(own); s.town = own.some(o => o[0] === 'era') ? 1 : 0; Object.assign(s.route, routes); s.pads = []; s.p.x = 1; s.p.y = 30; g.buildGrid(); g.refresh(); g.settle(); for (const r in routes) s.route[r] = routes[r]; g.refresh(); let a = 0; const n0 = 100; for (let t = 0; t < n0 + secs; t += DT) { g.step(DT); g.ev(); if (Math.abs(t - n0) < DT / 2) a = s.earned; } return (s.earned - a) / secs * 60; }
if (process.argv[1] && process.argv[1].endsWith('bot.mjs')) {
  const what = process.argv[2] || 'all';
  if (what === 'all' || what.startsWith('play')) for (const k of ['quick', 'normal', 'slow']) for (const seed of what === 'play1' ? [1] : [1, 2]) { const T = play(k, seed); console.log(k.padEnd(7), 'first upgrade', mmss(T.first), '| first route', mmss(T.route), '| new era', mmss(T.era), '| end', mmss(T.end), T.unfinished ? 'NOT FINISHED, left: ' + T.left : ''); if (process.argv[3]) console.log('   ' + T.buys.map(b => b[0] + ' ' + mmss(b[1]) + '(' + (b[2] * 60).toFixed(0) + ')').join('  ')); }
  if (what === 'routes' || what === 'all') for (const r in STAGES) { if (process.argv[3] && what === 'routes' && !process.argv[3].split(',').includes(r)) continue; const best = new Set(); console.log('\n' + r); for (const [n, own, fix] of STAGES[r]) { const g = mk(1); const V = g.ROUTES[r].o.map(o => [o[0], [5, 6, 7].reduce((a, s) => a + income(own, { ...fix, [r]: o[0] }, s), 0) / 3]); const b = V.reduce((a, c) => c[1] > a[1] ? c : a); best.add(b[0]); console.log('  ' + n.padEnd(34) + V.map(v => (v === b ? '*' : ' ') + v[0] + ' ' + v[1].toFixed(0)).join('   ')); } if (best.size < 2) console.log('  !! one setting is best everywhere'); }
  if (what === 'mixes') { const part = process.argv[3], g = mk(1), K = Object.keys(g.ROUTES); let L = [{}]; for (const k of K) L = L.flatMap(a => g.ROUTES[k].o.map(o => ({ ...a, [k]: o[0] }))); const V = new Map(); L.forEach((r, i) => { if ((part === undefined || i % 4 === +part) && !(r.brew === 'tea' && r.salve === 'sell')) V.set(Object.values(r).join(' '), income(full2, r)); });
    if (part !== undefined) for (const [k, v] of V) console.log(v.toFixed(0), k); else for (let i = 0; i < K.length; i++) { const W = {}; let n = 0; for (const [k, v] of V) { const a = k.split(' '), same = g.ROUTES[K[i]].o.map(o => V.get(a.map((x, j) => j === i ? o[0] : x).join(' '))).filter(x => x); if (same.length < 2 || v < Math.max(...same)) continue; W[a[i]] = (W[a[i]] || 0) + 1; n++; } console.log(K[i].padEnd(8), Object.entries(W).map(([a, b]) => a + ' best in ' + Math.round(b / n * 100) + '%').join('   ')); } }
  if (what === 'switch') { const seed = +process.argv[3] || 1; for (const [name, own] of [['hives just built', E1a], ['full First Fire', full1], ['full First Towns', full2]]) { const g = mk(seed); g.startGame(); const s = g.S(); s.hint = null; g.grant(own); s.town = own.some(o => o[0] === 'era') ? 1 : 0; s.pads = []; s.p.x = 1; s.p.y = 30; g.buildGrid(); g.refresh(); g.settle(); const R = Object.keys(g.ROUTES).filter(g.routeOpen); let a = seed * 7919, next = 0, bad = 0, swaps = 0, quiet = 0, most = 0, last = 0; const rnd = () => (a = a * 16807 % 2147483647) / 2147483647;
      for (let t = 0; t < 1500; t += DT) { g.step(DT); g.ev(); if (t > next && t < 900) { const r = R[Math.floor(rnd() * R.length)], o = g.ROUTES[r].o; g.setRoute(r, o[Math.floor(rnd() * o.length)][0]); swaps++; next = t + rnd() ** 3 * 14; } quiet = s.earned > last ? 0 : quiet + DT; last = s.earned; most = Math.max(most, quiet); for (const k in s.nodes) for (const q of ['h', 'inc', 'res']) for (const v of Object.values(s.nodes[k][q])) if (v < -1e-6 || v > 60 || v !== v) bad++; if (Math.abs(t - 1000) < DT / 2) s.a0 = s.earned; }
      console.log(name.padEnd(18), swaps + ' switches', '| longest time without income ' + most.toFixed(0) + ' s', '| broken counts ' + bad, '| income after it ' + ((s.earned - s.a0) / 500 * 60).toFixed(0) + ' against ' + income(own, { ...s.route }, 5).toFixed(0) + ' from a clean start (' + Object.values(s.route).slice(0, R.length).join(' ') + ')'); } }
}
