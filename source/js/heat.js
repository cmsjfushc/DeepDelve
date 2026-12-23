/* Deepdelve: curses and Heat.
   Curses: on most boon offers from floor 2 a curse is offered too. Take it for a reward now and a penalty for the run.
   Heat: after your first win, stack optional modifiers at camp. Each one raises Heat, multiplies the gold you bring
   home, and beating a run at a Heat level earns that level's badge. */
const CURSES=[
 {id:'brittle',n:'Brittle Bones',pen:'You take 20% more damage.',rew:'Foes drop 60% more gold.',st:s=>{s.taken*=1.2;s.goldX*=1.6}},
 {id:'hunger',n:'Hollow Hunger',pen:'Flasks heal 35% less.',rew:'Every chest has a much better chance to hold a relic.',st:s=>{s.flaskX=(s.flaskX||1)*.65},flag:'relicLuck'},
 {id:'leaden',n:'Leaden Feet',pen:'−12% run speed.',rew:'A random relic, now.',st:s=>{s.spd*=.88},now:()=>{const id=randRelic(false);if(id)giveRelic(id,pl.x+5,pl.y-10)}},
 {id:'bloodmoon',n:'Blood Moon',pen:'Foes have 20% more health.',rew:'A legendary boon, now.',st:s=>{s.foeHp*=1.2},now:()=>giveCard('l')},
 {id:'shatter',n:'Shattered Ward',pen:'−2 armour.',rew:'150 gold now, and elites always drop a relic.',st:s=>{s.armor-=2},now:()=>{pl.gold+=150},flag:'eliteRelic'},
 {id:'doom',n:'Doom',pen:'Foes hit 15% harder.',rew:'+1 skill point now, and foes drop 25% more gold.',st:s=>{s.goldX*=1.25;s.foeDmg=(s.foeDmg||1)*1.15},now:()=>{pl.pts++;if(typeof syncPl==='function')syncPl()}}];
const CURSE=Object.fromEntries(CURSES.map(c=>[c.id,c]));
{const _s=stats;stats=function(p){const s=_s(p);for(const id of p.curses||[])CURSE[id]?.st?.(s);return s}}
const hasCurse=f=>pl&&(pl.curses||[]).some(id=>CURSE[id]?.flag===f);
function offerCurse(box){if(!pl||depth<2||(pl.curses||[]).length>=3||Math.random()>.65)return;const L=CURSES.filter(c=>!(pl.curses||[]).includes(c.id));if(!L.length)return;const C=pick(L);
  const w=document.createElement('div');w.className='curseoff';const t=document.createElement('small');t.textContent='Or take a curse as well: you still pick a boon';
  const b=document.createElement('button');b.className='mcard curse';const n=document.createElement('b');n.textContent=C.n;const p1=document.createElement('span');p1.className='cpen';p1.textContent='Price: '+C.pen;const p2=document.createElement('span');p2.className='crew';p2.textContent='Gain: '+C.rew;
  const k=document.createElement('span');k.className='ckey';live(k,()=>onPad()?padName(3):onTouch()?'':'C');b.append(n,p1,p2,k);
  b.onclick=()=>{if(b.disabled)return;b.disabled=true;w.classList.add('taken');(pl.curses||(pl.curses=[])).push(C.id);C.now?.();restat();sfx('hex');toast('Cursed: '+C.n,C.rew);t.textContent='The curse takes hold.';if(RS)RS.curses=(RS.curses||0)+1};
  w.append(t,b);box.append(w)}
{const _sc=showCards;showCards=function(done){_sc(done);if(!picking)return;const box=$('pick').querySelector('.pbox');if(box)seeded('curse'+depth,()=>offerCurse(box))}}
addEventListener('keydown',e=>{if(e.key.toLowerCase()==='c'&&picking){const b=document.querySelector('.curseoff button:not([disabled])');if(b){e.preventDefault();e.stopImmediatePropagation();b.click()}}},true);
{const _hp=hurtPlayer;hurtPlayer=function(d,fromX,trap){if(!trap&&pl&&pl.st&&pl.st.foeDmg&&typeof d==='number')d=Math.round(d*pl.st.foeDmg);if(!trap&&HEATON('cruel')&&boss&&boss.aggro&&!boss.dead)d=Math.round(d*1.05);return _hp(d,fromX,trap)}}
{const _oc=openChest;openChest=function(c){const was=c.open;_oc(c);if(was||c.wall||!c.open||!pl||!hasCurse('relicLuck'))return;if(Math.random()<.3){const id=randRelic(false);if(id)pickups.push({x:c.x+3,y:c.y-12,w:10,h:10,vy:-3.4,k:'relic',t:0,rid:id})}}}
{const _k=killEnemy;killEnemy=function(e){const was=e.dead;_k(e);if(!was&&e.dead&&e.elN&&hasCurse('eliteRelic')&&!pickups.some(p=>p.k==='relic'&&Math.abs(p.x-e.x)<30)){const id=randRelic(false);if(id)pickups.push({x:e.x+e.w/2-5,y:e.y,w:10,h:10,vy:-3.4,k:'relic',t:0,rid:id})}}}
/* ---------- Heat ---------- */
const HEAT=[
 {id:'swarm',n:'Swarm',d:'35% more foes on every floor.'},
 {id:'iron',n:'Iron Hides',d:'Foes have 30% more health.'},
 {id:'frenzy',n:'Frenzy',d:'Foes move and attack 20% faster.'},
 {id:'elite',n:'Elite Tide',d:'Twice as many elites, and they appear from floor 1.'},
 {id:'dry',n:'Dry Flasks',d:'One fewer flask, and no free refill between floors.'},
 {id:'cruel',n:'Cruel Lords',d:'Bosses and mini-bosses gain a third phase at 25% health: faster, with one last trick.'},
 {id:'ash',n:'Ashen Gold',d:'Chests and foes drop 30% less gold.'}];
const heatOpen=()=>!!(save&&(save.crypt||save.kingSlain||(save.heatWins&&Object.keys(save.heatWins).length)));
let RUNHEAT=[];
const HEATON=id=>RUNHEAT.includes(id);
const heatLvl=()=>((save&&save.heat)||[]).filter(id=>HEAT.some(h=>h.id===id)).length;
function heatElite(){return HEATON('elite')?2:1}
{const _sr=startRun;startRun=function(cls,fl=1,dly=false){RUNHEAT=(!dly&&heatOpen()&&save.heat)?save.heat.slice():[];const r=_sr(cls,fl,dly);
  if(RUNHEAT.length){const H=RUNHEAT.length;DIF={...DIF,n:DIF.n+', Heat '+H,gold:DIF.gold*(1+.2*H)*(HEATON('ash')?.7:1),hp:DIF.hp*(HEATON('iron')?1.3:1),dens:DIF.dens*(HEATON('swarm')?1.35:1)};
    if(HEATON('dry')){pl.potMax=Math.max(1,pl.potMax-1);pl.pot=Math.min(pl.pot,pl.potMax)}
    genLevel();if(RS)RS.heat=H}
  return r}}
{const _gl=genLevel;genLevel=function(){const keep=pl&&HEATON('dry')&&pl.potLock!=null?pl.potLock:null;const r=_gl.apply(this,arguments);if(keep!==null){pl.pot=keep;pl.potLock=null;hudKey=''}
  if(HEATON('elite')&&depth===1&&typeof rollElites==='function'&&!(typeof training!=='undefined'&&training)){const n=enemies.filter(e=>e.elN).length;if(!n)seeded('heatel',()=>{const L=enemies.filter(e=>!ET[e.k].isBoss&&!e.mini);for(let i=0;i<2&&L.length;i++){const e=L.splice(ri(0,L.length-1),1)[0];makeElite(e,[pick(ELK)])}})}
  return r}}
{const _nf=nextFloor;nextFloor=function(){if(pl&&HEATON('dry'))pl.potLock=pl.pot;return _nf()}}
{const _ue=updEnemy;updEnemy=function(e){_ue(e);if(HEATON('frenzy')&&!e.dead&&!e.sleep&&(tk+e.id)%5===0&&mode==='play')_ue(e)}}
/* the third phase */
function cruelCheck(e){if(!HEATON('cruel')||e.dead||e.ph3||!e.aggro)return;if((ET[e.k].isBoss||e.mini)&&e.hp<=e.max*.25){e.ph3=1;const cx=e.x+e.w/2,cy=e.y+e.h/2,col=e.mini?e.mini.col:(BOSSES[depth-1]||{col:'255,80,60'}).col;
  hitstop(14);doShake(12);sfx('phase2',cx);rings.push({x:cx,y:cy,r:80,t:0,c:col});toast((e.mini?e.mini.name:(BOSSES[depth-1]||{}).name)||'The foe','is desperate, with one last trick');
  e.dmg=Math.round(e.dmg*1.15);if(e.mini)e.mcd=0;else{e.nmCd=0;e.restMin=0}
  for(let i=0;i<6;i++){const a=i*6.283/6;proj.push({k:'bone',x:cx-3,y:cy-3,w:6,h:6,vx:Math.cos(a)*2.2,vy:Math.sin(a)*2.2,d:Math.round(e.dmg*.5),life:160})}}}
{const _ue=updEnemy;updEnemy=function(e){_ue(e);if(RUNHEAT.length)cruelCheck(e);if(e.ph3&&!e.dead&&tk%2===0){if(e.mini&&e.mcd>40)e.mcd--;if(!e.mini&&e.nmCd>0)e.nmCd--;if(tk%6===0)burst(e.x+rf(0,e.w),e.y+rf(0,e.h),'#ff5a3a',1,{sp:1,g:-.05,glow:1,life:20})}}}
/* badges for each Heat level beaten */
{const _er=endRun;endRun=function(won){if(won&&!daily&&RUNHEAT.length){save.heatWins=save.heatWins||{};const H=RUNHEAT.length;for(let i=1;i<=H;i++)save.heatWins[i]=1;saveGame()}const r=_er(won);
  if(won&&RUNHEAT.length)setTimeout(()=>{const p=$('ovp');if(p)p.textContent+=` Heat ${RUNHEAT.length} conquered: badge earned.`},1500);return r}}
function heatPanel(){const w=document.createElement('details');w.className='heatp';w.open=heatLvl()>0;const s=document.createElement('summary');const H=heatLvl();
  s.innerHTML='';const b=document.createElement('b');b.textContent='Heat '+H;const m=document.createElement('small');const q=Math.round(((1+.2*H)*((save.heat||[]).includes('ash')?.7:1)-1)*100);m.textContent=H?` ${Math.abs(q)}% ${q<0?'less':'more'} gold. Turn on more for a harder run.`:' Turn any of these on for a harder run. Each one adds 20% more gold.';s.append(b,m);w.append(s);
  const g=document.createElement('div');g.className='heatg';for(const h of HEAT){const on=(save.heat||[]).includes(h.id),bt=document.createElement('button');bt.className='hmod'+(on?' on':'');
    const n=document.createElement('b');n.textContent=h.n;const d=document.createElement('span');d.textContent=h.d;bt.append(n,d);bt.setAttribute('aria-pressed',on);
    bt.onclick=()=>{save.heat=save.heat||[];if(on)save.heat=save.heat.filter(x=>x!==h.id);else save.heat.push(h.id);saveGame();buildHub()};g.append(bt)}
  const bd=document.createElement('div');bd.className='hbadges';for(let i=1;i<=HEAT.length;i++){const x=document.createElement('span');x.className='hbadge'+(save.heatWins&&save.heatWins[i]?' won':'');x.textContent=ROMAN2[i];x.title=save.heatWins&&save.heatWins[i]?`Heat ${i} beaten`:`Beat the Drowned King at Heat ${i}`;bd.append(x)}
  w.append(g,bd);return w}
const ROMAN2=['','I','II','III','IV','V','VI','VII'];
{const _bh=buildHub;buildHub=function(){_bh();if(!heatOpen())return;const h=$('hub'),dp=h.lastElementChild;h.insertBefore(heatPanel(),dp)}}
