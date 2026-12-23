/* Deepdelve: online lobby. Title → Multiplayer → Host Co-op / Join Co-op / Duels.
   The host owns the lobby state and sends it to everyone (message "lob"); clients send their own changes ("up").
   Each player's hero comes from their own save; the host never writes anyone else's save. */
const MPNAMEKEY='deepdelve-mpname';
let LOBBY=null;// {kind:'coop'|'duel', code, me, host:bool, players:[{pid,lid,name,cls,cos,ping,ready,lv}], set:{...}, chat:[]}
let lobbyStatus='';
const MPH={};// message handlers by type: MPH.t(link, msg)
const mpName=()=>{let n='';try{n=localStorage.getItem(MPNAMEKEY)||''}catch(e){}return n||'Wanderer'};
const setMpName=n=>{n=(n||'').replace(/[<>]/g,'').trim().slice(0,16)||'Wanderer';try{localStorage.setItem(MPNAMEKEY,n)}catch(e){}return n};
const netBackend=()=>/[?&]net=local/.test(location.search)?'local':'peer';
const myCls=()=>save.lock?save.lock.cls:(LOBBY&&LOBBY.players.find(p=>p.pid===LOBBY.me)?.cls)||selCls;
function myHeroInfo(cls){const c=save.cls[cls]||{lvl:1};const cs=typeof cosSel==='function'?cosSel(cls):null;
  return{name:mpName(),cls,lv:c.lvl||1,cos:cs,locked:!!save.lock}}
const cosText=c=>{if(!c)return'';const cap=typeof CAPES!=='undefined'&&CAPES.find?.(x=>x.id===c.cape);const gl=typeof GLOWS!=='undefined'&&GLOWS.find?.(x=>x.id===c.glow);return[cap&&cap.id!=='base'?cap.n:'',gl&&gl.id!=='none'?gl.n:''].filter(Boolean).join(', ')};

/* ---------- message routing ---------- */
NET.on.msg=(L,m)=>{const f=MPH[m.t];if(f)f(L,m)};
NET.on.error=(text,role)=>{lobbyStatus=text;if(role==='host'&&LOBBY){LOBBY.code=null;drawLobby();return}LOBBY=null;showJoin(text)};
NET.on.drop=(L,why)=>{if(NET.role==='host'||(LOBBY&&LOBBY.host)){mpPlayerLeft(L,why)}else if(why!=='self')mpHostGone(why)};
NET.on.link=L=>{if(NET.role==='client'){netSend(L,{t:'hi',p:PROTO,v:GAMEVER(),...myHeroInfo(myCls())});lobbyStatus='Joining…';drawLobby()}};

/* ---------- title menu ---------- */
{const _bt=buildTitle;buildTitle=function(){
  if(titleSub==='mp'||titleSub==='duel'){const box=cEl('div','tmenu');const fresh=typeof choosing!=='undefined'&&choosing;
    const items=titleSub==='mp'?[['Host Co-op',()=>openHost('coop')],['Join Co-op',()=>showJoin()],['Duels',()=>{titleSub='duel';buildTitle()}],['Back',()=>{titleSub='';buildTitle()}]]
      :[['Host Duel',()=>openHost('duel')],['Join Duel',()=>showJoin()],['Back',()=>{titleSub='mp';buildTitle()}]];
    for(const[t,f]of items){const b=mkBtn(t,'tbtn',f);if(fresh&&!/Back/.test(t))b.disabled=true;box.append(b)}
    if(fresh)box.append(cEl('p','tnote','Choose your hero for this save first (Begin a new save).'));
    $('title').replaceChildren(box);box.querySelector('button:not([disabled])')?.focus();return}
  _bt();
  const box=$('title').querySelector('.tmenu');if(titleSub||!box||box.querySelector('.mpbtn'))return;
  const b=mkBtn('Multiplayer','tbtn mpbtn',()=>{titleSub='mp';buildTitle()});// always open: the page itself explains that a new save needs a hero first
  const after=[...box.children].find(x=>/^Daily Run/.test(x.textContent));(after||box.firstChild).after(b)}}

/* ---------- screens ---------- */
function lobbyEl(){let el=$('lobby');if(el)return el;el=document.createElement('div');el.id='lobby';el.className='over';el.hidden=true;$('stage').append(el);return el}
function closeLobbyEl(){lobbyEl().hidden=true}
function noTypeThrough(inp){inp.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape')inp.blur()})}
function showJoin(err){
  const el=lobbyEl(),typed=err&&!el.hidden&&el.querySelector('.jcode')?.value||'';el.hidden=false;el.className='over mpjoin';titleOn&&($('title').hidden=true);
  const box=cEl('div','pbox lbox');box.append(cEl('h2','','Join a game'),cEl('p','psub','Ask the host for their 5-letter room code.'));
  const f=cEl('div','jform');
  const code=document.createElement('input');code.type='text';code.maxLength=5;code.placeholder='ABCDE';code.className='jcode';code.autocomplete='off';code.spellcheck=false;code.value=typed;code.setAttribute('aria-label','Room code');noTypeThrough(code);
  code.oninput=()=>{code.value=code.value.toUpperCase().replace(/[^A-Z]/g,'').slice(0,5)};
  const nm=document.createElement('input');nm.type='text';nm.maxLength=16;nm.value=mpName();nm.className='jname';nm.setAttribute('aria-label','Your name');noTypeThrough(nm);nm.onchange=()=>{nm.value=setMpName(nm.value)};
  const l1=cEl('label','','Room code');l1.append(code);const l2=cEl('label','','Your name');l2.append(nm);f.append(l1,l2);
  const st=cEl('p','jstat'+(err?' err':''),err||'');
  const go=mkBtn('Join','go descend',()=>{setMpName(nm.value);if(cleanCode(code.value).length!==5){st.textContent='Room codes are 5 letters.';st.className='jstat err';return}st.className='jstat';st.textContent='Connecting…';setTimeout(()=>{if(st.isConnected&&st.textContent==='Connecting…')st.textContent='Still connecting… far-away friends can take up to 30 seconds.'},8000);
    LOBBY={kind:'coop',code:cleanCode(code.value),me:null,host:false,players:[],set:{},chat:[]};netJoin(code.value,netBackend())});
  code.addEventListener('keydown',e=>{if(e.key==='Enter')go.click()});
  const back=mkBtn('Back','go alt',()=>{netLeave(true);LOBBY=null;closeLobbyEl();showTitle();titleSub='mp';buildTitle()});
  const row=cEl('div','crow2');row.append(back,go);box.append(f,st,row);el.replaceChildren(box);code.focus()}
function openHost(kind){
  netLeave(true);
  LOBBY={kind,code:null,me:0,host:true,players:[{pid:0,lid:'host',...myHeroInfo(save.lock?save.lock.cls:selCls),ping:0,ready:true}],chat:[],
    set:{diff:lockedDiff(),heat:typeof heatLvl==='function'&&heatOpen()?heatLvl():0,floor:1,ff:false,first:3,rounds:3,team:'ffa',loadout:'fixed',arena:0,wso:false}};
  lobbyStatus='Opening a room…';
  NET.on.open=code=>{LOBBY.code=code;lobbyStatus='';drawLobby()};
  netHost(netBackend());
  const el=lobbyEl();el.hidden=false;$('title').hidden=true;drawLobby()}
function leaveLobby(){netLeave(true);LOBBY=null;closeLobbyEl();showTitle();titleSub='mp';buildTitle()}

/* ---------- host: players come and go ---------- */
MPH.hi=(L,m)=>{if(NET.role!=='host'||!LOBBY)return;
  const full=LOBBY.players.length>=MPF.maxPlayers,no=helloCheck(m,full);
  if(no){netSend(L,no);setTimeout(()=>netDropLink(L,'rejected'),300);if(no.why==='version')lobbyNote((m.name||'Someone')+' tried to join with a different version (v'+m.v+').');return}
  if(LOBBY.inRun&&!(typeof mpLateJoin==='function'&&mpLateJoin(L,m))){netSend(L,{t:'no',why:'started'});setTimeout(()=>netDropLink(L,'rejected'),300);return}
  let pid=m.rpid??0;if(m.rpid==null)while(LOBBY.players.some(p=>p.pid===pid))pid++;
  LOBBY.players.push({pid,lid:L.id,name:(m.name||'Wanderer').slice(0,16),cls:CLS[m.cls]?m.cls:'knight',lv:m.lv|0,cos:m.cos||null,locked:!!m.locked,ping:0,ready:false});
  L.pid=pid;netSend(L,{t:'wel',pid,code:LOBBY.code});lobbyNote(LOBBY.players.at(-1).name+(m.rpid!=null?' rejoined.':' joined.'));sfx('pickup');lobbySync();if(m.rpid!=null&&typeof mpRejoin==='function')mpRejoin(L,pid)};
function mpPlayerLeft(L,why){if(!LOBBY)return;const p=LOBBY.players.find(q=>q.lid===L.id);if(!p)return;
  if(LOBBY.inRun&&typeof mpRunLeft==='function')mpRunLeft(p,why);
  LOBBY.players=LOBBY.players.filter(q=>q!==p);lobbyNote(p.name+(why==='timeout'?' lost connection.':' left.'));sfx('ui');lobbySync()}
MPH.up=(L,m)=>{if(NET.role!=='host'||!LOBBY)return;const p=LOBBY.players.find(q=>q.lid===L.id);if(!p)return;
  if(m.name!=null)p.name=String(m.name).slice(0,16);if(m.cls&&CLS[m.cls]&&!p.locked)p.cls=m.cls;if(m.cos!==undefined)p.cos=m.cos;if(m.lv!=null)p.lv=m.lv|0;if(m.ready!=null)p.ready=!!m.ready;lobbySync()};
MPH.say=(L,m)=>{if(!LOBBY)return;const txt=String(m.x||'').slice(0,120);
  if(NET.role==='host'){if(!txt)return;const p=LOBBY.players.find(q=>q.lid===L.id);if(!p)return;const c={n:p.name,c:p.pid,x:txt};pushChat(c);netBroadcast({t:'say',c});}
  else if(m.c)pushChat(m.c)};
function pushChat(c){LOBBY.chat.push(c);if(LOBBY.chat.length>40)LOBBY.chat.shift();if(typeof mpChatToast==='function')mpChatToast(c);drawLobby()}
function sayChat(x){x=String(x||'').trim().slice(0,120);if(!x||!LOBBY)return;
  if(NET.role==='host'){const me=LOBBY.players.find(p=>p.pid===LOBBY.me);const c={n:me.name,c:me.pid,x};pushChat(c);netBroadcast({t:'say',c})}else netSend(netHostLink(),{t:'say',x})}
function lobbyNote(x){if(!LOBBY)return;LOBBY.chat.push({n:'',c:-1,x});if(LOBBY.chat.length>40)LOBBY.chat.shift();if(NET.role==='host')netBroadcast({t:'say',c:{n:'',c:-1,x}});drawLobby()}
function lobbySync(){if(NET.role!=='host'||!LOBBY)return;
  for(const p of LOBBY.players)if(p.lid!=='host'){const L=NET.peers.get(p.lid);p.ping=L?L.ping:0}
  netBroadcast({t:'lob',k:LOBBY.kind,code:LOBBY.code,pl:LOBBY.players,set:LOBBY.set,run:!!LOBBY.inRun});drawLobby()}
setInterval(()=>{if(NET.role==='host'&&LOBBY&&!LOBBY.inRun)lobbySync()},2000);
/* ---------- client side ---------- */
MPH.wel=(L,m)=>{if(!LOBBY)return;LOBBY.me=m.pid;LOBBY.code=m.code;lobbyStatus='';const el=lobbyEl();el.hidden=false;drawLobby()};
MPH.no=(L,m)=>{const t=rejectText(m);netLeave(true);LOBBY=null;showJoin(t)};
MPH.lob=(L,m)=>{if(!LOBBY||NET.role!=='client')return;const was=LOBBY.players.length;LOBBY.kind=m.k;LOBBY.code=m.code;LOBBY.players=m.pl;LOBBY.set=m.set;LOBBY.inRun=m.run;
  const me=LOBBY.players.find(p=>p.pid===LOBBY.me);if(me)me.ping=L.ping;if(!LOBBY.inRun||$('lobby').hidden===false)drawLobby()};
MPH.bye=()=>{};
function mpHostGone(why){
  const inRun=LOBBY&&LOBBY.inRun;if(typeof nlogReport==='function'){nlog('host gone: '+why+(inRun?' in a run':' in the lobby'));nlogReport(why)}LOBBY=null;netLeave(true);
  if(typeof mpEndOnline==='function')mpEndOnline();
  closeLobbyEl();showTitle();
  toast(why==='left'?'The host left the game':'Lost the connection to the host',inRun?'Your progress from the run is saved.':'');
  if(inRun&&typeof saveGame==='function')saveGame()}
function sendUp(o){if(!LOBBY)return;const me=LOBBY.players.find(p=>p.pid===LOBBY.me);if(me)Object.assign(me,o);
  if(NET.role==='host')lobbySync();else{netSend(netHostLink(),{t:'up',...o});drawLobby()}}

/* ---------- drawing the lobby ---------- */
const QUICK=['Help!','Over here','Nice!','Wait'];
function drawLobby(){
  const el=lobbyEl();if(!LOBBY){return}if(el.classList.contains('mpjoin')&&LOBBY.me==null){const st=el.querySelector('.jstat');if(st&&lobbyStatus)st.textContent=lobbyStatus;return}
  if(LOBBY.inRun&&el.hidden)return;
  if(!LOBBY.host&&!LOBBY.players.length)return;// just joined: the first lobby state is still on its way
  const keep=document.activeElement&&el.contains(document.activeElement)?(document.activeElement.dataset.k||''):'';const chatVal=el.querySelector('.chatin')?.value||'';
  el.className='over mplobby';el.hidden=false;const H=LOBBY.host,me=LOBBY.players.find(p=>p.pid===LOBBY.me),S=LOBBY.set;
  const box=cEl('div','lbox lobby');
  // header: kind, code, copy
  const top=cEl('div','ltop');top.append(cEl('h2','',LOBBY.kind==='duel'?'Duel lobby':'Co-op lobby'));
  const cd=cEl('div','lcode');cd.append(cEl('span','lcl','Room code'),cEl('b','lcv',LOBBY.code||'·····'));
  const cp=cEl('button','lnk','Copy');cp.dataset.k='copy';cp.disabled=!LOBBY.code;cp.onclick=()=>{const t=LOBBY.code;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>{cp.textContent='Copied'},()=>{cp.textContent=t});setTimeout(()=>{cp.textContent='Copy'},1600)};cd.append(cp);
  top.append(cd);if(lobbyStatus)top.append(cEl('p','jstat',lobbyStatus));box.append(top);
  // players
  const list=cEl('div','lplayers');
  for(let i=0;i<MPF.maxPlayers;i++){const p=LOBBY.players[i],row=cEl('div','lp'+(p?'':' empty'));
    if(!p){if(i>LOBBY.players.length)continue;row.append(cEl('span','lpn',(H&&LOBBY.code?'Waiting for friends. They open Multiplayer, choose '+(LOBBY.kind==='duel'?'Duels, then Join Duel,':'Join Co-op')+' and type '+LOBBY.code:'Waiting for more players')+' ('+LOBBY.players.length+' of '+MPF.maxPlayers+' here)'));list.append(row);continue}
    row.style.setProperty('--pc',MPF.colors[p.pid]);const mine=p.pid===LOBBY.me;
    const nm=cEl('span','lpn');
    if(mine){const inp=document.createElement('input');inp.type='text';inp.maxLength=16;inp.value=p.name;inp.className='lpname';inp.dataset.k='name';inp.setAttribute('aria-label','Your name');noTypeThrough(inp);
      inp.onchange=()=>{const n=setMpName(inp.value);sendUp({name:n})};nm.append(inp)}else nm.textContent=p.name;
    nm.append(cEl('small','',(p.lid==='host'?' host':'')));
    const cl=cEl('span','lpc');
    if(mine&&!p.locked&&!(LOBBY.kind==='duel'&&S.loadout==='draft')){const ks=Object.keys(CLS),sw=d=>{const c=ks[(ks.indexOf(p.cls)+d+ks.length)%ks.length];const info=myHeroInfo(c);sendUp({cls:c,lv:info.lv,cos:info.cos,ready:false})};
      const a=cEl('button','lnk','◀');a.dataset.k='cl';a.onclick=()=>sw(-1);const b=cEl('button','lnk','▶');b.dataset.k='cr';b.onclick=()=>sw(1);cl.append(a,cEl('b','',CLS[p.cls].name),b)}
    else cl.append(cEl('b','',CLS[p.cls].name));
    cl.append(cEl('small','',' Lv '+(p.lv||1)+(p.locked?', locked to this save':'')));
    const cs=cEl('span','lpx',cosText(p.cos));
    const pg=cEl('span','lpp',p.lid==='host'?(typeof relayOn==='function'&&relayOn()&&LOBBY&&!LOBBY.host?'host, backup route':'host'):(p.ping?p.ping+' ms'+(typeof relayOn==='function'&&relayOn()?', backup route':''):'…'));if(p.ping>150)pg.classList.add('bad');
    const rd=cEl('span','lpr'+(p.ready?' on':''),p.ready?'Ready':'Not ready');
    row.append(nm,cl,cs,pg,rd);list.append(row)}
  box.append(list);
  // settings
  const st=cEl('div','lset');st.append(cEl('h3','',H?'Game settings':'Game settings (the host chooses)'));
  const opt=(label,val,ch)=>{const r=cEl('div','lopt');r.append(cEl('span','',label));const v=cEl('span','lov');
    if(H&&ch){const a=cEl('button','lnk','◀');a.dataset.k=label+'<';a.onclick=()=>{ch(-1);lobbySync()};const b=cEl('button','lnk','▶');b.dataset.k=label+'>';b.onclick=()=>{ch(1);lobbySync()};v.append(a,cEl('b','',val),b)}else v.append(cEl('b','',val));r.append(v);st.append(r)};
  if(LOBBY.kind==='coop'){
    const dl=!!save.lock&&H;opt('Difficulty',DIFFS[S.diff].n+(dl?' (locked to your save)':''),dl?null:d=>{S.diff=clamp(S.diff+d,0,DIFFS.length-1)});
    opt('Heat',S.heat?('Heat '+S.heat+' (set at camp)'):'Off (set at camp)',null);
    const cps=H?mpFloors():[1];opt('Starting floor',S.floor===1?'Floor 1':'Floor '+S.floor+' (checkpoint)',H&&cps.length>1?d=>{const i=cps.indexOf(S.floor);S.floor=cps[clamp(i+d,0,cps.length-1)]}:null);
    opt('Friendly fire',S.ff?'On':'Off',d=>{S.ff=!S.ff})}
  else if(typeof duelSettings==='function')duelSettings(opt,S,H);
  box.append(st);
  // chat
  const ch=cEl('div','lchat');const log=cEl('div','clog');
  for(const c of LOBBY.chat.slice(-12)){const l=cEl('p',c.c<0?'sys':'');if(c.c>=0){const n=cEl('b','',c.n+': ');n.style.color=MPF.colors[c.c];l.append(n)}l.append(document.createTextNode(c.x));log.append(l)}
  const ci=document.createElement('input');ci.type='text';ci.maxLength=120;ci.placeholder='Say something…';ci.className='chatin';ci.dataset.k='chat';ci.value=chatVal;ci.setAttribute('aria-label','Chat message');noTypeThrough(ci);
  ci.addEventListener('keydown',e=>{if(e.key==='Enter'&&ci.value.trim()){sayChat(ci.value);ci.value=''}});
  const q=cEl('div','lquick');for(const x of QUICK){const b=cEl('button','chip',x);b.dataset.k='q'+x;b.onclick=()=>sayChat(x);q.append(b)}
  ch.append(log,ci,q);box.append(ch);
  // footer
  const ft=cEl('div','crow2');const lv=mkBtn('Leave','go alt',leaveLobby);lv.dataset.k='leave';ft.append(lv);
  if(H){const others=LOBBY.players.filter(p=>p.pid!==LOBBY.me),ok=LOBBY.code&&others.length>0&&others.every(p=>p.ready)&&(LOBBY.kind!=='duel'||LOBBY.players.length>=2);
    const go=!NET.role?mkBtn('Try again','go descend',()=>openHost(LOBBY.kind)):mkBtn(LOBBY.inRun?'Game in progress':others.length?(ok?'Start':'Waiting for everyone to be ready'):'Waiting for players','go descend',()=>{if(typeof mpStart==='function')mpStart()});go.dataset.k='start';go.disabled=!!NET.role&&(!ok||!!LOBBY.inRun);ft.append(go)}
  else if(me){const rd=mkBtn(me.ready?'Not ready':'Ready','go descend',()=>sendUp({ready:!me.ready}));rd.dataset.k='ready';ft.append(rd)}
  box.append(ft);
  el.replaceChildren(box);log.scrollTop=log.scrollHeight;
  if(keep){const f=el.querySelector(`[data-k="${CSS.escape(keep)}"]`);if(f){f.focus();if(f===ci)ci.setSelectionRange(ci.value.length,ci.value.length)}}
}
// floors the host can start from: 1 plus their checkpoints
function mpFloors(){const s=new Set([1]);if(save.cp)for(const c in save.cp)if(save.cp[c]>1&&(!save.lock||c===save.lock.cls))s.add(save.cp[c]);return[...s].sort((a,b)=>a-b)}
/* the lobby is a menu for controllers too; Esc / B leaves the join screen */
{const _pm=padMenu;padMenu=function(){const el=$('lobby');if(el&&!el.hidden&&!setOpen)return el;return _pm()}}
addEventListener('keydown',e=>{const el=$('lobby');if(!el||el.hidden||e.key!=='Escape'||setOpen)return;if(document.activeElement&&document.activeElement.tagName==='INPUT')return;e.preventDefault();e.stopImmediatePropagation();
  if(el.classList.contains('mpjoin'))el.querySelector('.crow2 .alt')?.click()},true);
// while the lobby is up, the title's own keyboard handling stands aside
{const _t=tick;tick=function(){const el=$('lobby');if(el&&!el.hidden&&titleOn){pollPad();pressed.clear();tk++;return}return _t()}}
