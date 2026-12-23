/* Deepdelve: class balance and tougher bosses (v2.2).
   Measured with tools/bot.js: all four heroes already dealt about the same damage, but the Ranger and Pyromancer took up to
   four times the Knight's punishment in the Deeps, the Pyromancer killed bosses slowest, and the Rogue struggled early. */

/* ---------- heroes ---------- */
Object.assign(CLS.ranger,{hp:105,armor:1});
Object.assign(CLS.pyro,{hp:105,armor:1});
Object.assign(CLS.rogue,{hp:100,dmg:8});
/* arrows always pass through one foe, so a swarm of rats can't shield a boss */
{const _st=stats;stats=function(p){const s=_st(p);if(fam(p)==='ranger')s.pierce+=1;return s}}
/* light heroes shrug off a share of every blow, and more of it the deeper they go: flat armor and a small health bar alone
   stop mattering once bosses hit hard. d = floors below the crypt, counted to 10 only: past floor 15 the shares stay put
   (they used to run on to floor 50, where a mage felt 2% of a blow and the Caveman 167%) */
const TOUGH={knight:()=>1,ranger:d=>.74-.015*d,pyro:d=>.74-.016*d,rogue:d=>.88,cave:d=>1+.015*d};
{const _h=hurtPlayer;hurtPlayer=function(d,fromX,trap){if(pl&&typeof d==='number'&&TOUGH[pl.cls])d=Math.max(1,Math.round(d*TOUGH[pl.cls](Math.min(10,deepN()))));return _h(d,fromX,trap)}}
/* ...and how much of a ranged hero's damage bosses take. Measured: the Huntress (her mark) and the Necromancer (his servants)
   beat bosses about twice as fast as the others, so theirs is lower */
Object.defineProperty(FEEL,'bossRangedRanger',{get:()=>1.35+.01*Math.min(10,deepN())-(pl&&pl.cls==='huntress'?.15:0)});
Object.defineProperty(FEEL,'bossRanged',{get:()=>1.3+.035*(pl&&pl.cls==='necro'?Math.min(10,deepN()):deepN())});
/* ---------- bosses ---------- */
const BOSSUP={hp:[1.15,1.12,1.25,1.2,1.25,1.2,1.2,1.2,1.2,1.2,1.2,1.2,1.2,1.2,1.25],dmg:[1.12,1.05,1.2,1.15,1.2,1.15,1.15,1.15,1.15,1.15,1.15,1.15,1.15,1.15,1.15]};
FEEL.bossHpX=FEEL.bossHpX.map((v,i)=>v*(BOSSUP.hp[i]||1));
FEEL.bossDmgX=FEEL.bossDmgX.map((v,i)=>v*(BOSSUP.dmg[i]||1));
FEEL.phase2=.6;        // the second phase starts earlier (was half health)
FEEL.newMoveCd=320;    // ...and its special attacks come round more often (was 420)
FEEL.punish=38;        // shorter rest after a big attack (was 46)
FEEL.bossWindMin=24;   // wind-ups can be a touch quicker (was 26): still 0.4 s of warning
for(const k in DB)DB[k].gap=Math.round((DB[k].gap||44)*.82);// the lords of the Deeps wait less between attacks
/* last stand: below 30% health a boss stops resting after every attack and strings two or three together.
   Every attack in the chain still has its full warning. */
const STAND={at:.3,odds:[.3,.4,.45,.5,.5],max:[1,1,1,2,2]};
function lastStand(e){if(e.dead||!e.aggro||e.sleep||e.st==='phase'||DIF===DIFFS[0])return;
  if(!e.stand){if(e.hp>e.max*STAND.at||!e.ph2)return;e.stand=1;e.chain=0;const B=BOSSES[depth-1];
    if(B&&B.k===e.k){toast(B.name,'makes a last stand');sfx('roar',e.x);doShake(7);for(const r of[50,90])rings.push({x:e.x+e.w/2,y:e.y+e.h/2,r,t:0,c:B.col})}return}
  if(tk%6===0)burst(e.x+rf(0,e.w),e.y+rf(0,e.h),'#ff5040',1,{sp:.5,g:-.05,up:.5,glow:1,life:24});
  if(e.st==='rest'&&e.t<=2&&!(e.stag>0)&&e.lsT!==e.atkN){const i=Math.min(4,depth-1);
    e.lsT=e.atkN;if((e.chain||0)<STAND.max[i]&&Math.random()<STAND.odds[i]){e.chain=(e.chain||0)+1;e.restMin=0;e.st='walk';e.t=40}else e.chain=0}
  if(e.st!=='rest'&&e.st!==e.lsS){e.atkN=(e.atkN||0)+1}e.lsS=e.st}
for(const B of BOSSES){const f=AI[B.k];if(!f)continue;AI[B.k]=function(e,dx,dy,adx){f(e,dx,dy,adx);if(ET[e.k].isBoss)lastStand(e)}}
