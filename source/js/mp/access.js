/* Deepdelve: multiplayer on touch screens and controllers (multiplayer task 14). */

/* joined players run clientTick instead of the normal tick, so the touch buttons are kept in step here too */
{const _ct=clientTick;clientTick=function(){const r=_ct.apply(this,arguments);if(tk%6===0)tovSync();return r}}

/* The lobby redraws whenever anything changes. Never swap out the box someone is typing in (that would drop the
   text and close a tablet's keyboard), and never swap a button between a finger going down and coming up. */
let lobbyPress=false,lobbyDirty=false;
addEventListener('pointerdown',e=>{const el=$('lobby');if(el&&!el.hidden&&el.contains(e.target))lobbyPress=true},true);
for(const ev of['pointerup','pointercancel'])addEventListener(ev,()=>{if(!lobbyPress)return;setTimeout(()=>{lobbyPress=false;if(lobbyDirty){lobbyDirty=false;if(LOBBY)drawLobby()}},0)},true);
{const _dl=drawLobby;drawLobby=function(){
  const el=$('lobby');if(!LOBBY||!el||el.hidden||!el.classList.contains('mplobby'))return _dl.apply(this,arguments);
  if(lobbyPress){lobbyDirty=true;return}
  const a=document.activeElement,old=el.querySelector('.lobby');
  if(!old||!a||!old.contains(a)||a.tagName!=='INPUT')return _dl.apply(this,arguments);
  // build the new lobby off to the side, then replace only the parts that don't hold the box being typed in
  const rc=el.replaceChildren;let box=null;el.replaceChildren=b=>{box=b};
  try{_dl.apply(this,arguments)}finally{delete el.replaceChildren;if(el.replaceChildren!==rc)el.replaceChildren=rc}
  if(!box)return;
  for(const s of['.ltop','.lplayers','.lset','.clog','.lquick','.crow2']){const o=old.querySelector(s),n=box.querySelector(s);if(o&&n&&!o.contains(a))o.replaceWith(n)}
  const lg=old.querySelector('.clog');if(lg)lg.scrollTop=lg.scrollHeight;
  if(document.activeElement!==a)a.focus()}}

/* controllers can't type, so the join screen offers letter buttons for the room code */
{const _sj=showJoin;showJoin=function(){
  const r=_sj.apply(this,arguments),el=$('lobby'),code=el.querySelector('.jcode'),f=el.querySelector('.jform');if(!code||!f)return r;
  const pad=cEl('div','jkeys');pad.setAttribute('aria-label','Room code letters');
  for(const c of'ABCDEFGHJKLMNPQRSTUVWXYZ'){const b=cEl('button','chip',c);b.type='button';b.onclick=()=>{if(code.value.length<5)code.value+=c;if(code.value.length===5)el.querySelector('.descend')?.focus()};pad.append(b)}
  const d=cEl('button','chip','Delete');d.type='button';d.onclick=()=>{code.value=code.value.slice(0,-1)};pad.append(d);f.after(pad);
  if(inputMode==='pad')pad.querySelector('button').focus();
  return r}}

/* B or Menu backs out of the join screen */
{const _pp=pollPad;let was=false;pollPad=function(){
  const el=$('lobby'),gp=activePad(),gb=gp?padRead(gp).b:[],b=!!(gb[1]||gb[9]),join=el&&!el.hidden&&el.classList.contains('mpjoin')&&!setOpen&&!OSK;/* with the letters up, B and Menu belong to them */
  const r=_pp.apply(this,arguments);if(b&&!was&&join)el.querySelector('.crow2 .alt')?.click();was=b;return r}}
