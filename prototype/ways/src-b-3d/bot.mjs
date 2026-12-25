// Plays the rules in Node, no drawing: node bot.mjs [speed 0..1]
import { create, SCENE, L, STEP } from './sim.js';
const slow = +(process.argv[2] || 1);
for (const path of ['water', 'herb']) {
  const G = create(), T = {}; let t0 = 0; const P = G.player;
  const mark = k => { if (!(k in T)) T[k] = G.t; };
  let fixAt = 0, up = false;
  while (G.t < 600 && !G.ended) {
    let to = null;
    const pad = G.pad;
    const pl = G.places.find(p => p.cur && !p.helper) || G.places[0];
    if (G.phase === 'choice') to = !G.choice.open ? [5, 10.9] : !P.ember ? [5, 10.4] : path === 'water' ? [2.4, 3.9] : [7.6, 3.9];
    else if (pad && G.coins + pad.paid >= pad.cost && (pad.id !== 'upper' || 1)) { if (G.phase === 'trouble') { fixAt ||= G.t + 6; } to = [pad.x, pad.y]; }
    else if (!G.has('runner') && !G.path) {
      const dry = G.places.find(p => p.herbs < 2);
      if (P.herbs === 0 && dry) to = [7.4, 9.6]; else if (P.herbs > 0 && dry) to = [dry.x, dry.y + 1.0]; else to = [pl.x, pl.y + 1.0];
    } else to = [G.places[0].x + .2, G.places[0].y + 1.05];
    let x = 0, y = 0; if (to) { x = to[0] - P.x; y = to[1] - P.y; const d = Math.hypot(x, y); if (d < .15) x = y = 0; else { const m = Math.min(1, d * 2) * slow; x = x / d * m; y = y / d * m; } 
      // walk round the fire
      const fx = P.x - 5, fy = P.y - 9, fd = Math.hypot(fx, fy); if (d > 1 && fd < 1.5 && (x * -fx + y * -fy) > 0) { const s = Math.sign(fx * y - fy * x) || 1; x = -fy / fd * s * slow; y = fx / fd * s * slow; } }
    G.step(STEP, { x, y });
    for (const e of G.ev) { if (e.type === 'buy') mark(e.id); if (['open', 'chosen', 'trouble', 'clay', 'end'].includes(e.type)) mark(e.type); }
    G.ev.length = 0;
  }
  console.log(path, Object.entries(T).map(([k, v]) => k + ' ' + Math.floor(v / 60) + ':' + String(Math.floor(v % 60)).padStart(2, '0')).join('  '), 'served', G.served, 'coins', Math.round(G.coins));
}
// nothing can get stuck: after Herb Runner, doing nothing still earns
const G = create(); for (const id of ['helper', 'mat', 'runner']) G.buy(id); let c = G.coins; for (let i = 0; i < 1800; i++) G.step(STEP, { x: 0, y: 0 }); console.log('idle 60 s after runner:', G.coins - c, 'coins');
