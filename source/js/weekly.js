/* Deepdelve: the weekly challenge. One seeded keep per week (ISO week, UTC, Monday to Sunday) with a twist
   taken from the Abyss rules (weekRule feeds ruleNow in abyss.js). Sellsword difficulty, as many tries as you like,
   your best score counts. It runs as a daily-style run (daily=true, so nothing is kept and the floors are
   seeded) with weekly=true. Scores go to public.weekly_scores (tools/weekly-scores.sql) and save.week. */
let weekly=false,weekGo=false,WK={key:'',rule:''},WKB={st:'',key:'',rows:[],rank:null,total:0};
function weekKey(d=new Date()){const t=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()));const day=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-day);
  const y=t.getUTCFullYear(),w=Math.ceil(((t-Date.UTC(y,0,1))/864e5+1)/7);return y+'-W'+String(w).padStart(2,'0')}
const WTWISTS=['vampire','glass','haste','wind','lowgrav','gold','bloodmoon','fog','star','ember','hail','slip','rock','quake','elite','noflask'];
RULEDESC.elite='Every foe is an elite.';RULEDESC.noflask='No flasks. Every wound stays until the run ends.';
const WNAME={vampire:'Blood price',glass:'Glass bones',haste:'Quick foes',wind:'Gales',lowgrav:'Feather fall',gold:'Gold rush',bloodmoon:'Blood moon',
  fog:'Fog',star:'Lightning',ember:'Ember rain',hail:'Hailstorm',slip:'Black ice',rock:'Falling rocks',quake:'Earthquakes',elite:'All elite',noflask:'No flasks'};
const weekTwist=k=>WTWISTS[strSeed('deepdelve-week|'+k)%WTWISTS.length];
function weekRule(){return weekly&&WK.rule&&mode!=='camp'?WK.rule:null}
function weekSave(){const k=weekKey();if(!save.week||typeof save.week!=='object')save.week={};const W=save.week;if(W.key!==k){W.key=k;W.best=null;W.tries=0}return W}
function weekLeft(){const now=new Date(),day=now.getUTCDay()||7,end=Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate()+8-day);const h=Math.max(1,Math.ceil((end-now)/36e5));
  return h>48?Math.ceil(h/24)+' days left':h+' hours left'}
function startWeekly(){const W=weekSave();W.tries=(W.tries||0)+1;saveGame();WK={key:W.key,rule:weekTwist(W.key)};
  weekGo=true;weekly=true;try{startRun(selCls,1,true)}finally{weekGo=false}
  sfx('horn');toast('Weekly challenge: '+WNAME[WK.rule],RULEDESC[WK.rule]||'')}
{const _sr=startRun;startRun=function(){if(!weekGo)weekly=false;return _sr.apply(this,arguments)}}
/* the week's own seed instead of the day's */
{const _s=seeded;seeded=function(tag,fn){if(!weekly)return _s(tag,fn);const real=Math.random;Math.random=mulberry(strSeed('deepdelve-week|'+WK.key+'|'+tag));
  try{return fn()}finally{Math.random=real}}}
/* the score: kept as this week's best here, sent to the world board */
{const _rd=recordDaily;recordDaily=function(won,quiet){if(!weekly)return _rd.apply(this,arguments);
  const sc=dailyScore(won),W=weekSave();if(W.key===WK.key&&(!W.best||sc>W.best.score))W.best={score:sc,floor:depth,cls:pl.cls,won:!!won,kills:pl.kills};
  if(!W.due||W.due.week!==WK.key||sc>=W.due.score)W.due={week:WK.key,score:sc,floor:depth,cls:pl.cls,won:!!won,kills:pl.kills};saveGame();if(!quiet)weekSend();return sc}}// a better score still waiting to be sent is never replaced by a lower one
{const _er=endRun;endRun=function(won){const wk=weekly,r=_er.apply(this,arguments);if(wk){const p=$('ovp');if(p)p.textContent=p.textContent.replace('Daily score','Weekly score')}return r}}
{const _h=hud;hud=function(){const r=_h.apply(this,arguments);if(weekly){const f=$('floorT');if(f&&f.textContent.startsWith('Daily run'))f.textContent=f.textContent.replace('Daily run','Weekly')}return r}}
let weekBusy=false;
async function weekSend(){const W=save.week,d=W&&W.due;if(!d||weekBusy||typeof glShare!=='function'||!glShare()||!LB.id||!LB.sec)return;weekBusy=true;
  try{const a=await glCall('submit_weekly',{p_id:LB.id,p_secret:LB.sec,p_name:mpName(),p_week:d.week,p_score:d.score,p_hero:d.cls,p_floor:Math.min(50,d.floor),p_won:d.won,p_kills:d.kills});
    if(a==='ok'||a==='invalid'||a==='denied'){if(W.due===d){delete W.due;saveGame()}WKB.key='';weekLoad()}}catch(e){}finally{weekBusy=false}}
async function weekLoad(){const k=weekKey();if(typeof glOn!=='function'||!glOn()){WKB.st='off';return}if(WKB.key===k&&WKB.st==='ok')return;WKB.key=k;WKB.st='load';
  try{const a=await glCall('top_weekly',{p_week:k,p_id:LB.id||null});if(a&&Array.isArray(a.top)){WKB.rows=a.top;WKB.rank=a.rank;WKB.total=a.total;WKB.st='ok'}else WKB.st='err'}catch(e){WKB.st='err'}
  const box=document.querySelector('.wkboard');if(box)fillWeekBoard(box)}
function fillWeekBoard(box){
  if(WKB.st==='off'){box.replaceChildren(cEl('p','wkmsg','The world board is off in test windows.'));return}
  if(WKB.st==='load'||!WKB.st){box.replaceChildren(cEl('p','wkmsg','Loading the world board...'));return}
  if(WKB.st==='err'){box.replaceChildren(cEl('p','wkmsg','Can\'t reach the world board. Check your internet and try again later.'));return}
  if(!WKB.rows.length){box.replaceChildren(cEl('p','wkmsg','Nobody has a score this week yet. Be the first.'));return}
  const ol=cEl('ol','wklist');WKB.rows.slice(0,10).forEach(r=>{const li=cEl('li',r.id===LB.id?'me':'');li.append(cEl('span','wkn',r.n),cEl('span','',(CLS[r.c]?.name||r.c)+', '+(r.w?'won':'floor '+r.f)),cEl('b','',nf(r.s)));ol.append(li)});
  const foot=cEl('p','wkmsg',WKB.total+(WKB.total===1?' player':' players')+' this week'+(WKB.rank?'. You are number '+WKB.rank+'.':'.'));box.replaceChildren(ol,foot)}
function weekPanel(){const W=weekSave(),rule=weekTwist(W.key),box=cEl('div','wk');
  const head=cEl('div','dly-h'),tx=cEl('div');tx.append(cEl('b','',WNAME[rule]),cEl('small','',(RULEDESC[rule]||'')+' The same five floors for everyone this week, Sellsword difficulty. Try as often as you like; your best counts. '+weekLeft()+'.'));
  const b=mkBtn('Start weekly run','go alt',startWeekly);head.append(tx,b);box.append(head);
  if(W.best)box.append(cEl('p','wkmine','Your best this week: '+nf(W.best.score)+' ('+(W.best.won?'won':'floor '+W.best.floor)+'), in '+W.tries+(W.tries===1?' try.':' tries.')));
  const wb=cEl('div','wkboard');box.append(wb);fillWeekBoard(wb);weekLoad();return box}
{const _bh=buildHub;buildHub=function(){const r=_bh.apply(this,arguments);try{const pg=$('ov').querySelector('.cpage[data-p=trials]');
  if(pg&&!pg.querySelector('.wk')){const d=cEl('div','pblock');d.append(cEl('h4','','Weekly challenge'),weekPanel());const first=pg.querySelector('.pblock');pg.insertBefore(d,first?first.nextSibling:null)}
  if(save.week&&save.week.due)weekSend()}catch(e){}return r}}
/* the two twists of the weekly's own: every foe an elite, and no flasks */
{const _gl=genLevel;genLevel=function(){const r=_gl.apply(this,arguments);if(weekRule()==='elite')seeded('welite'+depth,()=>{for(const e of enemies)if(!ET[e.k].isBoss&&!e.mini&&!e.el&&!e.sleep){let m=pick(ELK);if(m==='splitting'&&ET[e.k].h>40)m='armored';makeElite(e,[m])}});return r}}
{const _t=tick;tick=function(){const r=_t.apply(this,arguments);if(pl&&weekRule()==='noflask'&&(pl.pot||pl.potMax)){pl.pot=0;pl.potMax=0;hudKey=''}return r}}
