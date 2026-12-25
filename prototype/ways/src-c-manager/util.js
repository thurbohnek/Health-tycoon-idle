'use strict';
const TAU=Math.PI*2, clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
const backOut=t=>{t=clamp(t);const c=1.4;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)};
const dist=(ax,ay,bx,by)=>Math.hypot(ax-bx,ay-by);
function rng(seed){let s=seed>>>0||1;return()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const hexRgb=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]};
const rgbHex=a=>'#'+a.map(v=>Math.round(clamp(v,0,255)).toString(16).padStart(2,'0')).join('');
const mixc={};
function mix(a,b,t){const k=a+b+t;if(mixc[k])return mixc[k];const A=hexRgb(a),B=hexRgb(b);return mixc[k]=rgbHex(A.map((v,i)=>lerp(v,B[i],t)))}
const dark=(c,t)=>mix(c,'#2a1a2e',t), light=(c,t)=>mix(c,'#fff3d8',t);
const rgba=(h,a)=>{const c=hexRgb(h);return`rgba(${c[0]},${c[1]},${c[2]},${a})`};
function mk(w,h){const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c}
function lg(c,x0,y0,x1,y1,...st){const g=c.createLinearGradient(x0,y0,x1,y1);st.forEach((s,i)=>Array.isArray(s)?g.addColorStop(s[0],s[1]):g.addColorStop(i/(st.length-1),s));return g}
function rg(c,x,y,r0,r1,...st){const g=c.createRadialGradient(x,y,r0,x,y,r1);st.forEach((s,i)=>Array.isArray(s)?g.addColorStop(s[0],s[1]):g.addColorStop(i/(st.length-1),s));return g}
function rr(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r)}
function ell(c,x,y,rx,ry,rot=0){c.beginPath();c.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),rot,0,TAU)}
function fillEll(c,x,y,rx,ry,col,rot=0){ell(c,x,y,rx,ry,rot);c.fillStyle=col;c.fill()}
/* Pictures drawn once by code and reused. No image files. */
const SPR=new Map();let SPR_RES=2.2;
function spr(key,x0,y0,w,h,fn,res){let s=SPR.get(key);if(!s){const R=res||SPR_RES;const cv=mk(w*R,h*R);const c=cv.getContext('2d');c.scale(R,R);c.translate(-x0,-y0);fn(c);s={cv,x0,y0,w,h};SPR.set(key,s)}return s}
function put(c,s,x=0,y=0,k=1){c.drawImage(s.cv,x+s.x0*k,y+s.y0*k,s.w*k,s.h*k)}
function glow(c,x,y,r,col,a=1,ry){const s=spr('glow'+col,-32,-32,64,64,g=>{g.fillStyle=rg(g,0,0,0,32,[0,rgba(col,1)],[.25,rgba(col,.55)],[.55,rgba(col,.18)],[1,rgba(col,0)]);g.fillRect(-32,-32,64,64)},2);
 const ga=c.globalAlpha;c.globalAlpha=ga*a;c.drawImage(s.cv,x-r,y-(ry||r),r*2,(ry||r)*2);c.globalAlpha=ga}
function shadowBlob(c,x,y,rx,ry,a=.3){const s=spr('shb',-32,-32,64,64,g=>{g.fillStyle=rg(g,0,0,0,32,[0,'rgba(52,28,44,1)'],[.45,'rgba(52,28,44,.7)'],[1,'rgba(52,28,44,0)']);g.fillRect(-32,-32,64,64)},1);
 const ga=c.globalAlpha;c.globalAlpha=ga*a;c.drawImage(s.cv,x-rx,y-ry,rx*2,ry*2);c.globalAlpha=ga}
