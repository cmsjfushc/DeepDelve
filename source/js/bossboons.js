/* Deepdelve: boss boons and chest boons.
   - After a boss, the boon choice is three Boss boons made from that boss: a rarity of their own, never offered anywhere else.
   - A boon found in a chest or secret room opens a choice of three Common boons, and a gilded vault's a choice of three
     Legendary ones (in co-op one is picked for you).
   Boss boons live in CARD (so stats, the pause screen and co-op find them) but not in CARDS, which every other pool draws from. */
RAR.b={n:'Boss',w:0};
const BB=(boss,id,n,d,o)=>({id,n,d,t:'boon',r:'b',boss,...o});
const BOSSBOONS=[
 // 1 Gorrak, the Gaoler
 BB('GORRAK','bb_shackle','Gaoler\'s Shackles','Your hits have a 30% chance to chill foes, slowing them.',{hit:['chill',.3,1]}),
 BB('GORRAK','bb_collar','Iron Collar','+4 armour and +15 maximum health.',{st:s=>{s.armor+=4;s.hp+=15}}),
 BB('GORRAK','bb_turnkey','Turnkey\'s Haul','Foes drop 40% more gold, and every kill heals 2.',{st:s=>{s.goldX*=1.4;s.life+=2}}),
 // 2 Mother Vermin
 BB('MOTHER VERMIN','bb_plague','Plague Mother','Your hits have a 35% chance to poison foes.',{hit:['poison',.35,1]}),
 BB('MOTHER VERMIN','bb_brood','Brood Hunger','Every kill heals 5.',{st:s=>{s.life+=5}}),
 BB('MOTHER VERMIN','bb_scurry','Scurry','+25% run speed.',{st:s=>{s.spd*=1.25}}),
 // 3 The Bone Abbot
 BB('THE BONE ABBOT','bb_rite','Ossuary Rite','Your special recharges 25% faster and deals 25% more damage.',{st:s=>{s.spCd*=.75;s.spDmg+=.25}}),
 BB('THE BONE ABBOT','bb_boneward','Bone Ward','+3 armour, and foes that strike you take damage back.',{st:s=>{s.armor+=3;s.thorns=1}}),
 BB('THE BONE ABBOT','bb_lastrites','Last Rites','+60% damage to foes under 30% health, and +5% critical chance.',{st:s=>{s.exec=1;s.crit+=.05}}),
 // 4 The Ember Warden
 BB('THE EMBER WARDEN','bb_wflame','Warden\'s Flame','Your hits have a 35% chance to set foes burning, and burning hurts 25% more.',{st:s=>{s.burnD=1.25},hit:['burn',.35,1]}),
 BB('THE EMBER WARDEN','bb_emberheart','Ember Heart','Burn stacks one higher, and +15% damage.',{st:s=>{s.burnX=1;s.dmg+=.15}}),
 BB('THE EMBER WARDEN','bb_ashen','Ashen Guard','You take 15% less damage.',{st:s=>{s.taken*=.85}}),
 // 5 The Drowned King
 BB('THE DROWNED KING','bb_undertow','Undertow','+10% damage, and your hits have a 35% chance to chill foes.',{st:s=>{s.dmg+=.1},hit:['chill',.35,1]}),
 BB('THE DROWNED KING','bb_breath','Drowned Breath','+30 maximum health.',{st:s=>{s.hp+=30}}),
 BB('THE DROWNED KING','bb_tide','Tidal Crown','Every kill heals 3, and +10% critical chance.',{st:s=>{s.life+=3;s.crit+=.1}}),
 // 6 Rimehold
 BB('RIMEHOLD','bb_mantle','Rime Mantle','+5 armour. −5% run speed.',{st:s=>{s.armor+=5;s.spd*=.95}}),
 BB('RIMEHOLD','bb_frostbite','Frostbite','Your hits have a 50% chance to chill foes.',{hit:['chill',.5,1]}),
 BB('RIMEHOLD','bb_shatter','Shatter','Your hits have a 20% chance to chill foes. +40% damage to chilled or frozen foes.',{shatter:1,hit:['chill',.2,1]}),
 // 7 Mother Mycel
 BB('MOTHER MYCEL','bb_bloom','Spore Bloom','Your hits have a 20% chance to poison foes. Those that die poisoned burst, poisoning the foes around them.',{bloom:1,hit:['poison',.2,1]}),
 BB('MOTHER MYCEL','bb_mycelium','Mycelium','Your hits have a 40% chance to poison foes.',{hit:['poison',.4,1]}),
 BB('MOTHER MYCEL','bb_rot','Rot Feast','Every kill heals 4, and +20 maximum health.',{st:s=>{s.life+=4;s.hp+=20}}),
 // 8 The Archivist
 BB('THE ARCHIVIST','bb_annot','Annotated','Your special recharges 35% faster.',{st:s=>{s.spCd*=.65}}),
 BB('THE ARCHIVIST','bb_margin','Marginalia','+15% critical chance.',{st:s=>{s.crit+=.15}}),
 BB('THE ARCHIVIST','bb_lastpage','Your Last Page','Once per floor, a killing blow leaves you at 1 health. +10 maximum health.',{st:s=>{s.sw=Math.max(s.sw||0,1);s.hp+=10}}),
 // 9 Old Grinder
 BB('OLD GRINDER','bb_gears','Grinding Gears','+25% damage. −5% run speed.',{st:s=>{s.dmg+=.25;s.spd*=.95}}),
 BB('OLD GRINDER','bb_steam','Steam Valve','Foes that strike you take damage back and catch fire.',{st:s=>{s.thorns=1},steam:1}),
 BB('OLD GRINDER','bb_scrap','Scrap Plating','+6 armour.',{st:s=>{s.armor+=6}}),
 // 10 The Crimson Cardinal
 BB('THE CRIMSON CARDINAL','bb_communion','Communion','Your hits have a 40% chance to make foes bleed.',{hit:['bleed',.4,1]}),
 BB('THE CRIMSON CARDINAL','bb_tithe','Blood Tithe','Every kill heals 6.',{st:s=>{s.life+=6}}),
 BB('THE CRIMSON CARDINAL','bb_redmass','Red Mass','+30% damage. You take 10% more damage.',{st:s=>{s.dmg+=.3;s.taken*=1.1}}),
 // 11 The Prism Wyrm
 BB('THE PRISM WYRM','bb_prism','Prism Edge','+20% critical chance, and critical hits make foes bleed.',{st:s=>{s.crit+=.2;s.critBleed=1}}),
 BB('THE PRISM WYRM','bb_refract','Refraction','Every kill blasts the foes around it with light.',{refract:1}),
 BB('THE PRISM WYRM','bb_scales','Crystal Scales','+4 armour and +20 maximum health.',{st:s=>{s.armor+=4;s.hp+=20}}),
 // 12 The Storm Marshal
 BB('THE STORM MARSHAL','bb_chain','Chain Lightning','Your hits have a 25% chance to strike another foe nearby with lightning.',{chain:1}),
 BB('THE STORM MARSHAL','bb_haste','Marshal\'s Haste','+25% run speed, and your special recharges 20% faster.',{st:s=>{s.spd*=1.25;s.spCd*=.8}}),
 BB('THE STORM MARSHAL','bb_thunder','Thunder Step','+10% damage, and each kill gives +40% run speed for 3 seconds.',{st:s=>{s.dmg+=.1;s.rush=1}}),
 // 13 The Scarab Pharaoh
 BB('THE SCARAB PHARAOH','bb_hoard','Pharaoh\'s Hoard','Foes drop twice the gold.',{st:s=>{s.goldX*=2}}),
 BB('THE SCARAB PHARAOH','bb_swarm','Scarab Swarm','Your hits have a 30% chance to poison and a 30% chance to make foes bleed.',{hit:['poison',.3,1],hit2:['bleed',.3,1]}),
 BB('THE SCARAB PHARAOH','bb_embalm','Embalmed','+40 maximum health. −5% run speed.',{st:s=>{s.hp+=40;s.spd*=.95}}),
 // 14 Your Reflection
 BB('YOUR REFLECTION','bb_mirror','Mirror Image','+2 armour, and foes that strike you take damage back.',{st:s=>{s.armor+=2;s.thorns=1}}),
 BB('YOUR REFLECTION','bb_learned','Learned Everything','+20% damage and +10% critical chance.',{st:s=>{s.dmg+=.2;s.crit+=.1}}),
 BB('YOUR REFLECTION','bb_self','Second Self','Once per floor, a killing blow leaves you at 1 health. You take 10% less damage.',{st:s=>{s.sw=Math.max(s.sw||0,1);s.taken*=.9}}),
 // 15 The First King
 BB('THE FIRST KING','bb_crown','Crown of Ages','+20% damage, +20 maximum health and +2 armour.',{st:s=>{s.dmg+=.2;s.hp+=20;s.armor+=2}}),
 BB('THE FIRST KING','bb_decree','Royal Decree','+60% damage to foes under 30% health, and every kill heals 3.',{st:s=>{s.exec=1;s.life+=3}}),
 BB('THE FIRST KING','bb_kingfire','King\'s Fire','Your hits have a 30% chance to set foes burning, and burn stacks one higher.',{st:s=>{s.burnX=1},hit:['burn',.3,1]})];
for(const c of BOSSBOONS)CARD[c.id]=c;
const bossBoonsFor=fl=>{const B=BOSSES[fl-1];return B?BOSSBOONS.filter(c=>c.boss===B.name):[]};
const bbHas=k=>pl&&pl.cards&&pl.cards.some(id=>CARD[id]&&CARD[id][k]);

/* the boss you just beat sets the next offer: from leaving its floor until the new floor starts */
let BBFOR=0;
{const _nf=nextFloor;nextFloor=function(){if(!(typeof duelOn==='function'&&duelOn()))BBFOR=depth;return _nf.apply(this,arguments)}}
{const _cf=cardOnFloor;cardOnFloor=function(){BBFOR=0;return _cf.apply(this,arguments)}}
{const _sr=startRun;startRun=function(...a){BBFOR=0;CHESTPICK=null;return _sr(...a)}}
{const _dco=drawCardOffer;drawCardOffer=function(){
  if(BBFOR&&!(typeof duelOn==='function'&&duelOn())){const own=new Set(pl.cards),L=bossBoonsFor(BBFOR).filter(c=>!own.has(c.id));
    if(rerolling){const R=BOSSBOONS.filter(c=>!own.has(c.id)&&!L.includes(c)),out=[];while(out.length<3&&R.length)out.push(R.splice(ri(0,R.length-1),1)[0]);if(out.length)return out}
    if(L.length)return L.slice()}
  if(CHESTPICK){const own=new Set(pl.cards),L=CARDS.filter(c=>c.r===CHESTPICK.r&&c.t!=='pact'&&!own.has(c.id)&&cardFits(c)),out=[];
    while(out.length<3&&out.length<L.length){const c=pick(L);if(!out.includes(c))out.push(c)}if(out.length)return out}
  return _dco()}}
/* the pick screen says whose spoils these are. A Twist of Fate swaps the boss's three for Boss boons of other foes, and draws new ones from a chest */
{const _sc=showCards;showCards=function(done){
  const boss=BBFOR&&!(typeof duelOn==='function'&&duelOn())?BOSSES[BBFOR-1]:null;
  if(CHESTPICK){const real=seeded;seeded=(t,f)=>f();try{_sc(done)}finally{seeded=real}}else _sc(done);
  if(!picking)return;const box=$('pick').querySelector('.pbox');
  if(boss&&picking.offer.every(c=>c.r==='b')){box.classList.add('bosspick');const h=box.querySelector('h2');if(h)h.textContent='Spoils of '+bbName(boss.name);
    const sub=box.querySelector('.psub');if(sub)sub.textContent=(rerolling?'Fate twists: Boss boons from other foes.':'Boss boons, made from the foe you just beat.')+' Choose one; your hero keeps it for later runs.'}
  if(CHESTPICK){const lg=CHESTPICK.r==='l',h=box.querySelector('h2');if(h)h.textContent=lg?'A legendary find':'A boon in the chest';const sub=box.querySelector('.psub');if(sub)sub.textContent='Choose one '+(lg?'legendary':'common')+' boon. Your hero keeps it for later runs.'}}}
const bbName=n=>n.toLowerCase().replace(/(^|\s)\S/g,m=>m.toUpperCase()).replace(/ Of /g,' of ').replace(/-king$/,'-King');

/* ---------- chest boons: a choice of three Common boons, with the game held still ---------- */
let CHESTPICK=null;
{const _g=grab;grab=function(it){
  if((it.k!=='card'&&it.k!=='legend')||(typeof PLAYERS!=='undefined'&&PLAYERS.filter(p=>!p.gone).length>1))return _g(it);// co-op: one is picked for you
  const lg=it.k==='legend',r=lg?'l':'c',own=new Set(pl.cards);
  if(!CARDS.some(c=>c.r===r&&c.t!=='pact'&&!own.has(c.id)&&cardFits(c)))return _g(it);// none left to choose from: the old gift
  if(lg){burst(it.x+5,it.y+5,'#f0c85a',40,{sp:3,glow:1,g:-.04,life:44});rings.push({x:it.x+5,y:it.y+5,r:50,t:0,c:'240,200,90'});sfx('legend')}
  else burst(it.x+5,it.y+5,'#9ec4e8',22,{sp:2,glow:1,g:-.04,life:34});
  hudKey='';CHESTPICK={r};pl.vx=0;
  showCards(()=>{CHESTPICK=null;hudKey=''});if(!picking)CHESTPICK=null}}
// in co-op the chest still gives a Common boon, not a Rare one
{const _gc=giveCard;giveCard=function(rar){return _gc(rar==='r'?'c':rar)}}
{const _t=tick;tick=function(){if(CHESTPICK&&picking&&mode==='play'){pollPad();pressed.clear();return}return _t()}}

// chests can hold a boon too: often in a hidden cache, now and then in a plain chest
{const _oc=openChest;openChest=function(c){const was=c.open;_oc(c);if(was||c.wall||!c.open||!pl||(typeof training!=='undefined'&&training))return;
  if(Math.random()<(c.rich?.35:.08))pickups.push({x:c.x+3,y:c.y-12,w:10,h:10,vy:-3.4,k:'card',t:0})}}

/* ---------- boss boon effects ---------- */
{const _de=damageEnemy;damageEnemy=function(e,d,dir,kb,o={}){
  const p=pl,mine=p&&p.cards&&!o.dot&&!o.env&&!e.dead&&e.k!=='duelist';
  if(mine&&typeof d==='number'&&bbHas('shatter')&&(e.frz>0||e.sts&&e.sts.chill))d=Math.round(d*1.4);
  const r=_de(e,d,dir,kb,o);if(!mine||r==='blocked')return r;
  for(const id of p.cards){const c=CARD[id];if(!c||c.r!=='b')continue;
    for(const h of[c.hit,c.hit2])if(h&&!e.dead&&Math.random()<h[1])addStatus(e,h[0],h[2]);
    if(c.chain&&Math.random()<.25){const x=e.x+e.w/2,y=e.y+e.h/2,q=nearFoes(x,y,90,e).sort((a,b)=>Math.abs(a.x-e.x)-Math.abs(b.x-e.x))[0];
      if(q){const qx=q.x+q.w/2,qy=q.y+q.h/2;for(let i=0;i<=6;i++)burst(lerp(x,qx,i/6)+rf(-3,3),lerp(y,qy,i/6)+rf(-4,4),'#d8e8ff',1,{sp:.4,glow:1,life:10,g:0});sfx('zap',qx);damageEnemy(q,Math.round(baseDmg()*.6),Math.sign(qx-x)||1,1,{env:1})}}}
  return r}}
{const _ke=killEnemy;killEnemy=function(e){const pois=!!(e.sts&&e.sts.poison),was=e.dead;_ke(e);if(was||!e.dead||!pl||e.k==='duelist')return;
  const x=e.x+e.w/2,y=e.y+e.h/2;
  if(pois&&bbHas('bloom')){burst(x,y,'#8affb0',16,{sp:1.6,glow:1,life:30,g:-.03});for(const q of nearFoes(x,y,48,e))addStatus(q,'poison',2)}
  if(bbHas('refract')){rings.push({x,y,r:42,t:0,c:'200,220,255'});burst(x,y,'#e8f0ff',14,{sp:3,glow:1,life:16,streak:1});for(const q of nearFoes(x,y,42,e))damageEnemy(q,Math.round(baseDmg()*.9),Math.sign(q.x-e.x)||1,2,{env:1})}}}
{const _hp=hurtPlayer;hurtPlayer=function(d,fromX,trap){const r=_hp(d,fromX,trap);
  if(r===true&&!trap&&bbHas('steam')&&typeof fromX==='number'){const e=enemies.filter(q=>!q.dead&&!q.hide&&q.k!=='duelist').sort((a,b)=>Math.abs(a.x+a.w/2-fromX)-Math.abs(b.x+b.w/2-fromX))[0];
    if(e&&Math.abs(e.x+e.w/2-fromX)<60){addStatus(e,'burn',2);burst(e.x+e.w/2,e.y+e.h/2,'#e8e0d0',10,{sp:1.4,g:-.06,life:24})}}
  return r}}

/* ---------- boons are kept: each hero keeps the boons it found (not pacts), from run to run ----------
   Saved at the end of each floor and each run, given back when a run starts. Not in daily runs or duels. */
const keepable=id=>{const c=CARD[id];return c&&c.t!=='pact'&&c.t!=='curse'&&!(typeof COCARDS!=='undefined'&&COCARDS.includes(c))};
/* a hero's kept boons, the ones that come along last: those chosen in camp (save.keepSel, js/boonkit.js), then the newest */
function keepList(cls){const L=((save.keep&&save.keep[cls])||[]).filter(id=>CARD[id]),S=((save.keepSel&&save.keepSel[cls])||[]).filter(id=>L.includes(id));return L.filter(id=>!S.includes(id)).concat(S)}
function keepBoons(){if(!pl||!save||daily||(typeof duelOn==='function'&&duelOn())||(typeof training!=='undefined'&&training))return;
  const k=save.keep||(save.keep={}),had=k[pl.cls]||[],now=pl.cards.filter(id=>keepable(id)&&id!==pl.prep);
  k[pl.cls]=[...new Set([...had,...now])];saveGame()}
{const _cf=cardOnFloor;cardOnFloor=function(){keepBoons();return _cf.apply(this,arguments)}}
{const _er=endRun;endRun=function(won){keepBoons();return _er.apply(this,arguments)}}
{const _sr=startRun;startRun=function(cls,fl,dly){const r=_sr.apply(this,arguments);
  if(!pl||dly||RUNCONT||(typeof duelOn==='function'&&duelOn())||(typeof training!=='undefined'&&training))return r;
  const L=keepList(pl.cls).filter(id=>!pl.cards.includes(id)).slice(-BOONSTART);// room is left under the cap for new finds
  if(L.length){for(const id of L){pl.cards.push(id);CARD[id].once?.(pl)}restat();pl.hp=pl.max;
    setTimeout(()=>toast(L.length+' boon'+(L.length>1?'s':'')+' kept','They came with you from your last runs'),900)}
  return r}}
// camp shows the boons this hero keeps
{const _bh=buildHub;buildHub=function(){const r=_bh.apply(this,arguments);try{const kit=$('ov').querySelector('.ckit');if(!kit||kit.querySelector('.kboons'))return r;
  const L=((save.keep&&save.keep[selCls])||[]).map(id=>CARD[id]).filter(Boolean);
  const dd=cEl('dd','kboons');if(!L.length)dd.textContent='None yet. Boons you find are kept for your next runs.';
  else for(const c of L){const s=cEl('span','kchip rar-'+c.r,c.n);s.title=c.d;dd.append(s)}
  kit.append(cEl('dt','','Boons ('+L.length+')'),dd)}catch(e){}return r}}

/* ---------- boon cap: a hero carries at most BOONCAP boons in a run. A new one over the cap opens a swap screen:
   drop any carried boon (or the new one). Works for every source (chest, boss, vault, shop, events) because it
   watches the list. Co-op: the oldest boon is dropped for you. Kept boons come back at most BOONSTART per run. */
const BOONCAP=15,BOONSTART=10;let SWAP=false;
const cursedBoon=(p,id)=>(p.cursed||[]).includes(id);// put on by an event: it can't be dropped
function dropBoon(id,run){const i=pl.cards.indexOf(id);if(i<0||cursedBoon(pl,id))return false;pl.cards.splice(i,1);
  if(id==='flask'&&pl.potMax>1){pl.potMax--;pl.pot=Math.min(pl.pot,pl.potMax)}
  const k=!run&&save.keep&&save.keep[pl.cls];/* `run`: it only leaves this run, not the hero's kept boons */if(k){const j=k.indexOf(id);if(j>=0){k.splice(j,1);saveGame()}}
  restat();return true}
/* one new boon at a time: it stands on top, the carried ones below. Choosing one only marks it; the button under the list drops it */
function swapScreen(){SWAP=true;const el=$('pick'),box=cEl('div','pbox cpick bswap'),nid=pl.cards[pl.cards.length-1],N=CARD[nid]||{n:'the new boon',d:'',r:'c'};let sel=null;
  const done=(id,t)=>{dropBoon(id);SWAP=false;el.hidden=true;hudKey='';toast(t,(CARD[id]||N).n)},tag=c=>(RAR[c.r]||RAR.c).n;
  const nw=cEl('div','snew rar-'+(N.r||'c'));nw.append(cEl('small','','New '+tag(N).toLowerCase()+' boon'),cEl('b','',N.n),cEl('span','',N.d));
  box.append(cEl('h2','','Too many boons'),nw,cEl('p','psub','You carry '+BOONCAP+', the most you can. '+(cursedBoon(pl,nid)?'A curse stays':'To take it')+', '+(cursedBoon(pl,nid)?'so choose a boon to drop for good.':'choose one to drop for good.')));
  const row=cEl('div','srow'),take=mkBtn('Choose one to drop','go',()=>{if(sel)done(sel,'Dropped')});take.disabled=true;
  for(const id of pl.cards.slice(0,-1)){const c=CARD[id];if(!c||cursedBoon(pl,id))continue;const b=cEl('button','sboon rar-'+(c.r||'c'));b.setAttribute('aria-pressed','false');b.append(cEl('b','',c.n),cEl('small','',tag(c)),cEl('span','',c.d));
    b.onclick=()=>{sel=id;for(const q of row.children){const on=q===b;q.classList.toggle('sel',on);q.setAttribute('aria-pressed',on)}take.disabled=false;take.textContent='Drop '+c.n;sfx('pick')};row.append(b)}
  const ft=cEl('div','crow2');ft.append(take);if(!cursedBoon(pl,nid))ft.append(mkBtn('Leave '+N.n+' behind','go alt',()=>done(nid,'Left behind')));
  box.append(row,ft);el.replaceChildren(box);el.hidden=false;sfx('pickup');if(inputMode==='pad')row.querySelector('button')?.focus()}
/* a boon screen can open in the middle of a fight: the presses of someone still attacking don't choose anything.
   It listens after half a second, or 0.4 s after the last early press (at most 2 s) */
let pickT=0,pickQ=0;new MutationObserver(()=>{if(!$('pick').hidden){pickT=performance.now();pickQ=pickT+500}}).observe($('pick'),{attributes:true,attributeFilter:['hidden']});
const boonUp=()=>!!(picking||SWAP||(typeof SOULSEL!=='undefined'&&SOULSEL));
const pickHush=()=>{const n=performance.now();if(n>pickQ||n-pickT>2000)return false;pickQ=Math.max(pickQ,n+400);return true};
addEventListener('click',e=>{if(boonUp()&&$('pick').contains(e.target)&&pickHush()){e.preventDefault();e.stopImmediatePropagation()}},true);
addEventListener('focusin',()=>{if(boonUp()&&inputMode==='pad')pickHush()}); // a controller's first press only marks a card, and counts as an early one
{const _t=tick;tick=function(){
  if(SWAP){if(!pl||!pl.cards||pl.cards.length<=BOONCAP||mode!=='play'){SWAP=false;$('pick').hidden=true}else{if(typeof pollPad==='function')pollPad();pressed.clear();return}}
  try{if(pl&&pl.cards&&(PLAYERS.length||pl.cards.length>BOONCAP)&&mode==='play'&&!picking&&!(typeof shopOpen!=='undefined'&&shopOpen)&&!CHESTPICK&&$('pick').hidden){
    if(MP.kind||(typeof NET!=='undefined'&&NET.role)){if(!isClient())eachP(p=>{while(p&&p.cards.length>BOONCAP){const id=p.cards.find(i=>!cursedBoon(p,i)),c=CARD[id];if(!dropBoon(id,1))break;toast('Boon cap',(c?c.n:'A boon')+' made room for a new one')}})}
    else{swapScreen();pressed.clear();return}}}catch(e){SWAP=false}
  return _t()}}
{const _pm=padMenu;padMenu=function(){if(SWAP)return $('pick');return _pm()}}
// the pause screen counts them and lets you drop one (click twice)
{const _pe=pauseExtras;pauseExtras=function(){const out=_pe();try{const w=out[0];if(!w||!w.classList.contains('pcards')||!pl||!pl.cards)return out;
  const h=w.querySelector('h3');if(h)h.textContent='Boons this run ('+pl.cards.length+'/'+BOONCAP+')';
  if(MP.kind==='local'||(typeof duelOn==='function'&&duelOn()))return out;
  const chips=[...w.querySelectorAll('.pchip')],ids=[...pl.cards];
  chips.forEach((s,i)=>{const id=ids[i];if(!id)return;if(cursedBoon(pl,id)){s.append(cEl('em','pdrop pstays','Curse, stays'));return}s.style.cursor='pointer';s.setAttribute('role','button');s.tabIndex=0;const dl=cEl('em','pdrop','Drop');s.append(dl);let armed=false;
    const go=()=>{if(armed&&performance.now()-armed<400)return;if(!armed){armed=performance.now();s.classList.add('arm');s.title='Choose it again to drop this boon';dl.textContent='Drop for good?';return}
      if(typeof isClient==='function'&&isClient())netSend(netHostLink(),{t:'dropb',id});
      dropBoon(id);toast('Dropped',CARD[id].n);buildPause()};
    s.onclick=go;s.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}}});
  w.append(live(cEl('p','psub'),()=>onPad()?`Press ${padName(0)} on a boon twice to drop it for good.`:(onTouch()?'Tap':'Click')+' a boon twice to drop it for good.'))}catch(e){}return out}}
