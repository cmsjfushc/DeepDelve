/* Deepdelve: the phone and tablet layer. Builds on touch.js (the on-screen controls) and makes playing on a
   touch screen feel good:
   - the game fills the screen while you play; held upright, the picture sits on top and the controls below it
   - a move stick that appears wherever the left thumb lands
   - buttons with icons, a press bounce, cooldown rings on Roll and Special, a flask count, and a Use button
     that pops up next to things you can use (events, the sigil altar, a downed friend)
   - Skills and Hire buttons that show when they matter, and a skill-point badge you can tap
   - a short buzz on hits and big moments where the phone supports it (Settings, Touch controls)
   - tap to skip boss entrances; full screen on Android when a run starts
   Prompts name these buttons on a touch screen (see kp() and kx() in gamepad.js). */
Object.assign(SET_DEF,{vib:true,tfull:true});for(const k of['vib','tfull'])if(SET[k]===undefined)SET[k]=SET_DEF[k];

/* ---------- vibration: the same calls that rumble a controller ---------- */
let buzzAt=0;
function buzz(s,ms){if(!SET.vib||!navigator.vibrate||!onTouch()||s<.08)return;const n=performance.now();if(n-buzzAt<70)return;buzzAt=n;
  try{navigator.vibrate(Math.round(Math.max(8,Math.min(70,ms*s*.6))))}catch(e){}}
const tapBuzz=()=>{if(SET.vib&&navigator.vibrate&&onTouch())try{navigator.vibrate(6)}catch(e){}};

/* ---------- icons ---------- */
const TICON={
  A:'<path d="M5 19 17 7M14 4h6v6M7 14l3 3M4 20l2-2"/>',
  J:'<path d="M6 14l6-6 6 6M6 20l6-6 6 6"/>',
  O:'<path d="M19 12a7 7 0 1 1-2.1-5M19 4v4h-4"/>',
  S:'<path d="M12 3l2.2 5.6L20 9l-4.5 3.8L17 19l-5-3.2L7 19l1.5-6.2L4 9l5.8-.4z"/>',
  W:'<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
  F:'<path d="M10 3h4M10 3v5L6 15a4 4 0 0 0 3.5 6h5A4 4 0 0 0 18 15l-4-7V3M8 15h8"/>',
  B:'<path d="M12 3 5 6v5c0 5 3.2 8 7 10 3.8-2 7-5 7-10V6z"/>',
  D:'<path d="M12 4v12M7 11l5 5 5-5M6 20h12"/>',
  T:'<path d="M12 5v14M5 12h14"/><circle cx="12" cy="12" r="9"/>',
  H:'<circle cx="12" cy="8" r="3.5"/><path d="M5 20c.8-4 3.6-6 7-6s6.2 2 7 6"/>',
  P:'<path d="M9 5v14M15 5v14"/>'};
const tIcon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${TICON[k]||''}</svg>`;

/* ---------- rebuild the buttons: a cluster for the right thumb, a few at the top ---------- */
const TB={};// action -> button
{const cl=document.createElement('div');cl.className='tcl';const top=TOV.querySelector('.ttop');
  const mk=(k,label,cls)=>{let b=TOV.querySelector(`button[data-k="${k}"]`);if(!b){b=document.createElement('button');b.dataset.k=k;wire(b)}
    b.className='tb '+cls;b.innerHTML=tIcon(k)+`<span class="tl">${label}</span><i class="tcd"></i>`;b.setAttribute('aria-label',label);TB[k]=b;return b};
  function wire(b){const k=b.dataset.k,up=()=>{held[k]=false;b.classList.remove('on')};
    b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();try{b.setPointerCapture(e.pointerId)}catch(_){}press(k);b.classList.add('on')});
    b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('lostpointercapture',up)}
  cl.append(mk('A','Attack','tk-a big'),mk('J','Jump','tk-j big'),mk('O','Roll','tk-o'),mk('S','Special','tk-s'),mk('W','Swap','tk-w sm'),mk('F','Flask','tk-f sm'),mk('B','Parry','tk-b sm'),mk('D','Use','tk-u'));
  const fb=document.createElement('b');fb.className='tbadge';TB.F.append(fb);
  top.replaceChildren(mk('H','Hire','tk-h top'),mk('Y','Orders','tk-y top'),mk('T','Skills','tk-t top'),mk('P','Pause','tk-p top'));
  TOV.querySelector('.tbtns').replaceWith(cl);
  for(const b of TOV.querySelectorAll('button'))b.addEventListener('pointerdown',tapBuzz)}
// Pause opens the pause menu; Skills opens the tree straight away (touch.js wired Pause; the others press keys)
TB.T.addEventListener('pointerdown',e=>{e.stopImmediatePropagation();e.preventDefault();if(mode==='play'&&!paused)openTree()},true);

/* ---------- the stick: appears where the left thumb lands ---------- */
{const st=TOV.querySelector('.tstick'),kn=st.querySelector('.tknob'),zone=document.createElement('div');zone.className='tzone';TOV.prepend(zone);
  let id=null,ox=0,oy=0;
  const set=(dx,dy)=>{const r=st.clientWidth*.42,l=Math.hypot(dx,dy),m=l>r?r/l:1;dx*=m;dy*=m;kn.style.transform=`translate(${dx}px,${dy}px)`;const nx=dx/r,ny=dy/r;
    held.L=nx<-.28;held.R=nx>.28;const d=ny>.62&&Math.abs(nx)<.7;if(d&&!held.D)press('D');held.D=d};
  const home=()=>{st.style.left=st.style.top='';st.classList.remove('on','float')};
  zone.addEventListener('pointerdown',e=>{const c=cineNow();if(c){c.skip=1;return}e.preventDefault();if(id!==null)return;id=e.pointerId;try{zone.setPointerCapture(id)}catch(_){}
    const f=TOV.getBoundingClientRect(),w=st.offsetWidth;ox=e.clientX;oy=e.clientY;
    st.style.left=(ox-f.left-w/2)+'px';st.style.top=(oy-f.top-w/2)+'px';st.classList.add('on','float');set(0,0)});
  zone.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;let dx=e.clientX-ox,dy=e.clientY-oy;
    // the base follows a thumb that slides far, so turning around never needs a long reach
    const r=st.clientWidth*.42,l=Math.hypot(dx,dy);if(l>r*1.6){const k=(l-r*1.6)/l;ox+=dx*k;oy+=dy*k;dx-=dx*k;dy-=dy*k;const f=TOV.getBoundingClientRect(),w=st.offsetWidth;st.style.left=(ox-f.left-w/2)+'px';st.style.top=(oy-f.top-w/2)+'px'}
    set(dx,dy)});
  const end=e=>{if(e.pointerId!==id)return;id=null;kn.style.transform='';held.L=held.R=held.D=false;home()};
  zone.addEventListener('pointerup',end);zone.addEventListener('pointercancel',end);zone.addEventListener('lostpointercapture',end)}
TOV.addEventListener('contextmenu',e=>e.preventDefault());

/* ---------- the controls live in the frame, so held upright they can sit below the picture ---------- */
$('frame').append(TOV);

/* ---------- each moment: what to show, cooldowns, counts ---------- */
let mReady=false,mTip=false;
const tovTxt=(b,q,t)=>{const e=b.querySelector(q);t=String(t);if(e.textContent!==t)e.textContent=t};/* writing the same words again still makes the browser lay the buttons out */
function tovLive(){if(!pl||TOV.hidden)return;const p=pl,show=(b,v)=>{if(b.hidden===!v)return;b.hidden=!v};
  const cd=(b,f)=>{const v=Math.max(0,Math.min(1,f)).toFixed(3);if(b.cdv!==v)b.style.setProperty('--cd',b.cdv=v)};
  cd(TB.O,p.rcd>0?p.rcd/p.st.rollCd:0);cd(TB.B,p.pcd>0?p.pcd/FEEL.parryCd:0);const sc=p.scd>0?p.scd/p.st.spCd:0;cd(TB.S,sc);
  const ready=sc<=0;if(ready&&!mReady&&tk>60)buzz(.3,60);TB.S.classList.toggle('ready',ready);mReady=ready;
  tovTxt(TB.F,'.tbadge',p.pot);TB.F.classList.toggle('dim',p.pot<1);
  show(TB.W,p.wpns&&p.wpns.length>1);show(TB.B,fam(p)==='knight');
  show(TB.D,tk-useHint<8);
  const duel=typeof DUEL!=='undefined'&&DUEL&&DUEL.on,yard=typeof training!=='undefined'&&training;
  const soulH=!duel&&!yard&&((p.cls==='necro'&&!!p.soul)||(typeof tamerH==='function'&&tamerH()));show(TB.H,!duel&&!yard&&((typeof nearGrave==='function'&&!!nearGrave())||soulH));
  if(TB.Y){show(TB.Y,!duel&&!yard&&typeof comOrder!=='undefined'&&allies.some(a=>a.state!=='dead'&&!a.snow&&!a.skel));tovTxt(TB.Y,'.tl',typeof ORDERS!=='undefined'?ORDERS[comOrder].n:'Orders')}
  if(!TB.H.hidden&&p.cls==='tamer'){tovTxt(TB.H,'.tl','Beast');TB.H.classList.remove('dim')}else if(!TB.H.hidden&&soulH&&!(typeof nearGrave==='function'&&nearGrave())){const w=Math.max(0,Math.ceil(((p.soulCd||0)-tk)/60));tovTxt(TB.H,'.tl',w>0?'Soul '+w+'s':'Raise');TB.H.classList.toggle('dim',w>0)}
  else if(!TB.H.hidden){const c=rallyCost(),full=allies.filter(a=>a.state!=='dead'&&!a.snow&&!a.skel).length>=HIRE_MAX;tovTxt(TB.H,'.tl',full?'Full':'Rally '+c+'g');TB.H.classList.toggle('dim',full||p.gold<c)}
  show(TB.T,p.pts>0);
  if(!mTip&&document.body.classList.contains('mplay')&&innerHeight>innerWidth){mTip=true;setTimeout(()=>{if(pl&&mode==='play')toast('Tip','Turn your phone sideways for a bigger view')},2500)}}
{const _t=tick;tick=function(){const r=_t();if(tk%3===0&&!TOV.hidden)tovLive();return r}}

/* ---------- full-screen layout while playing on a touch screen ---------- */
{const _s=tovSync;tovSync=function(force){_s(force);const on=touchSeen&&(!TOV.hidden||!!(tovOn()&&pl&&!titleOn&&!introOn&&$('ov').hidden&&!(typeof atCamp==='function'&&atCamp())));// stays full screen through the death scene, until the results open
  if(document.body.classList.contains('mplay')!==on){document.body.classList.toggle('mplay',on);if(on)tovLive()}}}
// the skill-point badge in the HUD opens the tree
$('pts').addEventListener('click',()=>{if(onTouch()&&mode==='play'&&!paused)openTree()});
// tap the picture to skip a boss entrance
$('frame').addEventListener('pointerdown',e=>{const c=onTouch()&&cineNow();if(c&&!e.target.closest('button'))c.skip=1},true);
// Android: go full screen when a run starts from a tap (hides the browser bars). iPhones can't, and don't need to
{const _r=startRun;startRun=function(){if(onTouch()&&SET.tfull&&document.fullscreenEnabled&&!document.fullscreenElement&&navigator.userActivation?.isActive)
    try{document.documentElement.requestFullscreen({navigationUI:'hide'}).catch(()=>{})}catch(e){}
  return _r.apply(this,arguments)}}

/* ---------- a touch screen starts in touch mode, and the controls list describes the touch controls ---------- */
setTimeout(()=>{if(touchSeen&&inputMode==='kb'&&!matchMedia('(any-pointer:fine)').matches)setInput('touch')},0);
{const k=document.querySelector('.info .keys');if(k){const t=document.createElement('div');t.className='tkeys';
  t.innerHTML='<span><b>Left thumb</b>: put it down anywhere on the left to move (Settings can swap sides); push down to drop or use; keep going one way to sprint</span><span><b>Attack</b>: tap for a combo, hold to charge</span><span><b>Jump</b>: tap again in the air to double-jump</span><span><b>Roll</b>: dodge through attacks (just as a blow lands: perfect dodge)</span><span><b>Special</b>: glows when ready</span><span><b>Use</b>: pops up next to things you can use</span><span><b>Flask</b>: heal</span><span><b>Swap</b>: change weapon</span><span><b>Skills</b>: shows when you have points</span>';
  k.after(t)}}

/* ---------- settings: vibration and full screen ---------- */
{const _bs=buildSettings;buildSettings=function(){_bs();const box=$('settings').querySelector('.sbox');if(!box)return;
  const after=[...box.querySelectorAll('h3')].find(h=>h.textContent==='Touch controls');if(!after)return;let at=after.nextElementSibling;
  const row=(label,key,note)=>{const r=document.createElement('div');r.className='srow tmodes';const l=document.createElement('span');l.textContent=label;r.append(l);
    for(const[v,t]of[[true,'On'],[false,'Off']])r.append(mkBtn(t,'go alt'+(SET[key]===v?' sel':''),()=>{SET[key]=v;saveSettings();if(key==='vib'&&v)buzz(1,80);buildSettings()}));
    if(note)r.title=note;at.after(r);at=r};
  if(navigator.vibrate)row('Vibration','vib');
  if(document.fullscreenEnabled)row('Full screen in runs','tfull')}}

/* ---------- a full-screen button: top row in a run, and a link in camp. iPhones have no full screen for web
   pages, so there it explains Add to Home Screen, which opens the game without the browser bars ---------- */
TICON.X='<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>';TICON.Xo='<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>';
const fsCan=()=>!!(document.fullscreenEnabled&&document.documentElement.requestFullscreen);
const fsOn=()=>!!document.fullscreenElement||matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches||navigator.standalone===true;
function mobileFullscreen(){
  if(document.fullscreenElement){try{document.exitFullscreen().catch(()=>{})}catch(e){}return}
  if(fsCan()){try{document.documentElement.requestFullscreen({navigationUI:'hide'}).catch(()=>toast('Full screen didn\'t start','Your browser blocked it. Try again.'))}catch(e){}return}
  if(fsOn())return toast('Already full screen','You opened Deepdelve from your home screen.');
  toast('Full screen on iPhone','Tap Share (the square with an arrow), then Add to Home Screen. Open Deepdelve from there.')}
const fsLabel=()=>document.fullscreenElement?'Exit full screen':'Full screen';
{const b=document.createElement('button');b.dataset.k='X';b.className='tb top tk-x';TB.X=b;
  const draw=()=>{b.innerHTML=tIcon(document.fullscreenElement?'Xo':'X')+'<span class="tl"></span>';b.setAttribute('aria-label',fsLabel())};draw();
  b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();tapBuzz();mobileFullscreen()});
  TOV.querySelector('.ttop').insertBefore(b,TB.P);
  document.addEventListener('fullscreenchange',()=>{draw();if(typeof atCamp==='function'&&atCamp()&&!treeOpen)buildHub()})}
// hide it where it can't help (already full screen from the home screen)
{const _l=tovLive;tovLive=function(){_l();if(TB.X)TB.X.hidden=fsOn()&&!document.fullscreenElement}}
{const _bh=buildHub;buildHub=function(){_bh();const l=$('hub')&&$('hub').querySelector('.clinks');
  if(!l||!onTouch()||l.querySelector('.lfs')||(fsOn()&&!document.fullscreenElement))return;
  const b=mkBtn(fsLabel(),'lnk lfs',mobileFullscreen);l.insertBefore(b,l.firstChild)}}

/* ---------- iPhone: never zoom the page while playing ----------
   Safari zooms on a double tap, and two thumbs moving together (stick + button) can read as a pinch. A zoomed page
   cuts the game off, so on touch screens pinch and double-tap zoom are switched off, and a page that is already
   zoomed snaps back when a run starts or the controls show. */
{const vp=document.querySelector('meta[name=viewport]'),base='width=device-width,initial-scale=1,viewport-fit=cover';
  const unzoom=()=>{if(!vp)return;const vv=window.visualViewport;if(vv&&vv.scale<=1.01)return;
    vp.setAttribute('content',base+',maximum-scale=1,minimum-scale=1');setTimeout(()=>vp.setAttribute('content',base+',maximum-scale=1'),300)};
  if(vp&&touchSeen)vp.setAttribute('content',base+',maximum-scale=1');
  for(const t of['gesturestart','gesturechange','gestureend'])document.addEventListener(t,e=>{if(touchSeen)e.preventDefault()},{passive:false});
  document.addEventListener('touchmove',e=>{if(e.touches.length>1||(typeof e.scale==='number'&&e.scale!==1)||(document.body.classList.contains('mplay')&&!(e.target.closest&&e.target.closest('.over'))))e.preventDefault()},{passive:false});
  // the controls: no double-tap zoom, no text selection callout, nothing scrolls under a thumb
  for(const t of['touchstart','touchmove'])TOV.addEventListener(t,e=>e.preventDefault(),{passive:false});
  // buttons are left out: stopping the second tap there swallowed quick taps in menus (they can't zoom, see touch-action in index.html)
  let lastTap=0;document.addEventListener('touchend',e=>{const n=Date.now();if(n-lastTap<320&&!e.target.closest('button,a,summary,label,input,textarea,select'))e.preventDefault();lastTap=n},{passive:false});
  window.visualViewport&&visualViewport.addEventListener('resize',()=>{if(document.body.classList.contains('mplay'))unzoom()});
  const _s=tovSync;tovSync=function(force){_s(force);if(!TOV.hidden)unzoom()}}

/* ---------- a call, another app or another tab: pause, the same as a window that loses focus. Phones often skip the blur event ---------- */
document.addEventListener('visibilitychange',()=>{if(document.hidden&&touchSeen){for(const k in held)held[k]=false;if(mode==='play'&&!paused)setPaused(true)}});
// camp opens at the top (hero, difficulty), not scrolled down to the button that keyboard and controller players start on
{const _g=goCamp;goCamp=function(){const r=_g.apply(this,arguments);if(onTouch()){const o=$('ov');if(o.contains(document.activeElement))document.activeElement.blur();o.scrollTop=0;const h=o.querySelector('.chero');if(h)h.scrollTop=0;scrollTo(0,0)}return r}}

/* ---------- what a mouse shows on hover, a finger shows with a tap: kept boons in camp, relics, web skills ---------- */
{const tip=document.createElement('div');let t=0;tip.id='ttip';tip.hidden=true;tip.setAttribute('role','status');document.body.append(tip);
  document.addEventListener('click',e=>{tip.hidden=true;clearTimeout(t);if(!onTouch())return;const c=e.target.closest&&e.target.closest('[title]');if(!c||e.target.closest('button,a,input,select,.pchip'))return;// buttons do their own job, and .pchip already prints its text
    tip.textContent=c.title;tip.hidden=false;const r=c.getBoundingClientRect(),h=tip.offsetHeight;tip.style.left=Math.max(12,Math.min(innerWidth-tip.offsetWidth-12,r.left))+'px';tip.style.top=(r.top-h-8>8?r.top-h-8:r.bottom+8)+'px';
    t=setTimeout(()=>{tip.hidden=true},5000)});
  addEventListener('scroll',()=>{tip.hidden=true},{capture:true,passive:true})}

/* ---------- the controls hide while a menu is open (events, cards, shop, pause, skills, settings...) ---------- */
const menuOpen=()=>!!document.querySelector('#frame .over:not([hidden]):not(#title):not(#ov)')||(typeof evOpen!=='undefined'&&evOpen)||(typeof paused!=='undefined'&&paused)||(typeof treeOpen!=='undefined'&&treeOpen);
{const _s=tovSync;tovSync=function(force){_s(force);const mo=menuOpen();document.body.classList.toggle('menuup',mo);if(!TOV.hidden&&mo){TOV.hidden=true;tovShown=false;for(const k of['L','R','D','A','J','O','S'])held[k]=false}}}
new MutationObserver(ms=>{if(ms.some(m=>!TOV.contains(m.target)))tovSync()}).observe($('frame'),{subtree:true,attributes:true,attributeFilter:['hidden']});
