/* Deepdelve: class kits. Hold attack for a heavy move, stronger combo finishers, and close-range answers.
   Knight: overhead cleave (breaks poise). Ranger: full-draw piercing shot (in player.js).
   Pyromancer: held flamethrower. Rogue: lunging stab that closes distance.
   Ranger: backstep kick and Pyromancer: fire burst when a foe is right on top of you. */
const isHeavyCls=p=>fam(p)!=='ranger';
function foeInFront(p,r){for(const e of enemies){if(e.dead||e.hide||e.sleep)continue;const dx=(e.x+e.w/2-(p.x+5))*p.face;if(dx>-4&&dx<r+e.w/2&&e.y<p.y+p.h&&e.y+e.h>p.y&&meleeSees(p,e))return e}return null}

/* ---------- holding attack ---------- */
{const _up=updatePlayer;updatePlayer=function(){const p=pl;
  if(p&&p.state!=='dead'){
    p.aHeld=held.A?(p.aHeld||0)+1:0;if(p.chCd>0)p.chCd--;if(p.closeCd>0)p.closeCd--;
    if(isHeavyCls(p)&&SET.charge!==false&&p.aHeld>=FEEL.chargeStart&&!(p.chCd>0)){const st=p.state,ph=st==='atk'?atkPhase(p):'';
      if(st==='normal'||st==='atk'&&ph!=='active'&&!(fam(p)==='rogue'&&p.ci===9)){
        p.state=fam(p)==='pyro'?'flame':'charge';p.t=0;p.ab=0;p.hitSet=new Set();p.full=0;if(p.state==='flame')sfx('flameOn');else sfx('chargeUp')}}}
  _up();
  if(!p||p.state==='dead')return;
  if(p.state==='charge')chargeTick(p);else if(p.state==='cleave')cleaveTick(p);else if(p.state==='lunge')lungeTick(p);else if(p.state==='flame')flameTick(p);
  else if(p.state==='kick')kickTick(p);else if(p.state==='fburst')fburstTick(p)}}

function chargeTick(p){
  const dir=(held.R?1:0)-(held.L?1:0);p.vx=appr(p.vx,dir*p.st.spd*.3,.25);
  if(p.t===FEEL.chargeFull){p.full=1;sfx('ready');burst(p.x+5+p.face*4,p.y+2,'#ffe6a8',12,{sp:1.6,glow:1,life:16,g:0})}
  if(p.t%6===0)burst(p.x+5+rf(-6,6),p.y+p.h,'#e8e0c8',1,{sp:.6,up:.8,g:-.02,glow:1,life:18});
  if(!held.A){if(p.t>=FEEL.chargeMin){p.chQ=clamp(p.t/FEEL.chargeFull,0,1);p.state=fam(p)==='knight'?'cleave':fam(p)==='cave'?'hurl':'lunge';p.t=0;p.hitSet=new Set();p.chCd=FEEL.chargeCd}else p.state='normal'}
}
/* a found weapon's extra damage, knockback and reach count in the heavy and the down-attack too, read off its swing tables */
function wepX(p){const f=fam(p),T=f==='knight'?KSW:f==='cave'?CSW:RSW,B=f==='knight'?KSW0:f==='cave'?CSW0:RSW0;return{d:Math.max(1,T[0].d/B[0].d),kb:Math.max(1,T[0].kb/B[0].kb),r:Math.max(0,T[0].reach-B[0].reach)}}
/* Knight: the overhead cleave */
function cleaveTick(p){const q=p.chQ||0,W=wepX(p);p.vx*=.7;
  if(p.t===FEEL.cleaveWind){sfx('cleave');doShake(4+q*3);p.vx=p.face*2;
    const x=p.x+5+p.face*(24+W.r);burst(x,p.y+p.h,'#8a8278',14+q*10,{sp:2.6,up:1,life:22});rings.push({x,y:p.y+p.h-2,r:20+q*12,t:2,c:'255,230,190'})}
  if(p.t>=FEEL.cleaveWind&&p.t<FEEL.cleaveWind+5){const R=FEEL.cleaveReach+p.wep*2+W.r,hb={x:p.face>0?p.x+2:p.x+8-R,y:p.y-18,w:R,h:p.h+20};
    for(const e of enemies)if(!e.dead&&!p.hitSet.has(e.id)&&ov(hb,e)&&meleeSees(p,e)){p.hitSet.add(e.id);const cr=ripUse(p,e)||Math.random()<p.st.crit;
      damageEnemy(e,Math.round(baseDmg()*FEEL.cleaveDmg*W.d*(.6+.4*q)*(cr?1.7:1)),p.face,(3+2*q)*W.kb,{big:1,heavy:1,fin:1,crit:cr,ang:p.face>0?.9:Math.PI-.9})}
    for(const c of chests)if(!c.open&&ov(hb,c))openChest(c)}
  if(p.t>=FEEL.cleaveWind+FEEL.cleaveRec)p.state='normal'}
/* Rogue: the lunging stab */
function lungeTick(p){const q=p.chQ||0;
  if(p.t===1){sfx('lunge');p.lungeHit=0}
  if(p.t<FEEL.lungeLen&&!p.lungeHit){p.vx=p.face*FEEL.lungeSpd*(.7+.3*q);if(p.t%2===0)ghosts.push({x:p.x,y:p.y,face:p.face,P:heroPose(p,0),life:10,c:'rgba(200,170,255,1)'});
    const hb={x:p.face>0?p.x+p.w-2:p.x-16,y:p.y,w:18,h:p.h};
    for(const e of enemies)if(!e.dead&&!e.hide&&ov(hb,e)&&meleeSees(p,e)){const back=e.face===p.face,cr=true;
      damageEnemy(e,Math.round(baseDmg()*FEEL.lungeDmg*(.6+.4*q)*(back?(p.st.back||1.75):1)),p.face,3.2,{big:1,heavy:1,fin:1,crit:cr,back,ang:p.face>0?0:Math.PI});
      if(back)num(e.x+e.w/2,e.y-34,'Backstab','#c9a2ff',1);p.lungeHit=1;p.vx=-p.face*1.5;break}}
  else p.vx*=.75;
  if(p.t>=FEEL.lungeLen+10)p.state='normal'}
/* Pyromancer: hold to pour fire */
function flameTick(p){p.vx=appr(p.vx,0,.3);
  {const ma=aimFor(p);p.aimA=ma!==null?clamp(ma,-.9,.9):lerp(p.aimA||0,autoAim(p,90),.3)}
  const a=p.aimA||0,ox=p.x+5+p.face*10,oy=p.y+8;
  for(let i=0;i<3;i++){const s=rf(3,5.5),aa=a+rf(-.18,.18);parts.push({x:ox,y:oy,vx:Math.cos(aa)*s*p.face,vy:Math.sin(aa)*s,g:-.03,life:ri(14,22),max:22,c:pick(p.cls==='necro'?['#e0ffe8','#7dff9a','#2aff6a','#1ac85a']:['#ffe9a0','#ffb04a','#ff7a2a','#ff5a2a']),s:rf(1.2,2.4),glow:1,fric:.93})}
  if(p.t%5===0)sfx('flameTick');
  if(p.t%FEEL.flameTick===0){const R=FEEL.flameReach;for(const e of enemies){if(e.dead||e.hide)continue;const dx=(e.x+e.w/2-ox)*p.face,dy=e.y+e.h/2-oy-Math.tan(a)*Math.max(0,dx);if(dx>-4&&dx<R&&Math.abs(dy)<10+dx*.25&&meleeSees(p,e)){
      damageEnemy(e,Math.max(1,Math.round(baseDmg()*FEEL.flameDmg)),p.face,.6,{small:1,ranged:p.cls==='necro'?0:1/* held soul fire counts as a close blow: bosses can't raise their guard to it */,fire:1,ang:p.face>0?a:Math.PI-a});if(!e.dead&&typeof addStatus==='function')addStatus(e,'burn',1)}}}
  if(!held.A||p.t>=FEEL.flameMax){p.state='normal';p.chCd=FEEL.flameCd;sfx('flameOff')}}
/* close-range answers for the ranged heroes */
{const _sa=startAttack;startAttack=function(i){const p=pl;
  if(i===0&&p.onGround&&!(p.closeCd>0)&&(fam(p)==='ranger'||fam(p)==='pyro')){aimFor(p);/* turn to the cursor first, as every other attack does */const e=foeInFront(p,FEEL.closeRange);if(e){p.state=fam(p)==='ranger'?'kick':'fburst';p.t=0;p.ab=0;p.hitSet=new Set();p.closeCd=FEEL.closeCd;return}}
  _sa(i)}}
function kickTick(p){p.vx*=.8;
  if(p.t===4){sfx('kick');const hb={x:p.face>0?p.x+p.w-2:p.x-16,y:p.y+8,w:18,h:p.h-8};
    for(const e of enemies)if(!e.dead&&!e.hide&&ov(hb,e)&&meleeSees(p,e))damageEnemy(e,Math.round(baseDmg()*FEEL.kickDmg),p.face,FEEL.kickKb,{big:1,ang:p.face>0?0:Math.PI});
    p.vx=-p.face*FEEL.kickBack;p.vy=-2.2;p.onGround=false}
  if(p.t>=16)p.state='normal'}
function fburstTick(p){p.vx*=.8;
  if(p.t===6){const x=p.x+5+p.face*8,y=p.y+12;explode(x,y,FEEL.fburstR,Math.round(baseDmg()*FEEL.fburstDmg),FEEL.fburstKb,false);p.vx=-p.face*1.6}
  if(p.t>=20)p.state='normal'}

/* poses */
{const _hp=heroPose;heroPose=function(p,al){const P=_hp(p,al),t=p.t+al,st=p.state;
  if(st==='charge'){const q=clamp(t/FEEL.chargeFull,0,1),sh=p.full?Math.sin(tk*1.3)*.04:0;
    if(fam(p)==='knight'){P.au1=2.9+q*.3+sh;P.al1=2.7+q*.3;P.wpn=3.5+q*.4;P.lean=-.2*q;P.au2=-.4;P.al2=.2}
    else if(fam(p)==='cave'){P.rock=1;P.au2=lerp(.3,3.2,Math.min(1,q*2))+sh;P.al2=lerp(.6,3.3,Math.min(1,q*2));P.au1=.2;P.al1=.4;P.wpn=.4;P.lean=-.22*q}
    else{P.au1=-.4-q*.3+sh;P.al1=.1;P.wpn=2.7;P.au2=.6;P.al2=1;P.lean=.3*q;P.bob=1.2*q}
    if(p.onGround){P.lt1=.6;P.ls1=-.3;P.lt2=-.5;P.ls2=-.4}}
  if(st==='cleave'){const w=FEEL.cleaveWind,q=t<w?0:eOut(clamp((t-w)/4,0,1));P.au1=lerp(3.2,.6,q);P.al1=lerp(3,.2,q);P.wpn=lerp(3.9,-.4,q);P.lean=lerp(-.2,.55,q);P.lt1=.6;P.ls1=.3;P.lt2=-.55;P.ls2=-.2}
  if(st==='lunge'){P.au1=1.6;P.al1=1.57;P.wpn=1.57;P.au2=-.6;P.al2=-.2;P.lean=.45;P.lt1=.9;P.ls1=.3;P.lt2=-.8;P.ls2=-.3}
  if(st==='flame'){const th=p.aimA||0;P.au1=1.5-th;P.al1=1.57-th;P.wpn=1.6-th;P.cast=1;P.lean=.1;if(p.onGround){P.lt1=.4;P.ls1=.2;P.lt2=-.4;P.ls2=-.15}}
  if(st==='kick'){const q=clamp(t/4,0,1)*(t<10?1:1-clamp((t-10)/6,0,1));P.lt1=lerp(.2,1.55,q);P.ls1=lerp(0,1.5,q);P.lean=-.3*q;P.au1=.8;P.al1=1.2}
  if(st==='fburst'){const q=clamp(t/6,0,1);P.au1=lerp(.45,1.6,q);P.al1=lerp(1,1.57,q);P.wpn=lerp(2.95,1.57,q);P.cast=1;P.lean=.2*q}
  return P}}
/* charge ring around the hero */
function drawCharge(g,px,py){const p=pl;if(p.state!=='charge')return;const q=clamp(p.t/FEEL.chargeFull,0,1);
  g.save();g.globalCompositeOperation='lighter';g.strokeStyle=q>=1?'rgba(255,215,140,.95)':'rgba(200,190,170,.55)';g.lineWidth=q>=1?1.4:.9;
  g.beginPath();g.arc(px,py-14,16,-Math.PI/2,-Math.PI/2+q*6.283);g.stroke();
  if(q>=1){const gr=g.createRadialGradient(px,py-14,0,px,py-14,20);gr.addColorStop(0,'rgba(255,220,150,.25)');gr.addColorStop(1,'rgba(255,220,150,0)');g.fillStyle=gr;g.fillRect(px-20,py-34,40,40)}g.restore()}
Object.assign(SFX,{
 chargeUp(){tn('sine',220,440,.4,.05);nz(.4,'bandpass',600,1800,2,.06)},
 cleave(){nz(.3,'lowpass',2400,120,1,.45);tn('sawtooth',160,50,.3,.12);nz(.12,'bandpass',800,2400,1,.2)},
 lunge(){nz(.18,'bandpass',1800,600,2,.25);tn('triangle',700,300,.12,.05)},
 flameOn(){nz(.3,'bandpass',600,1400,1,.2)},
 flameTick(){nz(.12,'bandpass',500+Math.random()*500,900,1,.08)},
 flameOff(){nz(.2,'lowpass',800,200,1,.1)},
 kick(){nz(.1,'lowpass',1200,200,1,.3);tn('sine',140,80,.1,.2)},
 bowFull(){nz(.14,'bandpass',3000,900,2,.35);tn('sawtooth',520,180,.25,.08);tn('sine',1600,2400,.18,.05)},
 finisher(){nz(.22,'lowpass',3000,160,1,.35);tn('square',180,60,.2,.08)}
});
