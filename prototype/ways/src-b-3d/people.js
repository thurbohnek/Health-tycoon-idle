// People: sculpted meshes with 11 bones. Poses are hand and foot targets, solved with two-bone IK,
// so any two poses can blend. Blender space inside (Z up, front -Y); the mesh turns it to three.
import * as THREE from 'three';
import { GEO, M, clamp, lerp } from './gfx.js';
const D = Math.PI / 180, K = ['pelvis', 'pel', 'chest', 'head', 'hl', 'hr', 'fl', 'fr', 'el', 'er', 'kl', 'kr'];
const BONES = [['hips', 'pelvis'], ['chest', 'belly'], ['head', 'neck'], ['arm_l', 'sh_l', 'el_l'], ['fore_l', 'el_l', 'wr_l'], ['leg_l', 'hip_l', 'kn_l'], ['shin_l', 'kn_l', 'an_l'], ['arm_r', 'sh_r', 'el_r'], ['fore_r', 'el_r', 'wr_r'], ['leg_r', 'hip_r', 'kn_r'], ['shin_r', 'kn_r', 'an_r']];
const mk = o => { const a = new Float32Array(36); K.forEach((k, i) => a.set(o[k], i * 3)); return a; };
const STAND = { pelvis: [0, 0, .635], pel: [0, 0, 0], chest: [2, 0, 0], head: [-2, 0, 0], hl: [.265, -.03, .63], hr: [-.265, -.03, .63], fl: [.10, 0, .065], fr: [-.10, 0, .065], el: [.3, 1, 0], er: [-.3, 1, 0], kl: [.1, -1, 0], kr: [-.1, -1, 0] };
const KNEEL = { ...STAND, pelvis: [0, .06, .215], pel: [4, 0, 0], chest: [6, 0, 0], head: [6, 0, 0], fl: [.09, .12, .05], fr: [-.09, .12, .05], kl: [.25, -1, -.6], kr: [-.25, -1, -.6], hl: [.12, -.24, .24], hr: [-.12, -.24, .24] };
const P0 = {
  stand: STAND, rest: { ...STAND, hl: [.33, -.02, .67], hr: [-.33, -.02, .67] },
  arm: { ...STAND, hl: [-.10, -.19, .86], hr: [-.03, -.24, .82], chest: [12, 4, 0], head: [14, 8, 8] },
  belly: { ...STAND, hl: [.06, -.22, .76], hr: [-.06, -.22, .80], chest: [22, 0, 0], head: [6, 6, 0], pel: [6, 0, 0] },
  tooth: { ...STAND, hl: [.17, -.17, 1.21], el: [.7, -.3, -.8], head: [10, 14, 0], chest: [10, 0, 0] },
  tired: { ...STAND, pel: [8, 0, 0], chest: [24, 0, 0], head: [16, 4, 0], hl: [.22, -.24, .60], hr: [-.22, -.22, .60], pelvis: [0, .02, .60] },
  carry: { ...STAND, hl: [.15, -.30, .80], hr: [-.15, -.30, .80], chest: [-3, 0, 0], el: [.7, .8, -.3], er: [-.7, .8, -.3] },
  hold: { ...STAND, hl: [.10, -.34, .98], hr: [-.10, -.34, .98], chest: [-2, 0, 0], el: [.8, .6, -.4], er: [-.8, .6, -.4], head: [4, 0, 0] },
  reach: { ...STAND, hl: [.17, -.46, .86], hr: [-.17, -.44, .82], chest: [20, 0, 0], head: [6, 0, 0], pel: [8, 0, 0] },
  wave: { ...STAND, hr: [-.40, -.12, 1.36], er: [-1, 0, -.8], head: [-4, -4, 0] },
  cheer: { ...STAND, hr: [-.34, -.10, 1.50], er: [-1, 0, -.4], hl: [.34, -.10, 1.50], el: [1, 0, -.4], head: [-10, 0, 0] },
  talk: { ...STAND, hl: [.26, -.34, .98], el: [.8, .5, -.3], hr: [-.12, -.26, .78], er: [-.7, .7, -.3] },
  kneel: KNEEL, care: { ...KNEEL, pelvis: [0, .03, .27], pel: [10, 0, 0], chest: [14, 0, 0], head: [10, 0, 0], hl: [.085, -.46, .52], hr: [-.075, -.44, .50] },
  sit: { ...STAND, pelvis: [0, .06, .115], pel: [-4, 0, 0], chest: [12, 0, 0], head: [2, 0, 0], fl: [0, -.12, .035], fr: [.07, -.29, .055], kl: [1, -.3, .25], kr: [-1, -.3, .25], hl: [.13, -.20, .26], hr: [-.13, -.20, .26] },
  soak: { ...STAND, hl: [.36, -.20, .66], hr: [-.36, -.20, .66], el: [.8, .8, 0], er: [-.8, .8, 0], head: [-10, 0, 0], chest: [-4, 0, 0] },
  jug: { ...STAND, hl: [.13, -.24, .72], hr: [-.13, -.24, .92], el: [.8, .6, -.2], er: [-.8, .6, -.2], chest: [-2, 0, 0] },
};
export const POSE = Object.fromEntries(Object.entries(P0).map(([k, v]) => [k, mk(v)]));
const NEED = ['belly', 'tooth', 'arm', 'tired'];
export const needPose = i => POSE[NEED[i]];

// tiny maths, row-major 3x3
const V = (a, b, c) => [a, b, c], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(a[0], a[1], a[2]);
const nrm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const mv = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
const mm = (a, b) => { const o = new Array(9); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]; return o; };
const tr = a => [a[0], a[3], a[6], a[1], a[4], a[7], a[2], a[5], a[8]];
function rot(x, y, z) { const a = Math.cos(x * D), b = Math.sin(x * D), c = Math.cos(y * D), d = Math.sin(y * D), e = Math.cos(z * D), f = Math.sin(z * D); return mm([e, -f, 0, f, e, 0, 0, 0, 1], mm([c, 0, d, 0, 1, 0, -d, 0, c], [1, 0, 0, 0, a, -b, 0, b, a])); }
function aim(u, v) { const c = dot(u, v), x = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const k = 1 / (1 + Math.max(c, -.98)); return [c + x[0] * x[0] * k, x[0] * x[1] * k - x[2], x[0] * x[2] * k + x[1], x[1] * x[0] * k + x[2], c + x[1] * x[1] * k, x[1] * x[2] * k - x[0], x[2] * x[0] * k - x[1], x[2] * x[1] * k + x[0], c + x[2] * x[2] * k]; }
function ik(a, t, l1, l2, h) { const d = sub(t, a); let L = len(d) + 1e-9; const n = mul(d, 1 / L); L = Math.min(Math.max(L, Math.abs(l1 - l2) + 1e-3), (l1 + l2) * .995); const c = (l1 * l1 + L * L - l2 * l2) / (2 * L), s = Math.sqrt(Math.max(l1 * l1 - c * c, 0)), q = nrm(sub(h, mul(n, dot(h, n)))); return [add(add(a, mul(n, c)), mul(q, s)), add(a, mul(n, L))]; }
function skeleton(B, P, J = {}) {
  const u = B.h / 1.62, g = i => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], pel = g(1), c = g(2), h = g(3), st = B.stoop, Rp = rot(...pel), Rm = mm(Rp, rot(c[0] * .5 + st * .5, c[1] * .5, c[2] * .5)), Rc = mm(Rp, rot(c[0] + st, c[1], c[2])), Rh = mm(Rc, rot(h[0] - st * .7, h[1], h[2])), hs = u * B.head;
  const p = mul(g(0), u); J.pelvis = p; J.belly = add(p, mul(mv(Rm, [0, -.005, .13]), u)); const ch = add(add(p, mul(mv(Rm, [0, 0, .14]), u)), mul(mv(Rc, [0, .005, .135]), u)); J.chest = ch; J.neck = add(ch, mul(mv(Rc, [0, .01, .185]), u));
  const mid = Rc.map((x, i) => (x + Rh[i]) / 2); J.head = add(add(J.neck, mul(mv(mid, [0, -.015, .10]), u)), mul(mv(Rh, [0, -.005, .205]), hs)); J.Rp = Rp; J.Rc = Rc; J.Rh = Rh; J.u = u;
  let i = 0; for (const [s, sg] of [['l', 1], ['r', -1]]) {
    J['sh_' + s] = add(ch, mul(mv(Rc, [sg * .168 * B.sh, .005, .135]), u)); J['hip_' + s] = add(p, mul(mv(Rp, [sg * .083 * B.hip, 0, 0]), u));
    const [k, a] = ik(J['hip_' + s], mul(g(6 + i), u), .30 * u, .285 * u, g(10 + i)); J['kn_' + s] = k; J['an_' + s] = a;
    const [e, w] = ik(J['sh_' + s], mul(g(4 + i), u), .235 * u, .225 * u, g(8 + i)); J['el_' + s] = e; J['wr_' + s] = w; i++;
  }
  return J;
}
const REST = {};
function restOf(name) { return REST[name] ||= (() => { const J = skeleton(GEO[name].body, POSE.rest); J.tRp = tr(J.Rp); J.tRc = tr(J.Rc); J.tRh = tr(J.Rh); for (const [n, a, b] of BONES) if (b) J['d_' + n] = nrm(sub(J[b], J[a])); return J; })(); }

class Sk extends THREE.Skeleton { constructor() { const b = Array.from({ length: 11 }, () => new THREE.Bone()); super(b, b.map(() => new THREE.Matrix4())); } update() { if (this.boneTexture) this.boneTexture.needsUpdate = true; } }
const RX = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2), RY = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);

export class Person {
  constructor(name, scale = 1.14) {
    this.name = name; this.B = GEO[name].body; this.rest = restOf(name); this.scale = scale;
    const mesh = this.mesh = new THREE.SkinnedMesh(GEO[name].parts[0].g, M.skin); mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.bindMode = 'detached';
    this.sk = new Sk(); mesh.bind(this.sk, new THREE.Matrix4()); mesh.bindMatrixInverse.identity(); this.sk.boneMatrices.fill(0);
    this.cur = POSE.stand.slice(); this.tgt = POSE.stand.slice(); this.J = {}; this.ph = Math.random(); this.sp = 0; this.x = 0; this.y = 0; this.z = 0; this.dir = 0; this.seed = Math.random() * 99; this.att = []; this.fresh = true;
  }
  attach(obj, joint, off, fn) { this.att.push({ obj, joint, off, fn }); return obj; }
  // base: legs/body pose, upper: optional pose for arms+trunk, sp: speed in m/s
  pose(base, upper, sp, t, dt, o = {}) {
    const T = this.tgt; T.set(base); const u = this.B.h / 1.62 * this.scale;
    if (upper) for (let i = 3; i < 18; i++) T[i] = upper[i]; if (upper) for (let i = 24; i < 30; i++) T[i] = upper[i];
    this.sp = lerp(this.sp, sp, Math.min(1, dt * 12)); const s = this.sp;
    const walk = clamp(s / .8);
    if (walk > .02) {
      const st = clamp(.13 + s * .075, .1, .40) * (o.limp ? .75 : 1); this.ph = (this.ph + dt * s / (4 * st * u)) % 1; const a = Math.sin(this.ph * 6.2832), b = Math.cos(this.ph * 6.2832), run = clamp((s - 1.6) / 2);
      const lift = .07 + .07 * run, L = [[0, lerp(T[0], 0, walk)], [1, lerp(T[1], 0, walk)]]; for (const [i, v] of L) T[i] = v;
      T[2] = lerp(T[2], .612 - .02 * run + (.014 + .03 * run) * Math.abs(b), walk);
      T[3] += walk * (3 + 6 * run); T[5] += 6 * a * walk; T[8] -= 12 * a * walk; T[11] += 6 * a * walk; T[4] += walk * 3 * a * (o.limp ? 2 : .6); T[9] -= walk * 5 * run;
      T[18] = lerp(T[18], .075, walk); T[19] = lerp(T[19], -st * a, walk); T[20] = lerp(T[20], .065 + lift * Math.max(0, b), walk);
      T[21] = lerp(T[21], -.075, walk); T[22] = lerp(T[22], st * a, walk); T[23] = lerp(T[23], .065 + lift * Math.max(0, -b), walk);
      for (let i = 30; i < 36; i++) T[i] = lerp(T[i], POSE.stand[i], walk);
      if (!upper) { T[13] += walk * (st * .85 * a - .05); T[14] += walk * (.04 + .16 * run) * (.5 + .5 * Math.abs(a)); T[16] += walk * (-st * .85 * a - .05); T[17] += walk * (.04 + .16 * run) * (.5 + .5 * Math.abs(a)); }
      this.step = Math.floor(this.ph * 2);
    }
    // breath and small looks
    const br = Math.sin(t * 1.9 + this.seed); T[6] += 1.3 * br; T[2] += .003 * br; if (s < .3) { T[11] += (o.look ?? 14) * Math.sin(t * .43 + this.seed * 3) * Math.max(0, Math.sin(t * .27 + this.seed)); T[1] += 0; T[0] += .008 * Math.sin(t * .8 + this.seed); }
    if (o.work) { const w = Math.sin(t * 5 + this.seed); T[13] += .03 * w; T[14] += .03 * Math.cos(t * 5 + this.seed); T[17] -= .035 * w; T[6] += 1.6 * w; T[9] += 3 * Math.sin(t * 2.5); }
    if (o.bounce) { T[2] += Math.abs(Math.sin(t * 9 + this.seed)) * .05 * o.bounce; }
    if (o.wave) { T[15] += .07 * Math.sin(t * 9); }
    const k = this.fresh ? 1 : 1 - Math.exp(-dt * (walk > .4 ? 26 : o.fast || 9)); this.fresh = false; const Cc = this.cur; for (let i = 0; i < 36; i++) Cc[i] += (T[i] - Cc[i]) * k;
  }
  place(x, y, z, dir, dt, turn = 11) {
    let d = dir - this.dir; d = Math.atan2(Math.sin(d), Math.cos(d)); this.dir += d * (dt < 0 ? 1 : 1 - Math.exp(-dt * turn)); this.x = x; this.y = y; this.z = z;
    const m = this.mesh; m.position.set(x, y, z); m.quaternion.setFromAxisAngle(Y, this.dir).multiply(RX); m.scale.setScalar(this.scale); this.solve(); m.updateMatrixWorld(true);
    for (const a of this.att) { const w = this.world(a.joint, a.off); a.obj.position.copy(w); a.obj.rotation.set(0, this.dir, 0); if (a.fn) a.fn(a.obj, this); }
  }
  solve() {
    const J = skeleton(this.B, this.cur, this.J), R = this.rest, bm = this.sk.boneMatrices; const H = mm(J.Rp, R.tRp), Cc = mm(J.Rc, R.tRc), Hd = mm(J.Rh, R.tRh); let last = null; this.Hd = Hd; this.Cc = Cc;
    BONES.forEach(([n, a, b], i) => {
      let r; if (i === 0) r = H; else if (i === 1) r = Cc; else if (i === 2) r = Hd; else { const par = n[0] === 'a' ? Cc : n[0] === 'l' ? H : last; r = mm(aim(mv(par, R['d_' + n]), nrm(sub(J[b], J[a]))), par); last = r; }
      const q = R[a], p = J[a], tq = mv(r, q), o = i * 16; bm[o] = r[0]; bm[o + 1] = r[3]; bm[o + 2] = r[6]; bm[o + 3] = 0; bm[o + 4] = r[1]; bm[o + 5] = r[4]; bm[o + 6] = r[7]; bm[o + 7] = 0; bm[o + 8] = r[2]; bm[o + 9] = r[5]; bm[o + 10] = r[8]; bm[o + 11] = 0; bm[o + 12] = p[0] - tq[0]; bm[o + 13] = p[1] - tq[1]; bm[o + 14] = p[2] - tq[2]; bm[o + 15] = 1;
    });
  }
  // joint in world space; off in the person's own frame (x right, y up, z forward), metres
  world(j, off, out = new THREE.Vector3()) {
    let p; if (j === 'hands') { const a = this.J.wr_l, b = this.J.wr_r; p = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]; } else p = this.J[j];
    out.set(p[0] + (off ? off[0] : 0), p[2] + (off ? off[1] : 0), -p[1] + (off ? off[2] : 0)).multiplyScalar(this.scale); out.applyAxisAngle(Y, this.dir); out.x += this.x; out.y += this.y; out.z += this.z; return out;
  }
  dispose() { this.sk.dispose(); }
}
