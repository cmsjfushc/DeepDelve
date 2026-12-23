/* Deepdelve: Eight more foes, two per floor, each asking for a different answer.
   Gatehouse: crossbowman (break its line), goblin shaman (kill it first)
   Cellars: plague bloat (kill it at range), burrower (keep moving, punish it when it surfaces)
   Ossuary: revenant (smash the bones before they rise), banshee (only solid while it screams)
   Ember Vault: cinder imp (mind the burning ground), furnace golem (bait the slam, strike the open core) */
Object.assign(ET,{
 xbow:{w:10,h:26,hp:34,dmg:16,range:260,gold:5,xp:10,blood:'#5a0e16',spd:.8},
 shaman:{w:9,h:19,hp:28,dmg:9,range:230,gold:6,xp:12,blood:'#4f7d22'},
 bloat:{w:14,h:14,hp:30,dmg:6,range:170,gold:3,xp:8,blood:'#8a9a2a'},
 burrower:{w:14,h:12,hp:42,dmg:15,range:200,gold:6,xp:13,blood:'#4a2e1a'},
 revenant:{w:10,h:27,hp:38,dmg:13,range:210,gold:6,xp:14,blood:'#cfc6ae'},
 banshee:{w:12,h:22,hp:34,dmg:14,range:220,gold:7,xp:15,blood:'#9ab8c0',fly:1},
 imp:{w:10,h:10,hp:22,dmg:10,range:240,gold:4,xp:10,blood:'#ff7a2a',fly:1},
 golem:{w:20,h:34,hp:130,dmg:20,range:190,gold:14,xp:28,blood:'#ff7a2a',res:.9}
});
let fx2=[];const DRAW={},BLOCK={},ONKILL={};
Object.assign(SFX,{
 xload(){tn('square',300,260,.05,.06);nz(.12,'bandpass',1200,800,4,.15,.05)},
 click(){tn('square',1800,1700,.03,.06);nz(.03,'highpass',4000,3000,1,.15)},
 xshot(){nz(.08,'highpass',3000,1800,1,.3);tn('triangle',320,120,.12,.25);nz(.15,'lowpass',900,200,1,.2)},
 healW(){[523,659,784].forEach((f,i)=>tn('sine',f,f*1.01,.5,.04,i*.08));nz(.6,'bandpass',2400,3200,6,.05)},
 hex(){tn('sawtooth',200,90,.35,.06);nz(.4,'bandpass',600,1500,3,.15)},
 gurgle(){for(let i=0;i<5;i++)tn('sine',120+Math.random()*80,60,.08,.12,i*.08);nz(.6,'lowpass',500,200,2,.15)},
 pop(){nz(.4,'lowpass',1500,100,1,.6);tn('sine',140,40,.3,.35);nz(.7,'bandpass',900,300,1,.2,.1)},
 dig(){nz(.5,'lowpass',400,80,1,.35);tn('sine',60,40,.4,.15)},
 erupt(){nz(.4,'lowpass',1600,80,.8,.6);tn('sine',90,35,.35,.4);nz(.2,'bandpass',2000,800,2,.2,.05)},
 collapse(){for(let i=0;i<6;i++)nz(.06,'bandpass',2600-i*200,1200,3,.25,i*.05);tn('square',300,90,.1,.06)},
 rise(){tn('sawtooth',80,140,.8,.05);for(let i=0;i<4;i++)nz(.05,'bandpass',2200,1400,4,.15,.3+i*.1)},
 inhale(){nz(.65,'bandpass',600,2200,2,.12)},
 wail(){tn('sawtooth',880,620,.7,.06);tn('sine',1320,900,.7,.06);nz(.7,'bandpass',2400,1200,3,.22)},
 cackle(){for(let i=0;i<4;i++)tn('square',900-i*60,700,.05,.03,i*.07)},
 fireball(){nz(.35,'bandpass',400,1600,1.2,.25);tn('sawtooth',120,60,.25,.05)},
 sizzle(){nz(.25,'highpass',3000,4500,1,.08)},
 stomp(){nz(.2,'lowpass',300,60,1,.4);tn('sine',55,35,.2,.3)},
 golemW(){tn('sawtooth',55,45,.7,.1);nz(.7,'lowpass',250,100,1,.3)},
 steam(){nz(1.2,'highpass',2500,5000,1,.16)},
 ventClose(){tn('square',200,120,.1,.08);nz(.15,'lowpass',800,200,1,.3)}
});

/* ---------- rigs for the humanoid ones ---------- */
function crossbow(g,load){
  g.beginPath();g.rect(-1,-3,2,13);shape(g,lg(g,-1,0,1,0,'#3e2a18','#6a4a2e'),.9);
  g.beginPath();g.moveTo(-6,8.4);g.quadraticCurveTo(0,10.8,6,8.4);g.strokeStyle=OUT;g.lineWidth=2.2;g.lineCap='round';g.stroke();g.strokeStyle=C('#5a5650');g.lineWidth=1.2;g.stroke();
  const sy=8.4-4*load;g.strokeStyle=C('#d8cfb8');g.lineWidth=.4;g.beginPath();g.moveTo(-6,8.4);g.lineTo(0,sy);g.lineTo(6,8.4);g.stroke();
  if(load>.5){g.strokeStyle=C('#8a7a5a');g.lineWidth=.7;g.beginPath();g.moveTo(0,sy);g.lineTo(0,12.6);g.stroke();g.fillStyle=C('#b8c0cc');g.beginPath();g.moveTo(-1,12);g.lineTo(0,14.2);g.lineTo(1,12);g.fill()}
  g.fillStyle=C('#2a2622');g.fillRect(-1.3,2,2.6,1.4);
}
RIG.xbow={th:5.8,sh:5.8,tor:8.4,hr:3,hsc:.9,ua:4.4,la:4.2,lw:2.3,aw:1.9,legF:'#3e3428',legB:'#26201a',armF:'#4a3e30',armB:'#2e261e',boot:'#1a1410',
 torso(g,J){inT(g,J,()=>{
   g.fillStyle=C('#2a2018');g.fillRect(-5.4,-7.6,2.4,6);g.strokeStyle=C('#8a7a5a');g.lineWidth=.5;g.beginPath();for(let i=0;i<3;i++){g.moveTo(-4.8+i*.7,-7.6);g.lineTo(-4.6+i*.7,-9.6)}g.stroke();
   g.beginPath();g.moveTo(-3.4,1);g.lineTo(-3.8,-7.2);g.quadraticCurveTo(0,-8.8,3.8,-7.2);g.lineTo(3.4,1);g.closePath();shape(g,lg(g,-4,0,4,0,'#3a3026','#5a4a38','#3a3026'),1.1);
   g.beginPath();g.moveTo(-1.6,-6.6);g.lineTo(1.8,-6.6);g.lineTo(1.4,2.6);g.lineTo(-1.2,2.6);g.closePath();shape(g,lg(g,0,-6,0,3,'#4a1a1e','#2a0c10'),.8);
   g.fillStyle=C('#1e1610');g.fillRect(-3.6,-1.6,7.2,1.1);if(!TINT){g.fillStyle='#8a7a5a';g.fillRect(-.6,-1.6,1.2,1.1)}})},
 head(g,J){inH(g,J,()=>{
   el(g,.6,.4,2.8,2.9);shape(g,lg(g,0,-3,0,3,'#6a5a4a','#3a2e24'),1);
   if(!TINT){g.fillStyle='rgba(0,0,0,.55)';g.fillRect(-.6,-.8,4,1.6);g.fillStyle='#c9b07a';g.fillRect(2.2,-.4,.6,.5);g.fillStyle='rgba(30,20,14,.8)';g.fillRect(.6,1.6,2.8,1.6)}
   g.beginPath();g.ellipse(.6,-1.4,5.2,1.1,0,0,6.283);shape(g,lg(g,-5,0,5,0,'#3a3834','#6a6660','#3a3834'),.9);
   g.beginPath();g.arc(.6,-1.6,3.2,Math.PI,0);g.closePath();shape(g,lg(g,0,-5,0,-1,'#7a766e','#3a3834'),.9);
   if(!TINT){g.fillStyle='rgba(255,255,255,.18)';g.fillRect(-1,-4.2,2,.5)}})},
 wpn(g,J,P){inW(g,J.hF,P.wpn,()=>crossbow(g,P.load??1))}};
BPOSE.xbow=(P,s,t)=>{const e=CUR_E;P.au1=.75;P.al1=1.45;P.wpn=1.35;P.au2=.95;P.al2=1.55;P.load=1;
  if(s==='aimW'){const q=eOut(clamp(t/10,0,1)),a=(e&&e.aimA)||0;P.au1=lerp(.75,1.4,q)-a*q;P.al1=lerp(1.45,1.57,q)-a*q;P.wpn=lerp(1.35,1.57,q)-a*q;P.au2=lerp(.95,1.25,q)-a*q;P.al2=lerp(1.55,1.85,q)-a*q;P.head=-a*.4*q+.05;P.lean=-.05}
  if(s==='rest'){const q=clamp(t/46,0,1);P.load=q<.3?0:eOut((q-.3)/.7);P.wpn=.3;P.au1=.3;P.al1=.2;P.au2=.5+Math.sin(t*.4)*.2;P.al2=.9;P.lean=.15*(1-q);P.head=.25}};

RIG.shaman={...RIG.goblin,armF:'#56643e',
 torso(g,J){inT(g,J,()=>{
   g.beginPath();g.moveTo(-3.6,2.2);g.lineTo(-3.8,-5.2);g.quadraticCurveTo(0,-7,3.8,-5.2);g.lineTo(3.6,2.2);for(let i=0;i<5;i++)g.lineTo(3.6-i*1.8,2.2+(i%2?1.6:0));g.closePath();shape(g,lg(g,-3,0,3,0,'#3a2e22','#5a4632','#3a2e22'),1);
   if(!TINT){g.strokeStyle='rgba(0,0,0,.4)';g.lineWidth=.4;for(let i=0;i<4;i++){g.beginPath();g.moveTo(-2.6+i*1.7,-4.4);g.lineTo(-2.8+i*1.7,1.6);g.stroke()}}
   g.fillStyle=C('#d8cfb8');for(let i=0;i<5;i++){g.beginPath();g.arc(-2.4+i*1.2,-4.4+Math.abs(i-2)*.45,.5,0,6.283);g.fill()}})},
 head(g,J,P){RIG.goblin.head(g,J,P);inH(g,J,()=>{
   g.beginPath();g.moveTo(-.4,-2.8);g.quadraticCurveTo(2.4,-3.6,4.2,-1.4);g.lineTo(3.8,1.2);g.quadraticCurveTo(1.8,2,0,1);g.closePath();shape(g,lg(g,0,-3,0,2,'#e0d6be','#9a9078'),.9);
   g.fillStyle=C('#120e10');el(g,2.4,-.8,.8,.7);g.fill();g.fillRect(3.2,.4,.3,.9);g.fillRect(2.4,.6,.3,.9);
   if(!TINT){g.globalCompositeOperation='lighter';g.fillStyle='rgba(120,240,140,.9)';g.beginPath();g.arc(2.4,-.8,.4,0,6.283);g.fill();g.globalCompositeOperation='source-over'}
   g.strokeStyle=OUT;g.lineWidth=1.4;g.lineCap='round';g.beginPath();g.moveTo(.4,-2.8);g.quadraticCurveTo(-1,-6,-3,-6.6);g.moveTo(-.8,-4.8);g.lineTo(-2.4,-4.6);g.moveTo(1.6,-3);g.quadraticCurveTo(1.6,-6.2,3.4,-7);g.stroke();
   g.strokeStyle=C('#cfc6ae');g.lineWidth=.7;g.stroke()})},
 wpn(g,J,P){inW(g,J.hF,P.wpn,()=>{limb(g,[[0,-5],[0,12]],1.1,'#4a3a26');g.strokeStyle=C('#6a5a3a');g.lineWidth=.5;g.beginPath();g.moveTo(-1,11);g.lineTo(1,10);g.moveTo(-1,9.6);g.lineTo(1,8.6);g.stroke();
   g.beginPath();g.moveTo(0,10.6);g.lineTo(1.8,13.4);g.lineTo(0,16.6);g.lineTo(-1.8,13.4);g.closePath();shape(g,lg(g,0,10,0,17,'#c8ffd0','#4ac070','#1a5a2a'),.8);
   if(!TINT){const c=P.cast||0,r=4+c*4+Math.sin(tk*.3)*.6;g.globalCompositeOperation='lighter';const gr=g.createRadialGradient(0,13.6,0,0,13.6,r);gr.addColorStop(0,`rgba(120,240,140,${.35+c*.3})`);gr.addColorStop(1,'rgba(120,240,140,0)');g.fillStyle=gr;g.fillRect(-r,13.6-r,r*2,r*2);g.globalCompositeOperation='source-over'}})}};
BPOSE.shaman=(P,s,t)=>{P.au1=.45;P.al1=.9;P.wpn=3.05;P.cast=0;
  if(s==='heal'||s==='hexW'){const q=eOut(clamp(t/10,0,1));P.au1=lerp(.45,2.3,q);P.al1=lerp(.9,2.9,q);P.wpn=lerp(3.05,3.35,q);P.au2=lerp(P.au2,1.4,q);P.al2=lerp(P.al2,1.75,q);P.lean=-.12*q;P.bob+=Math.sin(t*.3)*.6;P.cast=q}};

RIG.revenant={...RIG.skeleton,
 torso(g,J,P){RIG.skeleton.torso(g,J,P);inT(g,J,()=>{
   g.beginPath();g.moveTo(-3,-7.4);g.lineTo(3,-7.4);g.lineTo(2.6,-1);g.lineTo(1.8,2.6);g.lineTo(.8,.6);g.lineTo(-.2,3.4);g.lineTo(-1.2,.4);g.lineTo(-2.4,2.2);g.closePath();shape(g,lg(g,0,-7,0,3,'#5a1e1e','#2a0c0e'),.8);
   if(!TINT){g.strokeStyle='rgba(0,0,0,.5)';g.lineWidth=.4;g.beginPath();g.moveTo(-1.6,-5);g.lineTo(.6,-2.4);g.stroke()}
   g.fillStyle=C('#4a3a2a');g.fillRect(-3.2,-1.8,6.4,.9)})},
 head(g,J,P){RIG.skeleton.head(g,J,P);inH(g,J,()=>{
   g.beginPath();g.moveTo(-3.8,.6);g.lineTo(-3.8,-2.4);g.quadraticCurveTo(0,-5.6,4.2,-2.6);g.lineTo(4.4,-1.2);g.lineTo(-1,-1.4);g.lineTo(-1.4,.8);g.closePath();shape(g,lg(g,0,-5,0,1,'#6a5a4a','#3a2a1e'),.9);
   if(!TINT){g.fillStyle='rgba(120,60,30,.55)';g.beginPath();g.arc(1.6,-3.4,.7,0,6.283);g.arc(-2.4,-1.6,.5,0,6.283);g.fill()}
   g.beginPath();g.moveTo(-2.4,-3.6);g.quadraticCurveTo(-4.6,-6.4,-3.6,-8.6);g.quadraticCurveTo(-3.2,-6.4,-1.2,-4.4);g.closePath();shape(g,C('#b8ae94'),.7)})},
 wpn(g,J,P){inW(g,J.hF,P.wpn,()=>sword(g,13,1.8,false,SWT[0]))}};
BPOSE.revenant=(P,s,t)=>{P.wpn=1.2;P.au1=.5;P.al1=1;
  if(s==='wind'){const q=eOut(clamp(t/22,0,1));P.au1=lerp(.5,2.7,q);P.al1=lerp(1,2.5,q);P.wpn=lerp(1.2,3,q);P.lean=-.2*q}
  if(s==='slash'){P.au1=1.4;P.al1=1.1;P.wpn=.9;P.lean=.45;P.lt1=.7;P.ls1=.3;P.lt2=-.7;P.ls2=-.3}
  if(s==='rest'){P.au1=.7;P.al1=.5;P.wpn=.4;P.lean=.2*(1-clamp(t/30,0,1))}};

/* ---------- drawings for the rest ---------- */
function rigDraw(g,e,al){const P=enemyPose(e,al);if(P.dead)g.rotate(-P.dead*1.45*e.face);g.scale(e.face,1);drawRig(g,RIG[e.k],P)}
DRAW.revenant=(g,e,al)=>{
  const t=e.t+al,pile=e.st==='pile'||(e.st==='rise'&&e.t<26);if(!pile)return rigDraw(g,e,al);
  g.scale(e.face,1);const r=e.st==='rise'?eOut(clamp(t/26,0,1)):0,tw=e.st==='pile'&&e.t>150?Math.sin(t*1.7)*(e.t-150)/70:0;
  const bone=(x,y,a,l)=>{g.save();g.translate(x,y);g.rotate(a);limb(g,[[-l/2,0],[l/2,0]],1.2,'#b8ae94');el(g,-l/2,0,.9,.9);shape(g,C('#cfc6ae'),.6);el(g,l/2,0,.9,.9);shape(g,C('#cfc6ae'),.6);g.restore()};
  for(let i=0;i<7;i++){const s=hr(e.id,i,5),x=-7+s*14,lift=r*(4+hr(e.id,i,6)*10);bone(x+tw*.6,-1.2-lift-hr(e.id,i,7)*1.6,(hr(e.id,i,8)-.5)*2.4+r*1.2,4+hr(e.id,i,9)*3)}
  g.beginPath();g.ellipse(0,-1.4-r*4,5,1.6,0,Math.PI,0);g.fillStyle=C('#5a1e1e');g.fill();
  g.save();g.translate(2+tw,-3.2-r*16);g.rotate(.3-r*.3);el(g,0,0,3,2.8);shape(g,lg(g,0,-3,0,3,'#cfc6ae','#8e8670'),1);g.fillStyle=C('#120e10');el(g,1.4,-.2,.8,.9);g.fill();
  if(!TINT){const fl=e.st==='rise'?1:clamp(e.t/200,0,1)*(.5+.5*Math.sin(tk*.4));g.globalCompositeOperation='lighter';g.fillStyle=`rgba(255,90,42,${.25+fl*.7})`;g.beginPath();g.arc(1.4,-.2,.5+fl*.5,0,6.283);g.fill();g.globalCompositeOperation='source-over'}
  g.restore();
};
DRAW.bloat=(g,e,al)=>{
  const sw=e.st==='swell'?eOut(clamp((e.t+al)/42,0,1)):0,jit=sw?Math.sin((tk+al)*2.3)*sw*1.2:0,ph=e.ph+stride(e,al,.4,1.5,1,.3);
  if(e.dead)g.scale(1+e.dt*.04,1-e.dt*.03);g.scale(e.face,1);g.translate(jit,0);
  for(const[lx,p]of[[-5,0],[-2,Math.PI],[2,0],[5,Math.PI]]){const s=Math.sin(ph+p)*1.4;limb(g,[[lx,-4],[lx+s,-1.6],[lx+s*1.5,0]],1.1,'#3a3228')}
  const R=1+sw*.45,by=-8-sw*2;
  el(g,-1,by,7*R,6.2*R);shape(g,lg(g,0,by-6*R,0,by+6*R,'#8a8a4a','#5a5a2a','#2e2e18'),1.2);
  if(!TINT){g.strokeStyle='rgba(110,24,36,.6)';g.lineWidth=.5;for(let i=0;i<4;i++){g.beginPath();g.moveTo(-6*R+i*3*R,by-3*R);g.quadraticCurveTo(-5*R+i*3*R,by,-6*R+i*3.2*R,by+4*R);g.stroke()}
    for(let i=0;i<5;i++){const a=hr(e.id,i,2)*6.28,rr=hr(e.id,i,3)*4*R;el(g,-1+Math.cos(a)*rr,by+Math.sin(a)*rr*.8,.9+sw,.8+sw);g.fillStyle=sw?`rgba(220,230,90,${.6+.4*Math.sin(tk*.9+i)})`:'#b0a848';g.fill()}
    g.fillStyle='rgba(255,255,220,.18)';el(g,-3*R,by-3*R,2.6*R,1.4*R);g.fill()}
  g.save();g.translate(5.6*R,by+2.4);el(g,1.4,0,2.6,2.2);shape(g,lg(g,0,-2,0,2,'#6a6440','#3a3424'),1);
  if(!TINT){g.fillStyle='#ff3b2a';g.fillRect(2,-1,.7,.6);g.fillStyle='#d8cfb8';g.fillRect(2.4,1,.4,.8);g.fillRect(3.2,1,.4,.7)}g.restore();
  if(sw&&!TINT){g.globalCompositeOperation='lighter';const gr=g.createRadialGradient(-1,by,0,-1,by,12*R);gr.addColorStop(0,`rgba(170,210,60,${.35*sw*(.6+.4*Math.sin(tk*.8))})`);gr.addColorStop(1,'rgba(170,210,60,0)');g.fillStyle=gr;g.fillRect(-14*R,by-12*R,28*R,24*R);g.globalCompositeOperation='source-over'}
};
DRAW.burrower=(g,e,al)=>{
  g.scale(e.face,1);const s=e.st,t=e.t+al,er=s==='erupt',dg=s==='dig'?clamp(t/24,0,1):0;
  g.beginPath();g.rect(-40,-60,80,60);g.clip();g.translate(0,dg*14);
  const n=6,bite=s==='walk'&&e.bite>30;
  for(let i=0;i<n;i++){const q=i/(n-1),x=lerp(-8,5,q)+(er?q*-2:0),y=-2-Math.sin(q*Math.PI*.85)*(er?4:5)-(er?q*14:q*3)+Math.sin(tk*.3+i)*.6,r=3.6-Math.abs(q-.6)*1.4;
    el(g,x,y,r,r*.95);shape(g,lg(g,0,y-r,0,y+r,'#9a7a66','#6a4a3a','#3a2418'),1);if(!TINT&&i<n-1){g.strokeStyle='rgba(30,14,8,.6)';g.lineWidth=.6;g.beginPath();g.arc(x,y,r*.8,-.8,.8);g.stroke()}}
  const hx=5+(er?-2:0),hy=-2-Math.sin(Math.PI*.85)*(er?4:5)-(er?14:3);
  g.save();g.translate(hx+1.6,hy);g.rotate(er?-1.2:-.2);const op=er||bite?1:.35+Math.sin(tk*.2)*.15;
  el(g,1.6,0,2.4,3.4*op+.8);g.fillStyle=C('#1a0808');g.fill();
  g.fillStyle=C('#d8cfb8');for(let i=0;i<7;i++){const a=-1.4+i*.47,cx=1.6+Math.cos(a)*1.8,cy=Math.sin(a)*(3.4*op+.8);g.beginPath();g.moveTo(cx,cy);g.lineTo(cx-Math.cos(a)*1.2,cy-Math.sin(a)*1.2*op);g.lineTo(cx+.5,cy+.5);g.fill()}
  g.restore();
};
DRAW.banshee=(g,e,al)=>{
  g.scale(e.face,1);const sc=e.st==='scream',sw=e.st==='screamW'?clamp((e.t+al)/40,0,1):0,t=tk+al+e.ph;g.translate(0,Math.sin(t*.08)*1.5);
  if(!TINT){g.strokeStyle='rgba(170,200,210,.35)';g.lineWidth=.6;for(let i=0;i<4;i++){g.beginPath();g.moveTo(-.5,-21+i*.6);g.bezierCurveTo(-5,-22+i,-8,-18+Math.sin(t*.2+i)*2,-12-i,-14+Math.sin(t*.15+i)*3);g.stroke()}}
  g.beginPath();g.moveTo(-3,-18.6);g.quadraticCurveTo(-6.4,-10,-7.4,-2);for(let i=0;i<=6;i++){const x=-7.4+i*14.4/6,y=-1+Math.sin(t*.25+i*1.3)*2+(i%2)*2.6;g.lineTo(x,y)}g.quadraticCurveTo(6.4,-10,3,-18.6);g.closePath();
  shape(g,lg(g,0,-20,0,2,'#c8dce2','#7a98a4','rgba(60,90,110,.15)'),.8);
  if(!TINT){g.strokeStyle='rgba(40,60,70,.35)';g.lineWidth=.5;for(let i=0;i<3;i++){g.beginPath();g.moveTo(-2+i*2,-15);g.quadraticCurveTo(-3+i*2.4,-8,-4+i*3.4,-1.5);g.stroke()}}
  const aa=sc?1.45:sw?.4+sw*.7:.35+Math.sin(t*.1)*.15;
  for(const[sx,k,c]of[[-1,.8,'#7a98a4'],[1.4,1,'#a8c0c8']]){limb(g,[[sx,-15.6],[sx+Math.sin(aa*k)*5,-15.6+Math.cos(aa*k)*5],[sx+Math.sin(aa*k)*9.4,-15.6+Math.cos(aa*k)*4]],.9,c)}
  el(g,.8,-19.6,3.1,3.5);shape(g,lg(g,0,-23,0,-16,'#dbe8ec','#7a98a4'),.9);
  g.fillStyle=C('#0a1014');el(g,1.6,-19.4,2,2.6);g.fill();
  if(!TINT){g.globalCompositeOperation='lighter';g.fillStyle=`rgba(170,240,255,${.6+sw*.4})`;g.beginPath();g.arc(2.2,-20.2,.55,0,6.283);g.arc(.9,-20.2,.45,0,6.283);g.fill();g.globalCompositeOperation='source-over'}
  g.fillStyle=C('#000');el(g,1.8,-18,.8,sc?1.9:sw?.6+sw:.35);g.fill();
};
DRAW.imp=(g,e,al)=>{
  g.scale(e.face,1);const t=tk+al+e.ph,fl=Math.sin(t*.8);g.translate(0,-5);
  for(const s of[-1,1]){g.save();g.translate(-1,-1);g.scale(s,1);g.rotate(-fl*.5-.2);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(3,-6,8,-5);g.lineTo(6.6,-2.4);g.lineTo(5.4,-2.6);g.lineTo(4.4,-.4);g.lineTo(2.6,-1);g.closePath();shape(g,lg(g,0,-6,0,0,'#5a1e14','#2a0a06'),.8);g.restore()}
  g.lineCap='round';g.beginPath();g.moveTo(-2,2);g.quadraticCurveTo(-6,3+Math.sin(t*.3),-7,6);g.strokeStyle=OUT;g.lineWidth=1.4;g.stroke();g.strokeStyle=C('#6a1e14');g.lineWidth=.7;g.stroke();
  g.fillStyle=C('#3a0e08');g.beginPath();g.moveTo(-7.8,5.4);g.lineTo(-7,7.6);g.lineTo(-6,5.6);g.fill();
  el(g,0,.4,3,3.4);shape(g,lg(g,0,-3,0,4,'#a0381e','#4a1008'),1);
  limb(g,[[-1,3.4],[-1.6,5.6]],1,'#4a1008');limb(g,[[1.2,3.4],[1.6,5.6]],1,'#4a1008');
  el(g,1.2,-3.8,2.5,2.3);shape(g,lg(g,0,-6,0,-2,'#b8482a','#5a1408'),1);
  g.strokeStyle=OUT;g.lineWidth=1.1;g.beginPath();g.moveTo(-.2,-5.6);g.quadraticCurveTo(-1.4,-8,-.6,-8.6);g.moveTo(2,-5.8);g.quadraticCurveTo(2.6,-8.2,3.8,-8.4);g.stroke();g.strokeStyle=C('#2a1a14');g.lineWidth=.6;g.stroke();
  if(!TINT){g.fillStyle='#ffd23a';g.fillRect(2,-4.4,.8,.6);g.fillStyle='#1a0604';g.fillRect(1.4,-2.6,2.2,.5);g.fillStyle='#e0d0b0';g.fillRect(1.8,-2.6,.3,.4);g.fillRect(2.8,-2.6,.3,.4)}
  if(e.st==='throwW'&&!TINT){const q=clamp((e.t+al)/26,0,1),r=1+q*2.6;limb(g,[[1.6,-.6],[3.4,-3],[3,-6]],1,'#a0381e');g.globalCompositeOperation='lighter';
    const gr=g.createRadialGradient(3,-8.4,0,3,-8.4,r*2.2);gr.addColorStop(0,'rgba(255,240,180,1)');gr.addColorStop(.4,'rgba(255,140,40,.8)');gr.addColorStop(1,'rgba(255,60,20,0)');g.fillStyle=gr;g.fillRect(3-r*2.2,-8.4-r*2.2,r*4.4,r*4.4);g.globalCompositeOperation='source-over'}
};
DRAW.golem=(g,e,al)=>{
  g.scale(e.face,1);const s=e.st,t=e.t+al,ph=e.ph+stride(e,al,.16,1.5,3,.15);
  let arm=.25,lean=0,open=0;
  if(s==='slamW'){const q=eOut(clamp(t/40,0,1));arm=.25+q*2.7;lean=-.15*q}
  if(s==='slam'){const q=eOut(clamp(t/4,0,1));arm=2.95-q*2.6;lean=.3*q}
  if(s==='vent'){arm=.4;lean=.22*(1-clamp(t/30,0,1));open=eOut(clamp(t/8,0,1))*(t>80?1-(t-80)/10:1)}
  if(e.dead)lean+=e.dt*.05;
  const st=Math.sin(ph),hot=!TINT;
  for(const[lx,o]of[[-5,st],[4,-st]]){g.save();g.translate(lx+o*1.6,0);g.beginPath();g.moveTo(-3.4,-12);g.lineTo(3.4,-12);g.lineTo(4,0);g.lineTo(-4,0);g.closePath();shape(g,lg(g,-4,0,4,0,'#2a2428','#4a4246','#2a2428'),1.2);g.restore()}
  g.save();g.translate(0,-11);g.rotate(lean);
  const sh=[[-8,-15],[9,-15]],armDraw=(sx,sy,a,c,w)=>{const ex=sx+Math.sin(a)*8,ey=sy+Math.cos(a)*8,hx=ex+Math.sin(a*.9)*8,hy=ey+Math.cos(a*.9)*8;limb(g,[[sx,sy],[ex,ey],[hx,hy]],w,c);el(g,hx,hy,3.4,3.2);shape(g,lg(g,0,hy-3,0,hy+3,'#5a5256','#241e22'),1)};
  armDraw(sh[0][0],sh[0][1],arm*.95,'#2e282c',4.6);
  g.beginPath();g.moveTo(-9,0);g.lineTo(-11,-17);g.lineTo(11,-18);g.lineTo(9,0);g.closePath();shape(g,lg(g,-11,0,11,0,'#2a2428','#55494e','#2e282c'),1.4);
  if(hot){const pu=.55+.35*Math.sin(tk*.12);g.strokeStyle=`rgba(255,${110+open*80},40,${pu})`;g.lineWidth=.7;g.beginPath();g.moveTo(-7,-3);g.lineTo(-5,-8);g.lineTo(-7.4,-12);g.moveTo(6,-2);g.lineTo(7.6,-7);g.lineTo(5.4,-14);g.stroke()}
  const cx=1,cy=-9;
  if(hot){g.globalCompositeOperation='lighter';const r=4+open*9,gr=g.createRadialGradient(cx,cy,0,cx,cy,r);gr.addColorStop(0,`rgba(255,240,180,${.25+open*.75})`);gr.addColorStop(.4,`rgba(255,140,40,${.2+open*.6})`);gr.addColorStop(1,'rgba(255,60,20,0)');g.fillStyle=gr;g.fillRect(cx-r,cy-r,r*2,r*2);g.globalCompositeOperation='source-over'}
  el(g,cx,cy,3.4,3.4);shape(g,TINT||(open?'#ffe0a0':'#5a2a14'),.9);
  for(const sd of[-1,1]){g.save();g.translate(cx+sd*3.6,cy);g.rotate(sd*open*1.2);g.beginPath();g.rect(sd>0?-3.8:0,-4.6,3.8,9.2);shape(g,lg(g,0,-5,0,5,'#5a5256','#2e282c'),1);if(hot){g.fillStyle='#1a1416';g.fillRect(sd>0?-2.4:1.4,-3,1,1);g.fillRect(sd>0?-2.4:1.4,2,1,1)}g.restore()}
  g.beginPath();g.rect(-2.4,-24,8,6.6);shape(g,lg(g,0,-24,0,-17,'#4a4246','#241e22'),1.1);
  if(hot){g.fillStyle=s==='slamW'?'#ffe8a0':'#ff8a2a';g.fillRect(.6,-21.6,4.4,1);g.globalCompositeOperation='lighter';g.fillStyle='rgba(255,140,40,.35)';g.fillRect(-.4,-22.6,6.4,3);g.globalCompositeOperation='source-over'}
  armDraw(sh[1][0],sh[1][1],arm,'#3a3236',5);
  g.restore();
};

/* ---------- AI ---------- */
Object.assign(AI,{
 xbow(e,dx,dy,adx){
  if(!e.aggro)return patrol(e,.8);
  const d=Math.sign(dx)||e.face;
  const ready=e.cd===0&&e.onGround,sees=!ready||seeP(e);
  if(e.st==='walk'){if(!sees)walk(e,d,.8);else if(adx<90)walk(e,-d,.9);else if(adx>200)walk(e,d,.8);else e.vx=appr(e.vx,0,.2);e.face=d;
    if(ready&&sees&&adx<260&&Math.abs(dy)<60){e.st='aimW';e.t=0;e.vx=0;sfx('xload',e.x)}}
  else if(e.st==='aimW'){e.vx=appr(e.vx,0,.3);
    if(e.t<40){e.face=d;e.tx=pl.x+5;e.ty=pl.y+12}
    const sx=e.x+e.w/2+e.face*9,sy=e.y+9;e.aimA=clamp(Math.atan2(e.ty-sy,(e.tx-sx)*e.face),-.9,.9);
    if(e.t===40)sfx('click',e.x);
    if(e.t>=58){const a=e.aimA;fx2.push({k:'xbolt',x:sx,y:sy,vx:Math.cos(a)*7*e.face,vy:Math.sin(a)*7,d:e.dmg,life:90});sfx('xshot',e.x);e.st='rest';e.t=0;e.vx=-e.face*1}}
  else{e.vx=appr(e.vx,0,.2);if(e.t>=46){e.st='walk';e.t=0;e.cd=ri(70,110)}}},
 shaman(e,dx,dy,adx){
  if(!e.aggro)return patrol(e,.7);
  const d=Math.sign(dx)||e.face;
  if(e.st==='walk'){if(adx<80)walk(e,-d,1.1);else if(adx>170)walk(e,d,.9);else e.vx=appr(e.vx,0,.2);e.face=d;
    if(e.cd===0){const t=enemies.find(q=>q!==e&&!q.dead&&!q.sleep&&!q.hide&&!ET[q.k].isBoss&&q.hp<q.max&&Math.abs(q.x-e.x)<150&&Math.abs(q.y-e.y)<80);
      if(t){e.st='heal';e.t=0;e.tgt=t.id;e.vx=0;sfx('healW',e.x)}else if(!seeP(e)){walk(e,d,.9);e.face=d}else if(adx<220){e.st='hexW';e.t=0;e.vx=0}}}
  else if(e.st==='heal'){e.vx=appr(e.vx,0,.3);const t=enemies.find(q=>q.id===e.tgt);
    if(!t||t.dead||e.t>=80){e.st='walk';e.t=0;e.cd=ri(70,100);return}
    e.face=Math.sign(t.x-e.x)||e.face;
    if(e.t%8===0&&t.hp<t.max){const h=Math.min(t.max-t.hp,Math.max(2,Math.round(t.max*.06)));t.hp+=h;num(t.x+t.w/2,t.y-6,'+'+h,'#7dff8a',.8);burst(t.x+t.w/2,t.y+t.h/2,'#7dff8a',4,{sp:.8,g:-.04,glow:1,life:20})}}
  else if(e.st==='hexW'){e.vx=appr(e.vx,0,.3);e.face=d;if(e.t>=30){fx2.push({k:'hex',x:e.x+e.w/2+e.face*6,y:e.y-4,vx:e.face*1.2,vy:-.4,d:e.dmg,life:220});sfx('hex',e.x);e.st='rest';e.t=0}}
  else{e.vx=appr(e.vx,0,.2);if(e.t>=30){e.st='walk';e.t=0;e.cd=ri(60,90)}}},
 bloat(e,dx,dy,adx){
  if(e.st==='swell'){e.vx=0;e.nostun=1;if(e.t>=42)killEnemy(e);return}
  if(!e.aggro)return patrol(e,.5);
  walk(e,Math.sign(dx)||e.face,.55);if(adx<26&&Math.abs(dy)<20){e.st='swell';e.t=0;e.vx=0;sfx('gurgle',e.x)}},
 burrower(e,dx,dy,adx){
  if(!e.init){e.init=1;e.st='under';e.hide=1;e.nostun=1}
  if(e.st==='under'){e.hide=1;e.nostun=1;if(!e.aggro){e.vx=appr(e.vx,0,.1);return}
    walk(e,Math.sign(dx)||e.face,1.5);if(tk%6===0&&Math.abs(e.vx)>.3)burst(e.x+e.w/2,e.y+e.h,'#4a3a2e',1,{sp:.6,up:.8,life:18});
    if(adx<10&&Math.abs(dy)<30&&pl.state!=='dead'){e.st='eruptW';e.t=0;e.vx=0;sfx('dig',e.x)}}
  else if(e.st==='eruptW'){e.vx=0;if(tk%3===0)burst(e.x+e.w/2+rf(-6,6),e.y+e.h,'#5a4a3a',2,{sp:1,up:1.4,life:20});
    if(e.t>=30){e.st='erupt';e.t=0;e.hide=0;e.hit=false;e.vy=-4.4;sfx('erupt',e.x);doShake(4);burst(e.x+e.w/2,e.y+e.h,'#4a3a2e',18,{sp:2.4,up:2,life:30})}}
  else if(e.st==='erupt'){strike(e,{x:e.x-2,y:e.y-6,w:e.w+4,h:e.h+10},e.dmg);if(e.t>4&&e.onGround){e.st='walk';e.t=0;e.ut=0;e.nostun=0}}
  else if(e.st==='dig'){e.vx=0;if(tk%4===0)burst(e.x+e.w/2,e.y+e.h,'#4a3a2e',2,{sp:1,up:1,life:18});if(e.t>=24){e.st='under';e.t=0;e.hide=1}}
  else{e.hide=0;e.ut=(e.ut||0)+1;walk(e,e.aggro?Math.sign(dx)||e.face:e.face,.5);if(e.aggro)touch(e,Math.round(e.dmg*.6),45);
    if(e.ut>150){e.st='dig';e.t=0;e.nostun=1;sfx('dig',e.x)}}},
 revenant(e,dx,dy,adx){
  if(e.st==='pile'){e.vx=appr(e.vx,0,.3);if(e.t>=220){e.st='rise';e.t=0;sfx('rise',e.x)}return}
  if(e.st==='rise'){e.vx=0;if(e.t>=36){e.st='walk';e.t=0;e.pile=0;e.nostun=0;e.hp=Math.round(e.max*.6);e.cd=40;burst(e.x+e.w/2,e.y+e.h-4,'#cfc6ae',10,{sp:1.6,life:20})}return}
  if(!e.aggro)return patrol(e,.8);
  if(e.st==='walk'){closeIn(e,dx,.85);if(adx<30&&Math.abs(dy)<24&&e.cd===0){e.st='wind';e.t=0;e.vx=0}}
  else if(e.st==='wind'){e.vx=appr(e.vx,0,.3);if(e.t>=22){e.st='slash';e.t=0;e.hit=false;e.vx=e.face*2.4;sfx('swing',e.x)}}
  else if(e.st==='slash'){if(blocked(e,e.face))e.vx=0;strike(e,front(e,18,20,2),e.dmg);if(e.t>=10){e.st='rest';e.t=0}}
  else{e.vx=appr(e.vx,0,.2);if(e.t>=30){e.st='walk';e.t=0;e.cd=50}}},
 banshee(e,dx,dy,adx){
  const cx=e.x+e.w/2,cy=e.y+e.h/2,tx=pl.x+5,ty=pl.y+6,solidSt=e.st==='screamW'||e.st==='scream'||e.st==='rest';
  e.alpha=appr(e.alpha??.32,solidSt?1:.32,.06);e.nostun=e.st==='rest'?0:1;
  if(!e.aggro){e.vy=Math.sin((tk+e.ph)/30)*.3;e.vx=Math.sin((tk+e.ph)/60)*.25;return}
  if(e.st==='walk'){const side=Math.sign(cx-tx)||1,gx=tx+side*72,gy=ty-14+Math.sin((tk+e.ph)/20)*10;
    e.vx=clamp(e.vx+Math.sign(gx-cx)*.08,-1.3,1.3);e.vy=clamp(e.vy+Math.sign(gy-cy)*.08,-1,1);e.face=Math.sign(tx-cx)||e.face;
    if(e.cd===0&&Math.abs(tx-cx)<110&&Math.abs(ty-cy)<50){e.st='screamW';e.t=0;sfx('inhale',e.x)}}
  else if(e.st==='screamW'){e.vx*=.85;e.vy*=.85;e.face=Math.sign(tx-cx)||e.face;
    if(e.t>=40){e.st='scream';e.t=0;sfx('wail',e.x);doShake(4);fx2.push({k:'wail',x:cx,y:cy,face:e.face,t:0});
      const rx=(tx-cx)*e.face;if(rx>-6&&rx<115&&Math.abs(ty-cy)<36+rx*.3){redNow=true;const r=hurtPlayer(e.dmg,cx);redNow=false;if(r&&r!=='parry'&&pl.state!=='dead'){pl.vx=e.face*4;pl.vy=-2.4}}}}
  else if(e.st==='scream'){e.vx*=.8;e.vy*=.8;if(e.t>=24){e.st='rest';e.t=0}}
  else{e.vy=Math.min(e.vy+.03,.6);e.vx*=.95;if(e.t>=70){e.st='walk';e.t=0;e.cd=ri(90,130)}}},
 imp(e,dx,dy,adx){
  const cx=e.x+e.w/2,cy=e.y+e.h/2,tx=pl.x+5,ty=pl.y+10;
  if(!e.aggro){e.vy=Math.sin((tk+e.ph)/14)*.4;e.vx=Math.sin((tk+e.ph)/50)*.4;return}
  e.face=Math.sign(tx-cx)||e.face;if(tk%90===e.id%90)sfx('cackle',e.x);
  if(e.st==='walk'){const side=Math.sign(cx-tx)||1,gx=tx+side*95,gy=ty-56+Math.sin((tk+e.ph)/11)*8;
    e.vx=clamp(e.vx+Math.sign(gx-cx)*.1,-1.6,1.6);e.vy=clamp(e.vy+Math.sign(gy-cy)*.1,-1.4,1.4);
    if(e.cd===0&&Math.abs(tx-cx)<200){e.st='throwW';e.t=0}}
  else if(e.st==='throwW'){e.vx*=.85;e.vy*=.85;if(e.t>=26){const T=34,g=.14,vx=(tx-cx)/T,vy=(ty-cy)/T-.5*g*T;
      fx2.push({k:'fball',x:cx+e.face*4,y:cy-4,vx:clamp(vx,-4,4),vy:clamp(vy,-5,3),g,d:e.dmg,life:200});sfx('fireball',e.x);e.st='rest';e.t=0}}
  else{e.vx*=.95;e.vy*=.95;if(e.t>=30){e.st='walk';e.t=0;e.cd=ri(80,120)}}},
 golem(e,dx,dy,adx){
  if(e.st==='vent'){e.vx=appr(e.vx,0,.3);e.open=1;if(tk%4===0)parts.push({x:e.x+e.w/2+rf(-4,4),y:e.y+12,vx:rf(-.3,.3),vy:-rf(.4,.9),g:0,life:40,max:40,c:'rgba(200,200,205,.35)',s:3,fric:.98});
    if(e.t>=90){e.st='walk';e.t=0;e.open=0;e.cd=60;sfx('ventClose',e.x)}return}
  if(!e.aggro)return patrol(e,.4);
  if(e.st==='walk'){walk(e,Math.sign(dx)||e.face,.45);if(e.onGround&&Math.abs(e.vx)>.2&&tk%28===e.id%28)sfx('stomp',e.x);
    if(adx<52&&Math.abs(dy)<30&&e.cd===0){e.st='slamW';e.t=0;e.vx=0;sfx('golemW',e.x)}}
  else if(e.st==='slamW'){e.vx=appr(e.vx,0,.3);if(e.t>=40){e.st='slam';e.t=0;e.hit=false;sfx('smash',e.x);doShake(8);
      for(const s of[-1,1])burst(e.x+e.w/2+s*14,e.y+e.h,'#ff8a2a',10,{sp:2.4,up:1.6,glow:1,life:26})}}
  else if(e.st==='slam'){strike(e,{x:e.x+e.w/2-40,y:e.y+e.h-18,w:80,h:18},e.dmg);if(e.t>=10){e.st='vent';e.t=0;e.open=1;sfx('steam',e.x);num(e.x+e.w/2,e.y-6,'Core exposed','#ffb04a',.9)}}
  else{e.st='walk'}}
});

/* ---------- special rules for blows ---------- */
BLOCK.burrower=e=>e.hide?-1:undefined;
BLOCK.banshee=(e,d)=>{if((e.alpha??.32)<.7){if(!(e.phT>tk)){e.phT=tk+20;num(e.x+e.w/2,e.y-4,'Not solid','#a8c0c8',.8)}return -1}};
BLOCK.golem=(e,d,dir,o)=>{if(o.dot)return;if(e.open){burst(e.x+e.w/2,e.y+10,'#ffd890',8,{sp:2,glow:1,life:14});return Math.round(d*2.2)}
  if(!(e.armT>tk)){e.armT=tk+20;sfx('clang',e.x);num(e.x+e.w/2,e.y-4,'Armoured','#b8c0cc',.8)}return Math.max(1,Math.round(d*.25))};
ONKILL.revenant=e=>{if(e.pile)return true;e.pile=1;e.st='pile';e.t=0;e.hp=Math.round(e.max*.4);e.nostun=1;e.vx=0;e.stun=0;sfx('collapse',e.x);
  burst(e.x+e.w/2,e.y+e.h-8,'#cfc6ae',16,{sp:2,life:26});num(e.x+e.w/2,e.y-6,'Collapsed','#cfc6ae',.9);return false};
ONKILL.bloat=e=>{const cx=e.x+e.w/2,cy=e.y+e.h/2;sfx('pop',cx);doShake(5);burst(cx,cy,'#8a9a2a',30,{sp:3,life:36});splat(cx,e.y+e.h-2,'#5a6a1a',8);
  fx2.push({k:'gas',x:cx,y:cy-4,r:32,life:180,max:180});return true};

/* ---------- projectiles, clouds and burning ground ---------- */
const hitWall=(x,y)=>solid(Math.floor(x/TS),Math.floor(y/TS));
function envHurt(d,x,cause){const p=pl;if(p.state==='dead')return;hurtPlayer(d,x,true);if(p.state==='dead')p.cause=cause}
function updFoes2(){
  for(const a of nearEach(fx2)){const p=pl;a.t=(a.t||0)+1;
    if(a.k==='xbolt'||a.k==='hex'||a.k==='fball'){a.life--;
      if(a.k==='hex'){const dx=p.x+5-a.x,dy=p.y+12-a.y,d=Math.hypot(dx,dy)||1;a.vx=appr(a.vx,dx/d*1.6,.05);a.vy=appr(a.vy,dy/d*1.6,.05);if(tk%3===0)parts.push({x:a.x,y:a.y,vx:0,vy:0,g:0,life:16,max:16,c:'#7ae08a',s:1,glow:1,fric:1})}
      if(a.k==='fball'){a.vy+=a.g;if(tk%2===0)parts.push({x:a.x,y:a.y,vx:rf(-.2,.2),vy:-.2,g:-.02,life:18,max:18,c:pick(['#ffb04a','#ff5a2a']),s:1.2,glow:1,fric:1})}
      if(a.k==='xbolt'&&tk%2===0)parts.push({x:a.x,y:a.y,vx:0,vy:0,g:0,life:8,max:8,c:'#9a958c',s:.6,glow:1,fric:1});
      a.x+=a.vx;a.y+=a.vy;
      if(hitWall(a.x,a.y)){a.dead=1;
        if(a.k==='fball'){const ty=Math.floor(a.y/TS);if(!hitWall(a.x,a.y-TS)){fx2.push({k:'burn',x:a.x,y:ty*TS,w:30,life:160,max:160});sfx('fireball',a.x)}burst(a.x,a.y,'#ff8a2a',12,{sp:2,glow:1,life:22})}
        else{sfx('thunk',a.x);burst(a.x,a.y,a.k==='hex'?'#7ae08a':'#cfc6ae',6,{sp:1.4,life:16})}continue}
      if(p.state!=='dead'&&ov({x:a.x-3,y:a.y-2,w:6,h:4},p)){redNow=a.k!=='xbolt';const r=hurtPlayer(a.d,a.x);redNow=false;if(r){a.dead=1;if(r==='parry')burst(a.x,a.y,'#fff3c0',8,{sp:2,glow:1,life:12});else if(a.k==='fball'){const fy=Math.floor((p.y+p.h+1)/TS)*TS;fx2.push({k:'burn',x:p.x+5,y:fy,w:30,life:160,max:160})}}}
      if(a.life<=0)a.dead=1}
    else if(a.k==='gas'){a.life--;if(a.life<=0)a.dead=1;const q=a.life/a.max;
      if(tk%3===0)parts.push({x:a.x+rf(-a.r,a.r),y:a.y+rf(-a.r*.5,a.r*.4),vx:rf(-.2,.2),vy:-rf(.05,.25),g:0,life:40,max:40,c:`rgba(150,170,60,${.35*q})`,s:rf(3,5),fric:1});
      const dx=(p.x+5-a.x)/a.r,dy=(p.y+p.h/2-a.y)/(a.r*.7);if(dx*dx+dy*dy<1&&tk%20===0)envHurt(Math.round(4+depth*1.5),a.x,'Choked on plague gas');
      if(tk%30===0)for(const e of enemies)if(!e.dead&&!e.sleep&&!ET[e.k].isBoss&&e.k!=='bloat'&&Math.hypot((e.x+e.w/2-a.x)/a.r,(e.y+e.h/2-a.y)/(a.r*.7))<1)damageEnemy(e,3,0,0,{dot:1,c:'#b0c040'})}
    else if(a.k==='burn'){a.life--;if(a.life<=0)a.dead=1;if(tk%2===0)parts.push({x:a.x+rf(-a.w/2,a.w/2),y:a.y-1,vx:0,vy:-rf(.3,.9),g:-.01,life:16,max:16,c:pick(['#ffb04a','#ff5a2a','#ffe9a0']),s:1,glow:1,fric:1});
      if(tk%24===0&&a.life>20&&Math.abs(a.x-(p.x+5))<200)sfx('sizzle',a.x);
      if(ov({x:a.x-a.w/2,y:a.y-7,w:a.w,h:7},p)&&tk%15===0)envHurt(Math.round(4+depth*1.5),a.x,'Burned on the cinders');
      if(tk%30===0)for(const e of enemies)if(!e.dead&&!e.sleep&&!ET[e.k].fly&&e.k!=='golem'&&!ET[e.k].isBoss&&ov({x:a.x-a.w/2,y:a.y-7,w:a.w,h:7},e))damageEnemy(e,4,0,0,{dot:1,c:'#ff9a4a'})}
    else if(a.k==='wail'){if(a.t>26)a.dead=1}
    else if(a.k==='keg')updKeg(a);
    else if(a.k==='smoke')rogueSmokeTick(a);
  }
  fx2=fx2.filter(a=>!a.dead);
}
function drawFoes2(g,al){
  // mounds of travelling burrowers
  for(const e of enemies)if(e.k==='burrower'&&e.hide&&!e.dead){const x=e.x+e.w/2,y=e.y+e.h,w=e.st==='eruptW'?1+e.t/30*.6:1,j=e.st==='eruptW'?Math.sin(tk*1.9)*1.2:0;
    g.beginPath();g.moveTo(x-9*w+j,y);g.quadraticCurveTo(x+j,y-6*w,x+9*w+j,y);g.closePath();shape(g,lg(g,0,y-6,0,y,'#4a3a2e','#1e1610'),.9);
    g.fillStyle='#2a1e16';for(let i=0;i<4;i++)g.fillRect(x-6*w+i*3.6*w+j,y-1.6-hr(e.id,i,3)*2*w,1.6,1.2);
    if(e.st==='eruptW'){g.strokeStyle='rgba(0,0,0,.7)';g.lineWidth=.6;g.beginPath();g.moveTo(x-3,y-1);g.lineTo(x,y-4*w);g.lineTo(x+2,y-1.4);g.stroke()}}
  // the crossbowman's sight line, the shaman's healing tether
  for(const e of enemies){if(e.dead)continue;
    if(e.k==='xbow'&&e.st==='aimW'){const sx=e.x+e.w/2+e.face*9,sy=e.y+9,a=e.aimA||0,dx=Math.cos(a)*e.face,dy=Math.sin(a);let L=0;for(;L<300;L+=4)if(hitWall(sx+dx*L,sy+dy*L))break;
      const lock=e.t>=40,al2=lock?((tk>>1)%2?.75:.45):.12+e.t/40*.22;g.save();g.globalCompositeOperation='lighter';g.strokeStyle=`rgba(255,60,40,${al2})`;g.lineWidth=lock?.9:.5;g.beginPath();g.moveTo(sx,sy);g.lineTo(sx+dx*L,sy+dy*L);g.stroke();
      if(lock){g.fillStyle='rgba(255,80,50,.8)';g.beginPath();g.arc(sx+dx*L,sy+dy*L,1.3,0,6.283);g.fill()}g.restore()}
    if(e.k==='shaman'&&e.st==='heal'){const t=enemies.find(q=>q.id===e.tgt);if(t&&!t.dead){const sx=e.x+e.w/2+e.face*3,sy=e.y-9,tx=t.x+t.w/2,ty=t.y+t.h/2;g.save();g.globalCompositeOperation='lighter';
      for(let k=0;k<2;k++){g.strokeStyle=k?'rgba(200,255,210,.7)':'rgba(110,230,140,.35)';g.lineWidth=k?.6:2.2;g.beginPath();g.moveTo(sx,sy);for(let i=1;i<=12;i++){const q=i/12;g.lineTo(lerp(sx,tx,q),lerp(sy,ty,q)+Math.sin(q*9+tk*.5)*2*(1-Math.abs(q-.5)*2))}g.stroke()}g.restore()}}}
  for(const a of fx2){
    if(a.k==='keg')drawKeg(g,a);
    if(a.k==='smoke')drawSmoke(g,a);
    if(a.k==='xbolt'){const an=Math.atan2(a.vy,a.vx);g.save();g.translate(a.x,a.y);g.rotate(an);g.strokeStyle=OUT;g.lineWidth=1.6;g.beginPath();g.moveTo(-7,0);g.lineTo(2,0);g.stroke();g.strokeStyle='#8a7a5a';g.lineWidth=.8;g.stroke();g.fillStyle='#c8ccd4';g.beginPath();g.moveTo(1.5,-1.2);g.lineTo(4,0);g.lineTo(1.5,1.2);g.fill();g.fillStyle='#5a1a1e';g.fillRect(-7,-1,2,2);g.restore()}
    if(a.k==='hex'){g.save();g.globalCompositeOperation='lighter';const r=4+Math.sin(tk*.4)*.6,gr=g.createRadialGradient(a.x,a.y,0,a.x,a.y,r*2);gr.addColorStop(0,'rgba(220,255,220,.95)');gr.addColorStop(.35,'rgba(110,230,140,.7)');gr.addColorStop(1,'rgba(60,160,80,0)');g.fillStyle=gr;g.fillRect(a.x-r*2,a.y-r*2,r*4,r*4);g.restore();
      g.fillStyle='#0a1a0e';g.beginPath();g.arc(a.x,a.y,1.2,0,6.283);g.fill()}
    if(a.k==='fball'){g.save();g.globalCompositeOperation='lighter';const gr=g.createRadialGradient(a.x,a.y,0,a.x,a.y,7);gr.addColorStop(0,'rgba(255,245,200,1)');gr.addColorStop(.35,'rgba(255,150,50,.85)');gr.addColorStop(1,'rgba(255,60,20,0)');g.fillStyle=gr;g.fillRect(a.x-7,a.y-7,14,14);g.restore()}
    if(a.k==='gas'){const q=Math.min(1,a.life/40);g.save();for(let i=0;i<5;i++){const ox=Math.sin(tk*.03+i*1.7)*a.r*.5,oy=Math.cos(tk*.025+i*2.1)*a.r*.25,r=a.r*(.55+hr(i,3,1)*.3),gr=g.createRadialGradient(a.x+ox,a.y+oy,0,a.x+ox,a.y+oy,r);
      gr.addColorStop(0,`rgba(130,150,50,${.28*q})`);gr.addColorStop(1,'rgba(110,130,40,0)');g.fillStyle=gr;g.fillRect(a.x+ox-r,a.y+oy-r,r*2,r*2)}g.restore()}
    if(a.k==='burn'){const q=Math.min(1,a.life/30);g.fillStyle=`rgba(20,10,8,${.6*q})`;g.beginPath();g.ellipse(a.x,a.y-.2,a.w/2,1.6,0,0,6.283);g.fill();
      g.save();g.globalCompositeOperation='lighter';for(let i=0;i<6;i++){const x=a.x-a.w/2+3+i*(a.w-6)/5,h=(4+Math.sin(tk*.5+i*1.9)*2+hr(i,a.x,2)*3)*q;g.beginPath();g.moveTo(x-2.2,a.y);g.quadraticCurveTo(x-1,a.y-h*.6,x+Math.sin(tk*.3+i),a.y-h);g.quadraticCurveTo(x+1,a.y-h*.6,x+2.2,a.y);g.fillStyle=i%2?'rgba(255,140,50,.7)':'rgba(255,220,140,.6)';g.fill()}g.restore()}
    if(a.k==='wail'){const q=a.t/26;g.save();g.globalCompositeOperation='lighter';for(let i=0;i<3;i++){const r=10+(q*100+i*14)%110;g.strokeStyle=`rgba(190,230,245,${.5*(1-q)*(1-r/120)})`;g.lineWidth=1.4;g.beginPath();g.arc(a.x,a.y,r,a.face>0?-.55:Math.PI-.55,a.face>0?.55:Math.PI+.55);g.stroke()}g.restore()}
  }
}
function foesLights(hole,ox,oy){
  for(const a of fx2){if(a.k==='fball')hole(a.x-ox,a.y-oy,40,.7);else if(a.k==='burn')hole(a.x-ox,a.y-6-oy,36,.6*Math.min(1,a.life/30));else if(a.k==='hex')hole(a.x-ox,a.y-oy,26,.5)}
  for(const e of enemies)if(!e.dead){if(e.k==='golem')hole(e.x+e.w/2-ox,e.y+12-oy,e.open?70:34,e.open?.8:.4);else if(e.k==='imp')hole(e.x+e.w/2-ox,e.y+e.h/2-oy,26,.45)}
}
