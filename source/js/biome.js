/* Deepdelve: biome identity. Each floor gets its own backdrop, colour grade, props, ambient life, music and an arrival card. */
const BIO=[null,
 {n:'The Gatehouse',tag:'Where the first gate fell',col:'190,200,215',tint:'rgba(70,100,150,.10)',stone:'rgba(60,80,110,.06)',dark:.28},
 {n:'The Cellars',tag:'Damp stone, and something breeding in it',col:'150,180,120',tint:'rgba(60,110,80,.16)',stone:'rgba(40,80,50,.14)',dark:.27},
 {n:'The Ossuary',tag:'The dead are stacked to the ceiling',col:'190,170,220',tint:'rgba(120,100,160,.14)',stone:'rgba(150,130,110,.10)',dark:.3},
 {n:'The Ember Vault',tag:'The fire never sleeps here',col:'255,140,70',tint:'rgba(190,80,30,.17)',stone:'rgba(120,40,20,.13)'}];
const bio=()=>BIO[Math.min(depth||1,BIO.length-1)]||BIO[1];
/* ---------- painted backdrops ---------- */
function bricks(g,w,h,base,lo,hi,seed){g.fillStyle=base;g.fillRect(0,0,w,h);for(let y=0,r=0;y<h;y+=7,r++)for(let x=-(r%2)*7;x<w;x+=14){const v=hr(x,y,seed);g.fillStyle=`rgba(${lo},${.25+v*.35})`;g.fillRect(x+.5,y+.5,13,6);if(v>.8){g.fillStyle=`rgba(${hi},.08)`;g.fillRect(x+.5,y+.5,13,1)}}}
const BG={2:null,3:null,4:null};
/* only the floor you are on keeps its painted scenery (15 MB each); the others are painted again when needed */
function bgDrop(d){for(const k in BG)if(+k!==d&&BG[k]){for(const q of['sky','far','mid'])BG[k][q].width=BG[k][q].height=0;BG[k]=null}}
function bgFor(d){
  if(d<=1)return{sky,far,mid};if(BG[d])return BG[d];bgDrop(d);
  if(d===2)BG[2]={
    sky:mk(VW,VH,g=>{bricks(g,VW,VH,'#141b16','26,37,30','130,175,140',21);
      for(let i=0;i<26;i++){const x=rf(0,VW),l=rf(30,140),gr=g.createLinearGradient(0,0,0,l);gr.addColorStop(0,'rgba(20,40,26,.5)');gr.addColorStop(1,'rgba(20,40,26,0)');g.fillStyle=gr;g.fillRect(x,0,rf(2,6),l)}
      for(let i=0;i<14;i++){g.fillStyle='rgba(40,70,40,.18)';g.beginPath();g.ellipse(rf(0,VW),rf(0,VH),rf(10,30),rf(4,10),0,0,6.283);g.fill()}
      const v=g.createLinearGradient(0,0,0,VH);v.addColorStop(0,'rgba(0,0,0,.6)');v.addColorStop(.5,'rgba(0,0,0,.1)');v.addColorStop(1,'rgba(0,0,0,.5)');g.fillStyle=v;g.fillRect(0,0,VW,VH)}),
    far:mk(640,VH,g=>{g.fillStyle='#18211b';for(let x=0;x<640;x+=80){g.beginPath();g.moveTo(x,VH);g.lineTo(x,90);g.quadraticCurveTo(x+40,40,x+80,90);g.lineTo(x+80,VH);g.lineTo(x+70,VH);g.lineTo(x+70,96);g.quadraticCurveTo(x+40,58,x+10,96);g.lineTo(x+10,VH);g.fill();
        g.fillStyle='#0c110e';g.fillRect(x+10,96,60,VH);g.fillStyle='#18211b'}
      g.fillRect(0,40,640,12)}),
    mid:mk(384,VH,g=>{for(let x=0;x<384;x+=192){
        g.fillStyle='#221c13';g.fillRect(x+20,120,96,6);g.fillRect(x+20,172,96,6);g.fillRect(x+22,120,4,VH);g.fillRect(x+110,120,4,VH);
        for(const ry of[100,152,204])for(let i=0;i<4;i++){const bx=x+32+i*20,by=ry+10;g.fillStyle='#34261a';g.beginPath();g.ellipse(bx,by,9,9,0,0,6.283);g.fill();g.strokeStyle='#523c26';g.lineWidth=1.2;g.beginPath();g.ellipse(bx,by,6.5,6.5,0,0,6.283);g.stroke();g.fillStyle='#7a5c34';g.fillRect(bx-.8,by-.8,1.6,1.6)}
        g.strokeStyle='#1c2521';g.lineWidth=5;g.beginPath();g.moveTo(x,64);g.lineTo(x+192,64);g.stroke();g.strokeStyle='#36463d';g.lineWidth=1;g.beginPath();g.moveTo(x,62.5);g.lineTo(x+192,62.5);g.stroke();
        g.fillStyle='#26312a';g.fillRect(x+150,60,8,9);g.fillRect(x+60,60,8,9);
        /* a lantern on the pipe */const lx=x+154,ly=100,lg=g.createRadialGradient(lx,ly,1,lx,ly,37);lg.addColorStop(0,'rgba(255,190,90,.42)');lg.addColorStop(.35,'rgba(230,150,60,.15)');lg.addColorStop(1,'rgba(200,120,40,0)');g.fillStyle=lg;g.fillRect(x+117,63,75,75);
        g.fillStyle='#2c2a20';g.fillRect(lx-.5,69,1,24);g.fillRect(lx-4,93,8,2);g.fillRect(lx-4,105,8,2);g.fillStyle='#e8b45c';g.fillRect(lx-3,95,6,10);g.fillStyle='#2c2a20';g.fillRect(lx-.4,95,.8,10)}})};
  if(d===3)BG[3]={
    sky:mk(VW,VH,g=>{g.fillStyle='#131019';g.fillRect(0,0,VW,VH);
      for(let y=14;y<VH;y+=18)for(let x=(y/18%2)*10;x<VW;x+=20){const v=hr(x,y,31);if(v<.25)continue;g.fillStyle=`rgba(160,148,128,${.11+v*.12})`;g.beginPath();g.ellipse(x,y,4.2,3.8,0,0,6.283);g.fill();g.fillStyle='rgba(8,6,10,.7)';g.fillRect(x-2.2,y-1,1.6,1.6);g.fillRect(x+.6,y-1,1.6,1.6);g.fillRect(x-.4,y+1.4,.8,1.2)}
      const v=g.createLinearGradient(0,0,0,VH);v.addColorStop(0,'rgba(0,0,0,.65)');v.addColorStop(.6,'rgba(10,6,16,.2)');v.addColorStop(1,'rgba(0,0,0,.55)');g.fillStyle=v;g.fillRect(0,0,VW,VH)}),
    far:mk(640,VH,g=>{g.fillStyle='#08070a';for(let x=0;x<640;x+=110){g.beginPath();g.moveTo(x,VH);g.lineTo(x,120);g.quadraticCurveTo(x+4,60,x+55,30);g.quadraticCurveTo(x+106,60,x+110,120);g.lineTo(x+110,VH);g.lineTo(x+96,VH);g.lineTo(x+96,124);g.quadraticCurveTo(x+92,74,x+55,50);g.quadraticCurveTo(x+18,74,x+14,124);g.lineTo(x+14,VH);g.fill();
        for(let y=130;y<VH;y+=6){g.fillStyle='rgba(120,108,92,.12)';g.fillRect(x+2,y,10,3);g.fillRect(x+98,y,10,3)}}}),
    mid:mk(384,VH,g=>{for(let x=0;x<384;x+=128){g.fillStyle='#0e0c11';g.fillRect(x+4,40,18,VH);g.fillRect(x,40,128,10);
        for(let i=0;i<9;i++){g.fillStyle='rgba(170,156,130,.18)';g.beginPath();g.ellipse(x+8+i*14,45,3,2.6,0,0,6.283);g.fill()}
        g.strokeStyle='#121016';g.lineWidth=1;g.beginPath();g.moveTo(x+70,50);g.lineTo(x+70,92);g.stroke();
        g.fillStyle='#121016';g.fillRect(x+56,92,28,2);for(const cx of[x+58,x+70,x+82]){g.fillRect(cx-1,86,2,6);g.fillStyle='rgba(120,220,150,.05)';for(const q of[7,4]){g.beginPath();g.arc(cx,84,q,0,6.283);g.fill()}g.fillStyle='rgba(140,240,170,.6)';g.fillRect(cx-.6,83,1.2,3);g.fillStyle='#121016'}}})};
  if(d===4)BG[4]={
    sky:mk(VW,VH,g=>{const gr=g.createLinearGradient(0,0,0,VH);gr.addColorStop(0,'#0a0505');gr.addColorStop(.6,'#1a0806');gr.addColorStop(1,'#3a1206');g.fillStyle=gr;g.fillRect(0,0,VW,VH);
      for(let i=0;i<8;i++){const x=rf(0,VW),gw=g.createRadialGradient(x,VH,0,x,VH,rf(60,120));gw.addColorStop(0,'rgba(255,110,30,.22)');gw.addColorStop(1,'rgba(255,80,20,0)');g.fillStyle=gw;g.fillRect(0,0,VW,VH)}}),
    far:mk(640,VH,g=>{for(let x=0;x<640;x+=128){g.fillStyle='#0a0504';g.fillRect(x+10,0,36,VH);g.fillRect(x+4,150,48,6);g.fillRect(x+4,30,48,6);
        const lv=g.createLinearGradient(0,60,0,VH);lv.addColorStop(0,'rgba(255,120,30,0)');lv.addColorStop(.3,'rgba(255,120,30,.45)');lv.addColorStop(1,'rgba(255,200,80,.6)');g.fillStyle=lv;g.fillRect(x+86,60,5,VH);g.fillRect(x+93,90,2,VH);
        g.strokeStyle='#0c0605';g.lineWidth=1.4;for(let y=0;y<130;y+=4){g.beginPath();g.ellipse(x+70,y,1.2,2,0,0,6.283);g.stroke()}}}),
    mid:mk(384,VH,g=>{for(let x=0;x<384;x+=192){g.fillStyle='#0f0807';g.beginPath();g.moveTo(x+20,VH);g.lineTo(x+20,130);g.arc(x+70,130,50,Math.PI,0);g.lineTo(x+120,VH);g.lineTo(x+108,VH);g.lineTo(x+108,134);g.arc(x+70,134,38,0,Math.PI,true);g.lineTo(x+32,VH);g.fill();
        const fg=g.createLinearGradient(0,180,0,VH);fg.addColorStop(0,'rgba(255,100,30,.0)');fg.addColorStop(1,'rgba(255,120,40,.35)');g.fillStyle=fg;g.fillRect(x+32,180,76,VH);
        g.fillStyle='#120a08';for(let i=0;i<5;i++)g.fillRect(x+40+i*14,200,3,VH);
        g.fillStyle='#0f0807';g.fillRect(x+140,150,44,4);for(let i=0;i<5;i++){g.fillStyle='rgba(200,160,60,.25)';g.beginPath();g.ellipse(x+146+i*8,148,3,2,0,0,6.283);g.fill()}}})};
  return BG[d];
}
/* floor 1: moonlight behind the towers, and a moon that slides from window to window as you walk */
let moonG=null;
function moonSky(ox){X.setTransform(1,0,0,1,0,0);for(const x of[0,240])X.drawImage(sky,0,0,240*K,VH*K,x*K,0,240*K,VH*K);X.setTransform(K,0,0,K,0,0);
  if(!moonG){moonG=X.createLinearGradient(0,56,0,200);moonG.addColorStop(0,'rgba(20,32,46,0)');moonG.addColorStop(.3,'#1a2939');moonG.addColorStop(1,'#46617f')}X.fillStyle=moonG;X.fillRect(0,56,VW,VH-56);
  const mx=((330-ox*.09)%620+620)%620-70,my=130,h=X.createRadialGradient(mx,my,8,mx,my,80);h.addColorStop(0,'rgba(196,214,226,.5)');h.addColorStop(1,'rgba(150,180,210,0)');X.fillStyle=h;X.fillRect(mx-80,my-80,160,160);
  X.fillStyle='#d6dcd8';X.beginPath();X.arc(mx,my,17,0,6.283);X.fill();X.fillStyle='rgba(120,145,165,.4)';for(const[a,b,r]of[[-6,-5,3.5],[6,6,2.8],[4,-8,1.9],[-5,8,1.7]]){X.beginPath();X.arc(mx+a,my+b,r,0,6.283);X.fill()}
  X.fillStyle='rgba(58,82,108,.75)';for(let i=0;i<4;i++){const x=((i*170-ox*.12-tk*.03)%680+680)%680-100;X.beginPath();X.ellipse(x,118+i*11,60+i*9,2.6+i%2,0,0,6.283);X.fill()}}
/* floor 2: something is breeding in the dark arches. Eyes open and blink there, and shut when you come close */
function cellarEyes(ox,oy){if(!pl)return;X.setTransform(K,0,0,K,0,0);const n0=Math.floor(ox*.15/80),hx=pl.x-ox;
  for(let n=n0;n<n0+8;n++){const v=hr(n,7,91);if(v<.45)continue;const t=(tk+v*4000)%520;if(t>330||t%97<5)continue;const x=n*80+22+hr(n,3,91)*34-ox*.15,y=-oy*.08+118+hr(n,5,91)*34;if(Math.abs(x-hx)<56)continue;
    X.fillStyle=`rgba(196,222,110,${Math.min(1,t/30,(330-t)/30)*.7})`;const s=1+v*.5;for(const e of[-2.4*s,2.4*s]){X.beginPath();X.ellipse(x+e,y,1.1*s,.8*s,0,0,6.283);X.fill()}}}
drawBack=function(ox,oy){
  const d=Math.min(depth||1,4),b=bgFor(d);if(d===1)moonSky(ox);else{X.setTransform(1,0,0,1,0,0);X.drawImage(b.sky,0,0)}drawPar(b.far,ox*.15,-oy*.08+10);if(d===2)cellarEyes(ox,oy);drawPar(b.mid,ox*.45,-oy*.25+30);
  X.globalCompositeOperation='lighter';
  if(d===1||d===3){const c=d===1?'140,190,230':'170,150,220';for(let i=0;i<4;i++){const bx=(((i*150-ox*.45)%600)+600)%600-80;X.fillStyle=`rgba(${c},${(d===1?.035:.025)+Math.sin(tk/90+i)*.012})`;X.beginPath();X.moveTo(bx*K,0);X.lineTo((bx+40)*K,0);X.lineTo((bx+150)*K,VH*K);X.lineTo((bx+90)*K,VH*K);X.fill()}}
  if(d===4){for(let i=0;i<3;i++){const bx=(((i*210-ox*.3)%630)+630)%630-60,a=.05+Math.sin(tk/50+i*2)*.02,gr=X.createLinearGradient(0,VH*K,0,0);gr.addColorStop(0,`rgba(255,110,40,${a*2})`);gr.addColorStop(1,'rgba(255,110,40,0)');X.fillStyle=gr;X.fillRect(bx*K,0,60*K,VH*K)}}
  X.globalCompositeOperation='source-over';
};
/* ---------- props painted into the level ---------- */
function prop(g,d,x,y,v){
  g.save();g.translate(x,y);
  if(d===1){if(v<.4){g.fillStyle='#2a2016';g.fillRect(-6,-9,12,9);g.strokeStyle='#14100a';g.lineWidth=.7;g.strokeRect(-6,-9,12,9);g.beginPath();g.moveTo(-6,-9);g.lineTo(6,0);g.moveTo(6,-9);g.lineTo(-6,0);g.stroke()}
    else if(v<.7){g.fillStyle='#4a3e22';g.beginPath();g.ellipse(0,-3,7,3.4,0,0,6.283);g.fill();g.strokeStyle='#6a5a32';g.lineWidth=.4;for(let i=-5;i<6;i+=2){g.beginPath();g.moveTo(i,-6);g.lineTo(i+1,-.5);g.stroke()}}
    else{g.fillStyle='#1e1a16';g.fillRect(-7,-12,14,1.4);g.fillRect(-6,-12,1.2,12);g.fillRect(5,-12,1.2,12);g.strokeStyle='#6a707a';g.lineWidth=.8;for(const sx of[-3,0,3]){g.beginPath();g.moveTo(sx,-11);g.lineTo(sx+.6,-1.5);g.stroke()}}}
  if(d===2){if(v<.45){for(const[bx,s]of[[-4,1],[4,.85]]){g.fillStyle='#3a2a18';g.beginPath();g.ellipse(bx,-6*s,4.6*s,6*s,0,0,6.283);g.fill();g.fillStyle='#2a1e10';g.fillRect(bx-4.6*s,-9*s,9.2*s,1);g.fillRect(bx-4.6*s,-3.4*s,9.2*s,1)}}
    else if(v<.75){g.fillStyle='rgba(60,90,90,.45)';g.beginPath();g.ellipse(0,0,9,1.4,0,0,6.283);g.fill();g.fillStyle='rgba(160,200,200,.25)';g.fillRect(-4,-.6,5,.5)}
    else{for(let i=0;i<4;i++){const mx=-4+i*2.6,h=2+hr(x,i,3)*3;g.fillStyle='#4a5a3a';g.fillRect(mx-.3,-h,.6,h);g.fillStyle=i%2?'#7a8a5a':'#a8b07a';g.beginPath();g.ellipse(mx,-h,1.4,.8,0,Math.PI,0);g.fill()}}}
  if(d===3){if(v<.4){for(let i=0;i<5;i++)skull(g,-5+i*2.6-(i>2?6.5:0),(i>2?-4:0),.8)}
    else if(v<.7){g.strokeStyle='#8a8270';g.lineWidth=.9;g.lineCap='round';for(let i=0;i<6;i++){const a=hr(x,i,9)*3;g.beginPath();g.moveTo(-6+i*2,-.6);g.lineTo(-6+i*2+Math.cos(a)*4,-.6-Math.abs(Math.sin(a))*3);g.stroke()}}
    else{g.fillStyle='#3a3226';g.beginPath();g.moveTo(-3,0);g.quadraticCurveTo(-5,-5,-2,-8);g.lineTo(2,-8);g.quadraticCurveTo(5,-5,3,0);g.fill();g.fillStyle='#4a4232';g.fillRect(-2.4,-8.6,4.8,1)}}
  if(d===4){if(v<.4){g.fillStyle='#120c0a';g.beginPath();g.moveTo(-8,0);g.quadraticCurveTo(-3,-6,0,-5);g.quadraticCurveTo(4,-7,8,0);g.fill();g.fillStyle='rgba(255,110,40,.55)';for(let i=0;i<4;i++)g.fillRect(-5+i*3,-2-hr(x,i,4)*2,1,1)}
    else if(v<.7){g.fillStyle='#8a6a28';g.beginPath();g.moveTo(-7,0);g.quadraticCurveTo(0,-7,7,0);g.fill();g.fillStyle='#c9a24a';for(let i=0;i<5;i++){g.beginPath();g.ellipse(-4+i*2,-1.6-hr(x,i,6)*2.4,1.2,.6,0,0,6.283);g.fill()}}
    else{g.fillStyle='#1a1414';g.fillRect(-5,-7,10,2.4);g.beginPath();g.moveTo(-5,-7);g.lineTo(-8,-6);g.lineTo(-5,-4.6);g.fill();g.fillRect(-2,-4.6,4,3);g.fillRect(-4,-1.6,8,1.6)}}
  g.restore();
}
{const _pc=paintChunk;paintChunk=function(ci){const c=_pc(ci),g=c.getContext('2d'),d=depth,B=bio(),x0=ci*CH*TS;
  g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-atop';g.fillStyle=B.stone;g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation='source-over';
  g.setTransform(K,0,0,K,-x0*K,0);
  for(let tx=ci*CH;tx<Math.min(LW-1,ci*CH+CH);tx++){const ty=gnd[tx];if(ty<1||solid(tx,ty-1)||tx<6)continue;if(gnd[tx-1]!==ty||gnd[tx+1]!==ty)continue;
    if(hr(tx,ty,seedL+50)<.11)prop(g,d,tx*TS+8,ty*TS,hr(tx,ty,seedL+51))}
  // floor cracks glowing in the vault
  if(d===4)for(let tx=ci*CH;tx<Math.min(LW-1,ci*CH+CH);tx++){const ty=gnd[tx];if(ty<1||hr(tx,ty,seedL+60)>.18)continue;g.strokeStyle='rgba(255,120,40,.5)';g.lineWidth=.6;g.beginPath();g.moveTo(tx*TS+2,ty*TS+2);g.lineTo(tx*TS+6,ty*TS+5);g.lineTo(tx*TS+5,ty*TS+9);g.lineTo(tx*TS+10,ty*TS+12);g.stroke()}
  return c}}
/* ---------- grade ---------- */
{const _g=grade;grade=function(){if(titleOn||introOn||!pl)return _g();gradeBase();X.globalCompositeOperation='soft-light';layTile(grainTint(bio().tint));X.globalCompositeOperation='source-over'}}
/* ---------- ambient life ---------- */
let amb=[];
{const _gl=genLevel;genLevel=function(){const r=_gl.apply(this,arguments);amb=[];floorCard={t:-1};return r}}
function ambTick(){
  const d=depth,x0=cam.x,y0=cam.y;
  if(amb.length>140)return;
  if(d===1&&tk%6===0)amb.push({k:'dust',x:x0+rf(0,VW),y:y0+rf(20,VH),vx:rf(-.08,.08),vy:rf(-.05,.02),life:ri(200,360),max:300,s:rf(.4,.9)});
  if(d===2){if(tk%14===0){const tx=Math.floor((x0+rf(0,VW))/TS);if(tx>0&&tx<LW&&gnd[tx]>0)amb.push({k:'drip',x:tx*TS+rf(2,14),y:(ceil[tx]+1)*TS+2,vy:0,gy:gnd[tx]*TS,life:400,max:400})}
    if(tk%240===0&&Math.random()<.6){const dir=pick([-1,1]),sx=dir>0?x0-10:x0+VW+10,tx=Math.floor(sx/TS);if(tx>0&&tx<LW&&gnd[tx]>0)amb.push({k:'rat',x:sx,y:gnd[tx]*TS,d:dir,sp:rf(1.6,2.6),life:400,max:400})}}
  if(d===3&&tk%26===0)amb.push({k:'wisp',x:x0+rf(0,VW),y:y0+rf(30,VH-40),ph:rf(0,6.28),life:ri(240,420),max:360,vx:rf(-.25,.25)});
  if(d===4){if(tk%3===0)amb.push({k:'ember',x:x0+rf(-20,VW+20),y:y0+VH+6,vx:rf(-.2,.3),vy:-rf(.4,1.1),life:ri(150,300),max:220,s:rf(.4,1.1)})}
}
function ambStep(){
  for(const a of amb){a.life--;
    if(a.k==='dust'||a.k==='ember'){a.x+=a.vx+Math.sin((tk+a.life)*.02)*.1;a.y+=a.vy}
    else if(a.k==='drip'){a.vy=Math.min(4,a.vy+.12);a.y+=a.vy;if(a.y>=a.gy){a.life=0;for(let i=0;i<4;i++)parts.push({x:a.x,y:a.gy-1,vx:rf(-.7,.7),vy:-rf(.6,1.4),g:.12,life:14,max:14,c:'#8ab4b0',s:.7,fric:.98})}}
    else if(a.k==='rat'){a.x+=a.d*a.sp;const tx=Math.floor(a.x/TS);if(tx<0||tx>=LW||gnd[tx]<0){a.life=0;continue}a.y=gnd[tx]*TS;if(pl&&Math.abs(a.x-pl.x)<30&&Math.sign(pl.x-a.x)===a.d){a.d=-a.d;a.sp=3}}
    else if(a.k==='wisp'){a.x+=a.vx;a.y+=Math.sin(tk*.02+a.ph)*.25}}
  amb=amb.filter(a=>a.life>0);
}
function drawAmb(g){
  for(const a of amb){const q=Math.min(1,a.life/60,(a.max-a.life+60)/60);
    if(a.k==='dust'){g.fillStyle=`rgba(220,210,190,${.35*q})`;g.fillRect(a.x,a.y,a.s,a.s)}
    else if(a.k==='ember'){g.globalCompositeOperation='lighter';g.fillStyle=`rgba(255,${120+((a.s*100)|0)},50,${.8*q})`;g.fillRect(a.x,a.y,a.s,a.s);g.globalCompositeOperation='source-over'}
    else if(a.k==='drip'){g.fillStyle='rgba(150,200,200,.7)';g.fillRect(a.x-.3,a.y-1.6,.6,1.8)}
    else if(a.k==='rat'){g.save();g.translate(a.x,a.y);g.scale(a.d,1);g.fillStyle='#1e1a1c';g.beginPath();g.ellipse(0,-2,3.2,1.9,0,0,6.283);g.fill();g.beginPath();g.ellipse(3,-2.4,1.6,1.2,0,0,6.283);g.fill();
      g.strokeStyle='#4a3a3e';g.lineWidth=.5;g.beginPath();g.moveTo(-3,-2);g.lineTo(-6.5,-1.2+Math.sin(tk*.5+a.x)*.8);g.stroke();g.fillStyle='rgba(255,60,40,.9)';g.fillRect(3.6,-2.9,.6,.5);g.restore()}
    else if(a.k==='wisp'){g.globalCompositeOperation='lighter';const r=5+Math.sin(tk*.1+a.ph)*1.2,gr=g.createRadialGradient(a.x,a.y,0,a.x,a.y,r);gr.addColorStop(0,`rgba(170,255,210,${.5*q})`);gr.addColorStop(1,'rgba(120,220,200,0)');g.fillStyle=gr;g.fillRect(a.x-r,a.y-r,r*2,r*2);g.fillStyle=`rgba(230,255,240,${.8*q})`;g.fillRect(a.x-.5,a.y-.5,1,1);g.globalCompositeOperation='source-over'}}
}
{const _f=drawFxq;drawFxq=function(g){drawAmb(g);return _f(g)}}
/* ---------- arrival card ---------- */
let floorCard=null;
const ROMAN=['','I','II','III','IV','V'];
function drawFloorCard(){
  if(!floorCard||floorCard.t<0)return;const t=floorCard.t,D=210,a=t<16?t/16:t>D-30?Math.max(0,(D-t)/30):1;if(a<=0)return;
  const B=bio(),W=cv.width,H=cv.height,s=K,cy=H*.385,/* clear of the HUD panel; on a phone held sideways also right of it */side=document.body.classList.contains('mplay')&&innerWidth>innerHeight,cx=side?W*.64:W/2;X.setTransform(1,0,0,1,0,0);X.globalAlpha=a;
  const band=X.createLinearGradient(0,cy-40*s,0,cy+34*s);band.addColorStop(0,'rgba(0,0,0,0)');band.addColorStop(.3,'rgba(0,0,0,.6)');band.addColorStop(.7,'rgba(0,0,0,.6)');band.addColorStop(1,'rgba(0,0,0,0)');X.fillStyle=band;X.fillRect(0,cy-40*s,W,74*s);
  X.textAlign='center';X.textBaseline='alphabetic';try{X.letterSpacing=5*s+'px'}catch(e){}
  try{X.letterSpacing='0px'}catch(e){}X.font=`600 ${7.5*s}px Rubik,sans-serif`;{const fl='Floor '+depth+' of '+FINAL;X.fillStyle='#000';X.fillText(fl,cx+s,cy+31*s+s);X.fillStyle=`rgb(${B.col})`;X.fillText(fl,cx,cy+31*s)}
  const sl=eOut(clamp(t/24,0,1));try{X.letterSpacing=(sl*1.5)*s+'px'}catch(e){}
  X.font=`${(side?25:30)*s}px "Pirata One",serif`;X.fillStyle='#000';X.fillText(B.n,cx+2*s,cy+2*s);X.shadowColor=`rgba(${B.col},.7)`;X.shadowBlur=16*s;X.fillStyle='#ece2cc';X.fillText(B.n,cx,cy);X.shadowBlur=0;
  X.fillStyle=`rgba(${B.col},.8)`;X.fillRect(cx-sl*120*s,cy+6*s,sl*240*s,.9*s);
  try{X.letterSpacing='1px'}catch(e){}X.font=`italic 500 ${8*s}px Rubik,sans-serif`;X.fillStyle='rgba(230,220,200,.85)';X.fillText(B.tag,cx,cy+18*s);try{X.letterSpacing='0px'}catch(e){}
  X.globalAlpha=1;
}
{const _toast=toast;toast=function(t,sub){if(/^Floor \d+$/.test(t))return;return _toast(t,sub)}}
/* heat shimmer in the vault: wobble horizontal strips of the finished frame */
// One copy of the lower screen per frame, then the strips come from that copy: drawing the screen onto
// itself strip by strip made the browser copy the whole screen ~90 times a frame (floor 4 ran at half speed).
const shimBuf=document.createElement('canvas'),shimX=shimBuf.getContext('2d');
function shimmer(){const h=cv.height,w=cv.width,st=6*K,y0=Math.floor(h*.35),bh=h-y0;
  if(shimBuf.width!==w||shimBuf.height!==bh){shimBuf.width=w;shimBuf.height=bh}
  X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.globalCompositeOperation='source-over';
  shimX.clearRect(0,0,w,bh);shimX.drawImage(cv,0,y0,w,bh,0,0,w,bh);
  for(let y=y0;y<h;y+=st){const dx=Math.sin(tk*.12+y*.05)*K*.6*((y/h)-.3);if(Math.abs(dx)<.3)continue;const sh=Math.min(st,h-y);X.drawImage(shimBuf,0,y-y0,w,sh,dx,y,w,sh)}}
{const _r=render;render=function(al){_r(al);if(titleOn||introOn||!pl||typeof training!=='undefined'&&training)return;if(depth===4&&!RM&&mode==='play')shimmer();drawFloorCard()}}
{const _t=tick;tick=function(){const r=_t();if(!titleOn&&!introOn&&pl&&(mode==='play'||mode==='dead')&&!paused&&!(typeof training!=='undefined'&&training)){ambTick();ambStep();if(floorCard){if(floorCard.t<0&&fade<.4)floorCard.t=0;if(floorCard.t>=0)floorCard.t++;if(floorCard.t>220)floorCard=null}}return r}}
/* ---------- each floor has its own music ---------- */
function organ(ns,t,d){for(const m of ns)for(const mm of[m,m+12]){const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.value=mf(mm);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(mm===m?.016:.008,t+.9);g.gain.setValueAtTime(mm===m?.016:.008,t+d);g.gain.linearRampToValueAtTime(0,t+d+1.2);o.connect(g);g.connect(MUS);o.start(t);o.stop(t+d+1.3)}}
{const _mp=musPlay;musPlay=function(step,t){
  const d=Math.min(depth||1,4);if(titleOn||introOn||mode!=='play'&&mode!=='trans'||d===1||(typeof training!=='undefined'&&training))return _mp(step,t);
  const bar=Math.floor(step/8)%8,cyc=Math.floor(step/64),s8=step%8,tr=d===2?-2:d===3?-5:1,ch=PROG[bar].map(n=>n+tr),fight=boss&&boss.aggro&&!boss.dead;
  if(d===2){
    if(s8===0){pad(ch.map(n=>n-12),t,BEAT*4);bass(ch[0]-12,t,BEAT*3,.06)}
    if(s8===0||(fight&&s8%2===0))drum(t,fight?.22:.09);
    if(s8%2===0&&Math.random()<.75)pluck(ch[(s8/2)%3]+12,t,.026,1.3);
    if(Math.random()<.16)pluck(pick([84,86,89,91])+tr,t+rf(0,.2),.014,.45);
    if(cyc%2===1&&s8%4===0&&Math.random()<.7){let i=SCALE.indexOf(mel);if(i<0)i=4;i=clamp(i+pick([-2,-1,1,2]),0,SCALE.length-1);mel=SCALE[i];pluck(mel+tr,t,.04,2.2)}}
  if(d===3){
    if(s8===0){organ(ch,t,BEAT*3.6);bass(ch[0]-12,t,BEAT*4,.05)}
    if(fight&&(s8===0||s8===4||Math.random()<.25))drum(t,.2);
    if((s8===0||s8===3||s8===6)&&Math.random()<.7)bell(ch[s8%3]+24,t,.022);
    if(cyc%2===1&&s8===4)bell(pick(ch)+19,t,.016)}
  if(d===4){
    if(s8===0)pad(ch,t,BEAT*4);
    if(s8%2===0)bass(ch[0]-12+(s8===6?6:0),t,BEAT*.9,.07);
    if(s8===0||s8===3||s8===4||(fight&&s8%2===0)||(fight&&s8===7))drum(t,fight?.26:.16);
    pluck(ch[[0,1,2,1,0,2,1,2][s8]]+12+(s8===4?12:0),t,.026,1);
    if(cyc%2===1&&s8%2===0&&Math.random()<.6){let i=SCALE.indexOf(mel);if(i<0)i=4;i=clamp(i+pick([-1,-1,1,2]),0,SCALE.length-1);mel=SCALE[i];pluck(mel+tr,t,.045,1.6)}}
}}
