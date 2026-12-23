/* Deepdelve v5.6: fewer foes, each much harder (asked for by the owner). A floor keeps about half of its foes, and never more
   than about 40 (floor 50 had 136). Those left have about twice the health, hit harder, stagger less and attack sooner.
   Each pays for the ones that are gone (`e.pay`: gold and experience), so levels and gold come as fast as before.
   Floors 1 and 2 change only a little: new players start there. Bosses, mini-bosses and sleepers are left alone. */
const HVY={
  keep:(n,d)=>d<3?Math.ceil(n*.75):Math.min(Math.ceil(n*.55),Math.round(12+.55*d)),
  hp:d=>d<5?[1.2,1.35,1.6,1.8][d-1]:2+.4*Math.min(1,(d-5)/45),
  dmg:d=>d<5?[1.05,1.15,1.25,1.35][d-1]:1.4+.1*Math.min(1,(d-5)/45)};
function thinFoes(){
  if(typeof training!=='undefined'&&training||typeof duelOn==='function'&&duelOn())return;
  const ok=e=>e!==boss&&!ET[e.k].isBoss&&!e.mini&&!e.sleep&&!e.dead&&!e.hv,L=enemies.filter(ok).sort((a,b)=>a.x-b.x||a.id-b.id),n=L.length;if(!n)return;
  const F=typeof inAbyss==='function'&&inAbyss()&&ABYF(depth),keep=Math.min(n,Math.round(HVY.keep(n,depth)*(F&&F.rule==='swarm'?1.3:1))),gone=new Set();
  // take one of the closest pair each time (a plain foe before an elite), so what is left is spread over the floor. No dice: a saved floor comes back the same
  while(L.length>keep){let b=1,g=1e9;for(let i=1;i<L.length;i++){const d=L[i].x-L[i-1].x;if(d<g){g=d;b=i}}if(L.length<2)b=0;
    const i=b&&L[b].elN&&!L[b-1].elN?b-1:b;gone.add(L[i]);L.splice(i,1)}
  enemies=enemies.filter(e=>!gone.has(e));const hp=HVY.hp(depth),dm=HVY.dmg(depth),pay=n/L.length;
  for(const e of L){e.hv=1;e.pay=pay;e.max=e.hp=Math.round(e.max*hp);e.dmg=Math.round(e.dmg*dm);initPoise(e);e.pmax=Math.round(e.pmax*1.3);e.poise=e.pmax}}
{const _gl=genLevel;genLevel=function(){const r=_gl.apply(this,arguments);thinFoes();return r}}
{const _k=killEnemy;killEnemy=function(e){const was=e.dead;_k(e);if(was||!e.dead||!(e.pay>1)||!pl)return;const T=ET[e.k],m=e.pay-1;
  dropCoins(e.x+e.w/2,e.y,Math.round(T.gold*m));gainXp(Math.round(T.xp*m))}}
/* they recover a third faster between attacks (Swift elites are already quicker) */
{const _t=tick;tick=function(){if(mode==='play'&&stop<=0&&tk%3===0&&!(typeof isClient==='function'&&isClient()))for(const e of enemies)if(e.hv&&e.aggro&&!e.dead&&e.cd>1&&!(e.stun>0)&&!(e.stag>0)&&!isEl(e,'swift'))e.cd--;return _t()}}
/* the sprint itself is in player.js (p.spr); say so once per save */
{const _sr=startRun;startRun=function(){const r=_sr.apply(this,arguments);if(!save.sprSeen&&!(typeof training!=='undefined'&&training)&&!(typeof duelOn==='function'&&duelOn())){save.sprSeen=1;saveGame();setTimeout(()=>{if(mode==='play')toast('Keep running to sprint','Attacking or being hit ends it')},7000)}return r}}
