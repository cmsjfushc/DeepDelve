/* Deepdelve: cloud saves. Link the website, itch.io and other devices with a short code, and all three save slots
   stay the same everywhere. Goes through the leaderboard's Supabase project (tools/cloud-saves.sql) and uses the
   leaderboard id and secret, so linked devices also share one leaderboard entry. Off until the player links a
   device, and never on in test windows (?ns=). The newest copy of each slot wins, by the time it was saved. */
const CS={busy:false,dirty:new Set(),timer:0,code:'',codeAt:0,view:'',msg:'',lastSync:0};
const csOn=()=>glOn()&&!!LB.cloud;
async function csCall(fn,body,keep){const ac=new AbortController(),t=setTimeout(()=>ac.abort(),10000);
  try{const r=await fetch(GLB.url.replace(/\/+$/,'')+'/rest/v1/rpc/'+fn,{method:'POST',headers:{apikey:GLB.key,'Content-Type':'application/json'},body:JSON.stringify(body),signal:ac.signal,keepalive:!!keep});
    if(!r.ok)throw new Error('HTTP '+r.status);return await r.json()}finally{clearTimeout(t)}}
/* what is stored for a slot right now (the current slot comes from memory, the others from the browser) */
const csStored=n=>{try{return localStorage.getItem(slotKey(n))!==null}catch(e){return false}};
function csLocal(n){if(n===SLOT)return csStored(n)?{save,best}:{save:null,best:0};
  let s=null,b=0;try{s=JSON.parse(localStorage.getItem(slotKey(n)))}catch(e){}try{b=+localStorage.getItem(bestKey(n))||0}catch(e){}
  return{save:s&&typeof s==='object'&&s.cls?s:null,best:b}}
function csWrite(n,data,b){try{if(data&&data.cls){localStorage.setItem(slotKey(n),JSON.stringify(data));localStorage.setItem(bestKey(n),+b||0)}else{localStorage.removeItem(slotKey(n));localStorage.removeItem(bestKey(n))}}catch(e){}}

/* every save carries the time it was made, so the newest copy wins; changes go up a few seconds later */
{const _s=saveGame;saveGame=function(){save.t=Date.now();const r=_s.apply(this,arguments);csDirty(SLOT);return r}}
function csDirty(n){if(!csOn())return;CS.dirty.add(n);clearTimeout(CS.timer);CS.timer=setTimeout(()=>csPush(),4000)}
async function csPush(keep){if(!csOn()||!CS.dirty.size)return;if(CS.busy){clearTimeout(CS.timer);CS.timer=setTimeout(()=>csPush(),2000);return}
  CS.busy=true;const todo=[...CS.dirty];CS.dirty.clear();
  try{for(const n of todo){const l=csLocal(n);if(!l.save)continue;
      const a=await csCall('cloud_put',{p_id:LB.id,p_secret:LB.sec,p_slot:n,p_data:l.save,p_best:l.best||0,p_at:l.save.t||0},keep);
      if(a==='denied'){csLost();return}}}
  catch(e){for(const n of todo)CS.dirty.add(n)}finally{CS.busy=false}}
function csLost(){LB.cloud=0;lbSave();toast('Cloud saves stopped','This device\'s link no longer works. Link it again from Saves.')}

/* compare every slot with the cloud: the newer copy wins in each direction */
async function csSync(){if(!csOn()||CS.busy)return;CS.lastSync=Date.now();let a;
  try{a=await csCall('cloud_get',{p_id:LB.id,p_secret:LB.sec})}catch(e){return}
  if(a==='denied'){csLost();return}if(!Array.isArray(a))return;
  const cloud={};for(const r of a)if(r&&[1,2,3].includes(r.slot))cloud[r.slot]=r;let reload=false;
  for(const n of[1,2,3]){const l=csLocal(n),lt=l.save&&+l.save.t||0,c=cloud[n],ct=c?+c.at||0:0;
    if(c&&ct>lt){const has=c.data&&typeof c.data==='object'&&c.data.cls;
      if(!has&&!csStored(n))continue;// both empty
      if(n===SLOT&&mode==='play')continue;// never swap the save under a run; the next sync takes it
      csWrite(n,has?c.data:null,c.best);if(n===SLOT)reload=true}
    else if(l.save&&lt>ct)CS.dirty.add(n)}
  if(reload){location.reload();return}
  if(CS.dirty.size)csPush();if(typeof openSaves==='function'&&achOpen&&$('achs').querySelector('.cloudbox'))openSaves()}
/* a reset slot is sent up as empty first, so the other devices empty it too */
{const _w=wipeSlot;wipeSlot=function(n){if(!csOn())return _w(n);
  csCall('cloud_put',{p_id:LB.id,p_secret:LB.sec,p_slot:n,p_data:{},p_best:0,p_at:Date.now()},true).catch(()=>{}).finally(()=>_w(n))}}

/* this device starts syncing: stamp old saves that have no time yet, then send everything up */
async function csStart(){LB.cloud=1;lbSave();const now=Date.now();
  for(const n of[1,2,3]){const l=csLocal(n);if(!l.save)continue;if(!l.save.t){l.save.t=now;if(n===SLOT)saveGame();else csWrite(n,l.save,l.best)}CS.dirty.add(n)}
  await csPush()}
async function csMakeCode(){CS.view='busy';openSaves();
  try{await csStart();const c=await csCall('cloud_link_make',{p_id:LB.id,p_secret:LB.sec});
    if(c==='denied'){csLost();CS.view='';}else if(typeof c==='string'&&/^[A-Z0-9]{8}$/.test(c)){CS.code=c;CS.codeAt=Date.now();CS.view='code'}else{CS.view='';CS.msg='The server is busy. Try again in a minute.'}}
  catch(e){CS.view='';CS.msg='Couldn\'t reach the server. Check your internet and try again.'}
  openSaves()}
/* use a code from another device: take its id and secret, bring its saves here, and keep a backup of what was here */
async function csUseCode(raw){const code=String(raw||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
  if(code.length!==8){CS.msg='A link code has 8 letters and numbers.';openSaves();return}
  CS.view='busy';openSaves();let a;
  try{a=await csCall('cloud_link_use',{p_code:code})}catch(e){CS.view='enter';CS.msg='Couldn\'t reach the server. Check your internet and try again.';openSaves();return}
  if(!a||typeof a!=='object'||typeof a.id!=='string'||typeof a.sec!=='string'){CS.view='enter';CS.msg=a==='busy'?'Too many tries right now. Wait a minute and try again.':'That code didn\'t work. Codes last 10 minutes and work once: get a new one on your other device.';openSaves();return}
  let got;try{got=await csCall('cloud_get',{p_id:a.id,p_secret:a.sec})}catch(e){got=null}
  if(!Array.isArray(got)){CS.view='enter';CS.msg='Couldn\'t fetch your saves. Get a new code and try again.';openSaves();return}
  const backup={};for(const n of[1,2,3]){const l=csLocal(n);if(l.save)backup[n]=l}
  try{localStorage.setItem('deepdelve-prelink-backup',JSON.stringify({at:Date.now(),slots:backup}))}catch(e){}
  // one leaderboard entry: carry this device's best run over to the linked id, and take the old entry off the board
  const oldId=LB.id,oldSec=LB.sec,mine=LB.all[oldId];
  if(oldId!==a.id){LB.id=a.id;LB.sec=a.sec;if(mine){const o=LB.all[a.id];if(!o||mine.s>o.s){LB.all[a.id]={...mine,id:a.id,r:Math.max(mine.r||1,o?o.r||1:1)};LB.due=(LB.due||0)+1}delete LB.all[oldId]}
    if(mine&&glShare())csCall('remove_score',{p_id:oldId,p_secret:oldSec},true).catch(()=>{})}
  LB.cloud=1;lbSave();
  // the linked saves replace the ones here; a slot that is empty there keeps what was here and is sent up
  const has={};for(const r of got)if(r&&[1,2,3].includes(r.slot)&&r.data&&r.data.cls){has[r.slot]=1;csWrite(r.slot,{...r.data,t:+r.at||Date.now()},r.best)}
  for(const n of[1,2,3])if(!has[n]&&backup[n]){const s={...backup[n].save,t:Date.now()};csWrite(n,s,backup[n].best);CS.dirty.add(n)}
  if(LB.due)await glSend().catch(()=>{});
  if(CS.dirty.size)await csPush(true)
  try{sessionStorage.setItem('deepdelve-linked','1')}catch(e){}
  location.reload()}
function csStop(){LB.cloud=0;lbSave();CS.view='';CS.code='';openSaves()}

/* the box at the bottom of the Saves screen */
function csBox(){const b=cEl('div','cloudbox');b.append(cEl('h3','','Play on another device'));
  const p=t=>b.append(cEl('p','cmsg',t)),row=cEl('div','sbtns');
  if(!glOn()){p(window.TEST_NS?'Cloud saves are off in test windows.':'Cloud saves aren\'t available in this copy of the game.');return b}
  if(CS.view==='busy'){p('Working…');return b}
  if(CS.view==='code'&&Date.now()-CS.codeAt<6e5){
    p('On your other device or site, open Saves, press Enter a code, and type:');
    const c=cEl('div','ccode',CS.code.slice(0,4)+'-'+CS.code.slice(4));b.append(c);
    p('The code works once, for 10 minutes. Anyone who has it can use your saves, so keep it to yourself.');
    row.append(mkBtn('Done','go alt',()=>{CS.view='';openSaves()}));b.append(row);return b}
  if(CS.view==='enter'){
    p('Type the code from your other device. The saves from that device will replace the ones here (a copy of these is kept). Your leaderboard score is joined to theirs.');
    const inp=document.createElement('input');inp.type='text';inp.maxLength=9;inp.placeholder='ABCD-2345';inp.className='ccin';inp.autocomplete='off';inp.spellcheck=false;inp.setAttribute('aria-label','Link code');noTypeThrough(inp);
    const go=mkBtn('Link','go',()=>csUseCode(inp.value));inp.addEventListener('keydown',e=>{if(e.key==='Enter')go.click()});
    b.append(inp);if(CS.msg)b.append(cEl('p','cerr',CS.msg));row.append(go,mkBtn('Cancel','go alt',()=>{CS.view='';CS.msg='';openSaves()}));b.append(row);setTimeout(()=>inp.focus(),0);return b}
  if(csOn())p('Cloud saves are on: your save slots stay the same on every device you\'ve linked.');
  else p('Link the website, itch.io, or another computer or phone, and your save slots stay the same on all of them. Your leaderboard score is shared too.');
  if(CS.msg)b.append(cEl('p','cerr',CS.msg));
  row.append(mkBtn(csOn()?'Get a code for another device':'Get a link code','go',()=>{CS.msg='';csMakeCode()}),mkBtn('Enter a code','go alt',()=>{CS.msg='';CS.view='enter';openSaves()}));
  if(csOn())row.append(mkBtn('Turn off','go alt',csStop));
  b.append(row);return b}
{const _o=openSaves;openSaves=function(){_o();const box=$('achs').querySelector('.abox');if(box)box.append(csBox())}}

/* sync when the game opens, when the player comes back to this tab, and send changes when they leave it */
if(csOn())csSync();
document.addEventListener('visibilitychange',()=>{if(!csOn())return;if(document.hidden){clearTimeout(CS.timer);csPush(true)}else if(Date.now()-CS.lastSync>30000&&mode!=='play')csSync()});
try{if(sessionStorage.getItem('deepdelve-linked')){sessionStorage.removeItem('deepdelve-linked');setTimeout(()=>toast('Device linked','Your saves now sync with your other devices.'),800)}}catch(e){}
