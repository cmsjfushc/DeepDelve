/* Deepdelve: multiplayer dev panel (test builds only: #dbg in the address, or ?ns=).
   F9 shows ping, snapshot rate, bandwidth and prediction corrections, plus fake latency, jitter and packet
   loss that the transport applies to everything it sends. */
const NETSTAT={ping:0,snapIn:0,snapRate:0,bytesIn:0,bytesOut:0,bpsIn:0,bpsOut:0,corr:0,corrBig:0,lastSnap:0,role:'off',peers:0};
const FAKE={lat:0,jit:0,loss:0};
try{Object.assign(FAKE,JSON.parse(sessionStorage.getItem('dd-fake')||'{}'))}catch(e){}
{let el=null,last=performance.now(),acc={s:0,i:0,o:0};
 function devRow(lab,key,max,unit){const r=document.createElement('label');r.style.cssText='display:grid;grid-template-columns:70px 1fr 46px;gap:6px;align-items:center';
   const s=document.createElement('input');s.type='range';s.min=0;s.max=max;s.value=FAKE[key];const v=document.createElement('b');v.textContent=FAKE[key]+unit;
   s.oninput=()=>{FAKE[key]=+s.value;v.textContent=s.value+unit;try{sessionStorage.setItem('dd-fake',JSON.stringify(FAKE))}catch(e){}};r.append(lab,s,v);return r}
 function devPanel(){if(el){el.hidden=!el.hidden;return}
   el=document.createElement('div');el.id='netdev';el.style.cssText='position:absolute;right:8px;bottom:8px;z-index:80;width:250px;padding:8px 10px;background:rgba(10,8,7,.92);border:1px solid #40372f;color:#ebe3d4;font:12px/1.4 ui-monospace,monospace;display:grid;gap:4px';
   const st=document.createElement('pre');st.id='netdevS';st.style.cssText='margin:0;white-space:pre-wrap';
   el.append(st,devRow('latency','lat',400,'ms'),devRow('jitter','jit',100,'ms'),devRow('loss','loss',20,'%'));
   ($('stage')||document.body).append(el)}
 addEventListener('keydown',e=>{if(e.key==='F9'&&DEVBUILD){e.preventDefault();devPanel()}});
 setInterval(()=>{const now=performance.now(),dt=(now-last)/1000;last=now;
   NETSTAT.snapRate=Math.round((NETSTAT.snapIn-acc.s)/dt);NETSTAT.bpsIn=Math.round((NETSTAT.bytesIn-acc.i)/dt);NETSTAT.bpsOut=Math.round((NETSTAT.bytesOut-acc.o)/dt);
   acc={s:NETSTAT.snapIn,i:NETSTAT.bytesIn,o:NETSTAT.bytesOut};
   if(el&&!el.hidden)$('netdevS').textContent=`role ${NETSTAT.role}  peers ${NETSTAT.peers}\nping ${NETSTAT.ping} ms\nsnapshots ${NETSTAT.snapRate}/s\nin ${(NETSTAT.bpsIn/1024).toFixed(1)} KB/s  out ${(NETSTAT.bpsOut/1024).toFixed(1)} KB/s\ncorrections ${NETSTAT.corr} (snaps ${NETSTAT.corrBig})`},500)}
