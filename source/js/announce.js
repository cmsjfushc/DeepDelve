/* Deepdelve: public game announcements (PGA). The developer posts a short message (a row in public.announcements,
   tools/announcements.sql); every player's game shows it as a banner in the menus until it ends (7 days by default)
   or they close it. Checked when the game opens and about every 10 minutes. Off in test windows (?ns=). */
const ANN={list:[],shown:0};
const annSeen=()=>{try{return +localStorage.getItem('deepdelve-annseen')||0}catch(e){return 0}};
{const st=document.createElement('style');st.textContent='#ann{position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:60;width:min(560px,92vw);box-sizing:border-box;display:flex;gap:12px;align-items:flex-start;padding:10px 12px;background:var(--p1);border:1px solid var(--acc);border-radius:3px;box-shadow:0 10px 30px rgba(0,0,0,.55);text-align:left}#ann.warn{border-color:var(--ember)}#ann b{color:var(--acc);font-weight:500;white-space:nowrap}#ann.warn b{color:var(--ember)}#ann p{margin:0;flex:1;line-height:1.35}#ann button{flex:none}';document.head.append(st)}
function annDraw(){let el=document.getElementById('ann');const a=ANN.list.find(x=>x.id>annSeen());
  const menu=typeof mode!=='undefined'&&mode!=='play';
  if(!a||!menu||(typeof achOpen!=='undefined'&&achOpen)){if(el)el.hidden=true;return}
  if(!el){el=document.createElement('div');el.id='ann';el.setAttribute('role','status');document.body.append(el)}
  if(el.dataset.id!==String(a.id)){el.dataset.id=a.id;el.className=a.lvl==='warn'?'warn':'';
    const t=document.createElement('b'),p=document.createElement('p'),x=document.createElement('button');t.textContent=a.lvl==='warn'?'Notice':'News';p.textContent=a.msg;
    x.className='go alt';x.textContent='Close';x.onclick=()=>{try{localStorage.setItem('deepdelve-annseen',String(a.id))}catch(e){}el.hidden=true;annDraw()};
    el.replaceChildren(t,p,x)}
  el.hidden=false}
async function annLoad(){if(!glOn())return;let a;try{a=await csCall('announcements_now',{})}catch(e){return}
  if(!Array.isArray(a))return;ANN.list=a.filter(x=>x&&typeof x.id==='number'&&typeof x.msg==='string'&&x.msg.length<=300);annDraw()}
setTimeout(annLoad,2500);setInterval(()=>{if(!document.hidden)annLoad()},600000);setInterval(annDraw,700);
