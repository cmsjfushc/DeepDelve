/* Deepdelve: Ember Shards go further. A player said shards were not worth much, so: more of them drop (bosses 4, deep
   bosses 6, mini-bosses 3, elites 40%), and the four camp folk sell eleven more things. Boss Rush is off in rush.js: its menu
   buttons are gone (a player found it unbalanced); old Boss Rush clears and achievements are kept. */
if(typeof MPRUNS!=='undefined')for(let i=MPRUNS.length-1;i>=0;i--)if(MPRUNS[i][0]==='rush')MPRUNS.splice(i,1);
/* more shards: one extra from every boss, three from a mini-boss, elites more often, two extra from deep bosses */
{const _k=killEnemy;killEnemy=function(e){const was=e.dead;_k(e);if(was||!e.dead||daily||(typeof training!=='undefined'&&training))return;
  const cx=e.x+e.w/2,cy=e.y+e.h/2;if(ET[e.k].isBoss)dropShards(cx,cy,1+(depth>=16?2:0));else if(e.mini)dropShards(cx,cy,1);else if(e.elN&&Math.random()<.2)dropShards(cx,cy,1)}}
const FOLKADD={
 smith:[{id:'sm1',n:'Honed edge',d:'+4% damage.',cost:4},{id:'sm2',n:'Hardened edge',d:'Another +4% damage.',cost:7,req:'sm1'},{id:'sm3',n:'Plate rivets',d:'+1 armour.',cost:5},{id:'sm4',n:'Ember steel',d:'Another +6% damage.',cost:12,req:'sm2'}],
 alch:[{id:'fl4',n:'Elixir of vigour',d:'+15 maximum health.',cost:6},{id:'fl5',n:'Third bottle',d:'Start every run with one more flask, on top of the Deep belt.',cost:12,req:'fl3'}],
 lib:[{id:'lb4',n:'Hunter\'s lore',d:'Foes drop 8% more gold.',cost:4},{id:'lb5',n:'Scholar\'s focus',d:'+10% experience from foes.',cost:5},{id:'lb6',n:'Deep study',d:'Another +6% damage against elites, mini-bosses and bosses.',cost:8,req:'lb1'}],
 cart:[{id:'ct4',n:'Lucky start',d:'Begin each run with one boon reroll.',cost:4},{id:'ct5',n:'Rich purse',d:'Start each run with another 60 gold.',cost:6,req:'ct1'}]};
for(const F of FOLK){const add=FOLKADD[F.k];if(add){const o=F.ups;F.ups=()=>o().concat(add)}}
{const _s=stats;stats=function(p){const s=_s(p);
  if(metaHas('sm1'))s.dmg+=.04;if(metaHas('sm2'))s.dmg+=.04;if(metaHas('sm4'))s.dmg+=.06;if(metaHas('sm3'))s.armor+=1;
  if(metaHas('fl4'))s.hp+=15;if(metaHas('lb4'))s.goldX=(s.goldX||1)*1.08;return s}}
{const _sr=startRun;startRun=function(cls,fl=1,dly=false){const r=_sr(cls,fl,dly);if(dly||!pl)return r;
  if(metaHas('fl5')){pl.potMax++;pl.pot++}if(metaHas('ct5'))gift(60);if(metaHas('ct4')&&!RUNCONT)pl.reroll=(pl.reroll||0)+1;return r}}
{const _de=damageEnemy;damageEnemy=function(e,d,dir,kb,o={}){if(metaHas('lb6')&&typeof d==='number'&&(e.elN||e.mini||ET[e.k].isBoss))d=Math.round(d*1.06);return _de(e,d,dir,kb,o)}}
{const _gx=gainXp;gainXp=function(n){return _gx(metaHas('lb5')?Math.floor(n*1.1+Math.random()):n)}}
