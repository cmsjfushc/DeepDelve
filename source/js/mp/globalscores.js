/* Deepdelve: worldwide leaderboard. Talks to a Supabase project set up with tools/global-scores.sql.
   The key here is the PUBLIC one (anon / publishable): it can only call the three functions in that script.
   With url or key empty the game has no worldwide board and behaves exactly as before. */
const GLB={url:'https://rvpzlcvoclxebkdpsnhj.supabase.co',key:'sb_publishable_rT6eoYwSQJbEqY05fi3N3Q_Jw_J-xlq'};
const GLS={rows:[],rank:0,total:0,at:0,st:''};// st: '' | 'load' | 'ok' | 'err'
const glOn=()=>!!(GLB.url&&GLB.key)&&!window.TEST_NS;// test windows (?ns=) never touch the real board
const glShare=()=>glOn()&&!LB.noShare;
if(typeof LB.sec!=='string'||LB.sec.length<16){LB.sec=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');lbSave()}// proves a score is mine; never sent to other players
async function glCall(fn,body){const ac=new AbortController(),t=setTimeout(()=>ac.abort(),10000);
  try{const r=await fetch(GLB.url.replace(/\/+$/,'')+'/rest/v1/rpc/'+fn,{method:'POST',headers:{apikey:GLB.key,'Content-Type':'application/json'},body:JSON.stringify(body),signal:ac.signal});
    if(!r.ok)throw new Error('HTTP '+r.status);return await r.json()}finally{clearTimeout(t)}}
/* send my best run. LB.due stays set until it arrives, so a score earned offline goes up next time */
let glBusy=false,glAgain=0,glTries=0;
async function glSend(){if(glBusy)return;const me=LB.all[LB.id];if(!me||!glShare()||!LB.due)return;glBusy=true;const due=LB.due;let ok=false,refused=false;
  try{const b={p_id:LB.id,p_secret:LB.sec,p_name:mpName(),p_score:me.s,p_hero:me.c,p_floor:me.f,p_won:!!me.w,p_kills:me.k,p_diff:me.d,p_heat:me.h||0,p_heroes:me.m||1,p_runs:me.r||1,p_mrank:typeof mastRank==='function'?mastRank(me.c):1,p_beat:lbBeat()};let a=await glCall('submit_score',b);
    ok=a!=='busy';
    /* a database set up before v2.5 doesn't know the Caveman, and one from before the Deeps only knows five floors: the score still counts */
    if(a==='invalid')for(const x of[me.c==='cave'&&{p_hero:'knight'},me.f>5&&{p_floor:5},me.c==='cave'&&me.f>5&&{p_hero:'knight',p_floor:5}].filter(Boolean)){const r=await glCall('submit_score',{...b,...x});ok=r!=='busy';a=r;if(r!=='invalid')break}
    /* a refused score is kept and sent again on the next visit, not thrown away */
    refused=a==='invalid';if(ok&&!refused&&LB.due===due){LB.due=0;lbSave()}}catch(e){}finally{glBusy=false}
  /* no answer: try again after 1, 2, 4, 8 and 16 minutes, then leave it for the next run, the next visit or the next look at the board */
  clearTimeout(glAgain);if(!ok&&glTries<5)glAgain=setTimeout(glSend,60000*2**glTries++);if(ok)glTries=0;
  if(ok){if(LB.due&&!refused)glSend();else if(lbOpen())glLoad()}}
function glDue(){LB.due=(LB.due||0)+1;lbSave();glSend()}
async function glLoad(){if(!glOn())return;GLS.st=GLS.rows.length?'ok':'load';
  try{const a=await glCall('top_scores',{p_id:LB.id});GLS.rows=(Array.isArray(a.top)?a.top:[]).map(lbClean).filter(Boolean);GLS.total=lbInt(a.total,1e9);GLS.rank=lbInt(a.rank,1e9);GLS.st='ok';GLS.at=Date.now()}
  catch(e){GLS.st='err';GLS.rows=[]}// never show an old list as if it were current
  lbRefresh()}
async function glSetShare(on){LB.noShare=!on;lbSave();if(on){glDue();return}
  LB.due=0;lbSave();try{await glCall('remove_score',{p_id:LB.id,p_secret:LB.sec})}catch(e){LB.noShare=false;lbSave();toast('Couldn\'t reach the leaderboard','Your score is still on it. Try again later.')}
  glLoad()}
{const _a=lbAdd;lbAdd=function(e){const r=_a(e);glDue();return r}}
{const _o=openBoard;openBoard=function(again){if(!again&&glOn()){lbTab='world';if(LB.due)glSend();if(Date.now()-GLS.at>5000||GLS.st==='err')glLoad()}return _o(again)}}
/* v4.8: until now the board refused long 50-floor runs (the score cap was too tight) and the game dropped them from its queue as if sent; once, send everyone's best again */
/* v6.3: the same again, now that big winning runs fit under the cap and wins are marked */
if(glOn()&&LB.all[LB.id]&&LB.rs!==3){LB.rs=3;LB.due=(LB.due||0)+1;lbSave()}
addEventListener('online',()=>{if(LB.due){glTries=0;glSend()}});
if(glOn()){if(LB.due==null&&LB.all[LB.id])LB.due=1;glSend()}