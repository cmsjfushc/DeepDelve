/* Deepdelve: campaign progress in co-op. Every player's own save records what they saw and earned in the run:
   bestiary entries and kill counts, lore pages, ember shards, achievements, endings. Adds co-op achievements,
   Boss Rush and Daily floors as co-op runs, and the prologue with skip-by-vote. Never touches another slot or the settings. */

/* ---------- co-op achievements ---------- */
ACH.push(
 {id:'co_floor',n:'Shoulder to Shoulder',d:'Clear a floor in co-op.',i:'⚔'},
 {id:'co_revive',n:'Not Today',d:'Revive a teammate.',i:'✚'},
 {id:'co_ph2',n:'Back on Your Feet',d:'Revive a teammate during a boss\'s second phase.',i:'✦'},
 {id:'co_warden',n:'Embers Shared',d:'Beat the Ember Warden in co-op.',i:'♨'},
 {id:'co_four',n:'Full Company',d:'Win a run with four heroes.',i:'♛'},
 {id:'co_win',n:'Fellowship',d:'Win a co-op run.',i:'❖'});
// grant to every hero in the run: here for this screen's heroes, by message for online guests
function grantHere(id){const o=pl,me=PLAYERS.find(p=>!p.gone&&(!p.inp||p.inp.src!=='net'));if(me)pl=me;try{grant(id)}finally{pl=o}}
function grantAll(id){grantHere(id);if(MP.kind==='host')netBroadcast({t:'ach',id})}
function grantTo(p,id){if(!p)return;if(p.inp&&p.inp.src==='net'){const L=NET.peers.get(p.lid);if(L)netSend(L,{t:'ach',id})}else grantHere(id)}
{const _h=coopHook;coopHook=function(ev,a,b){_h(ev,a,b);if(ev==='revive'){grantTo(b,'co_revive');if(boss&&!boss.dead&&boss.ph2)grantTo(b,'co_ph2')}}}
{const _fc=achFloorClear;achFloorClear=function(){_fc();if(coopOn())grantAll('co_floor')}}
{const _ke=killEnemy;killEnemy=function(e){const was=e.dead;const r=_ke.apply(this,arguments);
  if(!was&&e.dead&&coopOn()&&e.k==='boss')grantAll('co_warden');return r}}
{const _er=endRun;endRun=function(won){
  if(won&&MP.kind!=='client'&&PLAYERS.filter(p=>!p.gone).length>1){grantAll('co_win');if(PLAYERS.filter(p=>!p.gone).length>=4)grantAll('co_four')}
  return _er.apply(this,arguments)}}

/* ---------- checkpoints reach every player's save: a guest who has already got as far as the floor this run started on
   earns the next floor too (a guest who only hopped onto a deep run does not) ---------- */
{const _br=bossReward;bossReward=function(){const r=_br.apply(this,arguments);
  if(MP.kind==='host'&&!daily&&!duelOn()&&depth<FINAL&&door)netBroadcast({t:'cp',d:depth+1,st:RS?RS.start:1});return r}}
MPH.cp=(L,m)=>{if(MP.kind!=='client'||!pl||!(m.d>1&&m.d<=50))return;save.cp=save.cp||{};const have=save.cp[pl.cls]||1;
  if(m.st>have||m.d<=have)return;save.cp[pl.cls]=m.d|0;saveGame();toast('Checkpoint reached',`Your own next run can start on floor ${m.d}.`)};

/* ---------- the bestiary, lore and shards reach every player's save ---------- */
{const _bs=bSeen;bSeen=function(k){_bs(k);if(MP.kind==='host')netBroadcast({t:'bs',k})}}
MPH.bs=(L,m)=>{if(MP.kind==='client'&&m.k)bSeen(m.k)};
{const _ke2=killEnemy;killEnemy=function(e){const was=e.dead;const r=_ke2.apply(this,arguments);
  if(!was&&e.dead&&MP.kind==='host'&&typeof bkey==='function')netBroadcast({t:'bk',k:bkey(e)});return r}}
MPH.bk=(L,m)=>{if(MP.kind!=='client'||!m.k||!BIDX.hasOwnProperty(m.k))return;save.kc=save.kc||{};save.kc[m.k]=(save.kc[m.k]||0)+1;bSeen(m.k)};
// a lore page found by anyone is written into everyone's bestiary
{const _sl=showLore;showLore=function(l){if(MP.kind==='host'&&l)netBroadcast({t:'lore',id:l.id});return _sl.apply(this,arguments)}}
MPH.lore=(L,m)=>{if(MP.kind!=='client')return;const l=LORE.find(x=>x.id===m.id);if(!l)return;save.lore=save.lore||{};const nw=!save.lore[l.id];save.lore[l.id]=1;saveGame();if(nw)showLore(l);if(typeof bAch==='function')bAch()};
// a shard picked up by anyone counts for every hero (each player banks their own at the end of the run)
{const _g=grab;grab=function(it){const sh=it.k==='shard',me=pl;const r=_g.apply(this,arguments);
  if(sh&&coopOn())for(const q of PLAYERS)if(q!==me&&!q.gone)q.shards=(q.shards||0)+1;return r}}

/* ---------- run type: campaign, Boss Rush, today's Daily floors ---------- */
const MPRUNS=[['camp','Campaign'],['rush','Boss Rush'],['daily','Daily floors']];
function hashStr(s){let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
function mpRunType(S,fromHost){
  RUSH=false;if(S.run==='rush'){RUSH=true;rushT=0;save.crypt=1}
  if(S.run==='daily'&&typeof todayKey==='function')RUNSEED=hashStr('daily'+todayKey())% 1e9}
{const _ms=mpStart;mpStart=function(){if(!LOBBY||!LOBBY.host||LOBBY.inRun)return;const S=LOBBY.set;
  if(S.pro&&!ONL.proOk){proStart();return}ONL.proOk=false;
  // the seed is chosen inside mpStart, so a daily seed is applied just after it and before the 'go' leaves
  const _nb=netBroadcast;netBroadcast=function(m){if(m&&m.t==='go'){mpRunType(S,true);m.seed=RUNSEED}return _nb.apply(this,arguments)};
  try{return _ms()}finally{netBroadcast=_nb}}}
{const _go=MPH.go;MPH.go=(L,m)=>{introOn=null;if(m.set)mpRunType(m.set,false);return _go(L,m)}}
// the floors stay seeded by RUNSEED even if the daily wrapper also seeds them
// lobby option
{const _dl=drawLobby;drawLobby=function(){_dl();if(!LOBBY||LOBBY.kind!=='coop')return;const S=LOBBY.set,H=LOBBY.host,st=$('lobby').querySelector('.lset');if(!st)return;
  S.run=S.run||'camp';const runs=MPRUNS.filter(([k])=>k!=='rush'||!H||(typeof rushOpen==='function'&&rushOpen())||S.run==='rush');
  const mk=(label,val,ch,first)=>{const r=cEl('div','lopt');r.append(cEl('span','',label));const v=cEl('span','lov');
    if(H&&ch){const a=cEl('button','lnk','◀');a.dataset.k=label+'<';a.onclick=()=>{ch(-1);lobbySync()};const b=cEl('button','lnk','▶');b.dataset.k=label+'>';b.onclick=()=>{ch(1);lobbySync()};v.append(a,cEl('b','',val),b)}else v.append(cEl('b','',val));r.append(v);
    if(first)st.querySelector('h3').after(r);else st.append(r)};
  const i=Math.max(0,runs.findIndex(([k])=>k===S.run));
  mk('Run',(MPRUNS.find(([k])=>k===S.run)||MPRUNS[0])[1]+(S.run==='rush'?' (unlocked by the host)':S.run==='daily'?' (today\'s floors, not your solo attempt)':''),runs.length>1?d=>{S.run=runs[clamp(i+d,0,runs.length-1)][0]}:null,true);
  mk('Prologue',S.pro?'Play it (skip by vote)':'Skip',d=>{S.pro=!S.pro})}}

/* ---------- prologue with skip-by-vote ---------- */
function proStart(){ONL.votes=new Set();netBroadcast({t:'pro'});closeLobbyEl();titleOn=false;$('title').hidden=true;playIntro(null);introOn.mp=1}
MPH.pro=(L,m)=>{if(MP.kind==='host'||NET.role!=='client')return;closeLobbyEl();titleOn=false;$('title').hidden=true;playIntro(null);introOn.mp=1};
function proVote(pid){if(NET.role!=='host'||!ONL.votes)return;ONL.votes.add(pid);const n=LOBBY.players.length,need=Math.floor(n/2)+1;
  netBroadcast({t:'pvote',v:ONL.votes.size,n:need});proShow(ONL.votes.size,need);
  if(ONL.votes.size>=need){ONL.votes=null;ONL.proOk=true;introOn=null;mpStart()}}
MPH.pv=(L,m)=>{if(NET.role!=='host')return;const p=LOBBY&&LOBBY.players.find(q=>q.lid===L.id);if(p)proVote(p.pid)};
MPH.pvote=(L,m)=>{proShow(m.v,m.n)};
function proShow(v,n){if(introOn)introOn.votes=[v,n]}
// in an online prologue, skipping (or reaching the end) is a vote, not an exit
{const _id=introDone;introDone=function(){if(!introOn||!introOn.mp)return _id();const it=introOn;it.i=Math.min(it.i,STORY.length-1);it.t=999;
  if(it.voted)return;it.voted=1;save.introSeen=1;saveGame();sfx('pick');
  if(NET.role==='host')proVote(0);else netSend(netHostLink(),{t:'pv'})}}
{const _ri=renderIntro;renderIntro=function(){_ri();if(!introOn||!introOn.mp)return;const it=introOn,S=K;X.setTransform(1,0,0,1,0,0);X.textAlign='right';X.font=`600 ${6.5*S}px Rubik,sans-serif`;X.fillStyle='rgba(235,227,212,.85)';
  const v=it.votes||[0,Math.floor(((LOBBY&&LOBBY.players.length)||2)/2)+1];X.fillText((it.voted?'Waiting for the others, ':kpress('P')+' to vote to skip, ')+'skip votes '+v[0]+'/'+v[1],(VW-8)*S,(VH-8)*S)}}
