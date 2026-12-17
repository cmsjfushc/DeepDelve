/* Deepdelve: foes never sit inside walls (a player report: "monsters are spawning inside walls and platforms").
   - Flying foes used to drift straight through stone, where they looked stuck and were hard to hit. Now they
     bump off it like everyone else (bosses keep their own paths through their arenas).
   - A foe placed inside stone (a summon, a spawn near a wall) is moved to the nearest open space. */
const inStone=(e,p=2)=>{for(let y=Math.floor((e.y+p)/TS);y<=Math.floor((e.y+e.h-p)/TS);y++)for(let x=Math.floor((e.x+p)/TS);x<=Math.floor((e.x+e.w-p)/TS);x++)if(solid(x,y))return true;return false};
function freeFoe(e){if(!inStone(e))return;const x0=e.x,y0=e.y;
  for(let r=1;r<=8;r++)for(const[dx,dy]of[[0,-r],[-r,0],[r,0],[0,r],[-r,-r],[r,-r]]){e.x=x0+dx*TS;e.y=y0+dy*TS;if(!inStone(e)){e.px=e.x;e.py=e.y;return}}
  e.x=x0;e.y=y0}
{const _s=spawn;spawn=function(k,x,y){const r=_s.apply(this,arguments);const e=enemies.at(-1);if(e&&e.k===k&&!ET[k].isBoss)freeFoe(e);return r}}
{const _p=phys;phys=function(e){const T=ET[e.k];if(!T||!T.fly||T.isBoss||e.hide||e.k==='duelist')return _p(e);
  const x0=e.x,y0=e.y,was=inStone(e);_p(e);if(was){freeFoe(e);return}
  if(!inStone(e))return;const x1=e.x,y1=e.y;
  e.x=x0;if(!inStone(e)){e.vx*=-.4;return}// blocked sideways: bounce back
  e.x=x1;e.y=y0;if(!inStone(e)){e.vy*=-.4;return}// blocked up or down
  e.x=x0;e.y=y0;e.vx*=-.4;e.vy*=-.4}}
// last safety net: a foe found inside stone (a leap, a knockback into a corner) is moved out, twice a second
{const _u=updEnemy;updEnemy=function(e){_u(e);if(!e.dead&&!e.hide&&!e.sleep&&(tk+e.id)%30===0&&!ET[e.k].isBoss&&e.k!=='duelist')freeFoe(e)}}
