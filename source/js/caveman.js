/* Deepdelve: The Caveman. A heavy club, thrown boulders, a roar that scatters foes, and Rage: every hit given or taken
   makes the next one harder. (Class stats and the skill tree live with the others in state.js.) */
const CAVE={rageMax:6,ragePow:.03,rageHold:240,rageFade:40,   // stacks, damage per stack, frames before it fades, frames per lost stack
  rockDmg:1.75,rockR:26,rockWind:8,rockRec:24,                  // boulder: damage at full charge, blast radius, throw timing
  roarAt:14,roarEnd:34,roarR:88,roarDmg:1.3,roarStun:70};       // Primal Roar

/* club, club, overhead smash; [3] is the swing in the air */
const CSW=[
 {w:7,a:5,r:12,d:1.25,kb:2.6,lunge:1.5,reach:27,A:[2.9,2.9,4],B:[.95,.7,.5],L:[-.2,.35]},
 {w:6,a:5,r:12,d:1.35,kb:2.8,lunge:1.5,reach:27,A:[.2,.1,-.4],B:[2.6,2.9,3.2],L:[.2,-.12]},
 {w:12,a:5,r:20,d:2.5,kb:4.6,lunge:2.2,reach:33,big:1,A:[3.4,3.4,4.3],B:[.9,.55,.3],L:[-.35,.6]},
 {w:4,a:6,r:11,d:1.4,kb:2.6,lunge:0,reach:28,air:1,A:[3.3,3.2,4.1],B:[.5,.2,-.3],L:[-.25,.4]}];

/* ---------- Rage ---------- */
function rageUp(p,n){if(fam(p)!=='cave')return;n*=p.st.rageFast?2:1;const was=p.rage||0;p.rage=Math.min(CAVE.rageMax,was+n);p.rageT=CAVE.rageHold;
  if(p.rage===CAVE.rageMax&&was<CAVE.rageMax){num(p.x+5,p.y-16,'RAGE!','#ff7a4a',1.2);sfx('grunt');burst(p.x+5,p.y+8,'#ff6a3a',16,{sp:2,glow:1,g:-.05,life:26})}}
const rageMul=p=>p.rage?1+p.rage*(CAVE.ragePow+(p.st.rage||0)):1;
{const _h=hurtPlayer;hurtPlayer=function(d,fromX,trap){const p=pl,st=p.state,t=p.t,sw=fam(p)==='cave'&&st==='atk'?CSW[p.ci]:null,r=_h(d,fromX,trap);
  if(r===true&&fam(p)==='cave'&&p.state==='hurt'){rageUp(p,1);
    // Thick Skull: a smash on its way down doesn't stop for anybody
    if(sw&&sw.big&&p.st.skull&&t<sw.w+sw.a){p.state=st;p.t=t;p.vx*=.3;p.vy=0}}
  return r}}

/* ---------- the club ---------- */
function caveAttack(p){
  const sw=CSW[p.ci]||CSW[0],end=sw.w+sw.a+sw.r;
  if(p.t<sw.w)p.vx*=.6;
  else if(p.t<sw.w+sw.a){
    const x=p.x+5+p.face*22,y=p.y+p.h;
    if(p.t===sw.w){sfx(sw.big?'smash':'clubSw');p.vx=p.onGround?p.face*sw.lunge:p.vx*.6;
      if(sw.big&&p.onGround){doShake(5);burst(x,y,'#8a8278',18,{sp:2.8,up:1.1,life:24});rings.push({x,y:y-2,r:22,t:2,c:'220,200,170'});
        if(p.st.quake)caveQuake(p)}}
    const reach=sw.reach+p.wep,aa=p.aimA||0,rw=reach*(1-.3*Math.abs(Math.sin(aa)));
    const hb={x:p.face>0?p.x+p.w-4:p.x-rw+4,y:p.y-10+Math.sin(aa)*reach*.7-(sw.air?6:0),w:rw,h:p.h+14+(sw.air?14:0)+Math.max(0,-Math.sin(aa)*reach*.7)};
    for(const e of enemies)if(!e.dead&&!p.hitSet.has(e.id)&&ov(hb,e)&&meleeSees(p,e)){const first=!p.hitSet.size;p.hitSet.add(e.id);const cr=Math.random()<p.st.crit;
      const r=damageEnemy(e,Math.round(baseDmg()*sw.d*(cr?1.7:1)*rf(.9,1.1)),p.face,sw.kb,{big:sw.big,fin:sw.big,crit:cr,ang:p.face>0?aa:Math.PI-aa});
      if(r!=='blocked'){if(first)rageUp(p,1);if(p.st.axe&&!e.dead)addStatus(e,'bleed',1);
        if(sw.big&&first){sfx('bonk',e.x);num(e.x+e.w/2,e.y-18,'BONK','#ffd890',1.1)}}}
    for(const c of chests)if(!c.open&&ov(hb,c))openChest(c);
  }else if(p.t<end){p.vx*=.75;if(p.ab&&p.ci<2&&p.t>=sw.w+sw.a+1)startAttack(p.ci+1);else if(p.ab&&p.ci===3&&!p.onGround&&p.t>=sw.w+sw.a+3)startAttack(0)}
  else p.state='normal';
}
/* Ground Shaker: the smash runs on along the floor */
function caveQuake(p){const by=p.y+p.h;
  for(let i=1;i<=5;i++)burst(p.x+5+p.face*(22+i*13),by,'#a89e84',4,{sp:1.6,up:1.4,life:18+i*2});
  for(const e of enemies){if(e.dead||e.hide||p.hitSet.has(e.id))continue;const dx=(e.x+e.w/2-p.x-5)*p.face;
    if(dx>20&&dx<92+e.w/2&&Math.abs(e.y+e.h-by)<14&&meleeSees(p,e)){p.hitSet.add(e.id);damageEnemy(e,Math.round(baseDmg()*1.1),p.face,2.4,{big:1,ang:-Math.PI/2})}}}

/* ---------- hold attack: the boulder ---------- */
function hurlTick(p){p.vx*=.8;
  if(p.t===CAVE.rockWind){const q=p.chQ||0,ma=aimFor(p),s=4.2+q*1.4,x=p.x+5+p.face*6,y=p.y-4;sfx('heave');p.vx=-p.face*.8;
    // aimed by hand, or lobbed to land on the nearest foe ahead
    let vx=s,vy=-1.9;if(ma!==null){const a=clamp(ma,-1.1,.9);vx=Math.cos(a)*s;vy=Math.sin(a)*s-1.2;
      // with a mouse the throw is worked out so the boulder comes down on the cursor (it fell short of anything far away)
      if(!padAim&&mouseAiming()){const dx=Math.max(24,(mouse.sx+cam.x-x)*p.face);vx=clamp(dx/34,s*.8,s*1.1);const T=dx/vx;vy=clamp((mouse.sy+cam.y-y)/T-.085*T,-6,4)}}
    else if(aimMul()){let bd=60+q*150;for(const e of enemies){if(e.dead||e.hide)continue;const dx=(e.x+e.w/2-x)*p.face,dy=e.y+e.h*.5-y;if(dx<6||dx>bd||Math.abs(dy)>80)continue;bd=dx;const T=Math.max(6,(dx+(e.vx||0)*p.face*dx/s)/s);vy=clamp(dy/T-.085*T,-5,3)}}
    wproj.push({k:'rock',pid:p.pid,x,y,vx:vx*p.face,vy,d:baseDmg()*CAVE.rockDmg*(.6+.4*q)*(p.st.boulder?1.4:1),r:CAVE.rockR*(p.st.boulder?1.5:1),life:150,rot:0})}
  if(p.t>=CAVE.rockRec)p.state='normal'}
/* one step of a flying boulder. Damage belongs to whoever threw it, so friends and duels work too */
function rockTick(a){
  a.vy+=.17;a.rot+=.16*Math.sign(a.vx||1);
  if(a.hot&&tk%2===0)parts.push({x:a.x+rf(-2,2),y:a.y-3,vx:0,vy:-.5,g:0,life:16,max:16,c:pick(['#ffb04a','#ff7a2a']),s:1.4,glow:1,fric:1});
  const own=PLAYERS.length&&a.pid!=null&&PLAYERS.find(p=>p.pid===a.pid)||pl,keep=pl,box={x:a.x-5,y:a.y-5,w:10,h:10};
  const foe=e=>!e.dead&&!e.hide&&!(e.k==='duelist'&&(!PLAYERS[e.hero]||PLAYERS[e.hero].state==='dead'||PLAYERS[e.hero].spec||teamOf(PLAYERS[e.hero])===teamOf(own)));
  let hit=a.life<=0||solid(Math.floor(a.x/TS),Math.floor(a.y/TS))||a.vy>0&&tAt(Math.floor(a.x/TS),Math.floor((a.y+4)/TS))===2;
  if(!hit)for(const e of enemies)if(foe(e)&&ov(box,e)){hit=true;break}
  if(!hit)for(const c of chests)if(!c.open&&ov(box,c)){hit=true;break}
  if(!hit)return;
  a.dead=1;sfx('rockHit',a.x);doShake(5);rings.push({x:a.x,y:a.y,r:a.r,t:0,c:a.hot?'255,150,70':'220,205,180'});
  burst(a.x,a.y,'#8a8278',16,{sp:2.8,up:1,life:30});burst(a.x,a.y,a.hot?'#ff8a3a':'#b8ae9a',8,{sp:2,up:.8,life:22,glow:a.hot?1:0});
  pl=own;try{let any=0;
    for(const e of [...enemies])if(foe(e)&&Math.hypot(clamp(a.x,e.x,e.x+e.w)-a.x,clamp(a.y,e.y,e.y+e.h)-a.y)<a.r){const cr=Math.random()<own.st.crit;
      const r=damageEnemy(e,Math.round(a.d*(cr?1.7:1)*rf(.9,1.1)),Math.sign(e.x+e.w/2-a.x)||Math.sign(a.vx)||1,3.4,{big:1,heavy:1,ranged:1,crit:cr});
      if(r!=='blocked'){any=1;if(a.hot&&!e.dead)addStatus(e,'burn',2)}}
    if(any)rageUp(own,1);
    const b={x:a.x-a.r*.6,y:a.y-a.r*.6,w:a.r*1.2,h:a.r*1.2};for(const c of [...chests])if(!c.open&&ov(b,c))openChest(c)}
  finally{pl=keep}
}

/* ---------- special: Primal Roar ---------- */
function bellowTick(p){p.vx*=.8;
  if(p.t===CAVE.roarAt){const x=p.x+5,y=p.y+10,R=CAVE.roarR;sfx('bellow');doShake(8);let n=0;
    for(const r of[R*.5,R*.8,R])rings.push({x,y,r,t:0,c:'255,190,120'});burst(x,y,'#ffd8a0',26,{sp:4.5,g:0,up:0,glow:1,life:16,streak:1});num(x,p.y-18,pick(['UNGA!','RAAH!','BUNGA!']),'#ffb070',1.4);
    for(const a of proj)if(!a.own&&!a.dead&&Math.hypot(a.x-x,a.y-y)<R){a.dead=1;burst(a.x,a.y,'#ffd8a0',5,{sp:1.6,life:12})}
    for(const e of enemies){if(e.dead||e.hide)continue;const dx=e.x+e.w/2-x,dy=e.y+e.h/2-y;if(Math.hypot(dx,dy)>R+e.w/2)continue;
      const dir=Math.sign(dx)||p.face,r=damageEnemy(e,Math.round(baseDmg()*CAVE.roarDmg*p.st.spDmg),dir,5,{big:1,ang:dir>0?0:Math.PI});if(r==='blocked'||r===false)continue;n++;
      if(e.dead||e.k==='duelist')continue;const B=ET[e.k].isBoss||e.mini;if(!B&&!e.nostun)e.stun=Math.max(e.stun||0,CAVE.roarStun);
      initPoise(e);if(!(e.stag>0)){e.poise-=e.pmax*(B?.14:e.k==='ogre'?1:.5);/* a roar staggers an ogre outright: stun alone only paused its wind-up and the smash still came */e.pT=0;if(e.poise<=0)breakPoise(e,dir)}
      if(!B&&!e.nostun)e.vx=dir*Math.min(9,5*FEEL.kbBurst*wtOf(e)*(1-(ET[e.k].res||0)))/* breaking its poise used to pin the foe on the spot instead of throwing it back */}
    rageUp(p,3);if(p.st.feast&&n&&p.hp>0){const h=Math.max(1,Math.round(p.max*.04*Math.min(n,4)));p.hp=Math.min(p.max,p.hp+h);num(x,p.y-28,'+'+h,'#7dff8a',1)}
    if(p.st.meteor)for(let i=0;i<3;i++){const mx=x+p.face*(26+i*30),c=Math.floor(mx/TS);let r=Math.floor(p.y/TS);while(r>1&&!solid(c,r-1)&&p.y-r*TS<190)r--;
      if(!solid(c,r))wproj.push({k:'rock',pid:p.pid,hot:1,x:mx,y:r*TS+8,vx:p.face*.4,vy:1+i*.4,d:baseDmg()*1.3,r:CAVE.rockR*(p.st.boulder?1.5:1),life:170,rot:i})}}
  if(p.t>=CAVE.roarEnd)p.state='normal'}

{const _up=updatePlayer;updatePlayer=function(){_up();const p=pl;if(!p||fam(p)!=='cave'||p.state==='dead')return;
  if(p.state==='bellow')bellowTick(p);else if(p.state==='hurl')hurlTick(p);
  if(p.rage>0){if(p.rageT>0)p.rageT--;else{p.rage--;p.rageT=CAVE.rageFade}
    if(p.rage===CAVE.rageMax&&tk%5===0)burst(p.x+5+rf(-5,5),p.y+rf(2,20),'#ff7a3a',1,{sp:.4,up:.7,g:-.04,glow:1,life:18})}}}

/* ---------- art: clubs get meaner with every upgrade ---------- */
const CWT=[
 {c:['#4a3018','#7a5430','#4a3018']},
 {c:['#4f3119','#8a6236','#5a3c20'],knot:1},
 {c:['#a89e84','#e6dcc0','#a89e84'],bone:1},
 {c:['#4a4c52','#8a8e96','#54565e'],stone:1},
 {c:['#3a1c12','#7a3018','#2e140c'],stone:1,glow:'255,120,40'},
 {c:['#1a2040','#5a6ab0','#1a2040'],stone:1,glow:'140,180,255'}];
function club(g,st,k=1){g.save();g.scale(k,k);
  if(st.glow&&!TINT){g.globalCompositeOperation='lighter';const gr=g.createRadialGradient(0,12,0,0,12,9);gr.addColorStop(0,`rgba(${st.glow},${.4+Math.sin(tk*.15)*.1})`);gr.addColorStop(1,`rgba(${st.glow},0)`);g.fillStyle=gr;g.fillRect(-9,3,18,18);g.globalCompositeOperation='source-over'}
  if(st.stone){limb(g,[[0,-4],[0,12]],1.5,'#5a3c20');g.beginPath();g.moveTo(-4,8.4);g.lineTo(-4.6,13);g.lineTo(-2.4,16.4);g.lineTo(2.6,16);g.lineTo(4.6,12);g.lineTo(3.6,8);g.closePath();shape(g,lg(g,-4.6,0,4.6,0,...st.c),1);
    g.strokeStyle=C('#c9b48a');g.lineWidth=.7;g.beginPath();g.moveTo(-3.6,9.6);g.lineTo(3.4,13.6);g.moveTo(3.6,9.4);g.lineTo(-3.8,13.4);g.stroke();
    if(st.glow&&!TINT){g.strokeStyle=`rgba(${st.glow},.95)`;g.lineWidth=.5;g.beginPath();g.moveTo(-2,15);g.lineTo(-.4,12.6);g.lineTo(1.6,15.2);g.stroke()}}
  else if(st.bone){limb(g,[[0,-4],[0,13]],1.7,'#d8cfb8');for(const x of[-2,2]){el(g,x,15,2.5,2.3);shape(g,lg(g,-4,0,4,0,...st.c),1)}}
  else{g.beginPath();g.moveTo(-.9,-4);g.lineTo(-2.4,7);g.quadraticCurveTo(-4,15,-1,16.8);g.quadraticCurveTo(3.4,17.4,3.4,12);g.quadraticCurveTo(2.8,6,.9,-4);g.closePath();shape(g,lg(g,-3,0,3,0,...st.c),1);
    if(!TINT){g.strokeStyle='rgba(30,18,8,.5)';g.lineWidth=.4;g.beginPath();g.moveTo(-.8,4);g.lineTo(-1.2,14);g.moveTo(1.2,6);g.lineTo(1.4,12);g.stroke()}
    if(st.knot)for(const[x,y]of[[-3.2,10],[3.2,8],[2.6,14]]){el(g,x,y,1.2,1.1);shape(g,C('#6a4826'),.6)}}
  g.restore()}
function rockArt(g,r,hot){g.beginPath();for(let i=0;i<8;i++){const a=i*.785,q=r*(.82+.2*((i*37%10)/10));g[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}g.closePath();
  shape(g,hot?lg(g,0,-r,0,r,'#ff9a4a','#5a2414'):lg(g,0,-r,0,r,'#a39a8a','#5a544c'),1);
  if(!TINT){g.strokeStyle='rgba(30,26,22,.55)';g.lineWidth=.5;g.beginPath();g.moveTo(-r*.5,-r*.2);g.lineTo(0,r*.1);g.lineTo(r*.2,r*.6);g.stroke()}}
const SKIN='#b98a62',SKIN2='#8f6544';
RIG.cave={th:6,sh:5.9,tor:9,hr:3.5,hsc:.9,ua:4.9,la:4.7,lw:3.3,aw:3.1,legF:SKIN,legB:SKIN2,armF:SKIN,armB:SKIN2,boot:'#6a4a30',
 handB(g,J,P){if(!P.rock)return;g.save();g.translate(J.hB[0]+1,J.hB[1]-4);rockArt(g,5.4);g.restore()},
 torso(g,J){inT(g,J,()=>{
   g.beginPath();g.moveTo(-4.4,1);g.lineTo(-5.2,-7.4);g.quadraticCurveTo(0,-10.4,5.2,-7.6);g.lineTo(4.4,1);g.closePath();shape(g,lg(g,-5,0,5,0,SKIN2,'#c99a70',SKIN),1);
   if(!TINT){g.strokeStyle='rgba(70,40,20,.5)';g.lineWidth=.5;g.beginPath();g.moveTo(.6,-6.4);g.lineTo(.8,-2);g.moveTo(2,-5.6);g.quadraticCurveTo(3.4,-4.6,4,-5.4);g.stroke()}
   // one-shoulder fur with a ragged hem
   g.beginPath();g.moveTo(-5.4,-7.8);g.lineTo(-1.6,-9);g.lineTo(4.8,-1.4);g.lineTo(5,3);g.lineTo(3.4,5.4);g.lineTo(2,3.4);g.lineTo(.4,5.8);g.lineTo(-1.2,3.6);g.lineTo(-3,5.4);g.lineTo(-4.8,2.8);g.closePath();shape(g,lg(g,-5,0,5,0,'#6a4420','#a8743a','#7a5028'),1);
   if(!TINT){g.fillStyle='rgba(50,28,10,.7)';for(const[x,y,r]of[[-3.4,-5.4,.9],[-1.4,-3,1],[-3.2,0,.9],[1.4,0,1],[3,2.2,.8],[-.8,2.4,.7]]){g.beginPath();g.ellipse(x,y,r,r*.7,.5,0,6.283);g.fill()}}
   g.fillStyle=C('#d8cfb8');g.beginPath();g.moveTo(-5.4,-8.2);g.lineTo(-2.6,-9.6);g.lineTo(-3.4,-7);g.closePath();g.fill()})},
 head(g,J){inH(g,J,()=>{
   // hair behind, face, heavy brow, big beard, bone through the topknot
   g.beginPath();g.moveTo(2.6,-4.6);g.lineTo(.4,-6.8);g.lineTo(-.8,-5);g.lineTo(-3.6,-6.4);g.lineTo(-3.8,-3.8);g.lineTo(-6.2,-3.4);g.lineTo(-4.8,-.6);g.lineTo(-6.4,1.8);g.lineTo(-4,2.4);g.lineTo(-4.2,5);g.lineTo(0,3);g.closePath();shape(g,lg(g,0,-6,0,5,'#3e2616','#24150c'),1);
   el(g,1,.2,3.7,3.7);shape(g,lg(g,0,-4,0,4,'#c99a70','#9a6e4a'),1);
   g.beginPath();g.moveTo(-1.2,1.4);g.lineTo(4.8,1.6);g.lineTo(4.6,4.4);g.lineTo(3.2,6.6);g.lineTo(2,5.2);g.lineTo(.6,6.8);g.lineTo(-1.4,4.6);g.closePath();shape(g,lg(g,0,1,0,7,'#4a2e1a','#2a180e'),.9);
   g.fillStyle=C('#c08a64');el(g,4.6,.6,1.2,1);g.fill();
   g.fillStyle=C('#2a180e');g.beginPath();g.moveTo(.6,-1.9);g.lineTo(4.9,-1.3);g.lineTo(4.7,-.3);g.lineTo(.6,-.8);g.closePath();g.fill();
   if(!TINT){const mad=pl&&fam(pl)==='cave'&&pl.rage>=CAVE.rageMax;g.fillStyle=mad?'#ff5a2a':'#f4ead6';g.fillRect(1.8,-.5,.9,.8);g.fillRect(3.4,-.4,.8,.8);if(!mad){g.fillStyle='#1a100a';g.fillRect(2.3,-.4,.4,.6);g.fillRect(3.8,-.3,.4,.6)}}
   limb(g,[[-3.4,-6.8],[2.4,-5.4]],.8,'#e6dcc0');for(const[x,y]of[[-3.8,-7.2],[-3.7,-6.3],[2.8,-5.8],[2.7,-4.9]]){el(g,x,y,.8,.7);g.fillStyle=C('#e6dcc0');g.fill()}})},
 wpn(g,J,P){inW(g,J.hF,P.wpn??3.6,()=>club(g,CWT[WT]||CWT[0]))}};
CAPE.cave=['#5a3c20','#2e1c10',6,3.6];

{const _hp=heroPose;heroPose=function(p,al){const P=_hp(p,al);if(fam(p)!=='cave')return P;const st=p.state,t=p.t+al,R=[.3,1.25,2.55];
  if(st==='normal'||st==='atk'){if(p.onGround&&Math.abs(p.vx)>.3){P.au1=R[0]+Math.sin(p.run||0)*.12;P.al1=R[1];P.wpn=R[2];P.lean+=.1}else{[P.au1,P.al1,P.wpn]=R;if(p.onGround){P.lt1+=.1;P.lt2-=.1;P.bob+=.5}}}
  if(st==='atk'){const s=CSW[p.ci]||CSW[0],th=p.aimA||0;let v;
    if(t<s.w){const q=ease(t/s.w);v=mix(R,s.A,q);P.lean=s.L[0]*q}
    else if(t<s.w+s.a){const q=eOut((t-s.w)/s.a);v=mix(s.A,s.B,q);P.lean=lerp(s.L[0],s.L[1],q)}
    else{const q=clamp((t-s.w-s.a)/s.r,0,1),k=q<.5?0:ease((q-.5)/.5);v=mix(s.B,R,k);P.lean=s.L[1]*(1-k)}
    [P.au1,P.al1,P.wpn]=v;P.au1-=th;P.al1-=th;P.wpn-=th;P.au2=s.big?P.au1-.15:-.7;P.al2=s.big?P.al1:-.2;if(p.onGround){P.lt1=.55;P.ls1=.25;P.lt2=-.5;P.ls2=-.15}}
  if(st==='hurl'){const w=CAVE.rockWind,q=t<w?0:eOut(clamp((t-w)/4,0,1));P.rock=t<w?1:0;P.au2=lerp(3.3,1.2,q);P.al2=lerp(3.4,1.4,q);P.au1=lerp(.2,-.5,q);P.al1=.4;P.wpn=.4;P.lean=lerp(-.3,.45,q);P.lt1=.6;P.ls1=.25;P.lt2=-.55;P.ls2=-.2}
  if(st==='bellow'){const a=CAVE.roarAt,q=t<a?ease(t/a):1-clamp((t-a-12)/8,0,1),sh=t>=a?Math.sin(tk*2)*.05:0;P.au1=t<a?lerp(.55,-.6,q):1.9*q+sh;P.al1=t<a?.6:2.2*q;P.au2=t<a?lerp(-.1,-.9,q):-1.9*q-sh;P.al2=t<a?-.2:-2.2*q;P.wpn=t<a?1:2.6;P.lean=t<a?.3*q:-.3*q;P.head=t<a?.2*q:-.45*q;P.lt1=.55;P.ls1=.1;P.lt2=-.55;P.ls2=-.1}
  return P}}

Object.assign(SFX,{
 clubSw(){nz(.2,'lowpass',1300,200,1,.34);tn('sine',150,70,.16,.1)},
 bonk(){tn('square',320,110,.12,.12);tn('sine',180,60,.2,.22);nz(.06,'lowpass',1800,400,1,.3)},
 grunt(){tn('sawtooth',130,85,.22,.12);nz(.18,'bandpass',500,260,3,.14)},
 heave(){tn('sawtooth',110,170,.16,.1);nz(.2,'lowpass',700,200,1,.22)},
 rockHit(){nz(.34,'lowpass',1400,90,1,.5);tn('sine',110,34,.3,.28)},
 bellow(){tn('sawtooth',95,150,.18,.2);tn('sawtooth',150,62,.7,.22,.14);tn('square',74,48,.7,.1,.14);nz(.75,'bandpass',700,220,2,.4,.08)}
});
CARDS.push(
 {id:'cboulder',n:'Bigger Rock',t:'class',c:'cave',r:'c',d:'Your boulders hit 40% harder and burst 50% wider.',st:s=>{s.boulder=1}},
 {id:'cmammoth',n:'Mammoth Heart',t:'class',c:'cave',r:'r',d:'Rage builds twice as fast, and +30 maximum health.',st:s=>{s.rageFast=1;s.hp+=30}},
 {id:'cmeteor',n:'Sky Fall Down',t:'class',c:'cave',r:'l',d:'Primal Roar calls down three burning rocks.',st:s=>{s.meteor=1}});
for(const c of CARDS.slice(-3))CARD[c.id]=c;
