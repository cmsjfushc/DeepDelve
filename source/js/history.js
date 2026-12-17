/* Deepdelve: past runs. Every finished run (not the training yard or duels) is kept in save.hist, newest
   first, up to 30: hero, kind of run, floor reached, what ended it, time, kills, gold and the boons taken.
   Camp > Records > Past runs lists them in the #achs panel (achOpen, like Achievements). */
const HIST_MAX=30;
function histKind(){return typeof weekly!=='undefined'&&weekly?'Weekly':daily?'Daily':typeof RUSH!=='undefined'&&RUSH?'Boss Rush':''}
{const _er=endRun;endRun=function(won){let e=null;
  try{if(pl&&!training&&!(typeof duelOn==='function'&&duelOn())&&(mode==='play'||mode==='trans')){
    const boons=(pl.cards||[]).map(id=>CARD[id]).filter(c=>c&&c.t!=='curse');
    e={at:Date.now(),cls:pl.cls,fl:depth,won:!!won,kind:histKind(),cause:won?'':(pl.cause||''),t:RS?RS.t:0,kills:pl.kills||0,gold:pl.gold||0,lvl:pl.lvl||1,
      diff:DIF&&DIF.n||'',boons:boons.map(c=>c.n).slice(0,12),nb:boons.length}}}catch(err){}
  const r=_er.apply(this,arguments);
  if(e){if(!Array.isArray(save.hist))save.hist=[];save.hist.unshift(e);save.hist.length=Math.min(save.hist.length,HIST_MAX);saveGame()}
  return r}}
const histTime=t=>{const s=Math.floor(t/60);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function openHist(){achOpen=true;const L=Array.isArray(save.hist)?save.hist:[];const box=cEl('div','abox hbox');
  const h=cEl('div','thead'),cl=cEl('button','go');live(cl,()=>'Close'+kx(onPad()?backKey():kp('P')));cl.onclick=closeAch;
  const wins=L.filter(e=>e.won).length,deep=L.reduce((m,e)=>Math.max(m,e.fl),0);
  h.append(cEl('h2','','Past runs'),cEl('span','',L.length?`${L.length} ${L.length===1?'run':'runs'}, ${wins} won, deepest floor ${deep}`:'No runs yet'),cl);box.append(h);
  if(!L.length)box.append(cEl('p','thint','Your runs will be listed here: how far you got, what ended it and the boons you took.'));
  const list=cEl('div','hlist');
  for(const e of L){const r=cEl('div','hrow'+(e.won?' won':''));
    const top=cEl('div','htop');top.append(cEl('b','',(CLS[e.cls]?.name||e.cls)+(e.kind?', '+e.kind:'')),cEl('span','hres',e.won?'Won on floor '+e.fl:'Floor '+e.fl+(e.cause?': '+e.cause:'')),
      cEl('em','',new Date(e.at).toLocaleDateString(undefined,{month:'short',day:'numeric'})));
    const st=cEl('p','hstat',`${histTime(e.t)} long, level ${e.lvl}, ${e.kills} ${e.kills===1?'foe':'foes'} slain, ${e.gold} gold${e.diff?', '+e.diff:''}`);
    const bn=cEl('p','hboons',e.nb?'Boons: '+e.boons.join(', ')+(e.nb>e.boons.length?` and ${e.nb-e.boons.length} more`:''):'No boons');
    r.append(top,st,bn);list.append(r)}
  box.append(list);$('achs').replaceChildren(box);$('achs').hidden=false;cl.focus()}
{const _bh=buildHub;buildHub=function(){const r=_bh.apply(this,arguments);try{const rl=$('ov').querySelector('.cpage[data-p=records] .rlist');
  if(rl&&!rl.querySelector('.histb')){const b=cEl('button','rrow histb');b.dataset.k='Past runs';b.append(cEl('b','','Past runs'),cEl('span','','Your last '+HIST_MAX+' runs, and what ended them'),cEl('em','',String((save.hist||[]).length)));b.onclick=openHist;rl.append(b)}}catch(e){}return r}}
