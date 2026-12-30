/* Deepdelve: accounts and cloud saves. Sign in with a username and password on the website, itch.io or any device,
   and the player's save stays the same everywhere. Goes through the leaderboard's Supabase project
   (tools/cloud-saves.sql, tools/accounts.sql) and uses the leaderboard id and secret, so signed-in devices also
   share one leaderboard entry. Off until the player signs in, and never on in test windows (?ns=).
   The newest copy wins, by the time it was saved. Only cloud slot 1 is used: there is one save per player. */
const CS={busy:false,dirty:new Set(),timer:0,view:'',msg:'',lastSync:0};
const csOn=()=>glOn()&&!!LB.cloud;
async function csCall(fn,body,keep){const ac=new AbortController(),t=setTimeout(()=>ac.abort(),10000);
  try{const r=await fetch(GLB.url.replace(/\/+$/,'')+'/rest/v1/rpc/'+fn,{method:'POST',headers:{apikey:GLB.key,'Content-Type':'application/json'},body:JSON.stringify(body),signal:ac.signal,keepalive:!!keep});
    if(!r.ok)throw new Error('HTTP '+r.status);return await r.json()}finally{clearTimeout(t)}}
/* what is stored for the save right now (it comes from memory) */
const csStored=n=>{try{return localStorage.getItem(slotKey(n))!==null}catch(e){return false}};
function csLocal(n){if(n===SLOT)return csStored(n)?{save,best}:{save:null,best:0};
  let s=null,b=0;try{s=JSON.parse(localStorage.getItem(slotKey(n)))}catch(e){}try{b=+localStorage.getItem(bestKey(n))||0}catch(e){}
  return{save:s&&typeof s==='object'&&s.cls?s:null,best:b}}
function csWrite(n,data,b){try{if(data&&data.cls){localStorage.setItem(slotKey(n),JSON.stringify(data));localStorage.setItem(bestKey(n),+b||0)}else{localStorage.removeItem(slotKey(n));localStorage.removeItem(bestKey(n))}}catch(e){}}

/* every save carries the time it was made, so the newest copy wins; changes go up a few seconds later */
{const _s=saveGame;saveGame=function(){if(CS.swap)return;/* another copy was just put in place: the page is about to reload */save.t=Math.max(Date.now(),(save.t||0)+1);/* always newer than the copy it came from, even if this device's clock is behind */const r=_s.apply(this,arguments);csDirty(SLOT);return r}}
function csDirty(n){if(!csOn())return;if(CS.hold&&mode!=='play'&&mode!=='trans'){CS.hold=false;csSync()}CS.dirty.add(n);clearTimeout(CS.timer);
  CS.timer=setTimeout(()=>csPush(),mode==='play'?Math.max(4000,120000-(Date.now()-(CS.sent||0))):4000)}// a run saves itself every 20 s: in a run it goes up every 2 minutes at most (and when the page is hidden)
/* nothing goes up before this session has once compared itself with the cloud (it may have opened offline while another
   device played on). LB.base is the time of the last copy both sides agreed on: if both changed since, the copy that
   is further along wins, not just the last one to save */
const csAgree=t=>{LB.base=t;lbSave()};
async function csPush(keep){if(!csOn()||!CS.dirty.size||CS.hold)return;if(!CS.synced){csSync();return}if(CS.busy){clearTimeout(CS.timer);CS.timer=setTimeout(()=>csPush(),2000);return}
  CS.busy=true;const todo=[...CS.dirty];CS.dirty.clear();
  try{for(const n of todo){const l=csLocal(n);if(!l.save)continue;const at=l.save.t||0;
      const a=await csCall('cloud_put',{p_id:LB.id,p_secret:LB.sec,p_slot:n,p_data:l.save,p_best:l.best||0,p_at:at},keep);
      if(a==='denied'){csLost();return}if(a==='busy')CS.dirty.add(n);else if(a==='ok'){CS.sent=Date.now();csAgree(at)}}}
  catch(e){for(const n of todo)CS.dirty.add(n)}finally{CS.busy=false}}
function csLost(){LB.cloud=0;delete LB.user;lbSave();toast('Signed out','Sign in again from Save to keep syncing.')}

/* compare the save with the cloud: the newer copy wins in each direction */
async function csSync(){if(!csOn()||CS.busy||CS.syncing)return;CS.lastSync=Date.now();let a;CS.syncing=true;
  try{a=await csCall('cloud_get',{p_id:LB.id,p_secret:LB.sec});
    // a Reset made while offline: empty the cloud copy now, unless another device has played since
    if(LB.wipe&&Array.isArray(a)){const c=a.find(r=>r&&r.slot===1);if(c&&+c.at<=LB.wipe&&c.data&&c.data.cls){await csCall('cloud_put',{p_id:LB.id,p_secret:LB.sec,p_slot:1,p_data:{},p_best:0,p_at:LB.wipe});a=a.filter(r=>r!==c)}delete LB.wipe;lbSave()}}catch(e){return}finally{CS.syncing=false}
  if(a==='denied'){csLost();return}if(!Array.isArray(a))return;
  CS.synced=true;const cloud={};for(const r of a)if(r&&r.slot===1)cloud[r.slot]=r;let reload=false;
  for(const n of[SLOT]){const l=csLocal(n),lt=l.save&&+l.save.t||0,c=cloud[n],ct=c?+c.at||0:0;
    const has=c&&c.data&&typeof c.data==='object'&&c.data.cls,both=has&&l.save&&LB.base>0&&ct>LB.base&&lt>LB.base,run=mode==='play'||mode==='trans';
    if(c&&(both?csProg(c.data)>csProg(l.save):ct>lt)){
      if(!has&&!csStored(n))continue;// both empty
      if(!has&&!lt)continue;// the cloud copy was reset and this is already a fresh game: nothing to wipe (wiping it again looped forever)
      if(run&&!(RS&&RS.t<3600)){CS.hold=true;toast('A newer save was found','You played on another device. That save loads when this run ends.');continue}// never swap the save under a long run
      // never reload twice for the same copy (if it couldn't be stored, it would go round and round)
      {let last=0;try{last=+sessionStorage.getItem('deepdelve-csreload')||0}catch(e){last=ct}if(n===SLOT&&last===ct)continue}
      if(typeof keepReplaced==='function')keepReplaced(n);csWrite(n,has?c.data:null,c.best);csAgree(ct);if(n===SLOT)reload=ct}
    else if(l.save&&(lt>ct||both)){if(ct>=lt)l.save.t=ct+1;CS.dirty.add(n)}else if(l.save&&lt===ct)csAgree(ct)}
  if(reload){CS.swap=true;try{sessionStorage.setItem('deepdelve-csreload',reload)}catch(e){}location.reload();return}
  if(CS.dirty.size)csPush();if(typeof openSaves==='function'&&achOpen&&$('achs').querySelector('.cloudbox'))openSaves()}
/* a reset save is sent up as empty first, so the other devices empty it too */
{const _w=wipeSlot;wipeSlot=function(n){if(!csOn())return _w(n);
  const at=LB.wipe=Math.max(Date.now(),(save.t||0)+1);clearTimeout(CS.timer);CS.dirty.clear();CS.swap=true;lbSave();// remembered until the cloud has it (csSync tries again)
  csCall('cloud_put',{p_id:LB.id,p_secret:LB.sec,p_slot:n,p_data:{},p_best:0,p_at:at},true).then(a=>{if(a==='ok'){delete LB.wipe;LB.base=at;lbSave()}}).catch(()=>{}).finally(()=>_w(n))}}

/* this device starts syncing: stamp old saves that have no time yet, then send everything up */
async function csStart(){LB.cloud=1;CS.synced=true;lbSave();const now=Date.now();
  for(const n of[SLOT]){const l=csLocal(n);if(!l.save)continue;if(!l.save.t){l.save.t=now;if(n===SLOT)saveGame();else csWrite(n,l.save,l.best)}CS.dirty.add(n)}
  await csPush()}
/* accounts: a username and password carry the player id and secret to every device (tools/accounts.sql) */
const csUser=()=>csOn()&&typeof LB.user==='string'?LB.user:'';
const csErr={bad_name:'Usernames are 3 to 16 letters, numbers, - or _.',bad_pass:'Passwords need at least 6 characters.',taken:'That username is taken. Try another.',
  has_account:'This device is already part of an account. Sign in instead.',wrong:'Wrong username or password.',busy:'Too many tries right now. Wait a few minutes and try again.',
  denied:'This device\'s player can\'t make an account. Sign in instead.',invalid:'Something went wrong. Try again.',
  wrong_code:'That username and recovery code don\'t match. Check both and try again. (A code works only once.)'};
const csFail=k=>{CS.view=CS.recover?'recover':'form';CS.recover=0;CS.msg=csErr[k]||'Couldn\'t reach the server. Check your internet and try again.';openSaves()};
async function csCreate(user,pass){CS.view='busy';openSaves();let a;
  try{a=await csCall('account_create',{p_user:user,p_pass:pass,p_id:LB.id,p_secret:LB.sec})}catch(e){return csFail('')}
  if(a!=='ok')return csFail(a);
  LB.user=String(user).trim().toLowerCase();setMpName(LB.user);lbSave();await csStart().catch(()=>{});
  if(LB.all[LB.id]){LB.due=(LB.due||0)+1;lbSave();glSend()}
  toast('Account made','You\'re signed in as '+LB.user+'. Sign in on your other devices to share your saves.');CS.msg='';
  if(!await csNewCode(LB.id,LB.sec)){CS.view='';openSaves()}}
/* sign in: take the account's id and secret, and the account's save replaces the one here */
/* how far a save has got */
function csProg(s){if(!s||!s.cls)return 0;const lv=Object.values(s.cls).reduce((t,c)=>t+((c&&c.lvl)||1),0);return(s.runs||0)*1e6+lv*1e3+Math.min(999,(s.gold||0)/100)}
async function csSignIn(user,pass){CS.view='busy';openSaves();let a;
  try{a=await csCall('account_login',{p_user:user,p_pass:pass})}catch(e){return csFail('')}
  if(!a||typeof a!=='object'||typeof a.id!=='string'||typeof a.sec!=='string')return csFail(typeof a==='string'?a:'');
  return csJoin(a)}
/* forgot password: the recovery code resets it and signs in. The code is used up, so a new one is shown first */
async function csRecover(user,code,pass){CS.view='busy';openSaves();let a;
  try{a=await csCall('account_recover',{p_user:user,p_code:code,p_pass:pass})}catch(e){CS.recover=1;return csFail('')}
  if(!a||typeof a!=='object'||typeof a.id!=='string'||typeof a.sec!=='string'){CS.recover=1;return csFail(typeof a==='string'?a:'')}
  CS.after=()=>csJoin(a);if(!await csNewCode(a.id,a.sec)){CS.after=null;csJoin(a)}}
/* a new recovery code for the account (replaces the old one) and the screen that shows it */
async function csNewCode(id,sec){let c;try{c=await csCall('account_new_code',{p_id:id,p_secret:sec})}catch(e){c=null}
  if(typeof c!=='string'||!/^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(c)){toast('Couldn\'t make a recovery code','Check your internet, then make one in Save.');return false}
  CS.code=c;CS.view='code';CS.copied=0;openSaves();return true}
function csCodeDone(){CS.code='';CS.view='';const f=CS.after;CS.after=null;if(f){CS.view='busy';openSaves();f()}else openSaves()}
async function csJoin(a){
  let got;try{got=await csCall('cloud_get',{p_id:a.id,p_secret:a.sec})}catch(e){got=null}
  if(!Array.isArray(got))return csFail('');
  // one leaderboard entry: carry this device's best run over to the account, and take the old entry off the board
  const oldId=LB.id,oldSec=LB.sec,mine=LB.all[oldId];
  if(oldId!==a.id){LB.id=a.id;LB.sec=a.sec;if(mine){const o=LB.all[a.id];if(!o||mine.s>o.s){LB.all[a.id]={...mine,id:a.id,r:Math.max(mine.r||1,o?o.r||1:1)};LB.due=(LB.due||0)+1}delete LB.all[oldId]}
    if(mine&&glShare())csCall('remove_score',{p_id:oldId,p_secret:oldSec},true).catch(()=>{})}
  LB.cloud=1;LB.user=a.user;delete LB.wipe;delete LB.base;CS.synced=true;setMpName(a.user);lbSave();
  // the account's save replaces the one on this device. An account with no save yet takes this device's save instead
  const pick=got.filter(r=>r&&[1,2,3].includes(r.slot)&&r.data&&r.data.cls).sort((x,y)=>(x.slot===1?-1:0)-(y.slot===1?-1:0)||csProg(y.data)-csProg(x.data))[0];
  if(pick&&typeof keepReplaced==='function')keepReplaced(SLOT);
  if(pick)csWrite(SLOT,{...pick.data,t:pick.slot===1?+pick.at||Date.now():Date.now()},pick.best);
  else if(csStored(SLOT)){const l=csLocal(SLOT);csWrite(SLOT,{...l.save,t:Date.now()},l.best)}
  {try{save=JSON.parse(localStorage.getItem(slotKey(SLOT)))||save;best=+localStorage.getItem(bestKey(SLOT))||0}catch(e){}}  // memory now holds what was written
  if(!pick||pick.slot!==1)CS.dirty.add(SLOT);else csAgree(save.t||0);
  if(LB.due)await glSend().catch(()=>{});
  if(CS.dirty.size)await csPush(true);
  try{sessionStorage.setItem('deepdelve-linked',a.user)}catch(e){}
  location.reload()}
/* sign out: this device keeps its saves but becomes a new player, so the account is untouched */
function csSignOut(){clearTimeout(CS.timer);CS.dirty.clear();LB.cloud=0;delete LB.user;delete LB.wipe;delete LB.base;CS.synced=CS.hold=false;
  LB.id='u'+Math.random().toString(36).slice(2,12);LB.sec=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
  lbSave();CS.view='';CS.msg='';toast('Signed out','Your save stays on this device, but stops syncing.');openSaves()}

/* the account box at the bottom of the Save screen */
function csBox(){const b=cEl('div','cloudbox');b.append(cEl('h3','',csUser()?'Account':'Play on every device'));
  const p=t=>b.append(cEl('p','cmsg',t)),row=cEl('div','sbtns');
  if(!glOn()){p(window.TEST_NS?'Accounts are off in test windows.':'Accounts aren\'t available in this copy of the game.');return b}
  if(CS.view==='busy'){p('Working…');return b}
  if(CS.view==='code'&&CS.code){b.querySelector('h3').textContent='Your recovery code';
    p('If you ever forget your password, this code lets you choose a new one. Write it down or take a screenshot now: it won\'t be shown again.');
    b.append(cEl('p','rcode',CS.code));
    p('Each code works once. Making a new code (in Save, while signed in) replaces this one.');
    const cp=mkBtn(CS.copied?'Copied':'Copy','go alt',()=>{try{navigator.clipboard.writeText(CS.code).then(()=>{CS.copied=1;cp.textContent='Copied'},()=>{})}catch(e){}});
    row.append(mkBtn('I saved it','go',csCodeDone),cp);b.append(row);return b}
  if(CS.view==='recover'&&!csUser()){b.querySelector('h3').textContent='Forgot your password?';
    p('Enter your username, your recovery code and a new password.');
    const mk=(type,ph,lab,ac,max)=>{const i=document.createElement('input');i.type=type;i.maxLength=max;i.placeholder=ph;i.className='cfield';i.autocomplete=ac;i.spellcheck=false;i.autocapitalize='off';i.setAttribute('aria-label',lab);noTypeThrough(i);return i};
    const u=mk('text','Username','Username','username',16),c=mk('text','Recovery code (like ABCD-EFGH-JKLM)','Recovery code','off',20),pw=mk('password','New password','New password','new-password',64);
    const go=mkBtn('Reset password','go',()=>csRecover(u.value,c.value,pw.value));
    u.addEventListener('keydown',e=>{if(e.key==='Enter')c.focus()});c.addEventListener('keydown',e=>{if(e.key==='Enter')pw.focus()});pw.addEventListener('keydown',e=>{if(e.key==='Enter')go.click()});
    b.append(u,c,pw);if(CS.msg)b.append(cEl('p','cerr',CS.msg));
    row.append(go,mkBtn('Back','go alt',()=>{CS.view='form';CS.msg='';openSaves()}));b.append(row);
    p('No recovery code? Then the password can\'t be reset. You can still make a new account: your saves on this device go into it.');
    setTimeout(()=>u.focus(),0);return b}
  if(csUser()){p('Signed in as '+csUser()+'. Your save syncs by itself on the website, itch.io and every device you sign in on.');
    const nc=mkBtn('New recovery code','go alt',()=>{if(!CS.armCode){CS.armCode=1;nc.textContent='Replace your old code? Press again';return}CS.armCode=0;CS.view='busy';openSaves();csNewCode(LB.id,LB.sec).then(ok=>{if(!ok){CS.view='';openSaves()}})});CS.armCode=0;
    row.append(mkBtn('Sign out','go alt',csSignOut),nc);b.append(row);
    p('Lost your recovery code? Make a new one here. You need it to reset your password if you forget it.');return b}
  if(CS.view==='form'){
    p('Sign in on the website, itch.io and any other device, and your save and leaderboard score stay the same on all of them.');
    const mk=(type,ph,lab,ac)=>{const i=document.createElement('input');i.type=type;i.maxLength=type==='password'?64:16;i.placeholder=ph;i.className='cfield';i.autocomplete=ac;i.spellcheck=false;i.autocapitalize='off';i.setAttribute('aria-label',lab);noTypeThrough(i);return i};
    const u=mk('text','Username','Username','username'),pw=mk('password','Password','Password','current-password');
    const si=mkBtn('Sign in','go',()=>{if((save.runs||0)>0&&!si.dataset.arm){si.dataset.arm=1;si.textContent='Replace the save here? Press again';si.classList.add('arm');setTimeout(()=>{if(si.isConnected){delete si.dataset.arm;si.textContent='Sign in';si.classList.remove('arm')}},5000);return}csSignIn(u.value,pw.value)}),cr=mkBtn('Create account','go alt',()=>csCreate(u.value,pw.value));
    pw.addEventListener('keydown',e=>{if(e.key==='Enter')si.click()});u.addEventListener('keydown',e=>{if(e.key==='Enter')pw.focus()});
    b.append(u,pw);if(CS.msg)b.append(cEl('p','cerr',CS.msg));
    row.append(si,cr,mkBtn('Cancel','go alt',()=>{CS.view='';CS.msg='';openSaves()}));b.append(row);
    const fg=cEl('div','sbtns');fg.append(mkBtn('Forgot password?','go alt',()=>{CS.view='recover';CS.msg='';openSaves()}));b.append(fg);
    p('Create account puts the save on this device into your new account. Sign in replaces the save on this device with your account\'s save. New accounts get a recovery code for a forgotten password.');
    setTimeout(()=>u.focus(),0);return b}
  p('Sign in, and your save and leaderboard score stay the same on the website, itch.io and every other device.');
  row.append(mkBtn('Sign in or create account','go',()=>{CS.msg='';CS.view='form';openSaves()}));b.append(row);return b}
{const _o=openSaves;openSaves=function(){_o();const box=$('achs').querySelector('.abox');if(box){const c=csBox();box.append(c);if(['code','recover','form','busy'].includes(CS.view))setTimeout(()=>{try{c.scrollIntoView({block:'nearest'})}catch(e){}},0)}}}

/* sync when the game opens, when the player comes back to this tab, and send changes when they leave it */
if(csOn())csSync();
document.addEventListener('visibilitychange',()=>{if(!csOn())return;if(document.hidden){clearTimeout(CS.timer);csPush(true)}else if(Date.now()-CS.lastSync>30000&&mode!=='play'&&mode!=='trans')csSync()});
try{const u=sessionStorage.getItem('deepdelve-linked');if(u){sessionStorage.removeItem('deepdelve-linked');setTimeout(()=>toast('Signed in as '+u,'This device now has your account\'s save, and it syncs by itself.'),800)}}catch(e){}
