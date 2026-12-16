/* Deepdelve: poise and stagger. Every foe has hidden poise (bosses show theirs under the boss bar).
   Hits drain it; heavy hits, finishers, parries, backstabs and pogos drain more. At zero the foe staggers,
   takes bonus damage, and light foes can be juggled and bounced off walls. Numbers in feel.js. */
function poiseMax(e){const T=ET[e.k];return Math.round((FEEL.poise[e.k]??(T.isBoss?150:30))*(T.isBoss?1:1+.15*Math.min(4,depth-1)+.05*Math.max(0,depth-5))*(DIF.hp||1)**.5)}
function initPoise(e){if(e.pmax===undefined){e.pmax=poiseMax(e);e.poise=e.pmax;e.pT=0}}
function poiseHit(e,d,o,dir){
  initPoise(e);if(e.stag>0)return;
  let m=FEEL.poiseDmg;if(o.big)m*=FEEL.poiseBig;if(o.crit)m*=FEEL.poiseCrit;if(o.back)m*=FEEL.poiseBack;if(o.pogo)m*=FEEL.poisePogo;if(o.small)m*=FEEL.poiseSmall;if(o.ranged)m*=FEEL.poiseRanged;if(o.heavy)m*=FEEL.poiseHeavy;
  if(pl&&pl.st&&pl.st.poiseX)m*=pl.st.poiseX;
  e.poise-=d*m;e.pT=0;
  if(e.poise<=0)breakPoise(e,dir);
}
function breakPoise(e,dir){
  const T=ET[e.k];if(e.nostun&&!T.isBoss){e.poise=1;return}
  e.stag=T.isBoss?FEEL.staggerBoss:FEEL.staggerFoe;e.poise=0;e.hit=true;
  e.st=T.isBoss?'rest':'walk';e.t=0;e.cd=Math.max(e.cd||0,40);e.vx=(dir||0)*1.4;
  const cx=e.x+e.w/2,cy=e.y+e.h/2;sfx('poiseBreak',cx);hitstop(T.isBoss?FEEL.stopBreakBoss:FEEL.stopBreak);doShake(T.isBoss?7:4);
  num(cx,e.y-14,T.isBoss?'POISE BROKEN':'Staggered','#ffd890',T.isBoss?1.4:1);
  rings.push({x:cx,y:cy,r:e.h*.9+10,t:0,c:'255,214,140'});burst(cx,e.y+4,'#ffd890',T.isBoss?26:12,{sp:2.6,glow:1,life:22,g:.02,streak:1});
  if(T.isBoss&&fxOn.flash())flashW=Math.max(flashW,6);
  if(typeof cardOnStagger==='function')cardOnStagger(e);
}
{const _de=damageEnemy;damageEnemy=function(e,d,dir,kb,o={}){
  if(!o.dot&&e.stag>0)d=Math.round(d*FEEL.staggerDmg);
  const vx0=e.vx,r=_de(e,d,dir,kb,o);
  if(r==='blocked'||o.dot||e.dead||e.sleep)return r;
  poiseHit(e,d,o,dir);
  const T=ET[e.k],light=wtOf(e)>=1.3&&!T.fly&&!T.isBoss;
  // juggles: a light foe struck while you're in the air pops up and hangs there
  if(light&&pl&&!pl.onGround&&!e.nostun){e.vy=Math.min(e.vy,-FEEL.juggleV);e.stun=Math.max(e.stun,FEEL.juggleStun)}
  // wall bounces: a light foe hit hard flies into the wall and rebounds
  if(light&&Math.abs(e.vx)>FEEL.wallBounceV){e.kbHard=20;e.kbv=Math.abs(e.vx)}
  return r}}
{const _ue=updEnemy;updEnemy=function(e){
  if(!e.dead&&!e.sleep){initPoise(e);
    if(e.stag>0){e.stag--;e.stun=Math.max(e.stun,1);if(e.stag===0){e.poise=e.pmax;e.stun=0}}
    else if(++e.pT>FEEL.poiseRegenDelay&&e.poise<e.pmax)e.poise=Math.min(e.pmax,e.poise+e.pmax*FEEL.poiseRegen)}
  _ue(e);
  if(e.kbHard>0){e.kbHard--;if(e.hw&&!e.dead){const cx=e.x+e.w/2;e.vx=-e.hw*e.kbv*FEEL.wallBounce;e.vy=Math.min(e.vy,-1.6);e.kbHard=0;
    sfx('thud',cx);hitstop(2);doShake(3);burst(e.hw>0?e.x+e.w:e.x,e.y+e.h/2,'#8a8278',10,{sp:2,life:18});
    if(!ET[e.k].isBoss)damageEnemy(e,Math.max(1,Math.round(e.max*FEEL.wallBounceDmg)),-e.hw,0,{small:1,ang:e.hw>0?Math.PI:0});num(cx,e.y-6,'Wall!','#d8cfb8',.8)}}
}}
/* dizzy stars over a staggered foe */
function drawStag(g,e,x,y){if(!(e.stag>0)||e.dead)return;const hy=y-e.h-5;g.save();g.globalCompositeOperation='lighter';
  for(let i=0;i<3;i++){const a=tk*.15+i*2.09,sx=x+Math.cos(a)*(e.w*.5+3),sy=hy+Math.sin(a)*2;g.fillStyle='rgba(255,220,140,.95)';g.beginPath();g.moveTo(sx,sy-2);g.lineTo(sx+.6,sy);g.lineTo(sx,sy+2);g.lineTo(sx-.6,sy);g.closePath();g.moveTo(sx-2,sy);g.lineTo(sx,sy+.6);g.lineTo(sx+2,sy);g.lineTo(sx,sy-.6);g.closePath();g.fill()}g.restore()}
/* boss poise bar under the boss bar */
{const _ub=updBossBar;updBossBar=function(){_ub();if(!boss||boss.dead)return;initPoise(boss);const f=$('bbPoise');if(!f)return;
  f.style.width=(boss.stag>0?100*boss.stag/FEEL.staggerBoss:100*Math.max(0,boss.poise)/boss.pmax)+'%';f.parentNode.classList.toggle('broken',boss.stag>0)}}
{const _hud=hud;hud=function(){_hud();if(boss&&!boss.dead)updBossBar()}}
Object.assign(SFX,{
 poiseBreak(){nz(.3,'lowpass',3000,200,1,.35);tn('square',300,90,.3,.1);for(let i=0;i<3;i++)tn('sine',1400+i*400,1200,.25,.04,i*.05)},
 thud(){nz(.15,'lowpass',600,90,1,.4);tn('sine',90,50,.15,.25)}
});
