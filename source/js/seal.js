/* Deepdelve v6.0: no running past everything to the boss (asked for by the owner). The boss gate is down from the start of a
   floor and opens once 60% of that floor's foes are dead, however they die. The count shows in the HUD and on the gate; after
   you have been to the gate, an arrow points to the nearest foe that counts whenever none is on screen.
   Foes that count carry `e.sl`; the rest is plain data on ARN (synced to guests, who only draw it): sT foes at the start,
   sN needed, sL still to go, sB the gate was reached. The gate's own column is never part of a saved floor, and this runs after a
   floor's fingerprint is taken, so runs saved before this version still load. */
const SEALPART=.6;
const sealed=()=>!!(ARN&&ARN.sL>0&&boss&&boss.sleep&&!boss.dead);
/* a foe that got to the far side of the shut gate (a banshee steps through walls) or out of the world no longer counts */
function sealCount(){for(const e of enemies)if(e.sl&&(e.x>ARN.gx*TS+8||e.x+e.w<0||e.y>LH*TS))e.sl=0;
  return Math.max(0,ARN.sN-(ARN.sT-enemies.filter(e=>e.sl&&!e.dead).length))}
function sealFloor(){
  if(!ARN||!boss||!boss.sleep||ARN.trig>=1e8||typeof training!=='undefined'&&training||typeof RUSH!=='undefined'&&RUSH||typeof duelOn==='function'&&duelOn())return;
  const L=enemies.filter(e=>e!==boss&&!ET[e.k].isBoss&&!e.mini&&!e.sleep&&!e.dead&&e.x+e.w<ARN.gx*TS);if(L.length<2)return;
  for(const e of L)e.sl=1;ARN.sT=L.length;ARN.sN=ARN.sL=Math.ceil(L.length*SEALPART);ARN.gate=1;ARN.opening=0;
  for(let y=3;y<ARN.fy;y++)tl[y*LW+ARN.gx]=4}
function sealOpen(){ARN.sL=0;ARN.opening=1;for(let y=3;y<ARN.fy;y++)tl[y*LW+ARN.gx]=0;sfx('gate');
  const t='The boss gate is open',s='Go on when you are ready';typeof isHost==='function'&&isHost()?toastAll(t,s):toast(t,s)}
document.addEventListener('DOMContentLoaded',()=>{const _gl=genLevel;genLevel=function(){const r=_gl.apply(this,arguments);sealFloor();return r}});
{const _si=startIntro;startIntro=function(){if(ARN){ARN.sL=0;ARN.opening=0}return _si.apply(this,arguments)}}
{const _t=tick;tick=function(){const r=_t.apply(this,arguments);
  if(mode==='play'&&!paused&&sealed()&&!(typeof isClient==='function'&&isClient())){
    ARN.sL=sealCount();if(!ARN.sL)sealOpen();
    else if(!ARN.sB)eachP(p=>{if(!ARN.sB&&p.x>ARN.gx*TS-40){ARN.sB=1;const t='The boss gate is sealed',s=`Defeat ${ARN.sL} more ${ARN.sL===1?'foe':'foes'} to open it`;typeof isHost==='function'&&isHost()?toastAll(t,s):toast(t,s)}})}
  sealHud();return r}}
/* ---------- what you see ---------- */
let sealTxt=null;
function sealHud(){const on=sealed()&&mode==='play',t=on?`Boss gate: ${ARN.sL} more ${ARN.sL===1?'foe':'foes'}`:'';if(t===sealTxt)return;sealTxt=t;
  let el=$('sealT');if(!el){el=cEl('span','');el.id='sealT';$('floorT').after(el)}el.textContent=t;el.hidden=!on}
if(typeof clientTick==='function'){const _c=clientTick;clientTick=function(){const r=_c.apply(this,arguments);sealHud();return r}}
function drawSeal(g){if(!sealed()||mode!=='play'||!pl)return;const gx=ARN.gx*TS+8,fy=ARN.fy*TS;
  if(gx>cam.x-60&&gx<cam.x+VW+60){const p=.55+.25*Math.sin(tk*.06),y=fy-46;g.save();
    const gl=g.createRadialGradient(gx,y,1,gx,y,26);gl.addColorStop(0,`rgba(230,170,80,${.5*p})`);gl.addColorStop(1,'rgba(230,170,80,0)');g.fillStyle=gl;g.fillRect(gx-26,y-26,52,52);
    g.fillStyle='#2a2018';g.strokeStyle='#c9a24a';g.lineWidth=1;g.beginPath();g.arc(gx,y,9,0,6.283);g.fill();g.stroke();
    g.fillStyle='#f4dca0';g.textAlign='center';g.textBaseline='middle';g.font='600 9px Rubik,sans-serif';g.fillText(ARN.sL,gx,y+.6);g.restore()}
  if(!ARN.sB||pl.state==='dead')return;let b=null,bd=1e9;
  for(const e of enemies){if(!e.sl||e.dead)continue;const x=e.x+e.w/2,y=e.y+e.h/2;if(x>cam.x&&x<cam.x+VW&&y>cam.y&&y<cam.y+VH)return;const d=Math.hypot(x-pl.x,y-pl.y);if(d<bd){bd=d;b=[x,y]}}
  if(!b)return;const cx=pl.x+pl.w/2,cy=pl.y+pl.h/2,a=Math.atan2(b[1]-cy,b[0]-cx),r=30+Math.sin(tk*.12)*2;
  g.save();g.translate(cx+Math.cos(a)*r,cy+Math.sin(a)*r);g.rotate(a);g.fillStyle='#f0c060';g.strokeStyle='#14100a';g.lineWidth=1.2;
  g.beginPath();g.moveTo(6,0);g.lineTo(-4,-4.5);g.lineTo(-1.5,0);g.lineTo(-4,4.5);g.closePath();g.stroke();g.fill();g.restore()}
{const _f=drawFxq;drawFxq=function(g){const r=_f.apply(this,arguments);drawSeal(g);return r}}
{const s=document.createElement('style');s.textContent='#sealT{color:var(--acc);white-space:nowrap}#sealT[hidden]{display:none}';document.head.append(s)}
