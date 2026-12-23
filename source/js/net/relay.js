/* Deepdelve: the backup route for online play. When two players can't link directly (school and work networks
   block peer-to-peer play and the PeerJS relay's port), the game goes through Supabase Realtime instead: a
   websocket to the same server as the world leaderboard, which those networks usually allow.
   - A host always listens on the backup route as well, under the room code, so a friend can come either way.
   - A client tries the direct link first; if it fails, or hasn't linked after RLY_WAIT ms, it switches over.
   - Messages are batched (RLY_BATCH ms) to keep within the free plan's message limits.
   Add ?relay=1 to the address to go straight to the backup route (testing). Same message shapes as the
   local backend in transport.js: {to, from, k: who|hey|hi|ok|d|bye}. */
const RLY_WAIT=12000,RLY_BATCH=100,RLY_JOIN=10000,RLY_FORCE=/[?&]relay=1\b/.test(location.search);
let RLY=null;
function rlyClose(){const R=RLY;RLY=null;if(!R)return;clearInterval(R.hb);clearInterval(R.fl);try{rlyFlush(R)}catch(e){}setTimeout(()=>{try{R.ws.close()}catch(e){}},60)}
function rlyOpen(code,onMsg,onReady,onFail,keepMe,keepOut){rlyClose();if(typeof WebSocket==='undefined'||typeof GLB==='undefined'){onFail&&onFail();return null}
  const R={code,topic:'realtime:'+NETID+code,me:keepMe||(NET.role==='host'?'rh-':'rc-')+Math.random().toString(36).slice(2,9),ref:0,ready:false,out:keepOut||new Map(),onMsg,onFail,tx:Promise.resolve(),rx:Promise.resolve()};
  let ws;try{ws=new WebSocket(GLB.url.replace(/^http/,'ws')+'/realtime/v1/websocket?apikey='+encodeURIComponent(GLB.key)+'&vsn=1.0.0')}catch(e){onFail&&onFail();return null}
  R.ws=ws;RLY=R;
  ws.onopen=()=>{R.joinRef=String(++R.ref);ws.send(JSON.stringify({topic:R.topic,event:'phx_join',payload:{config:{broadcast:{self:false,ack:false},presence:{key:''},private:false}},ref:R.joinRef}))};
  ws.onmessage=ev=>{let m;try{m=JSON.parse(ev.data)}catch(e){return}
    if(m.event==='phx_reply'&&m.ref===R.joinRef){if(m.payload&&m.payload.status==='ok'){R.ready=true;onReady&&onReady(R)}else{onFail&&onFail();if(RLY===R)rlyClose()}return}
    if(m.event==='broadcast'&&m.payload&&m.payload.payload){const p=m.payload.payload;if(p.to===R.me||p.to==='*')try{R.onMsg(p)}catch(e){console.error(e)}}};
  ws.onerror=()=>{};
  // some networks swallow the connection and never answer: give up after RLY_JOIN ms, as if it had been refused
  R.jt=setTimeout(()=>{if(!R.ready&&RLY===R){ws.onclose=null;try{ws.close()}catch(e){}gone()}},RLY_JOIN);
  const gone=ws.onclose=()=>{const was=RLY===R;clearTimeout(R.jt);clearInterval(R.hb);clearInterval(R.fl);if(!R.ready&&!R.retry){onFail&&onFail()}if(was){RLY=null;rlyRetry(R,R.ready?0:(R.tries||0))}};
  R.hb=setInterval(()=>{if(ws.readyState===1)ws.send(JSON.stringify({topic:'phoenix',event:'heartbeat',payload:{},ref:String(++R.ref)}))},25000);
  R.fl=setInterval(()=>rlyFlush(R),RLY_BATCH);
  return R}
function rlyPost(R,o){if(!R||!R.ws||R.ws.readyState!==1)return;o.from=R.me;R.ws.send(JSON.stringify({topic:R.topic,event:'broadcast',payload:{type:'broadcast',event:'m',payload:o},ref:String(++R.ref)}))}
function rlyFlush(R){for(const[to,b]of R.out){if(!b.length)continue;R.out.set(to,[]);const j=JSON.stringify(b);
  if(!RLY_ZIP||(R.nozip&&R.nozip[to])||j.length<4000||typeof CompressionStream==='undefined'){R.tx=R.tx.then(()=>rlyPost(R,{to,k:'d',b}));continue}
  R.tx=R.tx.then(()=>rlyZip(j)).then(z=>rlyPost(R,{to,k:'z',z}),()=>rlyPost(R,{to,k:'d',b}))}}
/* gzip a batch: snapshots shrink to about a quarter, which school networks and the free plan both like */
async function rlyZip(s){const r=new Response(new Blob([s]).stream().pipeThrough(new CompressionStream('gzip')));const u=new Uint8Array(await r.arrayBuffer());let o='';for(let i=0;i<u.length;i+=8192)o+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(o)}
async function rlyUnzip(z){const bin=atob(z),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return JSON.parse(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text())}
/* a dropped websocket is opened again with the same name, and the links wait for it (up to RLY_TRIES tries) */
const RLY_TRIES=6;let RLY_ZIP=true;
function rlyRetry(R,n){if(!NET.role||NET.code!==R.code){return}const any=[...NET.peers.values()].some(L=>L.relay);if(!any&&NET.role!=='host'){rlyLost(R);return}
  if(n>=RLY_TRIES){rlyLost(R);return}
  setTimeout(()=>{if(RLY||!NET.role||NET.code!==R.code)return;const R2=rlyOpen(R.code,R.onMsg,()=>{},()=>{},R.me,R.out);if(R2){R2.retry=1;R2.tries=n+1;R2.waitOpen=R.waitOpen}else rlyRetry(R,n+1)},Math.min(4000,400*(n+1)))}
function rlyLink(R,id){const code=R.code,out=R.out;const L=mkLink(id,(s,f)=>{if(NET.code!==code)return;let q=out.get(id);if(!q)out.set(id,q=[]);if(q.length<400)q.push(f?[1,s]:[0,s])},()=>{const C=RLY;if(C&&C.code===code){rlyFlush(C);C.tx=C.tx.then(()=>rlyPost(C,{to:id,k:'bye'}))}});
  L.relay=true;return L}
function rlyDeliver(from,b){const L=NET.peers.get(from);if(!L||!L.relay||!Array.isArray(b))return;for(const x of b)if(Array.isArray(x))L.recv(x[1],!!x[0])}
function rlyData(m){const R=RLY;if(!R)return;
  if(m.k==='z')R.rx=R.rx.then(()=>rlyUnzip(m.z)).then(b=>rlyDeliver(m.from,b),()=>{});else R.rx=R.rx.then(()=>rlyDeliver(m.from,m.b))}
function rlyLost(R){for(const L of [...NET.peers.values()])if(L.relay)netDropLink(L,'lost');
  if(NET.role==='host'&&NET.code===R.code)setTimeout(()=>{if(NET.role==='host'&&!RLY&&NET.code===R.code)rlyHost()},2000)}
function rlyNote(){if(!rlyNote.done){rlyNote.done=1;setTimeout(()=>{try{toast('Connected by the backup route','Your network blocks direct play, so the game goes through our server. It may feel a little slower.')}catch(e){}},300)}}
/* ---------- host: listen on the backup route too ---------- */
function rlyHost(then,fail){const code=NET.code;
  return rlyOpen(code,m=>{const R=RLY;if(!R)return;
    if(m.k==='who')rlyPost(R,{to:m.from,k:'hey'});
    else if(m.k==='hi'){if(!m.zip)R.nozip=Object.assign(R.nozip||{},{[m.from]:1});if(!NET.peers.has(m.from)){netAddLink(rlyLink(R,m.from));rlyNote()}rlyPost(R,{to:m.from,k:'ok'})}
    else if(m.k==='d'||m.k==='z')rlyData(m);
    else if(m.k==='bye'){const L=NET.peers.get(m.from);if(L&&L.relay)netDropLink(L,'left')}},then,fail)}
/* ---------- client: join over the backup route ---------- */
function rlyJoin(){let host=null,asks=0;
  const R=rlyOpen(NET.code,m=>{if(!RLY)return;
    if(m.k==='hey'&&!host){host=m.from;rlyPost(RLY,{to:host,k:'hi',zip:typeof DecompressionStream!=='undefined'?1:0})}
    else if(m.k==='ok'&&m.from===host&&!NET.peers.has(host)){netAddLink(rlyLink(RLY,host));netTimers();rlyNote()}
    else if((m.k==='d'||m.k==='z')&&m.from===host)rlyData(m);
    else if(m.k==='bye'&&m.from===host){const L=NET.peers.get(host);if(L)netDropLink(L,'left')}},
   R=>{const ask=setInterval(()=>{if(host||RLY!==R||NET.role!=='client'){clearInterval(ask);return}
       if(++asks>9){clearInterval(ask);_rlyFail(NETERR.missing(NET.code))}else rlyPost(R,{to:'*',k:'who'})},700);rlyPost(R,{to:'*',k:'who'})},
   ()=>{if(NET.role==='client'&&!NET.peers.size)_rlyFail(NETERR.timeout)})}
let _rlyFail=t=>netFail(t);
/* ---------- wiring into transport.js ---------- */
{const _nf=netFail;_rlyFail=t=>{NET.rtry=2;_nf(t)};
  netFail=function(text){
    const netty=text===NETERR.timeout||text===NETERR.server||text===NETERR.browser||(NET.code&&text===NETERR.missing(NET.code));
    if(netty&&NET.backend!=='local'&&NET.role==='client'&&!NET.peers.size&&!NET.rtry){rlyStartClient();return}
    /* once linked, or once the backup route has taken over, the abandoned direct attempt's timers and errors must not end the game:
       only the backup route's own failure (_rlyFail) can, and it calls the original netFail directly */
    if(NET.backend!=='local'&&NET.role==='client'&&(NET.peers.size||NET.rtry===1)){typeof nlog==='function'&&nlog('ignored late '+String(text).slice(0,30));return}
    if(NET.backend!=='local'&&NET.role==='host'&&NET.peers.size&&text!==NETERR.server)return;
    if(NET.backend!=='local'&&NET.role==='host'&&!NET.peers.size&&text===NETERR.server){
      try{NET.peer&&NET.peer.destroy()}catch(e){}NET.peer=null;
      const go=()=>{if(NET.role==='host'&&!NET.opened){netTimers();netEmit('open',NET.code)}};
      if(RLY&&RLY.ready){go();return}if(RLY&&RLY.code===NET.code){RLY.waitOpen=go;return}
      rlyHost(go,()=>_nf(text));return}
    return _nf(text)}}
function rlyStartClient(){if(NET.role!=='client'||NET.peers.size||NET.rtry)return;NET.rtry=1;try{NET.peer&&NET.peer.destroy()}catch(e){}NET.peer=null;rlyJoin()}
{const _e=netEmit;netEmit=function(ev,...a){if(ev==='open'&&NET.role==='host'){NET.opened=true;if(RLY&&RLY.code!==a[0])rlyHost()}return _e(ev,...a)}}
{const _h=netHost;netHost=function(backend){NET.opened=false;NET.rtry=0;const r=_h.apply(this,arguments);
  if(NET.backend!=='local'&&NET.role==='host'){
    const slow=setTimeout(()=>{if(NET.role==='host'&&!NET.opened)netFail(NETERR.server)},RLY_WAIT),// the matchmaker never answered: open the room on the backup route alone
      end=setTimeout(()=>{if(NET.role==='host'&&!NET.opened)_rlyFail(NETERR.server)},RLY_WAIT+4000);NET.timers.push(slow,end);// neither answered: say so
    rlyHost(()=>{const R=RLY;if(R&&R.waitOpen){const f=R.waitOpen;R.waitOpen=null;f()}
    if(RLY_FORCE&&NET.role==='host'&&!NET.opened){try{NET.peer&&NET.peer.destroy()}catch(e){}NET.peer=null;netTimers();netEmit('open',NET.code)}})}
  return r}}
{const _j=netJoin;netJoin=function(code,backend){NET.rtry=0;const r=_j.apply(this,arguments);
  if(NET.backend!=='local'&&NET.role==='client'){if(RLY_FORCE)rlyStartClient();else NET.timers.push(setTimeout(()=>{if(NET.role==='client'&&!NET.peers.size)rlyStartClient()},RLY_WAIT))}
  return r}}
{const _l=netLeave;netLeave=function(){const r=_l.apply(this,arguments);rlyClose();return r}}

function relayOn(){for(const L of NET.peers.values())if(L.relay)return true;return false}
