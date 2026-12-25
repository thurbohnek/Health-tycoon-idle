const $=id=>document.getElementById(id);const Q=new URLSearchParams(location.search);const SPEED=clamp(parseFloat(Q.get('speed'))||1,.1,20);
let started=false,T=0;view.ember={x:195,y:360,drag:false};view.pills=[];view.pillsT=[];
const hs={rackTaps:0,held:0,dragged:false,toastT:0,helpShown:0};
const coinTarget=()=>{const r=$('cIcon').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]};
let toastQ=[];function toast(s,d=3){toastQ.push([s,d])}
const THANKS=['Better!','Thank you!','Oh, nice.'];
const sim=new Sim((e,d)=>{ /* rules tell the picture what happened */
 if(e==='coin'){const a=toScreen(X(d.x),Y(d.y)-(d.z||0)),b=coinTarget();for(let i=0;i<d.n;i++)fx({k:'fly',scr:1,item:'coin',x0:a[0]+(i-d.n/2)*9,y0:a[1],x1:b[0],y1:b[1],x:a[0],y:a[1],l:.5+i*.05,h:50,d:i*.05,vx:0,vy:0,r:8,cb:i===d.n-1?()=>{const c=$('coins');c.classList.remove('bump');void c.offsetWidth;c.classList.add('bump');snd.play('coin')}:null})}
 if(e==='herbs'){for(let i=0;i<d.n;i++)flyer('herbs',X(d.from.x)-18+i*11,Y(d.from.y)-34,X(d.to.x)+42,Y(d.to.y)+6,i*.045,.46,70);snd.play('tap')}
 if(e==='herbsIn'){sparkle(X(d.x)+42,Y(d.y)+4,5,'#b9d477')}
 if(e==='healed'){const x=X(d.m.x),y=Y(d.m.y)-(d.m.z||0);sparkle(x,y-6,9);fx({k:'ring',x,y,vx:0,vy:0,l:.7,r:44,col:'#8ccdb8',w:3});snd.play('heal');if(!(sim.trouble&&sim.path==='water')&&(sim.path!=='water'?Math.random()<.5:Math.random()<.22))floatText(x,y-56,THANKS[Math.random()*3|0]);if(d.m.kind==='pool')burst(x,y,9,'#d8f6f8',{v:46,up:46,r:2})}
 if(e==='splash'){burst(X(d.x),Y(d.y)-(d.z||0),10,'#e6fbff',{v:50,up:52,r:2.1});fx({k:'ring',x:X(d.x),y:Y(d.y)-(d.z||0),vx:0,vy:0,l:.9,r:34,col:'#e6fbff',w:2});snd.play('splash')}
 if(e==='pour'&&Math.random()<.5){const a=coinTarget(),m=markPos(d.id);const b=toScreen(...m);fx({k:'fly',scr:1,item:'coin',x0:a[0],y0:a[1],x1:b[0]+(Math.random()-.5)*20,y1:b[1],x:a[0],y:a[1],l:.42,h:-30,d:0,vx:0,vy:0,r:7})}
 if(e==='own'&&started){const m=markPos(d.id);sparkle(m[0],m[1],18,'#ffd27a');puff(m[0],m[1],9);fx({k:'ring',x:m[0],y:m[1],vx:0,vy:0,l:.9,r:80,col:'#ffd9a0',w:4});snd.play('buy');view.shake=.5;
  if(d.id==='helper')toast('She learns by watching you.');if(d.id==='runner')toast('It runs without you now.');if(d.id==='drain'){toast('Clear again. The ducks approve.');}if(d.id==='stall')toast('A line for shopping. A line for help.',3.4)}
 if(e==='choice'&&started){toast('Two travellers. One ember.',2.6);buildPics()}
 if(e==='commit'){view.ember.drag=false;view.ducks=null;view.shake=1;for(let i=0;i<7;i++)puff(X(1.2+i*1.3),Y(3+i%3),6);const W=d.side==='water';for(let i=0;i<4;i++)burst(X(2.6+i*1.7),Y(3.6),14,W?'#c9f3f8':'#b9d477',{v:90,up:110,r:2.8});snd.play('era');setTimeout(()=>{if(sim.phase==='path')toast('They will build it over there.',3)},2400/SPEED)}
 if(e==='trouble'){view.ducks=null;snd.play(sim.path==='water'?'quack':'trouble');if(d.first){toast('Every cure brings a new problem.',2.8);toast(sim.path==='water'?'The ducks moved in!':'Everybody wants some!',3)}if(sim.path==='water')burst(X(5.4),Y(3.6),16,'#8a6b45',{v:70,up:70})}
 if(e==='jar'){if(!d.stall)flyer('jar',X(5.2),Y(4)-20,X(d.to.x)+8,Y(d.to.y)-30,0,.8,60);snd.play('jar')}
 if(e==='clear'){if(view.ducks)view.ducks.forEach((k,i)=>{if(!k.gone){k.gone=.001;k.dir=i%2?1:-1}});burst(X(5.4),Y(3.6),22,'#c9f3f8',{v:90,up:80});snd.play('quack');snd.play('splash')}
 if(e==='era'){snd.play('era');$('eraCard').classList.remove('on')}
 if(e==='town'){toastQ=[];}
 if(e==='nudge')toast('Take the ember to one of them',2.4);
 if(e==='end')showEnd();
});
function markPos(id){const m={helper:[2.95,6.6],mat:[7,7],runner:[7,10.6],herbs:[8.2,9.6],train:[5,6.4],fire:[5,8.6],drain:[8.5,6.6],stall:[8.3,6.4],era:[5,8.6],upper:[5,-1.2]}[id]||[5,9];return[X(m[0]),Y(m[1])]}
/* ---------- card icons ---------- */
function icon(id){const cv=$('kIcon'),c=cv.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,168,168);const bg={drain:['#a9e3ec','#4fa0b8'],water:['#a9e3ec','#4fa0b8'],stall:['#d6e5a4','#7e9a4b'],herb:['#d6e5a4','#7e9a4b'],era:['#ffe2a8','#f0a070'],upper:['#bfe3ee','#f7e3bd'],fire:['#6f7599','#f0a878']}[id]||['#ffd9a0','#d59a66'];c.fillStyle=lg(c,0,0,0,168,...bg);c.fillRect(0,0,168,168);c.translate(84,140);c.scale(1.5,1.5);const o=SPR_RES;
 const man=(p,x,y,k)=>{c.save();c.translate(x,y);shadowBlob(c,0,0,18*k,6*k,.35);drawPerson(c,Object.assign({mood:'joy',era:'camp',k},p),1);c.restore()};const who=i=>{const p=sim.people.find(q=>q.role==='helper'&&q.idx===i);return p?p.look:makeLook(50+i)};
 if(id==='helper')man({look:makeLook(0,{age:'adult',style:'braid',skin:SKINS[1],hair:HAIRC[3],long:false,beard:false,clothIdx:3,trimIdx:4,pattern:1,h:.98,w:.95}),pose:'wave'},0,6,.98);
 else if(id==='mat'){c.save();c.translate(0,-22);c.scale(1.35,1.5);put(c,matSpr());c.restore()}
 else if(id==='runner')man({look:makeLook(0,{id:'ir',age:'adult',style:'short',skin:SKINS[2],hair:HAIRC[0],long:false,beard:true,clothIdx:0,trimIdx:4,pattern:3,h:1,w:.95}),basket:1,pose:'idle',item:'herbs'},0,6,.95);
 else if(id==='herbs'){for(const[x,y,s]of[[-20,-28,1.7],[20,-30,1.7],[0,-20,2.4]])put(c,herbSpr(),x,y,s)}
 else if(id==='train'){man({look:who(1),pose:'cheer',sash:'#8CCDB8'},-17,4,.74);man({look:who(2),pose:'idle',sash:'#8CCDB8'},19,6,.8)}
 else if(id==='fire'||id==='era'){glow(c,0,-20,70,'#ffb054',.9);c.save();c.translate(0,-8);drawFire(c,1.3,1,id==='era'?sim.path:null);c.restore()}
 else if(id==='drain'||id==='water'){c.save();c.beginPath();c.rect(-60,-100,120,110);c.clip();waterFill(c,[-60,-52,120,70],2,0);c.restore();c.save();c.translate(-12,-16);c.scale(2.1,2.1);duck(c,0,1,1);c.restore();c.save();c.translate(28,-34);c.scale(1.5,1.5);duck(c,1,1,-1);c.restore()}
 else if(id==='stall'){c.save();c.translate(0,-4);c.scale(.98,1.1);stall(c,1);c.restore()}
 else if(id==='herb'){cauldron(c,1,'#a4553a',2)}
 else if(id==='upper'){c.save();c.translate(0,-4);c.scale(.62,.62);clayHouse(c,77,sim.path||'water',96,70);c.restore()}}
function buildPics(){const scn=(id,bg,fn)=>{const c=$(id).getContext('2d');c.setTransform(1.8,0,0,1.8,0,0);c.fillStyle=lg(c,0,0,0,77,...bg);c.fillRect(0,0,120,77);c.save();fn(c);c.restore()};const P=(c,x,y,k,o)=>{c.save();c.translate(x,y);drawPerson(c,Object.assign({k,mood:'joy',look:makeLook(o.s),era:o.e||'camp',pose:'idle'},o),1.2);c.restore()};
 scn('pw1',['#f0b987','#d59a66'],c=>{c.save();rr(c,6,30,108,60,26);c.clip();waterFill(c,[0,26,120,56],1,0);c.restore();[[24,48,61],[50,60,64],[74,46,67],[98,58,62]].forEach(a=>P(c,a[0],a[1],.62,{s:a[2],pose:'bathe'}))});
 scn('pw2',['#cfa67a','#a37a55'],c=>{c.save();rr(c,6,28,108,60,26);c.clip();waterFill(c,[0,24,120,56],1,1);c.restore();[[30,48,0,1],[66,60,1,-1],[92,44,2,-1]].forEach(a=>{c.save();c.translate(a[0],a[1]);c.scale(1.7,1.7);duck(c,a[2],1,a[3]);c.restore()});});
 scn('ph1',['#f0b987','#b98a5c'],c=>{c.save();c.translate(60,2);plantRoof(c,1,120,3);c.restore();c.save();c.translate(52,62);c.scale(1.05,1.05);herbBed(c);P(c,0,2,.62,{s:63,pose:'lie',blanket:'#7e9a4b'});c.restore();P(c,100,72,.68,{s:66,pose:'carry',item:'jar'})});
 scn('ph2',['#f0b987','#c98a5c'],c=>{for(let i=0;i<7;i++)P(c,10+i*16.5,60+(i%2)*10,.6,{s:70+i,pose:i%3===0?'wave':'idle',mood:'ok',item:i%3===1?'seed':null})})}
/* ---------- interface ---------- */
let uiKey='';const SUB={helper:'She does it for you',mat:'One more mat with a helper',runner:'Herbs arrive by themselves',herbs:'5 → 8 coins each',train:'Treat faster',fire:'Someone will see it',drain:'Clean water, 5 places',stall:'Shoppers get their own line',era:'Hold the fire',upper:'More room above'};
function ui(dt){const u=sim.next();sim.shown=lerp(sim.shown,sim.coins,clamp(dt*9));if(Math.abs(sim.shown-sim.coins)<.6)sim.shown=sim.coins;const n=Math.round(sim.shown);if($('cNum').textContent!==''+n)$('cNum').textContent=n;const r=sim.rate();const rs=sim.t>8&&r>.3?`+${r.toFixed(1)}/s`:'';if((ui.rt=(ui.rt||0)-dt)<=0){ui.rt=.6;$('cRate').textContent=rs}
 const card=$('card'),ch=sim.phase==='choice',tr=sim.phase==='transform';let k,id,name,sub,cost='';
 if(ch||tr){id='x'}else if(u){id=u.id;name=u.label;sub=SUB[id];cost=u.cost}else if(sim.phase==='path'){id=sim.path;name=sim.path==='water'?'Water House':'Herb House';sub=sim.path==='water'?'Helps many at once':'Better help for each'}else{id=sim.path;name=sim.path==='water'?'The Water Town':'The Herb Town';sub=`${sim.served} people helped`}
 k=id+sub+(ch||tr);if(k!==uiKey){const same=uiKey.startsWith(id);uiKey=k;card.classList.toggle('gone',ch||tr);if(!(ch||tr)){$('kName').textContent=name;$('kSub').textContent=sub;if(!same)icon(id)}card.classList.toggle('none',!u)}
 if(u){const paid=id==='era'?sim.eraPaid:sim.paid,left=Math.max(0,Math.ceil(cost-paid));if($('kCost').textContent!==''+left)$('kCost').textContent=left;$('fill').style.width=clamp((paid+(sim.armed||id==='era'&&sim.fireHold?0:sim.coins))/cost)*100+'%';card.classList.toggle('can',sim.coins+paid>=cost&&!sim.armed);card.classList.toggle('armed',sim.armed)}else{$('fill').style.width='0';card.classList.remove('can','armed')}
 $('choice').hidden=!(ch&&sim.choiceT>2.2);$('oW').className='opt w'+(sim.holdSide==='water'?' on':sim.holdSide?' off':'');$('oH').className='opt h'+(sim.holdSide==='herb'?' on':sim.holdSide?' off':'');
 $('era').style.opacity=$('choice').hidden?1:0;const en=sim.phase==='town'?'Clay Town':'First Fire';if($('eName').textContent!==en){$('eName').textContent=en;$('eSub').textContent=sim.phase==='town'?'3000 BC':'Long ago'}
 $('eraCard').classList.toggle('on',tr&&sim.eraT>3.7||sim.phase==='town'&&sim.townT<.6&&!RM);
 hs.toastT-=dt;if(hs.toastT<=0){if(toastQ.length&&!(ch&&sim.choiceT>2.2)){const q=toastQ.shift();$('toast').textContent=q[0];$('toast').classList.add('on');hs.toastT=q[1]}else $('toast').classList.remove('on')}
 if(ch&&sim.choiceT>2.2){$('toast').classList.remove('on')}
 /* one hint at a time */
 let h=null;const m1=sim.places[0];
 if(started&&!drag){if(sim.phase==='camp'){
   if(!hs.rackTaps)h=['Tap the herbs',X(sim.rack.x),Y(sim.rack.y)-76,X(sim.rack.x),Y(sim.rack.y)-30];
   else if(!sim.has('helper')&&sim.served<3&&m1&&m1.cur&&m1.st==='treat'&&m1.herbs>=0)h=['Hold to help',X(m1.x),Y(m1.y)-62,X(m1.x),Y(m1.y)-4];
   else if(!sim.has('runner')&&sim.places.some(p=>p.need)&&sim.flight<=0)h=['Tap the herbs',X(sim.rack.x),Y(sim.rack.y)-76,X(sim.rack.x),Y(sim.rack.y)-30];
   else if(sim.has('runner')&&!hs.dragged&&hs.helpShown<8&&sim.healer){hs.helpShown+=dt;h=['Drag people to where you need them',X(sim.healer.x),Y(sim.healer.y)-66,X(sim.healer.x),Y(sim.healer.y)-20]}}
  else if(ch&&sim.choiceT>2.5&&!sim.holdSide)h=['Take the ember to one of them',X(5),Y(12.2),view.ember.x,view.ember.y,1];
  else if(sim.phase==='path'&&sim.trouble&&hs.toastT<1.2){if(sim.path==='water')h=['Clear the pool: swipe',X(5.4),Y(2.3)-20,X(5.4),Y(3.6)];else{const s=sim.queue.find(p=>p.role==='shopper'&&!p.handing&&p.x>0);if(s&&s.sx)h=['Hand out jars',s.sx+30,s.sy-72,s.sx,s.sy-24]}}
  else if(sim.phase==='path'&&u&&u.id==='era'&&sim.coins+sim.eraPaid>=300)h=['Hold the fire',X(5),Y(9)-96,X(5),Y(9)-20]}
 $('hint').hidden=$('tap').hidden=!h;if(h){const o=$('ui').getBoundingClientRect(),a=toScreen(h[1],h[2]),b=toScreen(h[3],h[4]);const sp=$('hint').firstElementChild;if(sp.textContent!==h[0])sp.textContent=h[0];const w=sp.offsetWidth/2+8,ax=clamp(a[0]-o.left,w,o.width-w);$('hint').style.transform=`translate(${ax}px,${a[1]}px)`;sp.style.setProperty('--tx',clamp(a[0]-o.left-ax,-w+24,w-24)+'px');$('tap').style.translate=`${b[0]-o.left}px ${b[1]}px`;$('tap').style.display=h[5]?'none':'';sp.classList.toggle('nt',!!h[5])}else{$('tap').style.display='';if(started&&!drag&&u&&u.id==='helper'&&card.classList.contains('can')){const o=$('ui').getBoundingClientRect(),r=$('kPrice').getBoundingClientRect();$('tap').hidden=false;$('tap').style.translate=`${r.left+r.width/2-o.left}px ${r.top+r.height/2-o.top}px`}}
 $('skip').hidden=ch;
 /* small screens: slide the picture down so the two travellers stand clear of their cards */
 view.clear=0;if(!$('choice').hidden&&!matchMedia('(min-width:640px) and (max-height:500px)').matches)view.clear=Math.max($('oW').offsetHeight,$('oH').offsetHeight)+$('choice').offsetTop+12}
/* ---------- touch and mouse: tap, hold, drag, swipe ---------- */
let drag=null;const near=(a,b,x,y,r)=>Math.hypot(a-x,(b-y))<r;
function placeAt(sx,sy,r=52){let best=null,bd=r;for(const m of sim.places){const d=Math.hypot(X(m.x)-sx,(Y(m.y)-(m.z||0)-10-sy)*1.25);if(d<bd){bd=d;best=m}}return best}
function overPool(sx,sy){return Math.hypot((sx-X(5.45))/(3.9*36),(sy-Y(3.6))/(1.9*28.5))<1}
function down(px,py){if(!started||drag)return;const[sx,sy]=toScene(px,py);const d=drag={px,py,x0:px,y0:py,t:0,k:'light'};
 if(sim.phase==='transform'){if(sim.eraT>.8)sim.eraT=99;drag=null;return}
 if(sim.phase==='choice'&&sim.choiceT>1&&(near(sx,sy,view.ember.x,view.ember.y,46)||near(sx,sy,X(5),Y(9)-20,46))){d.k='ember';view.ember.drag=true;moveTo(px,py);snd.play('tap');return}
 const c=sim.drops.find(q=>near(sx,sy,X(q.x),Y(q.y)-(q.z||0),24));if(c)sim.collect(c);
 if(sim.path==='herb'&&!sim.has('stall')){const s=sim.queue.filter(p=>p.role==='shopper'&&p.sx).find(p=>near(sx,sy,p.sx,p.sy-28,34));if(s){sim.handOut(s);snd.play('tap');d.k='none';return}}
 if(sim.path==='water'&&sim.trouble&&overPool(sx,sy)){d.k='clear';return}
 if(sim.phase==='town'&&sy>Y(.95)-62&&sy<Y(.95)+2){const i=rooms.x.findIndex(x=>Math.abs(195+x-sx)<48);if(i>=0){d.k='room';d.i=i;d.sx=sx;d.sy=sy;return}}
 const u=sim.next();if(near(sx,sy,X(5),Y(9)-22,48)){if(u&&u.id==='era'){d.k='fire';sim.fireHold=true;return}burst(X(5),Y(9)-20,10,'#ffb45e',{v:50,up:70,r:1.8,add:1,g:-10});d.k='light'}
 if(!sim.path&&near(sx,sy,X(sim.rack.x),Y(sim.rack.y)-30,46)){d.k='rack';return}
 if(near(sx,sy,X(8.6),Y(13)-14,32)){view.hum=1;snd.play('hum');d.k='none';return}
 if(near(sx,sy,X(6.55),Y(9.9)-8,24)){view.dogT=1.6;burst(X(6.6),Y(9.9)-22,4,'#ff8f70',{v:22,up:30,g:0});d.k='none';return}
 if(sim.has('helper')){let st=null,bd=30;for(const p of sim.staff()){if(!p.sx)continue;const q=Math.hypot(p.sx-sx,p.sy-26-sy);if(q<bd){bd=q;st=p}}if(st){d.k='staff';d.p=st;d.m=placeAt(sx,sy);return}}
 const m=placeAt(sx,sy);if(m){d.k='place';d.m=m;return}
 const q=sim.queue.find(p=>p.sx&&near(sx,sy,p.sx,p.sy-26,28));if(q){q.wait=.0;floatText(q.sx,q.sy-62,['Hello!','Soon?'][q.id%2]);fx({k:'ring',x:q.sx,y:q.sy,vx:0,vy:0,l:.5,r:26,col:'#ffd9a0'});snd.play('tap')}}
function moveTo(px,py){const d=drag;if(!d)return;const[sx,sy]=toScene(px,py);const dx=px-d.px,dy=py-d.py;d.px=px;d.py=py;const far=Math.hypot(px-d.x0,py-d.y0);
 if(d.k==='ember'){view.ember.x=sx;view.ember.y=sy-6;const top=sy<Y(5.6);sim.holdSide=top?(sx<X(5)-14?'water':sx>X(5)+14?'herb':sim.holdSide):null;return}
 if(d.k==='room'&&(d.on||far>12)){if(!d.on){d.on=true;snd.play('tap')}rooms.drag=d.i;rooms.dx=195+rooms.x[d.i]+sx-d.sx;rooms.dy=Y(.95)-6+(sy-d.sy)*.6}
 if(d.k==='staff'&&!d.on&&far>11){d.on=true;d.p.held=true;d.p.pose='dangle';d.p.item0=d.p.item;hs.dragged=true;snd.play('tap')}
 if(d.k==='staff'&&d.on){d.p.hx=sx;d.p.hy=sy+34;view.hover=placeAt(sx,sy,70)||(!sim.path&&near(sx,sy,X(sim.rack.x),Y(sim.rack.y)-20,56)?{x:sim.rack.x,y:sim.rack.y}:null)}
 if(d.k==='place'&&!d.on&&far>16&&d.m.kind==='mat'){d.on=true;d.ox=d.m.x;d.oy=d.m.y;d.m.lift=-7;snd.play('tap')}
 if(d.k==='place'&&d.on&&d.m.kind==='mat'){const m=toM(sx,sy);d.m.x=clamp(m[0],2.7,8.2);d.m.y=clamp(m[1]+.2,5.0,14);d.m.born=-9;if(d.m.cur){d.m.cur.x=d.m.cur.px=d.m.x;d.m.cur.y=d.m.cur.py=d.m.y}sim._ob=null}
 if(d.k==='clear'&&view.ducks){sim.clearP=Math.min(SCENE.water.clearTime,sim.clearP+Math.hypot(dx,dy)*.0016);burst(sx,sy,1,'#d8f6f8',{v:50,up:40});for(const k of view.ducks)if(!k.gone&&k.cx&&near(sx,sy,X(k.cx),Y(k.cy)-6,30)){k.gone=.001;k.dir=dx<0?-1:1;snd.play('quack');sim.clearP+=.55;floatText(X(k.cx),Y(k.cy)-26,'Quack!')}}
 for(const q of sim.drops)if(near(sx,sy,X(q.x),Y(q.y)-(q.z||0),28))sim.collect(q)}
function up(){const d=drag;if(!d)return;drag=null;view.hover=null;sim.focus=null;sim.focusPos=null;sim.fireHold=false;sim.holdSide=null;view.ember.drag=false;
 if(d.k==='rack'){if(sim.fetch())hs.rackTaps++;else view.rackShake=1}
 if(d.k==='room'&&d.on){let j=0;rooms.x.forEach((x,i)=>{if(Math.abs(195+x-rooms.dx)<Math.abs(195+rooms.x[j]-rooms.dx))j=i});const o=rooms.order;[o[d.i],o[j]]=[o[j],o[d.i]];rooms.drag=-1;for(const q of[d.i,j]){puff(195+rooms.x[q],Y(.95),6);sparkle(195+rooms.x[q],Y(.95)-10,7,'#ffd27a')}snd.play('buy')}
 if(d.k==='staff'&&d.on)dropStaff(d.p,...toM(d.p.hx,d.p.hy));
 if(d.k==='place'&&d.on){d.m.lift=0;const bad=[[FIRE.x,FIRE.y,2.0],[sim.rack.x,sim.rack.y,1.7],[8.6,13,1.6]].concat(sim.places.filter(m=>m!==d.m).map(m=>[m.x,m.y,1.9])).some(o=>Math.hypot(d.m.x-o[0],(d.m.y-o[1])*1.5)<o[2])||(d.m.x<3.1&&d.m.y>8);if(bad){d.m.x=d.ox;d.m.y=d.oy}if(d.m.cur){d.m.cur.x=d.m.x;d.m.cur.y=d.m.y}puff(X(d.m.x),Y(d.m.y),7);fx({k:'ring',x:X(d.m.x),y:Y(d.m.y),vx:0,vy:0,l:.6,r:50,col:'#ffd9a0'});sim._ob=null}}
function dropStaff(p,x,y){p.held=false;p.x=p.px=x;p.y=p.py=y;p.z=0;p.path=[];p.pose='idle';p.free=null;puff(X(x),Y(y),6);fx({k:'ring',x:X(x),y:Y(y),vx:0,vy:0,l:.5,r:30,col:'#ff8f70',w:3});snd.play('tap');
 if(p.role==='runner')return;const m=sim.places.filter(q=>!q.z).map(q=>[Math.hypot(q.x-x,q.y-y),q]).sort((a,b)=>a[0]-b[0])[0];p.posted=true;
 if(sim.path==='water'){p.post='pool';if(p.role==='helper'||!(m&&m[0]<2.4)){p.free=[clamp(x,.6,10),clamp(y,5.9,14.5)];if(p.role==='healer')p.post='free'}return}
 if(!sim.path&&Math.hypot(x-sim.rack.x,y-sim.rack.y)<1.9&&!(p.role==='helper'&&sim.has('runner'))){p.post='rack';return}
 if(p.role==='healer'&&x<2.3&&y>7.4){p.post='queue';return}
 if(m&&m[0]<2.1){p.post=m[1].id;return}
 if(p.role==='helper'){p.post=(sim.path?'h':'m')+p.idx;return} /* dropped on empty ground: she walks back to her own mat, so the place never stops */
 if(Math.hypot(x-5,y-9)<1.9){p.post='fire';return}
 p.post='free';p.free=[clamp(x,.6,9.8),clamp(y,5.2,14.8)]}
cvs.addEventListener('pointerdown',e=>{if(e.button)return;e.preventDefault();if(drag)return; /* a second finger never steals the first one's grip */try{cvs.setPointerCapture(e.pointerId)}catch(_){}view.pid=e.pointerId;down(e.clientX,e.clientY)});
cvs.addEventListener('pointermove',e=>{if(drag&&e.pointerId===view.pid)moveTo(e.clientX,e.clientY)});
for(const k of['pointerup','pointercancel','lostpointercapture'])cvs.addEventListener(k,e=>{if(e.pointerId===view.pid)up()});
addEventListener('blur',()=>{up();for(const k in keys)keys[k]=false;sim.focus=null;sim.fireHold=false;sim.holdSide=null});addEventListener('contextmenu',e=>e.preventDefault());
/* the card: tap to buy; NEW ERA is held */
const cardEl=$('card');let cardHold=false;cardEl.addEventListener('pointerdown',e=>{const u=sim.next();if(u&&u.id==='era'){cardHold=true;sim.fireHold=true}});for(const k of['pointerup','pointerleave','pointercancel'])cardEl.addEventListener(k,()=>{if(cardHold){cardHold=false;sim.fireHold=false}});
cardEl.addEventListener('click',()=>{const u=sim.next();if(u&&u.id!=='era'){sim.buy();snd.play('tap')}});
/* keyboard */
const keys={};addEventListener('keydown',e=>{if(e.target.tagName==='BUTTON'&&(e.key===' '||e.key==='Enter')&&e.target!==cardEl)return;if(e.repeat&&e.key!==' ')return;const k=e.key.toLowerCase();if(!started){if(k==='enter'||k===' '){e.preventDefault();begin()}return}
 if(k===' '){e.preventDefault();keys.space=true}else if(k==='h'){if(sim.fetch())hs.rackTaps++}else if(k==='enter'||k==='b'){e.preventDefault();sim.buy()}else if(k==='arrowleft'||k==='1')keys.left=true;else if(k==='arrowright'||k==='2')keys.right=true;else if(k==='s')sim.skipAhead();else if(k==='m')soundBtn()});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(k===' '){keys.space=false;sim.focus=null;sim.fireHold=false}if(k==='arrowleft'||k==='1'||k==='arrowright'||k==='2'){keys.left=keys.right=false;if(!drag)sim.holdSide=null}});
function hold(dt){const d=drag;if(d){d.t+=dt;
  if(d.k==='light'||d.k==='place'||d.k==='staff'){if(d.t>.12&&!d.on){const[sx,sy]=toScene(d.px,d.py);const m=(d.k==='place'?d.m:null)||placeAt(sx,sy,64);sim.focus=m?m.id:null;sim.focusPos=toM(sx,sy);view.lightPos=[sx,sy];view.lightOn=lerp(view.lightOn||0,1,dt*8);if(m&&m.cur&&m.st==='treat')hs.held+=dt}else sim.focus=null}
  if(d.k==='fire'){view.shake=.35}
  if(d.k==='clear'){sim.clearP+=dt}}
 else{view.lightOn=lerp(view.lightOn||0,0,dt*6)}
 if(keys.space){const u=sim.next();if(u&&u.id==='era')sim.fireHold=true;else if(sim.trouble&&sim.path==='water')sim.clearP+=dt;else if(sim.trouble&&sim.path==='herb'){const s=sim.queue.find(p=>p.role==='shopper'&&!p.handing);if(s&&!sim.queue.some(p=>p.handing))sim.handOut(s)}else{const m=sim.places.filter(p=>p.cur&&p.st==='treat').sort((a,b)=>b.prog-a.prog)[0]||sim.places.find(p=>p.cur);sim.focus=m?m.id:null}}
 if(sim.phase==='choice'&&(keys.left||keys.right)){const s=keys.left?'water':'herb';sim.holdSide=s;view.ember.x=lerp(view.ember.x,X(s==='water'?2:8),dt*5);view.ember.y=lerp(view.ember.y,Y(2.6)-30,dt*5)}
 if(!(d&&d.k==='clear')&&!keys.space)sim.clearP=Math.max(0,sim.clearP-dt*.15);
 if(sim.trouble&&sim.path==='water'&&sim.clearP>=SCENE.water.clearTime)sim.clearPool();if(!sim.trouble)sim.clearP=0}
/* poses follow what people are doing */
function poses(){for(const p of sim.people){if(p.held)continue;if(p.role==='helper'){const m=sim.places.find(q=>q.id===p.post);p.pose=p.moving?'idle':p.post==='rack'?'work':sim.path==='water'?(Math.sin(sim.t*.6+p.idx*2)>-.2?'carry':'wave'):m&&m.cur&&m.active?'work':'idle';p.item=sim.path==='water'&&p.pose==='carry'?'towel':null;p.face=p.moving?p.face:p.post==='pool'?(p.idx===1?1:-1):1;p.apron=sim.phase==='town'?(sim.path==='water'?'#fbf3e2':'#e9d3a2'):null;p.mood='ok'}
  if(p.role==='healer'){p.pose=p.moving?'idle':p.post==='pot'?'stir':(p.post==='fire'||p.post==='queue')?'chat':p.post==='pool'?'wave':(sim.places.find(q=>q.id===p.post&&q.cur&&(q.active)))?'work':p.post==='rack'?'work':'idle';p.item=p.pose==='stir'?'ladle':null;if(!p.moving)p.face=p.post==='pot'||p.post==='rack'&&0?-1:1;p.mood=p.pose==='wave'||p.pose==='chat'?'joy':'ok'}
  if(p.role==='runner'){if(p.item&&p.moving)p.pose='carry';else if(p.moving)p.pose='idle'}
  if(p.role==='traveller'&&!p.wait){p.pose=sim.phase==='choice'&&!p.moving?(sim.holdSide===p.side?'cheer':'carry'):p.state==='stay'&&!p.moving?'chat':p.moving?'carry':p.pose;if(sim.phase==='choice'&&!p.moving)p.face=p.side==='water'?1:-1;p.mood=sim.holdSide===p.side||p.state==='stay'?'joy':'ok'}
  if((p.role==='patient'||p.role==='shopper')&&p.state==='queue'){const i=sim.queue.indexOf(p);p.pose=p.moving?'idle':p.sits&&i>1&&!sim.path?'sit':p.role==='shopper'?'wave':sim.path==='herb'&&i>0&&(p.id%2)?'chat':'idle';if(!p.moving){p.face=(Math.sin(sim.t*.35+p.id*2)>.2)?-1:1;p.back=false;p.gaze=Math.sin(sim.t*.9+p.id)}if(p.role==='shopper')p.item='seed'}
  if(p.pose==='bathe'){const m=p.place;p.mood=m&&m.prog>.55?'joy':m&&m.prog>.2?'ok':'sad'}else if(p.pose==='lie'){const m=p.place;p.mood=m&&m.prog>.6?'ok':'sad';p.blanket=sim.path==='herb'?'#7e9a4b':'#a5653f'}
  if(p.state==='leave'&&!p.moving&&p.wait>0)p.pose='cheer';else if(p.state==='leave')p.pose=p.item==='jar'?'carry':(sim.t%2<1&&p.id%3===0?'wave':'idle');if(p.state==='leave')p.back=false;if(p.state==='stroll')p.mood='joy'}}
/* ---------- buttons ---------- */
const ICO=on=>`<svg viewBox="0 0 24 24" fill="none" stroke="#12343B" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.6L12.5 19V5L7.6 9.5z" fill="#12343B"/>${on?'<path d="M16 9a4.4 4.4 0 010 6M18.6 6.4a8 8 0 010 11.2"/>':'<path d="M16.5 9.5l5 5M21.5 9.5l-5 5"/>'}</svg>`;
function soundBtn(){snd.toggle();$('bSound').innerHTML=ICO(snd.on);$('bSound').setAttribute('aria-label',snd.on?'Sound on':'Sound off')}$('bSound').innerHTML=ICO(false);$('bSound').onclick=soundBtn;
function clean(){view.fx=[];view.texts=[];toastQ=[];hs.toastT=0;$('toast').classList.remove('on');view.ducks=null;view.mudS=0;uiKey='';$('end').classList.remove('on');view.ember.drag=false;drag=null;view.hover=null;rooms.drag=-1;rooms.order=[0,1,2]}
$('bRestart').onclick=()=>{clean();Object.assign(hs,{rackTaps:0,held:0,dragged:false,helpShown:0});sim.reset();started=false;$('title').classList.remove('off');$('ui').style.visibility='hidden';view.cam.z=1.16;view.cam.y=432};
$('skip').onclick=()=>{hs.rackTaps=1;sim.skipAhead()};
$('eOther').onclick=()=>{clean();sim.tryOther();buildPics();view.cam.z=1;view.cam.y=374};$('eOver').onclick=()=>$('bRestart').onclick();$('eKeep').onclick=()=>$('end').classList.remove('on');
function begin(){started=true;$('title').classList.add('off');$('ui').style.visibility='';snd.play('tap')}$('begin').onclick=begin;$('ui').style.visibility='hidden';
function showEnd(){if(RM){}const w=sim.path==='water';$('endT').textContent=w?'You built The Water Town.':'You built The Herb Town.';const c=$('endPic').getContext('2d');const z=toScreen(195,232),wd=Math.min(cvs.width,410*view.cam.z*view.s*view.dpr),h=wd*300/640;c.drawImage(cvs,z[0]*view.dpr-wd/2,Math.max(0,z[1]*view.dpr-h*.62),wd,h,0,0,640,300);$('end').classList.add('on');snd.play('era')}
/* ---------- loop ---------- */
{const c=$('cIcon').getContext('2d');c.translate(36,36);coinSpr(c,34,0);const k=$('kCoin').getContext('2d');k.translate(30,30);coinSpr(k,28,0)}
const perf={n:0,sum:0,worst:0,fps:0,sim:0,draw:0};let last=0,acc=0;const DT=1/60;
function frame(now){requestAnimationFrame(frame);const raw=last?(now-last)/1000:DT;last=now;const dt=Math.min(raw,.1);T+=dt;
 perf.n++;perf.sum+=raw;if(perf.sum>2){perf.fps=perf.n/perf.sum;if(started&&!Q.get('q')&&perf.fps<34&&view.q>.56&&document.visibilityState==='visible'){view.q*=.82;resize()}perf.n=0;perf.sum=0}
 const a=performance.now();hold(dt);if(started||true){acc+=dt*(started?SPEED:.0);let g=0;while(acc>=DT&&g++<240){sim.step(DT);acc-=DT}if(!started){sim.t+=dt*.0001}}poses();
 const b=performance.now();view.pills=[];view.pillsT=[];drawWorld(sim,clamp(acc/DT),dt,T);cx.setTransform(view.dpr,0,0,view.dpr,0,0);for(const p of view.pills)pill(cx,p[0],p[1],p[2],p[3]);for(const p of view.pillsT){cx.save();cx.globalAlpha=clamp(p[3]);cx.translate(p[0],p[1]);cx.scale(p[6],p[6]);cx.translate(-p[0],-p[1]);pill(cx,p[0],p[1],p[2],{fs:14,tail:true});cx.restore()}
 ui(dt);const e=performance.now();perf.sim=lerp(perf.sim,b-a,.05);perf.draw=lerp(perf.draw,e-b,.05)}
addEventListener('resize',resize);if(Q.get('q'))view.q=parseFloat(Q.get('q'));resize();
const go=Q.get('go');if(go&&/^(choice|water|herb)(-town)?$/.test(go)){sim.skipTo(go);begin();if(go==='choice')buildPics();hs.rackTaps=1;view.cam.z=go.includes('town')?.885:1;view.cam.y=go.includes('town')?398:go==='choice'?374:420;$('title').style.display='none';setTimeout(()=>$('title').style.display='',50)}
window.proto={state:()=>({t:sim.t,coins:sim.coins,queue:sim.queue.length,owned:sim.owned.slice(),path:sim.path,phase:sim.phase,served:sim.served,trouble:sim.trouble,ended:sim.ended,fps:perf.fps,drawMs:perf.draw,simMs:perf.sim,q:view.q}),
 at:(x,y,z=0)=>toScreen(X(x),Y(y)-z),find:r=>sim.people.filter(p=>p.role===r&&p.sx).map(p=>({at:toScreen(p.sx,p.sy-26),state:p.state,post:p.post})),places:()=>sim.places.map(p=>({id:p.id,at:toScreen(X(p.x),Y(p.y)-(p.z||0)-8),busy:!!p.cur,st:p.st,prog:p.prog})),ducks:()=>(view.ducks||[]).filter(d=>!d.gone).map(d=>toScreen(X(d.cx),Y(d.cy)-6)),room:i=>toScreen(195+rooms.x[i],Y(.95)-28),roomOrder:()=>rooms.order.slice(),ember:()=>toScreen(view.ember.x,view.ember.y),sim};
requestAnimationFrame(frame);
