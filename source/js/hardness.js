/* Deepdelve: foes and bosses get tougher the deeper you go, and bosses answer how many boons you carry.
   Players said foes felt weak below floor 5 and that bosses melt once you hold lots of boons.
   Foes: +3.5% health per floor from floor 4 (floor 30 is about +90%, floor 50 about +160%).
   Bosses: +3% health for each boon you carry (up to +100%), and +1.5% per floor from floor 3. Training and the first
   floors (1-3) are left alone. */
{const _sp=spawn;spawn=function(k,x,y){const r=_sp.apply(this,arguments);
  try{if(typeof training!=='undefined'&&training)return r;const e=enemies[enemies.length-1];if(!e||e.k!==k||!pl||depth<3)return r;
    let m=1;
    if(ET[k].isBoss)m=(1+Math.min(1,.03*((pl.cards&&pl.cards.length)||0)))*(1+.015*(depth-2));
    else if(depth>=4)m=1+.035*(depth-3);
    if(m>1){e.hp=e.max=Math.round(e.max*m)}}catch(err){}
  return r}}
