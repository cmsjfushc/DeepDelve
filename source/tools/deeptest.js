/* Deepdelve deep-floor test helpers (test builds only). Contact sheets: DT.sheet(shots) shows many frames at once. */
window.DT=(()=>{const errs=[];const E=s=>window.eval(s);window.addEventListener('error',e=>errs.push(e.message+' '+(e.filename||'').split('/').pop()+':'+e.lineno));
  const run=(n,f)=>{for(let i=0;i<n;i++){try{tick()}catch(e){errs.push(String(e.stack).slice(0,300));break}if(f&&f(i))return i}return n};
  const shot=(lab)=>{try{render(1)}catch(e){errs.push('render '+String(e.stack).slice(0,300))}const s=document.getElementById('c')||document.querySelector('canvas');const c=document.createElement('canvas');c.width=640;c.height=360;const x=c.getContext('2d');x.drawImage(s,0,0,640,360);x.fillStyle='#000a';x.fillRect(0,0,220,18);x.fillStyle='#fff';x.font='13px sans-serif';x.fillText(lab||'',4,13);return c};
  const sheet=(L,cols=3)=>{document.getElementById('dts')?.remove();const d=document.createElement('div');d.id='dts';d.style.cssText='position:fixed;inset:0;z-index:99999;background:#222;display:grid;gap:2px;grid-template-columns:repeat('+cols+',1fr);align-content:start;overflow:auto';for(const c of L){c.style.width='100%';d.append(c)}document.body.append(d);return L.length};
  const god=()=>{pl.hp=pl.maxHp||1e4;pl.inv=2};
  const go=(fl,cls='knight')=>{startRun(cls,fl);run(90)};
  const arena=(fl,cls='knight',skip=1)=>{startRun(cls,fl);run(5);pl.x=ARN.trig+10;pl.y=ARN.fy*TS-pl.h-2;run(4);if(skip&&bi){bi.skip=1;run(60,()=>!bi)}};
  return{errs,run,shot,sheet,god,go,arena}})();
