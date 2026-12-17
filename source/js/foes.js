/* Deepdelve: Hounds, bats, shieldbearers and blocking. */
/* =========================== more foes: hounds, bats, shieldbearers =========================== */
Object.assign(ET,{
 hound:{w:16,h:10,hp:24,dmg:9,range:220,gold:3,xp:7,blood:'#5a0e16'},
 bat:{w:10,h:8,hp:12,dmg:6,range:190,gold:1,xp:4,blood:'#4a1018',fly:1},
 shield:{w:11,h:26,hp:55,dmg:14,range:180,gold:6,xp:14,blood:'#5a0e16',res:.6}
});
RIG.shield={th:5.6,sh:5.6,tor:8,hr:3,hsc:.9,ua:4.4,la:4.2,lw:2.4,aw:2,legF:'#3a3632',legB:'#24221f',armF:'#5a5650',armB:'#34312d',boot:'#1a1614',
 torso(g,J){inT(g,J,()=>{g.beginPath();g.moveTo(-3.6,1);g.lineTo(-4,-7.4);g.quadraticCurveTo(0,-9,4,-7.4);g.lineTo(3.6,1);g.closePath();shape(g,lg(g,-4,0,4,0,'#3a3834','#6a6660','#3a3834'),1.1);
   g.beginPath();g.moveTo(-3,-6);g.lineTo(3,-6);g.lineTo(2.6,3.4);g.lineTo(-2.6,3.4);g.closePath();shape(g,lg(g,0,-6,0,3,'#4a1a1e','#2a0c10'),.9);
   if(!TINT){g.strokeStyle='rgba(0,0,0,.5)';g.lineWidth=.4;g.beginPath();g.moveTo(-2,-2);g.lineTo(1,1);g.stroke()}
   g.fillStyle=C('#2a2018');g.fillRect(-3.6,-1.4,7.2,1)})},
 head(g,J){inH(g,J,()=>{g.beginPath();g.moveTo(-3.2,2.6);g.lineTo(-3.4,-2.4);g.quadraticCurveTo(0,-5,3.6,-2.4);g.lineTo(3.8,2.6);g.closePath();shape(g,lg(g,0,-5,0,3,'#7a766e','#2e2c28'),1);
   g.fillStyle=C('#050404');g.fillRect(.4,-.6,3.4,.8);g.fillRect(1.8,-.6,.6,2.6);
   if(!TINT){g.fillStyle='rgba(255,80,40,.9)';g.fillRect(2.6,-.5,.6,.5)}
   g.fillStyle=C('#5a5650');g.fillRect(-3.4,-2.8,7.2,.6)})},
 handB(g,J,P){inW(g,J.hB,P.mace??.6,()=>{g.fillStyle=C('#3e2a18');g.fillRect(-.6,-1.6,1.2,8);el(g,0,7.6,1.8,1.8);shape(g,C('#4a4640'),.8);g.fillStyle=C('#2a2622');for(const a of[0,1.57,3.14,4.71]){g.beginPath();g.arc(Math.cos(a)*2.2,7.6+Math.sin(a)*2.2,.6,0,6.283);g.fill()}})},
 wpn(g,J,P){g.save();g.translate(J.hF[0]+1,J.hF[1]);g.rotate(P.shr||0);
   g.beginPath();g.moveTo(-1.6,-10);g.lineTo(3.4,-10);g.lineTo(3.4,4);g.quadraticCurveTo(.9,8.6,-1.6,4);g.closePath();shape(g,lg(g,-2,0,4,0,'#4a2e1a','#6a4a2e','#3a2414'),1.3);
   if(!TINT){g.strokeStyle='#5a1216';g.lineWidth=1;g.beginPath();g.moveTo(.9,-8);g.lineTo(.9,4);g.moveTo(-1,-4);g.lineTo(2.8,-4);g.stroke();g.fillStyle='#8a8478';for(const[a,b]of[[-1,-9],[2.8,-9],[-1,3],[2.8,3]]){g.beginPath();g.arc(a,b,.45,0,6.283);g.fill()}
     g.strokeStyle='rgba(0,0,0,.55)';g.lineWidth=.35;g.beginPath();g.moveTo(-1,-6);g.lineTo(1.4,-2.6);g.moveTo(2.6,1);g.lineTo(1,2.6);g.stroke()}
   g.restore()}};
BPOSE.shield=(P,s,t)=>{P.au1=.8;P.al1=1.9;P.shr=0;P.mace=.6;
  if(s==='bashW'){const q=eOut(clamp(t/20,0,1));P.lean=-.12*q;P.au2=-2.5*q;P.al2=-2.9*q;P.mace=3*q+.6*(1-q);P.au1=.6}
  else if(s==='bash'){P.lean=.45;P.au1=1.5;P.al1=1.2;P.au2=1.2;P.al2=1;P.mace=1.6;P.lt1=.7;P.ls1=.3;P.lt2=-.6;P.ls2=-.2}
  else if(s==='rest'){P.au1=.25;P.al1=.35;P.shr=.9;P.lean=.25*(1-clamp(t/50,0,1));P.head=.3}};
function drawHound(g,e,al){
  const s=e.st,mv=Math.min(1,Math.abs(e.vx)/2),ph=(tk+al+e.ph)*.5,air=!e.onGround;
  g.scale(e.face,1);const crouch=s==='pounceW'?eOut(clamp((e.t+al)/10,0,1)):0;g.translate(0,crouch*1.5);
  g.lineCap='round';g.beginPath();g.moveTo(-7,-7);g.quadraticCurveTo(-11,-9+Math.sin(tk*.3)*1.5,-13,-6+(air?-3:0));g.strokeStyle=OUT;g.lineWidth=2.2;g.stroke();g.strokeStyle=C('#3a3230');g.lineWidth=1.3;g.stroke();
  const leg=(hx,phs,far)=>{const sw=air?(phs?-.9:.9):Math.sin(ph+phs)*mv,lift=air?2:Math.max(0,Math.cos(ph+phs))*mv*2.4,fx=hx+sw*3.4,fy=-lift;limb(g,[[hx,-6],[(hx+fx)/2+.8,-3-lift*.4],[fx,fy]],far?1.3:1.6,far?'#1e1a1a':'#2e2826')};
  leg(-5,Math.PI,1);leg(5,0,1);
  g.beginPath();g.moveTo(-8,-6);g.quadraticCurveTo(-7,-11,0,-10.4);g.quadraticCurveTo(6,-11.4,8,-8.6);g.lineTo(7,-4.8);g.quadraticCurveTo(0,-4.4,-6,-4.6);g.closePath();shape(g,lg(g,0,-11,0,-4,'#4a403c','#1e1a1a'),1.2);
  if(!TINT){g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=.4;for(let i=0;i<4;i++){g.beginPath();g.moveTo(-1+i*1.6,-9.4);g.quadraticCurveTo(-.4+i*1.6,-7,-1+i*1.6,-5.2);g.stroke()}
    g.fillStyle='#1a1414';for(let i=0;i<6;i++){const x=-6+i*2.4;g.beginPath();g.moveTo(x-1,-10.2);g.lineTo(x-.4,-12.4-(i%2));g.lineTo(x+.8,-10.4);g.fill()}
    g.fillStyle='rgba(110,40,40,.6)';el(g,-3,-8,1.6,1);g.fill()}
  leg(-6,0,0);leg(6,Math.PI,0);
  g.save();g.translate(8,-9.4);g.rotate(s==='pounce'?-.25:crouch*.25);const jaw=s==='pounce'||s==='pounceW'?.45:.08;
  g.beginPath();g.moveTo(-2.4,-2.6);g.quadraticCurveTo(2,-3.6,6.6,-1);g.lineTo(6.8,.4);g.lineTo(-1.6,1.6);g.closePath();shape(g,lg(g,0,-3,0,2,'#4a403c','#24201e'),1);
  g.save();g.translate(0,1);g.rotate(jaw);g.beginPath();g.moveTo(-1,0);g.lineTo(6,-.2);g.lineTo(5,1.4);g.lineTo(-1,1.2);g.closePath();shape(g,C('#2a2422'),.8);g.restore();
  g.fillStyle=C('#d8cfb8');g.beginPath();g.moveTo(5.4,.2);g.lineTo(5.8,2);g.lineTo(6.2,.2);g.fill();
  g.beginPath();g.moveTo(-1.6,-2.2);g.lineTo(-.8,-5.6);g.lineTo(.8,-2.6);g.closePath();shape(g,C('#2e2826'),.8);
  el(g,6.9,-.5,.7,.6);g.fillStyle=C('#0a0606');g.fill();
  if(!TINT){g.globalCompositeOperation='lighter';g.fillStyle='rgba(255,70,40,1)';g.beginPath();g.arc(2.6,-1.6,.6,0,6.283);g.fill();const gr=g.createRadialGradient(2.6,-1.6,0,2.6,-1.6,3);gr.addColorStop(0,'rgba(255,60,30,.45)');gr.addColorStop(1,'rgba(255,60,30,0)');g.fillStyle=gr;g.fillRect(-1,-5,7,7);g.globalCompositeOperation='source-over'}
  g.restore();
}
function drawBat(g,e,al){
  const fl=Math.sin((tk+al+e.ph)*.7),dv=e.st==='dive';g.scale(e.face,1);g.translate(0,-4);
  const wa=dv?.9:fl*.9;
  for(const s of[-1,1]){g.save();g.scale(s,1);g.rotate(-wa*.6);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(4,-5,9,-3);g.lineTo(8,0);g.lineTo(6.4,-.6);g.lineTo(5,1.2);g.lineTo(3.4,.4);g.lineTo(1.6,1.6);g.closePath();shape(g,lg(g,0,-5,0,2,'#3a2a2e','#160e12'),.9);g.restore()}
  el(g,0,0,2.4,2.8);shape(g,lg(g,0,-3,0,3,'#3a2e30','#1a1214'),.9);
  g.beginPath();g.moveTo(-1.4,-2);g.lineTo(-1,-4.4);g.lineTo(0,-2.4);g.lineTo(1,-4.4);g.lineTo(1.4,-2);g.fillStyle=C('#2a2024');g.fill();
  if(!TINT){g.fillStyle='rgba(255,50,40,1)';g.fillRect(.3,-1.2,.7,.6);g.fillRect(-1,-1.2,.7,.6);g.fillStyle='#d8cfb8';g.fillRect(-.6,1.4,.3,.8);g.fillRect(.4,1.4,.3,.8)}
}
Object.assign(AI,{
 hound(e,dx,dy,adx){
  if(!e.aggro)return patrol(e,1.2);
  if(e.st==='walk'){walk(e,Math.sign(dx)||e.face,2.1);touch(e,Math.round(e.dmg*.7),40);
    if(adx<80&&adx>20&&Math.abs(dy)<30&&e.cd===0&&e.onGround){e.st='pounceW';e.t=0;e.vx=0;sfx('growl',e.x)}}
  else if(e.st==='pounceW'){e.vx=appr(e.vx,0,.4);e.face=Math.sign(dx)||e.face;if(e.t>=FEEL.windMin){e.st='pounce';e.t=0;e.hit=false;e.vy=-3.6;e.vx=e.face*4.2}}
  else if(e.st==='pounce'){strike(e,e,e.dmg);if(e.t>3&&e.onGround){e.st='rest';e.t=0}}
  else{e.vx=appr(e.vx,0,.25);if(e.t>=26){e.st='walk';e.t=0;e.cd=ri(60,90)}}},
 bat(e,dx,dy,adx){
  const cx=e.x+e.w/2,cy=e.y+e.h/2,tx=pl.x+5,ty=pl.y+8,dist=Math.hypot(tx-cx,ty-cy)||1;
  if(!e.aggro){e.vy=Math.sin((tk+e.ph)/12)*.4;e.vx=Math.sin((tk+e.ph)/40)*.3;return}
  e.face=Math.sign(tx-cx)||e.face;if(tk%50===e.id%50)sfx('screechS',e.x);
  if(e.st==='walk'){const gx=tx+Math.sin((tk+e.ph)/17)*40,gy=ty-30+Math.sin((tk+e.ph)/9)*14;e.vx=clamp(e.vx+Math.sign(gx-cx)*.12,-1.8,1.8);e.vy=clamp(e.vy+Math.sign(gy-cy)*.12,-1.6,1.6);
    touch(e,Math.round(e.dmg*.6),50);
    if(e.cd===0&&dist<120){e.st='diveW';e.t=0}}
  else if(e.st==='diveW'){e.vx*=.8;e.vy=e.vy*.8-.06;if(e.t>=FEEL.windMin){e.st='dive';e.t=0;e.hit=false;e.vx=(tx-cx)/dist*4;e.vy=(ty-cy)/dist*4}}
  else if(e.st==='dive'){strike(e,e,e.dmg);if(e.t>=18){e.st='walk';e.t=0;e.cd=ri(70,110)}}
  else{e.st='walk';e.t=0}},
 shield(e,dx,dy,adx){
  if(!e.aggro)return patrol(e,.6);
  if(e.st==='walk'){e.face=Math.sign(dx)||e.face;if(adx>30)walk(e,e.face,.6);else e.vx=appr(e.vx,0,.2);if(adx<46&&Math.abs(dy)<24&&e.cd===0){e.st='bashW';e.t=0;e.vx=0}}
  else if(e.st==='bashW'){e.vx=appr(e.vx,0,.3);if(e.t>=24){e.st='bash';e.t=0;e.hit=false;e.vx=e.face*3;sfx('swingBig',e.x)}}
  else if(e.st==='bash'){if(blocked(e,e.face))e.vx=0;strike(e,front(e,20,22,2),e.dmg);if(e.t>=10){e.st='rest';e.t=0;e.vx=0}}
  else{e.vx=appr(e.vx,0,.2);if(e.t>=50){e.st='walk';e.t=0;e.cd=60}}}
});
/* blocks: shieldbearers turn aside blows from the front; bosses raise a guard when you only shoot them */
const GAP={gaoler:'hookW',vermin:'chargeW',abbot:'blinkW',boss:'chargeW'};
function blockFx(e,txt){const cx=e.x+e.w/2,cy=e.y+e.h/2;sfx('clang',cx);burst(cx+(pl.x<cx?-6:6),cy,'#fff6c8',8,{sp:2.2,glow:1,life:12,g:0,streak:1});num(cx,e.y-4,txt,'#b8c0cc',.9);rings.push({x:cx,y:cy,r:10,t:6,c:'220,228,240'})}
function tryBlock(e,d,dir,o){
  if(e.sleep)return -1;
  if(e.dead||o.dot)return d;
  if(BLOCK[e.k]){const r=BLOCK[e.k](e,d,dir,o);if(r!==undefined)return r}
  if(e.k==='shield'&&e.st!=='rest'&&e.st!=='bash'&&dir&&e.face===-dir){
    e.aggro=true;
    if(o.big){e.st='rest';e.t=0;e.vx=dir*2;blockFx(e,'Guard broken');return Math.round(d*.5)}
    e.vx=dir*.8;blockFx(e,'Blocked');return -1}
  if(ET[e.k].isBoss&&o.ranged){
    if(e.guard>0){blockFx(e,'Guarded');return -1}
    e.rng=(e.rng||0)+(pl&&fam(pl)==='ranger'?FEEL.guardRanger:1);e.rngT=150;
    if(e.rng>=DIF.guard&&!e.sleep){e.guard=110;e.rng=0;e.gap=1;blockFx(e,'GUARD');rings.push({x:e.x+e.w/2,y:e.y+e.h/2,r:e.h,t:0,c:'220,228,240'})}
    return Math.round(d*(pl&&fam(pl)==='ranger'?FEEL.bossRangedRanger:FEEL.bossRanged))}
  return d;
}
