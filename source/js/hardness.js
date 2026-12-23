/* Deepdelve: foes and bosses get tougher the deeper you go, and bosses answer how many boons you carry.
   Players said foes felt weak below floor 5 and that bosses melt once you hold lots of boons.
   Foes: +3.5% health per floor from floor 4 (floor 30 is about +90%, floor 50 about +160%).
   Bosses: +3% health for each boon you carry (up to +100%), and +1.5% per floor from floor 3. Training and the first
   floors (1-3) are left alone.
   v5.1: players said bosses were too easy even on Damned, and a strong build trivialised late floors. Bosses on floors
   6-16 have about 35% more health and 30% more damage, floors 17-50 about 50% to 83% more health and 40% to 66% more
   damage; each boon counts +5% health (the cap is 15 boons). Foes from floor 6 hit up to +1% harder per floor and
   get +4.5% health per floor. Veteran and Damned add a further bump (Damned: bosses +20%, foes +15%). Floors 1-4 keep the old numbers.
   Boss damage climbs in even steps from floor 5 to 10 (it used to jump by half between floors 5 and 6). */
const HARD={bossHp:d=>d<5?1:d<8?[1.1,1.25,1.3][d-5]:d<17?1.35:1.5+.01*(d-17),bossDmg:d=>d<5?1:d<10?[1.08,1.12,1.17,1.21,1.26][d-5]:d<17?1.3:1.4+.008*(d-17),foeDmg:d=>d<6?1:1+.01*(d-5),
  boons:n=>1+Math.min(1,.05*n),
  tier:()=>typeof DIF==='undefined'||!DIF?0:DIF.n.startsWith('Damned')?2:DIF.n.startsWith('Veteran')?1:0};
{const _sp=spawn;spawn=function(k,x,y){const r=_sp.apply(this,arguments);
  try{if(typeof training!=='undefined'&&training)return r;const e=enemies[enemies.length-1];if(!e||e.k!==k||!pl||depth<3)return r;
    let m=1,dm=1;const T=HARD.tier();
    if(ET[k].isBoss){m=HARD.boons(e.bn=(pl.cards&&pl.cards.length)||0)*(1+.015*(depth-2))*HARD.bossHp(depth);dm=HARD.bossDmg(depth);
      if(depth>=6&&T){m*=1+.1*T;dm*=1+.1*T}}
    else{if(depth>=4)m=1+.035*(depth-3);if(depth>=6){m*=1+.01*(depth-5);dm=HARD.foeDmg(depth);if(T){m*=1+.07*T;dm*=1+.07*T}}}
    if(m>1){e.hp=e.max=Math.round(e.max*m)}if(dm>1)e.dmg=Math.round(e.dmg*dm)}catch(err){}
  return r}}
/* a run's first boss is made before the kept boons are handed over: count them in afterwards */
{const _sr=startRun;startRun=function(){const r=_sr.apply(this,arguments);const b=boss,n=pl&&pl.cards?pl.cards.length:0;
  if(b&&!b.dead&&b.bn!=null&&n>b.bn){b.hp=b.max=Math.round(b.max*HARD.boons(n)/HARD.boons(b.bn));b.bn=n}return r}}
