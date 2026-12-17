/* Deepdelve: mini-bosses. Halfway through floors 2-5 a cleared hall holds one unique mini-boss with an intro card,
   its own moves, a small health bar and a guaranteed relic. Each is a bigger, meaner cousin of a foe from that floor. */
const MINIS={
  2:{k:'ogre',name:'BRAM THE BUTCHER',sub:'He hangs what he kills',col:'200,110,80',scl:1.35,hp:7,dmg:1.15,moves:['hook','rampage']},
  3:{k:'shaman',name:'SISTER MARROW',sub:'Choirmistress of the bone pews',col:'190,170,230',scl:1.4,hp:9,dmg:1.1,moves:['blink','choir']},
  4:{k:'hound',name:'CINDERFANG',sub:'First hound of the Ember Vault',col:'255,130,60',scl:1.75,hp:8,dmg:1.1,moves:['triple','embers']},
  5:{k:'drowned',name:'CAPTAIN SILT',sub:'He went down with the keep',col:'110,210,200',scl:1.3,hp:5,dmg:1.1,moves:['anchor','undertow']}};
let MINI=null,mbp=[],mbz=[],mbCard=null;
function placeMini(){MINI=null;mbp=[];mbz=[];mbCard=null;if(SET.minis!=='on')return;/* off unless turned on in Settings: players asked for none */const D=MINIS[depth];if(!D||(typeof training!=='undefined'&&training))return;
  const arena=LW-50,lo=Math.round(arena*.38),hi=Math.round(arena*.62);let a=-1;
  for(let t=0;t<200;t++){const c=ri(lo,hi);if(typeof MER!=='undefined'&&MER&&Math.abs(MER.a-c)<26)continue;if(typeof SEC!=='undefined'&&SEC.some(s=>Math.abs(s.a+4-c)<16))continue;if(gnd[c]>5){a=c;break}}
  if(a<0)a=Math.round(arena*.5);
  let gm=0,n=0;for(let c=a-10;c<=a+10;c++)if(gnd[c]>0){gm+=gnd[c];n++}gm=n?Math.round(gm/n):14;gm=clamp(gm,9,LH-3);
  for(let c=a-10;c<=a+10;c++){for(let y=0;y<gm;y++)if(y>ceil[c])tl[y*LW+c]=0;for(let y=gm;y<LH;y++)tl[y*LW+c]=1;gnd[c]=gm;
    if(ceil[c]>gm-9){ceil[c]=Math.max(0,gm-9);for(let y=0;y<=ceil[c];y++)tl[y*LW+c]=1;for(let y=ceil[c]+1;y<gm;y++)tl[y*LW+c]=0}}
  plats=plats.filter(p=>p.x+p.w<(a-10)*TS||p.x>(a+10)*TS);for(const k of[...chunks.keys()])if(Math.abs(k*CH-a)<CH*2)chunks.delete(k);
  const L=(a-12)*TS,R=(a+12)*TS;enemies=enemies.filter(e=>e===boss||e.x+e.w<L||e.x>R);hazards=hazards.filter(h=>h.x<(a-12)*TS||h.x>(a+12)*TS);chests=chests.filter(c=>c.wall||c.x<(a-10)*TS||c.x>(a+10)*TS);
  for(const[k,c]of[...crumb])if(c.tx>=a-11&&c.tx<=a+11)crumb.delete(k);
  const T=ET[D.k];spawn(D.k,a*TS,gm*TS-T.h);const e=enemies.at(-1);e.mini=D;e.scl=D.scl;e.w=Math.round(T.w*D.scl);e.h=Math.round(T.h*D.scl);e.y=gm*TS-e.h;e.py=e.y;
  e.hp=e.max=Math.round(e.max*D.hp);e.dmg=Math.round(e.dmg*D.dmg);e.pmax=Math.round(poiseMax(e)*3);e.poise=e.pmax;e.face=-1;e.sleep=true;e.mcd=120;e.elN=null;e.elC=null;e.mods=null;
  MINI={e,a,g:gm,l:(a-10)*TS,r:(a+11)*TS,on:false,done:false};
  torches.push({x:(a-9)*TS,y:(gm-5)*TS,ph:2},{x:(a+9)*TS,y:(gm-5)*TS,ph:5})}
{const _gl=genLevel;genLevel=function(){const r=_gl.apply(this,arguments);seeded('mini'+depth,placeMini);return r}}
{const _sr=startRun;startRun=function(...a){MINI=null;mbp=[];mbz=[];mbCard=null;return _sr(...a)}}
/* waking up */
function miniWake(){const e=MINI.e,D=e.mini;MINI.on=true;e.sleep=false;e.aggro=true;e.st='walk';e.t=0;e.cd=60;
  mbCard={t:0,name:D.name,sub:D.sub,col:D.col};hitstop(10);doShake(8);sfx('sting');sfx('roar',e.x);
  rings.push({x:e.x+e.w/2,y:e.y+e.h/2,r:60,t:0,c:D.col});burst(e.x+e.w/2,e.y+e.h,'#8a8070',24,{sp:2.6,up:1.4,life:30})}
{const _t=tick;tick=function(){const r=_t();if(!MINI||paused||titleOn||mode!=='play')return r;const e=MINI.e;
  if(!MINI.on&&!MINI.done&&pl&&pl.state!=='dead'&&Math.abs(pl.x-(e.x+e.w/2))<170&&Math.abs(pl.y-e.y)<120)miniWake();
  if(mbCard){mbCard.t++;if(mbCard.t>(mbCard.big?130:104))mbCard=null}
  updMb();return r}}
/* the special moves, layered over each foe's own AI */
function miniMove(e,dx,dy,adx){const D=e.mini,cx=e.x+e.w/2,cy=e.y+e.h/2,fy=e.y+e.h,mv=e.mv;
  if(mv==='hook'){e.vx=appr(e.vx,0,.3);e.face=Math.sign(dx)||e.face;if(e.t===1)sfx('chain',e.x);
    if(e.t===30){mbp.push({k:'hook',x:cx+e.face*10,y:cy-4,vx:e.face*5.2,vy:0,ox:cx,d:Math.round(e.dmg*.6),life:60,own:e});sfx('throw',e.x)}
    if(e.t>=70)return true}
  else if(mv==='rampage'){if(e.t<34){e.vx=0;e.face=Math.sign(dx)||e.face;if(e.t%5===0)burst(cx-e.face*8,fy,'#6b6478',2,{sp:1,up:1,life:16});if(e.t===1)sfx('growl',e.x)}
    else{e.vx=e.face*4.4;strike(e,e,e.dmg);if(tk%3===0){burst(cx,fy,'#6b6478',3,{sp:1.6,up:1,life:18});doShake(1.6)}
      if(e.x<=MINI.l+2||e.x+e.w>=MINI.r-2||e.t>90){doShake(8);sfx('smash',e.x);e.vx=0;return true}}}
  else if(mv==='blink'){e.vx=0;if(e.t===1){sfx('bell');e.alpha=1}if(e.t<20)e.alpha=1-e.t/20;
    if(e.t===20){const side=pl.x>cx?-1:1,nx=clamp(pl.x+side*-70,MINI.l+4,MINI.r-e.w-4);burst(cx,cy,'#c8b8f0',20,{sp:2,glow:1,life:22});e.x=nx;e.px=nx;burst(nx+e.w/2,cy,'#c8b8f0',20,{sp:2,glow:1,life:22})}
    if(e.t>20)e.alpha=Math.min(1,(e.t-20)/14);
    if(e.t===34){e.face=Math.sign(pl.x-e.x)||1;for(const o of[-.5,-.25,0,.25,.5]){const a=Math.atan2(pl.y+8-(cy-6),pl.x+5-(e.x+e.w/2))+o;mbp.push({k:'hex',x:e.x+e.w/2,y:cy-6,vx:Math.cos(a)*2.2,vy:Math.sin(a)*2.2,d:Math.round(e.dmg*.7),life:160})}sfx('hex',e.x)}
    if(e.t>=60){e.alpha=1;return true}}
  else if(mv==='choir'){e.vx=0;if(e.t===1)sfx('healW',e.x);if(e.t%4===0)parts.push({x:cx+rf(-14,14),y:fy-rf(0,20),vx:0,vy:-.6,g:0,life:22,max:22,c:'#c8b8f0',s:.9,glow:1,fric:1});
    if(e.t===44){const n=enemies.filter(q=>!q.dead&&q.summ).length;if(n<3)for(const s of[-1,1]){spawn('bat',clamp(cx+s*60,MINI.l+10,MINI.r-20),e.y-20);const b=enemies.at(-1);b.aggro=true;b.summ=1;burst(b.x,b.y,'#c8b8f0',10,{sp:1.6,glow:1,life:18})}
      sfx('wail',e.x);doShake(4)}
    if(e.t>=60)return true}
  else if(mv==='triple'){const k=Math.floor(e.t/40),ph=e.t%40;if(ph===1){e.vx=0;e.face=Math.sign(dx)||e.face;sfx('growl',e.x)}
    if(ph<18)e.vx=appr(e.vx,0,.4);if(ph===18&&e.onGround){e.vy=-3.8;e.vx=e.face*4.8;e.hit=false;sfx('swing',e.x)}if(ph>18)strike(e,e,e.dmg);
    if(ph>18&&tk%2===0)mbz.push({x:cx,y:fy,r:7,life:150,max:150,d:Math.max(2,Math.round(e.dmg*.25))});
    if(k>=3)return true}
  else if(mv==='embers'){e.vx=0;if(e.t===1)sfx('fireW',e.x);if(e.t%3===0)burst(cx+e.face*10,cy,'#ff8a3a',2,{sp:1,glow:1,life:14,g:-.03});
    if(e.t===36){sfx('fireball',e.x);for(let i=0;i<5;i++){const vx=e.face*(1.4+i*.7);mbp.push({k:'ember',x:cx+e.face*8,y:cy-4,vx,vy:-3.2-i*.2,g:.14,d:Math.round(e.dmg*.55),life:200})}}
    if(e.t>=56)return true}
  else if(mv==='anchor'){e.vx=0;e.face=Math.sign(dx)||e.face;if(e.t===1)sfx('chain',e.x);
    if(e.t===32){mbp.push({k:'anchor',x:cx,y:cy,vx:e.face*5,vy:0,ox:cx,d:Math.round(e.dmg*.8),life:120,own:e,back:0});sfx('swingBig',e.x)}
    if(e.t>=40&&!mbp.some(p=>p.k==='anchor'))return true;if(e.t>150)return true}
  else if(mv==='undertow'){e.vx=0;if(e.t===1){sfx('gurgle',e.x);sfx('splash',e.x)}if(e.t%3===0)burst(cx+rf(-40,40),fy,'#9ad8d0',2,{sp:1.2,up:1.2,life:16});
    if(e.t>10&&e.t<60&&pl.state!=='dead'&&pl.state!=='roll'&&Math.abs(pl.x-cx)<150){pl.vx+=Math.sign(cx-pl.x)*.22}
    if(e.t===60){strike(e,{x:cx-34,y:e.y-4,w:68,h:e.h+4},e.dmg);doShake(7);sfx('smash',e.x);burst(cx,fy,'#bfe8e0',30,{sp:3,up:2,life:28});rings.push({x:cx,y:fy,r:40,t:0,c:'120,220,210'})}
    if(e.t>=76)return true}
  return false}
for(const k of new Set(Object.values(MINIS).map(m=>m.k))){const f=AI[k];AI[k]=function(e,dx,dy,adx){
  if(!e.mini||e.dead)return f(e,dx,dy,adx);
  if(e.mv){if(miniMove(e,dx,dy,adx)){e.mv=null;e.st='rest';e.t=0;e.mcd=ri(110,170)}}
  else{if(e.mcd>0)e.mcd--;if(e.mcd<=0&&e.st==='walk'&&e.aggro&&e.onGround!==false){e.mv=pick(e.mini.moves);e.st='mv';e.t=0;e.vx=0}else f(e,dx,dy,adx)}
  e.x=clamp(e.x,MINI.l,MINI.r-e.w)}}
Object.assign(TELE,{});for(const D of Object.values(MINIS)){TELE[D.k]=TELE[D.k]||{};TELE[D.k].mv='r'}
/* the special moves keep foes in their moving pose: map 'mv' to a pose the drawing knows */
{const _ep=enemyPose;enemyPose=function(e,al){if(e.st!=='mv')return _ep(e,al);const s=e.st;e.st=e.mini&&e.mini.k==='ogre'?(e.mv==='rampage'&&e.t>=34?'walk':'wind'):e.mini.k==='shaman'?'hexW':e.mini.k==='drowned'?'wind':'walk';const P=_ep(e,al);e.st=s;return P}}
/* projectiles and burning ground */
function updMb(){
  for(const p of mbp){p.life--;
    if(p.k==='hook'){p.x+=p.vx;if(!p.hit&&pl.state!=='dead'&&ov({x:p.x-4,y:p.y-4,w:8,h:8},pl)){p.hit=1;redNow=false;const r=hurtPlayer(p.d,p.x);if(r===true){pl.vx=Math.sign(p.ox-pl.x)*6;pl.vy=-2;sfx('chain',p.x)}p.dead=1}
      if(Math.abs(p.x-p.ox)>200||p.life<=0||solid(Math.floor(p.x/TS),Math.floor(p.y/TS)))p.dead=1}
    else if(p.k==='hex'){p.x+=p.vx;p.y+=p.vy;if(tk%3===0)parts.push({x:p.x,y:p.y,vx:0,vy:0,g:0,life:12,max:12,c:'#c8b8f0',s:.8,glow:1,fric:1});
      if(pl.state!=='dead'&&ov({x:p.x-3,y:p.y-3,w:6,h:6},pl)){if(hurtPlayer(p.d,p.x))p.dead=1}if(p.life<=0||solid(Math.floor(p.x/TS),Math.floor(p.y/TS)))p.dead=1}
    else if(p.k==='ember'){p.vy+=p.g;p.x+=p.vx;p.y+=p.vy;if(tk%2===0)parts.push({x:p.x,y:p.y,vx:0,vy:0,g:0,life:10,max:10,c:'#ff8a3a',s:1,glow:1,fric:1});
      if(pl.state!=='dead'&&ov({x:p.x-3,y:p.y-3,w:6,h:6},pl)){if(hurtPlayer(p.d,p.x)){p.dead=1;if(typeof pAddStatus==='function')pAddStatus('burn',1)}}
      if(solid(Math.floor(p.x/TS),Math.floor(p.y/TS))||p.life<=0){p.dead=1;mbz.push({x:p.x,y:Math.floor(p.y/TS)*TS,r:10,life:180,max:180,d:Math.max(2,Math.round(p.d*.3))});burst(p.x,p.y,'#ff8a3a',6,{sp:1.4,glow:1,life:16})}}
    else if(p.k==='anchor'){if(!p.back){p.x+=p.vx;p.vx*=.97;if(Math.abs(p.vx)<1.2||solid(Math.floor(p.x/TS),Math.floor(p.y/TS)))p.back=1}else{const o=p.own,tx=o.x+o.w/2;p.x+=clamp(tx-p.x,-5,5);if(Math.abs(tx-p.x)<6||o.dead)p.dead=1}
      if(!p.hitT&&pl.state!=='dead'&&ov({x:p.x-6,y:p.y-6,w:12,h:12},pl)){redNow=true;if(hurtPlayer(p.d,p.x))p.hitT=1;redNow=false}if(p.life<=0)p.dead=1}}
  mbp=mbp.filter(p=>!p.dead);
  for(const z of mbz){z.life--;if(tk%5===0)parts.push({x:z.x+rf(-z.r,z.r),y:z.y-1,vx:0,vy:-rf(.3,.8),g:0,life:16,max:16,c:'#ff8a3a',s:.8,glow:1,fric:1});
    if(tk%30===0&&pl.state!=='dead'&&pl.onGround&&Math.abs(pl.x+5-z.x)<z.r&&Math.abs(pl.y+pl.h-z.y)<8)hurtPlayer(z.d,z.x)}
  mbz=mbz.filter(z=>z.life>0)}
function drawMb(g){
  for(const z of mbz){const a=Math.min(1,z.life/40)*.7;g.save();g.globalCompositeOperation='lighter';const gr=g.createRadialGradient(z.x,z.y,0,z.x,z.y,z.r);gr.addColorStop(0,`rgba(255,140,50,${a})`);gr.addColorStop(1,'rgba(255,80,20,0)');g.fillStyle=gr;g.fillRect(z.x-z.r,z.y-z.r*.6,z.r*2,z.r*.7);g.restore()}
  for(const p of mbp){g.save();
    if(p.k==='hook'||p.k==='anchor'){const o=p.own||MINI&&MINI.e;if(o){g.strokeStyle='#4a4440';g.lineWidth=.8;g.setLineDash([1.6,1.2]);g.beginPath();g.moveTo(o.x+o.w/2,o.y+o.h*.4);g.lineTo(p.x,p.y);g.stroke();g.setLineDash([])}
      g.translate(p.x,p.y);if(p.k==='anchor')g.rotate(tk*.4);g.strokeStyle='#8a8478';g.lineWidth=1.6;g.beginPath();if(p.k==='hook'){g.arc(0,0,3.4,-1.2,2.6)}else{g.moveTo(0,-6);g.lineTo(0,6);g.moveTo(-5,3);g.quadraticCurveTo(0,8,5,3);g.moveTo(-3,-5);g.lineTo(3,-5)}g.stroke()}
    else if(p.k==='hex'){g.globalCompositeOperation='lighter';const gr=g.createRadialGradient(p.x,p.y,0,p.x,p.y,5);gr.addColorStop(0,'rgba(240,230,255,1)');gr.addColorStop(1,'rgba(160,130,230,0)');g.fillStyle=gr;g.fillRect(p.x-5,p.y-5,10,10)}
    else if(p.k==='ember'){g.globalCompositeOperation='lighter';g.fillStyle='#ffd08a';g.beginPath();g.arc(p.x,p.y,1.8,0,6.283);g.fill();g.fillStyle='rgba(255,120,40,.5)';g.beginPath();g.arc(p.x,p.y,4,0,6.283);g.fill()}
    g.restore()}}
{const _f=drawFxq;drawFxq=function(g){const r=_f(g);if(mbp.length||mbz.length)drawMb(g);return r}}
/* scaled-up body */
{const _de=drawEnemy;drawEnemy=function(g,e,al){if(!e.scl)return _de(g,e,al);
  const s=e.scl,x=lerp(e.px,e.x,al)+e.w/2,y=lerp(e.py,e.y,al)+e.h,ow=e.w,oh=e.h,opx=e.px,ox=e.x,opy=e.py,oy=e.y;
  if(!e.dead&&!e._tint&&MINI&&MINI.on&&e===MINI.e){g.save();g.globalCompositeOperation='lighter';const gr=g.createRadialGradient(x,y-oh/2,0,x,y-oh/2,oh*.9);gr.addColorStop(0,`rgba(${e.mini.col},.18)`);gr.addColorStop(1,`rgba(${e.mini.col},0)`);g.fillStyle=gr;g.fillRect(x-oh,y-oh*1.5,oh*2,oh*2);g.restore()}
  g.save();g.translate(x,y);g.scale(s,s);g.translate(-x,-y);e.w=ow/s;e.h=oh/s;e.px=opx+(ow-e.w)/2;e.x=ox+(ow-e.w)/2;e.py=opy+(oh-e.h);e.y=oy+(oh-e.h);
  try{_de(g,e,al)}finally{e.w=ow;e.h=oh;e.px=opx;e.x=ox;e.py=opy;e.y=oy;g.restore()}}}
/* the card and the little health bar */
function drawMiniUI(){if(!MINI)return;const e=MINI.e;
  if(mbCard&&typeof drawCard==='function'){const t=mbCard.t;drawCard(t,mbCard.name,mbCard.sub,mbCard.col,!!mbCard.big)}
  if(MINI.on&&!e.dead){const W=cv.width,s=K,w=150*s,x=W/2-w/2,y=cv.height-26*s;X.setTransform(1,0,0,1,0,0);
    X.fillStyle='rgba(8,6,10,.85)';X.fillRect(x-2*s,y-2*s,w+4*s,7*s);X.fillStyle=`rgb(${e.mini.col})`;X.fillRect(x,y,w*Math.max(0,e.hp/e.max),3*s);
    X.font=`${8*s}px "Pirata One",serif`;X.textAlign='center';X.fillStyle='#e2d4ba';X.fillText(e.mini.name,W/2,y-4*s)}}
{const _r=render;render=function(al){_r(al);if(titleOn||introOn||!pl||mode==='camp')return;drawMiniUI()}}
/* the guaranteed relic */
{const _k=killEnemy;killEnemy=function(e){const was=e.dead;_k(e);if(!was&&e.dead&&e.mini&&MINI&&e===MINI.e){MINI.on=false;MINI.done=true;mbp=[];
  for(const q of enemies)if(q.summ&&!q.dead){q.dead=true;q.dt=0}
  pickups.push({x:e.x+e.w/2-5,y:e.y,w:10,h:10,vy:-3.5,k:'relic',t:0});dropCoins(e.x+e.w/2,e.y,14);
  mbCard={t:0,name:'SLAIN',sub:e.mini.name,col:e.mini.col,big:1};hitstop(24);doShake(10);sfx('vanquish');
  if(typeof RS!=='undefined'&&RS)RS.minis=(RS.minis||0)+1;save.miniKills=(save.miniKills||0)+1;saveGame()}}}
