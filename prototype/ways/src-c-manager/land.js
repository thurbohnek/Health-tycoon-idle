/* Sky, hills, ground and the cut face of the earth. Painted by code once per screen size, then reused. */
const BURROW=1.35, X=x=>15+36*x, Y=y=>190+28.5*y, HOR=186, EDGE=Y(16.35);
const PAL={dusk:{sky:['#5b6c9c','#8a86ac','#dc9d96','#fbb27a','#ffe0a6'],hill:['#c99a98','#a67c84','#7d6659','#66603f']},
 morn:{sky:['#5fb0cf','#92cfdc','#cfe8df','#fdeec9','#ffe2ac'],hill:['#b9cfd0','#93b8ae','#83a37c','#7f9455']}};
let VL=-120,VR=510,VT=-160,VB=1010; /* visible scene range at the widest camera */
function layer(fn,res){const cv=mk((VR-VL)*res,(VB-VT)*res),c=cv.getContext('2d');c.scale(res,res);c.translate(-VL,-VT);fn(c);return cv}
function putLayer(c,cv,a=1){if(!cv||a<=0)return;const g=c.globalAlpha;c.globalAlpha=g*a;c.drawImage(cv,VL,VT,VR-VL,VB-VT);c.globalAlpha=g}
function paintSky(c,mode){const p=PAL[mode].sky;c.fillStyle=lg(c,0,VT+60,0,HOR,[0,p[0]],[.35,p[1]],[.66,p[2]],[.86,p[3]],[1,p[4]]);c.fillRect(VL,VT,VR-VL,HOR-VT+40);
 const r=rng(mode==='dusk'?5:9);
 if(mode==='dusk')for(let i=0;i<70;i++){const y=VT+r()*r()*230;fillEll(c,lerp(VL,VR,r()),y,.5+r()*.8,.5+r()*.8,`rgba(255,244,220,${.25+r()*.5})`)}
 /* cloud streaks lit from below */
 for(let i=0;i<26;i++){const x=lerp(VL,VR,r()),y=lerp(-70,HOR-26,Math.pow(r(),.8)),w=40+r()*130,h=2+r()*7,t=clamp((y+70)/230);
  const col=mode==='dusk'?mix('#8d7fa0','#ffc58c',t):mix('#ffffff','#fff6e0',t);
  const g=rg(c,0,0,0,1,[0,rgba(col,.5)],[.6,rgba(col,.22)],[1,rgba(col,0)]);c.save();c.translate(x,y);c.scale(w,h);c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
  c.save();c.translate(x+4,y+h*.5);c.scale(w*.7,h*.45);c.fillStyle=rg(c,0,0,0,1,rgba(mode==='dusk'?'#ffd9a6':'#ffffff',.5),rgba('#ffd9a6',0));c.fillRect(-1,-1,2,2);c.restore()}
}
function ridge(c,base,amp,seed,cols,step=6){const r=rng(seed),a=[r()*9,r()*9,r()*9];c.beginPath();c.moveTo(VL,HOR+40);const f=x=>base-amp*(.5+.5*Math.sin(x*.011+a[0]))-amp*.35*Math.sin(x*.027+a[1])-amp*.08*Math.sin(x*.09+a[2]);for(let x=VL;x<=VR+step;x+=step)c.lineTo(x,f(x));c.lineTo(VR,HOR+40);c.closePath();c.fillStyle=lg(c,0,base-amp*1.3,0,HOR+20,...cols);c.fill();return f}
function tinyTree(c,x,y,s,col,lit){c.fillStyle=dark(col,.35);c.fillRect(x-.6*s,y-7*s,1.2*s,7*s);fillEll(c,x-2.2*s,y-8.5*s,4.4*s,2.6*s,col);fillEll(c,x+2.2*s,y-10*s,5*s,2.8*s,col);fillEll(c,x+2.6*s,y-11*s,3.6*s,1.3*s,rgba(lit,.45))}
function paintHills(c,mode){const h=PAL[mode].hill,hz=PAL[mode].sky[4];
 ridge(c,HOR-34,34,3,[mix(h[0],hz,.35),mix(h[0],hz,.75)]);ridge(c,HOR-18,30,8,[mix(h[1],hz,.12),mix(h[1],hz,.6)]);
 const f=ridge(c,HOR-6,20,14,[h[2],mix(h[2],hz,.25)]);const r=rng(4);
 for(let i=0;i<34;i++){const x=lerp(VL,VR,r());tinyTree(c,x,f(x)+2+r()*5,.55+r()*.55,mix(h[3],h[2],r()*.6),hz)}
 const g=ridge(c,HOR+7,7,21,[mix(h[3],hz,.16),h[3]]);for(let i=0;i<16;i++){const x=lerp(VL,VR,r());tinyTree(c,x,g(x)+3,.9+r()*.8,dark(h[3],.12),hz)}
}
function tuft(c,x,y,s,cols,r,lean=0){const n=6+r()*5|0;for(let i=0;i<n;i++){const a=(i/(n-1)-.5)*1.7+lean,l=(7+r()*8)*s;c.strokeStyle=cols[r()*cols.length|0];c.lineWidth=(1.1+r()*.9)*s;c.lineCap='round';c.beginPath();c.moveTo(x+(i-n/2)*1.1*s,y);c.quadraticCurveTo(x+Math.sin(a)*l*.4,y-l*.7,x+Math.sin(a)*l,y-Math.cos(a)*l);c.stroke()}}
function stone(c,x,y,rx,ry,col,r){c.save();c.translate(x,y);shadowBlob(c,2,ry*.7,rx*1.35,ry*.8,.35);const v=[];const n=8;for(let i=0;i<n;i++){const a=i/n*TAU,k=.86+(r?r():.5)*.2;v.push([Math.cos(a)*rx*k,Math.sin(a)*ry*k])}
 c.beginPath();for(let i=0;i<n;i++){const p=v[i],q=v[(i+1)%n],m=[(p[0]+q[0])/2,(p[1]+q[1])/2];i?c.quadraticCurveTo(p[0],p[1],m[0],m[1]):c.moveTo(m[0],m[1])}const p=v[0],q=v[1];c.quadraticCurveTo(p[0],p[1],(p[0]+q[0])/2,(p[1]+q[1])/2);
 c.fillStyle=lg(c,-rx*.4,-ry,rx*.4,ry,light(col,.38),[.45,col],dark(col,.42));c.fill();c.save();c.clip();fillEll(c,-rx*.25,-ry*.75,rx*.75,ry*.42,'rgba(255,236,200,.28)');c.restore();c.restore()}
function pathPts(which){return which==='in'?[[-4,15.35],[-1,15.3],[.6,14.8],[1,13],[1.05,10.5],[1,8.4]]:which==='mats'?[[1,8.4],[2.2,7.5],[4.5,6.9],[7,7.2]]:[[1.2,7.2],[3,6.1],[6,6.05],[9.5,6.3],[14,6.5]]}
function trail(c,pts,w,col,a){c.save();c.lineCap='round';c.lineJoin='round';for(let k=0;k<5;k++){c.strokeStyle=rgba(col,a*.28);c.lineWidth=w*(1-k*.16);c.beginPath();pts.forEach((p,i)=>{const x=X(p[0]),y=Y(p[1]);if(!i)c.moveTo(x,y);else{const q=pts[i-1];c.quadraticCurveTo(X(q[0]),Y(q[1]),(X(q[0])+x)/2,(Y(q[1])+y)/2);if(i===pts.length-1)c.lineTo(x,y)}});c.stroke()}c.restore()}
function grain(c,x,y,w,h,a,seed=3){const t=spr('grain'+seed,0,0,128,128,g=>{const d=g.createImageData?null:null;const id=g.getImageData(0,0,128,128),r=rng(seed);for(let i=0;i<id.data.length;i+=4){const v=r()<.5?30:255;id.data[i]=id.data[i+1]=id.data[i+2]=v;id.data[i+3]=r()*46}g.putImageData(id,0,0)},1).cv;c.save();c.globalAlpha=a;c.fillStyle=c.createPattern(t,'repeat');c.fillRect(x,y,w,h);c.restore()}
function lightMap(big){const n=.25,cv=layer(c=>{c.save();c.translate(X(5),Y(9));c.scale(1,.86);c.fillStyle=rg(c,0,0,20,big?500:410,[0,'#ffffff'],[.36,'#fff0de'],[.7,'#e6c0b2'],[1,'#ad93ae']);c.fillRect(-2000,-620,4000,1600);c.restore();c.globalCompositeOperation='destination-in';c.fillStyle=lg(c,0,HOR-70,0,HOR+50,'rgba(0,0,0,.12)','rgba(0,0,0,1)');c.fillRect(VL,VT,VR-VL,VB-VT)},n);return cv}
const inCamp=(x,y)=>Math.hypot((x-5)/4.2,(y-9)/3.2)<1;
function paintGround(c,kind){const r=rng(31),town=kind!=='camp';
 const top={camp:['#e3aa77','#cf9563','#b97a4e'],water:['#eedfbd','#dcc398','#c9a878'],herb:['#dba57a','#c4835a','#a8663f']}[kind];
 c.save();c.beginPath();c.moveTo(VL,HOR+4);for(let x=VL;x<=VR;x+=10)c.lineTo(x,HOR+4+Math.sin(x*.02)*2);c.lineTo(VR,EDGE+30);c.lineTo(VL,EDGE+30);c.clip();
 c.fillStyle=lg(c,0,HOR,0,EDGE,...top);c.fillRect(VL,HOR-10,VR-VL,EDGE-HOR+60);
 /* broad soft patches */
 for(let i=0;i<40;i++){const x=lerp(VL,VR,r()),y=lerp(HOR+20,EDGE,r()),w=40+r()*90;c.save();c.translate(x,y);c.scale(w,w*.28);const q=r()<.5;c.fillStyle=rg(c,0,0,0,1,rgba(q?'#ffd9a0':'#8a5440',.16),rgba(q?'#ffd9a0':'#8a5440',0));c.fillRect(-1,-1,2,2);c.restore()}
 if(!town){
  /* wind ripples in the sand */
  for(let i=0;i<120;i++){const y=lerp(HOR+16,EDGE+8,Math.pow(i/120,.9)),k=clamp((y-HOR)/470),x0=lerp(VL,VR,r()),len=60+r()*150;if(inCamp((x0+len/2-15)/36,(y-190)/28.5))continue;for(const[o,col,a]of[[0,'#8d5038',.2],[1.8+k,'#ffe0ae',.24]]){c.strokeStyle=rgba(col,a*(.5+k*.6));c.lineWidth=.8+k*1.3;c.beginPath();for(let x=0;x<=len;x+=8){const yy=y+o+Math.sin((x0+x)*.035+i*.7)*2.4*(.5+k)+Math.sin((x0+x)*.1+i)*.8;x?c.lineTo(x0+x,yy):c.moveTo(x0+x,yy)}c.stroke()}}
  /* trodden clearing round the fire */
  c.save();c.translate(X(5),Y(8.9));c.scale(165,100);c.fillStyle=rg(c,0,0,0,1,[0,'rgba(120,72,48,.42)'],[.55,'rgba(150,92,60,.26)'],[1,'rgba(150,92,60,0)']);c.fillRect(-1,-1,2,2);c.restore();
  for(const[k,w]of[['in',46],['mats',30],['out',28]])trail(c,pathPts(k),w,'#8d5a3c',.3);for(const[k,w]of[['in',34],['mats',20],['out',18]])trail(c,pathPts(k),w,'#f0bd8a',.5);{const q=rng(6);for(let i=0;i<46;i++){const y=8.6+i*.145,x=1+(i%2?.16:-.16)+Math.sin(y)*.05;fillEll(c,X(x),Y(y),2.2,3.2,'rgba(120,70,50,.28)')}}
  /* dry stream bed, upper left */
  const bed=(w,col,o=0)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(Math.min(X(-5),VL-60),Y(-.05)+o);c.quadraticCurveTo(X(-5),Y(.2)+o,X(-3.6),Y(.6)+o);c.bezierCurveTo(X(-.5),Y(.8)+o,X(.4),Y(2.6)+o,X(2.6),Y(3.0)+o);c.bezierCurveTo(X(4.3),Y(3.3)+o,X(3.6),Y(4.4)+o,X(5.0),Y(4.7)+o);c.stroke()};
  bed(40,'rgba(255,224,176,.35)',-2);bed(34,'#9a6a4c');bed(26,'#80553f',1);bed(12,'rgba(86,56,52,.55)',3);
  for(let i=0;i<34;i++){const t=r(),x=lerp(-1.4,4.4,t),y=.95+2.5*smooth(t*1.05)+r()*.75;stone(c,X(x),Y(y),2+r()*4.5,1.4+r()*2.6,mix('#a49488','#7c6a66',r()),r)}
  c.strokeStyle='rgba(60,36,36,.35)';c.lineWidth=1;for(let i=0;i<14;i++){const x=X(.6+r()*3),y=Y(2.2+r()*1.2);c.beginPath();c.moveTo(x,y);c.lineTo(x+4+r()*5,y+2-r()*4);c.lineTo(x+9+r()*5,y+r()*3);c.stroke()}
  /* bare turned earth, upper right */
  for(let i=0;i<5;i++){const y=1.9+i*.52;c.strokeStyle='#7d4e38';c.lineWidth=11;c.lineCap='round';c.beginPath();c.moveTo(X(6.5-i*.12),Y(y));c.quadraticCurveTo(X(8),Y(y+.18),X(9.8),Y(y-.05));c.stroke();c.strokeStyle='rgba(222,160,112,.55)';c.lineWidth=2.6;c.beginPath();c.moveTo(X(6.5-i*.12),Y(y)-4.4);c.quadraticCurveTo(X(8),Y(y+.18)-4.4,X(9.8),Y(y-.05)-4.4);c.stroke();for(let k=0;k<9;k++)fillEll(c,X(6.6+r()*3.1),Y(y)+r()*4,1.5+r()*1.6,1+r(),k%2?'#5f3a2c':'#a87350')}
 }else{
  /* paving laid in rings round the first fire, like rings in a tree */
  const W=kind==='water';for(let ri=1;ri<Math.max(24,(VR-195)/25+5);ri++){const R=26+ri*25,n=Math.max(9,Math.round(R/6.2));for(let k=0;k<n;k++){const a0=(k+(ri%2)*.5)/n*TAU,a1=a0+TAU/n*.93;const mx=X(5)+Math.cos((a0+a1)/2)*R,my=Y(9)+Math.sin((a0+a1)/2)*R*.72;if(mx<VL-20||mx>VR+20||my<HOR-6||my>EDGE+20)continue;
    let col=W?mix('#ead7b1','#d3b687',r()):mix('#cf8f66','#ad6644',r());if(ri%5===0)col=W?mix('#5f9fb0','#86bcc4',r()):mix('#7c8f4c','#97a65c',r());
    c.beginPath();const P=(a,q)=>[X(5)+Math.cos(a)*q,Y(9)+Math.sin(a)*q*.72];const p1=P(a0,R-11.2),p2=P(a1,R-11.2);c.ellipse(X(5),Y(9),R-11.2,(R-11.2)*.72,0,a0,a1);c.ellipse(X(5),Y(9),R+11.2,(R+11.2)*.72,0,a1,a0,true);c.closePath();c.fillStyle=col;c.fill();c.strokeStyle=rgba('#fff3d8',.28);c.lineWidth=1;c.beginPath();c.moveTo(...p1);c.lineTo(...p2);c.stroke()}}
  c.fillStyle=lg(c,0,HOR,0,EDGE,'rgba(255,240,205,.42)','rgba(255,235,200,.06)','rgba(120,70,60,.2)');c.fillRect(VL,HOR-10,VR-VL,EDGE-HOR+60);
  trail(c,pathPts('in'),40,W?'#fff0cf':'#efbd8d',.34);
 }
 /* pebbles and tufts */
 for(let i=0;i<(town?40:150);i++){const x=lerp(VL,VR,r()),y=lerp(HOR+16,EDGE,r()),k=.5+clamp((y-HOR)/470)*.7;if(r()<.6||town)fillEll(c,x,y,(.8+r()*1.8)*k,(.6+r()*1.1)*k,rgba(r()<.5?'#6f4636':'#f3cf9f',.5));else stone(c,x,y,(2+r()*3.4)*k,(1.4+r()*2)*k,mix('#a5907f','#836a60',r()),r)}
 const gc=town?(kind==='water'?['#8fae62','#a9bf73','#6d9150']:['#6f8f3e','#93ad50','#4f7a2e']):['#8a8348','#b19a55','#6f7040','#c9ab62'];
 for(let i=0;i<(town?46:78);i++){let x=lerp(VL,VR,r()),y=lerp(HOR+10,EDGE-6,r());const gx=(x-15)/36,gy=(y-190)/28.5;if(inCamp(gx,gy)||(gx>.2&&gx<1.9&&gy>7.5)||(town&&gx>-1&&gx<11&&gy<6.8))continue;if(!town&&gx>6&&gx<10&&gy<4.6)continue;tuft(c,x,y,.55+clamp((y-HOR)/470)*.75,gc,r)}
 grain(c,VL,HOR-10,VR-VL,EDGE-HOR+60,town?.28:.42);
 c.restore();
}
function paintCut(c,kind){ /* the earth cut open, like a doll's house for the ground */
 const r=rng(12);const top=x=>EDGE+Math.sin(x*.021)*3+Math.sin(x*.07)*1.6;
 const band=(d0,cols,amp,s)=>{c.beginPath();c.moveTo(VL,VB);for(let x=VL;x<=VR+8;x+=8)c.lineTo(x,top(x)+d0+Math.sin(x*.017+s)*amp+Math.sin(x*.05+s*2)*amp*.3);c.lineTo(VR,VB);c.closePath();c.fillStyle=lg(c,0,EDGE+d0,0,EDGE+d0+90,...cols);c.fill()};
 band(0,['#6e4431','#4b2c28'],0,0);band(17,['#a2653f','#7c4a34'],4,1);
 for(let i=0;i<90;i++){const x=lerp(VL,VR,r()),y=top(x)+22+r()*34;stone(c,x,y,1.5+r()*5,1.2+r()*3,mix('#b58d68','#7d5a4c',r()),r)}
 band(60,['#5f4650','#4a3a4a'],5,2.4);
 for(let i=0;i<70;i++){const x=lerp(VL,VR,r()),y=top(x)+70+r()*30;stone(c,x,y,4+r()*9,3+r()*5,mix('#7f6d78','#58485a',r()),r)}
 /* old things in the ground */
 const pot=jarSpr('#b06a48','#8c5238');c.save();c.translate(X(8.7),EDGE+42);c.rotate(.7);c.scale(1.25,1.25);put(c,pot);c.restore();
 c.save();c.translate(X(6.35),EDGE+45);c.strokeStyle='#e0c39a';c.lineWidth=2.6;c.lineCap='round';c.beginPath();for(let a=0;a<14;a+=.3){const q=1+a*.72;c.lineTo(Math.cos(a)*q,Math.sin(a)*q*.9)}c.stroke();c.restore();
 /* burrow */
 const bx=X(BURROW),by=EDGE+36;c.strokeStyle='#3a2222';c.lineWidth=13;c.lineCap='round';c.beginPath();c.moveTo(bx-20,by);c.quadraticCurveTo(bx-38,by-8,bx-44,EDGE+2);c.stroke();fillEll(c,bx,by,31,16,'#3a2222');fillEll(c,bx,by+3,28,12.5,'#53312a');for(let i=0;i<16;i++)leaf(c,bx-22+r()*42,by+12-r()*2,9,-.4-r()*2.3,mix('#c79f58','#8e6b38',r()));
 /* roots */
 for(let i=0;i<46;i++){const x=lerp(VL,VR,r());if(Math.abs(x-bx)<40)continue;c.strokeStyle=rgba('#d3a47a',.35+r()*.3);c.lineWidth=.8+r()*1.4;c.beginPath();let xx=x,yy=top(x)+3;c.moveTo(xx,yy);for(let k=0;k<4;k++){const nx=xx+(r()-.5)*14,ny=yy+5+r()*8;c.quadraticCurveTo(xx,ny,nx,ny);xx=nx;yy=ny}c.stroke()}
 c.fillStyle=lg(c,0,EDGE,0,EDGE+10,'rgba(30,14,20,.55)','rgba(30,14,20,0)');c.fillRect(VL,EDGE-2,VR-VL,14);
 grain(c,VL,EDGE+6,VR-VL,VB-EDGE,.35);
 c.fillStyle=lg(c,0,EDGE+70,0,EDGE+240,'rgba(24,18,34,0)','rgba(24,18,34,.75)');c.fillRect(VL,EDGE+60,VR-VL,VB-EDGE);
 /* lip of turf hanging over the cut */
 const g=kind==='camp'?['#8a8348','#b19a55','#6f7040']:kind==='water'?['#8fae62','#6d9150','#b6c97e']:['#6f8f3e','#4f7a2e','#93ad50'];
 for(let x=VL;x<VR;x+=3.4){const y=top(x);c.strokeStyle=g[r()*3|0];c.lineWidth=1.4+r()*1.2;c.lineCap='round';c.beginPath();c.moveTo(x,y-2);const l=5+r()*9;if(r()<.62)c.quadraticCurveTo(x+2,y+l*.3,x+(r()-.5)*7,y+l);else c.quadraticCurveTo(x,y-l*.7,x+(r()-.5)*7,y-l);c.stroke()}
}
/* moving light in water, made by code */
let CAUS=null;function caustic(){if(CAUS)return CAUS;const n=160,cv=mk(n,n),c=cv.getContext('2d'),id=c.createImageData(n,n),r=rng(8),pts=[];for(let i=0;i<26;i++)pts.push([r()*n,r()*n]);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){let a=1e9,b=1e9;for(const p of pts){let dx=Math.abs(p[0]-x),dy=Math.abs(p[1]-y);dx=Math.min(dx,n-dx);dy=Math.min(dy,n-dy);const d=Math.sqrt(dx*dx+dy*dy);if(d<a){b=a;a=d}else if(d<b)b=d}const v=Math.pow(clamp(1-(b-a)/7),2.2);const i=(y*n+x)*4;id.data[i]=225;id.data[i+1]=252;id.data[i+2]=255;id.data[i+3]=v*235}c.putImageData(id,0,0);return CAUS=cv}
let cPat=null;
function waterFill(c,box,t,mud,deep='#1f6f8b',lite='#59b7c6',tint=null){const[x,y,w,h]=box;c.fillStyle=lg(c,0,y,0,y+h,mix(lite,'#ffe3b5',.28),[.3,lite],[1,deep]);c.fillRect(x,y,w,h);
 if(!cPat)cPat=c.createPattern(caustic(),'repeat');c.save();const m=new DOMMatrix();c.globalAlpha=.30*(1-mud*.7);cPat.setTransform(m.translate(t*7,t*3).scale(.62,.36));c.fillStyle=cPat;c.fillRect(x,y,w,h);cPat.setTransform(new DOMMatrix().translate(-t*5+40,t*2.2+9).scale(.44,.24));c.globalAlpha=.24*(1-mud*.7);c.fillStyle=cPat;c.fillRect(x,y,w,h);c.restore();
 if(mud>0){c.fillStyle=rgba('#8a6b45',.86*mud);c.fillRect(x,y,w,h);c.save();c.globalAlpha=.16*mud;cPat.setTransform(new DOMMatrix().translate(t*4,t).scale(.9,.4));c.fillStyle=cPat;c.fillRect(x,y,w,h);c.restore()}
 c.fillStyle=lg(c,0,y,0,y+h*.35,'rgba(255,238,205,.45)','rgba(255,238,205,0)');c.fillRect(x,y,w,h*.35)}
