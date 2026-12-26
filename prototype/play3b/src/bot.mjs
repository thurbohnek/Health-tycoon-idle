/* Plays the rules without drawing. No browser needed.
   node bot.mjs                    all kinds of player, 2 seeds each: the pace in short
   node bot.mjs play normal 1 log  one game, every purchase with time, gap, price, income, and what was red
   node bot.mjs check              the pace targets of the brief, normal player, seeds 1-6. Says OK or NOT for each
   node bot.mjs stage 5            nobody plays: does the place earn by itself at the start of stage 5? (no number: all)
   node bot.mjs routes             what every switch setting earns, at the end of three stages
   node bot.mjs chaos 1            taps, switches, saves and reloads at random; looks for anything that stops or breaks
   node bot.mjs tune more          the same, but starts from the prices that are there
   node bot.mjs tune               finds new prices for the wanted pace and writes them into 40-data.js              */
import { readFileSync as rd, writeFileSync as wr } from 'node:fs'; import { dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
const d = dirname(fileURLToPath(import.meta.url)) + '/', src = ['05-math.js', '40-data.js', '41-sim.js'].map(f => rd(d + f, 'utf8')).join('\n');
const G = new Function('Math', src + `;return{S:()=>S,ev:()=>EV.splice(0),step,startGame,walkTo,setRoute,goalNow,BUYS,BUY,STAGES,CARE,ROUTES,FROM,RULE,nextBuild,unlockPad,packGame,unpackGame,awayPay,findPath,allDone,routeOpen,free,here,lack,capOf,hired,gen,jumpTo,isOpen,blocked,staffOf,has,recount,buildGrid}`);
const mk = seed => { let s = seed * 7919; const m = {}; for (const k of Object.getOwnPropertyNames(Math)) m[k] = Math[k]; m.random = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; const g = G(m); g.rnd = m.random; return g; };
const DT = 1 / 30, fl = Math.floor, mmss = t => t == null ? '-' : fl(t / 60) + ':' + String(fl(t % 60)).padStart(2, '0'), H = Math.hypot, short = v => v >= 1e6 ? (v / 1e6).toFixed(1) + 'M' : v >= 1e4 ? (v / 1e3).toFixed(0) + 'k' : v.toFixed(0);
/* think: seconds of doing nothing between two decisions. work: share of the free time spent on useful things */
const KIND = { quick: { think: .3, work: 1 }, normal: { think: 1.1, work: .9 }, slow: { think: 2.6, work: .6 }, wander: { think: 1.4, work: .35 }, rush: { think: 1.1, work: .9, rush: 1 } };

/* tune: a function (purchase index) -> wanted gap. Then nothing has a price: the next in the list costs what is in the purse when the gap is over */
export function play(kind, seed = 1, o = {}) {
  const g = o.g || mk(seed), K = KIND[kind]; if (o.prices) for (const b of g.BUYS) b.cost = o.prices[b.id]; if (!o.g) g.startGame(); const T = { kind, seed, buys: [], neck: {}, carried: {}, stuck: 0, gifts: 0, stages: [{ st: 0, t: 0 }], hand: {} }; let wait = .8, last = 0, target = null, earn0 = 0, tgT = 0;
  const S = g.S, near = (a, r) => H(S().p.x - a[0], S().p.y - a[1]) < r, to = (a, t) => { if (!near(a, .5)) { if (!g.walkTo(a[0], a[1])) T.stuck++; } wait = t; }, rnd = g.rnd, win = [];
  for (let i = 0; i < (o.max || 45) * 60 / DT; i++) {
    const s0 = S(); if (o.tune) { const next = tuneNext(g); for (const b of g.BUYS) b.cost = 1e15; if (next && s0.t - last >= o.tune(next) && s0.scene <= 0 && s0.coins >= 5) next.cost = fl(s0.coins); for (const p of s0.pads) p.cost = g.BUY[p.id].cost; T.next = next; }
    g.step(DT); const s = S(); if (!T.can) { const c = Math.min(...s.pads.filter(q => !q.wait).map(q => q.cost - q.paid)); if (s.pads.length && s.coins + s.piles.reduce((a, q) => a + q.v, 0) >= c) T.can = s.t; } if (i % 30 === 0) { win.push(s.earned); if (win.length > 71) win.shift(); if (s.neck) { const L = T.neck[s.stage] || (T.neck[s.stage] = {}); const k = s.neck.k + ' ' + s.neck.why + (s.neck.g ? '(' + s.neck.g + ')' : ''); L[k] = (L[k] || 0) + 1; } }
    for (const e of g.ev()) {
      if (e.type === 'buy') { const b = g.BUY[e.id], r = (win[win.length - 1] - win[0]) / Math.max(1, win.length - 1) * 60; T.buys.push({ id: e.id, st: b.st, kind: b.kind, t: s.t, gap: s.t - last, slack: s.t - (T.can || s.t), cost: b.cost, rate: r, neck: s.neck ? s.neck.k + ' ' + s.neck.why + (s.neck.g ? ' ' + s.neck.g : '') : '-' }); last = s.t; T.can = 0; T.sure = 0; wait = K.think * .7;
        if (b.kind === 'build') { T.stages[T.stages.length - 1].rate = r; T.stages.push({ st: b.what, t: s.t }); win.length = 0; } }
      if (e.type === 'gift') T.gifts++;
      if (e.type === 'end') { T.end = s.t; T.stages[T.stages.length - 1].rate = T.lastRate; T.S = s; return T; }
    }
    if (win.length > 20) T.lastRate = (win[win.length - 1] - win[0]) / (win.length - 1) * 60;
    if (s.scene > 0) continue; const p = s.p;
    /* on the way to something else and the money is there: they notice after a moment and turn round */
    const rich = s.pads.some(q => !q.wait && s.coins >= q.cost - q.paid); T.see = rich && !T.toPad ? (T.see || 0) + DT : 0; if (T.see > K.think) { p.go = null; wait = 0; T.see = 0; T.sure = 1; } else if (p.go || p.moving) continue; else { wait -= DT; if (wait > 0) continue; } T.toPad = 0;
    /* 1. buy: the building when it can be paid, or else the cheapest */
    const left = q => q.cost - q.paid, big = s.pads.find(q => q.big && !q.wait), P = s.pads.filter(q => !q.wait && s.coins >= left(q)), pad = P.find(q => q.big) || (K.rush && big && s.coins < left(big) && left(big) < s.rate * 90 ? null : P.sort((a, b) => left(a) - left(b))[0]);
    if (pad && (kind !== 'wander' || T.sure)) { T.toPad = 1; if (near([pad.x, pad.y], .6)) { if (pad.lock) g.unlockPad(); wait = .2; } else to([pad.x, pad.y], .1); continue; }
    if (rnd() > K.work && !(s.hint && kind !== 'wander')) { if (kind === 'wander') to([Math.min(58, Math.max(2, p.x + (rnd() - .5) * 40)), Math.min(42, Math.max(12, p.y + (rnd() - .5) * 40))], K.think + rnd() * 3); else wait = 1 + rnd() * 1.5; continue; }
    /* 2. money on the floor that would be enough for the next thing, or a lot of it */
    const need = Math.min(...s.pads.filter(q => !q.wait).map(left)), pile = s.piles.filter(q => q.v > 0).sort((a, b) => b.v / (5 + H(b.x - p.x, b.y - p.y)) - a.v / (5 + H(a.x - p.x, a.y - p.y)))[0], sum = s.piles.reduce((a, q) => a + q.v, 0);
    if (pile && (s.coins + sum >= need || sum > s.rate * 9)) { to([pile.x, pile.y], .15); continue; }
    /* 3. hands full: bring it */
    if (p.good) { const h = s.hauls.filter(h => h.g === p.good).sort((a, b) => g.lack(b) - g.lack(a))[0]; if (h && g.lack(h) > 0) { to(g.STAGES[s.stage].drop[h.to], .35); continue; } }
    /* 4. a place where nobody works */
    const Z = g.STAGES[s.stage], open = Object.keys(g.CARE).filter(k => g.isOpen(k)), alone = open.filter(k => !g.staffOf(k) && s.dept[k] && s.dept[k].pl.some(m => m.who && m.who.st === 'treat'));
    if (alone.length) { const k = alone[0]; if (k === 'ward') { const m = s.dept.ward.pl.find(m => m.who && m.who.st === 'treat'); to([m.x + (m.x < 30 ? 1.2 : -1.2), m.y + .3], 1); } else to(Z.staff[k], 2.5); T.hand[s.stage + k] = (T.hand[s.stage + k] || 0) + 1; continue; }
    if (s.stage >= 3 && !g.hired('washer') && g.here('wash', 'linen') < 6) { to(Z.staff.wash, 3); continue; }
    /* 5. carry what is missing most */
    const h = s.hauls.filter(h => g.free(h.from, h.g) >= 1 && g.lack(h) > .35 && !(h.extra && s.hauls.some(q => !q.extra && g.lack(q) > .6 && g.free(q.from, q.g) >= 2))).sort((a, b) => g.lack(b) - g.lack(a))[0]; if (h) { if (p.good && p.good !== h.g) p.good === null; const a = Z.drop[h.from]; to(a, .6); T.carried[h.g] = (T.carried[h.g] || 0) + 1; continue; }
    /* 6. help where it is red, or at the pot */
    if (s.neck && Z.staff[s.neck.k]) { to(Z.staff[s.neck.k], 2); continue; } to(Z.drop.heart, 1.5);
  }
  T.unfinished = 1; T.S = S(); T.end = S().t; return T;
}
function tuneNext(g) { for (let n = 0; n <= g.S().stage; n++) { const b = g.BUYS.find(b => b.st === n && b.kind !== 'build' && !g.has(b.id)); if (b) return b; } return g.nextBuild(); }
const nice = v => { if (v < 20) return Math.max(5, Math.round(v)); const e = 10 ** (fl(Math.log10(v)) - 1), m = v / e; return Math.round(m < 50 ? Math.round(m) * e : Math.round(m / 5) * 5 * e); };
const LEN = [92, 163, 184, 196, 214, 234, 234, 240];         // wanted length of each stage, seconds
/* quick, quick, then slower and slower: a new building starts with a shower of purchases */
const PLAN = (g, b) => { const L = g.BUYS.filter(q => q.st === b.st && q.kind !== 'build'), i = L.indexOf(b); return b.st < 1 ? WANT.gap[0] : i < 3 ? 6 : Math.min(22, 10 + (i - 3) * 2); };
const WANT = { first: 13, gap: [13.5, 14, 13.7, 14.3, 16, 14.8, 14.8, 15.4], build: [16, 16, 16, 17, 25, 26, 26] };
const mk0 = G(Math);
function tune() {
  const V = {}; if (process.argv[3] === 'more') { const g = mk(1); for (const b of g.BUYS) V[b.id] = [b.cost]; } else for (let seed = 1; seed <= 6; seed++) { const T = play('normal', seed + 20, { tune: b => (b.id === 'mat2' ? WANT.first : b.kind === 'build' ? WANT.build[b.st] : PLAN(mk0, b)) - 3.2 }); console.log('seed', seed, 'end', mmss(T.end), T.unfinished ? 'NOT FINISHED ' + T.next.id : '', T.stages.map(s => short(s.rate || 0)).join(' ')); for (const b of T.buys) (V[b.id] = V[b.id] || []).push(b.cost); }
  /* the middle of the six, then played for real again and again: too long a wait makes that thing cheaper, too short dearer */
  const g = mk(1), W = {}; g.BUYS.forEach(b => { const L = (V[b.id] || [5]).sort((a, c) => a - c); W[b.id] = L[fl(L.length / 2)]; });
  const round = () => { const P = {}; for (let n = 0; n < 8; n++) { const L = g.BUYS.filter(b => b.st === n), B = L.find(b => b.kind === 'build'); let lo = 0; for (const b of L) if (b !== B) { let v = Math.max(W[b.id], lo); if (B) v = Math.min(v, W[B.id] * .62); W[b.id] = v; P[b.id] = nice(v); lo = v * .9; } if (B) P[B.id] = nice(W[B.id]); } P.mat2 = 5; return P; };
  let P = round(), best = null; for (let it = 0; it < 16; it++) { const R = [1, 2, 3, 4, 5].map(q => play('normal', q + it % 2 * 5, { prices: P })), gaps = {}, B = R.map(brief), sc = R.reduce((a, T) => a + T.buys.reduce((x, b) => x + Math.max(0, b.gap - (b.t < 600 ? 20 : 33)) ** 2, 0), 0) + B.reduce((a, b) => a + b.len.reduce((x, v, i) => x + Math.max(0, Math.abs(v - LEN[i]) - (i ? 20 : 8)), 0) * 1.2, 0);
    console.log('round', it, 'badness', sc.toFixed(0), B[0].len.map(mmss).join(' '), 'longest', B.map(b => b.early.toFixed(0) + '/' + b.late.toFixed(0)).join(' ')); if (!best || sc < best.sc) best = { sc, P: { ...P } };
    for (const T of R) for (const b of T.buys) (gaps[b.id] = gaps[b.id] || []).push(b.gap); for (const b of g.BUYS) if (gaps[b.id]) { const m = Math.max(...gaps[b.id]) * .5 + gaps[b.id].reduce((a, c) => a + c, 0) / gaps[b.id].length * .5, lim = b.kind === 'build' ? WANT.build[b.st] : PLAN(g, b) * 1.1; W[b.id] *= Math.min(1.12, Math.max(.86, (lim / m) ** (it > 7 ? .12 : .22))); }
    for (let n = 0; n < 8; n++) { const l = B.reduce((a, b) => a + b.len[n], 0) / B.length, f = Math.min(1.1, Math.max(.9, (LEN[n] / l) ** (it > 7 ? .4 : .7))); for (const b of g.BUYS) if (b.st === n) W[b.id] *= f; } P = round(); }
  P = best.P; const t = rd(d + '40-data.js', 'utf8'), rows = []; for (let n = 0; n < 8; n++) rows.push('  ' + g.BUYS.filter(b => b.st === n).map(b => b.id + ': ' + P[b.id]).join(', ')); wr(d + '40-data.js', t.replace(/\/\*PRICE\*\/[\s\S]*?\/\*END\*\//, '/*PRICE*/\n' + rows.join(',\n') + '\n/*END*/')); console.log(rows.join('\n'));
}
const med = L => { L = L.slice().sort((a, b) => a - b); return L[fl(L.length / 2)]; };
function brief(T) { const G_ = T.buys.map(b => b.gap), e = T.buys.filter(b => b.t < 600), l = T.buys.filter(b => b.t >= 600); return { first: (T.buys[0] || { t: 0 }).t, n: T.buys.length, small: T.buys.filter(b => b.kind !== 'build').length, early: Math.max(...e.map(b => b.gap)), late: Math.max(0, ...l.map(b => b.gap)), over: T.buys.filter(b => b.gap > (b.t < 600 ? 25 : 40)).map(b => b.id + ' ' + b.gap.toFixed(0)), med: med(G_), builds: T.stages.slice(1).map(s => s.t), len: T.stages.map((s, i) => (i < 7 ? T.stages[i + 1] ? T.stages[i + 1].t : T.end : T.end) - s.t), grow: T.stages.slice(1).map((s, i) => s.rate / T.stages[i].rate) }; }
function line(T) { const b = brief(T); return `${T.kind.padEnd(7)}${T.seed}  first ${b.first.toFixed(0)}s | builds ${b.builds.map(mmss).join(' ')} | end ${mmss(T.end)}${T.unfinished ? ' NOT FINISHED' : ''} | ${b.n} bought, middle gap ${b.med.toFixed(0)}s, longest ${b.early.toFixed(0)}s before 10 min, ${b.late.toFixed(0)}s after | gifts ${T.gifts}${T.stuck ? ' | no way: ' + T.stuck : ''}`; }
const table = T => { let n = -1; for (const b of T.buys) { if (b.st !== n) { n = b.st; console.log(`-- stage ${n}`); } console.log(`${mmss(b.t).padStart(6)} ${('+' + b.gap.toFixed(0)).padStart(4)}s (money there for ${b.slack.toFixed(0).padStart(2)}s)  ${b.kind === 'build' ? 'BUILD ' : ''}${b.id.padEnd(b.kind === 'build' ? 10 : 16)}${short(b.cost).padStart(7)}  ${(short(b.rate) + '/min').padStart(11)}   red: ${b.neck}`); } };
const necks = T => Object.entries(T.neck).map(([n, L]) => { const s = Object.values(L).reduce((a, b) => a + b, 0); return `  stage ${n}: ` + Object.entries(L).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => k + ' ' + Math.round(v / s * 100) + '%').join(', '); }).join('\n');

if (process.argv[1] && process.argv[1].endsWith('bot.mjs')) main();
function main() {
  const [, , what = 'all', a, b, c] = process.argv;
  if (what === 'all') for (const k of Object.keys(KIND)) for (const s of [1, 2]) console.log(line(play(k, s)));
  if (what === 'play') { const T = play(a || 'normal', +b || 1); if (c) table(T); console.log(line(T)); console.log('income a minute at the end of each stage: ' + T.stages.map(s => short(s.rate || 0)).join(' -> ') + '\ntimes ' + brief(T).grow.map(v => 'x' + v.toFixed(1)).join(' ') + '\nwhat was red:\n' + necks(T)); }
  if (what === 'check') { import('./check-info.mjs'); const L = []; for (let s = +a || 1; s <= (+b || 6); s++) L.push(play('normal', s)); L.forEach(T => console.log(line(T))); const B = L.map(brief), ok = (n, v, t) => console.log((v ? 'OK   ' : 'NOT  ') + n + ': ' + t), rng = (f, q = v => v.toFixed(0)) => q(Math.min(...B.map(f))) + ' - ' + q(Math.max(...B.map(f)));
    ok('first purchase under 20 s', B.every(b => b.first < 20), rng(b => b.first) + ' s'); ok('hut 1:15 - 2:00', B.every(b => b.builds[0] >= 75 && b.builds[0] <= 120), rng(b => b.builds[0], mmss)); ok('no gap over 25 s before 10 min', B.every(b => b.early <= 25), rng(b => b.early) + ' s'); ok('no gap over 40 s later', B.every(b => b.late <= 40), rng(b => b.late) + ' s');
    for (let i = 1; i < 8; i++) ok(`stage ${i} lasts 2:30 - 4:00`, B.every(b => b.len[i] >= 150 && b.len[i] <= 245), rng(b => b.len[i], mmss)); ok('whole test 25 - 30 min', L.every(T => !T.unfinished && T.end >= 1500 && T.end <= 1800), rng(b => b.builds[6], mmss) + ' last building, end ' + L.map(T => mmss(T.end)).join(' ')); ok('70 purchases', B.every(b => b.n >= 70), B[0].n + ''); for (let i = 0; i < 7; i++) ok(`income stage ${i} -> ${i + 1} at least x4`, B.every(b => b.grow[i] >= 4), rng(b => b.grow[i], v => v.toFixed(1)));
    for (const b of B) if (b.over.length) console.log('  too long: ' + b.over.join(', ')); const n = {}; for (const T of L) for (const s in T.neck) for (const k in T.neck[s]) { n[s] = n[s] || {}; n[s][k] = (n[s][k] || 0) + T.neck[s][k]; } console.log('what was red:\n' + necks({ neck: n })); }
  if (what === 'stage') for (const n of a ? [+a] : [0, 1, 2, 3, 4, 5, 6, 7, 8]) { const g = mk(3); g.jumpTo(n); const s = g.S(); s.p.x = 1; s.p.y = 42; let q = 0, most = 0, last = 0; const at = {}; for (let t = 0; t < 180; t += DT) { g.step(DT); g.ev(); q = s.earned > last ? 0 : q + DT; last = s.earned; most = Math.max(most, q); if (Math.abs(t - 60) < DT / 2) at.a = s.earned; } console.log(`stage ${n}, nobody plays: ${short((s.earned - at.a) / 2)}/min, longest quiet ${most.toFixed(0)} s, people served ${s.served}, people on screen ${s.people.length + s.workers.length}`); }
  if (what === 'routes') for (const n of [4, 6, 8]) { const g = mk(1); const base = {}; const inc = (r, v) => { let t = 0; for (const seed of [5, 6]) { const g = mk(seed); g.jumpTo(n); const s = g.S(); s.p.x = 1; s.p.y = 42; if (r) g.setRoute(r, v); let e = 0; for (let i = 0; i < 300 / DT; i++) { g.step(DT); g.ev(); if (i === fl(60 / DT)) e = s.earned; } t += (s.earned - e) / 4 / 2; } return t; }; g.jumpTo(n); console.log('start of stage ' + n); for (const r in g.ROUTES) if (g.routeOpen(r)) console.log('  ' + r.padEnd(9) + g.ROUTES[r].o.map(o => o[0] + ' ' + short(inc(r, o[0]))).join('   ')); }
  if (what === 'chaos') { const seed = +a || 1, g = mk(seed); g.jumpTo((seed - 1) % 8); let bad = 0, quiet = 0, most = 0, last = 0, saves = 0, noWay = 0, where = ''; const r = g.rnd;
    for (let t = 0; t < 2400; t += DT) { g.step(DT); g.ev(); const s = g.S(); if (r() < DT / (s.p.go || s.p.moving ? 9 : 2) && s.scene <= 0) { const p = s.pads.filter(q => s.coins >= q.cost - q.paid)[0]; const at = p && r() < .7 ? [p.x, p.y] : r() < .35 && s.people.length ? (q => [q.x + 1, q.y])(s.people[fl(r() * s.people.length)]) : [r() * 60, r() * 44]; if (!g.walkTo(...at)) { noWay++; } g.unlockPad(); } if (r() < DT / 25) { const L = Object.keys(g.ROUTES), q = L[fl(r() * L.length)], o = g.ROUTES[q].o; g.setRoute(q, o[fl(r() * o.length)][0]); }
      if (r() < DT / 40) { const o = JSON.parse(JSON.stringify(g.packGame())); if (r() < .3) { const k = Object.keys(o).filter(k => k !== 'own' && k !== 'coins'); o[k[fl(r() * k.length)]] = [null, -5, 'x', 1e99, {}, []][fl(r() * 6)]; if (typeof o.own !== 'object' || !o.own || !o.own.length) o.own = g.packGame().own; } g.unpackGame(o); saves++; last = 0; quiet = 0; }
      const e = s.earned; quiet = e !== last ? 0 : quiet + DT; last = e; if (quiet > most) { most = quiet; where = 'stage ' + s.stage; } for (const k in s.h) for (const v of Object.values(s.h[k])) if (!(v >= 0 && v < 90)) bad++; for (const v of [s.coins, s.p.x, s.p.y, s.earned]) if (!Number.isFinite(v)) bad++; if (s.people.some(q => !Number.isFinite(q.x)) || s.people.length > 160) bad++; }
    const s = g.S(); console.log(`chaos ${seed}: stage ${s.stage}, ${Object.keys(s.own).length} bought, ${saves} reloads (some damaged), broken numbers ${bad}, no way ${noWay}, longest quiet ${most.toFixed(0)} s (${where})`); const n0 = Object.keys(s.own).length; if (s.ended) return console.log('   it was finished already'); const T = play('normal', seed, { g }); console.log(`   then a normal player takes over: ${T.unfinished ? 'NOT FINISHED, ' : 'finished, '}${n0} -> ${Object.keys(g.S().own).length} bought, longest gap ${Math.max(0, ...T.buys.slice(1).map(b => b.gap)).toFixed(0)} s`); }
  if (what === 'tune') tune();
}

/* ---------- the real page, played with a finger ----------
   node bot.mjs page [first stage, 0] [speed, 12] [seconds of real time, 55]      needs playwright
   Reads the state only to decide where to go. Everything it does is a tap on the screen, as a player does it. */
export async function drive(page, o = {}) {
  const log = [], end = Date.now() + (o.secs || 55) * 1000, speed = o.speed || 12; let n = -1, last = -1, still = 0, taps = 0, back = 0, looks = 0, aim = '', goal = '', tries = 0;
  while (Date.now() < end) {
    const a = await page.evaluate(() => {
      const g = play3, s = g.S(), R = g.rules, u = g.ui(); if (u.end || u.replay) return { u, st: s.stage, own: Object.keys(s.own).length, t: s.t }; const p = s.p, d = (x, y) => Math.hypot(p.x - x, p.y - y), left = q => q.cost - q.paid; let to = null;
      const pads = s.pads.filter(q => !q.wait && s.coins >= left(q)), pad = pads.find(q => q.big) || pads.sort((a, b) => left(a) - left(b))[0], near = (L, f) => L.sort((a, b) => f(a) - f(b))[0], cheap = Math.min(...s.pads.filter(q => !q.wait).map(left)), sum = s.piles.reduce((a, q) => a + q.v, 0);
      if (pad) to = [pad.x, pad.y, 'pad']; else if (s.hint) { const q = g.goal(); if (q) to = [q.x, q.y, 'hint']; }
      if (!to && s.piles.length && (s.coins + sum >= cheap || sum > s.rate * 9)) { const q = near(s.piles.filter(q => q.v > 0), q => d(q.x, q.y)); if (q) to = [q.x, q.y, 'coins']; }
      const drop = R.STAGES[s.stage].drop; if (!to && p.good) { const h = s.hauls.filter(h => h.g === p.good).sort((a, b) => R.lack(b) - R.lack(a))[0]; if (h && R.lack(h) > 0) to = [...drop[h.to], 'bring']; }
      if (!to) { const k = Object.keys(R.CARE).find(k => R.isOpen(k) && !R.staffOf(k) && s.dept[k] && s.dept[k].pl.some(m => m.who && m.who.st === 'treat')); if (k) { const m = s.dept[k].pl.find(m => m.who && m.who.st === 'treat'); to = k === 'ward' ? [m.x + (m.x < 30 ? 1.2 : -1.2), m.y + .3, 'help'] : [...R.STAGES[s.stage].staff[k], 'help']; } }
      if (!to) { const h = s.hauls.filter(h => R.free(h.from, h.g) >= 1 && R.lack(h) > .35).sort((a, b) => R.lack(b) - R.lack(a))[0]; to = h ? [...drop[h.from], 'take'] : [...drop.heart, 'pot']; }
      return { u, cam: g.cam(), bub: g.bubble(), scene: s.scene, st: s.stage, own: Object.keys(s.own).length, t: s.t, to, at: g.at(to[0], to[1]), dist: d(to[0], to[1]), me: g.at(p.x, p.y), hud: g.hud(), go: !!(p.go || p.moving), W: innerWidth, H: innerHeight, sum: [p.x, p.y, s.coins, s.earned].join() };
    });
    if (a.own !== last) { last = a.own; still = Date.now(); } if (a.st !== n) { n = a.st; log.push(`stage ${n} at ${mmss(a.t)}`); if (o.onStage) await o.onStage(n); } if (a.u.end) { log.push('end card at ' + mmss(a.t)); break; } if (a.u.replay || a.scene > 0) { await page.waitForTimeout(250); continue; }
    if (Date.now() - still > 1000 * (o.stuck || 25)) { log.push('NOTHING BOUGHT for a long time: ' + JSON.stringify(a.to) + ' ' + a.sum); break; }
    const id = a.to.map(v => +v ? Math.round(v) : v).join(); if (a.go && id === aim) { await page.waitForTimeout(80); continue; }
    if (a.cam.free && !a.cam.peek && a.bub.on) { await page.touchscreen.tap(a.bub.x, a.bub.y); back++; await page.waitForTimeout(120); continue; }
    /* a wall is in the way of short steps: look at the spot first (as with a swipe), then tap the spot itself */
    tries = id === goal ? tries + 1 : 0; goal = id; const off = a.at[0] < 20 || a.at[0] > a.W - 20 || a.at[1] < 180 || a.at[1] > a.H - 70; if ((tries > 6 || a.cam.free && off) && a.dist > .45) { await page.evaluate(([x, y]) => play3.look(x, y), a.to); await page.waitForTimeout(900); looks++; const [x, y] = await page.evaluate(([x, y]) => play3.at(x, y), a.to); await page.touchscreen.tap(x, y); aim = id; tries = 0; taps++; await page.waitForTimeout(150); continue; }
    if (a.dist > .45) { let [x, y] = a.at; const bad = (x, y) => x < 14 || y < 14 || x > a.W - 14 || y > a.H - 14 || a.hud.some(q => x > q[0] - 5 && y > q[1] - 5 && x < q[0] + q[2] + 5 && y < q[1] + q[3] + 5); for (let i = 0; i < 24 && bad(x, y); i++) { x = a.me[0] + (x - a.me[0]) * .86; y = a.me[1] + (y - a.me[1]) * .86; } if (!bad(x, y)) { aim = x === a.at[0] && y === a.at[1] ? id : ''; await page.touchscreen.tap(x, y); taps++; } }
    await page.waitForTimeout(Math.max(60, 900 / speed));
  }
  log.push(taps + ' taps, ' + back + ' times back with the round picture, looked ahead ' + looks + ' times'); return log;
}
async function pageRun(stage, speed, secs) {
  const { chromium } = (await import('node:module')).createRequire(import.meta.url)('playwright'), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true }), bad = []; p.on('pageerror', e => bad.includes(e.message) || bad.push(e.message)); await p.goto('file://' + d + `../index.html?test=1&speed=${speed}` + (stage ? '&go=' + stage : '')); await p.waitForTimeout(1200); if (!stage) await p.touchscreen.tap(...await p.evaluate(() => { const r = document.getElementById('begin').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }));
  console.log((await drive(p, { speed, secs })).join('\n') + '\nerrors: ' + (bad.join(' | ') || 'none')); await b.close();
}
if (process.argv[1] && process.argv[1].endsWith('bot.mjs') && process.argv[2] === 'page') await pageRun(+process.argv[3] || 0, +process.argv[4] || 12, +process.argv[5] || 55);
