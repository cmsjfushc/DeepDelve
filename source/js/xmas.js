/* Deepdelve: Christmas (1 December to 10 January). In most runs (85%), at a random moment 3 to 6 minutes in, Frost
   the snowman turns up and offers to take you to Santa. If you go, you fight a giant Santa Claus in a snowy hall. Win,
   and you get full health, a sack of gold, a Legendary boon pick and a Warrior Snowman who fights beside you for the
   rest of the run (it doesn't count as one of your two hirelings, and it rebuilds itself on each new floor). Then the
   sleigh drops you back where you were (flSnap/flApply in batch3.js). Not in daily or weekly runs, Boss Rush, the yard, duels or online.
   While the fight is on, BOSSES[depth-1] is swapped for Santa's entry, so the usual boss intro and bar show him. */
const XMAS_ON=()=>{const d=new Date(),m=d.getMonth();return m===11||(m===0&&d.getDate()<=10)};
let XM=null;
{const _sr=startRun;startRun=function(){const r=_sr.apply(this,arguments);XM={at:Math.round((3+Math.random()*3)*3600),roll:Math.random()<.85,done:false,active:false,snow:false};return r}}
function xmasCan(){return XM&&!XM.done&&XM.roll&&XMAS_ON()&&mode==='play'&&!paused&&pl&&pl.state==='normal'&&RS&&RS.t>=XM.at&&boss&&boss.sleep&&!bi&&!daily
  &&!(typeof training!=='undefined'&&training)&&!(typeof RUSH!=='undefined'&&RUSH)&&!(typeof duelOn==='function'&&duelOn())&&!(typeof NET!=='undefined'&&NET.role)
  &&!(typeof picking!=='undefined'&&picking)&&!(typeof shopOpen!=='undefined'&&shopOpen)&&!achOpen}
/* ---------- Santa ---------- */
const SANTACOL='235,245,255';let SANTA_HP=2,SANTA_DMG=1.3;
{const mv={};for(const m of['slam','cleave','charge','leap','rain','fan','homing','pillars','bounce','nova','summon','sweep'])mv[m]=MV[m](SANTACOL,'glass');
  deepBoss({k:'santa',chase:'charge',name:'SANTA CLAUS',title:'He Knows If You Have Been Bad',col:'255,90,80',w:40,h:76,hp:9000,dmg:50,poise:420,blood:'#ffffff',spd:.9,nr:90,fly:0,gap:34,rise:'rise',third:['Santa is furious','The sleigh bells ring'],
    relic:{n:'Santa\'s Bell',d:'+10% damage.',ic:'heart',c:'#e04040',st:s=>{s.dmg+=.1}},
    page:'The man in red. He keeps a list, and you are on the wrong half of it.',tip:'He throws presents and ice from his sack. Roll the red glows, and hit him while he catches his breath.',
    say:['Santa is getting angry','Ho ho... NO'],near:['slam','cleave','charge','leap'],far:['rain','fan','homing','pillars','bounce'],p2:['nova','summon','sweep'],moves:mv});}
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
    const tx=cEl('div','xmastx');tx.append(cEl('h2','','A visitor from the north'),cEl('p','','Frost the snowman tips his hat. "The big man in red is bored, and he has a sack full of the best loot in the world. Beat him and it is yours, and I will fight beside you. Coming?"'),cEl('p','thint','If you go, the sleigh brings you back right here afterwards. If you fall to Santa, your run ends.'));
  const row=cEl('div','crow2');row.append(cl,go);tx.append(row);box.append(cv2,tx);$('achs').replaceChildren(box);$('achs').hidden=false;go.focus();sfx('bell')}
function xmasClose(){achOpen=false;$('achs').hidden=true}
function xmasGo(){xmasClose();XM.fl=flSnap();sfx('door');mode='trans';fadeTo=1;onFaded=()=>{xmasBuild();mode='play';fadeTo=0;toast('Santa\'s Hall','Walk in when you are ready.')}}
function xmasBuild(){XM.active=true;XM.depth=depth;XM.old=BOSSES[depth-1];BOSSES[depth-1]=SANTADEF;XM.fname=FLOORS[depth-1];FLOORS[depth-1]='Santa\'s Hall';hudKey='';
  const base=ET[XM.old.k]||ET.first;/* not an easy fight (asked for): twice the floor boss's health, a third harder hits, three phases */ET.santa.hp=Math.round(Math.max(3500,base.hp*SANTA_HP));ET.santa.dmg=Math.round(Math.max(26,base.dmg*SANTA_DMG));ET.santa.xp=Math.round((base.xp||150)*1.5);ET.santa.gold=Math.round((base.gold||60)*1.5);
  LW=70;vq=null;bi=null;tl=new Uint8Array(LW*LH);gnd=new Int16Array(LW).fill(-1);ceil=new Int16Array(LW);
  enemies=[];proj=[];coins=[];pickups=[];chests=[];torches=[];plats=[];banners=[];parts=[];texts=[];ghosts=[];boss=null;chunks=new Map();decals=[];door=null;hazards=[];fx2=[];
  try{SEC=[];SHRINES=[]}catch(e){}try{MER=null}catch(e){}try{RACK=null}catch(e){}try{EVS=[]}catch(e){}try{MINI=null}catch(e){}try{DEB=[]}catch(e){}try{crumb=new Map()}catch(e){}
  const set=(x,y,v)=>{if(x>=0&&x<LW&&y>=0&&y<LH)tl[y*LW+x]=v};
  for(let x=0;x<LW;x++){ceil[x]=0;gnd[x]=15;for(let y=15;y<LH;y++)set(x,y,1)}/* open sky: no roof */
  for(let y=0;y<LH;y++){set(0,y,1);set(LW-1,y,1)}
  /* no torches or banners: the hall is lit by the tree and the strings of lights (see xmasDecor) */
  spawn('santa',(LW-14)*TS,15*TS-ET.santa.h);boss=enemies[enemies.length-1];boss.sleep=true;boss.onGround=true;boss.face=-1;
  ARN={gx:3,l:4*TS,r:(LW-1)*TS,fy:15,trig:12*TS,gate:0,candles:[]};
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
function xmasBack(){if(!(XM&&XM.active))return;mode='trans';fadeTo=1;onFaded=()=>{BOSSES[XM.depth-1]=XM.old;FLOORS[XM.depth-1]=XM.fname;XM.active=false;hudKey='';FLNEXT=XM.fl?XM.fl.s:0;try{genLevel();cardOnFloor()}finally{FLNEXT=0}try{flApply(XM.fl)}catch(e){}mode='play';fadeTo=0;toast(FLOORS[depth-1],'The sleigh drops you back where Frost found you.')}}
{const _er=endRun;endRun=function(){const on=XM&&XM.active;if(on){BOSSES[XM.depth-1]=XM.old;XM.active=false}const r=_er.apply(this,arguments);if(on)FLOORS[XM.depth-1]=XM.fname;return r}}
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
/* ---------- the hall, dressed for Christmas: a snowy night outside, a great tree, presents, candy canes and lights ---------- */
const XLC=['#ff4a4a','#ffd84a','#4ad86a','#4ab4ff','#ff8adf'];
let XBG=null;
function xmasBgBuild(){const W=Math.ceil(VW*K),H=Math.ceil(VH*K),mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
  const[sky,s]=mk(W,H);const gr=s.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#070d22');gr.addColorStop(.55,'#162a52');gr.addColorStop(1,'#2a4470');s.fillStyle=gr;s.fillRect(0,0,W,H);
  s.globalCompositeOperation='lighter';const ag=s.createLinearGradient(0,H*.08,0,H*.4);ag.addColorStop(0,'rgba(60,255,160,0)');ag.addColorStop(.5,'rgba(60,255,170,.10)');ag.addColorStop(1,'rgba(60,255,160,0)');
  s.fillStyle=ag;s.beginPath();s.moveTo(0,H*.25);for(let x=0;x<=W;x+=W/12)s.lineTo(x,H*.18+Math.sin(x/W*7)*H*.06);s.lineTo(W,H*.42);s.lineTo(0,H*.42);s.fill();
  s.globalCompositeOperation='source-over';let r=7;const rnd=()=>(r=(r*9301+49297)%233280)/233280;
  for(let i=0;i<140;i++){s.fillStyle=`rgba(255,255,255,${.3+rnd()*.6})`;const z=rnd()*1.6*K/3+.6;s.fillRect(rnd()*W,rnd()*H*.6,z,z)}
  const mx=W*.82,my=H*.18,mr=H*.07;const mg=s.createRadialGradient(mx,my,mr*.6,mx,my,mr*3);mg.addColorStop(0,'rgba(255,250,220,.35)');mg.addColorStop(1,'rgba(255,250,220,0)');s.fillStyle=mg;s.fillRect(mx-mr*3,my-mr*3,mr*6,mr*6);
  s.fillStyle='#f6f2dc';s.beginPath();s.arc(mx,my,mr,0,6.283);s.fill();s.fillStyle='rgba(200,195,170,.5)';s.beginPath();s.arc(mx-mr*.3,my-mr*.2,mr*.18,0,6.283);s.arc(mx+mr*.25,my+mr*.3,mr*.12,0,6.283);s.fill();
  // far snowy hills (repeats)
  const FW=W*2,[far,f]=mk(FW,H);f.fillStyle='#3a5884';f.beginPath();f.moveTo(0,H);for(let x=0;x<=FW;x+=FW/40)f.lineTo(x,H*.55-Math.abs(Math.sin(x/FW*9))*H*.16-Math.sin(x/FW*23)*H*.03);f.lineTo(FW,H);f.fill();
  f.fillStyle='#e8f0fa';f.beginPath();for(let x=0;x<=FW;x+=FW/40){const y=H*.55-Math.abs(Math.sin(x/FW*9))*H*.16-Math.sin(x/FW*23)*H*.03;f.moveTo(x-FW/80,y+H*.02);f.lineTo(x,y);f.lineTo(x+FW/80,y+H*.02)}f.fill();
  // pine trees (repeats)
  const[mid,m]=mk(FW,H);for(let i=0;i<34;i++){const x=(i+rnd()*.6)*FW/34,hh=H*(.18+rnd()*.14),base=H*.78+rnd()*H*.04;xmasPine(m,x,base,hh,rnd()<.35)}
  m.fillStyle='#dfe9f6';m.fillRect(0,H*.8,FW,H*.2);
  XBG={sky,far,mid,W,H,FW}}
function xmasPine(g,x,base,h,lit){const w=h*.42;for(let k=0;k<3;k++){const y0=base-h*(k*.28),hh=h*.46,ww=w*(1-k*.22);g.fillStyle=k%2?'#1c3a34':'#1f4438';g.beginPath();g.moveTo(x-ww,y0);g.lineTo(x,y0-hh);g.lineTo(x+ww,y0);g.fill();
    g.fillStyle='#eef4fb';g.beginPath();g.moveTo(x-ww*.55,y0-hh*.42);g.lineTo(x,y0-hh);g.lineTo(x+ww*.55,y0-hh*.42);g.lineTo(x+ww*.2,y0-hh*.5);g.lineTo(x,y0-hh*.42);g.lineTo(x-ww*.2,y0-hh*.5);g.fill()}
  g.fillStyle='#3a2616';g.fillRect(x-w*.08,base,w*.16,h*.08);
  if(lit)for(let i=0;i<7;i++){g.fillStyle=XLC[i%XLC.length];const t=.25+i*.1;g.beginPath();g.arc(x+(i%2?-1:1)*w*.5*t*1.3,base-h*(.9-t),Math.max(1.2,h*.012),0,6.283);g.fill()}}
{const _db=drawBack;drawBack=function(ox,oy){if(!(XM&&XM.active))return _db.apply(this,arguments);if(!XBG||XBG.W!==Math.ceil(VW*K))xmasBgBuild();X.setTransform(1,0,0,1,0,0);
  X.drawImage(XBG.sky,0,0);const sc=(img,p)=>{const w=XBG.FW;let x=-((ox*p*K)%w+w)%w;for(;x<XBG.W;x+=w)X.drawImage(img,Math.round(x),0)};sc(XBG.far,.12);sc(XBG.mid,.35)}}
/* the ground: snow on top of frozen stone */
{const _pc=paintChunk;paintChunk=function(ci){if(!(XM&&XM.active))return _pc.apply(this,arguments);
  const c=document.createElement('canvas');c.width=CH*TS*K;c.height=LH*TS*K;const g=c.getContext('2d');g.scale(K,K);const x0=ci*CH*TS;g.translate(-x0,0);
  const t0=Math.max(0,ci*CH-1),t1=Math.min(LW-1,ci*CH+CH);
  for(let ty=0;ty<LH;ty++)for(let tx=t0;tx<=t1;tx++){if(tl[ty*LW+tx]!==1)continue;const x=tx*TS,y=ty*TS;const top=!solid(tx,ty-1),bot=!solid(tx,ty+1);
    const wall=tx===0||tx===LW-1,h=((tx*73856093)^(ty*19349663))>>>0;
    if(wall){g.fillStyle=(tx+ty)%2?'#3c4c66':'#43546f';g.fillRect(x,y,TS,TS);g.fillStyle='rgba(0,0,0,.2)';g.fillRect(x,y+TS-1,TS,1)}
    else{/* packed snow, no stone grid: lighter on top, bluer and darker as it goes down */
      const d=Math.min(1,(ty-15)/(LH-15)),r=Math.round(232-d*70),gg=Math.round(240-d*66),bb=Math.round(250-d*42);g.fillStyle='rgb('+r+','+gg+','+bb+')';g.fillRect(x,y,TS,TS);
      if(h%3===0){g.fillStyle='rgba(255,255,255,.35)';g.fillRect(x+(h%7),y+3+(h%5),4+(h%4),1.2)}
      if(h%5===1){g.fillStyle='rgba(120,150,190,.28)';g.fillRect(x+(h%9),y+6+(h%4),3+(h%5),1)}
      if(h%11===2){g.fillStyle='rgba(255,255,255,.6)';g.fillRect(x+(h%12)+1,y+(h%10)+1,1,1)}}
    if(top&&!wall){/* a deep drift on top with a soft blue shadow under its lip and a sparkle */
      g.fillStyle='#fafdff';g.fillRect(x-.5,y-3,TS+1,6.5);g.beginPath();for(let i=0;i<3;i++){g.arc(x+3+i*5,y-3,2.8+((tx*7+i)%3)*.6,Math.PI,0)}g.fill();
      g.fillStyle='#b8cee8';g.fillRect(x,y+3.5,TS,1.6);g.fillStyle='rgba(150,180,220,.35)';g.fillRect(x,y+5,TS,2.4);
      if(h%6===0){g.fillStyle='#ffffff';g.fillRect(x+(h%12)+1,y-2,1.2,1.2)}}
    else if(top){g.fillStyle='#f2f7fc';g.fillRect(x-.5,y-2.5,TS+1,5);g.fillStyle='#c8daf0';g.fillRect(x,y+2,TS,1.2)}
    if(bot&&ty<LH-1){g.fillStyle='#cfe8fa';for(let i=0;i<3;i++){const ix=x+2+i*5+((tx*3+i)%2),il=3+((tx*5+i*3)%5);g.beginPath();g.moveTo(ix,y+TS);g.lineTo(ix+2,y+TS);g.lineTo(ix+1,y+TS+il);g.fill()}}}
  return c}}
/* the tree, presents, candy canes, wreaths and strings of lights (behind everyone) */
{const _da=drawArena;drawArena=function(g,al){if(XM&&XM.active)try{xmasDecor(g,al)}catch(e){}return _da.apply(this,arguments)}}
function xmasDecor(g,al){const fy=15*TS,blink=i=>((tk>>4)+i)%3!==0;
  // strings of lights between candy-cane posts
  const posts=[];for(let x=10;x<LW-3;x+=9)posts.push(x*TS+8);
  for(let i=0;i<posts.length-1;i++){const a=posts[i],b=posts[i+1],y=fy-40;g.strokeStyle='#2a3a2a';g.lineWidth=.6;g.beginPath();g.moveTo(a,y);g.quadraticCurveTo((a+b)/2,y+16,b,y);g.stroke();
    for(let k=1;k<9;k++){const t=k/9,px=a+(b-a)*t,py=y+(1-(2*t-1)**2)*8;const c=XLC[(k+i)%XLC.length];g.fillStyle=blink(k+i)?c:'rgba(60,60,60,.8)';g.beginPath();g.arc(px,py+1.5,1.3,0,6.283);g.fill();
      if(blink(k+i)){g.globalCompositeOperation='lighter';g.fillStyle=c+'55';g.beginPath();g.arc(px,py+1.5,3.5,0,6.283);g.fill();g.globalCompositeOperation='source-over'}}}
  for(const x of posts){for(let y=fy-42;y<fy;y+=3){g.fillStyle=((y/3)|0)%2?'#f4f2ec':'#d82a2a';g.fillRect(x-1.4,y,2.8,3)}g.strokeStyle='#d82a2a';g.lineWidth=2.6;g.beginPath();g.arc(x+3,fy-42,3.5,Math.PI,0);g.stroke();g.strokeStyle='#f4f2ec';g.lineWidth=1;g.beginPath();g.arc(x+3,fy-42,3.5,Math.PI,Math.PI*1.5);g.stroke()}
  // the great tree in the middle of the hall
  const tx=Math.round(LW*.42)*TS,th=150;for(let k=0;k<5;k++){const y0=fy-8-k*26,hh=46,ww=62-k*11;g.fillStyle=k%2?'#1d4a3a':'#21553f';g.beginPath();g.moveTo(tx-ww,y0);g.lineTo(tx,y0-hh);g.lineTo(tx+ww,y0);g.closePath();g.fill();
    g.fillStyle='rgba(240,248,255,.85)';g.beginPath();g.moveTo(tx-ww*.9,y0);g.quadraticCurveTo(tx,y0-6,tx+ww*.9,y0);g.lineTo(tx+ww*.9,y0+1.5);g.quadraticCurveTo(tx,y0-4,tx-ww*.9,y0+1.5);g.fill()}
  g.fillStyle='#4a2e18';g.fillRect(tx-6,fy-10,12,10);
  for(let i=0;i<34;i++){const k=i%5,y0=fy-14-k*26-((i*7)%18),ww=(58-k*11)*(((i*13)%10)/10-.5)*1.6;const c=XLC[i%XLC.length];g.fillStyle=blink(i)?c:c+'88';g.beginPath();g.arc(tx+ww*.9,y0,i%3?1.8:2.6,0,6.283);g.fill();
    if(blink(i)&&i%2){g.globalCompositeOperation='lighter';g.fillStyle=c+'44';g.beginPath();g.arc(tx+ww*.9,y0,5,0,6.283);g.fill();g.globalCompositeOperation='source-over'}}
  const sy=fy-8-5*26-46+4,pul=1+Math.sin(tk*.08)*.12;g.save();g.translate(tx,sy);g.scale(pul,pul);g.fillStyle='#ffd84a';g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?3.4:8;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.fill();
  g.globalCompositeOperation='lighter';g.fillStyle='rgba(255,220,90,.25)';g.beginPath();g.arc(0,0,16,0,6.283);g.fill();g.restore();g.globalCompositeOperation='source-over';
  // presents
  const P=[[-52,14,12,'#d82a2a','#ffd84a'],[-36,10,16,'#2a8ad8','#f4f2ec'],[-20,16,10,'#3ab85a','#d82a2a'],[22,12,14,'#a83ad8','#ffd84a'],[38,18,11,'#ffd84a','#d82a2a'],[56,11,9,'#f4f2ec','#3ab85a'],[-66,9,9,'#3ab85a','#ffd84a']];
  for(const[dx,w,h,c,r]of P){const x=tx+dx-w/2,y=fy-h;g.fillStyle=c;g.fillRect(x,y,w,h);g.fillStyle='rgba(0,0,0,.15)';g.fillRect(x+w*.6,y,w*.4,h);g.fillStyle=r;g.fillRect(x+w/2-1,y,2,h);g.fillRect(x,y+h*.35,w,2);g.beginPath();g.ellipse(x+w/2-2.5,y-1.5,2.6,1.6,-.4,0,6.283);g.ellipse(x+w/2+2.5,y-1.5,2.6,1.6,.4,0,6.283);g.fill()}
  // little snowmen by the door you came in
  for(const sx of[3*TS,LW*TS-4*TS]){g.save();g.translate(sx,fy);drawSnowman(g,.7,false,0);g.restore()}}
{const _h=hud;hud=function(){const r=_h.apply(this,arguments);if(XM&&XM.active){const f=$('floorT');if(f&&f.textContent!=='Santa\'s Hall')f.textContent='Santa\'s Hall'}return r}}
