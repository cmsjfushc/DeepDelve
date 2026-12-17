/* Deepdelve: floor 16, the Sunless Deep, and its lord, THE BLACK SUN. Below the Last Throne the stone stops.
   The First King was only its keeper; the Black Sun is the hunger that built the Deeps. It is the last boss of a
   full run: it drops the Amulet, and taking the Amulet ends the run with the 'deep' ending. Loads right after
   deepbosses.js, so BOSSES[15] (floor 16) is this boss. RUNLEN in depths.js is 16. */

/* ---------- the floor ---------- */
ROMAN.push('XVI');
deepBio('The Sunless Deep','Under the throne, the stone ends','190,150,255','rgba(120,70,220,.14)',{hue:'rgba(52,40,86,.88)',lift:'rgba(20,12,40,.55)',flame:['#4a1ab8','#a070ff','#f0e4ff'],torch:'170,120,255',spark:'#c8a8ff',dark:.38});
DEEPPOOL[16]=['wraith','wraith','revenant','revenant','golem','banshee','wisp','wisp','imp','shield','drowned'];
DEEPTRAP[16]=[['col',7,'light'],['spur',6,'crystal'],['press',3]];
DEEPAMB[16]=['mote',5];
DEEPHASTE.push(6);
DEEPBG[16]={
  sky:g=>{dGrad(g,VH,'#020106','#0a0618','#140a26');for(let i=0;i<140;i++){const x=hr(i,1,16)*VW,y=hr(i,2,16)*VH*.8,s=hr(i,3,16);g.fillStyle=`rgba(${s<.3?'200,170,255':'235,230,255'},${.25+s*.6})`;g.fillRect(x,y,s<.85?1:2,s<.85?1:2)}
    // the black sun hangs over everything
    const x=VW*.68,y=VH*.3;for(const[r,a]of[[120,.06],[80,.1],[56,.18]]){const gr=g.createRadialGradient(x,y,30,x,y,r);gr.addColorStop(0,`rgba(170,110,255,${a*2})`);gr.addColorStop(1,'rgba(170,110,255,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}
    g.strokeStyle='rgba(225,200,255,.8)';g.lineWidth=2;g.beginPath();g.arc(x,y,31,0,6.283);g.stroke();g.fillStyle='#000';g.beginPath();g.arc(x,y,30,0,6.283);g.fill()},
  far:g=>{for(let x=0,i=0;x<640;x+=58,i++){const h=40+hr(i,4,16)*150,w=16+hr(i,5,16)*22,top=VH-h,y=hr(i,6,16)*30;
      // broken stone floating loose: the world coming apart
      g.fillStyle='#120c22';g.beginPath();g.moveTo(x,top+y);g.lineTo(x+w,top+y+6);g.lineTo(x+w*.8,VH);g.lineTo(x+w*.15,VH);g.closePath();g.fill();
      if(i%3===0){const fx=x+w/2,fy=top-26-hr(i,7,16)*60;g.fillStyle='#1a1230';g.beginPath();g.moveTo(fx-12,fy);g.lineTo(fx+12,fy-3);g.lineTo(fx+5,fy+14);g.lineTo(fx-6,fy+12);g.closePath();g.fill();g.fillStyle='rgba(190,150,255,.35)';g.fillRect(fx-12,fy-1,24,1)}}},
  mid:g=>{for(let x=0,i=0;x<384;x+=96,i++){const h=110+hr(i,8,16)*80;g.fillStyle='#1c1432';g.fillRect(x+30,VH-h,22,h);g.fillStyle='#2a1e48';g.fillRect(x+26,VH-h,30,8);
      // a cracked pillar with the light leaking through
      g.strokeStyle='rgba(200,160,255,.55)';g.lineWidth=1.2;g.beginPath();g.moveTo(x+41,VH-h+10);for(let k=1;k<6;k++)g.lineTo(x+41+(k%2?5:-4),VH-h+10+k*h/7);g.stroke();dGlow(g,x+41,VH-h*.55,30,'170,120,255',.35)}},
  live:(g,ox,t)=>{g.globalCompositeOperation='lighter';
    for(let i=0;i<22;i++){const x=(((hr(i,1,61)*720-ox*(.1+hr(i,2,61)*.25))%600)+600)%600-40,y=VH-((t*(.15+hr(i,3,61)*.35)+hr(i,4,61)*VH)%(VH+40)),a=.22+.2*Math.sin(t*.05+i);dGlow(g,x,y,6,'190,150,255',a);g.fillStyle=`rgba(240,230,255,${a+.2})`;g.fillRect(x,y,1.4,1.4)}
    // the sun breathes
    const x=VW*.68-ox*.01%40,y=VH*.3,q=.5+.5*Math.sin(t*.025);dGlow(g,x,y,70+q*20,'150,90,255',.12+q*.1)}};
DEEPSET[16]=(g,x,y,c,v)=>{if(v<.45){// a floating shard of black glass
    const h=Math.min(70,(y-c)*.6),cy=y-20-h/2-Math.sin(tk*.03+x)*0;dGlow(g,x,cy,h*.8,'170,120,255',.35);dShard(g,x,y-14,12+v*10,h,(v-.2)*20,'#2a1c4a','#0c0618','rgba(220,190,255,.8)')}
  else if(v<.7){// a kneeling statue, faceless
    g.fillStyle='#1e1630';g.beginPath();g.ellipse(x,y-24,7,8,0,0,6.283);g.fill();g.fillRect(x-9,y-17,18,17);g.fillStyle='#120c20';g.fillRect(x-12,y-3,24,3);g.fillStyle='rgba(200,160,255,.6)';g.fillRect(x-3,y-26,6,1.2)}
  else{g.strokeStyle='rgba(190,150,255,.5)';g.lineWidth=1;for(let i=0;i<3;i++){g.beginPath();g.arc(x,y-30,8+i*6,Math.PI*1.1,Math.PI*1.9);g.stroke()}}};
DEEPTOP[16]=(g,x,y,a,b)=>{g.fillStyle=lg(g,0,y-1,0,y+5,'#2a2044','#0c0818');g.fillRect(x-.3,y-1,16.6,6);g.fillStyle='rgba(200,160,255,.85)';g.fillRect(x-.3,y-1.3,16.6,.9);if(a<.3){g.fillStyle='rgba(240,225,255,.9)';g.fillRect(x+a*40,y-1.6,1.4,1.4)}};
DEEPLOW[16]=(g,x,y,a,b)=>{if(a<.35){g.fillStyle='rgba(190,150,255,.55)';g.fillRect(x+4+b*8,y+2+a*10,1.2,1.2)}};

/* ---------- 16 · THE BLACK SUN ---------- */
const VC='190,150,255';
deepBoss({k:'blacksun',chase:'lash',name:'THE BLACK SUN',title:'What the First King Was Feeding',col:VC,w:36,h:36,hp:13800,dmg:72,poise:360,fly:1,blood:'#c8a8ff',nr:90,gap:32,rise:'fade',sts:['chill',.4],
  relic:{n:'Ember of the Black Sun',d:'+15% damage and +25 maximum health.',ic:'shard',c:'#c8a8ff',st:s=>{s.dmg+=.15;s.hp+=25}},
  page:'Lord of the Sunless Deep. It built the Deeps to be fed, one floor at a time. The First King only kept the door.',
  tip:'Its flare is red: roll away. Its lash is white: parry it. When the corona spins, stay between the beams.',
  say:['The light bends inward','The Black Sun opens its eyes'],third:['Nothing left to eat','The Black Sun starts to collapse'],
  idle(e,c){hover(e,clamp(c.px+Math.sin(tk*.012+e.ph)*90,c.L+40,c.R-40),c.fy-74+Math.sin(tk*.035)*18,.12,2.1);e.face=Math.sign(c.dx)||e.face},
  near:['flare','lash','motes'],far:['motes','rain','lash'],p2:['corona','collapse'],moves:{
    flare:{w:34,len:22,c:'r',p:'raise',rest:1.1,drift(e,c){hover(e,c.cx,c.cy+6,.2,1.5)},on(e,c){doShake(12);sfx('boomBig',e.x);sfx('phase2',e.x);flashR=Math.max(flashR,6);rings.push({x:c.cx,y:c.cy,r:70,t:0,c:VC});
        dShot({k:'nova',x:c.cx,y:c.cy,r:8,v:3,max:e.ph2?260:170,d:c.d(.7),c:VC,red:1});if(e.ph3b)dShot({k:'nova',x:c.cx,y:c.cy,r:8,v:2,max:220,warn:18,d:c.d(.6),c:'255,200,255',red:1})},
      act(e,c){if(e.t<8)strike(e,{x:e.x-20,y:e.y-20,w:e.w+40,h:e.h+40},e.dmg)}},
    lash:{w:28,len:34,c:'w',p:'dash',move:1,lock:1,drift(e,c){hover(e,c.cx-e.face*30,c.py,.25,2.4)},on(e){e.vy=0;sfx('swingBig',e.x);sfx('swoop',e.x)},
      act(e,c){e.vx=e.face*(e.ph2?6.4:5.6);e.vy=(c.py-c.cy)*.08;strike(e,{x:e.x-6,y:e.y-4,w:e.w+12,h:e.h+8},c0(e,.85));if(tk%2===0)burst(c.cx-e.face*16,c.cy,'#e8d8ff',2,{sp:1,glow:1,life:18});if(e.face>0?e.x+e.w>=c.R-4:e.x<=c.L+4)e.t=34}},
    motes:{w:30,len:46,c:'w',p:'cast',act(e,c){if(e.t===2||e.t===22||e.ph2&&e.t===40){sfx('hex',e.x);const n=e.ph2?7:5;for(let i=0;i<n;i++){const a=-Math.PI/2+(i-(n-1)/2)*.42;dShot({k:'orb',s:'mote',x:c.cx+Math.cos(a)*22,y:c.cy+Math.sin(a)*22,vx:0,vy:0,wt:14+i*6,sp:3.6,hm:.03,r:4,life:200,d:c.d(.5),c:VC,br:1})}}}},
    rain:{w:34,len:60,c:'r',p:'raise',act(e,c){if(e.t%12===2&&e.t<50){const n=e.ph2?3:2;for(let i=0;i<n;i++)dropAt(c,c.px+rf(-80,80),30,{w:10,h:20,d:c.d(.6),c:VC,red:1})}}},
    corona:{w:40,len:150,c:'r',p:'raise',rest:1.5,lock:1,drift(e,c){hover(e,(c.L+c.R)/2,3*TS+40,.2,2.4)},on(e,c){sfx('phase2',e.x);doShake(10);e.nostun=1;const s=pick([-1,1]),n=e.ph3b?6:5;for(let i=0;i<n;i++)dShot({k:'beam',x:c.cx,y:c.cy,a:i/n*6.283,da:s*.009,len:460,w:8,warn:40,wm:40,act:96,d:c.d(.65),c:VC})},
      act(e,c){if(e.t===60||e.t===110)aimFan(c.cx,c.cy,e.ph3b?7:5,.22,2.6,{s:'mote',c:'230,210,255',d:c.d(.45),br:1})}},
    collapse:{w:42,len:100,c:'r',p:'raise',rest:1.4,on(e,c){sfx('bell');doShake(9);let i=0;for(let x=c.L+18;x<c.R;x+=40)pilAt(c,x,22+(i++%2?36:0),{s:'crystal',h:70,w:22,d:c.d(.75),c:VC})},
      act(e,c){if(e.t===50){dShot({k:'nova',x:c.cx,y:c.cy,r:8,v:2.4,max:300,d:c.d(.6),c:VC,red:1});floorWave(e,c,'gold',3.2,22,.55)}if(e.ph3b&&e.t===80)for(let j=0;j<10;j++){const a=j/10*6.283;dShot({k:'orb',s:'mote',x:c.cx,y:c.cy,vx:Math.cos(a)*2.2,vy:Math.sin(a)*2.2,r:4,life:220,d:c.d(.45),c:VC})}}}}});

/* the black sun's body: a disc of nothing, a ring of light, eyes that open as it gets hurt, and arms of corona */
DRAW.blacksun=(g,e,al)=>{g.translate(0,-e.h/2);const t=tk+al+(e.ph||0),s=e.st||'',R=15,hurt=1-e.hp/e.max,big=/flare|corona|collapse|phase|roar/.test(s),wind=s.endsWith('W');
  const T=TINT;if(T){g.fillStyle=T;g.beginPath();g.arc(0,0,R+3,0,6.283);g.fill();return}
  g.save();g.globalCompositeOperation='lighter';dGlow(g,0,0,R*4+(big?14:0),VC,.4+(wind?.2*Math.sin(t*.6)+.1:0));
  // corona arms
  const n=12;for(let i=0;i<n;i++){const a=i/n*6.283+t*.01*(i%2?1:-1),L=R+8+Math.sin(t*.09+i*1.7)*5+(big?10:0)+(wind?6:0);g.strokeStyle=`rgba(${i%3?'200,160,255':'255,220,255'},${.45+.25*Math.sin(t*.07+i)})`;g.lineWidth=i%2?1.4:2.4;g.beginPath();g.moveTo(Math.cos(a)*(R+1),Math.sin(a)*(R+1));g.quadraticCurveTo(Math.cos(a+.25)*(R+L)*.6,Math.sin(a+.25)*(R+L)*.6,Math.cos(a+.1)*L,Math.sin(a+.1)*L);g.stroke()}
  g.restore();
  // the ring and the dark disc
  g.strokeStyle='#f0e4ff';g.lineWidth=2.2;g.beginPath();g.arc(0,0,R+1,0,6.283);g.stroke();
  g.fillStyle='#030106';g.beginPath();g.arc(0,0,R,0,6.283);g.fill();
  g.strokeStyle='rgba(120,70,200,.8)';g.lineWidth=1;g.beginPath();g.arc(0,0,R-3,0,6.283);g.stroke();
  // eyes: one at first, more as it is hurt, all looking at you
  if(!(CUR_E&&CUR_E.eyes===0)){const k=1+Math.floor(hurt*5),ax=pl?clamp((pl.x+5-(e.x+e.w/2))*.02,-2,2):0,ay=pl?clamp((pl.y+12-(e.y+e.h/2))*.02,-2,2):0;
    const P=[[0,0],[-7,-5],[7,-5],[-6,6],[6,6],[0,-9]];g.save();g.globalCompositeOperation='lighter';
    for(let i=0;i<Math.min(k,P.length);i++){const[x,y]=P[i],r=i?1.7:3,o=.5+.5*Math.sin(t*.05+i*2);dGlow(g,x+ax*.5,y+ay*.5,r*4,'220,180,255',.5+o*.3);g.fillStyle='#fff';g.beginPath();g.ellipse(x+ax*.5,y+ay*.5,r,r*(wind?.5:.9),0,0,6.283);g.fill()}g.restore()}
  // little motes orbiting
  for(let i=0;i<5;i++){const a=t*.04+i*1.256,d=R+11+Math.sin(t*.03+i)*3;g.fillStyle='rgba(235,225,255,.9)';g.fillRect(Math.cos(a)*d-1,Math.sin(a)*d*.7-1,2,2)}};

/* ---------- the end of the run moves down here ---------- */
// the Black Sun drops the Amulet (the First King no longer does: he is only floor 15 now)
{const _k=killEnemy;killEnemy=function(e){const was=e.dead;_k(e);if(!was&&e.dead&&e.k==='blacksun'&&depth===RUNLEN)pickups.push({x:e.x+e.w/2-5,y:e.y+10,w:10,h:10,vy:-3,k:'amulet',t:0})}}
// Kingslayer is for the First King himself; a new achievement for the bottom
{const _k=killEnemy;killEnemy=function(e){const was=e.dead;_k(e);if(!was&&e.dead&&e.k==='first'&&!daily)grant('throne')}}
ACH.push({id:'sunless',n:'Sunset',d:'Put out the Black Sun on floor 16.',i:'●'});
{const _er=endRun;endRun=function(won){if(won&&depth>=RUNLEN&&!daily)grant('sunless');return _er.apply(this,arguments)}}
END_TXT.deep=['The Black Sun breaks, and the hunger under the Deeps goes quiet.','The Amulet was its heart. You close your hand, and it is only a stone.','Sixteen floors above you, the door is open. It is morning.'];
{const i=CREDITS.findIndex(c=>/The First King/.test(c[0]));if(i>0)CREDITS[i]=['The First King · The Black Sun','n']}
{const c=CAPES.find(c=>c.id==='firstk');if(c)c.req='Put out the Black Sun on floor 16 with this hero.'}
