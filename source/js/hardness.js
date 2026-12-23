/* Deepdelve: foes and bosses get tougher the deeper you go, and bosses answer how many boons you carry.
   Players said foes felt weak below floor 5 and that bosses melt once you hold lots of boons.
   Foes: +3.5% health per floor from floor 4 (floor 30 is about +90%, floor 50 about +160%).
   Bosses: +3% health for each boon you carry (up to +100%), and +1.5% per floor from floor 3. Training and the first
   floors (1-3) are left alone.
   v5.1: players said bosses were too easy even on Damned, and a strong build trivialised late floors. Bosses on floors
   6-16 have about 35% more health and 30% more damage, floors 17-50 about 50% to 83% more health and 40% to 66% more
   damage; each boon counts +5% health (the cap is 15 boons). Foes from floor 6 hit up to +1% harder per floor and
   get +4.5% health per floor. Veteran and Damned add a further bump (Damned: bosses +20%, foes +15%). Floors 1-5 keep the old numbers. */
const HARD={bossHp:d=>d<6?1:d<17?1.35:1.5+.01*(d-17),bossDmg:d=>d<6?1:d<17?1.3:1.4+.008*(d-17),foeDmg:d=>d<6?1:1+.01*(d-5),
  tier:()=>typeof DIF==='undefined'||!DIF?0:DIF.n.startsWith('Damned')?2:DIF.n.startsWith('Veteran')?1:0};
{const _sp=spawn;spawn=function(k,x,y){const r=_sp.apply(this,arguments);
  try{if(typeof training!=='undefined'&&training)return r;const e=enemies[enemies.length-1];if(!e||e.k!==k||!pl||depth<3)return r;
    let m=1,dm=1;const T=HARD.tier();
    if(ET[k].isBoss){m=(1+Math.min(1,.05*((pl.cards&&pl.cards.length)||0)))*(1+.015*(depth-2))*HARD.bossHp(depth);dm=HARD.bossDmg(depth);
      if(depth>=6&&T){m*=1+.1*T;dm*=1+.1*T}}
    else{if(depth>=4)m=1+.035*(depth-3);if(depth>=6){m*=1+.01*(depth-5);dm=HARD.foeDmg(depth);if(T){m*=1+.07*T;dm*=1+.07*T}}}
    if(m>1){e.hp=e.max=Math.round(e.max*m)}if(dm>1)e.dmg=Math.round(e.dmg*dm)}catch(err){}
  return r}}
