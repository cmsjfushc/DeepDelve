/* Deepdelve: chests on the ground only (a player report: chests on platforms above spike pits ended up inside the pits).
   After a floor is made (and after every other tidy-up has run), any chest standing on a platform or a crumbling
   bridge, over a pit, or on spikes is moved along the floor to the nearest clear flat stone, or taken away if there is
   none. Chests on solid ledges and in rooms stay where they are. Secret-room chests are not touched. */
function chestShaky(c){const fy=c.y+c.h,T=(x,y)=>tl[Math.floor(y/TS)*LW+Math.floor(x/TS)];
  for(const x of[c.x+1,c.x+c.w/2,c.x+c.w-1]){const col=Math.floor(x/TS),u=T(x,fy+2);if(u===2||u===3||u===5||u===0||!(gnd[col]>0))return true}
  return false}
function chestSweep(){if(!Array.isArray(chests)||!gnd)return;const gone=[];
  for(const c of chests){if(c.wall||c.open||!chestShaky(c))continue;const x0=c.x;let ok=false;
    for(let d=1;d<=60&&!ok;d++)for(const s of[1,-1]){const x=x0+s*d*8,col=Math.floor((x+c.w/2)/TS);if(col<3||col>=LW-52||!(gnd[col]>0))continue;if(typeof EVS!=='undefined'&&EVS.some(E=>Math.abs(E.x-(x+c.w/2))<56))continue;
      c.x=x;c.y=gnd[col]*TS-c.h;if(!chestShaky(c)&&chestFits(c)){ok=true;break}}
    if(!ok){c.x=x0;gone.push(c)}}
  if(gone.length)chests=chests.filter(c=>!gone.includes(c))}
{const _gl=genLevel;genLevel=function(){const r=_gl.apply(this,arguments);try{chestSweep()}catch(e){}return r}}
