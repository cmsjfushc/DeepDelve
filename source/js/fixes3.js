/* Deepdelve: fixes from player reports (December 2026).
   - Chests never sit in a trap's reach or on spikes: after a floor is made, such a chest is slid along the floor to
     the nearest clear spot, or taken away if there is none.
   - On phones the Use button shows by the trader, a weapon rack and an event, not only when reviving in co-op. */
function chestBad(c){const fy=c.y+c.h,T=(x,y)=>tl[Math.floor(y/TS)*LW+Math.floor(x/TS)];
  for(const x of[c.x+2,c.x+c.w/2,c.x+c.w-2])if(T(x,fy+2)===3||T(x,fy-3)===3)return true;
  for(const h of hazards){const z=typeof trapZone==='function'&&trapZone(h,c.h);if(z&&c.x+c.w>z[0]-6&&c.x<z[1]+6&&Math.abs(z[2]-fy)<24)return true}
  return false}
function chestFits(c){const fy=c.y+c.h,T=(x,y)=>tl[Math.floor(y/TS)*LW+Math.floor(x/TS)];if(c.x<2*TS||c.x+c.w>(LW-2)*TS)return false;
  for(const x of[c.x+2,c.x+c.w/2,c.x+c.w-2]){const u=T(x,fy+2);if(u!==1&&u!==2)return false;const b=T(x,fy-3),t=T(x,c.y+1);if(b===1||b===2||b===3||t===1)return false}
  if(chests.some(o=>o!==c&&Math.abs(o.x-c.x)<20&&Math.abs(o.y-c.y)<20))return false;
  return !chestBad(c)}
function fixChests(){if(!Array.isArray(chests))return;const gone=[];
  for(const c of chests){if(c.wall||c.open||!chestBad(c))continue;const x0=c.x;let ok=false;
    for(let d=1;d<=30&&!ok;d++)for(const s of[1,-1]){c.x=x0+s*d*8;if(chestFits(c)){ok=true;break}}
    if(!ok){c.x=x0;gone.push(c)}}
  if(gone.length)chests=chests.filter(c=>!gone.includes(c))}
{const _gl=genLevel;genLevel=function(){const r=_gl.apply(this,arguments);try{fixChests()}catch(e){}return r}}
/* the phone's Use button for everything that takes Down */
{const _t=tick;tick=function(){const r=_t.apply(this,arguments);
  try{if(pl&&mode==='play'&&!paused&&!(typeof shopOpen!=='undefined'&&shopOpen)){
    if((typeof merNear==='function'&&merNear())||(typeof RACK!=='undefined'&&RACK&&RACK.w&&typeof rackNear==='function'&&rackNear())||(typeof evNear==='function'&&evNear()))useHint=tk}}catch(e){}
  return r}}
{const _cf=cardOnFloor;cardOnFloor=function(){const r=_cf.apply(this,arguments);try{fixChests()}catch(e){}return r}}
