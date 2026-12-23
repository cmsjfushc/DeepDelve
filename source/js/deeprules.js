/* Deepdelve: rules for the Deeps (floors 6 to 16). How the difficulty climbs, who lives where, each floor's traps,
   and the unlocks you earn on the way down now that a run no longer ends at the Warden or the Drowned King.
   Daily Runs and Boss Rush keep their old length, so old scores and times still compare fairly. */

/* ---------- the climb: every floor is harder than the one before ---------- */
FEEL.bossHpX=[...FEEL.bossHpX.slice(0,5),...Array(10).fill(1)];// deep bosses carry their full numbers in ET (deepbosses.js)
FEEL.bossDmgX=[...FEEL.bossDmgX.slice(0,5),...Array(10).fill(1)];
const deepN=()=>Math.max(0,depth-5);// how deep into the Deeps: 0 on floors 1-5, 1 on floor 6 ... 10 on floor 15
/* foes act a little faster on each floor: one extra step every N ticks */
const DEEPHASTE=[0,0,26,20,16,13,11,10,9,8,7];
{const _ue=updEnemy;updEnemy=function(e){_ue(e);if(depth<DEEP0||e.dead||e.sleep||ET[e.k].isBoss||mode!=='play'||!deepOn())return;const h=DEEPHASTE[deepN()];if(h&&(tk+e.id)%h===0)_ue(e)}}
const DEEPPOOL={
 6:['drowned','wraith','wraith','hound','hound','skeleton','golem','banshee','bat'],
 7:['bloat','bloat','burrower','shaman','goblin','rat','hound','wisp','ogre'],
 8:['wraith','wraith','wisp','imp','banshee','shaman','skeleton','revenant'],
 9:['golem','golem','shield','shield','xbow','xbow','imp','ogre','hound'],
 10:['banshee','banshee','revenant','revenant','drowned','wraith','shaman','bat','bat'],
 11:['golem','golem','wisp','wisp','burrower','burrower','ogre','xbow','hound'],
 12:['xbow','xbow','wraith','imp','imp','bat','shield','hound','ogre'],
 13:['revenant','revenant','burrower','burrower','skeleton','golem','drowned','hound','shield'],
 14:['wraith','wisp','banshee','banshee','drowned','golem','imp','revenant','xbow'],
 15:['golem','golem','drowned','drowned','revenant','banshee','shield','xbow','ogre','wisp']};
const deepPool=()=>DEEPPOOL[depth]||DEEPPOOL[Math.min(depth,RUNLEN)];

/* ---------- traps ---------- */
/* icicle: hangs, shakes when you walk under it, drops · press: slams from the ceiling on a beat
   col: a ring on the floor, then a column · spur: points that burst from the floor */
Object.assign(floorCause,{icicle:'Crushed by falling ice',lamp:'Crushed by a falling chandelier',glass:'Cut apart by falling glass',press:'Flattened by a steam press',spore:'Choked by a spore burst',bolt:'Struck by lightning',light:'Burned away by the mirror light',gold:'Burned by the king\'s fire',tide:'Thrown about by a water jet',crystal:'Run through by crystal',hook:'Skewered by a butcher\'s hook',cleaver:'Split by a falling cleaver',spear:'Run through by hidden spears'});
const tideOn=()=>depth===5&&!(typeof training!=='undefined'&&training); // the Sunken Crypt's water jets (tides.js) run on the deep-trap code
const DEEPTRAP={
 6:[['icicle',9,'icicle']],7:[['col',7,'spore']],8:[['crumble',4],['icicle',7,'lamp']],9:[['press',7]],10:[['blade',3],['spur',4,'spear']],
 11:[['spur',9,'crystal']],12:[['col',9,'bolt']],13:[['crumble',5],['spur',6,'spear']],14:[['col',7,'light'],['icicle',5,'glass']],15:[['blade',2],['col',6,'gold'],['press',4]]};
function deepTrap(k,s,x){const g=gnd[x],top=(ceil[x]+1)*TS,gy=g*TS;
  if(k==='icicle')hazards.push({k,s,x:x*TS+8,y:top,gy,st:0,t:0,dy:0,vy:0});
  if(k==='press')hazards.push({k,s:k,x:x*TS-6,w:28,y:top,gy,per:ri(160,190),ph:ri(0,159),h:0});
  if(k==='col')hazards.push({k,s,x:x*TS+8,y:gy,top,per:s==='bolt'?ri(150,190):ri(180,220),ph:ri(0,179),f:0});
  if(k==='spur')hazards.push({k,s,x:x*TS-8,w:32,y:gy,per:ri(175,215),ph:ri(0,174),h:0});
  if(k==='blade')hazards.push({k,x:x*TS+8,y:top,len:gy-top-13,per:Math.round(ri(118,145)*BLADE_SLOW)/* as slow as the Gatehouse's, or nobody can walk under it */,ph:ri(0,160),amp:rf(.9,1.05),a:0,pa:0,hit:0});
  if(k==='crumble')for(let i=x-1;i<=x+1;i++){if(gnd[i]!==g)continue;for(let y=g;y<LH;y++)tl[y*LW+i]=0;tl[(LH-2)*LW+i]=3;tl[(LH-1)*LW+i]=1;tl[g*LW+i]=5;crumb.set(g*LW+i,{tx:i,ty:g,st:0,t:0});gnd[i]=-1}}
const trapFits=(k,x)=>flatAt(x,k==='crumble'?4:k==='blade'?3:2)&&gnd[x]-ceil[x]>=(k==='blade'?8:k==='spur'||k==='crumble'?5:6);
{const _gh=genHazards;genHazards=function(arena){_gh(arena);if(!deepOn())return;const used=[];
  for(const[k,n,s]of (DEEPTRAP[depth]||DEEPTRAP[Math.min(depth,RUNLEN)])){let c=0;for(let t=0;t<500&&c<n;t++){const x=ri(26,arena-9);if(!trapFits(k,x)||used.some(o=>Math.abs(o-x)<9))continue;used.push(x);deepTrap(k,s,x);c++}}}}
{const _rh=roomHazards;roomHazards=function(){if(!deepOn())return _rh();if(!RM_MARK)return;const L=(DEEPTRAP[depth]||DEEPTRAP[Math.min(depth,RUNLEN)]);
  for(const m of RM_MARK.h){if(gnd[m.x]!==m.y||hazards.some(h=>Math.abs(h.x-m.x*TS)<6*TS))continue;const[k,,s]=pick(L);if(trapFits(k,m.x))deepTrap(k,s,m.x)}}}
{const _uh=updHazards;updHazards=function(){_uh();if(depth<DEEP0&&!tideOn())return;
  const foes=(h,hb,f)=>{for(const e of enemies)if(!e.dead&&!e.sleep&&!ET[e.k].isBoss&&!(e.vhit>tk)&&ov(hb,e)){e.vhit=tk+30;trapFoe(e,f,0,0,{env:1})}},hit=(h,hb,f)=>{let r=false;eachP(q=>{if(ov(hb,q)&&q.state!=='dead'){const hp=q.hp;trapHit({k:h.s},f,hb.x+hb.w/2);if(q.hp<hp)r=true}});return r};
  for(const h of hazards){
    if(h.k==='icicle'){h.t++;
      if(h.st===0){let on=false;const L=h.s==='lamp';/* chandeliers (a report: too easy to dodge) drop where you are going, not where you were */eachP(q=>{if(q.state!=='dead'&&q.y>h.y&&Math.abs((L?q.x+5+q.vx*22:q.x+5)-h.x)<(L?22:30))on=true});if(on&&h.t>20){h.st=1;h.t=0;sfx('crack',h.x)}}
      else if(h.st===1){if(tk%4===0)burst(h.x+rf(-5,5),h.y+6,h.s==='lamp'?'#ffd890':'#e6f6ff',1,{sp:.4,g:.1,life:18});if(h.t>=(h.s==='lamp'?15:28)){h.st=2;h.t=0;h.vy=0}}
      else if(h.st===2){const L=h.s==='lamp';h.vy=Math.min(h.vy+(L?.62:.38),L?10:7);h.dy+=h.vy;const hb=L?{x:h.x-11,y:h.y+h.dy,w:22,h:22}:{x:h.x-7,y:h.y+h.dy,w:14,h:22};const got=hit(h,hb,.32);foes(h,hb,.4);
        if(got||h.y+h.dy+20>=h.gy){h.st=3;h.t=0;const y=Math.min(h.gy,h.y+h.dy+16);burst(h.x,y,h.s==='lamp'?'#ffc060':'#dff4ff',18,{sp:2.6,up:1.2,life:26,glow:h.s==='lamp'?1:0});if(near(h.x)){sfx('rubble',h.x);doShake(2)}}}
      else if(h.t>=420){h.st=0;h.t=0;h.dy=0}}
    if(h.k==='press'){const c=(tk+h.ph)%h.per,H=h.gy-h.y;if(c===96&&near(h.x))sfx('hiss',h.x);
      if(c>=96&&c<126&&tk%4===0)parts.push({x:h.x+rf(0,h.w),y:h.y+12,vx:rf(-.5,.5),vy:rf(.1,.5),g:0,life:26,max:26,c:'rgba(230,220,200,.5)',s:2.4,fric:.97});
      h.h=c<126?12:c<131?12+(H-12)*((c-125)/5):c<152?H:Math.max(12,H-(H-12)*((c-151)/Math.max(8,h.per-160)));
      if(c===131){if(near(h.x)){sfx('smash',h.x);doShake(near(h.x,110)?5:1)}burst(h.x+h.w/2,h.gy,'#c8a070',12,{sp:2.4,up:.8,life:20})}
      if(c>=126&&c<134){const hb={x:h.x+2,y:h.y+h.h-26,w:h.w-4,h:26};hit(h,hb,.42);foes(h,hb,.6)}}
    if(h.k==='col'){const c=(tk+h.ph)%h.per,full=h.s==='bolt'||h.s==='light',H=full?h.y-h.top:54;
      if(c===94&&near(h.x))sfx(h.s==='spore'||h.s==='tide'?'gurgle':'hiss',h.x);
      if(c>=94&&c<138&&tk%5===0)burst(h.x+rf(-8,8),h.y-1,COLC[h.s],1,{sp:.5,up:.8,g:-.03,glow:1,life:20});
      if(c===138&&near(h.x)){sfx(h.s==='bolt'?'zap':h.s==='spore'||h.s==='tide'?'splash':'flameUp',h.x);doShake(near(h.x,90)?3:0)}
      h.f=c<138?0:c<156?1:Math.max(0,1-(c-156)/8);
      if(h.f===1){const hb={x:h.x-7,y:h.y-H,w:14,h:H};if(h.s==='tide'){const cy=Math.floor((tk+h.ph)/h.per);if(h.hc!==cy&&hit(h,hb,.14))h.hc=cy;eachP(q=>{if(q.state!=='dead'&&ov(hb,q)){q.vy=Math.min(q.vy,-4.4);q.wet=1}});if(tk%2===0)burst(h.x+rf(-5,5),h.y-rf(4,H),'#d8f6ff',1,{sp:.8,up:.5,g:.05,life:18})}else if(hit(h,hb,.32))eachP(q=>{if(h.s==='spore'&&ov(hb,q))pAddStatus('poison',1);if(h.s==='gold'&&ov(hb,q))pAddStatus('burn',1)});foes(h,hb,.3)}}
    if(h.k==='spur'){const c=(tk+h.ph)%h.per;if(c===104&&near(h.x))sfx('rattle',h.x);
      if(c>=104&&c<142&&tk%5===0)burst(h.x+rf(2,h.w-2),h.y-1,h.s==='crystal'?'#c8b0ff':'#e0b060',1,{sp:.5,up:.8,g:.06,glow:h.s==='crystal'?1:0,life:16});
      if(c===142&&near(h.x)){sfx('boneUp',h.x);burst(h.x+h.w/2,h.y-2,h.s==='crystal'?'#d8c8ff':'#f0d090',10,{sp:2,up:1,life:18})}
      h.h=c<142?(c>=104&&(c-104)%10<5?1.4:0):c<147?(c-142)/5*22:c<168?22:Math.max(0,22*(1-(c-168)/10));
      if(h.h>9){const hb={x:h.x+1,y:h.y-h.h,w:h.w-2,h:h.h};hit(h,hb,.36);foes(h,hb,.35)}}}}}
const COLC={spore:'#8affb0',bolt:'#d8e8ff',light:'#f0f4ff',gold:'#ffd070',tide:'#bfeaf8'},COLR={spore:'120,255,170',bolt:'200,225,255',light:'225,235,255',gold:'255,205,90',tide:'120,205,235'};
function drawDeepHaz(g,h,al){const t=tk+al;
  if(h.k==='icicle'){if(h.st===3)return;
    if(h.st){/* it is loose: mark where it lands, as wide as it hits, because a third of them hang above the screen */const L=h.s==='lamp',w=L?11:7,q=h.st===2?1:Math.min(1,.35+.65*h.t/(L?15:28)),c=h.s==='icicle'||h.s==='glass'?'190,230,255':'255,180,90';
      g.fillStyle='rgba(0,0,0,.55)';g.beginPath();g.ellipse(h.x,h.gy-.4,w*q,2,0,0,6.283);g.fill();g.strokeStyle=`rgba(${c},${(tk>>2)%2?.95:.5})`;g.lineWidth=1.1;g.beginPath();g.ellipse(h.x,h.gy-.6,w+1,2.4,0,0,6.283);g.stroke()}
    const j=h.st===1?Math.sin(t*2.3)*1.1:0,y=h.y+h.dy;g.save();g.translate(h.x+j,y);
    if(h.s==='icicle'){dPoly(g,[-6,0,6,0,2,14,0,24,-2,13],'#bfe6f8');dPoly(g,[-2,0,2,0,.4,20,-1,12],'#f4fcff');g.strokeStyle='rgba(50,110,150,.7)';g.lineWidth=.5;g.beginPath();g.moveTo(-6,0);g.lineTo(-2,13);g.lineTo(0,24);g.lineTo(2,14);g.lineTo(6,0);g.stroke()}
    else if(h.s==='hook'||h.s==='cleaver'){g.strokeStyle='#5a4a3c';g.lineWidth=1;g.setLineDash([2,1.5]);g.beginPath();g.moveTo(0,-h.dy-2);g.lineTo(0,2);g.stroke();g.setLineDash([]);
      if(h.s==='hook'){g.strokeStyle='#8a8478';g.lineWidth=1.8;g.lineCap='round';g.beginPath();g.moveTo(0,0);g.lineTo(0,10);g.arc(-4,10,4,0,Math.PI*.95);g.lineTo(-8,6);g.stroke();dPoly(g,[-9.5,8,-6.5,8,-8,3],'#cfc9b8')}
      else{g.fillStyle='#4a2a18';g.fillRect(-1.6,0,3.2,8);dPoly(g,[-7,8,7,8,7,22,-7,18],'#9a9a96');dPoly(g,[-7,18,7,22,7,22.6,-7,18.6],'#f2f2ec');g.fillStyle='#3a1a14';g.beginPath();g.arc(0,12,1.4,0,6.283);g.fill();g.fillStyle='rgba(150,20,28,.7)';g.fillRect(-4,14,2,5)}}
    else if(h.s==='lamp'){g.strokeStyle='#6a4a22';g.lineWidth=1;g.beginPath();g.moveTo(0,-2);g.lineTo(0,10);g.stroke();g.strokeStyle='#d8a44a';g.lineWidth=1.6;g.beginPath();g.ellipse(0,15,9,3,0,0,6.283);g.stroke();g.beginPath();g.moveTo(-9,15);g.lineTo(0,8);g.lineTo(9,15);g.stroke();for(const a of[-8,-3,3,8]){g.fillStyle='#f4e8c8';g.fillRect(a-1,9,2,5);flame(g,a,9,2,4.5,Math.sin(t*.3+a)*.5,'#ffd070')}dGlow(g,0,12,20,'255,200,110',.35)}
    else{dPoly(g,[-5,0,4,-2,7,10,1,25,-3,14],'#8a98c8');dPoly(g,[-2,0,4,-2,3,14,1,25],'#f4f8ff');g.strokeStyle='#fff';g.lineWidth=.5;g.stroke()}g.restore()}
  if(h.k==='press'){const c=(tk+h.ph)%h.per,j=c>=96&&c<126?Math.sin(t*2)*.8:0,x=h.x+j,b=h.y+h.h,cx=x+h.w/2;const gr=g.createLinearGradient(cx-5,0,cx+5,0);gr.addColorStop(0,'#4a2a10');gr.addColorStop(.4,'#e8b868');gr.addColorStop(1,'#3a200c');g.fillStyle=gr;g.fillRect(cx-4.5,h.y-2,9,Math.max(0,h.h-10));
    const hd=g.createLinearGradient(0,b-13,0,b);hd.addColorStop(0,'#d8a050');hd.addColorStop(.5,'#8a5a26');hd.addColorStop(1,'#3a200c');g.fillStyle='#1a0e05';g.fillRect(x-.8,b-13.8,h.w+1.6,14.4);g.fillStyle=hd;g.fillRect(x,b-13,h.w,13);for(let i=0;i<5;i++)dPoly(g,[x+i*5.8,b-3.4,x+3+i*5.8,b-3.4,x+5.4+i*5.8,b,x+2.4+i*5.8,b],i%2?'#1c1208':'#f0c040');
    for(const r of[4,h.w-4]){g.fillStyle='#ffe0a0';g.beginPath();g.arc(x+r,b-9,1.1,0,6.283);g.fill()}
    g.strokeStyle=c>=96&&c<131&&(tk>>2)%2?'rgba(255,90,50,.8)':'rgba(255,200,110,.22)';g.lineWidth=1;g.setLineDash([3,3]);g.strokeRect(h.x+1,h.gy-1.6,h.w-2,1.4);g.setLineDash([])}
  if(h.k==='col'){const c=(tk+h.ph)%h.per,C=COLR[h.s],full=h.s==='bolt'||h.s==='light',H=full?h.y-h.top:54;g.save();
    if(h.s==='spore'){g.fillStyle='#5a2a6a';g.beginPath();g.ellipse(h.x,h.y,9,5+(c>=94&&c<138?Math.sin(t*.8)*1.4+2:0),0,Math.PI,0);g.fill();g.fillStyle='#c070d8';for(const a of[-5,0,5]){g.beginPath();g.arc(h.x+a,h.y-3,1.1,0,6.283);g.fill()}}
    else if(h.s==='gold'){g.fillStyle='#8a6018';g.fillRect(h.x-8,h.y-2,16,2.4);g.fillStyle='#ffd860';g.fillRect(h.x-6,h.y-1.6,12,.8)}
    else{g.strokeStyle=`rgba(${C},.35)`;g.lineWidth=.8;g.beginPath();g.ellipse(h.x,h.y-.6,8,1.8,0,0,6.283);g.stroke()}
    g.globalCompositeOperation='lighter';
    if(c>=94&&c<138){const q=(c-94)/44;g.strokeStyle=`rgba(${C},${.3+.6*q})`;g.lineWidth=1.2;g.beginPath();g.ellipse(h.x,h.y-1,15-8*q,3-q,0,0,6.283);g.stroke();if(full){g.fillStyle=`rgba(${C},${.05+.12*q})`;g.fillRect(h.x-1-3*q,h.top,2+6*q,H)}}
    if(h.f>0){if(h.s==='bolt')dZig(g,h.x,h.top,h.x,h.y,`rgba(${C},${h.f})`,3,tk>>1);else{const w=9*h.f;for(const[m,a]of[[1.7,.28],[1,.5],[.4,.95]]){const gr=g.createLinearGradient(h.x-w*m,0,h.x+w*m,0);gr.addColorStop(0,`rgba(${C},0)`);gr.addColorStop(.5,m<.5?`rgba(255,255,255,${a*h.f})`:`rgba(${C},${a*h.f})`);gr.addColorStop(1,`rgba(${C},0)`);g.fillStyle=gr;g.fillRect(h.x-w*m,h.y-H,w*m*2,H)}if(h.s==='gold')for(let i=0;i<3;i++)flame(g,h.x-5+i*5,h.y,7,H*(.7+.3*Math.sin(t*.5+i)),Math.sin(t*.4+i*2)*3,'rgba(255,170,50,.5)')}dGlow(g,h.x,h.y-4,30,C,.5*h.f)}
    g.restore()}
  if(h.k==='spur'){const c=(tk+h.ph)%h.per,warn=c>=104&&c<142,cr=h.s==='crystal';g.fillStyle=cr?'#2a1c66':'#4a3010';g.fillRect(h.x,h.y-1.4,h.w,1.8);for(let i=2;i<h.w;i+=5){g.fillStyle=warn&&(tk>>2)%2?(cr?'#e8d8ff':'#ff9a4a'):(cr?'#6a50c8':'#8a6020');g.fillRect(h.x+i,h.y-1.4,2,1)}
    if(h.h>0)for(let i=0;i<6;i++){const bx=h.x+3+i*5.2,hh=h.h*(.7+hr(i,h.x|0,3)*.3),l=(hr(i,h.x|0,4)-.5)*(cr?8:1);if(cr)dShard(g,bx,h.y,5,hh,l,'#d8c0ff','#6a44d8','rgba(255,255,255,.9)');else{g.fillStyle='#6a4018';g.fillRect(bx-.7,h.y-hh+4,1.4,hh-4);dPoly(g,[bx-2,h.y-hh+5,bx,h.y-hh-2,bx+2,h.y-hh+5],'#f0d080')}}}}
/* a jagged bolt of lightning between two points */
function dZig(g,x0,y0,x1,y1,c,w,s){const n=Math.max(3,Math.round(Math.hypot(x1-x0,y1-y0)/14)),nx=-(y1-y0),ny=x1-x0,L=Math.hypot(nx,ny)||1;for(const[lw,k]of[[w*2.2,.35],[w*.8,1]]){g.globalAlpha=k;g.strokeStyle=k===1?'#ffffff':c;g.lineWidth=lw;g.lineJoin='round';g.beginPath();g.moveTo(x0,y0);for(let i=1;i<n;i++){const q=i/n,o=(hr(i,s,5)-.5)*13;g.lineTo(lerp(x0,x1,q)+nx/L*o,lerp(y0,y1,q)+ny/L*o)}g.lineTo(x1,y1);g.stroke()}g.globalAlpha=1}
{const _dh=drawHazards;drawHazards=function(g,al){_dh(g,al);if(depth<DEEP0&&!tideOn())return;for(const h of hazards)if(h.x>cam.x-80&&h.x<cam.x+VW+80)drawDeepHaz(g,h,al)}}
{const _hl=hazLights;hazLights=function(hole,ox,oy){_hl(hole,ox,oy);if(depth<DEEP0&&!tideOn())return;for(const h of hazards){if(h.x<ox-60||h.x>ox+VW+60)continue;if(h.k==='col'&&(tk+h.ph)%h.per>=94)hole(h.x-ox,h.y-20-oy,h.f?90:36,h.f?.8:.55);if(h.k==='spur'&&(h.h>0||(tk+h.ph)%h.per>=104))hole(h.x+16-ox,h.y-8-oy,44,.6);if(h.k==='icicle'&&h.st<3){hole(h.x-ox,h.y+h.dy+10-oy,h.s==='lamp'?56:26,.5);if(h.st)hole(h.x-ox,h.gy-4-oy,30,.6)}if(h.k==='press')hole(h.x+14-ox,h.y+h.h-oy,34,.5)}}}
SFX.zap=()=>{nz(.22,'highpass',5200,1400,1,.4);nz(.5,'lowpass',900,60,1,.45);tn('square',1600,90,.16,.07)};

/* ---------- unlocks on the way down (the run used to end here, so these used to be paid out at the end) ---------- */
function deepMilestone(d){const c=pl.cls,H=typeof RUNHEAT!=='undefined'?RUNHEAT.length:0;
  if(d===4){grant('win');if(c==='rogue')grant('rogue');unlockCos(c,'cape','victor');if(!save.crypt)save.crypt=1}
  if(d===5){save.kingSlain=(save.kingSlain||0)+1;save.trueEnd=1;unlockCos(c,'cape','drowned');grant('deep');if(H){save.heatWins=save.heatWins||{};for(let i=1;i<=H;i++)save.heatWins[i]=1}}
  if(d===10)grant('deep10');if(d===16)unlockCos(c,'cape','firstk');saveGame()}
{const _gl=genLevel;genLevel=function(){const r=_gl.apply(this,arguments);
  if(RS&&pl&&!daily&&!RUSH&&!(typeof training!=='undefined'&&training)&&RS.start<depth&&(RS.ms||0)<depth){RS.ms=depth;deepMilestone(depth-1)}return r}}
ACH.push({id:'deep',n:'Deeper Still',d:'Slay the Drowned King and walk into the Deeps.',i:'▼'},{id:'deep10',n:'No Way Back',d:'Slay the Crimson Cardinal on floor 10.',i:'✠'},{id:'throne',n:'Kingslayer',d:'Take the Last Throne on floor 15.',i:'♚'});
{const a=ACH.find(a=>a.id==='rogue');if(a)a.d='Slay the Ember Warden with the Rogue.'}
BOSSES[4].relic={n:'Drowned Crown',d:'',ap(){}};// its effect lives with the other relics, in deepbosses.js
/* the amulet's story changes the further down you carry it */
const amuletLine=()=>depth===4?['The Ember Amulet','It drags at you, downward. The way to the Sunken Crypt is open.']:depth===5?['The Amulet grows heavier','It was never the King\'s. Forty-five more floors lie below, and something at the very bottom is calling.']:['The Ember Amulet','It pulls you on.'];
