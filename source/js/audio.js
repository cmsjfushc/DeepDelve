/* Deepdelve: Sound effects and generated music. */
/* ---------- sound: everything is synthesised with Web Audio, no files ---------- */
let SFXG=null,AC=null,MG=null,NB=null,SV=1,muted=false,lastCoin=0;
try{muted=localStorage.getItem('deepdelve-mute')==='1'}catch(e){}
function audioInit(){
  if(AC){if(AC.state!=='running')AC.resume().catch(()=>{});return}
  try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
  audioGraph();applyAudio();musT=AC.currentTime+.3;musStep=0;setInterval(musSched,90);
}
/* sounds and music > MG (master volume, mute) > a short stone-hall echo > a limiter, so twenty blows at once never crackle */
function audioGraph(){
  MG=AC.createGain();MG.gain.value=muted?0:.55;SFXG=AC.createGain();SFXG.connect(MG);
  const lim=AC.createDynamicsCompressor();lim.threshold.value=-9;lim.knee.value=6;lim.ratio.value=14;lim.attack.value=.002;lim.release.value=.14;
  const out=AC.createGain();out.gain.value=.62;/* takes back the volume a compressor adds by itself */MG.connect(lim);lim.connect(out);out.connect(AC.destination);
  const dl=AC.createDelay(),fb=AC.createGain(),lp=AC.createBiquadFilter(),wet=AC.createGain();
  dl.delayTime.value=.11;fb.gain.value=.3;lp.type='lowpass';lp.frequency.value=1600;wet.gain.value=.35;
  MG.connect(dl);dl.connect(lp);lp.connect(fb);fb.connect(dl);lp.connect(wet);wet.connect(lim);
  NB=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  MUSD=AC.createGain();MUSD.connect(MG);musBus();
}
/* ---------- music: a slow, dark lute-and-strings piece in D minor, generated live ---------- */
let MUS=null,MUSD=null,musAt=0,musTr=0,musT=0,musStep=0,mel=62;
const BEAT=60/74,mf=m=>440*2**((m+musTr-69)/12);
const PROG=[[50,53,57],[50,53,57],[46,50,53],[48,52,55],[50,53,57],[53,57,60],[43,46,50],[45,49,52]];
const SCALE=[57,60,62,64,65,67,69,70,72,74,76];
/* Every piece plays the same way round, but in one of four chord paths, so a floor takes minutes to repeat instead of 26 seconds.
   PROG is the path being played. The deep floors (17 on) borrow the piece of an older floor in their own key, speed and order. */
const PATHS=[PROG.map(c=>[...c]),
 [[43,46,50],[43,46,50],[50,53,57],[50,53,57],[46,50,53],[53,57,60],[45,49,52],[45,49,52]],
 [[50,53,57],[48,52,55],[46,50,53],[45,49,52],[50,53,57],[48,52,55],[43,46,50],[45,49,52]],
 [[46,50,53],[53,57,60],[48,52,55],[50,53,57],[43,46,50],[50,53,57],[45,49,52],[50,53,57]]];
const FORM=[0,0,1,2,0,3],BASSL=['x..x..x.','x.xx.xx.','xx.xx.x.','x.x.xxx.','xxxx.x.x'];
const musFight=()=>mode==='play'&&boss&&boss.aggro&&!boss.dead&&!(pl&&pl.state==='dead');
/* which piece should be heard: a change fades the old one out and starts the new one from its first bar */
let musKey='',musDuckT=0;
function musScene(){
  if(titleOn||introOn)return'title';if(mode!=='play'&&mode!=='trans')return'camp';
  if(pl&&pl.state==='dead'&&!(typeof online==='function'&&online()))return'dead';
  return(training?'train':'f'+depth)+(musFight()?boss.k:typeof bmKey==='function'&&bmKey()||'')}
function musBus(){MUS=AC.createGain();MUS.gain.value=.7*(typeof SET!=='undefined'?SET.music:100)/100;MUS.connect(MUSD)}
function musChange(k){const was=musKey,now=AC.currentTime,o=MUS;musKey=k;if(!was)return;
  o.gain.setTargetAtTime(0,now,k==='dead'?.5:.25);setTimeout(()=>{try{o.disconnect()}catch(e){}},4000);
  musBus();musStep=0;const beaten=was[0]==='f'&&was.startsWith(k)&&k[0]==='f';musT=now+(beaten?4:.45)}/* the bell rings alone when a boss falls */
/* brings the pieces to one loudness: the quietest was 9 dB under the loudest. By the floor a piece was written for */
const PIECE={3:1.5,5:1.25,6:1.7,7:1.6,8:1.6,10:1.35,11:1.5,14:1.9,15:.85,16:1.6};
let musLvl=0;
/* the music steps back while the game is paused and while a boss speaks */
function musDuck(sec){if(AC)musDuckT=AC.currentTime+sec}
function musSched(){
  if(!AC||AC.state!=='running'||typeof titleOn==='undefined'||typeof training==='undefined')return;/* still loading */
  const now=AC.currentTime,k=musScene();if(k!==musKey)musChange(k);
  const own=typeof bmKey==='function'&&bmKey(),T=own&&bmTheme(own),src=k[0]!=='f'||T?0:depth>16&&typeof ABYF==='function'&&ABYF(depth)?.src||depth,lvl=(PIECE[src]||1)*(paused?.45:now<musDuckT?.5:1);
  if(lvl!==musLvl){MUSD.gain.setTargetAtTime(lvl,now,lvl<musLvl?.08:.35);musLvl=lvl}
  if(musT<now-.05)musT=now+.05;// tab was asleep: skip ahead, don't burst
  if(T){/* a boss with a piece of its own (bossmusic.js) */const e=own==='hunger'?HOL.e:boss&&boss.aggro&&!boss.dead?boss:MINI.e,two=!!e.ph2,sp=30/(T.bpm*(two?1.06:1));
    while(musT<now+(document.hidden?1.4:.4)){musAt=musT;try{bmPlay(T,musStep,musT,two)}finally{musAt=0;musT+=sp;musStep++}}return}
  const fl=k[0]==='f',d=fl?depth:0,deep=d>16?d-16:0,ft=fl&&musFight(),id=ft?[...boss.k].reduce((a,c)=>a*31+c.charCodeAt(0)>>>0,7):0;
  const beat=BEAT/((deep?[1,.9,1.08,.95,1.13][deep*3%5]:1)*(ft?1.12+(id%4)*.04+(boss.ph2?.08:0):1));
  while(musT<now+(document.hidden?1.4:.4)){/* a hidden page's timers run once a second */
    if(musStep%64===0){const P=PATHS[FORM[((musStep>>6)+(d||0)*5)%6]];for(let i=0;i<8;i++)PROG[i]=P[i]}
    musTr=deep?[0,2,-3,4,-1,1,-4,3][deep*5%8]:0;musAt=musT;
    try{if(k!=='dead')musPlay(musStep,musT);if(ft)musBoss(musStep,musT,id)}finally{musAt=0;musTr=0;musT+=beat/2;musStep++}}/* a note that fails never holds the music up */
}
/* a boss adds its own driving bass line and calls over the floor's piece, chosen by its name; the second phase adds more */
function musBoss(step,t,id){const s=step%8,c=PROG[(step>>3)%8],L=BASSL[id%5],oct=(id>>>3)%2?12:0;
  if(L[s]==='x')bass(c[0]-12+oct+(s===6?[7,1,12,10][(id>>>4)%4]:0),t,.3,.075);
  if(s===[2,4,6][(id>>>6)%3])drum(t,.13);
  if((step>>3)%2===0&&(s===0||s===3||s===4))pluck(c[[0,2,1,2][((id>>>8)+s)%4]]+24,t,.03,.7);
  if(boss.ph2&&s%2===1)pluck(c[(s>>1)%3]+12,t,.026,.35)}
function vEnv(g,t,v,a,d){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+d)}
function pad(ns,t,d){for(const m of ns)for(const dt of[-6,6]){const o=AC.createOscillator(),f=AC.createBiquadFilter(),g=AC.createGain();o.type='sawtooth';o.frequency.value=mf(m+12);o.detune.value=dt;
  f.type='lowpass';f.frequency.value=650;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.011,t+1.3);g.gain.setValueAtTime(.011,t+d);g.gain.linearRampToValueAtTime(0,t+d+1.6);
  o.connect(f);f.connect(g);g.connect(MUS);o.start(t);o.stop(t+d+1.7)}}
function pluck(m,t,v,len=1.8){const o=AC.createOscillator(),o2=AC.createOscillator(),g2=AC.createGain(),f=AC.createBiquadFilter(),g=AC.createGain();
  o.type='triangle';o2.type='sine';o.frequency.value=mf(m);o2.frequency.value=mf(m)*2.002;g2.gain.value=.35;
  f.type='lowpass';f.frequency.setValueAtTime(3400,t);f.frequency.exponentialRampToValueAtTime(500,t+.7);vEnv(g,t,v,.006,len);
  o.connect(f);o2.connect(g2);g2.connect(f);f.connect(g);g.connect(MUS);o.start(t);o2.start(t);o.stop(t+len+.05);o2.stop(t+len+.05)}
function bass(m,t,d,v=.07){const o=AC.createOscillator(),f=AC.createBiquadFilter(),g=AC.createGain();o.type='triangle';o.frequency.value=mf(m);f.type='lowpass';f.frequency.value=320;vEnv(g,t,v,.02,d);o.connect(f);f.connect(g);g.connect(MUS);o.start(t);o.stop(t+d+.05)}
function drum(t,v){const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.setValueAtTime(95,t);o.frequency.exponentialRampToValueAtTime(42,t+.3);vEnv(g,t,v,.004,.35);o.connect(g);g.connect(MUS);o.start(t);o.stop(t+.4);
  const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g2=AC.createGain();s.buffer=NB;f.type='bandpass';f.frequency.value=900;f.Q.value=.8;vEnv(g2,t,v*.25,.002,.08);s.connect(f);f.connect(g2);g2.connect(MUS);s.start(t,Math.random());s.stop(t+.1)}
function musPlay(step,t){
  const bar=Math.floor(step/8)%8,cyc=Math.floor(step/64),s8=step%8,ch=PROG[bar];
  const fight=mode==='play'&&boss&&boss.aggro&&!boss.dead,calm=mode!=='play';
  if(s8===0){pad(ch,t,BEAT*4);bass(ch[0]-12,t,BEAT*3)}
  if(s8===4&&!calm)bass(ch[2]-12,t,BEAT*1.8,.05);
  if(s8===0||(fight&&s8===4)||(fight&&s8%2===0&&Math.random()<.4))drum(t,fight?.22:.12);
  // lute: broken chord, thinner at camp
  const arp=[0,2,1,2,0,2,1,2],n=ch[arp[s8]]+(s8%4===2?12:0)+12;
  if(Math.random()<(calm?.55:.8))pluck(n,t,.032);
  // melody on alternating cycles: a slow random walk through the scale, landing on chord tones
  if(cyc%2===1&&s8%2===0&&Math.random()<.7){
    let i=SCALE.indexOf(mel);if(i<0)i=4;i=clamp(i+pick([-2,-1,-1,1,1,2]),0,SCALE.length-1);mel=SCALE[i];
    if(s8===0){const ct=ch.map(c=>c+12).concat(ch.map(c=>c+24));mel=ct.reduce((a,b)=>Math.abs(b-mel)<Math.abs(a-mel)?b:a)}
    pluck(mel,t,.05,2.4);
  }
}
addEventListener('keydown',audioInit);addEventListener('pointerdown',audioInit);
/* iPhone and iPad: Safari only lets sound start from a touchend or click, not a pointerdown, and it can pause the
   sound when the app goes to the background or a call comes in. Also ask for "playback" audio, so the ring/silent
   switch doesn't mute the game (like a video app). A one-sample silent sound in the tap unlocks older iPhones. */
try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
{const wake=()=>{audioInit();if(!AC)return;if(AC.state!=='running')AC.resume().catch(()=>{});
  if(!wake.done){try{const s=AC.createBufferSource();s.buffer=AC.createBuffer(1,1,22050);s.connect(AC.destination);s.start(0);wake.done=1}catch(e){}}};
  for(const t of['touchend','click','touchstart'])addEventListener(t,wake,{capture:true,passive:true});
  document.addEventListener('visibilitychange',()=>{if(!AC)return;if(!document.hidden){if(AC.state!=='running')AC.resume().catch(()=>{})}
    else if(!(typeof online==='function'&&online()))AC.suspend().catch(()=>{})})/* another tab or app: quiet until you are back (not in an online game, which goes on) */}
/* while a piece is being written (musAt), these go into the music at the note's own time, under the Music slider */
let SOUT=null,PV=1;
const sOut=()=>musAt?MUS:SOUT||SFXG;
function nz(d,ty,f0,f1,q,v,dl=0){const t=(musAt||AC.currentTime)+dl,s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain(),pv=musAt?1:PV;s.buffer=NB;f.type=ty;f.Q.value=q;
  f.frequency.setValueAtTime(f0*pv,t);f.frequency.exponentialRampToValueAtTime(Math.max(20,f1*pv),t+d);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,v*(musAt?1:SV)),t+Math.min(.012,d*.25));g.gain.exponentialRampToValueAtTime(.0001,t+d);
  s.connect(f);f.connect(g);g.connect(sOut());s.start(t,Math.random()*1.5);s.stop(t+d+.03)}
function tn(ty,f0,f1,d,v,dl=0){const t=(musAt||AC.currentTime)+dl,o=AC.createOscillator(),g=AC.createGain(),pv=musAt?1:PV;o.type=ty;
  o.frequency.setValueAtTime(f0*pv,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1*pv),t+d);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,v*(musAt?1:SV)),t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(g);g.connect(sOut());o.start(t);o.stop(t+d+.03)}
const vr=()=>rf(.9,1.1);
const SFX={
 step(){nz(.07,'lowpass',700*vr(),180,1,.3);tn('sine',110*vr(),60,.05,.12)},
 swing(){nz(.16,'bandpass',500*vr(),2600,1.4,.32)},
 swingBig(){nz(.26,'bandpass',300*vr(),1500,1.1,.45);tn('sine',120,60,.2,.12)},
 hit(){nz(.13,'lowpass',1600*vr(),180,1,.55);tn('triangle',170*vr(),55,.11,.35)},
 bone(){nz(.1,'bandpass',2200*vr(),900,3,.45);tn('square',420*vr(),180,.05,.06);nz(.06,'highpass',3000,2000,1,.15,.04)},
 crit(){SFX.hit();tn('triangle',1400,1100,.22,.09);tn('triangle',2100,1700,.18,.05)},
 kill(){nz(.3,'lowpass',900,90,1,.4);tn('sawtooth',160*vr(),45,.28,.08)},
 parry(){tn('triangle',1500,1300,.5,.2);tn('triangle',2300,2150,.45,.12);tn('square',420,90,.25,.14);nz(.12,'bandpass',2600,900,4,.3)},
 clang(){tn('triangle',1800,1650,.35,.16);tn('triangle',2650,2500,.3,.09);nz(.05,'highpass',4000,3000,1,.25)},
 draw(){nz(.3,'bandpass',260,620,5,.1)},
 ready(){tn('triangle',1500,1500,.12,.05);tn('triangle',2250,2250,.2,.035,.05)},
 bowBig(){SFX.bow();tn('sine',200,80,.25,.2);nz(.3,'bandpass',900,3600,2,.18,.02)},
 bow(){tn('triangle',240*vr(),150,.14,.22);nz(.05,'highpass',3500,2500,1,.18);nz(.18,'bandpass',1800,3000,2,.08,.03)},
 thunk(){nz(.06,'lowpass',900,300,1,.25);tn('sine',200,90,.05,.1)},
 cast(){nz(.32,'bandpass',300,1400,1.2,.3);tn('sawtooth',90,55,.25,.05)},
 boom(){nz(.45,'lowpass',1400,70,.8,.55);tn('sine',90,32,.4,.45)},
 boomBig(){nz(.8,'lowpass',1800,50,.7,.75);tn('sine',70,25,.7,.65);nz(.5,'bandpass',600,200,1,.2,.08)},
 jump(){nz(.09,'bandpass',700,1500,1.5,.14)},
 jump2(){nz(.14,'bandpass',900,2400,2,.16);tn('sine',300,600,.12,.04)},
 land(){nz(.12,'lowpass',600,90,1,.4);tn('sine',90,45,.1,.2)},
 roll(){nz(.28,'bandpass',350,900,1.2,.2);nz(.06,'lowpass',500,150,1,.2,.2)},
 blink(){tn('sine',300,1400,.18,.1);nz(.2,'highpass',2000,6000,1,.12)},
 hurt(){tn('sawtooth',210,85,.22,.14);nz(.18,'lowpass',1300,200,1,.45)},
 impale(){nz(.35,'lowpass',2400,120,1,.7);tn('sawtooth',180,40,.5,.2);tn('triangle',900,700,.15,.08)},
 fall(){tn('sine',260,40,1.1,.12);nz(1,'bandpass',800,120,1,.25)},
 drink(){for(let i=0;i<3;i++)tn('sine',300+i*60,500+i*80,.07,.08,i*.09)},
 coin(){tn('square',1250,1250,.05,.035);tn('square',1880,1880,.12,.035,.05)},
 chest(){nz(.3,'lowpass',2400,250,1,.55);tn('triangle',150,70,.2,.2);nz(.08,'bandpass',3000,1200,3,.15,.06)},
 pickup(){tn('triangle',520,520,.1,.1);tn('triangle',780,780,.16,.1,.08)},
 level(){[440,554,659,880].forEach((f,i)=>tn('triangle',f,f,.35,.1,i*.09))},
 door(){nz(.9,'lowpass',500,80,1,.3);tn('sine',70,50,.8,.15)},
 smash(){nz(.4,'lowpass',1100,60,.8,.6);tn('sine',80,30,.35,.5)},
 roar(){tn('sawtooth',110,70,.6,.12);nz(.6,'bandpass',500,250,1,.25)},
 swoop(){nz(.35,'bandpass',1800,500,2.5,.22);tn('sine',600,250,.3,.05)},
 pick(){tn('triangle',620,600,.06,.16);nz(.03,'bandpass',2400,1800,2,.1)},
 ui(){tn('triangle',560,540,.09,.07);tn('triangle',420,410,.14,.07,.08)},
 move(){tn('triangle',700,690,.04,.08)},
 lock(){tn('triangle',880,880,.06,.1);tn('triangle',1320,1320,.12,.1,.07);nz(.05,'bandpass',3000,2000,3,.1)},
 wind(){nz(1.1,'bandpass',260,1100,1.6,.7);nz(.9,'bandpass',500,240,1.4,.6,.5)},
 fire(){nz(.4,'lowpass',900,2400,.8,.35);nz(.5,'bandpass',700,200,1,.3,.12);tn('sine',120,50,.3,.25)},
 fireW(){nz(.7,'bandpass',240,1300,1.2,.35);for(let i=0;i<4;i++)nz(.03,'highpass',2600,2200,1,.12,.1+i*.13)},
 vanq(){[294,440,587].forEach((f,i)=>tn('sawtooth',f,f,.5,.05,i*.07));tn('sine',147,147,.9,.22,.14);nz(.3,'lowpass',900,100,1,.35)}
};
/* How loud each sound is next to the rest, measured with tools like a loudness meter: danger warnings, your own blows and being hurt
   carry over the noise, and icy or steamy hisses no longer cut through everything. 1 when not listed. */
const MIX={shatter:.38,steam:.35,ice:.55,zap:.63,sting:.67,smokeB:.6,hiss:.68,clang:.78,xshot:.78,
 hurt:1.85,telW:1.9,telR:2.2,tick:3,rattle:4,creak:4,inhale:3.4,xload:2.5,bladeSw:1.9,rumble:2,bonefire:2.5,hex:1.9,gurgle:2.2,screechS:2,rise:1.8,cackle:2.6,fireball:2,collapse:1.9,roar:1.7,growl:1.4,kill:1.9,
 swing:2,stab:2.4,dstab:2.2,lunge:1.7,cast:2.1,flameOn:2,flameTick:2.7,throw:2,bowFull:1.7,draw:6,whiff:1.8,chargeUp:1.5,thunk:1.8,stsOn:2,
 jump:2.8,jump2:1.3,roll:2.5,noRoll:1.8,ready:1.7,swap:1.8,drink:1.8,coin:1.35,menu:1.8,boon:1.8,deny:1.6,mumble:2.2};
/* sounds that are little tunes stay in tune; every other one is a touch higher or lower each time */
const TUNED=new Set(['level','pickup','coin','legend','ach','relic','rankup','boon','bell','toll','horn','ready','menu','move','pick','ui','vanq','vanquish','mpjoin','mpleave','mpround','mprevive']);
/* these follow the "Pickups and menus" slider */
const UISND=new Set(['coin','pickup','level','ready','chest','menu','move','pick','ui','deny','swap','rankup','ach','relic','legend','boon']);
const SFAR=320;/* a sound this many steps away is out of hearing */
function sfx(n,x){if(!AC||muted||AC.state!=='running')return;SV=1;let pan=0;if(x!=null&&pl){SV=clamp(1-Math.abs(x-pl.x)/SFAR,0,1);if(SV<=.02)return;pan=clamp((x-pl.x)/300,-.6,.6)}
  SV*=(MIX[n]||1)*(UISND.has(n)?(SET.ui??100)/100:1);if(!SV)return;PV=TUNED.has(n)?1:rf(.96,1.04);
  if(Math.abs(pan)>.08&&AC.createStereoPanner){SOUT=AC.createStereoPanner();SOUT.pan.value=pan;SOUT.connect(SFXG)}/* from the left or the right */
  try{SFX[n]()}catch(e){}SOUT=null;PV=1}
function toggleMute(){muted=!muted;try{localStorage.setItem('deepdelve-mute',muted?'1':'0')}catch(e){}applyAudio();toast(muted?'Sound off':'Sound on',onPad()||onTouch()?'':'Press '+kp('M')+' to toggle')}
addEventListener('blur',()=>{for(const k in held)held[k]=false;if(mode==='play'&&!paused)setPaused(true)});
cv.addEventListener('contextmenu',e=>e.preventDefault());
// cursor position in screen units (0..VW, 0..VH); used to aim ranged shots
const mouse={sx:0,sy:0,on:false,last:-1e9};
cv.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=cv.getBoundingClientRect();mouse.sx=(e.clientX-r.left)/r.width*VW;mouse.sy=(e.clientY-r.top)/r.height*VH;mouse.on=true;mouse.last=performance.now()});
cv.addEventListener('pointerleave',()=>{mouse.on=false});
const mouseAiming=()=>mouse.on&&performance.now()-mouse.last<5000;
// aim at the cursor if the mouse is in use (and face it), else auto-aim at the nearest foe ahead
function aimFor(p,range){if(padAim){if(Math.abs(padAim.x)>.15)p.face=padAim.x>0?1:-1;return clamp(Math.atan2(padAim.y,Math.abs(padAim.x)||.01),-1.45,1.45)}if(!mouseAiming())return null;const dx=mouse.sx+cam.x-(p.x+5),dy=mouse.sy+cam.y-(p.y+9);if(SET.attackDir!=='mouse'&&Math.abs(dx)>2&&Math.sign(dx)!==p.face)return null;/* attacks go where you face: the mouse never turns you around */if(Math.abs(dx)>14)p.face=dx>0?1:-1;/* a cursor right on top of you no longer flips you or swings the aim wildly */return clamp(Math.atan2(dy,Math.max(Math.abs(dy)>40?1:14,dx*p.face)),-1.45,1.45)}
cv.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;if(e.button===0)press('A');if(e.button===2)press('S')});
addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')return;if(e.button===0)held.A=false;if(e.button===2)held.S=false});
/* a button let go outside the game (itch.io's frame, another window) never sends pointerup: the charge stuck on. Check the real buttons. */
addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;if(!(e.buttons&1)&&mouse.downA){mouse.downA=false;held.A=false}if(!(e.buttons&2)&&mouse.downS){mouse.downS=false;held.S=false}},{passive:true});
document.addEventListener('mouseleave',()=>{if(mouse.downA)held.A=false;if(mouse.downS)held.S=false});
addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'){mouse.downA=e.button===0||mouse.downA;mouse.downS=e.button===2||mouse.downS}},true);
addEventListener('pointerup',e=>{if(e.pointerType==='mouse'){if(e.button===0)mouse.downA=false;if(e.button===2)mouse.downS=false}},true);
for(const b of document.querySelectorAll('#touch button')){
  const k=b.dataset.k,up=()=>{held[k]=false;b.style.filter=''};
  b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture?.(e.pointerId);press(k);b.style.filter='brightness(1.6)'});
  b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('lostpointercapture',up);
}
