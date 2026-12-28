/* Deepdelve: Bosses: rigs, AI, intros, title cards, rewards and boss bar. */
/* =========================== bosses =========================== */
const BOSSES=[
 {k:'gaoler',name:'GORRAK',title:'The Gaoler of the Gatehouse',col:'210,80,50',relic:{n:"Gaoler's Chain",d:'+15% damage for the rest of this run',ap:p=>{p.rdmg=(p.rdmg||0)+.15}}},
 {k:'vermin',name:'MOTHER VERMIN',title:'Queen Beneath the Cellars',col:'150,175,90',relic:{n:'Vermin Crown',d:'+25 maximum health for the rest of this run',ap:p=>{p.bHp+=25}}},
 {k:'abbot',name:'THE BONE ABBOT',title:'Keeper of the Ossuary',col:'110,230,140',relic:{n:"Abbot's Censer",d:'Your special recharges 30% faster this run',ap:p=>{p.rspc=(p.rspc||1)*.7}}},
 {k:'boss',name:'THE EMBER WARDEN',title:'Last Guardian of the Amulet',col:'255,120,40'}
];
let ARN=null,bi=null,vq=null,lb=0,flashW=0,CUR_E=null,lastBHp=0;
/* the entrance playing now, whichever boss it is: set .skip on it to skip it */
const cineNow=()=>bi||(typeof HOL!=='undefined'&&HOL&&HOL.intro)||null;

/* --- Gorrak's chain flail, drawn along +y from the hand --- */
function flail(g,L){
  g.fillStyle=C('#4a3220');g.fillRect(-1,-3,2,5.5);
  if(L<0)return;
  for(let y=3,i=0;y<L+2;y+=2.3,i++){el(g,0,y,i%2?.5:1,1.2);g.strokeStyle=OUT;g.lineWidth=1.1;g.stroke();g.strokeStyle=C('#6a625a');g.lineWidth=.5;g.stroke()}
  const by=L+5.5;g.fillStyle=C('#2a2622');
  for(let i=0;i<8;i++){const a=i*.785;g.beginPath();g.moveTo(Math.cos(a)*3,by+Math.sin(a)*3);g.lineTo(Math.cos(a+.2)*5.6,by+Math.sin(a+.2)*5.6);g.lineTo(Math.cos(a+.4)*3,by+Math.sin(a+.4)*3);g.fill()}
  el(g,0,by,3.8,3.8);shape(g,lg(g,-3,by-3,3,by+3,'#5a5450','#1e1a18'),1.1);
  if(!TINT){g.fillStyle='rgba(90,16,18,.7)';el(g,1,by+1.4,1.5,1);g.fill()}
}
RIG.gaoler={th:7.5,sh:7.5,tor:14,hr:4.2,hsc:.95,ua:8,la:7.6,lw:5.6,aw:5,legF:'#3e362e',legB:'#262019',armF:'#7a6a58',armB:'#4e4236',boot:'#16120e',
 torso(g,J){inT(g,J,()=>{
   g.beginPath();g.moveTo(-7,1.5);g.quadraticCurveTo(-10,-8,-6.5,-13.6);g.quadraticCurveTo(0,-16.4,7,-13.6);g.quadraticCurveTo(11.6,-5,7,1.5);g.closePath();shape(g,lg(g,-8,0,9,0,'#4e4236','#7a6a58','#5a4c3e'),1.4);
   if(!TINT){g.strokeStyle='rgba(60,18,18,.7)';g.lineWidth=.5;g.beginPath();g.moveTo(-3,-12);g.lineTo(2,-8);g.moveTo(4,-11);g.lineTo(6,-7);g.stroke()}
   g.beginPath();g.moveTo(-6.4,-7);g.lineTo(6.8,-7);g.lineTo(7.4,7);g.lineTo(-6,7);g.closePath();shape(g,lg(g,0,-7,0,7,'#3a2a1c','#1a1009'),1.1);
   if(!TINT){g.fillStyle='rgba(70,8,12,.75)';el(g,2,0,2.6,1.6,.4);g.fill();el(g,-2,4,1.6,1,.2);g.fill()}
   g.strokeStyle=C('#1a1009');g.lineWidth=1.4;g.beginPath();g.moveTo(-6,-13);g.lineTo(6.6,-2);g.stroke();
   g.strokeStyle=C('#8a7a4a');g.lineWidth=.6;g.beginPath();g.arc(-5.4,1.6,1.8,0,6.283);g.stroke();
   for(let i=0;i<3;i++){g.fillStyle=C('#8a7a4a');g.fillRect(-6.6+i*1.2,3,.6,2.4)}
   el(g,2.4,-13,4.4,3,.25);shape(g,lg(g,0,-16,0,-10,'#5a5450','#26221e'),1.1);
   g.fillStyle=C('#2a2622');for(const sx of[.4,2.6,4.8]){g.beginPath();g.moveTo(sx-.7,-15);g.lineTo(sx,-18.2);g.lineTo(sx+.7,-15);g.fill()}})},
 head(g,J){inH(g,J,()=>{
   g.beginPath();g.moveTo(-4.6,4);g.quadraticCurveTo(-6,-3,-2.6,-6.2);g.quadraticCurveTo(2.4,-8,5,-3.4);g.lineTo(5.6,3.4);g.quadraticCurveTo(0,5.4,-4.6,4);shape(g,lg(g,0,-7,0,5,'#2e241c','#120c08'),1.2);
   g.beginPath();g.moveTo(.6,-2.6);g.lineTo(5.4,-2);g.lineTo(5.6,2.6);g.lineTo(1,3);g.closePath();shape(g,lg(g,0,-3,0,3,'#6a625a','#2a2622'),.9);
   g.fillStyle=C('#0a0606');g.fillRect(1.8,-1,3.6,.9);
   for(const ry of[-2,2.2])for(const rx of[1.2,4.8]){g.fillStyle=C('#9a8a6a');g.beginPath();g.arc(rx,ry,.35,0,6.283);g.fill()}
   if(!TINT){g.globalCompositeOperation='lighter';g.fillStyle='rgba(255,60,30,.95)';g.fillRect(2.4,-.9,1,.7);g.fillRect(4.2,-.9,.9,.7);const gr=g.createRadialGradient(3.6,-.6,0,3.6,-.6,4);gr.addColorStop(0,'rgba(255,60,30,.45)');gr.addColorStop(1,'rgba(255,60,30,0)');g.fillStyle=gr;g.fillRect(-1,-5,9,9);g.globalCompositeOperation='source-over'}})},
 wpn(g,J,P){inW(g,J.hF,P.wpn,()=>flail(g,P.cl??12))}};

/* --- the Bone Abbot: a robed, mitred skeleton priest with a crozier and censer --- */
RIG.abbot={th:6.2,sh:6.2,tor:11,hr:3.5,hsc:1,ua:6,la:6,lw:1.4,aw:1.3,legF:'#8e8670',legB:'#6a6250',armF:'#b8ae94',armB:'#7a725e',boot:'#5a5448',
 torso(g,J){
   const H=J.H,sw=Math.sin(tk*.07)*1.6;
   g.beginPath();g.moveTo(H[0]-4.4,H[1]-2);g.lineTo(H[0]+4.8,H[1]-2);g.quadraticCurveTo(H[0]+7+sw,H[1]+8,H[0]+6.4+sw*1.4,H[1]+16);
   for(let i=0;i<=6;i++)g.lineTo(H[0]+6.4+sw*1.4-i*(13.6/6),H[1]+16+(i%2?3.4:0)+Math.sin(tk*.15+i)*.8);
   g.quadraticCurveTo(H[0]-6.6,H[1]+6,H[0]-4.4,H[1]-2);g.closePath();shape(g,lg(g,0,H[1],0,H[1]+18,'#2a1e2c','#0a060c'),1.2);
   if(!TINT){g.strokeStyle='#4a5a32';g.lineWidth=1.6;g.beginPath();g.moveTo(H[0]+1.6,H[1]-2);g.lineTo(H[0]+2.4+sw*.7,H[1]+15);g.stroke();
     g.strokeStyle='#a8944a';g.lineWidth=.4;g.beginPath();g.moveTo(H[0]+1.6,H[1]+3);g.lineTo(H[0]+1.6,H[1]+7);g.moveTo(H[0]-.2,H[1]+4.6);g.lineTo(H[0]+3.4,H[1]+4.6);g.stroke()}
   inT(g,J,()=>{
     g.beginPath();g.moveTo(-4,.4);g.lineTo(-4.6,-9.6);g.quadraticCurveTo(0,-11.6,4.6,-9.6);g.lineTo(4,.4);g.closePath();shape(g,lg(g,-4,0,4,0,'#1e1620','#3a2c3a','#1e1620'),1.1);
     g.beginPath();g.moveTo(-1,-9);g.lineTo(3.4,-8);g.lineTo(2.6,-2);g.lineTo(-.6,-3);g.closePath();g.fillStyle=C('#0a0608');g.fill();
     if(!TINT){g.strokeStyle='#b8ae94';g.lineWidth=.45;for(let i=0;i<4;i++){g.beginPath();g.moveTo(-.4,-8+i*1.5);g.quadraticCurveTo(1.6,-8.6+i*1.5,3,-7.6+i*1.5);g.stroke()}}
     g.beginPath();g.moveTo(-4.4,-9.4);g.lineTo(-3,-12.6);g.lineTo(3.2,-12.6);g.lineTo(4.6,-9.4);g.closePath();shape(g,C('#2a1e2c'),1)})},
 head(g,J){inH(g,J,()=>{
   g.beginPath();g.moveTo(-3.6,-2.2);g.lineTo(-3,-9.6);g.lineTo(0,-6.6);g.lineTo(3,-10.4);g.lineTo(3.8,-2.2);g.closePath();shape(g,lg(g,0,-10,0,-2,'#9a8a62','#4a3e2a'),1);
   if(!TINT){g.strokeStyle='#2a2216';g.lineWidth=.35;g.beginPath();g.moveTo(-1.6,-8);g.lineTo(-.6,-5.4);g.lineTo(-1.2,-3);g.stroke();g.strokeStyle='#4a6a32';g.lineWidth=.5;g.beginPath();g.moveTo(1.6,-8.4);g.lineTo(1.6,-4);g.moveTo(.2,-6.4);g.lineTo(3,-6.4);g.stroke()}
   el(g,.4,.4,3.3,3.4);shape(g,lg(g,0,-3,0,3,'#d0c6ae','#8e8670'),1);
   g.beginPath();g.rect(-.2,2.6,3.6,1.8);shape(g,C('#a89e84'),.8);
   g.fillStyle=C('#050304');el(g,2,0,1,1.2);g.fill();el(g,-.6,0,.9,1.1);g.fill();for(let i=0;i<3;i++)g.fillRect(.4+i*1.1,2.7,.35,1.4);
   if(!TINT&&(!CUR_E||CUR_E.eyes!==0)){g.globalCompositeOperation='lighter';const fl=Math.sin(tk*.4)*.4;g.fillStyle='rgba(120,255,150,.95)';g.beginPath();g.arc(2,0,.65,0,6.283);g.arc(-.6,0,.55,0,6.283);g.fill();
     g.fillStyle='rgba(90,240,130,.5)';g.beginPath();g.moveTo(1.4,-.4);g.quadraticCurveTo(1.6,-3.4+fl,2.4,-4.6);g.quadraticCurveTo(2.8,-2.6,2.6,-.4);g.fill();
     const gr=g.createRadialGradient(1,0,0,1,0,6);gr.addColorStop(0,'rgba(90,240,130,.4)');gr.addColorStop(1,'rgba(90,240,130,0)');g.fillStyle=gr;g.fillRect(-5,-6,12,12);g.globalCompositeOperation='source-over'}})},
 wpn(g,J,P){inW(g,J.hF,P.wpn,()=>{
   limb(g,[[0,-16],[0,13]],1.2,'#3a2e22');
   g.strokeStyle=OUT;g.lineWidth=2;g.beginPath();g.arc(1.8,-16,2.2,Math.PI,Math.PI*2.4);g.stroke();g.strokeStyle=C('#9a8a62');g.lineWidth=1.1;g.stroke();
   g.save();g.translate(3.6,-15.4);g.rotate(Math.sin(tk*.09)*.5);g.strokeStyle=C('#6a625a');g.lineWidth=.4;g.beginPath();g.moveTo(0,0);g.lineTo(0,5);g.stroke();
   el(g,0,6.2,1.5,1.3);shape(g,C('#5a5040'),.7);
   if(!TINT){g.globalCompositeOperation='lighter';const gr=g.createRadialGradient(0,5.6,0,0,5.6,4);gr.addColorStop(0,'rgba(140,255,170,.8)');gr.addColorStop(1,'rgba(90,240,130,0)');g.fillStyle=gr;g.fillRect(-4,1.6,8,8);g.globalCompositeOperation='source-over'}
   g.restore()})}};

/* --- boss poses layered on top of the shared walk cycle --- */
const BPOSE={
 gaoler(P,s,t){P.wpn=.5;P.cl=12;let q;
  if(s==='crouch'){P.bob=3.4;P.lean=.5;P.head=.4;P.lt1=1.1;P.ls1=-.2;P.lt2=.2;P.ls2=-1;P.au1=.9;P.al1=.7;P.wpn=.4}
  else if(s==='slamW'){q=eOut(clamp(t/36,0,1));P.au1=lerp(.4,3.3,q);P.al1=lerp(.6,3.5,q);P.wpn=lerp(.5,3.7,q);P.lean=-.25*q;P.cl=lerp(12,7,q);P.au2=-.6*q}
  else if(s==='slam'){q=eOut(clamp(t/5,0,1));P.au1=lerp(3.3,1.15,q);P.al1=lerp(3.5,.95,q);P.wpn=lerp(3.7,.95,q);P.lean=.5*q;P.cl=lerp(7,20,q);P.lt1=.7;P.ls1=.3;P.lt2=-.6;P.ls2=-.2}
  else if(s==='sweepW'){q=eOut(clamp(t/30,0,1));P.au1=lerp(.4,-1.3,q);P.al1=lerp(.6,-1.6,q);P.wpn=lerp(.5,-1.9,q);P.lean=-.18*q}
  else if(s==='sweep'){q=eOut(clamp(t/8,0,1));P.au1=lerp(-1.3,1.7,q);P.al1=lerp(-1.6,1.62,q);P.wpn=lerp(-1.9,1.57,q);P.cl=lerp(12,62,Math.sin(clamp(t/18,0,1)*Math.PI));P.lean=.4*q;P.lt1=.6;P.ls1=.3;P.lt2=-.5;P.ls2=-.2}
  else if(s==='hookW'){P.au1=2.4;P.al1=2.9;P.wpn=(t*.45)%6.283;P.cl=9;P.lean=-.1}
  else if(s==='hook'){P.au1=1.6;P.al1=1.57;P.wpn=1.57;P.cl=-1;P.lean=.3}
  else if(s==='rest'){P.au1=1.1;P.al1=.85;P.wpn=.8;P.cl=20;P.lean=.3*(1-clamp(t/40,0,1));P.bob=1.5*(1-clamp(t/40,0,1))}
  else if(s==='roar'){P.au1=2.5;P.al1=3;P.au2=-2.3;P.al2=-2.8;P.head=-.5;P.lean=-.2;P.wpn=2.6;P.bob=Math.sin(tk*.9)*.4}},
 abbot(P,s,t){P.lt1=.12;P.ls1=.08;P.lt2=-.1;P.ls2=.04;P.bob=0;P.au1=.55;P.al1=.25;P.au2=-.3;P.al2=-.1;P.wpn=1.35;P.head=.05+Math.sin(tk*.05)*.05;P.lean=0;let q;
  if(s==='intro'){P.au1=.15;P.al1=.05;P.au2=-.1;P.al2=0;P.head=.6;P.lean=.2;P.wpn=.3}
  else if(s==='roar'){P.au1=2.3;P.al1=2.6;P.au2=-2.1;P.al2=-2.5;P.head=-.45;P.wpn=2.5}
  else if(s==='spearW'||s==='rainW'){q=eOut(clamp(t/28,0,1));P.au1=lerp(.55,3,q);P.al1=lerp(.25,3.1,q);P.wpn=lerp(1.35,3.15,q);P.au2=-1.6*q;P.al2=-2.1*q;P.head=-.3*q}
  else if(s==='summonW'){P.au1=1.3;P.al1=1.15;P.au2=-1.3;P.al2=-1.15;P.head=.35;P.lean=.3;P.wpn=1.25}
  else if(s==='blinkW'||s==='appear'){P.au1=.2;P.al1=0;P.au2=-.2;P.al2=0;P.head=.4}},
 boss(P,s,t){let q;
  if(s==='kneel'){P.lt1=1.45;P.ls1=-.1;P.lt2=-.25;P.ls2=-1.65;P.lean=.5;P.head=.55;P.au1=1;P.al1=.4;P.wpn=.05;P.au2=.4;P.al2=.7;P.bob=0}
  else if(s==='rise'){q=ease(clamp(t/22,0,1));P.lt1=lerp(1.45,.1,q);P.ls1=lerp(-.1,0,q);P.lt2=lerp(-.25,-.1,q);P.ls2=lerp(-1.65,0,q);P.lean=lerp(.5,-.1,q);P.head=lerp(.55,-.2,q);P.au1=lerp(1,2.4,q);P.al1=lerp(.4,2.6,q);P.wpn=lerp(.05,2.9,q)}
  else if(s==='roar'){P.au1=3;P.al1=3.1;P.wpn=3.3;P.au2=-2.2;P.al2=-2.6;P.head=-.4;P.lean=-.15}}
};

/* --- Mother Vermin: a mangy, crowned giant rat --- */
function drawVermin(g,e,al){
  const s=e.st,t=e.t+al,mv=Math.min(1,Math.abs(e.vx)/1.2),ph=(tk+al)*(s==='charge'?.7:.4);
  g.scale(e.face*1.15,1.15);
  let rear=0,crouch=0,jaw=.08;
  if(s==='rear'||s==='summonW')rear=eOut(clamp(t/10,0,1))*.6;
  if(s==='leap')rear=e.vy<0?.3:-.2;
  if(s==='leapW'||s==='chargeW')crouch=eOut(clamp(t/12,0,1));
  if(s==='rear'||s==='summonW'||s==='charge'||s==='leap')jaw=.55+Math.sin(tk*.9)*.15;else if(s==='chargeW')jaw=.35;
  g.translate(-12,0);g.rotate(-rear);g.translate(12,crouch*2.5);
  const tw=Math.sin(tk*.11);g.lineCap='round';
  g.beginPath();g.moveTo(-16,-8);g.bezierCurveTo(-26,-3+tw*2,-34,-12+tw*4,-46,-5+Math.sin(tk*.11+2)*5);
  g.strokeStyle=OUT;g.lineWidth=3.4;g.stroke();g.strokeStyle=C('#6a4c50');g.lineWidth=2.1;g.stroke();
  const leg=(hx,hy,phs,far)=>{const sw=Math.sin(ph+phs)*mv,lift=Math.max(0,Math.cos(ph+phs))*mv*3,fx=hx+sw*5,fy=-lift,kx=(hx+fx)/2+2,ky=(hy+fy)/2-1;
    limb(g,[[hx,hy],[kx,ky],[fx,fy]],far?2:2.6,far?'#241e20':'#3a3034');g.fillStyle=C(far?'#4a3a3e':'#7a5a5e');g.beginPath();g.ellipse(fx+1.2,fy-.4,1.8,.9,0,0,6.283);g.fill()};
  leg(-10,-6,Math.PI,1);leg(11,-6,0,1);
  el(g,0,-11.5,19.5,10);shape(g,lg(g,0,-21,0,-1,'#4a4246','#18141a'),1.4);
  if(!TINT){
    g.fillStyle='#241e22';for(let i=0;i<14;i++){const x=-17+i*2.6,yy=-11.5-Math.sqrt(Math.max(0,1-(x/19.5)**2))*10;g.beginPath();g.moveTo(x-1.2,yy+1);g.lineTo(x-2.4+Math.sin(i*1.7)*.8,yy-2.6-(i%3)*.8);g.lineTo(x+1.2,yy+.8);g.fill()}
    g.fillStyle='rgba(120,80,82,.7)';el(g,-3,-12.5,4.2,2.6,.2);g.fill();el(g,7,-15.5,2.4,1.4);g.fill();
    g.strokeStyle='rgba(200,180,160,.55)';g.lineWidth=.5;for(let i=0;i<4;i++){g.beginPath();g.moveTo(-5.6+i*1.6,-14.6);g.quadraticCurveTo(-4.8+i*1.6,-12.5,-5.2+i*1.6,-10.6);g.stroke()}
    g.strokeStyle='rgba(30,10,12,.8)';g.lineWidth=.45;g.beginPath();g.moveTo(4,-18);g.lineTo(9,-13);g.moveTo(-12,-16);g.lineTo(-8,-14);g.stroke();
    g.fillStyle='rgba(0,0,0,.35)';el(g,0,-4,15,3);g.fill()}
  el(g,-11,-9,7.4,7);shape(g,lg(g,-11,-16,-11,-2,'#3e363a','#1c171a'),1.1);
  leg(-11,-5,0,0);leg(12,-6,Math.PI,0);
  g.save();g.translate(17,-13+Math.sin(tk*.1)*.4);
  el(g,-2,1,5,5);shape(g,C('#2e272b'),1);
  g.beginPath();g.moveTo(-4,-5.4);g.quadraticCurveTo(6,-7.4,14.5,-1.6);g.lineTo(15.4,.8);g.quadraticCurveTo(6,2.6,-3,3.8);g.closePath();shape(g,lg(g,0,-7,0,4,'#4e464a','#241e22'),1.2);
  g.save();g.translate(2,2.2);g.rotate(jaw);g.beginPath();g.moveTo(0,0);g.lineTo(11.4,-.4);g.lineTo(9.6,2.6);g.lineTo(0,2.4);g.closePath();shape(g,C('#2a2226'),1);
  g.fillStyle=C('#c9b070');g.beginPath();g.moveTo(9.4,-.3);g.lineTo(10.2,-.3);g.lineTo(9.9,-3);g.fill();g.restore();
  g.fillStyle=C('#c9b070');g.beginPath();g.moveTo(12.4,1.4);g.lineTo(13.4,1.4);g.lineTo(12.9,4.2);g.fill();
  if(jaw>.3&&!TINT){g.fillStyle='#3a0a0e';g.beginPath();g.moveTo(3,2.4);g.lineTo(12,1.6);g.lineTo(10,4+jaw*5);g.closePath();g.fill()}
  el(g,15,-.6,1.3,1.1);g.fillStyle=C('#7a4a50');g.fill();
  if(!TINT){g.strokeStyle='rgba(180,170,160,.5)';g.lineWidth=.25;g.beginPath();for(let i=0;i<3;i++){g.moveTo(13.6,-.2);g.lineTo(19,-2.6+i*1.6)}g.stroke()}
  el(g,-.6,-6.4,2.8,3.8,-.4);shape(g,C('#3a3034'),.9);el(g,-.4,-6,1.4,2.4,-.4);g.fillStyle=C('#6a4a4e');g.fill();
  g.beginPath();g.moveTo(1,-5.6);g.lineTo(1.6,-10.4);g.lineTo(2.8,-6.2);g.lineTo(4,-11.6);g.lineTo(5,-5.8);g.lineTo(6.4,-9.6);g.lineTo(6.8,-5);g.closePath();shape(g,lg(g,0,-11,0,-5,'#9a7a3a','#4a3418'),.9);
  if(!TINT){g.globalCompositeOperation='lighter';g.fillStyle='rgba(255,50,40,1)';g.beginPath();g.arc(7.2,-3.2,.95,0,6.283);g.fill();const gr=g.createRadialGradient(7.2,-3.2,0,7.2,-3.2,5);gr.addColorStop(0,'rgba(255,40,30,.5)');gr.addColorStop(1,'rgba(255,40,30,0)');g.fillStyle=gr;g.fillRect(2,-8,10,10);g.globalCompositeOperation='source-over'}
  g.restore();
}

/* --- boss fighting --- */
Object.assign(AI,{
 gaoler(e,dx,dy,adx){
  const rage=e.hp<e.max*DIF.rage,sp=rage?.75:1;
  if(e.st==='walk'){walk(e,Math.sign(dx)||e.face,rage?.95:.7);if(tk%(rage?16:22)===0&&e.onGround&&Math.abs(e.vx)>.3){doShake(1.5);sfx('step2',e.x)}
    if(e.t>=(rage?28:45)){e.t=0;e.vx=0;e.st=adx<70?pick(['sweepW','slamW']):adx>150?'hookW':pick(['hookW','slamW','sweepW','hookW'])}}
  else if(e.st==='sweepW'){e.vx=appr(e.vx,0,.3);e.face=Math.sign(dx)||e.face;if(e.t>=Math.max(FEEL.bossWindMin,30*sp)){e.st='sweep';e.t=0;e.hit=false;sfx('swingBig',e.x);sfx('chain',e.x)}}
  else if(e.st==='sweep'){strike(e,front(e,78,22,e.h-26),e.dmg);if(e.t===8)burst(e.x+e.w/2+e.face*70,ARN.fy*TS,'#6b6478',8,{sp:2,up:.8,life:18});
    if(e.t>=18){if(rage&&!e.combo){e.combo=1;e.st='sweepW';e.t=0}else{e.combo=0;e.st='rest';e.t=0}}}
  else if(e.st==='slamW'){e.vx=appr(e.vx,0,.3);if(e.t>=Math.max(FEEL.bossWindMin,36*sp)){e.st='slam';e.t=0;e.hit=false;const fx=e.x+e.w/2+e.face*44,fy=ARN.fy*TS;
    for(const d of[-1,1])proj.push({k:'wave',dust:1,x:fx+d*6-5,y:fy-14,w:10,h:14,vx:d*2.6,vy:0,d:Math.round(e.dmg*.6),life:80});
    doShake(12);sfx('smash',e.x);burst(fx,fy,'#6b6478',24,{sp:3,up:1.4,life:28});rings.push({x:fx,y:fy,r:30,t:0,c:'200,180,150'})}}
  else if(e.st==='slam'){strike(e,front(e,56,30,e.h-30),Math.round(e.dmg*1.2));if(e.t>=12){e.st='rest';e.t=0}}
  else if(e.st==='hookW'){e.vx=0;e.face=Math.sign(dx)||e.face;if(e.t%10===0)sfx('swing',e.x);
    if(e.t>=Math.max(FEEL.bossWindMin,34*sp)){e.st='hook';e.t=0;sfx('chain',e.x);proj.push({k:'hook',x:e.x+e.w/2+e.face*12,y:e.y+14,w:8,h:8,vx:e.face*6.5,vy:clamp(dy*.02,-1,1),d:Math.round(e.dmg*.6),life:150,own2:e.id,dist:0,back:0})}}
  else if(e.st==='hook'){if(!proj.some(a=>a.k==='hook'&&!a.dead)||e.t>100){const p2=e.pulled;e.pulled=0;e.st=p2?'slamW':'rest';e.t=0}}
  else{e.vx=appr(e.vx,0,.25);if(e.t>=(rage?26:40)){e.st='walk';e.t=0}}},
 vermin(e,dx,dy,adx){
  const rage=e.hp<e.max*DIF.rage,sp=rage?.7:1,fy=ARN.fy*TS;
  if(e.st==='walk'){walk(e,Math.sign(dx)||e.face,rage?1.5:1.15);touch(e,Math.round(e.dmg*.6),50);
    if(e.t>=(rage?30:48)){e.t=0;const rats=enemies.filter(q=>!q.dead&&q.k==='rat').length;e.st=adx>150&&Math.random()<.75?pick(['chargeW','leapW']):pick(rats<4?['leapW','chargeW','summonW','leapW']:['leapW','chargeW','chargeW'])}}
  else if(e.st==='leapW'){e.vx=appr(e.vx,0,.3);e.face=Math.sign(dx)||e.face;if(e.t>=Math.max(FEEL.bossWindMin,22*sp)){e.st='leap';e.t=0;e.hit=false;e.vy=-6.6;e.vx=clamp(dx/40,-3.4,3.4);sfx('screechS',e.x)}}
  else if(e.st==='leap'){strike(e,e,e.dmg);if(e.t>4&&e.onGround){e.st='rest';e.t=0;e.vx=0;doShake(9);sfx('smash',e.x);
    for(const d of[-1,1])proj.push({k:'wave',dust:1,x:e.x+e.w/2+d*16-5,y:fy-12,w:10,h:12,vx:d*2.4,vy:0,d:Math.round(e.dmg*.5),life:60});burst(e.x+e.w/2,fy,'#4a4040',16,{sp:2.6,up:1.2,life:24})}}
  else if(e.st==='chargeW'){e.vx=appr(e.vx,0,.3);e.face=Math.sign(dx)||e.face;if(tk%3===0)burst(e.x+e.w/2-e.face*14,fy,'#4a4040',1,{sp:1,life:12});if(e.t>=Math.max(FEEL.bossWindMin,26*sp)){e.st='charge';e.t=0;e.hit=false;sfx('screechS',e.x)}}
  else if(e.st==='charge'){e.vx=e.face*(rage?5:4.4);strike(e,e,e.dmg);if(tk%2===0)burst(e.x+e.w/2,fy,'#4a4040',1,{sp:1,life:12});
    if(e.hw||e.t>=46){if(e.hw){doShake(8);sfx('smash',e.x)}e.st='rest';e.t=0;e.vx=-e.face*1.4}}
  else if(e.st==='summonW'){e.vx=appr(e.vx,0,.3);if(e.t===6){sfx('screech',e.x);doShake(6)}
    if(e.t>=40){const n=rage?3:2;for(let i=0;i<n;i++){const sx=i%2?Math.min(ARN.r-24,cam.x+VW-26):Math.max(ARN.l+10,cam.x+10);/* on screen: the arena is wider than the view */spawn('rat',sx,fy-8);enemies[enemies.length-1].aggro=true;burst(sx,fy-4,'#3a3034',8,{sp:1.6,up:1,life:18})}e.st='rest';e.t=0}}
  else{e.vx=appr(e.vx,0,.25);if(e.t>=(rage?22:36)){e.st='walk';e.t=0}}},
 abbot(e,dx,dy,adx){
  const rage=e.hp<e.max*DIF.rage,cx=e.x+e.w/2,px=pl.x+5,py=pl.y+pl.h/2,fy=ARN.fy*TS;
  const hov=(low)=>{const side=Math.sign(cx-px)||1,gx=clamp(px+side*90,ARN.l+20,ARN.r-20),gy=fy-e.h-(low?6:28)+Math.sin((tk+e.ph)/30)*8;
    e.vx=clamp(e.vx+clamp((gx-cx)*.004,-.08,.08),-1.2,1.2);e.vy=clamp(e.vy+clamp((gy-e.y)*.01,-.1,.1),-1,1);e.face=Math.sign(px-cx)||e.face};
  if(tk%7===0)parts.push({x:cx+e.face*4,y:e.y+8,vx:rf(-.2,.2),vy:-rf(.2,.5),g:0,life:40,max:40,c:'#4ac070',s:.8,glow:1,fric:1});
  if(e.st==='walk'){hov(false);if(e.t>=(rage?50:75)){e.t=0;e.st=adx>170&&Math.random()<.6?'blinkW':pick(rage?['spearW','summonW','blinkW','rainW','spearW']:['spearW','spearW','summonW','blinkW']);
    if(e.st==='summonW'&&enemies.filter(q=>!q.dead&&q.k==='skeleton').length>=3)e.st='spearW'}}
  else if(e.st==='spearW'){e.vx*=.9;e.vy*=.9;if(tk%3===0)parts.push({x:cx+rf(-14,14),y:e.y+rf(-6,10),vx:0,vy:-.3,g:0,life:20,max:20,c:'#6ee08a',s:.9,glow:1,fric:1});
    if(e.t>=30){const n=rage?7:5,a0=Math.atan2(py-(e.y+8),px-cx);for(let i=0;i<n;i++){const a=a0+(i-(n-1)/2)*.15;proj.push({k:'bone',x:cx-3,y:e.y+5,w:6,h:6,vx:Math.cos(a)*3.8,vy:Math.sin(a)*3.8,d:Math.round(e.dmg*.8),life:180})}sfx('bonefire',e.x);e.st='rest';e.t=0}}
  else if(e.st==='summonW'){hov(true);e.vx*=.9;if(e.t===10)sfx('bell');
    if(e.t>=44){for(let i=0;i<2;i++){const x=clamp(px+rf(-100,100),ARN.l+10,ARN.r-20);spawn('skeleton',x,fy-27);enemies[enemies.length-1].aggro=true;burst(x+4,fy,'#cfc6ae',14,{sp:2,up:1.4,life:24});burst(x+4,fy,'#6ee08a',10,{sp:1.4,glow:1,life:24,g:-.03})}e.st='rest';e.t=0}}
  else if(e.st==='blinkW'){e.vx*=.8;e.vy*=.8;e.alpha=1-clamp(e.t/20,0,1);
    if(e.t>=20){burst(cx,e.y+e.h/2,'#6ee08a',20,{sp:2,glow:1,life:20});e.x=clamp(px-(cx-px)-e.w/2,ARN.l+10,ARN.r-e.w-10);e.y=fy-e.h-30;e.px=e.x;e.py=e.y;sfx('blink',e.x);burst(e.x+e.w/2,e.y+e.h/2,'#6ee08a',24,{sp:2.4,glow:1,life:24});e.st='appear';e.t=0}}
  else if(e.st==='appear'){e.alpha=clamp(e.t/12,0,1);if(e.t>=14){e.alpha=1;e.st='spearW';e.t=0}}
  else if(e.st==='rainW'){e.vx*=.9;e.vy*=.9;if(e.t===30){sfx('bell');for(let i=0;i<5;i++){const x=clamp(px+(i-2)*34+rf(-6,6),ARN.l+6,ARN.r-10);proj.push({k:'bone',fall:1,x,y:3*TS+4,w:5,h:14,vx:0,vy:0,g:.32,warn:40+i*5,d:Math.round(e.dmg*.9),life:240})}}if(e.t>=60){e.st='rest';e.t=0}}
  else{hov(false);if(e.t>=(rage?24:40)){e.st='walk';e.t=0}}
  if(e.alpha>.8)touch(e,Math.round(e.dmg*.5),50);
  e.x=clamp(e.x,ARN.l,ARN.r-e.w);e.y=clamp(e.y,4*TS,fy-e.h-2)}
});
function updBossProj(a){
  if(a.k==='bone'){
    if(a.warn>0){a.warn--;return}
    a.vy+=a.g||0;a.x+=a.vx;a.y+=a.vy;
    if(tk%2===0)parts.push({x:a.x+a.w/2,y:a.y+a.h/2,vx:0,vy:0,g:0,life:12,max:12,c:'#6ee08a',s:.8,glow:1,fric:1});
    if(solid(Math.floor((a.x+a.w/2)/TS),Math.floor((a.y+a.h)/TS))){a.dead=1;burst(a.x+a.w/2,a.y+a.h,'#cfc6ae',8,{sp:1.8,life:18});if(a.fall){doShake(3);sfx('bone',a.x)}return}
    if(ov(a,pl)&&hurtPlayer(a.d,a.x))a.dead=1;
    return;
  }
  const o=enemies.find(q=>q.id===a.own2);if(!o||o.dead){a.dead=1;return}
  const hx=o.x+o.w/2+o.face*12,hy=o.y+14;
  if(!a.back){a.x+=a.vx;a.y+=a.vy;a.dist+=Math.abs(a.vx);
    if(a.dist>190||solid(Math.floor((a.x+a.w/2)/TS),Math.floor((a.y+a.h/2)/TS))){a.back=1;sfx('chain',a.x)}
    if(!a.back&&ov(a,pl)&&pl.state!=='dead'){const r=hurtPlayer(a.d,a.x);if(r==='parry'){a.back=1;sfx('chain',a.x)}else if(r){a.back=1;a.grab=1;o.pulled=1;sfx('chain',a.x);burst(pl.x+5,pl.y+10,'#6a0e16',12,{sp:2.4})}}}
  else{const dx=hx-a.x,dy=hy-a.y,d=Math.hypot(dx,dy)||1;a.x+=dx/d*7.5;a.y+=dy/d*7.5;
    if(a.grab&&pl.state!=='dead'){pl.x=clamp(a.x-5,ARN.l,ARN.r-10);pl.y=Math.min(pl.y,a.y-6);pl.vx=0;pl.vy=0}
    if(d<12){a.dead=1;if(a.grab){a.grab=0;pl.vx=-o.face*1.5}}}
}
function drawBossProj(g,a,al){
  if(a.k==='bone'){
    if(a.warn>0){const q=1-a.warn/60;g.globalCompositeOperation='lighter';g.fillStyle=`rgba(90,240,130,${.1+.3*q})`;g.fillRect(a.x+a.w/2-1-2*q,a.y,2+4*q,ARN.fy*TS-a.y);g.globalCompositeOperation='source-over'}
    g.save();g.translate(a.x+a.w/2,a.y+a.h/2);g.rotate(a.fall?Math.PI/2:Math.atan2(a.vy,a.vx||1e-4));
    g.globalCompositeOperation='lighter';g.fillStyle='rgba(90,240,130,.3)';g.beginPath();g.arc(0,0,5,0,6.283);g.fill();g.globalCompositeOperation='source-over';
    g.strokeStyle=OUT;g.lineWidth=2.4;g.lineCap='round';g.beginPath();g.moveTo(-6,0);g.lineTo(6,0);g.stroke();g.strokeStyle='#d8cfb8';g.lineWidth=1.3;g.stroke();
    g.fillStyle='#d8cfb8';g.beginPath();g.arc(-6.4,-.8,1.1,0,6.283);g.arc(-6.4,.8,1.1,0,6.283);g.fill();g.beginPath();g.moveTo(6,-1.2);g.lineTo(9.6,0);g.lineTo(6,1.2);g.fill();
    g.restore();return;
  }
  const o=enemies.find(q=>q.id===a.own2);if(!o)return;
  const hx=lerp(o.px,o.x,al)+o.w/2+o.face*12,hy=lerp(o.py,o.y,al)+14,tx=a.x+4,ty=a.y+4,d=Math.hypot(tx-hx,ty-hy),n=Math.max(1,Math.floor(d/2.4));
  for(let i=0;i<=n;i++){const x=lerp(hx,tx,i/n),y=lerp(hy,ty,i/n)+Math.sin(i/n*Math.PI)*2;g.strokeStyle=OUT;g.lineWidth=1.2;el(g,x,y,i%2?.5:1,1);g.stroke();g.strokeStyle='#6a625a';g.lineWidth=.5;g.stroke()}
  g.save();g.translate(tx,ty);g.rotate(Math.atan2(ty-hy,tx-hx));g.strokeStyle=OUT;g.lineWidth=2.2;g.beginPath();g.moveTo(-2,0);g.lineTo(3,0);g.arc(3,3,3,-Math.PI/2,Math.PI*.6);g.stroke();g.strokeStyle='#8a8480';g.lineWidth=1;g.stroke();g.restore();
}

/* --- arena props: candles and the iron portcullis --- */
function drawArena(g,al){
  if(!ARN)return;const fy=ARN.fy*TS;
  for(const c of ARN.candles){const x=c.x;if(x<cam.x-60||x>cam.x+VW+60)continue;g.fillStyle='#2a2420';g.fillRect(x-3,fy-1.4,6,1.4);g.fillStyle='#cfc6ae';g.fillRect(x-1.2,fy-9,2.4,7.6);g.fillStyle='#a89e84';g.fillRect(x-1.2,fy-9,2.4,1);
    if(c.lit){const fl=Math.sin((tk+al)*.3+x)*.6;flame(g,x,fy-9,2.6,6+fl,fl*.6,'#4ac070');flame(g,x,fy-9,1.4,3.6+fl*.5,fl*.4,'#d8ffe0')}}
  if(ARN.gate>0&&ARN.gx*TS>cam.x-80&&ARN.gx*TS<cam.x+VW+80){const x=ARN.gx*TS,top=3*TS,h=(fy-top)*ARN.gate,b=top+h;
    g.fillStyle='#0c0a0a';g.fillRect(x-2,top-3,TS+4,4);
    g.save();g.beginPath();g.rect(x-4,top,TS+8,h);g.clip();
    for(let i=0;i<5;i++){const bx=x+1+i*3.4;g.fillStyle='#161412';g.fillRect(bx-.9,top,1.8,h);g.fillStyle='#4a4440';g.fillRect(bx-.9,top,.5,h)}
    for(let y=b-6;y>top;y-=11){g.fillStyle='#1a1714';g.fillRect(x,y,TS,1.6);g.fillStyle='#4a4440';g.fillRect(x,y,TS,.5)}
    g.restore();
    g.fillStyle='#2a2622';for(let i=0;i<5;i++){const bx=x+1+i*3.4;g.beginPath();g.moveTo(bx-1.1,b-.5);g.lineTo(bx,b+3);g.lineTo(bx+1.1,b-.5);g.fill()}}
}
function drawIntroFx(g){
  if(!bi)return;
  for(const r of bi.parts){if(r.done)continue;
    if(r.kind==='rat'){if(bi.t<r.delay)continue;g.save();g.translate(r.x,r.y);g.scale(r.d,1);g.fillStyle='#1e1a1c';g.beginPath();g.ellipse(0,-2,3.2,1.9,0,0,6.283);g.fill();g.beginPath();g.ellipse(3,-2.4,1.6,1.2,0,0,6.283);g.fill();
      g.strokeStyle='#4a3a3e';g.lineWidth=.5;g.beginPath();g.moveTo(-3,-2);g.lineTo(-6.5,-1.2+Math.sin(tk*.5+r.x)*.8);g.stroke();g.fillStyle='rgba(255,60,40,.9)';g.fillRect(3.6,-2.9,.6,.5);g.restore()}
    if(r.kind==='bone'){g.save();g.translate(r.x,r.y);g.rotate(r.a);if(r.p>0){g.globalCompositeOperation='lighter';g.fillStyle='rgba(90,240,130,.35)';g.beginPath();g.arc(0,0,3,0,6.283);g.fill();g.globalCompositeOperation='source-over'}
      g.strokeStyle='#cfc6ae';g.lineWidth=1;g.beginPath();g.moveTo(-r.l,0);g.lineTo(r.l,0);g.stroke();g.fillStyle='#cfc6ae';g.beginPath();g.arc(-r.l,-.5,.7,0,6.283);g.arc(-r.l,.5,.7,0,6.283);g.arc(r.l,-.5,.7,0,6.283);g.arc(r.l,.5,.7,0,6.283);g.fill();g.restore()}}
}

/* --- cinematic intros: letterbox, the gate slams, the camera finds the boss, each boss makes an entrance --- */
function startIntro(){
  const def=BOSSES[depth-1],e=boss;bi={t:0,e,def,parts:[]};
  pl.state='cine';pl.t=0;pl.inv=9999;
  for(let y=3;y<ARN.fy;y++)tl[y*LW+ARN.gx]=4;
  proj=proj.filter(a=>a.own);
  for(const m of enemies)if(m!==e&&!m.dead&&m.x>ARN.l-40){m.dead=true;m.dt=26}
  const cx=e.x+e.w/2,fy=ARN.fy*TS;e.st='intro';e.t=0;
  if(def.k==='gaoler'){e.st='crouch';e.face=1}
  if(def.k==='vermin'){e.yo=40;for(let i=0;i<30;i++){const d=i%2?-1:1;bi.parts.push({kind:'rat',x:d>0?ARN.l+rf(-10,40):ARN.r-rf(-10,40),y:fy,d,sp:rf(1.6,3.2),delay:ri(0,60),tx:cx})}}
  if(def.k==='abbot'){e.alpha=0;e.eyes=0;e.y=fy-e.h;e.py=e.y;for(let i=0;i<24;i++){const x=cx+rf(-110,110);bi.parts.push({kind:'bone',x,y:fy-1,x0:x,y0:fy-1,a:rf(0,6.28),a0:rf(0,6.28),l:rf(1.6,3.2),p:0,delay:ri(0,25)})}}
  if(def.k==='boss'){e.st='kneel';e.ash=1}
  $('hud').style.opacity='0';
}
function updIntro(){
  const b=bi,e=b.e,k=b.def.k,cx=e.x+e.w/2,fy=ARN.fy*TS;
  if(b.skip){b.skip=0;if(b.t<215){b.t=215;b.parts=[];e.yo=0;e.alpha=1;e.ash=0;e.eyes=1;for(const c of ARN.candles)c.lit=1;if(k==='abbot'){e.y=fy-e.h-30;e.py=e.y}e.st=k==='vermin'?'rear':'roar';e.t=0;e.face=-1;ARN.gate=1}}
  const t=++b.t,lt=t-70;e.t++;
  if(t<=14){ARN.gate=eOut(t/14);if(t===14){sfx('gate');doShake(10);burst(ARN.gx*TS+8,fy,'#6b6478',18,{sp:2.4,up:1,life:26})}}
  if(t===40)sfx('rumble');
  if(t===150)sfx('sting');
  if(k==='gaoler'){
    if(t===24||t===52)sfx('chain',cx);
    if(lt===30){e.face=-1;sfx('growl',cx);burst(cx-6,e.y+8,'#ff4020',10,{sp:1.2,glow:1,life:20,g:0})}
    if(lt>=40&&lt<76&&e.st!=='slamW'){e.st='slamW';e.t=0}
    if(lt===76){e.st='slam';e.t=0;const fx=cx-44;doShake(16);sfx('smash',cx);burst(fx,fy,'#6b6478',36,{sp:3.6,up:1.6,life:34});burst(fx,fy,'#a89e84',14,{sp:2.6,up:2,life:30});rings.push({x:fx,y:fy,r:46,t:0,c:'200,180,150'})}
    if(lt===92){e.st='roar';e.t=0;sfx('roar',cx);sfx('growl',cx);doShake(8)}
    if(lt>92&&lt<140&&tk%3===0){doShake(2);burst(cx-6,e.y+6,'#8a8070',1,{sp:1.4,g:.1,life:16})}
  }
  if(k==='vermin'){
    for(const r of b.parts){if(r.done||t<r.delay)continue;r.x+=r.d*r.sp;if((r.d>0&&r.x>=r.tx-6)||(r.d<0&&r.x<=r.tx+6)){r.done=1;burst(r.x,fy,'#3a3034',3,{sp:1,up:.6,life:14})}}
    if(t>20&&t<70&&tk%4===0)doShake(1.6);
    if(t%9===0&&lt<0)sfx('screechS',cx);
    if(lt===0){e.st='emerge';e.t=0;sfx('emerge',cx);doShake(8)}
    if(lt>=0&&lt<=36){e.yo=40*(1-eOut(lt/36));if(tk%2===0){burst(cx+rf(-20,20),fy,'#4a4040',3,{sp:2.4,up:2,life:26});burst(cx+rf(-14,14),fy,'#2a2224',2,{sp:1.6,up:1.4,life:20})}}
    if(lt===46){e.st='rear';e.t=0;sfx('screech',cx);doShake(12);rings.push({x:cx+18,y:e.y+4,r:60,t:0,c:'150,175,90'})}
    if(lt>46&&lt<100&&tk%3===0)doShake(2);
  }
  if(k==='abbot'){
    for(const r of b.parts){if(r.done||t<30+r.delay)continue;r.p=Math.min(1,r.p+.016);const q=ease(r.p),ang=q*5+r.a0,rad=(1-q)*Math.abs(r.x0-cx);
      r.x=lerp(r.x0,cx+Math.cos(ang)*rad*.4,q);r.y=lerp(r.y0,fy-22+Math.sin(ang)*rad*.2,q)-Math.sin(q*Math.PI)*22;r.a+=.2;
      if(tk%4===0)parts.push({x:r.x,y:r.y,vx:0,vy:-.2,g:0,life:16,max:16,c:'#6ee08a',s:.7,glow:1,fric:1});if(r.p>=1)r.done=1}
    if(lt===50){sfx('bell');flashW=10;burst(cx,fy-22,'#6ee08a',40,{sp:3,glow:1,life:34,g:-.02});burst(cx,fy-22,'#d8cfb8',20,{sp:2.4,life:30});rings.push({x:cx,y:fy-22,r:50,t:0,c:'110,230,140'})}
    if(lt>=50){e.alpha=clamp((lt-50)/10,0,1);e.y=fy-e.h-30*eOut(clamp((lt-50)/40,0,1));e.py=e.y}
    ARN.candles.forEach((c,i)=>{if(!c.lit&&lt===58+i*7){c.lit=1;sfx('thunk',c.x);burst(c.x,fy-10,'#6ee08a',8,{sp:1,glow:1,life:18,g:-.04})}});
    if(lt===96){e.st='roar';e.t=0;e.eyes=1;sfx('bell');sfx('roar',cx);doShake(10);burst(cx+2,e.y+6,'#6ee08a',20,{sp:2,glow:1,life:24,g:-.03})}
  }
  if(k==='boss'){
    if(tk%5===0)parts.push({x:cx+rf(-12,12),y:e.y+rf(5,e.h),vx:rf(-.2,.2),vy:-rf(.3,.8),g:-.004,life:60,max:60,c:'#ff8a3a',s:.7,glow:1,fric:1});
    if(lt>0&&lt<50){e.ash=(tk>>1)%(lt>30?2:5)===0?2:1;if(tk%5===0)doShake(1.5)}
    if(lt===50){e.ash=0;e.st='rise';e.t=0;sfx('rumble')}
    if(lt===74){e.st='roar';e.t=0;sfx('boomBig',cx);sfx('roar',cx);doShake(16);flashW=8;burst(cx,e.y+10,'#ffb04a',60,{sp:4,glow:1,life:40,g:-.02});burst(cx,e.y+10,'#ff5a2a',40,{sp:3,glow:1,life:34});rings.push({x:cx,y:e.y+20,r:70,t:0,c:'255,150,60'})}
  }
  if(t===232)showBossBar(b.def);
  if(t>=250){e.sleep=false;e.aggro=true;e.st='walk';e.t=0;e.cd=30;e.ash=0;e.alpha=1;e.yo=0;e.eyes=1;e.face=Math.sign(pl.x-e.x)||-1;pl.state='normal';pl.inv=30;bi=null;$('hud').style.opacity=''}
}

/* --- title cards: the boss's name on entry, VANQUISHED on death --- */
function drawCard(t,name,sub,col,big){
  const end=big?110:85,a=t<10?t/10:t>end?Math.max(0,1-(t-end)/16):1;if(a<=0)return;
  const W=cv.width,H=cv.height,cy=H*(big?.42:.62),s=K,fs=big?40:name.length>12?26:34;
  X.setTransform(1,0,0,1,0,0);X.globalAlpha=a;
  const band=X.createLinearGradient(0,cy-46*s,0,cy+30*s);band.addColorStop(0,'rgba(0,0,0,0)');band.addColorStop(.35,'rgba(0,0,0,.8)');band.addColorStop(.75,'rgba(0,0,0,.8)');band.addColorStop(1,'rgba(0,0,0,0)');X.fillStyle=band;X.fillRect(0,cy-46*s,W,76*s);
  const sl=eOut(clamp(t/18,0,1));X.fillStyle=`rgba(${col},.95)`;X.fillRect(W/2-sl*170*s,cy+5*s,sl*340*s,1.3*s);X.fillStyle=`rgba(${col},.35)`;X.fillRect(W/2-sl*210*s,cy+8*s,sl*420*s,.6*s);
  const jx=t<14?rf(-1.5,1.5)*s:0,slide=(1-eOut(clamp(t/18,0,1)))*-26*s;
  X.textAlign='center';X.textBaseline='alphabetic';
  try{X.letterSpacing=(big?6:4)*s+'px'}catch(e){}
  X.font=`${fs*s}px "Pirata One",serif`;
  X.fillStyle='#000';X.fillText(name,W/2+slide+jx+2*s,cy+2*s);
  X.shadowColor=`rgba(${col},.8)`;X.shadowBlur=18*s;X.fillStyle=big?`rgb(${col})`:'#e2d4ba';X.fillText(name,W/2+slide+jx,cy);X.shadowBlur=0;
  X.strokeStyle='rgba(0,0,0,.55)';X.lineWidth=.8*s;for(let i=0;i<5;i++){const y=cy-hr(i,t>>3,7)*26*s,x=W/2+(hr(i,3,8)-.5)*220*s;X.beginPath();X.moveTo(x-30*s,y);X.lineTo(x+30*s,y+4*s);X.stroke()}
  try{X.letterSpacing=3*s+'px'}catch(e){}
  X.font=`600 ${8*s}px Rubik,sans-serif`;X.fillStyle=`rgba(${col},.95)`;X.fillText(sub.toUpperCase(),W/2-slide,cy+19*s);
  try{X.letterSpacing='0px'}catch(e){}
  X.globalAlpha=1;
}
function drawCinema(){
  X.setTransform(1,0,0,1,0,0);
  if(lb>0){const h=eOut(lb)*30*K;X.fillStyle='#000';X.fillRect(0,0,cv.width,h);X.fillRect(0,cv.height-h,cv.width,h)}
  if(bi&&bi.t>=150)drawCard(bi.t-150,bi.def.name,bi.def.title,bi.def.col,false);
  if(vq&&vq.t>=20)drawCard(vq.t-20,'VANQUISHED',vq.name,vq.col,true);
  const c=cineNow();if(c&&c.t<(bi?215:200)){X.globalAlpha=.55;X.font=`600 ${7*K}px Rubik,sans-serif`;X.textAlign='right';X.fillStyle='#8f887c';X.fillText((onTouch()?'Tap':kp('En'))+': skip',cv.width-12*K,cv.height-10*K);X.globalAlpha=1}
  if(flashW>0&&fxOn.flash()){X.setTransform(1,0,0,1,0,0);X.fillStyle=`rgba(255,248,235,${Math.min(.3,flashW/30)})`;X.fillRect(0,0,cv.width,cv.height)}
}

/* --- defeat, reward, checkpoint --- */
function bossDefeated(e){
  const def=BOSSES[depth-1];vq={t:0,name:def.name,col:def.col,x:e.x+e.w/2,y:e.y+e.h/2};
  hitstop(50);flashW=20;sfx('vanquish');
  for(const m of enemies)if(m!==e&&!m.dead){m.dead=true;m.dt=0;burst(m.x+m.w/2,m.y+m.h/2,ET[m.k].blood,12,{sp:2.4})}
  proj=proj.filter(a=>a.own);
  for(let i=0;i<3;i++)rings.push({x:vq.x,y:vq.y,r:40+i*30,t:0,c:def.col});
  const bb=$('bossbar');bb.classList.add('dead');setTimeout(()=>{bb.hidden=true;bb.classList.remove('dead')},1400);
}
function bossReward(){
  const def=BOSSES[depth-1],p=pl;if(!p||p.state==='dead'&&!(PLAYERS.length&&liveHeroes().length))return;// in co-op the door still opens when the host is down
  p.hp=p.max;p.pts++;syncPl();hudKey='';
  if(def.relic)pickups.push({x:vq.x-5,y:vq.y-12,w:10,h:10,vy:-3.5,k:'relic',t:0,rel:depth-1});
  dropCoins(vq.x,vq.y-6,30);
  if(depth<FINAL){if(!daily){save.cp=save.cp||{};save.cp[p.cls]=Math.max(save.cp[p.cls]||1,depth+1);saveGame()}
    door={x:(LW-8)*TS,y:ARN.fy*TS-46,w:32,h:46,t0:tk};burst(door.x+16,door.y+30,'#7fd3ff',30,{sp:2,glow:1,life:40,g:-.02});
    toast('Checkpoint reached',`Health restored and 1 skill point gained. Your next run can start on floor ${depth+1}.`)}
  else toast('Health restored','You gain 1 skill point. The Amulet is close.');
}

/* --- the boss bar --- */
function showBossBar(def){
  const bb=$('bossbar'),f=$('bossFill'),gh=$('bbGhost');bb.style.setProperty('--bc',def.col);$('bbName').textContent=def.name;$('bbTitle').textContent=def.title;
  bb.className='';bb.hidden=false;f.style.transition=gh.style.transition='none';f.style.width=gh.style.width='0%';void f.offsetWidth;
  f.style.transition=gh.style.transition='width 1.3s cubic-bezier(.2,.8,.2,1)';f.style.width=gh.style.width='calc(100% - 2px)';
  setTimeout(()=>{f.style.transition='';gh.style.transition=''},1400);lastBHp=boss.hp;sfx('chain');
}
function updBossBar(){
  const bb=$('bossbar');if(!boss||bb.hidden||bi||boss.dead)return;
  const w=`calc(${Math.max(0,100*boss.hp/boss.max)}% - 2px)`;$('bossFill').style.width=w;$('bbGhost').style.width=w;
  if(boss.hp<lastBHp){bb.classList.remove('hit');void bb.offsetWidth;bb.classList.add('hit')}
  lastBHp=boss.hp;bb.classList.toggle('rage',boss.hp<boss.max*DIF.rage);
}

Object.assign(SFX,{
 gate(){nz(.7,'lowpass',2200,70,1,.8);tn('triangle',140,55,.6,.32);for(let i=0;i<4;i++)tn('square',900+i*230,700,.08,.025,i*.035)},
 chain(){for(let i=0;i<6;i++)nz(.04,'highpass',3000+rf(0,2000),2000,2,.12,i*.045)},
 screech(){nz(.9,'bandpass',1800,900,3,.32);tn('sawtooth',900,500,.8,.05);tn('sawtooth',1240,700,.7,.03)},
 screechS(){nz(.35,'bandpass',2200,1200,4,.18);tn('sawtooth',1000,700,.3,.03)},
 bell(){for(const[fq,v]of[[196,.2],[392,.07],[523,.045],[784,.025]])tn('sine',fq,fq*.995,2.6,v)},
 rumble(){nz(1.6,'lowpass',160,60,1,.5)},
 growl(){tn('sawtooth',70,55,.9,.08);nz(.9,'lowpass',300,120,1,.3)},
 step2(){nz(.18,'lowpass',300,60,1,.45);tn('sine',60,35,.18,.3)},
 bonefire(){for(let i=0;i<4;i++)nz(.06,'bandpass',2500,1500,4,.15,i*.03);tn('triangle',600,300,.2,.05)},
 sting(){tn('sine',55,40,1.8,.5);nz(1.2,'lowpass',600,60,1,.4);[110,165,220].forEach(fq=>tn('triangle',fq,fq,1.6,.05))},
 vanquish(){tn('sine',60,30,2,.5);nz(1.5,'lowpass',1000,50,.8,.5);[220,277,330,440].forEach((fq,i)=>tn('triangle',fq,fq,2.4,.06,.3+i*.12))},
 emerge(){nz(1.2,'lowpass',900,80,1,.6);tn('sine',70,40,1,.3)}
});
