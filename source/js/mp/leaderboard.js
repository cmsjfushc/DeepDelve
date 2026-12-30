/* Deepdelve: leaderboard. Every finished run (solo, co-op or Daily) gets a score, and each player's best is ranked.
   There is no server: players swap score lists whenever they are in an online room together, and pass on what they
   know, so a score also reaches friends of friends. Kept under its own key, shared by all save slots, never in a save.
   A record: {id, n:name, s:score, c:hero, f:floor, w:won, k:kills, d:difficulty, h:heat, m:heroes, at:time, r:runs, u:updated} */
const LBKEY='deepdelve-scores',LBMAX=60,LBDIFF=[.75,1,1.4,1.8];
const LB=(()=>{let o=null;try{o=JSON.parse(localStorage.getItem(LBKEY))}catch(e){}
  o=o&&typeof o==='object'?o:{};if(typeof o.id!=='string'||!o.id)o.id='u'+Math.random().toString(36).slice(2,12);
  if(!o.all||typeof o.all!=='object'||Array.isArray(o.all))o.all={};if(!Array.isArray(o.mine))o.mine=[];return o})();
const lbSave=()=>{try{localStorage.setItem(LBKEY,JSON.stringify(LB))}catch(e){}};
const lbInt=(v,hi)=>Number.isFinite(v)?clamp(Math.floor(v),0,hi):0;
const lbNum=n=>n.toLocaleString('en-US');
/* scores from other players are untrusted: rebuild each one from scratch, or drop it */
function lbClean(x){if(!x||typeof x!=='object'||typeof x.id!=='string'||!/^u[a-z0-9]{1,14}$/.test(x.id)||!Object.hasOwn(CLS,x.c))return null;
  const s=lbInt(x.s,500000000);if(!s)return null;
  return{id:x.id,n:String(x.n||'').replace(/[<>]/g,'').trim().slice(0,16)||'Wanderer',s,c:x.c,f:clamp(lbInt(x.f,50),1,50),mr:clamp(lbInt(x.mr,10),1,10),w:!!x.w,k:lbInt(x.k,9999),d:lbInt(x.d,DIFFS.length-1),h:lbInt(x.h,7),m:clamp(lbInt(x.m,4),1,4),at:Math.min(lbInt(x.at,1e14),Date.now()),r:lbInt(x.r,99999),u:Math.min(lbInt(x.u,1e14),Date.now()),b:lbInt(x.b,4)}}
function lbMerge(list){if(!Array.isArray(list))return false;let ch=false;
  for(const q of list.slice(0,LBMAX+1)){const x=lbClean(q);if(!x||x.id===LB.id)continue;const o=Object.hasOwn(LB.all,x.id)?LB.all[x.id]:null;
    if(!o){LB.all[x.id]=x;ch=true;continue}
    const b=x.s>o.s?x:o,nw=x.u>o.u?x:o,r=Math.max(x.r,o.r);if(b===o&&nw===o&&r===o.r)continue;
    LB.all[x.id]={...b,n:nw.n,u:nw.u,r};ch=true}
  if(ch){const rk=lbRanked(),keep=rk.slice(0,200),me=LB.all[LB.id];if(me&&!keep.includes(me))keep.push(me);LB.all=Object.fromEntries(keep.map(x=>[x.id,x]));lbSave();lbRefresh()}return ch}
const lbRanked=()=>Object.values(LB.all).sort((a,b)=>b.s-a.s||a.at-b.at);
const lbRank=()=>lbRanked().findIndex(x=>x.id===LB.id)+1;
/* the hardest difficulty (1-4) this player has beaten floor 50 on, 0 if never. Kept apart from the best score: a win can be worth fewer points */
function lbBeat(){let b=LB.beat|0;for(const x of[...LB.mine,LB.all[LB.id]])if(x&&x.w&&x.f>=50)b=Math.max(b,(x.d|0)+1);return LB.beat=Math.min(b,4)}
function lbAdd(e){// one of my own runs
  LB.mine.push(e);LB.mine.sort((a,b)=>b.s-a.s);LB.mine.length=Math.min(LB.mine.length,20);
  const o=LB.all[LB.id],r=(o?o.r:0)+1,nb=!o||e.s>o.s;LB.all[LB.id]={...(nb?e:o),id:LB.id,n:mpName(),r,u:Date.now()};LB.all[LB.id].b=lbBeat();lbSave();return nb}
/* ---------- scoring: floors, foes, gold and winning, times difficulty and Heat. A Sellsword run from floor 1
   scores exactly what the Daily Run always did. Starting at a checkpoint only counts the floors you played. ---------- */
let lbRun={at:0,heat:0,m:1},lbLast=null;
function lbScore(won,t){const st=RS?RS.start:1,di=Math.max(0,DIFFS.findIndex(d=>DIF.n.startsWith(d.n)));
  const raw=(depth-st+1)*1000+pl.kills*15+pl.gold+(pl.banked||0)/* taken to camp by Save and leave: still counts */+(won?5000*(st===1?1:.5)+(st===1?Math.max(0,3000-Math.floor(t/60)*5):0):0);
  return{s:Math.max(1,Math.round(raw*(LBDIFF[di]||1)*(1+.1*lbRun.heat))),d:di}}
{const _sr=startRun;startRun=function(){const r=_sr.apply(this,arguments);const cl=MP.kind==='client';
  lbRun={at:performance.now(),heat:cl?(LOBBY&&LOBBY.set&&LOBBY.set.heat|0):RUNHEAT.length,m:Math.max(1,MP.kind&&MP.roster?MP.roster.length:1)};lbLast=null;return r}}
{const _er=endRun;endRun=function(won){const live=mode==='play'||mode==='trans',skip=RUSH||training||duelOn()||MP.kind==='local',r=_er.apply(this,arguments);
  if(!live||skip||(mode!=='win'&&mode!=='dead')||!pl)return r;
  const o=pl;pl=PLAYERS.find(p=>!p.gone&&(!p.inp||p.inp.src!=='net'))||pl;
  try{const t=MP.kind==='client'?(performance.now()-lbRun.at)*.06:RS?RS.t:0,q=lbScore(won,t),e={s:q.s,c:pl.cls,f:depth,w:!!won,k:pl.kills,d:q.d,h:lbRun.heat,m:lbRun.m,at:Date.now()};
    const nb=lbAdd(e);lbLast={s:e.s,nb,rank:lbRank(),of:Object.keys(LB.all).length};lbShare()}finally{pl=o}
  return r}}
{const _rs=showRunStats;showRunStats=function(){_rs.apply(this,arguments);if(!lbLast)return;const box=$('runstats'),n=box.querySelector('.rs-nums');if(!n)return;
  const l=cEl('p','lb-res');l.append(lbLast.nb?'New best score: ':'Score: ',cEl('b','',lbNum(lbLast.s)),lbLast.nb?'.':'. Your best is '+lbNum(LB.all[LB.id].s)+'.',lbLast.of>1?' Rank '+lbLast.rank+' of '+lbLast.of+'.':'');n.before(l)}}
/* Daily Runs finished before the leaderboard existed still count, once */
if(!LB.seeded){LB.seeded=1;for(const d of save.daily.scores)if(d&&d.score>0&&CLS[d.cls])lbAdd({s:lbInt(d.score,500000000),c:d.cls,f:clamp(lbInt(d.floor,5),1,5),w:!!d.won,k:lbInt(d.kills,9999),d:1,h:0,m:1,at:Date.parse(d.date)||Date.now()});lbSave()}

/* ---------- swapping scores with the other players in a room ---------- */
const lbPack=()=>{const my=LB.all[LB.id];if(my&&my.n!==mpName()){my.n=mpName();my.u=Date.now();lbSave()}const a=lbRanked().slice(0,LBMAX),me=LB.all[LB.id];if(me&&!a.includes(me))a.push(me);return a};
function lbShare(){if(NET.role==='host')netBroadcast({t:'lb',r:lbPack()});else if(NET.role==='client'){const L=netHostLink();if(L)netSend(L,{t:'lb',r:lbPack()})}}
{const _w=MPH.wel;MPH.wel=(L,m)=>{const r=_w(L,m);lbShare();return r}}
MPH.lb=(L,m)=>{if(NET.role==='host'){if(L.pid==null||(L.lbN=(L.lbN||0)+1)>200)return;lbMerge(m.r);netBroadcast({t:'lb',r:lbPack()})}else lbMerge(m.r)};

/* ---------- the leaderboard screen ---------- */
let lbTab='all';
const lbOpen=()=>achOpen&&!!$('achs').querySelector('.lbbox');
function lbRefresh(){if(lbOpen()&&document.activeElement?.tagName!=='INPUT')openBoard(true)}
const lbWhat=x=>(x.w?(x.f>16?'Won on floor '+x.f:'Won'):'Floor '+x.f)+', '+DIFFS[x.d].n+(x.h?', Heat '+x.h:'')+(x.m>1?', '+x.m+' heroes':'')+(x.b&&!(x.w&&x.f>=50&&x.d===x.b-1)?', has beaten the game on '+DIFFS[x.b-1].n:'');
function openBoard(again){achOpen=true;const had=again&&document.activeElement?.dataset?.k;
  const box=cEl('div','abox lbbox'),h=cEl('div','thead'),cl=live(mkBtn('','go',closeAch),()=>'Close'+kx(backKey()));cl.dataset.k='close';h.append(cEl('h2','','Leaderboard'),cl);
  const gl=glOn();if(!gl&&lbTab==='world')lbTab='all';const wd=lbTab==='world',all=lbRanked(),top=wd?GLS.rows[0]:all[0],hero=cEl('div','lbtop');
  if(top){hero.append(cEl('span','',wd?'Highest score in the world':gl?'Highest score among friends':'Highest score'),cEl('strong','',lbNum(top.s)),cEl('b','',top.n+(top.id===LB.id?' (you)':'')),cEl('small','',CLS[top.c].name+', '+lbWhat(top)+(wd&&top.mr>1&&typeof MRANK!=='undefined'?', '+MRANK[top.mr-1][1]:'')))}
  else if(wd&&GLS.st==='err'){hero.append(cEl('b','','Can\'t reach the leaderboard'),cEl('small','','Check your internet connection. It doesn\'t work on claude.ai.'+(LB.due?' Your best score is safe and will be sent later.':'')));const ag=mkBtn('Try again','chip',()=>{GLS.st='load';openBoard(true);glLoad();if(LB.due)glSend()});ag.dataset.k='again';hero.append(ag)}
  else if(wd&&GLS.st!=='ok')hero.append(cEl('b','','Loading scores…'));
  else hero.append(cEl('b','','No scores yet'),cEl('small','','Finish a run to set the first one.'));
  const bar=cEl('div','lbbar'),tabs=cEl('div','mptabs');for(const[k,n]of[...(gl?[['world','World']]:[]),['all',gl?'Friends':'Players'],['mine','Your runs']]){const b=mkBtn(n,'chip'+(lbTab===k?' sel':''),()=>{lbTab=k;openBoard(true)});b.dataset.k='t'+k;b.setAttribute('aria-pressed',lbTab===k);tabs.append(b)}
  const nm=cEl('label','lbname','Your name ');const inp=document.createElement('input');inp.type='text';inp.maxLength=16;inp.value=mpName();noTypeThrough(inp);
  inp.onchange=()=>{inp.value=setMpName(inp.value);const me=LB.all[LB.id];if(me){me.n=inp.value;me.u=Date.now();lbSave();lbShare();glDue()}setTimeout(()=>lbOpen()&&openBoard(true),0)};
  inp.addEventListener('keydown',e=>{if(e.key==='Enter')inp.blur()});nm.append(inp);bar.append(tabs,nm);
  const ls=cEl('ol','lblist'),rows=wd?GLS.rows:lbTab==='all'?all.slice(0,50):LB.mine,ppl=lbTab!=='mine';
  rows.forEach((x,i)=>{const me=ppl&&x.id===LB.id,r=cEl('li',me?'me':'');const nb=cEl('b','',ppl?x.n+(me?' (you)':''):CLS[x.c].name);if(ppl&&wd&&x.mr>1&&typeof MRANK!=='undefined')nb.append(cEl('small','lbtitle',' '+MRANK[x.mr-1][1]));r.append(cEl('i','',String(i+1)),nb,
    cEl('span','',(ppl?CLS[x.c].name+', ':'')+lbWhat(x)),cEl('em','',ppl?(x.r+(x.r===1?' run':' runs')):new Date(x.at).toLocaleDateString()),cEl('strong','',lbNum(x.s)));ls.append(r)});
  box.append(h,hero,bar);if(wd&&GLS.st==='ok'&&GLS.rank)box.append(cEl('p','lb-res','You are number '+lbNum(GLS.rank)+' of '+lbNum(GLS.total)+(GLS.total===1?' player':' players')));if(rows.length)box.append(ls);
  if(wd){const l=cEl('label','lbshare'),c=document.createElement('input');c.type='checkbox';c.checked=!LB.noShare;c.onchange=()=>{glSetShare(c.checked);openBoard(true)};l.append(c,' Show my name and best score on the world leaderboard');box.append(l)}
  box.append(cEl('p','thint','You score for floors, foes, gold and winning. Harder difficulties and Heat score more.'+(wd?' Anyone can see the world board, so don\'t use your real name.':' Friends\' scores appear after you join an online room together.')));
  $('achs').replaceChildren(box);$('achs').hidden=false;(had&&box.querySelector(`[data-k="${had}"]`)||cl).focus()}
/* buttons: title screen and camp (Records) */
{const _bt=buildTitle;buildTitle=function(){_bt();if(titleSub)return;const box=$('title').querySelector('.tmenu'),a=box&&[...box.children].find(x=>x.textContent==='Multiplayer');if(a&&!box.querySelector('.lbbtn')){a.after(mkBtn('Leaderboard','tbtn lbbtn',()=>openBoard()));
    // the smaller entries share one row, so the menu never reaches the logo
    const row=cEl('div','tsub');for(const b of [...box.children])if(/^(Settings|Achievements|Prologue|Credits)$/.test(b.textContent))row.append(b);box.append(row)}}}
{const _bh=buildHub;buildHub=function(){const r=_bh.apply(this,arguments),l=document.querySelector('#hub .rlist');
  if(l&&!l.querySelector('.lbrow')){const b=mkBtn('','rrow lbrow',()=>openBoard()),me=LB.all[LB.id];b.dataset.k='board';b.append(cEl('b','','Leaderboard'),cEl('span','','Best scores, yours and your friends\''),cEl('em','',me?'#'+lbRank():''));l.prepend(b)}return r}}
if(titleOn)buildTitle();else if(atCamp())buildHub();