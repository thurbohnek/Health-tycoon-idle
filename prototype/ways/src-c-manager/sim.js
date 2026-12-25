/* Rules only. No drawing here. Fixed step, positions in metres. Numbers from docs/ideas/PROTOTYPE-BRIEF.md section 6, copied unchanged. */
const SCENE = {
  start: { coins: 0, queue: 3, herbsMat1: 2, herbsMat2: 4, firstArrival: 3.0 },
  carry: 4, matHerbMax: 6, settle: 0.6, playerTreat: 2.5, helperTreat: 5.0, trainedTreat: 3.5,
  assist: 1.5, pay: 5, payBetter: 8, coinAutoCollect: 3.0,
  walkSpeed: 3.4, padDelay: 0.3, padPay: 0.9,
  queueCap: 8, queueCapAfterChoice: 12,
  arrivalEvery: { start: 4.0, helper: 3.6, mat: 2.6, train: 2.2 },
  upgrades: [
    { id: "helper", label: "HIRE Helper", cost: 15 },
    { id: "mat", label: "Second Mat", cost: 20 },
    { id: "runner", label: "Herb Runner", cost: 30 },
    { id: "herbs", label: "Better Herbs", cost: 35 },
    { id: "train", label: "TRAIN Helpers", cost: 45 },
    { id: "fire", label: "Big Fire", cost: 60 }
  ],
  choice: { travellersWalkIn: 4.0, hold: 3.0 },
  water: { places: 4, treat: 3.5, pay: 8, arrivalEvery: 1.0,
    mudPerPatient: 4, mudLimit: 50, mudSpeed: 0.8, clearTime: 2.0,
    answer: { id: "drain", label: "Stone Drain", cost: 120, places: 5, mud: 0 } },
  herb: { places: 2, treat: 3.5, pay: 16, arrivalEvery: 1.9,
    shopperAfter: 12, shopperEvery: 2.5, shopperBlocks: 1.6, shopperPay: 4, handOutTime: 1.0,
    answer: { id: "stall", label: "Market Stall", cost: 120 } },
  era: { label: "NEW ERA", cost: 300, transform: 6.0, payFactor: 2, crowd: 8,
    upperFloor: 250, endCardAfter: 25 }
};
const UP_Z=66; /* height of the upper floor in scene pixels */
const FIRE={x:5,y:9}, RACK0={x:8.2,y:10.5};
const EXIT_X=12.6, ENTRY_X=-2.4;
const WATER_POS=[[3.0,3.5],[4.75,4.35],[6.6,3.5],[7.9,4.2],[5.3,2.9]];
const WTOWN_POS=[[4.0,3.6],[5.9,3.6],[8.55,4.15],[1.5,4.15],[4.95,4.35]];
const WUP_POS=[[3.3,1.0],[6.8,1.0]], HERB_POS=[[2.7,4.5],[7.3,4.5]], HUP_POS=[[5.0,1.0]];
const STALL={x:8.3,y:7.0}, DUCKPOND={x:8.5,y:6.9};
let PID=1;
class Sim{
 constructor(emit){this.emit=emit||(()=>{});this.snapshot=null;this.reset()}
 person(role,x,y,o={}){const lk=o.look||{};o=Object.assign({},o);delete o.look;const p=Object.assign({id:PID++,role,x,y,z:0,px:x,py:y,path:[],speed:2.3,face:1,mood:'ok',pose:'idle',phase:0,alpha:1,born:this.t,look:makeLook(o.seed||(this.seed+=1),lk)},o);this.people.push(p);return p}
 reset(){this.t=0;this.seed=20;this.coins=0;this.shown=0;this.owned=[];this.path=null;this.phase='camp';this.people=[];this.queue=[];this.places=[];this.drops=[];this.served=0;this.arr=SCENE.start.firstArrival;this.armed=false;this.paid=0;this.mud=0;this.trouble=false;this.troubleSeen=false;this.shopT=0;this.stallT=0;this.stallLine=[];this.choiceT=0;this.holdSide=null;this.hold=0;this.eraT=0;this.townT=0;this.ended=false;this.pathT=0;this.answerT=0;this.focus=null;this.focusPos=null;this.fireHold=false;this.eraPaid=0;this.flight=0;this.clearP=0;this.rack=Object.assign({},RACK0);this.upperT=0;this.earn=[];
  this.rnd=rng(77);
  this.healer=this.person('healer',4.62,7.05,{look:{age:'adult',h:1.04,w:1,skin:SKINS[3],style:'bun',hair:HAIRC[0],beard:false,long:true,clothIdx:4,trimIdx:0,pattern:0},scarf:'#FF8F70',speed:4.6,post:'m1',born:-9});
  this.addPlace({id:'m1',kind:'mat',x:3,y:7,herbs:SCENE.start.herbsMat1,born:-9});
  for(let i=0;i<SCENE.start.queue;i++){const s=this.slot(i);const p=this.newPatient();p.x=p.px=s[0];p.y=p.py=s[1];p.born=-9;p.state='queue';this.queue.push(p)}
  this.lookSeed=0}
 has(id){return this.owned.includes(id)}
 addPlace(o){const p=Object.assign({cur:null,incoming:null,st:'free',prog:0,settle:0,z:0,born:this.t},o);this.places.push(p);return p}
 slot(i){if(this.path)return[1+(i%2?.36:-.34),8.5+i*.59];return[1+[0,.22,-.12,.16,-.2,.1,-.1,.15][i%8],8.5+i*.93]}
 stallSlot(i){return[7.4+i*.85,8.05+(i%2)*.18]}
 cap(){return this.path?SCENE.queueCapAfterChoice:SCENE.queueCap}
 interval(){if(this.path){const b=SCENE[this.path].arrivalEvery;return this.has('upper')?b*(this.path==='water'?5/7:2/3):b}const a=SCENE.arrivalEvery;return this.has('train')?a.train:this.has('mat')?a.mat:this.has('helper')?a.helper:a.start}
 treatTime(){return this.path?SCENE[this.path].treat:this.has('train')?SCENE.trainedTreat:SCENE.helperTreat}
 payFor(){let v=this.path?SCENE[this.path].pay:this.has('herbs')?SCENE.payBetter:SCENE.pay;return v*(this.phase==='town'?SCENE.era.payFactor:1)}
 fac(){return this.phase==='town'?SCENE.era.payFactor:1}
 eraName(){return this.phase==='town'?this.path:'camp'}
 newPatient(o={}){return this.person('patient',ENTRY_X,15.1+this.rnd()*.4,Object.assign({need:Math.floor(this.rnd()*4),mood:'sad',era:this.eraName(),speed:1.9+this.rnd()*.5,sits:this.rnd()<.25},o))}
 next(){ /* the one next step */
  if(this.phase==='camp')return SCENE.upgrades.find(u=>!this.has(u.id));
  if(this.phase==='path'){const a=SCENE[this.path].answer;if(!this.has(a.id))return this.troubleSeen?a:null;return{id:'era',label:SCENE.era.label,cost:SCENE.era.cost}}
  if(this.phase==='town'&&!this.has('upper'))return{id:'upper',label:'Upper Floor',cost:SCENE.era.upperFloor};return null}
 buy(){const u=this.next();if(!u||u.id==='era')return false;if(this.coins+this.paid>=u.cost||!this.armed){this.armed=true;this.emit('arm',u);return true}this.armed=false;return true}
 fetch(){ /* four bundles fly to the emptiest mat */
  if(this.path||this.flight>0)return false;const m=this.places.filter(p=>p.kind==='mat').sort((a,b)=>a.herbs-b.herbs)[0];if(!m||m.herbs>=SCENE.matHerbMax){this.emit('full');return false}
  this.flight=.6;this.flightTo=m;this.emit('herbs',{from:this.rack,to:m,n:SCENE.carry});return true}
 staff(){return this.people.filter(p=>p.role==='helper'||p.role==='healer'||p.role==='runner')}
 crew(id){return this.people.filter(p=>p.role==='helper'&&p.post===id&&!p.held&&dist(p.x,p.y,...this.postPos(p))<1.6)}
 postPos(p){if(p.free)return p.free;const pl=this.places.find(q=>q.id===p.post);const mates=this.people.filter(q=>q.post===p.post&&q.role===p.role);const n=Math.max(0,mates.indexOf(p));
  if(p.post==='rack')return[this.rack.x-1.25-(n*.7),this.rack.y+.2];if(p.post==='queue')return[2.05,9.4+n];if(p.post==='fire')return[FIRE.x+1.35,FIRE.y+.55];
  if(p.post==='pool')return p.role==='healer'?(this.phase==='town'?[3.3,6.05]:[4.1,6.05]):p.idx===1?[2.3,5.75]:[8.0,5.75];
  if(p.post==='pot')return[5.75,3.75];
  if(p.post==='roam')return[p.x,p.y];
  if(!pl)return[p.x,p.y];
  if(p.role==='healer')return[pl.x+1.62,pl.y+.05];return[pl.x+(n?.55:-.1)*(n?1:1),pl.y-.42]}
 walkTo(p,pts){p.path=pts.map(a=>a.slice())}
 leave(p,happy=true){p.mood=happy?'joy':'ok';p.state='leave';p.speed=3.5;p.pose='cheer';p.wait=.55;const y=p.y;
  const ey=this.path?6.35:clamp(y-1.25,5.2,14);const pts=[];if(p.z>0){pts.push([9.6,1.0,UP_Z],[10.1,2.2,0],[10.3,5.8,0])}else pts.push([Math.min(p.x+.9,10),ey]);pts.push([EXIT_X,ey+.15]);p.exit=pts;p.path=[]}
 dropCoins(x,y,val){const n=val>=16?4:val>=8?3:2;this.drops.push({x:x+(this.rnd()-.5)*.8,y:y+.75,val,n,t:0,id:PID++})}
 collect(d){if(d.gone)return;d.gone=true;this.coins+=d.val;this.earn.push([this.t,d.val]);this.emit('coin',d)}
 rate(){const w=12;this.earn=this.earn.filter(e=>this.t-e[0]<w);return this.earn.reduce((s,e)=>s+e[1],0)/Math.min(w,Math.max(4,this.t))}
 apply(id){this.owned.push(id);const S=this;
  if(id==='helper'){S.person('helper',-1.5,8,{idx:1,post:'m1',speed:3.4,look:{age:'adult',style:'braid',skin:SKINS[1],hair:HAIRC[3],long:false,beard:false,clothIdx:3,trimIdx:4,pattern:1,h:.98,w:.95}})}
  if(id==='mat'){S.addPlace({id:'m2',kind:'mat',x:7,y:7,herbs:SCENE.start.herbsMat2});S.person('helper',11.5,7,{idx:2,post:'m2',speed:3.4,look:{age:'adult',style:'afro',skin:SKINS[4],hair:HAIRC[0],long:true,beard:false,clothIdx:2,trimIdx:4,pattern:2,h:1.02,w:1.02}})}
  if(id==='runner'){S.person('runner',12,11,{idx:3,post:'roam',speed:3.8,basket:true,look:{age:'adult',style:'short',skin:SKINS[2],hair:HAIRC[0],long:false,beard:true,clothIdx:0,trimIdx:4,pattern:3,h:1.03,w:.95}})}
  if(id==='runner')S.people.forEach(p=>{if(p.role==='helper'&&p.post==='rack')p.post='m'+p.idx}); /* the rack needs nobody now: back to the mats */
  if(id==='train'){S.people.forEach(p=>{if(p.role==='helper')p.sash='#8CCDB8'})}
  if(id==='fire'){S.openChoice()}
  if(id==='drain'){S.mud=0;S.trouble=false;S.addPlace(Object.assign({id:'w5',kind:'pool'},this.wp(4)))}
  if(id==='stall'){S.trouble=false;S.queue=S.queue.filter(p=>{if(p.role!=='shopper')return true;S.stallLine.push(p);return false});S.stallLine.slice(4).forEach(p=>S.leave(p));S.stallLine=S.stallLine.slice(0,4)}
  if(id==='drain'||id==='stall')S.answerT=S.t;
  if(id==='upper'){S.upperT=S.t;const L=S.path==='water'?WUP_POS:HUP_POS;L.forEach((a,i)=>S.addPlace({id:'u'+i,kind:S.path==='water'?'pool':'bed',x:a[0],y:a[1],z:UP_Z}))}
  S.emit('own',{id})}
 wp(i){const a=(this.phase==='town'?WTOWN_POS:WATER_POS)[i];return{x:a[0],y:a[1]}}
 openChoice(){this.phase='choice';this.choiceT=0;this.snapshot={coins:this.coins};
  this.person('traveller',-1.6,1.6,{side:'water',item:'jug',speed:1.7,era:'camp',look:{age:'adult',style:'long',skin:SKINS[4],hair:HAIRC[0],scarfHat:'#5b93a8',col:'#7fb2c4',trim:'#f2e8d2',long:true,pattern:0,beard:false,h:1.04,w:1},goal:[2,2.6]});
  this.person('traveller',11.6,1.6,{side:'herb',item:'seed',speed:1.7,era:'camp',look:{age:'old',style:'short',skin:SKINS[1],hair:HAIRC[5],beard:true,scarfHat:'#6f8f3e',col:'#a5b566',trim:'#7a4f2c',long:true,pattern:1,h:1.0,w:1.1,cane:false},goal:[8,2.6]});
  this.emit('choice')}
 commit(side){this.path=side;this.phase='path';this.pathT=0;this.hold=0;this.holdSide=null;this.arr=1;this.shopT=0;this.trouble=false;this.troubleSeen=false;this.mud=0;
  for(const p of this.people){if(p.role==='traveller'){if(p.side===side){p.speed=2.4;p.goal=null;p.state='stay';p.mood='joy'}else{p.state='away';p.pose='wave';p.wait=1.6;p.path=[]}}}
  /* people on mats finish happily */
  for(const m of this.places){if(m.cur){this.served++;this.dropCoins(m.x,m.y,this.has('herbs')?8:5);this.leave(m.cur)}if(m.incoming){m.incoming.state='queue';this.queue.unshift(m.incoming)}}
  this.places=[];const W=side==='water';
  if(W)for(let i=0;i<4;i++)this.addPlace(Object.assign({id:'w'+(i+1),kind:'pool'},this.wp(i)));
  else HERB_POS.forEach((a,i)=>this.addPlace({id:'h'+(i+1),kind:'bed',x:a[0],y:a[1]}));
  for(const p of this.people){p.free=null;if(p.role==='helper')p.post=W?'pool':'h'+p.idx;if(p.role==='healer')p.post=W?'pool':'pot'}
  this.emit('commit',{side})}
 startEra(){this.phase='transform';this.eraT=0;this.emit('era')}
 finishEra(){this.phase='town';this.townT=0;this.arr=.5;if(this.path==='water')this.places.forEach((p,i)=>Object.assign(p,this.wp(i)));
  for(let i=0;i<SCENE.era.crowd;i++){const p=this.newPatient({mood:'ok',cheer:true});p.y=10+i*.7;p.x=ENTRY_X-(i%3)*.8;if(this.queue.length<this.cap()){p.state='queue';this.queue.push(p)}else{p.state='stroll';this.walkTo(p,[[3.5+i*.5,12+(i%3)*.6],[EXIT_X,12.4]]);}}
  this.emit('town')}
 handOut(p){if(p.role!=='shopper'||p.state==='leave'||p.handing||p.onBed)return false;p.handing=SCENE.herb.handOutTime;this.emit('jar',{to:p});return true}
 clearPool(done){this.mud=0;this.trouble=false;this.clearP=0;this.emit('clear')}
 tryOther(){const s=this.snapshot,side=this.path;const c=s?s.coins:0;this.skipTo('choice');this.coins=c;this.shown=c;this.snapshot={coins:c};this.emit('other',{side})}
 skipTo(where){this.reset();this.owned=[];for(const u of SCENE.upgrades)this.apply(u.id);this.settleNow();this.people.forEach(p=>{if(p.role==='traveller'){p.x=p.goal[0];p.y=p.goal[1]}});this.choiceT=9;this.coins=0;
  if(where==='choice')return;const side=where.startsWith('herb')?'herb':'water';this.commit(side);this.settleNow();if(where===side)return;
  this.troubleSeen=true;this.apply(SCENE[side].answer.id);this.phase='town';this.finishEra();this.settleNow()}
 settleNow(){for(const p of this.staff()){const a=this.postPos(p);p.x=a[0];p.y=a[1];if(p.role==='runner'){p.x=8;p.y=9.4}}}
 skipAhead(){
  if(this.phase==='camp'){while(this.phase==='camp'){this.apply(this.next().id)}this.armed=false;this.paid=0;this.choiceT=2.6;return}
  if(this.phase==='choice'){this.emit('nudge');return}
  if(this.phase==='path'){const a=SCENE[this.path].answer;if(!this.troubleSeen){this.startTrouble();this.coins=Math.max(this.coins,a.cost);return}if(!this.has(a.id)){this.paid=0;this.armed=false;this.apply(a.id);this.coins=Math.max(this.coins,300);return}this.startEra();return}
  if(this.phase==='transform'){this.eraT=99;return}
  if(!this.has('upper')){this.armed=false;this.paid=0;this.apply('upper');return}
  this.ended=true;this.emit('end')}
 startTrouble(){this.trouble=true;if(this.path==='water'){this.mud=Math.max(this.mud,50)}else{if(!this.queue.some(p=>p.role==='shopper')){this.addShopper();this.addShopper()}}const first=!this.troubleSeen;this.troubleSeen=true;this.emit('trouble',{first})}
 addShopper(){const p=this.newPatient({role:'shopper',mood:'ok',shopper:true,sits:false});p.state='queue';this.queue.push(p);return p}
 /* ---------- one fixed step ---------- */
 step(dt){this.t+=dt;const S=this;
  if(S.flight>0){S.flight-=dt;if(S.flight<=0){S.flightTo.herbs=Math.min(SCENE.matHerbMax,S.flightTo.herbs+SCENE.carry);S.emit('herbsIn',S.flightTo)}}
  if(S.has('runner')&&!S.path)S.places.forEach(p=>p.herbs=SCENE.matHerbMax);
  else if(!S.path&&S.people.some(p=>p.role!=='runner'&&p.post==='rack'&&!p.held)){S.rackT=(S.rackT||0)+dt;if(S.rackT>2.2&&S.places.some(p=>p.herbs<3)){S.rackT=0;S.fetch()}}
  /* arrivals */
  S.arr-=dt;if(S.arr<=0){if(S.queue.length<S.cap()&&S.phase!=='transform'){const p=S.newPatient();p.state='queue';S.queue.push(p);S.arr=S.interval()}else S.arr=.25}
  /* buying: press once, coins pour in, part payment is kept */
  const u=S.next();if(S.armed&&u&&u.id!=='era'){const a=Math.min(S.coins,u.cost-S.paid,u.cost*dt/.6);S.coins-=a;S.paid+=a;if(a>0)S.emit('pour',u);if(S.paid>=u.cost-1e-6){S.coins=Math.round(S.coins);S.paid=0;S.armed=false;S.apply(u.id)}}
  if(u&&u.id==='era'&&S.fireHold){const a=Math.min(S.coins,u.cost-S.eraPaid,u.cost*dt/1.4);S.coins-=a;S.eraPaid+=a;if(a>0)S.emit('pour',u);if(S.eraPaid>=u.cost-1e-6){S.coins=Math.round(S.coins);S.eraPaid=0;S.fireHold=false;S.startEra()}}
  if(!u)S.armed=false;
  /* phase clocks */
  if(S.phase==='choice'){S.choiceT+=dt;if(S.holdSide&&S.choiceT>1){S.hold+=dt;if(S.hold>=SCENE.choice.hold)S.commit(S.holdSide)}else S.hold=Math.max(0,S.hold-dt*6)}
  if(S.phase==='path'){S.pathT+=dt;
   if(S.path==='water'&&!S.trouble&&!S.has('drain')&&S.mud>=SCENE.water.mudLimit)S.startTrouble();
   if(S.path==='herb'&&!S.has('stall')&&S.pathT>SCENE.herb.shopperAfter){S.shopT-=dt;if(S.shopT<=0){S.shopT=SCENE.herb.shopperEvery;if(S.queue.length<S.cap()){S.addShopper();if(!S.trouble)S.startTrouble()}}}}
  if(S.has('stall')&&S.phase!=='transform'){S.stallT+=dt;if(S.stallT>=SCENE.herb.shopperEvery){S.stallT=0;const p=S.stallLine[0];if(p&&!p.moving){S.stallLine.shift();S.dropCoins(p.x,p.y-.2,SCENE.herb.shopperPay*S.fac());p.item='jar';S.leave(p);S.emit('jar',{to:p,stall:true})}}
   if(S.stallLine.length<4&&S.rnd()<dt*.9){const p=S.newPatient({role:'shopper',mood:'ok',sits:false});p.x=EXIT_X;p.y=9.2;p.state='stall';S.stallLine.push(p)}}
  if(S.phase==='transform'){S.eraT+=dt;if(S.eraT>=SCENE.era.transform)S.finishEra()}
  if(S.phase==='town'){S.townT+=dt;if(!S.ended&&S.townT>=SCENE.era.endCardAfter){S.ended=true;S.emit('end')}}
  /* healer posted at the queue hands out jars; healer posted at the pool slowly sends ducks away */
  if(S.trouble&&S.healer.posted){S.postT=(S.postT||0)+dt;if(S.path==='herb'&&S.healer.post==='queue'&&S.postT>3){S.postT=0;const s=S.queue.find(p=>p.role==='shopper'&&!p.handing);if(s)S.handOut(s)}if(S.path==='water'&&S.healer.post==='pool'&&S.postT>6){S.postT=0;S.clearPool()}}else S.postT=0;
  /* send the next person */
  for(const m of S.places){if(m.incoming)continue;const T=S.treatTime();if(m.cur&&!(m.st==='treat'&&(1-m.prog)*T<.7&&m.cur.role!=='x'))continue;
   const i=S.queue.findIndex(p=>!p.handing&&(p.x>-.6));if(i<0||i>2)continue;const p=S.queue[i];if(m.kind==='mat'&&m.herbs<=0&&S.path===null&&m.cur)continue;
   S.queue.splice(i,1);m.incoming=p;p.state='go';p.place=m;p.speed=3.4;const pts=[];if(m.z){pts.push([1.4,6.3],[-.2,5.6],[0,2.0],[.4,1.0,UP_Z])}else if(S.path)pts.push([1.7,6.5]);pts.push([m.x,m.y+(m.kind==='pool'?0:.42),m.z||0]);S.walkTo(p,pts)}
  /* places */
  for(const m of S.places){
   if(m.incoming&&!m.incoming.path.length&&!m.incoming.held&&dist(m.incoming.x,m.incoming.y,m.x,m.y)>=.8)S.walkTo(m.incoming,[[m.x,m.y+(m.kind==='pool'?0:.42),m.z||0]]); /* the place was moved */
   if(m.incoming&&!m.cur&&!m.incoming.path.length&&dist(m.incoming.x,m.incoming.y,m.x,m.y)<.8){const p=m.cur=m.incoming;m.incoming=null;m.st='settle';m.settle=SCENE.settle;m.prog=0;p.state='in';p.x=m.x;p.y=m.y;p.z=m.z||0;p.pose=m.kind==='pool'?'bathe':'lie';if(m.kind==='pool')S.emit('splash',{x:m.x,y:m.y,z:m.z});if(p.role==='shopper'){m.st='block';m.settle=SCENE.herb.shopperBlocks;p.pose='idle';p.y=m.y+.4;p.onBed=true}}
   const p=m.cur;if(!p){m.st='free';continue}
   if(m.st==='block'){m.settle-=dt;if(m.settle<=0){p.onBed=false;S.dropCoins(m.x,m.y,SCENE.herb.shopperPay*S.fac());p.item='jar';m.cur=null;S.leave(p)}continue}
   if(m.st==='settle'){m.settle-=dt;if(m.settle<=0){if(m.kind==='mat'){if(m.herbs<1){m.settle=.05;m.need=true;continue}m.herbs--;}m.need=false;m.st='treat'}continue}
   const f=S.focus===m.id||(S.healer.post===m.id&&S.healer.posted&&!S.healer.held);
   const alone=!S.path&&S.healer.posted&&S.healer.post===m.id&&!S.healer.held&&!S.crew(m.id).length&&dist(S.healer.x,S.healer.y,...S.postPos(S.healer))<1.6; /* a healer sent to an empty mat works there alone */
   const n=S.path?1:alone?1:S.crew(m.id).length;let r=0;if(n){r=1/S.treatTime()*(S.focus===m.id||(f&&!alone)||n>1?SCENE.assist:1)}else if(S.focus===m.id)r=1/SCENE.playerTreat;
   if(S.path==='water'&&S.trouble)r*=SCENE.water.mudSpeed;if(S.phase==='transform')r=Math.max(r,1/S.treatTime());m.active=r>0;m.boost=f&&n>0;m.prog+=r*dt;
   if(m.prog>=1){m.cur=null;S.served++;S.dropCoins(m.x,m.y,S.payFor());if(m.z)S.drops[S.drops.length-1].z=m.z;S.leave(p);S.emit('healed',{p,m});if(S.path==='water'&&S.phase==='path'&&!S.has('drain'))S.mud=Math.min(60,S.mud+SCENE.water.mudPerPatient)}}
  /* coins on the ground */
  for(const d of S.drops){d.t+=dt;if(d.t>=SCENE.coinAutoCollect)S.collect(d)}S.drops=S.drops.filter(d=>!d.gone);
  /* people */
  S.queue.forEach((p,i)=>{const a=S.slot(i);if(dist(p.x,p.y,a[0],a[1])>.12&&!p.path.length||p.slotI!==i){p.slotI=i;const pts=[];if(p.x<0||p.y>a[1]+2.5)pts.push([clamp(p.x,.3,1.2),Math.max(a[1]+.8,Math.min(p.y,14.6))]);pts.push(a);S.walkTo(p,pts)}
   if(p.handing){p.handing-=dt;if(p.handing<=0){S.queue.splice(S.queue.indexOf(p),1);p.item='jar';S.dropCoins(p.x+.6,p.y-.6,SCENE.herb.shopperPay*S.fac());S.leave(p);if(!S.queue.some(q=>q.role==='shopper'))S.trouble=false}}});
  S.stallLine.forEach((p,i)=>{const a=S.stallSlot(i);if(dist(p.x,p.y,a[0],a[1])>.12&&!p.path.length||p.slotI!==i){p.slotI=i;S.walkTo(p,[a])}});
  for(const p of S.people){p.px=p.x;p.py=p.y;p.pz=p.z;if(p.held)continue;
   if(p.wait>0){p.wait-=dt;p.moving=false;if(p.wait<=0&&p.state==='leave'){p.pose='idle';S.walkTo(p,p.exit)}if(p.wait<=0&&p.state==='away'){p.pose='idle';S.walkTo(p,p.side==='herb'?[[12.5,1.0]]:[[-2.6,1.0]])}continue}
   if(p.role==='helper'||p.role==='healer'){let a=S.postPos(p);if(p.role==='healer'&&!p.posted&&S.focusPos&&!S.path&&S.phase==='camp'){const m=S.places.find(q=>q.id===S.focus);if(m)a=[m.x+1.62,m.y+.05]}
     if(dist(p.x,p.y,a[0],a[1])>.12){if(!p.path.length||p.tx!==a[0]||p.ty!==a[1]){p.tx=a[0];p.ty=a[1];S.walkTo(p,[a])}}else p.path=[]}
   if(p.role==='runner'&&!p.path.length)S.runnerNext(p,dt);
   if(p.role==='traveller'){if(p.goal&&!p.path.length&&dist(p.x,p.y,...p.goal)>.1)S.walkTo(p,[p.goal]);if(p.state==='stay'&&!p.path.length){p.nx=(p.nx||0)-dt;if(p.nx<=0){p.nx=4+S.rnd()*4;const h=S.path==='herb';S.walkTo(p,[h?[4.2+S.rnd()*1.2,5.3+S.rnd()*.4]:[4.8+S.rnd()*2.2,6.1+S.rnd()*.4]])}}}
   S.move(p,dt)}
  S.people=S.people.filter(p=>!(p.dead||(!p.path.length&&(p.wait||0)<=0&&(p.state==='leave'||p.state==='stroll'||(p.state==='away')))));
 }
 runnerNext(p,dt){p.nap=(p.nap||0)-dt;if(p.nap>0){p.pose=p.leg%2?'work':'idle';return}p.leg=(p.leg||0)+1;p.nap=.9;p.pose='idle';const c=this.path;
  const src=c==='water'?[9.7,6.6]:c==='herb'?[5,2.9]:[this.rack.x-.9,this.rack.y-.3];
  if(p.leg%2){p.item=null;this.walkTo(p,[src])}else{p.item=c==='water'?'towel':c==='herb'?'jar':'herbs';p.item2=1;const list=this.places.filter(m=>!m.z);const m=list[(p.leg/2)%list.length|0];if(!m)return;this.walkTo(p,[c==='water'?[clamp(m.x,2,8.4),5.95]:[m.x+(m.x<5?1.3:-1.3),m.y+(c?-.2:.55)]])}}
 move(p,dt){if(!p.path.length){p.moving=false;return}const g=p.path[0];let dx=g[0]-p.x,dy=g[1]-p.y,d=Math.hypot(dx,dy);const s=p.speed*dt;
  if(g[2]!==undefined&&g[2]!==p.z){const tot=Math.max(d,.001);p.z+=(g[2]-p.z)*Math.min(1,s/tot)}
  if(d<=s){p.x=g[0];p.y=g[1];if(g[2]!==undefined)p.z=g[2];p.path.shift();if(!p.path.length){p.moving=false;p.back=false}return}
  let vx=dx/d,vy=dy/d;
  /* walk around the fire, rack, stone and mats */
  const ob=this.obstacles();for(const o of ob){if(o.id&&(p.place&&p.place.id===o.id||p.post===o.id))continue;const ox=p.x-o.x,oy=p.y-o.y,od=Math.hypot(ox,oy*1.3);if(od<o.r&&dist(g[0],g[1],o.x,o.y)>o.r){const tx=-oy,ty=ox,sg=(tx*vx+ty*vy)>=0?1:-1,tl=Math.hypot(tx,ty)||1,w=clamp((o.r-od)/o.r*3+.35);vx=lerp(vx,tx/tl*sg,w)+ox/(od||1)*.35;vy=lerp(vy,ty/tl*sg,w)+oy/(od||1)*.35;const l=Math.hypot(vx,vy)||1;vx/=l;vy/=l}}
  p.x+=vx*s;p.y+=vy*s;p.moving=true;p.phase+=s*5.4/Math.max(.75,p.look.h);if(Math.abs(vx)>.25)p.face=vx<0?-1:1;p.back=vy<-.8&&Math.abs(vx)<.6}
 obstacles(){if(this._ob&&this._ot===this.places.length+(this.path||''))return this._ob;this._ot=this.places.length+(this.path||'');const a=[{x:FIRE.x,y:FIRE.y,r:1.35},{x:8.6,y:13,r:.9},{x:this.rack.x,y:this.rack.y,r:1.0}];if(!this.path)this.places.forEach(m=>a.push({x:m.x,y:m.y,r:1.05,id:m.id}));return this._ob=a}
}
