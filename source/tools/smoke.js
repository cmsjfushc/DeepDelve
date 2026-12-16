/* Dev-only test helpers. Load in a test tab: await import('/tools/smoke.js') is not used; inject as a script. */
window.T=n=>{for(let i=0;i<n;i++)tick()};
/* random play for n*60 ticks across floors and classes; returns errors and floors seen */
window.SM=function(n=300,cls){const errs=[],floors=new Set(),keys=['L','R','J','A','O','S','D','F','B'];let deaths=0;
  const go=()=>{startRun(cls||pick(Object.keys(CLS)),ri(1,FINAL));pl.inv=0};
  if(titleOn)goCamp();go();
  for(let i=0;i<n*60;i++){try{
    if(i%9===0){for(const k of keys)held[k]=false;const k=pick(keys);held[k]=Math.random()<.6;if(Math.random()<.5)pressed.add(k);held[Math.random()<.7?'R':'L']=true}
    if(picking&&i%30===0)takeCard(0);
    if(mode==='dead'||mode==='win'){deaths++;go()}
    if(i%600===599&&mode==='play'&&!picking&&depth<FINAL)nextFloor();
    tick();floors.add(depth)}catch(e){errs.push(e.message+' @'+(e.stack||'').split('\n')[1]);if(errs.length>8)break}}
  for(const k of keys)held[k]=false;return{errs,floors:[...floors],deaths,mode}};
