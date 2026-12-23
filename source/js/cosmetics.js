/* Deepdelve: cosmetics. Cape colours and weapon glows per hero, unlocked by endings, Heat badges, achievements and
   secret rooms, picked at camp in the Wardrobe with a live preview. Purely visual. */
const CAPES=[
 {id:'base',n:'House colours',c:null,req:'Always yours.',ok:()=>true},
 {id:'victor',n:'Victor\'s gold',c:['#b8862a','#6a4410'],req:'Beat the Ember Warden (floor 4) with this hero.',ok:c=>cosStored(c,'cape','victor')},
 {id:'drowned',n:'Drowned King\'s sea-green',c:['#2a7a70','#0e3a36'],req:'Beat the Drowned King (floor 5) with this hero.',ok:c=>cosStored(c,'cape','drowned')},
 {id:'ash',n:'Ashen grey',c:['#6a6670','#34323a'],req:'Beat the Drowned King (floor 5) at Heat 3 or more.',ok:()=>heatWon(3)},
 {id:'ember',n:'Living ember',c:['#c4501a','#6a1a08'],req:'Beat the Drowned King (floor 5) at Heat 5 or more.',ok:()=>heatWon(5)},
 {id:'void',n:'Void',c:['#2a1a3a','#08040e'],req:'Beat the Drowned King (floor 5) at Heat 7 or more.',ok:()=>heatWon(7)},
 {id:'bone',n:'Bone white',c:['#d8d0bc','#8a8270'],req:'Meet every foe and boss in the Bestiary.',ok:()=>!!(save.ach&&save.ach.bestiary_all)},
 {id:'royal',n:'Damned purple',c:['#5a1a6a','#2a0834'],req:'Slay a boss on Damned difficulty.',ok:()=>!!(save.ach&&save.ach.damned)},
 {id:'night',n:'Starless blue',c:['#1a2a5a','#080e26'],req:'Break open 10 secret walls.',ok:()=>(save.secrets||0)>=10}];
const GLOWS=[
 {id:'none',n:'No glow',c:null,req:'Always yours.',ok:()=>true},
 {id:'emberg',n:'Ember',c:'255,120,40',req:'Slay 100 foes in one run (Butcher).',ok:()=>!!(save.ach&&save.ach.butcher)},
 {id:'frost',n:'Frost',c:'120,210,255',req:'Clear a floor untouched.',ok:()=>!!(save.ach&&save.ach.untouched)},
 {id:'venom',n:'Venom',c:'120,240,110',req:'Find every lore page.',ok:()=>!!(save.ach&&save.ach.lorekeeper)},
 {id:'blood',n:'Blood',c:'230,40,50',req:'Beat the Drowned King (floor 5) at Heat 4 or more.',ok:()=>heatWon(4)},
 {id:'arcane',n:'Arcane',c:'190,120,255',req:'Break open 5 secret walls.',ok:()=>(save.secrets||0)>=5},
 {id:'holy',n:'Dawnlight',c:'255,236,170',req:'Beat the Drowned King (floor 5).',ok:()=>!!save.trueEnd}];
const cosStored=(c,k,id)=>!!(save.cos&&save.cos[c]&&(save.cos[c][k]||[]).includes(id));
const heatWon=n=>!!(save.heatWins&&save.heatWins[n]);
/* a save on another difficulty can never earn the Damned cape, so it isn't shown there */
const cosCan=(it,cls)=>it.id!=='royal'||it.ok(cls)||achCan('damned');
const cosOk=(cls,list,id)=>{const it=list.find(x=>x.id===id);return!!it&&it.ok(cls)};
function cosSel(cls){save.cosSel=save.cosSel||{};const s=save.cosSel[cls]||{cape:'base',glow:'none'};if(!cosOk(cls,CAPES,s.cape))s.cape='base';if(!cosOk(cls,GLOWS,s.glow))s.glow='none';return s}
function capeCol(cls){const s=cosSel(cls),C2=CAPES.find(x=>x.id===s.cape);return C2&&C2.c?C2.c[0]:(CAPE[cls]||CAPE.knight)[0]}
let COS_G=null;
{const _dh=drawHero;drawHero=function(g,p,P,ox,oy){cosRig(p.cls);const s=cosSel(p.cls),cp=CAPES.find(x=>x.id===(p._cape||s.cape)),gl=GLOWS.find(x=>x.id===(p._glow||s.glow)),base=CAPE[p.cls];let keep=null;
  if(cp&&cp.c&&base){keep=base.slice();base[0]=cp.c[0];base[1]=cp.c[1]}COS_G=gl&&gl.c?gl.c:null;
  try{return _dh(g,p,P,ox,oy)}finally{if(keep){base[0]=keep[0];base[1]=keep[1]}COS_G=null}}}
/* done when a hero is first drawn, because the newer heroes bring their own weapon drawing later */
function cosRig(k){const R=RIG[k];if(!R||!R.wpn||R.wpn.cos)return;const w=R.wpn;R.wpn=function(g,J,P){if(!COS_G||TINT)return w.call(this,g,J,P);g.save();g.shadowColor=`rgba(${COS_G},.95)`;g.shadowBlur=10+Math.sin(tk*.12)*3;try{w.call(this,g,J,P)}finally{g.restore()}};R.wpn.cos=1}
/* sparkles from a glowing weapon in play */
{const _t=tick;tick=function(){const r=_t();if(pl&&mode==='play'&&!paused&&tk%9===0){const s=cosSel(pl.cls),gl=GLOWS.find(x=>x.id===s.glow);if(gl&&gl.c)parts.push({x:pl.x+5+pl.face*rf(4,12),y:pl.y+rf(4,14),vx:0,vy:-rf(.2,.5),g:0,life:22,max:22,c:`rgb(${gl.c})`,s:.7,glow:1,fric:1})}return r}}
/* the wardrobe */
let wardOpen=false,wardPe=null,wardRaf=0;
function openWardrobe(){wardOpen=true;const cls=selCls,el=$('pick'),box=document.createElement('div');box.className='pbox wardbox';
  const h=document.createElement('h2');h.textContent=CLS[cls].name+'\'s wardrobe';const cv2=document.createElement('canvas');cv2.width=cv2.height=260;cv2.className='wardpic';
  wardPe={cls,x:0,y:0,face:1,state:'normal',t:0,onGround:true,vx:0,vy:0,run:0,runP:0,land:0,jsq:0,cape:mkChain(7,0,-18,3.1),plume:mkChain(4,0,-30,2.3),wep:save.cls[cls].wep};
  const s=cosSel(cls);const mkRow=(title,list,kind)=>{const w=document.createElement('div');const t=document.createElement('h4');t.textContent=title;const r=document.createElement('div');r.className='wardrow';
    for(const it of list){const ok=it.ok(cls);if(!cosCan(it,cls))continue;const b=document.createElement('button');b.className='wsw'+(s[kind]===it.id?' sel':'')+(ok?'':' lock');b.title=it.n+(ok?'':'. '+it.req);
      const sw=document.createElement('i');sw.style.background=kind==='cape'?(it.c?`linear-gradient(${it.c[0]},${it.c[1]})`:`linear-gradient(${(CAPE[cls]||CAPE.knight)[0]},${(CAPE[cls]||CAPE.knight)[1]})`):(it.c?`radial-gradient(rgba(${it.c},1),rgba(${it.c},.1))`:'#222');
      const n=document.createElement('span');n.textContent=it.n;if(!ok)n.append(Object.assign(document.createElement('small'),{textContent:it.req}));b.append(sw,n);
      b.onmouseenter=b.onfocus=()=>{wardPe['_'+kind]=it.id};b.onmouseleave=b.onblur=()=>{wardPe['_'+kind]=null};
      b.onclick=()=>{if(!ok){sfx('deny');return}save.cosSel=save.cosSel||{};save.cosSel[cls]={...cosSel(cls),[kind]:it.id};saveGame();sfx('pickup');const y=side.scrollTop;openWardrobe();$('pick').querySelector('.wardside').scrollTop=y};r.append(b)}
    w.append(t,r);return w};
  const side=document.createElement('div');side.className='wardside';side.append(mkRow('Cape',CAPES,'cape'),mkRow('Weapon glow',GLOWS,'glow'));
  side.prepend(Object.assign(document.createElement('p'),{className:'wardtip',textContent:(onTouch()?'Tap':onPad()?'Move to':'Point at')+' any of them to try it on, even a locked one.'}));
  const wrap=document.createElement('div');wrap.className='wardwrap';wrap.append(cv2,side);
  box.append(h,wrap,live(mkBtn('','go',closeWardrobe),()=>'Done'+kx(backKey())));el.replaceChildren(box);el.hidden=false;
  cancelAnimationFrame(wardRaf);const g=cv2.getContext('2d'),far=longArm(cls,wardPe.wep);const loop=()=>{if(!wardOpen)return;const pe=wardPe;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,260,260);
    const gr=g.createRadialGradient(130,150,10,130,150,130);gr.addColorStop(0,'rgba(255,170,90,.14)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,260,260);g.fillStyle='rgba(0,0,0,.5)';g.beginPath();g.ellipse(far?98:130,222,far?34:40,6,0,0,6.283);g.fill();
    pe.t++;const P=heroPose(pe,0),J=rig(RIG[pe.cls],P);updChain(pe.cape,J.sB[0]-.6,J.sB[1]+1,-.05+Math.sin(tk*.03)*.04,.24,0);if(fam(pe)==='knight')updChain(pe.plume,J.head[0]-1.6,J.head[1]-4,-.12,.12,0);
    far?g.setTransform(5.2,0,0,5.2,98,222):g.setTransform(6.2,0,0,6.2,130,222);g.lineJoin='round';g.lineCap='round';drawHero(g,pe,P,0,0);wardRaf=requestAnimationFrame(loop)};loop();
  if(inputMode==='pad')box.querySelector('.wsw')?.focus()}
function closeWardrobe(){if(!wardOpen)return;wardOpen=false;cancelAnimationFrame(wardRaf);$('pick').hidden=true;buildHub()}
addEventListener('keydown',e=>{if(wardOpen&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();closeWardrobe()}},true);
{const _pm=padMenu;padMenu=function(){if(wardOpen)return $('pick');return _pm()}}
{const _t=tick;tick=function(){if(wardOpen){if(pressed.has('P'))closeWardrobe();pressed.clear();return}return _t()}}
{const _bh=buildHub;buildHub=function(){_bh();const row=$('hub').querySelector('.hbtns');if(row){const L=[...CAPES,...GLOWS],n=L.filter(c=>c.ok(selCls)).length;const b=mkBtn('Wardrobe '+n+'/'+L.filter(c=>cosCan(c,selCls)).length,'go alt',openWardrobe);const a=[...row.children].find(x=>/^Bestiary/.test(x.textContent));a?a.after(b):row.prepend(b)}}}
