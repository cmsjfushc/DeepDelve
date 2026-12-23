/* Deepdelve: Classes, skills, saved progress, difficulty and game state. */
/* =========================== classes & skills =========================== */
const CLS={
 knight:{name:'Knight',hp:120,armor:2,dmg:10,spd:1.9,rollCd:66,spCd:360,special:'Whirlwind',desc:'Sword and steel. Three-hit combos, a spinning Whirlwind, and a parry that turns blows aside.',
   weps:['Old sword','Broadsword',"Knight's blade",'Runed longsword','Ember sword','Starsteel blade']},
 ranger:{name:'Ranger',hp:90,armor:0,dmg:8,spd:2.05,rollCd:48,spCd:300,special:'Volley',desc:'Fast and deadly at range. Rapid arrows, a raining Volley and a quick roll.',
   weps:['Hunting bow','Yew longbow','Recurve bow','Elven bow','Storm bow','Starshot bow']},
 pyro:{name:'Pyromancer',hp:80,armor:0,dmg:15,spd:1.85,rollCd:66,spCd:420,special:'Flame Nova',desc:'Firebolts that burst on impact and a Flame Nova that scorches everything near.',
   weps:['Ash staff','Ember rod','Cinder staff','Blazewood staff','Sunfire staff','Phoenix staff']},
 rogue:{name:'Rogue',hp:90,armor:0,dmg:7,spd:2.15,rollCd:50,spCd:400,special:'Smoke Bomb',desc:'Twin daggers and quick hands. Stab foes in the back, then vanish in smoke.',
   weps:['Rusty shiv','Twin daggers','Kris blades','Shadow fangs','Venom kris','Nightglass daggers']},
 cave:{name:'Caveman',hp:130,armor:1,dmg:10,spd:1.8,rollCd:72,spCd:480,special:'Primal Roar',desc:'Big club. Big smash. Throws boulders, and every hit makes him angrier.',
   weps:['Big stick','Knobbly club','Giant bone','Stone hammer','Fire rock','Star rock']}
};
/* a hero's fighting family: new heroes fight like one of the first five (CLS[k].base); everything else is their own */
const fam=p=>{const c=p&&CLS[p.cls];return c&&c.base||p&&p.cls};
const TREE={
 knight:[
  {n:'Blade',c:'#9e2a36',s:[{id:'k_edge',n:'Keen Edge',d:'+15% damage per rank.',m:3},{id:'k_cleave',n:'Cleave',d:'Combo finisher hits wider and deals +40% damage.',m:1},{id:'k_blood',n:'Bloodlust',d:'Heal 3 health per kill, per rank.',m:2}]},
  {n:'Bulwark',c:'#9aa8bd',s:[{id:'k_iron',n:'Iron Skin',d:'+2 armour per rank.',m:3},{id:'k_vit',n:'Vitality',d:'+15 maximum health per rank.',m:3},{id:'k_wind',n:'Second Wind',d:'Once per floor, a killing blow leaves you at 1 health.',m:1}]},
  {n:'Whirlwind',c:'#a8843e',s:[{id:'k_ww',n:'Tempest',d:'+25% Whirlwind damage per rank.',m:3},{id:'k_wwcd',n:'Momentum',d:'Whirlwind recharges 20% faster per rank.',m:2},{id:'k_cyc',n:'Cyclone',d:'Whirlwind lasts longer and drags foes in.',m:1}]}],
 ranger:[
  {n:'Marksman',c:'#9e2a36',s:[{id:'r_eye',n:'Eagle Eye',d:'+15% damage per rank.',m:3},{id:'r_pierce',n:'Piercing Shot',d:'Arrows pass through one more foe per rank.',m:2},{id:'r_head',n:'Headhunter',d:'+8% critical chance per rank.',m:3}]},
  {n:'Survival',c:'#7fd08a',s:[{id:'r_fleet',n:'Fleet Foot',d:'+8% run speed per rank.',m:2},{id:'r_evade',n:'Evasion',d:'Roll recharges 20% faster per rank.',m:2},{id:'r_vit',n:'Vitality',d:'+12 maximum health per rank.',m:3}]},
  {n:'Volley',c:'#a8843e',s:[{id:'r_more',n:'Barrage',d:'Volley fires 2 more arrows per rank.',m:2},{id:'r_quick',n:'Quickdraw',d:'Volley recharges 20% faster per rank.',m:2},{id:'r_poison',n:'Venom Tips',d:'All arrows poison foes over time.',m:1}]}],
 pyro:[
  {n:'Flame',c:'#ff8a3a',s:[{id:'p_kind',n:'Kindling',d:'+15% damage per rank.',m:3},{id:'p_comb',n:'Combustion',d:'Firebolt blasts are 30% wider per rank.',m:2},{id:'p_burn',n:'Immolate',d:'Your fire sets foes burning.',m:1}]},
  {n:'Ward',c:'#9ad8ff',s:[{id:'p_ward',n:'Ember Ward',d:'+2 armour per rank.',m:3},{id:'p_vit',n:'Vitality',d:'+12 maximum health per rank.',m:3},{id:'p_blink',n:'Blink',d:'Your roll becomes a long teleport.',m:1}]},
  {n:'Nova',c:'#a8843e',s:[{id:'p_inf',n:'Inferno',d:'+25% Flame Nova damage per rank.',m:3},{id:'p_qn',n:'Quickening',d:'Flame Nova recharges 20% faster per rank.',m:2},{id:'p_phx',n:'Phoenix',d:'Flame Nova heals you for 12% of your health.',m:1}]}],
 rogue:[
  {n:'Knives',c:'#9e2a36',s:[{id:'g_edge',n:'Whetstone',d:'+15% damage per rank.',m:3},{id:'g_flurry',n:'Flurry',d:'Your combo gains a fourth quick stab.',m:1},{id:'g_bleed',n:'Serrated',d:'Your stabs make foes bleed.',m:1}]},
  {n:'Shadows',c:'#8a6ab0',s:[{id:'g_back',n:'Assassin',d:'Backstabs deal +50% more damage per rank.',m:2},{id:'g_crit',n:'Cutthroat',d:'+8% critical chance per rank.',m:3},{id:'g_vanish',n:'Vanish',d:'Attacking no longer reveals you while hidden.',m:1}]},
  {n:'Smoke',c:'#8a8a90',s:[{id:'g_cloud',n:'Thick Smoke',d:'You stay hidden 1 second longer per rank.',m:2},{id:'g_qs',n:'Quick Hands',d:'Smoke Bomb recharges 20% faster per rank.',m:2},{id:'g_choke',n:'Choking Smoke',d:'The smoke poisons foes caught in it.',m:1}]}],
 cave:[
  {n:'Club',c:'#a8743a',s:[{id:'c_might',n:'Big Muscle',d:'+15% damage per rank.',m:3},{id:'c_luck',n:'Lucky Bonk',d:'+8% critical chance per rank.',m:2},{id:'c_quake',n:'Ground Shaker',d:'Your overhead smash runs on along the floor.',m:1}]},
  {n:'Hide',c:'#9aa8bd',s:[{id:'c_hide',n:'Thick Hide',d:'+2 armour per rank.',m:3},{id:'c_vit',n:'Big Belly',d:'+15 maximum health per rank.',m:3},{id:'c_skull',n:'Thick Skull',d:'Being hit no longer stops your overhead smash.',m:1}]},
  {n:'Rage',c:'#ff7a4a',s:[{id:'c_rage',n:'Short Temper',d:'Each point of Rage gives +1% more damage per rank.',m:3},{id:'c_lungs',n:'Big Lungs',d:'Primal Roar recharges 20% faster per rank.',m:2},{id:'c_feast',n:'Loud Lunch',d:'Primal Roar heals you for each foe it hits.',m:1}]}]
};
function stats(p){
  const c=CLS[p.cls],r=id=>p.ranks[id]||0;
  const s={dmg:1,armor:c.armor+p.bArmor,hp:c.hp+p.bHp,crit:.1,spd:c.spd,rollCd:c.rollCd,spCd:c.spCd,spDmg:1,life:0,pierce:0,arrows:0,cleave:0,sw:0,burn:0,poison:0,radius:1,blink:0,phoenix:0,cyclone:0};
  if(fam(p)==='knight'){s.dmg+=.15*r('k_edge');s.cleave=r('k_cleave');s.life=3*r('k_blood');s.armor+=2*r('k_iron');s.hp+=15*r('k_vit');s.sw=r('k_wind');s.spDmg+=.25*r('k_ww');s.spCd*=1-.2*r('k_wwcd');s.cyclone=r('k_cyc')}
  if(fam(p)==='ranger'){s.dmg+=.15*r('r_eye');s.pierce=r('r_pierce');s.crit+=.08*r('r_head');s.spd*=1+.08*r('r_fleet');s.rollCd*=1-.2*r('r_evade');s.hp+=12*r('r_vit');s.arrows=2*r('r_more');s.spCd*=1-.2*r('r_quick');s.poison=r('r_poison')}
  if(fam(p)==='rogue'){s.dmg+=.15*r('g_edge');s.flurry=r('g_flurry');s.bleed=r('g_bleed');s.back=1.75+.5*r('g_back');s.crit+=.08*r('g_crit');s.vanish=r('g_vanish');s.cloud=r('g_cloud');s.spCd*=1-.2*r('g_qs');s.choke=r('g_choke')}
  if(fam(p)==='pyro'){s.dmg+=.15*r('p_kind');s.radius+=.3*r('p_comb');s.burn=r('p_burn');s.armor+=2*r('p_ward');s.hp+=12*r('p_vit');s.blink=r('p_blink');s.spDmg+=.25*r('p_inf');s.spCd*=1-.2*r('p_qn');s.phoenix=r('p_phx')}
  if(fam(p)==='cave'){s.dmg+=.15*r('c_might');s.crit+=.08*r('c_luck');s.quake=r('c_quake');s.armor+=2*r('c_hide');s.hp+=15*r('c_vit');s.skull=r('c_skull');s.rage=.01*r('c_rage');s.spCd*=1-.2*r('c_lungs');s.feast=r('c_feast')}
  s.dmg+=p.rdmg||0;s.spCd*=p.rspc||1;
  if(typeof applyCards==='function')applyCards(s,p);s.hp=Math.max(20,s.hp);
  return s;
}
function restat(){const old=pl.max;pl.st=stats(pl);pl.max=pl.st.hp;if(pl.max>old)pl.hp+=pl.max-old;pl.hp=Math.min(pl.hp,pl.max);hudKey=''}
/* ---------- persistent progress: gold, gear, levels and skills survive death ---------- */
const WDMG=[0,3,7,12,18,26],WPRICE=[0,80,180,320,500,750],BELT=[150,350];
const ARM=[{n:'Rags',a:0,hp:0,c:0},{n:'Padded gambeson',a:1,hp:10,c:100},{n:'Chainmail',a:2,hp:20,c:220},{n:'Scale hauberk',a:4,hp:30,c:380},{n:'Blackened plate',a:6,hp:45,c:600}];
const flaskMax=()=>3+save.belt+['fl3','fl5'].filter(k=>save.meta&&save.meta[k]).length;/* the belt and the Alchemist's two extra flasks */
/* one save per player (it keeps the original key). There used to be three slots: a player who was on slot 2 or 3
   has that save swapped into place once, so they carry on where they were; the others stay in the browser, unused */
const slotKey=n=>n===1?'deepdelve4-save':'deepdelve4-save-'+n,bestKey=n=>n===1?'deepdelve3-best':'deepdelve3-best-'+n;
const SLOT=1;try{const o=+localStorage.getItem('deepdelve-slot')||1;
  if(o===2||o===3)for(const k of[slotKey,bestKey]){const a=localStorage.getItem(k(1)),b=localStorage.getItem(k(o));
    if(b===null)localStorage.removeItem(k(1));else localStorage.setItem(k(1),b);if(a===null)localStorage.removeItem(k(o));else localStorage.setItem(k(o),a)}
  localStorage.removeItem('deepdelve-slot')}catch(e){}
/* a save that can't be read is never thrown away: its text is put aside (…-broken) and the copy made the last time the
   game opened (…-bak) is used instead. Fields of the wrong kind are mended here, too-big ones once all scripts have loaded */
const parseSave=t=>{let s=null;try{s=JSON.parse(t)}catch(e){}return s&&typeof s==='object'&&!Array.isArray(s)&&(s.cls||s.runs>0||s.gold>0)?s:null};
const whole=(v,d=0,hi=1e12)=>{v=Math.floor(+v);return v>=0?Math.min(v,hi):d};
function fixSave(s){for(const k of['gold','armor','belt','runs'])s[k]=whole(s[k]);for(const k of['crewId','eliteKills','evDone','hired','hollowKills','kingSlain','miniKills','rushWins','secrets','shards','crypt','trueEnd'])if(k in s)s[k]=whole(s[k]);if('t'in s)s.t=whole(s.t,0,8e15);
  for(const k of['ach','altU','cos','cosSel','cp','daily','duel','forge','heatWins','kc','keep','keepSel','lock','lore','mast','meta','relicsSeen','run','seen','sigils','tamer','tut','week'])if(k in s&&(!s[k]||typeof s[k]!=='object'||Array.isArray(s[k])))delete s[k];
  for(const k of['crew','crewSel','heat','hist'])if(k in s&&!Array.isArray(s[k]))delete s[k];if(s.crew)s.crew=s.crew.filter(m=>m&&m.id);for(const q of['keep','keepSel'])for(const k in s[q]||{})if(!Array.isArray(s[q][k]))delete s[q][k];
  if('diff'in s&&!DIFF_OK(s.diff))delete s.diff;if(s.lock&&!DIFF_OK(s.lock.diff))s.lock.diff=s.diff??1;
  if(!s.cls||typeof s.cls!=='object'||Array.isArray(s.cls))s.cls={};
  for(const k of Object.keys(s.cls)){const c=s.cls[k];if(!c||typeof c!=='object'){delete s.cls[k];continue}c.cls=k;c.lvl=Math.max(1,whole(c.lvl,1,9999));c.xp=whole(c.xp);c.pts=whole(c.pts,0,9999);c.wep=whole(c.wep,0,99);if(!c.ranks||typeof c.ranks!=='object')c.ranks={}}return s}
const DIFF_OK=d=>[0,1,2,3].includes(d);
let save=null,SAVEBAD='';try{const t=localStorage.getItem(slotKey(SLOT)),bk=slotKey(SLOT)+'-bak';save=parseSave(t);
  if(save)localStorage.setItem(bk,t);else if(t){localStorage.setItem(slotKey(SLOT)+'-broken',t);save=parseSave(localStorage.getItem(bk));SAVEBAD=save?'old':'new'}}catch(e){if(!save)SAVEBAD='off'}
save=save?fixSave(save):{gold:0,armor:0,belt:0,runs:0,cls:{}};
document.addEventListener('DOMContentLoaded',()=>{const s=save;s.armor=Math.min(s.armor,ARM.length-1);s.belt=Math.min(s.belt,BELT.length);for(const k in s.cls)if(CLS[k])s.cls[k].wep=Math.min(s.cls[k].wep,CLS[k].weps.length-1);
  for(const k in s.cp||{})s.cp[k]=Math.max(1,whole(s.cp[k],1,ABYSSEND));if(s.lock&&!CLS[s.lock.cls])s.lock.cls=Object.keys(CLS).sort((a,b)=>s.cls[b].lvl-s.cls[a].lvl)[0];
  if(s.run&&!(CLS[s.run.cls]&&s.run.depth>=1&&s.run.depth<=ABYSSEND&&s.run.pl&&typeof s.run.pl==='object'))delete s.run;
  if(SAVEBAD)setTimeout(()=>SAVEBAD==='old'?toast('Your save was damaged','An older copy of it was loaded. You may be missing your last session.'):SAVEBAD==='new'?toast('Your save could not be read','A new game was started. If you downloaded a save file, load it from Save in camp.'):
    toast('This browser is not keeping saves','Private windows and blocked storage forget your progress. Open Save in camp and download it before you leave.'),1500)});
/* the game open in two tabs: the one that is not in a run takes over what the other saved, so an old copy never overwrites new progress */
let TABWARN=0;
addEventListener('storage',e=>{if(e.key!==(window.TEST_NS?'ns:'+window.TEST_NS+':':'')+slotKey(SLOT)||!e.newValue)return;
  if(mode==='play'||mode==='trans'){if(Date.now()-TABWARN>120000){TABWARN=Date.now();toast('Deepdelve is open in another tab','Close one of them, so they don\'t save over each other.')}return}
  const s=parseSave(e.newValue);if(!s)return;save=fixSave(s);for(const k of Object.keys(CLS))if(!save.cls[k])save.cls[k]={cls:k,lvl:1,xp:0,pts:0,ranks:{},wep:0};pl=null;
  if(typeof choosing!=='undefined')choosing=freshSave(save);if(atCamp()){if(treeOpen)tt=save.cls[selCls];buildHub()}});
for(const k of Object.keys(CLS))if(!save.cls[k])save.cls[k]={cls:k,lvl:1,xp:0,pts:0,ranks:{},wep:0};
let saveFailAt=0;
function saveGame(){try{localStorage.setItem(slotKey(SLOT),JSON.stringify(save))}catch(e){if(Date.now()-saveFailAt>60000){saveFailAt=Date.now();try{toast('Couldn\'t save','Your browser\'s storage is full or blocked. Open Save in camp and download your save to keep it.')}catch(e2){}}}}
/* =========================== difficulty =========================== */
const DIFFS=[
 {n:'Pilgrim',d:'Weaker, fewer foes. Bosses enrage at 40% health.',hp:.7,dmg:.6,dens:.75,rage:.4,gold:.75,guard:6},
 {n:'Sellsword',d:'The intended challenge. Bosses enrage at half health.',hp:1,dmg:1,dens:1,rage:.5,gold:1,guard:4},
 {n:'Veteran',d:'Tougher foes, a more crowded keep. Bosses enrage at 70% health.',hp:1.35,dmg:1.3,dens:1.3,rage:.7,gold:1.35,guard:3},
 {n:'Damned',d:'Brutal. Foes hit like hammers and bosses are enraged from the first blow.',hp:1.8,dmg:1.65,dens:1.6,rage:1.01,gold:1.8,guard:3}];
let DIF=DIFFS[save.diff??1];
function syncPl(){if(!pl)return;const r=save.cls[pl.cls];r.lvl=pl.lvl;r.xp=pl.xp;r.pts=pl.pts;saveGame()}
const baseDmg=()=>(CLS[pl.cls].dmg+WDMG[pl.wep])*pl.st.dmg*(pl.rage?rageMul(pl):1);
const need=l=>25+l*20;

/* =========================== state =========================== */
let mode='title',paused=false,treeOpen=false,tk=0,stop=0,shake=0,flashR=0,fade=0,fadeTo=0,onFaded=null;
let depth,LW,tl,gnd,ceil,pl,enemies,proj,coins,pickups,chests,torches,plats,banners,parts,texts,ghosts,door,boss,uid=0,seedL=1;
let chunks=new Map();
const cam={x:0,y:0,px:0,py:0,look:0};
let best=0;try{best=+localStorage.getItem(bestKey(SLOT))||0}catch(e){}
const FLOORS=['The Gatehouse','The Cellars','The Ossuary','The Ember Vault'];
