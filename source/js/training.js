/* Deepdelve: the training yard at camp. A straw dummy that can't die, and a sparring dummy that swings
   with a white (parryable) wind-up and slams with a red (unparryable) one. Nothing here earns gold, XP or
   achievements, and you can't die. A sign lists your hero's moves. Pause to leave. */
let training=false;
ET.dummy={w:12,h:26,hp:99999,dmg:0,range:0,gold:0,xp:0,blood:'#8a6a3a'};
ET.spar={w:12,h:26,hp:99999,dmg:8,range:400,gold:0,xp:0,blood:'#8a6a3a'};
FEEL.poise.dummy=40;FEEL.poise.spar=40;MAT.dummy=MAT.spar='flesh';
TELE.spar={wind:'w',slamW:'r'};REDATK.spar=['slam'];
ONKILL.dummy=ONKILL.spar=e=>{e.hp=e.max;num(e.x+e.w/2,e.y-14,'Again!','#e6d6b4',.9);return false};
AI.dummy=e=>{e.vx*=.8;e.face=Math.sign(pl.x+5-(e.x+e.w/2))||e.face;if(e.hbT&&tk-e.hbT>150)e.hp=e.max};
AI.spar=(e,dx,dy,adx)=>{
  if(e.hbT&&tk-e.hbT>150)e.hp=e.max;const W=FEEL.windMin+14;
  if(e.st==='walk'){e.face=Math.sign(dx)||e.face;if(adx>30)walk(e,e.face,.6);else e.vx=appr(e.vx,0,.2);
    if(e.cd<=0&&adx<46){e.n=(e.n||0)+1;e.st=e.n%3===0?'slamW':'wind';e.t=0;e.vx=0}}
  else if(e.st==='wind'){e.vx=appr(e.vx,0,.3);if(e.t>=W){e.st='swing';e.t=0;e.hit=false;sfx('swing',e.x)}}
  else if(e.st==='swing'){strike(e,front(e,30,20,4),e.dmg);if(e.t>=12){e.st='rest';e.t=0}}
  else if(e.st==='slamW'){e.vx=appr(e.vx,0,.3);if(e.t>=W+10){e.st='slam';e.t=0;e.hit=false;sfx('smash',e.x);doShake(4);burst(e.x+e.w/2+e.face*22,e.y+e.h,'#6b6478',12,{sp:2,up:1,life:20})}}
  else if(e.st==='slam'){strike(e,front(e,36,26,0),Math.round(e.dmg*1.5));if(e.t>=12){e.st='rest';e.t=0}}
  else{e.vx=appr(e.vx,0,.2);if(e.t>=50){e.st='walk';e.t=0;e.cd=40}}};
function drawDummy(g,e,al){const sw=e.k==='spar',st=e.st,t=e.t+al,wob=e.flash>0?Math.sin(tk*1.4)*.18:0;
  g.save();g.scale(e.face,1);
  g.fillStyle='#3a2a1a';g.fillRect(-1.2,-26,2.4,26);g.fillRect(-6,-1.6,12,1.6);
  g.rotate(wob);
  g.fillStyle='#8a7444';g.beginPath();g.ellipse(0,-13,5.5,8,0,0,6.283);g.fill();g.strokeStyle='#5a4a2a';g.lineWidth=.6;for(let i=-2;i<=2;i++){g.beginPath();g.moveTo(i*2,-20);g.lineTo(i*2.2,-6);g.stroke()}
  g.fillStyle='#4a3a2a';g.fillRect(-5.5,-14,11,1.4);
  g.fillStyle='#a08a5a';g.beginPath();g.arc(0,-23.5,3.8,0,6.283);g.fill();g.strokeStyle='#6a5a3a';g.beginPath();g.moveTo(-2,-24.5);g.lineTo(-.6,-23.5);g.moveTo(.8,-24.5);g.lineTo(2.2,-23.5);g.stroke();
  g.fillStyle='#7a6a4a';g.fillRect(-6.5,-17,13,1.6);
  if(sw){let a=-.3;if(st==='wind')a=-.3-1.6*clamp(t/30,0,1);else if(st==='swing')a=lerp(-1.9,1.4,clamp(t/5,0,1));else if(st==='slamW')a=-.3-2.6*clamp(t/40,0,1);else if(st==='slam')a=lerp(-2.9,1.6,clamp(t/4,0,1));
    g.save();g.translate(5,-16);g.rotate(a);g.fillStyle='#5a4028';g.fillRect(0,-1,3,2);g.fillStyle='#9a8a6a';g.fillRect(3,-.9,13,1.8);g.restore()}
  g.restore()}
DRAW.dummy=drawDummy;DRAW.spar=drawDummy;
const MOVES={
 knight:['Tap attack: 3-hit combo, the last hit is a finisher','Hold attack: overhead cleave (breaks poise)','{B}: parry a white-glow blow just before it lands','Red glow: can\'t be parried, roll instead','{S}: Whirlwind'],
 ranger:['Tap attack: quick arrow','Hold attack: full draw, pierces everything, poisons more','Attack a foe right in front of you: backstep kick','{S}: Volley'],
 pyro:['Tap attack: firebolt (burns)','Hold attack: flamethrower','Attack a foe right in front of you: fire burst','{S}: Flame Nova'],
 cave:['Tap attack: club, club, overhead smash','Hold attack: throw a boulder that bursts','Every hit you give or take builds Rage: more damage','A perfect dodge makes you angry too','{S}: Primal Roar (scatters and stuns foes)'],
 rogue:['Tap attack: fast dagger combo (bleeds)','Hold attack: lunge','Hit a foe from behind: backstab, much more damage','{S}: Smoke Bomb (foes lose you while the ring lasts, bosses don\'t)','Your first hit out of hiding is always critical']};
function signText(cls){const all=onTouch()?[...MOVES[cls],'{P}: leave the yard']:[...MOVES[cls],'{D} + attack in the air: down-strike, bounce off foes','{O} in the air: air dodge','Roll just as a blow lands: perfect dodge',(onPad()||onTouch()?'{P}':'Esc')+': leave the yard'];
  return all.map(s=>s.replace(/\{(\w)\}/g,(_,k)=>kp(k)))}
function showSign(on){let el=$('tsign');if(!on){if(el)el.remove();return}if(!el){el=document.createElement('div');el.id='tsign';$('frame').append(el)}
  const h=document.createElement('b');h.textContent='Training yard, '+CLS[pl.cls].name+(onTouch()?' (nothing here can kill you)':'');el.replaceChildren(h,...signText(pl.cls).map(s=>{const d=document.createElement('span');d.textContent=s;return d}))}
function genTraining(){
  LW=60;vq=null;bi=null;seedL=4242;tl=new Uint8Array(LW*LH);gnd=new Int16Array(LW).fill(-1);ceil=new Int16Array(LW);
  enemies=[];proj=[];coins=[];pickups=[];chests=[];torches=[];plats=[];banners=[];parts=[];texts=[];ghosts=[];boss=null;chunks=new Map();decals=[];door=null;hazards=[];fx2=[];
  const set=(x,y,v)=>{if(x>=0&&x<LW&&y>=0&&y<LH)tl[y*LW+x]=v};
  for(let x=0;x<LW;x++){ceil[x]=2;for(let y=0;y<=2;y++)set(x,y,1);gnd[x]=15;for(let y=15;y<LH;y++)set(x,y,1)}
  for(let y=0;y<LH;y++){set(0,y,1);set(LW-1,y,1)}
  for(let i=0;i<4;i++)set(28+i,11,2);plats.push({x:28,y:11,w:4});
  for(let x=4;x<LW-2;x+=8)torches.push({x:x*TS+8,y:12*TS,ph:Math.random()*9});
  for(let x=10;x<LW-4;x+=14)banners.push({x:x*TS+1,y:3*TS,len:40});
  spawn('dummy',18*TS,15*TS-26);spawn('spar',44*TS,15*TS-26);enemies[1].aggro=true;enemies[1].cd=60;
  ARN={gx:LW+9,l:0,r:LW*TS,fy:15,trig:1e9,gate:0,candles:[]};
  pl.x=8*TS;pl.y=15*TS-pl.h;pl.vx=pl.vy=0;pl.safe={x:pl.x,y:pl.y};pl.state='normal';pl.inv=20;
  pl.cape=mkChain(7,pl.x,pl.y+6,3.1);pl.plume=mkChain(4,pl.x,pl.y-2,2.3);
  cam.x=cam.px=clamp(pl.x-VW/2,0,LW*TS-VW);cam.y=cam.py=clamp(pl.y-VH*.55,0,LH*TS-VH);$('bossbar').hidden=true}
let trainGo=false;
function startTraining(cls){training=true;trainGo=true;startRun(cls,1);trainGo=false;genTraining();pl.pot=pl.potMax;if(!onTouch())toast('Training yard','Nothing here can kill you. Pause to leave.');showSign(true)}
function leaveTraining(){training=false;showSign(false);setPaused(false);mode='dead';$('hud').hidden=true;$('bossbar').hidden=true;
  $('ovt').textContent='Camp';$('ovt').style.color='#c9a24a';$('ovp').textContent='Back from the training yard. Arm yourself and descend.';$('runstats').hidden=true;buildHub();$('ov').hidden=false}
/* no rewards, no deaths, no achievements in the yard */
{const _g=gainXp;gainXp=function(n){if(!training)_g(n)}}
{const _d=dropCoins;dropCoins=function(...a){if(!training)_d(...a)}}
{const _gr=grant;grant=function(id){if(!training)_gr(id)}}
{const _hp=hurtPlayer;hurtPlayer=function(d,x,trap){if(!training)return _hp(d,x,trap);const p=pl,m=p.max;p.max=p.hp=99999;const r=_hp(d,x,trap);const lost=99999-p.hp;p.max=m;p.hp=m;if(lost>0)num(p.x+5,p.y-12,'−'+lost+' (practice)','#c9a4a0',.7);return r}}
{const _sr=startRun;startRun=function(...a){if(!trainGo){training=false;showSign(false)}return _sr(...a)}}
{const _bp=buildPause;buildPause=function(){_bp();if(!training)return;const b=$('pause').querySelector('.danger');if(b){b.textContent='Leave the training yard';b.onclick=leaveTraining}}}
{const _bh=buildHub;buildHub=function(){_bh();if(typeof choosing!=='undefined'&&choosing)return;const row=$('hub').querySelector('.hbtns');if(!row||row.querySelector('.trainb'))return;
  const b=mkBtn('Training yard','go alt trainb',()=>startTraining(selCls));b.title='Practise your moves on dummies. No risk, no rewards.';row.append(b)}}
if($('hub')&&$('hub').childElementCount)buildHub();
