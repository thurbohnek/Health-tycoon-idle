// The place itself: land, sky, props, both houses, both towns and how they grow.
import * as THREE from 'three';
import { C, U, GU, WU, M, clamp, lerp, smooth, patch, model, GEO, groundMat, makeSky, waterMat, flameMat, glowMat, flatGlow, Particles, Signs } from './gfx.js';
import { L } from './sim.js';
export const X = x => x - 5, Z = y => y - 9;
let rs = 5; export const R = () => (rs = (rs * 16807) % 2147483647) / 2147483647;
const rr = (a, b) => a + (b - a) * R();

// height of the land
const N2 = (() => { const p = Array.from({ length: 512 }, R); const h = (i, j) => p[((i * 73 + j * 151) % 512 + 512) % 512]; return (x, y) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return lerp(lerp(h(i, j), h(i + 1, j), u), lerp(h(i, j + 1), h(i + 1, j + 1), u), v); }; })();
export function H(x, z) {
  const dx = Math.max(0, Math.abs(x) - 9.5), dz = Math.max(0, -z - 10.5); let m = clamp(Math.hypot(dx * .7, dz) / 13); m = m * m * (3 - 2 * m);
  const far = clamp((-z - 14) / 70); const w = N2(x * .05 + 3, z * .07) * 2 - 1;
  const ridge = 1 - Math.abs(Math.sin(z * .13 + x * .035 + w * 1.9)); // long crests
  let h = m * (.5 + 1.5 * ridge * ridge * (1 + far * 2.2) + far * 5.5 * N2(x * .028, z * .02) + 1.1 * N2(x * .09, z * .09));
  h *= 1 - .75 * Math.exp(-Math.pow((x + 6.4 + (z + 14) * -.22) / 3.2, 2)) * clamp((z + 30) / 10) * .6; // the saddle where the path comes over
  return h + (N2(x * .5, z * .5) - .5) * .05 * (1 - m * .5);
}

function landMesh() {
  const nx = 96, nz = 118, pos = [], idx = [];
  for (let j = 0; j <= nz; j++) { const v = j / nz, z = 11 - 24 * v - 118 * Math.pow(v, 3.2); for (let i = 0; i <= nx; i++) { const u = i / nx * 2 - 1, x = 15 * u + (Math.sign(u) * Math.pow(Math.abs(u), 3)) * 68; pos.push(x, H(x, z), z); } }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, groundMat()); m.receiveShadow = true; m.frustumCulled = false; return m;
}

// flat water shape with distance-to-edge for depth and foam
export function poolGeo(a, b, seed, inset = .06, rings = 9, seg = 64) {
  const pos = [], ed = [], uv = [], idx = []; const pw = v => Math.sign(v) * Math.pow(Math.abs(v), .82);
  for (let r = 0; r <= rings; r++) for (let i = 0; i <= seg; i++) { const q = r / rings, t = i / seg * Math.PI * 2, x = pw(Math.cos(t)) * (a - inset) * (1 + .05 * Math.sin(3 * t + seed)) * q, y = pw(Math.sin(t)) * (b - inset) * (1 + .05 * Math.cos(2 * t + seed)) * q; pos.push(x, 0, -y); ed.push((1 - q) * Math.min(a, b)); uv.push(x, y); }
  for (let r = 0; r < rings; r++) for (let i = 0; i < seg; i++) { const p = r * (seg + 1) + i, q = p + seg + 1; idx.push(p, q, p + 1, p + 1, q, q + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('edge', new THREE.Float32BufferAttribute(ed, 1)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
}
export function ribbonGeo(pts, w, lift = .05, n = 60) {
  const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(X(p[0]), 0, Z(p[1])))), pos = [], ed = [], uv = [], idx = [], S = 6; let l = 0, last = null;
  for (let i = 0; i <= n; i++) { const p = c.getPoint(i / n), t = c.getTangent(i / n); if (last) l += p.distanceTo(last); last = p; const ww = (typeof w === 'function' ? w(i / n) : w) * (1 + .12 * Math.sin(i * .9)); for (let j = 0; j <= S; j++) { const q = j / S * 2 - 1, x = p.x - t.z * q * ww, z = p.z + t.x * q * ww; pos.push(x, H(x, z) + lift, z); ed.push((1 - Math.abs(q)) * ww); uv.push(q * ww, l); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < S; j++) { const a = i * (S + 1) + j, b = a + S + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('edge', new THREE.Float32BufferAttribute(ed, 1)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.userData.curve = c; return g;
}
const STREAM = [[3.6, -17], [2.6, -10], [3.2, -5], [4.2, -1.6], [4.6, 1.5]];
const DRY = [[3.6, -17], [2.6, -10], [3.0, -5], [3.1, -1.6], [3.2, 1.6], [2.9, 3.2]];

function matTexture() { // woven mat, drawn here
  const c = document.createElement('canvas'); c.width = 256; c.height = 160; const x = c.getContext('2d'); x.fillStyle = '#C9A15E'; x.fillRect(0, 0, 256, 160);
  for (let j = 0; j < 27; j++) for (let i = 0; i < 43; i++) { const o = (i + j) % 2, k = .82 + R() * .3; x.fillStyle = o ? `rgb(${226 * k},${188 * k},${120 * k})` : `rgb(${184 * k},${138 * k},${78 * k})`; x.fillRect(i * 6 + .5, j * 6 + (o ? .5 : 1.5), 5.4, o ? 5 : 3.6); }
  for (const [a, w, col] of [[14, 12, '#A6452E'], [32, 5, '#2F6F7C'], [230, 12, '#A6452E'], [219, 5, '#2F6F7C']]) { x.globalAlpha = .82; x.fillStyle = col; x.fillRect(a, 0, w, 160); } x.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

export class World {
  constructor(scene) {
    this.scene = scene; this.root = new THREE.Group(); scene.add(this.root); this.t = 0; this.groups = {}; this.rising = []; this.sims = null;
    this.sky = makeSky(); scene.add(this.sky);
    const sun = this.sun = new THREE.DirectionalLight('#FFC58C', 3.2); sun.castShadow = true; sun.shadow.bias = -.0006; sun.shadow.normalBias = .035; sun.shadow.radius = 2.2; scene.add(sun, sun.target); this.setShadow(2048);
    this.hemi = new THREE.HemisphereLight('#BFD0E8', '#B9774C', 1.15); scene.add(this.hemi);
    this.fill = new THREE.DirectionalLight('#FFC7A0', .55); scene.add(this.fill, this.fill.target);
    this.fireL = new THREE.PointLight('#FF8A3C', 14, 13, 1.5); this.fireL.position.set(0, 1.0, .1); scene.add(this.fireL);
    this.emberL = new THREE.PointLight('#FF7A40', 0, 6, 1.5); scene.add(this.emberL);
    this.land = landMesh(); this.root.add(this.land); this.paintInit();
    this.parts = new Particles(); scene.add(this.parts.mesh); this.signs = new Signs(); scene.add(this.signs.mesh);
    this.build();
  }
  setShadow(n) { const s = this.sun.shadow; this.sun.castShadow = n > 0; if (n) { s.mapSize.set(n, n); if (s.map) { s.map.dispose(); s.map = null; } } this.range(this.sr || 11.5); }
  range(r) { this.sr = r; const c = this.sun.shadow.camera; c.left = -r; c.right = r; c.top = r * .9; c.bottom = -r * .9; c.near = 1; c.far = 70; c.updateProjectionMatrix(); }

  paintInit() { const c = this.pc = document.createElement('canvas'); c.width = 384; c.height = 448; this.px = c.getContext('2d'); const t = this.pt = new THREE.CanvasTexture(c); t.flipY = false; t.colorSpace = THREE.NoColorSpace; GU.tP.value = t; }
  blob(x, y, r, col, a = 1) { const c = this.px, k = 16, u = (X(x) + 12) * k, v = (Z(y) + 16) * k; const g = c.createRadialGradient(u, v, 0, u, v, r * k); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(.55, `rgba(${col},${a * .75})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(u - r * k, v - r * k, r * k * 2, r * k * 2); }
  repaint(st) {
    const c = this.px; c.globalCompositeOperation = 'source-over'; c.fillStyle = '#000'; c.fillRect(0, 0, 384, 448); c.globalCompositeOperation = 'lighter';
    const line = (pts, r, col, a, s = .5) => { const cv = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], 0, p[1]))); const l = cv.getLength(); for (let i = 0; i <= l / s; i++) { const p = cv.getPoint(i * s / l); this.blob(p.x, p.z, r, col, a); } };
    line(st.path === 'water' ? L.queueW : st.path ? L.queueH : L.queue0, .75, '0,255,0', .30);
    line([[4, 10.5], [3.8, 13], [3.8, 18]], .7, '0,255,0', .12); this.blob(5, 9, 2.1, '0,255,0', .5);
    if (!st.path) { for (const m of L.mats) this.blob(m.x, m.y, 1.4, '0,255,0', .30); line(DRY, 1.0, '110,60,0', .22); this.blob(8, 2.6, 2.2, '40,130,0', .5); }
    if (st.path === 'water') { line(STREAM, 1.5, '255,0,0', .34); this.blob(4.6, 3.6, 3.7, '255,0,0', .75); line(STREAM, 2.4, '0,0,120', .20); this.blob(1.9, 1.9, 1.7, '0,0,170', .6); this.blob(7.2, 2.2, 2.0, '0,0,200', .7); this.blob(6.9, 4.9, 1.0, '0,0,120', .5); }
    if (st.path === 'herb') { this.blob(5.2, 3.0, 4.2, '0,90,120', .6); this.blob(2.2, 3.0, 1.8, '0,0,220', .8); this.blob(8.6, 2.6, 2.6, '0,0,230', .85); this.blob(5.2, .6, 3.2, '0,0,220', .8); this.blob(9.4, 6.4, 1.6, '0,0,160', .6); this.blob(.2, 6.4, 1.3, '0,0,150', .6); }
    if (st.drain) { line([[6.8, 4.4], [8.2, 5.6], [9.3, 6.9]], 1.0, '200,0,40', .3); this.blob(9.3, 6.9, 1.7, '190,0,130', .8); }
    if (st.clay) { if (st.path === 'water') for (const p of [L.pool2, L.pool3]) this.blob(p.x, p.y, 2.3, '200,0,110', .8); else for (const q of [[8.8, 8.2], [1, 11], [9.6, 12], [2.2, 7.6], [7.4, 1.2]]) this.blob(q[0], q[1], 1.6, '0,0,190', .7); }
    this.pt.needsUpdate = true;
  }
  put(g, name, x, y, o = {}) { const m = model(name, { x: X(x), z: Z(y), h: (o.h || 0) + H(X(x), Z(y)) - .01, r: o.r || 0, s: o.s || 1, ...o.m }); this.groups[g] ||= this.root.add(new THREE.Group()) && (() => { const q = new THREE.Group(); q.name = g; this.root.add(q); return q; })(); this.groups[g].add(m); m.userData.s = o.s || 1; if (Z(y) < -13) m.children.forEach(c => c.castShadow = false); return m; }
  addTo(g, m) { this.groups[g] ||= (() => { const q = new THREE.Group(); q.name = g; this.root.add(q); return q; })(); this.groups[g].add(m); m.userData.s = 1; return m; }

  build() {
    const put = this.put.bind(this);
    this.small = [];
    // fire
    put('base', 'fire', 5, 9); const fg = this.flames = new THREE.Group(); fg.position.set(0, .16, 0); const pg = new THREE.PlaneGeometry(1.25, 1.5); pg.translate(0, .68, 0); this.flameM = [];
    for (const [dx, dz, s, k] of [[0, 0, 1, 0], [-.17, .07, .72, 2.1], [.18, .10, .66, 4.4]]) { const m = flameMat(); m.uniforms.uK.value = k; const f = new THREE.Mesh(pg, m); f.position.set(dx, 0, dz); f.userData.s = s; f.renderOrder = 5; fg.add(f); this.flameM.push(m); } this.root.add(fg);
    const gg = new THREE.PlaneGeometry(2, 2); this.glow = new THREE.Mesh(gg, glowMat('#FF9A4A', .5)); this.glow.position.set(0, .8, 0); this.root.add(this.glow);
    const lg = new THREE.PlaneGeometry(2, 2); lg.rotateX(-Math.PI / 2); this.pool = new THREE.Mesh(lg, flatGlow('#FF7E2E', .34)); this.pool.position.y = .05; this.root.add(this.pool);
    // props of the first camp
    put('camp', 'rack', L.rack.x, L.rack.y); put('base', 'stone', L.stone.x, L.stone.y, { r: .4 });
    put('camp', 'jug', 2.45, 7.95, { r: .5 }); put('camp', 'bowl', 4.0, 7.75); put('camp', 'pot', 6.05, 9.75, { s: 1.15 }); put('camp', 'basket', 9.35, 11.0); put('base', 'acacia', 10.9, 3.2, { r: 2.6, s: 1.15 });
    for (const [x, y, s, r] of [[-6, -13, 1.1, 0], [13.5, -17, 1.25, 1], [4.2, -30, 1.3, 2], [18, -9, 1, 3], [-12, -24, 1.3, 4], [8.8, -44, 1.5, 5]]) put('base', 'acacia', x, y, { s, r, m: { cast: false } });
    for (let i = 0; i < 40; i++) { const a = R() * 6.28, d = rr(5.5, 13), x = 5 + Math.cos(a) * d, y = 8 + Math.sin(a) * d * .95; if (y > 15.5 || (x < 2.4 && y < 9) || (y < 6 && x > 0 && x < 9.6)) continue; { const k = put('base', 'rock' + (i % 3), x, y, { r: R() * 6, s: rr(.5, 1.5) }); if (Math.hypot(x - 5, y - 9) < 9.8) this.small.push(k); } }
    // mats
    const mt = matTexture(), mg = new THREE.PlaneGeometry(1.75, 1.15, 14, 8); mg.rotateX(-Math.PI / 2); { const p = mg.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, .045 + .012 * Math.sin(p.getX(i) * 5) * Math.sin(p.getZ(i) * 7) + (Math.abs(p.getX(i)) > .8 ? .02 : 0)); mg.computeVertexNormals(); }
    this.mats = L.mats.map((m, i) => { const o = new THREE.Mesh(mg, patch(new THREE.MeshLambertMaterial({ map: mt }))); o.receiveShadow = true; o.castShadow = true; o.position.set(X(m.x), 0, Z(m.y)); o.rotation.y = i ? -.14 : .12; this.addTo('mats', o); return o; }); this.mats[1].visible = false;
    { const pts = []; for (let i = 0; i < 40; i++) { const t = i / 40 * 4, s = Math.floor(t), q = t - s; const [a, b] = [[-.87 + 1.74 * q, -.57], [.87, -.57 + 1.14 * q], [.87 - 1.74 * q, .57], [-.87, .57 - 1.14 * q]][s]; pts.push([a, b]); }
      const o = this.outline = new THREE.InstancedMesh(new THREE.BoxGeometry(.075, .02, .03), new THREE.MeshBasicMaterial({ color: '#FFF4E2', transparent: true, opacity: .75 }), 40), mm = new THREE.Matrix4(), e = new THREE.Euler(); pts.forEach(([a, b], i) => { e.set(0, i >= 10 && i < 20 || i >= 30 ? Math.PI / 2 : 0, 0); mm.makeRotationFromEuler(e); mm.setPosition(X(L.mats[1].x) + a, .05, Z(L.mats[1].y) + b); o.setMatrixAt(i, mm); }); this.root.add(o); }
    // herb bundles anywhere: rack, mats, hands
    const bp = GEO.bundle.parts; this.bundle = bp.map(p => { const m = new THREE.InstancedMesh(p.g, M[p.k], 48); m.castShadow = true; m.frustumCulled = false; this.root.add(m); return m; });
    // coins: copper discs with a pressed ring
    { const cg = new THREE.LatheGeometry([[0, .022], [.055, .022], [.062, .030], [.088, .030], [.096, .018], [.096, -.018], [.088, -.026], [0, -.026]].reverse().map(a => new THREE.Vector2(...a)), 18); cg.rotateX(Math.PI / 2); this.coins = new THREE.InstancedMesh(cg, patch(new THREE.MeshStandardMaterial({ color: '#E08A3C', roughness: .32, metalness: .35, emissive: '#7A3210', emissiveIntensity: .55 }), { rim: 2 }), 90); this.coins.castShadow = true; this.coins.frustumCulled = false; this.root.add(this.coins); }
    // soft contact shadow under feet
    { const g = new THREE.CircleGeometry(1, 18); g.rotateX(-Math.PI / 2); this.blobs = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, vertexShader: 'varying vec2 q; void main(){ q=position.xz; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 q; void main(){ float a=pow(max(1.-length(q),0.),1.2)*.50; gl_FragColor=vec4(.10,.035,.02,a); }' }), 60); this.blobs.frustumCulled = false; this.blobs.renderOrder = 1; this.root.add(this.blobs); }
    // footprints
    { const g = new THREE.PlaneGeometry(.17, .30); g.rotateX(-Math.PI / 2); g.setAttribute('aA', new THREE.InstancedBufferAttribute(new Float32Array(220), 1)); this.prints = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1, vertexShader: 'attribute float aA; varying float vA; varying vec2 q; void main(){ q=uv*2.-1.; vA=aA; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }', fragmentShader: 'varying float vA; varying vec2 q; void main(){ float r=length(q*vec2(1.+.25*q.y,1.)); float a=smoothstep(1.,.45,r); float l=smoothstep(-.2,-.9,q.y)*smoothstep(1.,.7,r); gl_FragColor=vec4(mix(vec3(.28,.13,.07),vec3(1.,.80,.55),l),(a*.42+l*.2)*vA); }' }), 220); this.prints.frustumCulled = false; this.pi = 0; this.pa = new Float32Array(220).fill(-99); this.root.add(this.prints); const z = new THREE.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < 220; i++) this.prints.setMatrixAt(i, z); }
    this.grass(); this.birds();
    // pad: twelve pebbles that light up one by one, and a warm heart
    { const g = this.pad = new THREE.Group(); const pb = GEO.rock0.parts[0].g; const im = this.pebbles = new THREE.InstancedMesh(pb, patch(new THREE.MeshLambertMaterial({ color: '#fff' }), { out: 'outgoingLight+=max(vColor.rgb-vec3(1.05),0.)*vec3(1.5,.62,.34);' }), 14); const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.2832 + Math.PI; e.set(0, a * 3, 0); q.setFromEuler(e); m.compose(new THREE.Vector3(Math.sin(a) * .74, .0, Math.cos(a) * .74 * .92), q, new THREE.Vector3(.52, .62, .52)); im.setMatrixAt(i, m); im.setColorAt(i, C('#fff')); } im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; g.add(im);
      const dg = new THREE.CircleGeometry(.66, 40); dg.rotateX(-Math.PI / 2); this.padM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, uniforms: { ...U, uP: { value: 0 }, uOn: { value: 0 }, uC: { value: C('#FF8F70') } }, vertexShader: 'varying vec2 q; void main(){ q=position.xz/.66; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 q; uniform float uP,uOn,uT; uniform vec3 uC; void main(){ float r=length(q); float f=smoothstep(uP+.03,uP-.03,r)*step(.001,uP); float pulse=.5+.5*sin(uT*3.2); float w=smoothstep(.10,.0,abs(r-fract(uT*.55)))*uOn*(1.-fract(uT*.55)); vec3 c=mix(vec3(.16,.08,.05),uC,.25+.55*uOn*(.6+.4*pulse)); c=mix(c,uC*1.35,f); c+=uC*w*.8; float a=mix(.42+.28*uOn,.95,f)*smoothstep(1.,.93,r); gl_FragColor=vec4(c,a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` }); const d = new THREE.Mesh(dg, this.padM); d.position.y = .045; d.renderOrder = 2; g.add(d); g.visible = false; this.root.add(g); }
    // floating pointer
    { const g = new THREE.ConeGeometry(.17, .34, 4); g.rotateX(Math.PI); g.rotateY(.785); this.arrow = new THREE.Mesh(g, patch(new THREE.MeshLambertMaterial({ color: '#FF8F70', emissive: '#FF6A45', emissiveIntensity: .6 }), { rim: 1.5 })); this.arrow.castShadow = true; this.root.add(this.arrow); }
    // ember
    this.ember = new THREE.Group(); { const e = new THREE.Mesh(new THREE.IcosahedronGeometry(.105, 2), new THREE.MeshBasicMaterial({ color: '#FFE0A0' })); const gl = new THREE.Mesh(gg, glowMat('#FF7038', 1.1)); gl.scale.setScalar(.75); this.ember.add(e, gl); this.ember.visible = false; this.root.add(this.ember); }
    // hold ring at a traveller
    { const g = new THREE.RingGeometry(.92, 1.12, 64); g.rotateX(-Math.PI / 2); const mk = () => { const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, uniforms: { ...U, uP: { value: 0 }, uC: { value: C('#fff') }, uA: { value: 1 } }, vertexShader: 'varying vec2 q; void main(){ q=position.xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 q; uniform float uP,uT,uA; uniform vec3 uC; void main(){ float a=fract(atan(q.x,-q.y)/6.28318); float on=step(a,uP); float r=length(q); float e=smoothstep(.92,.95,r)*smoothstep(1.12,1.09,r); gl_FragColor=vec4(mix(uC*.9,vec3(1.,.95,.85),on),e*uA*mix(.45+.2*sin(uT*3.),1.,on)); }' })); m.position.y = .06; m.renderOrder = 3; this.root.add(m); return m; }; this.ringW = mk(); this.ringH = mk(); this.ringW.position.x = X(L.travW.x); this.ringW.position.z = Z(L.travW.y); this.ringH.position.x = X(L.travH.x); this.ringH.position.z = Z(L.travH.y); this.ringW.material.uniforms.uC.value = C('#59C3DE'); this.ringH.material.uniforms.uC.value = C('#A9D85A'); }
    // the light wall of the new era
    { const g = new THREE.CylinderGeometry(1, 1, 1, 72, 1, true); g.translate(0, .5, 0); this.wall = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { ...U, uA: { value: 0 } }, vertexShader: 'varying vec2 q; void main(){ q=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 q; uniform float uA,uT; uniform sampler2D tN; void main(){ float n=texture2D(tN,vec2(q.x*9.,q.y*.35-uT*.45)).r; float a=pow(1.-q.y,2.4)*(.35+1.1*n)*uA; gl_FragColor=vec4(vec3(1.,.62,.30)*a,1.); }' })); this.wall.visible = false; this.wall.renderOrder = 12; this.root.add(this.wall); }
    this.lightsFar = { water: this.farLight('#8FE3F5'), herb: this.farLight('#C9F07A') };
  }
  farLight(col) { const g = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), glowMat(col, 0)); g.scale.setScalar(3.4); g.renderOrder = 4; this.root.add(g); return g; }
  grass() {
    const g = new THREE.BufferGeometry(), pos = [], col = [], idx = []; for (let b = 0; b < 7; b++) { const a = b * .9, r = .05 + .02 * b, h = .28 + .10 * ((b * 5) % 4) / 3, lx = Math.cos(a) * .16, lz = Math.sin(a) * .16, px = Math.cos(a) * r, pz = Math.sin(a) * r, w = .018, k = pos.length / 3; pos.push(px - w, 0, pz, px + w, 0, pz, px + lx * .4 - w * .7, h * .6, pz + lz * .4, px + lx * .4 + w * .7, h * .6, pz + lz * .4, px + lx, h, pz + lz); for (const q of [0, 0, .6, .6, 1]) col.push(lerp(.20, .66, q), lerp(.19, .52, q), lerp(.06, .20, q)); idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2, k + 2, k + 3, k + 4); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setIndex(idx);
    const mat = patch(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), { uniforms: { uPave: GU.uPave }, vpars: 'uniform float uPave;', rim: .3, thru: .8, vert: '{ vec4 w0=instanceMatrix*vec4(0.,0.,0.,1.); if(length(w0.xz)<uPave&&w0.z>-1.&&abs(w0.x)<8.) transformed*=0.; } { vec4 w0=instanceMatrix*vec4(0.,0.,0.,1.); float k=transformed.y*transformed.y*1.6*uWind; transformed.x+=k*(sin(uT*1.9+w0.x*.8+w0.z*.5)+.45*sin(uT*4.3+w0.x*3.)+.5); transformed.z+=k*.35*sin(uT*2.3+w0.z); }' });
    this.grassM = {}; const mk = (key, list) => { const m = new THREE.InstancedMesh(g, mat, list.length), mm = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); list.forEach(([x, y, s, c], i) => { e.set(0, R() * 6, 0); q.setFromEuler(e); const xx = X(x), zz = Z(y); mm.compose(new THREE.Vector3(xx, H(xx, zz) - .01, zz), q, new THREE.Vector3(s, s * rr(.8, 1.3), s)); m.setMatrixAt(i, mm); m.setColorAt(i, C(c)); }); m.frustumCulled = false; m.receiveShadow = true; this.root.add(m); this.grassM[key] = m; m.visible = key === 'dry'; };
    const dry = []; for (let i = 0; i < 46; i++) { const a = R() * 6.28, d = rr(6, 15), cx = 5 + Math.cos(a) * d, cy = 6 + Math.sin(a) * d; if (cy > 15 || (cx < 2.2 && cy < 9.4) || (cx > -.5 && cx < 9.8 && cy > .6 && cy < 13.5)) continue; const n = 2 + R() * 6; for (let j = 0; j < n; j++) dry.push([cx + rr(-.5, .5), cy + rr(-.4, .4), rr(.7, 1.6), ['#fff', '#F2D9A0', '#D9C48A'][j % 3]]); } mk('dry', dry);
    const w = [], cv = new THREE.CatmullRomCurve3(STREAM.map(p => new THREE.Vector3(p[0], 0, p[1]))); for (let i = 0; i < 230; i++) { const q = R(), p = cv.getPoint(q), s = R() < .5 ? -1 : 1; const x = p.x + s * rr(.55, 1.5), y = p.z; if (y > .9) continue; w.push([x, y, rr(.9, 2.1), ['#8FC25A', '#6FA84A', '#B8D872'][i % 3]]); } for (let i = 0; i < 70; i++) { const a = rr(0, 6.28), x = 4.6 + Math.cos(a) * rr(2.75, 3.3), y = 3.4 + Math.sin(a) * rr(1.8, 2.2); if (x < 2.6 || y > 4.5) continue; w.push([x, y, rr(.8, 1.7), ['#8FC25A', '#6FA84A', '#B8D872'][i % 3]]); } mk('water', w);
    const h = []; for (let i = 0; i < 300; i++) { const [cx, cy, r] = [[8.6, 2.4, 1.7], [2.0, 2.6, .9], [5.2, .4, 2.6], [9.6, 6.2, 1.0], [.1, 6.5, .9]][i % 5]; const a = R() * 6.28, d = Math.sqrt(R()) * r; const x = cx + Math.cos(a) * d * 1.2, y = cy + Math.sin(a) * d; if (y > 1.4 && y < 5.6 && x > 2.7 && x < 7.7) continue; if (x < 1.7 && y < 5.5) continue; h.push([x, y, rr(.8, 1.7), ['#7DB04A', '#5F9440', '#A8CC62'][i % 3]]); } mk('herb', h);
  }
  birds() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .16, 0, 0, -.16, 1, 0, -.1, 0, 0, .16, 0, 0, -.16, -1, 0, -.1], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(new Array(18).fill(0).map((_, i) => i % 3 === 1 ? 1 : 0), 3)); this.bird = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, uniforms: U, vertexShader: 'uniform float uT; void main(){ vec4 o=instanceMatrix*vec4(0.,0.,0.,1.); vec3 p=position; p.y+=abs(p.x)*(.15+.55*sin(uT*7.+o.x*2.)); gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.); }', fragmentShader: 'void main(){ gl_FragColor=vec4(.20,.11,.10,.62); }' }), 9); this.bird.frustumCulled = false; this.root.add(this.bird); }

  // ---- buildings of each road
  makeHouse(path) {
    if (this.groups[path]) return; const put = this.put.bind(this), g = path;
    if (path === 'water') {
      const P = L.pool; put(g, 'pool', P.x, P.y, { h: -.02 }); put(g, 'waterwall', P.x, 1.75);
      for (let i = 0; i < 7; i++) put(g, 'step', 2.5 + i * .62 + (i % 2) * .1, 5.55 + Math.sin(i * 1.3) * .22, { r: i * 1.7, s: rr(.85, 1.15) });
      put(g, 'jug', 7.15, 3.0, { r: 2 }); put(g, 'jug', 1.75, 2.9, { r: 1, s: 1.2 }); put(g, 'pot', 7.35, 3.4, { s: 1.1 }); put(g, 'sail', 7.0, 3.1, { r: -.35, s: .92 });
      const w = this.waterMain = new THREE.Mesh(poolGeo(P.a, P.b, 1), waterMat()); w.position.set(X(P.x), .15, Z(P.y)); w.userData.water = 1; w.renderOrder = 2; this.addTo(g, w);
      const s = new THREE.Mesh(ribbonGeo(STREAM, q => .5 + .25 * (1 - q)), waterMat({ fy: -.32, foam: .4 })); s.userData.water = 1; s.renderOrder = 2; this.addTo(g, s); this.stream = s;
      const f = new THREE.PlaneGeometry(.30, 1, 3, 10); { const p = f.attributes.position; for (let i = 0; i < p.count; i++) { const v = .5 - p.getY(i); p.setZ(i, .62 * Math.sqrt(v)); p.setY(i, 1.42 - 1.28 * v); } f.setAttribute('edge', new THREE.Float32BufferAttribute(new Array(p.count).fill(.24), 1)); f.computeVertexNormals(); }
      const fm = new THREE.Mesh(f, waterMat({ fy: .9, fall: 1.2 })); fm.position.set(X(P.x), 0, Z(1.75) + .55); fm.userData.water = 1; fm.renderOrder = 3; this.addTo(g, fm); this.fall = [X(P.x), .18, Z(1.75) + 1.2];
      this.ducks = [0, 1, 2].map(i => { const d = put(g, 'duck', P.x, P.y, { s: 1.5 }); d.visible = false; return d; });
    } else {
      const P = L.herbHouse; put(g, 'herbhouse', P.x, P.y); put(g, 'herbroof', P.x, P.y); put(g, 'shelf', 8.15, 3.1, { r: -.5 }); put(g, 'cauldron', 8.05, 4.35, { s: .95 }); put(g, 'cauldron', 2.2, 3.9, { s: .7, r: 1 });
      const mg = this.mats[0].geometry; for (const [x, y] of [[4.05, 3.7], [6.45, 3.7]]) { const m = new THREE.Mesh(mg, this.mats[0].material); m.position.set(X(x), 0, Z(y)); m.receiveShadow = true; this.addTo(g, m); }
      put(g, 'bush', 9.3, 2.1, { s: 1.2 }); put(g, 'bush', 2.0, 2.3, { r: 2 }); put(g, 'bush', 9.7, 3.6, { r: 4, s: .9 }); put(g, 'bush', 1.7, 1.2, { r: 1, s: 1.2 }); put(g, 'jarA', 7.65, 5.0, { s: 1.5 }); put(g, 'jarB', 7.95, 5.2, { s: 1.4 }); put(g, 'jarA', 2.85, 4.75, { s: 1.3 }); put(g, 'jarB', 3.1, 4.9, { s: 1.1 }); put(g, 'herbbasket', 5.25, 4.75, { s: 1 }); put(g, 'basket', 2.55, 5.0);
    }
    for (const m of this.groups[g].children) { m.scale.setScalar(.0001); m.visible = false; }
  }
  // site: things rise one after another
  raise(g, t0 = 0, gap = .12, order) { const kids = [...this.groups[g].children].filter(m => !m.userData.up); if (order) kids.sort((a, b) => order(a) - order(b)); kids.forEach((m, i) => { m.userData.up = 1; if (this.ducks && this.ducks.includes(m)) { m.scale.setScalar(m.userData.s); return; } this.rising.push({ m, t: -(t0 + (order ? order(m) : i * gap)), dust: !m.userData.water }); }); }
  instant(g) { for (const m of this.groups[g].children) { m.userData.up = 1; m.scale.setScalar(m.userData.s); if (!(this.ducks && this.ducks.includes(m))) m.visible = true; } }
  makeAnswer(path) {
    const g = path + 'A'; if (this.groups[g]) return; const put = this.put.bind(this);
    if (path === 'water') { put(g, 'drain', 6.75, 4.5, { r: 2.36 - Math.PI + .0, s: 1 }); put(g, 'pond', L.pond.x, L.pond.y); const w = new THREE.Mesh(poolGeo(L.pond.a, L.pond.b, 5), waterMat()); w.position.set(X(L.pond.x), .14, Z(L.pond.y)); w.userData.water = 1; w.renderOrder = 2; this.addTo(g, w); const s = new THREE.Mesh(ribbonGeo([[6.75, 4.45], [7.6, 5.3], [8.75, 6.45]], .24, .07, 24), waterMat({ fy: -.5, foam: .35 })); s.userData.water = 1; s.renderOrder = 2; this.addTo(g, s); }
    else { put(g, 'stall', L.stall.x, L.stall.y, { s: 1.05 }); put(g, 'herbbasket', L.stall.x + 1.25, L.stall.y + .5); }
    for (const m of this.groups[g].children) { m.scale.setScalar(.0001); m.visible = false; }
  }
  makeTown(path) {
    const g = path + 'T'; if (this.groups[g]) return; const put = this.put.bind(this);
    if (path === 'water') {
      for (const [p, n] of [[L.pool2, 3], [L.pool3, 3]]) { put(g, 'pool2', p.x, p.y); const w = new THREE.Mesh(poolGeo(p.a, p.b, n), waterMat()); w.position.set(X(p.x), .16, Z(p.y)); w.userData.water = 1; w.renderOrder = 2; this.addTo(g, w); }
      for (const pts of [[[6.7, 3.4], [7.6, 3.1], [8.2, 2.7]], [[9.6, 3.4], [9.9, 4.6], [9.5, 6.0]], [[8.2, 7.2], [7.4, 8.4], [8.4, 9.8], [11, 10.6], [16, 11]]]) { const s = new THREE.Mesh(ribbonGeo(pts, .30, .07, 26), waterMat({ fy: -.42, foam: .4 })); s.userData.water = 1; s.renderOrder = 2; this.addTo(g, s); }
      put(g, 'bridge', 9.95, 4.75, { r: 0, s: .95 }); put(g, 'bridge', 7.55, 8.55, { r: .5, s: .9 });
      for (const [n, x, y, r, s] of [['wtB', 7.6, -.4, 0, 1.05], ['wtA', 1.6, -.9, 0, 1.0], ['wtC', 10.6, -.6, -.15, 1.05], ['wtA', 6.6, -3.6, .1, 1.15], ['wtB', 10.2, -4.4, 0, 1.2], ['wtC', 1.0, -4.0, .1, 1.1], ['wtA', 12.7, 2.6, -.5, 1.1], ['wtB', 13.2, 6.4, -.7, 1.05], ['wtC', -3.6, 1.6, .5, 1.1], ['wtB', -3.9, 5.6, .8, 1.1], ['wtA', -4.4, -2.6, .3, 1.2], ['wtC', 13.6, -3.0, -.3, 1.2], ['wtA', -.6, -8.2, .2, 1.2], ['wtB', 6.6, -7.8, 0, 1.3], ['wtC', 11.0, -8.6, 0, 1.3]]) put(g, n, x, y, { r, s });
      for (const [x, y, r, s] of [[7.35, 1.3, 1, .95], [11.4, 4.4, 3, 1.15], [-1.7, 3.6, .5, 1.1], [11.2, 8.8, 2, 1.2], [2.35, .9, 4, .85], [-1.9, 9.6, 5.5, 1.1], [5.4, -5.8, 2, 1.3], [12.2, -5.2, 3, 1.4], [-2.6, -5, 1, 1.3]]) put(g, 'palm', x, y, { r, s });
      put(g, 'sail', 9.4, 2.3, { r: .3, s: 1.1 }); for (const [x, y] of [[8.0, 1.7], [10.9, 7.4], [1.2, 9.2], [7.1, 5.6]]) put(g, 'jug', x, y, { s: 1.3, r: x });
    } else {
      put(g, 'terrace', 5.2, -.9, { s: 1.06 });
      for (const [n, x, y, r, s] of [['htA', 1.0, -1.6, .1, 1.0], ['htB', 10.4, -1.0, -.15, 1.05], ['htA', 12.0, 2.6, -.5, 1.0], ['htB', -3.4, .9, .45, 1.0], ['htA', -3.7, 4.9, .8, 1.05], ['htB', 7.6, -5.4, 0, 1.2], ['htA', 3.0, -5.8, 0, 1.25], ['htB', 12.6, 6.6, -.7, .95], ['htB', -4.2, -3.6, .3, 1.25], ['htA', 11.4, -5.8, -.1, 1.3], ['htB', -.2, -8.6, .1, 1.3], ['htA', 7.2, -9.4, 0, 1.4]]) put(g, n, x, y, { r, s });
      put(g, 'dryer', 8.95, .1, { s: 1.08, r: .2 }); put(g, 'dryer', .3, -5.4, { s: 1.05, r: .5 }); put(g, 'dryer', 14.4, -2.4, { s: 1.2 });
      for (const [x, y, s, r] of [[-1.7, 3.5, 1, 1], [11.0, 9.0, 1.05, 2], [-2.0, 9.4, 1.1, 3], [5.4, -4.2, 1.3, 4]]) put(g, 'roundtree', x, y, { s, r });
      for (const [x, y, s] of [[10.5, 7.7, 1.1], [.6, 11.9, 1], [10.2, 11.9, 1.1], [-.2, 7.6, .9], [9.9, 9.6, .9], [7.3, .9, 1.1], [3.0, 1.0, 1]]) put(g, 'bush', x, y, { s, r: x * 3 });
      put(g, 'shelf', 1.55, 7.9, { r: .9, s: 1.05 }); put(g, 'cauldron', 9.55, 8.4, { s: 1.05 }); for (const [x, y, n] of [[2.2, 9.0, 'jarA'], [2.5, 9.15, 'jarB'], [9.0, 8.9, 'jarB'], [10.1, 6.3, 'jarA'], [1.4, 9.1, 'jarB']]) put(g, n, x, y, { s: 1.7 });
    }
    for (const m of this.groups[g].children) { m.scale.setScalar(.0001); m.visible = false; }
  }
  makeUpper(path) {
    const g = path + 'U'; if (this.groups[g]) return; if (path === 'water') { this.put(g, 'wtUpper', 4.7, -.25, { s: 1.0 }); const f = new THREE.PlaneGeometry(.95, 1, 5, 14), p = f.attributes.position; for (let i = 0; i < p.count; i++) { const v = .5 - p.getY(i); p.setZ(i, .85 * Math.sqrt(v)); p.setY(i, 3.02 - 2.9 * v); } f.setAttribute('edge', new THREE.Float32BufferAttribute(new Array(p.count).fill(.30), 1)); const m = new THREE.Mesh(f, waterMat({ fy: .8, fall: 1.1 })); m.position.set(X(4.7), 0, Z(-.25) + .42); m.userData.water = 1; m.renderOrder = 3; this.addTo(g, m); this.fall2 = [X(4.7), .2, Z(-.25) + 1.25]; }
    else { this.put(g, 'htUpper', 5.2, -.9 - 2.6 * 1.06, { h: 3.85 * 1.06, s: 1.12 }); this.put(g, 'roundtree', 7.6, -2.1, { h: 2.6, s: .5 }); this.put(g, 'roundtree', 2.8, -2.1, { h: 2.6, s: .45, r: 2 }); }
    for (const m of this.groups[g].children) { m.scale.setScalar(.0001); m.visible = false; }
  }
  // far away: the road not taken
  makeFar(path) { const other = path === 'water' ? 'herb' : 'water', s = other === 'water' ? -1 : 1, g = 'far'; if (this.groups[g]) return; const bx = other === 'water' ? 1.2 : 12.5, by = -31, names = other === 'water' ? [['wtB', 0, 0], ['wtA', 2.4, .6], ['wtC', -2.6, .4], ['wtB', 4.6, 1], ['wtA', -4.6, 1.4], ['wtUpper', .8, -2.4]] : [['terrace', 0, 0], ['htB', 3.6, .4], ['htA', -3.4, .5], ['dryer', 5.4, 0], ['htB', -5.4, .8]]; for (const [n, x, y] of names) this.put(g, n, bx + x * 1.5, by + y, { s: 1.6 }); for (const m of this.groups[g].children) { m.scale.setScalar(.0001); m.visible = false; } }
  farPos(path) { const other = path === 'water' ? 'herb' : 'water', x = other === 'water' ? 1.8 : 12.5; return [X(x), H(X(x), Z(-31)) + 2.2, Z(-31)]; }

  // ---- ghosts at the choice: both houses, half built of light
  makeGhosts() {
    if (this.ghost) return; const mk = (mat, list) => { const g = new THREE.Group(); for (const [n, x, z] of list) { const m = model(n, { mat, cast: false, recv: false }); m.position.set(x, 0, z); m.children.forEach(c => c.renderOrder = 8); g.add(m); } this.root.add(g); return g; };
    this.ghost = { water: mk(M.ghostW, [['pool', 0, 0], ['waterwall', 0, -1.85]]), herb: mk(M.ghostH, [['herbhouse', 0, 0], ['herbroof', 0, 0]]) };
    this.ghost.water.position.set(X(1.75), 0, Z(.6)); this.ghost.herb.position.set(X(8.35), 0, Z(.4)); this.ghost.water.rotation.y = .22; this.ghost.herb.rotation.y = -.22;
  }

  foot(x, z, dir, side) { if (Math.abs(x) > 16) return; const i = this.pi = (this.pi + 1) % 220, m = new THREE.Matrix4(), q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), dir); const ox = Math.cos(dir) * .09 * side, oz = -Math.sin(dir) * .09 * side; m.compose(new THREE.Vector3(x + ox, H(x, z) + .022, z + oz), q, new THREE.Vector3(1, 1, 1)); this.prints.setMatrixAt(i, m); this.prints.instanceMatrix.needsUpdate = true; this.pa[i] = this.t; }
  dropAt(x, z, w = 1) { this.di = ((this.di || 0) + 1) % 10; WU.uDrop.value[this.di].set(x, z, U.uT.value, w); }

  update(dt, t) {
    this.t = t; U.uT.value = t;
    for (const r of this.rising) { r.t += dt; if (r.t < 0) continue; if (!r.m.visible) { r.m.visible = true; if (r.dust) { const p = r.m.position; for (let i = 0; i < 9; i++) this.parts.add({ x: p.x + (Math.random() - .5) * 2, y: p.y + .1, z: p.z + (Math.random() - .2) * 1.4, vx: (Math.random() - .5) * 1.6, vy: .5 + Math.random() * .6, vz: Math.random() * .8, drag: 1.4, s0: .22, s1: .8, life: 1.3, a: .34, r: .80, gr: .56, b: .36 }); } } const q = clamp(r.t / .95), e = 1 + 2.2 * Math.pow(q - 1, 3) + 1.2 * Math.pow(q - 1, 2), s = r.m.userData.s; if (r.m.userData.water) { r.m.scale.setScalar(Math.max(.001, smooth(0, 1, q)) * s); } else r.m.scale.set(s * (.8 + .2 * e), Math.max(.001, s * e), s * (.8 + .2 * e)); if (q >= 1) { r.m.scale.setScalar(s); r.done = 1; } }
    this.rising = this.rising.filter(r => !r.done);
    { const a = this.prints.geometry.attributes.aA; for (let i = 0; i < 220; i++) a.array[i] = clamp(1 - (t - this.pa[i]) / 14); a.needsUpdate = true; }
    { const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); for (let i = 0; i < 9; i++) { const u = ((t * .012 + i * .021 + (i % 3) * .012) % 1), x = -34 + u * 70 + (i % 3) * 1.4, y = 9.5 + Math.sin(t * .3 + i) * .4 + (i % 4) * .7, z = -42 - (i % 5) * 1.6; e.set(.15, Math.PI / 2 - .2, 0); q.setFromEuler(e); m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(.62, .62, .62)); this.bird.setMatrixAt(i, m); } this.bird.instanceMatrix.needsUpdate = true; }
  }
}
