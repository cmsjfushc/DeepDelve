/* Deepdelve: more co-op fixes, from player reports.
   - The host's shop (or event window) no longer freezes everyone: in co-op the world keeps running while the host shops,
     the host stands still and can't be hurt. */
const coopOthers=()=>isHost()&&PLAYERS.filter(p=>!p.gone).length>1;
{const _t=tick;tick=function(){
  if(!((shopOpen||evOpen)&&coopOthers()&&mode==='play'))return _t();
  pollPad();// the controller moves through the shop
  if(pressed.has('P')||shopOpen&&!MER){closeShop();closeEv();pressed.delete('P')}
  for(const k in held)held[k]=false;pressed.clear();
  if(!shopOpen&&!evOpen)return _t();
  const pp=pollPad,ev=evOpen;shopOpen=evOpen=false;pollPad=()=>{};
  const me=PLAYERS[0];if(me){me.idle=0;me.away=0}// shopping is not being away: the host is not carried off to the others
  try{if(pl&&pl.state!=='dead'){pl.inv=Math.max(pl.inv||0,2);pl.vx=0}return _t()}
  finally{if(me){me.idle=0;me.away=0}pollPad=pp;shopOpen=!$('pick').hidden&&!!$('pick').querySelector('.mshop');evOpen=ev&&!$('pick').hidden&&!!$('pick').querySelector('.evbox');for(const k in held)held[k]=false}}}
/* - Leaving: a guest can leave a run from the pause menu and the others keep playing; the host's Abandon ends the
     run for everyone; after a run anyone can leave multiplayer straight away (not only "Back to the lobby"). */
function mpGuestLeave(){paused=false;$('pause').hidden=true;LOBBY=null;netLeave(true);mpEndOnline();closeLobbyEl();showTitle();
  toast('You left the game','Your progress from the run is saved. Your friends play on.');if(typeof saveGame==='function')saveGame()}
let mpLeaveArm=false;
{const _bp=buildPause;buildPause=function(){_bp();if(!(isClient()||coopOthers())||mode!=='play')return;
  const pm=$('pause'),d=pm.querySelector('.danger');if(!d)return;
  const guest=isClient(),b=mkBtn(mpLeaveArm?(guest?'Leave? Press again':'End it for everyone? Press again'):(guest?'Leave game':'End the run for everyone'),d.className,()=>{
    if(!mpLeaveArm){mpLeaveArm=true;buildPause();$('pause').querySelector('.danger')?.focus();setTimeout(()=>{mpLeaveArm=false},4000);return}
    mpLeaveArm=false;if(guest){mpGuestLeave();return}setPaused(false);endRun(false)});
  d.replaceWith(b)}}
{const _bh=buildHub;buildHub=function(){const r=_bh.apply(this,arguments);
  if(ONL.ended&&LOBBY){const ov=$('ov'),back=ov.querySelector('.mpback');if(back&&!ov.querySelector('.mpleave')){const b=mkBtn('Leave multiplayer','go alt mpleave',()=>{const host=NET.role==='host';leaveLobby();mpEndOnline();toast(host?'Room closed':'You left multiplayer','')});back.after(b)}}
  return r}}
