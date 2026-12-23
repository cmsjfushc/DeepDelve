/* Deepdelve: foes fight your hirelings. A foe turns on a hireling that is much closer than you, or one that just
   hurt it, and keeps after it for a while. While it does, its own AI runs against a stand-in for that hireling
   (pl is swapped for an object built on the real hero, with the hireling's place and state), and any blow that
   would land on the stand-in hurts the hireling instead. Hirelings are a little tougher to make up for it.
   Solo only: in online co-op foes already pick between heroes. */
let ALLYR=null,ALLYD=null,ALLYA=null;
for(const k in HIRE)HIRE[k].hp=Math.round(HIRE[k].hp*1.3);
const allyOk=a=>a&&a.state!=='dead'&&a.hp>0;
function foeAllyTarget(e){if(!allies.length||(typeof PLAYERS!=='undefined'&&PLAYERS.length)||training)return null;
  if(ET[e.k].dmg<=0||e.k==='dummy'||e.k==='spar')return null;
  const cx=e.x+e.w/2,cy=e.y+e.h/2,dist=q=>Math.abs(q.x+5-cx)+Math.abs(q.y+(q.h||26)/2-cy)*.7;
  if(e.allyT>tk){const a=allies.find(q=>q.id===e.allyId);if(allyOk(a))return a}
  const dp=pl&&pl.state!=='dead'?dist(pl):1e9,boss2=ET[e.k].isBoss;let best=null,bd=1e9;
  for(const a of allies){if(!allyOk(a))continue;const d=dist(a);if(d<bd){bd=d;best=a}}
  if(!best||bd>(ET[e.k].range||200))return null;
  if(bd<dp*(boss2?.5:.85)){e.allyId=best.id;e.allyT=tk+(boss2?70:120);return best}
  return null}
function allyStandIn(a){const d=Object.create(pl);Object.assign(d,{x:a.x,y:a.y,vx:a.vx||0,vy:a.vy||0,w:a.w||10,h:a.h||26,face:a.face||1,onGround:!!a.onGround,
  state:a.state==='atk'?'atk':'normal',t:0,hp:a.hp,max:a.max||a.hp,inv:a.inv||0,invis:0,down:false});return d}
{const _ue=updEnemy;updEnemy=function(e){
  if(!e||e.dead||e.sleep||!pl)return _ue(e);
  const a=foeAllyTarget(e);
  if(!a){if(!e.aggro&&!ET[e.k].isBoss&&allies.length&&!training){for(const q of allies)if(allyOk(q)&&Math.abs(q.x+5-(e.x+e.w/2))<(ET[e.k].range||120)&&Math.abs(q.y-e.y)<80){e.aggro=true;e.alert=36;break}}return _ue(e)}
  const real=pl,d=allyStandIn(a);ALLYR=real;ALLYD=d;ALLYA=a;pl=d;
  try{return _ue(e)}finally{pl=real;ALLYD=null;ALLYA=null}}}
/* a blow meant for the stand-in lands on the hireling */
{const _hp=hurtPlayer;hurtPlayer=function(d,fromX,trap){if(ALLYD&&pl===ALLYD){const a=ALLYA;return typeof d==='number'&&a?hurtAlly(a,d*.8,fromX):false}return _hp.apply(this,arguments)}}
/* statuses meant for the stand-in are dropped rather than put on the hero */
{const _as=addStatus;addStatus=function(t,k,n){if(ALLYD&&t===ALLYD)return;return _as.apply(this,arguments)}}
/* a hireling that hurts a foe draws its anger */
{const _de=damageEnemy;damageEnemy=function(e,dmg,dir,kb,o){const r=_de.apply(this,arguments);
  try{if(e&&!e.dead&&allies.length&&!(o&&o.dot)){const near=allies.find(a=>allyOk(a)&&Math.abs(a.x+5-(e.x+e.w/2))<60&&Math.abs(a.y-e.y)<50&&a.state==='atk');
    const shot=o&&o.ally;const a=near||(shot?allies.find(allyOk):null);if(a&&!ET[e.k].isBoss&&Math.random()<.5){e.allyId=a.id;e.allyT=tk+120}}}catch(err){}return r}}
/* bolts, hexes and fireballs (kept in fx2) stop on a hireling in their way */
{const _u=updFoes2;updFoes2=function(){if(allies.length&&typeof fx2!=='undefined')for(const s of fx2){if(s.dead||!(s.k==='xbolt'||s.k==='hex'||s.k==='fball'))continue;
  for(const a of allies)if(allyOk(a)&&ov({x:s.x-3,y:s.y-2,w:6,h:4},a)){if(hurtAlly(a,s.d||8,s.x)){s.dead=1;burst(s.x,s.y,'#cfc6ae',6,{sp:1.4,life:16})}break}}
  return _u.apply(this,arguments)}}
