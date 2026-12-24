#!/usr/bin/env node
// Tempo-simulator for docs/03-OKONOMI.md. Ingen avhengigheter. Samme frø gir samme svar.
//   node tools/sim-economy.mjs                 alle tabeller, 21 frø
//   node tools/sim-economy.mjs --seeds 5       færre frø
//   node tools/sim-economy.mjs --log 1         kjøpslogg for æra 1 (aktiv, frø 1)
//   node tools/sim-economy.mjs --sens        hva skjer om antakelsene er feil?
//   node tools/sim-economy.mjs --check         bare kontrollene (feilkode 1 ved brudd)
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const DECIDED_ERAS = ['stone_age', 'first_clinics', 'classical_world', 'healing_houses', 'plague_port',
  'anatomy_age', 'ether_soap', 'germ_lab', 'miracle_drugs', 'scanner_age', 'genome_ai', 'organ_foundry',
  'nano_clinic', 'red_clinic', 'living_ship'];

export function rng(seed) { // mulberry32
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const newState = (knowledge = 0, trust = 0) => ({
  era: 0, coins: 0, value: 0, treated: 0, trust, knowledge,
  machine: {}, fee: 0, course: false, built: {},      // nullstilles ved ny æra
  hires: {}, ranks: {}, tracks: {},                    // beholdes
});

const rankFactor = (E, r) => {
  const k = E.staff.ranks;
  return (k[r].speed * k[r].firstTry) / (k[0].speed * k[0].firstTry);
};

/** Pasienter/min for hvert steg. active=false er borte: ingen spiller som hjelper. */
export function stepCaps(E, s, active) {
  const era = E.eras[s.era], out = [];
  const lift = 1 + E.tracks.carry.supplyPerLevel * (s.tracks.carry || 0) + E.tracks.walk.supplyPerLevel * (s.tracks.walk || 0);
  era.steps.forEach((st, i) => {
    if (st.build && !s.built[st.build]) return;
    let c = st.basePerMin * E.formulas.machineEffect ** (s.machine[st.id] || 0);
    if (st.role) {
      const n = s.hires[st.role] || 0;
      c *= n ? E.staff.countFactor[n] * rankFactor(E, s.ranks[st.role] || 0) : active ? E.staff.countFactor[0] : E.staff.unstaffedAway;
    }
    if (st.id === 'supply') c *= lift;
    if (i === 0 && era.courseCost && !s.course) c *= E.formulas.courseSpeed;
    out.push({ id: st.id, cap: c, role: st.role, soft: st.softFloor || 0 });
  });
  return out;
}

export function flow(E, s, active) {
  const caps = stepCaps(E, s, active);
  const hard = caps.filter(c => !c.soft);
  let worst = hard.reduce((a, b) => (b.cap < a.cap ? b : a));
  if (active && (s.hires[worst.role] || !worst.role)) worst.cap *= E.formulas.playerAssist;
  worst = hard.reduce((a, b) => (b.cap < a.cap ? b : a));
  let cap = worst.cap;
  for (const c of caps) if (c.soft && c.cap < cap) { cap = Math.max(c.cap, cap * c.soft); worst = c; }
  return { cap, worst: worst.id };
}

export function feePerPatient(E, s) {
  const era = E.eras[s.era];
  let f = era.fee * E.formulas.feeEffect ** s.fee;
  for (const b of era.keyBuildings) if (s.built[b.id]) f *= b.feeMult;
  f *= E.staff.caseMix[s.ranks.healer || 0];
  const d = E.staff.dentistBonus;
  f *= 1 + d.perHire * (s.hires.dentist || 0) + d.perRank * (s.ranks.dentist || 0);
  return f * (1 + E.formulas.trustPerStar * s.trust) * (1 + E.prestige.incomePerPoint * s.knowledge);
}

const costOf = (era, base, growth = 1, lvl = 0) => nice(base * era.priceUnit * growth ** lvl);
/** Pris rundet til to sifre, men til nærmeste 5 under 1000. */
export function nice(x) {
  if (x < 1000) return Math.max(5, Math.round(x / 5) * 5);
  const p = 10 ** (Math.floor(Math.log10(x)) - 1);
  return Math.round(x / p) * p;
}

/** Alle pads som kan kjøpes nå, utenom NEW ERA. */
export function options(E, s) {
  const era = E.eras[s.era], no = s.era + 1, F = E.formulas, o = [];
  const priced = (openNo, base) => costOf(E.eras[openNo - 1], base);
  if (era.courseCost && !s.course) o.push({ id: 'course', cost: costOf(era, era.courseCost), w: 6, step: era.steps[0].id, buy: () => { s.course = true; } });
  for (const b of era.keyBuildings) {
    if (s.built[b.id]) continue;
    if (s.treated < b.afterTreated) break; // målet er delt i trinn
    o.push({ id: b.id, cost: costOf(era, b.cost), w: E.simulation.player.weights.build, buy: () => { s.built[b.id] = true; } });
    break; // bare ett bygg om gangen
  }
  for (const st of era.steps) {
    if (st.build && !s.built[st.build]) continue;
    const l = s.machine[st.id] || 0;
    if (l < st.maxLevel) o.push({ id: `${st.id}_${l + 1}`, step: st.id, cost: costOf(era, st.cost, F.machineGrowth, l), buy: () => { s.machine[st.id] = l + 1; } });
  }
  if (s.fee < era.feeMax) o.push({ id: `better_care_${s.fee + 1}`, w: E.simulation.player.weights.fee, cost: costOf(era, era.feeCost, F.feeGrowth, s.fee), buy: () => { s.fee++; } });
  for (const r of E.staff.roles) {
    const n = s.hires[r.id] || 0, step = era.steps.find(x => x.role === r.id)?.id, w = E.simulation.player.weights.hire;
    if (!step && r.id !== 'dentist') continue; // ingen pad for roller som ikke har jobb i denne æraen
    if (n < 3 && no >= r.fromEra + E.staff.hireEraOffset[n]) {
      const at = r.fromEra + E.staff.hireEraOffset[n];
      o.push({ id: `hire_${r.id}_${n + 1}`, step, w, cost: priced(at, r.hire[n]), buy: () => { s.hires[r.id] = n + 1; } });
    }
    const k = s.ranks[r.id] || 0, next = E.staff.ranks[k + 1];
    if (n && next && (no === 1 ? s.built.teaching_fire : no > 2 || s.built.house_of_life)) {
      const at = Math.max(r.fromEra + E.staff.rankEraOffset[k + 1], next.fromEra);
      if (no >= at) o.push({ id: `train_${r.id}_${next.id}`, step, w, cost: priced(at, (at === r.fromEra && r.train?.[next.id]) || next.cost), buy: () => { s.ranks[r.id] = k + 1; } });
    }
  }
  for (const [id, t] of Object.entries(E.tracks)) {
    const l = s.tracks[id] || 0, lv = t.levels[l];
    if (t.step && !era.steps.some(x => x.id === t.step)) continue;
    if (lv && no >= lv.era) o.push({ id: `${id}_${l + 1}`, w: t.weight, step: t.step, cost: priced(lv.era, lv.cost), buy: () => { s.tracks[id] = l + 1; } });
  }
  const guided = (era.guide || []).map(id => o.find(x => x.id === id)).find(Boolean); // pila styrer de første kjøpene, én pad om gangen
  return guided ? [guided] : o;
}

const awayStats = (E, s) => {
  const pick = (t, start) => t.levels.slice(0, s.tracks[t.key] || 0).reduce((_, l) => l.value, start);
  return { cap: E.offline.startHours, share: pick({ ...E.tracks.away_share, key: 'away_share' }, E.offline.startShare) };
};
const staffCount = s => Object.values(s.hires).reduce((a, b) => a + b, 0);

/** value = inntekt i denne klinikken, regnet om med prestigeRate per æra. */
export function knowledgeGain(E, value) { return Math.floor(Math.sqrt(value / E.prestige.K)); }

/** Ett spill. sched=null er sammenhengende spilling, ellers økter på faste klokkeslett. */
export function play(E, { seed = 1, sched = null, boost = {}, knowledge = 0, trust = 0, stopEra = 15, onEra } = {}) {
  const R = rng(seed), P = E.simulation.player, F = E.formulas;
  const s = newState(knowledge, trust), log = [], eras = [];
  let play = 0, day = 0, clock = sched ? sched.sessions[0].at * 60 : 0; // sekunder
  let started = clock, sess = 0, sessLeft = sched ? (sched.firstMinutes ?? sched.sessions[0].minutes) * 60 : Infinity;
  let busy = 0, lastBuy = 0, nextRush = 240, rushLeft = 0, target = null, dirty = true, act, rate, idle = 0, floor = 0, raw = 0, eraAway = 0, eraEarned = 0;
  let mark = { play: 0, clock, startIncome: 0, waits: [], neck: {}, buys: 0 };
  const recalc = () => {
    act = flow(E, s, true); const fee = feePerPatient(E, s);
    raw = act.cap * F.load * fee;
    rate = { perMin: act.cap * F.load, coins: Math.max(raw, floor), // gulv: inntekten faller aldri ved ny æra
      away: flow(E, s, false).cap * F.load * fee };
    dirty = false;
  };
  const choose = () => {
    const era = E.eras[s.era], o = options(E, s);
    if (era.keyBuildings.every(b => s.built[b.id]) && s.treated >= era.goalTreated && era.nextEraCost != null)
      o.push({ id: 'NEW_ERA', cost: costOf(era, era.nextEraCost), w: P.weights.newEra });
    if (!o.length) return null;
    const pri = x => x.cost / Math.max(x.w || 1, x.step === act.worst ? P.weights.bottleneck : 1);
    o.sort((a, b) => pri(a) - pri(b) || (a.id < b.id ? -1 : 1));
    if (o[0].id !== 'NEW_ERA' && R() < P.wanderChance) { // spilleren velger noe annet enn pila
      const near = o.filter(x => x.cost <= 2 * o[0].cost).slice(0, 4);
      return { ...near[Math.floor(R() * near.length)], wander: true };
    }
    return o[0];
  };
  const maxTicks = 3600 * 24 * 40; let guard = 0;
  while (guard++ < maxTicks) {
    if (dirty) { recalc(); if (!mark.startIncome) mark.startIncome = rate.coins; }
    // Tjen
    const extra = boost.always ? 2 : 1;
    const g = (rate.coins / 60) * (rushLeft > 0 ? 1 / F.load : 1) * extra;
    s.coins += g; s.value += g * E.eras[s.era].prestigeRate; eraEarned += g; s.treated += rate.perMin / 60;
    mark.neck[act.worst] = (mark.neck[act.worst] || 0) + 1;
    play++; clock++; sessLeft--;
    if (rushLeft > 0) rushLeft--; else if (--nextRush <= 0) { rushLeft = 30; nextRush = 180 + Math.floor(R() * 120); }
    if (play % 20 === 0) { // omdømme beveger seg mot forventet karakter
      const goal = Math.min(5, P.baseGrade + P.gradePerBench * (s.tracks.bench || 0)), n = rate.perMin / 3;
      s.trust = goal + (s.trust - goal) * 0.98 ** n; dirty = true;
    }
    // Kjøp
    if (busy > 0) busy--;
    else {
      const era = E.eras[s.era];
      if (!target) target = choose();
      else if (target.id !== 'NEW_ERA' && !target.wander && play % 30 === 0) target = choose();
      if (!target) idle++; // alt er kjøpt, bare målet gjenstår
      if (target && s.coins >= target.cost) {
        s.coins -= target.cost;
        const wait = play - lastBuy; lastBuy = play; mark.waits.push(wait); mark.buys++;
        log.push({ era: s.era + 1, t: play - mark.play, id: target.id, cost: target.cost, income: rate.coins, wait });
        busy = Math.round(P.secondsPerBuy[0] + R() * (P.secondsPerBuy[1] - P.secondsPerBuy[0]));
        if (target.id === 'NEW_ERA') {
          eras.push({ ...mark, no: s.era + 1, endPlay: play, endClock: clock - started, endIncome: rate.coins, endPerMin: rate.perMin, value: s.value, idle, awayPart: eraAway / (eraEarned + eraAway), left: options(E, s).length });
          onEra?.(s, eras);
          if (s.era + 1 >= stopEra) return { s, eras, log, play, clock: clock - started };
          if (F.incomeFloorAtNewEra) floor = rate.coins;
          s.era++; s.machine = {}; s.fee = 0; s.course = false; s.built = {}; s.treated = 0; eraAway = eraEarned = idle = 0;
          recalc(); mark = { play, clock: clock - started, startIncome: rate.coins, startPerMinA: rate.perMin, startNeck: act.worst, startRaw: raw, waits: [], neck: {}, buys: 0 };
        } else target.buy();
        target = null; dirty = true;
      }
    }
    // Økt slutt: hopp til neste, få borte-inntekt
    if (sessLeft <= 0) {
      recalc();
      sess++; if (sess >= sched.sessions.length) { sess = 0; day++; }
      const next = (day * 1440 + sched.sessions[sess].at) * 60, gap = Math.max(0, next - clock);
      const a = awayStats(E, s);
      if (gap > E.offline.minSeconds && staffCount(s) >= E.offline.minStaff) {
        const pay = (rate.away / 60) * Math.min(gap, a.cap * 3600) * a.share * (boost.always ? 2 : 1);
        s.coins += pay; s.value += pay * E.eras[s.era].prestigeRate; eraAway += pay;
      }
      clock = next; sessLeft = sched.sessions[sess].minutes * 60; target = null; busy = 3;
    }
  }
  return { s, eras, log, play, clock: clock - started, stuck: true };
}

// ---------- utskrift ----------
const med = a => { const b = [...a].sort((x, y) => x - y); return b[Math.floor(b.length / 2)]; };
const pct = (a, p) => { const b = [...a].sort((x, y) => x - y); return b[Math.min(b.length - 1, Math.floor(b.length * p))]; };
const f1 = x => x.toFixed(1), f0 = x => Math.round(x).toString();
export const short = x => { let i = 0; const u = ['', 'K', 'M', 'B', 'T', 'Qa']; while (x >= 1000 && i < 5) { x /= 1000; i++; } return (x < 10 && i ? x.toFixed(1) : Math.round(x)) + u[i]; };
const table = (head, rows) => { console.log('| ' + head.join(' | ') + ' |\n|' + head.map(() => '--:').join('|') + '|'); rows.forEach(r => console.log('| ' + r.join(' | ') + ' |')); console.log(''); };

/** Høyeste mulige strøm: alt kjøpt i æraen. */
export function maxed(E, i) {
  const s = newState(); s.era = i; s.course = true; s.fee = E.eras[i].feeMax; s.trust = 5;
  E.eras[i].keyBuildings.forEach(b => (s.built[b.id] = true));
  E.eras[i].steps.forEach(x => (s.machine[x.id] = x.maxLevel));
  E.staff.roles.forEach(r => { s.hires[r.id] = E.staff.hireEraOffset.filter(o => i + 1 >= r.fromEra + o).length; if (s.hires[r.id]) s.ranks[r.id] = E.staff.ranks.filter((k, j) => i + 1 >= Math.max(k.fromEra, r.fromEra + E.staff.rankEraOffset[j])).length - 1; });
  for (const [id, t] of Object.entries(E.tracks)) s.tracks[id] = t.levels.filter(l => l.era <= i + 1).length;
  return s;
}

function main() {
  const arg = (n, d) => { const i = process.argv.indexOf(n); return i < 0 ? d : Number(process.argv[i + 1]); };
  const E = JSON.parse(readFileSync(fileURLToPath(new URL('../data/economy.json', import.meta.url)), 'utf8'));
  const seeds = Array.from({ length: arg('--seeds', 21) }, (_, i) => i + 1), S = E.simulation.schedules;
  const many = opt => seeds.map(seed => play(E, { ...opt, seed }));
  const at = (runs, i, f) => med(runs.map(r => f(r.eras[i], r)));

  if (process.argv.includes('--log')) {
    const n = arg('--log', 1), r = play(E, { seed: 1, stopEra: n });
    table(['Tid (min:s)', 'Pad', 'Pris', 'Inntekt/min', 'Ventet (s)'], r.log.filter(l => l.era === n).map(l => [`${Math.floor(l.t / 60)}:${String(l.t % 60).padStart(2, '0')}`, l.id, short(l.cost), short(l.income), l.wait]));
    return;
  }
  if (process.argv.includes('--sens')) {
    const tests = {
      'Som nå': () => {}, 'Dobbel borte-andel': e => { e.offline.startShare *= 2; e.tracks.away_share.levels.forEach(l => (l.value *= 2)); },
      'Tak 12 t': e => { e.offline.startHours = 12; }, 'Ingen borte-inntekt': e => { e.offline.startShare = 0; e.tracks.away_share.levels = []; },
      'Mål x2': e => e.eras.forEach(x => { x.goalTreated *= 2; x.keyBuildings.forEach(b => (b.afterTreated *= 2)); }),
      'Følger ikke pila i 40 %': e => { e.simulation.player.wanderChance = 0.4; }, 'Assist hjelper ikke': e => { e.formulas.playerAssist = 1; },
      '20 % færre pasienter': e => { e.formulas.load *= 0.8; }, 'Dobbel gangtid': e => { e.simulation.player.secondsPerBuy = e.simulation.player.secondsPerBuy.map(x => x * 2); },
    };
    table(['Prøve', 'Aktiv æra 3 (t)', 'Aktiv æra 12 (t)', 'Lengste vent (min)', 'Blandet æra 3 (dag)', 'Blandet æra 12 (dag)', 'Alt kjøpt, venter (æra 4–12)'], Object.entries(tests).map(([name, change]) => {
      const e = structuredClone(E); change(e);
      const a = seeds.map(seed => play(e, { seed })), m = seeds.map(seed => play(e, { seed, sched: S.mixed }));
      const idle = m.map(r => { const q = r.eras.slice(3, 12); return q.reduce((x, y) => x + y.idle, 0) / q.reduce((x, y) => x + y.endPlay - y.play, 0); });
      return [name, f1(at(a, 2, x => x.endPlay / 3600)), f1(at(a, 11, x => x.endPlay / 3600)), f1(Math.max(...a.flatMap(r => r.eras.flatMap(x => x.waits))) / 60), f1(at(m, 2, x => x.endClock / 86400)), f1(at(m, 11, x => x.endClock / 86400)), f0(med(idle) * 100) + ' %'];
    }));
    return;
  }
  const A = many({}), stuck = [];
  const checks = [], ck = (n, ok, v) => checks.push([ok ? 'OK' : 'BRUDD', n, v]);
  const jumpMax = [], feeX = [], peak = [];
  E.eras.forEach((e, i) => {
    const m = maxed(E, i); peak.push(flow(E, m, true).cap * E.formulas.load);
    if (i) { // verste tilfelle: forrige æra helt utbygd, kurs ikke tatt
      const p = maxed(E, i - 1), inc = flow(E, p, true).cap * feePerPatient(E, p);
      const q = { ...p, era: i, machine: {}, fee: 0, course: false, built: {} };
      jumpMax.push(flow(E, q, true).cap * feePerPatient(E, q) / inc); feeX.push(e.fee / E.eras[i - 1].fee);
    }
  });
  const M = many({ sched: S.mixed }), L = many({ sched: S.light });
  const X = E.prestige.opensAfterEra;
  [A, M, L].forEach((q, k) => q.forEach(r => r.stuck && stuck.push(['aktiv', 'blandet', 'lett'][k])));

  ck('Æra-id-ene er like fasiten', JSON.stringify(E.eras.map(e => e.id)) === JSON.stringify(DECIDED_ERAS), E.eras.length + ' æraer');
  ck('Ingen kjøring står fast', !stuck.length, stuck.length + ' fast');
  const first = A.map(r => r.log[0]);
  ck('Første kjøp er healer til 25 innen 60 s', first.every(l => l.id === 'hire_healer_1' && l.cost === 25 && l.t <= 60), `senest ${Math.max(...first.map(l => l.t))} s`);
  ck('Pris per nivå vokser 1,35–1,6', [E.formulas.machineGrowth, E.formulas.feeGrowth].every(g => g >= 1.35 && g <= 1.6), `${E.formulas.machineGrowth} og ${E.formulas.feeGrowth}`);
  ck('Honorar per æra øker x6–10', feeX.every(x => x >= 5.95 && x <= 10.05), `${f1(Math.min(...feeX))}–${f1(Math.max(...feeX))}`);
  const jumps = A.flatMap(r => r.eras.slice(1).map((e, i) => e.startRaw / r.eras[i].endIncome)), under = jumps.filter(x => x < 1).length;
  ck('Inntekten faller ikke ved æraskifte', A.every(r => r.eras.every((e, i) => !i || e.startIncome >= r.eras[i - 1].endIncome * 0.999)), `gulvet trengs i ${under} av ${jumps.length} skifter, lavest x${Math.min(...jumps).toFixed(2)}`);
  ck('Uten gulv: høyst 5 % fall når alt er utbygd', jumpMax.every(x => x >= 0.95), 'lavest x' + Math.min(...jumpMax).toFixed(2));
  ck('Høyst 40 pasienter/min fullt utbygd', Math.max(...peak) <= 40.05, `høyest ${f1(Math.max(...peak))}`);
  const op = A.flatMap(r => r.eras.slice(1).map((e, i) => e.startNeck === E.eras[i + 1].steps[0].id));
  ck('Riktig flaskehals ved start av æra 2–15', op.every(Boolean), `${op.filter(Boolean).length} av ${op.length}`);
  const mx = Math.max(...A.map(r => Math.max(...r.eras.flatMap(e => e.waits)))) / 60;
  ck('Ingen aktiv ventetid over 10 min', mx <= 10, `lengst ${f1(mx)} min`);
  const TG = E.simulation.targets; // mål for MVP-æraene
  const mins = TG.eraMinutes.map((_, i) => at(A, i, x => (x.endPlay - x.play) / 60));
  ck('Lengden på æra 1–3 er innenfor målet', mins.every((m, i) => m >= TG.eraMinutes[i][0] && m <= TG.eraMinutes[i][1]), mins.map(f1).join(' / ') + ' min');
  const aw = [M, L].flatMap(Q => TG.eraMinutes.map((_, i) => at(Q, i, x => x.awayPart)));
  ck(`Borte-inntekt høyst ${f0(TG.maxAwayPart * 100)} % i æra 1–3`, Math.max(...aw) <= TG.maxAwayPart, `høyest ${f0(Math.max(...aw) * 100)} %`);
  const kn = A.map(r => knowledgeGain(E, r.eras[X - 1].value));
  ck('Første New Clinic gir 1–3 poeng', kn.every(k => k >= 1 && k <= 3), `${Math.min(...kn)}–${Math.max(...kn)}`);
  const bad = checks.some(c => c[0] !== 'OK');
  if (!process.argv.includes('--check')) {
    console.log(`Frø 1–${seeds.length}, median der ikke annet står. Coins er interne, ikke vist beløp.\n\n## 1. Aktiv spilling\n`);
    table(['#', 'id', 'Æra (min)', 'Laveste–høyeste', 'Ferdig etter (t)', 'Kjøp', 'Vent median (s)', 'Vent p90 (s)', 'Vent maks (min)'],
      E.eras.map((e, i) => { const d = A.map(r => (r.eras[i].endPlay - r.eras[i].play) / 60), w = A.flatMap(r => r.eras[i].waits);
        return [i + 1, e.id, f0(med(d)), `${f0(Math.min(...d))}–${f0(Math.max(...d))}`, f1(at(A, i, x => x.endPlay / 3600)), at(A, i, x => x.buys), med(w), pct(w, 0.9), f1(Math.max(...w) / 60)]; }));
    console.log('## 2. Strøm og inntekt (aktiv)\n');
    table(['#', 'Pas./min inn', 'Pas./min ut', 'Fullt utbygd', 'Inntekt/min inn (vist)', 'Inntekt/min ut (vist)', 'Hopp ved skiftet', 'Oftest trangest', 'Enhet'],
      E.eras.map((e, i) => { const n = {}; A.forEach(r => Object.entries(r.eras[i].neck).forEach(([k, v]) => (n[k] = (n[k] || 0) + v))); const tot = Object.values(n).reduce((a, b) => a + b), top = Object.entries(n).sort((a, b) => b[1] - a[1])[0];
        return [i + 1, f1(i ? at(A, i, x => x.startPerMinA) : flow(E, newState(), true).cap * E.formulas.load), f1(at(A, i, x => x.endPerMin)), f1(peak[i]), short(at(A, i, x => x.startIncome) / e.displayUnit), short(at(A, i, x => x.endIncome) / e.displayUnit), i ? 'x' + at(A, i, (x, r) => x.startIncome / r.eras[i - 1].endIncome).toFixed(2) : '–', `${top[0]} ${f0(top[1] / tot * 100)} %`, e.coinIcon]; }));
    console.log('## 3. Økter: når er æraen ferdig?\n');
    const B = many({ sched: S.mixed, boost: { always: true } });
    const half = structuredClone(E); half.offline.startShare /= 2; half.tracks.away_share.levels.forEach(l => (l.value /= 2));
    const H = seeds.map(seed => play(half, { seed, sched: S.mixed }));
    const d = (Q, i) => f1(at(Q, i, x => x.endClock / 86400));
    table(['#', 'Blandet (dag)', 'Økter i æraen', 'Alt kjøpt, venter på mål', 'Borte-andel', 'Lett (dag)', 'Blandet + 2x (dag)', 'Halv borte-andel (dag)'],
      E.eras.map((e, i) => [i + 1, d(M, i), f0(at(M, i, x => (x.endPlay - x.play) / 480)), f0(at(M, i, x => x.idle / (x.endPlay - x.play)) * 100) + ' %', f0(at(M, i, x => x.awayPart) * 100) + ' %', d(L, i), d(B, i), d(H, i)]));
    console.log('## 4. New Clinic\n');
    const rows = [];
    for (const n of [6, 8, 10, 12]) {
      const k = med(A.map(r => knowledgeGain(E, r.eras[n - 1].value)));
      const r2 = seeds.map(seed => play(E, { seed: seed + 1000, knowledge: k, trust: 4, stopEra: n }));
      const t1 = at(A, n - 1, x => x.endPlay / 3600), t2 = med(r2.map(r => r.play / 3600));
      rows.push([n, k, 'x' + (1 + k * E.prestige.incomePerPoint).toFixed(1), f1(t1), f1(t2), f0(t2 / t1 * 100) + ' %']);
    }
    table(['Flytter etter æra', 'Poeng', 'Inntekt', 'Runde 1 (t)', 'Runde 2 til samme sted (t)', 'Av runde 1'], rows);
  }
  console.log('## Kontroller\n'); table(['Svar', 'Regel', 'Målt'], checks);
  process.exitCode = bad ? 1 : 0;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) main();
