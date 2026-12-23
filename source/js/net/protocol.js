/* Deepdelve: network protocol. Compact message formats on top of transport.js.
   Every message is a JSON object with a short type in "t".
   Reliable channel:   hi (client hello: protocol + game version, name, hero) · wel (welcome: your player id) · no (rejected: why)
                       lob (lobby state) · say (chat) · go (start) · lvl (static level) · ev (game events) · bye
   Fast channel:       s (snapshot, delta-compressed) · i (input batch with sequence numbers) · pi/po (ping)
   Snapshots: the host keeps the last few full world states by sequence number. Each client acks the newest it
   received; the next snapshot for that client only carries fields that changed since that acked state (or a full
   keyframe if it is too old). Inputs: the client sends its newest input every frame with the previous few repeated,
   so a lost packet costs nothing; the host acks the newest input it applied inside each snapshot. */
const PROTO=3;
const GAMEVER=()=>MPF.version;
/* ---------- input packets ---------- */
// the action keys a hero can hold, in a fixed order (same build on both sides)
const NKEYS=['L','R','J','D','A','O','S','F','B','W','U','H','G','E'];
function packKeys(h){let b=0;for(let i=0;i<NKEYS.length;i++)if(h[NKEYS[i]])b|=1<<i;return b}
function unpackKeys(b){const h={};for(let i=0;i<NKEYS.length;i++)if(b&(1<<i))h[NKEYS[i]]=1;return h}
// one frame of input: [seq, held bits, pressed bits, aim x*100, aim y*100]
function packInput(seq,held,pressed,aim){let pb=0;for(let i=0;i<NKEYS.length;i++)if(pressed.has(NKEYS[i]))pb|=1<<i;
  return aim?[seq,packKeys(held),pb,Math.round(aim.x*100),Math.round(aim.y*100)]:[seq,packKeys(held),pb]}
function unpackInput(a){const pr=new Set();for(let i=0;i<NKEYS.length;i++)if(a[2]&(1<<i))pr.add(NKEYS[i]);return{seq:a[0],held:unpackKeys(a[1]),pressed:pr,aim:a.length>3?{x:a[3]/100,y:a[4]/100}:null}}
/* ---------- generic state flattening ---------- */
// numbers are rounded to 2 decimals; strings, booleans and null pass; short number arrays pass; everything else is skipped
const NSKIP=new Set(['hit','hitSet','cape','plume','px','py','inp','P','tgtT','tgtP','rig','pose','trail','pe','buf','hits','seen','lastHit','st0','own','tmb','ranks','safe','bld']);
// a small plain object: a few fields, all of them numbers, strings or booleans (entity references are skipped)
function smallObj(x){if(!x||typeof x!=='object'||Array.isArray(x)||Object.getPrototypeOf(x)!==Object.prototype)return false;let n=0;for(const k in x){const t=typeof x[k];if(++n>14||!(t==='number'||t==='string'||t==='boolean'||x[k]===null))return false}return true}
function flat(o,keep){const r={};for(const k in o){if(NSKIP.has(k)&&!(keep&&keep.has(k)))continue;const v=o[k],t=typeof v;
    if(t==='number')r[k]=Number.isFinite(v)?Math.round(v*100)/100:0;else if(t==='string'||t==='boolean'||v===null)r[k]=v;
    else if(Array.isArray(v)&&v.length<=24){if(v.every(x=>typeof x==='number'))r[k]=v.map(x=>Math.round(x*100)/100);else if(v.every(smallObj))r[k]=v.map(x=>flat(x))}
    else if(t==='object'&&smallObj(v)&&!(v instanceof Set)&&!(v instanceof Map))r[k]=flat(v)}
  return r}
/* ---------- deltas ---------- */
// state: {id: {field: value}}; returns {u:{id:{changed fields}}, r:[removed ids]} or null if nothing changed
function diffState(base,cur){const u={},r=[];let n=0;
  for(const id in cur){const a=cur[id],b=base&&base[id];if(!b){u[id]=a;n++;continue}let d=null;
    for(const k in a){const x=a[k],y=b[k];if(x===y)continue;if(x&&y&&typeof x==='object'&&typeof y==='object'&&JSON.stringify(x)===JSON.stringify(y))continue;(d=d||{})[k]=x}
    for(const k in b)if(!(k in a)){(d=d||{})[k]=null}
    if(d){u[id]=d;n++}}
  if(base)for(const id in base)if(!(id in cur)){r.push(id);n++}
  return n?{u,r}:null}
function applyDiff(base,d){const out={};if(base)for(const id in base)out[id]={...base[id]};
  if(!d)return out;for(const id of d.r||[])delete out[id];
  for(const id in d.u){const c=d.u[id],o=out[id]||(out[id]={});for(const k in c){if(c[k]===null&&!(k in (o)))continue;if(c[k]===null)delete o[k];else o[k]=c[k]}}
  return out}
/* host side: a ring of recent full states, and per-client snapshot building */
const SNAPRING=64;
function mkSnapHost(){return{seq:0,ring:new Map()}}
function snapFor(H,L,state,extra){
  const acked=L.ackSnap,base=acked!=null&&H.seq-acked<SNAPRING&&H.ring.get(acked),key=!base||(H.seq-(L.lastKey||0))>=MPF.keyframeEvery*3;
  const m={t:'s',q:H.seq,ai:L.lastInp||0};
  if(key){m.k=1;m.u=state;L.lastKey=H.seq}else{m.b=acked;const d=diffState(base,state);if(d){if(Object.keys(d.u).length)m.u=d.u;if(d.r.length)m.r=d.r}}
  if(extra)Object.assign(m,extra);return m}
function snapPush(H,state){H.seq++;H.ring.set(H.seq,state);H.ring.delete(H.seq-SNAPRING)}
/* client side: rebuild full states from keyframes and deltas */
function mkSnapClient(){return{states:new Map(),newest:0}}
function snapRecv(C,m){let base=null;if(!m.k){base=C.states.get(m.b);if(!base)return null}// the base is gone: wait for the next keyframe
  const st=m.k?applyDiff(null,{u:m.u}):applyDiff(base,{u:m.u||{},r:m.r||[]});
  C.states.set(m.q,st);for(const q of C.states.keys())if(q<m.q-SNAPRING)C.states.delete(q);
  if(m.q>C.newest)C.newest=m.q;return st}
/* ---------- handshake checks ---------- */
function helloCheck(m,full,started){
  if(m.p!==PROTO||m.v!==GAMEVER())return{t:'no',why:'version',v:GAMEVER()};
  if(full)return{t:'no',why:'full'};
  return null}
function rejectText(m){
  if(m.why==='version')return'Your friend has a different version of Deepdelve (theirs: v'+m.v+', yours: v'+GAMEVER()+'). Both of you should reload the page to get the newest version.';
  if(m.why==='full')return'That room is full (4 players).';
  if(m.why==='kicked')return'The host removed you from the room.';
  if(m.why==='started')return'That game has already started. Ask the host to return to the lobby.';
  return'The host turned down the connection.'}
