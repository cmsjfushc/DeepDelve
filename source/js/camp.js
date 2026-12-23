/* Deepdelve: the camp grows. Ember Shards drop from bosses, mini-bosses and some elites and are kept when a run ends.
   Spend them with four camp folk: the blacksmith (more alternate weapons), the alchemist (better flasks),
   the librarian (lore and foe study) and the cartographer (start-of-run perks). Upgrades are modest on purpose. */
const FOLK=[
 {k:'smith',n:'Hurne the Smith',role:'Blacksmith',col:'230,140,70',lines:['"Bring me shards and I\'ll beat them into steel."','"That blade of yours is held together by rust and hope."','"Every weapon I make has killed something. Eventually."'],
  ups:()=>Object.keys(ALTW).filter(altMine).flatMap(c=>ALTW[c].slice(1).filter(w=>w.id!=='shield').map(w=>({id:'alt_'+w.id,n:w.n,d:`${save.lock?'':CLS[c].name+': '}${w.d} Adds it to the weapons you can find.`,cost:4,has:()=>!!(save.altU&&save.altU[w.id]),buy:()=>{(save.altU||(save.altU={}))[w.id]=1}})))},
 {k:'alch',n:'Mother Wyse',role:'Alchemist',col:'130,210,150',lines:['"Drink slowly. No, faster. Depends what\'s chasing you."','"Shards make lovely tinctures. Don\'t ask what else is in them."','"Your flasks smell of sour wine. Give them here."'],
  ups:()=>[{id:'fl1',n:'Stronger draught',d:'Flasks heal 12% more.',cost:3},{id:'fl2',n:'Bitter root',d:'Flasks heal another 12% more and cure burn and poison.',cost:5,req:'fl1'},{id:'fl3',n:'Deep belt',d:'Start every run with one more flask.',cost:9,req:'fl2'}]},
 {k:'lib',n:'Brother Aldo',role:'Librarian',col:'190,170,230',lines:['"Every page you bring back, I copy twice. Once for us, once for the fire."','"Know your enemy. Then hit it somewhere soft."','"The keep had a name, once. I am close to it."'],
  ups:()=>[{id:'lb1',n:'Study of foes',d:'+6% damage against elites, mini-bosses and bosses.',cost:3},{id:'lb2',n:'Mason\'s notes',d:'Cracked walls hiding secrets glow more clearly.',cost:2},{id:'lb3',n:'Gilded margins',d:'Lore pages also grant 15 gold when found.',cost:2}]},
 {k:'cart',n:'Pell the Cartographer',role:'Cartographer',col:'220,200,130',lines:['"I map what I survive. Which is not much of the keep."','"Down is easy. Back up is the hard part."','"Take this. You\'ll start ahead. Mostly."'],
  ups:()=>[{id:'ct1',n:'Scout\'s purse',d:'Start each run with 40 gold.',cost:2},{id:'ct2',n:'Prepared',d:'Start each run with a random common boon.',cost:5},{id:'ct3',n:'Old reliquary map',d:'Start each run with a random relic.',cost:8,req:'ct2'}]}];
/* a save has one hero for good: weapons for the other eight can never be found in it (they were on sale all the same, 32 shards for nothing).
   The Sword and Shield is everyone's from the start, so it is not on sale either */
const altMine=c=>!save.lock||c===save.lock.cls;
/* shards already spent on another hero's weapon come back, once */
function altRefund(){if(!save.lock||!save.altU)return;let n=0;for(const c in ALTW)if(!altMine(c))for(const w of ALTW[c].slice(1))if(w.id!=='shield'&&save.altU[w.id]){delete save.altU[w.id];n+=4}
  if(n){save.shards=(save.shards||0)+n;saveGame();setTimeout(()=>toast(n+' Ember Shards returned','The Blacksmith no longer sells weapons your hero can\'t use'),400)}}
const metaHas=id=>{const s=ownSave();return!!(s&&s.meta&&s.meta[id])};
function upList(F){return F.ups().map(u=>({...u,has:u.has||(()=>metaHas(u.id)),buy:u.buy||(()=>{(save.meta||(save.meta={}))[u.id]=1})}))}
/* ---------- shards in runs ---------- */
function dropShards(x,y,n){for(let i=0;i<n;i++)pickups.push({x:x-5+rf(-6,6),y:y-6,w:10,h:10,vy:-rf(2.6,4),vx:rf(-1,1),k:'shard',t:0})}
{const _k=killEnemy;killEnemy=function(e){const was=e.dead;_k(e);if(was||!e.dead||daily||(typeof training!=='undefined'&&training))return;const cx=e.x+e.w/2,cy=e.y+e.h/2;
  if(ET[e.k].isBoss)dropShards(cx,cy,3+(depth>=5?2:0)+Math.min(2,(typeof RUNHEAT!=='undefined'?RUNHEAT.length:0)>>1));else if(e.mini)dropShards(cx,cy,2);else if(e.elN&&Math.random()<.25)dropShards(cx,cy,1)}}
{const _g=grab;grab=function(it){if(it.k==='shard'){pl.shards=(pl.shards||0)+1;if(RS)RS.shards=(RS.shards||0)+1;sfx('pickup');burst(it.x+5,it.y+5,'#ff9a4a',10,{sp:1.4,glow:1,g:-.04,life:20});num(pl.x+5,pl.y-8,'+1 shard','#ffb070',.9);hudKey='';return}return _g(it)}}
{const _di=drawItem;drawItem=function(g,k,x,y,it){if(k!=='shard')return _di(g,k,x,y,it);g.save();g.translate(x+5,y+5);g.rotate(Math.sin(tk*.06)*.2);
  g.globalCompositeOperation='lighter';const gr=g.createRadialGradient(0,0,0,0,0,9);gr.addColorStop(0,'rgba(255,150,60,.55)');gr.addColorStop(1,'rgba(255,90,20,0)');g.fillStyle=gr;g.fillRect(-9,-9,18,18);g.globalCompositeOperation='source-over';
  g.beginPath();g.moveTo(0,-5.5);g.lineTo(3,-1);g.lineTo(1.6,5);g.lineTo(-1.8,4.4);g.lineTo(-3,-1.2);g.closePath();shape(g,lg(g,-3,-5,3,5,'#ffe0a0','#ff8a3a','#a83a10'),.9);g.fillStyle='rgba(255,255,230,.8)';g.fillRect(-.6,-3.6,.8,3);g.restore()}}
/* the purse is for the run: walk out on the floor you started on and it stays behind (starting and abandoning paid up to 180 gold each time) */
function gift(n){pl.gold+=n;pl.gift=(pl.gift||0)+n;pl.giftF=depth}
const giftBack=(p,d)=>p.gift&&p.giftF===d?Math.min(p.gold,p.gift):0;
{const _er=endRun;endRun=function(won){if(pl&&!won&&pl.cause==='Abandoned the descent')pl.gold-=giftBack(pl,depth);if(pl&&pl.shards&&!daily){save.shards=(save.shards||0)+pl.shards;saveGame()}const n=pl&&pl.shards||0,r=_er(won);
  if(n)setTimeout(()=>{const p=$('ovp');if(p)p.textContent+=` ${n} Ember Shard${n>1?'s':''} carried back to camp.`},1520);return r}}
/* ---------- the upgrades in play ---------- */
{const _s=stats;stats=function(p){const s=_s(p);if(metaHas('fl1'))s.flaskX=(s.flaskX||1)*1.12;if(metaHas('fl2'))s.flaskX=(s.flaskX||1)*1.12;return s}}
{const _sr=startRun;startRun=function(cls,fl=1,dly=false){const r=_sr(cls,fl,dly);if(dly||!pl)return r;
  if(metaHas('fl3')){pl.potMax++;pl.pot++}
  if(metaHas('ct1'))gift(40);
  /* every run gets these, wherever it starts (they came only on floor 1, though they say each run). The gift boon is for this run: kept with
     the others (keepBoons skips pl.prep) it pushed a hero's best boons out, one a run, until ten Commons were all that came along */
  if(metaHas('ct2')&&!RUNCONT){const own=new Set(pl.cards.concat(save.keep&&save.keep[pl.cls]||[])),L=CARDS.filter(c=>c.r==='c'&&c.t!=='pact'&&!own.has(c.id)&&(typeof cardFits==='function'?cardFits(c):!c.c||c.c===pl.cls));if(L.length){const c=pick(L);pl.cards.push(c.id);pl.prep=c.id;c.once?.(pl);restat();setTimeout(()=>toast('Prepared: '+c.n,c.d),save.keep&&(save.keep[pl.cls]||[]).length?3600:900)}}
  if(metaHas('ct3')&&!RUNCONT&&typeof randRelic==='function'){const id=randRelic(false);if(id)giveRelic(id,pl.x+5,pl.y-10)}
  hudKey='';return r}}
{const _de=damageEnemy;damageEnemy=function(e,d,dir,kb,o={}){if(metaHas('lb1')&&typeof d==='number'&&(e.elN||e.mini||ET[e.k].isBoss))d=Math.round(d*1.06);return _de(e,d,dir,kb,o)}}
{const _g=grab;grab=function(it){if(it.k==='lore'&&metaHas('lb3')){pl.gold+=15;num(pl.x+5,pl.y-14,'+15 gold','#ffd27a',.8)}return _g(it)}}
/* bitter root cures burn and poison when you drink */
{const _t=tick;tick=function(){const before=pl&&pl.pot;const r=_t();if(pl&&metaHas('fl2')&&before!=null&&pl.pot<before&&pl.sts){for(const k of['burn','poison'])if(pl.sts[k])pl.sts[k].n=0}return r}}
/* ---------- camp folk window ---------- */
let folkOpen=false;
function openFolk(k){const F=FOLK.find(f=>f.k===k)||FOLK[0];folkOpen=F.k;const el=$('pick'),box=document.createElement('div');box.className='pbox folkbox';box.style.setProperty('--fc',F.col);
  const top=document.createElement('div');top.className='folktop';const cv2=document.createElement('canvas');cv2.width=cv2.height=160;cv2.className='folkpic';drawFolk(cv2.getContext('2d'),F.k,160);
  const tx=document.createElement('div');const h=document.createElement('h2');h.textContent=F.n;const r=document.createElement('small');r.className='folkrole';r.textContent=F.role;const q=document.createElement('p');q.className='psub';q.textContent=pick(F.lines);tx.append(h,r,q);top.append(cv2,tx);
  const sh=document.createElement('p');sh.className='sgold';sh.textContent='Ember Shards: '+(save.shards||0);
  if(upList(F).every(u=>u.has()))sh.textContent+='. You own everything here';const list=document.createElement('div');list.className='folkups';
  for(const u of upList(F)){const b=document.createElement('button');b.className='fup';const has=u.has(),lock=u.req&&!metaHas(u.req);
    const n=document.createElement('b');n.textContent=u.n;const d=document.createElement('span');d.textContent=u.d;const c=document.createElement('em');c.textContent=has?'Owned':lock?'Needs '+(upList(F).find(q=>q.id===u.req)||{n:'the one before'}).n+' first':u.cost+' shards';
    b.append(n,d,c);if(has||lock||(save.shards||0)<u.cost){b.classList.add('dim');if(has)b.classList.add('own')}
    b.onclick=()=>{if(u.has()||lock)return;if((save.shards||0)<u.cost){sfx('deny');return}save.shards-=u.cost;u.buy();saveGame();sfx('level');sfx('coin');openFolk(F.k)};list.append(b)}
  const tabs=document.createElement('div');tabs.className='folktabs';for(const G of FOLK){const t=mkBtn(G.role,'go alt'+(G.k===F.k?' sel':''),()=>openFolk(G.k));tabs.append(t)}
  const extra=[];if(F.k==='lib'&&typeof openBestiary==='function')extra.push(mkBtn('Open the Bestiary','go',()=>{closeFolk();openBestiary()}));
  box.append(tabs,top,sh,list,...extra,live(mkBtn('','go',closeFolk),()=>'Back to camp'+kx(backKey())));el.replaceChildren(box);el.hidden=false;if(inputMode==='pad')list.querySelector('button:not(.dim)')?.focus()||box.querySelector('button')?.focus()}
function closeFolk(){if(!folkOpen)return;folkOpen=false;$('pick').hidden=true;buildHub()}
addEventListener('keydown',e=>{if(folkOpen&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();closeFolk()}},true);
{const _pm=padMenu;padMenu=function(){if(folkOpen)return $('pick');return _pm()}}
{const _t=tick;tick=function(){if(folkOpen){if(pressed.has('P'))closeFolk();pressed.clear();return}return _t()}}
function drawFolk(g,k,S){const F=FOLK.find(f=>f.k===k);g.save();g.scale(S/160,S/160);const gr=g.createRadialGradient(80,70,10,80,80,95);gr.addColorStop(0,`rgba(${F.col},.35)`);gr.addColorStop(1,'rgba(10,8,12,1)');g.fillStyle=gr;g.fillRect(0,0,160,160);
  g.translate(80,150);g.scale(5,5);g.lineJoin='round';g.lineCap='round';
  const body=(c1,c2)=>{g.beginPath();g.moveTo(-11,0);g.quadraticCurveTo(-11,-14,-5,-17);g.lineTo(5,-17);g.quadraticCurveTo(11,-14,11,0);g.closePath();shape(g,lg(g,0,-17,0,0,c1,c2),1)};
  const face=(c,y=-21)=>{el(g,0,y,4.2,4.8);shape(g,lg(g,0,y-5,0,y+5,c,'#8a6a50'),1)};
  if(k==='smith'){body('#5a3a26','#2a1a10');g.beginPath();g.rect(-6,-16,12,15);shape(g,lg(g,0,-16,0,0,'#4a3424','#2a1a10'),.8);face('#c8946a');g.fillStyle='#3a2416';g.beginPath();g.moveTo(-4,-19);g.quadraticCurveTo(0,-11,4,-19);g.lineTo(3,-17);g.quadraticCurveTo(0,-14,-3,-17);g.fill();
    g.fillStyle='#1a1010';g.fillRect(-2.4,-22,1.2,.9);g.fillRect(1.2,-22,1.2,.9);g.save();g.translate(8,-10);g.rotate(-.6);limb(g,[[0,0],[0,-10]],1.2,'#5a4030');g.beginPath();g.rect(-3,-13,6,3.4);shape(g,lg(g,0,-13,0,-9,'#9a9aa0','#4a4a50'),.8);g.restore();
    g.globalCompositeOperation='lighter';g.fillStyle='rgba(255,140,50,.5)';for(let i=0;i<6;i++){g.beginPath();g.arc(-8+i*3,-4-(i%3)*3,.4,0,6.283);g.fill()}g.globalCompositeOperation='source-over'}
  if(k==='alch'){body('#2e4a38','#14201a');face('#c8a888');g.beginPath();g.moveTo(-6,-20);g.quadraticCurveTo(-7,-28,0,-29);g.quadraticCurveTo(7,-28,6,-20);g.quadraticCurveTo(5,-25,0,-25);g.quadraticCurveTo(-5,-25,-6,-20);g.closePath();shape(g,C('#d8d0c8'),.8);
    g.fillStyle='#1a1010';g.fillRect(-2.4,-21.5,1.2,.8);g.fillRect(1.2,-21.5,1.2,.8);g.strokeStyle='#8a6a58';g.lineWidth=.4;g.beginPath();g.moveTo(-1.6,-18.4);g.quadraticCurveTo(0,-17.6,1.6,-18.4);g.stroke();
    g.save();g.translate(-7,-9);el(g,0,0,3,3.4);shape(g,lg(g,0,-3,0,3,'#9adfb0','#2a7a4a'),.8);g.fillStyle='#4a3a2a';g.fillRect(-.8,-5.6,1.6,2.4);g.restore()}
  if(k==='lib'){body('#3a2c48','#18121e');g.beginPath();g.moveTo(-7,-15);g.quadraticCurveTo(-8,-30,0,-31);g.quadraticCurveTo(8,-30,7,-15);g.closePath();shape(g,lg(g,0,-31,0,-15,'#4a3a5a','#1e1626'),1);face('#b8987a',-21);
    g.strokeStyle='#d8c8a0';g.lineWidth=.5;g.beginPath();g.arc(-1.8,-21.6,1.2,0,6.283);g.arc(1.8,-21.6,1.2,0,6.283);g.moveTo(-.6,-21.6);g.lineTo(.6,-21.6);g.stroke();
    g.save();g.translate(0,-7);g.beginPath();g.rect(-6,-3,12,6);shape(g,lg(g,0,-3,0,3,'#8a3a2a','#4a1a10'),.8);g.fillStyle='#e8dcc0';g.fillRect(-5.4,-2.4,5,4.8);g.fillRect(.4,-2.4,5,4.8);g.restore()}
  if(k==='cart'){body('#5a4a2a','#2a2010');face('#d0a880');g.beginPath();g.ellipse(0,-25.5,8,1.6,0,0,6.283);shape(g,C('#3a2a1a'),.8);g.beginPath();g.moveTo(-4.4,-25.4);g.quadraticCurveTo(-4,-31,0,-31);g.quadraticCurveTo(4,-31,4.4,-25.4);g.closePath();shape(g,C('#4a3a24'),.8);
    g.fillStyle='#1a1010';g.fillRect(-2.4,-22,1.2,.9);g.fillRect(1.2,-22,1.2,.9);g.save();g.translate(6,-8);g.rotate(.3);g.beginPath();g.rect(-2,-6,4,12);shape(g,lg(g,-2,0,2,0,'#e0d0a8','#a89468'),.7);g.strokeStyle='#8a3a2a';g.lineWidth=.3;g.beginPath();g.moveTo(-1,-4);g.lineTo(1,-1);g.lineTo(-.6,2);g.stroke();g.restore()}
  g.restore()}
/* camp row of folk under the shop */
function folkRow(){altRefund();const w=document.createElement('div');w.className='folkrow';const s=document.createElement('small');s.className='shardc';s.textContent='Ember Shards: '+(save.shards||0);w.append(s);
  for(const F of FOLK){const b=document.createElement('button');b.className='folkb';b.style.setProperty('--fc',F.col);const c=document.createElement('canvas');c.width=c.height=56;drawFolk(c.getContext('2d'),F.k,56);
    const owned=upList(F).filter(u=>u.has()).length,tot=upList(F).length;const n=document.createElement('b');n.textContent=F.role;const m=document.createElement('span');m.textContent=owned+' of '+tot+' upgrades';b.append(c,n,m);b.onclick=()=>openFolk(F.k);w.append(b)}
  return w}
{const _bh=buildHub;buildHub=function(){_bh();const h=$('hub'),shop=h.querySelector('.shop');if(shop)shop.after(folkRow())}}
/* HUD: shards picked up this run */
{const _r=render;render=function(al){_r(al);if(!pl||titleOn||introOn||(typeof atCamp==='function'&&atCamp())||!pl.shards)return;X.setTransform(1,0,0,1,0,0);X.font=`600 ${7*K}px Rubik,sans-serif`;X.textAlign='right';X.fillStyle='rgba(255,176,112,.9)';X.fillText('◆ '+pl.shards,cv.width-10*K,18*K)}}

/* Mason's notes: secret walls give off a faint glow */
{const _f=drawFxq;drawFxq=function(g){const r=_f(g);if(metaHas('lb2')&&typeof SEC!=='undefined')for(const S of SEC){if(S.open||!S.wx)continue;const x=S.wx*TS+8,y=(S.g-1.5)*TS;if(x<cam.x-30||x>cam.x+VW+30)continue;g.save();g.globalCompositeOperation='lighter';const a=.18+Math.sin(tk*.08)*.08,gr=g.createRadialGradient(x,y,0,x,y,20);gr.addColorStop(0,`rgba(255,220,150,${a})`);gr.addColorStop(1,'rgba(255,200,120,0)');g.fillStyle=gr;g.fillRect(x-20,y-20,40,40);g.restore()}return r}}

