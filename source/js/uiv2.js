/* Deepdelve: game-style UI pass (the look lives in the "forged UI" CSS block at the end of index.html).
   - A portrait medallion of your hero beside the health bar, with your level on a brass badge.
   - Flasks as little bottles and gold with a coin, instead of words.
   The HUD's text stays in the page for screen readers (aria-labels). */
const UIV2={por:null,pg:null,pe:null,key:''};
{const hud0=document.getElementById('hud');if(hud0&&!document.getElementById('hpor')){const d=document.createElement('div');d.id='hpor';d.setAttribute('aria-hidden','true');
  const c=document.createElement('canvas');c.width=c.height=120;const b=document.createElement('b');b.id='hlv';d.append(c,b);hud0.prepend(d);UIV2.por=c;UIV2.pg=c.getContext('2d')}}
function uiPortrait(){const p=pl;if(!p||!UIV2.pg)return;const key=p.cls+'|'+p.wep+'|'+(p.alt||'')+'|'+(p.state==='dead'?1:0);if(key===UIV2.key&&tk%30)return;UIV2.key=key;
  if(!UIV2.pe||UIV2.pe.cls!==p.cls){const e=newPlayer(p.cls);e.cape=mkChain(7,0,6,3.1);e.plume=mkChain(4,0,-2,2.3);UIV2.pe=e}
  const e=UIV2.pe,g=UIV2.pg;e.wep=p.wep;e.alt=p.alt;e.face=1;e.t++;
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,120,120);
  const gr=g.createRadialGradient(60,52,6,60,60,62);gr.addColorStop(0,'#3a3426');gr.addColorStop(1,'#14161c');g.fillStyle=gr;g.fillRect(0,0,120,120);
  try{const P=heroPose(e,0),J=rig(RIG[e.cls],P);updChain(e.cape,J.sB[0]-.6,J.sB[1]+1,-.05,.24,0);if(e.plume)updChain(e.plume,J.head[0]-1.6,J.head[1]-4,-.12,.12,0);
    g.setTransform(5.2,0,0,5.2,58,60+16*5.2);drawHero(g,e,P,0,0)}catch(err){}
  if(p.state==='dead'){g.setTransform(1,0,0,1,0,0);g.fillStyle='rgba(90,10,10,.55)';g.fillRect(0,0,120,120)}}
{const _h=hud;hud=function(){const r=_h.apply(this,arguments);try{if(!pl)return r;const p=pl;
  const lv=document.getElementById('hlv');if(lv&&lv.textContent!==String(p.lvl))lv.textContent=p.lvl;
  const f=document.getElementById('flasks');if(f){const k=p.pot+'/'+p.potMax;if(f.dataset.k!==k||!f.querySelector('.fl')&&p.potMax>0){f.dataset.k=k;f.setAttribute('aria-label',`Flasks ${p.pot} of ${p.potMax}`);f.title=`Flasks: ${p.pot} of ${p.potMax}`;
    if(p.potMax>8){const s=document.createElement('i');s.className='fl'+(p.pot>0?' on':'');const t=document.createElement('span');t.className='flc';t.textContent=p.pot+'/'+p.potMax;f.replaceChildren(s,t)}
    else f.replaceChildren(...Array.from({length:Math.max(0,p.potMax)},(_,i)=>{const s=document.createElement('i');s.className='fl'+(i<p.pot?' on':'');return s}))}}
  const gT=document.getElementById('goldT');if(gT){const t=String(p.gold);if(gT.textContent!==t){gT.dataset.k=t;gT.textContent=t;gT.setAttribute('aria-label',`Gold ${t}`);gT.title='Gold'}}
  const hp=document.getElementById('hpFill');if(hp)hp.parentElement.classList.toggle('low',p.hp<p.max*.3)}catch(e){}return r}}
{const _t=tick;tick=function(){const r=_t.apply(this,arguments);try{if(pl&&mode==='play'&&tk%2===0)uiPortrait()}catch(e){}return r}}
