// Small pictures for the points on the web. One line style, drawn for this project.
const G = { // 24x24, centre 0,0
  drop: c => { c.moveTo(0, -9); c.bezierCurveTo(7, -1, 7, 8, 0, 8.4); c.bezierCurveTo(-7, 8, -7, -1, 0, -9); },
  leaf: c => { c.moveTo(-7, 7); c.bezierCurveTo(-9, -4, 0, -9, 8, -8); c.bezierCurveTo(9, 2, 3, 9, -7, 7); c.moveTo(-8, 9); c.lineTo(3, -3); },
  jar: c => { c.moveTo(-4, -8); c.lineTo(4, -8); c.moveTo(-3, -8); c.bezierCurveTo(-3, -4, -7, -3, -7, 2); c.bezierCurveTo(-7, 9, 7, 9, 7, 2); c.bezierCurveTo(7, -3, 3, -4, 3, -8); },
  tooth: c => { c.moveTo(0, -5); c.bezierCurveTo(-3, -9, -8, -7, -7, -1); c.bezierCurveTo(-6, 3, -6, 9, -3.4, 9); c.bezierCurveTo(-1.6, 9, -1.6, 3, 0, 3); c.bezierCurveTo(1.6, 3, 1.6, 9, 3.4, 9); c.bezierCurveTo(6, 9, 6, 3, 7, -1); c.bezierCurveTo(8, -7, 3, -9, 0, -5); },
  bath: c => { c.moveTo(-9, 0); c.lineTo(9, 0); c.bezierCurveTo(9, 6, 6, 8, 0, 8); c.bezierCurveTo(-6, 8, -9, 6, -9, 0); c.moveTo(-3, -4); c.quadraticCurveTo(-5, -6, -3, -9); c.moveTo(2, -4); c.quadraticCurveTo(0, -6, 2, -9); },
  tools: c => { c.moveTo(-6, 9); c.lineTo(-6, -2); c.lineTo(-3, -9); c.lineTo(-3, 9); c.moveTo(3, 9); c.lineTo(3, -4); c.moveTo(6.6, -6.4); c.arc(3, -6.4, 3.4, 0, TAU); },
  bed: c => { c.moveTo(-9, -5); c.lineTo(-9, 7); c.moveTo(-9, 3); c.lineTo(9, 3); c.lineTo(9, 7); c.moveTo(-6, 0); c.arc(-5, -1, 2, 0, TAU); c.moveTo(-1, 3); c.lineTo(-1, -2); c.lineTo(6, -2); c.quadraticCurveTo(9, -2, 9, 3); },
  book: c => { c.moveTo(0, -5); c.quadraticCurveTo(-5, -8, -9, -6); c.lineTo(-9, 6); c.quadraticCurveTo(-5, 4, 0, 7); c.quadraticCurveTo(5, 4, 9, 6); c.lineTo(9, -6); c.quadraticCurveTo(5, -8, 0, -5); c.lineTo(0, 7); },
  ship: c => { c.moveTo(-9, 3); c.quadraticCurveTo(-6, 9, 0, 9); c.quadraticCurveTo(6, 9, 9, 3); c.closePath(); c.moveTo(0, 3); c.lineTo(0, -9); c.quadraticCurveTo(7, -5, 6, 1); c.lineTo(0, 1); },
  eye: c => { c.moveTo(-9, 0); c.quadraticCurveTo(0, -9, 9, 0); c.quadraticCurveTo(0, 9, -9, 0); c.moveTo(3, 0); c.arc(0, 0, 3, 0, TAU); },
  lens: c => { c.moveTo(4, -2); c.arc(-1.4, -2, 5.6, 0, TAU); c.moveTo(3, 2.6); c.lineTo(8, 8); },
  moon: c => { c.moveTo(4, -8); c.bezierCurveTo(-8, -8, -8, 8, 4, 8); c.bezierCurveTo(-1, 4, -1, -4, 4, -8); c.moveTo(7, -3); c.lineTo(7, -1); },
  bulb: c => { c.moveTo(-3, 4); c.bezierCurveTo(-9, -2, -5, -9, 0, -9); c.bezierCurveTo(5, -9, 9, -2, 3, 4); c.closePath(); c.moveTo(-2.4, 7); c.lineTo(2.4, 7); },
  hand: c => { for (const [x, h] of [[-6, -3], [-2.4, -8], [1.4, -9], [5, -6]]) { c.moveTo(x * .7, 1); c.lineTo(x, h); } c.moveTo(-3, 3); c.lineTo(-8, 1); c.moveTo(-4, 1); c.quadraticCurveTo(-3, 9, 0, 9); c.quadraticCurveTo(4, 9, 4, 1); },
  lungs: c => { c.moveTo(0, -9); c.lineTo(0, -2); c.moveTo(-2, -2); c.bezierCurveTo(-3, -8, -9, -1, -8.6, 6); c.bezierCurveTo(-8, 9, -2, 7, -2, 4); c.closePath(); c.moveTo(2, -2); c.bezierCurveTo(3, -8, 9, -1, 8.6, 6); c.bezierCurveTo(8, 9, 2, 7, 2, 4); c.closePath(); },
  wheel: c => { c.moveTo(-5, -9); c.lineTo(-3, 0); c.lineTo(4, 0); c.lineTo(7, 7); c.moveTo(3.4, 4); c.arc(-2, 4, 5, 0, TAU); },
  dna: c => { for (const s of [1, -1]) { c.moveTo(-4 * s, -9); c.bezierCurveTo(-4 * s, -3, 4 * s, -3, 4 * s, 0); c.bezierCurveTo(4 * s, 3, -4 * s, 3, -4 * s, 9); } c.moveTo(-3, -6); c.lineTo(3, -6); c.moveTo(-3, 6); c.lineTo(3, 6); },
  heart: c => { c.moveTo(0, 8); c.bezierCurveTo(-13, 0, -7, -11, 0, -4); c.bezierCurveTo(7, -11, 13, 0, 0, 8); },
  home: c => { c.moveTo(-8, 0); c.lineTo(0, -8); c.lineTo(8, 0); c.moveTo(-6, -1); c.lineTo(-6, 8); c.lineTo(6, 8); c.lineTo(6, -1); },
  star: c => { for (let i = 0; i <= 8; i++) { const a = i * PI / 4 - PI / 2, d = i % 2 ? 3 : 9; i ? c.lineTo(cos(a) * d, sin(a) * d) : c.moveTo(cos(a) * d, sin(a) * d); } },
  ear: c => { c.moveTo(-3, 8); c.bezierCurveTo(1, 9, 1, 4, 4, 1); c.bezierCurveTo(9, -5, 2, -10, -2, -8); c.bezierCurveTo(-6, -6, -5, -2, -5, -1); c.moveTo(-1, -1); c.quadraticCurveTo(-1, -5, 2, -4); },
  crib: c => { c.moveTo(-8, -4); c.lineTo(-8, 4); c.lineTo(8, 4); c.lineTo(8, -4); c.moveTo(-3, -1); c.lineTo(-3, 4); c.moveTo(3, -1); c.lineTo(3, 4); c.moveTo(-8, 7); c.quadraticCurveTo(0, 11, 8, 7); },
  world: c => { c.moveTo(8, 0); c.arc(0, 0, 8, 0, TAU); c.moveTo(3.4, 0); c.ellipse(0, 0, 3.4, 8, 0, 0, TAU); c.moveTo(-8, 0); c.lineTo(8, 0); },
  bot: c => { c.moveTo(-6, -4); c.lineTo(6, -4); c.lineTo(6, 6); c.lineTo(-6, 6); c.closePath(); c.moveTo(0, -4); c.lineTo(0, -9); c.moveTo(-2, 1); c.lineTo(-2, 2); c.moveTo(2, 1); c.lineTo(2, 2); },
  duck: c => { c.moveTo(-9, 1); c.quadraticCurveTo(-7, 8, 1, 8); c.quadraticCurveTo(7, 8, 7, 2); c.quadraticCurveTo(4, 0, 4, -3); c.arc(1.6, -5, 3.6, .3, PI * 1.05, true); c.quadraticCurveTo(-1, -1, -3, 1); c.quadraticCurveTo(-6, 2, -9, 1); c.moveTo(5, -6); c.lineTo(9, -5); c.lineTo(5, -4); },
  crowd: c => { for (const [x, y] of [[-6, -1], [6, -1], [0, -4]]) { c.moveTo(x + 2.6, y); c.arc(x, y, 2.6, 0, TAU); c.moveTo(x - 4, y + 10); c.quadraticCurveTo(x - 4, y + 4.4, x, y + 4.4); c.quadraticCurveTo(x + 4, y + 4.4, x + 4, y + 10); } },
  stairs: c => { c.moveTo(-9, 8); c.lineTo(-9, 3); c.lineTo(-3, 3); c.lineTo(-3, -2); c.lineTo(3, -2); c.lineTo(3, -7); c.lineTo(9, -7); c.lineTo(9, 8); c.closePath(); }
};
const AGEICON = [[], ["bath", "tools", "bed"], ["eye", "leaf", "tooth"], ["book", "home", "jar"], ["ship", "drop", "moon"], ["lens", "tooth", "heart"], ["drop", "moon", "bed"], ["bulb", "hand", "crib"], ["lungs", "wheel", "heart"], ["dna", "home", "ear"], ["leaf", "bot", "moon"], ["star", "world", "ship"]];
function glyph(c, id, x, y, s, col, w = 1.8) { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); G[id](c); c.lineWidth = w; c.lineCap = c.lineJoin = "round"; c.strokeStyle = col; c.stroke(); c.restore(); }
// painted pictures for the points you can buy
const PIC = {
  helper: c => { c.scale(1.45, 1.45); c.translate(-.6, 47); figure(c, WHO.helperA, "stand", 0); },
  mat: c => { c.scale(.5, .8); c.translate(0, 2); const s = S.mat(""); put(c, s, 0, 0); },
  runner: c => { c.scale(1, 1); c.translate(4, 44); figure(c, WHO.runner, "walk", .2); },
  herbs: c => { for (const [i, x] of [[0, -8], [2, 8], [0, 0]]) put(c, S.hang(i), x, x ? -15 : -18, .82); },
  train: c => { c.scale(1.08, 1.08); c.translate(-8, 47); figure(c, WHO.helperC, "stand", 0); c.translate(19, 3); figure(c, Object.assign({}, WHO.helperB, { sash: 1 }), "stand", 0); },
  fire: c => flame(c, 0, 12, 1.05, 1.3), era: c => { c.fillStyle = "#FFC98A"; c.beginPath(); c.arc(0, 5, 9, PI, 0); c.fill(); for (let i = 0; i < 7; i++) { const a = PI + i * PI / 6; ln(c, [cos(a) * 12, 5 + sin(a) * 12, cos(a) * 17, 5 + sin(a) * 17], 2, "#FFC98A"); } ln(c, [-17, 6, 17, 6], 2.4, "#FF8F70"); },
  drain: c => put(c, S.drain(), 0, 6, .46), stall: c => put(c, S.stall(""), 0, 16, .4),
  upper: c => { const f = typeof sim !== "undefined" && sim.path === "herb"; rr(c, -13, -1, 26, 14, 1.5, f ? rd2 : cl2); rr(c, -9, -12, 18, 11, 1.5, f ? "#cc8660" : "#f3e2c0"); c.fillStyle = f ? "#5f8a38" : "#2f86a0"; c.fillRect(-14, -3, 28, 3); c.fillRect(-10, -14, 20, 3); for (const x of [-7, 1, 8]) rr(c, x - 2, 4, 4.6, 9, 2, "#7a4030"); for (const x of [-4, 4]) rr(c, x - 1.8, -8, 3.6, 6, 1.6, "#ffb765"); }
};
function flame(c, x, y, s, t, kind = 0) {
  const tongue = (w, h, col, ph) => {
    const a = sin(t * 5.1 + ph) * w * .16 + sin(t * 8.7 + ph * 2) * w * .08, b = sin(t * 6.3 + ph * 3) * w * .2, k = 1 + .1 * sin(t * 9 + ph) + .06 * sin(t * 14.3 + ph);
    c.beginPath(); c.moveTo(x - w * .5, y - h * .1); c.bezierCurveTo(x - w * .78, y - h * .42, x - w * .22 + a, y - h * .55 * k, x + b - w * .1, y - h * 1.02 * k); c.bezierCurveTo(x + w * .2 + b * .4, y - h * .72 * k, x + w * .1 + a, y - h * .6, x + w * .32 + a * .8, y - h * .66 * k); c.bezierCurveTo(x + w * .34, y - h * .5, x + w * .8, y - h * .38, x + w * .48, y - h * .08); c.quadraticCurveTo(x, y + h * .1, x - w * .5, y - h * .1); c.fillStyle = col; c.fill();
  };
  tongue(20 * s, 36 * s, lin(c, 0, y - 36 * s, 0, y, ["rgba(226,70,28,.15)", "rgba(240,96,34,.9)", "#d9481e"]), 0);
  tongue(14.5 * s, 27 * s, lin(c, 0, y - 28 * s, 0, y, ["rgba(255,150,50,.5)", "#ffa338", "#ff7a28"]), 1.7);
  tongue(8.6 * s, 17 * s, lin(c, 0, y - 18 * s, 0, y, ["#ffd66a", "#fff0ae", "#ffcf5c"]), 3.1);
}
