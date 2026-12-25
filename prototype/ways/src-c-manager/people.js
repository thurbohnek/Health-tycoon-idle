/* People: soft clay figures, jointed and animated in code. Origin is between the feet, up is negative. */
const SKINS=['#f0c39c','#dda377','#c18455','#9d6640','#7a4a30','#593525'];
const HAIRC=['#2b1c1c','#4a2c1e','#7a4526','#b36a35','#d9a659','#cfc8c0','#ece7de'];
const CLOTH={camp:['#a9683c','#8b5a3a','#c08a4a','#74704a','#d8bd90','#94503a','#6d5a52','#b99a6a'],
 water:['#f2e8d2','#7fb2c4','#3f7f99','#e7d3a8','#a9cfd2','#d99b72','#5b93a8','#fbf3e2'],
 herb:['#c9714a','#7e9a4b','#e9d3a2','#9c4f38','#b7bb6b','#e0a45e','#5f7f45','#f0dfba']};
function makeLook(seed,o={}){const r=rng(seed*7919+13),pick=a=>a[Math.floor(r()*a.length)];
 const age=o.age||(r()<.17?'child':r()<.3?'old':'adult');const skin=pick(SKINS);
 const L={id:'L'+seed,seed,age,skin,style:pick(['short','bun','long','braid','curly','afro','bob','short','band']),
  hair:age==='old'?pick([HAIRC[5],HAIRC[6]]):(SKINS.indexOf(skin)>2?pick([HAIRC[0],HAIRC[0],HAIRC[1]]):pick(HAIRC.slice(0,5))),
  beard:age!=='child'&&r()<.33,h:age==='child'?.7+r()*.1:age==='old'?.92:.95+r()*.13,w:.88+r()*.34,long:r()<.45,
  clothIdx:Math.floor(r()*8),trimIdx:Math.floor(r()*8),pattern:Math.floor(r()*4),cane:age==='old'&&r()<.6,brow:r()};
 if(L.beard&&(L.style==='bun'||L.style==='braid'||L.style==='long'))L.style=r()<.5?'bald':'short';
 Object.assign(L,o);let h=0;for(const q of JSON.stringify(o))h=(h*31+q.charCodeAt(0))|0;L.id='L'+seed+'_'+h;return L}
const era=p=>p.era||'camp';
function headSpr(L,mood,view,blink){return spr(`h${L.id}|${mood}|${view}|${blink?1:0}|${L.band||''}`,-26,-28,52,62,c=>{
 const s=L.skin,h=L.hair,back=view==='b',dx=back?0:3.2,st=L.style;const hg=lg(c,-12,-18,12,14,light(h,.28),h,dark(h,.35));
 /* hair behind the head */
 c.fillStyle=lg(c,0,-16,0,30,h,dark(h,.45));
 if(!back){if(st==='long'){c.beginPath();c.moveTo(-15,-8);c.bezierCurveTo(-22,10,-19,24,-13,28);c.quadraticCurveTo(0,31,11,26);c.bezierCurveTo(17,18,18,4,14,-8);c.fill()}
  if(st==='bob'){rr(c,-17.5,-10,33,25,11);c.fill()}
  if(st==='afro'){fillEll(c,-1,-5,22,20,hg)}
  if(st==='braid'){for(let i=0;i<5;i++)fillEll(c,-14-i*.5,6+i*5,5-i*.5,4,i%2?dark(h,.2):h)}
  if(st==='bun')fillEll(c,-4,-20,8,7.5,hg)}
 /* neck + ear + face */
 c.fillStyle=dark(s,.28);rr(c,-5,8,10,11,4);c.fill();
 if(!back){fillEll(c,-12.5+dx*.2,2,4,5,dark(s,.12));}
 c.beginPath();c.moveTo(-14,-4);c.bezierCurveTo(-15,10,-8,16.5,1,16.5);c.bezierCurveTo(10,16.5,15.5,9,14.5,-4);c.bezierCurveTo(14,-15,-13,-15,-14,-4);c.closePath();
 c.fillStyle=rg(c,5,-3,2,25,light(s,.24),s,dark(s,.27));c.fill();
 if(!back){
  c.save();c.clip();fillEll(c,dx-7.5,6.5,4.6,3.2,rgba('#e0604c',mood==='sad'?.12:.3));fillEll(c,dx+8.5,6.5,4.2,3.2,rgba('#e0604c',mood==='sad'?.12:.3));c.restore();
  if(L.beard){c.beginPath();c.moveTo(-13,2);c.bezierCurveTo(-13,15,-7,21,2,21);c.bezierCurveTo(11,21,16,14,14.5,2);c.quadraticCurveTo(12,7,dx+4,6.4);c.quadraticCurveTo(dx,5.4,dx-4.5,6.4);c.quadraticCurveTo(-10,7,-13,2);c.fillStyle=lg(c,0,2,0,20,light(h,.1),dark(h,.25));c.fill()}
  const ink='#2a1a22',ey=0.6;
  for(const e of[-5.2,5.6]){const x=dx+e;
   if(blink||mood==='joy'){c.beginPath();c.lineWidth=1.7;c.lineCap='round';c.strokeStyle=ink;if(mood==='joy')c.arc(x,ey+1.2,2.5,Math.PI*1.1,Math.PI*1.9);else{c.moveTo(x-2.2,ey+.6);c.lineTo(x+2.2,ey+.6)}c.stroke()}
   else{fillEll(c,x,ey,2.15,2.75,ink);fillEll(c,x+.8,ey-1,.8,.9,'#fff')}
   c.beginPath();c.lineWidth=1.6;c.strokeStyle=L.age==='old'?dark(h,.25):dark(h,.1);const q=e<0?-1:1,b=mood==='sad'?1.7:mood==='joy'?-.4:0;
   c.moveTo(x-2.6*q*-1,ey-5.6-(mood==='joy'?1:0)+(b*.9));c.lineTo(x-2.8*q,ey-5.4-(mood==='joy'?1:0)-b*.8);c.stroke()}
  c.fillStyle=rgba(dark(s,.32),.55);ell(c,dx+.6,4.2,1.9,1.4);c.fill();
  c.beginPath();c.strokeStyle=dark(s,.62);c.lineWidth=1.6;c.lineCap='round';
  if(mood==='sad'){c.arc(dx+.3,12.6,3,Math.PI*1.2,Math.PI*1.8);c.stroke()}
  else if(mood==='joy'){c.moveTo(dx-3.8,8.2);c.quadraticCurveTo(dx+.4,8.8,dx+4.4,8.2);c.quadraticCurveTo(dx+.4,14.5,dx-3.8,8.2);c.fillStyle='#8a2f33';c.fill()}
  else{c.arc(dx+.3,6.8,3.4,Math.PI*.2,Math.PI*.8);c.stroke()}
 }
 /* hair on top */
 c.fillStyle=hg;
 if(back){if(st==='bald'){fillEll(c,0,5,15,9,h)}else{c.beginPath();c.moveTo(-15.5,-3);c.bezierCurveTo(-18,-22,18,-22,15.5,-3);const b=st==='long'?28:st==='bob'?15:9;c.bezierCurveTo(18,b*.7,12,b,0,b);c.bezierCurveTo(-12,b,-18,b*.7,-15.5,-3);c.fill();
   if(st==='afro')fillEll(c,0,-4,22,20,hg);if(st==='bun')fillEll(c,0,-14,9,8,hg);if(st==='braid')for(let i=0;i<6;i++)fillEll(c,0,8+i*4.2,5-i*.5,3.6,i%2?dark(h,.2):h)}}
 else if(st==='bald'){c.beginPath();c.moveTo(-14.6,-3);c.quadraticCurveTo(-16,4,-13,7);c.quadraticCurveTo(-10.5,2,-11.5,-4);c.fill();fillEll(c,4,-10,5,2,rgba('#ffffff',.25),-.2)}
 else{c.beginPath();c.moveTo(-15.6,3);c.bezierCurveTo(-20,-22,17,-24,15.6,-1);
  if(st==='short'||st==='band'){c.bezierCurveTo(13,-8,8,-10,2,-8);c.bezierCurveTo(-4,-6.5,-9,-7,-11,3)}
  else if(st==='curly'){for(let i=0;i<5;i++)c.arc(12-i*5.4,-7+(i==4?4:0),3.4,0,Math.PI)}
  else if(st==='afro'){c.bezierCurveTo(12,-10,-6,-11,-12,2)}
  else{c.bezierCurveTo(12,-9,6,-11,0,-12);c.bezierCurveTo(-4,-7,-9,-4,-11.5,5)}
  c.closePath();c.fill();
  c.strokeStyle=rgba('#fff3d8',.25);c.lineWidth=1.6;c.lineCap='round';c.beginPath();c.arc(1,-3,14,Math.PI*1.35,Math.PI*1.72);c.stroke()}
 if(L.band||st==='band'){c.strokeStyle=L.band||'#d9b98c';c.lineWidth=3.6;c.beginPath();c.moveTo(-15.4,-3);c.quadraticCurveTo(0,-11.5,15.2,-4.5);c.stroke()}
 if(L.scarfHat){c.fillStyle=lg(c,-15,-18,15,5,light(L.scarfHat,.25),L.scarfHat,dark(L.scarfHat,.25));c.beginPath();c.moveTo(-16,4);c.bezierCurveTo(-21,-24,20,-25,16,-3);c.bezierCurveTo(6,-11,-6,-11,-16,4);c.fill()}
})}
function torsoSpr(L,e,o){const cs=CLOTH[e],col=o.col||L.col||cs[L.clothIdx],tr=L.trim||cs[(L.trimIdx+(L.trimIdx===L.clothIdx?3:0))%8];const hem=L.long?-7:-19;
 return spr(`t${L.id}|${e}|${o.scarf||''}|${o.sash||''}|${o.apron||''}|${col}`,-26,-68,52,68,c=>{const w=L.w,W=11.5*w,B=(L.long?15.5:14.5)*w;
  const shape=()=>{c.beginPath();c.moveTo(-W+2,-59);c.quadraticCurveTo(0,-63.5,W-2,-59);c.quadraticCurveTo(W+2.5,-57,W+1.5,-48);c.quadraticCurveTo(W-.5,-36,B,hem);c.quadraticCurveTo(0,hem+5,-B,hem);c.quadraticCurveTo(-W+.5,-36,-W-1.5,-48);c.quadraticCurveTo(-W-2.5,-57,-W+2,-59);c.closePath()};
  shape();c.fillStyle=lg(c,-B,-50,B,-28,light(col,.24),[.45,col],[1,dark(col,.34)]);c.fill();c.save();c.clip();
  c.fillStyle=lg(c,0,-60,0,hem,'rgba(255,240,210,.18)','rgba(60,30,50,0)','rgba(60,30,50,.28)');c.fillRect(-26,-68,52,68);
  /* folds */c.strokeStyle=rgba(dark(col,.55),.25);c.lineWidth=1.5;for(const f of[-.5,.05,.55]){c.beginPath();c.moveTo(f*W*.8,-34);c.quadraticCurveTo(f*B*.9,-22,f*B*1.1,hem+4);c.stroke()}
  if(L.pattern===0){c.strokeStyle=tr;c.lineWidth=2.4;c.beginPath();c.moveTo(-B,hem-3);c.quadraticCurveTo(0,hem+2,B,hem-3);c.stroke()}
  if(L.pattern===1){c.fillStyle=tr;for(let i=-3;i<4;i++){c.beginPath();c.moveTo(i*5-2.5,hem-2);c.lineTo(i*5,hem-7);c.lineTo(i*5+2.5,hem-2);c.fill()}}
  if(L.pattern===2){c.fillStyle=rgba(tr,.8);const r=rng(L.seed);for(let i=0;i<9;i++)fillEll(c,(r()-.5)*24,-52+r()*32,1.7,1.4,rgba(tr,.75))}
  if(L.pattern===3){c.strokeStyle=rgba(tr,.85);c.lineWidth=2;c.beginPath();c.moveTo(-3,-60);c.lineTo(-4,hem+5);c.moveTo(3,-60);c.lineTo(4,hem+5);c.stroke()}
  if(o.apron){c.fillStyle=lg(c,-8,0,10,0,light(o.apron,.2),o.apron);c.beginPath();c.moveTo(-6,-52);c.lineTo(7,-52);c.lineTo(10.5,hem-2);c.lineTo(-9,hem-2);c.fill()}
  c.fillStyle=dark(tr,.2);c.beginPath();c.moveTo(-B,-37);c.quadraticCurveTo(0,-33,B,-37);c.lineTo(B,-33);c.quadraticCurveTo(0,-29,-B,-33);c.fill();
  if(o.sash){c.strokeStyle=dark(o.sash,.2);c.lineWidth=6;c.beginPath();c.moveTo(-W-2,-59);c.lineTo(W+2,-33);c.stroke();c.strokeStyle=light(o.sash,.3);c.lineWidth=3.4;c.beginPath();c.moveTo(-W-2,-59.6);c.lineTo(W+2,-33.6);c.stroke()}
  c.restore();
  if(o.scarf){const k=o.scarf;c.fillStyle=lg(c,-10,-62,10,-52,light(k,.35),k,dark(k,.25));c.beginPath();c.moveTo(-10,-61);c.quadraticCurveTo(0,-57,10,-61);c.quadraticCurveTo(14,-56,9,-52.5);c.quadraticCurveTo(0,-48,-9,-52.5);c.quadraticCurveTo(-14,-56,-10,-61);c.fill();
   c.beginPath();c.moveTo(-9,-54);c.quadraticCurveTo(-13,-45,-10,-35);c.lineTo(-4,-36);c.quadraticCurveTo(-6,-46,-4,-52);c.fill()}
 })}
function limb(c,x0,y0,x1,y1,l,bend,w0,w1,c0,c1,hand){let dx=x1-x0,dy=y1-y0,d=Math.hypot(dx,dy)||.01;const m=l*2;if(d>m){dx*=m/d;dy*=m/d;d=m}const h=Math.sqrt(Math.max(0,l*l-d*d/4)),mx=x0+dx/2-dy/d*h*bend,my=y0+dy/2+dx/d*h*bend,ex=x0+dx,ey=y0+dy;
 c.lineCap='round';c.strokeStyle=c1;c.lineWidth=w1;c.beginPath();c.moveTo(mx,my);c.lineTo(ex,ey);c.stroke();
 if(hand)fillEll(c,ex,ey,w1*.62,w1*.62,c1);
 c.strokeStyle=c0;c.lineWidth=w0;c.beginPath();c.moveTo(x0,y0);c.lineTo(mx,my);c.stroke();return[ex,ey]}
/* pose → hand targets (left, right), head tilt, body lean */
function drawPerson(c,p,t){const L=p.look,e=era(p),k=(p.k||.6)*L.h;let mood=p.mood||'ok';
 const bl=((t*.9+L.seed*1.7)%3.7)<.13;const walk=p.moving,ph=p.phase||0;let pose=p.pose||'idle';
 const back=p.back&&pose!=='lie';const br=Math.sin(t*2.1+L.seed)*.8;
 const col=(p.col||L.col||CLOTH[e][L.clothIdx]);const sl=dark(col,.12),skin=L.skin,sk2=dark(skin,.14);
 c.save();c.globalAlpha*=p.alpha===undefined?1:p.alpha;
 const kx=k*(p.face<0?-1:1);
 if(pose==='lie'){c.scale(k,k);c.translate(-37,-7);c.rotate(-Math.PI/2);c.scale(1,1);
   /* lying, head to the left, under a blanket */
   c.translate(0,0);c.scale(1,1);const T=torsoSpr(L,e,{});c.save();c.translate(0,75);
   fillEll(c,-5,-2,4,5.5,sk2);fillEll(c,5,-2,4,5.5,skin);put(c,T);
   c.save();c.translate(0,-73);c.rotate(.12);put(c,headSpr(L,mood,'f',bl||mood!=='sad'&&false));c.restore();
   c.beginPath();c.moveTo(-15,-46);c.quadraticCurveTo(0,-50+br,15,-46);c.quadraticCurveTo(19,-25,16,-6);c.quadraticCurveTo(0,-1,-16,-6);c.quadraticCurveTo(-19,-25,-15,-46);
   const bc=p.blanket||'#9c6a48';c.fillStyle=lg(c,-15,0,15,0,dark(bc,.25),bc,light(bc,.25));c.fill();c.strokeStyle=rgba('#fff4e2',.5);c.lineWidth=2.4;c.beginPath();c.moveTo(-14.5,-42);c.quadraticCurveTo(0,-46+br,14.5,-42);c.stroke();c.strokeStyle=rgba('#2a1a2e',.18);c.beginPath();c.moveTo(-16,-24);c.quadraticCurveTo(0,-20,16,-24);c.stroke();
   c.restore();c.restore();return}
 c.scale(kx,k);
 let bob=walk?-Math.abs(Math.sin(ph))*2.6:0,lean=walk?.06:0,hd=0,hy=0,LH=[-15+br*.4,-33],RH=[15-br*.4,-33],bL=1,bR=-1,sit=0,cheek=0;
 const n=p.need;
 if(pose==='bathe'){c.beginPath();c.rect(-60,-140,120,140);c.clip();c.translate(0,31+br*1.2);LH=[-19+Math.sin(t*1.7+L.seed)*4,-36];RH=[19+Math.sin(t*1.9+L.seed)*4,-36];if(mood==='joy'){LH=[-20,-66+Math.sin(t*8)*8];RH=[20,-66+Math.cos(t*8)*8];bL=-1;bR=1}}
 else if(pose==='kneel'){c.translate(0,13);sit=2}
 else if(pose==='sit'){c.translate(0,15);sit=1}
 if(walk){const a=Math.sin(ph)*9;LH=[-13-a*.5,-34-Math.abs(a)*.3];RH=[13-a*.5,-34-Math.abs(a)*.3]}
 if(mood==='sad'&&pose!=='bathe'){lean+=.09;hd=.1;hy=2.5;
  if(n===0){LH=[-3,-39+br];RH=[7,-37+br]}else if(n===1){cheek=1;hd=.2}else if(n===2){LH=[3,-41];RH=[5,-43+br]}else{hy=5;hd=.16}}
 if(pose==='cheer'){const u=Math.sin(t*9+L.seed);LH=[-19,-82+u*5];RH=[19,-82-u*5];bob-=Math.abs(Math.sin(t*5+L.seed))*8;bL=-1;bR=1}
 else if(pose==='wave'){RH=[20+Math.sin(t*10)*4,-84];bR=1}
 else if(pose==='carry'){LH=[-8,-43];RH=[11,-43]}
 else if(pose==='work'||pose==='kneel'){const u=t*4+L.seed;LH=[4+Math.sin(u)*4,-36+Math.cos(u)*2.5];RH=[17+Math.sin(u+.9)*4,-34+Math.cos(u+.9)*3];lean+=.12+Math.sin(u*.5)*.02;hd=.1}
 else if(pose==='stir'){const u=t*3.2;LH=[9+Math.cos(u)*5,-44+Math.sin(u)*2];RH=[15+Math.cos(u)*5,-40+Math.sin(u)*2];lean+=.05}
 else if(pose==='dangle'){const u=t*13;LH=[-20,-74+Math.sin(u)*5];RH=[20,-74+Math.cos(u)*5];bL=-1;bR=1;lean=Math.sin(t*6)*.12}
 else if(pose==='chat'){RH=[17+Math.sin(t*3+L.seed)*3,-46+Math.sin(t*4.4+L.seed)*4];hd=Math.sin(t*1.6+L.seed)*.07}
 else if(pose==='cross'){LH=[4,-44];RH=[-3,-41]}
 if(p.gaze&&!walk)hd+=p.gaze*.1;
 /* legs */
 const lg0=L.long?dark(col,.35):sk2,hip=-22;
 if(pose!=='bathe'){
 if(sit){fillEll(c,8,-15,9,5,dark(lg0,.05));fillEll(c,-6,-15,9,5,lg0);if(sit===1){fillEll(c,15,-14.5,4.6,3.4,dark(skin,.3));fillEll(c,3,-13.5,4.6,3.4,dark(skin,.22))}}
 else{const s=walk?Math.sin(ph):0,q=walk?Math.cos(ph):0,dg=pose==='dangle';
  for(const sd of[-1,1]){const a=s*sd,lift=walk?Math.max(0,-q*sd)*5:0,fx=sd*5.4+a*9+(dg?Math.sin(t*9+sd)*5:0),fy=-2.5-lift+(dg?2:0);
   c.strokeStyle=sd<0?dark(lg0,.16):lg0;c.lineWidth=7.6;c.lineCap='round';c.beginPath();c.moveTo(sd*5,hip+bob);c.quadraticCurveTo(sd*5+a*7+1,(hip+fy)/2,fx,fy-2);c.stroke();
   fillEll(c,fx+2.2,fy,5.6,3.2,dark('#6d4630',sd<0?.35:.15))}}}
 c.translate(0,bob);c.translate(0,-22);c.rotate(lean);c.translate(0,22);
 const by=-55,W=11*L.w;const armL=()=>limb(c,-W,by,LH[0],LH[1],13.5,bL,8.6,6.6,sl,sk2,1),armR=()=>cheek?(c.lineCap='round',c.strokeStyle=skin,c.lineWidth=6.6,c.beginPath(),c.moveTo(W+7,by+12),c.lineTo(10,-66),c.stroke(),fillEll(c,10,-67,4.3,4.6,skin),c.strokeStyle=sl,c.lineWidth=8.6,c.beginPath(),c.moveTo(W,by),c.lineTo(W+7,by+12),c.stroke()):limb(c,W,by,RH[0],RH[1],13.5,bR,8.6,6.6,mix(sl,col,.5),skin,1);
 if(p.basket){put(c,basketBack())}
 const frontArms=pose==='carry'||pose==='work'||pose==='kneel'||pose==='stir'||pose==='cross'||(mood==='sad'&&n<3&&pose!=='bathe'&&n!==1);
 if(!frontArms){armL()}
 if(back&&!p.basket&&frontArms){armL();armR()}
 put(c,torsoSpr(L,e,{scarf:p.scarf,sash:p.sash,apron:p.apron,col:p.col}));
 c.save();c.translate(0,-74+hy-br*.3);c.rotate(hd);put(c,headSpr(L,mood,back?'b':'f',bl));c.restore();
 if(!back||!frontArms){if(frontArms)armL();armR()}
 if(p.basket&&back)put(c,basketBack());
 if(p.item==='herbs'||p.item==='jar'||p.item==='towel')drawItem(c,p.item,2,-47,1);
 if(p.item==='ladle'){c.strokeStyle='#8b5a3a';c.lineWidth=2.6;c.beginPath();c.moveTo(12+Math.cos(t*3.2)*5,-46);c.lineTo(20+Math.cos(t*3.2)*6,-14);c.stroke()}
 if(p.item==='jug')put(c,jugSpr('#b5694a'),17,-36,1);
 if(p.item==='seed')put(c,seedSpr(),4,-34,1);
 if(L.cane&&!sit&&pose!=='bathe'&&pose!=='cheer'){c.strokeStyle='#6b452e';c.lineWidth=2.6;c.beginPath();c.moveTo(18,-36);c.lineTo(20,-1);c.stroke();}
 c.restore()}
function basketBack(){return spr('bask',-20,-66,40,44,c=>{c.fillStyle=lg(c,-15,0,15,0,'#c89a5c','#a87842','#6f4a2c');c.beginPath();c.moveTo(-14,-56);c.lineTo(14,-56);c.quadraticCurveTo(13,-32,8,-27);c.lineTo(-8,-27);c.quadraticCurveTo(-13,-32,-14,-56);c.fill();c.strokeStyle='rgba(70,40,24,.4)';c.lineWidth=1.3;for(let y=-52;y<-28;y+=4.5){c.beginPath();c.moveTo(-13,y);c.quadraticCurveTo(0,y+3,13,y);c.stroke()}for(let i=0;i<9;i++)leaf(c,-12+i*3,-56,11,-1.57+(i-4)*.16,i%2?'#7f9d45':'#5d7f35')})}
function leaf(c,x,y,l,a,col){c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(l*.45,-l*.32,l,0);c.quadraticCurveTo(l*.45,l*.32,0,0);c.fillStyle=col;c.fill();c.restore()}
function herbSpr(){return spr('herb',-12,-16,24,28,c=>{for(let i=0;i<9;i++)leaf(c,0,5,15,-1.57+(i-4)*.24,['#8fae4e','#6f9240','#a8c765'][i%3]);c.fillStyle='#d8b77c';rr(c,-3,3,6,4,1.5);c.fill();c.strokeStyle='#5d7f35';c.lineWidth=2;c.beginPath();c.moveTo(-1.5,7);c.lineTo(-2.5,11);c.moveTo(1.5,7);c.lineTo(2.5,11);c.stroke()})}
function jarSpr(col='#b5694a',lid='#e9d3a2'){return spr('jar'+col+lid,-9,-13,18,24,c=>{c.fillStyle=lg(c,-7,0,8,0,light(col,.4),col,dark(col,.35));c.beginPath();c.moveTo(-4,-8);c.bezierCurveTo(-9,-3,-8,8,-4,10);c.lineTo(4,10);c.bezierCurveTo(8,8,9,-3,4,-8);c.fill();c.fillStyle=lid;rr(c,-5,-11,10,4,1.6);c.fill();c.strokeStyle=rgba('#fff4e2',.6);c.lineWidth=1.3;c.beginPath();c.moveTo(-6.6,1);c.quadraticCurveTo(0,3.4,6.6,1);c.stroke()})}
function jugSpr(col){return spr('jug'+col,-12,-16,28,34,c=>{c.strokeStyle=dark(col,.2);c.lineWidth=3;c.beginPath();c.arc(8,-3,6,-1.4,1.5);c.stroke();c.fillStyle=lg(c,-9,0,9,0,light(col,.4),col,dark(col,.35));c.beginPath();c.moveTo(-4,-13);c.lineTo(5,-13);c.quadraticCurveTo(3,-8,7,-3);c.bezierCurveTo(12,6,7,14,0,14);c.bezierCurveTo(-8,14,-11,6,-6,-3);c.quadraticCurveTo(-2,-8,-4,-13);c.fill();c.strokeStyle='#a9e3ec';c.lineWidth=1.8;c.beginPath();c.moveTo(-8,2);c.quadraticCurveTo(0,5,8.4,2);c.stroke()})}
function seedSpr(){return spr('seed',-16,-16,32,30,c=>{for(let i=0;i<9;i++)leaf(c,-9+i*2.2,-2,11,-1.57+(i-4)*.18,i%2?'#b9d477':'#7fa043');c.fillStyle=lg(c,-13,0,13,0,'#d9ab6a','#b5834a','#7a5230');c.beginPath();c.moveTo(-13,-3);c.lineTo(13,-3);c.quadraticCurveTo(11,10,5,11);c.lineTo(-5,11);c.quadraticCurveTo(-11,10,-13,-3);c.fill();c.strokeStyle='rgba(70,40,24,.4)';c.lineWidth=1.2;for(let y=0;y<9;y+=3.4){c.beginPath();c.moveTo(-12,y);c.quadraticCurveTo(0,y+2.4,12,y);c.stroke()}})}
function towelSpr(){return spr('towel',-13,-9,26,18,c=>{c.fillStyle=lg(c,0,-8,0,8,'#fffaf0','#e3d6c0');rr(c,-11,-7,22,13,4);c.fill();c.strokeStyle='#5fa8bb';c.lineWidth=2;c.beginPath();c.moveTo(-6,-7);c.lineTo(-6,6);c.moveTo(6,-7);c.lineTo(6,6);c.stroke();c.strokeStyle='rgba(90,60,50,.25)';c.lineWidth=1;c.beginPath();c.moveTo(-10,-1);c.lineTo(10,-1);c.stroke()})}
function drawItem(c,i,x,y,k){put(c,i==='herbs'?herbSpr():i==='jar'?jarSpr():towelSpr(),x,y,k)}
