/* Deepdelve: foes follow you up and down (a player report: "most enemies can not hit you while you are on a
   different y level"). Ordinary walking foes jump up onto a platform or ledge you stand on just above them, and
   step off a ledge to reach you below, but never into a spike pit or a trap. Bosses and fliers keep their ways. */
const reachFoe=e=>{const T=ET[e.k];return T&&!T.fly&&!T.isBoss&&!e.mini&&e.k!=='duelist'&&!e.sleep&&!e.hide};
const tgtOf=e=>{let best=pl,bd=1e9;if(typeof eachP==='function')eachP(q=>{if(q.state==='dead')return;const d=Math.abs(q.x-e.x)+Math.abs(q.y-e.y);if(d<bd){bd=d;best=q}});return best};
/* the floor a foe would land on if it stepped forward: its row, or -1 for a pit, spikes or nothing near */
function landRow(e,dir){const tx=Math.floor((dir>0?e.x+e.w+2:e.x-2)/TS),feet=Math.floor((e.y+e.h+2)/TS);
  for(let ty=Math.floor(e.y/TS);ty<feet;ty++)if(solid(tx,ty))return -1;
  for(let ty=feet;ty<=feet+7&&ty<LH;ty++){const t=tAt(tx,ty);if(t===3)return -1;if(t===1||t===2||t===5)return ty}
  return -1}
{const _b=blocked;blocked=function(e,dir){if(!_b(e,dir))return false;
  if(!reachFoe(e)||!e.aggro)return true;const q=tgtOf(e);if(!q||q.y+q.h<e.y+e.h+20)return true;// only to follow someone below
  if(Math.sign(q.x+5-(e.x+e.w/2))!==dir)return true;
  const r=landRow(e,dir);if(r<0||r*TS<=e.y+e.h+2)return true;
  return trapAhead(e,dir)}}
/* a step of one to four blocks right in front of it: how high (0 if none, too high, or no safe room on top) */
function stepUp(e,dir){const tx=Math.floor((dir>0?e.x+e.w+3:e.x-3)/TS),ft=Math.floor((e.y+e.h-1)/TS);let n=0;while(n<5&&solid(tx,ft-n))n++;if(!n||n>4)return 0;
  const body=Math.ceil(e.h/TS),x0=Math.floor(e.x/TS),x1=Math.floor((e.x+e.w-1)/TS);for(let k=0;k<body;k++)if(solid(tx,ft-n-k))return 0;
  for(let ty=ft-n-body+1;ty<=ft;ty++)for(let x=x0;x<=x1;x++)if(solid(x,ty))return 0;
  const top=(ft-n+1)*TS;return trapAhead({x:e.x,y:top-e.h,w:e.w,h:e.h},dir*3)?0:n}
{const _u=updEnemy;updEnemy=function(e){_u(e);
  if(e.hop){if(e.dead||e.onGround||e.stun>0)e.hop=0;else if(reachFoe(e))e.vx=e.hop*1.5}// keep going forward until it lands
  if((e.st==='rest'||!e.aggro)&&e.onGround&&e.vx&&!(e.stun>0)&&reachFoe(e)&&blocked(e,Math.sign(e.vx)))e.vx=0;// resting or strolling, a foe never slides off an edge (your blows still knock it off)
  if(e.dead||!reachFoe(e)||!e.aggro||!e.onGround||e.stun>0)return;
  if(e.jcd>0){e.jcd--;return}const q=tgtOf(e);if(!q||q.state==='dead')return;
  const up=(e.y+e.h)-(q.y+q.h),rel=q.x+5-(e.x+e.w/2),dx=Math.abs(rel),dir=Math.sign(rel)||1;
  if(e.st==='walk'&&!(e.wait>0)&&dx>12&&!(FEEL.rangedFoes.includes(e.k)&&seeP(e))){const n=stepUp(e,dir);if(n){e.vy=-Math.sqrt(2*.36*(n*TS+10));e.vx=dir*1.5;e.hop=dir;e.jcd=50;e.onGround=false;return}}
  if(q.onGround&&up>14&&up<=80&&dx<70){// you stand above it, close by: jump up
    let room=true;for(let ty=Math.floor((q.y+q.h)/TS)-Math.ceil(e.h/TS);ty<Math.floor(e.y/TS);ty++)for(let tx=Math.floor(e.x/TS);tx<=Math.floor((e.x+e.w)/TS);tx++)if(tAt(tx,ty)===1){room=false}
    if(!room){e.jcd=90;return}
    e.vy=-Math.sqrt(2*.36*(up+10));e.vx=dir*1.4;e.jcd=50;e.onGround=false}}}
// standing on a plank with you below: drop through it
{const _u=updEnemy;updEnemy=function(e){if(e.drop>0)e.drop--;_u(e);if(e.dead||!reachFoe(e)||!e.aggro||!e.onGround||e.stun>0)return;const q=tgtOf(e);if(!q||q.state==='dead')return;
  const below=(q.y+q.h)-(e.y+e.h),dx=Math.abs(q.x+5-(e.x+e.w/2)),fy=Math.floor((e.y+e.h+2)/TS);
  if(below>20&&dx<90&&tAt(Math.floor((e.x+e.w/2)/TS),fy)===2){let ok=false;for(let ty=fy+1;ty<=fy+8&&ty<LH;ty++){const t=tAt(Math.floor((e.x+e.w/2)/TS),ty);if(t===3)break;if(t===1||t===2||t===5){ok=true;break}}if(ok){e.drop=14;e.onGround=false;e.vy=.5}}}}
