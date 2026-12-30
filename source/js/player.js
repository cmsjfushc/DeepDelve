/* Deepdelve: The player: damage, attacks, rolls, specials and pickups. */
/* =========================== player =========================== */
/* ---------- Knight parry: raise the blade just before a blow lands to turn it aside ---------- */
let slowT=0,parryHint=0;const PW=FEEL.parryWin;
function startParry(){const p=pl;p.pb=0;if(held.L!==held.R&&(held.L||held.R))p.face=held.R?1:-1;p.state='parry';p.t=0;p.parried=0;p.vx*=.4;sfx('swing')}
function doParry(fromX){if(RS&&++RS.parries>=10)grant('parry');
  const p=pl,hx=p.x+5+p.face*9,hy=p.y+9;p.parried=1;p.rip=70;
  sfx('parry');padRumble(.35,100);flashW=Math.max(flashW,7);if(fxOn.slow())slowT=FEEL.parrySlow;hitstop(FEEL.stopParry);doShake(FEEL.shakeParry);
  burst(hx,hy,'#fff3c0',22,{sp:3,glow:1,life:18,g:.04,streak:1});burst(hx,hy,'#ffb04a',10,{sp:1.6,glow:1,life:24});
  rings.push({x:hx,y:hy,r:28,t:0,c:'255,236,190'});num(hx,p.y-10,'PARRY','#ffd890',1.2);
  let e=null,bd=1e9;for(const q of enemies)if(!q.dead&&!q.sleep&&!q.hide){const cx=q.x+q.w/2,d=Math.abs(cx-fromX)+Math.abs(cx-(p.x+5))*.3;if(Math.abs(cx-(p.x+5))<110&&d<bd){bd=d;e=q}}
  if(e){const T=ET[e.k];e.stun=T.isBoss?FEEL.parryStunBoss:FEEL.parryStunFoe;e.st='walk';e.t=0;e.cd=Math.max(e.cd||0,T.isBoss?70:90);e.hit=true;e.flash=10;e.vx=Math.sign(e.x+e.w/2-(p.x+5)||p.face)*(T.isBoss?1.2:3.2);
    num(e.x+e.w/2,e.y-6,'Staggered','#e6d6b4',.9);initPoise(e);if(!(e.stag>0)){e.poise-=e.pmax*FEEL.poiseParry;e.pT=0;if(e.poise<=0)breakPoise(e,Math.sign(e.x-p.x)||1)}}
  return 'parry';
}
/* armor takes its number off a blow, but never more than three quarters of it (stacked armor used to turn every blow into 1) */
const wound=(p,d)=>Math.max(1,Math.round(Math.max(d*.25,d-p.st.armor)));
function hurtPlayer(d,fromX,trap){
  const p=pl;if(!trap&&p.invis>0&&p.inv<=0&&p.state!=='roll'&&p.state!=='dead'){p.invis=0;p.amb=0;d=Math.round(d*.5);num(p.x+5,p.y-14,'Revealed','#c9c2b2',.9)}
  if(!trap&&redNow&&p.state==='parry'&&p.t<=PW*(p.st.parryX||1)&&!(p.redMsg>tk)){p.redMsg=tk+30;num(p.x+5,p.y-14,'Can\'t be parried','#ff6a5a',.9)}
  if(!trap&&!redNow&&p.state==='parry'&&(p.t<=PW*(p.st.parryX||1)||p.parried)&&(Math.sign(fromX-(p.x+5))===p.face||Math.abs(fromX-(p.x+5))<8))return doParry(fromX);if(!trap&&p.state==='roll'&&(p.inv<=0||p.st.blink)&&tk-(p.rollStart||0)<=FEEL.perfectWin&&!(p.pdT>tk))perfectDodge(p,fromX);
  if(p.inv>0||rollIF(p)||p.state==='dead'||p.state==='won')return false;
  d=wound(p,d*(p.st.taken||1));p.hp-=d;rsTaken(d);if(!trap)cardOnHurt(fromX);padRumble(.45,140);p.inv=FEEL.hurtIF;if(fxOn.flash())flashR=12;
  num(p.x+5,p.y-4,d,'#c23040',1.1);burst(p.x+5,p.y+10,'#6a0e16',14,{sp:2.6});splat(p.x+5,p.y+p.h-2,'#4a0a10',3);doShake(FEEL.shakeHurt);hitstop(FEEL.stopHurt);
  if(p.hp<=0&&p.st.sw&&!p.swUsed){p.hp=1;p.swUsed=true;p.inv=100;toast('Second Wind');burst(p.x+5,p.y+12,'#fff3c0',30,{sp:2.6,glow:1,life:40})}
  if(p.hp<=0){p.hp=0;p.state='dead';if(!trap&&!p.cause)p.cause=rsCause(fromX);p.t=0;p.vx=Math.sign(p.x-fromX||1)*2;p.vy=-3.5;hitstop(FEEL.stopDeath);doShake(FEEL.shakeDeath);burst(p.x+5,p.y+10,'#b3192c',40,{sp:3.5,life:50});return true}
  sfx('hurt');p.state='hurt';p.t=0;p.vx=Math.sign(p.x+5-fromX||1)*FEEL.hurtKbX;p.vy=-FEEL.hurtKbY;
  return true;
}
function startAttack(i){const p=pl;p.pb=0;p.atkAir=!p.onGround;if(p.invis>0&&!p.st.vanish)p.invis=0;p.state='atk';p.t=0;p.ci=i;p.ab=0;p.hitSet=new Set();p.shot=false;if(held.L||held.R)p.face=held.R?1:-1;if(fam(p)==='knight'||fam(p)==='rogue'||fam(p)==='cave'){const ma=aimFor(p);p.aimA=ma!==null?clamp(ma,-1.1,1.1):0}}
function startRoll(){
  const p=pl,hd=(held.R?1:0)-(held.L?1:0);if(hd)p.face=hd;/* you roll the way you hold, even out of a swing or a stagger facing the other way */p.rb=p.ab=0;p.rcd=Math.round(p.st.rollCd);p.rollStart=tk;if(p.st.shadowstep){p.invis=Math.max(p.invis||0,60);p.amb=1}
  if(p.st.blink){const d=p.face;let n=0;burst(p.x+5,p.y+13,'#ff9a4a',18,{sp:1.6,glow:1,life:24,g:-.02});
    for(;n<16;n++){p.x+=d*4;const tx=Math.floor((d>0?p.x+p.w:p.x)/TS);let hit=false;for(let ty=Math.floor(p.y/TS);ty<=Math.floor((p.y+p.h-1)/TS);ty++)if(solid(tx,ty))hit=true;if(hit){p.x-=d*4;break}
      if(n%2===0)ghosts.push({x:p.x,y:p.y,face:p.face,P:heroPose(p,0),life:14,c:p.cls==='necro'?'rgba(110,255,150,1)':'rgba(255,150,70,1)'})}
    p.px=p.x;p.inv=Math.max(p.inv,FEEL.blinkIF);p.state='roll';p.t=12;sfx('blink');burst(p.x+5,p.y+13,'#ffd28a',18,{sp:1.8,glow:1,life:24,g:-.02});return}
  p.state='roll';p.t=0;p.vx=p.face*FEEL.rollSpd;sfx('roll');burst(p.x+5,p.y+p.h,'#5b5566',5,{sp:1,up:.6,g:.05,life:16})
}
function startSpecial(){
  const p=pl;p.sb=0;p.scd=Math.round(p.st.spCd);p.t=0;p.hitSet=new Set();
  p.state={knight:'spin',ranger:'volley',pyro:'nova',rogue:'smoke',cave:'bellow'}[fam(p)];
  if(fam(p)==='knight')toast(CLS[p.cls].special);
}

function updatePlayer(){
  const p=pl,s=p.st;
  if(p.invis===1){p.amb=0;sfx('unseen')}
  /* a press made while you can't act on it yet waits for the moment you can (it used to run out first and do nothing): nearly anything
     while you reel from a blow, an attack during a swing, roll or parry, a flask during a swing or roll, a roll during a move you can't break off (Roar, Boulder, Nova...) */
  {const st=p.state,hurt=st==='hurt',atk=st==='atk',wait=k=>hurt?p[k]>5&&k!=='pb':k==='ab'?st==='roll'||st==='parry'||atk&&(fam(p)==='pyro'||atkPhase(p)!=='rec'):k==='fb'?st==='roll'||atk:k==='rb'&&p.rcd<=p.rb&&!canRoll(p)&&!/^(roll|dstab|dead|won|cine)$/.test(st);
  for(const k of['jb','ab','rb','fb','sb','pb'])if(p[k]>0&&!wait(k))p[k]--}
  for(const k of['rno','pcd','rip','rush','invis','inv','rcd','scd','drop','land','jsq','pogoT'])if(p[k]>0)p[k]--;
  p.t++;p.runP=p.run;
  if(p.state==='dead'){p.vx*=.92;p.vy=Math.min(p.vy+.3,6);moveEnt(p);if(p.t===80)endRun(false);capeTick();return}
  if(p.state==='won'){p.vx*=.8;p.vy=Math.min(p.vy+.3,6);moveEnt(p);capeTick();return}
  const dir=(held.R?1:0)-(held.L?1:0);
  if(p.state==='hurt'&&p.t>=FEEL.hurtStun)p.state='normal';
  if(p.state==='parry'){p.vx*=.8;if(p.t>=(p.parried?FEEL.parryHoldHit:FEEL.parryHold)){p.state='normal';if(!p.parried)p.pcd=FEEL.parryCd}}
  if(p.pb&&fam(p)==='knight'&&!p.pcd&&(p.state==='normal'||p.state==='atk'&&p.t>4||p.state==='spin'&&p.t>20))startParry();
  else if(p.pb===5&&fam(p)!=='knight'&&parryHint++<2)toast('Only the Knight and the Paladin can parry');
  if(p.state==='roll'&&p.ab&&p.t>=FEEL.rollLen-FEEL.rollAtkCancel){p.state='normal';p.vx=p.face*FEEL.rollExit}
  if(p.state==='roll'){p.vx=p.face*FEEL.rollSpd*(p.t<FEEL.rollFast?1:FEEL.rollSlow);if(p.t%3===0)ghosts.push({x:p.x,y:p.y,face:p.face,P:heroPose(p,0),life:rollIF(p)?14:7,c:rollIF(p)?'rgba(170,225,255,1)':'rgba(70,70,86,1)'});if(p.t>=FEEL.rollLen){p.state='normal';p.vx=p.face*FEEL.rollExit}}
  if(p.state==='drink'){p.vx*=.8;if(p.t===14){sfx('drink');const h=Math.round(p.max*.45*(p.st.flaskX||1));p.hp=Math.min(p.max,p.hp+h);num(p.x+5,p.y-4,'+'+h,'#7dff8a',1.1);burst(p.x+5,p.y+8,'#7dff8a',22,{sp:1.2,g:-.06,up:.5,glow:1,life:40})}if(p.t>=26)p.state='normal'}
  if(p.state==='atk')attackTick(p,dir);
  if(p.state==='dstab')dstabTick(p,dir);
  if(p.state==='smoke'){p.vx*=.8;rogueSpecial(p)}
  if(p.state==='spin'){const dur=s.cyclone?60:40;if(dir){p.face=dir;p.vx=appr(p.vx,dir*s.spd*.75,.3)}else p.vx*=.85;
    if(p.t%12===1)sfx('swing');
    if(p.t%8===1){const R=34;let hit=0;for(const c of chests)if(!c.open&&Math.hypot(c.x+c.w/2-(p.x+5),c.y+c.h/2-(p.y+13))<R+c.w/2)openChest(c);for(const e of enemies)if(!e.dead){const dx=e.x+e.w/2-(p.x+5),dy=e.y+e.h/2-(p.y+13);if(Math.hypot(dx,dy)<R+e.w/2&&meleeSees(p,e)){damageEnemy(e,Math.round(baseDmg()*.75*s.spDmg),Math.sign(dx)||1,1.6,{small:1});hit=1}}if(hit)doShake(2)}
    if(s.cyclone)for(const e of enemies)if(!e.dead&&(ET[e.k].res||0)<1){const dx=p.x+5-(e.x+e.w/2);if(Math.abs(dx)<90&&Math.abs(dx)>14)e.vx+=Math.sign(dx)*.22}
    if(p.t%4===0)burst(p.x+5,p.y+14,'#e8eef5',3,{sp:2.6,g:0,up:0,glow:1,life:10,streak:1});
    if(p.t>=dur)p.state='normal'}
  if(p.state==='volley'){p.vx*=.8;if(p.t<=10)volleyAim(p);if(p.t===10){sfx('bow');setTimeout(()=>sfx('bow'),60);const n=3+s.arrows,sp=6.4,wd=Math.min(.6,.1*(n-1));for(let i=0;i<n;i++){const a=(p.aimA||0)-wd/2+wd*i/Math.max(1,n-1);
      proj.push({k:'parrow',own:1,nx:p.x+5,ny:p.y+p.h,x:p.x+5+p.face*6-(p.face<0?10:0),y:p.y+8,w:10,h:2,vx:Math.cos(a)*sp*p.face,vy:Math.sin(a)*sp,g:.11,d:Math.round(baseDmg()*1.15*s.spDmg),pierce:s.pierce,hit:new Set(),life:160})}
      burst(p.x+5+p.face*Math.cos(p.aimA||0)*8,p.y+8+Math.sin(p.aimA||0)*8,'#fff3c0',8,{sp:1.6,glow:1,life:12,g:0})}
    if(p.t>=24)p.state='normal'}
  if(p.state==='nova'){p.vx*=.8;if(p.t===14){const R=62*s.radius;explode(p.x+5,p.y+14,R,Math.round(baseDmg()*2.4*s.spDmg),3.6,true);if(s.phoenix){const h=Math.round(p.max*.12);p.hp=Math.min(p.max,p.hp+h);num(p.x+5,p.y-6,'+'+h,'#7dff8a',1)}}if(p.t>=30)p.state='normal'}
  if(p.rb===5&&p.rcd>=5&&isMine(p)&&!ONL.replay){/* too early to be remembered: say so, at the hero's feet and on the Roll plate */p.rno=36;sfx('noRoll');padRumble(.15,40);const el=$('rl');el.classList.remove('ping');void el.offsetWidth;el.classList.add('ping')}
  if(p.rb&&p.rcd===0&&canRoll(p))startRoll();
  if(p.sb&&p.scd===0&&(p.state==='normal'||p.state==='atk'))startSpecial();
  else if(p.sb===5&&p.scd>0)toast(CLS[p.cls].special+' recharging');
  if(p.state==='atk'&&p.fb&&p.pot>0&&p.hp<p.max&&atkPhase(p)==='rec')p.state='normal';/* a flask cuts the end of a swing short */
  /* sprint: keep running one way for two thirds of a second and the hero breaks into a sprint, FEEL.sprint times as fast.
     A swing, a blow, turning round or a boss fight ends it; bumping into a step only slows it, so a jump carries straight on. Never in duels. */
  if(p.state!=='roll')p.spr=p.state==='normal'&&dir&&(!p.spr||dir===p.face)&&!(boss&&boss.aggro&&!boss.dead)&&!duelOn()?Math.min(p.hw?40:60,(p.spr||0)+1):0;
  if(p.state==='normal'){
    if(dir)p.face=dir;
    const du=duelOn(),spr=1+(FEEL.sprint-1)*clamp((p.spr-40)/20,0,1),run=s.spd*(p.rush>0?1.4:1);if(p.spr>=60&&tk%7===0&&!ONL.replay)ghosts.push({x:p.x,y:p.y,face:p.face,P:heroPose(p,0),life:6,c:'rgba(235,205,140,1)'});
    if(dir)p.vx=appr(p.vx,dir*(du?run:Math.min(run*FEEL.runX,FEEL.runMax)*spr),p.onGround?.34:.22);else p.vx=appr(p.vx,0,p.onGround?.42:Math.abs(p.vx)>s.spd?.3:.1);/* letting go in the air brakes a sprint, so it doesn't carry you into a pit */
    if(p.fb&&p.pot>0&&p.hp<p.max){p.pot--;if(RS){RS.flasks++;if(boss&&boss.aggro&&!boss.dead)RS.bossFlask=1}p.state='drink';p.t=0;p.fb=0;stsCleanse()}
    else if(p.ab&&!p.onGround&&held.D)startDstab(p);
    else if(p.ab)startAttack(0);
    else if(p.fb===3)toast(p.pot?'Already at full health':'No flasks left');
  }
  if(p.onGround){p.coy=FEEL.coyote;p.jumps=1;p.airDodge=1;p.airHops=0;if(p.state!=='roll')p.airRoll=0}else if(p.coy>0&&p.state!=='roll')p.coy--;
  const canJump=p.state==='normal'||p.state==='spin'||p.state==='charge'||p.state==='flame'||(p.state==='atk'&&atkPhase(p)!=='active')||(p.state==='roll'&&p.t>=FEEL.rollJumpCancel&&!p.st.blink);
  if(p.jb&&canJump){
    const fy=Math.floor((p.y+p.h+1)/TS),ft=[p.x,p.x+5,p.x+p.w-.01].map(x=>tAt(Math.floor(x/TS),fy)),onPlank=p.onGround&&ft.includes(2)&&!ft.some(t=>t===1||t===4||t===5);/* either foot on the plank is enough, so its ends work too */
    if(held.D&&onPlank){p.drop=10;p.jb=0;p.y+=1}
    else if(p.coy>0){sfx('jump');p.vy=-FEEL.jumpV;p.coy=0;p.jb=0;p.jsq=7;p.jumped=1;if(p.state==='atk'||p.state==='roll')p.state='normal';burst(p.x+5,p.y+p.h,'#6b6478',6,{sp:1.2,up:.3,g:.04,life:16})}
    else if(p.jumps>0){sfx('jump2');p.jumps--;p.vy=-FEEL.jump2V;p.jb=0;p.jsq=7;p.jumped=1;if(p.state==='atk'||p.state==='roll')p.state='normal';burst(p.x+5,p.y+p.h,'#9ad8ff',12,{sp:1.6,up:-.5,g:0,glow:1,life:16})}
  }
  if(p.jumped&&!held.J&&p.vy<-FEEL.jumpCutMin){p.vy*=FEEL.jumpCut;p.jumped=0}if(p.vy>=0)p.jumped=0;
  let g=p.vy<0?(held.J?FEEL.gUpHeld:FEEL.gUp):FEEL.gDown;if(p.state==='roll'&&p.airRoll)g*=FEEL.airRollGrav;
  if(Math.abs(p.vy)<.9&&held.J)g*=FEEL.apexHang;
  p.vy=Math.min(p.vy+g,FEEL.fallMax);
  
  const fallV=p.vy,wasG=p.onGround;
  moveEnt(p);
  /* landing cuts an air attack's recovery short, never the blow itself (one started just above the ground used to vanish) */
  if(p.onGround&&p.state==='atk'&&p.atkAir){if(atkPhase(p)==='rec'){p.state='normal';p.land=Math.max(p.land,4)}else if(fam(p)==='ranger'||fam(p)==='pyro')p.atkAir=false}
  if(!wasG&&p.onGround&&fallV>2.5){p.land=7;sfx('land');burst(p.x+5,p.y+p.h,'#6b6478',fallV>5?12:6,{sp:1.4,up:.4,g:.05,life:16})}
  if(p.onGround)p.run+=Math.abs(p.vx)*.2;
  {const sn=Math.floor((p.run-1.57)/Math.PI);if(sn!==p.stepN){p.stepN=sn;if(p.onGround&&Math.abs(p.vx)>.6&&p.state==='normal'){sfx('step');burst(p.x+5-p.face*3,p.y+p.h,'#5b5566',3,{sp:.5,up:.25,g:-.005,life:20,fric:.9})}}}
  if(p.onGround&&tk%8===0){const fy=Math.floor((p.y+p.h+1)/TS),rock=x=>tAt(Math.floor(x/TS),fy)===1;if(rock(p.x-TS)&&rock(p.x+p.w+TS)&&rock(p.x)&&rock(p.x+p.w))p.safe={x:p.x,y:p.y}}
  const sy=Math.floor((p.y+p.h-4)/TS);
  if(!(p.pogoT>0)&&(tAt(Math.floor((p.x+1)/TS),sy)===3||tAt(Math.floor((p.x+p.w-1)/TS),sy)===3)||p.y>LH*TS){
    // a pit costs a share of your health (no armor or roll helps) and puts you back on the last firm ground; it only kills if that was all you had
    const fell=p.y>LH*TS,cost=Math.max(1,Math.round(p.max*FEEL.pitDmg));if(p.state!=='dead'&&p.hp<=cost&&p.st.sw&&!p.swUsed){p.swUsed=true;p.hp=cost+1;toast('Second Wind')}
    if(p.state!=='dead'&&p.hp<=cost&&p.safe&&hasRelic('feather')&&!p.phx){featherRise();p.hp+=cost}
    if(p.state!=='dead'&&p.hp<=cost&&p.safe&&hasCard('l_phoenix')&&!p.phxUsed){phxRise();p.hp+=cost}
    if(p.state!=='dead'&&p.hp>cost&&p.safe){p.hp-=cost;rsTaken(cost);num(p.x+5,Math.min(p.y,(LH-3)*TS)-4,cost,'#c23040',1.2);sfx(fell?'fall':'impale');if(fxOn.flash())flashR=12;doShake(8);hitstop(6);padRumble(.5,160);
      if(!fell)burst(p.x+5,p.y+p.h-4,'#6a0e16',26,{sp:3,life:40});
      p.x=p.px=p.safe.x;p.y=p.py=p.safe.y-1;p.vx=p.vy=0;p.state='hurt';p.t=0;p.inv=Math.max(p.inv,FEEL.pitSafe);p.cape=mkChain(7,p.x,p.y+6,3.1);p.plume=mkChain(4,p.x,p.y-2,2.3);burst(p.x+5,p.y+14,'#9ad8ff',16,{sp:1.8,glow:1,g:0,life:22});capeTick();return}
    p.hp=0;p.state='dead';p.t=0;p.vx=0;p.vy=fell?0:-1.2;p.cause=fell?'Swallowed by the dark':'Impaled on the spikes';sfx(fell?'fall':'impale');
    flashR=12;stop=20;doShake(14);toast(fell?'Fallen':'Impaled');
    if(!fell){burst(p.x+5,p.y+p.h-4,'#6a0e16',44,{sp:3.4,life:50});splat(p.x+5,p.y+p.h-2,'#4a0a10',8)}
    capeTick();return;
  }
  if(door&&ov(p,door)&&mode==='play'&&p.state!=='dead')nextFloor();
  capeTick();
}
function capeTick(){
  const p=pl,J=rig(RIG[p.cls],heroPose(p,0)),f=p.face,bx=p.x+5,by=p.y+p.h;
  const ax=bx+f*(J.sB[0]-.6),ay=by+J.sB[1]+1;
  updChain(p.cape,ax,ay,-p.vx*.06-f*.05,.24,by-.5);
  if(fam(p)==='knight'){const hx=bx+f*(J.head[0]-1.6),hy=by+J.head[1]-4;updChain(p.plume,hx,hy,-p.vx*.08-f*.12,.12,by)}
}
function atkActiveEnd(p){if(fam(p)==='knight'){const s=KSW[p.ci];return s.w+s.a}if(fam(p)==='rogue'||fam(p)==='cave'){const s=curRSW(p);return s.w+s.a}return fam(p)==='ranger'?(p.shot?p.relT+1:0):FEEL.pyroCast+1}
/* attack phases for cancel rules: wind-up and recovery can be cancelled, the active frames commit you */
function atkPhase(p){if(fam(p)==='ranger')return p.shot&&p.t-p.relT<2?'active':p.shot?'rec':'wind';
  if(fam(p)==='pyro')return p.t<FEEL.pyroCast?'wind':p.t===FEEL.pyroCast?'active':'rec';
  const s=fam(p)==='knight'?KSW[p.ci]:curRSW(p);return p.t<s.w?'wind':p.t<s.w+s.a?'active':'rec'}
/* roll cancels: from standing, wind-ups and recoveries, late in a hurt stagger, and after a special's big moment */
function canRoll(p){const st=p.state,t=p.t;return st==='normal'||st==='atk'&&atkPhase(p)!=='active'||st==='hurt'&&t>6||st==='spin'&&t>10||st==='volley'&&t>10||st==='nova'&&t>14||st==='smoke'&&t>7||st==='bellow'&&t>20||st==='hurl'&&t>10||st==='drink'&&t>14||st==='charge'||st==='flame'||st==='cleave'&&t>FEEL.cleaveWind+5||st==='lunge'&&t>FEEL.lungeLen||(st==='kick'||st==='fburst')&&t>8}
const CHG=FEEL.bowCharge;// frames to fully draw the bow
// angle (radians, + is down) to the nearest living foe ahead within reach; 0 if none
// strongest-match foe near the aim line, for bow lock-on
/* no stone between two points: aim help never picks a foe behind a wall or under the floor */
function clearShot(x0,y0,x1,y1){const n=Math.ceil(Math.hypot(x1-x0,y1-y0)/8);for(let i=1;i<n;i++)if(solid(Math.floor((x0+(x1-x0)*i/n)/TS),Math.floor((y0+(y1-y0)*i/n)/TS)))return false;return true}
/* a parry's Riposte: the next blade blow, light, heavy or downward, is critical */
function ripUse(p,e){if(!(p.rip>0))return false;p.rip=0;num(e.x+e.w/2,e.y-12,'Riposte','#ffd890',1);return true}
/* a blade reaches a foe only if some line from the hero to it is clear of stone: swings used to go through a wall one tile thick */
function meleeSees(p,e){const x=p.x+5,ex=clamp(x,e.x+1,e.x+e.w-1);for(const y of[p.y+4,p.y+13,p.y+p.h-3])for(const ey of[e.y+2,e.y+e.h/2,e.y+e.h-2])if(clearShot(x,y,ex,ey))return true;return false}
function lockOn(p,a,range,cone){const sx=p.x+5,sy=p.y+9;let best=null,bs=1e9;for(const e of enemies){if(e.dead||e.hide)continue;const dx=(e.x+e.w/2-sx)*p.face;if(dx<4||dx>range)continue;const ea=Math.atan2(e.y+e.h*.5-sy,dx),df=Math.abs(ea-a);if(df>cone)continue;const sc=df*120+dx*.15;if(sc<bs&&clearShot(sx,sy,e.x+e.w/2,e.y+e.h*.5)){bs=sc;best={e,ea}}}return best}
/* the arc that drops a Volley on what you aim at: the cursor, the stick's direction, or else the nearest foe ahead (with neither, a high arc) */
function volleyAim(p){const ma=aimFor(p);let dx=0,dy=0;
  if(ma!==null){if(padAim){p.aimA=clamp(ma-.12,-1.45,1.45);return}dx=Math.max(8,(mouse.sx+cam.x-p.x-5)*p.face);dy=mouse.sy+cam.y-p.y-8}
  const lk=aimMul()?lockOn(p,ma!==null?ma:autoAim(p,360,1.25),360,ma!==null?.38:1.25):null;
  if(lk){dx=Math.max(4,(lk.e.x+lk.e.w/2-p.x-5)*p.face);dy=lk.e.y+lk.e.h*.4-p.y-8}else if(ma===null){p.aimA=-.32;return}
  const V=41,G=.11,k=V*V-G*(G*dx*dx-2*dy*V);p.aimA=clamp(k>0?-Math.atan((V-Math.sqrt(k))/(G*dx)):-.75,-1.45,1.45)}
function autoAim(p,range,max=.8){
  const am=aimMul();if(!am)return 0;range*=am<1?.6:1;const sx=p.x+5,sy=p.y+9;let best=0,bd=1e9;
  for(const e of enemies){if(e.dead||e.hide)continue;const dx=(e.x+e.w/2-sx)*p.face;if(dx<6||dx>range)continue;
    const dy=e.y+e.h*.55-sy,a=Math.atan2(dy,dx);if(Math.abs(a)>max)continue;const d=dx+Math.abs(dy)*1.6;if(d<bd&&clearShot(sx,sy,e.x+e.w/2,e.y+e.h*.55)){bd=d;best=a}}
  return clamp(best,-max,max);
}
function attackTick(p,dir){
  const s=p.st;if(fam(p)==='rogue')return rogueAttack(p,dir);if(fam(p)==='cave')return caveAttack(p);
  if(fam(p)==='knight'){
    const sw=KSW[p.ci],end=sw.w+sw.a+sw.r;
    if(p.t<sw.w)p.vx*=.6;
    else if(p.t<sw.w+sw.a){
      if(p.t===sw.w){sfx(sw.big?'swingBig':'swing');burst(p.x+5+p.face*6,p.y+p.h,'#6b6478',3,{sp:.8,up:.2,g:.02,life:14});p.vx=p.onGround?p.face*sw.lunge:p.vx*.5}
      const reach=sw.reach+(sw.big&&s.cleave?10:0)+p.wep,aa=p.aimA||0,rw=reach*(1-.3*Math.abs(Math.sin(aa)));
      const hb={x:p.face>0?p.x+p.w-4:p.x-rw+4,y:p.y-8-(sw.air?8:0)+Math.sin(aa)*reach*.7,w:rw,h:p.h+12+(sw.air?16:0)+Math.max(0,-Math.sin(aa)*reach*.7)};/* aimed up, a swing still catches a rat at your feet */
      for(const e of enemies)if(!e.dead&&!p.hitSet.has(e.id)&&ov(hb,e)&&meleeSees(p,e)){p.hitSet.add(e.id);const cr=ripUse(p,e)||Math.random()<s.crit;
        damageEnemy(e,Math.round(baseDmg()*sw.d*(sw.big&&s.cleave?1.4:1)*(cr?1.7:1)*rf(.9,1.1)),p.face,sw.kb*(sw.big?FEEL.finKb:1),{big:sw.big,fin:sw.big,crit:cr,ang:p.face>0?(aa||0):Math.PI-(aa||0)})}
      for(const c of chests)if(!c.open&&ov(hb,c))openChest(c);
      for(const a of proj)if(a.k==='arrow'&&!a.dead&&ov(hb,a)){a.dead=1;sfx('clang');burst(a.x,a.y,'#fff6c8',8,{sp:2,glow:1,life:14});num(a.x,a.y-6,'Parry','#fff6c8',.8)}
    }else if(p.t<end){p.vx*=.75;if(p.ab&&p.ci<2&&p.t>=sw.w+sw.a+1)startAttack(p.ci+1);else if(p.ab&&p.ci===3&&!p.onGround&&p.t>=sw.w+sw.a+3)startAttack(0)}
    else p.state='normal';
  }
  if(fam(p)==='ranger'){
    // tap to loose a quick arrow, hold to draw a charged shot; arrows aim at the nearest foe ahead, low or high
    if(!p.shot){
      p.vx=p.onGround?appr(p.vx,dir*s.spd*.35,.3):p.vx*.97;
      {const ma=aimFor(p);if(ma!==null)p.aimA=ma;else{if(dir)p.face=dir;p.aimA=lerp(p.aimA||0,autoAim(p,360,1.25),.35)}
       const lk=aimMul()?lockOn(p,p.aimA,380*aimMul(),(ma!==null?.38:.9)*aimMul()):null;p.lock=lk?lk.e.id:0;if(lk)p.aimA=lerp(p.aimA,lk.ea,(ma!==null?.75:1)*aimMul())}
      if(p.t===3)sfx('draw');
      if(p.t===CHG){sfx('ready');burst(p.x+5+p.face*9,p.y+9,'#ffe6a8',10,{sp:1.4,glow:1,life:14,g:0})}
      const AWp=altAs(p),mt=AWp==='xbow'?20:AWp==='short'?3:7;
      if(p.t>=mt&&(AWp==='xbow'||AWp==='short'||!held.A||p.t>=120)){
        const q=AWp==='xbow'?1:AWp==='short'?0:clamp((p.t-7)/(CHG-7),0,1),full=q>=1,a=p.aimA,sp=AWp==='short'?8.5:7+3.5*q,cr=!!p.pdCrit||Math.random()<s.crit+(full?.15:0);p.pdCrit=0;
        const tx=p.x+5+p.face*Math.cos(a)*13;/* the tip starts on the line from the hero to the cursor; nx is where the bow is, so a foe pressed up against you is hit too (first step in updProj) */
        const ty=p.y+9+Math.sin(a)*13,shut=solid(Math.floor(tx/TS),Math.floor(ty/TS))||!clearShot(p.x+5,p.y+9,tx,ty);/* bow against a wall: the arrow used to start on the far side */
        proj.push({k:'parrow',own:1,nx:shut?null:p.x+5,ny:a>-.5?p.y+p.h:p.y+16,x:shut?p.x:p.face>0?tx-10:tx,y:p.y+6+Math.sin(a)*13,w:10,h:6,vx:Math.cos(a)*sp*p.face,vy:Math.sin(a)*sp,g:0,
          d:Math.round(baseDmg()*(1+1.3*q)*(AWp==='short'?.8:1)*(cr?1.7:1)*rf(.9,1.1)),crit:cr,pierce:s.pierce+(full?FEEL.fullPierce:0)+(AWp==='xbow'?2:0),hit:new Set(),life:120,pow:q,tgt:p.lock,wp:p.alt==='hjav'?1:p.alt==='hsling'?2:0});
        sfx(full?'bowFull':'bow');burst(p.x+5+p.face*Math.cos(a)*10,p.y+9+Math.sin(a)*10,full?'#ffd890':'#fff3c0',full?12:4,{sp:full?2:1,glow:1,life:10,g:0,streak:full?1:0});muzzle(p.x+5+p.face*Math.cos(a)*11,p.y+9+Math.sin(a)*11,p.face>0?a:Math.PI-a,full?'255,210,130':'255,240,200',full);
        p.vx-=p.face*(.6+1.6*q);if(full)doShake(2.5);if(!p.onGround&&(p.airHops||0)<2){p.vy=Math.min(p.vy,-FEEL.airShotHop);p.airHops=(p.airHops||0)+1}
        if(p.t>14)p.ab=0;/* that press was the draw, not another shot */p.shot=true;p.relT=p.t;
      }
    }else{const w=altAs(p),qk=w==='xbow'||w==='short';/* these have nothing to draw, so holding attack keeps shooting (quick taps with the light ones are still faster) */
      if(p.t-p.relT>=(w==='xbow'?22:w==='short'?held.A&&p.t-p.relT<9&&!p.ab?99:7:9)){p.state='normal';if(qk&&held.A&&!p.ab)p.ab=2}}
  }
  if(fam(p)==='pyro'){
    p.vx*=p.onGround?.8:.97;
    if(p.t<=FEEL.pyroCast){const ma=aimFor(p);p.aimA=ma!==null?ma:p.onGround?lerp(p.aimA||0,autoAim(p,260),.35):autoAim(p,260)||FEEL.pyroAirAim}/* in the air: at a foe ahead, else down */
    if(p.t===FEEL.pyroCast&&!p.onGround&&(p.airHops||0)<2){p.vy=Math.min(p.vy,-FEEL.pyroAirHop);p.airHops=(p.airHops||0)+1}
    if(p.t===FEEL.pyroCast&&/^(frost|storm)$/.test(altAs(p))){const cr=Math.random()<s.crit;altCast(p,p.aimA,cr);burst(p.x+5+p.face*12,p.y+8,p.alt==='frost'?'#bfe8ff':p.alt==='storm'?'#c8b8ff':'#e8f0d8',8,{sp:1.4,glow:1,life:12,g:0})}
    else if(p.t===FEEL.pyroCast){sfx('cast');const cr=Math.random()<s.crit,a=p.aimA;proj.push({k:'bolt',own:1,x:p.x+5+p.face*10,y:p.y+8,w:7,h:7,vx:Math.cos(a)*4.6*p.face,vy:Math.sin(a)*4.6,g:0,d:Math.round(baseDmg()*(cr?1.7:1)*rf(.9,1.1)),crit:cr,life:80,soul:p.cls==='necro'?1:0});burst(p.x+5+p.face*12,p.y+8,p.cls==='necro'?'#7dff9a':'#ffb04a',8,{sp:1.4,glow:1,life:12,g:0});muzzle(p.x+5+p.face*12,p.y+8,p.face>0?a:Math.PI-a,'255,150,50',cr)}
    if(p.t>=FEEL.pyroEnd)p.state='normal';
  }
}
function explode(x,y,R,d,kb,big,ranged){
  for(const e of enemies)if(!e.dead){const dx=e.x+e.w/2-x,dy=e.y+e.h/2-y,dist=Math.hypot(dx,dy);if(dist<R+e.w/2){/* a blast does not pass through walls (one that starts inside stone still hits) */if(!solid(Math.floor(x/TS),Math.floor(y/TS))&&!clearShot(x,y,e.x+e.w/2,e.y+e.h/2)&&!clearShot(x,y-10,e.x+e.w/2,e.y+3))continue;const cr=Math.random()<pl.st.crit;if(damageEnemy(e,Math.round(d*(cr?1.7:1)*(1-.35*dist/(R+e.w))),Math.sign(dx)||1,kb,{crit:cr,big,small:!big,ranged})==='blocked')continue;if(pl.st.burn&&!e.dead)addStatus(e,'burn',1)}}
  for(const c of chests)if(!c.open&&Math.hypot(c.x+8-x,c.y+5-y)<R)openChest(c);
  burst(x,y,'#ffb04a',big?50:22,{sp:big?4:2.6,glow:1,life:big?34:24,g:-.02});burst(x,y,'#ff5a2a',big?30:12,{sp:big?3:2,glow:1,life:28,g:-.03});burst(x,y,'#3a3036',big?20:8,{sp:1.4,life:40,g:-.04});
  rings.push({x,y,r:R,t:0,c:big?'255,150,60':'255,170,90'});doShake(big?8:4);hitstop(big?FEEL.stopHeavy:FEEL.stopSmall);sfx(big?'boomBig':'boom',x);
}
let rings=[],decals=[];
/* blood that pools on the floor beneath a wound */
function splat(x,y,c,n){if(!c||c==='#3e6670')return;let ty=Math.floor(y/TS);for(let i=0;i<8&&!standable(Math.floor(x/TS),ty);i++)ty++;if(!standable(Math.floor(x/TS),ty))return;const gy=ty*TS;for(let i=0;i<n;i++)decals.push({x:x+rf(-7,7)*Math.min(1,n/4),y:gy+rf(-.2,.6),rx:rf(1,3.4),ry:rf(.35,.8),c,a:rf(.55,.85)});if(decals.length>260)decals.splice(0,decals.length-260)}

function damageEnemy(e,d,dir,kb,o={}){
  if(!o.dot&&pl.st.exec&&e.hp<e.max*.3)d=Math.round(d*1.6);
  if(!o.dot){const r=tryBlock(e,d,dir,o);if(r<0)return 'blocked';d=r}
  rsDealt(Math.min(d,Math.max(0,e.hp)));e.hp-=d;e.flash=FEEL.hitFlash;
  const res=ET[e.k].res||0;
  if(!o.dot){e.vx=dir*kb*(1-res)*FEEL.kbBurst*wtOf(e);if(!ET[e.k].fly&&res<1)e.vy=-FEEL.kbLift*(1-res);if(ET[e.k].fly)e.vy-=FEEL.kbLiftFly*(1-res);
    if(res<.5&&e.st!=='swoop'&&!e.nostun){e.stun=o.big?FEEL.stunHeavy:FEEL.stunLight;if(e.st!=='walk'){e.st='walk';e.t=0;e.cd=Math.max(e.cd,30)}}}
  e.aggro=true;
  const cx=e.x+e.w/2,cy=e.y+e.h/2;
  num(cx,e.y-4,d,o.dot?o.c||'#ff9a4a':o.back?'#c9a2ff':o.crit?'#ffcf5a':o.fin?'#ffe6b0':o.weak?'#7fd3ff':'#ffffff',o.crit?1.7:o.back||o.fin?1.5:o.big?1.3:o.dot?.85:1);
  if(!o.dot){playHit(e,o,cx);impactFx(e,d,dir,o)}
  if(e.hp<=0)killEnemy(e);
}
function killEnemy(e){
  if(e.dead)return;if(ONKILL[e.k]&&ONKILL[e.k](e)===false)return;
  e.dead=true;e.dt=0;pl.kills++;const IB=ET[e.k].isBoss;sfx(IB?'boomBig':'kill',e.x);
  const cx=e.x+e.w/2,cy=e.y+e.h/2;
  burst(cx,cy,ET[e.k].blood,IB?90:32,{sp:IB?5:3.4,life:46});splat(cx,e.y+e.h-2,ET[e.k].blood,IB?16:8);
  burst(cx,cy,'#fff3c0',IB?40:8,{sp:3,glow:1,life:20,g:0,streak:1});killFx(e);
  dropCoins(cx,e.y,ET[e.k].gold);
  hitstop(IB?FEEL.stopBossKill:FEEL.stopKill);doShake(IB?FEEL.shakeBossKill:FEEL.shakeKill);
  if(pl.st.life){pl.hp=Math.min(pl.max,pl.hp+pl.st.life);num(pl.x+5,pl.y-6,'+'+pl.st.life,'#7dff8a',.8)}
  gainXp(ET[e.k].xp);cardOnKill(e);rsKill(e);
  if(IB){bossDefeated(e);if(e.k==='boss')pickups.push({x:cx-5,y:e.y,w:10,h:10,vy:-3,k:'amulet',t:0})}
}
function gainXp(n){
  const p=pl;p.xp+=n;
  while(p.xp>=need(p.lvl)){p.xp-=need(p.lvl);p.lvl++;p.pts++;achLevel(p);p.hp=Math.min(p.max,p.hp+Math.round(p.max*.2));
    sfx('level');toast('Level '+p.lvl,'Skill point gained. '+kpress('T')+' to spend it');burst(p.x+5,p.y+13,'#9ae4ff',36,{sp:2.6,g:-.06,glow:1,life:44});rings.push({x:p.x+5,y:p.y+13,r:40,t:0,c:'150,220,255'})}
  syncPl();
}
function openChest(c){
  c.open=1;sfx('chest',c.x);hitstop(4);doShake(3);
  burst(c.x+8,c.y+4,'#9a7040',12,{sp:2.4,life:26});burst(c.x+8,c.y+2,'#c9a24a',14,{sp:1.6,glow:1,g:-.03,life:34});
  dropCoins(c.x+8,c.y,ri(5,12));
  const r=Math.random(),k=r<.22?'flask':r<.36?'armor':r<.5?'heart':null;if(!k)dropCoins(c.x+8,c.y,ri(6,12));
  if(k)pickups.push({x:c.x+3,y:c.y-6,w:10,h:10,vy:-3.2,k,t:0});
}
function grab(it){sfx('pickup');
  const p=pl;
  if(it.k==='flask'){if(p.pot<p.potMax){p.pot++;toast('Flask refilled')}else{p.potMax++;p.pot++;toast('A new flask','You can carry '+p.potMax)}}
  if(it.k==='weapon'){p.wep++;toast(CLS[p.cls].weps[p.wep],'Damage '+Math.round(baseDmg()))}
  if(it.k==='armor'){p.bArmor+=2;restat();toast('Armour reinforced','Armour '+p.st.armor)}
  if(it.k==='heart'){p.bHp+=15;restat();toast('Heart of Oak','+15 maximum health')}
  if(it.k==='amulet'){endRun(true);return}
  if(it.k==='relic'){const R=BOSSES[it.rel].relic;R.ap(p);restat();p.relics=(p.relics||[]).concat(R.n);toast(R.n,R.d);sfx('level');rings.push({x:it.x+5,y:it.y+5,r:40,t:0,c:BOSSES[it.rel].col})}
  hudKey='';burst(it.x+5,it.y+5,'#c9a24a',18,{sp:1.8,glow:1,g:-.04,life:34});
}
