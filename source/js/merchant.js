/* Deepdelve: the Peddler. Once per floor, in a quiet nook with no foes and no traps, a hunched trader
   sells healing, boons, a whetstone, a twist of fate (reroll the next card offer) and a cursed bargain.
   Stand by the peddler and press Down (or the gamepad's down) to trade. Prices rise each floor. */
let MER=null,shopOpen=false,merSay=null;
const MER_LINES={
  greet:['Ahh. A living one. Buy something before you stop being one.','Coin for comfort, friend. The deep takes the rest anyway.','Mind the rats. They don\'t pay.','Come, come. Everything here is only slightly haunted.'],
  buy:['A fine choice. Mostly.','Pleasure. Truly.','No refunds. Not from the dead.','Use it well. Or use it fast.'],
  poor:['Your purse is lighter than your odds.','Come back with more gold. Or don\'t come back.','Credit? Down here? Heh.'],
  curse:['Oh, that one. It wanted you, I think.','Half price. You\'ll pay the rest later.'],
  bye:['Mind the dark.','Don\'t die near my cart.','Until the next floor. If there is one.']};
function merLine(k){merSay={t:pick(MER_LINES[k]),life:240};sfx('mumble')}
const merPrice=b=>Math.round(b*(1+.45*Math.min(4,depth-1)+.12*Math.max(0,depth-5))*(daily?1:1));
function merStock(){
  const own=new Set(pl.cards),pool=CARDS.filter(c=>!own.has(c.id)&&(!c.c||c.c===pl.cls));
  const boons=pool.filter(c=>c.t!=='pact'),pacts=pool.filter(c=>c.t==='pact');
  const boon=boons.length?pick(boons.filter(c=>c.r!=='l').length?boons.filter(c=>c.r!=='l'):boons):null,pact=pacts.length?pick(pacts):null;
  return[
    {k:'heal',n:'Healing Draught',d:'Restore half your health.',p:merPrice(30)},
    {k:'boon',n:'Sealed Boon',d:'A random boon, sealed until you buy it.',p:merPrice(70),card:boon},
    {k:'whet',n:'Black Whetstone',d:'+12% damage for the rest of this run.',p:merPrice(90)},
    {k:'fate',n:'Twist of Fate',d:'Reroll your next boon choice once.',p:merPrice(45)},
    {k:'curse',n:pact?pact.n:'Cursed Trinket',d:pact?pact.d+' (Cursed, half price.)':'Nothing left to curse you with.',p:Math.round(merPrice(70)*.5),card:pact,cursed:1}
  ].filter(i=>i.k!=='boon'&&i.k!=='curse'||i.card)}
function placeMerchant(){
  MER=null;if(typeof training!=='undefined'&&training)return;const arena=LW-50,lo=Math.round(arena*.42),hi=Math.round(arena*.75);
  for(let tries=0;tries<400&&!MER;tries++){const a=ri(lo,hi),g=gnd[a];if(g<6)continue;let ok=true;
    for(let c=a-6;c<=a+6&&ok;c++){if(gnd[c]!==g||g-ceil[c]<(tries<300?6:4))ok=false}
    if(!ok||(typeof SEC!=='undefined'&&SEC.some(s=>Math.abs(s.a+4-a)<16)))continue;
    if(tries>=300){/* last resort: level a stretch */}
    MER={x:a*TS,y:g*TS,a,g,stock:merStock(),greeted:false,t:0,blink:0}}
  if(!MER){const a=Math.round(arena*.55);let gm=99;for(let c=a-6;c<=a+6;c++)if(gnd[c]>0)gm=Math.min(gm,gnd[c]);if(gm===99)gm=14;
    for(let c=a-6;c<=a+6;c++){for(let y=0;y<gm;y++)if(y>ceil[c])tl[y*LW+c]=0;for(let y=gm;y<LH;y++)tl[y*LW+c]=1;gnd[c]=gm;if(ceil[c]>gm-6){ceil[c]=Math.max(0,gm-6);for(let y=ceil[c]+1;y<gm;y++)tl[y*LW+c]=0}}
    plats=plats.filter(p=>p.x+p.w<a-6||p.x>a+6);MER={x:a*TS,y:gm*TS,a,g:gm,stock:merStock(),greeted:false,t:0,blink:0}}
  // a safe room: no foes or traps close by
  const L=(MER.a-10)*TS,R=(MER.a+10)*TS;enemies=enemies.filter(e=>e===boss||e.x+e.w<L||e.x>R);hazards=hazards.filter(h=>h.x<(MER.a-8)*TS||h.x>(MER.a+8)*TS);
  chests=chests.filter(c=>c.wall||Math.abs(c.x-MER.x)>40);
  for(let c=MER.a-6;c<=MER.a+6;c++)if(tAt(c,MER.g-1)===3)tl[(MER.g-1)*LW+c]=0;
}
{const _gl=genLevel;genLevel=function(){const r=_gl.apply(this,arguments);seeded('merchant'+depth,placeMerchant);return r}}
function merNear(){return MER&&pl&&Math.abs(pl.x+5-MER.x)<30&&Math.abs(pl.y+pl.h-MER.y)<20}
/* the stock is made with the floor. Anything you have found since (that relic, that boon) is changed for another before you see it */
function freshWare(it){
  if(it.k==='relic'){const id=randRelic(false);if(!id)return false;it.rid=id;it.n=RELIC[id].n;it.d=RELIC[id].d;return true}
  const own=new Set(pl.cards),L=CARDS.filter(c=>!own.has(c.id)&&(!c.c||c.c===pl.cls)&&(it.k==='curse'?c.t==='pact':c.t!=='pact'&&c.r!=='l'));
  if(!L.length)return false;it.card=pick(L);if(it.k==='curse'){it.n=it.card.n;it.d=it.card.d+' (Cursed, half price.)'}return true}
/* why a ware would be wasted on you right now ('' if it wouldn't) */
const noNeed=it=>it.k==='heal'&&pl.hp>=pl.max?'Health is full':'';
let shopAt=0;
function openShop(){if(!MER||shopOpen)return;shopOpen=true;shopAt=performance.now();
  if(!mpOn())for(const it of MER.stock)if(!it.sold&&(it.k==='relic'?!relFits(it.rid):it.card&&pl.cards.includes(it.card.id))&&!freshWare(it))it.sold=1;pl.vx=0;merLine('greet');buildShop()}
function closeShop(){if(!shopOpen)return;shopOpen=false;$('pick').hidden=true;merLine('bye')}
const WTAG={whet:'Weapon',relic:'Relic',x_plate:'Armor',x_flask:'Flask',x_lens:'Trinket',x_boots:'Boots',x_leech:'Trinket',x_map:'Map'};
function buildShop(){
  const el=$('pick'),box=document.createElement('div'),at=[...el.querySelectorAll('.ware')].indexOf(document.activeElement);box.className='pbox mshop';
  const h=document.createElement('h2');h.textContent='The Peddler';const sub=document.createElement('p');sub.className='psub';sub.textContent=merSay?'"'+merSay.t+'"':'';
  const g=document.createElement('p');g.className='sgold';g.textContent='Your gold: '+nf(pl.gold);
  const row=document.createElement('div');row.className='crow';
  MER.stock.forEach((it,i)=>{const b=document.createElement('button');b.className='mcard ware '+(it.cursed?'pact':it.k==='boon'?'rar-'+(it.card?.r||'c'):'');b.style.setProperty('--d',i*.06+'s');
    const tag=document.createElement('span');tag.className='ctag';tag.textContent=it.cursed?'Cursed bargain':it.k==='boon'?'Boon':it.k==='fate'?'Fate':WTAG[it.k]||'Potion';
    const ic=document.createElement('canvas');ic.width=ic.height=96;ic.className='wicon';drawWare(ic.getContext('2d'),it);
    const n=document.createElement('b');n.textContent=it.n;const d=document.createElement('span');d.className='cdesc';d.textContent=it.d;
    const k=document.createElement('span');k.className='ckey';const no=it.sold?'':noNeed(it);live(k,()=>it.sold?'Sold':no||nf(it.p)+' gold'+(pickKey(i)?' ('+pickKey(i)+')':''));
    if(it.sold||no||pl.gold<it.p)b.classList.add('dim');b.append(tag,ic,n,d,k);b.onclick=()=>{if(performance.now()-shopAt>350)buyWare(i)};/* a double tap on Use must not buy what opens under the finger */row.append(b)});
  const x=live(mkBtn('','go',closeShop),()=>'Leave'+kx(backKey()));box.append(h,sub,g,row,x);el.replaceChildren(box);el.hidden=false;
  if(inputMode==='pad')(row.children[Math.max(0,at)]||row.firstChild)?.focus();/* stay on the ware you were on: going back to the first one sold draughts by accident */
}
function buyWare(i){
  const it=MER.stock[i];if(!it||it.sold)return;
  if(noNeed(it)){merSay={t:'Keep your gold. There is nothing wrong with you.',life:240};sfx('deny');buildShop();return}
  if(pl.gold<it.p){merLine('poor');sfx('deny');buildShop();return}
  /* the stock was made before kept boons or a later pick: never sell a boon you already carry twice */
  if((it.k==='boon'||it.k==='curse')&&it.card&&pl.cards.includes(it.card.id)&&!freshWare(it)){it.sold=1;sfx('deny');buildShop();return}
  pl.gold-=it.p;it.sold=1;sfx('coin');sfx('level');
  if(it.k==='heal'){pl.hp=Math.min(pl.max,pl.hp+Math.ceil(pl.max*.5));burst(pl.x+5,pl.y+8,'#e05a5a',16,{sp:1.6,glow:1,g:-.04,life:30})}
  if(it.k==='boon'||it.k==='curse'){const c=it.card;pl.cards.push(c.id);c.once?.(pl);restat();toast(c.n,c.d)}
  if(it.k==='whet'){pl.rdmg=(pl.rdmg||0)+.12;restat();toast('Black Whetstone','+12% damage this run')}
  if(it.k==='fate'){pl.reroll=(pl.reroll||0)+1;toast('Twist of Fate','You can reroll your next boon choice')}
  if(RS)RS.spent=(RS.spent||0)+it.p;hudKey='';merLine(it.cursed?'curse':'buy');buildShop();
}
/* reroll button on the next boon offer */
let rerolling=false;
{const _sc=showCards;showCards=function(done){_sc(done);if(!picking||!pl.reroll)return;
  const box=$('pick').querySelector('.pbox');const b=live(mkBtn('','go',()=>{if(!picking||!pl.reroll)return;pl.reroll--;const d=picking.done;picking=null;$('pick').hidden=true;
    const real=seeded;seeded=(t,f)=>f();rerolling=true;try{showCards(d)}finally{seeded=real;rerolling=false}sfx('legend')}),()=>'Twist of Fate: reroll'+kx(onPad()?padName(2):'R'));b.id='rerollB';box.append(b)}}
addEventListener('keydown',e=>{if(e.key.toLowerCase()==='r'&&picking&&$('rerollB')){e.preventDefault();e.stopImmediatePropagation();$('rerollB').click()}},true);
addEventListener('keydown',e=>{if(!shopOpen)return;const i='123456789'.indexOf(e.key);if(i>=0){e.preventDefault();e.stopImmediatePropagation();buyWare(i)}},true);
{const _pm=padMenu;padMenu=function(){if(shopOpen)return $('pick');return _pm()}}
{const _t=tick;tick=function(){
  if(shopOpen){if(pressed.has('P')||(mode!=='play'))closeShop();pressed.clear();return}
  const pd=pressed.has('D')&&!pressed.has('J'),r=_t();
  if(MER&&pl&&mode==='play'&&!paused&&!titleOn){MER.t++;if(merSay&&--merSay.life<=0)merSay=null;
    const near=merNear();if(near&&!MER.greeted){MER.greeted=true;merLine('greet')}
    if(near&&pd&&pl.state!=='dead')openShop()}
  return r}}
/* ---------- art ---------- */
function drawMerchant(g){
  if(!MER||MER.x<cam.x-160||MER.x>cam.x+VW+160)return;const x=MER.x,y=MER.y,t=MER.t,bob=Math.sin(t*.05)*.6,face=pl&&pl.x+5<x?-1:1;
  // cart
  g.save();g.translate(x+16,y);g.fillStyle='#2a1e14';g.fillRect(-10,-12,22,8);g.fillStyle='#3a2a1a';g.fillRect(-10,-12,22,2);
  g.strokeStyle='#14100c';g.lineWidth=.8;g.strokeRect(-10,-12,22,8);g.fillStyle='#4a3420';for(let i=-8;i<12;i+=5)g.fillRect(i,-11,1,6);
  g.fillStyle='#5a3a2a';g.beginPath();g.ellipse(-4,-14,3,2.4,0,0,6.283);g.fill();g.fillStyle='#6a5a40';g.beginPath();g.ellipse(3,-14.5,2.6,3,0,0,6.283);g.fill();g.fillStyle='#7a2a2a';g.fillRect(7,-17,3,5);
  for(const w of[-6,8]){g.fillStyle='#1a1410';g.beginPath();g.arc(w,-3,3,0,6.283);g.fill();g.strokeStyle='#4a3a28';g.lineWidth=.6;g.beginPath();g.arc(w,-3,2.4,0,6.283);g.stroke()}
  g.restore();
  // lantern pole with a swinging lantern
  const lx=x-14,sw=Math.sin(t*.03)*.18;g.strokeStyle='#2a2018';g.lineWidth=1.2;g.beginPath();g.moveTo(lx,y);g.lineTo(lx,y-30);g.lineTo(lx+6,y-30);g.stroke();
  g.save();g.translate(lx+6,y-30);g.rotate(sw);g.strokeStyle='#2a2018';g.lineWidth=.5;g.beginPath();g.moveTo(0,0);g.lineTo(0,4);g.stroke();g.fillStyle='#1a140e';g.fillRect(-2.2,4,4.4,6);
  const fl=.8+Math.sin(t*.4)*.15+Math.sin(t*.13)*.1;g.fillStyle=`rgba(255,200,110,${fl})`;g.fillRect(-1.4,5,2.8,4);
  g.globalCompositeOperation='lighter';const gr=g.createRadialGradient(0,7,0,0,7,40);gr.addColorStop(0,`rgba(255,180,90,${.32*fl})`);gr.addColorStop(1,'rgba(255,180,90,0)');g.fillStyle=gr;g.fillRect(-40,-33,80,80);g.globalCompositeOperation='source-over';g.restore();
  // the peddler: a hunched, hooded figure under a huge pack
  g.save();g.translate(x,y);g.scale(face*1.35,1.35);
  g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(0,0,9,1.8,0,0,6.283);g.fill();
  g.translate(0,bob);
  g.fillStyle='#4a3824';g.beginPath();g.ellipse(-4,-16,7,8,-.2,0,6.283);g.fill();g.strokeStyle='#120e0a';g.lineWidth=.7;g.stroke();
  g.fillStyle='#3e3020';g.fillRect(-9,-21,8,2);g.fillStyle='#6a5030';g.fillRect(-11,-11,3,3);g.fillStyle='#5a4a3a';g.beginPath();g.arc(-7,-24,2.2,0,6.283);g.fill();
  g.beginPath();g.moveTo(-3,0);g.lineTo(-5,-9);g.quadraticCurveTo(-2,-17,3,-16);g.quadraticCurveTo(6,-12,5,-6);g.lineTo(5,0);g.closePath();shape(g,lg(g,-5,0,5,0,'#3a302a','#5a4a3e','#2e2620'),1);
  g.fillStyle='#2e2622';g.beginPath();g.moveTo(-1,-14);g.quadraticCurveTo(5,-19,8,-13);g.quadraticCurveTo(7,-9,3,-9);g.quadraticCurveTo(-1,-10,-1,-14);g.fill();g.strokeStyle='#0a0808';g.lineWidth=.6;g.stroke();
  const bl=(t%220)<6;if(!bl){g.fillStyle='#ffcf7a';g.fillRect(4.6,-12.6,1,.8);g.fillRect(6.4,-12.4,.9,.7)}
  g.fillStyle='#8a7a68';g.beginPath();g.moveTo(5.5,-10);g.lineTo(7,-7);g.lineTo(5,-8.5);g.fill();
  const ha=Math.sin(t*.06)*.4;g.save();g.translate(3,-7);g.rotate(.5+ha);g.fillStyle='#2a2622';g.fillRect(0,-1,5,2);g.fillStyle='#8a7462';g.beginPath();g.arc(5.4,0,1.2,0,6.283);g.fill();g.restore();
  g.strokeStyle='#3a2c1c';g.lineWidth=1;g.beginPath();g.moveTo(-6,1);g.lineTo(-8,-12);g.stroke();
  g.restore();
  // prompt and speech
  if(merNear()&&!shopOpen){const a=.6+Math.sin(tk*.12)*.3;g.font='bold 6px Rubik,sans-serif';g.textAlign='center';g.fillStyle=`rgba(0,0,0,.7)`;g.fillText((onTouch()?'Use':inputMode==='pad'?'↓':'S / ↓')+'  Trade',x+.5,y-40.5);g.fillStyle=`rgba(232,208,150,${a})`;g.fillText((onTouch()?'Use':inputMode==='pad'?'↓':'S / ↓')+'  Trade',x,y-41)}
  if(merSay&&!shopOpen){const s=merSay.t,a=Math.min(1,merSay.life/30);g.font='italic 6px Georgia,serif';g.textAlign='center';const w=Math.min(150,g.measureText(s).width+10);
    const lines=wrapTxt(g,s,140);const hgt=lines.length*7+5,bx=x-w/2,by=y-52-hgt;g.globalAlpha=a;g.fillStyle='rgba(16,13,10,.88)';g.fillRect(bx,by,w,hgt);g.strokeStyle='#5a4a2c';g.lineWidth=.5;g.strokeRect(bx,by,w,hgt);
    g.fillStyle='#e4d8bc';lines.forEach((l,i)=>g.fillText(l,x,by+7+i*7));g.globalAlpha=1}
}
function wrapTxt(g,s,w){const out=[];let cur='';for(const word of s.split(' ')){const t=cur?cur+' '+word:word;if(g.measureText(t).width>w&&cur){out.push(cur);cur=word}else cur=t}if(cur)out.push(cur);return out}
{const _f=drawFxq;drawFxq=function(g){drawMerchant(g);return _f(g)}}
function drawWare(g,it){g.setTransform(6,0,0,6,0,0);g.translate(8,8);
  if(it.k==='heal'){g.beginPath();g.moveTo(-1.6,-6);g.lineTo(1.6,-6);g.lineTo(1.6,-3);g.quadraticCurveTo(5,-1,5,2.5);g.quadraticCurveTo(5,6,0,6);g.quadraticCurveTo(-5,6,-5,2.5);g.quadraticCurveTo(-5,-1,-1.6,-3);g.closePath();shape(g,lg(g,0,-6,0,6,'#e86a6a','#7a1a1a'),1);g.fillStyle='rgba(255,230,230,.5)';g.fillRect(-3,0,1,3)}
  if(it.k==='boon'||it.k==='curse'){const cu=it.k==='curse';g.rotate(-.12);g.beginPath();g.rect(-4,-5.5,8,11);shape(g,lg(g,0,-6,0,6,cu?'#8a2a2a':'#cfe0f0',cu?'#2a0a0a':'#4a6a8a'),1);g.fillStyle=cu?'#e05040':'#24384a';g.beginPath();g.moveTo(0,-3);g.lineTo(2.2,0);g.lineTo(0,3);g.lineTo(-2.2,0);g.fill();if(cu){g.strokeStyle='#e05040';g.lineWidth=.4;g.beginPath();g.arc(0,0,4,0,6.283);g.stroke()}}
  if(it.k==='whet'){g.rotate(-.5);g.beginPath();g.rect(-5.5,-1.8,11,3.6);shape(g,lg(g,0,-2,0,2,'#3a3a40','#141416'),1);g.strokeStyle='rgba(200,210,230,.5)';g.lineWidth=.4;g.beginPath();g.moveTo(-4.5,-1);g.lineTo(4.5,-1);g.stroke()}
  if(it.k==='fate'){g.strokeStyle='#c9a24a';g.lineWidth=.9;g.beginPath();for(let a=0;a<12.5;a+=.2){const r=.5+a*.4;g.lineTo(Math.cos(a)*r*.9,Math.sin(a)*r*.9)}g.stroke();g.fillStyle='#ffe7a8';g.beginPath();g.arc(0,0,1,0,6.283);g.fill()}
}
Object.assign(SFX,{
  mumble(){for(let i=0;i<5;i++){const f=rf(110,170);tn('sawtooth',f,f*rf(.8,1.2),.07,.035,i*.075);nz(.06,'bandpass',rf(500,900),400,4,.06,i*.075)}},
  deny(){tn('square',180,120,.12,.06);tn('square',140,100,.14,.05,.08)}});

{const _hl=hazLights;hazLights=function(hole,ox,oy){_hl(hole,ox,oy);if(MER){hole(MER.x-14+6-ox,MER.y-23-oy,84,.85);hole(MER.x-ox,MER.y-14-oy,40,.5)}if(typeof SHRINES!=='undefined')for(const s of SHRINES)if(!s.used)hole(s.x+6-ox,s.y-oy,70,.8)}}
