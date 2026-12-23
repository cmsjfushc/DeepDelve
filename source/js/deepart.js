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
const DSKY={};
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
 {const _db=drawBack;drawBack=function(ox,oy){const r=_db.apply(this,arguments);try{if(typeof inAbyss==='function'&&inAbyss()&&M[depth]&&!(typeof XM!=='undefined'&&XM&&XM.active)){
   const c=DSKY[depth]||(DSKY[depth]=build(depth));X.setTransform(1,0,0,1,0,0);const w=c.width;let x=-((ox*.3*K)%w+w)%w;X.globalAlpha=.9;for(;x<VW*K;x+=w)X.drawImage(c,Math.round(x),Math.round(-oy*.1*K));X.globalAlpha=1}}catch(e){}return r}}}
/* the same scenery painted onto the floor's back wall too (many floors cover their sky with a wall), only where there is
   open space, so it reads as carvings, windows and shapes in the wall behind you */
{const _pc=paintChunk;paintChunk=function(ci){const c=_pc.apply(this,arguments);try{if(typeof inAbyss==='function'&&inAbyss()&&DSKY!==undefined&&!(typeof XM!=='undefined'&&XM&&XM.active)){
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
  crystals:(g,x,y,c,tx)=>{g.fillStyle=c||'#bfe8ff';for(let k=0;k<3;k++){const xx=x+2+k*5+(tx%2);g.beginPath();g.moveTo(xx,y);g.lineTo(xx+1.5,y-4-((tx+k)%3)*2);g.lineTo(xx+3,y);g.fill()}},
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
  38:['plate','#2a3448','#c8a850','gold',null,'gearlamp','#a0c8ff'],39:['flesh','#5a1414','#a02020','embers','#ff3a3a','brazier','#ff5050'],40:['paper','#9a8e6e','#5a4e36','ink',null,'candles','#a8ffb8'],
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
