/* Deepdelve: sound pass two. Separate volumes for boss voices (SET.voice) and for pickups and menus (SET.ui),
   on top of Sound effects. New sounds: a heartbeat when low on health (SET.heart), a bell when a boss falls,
   a horn for the weekly challenge, a chime for a mastery rank and a soft click on menu buttons. */
const UISND=new Set(['coin','pickup','level','ready','chest','menu','rankup']);
for(const k of Object.keys(SFX)){if(!UISND.has(k))continue;const f=SFX[k];SFX[k]=function(){const s=SV;SV*=(SET.ui??100)/100;try{return f.apply(this,arguments)}finally{SV=s}}}
Object.assign(SFX,{
 heart(){tn('sine',62,48,.12,.5);tn('sine',58,44,.14,.38,.2)},
 toll(){tn('sine',196,194,2.4,.32);tn('sine',392,388,1.8,.12);tn('triangle',294,291,2.2,.08,.02);nz(.5,'lowpass',600,120,1,.18)},
 horn(){tn('sawtooth',147,147,.55,.07);tn('sawtooth',220,220,.7,.06,.32);tn('sine',110,110,1.1,.12)},
 rankup(){[523,659,784,1047].forEach((f,i)=>tn('triangle',f,f,.5,.09,i*.11));tn('sine',1568,1568,.8,.04,.44)},
 menu(){tn('triangle',880,860,.05,.05)}});
for(const k of['rankup','menu']){const f=SFX[k];SFX[k]=function(){const s=SV;SV*=(SET.ui??100)/100;try{return f.apply(this,arguments)}finally{SV=s}}}
/* boss voices follow their own slider */
{const _bs=bossSay;bossSay=function(){const s=typeof SV!=='undefined'?SV:1;SV=(SET.voice??100)/100;try{return _bs.apply(this,arguments)}finally{SV=s}}}
function voiceTest(){if(typeof AC==='undefined'||!AC)return;const s=SV;SV=(SET.voice??100)/100;try{for(let i=0;i<4;i++)tn('square',120*(1+((i*7)%5)*.08),108,.07,.018,i*.075)}catch(e){}SV=s}
/* heartbeat when low */
{const _t=tick;tick=function(){const r=_t.apply(this,arguments);try{if(SET.heart!==false&&pl&&mode==='play'&&!paused&&pl.state!=='dead'&&pl.hp>0&&pl.hp<pl.max*.25){
  const every=pl.hp<pl.max*.12?52:72;if(tk%every===0)sfx('heart')}}catch(e){}return r}}
/* a bell when a boss falls */
{const _k=killEnemy;killEnemy=function(e){const was=e&&e.dead,r=_k.apply(this,arguments);try{if(e&&!was&&e.dead&&ET[e.k]&&ET[e.k].isBoss&&!training)sfx('toll')}catch(err){}return r}}
/* a soft click on menu buttons */
document.addEventListener('click',ev=>{const b=ev.target&&ev.target.closest&&ev.target.closest('button');if(b&&!b.disabled&&(mode!=='play'||paused))sfx('menu')},true);
/* each boss roars in its own voice when it changes phase */
{const _ue=updEnemy;updEnemy=function(e){const was=e&&e.ph2;_ue(e);try{if(e===boss&&!was&&e.ph2&&typeof AC!=='undefined'&&AC&&!muted){const P=typeof PERS!=='undefined'&&PERS[e.k],v=P?P.v:120,s=SV;SV=(SET.voice??100)/100;
  tn('sawtooth',v*.5,v*.32,1.1,.16);tn('square',v*.75,v*.45,.9,.05,.05);nz(.9,'bandpass',v*3,v*1.2,1.4,.25);SV=s}}catch(err){}}}

/* Hitting a crowd played dozens of sounds in one frame (each is several audio nodes) and slowed weak machines.
   Cap the sounds per instant: at most 9 in any 60 ms, and 2 of the same kind. */
{const _sfx=sfx,per={};let win=0,cnt=0;
 sfx=function(n,x){const t=performance.now();if(t-win>60){win=t;cnt=0;for(const k in per)per[k]=0}
  if(++cnt>9)return;if((per[n]=(per[n]||0)+1)>2)return;return _sfx(n,x)}}
