/* Deepdelve: Sound effects and generated music. */
/* ---------- sound: everything is synthesised with Web Audio, no files ---------- */
let SFXG=null,AC=null,MG=null,NB=null,SV=1,muted=false,lastCoin=0;
try{muted=localStorage.getItem('deepdelve-mute')==='1'}catch(e){}
function audioInit(){
  if(AC){if(AC.state==='suspended')AC.resume();return}
  try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
  MG=AC.createGain();MG.gain.value=muted?0:.55;MG.connect(AC.destination);SFXG=AC.createGain();SFXG.connect(MG);
  // short stone-hall echo
  const dl=AC.createDelay(),fb=AC.createGain(),lp=AC.createBiquadFilter(),wet=AC.createGain();
  dl.delayTime.value=.11;fb.gain.value=.3;lp.type='lowpass';lp.frequency.value=1600;wet.gain.value=.35;
  MG.connect(dl);dl.connect(lp);lp.connect(fb);fb.connect(dl);lp.connect(wet);wet.connect(AC.destination);
  NB=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  MUS=AC.createGain();MUS.gain.value=.7;MUS.connect(MG);applyAudio();
  musT=AC.currentTime+.3;musStep=0;setInterval(musSched,90);
}
/* ---------- music: a slow, dark lute-and-strings piece in D minor, generated live ---------- */
let MUS=null,musT=0,musStep=0,mel=62;
const BEAT=60/74,mf=m=>440*2**((m-69)/12);
const PROG=[[50,53,57],[50,53,57],[46,50,53],[48,52,55],[50,53,57],[53,57,60],[43,46,50],[45,49,52]];
const SCALE=[57,60,62,64,65,67,69,70,72,74,76];
function musSched(){
  if(!AC||AC.state!=='running')return;
  if(musT<AC.currentTime-.05)musT=AC.currentTime+.05;// tab was asleep: skip ahead, don't burst
  while(musT<AC.currentTime+.4){musPlay(musStep,musT);musT+=BEAT/2;musStep++}
}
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
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&AC&&AC.state!=='running')AC.resume().catch(()=>{})})}
function nz(d,ty,f0,f1,q,v,dl=0){const t=AC.currentTime+dl,s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NB;f.type=ty;f.Q.value=q;
  f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,v*SV),t+Math.min(.012,d*.25));g.gain.exponentialRampToValueAtTime(.0001,t+d);
  s.connect(f);f.connect(g);g.connect(SFXG);s.start(t,Math.random()*1.5);s.stop(t+d+.03)}
function tn(ty,f0,f1,d,v,dl=0){const t=AC.currentTime+dl,o=AC.createOscillator(),g=AC.createGain();o.type=ty;
  o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,v*SV),t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(g);g.connect(SFXG);o.start(t);o.stop(t+d+.03)}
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
 swoop(){nz(.35,'bandpass',1800,500,2.5,.22);tn('sine',600,250,.3,.05)}
};
function sfx(n,x){if(!AC||muted||AC.state!=='running')return;SV=1;if(x!=null&&pl){SV=clamp(1-Math.abs(x-pl.x)/320,0,1);if(SV<=.02)return}try{SFX[n]()}catch(e){}}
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
