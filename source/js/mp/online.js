/* Deepdelve: online co-op play. The host runs the whole world (players.js) with remote heroes driven by the
   inputs clients send. ~20 times a second it sends each client a delta snapshot of everything on screen.
   A client never simulates the world: it draws snapshots ~100 ms behind (interpolated), and runs only its own
   hero locally so movement and attacks answer at once (prediction). When a snapshot says where the host put
   that hero, the client resets to it and replays the inputs the host hasn't seen yet (reconciliation). */
const ONL={seq:0,hist:[],C:null,H:null,buf:[],objs:new Map(),applied:null,ack:0,replay:false,snapN:0,tlSent:null,lvlDepth:0,ended:false,sim:0,sfxQ:[],cox:0,coy:0,fxq:0};
const SYNC_ARR=['enemies','proj','coins','pickups','chests','hazards','allies','texts','EVS','plats','kproj','hproj','wproj','bolts','mbp','mbz','globs','bwarn','booms','fx2','cinders','wispOrbs','rings','DEB','SHRINES','H3.smites','H3.zones','H3.snares'];
const SYNC_ONE=['door','ARN','MER','RACK','MINI','vq','bi','HOL','WATER'];
const SYNC_VAL=['mode','depth','fade','fadeTo','lb','flashW','slowT','windT','windDir','comOrder'];
const _gg={},_gs={};
function gv(n){try{return(_gg[n]||(_gg[n]=new Function('return typeof '+n+'!=="undefined"?'+n+':undefined')))()}catch(e){return undefined}}
function gsv(n,v){try{(_gs[n]||(_gs[n]=new Function('v',n+'=v')))(v)}catch(e){}}
const isHost=()=>MP.kind==='host',isClient=()=>MP.kind==='client',online=()=>isHost()||isClient();
const myPid=()=>LOBBY?LOBBY.me:0;
/* only this computer's own hero ever writes this computer's save */
const isMine=p=>!PLAYERS.length||p===PLAYERS[0]&&MP.kind!=='client'||(isClient()&&p&&p.pid===myPid());
{const _s=syncPl;syncPl=function(){if(!isMine(pl))return;return _s()}}

/* ---------- hero records: a client's hero is built from that client's save ---------- */
function heroRec(cls){const c=save.cls[cls]||{};return{lvl:c.lvl||1,xp:c.xp||0,pts:c.pts||0,ranks:c.ranks||{},wep:c.wep||0,armor:save.armor||0,belt:save.belt||0,forge:save.forge||{},meta:save.meta||{},keep:keepList(cls).slice(-40),bk:cls==='tamer'&&typeof tsave==='function'?tsave().beast:undefined}}
{const _mi=myHeroInfo;myHeroInfo=function(cls){const o=_mi(cls);o.rec=heroRec(cls);return o}}
{const _up=MPH.up;MPH.up=(L,m)=>{_up(L,m);if(NET.role==='host'&&LOBBY&&m.rec){const p=LOBBY.players.find(q=>q.lid===L.id);if(p)p.rec=m.rec}}}
{const _hi=MPH.hi;MPH.hi=(L,m)=>{_hi(L,m);if(LOBBY){const p=LOBBY.players.find(q=>q.lid===L.id);if(p)p.rec=m.rec||null}}}
function mkRemoteHero(rp){
  const p=newPlayer(rp.cls),r=rp.rec;
  if(r){Object.assign(p,{lvl:r.lvl,xp:r.xp,pts:r.pts,ranks:r.ranks||{},wep:clamp(r.wep|0,0,WDMG.length-1)});const ar=ARM[clamp(r.armor|0,0,ARM.length-1)];p.bArmor=ar.a;p.bHp=ar.hp;p.potMax=3+(r.belt|0);p.pot=2+(r.belt|0);if(r.bk)p.bk=r.bk;
    if(!duelOn())gearUp(p,r);else{p.st=stats(p);p.max=p.hp=p.st.hp}}
  p.pid=rp.pid;p.col=MPF.colors[rp.pid];p.name=rp.name;p.lid=rp.lid;p.inp=newInp('net');p.inp.q=[];p.inp.last=0;
  if(rp.cos){p._cape=rp.cos.cape;p._glow=rp.cos.glow}
  return p}

/* what a guest bought and found at home counts in the host's world too: Forge and camp upgrades (p.own, read through ownSave()
   in place of this computer's save) and the boons they keep. Their own game adds the same ones in startRun. */
function gearUp(p,r){const o=pl;p.own={forge:r.forge||{},meta:r.meta||{}};pl=p;try{
  const m=metaHas;for(const k of['fl3','fl5'])if(m(k)){p.potMax++;p.pot++}if(m('ct1'))p.gold+=40;if(m('ct5'))p.gold+=60;
  for(const id of(Array.isArray(r.keep)?r.keep:[]).filter(id=>CARD[id]&&!p.cards.includes(id)).slice(-BOONSTART)){p.cards.push(id);CARD[id].once?.(p)}
  if(m('ct4'))p.reroll=(p.reroll||0)+1;
  // the gifts of every run, as in camp.js; the gift boon is not kept afterwards (p.prep)
  if(m('ct2')){const kept=new Set(Array.isArray(r.keep)?r.keep:[]),L=CARDS.filter(c=>c.r==='c'&&c.t!=='pact'&&!p.cards.includes(c.id)&&!kept.has(c.id)&&(typeof cardFits==='function'?cardFits(c):!c.c||c.c===p.cls));if(L.length){const c=pick(L);p.cards.push(c.id);p.prep=c.id;c.once?.(p)}}
  if(m('ct3')){const id=randRelic(false);if(id)giveRelic(id,p.x+5,p.y-10)}
  p.st=stats(p);p.max=p.hp=p.st.hp}finally{pl=o}}
/* a guest's boons, relics, weapons and stats live with the host. They go out when they change, so the guest's own screen moves,
   hits and shows exactly what the host does (different run speeds used to drag the guest's hero back and forth) */
const BUILDK=['cards','prep','rel','relics','wpns','curses','rx','cursed'];
function sendBuilds(){for(const p of PLAYERS){if(p.gone||!p.inp||p.inp.src!=='net')continue;const L=NET.peers.get(p.lid);if(!L)continue;p.lag=performance.now()-L.last>2000?1:0;// everyone's team panel says when a friend's link is stuck
  const m={t:'bld',st:p.st,pts:p.pts};for(const k of BUILDK)if(p[k]!==undefined)m[k]=p[k];const s=JSON.stringify(m);if(s!==L.bld){L.bld=s;netSend(L,m)}}}
MPH.bld=(L,m)=>{if(!isClient()||!pl||duelOn())return;for(const k of BUILDK)if(m[k]!==undefined)pl[k]=m[k];relKey='';ONL.st=pl.st=m.st;ONL.ptsT=0;pl.pts=m.pts;hudKey=''};
{const _rs=restat;restat=function(){if(isClient()&&ONL.st&&pl&&pl.pid===myPid()&&!duelOn()){pl.st=ONL.st;pl.max=pl.st.hp;hudKey='';return}return _rs()}}
/* skill points spent (and the beast chosen) on the guest's screen reach the host */
function sendSkills(){const bk=pl.cls==='tamer'?tsave().beast:0,s=JSON.stringify([pl.ranks,bk]);if(ONL.sk===undefined){ONL.sk=s;return}if(s===ONL.sk)return;ONL.sk=s;ONL.ptsT=tk+90;ONL.pts=pl.pts;netSend(netHostLink(),{t:'sk',r:pl.ranks,bk})}
MPH.sk=(L,m)=>{if(!isHost()||duelOn())return;const p=PLAYERS.find(q=>q.lid===L.id&&!q.gone);if(!p||!m.r||typeof m.r!=='object')return;
  const R={};let old=0,now=0;for(const k in p.ranks)if(/^wb\d+$/.test(k))old++;for(const k in m.r){const v=m.r[k];if(typeof v==='number'&&/^\w{1,24}$/.test(k)){R[k]=v;if(/^wb\d+$/.test(k))now++}}
  if(typeof m.bk==='string')p.bk=m.bk;if(now-old>p.pts){L.bld='';return}
  p.pts-=Math.max(0,now-old);p.ranks=R;const o=pl;pl=p;try{restat()}finally{pl=o}L.bld=''};

/* ---------- host: start ---------- */
function mpStart(){
  if(!LOBBY||!LOBBY.host||LOBBY.inRun)return;const S=LOBBY.set;
  LOBBY.inRun=true;ONL.ended=false;RUNSEED=Math.floor(Math.random()*1e9);ONL.run=Math.floor(Math.random()*1e9);
  if(!save.lock&&S.diff!=null){save.diff=S.diff;DIF=DIFFS[S.diff];saveGame()}
  MP.kind='host';MP.focus=0;MP.roster=LOBBY.players.map(p=>({...p}));ONL.H=mkSnapHost();ONL.tlSent=null;
  for(const L of NET.peers.values()){L.ackSnap=null;L.lastInp=0;L.lastKey=0;L.bld=''}
  netBroadcast({t:'go',seed:RUNSEED,id:ONL.run,set:S,kind:LOBBY.kind,ro:LOBBY.players.map(p=>({pid:p.pid,name:p.name,cls:p.cls,cos:p.cos}))});
  lobbySync();closeLobbyEl();titleOn=false;$('title').hidden=true;
  if(LOBBY.kind==='duel'&&typeof duelStart==='function'){duelStart();return}
  startRun(save.lock?save.lock.cls:LOBBY.players.find(p=>p.pid===0).cls,S.floor||1)}
{const _sr=startRun;startRun=function(cls,fl,dly){
  const r=_sr.apply(this,arguments);
  if(isHost()&&pl&&LOBBY){pl.pid=0;pl.col=MPF.colors[0];pl.name=LOBBY.players.find(p=>p.pid===0).name;pl.inp=newInp('kb');PLAYERS=[pl];
    for(const rp of LOBBY.players)if(rp.pid!==0)PLAYERS.push(mkRemoteHero(rp));placeHeroes(pl);hudKey='';sendLevel()}
  if(isClient()&&pl){pl.pid=myPid();pl.col=MPF.colors[pl.pid];pl.name=mpName();pl.inp=newInp('kb');PLAYERS=[pl];clientClear()}
  return r}}
/* host: a new floor goes out to everyone (tiles exactly; decoration is regenerated from the same run seed) */
function sendLevel(){if(!isHost()||!tl)return;ONL.tlSent=tl.slice();
  netBroadcast({t:'lvl',d:depth,rs:RUNSEED,LW,tl:Array.from(tl),gnd:Array.from(gnd),ceil:Array.from(ceil),sl:seedL,tr:torches.map(t=>[t.x,t.y])})}
{const _gl=genLevel;genLevel=function(){const r=_gl.apply(this,arguments);if(isHost()&&PLAYERS.length)sendLevel();return r}}
/* remote heroes can't open the host's menus: only this computer's heroes take turns as the "focus" hero */
{const _t=tick;tick=function(){
  if(isClient()&&LOBBY&&LOBBY.inRun&&pl&&mode!=='title')return clientTick();
  if(isHost()&&PLAYERS.length){
    // pausing online opens the menu but never freezes the world for everyone else
    if(paused&&!setOpen&&mode==='play'){const kb={...held};for(const k in held)held[k]=false;const pr=new Set(pressed);pressed.clear();if(pr.has('P'))setPaused(false);else{paused=false;try{_t()}finally{paused=true;Object.assign(held,kb)}hostAfterTick();return}}
    const r=_t();hostAfterTick();return r}
  return _t()}}
function netInputs(){if(!isHost())return;const B=FEEL.buf;
  if(stop>0)return;// hitstop: the world doesn't move this step, so keep remote inputs queued and apply each one exactly once
  for(const p of PLAYERS){const I=p.inp;if(!I||I.src!=='net'||p.gone)continue;I.pressed.clear();
    if(!I.q.length)continue;
    let n=I.q.length>12?I.q.length-4:1;// far behind (lag spike): catch up, keeping every press
    // a queue that never empties is pure input lag (each hitstop leaves a few frames behind): drain what was never needed
    I.lo=Math.min(I.lo??99,I.q.length-1);I.lt=(I.lt||0)+1;if(I.lt>=MPF.queueCheck){I.ex=Math.max(0,I.lo-MPF.queueSpare);I.lo=99;I.lt=0}
    if(n===1&&I.ex>0&&I.q.length>1){I.ex--;n=2}
    while(n-->0&&I.q.length){const f=I.q.shift();I.held=f.held;I.aim=f.aim;if(f.v!=null)I.v=f.v;for(const k of f.pressed)I.pressed.add(k);I.last=f.seq}
    const pr=I.pressed;if(pr.has('J'))p.jb=B.jump;if(pr.has('A'))p.ab=B.attack;if(pr.has('O'))p.rb=B.roll;if(pr.has('F'))p.fb=B.flask;if(pr.has('S'))p.sb=B.special;if(pr.has('B'))p.pb=B.parry;
    for(const k of['J','A','O','F','S','B'])pr.delete(k);
    const L=NET.peers.get(p.lid);if(L)L.lastInp=I.last}}
MPH.i=(L,m)=>{if(!isHost())return;const p=PLAYERS.find(q=>q.lid===L.id);if(m.k!=null&&(L.ackSnap==null||m.k>L.ackSnap))L.ackSnap=m.k;if(!p||!p.inp)return;
  for(let ai=0;ai<(m.a||[]).length;ai++){const a=m.a[ai];const f=unpackInput(a);if(m.vs)f.v=m.vs[ai];if(f.seq>p.inp.last&&!p.inp.q.some(x=>x.seq===f.seq))p.inp.q.push(f)}p.inp.q.sort((a,b)=>a.seq-b.seq)};
/* host: after each step, maybe send snapshots */
function hostAfterTick(){
  if(!isHost()||!NET.peers.size||mode==='title')return;
  if(tl&&ONL.tlSent&&ONL.tlSent.length===tl.length){const d=[];for(let i=0;i<tl.length;i++)if(tl[i]!==ONL.tlSent[i]){d.push(i,tl[i]);ONL.tlSent[i]=tl[i]}if(d.length)netBroadcast({t:'tc',d})}
  if(ONL.snapN%6===0&&!duelOn())sendBuilds();
  if(++ONL.snapN%Math.round(60/(duelOn()?MPF.duelSnapHz:relayOn()?12:MPF.snapHz)))return;
  const st=worldState();snapPush(ONL.H,st);const fx=ONL.sfxQ;ONL.sfxQ=[];
  for(const L of NET.peers.values()){if(L.pid==null)continue;netSend(L,snapFor(ONL.H,L,st,fx.length?{fx,n:tk,c:ONL.sim}:{n:tk,c:ONL.sim}),true)}}
function worldState(){const S={},last=ONL.H&&ONL.H.ring.get(ONL.H.seq),far=PLAYERS.filter(p=>!p.gone&&p.inp&&p.inp.src==='net');let i=0;
  for(const p of PLAYERS)if(!p.gone)S['P|'+p.pid]=flat(p);
  for(const n of SYNC_ARR){const a=gv(n);if(!Array.isArray(a))continue;for(const o of a)if(o&&typeof o==='object'){const id=n+'|'+nidOf(o);
    // a foe more than a screen away from every guest is sent twice a second, not twenty times
    if(n==='enemies'&&o!==boss&&last&&last[id]&&(++i+ONL.H.seq)%10&&!duelOn()&&!far.some(p=>Math.abs(p.x-o.x)<VW)){S[id]=last[id];continue}
    S[id]=duelOn()?flat(o):flatObj(n,o,ONL.sim)}}
  for(const n of SYNC_ONE){const o=gv(n);if(o&&typeof o==='object'&&!Array.isArray(o))S['1|'+n]=flat(o)}
  const G={};for(const n of SYNC_VAL){const v=gv(n);G[n]=typeof v==='number'?Math.round(v*1000)/1000:v}G.boss=boss?'enemies|'+nidOf(boss):null;S['G|']=G;
  return S}
/* host: sounds heard by remote players travel with the snapshot */
{const _sfx=sfx;sfx=function(n,x){if(isHost()&&NET.peers.size&&ONL.sfxQ.length<24)ONL.sfxQ.push(x!=null?[n,Math.round(x)]:[n]);if(ONL.replay)return;return _sfx(n,x)}}
/* the run ends only for everyone */
{const _er=endRun;endRun=function(won){
  if(isHost()&&PLAYERS.length){if(!won&&liveHeroes().length)return;netBroadcast({t:'end',won:!!won,rs:RS&&{t:RS.t,k:RS.kills,d:RS.dealt,h:RS.taken}});ONL.ended=true}
  return _er.apply(this,arguments)}}

/* ---------- client ---------- */
MPH.go=(L,m)=>{if(NET.role!=='client'||!LOBBY)return;
  LOBBY.inRun=true;ONL.ended=false;RUNSEED=m.seed;ONL.run=m.id;NETSTAT.lastSnap=performance.now();MP.kind='client';MP.focus=LOBBY.me;MP.roster=m.ro;ONL.C=mkSnapClient();ONL.buf=[];ONL.objs.clear();ONL.applied=null;ONL.hist=[];ONL.seq=0;ONL.ack=0;ONL.lvlDepth=0;ONL.st=null;ONL.sk=undefined;ONL.ptsT=0;
  DIF=DIFFS[m.set.diff??1];closeLobbyEl();titleOn=false;$('title').hidden=true;
  if(m.kind==='duel'&&typeof duelClientStart==='function'){duelClientStart(m);return}
  startRun(myCls(),m.set.floor||1);
  {const h=m.set.heat|0,D=DIFFS[m.set.diff??1];RUNHEAT=[];DIF=h?{...D,n:D.n+', Heat '+h,gold:D.gold*(1+.2*h)}:D}};// the host's difficulty decides this run's gold and score, not the guest's own setting
function clientClear(){for(const n of SYNC_ARR)if(Array.isArray(gv(n)))gsv(n,[]);for(const n of SYNC_ONE)if(n!=='EVS')gsv(n,null);boss=null;ONL.objs.clear();ONL.buf=[];ONL.applied=null}
MPH.lvl=(L,m)=>{if(!isClient())return;
  RUNSEED=m.rs;if(depth!==m.d||!tl||LW!==m.LW){depth=m.d;try{genLevel()}catch(e){console.error(e)}}
  LW=m.LW;tl=Uint8Array.from(m.tl);gnd=Int16Array.from(m.gnd);ceil=Int16Array.from(m.ceil);seedL=m.sl;chunks=new Map();
  if(m.tr&&torches&&torches.length!==m.tr.length)torches=m.tr.map(([x,y])=>({x,y,ph:Math.random()*6.28}));
  ONL.lvlDepth=m.d;clientClear();ONL.hist=[];secSeen()};
// a cracked wall broken on the host opens here too (its room is drawn as solid stone until then)
function secSeen(){for(const S of SEC)if(!S.open&&tl[(S.g-1)*LW+S.wx]===0){S.open=true;for(const k of[...chunks.keys()])if(Math.abs(k*CH-S.a)<CH*2)chunks.delete(k)}}
MPH.tc=(L,m)=>{if(!isClient()||!tl)return;for(let i=0;i<m.d.length;i+=2){tl[m.d[i]]=m.d[i+1];chunks.delete(Math.floor((m.d[i]%LW)/CH))}secSeen()};
MPH.s=(L,m)=>{if(!isClient()||!ONL.C)return;const st=snapRecv(ONL.C,m);if(!st)return;
  if(typeof NETSTAT!=='undefined'){NETSTAT.snapIn++;NETSTAT.lastSnap=performance.now()}
  if(m.n!=null&&Math.abs(m.n-tk)>45)tk=m.n;// one clock for both: cooldowns, marks and speech bubbles are kept in ticks
  if(m.q>ONL.ack)ONL.ack=m.q;const G=st['G|']||{};
  if(G.depth!==ONL.lvlDepth)return;// a snapshot from the floor before (or after) the level we have
  ONL.buf.push({q:m.q,at:performance.now(),st,n:m.c||0,tk:m.n||0});ONL.buf.sort((a,b)=>a.q-b.q);while(ONL.buf.length>10)ONL.buf.shift();
  if(m.fx&&m.q===ONL.C.newest)for(const[n,x]of m.fx)if(n!=='step'||x==null||Math.abs(x-pl.x)<200)sfx(n,x);
  if(m.q===ONL.C.newest)reconcile(st['P|'+myPid()],m.ai)};
MPH.end=(L,m)=>{if(!isClient())return;ONL.ended=true;if(RS&&m.rs){RS.t=m.rs.t||RS.t;RS.kills=m.rs.k||{};RS.dealt=m.rs.d||0;RS.taken=m.rs.h||0}// the guest's game never ran the world, so it counted none of this
  const me=pl;PLAYERS=[];try{bankRun();endRun(!!m.won)}finally{PLAYERS=me?[me]:[]}};
// a guest who dropped out took their gold home then: after rejoining the same run only what came later is added
function bankRun(){if(!pl)return;let b=null;try{b=JSON.parse(sessionStorage.getItem('dd-bank'))}catch(e){}const g=pl.gold||0,h=pl.shards||0;if(b&&b.s===ONL.run){save.runs=Math.max(0,save.runs-1);pl.gold=Math.max(0,g-b.g);if(pl.shards)pl.shards=Math.max(0,h-b.h)}try{sessionStorage.setItem('dd-bank',JSON.stringify({s:ONL.run,g,h}))}catch(e){}}
/* inputs: newest frame every tick, sent every MPF.inputBatch ticks with the last few repeated */
function myAim(){if(padAim)return{x:padAim.x,y:padAim.y};if(typeof mouseAiming==='function'&&mouseAiming()&&pl){const dx=mouse.sx+cam.x-(pl.x+5),dy=mouse.sy+cam.y-(pl.y+9),d=Math.hypot(dx,dy)||1;if(SET.attackDir!=='mouse'&&Math.abs(dx)>2&&Math.sign(dx)!==pl.face)return null;return{x:dx/d,y:dy/d}}return null}
function clientTick(){
  pollPad();
  if(pressed.has('M'))toggleMute();
  if(setOpen||achOpen){pressed.clear();return}
  if(pressed.has('P')){if(treeOpen)closeTree();else setPaused(!paused);pressed.delete('P')}
  if(pressed.has('T')&&!paused&&mode==='play'){treeOpen?closeTree():openTree()}
  if(pressed.has('H')&&pl.cls==='tamer'&&mode==='play'&&!paused&&!treeOpen&&!duelOn())switchBeast();
  tk++;if(RS&&mode==='play')RS.t++;shake*=FEEL.shakeDecay;kick.x*=FEEL.kickDecay;kick.y*=FEEL.kickDecay;if(shake<.3)shake=0;if(flashR>0)flashR--;
  const off=paused||treeOpen;
  // duels can add a few frames of input delay so prediction and the host agree more often
  const raw={held:off?{}:{...held},pressed:off?new Set():new Set(pressed),aim:off?null:myAim()},N=ONL.idelay||0;ONL.dq=ONL.dq||[];ONL.dq.push(raw);
  const use=ONL.dq.length>N?ONL.dq.shift():{held:{},pressed:new Set(),aim:raw.aim};
  const f={seq:++ONL.seq,...use};
  f.v=ONL.view||0;ONL.hist.push(f);if(ONL.hist.length>180)ONL.hist.shift();
  if(ONL.seq%MPF.inputBatch===0){const a=ONL.hist.slice(-MPF.inputRedundancy).map(h=>packInput(h.seq,h.held,h.pressed,h.aim));netSend(netHostLink(),{t:'i',a,k:ONL.ack,vs:ONL.hist.slice(-MPF.inputRedundancy).map(h=>Math.round((h.v||0)*100)/100)},true)}
  pressed.clear();if(!duelOn())sendSkills();
  pl.px=pl.x;pl.py=pl.y;cam.px=cam.x;cam.py=cam.y;
  for(const p of PLAYERS)if(p!==pl){p.px=p.x;p.py=p.y}
  if(mode==='play'&&pl.state!=='cine'&&pl.state!=='dead'&&!pl.down&&ONL.lvlDepth===depth)predict(f,false);
  updParts();
  {const cb=relayOn()?.12:MPF.correctBlend;ONL.cox*=1-cb;ONL.coy*=1-cb}if(Math.abs(ONL.cox)<.05)ONL.cox=0;if(Math.abs(ONL.coy)<.05)ONL.coy=0;
  cam.look=appr(cam.look,pl.face*(pl.spr>50?48:34),1.2);
  const fo=pl.spec?PLAYERS.filter(p=>!p.spec)[0]||pl:pl;// spectators watch the fight
  let tx=clamp(fo.x+5+cam.look-VW/2,0,LW*TS-VW),ty=clamp(fo.y+10-VH*.56,0,LH*TS-VH);
  if(bi&&bi.t>36&&bi.t<215&&boss){tx=clamp(boss.x+boss.w/2-VW/2,0,LW*TS-VW);ty=clamp(boss.y+boss.h/2-VH*.55,0,LH*TS-VH)}
  else if(ARN&&boss&&!boss.dead&&boss.aggro)tx=clamp((pl.x+boss.x+boss.w/2)/2-VW/2,ARN.l-TS*3,LW*TS-VW);
  cam.x+=(tx-cam.x)*.1;cam.y+=(ty-cam.y)*.08;
}
/* run the own hero one frame on this computer */
function predict(f,replay){
  const B=FEEL.buf,sh={...held};for(const k in held)delete held[k];Object.assign(held,f.held);
  if(f.pressed.has('J'))pl.jb=B.jump;if(f.pressed.has('A'))pl.ab=B.attack;if(f.pressed.has('O'))pl.rb=B.roll;if(f.pressed.has('F'))pl.fb=B.flask;if(f.pressed.has('S'))pl.sb=B.special;if(f.pressed.has('B'))pl.pb=B.parry;
  const pa=padAim,mo=mouse.on;padAim=f.aim;mouse.on=false;
  const n0=proj.length,np=parts.length,ng=ghosts.length,nr=rings.length,nt=texts.length;ONL.replay=replay;
  try{updatePlayer()}catch(e){if(!replay)console.error(e)}finally{ONL.replay=false;padAim=pa;mouse.on=mo;for(const k in held)delete held[k];Object.assign(held,sh);
    proj.length=Math.min(proj.length,n0);// the host fires the real arrow
    if(replay){parts.length=Math.min(parts.length,np);ghosts.length=Math.min(ghosts.length,ng);rings.length=Math.min(rings.length,nr);texts.length=Math.min(texts.length,nt)}}}
const KEEP_LOCAL=new Set(['inp','cape','plume','px','py','pid','col','name','st','ranks','cards','lid','_cape','_glow','jb','ab','rb','fb','sb','pb']);
function reconcile(f,ai){
  if(!f||!pl)return;const bx=pl.x,by=pl.y;
  ONL.hist=ONL.hist.filter(h=>h.seq>(ai||0));
  for(const k in f)if(!KEEP_LOCAL.has(k))pl[k]=f[k];
  if(ONL.ptsT>tk)pl.pts=ONL.pts;// a point just spent: don't hand it back while the host hears of it
  if(pl.st&&f.hp!=null){pl.max=f.max??pl.max}
  if(!(mode==='play'&&pl.state!=='cine'&&pl.state!=='dead'&&!pl.down)){ONL.cox=ONL.coy=0;return}
  for(const h of ONL.hist)predict(h,true);
  const ex=bx-pl.x,ey=by-pl.y,err=Math.hypot(ex,ey);
  if(err>.5&&typeof NETSTAT!=='undefined')NETSTAT.corr++;
  if(err>MPF.correctSnap*(relayOn()?1.8:1)){if(typeof NETSTAT!=='undefined')NETSTAT.corrBig++;ONL.cox=ONL.coy=0;pl.px=pl.x;pl.py=pl.y}
  else{ONL.cox+=ex;ONL.coy+=ey}}
/* client world effects: the host decides hits, kills, damage and loot; this side only shows quick feedback */
{const _de=damageEnemy;damageEnemy=function(e,d,dir,kb,o={}){if(!isClient())return _de.apply(this,arguments);
  if(!ONL.replay&&!o.dot&&!(e.cHit>tk)){e.cHit=tk+8;e.flash=FEEL.hitFlash;burst(e.x+e.w/2,e.y+e.h/2,'#fff3c0',6,{sp:2.4,glow:1,life:10,g:0});burst(e.x+e.w/2,e.y+e.h/2,ET[e.k]&&ET[e.k].blood||'#6a0e16',5,{sp:2,life:22});doShake(o.big?4:2);sfx('hit',e.x)}return false}}
{const _ke=killEnemy;killEnemy=function(e){if(isClient())return;return _ke.apply(this,arguments)}}
{const _hp=hurtPlayer;hurtPlayer=function(){if(isClient())return false;return _hp.apply(this,arguments)}}
{const _oc=openChest;openChest=function(c){if(isClient())return;return _oc.apply(this,arguments)}}
{const _dc=dropCoins;dropCoins=function(){if(isClient())return;return _dc.apply(this,arguments)}}
{const _gx=gainXp;gainXp=function(){if(isClient())return;return _gx.apply(this,arguments)}}
/* client drawing: apply the snapshot ~100 ms behind, interpolating positions between the two around that time */
function clientFrame(){
  if(!ONL.buf.length)return;const rt=performance.now()-(duelOn()?MPF.duelInterp:MPF.interpDelay)-(relayOn()?140:0);
  let bi2=ONL.buf.findIndex(b=>b.at>=rt);if(bi2<0)bi2=ONL.buf.length-1;const B=ONL.buf[bi2],A=bi2>0?ONL.buf[bi2-1]:null;
  if(ONL.applied!==B){applyState(B.st,B.n,B.tk);ONL.applied=B}
  const k=A?clamp((rt-A.at)/Math.max(1,B.at-A.at),0,1):1;ONL.view=A?A.q+k*(B.q-A.q):B.q;// the snapshot moment this screen is showing (for lag compensation)
  for(const[key,o]of ONL.objs){const b=B.st[key];if(!b)continue;const a=A&&A.st[key];
    if(a&&a.x!=null&&b.x!=null&&Math.abs(b.x-a.x)<64){o.x=lerp(a.x,b.x,k);o.y=lerp(a.y,b.y,k)}o.px=o.x;o.py=o.y}}
function applyState(st,n,t){
  const G=st['G|']||{},arrs={},seen=new Set();for(const n of SYNC_ARR)arrs[n]=[];
  const others=[];
  for(const key in st){const i=key.indexOf('|'),ty=key.slice(0,i),f=st[key];
    if(ty==='G')continue;
    if(ty==='P'){if(+key.slice(2)===myPid())continue;let o=ONL.objs.get(key);if(!o){o=newPlayer(f.cls);o.cape=mkChain(7,f.x,f.y+6,3.1);o.plume=mkChain(4,f.x,f.y-2,2.3);const ro=(MP.roster||[]).find(r=>r.pid===f.pid);if(ro&&ro.cos){o._cape=ro.cos.cape;o._glow=ro.cos.glow}ONL.objs.set(key,o)}
      if(o.cls!==f.cls){o.cls=f.cls}setFlat(o,f);o.col=MPF.colors[f.pid];o.name=(MP.roster||[]).find(r=>r.pid===f.pid)?.name||('Player '+(f.pid+1));others.push(o);seen.add(key);continue}
    if(ty==='1'){let o=ONL.objs.get(key);if(!o){o={};ONL.objs.set(key,o)}setFlat(o,f);gsv(key.slice(2),o);seen.add(key);continue}
    const arr=arrs[ty];if(!arr)continue;let o=ONL.objs.get(key);
    if(!o){o={};if(ty==='enemies'){o.hitSet=new Set()}if(ty==='proj')o.hit=new Set();if(ty==='allies'){o.cape=mkChain(7,f.x||0,(f.y||0)+6,3.1)}ONL.objs.set(key,o)}
    setFlat(o,f);unclock(o,n,t);arr.push(o);seen.add(key)}
  for(const n of SYNC_ARR)if(Array.isArray(gv(n)))gsv(n,arrs[n]);
  for(const n of SYNC_ONE)if(!seen.has('1|'+n)&&gv(n)!==undefined&&!Array.isArray(gv(n)))gsv(n,null);
  for(const key of [...ONL.objs.keys()])if(!seen.has(key))ONL.objs.delete(key);
  for(const n of SYNC_VAL)if(G[n]!==undefined&&n!=='depth')gsv(n,G[n]);
  boss=G.boss?ONL.objs.get(G.boss)||null:null;
  // references the snapshot can't carry are rebuilt on this side
  if(bi){bi.e=boss||bi.e||{};bi.def=BOSSES[depth-1];if(!Array.isArray(bi.parts))bi.parts=[]}
  const me=pl;PLAYERS=[me,...others].sort((a,b)=>a.pid-b.pid);
}
function setFlat(o,f){const prev=o._sk;for(const k in f)o[k]=f[k];if(prev)for(const k of prev)if(!(k in f))delete o[k];o._sk=Object.keys(f)}
// nothing from the host for a while: say so, instead of a world that just stands still
function weakLink(){const s=performance.now()-(NETSTAT.lastSnap||performance.now());if(s<MPF.snapDropAfter||ONL.ended||mode!=='play'&&mode!=='trans')return;const S=K;X.save();X.setTransform(1,0,0,1,0,0);X.textAlign='center';X.fillStyle='rgba(12,10,9,.82)';X.fillRect(VW*S/2-92*S,VH*S*.2-10*S,184*S,24*S);
  X.font=`600 ${7.5*S}px Rubik,sans-serif`;X.fillStyle='#ffd27a';X.fillText('Waiting for the host',VW*S/2,VH*S*.2);X.font=`500 ${6*S}px Rubik,sans-serif`;X.fillStyle='#ebe3d4';X.fillText('The connection is weak. Nothing for '+Math.floor(s/1000)+' seconds',VW*S/2,VH*S*.2+9*S);X.restore()}
{const _r=render;render=function(al){
  if(isClient()&&LOBBY&&LOBBY.inRun&&pl&&mode!=='title'){clientFrame();const ox=pl.x,oy=pl.y;pl.x+=ONL.cox;pl.y+=ONL.coy;pl.px+=ONL.cox;pl.py+=ONL.coy;
    try{const r=_r(1);weakLink();return r}catch(e){if(!ONL.rerr){ONL.rerr=1;console.error('client render',e)}}finally{pl.x=ox;pl.y=oy;pl.px-=ONL.cox;pl.py-=ONL.coy}}
  return _r(al)}}

/* ---------- leaving ---------- */
function mpRunLeft(rp,why){const p=PLAYERS.find(q=>q.pid===rp.pid);if(!p)return;p.gone=true;burst(p.x+5,p.y+12,p.col||'#fff',20,{sp:2,glow:1,life:26});toast(rp.name+(why==='timeout'?' lost connection':' left the game'))}
function mpLateJoin(){return false}
function mpEndOnline(){
  if(isClient()&&pl&&(mode==='play'||mode==='trans')){const me=pl;PLAYERS=[];try{bankRun();endRun(false)}catch(e){}PLAYERS=me?[me]:[]}
  PLAYERS=[];MP.kind=null;MP.roster=[];RUNSEED=null;ONL.buf=[];ONL.objs.clear();ONL.H=null;ONL.C=null;paused=false;$('pause')&&($('pause').hidden=true)}
/* after the result screen: back to the lobby together */
function mpBackToLobby(){
  if(!LOBBY){mpEndOnline();showTitle();return}
  LOBBY.inRun=false;for(const p of LOBBY.players)p.ready=p.pid===0;
  PLAYERS=[];MP.kind=null;RUNSEED=null;ONL.ended=false;paused=false;
  $('ov').hidden=true;$('pause').hidden=true;$('hud').hidden=true;$('bossbar').hidden=true;mode='title';titleOn=true;$('title').hidden=true;
  lobbyEl().hidden=false;if(NET.role==='host'){lobbySync();netBroadcast({t:'tolob'})}else{sendUp({ready:false})}drawLobby()}
{const _bh=buildHub;buildHub=function(){const r=_bh.apply(this,arguments);
  if(ONL.ended&&LOBBY){const ov=$('ov');for(const b of ov.querySelectorAll('.cfoot button,.rbtns button,#hub .go'))b.hidden=true;
    let w=ov.querySelector('.mpback');if(!w){w=mkBtn(LOBBY.host?'Back to the lobby':'Back to the lobby','go descend mpback',mpBackToLobby);(ov.querySelector('#hub')||ov).append(w)}w.hidden=false;w.focus()}
  return r}}
/* achievements earned by a remote hero are sent to that player's game, never granted on the host's save */
{const _g=grant;grant=function(id){if(isHost()&&pl&&pl.inp&&pl.inp.src==='net'){const L=NET.peers.get(pl.lid);if(L)netSend(L,{t:'ach',id});return}return _g(id)}}
MPH.ach=(L,m)=>{if(isClient()&&m.id)grant(m.id)};
{const _u=updProj;updProj=function(){ONL.sim++;return _u()}}// steps the world really moved (not while a hard hit holds it)
/* the host's own menus never stop the world for the others: with Settings, skills, records or the pause menu open (mpfix2.js does the shop and events),
   the game goes on and the host's hero stands still. This has to wrap every other tick, so it goes on last, once all scripts are in. */
const hostMenu=()=>paused||treeOpen||setOpen||achOpen;
function closeHostMenus(){if(setOpen)closeSettings();if(achOpen)closeAch();if(treeOpen)closeTree();if(paused)setPaused(false)}
// the host's own hero closes the run on the host, whoever took the Amulet or fell last: achievements, score, history and gold were taken from the guest's hero
addEventListener('DOMContentLoaded',()=>{const _er=endRun;endRun=function(){const o=pl;if(isHost()&&PLAYERS.length&&!duelOn())pl=mpView();try{return _er.apply(this,arguments)}finally{pl=o}}});
addEventListener('DOMContentLoaded',()=>{const _t=tick;tick=function(){
  if(!(isHost()&&hostMenu()&&(mode==='play'||mode==='trans')&&!duelOn()&&coopOthers()))return _t.apply(this,arguments);
  pollPad();if(pressed.has('M'))toggleMute();
  if(pressed.has('P')||pressed.has('T')&&treeOpen){if(setOpen)closeSettings();else if(achOpen)closeAch();else if(treeOpen)closeTree();else setPaused(false)}
  pressed.clear();if(!hostMenu())return _t.apply(this,arguments);
  const kb={...held},open=[paused,treeOpen,setOpen,achOpen],me=PLAYERS.find(p=>!(p.inp&&p.inp.src==='net')),pp=pollPad;for(const k in held)held[k]=false;
  paused=treeOpen=setOpen=achOpen=false;pollPad=()=>{};
  try{return _t.apply(this,arguments)}
  finally{pollPad=pp;Object.assign(held,kb);[paused,treeOpen,setOpen,achOpen]=open;if(me)me.idle=me.away=0;if(picking||mode!=='play'&&mode!=='trans')closeHostMenus()}}});
