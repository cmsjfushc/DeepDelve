/* Deepdelve: accounts and cloud saves. Sign in with a username and password on the website, itch.io or any device,
   and all three save slots stay the same everywhere. Goes through the leaderboard's Supabase project
   (tools/cloud-saves.sql, tools/accounts.sql) and uses the leaderboard id and secret, so signed-in devices also
   share one leaderboard entry. Off until the player signs in, and never on in test windows (?ns=).
   The newest copy of each slot wins, by the time it was saved. */
const CS={busy:false,dirty:new Set(),timer:0,view:'',msg:'',lastSync:0};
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
function csLost(){LB.cloud=0;delete LB.user;lbSave();toast('Signed out','Sign in again from Saves to keep syncing.')}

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
/* accounts: a username and password carry the player id and secret to every device (tools/accounts.sql) */
const csUser=()=>csOn()&&typeof LB.user==='string'?LB.user:'';
const csErr={bad_name:'Usernames are 3 to 16 letters, numbers, - or _.',bad_pass:'Passwords need at least 6 characters.',taken:'That username is taken. Try another.',
  has_account:'This device is already part of an account. Sign in instead.',wrong:'Wrong username or password.',busy:'Too many tries right now. Wait a few minutes and try again.',
  denied:'This device\'s player can\'t make an account. Sign in instead.',invalid:'Something went wrong. Try again.'};
const csFail=k=>{CS.view='form';CS.msg=csErr[k]||'Couldn\'t reach the server. Check your internet and try again.';openSaves()};
async function csCreate(user,pass){CS.view='busy';openSaves();let a;
  try{a=await csCall('account_create',{p_user:user,p_pass:pass,p_id:LB.id,p_secret:LB.sec})}catch(e){return csFail('')}
  if(a!=='ok')return csFail(a);
  LB.user=String(user).trim().toLowerCase();setMpName(LB.user);lbSave();await csStart().catch(()=>{});
  if(LB.all[LB.id]){LB.due=(LB.due||0)+1;lbSave();glSend()}
  CS.view='';CS.msg='';toast('Account made','You\'re signed in as '+LB.user+'. Sign in on your other devices to share your saves.');openSaves()}
/* sign in: take the account's id and secret, bring its saves here, and keep a backup of what was here */
/* how far a save has got, and whether two saves are the same game (one carried on from the other) */
function csProg(s){if(!s||!s.cls)return 0;const lv=Object.values(s.cls).reduce((t,c)=>t+((c&&c.lvl)||1),0);return(s.runs||0)*1e6+lv*1e3+Math.min(999,(s.gold||0)/100)}
function csSameRun(a,b){const k=x=>Object.keys(x.cls||{}).sort().join(',');return k(a)===k(b)&&JSON.stringify(a.lock||0)===JSON.stringify(b.lock||0)}
async function csSignIn(user,pass){CS.view='busy';openSaves();let a;
  try{a=await csCall('account_login',{p_user:user,p_pass:pass})}catch(e){return csFail('')}
  if(!a||typeof a!=='object'||typeof a.id!=='string'||typeof a.sec!=='string')return csFail(typeof a==='string'?a:'');
  let got;try{got=await csCall('cloud_get',{p_id:a.id,p_secret:a.sec})}catch(e){got=null}
  if(!Array.isArray(got))return csFail('');
  const backup={};for(const n of[1,2,3]){const l=csLocal(n);if(l.save)backup[n]=l}
  try{localStorage.setItem('deepdelve-prelink-backup',JSON.stringify({at:Date.now(),slots:backup}))}catch(e){}
  // one leaderboard entry: carry this device's best run over to the account, and take the old entry off the board
  const oldId=LB.id,oldSec=LB.sec,mine=LB.all[oldId];
  if(oldId!==a.id){LB.id=a.id;LB.sec=a.sec;if(mine){const o=LB.all[a.id];if(!o||mine.s>o.s){LB.all[a.id]={...mine,id:a.id,r:Math.max(mine.r||1,o?o.r||1:1)};LB.due=(LB.due||0)+1}delete LB.all[oldId]}
    if(mine&&glShare())csCall('remove_score',{p_id:oldId,p_secret:oldSec},true).catch(()=>{})}
  LB.cloud=1;LB.user=a.user;setMpName(a.user);lbSave();
  // nothing made on this device is thrown away: the account's saves come down, and each save from here goes into
  // its own slot, or an empty one; only when all three are full does the one with less progress stay in the backup
  const acc={};for(const r of got)if(r&&[1,2,3].includes(r.slot)&&r.data&&r.data.cls)acc[r.slot]={save:{...r.data,t:+r.at||Date.now()},best:+r.best||0};
  const place=(n,l)=>{acc[n]={save:{...l.save,t:Date.now()},best:l.best||0};CS.dirty.add(n)},clash=[];let left=0;
  for(const n of[1,2,3]){const l=backup[n];if(!l)continue;
    if(!acc[n])place(n,l);                                                   // empty there: this save goes up as it is
    else if(!csSameRun(l.save,acc[n].save))clash.push(n);                   // two different games
    else if(csProg(l.save)>csProg(acc[n].save)){backup['account'+n]=acc[n];place(n,l)}} // same game, further on here
                                                                             // (an older copy of the same game is just dropped)
  for(const n of clash){const l=backup[n],free=[1,2,3].find(k=>!acc[k]);
    if(free)place(free,l);                                                   // both kept: this one moves to a free slot
    else if(csProg(l.save)>csProg(acc[n].save)){backup['account'+n]=acc[n];place(n,l);left++}  // all full: more progress wins,
    else left++}                                                             // the other stays in the backup
  try{localStorage.setItem('deepdelve-prelink-backup',JSON.stringify({at:Date.now(),slots:backup}));if(left)sessionStorage.setItem('deepdelve-merge-note','1')}catch(e){}
  for(const n of[1,2,3])csWrite(n,acc[n]?acc[n].save:null,acc[n]?acc[n].best:0);
  if(LB.due)await glSend().catch(()=>{});
  if(CS.dirty.size)await csPush(true);
  try{sessionStorage.setItem('deepdelve-linked',a.user)}catch(e){}
  location.reload()}
/* sign out: this device keeps its saves but becomes a new player, so the account is untouched */
function csSignOut(){clearTimeout(CS.timer);CS.dirty.clear();LB.cloud=0;delete LB.user;
  LB.id='u'+Math.random().toString(36).slice(2,12);LB.sec=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
  lbSave();CS.view='';CS.msg='';toast('Signed out','Your saves stay on this device, but stop syncing.');openSaves()}

/* the account box at the bottom of the Saves screen */
function csBox(){const b=cEl('div','cloudbox');b.append(cEl('h3','',csUser()?'Account':'Play on every device'));
  const p=t=>b.append(cEl('p','cmsg',t)),row=cEl('div','sbtns');
  if(!glOn()){p(window.TEST_NS?'Accounts are off in test windows.':'Accounts aren\'t available in this copy of the game.');return b}
  if(CS.view==='busy'){p('Working…');return b}
  if(csUser()){p('Signed in as '+csUser()+'. Your save slots sync by themselves on the website, itch.io and every device you sign in on.');
    row.append(mkBtn('Sign out','go alt',csSignOut));b.append(row);return b}
  if(CS.view==='form'){
    p('Sign in on the website, itch.io and any other device, and your save slots and leaderboard score stay the same on all of them.');
    const mk=(type,ph,lab,ac)=>{const i=document.createElement('input');i.type=type;i.maxLength=type==='password'?64:16;i.placeholder=ph;i.className='cfield';i.autocomplete=ac;i.spellcheck=false;i.autocapitalize='off';i.setAttribute('aria-label',lab);noTypeThrough(i);return i};
    const u=mk('text','Username','Username','username'),pw=mk('password','Password','Password','current-password');
    const si=mkBtn('Sign in','go',()=>csSignIn(u.value,pw.value)),cr=mkBtn('Create account','go alt',()=>csCreate(u.value,pw.value));
    pw.addEventListener('keydown',e=>{if(e.key==='Enter')si.click()});u.addEventListener('keydown',e=>{if(e.key==='Enter')pw.focus()});
    b.append(u,pw);if(CS.msg)b.append(cEl('p','cerr',CS.msg));
    row.append(si,cr,mkBtn('Cancel','go alt',()=>{CS.view='';CS.msg='';openSaves()}));b.append(row);
    p('Your progress here is kept either way: Create account puts your saves into the new account, and Sign in adds them to your account, using a free slot if one is taken. There is no email, so remember your password.');
    setTimeout(()=>u.focus(),0);return b}
  p('Sign in, and your save slots and leaderboard score stay the same on the website, itch.io and every other device.');
  row.append(mkBtn('Sign in or create account','go',()=>{CS.msg='';CS.view='form';openSaves()}));b.append(row);return b}
{const _o=openSaves;openSaves=function(){_o();const box=$('achs').querySelector('.abox');if(box)box.append(csBox())}}

/* sync when the game opens, when the player comes back to this tab, and send changes when they leave it */
if(csOn())csSync();
document.addEventListener('visibilitychange',()=>{if(!csOn())return;if(document.hidden){clearTimeout(CS.timer);csPush(true)}else if(Date.now()-CS.lastSync>30000&&mode!=='play')csSync()});
try{const u=sessionStorage.getItem('deepdelve-linked');if(u){sessionStorage.removeItem('deepdelve-linked');const m=sessionStorage.getItem('deepdelve-merge-note');sessionStorage.removeItem('deepdelve-merge-note');setTimeout(()=>toast('Signed in as '+u,m?'All 3 slots were full, so each slot kept the save with more progress. The other is kept in a backup on this device.':'Your saves here were added to your account and now sync with your other devices.'),800)}}catch(e){}
