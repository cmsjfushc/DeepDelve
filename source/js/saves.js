/* ---------- save slots: switch between three saves, or wipe one ---------- */
function slotInfo(n){let s=null;try{s=JSON.parse(localStorage.getItem(slotKey(n)))}catch(e){}
  if(!s||typeof s!=='object'||!s.cls)return null;
  const lv=Object.values(s.cls).map(c=>c&&c.lvl||1),top=Object.entries(s.cls).sort((a,b)=>(b[1].lvl||1)-(a[1].lvl||1))[0];
  let bst=0;try{bst=+localStorage.getItem(bestKey(n))||0}catch(e){}
  return{gold:s.gold||0,runs:s.runs||0,lvl:Math.max(...lv,1),hero:top&&CLS[top[0]]?CLS[top[0]].name:'',ach:s.ach?Object.keys(s.ach).length:0,best:bst}}
function useSlot(n){try{localStorage.setItem('deepdelve-slot',n)}catch(e){}location.reload()}
function wipeSlot(n){try{localStorage.removeItem(slotKey(n));localStorage.removeItem(bestKey(n))}catch(e){}
  if(n===SLOT)location.reload();else openSaves()}
function openSaves(){achOpen=true;const box=document.createElement('div');box.className='abox';
  const h=document.createElement('div');h.className='thead';const t=document.createElement('h2');t.textContent='Save slots';const s=document.createElement('span');s.textContent='Playing on slot '+SLOT;
  const cl=document.createElement('button');cl.className='go';live(cl,()=>'Close ('+(onPad()?backKey():kp('P'))+')');cl.onclick=closeAch;h.append(t,s,cl);
  const g=document.createElement('div');g.className='slots';
  for(const n of[1,2,3]){const inf=slotInfo(n),cur=n===SLOT,r=document.createElement('div');r.className='slot'+(cur?' cur':'');
    const nm=document.createElement('b');nm.textContent='Slot '+n+(cur?' · current':'');
    const d=document.createElement('small');d.textContent=inf?`${inf.hero} level ${inf.lvl} · ${inf.gold} gold · ${inf.runs} runs · deepest floor ${inf.best||1} · ${inf.ach}/${ACH.length} achievements`:'Empty — starts a fresh game';
    const tx=document.createElement('div');tx.append(nm,d);
    const bs=document.createElement('div');bs.className='sbtns';
    if(!cur)bs.append(mkBtn(inf?'Load':'Start new','go',()=>useSlot(n)));
    if(inf||cur){const rb=mkBtn('Reset','go alt danger',()=>{if(rb.dataset.arm){wipeSlot(n);return}rb.dataset.arm=1;rb.textContent='Erase everything? Press again';rb.classList.add('arm');setTimeout(()=>{if(rb.isConnected){delete rb.dataset.arm;rb.textContent='Reset';rb.classList.remove('arm')}},4000)});bs.append(rb)}
    r.append(tx,bs);g.append(r)}
  const p=document.createElement('p');p.className='thint';p.textContent='Reset erases that slot\'s gold, gear, levels, skills, checkpoints, achievements and daily scores. It cannot be undone. Settings and key bindings are shared by all slots.';
  box.append(h,g,p);$('achs').replaceChildren(box);$('achs').hidden=false;cl.focus()}