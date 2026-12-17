/* Deepdelve: networking transport. The only file that talks to PeerJS (js/vendor/peerjs.min.js).
   A host opens a room under a 5-letter code; clients join by code. Each link has two channels:
   - reliable, ordered ("rel"): lobby, chat, events, level data
   - unreliable, unordered ("fast"): snapshots, inputs, pings (a raw WebRTC channel with no retransmits)
   A second backend, "local", uses BroadcastChannel so several windows on one computer can play with no
   internet; it is what the test page uses. Fake latency, jitter and loss (F9 panel) apply to both. */
const NET={role:null,code:null,backend:'peer',peers:new Map(),me:null,on:{},peer:null,bc:null,timers:[],err:null};
const NETID='deepdelve2-';
const NETERR={
  timeout:'Couldn\'t connect to your friend. Both of you: reload the page and try again. If it still fails, one of you can try a phone hotspot. School and work networks often block online play.',
  missing:c=>'No game found with the code '+c+'. Check the code, and make sure your friend is still in their lobby.',
  server:'Can\'t reach the matchmaking server. Check your internet connection and try again. Online play doesn\'t work on claude.ai: use the itch.io version or a downloaded copy instead.',
  browser:'This browser can\'t do peer-to-peer play. Try a recent Chrome, Edge or Firefox.',
  lost:'Lost the connection to the host.',
};
function netEmit(ev,...a){const f=NET.on[ev];if(f)try{f(...a)}catch(e){console.error(e)}}
/* ---------- fake network conditions (test builds; F9) ---------- */
function fakeDelay(){if(typeof FAKE==='undefined'||!(FAKE.lat||FAKE.jit))return 0;return Math.max(0,FAKE.lat/2+(Math.random()*2-1)*FAKE.jit/2)}// half the round trip on the way out, half on the way in
function fakeLose(){return typeof FAKE!=='undefined'&&FAKE.loss>0&&Math.random()*100<FAKE.loss}
/* a link to one other player: same shape for both backends */
function mkLink(id,sendRaw,close){
  const L={id,name:'',ping:0,last:performance.now(),open:false,relAt:0,sendRaw,close,
    send(m,fast){L.sendS(JSON.stringify(m),fast)},
    // fake conditions apply on the way out too, so the slider is the full round trip
    sendS(s,fast){if(typeof NETSTAT!=='undefined')NETSTAT.bytesOut+=s.length;if(fast&&fakeLose())return;const d=fakeDelay();if(!d&&!(L.sendAt>performance.now())){sendRaw(s,fast);return}
      if(!fast){const at=Math.max(performance.now()+d,L.sendAt||0);L.sendAt=at;setTimeout(()=>sendRaw(s,fast),at-performance.now())}else setTimeout(()=>sendRaw(s,fast),d)},
    recv(s,fast){if(fast&&fakeLose())return;const d=fakeDelay(),go=()=>{let m;try{m=JSON.parse(s)}catch(e){return}L.last=performance.now();if(typeof NETSTAT!=='undefined')NETSTAT.bytesIn+=s.length;
        if(m.t==='pi'){L.send({t:'po',s:m.s},true);return}if(m.t==='po'){L.ping=Math.round(performance.now()-m.s);return}netEmit('msg',L,m)};
      if(!d){if(!fast&&L.relAt>performance.now())setTimeout(go,L.relAt-performance.now());else go();return}
      // the reliable channel stays in order even with fake delay
      if(!fast){const at=Math.max(performance.now()+d,L.relAt);L.relAt=at;setTimeout(go,at-performance.now())}else setTimeout(go,d)}};
  return L}
function netAddLink(L){NET.peers.set(L.id,L);L.open=true;if(typeof NETSTAT!=='undefined')NETSTAT.peers=NET.peers.size;netEmit('link',L)}
function netDropLink(L,why){if(!NET.peers.has(L.id))return;NET.peers.delete(L.id);L.open=false;try{L.close()}catch(e){}if(typeof NETSTAT!=='undefined')NETSTAT.peers=NET.peers.size;netEmit('drop',L,why)}
function netTimers(){
  netClearTimers();
  NET.timers.push(setInterval(()=>{const now=performance.now();for(const L of NET.peers.values()){L.send({t:'pi',s:now},true);if(now-L.last>MPF.timeoutMs*(L.relay?2:1))netDropLink(L,'timeout')}
    if(typeof NETSTAT!=='undefined'){let p=0;for(const L of NET.peers.values())p=Math.max(p,L.ping);NETSTAT.ping=p}},1000))}
function netClearTimers(){for(const t of NET.timers)clearInterval(t);NET.timers=[]}
function roomCode(){const A='ABCDEFGHJKLMNPQRSTUVWXYZ';let s='';for(let i=0;i<5;i++)s+=A[Math.floor(Math.random()*A.length)];return s}
/* Routes between homes. STUN finds each player's public address; TURN relays the game when two home
   routers won't talk directly (common between countries or on mobile data). PeerJS's free relay is
   tried over UDP and TCP, so a router that blocks one still has the other. */
const NETICE={iceServers:[
  {urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302','stun:stun2.l.google.com:19302']},
  {urls:'stun:stun.cloudflare.com:3478'},
  {urls:['turn:eu-0.turn.peerjs.com:3478','turn:us-0.turn.peerjs.com:3478',
         'turn:eu-0.turn.peerjs.com:3478?transport=tcp','turn:us-0.turn.peerjs.com:3478?transport=tcp'],
   username:'peerjs',credential:'peerjsp'}],sdpSemantics:'unified-plan'};
const NETOPEN=25000;// ms to set up a link: a relayed route across the world can take a while to find
const cleanCode=c=>(c||'').toUpperCase().replace(/[^A-Z]/g,'').replace(/O/g,'').slice(0,5);

/* ---------- host a room ---------- */
function netHost(backend){netLeave(true);NET.backend=backend||NET.backend;NET.role='host';NET.err=null;NET.code=roomCode();if(typeof NETSTAT!=='undefined')NETSTAT.role='host';
  if(NET.backend==='local')return localHost();
  if(typeof Peer==='undefined'){netFail(NETERR.browser);return}
  const tryOpen=n=>{const P=NET.peer=new Peer(NETID+NET.code,{debug:0,config:NETICE});
    P.on('open',()=>{NET.me=P.id;netTimers();netEmit('open',NET.code)});
    P.on('connection',c=>peerLink(c));
    P.on('error',e=>{if(e.type==='unavailable-id'&&n<4){P.destroy();NET.code=roomCode();tryOpen(n+1);return}hostErr(e)});
    P.on('disconnected',()=>{if(NET.role==='host'&&!P.destroyed)try{P.reconnect()}catch(e){}})};
  tryOpen(0)}
function hostErr(e){if(e.type==='peer-unavailable')return;// a client vanished mid-handshake; nothing to tell the host
  if(e.type==='browser-incompatible')netFail(NETERR.browser);else if(/network|server|socket/.test(e.type)&&!NET.peers.size)netFail(NETERR.server)}
/* ---------- join a room ---------- */
function netJoin(code,backend){netLeave(true);NET.backend=backend||NET.backend;NET.role='client';NET.err=null;NET.code=cleanCode(code);if(typeof NETSTAT!=='undefined')NETSTAT.role='client';
  if(NET.code.length!==5){netFail('Room codes are 5 letters.');return}
  const to=setTimeout(()=>{if(!NET.peers.size&&NET.role==='client')netFail(NETERR.timeout)},NETOPEN+4000);NET.timers.push(to);
  if(NET.backend==='local')return localJoin();
  if(typeof Peer==='undefined'){netFail(NETERR.browser);return}
  const P=NET.peer=new Peer({debug:0,config:NETICE});
  P.on('open',()=>{NET.me=P.id;const c=P.connect(NETID+NET.code,{reliable:true,serialization:'json',label:'rel'});peerLink(c)});
  P.on('error',e=>{if(e.type==='peer-unavailable')netFail(NETERR.missing(NET.code));else if(e.type==='browser-incompatible')netFail(NETERR.browser);else if(/network|server|socket/.test(e.type)&&!NET.peers.size)netFail(NETERR.server);else if(!NET.peers.size)netFail(NETERR.timeout)})}
function netFail(text){NET.err=text;const r=NET.role;netLeave(true);netEmit('error',text,r)}
/* PeerJS connection -> link, plus a raw unreliable channel on the same WebRTC connection */
function peerLink(c){
  let fast=null;const L=mkLink(c.peer,(s,f)=>{if(f&&fast&&fast.readyState==='open'){try{fast.send(s);return}catch(e){}}if(c.open)c.send(s)},()=>{try{fast&&fast.close()}catch(e){}c.close()});
  const openT=setTimeout(()=>{if(!L.open){try{c.close()}catch(e){}if(NET.role==='client')netFail(NETERR.timeout)}},NETOPEN);
  c.on('open',()=>{clearTimeout(openT);
    try{fast=c.peerConnection.createDataChannel('fast',{negotiated:true,id:7,ordered:false,maxRetransmits:0});fast.onmessage=ev=>L.recv(ev.data,true)}catch(e){fast=null}
    netAddLink(L);if(NET.role==='client')netTimers()});
  c.on('data',d=>L.recv(typeof d==='string'?d:JSON.stringify(d),false));
  c.on('close',()=>{clearTimeout(openT);netDropLink(L,'left')});
  c.on('error',()=>{netDropLink(L,'error')});
  c.on('iceStateChanged',s=>{if(s==='failed'||s==='closed')netDropLink(L,'lost')});
}
/* ---------- local backend (BroadcastChannel; same browser, several windows) ---------- */
function localHost(){const me='h-'+Math.random().toString(36).slice(2,8);NET.me=me;const bc=NET.bc=new BroadcastChannel('deepdelve-room-'+NET.code);
  bc.onmessage=ev=>{const m=ev.data;if(m.to!==me)return;
    if(m.k==='hi'){if(NET.peers.has(m.from))return;const L=mkLink(m.from,(s,f)=>bc.postMessage({to:m.from,from:me,k:'d',f:f?1:0,s}),()=>bc.postMessage({to:m.from,from:me,k:'bye'}));netAddLink(L);bc.postMessage({to:m.from,from:me,k:'ok'})}
    else if(m.k==='d'){const L=NET.peers.get(m.from);if(L)L.recv(m.s,!!m.f)}else if(m.k==='bye'){const L=NET.peers.get(m.from);if(L)netDropLink(L,'left')}};
  // a host announces itself so clients asking "who is ABCDE?" find it
  bc.postMessage({to:'*',from:me,k:'here'});netTimers();setTimeout(()=>netEmit('open',NET.code),0)}
function localJoin(){const me='c-'+Math.random().toString(36).slice(2,8);NET.me=me;const bc=NET.bc=new BroadcastChannel('deepdelve-room-'+NET.code);let host=null;
  bc.onmessage=ev=>{const m=ev.data;
    if(m.to!==me&&m.to!=='*')return;
    if(m.k==='ok'&&!host){host=m.from;const L=mkLink(host,(s,f)=>bc.postMessage({to:host,from:me,k:'d',f:f?1:0,s}),()=>bc.postMessage({to:host,from:me,k:'bye'}));netAddLink(L);netTimers()}
    else if(m.k==='d'&&m.from===host){const L=NET.peers.get(host);if(L)L.recv(m.s,!!m.f)}
    else if(m.k==='bye'&&m.from===host){const L=NET.peers.get(host);if(L)netDropLink(L,'left')}};
  // ask every window on this room's channel; only the host answers
  const ask=()=>{if(!host&&NET.role==='client'&&NET.bc===bc)bc.postMessage({to:'*',from:me,k:'who'})};
  bc.addEventListener('message',ev=>{const m=ev.data;if(m.k==='here'&&!host)ask()});
  const t=setInterval(()=>{if(host||NET.bc!==bc){clearInterval(t);return}ask()},400);ask();
  setTimeout(()=>{if(!host&&NET.role==='client'&&NET.bc===bc)netFail(NETERR.missing(NET.code))},3000)}
// the host side of "who": answer with a hello
{const _lh=localHost;localHost=function(){_lh();const bc=NET.bc,me=NET.me;bc.addEventListener('message',ev=>{const m=ev.data;if(m.k==='who')bc.postMessage({to:m.from,from:me,k:'hey'})})}}
{const _lj=localJoin;localJoin=function(){_lj();const bc=NET.bc,me=NET.me;bc.addEventListener('message',ev=>{const m=ev.data;if(m.k==='hey'&&m.to===me)bc.postMessage({to:m.from,from:me,k:'hi'})})}}
/* ---------- sending ---------- */
function netSend(L,m,fast){if(L&&L.open)L.send(m,fast)}
function netBroadcast(m,fast,except){const s=JSON.stringify(m);for(const L of NET.peers.values())if(L!==except&&L.open)L.sendS(s,fast)}
function netHostLink(){return NET.role==='client'?NET.peers.values().next().value||null:null}
/* ---------- leave: tell everyone, close everything ---------- */
function netLeave(quiet){
  for(const L of [...NET.peers.values()]){try{L.send({t:'bye'})}catch(e){}netDropLink(L,'self')}
  netClearTimers();try{NET.peer&&NET.peer.destroy()}catch(e){}try{NET.bc&&NET.bc.close()}catch(e){}
  NET.peer=null;NET.bc=null;const was=NET.role;NET.role=null;NET.me=null;if(typeof NETSTAT!=='undefined'){NETSTAT.role='off';NETSTAT.peers=0}
  if(!quiet&&was)netEmit('closed','self')}
addEventListener('pagehide',()=>{if(NET.role)netLeave(true)});
