// Shared uniforms, materials and shaders. Everything uses the same sky, sun and haze.
import * as THREE from 'three';
export const C = h => new THREE.Color(h);
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };

// ---- tileable value noise, 4 channels
function noiseTex() {
  const n = 256, d = new Uint8Array(n * n * 4); let s = 12345; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let c = 0; c < 4; c++) {
    const out = new Float32Array(n * n);
    for (const [per, amp] of [[8, 1], [16, .5], [32, .27], [64, .15], [128, .07]]) {
      const g = Array.from({ length: per * per }, r), k = per / n;
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const fx = x * k, fy = y * k, ix = fx | 0, iy = fy | 0; let u = fx - ix, v = fy - iy; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
        const a = g[iy * per + ix], b = g[iy * per + (ix + 1) % per], e = g[((iy + 1) % per) * per + ix], f = g[((iy + 1) % per) * per + (ix + 1) % per];
        out[y * n + x] += amp * lerp(lerp(a, b, u), lerp(e, f, u), v);
      }
    }
    let lo = 9, hi = -9; for (const v of out) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
    for (let i = 0; i < n * n; i++) d[i * 4 + c] = (out[i] - lo) / (hi - lo) * 255;
  }
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}

export const U = {
  uT: { value: 0 }, uSun: { value: new THREE.Vector3(-.3, .16, -1).normalize() }, uSunV: { value: new THREE.Vector3() },
  uHor: { value: C('#FFC58C') }, uMid: { value: C('#E8A58E') }, uZen: { value: C('#4F7F9C') }, uGlow: { value: C('#FFB060') }, uDisc: { value: 1 },
  uCloud: { value: C('#FFD8B0') }, uCloudA: { value: .8 }, uRim: { value: C('#FFB070') }, uFog: { value: new THREE.Vector2(13, .021) },
  tN: { value: null }, uWind: { value: 1 }, uWarm: { value: 1 },
};

const SKY = /* glsl */`
uniform vec3 uSun,uHor,uMid,uZen,uGlow,uCloud; uniform float uDisc,uCloudA;
vec3 skyBase(vec3 d){ float h=max(d.y,0.); vec3 c=mix(uHor,uMid,smoothstep(0.,.13,h)); c=mix(c,uZen,smoothstep(.07,.40,h));
  float s=max(dot(d,uSun),0.); return c+uGlow*(pow(s,7.)*.30+pow(s,48.)*.42); }
`;
const FOGV = 'varying vec3 vVP;';
const FOGF = /* glsl */`varying vec3 vVP; uniform vec3 uSunV,uRim; uniform vec3 uHor,uGlow; uniform vec2 uFog;
vec3 haze(vec3 c){ float d=length(vVP); float f=1.-exp(-pow(max(d-uFog.x,0.)*uFog.y,1.35)); float s=max(dot(vVP/d,uSunV),0.); return mix(c,uHor*.94+uGlow*pow(s,7.)*.30,f); }
`;
const RIM = /* glsl */`{ vec3 vv=normalize(vViewPosition); float fr=pow(1.-clamp(dot(normal,vv),0.,1.),2.6); float bk=clamp(-dot(vv,uSunV)*.5+.5,0.,1.); outgoingLight+=diffuseColor.rgb*uRim*fr*bk*RIMK; }`;

// patch a built-in material: haze instead of fog, warm rim light, optional sway
export function patch(m, o = {}) {
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U, o.uniforms || {});
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + FOGV + 'uniform float uT,uWind;' + (o.vpars || ''))
      .replace('#include <fog_vertex>', 'vVP=mvPosition.xyz;');
    if (o.sway) sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      { vec4 wq=modelMatrix*vec4(transformed,1.); float am=${o.sway.toFixed(3)}*uWind*smoothstep(.1,3.,transformed.y+.6); transformed.x+=am*(sin(uT*1.7+wq.x*.9+wq.z*.7)+.5*sin(uT*3.9+wq.x*3.+wq.y*2.)); transformed.y+=am*.5*sin(uT*2.3+wq.x*1.7+wq.z*2.1); }`);
    if (o.vert) sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + o.vert);
    let f = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + FOGF + 'uniform float uT;' + (o.fpars || ''));
    if (o.color) f = f.replace('#include <color_fragment>', '#include <color_fragment>\n' + o.color);
    if (o.normal) f = f.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + o.normal);
    f = f.replace('#include <opaque_fragment>', (o.out || '') + (o.rim === 0 ? '' : RIM.replace('RIMK', (o.rim || .9).toFixed(2))) + (o.thru ? `{ vec3 vv=normalize(vViewPosition); outgoingLight+=diffuseColor.rgb*uRim*${o.thru.toFixed(2)}*pow(clamp(-dot(vv,uSunV)*.5+.5,0.,1.),3.); }` : '') + 'outgoingLight=haze(outgoingLight);\n#include <opaque_fragment>').replace('#include <fog_fragment>', '');
    sh.fragmentShader = f;
  };
  m.customProgramCacheKey = () => JSON.stringify([o.sway, o.vert, o.color, o.normal, o.out, o.rim, o.thru, o.vpars, o.fpars]);
  return m;
}

export const M = {};
export function initMaterials() {
  U.tN.value = noiseTex();
  M.S = patch(new THREE.MeshLambertMaterial({ vertexColors: true }));
  M.skin = patch(new THREE.MeshLambertMaterial({ vertexColors: true }), { rim: 1.25 });
  M.L = patch(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), { sway: .035, rim: .25, thru: .9 });
  M.G = patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .28, metalness: 0 }), { rim: 1 });
  M.ghostW = ghost('#7FD4E8'); M.ghostH = ghost('#B9E06A');
}
function ghost(col) {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...U, uCol: { value: C(col) }, uA: { value: 0 } },
    vertexShader: `varying vec3 n,v,w; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); v=-p.xyz; n=normalMatrix*normal; w=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*p; }`,
    fragmentShader: `varying vec3 n,v,w; uniform vec3 uCol; uniform float uA,uT; void main(){ float f=pow(1.-abs(dot(normalize(n),normalize(v))),1.6); float b=.55+.45*sin(w.y*9.-uT*3.); gl_FragColor=vec4(uCol*(f*.75+.10*b+.05)*uA,1.); #include <tonemapping_fragment>
#include <colorspace_fragment>
}`.replace('; #include', ';\n#include') });
}

export function makeSky() {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const m = new THREE.ShaderMaterial({ depthWrite: false, depthTest: false, uniforms: { ...U, uIP: { value: new THREE.Matrix4() }, uCW: { value: new THREE.Matrix4() } },
    vertexShader: `varying vec3 vD; uniform mat4 uIP,uCW; void main(){ vec4 v=uIP*vec4(position.xy,1.,1.); vD=(uCW*vec4(v.xyz/v.w,0.)).xyz; gl_Position=vec4(position.xy,1.,1.); }`,
    fragmentShader: `varying vec3 vD; uniform sampler2D tN; uniform float uT;` + SKY + `
    void main(){ vec3 d=normalize(vD); vec3 c=skyBase(d); float h=max(d.y,0.);
      float s=dot(d,uSun); float disc=smoothstep(.99905,.99925,s); 
      vec2 p=vec2(atan(d.x,-d.z)*1.6,h*5.2);
      float n=texture2D(tN,vec2(p.x*.32+uT*.0016,p.y*.42)).r*.62+texture2D(tN,vec2(p.x*.95-uT*.0024,p.y*1.5+.3)).g*.38;
      float band=smoothstep(.015,.07,h)*smoothstep(1.2,.25,h);
      float cl=smoothstep(.50,.74,n)*band*uCloudA; float edge=smoothstep(.74,.5,n);
      c=mix(c,mix(mix(vec3(2.1,.60,.17),vec3(2.6,1.15,.45),smoothstep(.9991,.9998,s)),vec3(1.6,1.5,1.3),uCloudA<.8?1.:0.),disc*uDisc*(1.-cl*.6));
      vec3 cc=mix(uCloud*.82,uCloud*1.18+uGlow*.35,edge*max(s,0.)); c=mix(c,cc,cl*.78);
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = -1000;
  o.onBeforeRender = (r, s, cam) => { m.uniforms.uIP.value.copy(cam.projectionMatrixInverse); m.uniforms.uCW.value.copy(cam.matrixWorld); };
  return o;
}

// ---- ground: warped sand ripples, drifting sand, wet / trodden / green paint, clay paving inside uPave
export const GU = { tP: { value: null }, uPave: { value: 0 }, uRing: { value: -10 }, uRingC: { value: C('#FFC890') }, uTileA: { value: C('#E2C79C') }, uTileB: { value: C('#CFAE7E') }, uGrout: { value: C('#A98459') }, uSandA: { value: C('#C68F5C') }, uSandB: { value: C('#E6BC86') }, uFireR: { value: 5 }, uFireI: { value: 1 } };
export function groundMat() {
  return patch(new THREE.MeshLambertMaterial({ color: '#fff' }), {
    rim: .22, uniforms: GU, vpars: 'varying vec3 vW;', vert: 'vW=(modelMatrix*vec4(transformed,1.)).xyz;',
    fpars: `varying vec3 vW; uniform sampler2D tN,tP; uniform float uPave,uRing,uFireR,uFireI; uniform vec3 uRingC,uTileA,uTileB,uGrout,uSandA,uSandB,uSun;
      vec3 gN; float gP; `,
    color: `
      vec2 p=vW.xz; float dist=length(vVP);
      vec4 n1=texture2D(tN,p*.035), n2=texture2D(tN,p*.21), n3=texture2D(tN,p*1.3);
      vec2 uv=(p+vec2(12.,16.))/vec2(24.,28.); vec3 P=(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.)?texture2D(tP,vec2(uv.x,uv.y)).rgb:vec3(0.);
      float wet=smoothstep(.12,.75,P.r+(n2.r-.5)*.35*step(.02,P.r)), trod=P.g, green=smoothstep(.22,.62,P.b+(n2.g-.5)*.55*step(.02,P.b));
      float fr=length(p); gP=smoothstep(uPave,uPave-1.6,fr+(n2.b-.5)*2.4);
      // ripples
      float fade=smoothstep(30.,11.,dist)*(1.-gP)*(1.-wet)*(1.-trod*.75)*(1.-green*.8);
      vec2 rd=normalize(vec2(.34,1.)); float ph=dot(p,rd)*19.+(n1.r-.5)*46.+(n2.b-.5)*5.-uT*.16;
      float rs=sin(ph); float amp=.38+.62*smoothstep(.35,.7,n1.g);
      float dh=cos(ph)*(1.+.45*rs)*amp*fade*.62;
      float far=smoothstep(10.,40.,dist)*(1.-gP); dh+=far*(texture2D(tN,vec2(dot(p,rd)*.05+n1.r*.3,dot(p,vec2(rd.y,-rd.x))*.012)).g-.5)*.9;
      gN=vec3(-rd.x*dh+(n3.r-.5)*.16*(1.-far),1.,-rd.y*dh+(n3.g-.5)*.16*(1.-far));
      vec3 c=mix(uSandA,uSandB,smoothstep(.2,.85,n1.b*.85+n2.r*.15)); c*=1.+.13*rs*fade*amp; c*=.94+.12*n3.b;
      // wind carries thin veils of sand
      vec2 wd=vec2(.94,.34); float st=texture2D(tN,vec2(dot(p,wd)*.030-uT*.055,dot(p,vec2(-wd.y,wd.x))*.16)).a; float st2=texture2D(tN,vec2(dot(p,wd)*.09-uT*.12,dot(p,vec2(-wd.y,wd.x))*.5)).r;
      float veil=smoothstep(.52,.82,st)*smoothstep(.3,.7,st2)*(1.-wet)*(1.-gP*.85)*(1.-green); c=mix(c,uSandB*1.12,veil*.26);
      c=mix(c,c*vec3(.80,.74,.70),trod*.62);
      c=mix(c,c*vec3(.50,.47,.48),wet*.85);
      vec3 g=mix(vec3(.13,.20,.045),vec3(.34,.42,.10),n2.a*.6+n3.a*.5); c=mix(c,g,green*.88);
      // paving: hand-pressed clay tiles laid in rings
      if(gP>.01){ float a=atan(p.y,p.x); float r=fr/.62; float ri=floor(r); float k=max(6.,floor(ri*3.4+3.)); float ta=a/6.28318*k+ri*.37; vec2 q=vec2(fract(ta),fract(r));
        vec2 e=min(q,1.-q); float w=.075; float wa=w*k/(6.28318*max(r,1.)); float ln=min(smoothstep(0.,wa*1.6,e.x),smoothstep(0.,w*1.6,e.y));
        float id=fract(sin(ri*17.3+floor(mod(ta,k))*7.7)*431.7); vec3 t=mix(uTileA,uTileB,id*.8+n2.r*.4-.1)*(.90+.18*n3.r); t=mix(uGrout,t,ln);
        t=mix(t,g*.9,green*.45*(1.-ln*.6)); t=mix(t,t*vec3(.62,.66,.70),wet*.7); c=mix(c,t,gP); gN=mix(gN,vec3((n3.r-.5)*.12+(1.-ln)*(q.x-.5)*.5,1.,(n3.g-.5)*.12+(1.-ln)*(q.y-.5)*.5),gP); }
      diffuseColor.rgb=c;`,
    normal: `normal=normalize((viewMatrix*vec4(normalize(gN+vec3(0.)),0.)).xyz*.72+normal*.5);`,
    out: `{ float ring=exp(-pow((length(vW.xz)-uRing)/.55,2.)); outgoingLight+=uRingC*ring*1.05*step(-1.,uRing); float ins=smoothstep(uRing,uRing-7.,length(vW.xz))*step(length(vW.xz),uRing); outgoingLight+=uRingC*ins*.05*step(0.,uRing)*step(uRing,29.); }`,
  });
}

// ---- water
export const WU = { tR: { value: null }, uRM: { value: new THREE.Matrix4() }, uRA: { value: 0 }, uMud: { value: 0 }, uShal: { value: C('#5CC9D6') }, uDeep: { value: C('#0F6480') }, uDrop: { value: Array.from({ length: 10 }, () => new THREE.Vector4(0, 0, -99, 0)) } };
export function waterMat(o = {}) {
  return new THREE.ShaderMaterial({ side: o.fall ? THREE.DoubleSide : THREE.FrontSide, uniforms: { ...U, ...WU, uFlow: { value: new THREE.Vector2(o.fx || 0, o.fy || .0) }, uA: { value: 1 }, uFall: { value: o.fall || 0 }, uFo: { value: o.foam ?? 1 } },
    vertexShader: `attribute float edge; varying float vE; varying vec3 vW,vVP; varying vec2 vUv; varying vec4 vR; uniform mat4 uRM; void main(){ vE=edge; vUv=uv; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vR=uRM*w; vec4 p=viewMatrix*w; vVP=p.xyz; gl_Position=projectionMatrix*p; }`,
    fragmentShader: `varying float vE; varying vec3 vW; varying vec2 vUv; varying vec4 vR; uniform sampler2D tN,tR; uniform float uT,uRA,uMud,uA,uFall,uFo; uniform vec2 uFlow; uniform vec3 uShal,uDeep; uniform vec4 uDrop[10];
    ` + SKY + FOGF.replace('uniform vec3 uHor,uGlow;', '') .replace('varying vec3 vVP;', 'varying vec3 vVP;') + `
    void main(){ vec2 q=uFlow==vec2(0.)?vW.xz:vUv; vec2 fl=uFlow*uT; vec3 V=normalize(cameraPosition-vW);
      vec4 a=texture2D(tN,q*.33+vec2(uT*.018,uT*.011)-fl), b=texture2D(tN,q*.71-vec2(uT*.024,-uT*.013)-fl*1.2), e=texture2D(tN,q*.12+fl*.2);
      vec2 g=(a.rg+b.ba-1.)*(.30+length(uFlow)*.5); float rip=0.;
      for(int i=0;i<10;i++){ float age=uT-uDrop[i].z; if(age<2.4){ vec2 dv=vW.xz-uDrop[i].xy; float r=length(dv); float w=sin((r-age*1.05)*15.)*exp(-pow((r-age*1.05)*2.6,2.))*uDrop[i].w*(1.-age/2.4); g+=dv/max(r,.05)*w*.6; rip+=max(w,0.);} }
      vec3 N=normalize(vec3(g.x*.55,1.,g.y*.55)); float fr=pow(1.-max(dot(N,V),0.),3.6)*.50+.045;
      vec3 R=reflect(-V,N); R.y=abs(R.y)+.02; vec3 sky=skyBase(normalize(R))*.92;
      vec2 ru=vR.xy/vR.w+g*.035; vec3 rr=uRA>.01?mix(sky,texture2D(tR,ru).rgb,uRA):sky;
      float dep=smoothstep(0.,.62,vE+(a.b-.5)*.10); vec3 body=mix(uShal,uDeep,dep);
      // light lines on the floor
      float ca=abs(texture2D(tN,vW.xz*.42+g*.10+uT*.013).r-texture2D(tN,vW.xz*.37-g*.1-uT*.016).g); body+=vec3(.55,.85,.80)*pow(1.-ca,16.)*.42*uFo*(1.-uMud)*(1.-dep*.35);
      vec3 mud=mix(vec3(.34,.225,.115),vec3(.20,.125,.06),dep); body=mix(body,mud*(.8+.5*e.g),uMud);
      vec3 c=mix(body,rr,fr*mix(1.,.6,uMud));
      float gl=pow(max(dot(normalize(R),normalize(uSun+vec3(0.,.16,0.))),0.),170.)*2.4+pow(max(dot(normalize(R),uSun),0.),18.)*.05; c+=uGlow*gl*(1.-uMud*.6);
      float foam=uFo*smoothstep(.13*uFo,.02*uFo,vE+(b.r-.5)*.10*uFo+.02*uFo*sin(uT*1.4+vW.x*3.+vW.z*2.)); foam=max(foam,rip*.34); foam=max(foam,uFall*smoothstep(.45,.75,texture2D(tN,vec2(vUv.x*.9,vUv.y*.35-uT*.55)).r)); c=mix(c,mix(vec3(.93,.98,.96),vec3(.62,.48,.30),uMud),foam*.72);
      gl_FragColor=vec4(haze(c),uA);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
}

// ---- fire: three leaning billboards with rising noise
export function flameMat() {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    uniforms: { ...U, uS: { value: 1 }, uK: { value: 0 } },
    vertexShader: `varying vec2 q; uniform float uS; void main(){ q=uv; vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.); vec4 u=viewMatrix*vec4(0.,1.,0.,0.); vec3 up=normalize(vec3(u.xy,u.z*.6)); c.xyz+=vec3(position.x*uS,0.,0.)+up*position.y*uS; c.z+=.25; gl_Position=projectionMatrix*c; }`,
    fragmentShader: `varying vec2 q; uniform sampler2D tN; uniform float uT,uK; void main(){ vec2 p=vec2((q.x-.5)*2.,q.y); float t=uT*1.0+uK;
      float w1=texture2D(tN,vec2(p.x*.16+uK*.3,p.y*.20-t*.42)).r-.5, w2=texture2D(tN,vec2(p.x*.42+.4,p.y*.5-t*.80)).g-.5;
      float x=p.x+(w1*1.25+w2*.55)*p.y; 
      float yy=clamp(p.y+w2*.55+w1*.35,0.,1.); float wd=.60*pow(1.-yy,1.15)*(.42+.78*smoothstep(0.,.20,p.y));
      float tong=.80+.32*sin(x*11.+t*3.+uK*5.)+.30*(w2+w1); float d=wd*tong-abs(x); d-=smoothstep(.86,1.,p.y)*.2;
      float a=smoothstep(0.,.030,d); float h=clamp(d/.40+(1.-p.y)*.20,0.,1.);
      vec3 c=mix(vec3(.85,.09,.01),vec3(1.15,.30,.02),smoothstep(.02,.30,h)); c=mix(c,vec3(1.35,.66,.08),smoothstep(.30,.70,h)); c=mix(c,vec3(1.7,1.25,.46),smoothstep(.74,1.1,h));
      gl_FragColor=vec4(c*a*1.25,a*.86);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
}
export function glowMat(col, k = 1) {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending, uniforms: { ...U, uCol: { value: C(col) }, uA: { value: k } },
    vertexShader: `varying vec2 q; void main(){ q=uv*2.-1.; vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.); float s=length(modelMatrix[0].xyz); c.xy+=position.xy*s; c.z+=.6; gl_Position=projectionMatrix*c; }`,
    fragmentShader: `varying vec2 q; uniform vec3 uCol; uniform float uA; void main(){ float r=length(q); float a=pow(max(1.-r,0.),2.6)*uA; gl_FragColor=vec4(uCol*a,1.); }` });
}
export function flatGlow(col, k = 1) { // light pool lying on the ground
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uCol: { value: C(col) }, uA: { value: k } },
    vertexShader: `varying vec2 q; void main(){ q=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `varying vec2 q; uniform vec3 uCol; uniform float uA; void main(){ float r=length(q); gl_FragColor=vec4(uCol*pow(max(1.-r,0.),2.)*uA,1.); }` });
}

// ---- particles: one draw call. kind 0 soft, 1 spark, 2 leaf/petal, 3 drop
export class Particles {
  constructor(n = 420) {
    this.n = n; this.p = Array.from({ length: n }, () => ({ life: 0 })); this.i = 0;
    const g = new THREE.InstancedBufferGeometry(); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
    this.a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.c = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.k = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2);
    for (const a of [this.a, this.c, this.k]) a.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('aP', this.a); g.setAttribute('aC', this.c); g.setAttribute('aK', this.k); g.instanceCount = 0;
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: U,
      vertexShader: `attribute vec4 aP,aC; attribute vec2 aK; varying vec2 q; varying vec4 vC; varying float vK; void main(){ q=position.xy; vC=aC; vK=aK.x; vec4 c=modelViewMatrix*vec4(aP.xyz,1.); float s=sin(aK.y),k=cos(aK.y); vec2 o=vec2(q.x*k-q.y*s,q.x*s+q.y*k); if(aK.x>1.5&&aK.x<2.5) o.y*=.35+.65*abs(sin(aK.y*1.7)); c.xy+=o*aP.w; gl_Position=projectionMatrix*c; }`,
      fragmentShader: `varying vec2 q; varying vec4 vC; varying float vK; void main(){ float r=length(q); float a; float ad=0.; if(vK<.5) a=pow(max(1.-r,0.),1.5); else if(vK<1.5){ a=pow(max(1.-r,0.),2.2)*1.6; ad=1.; } else if(vK<2.5){ float w=.42*(1.-q.x*q.x); a=smoothstep(0.,.08,w-abs(q.y)); } else a=smoothstep(1.,.75,r); a=min(a,1.)*vC.a; gl_FragColor=vec4(vC.rgb,a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        gl_FragColor=vec4(gl_FragColor.rgb*a,a*(1.-ad)); }` });
    this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 20;
  }
  add(o) { const p = this.p[this.i = (this.i + 1) % this.n]; Object.assign(p, { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, g: 0, drag: 0, s0: .05, s1: .02, life: 1, t: 0, k: 0, a: 1, rot: Math.random() * 6, vr: 0, r: 1, gr: 1, b: 1, fade: .2 }, o); p.max = p.life; if (o.col) { const c = o.col; p.r = c.r; p.gr = c.g; p.b = c.b; } }
  update(dt) {
    let j = 0; const A = this.a.array, K = this.c.array, Q = this.k.array;
    for (const p of this.p) {
      if (p.life <= 0) continue; p.life -= dt; if (p.life <= 0) continue;
      const d = Math.exp(-p.drag * dt); p.vx *= d; p.vy = p.vy * d - p.g * dt; p.vz *= d; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.rot += p.vr * dt;
      if (p.floor !== undefined && p.y < p.floor) { p.y = p.floor; p.vy = 0; p.vx *= .8; p.vz *= .8; }
      const q = 1 - p.life / p.max, al = p.a * Math.min(1, q / p.fade) * Math.min(1, (1 - q) / .45);
      A[j * 4] = p.x; A[j * 4 + 1] = p.y; A[j * 4 + 2] = p.z; A[j * 4 + 3] = lerp(p.s0, p.s1, q);
      K[j * 4] = p.r; K[j * 4 + 1] = p.gr; K[j * 4 + 2] = p.b; K[j * 4 + 3] = al; Q[j * 2] = p.k; Q[j * 2 + 1] = p.rot; j++;
    }
    this.mesh.geometry.instanceCount = j; this.a.needsUpdate = this.c.needsUpdate = this.k.needsUpdate = true;
  }
}

// ---- round signs above people: icon + progress ring, one draw call
export class Signs {
  constructor(n = 26) {
    this.n = n; const g = new THREE.InstancedBufferGeometry(); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
    this.a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage); this.b = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('aP', this.a); g.setAttribute('aI', this.b); g.instanceCount = 0;
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, uniforms: { tI: { value: iconAtlas() } },
      vertexShader: `attribute vec4 aP; attribute vec3 aI; varying vec2 q; varying vec3 vI; void main(){ q=position.xy; vI=aI; vec4 c=modelViewMatrix*vec4(aP.xyz,1.); c.xy+=(q*1.0)*aP.w; gl_Position=projectionMatrix*c; }`,
      fragmentShader: `varying vec2 q; varying vec3 vI; uniform sampler2D tI; void main(){ vec2 p=q*1.12; float r=length(p); vec2 tp=p-vec2(0.,-.92); float tail=smoothstep(.02,-.02,abs(tp.x)-(tp.y+.16)*.75)*step(-.16,tp.y)*step(p.y,-.6);
        float a=max(smoothstep(.90,.86,r),tail); vec3 c=vec3(1.,.957,.886); float ang=fract(atan(p.x,p.y)/6.28318); float ring=smoothstep(.70,.72,r)*smoothstep(.88,.86,r);
        if(vI.y>=0.){ vec3 rc=ang<vI.y?vec3(.20,.62,.50):vec3(.86,.78,.68); c=mix(c,rc,ring); }
        vec2 u=p/.66*.5+.5; if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){ float i=vI.x; vec4 t=texture2D(tI,vec2((mod(i,4.)+u.x)/4.,1.-(floor(i/4.)+1.-u.y)/2.)); c=mix(c,t.rgb,t.a); }
        gl_FragColor=vec4(c,a*vI.z*.97); }` });
    this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 30; this.j = 0;
  }
  begin() { this.j = 0; }
  put(x, y, z, s, icon, prog = -1, a = 1) { const j = this.j; if (j >= this.n || a <= 0) return; if (this.cam) { const c = this.cam.position; a *= clamp((Math.hypot(x - c.x, y - c.y, z - c.z) - 6.5) / 2); if (a <= .02) return; } this.a.array.set([x, y, z, s], j * 4); this.b.array.set([icon, prog, a], j * 3); this.j++; }
  end() { this.mesh.geometry.instanceCount = this.j; this.a.needsUpdate = this.b.needsUpdate = true; }
}
export function drawIcon(x, i, s = 128) { // drawn for this project. 0 belly 1 tooth 2 arm 3 tired 4 basket 5 smile 6 drop 7 leaf
  const ink = '#12343B'; x.save(); x.scale(s / 128, s / 128); x.lineWidth = 9; x.lineCap = x.lineJoin = 'round'; x.strokeStyle = ink; x.fillStyle = ink;
  const P = (f, fill) => { x.beginPath(); f(); if (fill) { x.fillStyle = fill; x.fill(); } x.stroke(); };
  if (i === 0) { P(() => { x.moveTo(44, 16); x.bezierCurveTo(48, 40, 22, 56, 26, 84); x.bezierCurveTo(30, 116, 98, 116, 102, 84); x.bezierCurveTo(106, 56, 80, 40, 84, 16); }, '#F3B79A'); P(() => { x.moveTo(50, 74); x.bezierCurveTo(56, 60, 64, 88, 71, 74); x.bezierCurveTo(75, 66, 79, 72, 80, 78); }); }
  if (i === 1) P(() => { x.moveTo(30, 40); x.bezierCurveTo(26, 8, 56, 18, 64, 24); x.bezierCurveTo(72, 18, 102, 8, 98, 40); x.bezierCurveTo(96, 66, 90, 74, 88, 100); x.bezierCurveTo(84, 122, 74, 108, 72, 84); x.bezierCurveTo(70, 72, 58, 72, 56, 84); x.bezierCurveTo(54, 108, 44, 122, 40, 100); x.bezierCurveTo(38, 74, 32, 66, 30, 40); }, '#fff');
  if (i === 2) { P(() => { x.moveTo(22, 40); x.lineTo(22, 92); x.quadraticCurveTo(26, 108, 48, 106); x.lineTo(92, 90); x.quadraticCurveTo(112, 82, 108, 66); x.quadraticCurveTo(102, 56, 88, 62); x.lineTo(56, 74); x.lineTo(54, 34); x.quadraticCurveTo(50, 20, 36, 22); x.quadraticCurveTo(24, 24, 22, 40); }, '#F3B79A'); P(() => { x.moveTo(64, 70); x.lineTo(74, 97); x.moveTo(80, 64); x.lineTo(90, 91); }); }
  if (i === 3) { P(() => { x.arc(64, 64, 46, 0, 7); }, '#FFD9A0'); P(() => { x.moveTo(38, 56); x.quadraticCurveTo(46, 64, 54, 56); x.moveTo(74, 56); x.quadraticCurveTo(82, 64, 90, 56); x.moveTo(50, 92); x.quadraticCurveTo(64, 80, 78, 92); }); }
  if (i === 4) { P(() => { x.moveTo(34, 58); x.bezierCurveTo(34, 10, 94, 10, 94, 58); }); P(() => { x.moveTo(20, 58); x.lineTo(108, 58); x.lineTo(96, 106); x.quadraticCurveTo(64, 116, 32, 106); x.closePath(); }, '#D9A45C'); P(() => { x.moveTo(27, 80); x.lineTo(101, 80); }); }
  if (i === 5) { P(() => { x.arc(64, 64, 46, 0, 7); }, '#BFE8CF'); P(() => { x.moveTo(40, 72); x.quadraticCurveTo(64, 100, 88, 72); }); x.beginPath(); x.arc(47, 52, 6, 0, 7); x.arc(81, 52, 6, 0, 7); x.fillStyle = ink; x.fill(); }
  if (i === 6) { P(() => { x.moveTo(64, 14); x.bezierCurveTo(74, 44, 100, 58, 100, 82); x.arc(64, 80, 36, .05, Math.PI - .05); x.bezierCurveTo(28, 58, 54, 44, 64, 14); }, '#4FB3CC'); }
  if (i === 7) { P(() => { x.moveTo(28, 100); x.bezierCurveTo(16, 40, 64, 16, 108, 20); x.bezierCurveTo(112, 70, 84, 110, 28, 100); }, '#8DBB4A'); P(() => { x.moveTo(18, 112); x.quadraticCurveTo(50, 78, 82, 48); }); }
  x.restore();
}
function iconAtlas() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d');
  for (let i = 0; i < 8; i++) { x.save(); x.translate(i % 4 * 128, Math.floor(i / 4) * 128); drawIcon(x, i); x.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; return t;
}

// ---- models packed by build.mjs
export const GEO = {};
export function loadModels(manifest, buf) {
  const inv = (c) => { c /= 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; }; const LUT = Array.from({ length: 256 }, (_, i) => inv(i));
  for (const m of manifest) {
    const skinned = !!m.body, out = { name: m.name, body: m.body, parts: [] };
    for (const p of m.parts) {
      const o = m.off + p.o, n = p.n, q = new Uint16Array(buf, o, n * 3); let k = o + Math.ceil(n * 6 / 4) * 4;
      const nn = new Int8Array(buf, k, n * 3); k += n * 3; const cc = new Uint8Array(buf, k, n * 3); k += n * 3;
      const pos = new Float32Array(n * 3), nor = new Int8Array(n * 3), col = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        const x = q[i * 3] / 65535 * m.s[0] + m.lo[0], y = q[i * 3 + 1] / 65535 * m.s[1] + m.lo[1], z = q[i * 3 + 2] / 65535 * m.s[2] + m.lo[2];
        if (skinned) { pos.set([x, y, z], i * 3); nor.set([nn[i * 3], nn[i * 3 + 1], nn[i * 3 + 2]], i * 3); }
        else { pos.set([x, z, -y], i * 3); nor.set([nn[i * 3], nn[i * 3 + 2], -nn[i * 3 + 1]], i * 3); }
        for (let j = 0; j < 3; j++) col[i * 3 + j] = skinned ? LUT[cc[i * 3 + j]] * .97 + [.030, .021, .017][j] : LUT[cc[i * 3 + j]];
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3, true)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      if (p.skin) { const I = new Uint8Array(buf, k, n * 2), W = new Uint8Array(buf, k + n * 2, n * 2), si = new Uint8Array(n * 4), sw = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { si[i * 4] = I[i * 2]; si[i * 4 + 1] = I[i * 2 + 1]; sw[i * 4] = W[i * 2]; sw[i * 4 + 1] = W[i * 2 + 1]; } g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4, true)); }
      if (p.k === 'L') { // soft leaves: light them as one round mass, not as single cards
        g.computeBoundingBox(); const b = g.boundingBox, cx = (b.min.x + b.max.x) / 2, cy = b.min.y * .7 + b.max.y * .3, cz = (b.min.z + b.max.z) / 2;
        if (!['sail', 'stall'].includes(m.name)) for (let i = 0; i < n; i++) { let x = pos[i * 3] - cx, y = (pos[i * 3 + 1] - cy) * 1.6 + .5, z = pos[i * 3 + 2] - cz; const l = Math.hypot(x, y, z) || 1; nor.set([x / l * 120, y / l * 120, z / l * 120], i * 3); }
      }
      g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf, m.off + p.i, p.t * 3), 1)); g.computeBoundingSphere();
      out.parts.push({ k: p.k, g });
    }
    GEO[m.name] = out;
  }
}
export function model(name, o = {}) {
  const r = new THREE.Group(); r.name = name;
  for (const p of GEO[name].parts) { const m = new THREE.Mesh(p.g, o.mat || M[p.k]); m.castShadow = o.cast !== false; m.receiveShadow = o.recv !== false; r.add(m); }
  if (o.x !== undefined) r.position.set(o.x, o.h || 0, o.z); if (o.r) r.rotation.y = o.r; if (o.s) r.scale.setScalar(o.s); return r;
}
