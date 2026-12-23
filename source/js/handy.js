'use strict';
/* Deepdelve v5.9, recruits and handy fixes: portraits and Let go in the Barracks, player 2 sees and rallies the fallen,
   a Reset can be undone, a small "Saved" in a run, Low graphics by itself on slow computers, and skills taken back for gold. */
/* ---------- recruits: portraits ---------- */
/* each path has its own cloak, so a promoted recruit looks the part in camp and in the fight */
const CCAPE={guardian:['#6c7484','#343a46'],berserker:['#9a2a22','#4a100e'],captain:['#b8862c','#5c3e10'],sharpshooter:['#3a6a34','#1a3418'],skirmisher:['#a8662c','#50300f'],warden:['#2a7a78','#103a3a'],
  pyromancer:['#c0481c','#5c1c08'],cleric:['#d8d2c0','#8a8470'],arcanist:['#3a56b8','#182660']};
function drawRecruit(g,m){const H=HIRE[m.k],pe={cls:H.cls,x:0,y:0,face:1,state:'normal',t:20,onGround:true,vx:0,vy:0,run:0,runP:0,land:0,jsq:0,wep:Math.min(3,1+Math.floor((m.lv||1)/5)),aimA:0,cd:0,ci:0,h:26,w:10,_cape:'base',_glow:'none',plume:null,cape:mkChain(7,0,-18,3.1)};
  const P=heroPose(pe,0),J=rig(RIG[pe.cls],P);for(let i=0;i<40;i++)updChain(pe.cape,J.sB[0]-.6,J.sB[1]+1,-.05,.24,0);
  const S=g.canvas.width,base=CAPE[H.cls],keep=base.slice(),hc=m.cls&&CCAPE[m.cls]||H.cape;base[0]=hc[0];base[1]=hc[1];
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,S,S);const k=S/22;g.setTransform(k,0,0,k,S*.46,S*1.42);
  try{drawHero(g,pe,P,0,0)}finally{base[0]=keep[0];base[1]=keep[1];TINT=null}}
{const _d=drawAlly;drawAlly=function(g,a,al){const c=a.cr&&a.cr.cls&&CCAPE[a.cr.cls],H=c&&HIRE[a.k];if(!c)return _d.apply(this,arguments);const was=H.cape;H.cape=c;try{return _d.apply(this,arguments)}finally{H.cape=was}}}
/* ---------- recruits: letting one go ---------- */
function letGo(m){const L=crewList(),i=L.findIndex(q=>q.id===m.id);if(i<0)return;L.splice(i,1);crewSel();saveGame();sfx('pick');buildHub();toast(m.name+' has left your company','There is room for someone new')}
{const _b=buildBarracks;buildBarracks=function(pg){_b(pg);const L=crewList(),B=[...pg.querySelectorAll('.pblock')].slice(1);
  L.forEach((m,i)=>{const d=B[i];if(!d)return;d.classList.add('crewb');const c=document.createElement('canvas');c.width=c.height=168;c.className='crewpic';c.setAttribute('aria-hidden','true');try{drawRecruit(c.getContext('2d'),m)}catch(e){console.error(e)}d.prepend(c);
    const b=mkBtn('Let go','chip',()=>{if(b.dataset.arm){letGo(m);return}b.dataset.arm=1;b.textContent=`Let ${m.name} go for good? Press again`;setTimeout(()=>{if(b.isConnected){delete b.dataset.arm;b.textContent='Let go'}},4000)});b.dataset.k='cg-'+m.id;const r=d.querySelector('.diffs');if(r)r.append(b)})}}
if(typeof atCamp==='function'&&atCamp())buildHub();
/* ---------- recruits: player 2 ---------- */
/* the banners of the fallen travel to guests, who can rally them (the host answers their H, and the message goes to them) */
SYNC_ARR.push('GR');
{const _h=hire;hire=function(){if(isClient())return;if(!isHost()||!pl||!pl.inp||pl.inp.src!=='net')return _h.apply(this,arguments);
  const n=GR.length,p=pl;try{return _h.apply(this,arguments)}finally{if(GR.length<n){pl=PLAYERS[0]||p;try{toast(p.name+' rallied a fallen recruit')}finally{pl=p}}}}}
/* ---------- a Reset can be undone ---------- */
const UNDOKEY='deepdelve-undo',UNDODAYS=7;
function undoGet(){try{const u=JSON.parse(localStorage.getItem(UNDOKEY));return u&&u.save&&u.save.cls&&Date.now()-u.at<UNDODAYS*864e5&&u.who===(LB&&LB.id||'')?u:null}catch(e){return null}}
{const _w=wipeSlot;wipeSlot=function(n){try{const d=slotData(n);if(d.save&&d.save.cls&&(d.save.runs||d.save.gold))localStorage.setItem(UNDOKEY,JSON.stringify({save:d.save,best:d.best||0,at:Date.now(),who:LB&&LB.id||''}))}catch(e){}return _w.apply(this,arguments)}}
{const _o=openSaves;openSaves=function(){const r=_o.apply(this,arguments),u=undoGet(),box=$('achs').querySelector('.abox');if(!box)return r;
  const note=[...box.querySelectorAll('.thint')].find(p=>/cannot be undone/.test(p.textContent));if(note)note.textContent=note.textContent.replace('It cannot be undone.',`You can undo it on this device for ${UNDODAYS} days.`);
  if(!u)return r;const row=box.querySelector('.sbtns'),hero=u.save.lock&&CLS[u.save.lock.cls]?CLS[u.save.lock.cls].name:'your old save';
  const b=mkBtn('Undo reset','go alt',()=>{if(!b.dataset.arm){b.dataset.arm=1;b.textContent='Bring the old save back? Press again';b.classList.add('arm');setTimeout(()=>{if(b.isConnected){delete b.dataset.arm;b.textContent='Undo reset';b.classList.remove('arm')}},4000);return}
    const f=JSON.stringify({game:'deepdelve',kind:'save',format:1,best:u.best,save:u.save});if(loadSaveInto(SLOT,f)!==false)try{localStorage.removeItem(UNDOKEY)}catch(e){}});b.dataset.k='undo';
  if(row)row.append(b);const p=document.createElement('p');p.className='thint';p.textContent=`Undo reset brings back ${hero}, with ${nf(u.save.gold||0)} gold and ${nf(u.save.runs||0)} runs. It replaces the save you have now.`;if(note)note.after(p);return r}}
/* ---------- "Saved", small, now and then in a run ---------- */
{const el=document.createElement('div');el.id='savedn';el.textContent='Saved';el.setAttribute('aria-hidden','true');document.querySelector('.stage').append(el);let last=-1e9,fl=-1;
 const st=document.createElement('style');st.textContent='#savedn{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);font:600 13px var(--ui);color:var(--ink);background:rgba(12,14,19,.78);padding:3px 10px;border-radius:3px;opacity:0;transition:opacity .25s;pointer-events:none;z-index:4}#savedn.on{opacity:1}.webback{margin:12px 0 4px}.webback .chip{color:var(--acc);border:1px solid #6b5a36;background:none;padding:8px 14px;border-radius:3px;min-height:44px;font:600 14px var(--ui);cursor:pointer}.webback .chip:disabled{color:var(--mute);border-color:#3a3f4a;cursor:default}.webback .webnote{margin:6px 0 0}.crewb{position:relative}.crewb:after{content:"";display:block;clear:both}.crewpic{float:left;width:84px;height:84px;margin:0 14px 8px 0;background:radial-gradient(circle at 50% 40%,#2c3442,#12161d);border:1px solid #5a4c30;border-radius:3px}';document.head.append(st);
 const _r=runSave;runSave=function(){const r=_r.apply(this,arguments);if(r&&!document.hidden&&(depth!==fl||performance.now()-last>120000)){let ok=false;try{ok=(localStorage.getItem(slotKey(SLOT))||'').includes('"t":'+save.t)}catch(e){}
   if(ok){fl=depth;last=performance.now();el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('on'),1600)}}return r}}
/* ---------- Low graphics by itself ---------- */
/* only if the player never touched the switch; the picture size is fixed while the game is open, so it starts next time */
{const _p=perfWatch;perfWatch=function(now){const was=perfTold;_p(now);if(!was&&perfTold&&K>2)try{if(localStorage.getItem('deepdelve-gfx')===null){localStorage.setItem('deepdelve-gfx','low');toast('Running slowly here','Low graphics turns on the next time you open the game. You can change it in Settings.')}}catch(e){}}}
/* ---------- take back the last skill ---------- */
const backCost=n=>40+20*n;
{const _bt=buildTree;buildTree=function(){_bt();const sec=$('tree').querySelector('.webbox');if(!sec||!tt||mode==='play'||mode==='trans')return;const R=tt.ranks;let n=0;while(R['wb'+(n+1)])n++;if(!n)return;
  const W=webState(tt.cls,R),last=W.picks[n-1],c=backCost(n),box=$('tree').querySelector('.tbox'),p=document.createElement('div');p.className='webback';
  const b=mkBtn(`Take back ${last.n}, ${nf(c)} gold`,'chip',()=>{if(save.gold<c||!R['wb'+n]||R['wb'+(n+1)])return;save.gold-=c;delete R['wb'+n];tt.pts++;saveGame();sfx('coin');const y=box.scrollTop;buildTree();const q=$('tree').querySelector('.tbox');if(q)q.scrollTop=y;$('tree').querySelector('[data-k=webback]')?.focus({preventScroll:true})});b.dataset.k='webback';b.disabled=save.gold<c;
  const s=document.createElement('p');s.className='webnote';s.textContent=save.gold<c?`You get its skill point back. You have ${nf(save.gold)} gold.`:'You get its skill point back and can choose again. Skills come off one at a time, newest first.';p.append(b,s);
  const th=sec.querySelector('.webrow');th?th.after(p):sec.append(p)}}
