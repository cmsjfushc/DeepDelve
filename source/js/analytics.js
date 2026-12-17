/* Deepdelve: visit counts for /player (tools/visits.sql). About once a minute while the page is open and visible, the
   game tells the server: a random device id (made here, not the leaderboard id), which site, the version, whether a
   run is going on and how many runs were finished today. Nothing else. Not in test windows (?ns=). */
const VIS={id:null,timer:null};
function visId(){if(VIS.id)return VIS.id;let id=null;try{id=localStorage.getItem('deepdelve-dev')}catch(e){}
  if(!id||!/^[a-z0-9]{8,20}$/.test(id)){id='';const A='abcdefghijklmnopqrstuvwxyz0123456789';for(let i=0;i<14;i++)id+=A[Math.floor(Math.random()*36)];try{localStorage.setItem('deepdelve-dev',id)}catch(e){}}
  return VIS.id=id}
function visRuns(add){const d=new Date().toISOString().slice(0,10);let o={d,n:0};try{const s=JSON.parse(localStorage.getItem('deepdelve-runsday')||'null');if(s&&s.d===d)o=s}catch(e){}
  if(add){o.n++;try{localStorage.setItem('deepdelve-runsday',JSON.stringify(o))}catch(e){}}return o.n}
function visPing(){if(typeof glOn!=='function'||!glOn()||document.hidden)return;
  const site=typeof sgSite==='function'?sgSite():'other';
  glCall('ping',{p_id:visId(),p_site:site,p_version:typeof DD_VERSION!=='undefined'?DD_VERSION:'',p_play:typeof mode!=='undefined'&&(mode==='play'||mode==='trans'),p_runs:visRuns(false)}).catch(()=>{})}
{const _er=endRun;endRun=function(){const live=mode==='play'||mode==='trans',r=_er.apply(this,arguments);if(live&&!(typeof training!=='undefined'&&training))visRuns(true);return r}}
setTimeout(visPing,4000);VIS.timer=setInterval(visPing,60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)visPing()});
