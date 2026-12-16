/* Deepdelve controller tests (test builds only): a pretend controller. PAD.on(id,raw), PAD.tap(i), PAD.hold([i],ticks), PAD.stick(x,y), PAD.off(), PAD.rum */
window.PAD=(()=>{
  let g=null;const P={rum:[]};navigator.getGamepads=()=>g?[null,g]:[null];
  const ev=n=>{const e=new Event(n);Object.defineProperty(e,'gamepad',{value:g});return e};
  P.on=(id='DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)',raw=false)=>{
    g={id,index:1,connected:true,mapping:raw?'':'standard',axes:raw?[0,0,0,-1,-1,0,0,0,0,1.3]:[0,0,0,0],buttons:Array.from({length:raw?15:18},()=>({pressed:false,value:0})),vibrationActuator:{playEffect:(t,o)=>{P.rum.push(o);return Promise.resolve()}}};window.dispatchEvent(ev('gamepadconnected'))};
  P.off=()=>{const e=ev('gamepaddisconnected');g.connected=false;g=null;window.dispatchEvent(e)};
  P.set=(i,v)=>{g.buttons[i]={pressed:!!v,value:v?1:0}};
  P.hold=(l,n)=>{l.forEach(i=>P.set(i,1));for(let i=0;i<n;i++)tick();l.forEach(i=>P.set(i,0));tick()};
  P.tap=i=>P.hold([i],2);P.stick=(x,y,rx=0,ry=0)=>{g.axes[0]=x;g.axes[1]=y;g.axes[2]=rx;g.axes[3]=ry};P.axes=(i,v)=>{g.axes[i]=v};
  /* which controls can be reached with the D-pad, starting from each menu's first one */
  P.reach=()=>{const m=padMenu(),all=padItems(m);document.activeElement.blur();padFocus(m,0,1);const seen=new Set([document.activeElement]),q=[document.activeElement];
    while(q.length){const c=q.shift();for(const[x,y]of[[1,0],[-1,0],[0,1],[0,-1]]){c.focus();if(x&&c.type==='range')continue;padFocus(m,x,y);const n=document.activeElement;if(!seen.has(n)){seen.add(n);q.push(n)}}}
    return all.length+' controls, missed: '+all.filter(b=>!seen.has(b)).map(b=>b.textContent.slice(0,20)||b.type).join('|')};
  /* any keyboard wording left on screen? */
  P.words=()=>{const bad=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const p=n.parentElement;if(!p||p.closest('script,style')||!p.getClientRects().length)continue;const t=n.textContent;if(/\b(Esc|Enter|Space|click|keyboard|Shift|mouse)\b|\((T|P|K|E|G|H|R|Q|C)\)|1-4|Press [A-Z]\b/i.test(t))bad.push(t.slice(0,90))}return bad};
  return P})();
