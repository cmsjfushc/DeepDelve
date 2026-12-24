/* Deepdelve: the Bestiary. Every foe, mini-boss and boss gets a page once you have seen it: a portrait drawn with the
   game's own rig, what it does, how to beat it, and how many you have killed. A second tab holds the lore pages. */
const BEAST=[
 ['rat','Plague Rat','Quick, weak, and never alone. Bites at your ankles.','Anything kills it. Don\'t let three surround you.'],
 ['goblin','Goblin Cutthroat','Winds up a stab, then lunges across the gap.','Back off when it raises the knife, then punish the miss.'],
 ['skeleton','Skeleton Archer','Keeps its distance and looses arrows.','Close in fast, or knock its arrows out of the air.'],
 ['ogre','Ogre Brute','Slow and enormous. Its club smash shakes the floor.','The smash leaves it open for a long moment. Roll through, hit its back.'],
 ['wraith','Wraith','A drifting cloak that swoops at you from the air.','Hit it as it pulls out of the swoop. Air attacks work well.'],
 ['hound','Mangy Hound','Fast. Crouches and growls before it pounces.','Roll the pounce, then hit it while it skids.'],
 ['bat','Cave Bat','Flutters around your head in groups, then dives.','A single hit kills. Swing upward as it dives.'],
 ['shield','Shieldbearer','Blocks everything from the front, arrows too.','Get behind it, bait the shield bash, or break the guard with a heavy blow.'],
 ['xbow','Crossbowman','Takes careful aim with a heavy bolt.','The bolt flies straight. Jump it or break line of sight.'],
 ['shaman','Goblin Shaman','Heals other foes and throws slow hexes.','Kill it first. It is fragile.'],
 ['bloat','Bloat','Shambles toward you and swells up to burst.','Hit it from range, or back off when it starts to swell.'],
 ['burrower','Burrower','Moves under the floor and erupts beneath you.','Watch for the moving dirt. Step aside when it stops.'],
 ['revenant','Revenant','Falls into a pile of bones... and gets back up.','Break the pile before it rises again.'],
 ['banshee','Banshee','Half there. Only solid when she screams.','Wait for the scream, roll it, then strike while she is solid.'],
 ['imp','Ember Imp','Cackles from above and lobs fireballs.','Fireballs arc: keep moving. Ranged attacks bring it down.'],
 ['golem','Forge Golem','Armoured. Slams the floor, then vents its core.','Wait for the vent and hit the glowing core for big damage.'],
 ['drowned','Drowned Knight','Rusted, waterlogged, still swinging a heavy blade.','Its wind-up is long. Roll in and hit it from behind.'],
 ['eel','Crypt Eel','Hides under the water and leaps out to bite.','Can\'t be hurt while submerged. Hit it when it leaps.'],
 ['wisp','Lantern Wisp','A floating ghost-light that fires homing orbs.','Shoot the orbs down, or close in. It has little health.'],
 ['mini_2','Bram the Butcher','A huge ogre with a meat hook and a habit of rampaging.','Jump the hook. When he rampages, let him hit the wall.'],
 ['mini_3','Sister Marrow','Blinks around the hall, firing hex fans and calling bats.','Watch where she reappears. Clear the bats quickly.'],
 ['mini_4','Cinderfang','A giant ember hound. Three pounces, burning ground.','Count the pounces. Stay off the fire.'],
 ['mini_5','Captain Silt','A drowned captain with a boomerang anchor and an undertow.','Fight the pull with a roll, and duck the anchor on its way back.'],
 ['gaoler','Gorrak, the Gaoler','Boss of the Gatehouse. Flail slams, sweeps and a hook.','His slam has a long wind-up. Punish after every big swing.'],
 ['vermin','Mother Vermin','Boss of the Cellars. Charges, rears up, spews plague.','Get out of the gas. Her charge always ends in a stop.'],
 ['abbot','The Bone Abbot','Boss of the Ossuary. Floats, rains bone spears, summons.','Bone spears fall where the floor glows. Hit him as he lands.'],
 ['boss','The Ember Warden','Boss of the Ember Vault. Fire waves, charges, leaps.','Jump the fire waves. He is open after every leap.'],
 ['dking','The Drowned King','Lord of the Sunken Crypt. Surges, trident, geysers.','Watch the rings on the floor for geysers. Never stand in the water when he dives.']];
const BIDX=Object.fromEntries(BEAST.map((b,i)=>[b[0],i]));
const bkey=e=>e.mini?'mini_'+depth:e.k;
function bSeen(k){if(!save||!BIDX.hasOwnProperty(k))return;save.seen=save.seen||{};if(!save.seen[k]){save.seen[k]=1;saveGame();if(pl&&save.runs>0&&!(typeof training!=='undefined'&&training))toast('New Bestiary entry',BEAST[BIDX[k]][1]);bAch()}}
{const _ue=updEnemy;updEnemy=function(e){_ue(e);if(e.aggro&&!e.dead&&!e._bs&&!(typeof training!=='undefined'&&training)){e._bs=1;bSeen(bkey(e))}}}
{const _k=killEnemy;killEnemy=function(e){const was=e.dead;_k(e);if(was||!e.dead||(typeof training!=='undefined'&&training))return;const k=bkey(e);if(!BIDX.hasOwnProperty(k))return;save.kc=save.kc||{};save.kc[k]=(save.kc[k]||0)+1;if(!e._bs){e._bs=1;bSeen(k)}}}
{const _er=endRun;endRun=function(won){saveGame();return _er(won)}}
function bAch(){const reg=BEAST.filter(b=>!b[0].startsWith('mini_')&&!ET[b[0]]?.isBoss).map(b=>b[0]);if(reg.every(k=>save.seen&&save.seen[k]))grant('bestiary');if(BEAST.every(b=>b[0].startsWith('mini_')||save.seen&&save.seen[b[0]]))grant('bestiary_all');
  const L=Object.keys(save.lore||{}).length;if(L>=8)grant('scholar');if(L>=LORE.length)grant('lorekeeper')}
ACH.push({id:'bestiary',n:'Naturalist',d:'Fill in a Bestiary page for every common foe.',i:'❦'},{id:'bestiary_all',n:'Monster Hunter',d:'Meet every foe and every boss in the Bestiary. Mini-bosses are not needed.',i:'☬'},
  {id:'scholar',n:'Scholar',d:'Find 8 lore pages.',i:'✎'},{id:'lorekeeper',n:'Lorekeeper',d:'Find every lore page and learn what happened to the keep.',i:'❧'});
{const _g=grab;grab=function(it){const r=_g(it);if(it.k==='lore')bAch();return r}}
/* portraits drawn with the real enemy art */
const BBOX={};let BBC=null;
function beastBox(e){const W=400,H=320,ox=200,oy=250;if(!BBC){BBC=document.createElement('canvas');BBC.width=W;BBC.height=H}const g=BBC.getContext('2d',{willReadFrequently:true});
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.clearRect(0,0,W,H);g.save();g.translate(ox-(e.x+e.w/2),oy-(e.y+e.h));g.lineJoin='round';g.lineCap='round';const kt=TINT;try{drawEnemy(g,e,0)}catch(err){}TINT=kt;g.restore();
  const d=g.getImageData(0,0,W,H).data;let x0=W,x1=0,y0=H,y1=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(d[(y*W+x)*4+3]>120){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  return x1<x0?[-e.w/2,-e.h,e.w/2,0]:[x0-ox,y0-oy,x1+1-ox,y1+1-oy]}
/* the pages, in the order you meet them; mini-bosses are only listed when they are turned on or already met */
const bFloor=k=>{const i=BOSSES.findIndex(b=>b.k===k);return i<0?0:i+1},bGot=k=>!!(save.seen&&save.seen[k]);
function bestPages(){const C=[],M=[],U=[],D=[];for(const b of BEAST){const k=b[0];if(k.startsWith('mini_')){if(SET.minis==='on'||bGot(k))M.push(b)}else if(!ET[k]?.isBoss)C.push(b);else(bFloor(k)>16?D:U).push(b)}
  U.sort((a,b)=>(bFloor(a[0])||4.5)-(bFloor(b[0])||4.5));return[['Foes',C],['Mini-bosses',M],['Bosses, floors 1 to 16',U],['Bosses, floors 17 to 50',D]].filter(x=>x[1].length)}
const bestCount=()=>{const L=bestPages().flatMap(x=>x[1]);return L.filter(b=>bGot(b[0])).length+'/'+L.length};
function beastPortrait(c,k,locked){const g=c.getContext('2d'),W=c.width,H=c.height;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);
  const bg=g.createRadialGradient(W/2,H*.6,4,W/2,H*.6,W*.7);bg.addColorStop(0,locked?'#1a181c':'#2a2430');bg.addColorStop(1,'#0c0a0e');g.fillStyle=bg;g.fillRect(0,0,W,H);
  const mk=k.startsWith('mini_')?MINIS[+k.slice(5)]:null,ek=mk?mk.k:k,T=ET[ek];if(!T)return;
  const e={k:ek,x:cam.x+120,y:120,w:T.w,h:T.h,px:0,py:0,vx:0,vy:0,face:1,st:ek==='revenant'?'walk':'walk',t:20,ph:3,id:7,onGround:true,hp:1,max:1,flash:0,alert:0,dot:null,cd:0,aggro:true,alpha:1,eyes:1};
  if(mk){e.scl=mk.scl;e.w=Math.round(T.w*mk.scl);e.h=Math.round(T.h*mk.scl)}e.px=e.x;e.py=e.y;
  // the size of the drawing itself (long weapons, wings and halos included), so every one fits its frame
  const B=BBOX[k]||(BBOX[k]=beastBox(e)),s=Math.min(6,W*.92/(B[2]-B[0]),H*.8/(B[3]-B[1])),cx=(B[0]+B[2])/2,by=T.fly?H*.5-(B[1]+B[3])/2*s:Math.min(H*.86,H*.94-B[3]*s);
  g.save();g.translate(W/2-cx*s,by);g.scale(s,s);g.translate(-(e.x+e.w/2),-(e.y+e.h));g.lineJoin='round';g.lineCap='round';
  const keepT=TINT;if(locked)e._tint='#050407';try{drawEnemy(g,e,0)}catch(err){}TINT=keepT;g.restore();
  g.fillStyle='rgba(255,255,255,.04)';g.fillRect(0,H*.86,W,1)}
/* the book */
let bestOpen=false,bestTab='foes';
function openBestiary(sel){bestOpen=true;const el=$('pick'),box=document.createElement('div');box.className='pbox bestbox';
  const h=document.createElement('h2');h.textContent='The Bestiary';const loreN=Object.keys(save.lore||{}).length;
  const tabs=document.createElement('div');tabs.className='folktabs';tabs.append(mkBtn(`Foes ${bestCount()}`,'go alt'+(bestTab==='foes'?' sel':''),()=>{bestTab='foes';openBestiary()}),mkBtn(`Lore ${loreN}/${LORE.length}`,'go alt'+(bestTab==='lore'?' sel':''),()=>{bestTab='lore';openBestiary()}));
  box.append(h,tabs);
  if(bestTab==='foes'){const wrap=document.createElement('div');wrap.className='bestwrap';const grid=document.createElement('div');grid.className='bestgrid';const todo=[];const det=document.createElement('div');det.className='bestdet';
    const show=k=>{const b=BEAST[BIDX[k]],seen=save.seen&&save.seen[k];det.replaceChildren();const c=document.createElement('canvas');c.width=220;c.height=180;beastPortrait(c,k,!seen);
      const n=document.createElement('h3');n.textContent=seen?b[1]:'???';const d=document.createElement('p');const fl=bFloor(k);d.textContent=seen?(fl?`Floor ${fl}${fl>16?', '+FLOORS[fl-1]:''}. `:'')+b[2]:fl?`Waits for you on floor ${fl}.`:'You have not met this one yet.';
      const w=document.createElement('p');w.className='bweak';w.textContent=seen?'How to beat it: '+b[3]:'';const kc=document.createElement('small');kc.textContent=seen?'Slain: '+((save.kc&&save.kc[k])||0):'';det.append(c,n,d,w,kc);
      grid.querySelectorAll('button').forEach(x=>x.classList.toggle('sel',x.dataset.k===k))};
    for(const[gn,GL]of bestPages()){grid.append(Object.assign(document.createElement('h4'),{textContent:gn}));for(const b of GL){const k=b[0],seen=save.seen&&save.seen[k],bt=document.createElement('button');bt.className='bcell'+(seen?'':' locked')+(ET[b[0]]?.isBoss?' boss':k.startsWith('mini_')?' mini':'');bt.dataset.k=k;
      const c=document.createElement('canvas');c.width=c.height=64;bt.append(c);bt.title=seen?b[1]:'Not met yet';bt.onclick=()=>show(k);bt.onfocus=()=>show(k);grid.append(bt);todo.push(()=>beastPortrait(c,k,!seen))}}
    // a few pictures a frame, so opening the book never stalls the game
    const fill=()=>{if(!grid.isConnected&&n0++>2)return;for(const f of todo.splice(0,8))f();if(todo.length)requestAnimationFrame(fill)};let n0=0;requestAnimationFrame(fill);

    wrap.append(grid,det);box.append(wrap);setTimeout(()=>show(sel||BEAST.find(b=>save.seen&&save.seen[b[0]])?.[0]||'rat'),0)}
  else{const L=document.createElement('div');L.className='lorelist';for(const l of LORE){const f=save.lore&&save.lore[l.id],d=document.createElement('div');d.className='lorei'+(f?'':' locked');const b=document.createElement('b');b.textContent=f?l.t:'A missing page';const p=document.createElement('p');p.textContent=f?l.x:'Somewhere in the keep. Look for cracked walls.';d.append(b,p);L.append(d)}box.append(L)}
  box.append(live(mkBtn('','go',closeBestiary),()=>'Close'+kx(backKey())));el.replaceChildren(box);el.hidden=false;if(inputMode==='pad')box.querySelector('.bcell,button')?.focus()}
function closeBestiary(){if(!bestOpen)return;bestOpen=false;$('pick').hidden=true;if(typeof atCamp==='function'&&atCamp())buildHub()}
addEventListener('keydown',e=>{if(bestOpen&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();closeBestiary()}},true);
{const _pm=padMenu;padMenu=function(){if(bestOpen)return $('pick');return _pm()}}
{const _t=tick;tick=function(){if(bestOpen){if(pressed.has('P'))closeBestiary();pressed.clear();return}return _t()}}
{const _bh=buildHub;buildHub=function(){_bh();const row=$('hub').querySelector('.hbtns');if(row){const b=mkBtn('Bestiary '+bestCount(),'go alt',()=>openBestiary());const a=[...row.children].find(x=>/^Achievements/.test(x.textContent));a?a.after(b):row.prepend(b)}}}
/* older saves: anything already killed counts as seen */
if(save&&save.ach){save.seen=save.seen||{};if(save.ach.first)save.seen.rat=save.seen.rat||0;if(save.ach.gaoler||save.ach.win)for(const k of['gaoler','rat','goblin','xbow','hound','bat','shaman'])save.seen[k]=save.seen[k]||1;if(save.ach.vermin)save.seen.vermin=1;if(save.ach.abbot)save.seen.abbot=1;if(save.ach.win)save.seen.boss=1;for(const k in save.seen)if(!save.seen[k])delete save.seen[k];saveGame()}
/* a Bestiary button in the pause menu too, so it is not only in camp (a player found it hard to reach) */
{const _bp=buildPause;buildPause=function(){_bp.apply(this,arguments);const col=$('pause').querySelector('.pcol');
  if(col&&!col.querySelector('.bestb')){const b=mkBtn('Bestiary','go alt bestb',()=>openBestiary());const s=[...col.children].find(x=>/^Settings/.test(x.textContent));s?s.after(b):col.append(b)}}}
