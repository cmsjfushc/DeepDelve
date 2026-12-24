/* Deepdelve: Level generation, level art and parallax backdrops. */
/* =========================== level =========================== */
const tAt=(tx,ty)=>tx<0||tx>=LW||ty<0?1:ty>=LH?0:tl[ty*LW+tx];
const solid=(tx,ty)=>{const t=tAt(tx,ty);return t===1||t===4||t===5};
const standable=(tx,ty)=>{const t=tAt(tx,ty);return t===1||t===2||t===5};

function genLevel(){
  LW=Math.round((140+Math.min(depth,5)*25+Math.max(0,depth-5)*5)*1.35);// 35% longer than before: players asked for longer floors
  vq=null;bi=null;seedL=ri(1,1e6);
  tl=new Uint8Array(LW*LH);gnd=new Int16Array(LW).fill(-1);ceil=new Int16Array(LW);
  enemies=[];proj=[];coins=[];pickups=[];chests=[];torches=[];plats=[];banners=[];parts=[];texts=[];ghosts=[];boss=null;for(const c of chunks.values())c.width=c.height=0;chunks=new Map();decals=[];
  const set=(x,y,v)=>{if(x>=0&&x<LW&&y>=0&&y<LH)tl[y*LW+x]=v};
  let c=2;for(let x=0;x<LW;x++){if(Math.random()<.15)c=clamp(c+ri(-1,1),1,4);ceil[x]=c;for(let y=0;y<=c;y++)set(x,y,1)}
  let g=15,x=0;
  const col=x=>{if(x>=LW)return;gnd[x]=g;for(let y=g;y<LH;y++)set(x,y,1)};
  for(const f=typeof easyStart==='function'&&easyStart()?20:14;x<f;x++)col(x);// a first run has a longer flat start
  const arena=LW-48;
  ({x,g}=layRooms(x,arena,g));
  for(;x<arena;x++)col(x);
  const ag=clamp(g,11,15);g=ag;
  for(;x<LW;x++)col(x);
  for(let ax=arena;ax<LW-1;ax++){ceil[ax]=2;for(let y=3;y<ag;y++)set(ax,y,0)}
  for(let y=0;y<LH;y++){set(0,y,1);set(LW-1,y,1)}
  genHazards(arena);roomHazards();
  for(let x=30;x<arena-6;x+=ri(36,56))if(gnd[x]>0&&gnd[x+1]===gnd[x]&&!chests.some(c=>Math.abs(c.x-x*TS)<64))chests.push({x:x*TS,y:gnd[x]*TS-11,w:16,h:11,open:0});
  for(const m of RM_MARK.c)if(Math.random()<.8)chests.push({x:m.x*TS,y:m.y*TS-11,w:16,h:11,open:0});
  for(const m of RM_MARK.C)chests.push({x:m.x*TS,y:m.y*TS-11,w:16,h:11,open:0,rich:1});
  for(const m of RM_MARK.coin)dropCoins(m.x*TS+8,m.y*TS-4,10);
  for(let x=4;x<LW-2;x+=ri(6,10))if(gnd[x]>0&&gnd[x]-ceil[x]>6)torches.push({x:x*TS+8,y:(gnd[x]-3)*TS,ph:Math.random()*9});
  for(let x=6;x<LW-4;x+=ri(9,16)){const cy=(ceil[x]+1)*TS,len=ri(30,52);if(gnd[x]>0&&cy+len<gnd[x]*TS-44)banners.push({x:x*TS+1,y:cy,len})}
  const pool=depth>5?deepPool():[['rat','goblin','rat','hound','bat','goblin','xbow','shaman'],['rat','goblin','skeleton','hound','bat','shield','bloat','bloat','burrower'],['goblin','skeleton','ogre','wraith','shield','bat','hound','revenant','revenant','banshee'],['skeleton','ogre','wraith','goblin','shield','hound','bat','imp','imp','golem'],['drowned','drowned','wisp','wisp','skeleton','revenant','shield','banshee','hound','bat']][Math.min(depth,5)-1];
  const sp1=(k,x,fy=gnd[x])=>{spawn(k,x*TS,ET[k].fly?Math.max(ceil[x]+2,fy-5)*TS:fy*TS-ET[k].h);if(k==='bat')for(let i=0;i<ri(1,2);i++)spawn('bat',x*TS+rf(-20,20),(fy-rf(4,7))*TS)};
  for(const m of RM_MARK.e){if(m.x<20||Math.random()>Math.min(1,(depth===1?.82:.66+.018*deepN())*DIF.dens))continue;sp1(pick(pool),m.x,m.y);if(Math.random()<(depth>1?.22+.02*deepN():.08)*DIF.dens)sp1(pick(pool),m.x+1,m.y)}
  // every floor ends in a sealed arena with its own boss, asleep until the intro
  const bk=BOSSES[depth-1].k,bx=(LW-14)*TS;spawn(bk,bx,ag*TS-ET[bk].h);boss=enemies[enemies.length-1];boss.sleep=true;boss.onGround=true;boss.face=-1;door=null;
  ARN={gx:arena+2,l:(arena+3)*TS,r:(LW-1)*TS,fy:ag,trig:(arena+6)*TS,gate:0,candles:depth===3?[-70,-38,38,70].map(d=>({x:bx+ET[bk].w/2+d,lit:0})):[]};
  pl.x=4*TS;pl.y=gnd[4]*TS-pl.h;pl.vx=pl.vy=0;pl.safe={x:pl.x,y:pl.y};pl.state='normal';pl.inv=40;pl.swUsed=false;
  pl.cape=mkChain(7,pl.x,pl.y+6,3.1);pl.plume=mkChain(4,pl.x,pl.y-2,2.3);
  cam.x=cam.px=clamp(pl.x-VW/2,0,LW*TS-VW);cam.y=cam.py=clamp(pl.y-VH*.55,0,LH*TS-VH);
  $('bossbar').hidden=true;
}

/* ---------- level art: painted in chunks at full resolution, cached ---------- */
function chunk(ci){let c=chunks.get(ci);if(!c){c=paintChunk(ci);chunks.set(ci,c)}return c}
/* paint the stretch you are walking toward in a quiet moment, before it comes on screen, so walking into it doesn't
   stall a frame. One stretch per quiet moment; the level it was meant for must still be the one you are in. */
let chunkIdle=0;
function chunkAhead(c0,c1){if(chunkIdle||!tl||!pl)return;const want=[c1+1,c0-1,c1+2].find(ci=>ci>=0&&ci*CH<LW&&!chunks.has(ci));if(want===undefined)return;
  const lv=tl;chunkIdle=1;const go=()=>{chunkIdle=0;if(tl!==lv||chunks.has(want))return;try{chunks.set(want,paintChunk(want))}catch(e){}};
  if(window.requestIdleCallback)requestIdleCallback(go,{timeout:400});else setTimeout(go,60)}
function paintChunk(ci){
  const c=document.createElement('canvas');c.width=CH*TS*K;c.height=LH*TS*K;const g=c.getContext('2d');
  g.scale(K,K);const x0=ci*CH*TS;g.translate(-x0,0);
  // back decor
  for(const p of plats)for(const ex of[p.x*TS+2.5,(p.x+p.w)*TS-2.5]){if(ex<x0-20||ex>x0+CH*TS+20)continue;const top=(ceil[clamp(Math.floor(ex/TS),0,LW-1)]+1)*TS;chain(g,ex,top,p.y*TS+3)}
  for(const b of banners)if(b.x>x0-30&&b.x<x0+CH*TS+10)banner(g,b);
  const t0=Math.max(0,ci*CH-1),t1=Math.min(LW-1,ci*CH+CH);
  for(let ty=0;ty<LH;ty++)for(let tx=t0;tx<=t1;tx++){const t=tl[ty*LW+tx];if(t===1)stone(g,tx,ty);else if(t===2)plank(g,tx,ty);else if(t===3)spikes(g,tx,ty)}
  // caps and moss drawn after so they overlap neighbours
  for(let ty=1;ty<LH;ty++)for(let tx=t0;tx<=t1;tx++)if(tl[ty*LW+tx]===1&&!solid(tx,ty-1))cap(g,tx,ty);
  return c;
}
function chain(g,x,y0,y1){g.lineWidth=.8;for(let y=y0,i=0;y<y1;y+=2.6,i++){g.strokeStyle=i%2?'#2c2a33':'#46424f';g.beginPath();if(i%2)g.ellipse(x,y,.6,1.5,0,0,6.283);else g.ellipse(x,y,1.3,1.5,0,0,6.283);g.stroke()}}
function banner(g,b){
  const{x,y,len}=b,w=14;
  g.fillStyle='#2a2630';g.fillRect(x-2,y,w+4,1.6);
  const gr=g.createLinearGradient(x,0,x+w,0);gr.addColorStop(0,'#5a1620');gr.addColorStop(.35,'#5e1c24');gr.addColorStop(.65,'#4a141a');gr.addColorStop(1,'#4a1219');
  g.beginPath();g.moveTo(x,y+1.6);g.lineTo(x+w,y+1.6);g.quadraticCurveTo(x+w+1,y+len*.5,x+w,y+len);g.lineTo(x+w/2,y+len-5);g.lineTo(x,y+len);g.quadraticCurveTo(x-1,y+len*.5,x,y+1.6);
  g.fillStyle=gr;g.fill();g.strokeStyle='#a8843e';g.lineWidth=.7;g.stroke();
  g.fillStyle='#a8843e';g.beginPath();g.moveTo(x+w/2,y+9);g.lineTo(x+w/2+3.2,y+14);g.lineTo(x+w/2,y+19);g.lineTo(x+w/2-3.2,y+14);g.fill();
  g.fillStyle='#4a141a';g.beginPath();g.arc(x+w/2,y+14,1.3,0,6.283);g.fill();
  g.fillStyle='rgba(0,0,0,.18)';g.fillRect(x+w*.62,y+2,1.2,len-6);
}
function stone(g,tx,ty){
  const x=tx*TS,y=ty*TS,bot=ty<LH-1&&!solid(tx,ty+1),lf=tx>0&&!solid(tx-1,ty),rt=tx<LW-1&&!solid(tx+1,ty);
  g.fillStyle='#141119';g.fillRect(x,y,TS,TS);
  for(let j=0;j<2;j++){const off=((ty*2+j)&1)*8,by=y+j*8;
    for(let i=-1;i<2;i++){const bx=x+i*16-off,a=Math.max(bx,x),b=Math.min(bx+16,x+TS);if(b<=a)continue;
      const v=hr(bx,by,seedL),l=14+v*8,ia=bx>=x?.6:0,ib=bx+16<=x+TS?.6:0;
      g.fillStyle=`hsl(${248+v*16},6%,${l}%)`;g.fillRect(a+ia,by+.6,b-a-ia-ib,6.8);
      g.fillStyle='rgba(255,255,255,.07)';g.fillRect(a+ia,by+.6,b-a-ia-ib,.8);
      g.fillStyle='rgba(0,0,0,.25)';g.fillRect(a+ia,by+6.4,b-a-ia-ib,1);
      if(v>.86){g.strokeStyle='rgba(0,0,0,.4)';g.lineWidth=.5;g.beginPath();g.moveTo(a+3,by+1.5);g.lineTo(a+5,by+4);g.lineTo(a+4,by+6.5);g.stroke()}
    }}
  const s=gnd[tx];let d=0;
  if(s>=0&&ty>=s)d=ty-s;else if(ty<=ceil[tx])d=ceil[tx]-ty;
  if(d>0){g.fillStyle=`rgba(5,6,12,${Math.min(.82,d*.21)})`;g.fillRect(x,y,TS,TS)}
  if(bot){const gr=g.createLinearGradient(0,y+TS-5,0,y+TS);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.55)');g.fillStyle=gr;g.fillRect(x,y+TS-5,TS,5);
    if(hr(tx,ty,seedL+3)<.35){const sx=x+3+hr(tx,ty,9)*10;g.fillStyle='#1d1924';g.beginPath();g.moveTo(sx-1.6,y+TS);g.lineTo(sx,y+TS+3+hr(tx,ty,4)*4);g.lineTo(sx+1.6,y+TS);g.fill()}}
  if(lf){g.fillStyle='rgba(0,0,0,.5)';g.fillRect(x,y,1.3,TS);g.fillStyle='rgba(150,170,200,.12)';g.fillRect(x+1.3,y,.7,TS)}
  if(rt){g.fillStyle='rgba(0,0,0,.5)';g.fillRect(x+TS-1.3,y,1.3,TS)}
  // grime streaks running down from ledges, soot, cobwebs under ceilings
  if(ty>0&&!solid(tx,ty-1))for(let i=0;i<3;i++)if(hr(tx,ty+i,seedL+21)<.55){const sx=x+hr(tx,i,22)*15,len=4+hr(tx,i,23)*12,gr=g.createLinearGradient(0,y+5,0,y+5+len);gr.addColorStop(0,'rgba(0,0,0,.45)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(sx,y+5,.8+hr(tx,i,24)*1.4,len)}
  if(hr(tx,ty,seedL+25)<.12){g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(x+8,y+8,5+hr(tx,ty,26)*4,3,hr(tx,ty,27)*3,0,6.283);g.fill()}
  if(bot&&hr(tx,ty,seedL+28)<.14){const cx=x+hr(tx,ty,29)*12+2;g.strokeStyle='rgba(170,170,165,.28)';g.lineWidth=.25;g.beginPath();
    for(let i=0;i<5;i++){g.moveTo(cx,y+TS);g.lineTo(cx-6+i*3,y+TS+5+hr(tx,i,30)*3)}for(let r=2;r<7;r+=1.6){g.moveTo(cx-r*.9,y+TS+r*.8);g.quadraticCurveTo(cx,y+TS+r*1.15,cx+r*.9,y+TS+r*.8)}g.stroke()}
}
function skull(g,x,y,s=1){g.save();g.translate(x,y);g.scale(s,s);g.beginPath();g.ellipse(0,-2.2,2.4,2.2,0,0,6.283);g.fillStyle='#8e8670';g.fill();g.fillStyle='#7a725e';g.fillRect(-1.5,-.8,3,1.4);g.fillStyle='#0a0808';g.beginPath();g.ellipse(-.9,-2.2,.7,.8,0,0,6.283);g.ellipse(1,-2.2,.7,.8,0,0,6.283);g.fill();g.fillRect(-.2,-1.2,.4,.6);g.restore()}
function cap(g,tx,ty){
  const x=tx*TS,y=ty*TS,lf=!solid(tx-1,ty),rt=!solid(tx+1,ty);
  const gr=g.createLinearGradient(0,y-1,0,y+6);gr.addColorStop(0,'#5e5a66');gr.addColorStop(.3,'#44404c');gr.addColorStop(1,'#26232c');
  g.fillStyle=gr;g.beginPath();
  const l=x-(lf?.5:0),r=x+TS+(rt?.5:0);
  g.moveTo(l,y+6);g.lineTo(l,y+(lf?.6:-1));if(lf)g.quadraticCurveTo(l,y-1,l+1.6,y-1);g.lineTo(r-(rt?1.6:0),y-1);if(rt)g.quadraticCurveTo(r,y-1,r,y+.6);g.lineTo(r,y+6);g.closePath();g.fill();
  g.fillStyle='rgba(150,170,190,.22)';g.fillRect(l+(lf?1.4:0),y-1,r-l-(lf?1.4:0)-(rt?1.4:0),.6);
  g.fillStyle='rgba(0,0,0,.45)';g.fillRect(l,y+5.6,r-l,1);
  const jx=x+4+hr(tx,ty,seedL+7)*8;g.fillStyle='rgba(0,0,0,.35)';g.fillRect(jx,y,.6,5.6);
  if(hr(tx,ty,seedL+1)<.42){const mx=x+hr(tx,ty,2)*14,mw=3+hr(tx,ty,3)*5;g.fillStyle='#2a3524';g.beginPath();g.ellipse(mx,y-.2,mw,1.5,0,0,6.283);g.fill();
    g.fillStyle='#1e261a';for(let i=0;i<3;i++){const dx=mx-mw+.8+hr(tx,i,5)*mw*1.6;g.beginPath();g.ellipse(dx,y+1.6,.5,1.2+hr(tx,i,6)*1.6,0,0,6.283);g.fill()}
    g.fillStyle='#38452c';g.beginPath();g.ellipse(mx-mw*.3,y-.8,mw*.5,.7,0,0,6.283);g.fill()}
  const bz=hr(tx,ty,seedL+31);
  if(bz<.07)skull(g,x+4+hr(tx,ty,32)*8,y-.4,.9);
  else if(bz<.16){g.strokeStyle='#7a725e';g.lineWidth=.9;g.lineCap='round';const bx=x+3+hr(tx,ty,33)*8;g.beginPath();g.moveTo(bx,y-.6);g.lineTo(bx+5,y-1.4);g.moveTo(bx+6,y-.5);g.lineTo(bx+8.5,y-.9);g.stroke()}
  if(hr(tx,ty,seedL+34)<.1){g.fillStyle='rgba(60,8,12,.65)';g.beginPath();g.ellipse(x+8,y+.2,4+hr(tx,ty,35)*3,.9,0,0,6.283);g.fill();g.fillRect(x+6+hr(tx,ty,36)*4,y,.7,3+hr(tx,ty,37)*4)}
  g.strokeStyle='#3a4630';g.lineWidth=.55;g.lineCap='round';
  for(let i=0;i<5;i++)if(hr(tx,ty*7+i,seedL+11)<.45){const bx=x+hr(tx,ty+i,12)*16,h=2+hr(tx,ty+i,13)*3;g.beginPath();g.moveTo(bx,y-.5);g.quadraticCurveTo(bx+.4,y-h*.6,bx+(hr(tx,i,14)-.5)*2.4,y-h);g.stroke()}
}
function plank(g,tx,ty){
  const x=tx*TS,y=ty*TS,lf=tAt(tx-1,ty)!==2,rt=tAt(tx+1,ty)!==2;
  const gr=g.createLinearGradient(0,y,0,y+5);gr.addColorStop(0,'#6a5034');gr.addColorStop(.4,'#4e3a26');gr.addColorStop(1,'#4a3018');
  g.fillStyle='#1a120c';g.fillRect(x-(lf?.6:0),y-.6,TS+(lf?.6:0)+(rt?.6:0),6.2);
  g.fillStyle=gr;g.fillRect(x,y,TS,5);
  g.fillStyle='rgba(255,230,180,.35)';g.fillRect(x,y,TS,.6);
  g.strokeStyle='rgba(40,24,10,.45)';g.lineWidth=.4;g.beginPath();g.moveTo(x+1,y+1.8);g.lineTo(x+7,y+1.6);g.moveTo(x+9,y+3.2);g.lineTo(x+15,y+3.4);g.stroke();
  g.fillStyle='rgba(0,0,0,.5)';g.fillRect(x+7.7,y,.6,5);
  g.fillStyle='#c9c2b2';for(const nx of[x+2,x+6,x+10,x+14]){g.beginPath();g.arc(nx,y+2.5,.45,0,6.283);g.fill()}
  for(const[e,ex]of[[lf,x+1.5],[rt,x+TS-1.5]])if(e){g.strokeStyle='#2a2630';g.lineWidth=1.3;g.beginPath();g.moveTo(ex,y+5);g.lineTo(ex,y+11);g.moveTo(ex,y+10.5);g.lineTo(ex+(ex<x+8?5:-5),y+5);g.stroke()}
}
function spikes(g,tx,ty){
  const x=tx*TS,y=ty*TS+TS;
  g.fillStyle='#211d27';g.fillRect(x,y-3,TS,3);g.fillStyle='#3a3542';g.fillRect(x,y-3,TS,.7);
  for(let i=0;i<5;i++){const bx=x+i*3.2,h=8+hr(tx,i,seedL)*3.5;
    g.fillStyle='#c9d0dc';g.beginPath();g.moveTo(bx,y-3);g.lineTo(bx+1.6,y-3-h);g.lineTo(bx+1.6,y-3);g.fill();
    g.fillStyle='#646b7a';g.beginPath();g.moveTo(bx+1.6,y-3-h);g.lineTo(bx+3.2,y-3);g.lineTo(bx+1.6,y-3);g.fill();
    g.fillStyle='#5a0e16';g.beginPath();g.moveTo(bx+1.1,y-3-h+2);g.lineTo(bx+1.6,y-3-h);g.lineTo(bx+2.1,y-3-h+2);g.fill()}
}

/* ---------- parallax backdrops ---------- */
function mk(w,h,f){const c=document.createElement('canvas');c.width=w*K;c.height=h*K;const g=c.getContext('2d');g.scale(K,K);f(g);return c}
const sky=mk(VW,VH,g=>{const gr=g.createLinearGradient(0,0,0,VH);gr.addColorStop(0,'#0a1117');gr.addColorStop(.55,'#060a0e');gr.addColorStop(1,'#05080c');g.fillStyle=gr;g.fillRect(0,0,VW,VH);
  for(let i=0;i<110;i++){g.fillStyle=`rgba(220,235,255,${rf(.15,.8)})`;g.beginPath();g.arc(rf(0,VW),rf(0,160),rf(.2,.7),0,6.283);g.fill()}
  const m=g.createRadialGradient(372,60,6,372,60,120);m.addColorStop(0,'rgba(170,180,180,.16)');m.addColorStop(1,'rgba(190,220,240,0)');g.fillStyle=m;g.fillRect(0,0,VW,VH);
  const mg=g.createRadialGradient(366,54,2,372,60,18);mg.addColorStop(0,'#bfc4c0');mg.addColorStop(1,'#7e8480');g.fillStyle=mg;g.beginPath();g.arc(372,60,18,0,6.283);g.fill();
  g.fillStyle='rgba(120,145,165,.35)';for(const[a,b,r]of[[365,55,3.5],[378,66,2.6],[376,50,1.8],[366,67,1.5]]){g.beginPath();g.arc(a,b,r,0,6.283);g.fill()}
  g.fillStyle='rgba(20,35,50,.5)';for(let i=0;i<5;i++){g.beginPath();g.ellipse(rf(0,VW),rf(70,140),rf(60,120),rf(5,10),0,0,6.283);g.fill()}});
const far=mk(640,VH,g=>{
  const col='#080b0e';g.fillStyle=col;
  for(let x=-20;x<640;x+=ri(55,95)){const w=ri(26,44),h=ri(90,170),y=VH-h;g.fillRect(x,y,w,h);for(let i=0;i<w;i+=7)g.fillRect(x+i,y-5,4.5,5);
    if(Math.random()<.55){g.beginPath();g.moveTo(x-4,y);g.lineTo(x+w/2,y-ri(24,44));g.lineTo(x+w+4,y);g.fill()}
    g.fillStyle='rgba(190,110,55,.35)';for(let i=0;i<3;i++)if(Math.random()<.5){const wx=x+rf(5,w-8),wy=y+rf(18,h-50);g.beginPath();g.moveTo(wx,wy+5);g.lineTo(wx,wy+1.5);g.arc(wx+1.2,wy+1.5,1.2,Math.PI,0);g.lineTo(wx+2.4,wy+5);g.fill()}
    g.fillStyle=col}
  g.fillRect(0,VH-72,640,72);for(let x=0;x<640;x+=11)g.fillRect(x,VH-78,6.5,6)});
const mid=mk(384,VH,g=>{
  const gr=g.createLinearGradient(0,30,0,VH);gr.addColorStop(0,'#161c23');gr.addColorStop(1,'#0c1015');g.fillStyle=gr;g.fillRect(0,30,384,VH);
  g.globalCompositeOperation='destination-out';
  for(let x=0;x<384;x+=128){g.beginPath();g.moveTo(x+30,VH);g.lineTo(x+30,112);g.arc(x+64,112,34,Math.PI,0);g.lineTo(x+98,VH);g.fill()}
  g.globalCompositeOperation='source-over';
  for(let x=0;x<384;x+=128){
    g.strokeStyle='#232b34';g.lineWidth=4;g.beginPath();g.arc(x+64,112,36,Math.PI,0);g.stroke();
    g.fillStyle='#232b34';g.fillRect(x+26,110,4.5,VH);g.fillRect(x+97.5,110,4.5,VH);
    g.fillStyle='#141b22';g.fillRect(x+108,30,10,VH);g.fillStyle='#1c242c';g.fillRect(x+108,30,2,VH);
    for(let y=44;y<VH;y+=13){g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x-12,y,22,.8);g.fillRect(x+118,y,10,.8)}
    g.strokeStyle='rgba(120,160,190,.25)';g.lineWidth=.6;g.beginPath();g.arc(x+64,112,34,Math.PI,0);g.stroke()}
  g.fillStyle='#161c23';g.fillRect(0,30,384,12);for(let x=0;x<384;x+=12)g.fillRect(x,22,8,8)});
const vig=mk(VW,VH,g=>{const gr=g.createRadialGradient(VW/2,VH/2,VH*.38,VW/2,VH/2,VW*.62);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(.6,'rgba(1,2,4,.16)');gr.addColorStop(1,'rgba(0,0,0,.62)');g.fillStyle=gr;g.fillRect(0,0,VW,VH)});
const grain=document.createElement('canvas');grain.width=grain.height=256;{const g=grain.getContext('2d'),d=g.createImageData(256,256);for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}g.putImageData(d,0,0);grain.px=d.data}
/* gritty colour grade: drain saturation, cool the shadows, add film grain */
/* the film look. Every blend mode here makes the graphics chip copy the whole picture first, so the fewer passes the better:
   the dimming is a plain see-through black, and in a run the grain and the floor's tint are one tile laid down once (biome.js) */
function gradeBase(){X.setTransform(1,0,0,1,0,0);X.globalCompositeOperation='saturation';X.fillStyle=`rgba(128,128,128,${depth>5?bio().sat:.34})`;X.fillRect(0,0,cv.width,cv.height);X.globalCompositeOperation='source-over';X.fillStyle='rgba(8,8,8,.11)';X.fillRect(0,0,cv.width,cv.height)}
function layTile(tile){const gx=ri(0,255),gy=ri(0,255);X.fillStyle=X.createPattern(tile,'repeat');X.setTransform(1,0,0,1,-gx,-gy);X.fillRect(gx,gy,cv.width,cv.height);X.setTransform(1,0,0,1,0,0)}
function grade(){gradeBase();X.globalCompositeOperation='overlay';X.globalAlpha=.07;layTile(grain);X.globalAlpha=1;X.globalCompositeOperation='source-over'}
/* the grain (overlay, 7%) and a floor's tint (soft light) worked out as one soft-light tile, matched at the usual brightness of a room */
let tintTile={k:'',c:null};
function grainTint(tint){if(tintTile.k===tint)return tintTile.c;
  const c=tintTile.c||document.createElement('canvas'),g=c.getContext('2d'),N=grain.width,m=tint.match(/[\d.]+/g).map(Number),A=m[3]??1,B=.25,lo=B*(1-B),hi=.25;/* hi: soft light's stronger pull above mid grey at brightness B */
  if(c.width!==N)c.width=c.height=N;const src=grain.px,d=g.createImageData(N,N),D=d.data;
  const T=[0,1,2].map(i=>{const t=m[i]/255,q=A*(2*t-1)*(t<=.5?lo:hi);return Uint8ClampedArray.from({length:256},(_,v)=>{const w=q+.07*(2*v/255-1)*B;return 255*(.5+w/(2*(w<0?lo:hi)))})});
  for(let i=0;i<D.length;i+=4){D[i]=T[0][src[i]];D[i+1]=T[1][src[i]];D[i+2]=T[2][src[i]];D[i+3]=255}
  g.putImageData(d,0,0);tintTile={k:tint,c};return c}
const fog=mk(512,80,g=>{for(let i=0;i<14;i++){const x=rf(0,512),y=rf(20,60),r=rf(30,70),gr=g.createRadialGradient(0,0,0,0,0,r);gr.addColorStop(0,'rgba(130,170,200,.10)');gr.addColorStop(1,'rgba(130,170,200,0)');g.fillStyle=gr;for(const o of[-512,0,512]){g.save();g.translate(x+o,y);g.fillRect(-r,-r,r*2,r*2);g.restore()}}/* the same picture side by side joins up; its top and bottom fade out, or puffs end in a straight line */
  const f=g.createLinearGradient(0,0,0,80);f.addColorStop(0,'rgba(0,0,0,0)');f.addColorStop(.3,'#000');f.addColorStop(.65,'#000');f.addColorStop(1,'rgba(0,0,0,0)');g.globalCompositeOperation='destination-in';g.fillStyle=f;g.fillRect(0,0,512,80)});
