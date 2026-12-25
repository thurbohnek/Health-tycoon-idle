/* Puts the picture together every frame: sky, hills, ground, buildings, people, light, sparks. */
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const view={W:390,H:844,s:1,dpr:1,q:1,cam:{x:195,y:415,z:1.16},tgt:{x:195,y:415,z:1.16},L:{},fx:[],texts:[],ring:0,flash:0,fireBig:0,light:0,hum:0,shake:0,embers:0,dogT:0,gold:0};
const cvs=document.getElementById('world'),cx=cvs.getContext('2d',{alpha:false});let ghostCv=null;
function resize(){const v=view;v.W=innerWidth;v.H=innerHeight;v.s=Math.min(v.W/390,v.H/844);v.s=Math.max(v.s,.62);v.dpr=Math.min(devicePixelRatio||1,2.5)*v.q;cvs.width=Math.round(v.W*v.dpr);cvs.height=Math.round(v.H*v.dpr);
 const hw=v.W/v.s/2/.86+16,hh=v.H/v.s/2/.86+16;VL=Math.floor(195-hw);VR=Math.ceil(195+hw);VT=Math.floor(Math.min(-30,360-hh));VB=Math.ceil(Math.max(900,410+hh));
 v.L={};ghostCv=null;SPR_RES=clamp(v.s*v.dpr*1.15,1.2,3)}
function L(name){const v=view;if(v.L[name])return v.L[name];const res=Math.min(v.s*v.dpr,2);const f={skyD:[c=>paintSky(c,'dusk'),.7],skyM:[c=>paintSky(c,'morn'),.7],hillD:[c=>paintHills(c,'dusk'),1],hillM:[c=>paintHills(c,'morn'),1],camp:[c=>{paintGround(c,'camp');paintCut(c,'camp')},1.05],water:[c=>{paintGround(c,'water');paintCut(c,'water')},1.05],herb:[c=>{paintGround(c,'herb');paintCut(c,'herb')},1.05]}[name];return v.L[name]=layer(f[0],Math.max(.7,res*f[1]))}
const toScreen=(sx,sy)=>{const v=view,c=v.cam;return[v.W/2+(sx-c.x)*c.z*v.s,v.H/2+(sy-c.y)*c.z*v.s]};
const toScene=(px,py)=>{const v=view,c=v.cam;return[(px-v.W/2)/(c.z*v.s)+c.x,(py-v.H/2)/(c.z*v.s)+c.y]};
const toM=(sx,sy)=>[(sx-15)/36,(sy-190)/28.5];
/* ---------- small effects ---------- */
function fx(o){if(view.fx.length>(view.q<.8?140:260))view.fx.shift();o.t=0;view.fx.push(o)}
function burst(x,y,n,col,o={}){for(let i=0;i<n;i++){const a=Math.random()*TAU,v=(o.v||50)*(.4+Math.random()*.8);fx({k:'dot',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.7-(o.up||30),g:o.g===undefined?120:o.g,l:.5+Math.random()*.6,r:(o.r||2.2)*(.6+Math.random()*.8),col,add:o.add})}}
function sparkle(x,y,n=8,col='#8ccdb8'){for(let i=0;i<n;i++)fx({k:'star',x:x+(Math.random()-.5)*34,y:y-Math.random()*50,vx:0,vy:-14-Math.random()*20,g:0,l:.7+Math.random()*.6,r:3+Math.random()*3.6,col,add:1,d:Math.random()*.3})}
function puff(x,y,n=8,col='#e9c79a'){for(let i=0;i<n;i++)fx({k:'puff',x:x+(Math.random()-.5)*40,y:y+(Math.random()-.5)*8,vx:(Math.random()-.5)*44,vy:-8-Math.random()*18,g:0,l:.8+Math.random()*.5,r:8+Math.random()*10,col})}
function floatText(x,y,s,col='#12343B',big=0){view.texts.push({x,y,s,col,big,t:0});if(view.texts.length>9)view.texts.shift()}
function flyer(item,x0,y0,x1,y1,d,l=.55,h=60,cb){fx({k:'fly',item,x:x0,y:y0,x0,y0,x1,y1,l,h,d,cb,vx:0,vy:0,g:0})}
function drawFx(c,dt,screenPass){for(const p of view.fx){if(!!p.scr!==!!screenPass)continue;if(p.d>0){p.d-=dt;continue}p.t+=dt;const f=p.t/p.l;if(f>=1){p.done=1;if(p.cb)p.cb();continue}
  p.vy+=(p.g||0)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;c.save();
  if(p.k==='dot'){if(p.add)c.globalCompositeOperation='lighter';c.globalAlpha=1-f*f;fillEll(c,p.x,p.y,p.r,p.r,p.col)}
  else if(p.k==='star'){c.globalCompositeOperation='lighter';c.globalAlpha=Math.sin(f*Math.PI);const r=p.r;c.translate(p.x,p.y);glow(c,0,0,r*2.2,p.col,.7);c.fillStyle='#fffbe8';c.beginPath();for(let i=0;i<8;i++){const a=i*TAU/8,q=i%2?r*.22:r;c.lineTo(Math.cos(a)*q,Math.sin(a)*q)}c.fill()}
  else if(p.k==='puff'){const r=p.r*(1+f*1.6);c.globalAlpha=(1-f)*.5;const s=spr('puff'+p.col,-32,-32,64,64,g=>{g.fillStyle=rg(g,-6,-8,0,32,[0,rgba(light(p.col,.4),1)],[.5,rgba(p.col,.6)],[1,rgba(p.col,0)]);g.fillRect(-32,-32,64,64)},1);c.drawImage(s.cv,p.x-r,p.y-r,r*2,r*2);p.vx*=.96}
  else if(p.k==='ring'){c.globalAlpha=1-f;ell(c,p.x,p.y,p.r*(.3+f),p.r*(.3+f)*(p.fl||.45));c.strokeStyle=p.col;c.lineWidth=p.w||2;c.stroke()}
  else if(p.k==='fly'){const e=smooth(f),x=lerp(p.x0,p.x1,e),y=lerp(p.y0,p.y1,e)-Math.sin(e*Math.PI)*p.h;c.translate(x,y);c.rotate((p.spin||0)*f);if(p.item==='coin'){coinSpr(c,p.r||7,p.t)}else drawItem(c,p.item,0,0,p.r||1)}
  c.restore()}
 view.fx=view.fx.filter(p=>!p.done)}
function coinSpr(c,r,t=0){const s=spr('coin',-10,-10,20,20,g=>{fillEll(g,.6,1.2,9,9,'#6b301b');fillEll(g,0,0,9,9,lg(g,-7,-8,7,8,'#f0a873','#c06a3e','#8a4026'));fillEll(g,0,0,6.6,6.6,lg(g,-6,-6,6,6,'#b05c34','#d98a58'));leaf(g,0,4,7.6,-2.2,'#ffe3bd');leaf(g,0,4,7.6,-.95,'#ffe3bd');fillEll(g,0,4,1.2,1.2,'#ffe3bd')},4);c.drawImage(s.cv,-r*Math.max(.35,Math.abs(Math.cos(t*4))),-r,2*r*Math.max(.35,Math.abs(Math.cos(t*4))),r*2)}
/* ---------- buildings per stage ---------- */
const DP={};function deco(key,o){let p=DP[key];if(!p)p=DP[key]=Object.assign({mood:'ok',pose:'idle',face:1,k:.56},o,{look:makeLook(o.seed||900,o.look)});return p}
const rooms={order:[0,1,2],drag:-1,dx:0,dy:0,x:[-112,0,112]};
/* three cut-open rooms. Content is drawn round 0; drag one sideways to swap it with another */
function roomIn(c,t,path,i){const W=path==='water';const at=(x,p,o,tt=t)=>{c.save();c.translate(x,-4);shadowBlob(c,0,0,11,3.5,.35);drawPerson(c,Object.assign(p,o),tt);c.restore()};
 if(i===0){at(-24,deco('rA'+path,{seed:901,era:path,look:{age:'adult',style:'long',h:.86}}),{pose:W?'chat':'stir',mood:'joy'});if(!W){c.save();c.translate(-8,-2);c.scale(.62,.62);put(c,spr('mort',-14,-22,28,28,g=>{g.fillStyle=lg(g,-10,0,10,0,'#cfc2ae','#8f8478');g.beginPath();g.moveTo(-11,-14);g.lineTo(11,-14);g.quadraticCurveTo(9,2,4,3);g.lineTo(-4,3);g.quadraticCurveTo(-9,2,-11,-14);g.fill()}));c.restore()}
  at(20,deco('rB'+path,{seed:905,era:path,face:-1,look:{h:.82,style:'bun',beard:false}}),{pose:W?'chat':'work',mood:'ok'},t+2)}
 if(i===1){if(W){for(const x of[-34,34]){c.save();c.translate(x,-6);c.scale(.8,.8);put(c,jugSpr(x<0?'#3f8fa8':'#d99b72'));c.restore()}at(-20,deco('rC',{seed:911,era:path,look:{h:.86}}),{pose:Math.sin(t*.5)>0?'work':'carry',item:Math.sin(t*.5)>0?null:'towel'})}
  else{shelfWallAt(c,0,-6,86,44,5);const u=Math.sin(t*.4);at(u*30,deco('rC2',{seed:913,era:path,look:{h:.84}}),{pose:'carry',item:'jar',moving:Math.abs(Math.cos(t*.4))>.3,phase:t*8,face:Math.cos(t*.4)>0?1:-1})}}
 if(i===2){at(-14,deco('rD'+path,{seed:921,era:path,look:{age:'old',h:.84}}),{pose:'sit',mood:'ok'});at(12,deco('rE'+path,{seed:925,era:path,face:-1,look:{h:.84,beard:false}}),{pose:'work',mood:'joy',sash:'#8CCDB8'},t+1)}
 c.save();c.globalCompositeOperation='lighter';glow(c,0,-44,46,'#ffc26b',.34+Math.sin(t*4+i)*.04);c.restore()}
function roomFolk(path){return[(c,t)=>{rooms.order.forEach((id,slot)=>{if(rooms.drag===slot)return;c.save();c.translate(rooms.x[slot],0);roomIn(c,t,path,id);c.restore()})}]}
function roomDragged(c,t,path){if(rooms.drag<0)return;const T=TW[path];c.save();c.translate(rooms.dx,rooms.dy);c.scale(1.08,1.08);shadowBlob(c,0,8,64,14,.4);c.fillStyle=lg(c,0,-60,0,0,light(T.lit,.4),T.wall);rr(c,-56,-64,112,68,6);c.fill();c.fillStyle=lg(c,0,-58,0,0,mix(T.in,'#2a1a2e',.25),T.in);c.fillRect(-50,-58,100,55);c.save();c.beginPath();c.rect(-50,-58,100,58);c.clip();roomIn(c,t,path,rooms.order[rooms.drag]);c.restore();c.restore()}
function shelfWallAt(c,x,y,w,h,s){c.save();c.translate(x,y);shelfWall(c,w,h,s,'#8a5a3c',2);c.restore()}
function stageProps(stage,sim){const a=[],P=(x,y,draw,key)=>a.push({x,y,draw,key:key===undefined?y:key});
 if(stage==='water'){
  P(5.3,2.05,(c,t)=>fallRocks(c,t));P(1.55,1.75,(c,t)=>thatch(c,t,86,48,'#7fb2c4'));P(9.05,1.75,(c,t)=>thatch(c,t,82,48,'#a9cfd2'));
  P(1.95,3.0,(c,t)=>reeds(c,t,8,.95,1));P(8.95,2.75,(c,t)=>reeds(c,t,9,1,2));P(9.35,4.9,(c,t)=>reeds(c,t,7,.8,3));P(1.35,4.7,(c,t)=>reeds(c,t,5,.7,5));P(3.1,5.75,(c,t)=>lantern(c,t,'#ffcf7a',26));P(7.3,5.8,(c,t)=>lantern(c,t,'#ffcf7a',26));
  P(.2,2.5,(c,t)=>palm(c,t,92,.95));P(10.2,3.3,(c,t)=>palm(c,t,78,.9));
  P(9.75,7.1,(c,t)=>towelRack(c,t));
  if(sim&&sim.has('drain'))P(9.2,6.6,(c,t)=>reeds(c,t,5,.6,7));
 }
 if(stage==='herb'){
  P(5,1.7,(c,t)=>{shelfWall(c,316,104,11,'#7d5237',4);c.save();c.translate(0,-104);for(const x of[-150,-50,50,150]){c.save();c.translate(x,104);post(c,112,'#8a5a3c',8);c.restore()}c.restore()});
  P(5,1.72,(c,t)=>{c.save();c.translate(0,-104);hangBundles(c,t,290,13);plantRoof(c,t,338,3);c.restore()});
  for(const x of[.42,9.58]){P(x,5.35,(c,t)=>{const d=x<5?1:-1;c.strokeStyle='#4e2f24';c.lineWidth=8;c.beginPath();c.moveTo(0,-98);c.lineTo(0,-104-3.63*28.5+4);c.stroke();c.strokeStyle='#8f5f3f';c.lineWidth=5;c.beginPath();c.moveTo(-1,-99);c.lineTo(-1,-104-3.63*28.5+4);c.stroke();post(c,104,'#8a5a3c',9);c.save();c.translate(d*2,-100);plantRoof(c,t,46,x<5?21:22);c.restore();c.save();c.translate(d*4,-150);hangBundles(c,t,22,2,x);c.restore()})}
  P(4.3,3.5,(c,t)=>cauldron(c,t,'#7a5a4c',.8));P(5.05,4.25,(c,t)=>cauldron(c,t,'#a4553a',1.05));
  P(.95,3.2,(c,t)=>potPlant(c,t,1));P(9.1,3.1,(c,t)=>potPlant(c,t,2));P(9.35,4.5,(c,t)=>potPlant(c,t,3,.8));P(5.05,5.6,(c,t)=>jarsRow(c));P(1.4,5.7,(c,t)=>lantern(c,t,'#ffb45e',24));P(8.75,5.7,(c,t)=>lantern(c,t,'#ffb45e',24));
 }
 if(stage==='water-town'||stage==='herb-town'){const path=stage.slice(0,-5),W=path==='water',up=sim?sim.has('upper'):false;
  P(5,.95,(c,t)=>townBack(c,t,path,up,roomFolk(path)),.95);
  P(5,.95,(c,t)=>{c.save();c.translate(0,-UP_Z-6);const g=up?backOut((sim.t-sim.upperT)/1.1):0;if(g<=0){roofBits(c,t,path)}else{c.scale(1,g);townUpper(c,t,path,false)}c.restore()},.951);
  if(up)P(5,.95,(c,t)=>{const g=backOut((sim.t-sim.upperT)/1.1);c.save();c.translate(0,-UP_Z-6);c.scale(1,g);townUpper(c,t,path,true);c.restore()},.98);
  P(-.02,2.25,(c,t)=>stairs(c,path),.955);P(10.05,2.25,(c,t)=>{c.scale(-1,1);stairs(c,path)},.956);
  for(const[x,y,s,w,h]of[[-1.95,8.2,31,96,78],[12.15,9.6,32,104,80],[-3.2,3.9,33,92,86],[13.2,4.6,34,100,92],[-5.6,7,35,104,80],[15.6,8,36,98,84],[-6.2,2.2,37,92,70],[16.4,2.6,38,96,76],[-8.8,5,39,100,82],[19,5.4,40,100,82],[-9.6,10.5,41,100,82],[19.8,11,42,100,82]])P(x,y,(c,t)=>clayHouse(c,s,path,w,h));
  const far=W?[[-1.1,.62,51,96,58,-26],[1.6,.5,52,104,54,-40],[3.5,.42,53,92,60,-52],[6.9,.44,54,100,56,-50],[8.7,.52,55,104,58,-38],[11,.62,56,96,60,-24],[-4,.6,57,100,60,-14],[14,.6,58,100,60,-14],[-7,.5,59,100,60,-12],[17,.5,60,100,60,-12]]:[[-.9,.7,51,90,84,-22],[1.0,.6,52,84,96,-42],[2.9,.5,53,80,100,-66],[4.6,.46,54,84,96,-80],[6.2,.5,55,80,104,-66],[8.0,.6,56,86,96,-44],[10.8,.7,57,92,88,-22],[-3.6,.65,58,90,90,-14],[13.6,.65,59,90,90,-14],[-6.5,.55,60,90,90,-12],[16.8,.55,61,90,90,-12]];
  far.sort((a,b)=>a[5]-b[5]).forEach(([x,k,s,w,h,o],i)=>P(x,.3,(c,t)=>{c.translate(0,o);c.scale(k,k);clayHouse(c,s,path,w,h)},.3+i*.001));
  if(W){P(5,1.55,(c,t)=>spout(c,t));P(2.83,4.35,(c)=>bridge(c,path,.62));P(7.2,4.35,(c)=>bridge(c,path,.62));P(3.1,6.65,(c)=>bridge(c,path,1),6.0);P(3.1,12.4,(c)=>bridge(c,path,1),11.6);
   P(10.25,7.7,(c,t)=>palm(c,t,96,1));P(-.65,5.4,(c,t)=>palm(c,t,80,.85));P(7.25,2.6,(c,t)=>reeds(c,t,6,.6,4));P(2.75,2.8,(c,t)=>reeds(c,t,6,.6,6));P(6.9,5.6,(c,t)=>potPlant(c,t,4,.7,path));P(9.9,5.5,(c,t)=>potPlant(c,t,5,.8,path));P(9.75,10.9,(c,t)=>towelRack(c,t))}
  else{P(9.75,2.75,(c,t)=>dryTower(c,t));P(5,2.75,(c,t)=>terrace(c,t));P(5,4.35,(c,t)=>cauldron(c,t,'#a4553a',1.1));P(4.15,4.0,(c,t)=>cauldron(c,t,'#7e9a4b',.75));P(.85,3.2,(c,t)=>{c.save();shelfWall(c,54,62,8,'#8a4a36',3);c.translate(0,-62);plantRoof(c,t,40,12,4);c.restore()});P(3.4,13.1,(c,t)=>garden(c,t));P(10.3,7.7,(c,t)=>potPlant(c,t,6,1.1,path));P(-.5,6.3,(c,t)=>potPlant(c,t,7,1,path));P(1.3,5.8,(c,t)=>lantern(c,t,'#ffb45e',22))}
 }
 return a}
function towelRack(c,t){post2(c,-22,44);post2(c,22,44);c.strokeStyle='#d8b77c';c.lineWidth=1.6;c.beginPath();c.moveTo(-22,-42);c.quadraticCurveTo(0,-36,22,-42);c.stroke();for(let i=0;i<3;i++){const x=-19+i*13.4,b=Math.sin(t*1.7+i)*2;c.fillStyle=lg(c,0,-40,0,-14,['#fffaf0','#a9cfd2','#f0dfba'][i],['#e3d6c0','#6fa9ba','#d3bb8a'][i]);c.beginPath();c.moveTo(x,-39);c.lineTo(x+11,-38.5);c.quadraticCurveTo(x+11+b,-26,x+11+b*1.4,-15);c.lineTo(x+b*1.4,-15);c.quadraticCurveTo(x+b*.5,-26,x,-39);c.fill()}}
function post2(c,x,h){c.save();c.translate(x,0);post(c,h,'#8a5a3c',4.5);c.restore()}
function potPlant(c,t,seed,s=1,path){c.save();c.scale(s,s);const b=Math.sin(t*1.1+seed)*.05,r=rng(seed*5);c.save();c.translate(0,-15);c.rotate(b);put(c,spr('pp'+seed,-32,-52,64,62,g=>{for(let i=0;i<22;i++)leaf(g,(r()-.5)*8,0,20+r()*26,-1.57+(r()-.5)*2.1,mix('#4f7a2e','#b9d477',r()));if(seed%2)for(let i=0;i<5;i++)fillEll(g,(r()-.5)*36,-20-r()*22,2.6,2.4,['#ffd9e0','#ffcf6b'][i%2])}));c.restore();const col=path==='water'?'#3f8fa8':'#b5694a';put(c,spr('ppot'+col,-15,-20,30,26,g=>{shadowBlob(g,0,3,15,5,.4);g.fillStyle=lg(g,-11,0,11,0,light(col,.35),col,dark(col,.4));g.beginPath();g.moveTo(-11,-17);g.lineTo(11,-17);g.lineTo(7,3);g.lineTo(-7,3);g.fill();g.fillStyle=light(col,.3);rr(g,-12.5,-19,25,5,2);g.fill()}));c.restore()}
function jarsRow(c){put(c,spr('jrow',-40,-24,80,32,g=>{shadowBlob(g,0,3,34,6,.35);const cl=['#b5694a','#d9b98c','#7e9a4b','#8f4a34','#c98a4e'];for(let i=0;i<5;i++){g.save();g.translate(-26+i*13,-7-(i%2)*1);g.scale(.75+(i%3)*.12,.75+(i%3)*.12);put(g,jarSpr(cl[i]));g.restore()}}))}
function stairs(c,path){const T=TW[path];put(c,spr('stair'+path,-34,-UP_Z-46,80,UP_Z+58,g=>{for(let i=9;i>=0;i--){const y=-i*(UP_Z+36)/10,x=-16+i*2.4;g.fillStyle=T.sh;g.fillRect(x,y-11,32,12);g.fillStyle=lg(g,0,y-11,0,y-5,light(T.lit,.35),T.lit);g.fillRect(x,y-11,32,6.5)}shadowBlob(g,0,4,28,6,.3)}))}
function roofBits(c,t,path){const T=TW[path];for(const x of[-170,-120,130,176]){c.save();c.translate(x,2);potPlant(c,t,8+Math.abs(x),.55,path);c.restore()}c.save();c.translate(60,0);c.scale(.8,.8);towelRack(c,t);c.restore();c.save();c.translate(-50,2);awn2(c,t,path);c.restore()}
function awn2(c,t,path){const T=TW[path];post2(c,-24,30);post2(c,24,30);c.save();c.translate(0,-26);awn(c,t,60,[T.cloth,light(T.cloth,.75)]);c.restore()}
function spout(c,t){c.save();c.fillStyle='rgba(40,60,70,.35)';c.fillRect(-13,-14,26,34);const w=lg(c,0,-UP_Z-12,0,26,'#d8f6f8','#7fc9d8','#c9f0f3');c.fillStyle=w;c.beginPath();c.moveTo(-8,-UP_Z-14);c.lineTo(8,-UP_Z-14);c.lineTo(11,26);c.lineTo(-11,26);c.fill();c.clip();for(let i=0;i<9;i++){const x=-9+i*2.3,o=(t*110+i*41)%110;c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=1.5;c.beginPath();c.moveTo(x,-UP_Z-30+o);c.lineTo(x*1.1,-UP_Z-12+o);c.stroke()}c.restore();put(c,spr('sp',-20,-UP_Z-26,40,20,g=>{g.fillStyle=lg(g,0,-UP_Z-24,0,-UP_Z-10,'#fbf1d8','#c9a97c');rr(g,-15,-UP_Z-24,30,13,5);g.fill();g.fillStyle='#3f8fa8';g.fillRect(-11,-UP_Z-15,22,3)}));for(let i=0;i<5;i++)glow(c,-9+i*4.6,26+Math.sin(t*7+i)*2,9,'#ffffff',.5)}
function bridge(c,path,s=1){const T=TW[path];put(c,spr('br'+path+s,-34*s-4,-26*s,68*s+8,42*s,g=>{g.scale(s,s);g.fillStyle=lg(g,0,-14,0,10,T.lit,T.sh);g.beginPath();g.moveTo(-31,8);g.quadraticCurveTo(0,-20,31,8);g.lineTo(31,-2);g.quadraticCurveTo(0,-30,-31,-2);g.fill();g.beginPath();g.moveTo(-31,-2);g.quadraticCurveTo(0,-30,31,-2);g.lineTo(28,-9);g.quadraticCurveTo(0,-34,-28,-9);g.fillStyle=light(T.lit,.35);g.fill();g.strokeStyle=T.tile;g.lineWidth=2.4;g.beginPath();g.moveTo(-31,1);g.quadraticCurveTo(0,-27,31,1);g.stroke()}))}
function dryTower(c,t){put(c,spr('dtow',-40,-190,80,204,g=>{shadowBlob(g,-8,3,38,11,.4);const T=TW.herb;for(let k=0;k<3;k++){const w=54-k*8,y=-k*56;clayBox(g,-w/2,y-54,w,54,T,8);g.fillStyle='#3c211f';rr(g,-w/2+7,y-44,w-14,36,5);g.fill();g.fillStyle='#6f8f3e';for(let i=0;i<w/8;i++){g.fillStyle=i%2?'#b9d477':'#6f8f3e';g.fillRect(-w/2+i*8,y-52,7,4)}}for(let i=0;i<60;i++)leaf(g,(i%20-10)*2,-168,10+i%7,-1.57+((i*7)%11-5)*.2,mix('#4f7a2e','#b9d477',(i%9)/9))},2));for(let k=0;k<3;k++){c.save();c.translate(0,-k*56-43);hangBundles(c,t,32-k*7,4-(k>1?1:0),k);c.restore()}
 const q=.5+.5*Math.sin(t*.7),y=-20-q*120;c.strokeStyle='#e2c58e';c.lineWidth=1.3;c.beginPath();c.moveTo(-32,-172);c.lineTo(-32,y-12);c.stroke();c.strokeStyle='#5a392b';c.lineWidth=4;c.beginPath();c.moveTo(-16,-170);c.lineTo(-35,-172);c.stroke();c.save();c.translate(-32,y);c.scale(.66,.66);put(c,seedSpr());c.restore()}
function terrace(c,t){put(c,spr('terr',-120,-34,240,50,g=>{const T=TW.herb;clayBox(g,-112,-22,224,24,T,10);for(let i=0;i<28;i++){g.fillStyle=i%2?T.tile2:T.tile;g.fillRect(-112+i*8,-19,7,4)}g.fillStyle='#54352a';g.beginPath();g.moveTo(-104,-24);g.lineTo(104,-24);g.lineTo(100,-31);g.lineTo(-100,-31);g.fill()},2));for(let i=0;i<13;i++){const x=-98+i*16.3,s=spr('tp'+i%3,-14,-28,28,32,g=>{const r=rng(i+60);for(let q=0;q<12;q++)leaf(g,0,0,13+r()*12,-1.57+(r()-.5)*1.7,mix(['#4f7a2e','#5d8f58','#7a8a2e'][i%3],'#c3d67e',r()));if(i%3===0)fillEll(g,0,-20,3,3,'#e6b3d0')});c.save();c.translate(x,-25);c.rotate(Math.sin(t*1.3+i)*.06);put(c,s);c.restore()}}
function garden(c,t){for(let k=0;k<3;k++){const y=-30+k*17;put(c,spr('gr',-46,-6,92,16,g=>{fillEll(g,0,3,44,6,'#5f3a2c');fillEll(g,0,1.6,42,4.4,'#7d4e38')}),0,y);for(let i=0;i<7;i++){const s=spr('gp'+k,-10,-22,20,26,g=>{const r=rng(k+80);for(let q=0;q<9;q++)leaf(g,0,0,10+r()*9,-1.57+(r()-.5)*1.8,mix('#4f7a2e',['#b9d477','#a8c765','#d6cf6b'][k],r()))});c.save();c.translate(-36+i*12,y+2);c.rotate(Math.sin(t*1.5+i+k)*.07);put(c,s);c.restore()}}}
function townPool(c,t,x0,y0,x1,y1,r=12){const a=X(x0),b=Y(y0),w=X(x1)-a,h=Y(y1)-b;rr(c,a-10,b-8,w+20,h+19,r+8);c.fillStyle='#a98764';c.fill();rr(c,a-10,b-10,w+20,h+18,r+8);c.fillStyle=lg(c,0,b-10,0,b+h+8,'#fbeccb','#e3c898');c.fill();rr(c,a-4,b-4,w+8,h+7,r+3);c.fillStyle='#3f8fa8';c.fill();c.save();rr(c,a,b,w,h,r);c.clip();waterFill(c,[a,b,w,h],t,0,'#1f7d9b','#6fcbd8');c.fillStyle='#d7b98a';c.fillRect(a,b,w,5);for(let i=0;i<w/8;i++){c.fillStyle=i%2?'#a9e3ec':'#3f8fa8';c.fillRect(a+i*8,b+5,7.2,6)}c.fillStyle='rgba(20,50,70,.28)';c.fillRect(a,b+11,w,4);c.restore()}
function townWater(c,t){ /* canals first, then pools */
 const can=(x0,y0,x1,y1)=>{const a=X(x0),b=Y(y0),w=X(x1)-a,h=Y(y1)-b;c.fillStyle='#fbeccb';c.fillRect(a-(h>w?4:0),b-(h>w?0:4),w+(h>w?8:0),h+(h>w?0:8));c.save();c.beginPath();c.rect(a,b,w,h);c.clip();waterFill(c,[a,b,w,h],t,0,'#2a86a3','#6fcbd8');c.restore()};
 can(2.45,4.1,3.2,4.5);can(6.8,4.1,7.6,4.5);can(2.92,4.9,3.28,16.6);townPool(c,t,3.05,2.6,6.95,5.15,14);townPool(c,t,.45,3.35,2.55,5.0,12);townPool(c,t,7.5,3.35,9.6,5.0,12);
 /* the canal runs off the edge and falls down the cut earth */
 const a=X(2.92),w=X(3.28)-a,b=EDGE-1;c.save();c.beginPath();c.moveTo(a,b);c.lineTo(a+w,b);c.lineTo(a+w+3,VB);c.lineTo(a-3,VB);c.clip();c.fillStyle=lg(c,0,b,0,b+130,'#c9f0f3','#5fb0c4','rgba(60,120,150,.2)');c.fillRect(a-4,b,w+8,240);for(let i=0;i<7;i++){const o=(t*120+i*53)%190;c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=1.4;c.beginPath();c.moveTo(a+1+i*2,b-20+o);c.lineTo(a+1+i*2,b+2+o);c.stroke()}c.restore()}
/* ---------- need icons ---------- */
function needIcon(c,n){c.save();c.lineCap='round';c.lineJoin='round';c.strokeStyle='#12343B';c.fillStyle='#12343B';c.lineWidth=1.7;c.beginPath();
 if(n===0){c.arc(0,.5,5,0,TAU);c.stroke();c.beginPath();for(let a=0;a<7.5;a+=.4){const r=.4+a*.38;c.lineTo(Math.cos(a)*r,.5+Math.sin(a)*r)}c.stroke()}
 else if(n===1){c.moveTo(-4.5,-4);c.bezierCurveTo(-2,-6,-1,-4,0,-4);c.bezierCurveTo(1,-4,2,-6,4.5,-4);c.bezierCurveTo(6,-1,3.4,1,3,5);c.bezierCurveTo(2,7,1.4,2,0,2);c.bezierCurveTo(-1.4,2,-2,7,-3,5);c.bezierCurveTo(-3.4,1,-6,-1,-4.5,-4);c.stroke()}
 else if(n===2){c.moveTo(-5,-5);c.lineTo(-3,3.5);c.lineTo(5,1);c.lineWidth=3.4;c.stroke();fillEll(c,5,1,2.4,2.4,'#12343B')}
 else{c.arc(0,0,5.4,0,TAU);c.stroke();c.beginPath();c.moveTo(-3,-.6);c.lineTo(-1,-.6);c.moveTo(1,-.6);c.lineTo(3,-.6);c.moveTo(-1.6,3);c.lineTo(1.6,3);c.stroke()}c.restore()}
function bubbleIcon(c,x,y,n,s=1){c.save();c.translate(x,y);c.scale(s,s);c.fillStyle='rgba(60,30,40,.22)';ell(c,1,2,10.5,10.5);c.fill();c.fillStyle='#fff4e2';c.beginPath();c.arc(0,0,10,0,TAU);c.fill();c.beginPath();c.moveTo(-6,6);c.lineTo(-10,13);c.lineTo(-1,9);c.fill();needIcon(c,n);c.restore()}
/* ---------- the frame ---------- */
function personK(y){return .53+.009*y}
function drawActor(c,p,t,alpha){const f=alpha,x=X(lerp(p.px,p.x,f)),z=lerp(p.pz||0,p.z||0,f),y=Y(lerp(p.py,p.y,f))-z;p.sx=x;p.sy=y;const k=personK(p.z>0?1.5:p.y);p.k=k;const born=clamp((view.sim.t-p.born)/.5),edge=clamp(Math.min(p.x-ENTRY_X,EXIT_X-p.x)/.8);p.alpha=Math.min(born,p.role==='traveller'||p.state==='leave'||p.state==='stroll'||p.role==='shopper'?edge:1,1);if(p.alpha<=0)return;
 if(p.pose==='bathe'){c.save();c.globalAlpha=p.alpha;const q=(t*.6+p.id*.37)%1;for(const o of[0,.5]){const f2=(q+o)%1;ell(c,x,y+1,12+f2*17,5+f2*7);c.strokeStyle=`rgba(230,252,255,${.6*(1-f2)})`;c.lineWidth=1.4;c.stroke()}fillEll(c,x,y+2,12,5,'rgba(16,60,84,.4)');
   /* reflection */c.save();c.beginPath();c.rect(x-30,y+1,60,26);c.clip();c.translate(x+Math.sin(t*3)*.8,y+2);c.scale(1,-.55);c.globalAlpha=p.alpha*.25;drawPerson(c,p,t);c.restore();c.translate(x,y);drawPerson(c,p,t);
   c.fillStyle='rgba(200,240,246,.5)';ell(c,0,1.4,13,3.2);c.fill();c.restore();return}
 c.save();c.translate(x,y);if(p.pose!=='lie'&&!p.held){const m=view.light;c.save();c.globalAlpha=p.alpha;shadowBlob(c,0,0,14*k/.6,5.5,.42);c.rotate(lerp(.62,-.5,m));c.globalAlpha=p.alpha*lerp(.85,.45,m);shadowBlob(c,lerp(-2,2,m),lerp(20,14,m)*p.look.h,8,lerp(26,17,m)*p.look.h,.3);c.restore()}
 if(p.role==='healer'){c.save();c.globalAlpha=.5+.2*Math.sin(t*3);ell(c,0,1,15,6.4);c.strokeStyle='#FF8F70';c.lineWidth=2;c.stroke();c.restore()}
 if(p.held){shadowBlob(c,0,26,14,6,.35)}
 drawPerson(c,p,t);c.restore()}
function drawWorld(sim,alpha,dt,t){const v=view,c=cx,cam=v.cam;v.sim=sim;const path=sim.path,ph=sim.phase;
 /* camera glides */
 const z0=ph==='town'||ph==='transform'&&sim.eraT>1?.885:ph==='path'||ph==='choice'?1:sim.has('mat')?1.07:1.16;v.tgt.z=z0;v.tgt.y=ph==='town'||ph==='transform'&&sim.eraT>1?398:ph==='choice'?(v.clear?clamp(Y(2.6)-66-(v.clear-v.H/2)/v.s,284,374):374):ph==='path'?420:sim.has('mat')?424:432;const kc=RM?1:1-Math.exp(-dt*(ph==='transform'?1.1:1.8));cam.z=lerp(cam.z,v.tgt.z,kc);cam.y=lerp(cam.y,v.tgt.y,kc);
 if(ph==='transform'){v.ring=sim.eraT<.9?0:(sim.eraT-.9)/3.4*760}else v.ring=ph==='town'?9999:0;
 const day=ph==='town'?1:ph==='transform'?smooth((sim.eraT-1)/3.8):0;v.light=day;v.fireBig=sim.has('fire')?1:0;
 const S=v.s*cam.z*v.dpr;let sh=RM?0:v.shake;v.shake=Math.max(0,v.shake-dt*3);c.setTransform(S,0,0,S,v.W/2*v.dpr-cam.x*S+Math.sin(t*50)*sh*2,v.H/2*v.dpr-cam.y*S+Math.cos(t*43)*sh*2);
 c.imageSmoothingQuality='medium';
 /* sky */
 putLayer(c,L('skyD'));if(day>0)putLayer(c,L('skyM'),day);
 const sunX=lerp(262,96,day),sunY=lerp(112,84,day);c.save();c.globalCompositeOperation='screen';glow(c,sunX,sunY,lerp(150,130,day),day>.5?'#fff0c4':'#ffb36b',.8);c.restore();fillEll(c,sunX,sunY,lerp(19,15,day),lerp(19,15,day),lg(c,0,sunY-19,0,sunY+19,'#fffbe6',day>.5?'#fff0b8':'#ffd287'));
 for(let i=0;i<5;i++){const w=90+i*26,x=((i*173+t*(2.2+i*.7))%(VR-VL+240))+VL-120,y=[28,64,96,-6,118][i];cloud(c,x,y,w,i,day)}
 /* birds */
 for(let i=0;i<7;i++){const x=((t*15+i*13+(i>3?260:0))%(VR-VL+200))+VL-100,y=88+Math.sin(t*.3+i)*8+(i%4)*7+(i>3?-26:0),f=Math.sin(t*7+i*1.7)*3;c.strokeStyle=rgba('#3a2a3c',.65);c.lineWidth=1.3;c.lineCap='round';c.beginPath();c.moveTo(x-5,y-f);c.quadraticCurveTo(x-2,y-1,x,y);c.quadraticCurveTo(x+2,y-1,x+5,y-f);c.stroke()}
 putLayer(c,L('hillD'));if(day>0)putLayer(c,L('hillM'),day);
 if(path){farTown(c,t,path==='water'?'herb':'water',day>.5,ph==='path'?smooth((sim.pathT-2.5)/2):1)}
 /* haze over the horizon */
 c.save();c.globalCompositeOperation='screen';c.fillStyle=lg(c,0,HOR-34,0,HOR+60,'rgba(255,190,120,0)',rgba(day>.5?'#ffe9c0':'#ff9f62',.3),'rgba(255,190,120,0)');c.fillRect(VL,HOR-34,VR-VL,94);c.restore();
 /* ground */
 if(v.ring<760)putLayer(c,L('camp'));
 const G=(sim.phase==='path'?RM?1:smooth(sim.pathT/1.3):1);
 const ringClip=()=>{c.beginPath();c.ellipse(X(5),Y(9),v.ring,v.ring*.8,0,0,TAU);c.clip()};
 if(v.ring<760)aquifer(c,t,sim,day);
 if(path==='water'&&v.ring<760){drawPoolNat(c,t,v.mudS=lerp(v.mudS||0,clamp(sim.mud/50)*(sim.trouble?1:.55),dt*2),G);if(G>.9){lily(c,X(2.55),Y(4.3),1.05,t);lily(c,X(8.35),Y(3.05),.95,t+2);lily(c,X(8.7),Y(3.45),.7,t+4)}
  if(sim.has('drain')){const g=smooth((sim.t-sim.answerT)/.9);drainFlat(c,t,g)}}
 if(path==='herb'&&v.ring<760){c.save();c.globalAlpha=G;herbFloor(c);c.restore()}
 if(v.ring>0){c.save();if(v.ring<900)ringClip();putLayer(c,L(path));aquifer(c,t,sim,day);if(path==='water')townWater(c,t);c.restore()}
 if(path==='water'&&ph==='path'&&sim.has('drain')){for(let i=0;i<3;i++){c.save();c.translate(X(DUCKPOND.x)-16+i*15+Math.sin(t*.7+i)*4,Y(DUCKPOND.y)+2+i%2*5);c.scale(.8,.8);duck(c,i,t,Math.cos(t*.7+i)>0?1:-1);c.restore()}}
 /* light from the fire on the ground */
 const fl=RM?1:1+Math.sin(t*11)*.025+Math.sin(t*17.3)*.02;c.save();c.globalCompositeOperation='screen';glow(c,X(5),Y(9),(v.fireBig?235:165)*fl,'#ff9a4a',lerp(.62,.22,day),(v.fireBig?165:112)*fl);c.restore();
 burrowRabbits(c,t);
 marker(c,sim,t);
 if(v.hover){const m=v.hover;c.save();c.strokeStyle='#FF8F70';c.fillStyle='rgba(255,143,112,.3)';c.lineWidth=3;ell(c,X(m.x),Y(m.y)-(m.z||0),52+Math.sin(t*7)*3,23);c.fill();c.stroke();c.restore()}
 /* everything that stands, sorted by depth */
 const list=[];const add=(key,fn)=>list.push([key,fn]);
 const dRing=(x,y)=>Math.hypot(X(x)-X(5),(Y(y)-Y(9))/.8);
 const addStage=(st,mode)=>{for(const p of stageProps(st,sim)){let g=1;if(mode==='path')g=RM?1:backOut((sim.pathT-.15-Math.abs(p.x-5)*.07-Math.abs(p.y-3)*.08)/.75);if(mode==='sink')g=1-clamp((v.ring-dRing(p.x,p.y))/70);if(mode==='rise')g=backOut((v.ring-dRing(p.x,p.y)-30)/190);if(g<=0.01)continue;add(p.key,()=>{c.save();c.translate(X(p.x),Y(p.y));if(g!==1)c.scale(1,g);p.draw(c,t);c.restore()})}};
 if(path&&v.ring<900)addStage(path,ph==='transform'&&v.ring>0?'sink':'path');
 if(v.ring>0)addStage(path+'-town',v.ring<1200?'rise':'');
 add(9,()=>{c.save();c.translate(X(5),Y(9));drawFire(c,t,v.fireBig,v.ring>30?path:null);c.restore()});
 add(sim.rack.y,()=>{c.save();c.translate(X(sim.rack.x),Y(sim.rack.y));drawRack(c,t,sim.has('herbs')?1:0);c.restore()});
 add(13,()=>{c.save();c.translate(X(8.6),Y(13));oldStone(c,t,v.hum);c.restore()});v.hum=Math.max(0,v.hum-dt*.7);
 if(v.ring<760)add(12.35,()=>{c.save();c.translate(X(12.1),Y(12.2));bigTree(c,t);c.restore()});
 add(9.75,()=>{c.save();c.translate(X(6.55),Y(9.9));dog(c,t);c.restore()});
 for(const m of sim.places){if(m.kind==='mat')add(m.y-.3,()=>{const g=clamp((sim.t-m.born)/.4);c.save();c.translate(X(m.x),Y(m.y)+(m.lift||0));c.scale(backOut(g),backOut(g));put(c,matSpr());c.restore();c.save();c.translate(X(m.x)+42,Y(m.y)+13);bowl(c,Math.ceil(m.herbs));c.restore()});
  if(m.kind==='bed')add(m.z?.965:m.y-.3,()=>{const g=m.z?1:ph==='path'?backOut((sim.pathT-.4)/.6):1;c.save();c.translate(X(m.x),Y(m.y)-(m.z||0));c.scale(1,Math.max(.01,g));herbBed(c);c.restore()});
  if(m.kind==='pool'&&m.z)add(.969,()=>{c.save();c.translate(X(m.x),Y(m.y)-m.z);tub(c,t,!m.cur);c.restore()})}
 if(sim.has('stall')){const g=backOut((sim.t-sim.answerT)/.8);add(STALL.y+.35,()=>{c.save();c.translate(X(STALL.x),Y(STALL.y)+10);c.scale(1,g);stall(c,t);c.restore()});add(STALL.y+.05,()=>{c.save();c.translate(X(STALL.x)+6,Y(STALL.y)-4);if(g>.8)drawPerson(c,Object.assign(deco('seller',{seed:931,look:{beard:false,style:'curly',h:1}}),{era:v.ring>400?'herb':'camp',pose:'chat',mood:'joy',apron:'#7e9a4b',k:.6}),t);c.restore()})}
 for(const p of sim.people){if(v.ring>0&&v.ring<1500&&!p.eraDone&&dRing(p.x,p.y)<v.ring){p.eraDone=1;p.era=path;if(!RM)sparkle(p.sx||X(p.x),(p.sy||Y(p.y)),4,'#ffe3a8')}if(ph==='camp'||ph==='choice'||ph==='path')p.eraDone=0;
  if(p.held)continue;add(p.z>0?.97+(p.pose==='lie'?.005:0):p.y+(p.pose==='bathe'?-.05:0)+(p.pose==='lie'?.02:0),()=>drawActor(c,p,t,alpha))}
 if(v.ring>900)townExtras(sim,add,c,t,path);
 if(path==='water'&&sim.trouble&&ph==='path')ducksIn(add,c,t,sim);
 list.sort((a,b)=>a[0]-b[0]);for(const l of list)l[1]();
 for(const d of sim.drops){const f=clamp(d.t/.35),b=Math.abs(Math.sin(f*Math.PI))*14*(1-f*.2);for(let i=0;i<d.n;i++){const x=X(d.x)+(i-(d.n-1)/2)*8,y=Y(d.y)-(d.z||0)-b-(i%2)*2;c.save();shadowBlob(c,x,Y(d.y)-(d.z||0)+5,7,3,.35);c.translate(x,y);coinSpr(c,6.4,d.t>.4?Math.sin(d.t*2+i)*.12:d.t*2+i);c.restore()}}
 /* light */
 if(day<1){c.save();c.globalAlpha=1-day;c.globalCompositeOperation='multiply';const k='lm'+v.fireBig;c.drawImage(v.L[k]||(v.L[k]=lightMap(v.fireBig)),VL,VT,VR-VL,VB-VT);c.restore()}
 c.save();c.globalCompositeOperation='screen';glow(c,X(5),Y(9)-(v.fireBig?34:16),(v.fireBig?105:62)*fl,'#ffb054',lerp(.62,.4,day));c.restore();
 if(path==='herb'&&v.ring<200&&ph!=='camp'){c.save();c.globalCompositeOperation='screen';for(const x of[2,5,8])glow(c,X(x),Y(3.2),92,'#ffb45e',.3*G);c.restore()}
 if(path==='water'&&v.ring<200){c.save();c.globalCompositeOperation='screen';glow(c,X(5.4),Y(3.6),190,'#7fdcea',.24*G,80);c.restore()}
 ambient(c,t,dt,day,path,ph);
 if(ph==='choice'&&sim.hold>.05&&(sim.holdSide||view.lastSide)){view.lastSide=sim.holdSide||view.lastSide;drawGhost(view.lastSide,clamp(sim.hold/3),t);c.setTransform(S,0,0,S,v.W/2*v.dpr-cam.x*S,v.H/2*v.dpr-cam.y*S)}
 /* era ring of light */
 if(v.ring>0&&v.ring<900){c.save();c.globalCompositeOperation='lighter';for(const[w,a]of[[34,.16],[14,.35],[4,.9]]){c.strokeStyle=rgba('#ffdf9c',a*(1-v.ring/1000));c.lineWidth=w;ell(c,X(5),Y(9),v.ring,v.ring*.8);c.stroke()}c.restore()}
 if(ph==='transform'&&sim.eraT<1.3){c.save();c.globalCompositeOperation='lighter';glow(c,X(5),Y(9)-30,60+sim.eraT*260,'#ffd27a',sim.eraT<1?sim.eraT:(1.3-sim.eraT)/.3);c.restore()}
 overlay(c,sim,t,dt,alpha);drawFx(c,dt,false);
 if(path&&v.ring>900)roomDragged(c,t,path);
 for(const p of sim.people)if(p.held){c.save();c.translate(p.hx,p.hy);p.k=.66;p.alpha=1;shadowBlob(c,0,34,16,6,.35);drawPerson(c,p,t);c.restore()}
 if(sim.phase==='choice')drawEmber(c,sim,t,dt);
 /* soft edge */
 c.setTransform(v.dpr,0,0,v.dpr,0,0);c.fillStyle=lg(c,0,0,0,110,rgba(day>.5?'#2f6f86':'#2b2c50',.3),rgba('#2b2c50',0));c.fillRect(0,0,v.W,110);
 drawFx(c,dt,true)}
function cloud(c,x,y,w,i,day){const s=spr('cl'+(day>.5?1:0)+i,-100,-30,200,60,g=>{const r=rng(i+3);for(let k=0;k<16;k++){const a=(r()-.5)*150,b=(r()-.2)*14*(1-Math.abs(a)/110),q=16+r()*22*(1-Math.abs(a)/100);g.save();g.translate(a,b);g.scale(q*1.6,q*.62);g.fillStyle=rg(g,0,.3,0,1,[0,rgba(day>.5?'#ffffff':'#ffc793',.4)],[.6,rgba(day>.5?'#f4fbff':'#c98f9f',.22)],[1,'rgba(200,150,170,0)']);g.fillRect(-1,-1,2,2);g.restore()}},1.4);c.globalAlpha=.8;c.drawImage(s.cv,x-w/2,y-w*.15,w,w*.3);c.globalAlpha=1}
function aquifer(c,t,sim,day){const on=sim.path==='water',ro=sim.path==='herb';const y=EDGE+58;c.save();c.beginPath();c.moveTo(VL,y+22);for(let x=VL;x<=VR+10;x+=12)c.lineTo(x,y+Math.sin(x*.03)*4+Math.sin(x*.05+t*.9)*1.6);c.lineTo(VR,y+22);for(let x=VR;x>=VL;x-=14)c.lineTo(x,y+19+Math.sin(x*.024+1)*3);c.closePath();c.clip();c.globalAlpha=on?1:.55;waterFill(c,[VL,y-8,VR-VL,36],t,0,on?'#1f7d9b':'#2d5a70',on?'#7fdcea':'#5f93a3');c.restore();
 if(on){const g=smooth(sim.phase==='path'?sim.pathT/1.2:1);c.save();c.globalCompositeOperation='screen';c.strokeStyle=rgba('#7fdcea',.5*g);c.lineCap='round';for(const w of[12,5]){c.lineWidth=w;c.beginPath();c.moveTo(X(5.3),y+4);c.bezierCurveTo(X(5.5),y-16,X(5.1),y-28,X(5.35),lerp(y,EDGE+2,g));c.stroke()}for(let i=0;i<7;i++){const f=(t*.55+i/7)%1;fillEll(c,X(5.3)+Math.sin(f*7+i)*5,lerp(y+4,EDGE+4,f),1.6+i%3*.6,1.6+i%3*.6,'rgba(230,252,255,.8)')}c.restore()}
 if(ro){const g=smooth(sim.phase==='path'?sim.pathT/1.6:1);c.save();c.lineCap='round';for(let k=0;k<9;k++){const x=X(.6+k*1.12);if(Math.abs(x-X(BURROW))<46)continue;c.strokeStyle=rgba('#b9d477',.85);c.lineWidth=2.6-(k%3)*.5;c.beginPath();c.moveTo(x,EDGE+2);const d=(34+k*7%22)*g;c.bezierCurveTo(x+6,EDGE+d*.3,x-9+Math.sin(k)*6,EDGE+d*.6,x+Math.sin(k*2)*9,EDGE+d);c.stroke();c.lineWidth=1.3;for(const q of[.35,.6,.8]){c.beginPath();c.moveTo(x+Math.sin(k*2)*9*q*q,EDGE+d*q);c.lineTo(x+Math.sin(k*2)*9*q*q+(k%2?9:-9)*g,EDGE+d*q+8*g);c.stroke()}const f=(t*.4+k*.13)%1;glow(c,x+Math.sin(k*2)*9*f*f,EDGE+d*(1-f),5,'#eaffb0',.8*g)}c.restore()}}
function drainFlat(c,t,g){if(g<=0)return;c.save();c.globalAlpha=g;c.strokeStyle='#8f8078';c.lineWidth=17;c.lineCap='round';const P=()=>{c.beginPath();c.moveTo(X(8.55),Y(4.95));c.quadraticCurveTo(X(9.0),Y(5.7),X(8.6),Y(6.5));c.stroke()};P();c.strokeStyle='#c9bcae';c.lineWidth=13;P();c.strokeStyle='#4fa9bd';c.lineWidth=7;P();c.strokeStyle='rgba(235,252,255,.8)';c.lineWidth=1.6;c.setLineDash([5,9]);c.lineDashOffset=-t*30;P();c.setLineDash([]);drawPoolNat(c,t,0,g,{x:DUCKPOND.x,y:DUCKPOND.y,rx:.95,ry:.46},4,'dk');c.restore()}
function herbFloor(c){put(c,spr('hfloor',X(.05),Y(1.35),X(9.95)-X(.05),Y(5.95)-Y(1.35),g=>{const r=rng(44),x0=X(.25),x1=X(9.75),y0=Y(1.5),y1=Y(5.6);g.fillStyle='rgba(60,34,30,.4)';rr(g,x0-3,y0+4,x1-x0+6,y1-y0+4,10);g.fill();g.save();rr(g,x0,y0,x1-x0,y1-y0,8);g.clip();const n=9,h=(y1-y0)/n;for(let k=0;k<n;k++){let x=x0-r()*60;while(x<x1){const w=60+r()*80;g.fillStyle=lg(g,0,y0+k*h,0,y0+k*h+h,mix('#c08d60','#8f6242',r()*.7),mix('#a87650','#7d5237',r()*.7));g.fillRect(x,y0+k*h,w-1.4,h-1.4);g.strokeStyle='rgba(70,40,28,.22)';g.lineWidth=1;for(let q=0;q<2;q++){const yy=y0+k*h+3+r()*(h-6);g.beginPath();g.moveTo(x+4,yy);g.quadraticCurveTo(x+w/2,yy+r()*3-1.5,x+w-6,yy);g.stroke()}g.fillStyle='rgba(255,226,170,.28)';g.fillRect(x,y0+k*h,w-1.4,1.2);x+=w}}g.fillStyle=lg(g,0,y0,0,y0+30,'rgba(50,24,30,.5)','rgba(50,24,30,0)');g.fillRect(x0,y0,x1-x0,30);g.restore();g.fillStyle='#6b4633';g.fillRect(x0+2,y1-1,x1-x0-4,6)},2))}
function tub(c,t,empty){put(c,spr('tub',-32,-18,64,34,g=>{shadowBlob(g,0,8,32,8,.3);g.fillStyle=lg(g,-26,0,26,0,'#8fd2de','#3f8fa8','#23627a');g.beginPath();g.moveTo(-26,-3);g.lineTo(26,-3);g.quadraticCurveTo(24,11,14,12);g.lineTo(-14,12);g.quadraticCurveTo(-24,11,-26,-3);g.fill();fillEll(g,0,-3,26,7,'#fbeccb');fillEll(g,0,-3,22,5.2,'#5fc0d2')}))}
function dog(c,t){const wag=Math.sin(t*(view.dogT>0?16:2.2))*(view.dogT>0?.6:.18);view.dogT=Math.max(0,view.dogT-.016);const b=1+Math.sin(t*1.9)*.025;c.save();c.scale(.95,.95);shadowBlob(c,0,2,22,7,.4);c.save();c.translate(-15,-4);c.rotate(-.4+wag);c.strokeStyle='#a5683c';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-8,-1,-11,-8);c.stroke();c.restore();c.save();c.scale(1/b,b);put(c,spr('dogb',-20,-20,44,26,g=>{g.fillStyle=lg(g,0,-17,0,3,'#d99a5e','#b1713f','#7d4a2c');g.beginPath();g.moveTo(-17,1);g.bezierCurveTo(-21,-14,-6,-18,4,-15);g.bezierCurveTo(16,-13,19,-4,17,1);g.quadraticCurveTo(0,5,-17,1);g.fill();fillEll(g,10,0,8,3.2,'#f1d7ae')}));c.restore();c.save();c.translate(15,-9+(view.dogT>0?-6:Math.sin(t*1.9)*.7));c.rotate(view.dogT>0?-.1:.2);put(c,spr('dogh'+(view.dogT>0?1:0),-14,-14,32,26,g=>{fillEll(g,0,-1,8.6,7.8,lg(g,0,-9,0,7,'#e0a468','#b1713f'));fillEll(g,7,2,5.6,3.9,'#f1d7ae');fillEll(g,11.6,.6,2,1.7,'#2a1a22');g.fillStyle='#7d4a2c';g.beginPath();g.moveTo(-6,-7);g.quadraticCurveTo(-13,-2,-8,6);g.quadraticCurveTo(-3,3,-2,-5);g.fill();if(view.dogT>0)fillEll(g,3.4,-2.4,1.5,1.8,'#2a1a22');else{g.strokeStyle='#2a1a22';g.lineWidth=1.3;g.beginPath();g.arc(3.4,-2.6,2,.3,2.8);g.stroke()}}));c.restore();c.restore()}
function ducksIn(add,c,t,sim){if(!view.ducks)view.ducks=[0,1,2].map(i=>({i,x:[3.7,5.6,7.3][i],y:[4.5,3.1,3.9][i],gone:0}));for(const d of view.ducks){if(d.gone>0){d.gone+=.016;const f=d.gone;if(f>1.4)continue;add(20,()=>{c.save();c.translate(X(d.x)+f*150*(d.dir||1),Y(d.y)-f*120);c.scale(1.15,1.15);c.rotate(-.3);duck(c,d.i,t*3,d.dir||1);c.strokeStyle='#f4ead6';c.lineWidth=4;c.lineCap='round';const w=Math.sin(t*26)*10;c.beginPath();c.moveTo(0,-4);c.lineTo(-6,-10-w);c.stroke();c.restore()});continue}
  const x=d.x+Math.sin(t*.5+d.i*2)*.45,y=d.y+Math.cos(t*.7+d.i)*.12;d.cx=x;d.cy=y;add(y,()=>{c.save();c.translate(X(x),Y(y));const q=(t*.7+d.i*.3)%1;ell(c,0,2,8+q*14,3+q*5);c.strokeStyle=`rgba(255,240,210,${.6*(1-q)})`;c.lineWidth=1.3;c.stroke();c.scale(1.2,1.2);duck(c,d.i,t,Math.cos(t*.5+d.i*2)>0?1:-1);c.restore()})}}
function townExtras(sim,add,c,t,path){ /* playing children, sweeper: decoration only */
 for(let i=0;i<3;i++){const a=t*.95+i*.62,x=5.2+Math.cos(a)*1.5,y=9.2+Math.sin(a)*1.45;add(y,()=>{const p=deco('kid'+i,{seed:941+i,look:{age:'child',h:.72}});p.era=path;p.moving=true;p.phase=t*11+i;p.face=-Math.sin(a)>0?1:-1;p.back=Math.cos(a)<-.7&&false;p.mood='joy';p.k=.6;c.save();c.translate(X(x),Y(y));shadowBlob(c,0,0,11,4.5,.4);drawPerson(c,p,t);c.restore()})}
 const s=(t*.22)%2,q=s<1?s:2-s,x=lerp(5.4,9.2,q);add(14.9,()=>{const p=deco('porter',{seed:951,look:{age:'adult',h:1}});p.era=path;p.moving=true;p.phase=t*6.5;p.face=s<1?1:-1;p.basket=path==='herb';p.item=path==='water'?'jug':null;p.k=.66;c.save();c.translate(X(x),Y(14.9));shadowBlob(c,0,0,14,5,.4);drawPerson(c,p,t);c.restore()});
 if(path==='herb')add(13.3,()=>{const p=deco('gard',{seed:955,look:{age:'old',h:.92,beard:true,style:'bald'}});p.era=path;p.pose='kneel';p.k=.64;p.mood='ok';c.save();c.translate(X(5.1),Y(13.2));shadowBlob(c,0,0,14,5,.4);p.face=-1;drawPerson(c,p,t);c.restore()})}
function ambient(c,t,dt,day,path,ph){const v=view;if(RM)return;v.embers-=dt;if(v.embers<=0){v.embers=v.fireBig?.05:.1;fx({k:'dot',x:X(5)+(Math.random()-.5)*(v.fireBig?24:14),y:Y(9)-(v.fireBig?46:22),vx:(Math.random()-.5)*16,vy:-34-Math.random()*40,g:-14,l:1+Math.random()*1.1,r:.8+Math.random()*1.1,col:Math.random()<.5?'#ffcf6b':'#ff8f4a',add:1});
  if(Math.random()<.3)fx({k:'puff',x:X(5),y:Y(9)-(v.fireBig?74:36),vx:-5+Math.random()*4,vy:-22,g:0,l:2.4,r:7,col:day>.5?'#efe6da':'#8d7a86'});
  if(path==='herb'&&Math.random()<.4){fx({k:'puff',x:X(5.05),y:Y(4.25)-30,vx:3,vy:-18,g:0,l:2.2,r:6,col:'#dfe8c4'})}
  if(path==='herb'&&day>.5&&Math.random()<.35){fx({k:'puff',x:X([1.6,8.0,-1.6,12][Math.random()*4|0]),y:Y(.9)-70,vx:6,vy:-14,g:0,l:3.2,r:7,col:'#efe2d2'})}}
 c.save();c.globalCompositeOperation='lighter';if(day<.6)for(let i=0;i<13;i++){const x=X(((i*2.37)%11)-.5)+Math.sin(t*.5+i*2)*20,y=Y(6+((i*3.1)%10))+Math.sin(t*.8+i)*13-14,a=Math.max(0,Math.sin(t*1.7+i*2.4));glow(c,x,y,6,'#ffe07a',a*(1-day))}c.restore();
 if(day>.6||path)for(let i=0;i<(path==='herb'?6:3);i++){const x=X(1+((i*3.7)%9))+Math.sin(t*.7+i)*46,y=Y(path==='herb'?3+i%4:6+i)+Math.cos(t*1.1+i*2)*18-22,f=Math.abs(Math.sin(t*12+i));c.fillStyle=['#ffd9a0','#f7b2a0','#fff3dc'][i%3];ell(c,x-2.4*f,y,2.6*f+.4,3,.4);c.fill();ell(c,x+2.4*f,y,2.6*f+.4,3,-.4);c.fill()}}
/* where the next thing lands */
function marker(c,sim,t){const u=sim.next();if(!u||sim.phase==='transform')return;const m={helper:[2.95,6.5,.7],mat:[7,7,1.25],runner:[7.0,10.6,.8],herbs:[8.2,10.6,1.35],train:[4.9,6.4,0],fire:[5,9,1.5],drain:[8.5,6.9,1.2],stall:[8.3,7.2,1.5],era:[5,9,1.5],upper:null}[u.id];const can=sim.coins>=u.cost||sim.armed,a=.45+.35*Math.sin(t*4);const col=can?'#FF8F70':'#FFF4E2';c.save();c.strokeStyle=rgba(col,can?.95:.5);c.fillStyle=rgba(col,can?.16+.1*a:.07);c.lineWidth=2.4;c.setLineDash([7,6]);c.lineDashOffset=-t*12;
 const E=(x,y,r)=>{ell(c,X(x),Y(y),r*36,r*36*.44);c.fill();c.stroke()};if(u.id==='train'){for(const p of sim.people)if(p.role==='helper')E(p.x,p.y,.65)}else if(u.id==='upper'){c.setLineDash([]);}else if(m)E(...m);c.restore()}
function pill(c,x,y,s,o={}){c.save();c.font=`${o.w||700} ${o.fs||15}px ${FONT}`;const w=c.measureText(s).width+22,h=(o.fs||15)+14;x=clamp(x,w/2+8,view.W-w/2-8);c.fillStyle='rgba(50,24,40,.28)';rr(c,x-w/2,y-h+3,w,h,12);c.fill();c.fillStyle='#FFF4E2';rr(c,x-w/2,y-h,w,h,12);c.fill();if(o.tail!==false){c.beginPath();c.moveTo(o.tx!==undefined?o.tx-6:x-6,y-1);c.lineTo(o.tx!==undefined?o.tx+6:x+6,y-1);c.lineTo(o.tx!==undefined?o.tx:x,y+8);c.fill()}c.fillStyle=o.col||'#12343B';c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y-h/2+1);c.restore()}
const FONT="'Avenir Next Rounded','SF Pro Rounded',ui-rounded,'Nunito','Segoe UI',system-ui,sans-serif";
function overlay(c,sim,t,dt,alpha){ /* rings, bubbles and words over the scene */
 const q=sim.queue;for(let i=0;i<Math.min(q.length,sim.path?4:8);i++){const p=q[i];if(p.sx===undefined||p.role==='shopper'||p.x<-.4)continue;const y=p.sy-86*p.look.h*p.k-(p.moving?1:0)+4;bubbleIcon(c,p.sx+17,y,p.need,.86)}
 for(const p of q)if(p.role==='shopper'&&p.sx!==undefined&&p.x>-.4){const y=p.sy-86*p.look.h*p.k-6+Math.sin(t*4+p.id)*2;c.save();c.translate(p.sx+15,y);fillEll(c,0,0,11,11,'#A8243C');fillEll(c,0,0,9,9,'#fff4e2');c.scale(.5,.5);put(c,jarSpr());c.restore();if(p.handing)ringP(c,p.sx,y-24,1-p.handing,'#4F7A2E',10)}
 for(const m of sim.places){if(!m.cur)continue;const x=X(m.x)+(m.kind==='pool'?0:-2),y=Y(m.y)-(m.z||0)-(m.kind==='pool'?52:48);if(m.st==='treat'||m.st==='settle'){if(m.need){const s=toScreen(X(m.x),Y(m.y)-46);view.pills.push([s[0],s[1],'No herbs',{col:'#A8243C',fs:14}])}else ringP(c,m.kind==='pool'?x+22:x-34,m.kind==='pool'?y+14:y+30,m.st==='settle'?0:m.prog,m.boost||sim.focus===m.id?'#FF8F70':'#4fae94',m.boost||sim.focus===m.id?11.5:9.5)}
  if(m.boost||(sim.focus===m.id&&m.st==='treat')){c.save();c.globalCompositeOperation='screen';glow(c,X(m.x),Y(m.y)-(m.z||0)-10,62,'#ffc58c',.5+.15*Math.sin(t*8));c.restore();if(!RM&&Math.random()<dt*9)fx({k:'star',x:X(m.x)+(Math.random()-.5)*60,y:Y(m.y)-(m.z||0)-Math.random()*20,vx:0,vy:-26,g:0,l:.8,r:3.4,col:'#ff8f70',add:1})}}
 if(sim.trouble&&sim.path==='water'&&sim.phase==='path'){const x=X(5.45),y=Y(1.7)-8+Math.sin(t*4)*2;troubleMark(c,x+70,y-8);if(sim.clearP>0)ringP(c,X(5.45),Y(3.6),sim.clearP/SCENE.water.clearTime,'#1F6F8B',22)}
 if(view.lightPos&&view.lightOn>0){c.save();c.globalCompositeOperation='screen';glow(c,view.lightPos[0],view.lightPos[1],74,'#ffcf8c',.55*view.lightOn);c.restore()}
 for(const x of view.texts){x.t+=dt;const f=x.t/1.7;const s=toScreen(x.x,x.y-f*30);view.pillsT.push([s[0],s[1],x.s,1-smooth((f-.6)/.4),x.big,x.col,smooth(f*7)])}view.texts=view.texts.filter(x=>x.t<1.7)}
function troubleMark(c,x,y){c.save();c.translate(x,y);c.fillStyle='rgba(50,20,30,.3)';ell(c,0,3,15,15);c.fill();fillEll(c,0,0,15,15,'#fff4e2');fillEll(c,0,0,12.5,12.5,'#A8243C');c.fillStyle='#fff4e2';rr(c,-2,-8,4,10,2);c.fill();fillEll(c,0,6,2.3,2.3,'#fff4e2');c.restore()}
function ringP(c,x,y,f,col,r){c.save();fillEll(c,x,y+1.4,r+3,r+3,'rgba(50,24,40,.25)');fillEll(c,x,y,r+2.6,r+2.6,'#fff4e2');c.lineCap='round';c.lineWidth=r*.36;c.strokeStyle='#e5d3bb';ell(c,x,y,r*.78,r*.78);c.stroke();if(f>0){c.strokeStyle=col;c.beginPath();c.arc(x,y,r*.78,-Math.PI/2,-Math.PI/2+TAU*clamp(f));c.stroke()}c.restore()}
function drawEmber(c,sim,t,dt){const e=view.ember;const home=[X(5),Y(9)-104];if(!e.drag){e.x=lerp(e.x,home[0],clamp(dt*7));e.y=lerp(e.y,home[1]+Math.sin(t*2)*5,clamp(dt*7))}
 if(sim.choiceT<1)return;const a=clamp(sim.choiceT-1);
 c.save();c.globalAlpha=a;c.globalCompositeOperation='screen';glow(c,e.x,e.y,56+Math.sin(t*6)*5,'#ff8f4a',.9);c.restore();c.save();c.globalAlpha=a;c.translate(e.x,e.y);
 c.save();c.translate(0,9);flame(c,t,24,6.5,3);c.restore();put(c,spr('ember',-12,-11,24,24,g=>{fillEll(g,0,0,9.6,8.6,rg(g,-2,-2,0,10,'#fff3c4','#ffb04e','#f0602c'));g.strokeStyle='rgba(120,40,24,.55)';g.lineWidth=1.3;g.beginPath();g.moveTo(-6,2);g.lineTo(-1,-1);g.lineTo(2,4);g.lineTo(7,1);g.stroke()},4));c.restore();
 if(sim.hold>0){ringP2(c,e.x,e.y,sim.hold/SCENE.choice.hold,sim.holdSide==='water'?'#1F6F8B':'#4F7A2E')}
 if(!e.drag&&sim.choiceT>2.5&&!RM){const f=(t*.5)%1;for(const s of[-1,1]){const x=lerp(home[0],X(5+s*3),smooth(f)),y=lerp(home[1],Y(3.3),smooth(f));c.save();c.globalAlpha=Math.sin(f*Math.PI)*.8;c.globalCompositeOperation='lighter';glow(c,x,y,13,'#ffb45e');c.restore()}}
 if(Math.random()<.4)fx({k:'dot',x:e.x,y:e.y,vx:(Math.random()-.5)*30,vy:-20-Math.random()*20,g:20,l:.7,r:1.5,col:'#ffb45e',add:1})}
function ringP2(c,x,y,f,col){c.save();c.lineWidth=7;c.strokeStyle='rgba(255,244,226,.85)';ell(c,x,y,31,31);c.stroke();c.lineCap='round';c.strokeStyle=col;c.beginPath();c.arc(x,y,31,-Math.PI/2,-Math.PI/2+TAU*f);c.stroke();c.restore()}
/* see-through picture of the building you are about to choose */
function drawGhost(side,f,t){const v=view;if(!ghostCv||ghostCv.width!==cvs.width>>1){ghostCv=mk(cvs.width>>1,cvs.height>>1)}const g=ghostCv.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,ghostCv.width,ghostCv.height);const S=v.s*v.cam.z*v.dpr*.5;g.setTransform(S,0,0,S,v.W/2*v.dpr*.5-v.cam.x*S,v.H/2*v.dpr*.5-v.cam.y*S);
 if(side==='water')drawPoolNat(g,t,0,.35+.65*smooth(f*1.4));for(const p of stageProps(side,null).sort((a,b)=>a.key-b.key)){const k=backOut(f*1.7-Math.abs(p.x-5)*.06);if(k<=.02)continue;g.save();g.translate(X(p.x),Y(p.y));g.scale(1,k);p.draw(g,t);g.restore()}if(side==='herb')for(const b of HERB_POS){g.save();g.translate(X(b[0]),Y(b[1]));herbBed(g);g.restore()}
 cx.save();cx.setTransform(1,0,0,1,0,0);cx.globalAlpha=.42+.3*f+Math.sin(t*8)*.05;cx.drawImage(ghostCv,0,0,cvs.width,cvs.height);cx.restore()}
