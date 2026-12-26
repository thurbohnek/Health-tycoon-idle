/* ===== money, stage by stage: what lies on the floor, what flies to the number, what stands on the counter =====
   The rules only know payKind() and selfPay() (41-sim.js). The pictures are payHeap, payIcon, counterS, counterOn, doorPay, threadPay (36-props-late.js).
   Event 'pay': it lies there now.  'coins': it was picked up.  'paid': it came by itself: { k, i, v, x, y, kind } */
const PAYV = { on: {}, list: [], tx: 0, sum: 0, snd: 0, fly: 0, seen: 0 };
const pileKind = p => p.k === 'thanks' || p.k === 'gift' && selfPay() ? 'thanks' : payKind();
/* one heap, or three when it is much. Coins have their own towers (coinPile) */
function moneyPile(c, p) {
  const kind = pileKind(p), light = selfPay() && kind !== 'thanks'; if (kind === 'coins' || light) return coinPile(c, p);
  const u = p.v / max(1, payOf('ward')), a = V.pile[p.id] || (V.pile[p.id] = { t: 0, v: 0 }); if (a.v !== p.v) { a.v = p.v; a.t = .3; } a.t = max(0, a.t - V.dt); const h = 1 + a.t * .5 * sin(a.t * 30), id = p.id | 0;
  c.save(); c.translate(p.x * M, p.y * MY); if (kind === 'thanks' || u > 6) glow(c, 0, -8, 40, '#FFD36A', .28 + .08 * sin(T * 4)); c.scale(1 / h, h);
  if (kind === 'thanks') put(c, payHeap('thanks', 1, id)); else { const m = u > 12 ? 3 : u > 3.5 ? 2 : 1, k = clamp(Math.round(u ** .5), 1, 5), P_ = [[0, 0], [-25, 6], [25, 7]]; for (let i = m; i--;) if (i < 1) put(c, payHeap(kind, k, id)); for (let i = 1; i < m; i++) put(c, payHeap(kind, clamp(k - 1, 1, 5), id + i), P_[i][0], P_[i][1]); }
  if (sin(T * 3 + id) > .9) star8(c, 8, -16, 7, '#FFF6D0'); c.restore();
}
/* one piece in the air */
function flyMoney(c, f, u) { const kind = f.m || payKind(); if (kind === 'coins') { c.scale(cos(u * 14 + f.s) * f.k, f.k); return put(c, coinS()); } c.scale(f.k, f.k);
  if (kind === 'thanks' || kind === 'gifts' || kind === 'silver' || kind === 'cash') { c.rotate(sin(u * 5 + f.s) * .3); c.translate(0, 6); c.scale(.62, .62); return put(c, payHeap(kind, 1, floor(f.s * 9))); }
  glow(c, 0, 0, 24, '#FFD98A', .85); star8(c, 0, 0, 10, '#FFF6D0', 1, u * 6); }
/* one sound for each kind. e: how often in a row, so that a long row climbs */
function moneySound(kind, i = 0) {
  if (kind === 'gifts') { tone(196 + i * 22, .16, .09, 'triangle'); hiss(700, .05, .05, 1.4); } else if (kind === 'silver') { tone(1500 + i * 90, .28, .035, 'sine'); tone(2270 + i * 90, .18, .018, 'sine'); }
  else if (kind === 'coins') tone(1050 + i * 70, .09, .05, 'triangle'); else if (kind === 'cash') { hiss(3200, .07, .05, .8); if (!i) { tone(1760, .5, .035, 'sine', .05); tone(2637, .4, .018, 'sine', .05); } }
  else if (kind === 'card') { tone(880, .08, .045, 'square'); tone(1318, .12, .045, 'square', .1); } else if (kind === 'tap') { tone(784, .3, .05, 'sine'); tone(1175, .5, .05, 'sine', .07); }
  else if (kind === 'door') { tone(523, .7, .045, 'sine'); tone(784, .8, .03, 'sine', .1); tone(1047, .9, .02, 'sine', .2); } else if (kind === 'thanks') [4, 6, 9].forEach((n, j) => pluck(n, .09, j * .07));
  else { tone(1175, 1.1, .022, 'sine', 0, 1568); tone(587, .8, .02, 'triangle', .05); }
}
/* it comes by itself: a sign where they stand, a spark to the number, and the amount above their head. When many pay at once, the next one shows the sum */
function paidUp(e) {
  const on = !e.far && seen(e.x, e.y, 30), P_ = PAYV; P_.sum += e.v; if (!on) { if (!(P_.fly > T)) { P_.fly = T + .8; V.coin = max(V.coin, .5); } return; }
  const room = ST_().rooms.find(r => r.id === e.k), at = readerAt(e.k, e); if (P_.list.length < (LOW ? 4 : 8)) P_.list.push({ t: 0, l: e.kind === 'thread' ? 1.5 : e.kind === 'door' ? 1.1 : .9, kind: e.kind, x: e.x, y: e.y, at, door: room && room.door || at || [e.x, e.y + .9] });
  if (at) P_.on[at[2]] = T; if (T > P_.snd) { P_.snd = T + 1; moneySound(e.kind); }
  if (T > P_.fly || T > P_.fly - .5 && !LOW) { P_.fly = T + .8; const a = e.kind === 'thread' ? FIRE : e.kind === 'door' && room ? room.door : at || [e.x, e.y]; for (let i = 0; i < (PIC.far ? 1 : 2); i++) flyCoin(() => [sx(a[0]), sy(a[1]) - 40 * Z], purse, { t: -i * .1 - (e.kind === 'thread' ? 1.4 : .25), l: .75, h: 40, k: .9, g: PIC.far ? 'star' : undefined, col: '#FFE08A', m: e.kind, end: () => { V.coin = 1; } }); }
  if (T > P_.tx + 2.5) P_.sum = e.v; if (T > P_.tx) { P_.tx = T + (PIC.far ? 1.1 : .55); TX.push({ x: e.x, y: e.y + (PIC.far ? .6 : .2), s: '+' + fmt(P_.sum), t: 0, l: 1.3, c: '#A85A12', sz: 20, big: 1 }); P_.sum = 0; }
}
/* the reader on its post stands where the coins used to lie, the soft ring too. [x, y, its name] */
const readerAt = (k, q) => { const L = S.stage < 9 && ST_().coins[k]; if (!L) return null; let i = 0; L.forEach((a, j) => { if (q && hypot(a[0] - q.x, a[1] - q.y) < hypot(L[i][0] - q.x, L[i][1] - q.y)) i = j; }); return [...L[i], k + i]; };
DRAW_MORE.push((push, view, n) => {
  const kind = payKind(), c = ctx, s = STAGES[n], P_ = PAYV;
  if (kind === 'silver') { const a = SCALE_AT; if (seen(a[0], a[1], 90)) push(a[1], () => put(c, counterS('silver'), a[0] * M, a[1] * MY)); }
  if (kind === 'cash') { const d = s.spots.desk; if (d && seen(d[0], d[1], 160)) push(d[1] + .02, () => put(c, tillS(), (d[0] + TILL_DX) * M, d[1] * MY)); }
  if ((kind === 'card' || kind === 'tap') && !PIC.far) for (const k in s.coins) if (isOpen(k)) s.coins[k].forEach((a, i) => { if (!seen(a[0], a[1], 90)) return; const u = (T - (P_.on[k + i] ?? -9)) / .9; push(a[1], () => { put(c, counterS(kind === 'tap' ? 'post' : 'card'), a[0] * M, a[1] * MY); counterOn(c, a[0] * M, a[1] * MY - (kind === 'tap' ? TAPUP : 0), kind, u); }); });
  for (const q of P_.list) { q.t += V.dt; const u = q.t / q.l; if (u >= 1) continue; if (q.kind === 'door' && seen(q.door[0], q.door[1], 90)) push(q.door[1] + .3, () => doorPay(c, q.door[0] * M, q.door[1] * MY, u)); else if (q.kind === 'thread') push(max(q.y, FIRE[1]) + .2, () => threadPay(c, q.x * M, q.y * MY, FIRE[0] * M, (FIRE[1] + 1.6) * MY, u)); } P_.list = P_.list.filter(q => q.t < q.l);
});
const SCALE_AT = [35.85, 22.75], TILL_DX = .3, TAPUP = 18;
BAKE_ASK.push(n => {
  payIcon(PAYART[n]); if (n === 7) payIcon('cash'); if (n < 2) for (let i = 0; i < 5; i++) for (let k = 1; k < 6; k++) payHeap('gifts', k, i); if (n === 2) { for (let k = 1; k < 6; k++) payHeap('silver', k); counterS('silver'); }
  if (n === 6 || n === 7 || n === 8) { for (let k = 1; k < 6; k++) payHeap('cash', k); tillS(); } if (n > 6) for (let i = 0; i < 3; i++) payHeap('thanks', 1, i); if (n === 7 || n === 8) counterS('card'); if (n === 8) { counterS('post'); payIcon('cash'); payIcon('card'); }
});
