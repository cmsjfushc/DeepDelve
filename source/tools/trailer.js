/* Deepdelve trailer director. Not part of the game. Load it in a test tab, then call TRAILER.run().
   Steps the game frame by frame (smooth even if the window is hidden), composites each frame with title
   cards and a boss bar, and posts the frames to the local save helper (tools/save-server.js).
   Every sound the game triggers is logged with its frame, then rendered offline with the game's own synth
   code (music included) to a WAV. ffmpeg joins the two afterwards. */
(()=>{
const W=1440,H=810,C=document.createElement('canvas');C.width=W;C.height=H;const G=C.getContext('2d');
const TITLE='"Pirata One", Georgia, serif',BODY='Rubik, sans-serif',F=(s,f)=>`${s}px ${f}`;
let cap=null,card=null,DRV=null,vf=0,drvF=0,events=[],fightAt=[],status='idle';
/* ---------- scene helpers ---------- */
function gear(cls){pl.wep=CLS[cls].weps.length-1;pl.bArmor=6;pl.bHp=45;pl.cards=[];restat();pl.hp=pl.max;pl.pot=pl.potMax}
function scene(cls,fl,drv){save.lock=null;daily=false;startRun(cls,fl);gear(cls);enemies=enemies.filter(e=>e===boss);hazards=hazards.filter(h=>h.x>pl.x+600);DRV=drv||null;drvF=0}
function put(k,dx){const tx=clamp(Math.floor((pl.x+dx)/TS),1,LW-2),g=gnd[tx];if(g<0)return null;spawn(k,tx*TS,ET[k].fly?(g-5)*TS:g*TS-ET[k].h);const e=enemies[enemies.length-1];e.aggro=true;e.cd=ri(20,50);return e}
/* a player that fights well on camera */
function drive(){
  if(!DRV||mode!=='play'||!pl||bi||pl.state==='cine'||pl.state==='dead')return;drvF++;
  for(const k of['L','R','A','D'])held[k]=false;
  if(DRV.custom){DRV.custom(drvF);return}
  const px=pl.x+5,list=enemies.filter(e=>!e.dead&&!e.hide&&!e.sleep&&Math.abs(e.x-pl.x)<260);
  if(DRV.refill&&list.length<2&&drvF%40===0)put(pick(DRV.refill),ri(150,210));
  if(!list.length){if(DRV.walk){held.R=true;if(pl.onGround&&Math.abs(pl.vx)<.2&&drvF>10)pressed.add('J')}return}
  let t=list[0];for(const e of list)if(Math.abs(e.x+e.w/2-px)<Math.abs(t.x+t.w/2-px))t=e;
  const ranged=pl.cls==='ranger'||pl.cls==='pyro',want=ranged?(DRV.close?26:90):14,dx=t.x+t.w/2-px,adx=Math.abs(dx),dir=Math.sign(dx)||1,B=ET[t.k].isBoss;
  const tel=teleOf(t),atk=!['walk','rest','phase','intro','appear','blinkW','roar','rear'].includes(t.st)&&!tel;
  let threat=null;for(const a of proj)if(!a.own&&!a.dead&&Math.abs(a.x-px)<46&&Math.abs(a.y-(pl.y+13))<30)threat=a;
  if((threat||(B&&atk&&adx<56))&&pl.rcd<=0&&pl.state!=='roll'){pl.face=dir;pressed.add('O');return}
  if(B&&tel&&adx<120){held[dir>0?'L':'R']=true;return}
  if(adx>want+6)held[dir>0?'R':'L']=true;else if(ranged&&adx<want-24)held[dir>0?'L':'R']=true;
  if((held.R||held.L)&&pl.onGround&&Math.abs(pl.vx)<.2&&drvF>10&&drvF%12===0)pressed.add('J');
  pl.face=dir;
  if(adx<want+40){if(DRV.heavy&&drvF%DRV.heavy<44)held.A=true;else if(drvF%7===0)pressed.add('A')}
  if(DRV.special&&pl.scd<=0&&adx<90&&drvF%45===0)pressed.add('S');
}
/* ---------- compositing ---------- */
function bossBar(){if(!boss||boss.dead||!boss.aggro||bi||boss.sleep)return;const def=BOSSES[depth-1],w=680,x=(W-w)/2,y=72,q=Math.max(0,boss.hp/boss.max);
  G.fillStyle='rgba(5,4,7,.85)';G.fillRect(x-5,y-5,w+10,26);G.fillStyle='#2a0e12';G.fillRect(x,y,w,16);G.fillStyle=`rgb(${def.col})`;G.fillRect(x,y,w*q,16);
  G.strokeStyle='#8a7444';G.lineWidth=2;G.strokeRect(x-5,y-5,w+10,26);G.font=F(32,TITLE);G.textAlign='center';G.fillStyle='#e6d6b4';G.shadowColor='#000';G.shadowBlur=6;G.fillText(def.name+(boss.ph2?' · enraged':''),W/2,y-14);G.shadowBlur=0}
function drawCap(){if(!cap)return;const t=(vf-cap.f0)/60,a=Math.min(1,t*3,(cap.d-t)*3);if(a<=0)return;const sl=(1-Math.min(1,t*2.5))*30;
  G.save();G.globalAlpha=a;const gr=G.createLinearGradient(0,H-240,0,H);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.7)');G.fillStyle=gr;G.fillRect(0,H-240,W,240);
  G.textAlign='left';G.shadowColor='#000';G.shadowBlur=12;G.font=F(66,TITLE);G.fillStyle='#e8c870';G.fillText(cap.t,84+sl,H-112);
  if(cap.s){G.font=F(28,BODY);G.fillStyle='#e6dccb';G.fillText(cap.s,88+sl,H-68)}G.restore()}
function drawCardO(){if(!card)return;const t=(vf-card.f0)/60,a=Math.min(1,t*1.6,(card.d-t)*1.6);if(a<=0)return;
  G.save();G.globalAlpha=a*card.dark;G.fillStyle='#050407';G.fillRect(0,0,W,H);G.globalAlpha=a;G.textAlign='center';G.shadowColor='#000';G.shadowBlur=20;
  const s=1+Math.max(0,.12-t*.08);G.translate(W/2,H/2-30);G.scale(s,s);G.font=F(160,TITLE);G.fillStyle='#c9a24a';G.fillText(card.t,0,0);
  if(card.s){G.font=F(36,BODY);G.fillStyle='#e6dccb';G.fillText(card.s,0,70)}if(card.s2){G.font=F(28,BODY);G.fillStyle='#c9a24a';G.fillText(card.s2,0,124)}G.restore()}
const say=(t,s,d=4.2)=>{cap={t,s,d,f0:vf}};
const show=(t,s,d,dark=.55,s2)=>{card={t,s,s2,d,dark,f0:vf}};
const sec=s=>Math.round(s*60);
/* ---------- the reel: yield a frame count, or a function that returns true when it's time to go on ---------- */
function* reel(){
  scene('knight',1,{walk:1});show('DEEPDELVE','A dark medieval roguelite',4.4,.5);yield sec(4.6);
  scene('knight',1,{heavy:150,special:1,refill:['goblin','rat','skeleton','hound']});for(const[k,d]of[['goblin',110],['goblin',150],['skeleton',200],['rat',130]])put(k,d);
  say('Carve through a ruined keep','Fast, weighty, unforgiving combat');yield sec(6.5);
  scene('ranger',2,{heavy:90,refill:['goblin','hound','bat','bloat']});for(const[k,d]of[['goblin',150],['hound',190],['bat',170],['shield',230]])put(k,d);
  say('Four heroes','Knight · Ranger · Pyromancer · Rogue');yield sec(5.5);
  scene('pyro',2,{heavy:120,close:1,special:1,refill:['goblin','rat','hound','bloat']});for(const[k,d]of[['goblin',60],['rat',80],['bloat',100],['goblin',120],['hound',140]])put(k,d);
  say('Burn. Bleed. Freeze. Poison.','Statuses that combo into something worse');yield sec(5.5);
  scene('rogue',3,{heavy:130,refill:['goblin','revenant','ogre']});for(const[k,d]of[['ogre',90],['goblin',130],['revenant',170]])put(k,d);
  say('Break their guard','Stagger the brutes, then strike from behind');yield sec(5.5);
  scene('knight',2,{custom:f=>{const ph=f%46;held.R=true;if(ph===1)pressed.add('J');if(ph>14&&ph<40){held.D=true;if(ph===16)pressed.add('A')}}});
  for(let i=0;i<5;i++)put(i%2?'rat':'hound',70+i*38);say('Bounce. Dodge. Parry.','Pogo off foes, roll through blows, turn steel aside');yield sec(5);
  scene('knight',4,{heavy:140});pl.x=ARN.l+10;pl.px=pl.x;pl.y=ARN.fy*TS-pl.h;pl.py=pl.y;cam.x=cam.px=clamp(pl.x-VW/2,0,LW*TS-VW);DRV={custom:f=>{held.R=true;if(pl.onGround&&Math.abs(pl.vx)<.2&&f%12===0)pressed.add('J')}};
  say('Four brutal bosses','Each with its own entrance',4);yield ()=>!!bi;DRV={heavy:140};yield ()=>!bi;yield sec(5);
  if(boss&&!boss.dead)boss.hp=Math.round(boss.max*.505);say('…that fight back harder','A second phase at half health',4.5);yield sec(6.5);
  if(boss&&!boss.dead){boss.hp=Math.min(boss.hp,30)}yield ()=>!boss||boss.dead;yield sec(5);
  show('DEEPDELVE','Play free on itch.io',6,.7,'Four heroes · Four bosses · A new keep every run');DRV={walk:1};yield sec(6.2);
}
/* ---------- capture ---------- */
const post=(name,body)=>fetch('http://127.0.0.1:5174/save?name='+name,{method:'POST',body}).then(r=>{if(!r.ok)throw new Error('save failed '+name)});
async function run(){
  status='capturing';vf=0;events=[];fightAt=[];
  const T=tick,R=render;tick=()=>{};render=()=>{};// stop the page's own loop from stepping the game too
  const osfx=sfx;sfx=function(n,x){let v=1;if(x!=null&&pl){v=clamp(1-Math.abs(x-pl.x)/320,0,1);if(v<=.02)return}events.push({f:vf,n,v})};
  const oh=hurtPlayer;hurtPlayer=function(d,x,t){const r=oh(d,x,t);if(pl.hp<pl.max*.45||pl.state==='dead'){pl.hp=pl.max;if(pl.state==='dead')pl.state='normal'}return r};
  let acc=0,it=reel(),w=0,pend=[];
  try{
    while(true){
      if(typeof w==='function'?w():w<=0){const r=it.next();if(r.done)break;w=r.value}
      if(typeof w==='number')w--;
      drive();acc+=STEP*(slowT>0&&fxOn.slow()?.38:1);while(acc>=STEP){T();acc-=STEP}
      R(Math.min(1,acc/STEP));fightAt.push(mode==='play'&&boss&&boss.aggro&&!boss.dead?1:0);
      G.fillStyle='#000';G.fillRect(0,0,W,H);G.drawImage(cv,0,0,W,H);bossBar();drawCap();drawCardO();
      const b=await new Promise(r=>C.toBlob(r,'image/jpeg',.93));pend.push(post('f_'+String(vf).padStart(5,'0')+'.jpg',b));
      if(pend.length>12)await pend.shift();vf++;status='frame '+vf;
      if(vf>60*90)break;
    }
    await Promise.all(pend);
    status='rendering audio';const wav=await renderAudio(vf);await post('audio.wav',wav);
    status='done '+vf+' frames, '+events.length+' sounds';
  }catch(e){status='error '+e.message;console.error(e)}
  finally{tick=T;render=R;sfx=osfx;hurtPlayer=oh;DRV=null;cap=card=null}
  return status;
}
/* ---------- offline audio: replay the logged sounds and the music through the game's own synth ---------- */
async function renderAudio(n){
  const sr=48000,dur=n/60+1.5,O=new OfflineAudioContext(2,Math.ceil(sr*dur),sr);let now=0;
  const P=new Proxy(O,{get(t,p){if(p==='currentTime')return now;if(p==='state')return'running';const v=t[p];return typeof v==='function'?v.bind(t):v}});
  const keep={AC,MG,SFXG,MUS,NB,mode,boss,SV};
  AC=P;MG=O.createGain();MG.gain.value=.55*SET.master/100;MG.connect(O.destination);SFXG=O.createGain();SFXG.gain.value=SET.sfx/100;SFXG.connect(MG);
  const dl=O.createDelay(),fb=O.createGain(),lp=O.createBiquadFilter(),wet=O.createGain();dl.delayTime.value=.11;fb.gain.value=.3;lp.type='lowpass';lp.frequency.value=1600;wet.gain.value=.35;
  MG.connect(dl);dl.connect(lp);lp.connect(fb);fb.connect(dl);lp.connect(wet);wet.connect(O.destination);
  NB=O.createBuffer(1,sr*2,sr);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  MUS=O.createGain();MUS.gain.value=.7*SET.music/100;MUS.connect(MG);
  MG.gain.setValueAtTime(MG.gain.value,dur-2.6);MG.gain.linearRampToValueAtTime(0,dur-.6);
  try{
    for(const e of events){now=e.f/60;SV=e.v;try{SFX[e.n]&&SFX[e.n]()}catch(x){}}
    mode='play';let step=0;for(let t=.1;t<dur-1;t+=BEAT/2,step++){now=t;boss=fightAt[Math.min(fightAt.length-1,Math.floor(t*60))]?{aggro:true,dead:false}:null;musPlay(step,t)}
  }finally{Object.assign(window,{});AC=keep.AC;MG=keep.MG;SFXG=keep.SFXG;MUS=keep.MUS;NB=keep.NB;mode=keep.mode;boss=keep.boss;SV=keep.SV}
  const buf=await O.startRendering();return wavOf(buf);
}
function wavOf(b){const ch=b.numberOfChannels,len=b.length,sr=b.sampleRate,data=new DataView(new ArrayBuffer(44+len*ch*2));
  const s=(o,t)=>{for(let i=0;i<t.length;i++)data.setUint8(o+i,t.charCodeAt(i))};
  s(0,'RIFF');data.setUint32(4,36+len*ch*2,true);s(8,'WAVE');s(12,'fmt ');data.setUint32(16,16,true);data.setUint16(20,1,true);data.setUint16(22,ch,true);
  data.setUint32(24,sr,true);data.setUint32(28,sr*ch*2,true);data.setUint16(32,ch*2,true);data.setUint16(34,16,true);s(36,'data');data.setUint32(40,len*ch*2,true);
  const cs=[...Array(ch)].map((_,i)=>b.getChannelData(i));let o=44;for(let i=0;i<len;i++)for(let c=0;c<ch;c++){const v=Math.max(-1,Math.min(1,cs[c][i]));data.setInt16(o,v<0?v*32768:v*32767,true);o+=2}
  return new Blob([data],{type:'audio/wav'})}
window.TRAILER={run,get status(){return status},get frames(){return vf}};
})();
