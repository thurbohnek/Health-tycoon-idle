/* ===== numbers shared by the rules and the drawing (no browser needed) ===== */
const M = 56, MY = 52;                      // world pixels per metre, across and into the scene
const TAU = Math.PI * 2, PI = Math.PI;
const { sin, cos, abs, min, max, floor, hypot, sqrt } = Math;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const backOut = t => { t = clamp(t); const c = 1.9, u = t - 1; return 1 + (c + 1) * u * u * u + c * u * u; };
function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
