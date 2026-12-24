/* Deepdelve: Drawing and HUD. */
/* =========================== drawing =========================== */
function crescent(g,cx,cy,r,a0,a1,th,al){
  const n=14;g.beginPath();
  for(let i=0;i<=n;i++){const a=lerp(a0,a1,i/n),f=i/n,R=r+th*f*.5;g.lineTo(cx+Math.sin(a)*R,cy+Math.cos(a)*R)}
  for(let i=n;i>=0;i--){const a=lerp(a0,a1,i/n),f=i/n,R=r-th*f*.5;g.lineTo(cx+Math.sin(a)*R,cy+Math.cos(a)*R)}
  g.closePath();g.fillStyle=`rgba(255,250,235,${al})`;g.fill();
}
function drawEnemy(g,e,al){
  const x=lerp(e.px,e.x,al)+e.w/2,y=lerp(e.py,e.y,al)+e.h;
  if(x<cam.x-60||x>cam.x+VW+60||e.hide)return;
  const tel=(e.st==='wind'||e.st==='draw'||/W$/.test(e.st))&&!e.dead&&!e.sleep;
  TINT=e._tint||null;let a=1;
  if(e._tint){}else if(e.flash>0&&(e.flash<=FEEL.hitFlash||e.flash%4>1))TINT='#ffffff';
  if(e.dead){if(e.dt<5)TINT='#ffffff';a=Math.max(0,1-e.dt/26)}
  else if(e.ash)TINT=e.ash>1?'#5a3a28':'#34302e';
  else if(teleOf(e)&&(tk>>2)%2&&e.t>8)TINT=teleOf(e)==='r'?'#ff8a7a':'#f4f2ff';
  a*=e.alpha??1;CUR_E=e;
  g.globalAlpha=a;
  if(!ET[e.k].fly&&!e._tint){g.globalAlpha=a*.45;g.fillStyle='#000';g.beginPath();g.ellipse(x,y,e.w*.6,1.6,0,0,6.283);g.fill();g.globalAlpha=a}
  g.save();g.translate(x,y);if(e.sq>0){const q=e.sq;g.translate((e.sqd||0)*q*1.6,0);g.scale(1+q*.2,1-q*.16)}
  if(e.yo){g.beginPath();g.rect(-90,-140,180,140);g.clip();g.translate(0,e.yo)}
  if(e.k==='rat')drawRat(g,e,al);
  else if(e.k==='vermin')drawVermin(g,e,al);
  else if(e.k==='wraith')drawWraith(g,e,al);
  else if(e.k==='hound')drawHound(g,e,al);
  else if(e.k==='bat')drawBat(g,e,al);
  else if(DRAW[e.k])DRAW[e.k](g,e,al);
  else{const P=enemyPose(e,al);if(P.dead){g.rotate(-P.dead*1.45*e.face)}g.scale(e.face,1);drawRig(g,RIG[e.k],P)}
  g.restore();TINT=null;g.globalAlpha=1;if(e._tint)return;
  drawTele(g,e,x,y);drawStag(g,e,x,y);
  if(e.guard>0&&!e.dead){const q=Math.min(1,e.guard/20),cy=y-e.h/2,r=Math.max(e.w,e.h)*.75+Math.sin(tk*.4);g.save();g.globalCompositeOperation='lighter';g.strokeStyle=`rgba(210,222,240,${.45*q})`;g.lineWidth=1.3;g.beginPath();g.arc(x,cy,r,0,6.283);g.stroke();g.strokeStyle=`rgba(255,255,255,${.6*q})`;g.lineWidth=.5;g.beginPath();g.arc(x,cy,r+2.4,tk*.08,tk*.08+2);g.arc(x,cy,r+2.4,tk*.08+3.1,tk*.08+5.1);g.stroke();g.restore()}
  if(e.alert>0&&!e.dead){const q=e.alert/36;g.font='700 12px Rubik,sans-serif';g.textAlign='center';g.lineWidth=2.6;g.strokeStyle='#07050a';const yy=y-e.h-(e.el?17:8)-Math.max(0,(e.alert-28)*.8);g.strokeText('!',x,yy);g.fillStyle='#c98a2a';g.fillText('!',x,yy)}
  if(!e.dead&&e.hp<e.max&&!ET[e.k].isBoss&&SET.hpbars!==false&&!(tk-e.hbT<FEEL.hpBarShow)/* readable.js draws the bar of a foe just hit */){const w=Math.max(14,e.w+6);g.fillStyle='#07050a';g.fillRect(x-w/2-.8,y-e.h-6.8,w+1.6,3.2);g.fillStyle='#9e2a36';g.fillRect(x-w/2,y-e.h-6,w*e.hp/e.max,1.6)}
  if(e.dot&&!e.dead){g.fillStyle=e.dot.c;g.beginPath();g.arc(x+e.w/2+3,y-e.h-4.4,1.2,0,6.283);g.fill()}
}
function drawRat(g,e,al){
  const f=e.face,m=Math.abs(e.vx)>.2,s=m?Math.sin((tk+al+e.ph)*.55):0;g.scale(f,1);
  g.strokeStyle=OUT;g.lineWidth=1.8;g.lineCap='round';g.beginPath();g.moveTo(-5.5,-3.5);g.quadraticCurveTo(-10,-2+Math.sin(tk*.2)*2,-14,-4+Math.sin(tk*.2+1)*2);g.stroke();g.strokeStyle=C('#8a6066');g.lineWidth=.9;g.stroke();
  for(const[lx,ph]of[[-3,0],[3,Math.PI]]){limb(g,[[lx,-2],[lx+Math.sin(s*2+ph)*1.6,0]],1,'#7a5a60')}
  el(g,-.5,-4.2,6.4,3.6);shape(g,lg(g,0,-8,0,0,'#5e5660','#3a343c'));
  el(g,5.4,-4.6,3.2,2.5,.15);shape(g,lg(g,0,-7,0,-2,'#5e5660','#463e48'),1);
  el(g,8.4,-4,.9,.8);g.fillStyle=C('#9a6a70');g.fill();
  el(g,3.8,-7,1.6,1.6);shape(g,C('#8a6066'),.9);
  if(!TINT){g.fillStyle='#ff3b3b';g.beginPath();g.arc(6.3,-5.2,.7,0,6.283);g.fill()}
}
function drawWraith(g,e,al){
  const f=e.face,fl=Math.sin((tk+al+e.ph)/14)*2,sw=e.st==='swoop',wd=e.st==='wind';g.scale(f,1);g.translate(0,fl);
  g.globalAlpha*=.9;
  g.beginPath();g.moveTo(0,-23);g.bezierCurveTo(7,-23,7,-12,8,-6);
  for(let i=0;i<=6;i++){const x=8-i*16/6,y=-2+Math.sin(tk*.18+i*1.3)*2.2+(i%2?-2:0);g.lineTo(x,y)}
  g.bezierCurveTo(-7,-12,-6,-23,0,-23);
  if(TINT)g.fillStyle=TINT;else{const gr=g.createLinearGradient(0,-23,0,0);gr.addColorStop(0,'rgba(70,110,120,.9)');gr.addColorStop(.6,'rgba(26,48,56,.8)');gr.addColorStop(1,'rgba(29,74,90,.15)');g.fillStyle=gr}
  g.fill();g.strokeStyle='rgba(10,7,16,.6)';g.lineWidth=1;g.stroke();
  el(g,1.6,-17.4,3.6,4.2);g.fillStyle=C('#07060c');g.fill();
  const reach=sw?5:wd?-2:1;
  g.strokeStyle=C('#5a8088');g.lineWidth=1.1;g.lineCap='round';g.beginPath();g.moveTo(4,-11);g.quadraticCurveTo(8+reach,-10,10+reach*1.6,-7+(wd?-4:0));g.moveTo(10+reach*1.6,-7+(wd?-4:0));g.lineTo(11.4+reach*1.6,-8+(wd?-4:0));g.stroke();
  if(!TINT){g.globalCompositeOperation='lighter';g.fillStyle='#e8fbff';g.beginPath();g.arc(3,-17.6,.7,0,6.283);g.arc(.6,-17.6,.6,0,6.283);g.fill();
    const gr=g.createRadialGradient(1.8,-17.6,0,1.8,-17.6,6);gr.addColorStop(0,'rgba(150,240,255,.5)');gr.addColorStop(1,'rgba(150,240,255,0)');g.fillStyle=gr;g.fillRect(-4,-24,12,12);g.globalCompositeOperation='source-over'}
}
function flame(g,x,y,w,h,sway,c){g.beginPath();g.moveTo(x-w/2,y);g.bezierCurveTo(x-w/2,y-h*.45,x+sway*.6,y-h*.6,x+sway,y-h);g.bezierCurveTo(x+sway*.4,y-h*.55,x+w/2,y-h*.45,x+w/2,y);g.quadraticCurveTo(x,y+w*.45,x-w/2,y);g.fillStyle=c;g.fill()}
function drawItem(g,k,x,y){
  if(k==='flask'){el(g,x+5,y+6.5,3.6,3.8);shape(g,lg(g,x,y+3,x+10,y+10,'#ff6a7e','#a01d2e'),1);g.fillStyle='#ffb0b8';g.fillRect(x+3.4,y+4.6,1,2);g.beginPath();g.rect(x+3.8,y+.6,2.4,2.4);shape(g,'#a86f3a',.8)}
  if(k==='weapon'){g.save();g.translate(x+5,y+5);g.rotate(-.8);if(fam(pl)==='knight')sword(g,9,1.5);else if(fam(pl)==='ranger')bow(g,5,0,'#4e3a26',false);else if(fam(pl)==='cave')club(g,CWT[pl.wep|0],.6);else{g.scale(.6,.6);staff(g,0)}g.restore()}
  if(k==='armor'){g.beginPath();g.moveTo(x,y+1);g.lineTo(x+10,y+1);g.lineTo(x+9.4,y+6);g.quadraticCurveTo(x+5,y+11,x+.6,y+6);g.closePath();shape(g,lg(g,x,y,x+10,y,'#eef2f8','#6c717b'),1);g.fillStyle='#c4303b';g.fillRect(x+4.2,y+2,1.6,6)}
  if(k==='heart'){g.beginPath();g.moveTo(x+5,y+9.4);g.bezierCurveTo(x-2,y+4,x+1,y-1,x+5,y+3);g.bezierCurveTo(x+9,y-1,x+12,y+4,x+5,y+9.4);shape(g,lg(g,x,y,x,y+10,'#ff6a7e','#a01d2e'),1)}
  if(k==='amulet'){g.strokeStyle='#c9a24a';g.lineWidth=.8;g.beginPath();g.arc(x+5,y+2.6,3.6,Math.PI,0);g.stroke();g.beginPath();g.moveTo(x+5,y+3.6);g.lineTo(x+8,y+7);g.lineTo(x+5,y+10.4);g.lineTo(x+2,y+7);g.closePath();shape(g,lg(g,x,y+4,x+10,y+10,'#ffd0e8','#ff4fa3','#a01d6a'),1)}
}

function render(al){
  X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.globalCompositeOperation='source-over';X.imageSmoothingEnabled=true;
  if(!pl){X.drawImage(sky,0,0);drawPar(far,tk*.3,10);drawPar(mid,tk*.6,40);X.drawImage(vig,0,0);return}
  const sx=shake?rf(-shake,shake):0,sy=shake?rf(-shake,shake):0;
  const ox=Math.round((lerp(cam.px,cam.x,al)+sx+kick.x)*K)/K,oy=Math.round((lerp(cam.py,cam.y,al)+sy+kick.y)*K)/K;
  drawBack(ox,oy);
  const g=X;g.setTransform(K,0,0,K,-ox*K,-oy*K);
  // level chunks
  const c0=Math.floor(ox/(CH*TS)),c1=Math.floor((ox+VW)/(CH*TS));
  for(let ci=c0;ci<=c1;ci++)if(ci>=0&&ci*CH<LW)g.drawImage(chunk(ci),ci*CH*TS,0,CH*TS,LH*TS);
  for(const[k,c]of chunks)if(k<c0-2||k>c1+2){c.width=c.height=0;chunks.delete(k)}
  chunkAhead(c0,c1);
  // torches
  const FC=depth>5&&bio().flame||['#d8462a','#ff9a36','#ffe9a0'];
  for(const t of torches){if(t.x<ox-20||t.x>ox+VW+20)continue;if(typeof drawLampX==='function'&&drawLampX(g,t,al))continue;/* floors 17-50 have their own lights (deepart.js) */
    g.fillStyle='#211d27';g.fillRect(t.x-.7,t.y+1,1.4,8);g.beginPath();g.moveTo(t.x-3,t.y+9);g.lineTo(t.x+3,t.y+9);g.lineTo(t.x+2,t.y+10.5);g.lineTo(t.x-2,t.y+10.5);g.fill();
    g.beginPath();g.moveTo(t.x-2.6,t.y-1);g.lineTo(t.x+2.6,t.y-1);g.lineTo(t.x+1.6,t.y+2);g.lineTo(t.x-1.6,t.y+2);g.closePath();shape(g,'#4a3220',.8);
    const fl=tk+al,s1=Math.sin(fl*.21+t.ph)*1.6,h=1+Math.sin(fl*.33+t.ph)*.12;
    flame(g,t.x,t.y-1,5,10*h,s1,FC[0]);flame(g,t.x,t.y-1,3.6,7.6*h,s1*.8,FC[1]);flame(g,t.x,t.y-1.4,2,4.6*h,s1*.5,FC[2])}
  drawArena(g,al);drawHazards(g,al);
  // door
  if(door){const x=door.x,y=door.y;
    g.beginPath();g.moveTo(x-5,y+46);g.lineTo(x-5,y+12);g.arc(x+16,y+12,21,Math.PI,0);g.lineTo(x+37,y+46);g.closePath();shape(g,lg(g,0,y-9,0,y+46,'#8a83a0','#3e3848'),1.4);
    g.beginPath();g.moveTo(x,y+46);g.lineTo(x,y+12);g.arc(x+16,y+12,16,Math.PI,0);g.lineTo(x+32,y+46);g.closePath();g.fillStyle=lg(g,0,y,0,y+46,'#0d1c2a','#05080c');g.fill();
    for(let i=0;i<7;i++){const a=Math.PI+i*Math.PI/6;g.strokeStyle='rgba(0,0,0,.5)';g.lineWidth=.6;g.beginPath();g.moveTo(x+16+Math.cos(a)*16,y+12+Math.sin(a)*16);g.lineTo(x+16+Math.cos(a)*21,y+12+Math.sin(a)*21);g.stroke()}
    const pu=.55+Math.sin((tk+al)/20)*.3;g.strokeStyle=`rgba(127,211,255,${pu})`;g.lineWidth=1.2;g.beginPath();g.moveTo(x+16,y+14);g.lineTo(x+16,y+30);g.moveTo(x+10,y+20);g.lineTo(x+22,y+20);g.moveTo(x+11,y+27);g.lineTo(x+16,y+30);g.lineTo(x+21,y+27);g.stroke();
    if(tk%6===0&&door.tk!==tk&&(door.tk=tk))parts.push({x:x+rf(4,28),y:y+44,vx:0,vy:-rf(.3,.7),g:0,life:60,max:60,c:'#7fd3ff',s:.8,glow:1,fric:1})}
  // chests
  for(const d of decals){if(d.x<ox-6||d.x>ox+VW+6)continue;g.globalAlpha=d.a;g.fillStyle=d.c;g.beginPath();g.ellipse(d.x,d.y,d.rx,d.ry,0,0,6.283);g.fill()}g.globalAlpha=1;
  for(const c of chests){if(c.wall||c.x<ox-20||c.x>ox+VW)continue;const x=c.x,y=c.y;
    g.beginPath();g.rect(x,y+3,16,8);shape(g,lg(g,0,y+3,0,y+11,'#8a6236','#4a3018'),1.2);
    g.fillStyle='#a8843e';g.fillRect(x,y+5,16,1);g.fillRect(x+7,y+3,2,8);
    g.save();g.translate(x,y+3);if(c.open)g.rotate(-Math.min(1,c.open/10)*1.9),c.open<10&&c.open++;
    g.beginPath();g.moveTo(0,0);g.lineTo(0,-2.4);g.quadraticCurveTo(8,-5.4,16,-2.4);g.lineTo(16,0);g.closePath();shape(g,lg(g,0,-5,0,0,'#b08048','#6a4826'),1.2);
    g.fillStyle='#a8843e';g.fillRect(7,-3.6,2,3.6);g.restore();
    if(!c.open&&(tk>>4)%6===0){g.fillStyle='#fff6c8';g.beginPath();g.arc(x+3,y+1,.8,0,6.283);g.fill()}}
  for(const it of pickups){const y=it.y+Math.sin((it.t+al)/12)*2;drawItem(g,it.k,it.x,y,it)}
  for(const c of coins){const x=lerp(c.px,c.x,al),y=lerp(c.py,c.y,al),w=(Math.abs(Math.cos(c.sp))*2+.4)*((c.v||1)>20?1.7:(c.v||1)>4?1.35:(c.v||1)>1?1.15:1);el(g,x,y,w,2.2*((c.v||1)>20?1.7:(c.v||1)>4?1.35:1));shape(g,(c.v||1)>1?'#e8c85a':'#c9a24a',.8)}
  // enemies
  for(const e of enemies)drawEnemy(g,e,al);CUR_E=null;
  drawIntroFx(g);
  // lock-on brackets on the foe the drawn arrow will seek
  if(fam(pl)==='ranger'&&pl.state==='atk'&&!pl.shot&&pl.lock){const e=enemies.find(q=>q.id===pl.lock);if(e&&!e.dead){const x=lerp(e.px,e.x,al),y=lerp(e.py,e.y,al),m=3,pd=3+Math.sin(tk*.3)*.6,L=x-pd,R=x+e.w+pd,T=y-pd,B=y+e.h+pd;
    g.strokeStyle='rgba(255,95,75,.95)';g.lineWidth=.8;g.beginPath();g.moveTo(L,T+m);g.lineTo(L,T);g.lineTo(L+m,T);g.moveTo(R-m,T);g.lineTo(R,T);g.lineTo(R,T+m);g.moveTo(L,B-m);g.lineTo(L,B);g.lineTo(L+m,B);g.moveTo(R-m,B);g.lineTo(R,B);g.lineTo(R,B-m);g.stroke()}}
  // projectiles
  for(const a of proj){
    if(a.k==='arrow'||a.k==='parrow'){const ang=Math.atan2(a.vy||0,a.vx);g.save();g.translate(a.x+(a.vx>0?a.w:0),a.y+a.h/2);g.rotate(ang);g.globalAlpha=a.stuck?Math.min(1,a.life/20):1;
      if(a.wp===2){g.fillStyle='#a8a29a';g.strokeStyle='#14100c';g.lineWidth=.6;g.beginPath();g.arc(0,0,1.9,0,6.283);g.fill();g.stroke();g.restore();g.globalAlpha=1;continue}/* a sling's stone */
      if(a.wp===1){g.strokeStyle='#7a5630';g.lineWidth=1.5;g.beginPath();g.moveTo(-19,0);g.lineTo(0,0);g.stroke();g.fillStyle='#dfe8f0';g.beginPath();g.moveTo(-1,-2);g.lineTo(5.5,0);g.lineTo(-1,2);g.fill();g.restore();g.globalAlpha=1;continue}/* a javelin */
      g.strokeStyle=a.own?'#e8d8b0':'#b9ab88';g.lineWidth=.9;g.beginPath();g.moveTo(-10,0);g.lineTo(0,0);g.stroke();
      g.fillStyle='#cfd6e0';g.beginPath();g.moveTo(0,-1.4);g.lineTo(2.6,0);g.lineTo(0,1.4);g.fill();g.fillStyle=a.own?'#c4303b':'#6b6478';g.beginPath();g.moveTo(-10,0);g.lineTo(-12,-1.6);g.lineTo(-8.6,0);g.lineTo(-12,1.6);g.fill();g.restore();g.globalAlpha=1}
    else if(a.k==='bolt'){g.globalCompositeOperation='lighter';const gr=g.createRadialGradient(a.x+3,a.y+3,0,a.x+3,a.y+3,9);gr.addColorStop(0,a.soul?'rgba(230,255,235,1)':'rgba(255,250,220,1)');gr.addColorStop(.3,a.soul?'rgba(110,255,150,.9)':'rgba(255,170,70,.9)');gr.addColorStop(1,a.soul?'rgba(20,190,80,0)':'rgba(255,80,20,0)');g.fillStyle=gr;g.beginPath();g.arc(a.x+3,a.y+3,9,0,6.283);g.fill();g.globalCompositeOperation='source-over'}
    else if(a.k==='bone'||a.k==='hook')drawBossProj(g,a,al);
    else if(a.dust){g.fillStyle='rgba(120,112,128,.75)';for(let i=0;i<4;i++){const r=2.4+Math.sin(tk*.4+i*1.7)*.8;g.beginPath();g.arc(a.x+1+i*2.6,a.y+a.h-r-i%2*3,r,0,6.283);g.fill()}g.fillStyle='rgba(200,190,170,.6)';g.fillRect(a.x,a.y+a.h-1.2,a.w,1.2)}
    else{const fl=tk+al;for(let i=0;i<3;i++)flame(g,a.x+2+i*3,a.y+a.h,4,10+Math.sin(fl*.5+i*2)*3,Math.sin(fl*.3+i)*1.4,i===1?'#ffe9a0':'#ff8a3a')}}
  // ghosts
  for(const gh of ghosts){g.save();g.globalAlpha=gh.life/14*.45;TINT=gh.c;g.translate(gh.x+5,gh.y+pl.h);g.scale(gh.face,1);if(gh.P.rot){g.translate(0,-9);g.rotate(gh.P.rot);g.translate(0,9)}drawRig(g,RIG[gh.cls||pl.cls],gh.P);TINT=null;g.restore()}
  g.globalAlpha=1;
  // heroes: every hero in co-op (others first, the viewed hero on top), just pl in single-player
  let px,py;{const me=pl;for(const q of PLAYERS.length?PLAYERS.filter(q=>!q.gone&&q!==me).concat(me):[me]){pl=q;const r=drawPl(g,al);if(q===me){px=r[0];py=r[1]}}pl=me}
  // blast rings
  for(const r of rings){if(r.t<0)continue;const q=r.t/18;g.strokeStyle=`rgba(${r.c},${(1-q)*.8})`;g.lineWidth=3*(1-q)+.5;g.beginPath();g.arc(r.x,r.y,r.r*eOut(q),0,6.283);g.stroke()}
  drawFxq(g);
  // particles
  for(const q of parts){if(q.x<ox-5||q.x>ox+VW+5||q.y<oy-5||q.y>oy+VH+5)continue;
    g.globalCompositeOperation=q.glow?'lighter':'source-over';g.globalAlpha=Math.min(1,q.life/q.max*1.6);
    if(q.streak){g.strokeStyle=q.c;g.lineWidth=q.s*.8;g.beginPath();g.moveTo(q.x,q.y);g.lineTo(q.x-q.vx*2.2,q.y-q.vy*2.2);g.stroke()}
    else{g.fillStyle=q.c;g.fillRect(q.x-q.s/2,q.y-q.s/2,q.s,q.s)}}
  g.globalAlpha=1;g.globalCompositeOperation='source-over';
  // lighting
  LX.globalCompositeOperation='source-over';LX.clearRect(0,0,VW,VH);LX.fillStyle=`rgba(4,5,8,${bio().dark??.38})`;LX.fillRect(0,0,VW,VH);
  LX.globalCompositeOperation='destination-out';
  const hole=(x,y,rad,s)=>{if(x+rad<0||x-rad>VW||y+rad<0||y-rad>VH)return;const gr=LX.createRadialGradient(x,y,0,x,y,rad);gr.addColorStop(0,`rgba(0,0,0,${s})`);gr.addColorStop(1,'rgba(0,0,0,0)');LX.fillStyle=gr;LX.fillRect(x-rad,y-rad,rad*2,rad*2)};
  hole(px-ox,py-oy-12,132,.92);for(const q of PLAYERS)if(q!==pl&&!q.gone)hole(q.x+5-ox,q.y+q.h-oy-12,112,.86);
  const lights=[];
  for(const t of torches){const x=t.x-ox,y=t.y-oy-5;if(x>-90&&x<VW+90){const fl=1+Math.sin((tk+al)*.19+t.ph)*.05+Math.sin((tk+al)*.47+t.ph)*.03;hole(x,y,100*fl,.9);lights.push([x,y,fl])}}
  if(door)hole(door.x-ox+16,door.y-oy+22,72,.7);
  if(boss&&!boss.dead)hole(boss.x+boss.w/2-ox,boss.y+12-oy,64,.5);
  for(const a of proj)if((a.k==='wave'&&!a.dust)||a.k==='bolt')hole(a.x-ox,a.y-oy,48,.7);
  if(ARN){for(const c of ARN.candles)if(c.lit)hole(c.x-ox,ARN.fy*TS-12-oy,46,.75);if(bi||(boss&&!boss.dead&&boss.aggro))hole(boss.x+boss.w/2-ox,boss.y+boss.h/2-oy,96,.45)}
  hazLights(hole,ox,oy);
  for(const r of rings)if(r.t>=0)hole(r.x-ox,r.y-oy,r.r*1.4,.8*(1-r.t/18));
  X.setTransform(1,0,0,1,0,0);X.drawImage(lc,0,0,VW*K,VH*K);
  X.setTransform(K,0,0,K,0,0);X.globalCompositeOperation='lighter';
  const glow=(x,y,rad,c,a)=>{if(x+rad<0||x-rad>VW||y+rad<0||y-rad>VH)return;const gr=X.createRadialGradient(x,y,0,x,y,rad);gr.addColorStop(0,`rgba(${c},${a})`);gr.addColorStop(1,`rgba(${c},0)`);X.fillStyle=gr;X.fillRect(x-rad,y-rad,rad*2,rad*2)};
  for(const[x,y,fl]of lights)glow(x,y,60*fl,depth>5&&bio().torch||'255,120,50',.2);
  glow(px-ox,py-oy-12,70,'255,170,100',.07);
  if(fam(pl)==='pyro')glow(px-ox+pl.face*8,py-oy-16,40,pl.cls==='necro'?'60,230,120':'255,130,50',.12);
  if(door)glow(door.x-ox+16,door.y-oy+22,48,'110,200,255',.18);
  for(const it of pickups)glow(it.x+5-ox,it.y+5-oy,26,it.k==='amulet'?'255,79,163':'255,220,120',.3);
  for(const a of proj)if((a.k==='wave'&&!a.dust)||a.k==='bolt')glow(a.x+5-ox,a.y+5-oy,30,a.soul?'60,230,120':'255,130,50',.35);
  for(const a of proj)if(a.k==='bone')glow(a.x+3-ox,a.y+3-oy,16,'90,240,130',.3);
  if(ARN)for(const c of ARN.candles)if(c.lit)glow(c.x-ox,ARN.fy*TS-14-oy,34,'90,240,130',.22);
  if(boss&&!boss.dead&&boss.k==='abbot'&&(boss.alpha??1)>.3)glow(boss.x+boss.w/2-ox,boss.y+8-oy,40,'90,240,130',.16);
  if(boss&&!boss.dead&&boss.hp<boss.max*DIF.rage)glow(boss.x+11-ox,boss.y+14-oy,44,'255,120,40',.18);
  X.globalCompositeOperation='source-over';
  // fog band
  X.globalAlpha=.9;drawPar(fog,ox*1.1+tk*.15,VH-90-oy*.05);X.globalAlpha=1;
  grade();
  // numbers
  X.setTransform(K,0,0,K,-ox*K,-oy*K);X.textAlign='center';X.lineJoin='round';
  {const many=texts.length>12;let sz='';X.lineWidth=2.6;X.strokeStyle='#07050a';
  for(const t of texts){if(t.x<ox-150||t.x>ox+VW+150)continue;const pop=t.life>40&&t.life<=46?1+(t.life-40)*.07:1;X.globalAlpha=Math.min(1,t.life/14);
    const f=`700 ${Math.round(8*t.sc*pop*2)/2}px Rubik,sans-serif`;if(f!==sz){X.font=f;sz=f}   /* few distinct sizes: changing the font is the slow part */
    if(!many||t.sc>1.2)X.strokeText(t.s,t.x,t.y);X.fillStyle=t.c;X.fillText(t.s,t.x,t.y)}}
  X.globalAlpha=1;
  X.setTransform(1,0,0,1,0,0);
  X.drawImage(vig,0,0);
  drawEdgeWarn();drawReticle();
  drawCinema();
  drawDefence();
  if(fade>0){X.fillStyle=`rgba(2,3,5,${fade})`;X.fillRect(0,0,cv.width,cv.height)}
  if(paused){X.fillStyle='rgba(2,3,5,.6)';X.fillRect(0,0,cv.width,cv.height);}
}
/* one hero, drawn as pl (render swaps pl for each hero in co-op) */
function drawPl(g,al){
  const px=lerp(pl.px,pl.x,al)+5,py=lerp(pl.py,pl.y,al)+pl.h;
  g.globalAlpha=.45;g.fillStyle='#000';g.beginPath();g.ellipse(px,py,6,1.6,0,0,6.283);g.fill();g.globalAlpha=1;
  const P=heroPose(pl,al);
  if(!(pl.inv>0&&pl.state!=='dead'&&pl.state!=='roll'&&(tk>>2)%2)){
    if(pl.state==='hurt'&&pl.t<4)TINT='#ffffff';
    g.save();g.translate(px,py);if(pl.invis>0)g.globalAlpha=.4+Math.sin(tk*.25)*.05;const J=drawHero(g,pl,P,-(pl.x+5),-(pl.y+pl.h));
    // sword trail for the knight
    if((fam(pl)==='knight'||fam(pl)==='cave')&&pl.state==='atk'){const s=(fam(pl)==='cave'?CSW:KSW)[pl.ci],t=pl.t+al;if(t>=s.w&&t<s.w+s.a+5){const q=clamp((t-s.w)/s.a,0,1),fadeQ=t>s.w+s.a?1-(t-s.w-s.a)/5:1;
      g.scale(pl.face,1);const cur=lerp(s.A[2],s.B[2],eOut(q));const th=pl.aimA||0;if(whipOut(pl))lashTrail(g,J.sF[0],J.sF[1],s.reach+pl.wep,lerp(s.A[2],cur,.15)-th,cur-th,q,fadeQ);else crescent(g,J.sF[0],J.sF[1],15+(s.big?3:0)+pl.wep*.5,lerp(s.A[2],cur,.15)-th,cur-th,s.big?7:5,.85*fadeQ)}}
    // dagger smear for the rogue
    if(fam(pl)==='rogue'&&pl.state==='atk'&&pl.alt!=='knives'){const sw=curRSW(pl),t=pl.t+al;if(t>=sw.w&&t<sw.w+sw.a+3){const q=clamp((t-sw.w)/sw.a,0,1),fq=t>sw.w+sw.a?1-(t-sw.w-sw.a)/3:1,th=pl.aimA||0,L=(sw.reach+pl.wep*.6)*(.55+.45*eOut(q));g.save();g.scale(pl.face,1);g.globalCompositeOperation='lighter';
      for(const yo of sw.big?[-3,2]:[sw.hand?-1:-2]){const y0=-14+yo,x1=3+L*Math.cos(th),y1=y0+L*Math.sin(th);const gr=g.createLinearGradient(3,y0,x1,y1);gr.addColorStop(0,'rgba(220,225,240,0)');gr.addColorStop(1,"rgba(240,244,255,"+(.8*fq)+")");g.fillStyle=gr;g.beginPath();g.moveTo(3,y0-.4);g.lineTo(x1,y1-(sw.big?1.6:1));g.lineTo(x1+2*Math.cos(th),y1+2*Math.sin(th));g.lineTo(x1,y1+(sw.big?1.6:1));g.lineTo(3,y0+.4);g.closePath();g.fill()}g.restore()}}
    // charge meter around the bow hand
    if(fam(pl)==='ranger'&&pl.state==='atk'&&!pl.shot&&pl.t>7){const q=clamp((pl.t+al-7)/((altAs(pl)==='xbow'?20:CHG)-7),0,1),hx=J.hF[0],hy=J.hF[1];g.save();g.scale(pl.face,1);g.globalCompositeOperation='lighter';
      g.strokeStyle=q>=1?'rgba(255,215,140,.95)':'rgba(190,180,160,.55)';g.lineWidth=q>=1?1.2:.8;g.beginPath();g.arc(hx,hy,7,-Math.PI/2,-Math.PI/2+q*6.283);g.stroke();
      if(q>=1){const gr=g.createRadialGradient(hx,hy,0,hx,hy,9);gr.addColorStop(0,'rgba(255,225,150,.55)');gr.addColorStop(1,'rgba(255,225,150,0)');g.fillStyle=gr;g.fillRect(hx-9,hy-9,18,18)}g.restore()}
    g.restore();TINT=null;
  }
  drawCharge(g,px,py);drawSelf(g,px,py);
  // Rage: one ember over the Caveman's head for each point
  if(fam(pl)==='cave'&&pl.rage>0&&pl.state!=='dead'){g.save();g.globalCompositeOperation='lighter';for(let i=0;i<pl.rage;i++){g.fillStyle=pl.rage>=CAVE.rageMax?'rgba(255,110,50,.95)':'rgba(255,160,90,.75)';g.beginPath();g.arc(px+(i-(pl.rage-1)/2)*3.6,py-37,1.1,0,6.283);g.fill()}g.restore()}
  // whirlwind ring
  if(pl.state==='spin'){const t=pl.t+al;g.save();g.translate(px,py-13);if(whipOut(pl))lashRing(g,t);else for(let i=0;i<3;i++){const a=t*.5+i*2.09;g.strokeStyle=`rgba(240,245,255,${.55-i*.12})`;g.lineWidth=3-i*.7;g.beginPath();g.ellipse(0,0,30,11,0,a,a+2.2);g.stroke()}g.restore()}
  if(PLAYERS.length)drawPMark(g,px,py,al);
  return[px,py];
}
function drawPMark(){}
/* crosshair for ranged heroes; fills with the bow's charge */
let curStyle='';
function drawReticle(){
  const show=mode==='play'&&pl&&fam(pl)!=='knight'&&mouse.on&&!paused&&!treeOpen,cs=show?'none':'';
  if(cs!==curStyle){cv.style.cursor=cs;curStyle=cs}
  if(!show)return;
  const x=mouse.sx*K,y=mouse.sy*K,r=6*K,ch=fam(pl)==='ranger'&&pl.state==='atk'&&!pl.shot,q=ch?clamp((pl.t-7)/((altAs(pl)==='xbow'?20:CHG)-7),0,1):0,full=ch&&q>=1;
  X.setTransform(1,0,0,1,0,0);X.lineCap='round';
  X.strokeStyle='rgba(0,0,0,.6)';X.lineWidth=K*1.6;X.beginPath();X.arc(x,y,r,0,6.283);X.stroke();
  X.strokeStyle=full?'#ffd890':'rgba(230,222,205,.85)';X.lineWidth=K*.6;X.beginPath();X.arc(x,y,r,0,6.283);X.stroke();
  for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){X.beginPath();X.moveTo(x+a*r*.55,y+b*r*.55);X.lineTo(x+a*r*1.45,y+b*r*1.45);X.stroke()}
  if(ch&&pl.t>7){X.strokeStyle=full?'#ffd890':'#c9a24a';X.lineWidth=K*1.1;X.beginPath();X.arc(x,y,r+K*2.2,-Math.PI/2,-Math.PI/2+q*6.283);X.stroke()}
  X.fillStyle=full?'#ffd890':'rgba(230,222,205,.9)';X.beginPath();X.arc(x,y,K*.6,0,6.283);X.fill();
}
function drawBack(ox,oy){
  X.drawImage(sky,0,0);drawPar(far,ox*.15,-oy*.08+10);drawPar(mid,ox*.45,-oy*.25+30);
  X.globalCompositeOperation='lighter';
  for(let i=0;i<4;i++){const bx=(((i*150-ox*.45)%600)+600)%600-80;X.fillStyle=`rgba(140,190,230,${.035+Math.sin(tk/90+i)*.012})`;X.beginPath();X.moveTo(bx*K,0);X.lineTo((bx+40)*K,0);X.lineTo((bx+150)*K,VH*K);X.lineTo((bx+90)*K,VH*K);X.fill()}
  X.globalCompositeOperation='source-over';
}
function drawPar(img,off,y){const w=img.width/K;let x=-((((off)%w)+w)%w);X.setTransform(1,0,0,1,0,0);for(;x<VW;x+=w)X.drawImage(img,Math.round(x*K),Math.round(y*K))}

/* ---------- HUD ---------- */
let hudKey='';
function hud(){
  if(!pl)return;
  const sc=pl.scd>0?Math.ceil(pl.scd/60):0;
  const k=[inputMode,kp('O'),kp('S'),pl.hp,pl.max,pl.pot,pl.potMax,pl.gold,depth,pl.wep,pl.st.armor,boss&&boss.hp,pl.xp,pl.lvl,pl.pts,sc,Math.ceil(pl.rcd/6)].join();
  if(k===hudKey)return;hudKey=k;
  const w=100*pl.hp/pl.max+'%';$('hpFill').style.width=w;$('hpGhost').style.width=w;
  $('hpTxt').textContent=`${Math.max(0,pl.hp)} / ${pl.max}`;
  $('xpFill').style.width=100*pl.xp/need(pl.lvl)+'%';
  $('lvlT').textContent='Lv '+pl.lvl;$('flasks').textContent=`Flask ${pl.pot}/${pl.potMax}`;$('goldT').textContent=`Gold ${pl.gold}`;$('floorT').textContent=daily?`Daily run, floor ${depth} of ${FINAL}`:`Floor ${depth} of ${FINAL}`;
  {const rc=pl.rcd;$('rl').classList.toggle('cd',rc>0);$('rlName').textContent=rc>0?'Roll '+(rc/60).toFixed(1)+'s':'Roll ready'+kx(kp('O'));$('rlFill').style.width=(rc>0?100*(1-rc/pl.st.rollCd):100)+'%'}
  $('spName').textContent=CLS[pl.cls].special+(sc?' '+sc+'s':' ready'+kx(kp('S')));$('spFill').style.width=(sc?100*(1-pl.scd/pl.st.spCd):100)+'%';
  $('pts').hidden=!pl.pts;$('pts').textContent=`${pl.pts} skill point${pl.pts>1?'s':''}${onTouch()?', tap here':kx(kp('T'))}`;
  $('iGear').hidden=false;$('iWep').textContent=CLS[pl.cls].weps[pl.wep];$('iDmg').textContent=Math.round(baseDmg());$('iDef').textContent=pl.st.armor;
  $('iBest').textContent=best?`Deepest floor reached: ${best}.`:'';
  updBossBar();
}
