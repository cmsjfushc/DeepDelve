/* Deepdelve: Vector rigs, weapons, hero and enemy rigs, poses and cloth. */
/* =========================== vector rigs =========================== */
const OUT='#050407';let TINT=null,HSC=1,PALF=null;/* PALF: a hero's colour rule while it is drawn (new heroes recolour a first-five rig) */
let SOULFX=false;/* the Necromancer's effects: fire colours turn soul-green while they play */
const PALC=new Map(),PAL=c=>{if(!PALF||typeof c!=='string')return c;if(c.startsWith('rgb')){const m=c.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);if(!m)return c;const h=PAL('#'+[m[1],m[2],m[3]].map(v=>(+v).toString(16).padStart(2,'0')).join('')),n=parseInt(h.slice(1),16);return'rgba('+(n>>16&255)+','+(n>>8&255)+','+(n&255)+','+(m[4]??1)+')'}if(c[0]!=='#')return c;const k=PALF.id+c;let v=PALC.get(k);if(!v){v=PALF(c);PALC.set(k,v)}return v};
const C=c=>TINT||PAL(c);
function limb(g,pts,w,c){g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)g.lineTo(pts[i][0],pts[i][1]);g.strokeStyle=OUT;g.lineWidth=w+.9;g.stroke();g.strokeStyle=C(c);g.lineWidth=w;g.stroke()}
function shape(g,fill,lw=1.3){g.strokeStyle=OUT;g.lineWidth=lw*.7;g.lineJoin='round';g.stroke();g.fillStyle=TINT||PAL(fill);g.fill()}
function lg(g,x0,y0,x1,y1,...s){if(TINT)return TINT;const gr=g.createLinearGradient(x0,y0,x1,y1);s.forEach((c,i)=>gr.addColorStop(i/(s.length-1),PAL(c)));return gr}
function el(g,x,y,rx,ry,r=0){g.beginPath();g.ellipse(x,y,rx,ry,r,0,6.283)}
function rig(cf,P){
  const leg=(t,s)=>{const k=[Math.sin(t)*cf.th,Math.cos(t)*cf.th];return[k,[k[0]+Math.sin(s)*cf.sh,k[1]+Math.cos(s)*cf.sh]]};
  const[k1,f1]=leg(P.lt1,P.ls1),[k2,f2]=leg(P.lt2,P.ls2);
  const hy=-Math.max(f1[1],f2[1],cf.th*.6)+P.bob,H=[0,hy];
  const a=P.lean,up=l=>[Math.sin(a)*l,hy-Math.cos(a)*l];
  const neck=up(cf.tor),sh=up(cf.tor-1.6),sF=[sh[0]+.9,sh[1]],sB=[sh[0]-1.1,sh[1]-.2];
  const arm=(s,u,l)=>{const e=[s[0]+Math.sin(u)*cf.ua,s[1]+Math.cos(u)*cf.ua];return[e,[e[0]+Math.sin(l)*cf.la,e[1]+Math.cos(l)*cf.la]]};
  const[eF,hF]=arm(sF,P.au1,P.al1),[eB,hB]=arm(sB,P.au2,P.al2);
  const ha=a+P.head,head=[neck[0]+Math.sin(ha)*(cf.hr+.3),neck[1]-Math.cos(ha)*(cf.hr+.3)];
  return{H,K1:[k1[0]+.6,hy+k1[1]],F1:[f1[0]+.6,hy+f1[1]],K2:[k2[0]-.8,hy+k2[1]],F2:[f2[0]-.8,hy+f2[1]],neck,sF,sB,eF,hF,eB,hB,head,ha,a};
}
function drawRig(g,cf,P){
  const J=rig(cf,P);HSC=cf.hsc||1;
  cf.pre?.(g,J,P);
  limb(g,[J.sB,J.eB,J.hB],cf.aw,cf.armB);cf.handB?.(g,J,P);
  limb(g,[[J.H[0]-.8,J.H[1]],J.K2,J.F2],cf.lw,cf.legB);el(g,J.F2[0]+.9,J.F2[1]-.7,cf.lw*.7,cf.lw*.42);shape(g,C(cf.boot),1);
  limb(g,[[J.H[0]+.6,J.H[1]],J.K1,J.F1],cf.lw,cf.legF);el(g,J.F1[0]+.9,J.F1[1]-.7,cf.lw*.7,cf.lw*.42);shape(g,C(cf.boot),1);
  cf.torso(g,J,P);cf.head(g,J,P);
  if(cf.wpnBack)cf.wpn?.(g,J,P);
  limb(g,[J.sF,J.eF,J.hF],cf.aw,cf.armF);
  if(!cf.wpnBack)cf.wpn?.(g,J,P);
  cf.post?.(g,J,P);
  return J;
}
const inT=(g,J,f)=>{g.save();g.translate(J.H[0],J.H[1]);g.rotate(J.a);f();g.restore()};
const inH=(g,J,f)=>{g.save();g.translate(J.head[0],J.head[1]);g.rotate(J.ha);g.scale(HSC,HSC);f();g.restore()};
const inW=(g,h,a,f)=>{g.save();g.translate(h[0],h[1]);g.rotate(-a);f();g.restore()};

/* --- weapons (drawn along +y from the hand) --- */
/* weapon looks per upgrade tier (0-5): each forge upgrade visibly changes the hero's weapon */
let WT=0;
const SWT=[
 {len:13.5,w:1.7,c:['#9a8e80','#756a5e','#4a433c'],gd:'#5a4a3a',gw:2.6,rust:1},
 {len:15.5,w:1.9,c:['#d0d5dc','#a2a9b3','#646b76'],gd:'#6a6a70',gw:3.2},
 {len:17,w:2.1,c:['#eef1f5','#c4cad3','#7d8592'],gd:'#a8843e',gw:3.8},
 {len:18,w:2.2,c:['#dfe6f0','#a9b6c8','#5f6b80'],gd:'#a8843e',gw:4,rune:'rgba(110,180,255,.95)',glow:'90,160,255'},
 {len:19,w:2.3,c:['#f0d2be','#b07e64','#5e3426'],gd:'#c9a24a',gw:4.2,rune:'rgba(255,130,40,1)',glow:'255,110,30'},
 {len:20.5,w:2.5,c:['#f6fbff','#bcd8ee','#6a8eb0'],gd:'#e6ebf2',gw:4.6,rune:'rgba(200,240,255,1)',glow:'150,215,255'}];
const BWT=[{s:7.2,wd:'#4e3a26'},{s:8,wd:'#6a4a2e',tip:'#8a8a86'},{s:8.6,wd:'#3a2a20',tip:'#c9a24a',recurve:1},{s:9.2,wd:'#a89a76',tip:'#d8dde4',recurve:1},
 {s:9.6,wd:'#2e3a4e',tip:'#9ad8ff',recurve:1,str:'rgba(150,220,255,.95)'},{s:10.2,wd:'#d8c48a',tip:'#ffffff',recurve:1,str:'rgba(255,235,170,1)',glow:'255,220,140'}];
const OWT=[{r:1.9,c:['#e8c8a0','#a0602a','#502010'],wood:'#3e2c1c'},{r:2.3,c:['#fff0c8','#ff9a3a','#c03a14'],wood:'#5a3c20'},{r:2.6,c:['#fff6d0','#ffb04a','#e0401a'],wood:'#5a3c20',ring:1},
 {r:2.8,c:['#ffd8c0','#ff5a3a','#8a1010'],wood:'#2e1a14',ring:1,claw:1},{r:3.1,c:['#ffffff','#ffe48a','#ff8a1a'],wood:'#4a3020',ring:1,claw:1},{r:3.4,c:['#ffffff','#9ae4ff','#3a7aff'],wood:'#d8d0c0',ring:2,claw:1}];
function sword(g,len=16,w=1.8,glow=false,st=null){
  const c=st?st.c:['#ffffff','#dfe5ee','#8f99aa'],gd=st?st.gd:'#a8843e',gw=st?st.gw:3.4;
  if(st)len=st.len,w=st.w;
  g.fillStyle=C('#5a3c28');g.fillRect(-.8,-3.4,1.6,3.6);
  el(g,0,-3.9,1.1,1.1);shape(g,C(gd),.8);
  if(st&&st.glow&&!TINT){g.globalCompositeOperation='lighter';const gr=g.createLinearGradient(-4,0,4,0);gr.addColorStop(0,`rgba(${st.glow},0)`);gr.addColorStop(.5,`rgba(${st.glow},${.25+Math.sin(tk*.15)*.08})`);gr.addColorStop(1,`rgba(${st.glow},0)`);g.fillStyle=gr;g.fillRect(-4,1,8,len+1);g.globalCompositeOperation='source-over'}
  g.beginPath();g.moveTo(-w/2,1.6);g.lineTo(-w/2*.9,len-2);g.lineTo(0,len+1);g.lineTo(w/2*.9,len-2);g.lineTo(w/2,1.6);g.closePath();
  shape(g,lg(g,-w/2,0,w/2,0,...c),.9);
  if(!TINT){g.strokeStyle=st&&st.rune?st.rune:'rgba(120,130,150,.7)';g.lineWidth=st&&st.rune?.55:.35;g.beginPath();g.moveTo(0,2.5);g.lineTo(0,len-3);g.stroke();
    if(st&&st.rune)for(let y=4;y<len-4;y+=3.2){g.beginPath();g.moveTo(-.5,y);g.lineTo(.5,y+1);g.stroke()}
    if(st&&st.rust){g.fillStyle='rgba(90,50,30,.55)';for(const[a,b]of[[-.4,5],[.3,9],[-.2,11.5]]){g.beginPath();g.arc(a,b,.5,0,6.283);g.fill()}}}
  if(glow&&!TINT){g.strokeStyle='rgba(255,150,60,.9)';g.lineWidth=.6;g.beginPath();g.moveTo(w/2*.9,3);g.lineTo(w/2*.8,len-2);g.stroke()}
  g.beginPath();g.moveTo(-gw,.6);g.lineTo(gw,.6);g.lineTo(gw-.4,1.9);g.lineTo(-gw+.4,1.9);g.closePath();shape(g,C(gd),.8);
  if(st&&WT>=2){el(g,-gw,1.25,.7,.9);shape(g,C(gd),.6);el(g,gw,1.25,.7,.9);shape(g,C(gd),.6)}
}
function bow(g,size,pull,wood,arrow,st=null){
  const s=st?st.s:size;if(st)wood=st.wd;
  if(st&&st.glow&&!TINT){g.globalCompositeOperation='lighter';const gr=g.createRadialGradient(0,0,0,0,0,s*1.4);gr.addColorStop(0,`rgba(${st.glow},.25)`);gr.addColorStop(1,`rgba(${st.glow},0)`);g.fillStyle=gr;g.fillRect(-s*1.4,-s*1.4,s*2.8,s*2.8);g.globalCompositeOperation='source-over'}
  g.beginPath();g.moveTo(-s,-2);
  if(st&&st.recurve){g.quadraticCurveTo(-s*.9,1,-s*.55,2.6);g.quadraticCurveTo(0,4,s*.55,2.6);g.quadraticCurveTo(s*.9,1,s,-2);g.lineTo(s+1,-3.2);g.moveTo(-s,-2);g.lineTo(-s-1,-3.2)}
  else{g.quadraticCurveTo(-s*.5,3.5,0,3);g.quadraticCurveTo(s*.5,3.5,s,-2)}
  g.strokeStyle=OUT;g.lineWidth=2.6;g.lineCap='round';g.stroke();g.strokeStyle=C(wood);g.lineWidth=1.5;g.stroke();
  if(st&&st.tip){for(const sx of[-s,s]){el(g,sx*(st.recurve?1.04:1),-2.3,.8,.8);shape(g,C(st.tip),.6)}}
  g.strokeStyle=C(st&&st.str?st.str:'#e8e0c8');g.lineWidth=st&&st.str?.6:.4;g.beginPath();g.moveTo(-s,-2);g.lineTo(0,-2-pull);g.lineTo(s,-2);g.stroke();
  el(g,0,2.6,1.3,1.1);shape(g,C(st&&WT>=3?'#a8843e':'#3a2a1a'),.7);
  if(arrow){g.strokeStyle=C('#c9b48a');g.lineWidth=.7;g.beginPath();g.moveTo(0,-2-pull);g.lineTo(0,13-pull);g.stroke();
    g.fillStyle=C('#cfd6e0');g.beginPath();g.moveTo(-1.2,12-pull);g.lineTo(0,15-pull);g.lineTo(1.2,12-pull);g.fill();
    g.fillStyle=C('#c4303b');g.fillRect(-1,-2-pull,2,1.6)}
}
function staff(g,cast){
  const st=OWT[WT]||OWT[0],c=st.c,hot=c[1];
  limb(g,[[0,-9],[0,14]],1.5,st.wood);
  if(WT>=1){g.strokeStyle=OUT;g.lineWidth=1.6;g.beginPath();g.moveTo(-2.6,13);g.quadraticCurveTo(-3.4,17,-1.2,19);g.moveTo(2.6,13);g.quadraticCurveTo(3.4,17,1.2,19);g.stroke();
    g.strokeStyle=C(WT>=5?'#e6ebf2':'#a8843e');g.lineWidth=.8;g.stroke()}
  if(st.claw){g.strokeStyle=OUT;g.lineWidth=1.3;g.beginPath();g.moveTo(-1.4,12);g.quadraticCurveTo(-4.6,15,-3.6,19.6);g.moveTo(1.4,12);g.quadraticCurveTo(4.6,15,3.6,19.6);g.stroke();g.strokeStyle=C(WT>=5?'#e6ebf2':'#6a6a70');g.lineWidth=.6;g.stroke()}
  if(WT>=2){g.fillStyle=C('#a8843e');g.fillRect(-1.1,2,2.2,1);g.fillRect(-1.1,7,2.2,1)}
  const r=st.r+(cast?.8:0)+Math.sin(tk*.2)*.2;
  if(!TINT){const gr=g.createRadialGradient(0,16.6,0,0,16.6,r);gr.addColorStop(0,PAL(c[0]));gr.addColorStop(.5,PAL(c[1]));gr.addColorStop(1,PAL(c[2]));g.fillStyle=gr}else g.fillStyle=TINT;
  g.beginPath();g.arc(0,16.6,r,0,6.283);g.fill();
  if(st.ring&&!TINT){g.strokeStyle=PAL(hot);g.globalAlpha=.7;g.lineWidth=.4;for(let i=0;i<st.ring;i++){g.beginPath();g.ellipse(0,16.6,r+1.6+i*1.4,(r+1.6+i*1.4)*.35,tk*.04*(i?-1:1),0,6.283);g.stroke()}g.globalAlpha=1}
  if(!TINT){g.globalCompositeOperation='lighter';const gl=g.createRadialGradient(0,16.6,0,0,16.6,r*4);gl.addColorStop(0,st.glow?`rgba(${st.glow},.45)`:PAL(WT>=5?'rgba(120,190,255,.45)':'rgba(255,140,50,.45)'));gl.addColorStop(1,PAL('rgba(255,140,50,0)'));g.fillStyle=gl;g.fillRect(-r*4,16.6-r*4,r*8,r*8);g.globalCompositeOperation='source-over'}
}

/* --- hero rigs --- */
const RIG={};
RIG.knight={th:6.3,sh:6.3,tor:9,hr:3.3,hsc:.8,ua:4.8,la:4.6,lw:3,aw:2.5,legF:'#6c717b',legB:'#5a6070',armF:'#7f8590',armB:'#6a7080',boot:'#2e2219',
 torso(g,J){inT(g,J,()=>{
   g.beginPath();g.moveTo(-4,1);g.lineTo(-4.8,-8);g.quadraticCurveTo(0,-10.2,4.8,-8);g.lineTo(4,1);g.closePath();shape(g,C('#4a4e56'));
   g.beginPath();g.moveTo(-3.3,3.2);g.lineTo(-3.6,-7.6);g.lineTo(3.6,-7.6);g.lineTo(3.3,3.2);g.lineTo(0,2.2);g.closePath();shape(g,lg(g,-3.6,0,3.6,0,'#4a141a','#7a2a30','#5e1c24'),1);
   if(!TINT){g.strokeStyle='#a8843e';g.lineWidth=.45;g.beginPath();g.moveTo(-3,3);g.lineTo(-3.2,-7.2);g.moveTo(3,3);g.lineTo(3.2,-7.2);g.stroke()}
   g.fillStyle=C('#a8843e');g.beginPath();g.moveTo(0,-6.2);g.lineTo(1.6,-4.2);g.lineTo(0,-2.2);g.lineTo(-1.6,-4.2);g.fill();
   g.fillStyle=C('#3e2a18');g.fillRect(-4.3,-1.6,8.6,1.6);g.fillStyle=C('#a8843e');g.fillRect(-.7,-1.7,1.4,1.8);
   el(g,1.6,-7.6,3.2,2.2,.2);shape(g,lg(g,0,-10,0,-5,'#b8bdc4','#6c717b'),1)})},
 head(g,J,P){inH(g,J,()=>{
   g.beginPath();g.arc(0,-.4,4.2,Math.PI*1.02,-0.05);g.lineTo(4.6,2.4);g.quadraticCurveTo(3.8,3.8,0,4);g.lineTo(-4,3.4);g.closePath();shape(g,lg(g,0,-4.6,0,4,'#c4c8cc','#8d939c','#7d8597'));
   g.fillStyle=C('#0d0b12');g.fillRect(.6,-.5,4.1,1);g.fillRect(2.2,1.4,.6,.6);g.fillRect(3.4,1.4,.6,.6);
   if(!TINT){g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=.4;g.beginPath();g.arc(0,-.4,3.4,Math.PI*1.15,Math.PI*1.6);g.stroke()}
   g.strokeStyle=OUT;g.lineWidth=1.6;g.beginPath();g.moveTo(-3.6,-2.6);g.quadraticCurveTo(0,-5.8,3.6,-2.4);g.stroke();g.strokeStyle=C('#7a2a30');g.lineWidth=.8;g.stroke()})},
 wpn(g,J,P){inW(g,J.hF,P.wpn,()=>sword(g,16,1.9,false,SWT[WT]))}};
RIG.ranger={th:6.3,sh:6.4,tor:8.6,hr:3.2,hsc:.82,ua:4.6,la:4.6,lw:2.6,aw:2.2,legF:'#6b5238',legB:'#4a382a',armF:'#33402e',armB:'#222e22',boot:'#2a1f18',wpnBack:false,
 pre(g,J){inT(g,J,()=>{g.save();g.translate(-3.6,-6);g.rotate(-.35);g.beginPath();g.rect(-1.8,-2,3.6,9);shape(g,C('#5a3c20'),1);
   for(let i=0;i<3;i++){g.fillStyle=C(i===1?'#e8e0c8':'#c4303b');g.beginPath();g.moveTo(-1.4+i*1.4,-2);g.lineTo(-1.8+i*1.4,-5);g.lineTo(-.6+i*1.4,-5.5);g.lineTo(-.4+i*1.4,-2);g.fill()}g.restore()})},
 handB(g,J,P){if(P.pull>0){}},
 torso(g,J){inT(g,J,()=>{
   g.beginPath();g.moveTo(-3.8,2.6);g.lineTo(-4.2,-7.8);g.quadraticCurveTo(0,-9.4,4.2,-7.8);g.lineTo(3.8,2.6);g.quadraticCurveTo(0,3.6,-3.8,2.6);shape(g,lg(g,-4,0,4,0,'#222e22','#3a4a34','#2a3a2a'));
   g.strokeStyle=C('#6b4a2e');g.lineWidth=1.3;g.beginPath();g.moveTo(-3.4,-7);g.lineTo(3.2,-.8);g.stroke();
   g.fillStyle=C('#3e2a18');g.fillRect(-4,-1,8,1.4);g.fillStyle=C('#c9b48a');g.fillRect(.4,-1.1,1.2,1.6)})},
 head(g,J){inH(g,J,()=>{
   g.beginPath();g.moveTo(-1,-4.8);g.quadraticCurveTo(4.4,-4.8,4.6,.4);g.quadraticCurveTo(4.6,3.8,1.2,4.6);g.lineTo(-3.4,4);g.quadraticCurveTo(-5.2,1,-7.2,2.2);g.quadraticCurveTo(-5.2,-4.8,-1,-4.8);shape(g,lg(g,0,-5,0,5,'#2e3a2c','#1e281e'));
   el(g,1.9,.7,2.4,2.8);g.fillStyle=C('#120e10');g.fill();
   g.fillStyle=C('#a88a72');g.beginPath();g.ellipse(3.1,1.6,1,1.6,0,0,6.283);g.fill();
   if(!TINT){g.fillStyle='#8a9aa8';g.fillRect(2.4,.2,.8,.6)}})},
 wpn(g,J,P){inW(g,J.hF,P.aim??1.2,()=>bow(g,8,P.pull||0,'#4e3a26',(P.pull||0)>.3,BWT[WT]))}};
RIG.pyro={th:6,sh:6,tor:8.8,hr:3.2,hsc:.84,ua:4.6,la:4.6,lw:2.6,aw:2.4,legF:'#3a2030',legB:'#2a1622',armF:'#462028',armB:'#2e1016',boot:'#1e1218',
 torso(g,J,P){
   const sw=(P.lt1-P.lt2)*1.5;
   g.beginPath();g.moveTo(J.H[0]-4,J.H[1]-1);g.lineTo(J.H[0]+4.2,J.H[1]-1);g.quadraticCurveTo(J.H[0]+6+sw,J.H[1]+4,J.H[0]+5.6+sw,J.H[1]+8);g.lineTo(J.H[0]-5.4+sw*.6,J.H[1]+8);g.quadraticCurveTo(J.H[0]-5.6,J.H[1]+3,J.H[0]-4,J.H[1]-1);
   shape(g,lg(g,0,J.H[1],0,J.H[1]+8,'#462028','#2e1016'));
   if(!TINT){g.strokeStyle='#ff9a4a';g.lineWidth=.6;g.beginPath();g.moveTo(J.H[0]+5.5+sw,J.H[1]+7.6);g.lineTo(J.H[0]-5.3+sw*.6,J.H[1]+7.6);g.stroke()}
   inT(g,J,()=>{g.beginPath();g.moveTo(-3.8,.6);g.lineTo(-4.2,-7.8);g.quadraticCurveTo(0,-9.6,4.2,-7.8);g.lineTo(3.8,.6);g.closePath();shape(g,lg(g,-4,0,4,0,'#2e1016','#4e1e28','#341219'));
     g.fillStyle=C('#ff8a3a');g.fillRect(-4,-1.8,8,1.4);g.beginPath();g.moveTo(-.6,-8.6);g.lineTo(0,-2);g.lineTo(.6,-8.6);g.fill();
     if(!TINT){g.fillStyle='#a8843e';g.beginPath();g.arc(0,-6.4,.8,0,6.283);g.fill()}})},
 head(g,J){inH(g,J,()=>{
   el(g,.6,.4,3.4,3.6);shape(g,C('#2a1018'),1);
   if(!TINT){g.fillStyle='#ffb04a';g.fillRect(1.6,.2,.9,.7);g.fillRect(3.1,.2,.8,.7);g.globalCompositeOperation='lighter';g.fillStyle='rgba(255,140,40,.35)';g.beginPath();g.arc(2.6,.5,2,0,6.283);g.fill();g.globalCompositeOperation='source-over'}
   const b=Math.sin(tk*.05)*.6;
   g.beginPath();g.moveTo(-3.6,-2.4);g.quadraticCurveTo(-2.6,-8,-5.4+b,-12);g.quadraticCurveTo(-1,-9.6,3.6,-2.4);g.closePath();shape(g,lg(g,0,-12,0,-2,'#4a1a2c','#2e1220'));
   g.fillStyle=C('#ff8a3a');g.fillRect(-3.4,-3.6,7,1);
   el(g,.2,-2.2,7,1.5);shape(g,C('#3a1626'),1)})},
 wpn(g,J,P){inW(g,J.hF,P.wpn,()=>staff(g,P.cast))}};

/* --- enemy rigs --- */
RIG.goblin={th:4,sh:4,tor:5.6,hr:2.8,hsc:.85,ua:3.2,la:3.2,lw:2,aw:1.7,legF:'#4c5838',legB:'#323c26',armF:'#56643e',armB:'#323c26',boot:'#4a3220',
 torso(g,J){inT(g,J,()=>{g.beginPath();g.moveTo(-3,1.4);g.lineTo(-3.4,-5);g.quadraticCurveTo(0,-6.4,3.4,-5);g.lineTo(3,1.4);g.lineTo(0,.4);g.closePath();shape(g,lg(g,-3,0,3,0,'#4a3220','#4e3a26'),1);g.fillStyle=C('#2a1f18');g.fillRect(-3.2,-1.2,6.4,1)})},
 head(g,J){inH(g,J,()=>{
   g.beginPath();g.moveTo(-1.6,-1.2);g.lineTo(-4.8,-2.2);g.lineTo(-2.2,.8);g.closePath();shape(g,C('#4c5838'),.9);
   el(g,.6,.2,3.3,3);shape(g,lg(g,0,-3,0,3,'#6a7a4e','#3e4a2e'),1);
   g.beginPath();g.moveTo(1,-1);g.lineTo(4.6,-2);g.lineTo(2.8,.8);g.closePath();shape(g,C('#56643e'),.9);
   g.beginPath();g.moveTo(-3,-1.2);g.quadraticCurveTo(0,-5.2,3.6,-1.6);g.lineTo(2,-2.6);g.quadraticCurveTo(-1,-3.6,-3,-1.2);shape(g,C('#5a3c20'),.9);
   if(!TINT){g.fillStyle='#d89a2a';g.fillRect(2,-.2,.9,.5);g.fillStyle='#9a9078';g.fillRect(1.6,1.8,.4,.6);g.fillRect(2.6,1.8,.4,.6)}})},
 wpn(g,J,P){inW(g,J.hF,P.wpn,()=>{g.fillStyle=C('#3e2a18');g.fillRect(-.6,-2,1.2,2.6);g.beginPath();g.moveTo(-1,.6);g.lineTo(0,8);g.lineTo(1,.6);g.closePath();shape(g,C('#d8dde6'),.8)})}};
RIG.skeleton={th:6.4,sh:6.4,tor:9,hr:3.2,hsc:.85,ua:5,la:5,lw:1.5,aw:1.3,legF:'#b8ae94',legB:'#7a725e',armF:'#b8ae94',armB:'#7a725e',boot:'#8a826e',
 torso(g,J){inT(g,J,()=>{
   limb(g,[[0,0],[0,-8.6]],1.3,'#a89e84');
   for(let i=0;i<4;i++){g.beginPath();g.ellipse(0,-7.4+i*1.8,3.6-i*.3,1,0,Math.PI*1.05,Math.PI*1.95,true);g.strokeStyle=OUT;g.lineWidth=1.6;g.stroke();g.strokeStyle=C('#b8ae94');g.lineWidth=.8;g.stroke()}
   el(g,0,.4,3,1.4);shape(g,C('#a89e84'),1)})},
 head(g,J){inH(g,J,()=>{
   el(g,.4,-.4,3.6,3.5);shape(g,lg(g,0,-4,0,3,'#cfc6ae','#8e8670'));
   g.beginPath();g.rect(.2,2.2,3.6,2);shape(g,C('#a89e84'),.9);
   g.fillStyle=C('#120e10');el(g,2.2,-.3,1,1.1);g.fill();el(g,-.4,-.3,.9,1);g.fill();
   if(!TINT){g.globalCompositeOperation='lighter';g.fillStyle='rgba(255,90,42,.9)';g.beginPath();g.arc(2.2,-.3,.6,0,6.283);g.fill();g.fillStyle='rgba(255,90,42,.3)';g.beginPath();g.arc(2.2,-.3,2,0,6.283);g.fill();g.globalCompositeOperation='source-over'}
   g.fillStyle=C('#120e10');for(let i=0;i<3;i++)g.fillRect(.8+i*1.1,2.4,.4,1.4)})},
 wpn(g,J,P){inW(g,J.hF,P.aim??.9,()=>bow(g,7,P.pull||0,'#4a3220',(P.pull||0)>.3))}};
RIG.ogre={th:7,sh:7,tor:13,hr:4,hsc:.9,ua:7,la:7,lw:5,aw:4.4,legF:'#4e5638',legB:'#343a26',armF:'#555c40',armB:'#3c4230',boot:'#3a2a1a',
 torso(g,J){inT(g,J,()=>{
   g.beginPath();g.moveTo(-6,1);g.quadraticCurveTo(-8.4,-8,-5,-12.4);g.quadraticCurveTo(0,-14.6,5.6,-12.4);g.quadraticCurveTo(10.4,-5,6,1);g.closePath();shape(g,lg(g,-7,0,8,0,'#3c4230','#5e6648','#474e36'),1.4);
   el(g,2.6,-4,4.6,4.2);g.fillStyle=TINT||'rgba(255,240,200,.12)';g.fill();
   g.beginPath();g.moveTo(-6,-1.4);g.lineTo(6.4,-1.4);g.lineTo(5,4.6);g.lineTo(-4.6,4.6);g.closePath();shape(g,lg(g,0,-1,0,5,'#8a5a2b','#5a3c1c'),1);
   g.strokeStyle=C('#3e2a18');g.lineWidth=1;g.beginPath();g.moveTo(-6,-1);g.lineTo(6.4,-1);g.stroke()})},
 head(g,J){inH(g,J,()=>{
   el(g,.6,0,4.6,4.2);shape(g,lg(g,0,-4,0,4,'#5e6648','#5c6a3e'),1.3);
   g.fillStyle=C('#3a4428');g.beginPath();g.moveTo(-.4,-1.8);g.lineTo(4.8,-.8);g.lineTo(4.6,-2.2);g.lineTo(-.4,-3);g.fill();
   if(!TINT){g.fillStyle='#ff3b3b';g.fillRect(2.6,-.8,1.1,.9)}
   g.fillStyle=C('#f1ead2');g.beginPath();g.moveTo(2.2,2.4);g.lineTo(2.6,.4);g.lineTo(3.2,2.4);g.fill();g.beginPath();g.moveTo(4,2.2);g.lineTo(4.4,.6);g.lineTo(4.9,2.2);g.fill()})},
 wpn(g,J,P){inW(g,J.hF,P.wpn,()=>{g.beginPath();g.moveTo(-1.3,-2.6);g.lineTo(-3.2,16);g.quadraticCurveTo(0,18.6,3.2,16);g.lineTo(1.3,-2.6);g.closePath();shape(g,lg(g,-3,0,3,0,'#4f3119','#8a6236','#5a3c20'),1.2);
   g.fillStyle=C('#c9c2b2');for(const[a,b]of[[-3.2,10],[3,12],[-2.6,14.6],[2.2,7]]){g.beginPath();g.moveTo(a,b);g.lineTo(a+(a<0?-2:2),b+.8);g.lineTo(a,b+1.6);g.fill()}})}};
RIG.boss={th:9,sh:9,tor:15,hr:5.5,ua:8.5,la:8.4,lw:5.4,aw:4.6,legF:'#4a4f5c',legB:'#2c3038',armF:'#565c6a',armB:'#2c3038',boot:'#1e2028',
 torso(g,J,P){inT(g,J,()=>{
   g.beginPath();g.moveTo(-7,1.6);g.lineTo(-8.4,-13);g.quadraticCurveTo(0,-17,8.4,-13);g.lineTo(7,1.6);g.lineTo(0,3.6);g.closePath();shape(g,lg(g,-8,0,8,0,'#262a32','#5a606e','#33373f'),1.5);
   if(!TINT){g.strokeStyle=`rgba(255,${120+Math.sin(tk*.1)*40|0},40,.95)`;g.lineWidth=.7;g.beginPath();g.moveTo(-3,-11);g.lineTo(-1,-7);g.lineTo(-3,-3);g.lineTo(0,0);g.moveTo(3,-12);g.lineTo(1.6,-8);g.lineTo(4,-5);g.stroke()}
   el(g,3,-12.6,5,3.4,.25);shape(g,lg(g,0,-16,0,-9,'#6e7584','#2c3038'),1.3);
   g.fillStyle=C('#ff7a2a');g.fillRect(-7.2,-2,14.4,1.4)})},
 head(g,J){inH(g,J,()=>{
   g.beginPath();g.moveTo(-3.6,-3.2);g.quadraticCurveTo(-7,-6,-6.4,-11);g.quadraticCurveTo(-5,-7,-1.6,-5);g.closePath();shape(g,C('#d8cfb8'),1);
   g.beginPath();g.moveTo(3,-4);g.quadraticCurveTo(7.6,-5.6,8.4,-10);g.quadraticCurveTo(6,-6.4,1.4,-5.6);g.closePath();shape(g,C('#d8cfb8'),1);
   g.beginPath();g.arc(0,-.4,5.4,Math.PI,0);g.lineTo(5.8,4.4);g.lineTo(-5,5);g.closePath();shape(g,lg(g,0,-6,0,5,'#6e7584','#2c3038'));
   if(!TINT){g.fillStyle='#ffb040';g.fillRect(.4,-.6,5.2,1.3);g.globalCompositeOperation='lighter';g.fillStyle='rgba(255,140,40,.4)';g.fillRect(-.6,-1.8,7.4,3.6);g.globalCompositeOperation='source-over'}})},
 wpn(g,J,P){inW(g,J.hF,P.wpn,()=>{g.save();g.scale(1.7,1.75);sword(g,17,2.4,true);g.restore()})}};

/* --- poses --- */
function basePose(onG,vx,vy,ph,t,maxSp){
  const P={bob:0,lean:0,lt1:0,ls1:0,lt2:0,ls2:0,au1:.4,al1:.9,au2:-.2,al2:.15,head:0,wpn:2,sx:1,sy:1,rot:0};
  const sp=Math.min(1,Math.abs(vx)/maxSp);
  if(onG&&sp>.06){const a=ph,b=ph+Math.PI;
    P.lt1=.62*Math.sin(a)*sp;P.ls1=P.lt1-1.15*Math.max(0,Math.cos(a))*sp-.08;
    P.lt2=.62*Math.sin(b)*sp;P.ls2=P.lt2-1.15*Math.max(0,Math.cos(b))*sp-.08;
    P.bob=(.7-Math.abs(Math.cos(a)))*1.2*sp;P.lean=.2*sp;P.head=-.1*sp;
    P.au2=-.7*Math.sin(a)*sp-.1;P.al2=P.au2+.6;P.au1=.35+.35*Math.sin(b)*sp;P.al1=P.au1+.7}
  else if(!onG){if(vy<0){P.lt1=1;P.ls1=-.15;P.lt2=-.35;P.ls2=-1}else{P.lt1=.45;P.ls1=.25;P.lt2=-.3;P.ls2=-.1}P.lean=.06;P.au2=-1.1;P.al2=-.6;P.au1=.9;P.al1=1.4}
  else{const br=Math.sin(t*.06);P.bob=br*.35;P.lt1=.14;P.ls1=-.04;P.lt2=-.14;P.ls2=.04;P.au2=-.12+br*.04;P.al2=.1;P.head=br*.03}
  return P;
}
const KSW=[
 {...FEEL.knightCombo[0],d:1,kb:1.8,lunge:1.4,reach:28,A:[3.1,2.7,3.5],B:[1.05,.85,.45],L:[-.18,.32]},
 {...FEEL.knightCombo[1],d:1.1,kb:1.8,lunge:1.4,reach:28,A:[.5,.25,-.1],B:[2.7,2.95,3.15],L:[.15,-.1]},
 {...FEEL.knightCombo[2],d:1.9,kb:4.2,lunge:2.6,reach:34,big:1,A:[3.5,3.3,3.95],B:[.95,.6,.25],L:[-.35,.55]}
];
const mix=(a,b,q)=>a.map((v,i)=>v+(b[i]-v)*q);
function heroPose(p,al){
  const c=fam(p),st=p.state,t=p.t+al,ph=lerp(p.runP,p.run,al);
  const P=basePose(p.onGround,p.vx,p.vy,ph,tk+al,1.9);
  if(c==='knight'){if(p.onGround&&Math.abs(p.vx)>.3){P.wpn=2.35;}else if(p.onGround){P.au1=.5;P.al1=1.3;P.wpn=2.05}else P.wpn=2.5}
  if(c==='ranger'){P.aim=.9+(p.onGround&&Math.abs(p.vx)>.3?.2:0);if(p.onGround&&Math.abs(p.vx)<.3){P.au1=.35;P.al1=.75}}
  if(c==='pyro'){P.wpn=2.95;if(p.onGround&&Math.abs(p.vx)<.3){P.au1=.45;P.al1=1}}
  if(st==='atk'){
    if(c==='knight'){const s=KSW[p.ci],R=[.5,1.3,2.05];let v;
      if(t<s.w){const q=ease(t/s.w);v=mix(R,s.A,q);P.lean=s.L[0]*q}
      else if(t<s.w+s.a){const q=eOut((t-s.w)/s.a);v=mix(s.A,s.B,q);P.lean=lerp(s.L[0],s.L[1],q)}
      else{const q=clamp((t-s.w-s.a)/s.r,0,1),qq=q<.45?0:ease((q-.45)/.55);v=mix(s.B,R,qq);P.lean=s.L[1]*(1-qq)}
      [P.au1,P.al1,P.wpn]=v;{const th=p.aimA||0;P.au1-=th;P.al1-=th;P.wpn-=th;P.head+=th*.3}if(p.onGround){P.lt1=.5;P.ls1=.25;P.lt2=-.45;P.ls2=-.15}P.au2=-.8;P.al2=-.3}
    if(c==='ranger'){const th=p.aimA||0,sh=!!p.shot;P.aim=1.57-th;P.au1=1.5-th;P.al1=1.57-th;P.au2=1.3-th;P.al2=2.5-th;P.head=th*.5;
      P.pull=sh?Math.max(0,3.3-(t-p.relT)*1.9):eOut(clamp(t/7,0,1))*2.4+clamp((t-7)/(CHG-7),0,1)*.9+(t>=CHG?Math.sin(tk*1.4)*.1:0);P.lean=sh?-.1:.05+clamp((t-7)/(CHG-7),0,1)*.06;if(p.onGround){P.lt1=.35;P.ls1=.2;P.lt2=-.4;P.ls2=-.2}}
    if(c==='pyro'){if(t<10){const q=ease(t/10);P.au1=lerp(.45,2.6,q);P.al1=lerp(1,3.2,q);P.wpn=lerp(2.95,3.7,q);P.lean=-.15*q;P.cast=1}
      else{const q=eOut(clamp((t-10)/5,0,1)),r=clamp((t-16)/8,0,1);P.au1=lerp(2.6,1.45,q)*(1-r)+.45*r;P.al1=lerp(3.2,1.55,q)*(1-r)+1*r;P.wpn=lerp(3.7,1.9,q)*(1-r)+2.95*r;P.lean=.25*q*(1-r)}
      if(p.onGround){P.lt1=.4;P.ls1=.2;P.lt2=-.4;P.ls2=-.15}}
  }
  if(c==='rogue')roguePose(P,p,st,t);
  if(c==='pyro'&&st==='atk'){const th=(p.aimA||0)*clamp((t-9)/4,0,1)*(1-clamp((t-16)/8,0,1));P.au1-=th;P.al1-=th;P.wpn-=th;P.head+=th*.4}
  if(st==='spin'){P.au1=1.57;P.al1=1.57;P.wpn=1.57;P.au2=-1.4;P.al2=-1.5;P.lean=0;P.lt1=.4;P.ls1=.2;P.lt2=-.4;P.ls2=-.2}
  if(st==='volley'){const q=clamp(t/10,0,1);{const th=p.aimA||0;P.aim=1.57-th;P.au1=1.6-th;P.al1=1.57-th;P.au2=1.3-th;P.al2=2.5-th;P.head=th*.5}P.pull=t<10?eOut(q)*2.8:Math.max(0,2.8-(t-10)*1.4);P.lean=-.12;P.lt1=.5;P.ls1=.3;P.lt2=-.3;P.ls2=-.3}
  if(st==='nova'){if(t<14){const q=ease(t/14);P.au1=lerp(.45,.2,q);P.al1=lerp(1,.4,q);P.au2=-.2;P.lean=.2*q;P.lt1=.8*q;P.ls1=-.5*q;P.lt2=-.5*q;P.ls2=-.9*q;P.wpn=2.95}
    else{const q=eOut(clamp((t-14)/5,0,1));P.au1=lerp(.2,3,q);P.al1=lerp(.4,3.1,q);P.au2=lerp(-.2,-2.8,q);P.al2=lerp(.1,-3,q);P.wpn=3.1;P.lean=-.1;P.cast=1}}
  if(st==='parry'){const q=eOut(clamp(t/4,0,1)),rq=p.parried?clamp((t-8)/8,0,1):clamp((t-14)/10,0,1),k=q*(1-rq);P.au1=lerp(P.au1,1.25,k);P.al1=lerp(P.al1,2.55,k);P.wpn=lerp(P.wpn,3.05,k);P.au2=lerp(P.au2,1,k);P.al2=lerp(P.al2,1.9,k);P.lean=-.12*k;P.head=-.1*k;if(p.onGround){P.lt1=.45*k;P.ls1=.2*k;P.lt2=-.5*k;P.ls2=-.2*k}}
  if(st==='hurt'){P.lean=-.35;P.head=-.3;P.au1=1.8;P.al1=2.4;P.au2=-1.6;P.al2=-2;P.wpn=2.8}
  if(st==='drink'){P.au2=2.5;P.al2=3.6;P.head=-.3;P.lean=-.08;P.flask=1}
  if(p.land>0){const q=(p.land-al)/7;P.sy=1-.16*q;P.sx=1+.12*q}
  if(p.jsq>0){const q=(p.jsq-al)/7;P.sy=1+.12*q;P.sx=1-.08*q}
  if(st==='roll'){const q=clamp(t/18,0,1);P.rot=q*6.283;P.lt1=1.6;P.ls1=-1.3;P.lt2=1.3;P.ls2=-1.5;P.au1=1.4;P.al1=2.6;P.au2=1.2;P.al2=2.4;P.lean=.6;P.bob=4;P.wpn=1.2;P.aim=1;P.head=.3}
  if(st==='dead'){P.dead=Math.min(1,t/20)}
  return P;
}
/* how far through its stride a walking foe is. It adds up over time: the old clock-times-speed jumped to a random leg position
   every time the speed changed. A foe that backs away steps backwards. Kept on the drawn foe, so guests online work it out too. */
function stride(e,al,k,cap,m,rest){const n=tk+al,d=clamp(n-(e._wt??n),0,3);e._wt=n;const s=e.vx*e.face<-.1?-1:1,v=k*s*Math.min(cap,Math.abs(e.vx)*m+rest);return e._wp=(e._wp??n*v)+d*v}
function enemyPose(e,al){
  const t=e.t+al,ph=e.ph+stride(e,al,.32,1.8,1,.4);
  const P=basePose(e.onGround,e.vx,e.vy,ph,tk+al+e.ph,1.4);P.wpn=1;
  const k=e.k,s=e.st;
  if(k==='goblin'){P.wpn=1.3;if(s==='wind'){const q=clamp(t/26,0,1);P.au1=lerp(.4,2.7,eOut(q));P.al1=lerp(.9,2.3,eOut(q));P.wpn=lerp(1.3,2.9,q);P.lean=-.2;P.bob=1.2;P.lt1=.6;P.ls1=-.4;P.lt2=-.5;P.ls2=-.8}
    if(s==='lunge'){P.au1=1.6;P.al1=1.6;P.wpn=1.6;P.lean=.55;P.lt1=.8;P.ls1=.4;P.lt2=-.8;P.ls2=-.4}}
  if(k==='skeleton'){P.aim=.8;if(s==='draw'){const q=clamp(t/30,0,1);const a=e.aimA||0;P.aim=1.57-a;P.au1=1.5-a;P.al1=1.57-a;P.au2=1.3-a;P.al2=2.5-a;P.head=a*.4;P.pull=eOut(q)*2.6}}
  if(k==='ogre'){P.wpn=.9;if(s==='wind'){const q=eOut(clamp(t/40,0,1));P.au1=lerp(.4,3.35,q);P.al1=lerp(.9,3.6,q);P.wpn=lerp(.9,3.9,q);P.lean=-.25*q}
    if(s==='smash'){const q=eOut(clamp(t/4,0,1));P.au1=lerp(3.35,1,q);P.al1=lerp(3.6,.7,q);P.wpn=lerp(3.9,.45,q);P.lean=.45*q;P.lt1=.5;P.ls1=.2;P.lt2=-.5;P.ls2=-.2}
    if(s==='rest'){P.au1=1;P.al1=.7;P.wpn=.45;P.lean=.3*(1-clamp(t/40,0,1))}}
  if(k==='boss'){P.wpn=1.1;
    if(s==='slamW'){const q=eOut(clamp(t/30,0,1));P.au1=lerp(.4,3.3,q);P.al1=lerp(.9,3.5,q);P.wpn=lerp(1.1,3.9,q);P.lean=-.25*q}
    if(s==='slam'){const q=eOut(clamp(t/4,0,1));P.au1=lerp(3.3,1,q);P.al1=lerp(3.5,.7,q);P.wpn=lerp(3.9,.4,q);P.lean=.5*q;P.lt1=.6;P.ls1=.3;P.lt2=-.5;P.ls2=-.2}
    if(s==='chargeW'){P.lean=-.1;P.au1=.3;P.al1=.2;P.wpn=-.6;P.lt1=.5;P.ls1=-.3;P.lt2=-.6;P.ls2=-.9;P.bob=2}
    if(s==='charge'){P.lean=.55;P.au1=1.5;P.al1=1.55;P.wpn=1.6}
    if(s==='leapW'){P.bob=3;P.lt1=.9;P.ls1=-.6;P.lt2=-.4;P.ls2=-1.1;P.au1=.1;P.wpn=.5}
    if(s==='leap'){P.au1=3;P.al1=3.1;P.wpn=3.3;P.au2=-2.6;P.al2=-2.8}
    if(s==='rest'){P.au1=1;P.al1=.8;P.wpn=.5;P.lean=.2*(1-clamp(t/40,0,1))}}
  BPOSE[k]?.(P,s,t);
  if(e.dead)P.dead=Math.min(1,e.dt/14);
  return P;
}

/* --- verlet cloth for capes and plumes --- */
function mkChain(n,x,y,seg){return{seg,pts:Array.from({length:n},(_,i)=>({x,y:y+i*seg,ox:x,oy:y+i*seg}))}}
function updChain(ch,ax,ay,wind,grav,floor){
  const P=ch.pts;P[0].x=P[0].ox=ax;P[0].y=P[0].oy=ay;
  for(let i=1;i<P.length;i++){const q=P[i],vx=(q.x-q.ox)*.9,vy=(q.y-q.oy)*.9;q.ox=q.x;q.oy=q.y;q.x+=vx+wind+Math.sin(tk*.11+i)*.03;q.y+=vy+grav}
  for(let k=0;k<4;k++)for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,f=(d-ch.seg)/d;if(i===1){b.x-=dx*f;b.y-=dy*f}else{a.x+=dx*f*.5;a.y+=dy*f*.5;b.x-=dx*f*.5;b.y-=dy*f*.5}}
  for(const q of P)if(q.y>floor)q.y=floor;
}
function ribbon(g,ch,w0,w1,c1,c2,ox,oy){
  const P=ch.pts,n=P.length,L=[],R=[];
  for(let i=0;i<n;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,w=lerp(w0,w1,i/(n-1))/2,nx=-dy/d*w,ny=dx/d*w;
    L.push([P[i].x+ox+nx,P[i].y+oy+ny]);R.push([P[i].x+ox-nx,P[i].y+oy-ny])}
  g.beginPath();g.moveTo(L[0][0],L[0][1]);
  for(let i=1;i<n;i++){const m=[(L[i-1][0]+L[i][0])/2,(L[i-1][1]+L[i][1])/2];g.quadraticCurveTo(L[i-1][0],L[i-1][1],m[0],m[1])}
  g.lineTo(L[n-1][0],L[n-1][1]);g.lineTo(R[n-1][0],R[n-1][1]);
  for(let i=n-2;i>=0;i--){const m=[(R[i+1][0]+R[i][0])/2,(R[i+1][1]+R[i][1])/2];g.quadraticCurveTo(R[i+1][0],R[i+1][1],m[0],m[1])}
  g.closePath();shape(g,C(c1),1.2);
  if(c2&&!TINT){g.strokeStyle=c2;g.lineWidth=.5;g.beginPath();for(let i=1;i<n-1;i++){g.moveTo(P[i].x+ox,P[i].y+oy);g.lineTo(P[i+1].x+ox,P[i+1].y+oy)}g.stroke()}
}
const CAPE={knight:['#6e1a26','#3e0e16',7,3.4],ranger:['#2a4a2a','#18301a',5.5,2.6],pyro:['#3e1424','#24080f',6.5,3]};
