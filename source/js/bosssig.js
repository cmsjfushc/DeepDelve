/* Deepdelve: one signature attack for each of the 34 bosses on floors 17 to 50, used by no other boss.
   Every second attack a boss picks becomes its signature (the first comes after one ordinary attack). It winds up in
   state 'sigW' and lands in 'sig', like the moves in abyss.js, and its name floats over the boss while it winds up; the
   first time in a fight a line under the name says how to beat it.
   What it leaves behind is plain data in dsh ({k:'sg',n:boss key,...}: numbers and short strings only), so online guests
   see it too: SIG_MV[key].up runs it (host), SIG_MV[key].draw paints it. */
const SIG_MV={};
{const S=Math.sin,C=Math.cos,PI=Math.PI,A=Math.abs;
  const def=(k,name,hint,mv,up,draw)=>{SIG_MV[k]={name,hint,mv,up,draw}};
  const fy=()=>ARN.fy*TS,cy0=()=>3*TS;
  const put=(k,o)=>dShot({k:'sg',n:k,c:DB[k].col,red:1,...o});
  const box=(o,x,y,w,h,fx)=>dHit(o,{x,y,w,h},fx);
  const smite=(o,q)=>{redNow=true;const r=hurtPlayer(o.d,o.x);redNow=false;return r};// call inside eachP
  const live=q=>q.state!=='dead'&&q.state!=='won';
  const foot=q=>q.y+q.h;
  const swinging=q=>q.state==='atk'||q.state==='spin'||q.state==='dstab';
  /* has a hero struck this spot? (a swing facing it, or a shot) */
  const struck=(x,y,r)=>{let got=0;eachP(q=>{if(got||!live(q)||!swinging(q)||q.t<3)return;const dx=x-(q.x+5),dy=y-(q.y+q.h/2);if(Math.hypot(dx,dy)<r+30&&(q.state!=='atk'||Math.sign(dx)===q.face||A(dx)<12))got=1});
    if(!got)for(const a of proj)if(a.own&&!a.dead&&Math.hypot(a.x-x,a.y-y)<r+8){a.dead=1;got=1;break}return got};
  /* move a hero without ever putting them in stone */
  const shove=(q,d)=>{const nx=clamp(q.x+d,ARN.l+1,ARN.r-q.w-1),tx=Math.floor((d>0?nx+q.w:nx)/TS);for(let ty=Math.floor(q.y/TS);ty<=Math.floor((foot(q)-2)/TS);ty++)if(solid(tx,ty))return;q.x=nx};
  const rgba=(o,a)=>`rgba(${o.c},${Math.max(0,a)})`;
  const add=(g,f)=>{const was=g.globalCompositeOperation;g.globalCompositeOperation='lighter';f();g.globalCompositeOperation=was};
  const sparks=(x,y,c,n=8,sp=2)=>burst(x,y,'rgb('+c+')',n,{sp,glow:1,life:20});
  const el2=(g,x,y,a,b,c,r=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,Math.max(.1,a),Math.max(.1,b),r,0,6.283);g.fill()};
  const ln=(g,x1,y1,x2,y2,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()};
  const words=(g,t,x,y,s,c)=>{g.font='bold '+s+'px Georgia,serif';g.textAlign='center';g.lineWidth=3;g.strokeStyle='rgba(5,4,7,.9)';g.lineJoin='round';g.strokeText(t,x,y);g.fillStyle=c;g.fillText(t,x,y);g.textAlign='left'};
  const mark=(g,o,x,r,q)=>add(g,()=>{g.strokeStyle=rgba(o,.35+.5*q*((tk>>2)%2?1:.6));g.lineWidth=1.3;g.beginPath();g.ellipse(x,fy()-1,r,3,0,0,6.283);g.stroke()});
  /* the boss stays in his signature until what he started is over, so its order never clashes with his other attacks */
  const hold=(k,len)=>e=>{if(e.t>len-6&&dsh.some(o=>o.k==='sg'&&o.n===k&&!o.dead))e.t=len-6};
  const farSide=x=>x.cx>(x.L+x.R)/2?-1:1;

  /* 17 · a slow line of ghosts with room to roll between them */
  def('mourner','Procession of Souls','Roll through each mourner as they pass.',{w:36,len:70,p:'raise'},
    null,null);
  SIG_MV.mourner.on=(e,x)=>{sfx('bell',e.x);let s=x.px>(x.L+x.R)/2?-1:1;if(Math.min(x.px-x.L,x.R-x.px)<(e.ph2?250:200))s=-s;/* never out of the wall right beside you */for(let i=0;i<(e.ph2?4:3);i++)put('mourner',{x:(s>0?x.L:x.R)-s*i*234,y:x.fy,vx:s*2,d:x.d(.55),i})};
  SIG_MV.mourner.up=o=>{o.x+=o.vx;if(o.vx>0?o.x>ARN.r:o.x<ARN.l)o.dead=1;if(o.x>ARN.l&&o.x<ARN.r)box(o,o.x-7,o.y-76,14,76,o.x-o.vx*6)};
  SIG_MV.mourner.draw=(g,o)=>{if(o.x<ARN.l-6||o.x>ARN.r+6)return;const f=Math.sign(o.vx)||1,b=S(o.t*.09+o.i)*3;g.translate(o.x,o.y-4+b);g.scale(f,1);dGlow(g,0,-34,46,o.c,.3);
    g.globalAlpha=.8;g.fillStyle='#8ea8d4';g.beginPath();g.moveTo(-14,0);g.quadraticCurveTo(-9,-40,-7,-60);g.quadraticCurveTo(0,-76,8,-60);g.quadraticCurveTo(11,-36,8,0);for(let i=0;i<4;i++)g.lineTo(8-5.5*i-2,i%2?0:-7+S(o.t*.2+i)*2);g.fill();
    el2(g,3,-60,4.6,6,'#1c2440');el2(g,5,-61,1,1.4,'#fff');ln(g,5,-42,15,-38,'#8ea8d4',4);ln(g,15,-38,15,-30,'#d8c890',1);dGlow(g,15,-27,13,'255,220,150',.8);el2(g,15,-27,2.4,3,'#fff0c0')};

  /* 18 · burning apples fall, lie there with a fuse, then burst: put them out or get away */
  def('orchard','Falling Harvest','Strike the apples to put them out before they burst.',{w:34,len:40,p:'raise'});
  SIG_MV.orchard.on=(e,x)=>{doShake(6);sfx('rumble');const n=e.ph2?6:5;for(let i=0;i<n;i++)put('orchard',{x:clamp(x.px+(i-(n-1)/2)*54+rf(-12,12),x.L+10,x.R-10),y:cy0()-i*22,vy:0,f:0,d:x.d(.6)})};
  SIG_MV.orchard.up=o=>{if(!o.f){o.vy=Math.min(o.vy+.16,5);o.y+=o.vy;if(o.y>=fy()-7){o.y=fy()-7;o.f=1;sfx('thunk',o.x)}return}o.f++;
    if(struck(o.x,o.y,6)){o.dead=1;sfx('drink',o.x);burst(o.x,o.y,'#9a9088',12,{sp:1.2,up:1,life:26});return}
    if(o.f>160){o.dead=1;sfx('boomBig',o.x);doShake(6);sparks(o.x,o.y,o.c,26,3);box(o,o.x-38,o.y-34,76,42)}};
  SIG_MV.orchard.draw=(g,o)=>{const q=o.f/160;if(!o.f)mark(g,o,o.x,9,.6);else mark(g,o,o.x,38,q);const p=1+(o.f>70&&(tk>>2)%2?.25:0);dGlow(g,o.x,o.y,18+14*q,o.c,.6);el2(g,o.x,o.y,6.5*p,6*p,'#3a0a08');el2(g,o.x,o.y,5.6*p,5.2*p,q>.5?'#ff8a30':'#c8281a');el2(g,o.x-2,o.y-2,1.6,1.2,'#ffd8a0');ln(g,o.x,o.y-5,o.x+2,o.y-10,'#3a2418',1.6);dPoly(g,[o.x+2,o.y-9,o.x+8,o.y-12,o.x+5,o.y-7],'#ffb040')};

  /* 19 · hounds from both ends, and each one jumps when it is close */
  def('houndmaster','Loose the Pack','The hounds leap when they are close. Strike them down, or roll under.',{w:32,len:60,p:'cast'});
  SIG_MV.houndmaster.on=(e,x)=>{sfx('horn',e.x);sfx('roar',e.x);for(let i=0;i<(e.ph2?6:4);i++){const s=i%2?-1:1;put('houndmaster',{x:s>0?x.L:x.R,y:x.fy,s,vy:0,air:0,wt:i*34,d:x.d(.5)})}};
  SIG_MV.houndmaster.up=o=>{if(o.wt>0){o.wt--;return}o.x+=o.s*(o.air?4:3.3);const p=nearP(o.x,o.y);if(!o.air&&!o.lp&&live(p)&&(p.x+5-o.x)*o.s>0&&A(p.x+5-o.x)<78){o.air=1;o.lp=1;o.vy=-4;sfx('swing',o.x)}
    if(o.air){o.vy+=.26;o.y+=o.vy;if(o.y>=fy()){o.y=fy();o.air=0}}if(o.x<ARN.l-4||o.x>ARN.r+4){o.dead=1;return}
    if(struck(o.x,o.y-9,8)){o.dead=1;sfx('thunk',o.x);burst(o.x,o.y-9,'#7a1a14',14,{sp:2.2});return}box(o,o.x-11,o.y-17,22,15,o.x-o.s*12)};
  SIG_MV.houndmaster.draw=(g,o)=>{if(o.wt>0){if(o.wt<34)add(g,()=>{dGlow(g,o.x+o.s*8,o.y-12,18,o.c,.5+.4*S(tk*.5))});return}g.translate(o.x,o.y);g.scale(o.s,1);if(o.air)g.rotate(clamp(o.vy*.08,-.35,.35));const r=S(o.t*.7)*6;
    for(const[a,d]of[[-7,r],[-5,-r],[6,-r],[8,r]])ln(g,a,-8,a+(o.air?(a>0?6:-6):d),o.air?-3:0,'#3a2216',2.4);el2(g,0,-10,12,5,'#70442a');el2(g,-1,-12,10,2.4,'#9c683e');ln(g,-11,-12,-19,-17+S(o.t*.5)*2,'#70442a',2.2);el2(g,12,-14,5.4,4,'#70442a');dPoly(g,[14,-15,22,-13.6,14,-11],'#4c2c1c');dPoly(g,[9,-17,8,-23,13,-17],'#4c2c1c');el2(g,14,-15,1.2,1.2,'#ffb050');el2(g,2,-11,3,4.6,'#8a8a92');dPoly(g,[16,-12.6,17,-10.6,18,-12.6],'#f4ece0')};

  /* 20 · walls of water, open at the bottom or higher up */
  def('tideglass','High Tide','Each wave has one gap. Stay down for a low one, jump through a high one.',{w:34,len:50,p:'cast'});
  SIG_MV.tideglass.on=(e,x)=>{doShake(7);sfx('splash',e.x);const s=farSide(x)*-1;let up=Math.random()<.5?1:0;for(let i=0;i<(e.ph2?4:3);i++){put('tideglass',{x:(s>0?x.L:x.R)-s*i*150,y:x.fy,vx:s*2.7,up,d:x.d(.6)});up=1-up}};
  SIG_MV.tideglass.up=o=>{o.x+=o.vx;if(o.vx>0?o.x>ARN.r:o.x<ARN.l){o.dead=1;return}if(o.x<ARN.l||o.x>ARN.r)return;const f=fy(),bk=o.x-o.vx*8;
    if(o.up){box(o,o.x-6,f-20,12,20,bk);box(o,o.x-6,cy0()-20,12,f-122-cy0()+20,bk)}else box(o,o.x-6,cy0()-20,12,f-34-cy0()+20,bk)};
  SIG_MV.tideglass.draw=(g,o)=>{if(o.x<ARN.l-10||o.x>ARN.r+10)return;const f=fy(),d=Math.sign(o.vx),bar=(a,b)=>{if(b-a<4)return;const gr=g.createLinearGradient(o.x-12*d,0,o.x+9*d,0);gr.addColorStop(0,rgba(o,.05));gr.addColorStop(.7,rgba(o,.7));gr.addColorStop(1,'#f2ffff');g.fillStyle=gr;g.beginPath();g.moveTo(o.x-16*d,a);for(let y=a;y<=b;y+=8)g.lineTo(o.x+6*d+S(y*.2+o.t*.3)*3,y);g.lineTo(o.x-16*d,b);g.fill();el2(g,o.x+5*d,a,5,2,'#ffffff');el2(g,o.x+5*d,b,5,2,'#ffffff')};
    if(o.up){bar(f-20,f);if(f-122>cy0())bar(cy0(),f-122);g.fillStyle=rgba(o,.25);for(let i=0;i<4;i++)g.fillRect(o.x-8,cy0()+i*3,14,1.4)}else bar(cy0(),f-34)};

  /* 21 · you owe him: pick up all three coin stacks before the time is up */
  def('broker','Collect the Debt','Touch all three coin piles before the count runs out.',{w:32,len:60,p:'cast'});
  SIG_MV.broker.on=(e,x)=>{sfx('coin',e.x);const id=tk;for(const s of[-1,0,1])put('broker',{x:clamp((clamp(x.px,x.L+150,x.R-150))+s*118+(s?0:x.px<x.cx?-44:44),x.L+14,x.R-14),y:x.fy,id,got:0,m:s===0?1:0,d:x.d(.8)})};
  SIG_MV.broker.up=o=>{const T=300;if(!o.got&&o.t>14)eachP(q=>{if(live(q)&&!o.got&&A(q.x+5-o.x)<14&&foot(q)>o.y-26){o.got=1;sfx('coin',o.x);sparks(o.x,o.y-8,'255,220,120',16);num(o.x,o.y-26,'Paid','#ffd870',.9)}});
    if(o.m){const L=dsh.filter(z=>z.k==='sg'&&z.n==='broker'&&z.id===o.id),n=L.filter(z=>!z.got).length;o.left=n;o.sec=Math.ceil((T-o.t)/60);if(!n){L.forEach(z=>z.dead=1);sfx('level');num(pl.x+5,pl.y-18,'Debt settled','#ffe9a0',1.1);return}
      if(o.t%60===0)sfx('thunk',o.x);if(o.t>=T){L.forEach(z=>z.dead=1);sfx('boomBig');doShake(9);eachP(q=>{if(live(q)){sparks(q.x+5,q.y+12,o.c,26,3);o.x=q.x+5;smite(o,q)}})}}};
  SIG_MV.broker.draw=(g,o)=>{if(!o.got){dGlow(g,o.x,o.y-8,28,o.c,.45+.2*S(tk*.15));for(let i=0;i<7;i++){const a=(i%3-1)*6,b=-2-Math.floor(i/3)*3.4;el2(g,o.x+a,o.y+b,4.6,2,'#6a4410');el2(g,o.x+a,o.y+b-.8,4.2,1.6,i%2?'#ffd870':'#e8b040')}const b=S(tk*.12)*2;dPoly(g,[o.x-4,o.y-32+b,o.x+4,o.y-32+b,o.x,o.y-25+b],'#ffe9a0')}
    if(o.m&&pl&&live(pl)){const x=pl.x+5,y=pl.y-22;g.fillStyle='#efe0b8';g.fillRect(x-11,y-13,22,17);g.fillStyle='#8a1c14';g.fillRect(x-11,y+2,22,2);words(g,String(o.sec||5),x,y,11,(o.sec||5)<=2?'#ff5a40':'#ffd870')}};

  /* 22 · a candle draws you in, then flares */
  def('mothsaint','Moth to the Flame','The candle pulls you in. Run from it until it flares.',{w:34,len:60,p:'cast'});
  SIG_MV.mothsaint.on=(e,x)=>{sfx('wind',e.x);put('mothsaint',{x:clamp(x.px+(x.px<x.cx?-1:1)*70,x.L+90,x.R-90),y:x.fy,d:x.d(.85)})};
  SIG_MV.mothsaint.up=o=>{if(o.t<118)eachP(q=>{if(!live(q)||q.state==='roll')return;const d=o.x-(q.x+5);if(A(d)<230&&A(d)>5)shove(q,Math.sign(d)*(1.05+.3*o.t/118))});
    if(o.t===134){sfx('boomBig',o.x);doShake(11);sparks(o.x,o.y-20,o.c,44,4)}if(o.t>=134&&o.t<142&&!o.h&&dHit(o,{x:o.x-74,y:o.y-100,w:148,h:100}))o.h=1;if(o.t>152)o.dead=1};
  SIG_MV.mothsaint.draw=(g,o)=>{const q=Math.min(1,o.t/134),x=o.x,y=o.y;if(o.t<134){mark(g,o,x,74,q);g.fillStyle='#e8dcc0';g.fillRect(x-4,y-24,8,24);g.fillStyle='#b8a888';g.fillRect(x+1,y-24,3,24);el2(g,x,y,10,3,'#8a6a30');dGlow(g,x,y-32,30+34*q,o.c,.75);dPoly(g,[x-3-2*q,y-25,x,y-36-8*q-S(tk*.5)*2,x+3+2*q,y-25],'#fff6d0');
      for(let i=0;i<14;i++){const a=i*.9+o.t*.06*(1+i%3*.3),r=(20+i*6)*(1-.5*q),mx=x+C(a)*r,my=y-34+S(a)*r*.45,f=S(tk*.9+i)*3;dPoly(g,[mx,my,mx-4,my-f,mx-1,my+2],'#f4ecca');dPoly(g,[mx,my,mx+4,my-f,mx+1,my+2],'#cfc090')}}
    else add(g,()=>{const a=1-(o.t-134)/18;dGlow(g,x,y-40,110,'255,255,235',a);g.fillStyle=rgba(o,.5*a);g.fillRect(x-74,y-100,148,100)})};

  /* 23 · organ pipes blow in time; the quiet pair moves one step along with every note */
  def('cantor','The Great Organ','The dark pipe is safe. After each note it moves one step, the way the arrow points.',{w:36,len:200,p:'over'});
  SIG_MV.cantor.on=(e,x)=>{const s=x.px<(x.L+x.R)/2?1:-1,W=(x.R-x.L)/11,i0=Math.floor((x.px-x.L)/W);put('cantor',{x:x.L,y:x.fy,w:W,s,i0:((i0%3)+3)%3,b:0,d:x.d(.6)})};
  SIG_MV.cantor.up=o=>{const P=54,b=Math.floor(o.t/P),u=o.t%P,safe=(((o.i0+o.s*b)%3)+3)%3;o.b=b;o.u=u;o.sf=safe;if(b>=6){o.dead=1;return}if(u===40){doShake(4);sfx('bell');sfx('flameUp')}
    if(u>=40&&u<50)eachP(q=>{if(!live(q))return;const i=Math.floor((q.x+5-o.x)/o.w);if(((i%3)+3)%3!==safe){const was=o.x;o.x=q.x+5;smite(o,q);o.x=was}})};
  SIG_MV.cantor.draw=(g,o)=>{if(o.u===undefined)return;const top=cy0(),f=o.y;for(let i=0;i<11;i++){const x=o.x+i*o.w,on=i%3!==o.sf;g.fillStyle='rgba(20,30,24,.75)';g.fillRect(x+o.w*.32,f-9,o.w*.36,9);g.fillStyle='#b8a050';g.fillRect(x+o.w*.28,f-11,o.w*.44,3);
      if(!on){g.fillStyle='rgba(255,255,255,.08)';g.fillRect(x+2,top,o.w-4,f-top);if(o.b<5){const cx=x+o.w/2+o.s*S(o.u*.2)*2,s=o.s;for(const[d,c]of[[1.6,'#0a1410'],[0,'#f4fff0']])dPoly(g,[cx-s*(9+d),f-19-d*.6,cx+s*1,f-19-d*.6,cx+s*1,f-23-d*1.5,cx+s*(10+d*1.5),f-17,cx+s*1,f-11+d*1.5,cx+s*1,f-15+d*.6,cx-s*(9+d),f-15+d*.6],c)}continue}
      if(o.u<40){add(g,()=>{const q=o.u/40;g.fillStyle=rgba(o,.05+.15*q);g.fillRect(x+2,top,o.w-4,f-top);g.fillStyle=rgba(o,.5*q);g.fillRect(x+2,f-3,o.w-4,3)})}
      else add(g,()=>{const a=o.u<50?1:Math.max(0,1-(o.u-50)/4);const gr=g.createLinearGradient(x,0,x+o.w,0);gr.addColorStop(0,rgba(o,0));gr.addColorStop(.5,`rgba(235,255,235,${.85*a})`);gr.addColorStop(1,rgba(o,0));g.fillStyle=gr;g.fillRect(x,top,o.w,f-top);g.fillStyle=rgba(o,.4*a);g.fillRect(x+3,top,o.w-6,f-top)})}};

  /* 24 · a stone hand follows overhead, stops, and comes down */
  def('giant','The Waking Hand','The hand follows you. Keep moving, then roll when it stops.',{w:36,len:70,p:'over'});
  SIG_MV.giant.on=(e,x)=>{sfx('rumble');doShake(6);put('giant',{x:x.px,y:x.fy,i:0,u:0,mx:e.ph2?4:3,d:x.d(.85)})};
  SIG_MV.giant.up=o=>{o.u++;const F=70,L=94;if(o.u<F){const p=nearP(o.x,o.y);o.x+=clamp(p.x+5-o.x,-2.6,2.6)}else if(o.u===F)sfx('swingBig',o.x);
    if(o.u===L){o.h=0;doShake(15);sfx('smash',o.x);burst(o.x,o.y-2,'#a89878',34,{sp:3.4,up:1.6,life:34})}if(o.u>=L&&o.u<L+6&&!o.h&&box(o,o.x-44,o.y-44,88,44))o.h=1;
    if(o.u>L+30){o.u=0;if(++o.i>=o.mx)o.dead=1}};
  SIG_MV.giant.draw=(g,o)=>{const L=94,q=o.u<70?0:o.u<L-5?-(o.u-70)/19*.12:o.u<L?(o.u-L+5)/5:o.u<L+20?1:1-(o.u-L-20)/10,y=lerp(cy0()+16,o.y-6,clamp(q,-.12,1));mark(g,o,o.x,44,o.u<70?.4:1);g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(o.x,o.y-1,30+14*clamp(q,0,1),4,0,0,6.283);g.fill();
    g.translate(o.x,y);g.fillStyle='#4a4034';g.fillRect(-17,-150,34,140);g.fillStyle='#6a5c48';g.fillRect(-13,-150,12,138);el2(g,0,-12,40,17,'#2a241c');el2(g,0,-13,38,15,'#7a6a52');el2(g,-8,-18,22,7,'#9a8868');for(let i=0;i<4;i++){const a=-33+i*19;el2(g,a,-2,10.5,8.5,'#2a241c');el2(g,a,-3,9.4,7.4,'#8a7858');el2(g,a-2,-5,5,2.6,'#ac9a78')}el2(g,41,-13,8,12,'#7a6a52',.5);ln(g,-14,-20,-4,-10,'#3a3226',1.4);ln(g,10,-22,16,-12,'#3a3226',1.4)};

  /* 25 · a hedge closes from both sides: cut a way out */
  def('briar','Closing Briars','Cut through one hedge before they meet.',{w:34,len:60,p:'over'});
  SIG_MV.briar.on=(e,x)=>{sfx('rumble');doShake(6);const id=tk;for(const s of[-1,1])put('briar',{x:x.px+s*128,y:x.fy,s,id,hp:4,cd:0,cx:x.px,d:x.d(.55)})};
  SIG_MV.briar.up=o=>{if(o.cd>0)o.cd--;if(o.x<ARN.l-20||o.x>ARN.r+20){/* the hedge starts outside the hall and grows in */}if(o.t>40)o.x-=o.s*.5;const f=fy();
    if(!o.cd&&struck(o.x,clamp(nearP(o.x,o.y).y+12,cy0(),f-8),8)){o.cd=15;o.hp--;sfx('thunk',o.x);burst(o.x,f-26,'#3a6a2a',12,{sp:2});if(o.hp<=0){o.dead=1;sfx('smash',o.x);burst(o.x,f-40,'#5a8a3a',40,{sp:3,life:36});dsh.forEach(z=>{if(z.k==='sg'&&z.n==='briar'&&z.id===o.id&&z!==o)z.go=1});return}}
    if(o.go){if(++o.go>14)o.dead=1;return}
    if(o.t>16)eachP(q=>{if(!live(q)||rollIF(q))return;const d=q.x+5-o.x;if(A(d)<10){if(!swinging(q))smite(o,q);shove(q,(d*-o.s>=0?-o.s:o.s)*(11-A(d)))}});
    if((o.x-o.cx)*o.s<15){o.dead=1;if(o.s>0){sfx('smash',o.cx);doShake(9);o.d=Math.round(o.d*1.6);box(o,o.cx-24,cy0(),48,f-cy0())}}};
  SIG_MV.briar.draw=(g,o)=>{const f=o.y,gr=Math.min(1,o.t/16)*(o.go?1-o.go/14:1),h=(f-cy0())*gr;g.globalAlpha*=o.go?.6:1;for(let j=0;j<3;j++){g.strokeStyle=['#1a2a12','#3a5a24','#5a2a34'][j];g.lineWidth=[9,5.5,3][j];g.beginPath();for(let y=0;y<=h;y+=5)g[y?'lineTo':'moveTo'](o.x+S(y*.11+j*2.1+o.t*.02)*7,f-y);g.stroke()}
    for(let y=8;y<h;y+=11){const x=o.x+S(y*.11)*7,s=y%22<11?1:-1;dPoly(g,[x,f-y-2,x+s*10,f-y-4,x,f-y+2],'#e8d8c0');if(y%33<11)el2(g,x-s*3,f-y,3.6,3.4,'#d02a50')}if(o.hp<4){for(let i=0;i<4-o.hp;i++)ln(g,o.x-9,f-18-i*12,o.x+9,f-24-i*12,'#fff6d0',1.6)}};

  /* 26 · each toll sends rings both ways: low ones to jump, high ones to stay under */
  def('bellringer','Toll of the Dead','Jump the low rings and stay down for the high ones. The marks by the bell show the next.',{w:34,len:150,p:'over'});
  SIG_MV.bellringer.on=(e,x)=>{put('bellringer',{x:x.cx,y:x.fy,r:0,mx:e.ph2?6:4,a:Math.random()<.5?1:0,e:x.d(.55),d:x.d(.55)})};
  SIG_MV.bellringer.up=o=>{if(o.r===0){const u=o.t%46;if(u===22){const n=Math.floor(o.t/46);sfx('bell',o.x);doShake(5);const hi=(n+o.a)%2;for(const s of[-1,1])put('bellringer',{x:o.x,y:o.y,r:1,s,hi,d:o.d})}if(o.t>=o.mx*46)o.dead=1;return}
    o.x+=o.s*3.5;if(o.x<ARN.l||o.x>ARN.r){o.dead=1;return}if(o.hi)box(o,o.x-5,cy0(),10,o.y-33-cy0(),o.x-o.s*20);else box(o,o.x-5,o.y-17,10,17,o.x-o.s*20)};
  SIG_MV.bellringer.draw=(g,o)=>{if(o.r===0){const u=o.t%46,a=S(o.t*.137)*.5;g.save();g.translate(o.x,cy0()-4);g.rotate(a);ln(g,0,-10,0,8,'#6a5a3a',3);g.fillStyle='#8a7a4a';g.beginPath();g.moveTo(-7,8);g.quadraticCurveTo(-11,30,-20,38);g.lineTo(20,38);g.quadraticCurveTo(11,30,7,8);g.fill();g.fillStyle='#d8c888';g.fillRect(-18,34,36,3);el2(g,C(o.t*.137)*7,41,4,4,'#4a3a20');g.restore();if(u>=22&&u<34)dGlow(g,o.x,cy0()+30,50,o.c,1-(u-22)/12);
      /* what the next toll will send, shown beside the bell a beat ahead, so someone standing close can be ready */
      const m=Math.floor(o.t/46)+(u>=22?1:0),q=(u>=22?u-22:u+24)/46;if(m<o.mx){const hi=(m+o.a)%2,t=hi?o.y-92:o.y-17,H=hi?59:17;for(const s of[-1,1]){const x=o.x+s*30-15;g.fillStyle=`rgba(24,20,60,${.3+.3*q})`;g.fillRect(x,t,30,H);g.strokeStyle=`rgba(255,240,190,${.35+.65*q*((tk>>2)%2?1:.6)})`;g.lineWidth=1.4;g.setLineDash([5,3]);g.strokeRect(x,t,30,H);g.setLineDash([])}}return}
    const t0=o.hi?cy0():o.y-17,b=o.hi?o.y-33:o.y;g.fillStyle='rgba(24,20,60,.62)';g.fillRect(o.x-(o.s>0?13:7),t0,20,b-t0);/* the hall is full of pale fog: a dark core keeps the ring readable */add(g,()=>{const gr=g.createLinearGradient(o.x-o.s*18,0,o.x+o.s*6,0);gr.addColorStop(0,rgba(o,0));gr.addColorStop(.85,rgba(o,.75));gr.addColorStop(1,'#fff');g.fillStyle=gr;g.fillRect(o.s>0?o.x-18:o.x-6,t0,24,b-t0);el2(g,o.x+o.s*4,o.hi?b:t0,6,2,'#fff')})};

  /* 27 · it breathes in: run from the mouth */
  def('stareater','Devour the Sky','It is breathing in. Run away from its mouth and mind the stars it pulls.',{w:34,len:170,p:'cast',lock:1});
  SIG_MV.stareater.on=(e,x)=>{sfx('wind',e.x);put('stareater',{x:x.cx,y:x.fy,by:x.cy,d:x.d(.85),d2:x.d(.4)})};
  SIG_MV.stareater.up=o=>{const e=boss;if(!e||e.dead||e.st!=='sig'){o.dead=1;return}o.x=e.x+e.w/2;o.by=e.y+e.h/2;const k=Math.min(1,o.t/24);
    eachP(q=>{if(!live(q)||rollIF(q))return;const d=o.x-(q.x+5);if(A(d)>4)shove(q,Math.sign(d)*1.05*k)});if(o.t>30&&o.t<160)box(o,o.x-34,o.y-64,68,64);
    if(o.t>30&&o.t<140&&o.t%50===0){const p=nearP(o.x,o.y),s=p.x+5<o.x?-1:1,sx=s<0?ARN.l+4:ARN.r-4,y=o.y-9;dShot({k:'orb',s:'shard',x:sx,y,vx:-s*3,vy:0,r:4.4,life:200,d:o.d2,c:o.c,br:1})}if(o.t>166)o.dead=1};
  SIG_MV.stareater.draw=(g,o)=>{const k=Math.min(1,o.t/24);mark(g,o,o.x,34,1);add(g,()=>{for(let i=0;i<26;i++){const p=((i*37+o.t*(1.6+i%3*.5))%150)/150,r=230*(1-p),a=i*2.4,x=o.x+C(a)*r,y=o.by+S(a)*r*.3;ln(g,x,y,x+C(a)*18*(1-p),y+S(a)*6*(1-p),rgba(o,.6*p*k),1.3)}});dGlow(g,o.x,o.by,64,'20,0,50',.8);for(let i=0;i<3;i++){g.strokeStyle=rgba(o,.7-.2*i);g.lineWidth=2;g.beginPath();g.ellipse(o.x,o.by,16+i*10,10+i*7,o.t*.05+i,0,4.6);g.stroke()}el2(g,o.x,o.by,15,11,'#05000c')};

  /* 28 · whoever is looking at her when the eye opens is struck */
  def('saltwidow','Do Not Look Back','Turn your back on her before the eye opens.',{w:32,len:190,p:'raise'});
  SIG_MV.saltwidow.on=(e,x)=>{sfx('wind',e.x);put('saltwidow',{x:x.cx,y:x.fy,by:e.y,mx:e.ph2?3:2,d:x.d(.7)})};
  SIG_MV.saltwidow.up=o=>{const P=80,e=boss;if(e&&!e.dead){o.x=e.x+e.w/2;o.by=e.y}if(o.t%P===P-26)sfx('bell',o.x);if(o.t%P===0){sfx('boomBig',o.x);doShake(7);if(fxOn.flash())flashW=Math.max(flashW,6);eachP(q=>{if(!live(q))return;if(q.face===(Math.sign(o.x-(q.x+5))||1)){burst(q.x+5,q.y+12,'#f8f6ee',26,{sp:2.4,life:34});smite(o,q)}else num(q.x+5,q.y-14,'Unseen','#e8f4ff',.9)});if(o.t>=P*o.mx)o.dead=1}};
  SIG_MV.saltwidow.draw=(g,o)=>{const u=(o.t%80)/80,y=o.by-20,op=u>.67?(u-.67)/.33:0;add(g,()=>{for(let i=0;i<10;i++){const a=i*.628+tk*.01;ln(g,o.x+C(a)*22,y+S(a)*14,o.x+C(a)*(26+60*u),y+S(a)*(18+36*u),rgba(o,.5*u),1.2)}});dGlow(g,o.x,y,40+30*op,o.c,.4+.5*op);el2(g,o.x,y,17,2+9*op,'#f8f6ee');if(op>0){el2(g,o.x,y,5*Math.min(1,op*2),7*op,'#a01828');el2(g,o.x,y,2,5*op,'#100')}else ln(g,o.x-17,y,o.x+17,y,'#8a8478',1.6);
    if(pl&&live(pl)){const bad=pl.face===(Math.sign(o.x-(pl.x+5))||1),x=pl.x+5,y2=pl.y-14;g.fillStyle='rgba(5,4,7,.7)';g.beginPath();g.ellipse(x,y2,9,6,0,0,6.283);g.fill();if(bad){el2(g,x,y2,6,3.4,'#ff6a5a');el2(g,x,y2,2,2.4,'#200')}else ln(g,x-5,y2,x+5,y2,'#8dffb0',2)}};

  /* 29 · one light is steady; the rest are lies */
  def('willking','The True Light','One lantern burns steady. Stand in it when the others flare.',{w:32,len:60,p:'raise'});
  SIG_MV.willking.on=(e,x)=>{sfx('bell',e.x);const n=5,c0=clamp(x.px,x.L+190,x.R-190),near=clamp(Math.round((x.px-c0)/84)+2,0,4),opt=[0,1,2,3,4].filter(i=>i!==near&&A(i-near)<=2),tr=pick(opt),id=tk;for(let i=0;i<n;i++)put('willking',{x:c0+(i-2)*84,y:x.fy,tr:i===tr?1:0,id,i,d:x.d(.8)})};
  SIG_MV.willking.up=o=>{if(!o.tr){if(o.t>=172)o.dead=1;return}if(o.t===150){sfx('boomBig');doShake(9);eachP(q=>{if(live(q)&&A(q.x+5-o.x)>34){const w=o.x;o.x=q.x+5;smite(o,q);o.x=w}})}if(o.t>=172)o.dead=1};
  SIG_MV.willking.draw=(g,o)=>{const fl=!o.tr,b=fl?S(o.t*.13+o.i*2)*5:0,y=o.y-46+b,a=fl?(S(o.t*.8+o.i*3)>.2+.5*S(o.t*.21+o.i)?1:.35):1,c=fl?'150,220,255':'255,224,120';if(o.t<150){dGlow(g,o.x,y,34,c,.75*a);el2(g,o.x,y,6,8,'#2a2010');el2(g,o.x,y,4.4,6.4,`rgba(${c},${a})`);el2(g,o.x,y,2,3.4,'#fff');ln(g,o.x,y-8,o.x,y-13,'#8a7a50',1.4);g.fillStyle=`rgba(${c},${.1*a})`;g.beginPath();g.moveTo(o.x-6,y);g.lineTo(o.x-34,o.y);g.lineTo(o.x+34,o.y);g.lineTo(o.x+6,y);g.fill();if(o.tr)mark(g,{c},o.x,34,.7)}
    else{const q=1-(o.t-150)/22;if(fl)add(g,()=>{g.fillStyle=`rgba(${c},${.6*q})`;g.fillRect(o.x-46,cy0(),92,o.y-cy0())});else{dGlow(g,o.x,o.y-20,60,c,.6*q)}}};

  /* 30 · molten slag runs over half the hall and stays hot */
  def('forgemother','Slag Pour','Slag floods from the crucible. Get to the far side and wait for it to cool.',{w:36,len:70,p:'over'});
  SIG_MV.forgemother.on=(e,x)=>{sfx('rumble');doShake(8);const s=x.px<(x.L+x.R)/2?1:-1;put('forgemother',{x:s>0?x.L:x.R,y:x.fy,s,w:0,mx:(x.R-x.L)*(e.ph2?.62:.52),d:x.d(.42)})};
  SIG_MV.forgemother.up=o=>{if(o.t>54){if(o.w<o.mx){o.w=Math.min(o.mx,o.w+3.2);if(tk%4===0)sparks(o.x+o.s*o.w,o.y-4,o.c,2,1.6)}if(o.t<330)eachP(q=>{if(!live(q)||foot(q)<o.y-5)return;const d=(q.x+5-o.x)*o.s;if(d>-4&&d<o.w)smite(o,q)});if(tk%14===0)sfx('crackle',o.x+o.s*o.w*.5)}if(o.t>360)o.dead=1};
  SIG_MV.forgemother.draw=(g,o)=>{const a=o.t>330?1-(o.t-330)/30:1,x0=o.s>0?o.x:o.x-o.w,cx=o.x+o.s*14,cy=cy0()+20;add(g,()=>{const e2=o.s>0?o.x:o.x-o.mx;g.fillStyle=rgba(o,o.w<o.mx?.12+.08*S(tk*.3):0);g.fillRect(e2,o.y-7,o.mx,7);g.fillStyle=rgba(o,.8);g.fillRect(o.x+o.s*o.mx-1,o.y-30,2,30)});
    if(o.w>0){g.globalAlpha*=a;const gr=g.createLinearGradient(0,o.y-8,0,o.y+4);gr.addColorStop(0,'#fff0a0');gr.addColorStop(.3,'#ff9a30');gr.addColorStop(1,'#a02a10');g.fillStyle=gr;g.beginPath();g.moveTo(x0,o.y+4);for(let x=0;x<=o.w;x+=8)g.lineTo(x0+x,o.y-6+S(x*.09+tk*.06)*1.6);g.lineTo(x0+o.w,o.y+4);g.fill();for(let i=0;i<o.w/46;i++)el2(g,x0+(i*46+tk*.3*o.s+4600)%o.w,o.y-3,9,1.4,'rgba(70,20,10,.6)');dGlow(g,o.x+o.s*o.w,o.y-6,24,o.c,.8);g.globalAlpha/=a||1}
    if(o.t<54+o.mx/3.2+20){g.save();g.translate(cx,cy);g.rotate(o.s*Math.min(1,o.t/54)*1.1);g.fillStyle='#3a2c26';g.beginPath();g.moveTo(-15,-12);g.lineTo(15,-12);g.lineTo(10,14);g.lineTo(-10,14);g.fill();g.fillStyle='#ffb040';g.fillRect(-13,-13,26,4);g.restore();if(o.t>46)add(g,()=>{g.fillStyle='rgba(255,190,80,.9)';g.fillRect(cx+o.s*8,cy,6,o.y-cy)})}};

  /* 31 · giant shears: the only safe place is behind the hinge */
  def('gardener','The Great Shears','Get behind the hinge before the blades snap shut.',{w:30,len:60,p:'sweep'});
  SIG_MV.gardener.on=(e,x)=>{put('gardener',{x:x.px,y:x.fy-4,u:0,i:0,s:1,mx:e.ph2?4:3,d:x.d(.7)})};
  SIG_MV.gardener.up=o=>{if(o.u===0){const p=nearP(o.x,o.y),s=p.face||1;o.s=o.i%2?-s:s;o.x=clamp(p.x+5-o.s*46,ARN.l+12,ARN.r-12);sfx('swing',o.x)}o.u++;if(o.u===48){sfx('clang',o.x);doShake(8);sfx('swingBig',o.x);box(o,o.s>0?o.x+4:o.x-204,o.y-56,200,62,o.x);sparks(o.x+o.s*100,o.y-8,'240,255,240',14,2.6)}if(o.u>66){o.u=0;if(++o.i>=o.mx)o.dead=1}};
  SIG_MV.gardener.draw=(g,o)=>{const q=o.u<42?1:o.u<48?1-(o.u-42)/6:0,a=(.32+.75*Math.min(1,o.u/18))*q+(o.u>14&&o.u<42?S(tk*.9)*.02:0);if(o.u<48)add(g,()=>{g.fillStyle=rgba(o,.05+.12*Math.min(1,o.u/48));g.fillRect(o.s>0?o.x+4:o.x-204,o.y-56,200,58)});g.translate(o.x,o.y-2);g.scale(o.s,1);
    for(const[r,c1,c2]of[[0,'#8a9a90','#e8f4ea'],[-a,'#a8b8ae','#ffffff']]){g.save();g.rotate(r);dPoly(g,[-4,-4,30,-9,204,-1,30,4,-4,4],'#1c241e');dPoly(g,[0,-3,30,-7,198,-1,30,2,0,3],c1);dPoly(g,[6,-3,30,-7,198,-1.4],c2);ln(g,-4,0,-34,r?-10:8,'#5a3a24',5);g.restore()}el2(g,0,0,6,6,'#3a4a3e');el2(g,0,0,3,3,'#d8c070')};

  /* 32 · bolts land where you were a moment ago: never stop, never double back. The chase is no longer than the run from
     the middle of the hall to a wall, so nobody is forced to turn round into it */
  def('thunderprince','Hunted by Thunder','Bolts strike where you were. Run for the far wall and do not turn back.',{w:28,len:60,p:'raise'});
  SIG_MV.thunderprince.on=(e,x)=>{put('thunderprince',{x:x.px,y:x.fy,r:0,mx:e.ph2?15:12,d:x.d(.55)})};
  SIG_MV.thunderprince.up=o=>{if(o.r){if(o.t===26){sfx('zap',o.x);doShake(4)}if(o.t>=26&&o.t<32&&!o.h&&box(o,o.x-11,cy0()-20,22,o.y-cy0()+20))o.h=1;if(o.t>38)o.dead=1;return}const p=nearP(o.x,o.y);if(live(p))o.x=p.x+5;if(o.t%12===1&&o.t>1)put('thunderprince',{x:o.x,y:o.y,r:1,d:o.d});if(o.t>o.mx*12)o.dead=1};
  SIG_MV.thunderprince.draw=(g,o)=>{if(!o.r){const p=pl;const y=(p?p.y:o.y-26)-12,x=p?p.x+5:o.x;add(g,()=>dGlow(g,x,y,16,o.c,.6));dPoly(g,[x-7,y+3,x-8,y-4,x-4,y-1,x,y-7,x+4,y-1,x+8,y-4,x+7,y+3],'#ffe070');return}if(o.t<26)mark(g,o,o.x,13,o.t/26);else{const q=1-(o.t-26)/12;dZig(g,o.x+rf(-6,6),cy0()-20,o.x,o.y,`rgba(${o.c},${q})`,4,tk>>1);dGlow(g,o.x,o.y-4,34,o.c,.9*q)}};

  /* 33 · your own past, walking after you */
  const HX=new Map();
  def('twin','Echo of Yourself','Your echo walks where you walked. Keep moving, and roll through it when you turn back.',{w:30,len:60,p:'thrust'});
  SIG_MV.twin.on=(e,x)=>{sfx('blink',e.x);HX.clear();const L=e.ph2?[56,64]:[56]/* close enough together that one roll passes both */;eachP(q=>{for(const lag of L)put('twin',{x:q.x+5,y:foot(q),f:q.face,pid:q.pid||0,lag,cl:fam(q),on:0,d:x.d(.55)})})};
  SIG_MV.twin.up=o=>{const key=o.pid+'|'+o.lag;let H=HX.get(key);if(!H)HX.set(key,H=[]);let me=null;eachP(q=>{if((q.pid||0)===o.pid)me=q});if(!me||!live(me)){o.dead=1;return}H.push([me.x+5,foot(me),me.face,A(me.vx)>.4?1:0]);if(o.t>=o.lag){const s=H.shift();if(!o.on){o.on=1;sfx('blink',s[0]);sparks(s[0],s[1]-12,o.c,16)}o.x=s[0];o.y=s[1];o.f=s[2];o.mv=s[3];if(o.t>o.lag+12)box(o,o.x-5,o.y-24,10,22)}if(o.t>340){o.dead=1;sparks(o.x,o.y-12,o.c,16);HX.delete(key)}};
  SIG_MV.twin.draw=(g,o)=>{if(!o.on){mark(g,o,o.x,12,1);return}dGlow(g,o.x,o.y-12,30,o.c,.55);g.translate(o.x,o.y);g.scale(o.f||1,1);const P=basePose(true,o.mv?1.8:0,0,o.t*.2,o.t,1.8);P.wpn=1.6;const T0=TINT;TINT='#4a2a86';try{mirrorFig(g,o.cl||'knight',P,.85)}finally{TINT=T0}el2(g,2,-20.5,1,1,'#fff')};

  /* 34 · a burning censer swings through the hall */
  def('ashbishop','The Swinging Censer','The censer swings after you. Roll through it at the bottom of its swing.',{w:34,len:60,p:'cast'});
  SIG_MV.ashbishop.on=(e,x)=>{sfx('bell',e.x);const s=x.px<x.cx?-1:1;put('ashbishop',{x:clamp(x.px,x.L+70,x.R-70),y:x.fy,s,a:s*1.25,bx:0,by:0,d:x.d(.7)})};
  SIG_MV.ashbishop.up=o=>{const p=nearP(o.x,o.y);o.x+=clamp(p.x+5-o.x,-.55,.55);const k=Math.min(1,o.t/50);o.a=o.s*1.25*(o.t<50?k:C((o.t-50)*2*PI/156));const L=136;o.bx=o.x+S(o.a)*L;o.by=o.y-150+C(o.a)*L;if(o.t>50){if(tk%3===0)burst(o.bx,o.by,'#ff9a4a',1,{sp:.6,glow:1,life:24});if((o.t-50)%78===39)sfx('swingBig',o.bx);box(o,o.bx-11,o.by-11,22,22,o.x)}if(o.t>50+156*2.75){o.dead=1;sfx('smash',o.bx);sparks(o.bx,o.by,o.c,20)}};
  SIG_MV.ashbishop.draw=(g,o)=>{if(!o.by)return;const y0=o.y-150;for(let i=0;i<14;i++){const q=i/14;el2(g,lerp(o.x,o.bx,q),lerp(y0,o.by,q),i%2?1.4:2.6,2.4,i%2?'#6a5a40':'#a8906a')}dGlow(g,o.bx,o.by,44,'255,140,50',.75);g.translate(o.bx,o.by);g.rotate(-o.a);el2(g,0,0,12,12,'#2a1c12');el2(g,0,0,10.4,10.4,'#c89a4a');g.fillStyle='#2a1c12';for(let i=-1;i<2;i++)g.fillRect(i*6-1.4,-4,2.8,8);el2(g,0,0,3,3,'#ffd080');dPoly(g,[-8,-9,0,-19,8,-9],'#e8c070')};

  /* 35 · stop moving and you freeze */
  def('winterqueen','Absolute Zero','Keep moving. Anyone who stands still freezes.',{w:36,len:80,p:'raise'});
  SIG_MV.winterqueen.on=(e,x)=>{sfx('wind',e.x);put('winterqueen',{x:x.cx,y:x.fy,mx:e.ph2?300:230,d:x.d(.55)})};
  SIG_MV.winterqueen.up=o=>{if(o.t>30)eachP(q=>{if(!live(q))return;const k='f'+(q.pid||0),lx='l'+(q.pid||0),mv=A(q.x-(o[lx]??q.x-9))+(q.onGround?0:1);o[lx]=q.x;o[k]=clamp((o[k]||0)+(mv<.55?1:-2.5),0,40);if(o[k]>=40){o[k]=0;const w=o.x;o.x=q.x+5;sfx('boneUp',q.x);burst(q.x+5,q.y+12,'#d8f4ff',26,{sp:2.4,life:34});smite(o,q);o.x=w}});if(o.t>o.mx)o.dead=1};
  SIG_MV.winterqueen.draw=(g,o)=>{const a=Math.min(1,o.t/30,(o.mx-o.t+20)/20);g.fillStyle=`rgba(190,225,255,${.1*a})`;g.fillRect(cam.x-10,cam.y-10,VW+20,VH+20);for(let i=0;i<34;i++){const x=cam.x+((i*97+tk*(3+i%3))%(VW+40))-20,y=cam.y+((i*53+tk*(1.2+i%2))%VH);ln(g,x,y,x-9,y-3,`rgba(235,248,255,${.55*a})`,1)}
    if(pl&&live(pl)){const q=(o['f'+(pl.pid||0)]||0)/40,x=pl.x+5,y=pl.y+13;if(q>0){g.fillStyle=`rgba(180,230,255,${.55*q})`;dPoly(g,[x-9,y+13,x-11,y+2,x-6,y-12*q-2,x,y-18*q,x+7,y-11*q-2,x+11,y+3,x+9,y+13],`rgba(180,230,255,${.55*q})`)}g.strokeStyle='rgba(5,4,7,.7)';g.lineWidth=4;g.beginPath();g.arc(x,y-24,6,0,6.283);g.stroke();g.strokeStyle=q>.6?'#ff6a5a':'#bfe8ff';g.lineWidth=2.4;g.beginPath();g.arc(x,y-24,6,-PI/2,-PI/2+6.283*q);g.stroke()}};

  /* 36 · bubbles that carry you off; pop them, or swing your way out */
  def('coralwarden','Drowning Bubbles','Pop the bubbles. If one catches you, attack to break free.',{w:30,len:50,p:'cast'});
  SIG_MV.coralwarden.on=(e,x)=>{sfx('splash',e.x);const n=e.ph2?8:6;for(let i=0;i<n;i++)put('coralwarden',{x:clamp(x.px+(i-(n-1)/2)*62,x.L+16,x.R-16),y:x.fy+10,wt:i%3*22,r:13,cap:-1,h:0,i,d:x.d(.6)})};
  SIG_MV.coralwarden.up=o=>{if(o.wt>0){o.wt--;return}
    if(o.cap>=0){let me=null;eachP(q=>{if((q.pid||0)===o.cap)me=q});if(!me||!live(me)){o.dead=1;return}o.h++;o.y=Math.max(cy0()+22,o.y-.8);me.x=clamp(o.x-5,ARN.l,ARN.r-me.w);me.y=o.y-13;me.vx=0;me.vy=0;if(o.h>8&&(swinging(me)||me.ab||me.sb)){o.dead=1;sfx('splash',o.x);sparks(o.x,o.y,o.c,18);num(o.x,o.y-20,'Free','#8dffb0',.9);return}if(o.h>62){o.dead=1;sfx('boomBig',o.x);sparks(o.x,o.y,o.c,26,3);eachP(q=>{if(q===me)smite(o,q)})}return}
    const p=nearP(o.x,o.y);o.x+=clamp((p.x+5-o.x)*.02,-.85,.85);o.y+=clamp((p.y+12+S(o.t*.06+o.i)*16-o.y)*.03,-1,.9);if(struck(o.x,o.y,o.r)){o.dead=1;sfx('splash',o.x);sparks(o.x,o.y,o.c,14);return}
    eachP(q=>{if(o.cap<0&&live(q)&&!(q.inv>0)&&!rollIF(q)&&Math.hypot(q.x+5-o.x,q.y+q.h/2-o.y)<o.r+4&&!dsh.some(z=>z.k==='sg'&&z.n==='coralwarden'&&z.cap===(q.pid||0))){o.cap=q.pid||0;o.h=0;o.r=19;sfx('drink',o.x)}});if(o.t>330)o.dead=1};
  SIG_MV.coralwarden.draw=(g,o)=>{if(o.wt>0){mark(g,o,o.x,10,1-o.wt/44);return}const r=o.r+S(tk*.16+o.i)*1.1,gr=g.createRadialGradient(o.x-r*.3,o.y-r*.3,r*.2,o.x,o.y,r);gr.addColorStop(0,'rgba(255,255,255,.1)');gr.addColorStop(.8,rgba(o,.28));gr.addColorStop(1,'rgba(255,235,240,.9)');g.fillStyle=gr;g.beginPath();g.arc(o.x,o.y,r,0,6.283);g.fill();el2(g,o.x-r*.4,o.y-r*.45,r*.26,r*.14,'rgba(255,255,255,.9)',-.6);if(o.cap<0){ln(g,o.x-3,o.y+4,o.x,o.y-4,rgba(o,.9),2);ln(g,o.x,o.y-1,o.x+4,o.y-4,rgba(o,.9),1.6)}else{g.strokeStyle='#ff6a5a';g.lineWidth=2;g.beginPath();g.arc(o.x,o.y,r+3,-PI/2,-PI/2+6.283*o.h/62);g.stroke()}};

  /* 37 · the lights go out; watch for the eyes */
  def('lightless','Lights Out','Watch for eyes in the dark. Jump or roll when they rush you.',{w:32,len:240,p:'raise'});
  SIG_MV.lightless.on=(e,x)=>{sfx('blink',e.x);put('lightless',{x:x.px,y:x.fy,u:0,s:1,ex:0,mx:e.ph2?5:4,i:0,d:x.d(.7)});e.nostun=1};
  SIG_MV.lightless.up=o=>{if(o.t<30)return;if(o.u===0){const p=nearP(o.x,o.y);o.s=Math.random()<.5?-1:1;if(p.x+5+o.s*96>ARN.r-6||p.x+5+o.s*96<ARN.l+6)o.s*=-1;o.ex=p.x+5+o.s*96;sfx('swing',o.ex)}o.u++;if(o.u===38){sfx('swingBig',o.ex);doShake(6);o.h=0}if(o.u>38&&o.u<56){o.ex-=o.s*12;if(!o.h&&box(o,o.ex-9,o.y-25,18,25,o.ex+o.s*10))o.h=1}if(o.u>76){o.u=0;if(++o.i>=o.mx)o.dead=1}};
  SIG_MV.lightless.draw=(g,o)=>{const a=Math.min(1,o.t/30)*.93,x=pl?pl.x+5:o.x,y=pl?pl.y+12:o.y-12,gr=g.createRadialGradient(x,y,16,x,y,62);gr.addColorStop(0,'rgba(3,2,6,0)');gr.addColorStop(1,`rgba(3,2,6,${a})`);g.fillStyle=gr;g.fillRect(cam.x-20,cam.y-20,VW+40,VH+40);if(o.t<30||o.u<4||o.u>58)return;const ey=o.y-19,q=Math.min(1,o.u/20);for(const d of[-4,4]){dGlow(g,o.ex+d,ey,12,'255,70,60',.8*q);el2(g,o.ex+d,ey,2.4,1.3*q,'#ff8a70',d*.05)}if(o.u>38){ln(g,o.ex,ey+6,o.ex+o.s*60,ey+4,'rgba(200,200,235,.7)',5);ln(g,o.ex,ey+6,o.ex+o.s*44,ey+5,'#fff',1.6)}};

  /* 38 · he takes you back to where you stood */
  def('timekeeper','Stolen Seconds','You will be pulled back to the clock. Roll away as soon as you arrive.',{w:32,len:60,p:'cast'});
  SIG_MV.timekeeper.on=(e,x)=>{sfx('bell',e.x);eachP(q=>{if(live(q))put('timekeeper',{x:q.x+5,y:foot(q),qx:q.x,qy:q.y,pid:q.pid||0,d:x.d(.8)})})};
  SIG_MV.timekeeper.up=o=>{if(o.t<120&&o.t%30===0)sfx('thunk',o.x);if(o.t===120)eachP(q=>{if((q.pid||0)!==o.pid||!live(q))return;sparks(q.x+5,q.y+12,o.c,20);q.x=q.px=o.qx;q.y=q.py=o.qy;q.vx=q.vy=0;sfx('blink',q.x);sparks(o.x,o.y-12,o.c,24)});if(o.t===156){sfx('smash',o.x);doShake(10);sparks(o.x,o.y-14,o.c,34,3.4)}if(o.t>=156&&o.t<162&&!o.h&&box(o,o.x-36,o.y-70,72,72))o.h=1;if(o.t>176)o.dead=1};
  SIG_MV.timekeeper.draw=(g,o)=>{const y=o.y-24,q=Math.min(1,o.t/120),r=36;if(o.t<156){dGlow(g,o.x,y,44,o.c,.35);g.strokeStyle=rgba(o,.9);g.lineWidth=2;g.beginPath();g.arc(o.x,y,24,0,6.283);g.stroke();for(let i=0;i<12;i++){const a=i*PI/6;ln(g,o.x+C(a)*20,y+S(a)*20,o.x+C(a)*23,y+S(a)*23,'#e8f0ff',i%3?1:2.2)}const a=-PI/2-6.283*q;ln(g,o.x,y,o.x+C(a)*18,y+S(a)*18,'#fff',2);ln(g,o.x,y,o.x+C(a*3)*11,y+S(a*3)*11,'#ffd870',2.6);mark(g,o,o.x,r,o.t>120?1:.4)}else{const a=1-(o.t-156)/20;g.globalAlpha*=a;for(const[d,z]of[[-18,1],[18,-1]])dGear(g,o.x+d,o.y-30,22,11,tk*.3*z,'#d8a850','#2a1c10')}};

  /* 39 · the horn drives you onto the spears */
  def('redherald','The Red Horn','The horn blows you toward the spears. Run against it.',{w:34,len:180,p:'cast'});
  SIG_MV.redherald.on=(e,x)=>{const s=x.px<(x.L+x.R)/2?-1:1;put('redherald',{x:s>0?x.R:x.L,y:x.fy,s,ph:e.ph2?1:0,d:x.d(.7)})};
  SIG_MV.redherald.up=o=>{if(o.t===30||o.t===230)sfx('horn');const blow=o.t>34&&o.t<212||o.ph&&o.t>234&&o.t<412;if(o.ph&&o.t===220){o.s*=-1;o.x=o.s>0?ARN.r:ARN.l;sfx('clang',o.x)}if(blow){eachP(q=>{if(live(q)&&!rollIF(q))shove(q,o.s*1.5)});if(tk%4===0)doShake(1.5)}if(o.t>20){const X=o.s>0?ARN.r-24:ARN.l;box(o,X,cy0(),24,o.y-cy0(),o.x)}if(o.t>(o.ph?420:222))o.dead=1};
  SIG_MV.redherald.draw=(g,o)=>{const q=Math.min(1,(o.ph&&o.t>220?o.t-220:o.t)/20),f=o.y;for(let y=f-10;y>cy0();y-=15){const L=25*q;ln(g,o.x,y,o.x-o.s*L*.7,y,'#5a3a20',3);dPoly(g,[o.x-o.s*L*.62,y-4,o.x-o.s*L,y,o.x-o.s*L*.62,y+4],'#f0d8c8')}add(g,()=>{g.fillStyle=rgba(o,.12+.1*S(tk*.3));g.fillRect(o.s>0?o.x-26:o.x,cy0(),26,f-cy0());if(o.t>34)for(let i=0;i<22;i++){const x=cam.x+(((i*83+o.s*tk*(6+i%3))%(VW+60))+VW+60)%(VW+60)-30,y=cy0()+((i*47)%(f-cy0()-6));ln(g,x,y,x-o.s*(22+i%4*8),y,rgba(o,.45),1.4)}})};

  /* 40 · it writes a word, and you must obey it */
  def('scribe','The Last Word','Do what the word says before the ink dries.',{w:32,len:200,p:'cast'});
  SIG_MV.scribe.on=(e,x)=>{const L=Math.random()<.5?[0,1,2]:Math.random()<.5?[2,0,1]:[1,2,0];if(e.ph2)L.push(L[0]);put('scribe',{x:x.px,y:x.fy,l:L.join(''),i:0,u:0,d:x.d(.55)})};
  SIG_MV.scribe.act=hold('scribe',200);
  SIG_MV.scribe.up=o=>{o.u++;const w=+o.l[o.i],P=78;if(o.u===1){sfx('swing');eachP(q=>{o['k'+(q.pid||0)]=0;o.t0=tk})}if(o.u>6)eachP(q=>{const k='k'+(q.pid||0);if(!live(q)||o[k])return;const ok=w===0?!q.onGround&&q.vy<-1&&q.state!=='hurt':w===1?(q.rollStart||0)>o.t0:(swinging(q)||!['normal','roll','hurt','parry','drink','dead','won'].includes(q.state));if(ok){o[k]=1;sfx('parry',q.x);num(q.x+5,q.y-14,'Obeyed','#a8ffc0',.9)}});
    if(o.u>=P){eachP(q=>{if(live(q)&&!o['k'+(q.pid||0)]){const x=o.x;o.x=q.x+5;sparks(q.x+5,q.y+12,'40,20,60',22,3);smite(o,q);o.x=x}});o.u=0;if(++o.i>=o.l.length)o.dead=1}};
  SIG_MV.scribe.draw=(g,o)=>{const p=pl;if(!p)return;const w=['Jump','Roll','Strike'][+o.l[o.i]]||'',q=o.u/78,x=p.x+5,y=Math.max(p.y-40,cam.y+66),ok=o['k'+(p.pid||0)];g.fillStyle='#2a1a10';g.fillRect(x-39,y-17,78,26);g.fillStyle='#efe0b8';g.fillRect(x-37,y-15,74,22);g.fillStyle=ok?'#2a7a3a':'#8a1c14';g.fillRect(x-37,y+5,74*(1-q),2);g.font='bold 15px Georgia,serif';g.textAlign='center';g.fillStyle=ok?'#2a7a3a':'#1a1024';g.fillText(w,x,y+1.5);g.textAlign='left'};

  /* 41 · it goes under and the road bulges after you */
  def('greatworm','The Road Moves','Watch the bulge in the floor. Roll away when it stops, then dodge the rocks.',{w:30,len:190,p:'dash',move:1});
  SIG_MV.greatworm.on=(e,x)=>{sfx('rumble');doShake(10);e.nostun=1;put('greatworm',{x:x.cx,y:x.fy,u:0,sd:ri(1,999),d:x.d(.9),d2:x.d(.4)});burst(x.cx,x.fy,'#b89868',30,{sp:3,up:1.4,life:34})};
  SIG_MV.greatworm.act=(e,x)=>{const o=dsh.find(z=>z.k==='sg'&&z.n==='greatworm');e.vx=0;e.vy=0;if(o&&o.t<142){e.hide=1;e.alpha=0;e.x=clamp(o.x-e.w/2,x.L,x.R-e.w);e.y=x.fy-e.h}else{e.hide=0;e.alpha=1;if(o&&o.t<150)e.y=x.fy-e.h-(o.t-142)*7}};
  /* the rocks it throws up: speed, flight time and landing place of each, so the floor can show where they come down */
  const rock=(o,i)=>{const v=4.6+1.2*hr(i,o.sd),t=(v+Math.sqrt(v*v+7.6))/.15;return[v,t,o.x+(i-2.5)*(8+.95*t)]};
  SIG_MV.greatworm.up=o=>{if(o.t<142&&!(boss&&boss.st==='sig')){o.dead=1;return}if(o.t<112){const p=nearP(o.x,o.y);o.x+=clamp(p.x+5-o.x,-2.5,2.5);o.x=clamp(o.x,ARN.l+20,ARN.r-20);if(tk%4===0){doShake(1.4);burst(o.x+rf(-16,16),o.y-3,'#b89868',2,{sp:1.2,up:1,life:18})}if(tk%20===0)sfx('rumble')}if(o.t===142){sfx('smash',o.x);sfx('roar',o.x);doShake(16);burst(o.x,o.y-4,'#c8a878',46,{sp:4,up:2,life:40});for(let i=0;i<6;i++)dShot({k:'orb',s:'sand',x:o.x+(i-2.5)*8,y:o.y-30,vx:(i-2.5)*.95,vy:-rock(o,i)[0],g:.15,r:4.6,life:240,d:o.d2,c:o.c})}if(o.t>=142&&o.t<152&&!o.h&&box(o,o.x-34,o.y-120,68,120))o.h=1;if(o.t>232)o.dead=1};
  SIG_MV.greatworm.draw=(g,o)=>{if(o.t>=142)for(let i=0;i<6;i++){const[,t,x]=rock(o,i),q=(o.t-142)/t;if(q<1&&x>ARN.l&&x<ARN.r)mark(g,o,x,8,.5+.5*q)}if(o.t>150)return;const st=o.t>=112,h=st?9+(o.t-112)*.25:12+S(tk*.5)*2;g.fillStyle='#5a4428';g.beginPath();g.moveTo(o.x-36,o.y+1);g.quadraticCurveTo(o.x,o.y-h*2,o.x+36,o.y+1);g.fill();g.fillStyle='#8a6c42';g.beginPath();g.moveTo(o.x-28,o.y);g.quadraticCurveTo(o.x-4,o.y-h*1.9,o.x+20,o.y);g.fill();for(let i=-2;i<3;i++)ln(g,o.x+i*11,o.y,o.x+i*8+3,o.y-h*(1-A(i)*.28),'#2a1e10',1.5);if(st)mark(g,o,o.x,34,1)};

  /* 42 · crescents that go out low and come back high */
  def('moonsedge','Crescent Fall','Jump the crescents going out. Stay down when they come back.',{w:30,len:70,p:'sweep'});
  SIG_MV.moonsedge.on=(e,x)=>{sfx('swingBig',e.x);for(let j=0;j<(e.ph2?2:1);j++)for(const s of[-1,1])put('moonsedge',{x:x.cx,y:x.fy-13,x0:x.cx,s,wt:j*50+(s>0?0:16),u:0,d:x.d(.6)})};
  SIG_MV.moonsedge.up=o=>{if(o.wt>0){o.wt--;return}o.u++;const T=190,q=o.u/T,f=fy();if(q>=1){o.dead=1;return}o.x=o.x0+o.s*S(q*PI)*330;const hi=clamp((q-.42)/.16,0,1);o.y=f-13-hi*36;if(o.u%24===0)sfx('swing',o.x);if(o.x>ARN.l&&o.x<ARN.r)box(o,o.x-12,o.y-10,24,20,o.x-o.s*(q<.5?20:-20))};
  SIG_MV.moonsedge.draw=(g,o)=>{if(o.wt>0||o.x<ARN.l-20||o.x>ARN.r+20)return;dGlow(g,o.x,o.y,34,o.c,.6);g.translate(o.x,o.y);g.rotate(o.u*.42*o.s);g.fillStyle='#fff';g.beginPath();g.arc(0,0,15,.6,5.1);g.quadraticCurveTo(-5,0,12.4,8.5);g.fill();g.fillStyle=rgba(o,.8);g.beginPath();g.arc(0,0,12,1,4.8);g.quadraticCurveTo(-7,0,6.5,10);g.fill()};

  /* 43 · boils that burst when you come near, and stay until you do */
  def('rottingking','Garden of Boils','The boils burst when you come close. Pop them from range, or step in and roll out.',{w:34,len:50,p:'over'});
  SIG_MV.rottingking.on=(e,x)=>{sfx('drink',e.x);const n=e.ph2?7:5;for(let i=0;i<n;i++)put('rottingking',{x:clamp(x.px+(i-n/2+1)*84+rf(-6,6),x.L+14,x.R-14),y:x.fy,fz:0,i,d:x.d(.55)})};
  SIG_MV.rottingking.up=o=>{if(o.t<44)return;if(!o.fz){let nr=0;eachP(q=>{if(live(q)&&A(q.x+5-o.x)<30&&foot(q)>o.y-40)nr=1});if(!nr)for(const a of proj)if(a.own&&!a.dead&&Math.hypot(a.x-o.x,a.y-o.y+8)<18){a.dead=1;nr=1;break}if(nr){o.fz=1;sfx('swing',o.x)}else if(o.t>520)o.dead=1;return}if(++o.fz>28){o.dead=1;sfx('splash',o.x);sfx('smash',o.x);doShake(5);burst(o.x,o.y-10,'#a8d048',30,{sp:3,life:32});box(o,o.x-36,o.y-46,72,48)}};
  SIG_MV.rottingking.draw=(g,o)=>{const q=Math.min(1,o.t/44)*(o.t>490&&!o.fz?Math.max(0,(520-o.t)/30):1),p=q*(1+(o.fz?o.fz*.018:S(tk*.1+o.i)*.05));mark(g,o,o.x,o.fz?36:30,o.fz?1:.25);if(o.fz)dGlow(g,o.x,o.y-8,40,o.c,.7);el2(g,o.x,o.y,15*p,14*p,'#3a4418');g.save();g.beginPath();g.rect(o.x-30,o.y-40,60,41);g.clip();el2(g,o.x,o.y,14*p,13*p,o.fz&&(tk>>1)%2?'#f4ffb0':'#8aa83a');el2(g,o.x-4*p,o.y-7*p,5*p,3.4*p,'#d8f080');el2(g,o.x+5*p,o.y-4*p,3*p,2.6*p,'#c86a5a');g.restore()};

  /* 44 · rings of fire that close in with each heartbeat */
  def('emberheart','Three Heartbeats','The rings close in. Roll outward through each one.',{w:36,len:230,p:'raise'});
  SIG_MV.emberheart.on=(e,x)=>{const n=e.ph2?4:3;for(let i=0;i<n;i++)put('emberheart',{x:x.cx,y:x.cy,r:340,wt:i*96,d:x.d(.65)})};
  SIG_MV.emberheart.up=o=>{if(o.wt>0){if(--o.wt===0){sfx('heart');sfx('rumble');doShake(5)}return}if(!o.b){o.b=1;sfx('rumble')}o.r-=3.3;eachP(q=>{if(o.h||!live(q))return;if(A(Math.hypot(q.x+5-o.x,q.y+q.h/2-o.y)-o.r)<7&&smite(o,q))o.h=1});if(o.r<14){o.dead=1;sparks(o.x,o.y,o.c,20,2.6)}};
  SIG_MV.emberheart.draw=(g,o)=>{if(o.wt>0)return;add(g,()=>{const q=clamp(1-o.r/340,0,1);for(const[w,a]of[[13,.22],[6,.55],[1.8,1]]){g.strokeStyle=w<2?`rgba(255,245,210,${a})`:rgba(o,a*(.55+.45*q));g.lineWidth=w;g.beginPath();g.arc(o.x,o.y,o.r,0,6.283);g.stroke()}for(let i=0;i<18;i++){const a=i*.349+tk*.02;const x=o.x+C(a)*o.r,y=o.y+S(a)*o.r;ln(g,x,y,x+C(a)*(8+S(tk*.4+i)*4),y+S(a)*9,rgba(o,.6),2)}})};

  /* 45 · he walks behind his own gate: only his back is open */
  def('gatekeeper','The Barred Gate','The gate turns every blow. Roll through it and strike his back.',{w:32,len:260,p:'dash',move:1,rest:1.2});
  SIG_MV.gatekeeper.on=(e,x)=>{sfx('clang',e.x);sfx('smash',e.x);doShake(9);e.gate=1;put('gatekeeper',{x:x.cx,y:x.fy,s:e.face,d:x.d(.6)})};
  SIG_MV.gatekeeper.act=(e,x)=>{const o=dsh.find(z=>z.k==='sg'&&z.n==='gatekeeper');if(!o)return;if(e.t%86===0&&Math.sign(x.dx)!==o.s){o.s=Math.sign(x.dx)||o.s;o.gr=40;sfx('clang',e.x)}e.face=o.s;e.vx=appr(e.vx,o.s*(e.ph2?1.75:1.35),.12)};
  SIG_MV.gatekeeper.up=o=>{const e=boss;if(!e||e.dead||e.st!=='sig'){o.dead=1;if(e)e.gate=0;return}o.x=e.x+e.w/2+o.s*(e.w/2+12);if(tk%22===0){doShake(2.5);sfx('thunk',o.x)}if(o.gr>0)o.gr--;else box(o,o.x-6,o.y-92,12,92,e.x+e.w/2)};
  SIG_MV.gatekeeper.draw=(g,o)=>{if(o.gr>0)mark(g,o,o.x,16,1);const x=o.x,f=o.y,h=94*Math.min(1,o.t/8)*(1-(o.gr||0)/42);dGlow(g,x,f-46,50,o.c,.25);g.fillStyle='#17130c';g.fillRect(x-9,f-h,18,h);for(let i=0;i<4;i++){g.fillStyle=i%2?'#8a7440':'#c8a860';g.fillRect(x-8+i*4.4,f-h,3,h)}for(let y=10;y<h;y+=19){g.fillStyle='#4a3c20';g.fillRect(x-10,f-y-4,20,4);g.fillStyle='#e8cc80';g.fillRect(x-10,f-y-4,20,1.3)}for(let i=0;i<4;i++){const y=f-14-i*22;if(y>f-h)dPoly(g,[x+o.s*8,y-4,x+o.s*17,y,x+o.s*8,y+4],'#f0e0b0')}};

  /* 46 · a row of glass panes topples like dominoes */
  def('glassmonk','Falling Windows','The windows fall one after another. Roll through as they reach you.',{w:36,len:80,p:'over'});
  SIG_MV.glassmonk.on=(e,x)=>{sfx('bell',e.x);const s=x.px<(x.L+x.R)/2?-1:1,n=11,W=(x.R-x.L)/n;for(let i=0;i<n;i++)put('glassmonk',{x:s>0?x.L+i*W:x.R-i*W,y:x.fy,s,w:W,i,at:70+i*13,d:x.d(.6)});if(e.ph2)for(let i=0;i<n;i++)put('glassmonk',{x:s>0?x.R-i*W:x.L+i*W,y:x.fy,s:-s,w:W,i,at:290+i*13,b:200,d:x.d(.6)})};
  SIG_MV.glassmonk.up=o=>{const u=o.t-o.at;if(u===12){sfx('clang',o.x);sfx('thunk',o.x);doShake(3);burst(o.x+o.s*o.w*.5,o.y-4,'#dff4ff',10,{sp:2.4,up:1,life:24,glow:1})}if(u>=10&&u<14&&!o.h&&box(o,Math.min(o.x,o.x+o.s*o.w),o.y-24,o.w,24,o.x))o.h=1;if(u>26)o.dead=1};
  SIG_MV.glassmonk.draw=(g,o)=>{if(o.t<(o.b||0))return;const u=o.t-o.at,r=Math.min(1,(o.t-(o.b||0))/30),H=62*r,a=u<0?(u>-10?S(tk*1.5)*.02:0):Math.min(1,(u/12)**2)*PI/2,al=u>12?1-(u-12)/14:1;g.translate(o.x,o.y);g.scale(o.s,1);g.rotate(a);g.globalAlpha*=al;g.fillStyle='rgba(180,225,250,.35)';g.fillRect(-3,-H,8,H);const cs=['#e05a6a','#5a9ae0','#e8c860','#6ac890'];for(let i=0;i<4;i++){g.globalAlpha=al*.7;g.fillStyle=cs[(i+o.i)%4];g.fillRect(-2,-H+3+i*H*.24,6,H*.2)}g.globalAlpha=al;g.strokeStyle='#eefaff';g.lineWidth=1.3;g.strokeRect(-3,-H,8,H)};

  /* 47 · the whole floor goes under, three times */
  def('tidemother','Three Tides','The water draws back, then covers the whole floor. Be in the air when it does.',{w:36,len:200,p:'raise'});
  SIG_MV.tidemother.on=(e,x)=>{sfx('wind',e.x);put('tidemother',{x:x.L,y:x.fy,w:x.R-x.L,b:0,mx:e.ph2?4:3,lv:0,d:x.d(.65)})};
  SIG_MV.tidemother.up=o=>{const P=72,u=o.t%P;o.lv=u<58?-.35*Math.min(1,u/40):u<62?(u-58)/4:Math.max(-.35,1-(u-62)/10);if(u===46)sfx('bell');if(u===59){sfx('splash');sfx('boomBig');doShake(9)}if(u>=60&&u<67)eachP(q=>{if(live(q)&&foot(q)>o.y-12){const w=o.x;o.x=q.x+5;smite(o,q);o.x=w}});if(o.t>=P*o.mx+2)o.dead=1};
  SIG_MV.tidemother.draw=(g,o)=>{const u=o.t%72,lv=o.lv||0,h=lv>0?6+16*lv:5+lv*10;if(u<58)add(g,()=>{g.fillStyle=rgba(o,.06+.16*u/58);g.fillRect(o.x,o.y-12,o.w,12);if(u>42&&(tk>>1)%2){g.fillStyle='rgba(230,255,250,.5)';g.fillRect(o.x,o.y-13,o.w,1.4)}});const x0=Math.max(o.x,cam.x-10),x1=Math.min(o.x+o.w,cam.x+VW+10);if(x1<=x0||h<1)return;const gr=g.createLinearGradient(0,o.y-h,0,o.y+3);gr.addColorStop(0,'rgba(225,255,250,.95)');gr.addColorStop(.25,rgba(o,.8));gr.addColorStop(1,rgba(o,.35));g.fillStyle=gr;g.beginPath();g.moveTo(x0,o.y+3);for(let x=x0;x<=x1;x+=7)g.lineTo(x,o.y-h+S(x*.07+tk*.2)*2.4);g.lineTo(x1,o.y+3);g.fill()};

  /* 48 · every crown he took circles him, wider and closer */
  def('furnaceking','Crown of Crowns','His crowns circle in and out. Step in as they close, out as they widen.',{w:32,len:40,p:'raise'});
  SIG_MV.furnaceking.on=(e,x)=>{sfx('clang',e.x);sfx('flameUp',e.x);const n=e.ph2?6:5;for(let i=0;i<n;i++)put('furnaceking',{x:x.cx,y:x.cy,i,ct:n,d:x.d(.5)})};
  SIG_MV.furnaceking.up=o=>{const e=boss;if(!e||e.dead||e.st==='phase'){o.dead=1;return}const a=o.i*6.283/o.ct+o.t*.042,r=(46+104*(1-C(o.t*.034))/2)*Math.min(1,o.t/30);o.x=e.x+e.w/2+C(a)*r;o.y=Math.min(fy()-8,e.y+e.h/2+S(a)*r*.62);if(o.t>24)box(o,o.x-8,o.y-7,16,14,e.x+e.w/2);if(tk%5===0)burst(o.x,o.y,'#ff9a40',1,{sp:.4,g:-.03,glow:1,life:18});if(o.t>330){o.dead=1;sparks(o.x,o.y,o.c,10)}};
  SIG_MV.furnaceking.draw=(g,o)=>{dGlow(g,o.x,o.y,24,o.c,.75);g.translate(o.x,o.y);g.rotate(S(o.t*.1+o.i)*.3);const c=['#ffd860','#e8e8f0','#ff9a50','#b8e070','#e080a0','#90c8ff'][o.i%6];dPoly(g,[-10,7,-11,-6,-5,0,0,-10,5,0,11,-6,10,7],'#2a1408');dPoly(g,[-8.4,5.4,-9,-3.4,-4.6,2,0,-7,4.6,2,9,-3.4,8.4,5.4],c);g.fillStyle='#a02818';g.fillRect(-8,3.4,16,1.6);el2(g,0,-7.4,1.6,1.6,'#fff')};

  /* 49 · everything but one ledge breaks away */
  def('laststep','The Stair Gives Way','Everything outside the light falls. Stand with him on the last ledge.',{w:34,len:70,p:'over'});
  SIG_MV.laststep.on=(e,x)=>{sfx('rumble');doShake(9);const s=Math.sign(x.cx-x.px)||1;put('laststep',{x:clamp(x.px+s*100,x.L+92,x.R-92),y:x.fy,r:e.ph2?62:78,l:x.L,w:x.R-x.L,d:x.d(.5)})};
  SIG_MV.laststep.up=o=>{if(o.t<88){if(o.t%10===0)doShake(2);return}if(o.t===88){sfx('smash');sfx('boomBig');doShake(15)}if(o.t<270)eachP(q=>{if(live(q)&&A(q.x+5-o.x)>o.r+4&&foot(q)>o.y-6){const w=o.x;o.x=q.x+5-Math.sign(q.x+5-w)*-8;smite(o,q);o.x=w}});if(o.t>300)o.dead=1};
  SIG_MV.laststep.draw=(g,o)=>{const f=o.y,q=Math.min(1,o.t/88),fall=o.t>88?Math.min(1,(o.t-88)/16):0,back=o.t>270?(o.t-270)/30:0,L0=Math.max(o.l,cam.x-10),R0=Math.min(o.l+o.w,cam.x+VW+10);
    for(let x=o.l;x<o.l+o.w;x+=16){const m=x+8;if(m<L0-16||m>R0+16||A(m-o.x)<o.r)continue;if(!fall){ln(g,x+3,f+1,x+8+S(x)*3,f+7,'#050407',1+1.6*q);ln(g,x+8+S(x)*3,f+7,x+13,f+3,'#050407',1+1.4*q);add(g,()=>{g.fillStyle=rgba(o,.1+.25*q*((tk>>2)%2?1:.6));g.fillRect(x,f-3,16,3)})}else{g.fillStyle=`rgba(4,3,8,${.96*(1-back)})`;g.fillRect(x,f-1,16.5,26);if(fall<1||o.t<130){const y=((o.t-88)**2)*.02+(x%5)*3;if(y<60){g.fillStyle='#3a3448';g.fillRect(x+2,f+y,11,6)}}}}
    add(g,()=>{const gr=g.createLinearGradient(0,cy0(),0,f);gr.addColorStop(0,rgba(o,0));gr.addColorStop(1,rgba(o,.28));g.fillStyle=gr;g.fillRect(o.x-o.r,cy0(),o.r*2,f-cy0());g.fillStyle='rgba(240,230,255,.9)';for(const s of[-1,1])g.fillRect(o.x+s*o.r-.8,f-34,1.6,34)})};

  /* 50 · it listens. Do not make a sound */
  def('hollowgod','It Is Listening','Do not move, jump or strike while the ear is open.',{w:38,len:210,p:'raise'});
  SIG_MV.hollowgod.on=(e,x)=>{dsh=dsh.filter(o=>o.k==='sg');put('hollowgod',{x:x.cx,y:x.fy,by:x.cy,on:0,mx:e.ph2?2:1,d:x.d(.7)})};
  SIG_MV.hollowgod.act=hold('hollowgod',210);
  /* everything holds its breath with you: no shots in the air, no fire or gas underfoot, and his servants stand still while the ear is open */
  SIG_MV.hollowgod.up=o=>{const e=boss,P=190,u=o.t%P;if(!e||e.dead||e.st!=='sig'){o.dead=1;return}if(u===50)proj=proj.filter(a=>a.own);if(u>=50&&u<172){wispOrbs=[];kproj=[];for(const a of fx2)if(/^(xbolt|hex|fball|gas|burn)$/.test(a.k))a.dead=1;for(const q of enemies)if(q!==e&&!q.dead)q.stun=Math.max(q.stun||0,2)}{o.x=e.x+e.w/2;o.by=e.y+e.h/2}o.on=u>=62&&u<172?1:0;if(u===20||u===41)sfx('bell',o.x);if(o.on)eachP(q=>{if(!live(q))return;const k='s'+(q.pid||0),loud=A(q.vx)>.45||!q.onGround||!['normal','hurt','drink'].includes(q.state);o[k]=clamp((o[k]||0)+(q.state==='hurt'?-3:loud?1:-.5),0,16);if(o[k]>=16){o[k]=-0;const w=o.x;o.x=q.x+5;sfx('zap',o.x);sfx('boomBig',o.x);doShake(10);burst(o.x,q.y+10,'#fff4d8',30,{sp:3,glow:1,life:30});rings.push({x:o.x,y:q.y+12,r:46,t:0,c:o.c});smite(o,q);o.x=w}});if(o.t>=P*o.mx-6)o.dead=1};
  SIG_MV.hollowgod.draw=(g,o)=>{const u=o.t%190,q=Math.min(1,u/62),y=o.by;g.fillStyle=`rgba(6,4,12,${.34*q})`;g.fillRect(cam.x-10,cam.y-10,VW+20,VH+20);add(g,()=>{for(let i=0;i<4;i++){const r=o.on?((tk*1.4+i*46)%184):184*(1-q)+i*8;g.strokeStyle=rgba(o,(o.on?.5*(1-r/184):.25*q));g.lineWidth=1.6;g.beginPath();g.arc(o.x,y,Math.max(1,o.on?184-r:r),0,6.283);g.stroke()}});
    if(pl&&live(pl)){const s=(o['s'+(pl.pid||0)]||0)/16,x=pl.x+5,yy=pl.y-22;g.fillStyle='rgba(5,4,7,.75)';g.fillRect(x-17,yy-4,34,7);g.fillStyle=s>.55?'#ff5a40':'#ffe9b0';g.fillRect(x-15,yy-2,30*s,3);words(g,o.on?'Stay still':'Get ready',x,yy-8,9,o.on?'#ff8a70':'#ffe9b0')}};

  /* ---------- hooks: into each boss, the shared shot list, and the drawing ---------- */
  for(const B of ABOSS){const k=B.k,D=SIG_MV[k],b=DB[k];if(!D||!b){console.warn('No signature attack for',k);continue}
    b.moves.sig={c:'r',rest:1.3,...D.mv,on:D.on,act:D.act};TELE[k].sigW='r';REDATK[k].push('sig');
    const E=typeof BIDX!=='undefined'&&BEAST[BIDX[k]];if(E)E[3]+=' Signature attack, '+D.name+': '+D.hint;
    const _ai=AI[k];AI[k]=function(e,dx,dy,adx){const was=e.st;_ai(e,dx,dy,adx);if(e.st!=='sig'&&e.gate)e.gate=0;
      if(was!=='walk'||e.t!==0||!/W$/.test(e.st)||e.st==='sigW')return;e.sigN=(e.sigN||0)+1;
      if(e.sigN%2!==0||dsh.some(o=>o.k==='sg'))return;
      e.st='sigW';e.last='sig';num(e.x+e.w/2,e.y-12,D.name,'#ffe9b0',1.15);if(!e.sigSeen){e.sigSeen=1;toast(D.name,D.hint)}}}
  if(!BIGATK.includes('sig'))BIGATK.push('sig');
  // the Gatekeeper's gate stops anything that comes at him from the front
  {const _b=BLOCK.gatekeeper;BLOCK.gatekeeper=function(e,d,dir,o){const r=_b(e,d,dir,o);if(r!==undefined)return r;if(e.gate&&dir&&dir===-e.face){blockFx(e,'Barred');return -1}}}
  {const _u=updDsh;updDsh=function(){_u();let any=0;for(const o of dsh)if(o.k==='sg'&&!o.dead&&ARN){any=1;SIG_MV[o.n]?.up(o)}if(any)dsh=dsh.filter(o=>!o.dead)}}
  {const _d=drawDsh;drawDsh=function(g,o){if(o.k!=='sg')return _d(g,o);const D=SIG_MV[o.n];if(!D||!ARN)return;g.save();try{D.draw(g,o)}finally{g.restore()}}}
}
