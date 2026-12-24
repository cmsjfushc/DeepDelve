/* Deepdelve: Gamepad support (Gamepad API) and button prompts that follow the device in use.
   PlayStation, Xbox and generic pads each show their own button names; buttons can be changed in Settings. */
/* ---------- which device is in use: prompts follow it ---------- */
let inputMode='kb',padBind=null;const kbHeld={};
function setInput(m){if(m===inputMode)return;inputMode=m;padBind=null;document.body.classList.toggle('pad',m==='pad');document.body.classList.toggle('tmode',m==='touch');refreshPrompts();if(typeof tovSync==='function')try{tovSync(true)}catch(e){}}
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const k=KM[e.key.toLowerCase()];if(!k)return;kbHeld[k]=true;setInput('kb')},true);
addEventListener('keyup',e=>{const k=KM[e.key.toLowerCase()];if(k)kbHeld[k]=false},true);
addEventListener('blur',()=>{for(const k in kbHeld)kbHeld[k]=false});
// a real mouse move or click switches back. The click waits a moment, so redrawing the prompts can't swallow it
{let far=0,at=0;
  addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||(inputMode!=='pad'&&inputMode!=='touch'))return;const n=performance.now();if(n-at>400)far=0;at=n;far+=Math.abs(e.movementX)+Math.abs(e.movementY);if(far>40){far=0;setInput('kb')}},true);
  addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&inputMode!=='kb')setTimeout(()=>setInput('kb'),250);else if(e.pointerType==='touch'&&inputMode!=='touch')setInput('touch')},true)}

/* ---------- button names: by position, so 0 is always the bottom face button ---------- */
const PADNAMES={
  xbox:['A','B','X','Y','LB','RB','LT','RT','View','Menu','L3','R3','D-pad up','D-pad down','D-pad left','D-pad right'],
  ps5:['✕','○','□','△','L1','R1','L2','R2','Create','Options','L3','R3','D-pad up','D-pad down','D-pad left','D-pad right','PS','Touchpad'],
  ps4:['✕','○','□','△','L1','R1','L2','R2','Share','Options','L3','R3','D-pad up','D-pad down','D-pad left','D-pad right','PS','Touchpad']};
let padAuto='xbox';// the kind of controller last used
const padKind=id=>/dualsense|0ce6|0df2/i.test(id)?'ps5':/dualshock|playstation|054c|^wireless controller/i.test(id)?'ps4':'xbox';
const padStyle=()=>Object.hasOwn(PADNAMES,SET.padIcons)?SET.padIcons:padAuto;
const padName=i=>PADNAMES[padStyle()][i]||'Button '+(i+1);

/* what each button does in play. 12-15, 8 and 9 are fixed; the rest can be changed in Settings */
const PADDEF={0:'J',1:'O',2:'A',3:'S',4:'F',5:'B',6:'W',7:'A',8:'T',9:'P',10:'Y',11:'H',12:'J',13:'D',14:'L',15:'R',17:'T'};
const PADFREE=[0,1,2,3,4,5,6,7,10,11];
const PADB={};
function applyPad(){for(const k in PADB)delete PADB[k];Object.assign(PADB,PADDEF);
  if(SET.padBinds)for(const i of PADFREE){const a=SET.padBinds[i];if(a===undefined)continue;if(a)PADB[i]=a;else delete PADB[i]}}
applyPad();
const padBtnsFor=a=>Object.keys(PADB).map(Number).filter(i=>i<12&&PADB[i]===a);

/* prompt label for an action, e.g. kp('T') -> "T" on keyboard, "Create" on a PS5 controller */
const KEYNAME={' ':'Space',arrowup:'↑',arrowdown:'↓',arrowleft:'←',arrowright:'→',escape:'Esc',enter:'Enter',shift:'Shift',tab:'Tab'};
const keyName=k=>KEYNAME[k]||(k.length===1?k.toUpperCase():k[0].toUpperCase()+k.slice(1));
function keyFor(a){const ks=Object.keys(KM).filter(k=>KM[k]===a);if(!ks.length)return'—';if(a==='J'&&ks.includes(' '))return'Space';return keyName(ks[0])}
function padFor(a){if(a==='En')return padName(0);if(a==='D')return'Down';if(a==='L')return'Left';if(a==='R')return'Right';const b=padBtnsFor(a);return b.length?padName(b[0]):'—'}
const onPad=()=>inputMode==='pad';
/* on a touch screen, prompts name the on-screen buttons instead of keys */
const TOUCHNAME={J:'Jump',A:'Attack',O:'Roll',S:'Special',W:'Swap',F:'Flask',B:'Parry',D:'↓',L:'←',R:'→',P:'Pause',T:'Skills',H:'Rally',En:'Tap',M:'',Rs:'Reroll'};
const onTouch=()=>inputMode==='touch';
function kp(a){return onPad()?padFor(a):onTouch()?(TOUCHNAME[a]??''):keyFor(a)}
const backKey=()=>onPad()?padName(1):onTouch()?'':document.fullscreenElement?kp('P'):'Esc';        // closes a menu
const pickKey=i=>onPad()?padName(0):onTouch()?'':String(i+1);    // chooses option i
/* " (K)" after a button's name; nothing on a touch screen, where you just tap the button */
const kx=k=>onTouch()||!k?'':' ('+k+')';
/* "Press T" / "Tap Skills" */
const kpress=a=>(onTouch()?'Tap ':'Press ')+kp(a);
/* a label that rewrites itself when the player picks up another device */
function live(el,fn){el._kp=fn;el.dataset.kp='';el.textContent=fn();return el}
function refreshPrompts(){
  hudKey='';
  const ck=$('campKeys');if(ck)ck.textContent=onTouch()?'Tap a hero, then tap Descend':onPad()?`D-pad: move, ${padName(0)}: choose, ${kp('T')}: skills, ${kp('P')}: descend`:`1-${Object.keys(CLS).length}: choose hero, ${kp('T')}: skills, ${kp('En')}: descend`;
  if(typeof atCamp==='function'&&atCamp()&&!treeOpen)buildHub();
  if(treeOpen)buildTree();
  if(typeof buildPause==='function'&&paused)buildPause();
  if(setOpen&&!rebind)buildSettings();
  if(typeof training!=='undefined'&&training&&$('tsign'))showSign(true);
  for(const el of document.querySelectorAll('[data-kp]'))if(el._kp)el.textContent=el._kp();
  padHelp();
  if(onPad()){const m=padMenu();if(m&&!m.contains(document.activeElement))padFocus(m,0,1)}
}
/* the controls list, written for the controller in hand */
const faceCls=n=>({'✕':'fx','○':'fo','□':'fs','△':'ft'})[n]||'';
function padHelp(){
  const el=document.querySelector('.padkeys');if(!el||!onPad())return;const n=a=>padBtnsFor(a).map(padName);
  const L=[[['Left stick','D-pad'],': run. Keep going one way to sprint'],[n('J'),': jump, again to double-jump'],[n('A'),': attack, hold to charge a heavy'],[['Right stick'],': aim, or scroll a menu'],[n('O'),': dodge roll, or air dodge in the air'],[n('S'),': special'],[n('B'),': parry (Knight, Paladin)'],[n('F'),': flask'],[n('W'),': swap weapon'],[n('H'),': rally a fallen recruit, raise a soul (Necromancer) or change beast (Beast Tamer)'],
    [['Down'],' + attack in the air: down-strike (bounce off foes and spikes)'],[['Down'],' + jump: drop through planks'],[['Down'],': use, trade or take what is beside you'],[[...n('T'),...(padStyle()==='xbox'?[]:['Touchpad'])],': skills'],[[padName(9)],': pause'],[[padName(0)],': choose in menus'],[[padName(1)],': back']];
  el.replaceChildren(...L.filter(x=>x[0].length).map(([ks,t])=>{const s=document.createElement('span');ks.forEach((k,i)=>{if(i)s.append('/');const b=document.createElement('kbd');b.textContent=k;b.className=faceCls(k);s.append(b)});s.append(t);return s}))}

/* ---------- the controller itself ---------- */
let padPrev={},padBtn=[],padAim=null,padNav={t:0,d:''},padHush=new Set(),padCtx='',padIdx=-1,padLost=0;
const PADCLAIM=new Set();// controllers that belong to other players; player 1 never reads them
/* buttons and sticks in the standard order, whatever the browser hands over. Firefox can pass a PlayStation pad through raw */
function padRead(g){
  const b=g.buttons.map(x=>x.pressed||x.value>.5),a=g.axes;
  if(g.mapping==='standard'||padKind(g.id)==='xbox'||b.length<13)return{b,ax:[a[0]||0,a[1]||0,a[2]||0,a[3]||0]};
  const o=[b[1],b[2],b[0],b[3],b[4],b[5],b[6],b[7],b[8],b[9],b[10],b[11],false,false,false,false,b[12],b[13]],n=b.length;
  const hat=a.length>9?Math.round((a[9]+1)*3.5):-1;// 0 is up, then clockwise; anything past 7 is centred
  if(a.length>9){if(hat>=0&&hat<8){o[12]=hat===7||hat<2;o[15]=hat>0&&hat<4;o[13]=hat>2&&hat<6;o[14]=hat>4}}
  else if(n>=18){o[12]=b[n-4];o[13]=b[n-3];o[14]=b[n-2];o[15]=b[n-1]}
  return{b:o.map(Boolean),ax:[a[0]||0,a[1]||0,a[2]||0,(a.length>5?a[5]:a[3])||0]}}
/* the controller being used: the last one that was touched, so an idle extra pad never takes over */
function padList(){try{return[...(navigator.getGamepads?navigator.getGamepads():[])].filter(g=>g&&g.connected&&g.buttons.length&&!PADCLAIM.has(g.index))}catch(e){return[]}}
function activePad(){
  const L=padList();let cur=L.find(g=>g.index===padIdx)||null;
  const busy=g=>{const r=padRead(g);return r.b.some(Boolean)||Math.hypot(r.ax[0],r.ax[1])>.6};
  if(L.length>1&&!(cur&&busy(cur)))cur=L.find(busy)||cur;
  cur=cur||L[0]||null;if(cur)padIdx=cur.index;return cur}

/* ---------- rumble ---------- */
let rumEnd=0,rumS=0;
function padRumble(s,ms,weak=s*.6){
  if(onTouch()){if(typeof buzz==='function')buzz(s,ms);return}
  if(!onPad()||SET.rumble==='off')return;const m=SET.rumble==='low'?.45:1,n=performance.now();s=Math.min(1,s*m);weak=Math.min(1,weak*m);
  const p=Math.max(s,weak);if(n<rumEnd&&p<rumS)return;rumEnd=n+ms;rumS=p;// a light tap never cuts a big hit short
  try{const g=activePad(),v=g&&g.vibrationActuator;
    if(v&&v.playEffect)v.playEffect('dual-rumble',{duration:ms,strongMagnitude:s,weakMagnitude:weak})?.catch?.(()=>{});
    else g?.hapticActuators?.[0]?.pulse?.(p,ms)?.catch?.(()=>{})}catch(e){}}

/* ---------- menus ---------- */
// the menu the controller is steering, if any
function padMenu(){if(setOpen)return $('settings');if(typeof picking!=='undefined'&&picking)return $('pick');if(achOpen)return $('achs');if(treeOpen)return $('tree');if(paused&&$('pause')&&!$('pause').hidden)return $('pause');if(typeof atCamp==='function'&&atCamp())return $('ov');return null}
const padItems=menu=>[...menu.querySelectorAll('button:not([disabled]),input:not([disabled]),textarea:not([disabled]),select,[role=button][tabindex="0"]')].filter(b=>b.offsetParent!==null&&b.getClientRects().length);
/* move to the nearest control in that direction; past the last one it carries on in reading order */
function padFocus(menu,dx,dy){
  const list=padItems(menu);if(!list.length)return;
  const cur=list.includes(document.activeElement)?document.activeElement:null,go=b=>{b.focus();b.scrollIntoView?.({block:'nearest'})};
  if(!cur)return go(dy<0?list[list.length-1]:list.find(b=>b.matches('.tbtn,.mcard:not(.dim),.evch:not(.dim),.descend'))||list[0]);
  const r=cur.getBoundingClientRect();let best=null,bs=1e9;
  for(const b of list){if(b===cur)continue;const q=b.getBoundingClientRect();
    const main=dx?(dx>0?q.left-r.right:r.left-q.right):(dy>0?q.top-r.bottom:r.top-q.bottom);if(main<-6)continue;
    const gap=dx?Math.max(0,q.top-r.bottom,r.top-q.bottom):Math.max(0,q.left-r.right,r.left-q.right);
    if(dx&&gap>2)continue;
    const off=dx?Math.abs(q.top+q.bottom-r.top-r.bottom)/2:Math.abs(q.left+q.right-r.left-r.right)/2,s=Math.max(0,main)+gap*2+off*.15;
    if(s<bs){bs=s;best=b}}
  if(best)return go(best);
  // nothing further that way: scroll on if there is more to read, then come round to the other end
  if(dy){const s=padScroller(menu);if(s&&(dy<0?s.scrollTop>1:s.scrollTop+s.clientHeight<s.scrollHeight-1)){s.scrollTop+=dy*90;return}
    const y=b=>b.getBoundingClientRect(),low=b=>dy<0?y(b).top:-y(b).bottom,far=Math.max(...list.map(low)),mid=b=>Math.abs(y(b).left+y(b).right-r.left-r.right);
    const end=list.filter(b=>low(b)>far-8).sort((a,b)=>mid(a)-mid(b))[0];return end!==cur&&go(end)}
  const i=list.indexOf(cur),n=list.length;go(list[(i+dx+dy+n)%n]);
}
/* the part of a menu that scrolls: the one round the selected control, or else the biggest */
function padScroller(menu){
  const can=e=>e.scrollHeight>e.clientHeight+4&&e.clientHeight>40&&/auto|scroll/.test(getComputedStyle(e).overflowY);
  const f=document.activeElement;if(menu.contains(f))for(let e=f;e;e=e.parentElement){if(can(e))return e;if(e===menu)break}
  return[menu,...menu.querySelectorAll('div,section,ul,main')].filter(can).sort((a,b)=>b.clientHeight*b.clientWidth-a.clientHeight*a.clientWidth)[0]||null}
/* closing a window puts you back on the button that opened it */
const padWas={},padKey=b=>b.dataset.k||b.dataset.set||b.textContent.split(/[·(\d]/)[0].trim();
function padReturn(menu){const w=padWas[menu.id];if(!w||menu.contains(document.activeElement)||menu.id==='pick'&&!atCamp())return;const L=padItems(menu),b=L.includes(w.el)?w.el:L.find(b=>padKey(b)===w.k);if(b){b.focus();b.scrollIntoView?.({block:'nearest'})}}
/* menus with only a keyboard: arrows move, Enter or Space presses the selected button. Clicked buttons don't count, so Enter still descends after a click */
addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||rebind)return;const menu=padMenu(),f=document.activeElement;if(!menu||menu.hidden)return;
  if(/INPUT|TEXTAREA|SELECT/.test(e.target?.tagName)&&(e.target.type!=='range'||/^Arrow(Left|Right)$/.test(e.key)))return;
  const dx=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0,dy=e.key==='ArrowDown'?1:e.key==='ArrowUp'?-1:0,first=typeof choosing!=='undefined'&&choosing&&menu.id==='ov';
  if(dx||dy){if(menu.id==='title'&&dy||first&&dx)return;e.preventDefault();e.stopImmediatePropagation();padReturn(menu);padFocus(menu,dx,dy);const n=document.activeElement;if(menu.contains(n))padWas[menu.id]={el:n,k:padKey(n)};return}
  if((e.key==='Enter'||e.key===' ')&&f&&f!==document.body&&menu.contains(f)&&f.matches(':focus-visible')&&!(first&&f.matches('.card'))&&(e.key===' '||f.tagName==='BUTTON')&&!pickFresh(menu)){
    e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;padWas[menu.id]={el:f,k:padKey(f)};f.click();const m=padMenu();if(m)padReturn(m)}},true);
/* a boon or soul screen that has just opened waits a moment (pickHush, bossboons.js), so a jump or attack press can't choose for you */
const pickFresh=menu=>menu.id==='pick'&&boonUp()&&pickHush();
/* ---------- typing with a controller: choosing a name box, room code or note shows letters on screen ---------- */
let OSK=null;
const oskable=f=>!!f&&(f.tagName==='TEXTAREA'||f.tagName==='INPUT'&&/^(text|password|search)$/.test(f.type));
/* the box being typed in; a screen that redrew itself (the lobby) has a new one with the same label */
const oskBox=()=>OSK.f.isConnected?OSK.f:OSK.f=document.querySelector(OSK.f.tagName+'[aria-label="'+OSK.label+'"]')||OSK.f;
function oskOpen(f){
  const el=document.createElement('div');el.id='osk';el.setAttribute('role','dialog');el.setAttribute('aria-label','Letters');OSK={el,f,label:f.getAttribute('aria-label')||'',up:false};
  const head=document.createElement('p'),out=document.createElement('p');head.textContent=OSK.label;out.className='oskout';el.append(head,out);
  const row=()=>{const r=document.createElement('div');r.className='oskrow';el.append(r);return r},key=(r,t,fn,cls)=>{const b=mkBtn(t,'go alt'+(cls?' '+cls:''),fn);r.append(b);return b};
  for(const set of['1234567890','qwertyuiop','asdfghjkl','zxcvbnm','.,-_!?@#\'*']){const r=row();for(const c of set)key(r,c,e=>oskType(e.currentTarget.textContent),'osk1')}
  const r=row();key(r,'Capitals',e=>{OSK.up=!OSK.up;e.currentTarget.classList.toggle('sel',OSK.up);for(const b of el.querySelectorAll('.osk1'))b.textContent=OSK.up?b.textContent.toUpperCase():b.textContent.toLowerCase()});
  key(r,'Space ('+padName(3)+')',()=>oskType(' '));key(r,'Delete ('+padName(2)+')',oskDel);key(r,'Done ('+padName(1)+')',oskShut);
  (document.fullscreenElement||document.body).append(el);oskShow();el.querySelectorAll('.oskrow')[1].firstChild.focus()}
function oskShow(){const f=oskBox(),v=f.type==='password'?'•'.repeat(f.value.length):f.value;OSK.el.querySelector('.oskout').textContent=v.slice(-60)+'_'}
function oskSet(v){const f=oskBox();f.value=v;f.dispatchEvent(new Event('input',{bubbles:true}));oskShow()}
function oskType(c){const f=oskBox();if(!(f.maxLength>0&&f.value.length>=f.maxLength))oskSet(f.value+c)}
function oskDel(){oskSet(oskBox().value.slice(0,-1))}
function oskShut(){if(!OSK)return;const f=oskBox();OSK.el.remove();OSK=null;if(f.isConnected){f.dispatchEvent(new Event('change',{bubbles:true}));if(onPad())f.focus()}}
/* a menu press is over at once: nothing stays held when the screen changes */
function padPress(k){held[k]=false;press(k);held[k]=kbHeld[k]||false}
/* the Back button: closes whatever is on top */
function padBack(menu){
  if(menu.id==='osk')return oskShut();
  if(setOpen)return closeSettings();if(achOpen)return closeAch();if(treeOpen)return closeTree();
  if(typeof bestOpen!=='undefined'&&bestOpen)return closeBestiary();if(typeof folkOpen!=='undefined'&&folkOpen)return closeFolk();
  if(typeof wardOpen!=='undefined'&&wardOpen)return closeWardrobe();if(typeof shopOpen!=='undefined'&&shopOpen)return closeShop();
  if(typeof evOpen!=='undefined'&&evOpen){closeEv();return}
  if(menu.id==='pause')return padPress('P');
  if(menu.id==='title'){[...menu.querySelectorAll('button')].find(b=>b.textContent==='Back')?.click();return}
  if(menu.id==='ov'&&typeof showTitle==='function'&&!(typeof choosing!=='undefined'&&choosing))showTitle()}
/* L1 and R1 at camp: the difficulty on a new save, otherwise the tabs */
function padShoulder(s){
  if(typeof choosing!=='undefined'&&choosing){save.diff=clamp((save.diff??1)+s,0,DIFFS.length-1);saveGame();buildHub();return}
  if(typeof CTABS==='undefined')return;const T=CTABS.map(t=>t[0]).filter(k=>!(typeof campTabHidden==='function'&&campTabHidden(k))),i=T.indexOf(campTab);campTab=T[(i+s+T.length)%T.length];showTab();document.querySelector('#ov .ctab.sel')?.focus()}
/* a clear ring round the selected control, even if the browser window itself isn't focused */
let padSel=null;
function padMark(menu){const f=document.activeElement,n=onPad()&&menu&&f&&f!==document.body&&menu.contains(f)?f:null;if(n===padSel)return;if(n)padWas[menu.id]={el:n,k:padKey(n)};padSel?.classList.remove('pf');padSel=n;n?.classList.add('pf')}
function pollPad(){
  const gp=activePad();
  if(!gp){if(Object.keys(padPrev).length){for(const k in padPrev)held[k]=kbHeld[k]||false;padPrev={}}padAim=null;padBtn=[];return}
  const rd=padRead(gp),bs=rd.b,edge=i=>bs[i]&&!padBtn[i],[sx,sy,rx,ry]=rd.ax;
  {const k=padKind(gp.id);if(k!==padAuto){padAuto=k;if(onPad())refreshPrompts()}}
  if(bs.some(Boolean)||Math.abs(sx)>.45||Math.abs(sy)>.6||Math.hypot(rx,ry)>.45)setInput('pad');
  // changing a button in Settings: the next press is the new one
  if(padBind){
    const hit=bs.findIndex((b,i)=>b&&!padBtn[i]);padBtn=bs;if(hit<0)return;
    const a=padBind;padBind=null;if(PADFREE.includes(hit))setPadBind(a,hit);else if(hit!==9)toast(padName(hit)+' is reserved','Pick another button');
    buildSettings();$('settings').querySelector('[data-set=pad'+a+']')?.focus();padHush.add(hit);return}
  // the news banner (menus only): the back button closes it first
  if(edge(1)&&typeof annShut==='function'&&annShut()){padHush.add(1);padBtn=bs;return}
  if(OSK&&(!onPad()||!oskBox().offsetParent))oskShut();
  const menu=OSK?OSK.el:padMenu(),now={},ctx=menu?'menu:'+menu.id:cineNow()?'cine':'play';
  // a button still held when the screen changes (e.g. Options that started the run) is ignored until released
  if(ctx!==padCtx){bs.forEach((b,i)=>{if(b)padHush.add(i)});padCtx=ctx;if(menu&&onPad())padReturn(menu)}
  for(const i of padHush)if(!bs[i]){padHush.delete(i);padBtn[i]=false}else bs[i]=false;
  // nothing is selected (the death screen, say): after a moment, pick something, so the ring is always somewhere
  if(!menu||!onPad()||menu.contains(document.activeElement))padLost=0;else if(!padLost)padLost=performance.now();else if(performance.now()-padLost>700){padLost=0;padFocus(menu,0,1)}
  if(menu){
    // menus: D-pad or stick moves between controls (with repeat while held), bottom button chooses, right button backs out
    const f0=document.activeElement,hz=bs[14]||sx<-.6?-1:bs[15]||sx>.6?1:0,vt=bs[12]||sy<-.6?-1:bs[13]||sy>.6?1:0,T=performance.now();
    const slide=f0&&f0.type==='range'&&menu.contains(f0)&&hz&&!vt;
    if(slide&&T-padNav.t>110){const v=f0.value;f0.value=+v+hz*5;if(v!==f0.value){f0.dispatchEvent(new Event('input'));f0.dispatchEvent(new Event('change'))}padNav.t=T}
    const d=slide?'':vt?'v'+vt:hz?'h'+hz:'';
    if(d&&(d!==padNav.d||T-padNav.t>(padNav.r?120:380))){padNav.r=d===padNav.d;padNav.d=d;padNav.t=T;padFocus(menu,vt?0:hz,vt)}
    if(!d){padNav.d='';padNav.r=false}
    const f=document.activeElement,inMenu=f&&menu.contains(f)&&f!==document.body,card=typeof picking!=='undefined'&&picking&&!setOpen;
    if(Math.abs(ry)>.3){const s=padScroller(menu);if(s)s.scrollTop+=ry*12}
    if((edge(0)||edge(2)||edge(3))&&pickFresh(menu));
    else if(OSK&&(edge(2)||edge(3)||edge(8)||edge(9)||edge(17))){if(edge(2))oskDel();else if(edge(3))oskType(' ');else if(edge(9))oskShut()}
    else if(edge(0)){if(inMenu&&oskable(f))oskOpen(f);else if(inMenu){f.click();const m=padMenu();if(m===menu)padReturn(m)}else padFocus(menu,0,1)}
    else if(edge(1))padBack(menu);
    else if(edge(3)&&card)document.querySelector('.curseoff button:not([disabled])')?.click();
    else if(edge(2)&&card)$('rerollB')?.click();
    else if(edge(8)||edge(17))padPress('T');
    else if(edge(9)){if(menu.id==='ov'){if(!(typeof choosing!=='undefined'&&choosing))padPress('En')}else if(menu.id!=='title'&&menu.id!=='lobby')padBack(menu)}
    else if(menu.id==='ov'&&(edge(4)||edge(5)))padShoulder(edge(5)?1:-1);
  }else if(cineNow()){
    if(edge(0)||edge(9))padPress('En');
  }else{
    for(const i in PADB)if(bs[+i])now[PADB[i]]=1;
    if(sx<-.45)now.L=1;if(sx>.45)now.R=1;if(sy>.6)now.D=1;
  }
  padMark(menu);
  for(const k in now)if(!padPrev[k])press(k);else held[k]=true;
  for(const k in padPrev)if(!now[k])held[k]=kbHeld[k]||false;
  padPrev=now;padBtn=bs;
  padAim=!menu&&Math.hypot(rx,ry)>.45?{x:rx,y:ry}:null;
}
/* give action a the button n; whatever n did before moves to a's old button */
function setPadBind(a,n){const old=padBtnsFor(a)[0],was=PADB[n]||'';if(was===a)return;const b={...(SET.padBinds||{})};b[n]=a;if(old!==undefined)b[old]=was;SET.padBinds=b;applyPad();saveSettings();refreshPrompts()}
addEventListener('gamepadconnected',e=>{if(PADCLAIM.has(e.gamepad.index))return;padIdx=e.gamepad.index;padAuto=padKind(e.gamepad.id);setInput('pad');refreshPrompts();
  toast((padAuto==='ps5'?'PS5 controller':padAuto==='ps4'?'PlayStation controller':'Controller')+' connected',`${kp('J')}: jump, ${kp('A')}: attack, ${kp('O')}: roll, ${kp('S')}: special, ${padName(9)}: pause`)});
addEventListener('gamepaddisconnected',e=>{if(e.gamepad.index===padIdx)padIdx=-1;if(activePad())return;const was=onPad();setInput('kb');toast('Controller disconnected');
  if(was&&typeof mode!=='undefined'&&mode==='play'&&!paused&&!padMenu())setPaused(true)});
