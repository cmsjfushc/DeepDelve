/* Deepdelve: relics. 30 trinkets that last for the rest of a run. They drop from bosses (each boss still
   gives its own), sometimes from chests (often from strongboxes), and the Peddler keeps one under the counter.
   They show as icons under the HUD (hover for details) and with full text on the pause screen. */
const RELICS=[
 // the three boss relics keep their old effects
 {id:'chain',n:"Gaoler's Chain",d:'+12% damage.',ic:'chain',c:'#b8b0a0',boss:1,st:s=>{s.dmg+=.12}},
 {id:'vcrown',n:'Vermin Crown',d:'+25 maximum health.',ic:'crown',c:'#9ab05a',boss:1,st:s=>{s.hp+=25}},
 {id:'censer',n:"Abbot's Censer",d:'Your special recharges 30% faster.',ic:'bell',c:'#7ae08c',boss:1,st:s=>{s.spCd*=.7}},
 {id:'fang',n:'Whetted Fang',d:'+8% critical chance.',ic:'tooth',c:'#e8e0c8',st:s=>{s.crit+=.08}},
 {id:'buckle',n:'Iron Buckle',d:'+2 armour, and you take 5% less damage.',ic:'buckle',c:'#8a8e96',st:s=>{s.armor+=2;s.taken*=.95}},
 {id:'hare',n:"Hare's Foot",d:'+10% run speed.',ic:'foot',c:'#c8b090',st:s=>{s.spd*=1.1}},
 {id:'sand',n:'Hourglass Sand',d:'Your dodge roll recharges 20% faster.',ic:'glass',c:'#e0c070',st:s=>{s.rollCd*=.8}},
 {id:'leech',n:'Leech Tooth',d:'Every kill heals 2.',ic:'tooth',c:'#c05050',st:s=>{s.life+=2}},
 {id:'gtooth',n:'Gilded Tooth',d:'Foes drop 30% more gold.',ic:'tooth',c:'#f0c850',st:s=>{s.goldX*=1.3}},
 {id:'oak',n:'Oak Heart',d:'+15 maximum health.',ic:'heart',c:'#8a6a3a',st:s=>{s.hp+=15}},
 {id:'coal',n:'Ember Coal',d:'Your finishers and heavy attacks set foes burning.',ic:'ember',c:'#ff8a3a',st:s=>{s.burnAll=1}},
 {id:'rime',n:'Frost Shard',d:'Your melee hits chill foes.',ic:'shard',c:'#9ad8f0',st:s=>{s.rime=1}},
 {id:'thorn',n:'Thorn Ring',d:'Foes that strike you take damage back.',ic:'ring',c:'#6a9a4a',st:s=>{s.thorns=1}},
 {id:'hood',n:"Headsman's Hood",d:'+60% damage to foes under 30% health.',ic:'hood',c:'#4a3a3a',st:s=>{s.exec=1}},
 {id:'fletch',n:'Raven Fletching',d:'Your shots pierce one more foe.',ic:'feather',c:'#3a3a4a',st:s=>{s.pierce+=1}},
 {id:'vial',n:'Blood Vial',d:'Critical hits make foes bleed.',ic:'flask',c:'#a02a2a',st:s=>{s.critBleed=1}},
 {id:'pelt',n:'Fox Pelt',d:'Each kill gives a burst of speed.',ic:'pelt',c:'#c8783a',st:s=>{s.rush=1}},
 {id:'knuckle',n:"Saint's Knucklebone",d:'Once per floor, a killing blow leaves you at 1 health.',ic:'bone',c:'#e8dcc0',st:s=>{s.sw=1}},
 {id:'mirror',n:'Cracked Mirror',d:'+20% damage, but you take 15% more.',ic:'mirror',c:'#b0c0d0',cursed:1,st:s=>{s.dmg+=.2;s.taken*=1.15}},
 {id:'eye',n:'Glass Eye',d:'+15% critical chance, −15 maximum health.',ic:'eye',c:'#7ab0e0',cursed:1,st:s=>{s.crit+=.15;s.hp-=15}},
 {id:'flask',n:'Spare Flask',d:'Carry one more flask (and it comes full).',ic:'flask',c:'#e05a6a',once:p=>{p.potMax++;p.pot++}},
 {id:'coin',n:'Lucky Coin',d:'Gain gold now (more on deeper floors), and chests drop more coins.',ic:'coin',c:'#f0c850',once:p=>{const n=merPrice(60);p.gold+=n;num(p.x+5,p.y-22,'+'+n+' gold','#ffd24a',1.1)}},
 {id:'bell',n:"Pilgrim's Bell",d:'Slowly regain health while no foe is near.',ic:'bell',c:'#c9a24a'},
 {id:'keg',n:"Warden's Ember",d:'Slain foes leave a keg that bursts a moment later.',ic:'ember',c:'#e0502a',st:s=>{s.bombs=1}},
 {id:'dirt',n:'Grave Dirt',d:'Foes have 12% less health.',ic:'pouch',c:'#5a4a3a',st:s=>{s.foeHp*=.88},once:()=>foeCut(.88)},
 {id:'dice',n:'Bone Dice',d:'+5% damage, +5% critical chance, +5% run speed.',ic:'dice',c:'#e8dcc0',st:s=>{s.dmg+=.05;s.crit+=.05;s.spd*=1.05}},
 {id:'scrown',n:'Shattered Crown',d:'+30% special damage, special recharges 15% faster.',ic:'crown',c:'#c9a24a',st:s=>{s.spDmg+=.3;s.spCd*=.85}},
 {id:'purse',n:"Miser's Purse",d:'Chests burst with twice the coins.',ic:'pouch',c:'#c9a24a'},
 {id:'feather',n:'Phoenix Feather',d:'Once this run, rise from death with half your health.',ic:'feather',c:'#ff9a3a'},
 {id:'skull',n:'Hollow Skull',d:'+25% damage, −30% healing from flasks.',ic:'skull',c:'#d8ccb0',cursed:1,st:s=>{s.dmg+=.25;s.flaskX=(s.flaskX||1)*.7}}
];
const RELIC=Object.fromEntries(RELICS.map(r=>[r.id,r]));
const BOSS_RELIC=['chain','vcrown','censer'];
const hasRelic=id=>!!(pl&&pl.rel&&pl.rel.includes(id));
/* relic effects feed the stat sheet */
{const _s=stats;stats=function(p){const s=_s(p);if(s.goldX==null)s.goldX=1;if(s.taken==null)s.taken=1;if(s.foeHp==null)s.foeHp=1;
  for(const id of p.rel||[])RELIC[id]?.st?.(s,p);return s}}
/* boss relics: the old direct boosts become relic entries so they show on the HUD */
function giveRelic(id,x,y){
  if(!pl.rel)pl.rel=[];if(pl.rel.includes(id))return false;const R=RELIC[id];pl.rel.push(id);pl.relics=(pl.relics||[]).concat(R.n);R.once?.(pl);restat();
  toast(R.n+(R.cursed?' (cursed)':''),R.d);sfx('relic');rings.push({x,y,r:44,t:0,c:R.cursed?'200,60,60':'230,200,120'});burst(x,y,R.c,24,{sp:2.2,glow:1,g:-.04,life:36});hudKey='';relKey='';
  if(save){save.relicsSeen=save.relicsSeen||{};if(!save.relicsSeen[id]){save.relicsSeen[id]=1;saveGame()}}return true}
/* foes already on the floor (new floors get this through cardOnFloor) */
function foeCut(m){if(m!==1)for(const e of enemies)if(!e.dead&&!ET[e.k].isBoss){e.max=Math.max(1,Math.round(e.max*m));e.hp=Math.min(e.max,Math.max(1,Math.round(e.hp*m)))}}
/* would this relic do anything for this hero right now? Not Raven Fletching for a sword, not Thorn Ring on top of Thorned Mail */
function relFits(id){const R=RELIC[id],f=fam(pl);if(!R)return false;if((pl.rel||[]).includes(id))return false;
  if(id==='fletch'&&f!=='ranger'||id==='coal'&&f==='pyro'||id==='rime'&&(f==='ranger'||f==='pyro')||id==='feather'&&pl.phx)return false;
  if(R.st&&pl.st){const s={...pl.st};R.st(s,pl);return JSON.stringify(s)!==JSON.stringify(pl.st)}return true}
function randRelic(cursedOk=true){const L=RELICS.filter(r=>!r.boss&&(cursedOk||!r.cursed)&&relFits(r.id));return L.length?pick(L).id:null}
{const _g=grab;grab=function(it){
  if(it.k==='relic'){const id=it.rid||(it.rel!=null?BOSS_RELIC[it.rel]:null)||randRelic();if(!id||!giveRelic(id,it.x+5,it.y+5))dropCoins(it.x+5,it.y,25);return}
  return _g(it)}}
// chests: a small chance of a relic, strongboxes more often
{const _oc=openChest;openChest=function(c){const was=c.open;_oc(c);if(was||c.wall||!c.open)return;
  if(hasRelic('purse')||hasRelic('coin'))dropCoins(c.x+8,c.y,ri(6,12)*(hasRelic('purse')?2:1));
  if(Math.random()<(c.rich?.4:.07)){const id=randRelic();if(id)pickups.push({x:c.x+3,y:c.y-10,w:10,h:10,vy:-3.8,k:'relic',rid:id,t:0})}}}
// the Peddler keeps one relic under the counter
if(typeof merStock==='function'){const _ms=merStock;merStock=function(){const L=_ms();const id=randRelic(false);if(id)L.splice(3,0,{k:'relic',n:RELIC[id].n,d:RELIC[id].d,p:merPrice(110),rid:id});return L}
  const _bw=buyWare;buyWare=function(i){const it=MER.stock[i];if(it&&it.k==='relic'&&!it.sold&&pl.gold>=it.p){
    if((pl.rel||[]).includes(it.rid)&&!freshWare(it)){it.sold=1;sfx('deny');buildShop();return}
    pl.gold-=it.p;it.sold=1;if(RS)RS.spent=(RS.spent||0)+it.p;sfx('coin');giveRelic(it.rid,pl.x+5,pl.y+5);merLine('buy');buildShop();return}return _bw(i)}
  const _dw=drawWare;drawWare=function(g,it){if(it.k==='relic'){g.setTransform(6,0,0,6,0,0);drawRelicIcon(g,RELIC[it.rid]||{c:'#e0c070',ic:'coin'},16);return}return _dw(g,it)}}
/* Pilgrim's Bell regen and Phoenix Feather */
{const _t=tick;tick=function(){const r=_t();if(!pl||mode!=='play'||paused||titleOn)return r;
  if(tk%45===0)eachP(()=>{if(hasRelic('bell')&&pl.hp>0&&pl.hp<pl.max&&!enemies.some(e=>!e.dead&&!e.hide&&Math.abs(e.x-pl.x)<170)){pl.hp=Math.min(pl.max,pl.hp+1);hudKey=''}});
  return r}}
function featherRise(){pl.phx=1;pl.hp=Math.ceil(pl.max/2);pl.state=pl.state==='dead'?'normal':pl.state;if(mode==='dead')mode='play';pl.inv=90;
    pl.rel.splice(pl.rel.indexOf('feather'),1);relKey='';hudKey='';sfx('legend');flashW=10;burst(pl.x+5,pl.y+8,'#ff9a3a',50,{sp:3.4,glow:1,g:-.05,life:50});rings.push({x:pl.x+5,y:pl.y+8,r:70,t:0,c:'255,150,60'});toast('Phoenix Feather','You rise again')}
{const _h=hurtPlayer;hurtPlayer=function(d,fromX,trap){const r=_h(d,fromX,trap);if(pl.hp<=0&&hasRelic('feather')&&!pl.phx)featherRise();return r}}
/* ---------- icons ---------- */
function drawRelicIcon(g,R,sz){
  const c=R.c;g.save();g.translate(sz/2,sz/2);const s=sz/16;g.scale(s,s);g.lineJoin='round';
  g.fillStyle='rgba(0,0,0,.55)';g.beginPath();g.arc(0,0,7.4,0,6.283);g.fill();g.strokeStyle=R.cursed?'#7a2a24':'#5a4a2c';g.lineWidth=.7;g.stroke();
  const ol=()=>{g.strokeStyle='#0a0808';g.lineWidth=.7;g.stroke()};g.fillStyle=c;g.strokeStyle=c;
  switch(R.ic){
    case'chain':g.lineWidth=1.3;for(let i=-1;i<=1;i++){g.beginPath();g.ellipse(i*2.8,i*-1.4,2.2,1.4,-.4,0,6.283);g.stroke()}break;
    case'crown':g.beginPath();g.moveTo(-5,3);g.lineTo(-5,-2);g.lineTo(-2.5,.5);g.lineTo(0,-4);g.lineTo(2.5,.5);g.lineTo(5,-2);g.lineTo(5,3);g.closePath();g.fill();ol();g.fillStyle='#c04040';g.fillRect(-.7,0,1.4,1.4);break;
    case'bell':g.beginPath();g.moveTo(-4.5,3);g.quadraticCurveTo(-4,-4,0,-4.5);g.quadraticCurveTo(4,-4,4.5,3);g.closePath();g.fill();ol();g.beginPath();g.arc(0,4,1.1,0,6.283);g.fill();break;
    case'tooth':g.beginPath();g.moveTo(-3,-4);g.quadraticCurveTo(0,-5.5,3,-4);g.quadraticCurveTo(3,1,0,5);g.quadraticCurveTo(-3,1,-3,-4);g.fill();ol();break;
    case'buckle':g.lineWidth=1.6;g.strokeRect(-4,-3,8,6);g.lineWidth=1;g.beginPath();g.moveTo(0,-3);g.lineTo(0,3);g.stroke();break;
    case'foot':g.beginPath();g.ellipse(0,1.5,3,3.2,0,0,6.283);g.fill();ol();for(let i=-1;i<=1;i++){g.beginPath();g.arc(i*2.2,-3.2+Math.abs(i)*.6,1.1,0,6.283);g.fill()}break;
    case'glass':g.beginPath();g.moveTo(-3.5,-5);g.lineTo(3.5,-5);g.lineTo(0,0);g.lineTo(3.5,5);g.lineTo(-3.5,5);g.lineTo(0,0);g.closePath();g.fillStyle='rgba(200,220,240,.25)';g.fill();g.strokeStyle='#8a6a3a';g.lineWidth=.8;g.stroke();g.fillStyle=c;g.beginPath();g.moveTo(-2.5,5);g.lineTo(2.5,5);g.lineTo(0,2);g.fill();break;
    case'heart':g.beginPath();g.moveTo(0,4.5);g.bezierCurveTo(-6,0,-3.5,-5.5,0,-2.2);g.bezierCurveTo(3.5,-5.5,6,0,0,4.5);g.fill();ol();break;
    case'ember':g.beginPath();g.moveTo(0,-5.5);g.quadraticCurveTo(4,-1,3,2.5);g.quadraticCurveTo(1.5,5,0,5);g.quadraticCurveTo(-1.5,5,-3,2.5);g.quadraticCurveTo(-4,-1,0,-5.5);g.fill();g.fillStyle='#ffe0a0';g.beginPath();g.ellipse(0,2,1.4,2,0,0,6.283);g.fill();break;
    case'shard':g.beginPath();g.moveTo(0,-6);g.lineTo(3,-1);g.lineTo(1,5.5);g.lineTo(-2.5,1);g.closePath();g.fill();ol();g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=.4;g.beginPath();g.moveTo(0,-5);g.lineTo(.5,3);g.stroke();break;
    case'ring':g.lineWidth=1.6;g.beginPath();g.arc(0,.8,3.6,0,6.283);g.stroke();g.fillStyle='#d04040';g.beginPath();g.arc(0,-3,1.4,0,6.283);g.fill();for(let a=0;a<6.28;a+=1.05){g.strokeStyle=c;g.lineWidth=.6;g.beginPath();g.moveTo(Math.cos(a)*4.4,.8+Math.sin(a)*4.4);g.lineTo(Math.cos(a)*5.6,.8+Math.sin(a)*5.6);g.stroke()}break;
    case'hood':g.beginPath();g.moveTo(-5,5);g.quadraticCurveTo(-5,-5,0,-5.5);g.quadraticCurveTo(5,-5,5,5);g.closePath();g.fill();ol();g.fillStyle='#0a0808';g.beginPath();g.ellipse(0,0,2.6,3,0,0,6.283);g.fill();g.fillStyle='#e04040';g.fillRect(-1.5,-.6,1,.8);g.fillRect(.6,-.6,1,.8);break;
    case'feather':g.beginPath();g.moveTo(-4,5);g.quadraticCurveTo(-3,-2,4,-5.5);g.quadraticCurveTo(3,1,-4,5);g.fill();ol();g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=.4;g.beginPath();g.moveTo(-4,5);g.lineTo(3,-4);g.stroke();break;
    case'flask':g.beginPath();g.moveTo(-1.2,-5);g.lineTo(1.2,-5);g.lineTo(1.2,-2);g.quadraticCurveTo(4.5,0,4.5,2.5);g.quadraticCurveTo(4.5,5.2,0,5.2);g.quadraticCurveTo(-4.5,5.2,-4.5,2.5);g.quadraticCurveTo(-4.5,0,-1.2,-2);g.closePath();g.fill();ol();break;
    case'pelt':g.beginPath();g.moveTo(-5,-3);g.quadraticCurveTo(0,-5,5,-3);g.lineTo(4,3);g.quadraticCurveTo(0,5,-4,3);g.closePath();g.fill();ol();g.fillStyle='#f0e8d8';g.beginPath();g.moveTo(3,3);g.lineTo(6,5.5);g.lineTo(4,2);g.fill();break;
    case'bone':g.lineWidth=1.6;g.beginPath();g.moveTo(-3,3);g.lineTo(3,-3);g.stroke();for(const[x,y]of[[-3.6,2.2],[-2.2,3.6],[3.6,-2.2],[2.2,-3.6]]){g.beginPath();g.arc(x,y,1.2,0,6.283);g.fill()}break;
    case'mirror':g.beginPath();g.ellipse(0,-1,3.6,4.2,0,0,6.283);g.fill();ol();g.strokeStyle='#5a4a2c';g.lineWidth=1.2;g.beginPath();g.moveTo(0,3.2);g.lineTo(0,6);g.stroke();g.strokeStyle='#202020';g.lineWidth=.5;g.beginPath();g.moveTo(-2,-3);g.lineTo(.4,-.8);g.lineTo(-.6,1.6);g.moveTo(.4,-.8);g.lineTo(2.4,-1.6);g.stroke();break;
    case'eye':g.beginPath();g.ellipse(0,0,5.2,3.2,0,0,6.283);g.fillStyle='#e8e4d8';g.fill();ol();g.fillStyle=c;g.beginPath();g.arc(0,0,2.2,0,6.283);g.fill();g.fillStyle='#000';g.beginPath();g.arc(0,0,1,0,6.283);g.fill();break;
    case'coin':g.beginPath();g.arc(0,0,4.6,0,6.283);g.fill();ol();g.strokeStyle='#8a6a20';g.lineWidth=.6;g.beginPath();g.arc(0,0,3.2,0,6.283);g.stroke();g.fillStyle='#8a6a20';g.font='bold 5px serif';g.textAlign='center';g.textBaseline='middle';g.fillText('IV',0,.4);break;
    case'pouch':g.beginPath();g.moveTo(-2,-3.5);g.lineTo(2,-3.5);g.quadraticCurveTo(5.5,0,4.5,3.5);g.quadraticCurveTo(0,6,-4.5,3.5);g.quadraticCurveTo(-5.5,0,-2,-3.5);g.fill();ol();g.strokeStyle='#2a1a10';g.lineWidth=.8;g.beginPath();g.moveTo(-2.5,-3);g.lineTo(2.5,-3);g.stroke();break;
    case'dice':g.beginPath();g.rect(-4,-4,8,8);g.fill();ol();g.fillStyle='#2a1a10';for(const[x,y]of[[-2,-2],[2,2],[0,0],[2,-2],[-2,2]]){g.beginPath();g.arc(x,y,.75,0,6.283);g.fill()}break;
    case'skull':g.beginPath();g.arc(0,-1,4.2,0,6.283);g.fill();g.fillRect(-2.6,1.5,5.2,3);ol();g.fillStyle='#0a0808';g.beginPath();g.arc(-1.6,-1,1.2,0,6.283);g.arc(1.6,-1,1.2,0,6.283);g.fill();g.fillRect(-.4,1.2,.8,1.2);break;
  }
  g.restore()}
/* ---------- HUD row ---------- */
let relKey='';
function relBar(){let el=$('relbar');if(!el){el=document.createElement('div');el.id='relbar';$('hud').append(el)}return el}
{const _h=typeof hud==='function'?hud:null;if(_h)hud=function(){const r=_h.apply(this,arguments);updRelBar();return r}}
function updRelBar(){if(!pl)return;const k=(pl.rel||[]).join();if(k===relKey)return;relKey=k;const el=relBar();el.replaceChildren();
  for(const id of pl.rel||[]){const R=RELIC[id],c=document.createElement('canvas');c.width=c.height=48;c.title=R.n+(R.cursed?' (cursed)':'')+': '+R.d;c.className=R.cursed?'cur':'';drawRelicIcon(c.getContext('2d'),R,48);el.append(c)}}
{const _t=tick;tick=function(){const r=_t();if(pl&&(tk%15===0))updRelBar();return r}}
/* ---------- pause screen ---------- */
{const _pe=pauseExtras;pauseExtras=function(){const out=_pe();if(!pl||!pl.rel||!pl.rel.length)return out;
  const w=document.createElement('div');w.className='pcards prel';const h=document.createElement('h3');h.textContent='Relics this run';const row=document.createElement('div');row.className='pchips';
  for(const id of pl.rel){const R=RELIC[id],s=document.createElement('span');s.className='pchip rchip'+(R.cursed?' pact':'');s.title=R.d;
    const c=document.createElement('canvas');c.width=c.height=48;drawRelicIcon(c.getContext('2d'),R,48);const b=document.createElement('b');b.textContent=R.n;const d=document.createElement('i');d.textContent=R.d;s.append(c,b,d);row.append(s)}
  w.append(h,row);return out.concat(w)}}
/* pickup look: a relic floats in a small halo */
{const _di=drawItem;drawItem=function(g,k,x,y,it){if(k==='relic'){g.save();g.translate(x-3,y-3+Math.sin(tk*.08)*1);g.globalCompositeOperation='lighter';const gr=g.createRadialGradient(8,8,0,8,8,12);gr.addColorStop(0,'rgba(255,220,140,.5)');gr.addColorStop(1,'rgba(255,220,140,0)');g.fillStyle=gr;g.fillRect(-4,-4,24,24);g.globalCompositeOperation='source-over';
  drawRelicIcon(g,(it&&it.rid&&RELIC[it.rid])||(it&&it.rel!=null&&RELIC[BOSS_RELIC[it.rel]])||{c:'#e0c070',ic:'coin'},16);g.restore();return}return _di(g,k,x,y,it)}}
Object.assign(SFX,{relic(){tn('sine',392,392,.5,.05);tn('sine',587,587,.6,.05,.1);tn('triangle',784,1568,.5,.03,.2);nz(.5,'highpass',6000,4000,1,.05,.1)}});
