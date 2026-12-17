/* Deepdelve: Christmas (1 December to 10 January). In half of all runs, at a random moment 5 to 10 minutes in, Frost
   the snowman turns up and offers to take you to Santa. If you go, you fight a giant Santa Claus in a snowy hall. Win,
   and you get full health, a sack of gold, a Legendary boon pick and a Warrior Snowman who fights beside you for the
   rest of the run (it doesn't count as one of your two hirelings, and it rebuilds itself on each new floor). Then the
   sleigh drops you back at the start of your floor. Not in daily or weekly runs, Boss Rush, the yard, duels or online.
   While the fight is on, BOSSES[depth-1] is swapped for Santa's entry, so the usual boss intro and bar show him. */
const XMAS_ON=()=>{const d=new Date(),m=d.getMonth();return m===11||(m===0&&d.getDate()<=10)};
let XM=null;
{const _sr=startRun;startRun=function(){const r=_sr.apply(this,arguments);XM={at:Math.round((5+Math.random()*5)*3600),roll:Math.random()<.5,done:false,active:false,snow:false};return r}}
function xmasCan(){return XM&&!XM.done&&XM.roll&&XMAS_ON()&&mode==='play'&&!paused&&pl&&pl.state==='normal'&&RS&&RS.t>=XM.at&&boss&&boss.sleep&&!bi&&!daily
  &&!(typeof training!=='undefined'&&training)&&!(typeof RUSH!=='undefined'&&RUSH)&&!(typeof duelOn==='function'&&duelOn())&&!(typeof NET!=='undefined'&&NET.role)
  &&!(typeof picking!=='undefined'&&picking)&&!(typeof shopOpen!=='undefined'&&shopOpen)&&!achOpen}
/* ---------- Santa ---------- */
const SANTACOL='235,245,255';
{const mv={};for(const m of['slam','charge','rain','fan','homing','nova','summon','leap'])mv[m]=MV[m](SANTACOL,'glass');
  deepBoss({k:'santa',chase:'charge',name:'SANTA CLAUS',title:'He Knows If You Have Been Bad',col:'255,90,80',w:40,h:76,hp:9000,dmg:50,poise:300,blood:'#ffffff',spd:.75,nr:90,fly:0,gap:40,rise:'rise',third:null,
    relic:{n:'Santa\'s Bell',d:'+10% damage.',ic:'heart',c:'#e04040',st:s=>{s.dmg+=.1}},
    page:'The man in red. He keeps a list, and you are on the wrong half of it.',tip:'He throws presents and ice from his sack. Roll the red glows, and hit him while he catches his breath.',
    say:['Santa is getting angry','Ho ho... NO'],near:['slam','charge'],far:['rain','fan','homing'],p2:['nova','summon'],moves:mv});}
const SANTADEF=BOSSES.pop();// kept out of the floor list: only used while the fight is on
if(typeof BIDX!=='undefined'&&BIDX.hasOwnProperty('santa')&&BEAST.length-1===BIDX.santa){BEAST.pop();delete BIDX.santa}
if(typeof PERS!=='undefined')PERS.santa={v:85,t:'aggressive',l:['Ho ho ho! You are on the naughty list!','Coal for you!','Ho... that hurt!','Time for the big sack!','Not... the beard...','Merry... Christmas...']};
DRAW.santa=function(g,e,al){const F=c=>TINT||c,b=Math.sin(tk*.12)*1.2,f=e.face||1;g.save();g.scale(f,1);
  // boots
  g.fillStyle=F('#15110f');g.fillRect(-15,-8,12,8);g.fillRect(3,-8,12,8);
  // sack on his back
  g.fillStyle=F('#7a5a32');g.beginPath();g.ellipse(-20,-50+b,14,18,-.3,0,6.283);g.fill();g.fillStyle=F('#5c4224');g.fillRect(-24,-68+b,8,5);
  // coat
  g.fillStyle=F('#b81c1c');g.beginPath();g.moveTo(-18,-8);g.lineTo(18,-8);g.lineTo(16,-52+b);g.quadraticCurveTo(0,-62+b,-16,-52+b);g.closePath();g.fill();
  g.fillStyle=F('#d83030');g.beginPath();g.ellipse(0,-34+b,18,16,0,0,6.283);g.fill();
  g.fillStyle=F('#f4f2ec');g.fillRect(-18,-12,36,5);g.fillRect(-2,-50+b,4,40);
  g.fillStyle=F('#1a1412');g.fillRect(-19,-28+b,38,5);g.fillStyle=F('#e8c04a');g.fillRect(-4,-29+b,8,7);g.fillStyle=F('#1a1412');g.fillRect(-2,-27+b,4,3);
  // arms
  const sw=/W$/.test(e.st||'')?-.9:Math.sin(tk*.08)*.15;g.save();g.translate(12,-46+b);g.rotate(sw);g.fillStyle=F('#b81c1c');g.fillRect(-3,0,7,22);g.fillStyle=F('#f4f2ec');g.fillRect(-4,18,9,4);g.fillStyle=F('#15110f');g.beginPath();g.arc(.5,25,4,0,6.283);g.fill();g.restore();
  // head
  g.fillStyle=F('#f0c8a8');g.beginPath();g.arc(2,-62+b,9,0,6.283);g.fill();
  g.fillStyle=F('#f8f8f4');g.beginPath();g.moveTo(-8,-62+b);g.quadraticCurveTo(-6,-40+b,4,-38+b);g.quadraticCurveTo(14,-42+b,12,-62+b);g.quadraticCurveTo(2,-56+b,-8,-62+b);g.fill();
  g.fillStyle=F('#e8e6e0');g.fillRect(-2,-60+b,10,3);
  g.fillStyle=F('#d86060');g.beginPath();g.arc(7,-63+b,2,0,6.283);g.fill();
  g.fillStyle=F('#1a1412');g.fillRect(3,-67+b,2,2);g.fillRect(8,-67+b,2,2);
  // hat
  g.fillStyle=F('#b81c1c');g.beginPath();g.moveTo(-8,-69+b);g.quadraticCurveTo(2,-88+b,16,-80+b);g.lineTo(12,-70+b);g.closePath();g.fill();
  g.fillStyle=F('#f4f2ec');g.fillRect(-9,-72+b,22,4);g.beginPath();g.arc(17,-80+b,3.4,0,6.283);g.fill();
  g.restore()};
/* ---------- the snowman's visit ---------- */
function drawSnowman(g,s,sword,swing){const F=c=>TINT||c;g.save();g.scale(s,s);
  g.fillStyle=F('#eef4fa');g.beginPath();g.arc(0,-8,9,0,6.283);g.fill();g.beginPath();g.arc(0,-21,7,0,6.283);g.fill();g.beginPath();g.arc(0,-31,5,0,6.283);g.fill();
  g.fillStyle=F('#b8c8d8');g.beginPath();g.arc(-3,-5,5,0,3.14);g.fill();
  g.fillStyle=F('#1a1412');for(const y of[-24,-19,-14])g.fillRect(-.8,y,1.6,1.6);g.fillRect(1,-33,1.5,1.5);g.fillRect(-2.5,-33,1.5,1.5);
  g.fillStyle=F('#ff8a2a');g.beginPath();g.moveTo(0,-31);g.lineTo(6,-30);g.lineTo(0,-29.5);g.fill();
  g.fillStyle=F('#c02828');g.fillRect(-6,-27,12,2.2);g.fillRect(3,-27,2.2,6);
  g.fillStyle=F('#1a1412');g.fillRect(-5,-37,10,2);g.fillRect(-3.5,-44,7,7);g.fillStyle=F('#c02828');g.fillRect(-3.5,-39,7,1.2);
  if(sword){g.save();g.translate(6,-20);g.rotate(swing);g.fillStyle=F('#6a4a2a');g.fillRect(-1,-1,2,5);g.fillStyle=F('#bfe6f8');g.beginPath();g.moveTo(-1.6,-1);g.lineTo(1.6,-1);g.lineTo(0,-20);g.closePath();g.fill();g.fillStyle=F('#8ab0c8');g.fillRect(-3,-1.5,6,1.4);g.restore()}
  g.restore()}
function xmasAsk(){XM.done=true;achOpen=true;pl.vx=0;for(const k in held)held[k]=false;
  const box=cEl('div','abox xmasbox'),cv2=document.createElement('canvas');cv2.width=120;cv2.height=130;cv2.className='xmascv';{const g=cv2.getContext('2d');g.translate(60,122);drawSnowman(g,2.6,false,0)}
  const cl=mkBtn('Not this time','go alt',()=>{xmasClose();toast('Frost waves goodbye','Maybe next run.')}),go=mkBtn('Go to Santa','go',xmasGo);
    const tx=cEl('div','xmastx');tx.append(cEl('h2','','A visitor from the north'),cEl('p','','Frost the snowman tips his hat. "The big man in red is bored, and he has a sack full of the best loot in the world. Beat him and it is yours, and I will fight beside you. Coming?"'),cEl('p','thint','If you go, you come back to the start of this floor afterwards.'));
  const row=cEl('div','crow2');row.append(cl,go);tx.append(row);box.append(cv2,tx);$('achs').replaceChildren(box);$('achs').hidden=false;go.focus();sfx('bell')}
function xmasClose(){achOpen=false;$('achs').hidden=true}
function xmasGo(){xmasClose();sfx('door');mode='trans';fadeTo=1;onFaded=()=>{xmasBuild();mode='play';fadeTo=0;toast('Santa\'s Hall','Walk in when you are ready.')}}
function xmasBuild(){XM.active=true;XM.depth=depth;XM.old=BOSSES[depth-1];BOSSES[depth-1]=SANTADEF;
  const base=ET[XM.old.k]||ET.first;ET.santa.hp=Math.round(Math.max(3000,base.hp*1.4));ET.santa.dmg=Math.round(Math.max(30,base.dmg));ET.santa.xp=Math.round((base.xp||150)*1.5);ET.santa.gold=Math.round((base.gold||60)*1.5);
  LW=70;vq=null;bi=null;tl=new Uint8Array(LW*LH);gnd=new Int16Array(LW).fill(-1);ceil=new Int16Array(LW);
  enemies=[];proj=[];coins=[];pickups=[];chests=[];torches=[];plats=[];banners=[];parts=[];texts=[];ghosts=[];boss=null;chunks=new Map();decals=[];door=null;hazards=[];fx2=[];
  try{SEC=[];SHRINES=[]}catch(e){}try{MER=null}catch(e){}try{RACK=null}catch(e){}try{EVS=[]}catch(e){}try{MINI=null}catch(e){}try{DEB=[]}catch(e){}try{crumb=new Map()}catch(e){}
  const set=(x,y,v)=>{if(x>=0&&x<LW&&y>=0&&y<LH)tl[y*LW+x]=v};
  for(let x=0;x<LW;x++){ceil[x]=2;for(let y=0;y<=2;y++)set(x,y,1);gnd[x]=15;for(let y=15;y<LH;y++)set(x,y,1)}
  for(let y=0;y<LH;y++){set(0,y,1);set(LW-1,y,1)}
  for(let x=4;x<LW-2;x+=7)torches.push({x:x*TS+8,y:12*TS,ph:Math.random()*9});
  for(let x=8;x<LW-4;x+=10)banners.push({x:x*TS+1,y:3*TS,len:38});
  spawn('santa',(LW-14)*TS,15*TS-ET.santa.h);boss=enemies[enemies.length-1];boss.sleep=true;boss.onGround=true;boss.face=-1;
  ARN={gx:3,l:4*TS,r:(LW-2)*TS,fy:15,trig:12*TS,gate:0,candles:[]};
  pl.x=6*TS;pl.y=15*TS-pl.h;pl.vx=pl.vy=0;pl.safe={x:pl.x,y:pl.y};pl.state='normal';pl.inv=40;
  pl.cape=mkChain(7,pl.x,pl.y+6,3.1);pl.plume=mkChain(4,pl.x,pl.y-2,2.3);
  for(const a of allies){a.x=pl.x-20;a.y=pl.y;a.px=a.x;a.py=a.y}
  cam.x=cam.px=clamp(pl.x-VW/2,0,LW*TS-VW);cam.y=cam.py=clamp(pl.y-VH*.55,0,LH*TS-VH);$('bossbar').hidden=true}
/* snow falls in the hall */
{const _t=tick;tick=function(){const r=_t.apply(this,arguments);try{
  if(xmasCan())xmasAsk();
  if(XM&&XM.active&&mode==='play'&&!paused&&tk%2===0)parts.push({x:cam.x+rf(-20,VW+20),y:cam.y-4,vx:rf(-.3,.1),vy:rf(.5,1.1),g:0,life:300,max:300,c:'#f4f8ff',s:rf(.6,1.3),fric:1});
  xmasSnowTick()}catch(e){}return r}}
/* ---------- winning ---------- */
{const _br=bossReward;bossReward=function(){if(!(XM&&XM.active))return _br.apply(this,arguments);xmasWin()}}
function xmasWin(){const p=pl;if(!p||p.state==='dead')return;p.hp=p.max;hudKey='';const x=vq?vq.x:boss.x,y=vq?vq.y:boss.y;
  dropCoins(x,y-6,60);p.gold+=150+depth*25;p.shards=(p.shards||0)+2;burst(x,y-20,'#ff4040',40,{sp:3,glow:1,life:40});burst(x,y-20,'#40c060',40,{sp:3,glow:1,life:40});sfx('bell');
  toast('Santa is beaten!','Full health, a sack of gold, 2 ember shards, and a gift from the sack.');
  setTimeout(()=>{if(!(XM&&XM.active)||mode==='dead')return;const own=new Set(p.cards);
    const done=()=>{CHESTPICK=null;hudKey='';xmasSnowJoin();setTimeout(xmasBack,2600)};
    if(CARDS.some(c=>c.r==='l'&&c.t!=='pact'&&!own.has(c.id)&&(!c.c||c.c===p.cls))){CHESTPICK={r:'l'};showCards(done);if(!picking){CHESTPICK=null;done()}else{const h=$('pick').querySelector('h2');if(h)h.textContent='Santa\'s sack'}}else done()},2200)}
function xmasBack(){if(!(XM&&XM.active))return;mode='trans';fadeTo=1;onFaded=()=>{BOSSES[XM.depth-1]=XM.old;XM.active=false;genLevel();if(typeof cardOnFloor==='function')cardOnFloor();mode='play';fadeTo=0;toast(FLOORS[depth-1],'The sleigh drops you back at the start of the floor.')}}
{const _er=endRun;endRun=function(){if(XM&&XM.active){BOSSES[XM.depth-1]=XM.old;XM.active=false}return _er.apply(this,arguments)}}
/* ---------- the Warrior Snowman ---------- */
function xmasSnowJoin(){XM.snow=true;xmasSnowSpawn();toast('Frost joins you','A Warrior Snowman fights beside you for the rest of this run.')}
function xmasSnowSpawn(){if(typeof newAlly!=='function'||!pl)return;const a=newAlly('sell',pl.x-18,pl.y-30);a.snow=1;a.max=a.hp=Math.round(a.max*3);a.inv=60;a.nova=180;
  burst(a.x+5,a.y+10,'#eef4fa',30,{sp:2.4,glow:1,life:30})}
{const _cf=cardOnFloor;cardOnFloor=function(){const r=_cf.apply(this,arguments);try{if(XM&&XM.snow&&!allies.some(a=>a.snow&&a.state!=='dead')){allies=allies.filter(a=>!a.snow);xmasSnowSpawn()}}catch(e){}return r}}
function xmasSnowTick(){if(!pl||mode!=='play'||paused||typeof allies==='undefined')return;
  for(const a of allies){if(!a.snow||a.state==='dead')continue;if(--a.nova>0)continue;
    const cx=a.x+5,cy=a.y+13,near=enemies.filter(e=>!e.dead&&!e.sleep&&!e.hide&&Math.abs(e.x+e.w/2-cx)<80&&Math.abs(e.y+e.h/2-cy)<60);if(!near.length){a.nova=20;continue}
    a.nova=200;const d=Math.max(10,Math.round((typeof hirePow==='function'?hirePow():20)*2.2));
    for(const e of near){damageEnemy(e,d,Math.sign(e.x-a.x)||1,2,{c:'#bfe6f8'});if(typeof addStatus==='function'&&!e.dead)addStatus(e,'chill',2)}
    rings.push({x:cx,y:cy,r:80,t:0,c:'200,235,255'});burst(cx,cy,'#e8f6ff',26,{sp:2.6,glow:1,life:26});sfx('ice')}}
{const _da=drawAlly;drawAlly=function(g,a,al){if(!a.snow)return _da.apply(this,arguments);const x=lerp(a.px,a.x,al)+5,y=lerp(a.py,a.y,al)+a.h;if(x<cam.x-40||x>cam.x+VW+40)return;
  const dead=a.state==='dead';g.save();g.globalAlpha=dead?Math.max(0,1-a.t/40):1;if(a.inv>0&&!dead&&(tk>>2)%2){g.restore();return}
  g.globalAlpha*=.45;g.fillStyle='#000';g.beginPath();g.ellipse(x,y,7,1.6,0,0,6.283);g.fill();g.globalAlpha=dead?Math.max(0,1-a.t/40):1;
  if(a.state==='hurt'&&a.t<4)TINT='#ffffff';g.translate(x,y);g.scale(a.face||1,1);const sw=a.state==='atk'?Math.min(1,a.t/8)*2.2-1.1:-.5+Math.sin(tk*.1)*.08;
  try{drawSnowman(g,.95,true,sw)}finally{TINT=null;g.restore()}}}
