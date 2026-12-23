/* Deepdelve: co-op rules (couch and online). Downed instead of dead, revives, scaling with the number of heroes,
   shared XP, a chest roll per hero, everyone's own boon between floors on a shared timer, co-op-only cards,
   bosses that spread their attacks, and remote heroes using racks and weapon swaps. Solo play never reaches any of it. */
const coopN=()=>MP.kind==='local'?MP.roster.length:(MP.kind==='host'||MP.kind==='client')&&LOBBY?LOBBY.players.length:1;
const coopOn=()=>PLAYERS.filter(p=>!p.gone).length>1&&MP.kind!=='client'&&!(typeof duelOn==='function'&&duelOn());
let toastWide=false;// a message for everyone also shows here when a guest's hero set it off
function toastAll(t,sub){toastWide=true;try{toast(t,sub||'')}finally{toastWide=false}if(MP.kind==='host')netBroadcast({t:'toast',x:t,s:sub||''})}
MPH.toast=(L,m)=>{if(MP.kind==='client')toast(m.x,m.s||'')};

/* ---------- scaling: more heroes, tougher foes ---------- */
const coopScale=()=>1+MPF.hpPerPlayer*Math.max(0,coopN()-1);
{const _sp=spawn;spawn=function(){const r=_sp.apply(this,arguments);const e=enemies.at(-1);
  if(e&&!e.mpS&&coopN()>1&&MP.kind!=='client'&&!(typeof duelOn==='function'&&duelOn())){e.mpS=1;e.max=e.hp=Math.round(e.max*coopScale())}return r}}
{const _pm=poiseMax;poiseMax=function(e){const v=_pm(e);return coopN()>1?Math.round(v*(1+MPF.poisePerPlayer*(coopN()-1))):v}}
{const _he=heatElite;heatElite=function(){return _he()*(1+MPF.eliteChancePerPlayer*Math.max(0,coopN()-1))}}

/* ---------- downed, not dead ---------- */
function coopDowned(){
  if(!coopOn())return;
  for(const p of PLAYERS){if(p.gone)continue;
    if(p.state==='dead'&&!p.downSeen){p.downSeen=1;
      if(liveHeroes().length||PLAYERS.some(q=>q!==p&&q.down)){p.down=1;p.bleed=MPF.bleedOut;p.rev=0;
        if(p.y>(LH-3)*TS&&p.safe){p.x=p.safe.x;p.y=p.safe.y;p.vx=p.vy=0;p.px=p.x;p.py=p.y}// fell into a pit: lie at the last safe spot instead
        toastAll(p.name+' is down!','Stand next to them and hold '+kp('D')+' to revive');sfx('hurt');coopHook('downed',p)}}
    if(p.state!=='dead')p.downSeen=0;
    if(!p.down)continue;
    p.bleed--;
    p.vx*=.8;const R=liveHeroes().filter(q=>Math.abs(q.x-p.x)<32&&Math.abs(q.y-p.y)<40&&q.inp&&q.inp.held&&q.inp.held.D);
    if(R.length){p.rev=(p.rev||0)+R.length;if(tk%12===0)burst(p.x+5,p.y+20,'#9ae4ff',3,{sp:1,g:-.05,glow:1,life:20});if(p.rev>=MPF.reviveTime)revive(p,R[0])}
    else p.rev=Math.max(0,(p.rev||0)-2);
    if(p.down&&p.bleed<=0){p.down=0;p.rev=0;toastAll(p.name+' bled out','They return on the next floor')}}
  // nobody left standing: the run ends now
  if(PLAYERS.some(p=>p.down)&&!liveHeroes().length&&mode==='play'){for(const p of PLAYERS)p.down=0;endRun(false)}}
function revive(p,by){p.down=0;p.rev=0;p.state='normal';p.t=0;p.hp=Math.max(1,Math.round(p.max*MPF.reviveHp));p.inv=90;p.vy=-2;
  burst(p.x+5,p.y+14,'#9ae4ff',30,{sp:2.4,g:-.06,glow:1,life:40});rings.push({x:p.x+5,y:p.y+14,r:34,t:0,c:'150,220,255'});sfx('level');
  toastAll(by.name+' revived '+p.name);coopHook('revive',p,by)}
// getting hit while reviving interrupts the revive
{const _hp=hurtPlayer;hurtPlayer=function(){const r=_hp.apply(this,arguments);if(r&&coopOn())for(const q of PLAYERS)if(q.down&&Math.abs(q.x-pl.x)<32&&Math.abs(q.y-pl.y)<40)q.rev=0;return r}}

/* ---------- loot ---------- */
// XP for every hero, whoever lands the kill
{const _ke=killEnemy;killEnemy=function(e){const was=e.dead,k=pl;const r=_ke.apply(this,arguments);
  if(!was&&e.dead&&coopOn()&&ET[e.k]){const xp=ET[e.k].xp;for(const q of PLAYERS){if(q===k||q.gone)continue;const o=pl;pl=q;ONL.quiet=!isMine(q);try{gainXp(xp)}finally{ONL.quiet=false;pl=o}}coopHook('kill',e,k)}
  return r}}
// a message set off by a guest's hero ("Too many...", "Your wolf has fallen") goes to that guest's screen, not to the host's
{const _t=toast;toast=function(t,sub){if(ONL.quiet)return;
  if(MP.kind==='host'&&!toastWide&&pl&&pl.inp&&pl.inp.src==='net'&&!duelOn()){const L=NET.peers.get(pl.lid);if(L&&!pl.gone)netSend(L,{t:'toast',x:String(t),s:String(sub||'')});return}
  return _t.apply(this,arguments)}}
// a chest gives one more roll for each extra hero
{const _oc=openChest;openChest=function(c){const r=_oc.apply(this,arguments);
  if(coopOn())for(let i=1;i<PLAYERS.filter(p=>!p.gone).length;i++){const q=Math.random(),k=q<.3?'flask':q<.5?'armor':q<.65?'heart':null;if(k)pickups.push({x:c.x+3+i*6,y:c.y-6,w:10,h:10,vy:-3.2,k,t:0});else dropCoins(c.x+8,c.y,ri(5,10))}
  return r}}
// picking something up says who got it
{const _g=grab;grab=function(it){const r=_g.apply(this,arguments);if(coopOn()&&pl&&(it.k==='relic'||it.k==='weapon'||it.k==='heart'||it.k==='armor')){it.claim=pl.pid;
  const nm=it.k==='relic'&&typeof RELIC!=='undefined'&&RELIC[it.rid]?RELIC[it.rid].n:it.k==='heart'?'a Heart of Oak':it.k==='armor'?'armour':'a weapon';
  toastAll(pl.name+' claimed '+nm);burst(pl.x+5,pl.y+6,pl.col||'#fff',14,{sp:1.6,g:-.05,glow:1,life:26})}return r}}

/* ---------- remote heroes: racks and weapon swaps (menus like the merchant stay with this screen's heroes) ---------- */
function remoteInteract(){if(MP.kind!=='host'||mode!=='play')return;
  for(const p of PLAYERS){const I=p.inp;if(!I||I.src!=='net'||p.gone||p.state==='dead')continue;
    const o=pl;pl=p;try{
      if(I.pressed.has('W')&&typeof swapW==='function')swapW();
      if(I.pressed.has('H')&&p.cls!=='tamer'&&!p.down)hire();// raise a boss soul or rally a fallen recruit (a Tamer changes beast on their own screen)
      if(I.pressed.has('D')&&!I.pressed.has('J')&&typeof RACK!=='undefined'&&RACK&&RACK.w&&rackNear()&&p.state==='normal'&&!p.wpns.includes(RACK.w)){const w=RACK.w,d=takeW(RACK.w,RACK.x,RACK.y-12);if(d)RACK.w=d;else RACK.w=null;if(!RACK.w)RACK.empty=1;toastAll(p.name+' took the '+(AW[w]?AW[w].n:'weapon'))}
    }catch(e){}finally{pl=o}}}

/* ---------- bosses: spread the pressure ---------- */
let crocks=[];// falling stones aimed at a hero the boss isn't facing
function coopBoss(){
  if(!coopOn()||!boss||boss.dead||boss.sleep||bi)return;
  const L=liveHeroes();if(L.length<2)return;
  const fresh=boss.st!==boss.coSt;boss.coSt=boss.st;
  if(fresh&&BIGATK.includes(boss.st)&&!(boss.crT>tk)){boss.crT=tk+150;
    const t=heroOf(boss.tgtP),others=L.filter(q=>q!==t);if(others.length){const q=pick(others);crocks.push({x:q.x+5+rf(-6,6),y:(ceil[Math.floor((q.x+5)/TS)]||2)*TS+TS,t:0,tp:q.pid,d:Math.round((boss.dmg||14)*.6)})}}
  for(const c of crocks){c.t++;if(c.t===50){c.fall=1;sfx('rubble',c.x)}if(c.fall){c.vy=(c.vy||0)+.5;c.y+=c.vy;
      const ty=Math.floor((c.y+6)/TS);if(solid(Math.floor(c.x/TS),ty)){c.dead=1;burst(c.x,c.y,'#6b6478',14,{sp:2.4,up:1,life:24});doShake(3)}
      eachP(q=>{if(!c.dead&&q.state!=='dead'&&Math.abs(q.x+5-c.x)<9&&c.y+6>q.y&&c.y<q.y+q.h){hurtPlayer(c.d,c.x);c.dead=1;burst(c.x,c.y,'#6b6478',12,{sp:2,life:20})}})}
    if(c.t>240)c.dead=1}
  crocks=crocks.filter(c=>!c.dead)}
if(typeof SYNC_ARR!=='undefined')SYNC_ARR.push('crocks','dsh');
/* ---------- the tick ---------- */
{const _t=tick;tick=function(){const r=_t();if(PLAYERS.length&&MP.kind!=='client'&&mode!=='title'){coopDowned();remoteInteract();coopBoss();coopTimers()}return r}}

/* ---------- drawing: downed heroes, revive rings, who the boss is after, falling stones ---------- */
{const _r=render;render=function(al){_r(al);if(!PLAYERS.length||mode==='title')return;
  const S=K,me=pl;X.setTransform(1,0,0,1,0,0);
  for(const p of PLAYERS){if(!p.down||p.gone)continue;const sx=(p.x+5-cam.x)*S,sy=(p.y-6-cam.y)*S;
    X.lineWidth=2.2*S;X.strokeStyle='rgba(0,0,0,.6)';X.beginPath();X.arc(sx,sy,8*S,0,6.283);X.stroke();
    X.strokeStyle='#c4532f';X.beginPath();X.arc(sx,sy,8*S,-1.571,-1.571+6.283*clamp(p.bleed/MPF.bleedOut,0,1));X.stroke();
    if(p.rev){X.strokeStyle='#9ae4ff';X.beginPath();X.arc(sx,sy,5.4*S,-1.571,-1.571+6.283*clamp(p.rev/MPF.reviveTime,0,1));X.stroke()}
    X.font=`700 ${6*S}px Rubik,sans-serif`;X.textAlign='center';X.fillStyle=p.col||'#fff';X.fillText(Math.ceil(p.bleed/60)+'',sx,sy+2.2*S);
    const near=me&&me!==p&&!me.down&&me.state!=='dead'&&Math.abs(me.x-p.x)<40&&Math.abs(me.y-p.y)<40;
    if(near){X.font=`600 ${6*S}px Rubik,sans-serif`;X.fillStyle='#ebe3d4';X.fillText('Hold '+kp('D')+' to revive '+p.name,sx,sy-12*S);useHint=tk}}
  if(me&&me.down){X.font=`600 ${8*S}px Rubik,sans-serif`;X.textAlign='center';X.fillStyle='#ebe3d4';X.fillText('You are down. A teammate can revive you ('+Math.ceil(me.bleed/60)+' s)',VW*S/2,VH*S*.3)}
  // the hero the boss is about to hit
  if(boss&&!boss.dead&&!boss.sleep&&boss.tgtP!=null&&typeof BIGATK!=='undefined'&&/W$/.test(boss.st||'')&&heroOf(boss.tgtP)){const t=heroOf(boss.tgtP),sx=(t.x+5-cam.x)*S,sy=(t.y-14-cam.y)*S;
    X.fillStyle='#ff5a3a';X.font=`900 ${10*S}px Rubik,sans-serif`;X.textAlign='center';X.fillText('!',sx,sy+Math.sin(tk*.4)*S)}
  for(const c of crocks){const sx=(c.x-cam.x)*S,sy=(c.y-cam.y)*S;
    if(!c.fall){const gy=((gnd[Math.floor(c.x/TS)]||LH)*TS-cam.y)*S;X.globalAlpha=.35+.3*Math.sin(c.t*.5);X.fillStyle='#ff5a3a';X.beginPath();X.ellipse(sx,gy,9*S,2.4*S,0,0,6.283);X.fill();X.globalAlpha=1}
    X.fillStyle='#5b5566';X.strokeStyle='#1a1820';X.lineWidth=S;X.beginPath();X.arc(sx,sy,5*S,0,6.283);X.fill();X.stroke()}}}

/* ---------- boons between floors: everyone picks their own, on a shared timer ---------- */
let CPICK=null;const SC_ORIG=showCards;// {queue:[local heroes still to pick], who, remote:Map(pid->offer ids), t, done, picks:[]}
function offerFor(p){const o=pl;pl=p;try{return seeded('cards'+depth+'|'+p.pid,drawCardOffer)}finally{pl=o}}
{const _dco=drawCardOffer;drawCardOffer=function(){const out=_dco();
  if(coopN()>1&&!(typeof duelOn==='function'&&duelOn())&&Math.random()<.55){const own=new Set(pl.cards),co=COCARDS.filter(c=>!own.has(c.id));if(co.length&&out.length)out[ri(0,out.length-1)]=pick(co)}
  return out}}
{const _sc=showCards;showCards=function(done){
  if(PLAYERS.filter(p=>!p.gone).length<2||MP.kind==='client')return _sc(done);
  const all=PLAYERS.filter(p=>!p.gone),local=all.filter(p=>!p.inp||p.inp.src!=='net'),remote=all.filter(p=>p.inp&&p.inp.src==='net');
  CPICK={queue:local.slice(),who:null,remote:new Map(),t:MPF.cardTimer,done,picks:[]};
  for(const p of remote){const ids=offerFor(p).map(c=>c.id);CPICK.remote.set(p.pid,ids);const L=NET.peers.get(p.lid);if(L)netSend(L,{t:'cards',fl:depth,ids,tm:MPF.cardTimer})}
  nextLocalPick()}}
function nextLocalPick(){const C=CPICK;if(!C)return;
  const p=C.queue.shift();if(!p){C.who=null;maybeCardsDone();return}
  C.who=p;const ids=offerFor(p).map(c=>c.id);C.cur=ids;
  const _d=drawCardOffer;drawCardOffer=()=>ids.map(id=>CARD[id]).filter(Boolean);
  try{showCardsRaw(()=>{nextLocalPick()})}finally{drawCardOffer=_d}
  const sub=$('pick').querySelector('.psub');if(sub)sub.textContent=p.name+' ('+CLS[p.cls].name+'), choose your boon. '+sub.textContent;
  const h=$('pick').querySelector('h2');if(h)h.style.color=p.col||''}
const showCardsRaw=d=>SC_ORIG(d);
// takeCard applies to whoever is choosing right now
{const _tc=takeCard;takeCard=function(i){if(!CPICK||!CPICK.who)return _tc(i);const p=CPICK.who,c=picking&&picking.offer[i];if(c)CPICK.picks.push([p.name,c.n]);const o=pl;pl=p;try{_tc(i)}finally{pl=o}}}
MPH.card=(L,m)=>{if(MP.kind!=='host'||!CPICK)return;const p=PLAYERS.find(q=>q.lid===L.id);if(!p||!CPICK.remote.has(p.pid))return;const ids=CPICK.remote.get(p.pid);const id=ids.includes(m.id)?m.id:ids[0];applyCard(p,id);CPICK.remote.delete(p.pid);maybeCardsDone()};
function applyCard(p,id){const c=CARD[id];if(!c)return;const o=pl;pl=p;try{p.cards.push(c.id);c.once?.(p);restat()}finally{pl=o}CPICK&&CPICK.picks.push([p.name,c.n])}
function maybeCardsDone(){const C=CPICK;if(!C||C.who||C.remote.size)return;CPICK=null;
  const txt=C.picks.map(([n,c])=>n+': '+c).join(', ');if(txt)toastAll('Boons chosen',txt);C.done()}
function coopTimers(){const C=CPICK;if(!C)return;if(--C.t>0)return;
  // time is up: anyone still choosing gets their first offer
  if(C.who&&picking){takeCard(0)}for(const[pid,ids]of[...C.remote]){const p=PLAYERS.find(q=>q.pid===pid);if(p){applyCard(p,ids[0]);const L=NET.peers.get(p.lid);if(L)netSend(L,{t:'cardauto',id:ids[0]})}C.remote.delete(pid)}maybeCardsDone()}
// the timer shows on every pick screen
{const _r2=render;render=function(al){_r2(al);const t=CPICK?CPICK.t:CCARD?CCARD.t:0;if(!t||$('pick').hidden)return;let el=$('pick').querySelector('.ctimer');if(!el){el=cEl('p','psub ctimer');$('pick').querySelector('.pbox')?.append(el)}el.textContent='Everyone chooses at once: '+Math.ceil(t/60)+' s left'}}
// client: my own offer on my own screen
let CCARD=null;
MPH.cards=(L,m)=>{if(MP.kind!=='client')return;CCARD={ids:m.ids,t:m.tm};const ids=m.ids;
  const _d=drawCardOffer;drawCardOffer=()=>ids.map(id=>CARD[id]).filter(Boolean);
  const fl=depth;if(m.fl)depth=m.fl;try{SC_ORIG(()=>{})}finally{drawCardOffer=_d;depth=fl}const b=$('rerollB');if(b)b.onclick=()=>{b.remove();netSend(netHostLink(),{t:'rer'})}};// the host rolls the new offer
MPH.rer=(L,m)=>{if(MP.kind!=='host'||!CPICK)return;const p=PLAYERS.find(q=>q.lid===L.id);if(!p||!p.reroll||!CPICK.remote.has(p.pid))return;p.reroll--;const o=pl;pl=p;let ids;try{ids=drawCardOffer().map(c=>c.id)}finally{pl=o}CPICK.remote.set(p.pid,ids);netSend(L,{t:'cards',fl:depth,ids,tm:CPICK.t})};
{const _tc2=takeCard;takeCard=function(i){if(MP.kind==='client'&&CCARD&&picking){const c=picking.offer[i];if(c)netSend(netHostLink(),{t:'card',id:c.id});CCARD=null}return _tc2(i)}}
MPH.cardauto=(L,m)=>{if(MP.kind!=='client')return;if(picking){const i=picking.offer.findIndex(c=>c.id===m.id);takeCard(Math.max(0,i))}CCARD=null};
{const _ct=clientTick;clientTick=function(){if(CCARD&&CCARD.t>0)CCARD.t--;return _ct()}}

/* ---------- co-op-only cards ---------- */
const COCARDS=[
 {id:'co_shield',n:'Shared Shield',t:'boon',co:1,d:'Co-op: reviving a teammate shields you both for 3 seconds and heals you both 15.',st:s=>{s.coShield=1}},
 {id:'co_warm',n:'Warm Embers',t:'boon',co:1,d:'Co-op: your kills heal teammates within 120 px for 4.',st:s=>{s.coWarm=1}},
 {id:'co_mark',n:'Mark for Death',t:'boon',co:1,d:'Co-op: your combo finishers mark foes; teammates deal +30% damage to them for 4 seconds.',st:s=>{s.coMark=1}},
 {id:'co_guard',n:'Guardian Step',t:'boon',co:1,d:'Co-op: a perfect dodge near a teammate makes their next hit a critical.',st:s=>{s.coGuard=1}},
 {id:'co_rally',n:'Rally',t:'boon',co:1,d:'Co-op: when a teammate goes down, you deal +25% damage for 8 seconds.',st:s=>{s.coRally=1}},
 {id:'co_pact',n:'Blood Pact',t:'boon',co:1,d:'Co-op: drinking a flask also heals teammates within 120 px for half as much.',st:s=>{s.coPact=1}},
 {id:'co_back',n:'Back to Back',t:'boon',co:1,d:'Co-op: take 25% less damage while a teammate stands within 60 px.',st:s=>{s.coBack=1}}];
for(const c of COCARDS){c.r='r';CARD[c.id]=c}// kept out of the normal pool: they're only offered in co-op
const has=(p,k)=>p&&p.st&&p.st[k];
function coopHook(ev,a,b){
  if(ev==='revive'){for(const p of[a,b])if(has(p,'coShield')||has(a,'coShield')||has(b,'coShield')){p.inv=Math.max(p.inv,180);p.hp=Math.min(p.max,p.hp+15)}}
  if(ev==='downed'){for(const q of liveHeroes())if(has(q,'coRally')){q.rallyT=tk+480;num(q.x+5,q.y-8,'Rally!','#ffb070',1)}}
  if(ev==='kill'&&has(b,'coWarm')){for(const q of liveHeroes())if(q!==b&&Math.hypot(q.x-b.x,q.y-b.y)<120){q.hp=Math.min(q.max,q.hp+4);num(q.x+5,q.y-6,'+4','#7dff8a',.8)}}}
// damage dealt: marks, rally, guardian crits
{const _de=damageEnemy;damageEnemy=function(e,d,dir,kb,o={}){
  if(coopOn()&&pl){if(e.markT>tk&&e.markBy!==pl.pid&&!o.dot)d=Math.round(d*1.3);if(pl.rallyT>tk)d=Math.round(d*1.25);
    if(pl.guardCrit&&!o.dot){pl.guardCrit=0;o={...o,crit:true};d=Math.round(d*1.7)}
    if(o.fin&&has(pl,'coMark')){e.markT=tk+240;e.markBy=pl.pid}}
  return _de.call(this,e,d,dir,kb,o)}}
// taken damage: back to back
{const _hp2=hurtPlayer;hurtPlayer=function(d,fx,trap){if(coopOn()&&pl&&has(pl,'coBack')&&!trap&&liveHeroes().some(q=>q!==pl&&Math.hypot(q.x-pl.x,q.y-pl.y)<60))d=Math.round(d*.75);return _hp2.call(this,d,fx,trap)}}
// flasks and perfect dodges, noticed from the hero's own state change each step
{const _u=updatePlayer;updatePlayer=function(){if(!coopOn())return _u();
  const pre=PLAYERS.map(p=>[p.pot,p.hp,p.pdg||0]);_u();
  PLAYERS.forEach((p,i)=>{if(p.gone)return;const[pot,hp]=pre[i];
    if(p.pot<pot&&has(p,'coPact')){const h=Math.max(0,p.hp-hp);for(const q of liveHeroes())if(q!==p&&Math.hypot(q.x-p.x,q.y-p.y)<120){const g=Math.round(Math.max(h,20)/2);q.hp=Math.min(q.max,q.hp+g);num(q.x+5,q.y-6,'+'+g,'#7dff8a',.8)}}})}}
{if(typeof perfectDodge==='function'){const _pd=perfectDodge;perfectDodge=function(){const r=_pd.apply(this,arguments);if(coopOn()&&has(pl,'coGuard'))for(const q of liveHeroes())if(q!==pl&&Math.hypot(q.x-pl.x,q.y-pl.y)<90){q.guardCrit=1;num(q.x+5,q.y-8,'Guarded','#ffd890',.8)}return r}}}

/* ---------- events and shrines: whoever opens it chooses, everyone hears what they chose ---------- */
{const _pe=pickEv;pickEv=function(i){const k=EV&&EV.k,c=k&&EVT[k]&&EVT[k].ch[i],done0=EV&&EV.done;const r=_pe.apply(this,arguments);
  if(coopOn()&&c&&EV&&EV.done&&!done0)toastAll(pl.name+' chose: '+c.n,EVT[k].n||'');return r}}