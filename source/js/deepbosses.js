/* Deepdelve: the lords of the Deeps (floors 6 to 15; floor 16 is in blacksun.js). One shared fight loop (walk, wind up, strike, rest) driven by a
   table of moves per boss, one shared list of projectiles (dsh), and a drawing for each boss.
   A move called x winds up in state 'xW' (white glint = parry it, red glint = dodge it) and lands in state 'x'. */

/* ---------- projectiles: plain data only, so online guests see them too ----------
   orb: flies (g gravity, hm homing, bn bounces, wt waits then fires at you) · drop: falls from the ceiling on a marked spot
   pil: a marked spot on the floor erupts · wave: runs along the floor · beam: a marked line fires · nova: a ring grows outward */
let dsh=[];
const dShot=o=>{dsh.push({t:0,red:0,...o});return dsh.at(-1)};
function dHit(o,box,fx){let got=0;eachP(q=>{if(got||q.state==='dead'||!ov(box,q))return;redNow=!!o.red;const r=hurtPlayer(o.d,fx??box.x+box.w/2);redNow=false;if(r){got=1;if(r===true&&o.sts)pAddStatus(o.sts,1)}});return got}
const dBurst=(o,n=8)=>burst(o.x,o.y,'rgb('+o.c+')',n,{sp:1.8,glow:1,life:18});
function updDsh(){if(!dsh.length)return;const A=ARN,fy=A?A.fy*TS:1e9;
  for(const o of dsh){o.t++;
    if(o.k==='orb'){
      if(o.wt>0){o.wt--;if(o.wt===0){const p=nearP(o.x,o.y),a=Math.atan2(p.y+10-o.y,p.x+5-o.x);o.vx=Math.cos(a)*o.sp;o.vy=Math.sin(a)*o.sp;sfx('swing',o.x)}continue}
      if(o.hm){const p=nearP(o.x,o.y),dx=p.x+5-o.x,dy=p.y+10-o.y,d=Math.hypot(dx,dy)||1;o.vx=clamp(o.vx+dx/d*o.hm,-2.1,2.1);o.vy=clamp(o.vy+dy/d*o.hm,-2.1,2.1)}
      if(o.g)o.vy+=o.g;o.x+=o.vx;o.y+=o.vy;o.life--;
      if(o.life<=0)o.dead=1;
      if(o.g&&o.y+o.r>=fy){if(o.bn){o.y=fy-o.r;o.vy=-Math.min(3.6,Math.abs(o.vy)*.7);if(Math.abs(o.vy)>1.4)sfx('thunk',o.x)}else{o.dead=1;o.y=fy-2;dBurst(o);if(o.s==='spore')fx2.push({k:'gas',x:o.x,y:fy-14,r:20,life:110,max:110})}}
      if(A&&(o.x<A.l-2||o.x>A.r+2)){if(o.bn){o.vx*=-1;o.x=clamp(o.x,A.l,A.r)}else if(!o.gh)o.dead=1}
      if(!o.g&&!o.gh&&A&&(o.y>fy||o.y<3*TS)){o.dead=1;dBurst(o,5)}
      if(!o.dead&&dHit(o,{x:o.x-o.r*.8,y:o.y-o.r*.8,w:o.r*1.6,h:o.r*1.6},o.x-o.vx*4)){if(!o.bn)o.dead=1;dBurst(o)}
      if(!o.dead&&o.br)for(const a of proj)if(a.own&&!a.dead&&Math.hypot(a.x-o.x,a.y-o.y)<o.r+7){o.dead=1;dBurst(o);break}
      if(!o.dead&&o.br)eachP(q=>{if(!o.dead&&(q.state==='atk'||q.state==='spin')&&Math.abs(q.x+5-o.x)<28&&Math.abs(q.y+12-o.y)<24&&(q.state==='spin'||Math.sign(o.x-q.x-5)===q.face)&&q.t>3){o.dead=1;dBurst(o)}})}
    else if(o.k==='drop'){if(o.warn>0){o.warn--;if(!o.warn)sfx('swing',o.x);continue}o.vy=Math.min((o.vy||0)+.34,7.5);o.y+=o.vy;
      if(dHit(o,{x:o.x-o.w/2,y:o.y-o.h,w:o.w,h:o.h}))o.hitN=1;if(o.y>=fy){o.dead=1;o.y=fy;dBurst(o,o.w>12?16:7);if(o.w>12){doShake(4);sfx('smash',o.x)}else sfx('thunk',o.x)}}
    else if(o.k==='pil'){if(o.warn>0){o.warn--;if(o.warn%8===0)burst(o.x+rf(-o.w/2,o.w/2),o.y-1,'rgb('+o.c+')',1,{sp:.5,up:1,g:-.03,glow:1,life:18});if(!o.warn){o.on=1;sfx(o.s==='bolt'||o.s==='storm'?'zap':o.s==='ice'||o.s==='crystal'||o.s==='root'||o.s==='spear'?'boneUp':'flameUp',o.x);doShake(3)}continue}
      o.on++;if(o.on<=o.act&&!o.hitN&&dHit(o,{x:o.x-o.w/2,y:o.y-o.h,w:o.w,h:o.h}))o.hitN=1;if(o.on>o.act+12)o.dead=1}
    else if(o.k==='wave'){if(o.warn>0){o.warn--;continue}o.x+=o.vx;if(tk%3===0)burst(o.x-Math.sign(o.vx)*4,o.y-2,'rgb('+o.c+')',1,{sp:.8,up:1,glow:1,life:16});if(A&&(o.x<A.l||o.x>A.r)){o.dead=1;dBurst(o)}if(!o.hitN&&dHit(o,{x:o.x-o.w/2,y:o.y-o.h,w:o.w,h:o.h},o.x-o.vx*6))o.hitN=1}
    else if(o.k==='beam'){if(o.warn>0){o.warn--;if(!o.warn){o.on=1;sfx('flameUp',o.x);doShake(4)}continue}o.on++;o.a+=o.da||0;
      if(o.on<=o.act)eachP(q=>{if(q.state==='dead')return;const ca=Math.cos(o.a),sa=Math.sin(o.a),px=q.x+5-o.x,py=q.y+q.h/2-o.y,u=px*ca+py*sa,v=Math.abs(py*ca-px*sa);if(u>0&&u<o.len&&v<o.w/2+6+Math.abs(ca)*5){redNow=true;hurtPlayer(o.d,q.x+5-Math.sign(ca||1)*4);redNow=false}});
      if(o.on>o.act+10)o.dead=1}
    else if(o.k==='nova'){if(o.warn>0){o.warn--;continue}o.r+=o.v;eachP(q=>{if(o.hitN||q.state==='dead')return;if(Math.abs(Math.hypot(q.x+5-o.x,q.y+q.h/2-o.y)-o.r)<7){redNow=true;if(hurtPlayer(o.d,o.x))o.hitN=1;redNow=false}});if(o.r>o.max)o.dead=1}}
  dsh=dsh.filter(o=>!o.dead)}
{const _up=updProj;updProj=function(){_up();updDsh()}}
function drawDsh(g,o){const C=o.c,t=tk;g.save();
  if(o.k==='orb'){if(o.s!=='gear')dGlow(g,o.x,o.y,o.r*3.2,C,o.wt>0?.35+.3*Math.sin(t*.4):.6);g.translate(o.x,o.y);const a=Math.atan2(o.vy||0,o.vx||1e-4),s=o.r/4;
    if(o.s==='gear'){dGear(g,0,0,o.r,9,t*.16*Math.sign(o.vx||1),'#2a1608');dGear(g,0,0,o.r*.9,9,t*.16*Math.sign(o.vx||1),'#e0a048','#2a1608')}
    else if(o.s==='page'){g.rotate(a);g.scale(1,.55+.45*Math.sin(t*.3+o.x));g.fillStyle='#2a1608';g.fillRect(-5.6,-4,11.2,8);g.fillStyle='#f6ead0';g.fillRect(-5,-3.4,10,6.8);g.fillStyle='#6a3a1a';for(let i=0;i<3;i++)g.fillRect(-3.6,-2.2+i*1.8,7,.6)}
    else if(o.s==='ice'||o.s==='shard'||o.s==='glass'){g.rotate(a);g.scale(s,s);dPoly(g,[-6,0,-1,-2.6,8,0,-1,2.6],o.s==='ice'?'#9ad8f4':o.s==='glass'?'#c8d4f4':'#b890ff');dPoly(g,[-6,0,-1,-2.6,8,0],'#ffffff')}
    else if(o.s==='sword'){const p=o.wt>0?nearP(o.x,o.y):null;g.rotate((p?Math.atan2(p.y+10-o.y,p.x+5-o.x):a)-Math.PI/2);g.translate(0,-9);sword(g,17,2.4,false,{len:19,w:2.6,c:['#fffbe0','#ffd860','#b8801a'],gd:'#fff0b0',gw:4})}
    else if(o.s==='scarab'){g.rotate(a);const f=Math.sin(t*1.4)*.7;g.fillStyle='rgba(255,240,190,.6)';for(const d of[-1,1]){g.beginPath();g.ellipse(-1,d*3.4,4.4,1.8,d*(.5+f*.4),0,6.283);g.fill()}el(g,0,0,4.6,3);shape(g,'#1a7a8a',1);g.fillStyle='#ffd870';g.fillRect(2.6,-1.6,1.6,3.2);g.fillRect(-4,-.3,6,.6)}
    else{g.scale(s,s);const gr=g.createRadialGradient(0,0,0,0,0,4.4);gr.addColorStop(0,'#fff');gr.addColorStop(.45,`rgb(${C})`);gr.addColorStop(1,`rgba(${C},.5)`);g.fillStyle=gr;g.beginPath();g.arc(0,0,4.2,0,6.283);g.fill();if(o.s==='spore'){g.fillStyle='#3a1a4a';for(let i=0;i<5;i++){const q=i*1.257+t*.05;g.beginPath();g.arc(Math.cos(q)*3,Math.sin(q)*3,.9,0,6.283);g.fill()}}if(o.s==='blood'){g.fillStyle='#4a0410';g.beginPath();g.arc(0,0,2,0,6.283);g.fill()}}}
  else if(o.k==='drop'){const fy=ARN?ARN.fy*TS:o.y+80;if(o.warn>0){const q=1-o.warn/o.wm;g.globalCompositeOperation='lighter';g.fillStyle=`rgba(${C},${.06+.16*q})`;g.fillRect(o.x-o.w/2*q-1,o.y,o.w*q+2,fy-o.y);g.strokeStyle=`rgba(${C},${.4+.5*q})`;g.lineWidth=1.1;g.beginPath();g.ellipse(o.x,fy-1,o.w/2+9-7*q,2.4,0,0,6.283);g.stroke()}
    else{dGlow(g,o.x,o.y-o.h/2,o.h,C,.35);const x=o.x,y=o.y,w=o.w,h=o.h;if(o.s==='block'){g.fillStyle='#4a2c10';g.fillRect(x-w/2-.8,y-h-.8,w+1.6,h+1.6);g.fillStyle=lg(g,x-w/2,0,x+w/2,0,'#8a5a24','#f0c070','#7a4c1c');g.fillRect(x-w/2,y-h,w,h);g.fillStyle='#2a6a8a';g.fillRect(x-w/2+3,y-h+4,w-6,2);g.fillStyle='#b0522a';g.beginPath();g.arc(x,y-h/2+2,3,0,6.283);g.fill()}
      else if(o.s==='quill'){g.strokeStyle='#2a1608';g.lineWidth=2.4;g.beginPath();g.moveTo(x,y);g.lineTo(x,y-h);g.stroke();g.strokeStyle='#f6ead0';g.lineWidth=1.1;g.stroke();g.beginPath();g.moveTo(x,y-h*.3);g.quadraticCurveTo(x+4,y-h*.8,x+1,y-h-4);g.quadraticCurveTo(x-4,y-h*.8,x,y-h*.3);g.fillStyle='#c83a3a';g.fill()}
      else if(o.s==='blood'){g.fillStyle='#ff5068';g.beginPath();g.moveTo(x,y-h);g.quadraticCurveTo(x+w*.7,y-h*.2,x,y);g.quadraticCurveTo(x-w*.7,y-h*.2,x,y-h);g.fill()}
      else{dPoly(g,[x-w/2,y-h,x+w/2,y-h,x+1,y],o.s==='ice'?'#a8def6':'#c8a8ff');dPoly(g,[x-w*.2,y-h,x+w*.1,y-h,x,y-3],'#fff')}}}
  else if(o.k==='pil'){const x=o.x,y=o.y,w=o.w;if(o.warn>0){const q=1-o.warn/o.wm;g.globalCompositeOperation='lighter';g.strokeStyle=`rgba(${C},${.35+.6*q*((t>>2)%2?1:.6)})`;g.lineWidth=1.2;g.beginPath();g.ellipse(x,y-1,w/2+10-9*q,3,0,0,6.283);g.stroke();g.fillStyle=`rgba(${C},${.05+.13*q})`;g.fillRect(x-w/2*q,y-o.h,w*q,o.h)}
    else{const q=o.on<5?o.on/5:o.on>o.act?Math.max(0,1-(o.on-o.act)/12):1,h=o.h*q;dGlow(g,x,y-8,w*2.2,C,.5*q);
      if(o.s==='ice'||o.s==='crystal'){const P=o.s==='ice'?['#d8f2fd','#4a96c4']:['#e0c8ff','#6a3ad8'];for(const[a,ww,hh,l]of[[-w*.3,w*.4,h*.65,-7],[w*.3,w*.4,h*.7,7],[0,w*.6,h,0]])dShard(g,x+a,y+1,ww,hh,l,P[0],P[1],'#fff')}
      else if(o.s==='root'){for(const[a,hh,l]of[[-5,.7,-8],[5,.8,7],[0,1,2]]){g.strokeStyle='#1a0e16';g.lineWidth=5.4;g.lineCap='round';g.beginPath();g.moveTo(x+a,y+2);g.quadraticCurveTo(x+a-l,y-h*hh*.5,x+a+l,y-h*hh);g.stroke();g.strokeStyle='#8a4a9a';g.lineWidth=3.4;g.stroke()}dGlow(g,x+2,y-h,9,'140,255,180',.8*q)}
      else if(o.s==='spear'){for(let i=-1;i<2;i++){g.fillStyle='#6a4018';g.fillRect(x+i*5-.8,y-h+5,1.6,h-5);dPoly(g,[x+i*5-2.6,y-h+6,x+i*5,y-h-3,x+i*5+2.6,y-h+6],'#ffe08a')}}
      else if(o.s==='bolt'||o.s==='storm')dZig(g,x,y-o.h,x,y,`rgba(${C},${q})`,4,t>>1);
      else{g.globalCompositeOperation='lighter';for(const[m,a]of[[1.5,.3],[1,.5],[.42,.95]]){const ww=w/2*m*q,gr=g.createLinearGradient(x-ww,0,x+ww+.1,0);gr.addColorStop(0,`rgba(${C},0)`);gr.addColorStop(.5,m<.5?`rgba(255,255,255,${a*q})`:`rgba(${C},${a*q})`);gr.addColorStop(1,`rgba(${C},0)`);g.fillStyle=gr;g.fillRect(x-ww,y-o.h,ww*2,o.h)}if(o.s==='steam')for(let i=0;i<5;i++){g.fillStyle=`rgba(255,240,215,${.25*q})`;g.beginPath();g.arc(x+Math.sin(t*.3+i*2)*5,y-((t*2.4+i*13)%o.h),5+i,0,6.283);g.fill()}}}}
  else if(o.k==='wave'){const d=Math.sign(o.vx)||1,x=o.x,y=o.y,w=o.w,h=o.h;if(o.warn>0){const q=1-o.warn/o.wm;g.globalCompositeOperation='lighter';g.strokeStyle=`rgba(${C},${.3+.6*q})`;g.lineWidth=1.2;g.setLineDash([6,5]);g.lineDashOffset=-t*d;g.beginPath();g.moveTo(x,y-4);g.lineTo(x+d*(ARN?ARN.r-ARN.l:300),y-4);g.stroke();g.setLineDash([]);dGlow(g,x,y-h/2,22,C,.6*q);g.restore();return}
    dGlow(g,x,y-h/2,h*.9,C,.4);
    if(o.s==='twin'){g.translate(x,y);g.scale(d,1);mirrorFig(g,o.cl||'knight',{...basePose(true,1.8,0,t*.4,t,1.8),wpn:1.6,au1:1.5,al1:1.55,lean:.5,aim:1.5},.8)}
    else if(o.s==='sand'){for(let i=0;i<9;i++){const q=i/8,r=3+q*w*.75;g.fillStyle=`rgba(${i%2?'250,214,130':'206,150,70'},.6)`;g.beginPath();g.ellipse(x+Math.sin(t*.35+i*.9)*3*q,y-q*h,r,3.4,0,0,6.283);g.fill()}}
    else if(o.s==='ice'){for(const[a,hh,l]of[[-5,.6,3],[4,.75,6],[0,1,7]])dShard(g,x+a*d,y+1,7,h*hh,l*d,'#e6f8ff','#4a9ac8','#fff')}
    else{g.beginPath();g.moveTo(x-w*.8*d,y);g.quadraticCurveTo(x-w*.4*d,y-h*1.1,x+w*.5*d,y-h);g.quadraticCurveTo(x+w*.1*d,y-h*.6,x+w*.6*d,y);g.closePath();const gr=g.createLinearGradient(0,y-h,0,y);gr.addColorStop(0,'#fff');gr.addColorStop(.35,`rgba(${C},.95)`);gr.addColorStop(1,`rgba(${C},.35)`);g.fillStyle=gr;g.fill()}}
  else if(o.k==='beam'){g.globalCompositeOperation='lighter';g.translate(o.x,o.y);g.rotate(o.a);if(o.warn>0){const q=1-o.warn/o.wm;g.fillStyle=`rgba(${C},${.2+.5*q*((t>>1)%2?1:.5)})`;g.fillRect(0,-.5-q,o.len,1+2*q)}
    else{const q=o.on>o.act?Math.max(0,1-(o.on-o.act)/10):1;for(const[m,a]of[[2.2,.25],[1.1,.6],[.45,1]]){const h=o.w*m*q*(1+Math.sin(t*.9)*.08);g.fillStyle=m<.5?`rgba(255,255,255,${a*q})`:`rgba(${C},${a*q})`;g.fillRect(0,-h/2,o.len,h)}dGlow(g,0,0,o.w*2.6,C,.8*q)}}
  else if(o.k==='nova'&&!(o.warn>0)){g.globalCompositeOperation='lighter';const q=Math.max(0,1-o.r/o.max);for(const[w,a]of[[9,.25],[4,.5],[1.4,1]]){g.strokeStyle=w<2?`rgba(255,255,255,${a*(.35+q)})`:`rgba(${C},${a*(.35+q)})`;g.lineWidth=w;g.beginPath();g.arc(o.x,o.y,Math.max(.1,o.r),0,6.283);g.stroke()}}
  g.restore()}
{const _f=drawFxq;drawFxq=function(g){const r=_f(g);for(const o of dsh)drawDsh(g,o);return r}}
{const _hl=hazLights;hazLights=function(hole,ox,oy){_hl(hole,ox,oy);for(const o of dsh)hole(o.x-ox,(o.k==='pil'||o.k==='wave'?o.y-o.h/2:o.y)-oy,o.k==='orb'?26:o.k==='nova'?60:48,.6);if(boss&&!boss.dead&&DB[boss.k]&&boss.aggro)hole(boss.x+boss.w/2-ox,boss.y+boss.h/2-oy,110,.7)}}
{const _sr=startRun;startRun=function(...a){dsh=[];return _sr(...a)}}
{const _gl=genLevel;genLevel=function(){dsh=[];return _gl.apply(this,arguments)}}
{const _bd=bossDefeated;bossDefeated=function(e){_bd(e);dsh=[]}}

/* ---------- the shared fight loop ---------- */
const DB={};
/* b: {k,name,title,col,w,h,hp,dmg,fly,poise,blood,spd,near:[moves],nr:reach,far:[moves],p2:[moves],say,rise:'rise'|'drop'|'fade',moves,idle} */
function deepBoss(b){const k=b.k,i=BOSSES.length;DB[k]=b;
  ET[k]={w:b.w,h:b.h,hp:b.hp,dmg:b.dmg,range:9999,gold:60+i*6,xp:150+i*14,blood:b.blood,res:1,isBoss:1,...(b.fly?{fly:1}:{})};
  FEEL.poise[k]=b.poise||230;TELE[k]={phase:'r'};REDATK[k]=[];
  for(const m in b.moves){TELE[k][m+'W']=b.moves[m].c;if(b.moves[m].c==='r')REDATK[k].push(m);if(!BIGATK.includes(m))BIGATK.push(m)}
  NEWMOVE[k]=b.p2[0]+'W';GAP[k]=b.chase+'W';// chase: the answer to a hero who keeps running away
  BOSSES.push({k,name:b.name,title:b.title,col:b.col,relic:{n:b.relic.n,d:b.relic.d,ap(){}}});
  const R={id:'r_'+k,boss:1,...b.relic};RELICS.push(R);RELIC[R.id]=R;BOSS_RELIC[i]=R.id;
  ENAME[k]=b.name.toLowerCase().replace(/(^|[ -])[a-z]/g,m=>m.toUpperCase()).replace(/^The /,'the ').replace(/ Of /g,' of ');
  BEAST.push([k,ENAME[k].replace(/^the /,'The '),b.page,b.tip]);BIDX[k]=BEAST.length-1;
  if(b.sts)FOE_STS[k]=b.sts;
  BLOCK[k]=e=>e.hide||(e.yo||0)>e.h*.6?-1:undefined;
  BPOSE[k]=(P,s,t)=>deepPose(P,s,t,b);
  AI[k]=(e,dx,dy,adx)=>deepAI(e,dx,dy,adx,b)}
BOSS_RELIC[4]='r_dking';{const R={id:'r_dking',n:'Drowned Crown',d:'+25 maximum health, and your special recharges 10% faster.',ic:'crown',c:'#6ad0c0',boss:1,st:s=>{s.hp+=25;s.spCd*=.9}};RELICS.push(R);RELIC[R.id]=R}
function deepAI(e,dx,dy,adx,b){
  const fly=b.fly,rage=e.hp<e.max*DIF.rage,sp=(rage?.82:1)*(e.ph3b?.82:1)*(1-.012*deepN()),fy=ARN.fy*TS;
  const c={dx,dy,adx,sp,rage,fy,cx:e.x+e.w/2,cy:e.y+e.h/2,px:pl.x+5,py:pl.y+12,L:ARN.l,R:ARN.r,d:m=>Math.round(e.dmg*m)};
  const brake=()=>{if(fly){e.vx*=.88;e.vy*=.88}else e.vx=appr(e.vx,0,.3)},clean=()=>{e.hide=0;e.yo=0;e.alpha=1;e.nostun=0};
  if(e.st==='phase'){if(e.t<2)clean();phaseTick(e);return}
  if(!e.ph2&&e.hp<=e.max*FEEL.phase2&&e.aggro){clean();startPhase(e);toast(...b.say);b.on2?.(e,c);return}
  if(b.third&&!e.ph3b&&e.hp<=e.max*.25&&e.aggro){e.ph3b=1;clean();e.st='phase';e.t=0;e.vx=0;sfx('phase2',e.x);doShake(12);rings.push({x:c.cx,y:c.cy,r:110,t:0,c:b.col});toast(...b.third);return}
  const win=e.st.endsWith('W'),nm=win?e.st.slice(0,-1):e.st,M=b.moves[nm];
  if(e.nmCd>0)e.nmCd--;
  if(e.st==='walk'){if(e.t<2)clean();if(b.idle)b.idle(e,c);else if(fly){hover(e,c.px+(Math.sign(c.cx-c.px)||1)*70,fy-e.h/2-(b.low?1:6),.09,1.5);e.face=Math.sign(dx)||e.face}else walk(e,Math.sign(dx)||e.face,(b.spd||.7)*(rage?1.3:1));touch(e,c.d(.5),50);
    if(e.t>=(b.gap||44)*sp){let L=e.ph2&&!(e.nmCd>0)?b.p2:(adx<(b.nr||80)?b.near:b.far);if(e.ph2&&L!==b.p2&&Math.random()<.18)L=b.p2;if(L.length>1){const L2=L.filter(m=>m!==e.last);if(L2.length)L=L2}const m=pick(L);if(b.p2.includes(m))e.nmCd=Math.round(FEEL.newMoveCd*(e.ph3b?.55:.8));e.last=m;e.n=0;e.st=m+'W';e.t=0;e.hit=false}}
  else if(win&&M){if(M.drift)M.drift(e,c);else brake();if(!M.lock||e.t<10)e.face=Math.sign(dx)||e.face;if(tk%3===0)burst(c.cx+rf(-e.w,e.w)*.7,c.cy+rf(-e.h,e.h)*.5,'rgb('+b.col+')',1,{sp:.4,g:-.04,glow:1,life:18});
    if(e.t>=Math.max(FEEL.bossWindMin,M.w*sp)){e.st=nm;e.t=0;e.hit=false;M.on?.(e,c)}}
  else if(M){M.act?.(e,c);if(!M.move)brake();if(e.t>=M.len&&e.st===nm){if(M.next&&(e.ph2||M.nx1)&&e.n<(M.nMax||1)){e.n++;e.st=M.next+'W';e.t=0}else{clean();e.st='rest';e.t=0;e.restMin=Math.round(FEEL.punish*(M.rest||1)*(1-.018*deepN()))}}}
  else{if(fly&&!b.low)hover(e,c.cx,fy-e.h/2-6,.16,2.4);else brake();if(e.t<2){clean();e.n=0}if(tk%9===0)burst(c.cx+rf(-6,6),e.y+4,'#b8b0a4',1,{sp:.3,g:-.03,up:.5,life:26});if(e.t>=Math.max(e.restMin||0,30*sp)){e.restMin=0;e.st='walk';e.t=0}}
  e.x=clamp(e.x,ARN.l,ARN.r-e.w);if(fly)e.y=clamp(e.y,3*TS+4,fy-e.h)}
const hover=(e,gx,gy,acc,mx)=>{const cx=e.x+e.w/2,cy=e.y+e.h/2;e.vx=clamp(e.vx+clamp((gx-cx)*.01,-acc,acc),-mx,mx);e.vy=clamp(e.vy+clamp((gy-cy)*.014,-acc,acc),-mx,mx)};
/* poses by move type: over, sweep, thrust, cast, raise, dash */
function deepPose(P,s,t,b){const w=s.endsWith('W'),M=b.moves[w?s.slice(0,-1):s],r=b.wp??1.1;P.wpn=r;P.aim=1.3;if(b.robe){P.au1=.7;P.al1=.6}
  if(M){const q=eOut(clamp(w?t/Math.max(FEEL.bossWindMin,M.w*.8):t/5,0,1)),L=(a,b2)=>lerp(a,b2,q),K1=M.p;
    if(K1==='over'){if(w){P.au1=L(.4,3.2);P.al1=L(.9,3.4);P.wpn=L(r,3.8);P.lean=-.25*q;P.au2=L(0,2.6);P.al2=L(0,3)}else{P.au1=L(3.2,1);P.al1=L(3.4,.7);P.wpn=L(3.8,.4);P.lean=.48*q;P.au2=.9;P.al2=.6;P.lt1=.6;P.ls1=.3;P.lt2=-.5;P.ls2=-.2;P.bob=2*q}}
    else if(K1==='sweep'){if(w){P.au1=L(.4,-1.5);P.al1=L(.9,-1.7);P.wpn=L(r,-1.6);P.lean=-.22*q}else{P.au1=L(-1.5,1.8);P.al1=L(-1.7,1.9);P.wpn=L(-1.6,2);P.lean=.35*q;P.lt1=.7;P.ls1=.3;P.lt2=-.6;P.ls2=-.2}}
    else if(K1==='thrust'||K1==='dash'){if(w){P.au1=L(.5,-.5);P.al1=L(.9,1.1);P.wpn=L(r,1.57);P.lean=-.22*q;P.bob=2*q}else{P.au1=L(-.5,1.5);P.al1=L(1.1,1.57);P.wpn=1.57;P.lean=.5*q;P.lt1=.9;P.ls1=.4;P.lt2=-.9;P.ls2=-.5}}
    else if(K1==='cast'){if(w){P.au1=L(.4,2.5);P.al1=L(.9,2.9);P.wpn=L(r,2.9);P.au2=L(0,-1.4);P.al2=L(0,-1.8);P.lean=-.15*q}else{P.au1=L(2.5,1.5);P.al1=L(2.9,1.57);P.wpn=1.7;P.lean=.22*q}}
    else{P.au1=2.7;P.al1=2.95;P.au2=-2.6;P.al2=-2.9;P.wpn=3.05;P.head=-.3;P.bob=Math.sin(tk*.5)*.6}}
  else if(s==='roar'||s==='phase'){P.au1=2.7;P.al1=3;P.au2=-2.4;P.al2=-2.8;P.head=-.4;P.wpn=3;P.bob=Math.sin(tk*.9)*.5}
  else if(s==='rest'){const q=1-clamp(t/44,0,1);P.au1=1;P.al1=.75;P.wpn=.5;P.lean=.28*q;P.bob=1.6*q}}
/* shared attack shapes */
const floorWave=(e,c,s,v,h,m,red=1)=>{for(const d of[-1,1])dShot({k:'wave',s,x:c.cx+d*(e.w/2+4),y:c.fy,vx:d*v,w:12,h,d:c.d(m),c:DB[e.k].col,red})};
const aimFan=(x,y,n,spread,v,o)=>{const p=nearP(x,y),a0=Math.atan2(p.y+10-y,p.x+5-x);for(let i=0;i<n;i++){const a=a0+(i-(n-1)/2)*spread;dShot({k:'orb',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:240,r:4,...o})}};
const spot=(c,x,m=10)=>clamp(x,c.L+m,c.R-m);
const pilAt=(c,x,warn,o)=>dShot({k:'pil',x:spot(c,x),y:c.fy,warn,wm:warn,act:16,w:18,h:56,red:1,...o});
const dropAt=(c,x,warn,o)=>dShot({k:'drop',x:spot(c,x),y:3*TS+2,warn,wm:warn,w:9,h:18,vy:0,...o});

/* ---------- 6 · RIMEHOLD ---------- */
deepBoss({k:'rime',chase:'icefall',name:'RIMEHOLD',title:'The Glacier That Walks',col:'150,215,255',w:34,h:54,hp:3200,dmg:34,poise:270,blood:'#9adcff',spd:.55,nr:86,wp:.5,sts:['chill',.5],rise:'rise',
  relic:{n:'Heart of Rimehold',d:'+20 maximum health, +1 armour, and your melee hits chill foes.',ic:'shard',c:'#9adcff',st:s=>{s.hp+=20;s.armor+=1;s.rime=1}},
  page:'Lord of the Frozen Halls. A glacier given fists.',tip:'Jump the ice waves from his slam, and run past him when he breathes: he turns slowly.',say:['The cold deepens','Rimehold splits the floor'],
  near:['smash','smash','breath'],far:['icefall','breath','smash'],p2:['glacier'],moves:{
    smash:{w:36,len:16,c:'r',p:'over',on(e,c){doShake(13);sfx('smash',e.x);burst(c.cx+e.face*34,c.fy,'#dff4ff',36,{sp:3.4,up:1.6,life:34});rings.push({x:c.cx+e.face*30,y:c.fy,r:46,t:0,c:'180,225,255'});floorWave(e,c,'ice',e.ph2?3:2.5,20,.65)},act(e){strike(e,front(e,66,56,0),e.dmg)}},
    breath:{w:34,len:54,c:'r',p:'cast',lock:1,on(e){sfx('flameUp',e.x)},act(e,c){if(e.t%3===0&&e.t<46){const a=(.55-e.t/46*.75)*-1+.35;dShot({k:'orb',s:'ice',x:c.cx+e.face*16,y:e.y+15,vx:e.face*Math.cos(a)*3.3,vy:Math.sin(a)*3.3,r:3.4,life:52,d:c.d(.5),c:'170,225,255',red:1,sts:'chill'})}}},
    icefall:{w:32,len:30,c:'r',p:'raise',on(e,c){sfx('roar',e.x);doShake(6);const n=e.ph2?9:6;for(let i=0;i<n;i++)dropAt(c,c.px+(i-(n-1)/2)*34+rf(-7,7),34+i*5,{s:'ice',w:11,h:24,d:c.d(.6),c:'170,225,255'})}},
    glacier:{w:40,len:44,c:'r',p:'over',rest:1.3,on(e,c){doShake(15);sfx('boomBig',e.x);for(const d of[-1,1])for(let i=1;i<9;i++)pilAt(c,c.cx+d*(16+i*40),8+i*9,{s:'ice',h:30+i*5,w:22,d:c.d(.8),c:'170,225,255'})}}}});

/* ---------- 7 · MOTHER MYCEL ---------- */
deepBoss({k:'bloom',chase:'roots',name:'MOTHER MYCEL',title:'The Garden Under Everything',col:'200,130,255',w:44,h:50,hp:3700,dmg:37,poise:280,blood:'#8affb0',spd:.32,nr:100,sts:['poison',.6],rise:'rise',
  relic:{n:'Mycel Heart',d:'Every kill heals 3, and +15 maximum health.',ic:'heart',c:'#c084ff',st:s=>{s.life+=3;s.hp+=15}},
  page:'Queen of the Rot Garden. The whole floor is her.',tip:'Roots come up where the floor glows. Her spores burst into gas, so fight on clean ground.',say:['She goes to seed','Mother Mycel sinks into the floor'],
  near:['whip','whip','roots'],far:['spores','roots','spores'],p2:['sink'],moves:{
    whip:{w:30,len:18,c:'w',p:'thrust',on(e){sfx('swingBig',e.x)},act(e){strike(e,front(e,104,24,e.h-34),e.dmg)}},
    spores:{w:28,len:34,c:'w',p:'raise',act(e,c){if(e.t%(e.ph2?5:7)===1&&e.t<30){const tx=c.px+rf(-70,70);dShot({k:'orb',s:'spore',x:c.cx,y:e.y+2,vx:clamp((tx-c.cx)/58,-3.4,3.4),vy:-4.2,g:.15,r:5,life:300,d:c.d(.5),c:'150,255,180',br:1,sts:'poison'});sfx('splash',e.x)}}},
    roots:{w:34,len:40,c:'r',p:'over',on(e){sfx('rumble');doShake(6)},act(e,c){if(e.t%10===1&&e.t<(e.ph2?42:32))pilAt(c,c.px+pl.vx*10,30,{s:'root',h:58,w:22,d:c.d(.75),c:'200,130,255'})}},
    sink:{w:34,len:126,c:'r',p:'over',move:1,rest:1.4,drift(e,c){e.vx=0;e.yo=Math.min(e.h+8,(e.yo||0)+2);if(tk%3===0)burst(c.cx+rf(-20,20),c.fy,'#8a6a9a',3,{sp:2,up:1.8,life:22})},
      act(e,c){e.nostun=1;if(e.t<70){e.hide=1;e.yo=e.h+8;e.x=appr(e.x,clamp(c.px-e.w/2,c.L,c.R-e.w),2.7);if(e.t%3===0)burst(c.cx+rf(-14,14),c.fy-1,'#c084ff',2,{sp:1,up:1.2,glow:1,life:18});if(e.t%22===10)pilAt(c,c.cx,26,{s:'root',h:44,w:18,d:c.d(.6),c:'200,130,255'})}
        else if(e.t===70){e.vx=0;sfx('emerge',e.x);for(const d of[-1,0,1])pilAt(c,c.cx+d*34,24,{s:'root',h:74,w:26,d:c.d(1),c:'200,130,255'})}
        else if(e.t>=94){e.hide=0;e.yo=Math.max(0,e.yo-5);if(e.t===94){doShake(14);sfx('roar',e.x);for(let i=0;i<9;i++)dShot({k:'orb',s:'spore',x:c.cx,y:c.fy-40,vx:(i-4)*.75,vy:-4.6+Math.abs(i-4)*.25,g:.15,r:5,life:300,d:c.d(.5),c:'150,255,180',br:1,sts:'poison'})}}}}}});

/* ---------- 8 · THE ARCHIVIST ---------- */
deepBoss({k:'archiv',chase:'tome',name:'THE ARCHIVIST',title:'Keeper of Your Last Page',col:'255,205,110',w:22,h:46,hp:4000,dmg:41,poise:230,fly:1,blood:'#f6ead0',nr:70,gap:40,robe:1,rise:'fade',
  relic:{n:'The Last Page',d:'Your special recharges 20% faster and hits 20% harder.',ic:'feather',c:'#f0d890',st:s=>{s.spCd*=.8;s.spDmg+=.2}},
  page:'Lord of the Silent Library. It has read how you die.',tip:'Swat the pages out of the air. When it raises the great book, roll under the dive and hit its back.',say:['A new chapter','The Archivist writes your name'],
  idle(e,c){hover(e,c.px+(Math.sign(c.cx-c.px)||1)*96,c.fy-60+Math.sin(tk*.05)*8,.09,1.5);e.face=Math.sign(c.dx)||e.face},
  near:['tome','pages'],far:['pages','quills','tome'],p2:['script'],moves:{
    pages:{w:28,len:34,c:'w',p:'cast',act(e,c){if(e.t===2||e.t===18||e.ph2&&e.t===30){sfx('swing',e.x);aimFan(c.cx+e.face*12,e.y+16,e.ph2?7:5,.2,2.7,{s:'page',c:'255,225,150',d:c.d(.5),br:1})}}},
    quills:{w:32,len:34,c:'r',p:'raise',on(e,c){sfx('bell');const n=e.ph2?15:11,d=pick([-1,1]);for(let i=0;i<n;i++)dropAt(c,(d>0?c.L+14:c.R-14)+d*i*(c.R-c.L-28)/(n-1),24+i*7,{s:'quill',w:8,h:24,d:c.d(.65),c:'255,120,110'})}},
    tome:{w:34,len:40,c:'w',p:'over',move:1,drift(e,c){hover(e,c.px-(Math.sign(c.dx)||1)*70,c.fy-92,.2,2.6)},on(e,c){const a=Math.atan2(c.py-c.cy,c.dx);e.vx=Math.cos(a)*6;e.vy=Math.sin(a)*6;sfx('swoop',e.x)},act(e,c){strike(e,{x:e.x-12,y:e.y+4,w:e.w+24,h:e.h},e.dmg);if(e.y+e.h>=c.fy-3&&!e.n){e.n=1;e.vy=0;doShake(9);sfx('smash',e.x);floorWave(e,c,'gold',2.6,16,.5)}if(e.t>16){e.vx*=.88;e.vy*=.88}else{e.vx/=.97;e.vy/=.97}}},
    script:{w:38,len:108,c:'r',p:'raise',rest:1.3,on(e,c){sfx('bell');doShake(6);const n=10;for(let i=0;i<n;i++){const a=i/n*6.283;dShot({k:'orb',s:'page',x:c.px+Math.cos(a)*92,y:c.py-26+Math.sin(a)*58,vx:0,vy:0,wt:40+i*6,sp:4,r:4.4,life:130,d:c.d(.5),c:'255,225,150',br:1,gh:1})}},act(e,c){if(e.t===4||e.t===100)dShot({k:'nova',x:c.cx,y:c.cy,r:8,v:2.7,max:260,d:c.d(.7),c:'255,205,110',red:1})}}}});

/* ---------- 9 · THE CLOCKMAKER'S HEART ---------- */
deepBoss({k:'engine',chase:'ram',name:'OLD GRINDER',title:'The Engine That Dug the Deeps',col:'255,180,80',w:50,h:44,hp:5200,dmg:44,poise:320,blood:'#ffc060',spd:.6,nr:90,rise:'drop',
  relic:{n:'Mainspring',d:'Your roll recharges 20% faster and you run 8% faster.',ic:'ring',c:'#ffc060',st:s=>{s.rollCd*=.8;s.spd*=1.08}},
  page:'Lord of the Clockwork Foundry. It dug every floor below the crypt, and never stopped.',tip:'Roll through the ram and it buries itself in the wall: that is your opening. Jump the loose gears.',say:['The governor snaps','Old Grinder is overclocked'],
  near:['press','press','ram'],far:['ram','gears','steam'],p2:['over'],moves:{
    press:{w:30,len:16,c:'w',p:'over',on(e,c){doShake(11);sfx('smash',e.x);burst(c.cx+e.face*36,c.fy,'#ffd890',26,{sp:3,up:1.4,glow:1,life:26})},act(e){strike(e,front(e,74,50,-4),e.dmg)}},
    gears:{w:30,len:30,c:'r',p:'cast',act(e,c){if(e.t%9===1&&e.t<(e.ph2?38:28))dShot({k:'orb',s:'gear',x:c.cx+e.face*18,y:e.y+4,vx:e.face*rf(1.6,3.1),vy:-rf(2,3.6),g:.16,bn:1,r:8,life:280,d:c.d(.6),c:'255,180,80',red:1})}},
    steam:{w:34,len:60,c:'r',p:'raise',on(e){sfx('hiss',e.x)},act(e,c){if(e.t===1||e.t===34)for(let x=c.L+30+(e.t>1?32:0);x<c.R-10;x+=64)pilAt(c,x,34,{s:'steam',h:90,w:26,d:c.d(.7),c:'255,200,130',act:20})}},
    ram:{w:32,len:130,c:'r',p:'dash',lock:1,move:1,rest:1.5,on(e){sfx('roar',e.x)},act(e,c){if(e.n>9){e.vx=appr(e.vx,0,.4);return}e.vx=appr(e.vx,e.face*(e.ph2?6:5.2),.35);strike(e,{x:e.x-3,y:e.y+6,w:e.w+6,h:e.h-6},e.dmg);if(tk%2===0)burst(c.cx-e.face*24,c.fy,'#ffb04a',2,{sp:1.6,up:1,glow:1,life:16});
      if(e.face>0?e.x+e.w>=c.R-3:e.x<=c.L+3){doShake(16);sfx('smash',e.x);burst(c.cx+e.face*26,c.cy,'#ffd890',34,{sp:3.6,glow:1,life:30,streak:1});e.n=10;e.t=Math.max(e.t,118);for(let i=0;i<(e.ph2?5:3);i++)dropAt(c,c.px+(i-1)*44+rf(-10,10),26+i*8,{s:'block',w:16,h:16,d:c.d(.6),c:'255,180,80'})}}},
    over:{w:38,len:230,c:'r',p:'dash',move:1,rest:1.8,on(e){e.n=0;sfx('roar',e.x);doShake(8)},act(e,c){e.vx=appr(e.vx,e.n>3?0:e.face*6.4,.5);if(e.n<=3)strike(e,{x:e.x-3,y:e.y+6,w:e.w+6,h:e.h-6},c.d(.9));if(e.hit&&e.t%40===0)e.hit=false;if(tk%2===0)burst(c.cx-e.face*24,c.fy,'#ff8a3a',2,{sp:2,up:1.2,glow:1,life:18});
      if(e.n<=3&&(e.face>0?e.x+e.w>=c.R-3:e.x<=c.L+3)){e.n++;e.face*=-1;e.vx=0;e.hit=false;doShake(14);sfx('smash',e.x);dShot({k:'orb',s:'gear',x:c.cx,y:e.y+4,vx:e.face*2.2,vy:-3.4,g:.16,bn:1,r:8,life:240,d:c.d(.6),c:'255,180,80',red:1});if(e.n>3)e.t=200}}}}});

/* ---------- 10 · THE CRIMSON CARDINAL ---------- */
deepBoss({k:'cardinal',chase:'tide',name:'THE CRIMSON CARDINAL',title:'Who Drinks for All of Us',col:'255,70,90',w:22,h:54,hp:5700,dmg:48,poise:250,blood:'#c01428',spd:.85,nr:92,gap:38,wp:2.7,sts:['bleed',.8],rise:'rise',
  relic:{n:'Red Chalice',d:'+12% damage, and critical hits make foes bleed.',ic:'flask',c:'#ff4a5a',st:s=>{s.dmg+=.12;s.critBleed=1}},
  page:'Lord of the Blood Cathedral. Every wound you take is a verse.',tip:'Parry the scythe: it comes twice, then three times when the cardinal is angry. Stay off the red lines.',say:['The choir rises','The Cardinal opens a vein'],
  near:['reap','reap','tide'],far:['rain','tide','reap'],p2:['choir'],moves:{
    reap:{w:30,len:18,c:'w',p:'sweep',next:'reap',nMax:2,nx1:1,move:1,on(e){e.vx=e.face*4.6;sfx('swingBig',e.x);burst(e.x+e.w/2+e.face*40,e.y+26,'#ff5068',12,{sp:2.4,glow:1,life:16,streak:1})},act(e){strike(e,front(e,70,40,6),e.dmg);e.vx=appr(e.vx,0,.3);if(e.n>=1&&!e.ph2)e.n=2}},
    tide:{w:32,len:24,c:'r',p:'over',on(e,c){doShake(9);sfx('smash',e.x);sfx('splash',e.x);floorWave(e,c,'blood',3.1,28,.65);if(e.ph2)floorWave(e,c,'blood',1.9,20,.5)}},
    rain:{w:34,len:40,c:'r',p:'raise',on(e,c){sfx('hex',e.x);const n=e.ph2?14:10;for(let i=0;i<n;i++)dropAt(c,c.px+rf(-130,130),26+i*6,{s:'blood',w:9,h:17,d:c.d(.55),c:'255,70,90',sts:'bleed'})}},
    // rings start 96 frames apart: a roll takes up to 72 to recharge, and rolling in brings the next ring sooner
    choir:{w:40,len:108,c:'r',p:'raise',rest:1.3,on(e){sfx('bell');doShake(8)},act(e,c){if(e.t===4||e.t===100){sfx('bell');dShot({k:'nova',x:c.cx,y:c.cy,r:8,v:2.5,max:280,d:c.d(.7),c:'255,70,90',red:1})}if(e.t%14===8&&e.t<80)dShot({k:'orb',s:'blood',x:c.cx,y:e.y,vx:rf(-2,2),vy:-2,hm:.05,r:4.6,life:230,d:c.d(.5),c:'255,70,90',br:1})}}}});

/* ---------- 11 · THE PRISM WYRM ---------- */
deepBoss({k:'wyrm',chase:'swoop',name:'THE PRISM WYRM',title:'It Sings the Walls Awake',col:'170,200,255',w:34,h:26,hp:6300,dmg:51,poise:260,fly:1,blood:'#c8b0ff',nr:60,gap:44,rise:'fade',
  relic:{n:'Prism Scale',d:'+10% critical chance, and your shots pierce one more foe.',ic:'shard',c:'#b8a0ff',st:s=>{s.crit+=.1;s.pierce+=1}},
  page:'Lord of the Crystal Deep. Light goes in. Something else comes out.',tip:'Roll under the swoop. The beam starts as a thin line: get behind the wyrm before it fires.',say:['The walls answer','The Prism Wyrm sings in colours'],
  idle(e,c){hover(e,(c.L+c.R)/2+Math.sin(tk*.013+e.ph)*(c.R-c.L)*.36,c.fy-66+Math.sin(tk*.04)*20,.1,2);e.face=Math.abs(e.vx)>.25?Math.sign(e.vx):e.face},
  near:['shards','swoop','beam'],far:['swoop','shards','beam'],p2:['garden'],moves:{
    swoop:{w:36,len:80,c:'r',p:'dash',move:1,lock:1,drift(e,c){if(e.t<3||!e.sd)e.sd=c.dx>0?-1:1;hover(e,e.sd<0?c.L+34:c.R-34,c.fy-34,.3,4);e.face=-e.sd},on(e,c){if(!e.sd)e.sd=c.dx>0?-1:1;e.face=-e.sd;e.vy=0;sfx('swoop',e.x);sfx('screech',e.x)},act(e,c){e.vx=e.face*(e.ph2?7:6.2);e.vy=(c.fy-30-c.cy)*.12;strike(e,{x:e.x-4,y:e.y-2,w:e.w+8,h:e.h+10},e.dmg);if(tk%2===0)burst(c.cx-e.face*18,c.cy,'#d8c8ff',2,{sp:1,glow:1,life:18});if(e.ph2&&e.t%9===0)pilAt(c,c.cx,30,{s:'crystal',h:40,w:18,d:c.d(.6),c:'190,160,255'});if(e.face>0?e.x+e.w>=c.R-4:e.x<=c.L+4)e.t=80}},
    shards:{w:28,len:40,c:'w',p:'cast',act(e,c){if(e.t===2||e.t===20||e.ph2&&e.t===34){sfx('hex',e.x);aimFan(c.cx+e.face*18,c.cy,e.ph2?8:6,.16,3.1,{s:'shard',c:pick(['200,160,255','150,230,255','255,170,240']),d:c.d(.5)})}}},
    beam:{w:34,len:86,c:'r',p:'cast',lock:1,rest:1.2,drift(e,c){hover(e,c.cx,c.fy-70,.2,2)},on(e,c){const a=Math.atan2(c.py-c.cy,c.px-c.cx),s=e.face;dShot({k:'beam',x:c.cx+e.face*18,y:c.cy,a:a+s*.62,da:-s*.026,len:620,w:9,warn:26,wm:26,act:48,d:c.d(.8),c:'170,200,255'});sfx('hiss',e.x)}},
    garden:{w:38,len:80,c:'r',p:'raise',rest:1.3,on(e,c){sfx('bell');doShake(8);let i=0;for(let x=c.L+20;x<c.R;x+=42)pilAt(c,x,24+(i++%2?34:0),{s:'crystal',h:64,w:24,d:c.d(.8),c:'190,160,255'});for(let j=0;j<12;j++){const a=j/12*6.283;dShot({k:'orb',s:'shard',x:c.cx,y:c.cy,vx:Math.cos(a)*2.3,vy:Math.sin(a)*2.3,r:4,life:230,d:c.d(.5),c:'150,230,255'})}},act(e,c){if(e.t===44)aimFan(c.cx,c.cy,9,.3,2.8,{s:'shard',c:'255,170,240',d:c.d(.5)})}}}});

/* ---------- 12 · THE STORM MARSHAL ---------- */
deepBoss({k:'storm',chase:'lance',name:'THE STORM MARSHAL',title:'Last Knight of the High Keep',col:'190,220,255',w:22,h:48,hp:6900,dmg:55,poise:260,blood:'#d8e8ff',spd:1.1,nr:110,gap:32,wp:1.2,rise:'drop',
  relic:{n:'Marshal\'s Spur',d:'+10% run speed and +10% damage.',ic:'feather',c:'#c8dcff',st:s=>{s.spd*=1.1;s.dmg+=.1}},
  page:'Lord of the Storm Spire. Faster than the thunder that follows.',tip:'The lance can be parried. When the marshal leaps, the landing is where you stand: move late, then punish.',say:['The eye of the storm','The Marshal rides the lightning'],
  near:['lance','lance','dive'],far:['lance','bolts','dive'],p2:['ride'],moves:{
    lance:{w:27,len:20,c:'w',p:'thrust',move:1,lock:1,next:'lance',on(e){e.vx=e.face*7.6;sfx('swingBig',e.x);sfx('zap',e.x)},act(e,c){strike(e,front(e,58,20,16),e.dmg);e.vx=appr(e.vx,0,.34);if(tk%2===0)burst(c.cx-e.face*8,c.cy,'#d8ecff',2,{sp:.8,glow:1,life:14,streak:1})}},
    bolts:{w:30,len:50,c:'r',p:'raise',on(e){sfx('rumble')},act(e,c){if(e.t%8===1&&e.t<(e.ph2?50:36))pilAt(c,c.px+pl.vx*16+rf(-8,8),28,{s:'bolt',h:c.fy-3*TS,w:16,d:c.d(.75),c:'190,220,255',act:10})}},
    dive:{w:28,len:96,c:'r',p:'over',move:1,rest:1.2,on(e,c){e.vy=-8.4;e.vx=clamp((c.px-c.cx)/34,-5,5);e.n=0;sfx('swoop',e.x)},act(e,c){if(e.t<24)e.vx=clamp((c.px-c.cx)*.06,-5,5);else if(!e.n){e.vx*=.8;e.vy=Math.max(e.vy,6);strike(e,{x:e.x-8,y:e.y,w:e.w+16,h:e.h+6},e.dmg)}if(e.t>24&&e.onGround&&!e.n){e.n=1;e.t=80;doShake(13);sfx('smash',e.x);sfx('zap',e.x);floorWave(e,c,'gold',3.4,18,.6);for(const d of[-1,1])pilAt(c,c.cx+d*46,20,{s:'bolt',h:c.fy-3*TS,w:16,d:c.d(.7),c:'190,220,255',act:10})}}},
    ride:{w:34,len:150,c:'r',p:'dash',move:1,rest:1.6,on(e){e.n=0},act(e,c){const q=e.t%36;if(e.n>=4){e.vx=0;e.t=150;return}if(q<14){e.vx=0;e.alpha=Math.max(0,1-q/8);e.nostun=1;if(q===10){const s=pick([-1,1]);e.x=clamp(c.px+s*130-e.w/2,c.L,c.R-e.w);e.face=Math.sign(c.px-e.x-e.w/2)||1;sfx('blink',e.x);pilAt(c,e.x+e.w/2,10,{s:'bolt',h:c.fy-3*TS,w:14,d:c.d(.6),c:'190,220,255',act:6})}}
      else if(q<22){e.alpha=1;e.vx=0;e.hit=false}else{if(q===22)sfx('zap',e.x);e.vx=e.face*8.4;strike(e,{x:e.x-6,y:e.y+8,w:e.w+12,h:e.h-8},c.d(.85));if(q===35)e.n++}}}}});

/* ---------- 13 · THE SCARAB PHARAOH ---------- */
deepBoss({k:'pharaoh',chase:'devils',name:'THE SCARAB PHARAOH',title:'Buried With His Kingdom',col:'255,205,90',w:24,h:54,hp:7600,dmg:59,poise:270,fly:1,low:1,blood:'#f0c870',nr:84,gap:36,robe:1,wp:.2,rise:'rise',
  relic:{n:'Golden Scarab',d:'+20 maximum health, and foes drop 40% more gold.',ic:'eye',c:'#ffd060',st:s=>{s.hp+=20;s.goldX*=1.4}},
  page:'Lord of the Buried Sands. He took his whole kingdom down with him, and it still obeys.',tip:'Scarabs die to a single swing. Roll through the sand devils, and never stop under the sun.',say:['The sands rise','The Pharaoh seals the tomb'],
  idle(e,c){hover(e,c.px+(Math.sign(c.cx-c.px)||1)*80,c.fy-e.h/2-8+Math.sin(tk*.06)*4,.09,1.7);e.face=Math.sign(c.dx)||e.face},
  near:['crook','crook','devils'],far:['scarabs','devils','sun'],p2:['tomb'],moves:{
    crook:{w:28,len:18,c:'w',p:'sweep',next:'crook',on(e){e.vx=e.face*4;sfx('swingBig',e.x)},act(e){strike(e,front(e,72,44,4),e.dmg)}},
    scarabs:{w:30,len:40,c:'w',p:'cast',act(e,c){if(e.t%8===1&&e.t<(e.ph2?56:40)){sfx('swing',e.x);dShot({k:'orb',s:'scarab',x:c.cx+e.face*10,y:e.y+14,vx:e.face*rf(.5,2),vy:rf(-2,.5),hm:.06,r:4.4,life:260,d:c.d(.45),c:'90,220,230',br:1})}}},
    devils:{w:34,len:30,c:'r',p:'raise',on(e,c){sfx('swoop',e.x);for(const[i,d]of[[0,1],[1,-1]])dShot({k:'wave',s:'sand',x:d>0?c.L+4:c.R-4,y:c.fy,vx:d*(e.ph2?3.2:2.7),w:16,h:64,warn:30+i*26,wm:30+i*26,d:c.d(.7),c:'255,205,110',red:1})}},
    sun:{w:34,len:86,c:'r',p:'raise',rest:1.2,act(e,c){if(e.t%20===1&&e.t<(e.ph2?82:62))pilAt(c,c.px+pl.vx*8,32,{s:'sun',h:c.fy-3*TS,w:28,d:c.d(.8),c:'255,215,110',act:14,sts:'burn'})}},
    tomb:{w:40,len:96,c:'r',p:'raise',rest:1.4,on(e){sfx('rumble');doShake(9)},act(e,c){if(e.t===2||e.t===46){const n=9,s=(c.R-c.L)/n,gap=ri(1,n-2);for(let i=0;i<n;i++)if(i!==gap&&i!==gap+(e.t===2?1:-1))dropAt(c,c.L+s*(i+.5),40,{s:'block',w:34,h:30,d:c.d(.85),c:'255,205,110'})}if(e.t===24)for(let i=0;i<4;i++)dShot({k:'orb',s:'scarab',x:c.cx,y:e.y,vx:(i-1.5)*1.4,vy:-2,hm:.05,r:4.4,life:220,d:c.d(.4),c:'90,220,230',br:1})}}}});

/* ---------- 14 · YOUR REFLECTION ---------- */
deepBoss({k:'mirror',chase:'step',name:'YOUR REFLECTION',title:'It Learned Everything From You',col:'225,235,255',w:14,h:34,hp:8800,dmg:63,poise:220,blood:'#dfe8ff',spd:1.5,nr:70,gap:24,rise:'fade',
  relic:{n:'Your Own Shadow',d:'+12% damage, +5% critical chance, roll recharges 10% faster.',ic:'mirror',c:'#e0e8ff',st:s=>{s.dmg+=.12;s.crit+=.05;s.rollCd*=.9}},
  page:'Lord of the Mirror Void. It wears your shape, carries your weapon and knows your habits.',tip:'It fights at your speed, so parry instead of running. When the copies charge, jump or roll through one lane.',say:['The glass breaks','There is more than one of you'],
  idle(e,c){const d=Math.sign(c.dx)||e.face;e.cls=pl.cls;if(c.adx<44&&tk%90<26)walk(e,d,-1);else walk(e,d,c.rage?1.9:1.5);e.face=d;if(c.adx>190&&tk%60===0&&e.onGround)e.vy=-4.6},
  near:['cut','cut','step'],far:['step','volley','glass'],p2:['twins'],moves:{
    cut:{w:26,len:14,c:'w',p:'sweep',move:1,next:'cut',nMax:2,nx1:1,on(e){e.vx=e.face*4.8;sfx('swing',e.x)},act(e){strike(e,front(e,42,32,0),c0(e,.85));e.vx=appr(e.vx,0,.3);if(e.n>=1&&!e.ph2)e.n=2}},
    step:{w:26,len:34,c:'w',p:'thrust',move:1,on(e,c){const s=Math.sign(c.dx)||1;burst(c.cx,c.cy,'#e8eeff',20,{sp:2,glow:1,life:20});e.x=clamp(c.px+s*40-e.w/2,c.L,c.R-e.w);e.px=e.x;e.face=-s;sfx('blink',e.x);burst(e.x+7,c.cy,'#e8eeff',20,{sp:2,glow:1,life:20})},act(e){if(e.t===14){e.vx=e.face*5.4;sfx('swingBig',e.x)}if(e.t>=14)strike(e,front(e,46,30,0),e.dmg);e.vx=appr(e.vx,0,.24)}},
    volley:{w:27,len:30,c:'w',p:'cast',act(e,c){if(e.t===2||e.t===16)aimFan(c.cx+e.face*8,e.y+12,e.ph2?6:4,.13,4,{s:'glass',c:'225,235,255',d:c.d(.5)})}},
    glass:{w:32,len:70,c:'r',p:'raise',on(e){sfx('crack',e.x)},act(e,c){if(e.t%16===1&&e.t<(e.ph2?66:50)){const a=pick([-1,1])*rf(.5,1.1)+Math.PI/2,L=260;dShot({k:'beam',x:c.px-Math.cos(a)*L*.5,y:c.py-Math.sin(a)*L*.5,a,da:0,len:L*1.5,w:6,warn:34,wm:34,act:10,d:c.d(.7),c:'225,235,255'})}}},
    twins:{w:36,len:116,c:'r',p:'raise',rest:1.5,on(e,c){sfx('phase2',e.x);e.alpha=.25;e.nostun=1;for(let i=0;i<(c.rage?6:5);i++){const d=i%2?-1:1;dShot({k:'wave',s:'twin',cl:pl.cls,x:d>0?c.L+6:c.R-6,y:c.fy,vx:d*5,w:14,h:28,warn:30+i*17,wm:30,d:c.d(.75),c:'225,235,255',red:1})}},act(e){e.alpha=e.t>96?1:.25}}}});
function c0(e,m){return Math.round(e.dmg*m)}

/* ---------- 15 · THE FIRST KING ---------- */
deepBoss({k:'first',chase:'sweep',name:'THE FIRST KING',title:'Who Was Here Before the Stone',col:'255,215,110',w:30,h:62,hp:11500,dmg:68,poise:340,blood:'#ffd860',spd:.8,nr:112,gap:34,wp:.9,rise:'rise',sts:['burn',.4],
  relic:{n:'The Last Crown',d:'+30% damage.',ic:'crown',c:'#ffd860',st:s=>{s.dmg+=.3}},
  page:'Lord of the Last Throne. He was never dead. He was waiting for someone to bring him the Amulet.',tip:'Learn the sword: cleave, then sweep. Keep a flask for the eclipse, and for what comes after it.',say:['The sun goes out','The First King calls the eclipse'],third:['Kneel','The First King stops holding back'],
  near:['cleave','sweep','cleave'],far:['swords','decree','sweep'],p2:['eclipse','swords'],moves:{
    cleave:{w:33,len:18,c:'r',p:'over',next:'sweep',on(e,c){doShake(14);sfx('smash',e.x);sfx('boomBig',e.x);burst(c.cx+e.face*54,c.fy,'#ffe08a',40,{sp:3.6,up:1.6,glow:1,life:34});rings.push({x:c.cx+e.face*50,y:c.fy,r:54,t:0,c:'255,215,110'});if(e.ph2)floorWave(e,c,'gold',3.3,24,.6)},act(e){strike(e,front(e,96,64,-4),e.dmg)}},
    sweep:{w:28,len:18,c:'w',p:'sweep',move:1,on(e){e.vx=e.face*5.2;sfx('swingBig',e.x)},act(e){strike(e,front(e,92,36,12),c0(e,.9));e.vx=appr(e.vx,0,.3)}},
    swords:{w:31,len:40,c:'w',p:'cast',on(e,c){sfx('bell');const n=e.ph3b?10:e.ph2?8:6;for(let i=0;i<n;i++)dShot({k:'orb',s:'sword',x:spot(c,c.cx+(i-(n-1)/2)*26,12),y:Math.max(3*TS+16,e.y-18-Math.sin(i/(n-1)*Math.PI)*16),vx:0,vy:0,wt:26+i*9,sp:5.4,r:4.6,life:160,d:c.d(.5),c:'255,215,110',gh:1})}},
    decree:{w:35,len:66,c:'r',p:'raise',act(e,c){if(e.t===2||e.t===36){const o=e.t>2?22:0;for(let i=-3;i<=3;i++)pilAt(c,c.px+i*44+o,32,{s:'gold',h:78,w:22,d:c.d(.75),c:'255,205,90',sts:'burn'})}}},
    eclipse:{w:44,len:170,c:'r',p:'raise',rest:1.6,on(e,c){sfx('phase2',e.x);doShake(12);e.nostun=1;const x=(c.L+c.R)/2,y=3*TS+22,s=pick([-1,1]);for(let i=0;i<4;i++)dShot({k:'beam',x,y,a:.35+i*.82,da:s*.0055,len:420,w:8,warn:44,wm:44,act:84,d:c.d(.7),c:'255,190,80'})},
      act(e,c){if(e.t===20||e.t===116)dShot({k:'nova',x:(c.L+c.R)/2,y:3*TS+22,r:6,v:2.2,max:380,d:c.d(.65),c:'255,215,110',red:1});if(e.ph3b&&e.t%30===10)pilAt(c,c.px,32,{s:'gold',h:78,w:22,d:c.d(.7),c:'255,205,90'})}}}});

/* ---------- bodies ---------- */
const dEyes=(g,L,c,r=1)=>{if(TINT||CUR_E&&CUR_E.eyes===0)return;g.save();g.globalCompositeOperation='lighter';for(const[x,y]of L){dGlow(g,x,y,r*5,c,.75);g.fillStyle='#fff';g.beginPath();g.arc(x,y,r*.75,0,6.283);g.fill()}g.restore()};
const dCape=(g,x,y,w,len,c1,c2,trim)=>{const s=Math.sin(tk*.06)*2.4,s2=Math.sin(tk*.06+1)*3;g.beginPath();g.moveTo(x-1,y);g.quadraticCurveTo(x-w*.9+s,y+len*.45,x-w-4+s2,y+len);for(let i=1;i<=5;i++)g.lineTo(x-w-4+s2+i*(w+6)/5,y+len+(i%2?-3:1));g.quadraticCurveTo(x+2,y+len*.4,x+3,y);g.closePath();shape(g,lg(g,x-w,y,x+3,y,c2,c1),1.2);if(trim&&!TINT){g.strokeStyle=trim;g.lineWidth=.8;g.beginPath();g.moveTo(x-w-4+s2,y+len);for(let i=1;i<=5;i++)g.lineTo(x-w-4+s2+i*(w+6)/5,y+len+(i%2?-3:1));g.stroke()}};
const ICE=['#e8f8ff','#8accec','#2e6c98'];
function iceRock(g,p){g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath()}
RIG.rime={th:8,sh:8,tor:24,hr:4,hsc:1.15,ua:12,la:12,lw:9,aw:8,legF:'#5a9cc4',legB:'#2c5f86',armF:'#7cbfe2',armB:'#34698f',boot:'#244e70',
  pre(g,J){for(const[a,b,s]of[[J.hB[0],J.hB[1],.9]]){g.save();g.translate(a,b);g.scale(s,s);iceRock(g,[-8,-4,-3,-9,5,-8,9,-1,6,7,-3,9,-9,4]);shape(g,lg(g,-8,-8,8,8,'#6aa8cc','#1f4a6c'),1.3);g.restore()}},
  torso(g,J){inT(g,J,()=>{iceRock(g,[-9,3,-15,-10,-17,-22,-8,-31,2,-28,12,-30,18,-20,13,-6,9,3]);shape(g,lg(g,-16,-28,16,4,...ICE),1.5);
    if(!TINT){dPoly(g,[-8,-31,2,-28,-2,-16,-12,-18],'rgba(255,255,255,.55)');dPoly(g,[12,-30,18,-20,8,-14,2,-28],'rgba(90,160,205,.6)');dPoly(g,[-2,-16,8,-14,9,3,-3,1],'rgba(30,90,135,.4)');const p=.6+.3*Math.sin(tk*.08);dGlow(g,1,-12,13,'190,240,255',p);g.fillStyle=`rgba(240,252,255,${p})`;g.beginPath();g.moveTo(1,-18);g.lineTo(5,-12);g.lineTo(1,-5);g.lineTo(-3,-12);g.fill();g.strokeStyle='rgba(225,246,255,.9)';g.lineWidth=.8;g.beginPath();g.moveTo(5,-12);g.lineTo(11,-9);g.moveTo(-3,-12);g.lineTo(-9,-8);g.moveTo(1,-5);g.lineTo(0,1);g.stroke()}
    for(const[x,y,h,l]of[[-13,-24,15,-6],[-7,-29,19,-4],[11,-28,17,5],[15,-22,12,7]]){g.beginPath();g.moveTo(x-3,y);g.lineTo(x+l,y-h);g.lineTo(x+3.4,y);g.closePath();shape(g,lg(g,x,y-h,x,y,'#ffffff','#7cc0e4'),1)}})},
  head(g,J){inH(g,J,()=>{iceRock(g,[-4,-4,1,-7,6,-4,7,2,3,6,-4,5,-6,0]);shape(g,lg(g,-5,-6,6,6,'#d8f2ff','#3c7ea8'),1.2);g.fillStyle=C('#0c2a40');g.fillRect(0,-1.6,6.4,2);dPoly(g,[0,5,2,10,3.4,5,5,9,6,4],C('#e8f8ff'));dEyes(g,[[2,-.7],[5,-.7]],'120,220,255',1)})},
  wpn(g,J){g.save();g.translate(J.hF[0],J.hF[1]);iceRock(g,[-9,-5,-3,-11,7,-9,11,0,7,9,-3,11,-10,5]);shape(g,lg(g,-9,-9,9,9,...ICE),1.4);if(!TINT){dPoly(g,[-3,-11,7,-9,2,-2,-9,-5],'rgba(255,255,255,.6)')}for(const[a,b,x,y]of[[8,-6,17,-9],[11,0,19,2],[7,8,14,13]]){g.beginPath();g.moveTo(a-3,b-3);g.lineTo(x,y);g.lineTo(a-3,b+3);g.closePath();shape(g,C('#e8f8ff'),.9)}g.restore()}};

DRAW.bloom=(g,e)=>{g.scale(e.face,1);const t=tk+e.ph,s=e.st,w=s==='whipW'?clamp(e.t/26,0,1):0,a=s==='whip'?Math.min(1,e.t/4)*(e.t>12?1-(e.t-12)/7:1):0,br=Math.sin(t*.05)*1.4,up=/spores|phase|roar/.test(s)?3*Math.sin(t*.5):0;
  for(let i=0;i<7;i++){const x=-24+i*8,q=Math.sin(t*.06+i);limb(g,[[x*.45,-9],[x*.95,-4+q],[x*1.25+q*2,1]],4.4,i%2?'#5a3466':'#432650')}
  // whip arm
  const tip=a>0?[104*a,-18+8*Math.sin(a*3)]:[22-w*36,-34-w*12];limb(g,[[12,-26],[a>0?46*a:26-w*16,a>0?-24:-40-w*8],tip],5,'#7a4a8e');if(!TINT){g.strokeStyle='#8affb0';g.lineWidth=1;g.beginPath();g.moveTo(12,-26);g.lineTo(a>0?46*a:26-w*16,a>0?-24:-40-w*8);g.lineTo(...tip);g.stroke();dGlow(g,tip[0],tip[1],9,'140,255,180',.7)}
  limb(g,[[-12,-24],[-24,-34+br],[-30,-22+br*2]],4.4,'#5a3466');
  // stalk body with a face of folds
  g.beginPath();g.moveTo(-15,0);g.bezierCurveTo(-20,-16,-11,-26,-13,-38);g.lineTo(13,-38);g.bezierCurveTo(11,-26,21,-16,15,0);g.closePath();shape(g,lg(g,-15,0,16,0,'#5c4a70','#d8c8e0','#4c3a60'),1.5);
  if(!TINT){g.strokeStyle='rgba(70,40,90,.55)';g.lineWidth=.8;for(let i=-3;i<4;i++){g.beginPath();g.moveTo(i*4,-37);g.quadraticCurveTo(i*3+Math.sin(i)*3,-18,i*4.6,-1);g.stroke()}
    g.fillStyle='#1c0c26';g.beginPath();g.ellipse(4,-15,6,4+(/phase|roar|spores/.test(s)?3.4:Math.sin(t*.05)*.6),0,0,6.283);g.fill();g.fillStyle='#f0e6f4';for(let i=0;i<5;i++){dPoly(g,[0+i*2,-18.4,1.6+i*2,-18.4,.8+i*2,-15],'#f0e6f4')}dGlow(g,4,-14,9,'140,255,180',.5)}
  dEyes(g,[[0,-27],[8,-27],[4,-32]],'140,255,170',1.4);
  // the great cap
  g.save();g.translate(0,-36+br-up);g.beginPath();g.moveTo(-36,4);g.bezierCurveTo(-34,-30,34,-30,36,4);g.quadraticCurveTo(0,13,-36,4);g.closePath();shape(g,lg(g,0,-24,0,8,'#ff9ae8','#a43ac0','#4a1468'),1.6);
  if(!TINT){for(const[x,y,r]of[[-22,-7,4],[-9,-15,5],[7,-16,3.6],[20,-9,4.6],[-1,-5,3],[28,-1,2.4],[-30,0,2.4]]){dGlow(g,x,y,r*2.2,'190,255,210',.45);g.fillStyle='#e6ffe8';g.beginPath();g.ellipse(x,y,r,r*.7,0,0,6.283);g.fill()}g.strokeStyle='rgba(50,10,70,.6)';g.lineWidth=.7;for(let i=-6;i<7;i++){g.beginPath();g.moveTo(i*5.4,5.6);g.lineTo(i*2.2,9.6);g.stroke()}g.strokeStyle='rgba(255,220,250,.8)';g.lineWidth=1.2;g.beginPath();g.moveTo(-30,-5);g.bezierCurveTo(-24,-20,-8,-23,2,-22);g.stroke()}
  for(let i=0;i<6;i++){const x=-27+i*11;g.strokeStyle=C('#b48ac8');g.lineWidth=1;g.beginPath();g.moveTo(x,6);g.quadraticCurveTo(x+Math.sin(t*.07+i)*3,14,x+Math.sin(t*.05+i)*4,18);g.stroke();if(!TINT)dGlow(g,x+Math.sin(t*.05+i)*4,18,4,'140,255,180',.7)}g.restore()};

DRAW.archiv=(g,e,al)=>{g.scale(e.face,1);const t=tk+al+e.ph,s=e.st,b=Math.sin(t*.06)*2,wu=s==='tomeW'?clamp(e.t/28,0,1):0,dv=s==='tome',ca=/pages|script|quills|phase|roar/.test(s);g.translate(0,b);if(dv)g.rotate(.5);
  // orbiting books
  for(let i=0;i<5;i++){const a=t*.035+i*1.257,x=Math.cos(a)*27,y=-30+Math.sin(a)*8;if(Math.sin(a)>0)continue;bookFig(g,x,y,.8,['#8a1c24','#1c4a7a','#2a6a3a','#7a4a1a','#5a2a7a'][i],t+i*9)}
  // long robe
  g.beginPath();g.moveTo(-8,-34);g.quadraticCurveTo(-15,-16,-13,-2);for(let i=0;i<=6;i++)g.lineTo(-13+i*26/6,-1+(i%2?4:0)+Math.sin(t*.12+i)*1.4);g.quadraticCurveTo(14,-18,8,-34);g.closePath();shape(g,lg(g,-13,0,13,0,'#1c1018','#5a2c36','#26141c'),1.4);
  if(!TINT){g.strokeStyle='#e0b04a';g.lineWidth=1;g.beginPath();g.moveTo(1,-33);g.quadraticCurveTo(4,-16,2,-1);g.moveTo(-5,-32);g.quadraticCurveTo(-8,-16,-6,-1);g.stroke();for(let y=-28;y<-4;y+=5){g.fillStyle='#e0b04a';g.fillRect(-2.6,y,4.4,.8)}}
  limb(g,[[-6,-32],[-14,-26],[-16,ca?-40:-20]],3.4,'#3a1c26');
  // shoulders of stacked pages
  g.beginPath();g.moveTo(-12,-31);g.quadraticCurveTo(-9,-39,0,-38);g.quadraticCurveTo(9,-39,12,-31);g.quadraticCurveTo(0,-27,-12,-31);shape(g,lg(g,0,-39,0,-28,'#f0e0b8','#a8854a'),1.2);if(!TINT){g.strokeStyle='rgba(100,60,20,.5)';g.lineWidth=.5;for(let i=0;i<4;i++){g.beginPath();g.moveTo(-10+i,-31-i*1.7);g.quadraticCurveTo(0,-28-i*1.9,10-i,-31-i*1.7);g.stroke()}}
  // hood with a page for a face
  g.beginPath();g.moveTo(-7,-36);g.quadraticCurveTo(-9,-50,1,-52);g.quadraticCurveTo(10,-50,8,-37);g.quadraticCurveTo(1,-33,-7,-36);shape(g,lg(g,-8,-50,8,-36,'#5a2c36','#1c1018'),1.3);
  g.beginPath();g.moveTo(-2,-47);g.lineTo(7,-46);g.lineTo(6.4,-36);g.lineTo(-1.4,-36.6);g.closePath();shape(g,C('#f2e4c0'),1);if(!TINT){g.fillStyle='rgba(90,50,20,.7)';for(let i=0;i<3;i++)g.fillRect(0,-39.6+i*1.3,5,.5)}dEyes(g,[[1,-43],[5,-42.8]],'255,190,80',.9);
  // the great book
  const hx=dv?16:lerp(12,4,wu),hy=dv?-14:lerp(ca?-38:-24,-54,wu);limb(g,[[6,-32],[lerp(12,10,wu),lerp(-28,-42,wu)],[hx,hy]],3.4,'#5a2c36');bookFig(g,hx+5,hy-2,dv||wu>.3?2.1:1.5,'#a8202c',t,1);
  for(let i=0;i<5;i++){const a=t*.035+i*1.257,x=Math.cos(a)*27,y=-30+Math.sin(a)*8;if(Math.sin(a)<=0)continue;bookFig(g,x,y,1,['#8a1c24','#1c4a7a','#2a6a3a','#7a4a1a','#5a2a7a'][i],t+i*9)}};
function bookFig(g,x,y,s,c,t,big){g.save();g.translate(x,y);g.scale(s,s);const f=big?.3:Math.sin(t*.12)*.4;for(const d of[-1,1]){g.save();g.scale(d,1);g.rotate(-.22-f*.35);g.beginPath();g.rect(0,-3,6.4,7);shape(g,C(c),.9);if(!TINT){g.fillStyle='#f6ead0';g.fillRect(0,-2.6,5.6,5.8);g.fillStyle='rgba(90,50,20,.6)';for(let i=0;i<3;i++)g.fillRect(1,-1.6+i*1.6,3.6,.5)}g.restore()}if(big&&!TINT)dGlow(g,0,-1,10,'255,210,120',.5);g.restore()}

DRAW.engine=(g,e,al)=>{g.scale(e.face,1);const t=tk+al,s=e.st,run=Math.abs(e.vx)>.3?t*.14*Math.abs(e.vx)*.8:0,hot=/ram|over|phase|roar/.test(s),pw=s==='pressW'?clamp(e.t/26,0,1):0,ps=s==='press',j=hot?Math.sin(t*1.7)*.8:Math.sin(t*.3)*.4;g.translate(0,j);
  // wheels
  const wh=(x,r,c)=>{g.save();g.translate(x,-r);el(g,0,0,r,r);shape(g,C('#2a1608'),1.4);if(!TINT)dGear(g,0,0,r*.96,12,run,c,'#1a0c04');g.restore()};wh(-16,12,'#8a5622');
  // hull
  g.beginPath();g.moveTo(-25,-12);g.lineTo(-24,-30);g.quadraticCurveTo(-18,-41,-4,-41);g.lineTo(12,-39);g.quadraticCurveTo(24,-34,25,-22);g.lineTo(23,-10);g.closePath();shape(g,lg(g,0,-42,0,-8,'#ffd890','#b87a34','#4a2a10'),1.6);
  if(!TINT){g.strokeStyle='rgba(60,30,8,.7)';g.lineWidth=1;g.beginPath();g.moveTo(-9,-41);g.lineTo(-10,-11);g.moveTo(10,-39);g.lineTo(11,-10);g.moveTo(-24,-25);g.lineTo(25,-23);g.stroke();g.fillStyle='#ffe9b4';for(const[x,y]of[[-21,-28],[-12,-38],[-12,-14],[8,-37],[13,-13],[22,-25],[-22,-15]]){g.beginPath();g.arc(x,y,1,0,6.283);g.fill()}
    // furnace face
    g.fillStyle='#1c0a02';g.beginPath();g.arc(17,-24,8.4,0,6.283);g.fill();dGlow(g,17,-24,18,'255,130,40',hot?1:.65);g.fillStyle='#ffd070';g.beginPath();g.arc(17,-23,4.6+(hot?1.6:0),0,6.283);g.fill();g.fillStyle='#2a1204';for(let i=-2;i<3;i++)g.fillRect(16.4+i*3.2,-32,1.2,17);
    dGear(g,0,-25,8,10,-run*.7-t*.02,'#6a3c14','#ffc860')}
  dEyes(g,[[12,-35],[21,-33]],hot?'255,70,30':'255,200,90',1.3);
  // chimneys
  for(const[x,h]of[[-18,17],[-9,22]]){g.beginPath();g.moveTo(x-3,-38);g.lineTo(x-3.4,-38-h);g.lineTo(x-4.6,-40-h);g.lineTo(x+4.6,-40-h);g.lineTo(x+3.4,-38-h);g.lineTo(x+3,-38);g.closePath();shape(g,lg(g,x-4,0,x+4,0,'#5a3414','#e0a458','#3a200c'),1.1);if(!TINT)for(let i=0;i<3;i++){const q=((t*.02+i*.33+x*.1)%1);g.fillStyle=`rgba(${hot?'255,150,80':'210,190,170'},${.4*(1-q)})`;g.beginPath();g.arc(x-q*9,-42-h-q*22,2.6+q*5,0,6.283);g.fill()}}
  wh(15,13,'#c08038');
  // jaw of drills
  for(const y of[-9,-16]){g.save();g.translate(25,y);g.beginPath();g.moveTo(0,-4);g.lineTo(12,0);g.lineTo(0,4);g.closePath();shape(g,lg(g,0,-4,0,4,'#f4f0e4','#8a8478','#4a443c'),1.1);if(!TINT){g.strokeStyle='rgba(40,34,28,.8)';g.lineWidth=.8;for(let i=0;i<3;i++){const o=(i*4+t*(hot?1.6:.4))%11;g.beginPath();g.moveTo(o,-4+o*.34);g.lineTo(o+1.6,4-o*.34);g.stroke()}}g.restore()}
  // hammer arm
  const a=ps?lerp(-1.4,.75,eOut(Math.min(1,e.t/4))):lerp(-.15,-1.4,pw);g.save();g.translate(2,-36);g.rotate(a);limb(g,[[0,0],[34,0]],5,'#8a5622');g.beginPath();g.rect(30,-10,15,20);shape(g,lg(g,30,0,45,0,'#ffe0a0','#a86c2a','#4a2a10'),1.4);if(!TINT){for(let i=0;i<4;i++)dPoly(g,[44,-10+i*5,47,-7.5+i*5,44,-5+i*5],'#f4ead0')}g.restore()};

RIG.cardinal={th:9,sh:9,tor:17,hr:4.2,hsc:1.05,ua:8.6,la:8.4,lw:4,aw:4,legF:'#4a0c18',legB:'#2c060e',armF:'#b01c34',armB:'#6a0e1e',boot:'#1c0408',
  pre(g,J){dCape(g,J.neck[0]-2,J.neck[1]+2,15,38,'#8a1226','#3a0510','#e0b04a')},
  torso(g,J){const H=J.H,w=Math.sin(tk*.06)*1.4;g.beginPath();g.moveTo(H[0]-6.4,H[1]-3);g.lineTo(H[0]+6.4,H[1]-3);g.quadraticCurveTo(H[0]+11+w,H[1]+9,H[0]+11+w,H[1]+18);for(let i=1;i<=7;i++)g.lineTo(H[0]+11+w-i*22/7,H[1]+18+(i%2?-1.6:.6));g.quadraticCurveTo(H[0]-10,H[1]+8,H[0]-6.4,H[1]-3);g.closePath();shape(g,lg(g,H[0]-10,0,H[0]+11,0,'#4a0814','#d02a44','#6a0e1e'),1.3);if(!TINT){g.fillStyle='#f4ead8';g.beginPath();g.moveTo(H[0]-1.6,H[1]-3);g.lineTo(H[0]+3.4,H[1]-3);g.lineTo(H[0]+5+w,H[1]+15);g.lineTo(H[0]-1+w,H[1]+15);g.fill();g.fillStyle='#e0b04a';g.fillRect(H[0]+w*.6,H[1]+5,3.4,.9);g.fillRect(H[0]+1.2+w*.6,H[1]+2.6,.9,7)}
    inT(g,J,()=>{g.beginPath();g.moveTo(-7,1);g.quadraticCurveTo(-10,-9,-7,-16);g.quadraticCurveTo(0,-19,7,-16);g.quadraticCurveTo(10,-8,7,1);g.closePath();shape(g,lg(g,-8,0,8,0,'#5a0a18','#d83048','#6a0e1e'),1.3);g.beginPath();g.moveTo(-10,-11);g.quadraticCurveTo(-7,-19.6,0,-18.4);g.quadraticCurveTo(7,-19.6,10,-11);g.quadraticCurveTo(0,-5.4,-10,-11);shape(g,lg(g,0,-19,0,-7,'#f4ead8','#c8a878'),1.1);if(!TINT){g.strokeStyle='#e0b04a';g.lineWidth=1;g.beginPath();g.moveTo(-10,-11);g.quadraticCurveTo(0,-5.4,10,-11);g.stroke();dGlow(g,1,-9,6,'255,60,80',.8);g.fillStyle='#ff3a50';g.beginPath();g.arc(1,-9,1.8,0,6.283);g.fill()}})},
  head(g,J){inH(g,J,()=>{el(g,.6,.4,3.9,4.4);shape(g,lg(g,0,-4,0,5,'#e8dcd0','#9a8478'),1);if(!TINT){g.fillStyle='#1c0408';g.fillRect(.6,-1,4,1.6);g.fillStyle='#b01428';g.fillRect(2,.6,.8,4.6);g.fillRect(3.8,.6,.6,3.4)}dEyes(g,[[1.8,-.3],[4,-.3]],'255,60,80',.8);
    g.beginPath();g.moveTo(-4.4,-2.6);g.quadraticCurveTo(-6.4,-10,.6,-19);g.quadraticCurveTo(7.4,-10,5,-2.6);g.quadraticCurveTo(0,-4.6,-4.4,-2.6);shape(g,lg(g,-5,0,6,0,'#8a1226','#f03c54','#7a0e20'),1.2);if(!TINT){g.fillStyle='#f0c860';g.fillRect(-.2,-16,1.4,12);g.fillRect(-3,-11,7.2,1.4);g.strokeStyle='#f0c860';g.lineWidth=.9;g.beginPath();g.moveTo(-4.4,-3.4);g.quadraticCurveTo(0,-5.4,5,-3.4);g.stroke()}})},
  wpn(g,J,P){inW(g,J.hF,P.wpn,()=>{limb(g,[[0,-18],[0,32]],1.7,'#2c1a14');if(!TINT){g.fillStyle='#e0b04a';for(const y of[-8,4,16,26])g.fillRect(-1.2,y,2.4,1.2)}g.beginPath();g.moveTo(-1.4,31);g.quadraticCurveTo(14,37,26,20);g.quadraticCurveTo(15,27,1.4,26);g.closePath();shape(g,lg(g,0,36,0,20,'#ffffff','#c8ccd8','#7a1420'),1.2);if(!TINT){g.strokeStyle='rgba(255,60,80,.95)';g.lineWidth=.9;g.beginPath();g.moveTo(0,32.6);g.quadraticCurveTo(14,37,26,20);g.stroke();dGlow(g,15,30,14,'255,50,70',.35)}})}};

DRAW.wyrm=(g,e,al)=>{g.scale(e.face,1);g.translate(0,-e.h/2);const t=tk+al+e.ph,s=e.st,sw=s==='swoop'||s==='swoopW',op=/shards|beam|phase|roar|garden/.test(s)?1:0,v=clamp(Math.abs(e.vx)/3,.3,1.6);const N=15,pt=i=>[-6-i*7.2,Math.sin(t*.11-i*.46)*(sw?3:8)*(i/N+.25)+(sw?0:i*.9)],cols=['#d8c0ff','#a8e4ff','#ffc0f0'];
  // tail to neck
  for(let i=N;i>=0;i--){const[x,y]=pt(i),r=9.6*(1-i/(N+2.5))+1.2,c=cols[i%3];
    for(const d of[-1,1]){g.beginPath();g.moveTo(x-3,y+d*r*.5);g.lineTo(x-5-r*.4,y+d*(r+5+(d<0?4:0)));g.lineTo(x+3,y+d*r*.6);g.closePath();shape(g,lg(g,x,y,x-5,y+d*(r+7),'#6a44d8',c),.9)}
    el(g,x,y,r+1,r);shape(g,lg(g,x,y-r,x,y+r,'#ffffff',c,'#4a2aa8'),1.1);if(!TINT){dPoly(g,[x-r*.5,y-r*.5,x+r*.3,y-r*.8,x+r*.6,y-r*.1,x-r*.1,y],'rgba(255,255,255,.55)')}}
  // wings of glass
  const f=Math.sin(t*.16*v)*.6;for(const d of[-1,1]){g.save();g.translate(-12,-2);g.rotate(d<0?-.35+f*.7:.25-f*.35);g.globalAlpha*=.82;for(let i=0;i<4;i++){const a=-1.15+i*.3,L=44-i*7;g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(a-2)*L*.5,Math.sin(a)*L*.9*(d<0?1:-.5));g.lineTo(Math.cos(a-1.7)*L,Math.sin(a+.3)*L*(d<0?1:-.5));g.closePath();shape(g,lg(g,0,0,-L*.5,-L*.8,'rgba(140,90,240,.9)',['rgba(190,240,255,.8)','rgba(255,200,245,.8)','rgba(225,205,255,.8)','rgba(190,240,255,.8)'][i]),.8)}g.restore()}
  // head
  g.save();g.translate(4,0);const m=op*(.22+.08*Math.sin(t*.6));for(const[x,y,a,b]of[[-4,-6,-20,-19],[-1,-7,-12,-23],[-5,-3,-21,-9]]){g.beginPath();g.moveTo(x-2.4,y+1);g.lineTo(a,b);g.lineTo(x+3,y);g.closePath();shape(g,lg(g,x,y,a,b,'#8a5af0','#ffffff'),1)}
  g.save();g.rotate(m);g.beginPath();g.moveTo(-5,2);g.lineTo(17,4.6);g.lineTo(11,8.4);g.lineTo(-3,9);g.closePath();shape(g,lg(g,0,2,0,9,'#8a6ae0','#3a1c90'),1.1);if(!TINT)for(let i=0;i<4;i++)dPoly(g,[4+i*3,4,5.6+i*3,4,4.8+i*3,.6],'#fff');g.restore();
  g.save();g.rotate(-m*.6);g.beginPath();g.moveTo(-8,3);g.lineTo(-7,-7);g.lineTo(2,-10);g.lineTo(12,-4);g.lineTo(20,1);g.lineTo(17,4);g.closePath();shape(g,lg(g,-6,-9,14,5,'#ffffff','#b898ff','#5a34c8'),1.3);if(!TINT){dPoly(g,[2,-10,12,-4,6,-2,-2,-5],'rgba(255,255,255,.6)');for(let i=0;i<4;i++)dPoly(g,[5+i*3.2,3.4,7+i*3.2,3.6,6+i*3.2,7],'#fff');if(op)dGlow(g,17,4,16,'190,225,255',.9)}dEyes(g,[[5,-3.4]],'90,240,255',1.6);g.restore();g.restore()};

RIG.storm={th:8.6,sh:8.8,tor:14,hr:3.9,hsc:1.05,ua:7.6,la:7.4,lw:4,aw:3.6,legF:'#8ea2c0',legB:'#4a5a76',armF:'#a8bcd8',armB:'#52647e',boot:'#2c3a52',
  pre(g,J){const f=Math.sin(tk*.12)*.12;for(const d of[1,0]){g.save();g.translate(J.neck[0]-3,J.neck[1]+3);g.rotate(-.5-f-d*.28);for(let i=0;i<7;i++){g.save();g.rotate(-i*.17);g.beginPath();g.moveTo(0,-1.4);g.quadraticCurveTo(-16,-5+i*.4,-34+i*2.6,2);g.quadraticCurveTo(-16,3.4,0,1.6);g.closePath();shape(g,lg(g,0,0,-32,0,d?'#4a5c7c':'#8ea6cc',d?'#8aa0c4':'#ffffff'),.8);g.restore()}g.restore()}},
  torso(g,J){const H=J.H;g.beginPath();g.moveTo(H[0]-5.4,H[1]-2);g.lineTo(H[0]+5.6,H[1]-2);g.lineTo(H[0]+7.4,H[1]+8);g.lineTo(H[0]+2.4,H[1]+5.6);g.lineTo(H[0],H[1]+10);g.lineTo(H[0]-2.6,H[1]+5.6);g.lineTo(H[0]-7,H[1]+8);g.closePath();shape(g,lg(g,0,H[1]-2,0,H[1]+9,'#3a5aa8','#1c2c60'),1.1);
    inT(g,J,()=>{g.beginPath();g.moveTo(-5.4,1);g.lineTo(-7.6,-11);g.quadraticCurveTo(0,-17,7.6,-11);g.lineTo(5.4,1);g.closePath();shape(g,lg(g,-7,-12,7,0,'#ffffff','#9ab0d0','#4a5c7c'),1.3);if(!TINT){g.strokeStyle='#e8c870';g.lineWidth=.9;g.beginPath();g.moveTo(-6.6,-11);g.lineTo(0,-5);g.lineTo(6.6,-11);g.stroke();const p=.6+.4*Math.sin(tk*.3);dGlow(g,0,-7.6,8,'170,215,255',p);dPoly(g,[1.4,-12,-2.4,-7,-.2,-7,-1.6,-2.6,2.6,-8,.4,-8],'#fff')}
      for(const x of[-7.4,7.4]){el(g,x,-11.6,4.6,3.4,x>0?.3:-.3);shape(g,lg(g,x,-15,x,-8,'#ffffff','#5a6c8c'),1.1)}})},
  head(g,J){inH(g,J,()=>{g.beginPath();g.moveTo(-3,-4);g.quadraticCurveTo(-7,-13,-17+Math.sin(tk*.1)*2,-9);g.quadraticCurveTo(-10,-7,-11,-2);g.quadraticCurveTo(-7,-5,-3,-1);shape(g,lg(g,-15,0,0,0,'#2a4aa0','#6a9aff'),1);
    g.beginPath();g.arc(0,-.6,4.8,Math.PI,0);g.lineTo(5.6,2);g.lineTo(3,5.6);g.lineTo(-4,4.6);g.closePath();shape(g,lg(g,-4,-5,4,5,'#ffffff','#a8bcd8','#52647e'),1.1);g.fillStyle=C('#0c1426');g.beginPath();g.moveTo(.4,-1.4);g.lineTo(5.4,-.8);g.lineTo(5,.8);g.lineTo(2.6,.6);g.lineTo(2.4,4);g.lineTo(1.4,.4);g.fill();dEyes(g,[[3.4,-.4]],'130,210,255',1);
    for(const[a,b]of[[-2,-4.6],[2,-5]]){g.beginPath();g.moveTo(a-1,b+1);g.lineTo(a-3,b-6);g.lineTo(a+1.4,b);g.closePath();shape(g,C('#e8c870'),.8)}})},
  wpn(g,J,P){inW(g,J.hF,P.wpn,()=>{limb(g,[[0,-16],[0,14]],1.8,'#3a4a6a');g.beginPath();g.moveTo(-4.6,12);g.quadraticCurveTo(0,17,4.6,12);g.lineTo(1.6,46);g.lineTo(0,50);g.lineTo(-1.6,46);g.closePath();shape(g,lg(g,-4,0,4,0,'#5a6c8c','#ffffff','#8ea6cc'),1.1);if(!TINT){g.strokeStyle='#3a6ae0';g.lineWidth=1;for(let y=17;y<44;y+=6){const w=4*(1-(y-12)/38);g.beginPath();g.moveTo(-w,y);g.lineTo(w,y+3);g.stroke()}dGlow(g,0,46,12,'170,215,255',.7);if(tk%6<3)dZig(g,-4,18,2,48,'rgba(190,225,255,.9)',1,tk>>1)}})}};

DRAW.pharaoh=(g,e,al)=>{g.scale(e.face,1);const t=tk+al+e.ph,s=e.st,b=Math.sin(t*.07)*1.6,cw=s==='crookW'?clamp(e.t/24,0,1):0,ck=s==='crook',up=/scarabs|devils|sun|tomb|phase|roar/.test(s);g.translate(0,b-4);
  // sun disc behind the head
  if(!TINT){const r=17+Math.sin(t*.06);dGlow(g,0,-52,34,'255,200,90',.5);g.strokeStyle='#ffd870';g.lineWidth=2.2;g.beginPath();g.arc(0,-52,r,0,6.283);g.stroke();g.strokeStyle='#b0762a';g.lineWidth=.7;g.beginPath();g.arc(0,-52,r-2.6,0,6.283);g.stroke();for(let i=0;i<12;i++){const a=i*.5236+t*.01;dPoly(g,[Math.cos(a-.09)*r,-52+Math.sin(a-.09)*r,Math.cos(a)*(r+6),-52+Math.sin(a)*(r+6),Math.cos(a+.09)*r,-52+Math.sin(a+.09)*r],'#ffd870')}}
  // trailing wrappings
  for(let i=0;i<5;i++){const x=-8+i*4;g.strokeStyle=OUT;g.lineWidth=3.4;g.beginPath();g.moveTo(x,-16);g.quadraticCurveTo(x-4+Math.sin(t*.08+i)*4,-6,x-8+Math.sin(t*.07+i)*5,6+i%2*4);g.stroke();g.strokeStyle=C(i%2?'#e8d4a0':'#c0a468');g.lineWidth=2.2;g.stroke()}
  limb(g,[[-8,-38],[-17,-33],[up?-21:-15,up?-48:-22]],3.8,'#c0a468');
  // body: coffin shape in lapis and gold
  g.beginPath();g.moveTo(-7,-8);g.lineTo(-12,-30);g.quadraticCurveTo(-12,-43,0,-43);g.quadraticCurveTo(12,-43,12,-30);g.lineTo(7,-8);g.quadraticCurveTo(0,-4,-7,-8);g.closePath();shape(g,lg(g,-12,0,12,0,'#8a5a18','#ffe08a','#a06c20'),1.5);
  if(!TINT){for(let i=0;i<6;i++){const y=-36+i*5,w=11-i*.9;g.fillStyle=i%2?'#b03a24':'#1c5a9a';g.fillRect(-w+.6,y,w*2-1.2,2.4)}g.fillStyle='#f4d070';for(const d of[-1,1]){g.beginPath();g.moveTo(0,-32);g.quadraticCurveTo(d*7,-38,d*11,-33);g.quadraticCurveTo(d*7,-30,0,-27);g.fill()}dGlow(g,0,-30,7,'90,230,240',.8);el(g,0,-30,2.6,3.2);shape(g,'#1a8a9a',.8)}
  // head: nemes and mask
  g.beginPath();g.moveTo(-10,-38);g.lineTo(-8,-55);g.quadraticCurveTo(0,-63,8.4,-55);g.lineTo(10,-38);g.lineTo(5,-41);g.lineTo(-5,-41);g.closePath();shape(g,lg(g,-10,0,10,0,'#14407a','#3a86d0','#123868'),1.3);if(!TINT){g.strokeStyle='#ffd870';g.lineWidth=1;for(let i=0;i<5;i++){g.beginPath();g.moveTo(-8.4-i*.3,-53+i*3.4);g.lineTo(-4.6,-52+i*3);g.moveTo(8.4+i*.3,-53+i*3.4);g.lineTo(6.4,-52+i*3);g.stroke()}}
  el(g,1.4,-49,5.2,6.2);shape(g,lg(g,-3,-54,6,-43,'#fff0b0','#e0a838','#8a5a18'),1.1);dEyes(g,[[0,-50],[4.4,-50]],'90,240,255',1);if(!TINT){g.strokeStyle='#14202c';g.lineWidth=.8;g.beginPath();g.moveTo(-2,-50);g.lineTo(-4,-48.8);g.moveTo(5.8,-50);g.lineTo(6.8,-49);g.moveTo(.4,-45.6);g.lineTo(3.6,-45.6);g.stroke()}
  g.beginPath();g.rect(.6,-43.6,2.2,6);shape(g,C('#1c5a9a'),.8);g.beginPath();g.moveTo(1,-56);g.quadraticCurveTo(6,-60,3.4,-64);g.quadraticCurveTo(0,-62,1,-56);shape(g,C('#ffd870'),.8);
  // crook
  const a=ck?lerp(-1.7,1.9,eOut(Math.min(1,e.t/6))):up?-.15:lerp(.25,-1.7,cw),hx=9+Math.sin(a)*9,hy=-34-Math.cos(a)*6;limb(g,[[8,-38],[13,-33],[hx,hy]],3.8,'#e8d4a0');g.save();g.translate(hx,hy);g.rotate(a);limb(g,[[0,18],[0,-34]],2,'#c08a2a');g.strokeStyle=OUT;g.lineWidth=4;g.beginPath();g.moveTo(0,-33);g.quadraticCurveTo(0,-47,9,-45);g.quadraticCurveTo(15,-42,10,-37);g.stroke();g.strokeStyle=C('#ffd870');g.lineWidth=2.4;g.stroke();if(!TINT){g.fillStyle='#1c5a9a';for(let y=-28;y<14;y+=8)g.fillRect(-1.2,y,2.4,3);dGlow(g,7,-40,12,'255,220,120',.7)}g.restore()};

/* the reflection: your own hero, cut out of black glass */
function mirrorFig(g,cls,P,al){const R=RIG[cls]||RIG.knight,T0=TINT;g.globalAlpha*=al;for(const[dx,dy]of[[-.9,0],[.9,0],[0,-.9],[0,.6]]){g.save();g.translate(dx,dy);TINT='#eef3ff';drawRig(g,R,P);g.restore()}TINT='#0c0e20';const J=drawRig(g,R,P);TINT=T0;g.globalAlpha/=al;
  if(!T0){g.save();g.globalCompositeOperation='lighter';dGlow(g,J.head[0]+1.6,J.head[1],5,'255,255,255',.9);g.fillStyle='#fff';g.fillRect(J.head[0]+.8,J.head[1]-.5,2.8,1);g.restore()}return J}
DRAW.mirror=(g,e,al)=>{const P=enemyPose(e,al);P.cast=1;if(P.dead)g.rotate(-P.dead*1.45*e.face);g.scale(e.face*1.3,1.3);const c=e.cls||pl&&pl.cls||'knight',m=CUR_E&&CUR_E.st;if((CLS[c]&&CLS[c].base||c)==='ranger')P.aim=/volley/.test(m||'')?1.57:P.wpn;
  if(TINT){drawRig(g,RIG[c]||RIG.knight,P);return}dGlow(g,0,-14,26,'200,215,255',.35);if(Math.abs(e.vx)>1.4)for(let i=2;i>0;i--){g.save();g.translate(-i*6,0);mirrorFig(g,c,P,.22/i);g.restore()}mirrorFig(g,c,P,1);
  if(tk%50<4){g.fillStyle='rgba(255,255,255,.8)';g.fillRect(-8,-30+hr(tk>>2,1,1)*26,16,.8)}};

RIG.first={th:11,sh:11,tor:20,hr:4.8,hsc:1.2,ua:10.4,la:10,lw:6.4,aw:5.8,legF:'#3c2c34',legB:'#1e1418',armF:'#4c3840',armB:'#241a20',boot:'#d8a838',
  pre(g,J){if(!TINT){// eclipse halo
      const x=J.head[0]-1,y=J.head[1]-2,r=19+Math.sin(tk*.05);dGlow(g,x,y,40,'255,170,60',.55);g.strokeStyle='#ffe49a';g.lineWidth=2;g.beginPath();g.arc(x,y,r,0,6.283);g.stroke();for(let i=0;i<16;i++){const a=i*.3927-tk*.008,L=i%2?5:9;dPoly(g,[x+Math.cos(a-.07)*r,y+Math.sin(a-.07)*r,x+Math.cos(a)*(r+L),y+Math.sin(a)*(r+L),x+Math.cos(a+.07)*r,y+Math.sin(a+.07)*r],'#ffcf5a')}}
    dCape(g,J.neck[0]-3,J.neck[1]+2,22,46,'#a01a2c','#3c0810','#ffd860')},
  torso(g,J){const H=J.H;g.beginPath();g.moveTo(H[0]-8,H[1]-2);g.lineTo(H[0]+8,H[1]-2);g.lineTo(H[0]+11,H[1]+12);g.lineTo(H[0]+4,H[1]+9);g.lineTo(H[0]+1,H[1]+16);g.lineTo(H[0]-3,H[1]+9);g.lineTo(H[0]-10,H[1]+12);g.closePath();shape(g,lg(g,0,H[1]-2,0,H[1]+15,'#7a1424','#2c0608'),1.3);if(!TINT){g.strokeStyle='#ffd860';g.lineWidth=1;g.beginPath();g.moveTo(H[0]+11,H[1]+12);g.lineTo(H[0]+4,H[1]+9);g.lineTo(H[0]+1,H[1]+16);g.lineTo(H[0]-3,H[1]+9);g.lineTo(H[0]-10,H[1]+12);g.stroke()}
    inT(g,J,()=>{g.beginPath();g.moveTo(-8,2);g.lineTo(-11,-15);g.quadraticCurveTo(0,-23,11,-15);g.lineTo(8,2);g.closePath();shape(g,lg(g,-11,-18,11,0,'#6a5058','#2c1e24','#120a0c'),1.6);if(!TINT){g.strokeStyle='#ffd860';g.lineWidth=1.3;g.beginPath();g.moveTo(-10,-14);g.quadraticCurveTo(0,-8,10,-14);g.moveTo(-8,0);g.lineTo(8,0);g.moveTo(0,-11);g.lineTo(0,0);g.stroke();const p=.65+.3*Math.sin(tk*.09);dGlow(g,0,-10,13,'255,190,70',p);dPoly(g,[0,-15,4,-10,0,-4,-4,-10],'#fff3c0')}
      for(const x of[-11,11]){el(g,x,-16,7,5,x>0?.3:-.3);shape(g,lg(g,x,-21,x,-11,'#ffe49a','#b8801a','#5a3a08'),1.4);for(let i=0;i<3;i++){g.beginPath();g.moveTo(x-4+i*3.4,-19);g.lineTo(x-4+i*4.2+(x>0?3:-3),-29+i%2*2);g.lineTo(x-1+i*3.4,-19);g.closePath();shape(g,C('#ffd860'),.8)}}})},
  head(g,J){inH(g,J,()=>{g.beginPath();g.moveTo(-5,-3);g.quadraticCurveTo(0,-7,5.4,-3);g.lineTo(5.6,3);g.lineTo(2.4,7);g.lineTo(-3.6,5.4);g.closePath();shape(g,lg(g,-4,-5,5,6,'#5a444c','#1c1216'),1.2);g.fillStyle=C('#060304');g.fillRect(.2,-1.6,5.4,2);dEyes(g,[[1.6,-.7],[4.4,-.7]],'255,200,70',1.1);if(!TINT){g.strokeStyle='#f4ead8';g.lineWidth=1;for(let i=0;i<4;i++){g.beginPath();g.moveTo(-1+i*1.6,4.6);g.quadraticCurveTo(-2+i*1.7+Math.sin(tk*.07+i),10,-3+i*1.9,14+Math.sin(tk*.06+i)*1.4);g.stroke()}}
    g.beginPath();g.moveTo(-6,-2.6);g.lineTo(-8,-13);g.lineTo(-3.4,-8);g.lineTo(-1.4,-17);g.lineTo(1.4,-9);g.lineTo(5,-16.4);g.lineTo(5,-8);g.lineTo(9,-12);g.lineTo(6.4,-2.6);g.quadraticCurveTo(0,-5.6,-6,-2.6);g.closePath();shape(g,lg(g,0,-16,0,-3,'#fff6c8','#ffcf4a','#9a6410'),1.2);if(!TINT){for(const[x,c]of[[-4,'#e0304a'],[.6,'#4ad0ff'],[4.8,'#e0304a']]){g.fillStyle=c;g.beginPath();g.arc(x,-6,1.1,0,6.283);g.fill()}}})},
  wpn(g,J,P){inW(g,J.hF,P.wpn,()=>{g.save();g.scale(1.9,2);sword(g,19,3,false,{len:25,w:3.4,c:['#fffbe8','#ffcf5a','#8a4a10'],gd:'#ffe49a',gw:5.4,rune:'rgba(255,255,255,1)',glow:'255,190,70'});g.restore()})}};

/* ---------- entrances ---------- */
{const _si=startIntro;startIntro=function(){_si();if(!bi||!DB[bi.def.k])return;const e=bi.e,b=DB[e.k],fy=ARN.fy*TS;e.eyes=0;e.cls=pl.cls;
  if(b.rise==='rise')e.yo=e.h+14;if(b.rise==='drop')e.yo=-240;if(b.rise==='fade'){e.alpha=0;if(b.fly){e.y=fy-e.h-56;e.py=e.y}}if(b.low)e.y=e.py=fy-e.h-8}}
{const _ui=updIntro;updIntro=function(){const b0=bi;if(!b0||!DB[b0.def.k])return _ui();const e=b0.e,b=DB[e.k],cx=e.x+e.w/2,fy=ARN.fy*TS,lt=b0.t+1-70,c='rgb('+b.col+')';_ui();if(!bi)return;
  if(bi.t>=215){e.yo=0;e.alpha=1;e.eyes=1}
  if(lt===16){sfx('rumble');doShake(4)}
  if(b.rise==='rise'){if(lt>0&&lt<56&&tk%3===0)burst(cx+rf(-e.w,e.w)*.7,fy,c,2,{sp:1.2,up:1.6,glow:1,life:22});if(lt>=52&&lt<=110){e.yo=(e.h+14)*(1-eOut((lt-52)/58));if(tk%2===0){doShake(1.6);burst(cx+rf(-e.w,e.w)*.6,fy,c,4,{sp:2.4,up:2.4,glow:1,life:28})}}}
  if(b.rise==='drop'){if(lt>30&&lt<84&&tk%5===0)parts.push({x:cx+rf(-20,20),y:3*TS,vx:0,vy:rf(1,3),g:.1,life:40,max:40,c:'#8a8490',s:1.6,fric:1});if(lt>=78&&lt<=92)e.yo=-240*(1-((lt-78)/14)**2);if(lt===92){e.yo=0;doShake(20);sfx('smash',cx);sfx('boomBig',cx);burst(cx,fy,c,60,{sp:4.4,up:1.8,glow:1,life:36});rings.push({x:cx,y:fy,r:80,t:0,c:b.col})}}
  if(b.rise==='fade'){if(lt>0&&lt<96&&tk%2===0){const a=rf(0,6.283),r=rf(50,110);parts.push({x:cx+Math.cos(a)*r,y:e.y+e.h/2+Math.sin(a)*r*.6,vx:-Math.cos(a)*r/34,vy:-Math.sin(a)*r*.6/34,g:0,life:34,max:34,c,s:1.2,glow:1,fric:1})}if(lt>=60&&lt<=104)e.alpha=clamp((lt-60)/44,0,1)*(lt%7<2?.5:1)}
  if(lt===100){e.eyes=1;sfx('growl',cx)}
  if(lt===122){e.st='roar';e.t=0;e.yo=0;e.alpha=1;sfx('roar',cx);sfx('boomBig',cx);doShake(15);if(fxOn.flash())flashW=Math.max(flashW,8);rings.push({x:cx,y:e.y+e.h*.4,r:80,t:0,c:b.col});rings.push({x:cx,y:e.y+e.h*.4,r:130,t:-4,c:b.col});burst(cx,e.y+e.h*.4,c,60,{sp:4.2,glow:1,life:38})}}}

/* ---------- the end of the long road ---------- */
{const _k=killEnemy;killEnemy=function(e){const was=e.dead;_k(e);if(was||!e.dead||!DB[e.k])return;if(e.k==='first'&&depth===RUNLEN)pickups.push({x:e.x+e.w/2-5,y:e.y+10,w:10,h:10,vy:-3,k:'amulet',t:0})}}
{const _er=endRun;endRun=function(won){if(won&&depth>=RUNLEN&&!daily)grant('throne');return _er.apply(this,arguments)}}
END_TXT.deep=['The First King kneels at last, and the black sun goes out.','The Amulet was his heart. You close your hand, and it is only a stone.','Fifteen floors above you, the door is open. It is morning.'];
CAPES.push({id:'firstk',n:"First King's black and gold",c:['#e0a82a','#1c1014'],req:'Take the Last Throne on floor 15 with this hero.',ok:c=>cosStored(c,'cape','firstk')});
{const i=CREDITS.findIndex(c=>/Drowned King/.test(c[0]));if(i>0)CREDITS.splice(i+1,0,['Rimehold, Mother Mycel, the Archivist','n'],['Old Grinder, the Crimson Cardinal','n'],['The Prism Wyrm, the Storm Marshal','n'],['The Scarab Pharaoh, your own Reflection','n'],['The First King','n'])}
/* the last ending, after the Hollow God: the mask goes dark, you climb past fifty doors, and it is morning */
{const _de=drawEnding;drawEnding=function(E){_de(E);if(E.kind!=='deep'||E.t>=E.creditsAt)return;
  const g=E.g,W=960,H=540,t=E.t,p=t/E.creditsAt,A=.3,B=.61,fin=clamp((t-E.creditsAt+50)/50,0,1),cut=x=>clamp(1-Math.abs(p-x)/.025,0,1);g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;
  if(p<A){const q=p/A;g.fillStyle='#07060a';g.fillRect(0,0,W,H);const x=W*.57,y=H*.7+q*26;dGlow(g,x,y-120,330*(1-q*.6),'255,240,200',.3*(1-q));
    g.lineWidth=2;for(let i=0;i<5;i++){const r=((i*90-t*.9)%450+450)%450;g.strokeStyle=`rgba(255,240,200,${.22*(1-q)*(1-r/450)})`;g.beginPath();g.arc(x,y-120,r,0,6.283);g.stroke()}
    if(DRAW.hollowgod){g.save();g.globalAlpha=1-q*.85;g.translate(x,y);g.rotate(q*.16);g.scale(5,5);const w=ET.hollowgod.w,h=ET.hollowgod.h;try{DRAW.hollowgod(g,{k:'hollowgod',w,h,st:'rest',t:30,face:-1,hp:0,max:1,vx:0},0)}catch(e){}g.restore()}
    for(let i=0;i<70;i++){const k=(q*1.4-hr(i,1,2)*.6);if(k<=0)continue;g.fillStyle=`rgba(240,236,224,${.8*Math.max(0,1-k)})`;const s=2+hr(i,3,4)*6;g.fillRect(x+(hr(i,5,6)-.5)*220+Math.sin(t*.03+i)*8,y-220+hr(i,7,8)*200+k*k*210,s,s*.7)}
    g.fillStyle='#120f14';g.fillRect(0,H*.8,W,H*.2);g.fillStyle='#2c2630';g.fillRect(0,H*.8,W,2);endHero(g,250,H*.8,E.cls,0,.35)}
  else if(p<B){const q=ease((p-A)/(B-A)),f=q*49,hx=390,hy=372,D=74,U=36;const sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,`rgb(${lerp(8,60,q)|0},${lerp(7,48,q)|0},${lerp(12,52,q)|0})`);sky.addColorStop(1,'#060508');g.fillStyle=sky;g.fillRect(0,0,W,H);
    dGlow(g,W,0,300+500*q,'255,210,140',.5*q);
    for(let i=Math.floor(f)-7;i<f+10;i++){const x=hx+(i-f)*D,y=hy-(i-f)*U,d=50-i;if(d>=1&&d<=50){const c=BIO[d]?BIO[d].col:'255,200,140',on=i<f+.4;dGlow(g,x,y-34,on?62:34,c,on?.75:.3);g.fillStyle='#1c1820';g.beginPath();g.moveTo(x-19,y);g.lineTo(x-19,y-46);g.arc(x,y-46,19,Math.PI,0);g.lineTo(x+19,y);g.fill();g.fillStyle=`rgba(${c},${on?.8:.22})`;g.beginPath();g.moveTo(x-13,y);g.lineTo(x-13,y-45);g.arc(x,y-45,13,Math.PI,0);g.lineTo(x+13,y);g.fill()}
      g.fillStyle='#141016';g.fillRect(x-D/2,y,D+1,H);g.fillStyle='#4a4048';g.fillRect(x-D/2,y,D+1,3)}
    endHero(g,hx,hy,E.cls,t*1.6,.5);const n=Math.max(1,50-Math.round(f));g.font='34px "Pirata One",serif';g.textAlign='left';g.fillStyle='rgba(255,236,200,.85)';g.fillText('Floor '+n,W-220,H-40)}
  else{const q=(p-B)/(1-B),dawn=clamp(q*1.5,0,1),sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,`rgb(${lerp(40,110,dawn)|0},${lerp(40,150,dawn)|0},${lerp(80,205,dawn)|0})`);sky.addColorStop(1,`rgb(${lerp(190,255,dawn)|0},${lerp(100,214,dawn)|0},${lerp(80,150,dawn)|0})`);g.fillStyle=sky;g.fillRect(0,0,W,H);
    const sx=W*.74,sy=H*.66-dawn*110;dGlow(g,sx,sy,230+dawn*230,'255,220,140',.8);g.fillStyle='#fff4cc';g.beginPath();g.arc(sx,sy,46,0,6.283);g.fill();
    for(const[c1,c2,b,a]of[[150,110,190,40],[92,74,130,30]]){g.fillStyle=`rgb(${lerp(c1*.6,c1,dawn)|0},${lerp(c2*.6,c2,dawn)|0},${c2+14})`;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=30)g.lineTo(x,H-b-Math.sin(x*.008+b)*a-Math.sin(x*.021+b)*a*.3);g.lineTo(W,H);g.fill()}
    g.strokeStyle='rgba(40,30,40,.7)';g.lineWidth=2;for(let i=0;i<6;i++){const x=(t*.7+i*46+i%2*20)%(W+80)-20,y=130+i%3*26+Math.sin(t*.02+i)*6,f=Math.sin(t*.2+i)*5;g.beginPath();g.moveTo(x-8,y-f);g.quadraticCurveTo(x-3,y-3,x,y);g.quadraticCurveTo(x+3,y-3,x+8,y-f);g.stroke()}
    const gy=H-84;g.fillStyle='#241c1c';g.beginPath();g.moveTo(0,H);g.lineTo(0,gy);g.lineTo(W,gy);g.lineTo(W,H);g.fill();g.fillStyle='#5a7a3a';g.fillRect(0,gy-2,W,5);
    // the way out: a broken arch in the hill
    g.fillStyle='#2e2628';g.beginPath();g.moveTo(0,gy);g.lineTo(0,gy-240);g.quadraticCurveTo(120,gy-250,210,gy-150);g.lineTo(236,gy);g.fill();g.fillStyle='#6a5c54';g.beginPath();g.moveTo(66,gy);g.lineTo(66,gy-92);g.arc(118,gy-92,52,Math.PI,0);g.lineTo(170,gy);g.fill();g.fillStyle='#0a0709';g.beginPath();g.moveTo(80,gy);g.lineTo(80,gy-90);g.arc(118,gy-90,38,Math.PI,0);g.lineTo(156,gy);g.fill();
    // the camp, and the ones who waited
    for(const[x,s]of[[760,1],[862,.8]]){g.fillStyle='#7a3a2a';g.beginPath();g.moveTo(x-58*s,gy);g.lineTo(x,gy-86*s);g.lineTo(x+58*s,gy);g.fill();g.fillStyle='#2a1614';g.beginPath();g.moveTo(x-16*s,gy);g.lineTo(x,gy-58*s);g.lineTo(x+16*s,gy);g.fill()}
    dGlow(g,660,gy-12,70+Math.sin(t*.3)*8,'255,150,60',.7);for(const[o,c,z]of[[-7,'#ff8a30',20],[0,'#ffd070',30],[7,'#ff9a40',18]]){g.fillStyle=c;g.beginPath();g.moveTo(660+o-6,gy);g.quadraticCurveTo(660+o-5,gy-z*.6,660+o+Math.sin(t*.25+o)*3,gy-z-Math.sin(t*.4+o)*4);g.quadraticCurveTo(660+o+6,gy-z*.5,660+o+6,gy);g.fill()}
    for(const[x,s,c]of[[606,1.05,'#4a2a22'],[706,.95,'#2a3a4a'],[628,.8,'#3a3a24']]){const b=Math.sin(t*.07+x)*1.2;g.fillStyle=c;g.beginPath();g.moveTo(x-10*s,gy);g.quadraticCurveTo(x-9*s,gy-44*s+b,x,gy-48*s+b);g.quadraticCurveTo(x+9*s,gy-44*s+b,x+10*s,gy);g.fill();g.beginPath();g.arc(x,gy-55*s+b,8*s,0,6.283);g.fill()}
    endHero(g,lerp(118,540,clamp(q*1.15,0,1)),gy,E.cls,q<.87?t:0,.3+.7*dawn);
    for(let i=0;i<40;i++){const yy=H-((t*.5+hr(i,4,5)*560)%560);g.fillStyle=`rgba(255,235,170,${.55*hr(i,6,7)*dawn})`;g.fillRect(hr(i,2,3)*W,yy,2,2)}}
  const dark=Math.max(cut(A),cut(B),clamp(1-t/40,0,1),fin);if(dark>0){g.fillStyle=`rgba(0,0,0,${dark})`;g.fillRect(0,0,W,H)}
  const L=END_TXT.deep,seg=E.creditsAt/(L.length+.25);g.font='italic 26px Rubik,sans-serif';g.textAlign='center';L.forEach((s,i)=>{const lt=t-i*seg-30,a=clamp(lt/40,0,1)*clamp((seg-lt)/30,0,1)*(1-fin);if(a<=0)return;g.globalAlpha=a;g.lineWidth=5;g.lineJoin='round';g.strokeStyle='rgba(10,6,10,.75)';g.strokeText(s,W/2,70);g.fillStyle='#fff4dc';g.fillText(s,W/2,70);g.globalAlpha=1});
  if(E.unlocks.length&&t>E.creditsAt*.68){g.globalAlpha=clamp((t-E.creditsAt*.68)/30,0,1)*(1-fin);g.font='600 18px Rubik,sans-serif';g.fillStyle='#ffe49a';E.unlocks.forEach((u,i)=>g.fillText('Unlocked: '+u,W/2,H-46+i*24));g.globalAlpha=1}
  g.font='600 13px Rubik,sans-serif';g.textAlign='right';g.fillStyle='rgba(255,240,210,.6)';g.fillText((onPad()?padName(9):onTouch()?'Tap':'Esc')+': skip',W-16,H-14)}}
