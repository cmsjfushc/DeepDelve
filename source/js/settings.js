/* Deepdelve: Settings (volume, screen shake, fullscreen, key rebinding) and the pause menu. */
/* ---------- key bindings: rebindable actions; a few keys are fixed so you can never lock yourself out ---------- */
const ACTIONS=[['L','Move left'],['R','Move right'],['J','Jump'],['D','Down, use, drop'],['A','Attack'],['O','Dodge roll'],['B','Parry (Knight, Paladin)'],['S','Special'],['F','Flask'],['W','Swap weapon'],['T','Skills'],['P','Pause'],['M','Sound on/off']];
const DEFBIND={L:['arrowleft','a'],R:['arrowright','d'],J:[' ','arrowup','w','z'],D:['arrowdown','s'],A:['j','x'],O:['k','shift','c','l'],B:['f','i'],S:['e','u'],F:['q'],W:['g','v'],T:['t'],P:['p'],M:['m']};
const FIXED={escape:'P',enter:'En','1':'c1','2':'c2','3':'c3','4':'c4','5':'c5','6':'c6','7':'c7','8':'c8','9':'c9',r:'Rs'};
const SET_DEF={master:100,music:100,sfx:100,voice:100,ui:100,heart:true,shake:true,binds:null,hitstop:'full',flash:true,slowmo:true,nums:true,hpbars:true,aim:'full',padIcons:'auto',rumble:'full',padBinds:null,minis:'off',attackDir:'mouse'};
let SET={...SET_DEF};
try{const s=JSON.parse(localStorage.getItem('deepdelve-settings'));if(s&&typeof s==='object')SET={...SET_DEF,...s}}catch(e){}
/* attacks follow the mouse again (asked for): everyone is moved back to it once; Settings can still change it */
if(SET.aimV!==2){SET.attackDir='mouse';SET.aimV=2;try{localStorage.setItem('deepdelve-settings',JSON.stringify(SET))}catch(e){}}
function bindsNow(){const b={};for(const[a]of ACTIONS)b[a]=[...(SET.binds&&Array.isArray(SET.binds[a])?SET.binds[a]:DEFBIND[a])];return b}
function applyBinds(){
  const b=bindsNow();for(const k of Object.keys(KM))delete KM[k];
  for(const[a]of ACTIONS)for(const k of b[a])if(!(k in FIXED))KM[k]=a;
  Object.assign(KM,FIXED);
}
applyBinds();
/* a French keyboard is noticed by its first Q or A press (core.js); keys the player chose are left alone */
function setAzerty(on){if(!!SET.azerty===on)return;SET.azerty=on;azertyBinds();applyBinds();saveSettings();refreshPrompts()}
function azertyBinds(){DEFBIND.L[1]=SET.azerty?'q':'a';DEFBIND.F[0]=SET.azerty?'a':'q'}
azertyBinds();applyBinds();
function saveSettings(){try{localStorage.setItem('deepdelve-settings',JSON.stringify(SET))}catch(e){}}
function applyAudio(){
  if(typeof MG!=='undefined'&&MG)MG.gain.value=muted?0:.55*SET.master/100;
  if(typeof MUS!=='undefined'&&MUS)MUS.gain.value=.7*SET.music/100;
  if(typeof SFXG!=='undefined'&&SFXG)SFXG.gain.value=SET.sfx/100;
}

/* ---------- fullscreen: the frame fills the screen, the game keeps its 16:9 shape ---------- */
function toggleFullscreen(){
  try{if(document.fullscreenElement)document.exitFullscreen();else $('frame').requestFullscreen?.()}catch(e){}
}
document.addEventListener('fullscreenchange',()=>{if(setOpen)buildSettings()});

/* ---------- pause menu ---------- */
let setOpen=false,abandonArm=false,rebind=null;
function setPaused(v){
  paused=v;abandonArm=false;const pm=$('pause');if(!pm)return;
  if(v){buildPause();pm.hidden=false;if(inputMode==='pad')pm.querySelector('button')?.focus()}
  else{pm.hidden=true;if(setOpen)closeSettings()}
}
function mkBtn(txt,cls,fn){const b=document.createElement('button');b.className=cls;b.textContent=txt;b.onclick=fn;return b}
function buildPause(){
  const pm=$('pause'),box=document.createElement('div');box.className='pbox';
  const h=document.createElement('h2');h.textContent='Paused';
  const sub=document.createElement('p');sub.className='psub';sub.textContent=pl?`${CLS[pl.cls].name} on floor ${depth}, ${FLOORS[depth-1]}. ${DIF.n} difficulty.`:'';
  const col=document.createElement('div');col.className='pcol';
  col.append(mkBtn('Resume'+kx(kp('P')),'go',()=>setPaused(false)),mkBtn('Settings','go alt',openSettings),mkBtn('Skills'+kx(kp('T')),'go alt',()=>{setPaused(false);openTree()}),
    mkBtn(abandonArm?'Really abandon this run?':'Abandon run','go alt danger',()=>{if(!abandonArm){abandonArm=true;buildPause();pm.querySelector('.danger')?.focus();return}setPaused(false);if(pl&&pl.state!=='dead'){pl.hp=0;pl.state='dead';pl.t=79;pl.cause='Abandoned the descent'}}));
  box.append(h,sub,col);
  if(typeof pauseExtras==='function')box.append(...pauseExtras());
  pm.replaceChildren(box);
}

/* ---------- settings screen ---------- */
function openSettings(){setOpen=true;rebind=null;buildSettings();$('settings').hidden=false;$('settings').querySelector('input,button')?.focus()}
function closeSettings(){setOpen=false;rebind=null;$('settings').hidden=true;if(paused){buildPause();$('pause').querySelector('button')?.focus()}else if(typeof atCamp==='function'&&atCamp())buildHub()}
function buildSettings(){
  const st=$('settings'),box=document.createElement('div');box.className='sbox';
  const head=document.createElement('div');head.className='thead';const h=document.createElement('h2');h.textContent='Settings';
  head.append(h,mkBtn('Done'+kx(backKey()),'go',closeSettings));
  const sec=(t)=>{const s=document.createElement('h3');s.textContent=t;return s};
  const slider=(key,label)=>{const row=document.createElement('label');row.className='srow';const n=document.createElement('span');n.textContent=label;
    const r=document.createElement('input');r.type='range';r.min=0;r.max=100;r.step=5;r.value=SET[key];const v=document.createElement('b');v.textContent=SET[key]+'%';
    r.oninput=()=>{SET[key]=+r.value;v.textContent=r.value+'%';applyAudio();saveSettings()};r.onchange=()=>{if(key==='sfx')sfx('hit');if(key==='master'||key==='ui')sfx('coin');if(key==='voice'&&typeof voiceTest==='function')voiceTest()};
    row.append(n,r,v);return row};
  const toggle=(label,on,fn)=>{const row=document.createElement('div');row.className='srow';const n=document.createElement('span');n.textContent=label;const b=mkBtn(on?'On':'Off','tog'+(on?' on':''),fn);row.append(n,b);return row};
  const audio=document.createElement('div');audio.className='sgrid';
  audio.append(slider('master','Master volume'),slider('music','Music'),slider('sfx','Sound effects'),slider('voice','Boss voices'),slider('ui','Pickups and menus'),
    toggle('Heartbeat when low on health',SET.heart!==false,()=>{SET.heart=SET.heart===false;saveSettings();buildSettings()}),
    toggle('Screen shake',SET.shake,()=>{SET.shake=!SET.shake;saveSettings();buildSettings();st.querySelector('.tog')?.focus()}),
    toggle('Fullscreen',!!document.fullscreenElement,toggleFullscreen));
  const gfxRow=()=>{let low=false;try{low=localStorage.getItem('deepdelve-gfx')==='low'}catch(e){}
    const r=toggle('Low graphics (smoother on slow computers)',low,()=>{try{localStorage.setItem('deepdelve-gfx',low?'std':'low')}catch(e){}toast(low?'Standard graphics':'Low graphics','Takes effect the next time you open the game.');buildSettings()});r.querySelector('button').dataset.set='gfx';return r};
  const combat=document.createElement('div');combat.className='sgrid';
  const cyc=(label,key,opts,names)=>{const row=document.createElement('div');row.className='srow';const n=document.createElement('span');n.textContent=label;const cur=SET[key];
    const b=mkBtn(names[opts.indexOf(cur)]||names[0],'tog'+(cur!==opts[0]?' on':''),()=>{SET[key]=opts[(opts.indexOf(SET[key])+1)%opts.length];saveSettings();buildSettings();st.querySelector('[data-set='+key+']')?.focus()});b.dataset.set=key;row.append(n,b);return row};
  const tg=(label,key)=>{const r=toggle(label,SET[key]!==false,()=>{SET[key]=SET[key]===false;saveSettings();buildSettings();st.querySelector('[data-set='+key+']')?.focus()});r.querySelector('button').dataset.set=key;return r};
  combat.append(cyc('Short freeze on hits','hitstop',['off','low','full'],['Off','Low','Full']),tg('Screen flashes','flash'),tg('Slow motion','slowmo'),tg('Damage numbers','nums'),tg('Foe health bars','hpbars'),
    cyc('Aim assist (bow, fire)','aim',['off','low','full'],['Off','Low','Full']),cyc('Mini-bosses','minis',['off','on'],['Off','On']),...(onPad()||onTouch()?[]:[cyc('Attacks go','attackDir',['mouse','face'],['Toward the mouse','Where you face'])]),tg('Hold attack to charge','charge'),...(onPad()||onTouch()?[]:[tg('Skill bar on 1 to 4','hotbar')]),gfxRow(),cyc('HUD size','hud',['m','s','l'],['Medium','Small','Large']),tg('Tips for new players','tips'));
  if(RM){const m=document.createElement('p');m.className='snote';m.textContent='Your device asks for reduced motion, so shake, flashes and slow motion stay off.';combat.append(m)}
  if(muted){const m=document.createElement('p');m.className='snote';m.textContent='Sound is muted.'+(onPad()||onTouch()?'':` Press ${kp('M')} to turn it back on.`);audio.append(m,mkBtn('Turn sound on','tog',()=>{toggleMute();buildSettings()}))}
  if(onPad()){box.append(head,sec('Controller'),...padSettings(cyc),sec('Sound and screen'),audio,sec('Combat'),combat);const y=st.scrollTop;st.replaceChildren(box);st.scrollTop=y;return}
  if(onTouch()){box.append(head,sec('Sound and screen'),audio,sec('Combat'),combat);const y=st.scrollTop;st.replaceChildren(box);st.scrollTop=y;return}/* no key names on a phone; they come back the moment a key is pressed */
  const keys=document.createElement('div');keys.className='kgrid';const b=bindsNow();
  for(const[a,label]of ACTIONS){const row=document.createElement('div');row.className='krow';const n=document.createElement('span');n.textContent=label;const chips=document.createElement('div');chips.className='chips';
    b[a].forEach((k,i)=>{const c=mkBtn(rebind&&rebind.a===a&&rebind.i===i?'Press a key…':keyName(k),'chip'+(rebind&&rebind.a===a&&rebind.i===i?' wait':''),()=>startRebind(a,i));
      if(b[a].length>1){const x=document.createElement('i');x.textContent='×';x.title='Remove';x.onclick=ev=>{ev.stopPropagation();setBind(a,b[a].filter((_,j)=>j!==i))};c.append(x)}chips.append(c)});
    if(b[a].length<4)chips.append(mkBtn(rebind&&rebind.a===a&&rebind.i===b[a].length?'Press a key…':'+','chip add'+(rebind&&rebind.a===a&&rebind.i===b[a].length?' wait':''),()=>startRebind(a,b[a].length)));
    row.append(n,chips);keys.append(row)}
  const note=document.createElement('p');note.className='snote';note.textContent=rebind?'Press the new key, or Esc to cancel.':'Click a key to change it, + to add another. Esc always pauses, Enter and the number keys always work at camp.';
  const foot=document.createElement('div');foot.className='hbtns';foot.append(mkBtn('Reset keys to default','go alt',()=>{SET.binds=null;applyBinds();saveSettings();refreshPrompts();buildSettings()}));
  box.append(head,sec('Sound and screen'),audio,sec('Combat'),combat,sec('Keys'),keys,note,foot);
  st.replaceChildren(box);
}
/* the controller's own page: button names, rumble, and what each button does */
function padSettings(cyc){
  const o=document.createElement('div');o.className='sgrid';
  o.append(cyc('Button names','padIcons',['auto','ps5','ps4','xbox'],['Automatic','PS5','PS4','Xbox']),cyc('Rumble','rumble',['off','low','full'],['Off','Low','Full']));
  for(const b of o.querySelectorAll('button')){const f=b.onclick,k=b.dataset.set;b.onclick=()=>{f();refreshPrompts();$('settings').querySelector('[data-set='+k+']')?.focus();if(k==='rumble')padRumble(.8,220)}}
  const keys=document.createElement('div');keys.className='kgrid';
  for(const[a,label]of ACTIONS){if('LRDM'.includes(a))continue;const names=padBtnsFor(a).map(padName).join(' / ')||'None';
    const row=document.createElement('div');row.className='krow';const n=document.createElement('span');n.textContent=label;const chips=document.createElement('div');chips.className='chips';
    if(a==='T'||a==='P'){const k=document.createElement('kbd');k.textContent=names;chips.append(k)}
    else{const c=mkBtn(padBind===a?'Press a button…':names,'chip'+(padBind===a?' wait':''),()=>{padBind=a;buildSettings();$('settings').querySelector('.chip.wait')?.focus()});c.dataset.set='pad'+a;chips.append(c)}
    row.append(n,chips);keys.append(row)}
  const note=document.createElement('p');note.className='snote';note.textContent=padBind?`Press the new button, or ${padName(9)} to cancel.`:'Choose an action, then press the button you want. The two swap places.';
  const foot=document.createElement('div');foot.className='hbtns';const rs=mkBtn('Reset buttons to default','go alt',()=>{SET.padBinds=null;applyPad();saveSettings();refreshPrompts();$('settings').querySelector('[data-set=padreset]')?.focus()});rs.dataset.set='padreset';foot.append(rs);
  return[o,keys,note,foot]}
function setBind(a,list){if(!SET.binds)SET.binds=bindsNow();SET.binds[a]=list;applyBinds();saveSettings();refreshPrompts();buildSettings()}
function startRebind(a,i){rebind={a,i};buildSettings();$('settings').querySelector('.chip.wait')?.focus()}
addEventListener('keydown',e=>{
  if(!rebind)return;e.preventDefault();e.stopImmediatePropagation();
  for(const x in kbHeld)kbHeld[x]=false;const k=e.key.toLowerCase(),{a,i}=rebind;rebind=null;
  if(k==='escape'){buildSettings();return}
  if(k in FIXED){buildSettings();toast(keyName(k)+' is reserved','Pick another key');return}
  const b=bindsNow();let moved='';
  for(const[o]of ACTIONS)if(o!==a&&b[o].includes(k)){b[o]=b[o].filter(x=>x!==k);moved=ACTIONS.find(x=>x[0]===o)[1]}
  const cur=b[a];let list;
  if(i<cur.length){list=cur.slice();list[i]=k;list=list.filter((x,j)=>x!==k||j===i)}else list=cur.filter(x=>x!==k).concat(k);
  if(!SET.binds)SET.binds={};for(const[o]of ACTIONS)SET.binds[o]=b[o];SET.binds[a]=list;
  applyBinds();saveSettings();refreshPrompts();buildSettings();
  if(moved)toast(keyName(k)+' moved','It no longer does: '+moved);
},true);
