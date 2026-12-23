/* Deepdelve: more Legendary boons, so every hero has a real choice in a gilded vault (players asked for more).
   Five any hero can find, and one for each hero. */
const LEGENDS=[
 {id:'l_phoenix',n:'Phoenix Heart',t:'boon',r:'l',d:'Once per run, a killing blow instead sets you ablaze: you rise with half your health and nearby foes burn.'},
 {id:'l_midas',n:'Midas Touch',t:'boon',r:'l',d:'Foes drop 60% more gold, and +10% damage.',st:s=>{s.goldX*=1.6;s.dmg+=.1}},
 {id:'l_vamp',n:'Vampire Lord',t:'boon',r:'l',d:'Your hits heal you 1 health (up to 6 a second), and every kill heals 4.',st:s=>{s.life+=4}},
 {id:'l_thunder',n:'Thunderclap',t:'boon',r:'l',d:'Every fifth hit calls down lightning: double damage to the foe and a jolt to the foes around it.'},
 {id:'l_giant',n:'Giant\'s Blood',t:'boon',r:'l',d:'+60 maximum health and +4 armour. −8% run speed.',st:s=>{s.hp+=60;s.armor+=4;s.spd*=.92}},
 {id:'l_aegis',n:'Aegis',t:'class',c:'knight',r:'l',d:'A parry heals you for 10% of your health and sends out a shockwave that hurts foes nearby.'},
 {id:'l_deadeye',n:'Deadeye',t:'class',c:'ranger',r:'l',d:'+20% critical chance and +15% damage, and critical hits make foes bleed.',st:s=>{s.crit+=.2;s.dmg+=.15;s.critBleed=1}},
 {id:'l_sun',n:'Wrath of the Sun',t:'class',c:'pyro',r:'l',d:'Flame Nova recharges 40% faster and deals 40% more damage.',st:s=>{s.spCd*=.6;s.spDmg+=.4}},
 {id:'l_shadow',n:'Shadow Dance',t:'class',c:'rogue',r:'l',d:'Every kill makes your roll ready at once and keeps you from harm for half a second.'},
 {id:'l_mammoth',n:'Mammoth',t:'class',c:'cave',r:'l',d:'+30% damage and +30 maximum health.',st:s=>{s.dmg+=.3;s.hp+=30}}];
CARDS.push(...LEGENDS);for(const c of LEGENDS)CARD[c.id]=c;

{const _sr=startRun;startRun=function(...a){const r=_sr.apply(this,a);if(pl){pl.phxUsed=0;pl.vampT=0;pl.thunN=0}return r}}
// Phoenix Heart: once per run, rise from a killing blow
function phxRise(){const p=pl;p.phxUsed=1;p.state='normal';p.t=0;p.hp=Math.ceil(p.max*.5);p.inv=Math.max(p.inv||0,90);p.vy=-2;delete p.cause;hudKey='';
    const x=p.x+5,y=p.y+12;burst(x,y,'#ffb04a',50,{sp:3.4,glow:1,life:40,g:-.05});rings.push({x,y,r:60,t:0,c:'255,150,60'});sfx('legend');doShake(6);toast('Phoenix Heart','You rise from the ashes');
    for(const q of nearFoes(x,y,60))addStatus(q,'burn',3)}
{const _h=hurtPlayer;hurtPlayer=function(d,fromX,trap){const p=pl,r=_h(d,fromX,trap);if(p&&p.state==='dead'&&hasCard('l_phoenix')&&!p.phxUsed)phxRise();
  return r}}
{const _de=damageEnemy;damageEnemy=function(e,d,dir,kb,o={}){const p=pl,mine=p&&p.cards&&!o.dot&&!o.env&&!e.dead&&e.k!=='duelist';
  if(mine&&hasCard('l_thunder')&&++p.thunN%5===0&&typeof d==='number'){d*=2;const x=e.x+e.w/2,y=e.y+e.h/2;
    for(let i=0;i<8;i++)burst(x+rf(-3,3),y-60+i*8,'#d8e8ff',1,{sp:.3,glow:1,life:12,g:0});rings.push({x,y,r:40,t:0,c:'200,225,255'});sfx('zap',x);
    setTimeout(()=>{for(const q of nearFoes(x,y,40,e))damageEnemy(q,Math.round(baseDmg()*.8),Math.sign(q.x-e.x)||1,2,{env:1})},0)}
  const r=_de(e,d,dir,kb,o);
  if(mine&&r!=='blocked'&&hasCard('l_vamp')&&tk-(p.vampT||0)>=10&&p.hp<p.max){p.vampT=tk;p.hp=Math.min(p.max,p.hp+1);hudKey=''}
  return r}}
{const _ke=killEnemy;killEnemy=function(e){const was=e.dead;_ke(e);if(was||!e.dead||!pl||e.k==='duelist')return;
  if(hasCard('l_shadow')){pl.rcd=0;pl.inv=Math.max(pl.inv||0,30);burst(pl.x+5,pl.y+12,'#8a6ab0',10,{sp:1.4,glow:1,life:20})}}}
{const _dp=doParry;doParry=function(fromX){const r=_dp(fromX);if(hasCard('l_aegis')&&pl){const p=pl,x=p.x+5,y=p.y+12;p.hp=Math.min(p.max,p.hp+Math.ceil(p.max*.1));hudKey='';
  rings.push({x,y,r:56,t:0,c:'255,236,170'});burst(x,y,'#ffe6a0',18,{sp:2.6,glow:1,life:22});for(const q of nearFoes(x,y,56))damageEnemy(q,Math.round(baseDmg()*1.2),Math.sign(q.x-x)||1,4,{big:1,env:1})}return r}}
