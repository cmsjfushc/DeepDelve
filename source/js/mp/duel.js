/* Deepdelve: duels. 1v1, 2v2 or free-for-all, online or on the couch, in four small arenas. Rounds to 1/3/5,
   a countdown, round-win slow motion, a fixed loadout per class (no relics or permanent upgrades) and an
   optional draft of one card per round. Each opposing hero is stood in for by an invisible "duelist" foe, so
   every attack, projectile, parry and perfect dodge in the game works against players; the damage is routed to
   the real hero with PvP numbers from mpfeel.js (PvE values are never changed). */
let DUEL=null;// {on, st:'count'|'fight'|'rend'|'match', t, sc:[team scores], first, arena, haz, draft, team, round, rw, mw, lc, wso, q:[pid order]}
let DZ=[];// arena hazard zones (synced)
let duelAct=0;// while a hero or its projectiles act, its own team's stand-ins don't exist
const duelOn=()=>!!(DUEL&&DUEL.on);
const ARENAS=[
 {n:'Gatehouse yard',d:1,hz:'Falling rubble'},
 {n:'Flooded cellars',d:2,hz:'Rising sewage'},
 {n:'Ossuary chapel',d:3,hz:'Spirit fire'},
 {n:'Ember Vault bridge',d:4,hz:'Ember geysers'}];
if(typeof SYNC_ONE!=='undefined')SYNC_ONE.push('DUEL');
if(typeof SYNC_ARR!=='undefined')SYNC_ARR.push('DZ');

/* ---------- the stand-in foe ---------- */
ET.duelist={w:10,h:26,hp:1e6,dmg:0,range:0,gold:0,xp:0,blood:'#6a0e16',nostun:1};
FEEL.poise.duelist=1e6;MAT.duelist='flesh';
AI.duelist=e=>{e.vx=0;e.vy=0};DRAW.duelist=()=>{};ONKILL.duelist=e=>{e.hp=e.max;return false};
const teamOf=p=>p?(p.team??p.pid):-1;
function mkProxy(h){spawn('duelist',h.x,h.y);const e=enemies.at(-1);e.hero=h.pid;e.team=teamOf(h);e.max=e.hp=1e6;e.aggro=true;e.mpS=1;e.nohb=1;
  // seen as gone while its own side acts, or when its hero is down or watching
  Object.defineProperty(e,'dead',{enumerable:true,configurable:true,get(){const H=PLAYERS[e.hero];if(!H||H.spec||H.state==='dead'||H.gone)return duelAct?true:false;return duelAct&&pl&&teamOf(pl)===e.team},set(v){}});
  return e}
const HIST=[];
function duelRecord(){HIST.push(PLAYERS.map(h=>[h.x,h.y,h.face]));if(HIST.length>48)HIST.shift()}
function syncProxies(back){const H=back>0?HIST[Math.max(0,HIST.length-1-back)]:null;
  for(const e of enemies)if(e.k==='duelist'){const h=PLAYERS[e.hero];if(!h)continue;const q=H&&H[e.hero];e.x=q?q[0]:h.x;e.y=q?q[1]:h.y;e.w=10;e.h=h.h;e.face=q?q[2]:h.face;e.st=h.state==='atk'?'atk':'walk'}}
// players.js calls these around each hero's step
function mpPreHero(p){if(!duelOn()||MP.kind==='client')return;duelAct=1;let back=0;
  // lag compensation: put the other heroes back where this player's screen showed them (the snapshot it was drawing), capped
  if(DUEL.lc&&p.inp&&p.inp.src==='net'){const vt=ONL.sTk&&viewTk(p.inp.v);if(vt!=null)back=Math.min(Math.round(MPF.lagCompMax/(1000/60)),Math.max(0,tk-vt))}
  syncProxies(back)}
/* what a hero leaves behind (holy ground, snares, smites, skeletons, orbiting boons) is that hero acting too: it must never hit its own side */
{const _ao=asOwner,_ep=eachP,mine=f=>{const a=duelAct;duelAct=1;try{return f()}finally{duelAct=a}};
 asOwner=function(a,f){return duelOn()?mine(()=>_ao(a,f)):_ao(a,f)};eachP=function(f){return duelOn()?mine(()=>_ep(f)):_ep(f)}}
function mpPostHeroes(){if(!duelOn()||MP.kind==='client')return;duelAct=0;syncProxies(0)}
// projectiles: each side's shots fly against the other sides only
{const _up=updProj;updProj=function(){if(!duelOn()||MP.kind==='client')return _up();
  const all=proj,o=pl,own=a=>{const w=a.own&&ownerOf(a);return w?teamOf(w):null};let out=[];const teams=[...new Set(PLAYERS.map(teamOf))];
  try{for(const T of teams){const mine=all.filter(a=>own(a)===T);if(!mine.length)continue;proj=mine;pl=PLAYERS.find(p=>teamOf(p)===T)||o;duelAct=1;_up();out=out.concat(proj)}
    const rest=all.filter(a=>own(a)===null);if(rest.length){proj=rest;pl=o;duelAct=0;_up();out=out.concat(proj)}}
  finally{duelAct=0;pl=o;proj=out}}}

/* ---------- PvP damage ---------- */
{const _de=damageEnemy;damageEnemy=function(e,d,dir,kb,o={}){
  if(!e||e.k!=='duelist')return _de.apply(this,arguments);
  const H=PLAYERS[e.hero],A=pl;if(!H||H.spec||H.state==='dead'||!duelOn()||DUEL.st!=='fight')return false;
  if(!o.dot&&A&&teamOf(A)===teamOf(H))return false;
  if(MP.kind==='client'){burst(e.x+5,e.y+12,'#fff3c0',5,{sp:2.2,glow:1,life:10,g:0});sfx('hit',e.x);return true}
  const dd=Math.max(1,Math.round(d*MPF.duelDmg*(o.ranged?MPF.duelRangedDmg:1)*(A&&MPF.duelCls[A.cls]||1)*(A&&MPF.duelVs[A.cls+'>'+H.cls]||1)));
  const fx=!o.dot&&A?A.x+5:H.x+5-(dir||0)*10,hp0=H.hp,keep=pl,minion=typeof curAlly!=='undefined'&&curAlly&&H.state!=='hurt'?[H.state,H.t,H.vx,H.vy,H.face]:null;let r;
  pl=H;redNow=!!(o.heavy||(o.big&&o.fin));try{r=hurtPlayer(dd,fx)}finally{redNow=false;pl=keep}
  if(r==='parry'){H.dPar=(H.dPar||0)+1;if(A&&!o.ranged&&A!==H){A.state='hurt';A.t=-12;A.vx=Math.sign(A.x-H.x||1)*2.6;A.vy=-1.6;num(A.x+5,A.y-12,'Staggered','#e6d6b4',.9)}return 'blocked'}
  if(H.hp<hp0){const dealt=hp0-H.hp;if(A&&A!==H){A.dDealt=(A.dDealt||0)+dealt;
      A.cmb=(tk-(A.cmbT||-999)<=MPF.comboWindow&&A.cmbV===H.pid)?(A.cmb||0)+1:1;A.cmbT=tk;A.cmbV=H.pid;A.dLc=Math.max(A.dLc||0,A.cmb)}
    H.dTaken=(H.dTaken||0)+dealt;H.rTaken=(H.rTaken||0)+dealt;
    H.vx=clamp(H.vx,-MPF.duelKbMax,MPF.duelKbMax);
    // short invulnerability so combos can land, but never more than a few hits in a row
    H.cbN=(tk-(H.cbT||-999)<=MPF.comboWindow)?(H.cbN||0)+1:1;H.cbT=tk;
    if(H.state!=='dead'){if(H.cbN>=MPF.comboBreak){H.cbN=0;H.inv=MPF.knockdownIF;H.vx=Math.sign(H.x-(A?A.x:fx)||1)*3.2;H.vy=-3.4;H.state='hurt';H.t=-10;num(H.x+5,H.y-14,'Breakaway','#9ae4ff',1)}
      else{H.inv=Math.min(H.inv,o.big?14:9);H.t=Math.max(H.t,FEEL.hurtStun-Math.min(MPF.duelHitstunMax,FEEL.hurtStun))}}
    if(!o.dot){playHit(e,o,e.x+5);if(!o.ranged)hitstop(o.big?5:3)}}
  if(minion&&H.state==='hurt')[H.state,H.t,H.vx,H.vy,H.face]=minion;// a skeleton's hit hurts but never staggers: two of them kept a hero from ever swinging back
  return true}}
// specials recharge slower in duels; nothing else about the classes changes
{const _s=stats;stats=function(p){const s=_s(p);if(duelOn()){s.spCd*=MPF.duelSpCd;s.hp=Math.round(s.hp*(MPF.duelHpCls[p.cls]||1))}return s}}
// perfect dodges are counted for the scoreboard
if(typeof perfectDodge==='function'){const _pd=perfectDodge;perfectDodge=function(p){if(duelOn()&&p)p.dPd=(p.dPd||0)+1;return _pd.apply(this,arguments)}}
// a double knock-out must not end the "run"; rounds decide everything
{const _er=endRun;endRun=function(){if(duelOn())return;return _er.apply(this,arguments)}}
{const _ml=mpLeash;mpLeash=function(){if(duelOn())return;return _ml.apply(this,arguments)}}

/* ---------- arenas ---------- */
function clearWorld(){for(const n of SYNC_ARR){const v=gv(n);if(Array.isArray(v))gsv(n,[])}for(const n of SYNC_ONE)if(n!=='DUEL'&&n!=='ARN')gsv(n,null);
  enemies=[];proj=[];coins=[];pickups=[];chests=[];torches=[];plats=[];banners=[];parts=[];texts=[];ghosts=[];boss=null;chunks=new Map();decals=[];door=null;hazards=[];fx2=[];DZ=[]}
function genDuel(ai){
  const A=ARENAS[ai];depth=A.d;LW=30;vq=null;bi=null;seedL=777+ai;tl=new Uint8Array(LW*LH);gnd=new Int16Array(LW).fill(15);ceil=new Int16Array(LW);clearWorld();
  const set=(x,y,v)=>{if(x>=0&&x<LW&&y>=0&&y<LH)tl[y*LW+x]=v},ground=(x0,x1,g)=>{for(let x=x0;x<=x1;x++){gnd[x]=g;for(let y=g;y<LH;y++)set(x,y,1)}},
    plat=(x0,y,w)=>{for(let i=0;i<w;i++)set(x0+i,y,2);plats.push({x:x0,y,w})};
  for(let x=0;x<LW;x++){ceil[x]=2;for(let y=0;y<=2;y++)set(x,y,1)}
  if(ai===0){ground(0,LW-1,15);plat(5,11,4);plat(21,11,4);plat(13,8,4)}
  if(ai===1){ground(0,10,15);ground(19,LW-1,15);ground(11,18,17);plat(12,12,6)}
  if(ai===2){ground(0,LW-1,15);ground(12,17,13);plat(3,10,4);plat(23,10,4)}
  if(ai===3){ground(0,LW-1,15);plat(4,11,4);plat(22,11,4);plat(12,9,6)}
  for(let y=0;y<LH;y++){set(0,y,1);set(LW-1,y,1)}
  for(const x of[3,11,18,26])torches.push({x:x*TS+8,y:(gnd[x]-3)*TS,ph:x});
  for(const x of[7,22])banners.push({x:x*TS+1,y:3*TS,len:34});
  ARN={gx:LW+9,l:0,r:LW*TS,fy:15,trig:1e9,gate:0,candles:[]};
  if(MP.kind==='host'){sendLevel();netBroadcast({t:'darena',a:ai})}}
MPH.darena=(L,m)=>{if(MP.kind!=='client')return;banners=[];decals=[];chests=[];for(const x of[7,22])banners.push({x:x*TS+1,y:3*TS,len:34})};

/* ---------- loadout ---------- */
function fixedLoadout(p){const o=pl;pl=p;try{
  p.ranks={};p.cards=[];p.relics=[];p.rdmg=0;p.rspc=1;p.bHp=20;p.bArmor=2;p.wep=2;p.wpns=['base'];p.wi=0;p.alt=null;if(typeof applyAlt==='function')applyAlt(p);
  p.potMax=1;p.pot=1;p.shards=0;p.gold=0;p.swUsed=false;restat();p.hp=p.max}finally{pl=o}}

/* ---------- start, rounds, end ---------- */
function duelSet(){const S=LOBBY&&LOBBY.kind==='duel'?LOBBY.set:(window.COUCHDUEL||{});return S}
function duelStart(){
  const S=duelSet(),n=MP.kind==='local'?MP.roster.length:LOBBY.players.length;
  let team=S.team||'1v1';if(team==='2v2'&&n<4)team='ffa';if(team==='1v1'&&n<=2)team='ffa';
  DUEL={on:1,st:'count',t:0,sc:[0,0,0,0],first:S.first||3,arena:S.arena==null||S.arena<0?ri(0,ARENAS.length-1):S.arena,haz:S.haz!==false,draft:!!S.draft,
    team,round:1,rw:-1,mw:-1,lc:S.lc!==false,wso:!!S.wso,q:null,votes:[]};
  const cls=MP.kind==='local'?selCls:(save.lock?save.lock.cls:LOBBY.players.find(p=>p.pid===0).cls);
  startRun(cls,1);
  DUEL.q=PLAYERS.map(p=>p.pid);
  for(const p of PLAYERS){fixedLoadout(p);p.dDealt=p.dPar=p.dPd=p.dLc=p.dTaken=0}
  genDuel(DUEL.arena);duelTeams();duelRound(true);
  toastAll(ARENAS[DUEL.arena].n,(team==='2v2'?'2 against 2':team==='1v1'?'1 against 1':'Free for all')+' · first to '+DUEL.first)}
function duelTeams(){const D=DUEL;D.q=D.q.filter(pid=>PLAYERS[pid]&&!PLAYERS[pid].gone);const fight=D.team==='1v1'?D.q.slice(0,2):D.q.slice();
  PLAYERS.forEach(p=>{p.spec=fight.includes(p.pid)?0:1});
  fight.forEach((pid,i)=>{const p=PLAYERS[pid];p.team=D.team==='2v2'?i%2:i});
  enemies=enemies.filter(e=>e.k!=='duelist');for(const p of PLAYERS)if(!p.spec)mkProxy(p)}
function duelSpawns(){const D=DUEL,F=PLAYERS.filter(p=>!p.spec),xs=F.length<=2?[5,LW-6]:[4,LW-5,9,LW-10];
  F.forEach((p,i)=>{const tx=D.team==='2v2'?(teamOf(p)===0?[4,8]:[LW-5,LW-9])[F.filter(q=>teamOf(q)===teamOf(p)).indexOf(p)]:xs[i];
    p.x=tx*TS;p.y=gnd[tx]*TS-p.h;p.face=tx<LW/2?1:-1})}
function duelRound(first){const D=DUEL;D.st='count';D.t=0;DZ=[];
  for(const n of['proj','kproj','hproj','wproj','bolts','globs','booms','mbp','mbz','cinders']){const v=gv(n);if(Array.isArray(v))gsv(n,[])}
  allies=[];H3.smites=[];H3.zones=[];H3.snares=[];for(const e of enemies)e.sts=null;// nothing from the last round carries over
  duelSpawns();
  for(const p of PLAYERS){p.vx=p.vy=0;p.px=p.x;p.py=p.y;p.sts={};p.dot=null;p.invis=0;p.mk=0;p.faith=0;p.cbN=0;p.rTaken=0;
    if(p.spec){p.state='cine';p.x=-80;p.y=TS*4;continue}
    p.state='cine';p.t=0;p.hp=p.max;p.pot=p.potMax;p.inv=0;p.scd=Math.round((p.st&&p.st.spCd||600)*.5);p.rcd=0;
    if(typeof mkChain==='function'){p.cape=mkChain(7,p.x,p.y+6,3.1);p.plume=mkChain(4,p.x,p.y-2,2.3)}}
  syncProxies(0);HIST.length=0;if(!first)sfx('door')}
/* the draft: boons about slaying, floors, gold and chests do nothing in a duel, so they are not offered; and each round rolls new ones */
const DUELDUD=/\b(slay|slain|kills?|killing|chests?|gold|coins?|floors?|boss(es)?|elites?|mini-boss|shards?|Peddler|shops?|wares?|traps?|hirelings?|skill points?|XP|experience|raise|friends?|allies|ally|weapon you find|relics?)\b/i;
function duelPool(f){const all=CARDS.slice();CARDS.length=0;for(const c of all)if(!DUELDUD.test(c.d||''))CARDS.push(c);try{return f()}finally{CARDS.length=0;CARDS.push(...all)}}
{const _of=offerFor;offerFor=function(p){if(!duelOn())return _of(p);const o=pl;pl=p;try{return duelPool(()=>seeded('duel'+DUEL.round+'|'+(DUEL.mn||0)+'|'+p.pid,drawCardOffer))}finally{pl=o}}}
{const _rr=MPH.rer;MPH.rer=(L,m)=>duelOn()?duelPool(()=>_rr(L,m)):_rr(L,m)}
function teamsAlive(){return[...new Set(PLAYERS.filter(p=>!p.spec&&!p.gone&&p.state!=='dead').map(teamOf))]}
function teamName(T){return PLAYERS.filter(p=>!p.spec&&teamOf(p)===T).map(p=>p.name).join(' & ')||'Nobody'}
function duelTick(){const D=DUEL;D.t++;duelRecord();
  for(const p of PLAYERS)if(p.spec){p.x=-80;p.y=TS*4;p.vx=p.vy=0;p.state='cine';p.inv=9999}
  if(D.st==='count'){for(const p of PLAYERS)if(!p.spec){p.state='cine';p.vx=0}
    if(D.t%60===0&&D.t<MPF.roundCountdown)sfx('pick');
    if(D.t>=MPF.roundCountdown){D.st='fight';D.t=0;sfx('roar');for(const p of PLAYERS)if(!p.spec){p.state='normal';p.t=0;p.inv=20}}}
  else if(D.st==='fight'){duelHaz();const al=teamsAlive();
    if(al.length<=1){D.st='rend';D.t=0;D.rw=al.length?al[0]:-1;if(D.rw>=0){D.sc[D.rw]++;for(const p of PLAYERS)if(!p.spec&&teamOf(p)===D.rw&&!p.rTaken)grantTo(p,'duel_flawless')}
      if(fxOn.slow())slowT=MPF.roundEndSlow;sfx('vanq');doShake(6)}}
  else if(D.st==='rend'){if(D.t===150){const here=[...new Set(PLAYERS.filter(p=>!p.spec&&!p.gone).map(teamOf))];if(here.length===1)D.sc[here[0]]=Math.max(D.first,D.sc[here[0]]);// nobody left to fight: the match is theirs
      const best=Math.max(...D.sc);
      if(best>=D.first){D.st='match';D.t=0;D.mw=D.sc.indexOf(best);duelMatchEnd()}
      else{D.round++;if(D.draft&&!CPICK){D.st='draft';showCards(()=>{if(DUEL&&DUEL.st==='draft')duelRound(false)})}else duelRound(false)}}}}
{const _t=tick;tick=function(){const r=_t();if(duelOn()&&MP.kind!=='client'&&mode!=='title')duelTick();return r}}
// countdown: nobody moves
{const _u=updatePlayer;updatePlayer=function(){if(duelOn()&&MP.kind!=='client'&&DUEL.st!=='fight'&&DUEL.st!=='rend')for(const p of PLAYERS)if(!p.spec&&p.state!=='dead')p.state='cine';return _u()}}

/* ---------- arena hazards ---------- */
function duelHaz(){const D=DUEL;if(!D.haz)return;const a=D.arena,t=D.t;
  const add=(x,w,y,h,warn,act,d,c,tick)=>DZ.push({x,w,y,h,warn,act,d,c,t:0,tick:tick||0,hit:0});
  if(a===0&&t%300===120){const x=ri(2,LW-4)*TS;add(x,TS*1.4,3*TS,(gnd[Math.floor(x/TS)]-3)*TS,55,10,10,'#8a8296')}
  if(a===1&&t%480===240)add(11*TS,8*TS,15*TS,2*TS,70,150,4,'#7a8a3a',30);
  if(a===2&&t%360===180){const x=(t/360|0)%2?8:20;add(x*TS,2*TS,3*TS,(gnd[x]-3)*TS,60,40,12,'#7dffb0')}
  if(a===3&&t%270===150){const x=ri(3,LW-5)*TS;add(x,2*TS,3*TS,12*TS,70,36,10,'#ff8a3a')}
  for(const z of DZ){z.t++;const on=z.t>z.warn&&z.t<=z.warn+z.act;if(!on)continue;
    if(z.t===z.warn+1){sfx(a===3?'boom':a===0?'rubble':'fire',z.x);doShake(2)}
    if(tk%3===0)burst(z.x+rf(0,z.w),z.y+z.h-rf(0,z.h*.6),z.c,2,{sp:1,g:-.06,up:1,glow:1,life:20});
    for(const p of PLAYERS){if(p.spec||p.state==='dead'||p.inv>0)continue;
      if(p.x+10>z.x&&p.x<z.x+z.w&&p.y+p.h>z.y&&p.y<z.y+z.h&&(z.tick?((z.t-z.warn)%z.tick===1):!(z.hit&(1<<p.pid)))){z.hit|=1<<p.pid;const o=pl;pl=p;try{hurtPlayer(z.d,z.x+z.w/2)}finally{pl=o}}}}
  DZ=DZ.filter(z=>z.t<=z.warn+z.act)}

/* ---------- drawing: hazards, scores, countdown and banners ---------- */
{const _r=render;render=function(al){_r(al);if(!duelOn()||mode==='title')return;const D=DUEL,S=K;X.setTransform(1,0,0,1,0,0);
  for(const z of DZ){const sx=(z.x-cam.x)*S,sy=(z.y-cam.y)*S;
    if(z.t<=z.warn){X.globalAlpha=.16+.14*Math.sin(z.t*.45);X.fillStyle='#ff4a30';X.fillRect(sx,sy,z.w*S,z.h*S);X.globalAlpha=.8;X.fillStyle='#ff6a4a';X.fillRect(sx,(z.y+z.h-cam.y)*S-2*S,z.w*S,2*S)}
    else{X.globalAlpha=.42;X.globalCompositeOperation='lighter';X.fillStyle=z.c;X.fillRect(sx,sy,z.w*S,z.h*S);X.globalCompositeOperation='source-over'}X.globalAlpha=1}
  // score strip
  const teams=[...new Set(PLAYERS.filter(p=>!p.spec).map(teamOf))].sort((a,b)=>a-b);X.textAlign='center';X.font=`600 ${6.5*S}px Rubik,sans-serif`;
  const cx=VW*S/2,y=12*S;X.fillStyle='rgba(8,7,10,.62)';X.fillRect(cx-110*S,4*S,220*S,13*S);
  const label=teams.map(T=>teamName(T)+' '+'●'.repeat(D.sc[T])+'○'.repeat(Math.max(0,D.first-D.sc[T]))).join('   ·   ');
  X.fillStyle='#ebe3d4';X.fillText(label,cx,y);X.font=`500 ${5*S}px Rubik,sans-serif`;X.fillStyle='rgba(235,227,212,.6)';X.fillText('Round '+D.round+' · first to '+D.first+' · '+ARENAS[D.arena].n,cx,y+9*S);
  // countdown and banners
  const big=(txt,c,sz,a)=>{X.globalAlpha=a;X.font=`${sz*S}px "Pirata One",serif`;X.fillStyle='rgba(0,0,0,.6)';X.fillText(txt,cx+S,VH*S*.42+S);X.fillStyle=c;X.fillText(txt,cx,VH*S*.42);X.globalAlpha=1};
  if(D.st==='count'){const n=Math.ceil((MPF.roundCountdown-D.t)/60),f=1-((MPF.roundCountdown-D.t)%60)/60;big(n>0?String(n):'',' #ebe3d4'.trim(),34+10*(1-f),clamp(1.4-f,0,1));if(D.round===1&&D.t<70)big(ARENAS[D.arena].n,'#c9a24a',18,clamp((70-D.t)/30,0,1))}
  if(D.st==='fight'&&D.t<40)big('Fight!','#ffcf5a',36,clamp((40-D.t)/20,0,1));
  if(D.st==='rend'){const T=D.rw,c=T>=0?MPF.colors[PLAYERS.find(p=>teamOf(p)===T)?.pid||0]:'#c9c2b2';big(T>=0?teamName(T)+' takes the round':'Both fall. No point.',c,22,clamp(D.t/20,0,1))}
  if(D.st==='draft')big('Choose a card','#c9a24a',18,1);
  if(D.st==='match')duelEndShow()}}
// the stand-ins have no health bars or lock-on brackets of their own beyond the real hero
// spectators: say so on screen
{const _h=hud;hud=function(){const r=_h.apply(this,arguments);if(duelOn()&&pl&&pl.spec)toastOnce('watch','You are watching','You play in the next match ('+(DUEL.wso?'winner stays on':'rotation')+')');return r}}
const _tOnce={};function toastOnce(k,a,b){if(_tOnce[k]&&tk-_tOnce[k]<600)return;_tOnce[k]=tk;toast(a,b)}

/* ---------- match end: scoreboard, rematch, back to the lobby, records ---------- */
function duelMatchEnd(){const D=DUEL,W=D.mw;sfx('level');
  for(const p of PLAYERS){if(p.spec)continue;const won=teamOf(p)===W,opp=PLAYERS.filter(q=>!q.spec&&teamOf(q)!==teamOf(p)).map(q=>q.name);
    const res={won,cls:p.cls,opp,par:p.dPar||0};
    if(p.inp&&p.inp.src==='net'){const L=NET.peers.get(p.lid);if(L)netSend(L,{t:'dres',r:res})}else duelRecordLocal(res)}}
MPH.dres=(L,m)=>{if(MP.kind==='client'&&m.r)duelRecordLocal(m.r)};
function duelRecordLocal(r){const R=save.duel=save.duel&&typeof save.duel==='object'?save.duel:{cls:{},opp:{},streak:0,best:0,won:{}};
  const c=R.cls[r.cls]=R.cls[r.cls]||{w:0,l:0};c[r.won?'w':'l']++;
  if(MP.kind!=='local')for(const n of r.opp){const o=R.opp[n]=R.opp[n]||{w:0,l:0};o[r.won?'w':'l']++}
  R.streak=r.won?(R.streak||0)+1:0;R.best=Math.max(R.best||0,R.streak);if(r.won)R.won[r.cls]=1;saveGame();
  if(r.won)grant('duel_win');if(r.par>=3)grant('duel_parry');if(R.streak>=3)grant('duel_streak');if(Object.keys(CLS).every(k=>R.won[k]))grant('duel_all')}
ACH.push(
 {id:'duel_win',n:'First Blood Drawn',d:'Win a duel.',i:'⚔'},
 {id:'duel_flawless',n:'Untouchable',d:'Win a duel round without taking damage.',i:'◈'},
 {id:'duel_parry',n:'Read Like a Book',d:'Parry 3 attacks from players in one duel.',i:'⛨'},
 {id:'duel_streak',n:'King of the Yard',d:'Win 3 duels in a row.',i:'♜'},
 {id:'duel_all',n:'Master of Arms',d:'Win a duel with every class.',i:'✠'});
function duelEl(){let el=$('duelend');if(el)return el;el=document.createElement('div');el.id='duelend';el.className='over';el.hidden=true;$('ov').parentElement.append(el);return el}
let duelEndKey='';
function duelEndShow(){const D=DUEL,el=duelEl(),key=D.mw+'|'+D.sc.join()+'|'+(D.votes||[]).join()+'|'+D.round+'|'+(LOBBY?LOBBY.players.length:0);if(!el.hidden&&key===duelEndKey)return;duelEndKey=key;
  el.innerHTML='';const box=cEl('div','pbox duelbox');const W=D.mw;
  box.append(cEl('h2','',W>=0?teamName(W)+' wins the duel':'A draw'),cEl('p','psub',D.sc.filter((s,i)=>PLAYERS.some(p=>!p.spec&&teamOf(p)===i)).join(' – ')+' · '+ARENAS[D.arena].n));
  const tb=cEl('div','dstats'),hd=cEl('div','drow dhead');for(const h of['','Damage','Parries','Perfect dodges','Best combo'])hd.append(cEl('span','',h));tb.append(hd);
  for(const p of PLAYERS.filter(q=>!q.spec)){const r=cEl('div','drow'+(teamOf(p)===W?' win':''));const n=cEl('span','dname',p.name+' · '+CLS[p.cls].name);n.style.color=p.col||'';
    r.append(n,cEl('span','',String(p.dDealt||0)),cEl('span','',String(p.dPar||0)),cEl('span','',String(p.dPd||0)),cEl('span','',String(p.dLc||0)));tb.append(r)}
  box.append(tb);
  const R=save.duel;if(R&&R.cls&&pl&&R.cls[pl.cls])box.append(cEl('p','psub','Your record as '+CLS[pl.cls].name+': '+R.cls[pl.cls].w+' won, '+R.cls[pl.cls].l+' lost'+(R.streak>1?' · streak '+R.streak:'')));
  const foot=cEl('div','crow2'),need=MP.kind==='local'?1:LOBBY.players.length,v=(D.votes||[]).length;
  const rm=cEl('button','go descend',MP.kind==='local'?'Rematch':'Rematch ('+v+'/'+need+')');rm.onclick=duelRematchVote;
  const bk=cEl('button','go alt',MP.kind==='local'?'Back to camp':'Back to the lobby');bk.onclick=duelBack;
  const alone=MP.kind!=='local'&&need<2;if(alone)box.append(cEl('p','psub','Everyone else has left. Go back to the lobby to wait for them: the room code still works.'));
  foot.append(...(alone?[bk]:[bk,rm]));box.append(foot);el.append(box);el.hidden=false;(alone?bk:rm).focus()}
function duelRematchVote(){if(MP.kind==='client'){netSend(netHostLink(),{t:'drm'});return}duelVote(myPid())}
MPH.drm=(L,m)=>{if(MP.kind!=='host'||!duelOn())return;const p=PLAYERS.find(q=>q.lid===L.id);if(p)duelVote(p.pid)};
function duelVote(pid){const D=DUEL;if(!D||D.st!=='match')return;D.votes=D.votes||[];if(!D.votes.includes(pid))D.votes.push(pid);
  const need=MP.kind==='local'?1:LOBBY.players.length;if(D.votes.length>=need)duelRematch()}
/* someone who leaves no longer counts: their round is lost, and a rematch doesn't wait for their vote */
{const _rl=mpRunLeft;mpRunLeft=function(rp,why){const r=_rl(rp,why);if(duelOn()&&DUEL.votes)DUEL.votes=DUEL.votes.filter(v=>v!==rp.pid);
  setTimeout(()=>{if(duelOn()&&DUEL.st==='match'&&LOBBY&&LOBBY.players.length>1&&DUEL.votes.length>=LOBBY.players.length)duelRematch()},0);return r}}
function duelRematch(){const D=DUEL;if(MP.kind!=='local'&&PLAYERS.filter(p=>!p.gone).length<2)return;D.votes=[];D.mn=(D.mn||0)+1;D.sc=[0,0,0,0];D.round=1;D.mw=-1;D.rw=-1;
  // winner stays on: the losers step out and the next ones in line step in
  if(D.wso&&PLAYERS.some(p=>p.spec)){const W=PLAYERS.filter(p=>!p.spec&&teamOf(p)===D.lastW).map(p=>p.pid),L=PLAYERS.filter(p=>!p.spec&&teamOf(p)!==D.lastW).map(p=>p.pid),S=D.q.filter(pid=>PLAYERS[pid].spec);D.q=[...W,...S,...L]}
  else if(PLAYERS.some(p=>p.spec))D.q=[...D.q.slice(2),...D.q.slice(0,2)];
  for(const p of PLAYERS){fixedLoadout(p);p.dDealt=p.dPar=p.dPd=p.dLc=p.dTaken=0}
  duelTeams();duelEl().hidden=true;duelRound(false)}
{const _me=duelMatchEnd;duelMatchEnd=function(){DUEL.lastW=DUEL.mw;return _me()}}
function duelBack(){if(MP.kind==='local'){duelQuit();return}if(MP.kind==='client'){netSend(netHostLink(),{t:'dlob'});return}netBroadcast({t:'dlob'});duelQuit()}
MPH.dlob=(L,m)=>{if(MP.kind==='host'){netBroadcast({t:'dlob'});duelQuit();return}if(MP.kind==='client')duelQuit()};
function duelQuit(){duelEl().hidden=true;DUEL=null;DZ=[];
  if(MP.kind==='local'){PLAYERS=[];MP.kind=null;MP.roster=[];PADCLAIM.clear();mode='dead';$('hud').hidden=true;$('bossbar').hidden=true;$('ovt').textContent='Camp';$('ovp').textContent='Back from the duel.';$('runstats').hidden=true;buildHub();$('ov').hidden=false;return}
  mpBackToLobby()}

/* ---------- clients ---------- */
function duelClientStart(m){ONL.duel=1;ONL.dmn=0;ONL.idelay=clamp(m.set.idelay??MPF.inputDelayDefault,0,3);startRun(myCls(),1);fixedLoadout(pl);clientClear()}
// a client predicts its own swings against the other side's stand-ins only
{const _p=predict;predict=function(f,replay){if(duelOn()){const T=teamOf(pl);for(const e of enemies)if(e.k==='duelist'){const H=PLAYERS.find(p=>p.pid===e.hero);e.dead=e.team===T||!H||H.spec||H.state==='dead'}}return _p(f,replay)}}
// clients see DUEL from the snapshot, then show the match screen; leaving the duel clears it
{const _ct=clientTick;clientTick=function(){const r=_ct();if(DUEL&&DUEL.on&&(DUEL.mn||0)!==(ONL.dmn||0)&&pl){ONL.dmn=DUEL.mn||0;fixedLoadout(pl)}// a rematch starts from the fixed loadout here too, without the last match's boons
  if(DUEL&&DUEL.on&&DUEL.st==='match')duelEndShow();else if(!$('duelend')?.hidden&&DUEL&&DUEL.st!=='match')duelEl().hidden=true;return r}}
{const _bl=mpBackToLobby;mpBackToLobby=function(){DUEL=null;DZ=[];if($('duelend'))duelEl().hidden=true;ONL.duel=0;ONL.idelay=0;return _bl.apply(this,arguments)}}

/* ---------- lobby settings for duels ---------- */
function duelSettings(opt,S,H){
  S.team=S.team||'1v1';S.first=S.first||3;if(S.arena==null)S.arena=-1;if(S.haz==null)S.haz=true;if(S.lc==null)S.lc=true;if(S.idelay==null)S.idelay=MPF.inputDelayDefault;
  const TM=['1v1','2v2','ffa'],TN={'1v1':'1 v 1 (others watch)','2v2':'2 v 2','ffa':'Free for all'};
  opt('Mode',TN[S.team],d=>{S.team=TM[(TM.indexOf(S.team)+d+3)%3]});
  opt('First to',S.first+(S.first===1?' round':' rounds'),d=>{const F=[1,3,5];S.first=F[clamp(F.indexOf(S.first)+d,0,2)]});
  opt('Arena',S.arena<0?'Random':ARENAS[S.arena].n,d=>{S.arena=((S.arena+1+d+ARENAS.length+1)%(ARENAS.length+1))-1});
  opt('Arena hazard',S.arena<0?(S.haz?'On':'Off'):(S.haz?ARENAS[S.arena].hz:'Off'),d=>{S.haz=!S.haz});
  opt('Cards',S.draft?'Draft: pick 1 of 3 each round':'Fixed loadout only',d=>{S.draft=!S.draft});
  opt('Winner stays on',S.wso?'On':'Off',d=>{S.wso=!S.wso});
  opt('Input delay',S.idelay+(S.idelay===1?' frame':' frames'),d=>{S.idelay=clamp(S.idelay+d,0,3)});
  opt('Lag compensation',S.lc?'On':'Off',d=>{S.lc=!S.lc})}


/* ---------- the duel record at camp (Records tab) ---------- */
{const _bh=buildHub;buildHub=function(){const r=_bh.apply(this,arguments);const R=save.duel,L=document.querySelector('#hub .rlist');
  if(L&&R&&R.cls&&!L.querySelector('.drec')){const b=cEl('div','pblock drec');b.append(cEl('h4','','Duel record'));
    const tw=Object.values(R.cls).reduce((a,c)=>a+c.w,0),tl=Object.values(R.cls).reduce((a,c)=>a+c.l,0);b.append(cEl('p','psub',tw+' won, '+tl+' lost · best streak '+(R.best||0)));
    for(const k of Object.keys(CLS))if(R.cls[k])b.append(cEl('div','drline',CLS[k].name+': '+R.cls[k].w+'–'+R.cls[k].l));
    const opp=Object.entries(R.opp||{}).sort((a,b)=>(b[1].w+b[1].l)-(a[1].w+a[1].l)).slice(0,5);if(opp.length){b.append(cEl('h4','','Against'));for(const[n,o]of opp)b.append(cEl('div','drline',n+': '+o.w+'–'+o.l))}
    L.after(b)}
  return r}}
/* ---------- netcode helpers for lag compensation ---------- */
// the host remembers which game frame each snapshot was taken on; clients say which snapshot they are drawing
{const _ha=hostAfterTick;hostAfterTick=function(){const q=ONL.H&&ONL.H.seq;const r=_ha.apply(this,arguments);
  if(ONL.H&&ONL.H.seq!==q){ONL.sTk=ONL.sTk||new Map();ONL.sTk.set(ONL.H.seq,tk);if(ONL.sTk.size>80)ONL.sTk.delete(ONL.sTk.keys().next().value)}return r}}
function viewTk(v){if(v==null)return null;const a=ONL.sTk.get(Math.floor(v)),b=ONL.sTk.get(Math.ceil(v));if(a==null)return b==null?null:b;if(b==null)return a;return Math.round(a+(b-a)*(v-Math.floor(v)))}
