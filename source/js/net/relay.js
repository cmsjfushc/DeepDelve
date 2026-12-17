/* Deepdelve: the backup route for online play. When two players can't link directly (school and work networks
   block peer-to-peer play and the PeerJS relay's port), the game goes through Supabase Realtime instead: a
   websocket to the same server as the world leaderboard, which those networks usually allow.
   - A host always listens on the backup route as well, under the room code, so a friend can come either way.
   - A client tries the direct link first; if it fails, or hasn't linked after RLY_WAIT ms, it switches over.
   - Messages are batched (RLY_BATCH ms) to keep within the free plan's message limits.
   Add ?relay=1 to the address to go straight to the backup route (testing). Same message shapes as the
   local backend in transport.js: {to, from, k: who|hey|hi|ok|d|bye}. */
const RLY_WAIT=12000,RLY_BATCH=100,RLY_FORCE=/[?&]relay=1\b/.test(location.search);
let RLY=null;
function rlyClose(){const R=RLY;RLY=null;if(!R)return;clearInterval(R.hb);clearInterval(R.fl);try{rlyFlush(R)}catch(e){}setTimeout(()=>{try{R.ws.close()}catch(e){}},60)}
function rlyOpen(code,onMsg,onReady,onFail){rlyClose();if(typeof WebSocket==='undefined'||typeof GLB==='undefined'){onFail&&onFail();return null}
  const R={code,topic:'realtime:'+NETID+code,me:(NET.role==='host'?'rh-':'rc-')+Math.random().toString(36).slice(2,9),ref:0,ready:false,out:new Map(),onMsg};
  let ws;try{ws=new WebSocket(GLB.url.replace(/^http/,'ws')+'/realtime/v1/websocket?apikey='+encodeURIComponent(GLB.key)+'&vsn=1.0.0')}catch(e){onFail&&onFail();return null}
  R.ws=ws;RLY=R;
  ws.onopen=()=>{R.joinRef=String(++R.ref);ws.send(JSON.stringify({topic:R.topic,event:'phx_join',payload:{config:{broadcast:{self:false,ack:false},presence:{key:''},private:false}},ref:R.joinRef}))};
  ws.onmessage=ev=>{let m;try{m=JSON.parse(ev.data)}catch(e){return}
    if(m.event==='phx_reply'&&m.ref===R.joinRef){if(m.payload&&m.payload.status==='ok'){R.ready=true;onReady&&onReady(R)}else{onFail&&onFail();if(RLY===R)rlyClose()}return}
    if(m.event==='broadcast'&&m.payload&&m.payload.payload){const p=m.payload.payload;if(p.to===R.me||p.to==='*')try{R.onMsg(p)}catch(e){console.error(e)}}};
  ws.onerror=()=>{};
  ws.onclose=()=>{const was=RLY===R;clearInterval(R.hb);clearInterval(R.fl);if(!R.ready){onFail&&onFail()}if(was){RLY=null;rlyLost(R)}};
  R.hb=setInterval(()=>{if(ws.readyState===1)ws.send(JSON.stringify({topic:'phoenix',event:'heartbeat',payload:{},ref:String(++R.ref)}))},25000);
  R.fl=setInterval(()=>rlyFlush(R),RLY_BATCH);
  return R}
function rlyPost(R,o){if(!R||!R.ws||R.ws.readyState!==1)return;o.from=R.me;R.ws.send(JSON.stringify({topic:R.topic,event:'broadcast',payload:{type:'broadcast',event:'m',payload:o},ref:String(++R.ref)}))}
function rlyFlush(R){for(const[to,b]of R.out){if(!b.length)continue;rlyPost(R,{to,k:'d',b});R.out.set(to,[])}}
function rlyLink(R,id){const L=mkLink(id,(s,f)=>{if(RLY!==R)return;let q=R.out.get(id);if(!q)R.out.set(id,q=[]);q.push(f?[1,s]:[0,s])},()=>{if(RLY===R){rlyFlush(R);rlyPost(R,{to:id,k:'bye'})}});
  L.relay=true;return L}
function rlyData(m){const L=NET.peers.get(m.from);if(!L||!L.relay||!Array.isArray(m.b))return;for(const x of m.b)if(Array.isArray(x))L.recv(x[1],!!x[0])}
function rlyLost(R){for(const L of [...NET.peers.values()])if(L.relay)netDropLink(L,'lost');
  if(NET.role==='host'&&NET.code===R.code)setTimeout(()=>{if(NET.role==='host'&&!RLY&&NET.code===R.code)rlyHost()},2000)}
function rlyNote(){if(!rlyNote.done){rlyNote.done=1;setTimeout(()=>{try{toast('Connected by the backup route','Your network blocks direct play, so the game goes through our server. It may feel a little slower.')}catch(e){}},300)}}
/* ---------- host: listen on the backup route too ---------- */
function rlyHost(then,fail){const code=NET.code;
  return rlyOpen(code,m=>{const R=RLY;if(!R)return;
    if(m.k==='who')rlyPost(R,{to:m.from,k:'hey'});
    else if(m.k==='hi'){if(!NET.peers.has(m.from)){netAddLink(rlyLink(R,m.from));rlyNote()}rlyPost(R,{to:m.from,k:'ok'})}
    else if(m.k==='d')rlyData(m);
    else if(m.k==='bye'){const L=NET.peers.get(m.from);if(L&&L.relay)netDropLink(L,'left')}},then,fail)}
/* ---------- client: join over the backup route ---------- */
function rlyJoin(){let host=null,asks=0;
  const R=rlyOpen(NET.code,m=>{if(!RLY)return;
    if(m.k==='hey'&&!host){host=m.from;rlyPost(RLY,{to:host,k:'hi'})}
    else if(m.k==='ok'&&m.from===host&&!NET.peers.has(host)){netAddLink(rlyLink(RLY,host));netTimers();rlyNote()}
    else if(m.k==='d'&&m.from===host)rlyData(m);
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
    if(NET.backend!=='local'&&NET.role==='client'&&NET.rtry===1&&!NET.peers.size&&text!==NETERR.missing(NET.code)&&RLY)return;// the backup route is still trying
    if(NET.backend!=='local'&&NET.role==='host'&&!NET.peers.size&&text===NETERR.server){
      try{NET.peer&&NET.peer.destroy()}catch(e){}NET.peer=null;
      const go=()=>{if(NET.role==='host'&&!NET.opened){netTimers();netEmit('open',NET.code)}};
      if(RLY&&RLY.ready){go();return}if(RLY&&RLY.code===NET.code){RLY.waitOpen=go;return}
      rlyHost(go,()=>_nf(text));return}
    return _nf(text)}}
function rlyStartClient(){if(NET.role!=='client'||NET.peers.size||NET.rtry)return;NET.rtry=1;try{NET.peer&&NET.peer.destroy()}catch(e){}NET.peer=null;rlyJoin()}
{const _e=netEmit;netEmit=function(ev,...a){if(ev==='open'&&NET.role==='host'){NET.opened=true;if(RLY&&RLY.code!==a[0])rlyHost()}return _e(ev,...a)}}
{const _h=netHost;netHost=function(backend){NET.opened=false;NET.rtry=0;const r=_h.apply(this,arguments);
  if(NET.backend!=='local'&&NET.role==='host'){rlyHost(()=>{const R=RLY;if(R&&R.waitOpen){const f=R.waitOpen;R.waitOpen=null;f()}
    if(RLY_FORCE&&NET.role==='host'&&!NET.opened){try{NET.peer&&NET.peer.destroy()}catch(e){}NET.peer=null;netTimers();netEmit('open',NET.code)}})}
  return r}}
{const _j=netJoin;netJoin=function(code,backend){NET.rtry=0;const r=_j.apply(this,arguments);
  if(NET.backend!=='local'&&NET.role==='client'){if(RLY_FORCE)rlyStartClient();else NET.timers.push(setTimeout(()=>{if(NET.role==='client'&&!NET.peers.size)rlyStartClient()},RLY_WAIT))}
  return r}}
{const _l=netLeave;netLeave=function(){const r=_l.apply(this,arguments);rlyClose();return r}}
