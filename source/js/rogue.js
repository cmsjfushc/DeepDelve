/* Deepdelve: The Rogue. Twin daggers, fast combos, backstabs, and a smoke bomb that hides you.
   (Class stats and the skill tree live with the others in state.js.) */
const DWT=[
 {len:7,w:1.5,c:['#a09484','#7a6e60','#4a4038'],gd:'#4a3a2a',rust:1},
 {len:8,w:1.6,c:['#dfe4ea','#a8b0ba','#646b76'],gd:'#5a5a62'},
 {len:8.8,w:1.7,c:['#eef1f5','#c4cad3','#7d8592'],gd:'#a8843e',kris:1},
 {len:9.4,w:1.7,c:['#6a6478','#3a3448','#1e1a28'],gd:'#2a2432',edge:'rgba(190,140,255,.9)',glow:'150,100,230'},
 {len:9.8,w:1.8,c:['#c8e0b0','#6a9a50','#2a4a1e'],gd:'#a8843e',kris:1,edge:'rgba(150,255,110,.9)',glow:'110,220,80',drip:1},
 {len:10.6,w:1.9,c:['#d8e8ff','#6a7aa8','#1a2038'],gd:'#e6ebf2',edge:'rgba(200,230,255,1)',glow:'140,180,255',star:1}];
function dagger(g,st){
  const L=st.len,w=st.w;
  g.fillStyle=C('#2a1e18');g.fillRect(-.7,-3,1.4,3.2);if(!TINT){g.fillStyle='#4a3a2a';g.fillRect(-.7,-2.2,1.4,.5);g.fillRect(-.7,-1,1.4,.5)}
  el(g,0,-3.4,.9,.9);shape(g,C(st.gd),.7);
  if(st.glow&&!TINT){g.globalCompositeOperation='lighter';const gr=g.createLinearGradient(-3,0,3,0);gr.addColorStop(0,`rgba(${st.glow},0)`);gr.addColorStop(.5,`rgba(${st.glow},${.22+Math.sin(tk*.17)*.07})`);gr.addColorStop(1,`rgba(${st.glow},0)`);g.fillStyle=gr;g.fillRect(-3,1,6,L+1);g.globalCompositeOperation='source-over'}
  g.beginPath();g.moveTo(-w/2,1.2);
  if(st.kris){for(let i=1;i<=4;i++)g.lineTo(-w/2+(i%2?-.5:.3),1.2+i*(L-2)/4)}else g.lineTo(-w/2*.85,L-2);
  g.lineTo(0,L+1);
  if(st.kris){for(let i=4;i>=1;i--)g.lineTo(w/2+(i%2?.5:-.3),1.2+i*(L-2)/4)}else g.lineTo(w/2*.85,L-2);
  g.lineTo(w/2,1.2);g.closePath();shape(g,lg(g,-w/2,0,w/2,0,...st.c),.8);
  if(!TINT){g.strokeStyle=st.edge||'rgba(140,150,165,.6)';g.lineWidth=st.edge?.45:.3;g.beginPath();g.moveTo(w*.18,2);g.lineTo(w*.1,L-1.5);g.stroke();
    if(st.rust){g.fillStyle='rgba(90,50,30,.6)';g.beginPath();g.arc(-.2,4,.45,0,6.283);g.arc(.3,6,.4,0,6.283);g.fill()}
    if(st.drip){g.fillStyle='rgba(150,255,110,.8)';const dy=(tk*.08)%3;el(g,.2,L-1+dy,.35,.5+dy*.15);g.fill()}
    if(st.star){g.fillStyle='rgba(255,255,255,.9)';for(const[a,b]of[[-.2,3],[.3,5.4],[-.1,7.6]]){if(Math.sin(tk*.2+b)>.2)g.fillRect(a,b,.35,.35)}}}
  g.beginPath();g.moveTo(-2.2,.4);g.lineTo(2.2,.4);g.lineTo(1.8,1.3);g.lineTo(-1.8,1.3);g.closePath();shape(g,C(st.gd),.6);
}
RIG.rogue={th:6.2,sh:6.3,tor:8.4,hr:3.1,hsc:.82,ua:4.5,la:4.5,lw:2.5,aw:2.1,legF:'#2e2830',legB:'#1e1a22',armF:'#3a3240',armB:'#26202c',boot:'#1a1418',
 handB(g,J,P){inW(g,J.hB,P.wpn2??2.2,()=>ALTD==='claws'||ALTD==='knives'?altArt(g,ALTD,P):dagger(g,DWT[WT]||DWT[0]))},
 torso(g,J){inT(g,J,()=>{
   g.beginPath();g.moveTo(-3.6,1.6);g.lineTo(-4,-7.6);g.quadraticCurveTo(0,-9.2,4,-7.6);g.lineTo(3.6,1.6);g.quadraticCurveTo(0,2.6,-3.6,1.6);shape(g,lg(g,-4,0,4,0,'#1e1a22','#3a3240','#26202c'));
   g.strokeStyle=C('#4a3a2a');g.lineWidth=1;g.beginPath();g.moveTo(3.2,-7.2);g.lineTo(-3,-.8);g.moveTo(-3.2,-7.2);g.lineTo(3,-.8);g.stroke();
   g.fillStyle=C('#2a1e18');g.fillRect(-3.8,-1.4,7.6,1.3);g.fillStyle=C('#8a7a5a');g.fillRect(-.6,-1.5,1.2,1.5);
   g.fillStyle=C('#3a2a1e');g.fillRect(-3.4,-.4,2,2);g.fillRect(1.6,-.4,1.8,1.8);
   if(!TINT){g.fillStyle='rgba(255,255,255,.07)';g.fillRect(-3.4,-7,2,5)}})},
 head(g,J){inH(g,J,()=>{
   g.beginPath();g.moveTo(-.6,-5);g.quadraticCurveTo(4.6,-5.2,4.8,.6);g.quadraticCurveTo(4.6,3.6,1.6,4.4);g.lineTo(-3.4,3.8);g.quadraticCurveTo(-4.8,1.4,-6.8,1.6);g.quadraticCurveTo(-5,-5,-.6,-5);shape(g,lg(g,0,-5,0,5,'#2e2834','#16121a'));
   el(g,2,.6,2.4,2.7);g.fillStyle=C('#0a080c');g.fill();
   g.beginPath();g.moveTo(.2,1.2);g.lineTo(4.4,1.2);g.lineTo(4.2,3.2);g.lineTo(.6,3.4);g.closePath();shape(g,C('#2a2230'),.7);
   if(!TINT){g.globalCompositeOperation='lighter';g.fillStyle='rgba(200,190,255,.85)';g.fillRect(2.6,-.2,.8,.45);g.fillRect(3.9,-.2,.6,.45);g.globalCompositeOperation='source-over'}})},
 wpn(g,J,P){inW(g,J.hF,P.wpn??1.9,()=>dagger(g,DWT[WT]||DWT[0]))}};
CAPE.rogue=['#2c2438','#15111c',5,2.4];

/* combo: quick alternating stabs, then a double-dagger finisher */
const RSW=[
 {...FEEL.rogueCombo[0],d:.7,kb:1.1,lunge:2.1,reach:20,hand:0},
 {...FEEL.rogueCombo[1],d:.75,kb:1.1,lunge:2.2,reach:20,hand:1},
 {...FEEL.rogueCombo[2],d:.8,kb:1.2,lunge:2.3,reach:21,hand:0},
 {...FEEL.rogueCombo[3],d:1.6,kb:3,lunge:3.4,reach:25,big:1,hand:2}];
const rogueCombo=p=>p.st.flurry?[0,1,2,3]:[0,1,3];
function rogueAttack(p,dir){
  const s=p.st,seq=rogueCombo(p),sw=curRSW(p),end=sw.w+sw.a+sw.r;if(sw.spin&&p.t>=sw.w&&(p.t-sw.w)%4===0)p.hitSet.clear();
  if(p.t<sw.w)p.vx*=.6;
  else if(p.t<sw.w+sw.a){
    if(p.t===sw.w){sfx(sw.big?'swingBig':'stab');p.vx=p.onGround?p.face*sw.lunge:p.vx*.6;
      const aa=p.aimA||0;burst(p.x+5+p.face*12,p.y+10+Math.sin(aa)*8,'#d8dde6',sw.big?6:3,{sp:2.6,g:0,up:0,glow:1,life:8,streak:1})}
    const aa=p.aimA||0,reach=sw.reach+p.wep*.6,rw=reach*(1-.3*Math.abs(Math.sin(aa)));
    const hb={x:p.face>0?p.x+p.w-4:p.x-rw+4,y:p.y-4+Math.sin(aa)*reach*.7,w:rw,h:p.h+6+Math.max(0,-Math.sin(aa)*reach*.7)};
    for(const e of enemies)if(!e.dead&&!p.hitSet.has(e.id)&&ov(hb,e)&&meleeSees(p,e)){p.hitSet.add(e.id);
      const back=e.face===p.face,amb=p.amb>0,cr=amb||Math.random()<s.crit;
      let m=sw.d*(back?s.back||1.75:1)*(cr?1.7:1)*(amb?s.spDmg:1);// a strike from hiding is what Smoke Bomb is for, so special damage counts here
      const r=damageEnemy(e,Math.round(baseDmg()*m*rf(.9,1.1)),p.face,sw.kb,{big:sw.big,fin:sw.big,crit:cr||back,back,ang:p.face>0?aa:Math.PI-aa});
      if(r!=='blocked'){
        if(back){num(e.x+e.w/2,e.y-34,'Backstab','#c9a2ff',1);burst(e.x+e.w/2,e.y+e.h/2,'#c9a2ff',6,{sp:2,glow:1,life:12,streak:1})}
        if(amb)num(e.x+e.w/2,e.y-46,'Ambush','#e6d6ff',1.1);
        if(s.bleed&&!e.dead)addStatus(e,'bleed',1);if(hasCard('gtoxin')&&!e.dead)addStatus(e,'poison',1)}}
    if(p.amb>0&&p.t===sw.w+sw.a-1)p.amb=0;
    for(const c of chests)if(!c.open&&ov(hb,c))openChest(c);
  }else if(p.t<end){p.vx*=.75;if(p.ab&&p.ci<seq.length-1&&p.t>=sw.w+sw.a)startAttack(p.ci+1)}
  else p.state='normal';
}
function roguePose(P,p,st,t){
  P.wpn=1.95;P.wpn2=2.3;if(p.onGround&&Math.abs(p.vx)<.3){P.au1=.55;P.al1=1.25;P.au2=.3;P.al2=.9}
  if(st==='atk'){const sw=curRSW(p),th=p.aimA||0;let q;
    if(t<sw.w)q=-ease(t/sw.w);else if(t<sw.w+sw.a)q=eOut((t-sw.w)/sw.a);else q=1-ease(clamp((t-sw.w-sw.a)/sw.r,0,1));
    const thrust=v=>({u:lerp(.2,1.6,v)-th,l:lerp(.4,1.55,v)-th,w:lerp(2.4,1.57,v)-th});
    if(sw.hand===2){const a=q<0?{u:2.6,l:2.9,w:3.3}:thrust(q);P.au1=a.u;P.al1=a.l;P.wpn=a.w;P.au2=a.u-.15;P.al2=a.l-.1;P.wpn2=a.w;P.lean=q<0?-.2:.4*q}
    else{const a=q<0?{u:-.35,l:.1,w:1.2}:thrust(Math.max(0,q));if(sw.hand===0){P.au1=a.u;P.al1=a.l;P.wpn=a.w}else{P.au2=a.u;P.al2=a.l;P.wpn2=a.w;P.au1=.2;P.al1=.6}P.lean=.25*Math.max(0,q)}
    if(p.onGround){P.lt1=.55;P.ls1=.25;P.lt2=-.5;P.ls2=-.2}P.head+=th*.3}
  if(st==='smoke'){if(t<7){const q=ease(t/7);P.au1=lerp(.5,2.8,q);P.al1=lerp(1,3.2,q);P.lean=-.15*q}else{const q=eOut(clamp((t-7)/5,0,1));P.au1=lerp(2.8,.9,q);P.al1=lerp(3.2,.6,q);P.lean=.25*q}
    P.wpn=P.au1+.3;if(p.onGround){P.lt1=.6;P.ls1=-.4;P.lt2=-.5;P.ls2=-.6;P.bob=1.5}}
}
function rogueSpecial(p){
  if(p.t===7){const x=p.x+5+p.face*6,y=p.y+p.h-4;sfx('smokeB');doShake(3);
    fx2.push({k:'smoke',x,y:y-10,r:44,life:150+60*(p.st.cloud||0),max:150+60*(p.st.cloud||0),own:1,pid:p.pid??null});
    for(let i=0;i<30;i++)parts.push({x:x+rf(-10,10),y:y-rf(0,12),vx:rf(-2.2,2.2),vy:rf(-1.6,.2),g:-.01,life:rf(40,70),max:70,c:pick(['rgba(110,104,120,.55)','rgba(80,76,90,.6)','rgba(140,134,150,.45)']),s:rf(3,6),fric:.92});
    p.invis=Math.max(p.invis||0,180+60*(p.st.cloud||0));p.amb=1;
    for(const e of enemies)if(!e.dead&&!e.sleep&&!ET[e.k].isBoss&&Math.hypot(e.x+e.w/2-x,e.y+e.h/2-y)<56){e.stun=Math.max(e.stun,50);e.aggro=false;num(e.x+e.w/2,e.y-6,'?','#c9c2b2',1)}}
  if(p.t>=16)p.state='normal';
}
function rogueSmokeTick(a){
  a.life--;if(a.life<=0)a.dead=1;const q=a.life/a.max;
  if(tk%2===0)parts.push({x:a.x+rf(-a.r,a.r)*.8,y:a.y+rf(-a.r*.4,a.r*.3),vx:rf(-.2,.2),vy:-rf(.05,.3),g:0,life:50,max:50,c:`rgba(110,104,122,${.4*q})`,s:rf(4,7),fric:1});
  const own=ownerOf(a)||pl;/* the smoke is the thrower's, also when player 2 throws it */
  if(own.st.choke&&tk%30===0){const keep=pl;pl=own;try{for(const e of enemies)if(!e.dead&&!e.sleep&&Math.hypot((e.x+e.w/2-a.x)/a.r,(e.y+e.h/2-a.y)/(a.r*.6))<1)damageEnemy(e,Math.max(2,Math.round(baseDmg()*.3*own.st.spDmg)),0,0,{dot:1,c:'#9a90b0'})}finally{pl=keep}}
}
/* around the hero, drawn by drawPl: how long you stay hidden (a ring that empties, red for the last second), and how long until you can roll after a press that came too early */
function drawSelf(g,px,py){const p=pl;
  if(p.invis>0&&p.state!=='dead'){if(!(p.invM>=p.invis))p.invM=p.invis;const q=p.invis/p.invM,last=p.invis<60;g.save();g.lineCap='round';g.lineWidth=2.4;g.strokeStyle='rgba(10,8,16,.55)';g.beginPath();g.arc(px,py-13,19,0,6.283);g.stroke();
    g.lineWidth=1.3;g.strokeStyle=last?`rgba(255,120,110,${.65+.3*Math.sin(tk*.5)})`:'rgba(201,162,255,.9)';g.beginPath();g.arc(px,py-13,19,-Math.PI/2,-Math.PI/2+q*6.283);g.stroke();g.restore()}else p.invM=0;
  if(p.rno>0&&p.state!=='dead'){const a=Math.min(1,p.rno/8),q=clamp(1-p.rcd/(p.st.rollCd||1),0,1),w=20;g.save();g.globalAlpha=a;g.fillStyle='rgba(8,8,12,.85)';g.fillRect(px-w/2-1,py+3,w+2,4);g.fillStyle=q<1?'#e0605a':'#bfe8ff';g.fillRect(px-w/2,py+4,w*q,2);g.restore()}
}
function drawSmoke(g,a){const q=Math.min(1,a.life/50);g.save();for(let i=0;i<6;i++){const ox=Math.sin(tk*.02+i*1.9)*a.r*.55,oy=Math.cos(tk*.017+i*2.3)*a.r*.22-4,r=a.r*(.5+hr(i,7,2)*.35),gr=g.createRadialGradient(a.x+ox,a.y+oy,0,a.x+ox,a.y+oy,r);
  gr.addColorStop(0,`rgba(96,90,108,${.42*q})`);gr.addColorStop(1,'rgba(70,66,80,0)');g.fillStyle=gr;g.fillRect(a.x+ox-r,a.y+oy-r,r*2,r*2)}g.restore()}
Object.assign(SFX,{
 stab(){nz(.09,'bandpass',1400*vr(),3200,2,.22);tn('triangle',900*vr(),600,.05,.04)},
 smokeB(){nz(.12,'highpass',2000,1200,1,.25);nz(.8,'lowpass',900,150,1,.4,.05);tn('sine',120,60,.3,.15)},
 noRoll(){tn('triangle',150,95,.08,.07)},
 unseen(){nz(.5,'bandpass',800,300,3,.12);tn('sine',500,250,.4,.04)}
});
CARDS.push(
 {id:'gshade',n:'Shadowstep',t:'class',c:'rogue',d:'Every roll hides you for a second.',st:s=>{s.shadowstep=1}},
 {id:'gtoxin',n:'Toxin',t:'class',c:'rogue',d:'Your stabs poison foes, and +10% damage.',st:s=>{s.dmg+=.1}});
CARD.gshade=CARDS.at(-2);CARD.gtoxin=CARDS.at(-1);
