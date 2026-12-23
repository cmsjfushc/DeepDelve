/* Deepdelve: Engine helpers and input. */
/* =========================== engine =========================== */
const VW=480,VH=270,TS=16,STEP=1000/60,K=(()=>{try{return localStorage.getItem('deepdelve-gfx')==='low'?2:3}catch(e){return 3}})(),LH=22,CH=24;let FINAL=4;
const $=id=>document.getElementById(id);
const cv=$('cv'),X=cv.getContext('2d');cv.width=VW*K;cv.height=VH*K;
const lc=document.createElement('canvas');lc.width=VW;lc.height=VH;const LX=lc.getContext('2d');
const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const rf=(a,b)=>a+Math.random()*(b-a);
const nf=n=>Number(n||0).toLocaleString('en-US');// 12340 -> 12,340, for numbers in menus
const pick=a=>a[Math.floor(Math.random()*a.length)];
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const appr=(v,t,s)=>v<t?Math.min(v+s,t):Math.max(v-s,t);
const lerp=(a,b,t)=>a+(b-a)*t;
const ease=t=>t<.5?2*t*t:1-(-2*t+2)**2/2;
const eOut=t=>1-(1-t)**3;
const ov=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* ---------- heroes: single-player has none in PLAYERS and uses pl alone; co-op and duels list every hero, and pl is the one being simulated or drawn right now ---------- */
let PLAYERS=[];
const mpOn=()=>PLAYERS.length>0;
/* go through shots, clouds and flames with pl as the hero nearest to each, so they chase and hurt whoever is there, not only the host */
function*nearEach(list){const o=pl;try{for(const a of list){pl=PLAYERS.length?nearP(a.x,a.y||0):o;yield a}}finally{pl=o}}
function eachP(fn){if(!PLAYERS.length)return fn(pl);const o=pl;try{for(const p of PLAYERS){if(p.gone)continue;pl=p;fn(p)}}finally{pl=o}}
function anyP(fn){if(!PLAYERS.length)return!!fn(pl);return PLAYERS.some(p=>!p.gone&&fn(p))}
function nearP(x,y){if(!PLAYERS.length)return pl;let b=null,bd=1e9;for(const p of PLAYERS){if(p.gone||p.state==='dead'||p.down)continue;const d=Math.abs(p.x+5-x)+Math.abs(p.y+p.h/2-y)*.6;if(d<bd){bd=d;b=p}}return b||PLAYERS.find(p=>!p.gone)||pl}
const ownSave=()=>pl&&pl.own||save;// whose Forge and camp upgrades count right now: an online guest brings their own (online.js), everyone else uses this computer's save
const heroOf=id=>id!=null&&PLAYERS.find(p=>p.pid===id)||null;// by player number: PLAYERS has gaps when someone left the lobby
const ownerOf=a=>a?heroOf(a.pid):null;
function hr(x,y,s=0){let h=(x*374761393+y*668265263+s*982451653)|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return(h>>>0)/4294967296}

/* ---------- input: held keys + edge-triggered presses (key repeat ignored) ---------- */
let useHint=-99;// the tick a "↓ to use" prompt was last drawn (touch shows a Use button)
const KM={arrowleft:'L',a:'L',arrowright:'R',d:'R',arrowup:'J',' ':'J',z:'J',arrowdown:'D',s:'D',j:'A',x:'A',k:'O',c:'O',shift:'O',l:'O',e:'S',u:'S',q:'F',g:'W',v:'W',t:'T',escape:'P',p:'P',r:'Rs',m:'M',enter:'En','1':'c1','2':'c2','3':'c3'};
const held={},pressed=new Set();
/* other keyboards: Russian, Korean and the like give the letter printed at that spot, and digits work with Shift held or on a French
   keyboard. A French (AZERTY) keyboard also moves with Q and D, and drinks with A */
function layoutKey(e){
  if(/INPUT|TEXTAREA/.test(e.target?.tagName)&&e.target.type!=='range')return;
  const k=(e.key||'').toLowerCase(),c=e.code||'';
  if(e.type==='keydown'&&!e.ctrlKey&&!e.metaKey&&!e.altKey){const p=c+k;if(p==='KeyAq'||p==='KeyQa')setAzerty(true);else if(p==='KeyAa'||p==='KeyQq')setAzerty(false)}
  if(k in KM)return;
  const n=/^Digit[1-9]$/.test(c)?c[5]:/^Key[A-Z]$/.test(c)&&(k==='process'||k.length===1&&k>'\x7f')?c[3].toLowerCase():'';
  if(n)Object.defineProperty(e,'key',{value:n})}
addEventListener('keydown',layoutKey,true);addEventListener('keyup',layoutKey,true);
const press=k=>{if(!held[k])pressed.add(k);held[k]=true};
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const k=KM[e.key.toLowerCase()];if(!k)return;e.preventDefault();if(e.repeat){held[k]=true;return}press(k)});
addEventListener('keyup',e=>{const k=KM[e.key.toLowerCase()];if(k)held[k]=false});
