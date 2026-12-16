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
    if(inf||cur)bs.append(mkBtn('Download','go alt',()=>downloadSlot(n)));
    {const lb=mkBtn('Load file','go alt',()=>{if(inf&&!lb.dataset.arm){lb.dataset.arm=1;lb.textContent='Replace this slot? Press again';lb.classList.add('arm');setTimeout(()=>{if(lb.isConnected){delete lb.dataset.arm;lb.textContent='Load file';lb.classList.remove('arm')}},4000);return}pickSaveFile(n)});bs.append(lb)}
    if(inf||cur){const rb=mkBtn('Reset','go alt danger',()=>{if(rb.dataset.arm){wipeSlot(n);return}rb.dataset.arm=1;rb.textContent='Erase everything? Press again';rb.classList.add('arm');setTimeout(()=>{if(rb.isConnected){delete rb.dataset.arm;rb.textContent='Reset';rb.classList.remove('arm')}},4000)});bs.append(rb)}
    r.append(tx,bs);g.append(r)}
  const p=document.createElement('p');p.className='thint';p.textContent='Download saves a slot as a file. Load file puts that file into a slot, so your progress moves between the website and itch.io. Reset erases that slot\'s gold, gear, levels, skills, checkpoints, achievements and daily scores. It cannot be undone. Settings and key bindings are shared by all slots.';
  box.append(h,g,p);$('achs').replaceChildren(box);$('achs').hidden=false;cl.focus()}
/* ---------- save files: download a slot, or load one into a slot (moves progress between the website and itch.io) ---------- */
const SAVEFILE_MAX=2e6;
function slotData(n){if(n===SLOT){syncPl&&pl&&syncPl();return{save:JSON.parse(JSON.stringify(save)),best}}
  let s=null,b=0;try{s=JSON.parse(localStorage.getItem(slotKey(n)))}catch(e){}try{b=+localStorage.getItem(bestKey(n))||0}catch(e){}return{save:s,best:b}}
function downloadSlot(n){const d=slotData(n);if(!d.save||typeof d.save!=='object'||!d.save.cls){toast('Nothing to download','That slot is empty.');return}
  const file={game:'deepdelve',kind:'save',format:1,version:DD_VERSION,made:new Date().toISOString(),best:d.best||0,save:d.save};
  const name='deepdelve-save-slot'+n+'-'+new Date().toISOString().slice(0,10)+'.json';
  try{const url=URL.createObjectURL(new Blob([JSON.stringify(file)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
    toast('Save downloaded',name)}catch(e){toast('Couldn\'t download the save','Your browser blocked the download.')}}
/* read a save file's text; returns {save,best} or an error message */
function readSaveFile(txt){let f;try{f=JSON.parse(txt)}catch(e){return'That isn\'t a Deepdelve save file.'}
  if(!f||typeof f!=='object'||f.game!=='deepdelve'||f.kind!=='save')return'That isn\'t a Deepdelve save file.';
  const s=f.save;if(!s||typeof s!=='object'||Array.isArray(s)||!s.cls||typeof s.cls!=='object')return'That save file is damaged.';
  if(!(+f.format<=1))return'That save is from a newer version of Deepdelve. Update the game first.';
  const b=Math.max(0,Math.min(99,Math.floor(+f.best||0)));return{save:s,best:b}}
function loadSaveInto(n,txt){const r=readSaveFile(txt);if(typeof r==='string'){toast('Couldn\'t load the save',r);return false}
  r.save.t=Date.now();// a loaded file counts as the newest copy of this slot (cloud saves)
  try{localStorage.setItem(slotKey(n),JSON.stringify(r.save));localStorage.setItem(bestKey(n),r.best)}catch(e){toast('Couldn\'t load the save','There is no room to store it in this browser.');return false}
  if(typeof csDirty==='function')csDirty(n);
  if(n===SLOT){location.reload();return true}
  toast('Save loaded into slot '+n,'Press Load on that slot to play it.');openSaves();return true}
function pickSaveFile(n){const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.style.display='none';
  i.onchange=async()=>{const f=i.files&&i.files[0];i.remove();if(!f)return;if(f.size>SAVEFILE_MAX){toast('Couldn\'t load the save','That file is too big to be a Deepdelve save.');return}
    let t='';try{t=await f.text()}catch(e){toast('Couldn\'t load the save','The file couldn\'t be read.');return}loadSaveInto(n,t)};
  document.body.append(i);i.click()}
