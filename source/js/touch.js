/* Deepdelve: touch controls for tablets and Chromebooks. A see-through stick on the left (move, pull down to drop),
   attack/jump/roll/special/swap on the right, flask and pause up top. They appear by themselves on touch screens
   and can be resized, faded and raised in Settings. */
Object.assign(SET_DEF,{touch:'auto',tsize:100,topa:55,tlift:0,tleft:false});for(const k of['touch','tsize','topa','tlift','tleft'])if(SET[k]===undefined)SET[k]=SET_DEF[k];
let touchSeen=matchMedia('(pointer:coarse)').matches;
addEventListener('touchstart',()=>{if(!touchSeen){touchSeen=true;tovSync(true)}},{passive:true,capture:true});
const tovOn=()=>SET.touch==='on'||(SET.touch==='auto'&&touchSeen&&(typeof inputMode==='undefined'||inputMode==='touch'));// auto: only while you play by touch, so a touch-screen laptop goes back to the keyboard layout
const TOV=document.createElement('div');TOV.id='tov';TOV.innerHTML=`
 <div class="tstick" aria-label="Move"><div class="tknob"></div></div>
 <div class="tbtns">
  <button data-k="W" class="tsm">Swap</button><button data-k="S" class="tmid">Special</button>
  <button data-k="O" class="tmid">Roll</button><button data-k="J" class="tbig">Jump</button><button data-k="A" class="tbig tatk">Attack</button>
 </div>
 <div class="ttop"><button data-k="F" class="tsm">Flask</button><button data-k="B" class="tsm tparry">Parry</button><button data-k="P" class="tsm">❚❚</button></div>`;
$('stage').append(TOV);
for(const b of TOV.querySelectorAll('button')){const k=b.dataset.k,up=()=>{held[k]=false;b.classList.remove('on')};
  b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();try{b.setPointerCapture(e.pointerId)}catch(_){}if(k==='P'){setPaused(!paused);return}press(k);b.classList.add('on')});
  b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('lostpointercapture',up)}
/* the stick */
{const st=TOV.querySelector('.tstick'),kn=st.querySelector('.tknob');let id=null,ox=0,oy=0;
  const set=(dx,dy)=>{const r=st.clientWidth*.42,l=Math.hypot(dx,dy),m=l>r?r/l:1;dx*=m;dy*=m;kn.style.transform=`translate(${dx}px,${dy}px)`;const nx=dx/r,ny=dy/r;
    held.L=nx<-.3;held.R=nx>.3;const d=ny>.62&&Math.abs(nx)<.7;if(d&&!held.D)press('D');held.D=d};
  st.addEventListener('pointerdown',e=>{e.preventDefault();id=e.pointerId;try{st.setPointerCapture(id)}catch(_){}const b=st.getBoundingClientRect();ox=b.left+b.width/2;oy=b.top+b.height/2;set(e.clientX-ox,e.clientY-oy);st.classList.add('on')});
  st.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;set(e.clientX-ox,e.clientY-oy)});
  const end=e=>{if(e.pointerId!==id)return;id=null;kn.style.transform='';held.L=held.R=held.D=false;st.classList.remove('on')};
  st.addEventListener('pointerup',end);st.addEventListener('pointercancel',end);st.addEventListener('lostpointercapture',end)}
function tovStyle(){document.body.classList.toggle('tleft',!!SET.tleft);TOV.style.setProperty('--ts',SET.tsize/100);TOV.style.setProperty('--to',SET.topa/100);TOV.style.setProperty('--tl',SET.tlift+'%')}
let tovShown=null;
function tovSync(force){const show=tovOn()&&pl&&!titleOn&&!introOn&&(mode==='play'||mode==='trans')&&!(typeof atCamp==='function'&&atCamp());
  document.body.classList.toggle('tov-on',tovOn());if(show!==tovShown||force){tovShown=show;TOV.hidden=!show;tovStyle()}
  const parry=TOV.querySelector('.tparry');if(parry)parry.hidden=!(pl&&fam(pl)==='knight')}
{const _t=tick;tick=function(){const r=_t();if(tk%6===0)tovSync();return r}}
tovSync(true);
/* settings */
{const _bs=buildSettings;buildSettings=function(){_bs();const box=$('settings').querySelector('.sbox');if(!box)return;const last=null;/* at the end: after the keys and their Reset button, and after Combat with a controller */
  const h=document.createElement('h3');h.textContent='Touch controls';const row=document.createElement('div');row.className='srow tmodes';const lab=document.createElement('span');lab.textContent='Show';row.append(lab);
  for(const[v,t]of[['auto','Automatic'],['on','Always'],['off','Never']]){const b=mkBtn(t,'go alt'+(SET.touch===v?' sel':''),()=>{SET.touch=v;saveSettings();tovSync(true);buildSettings()});row.append(b)}
  const sl=(key,label,min,max,unit)=>{const r=document.createElement('label');r.className='srow';const n=document.createElement('span');n.textContent=label;const i=document.createElement('input');i.type='range';i.min=min;i.max=max;i.step=5;i.value=SET[key];const v=document.createElement('b');v.textContent=SET[key]+unit;
    i.oninput=()=>{SET[key]=+i.value;v.textContent=i.value+unit;tovStyle()};i.onchange=saveSettings;r.append(n,i,v);return r};
  const hand=document.createElement('div');hand.className='srow tmodes';const hl=document.createElement('span');hl.textContent='Move stick';hand.append(hl);
  for(const[v,t]of[[false,'Left side'],[true,'Right side']])hand.append(mkBtn(t,'go alt'+(!!SET.tleft===v?' sel':''),()=>{SET.tleft=v;saveSettings();tovStyle();buildSettings()}));
  box.insertBefore(h,last);box.insertBefore(row,last);box.insertBefore(hand,last);box.insertBefore(sl('tsize','Button size',60,150,'%'),last);box.insertBefore(sl('topa','Opacity',20,95,'%'),last);box.insertBefore(sl('tlift','Raise buttons',0,40,'%'),last)}}
