/* Deepdelve: Daily Run. One seeded keep per calendar day (same layout, foes, traps and boon offers for everyone),
   one attempt per day, fixed Sellsword difficulty. Scores are kept in save.daily. */
let daily=false;
const todayKey=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function strSeed(s){let h=1779033703^s.length;for(let i=0;i<s.length;i++){h=Math.imul(h^s.charCodeAt(i),3432918353);h=h<<13|h>>>19}return h>>>0}
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// run fn with Math.random swapped for the day's seeded generator
function seeded(tag,fn){
  if(!daily)return fn();
  const real=Math.random;Math.random=mulberry(strSeed('deepdelve|'+save.daily.today+'|'+tag));
  try{return fn()}finally{Math.random=real}
}
save.daily=save.daily&&typeof save.daily==='object'?save.daily:{today:'',done:false,scores:[]};
if(!Array.isArray(save.daily.scores))save.daily.scores=[];
{const _gen=genLevel;genLevel=function(){return seeded('floor'+depth,()=>_gen.apply(this,arguments))}}
const dailyDone=()=>save.daily.today===todayKey()&&save.daily.done;
function startDaily(){
  if(dailyDone())return;
  save.daily.today=todayKey();save.daily.done=true;saveGame();// the attempt counts from the moment it starts
  startRun(selCls,1,true);toast('Daily run',save.daily.today+', one attempt');
}
function dailyScore(won){return depth*1000+pl.kills*15+pl.gold+(won?5000+Math.max(0,3000-Math.floor(RS.t/60)*5):0)}
function recordDaily(won){
  const sc=dailyScore(won),e={date:save.daily.today,score:sc,floor:depth,cls:pl.cls,won:!!won,kills:pl.kills,t:RS?RS.t:0};
  const S=save.daily.scores.filter(x=>x.date!==e.date);S.push(e);S.sort((a,b)=>b.score-a.score);save.daily.scores=S.slice(0,30);saveGame();return sc}
/* closing the page in the middle of a daily or weekly run still keeps the score so far */
function dailyKeep(){if(daily&&pl&&pl.state!=='dead'&&(mode==='play'||mode==='trans'))try{recordDaily(false,true)}catch(e){}}
addEventListener('pagehide',dailyKeep);document.addEventListener('visibilitychange',()=>{if(document.hidden)dailyKeep()});
function dailyPanel(){
  const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n};
  const box=el('div','dly'),head=el('div','dly-h');
  const done=dailyDone(),mine=save.daily.scores.find(s=>s.date===todayKey());
  const tx=el('div');tx.append(el('b','',new Date().toLocaleDateString(undefined,{weekday:'long',month:'short',day:'numeric'})),
    el('small','',done?(mine?`Today's score: ${mine.score}. A new keep opens tomorrow.`:'Today\'s attempt is under way.'):'Five floors, the same for everyone today. Sellsword difficulty, one attempt.'));
  const b=el('button','go'+(done?' alt':''),done?'Done for today':`Start daily as ${CLS[selCls].name}`);b.disabled=done;b.onclick=startDaily;
  head.append(tx,b);box.append(head);
  const past=save.daily.scores.slice(0,5);
  if(past.length){const ls=el('div','dly-l');past.forEach((s,i)=>{const r=el('div','dly-r'+(s.date===todayKey()?' today':''));
      r.append(el('span','dly-i',String(i+1)),el('span','',s.date),el('span','',CLS[s.cls]?.name||s.cls),el('span','',s.won?'Victory':'Floor '+s.floor),el('b','',String(s.score)));ls.append(r)});box.append(ls)}
  return box;
}
