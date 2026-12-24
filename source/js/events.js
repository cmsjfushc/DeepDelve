/* Deepdelve: event rooms. Small set pieces with a choice: shrines, a trapped adventurer, cursed chests, a gambling
   skull, a strange fountain and more. Walk up, press Down, pick one of 2-3 choices (buttons, number keys or the pad). */
/* event gold grows with the floor, like prices do (the same step the reliquary asks), so a purse is still worth having far down */
const evGrow=()=>1+.35*Math.min(4,depth-1)+.1*Math.max(0,depth-5),evGold=n=>Math.round(n*evGrow());
/* what an event gave you, said in its own window (the toast is hidden behind it, and a co-op guest never sees one) */
const evGot=R=>R?'\n'+R.n+': '+R.d:'';
/* a relic from an event; with none left to find, a boon instead, never nothing */
const evRelic=()=>{const id=randRelic(false);if(id){giveRelic(id,EV.x,EV.y-12);return evGot(RELIC[id])}return evGot(giveCard('l'))};
const EVT={
 blood:{n:'The Blood Shrine',d:'A basin of old blood under a stone face with no eyes. Something wants to be fed.',col:'200,60,60',
  ch:[{n:'Feed it',d:'−15 maximum health. +15% damage for this run.',go:()=>{pl.bHp=(pl.bHp||0)-15;pl.rdmg=(pl.rdmg||0)+.15;restat();evFx('#c03030');return 'The basin drinks. Your arm feels heavier, and stronger.'}},
      {n:'Leave',d:'Walk on.',go:()=>null}]},
 trapped:{n:'Pinned Under Rubble',d:'An adventurer lies under a fallen beam, begging you to lift it. His eyes keep flicking to the shadows.',col:'200,170,110',
  ch:[{n:'Lift the beam',d:'He may reward you. Or he may not be alone.',go:()=>{if(Math.random()<.6){const r=Math.random();if(r<.4){dropCoins(EV.x,EV.y-10,evGold(24));return 'He presses a purse into your hand and limps away.'}if(randRelic(false))return 'He gives you a trinket he found below. "It kept me alive. Mostly."'+evRelic();return 'He teaches you a trick that saved his life.'+evGot(giveCard('r'))}
        evAmbush(['goblin','goblin','hound']);return 'He grins and whistles. It was bait.'}},
      {n:'Search his pack',get d(){return 'Take about '+evGold(30)+' gold. His curse comes with it.'},go:()=>{dropCoins(EV.x,EV.y-10,evGold(30));return 'You take his coin. He curses you, and you feel it settle on you.'+evCurse()}},
      {n:'Leave him',d:'Not your problem.',go:()=>null}]},
 cchest:{n:'The Cursed Chest',d:'A chest bound in black chain. The lock is warm. Gold glitters through the cracks.',col:'170,90,200',
  ch:[{n:'Break it open',get d(){return 'About '+evGold(40)+' gold and a relic. And a curse comes with it.'},go:()=>{dropCoins(EV.x,EV.y-10,evGold(40));return 'Gold spills out, and something cold climbs up your arm.'+evRelic()+evCurse()}},
      {n:'Leave it shut',d:'Some things stay locked for a reason.',go:()=>null}]},
 skull:{n:'The Gambling Skull',d:'A grinning skull on a stake, three dice in its jaw. "Double or nothing, little hero?"',col:'230,200,120',
  ch:[{n:'Bet 40 gold',d:'Even odds: win 40 gold, or lose 40.',need:40,go:()=>evBet(40)},
      {n:'Bet half your gold',get d(){const h=Math.floor(pl.gold/2);return h?'Even odds: win '+h+' gold, or lose '+h+'.':'You have no gold to bet.'},need:2,go:()=>evBet(Math.floor(pl.gold/2))},
      {n:'Walk away',d:'The skull laughs at you anyway.',go:()=>null}]},
 fountain:{n:'The Pale Fountain',d:'Clear water rises from a cracked basin, though no pipe feeds it. It smells faintly sweet.',col:'120,200,220',
  ch:[{n:'Drink deep',d:'Most who drink are fully healed. Some are poisoned instead.',go:()=>{if(Math.random()<.65){pl.hp=pl.max;evFx('#7dd8ff');return 'Cold and clean. Every wound closes.'}pl.hp=Math.max(1,pl.hp-Math.round(pl.max*.15));pAddStatus('poison',3);return 'Sweet, then bitter. You retch. Poison.'}},
      {n:'Fill a flask',d:'+1 flask, if you have room.',go:()=>{if(pl.pot<pl.potMax){pl.pot++;hudKey='';return 'You fill an empty flask.'}pl.hp=Math.min(pl.max,pl.hp+20);return 'Your flasks are full, so you drink a little. +20 health.'}},
      {n:'Leave',d:'Better thirsty than dead.',go:()=>null}]},
 grave:{n:'The Hanged Knight',d:'A knight in rusted mail hangs from a chain. His sword is still on his belt.',col:'150,160,170',
  ch:[{n:'Search the body',d:'Gold, maybe a weapon. The dead don\'t always stay dead here.',go:()=>{dropCoins(EV.x,EV.y-14,evGold(16));if(Math.random()<.35&&typeof ALTW!=='undefined'){const L=altFor(pl);if(L.length)pickups.push({x:EV.x,y:EV.y-14,w:10,h:10,vy:-3,k:'altw',t:0,wid:pick(L)})}
        if(Math.random()<.4){evAmbush(['revenant']);return 'His jaw opens. He was waiting for you.'}return 'You cut him down and take what he had.'}},
      {n:'Bury him',d:'+10 maximum health for this run.',go:()=>{pl.bHp=(pl.bHp||0)+10;restat();pl.hp=Math.min(pl.max,pl.hp+10);evFx('#d8d0b8');return 'You lay him down properly. You feel steadier.'}},
      {n:'Leave',d:'He\'ll keep.',go:()=>null}]},
 reliquary:{n:'The Sealed Reliquary',d:'A glass case on an altar, sealed with wax. A relic rests inside. A slot below reads: OFFERINGS.',col:'240,200,90',
  ch:[{n:'Make an offering',d:'Pay gold for the relic.',need:0,price:()=>evGold(110),go:c=>{const p=c.price();if(pl.gold<p)return '__poor';pl.gold-=p;return 'The wax melts by itself. The case opens.'+evRelic()}},
      {n:'Smash the glass',d:'Take it, and take 30% of your health in cuts.',go:()=>{const got=evRelic();pl.hp=Math.max(1,pl.hp-Math.round(pl.max*.3));pAddStatus('bleed',2);sfx('crack');doShake(6);return 'Glass everywhere. You bleed, but it\'s yours.'+got}},
      {n:'Leave',d:'',go:()=>null}]},
 well:{n:'The Whispering Well',d:'Voices rise out of a dry well, too faint to understand. A copper glints at the bottom.',col:'140,190,160',
  ch:[{n:'Throw in 25 gold',d:'Make a wish: a random boon.',need:25,go:()=>{if(pl.gold<25)return '__poor';pl.gold-=25;return 'The voices hush. Something answers.'+evGot(giveCard(Math.random()<.2?'l':'r'))}},
      {n:'Listen',d:'Learn something. Heal a little.',go:()=>{pl.hp=Math.min(pl.max,pl.hp+15);const L=LORE.filter(l=>!save.lore[l.id]),l=L.length?pick(L):pick(LORE);save.lore[l.id]=1;saveGame();setTimeout(()=>showLore(l),200);return 'You lean in and listen.'}},
      {n:'Leave',d:'',go:()=>null}]},
 pilgrim:{n:'The Starving Pilgrim',d:'An old pilgrim sits against the wall, too weak to stand. "Water... anything..."',col:'210,180,140',
  ch:[{n:'Give him a flask',d:'Lose a flask. He will repay you with a gift.',need:0,needPot:1,go:()=>{if(pl.pot<1)return '__noflask';pl.pot--;hudKey='';if((pl.rel||[]).includes('bell')){pl.bHp=(pl.bHp||0)+15;restat();return 'He drinks, and blesses you with a shaking hand. +15 maximum health.'}giveRelic('bell',EV.x,EV.y-12);return 'He drinks, and presses a small bell into your palm. "It rang for me. Now it rings for you."'+evGot(RELIC.bell)}},
      {n:'Rob him',get d(){return '+'+evGold(30)+' gold. His curse comes with it.'},go:()=>{pl.gold+=evGold(30);sfx('coin');return 'He doesn\'t even fight back. You feel worse than you expected.'+evCurse()}},
      {n:'Leave',d:'',go:()=>null}]}
};
const EVK=Object.keys(EVT);
let EVS=[],EV=null,evOpen=false;
function placeEvents(){EVS=[];EV=null;evOpen=false;if(typeof training!=='undefined'&&training)return;
  const arena=LW-50,want=depth===1?1:(Math.random()<.5?2:1),used=new Set(save.evSeen&&Math.random()<.5?[]:[]);
  for(let n=0;n<want;n++){let ok=null;for(let t=0;t<300&&!ok;t++){const a=ri(24,arena-10),g=gnd[a];if(g<6)continue;let f=true;
      for(let c=a-3;c<=a+3&&f;c++)if(gnd[c]!==g||g-ceil[c]<5)f=false;if(!f)continue;
      if(typeof MER!=='undefined'&&MER&&Math.abs(MER.a-a)<20)continue;if(typeof MINI!=='undefined'&&MINI&&Math.abs(MINI.a-a)<22)continue;
      if(typeof SEC!=='undefined'&&SEC.some(s=>Math.abs(s.a+4-a)<12))continue;if(EVS.some(e=>Math.abs(e.a-a)<40))continue;
      /* keep clear of chests, shrines, the exit door and the shop so nothing stacks on top of an event */
      if(Array.isArray(chests)&&chests.some(c=>!c.wall&&Math.abs((c.x+c.w/2)/TS-a)<7))continue;if(typeof SHRINES!=='undefined'&&SHRINES.some(s=>Math.abs(s.x/TS-a)<8))continue;if(typeof door!=='undefined'&&door&&Math.abs(door.x/TS-a)<9)continue;if(typeof RACK!=='undefined'&&RACK&&Math.abs(RACK.x/TS-a)<10)continue;ok={a,g}}
    if(!ok)continue;let k;do{k=pick(EVK)}while(EVS.some(e=>e.k===k)||used.has(k));used.add(k);
    const E={k,a:ok.a,g:ok.g,x:ok.a*TS+8,y:ok.g*TS,done:false,t:0};EVS.push(E);
    const L=(ok.a-5)*TS,R=(ok.a+5)*TS;enemies=enemies.filter(e=>e===boss||e.mini||e.x+e.w<L||e.x>R);hazards=hazards.filter(h=>h.x<(ok.a-6)*TS||h.x>(ok.a+6)*TS);
    for(let c=ok.a-3;c<=ok.a+3;c++)if(tAt(c,ok.g-1)===3)tl[(ok.g-1)*LW+c]=0}}
{const _gl=genLevel;genLevel=function(){const r=_gl.apply(this,arguments);seeded('events'+depth,placeEvents);return r}}
{const _sr=startRun;startRun=function(...a){EVS=[];EV=null;evOpen=false;return _sr(...a)}}
function evFx(c){burst(pl.x+5,pl.y+8,c,22,{sp:2,glow:1,g:-.04,life:34});rings.push({x:pl.x+5,y:pl.y+8,r:30,t:0,c:'230,220,200'});sfx('level')}
function evCurse(){const own=new Set(pl.cards),L=CARDS.filter(c=>c.t==='pact'&&!own.has(c.id)),c=L.length?pick(L):null;if(c){pl.cards.push(c.id);(pl.cursed||(pl.cursed=[])).push(c.id);/* a curse stays: it can't be dropped */c.once?.(pl);restat();toast('Cursed: '+c.n,c.d)}sfx('hex');burst(pl.x+5,pl.y+8,'#a050c8',20,{sp:1.6,glow:1,life:30});return c?'\nCursed: '+c.n+'. '+c.d+' It stays for the whole run.':''}
function evBet(st){if(st<1||pl.gold<st)return '__poor';if(Math.random()<.5){pl.gold+=st;sfx('coin');sfx('legend');dropCoins(EV.x,EV.y-10,0);return `The dice come up bones. You win ${st} gold.`}pl.gold-=st;sfx('deny');return `The skull cackles. You lose ${st} gold.`}
function evAmbush(ks){for(const k of ks){const x=EV.x+pick([-1,1])*rf(50,90),tx=Math.floor(x/TS),fy=(gnd[tx]>0?gnd[tx]:EV.g)*TS;spawn(k,x,fy-ET[k].h);const e=enemies.at(-1);e.aggro=true;burst(x,fy,'#6b6478',12,{sp:2,up:1.4,life:22})}sfx('growl');doShake(6)}
/* opening the scene */
function evNear(){for(const E of EVS)if(!E.done&&pl&&Math.abs(pl.x+5-E.x)<26&&Math.abs(pl.y+pl.h-E.y)<20)return E;return null}
function openEv(E){EV=E;evOpen=true;pl.vx=0;sfx('pickup');buildEv()}
function closeEv(){if(!evOpen)return;evOpen=false;$('pick').hidden=true}
function buildEv(msg){const D=EVT[EV.k],el=$('pick'),box=document.createElement('div');box.className='pbox evbox';box.style.setProperty('--ec',D.col);
  const cv2=document.createElement('canvas');cv2.width=480;cv2.height=200;cv2.className='evscene';drawScene(cv2.getContext('2d'),EV.k,480,200);
  const h=document.createElement('h2');h.textContent=D.n;const p=document.createElement('p');p.className='psub';p.textContent=msg||D.d;if(msg)p.style.whiteSpace='pre-line';
  box.append(cv2,h,p);
  if(msg){const g=document.createElement('p');g.className='sgold';g.textContent='Gold: '+pl.gold+', health: '+pl.hp+'/'+pl.max;box.append(g,live(mkBtn('','go',closeEv),()=>'Continue'+kx(onPad()?padName(0):'Esc')))}
  else{const row=document.createElement('div');row.className='evrow';D.ch.forEach((c,i)=>{const b=document.createElement('button');b.className='evch';
      const pr=c.price?c.price():c.need||0;const n=document.createElement('b');n.textContent=c.n+(c.price?` (${pr} gold)`:'');const d=document.createElement('span');d.textContent=c.d;
      const k=document.createElement('kbd');live(k,()=>pickKey(i));if(pr>pl.gold||c.needPot&&pl.pot<1)b.classList.add('dim');
      b.append(k,n,d);b.onclick=()=>pickEv(i);row.append(b)});box.append(row)}
  el.replaceChildren(box);el.hidden=false;if(inputMode==='pad')box.querySelector('button')?.focus()}
function pickEv(i){if(!EV||EV.done)return closeEv();const c=EVT[EV.k].ch[i];if(!c)return;const r=c.go(c);
  if(r==='__poor'){sfx('deny');buildEv('You don\'t have enough gold for that.');EV.done=false;setTimeout(()=>{if(evOpen&&EV&&!EV.done)buildEv()},900);return}
  if(r==='__noflask'){sfx('deny');buildEv('You have no flask to give.');setTimeout(()=>{if(evOpen&&EV&&!EV.done)buildEv()},900);return}
  if(r===null){closeEv();return}
  EV.done=true;EV.res=i;if(RS)RS.events=(RS.events||0)+1;save.evDone=(save.evDone||0)+1;saveGame();hudKey='';buildEv(r)}
addEventListener('keydown',e=>{if(!evOpen)return;const i=['1','2','3'].indexOf(e.key);if(i>=0&&!EV.done){e.preventDefault();e.stopImmediatePropagation();pickEv(i)}
  if((e.key==='Escape'||e.key==='Enter')&&EV&&EV.done){e.preventDefault();e.stopImmediatePropagation();closeEv()}},true);
{const _pm=padMenu;padMenu=function(){if(evOpen)return $('pick');return _pm()}}
{const _t=tick;tick=function(){
  if(evOpen){if(pressed.has('P')||mode!=='play'){if(!EV||EV.done||pressed.has('P'))closeEv()}pressed.clear();return}
  const pd=pressed.has('D')&&!pressed.has('J'),r=_t();
  if(EVS.length&&pl&&mode==='play'&&!paused&&!titleOn){for(const E of EVS)E.t++;const E=evNear();if(E&&pd&&pl.state!=='dead'&&!(typeof shopOpen!=='undefined'&&shopOpen))openEv(E)}
  return r}}
/* drawing: the same little scene in the world and, larger, in the choice window */
function drawEvProp(g,k,t,done){g.save();
  const stone=(x,y,w,h)=>{g.beginPath();g.rect(x,y,w,h);shape(g,lg(g,0,y,0,y+h,'#5a5462','#2a2630'),.9)};
  if(k==='blood'){stone(-7,-6,14,6);stone(-4,-20,8,14);g.beginPath();g.ellipse(0,-20,6,5,0,0,6.283);shape(g,C('#4a4450'),.9);g.fillStyle=C('#0a0608');g.fillRect(-3,-22,2,1.2);g.fillRect(1,-22,2,1.2);
    g.beginPath();g.ellipse(0,-6,6,1.6,0,0,6.283);g.fillStyle=done?'#2a0c0c':`rgb(${120+Math.sin(t*.1)*20},20,24)`;g.fill();
    if(!TINT&&!done){g.fillStyle='rgba(180,30,30,.7)';g.fillRect(-1.5,-18,.6,10);g.fillRect(1.2,-18,.6,8)}}
  else if(k==='trapped'){evTrapDraw(g,t,done)}
  else if(k==='cchest'){g.beginPath();g.rect(-8,-10,16,10);shape(g,lg(g,0,-10,0,0,'#3a2a3a','#1a101a'),1);g.strokeStyle=C('#2a2a2e');g.lineWidth=1.4;g.beginPath();g.moveTo(-8,-6);g.lineTo(8,-3);g.moveTo(-8,-3);g.lineTo(8,-7);g.stroke();
    if(!TINT&&!done){g.globalCompositeOperation='lighter';g.fillStyle=`rgba(190,110,240,${.35+Math.sin(t*.12)*.2})`;g.fillRect(-6,-10.5,12,1);g.fillStyle='rgba(255,210,90,.8)';g.fillRect(-1,-6.5,2,2);g.globalCompositeOperation='source-over'}}
  else if(k==='skull'){g.strokeStyle=C('#4a3a2a');g.lineWidth=1.4;g.beginPath();g.moveTo(0,0);g.lineTo(0,-16);g.stroke();el(g,0,-19,4.6,4.4);shape(g,lg(g,0,-24,0,-15,'#e0d6be','#9a8e74'),1);g.fillStyle=C('#0a0606');el(g,-1.8,-19.5,1.2,1.4);g.fill();el(g,1.8,-19.5,1.2,1.4);g.fill();
    if(!TINT){g.fillStyle='rgba(255,200,80,.9)';g.fillRect(-2,-19.8,.6,.6);g.fillRect(1.6,-19.8,.6,.6);g.fillStyle='#e8e0c8';for(const[x,y]of[[-1.6,-15.6],[0,-15.2],[1.6,-15.6]])g.fillRect(x-.6,y-.6,1.2,1.2)}}
  else if(k==='fountain'){stone(-9,-5,18,5);stone(-2,-14,4,9);g.beginPath();g.ellipse(0,-14,5,1.6,0,0,6.283);shape(g,C('#5a5462'),.8);
    if(!TINT&&!done){g.strokeStyle='rgba(170,230,250,.7)';g.lineWidth=.6;for(const s of[-1,1]){g.beginPath();g.moveTo(0,-16);g.quadraticCurveTo(s*4,-20+Math.sin(t*.2)*.5,s*6,-6);g.stroke()}g.fillStyle='rgba(140,210,240,.5)';g.fillRect(-8,-5.5,16,1)}}
  else if(k==='grave'){g.strokeStyle=C('#3a3a40');g.lineWidth=.6;g.beginPath();g.moveTo(0,-40);g.lineTo(0,-28);g.stroke();
    if(!done){g.save();g.translate(0,-28);g.rotate(Math.sin(t*.03)*.06);g.beginPath();g.rect(-3.4,0,6.8,12);shape(g,lg(g,-3,0,3,0,'#4a5058','#7a8088','#3a4048'),.9);el(g,0,-1.6,2.4,2.6);shape(g,C('#6a7078'),.8);limb(g,[[-3,2],[-3.6,10]],1.1,'#4a5058');limb(g,[[3,2],[3.6,10]],1.1,'#4a5058');limb(g,[[-1.4,12],[-1.6,20]],1.2,'#3a4048');limb(g,[[1.4,12],[1.6,20]],1.2,'#3a4048');g.restore()}
    else{g.beginPath();g.moveTo(-6,0);g.quadraticCurveTo(0,-5,6,0);shape(g,C('#3a3228'),.8);g.strokeStyle=C('#8a8070');g.lineWidth=1;g.beginPath();g.moveTo(0,-2);g.lineTo(0,-10);g.moveTo(-3,-7);g.lineTo(3,-7);g.stroke()}}
  else if(k==='reliquary'){stone(-8,-8,16,8);g.beginPath();g.rect(-5,-18,10,10);g.fillStyle=TINT||'rgba(180,200,220,.25)';g.fill();g.strokeStyle=C('#a8944a');g.lineWidth=.8;g.stroke();
    if(!done&&!TINT){g.globalCompositeOperation='lighter';g.fillStyle=`rgba(255,210,100,${.6+Math.sin(t*.1)*.3})`;g.beginPath();g.arc(0,-13,1.8,0,6.283);g.fill();g.globalCompositeOperation='source-over'}}
  else if(k==='well'){g.beginPath();g.ellipse(0,-6,9,3,0,0,6.283);shape(g,C('#4a4450'),.9);g.beginPath();g.rect(-9,-6,18,6);shape(g,lg(g,0,-6,0,0,'#5a5462','#2a2630'),.9);g.fillStyle=C('#050406');g.beginPath();g.ellipse(0,-6,7,2,0,0,6.283);g.fill();
    g.strokeStyle=C('#3a2a1e');g.lineWidth=1;g.beginPath();g.moveTo(-8,-6);g.lineTo(-8,-18);g.lineTo(8,-18);g.lineTo(8,-6);g.stroke();
    if(!TINT){g.fillStyle=`rgba(160,220,180,${.25+Math.sin(t*.07)*.15})`;for(let i=0;i<3;i++)g.fillRect(-4+i*3+Math.sin(t*.05+i)*1.5,-9-((t*.3+i*9)%12),.6,.6)}}
  else if(k==='pilgrim'){el(g,-1,-6,5,6);shape(g,lg(g,0,-12,0,0,'#6a5a48','#3a3024'),.9);el(g,1.4,-12.4,2.6,2.6);shape(g,C('#5a4a3a'),.8);g.fillStyle=C('#c8b090');g.fillRect(2.2,-12,1.6,1.6);
    g.strokeStyle=C('#4a3a2a');g.lineWidth=.8;g.beginPath();g.moveTo(6,0);g.lineTo(5,-16);g.stroke()}
  g.restore()}
function drawScene(g,k,W,H){const D=EVT[k],gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#0c0a10');gr.addColorStop(1,'#1c1820');g.fillStyle=gr;g.fillRect(0,0,W,H);
  for(let y=0;y<H;y+=14)for(let x=(y/14%2)*16;x<W;x+=32){g.fillStyle=`rgba(80,72,90,${.08+hr(x,y,5)*.1})`;g.fillRect(x+1,y+1,30,12)}
  const lt=g.createRadialGradient(W/2,H*.62,10,W/2,H*.62,W*.5);lt.addColorStop(0,`rgba(${D.col},.28)`);lt.addColorStop(1,`rgba(${D.col},0)`);g.fillStyle=lt;g.fillRect(0,0,W,H);
  g.fillStyle='#14111a';g.fillRect(0,H*.82,W,H*.18);g.fillStyle='rgba(255,255,255,.05)';g.fillRect(0,H*.82,W,1.5);
  for(const x of[W*.18,W*.82]){g.fillStyle='#2a2430';g.fillRect(x-2,H*.82-34,4,34);g.save();g.globalCompositeOperation='lighter';const f=g.createRadialGradient(x,H*.82-38,0,x,H*.82-38,26);f.addColorStop(0,'rgba(255,190,110,.55)');f.addColorStop(1,'rgba(255,140,60,0)');g.fillStyle=f;g.fillRect(x-26,H*.82-64,52,52);g.fillStyle='#ffd8a0';g.beginPath();g.ellipse(x,H*.82-38,1.8,3.4,0,0,6.283);g.fill();g.restore()}
  const s=5.6;g.save();g.translate(W/2,H*.82);g.scale(s,s);g.lineJoin='round';g.lineCap='round';drawEvProp(g,k,tk,false);g.restore();
  const v=g.createRadialGradient(W/2,H/2,H*.3,W/2,H/2,W*.62);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.75)');g.fillStyle=v;g.fillRect(0,0,W,H)}
function drawEvents(g){for(const E of EVS){if(E.x<cam.x-60||E.x>cam.x+VW+60)continue;g.save();g.translate(E.x,E.y);drawEvProp(g,E.k,E.t,E.done);g.restore();
  if(!E.done&&pl&&Math.abs(pl.x+5-E.x)<40&&Math.abs(pl.y+pl.h-E.y)<30){const a=.6+Math.sin(tk*.15)*.3;g.save();g.font='600 6px Rubik,sans-serif';g.textAlign='center';g.fillStyle=`rgba(236,226,204,${a})`;g.fillText((onTouch()?'Use':kp('D'))+'  '+EVT[E.k].n,E.x,E.y-46);useHint=tk;g.restore()}
  else if(!E.done&&!TINT&&tk%20===0)parts.push({x:E.x+rf(-6,6),y:E.y-rf(4,20),vx:0,vy:-.3,g:0,life:30,max:30,c:`rgb(${EVT[E.k].col})`,s:.7,glow:1,fric:1})}}
{const _f=drawFxq;drawFxq=function(g){drawEvents(g);return _f(g)}}
{const _hl=hazLights;hazLights=function(hole,ox,oy){_hl(hole,ox,oy);for(const E of EVS)if(!E.done)hole(E.x-ox,E.y-14-oy,46,.6)}}
