// Everything is made here with Web Audio. Off until the player turns it on.
export class Sound {
  constructor() { this.on = false; this.c = null; this.t = {}; }
  toggle() { this.on = !this.on; if (this.on) this.init(); if (this.c) { this.out.gain.setTargetAtTime(this.on ? .7 : 0, this.c.currentTime, .05); if (this.on) { this.c.resume(); this.play('heal'); } } }
  wake() { if (this.on && this.c) this.c.resume(); }
  hidden(h) { if (this.c) h ? this.c.suspend() : this.on && this.c.resume(); }
  init() {
    if (this.c) return; const c = this.c = new (window.AudioContext || window.webkitAudioContext)(); this.out = c.createGain(); this.out.gain.value = 0; const cp = c.createDynamicsCompressor(); this.out.connect(cp); cp.connect(c.destination);
    const n = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), d = n.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { b = b * .97 + (Math.random() * 2 - 1) * .03; d[i] = b * 5; } this.noise = n;
    const loop = (type, f, q, g) => { const s = c.createBufferSource(); s.buffer = n; s.loop = true; const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const a = c.createGain(); a.gain.value = g; s.connect(fl); fl.connect(a); a.connect(this.out); s.start(0, Math.random() * 2); return [a, fl]; };
    this.wind = loop('bandpass', 320, .8, .10); this.fire = loop('lowpass', 520, .5, .16); this.water = loop('highpass', 1500, .4, 0);
  }
  tone(f, d, g = .12, type = 'sine', when = 0, f2) { const c = this.c, t = c.currentTime + when, o = c.createOscillator(), a = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + .008); a.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(a); a.connect(this.out); o.start(t); o.stop(t + d + .05); }
  puff(f, d, g, when = 0, type = 'bandpass') { const c = this.c, t = c.currentTime + when, s = c.createBufferSource(); s.buffer = this.noise; const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t); fl.frequency.exponentialRampToValueAtTime(f * .4, t + d); const a = c.createGain(); a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(fl); fl.connect(a); a.connect(this.out); s.start(t, Math.random() * 2, d + .1); }
  play(k, v = 0) {
    if (!this.on || !this.c) return; const now = this.c.currentTime; if (now - (this.t[k] || -1) < .045) return; this.t[k] = now; const P = [523, 587, 659, 784, 880, 1047, 1175, 1319];
    if (k === 'coin') { this.tone(1180, .16, .06, 'triangle'); this.tone(1570, .22, .05, 'triangle', .05); } if (k === 'pour') this.tone(P[Math.min(7, Math.floor(v * 8))], .14, .07, 'triangle');
    if (k === 'heal') [0, 2, 4].forEach((i, j) => this.tone(P[i], .5, .06, 'sine', j * .07)); if (k === 'pick') this.tone(420 + v * 60, .10, .07, 'triangle'); if (k === 'put') this.puff(900, .12, .25);
    if (k === 'splash') this.puff(1700, .35, .30); if (k === 'buy') { [0, 3, 4, 7].forEach((i, j) => this.tone(P[i] / 2, .7, .08, 'triangle', j * .06)); this.puff(240, .4, .5, 0, 'lowpass'); }
    if (k === 'open' || k === 'ember') [0, 4].forEach((i, j) => this.tone(P[i] / 2, 1.4, .07, 'sine', j * .12)); if (k === 'trouble') { this.tone(330, .25, .10, 'triangle'); this.tone(277, .4, .10, 'triangle', .16); }
    if (k === 'chosen' || k === 'era' || k === 'rise') { [0, 2, 3, 4, 7].forEach((i, j) => this.tone(P[i] / 2, 2.2, .07, 'sine', j * .13)); this.puff(140, 1.8, .7, 0, 'lowpass'); }
  }
  update(dt, G) { if (!this.on || !this.c) return; const t = this.c.currentTime; this.wind[0].gain.setTargetAtTime(.07 + .05 * Math.sin(t * .4), t, .5); this.fire[0].gain.setTargetAtTime(.12 + .06 * Math.random(), t, .05); this.water[0].gain.setTargetAtTime(G.path === 'water' ? .16 : 0, t, .8); if (Math.random() < dt * 5) this.puff(1800 + Math.random() * 1800, .03, .16); }
}
