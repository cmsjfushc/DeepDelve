/* Deepdelve: boss overhaul. Phase 2 at half health with a roar and new moves, a guaranteed punish window
   after every big attack, a dramatic poise break, and a slow-motion kill. Wind-ups are never shorter than
   FEEL.bossWindMin (patched into the boss AI), and every attack can be rolled through or jumped. */
const BIGATK=['slam','charge','leap','sweep','spearW','rainW','quake','meteor','spew','spiral'];
const NEWMOVE={boss:'meteorW',gaoler:'quakeW',vermin:'spewW',abbot:'spiralW'};
Object.assign(TELE.boss,{meteorW:'r'});Object.assign(TELE.gaoler,{quakeW:'r'});Object.assign(TELE.vermin,{spewW:'w'});Object.assign(TELE.abbot,{spiralW:'w'});
let globs=[],bwarn=[];
function startPhase(e){const def=BOSSES[depth-1]||{name:'',col:'255,200,150'},cx=e.x+e.w/2,cy=e.y+e.h/2;
  e.ph2=1;e.st='phase';e.t=0;e.vx=0;e.restMin=0;e.nmCd=60;sfx('phase2',cx);hitstop(18);doShake(10);if(fxOn.flash())flashW=Math.max(flashW,12);
  rings.push({x:cx,y:cy,r:70,t:0,c:def.col});rings.push({x:cx,y:cy,r:110,t:4,c:def.col});
  const d=Math.sign(pl.x+5-cx)||1;if(Math.abs(pl.x+5-cx)<70&&pl.state!=='dead'){pl.vx=d*4.5;pl.vy=-2.6;pl.onGround=false}
  toast(def.name,'is enraged and has new attacks');$('bossbar').classList.add('p2')}
function phaseTick(e){const cx=e.x+e.w/2;e.vx=appr(e.vx,0,.3);if(ET[e.k].fly)e.vy*=.85;
  e.sq=Math.max(e.sq||0,.12+.1*Math.sin(e.t*.5));e.sqd=0;
  if(e.t%3===0)burst(e.x+rf(0,e.w),e.y+rf(0,e.h),'rgb('+(BOSSES[depth-1]||{col:'255,200,150'}).col+')',1,{sp:1.2,g:-.05,up:.6,glow:1,life:26});
  if(e.t===30){sfx('roar',cx);doShake(6)}
  if(e.t>=FEEL.phaseLen){e.st='rest';e.t=0}}
/* the new phase-2 moves */
function newMoveTick(e,dx,dy,adx){const cx=e.x+e.w/2,px=pl.x+5,fy=ARN.fy*TS,W=FEEL.bossNewWind;
  if(ET[e.k].fly){e.vx*=.9;e.vy*=.9}else e.vx=appr(e.vx,0,.3);
  if(e.st==='meteorW'){if(e.t>=W){e.st='meteor';e.t=0;sfx('roar',cx)}}
  else if(e.st==='meteor'){if(e.t%10===1&&e.t<40){const i=(e.t-1)/10,x=clamp(px+(i-1.5)*FEEL.meteorGap+rf(-8,8),ARN.l+8,ARN.r-8);
      bwarn.push({x,y:fy,life:FEEL.meteorWarn,max:FEEL.meteorWarn,c:'255,120,60'});
      fx2.push({k:'fball',x,y:4*TS,vx:0,vy:1,g:.12,d:Math.round(e.dmg*.6),life:200})}
    if(e.t>=50){e.st='rest';e.t=0}}
  else if(e.st==='quakeW'){if(e.t>=W){e.st='quake';e.t=0;doShake(12);sfx('smash',cx);burst(cx,fy,'#6b6478',26,{sp:3,up:1.4,life:28});rings.push({x:cx,y:fy,r:40,t:0,c:'200,180,150'});
      for(let i=0;i<6;i++){const x=clamp(px+(i-2.5)*FEEL.quakeGap+rf(-6,6),ARN.l+6,ARN.r-10);proj.push({k:'bone',fall:1,x,y:3*TS+4,w:5,h:14,vx:0,vy:0,g:.32,warn:36+i*6,d:Math.round(e.dmg*.8),life:240})}}}
  else if(e.st==='quake'){if(e.t>=30){e.st='rest';e.t=0}}
  else if(e.st==='spewW'){e.face=Math.sign(dx)||e.face;if(e.t>=W){e.st='spew';e.t=0}}
  else if(e.st==='spew'){if(e.t%9===1&&e.t<28){const k=(e.t-1)/9,tx=px+(k-1)*40,fl=Math.max(30,Math.abs(tx-cx))/3.2;sfx('screechS',cx);
      globs.push({x:cx+e.face*16,y:e.y+6,vx:(tx-cx)/fl,vy:-3.4,d:Math.round(e.dmg*.5)})}
    if(e.t>=36){e.st='rest';e.t=0}}
  else if(e.st==='spiralW'){if(e.t%4===0)parts.push({x:cx+rf(-16,16),y:e.y+rf(-6,16),vx:0,vy:-.3,g:0,life:20,max:20,c:'#6ee08a',s:.9,glow:1,fric:1});if(e.t>=W){e.st='spiral';e.t=0}}
  else if(e.st==='spiral'){if(e.t===1||e.t===22){sfx('bonefire',cx);const n=FEEL.spiralN,off=e.t===22?Math.PI/n:0;
      for(let i=0;i<n;i++){const a=off+i*6.283/n;proj.push({k:'bone',x:cx-3,y:e.y+e.h/2-3,w:6,h:6,vx:Math.cos(a)*2.6,vy:Math.sin(a)*2.6,d:Math.round(e.dmg*.7),life:200})}}
    if(e.t>=40){e.st='rest';e.t=0}}}
const isNewMove=st=>/^(meteor|quake|spew|spiral)W?$/.test(st);
for(const k of ['boss','gaoler','vermin','abbot']){const f=AI[k];AI[k]=function(e,dx,dy,adx){
  if(e.dead)return f(e,dx,dy,adx);
  if(e.st==='phase'){phaseTick(e);return}
  if(!e.ph2&&e.hp<=e.max*FEEL.phase2&&e.aggro){startPhase(e);return}
  if(e.st==='rest'&&e.restMin&&e.t<e.restMin){e.vx=appr(e.vx,0,.25);if(ET[e.k].fly){e.vx*=.9;e.vy*=.9}
    if(e.t%9===0)burst(e.x+e.w/2+rf(-6,6),e.y+4,'#b8b0a4',1,{sp:.3,g:-.03,up:.5,life:26});return}
  if(e.st==='rest')e.restMin=0;
  if(isNewMove(e.st)){const prev=e.st;newMoveTick(e,dx,dy,adx);if(BIGATK.includes(prev)&&e.st==='rest')e.restMin=FEEL.punish;return}
  if(e.nmCd>0)e.nmCd--;
  if(e.ph2&&e.st==='walk'&&e.t>=20&&!(e.nmCd>0)){e.st=NEWMOVE[k];e.t=0;e.nmCd=FEEL.newMoveCd;return}
  const prev=e.st;f(e,dx,dy,adx);
  if(BIGATK.includes(prev)&&e.st!==prev&&(e.st==='rest'||e.st==='walk'))e.restMin=FEEL.punish}}
/* Vermin's plague globs */
{const _up=updProj;updProj=function(){_up();
  for(const b of nearEach(globs)){b.vy+=.16;b.x+=b.vx;b.y+=b.vy;if(tk%2===0)parts.push({x:b.x,y:b.y,vx:0,vy:0,g:0,life:12,max:12,c:'#9adf4a',s:1,glow:1,fric:1});
    const p=pl;if(p.state!=='dead'&&ov({x:b.x-3,y:b.y-3,w:6,h:6},p)){redNow=false;const r=hurtPlayer(b.d,b.x);if(r===true)pAddStatus('poison',1);b.dead=1}
    else if(b.y>=ARN.fy*TS-2||hitWall(b.x,b.y)){b.dead=1;fx2.push({k:'gas',x:b.x,y:ARN.fy*TS-14,r:24,life:150,max:150});burst(b.x,b.y,'#9adf4a',10,{sp:1.6,glow:1,life:20})}}
  globs=globs.filter(b=>!b.dead);for(const w of bwarn)w.life--;bwarn=bwarn.filter(w=>w.life>0)}}
{const _dc=drawCharge;drawCharge=function(g,px,py){_dc(g,px,py);
  for(const b of globs){g.fillStyle='#3a5a1a';g.beginPath();g.arc(b.x,b.y,3.2,0,6.283);g.fill();g.fillStyle='#9adf4a';g.beginPath();g.arc(b.x-.8,b.y-.8,1.8,0,6.283);g.fill()}
  for(const w of bwarn){const q=1-w.life/w.max,a=.25+.5*q*((tk>>2)%2?1:.6);g.save();g.globalCompositeOperation='lighter';g.strokeStyle=`rgba(${w.c},${a})`;g.lineWidth=1;g.beginPath();g.ellipse(w.x,w.y-1,10-4*q,2.4,0,0,6.283);g.stroke();g.restore()}}}
/* immune while roaring into phase 2; dramatic break; slow-motion kill */
{const _de=damageEnemy;damageEnemy=function(e,d,dir,kb,o={}){if(e.st==='phase'&&!e.dead){if(!o.dot&&!(e.imT>tk)){e.imT=tk+20;num(e.x+e.w/2,e.y-10,'Immune','#c9c2b2',.8);sfx('parry',e.x)}return 'blocked'}return _de(e,d,dir,kb,o)}}
{const _bp=breakPoise;breakPoise=function(e,dir){_bp(e,dir);if(!ET[e.k].isBoss)return;const cx=e.x+e.w/2,cy=e.y+e.h/2;
  hitstop(FEEL.bossBreakStop);if(fxOn.slow())slowT=Math.max(slowT,FEEL.bossBreakSlow);doShake(10);if(fxOn.flash())flashW=Math.max(flashW,8);
  rings.push({x:cx,y:cy,r:60,t:0,c:'255,236,190'});burst(cx,cy,'#fff3c0',30,{sp:3.4,glow:1,life:24,streak:1});num(cx,e.y-18,'BROKEN','#ffd890',1.6);sfx('bossBreak',cx);e.restMin=0;
  if(e.st!=='phase'&&!isNewMove(e.st)){e.st='rest';e.t=0}}}
/* a flying boss whose poise breaks comes down to the floor, within reach. It used to hang where it was hit (the Black Sun
   8 tiles up for the whole stagger) or drift on down into the floor, so the break was worth nothing */
{const _ue=updEnemy;updEnemy=function(e){if(e.stag>0&&!e.dead&&ET[e.k].isBoss&&ET[e.k].fly&&ARN){const fy=e.k==='hunger'&&HOL?HOL.fy:ARN.fy*TS;e.vy=clamp((fy-e.h-3-e.y)*.12,-4,4)}
  _ue(e);if(!e.dead&&ET[e.k].isBoss&&e.stag>0){e.sq=Math.max(e.sq||0,.3);e.sqd=0;if(tk%6===0)burst(e.x+e.w/2+rf(-8,8),e.y+rf(0,6),'#fff3c0',1,{sp:.5,g:.05,glow:1,life:18})}}}
{const _bd=bossDefeated;bossDefeated=function(e){_bd(e);globs=[];bwarn=[];kproj=[];wispOrbs=[];fx2=fx2.filter(a=>a.own||a.k==='keg');if(fxOn.slow())slowT=Math.max(slowT,FEEL.bossKillSlow);doShake(16);
  const cx=e.x+e.w/2,cy=e.y+e.h/2;burst(cx,cy,'#ffffff',60,{sp:5,glow:1,life:40,streak:1});burst(cx,cy,ET[e.k].blood,60,{sp:4,life:60});$('bossbar').classList.remove('p2')}}
{const _sr=startRun;startRun=function(...a){globs=[];bwarn=[];return _sr(...a)}}
Object.assign(SFX,{
 phase2(){tn('sawtooth',80,40,1.4,.18);nz(1.2,'lowpass',700,60,1,.5);tn('sine',40,30,1.6,.4);[146,155].forEach(fq=>tn('triangle',fq,fq*.9,1.2,.05))},
 bossBreak(){nz(.5,'lowpass',2600,80,1,.6);tn('square',220,55,.5,.1);for(let i=0;i<5;i++)tn('square',1400-i*180,900,.06,.03,i*.04)}
});
