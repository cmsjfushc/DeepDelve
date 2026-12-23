/* Deepdelve: elite foes. Deeper floors promote some foes to elites: a glowing outline, a name, 1–2 modifiers,
   more health and poise, and better loot (gold, often a relic). Their attacks still flash the usual warnings. */
const ELMOD={
 vicious:{n:'Vicious',c:'#e0503a',d:'hits 40% harder'},
 armored:{n:'Armoured',c:'#a8b4c4',d:'takes 35% less damage'},
 volatile:{n:'Volatile',c:'#ff9a2a',d:'explodes when it dies'},
 swift:{n:'Swift',c:'#7ae0c8',d:'moves and attacks faster'},
 vampiric:{n:'Vampiric',c:'#c03a6a',d:'heals when it hurts you'},
 splitting:{n:'Splitting',c:'#9ad04a',d:'splits in two when it dies'}};
const ELK=Object.keys(ELMOD);
function makeElite(e,mods){
  e.el=mods;e.max=e.hp=Math.round(e.max*1.8);initPoise(e);e.pmax=Math.round(e.pmax*1.7);e.poise=e.pmax;
  if(mods.includes('vicious'))e.dmg=Math.round(e.dmg*1.4);
  e.elC=ELMOD[mods[0]].c;e.elN=mods.map(m=>ELMOD[m].n).join(' ')}
function rollElites(){
  if(typeof training!=='undefined'&&training)return;
  const rooms=(typeof RM_MARK!=='undefined'&&RM_MARK)?RM_MARK.rooms.length:8,per=[0,.2,.45,.7,.9,1][Math.min(depth,5)]*(1+.06*deepN())*(typeof heatElite==='function'?heatElite():1);
  let n=Math.round(rooms*per);const L=enemies.filter(e=>!ET[e.k].isBoss&&!e.mini&&e.k!=='bat'&&!e.el&&!e.sleep&&e.x>30*TS);
  while(n-->0&&L.length){const e=L.splice(ri(0,L.length-1),1)[0];const m=[pick(ELK)];if(depth>=3&&Math.random()<.35){let b=pick(ELK);if(b!==m[0])m.push(b)}
    if(m.includes('splitting')&&ET[e.k].h>40)m[m.indexOf('splitting')]='armored';makeElite(e,[...new Set(m)])}}
{const _gl=genLevel;genLevel=function(){const r=_gl.apply(this,arguments);seeded('elites'+depth,rollElites);return r}}
const isEl=(e,m)=>e&&e.el&&e.el.includes(m);
/* armored */
{const _de=damageEnemy;damageEnemy=function(e,d,dir,kb,o={}){if(isEl(e,'armored')&&!o.dot)d=Math.max(1,Math.round(d*.65));return _de(e,d,dir,kb,o)}}
/* vampiric: the nearest vampiric elite drinks what you lose */
{const _h=hurtPlayer;hurtPlayer=function(d,fromX,trap){const h0=pl.hp,r=_h(d,fromX,trap),lost=h0-pl.hp;
  if(lost>0&&!trap){const v=enemies.find(e=>!e.dead&&isEl(e,'vampiric')&&Math.abs(e.x+e.w/2-(fromX??pl.x))<40);
    if(v){const hl=Math.round(lost*1.5);v.hp=Math.min(v.max,v.hp+hl);num(v.x+v.w/2,v.y-10,'+'+hl,'#e05a8a',.9);burst(v.x+v.w/2,v.y+v.h/2,'#c03a6a',10,{sp:1.4,glow:1,g:-.04,life:22})}}
  return r}}
/* deaths: loot, splitting and volatile */
let booms=[];
{const _k=killEnemy;killEnemy=function(e){const was=e.dead;_k(e);if(was||!e.dead||!e.el)return;
  const cx=e.x+e.w/2,cy=e.y+e.h/2;dropCoins(cx,cy,ri(10,18));
  if(Math.random()<.25)pickups.push({x:cx-5,y:cy-10,w:10,h:10,vy:-3.4,k:'relic',t:0});else if(Math.random()<.2)pickups.push({x:cx-5,y:cy-10,w:10,h:10,vy:-3.4,k:'flask',t:0});
  if(RS)RS.elites=(RS.elites||0)+1;if(save){save.eliteKills=(save.eliteKills||0)+1}
  if(isEl(e,'splitting'))for(const s of[-1,1]){spawn(e.k,e.x+s*6,e.y);const q=enemies.at(-1);q.max=q.hp=Math.max(4,Math.round(e.max/1.8*.4));q.y=e.y+e.h-q.h;q.vx=s*2;q.aggro=true;q.small=1;burst(q.x+q.w/2,q.y+q.h/2,'#9ad04a',10,{sp:2,glow:1,life:18})}
  if(isEl(e,'volatile'))booms.push({x:cx,y:cy,t:0,d:Math.round(e.dmg*1.3)})}}
function updBooms(){for(const b of booms){b.t++;if(b.t%8===0)sfx('tick',b.x);
  if(b.t===40){b.dead=1;sfx('boom',b.x);doShake(5);burst(b.x,b.y,'#ff9a2a',30,{sp:3,glow:1,life:26});burst(b.x,b.y,'#3a3036',12,{sp:1.4,life:40,g:-.04});rings.push({x:b.x,y:b.y,r:36,t:0,c:'255,150,60'});
    eachP(()=>{if(Math.hypot(pl.x+5-b.x,pl.y+pl.h/2-b.y)<40)hurtPlayer(b.d,b.x)});for(const e of enemies)if(!e.dead&&Math.hypot(e.x+e.w/2-b.x,e.y+e.h/2-b.y)<36)damageEnemy(e,b.d,Math.sign(e.x-b.x)||1,2,{dot:1})}}
  booms=booms.filter(b=>!b.dead)}
/* swift: shorter cooldowns and a quicker step */
function updSwift(){for(const e of enemies){if(e.cd&&(e.cd<0||e.cd%1))e.cd=Math.max(0,Math.round(e.cd));if(e.dead||!isEl(e,'swift')||e.stun>0||e.stag>0)continue;/* whole steps only (many foes wait for cd===0): an extra tick off the cooldown every other tick, so 1.5 times as fast */if(e.cd>0&&tk%2===0)e.cd--;if(!(e.cd>=0))e.cd=0;
  if(!ET[e.k].fly&&Math.abs(e.vx)>.2){const nx=e.x+e.vx*.35,tx=Math.floor((nx+(e.vx>0?e.w:0))/TS),ty=Math.floor((e.y+e.h-2)/TS);if(!solid(tx,ty)&&standable(tx,Math.floor((e.y+e.h+2)/TS)))e.x=nx}
  if(tk%3===0)parts.push({x:e.x+e.w/2-e.vx*2,y:e.y+rf(2,e.h-2),vx:0,vy:0,g:0,life:10,max:10,c:'#7ae0c8',s:.7,glow:1,fric:1})}}
{const _t=tick;tick=function(){const r=_t();if(pl&&mode==='play'&&!paused&&!titleOn&&stop<=0){updBooms();updSwift()}return r}}
/* look: a coloured outline, a soft aura and a name plate */
/* names of elites side by side stack instead of overlapping: how far up this one's name goes */
function elLift(e){const P=[];for(const o of enemies){if(!o.el||o.dead||o.hide||Math.abs(o.x-e.x)>160)continue;const x=o.x+o.w/2;let y=o.y,q,n=0;
  while(n++<8&&(q=P.find(p=>Math.abs(p.y-y)<7&&Math.abs(p.x-x)<(p.c+o.elN.length)*1.8)))y=q.y-7;if(o===e)return o.y-y;P.push({x,y,c:o.elN.length})}return 0}
{const _de=drawEnemy;drawEnemy=function(g,e,al){
  if(e.el&&(e.x+e.w<cam.x-90||e.x>cam.x+VW+90))return;/* late floors hold 100 of them: no auras or names for the ones out of sight */
  if(e.el&&!e.dead&&!e.hide){const x=lerp(e.px,e.x,al)+e.w/2,y=lerp(e.py,e.y,al)+e.h;
    g.save();g.globalCompositeOperation='lighter';const r=Math.max(e.w,e.h)*.9,gr=g.createRadialGradient(x,y-e.h/2,0,x,y-e.h/2,r);const c=hexRgb(e.elC);gr.addColorStop(0,`rgba(${c},${.22+Math.sin(tk*.12)*.06})`);gr.addColorStop(1,`rgba(${c},0)`);g.fillStyle=gr;g.fillRect(x-r,y-e.h/2-r,r*2,r*2);g.restore();
    e._tint=e.elC;const sx=e.px,sy=e.py,ex=e.x,ey=e.y;g.globalAlpha=.9;
    for(const[dx,dy]of[[-1,0],[1,0],[0,-1],[0,1]]){e.px=sx+dx;e.x=ex+dx;e.py=sy+dy;e.y=ey+dy;_de(g,e,al)}
    e.px=sx;e.x=ex;e.py=sy;e.y=ey;e._tint=null;g.globalAlpha=1}
  _de(g,e,al);
  if(e.el&&!e.dead&&!e.hide){const x=lerp(e.px,e.x,al)+e.w/2,y=lerp(e.py,e.y,al)-elLift(e);g.font='bold 6px Rubik,sans-serif';g.textAlign='center';g.lineJoin='round';g.lineWidth=2.2;g.strokeStyle='rgba(8,8,12,.92)';g.strokeText(e.elN,x,y-10);g.fillStyle=e.elC;g.fillText(e.elN,x,y-10)}}}
{const _df=drawFxq;drawFxq=function(g){for(const b of booms){const q=b.t/40,r=36*q;g.strokeStyle=`rgba(255,${150-q*90},60,${.4+q*.5})`;g.lineWidth=1;g.beginPath();g.arc(b.x,b.y,r,0,6.283);g.stroke();if((b.t>>2)%2){g.fillStyle='rgba(255,120,40,.7)';g.beginPath();g.arc(b.x,b.y,3,0,6.283);g.fill()}}return _df(g)}}
const hexRgb=h=>{const n=parseInt(h.slice(1),16);return`${n>>16&255},${n>>8&255},${n&255}`};
Object.assign(SFX,{tick(){tn('square',1200,1100,.04,.04)}});
