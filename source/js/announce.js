/* Deepdelve: public game announcements (PGA). The developer posts a short message (a row in public.announcements,
   tools/announcements.sql); every player's game shows it as a banner in the menus until it ends (7 days by default)
   or they close it. Checked when the game opens and about every 10 minutes. Off in test windows (?ns=). */
const ANN={list:[],shown:0,seen:0};
/* closed ones are also kept in memory: where the browser blocks storage, Close used to do nothing (the banner came straight back) */
const annSeen=()=>{let n=0;try{n=+localStorage.getItem('deepdelve-annseen')||0}catch(e){}return Math.max(n,ANN.seen||0)};
{const st=document.createElement('style');st.textContent='#ann{position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:9999;pointer-events:auto;width:min(560px,92vw);box-sizing:border-box;display:flex;gap:12px;align-items:flex-start;padding:10px 12px;background:var(--p1);border:1px solid var(--acc);border-radius:3px;box-shadow:0 10px 30px rgba(0,0,0,.55);text-align:left}#ann[hidden],#annt[hidden]{display:none!important}#ann.warn{border-color:var(--ember)}#ann b{color:var(--acc);font-weight:500;white-space:nowrap}#ann.warn b{color:var(--ember)}#ann p{margin:0;flex:1;line-height:1.35}#ann button{flex:none}';document.head.append(st)}
/* `hidden` alone never took the banner off the screen (its own display:flex won), so closing removes it from the page.
   Test this by what can be seen, not by el.hidden. */
/* belt and braces: a press or tap anywhere on the banner, or Escape, closes it, even if its button is covered or the page is lagging */
function annShut(){const el=document.getElementById('ann');if(!el||el.hidden)return false;const id=+el.dataset.id||0;ANN.seen=Math.max(annSeen(),id);try{localStorage.setItem('deepdelve-annseen',String(ANN.seen))}catch(e){}el.remove();ANN.shutAt=Date.now();return true}
/* the rest of that same tap must not press the button that was under the banner */
for(const k of['pointerup','mousedown','mouseup','click','touchend'])addEventListener(k,ev=>{if(ANN.shutAt&&Date.now()-ANN.shutAt<450){ev.stopImmediatePropagation();if(ev.cancelable)ev.preventDefault()}},true);
addEventListener('pointerdown',ev=>{const el=document.getElementById('ann');if(el&&!el.hidden&&ev.target&&el.contains(ev.target)){annShut();ev.stopPropagation()}},true);
addEventListener('keydown',ev=>{if(ev.key==='Escape'&&annShut())ev.stopPropagation()},true);
function annDraw(){let el=document.getElementById('ann');/* only the newest: closing it closes the older ones too */const n0=annSeen(),a=ANN.list.filter(x=>x.id>n0).sort((x,y)=>y.id-x.id)[0];
  /* a banner left open for 15 seconds closes itself, so a slow or stuck screen can never be held hostage by it */
  if(a&&ANN.at&&el&&el.dataset.id===String(a.id)&&!el.hidden&&Date.now()-ANN.at>15000){annShut();return}
  const menu=typeof mode!=='undefined'&&mode!=='play';
  if(!a||!menu||(typeof achOpen!=='undefined'&&achOpen)){if(el)el.hidden=true;return}
  if(!el){el=document.createElement('div');el.id='ann';el.setAttribute('role','status');document.body.append(el)}
  if(el.dataset.id!==String(a.id)){el.dataset.id=a.id;el.className=a.lvl==='warn'?'warn':'';
    const t=document.createElement('b'),p=document.createElement('p'),x=document.createElement('button');t.textContent=a.lvl==='warn'?'Notice':'News';p.textContent=a.msg;
    x.className='go alt';live(x,()=>'Close'+kx(typeof onPad==='function'&&onPad()?padName(1):''));const shut=annShut;
    x.onpointerdown=ev=>{ev.preventDefault();shut()};x.onclick=shut;x.onkeydown=ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();shut()}};ANN.at=Date.now();
    el.replaceChildren(t,p,x)}
  el.hidden=false}
async function annLoad(){if(!glOn())return;let a;try{a=await csCall('announcements_now',{})}catch(e){return}
  if(!Array.isArray(a))return;ANN.list=a.filter(x=>x&&typeof x.id==='number'&&typeof x.msg==='string'&&x.msg.length<=300);annDraw()}
setTimeout(annLoad,2500);setInterval(()=>{if(!document.hidden)annLoad()},600000);setInterval(annDraw,700);

/* ---------- temporary announcements (/tempannounce): a few seconds, shown at once, in menus and in a run ----------
   While the game is open and visible it listens on the public Realtime channel 'deepdelve-news'. A message there is only
   a ping: the game then asks the database (temp_announcement) for the words, so a fake ping can't put text on screen.
   School networks that block websockets just never get the ping. */
const ANT={ws:null,tries:0,hb:0,shown:0,last:0,hide:0};
{const st=document.createElement('style');st.textContent='#annt{position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:70;width:min(560px,92vw);box-sizing:border-box;padding:10px 14px;background:var(--p1);border:1px solid var(--acc);border-radius:3px;box-shadow:0 10px 30px rgba(0,0,0,.55);text-align:left;pointer-events:none}#annt b{color:var(--acc);font-weight:500;margin-right:10px}#annt span{line-height:1.35}';document.head.append(st)}
async function antPing(){const now=Date.now();if(now-ANT.last<1500)return;ANT.last=now;let a;try{a=await csCall('temp_announcement',{})}catch(e){return}
  if(!a||typeof a.msg!=='string'||a.id===ANT.shown||a.msg.length>300)return;ANT.shown=a.id;
  let el=document.getElementById('annt');if(!el){el=document.createElement('div');el.id='annt';el.setAttribute('role','status');document.body.append(el)}
  const t=document.createElement('b'),s=document.createElement('span');t.textContent='Heads up';s.textContent=a.msg;el.replaceChildren(t,s);el.hidden=false;
  clearTimeout(ANT.hide);ANT.hide=setTimeout(()=>{el.hidden=true},Math.min(15,Math.max(3,+a.secs||10))*1000)}
function antOpen(){if(!glOn()||typeof WebSocket==='undefined'||typeof GLB==='undefined'||ANT.ws||document.hidden)return;
  let ws;try{ws=new WebSocket(GLB.url.replace(/^http/,'ws')+'/realtime/v1/websocket?apikey='+encodeURIComponent(GLB.key)+'&vsn=1.0.0')}catch(e){return}
  ANT.ws=ws;const topic='realtime:deepdelve-news';let ref=0;
  ws.onopen=()=>{ws.send(JSON.stringify({topic,event:'phx_join',payload:{config:{broadcast:{self:false,ack:false},presence:{key:''},private:false}},ref:String(++ref)}));
    ANT.hb=setInterval(()=>{if(ws.readyState===1)ws.send(JSON.stringify({topic:'phoenix',event:'heartbeat',payload:{},ref:String(++ref)}))},25000)};
  ws.onmessage=ev=>{let m;try{m=JSON.parse(ev.data)}catch(e){return}
    if(m.event==='phx_reply'&&m.payload&&m.payload.status==='ok')ANT.tries=0;if(m.event==='broadcast')antPing()};
  ws.onerror=()=>{};
  ws.onclose=()=>{clearInterval(ANT.hb);if(ANT.ws===ws)ANT.ws=null;if(document.hidden)return;ANT.tries++;setTimeout(antOpen,Math.min(300000,4000*2**Math.min(ANT.tries,6)))}}
/* closed a minute after the tab is hidden (so a forgotten tab costs nothing), opened again when it is shown */
let antHideT=0;document.addEventListener('visibilitychange',()=>{clearTimeout(antHideT);
  if(document.hidden)antHideT=setTimeout(()=>{if(document.hidden&&ANT.ws){const w=ANT.ws;ANT.ws=null;try{w.close()}catch(e){}}},60000);
  else{ANT.tries=0;antOpen()}});
setTimeout(antOpen,3500);
