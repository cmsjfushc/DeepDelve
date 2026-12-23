/* Deepdelve: a body of its own for every boss below floor 16 (they used to be recoloured older bosses). Each is drawn
   from one of a dozen body plans (robed figure, armoured warrior, beast, giant, serpent, floating orb or eye, machine,
   moth, tree, ghost, coral) with its own colours, head, weapon and details, sized to its own hitbox. Drawn with the
   origin at the boss's feet, facing right (DRAW[k] is called with the canvas already moved there). Hit flashes come
   through TINT. They lean back and lift what they hold while winding up (a state ending in W). */
const DA={};
{const F=c=>TINT||c,T=(e,al)=>tk+(al||0),wind=e=>/W$/.test(e.st||''),act=e=>!!e.st&&!/W$/.test(e.st)&&!/^(walk|rest|intro|phase|idle|sunk|emerge|appear|rise|roar)$/.test(e.st);
  const ell=(g,x,y,rx,ry,c,r=0)=>{g.fillStyle=F(c);g.beginPath();g.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),r,0,6.283);g.fill()};
  const poly=(g,pts,c)=>{g.fillStyle=F(c);g.beginPath();g.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.closePath();g.fill()};
  const line=(g,x1,y1,x2,y2,c,w)=>{g.strokeStyle=F(c);g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()};
  const glow=(g,x,y,r,rgb,a)=>{if(TINT)return;g.save();g.globalCompositeOperation='lighter';const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`rgba(${rgb},${a})`);gr.addColorStop(1,`rgba(${rgb},0)`);g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2);g.restore()};
  const eyes=(g,x,y,sp,r,rgb)=>{ell(g,x-sp,y,r,r*.8,`rgb(${rgb})`);ell(g,x+sp,y,r,r*.8,`rgb(${rgb})`);glow(g,x,y,r*6,rgb,.35)};
  /* items held at the hand */
  const ITEM={
   staff:(g,s,c,gl)=>{line(g,0,s*.5,0,-s*.9,'#3a2a1a',s*.07);ell(g,0,-s*.95,s*.12,s*.12,c);glow(g,0,-s*.95,s*.45,gl,.5)},
   lantern:(g,s,c,gl)=>{line(g,0,0,0,s*.25,'#2a2020',s*.03);poly(g,[-s*.1,s*.25,s*.1,s*.25,s*.13,s*.5,-s*.13,s*.5],'#2a2020');ell(g,0,s*.38,s*.07,s*.09,c);glow(g,0,s*.38,s*.5,gl,.55)},
   bell:(g,s,c)=>{line(g,0,0,0,s*.15,'#3a2a1a',s*.04);poly(g,[-s*.08,s*.15,s*.08,s*.15,s*.18,s*.48,-s*.18,s*.48],c);ell(g,0,s*.5,s*.05,s*.05,'#2a2020')},
   scythe:(g,s,c)=>{line(g,0,s*.5,0,-s*.8,'#3a2a1a',s*.06);g.strokeStyle=F(c);g.lineWidth=s*.07;g.beginPath();g.arc(-s*.25,-s*.8,s*.28,-.2,Math.PI*.55,true);g.stroke()},
   book:(g,s,c)=>{poly(g,[-s*.15,-s*.12,s*.15,-s*.16,s*.15,s*.12,-s*.15,s*.12],c);poly(g,[-s*.12,-s*.1,s*.12,-s*.13,s*.12,s*.09,-s*.12,s*.09],'#e8dcc0')},
   scales:(g,s,c)=>{line(g,0,s*.3,0,-s*.25,c,s*.03);line(g,-s*.3,-s*.25,s*.3,-s*.25,c,s*.03);for(const x of[-s*.3,s*.3]){line(g,x,-s*.25,x,-s*.08,c,s*.015);ell(g,x,-s*.06,s*.1,s*.03,c)}},
   shears:(g,s,c)=>{line(g,0,0,s*.45,-s*.2,c,s*.04);line(g,0,0,s*.45,s*.05,c,s*.04);ell(g,-s*.03,0,s*.06,s*.06,'#3a2a1a')},
   censer:(g,s,c,gl)=>{line(g,0,0,0,s*.3,'#3a3a3a',s*.02);ell(g,0,s*.36,s*.09,s*.08,c);glow(g,0,s*.36,s*.4,gl,.45)},
   horn:(g,s,c)=>{poly(g,[0,-s*.03,s*.4,-s*.12,s*.45,s*.12,0,s*.03],c);ell(g,s*.43,0,s*.04,s*.13,'#1a1410')},
   key:(g,s,c)=>{line(g,0,s*.4,0,-s*.25,c,s*.06);g.strokeStyle=F(c);g.lineWidth=s*.05;g.beginPath();g.arc(0,-s*.35,s*.1,0,6.283);g.stroke();line(g,0,s*.3,s*.12,s*.3,c,s*.05)}};
  const WEP={
   greatsword:(g,s,c)=>{line(g,0,s*.06,0,-s*.85,c,s*.07);line(g,-s*.13,0,s*.13,0,'#5a4a2a',s*.05);line(g,0,0,0,s*.14,'#3a2a1a',s*.05)},
   hammer:(g,s,c)=>{line(g,0,s*.2,0,-s*.6,'#3a2a1a',s*.05);poly(g,[-s*.16,-s*.75,s*.16,-s*.75,s*.16,-s*.55,-s*.16,-s*.55],c)},
   axe:(g,s,c)=>{line(g,0,s*.2,0,-s*.65,'#3a2a1a',s*.05);poly(g,[0,-s*.65,s*.24,-s*.75,s*.28,-s*.45,0,-s*.5],c)},
   spear:(g,s,c)=>{line(g,0,s*.3,0,-s*.9,'#3a2a1a',s*.04);poly(g,[-s*.05,-s*.9,s*.05,-s*.9,0,-s*1.08],c)},
   whip:(g,s,c,t)=>{g.strokeStyle=F(c);g.lineWidth=s*.025;g.beginPath();g.moveTo(0,0);for(let i=1;i<=8;i++)g.lineTo(i*s*.08,Math.sin(t*.15+i*.8)*s*.05+i*s*.03);g.stroke()},
   shield:(g,s,c)=>{poly(g,[-s*.22,-s*.35,s*.22,-s*.35,s*.22,s*.1,0,s*.32,-s*.22,s*.1],c);poly(g,[-s*.15,-s*.28,s*.15,-s*.28,s*.15,s*.06,0,s*.24,-s*.15,s*.06],'rgba(0,0,0,.25)')}};
  /* ---------- body plans ---------- */
  DA.robed=(g,e,al,o)=>{const w=e.w,h=e.h,t=T(e,al),b=Math.sin(t*.07)*h*.02,W=wind(e),A=act(e);
    if(o.wings){const fl=Math.sin(t*.12)*.15;g.save();g.translate(0,-h*.65+b);for(const sd of[-1,1]){g.save();g.scale(sd,1);g.rotate(fl*sd);poly(g,[0,0,w*1.1,-h*.35,w*1.3,-h*.05,w*.9,h*.25,w*.3,h*.2],o.wings);g.restore()}g.restore()}
    poly(g,[-w*.6,0,w*.6,0,w*.38,-h*.7+b,-w*.38,-h*.7+b],o.robe);
    if(o.tatters)for(let i=0;i<6;i++){const x=-w*.6+i*w*.24;poly(g,[x,0,x+w*.12,0,x+w*.06,h*.06+Math.sin(t*.2+i)*h*.015],o.robe)}
    poly(g,[-w*.08,0,w*.08,0,w*.05,-h*.68+b,-w*.05,-h*.68+b],o.trim||'rgba(0,0,0,.25)');
    const hx=0,hy=-h*.8+b,hr=Math.max(w*.22,h*.09);
    if(o.head==='skull'){ell(g,hx,hy,hr,hr*1.1,'#e8e0cc');eyes(g,hx+hr*.25,hy,hr*.35,hr*.22,o.eye||'255,80,60')}
    else if(o.head==='veil'){ell(g,hx,hy,hr*1.1,hr*1.25,o.veil||'#e8eef8');if(o.tears)for(const s of[-1,1])line(g,hx+s*hr*.35,hy,hx+s*hr*.35,hy+hr*1.5+Math.sin(t*.1)*hr*.2,'rgba(160,200,255,.8)',hr*.12)}
    else if(o.head==='face'){ell(g,hx,hy,hr*.9,hr,o.skin||'#d8c8b0');eyes(g,hx+hr*.3,hy-hr*.1,hr*.3,hr*.12,o.eye||'40,40,60')}
    else{ell(g,hx,hy,hr*1.1,hr*1.15,o.hood||o.robe);ell(g,hx+hr*.25,hy+hr*.1,hr*.7,hr*.75,'#0a0a10');if(!o.faceless)eyes(g,hx+hr*.35,hy,hr*.28,hr*.13,o.eye||'255,220,140')}
    if(o.hat==='mitre')poly(g,[hx-hr*.8,hy-hr*.8,hx+hr*.8,hy-hr*.8,hx,hy-hr*2.6],o.trim||'#d8c890');
    if(o.hat==='crown')poly(g,[hx-hr*.9,hy-hr*.9,hx+hr*.9,hy-hr*.9,hx+hr*.9,hy-hr*1.7,hx+hr*.45,hy-hr*1.2,hx,hy-hr*1.9,hx-hr*.45,hy-hr*1.2,hx-hr*.9,hy-hr*1.7],o.crownC||'#e8c04a');
    if(o.hat==='icecrown')for(let i=-2;i<=2;i++)poly(g,[hx+i*hr*.4-hr*.15,hy-hr*.9,hx+i*hr*.4+hr*.15,hy-hr*.9,hx+i*hr*.4,hy-hr*(1.8+Math.abs(2-Math.abs(i))*.4)],'#cfeaff');
    if(o.hat==='wide'){ell(g,hx,hy-hr*.8,hr*2,hr*.35,o.hood||'#4a3a2a');ell(g,hx,hy-hr*1.2,hr*.9,hr*.6,o.hood||'#4a3a2a')}
    if(o.halo){g.strokeStyle=F(o.halo);g.lineWidth=h*.025;g.beginPath();g.ellipse(hx,hy-hr*1.5,hr*1.3,hr*.35,0,0,6.283);g.stroke();glow(g,hx,hy-hr*1.5,hr*3,o.haloG||'255,230,160',.3)}
    if(o.item){const ra=W?-1.1:A?.5:-.15+Math.sin(t*.05)*.05;g.save();g.translate(w*.32,-h*.62+b);g.rotate(ra);line(g,0,0,0,h*.25,o.robe,w*.18);g.translate(0,h*.27);g.rotate(-ra*.6);ITEM[o.item](g,h*.55,o.itemC||'#c8a050',o.gl||'255,200,120');g.restore()}};
  DA.armored=(g,e,al,o)=>{const w=e.w,h=e.h,t=T(e,al),W=wind(e),A=act(e),st=Math.sin(t*.12)*(e.vx?1:0);
    if(o.cape)poly(g,[-w*.35,-h*.75,w*.1,-h*.75,w*.05,-h*.05,-w*.7,-h*.02+Math.sin(t*.1)*h*.02],o.cape);
    poly(g,[-w*.3,0,-w*.08,0,-w*.1+st*w*.05,-h*.42,-w*.3,-h*.42],o.dark);poly(g,[w*.08,0,w*.3,0,w*.3,-h*.42,w*.1-st*w*.05,-h*.42],o.dark);
    poly(g,[-w*.42,-h*.4,w*.42,-h*.4,w*.48,-h*.78,-w*.48,-h*.78],o.plate);line(g,-w*.4,-h*.45,w*.4,-h*.45,o.trim||'#8a7040',h*.03);
    if(o.hole){ell(g,0,-h*.6,w*.12,w*.12,'#000');glow(g,0,-h*.6,w*.5,o.holeG||'200,160,255',.5)}
    ell(g,-w*.45,-h*.76,w*.18,h*.06,o.trim||o.plate);ell(g,w*.45,-h*.76,w*.18,h*.06,o.trim||o.plate);
    const hy=-h*.88,hr=Math.max(w*.2,h*.08);
    if(o.helm==='horned'){poly(g,[-hr,hy-hr*.4,-hr*1.8,hy-hr*1.8,-hr*.4,hy-hr],'#e8dcc0');poly(g,[hr,hy-hr*.4,hr*1.8,hy-hr*1.8,hr*.4,hy-hr],'#e8dcc0')}
    poly(g,[-hr,hy+hr,hr,hy+hr,hr*1.05,hy-hr,-hr*1.05,hy-hr],o.plate);line(g,-hr*.1,hy,hr*.9,hy,'#0a0a10',hr*.25);glow(g,hr*.5,hy,hr*2,o.eye||'255,120,80',.45);
    if(o.helm==='crowned')poly(g,[-hr,hy-hr,hr,hy-hr,hr,hy-hr*1.8,hr*.5,hy-hr*1.3,0,hy-hr*2,-hr*.5,hy-hr*1.3,-hr,hy-hr*1.8],o.crownC||'#e8c04a');
    if(o.helm==='plume')poly(g,[-hr*.2,hy-hr,hr*.2,hy-hr,-hr*1.4,hy-hr*2.2+Math.sin(t*.1)*hr*.2],o.plumeC||'#c02828');
    if(o.off){g.save();g.translate(-w*.38,-h*.55);(WEP[o.off]||ITEM[o.off])(g,h*.55,o.offC||o.plate,t);g.restore()}
    if(o.pet){g.save();g.translate(w*.7,0);const s=h*.35;ell(g,0,-s*.45,s*.6,s*.28,o.petC||'#5a4a3a');for(const x of[-s*.4,s*.35])line(g,x,-s*.3,x,0,o.petC||'#5a4a3a',s*.1);ell(g,s*.6,-s*.6,s*.25,s*.2,o.petC||'#5a4a3a');eyes(g,s*.7,-s*.65,s*.05,s*.04,'255,80,40');g.restore()}
    const ra=W?-2.2:A?.9:-.3+Math.sin(t*.06)*.05;g.save();g.translate(w*.42,-h*.72);g.rotate(ra);line(g,0,0,0,h*.28,o.plate,w*.18);g.translate(0,h*.3);g.rotate(-ra-.2+(W?2.4:A?-.4:.3));WEP[o.wep](g,h*.6,o.wepC||'#c8ccd4',t);g.restore()};
  DA.hulk=(g,e,al,o)=>{const w=e.w,h=e.h,t=T(e,al),W=wind(e),A=act(e),br=Math.sin(t*.05)*h*.012;
    poly(g,[-w*.3,0,-w*.05,0,-w*.1,-h*.35,-w*.35,-h*.35],o.dark);poly(g,[w*.05,0,w*.3,0,w*.32,-h*.35,w*.1,-h*.35],o.dark);
    ell(g,0,-h*.58+br,w*.62,h*.3,o.skin);ell(g,-w*.1,-h*.72+br,w*.5,h*.18,o.dark);
    if(o.rocks)for(let i=0;i<5;i++)ell(g,-w*.45+i*w*.2,-h*.82+br-Math.sin(i)*h*.03,w*.1,h*.04,o.rocks);
    if(o.moss)for(let i=0;i<7;i++)ell(g,-w*.5+i*w*.16,-h*.78+br,w*.06,h*.02,o.moss);
    if(o.lava){g.strokeStyle=F(o.lava);g.lineWidth=w*.03;for(let i=0;i<4;i++){g.beginPath();g.moveTo(-w*.3+i*w*.2,-h*.4);g.lineTo(-w*.25+i*w*.2,-h*.6);g.lineTo(-w*.32+i*w*.2,-h*.75);g.stroke()}glow(g,0,-h*.6,w*.7,o.lavaG||'255,140,40',.35)}
    const hr=w*.17;ell(g,w*.28,-h*.84+br,hr,hr*.9,o.skin);eyes(g,w*.33,-h*.85+br,hr*.35,hr*.18,o.eye||'255,200,80');
    if(o.crowns)for(let i=0;i<o.crowns;i++)poly(g,[w*.28-hr,-h*.84-hr*(1+i*.7),w*.28+hr,-h*.84-hr*(1+i*.7),w*.28+hr,-h*.84-hr*(1.6+i*.7),w*.28,-h*.84-hr*(1.25+i*.7),w*.28-hr,-h*.84-hr*(1.6+i*.7)],i%2?'#e8c04a':'#c89a30');
    if(o.shrooms)for(let i=0;i<4;i++){const x=-w*.4+i*w*.22;line(g,x,-h*.8,x,-h*.86,'#e8e0c8',w*.025);ell(g,x,-h*.87,w*.06,h*.02,o.shrooms)}
    for(const sd of[-1,1]){const ra=(W?-1.6:A?.6:.15)*(sd>0?1:.5);g.save();g.translate(sd*w*.5,-h*.7+br);g.rotate(sd>0?ra:-.1);line(g,0,0,0,h*.5,o.skin,w*.2);ell(g,0,h*.52,w*.15,w*.13,o.dark);g.restore()}};
  DA.serpent=(g,e,al,o)=>{const w=e.w,h=e.h,t=T(e,al),ox=lerp(e.px,e.x,al)+e.w/2,oy=lerp(e.py,e.y,al)+e.h,hx=e.x+e.w/2,hy=e.y+e.h*.4;
    const Tr=e._str||(e._str=[]);if(!Tr.length||Math.hypot(Tr[0][0]-hx,Tr[0][1]-hy)>2){Tr.unshift([hx,hy]);if(Tr.length>90)Tr.length=90}
    const n=o.n||10,R=Math.min(w,h)*.42;for(let i=n;i>=1;i--){const k=i*6;let px,py;if(Tr[k]){px=Tr[k][0];py=Tr[k][1]}else{px=hx-(e.face||1)*i*R*.9;py=hy+Math.sin(t*.1+i)*R*.3}
      const sx=(px-ox)*(e.face||1),sy=py-oy+Math.sin(t*.12+i*.7)*R*.15,r=R*(1-i/(n+3));ell(g,sx,sy,r*1.05,r,i%2?o.c1:o.c2);
      if(o.stars&&i%2)ell(g,sx+r*.3,sy-r*.3,r*.12,r*.12,'#fff');if(o.fins&&i%3===0)poly(g,[sx-r*.3,sy-r*.8,sx+r*.3,sy-r*.8,sx,sy-r*1.6],o.fins)}
    const hr=R*1.15;g.save();g.translate(0,-h*.6);ell(g,0,0,hr*1.2,hr,o.c1);if(o.ring){g.strokeStyle=F(o.ring);g.lineWidth=hr*.2;g.beginPath();g.arc(hr*.6,0,hr*.55,0,6.283);g.stroke();ell(g,hr*.6,0,hr*.35,hr*.35,'#120a08')}
    else{const op=wind(e)?.5:.15;poly(g,[hr*.6,-hr*.1,hr*1.7,-hr*.5-op*hr,hr*1.1,-hr*.05],o.c2);poly(g,[hr*.6,hr*.1,hr*1.7,hr*.5+op*hr,hr*1.1,hr*.05],o.c2)}
    if(o.horns)for(const sd of[-1,1])poly(g,[-hr*.2,sd*hr*.6,hr*.2,sd*hr*.7,-hr*.9,sd*hr*1.5],o.horns);eyes(g,hr*.4,-hr*.35,hr*.22,hr*.13,o.eye||'255,240,150');
    if(o.stars)glow(g,0,0,hr*3,o.starG||'190,170,255',.35);g.restore()};
  DA.orb=(g,e,al,o)=>{const w=e.w,h=e.h,t=T(e,al),cy=-h*.55,r=Math.min(w,h)*.36;
    if(o.tent)for(let i=0;i<o.tent;i++){const a=(i/(o.tent-1)-.5)*1.6;g.strokeStyle=F(o.tc||o.dark);g.lineWidth=r*.16;g.beginPath();g.moveTo(Math.sin(a)*r*.6,cy+r*.6);g.quadraticCurveTo(Math.sin(a)*r*1.3+Math.sin(t*.1+i)*r*.3,cy+r*1.4,Math.sin(a)*r*.9+Math.sin(t*.08+i*2)*r*.5,cy+r*2.2);g.stroke()}
    if(o.chains)for(const sd of[-1,1])line(g,sd*r*.8,cy,sd*w*.9,cy-h*.6,'#4a4450',r*.08);
    if(o.rings){g.strokeStyle=F(o.rings);g.lineWidth=r*.07;for(let i=0;i<2;i++){g.beginPath();g.ellipse(0,cy,r*(1.6+i*.35),r*.4,t*.01*(i?1:-1)+i,0,6.283);g.stroke()}}
    glow(g,0,cy,r*3,o.g||'255,200,120',.4);
    if(o.crescent){ell(g,0,cy,r,r,o.core);ell(g,r*.45,cy-r*.1,r*.85,r*.9,'#0a0c14');for(let i=0;i<5;i++){const a=t*.02+i*1.26;poly(g,[Math.cos(a)*r*1.7,cy+Math.sin(a)*r*1.2,Math.cos(a)*r*1.7+r*.2,cy+Math.sin(a)*r*1.2+r*.1,Math.cos(a)*r*1.7,cy+Math.sin(a)*r*1.2+r*.3],o.core)}}
    else{ell(g,0,cy,r,r,o.core);ell(g,0,cy,r*.75,r*.75,o.mid||o.core)}
    if(o.eye){ell(g,r*.15,cy,r*.5,r*.32,'#f4f0e6');ell(g,r*.25,cy,r*.2,r*.25,o.eye);ell(g,r*.25,cy,r*.08,r*.18,'#000')}
    if(o.veins){g.strokeStyle=F(o.veins);g.lineWidth=r*.06;for(let i=0;i<5;i++){const a=i*1.25+t*.005;g.beginPath();g.moveTo(0,cy);g.lineTo(Math.cos(a)*r*.9,cy+Math.sin(a)*r*.9);g.stroke()}const p=1+Math.sin(t*.15)*.08;ell(g,0,cy,r*.35*p,r*.35*p,o.heart||'#ffcc66')}
    if(o.crown)poly(g,[-r*.6,cy-r*.9,r*.6,cy-r*.9,r*.6,cy-r*1.5,r*.3,cy-r*1.15,0,cy-r*1.6,-r*.3,cy-r*1.15,-r*.6,cy-r*1.5],'#e8c04a');
    if(o.orbit)for(let i=0;i<o.orbit;i++){const a=t*.04+i*6.283/o.orbit;ell(g,Math.cos(a)*r*1.9,cy+Math.sin(a)*r*.9,r*.16,r*.2,o.oc||o.core);glow(g,Math.cos(a)*r*1.9,cy+Math.sin(a)*r*.9,r*.5,o.g||'255,220,120',.4)}
    if(o.ear){g.strokeStyle=F(o.ear);g.lineWidth=r*.12;for(let i=1;i<=3;i++){g.beginPath();g.arc(0,cy,r*(1+i*.35),-1+Math.sin(t*.05)*.1,1+Math.sin(t*.05)*.1);g.stroke()}}};
  DA.machine=(g,e,al,o)=>{const w=e.w,h=e.h,t=T(e,al),W=wind(e);
    poly(g,[-w*.45,0,w*.45,0,w*.4,-h*.75,-w*.4,-h*.75],o.metal);poly(g,[-w*.45,-h*.05,w*.45,-h*.05,w*.45,0,-w*.45,0],o.dark);
    for(let i=0;i<5;i++)ell(g,-w*.36+i*w*.18,-h*.04,w*.05,w*.05,'#2a2a30');
    if(o.kind==='organ'){for(let i=0;i<7;i++){const ph=h*(.35+((i*5)%4)*.12);poly(g,[-w*.38+i*w*.11,-h*.72,-w*.3+i*w*.11,-h*.72,-w*.3+i*w*.11,-h*.72-ph,-w*.38+i*w*.11,-h*.72-ph],i%2?o.trim:o.metal);glow(g,-w*.34+i*w*.11,-h*.72-ph,w*.15,o.g,.35)}}
    if(o.kind==='clock'){ell(g,0,-h*.45,w*.3,w*.3,'#e8e0c8');g.strokeStyle=F('#2a2020');g.lineWidth=w*.015;for(let i=0;i<12;i++){const a=i*.5236;line(g,Math.cos(a)*w*.25,-h*.45+Math.sin(a)*w*.25,Math.cos(a)*w*.28,-h*.45+Math.sin(a)*w*.28,'#2a2020',w*.015)}
      line(g,0,-h*.45,Math.cos(t*.05)*w*.2,-h*.45+Math.sin(t*.05)*w*.2,'#2a2020',w*.02);const pe=Math.sin(t*.06)*.6;line(g,0,-h*.15,Math.sin(pe)*w*.3,-h*.15+Math.cos(pe)*h*.25,o.trim,w*.03);ell(g,Math.sin(pe)*w*.3,-h*.15+Math.cos(pe)*h*.25,w*.07,w*.07,o.trim)}
    if(o.kind==='furnace'){poly(g,[-w*.22,-h*.15,w*.22,-h*.15,w*.22,-h*.45,-w*.22,-h*.45],'#1a0a06');const fl=.6+Math.sin(t*.3)*.2;ell(g,0,-h*.25,w*.18,h*.12*fl,'#ff9a3a');glow(g,0,-h*.3,w*.6,'255,140,40',.5);for(const x of[-w*.3,w*.3])poly(g,[x-w*.06,-h*.75,x+w*.06,-h*.75,x+w*.05,-h*1.05,x-w*.05,-h*1.05],o.dark)}
    for(const sd of[-1,1]){const ra=(W?-1.4:.2)*(sd>0?1:.4);g.save();g.translate(sd*w*.45,-h*.6);g.rotate(sd>0?ra:-.2);line(g,0,0,0,h*.35,o.trim||o.metal,w*.1);ell(g,0,h*.37,w*.08,w*.08,o.dark);if(sd>0&&o.wep){g.translate(0,h*.37);WEP[o.wep](g,h*.5,o.wepC||'#9aa0a8',t)}g.restore()}
    eyes(g,w*.15,-h*.65,w*.08,w*.035,o.eye||'140,255,180')};
  DA.moth=(g,e,al,o)=>{const w=e.w,h=e.h,t=T(e,al),fl=Math.sin(t*.25)*.35,cy=-h*.55;
    for(const sd of[-1,1]){g.save();g.translate(0,cy);g.scale(sd,1);g.rotate(fl*sd*.5);poly(g,[0,0,w*1.3,-h*.55,w*1.5,-h*.1,w*.6,h*.05],o.w1);poly(g,[0,h*.05,w*1.1,h*.15,w*.9,h*.45,w*.2,h*.25],o.w2);ell(g,w*.9,-h*.25,w*.18,h*.09,o.spot||'#f8e8c0');ell(g,w*.9,-h*.25,w*.08,h*.04,'#2a1a10');g.restore()}
    ell(g,0,cy,w*.16,h*.32,o.body);for(let i=0;i<4;i++)line(g,-w*.13,cy+h*(-.05+i*.08),w*.13,cy+h*(-.05+i*.08),'rgba(0,0,0,.3)',h*.015);
    ell(g,0,cy-h*.32,w*.14,w*.13,o.body);eyes(g,w*.04,cy-h*.33,w*.06,w*.05,o.eye||'255,230,160');for(const sd of[-1,1])line(g,sd*w*.05,cy-h*.4,sd*w*.25,cy-h*.6,o.body,w*.025);
    if(o.candle){poly(g,[-w*.05,cy-h*.62,w*.05,cy-h*.62,w*.05,cy-h*.5,-w*.05,cy-h*.5],'#f0e8d0');ell(g,0,cy-h*.67,w*.03,h*.04,'#ffd060');glow(g,0,cy-h*.67,w*.6,'255,220,120',.55)}};
  DA.tree=(g,e,al,o)=>{const w=e.w,h=e.h,t=T(e,al),W=wind(e),sw=Math.sin(t*.05)*.05;
    poly(g,[-w*.22,0,w*.22,0,w*.14,-h*.6,-w*.14,-h*.6],o.bark);for(const r of[-1,1])poly(g,[r*w*.18,0,r*w*.45,0,r*w*.15,-h*.12],o.bark);
    eyes(g,w*.05,-h*.45,w*.06,w*.03,o.eye||'255,160,60');line(g,-w*.06,-h*.36,w*.1,-h*.37,'#0a0806',h*.015);
    for(let i=0;i<5;i++){const a=-Math.PI/2+(i-2)*.45+sw+(W&&i===4?-.6:0),L=h*(.32+(i%2)*.08);const x2=Math.cos(a)*L,y2=-h*.58+Math.sin(a)*L;line(g,0,-h*.58,x2,y2,o.bark,w*.06);
      if(o.thorns)for(let k=1;k<4;k++)poly(g,[x2*k/4,y2+( -h*.58-y2)*(1-k/4)-h*.01,x2*k/4+w*.04,y2+(-h*.58-y2)*(1-k/4)-h*.04,x2*k/4+w*.02,y2+(-h*.58-y2)*(1-k/4)],o.thorns);
      if(o.leaf)ell(g,x2,y2,w*.16,h*.08,o.leaf);if(o.fruit){ell(g,x2,y2+h*.04,w*.06,w*.06,o.fruit);glow(g,x2,y2+h*.04,w*.3,o.fg||'255,150,60',.5)}}
    if(o.crown)poly(g,[-w*.18,-h*.64,w*.18,-h*.64,w*.18,-h*.76,w*.09,-h*.69,0,-h*.79,-w*.09,-h*.69,-w*.18,-h*.76],o.crown)};
  DA.ghost=(g,e,al,o)=>{const w=e.w,h=e.h,t=T(e,al),b=Math.sin(t*.06)*h*.03;
    g.globalAlpha*=o.alpha||.92;const n=7;g.fillStyle=F(o.c);g.beginPath();g.moveTo(-w*.55,-h*.1+b);for(let i=0;i<=n;i++){const x=-w*.55+i*w*1.1/n;g.lineTo(x,Math.sin(t*.12+i)*h*.04+b+(i%2?0:-h*.06))}g.lineTo(w*.45,-h*.75+b);g.quadraticCurveTo(0,-h*1.05+b,-w*.45,-h*.75+b);g.closePath();g.fill();
    if(o.dark)ell(g,0,-h*.55+b,w*.3,h*.2,o.dark);
    if(!o.faceless){ell(g,w*.08,-h*.78+b,w*.22,h*.09,'#0a0a12');eyes(g,w*.1,-h*.79+b,w*.08,w*.04,o.eye||'180,220,255')}else glow(g,0,-h*.75,w*.8,o.g||'120,120,160',.25);
    if(o.tears)for(const sd of[-1,1])line(g,w*.1+sd*w*.08,-h*.75+b,w*.1+sd*w*.08,-h*.6+b+Math.sin(t*.1+sd)*h*.03,'rgba(170,210,255,.9)',w*.03);
    if(o.hands)for(const sd of[-1,1])ell(g,sd*w*.25+w*.05,-h*.72+b,w*.08,w*.07,o.hands);
    if(o.lantern){g.save();g.translate(w*.45,-h*.5+b);ITEM.lantern(g,h*.4,'#cfd8ff','170,190,255');g.restore()}
    g.globalAlpha/=o.alpha||.92};
  DA.coral=(g,e,al,o)=>{const w=e.w,h=e.h,t=T(e,al),cy=-h*.55;
    for(let i=0;i<6;i++){const a=-Math.PI/2+(i-2.5)*.4+Math.sin(t*.05+i)*.08;g.strokeStyle=F(i%2?o.c1:o.c2);g.lineWidth=w*.08;g.beginPath();g.moveTo(0,cy);g.quadraticCurveTo(Math.cos(a)*w*.4,cy+Math.sin(a)*h*.3,Math.cos(a)*w*.7,cy+Math.sin(a)*h*.55);g.stroke();ell(g,Math.cos(a)*w*.7,cy+Math.sin(a)*h*.55,w*.06,w*.06,o.tip||'#fff0f0')}
    ell(g,0,cy,w*.35,h*.25,o.c1);ell(g,0,cy+h*.05,w*.25,h*.15,o.c2);eyes(g,w*.08,cy-h*.05,w*.08,w*.04,o.eye||'255,240,200');
    for(let i=0;i<4;i++){g.strokeStyle=F(o.c2);g.lineWidth=w*.06;g.beginPath();g.moveTo(-w*.2+i*w*.13,cy+h*.2);g.quadraticCurveTo(-w*.2+i*w*.13+Math.sin(t*.1+i)*w*.1,cy+h*.4,-w*.25+i*w*.15,cy+h*.55);g.stroke()}};
  /* ---------- the thirty-four ---------- */
  const SPEC={
   mourner:['ghost',{c:'#bcd0ec',dark:'#8aa0c4',tears:1,hands:'#d8e4f4',eye:'200,230,255'}],
   orchard:['tree',{bark:'#2a1a12',fruit:'#ff9a3a',fg:'255,150,50',leaf:null,eye:'255,170,60'}],
   houndmaster:['armored',{plate:'#6a3a26',dark:'#3a2014',trim:'#a06a3a',helm:'horned',wep:'whip',wepC:'#8a5a2a',pet:1,petC:'#4a3020',eye:'255,140,60',cape:'#3a1a10'}],
   tideglass:['serpent',{c1:'#5ad8c8',c2:'#2a9a9a',fins:'#bff4ec',eye:'240,255,250',n:9}],
   broker:['robed',{robe:'#3a2a40',trim:'#d8b050',hat:'wide',hood:'#2a1a2a',item:'scales',itemC:'#e0c060',eye:'255,220,120'}],
   mothsaint:['moth',{w1:'#e8dcb0',w2:'#c8b888',body:'#8a7a5a',candle:1,eye:'255,240,180'}],
   cantor:['machine',{metal:'#3a5a48',dark:'#1a2a20',trim:'#8ad0a0',kind:'organ',g:'140,240,160',eye:'140,255,180'}],
   giant:['hulk',{skin:'#8a7058',dark:'#5a4838',rocks:'#6a6460',moss:'#5a7a3a',eye:'255,210,120'}],
   briar:['tree',{bark:'#4a1a2a',thorns:'#2a0a14',leaf:'#7a2a4a',crown:'#d8a040',eye:'255,90,120'}],
   bellringer:['robed',{robe:'#3a3a62',trim:'#a8a8e8',item:'bell',itemC:'#c8b060',tatters:1,eye:'200,200,255'}],
   stareater:['serpent',{c1:'#3a2a6a',c2:'#5a3a9a',stars:1,starG:'190,170,255',ring:'#2a1a4a',eye:'220,200,255',n:11}],
   saltwidow:['robed',{robe:'#e8e4d8',trim:'#c8c0b0',head:'veil',veil:'#f4f0e8',tears:1,tatters:1,item:'lantern',itemC:'#fff8e8',gl:'255,250,230'}],
   willking:['orb',{core:'#ffe070',mid:'#fff4c0',g:'255,230,120',crown:1,orbit:4,oc:'#ffe8a0'}],
   forgemother:['machine',{metal:'#5a2a1a',dark:'#2a1008',trim:'#ff8a4a',kind:'furnace',wep:'hammer',wepC:'#8a8a90',eye:'255,140,80'}],
   gardener:['robed',{robe:'#c8d4c8',trim:'#7a9a7a',hat:'wide',hood:'#8a9a7a',head:'face',skin:'#e8ece4',item:'shears',itemC:'#c0c8c8',eye:'30,40,30'}],
   thunderprince:['armored',{plate:'#c8a440',dark:'#6a5420',trim:'#fff0a0',helm:'crowned',wep:'spear',wepC:'#fff8c0',eye:'255,240,150',cape:'#3a4a8a'}],
   twin:['armored',{plate:'#4a3a6a',dark:'#2a2040',trim:'#a890e0',helm:'plume',plumeC:'#8a6ad8',wep:'greatsword',wepC:'#d0c8f0',hole:1,holeG:'200,160,255',eye:'210,180,255'}],
   ashbishop:['robed',{robe:'#5a5650',trim:'#c8c0b0',hat:'mitre',item:'censer',itemC:'#8a8478',gl:'255,160,80',tatters:1,eye:'255,170,90'}],
   winterqueen:['robed',{robe:'#8a9ad8',trim:'#e8f0ff',head:'face',skin:'#e8f0ff',hat:'icecrown',item:'staff',itemC:'#cfeaff',gl:'190,230,255',eye:'120,180,255'}],
   coralwarden:['coral',{c1:'#ff8a98',c2:'#d85a72',tip:'#fff0e8',eye:'255,240,200'}],
   lightless:['ghost',{c:'#14141c',dark:'#0a0a10',faceless:1,g:'90,90,130',alpha:.96}],
   timekeeper:['machine',{metal:'#3a4a6a',dark:'#1a2234',trim:'#c8a850',kind:'clock',eye:'140,190,255'}],
   redherald:['armored',{plate:'#8a1a1a',dark:'#4a0a0a',trim:'#e8c050',helm:'plume',plumeC:'#e8c050',wep:'spear',wepC:'#e0e0e0',off:'horn',offC:'#d8b040',cape:'#c02020',eye:'255,90,90'}],
   greatworm:['serpent',{c1:'#c8a878',c2:'#a08458',ring:'#6a4a2a',eye:'255,220,150',n:12}],
   moonsedge:['orb',{core:'#e8e4d8',crescent:1,g:'230,230,210'}],
   rottingking:['hulk',{skin:'#6a7a4a',dark:'#3a4a2a',crowns:1,shrooms:'#a8c86a',moss:'#4a5a2a',eye:'200,255,120'}],
   emberheart:['orb',{core:'#8a1a0a',mid:'#c83a1a',veins:'#ff9a4a',heart:'#ffd080',chains:1,g:'255,120,40'}],
   gatekeeper:['armored',{plate:'#8a7a5a',dark:'#4a4030',trim:'#e8c870',helm:'great',wep:'hammer',wepC:'#a8a090',off:'shield',offC:'#6a5a3a',eye:'255,210,120'}],
   glassmonk:['robed',{robe:'rgba(180,230,255,.75)',trim:'#ffffff',head:'skull',eye:'150,230,255',item:'staff',itemC:'#dff6ff',gl:'190,240,255',halo:'#dff6ff',haloG:'190,240,255'}],
   tidemother:['orb',{core:'#2a8a7a',mid:'#3aa890',tent:7,tc:'#1a6a5a',eye:'#ffdd66',g:'90,210,190'}],
   furnaceking:['hulk',{skin:'#5a3020',dark:'#2a1408',lava:'#ff9a3a',lavaG:'255,150,60',crowns:4,eye:'255,220,120'}],
   laststep:['ghost',{c:'#3a3450',dark:'#1a1628',lantern:1,eye:'200,190,255',alpha:.95}],
   hollowgod:['orb',{core:'#f0ece0',mid:'#d8d0c0',eye:'#2a2420',ear:'#c8c0b0',rings:'#e8e0d0',g:'255,240,210'}]};
  for(const k in SPEC){if(!ET[k]||k==='scribe')continue;const[plan,o]=SPEC[k];DRAW[k]=function(g,e,al){g.save();g.scale(e.face||1,1);try{DA[plan](g,e,al,o)}finally{g.restore()}}}
}
/* ---------- a skyline of its own for every floor below 16 ----------
   The painted layers of floors 17 to 50 are still a recoloured older floor; on top of them, each floor gets its own
   backdrop of things that belong to it (bells, a clock, coral, a broken moon...), painted once per floor and scrolled
   slowly. Colours come from the floor's own palette. */
const DSKY={},SCN={};// SCN: floors with a whole scene of their own (end of this file)
{const R=(s=>()=>(s=(s*9301+49297)%233280)/233280);
 const P={
  arch:(g,W,H,c,r)=>{for(let x=0;x<W;x+=W/6){g.fillStyle=c;g.fillRect(x,H*.25,W*.03,H*.75);g.beginPath();g.moveTo(x+W*.03,H*.3);g.quadraticCurveTo(x+W/12,H*.05,x+W/6,H*.3);g.lineTo(x+W/6,H*.34);g.quadraticCurveTo(x+W/12,H*.1,x+W*.03,H*.34);g.fill()}},
  stairs:(g,W,H,c,r)=>{g.fillStyle=c;for(let i=0;i<24;i++){const x=i*W/24;g.fillRect(x,H*.35+i*H*.022,W/24+1,H)}},
  drips:(g,W,H,c,r)=>{g.fillStyle=c;for(let i=0;i<60;i++){const x=r()*W,y=r()*H*.7;g.fillRect(x,y,1.5,6+r()*10)}},
  trees:(g,W,H,c,r,fruit)=>{for(let i=0;i<12;i++){const x=(i+.5)*W/12,h=H*(.3+r()*.15),b=H*.85;g.fillStyle=c;g.fillRect(x-3,b-h,6,h);for(let k=0;k<4;k++){g.strokeStyle=c;g.lineWidth=3;g.beginPath();g.moveTo(x,b-h*(.5+k*.12));g.lineTo(x+(k%2?1:-1)*h*.3,b-h*(.8+k*.1));g.stroke();if(fruit){g.fillStyle=fruit;g.beginPath();g.arc(x+(k%2?1:-1)*h*.3,b-h*(.8+k*.1),4,0,6.3);g.fill();g.fillStyle=c}}}},
  chains:(g,W,H,c,r)=>{g.strokeStyle=c;g.lineWidth=2;for(let i=0;i<16;i++){const x=r()*W,l=H*(.2+r()*.4);g.setLineDash([4,3]);g.beginPath();g.moveTo(x,0);g.lineTo(x,l);g.stroke();g.setLineDash([])}},
  statues:(g,W,H,c,r,kind)=>{g.fillStyle=c;for(let i=0;i<8;i++){const x=(i+.5)*W/8,b=H*.88;g.fillRect(x-14,b-20,28,20);if(kind==='hound'){g.beginPath();g.ellipse(x,b-30,14,8,0,0,6.3);g.fill();g.beginPath();g.ellipse(x+12,b-40,6,6,0,0,6.3);g.fill()}else{g.beginPath();g.ellipse(x,b-46,9,26,0,0,6.3);g.fill();g.beginPath();g.arc(x,b-76,7,0,6.3);g.fill()}}},
  waves:(g,W,H,c,r)=>{g.fillStyle=c;for(let k=0;k<3;k++){g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=W/40)g.lineTo(x,H*(.6+k*.1)-Math.abs(Math.sin(x/W*14+k))*H*.08);g.lineTo(W,H);g.fill()}},
  crystals:(g,W,H,c,r)=>{g.fillStyle=c;for(let i=0;i<26;i++){const x=r()*W,h=H*(.1+r()*.35),w=8+r()*14,b=H*(.85+r()*.1);g.beginPath();g.moveTo(x-w/2,b);g.lineTo(x-w/4,b-h);g.lineTo(x,b-h-w*.6);g.lineTo(x+w/4,b-h);g.lineTo(x+w/2,b);g.fill()}},
  stalls:(g,W,H,c,r,acc)=>{for(let i=0;i<7;i++){const x=(i+.2)*W/7,b=H*.85,w=W/9;g.fillStyle=c;g.fillRect(x,b-H*.12,w,H*.12);g.fillRect(x,b-H*.3,3,H*.3);g.fillRect(x+w-3,b-H*.3,3,H*.3);g.fillStyle=acc||c;for(let k=0;k<5;k++){g.beginPath();g.moveTo(x+k*w/5,b-H*.3);g.lineTo(x+(k+1)*w/5,b-H*.3);g.lineTo(x+(k+.5)*w/5,b-H*.25);g.fill()}g.strokeStyle=c;for(let k=0;k<4;k++){g.lineWidth=2;g.beginPath();g.moveTo(x+w*(.2+k*.2),b-H*.25);g.lineTo(x+w*(.2+k*.2),b-H*.18);g.stroke()}}},
  candle:(g,W,H,c,r,acc)=>{for(let i=0;i<3;i++){const x=(i+.5)*W/3,b=H*.9;g.fillStyle=c;g.fillRect(x-14,b-H*.45,28,H*.45);g.fillStyle=acc||'#ffd060';g.beginPath();g.ellipse(x,b-H*.48,6,12,0,0,6.3);g.fill()}g.fillStyle=c;for(let i=0;i<40;i++){const x=r()*W,y=r()*H*.6;g.beginPath();g.ellipse(x-3,y,4,2.5,-.5,0,6.3);g.ellipse(x+3,y,4,2.5,.5,0,6.3);g.fill()}},
  pipes:(g,W,H,c,r,acc)=>{for(let i=0;i<40;i++){const x=i*W/40,h=H*(.25+((i*7)%9)/20);g.fillStyle=i%3?c:acc||c;g.fillRect(x,H*.9-h,W/50,h);g.beginPath();g.ellipse(x+W/100,H*.9-h,W/100,3,0,0,6.3);g.fill()}},
  gears:(g,W,H,c,r)=>{g.fillStyle=c;for(let i=0;i<9;i++){const x=r()*W,y=H*(.2+r()*.5),R0=18+r()*40;g.beginPath();for(let k=0;k<24;k++){const a=k/24*6.283,rr=k%2?R0:R0*.82;g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}g.fill();g.globalCompositeOperation='destination-out';g.beginPath();g.arc(x,y,R0*.4,0,6.3);g.fill();g.globalCompositeOperation='source-over'}},
  market:(g,W,H,c,r)=>{g.globalAlpha=.55;for(let i=0;i<6;i++){bmStall(g,(i+.5)*W/6+(r()-.5)*40,H*.9,W/9,H*.22,i,0)}g.strokeStyle='#cfc6aa';g.lineWidth=1.4;for(let i=0;i<14;i++){const x=r()*W,l=H*(.12+r()*.2);g.beginPath();g.moveTo(x,0);g.lineTo(x,l);g.stroke();g.fillStyle='#e6dfc8';g.beginPath();g.arc(x,l+3,3,0,6.3);g.fill()}g.globalAlpha=1},
  ribs:(g,W,H,c,r)=>{g.strokeStyle=c;g.lineWidth=10;for(let i=0;i<10;i++){const x=(i+.5)*W/10;g.beginPath();g.ellipse(x,H*.95,W/24,H*.55,0,Math.PI,0);g.stroke()}g.fillStyle=c;g.fillRect(0,H*.38,W,8)},
  thorns:(g,W,H,c,r)=>{g.strokeStyle=c;g.fillStyle=c;for(let i=0;i<10;i++){let x=r()*W,y=H;g.lineWidth=4;g.beginPath();g.moveTo(x,y);for(let k=0;k<8;k++){x+=(r()-.5)*60;y-=H*.08;g.lineTo(x,y);g.save();g.translate(x,y);g.rotate(r()*6);g.fillRect(0,0,10,2);g.restore()}g.stroke()}},
  bells:(g,W,H,c,r)=>{g.fillStyle=c;for(let i=0;i<6;i++){const x=(i+.5)*W/6,y=H*(.25+(i%2)*.12),s=28+(i%3)*10;g.fillRect(x-1,0,2,y);g.beginPath();g.moveTo(x-s*.4,y);g.quadraticCurveTo(x-s*.45,y+s*.8,x-s*.9,y+s*1.2);g.lineTo(x+s*.9,y+s*1.2);g.quadraticCurveTo(x+s*.45,y+s*.8,x+s*.4,y);g.fill()}},
  stars:(g,W,H,c,r)=>{g.fillStyle=c;for(let i=0;i<160;i++){const s=r()*2+.5;g.fillRect(r()*W,r()*H*.8,s,s)}},
  bubbles:(g,W,H,c,r)=>{g.strokeStyle=c;g.lineWidth=1.2;for(let i=0;i<60;i++){g.beginPath();g.arc(r()*W,r()*H,2+r()*6,0,6.3);g.stroke()}},
  dunes:(g,W,H,c,r)=>{g.fillStyle=c;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=W/30)g.lineTo(x,H*.75-Math.sin(x/W*9)*H*.06);g.lineTo(W,H);g.fill();for(let i=0;i<10;i++){const x=r()*W,h=H*(.15+r()*.25);g.fillRect(x,H*.75-h,10+r()*10,h)}},
  reeds:(g,W,H,c,r,acc)=>{g.strokeStyle=c;g.lineWidth=2;for(let i=0;i<120;i++){const x=r()*W,h=H*(.1+r()*.2);g.beginPath();g.moveTo(x,H*.92);g.quadraticCurveTo(x+4,H*.92-h*.6,x+(r()-.5)*10,H*.92-h);g.stroke()}g.fillStyle=acc||'#ffd060';for(let i=0;i<14;i++){g.beginPath();g.arc(r()*W,H*(.3+r()*.35),3,0,6.3);g.fill()}},
  girders:(g,W,H,c,r,acc)=>{g.strokeStyle=c;g.lineWidth=5;for(let x=0;x<W;x+=W/8){g.strokeRect(x,H*.2,W/8,H*.7);g.beginPath();g.moveTo(x,H*.2);g.lineTo(x+W/8,H*.9);g.moveTo(x+W/8,H*.2);g.lineTo(x,H*.9);g.stroke()}g.strokeStyle=acc||c;g.lineWidth=3;for(let i=0;i<8;i++){g.beginPath();let x=r()*W,y=0;g.moveTo(x,y);for(let k=0;k<6;k++){x+=(r()-.5)*40;y+=H*.12;g.lineTo(x,y)}g.stroke()}},
  flowers:(g,W,H,c,r,acc)=>{for(let i=0;i<70;i++){const x=r()*W,h=H*(.06+r()*.12),b=H*.92;g.strokeStyle=c;g.lineWidth=1.5;g.beginPath();g.moveTo(x,b);g.lineTo(x,b-h);g.stroke();g.fillStyle=acc||c;for(let k=0;k<5;k++){const a=k*1.256;g.beginPath();g.ellipse(x+Math.cos(a)*4,b-h+Math.sin(a)*4,3,2,a,0,6.3);g.fill()}}},
  wells:(g,W,H,c,r,acc)=>{for(let i=0;i<5;i++){const x=(i+.5)*W/5,b=H*.9;g.fillStyle=c;g.fillRect(x-24,b-22,48,22);g.fillRect(x-28,b-26,56,6);g.strokeStyle=acc||'#fff0a0';g.lineWidth=2.5;g.beginPath();let y=b-26,xx=x;g.moveTo(xx,y);while(y>0){xx+=(r()-.5)*24;y-=H*.08;g.lineTo(xx,y)}g.stroke()}},
  mirrors:(g,W,H,c,r,acc)=>{for(let i=0;i<9;i++){const x=(i+.3)*W/9,y=H*(.2+r()*.3),w=W/20,h=H*.35;g.fillStyle=c;g.fillRect(x-3,y-3,w+6,h+6);g.fillStyle=acc||'#c8d8e8';g.globalAlpha=.5;g.fillRect(x,y,w,h);g.globalAlpha=1;g.strokeStyle=c;g.lineWidth=1.5;g.beginPath();g.moveTo(x+w*.2,y);g.lineTo(x+w*.6,y+h*.5);g.lineTo(x+w*.3,y+h);g.stroke()}},
  icespikes:(g,W,H,c,r)=>{g.fillStyle=c;for(let i=0;i<30;i++){const x=r()*W,h=H*(.15+r()*.4),w=6+r()*10;g.beginPath();g.moveTo(x-w,H);g.lineTo(x,H-h);g.lineTo(x+w,H);g.fill()}for(let i=0;i<20;i++){const x=r()*W,h=H*(.05+r()*.15);g.beginPath();g.moveTo(x-4,0);g.lineTo(x,h);g.lineTo(x+4,0);g.fill()}},
  throne:(g,W,H,c,r)=>{g.fillStyle=c;const x=W*.5,b=H*.9;g.fillRect(x-40,b-H*.55,80,H*.55);for(let k=-2;k<=2;k++){g.beginPath();g.moveTo(x+k*16-6,b-H*.55);g.lineTo(x+k*16,b-H*(.7+Math.abs(k)*-.04));g.lineTo(x+k*16+6,b-H*.55);g.fill()}g.fillRect(x-60,b-H*.2,120,H*.2)},
  coral:(g,W,H,c,r,acc)=>{for(let i=0;i<18;i++){let x=r()*W,y=H;g.strokeStyle=i%2?c:acc||c;g.lineWidth=5;const br=(x0,y0,a,l,d)=>{if(d>3)return;const x1=x0+Math.cos(a)*l,y1=y0+Math.sin(a)*l;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();br(x1,y1,a-.4,l*.75,d+1);br(x1,y1,a+.4,l*.75,d+1)};br(x,y,-Math.PI/2,H*.15,0)}},
  eyes:(g,W,H,c,r)=>{g.fillStyle=c;for(let i=0;i<14;i++){const x=r()*W,y=H*(.2+r()*.6);g.beginPath();g.ellipse(x-5,y,3,1.6,0,0,6.3);g.ellipse(x+5,y,3,1.6,0,0,6.3);g.fill()}},
  clocks:(g,W,H,c,r,acc)=>{for(let i=0;i<4;i++){const x=(i+.5)*W/4,y=H*(.35+(i%2)*.15),R0=H*.18;g.fillStyle=c;g.beginPath();g.arc(x,y,R0,0,6.3);g.fill();g.strokeStyle=acc||'#d8c890';g.lineWidth=2;g.beginPath();g.arc(x,y,R0*.85,0,6.3);g.stroke();for(let k=0;k<12;k++){const a=k*.5236;g.beginPath();g.moveTo(x+Math.cos(a)*R0*.7,y+Math.sin(a)*R0*.7);g.lineTo(x+Math.cos(a)*R0*.82,y+Math.sin(a)*R0*.82);g.stroke()}}},
  streaks:(g,W,H,c,r)=>{g.fillStyle=c;for(let i=0;i<80;i++){const x=r()*W;g.fillRect(x,0,1.5+r()*2,H*(.1+r()*.5))}},
  shelves:(g,W,H,c,r,acc)=>{for(let x=0;x<W;x+=W/6){g.fillStyle=c;g.fillRect(x,H*.1,W/6-12,H*.85);for(let s=0;s<5;s++){const y=H*(.15+s*.16);for(let b=0;b<12;b++){g.fillStyle=['#5a2a20','#2a3a5a','#5a4a20','#3a2a4a'][(b+s)%4];g.globalAlpha=.6;g.fillRect(x+6+b*(W/6-24)/12,y,(W/6-24)/12-2,H*.12);g.globalAlpha=1}}}},
  rings:(g,W,H,c,r)=>{g.strokeStyle=c;for(let i=0;i<6;i++){g.lineWidth=12-i*1.5;g.beginPath();g.ellipse(W*.5,H*.55,W*(.08+i*.07),H*(.2+i*.12),0,0,6.3);g.stroke()}},
  moon:(g,W,H,c,r,acc)=>{const x=W*.6,y=H*.35,R0=H*.25;g.fillStyle=acc||'#e8e4d8';for(let i=0;i<7;i++){const a=i*.9,d=i?R0*(1.2+r()*.6):0,s=i?R0*(.2+r()*.25):R0;g.beginPath();g.moveTo(x+Math.cos(a)*d+s,y+Math.sin(a)*d);for(let k=1;k<7;k++){const b=k/7*6.283;g.lineTo(x+Math.cos(a)*d+Math.cos(b)*s*(.7+r()*.3),y+Math.sin(a)*d+Math.sin(b)*s*(.7+r()*.3))}g.fill()}},
  mushrooms:(g,W,H,c,r,acc)=>{for(let i=0;i<20;i++){const x=r()*W,h=H*(.08+r()*.25),b=H*.92;g.fillStyle=c;g.fillRect(x-3,b-h,6,h);g.fillStyle=acc||c;g.beginPath();g.ellipse(x,b-h,14+h*.15,6+h*.05,0,Math.PI,0);g.fill()}},
  magma:(g,W,H,c,r,acc)=>{g.strokeStyle=acc||'#ff8a3a';for(let i=0;i<14;i++){g.lineWidth=2+r()*3;g.beginPath();let x=r()*W,y=H;g.moveTo(x,y);for(let k=0;k<7;k++){x+=(r()-.5)*50;y-=H*.13;g.lineTo(x,y)}g.stroke()}g.fillStyle=acc||'#ff8a3a';g.globalAlpha=.5;g.beginPath();g.arc(W*.5,H*.4,H*.15,0,6.3);g.fill();g.globalAlpha=1},
  islands:(g,W,H,c,r)=>{g.fillStyle=c;for(let i=0;i<10;i++){const x=r()*W,y=H*(.25+r()*.5),w=30+r()*60;g.beginPath();g.moveTo(x-w/2,y);g.lineTo(x+w/2,y);g.lineTo(x+w*.2,y+w*.5);g.lineTo(x-w*.1,y+w*.7);g.closePath();g.fill()}},
  stained:(g,W,H,c,r)=>{for(let i=0;i<5;i++){const x=(i+.5)*W/5,y=H*.2,w=W/12,h=H*.55;g.fillStyle=c;g.beginPath();g.moveTo(x-w/2-6,y+h+6);g.lineTo(x-w/2-6,y);g.arc(x,y,w/2+6,Math.PI,0);g.lineTo(x+w/2+6,y+h+6);g.fill();for(let k=0;k<12;k++){g.fillStyle=['#c83a3a','#3a6ac8','#e8c040','#3ab86a','#9a4ac8'][k%5];g.globalAlpha=.55;g.fillRect(x-w/2+(k%3)*w/3,y+Math.floor(k/3)*h/4,w/3-2,h/4-2);g.globalAlpha=1}}},
  kelp:(g,W,H,c,r)=>{g.strokeStyle=c;g.lineWidth=5;for(let i=0;i<24;i++){const x=r()*W;g.beginPath();g.moveTo(x,H);for(let y=H;y>H*(.2+r()*.3);y-=12)g.lineTo(x+Math.sin(y*.05+i)*10,y);g.stroke()}},
  furnaces:(g,W,H,c,r,acc)=>{for(let i=0;i<5;i++){const x=(i+.5)*W/5,b=H*.92;g.fillStyle=c;g.fillRect(x-40,b-H*.4,80,H*.4);g.fillRect(x-14,b-H*.7,28,H*.3);g.fillStyle=acc||'#ff9a3a';g.fillRect(x-20,b-H*.22,40,H*.14);for(let k=0;k<3;k++){g.beginPath();g.moveTo(x-12+k*12,b-H*.45);g.lineTo(x-6+k*12,b-H*.52);g.lineTo(x+k*12,b-H*.45);g.fill()}}},
  ear:(g,W,H,c,r)=>{g.strokeStyle=c;for(let i=1;i<9;i++){g.lineWidth=3;g.beginPath();g.arc(W*.5,H*.45,i*H*.07,-1.2,1.2);g.stroke();g.beginPath();g.arc(W*.5,H*.45,i*H*.07,Math.PI-1.2,Math.PI+1.2);g.stroke()}}};
 const M={17:['stairs','drips'],18:['trees:fruit'],19:['arch','chains','statues:hound'],20:['waves','crystals'],21:['market'],22:['candle'],23:['pipes','gears'],24:['ribs'],25:['thorns'],26:['bells'],27:['stars','bubbles'],28:['dunes'],29:['reeds'],30:['girders'],31:['flowers','statues'],32:['wells'],33:['mirrors'],34:['arch','streaks'],35:['icespikes','throne'],36:['coral','bubbles'],37:['eyes'],38:['clocks','gears'],39:['streaks','drips'],40:['shelves'],41:['rings'],42:['stars','moon'],43:['mushrooms','throne'],44:['magma'],45:['islands','stars'],46:['stained','arch'],47:['kelp','waves'],48:['furnaces'],49:['stairs','islands'],50:['ear','stars']};
 function build(d){for(const k in DSKY)if(+k!==d){DSKY[k].width=DSKY[k].height=0;delete DSKY[k]}/* one floor's scenery in memory at a time */const W=Math.ceil(VW*K*2),H=Math.ceil(VH*K),c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');const B=bio(),rgb=(B.col||'200,200,220').split(',').map(Number);
   const dark=`rgba(${rgb.map(v=>Math.round(v*.22)).join(',')},.9)`,acc=`rgb(${rgb.join(',')})`,r=R(d*977+13);
   for(const m of M[d]||[]){const[k,arg]=m.split(':');g.globalAlpha=.85;P[k](g,W,H,dark,r,arg==='fruit'?'#ffa040':arg==='hound'?'hound':acc);g.globalAlpha=1}
   return c}
 window.DSKYBUILD=build;
 {const _db=drawBack;drawBack=function(ox,oy){const r=_db.apply(this,arguments);try{if(typeof inAbyss==='function'&&inAbyss()&&M[depth]&&!SCN[depth]&&!(typeof XM!=='undefined'&&XM&&XM.active)){
   const c=DSKY[depth]||(DSKY[depth]=build(depth));X.setTransform(1,0,0,1,0,0);const w=c.width;let x=-((ox*.3*K)%w+w)%w;X.globalAlpha=.9;for(;x<VW*K;x+=w)X.drawImage(c,Math.round(x),Math.round(-oy*.1*K));X.globalAlpha=1}}catch(e){}return r}}}
/* the same scenery painted onto the floor's back wall too (many floors cover their sky with a wall), only where there is
   open space, so it reads as carvings, windows and shapes in the wall behind you */
{const _pc=paintChunk;paintChunk=function(ci){const c=_pc.apply(this,arguments);try{if(typeof inAbyss==='function'&&inAbyss()&&!SCN[depth]&&!(typeof XM!=='undefined'&&XM&&XM.active)){
  if(!DSKY[depth]&&window.DSKYBUILD)DSKY[depth]=DSKYBUILD(depth);const img=DSKY[depth];if(!img)return c;
  const g=c.getContext('2d');g.save();g.setTransform(1,0,0,1,0,0);g.beginPath();const t0=ci*CH,s=TS*K;
  for(let ty=0;ty<LH;ty++)for(let tx=t0;tx<t0+CH&&tx<LW;tx++){const t=tl[ty*LW+tx];if(t===0)g.rect((tx-t0)*s,ty*s,s,s)}
  g.clip();g.globalAlpha=.8;g.globalCompositeOperation='source-atop';const cw=c.width,sx=((ci*cw)%img.width+img.width)%img.width;
  const draw=(sx0,dx,w)=>g.drawImage(img,sx0,0,w,img.height,dx,0,w,c.height);const w1=Math.min(cw,img.width-sx);draw(sx,0,w1);if(w1<cw)draw(0,w1,cw-w1);g.restore()}}catch(e){}return c}}
/* ---------- tiles and lights of their own for floors 17-50 ----------
   After a stretch of floor is painted, its stone is painted over with the floor's own material (brick, glass, bone,
   coral, brass plate, ice, roots, paper...) and its own edge (snow, moss, crystals, embers, salt, rot...). Torches are
   swapped for the floor's own lights (lanterns, crystals, candles, braziers, mushrooms, jellyfish, gear lamps...). */
{const TILE={
  brick:(g,x,y,a,b,tx,ty)=>{g.fillStyle=a;g.fillRect(x,y,16,16);g.fillStyle=b;for(let r=0;r<3;r++){g.fillRect(x,y+r*5.3,16,.8);const o=(r+ty)%2?4:12;g.fillRect(x+o,y+r*5.3,.8,5.3)}},
  block:(g,x,y,a,b)=>{g.fillStyle=a;g.fillRect(x,y,16,16);g.fillStyle=b;g.fillRect(x,y,16,1);g.fillRect(x,y,1,16);g.fillStyle='rgba(255,255,255,.08)';g.fillRect(x+1,y+1,14,1)},
  hex:(g,x,y,a,b)=>{g.fillStyle=a;g.fillRect(x,y,16,16);g.strokeStyle=b;g.lineWidth=.8;g.beginPath();for(let k=0;k<6;k++){const an=k*1.047;g.lineTo(x+8+Math.cos(an)*6,y+8+Math.sin(an)*6)}g.closePath();g.stroke()},
  glass:(g,x,y,a,b,tx,ty)=>{g.fillStyle=a;g.fillRect(x,y,16,16);g.fillStyle='rgba(255,255,255,.18)';g.beginPath();g.moveTo(x,y+16);g.lineTo(x+16,y);g.lineTo(x+16,y+4);g.lineTo(x+4,y+16);g.fill();g.strokeStyle=b;g.lineWidth=.6;g.strokeRect(x+.5,y+.5,15,15)},
  bone:(g,x,y,a,b,tx,ty)=>{g.fillStyle=a;g.fillRect(x,y,16,16);g.fillStyle=b;for(let k=0;k<3;k++){const yy=y+3+k*5,xo=(tx*3+ty+k)%2?2:6;g.fillRect(x+xo,yy,8,1.6);g.beginPath();g.arc(x+xo,yy+.8,1.3,0,6.3);g.arc(x+xo+8,yy+.8,1.3,0,6.3);g.fill()}},
  root:(g,x,y,a,b,tx,ty)=>{g.fillStyle=a;g.fillRect(x,y,16,16);g.strokeStyle=b;g.lineWidth=1.2;g.beginPath();g.moveTo(x,y+4+(tx%3)*3);g.bezierCurveTo(x+5,y+2,x+10,y+12,x+16,y+6+(ty%3)*2);g.stroke()},
  plate:(g,x,y,a,b)=>{g.fillStyle=a;g.fillRect(x,y,16,16);g.fillStyle=b;g.fillRect(x,y,16,1.2);g.fillRect(x,y+14.8,16,1.2);for(const[px,py]of[[2,2.5],[13,2.5],[2,13],[13,13]]){g.beginPath();g.arc(x+px,y+py,.9,0,6.3);g.fill()}},
  ice:(g,x,y,a,b,tx,ty)=>{g.fillStyle=a;g.fillRect(x,y,16,16);g.strokeStyle=b;g.lineWidth=.6;g.beginPath();g.moveTo(x+(tx%4)*4,y);g.lineTo(x+8,y+9);g.lineTo(x+16,y+12-(ty%3)*3);g.stroke();g.fillStyle='rgba(255,255,255,.15)';g.fillRect(x+2,y+2,4,1)},
  coral:(g,x,y,a,b,tx,ty)=>{g.fillStyle=a;g.fillRect(x,y,16,16);g.fillStyle=b;for(let k=0;k<4;k++){const h=(tx*73856093^ty*19349663^k*83492791)>>>0;g.beginPath();g.arc(x+1+h%14,y+1+(h>>>8)%14,.8+(h>>>16)%3*.5,0,6.3);g.fill()}},
  paper:(g,x,y,a,b,tx,ty)=>{g.fillStyle=a;g.fillRect(x,y,16,16);g.fillStyle=b;for(let k=0;k<4;k++)g.fillRect(x+1,y+2+k*3.6,14-((tx+k)%3)*2,.7)},
  sand:(g,x,y,a,b,tx,ty)=>{g.fillStyle=a;g.fillRect(x,y,16,16);g.fillStyle=b;for(let k=0;k<6;k++)g.fillRect(x+((tx*11+k*5)%15),y+((ty*7+k*3)%15),1,1)},
  obsidian:(g,x,y,a,b,tx,ty)=>{g.fillStyle=a;g.fillRect(x,y,16,16);g.fillStyle=b;g.beginPath();g.moveTo(x,y+((tx*5)%12));g.lineTo(x+16,y+((ty*7)%12)+2);g.lineTo(x+16,y+((ty*7)%12)+3);g.lineTo(x,y+((tx*5)%12)+1);g.fill()},
  flesh:(g,x,y,a,b,tx,ty)=>{g.fillStyle=a;g.fillRect(x,y,16,16);g.strokeStyle=b;g.lineWidth=.8;g.beginPath();g.moveTo(x,y+8);g.quadraticCurveTo(x+8,y+3+(tx%3)*3,x+16,y+9);g.stroke()},
  gold:(g,x,y,a,b)=>{g.fillStyle=a;g.fillRect(x,y,16,16);g.fillStyle=b;g.fillRect(x+1,y+1,14,1);g.fillRect(x+1,y+8,14,.8);g.fillStyle='rgba(255,240,180,.2)';g.fillRect(x+2,y+2,5,5)}};
 const CAP={
  snow:(g,x,y)=>{g.fillStyle='#eef4fb';g.fillRect(x-.5,y-2,17,3.5);g.beginPath();g.arc(x+4,y-1.8,2.2,Math.PI,0);g.arc(x+11,y-1.8,2.6,Math.PI,0);g.fill()},
  moss:(g,x,y,c)=>{g.fillStyle=c||'#4a7a3a';g.fillRect(x,y-1,16,2.5);for(let k=0;k<4;k++)g.fillRect(x+k*4+1,y+1,1.2,2+k%2*2)},
  crystals:(g,x,y,c,tx)=>{/* a bright flat lip with low, blunt chips: tall points here read as spikes you must not walk on */g.fillStyle=c||'#bfe8ff';g.fillRect(x,y-1.2,16,1.8);if(tx%3===0){const xx=x+3+(tx*7)%8;g.beginPath();g.moveTo(xx-2.6,y-1);g.lineTo(xx-1.2,y-2.6);g.lineTo(xx+1.4,y-2.8);g.lineTo(xx+3,y-1);g.fill()}},
  embers:(g,x,y,c)=>{g.fillStyle='#2a1208';g.fillRect(x,y-1,16,2);g.fillStyle=c||'#ff8a3a';for(let k=0;k<3;k++)g.fillRect(x+2+k*5,y-1,2,1.2)},
  salt:(g,x,y)=>{g.fillStyle='#f4f0e6';g.fillRect(x,y-1.5,16,2.5);g.fillStyle='#dcd6c6';for(let k=0;k<5;k++)g.fillRect(x+k*3.4,y-2.5,1.4,1.4)},
  rot:(g,x,y,c)=>{g.fillStyle=c||'#6a7a3a';g.fillRect(x,y-1,16,2);g.fillStyle='#a8c86a';g.beginPath();g.ellipse(x+5,y-1.5,2.4,1.2,0,Math.PI,0);g.ellipse(x+12,y-1.5,1.8,1,0,Math.PI,0);g.fill()},
  gold:(g,x,y)=>{g.fillStyle='#e8c04a';g.fillRect(x,y-1,16,1.8);g.fillStyle='#fff0a0';g.fillRect(x+2,y-1,4,.6)},
  bones:(g,x,y)=>{g.fillStyle='#e8e0cc';g.fillRect(x+2,y-1.5,6,1.2);g.beginPath();g.arc(x+11,y-1.6,1.6,0,6.3);g.fill()},
  coral:(g,x,y,c)=>{g.fillStyle=c||'#ff8a98';for(let k=0;k<3;k++){g.fillRect(x+2+k*5,y-3-(k%2)*2,1.4,3+(k%2)*2)}},
  ink:(g,x,y)=>{g.fillStyle='#1a1430';g.fillRect(x,y-1,16,2);g.fillRect(x+5,y,1.4,3);g.fillRect(x+11,y,1,2)},
  glow:(g,x,y,c)=>{g.fillStyle=c||'#c8a8ff';g.fillRect(x,y-.8,16,1.4)}};
 const LAMP={
  lantern:(g,x,y,c)=>{g.fillStyle='#2a2420';g.fillRect(x-.6,y-4,1.2,5);g.fillRect(x-3,y+1,6,7);g.fillStyle=c;g.fillRect(x-2,y+2,4,5);return 1},
  crystal:(g,x,y,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(x,y-2);g.lineTo(x+3,y+4);g.lineTo(x,y+10);g.lineTo(x-3,y+4);g.fill();return 1},
  candles:(g,x,y,c)=>{g.fillStyle='#e8e0c8';for(const dx of[-3,0,3]){g.fillRect(x+dx-.8,y+3-(dx?0:2),1.6,7+(dx?0:2));g.fillStyle=c;g.fillRect(x+dx-.5,y+1-(dx?0:2),1,2);g.fillStyle='#e8e0c8'}return 1},
  brazier:(g,x,y,c)=>{g.fillStyle='#2a2020';g.beginPath();g.moveTo(x-4,y+4);g.lineTo(x+4,y+4);g.lineTo(x+2,y+9);g.lineTo(x-2,y+9);g.fill();g.fillRect(x-.7,y+9,1.4,3);g.fillStyle=c;g.beginPath();g.ellipse(x,y+2+Math.sin(tk*.3+x)*.5,3,4,0,0,6.3);g.fill();return 1},
  shroom:(g,x,y,c)=>{g.fillStyle='#d8d0c0';g.fillRect(x-.8,y+3,1.6,7);g.fillStyle=c;g.beginPath();g.ellipse(x,y+3,5,3,0,Math.PI,0);g.fill();return 1},
  jelly:(g,x,y,c)=>{const b=Math.sin(tk*.06+x)*1.5;g.fillStyle=c;g.beginPath();g.ellipse(x,y+b,4,3,0,Math.PI,0);g.fill();g.strokeStyle=c;g.lineWidth=.5;for(const dx of[-2,0,2]){g.beginPath();g.moveTo(x+dx,y+b);g.lineTo(x+dx+Math.sin(tk*.1+dx)*.8,y+b+6);g.stroke()}return 1},
  gearlamp:(g,x,y,c)=>{g.fillStyle='#4a4038';g.beginPath();for(let k=0;k<12;k++){const a=k/12*6.283+tk*.02,r=k%2?4:3.2;g.lineTo(x+Math.cos(a)*r,y+3+Math.sin(a)*r)}g.fill();g.fillStyle=c;g.beginPath();g.arc(x,y+3,1.6,0,6.3);g.fill();return 1},
  skull:(g,x,y,c)=>{g.fillStyle='#e8e0cc';g.beginPath();g.arc(x,y+5,3,0,6.3);g.fill();g.fillRect(x-2,y+7,4,2);g.fillStyle='#1a1410';g.fillRect(x-1.6,y+4.4,1.2,1.2);g.fillRect(x+.4,y+4.4,1.2,1.2);g.fillStyle=c;g.fillRect(x-.5,y,1,2.4);return 1},
  orb:(g,x,y,c)=>{const b=Math.sin(tk*.05+x)*1.2;g.fillStyle=c;g.beginPath();g.arc(x,y+3+b,2.6,0,6.3);g.fill();return 1},
  bell:(g,x,y,c)=>{g.fillStyle='#6a5a3a';g.fillRect(x-.5,y-3,1,3);g.beginPath();g.moveTo(x-2,y);g.lineTo(x+2,y);g.lineTo(x+3.5,y+5);g.lineTo(x-3.5,y+5);g.fill();g.fillStyle=c;g.fillRect(x-1,y+5,2,1.5);return 1},
  wisp:(g,x,y,c)=>{const b=Math.sin(tk*.08+x)*2;g.fillStyle=c;g.beginPath();g.arc(x+b,y+3,1.8,0,6.3);g.fill();return 1}};
 /* per floor: [tile, stone colour, line colour, edge, edge colour, light, light colour] */
 const DT={17:['brick','#3a4a5a','#22303c','moss','#4a6a7a','lantern','#bfe0ff'],18:['obsidian','#2a1a14','#5a2a14','embers','#ff8a3a','brazier','#ffb050'],19:['block','#4a3a30','#2a201a','bones',null,'brazier','#ff9050'],
  20:['glass','#2a6a6a','#8fd4cc','crystals','#dffcf8','crystal','#bff4ec'],21:['bone','#5a5040','#e8e0cc','bones',null,'skull','#ffd060'],22:['brick','#4a4232','#2a2418','glow','#ffe8a0','candles','#ffd060'],
  23:['plate','#3a4a40','#8ad0a0','glow','#8ad0a0','gearlamp','#a0ffc0'],24:['flesh','#6a5040','#3a2a20','moss','#6a7a3a','brazier','#ffb060'],25:['root','#3a1a24','#7a2a4a','moss','#5a1a2a','shroom','#ff7aa0'],
  26:['block','#4a4a6a','#2a2a40','glow','#c8c8ff','bell','#d8d8ff'],27:['hex','#1a2040','#5a6aa8','glow','#c8c8ff','orb','#d8d0ff'],28:['sand','#d8d0c0','#b8ae98','salt',null,'crystal','#ffffff'],
  29:['root','#2a3420','#4a5a2a','moss','#3a5a2a','wisp','#ffe070'],30:['plate','#4a3428','#ff8a4a','embers','#ff6a3a','brazier','#ffa050'],31:['brick','#c8d0c4','#9aa89a','moss','#8aa88a','shroom','#f0f4f0'],
  32:['obsidian','#2a2a3a','#fff0a0','glow','#fff0a0','orb','#fff0a0'],33:['glass','#3a2a4a','#c8a8ff','crystals','#d8c0ff','crystal','#d8c0ff'],34:['brick','#4a4644','#2a2826','embers','#ff9a5a','candles','#ff9a5a'],
  35:['ice','#8a9ad8','#e8f0ff','snow',null,'crystal','#cfeaff'],36:['coral','#5a2a3a','#ff8a98','coral','#ff8a98','jelly','#ffb0c0'],37:['obsidian','#0e0e14','#2a2a3a','glow','#3a3a5a','wisp','#8a8aaa'],
  38:['plate','#2a3448','#c8a850','gold',null,'gearlamp','#a0c8ff'],39:['flesh','#34090d','#7a1c1e','embers','#ff3a3a','brazier','#ff5050'],40:['paper','#9a8e6e','#5a4e36','ink',null,'candles','#a8ffb8'],
  41:['sand','#a08458','#6a5030','bones',null,'lantern','#ffd890'],42:['hex','#3a3a48','#e8e4d8','glow','#e8e4d8','orb','#f0ece0'],43:['flesh','#3a4a2a','#6a7a3a','rot',null,'shroom','#c8ff7a'],
  44:['obsidian','#3a0a06','#ff6a2a','embers','#ff8a3a','brazier','#ffc060'],45:['obsidian','#1a1a2a','#6a6a9a','glow','#8a8ac8','wisp','#c8c8ff'],46:['glass','#2a4a3a','#dff6ff','crystals','#dff6ff','candles','#dff6ff'],
  47:['coral','#163a36','#3aa898','coral','#5ad8c8','jelly','#8ff0e0'],48:['gold','#4a3414','#b8902a','gold',null,'brazier','#ffd060'],49:['block','#2a2838','#5a5478','glow','#8a84b8','lantern','#c8c0ff'],50:['hex','#2a2620','#e8e0d0','glow','#fff0d0','orb','#fff4dc']};
 {const _pc=paintChunk;paintChunk=function(ci){const c=_pc.apply(this,arguments);const fill2=[];try{const T=DT[depth];if(!T||!(typeof inAbyss==='function'&&inAbyss())||(typeof XM!=='undefined'&&XM&&XM.active))return c;
   /* a closed secret chamber is stone while it is painted (secrets.js), so give it the floor's own material too */
   if(typeof SEC!=='undefined')for(const S of SEC)if(!S.open)for(let x=S.a+1;x<S.a+7;x++)for(let y=S.g-2;y<S.g;y++){const i=y*LW+x;if(tl[i]===0){tl[i]=1;fill2.push(i)}}
   const g=c.getContext('2d');g.save();g.setTransform(K,0,0,K,-ci*CH*TS*K,0);const t0=Math.max(0,ci*CH-1),t1=Math.min(LW-1,ci*CH+CH);
   for(let tx=t0;tx<=t1;tx++){let dd=0;for(let ty=0;ty<LH;ty++){if(tl[ty*LW+tx]!==1){dd=0;continue}TILE[T[0]](g,tx*TS,ty*TS,T[1],T[2],tx,ty);g.fillStyle='rgba(0,0,0,'+Math.min(.55,.12+dd*.11)+')';g.fillRect(tx*TS,ty*TS,TS,TS);dd++}}
   for(let ty=1;ty<LH;ty++)for(let tx=t0;tx<=t1;tx++)if(tl[ty*LW+tx]===1&&!solid(tx,ty-1))CAP[T[3]](g,tx*TS,ty*TS,T[4],tx)
   g.restore()}catch(e){}finally{for(const i of fill2)tl[i]=0}return c}}
 window.drawLampX=(g,t,al)=>{const T=DT[depth];if(!T||!(typeof inAbyss==='function'&&inAbyss()))return false;const L=LAMP[T[5]];if(!L)return false;g.save();L(g,t.x,t.y,T[6]);g.restore();
   if(!TINT){g.save();g.globalCompositeOperation='lighter';const gr=g.createRadialGradient(t.x,t.y+4,0,t.x,t.y+4,18);gr.addColorStop(0,T[6]+'55');gr.addColorStop(1,T[6]+'00');g.fillStyle=gr;g.fillRect(t.x-18,t.y-14,36,36);g.restore()}return true}}

/* ---------- The Bone Market (floor 21): its own look, a night market of bone stalls ---------- */
/* one stall: bone posts, a striped awning, a counter of skulls and bones, charms hanging from the cloth. x is the middle, b the floor. */
function bmStall(g,x,b,w,h,k,lit){const L=x-w/2,T=b-h,B='#cfc6aa',D='#1a0a0c',R='#8a1c24',W='#d8d0bc';g.save();
  g.fillStyle=D;g.fillRect(L-.6,T,3.6,h);g.fillRect(L+w-3,T,3.6,h);g.fillStyle=B;g.fillRect(L,T,2.4,h);g.fillRect(L+w-2.4,T,2.4,h);
  g.fillStyle='rgba(20,6,10,.85)';g.fillRect(L+2.4,T+8,w-4.8,h-8);
  g.fillStyle='#2a1014';g.fillRect(L-3,b-h*.28,w+6,h*.28);g.fillStyle=B;g.fillRect(L-3,b-h*.28,w+6,1.6);
  g.fillStyle='#8a8068';for(let i=0;i<Math.floor(w/5);i++)g.fillRect(L+1+i*5,b-h*.28+4,1.4,h*.28-6);
  const gy=b-h*.28;
  if(k%3===0){for(let i=0;i<3;i++){const sx=L+w*.22+i*w*.28;g.fillStyle='#e6dfc8';g.beginPath();g.arc(sx,gy-3.4,3.6,0,6.3);g.fill();g.fillStyle=D;g.fillRect(sx-2,gy-4.4,1.4,1.6);g.fillRect(sx+.6,gy-4.4,1.4,1.6)}}
  else if(k%3===1){g.strokeStyle='#e6dfc8';g.lineWidth=2;g.lineCap='round';g.beginPath();g.moveTo(L+w*.2,gy-1);g.lineTo(L+w*.5,gy-7);g.moveTo(L+w*.5,gy-1);g.lineTo(L+w*.2,gy-7);g.moveTo(L+w*.6,gy-1);g.lineTo(L+w*.85,gy-6);g.stroke()}
  else{for(let i=0;i<3;i++){g.fillStyle=i%2?R:'#4a1a22';g.fillRect(L+w*.2+i*w*.26,gy-8,6,8);g.fillStyle=B;g.fillRect(L+w*.2+i*w*.26-.6,gy-9,7.2,1.4)}}
  const n=Math.max(4,Math.round(w/6)),aw=(w+6)/n;
  for(let i=0;i<n;i++){const xa=L-3+i*aw,xb=xa+aw;g.fillStyle=i%2?W:R;g.beginPath();g.moveTo(xa,T-2);g.lineTo(xb,T-2);g.lineTo(xb,T+8);g.quadraticCurveTo((xa+xb)/2,T+13,xa,T+8);g.closePath();g.fill()}
  g.fillStyle=D;g.fillRect(L-3,T-3,w+6,1.4);
  for(let i=0;i<4;i++){const cx=L+4+i*(w-8)/3,l=6+(i*37+k*11)%7;g.strokeStyle='#6a5a48';g.lineWidth=.7;g.beginPath();g.moveTo(cx,T+10);g.lineTo(cx,T+10+l);g.stroke();
    if(i%2){g.fillStyle='#e6dfc8';g.beginPath();g.arc(cx,T+12+l,2,0,6.3);g.fill();g.fillStyle=D;g.fillRect(cx-1,T+11.4+l,.8,.9);g.fillRect(cx+.3,T+11.4+l,.8,.9)}else{g.fillStyle=B;g.fillRect(cx-.8,T+10+l,1.6,5);g.beginPath();g.arc(cx,T+10+l,1.4,0,6.3);g.arc(cx,T+15+l,1.4,0,6.3);g.fill()}}
  if(lit){const lx=x,ly=T+10;g.strokeStyle='#6a5a48';g.lineWidth=.8;g.beginPath();g.moveTo(lx,T+8);g.lineTo(lx,ly+6);g.stroke();g.fillStyle='#2a1a10';g.fillRect(lx-3,ly+5,6,1.4);g.fillRect(lx-3,ly+12,6,1.4);g.fillStyle='#ff9a4a';g.fillRect(lx-2.2,ly+6.4,4.4,5.6);
    g.save();g.globalCompositeOperation='lighter';dGlow(g,lx,ly+9,26,'255,140,60',.4);g.restore()}
  g.restore()}
/* a string of lanterns and charms hung across, from (x0,y0) to (x1,y1) */
function bmString(g,x0,y0,x1,y1,n,sag){g.strokeStyle='#4a3a30';g.lineWidth=.9;g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo((x0+x1)/2,Math.max(y0,y1)+sag,x1,y1);g.stroke();
  for(let i=1;i<=n;i++){const q=i/(n+1),x=x0+(x1-x0)*q,y=(1-q)*(1-q)*y0+2*q*(1-q)*(Math.max(y0,y1)+sag)+q*q*y1;
    if(i%2){g.fillStyle='#2a1a10';g.fillRect(x-2.2,y,4.4,1);g.fillRect(x-2.2,y+6,4.4,1);g.fillStyle='#ff9a4a';g.fillRect(x-1.6,y+1,3.2,5);g.save();g.globalCompositeOperation='lighter';dGlow(g,x,y+3.5,15,'255,140,60',.4);g.restore()}
    else{g.fillStyle='#e6dfc8';g.beginPath();g.arc(x,y+3,2,0,6.3);g.fill();g.fillStyle='#1a0a0c';g.fillRect(x-1,y+2.4,.8,.9);g.fillRect(x+.3,y+2.4,.8,.9)}}}
let BM=0,MBK=null;
{const f=DEEPSET[13];DEEPSET[13]=function(g,x,y,c,v){if(!BM)return f.apply(this,arguments);
  if(v<.5)bmStall(g,x,y,46,44,Math.floor(v*20),v<.3);
  else if(v<.78){const l=Math.min(60,(y-c)*.5);bmString(g,x-26,c+2,x+26,c+2,4,l*.5);g.strokeStyle='#4a3a30';g.lineWidth=.9;g.beginPath();g.moveTo(x-26,c);g.lineTo(x-26,c+2);g.moveTo(x+26,c);g.lineTo(x+26,c+2);g.stroke()}
  else{g.strokeStyle='#14060a';g.lineWidth=4.4;g.lineCap='round';for(const[a,hh]of[[-12,.55],[-4,.8],[4,.8],[12,.55]]){g.beginPath();g.ellipse(x+a*.4,y-1,7+Math.abs(a)*.5,Math.min(y-c-4,60)*hh,0,Math.PI*1.04,Math.PI*1.96);g.stroke()}
    g.strokeStyle='#cfc6aa';g.lineWidth=2.4;for(const[a,hh]of[[-12,.55],[-4,.8],[4,.8],[12,.55]]){g.beginPath();g.ellipse(x+a*.4,y-1,7+Math.abs(a)*.5,Math.min(y-c-4,60)*hh,0,Math.PI*1.04,Math.PI*1.96);g.stroke()}
    g.fillStyle='#14060a';g.fillRect(x-1.8,y-30,3.6,30);g.fillStyle='#cfc6aa';g.fillRect(x-1,y-30,2,30)}}}
{const _pc=paintChunk;paintChunk=function(){BM=depth===21&&typeof inAbyss==='function'&&inAbyss()&&!(typeof XM!=='undefined'&&XM&&XM.active)?1:0;try{return _pc.apply(this,arguments)}finally{BM=0}}}
/* the backdrop: a dark red night over a market street (the old desert one is not drawn on this floor) */
function bmBuild(){const sky=mk(VW,VH,g=>{const gr=g.createLinearGradient(0,0,0,VH);gr.addColorStop(0,'#050205');gr.addColorStop(.55,'#1a0509');gr.addColorStop(1,'#3a0e12');g.fillStyle=gr;g.fillRect(0,0,VW,VH);dGlow(g,VW*.5,VH*.95,VW*.7,'150,40,40',.25)}),
  far=mk(640,VH,g=>{g.fillStyle='#16070b';for(let i=0;i<4;i++){const x=80+i*160;g.strokeStyle='#1e0a0f';g.lineWidth=5;g.beginPath();g.ellipse(x,VH*.95,70,VH*.7,0,Math.PI*1.05,Math.PI*1.95);g.stroke();for(let k=1;k<4;k++){g.beginPath();g.ellipse(x,VH*.95,70-k*14,VH*.7-k*10,0,Math.PI*1.1,Math.PI*1.9);g.stroke()}}
    g.globalAlpha=.7;for(let i=0;i<5;i++)bmStall(g,32+i*128,VH*.9,56,60,i,0);g.globalAlpha=1;g.fillStyle='rgba(30,6,10,.55)';g.fillRect(0,0,640,VH);for(let i=0;i<3;i++)bmString(g,i*213+10,VH*.18,i*213+200,VH*.22,5,14)}),
  mid=mk(640,VH,g=>{for(let i=0;i<4;i++)bmStall(g,50+i*160,VH*.96,64,70,i+2,i%2);for(let i=0;i<3;i++)bmString(g,i*213+4,VH*.06,i*213+205,VH*.1,6,22);
    g.strokeStyle='#4a3a30';g.lineWidth=.8;for(let i=0;i<9;i++){const x=20+i*70+(i%3)*9,l=VH*(.1+(i%4)*.05);g.beginPath();g.moveTo(x,0);g.lineTo(x,l);g.stroke();for(let k=0;k<3;k++){g.fillStyle='#d8d0bc';g.fillRect(x-1.4,l-k*9-6,2.8,6);g.beginPath();g.arc(x,l-k*9-6,1.6,0,6.3);g.arc(x,l-k*9,1.6,0,6.3);g.fill()}}
    const fg=g.createLinearGradient(0,VH*.7,0,VH);fg.addColorStop(0,'rgba(60,10,16,0)');fg.addColorStop(1,'rgba(60,10,16,.55)');g.fillStyle=fg;g.fillRect(0,VH*.7,640,VH*.3)});
  return{sky,far,mid,K}}
{const _db=drawBack;drawBack=function(ox,oy){if(depth!==21||!(typeof inAbyss==='function'&&inAbyss())||(typeof XM!=='undefined'&&XM&&XM.active))return _db.apply(this,arguments);
  if(!MBK||MBK.K!==K)MBK=bmBuild();X.setTransform(1,0,0,1,0,0);X.drawImage(MBK.sky,0,0);drawPar(MBK.far,ox*.15,-oy*.08+10);drawPar(MBK.mid,ox*.45,-oy*.25+30)}}

/* ---------- scenes of their own ----------
   The owner said twice that the deep floors felt like older floors with a new name, and they were right about the
   backdrops: these still stood in floor 9's foundry, floor 10's cathedral or floor 15's throne room in other colours.
   Each floor here has its own sky, two painted layers, one moving thing that belongs to it (the giant breathes, the
   heart beats, the worm passes) and its own props in the halls; nothing of the older floor is drawn.
   sky, far and mid are painted once; back (behind far) and live (between far and mid) are drawn every frame, so they
   stay small. set(g,x,y,c,v) paints one prop standing at x between the floor y and the ceiling c. */
{const loop=(b,ox,f,w,m)=>(((b-ox*f)%w)+w)%w-m,
 band=(g,y,c,w,f)=>{g.fillStyle=c;g.beginPath();g.moveTo(0,VH);for(let x=0;x<=w;x+=8)g.lineTo(x,y+f(x/w*6.2832));g.lineTo(w,VH);g.fill()},
 disc=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,6.283);g.fill()},
 oval=(g,x,y,a,b,c,q=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,q,0,6.283);g.fill()},
 ln=(g,c,w,...p)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()},
 // a bare tree with glowing fruit (or white blossom) on its branch ends
 tree=(g,x,y,h,s,c,fr,fg)=>{const br=(x0,y0,a,l,w,d)=>{const x1=x0+Math.cos(a)*l,y1=y0+Math.sin(a)*l;ln(g,c,w,x0,y0,(x0+x1)/2+Math.sin(a*7+s)*l*.12,(y0+y1)/2,x1,y1);if(d>2||l<5){if(fr&&hr(x1|0,y1|0,s)<.7){dGlow(g,x1,y1+3,9,fg,.4);disc(g,x1,y1+3,2.2,fr)}return}
   const n=2+(hr(x1|0,d,s)<.4?1:0);for(let i=0;i<n;i++)br(x1,y1,a+(i-(n-1)/2)*.75+(hr(i,x1|0,s)-.5)*.5,l*(.62+hr(d,i,s)*.16),w*.62,d+1)};br(x,y,-Math.PI/2+(hr(s,1,3)-.5)*.3,h*.36,h*.07,0)},
 bellAt=(g,x,y,s,a,c1,c2)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=c1;g.beginPath();g.moveTo(-s*.12,-s*.1);g.quadraticCurveTo(-s*.5,0,-s*.5,s*.6);g.quadraticCurveTo(-s*.52,s*.85,-s*.75,s);g.lineTo(s*.75,s);g.quadraticCurveTo(s*.52,s*.85,s*.5,s*.6);g.quadraticCurveTo(s*.5,0,s*.12,-s*.1);g.fill();g.fillStyle=c2;g.fillRect(-s*.62,s*.84,s*1.24,s*.07);g.fillRect(-s*.5,s*.5,s,s*.05);g.beginPath();g.moveTo(-s*.36,s*.1);g.quadraticCurveTo(-s*.42,s*.4,-s*.42,s*.8);g.lineTo(-s*.3,s*.8);g.quadraticCurveTo(-s*.3,s*.4,-s*.26,s*.1);g.fill();g.restore()},
 // a sitting hound, seen from the side, looking right
 hound=(g,x,y,s,c,eye)=>{g.fillStyle=c;g.beginPath();g.moveTo(x-9*s,y);g.quadraticCurveTo(x-13*s,y-13*s,x-3*s,y-22*s);g.lineTo(x-1*s,y-30*s);g.lineTo(x-3*s,y-38*s);g.lineTo(x+2*s,y-34*s);g.lineTo(x+4*s,y-39*s);g.lineTo(x+7*s,y-32*s);g.lineTo(x+16*s,y-28*s);g.lineTo(x+15*s,y-24.5*s);g.lineTo(x+7*s,y-23*s);g.quadraticCurveTo(x+9*s,y-12*s,x+8*s,y);g.lineTo(x+4*s,y);g.lineTo(x+2*s,y-10*s);g.lineTo(x,y);g.fill();ln(g,c,2*s,x-9*s,y-2*s,x-16*s,y-4*s,x-18*s,y-10*s);if(eye){g.fillStyle=eye;g.fillRect(x+6*s,y-30.5*s,1.8*s,1.3*s)}},
 crown=(g,x,y,s,c)=>dPoly(g,[x-6*s,y,x-7*s,y-7*s,x-3.4*s,y-3.6*s,x,y-9*s,x+3.4*s,y-3.6*s,x+7*s,y-7*s,x+6*s,y],c),
 cloud=(g,x,y,w,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,w*.2,0,0,6.283);g.ellipse(x-w*.35,y-w*.1,w*.42,w*.2,0,0,6.283);g.ellipse(x+w*.3,y-w*.13,w*.5,w*.22,0,0,6.283);g.fill()},
 moth=(g,x,y,s,f,c)=>{g.fillStyle=c;for(const d of[-1,1]){g.beginPath();g.moveTo(x,y);g.lineTo(x+d*s*5*f,y-s*3);g.lineTo(x+d*s*4*f,y+s*1.4);g.closePath();g.fill()}g.fillRect(x-s*.4,y-s*1.4,s*.8,s*3)};

 /* 18: rows of black trees under a burning sky, fruit like coals */
 SCN[18]={sky:g=>{dGrad(g,VH,'#120405','#34100a','#8a3812','#d0702a');for(let i=0;i<7;i++)cloud(g,hr(i,1,18)*VW,30+hr(i,2,18)*90,50+hr(i,3,18)*50,'rgba(30,8,8,.4)')},
  far:g=>{band(g,212,'#2c0e0a',640,a=>Math.sin(a*2)*9);for(let i=0;i<9;i++)tree(g,36+i*71,214+Math.sin((36+i*71)/640*12.57)*9,80+hr(i,4,18)*34,i+3,'#2c0e0a','#d8601e','255,120,40')},
  mid:g=>{band(g,226,'#170706',384,a=>Math.sin(a)*5);for(let i=0;i<3;i++)tree(g,60+i*128,228,150+hr(i,5,18)*30,i+20,'#170706','#ff9a3a','255,140,50');for(let x=4;x<384;x+=16)ln(g,'#170706',2,x,VH,x,206);ln(g,'#170706',1.6,0,212,384,212)},
  live:(g,ox,t)=>{g.globalCompositeOperation='lighter';/* fruit drops from the far rows and bursts */for(let i=0;i<9;i++){const q=(t*.006+hr(i,1,81))%1,x=loop(hr(i,2,81)*600,ox,.2,560,40);if(q<.8){dGlow(g,x,120+q*q*130,8,'255,140,50',.6);disc(g,x,120+q*q*130,1.8,'#ffc060')}else dGlow(g,x,205,(q-.8)*90,'255,120,40',(1-q)*2.2)}},
  set(g,x,y,c,v){if(v<.55)tree(g,x,y,Math.min(118,(y-c)*.98),Math.floor(v*90),'#1c0b08','#ffae4a','255,140,50');
   else if(v<.78){for(const[a,s]of[[-10,1],[10,.8]]){g.fillStyle='#4a2612';g.beginPath();g.moveTo(x+a-9*s,y-11*s);g.lineTo(x+a+9*s,y-11*s);g.lineTo(x+a+6*s,y);g.lineTo(x+a-6*s,y);g.fill();for(let k=0;k<4;k++)disc(g,x+a-6*s+k*4*s,y-12*s-(k%2)*2,2.8*s,k%2?'#ff8a30':'#ffb050');dGlow(g,x+a,y-13*s,16*s,'255,140,50',.5)}ln(g,'#3a1c0e',1.6,x+20,y,x+28,y-64);ln(g,'#3a1c0e',1.6,x+28,y,x+34,y-64);for(let k=1;k<7;k++)ln(g,'#3a1c0e',1.2,x+20+k*1.1,y-k*9,x+28+k*.9,y-k*9)}
   else{for(let i=0;i<4;i++){const l=14+hr(i,x|0,5)*30,xx=x-20+i*13;ln(g,'#1c0b08',1.8,xx,c,xx+4,c+l*.5,xx,c+l);dGlow(g,xx,c+l+3,10,'255,140,50',.5);disc(g,xx,c+l+3,2.8,'#ffa040')}}},
  low(g,x,y,a){if(a<.5)ln(g,'#2a120a',1,x+a*16,y,x+a*16+2,y+3+a*9)}};

 /* 19: a hunting hall: timber frames, mounted heads, kennels with eyes in them */
 SCN[19]={sky:g=>{dGrad(g,VH,'#150b07','#2a170d','#3a2012');for(let x=0;x<VW;x+=15){g.fillStyle=`rgba(0,0,0,${.12+hr(x,1,19)*.2})`;g.fillRect(x,0,14,VH)}dGlow(g,VW*.5,VH*.8,190,'255,120,40',.22)},
  far:g=>{for(let i=0;i<5;i++){const x=i*128+64;ln(g,'#0f0805',9,x-64,VH,x-64,70,x,24,x+64,70);ln(g,'#0f0805',5,x-64,96,x+64,96);const s=i%2?1:1.15;disc(g,x,128,17*s,'#4a2a14');disc(g,x,128,14*s,'#2a160a');/* a mounted stag or hound's head */ln(g,'#c8b088',2,x-3,122,x-9,112,x-16,110);ln(g,'#c8b088',2,x-9,112,x-10,103);ln(g,'#c8b088',2,x+3,122,x+9,112,x+16,110);ln(g,'#c8b088',2,x+9,112,x+10,103);dPoly(g,[x-5,120,x+5,120,x+3,134,x,138,x-3,134],'#7a4e2c');g.fillStyle='#ff9a40';g.fillRect(x-3.4,125,1.6,1.2);g.fillRect(x+1.8,125,1.6,1.2)}},
  mid:g=>{for(let i=0;i<3;i++){const x=i*128;g.fillStyle='#0c0604';g.beginPath();g.moveTo(x+14,VH);g.lineTo(x+14,176);g.arc(x+44,176,30,Math.PI,0);g.lineTo(x+74,VH);g.fill();ln(g,'#4a2c18',3,x+14,VH,x+14,176);ln(g,'#4a2c18',3,x+74,VH,x+74,176);g.beginPath();g.arc(x+44,176,30,Math.PI,0);g.stroke();for(let k=0;k<6;k++)ln(g,'#6a6058',1.6,x+20+k*9.6,VH,x+20+k*9.6,156+Math.abs(k-2.5)*5);
     g.fillStyle='#1c100a';g.fillRect(x+90,214,32,60);g.fillStyle='#3a2416';g.fillRect(x+87,210,38,5);hound(g,x+104,210,1.5,'#241510')}},
  live:(g,ox,t)=>{for(let i=0;i<9;i++){const q=(t*.011+hr(i,1,91)*5)%5;if(q>3.4)continue;const x=loop(i*42.67+44+((i%3)-1)*0,ox,.45,384,0),bl=q<.2?q*5:q>3.2?(3.4-q)*5:(q>1.6&&q<1.7?0:1),y=212+hr(i,2,91)*16;g.fillStyle=`rgba(255,${150+i*8},60,${.9*bl})`;for(const d of[-3.4,3.4]){g.beginPath();g.ellipse(x+d,y,2,1.3,d*.06,0,6.283);g.fill()}}},liveTop:1,
  set(g,x,y,c,v){if(v<.42){g.fillStyle='#2a1a12';g.fillRect(x-19,y-10,38,10);g.fillStyle='#5a3a24';g.fillRect(x-21,y-12,42,3);hound(g,x-1,y-12,1.35,'#5c4a40','#ffb050');ln(g,'#c8902e',2.2,x-3,y-41,x+7,y-43)}
   else if(v<.72){g.fillStyle='#0c0705';g.fillRect(x-23,y-30,46,30);g.fillStyle='#8a6a30';for(let i=0;i<9;i++)g.fillRect(x-20+i*4.6,y-3-hr(i,2,19)*3,5,1.2);oval(g,x-3,y-7,13,6,'#4a3222');disc(g,x+10,y-9,5,'#4a3222');dPoly(g,[x+8,y-13,x+9,y-19,x+13,y-13],'#4a3222');for(let i=0;i<8;i++)ln(g,'#7a7068',1.5,x-22+i*6.3,y,x-22+i*6.3,y-30);g.fillStyle='#5a3820';g.fillRect(x-26,y-34,52,4);g.fillRect(x-25,y-30,3,30);g.fillRect(x+22,y-30,3,30);oval(g,x+32,y-2,6,2.4,'#8a8078')}
   else{const l=Math.min(52,(y-c)*.42);g.fillStyle='#c8902e';g.fillRect(x-15,c,30,2.4);dPoly(g,[x-12,c+2,x+12,c+2,x+12,c+l,x,c+l-8,x-12,c+l],'#5a2412');oval(g,x,c+l*.55,4.4,3.6,'#e0b060');for(const[a,b]of[[-5,-4],[-1.8,-6.4],[1.8,-6.4],[5,-4]])disc(g,x+a,c+l*.55+b,1.6,'#e0b060')}}};

 /* 20: waves that froze as they broke, and the ships they caught */
 SCN[20]={sky:g=>{dGrad(g,VH,'#062028','#0f4a50','#3c948c','#bfeade');dGlow(g,120,150,130,'230,255,245',.4);disc(g,120,150,15,'#f4fff8')},
  far:g=>{band(g,200,'#1f6a6c',640,a=>Math.sin(a*3)*4);for(let i=0;i<4;i++){const x=40+i*160,s=.8+hr(i,1,20)*.5;/* a curling wave of glass */g.fillStyle=lg(g,0,110,0,VH,'#6ad0c4','#1a5a5e');g.beginPath();g.moveTo(x-60*s,VH);g.quadraticCurveTo(x-16*s,150,x+20*s,150-46*s);g.quadraticCurveTo(x+58*s,150-54*s,x+62*s,150-12*s);g.quadraticCurveTo(x+44*s,150-32*s,x+30*s,150-8*s);g.quadraticCurveTo(x+18*s,190,x+70*s,VH);g.fill();ln(g,'rgba(235,255,250,.75)',1.2,x-34*s,196,x-4*s,152,x+20*s,150-46*s,x+48*s,150-46*s,x+62*s,150-12*s)}},
  mid:g=>{for(let i=0;i<2;i++){const x=i*192+90;/* a ship held fast, heeled over */g.save();g.translate(x,222);g.rotate(i?.2:-.26);dPoly(g,[-46,0,50,0,38,24,-34,24],'#12282c');g.fillStyle='#24484a';g.fillRect(-48,-3,100,4);for(const[m,h]of[[-20,84],[16,100]]){ln(g,'#12282c',3,m,0,m,-h);ln(g,'#12282c',1.6,m-18,-h*.7,m+18,-h*.7);dPoly(g,[m-16,-h*.7,m+16,-h*.7,m+11,-h*.34,m+2,-h*.42,m-8,-h*.3],'rgba(140,190,184,.4)')}g.restore()}g.fillStyle=lg(g,0,216,0,VH,'rgba(150,230,220,.75)','rgba(20,80,84,.95)');g.beginPath();g.moveTo(0,VH);for(let x=0;x<=384;x+=16)g.lineTo(x,224-(x/16%2)*9-Math.sin(x/384*12.57)*5);g.lineTo(384,VH);g.fill()},
  live:(g,ox,t)=>{g.globalCompositeOperation='lighter';/* a line of light runs along the still water, the way the ice sings */for(let i=0;i<10;i++){const q=(t*.004*(1+hr(i,1,20))+hr(i,2,20))%1,y=196+i*6,w=26+i*7,x=loop(q*620+i*70,ox,.18,600,60),a=Math.sin(q*3.14)*.55;g.fillStyle=`rgba(220,255,248,${a})`;g.fillRect(x,y,w,1);g.fillRect(x+w*.3,y+2,w*.4,.7)}},
  set(g,x,y,c,v){if(v<.5){const s=.55+v*.7;g.fillStyle=lg(g,0,y-62*s,0,y,'rgba(225,255,250,.92)','rgba(40,130,130,.9)');g.beginPath();g.moveTo(x-34*s,y);g.quadraticCurveTo(x-10*s,y-22*s,x-2*s,y-54*s);g.quadraticCurveTo(x+20*s,y-74*s,x+32*s,y-40*s);g.quadraticCurveTo(x+14*s,y-50*s,x+10*s,y-30*s);g.quadraticCurveTo(x+8*s,y-12*s,x+26*s,y);g.fill();ln(g,'#fff',1,x-20*s,y-14*s,x-4*s,y-50*s,x+14*s,y-62*s,x+31*s,y-42*s);for(const a of[-6,2,9])ln(g,'rgba(255,255,255,.5)',.7,x+a*s,y-4,x+(a+3)*s,y-26*s)}
   else if(v<.75){/* an anchor, and its chain up into the dark */for(let k=c;k<y-50;k+=6)oval(g,x,k+3,1.6,3,'#3a5a5a');ln(g,'#547c7a',4,x,y-50,x,y-10);ln(g,'#547c7a',3,x-10,y-42,x+10,y-42);g.strokeStyle='#547c7a';g.lineWidth=4;g.beginPath();g.arc(x,y-24,17,.35,Math.PI-.35);g.stroke();dPoly(g,[x-21,y-22,x-11,y-20,x-18,y-12],'#547c7a');dPoly(g,[x+21,y-22,x+11,y-20,x+18,y-12],'#547c7a')}
   else for(const[a,h,w]of[[-14,30,9],[-3,54,12],[9,40,10],[19,20,7]])dShard(g,x+a,y,w,h,a*.3,'#e8fffa','#4ab0a8','#ffffff')},
  low(g,x,y,a,b){if(a<.6)dPoly(g,[x+3,y,x+10,y,x+6+b*2,y+4+b*12],'rgba(200,250,240,.8)')},
  bio:{col:'190,250,240',torch:'170,245,232',tint:'rgba(90,200,190,.12)',hue:'rgba(50,130,130,.9)',lift:'rgba(16,52,54,.5)'}};

 /* 22: one great candle, and everything that flies to it */
 SCN[22]={sky:g=>{dGrad(g,VH,'#0c0806','#20140c','#2e1c0e');for(let y=0,r=0;y<VH;y+=14,r++)for(let x=-(r%2)*14;x<VW;x+=28){g.fillStyle=`rgba(255,210,140,${hr(x,y,22)*.05})`;g.fillRect(x,y,27,13)}},
  back(g,ox,t){const x=loop(VW*.55,ox,.05,700,110),f=Math.sin(t*.13)*2,s=1+Math.sin(t*.21)*.05;g.fillStyle='#cdb98c';g.fillRect(x-19,132,38,150);g.fillStyle='#8e7a52';g.fillRect(x+7,132,12,150);oval(g,x,132,19,5,'#f0dfae');for(const[a,l]of[[-17,34],[-9,58],[4,26],[13,46]]){g.fillStyle='#e2d0a0';g.fillRect(x+a-2,132,4.4,l);disc(g,x+a+.2,132+l,2.6,'#e2d0a0')}
   g.globalCompositeOperation='lighter';dGlow(g,x,108,150*s,'255,190,90',.42);g.globalCompositeOperation='source-over';ln(g,'#2a1c10',1.6,x,131,x+1,122);flame(g,x,126,18,46*s,f,'#ff9a30');flame(g,x,126,11,30*s,f*.7,'#ffdf80');flame(g,x,126,5,15,f*.4,'#fffbe8')},
  far:g=>{for(let i=0;i<4;i++){const x=i*160;g.strokeStyle='#120b07';g.lineWidth=13;g.beginPath();g.moveTo(x,VH);g.lineTo(x,110);g.quadraticCurveTo(x+10,38,x+80,20);g.quadraticCurveTo(x+150,38,x+160,110);g.stroke();g.strokeStyle='rgba(255,200,110,.25)';g.lineWidth=1;g.stroke();for(let k=0;k<7;k++)moth(g,x+hr(k,i,2)*18-9,120+k*20,.8+hr(k,i,3)*.6,1,k%2?'#4a3824':'#5c472c')}},
  mid:g=>{for(let i=0;i<8;i++){const x=22+i*48+hr(i,1,23)*14,h=34+hr(i,2,23)*62,w=9+hr(i,3,23)*7;g.fillStyle=lg(g,x,0,x+w,0,'#7c6a48','#4c3e28');g.fillRect(x,VH-h,w,h);oval(g,x+w/2,VH-h,w/2,2,'#a89468');g.fillStyle='#7c6a48';g.fillRect(x+1,VH-h,2.4,10+h*.2);dGlow(g,x+w/2,VH-h-7,20,'255,190,90',.55);flame(g,x+w/2,VH-h,4,10,0,'#ffcf70')}},
  live:(g,ox,t)=>{const cx=loop(VW*.55,ox,.05,700,110);for(let i=0;i<22;i++){const r=26+hr(i,1,24)*120,a=t*(.006+.008*hr(i,2,24))*(i%2?1:-1)+i*2.4,x=cx+Math.cos(a)*r+Math.sin(t*.05+i)*8,y=110+Math.sin(a)*r*.42+Math.sin(t*.07+i*3)*7,f=.3+.7*Math.abs(Math.sin(t*.35+i));moth(g,x,y,.7+hr(i,3,24)*.7,f,Math.sin(a)>0?'#1a100a':'#a88c5c')}},
  set(g,x,y,c,v){if(v<.55){oval(g,x,y-1,22,3.4,'#c8b488');for(const[a,h,w]of[[-15,20,7],[-6,42,9],[5,58,10],[15,28,8]]){const hh=h*(.7+v*.7);g.fillStyle=lg(g,x+a-w/2,0,x+a+w/2,0,'#efe0b4','#9c885c');g.fillRect(x+a-w/2,y-hh,w,hh);oval(g,x+a,y-hh,w/2,1.8,'#fff4d0');g.fillStyle='#efe0b4';g.fillRect(x+a-w/2-1,y-hh,2,hh*.4);dGlow(g,x+a,y-hh-6,18,'255,200,110',.75);flame(g,x+a,y-hh,4,9,0,'#ffdf90')}}
   else if(v<.8){for(const[a,l,s]of[[-14,20,1],[2,34,1.3],[17,14,.8]]){ln(g,'#8a7a60',.8,x+a,c,x+a,c+l);oval(g,x+a,c+l+11*s,5*s,12*s,'#8c7654');for(let k=0;k<4;k++)ln(g,'#5a4a32',1,x+a-4*s,c+l+(4+k*5)*s,x+a+4*s,c+l+(6+k*5)*s)}}
   else{/* a saint with moth's wings */g.fillStyle='#4a3c2a';g.fillRect(x-13,y-8,26,8);for(const d of[-1,1]){dPoly(g,[x,y-40,x+d*26,y-60,x+d*30,y-38,x+d*14,y-24],'#7a6646');dPoly(g,[x,y-30,x+d*20,y-26,x+d*16,y-10,x+d*4,y-14],'#6a5638');disc(g,x+d*19,y-46,3.6,'#d8b878');disc(g,x+d*19,y-46,1.6,'#2a1c10')}dPoly(g,[x-7,y-8,x-4,y-42,x+4,y-42,x+7,y-8],'#94805a');disc(g,x,y-47,5,'#a8946c')}},
  bio:{col:'255,225,160',torch:'255,205,120',tint:'rgba(220,170,90,.12)',hue:'rgba(110,86,54,.9)',lift:'rgba(40,28,14,.5)'}};

 /* 24: he is lying on his side behind everything, and he breathes */
 SCN[24]={sky:g=>{dGrad(g,VH,'#2a1c30','#7a4a40','#c88a50','#f0c080');for(let i=0;i<6;i++)cloud(g,hr(i,1,25)*VW,34+hr(i,2,25)*60,60,'rgba(90,50,50,.35)')},
  back(g,ox,t){const b=Math.sin(t*.022),x=-ox*.05%60,up=b*7;/* knees, belly, shoulder and the sleeping face */g.fillStyle='#472b28';g.beginPath();g.moveTo(x-40,VH);g.lineTo(x-40,190);g.quadraticCurveTo(x+20,96,x+78,168);g.quadraticCurveTo(x+150,92-up*2,x+236,140-up);g.quadraticCurveTo(x+280,84-up,x+330,136);g.lineTo(x+344,146);g.quadraticCurveTo(x+350,112,x+392,104);g.quadraticCurveTo(x+428,98,x+446,122);g.lineTo(x+452,140);g.lineTo(x+470,152);g.lineTo(x+456,158);g.lineTo(x+460,166);g.lineTo(x+454,172);g.lineTo(x+456,184);g.quadraticCurveTo(x+440,200,x+410,196);g.lineTo(x+600,220);g.lineTo(x+600,VH);g.fill();
   ln(g,'rgba(255,215,160,.45)',1.6,x+82,164,x+150,122-up*1.4,x+232,138-up);ln(g,'#2c1a18',2.4,x+428,140,x+438,144,x+447,141);ln(g,'#2c1a18',1.8,x+440,176,x+452,175);oval(g,x+396,150,8,12,'#4a2e28');
   /* his breath */const q=(t*.0035)%1;if(b<.4)for(let i=0;i<3;i++)disc(g,x+474+((t*.4+i*22)%66),160+i*3-((t*.4+i*22)%66)*.12,3+((t*.4+i*22)%66)*.12,`rgba(255,235,210,${.16*(1-((t*.4+i*22)%66)/66)})`)},
  far:g=>{band(g,218,'#3c2822',640,a=>Math.sin(a*2)*8+Math.sin(a*5)*3);for(let i=0;i<13;i++){const x=20+i*49,y=216+Math.sin(x/640*12.57)*8;/* ropes and stakes: someone tied him down once */if(i%3===0){ln(g,'#241612',3,x,y+6,x+5,y-26);ln(g,'#7a5a40',1.1,x+5,y-22,x+44,y-60,x+92,y-74)}else tree(g,x,y+4,30+hr(i,4,25)*20,i,'#2a1a16')}},
  mid:g=>{for(let i=0;i<3;i++){const x=i*128+64;g.strokeStyle='#b09a78';g.lineWidth=8;g.globalAlpha=.4;g.beginPath();g.ellipse(x,VH,46,150-i*12,0,Math.PI,Math.PI*1.94);g.stroke();g.globalAlpha=1;ln(g,'rgba(40,24,20,.7)',4,x-46,VH,x-46,220)}band(g,238,'#22140f',384,a=>Math.sin(a*3)*5)},
  set(g,x,y,c,v){if(v<.4){/* his fingers come up through the floor */for(const[a,h,q]of[[-17,30,-.25],[-6,46,-.08],[6,48,.06],[17,36,.2]]){g.save();g.translate(x+a,y);g.rotate(q);const hh=h*(.8+v*.6);g.fillStyle=lg(g,-6,0,6,0,'#a88066','#5c4034');g.beginPath();g.moveTo(-6,2);g.lineTo(-5.4,-hh+6);g.arc(0,-hh+6,5.4,Math.PI,0);g.lineTo(6,2);g.fill();oval(g,.6,-hh+5,3.2,4,'#d8c0a0');ln(g,'rgba(50,30,24,.6)',.9,-4,-hh*.45,4,-hh*.47);ln(g,'rgba(50,30,24,.6)',.9,-4,-hh*.52,4,-hh*.54);g.restore()}}
   else if(v<.72){const h=Math.min(92,y-c-4);g.lineCap='round';for(const a of[-20,0,20]){for(const[c2,w,o]of[['#3a2a22',8,0],['#b39f7c',5.4,0],['rgba(255,250,225,.45)',1.2,-1]]){g.strokeStyle=c2;g.lineWidth=w;g.beginPath();g.moveTo(x+a+o,y);g.bezierCurveTo(x+a-15+o,y-h*.35,x+a-13+o,y-h*.8,x+a+12+o,y-h);g.stroke()}}}
   else for(let i=0;i<9;i++){const l=18+hr(i,x|0,6)*30,xx=x-22+i*5.4;g.strokeStyle=i%2?'#4a3428':'#6a4c38';g.lineWidth=1.7;g.beginPath();g.moveTo(xx,y);g.quadraticCurveTo(xx+3,y-l*.7,xx+10,y-l);g.stroke()}},
  low(g,x,y,a,b){if(a<.5){g.strokeStyle='#5a4030';g.lineWidth=1;g.beginPath();g.moveTo(x+a*16,y);g.quadraticCurveTo(x+a*16+3,y+4,x+a*16+1,y+5+b*8);g.stroke()}}};

 /* 26: a belfry with no floor, and bells that swing without a sound */
 SCN[26]={sky:g=>{dGrad(g,VH,'#0c0e1c','#232a48','#5a648c');disc(g,366,74,24,'#d8dcf0');disc(g,358,70,22,'rgba(90,100,140,.35)')},
  back(g,ox,t){for(let i=0;i<4;i++){const x=loop(i*170+60,ox,.1,680,90),s=44+(i%2)*22,y=26+(i%2)*14;ln(g,'#10131f',5,x,-4,x,y);bellAt(g,x,y,s,Math.sin(t*.028+i*1.3)*.34,'#1c2136','#3c4668');disc(g,x-Math.sin(t*.028+i*1.3-.5)*s*.6,y+s*1.06,s*.12,'#10131f')}},
  far:g=>{for(let i=0;i<5;i++){const x=i*128;ln(g,'#12162a',11,x,VH,x,96);g.strokeStyle='#12162a';g.lineWidth=9;g.beginPath();g.arc(x+64,100,64,Math.PI,0);g.stroke();ln(g,'#12162a',5,x,150,x+128,150);for(let k=1;k<6;k++)ln(g,'#12162a',2,x+k*21,150,x+k*21,172);ln(g,'#12162a',3,x,172,x+128,172);ln(g,'rgba(180,190,235,.3)',1,x+5,VH,x+5,104)}},
  mid:g=>{for(let i=0;i<4;i++){const x=i*96+30;ln(g,'#8a8068',1.6,x,0,x+2,150+hr(i,1,27)*50);const y=150+hr(i,1,27)*50;g.fillStyle='#8a8068';g.fillRect(x-1,y,6,12);dPoly(g,[x-2,y+12,x+6,y+12,x+8,y+22,x-4,y+22],'#6a6050')}g.fillStyle='#0c0f1c';for(let i=0;i<384;i+=32){g.fillRect(i,226,22,60);g.fillRect(i,222,32,8)}},
  set(g,x,y,c,v){if(v<.45){/* a bell that fell and cracked */g.save();g.translate(x,y);g.rotate(v<.22?.35:-.28);bellAt(g,0,-39,40,0,'#8c7a46','#c8b272');g.restore();ln(g,'#1c1608',1.6,x+5,y-34,x,y-24,x+7,y-15,x+2,y-4)}
   else if(v<.8){const l=(y-c)*.38;g.fillStyle='#33251a';g.fillRect(x-24,c+2,48,5);ln(g,'#5a4a38',2,x,c+7,x,c+l-30);bellAt(g,x,c+l-28,28,(v-.62)*1.2,'#7e8098','#b8bcd8');ln(g,'#9a8c6c',1.4,x+13,c+6,x+15,y-26);dPoly(g,[x+12,y-26,x+18,y-26,x+20,y-17,x+10,y-17],'#9a3a3a')}
   else{g.fillStyle='#4a5070';g.fillRect(x-13,y-7,26,7);dPoly(g,[x-9,y-7,x-7,y-40,x+7,y-40,x+9,y-7],'#6a7294');disc(g,x,y-45,6,'#7e86a8');for(const d of[-1,1])ln(g,'#7e86a8',3.4,x+d*8,y-36,x+d*12,y-47,x+d*5,y-46)}}};

 /* 31: a walled garden by moonlight: willows, white lilies, graves */
 SCN[31]={sky:g=>{dGrad(g,VH,'#141c22','#33464a','#6e8880','#b4c4b0');dGlow(g,330,86,110,'240,248,230',.5);disc(g,330,86,27,'#eef2e2');for(const[a,b,r]of[[322,80,5],[338,92,4],[334,76,2.6]])disc(g,a,b,r,'#d4dac8')},
  far:g=>{band(g,214,'#33463e',640,a=>Math.sin(a*2)*5);for(let i=0;i<11;i++){const x=24+i*58,h=52+hr(i,1,31)*56;if(i%4===2){/* a little temple */g.fillStyle='#4e625a';dPoly(g,[x-32,160,x,138,x+32,160],'#4e625a');for(let k=-2;k<3;k++)g.fillRect(x+k*12-2.4,160,4.8,56);g.fillRect(x-32,210,64,6)}else{g.fillStyle='#283a32';g.beginPath();g.moveTo(x-9,218);g.quadraticCurveTo(x-13,218-h*.5,x,218-h);g.quadraticCurveTo(x+13,218-h*.5,x+9,218);g.fill()}}},
  mid:g=>{for(let i=0;i<2;i++){const x=i*192+58;ln(g,'#18241e',9,x,VH,x+4,170,x-3,112);for(let k=0;k<4;k++)ln(g,'#18241e',3.4,x-3,118,x-34+k*24,88+Math.abs(k-1.5)*7);
     for(let k=0;k<17;k++){const a=-58+k*7.2,l=52+hr(k,i,32)*62;g.strokeStyle=k%2?'#4a6252':'#3a5044';g.lineWidth=1.4;g.beginPath();g.moveTo(x+a*.55,96+Math.abs(a)*.2);g.quadraticCurveTo(x+a,92+Math.abs(a)*.2,x+a*1.05,98+l);g.stroke()}
     /* a rose arch */const q=x+100;g.strokeStyle='#dfe6da';g.lineWidth=2;for(const w of[25,20]){g.beginPath();g.moveTo(q-w,VH);g.lineTo(q-w,190);g.arc(q,190,w,Math.PI,0);g.lineTo(q+w,VH);g.stroke()}for(let k=0;k<15;k++){const a=Math.PI+k/14*3.14;disc(g,q+Math.cos(a)*23,190+Math.sin(a)*23,2+hr(k,3,i)*1.6,k%3?'#f4f6ee':'#e8c8cc')}}},
  live:(g,ox,t)=>{/* willow strands in the wind, and pale moths */for(let i=0;i<12;i++){const x=loop(i*49,ox,.3,588,40),s=Math.sin(t*.022+i*.7)*7;g.strokeStyle='rgba(70,96,82,.8)';g.lineWidth=1.3;g.beginPath();g.moveTo(x,0);g.quadraticCurveTo(x+s*.3,50,x+s,72+hr(i,1,33)*56);g.stroke()}for(let i=0;i<8;i++)moth(g,loop(hr(i,2,33)*560+Math.sin(t*.01+i)*40,ox,.25,560,40),130+Math.sin(t*.023+i*2)*42,.8,.3+.7*Math.abs(Math.sin(t*.3+i)),'rgba(250,255,240,.8)')},
  set(g,x,y,c,v){if(v<.42){for(let i=0;i<5;i++){const a=-20+i*10,h=26+hr(i,x|0,31)*34;g.strokeStyle='#5c8068';g.lineWidth=1.7;g.beginPath();g.moveTo(x+a*.7,y);g.quadraticCurveTo(x+a*.6,y-h*.6,x+a,y-h);g.stroke();oval(g,x+a*.8+4,y-h*.35,6,1.7,'#6c9276',-.6);for(let k=0;k<5;k++){const q=-Math.PI/2+(k-2)*.5;oval(g,x+a+Math.cos(q)*4.6,y-h+Math.sin(q)*4.6,5,1.8,k%2?'#ffffff':'#dfe8dc',q)}disc(g,x+a,y-h-1,1.6,'#f0d070')}dGlow(g,x,y-40,40,'240,255,235',.22)}
   else if(v<.72){for(const[a,h,w]of[[-13,30,17],[12,22,14]]){g.fillStyle='#8c988e';g.beginPath();g.moveTo(x+a-w/2,y);g.lineTo(x+a-w/2,y-h+w/2);g.arc(x+a,y-h+w/2,w/2,Math.PI,0);g.lineTo(x+a+w/2,y);g.fill();g.fillStyle='#5e6a62';g.fillRect(x+a-4,y-h+9,8,1.4);g.fillRect(x+a-4,y-h+13,8,1.4);g.fillRect(x+a-4,y-h+17,5,1.4)}for(let i=0;i<9;i++)disc(g,x-24+i*6,y-2-hr(i,x|0,8)*4,2.2,i%3?'#ffffff':'#eac8cc')}
   else{/* a weeping angel */g.fillStyle='#7c8a80';g.fillRect(x-13,y-9,26,9);dPoly(g,[x-9,y-9,x-5,y-42,x+6,y-42,x+10,y-9],'#b4c0b4');dPoly(g,[x-4,y-42,x-21,y-60,x-23,y-30,x-7,y-20],'#98a69a');dPoly(g,[x+4,y-42,x+17,y-57,x+20,y-30,x+8,y-22],'#a6b4a8');disc(g,x+1,y-46,5.2,'#c2ccc0');ln(g,'#c2ccc0',2.8,x+7,y-36,x+5,y-46)}},
  low(g,x,y,a,b){if(a<.45){ln(g,'#4a6654',1.1,x+a*30,y,x+a*30+1,y+5+b*13);disc(g,x+a*30+1,y+6+b*13,1.6,'#eef2e6')}},
  bio:{col:'225,240,220',tint:'rgba(190,220,200,.10)'},petal:'#f4f0f2'};

 /* 32: stone wells with the storm at the bottom, and lightning that climbs out */
 SCN[32]={sky:g=>{dGrad(g,VH,'#0b0a1a','#1c1c3a','#3c3a66','#6c628c');for(let i=0;i<10;i++)cloud(g,hr(i,1,32)*VW,10+hr(i,2,32)*70,60+hr(i,3,32)*40,i%2?'rgba(20,18,44,.7)':'rgba(60,56,100,.5)')},
  far:g=>{band(g,222,'#17162c',640,a=>Math.sin(a*3)*5);for(let i=0;i<4;i++){const x=80+i*160;g.fillStyle='#211f3c';g.fillRect(x-28,188,56,40);g.fillStyle='#35325a';g.fillRect(x-32,182,64,7);ln(g,'#17162c',3,x-26,184,x-26,140);ln(g,'#17162c',3,x+26,184,x+26,140);dPoly(g,[x-38,142,x,118,x+38,142],'#17162c');dGlow(g,x,184,34,'255,240,160',.4)}},
  mid:g=>{for(let i=0;i<3;i++){const x=i*128+50;/* copper rods with coils */ln(g,'#0e0d1c',6,x,VH,x,120);ln(g,'#7a4c30',2,x,VH,x,96);for(let k=0;k<6;k++){g.strokeStyle='#a8683c';g.lineWidth=2.4;g.beginPath();g.ellipse(x,128+k*8,9-k*.6,2.6,0,0,6.283);g.stroke()}disc(g,x,94,4.6,'#c8804a')}},
  live:(g,ox,t)=>{/* every bolt starts in a well and climbs */for(let i=0;i<4;i++){const P=170+i*37,c=Math.floor((t+i*61)/P),q=(t+i*61)%P,x=loop(80+i*160,ox,.15,640,80);if(x<-20||x>VW+20)continue;if(q>P-40){g.globalCompositeOperation='lighter';dGlow(g,x,188,18+(q-P+40)*.7,'255,240,160',.4*(q-P+40)/40);g.globalCompositeOperation='source-over'}
    if(q<24){const a=q<8?1:1-(q-8)/16,top=190-Math.min(1,q/7)*200;g.globalCompositeOperation='lighter';dGlow(g,x,186,46,'255,240,170',.5*a);g.globalAlpha=a;let xx=x,y=188;const p=[xx,y];for(let k=0;y>top;k++){xx+=(hr(k,c,i)-.5)*26;y-=20;p.push(xx,y)}if(p.length>2){ln(g,'rgba(255,232,140,.45)',4,...p);ln(g,'#fffbe0',1.3,...p)}g.globalAlpha=1;g.globalCompositeOperation='source-over'}}},
  set(g,x,y,c,v){if(v<.45){dGlow(g,x,y-24,40,'255,240,160',.5);g.fillStyle='#4c4a6c';g.fillRect(x-19,y-20,38,20);for(let r=0;r<3;r++)for(let k=0;k<4;k++){g.fillStyle=(r+k)%2?'#5e5c82':'#403e5c';g.fillRect(x-18.4+k*9.4,y-19.4+r*6.6,8.6,5.8)}g.fillStyle='#7c7aa4';g.fillRect(x-22,y-24,44,5);oval(g,x,y-24,17,2.2,'#fff0a0');ln(g,'#3a2c24',2.6,x-18,y-23,x-18,y-52);ln(g,'#3a2c24',2.6,x+18,y-23,x+18,y-52);ln(g,'#6a5040',2,x-20,y-46,x+20,y-46);dPoly(g,[x-28,y-50,x,y-66,x+28,y-50],'#38345a')}
   else if(v<.78){const h=Math.min(76,y-c-14);ln(g,'#8a5636',2.6,x,y,x,y-h);for(let k=0;k<5;k++){g.strokeStyle=k%2?'#e09a5a':'#b8703c';g.lineWidth=2;g.beginPath();g.ellipse(x,y-14-k*7,8-k,2.4,0,0,6.283);g.stroke()}g.fillStyle='#38345a';g.fillRect(x-10,y-6,20,6);dGlow(g,x,y-h,20,'255,240,160',.8);disc(g,x,y-h,3.6,'#fff6c0')}
   else for(const[a,s]of[[-14,1],[13,.8]]){/* jars that catch the lightning */g.fillStyle='rgba(190,200,240,.35)';g.fillRect(x+a-8*s,y-24*s,16*s,24*s);g.strokeStyle='#c8d0f0';g.lineWidth=1;g.strokeRect(x+a-8*s,y-24*s,16*s,24*s);g.fillStyle='#a8683c';g.fillRect(x+a-6*s,y-28*s,12*s,4*s);dGlow(g,x+a,y-12*s,14*s,'255,240,160',.6);ln(g,'#fffbe0',1.2,x+a-3*s,y-20*s,x+a+3*s,y-14*s,x+a-2*s,y-10*s,x+a+2*s,y-4*s)}},
  bio:{col:'225,215,255',torch:'255,236,150',tint:'rgba(120,110,210,.14)',hue:'rgba(80,76,130,.85)',lift:'rgba(30,28,60,.5)'}};

 /* 37: nothing here but what looks back at you */
 SCN[37]={sky:g=>{dGrad(g,VH,'#020204','#07070d','#0d0e18')},
  far:g=>{for(let i=0;i<7;i++){const x=i*92+20,h=110+hr(i,1,37)*90;/* huge hands of stone reaching up */g.fillStyle='#0f1019';g.beginPath();g.moveTo(x-13,VH);g.lineTo(x-15,VH-h*.6);for(let k=0;k<4;k++){const fx=x-15+k*9;g.lineTo(fx+1,VH-h*(.92+(k%2)*.08));g.quadraticCurveTo(fx+4,VH-h*(1+(k%2)*.08),fx+7,VH-h*.9);g.lineTo(fx+8,VH-h*.62)}g.lineTo(x+32,VH-h*.72);g.lineTo(x+30,VH-h*.5);g.lineTo(x+17,VH-h*.34);g.lineTo(x+15,VH);g.fill()}},
  mid:g=>{for(let i=0;i<4;i++){const x=i*96+40;ln(g,'#06070b',7,x,VH,x-4,170,x+3,90);ln(g,'#06070b',3,x+2,110,x+18,116);ln(g,'#06070b',1,x+18,116,x+18,126);g.fillStyle='#0a0b11';g.fillRect(x+14,126,8,12);g.fillStyle='#14161f';g.fillRect(x+15.6,128,4.8,8)}},
  live:(g,ox,t)=>{/* eyes open in the dark, look at you, and close */for(let i=0;i<13;i++){const P=330+hr(i,1,38)*260,c=Math.floor((t+i*90)/P),q=((t+i*90)%P)/P;if(q>.62)continue;const o=Math.min(1,q*14,(.62-q)*14)*(q>.3&&q<.325?.1:1),x=loop(hr(i,c,39)*600,ox,.12+hr(i,2,38)*.2,580,50),y=48+hr(c,i,40)*140,s=1+hr(i,3,38)*2.6,lk=clamp((VW/2-x)/200,-1,1);g.fillStyle=i%5?'rgba(190,200,255,.75)':'rgba(255,120,110,.8)';for(const d of[-1,1]){g.beginPath();g.ellipse(x+d*s*2.7,y,s*1.7,Math.max(.1,s*o),d*.18,0,6.283);g.fill()}if(o>.4){g.fillStyle='#04040a';for(const d of[-1,1]){g.beginPath();g.ellipse(x+d*s*2.7+lk*s*.7,y,s*.45,s*.8*o,0,0,6.283);g.fill()}}}},
  set(g,x,y,c,v){if(v<.4){/* a traveller whose lantern went out */g.fillStyle='#3c4058';g.beginPath();g.moveTo(x-13,y);g.quadraticCurveTo(x-13,y-23,x-2,y-25);g.quadraticCurveTo(x+9,y-22,x+17,y);g.fill();skull(g,x+1,y-24,2.2);ln(g,'#b8b4a4',1.6,x+5,y-14,x+16,y-9,x+22,y-10);ln(g,'#4a4c5c',1.2,x+22,y-11,x+22,y-8);g.fillStyle='#4a4c5c';g.fillRect(x+18,y-8,8,8);g.fillStyle='#0a0a12';g.fillRect(x+19.6,y-6.4,4.8,5)}
   else if(v<.72){const h=Math.min(84,y-c-10);g.fillStyle='#262a3e';g.beginPath();g.moveTo(x-10,y);g.lineTo(x-12,y-h*.55);for(let k=0;k<4;k++){const fx=x-12+k*7;g.lineTo(fx+1,y-h*(.86+(k%2)*.1));g.quadraticCurveTo(fx+3.4,y-h*(.98+(k%2)*.1),fx+5.6,y-h*.84);g.lineTo(fx+6.4,y-h*.58)}g.lineTo(x+25,y-h*.68);g.lineTo(x+22,y-h*.46);g.lineTo(x+13,y-h*.3);g.lineTo(x+12,y);g.fill();ln(g,'rgba(150,160,210,.35)',1,x-10,y,x-12,y-h*.55,x-11,y-h*.86)}
   else for(const[a,h]of[[-15,38],[0,50],[14,32]]){ln(g,'#3a3c50',2.4,x+a,y,x+a+2,y-h);g.fillStyle='#1a1c28';g.fillRect(x+a-1.6,y-h-5,7,6);g.strokeStyle='rgba(150,155,190,.4)';g.lineWidth=1;g.beginPath();g.moveTo(x+a+2,y-h-6);g.quadraticCurveTo(x+a-3,y-h-14,x+a+3,y-h-20);g.stroke()}}};

 /* 39: a red sky so heavy that it runs down */
 SCN[39]={sky:g=>{dGrad(g,VH,'#1c0206','#5a0a10','#a8201a','#e0603a')},
  back(g,ox,t){/* the clouds drip */for(let i=0;i<9;i++){const x=loop(i*76+t*.12,ox,.06,684,100),y=26+hr(i,1,39)*34,w=58+hr(i,2,39)*26;cloud(g,x,y,w,i%2?'#4a070c':'#6e0d12');for(let k=0;k<4;k++){const dx=(hr(i,k,40)-.5)*w*1.3,q=(t*.004*(1+hr(k,i,41))+hr(i,k,42))%1,l=(q<.7?q/.7:1)*(26+hr(k,i,43)*46);g.fillStyle=`rgba(150,16,20,${q<.7?.85:(1-q)*2.8})`;g.fillRect(x+dx,y+4,2.2,l);disc(g,x+dx+1.1,y+4+l,2.4,g.fillStyle)}}},
  far:g=>{for(let i=0;i<9;i++){const x=10+i*72,h=70+hr(i,1,44)*90,w=15+hr(i,2,44)*10;g.fillStyle='#260508';g.fillRect(x,VH-h,w,h);dPoly(g,[x-4,VH-h,x+w/2,VH-h-30-hr(i,3,44)*24,x+w+4,VH-h],'#260508');if(i%2)dPoly(g,[x+w,VH-h+8,x+w+26,VH-h+34,x+w+26,VH-h+42,x+w,VH-h+22],'#260508');g.fillStyle='#ff9a50';g.fillRect(x+w/2-1.4,VH-h+14,2.8,6)}band(g,238,'#260508',640,a=>Math.sin(a*4)*4)},
  mid:g=>{for(let i=0;i<6;i++){const x=20+i*64,h=94+hr(i,1,45)*60,q=(hr(i,2,45)-.5)*.3;g.save();g.translate(x,VH);g.rotate(q);ln(g,'#140204',3,0,0,0,-h);dPoly(g,[-3,-h,0,-h-13,3,-h],'#4a1416');g.fillStyle='#38060a';g.beginPath();g.moveTo(1,-h+4);g.quadraticCurveTo(18,-h-2,36,-h+7);g.lineTo(29,-h+16);g.lineTo(38,-h+24);g.lineTo(24,-h+27);g.lineTo(27,-h+38);g.quadraticCurveTo(12,-h+31,1,-h+36);g.fill();g.restore()}},
  set(g,x,y,c,v){if(v<.45){/* a hill of swords */oval(g,x,y,25,8,'#3c0a0e');for(let i=0;i<7;i++){const a=-19+i*6.4,q=(hr(i,x|0,7)-.5)*.7,h=26+hr(i,x|0,9)*20;g.save();g.translate(x+a,y-3);g.rotate(q);ln(g,'#b8a8ac',2.2,0,0,0,-h);ln(g,'#7a5a30',2.4,-4.6,-h,4.6,-h);ln(g,'#4a2420',2.6,0,-h,0,-h-6);g.restore()}}
   else if(v<.76){const h=Math.min(94,y-c-6);ln(g,'#2a0e10',3,x,y,x,y-h);dPoly(g,[x-3.4,y-h,x,y-h-11,x+3.4,y-h],'#d0b0a8');g.fillStyle='#a01a20';g.beginPath();g.moveTo(x+1,y-h+5);g.quadraticCurveTo(x+16,y-h,x+32,y-h+7);g.lineTo(x+26,y-h+18);g.lineTo(x+34,y-h+29);g.lineTo(x+20,y-h+30);g.lineTo(x+23,y-h+44);g.quadraticCurveTo(x+10,y-h+36,x+1,y-h+42);g.fill();disc(g,x+13,y-h+20,5,'#f0b060');disc(g,x+13,y-h+20,2.6,'#a01a20')}
   else for(let i=0;i<8;i++){const l=8+hr(i,x|0,5)*36,xx=x-24+i*7;g.fillStyle='#b01c22';g.fillRect(xx,c,3,l);disc(g,xx+1.5,c+l,2.6,'#d02a2c')}},
  low(g,x,y,a,b){if(a<.5){g.fillStyle='#a8181e';g.fillRect(x+a*24,y,1.8,2+b*9);disc(g,x+a*24+.9,y+2+b*9,1.5,'#c8262a')}},
  bio:{col:'255,110,100',torch:'255,90,70',tint:'rgba(220,40,40,.14)',hue:'rgba(120,28,34,.85)',lift:'rgba(44,8,10,.5)'}};

 /* 41: the tunnel it left, and the one that is still digging */
 SCN[41]={sky:g=>{dGrad(g,VH,'#1c1008','#3c2614','#5a3a1e');for(let i=0;i<7;i++){g.fillStyle=i%2?'rgba(20,10,4,.28)':'rgba(170,120,64,.12)';g.beginPath();g.moveTo(0,i*40);for(let x=0;x<=VW;x+=20)g.lineTo(x,i*40+Math.sin(x*.02+i*2)*9);for(let x=VW;x>=0;x-=20)g.lineTo(x,i*40+16+Math.sin(x*.024+i)*8);g.fill()}for(let i=0;i<46;i++)oval(g,hr(i,1,41)*VW,hr(i,2,41)*VH,2+hr(i,3,41)*5,2+hr(i,4,41)*3,'rgba(20,10,4,.35)')},
  back(g,ox,t){/* its road crosses behind the wall: ring after ring goes by */const x0=-ox*.1%40;ln(g,'#120904',74,-20,140,VW+20,140);const q=(t%900)/900;if(q<.75){const hd=q/.75*1500;for(let i=0;i<34;i++){const x=hd-i*19-40;if(x<-40||x>VW+40)continue;const y=140+Math.sin(x*.02+t*.02)*6,r=30-Math.max(0,i-26)*3.4;oval(g,x,y,12,r,i%2?'#b08458':'#94693f');oval(g,x-3,y-r*.45,5,r*.3,'rgba(255,225,180,.18)');if(i===0){oval(g,x+7,y,9,r*.86,'#3a1a10');for(let k=0;k<7;k++){const a=-1.4+k*.46;dPoly(g,[x+8+Math.cos(a)*8,y+Math.sin(a)*r*.8-2,x+8+Math.cos(a)*8,y+Math.sin(a)*r*.8+2,x+3,y+Math.sin(a)*r*.45],'#f0e2c0')}}}}},
  far:g=>{/* the wall in front of the road, with holes bored through it */g.fillStyle='#4a2f18';g.beginPath();g.rect(0,0,640,VH);for(let i=0;i<5;i++){const x=64+i*128,r=38+hr(i,1,42)*12;g.moveTo(x+r*1.1,136);g.ellipse(x,136,r*1.1,r,0,0,6.283,true)}g.fill('evenodd');for(let i=0;i<5;i++){const x=64+i*128,r=38+hr(i,1,42)*12;for(let k=0;k<3;k++){g.strokeStyle=['#23130a','#7c5430','#38220f'][k];g.lineWidth=3;g.beginPath();g.ellipse(x,136,r*1.1+2+k*3.4,r+2+k*3.4,0,0,6.283);g.stroke()}}for(let i=0;i<40;i++)oval(g,hr(i,5,42)*640,(i%2?200:10)+hr(i,6,42)*60,3+hr(i,7,42)*6,2+hr(i,8,42)*3,i%3?'#3a2412':'#6a4626')},
  mid:g=>{for(let i=0;i<4;i++){const x=i*96+30;g.strokeStyle='#24150a';g.lineWidth=5;g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+22,40,x-18,70,x+8,92+hr(i,1,43)*30);g.stroke();ln(g,'#24150a',2.4,x+6,54,x+26,78);ln(g,'#24150a',2,x,70,x-16,96)}band(g,236,'#2a190c',384,a=>Math.sin(a*2)*7+Math.sin(a*7)*2)},
  set(g,x,y,c,v){if(v<.4){/* a shed skin: rings standing on the floor */for(let i=0;i<4;i++){const h=34+Math.sin(i*1.1)*14,xx=x-27+i*17;g.strokeStyle='#54371e';g.lineWidth=7.4;g.beginPath();g.ellipse(xx,y,11,h,0,Math.PI,0);g.stroke();g.strokeStyle='#d0a878';g.lineWidth=4.6;g.stroke();g.strokeStyle='rgba(255,240,210,.5)';g.lineWidth=1;g.stroke()}}
   else if(v<.72){const r=Math.min(27,(y-c)*.27),cy=y-r-10;disc(g,x,cy,r,'#120904');for(let k=0;k<3;k++){g.strokeStyle=['#7c5430','#2a180c','#96683c'][k];g.lineWidth=2.4;g.beginPath();g.arc(x,cy,r+1+k*2.6,0,6.283);g.stroke()}for(let k=0;k<11;k++){const a=k*.571;dPoly(g,[x+Math.cos(a-.12)*r,cy+Math.sin(a-.12)*r,x+Math.cos(a+.12)*r,cy+Math.sin(a+.12)*r,x+Math.cos(a)*r*.68,cy+Math.sin(a)*r*.68],'#7c5430')}for(let i=0;i<8;i++)oval(g,x-24+i*7,y-1.5,4+hr(i,2,x|0)*3,2.6,i%2?'#8a5e36':'#6a4526')}
   else{for(let i=0;i<5;i++){const l=16+hr(i,x|0,4)*(y-c)*.4,xx=x-20+i*10;g.strokeStyle='#7a522e';g.lineWidth=2.4-i%2;g.beginPath();g.moveTo(xx,c);g.bezierCurveTo(xx+8,c+l*.3,xx-8,c+l*.6,xx+3,c+l);g.stroke()}}},
  low(g,x,y,a,b){if(a<.4){g.strokeStyle='#6a4626';g.lineWidth=1.2;g.beginPath();g.moveTo(x+a*36,y);g.quadraticCurveTo(x+a*36+4,y+4,x+a*36,y+4+b*9);g.stroke()}},
  bio:{col:'235,200,140',torch:'255,205,120',tint:'rgba(200,150,80,.12)',hue:'rgba(130,92,54,.9)',lift:'rgba(48,30,14,.5)'}};

 /* 44: a heart as big as a house, still beating */
 SCN[44]={sky:g=>{dGrad(g,VH,'#0c0203','#26060a','#5c120a','#b03a10')},
  back(g,ox,t){const x=loop(VW*.52,ox,.05,720,120),y=112,k=t%74,p=k<9?Math.sin(k/9*3.14):k>14&&k<24?Math.sin((k-14)/10*3.14)*.6:0,s=1+p*.09;g.globalCompositeOperation='lighter';dGlow(g,x,y,150,'255,90,30',.32+p*.22);g.globalCompositeOperation='source-over';
   for(const[a,b,c,d]of[[-16,-44,-60,-130],[12,-46,40,-130],[-34,-10,-190,-60],[36,-6,190,-40],[-20,40,-130,150],[20,44,110,150]]){g.strokeStyle='#4a0a08';g.lineWidth=11;g.beginPath();g.moveTo(x+a,y+b);g.quadraticCurveTo(x+(a+c)*.5+14,y+(b+d)*.35,x+c,y+d);g.stroke();g.strokeStyle=`rgba(255,${120+p*80|0},50,${.35+p*.6})`;g.lineWidth=2.4+p*2;g.stroke()}
   g.save();g.translate(x,y);g.scale(s,s);g.fillStyle='#7a140c';g.beginPath();g.moveTo(-6,60);g.bezierCurveTo(-52,30,-58,-14,-38,-34);g.bezierCurveTo(-22,-50,-4,-42,2,-28);g.bezierCurveTo(10,-46,34,-46,44,-26);g.bezierCurveTo(56,2,34,36,-6,60);g.fill();g.fillStyle='#b02a12';g.beginPath();g.moveTo(-10,44);g.bezierCurveTo(-42,22,-46,-10,-32,-24);g.bezierCurveTo(-18,-34,-6,-26,-4,-14);g.bezierCurveTo(-8,8,-14,26,-10,44);g.fill();for(const q of[[-28,-18,-20,6,-26,24],[4,-18,10,8,-2,36],[30,-22,28,0,12,20],[-20,6,-8,14,-6,30]]){ln(g,`rgba(255,${150+p*90|0},70,${.55+p*.45})`,2+p,...q)}g.restore()},
  far:g=>{for(let i=0;i<32;i++){const x=i*20,h=(i%8<3?120:46)+hr(i,1,46)*52;g.fillStyle=i%2?'#1c0708':'#260a0a';g.fillRect(x,VH-h,20,h);dPoly(g,[x,VH-h,x+5,VH-h-5,x+15,VH-h-5,x+20,VH-h],'#3c1210')}},
  mid:g=>{for(let i=0;i<3;i++){const x=i*128+20;g.fillStyle='#120405';for(let k=0;k<4;k++){const h=64+hr(i,k,47)*74;g.fillRect(x+k*15,VH-h,14,h);dPoly(g,[x+k*15,VH-h,x+k*15+4,VH-h-4,x+k*15+10,VH-h-4,x+k*15+14,VH-h],'#2c0c0a')}const fx=x+84;dGlow(g,fx,VH-20,44,'255,120,40',.5);g.fillStyle='#120405';dPoly(g,[fx-22,VH,fx-14,196,fx+12,190,fx+22,VH],'#1c0708');for(const d of[-7,1,8])ln(g,'#c8501c',1.6,fx+d,196,fx+d*1.3-3,222,fx+d*1.5+2,VH)}},
  set(g,x,y,c,v){if(v<.42){for(const[a,h]of[[-21,28],[-11,50],[0,70],[11,42],[21,22]]){const hh=h*(.75+v*.6);g.fillStyle=lg(g,x+a-6,0,x+a+6,0,'#4a1c18','#1e0a0a');g.fillRect(x+a-5.4,y-hh,10.8,hh);dPoly(g,[x+a-5.4,y-hh,x+a-2,y-hh-3.4,x+a+2.6,y-hh-3.4,x+a+5.4,y-hh],'#7a3224');ln(g,'#ff8a34',1.1,x+a-2,y-hh*.75,x+a+1.6,y-hh*.5,x+a-1,y-hh*.2)}dGlow(g,x,y-10,34,'255,110,40',.4)}
   else if(v<.72){/* a split boulder, still hot inside (nothing here may look like the floor's own columns of fire) */for(const d of[-1,1])dPoly(g,[x+d*2,y,x+d*3,y-34,x+d*13,y-40,x+d*25,y-22,x+d*27,y],d<0?'#3c1612':'#2c0f0d');dGlow(g,x,y-14,26,'255,120,40',.55);dPoly(g,[x-3,y,x-2.4,y-31,x+3,y-33,x+2.4,y],'#ff8a34');ln(g,'#b8481c',1.2,x-8,y-30,x-14,y-18,x-10,y-7);ln(g,'#b8481c',1.2,x+9,y-31,x+15,y-20,x+12,y-6)}
   else{/* a vein, thick as a tree, running from roof to floor */g.strokeStyle='#5c1410';g.lineWidth=13;g.beginPath();g.moveTo(x-10,c);g.bezierCurveTo(x+18,c+(y-c)*.3,x-18,c+(y-c)*.65,x+8,y);g.stroke();g.strokeStyle='#8e2616';g.lineWidth=7;g.stroke();g.strokeStyle='#ffa048';g.lineWidth=2;g.stroke()}},
  low(g,x,y,a,b){if(a<.45){g.fillStyle='#ff9a3a';g.fillRect(x+a*30,y,1.6,2+b*8)}}};

 /* 48: where the crowns went: crucibles, moulds and rivers of gold */
 SCN[48]={sky:g=>{dGrad(g,VH,'#100804','#2c1808','#5a3410');for(let y=0,r=0;y<VH;y+=18,r++)for(let x=-(r%2)*20;x<VW;x+=40){g.fillStyle=`rgba(0,0,0,${.1+hr(x,y,48)*.22})`;g.fillRect(x+.6,y+.6,39,17)}dGlow(g,VW/2,VH,230,'255,150,40',.3)},
  far:g=>{for(let i=0;i<4;i++){const x=i*160+80;/* a furnace with a crowned face for a door */g.fillStyle='#1c0f07';g.beginPath();g.moveTo(x-54,VH);g.lineTo(x-48,112);g.quadraticCurveTo(x,70,x+48,112);g.lineTo(x+54,VH);g.fill();g.fillRect(x-13,0,26,90);crown(g,x,104,3.2,'#8a6420');dGlow(g,x,190,62,'255,140,40',.5);g.fillStyle='#ffa838';g.beginPath();g.moveTo(x-26,216);g.lineTo(x-26,184);g.quadraticCurveTo(x,158,x+26,184);g.lineTo(x+26,216);g.fill();g.fillStyle='#ffe08a';g.beginPath();g.moveTo(x-15,216);g.lineTo(x-15,194);g.quadraticCurveTo(x,178,x+15,194);g.lineTo(x+15,216);g.fill();for(let k=-3;k<4;k++)ln(g,'#1c0f07',3,x+k*8,218,x+k*8,166);for(const d of[-1,1])dPoly(g,[x+d*10,144,x+d*26,138,x+d*24,146],'#ffc050')}},
  live:(g,ox,t)=>{/* crucibles tip, one after the other, and pour */for(let i=0;i<4;i++){const x=loop(i*170+20,ox,.3,680,90),q=((t+i*110)%440)/440,a=q<.12?q/.12:q<.55?1:q<.67?1-(q-.55)/.12:0,y=62;for(const d of[-12,12])ln(g,'#3a2614',2,x+d,0,x+d,y);if(a>.7){g.fillStyle='#a8661e';g.fillRect(x+17.6,y+10,2.6,VH);for(let k=0;k<5;k++){g.fillStyle='#d8922e';g.fillRect(x+18,y+10+((t*2+k*44)%200),1.6,14)}}g.save();g.translate(x,y);g.rotate(a*.9);dPoly(g,[-17,-3,17,-3,12,19,-12,19],'#4c3218');g.fillStyle='#8a5e2a';g.fillRect(-19,-6,38,4);oval(g,0,-6,15,2.6,'#ffc850');g.restore()}},
  mid:g=>{for(let i=0;i<3;i++){const x=i*128+26;/* heaps of crowns waiting their turn */oval(g,x+30,VH,44,40,'#1a0e06');for(let k=0;k<15;k++){const a=k/14*3.14;crown(g,x+30-Math.cos(a)*(20+hr(k,i,49)*20),VH-6-Math.sin(a)*(18+hr(i,k,49)*18),.8+hr(k,i,50)*.5,k%3?'#7c5818':'#a87c28')}ln(g,'#1a0e06',8,x+92,VH,x+92,40);g.fillStyle='#4c3218';for(let y=52;y<VH;y+=30)g.fillRect(x+86,y,12,4)}},
  set(g,x,y,c,v){if(v<.4){oval(g,x,y,26,13,'#8a6018');for(let i=0;i<17;i++){const a=i/16*3.14,r=.5+hr(i,x|0,48)*.5;crown(g,x-Math.cos(a)*22*r,y-1-Math.sin(a)*15*r,.75+hr(x|0,i,49)*.35,['#ffd860','#d8a030','#f0c040'][i%3])}dGlow(g,x,y-8,30,'255,210,90',.35)}
   else if(v<.72){/* an anvil with a crown half beaten flat */g.fillStyle='#3a2a1e';g.fillRect(x-9,y-14,18,14);g.fillStyle='#8a8078';g.fillRect(x-17,y-23,30,8);dPoly(g,[x+13,y-23,x+25,y-21,x+13,y-16],'#8a8078');g.fillStyle='#6a625c';g.fillRect(x-8,y-15,16,3);crown(g,x-3,y-23,1.25,'#ffc850');dGlow(g,x-3,y-28,18,'255,180,60',.7);ln(g,'#5a3a20',2.4,x-24,y,x-19,y-30);g.fillStyle='#a49a90';g.fillRect(x-25,y-37,13,8)}
   else{const l=Math.min(46,(y-c)*.36);for(const d of[-13,13])for(let k=c;k<c+l;k+=5)oval(g,x+d,k+2.5,1.3,2.6,'#6a5236');dPoly(g,[x-18,c+l,x+18,c+l,x+13,c+l+24,x-13,c+l+24],'#5c3e20');g.fillStyle='#a8763a';g.fillRect(x-20,c+l-3,40,4);oval(g,x,c+l-3,16,2.4,'#ffcf60');dGlow(g,x,c+l-6,26,'255,180,60',.6);g.fillStyle='#ffb43c';g.fillRect(x+9,c+l,2.4,9)}},
  bio:{col:'255,205,110',torch:'255,180,80',tint:'rgba(230,150,60,.13)',hue:'rgba(120,82,34,.9)',lift:'rgba(44,26,8,.5)'}};

 for(const d in SCN)if(SCN[d].bio)Object.assign(BIO[d],SCN[d].bio);
 {const _a=ambTick;ambTick=function(){const n=amb.length,r=_a();const S=scn();if(S&&S.petal)for(let i=n;i<amb.length;i++)amb[i].c=S.petal;return r}}
 let ON=null;const scn=()=>typeof inAbyss==='function'&&inAbyss()&&!(typeof XM!=='undefined'&&XM&&XM.active)?SCN[depth]:null;
 for(const s of new Set(Object.keys(SCN).map(d=>ABYF(+d).src))){
  const a=DEEPSET[s],b=DEEPTOP[s],c=DEEPLOW[s];DEEPSET[s]=function(...q){return ON?ON.set(...q):a.apply(this,q)};DEEPTOP[s]=function(...q){return ON?undefined:b.apply(this,q)};DEEPLOW[s]=function(...q){return ON?ON.low&&ON.low(...q):c&&c.apply(this,q)}}
 {const _b=banner;banner=function(...q){if(!ON)return _b(...q)}}
 {const _pc=paintChunk;paintChunk=function(){ON=scn();try{return _pc.apply(this,arguments)}finally{ON=null}}}
 {const _bg=bgFor;bgFor=function(d){const S=d>=ABYSS0&&d<=ABYSSEND&&SCN[d];if(!S||DBG&&DBG.d===d)return _bg(d);if(DBG)for(const k of['sky','far','mid'])if(DBG[k])DBG[k].width=DBG[k].height=0;return DBG={d,sky:mk(VW,VH,S.sky),far:mk(640,VH,S.far),mid:mk(384,VH,S.mid)}}}
 {const _db=drawBack;drawBack=function(ox,oy){const S=scn();if(!S)return _db.apply(this,arguments);const b=bgFor(depth),t=RM?600:tk,mv=f=>{if(!f)return;X.save();X.setTransform(K,0,0,K,0,0);try{f(X,ox,t)}finally{X.restore();X.globalCompositeOperation='source-over';X.globalAlpha=1}};
  X.setTransform(1,0,0,1,0,0);X.drawImage(b.sky,0,0);mv(S.back);drawPar(b.far,ox*.15,-oy*.08+10);if(!S.liveTop)mv(S.live);drawPar(b.mid,ox*.45,-oy*.25+30);if(S.liveTop)mv(S.live)}}}
