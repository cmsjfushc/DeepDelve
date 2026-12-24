/* Deepdelve: fixes from the impeccable critique of the menus and HUD (the CSS is at the end of index.html's styles).
   Ready abilities glow brass, an empty flask count turns ember, the title screen says why some choices are greyed
   out, and Settings gets jump links to its groups. */
{const _h=hud;hud=function(){const r=_h.apply(this,arguments);if(!pl)return r;
  const sp=$('sp'),rl=$('rl'),f=$('flasks');if(sp){sp.classList.toggle('rdy',!(pl.scd>0));sp.classList.toggle('cd',pl.scd>0)}if(rl)rl.classList.toggle('rdy',!(pl.rcd>0));if(f)f.classList.toggle('out',pl.pot<=0);return r}}
{const _bt=buildTitle;buildTitle=function(){const r=_bt.apply(this,arguments);try{const t=$('title'),dis=[...t.querySelectorAll('button.tbtn[disabled]')];
  if(dis.length&&!t.querySelector('.tnote')){const n=cEl('p','tnote',typeof choosing!=='undefined'&&choosing?'New Run and Daily Run open once you begin a save.':'Daily Run opens again tomorrow.');dis.at(-1).after(n)}}catch(e){}return r}}
{const _bs=buildSettings;buildSettings=function(){const r=_bs.apply(this,arguments);try{const st=$('settings'),hs=[...st.querySelectorAll('h3')];if(hs.length>2&&!st.querySelector('.sjump')){
  const nav=cEl('div','sjump');for(const h of hs){const b=document.createElement('button');b.textContent=h.textContent;b.onclick=()=>h.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});nav.append(b)}hs[0].before(nav)}}catch(e){}return r}}
// the pause line names the weapon, now that the HUD shows it only when you carry two
{const _bp=buildPause;buildPause=function(){const r=_bp.apply(this,arguments);try{const sub=$('pause').querySelector('.psub');if(sub&&pl&&!/ with /.test(sub.textContent)){const w=CLS[pl.cls].weps[pl.wep];sub.textContent=sub.textContent.replace(/\. /,', with the '+(w||'').toLowerCase()+'. ')}}catch(e){}return r}}

/* a click on the dark beside a window closes it, as Esc does: not a window that waits for a choice, and never the one-time recovery code */
for(const id of ['achs','settings','pick']){const o=$(id);if(!o)continue;let dn=false;const out=e=>e.target===o&&e.offsetX<o.clientWidth;
  o.addEventListener('pointerdown',e=>{dn=out(e)});
  o.addEventListener('click',e=>{if(!dn||!out(e))return;dn=false;
    if(id==='settings')closeSettings();else if(id==='achs'){if(o.querySelector('.abox')&&!o.querySelector('.rcode,.xmascv'))closeAch()}
    else if(folkOpen)closeFolk();else if(bestOpen)closeBestiary();else if(wardOpen)closeWardrobe()})}

/* second round (audit, adapt, harden) */
// A2: pausing from the keyboard puts focus on Resume, as a controller already does
{const _sp=setPaused;setPaused=function(v){const r=_sp.apply(this,arguments);if(v&&inputMode==='kb')setTimeout(()=>{const b=$('pause')&&!$('pause').hidden&&$('pause').querySelector('button');if(b&&!(document.activeElement&&$('pause').contains(document.activeElement)))b.focus()},0);return r}}
// A3, A4: messages are read out by screen readers; the game picture has a name
{const t=$('toast');if(t){t.setAttribute('role','status');t.setAttribute('aria-live','polite')}const c=$('cv');if(c){c.setAttribute('role','img');c.setAttribute('aria-label','Deepdelve game view')}}
// H2: closing or reloading the page in the middle of a run asks first (the run's gold is only kept when it ends)
addEventListener('beforeunload',e=>{if(typeof mode!=='undefined'&&mode==='play'&&pl&&pl.state!=='dead'&&!(typeof training!=='undefined'&&training)&&!window.TEST_NS){e.preventDefault();e.returnValue=''}});

/* the Controls list under the game says the keys you really have: it follows Settings > Keys and a French keyboard */
function keyHelp(){
  const el=document.querySelector('.info .keys:not(.padkeys):not(.tkeys)');if(!el)return;
  const k=a=>Object.keys(KM).filter(x=>KM[x]===a&&!(x in FIXED)).slice(0,2).map(keyName),one=a=>k(a).sort((x,y)=>/[←-↓]/.test(x)-/[←-↓]/.test(y)).slice(0,1),/* the letter before the arrow */jump=k('J').includes('Space')?['Space',...k('J').filter(x=>x!=='Space').slice(-1)]:k('J');
  const L=[[[...one('L'),...one('R')],': run. Keep going one way to sprint',''],[jump,': jump, again to double-jump'],[[...one('A'),'click'],': attack, hold to charge a heavy'],
    [[...one('S'),'right-click'],': special'],[k('O'),': dodge roll, or air dodge in the air'],[[],'Roll just as a blow lands: perfect dodge'],[k('B'),': parry (Knight, Paladin)'],[one('F'),': flask'],[one('W'),': swap weapon'],
    [one('D'),': use, trade or take what is beside you'],[one('D'),' + attack in the air: down-strike (bounce off foes and spikes)'],[one('D'),' + jump: drop through planks'],
    [SET.hotbar===false?[]:['1','2','3','4'],': special, flask, swap and rally'],[one('T'),': skills'],[one('H'),': rally a fallen recruit, raise a soul (Necromancer) or change beast (Beast Tamer)'],[one('Y'),': orders for your recruits'],[['Esc',...one('P')],': pause'],[one('M'),': sound on/off']];
  el.replaceChildren(...L.filter(([ks,t])=>ks.length||t.startsWith('Roll')).map(([ks,t,sep])=>{const s=document.createElement('span');ks.forEach((x,i)=>{if(i&&sep!=='')s.append('/');const b=document.createElement('kbd');b.textContent=x;s.append(b)});s.append(t);return s}))}
{const _rp=refreshPrompts;refreshPrompts=function(){const r=_rp.apply(this,arguments);keyHelp();return r}}
setTimeout(keyHelp,0);/* once every script has added its keys */
