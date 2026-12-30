/* Deepdelve: Floor 5, The Sunken Crypt. Opens once you have beaten the Ember Warden: from then on the Amulet
   does not end the run, it pulls you down into a drowned crypt with rising and falling water, three new foes
   (Drowned Knight, Crypt Eel, Lantern Wisp) and a new final boss, the Drowned King. */
FLOORS.push('The Sunken Crypt');
BIO.push({n:'The Sunken Crypt',tag:'The lake came in, and the dead stayed',col:'110,210,200',tint:'rgba(40,120,120,.18)',stone:'rgba(30,90,90,.14)',dark:.27});
ROMAN[5]='V';
if(Array.isArray(FEEL.bossHpX))FEEL.bossHpX[4]=FEEL.bossHpX[4]||2.45;
if(Array.isArray(FEEL.bossDmgX))FEEL.bossDmgX[4]=FEEL.bossDmgX[4]||(FEEL.bossDmgX[3]||1)*1.05;
BOSSES.push({k:'dking',name:'THE DROWNED KING',title:'Lord Beneath the Lake',col:'100,210,200'});
const cryptOpen=()=>!!(save&&save.crypt);
/* Daily Runs and Boss Rush keep their old length (five floors once the crypt is open) so times and scores compare */
{const _sr=startRun;startRun=function(cls,fl=1,dly=false){FINAL=dly?5:RUSH?(cryptOpen()?5:4):(typeof ABYSSEND!=='undefined'?ABYSSEND:RUNLEN);/* every run is fifty floors */return _sr(cls,Math.min(fl,FINAL),dly)}}
{const _er=endRun;endRun=function(won){if(won&&!daily){if(depth>=4&&!save.crypt){save.crypt=1;save.cryptNew=1}if(depth===5)save.kingSlain=(save.kingSlain||0)+1;saveGame()}const d=depth,nw=save.cryptNew;save.cryptNew=0;const r=_er(won);
  if(won)setTimeout(()=>{const p=$('ovp');if(!p)return;if(d>=ABYSSEND){$('ovt').textContent='The Deep Is Silent';p.textContent='The Hollow God was only a hunger with a name. For the first time in a thousand years, nothing below the world is listening. You climb fifty floors with the Amulet warm in your hand. '+p.textContent.replace(/^The Amulet of Embers is yours\.\s*/,'').replace('Arm yourself and descend again.','Rest, or descend again.')}else if(d>=RUNLEN){$('ovt').textContent='The Sun Goes Out';p.textContent='The Black Sun breaks, and the hunger that built this place goes with it. You climb sixteen floors toward the real sun, and nothing follows you. '+p.textContent.replace(/^The Amulet of Embers is yours\.\s*/,'')}else if(d>=5){$('ovt').textContent='The Lake Is Still';p.textContent='The Drowned King sinks for the last time and the black water goes quiet. You climb out of Deepdelve with the Amulet of Embers, and the keep finally sleeps. '+p.textContent.replace(/^The Amulet of Embers is yours\.\s*/,'')}else if(nw&&!daily)p.textContent+=' The Amulet pulls downward... a fifth floor, the Sunken Crypt, is now open.'},1460);return r}}
{const _g=grab;grab=function(it){if(it.k==='amulet'&&depth<FINAL){sfx('legend');flashW=12;pl.amulet=1;burst(it.x+5,it.y+5,'#ff4fa3',40,{sp:3,glow:1,g:-.05,life:44});rings.push({x:it.x+5,y:it.y+5,r:60,t:0,c:'255,80,160'});
  toast(...amuletLine());hudKey='';return}return _g(it)}}
/* ---------- water ---------- */
let WATER=null;
const waterY=()=>{if(!WATER)return 1e9;if(ARN&&pl&&pl.x>ARN.l-20)return ARN.fy*TS-(boss&&boss.ph2&&!boss.dead?7:-6);const q=.5+.5*Math.sin(tk*6.283/WATER.per+WATER.ph);return WATER.base-q*WATER.amp};
{const _gl=genLevel;genLevel=function(){const r=_gl.apply(this,arguments);WATER=null;if(depth===5&&!(typeof training!=='undefined'&&training)){const gs=gnd.slice(14,LW-50).filter(v=>v>0).sort((a,b)=>a-b),md=Math.max(gs[gs.length>>1]||12,gnd[5]-2);/* never so high that the first room stays under water */WATER={md,base:(md+1.4)*TS,amp:2.6*TS,per:1500,ph:rf(0,6.28)};WATER.ph=-1.571-tk*6.283/WATER.per/* the tide is out when you arrive, so nobody starts under water */}if(WATER)seeded('eels',placeEels);return r}}
function placeEels(){const arena=LW-50;let n=0;for(let t=0;t<200&&n<5;t++){const x=ri(30,arena-4);if(gnd[x]<WATER.md||gnd[x-1]!==gnd[x]||gnd[x+1]!==gnd[x])continue;if(enemies.some(e=>Math.abs(e.x-x*TS)<60)||MER&&Math.abs(MER.x-x*TS)<150)continue;spawn('eel',x*TS,gnd[x]*TS-ET.eel.h);n++}}
const inWater=o=>WATER&&o.y+o.h>waterY()+3;
{const _t=tick;tick=function(){
  if(WATER&&pl&&mode==='play'&&!paused&&!titleOn&&inWater(pl)){pl.vx*=.84;if(pl.vy>1.6)pl.vy=1.6;if(!pl.wet){pl.wet=1;sfx('splash',pl.x);burst(pl.x+5,waterY(),'#9ad8d0',10,{sp:1.6,up:1.6,life:20})}}else if(pl)pl.wet=0;
  const r=_t();if(mode==='play'&&!paused&&!titleOn){if(WATER){
    if(tk%5===0){const x=cam.x+rf(0,VW),y=waterY();if(y<cam.y+VH)parts.push({x,y:y+rf(2,30),vx:0,vy:-rf(.2,.5),g:0,life:40,max:40,c:'rgba(170,230,220,.5)',s:.8,fric:1})}}
    updWisps()}
  return r}}
function drawWater(g){if(!WATER)return;const y=waterY(),x0=cam.x-4,x1=cam.x+VW+4;if(y>cam.y+VH+4)return;
  g.save();const gr=g.createLinearGradient(0,y,0,y+80);gr.addColorStop(0,'rgba(60,140,140,.34)');gr.addColorStop(1,'rgba(10,40,50,.6)');g.fillStyle=gr;
  g.beginPath();g.moveTo(x0,y);for(let x=x0;x<=x1;x+=6)g.lineTo(x,y+Math.sin(x*.08+tk*.06)*1.2+Math.sin(x*.023-tk*.03)*.8);g.lineTo(x1,cam.y+VH+10);g.lineTo(x0,cam.y+VH+10);g.closePath();g.fill();
  g.globalCompositeOperation='lighter';g.strokeStyle='rgba(170,240,230,.35)';g.lineWidth=.7;g.beginPath();for(let x=x0;x<=x1;x+=6){const yy=y+Math.sin(x*.08+tk*.06)*1.2+Math.sin(x*.023-tk*.03)*.8;x===x0?g.moveTo(x,yy):g.lineTo(x,yy)}g.stroke();
  for(let i=0;i<6;i++){const x=x0+((i*97+tk*.3)%(VW+8));g.fillStyle='rgba(190,250,240,.25)';g.fillRect(x,y+1+Math.sin(tk*.05+i)*1,6,.5)}g.restore()}
{const _f=drawFxq;drawFxq=function(g){const r=_f(g);drawWater(g);drawWispFx(g);return r}}
{const _hl=hazLights;hazLights=function(hole,ox,oy){_hl(hole,ox,oy);if(depth<5)return;for(const e of enemies)if(e.k==='wisp'&&!e.dead)hole(e.x+e.w/2-ox,e.y+e.h/2-oy,70,.8);for(const o of wispOrbs)hole(o.x-ox,o.y-oy,30,.6)}}
/* ---------- the backdrop, props and music of the crypt ---------- */
BG[5]=null;
{const _bg=bgFor;bgFor=function(d){if(d!==5)return _bg(d);if(BG[5])return BG[5];bgDrop(5);
  BG[5]={sky:mk(VW,VH,g=>{const gr=g.createLinearGradient(0,0,0,VH);gr.addColorStop(0,'#07151a');gr.addColorStop(.6,'#0f2d35');gr.addColorStop(1,'#184a52');g.fillStyle=gr;g.fillRect(0,0,VW,VH);
      for(let i=0;i<10;i++){const x=rf(0,VW),l=g.createLinearGradient(x,0,x+40,VH);l.addColorStop(0,'rgba(120,220,210,.08)');l.addColorStop(1,'rgba(120,220,210,0)');g.fillStyle=l;g.beginPath();g.moveTo(x,0);g.lineTo(x+12,0);g.lineTo(x+70,VH);g.lineTo(x+40,VH);g.fill()}
      for(let i=0;i<60;i++){g.fillStyle=`rgba(150,220,210,${rf(.04,.12)})`;g.beginPath();g.arc(rf(0,VW),rf(0,VH),rf(.5,1.6),0,6.283);g.fill()}}),
    far:mk(640,VH,g=>{for(let x=0;x<640;x+=160){g.fillStyle='#0a1b20';g.beginPath();g.moveTo(x+20,VH);g.lineTo(x+20,110);g.lineTo(x+80,60);g.lineTo(x+140,110);g.lineTo(x+140,VH);g.fill();
        g.fillStyle='#030809';g.fillRect(x+60,120,40,VH);g.beginPath();g.arc(x+80,120,20,Math.PI,0);g.fill();
        g.fillStyle='rgba(90,180,170,.08)';for(let y=130;y<VH;y+=10)g.fillRect(x+24,y,8,6);}}),
    mid:mk(384,VH,g=>{for(let x=0;x<384;x+=192){g.fillStyle='#10252a';g.fillRect(x+12,150,70,40);g.fillRect(x+8,146,78,6);
        g.fillStyle='#183338';g.beginPath();g.ellipse(x+47,150,30,6,0,Math.PI,0);g.fill();
        g.strokeStyle='#14403a';g.lineWidth=2;for(let i=0;i<6;i++){g.beginPath();g.moveTo(x+110+i*12,VH);g.quadraticCurveTo(x+104+i*12,VH-50,x+114+i*12,VH-90-i*6);g.stroke()}
        g.fillStyle='#10252a';g.fillRect(x+150,60,10,VH);g.fillRect(x+140,60,30,6)}})};
  return BG[5]}}
/* something huge swims past behind the drowned halls now and then */
function deepShape(ox){const L=1500,t=tk%L;if(t>1100)return;const dir=Math.floor(tk/L)%2?-1:1,x=dir>0?t*.8-160-ox*.05%60:VW+160-t*.8-ox*.05%60,y0=112;X.setTransform(K,0,0,K,0,0);X.fillStyle='rgba(3,14,18,.62)';X.beginPath();
  for(let i=0;i<=22;i++){const px=x-dir*i*11,py=y0+Math.sin(tk*.03-i*.42)*(3+i*.6),r=i<3?15+i*2.4:21*(1-(i-3)/21)+1.5;X.moveTo(px+r,py);X.ellipse(px,py,r,r*.78,0,0,6.283)}
  for(const[i,h]of[[5,30],[12,20]]){const px=x-dir*i*11,py=y0+Math.sin(tk*.03-i*.42)*(3+i*.6);X.moveTo(px+dir*12,py-8);X.lineTo(px-dir*14,py-h);X.lineTo(px-dir*12,py-4)}X.fill();
  X.fillStyle='rgba(170,240,225,.75)';X.beginPath();X.arc(x+dir*4,y0+Math.sin(tk*.03)*3-4,1.7,0,6.283);X.fill();X.setTransform(1,0,0,1,0,0)}
{const _db=drawBack;drawBack=function(ox,oy){if(depth!==5)return _db(ox,oy);const b=bgFor(5);X.setTransform(1,0,0,1,0,0);X.drawImage(b.sky,0,0);deepShape(ox);drawPar(b.far,ox*.15,-oy*.08+10);drawPar(b.mid,ox*.45,-oy*.25+30);
  X.globalCompositeOperation='lighter';for(let i=0;i<5;i++){const bx=(((i*130-ox*.4)%650)+650)%650-80,a=.03+Math.sin(tk/70+i*1.7)*.015;X.fillStyle=`rgba(120,220,210,${a})`;X.beginPath();X.moveTo(bx*K,0);X.lineTo((bx+30)*K,0);X.lineTo((bx+110)*K,VH*K);X.lineTo((bx+70)*K,VH*K);X.fill()}X.globalCompositeOperation='source-over'}}
{const _p=prop;prop=function(g,d,x,y,v){if(d!==5)return _p(g,d,x,y,v);g.save();g.translate(x,y);
  if(v<.35){g.fillStyle='#1a2a28';g.fillRect(-7,-10,14,10);g.fillStyle='#22383a';g.fillRect(-8,-11,16,2);g.strokeStyle='#0a1414';g.lineWidth=.6;g.strokeRect(-7,-10,14,10);g.fillStyle='rgba(120,200,190,.25)';g.fillRect(-5,-7,3,2)}
  else if(v<.7){g.strokeStyle='#1e4a40';g.lineWidth=1;for(let i=-3;i<=3;i+=2){g.beginPath();g.moveTo(i,0);g.quadraticCurveTo(i-2,-6,i+1,-12-Math.abs(i));g.stroke()}}
  else{g.fillStyle='#3a4a48';g.beginPath();g.ellipse(0,-3,4,3.4,0,0,6.283);g.fill();g.fillStyle='#0a1010';g.fillRect(-1.8,-4,1.4,1.4);g.fillRect(.6,-4,1.4,1.4)}
  g.restore()}}
{const _pc=paintChunk;paintChunk=function(ci){const c=_pc(ci);if(depth!==5)return c;const g=c.getContext('2d'),x0=ci*CH*TS;g.setTransform(K,0,0,K,-x0*K,0);
  for(let tx=ci*CH;tx<Math.min(LW-1,ci*CH+CH);tx++){const ty=gnd[tx];if(ty<1||tx<6)continue;if(hr(tx,ty,seedL+73)<.3){g.fillStyle='rgba(40,110,90,.45)';g.fillRect(tx*TS,ty*TS,TS,1.2+hr(tx,ty,9)*1.5)}}
  return c}}
{const _mp=musPlay;musPlay=function(step,t){if(depth!==5||titleOn||introOn||mode!=='play'&&mode!=='trans'||(typeof training!=='undefined'&&training))return _mp(step,t);
  const bar=Math.floor(step/8)%8,s8=step%8,ch=PROG[bar].map(n=>n-7),fight=boss&&boss.aggro&&!boss.dead;
  if(s8===0){organ(ch.map(n=>n-12),t,BEAT*7);bass(ch[0]-12,t,BEAT*4,.05)}
  if(fight&&(s8===0||s8===3||s8===6))drum(t,.2);
  if(s8%2===1&&Math.random()<.6)pluck(ch[(s8>>1)%3]+24,t,.02,2.4);
  if(Math.random()<.12)nz(.05,'bandpass',rf(1800,3200),900,8,.04)}}
/* ---------- new foes ---------- */
Object.assign(ET,{
  drowned:{w:11,h:28,hp:70,dmg:19,range:200,gold:8,xp:18,blood:'#3a7a7a',spd:.6,res:.7},
  eel:{w:20,h:9,hp:34,dmg:15,range:120,gold:5,xp:12,blood:'#3a6a5a'},
  wisp:{w:10,h:12,hp:26,dmg:12,range:240,gold:6,xp:12,blood:'#9ae8d8',fly:1}});
FEEL.poise=FEEL.poise||{};Object.assign(FEEL.poise,{drowned:60,eel:20,wisp:14,dking:190});
Object.assign(TELE,{drowned:{wind:'w'},eel:{eelW:'w'},wisp:{castW:'w'},dking:{thrustW:'w',waveW:'r',summonW:'w',diveW:'r',erupt:'r',phase:'r'}});
RIG.drowned={...RIG.skeleton,
  torso(g,J,P){RIG.skeleton.torso(g,J,P);inT(g,J,()=>{
    g.beginPath();g.moveTo(-4.2,2);g.lineTo(-4.6,-8.4);g.quadraticCurveTo(0,-10.4,4.6,-8.4);g.lineTo(4.2,2);g.closePath();shape(g,lg(g,-4,0,4,0,'#2e4a48','#4a6a66','#263c3a'),1);
    if(!TINT){g.fillStyle='rgba(120,70,40,.55)';for(const[a,b]of[[-2,-6],[1.6,-3],[-1,0]]){g.beginPath();g.arc(a,b,.8,0,6.283);g.fill()}
      g.strokeStyle='#2a6a4a';g.lineWidth=.6;g.beginPath();g.moveTo(-3,-8);g.quadraticCurveTo(-4,-3,-2.6,3);g.moveTo(3,-8);g.quadraticCurveTo(4.4,-2,3.4,4);g.stroke()}})},
  head(g,J,P){inH(g,J,()=>{g.beginPath();g.arc(0,-.4,4.2,Math.PI*1.02,-0.05);g.lineTo(4.6,2.6);g.quadraticCurveTo(3.8,4,0,4.2);g.lineTo(-4,3.4);g.closePath();shape(g,lg(g,0,-4.6,0,4,'#5a7270','#2e4442'),1);
    g.fillStyle=C('#020606');g.fillRect(.6,-.5,4.1,1);if(!TINT){g.globalCompositeOperation='lighter';g.fillStyle='rgba(120,255,230,.9)';g.fillRect(2,-.4,.8,.6);g.fillRect(3.6,-.4,.8,.6);g.globalCompositeOperation='source-over';
      g.strokeStyle='#2a6a4a';g.lineWidth=.6;g.beginPath();g.moveTo(-3,-3);g.quadraticCurveTo(-5,1,-4,5);g.stroke();g.fillStyle='rgba(200,220,210,.5)';g.beginPath();g.arc(-1.6,-2.8,.6,0,6.283);g.arc(1.2,-3.6,.5,0,6.283);g.fill()}})},
  wpn(g,J,P){inW(g,J.hF,P.wpn,()=>{g.save();g.scale(1.15,1.3);sword(g,15,2.6,false,SWT[0]);g.restore()})}};
BPOSE.drowned=BPOSE.revenant;
AI.drowned=function(e,dx,dy,adx){
  if(!e.aggro)return patrol(e,.6);
  if(e.st==='walk'){closeIn(e,dx,.62);if(adx<34&&Math.abs(dy)<26&&e.cd===0){e.st='wind';e.t=0;e.vx=0;sfx('growl',e.x)}}
  else if(e.st==='wind'){e.vx=appr(e.vx,0,.3);e.face=Math.sign(dx)||e.face;if(e.t>=30){e.st='slash';e.t=0;e.hit=false;e.vx=e.face*2;sfx('swingBig',e.x)}}
  else if(e.st==='slash'){if(blocked(e,e.face))e.vx=0;strike(e,front(e,26,24,0),e.dmg);if(e.t===3){doShake(2);burst(e.x+e.w/2+e.face*20,e.y+e.h,'#9ad8d0',8,{sp:1.6,up:1,life:16})}if(e.t>=12){e.st='rest';e.t=0}}
  else{e.vx=appr(e.vx,0,.2);if(e.t>=40){e.st='walk';e.t=0;e.cd=50}}};
AI.eel=function(e,dx,dy,adx){
  const sub=WATER&&e.y>waterY()-2;e.nostun=e.st==='eelS'?1:0;
  if(e.st==='walk'||e.st==='lurk'){e.st='lurk';e.hide=sub?1:0;
    if(!sub){if(!WATER&&e.aggro)walk(e,Math.sign(dx)||e.face,.8);/* a floor with no lake: it slithers after you */else e.vx=appr(e.vx,Math.sin(tk*.2+e.ph)*.6,.2);if(tk%20===0)burst(e.x+e.w/2,e.y+e.h,'#6aa89a',2,{sp:1,up:1,life:14});if(adx<40&&e.cd===0&&e.onGround){e.st='eelW';e.t=0}return}
    walk(e,Math.sign(dx)||e.face,adx<110?1.1:.3);if(tk%14===0)parts.push({x:e.x+e.w/2,y:waterY(),vx:0,vy:-.2,g:0,life:20,max:20,c:'rgba(200,250,240,.6)',s:1.4,fric:1});
    if(adx<46&&Math.abs(dy)<70&&e.cd===0){e.st='eelW';e.t=0;e.vx=0;sfx('gurgle',e.x)}}
  else if(e.st==='eelW'){e.hide=0;e.vx=0;e.face=Math.sign(dx)||e.face;if(e.t%4===0)burst(e.x+e.w/2,Math.min(e.y,waterY()),'#bfe8e0',3,{sp:1.4,up:1.4,life:16});
    if(e.t>=26){e.st='eelS';e.t=0;e.hit=false;e.vy=-4.6;e.vx=clamp(dx/22,-3,3);sfx('splash',e.x);doShake(2)}}
  else if(e.st==='eelS'){strike(e,{x:e.x-2,y:e.y-4,w:e.w+4,h:e.h+8},e.dmg);if(e.t>6&&e.onGround){e.st='rest';e.t=0;e.vx=0}}
  else{e.hide=0;e.vx=appr(e.vx,0,.2);if(e.t>=48){e.st='lurk';e.t=0;e.cd=70}}};
BLOCK.eel=e=>e.hide?-1:undefined;
DRAW.eel=(g,e,al)=>{g.scale(e.face,1);const t=tk+al+e.ph,up=e.st==='eelS'?-.5:e.st==='eelW'?-.2:0;
  if(e.hide&&!TINT){g.globalAlpha*=.25}
  const n=8;for(let i=n-1;i>=0;i--){const q=i/(n-1),x=lerp(9,-10,q),y=-4+Math.sin(t*.25-q*4)*(e.st==='lurk'?2:1)+up*q*-10,r=3.4-q*2.2;el(g,x,y,r+.4,r);shape(g,lg(g,0,y-r,0,y+r,'#4a8a7a','#2a5a50','#102a26'),.9)}
  g.save();g.translate(10,-4+up*-2);el(g,1,0,3.6,2.8);shape(g,lg(g,0,-3,0,3,'#5a9a88','#1a3a34'),1);g.fillStyle=C('#0a0a0a');g.beginPath();g.moveTo(2,1);g.lineTo(5,.6);g.lineTo(2.2,2);g.fill();
  if(!TINT){g.fillStyle='rgba(255,230,120,.95)';g.fillRect(1.6,-1.4,.9,.8);g.fillStyle='#e8e0c8';for(let i=0;i<3;i++)g.fillRect(2.6+i*.8,1,.3,.7)}g.restore();
  if(!TINT){g.strokeStyle='rgba(120,200,180,.5)';g.lineWidth=.5;g.beginPath();g.moveTo(-6,-6);g.quadraticCurveTo(0,-9,6,-6.6);g.stroke()}};
AI.wisp=function(e,dx,dy,adx){const cx=e.x+e.w/2,cy=e.y+e.h/2,tx=pl.x+5,ty=pl.y+8;
  if(!e.aggro){e.vy=Math.sin((tk+e.ph)/26)*.3;e.vx=Math.sin((tk+e.ph)/70)*.3;return}
  e.face=Math.sign(tx-cx)||e.face;
  if(e.st==='walk'){const side=Math.sign(cx-tx)||1,gx=tx+side*90,gy=ty-46+Math.sin((tk+e.ph)/18)*10;e.vx=clamp(e.vx+Math.sign(gx-cx)*.07,-1.1,1.1);e.vy=clamp(e.vy+Math.sign(gy-cy)*.07,-.9,.9);
    if(e.cd===0&&Math.abs(tx-cx)<200){e.st='castW';e.t=0;sfx('wispW',e.x)}}
  else if(e.st==='castW'){e.vx*=.88;e.vy*=.88;if(e.t>=34){for(const o of[-.25,0,.25]){const a=Math.atan2(ty-cy,tx-cx)+o;wispOrbs.push({x:cx,y:cy,vx:Math.cos(a)*1.5,vy:Math.sin(a)*1.5,d:e.dmg,life:220})}sfx('hex',e.x);e.st='rest';e.t=0}}
  else{e.vx*=.95;e.vy*=.95;if(e.t>=40){e.st='walk';e.t=0;e.cd=ri(110,150)}}};
DRAW.wisp=(g,e,al)=>{const t=tk+al+e.ph,b=Math.sin(t*.1)*1.4,cast=e.st==='castW'?clamp(e.t/34,0,1):0;g.translate(0,b-6);
  if(!TINT){g.globalCompositeOperation='lighter';const r=9+cast*5,gr=g.createRadialGradient(0,0,0,0,0,r);gr.addColorStop(0,`rgba(160,255,230,${.55+cast*.3})`);gr.addColorStop(1,'rgba(80,200,190,0)');g.fillStyle=gr;g.fillRect(-r,-r,r*2,r*2);g.globalCompositeOperation='source-over'}
  g.strokeStyle=C('#1a2a28');g.lineWidth=.8;g.beginPath();g.moveTo(0,-9);g.lineTo(0,-5);g.stroke();
  g.beginPath();g.moveTo(-3.4,-5);g.lineTo(3.4,-5);g.lineTo(2.6,3);g.lineTo(-2.6,3);g.closePath();shape(g,C('#1e2e2c'),.9);
  g.fillStyle=TINT||`rgba(170,255,230,${.75+Math.sin(t*.3)*.2})`;g.fillRect(-2,-4,4,6);
  if(!TINT){g.fillStyle='#ffffff';g.fillRect(-.6,-2.2,1.2,2)}g.strokeStyle=C('#1a2a28');g.lineWidth=.5;g.beginPath();g.moveTo(0,-5);g.lineTo(0,3);g.stroke();
  if(!TINT){g.strokeStyle='rgba(150,240,220,.4)';g.lineWidth=.5;for(let i=0;i<3;i++){g.beginPath();g.moveTo(-2+i*2,3);g.quadraticCurveTo(-3+i*2+Math.sin(t*.2+i)*2,7,-1+i*2,10+Math.sin(t*.15+i)*2);g.stroke()}}};
let wispOrbs=[];
function updWisps(){for(const o of nearEach(wispOrbs)){o.life--;const dx=pl.x+5-o.x,dy=pl.y+8-o.y,d=Math.hypot(dx,dy)||1;o.vx=clamp(o.vx+dx/d*.03,-1.8,1.8);o.vy=clamp(o.vy+dy/d*.03,-1.8,1.8);o.x+=o.vx;o.y+=o.vy;
    if(tk%3===0)parts.push({x:o.x,y:o.y,vx:0,vy:0,g:0,life:14,max:14,c:'#9ae8d8',s:.8,glow:1,fric:1});
    if(solid(Math.floor(o.x/TS),Math.floor(o.y/TS))||o.life<=0){o.dead=1;continue}
    if(pl.state!=='dead'&&ov({x:o.x-3,y:o.y-3,w:6,h:6},pl)){const r=hurtPlayer(o.d,o.x);if(r)o.dead=1}
    for(const a of proj)if(a.own&&!a.dead&&Math.hypot(a.x-o.x,a.y-o.y)<8){o.dead=1;burst(o.x,o.y,'#9ae8d8',6,{sp:1.4,glow:1,life:12})}}
  wispOrbs=wispOrbs.filter(o=>!o.dead);
  for(const k of nearEach(kproj))updKproj(k);kproj=kproj.filter(k=>!k.dead)}
function drawWispFx(g){g.save();g.globalCompositeOperation='lighter';for(const o of wispOrbs){const gr=g.createRadialGradient(o.x,o.y,0,o.x,o.y,6);gr.addColorStop(0,'rgba(230,255,250,1)');gr.addColorStop(.4,'rgba(120,240,220,.8)');gr.addColorStop(1,'rgba(60,200,190,0)');g.fillStyle=gr;g.beginPath();g.arc(o.x,o.y,6,0,6.283);g.fill()}g.restore();
  for(const k of kproj)drawKproj(g,k)}
ONKILL.wisp=e=>{burst(e.x+e.w/2,e.y+e.h/2,'#bff8ee',22,{sp:2.4,glow:1,life:26});rings.push({x:e.x+e.w/2,y:e.y+e.h/2,r:20,t:0,c:'150,240,220'})};
{const _sr=startRun;startRun=function(...a){wispOrbs=[];kproj=[];return _sr(...a)}}
/* ---------- the Drowned King ---------- */
ET.dking={w:26,h:46,hp:1100,dmg:24,range:9999,gold:60,xp:150,blood:'#2a7a70',res:1,isBoss:1};
function trident(g){limb(g,[[0,-8],[0,30]],1.4,'#3a4a44');if(!TINT){g.strokeStyle='rgba(120,200,180,.5)';g.lineWidth=.5;g.beginPath();g.moveTo(-.6,0);g.lineTo(-.6,24);g.stroke()}
  g.beginPath();g.moveTo(-4.4,28);g.lineTo(4.4,28);g.lineTo(4.4,29.6);g.lineTo(-4.4,29.6);g.closePath();shape(g,C('#8a7a3a'),.8);
  for(const x of[-4,0,4]){g.beginPath();g.moveTo(x-1,29.4);g.lineTo(x,x===0?40:37);g.lineTo(x+1,29.4);g.closePath();shape(g,lg(g,x-1,0,x+1,0,'#6a8a80','#c8e0d8','#5a7a70'),.7)}
  if(!TINT){g.globalCompositeOperation='lighter';const gr=g.createRadialGradient(0,34,0,0,34,10);gr.addColorStop(0,'rgba(120,240,220,.35)');gr.addColorStop(1,'rgba(120,240,220,0)');g.fillStyle=gr;g.fillRect(-10,24,20,20);g.globalCompositeOperation='source-over'}}
RIG.dking={th:8,sh:8,tor:16,hr:4.4,hsc:1,ua:8.4,la:8,lw:5,aw:4.4,legF:'#1e3a38',legB:'#142a28',armF:'#5a7a74',armB:'#3a5250',boot:'#0a1414',
  torso(g,J){const H=J.H,sw=Math.sin(tk*.05)*1.2;
    g.beginPath();g.moveTo(H[0]-6,H[1]-2);g.lineTo(H[0]+6,H[1]-2);g.quadraticCurveTo(H[0]+9+sw,H[1]+10,H[0]+8+sw,H[1]+17);for(let i=0;i<=7;i++)g.lineTo(H[0]+8+sw-i*(16/7),H[1]+17+(i%2?3.6:0)+Math.sin(tk*.12+i)*.8);g.quadraticCurveTo(H[0]-9,H[1]+8,H[0]-6,H[1]-2);g.closePath();
    shape(g,lg(g,0,H[1],0,H[1]+20,'#1a4a46','#082020'),1.2);
    inT(g,J,()=>{g.beginPath();g.moveTo(-7,1.5);g.quadraticCurveTo(-10,-9,-6.4,-15);g.quadraticCurveTo(0,-17.6,7,-15);g.quadraticCurveTo(11,-6,7,1.5);g.closePath();shape(g,lg(g,-8,0,9,0,'#2a5a54','#4a7a72','#1e4440'),1.3);
      if(!TINT){g.fillStyle='rgba(200,210,190,.6)';for(const[a,b,r]of[[-4,-11,1],[-2,-9,.7],[3,-13,.9],[5,-6,.8],[-5,-3,.7]]){g.beginPath();g.arc(a,b,r,0,6.283);g.fill()}
        g.strokeStyle='#8a7a3a';g.lineWidth=.8;g.beginPath();g.moveTo(-6,-12);g.quadraticCurveTo(0,-6,6.4,-12);g.stroke();g.fillStyle='#c8a848';g.beginPath();g.arc(0,-7.6,1.3,0,6.283);g.fill();
        g.strokeStyle='#2a6a4a';g.lineWidth=.8;for(const x of[-5,-1,3,6]){g.beginPath();g.moveTo(x,-14);g.quadraticCurveTo(x-2,-6,x+1,2+Math.sin(tk*.1+x)*1);g.stroke()}}})},
  head(g,J){inH(g,J,()=>{
    g.beginPath();g.moveTo(-4.8,4.6);g.quadraticCurveTo(-6.2,-3,-2.6,-6);g.quadraticCurveTo(2.6,-7.4,5.2,-3);g.lineTo(5.6,3.6);g.quadraticCurveTo(0,6,-4.8,4.6);shape(g,lg(g,0,-7,0,5,'#9ab8b0','#4a6a64'),1.1);
    if(!TINT){g.fillStyle='rgba(40,70,60,.5)';g.beginPath();g.arc(-2,-1,1.4,0,6.283);g.fill()}
    g.fillStyle=C('#041010');g.fillRect(1.4,-1.6,1.6,1.3);g.fillRect(3.6,-1.6,1.4,1.3);
    if(!TINT&&(!CUR_E||CUR_E.eyes!==0)){g.globalCompositeOperation='lighter';g.fillStyle='rgba(140,255,235,.95)';g.fillRect(1.7,-1.4,.9,.8);g.fillRect(3.9,-1.4,.8,.8);const gr=g.createRadialGradient(3,-1,0,3,-1,5);gr.addColorStop(0,'rgba(120,255,230,.4)');gr.addColorStop(1,'rgba(120,255,230,0)');g.fillStyle=gr;g.fillRect(-2,-6,10,10);g.globalCompositeOperation='source-over'}
    g.strokeStyle=C('#2a5a44');g.lineWidth=1.1;for(let i=0;i<5;i++){g.beginPath();g.moveTo(0+i*1.2,3.4);g.quadraticCurveTo(-1+i*1.4+Math.sin(tk*.08+i)*1.4,8,-2+i*1.6,12+Math.sin(tk*.06+i)*1.6);g.stroke()}
    g.beginPath();g.moveTo(-4.4,-4.6);g.lineTo(-4.6,-9.4);g.lineTo(-2.6,-7);g.lineTo(-.8,-11.4);g.lineTo(1,-7.4);g.lineTo(3,-11);g.lineTo(4.2,-6.8);g.lineTo(5.4,-9);g.lineTo(5.4,-3.6);g.quadraticCurveTo(.4,-6.4,-4.4,-4.6);g.closePath();shape(g,lg(g,0,-11,0,-4,'#d8b858','#7a6a2a','#4a5a3a'),1);
    if(!TINT){g.fillStyle='rgba(90,160,140,.6)';g.beginPath();g.arc(-2.4,-6.4,.8,0,6.283);g.arc(2.4,-7,.7,0,6.283);g.fill();g.fillStyle='#4ad0c0';g.beginPath();g.arc(1,-6.2,.7,0,6.283);g.fill()}})},
  wpn(g,J,P){inW(g,J.hF,P.wpn,()=>trident(g))}};
BPOSE.dking=(P,s,t)=>{P.wpn=.35;P.au1=.7;P.al1=.4;let q;
  if(s==='sunk'||s==='emerge'){P.au1=2.3;P.al1=2.5;P.au2=-2.1;P.al2=-2.4;P.head=.3;P.wpn=2.8}
  else if(s==='thrustW'){q=eOut(clamp(t/28,0,1));P.au1=lerp(.7,-.3,q);P.al1=lerp(.4,1.2,q);P.wpn=lerp(.35,1.57,q);P.lean=-.25*q}
  else if(s==='thrust'){q=eOut(clamp(t/4,0,1));P.au1=lerp(-.3,1.5,q);P.al1=lerp(1.2,1.55,q);P.wpn=1.57;P.lean=.45*q;P.lt1=.6;P.ls1=.3;P.lt2=-.6;P.ls2=-.2}
  else if(s==='waveW'){q=eOut(clamp(t/34,0,1));P.au1=lerp(.7,3,q);P.al1=lerp(.4,3.2,q);P.wpn=lerp(.35,3.4,q);P.au2=lerp(0,-2.6,q);P.al2=lerp(0,-2.8,q);P.lean=-.2*q}
  else if(s==='wave'){q=eOut(clamp(t/5,0,1));P.au1=lerp(3,1.1,q);P.al1=lerp(3.2,.8,q);P.wpn=lerp(3.4,.2,q);P.lean=.4*q;P.bob=2*q}
  else if(s==='summonW'||s==='diveW'){P.au1=2.6;P.al1=2.9;P.au2=-2.6;P.al2=-2.9;P.wpn=2.9;P.head=-.3;P.bob=Math.sin(tk*.4)*.5}
  else if(s==='erupt'){P.au1=2.9;P.al1=3.1;P.wpn=3.1;P.lean=-.2}
  else if(s==='roar'||s==='phase'){P.au1=2.8;P.al1=3;P.au2=-2.4;P.al2=-2.7;P.head=-.45;P.wpn=3;P.bob=Math.sin(tk*.9)*.4}
  else if(s==='rest'){P.au1=1.1;P.al1=.8;P.wpn=.6;P.lean=.3*(1-clamp(t/40,0,1));P.bob=1.6*(1-clamp(t/40,0,1))}};
let kproj=[];
function updKproj(k){k.life--;
  if(k.k==='surge'){k.x+=k.vx;const tx=Math.floor((k.x+Math.sign(k.vx)*8)/TS);if(tx<=Math.floor(ARN.l/TS)||tx>=Math.floor(ARN.r/TS)||k.life<=0){k.dead=1;burst(k.x,k.y,'#9ad8d0',10,{sp:2,up:1.6,life:18});return}
    if(tk%2===0)burst(k.x,k.y-2,'#bfe8e0',2,{sp:1.2,up:1.6,life:18});if(ov({x:k.x-5,y:k.y-16,w:10,h:16},pl)&&!k.hit){redNow=true;if(hurtPlayer(k.d,k.x))k.hit=1;redNow=false}}
  if(k.k==='geyser'){if(k.warn>0){k.warn--;if(k.warn%6===0)burst(k.x,k.y,'#bfe8e0',3,{sp:1,up:2,life:14});return}
    if(k.t===undefined){k.t=0;sfx('splash',k.x);doShake(3)}k.t++;if(k.t<18&&!k.hit&&ov({x:k.x-7,y:k.y-60,w:14,h:60},pl)){redNow=true;if(hurtPlayer(k.d,k.x)){k.hit=1;pl.vy=-4}redNow=false}if(k.t>30)k.dead=1}}
function drawKproj(g,k){
  if(k.k==='surge'){g.save();g.globalAlpha=.85;const gr=g.createLinearGradient(0,k.y-18,0,k.y);gr.addColorStop(0,'rgba(200,250,240,.9)');gr.addColorStop(1,'rgba(60,150,150,.7)');g.fillStyle=gr;g.beginPath();g.moveTo(k.x-8,k.y);g.quadraticCurveTo(k.x-4,k.y-18,k.x+Math.sign(k.vx)*6,k.y-14);g.quadraticCurveTo(k.x+Math.sign(k.vx)*9,k.y-6,k.x+Math.sign(k.vx)*8,k.y);g.closePath();g.fill();g.restore()}
  if(k.k==='geyser'){if(k.warn>0){const q=1-k.warn/k.max;g.save();g.globalCompositeOperation='lighter';g.strokeStyle=`rgba(150,240,220,${.3+.5*q})`;g.lineWidth=1;g.beginPath();g.ellipse(k.x,k.y-1,9-3*q,2.2,0,0,6.283);g.stroke();g.restore();return}
    const h=Math.min(60,(k.t||0)*8)*(k.t>20?Math.max(0,1-(k.t-20)/10):1)/* k.t is not set on the frame the warning ends */;g.save();g.globalAlpha=.8;const gr=g.createLinearGradient(0,k.y-h,0,k.y);gr.addColorStop(0,'rgba(220,255,250,.9)');gr.addColorStop(1,'rgba(60,160,160,.6)');g.fillStyle=gr;g.fillRect(k.x-5,k.y-h,10,h);g.restore()}}
AI.dking=function(e,dx,dy,adx){
  const rage=e.hp<e.max*DIF.rage,sp=rage?.75:1,fy=ARN.fy*TS,cx=e.x+e.w/2;
  if(e.st==='walk'){walk(e,Math.sign(dx)||e.face,rage?.75:.55);touch(e,Math.round(e.dmg*.5),50);
    if(e.t>=(rage?34:50)){e.t=0;e.vx=0;const drowned=enemies.filter(q=>!q.dead&&q.k==='drowned').length;e.st=adx<90?pick(['thrustW','thrustW','waveW']):pick(drowned<2?['waveW','summonW','thrustW']:['waveW','thrustW'])}}
  else if(e.st==='thrustW'){e.vx=appr(e.vx,0,.3);e.face=Math.sign(dx)||e.face;if(e.t>=Math.max(FEEL.bossWindMin,30*sp)){e.st='thrust';e.t=0;e.hit=false;e.vx=e.face*3.2;sfx('swingBig',e.x)}}
  else if(e.st==='thrust'){strike(e,front(e,82,14,18),e.dmg);if(e.t===3)burst(cx+e.face*78,e.y+24,'#bfe8e0',10,{sp:2,glow:1,life:14,streak:1});e.vx=appr(e.vx,0,.3);if(e.t>=16){e.st='rest';e.t=0}}
  else if(e.st==='waveW'){e.vx=appr(e.vx,0,.3);if(e.t>=Math.max(FEEL.bossWindMin,36*sp)){e.st='wave';e.t=0;doShake(10);sfx('smash',e.x);sfx('splash',e.x);
      for(const d of[-1,1])kproj.push({k:'surge',x:cx+d*20,y:fy,vx:d*(rage?3.1:2.6),d:Math.round(e.dmg*.7),life:200});burst(cx+e.face*24,fy,'#9ad8d0',30,{sp:3,up:2,life:30});rings.push({x:cx,y:fy,r:40,t:0,c:'120,220,210'})}}
  else if(e.st==='wave'){if(e.t>=14){e.st='rest';e.t=0}}
  else if(e.st==='summonW'){e.vx=appr(e.vx,0,.3);if(e.t===8){sfx('roar',e.x);doShake(4)}
    if(e.t>=44){for(const x of[ARN.l+30,ARN.r-40]){spawn('drowned',x,fy-ET.drowned.h);const q=enemies.at(-1);q.aggro=true;burst(x+5,fy,'#9ad8d0',16,{sp:2,up:1.6,life:24})}e.st='rest';e.t=0}}
  else if(e.st==='diveW'){e.vx=0;e.yo=Math.min(52,(e.yo||0)+1.6);e.nostun=1;if(e.t%4===0)burst(cx+rf(-14,14),fy,'#bfe8e0',3,{sp:1.6,up:1.6,life:18});if(e.t===2)sfx('splash',e.x);
    if(e.t>=34){e.st='dive';e.t=0;e.hide=1}}
  else if(e.st==='dive'){e.hide=1;const tx=pl.x+5-e.w/2;e.x=appr(e.x,clamp(tx,ARN.l,ARN.r-e.w),2.6);if(tk%3===0)parts.push({x:cx+rf(-10,10),y:fy-1,vx:0,vy:-.4,g:0,life:18,max:18,c:'rgba(200,250,240,.7)',s:1.4,fric:1});
    if(e.t>=60||Math.abs(e.x-tx)<4&&e.t>20){e.st='erupt';e.t=0;e.hide=0;e.ex=cx;kproj.push({k:'geyser',x:cx,y:fy,warn:22,max:22,d:Math.round(e.dmg*1.1),life:80});
      for(const d of[-1,1])kproj.push({k:'geyser',x:clamp(cx+d*60,ARN.l+10,ARN.r-10),y:fy,warn:34,max:34,d:Math.round(e.dmg*.8),life:90})}}
  else if(e.st==='erupt'){e.vx=0;if(e.t>=22){e.yo=Math.max(0,(e.yo||0)-6);if(e.t===23){sfx('roar',e.x);doShake(9)}}if(e.t>=34){e.yo=0;e.nostun=0;e.st='rest';e.t=0}}
  else{e.vx=appr(e.vx,0,.25);if(e.t>=(rage?24:38)){e.st='walk';e.t=0}}
  e.x=clamp(e.x,ARN.l,ARN.r-e.w)};
BLOCK.dking=e=>e.hide||(e.yo||0)>30?-1:undefined;
BIGATK.push('wave','thrust','erupt');
NEWMOVE.dking='diveW';
{const f=AI.dking;AI.dking=function(e,dx,dy,adx){
  if(e.dead)return f(e,dx,dy,adx);
  if(e.st==='phase'){phaseTick(e);if(e.t===40){for(const d of[-1,1])kproj.push({k:'surge',x:e.x+e.w/2+d*20,y:ARN.fy*TS,vx:d*2.8,d:Math.round(e.dmg*.6),life:200})}return}
  if(!e.ph2&&e.hp<=e.max*FEEL.phase2&&e.aggro){startPhase(e);toast('The water rises','The Drowned King calls the lake');return}
  if(e.st==='rest'&&e.restMin&&e.t<e.restMin){e.vx=appr(e.vx,0,.25);return}
  if(e.st==='rest')e.restMin=0;
  if(e.nmCd>0)e.nmCd--;
  if(e.ph2&&e.st==='walk'&&e.t>=20&&!(e.nmCd>0)){e.st='diveW';e.t=0;e.nmCd=FEEL.newMoveCd;return}
  const prev=e.st;f(e,dx,dy,adx);
  if(BIGATK.includes(prev)&&e.st!==prev&&(e.st==='rest'||e.st==='walk'))e.restMin=FEEL.punish}}
/* the King's entrance: he rises out of the black water */
{const _si=startIntro;startIntro=function(){_si();if(bi&&bi.def.k==='dking'){const e=bi.e;e.st='sunk';e.yo=52;e.eyes=0}}}
{const _ui=updIntro;updIntro=function(){const b=bi;if(!b||b.def.k!=='dking')return _ui();const e=b.e,cx=e.x+e.w/2,fy=ARN.fy*TS,lt=b.t+1-70;
  _ui();if(!bi)return;
  if(lt>0&&lt<60&&tk%3===0)burst(cx+rf(-20,20),fy,'#bfe8e0',2,{sp:1.2,up:1.4,life:20});
  if(lt===20){sfx('rumble');doShake(4)}
  if(lt===40){e.eyes=1;sfx('splash',cx);sfx('growl',cx)}
  if(lt>=60&&lt<=120){e.st='emerge';e.yo=52*(1-eOut((lt-60)/60));if(tk%2===0){burst(cx+rf(-16,16),fy,'#9ad8d0',3,{sp:2,up:2.4,life:26});doShake(1.4)}}
  if(lt===122){e.st='roar';e.t=0;e.yo=0;sfx('roar',cx);sfx('boomBig',cx);doShake(14);rings.push({x:cx,y:e.y+10,r:70,t:0,c:'100,210,200'});burst(cx,fy,'#bfe8e0',50,{sp:4,up:2.4,life:36})}}}
/* the King leaves the amulet behind: taking it ends the run */
{const _k=killEnemy;killEnemy=function(e){const was=e.dead;_k(e);if(!was&&e.dead&&e.k==='dking')pickups.push({x:e.x+e.w/2-5,y:e.y,w:10,h:10,vy:-3,k:'amulet',t:0})}}
Object.assign(SFX,{
  splash(){nz(.35,'lowpass',1800,300,1,.4);nz(.25,'bandpass',900,2400,2,.2,.05)},
  gurgle(){for(let i=0;i<4;i++)tn('sine',rf(180,320),rf(90,160),.08,.05,i*.06)},
  wispW(){tn('sine',880,1320,.4,.04);tn('sine',660,990,.5,.03,.05)}});

/* crypt ambience: drips from the ceiling and pale motes */
{const _a=ambTick;ambTick=function(){_a();if(depth!==5||amb.length>140)return;if(tk%10===0){const tx=Math.floor((cam.x+rf(0,VW))/TS);if(tx>0&&tx<LW&&gnd[tx]>0)amb.push({k:'drip',x:tx*TS+rf(2,14),y:(ceil[tx]+1)*TS+2,vy:0,gy:Math.min(gnd[tx]*TS,waterY()),life:400,max:400})}if(tk%22===0)amb.push({k:'wisp',x:cam.x+rf(0,VW),y:cam.y+rf(30,VH-60),ph:rf(0,6.28),life:ri(240,420),max:360,vx:rf(-.2,.2)})}}
/* keep the particle list bounded in big fights */
{const _t=tick;tick=function(){const r=_t();if(parts&&parts.length>700)parts.splice(0,parts.length-700);return r}}
{const _t=tick;tick=function(){const r=_t();if(tk%4===0){const el=$('toast');if(el)el.classList.toggle('low',!!(typeof floorCard!=='undefined'&&floorCard&&floorCard.t>=0&&floorCard.t<215)||!!(typeof mbCard!=='undefined'&&mbCard))}return r}}
