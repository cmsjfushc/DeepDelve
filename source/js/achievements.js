/* Deepdelve: Achievements: unlock checks, the popup, and the camp list. Stored in save.ach as {id: unlock time}. */
const ACH=[
 {id:'first',n:'First Blood',d:'Slay your first foe.',i:'†'},
 {id:'untouched',n:'Untouched',d:'Clear a whole floor without taking damage.',i:'◇'},
 {id:'gaoler',n:'Iron Stomach',d:'Beat Gorrak without drinking a flask in the fight.',i:'⛓'},
 {id:'vermin',n:'Exterminator',d:'Slay Mother Vermin.',i:'♛'},
 {id:'abbot',n:'Last Rites',d:'Slay the Bone Abbot.',i:'✝'},
 {id:'win',n:'Amulet Bearer',d:'Slay the Ember Warden and claim the Amulet.',i:'✦'},
 {id:'rogue',n:'Shadow\'s Triumph',d:'Win a run with the Rogue.',i:'☾'},
 {id:'damned',n:'Damned Soul',d:'Slay any boss on Damned difficulty.',i:'☠'},
 {id:'butcher',n:'Butcher',d:'Slay 100 foes in a single run.',i:'⚔'},
 {id:'parry',n:'Unbreakable',d:'Parry 10 attacks in a single run.',i:'⛨'},
 {id:'hoard',n:'Hoarder',d:'Bring your gold at camp to 2,000.',i:'◉'},
 {id:'l10_knight',n:'Knight Commander',d:'Reach level 10 with the Knight.',i:'Ⅹ'},
 {id:'l10_ranger',n:'Master Ranger',d:'Reach level 10 with the Ranger.',i:'Ⅹ'},
 {id:'l10_pyro',n:'Archmage of Embers',d:'Reach level 10 with the Pyromancer.',i:'Ⅹ'},
 {id:'l10_cave',n:'Chief of the Cave',d:'Reach level 10 with the Caveman.',i:'Ⅹ'},
 {id:'l10_rogue',n:'Guildmaster',d:'Reach level 10 with the Rogue.',i:'Ⅹ'},
 {id:'l10_paladin',n:'High Templar',d:'Reach level 10 with the Paladin.',i:'Ⅹ'},
 {id:'l10_huntress',n:'Mistress of the Hunt',d:'Reach level 10 with the Huntress.',i:'Ⅹ'},
 {id:'l10_necro',n:'Lord of the Graves',d:'Reach level 10 with the Necromancer.',i:'Ⅹ'},
 {id:'l10_tamer',n:'Leader of the Pack',d:'Reach level 10 with the Beast Tamer.',i:'Ⅹ'}];
/* A save keeps one hero and one difficulty for good, and Boss Rush is closed: feats this save can't reach are left out of
   the list and the count, unless it already has them. */
function achCan(id){const L=save.lock;if(/^rush/.test(id))return typeof rushOpen==='function'&&rushOpen();if(!L)return true;
  return id==='rogue'?L.cls==='rogue':id==='damned'?L.diff===3:id==='duel_all'?false:/^l10_/.test(id)?id.slice(4)===L.cls:true}
const achList=()=>ACH.filter(a=>save.ach[a.id]||achCan(a.id)),achGot=()=>ACH.filter(a=>save.ach[a.id]).length;
save.ach=save.ach&&typeof save.ach==='object'?save.ach:{};
// older saves: credit levels already earned, quietly
for(const k of Object.keys(CLS))if(save.cls[k]&&save.cls[k].lvl>=10)save.ach['l10_'+k]=save.ach['l10_'+k]||Date.now();
if(save.gold>=2000)save.ach.hoard=save.ach.hoard||Date.now();
saveGame();
SFX.ach=()=>{[523,659,784,1047].forEach((f,i)=>tn('triangle',f,f,.5,.07,i*.09));nz(.6,'highpass',5000,3000,1,.05,.3)};
const achQ=[];let achBusy=false;
function grant(id){
  if(save.ach[id])return;const a=ACH.find(a=>a.id===id);if(!a)return;
  save.ach[id]=Date.now();saveGame();achQ.push(a);if(!achBusy)achNext();
}
let achWait=0;
function achNext(){
  if(achQ.length&&achWait<10&&mode==='play'&&floorCard&&floorCard.t<200&&innerWidth>innerHeight&&onTouch()){achWait++;achBusy=true;setTimeout(achNext,500);return}achWait=0;/* on a phone held sideways it would cover the floor's name */
  const a=achQ.shift();if(!a){achBusy=false;return}achBusy=true;sfx('ach');
  const el=$('achpop');el.replaceChildren();const ic=document.createElement('span');ic.className='ai';ic.textContent=a.i;
  const tx=document.createElement('div');const sm=document.createElement('small');sm.textContent='Achievement unlocked';const b=document.createElement('b');b.textContent=a.n;const d=document.createElement('i');d.textContent=a.d;tx.append(sm,b,d);
  el.append(ic,tx);el.classList.remove('on');void el.offsetWidth;el.classList.add('on');
  setTimeout(()=>{el.classList.remove('on');setTimeout(achNext,500)},3600);
}
/* hooks, called from stats and combat code */
function achOnKill(e){
  grant('first');
  if(e.k==='gaoler'&&RS&&!RS.bossFlask)grant('gaoler');
  if(e.k==='vermin')grant('vermin');if(e.k==='abbot')grant('abbot');
  if(ET[e.k].isBoss&&(save.diff??1)===3)grant('damned');
  if(pl.kills>=100)grant('butcher');
}
function achFloorClear(){if(RS&&RS.floorTaken===0)grant('untouched')}
function achLevel(p){if(p.lvl>=10)grant('l10_'+p.cls)}
function achRunEnd(won){achLevel(pl);bAch();if(won){grant('win');if(pl.cls==='rogue')grant('rogue')}if(save.gold>=2000)grant('hoard')}
/* camp list */
let achOpen=false;
function openAch(){achOpen=true;const box=document.createElement('div');box.className='abox';
  const got=achGot(),L=achList();
  const h=document.createElement('div');h.className='thead';const t=document.createElement('h2');t.textContent='Achievements';const s=document.createElement('span');s.textContent=got+' of '+L.length+' unlocked';
  const cl=document.createElement('button');cl.className='go';live(cl,()=>'Close'+kx(onPad()?backKey():kp('P')));cl.onclick=closeAch;h.append(t,s,cl);
  const g=document.createElement('div');g.className='agrid';
  for(const a of L){const on=!!save.ach[a.id],r=document.createElement('div');r.className='arow'+(on?' on':'');
    const ic=document.createElement('span');ic.className='ai';ic.textContent=on?a.i:'?';const tx=document.createElement('div');const b=document.createElement('b');b.textContent=a.n;const d=document.createElement('small');d.textContent=a.d;tx.append(b,d);
    if(on){const dt=document.createElement('em');dt.textContent=new Date(save.ach[a.id]).toLocaleDateString();tx.append(dt)}
    r.append(ic,tx);g.append(r)}
  const bar=document.createElement('div');bar.className='abar';const f=document.createElement('i');f.style.width=(100*got/L.length)+'%';bar.append(f);
  box.append(h,bar,g);$('achs').replaceChildren(box);$('achs').hidden=false;cl.focus()}
function closeAch(){achOpen=false;$('achs').hidden=true;if(atCamp())buildHub()}
