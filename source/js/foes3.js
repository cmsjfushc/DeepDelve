/* Deepdelve v5.9: the common foes past floor 16. There are fewer of them now, so each one is worth more thought: they take
   the colour of the floor they live on, wear a mark of the deep, and every kind learns one more trick. A trick follows the
   attack you already know, and is seen coming (a wave along the ground, a second wind-up), so the old answer still works
   if you don't relax after the first blow. Bosses, mini-bosses, risen servants, the yard and duels are left alone. */
const D3TIP={
 drowned:'its cut sends a wave along the ground. Jump it.',wraith:'it turns and swoops a second time.',banshee:'after the scream she slips to your other side.',
 revenant:'when it rises, bones fly out both ways. Break the pile, or stand clear.',golem:'its slam sends a wave of stone each way. Jump it.',
 xbow:'it keeps a second bolt ready. Wait for both.',imp:'it throws three fireballs, spread out.',hound:'its howl calls the pack: every foe near it comes running.',
 shaman:'it throws two hexes at once.',ogre:'the smash sends a wave of stone ahead of it. Jump it.',skeleton:'it looses three arrows in a fan.',
 shield:'it bashes twice.',burrower:'it dives straight back down and comes up once more.',wisp:'it fires five orbs instead of three.',
 bloat:'it leaves two more clouds, one on each side.',bat:'it dives twice.',eel:'a wave of water runs each way from where it lands.'};
const d3On=e=>depth>=ABYSS0&&!e.srv&&!e.mini&&!(typeof training!=='undefined'&&training)&&!(typeof duelOn==='function'&&duelOn())&&!(typeof XM!=='undefined'&&XM&&XM.active);
/* a low wave that runs along the floor: h is how high to jump */
function d3Wave(e,dir,m,life){proj.push({k:'wave',dust:1,x:e.x+e.w/2+dir*14-5,y:e.y+e.h-11,w:10,h:11,vx:dir*2.3,vy:0,d:Math.max(1,Math.round(e.dmg*m)),life})}
/* the same attack again, once: q is the wind-up state, t how much of it is skipped */
function d3Again(e,q,t){if(e.d3n){e.d3n=0;return}if(e.stun>0||pl.state==='dead')return;e.d3n=1;e.st=q;e.t=t;e.hit=false}
const D3={// called when a foe goes from state a to state b
 drowned:(e,a,b)=>{if(a==='slash'&&b==='rest')d3Wave(e,e.face,.5,46)},
 ogre:(e,a,b)=>{if(b==='smash')d3Wave(e,e.face,.5,54)},
 golem:(e,a,b)=>{if(b==='slam')for(const d of[-1,1])d3Wave(e,d,.5,50)},
 eel:(e,a,b)=>{if(a==='eelS'&&b==='rest')for(const d of[-1,1])d3Wave(e,d,.5,34)},
 wraith:(e,a,b)=>{if(a==='swoop'&&b==='walk')d3Again(e,'wind',6)},
 bat:(e,a,b)=>{if(a==='dive'&&b==='walk')d3Again(e,'diveW',0)},
 shield:(e,a,b)=>{if(a==='bash'&&b==='rest'&&e.vx===0)d3Again(e,'bashW',4)},
 banshee:(e,a,b)=>{if(a==='scream'&&b==='rest')e.d3s=1;else if(a==='rest'&&b==='walk'&&e.d3s){e.d3s=0;const x=2*(pl.x+5)-e.x-e.w;if(!solid(Math.floor((x+e.w/2)/TS),Math.floor((e.y+e.h/2)/TS))&&x>TS&&x<(sealed()?ARN.gx*TS-e.w:(LW-2)*TS)){for(const at of[e.x,x])burst(at+e.w/2,e.y+e.h/2,'#bfe4ee',12,{sp:1.6,glow:1,life:24,g:0});e.x=e.px=x;e.vx=0;e.cd=Math.max(e.cd||0,50)}}},
 revenant:(e,a,b)=>{if(a==='rise'&&b==='walk')for(const d of[-1,1])for(const u of[0,-1.5])proj.push({k:'arrow',x:e.x+e.w/2+d*8,y:e.y+12,w:9,h:3,vx:d*2.6,vy:u,g:u?.05:0,d:Math.round(e.dmg*.5),life:60})},
 xbow:(e,a,b)=>{if(b==='rest'&&a==='aimW')e.d3b=20},
 imp:(e,a,b)=>{if(a==='throwW'&&b==='rest'){const o=fx2[fx2.length-1];if(o&&o.k==='fball')for(const v of[-1.1,1.1])fx2.push({...o,vx:o.vx+v,d:Math.round(o.d*.7)})}},
 shaman:(e,a,b)=>{if(a==='hexW'&&b==='rest')fx2.push({k:'hex',x:e.x+e.w/2-e.face*6,y:e.y-6,vx:-e.face*1.4,vy:-1.2,d:Math.round(e.dmg*.7),life:200})},
 skeleton:(e,a,b)=>{if(a==='draw'&&b==='walk'){const o=proj[proj.length-1];if(o&&o.k==='arrow'&&!o.own)for(const u of[-.2,.2]){const c=Math.cos(u),s=Math.sin(u);proj.push({...o,vx:o.vx*c-o.vy*s,vy:o.vx*s+o.vy*c,d:Math.round(o.d*.7)})}}},
 burrower:(e,a,b)=>{if(a==='erupt'&&b==='walk'){if(e.d3n){e.d3n=0;return}e.d3n=1;e.st='dig';e.t=0;e.nostun=1}},
 wisp:(e,a,b)=>{if(a==='castW'&&b==='rest'){const x=e.x+e.w/2,y=e.y+e.h/2,q=Math.atan2(pl.y+8-y,pl.x+5-x);for(const o of[-.6,.6])wispOrbs.push({x,y,vx:Math.cos(q+o)*1.2,vy:Math.sin(q+o)*1.2,d:Math.round(e.dmg*.7),life:200})}}};
for(const k in D3TIP){const f=AI[k];if(!f)continue;AI[k]=function(e,dx,dy,adx){const a=e.st,was=e.aggro;f(e,dx,dy,adx);if(!d3On(e)||e.dead)return;
  if(k==='xbow'&&e.d3b>0&&--e.d3b===0&&e.st==='rest'){const q=e.aimA||0,sx=e.x+e.w/2+e.face*9;fx2.push({k:'xbolt',x:sx,y:e.y+9,vx:Math.cos(q)*6*e.face,vy:Math.sin(q)*6,d:Math.round(e.dmg*.7),life:90});sfx('xshot',e.x)}
  else if(k==='xbow'&&e.d3b===8)sfx('click',e.x);
  if(k==='hound'&&e.aggro&&!e.d3h){e.d3h=1;d3Howl(e)}
  if(e.st!==a&&D3[k])D3[k](e,a,e.st)}}
/* the pack comes: everything near a hound that has seen you */
function d3Howl(e){const x=e.x+e.w/2,y=e.y+e.h/2;let n=0;for(const q of enemies)if(q!==e&&!q.dead&&!q.sleep&&!q.aggro&&!ET[q.k].isBoss&&!q.mini&&Math.abs(q.x-e.x)<230&&Math.abs(q.y-e.y)<90){q.aggro=true;q.alert=36;if(q.k==='hound')q.d3h=1;n++}
  if(!n)return;sfx('growl',x);rings.push({x,y,r:70,t:0,c:'255,190,120'});num(x,e.y-8,'Howls for the pack','#ffc890',.9)}
{const f=ONKILL.bloat;ONKILL.bloat=e=>{const r=f(e);if(d3On(e))for(const d of[-1,1])fx2.push({k:'gas',x:e.x+e.w/2+d*40,y:e.y+e.h/2-2,r:20,life:110,max:110});return r}}
/* ---------- the look ---------- */
/* every colour of a foe leans toward the colour of its floor: greys take it whole, strong colours keep some of their own */
const D3PAL={};
function d3Pal(d){if(D3PAL[d])return D3PAL[d];const F=ABYF(d),b=BIO[d],n=((b&&b.col)||'200,200,200').split(',').map(Number),h=hx2hsl('#'+n.map(v=>(v|0).toString(16).padStart(2,'0')).join('')),H=h[0],S=h[1];
  return D3PAL[d]=palRule('d3_'+d,(hh,s,l)=>{if(s<.14)return[H,Math.min(.3,.08+S*.26),l*(.92+(d%3)*.05)];const x=((H-hh+540)%360)-180;return[(hh+x*.55+360)%360,Math.min(.85,s*1.05),Math.min(.86,l*1.04)]})}
/* the mark of the deep, behind the body: what it is made of follows the floor, its shape follows the kind of foe */
const D3MARK={golem:'s',ogre:'s',burrower:'s',hound:'s',bloat:'s',shield:'c',xbow:'c',skeleton:'c',revenant:'c',drowned:'c',wraith:'r',banshee:'r',wisp:'r',shaman:'r',imp:'r',bat:'r',eel:'s'};
function d3Mark(g,e,al){const m=D3MARK[e.k],b=BIO[depth];if(!m||!b||e.st==='pile'||e.st==='under')return;const x=lerp(e.px,e.x,al)+e.w/2,y=lerp(e.py,e.y,al)+e.h,f=e.face||1,h=e.h,t=tk+(e.ph||0),c=b.col;
  g.save();g.translate(x,y);g.scale(f,1);g.globalAlpha=e.alpha??1;
  if(m==='s'){/* growths along the back */const n=h>30?4:3;for(let i=0;i<n;i++){const q=i/(n-1),X=-e.w*.42+q*e.w*.34,Y=-h*(.5+q*.42),L=h*(.2+.1*(i%2));g.beginPath();g.moveTo(X-1.6,Y+2);g.lineTo(X-L*.8,Y-L*.7);g.lineTo(X+2,Y-1);g.closePath();g.fillStyle=`rgb(${c})`;g.strokeStyle=OUT;g.lineWidth=.9;g.stroke();g.fill()}}
  else if(m==='c'){/* a torn cloak */const s=Math.sin(t*.07)*1.6-Math.min(3,Math.abs(e.vx||0)*2);g.beginPath();g.moveTo(-1,-h*.78);g.lineTo(-e.w*.62+s,-h*.2);g.lineTo(-e.w*.5+s,-h*.27);g.lineTo(-e.w*.34+s*.8,-h*.12);g.lineTo(-e.w*.16+s*.5,-h*.24);g.lineTo(1,-h*.3);g.closePath();g.fillStyle=`rgba(${c.split(',').map(v=>Math.round(v*.42)).join(',')},.95)`;g.strokeStyle=OUT;g.lineWidth=1;g.stroke();g.fill();g.fillStyle=`rgb(${c})`;g.fillRect(-2.4,-h*.8,3.6,1.8)}
  else{/* motes that circle it */const n=3;for(let i=0;i<n;i++){const a=t*.045+i*6.283/n,r=e.w*.5+7,X=Math.cos(a)*r,Y=-h*.55+Math.sin(a)*r*.34;g.fillStyle=`rgba(${c},.28)`;g.beginPath();g.arc(X,Y,3.2,0,6.283);g.fill();g.fillStyle=`rgb(${c})`;g.beginPath();g.arc(X,Y,1.2,0,6.283);g.fill()}}
  g.restore()}
{const _d=drawEnemy;drawEnemy=function(g,e,al){if(depth<ABYSS0||e.hide||e.dead&&e.dt>26||ET[e.k].isBoss||!D3TIP[e.k]||!d3On(e)||e.x+e.w<cam.x-60||e.x>cam.x+VW+60)return _d(g,e,al);
  const was=PALF;PALF=d3Pal(depth);try{if(!e.dead&&!e.sleep)d3Mark(g,e,al);return _d(g,e,al)}finally{PALF=was}}}
for(const b of BEAST)if(D3TIP[b[0]])b[3]+=' Past floor 16: '+D3TIP[b[0]];
