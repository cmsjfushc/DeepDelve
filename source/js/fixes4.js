/* v4.1: fixes from player reports. Picture for every Peddler ware (the camp-bought and run-bonus ones had none). */
{const _dw=drawWare;drawWare=function(g,it){
  const k=it&&it.k;if(!k||!/^x_/.test(k)){return _dw.apply(this,arguments)}
  g.setTransform(6,0,0,6,0,0);g.translate(8,8);
  const R=(a,b,c,d)=>{g.beginPath();g.rect(a,b,c,d)},C=(x,y,r)=>{g.beginPath();g.arc(x,y,r,0,6.283)};
  if(k==='x_plate'){g.beginPath();g.moveTo(-5,-5);g.lineTo(5,-5);g.lineTo(5,1);g.quadraticCurveTo(5,5.5,0,7);g.quadraticCurveTo(-5,5.5,-5,1);g.closePath();shape(g,lg(g,0,-5,0,7,'#c9d2dc','#5a6672'),1);
    g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=.5;g.beginPath();g.moveTo(0,-4);g.lineTo(0,5.5);g.moveTo(-3.6,-1);g.lineTo(3.6,-1);g.stroke()}
  else if(k==='x_vigor'){g.beginPath();g.moveTo(-5,-1);g.quadraticCurveTo(-5,6,0,6);g.quadraticCurveTo(5,6,5,-1);g.closePath();shape(g,lg(g,0,-1,0,6,'#7a5a36','#3a2614'),1);
    g.fillStyle='#d8a85a';g.beginPath();g.ellipse(0,-1,5,1.6,0,0,6.283);g.fill();g.fillStyle='#e8d4a0';C(-1.6,-1.2,.7);g.fill();C(1.8,-.8,.5);g.fill();
    g.strokeStyle='rgba(235,235,235,.6)';g.lineWidth=.5;g.beginPath();g.moveTo(-1,-3);g.quadraticCurveTo(-2,-5,0,-6);g.moveTo(2,-3);g.quadraticCurveTo(1,-5,3,-6.5);g.stroke()}
  else if(k==='x_flask'){g.beginPath();g.moveTo(-1.6,-6);g.lineTo(1.6,-6);g.lineTo(1.6,-3);g.quadraticCurveTo(5,-1,5,2.5);g.quadraticCurveTo(5,6,0,6);g.quadraticCurveTo(-5,6,-5,2.5);g.quadraticCurveTo(-5,-1,-1.6,-3);g.closePath();shape(g,lg(g,0,-6,0,6,'#7ac2f0','#235a8a'),1);
    g.fillStyle='#e8d4a0';R(-2,-7.4,4,1.6);g.fill();g.fillStyle='#fff';g.font='bold 5px Georgia,serif';g.textAlign='center';g.fillText('+1',0,3.4)}
  else if(k==='x_lens'){C(-.5,-.5,4.4);shape(g,lg(g,-4,-4,4,4,'#d8e8f4','#4a6a88'),1);C(-.5,-.5,2.6);g.fillStyle='rgba(20,40,60,.55)';g.fill();
    g.strokeStyle='#c9a24a';g.lineWidth=1.1;g.beginPath();g.moveTo(2.6,2.6);g.lineTo(6,6);g.stroke();g.fillStyle='rgba(255,255,255,.7)';C(-1.6,-1.8,.8);g.fill()}
  else if(k==='x_boots'){g.beginPath();g.moveTo(-3,-6);g.lineTo(2,-6);g.lineTo(2,0);g.quadraticCurveTo(6,1,6,4);g.lineTo(6,5.5);g.lineTo(-4,5.5);g.lineTo(-4,-1);g.closePath();shape(g,lg(g,0,-6,0,6,'#8a5a30','#3a2210'),1);
    g.fillStyle='#e8d4a0';R(-3.4,-6.6,5.8,1.5);g.fill();g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=.4;g.beginPath();g.moveTo(-8,-3);g.lineTo(-5.4,-3);g.moveTo(-8,0);g.lineTo(-5.4,0);g.stroke()}
  else if(k==='x_leech'){g.beginPath();g.moveTo(-4,-4);g.lineTo(4,-4);g.lineTo(4.4,4);g.quadraticCurveTo(0,7,-4.4,4);g.closePath();shape(g,lg(g,0,-4,0,7,'rgba(190,230,210,.9)','rgba(70,120,100,.9)'),1);
    g.fillStyle='#7a5a36';R(-4.6,-6.2,9.2,2.2);g.fill();g.strokeStyle='#14100a';g.lineWidth=1.3;g.beginPath();g.moveTo(-2.4,2.4);g.quadraticCurveTo(-1,-1.2,.6,.6);g.quadraticCurveTo(2,2.6,2.6,-.6);g.stroke();
    g.strokeStyle='#5a1a1a';g.lineWidth=.9;g.stroke()}
  else if(k==='x_map'){g.save();g.rotate(-.1);R(-5.5,-4.5,11,9);shape(g,lg(g,0,-4.5,0,4.5,'#e8d4a0','#b89a5a'),1);g.restore();
    g.strokeStyle='#8a2a2a';g.lineWidth=.8;g.beginPath();g.moveTo(-1.6,-1.6);g.lineTo(1.6,1.6);g.moveTo(1.6,-1.6);g.lineTo(-1.6,1.6);g.stroke();
    g.setLineDash([.9,.9]);g.strokeStyle='#6a4a2a';g.lineWidth=.5;g.beginPath();g.moveTo(-4.2,2.6);g.quadraticCurveTo(-3,-1,-1.8,-1.8);g.stroke();g.setLineDash([])}
  else{/* any ware without a picture of its own: a tied pouch */g.beginPath();g.moveTo(-2,-4);g.quadraticCurveTo(-6,0,-4.6,4);g.quadraticCurveTo(0,7,4.6,4);g.quadraticCurveTo(6,0,2,-4);g.closePath();shape(g,lg(g,0,-4,0,7,'#9a7a4a','#4a3418'),1);
    g.fillStyle='#e8d4a0';R(-2.6,-5.4,5.2,1.6);g.fill();g.fillStyle='#ffe7a8';C(0,1.4,1.6);g.fill()}
}}

/* Santa and the snowman ally, redrawn: rounded, outlined and shaded instead of flat blocks */
{const P=(g,pts)=>{g.beginPath();pts.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath()},E=(g,x,y,rx,ry,r=0)=>{g.beginPath();g.ellipse(x,y,rx,ry,r,0,6.283)};
  DRAW.santa=function(g,e,al){const b=Math.sin(tk*.12)*1.2,f=e.face||1,walk=Math.sin(tk*.2)*(Math.abs(e.vx)>.2?3:0);g.save();g.scale(f,1);
    const stt=e.st||'',wind=/W$/.test(stt),strike=!wind&&stt&&!/^(walk|rest|phase|roar|rise|sleep)$/.test(stt),wp=wind?Math.min(1,(e.t||0)/24):0,sp=strike?Math.max(0,1-(e.t||0)/18):0;
    g.rotate(Math.sin(tk*.045)*.022-wp*.1+(strike?.1*sp:0));
    // boots
    for(const s of[-1,1]){const o=s*walk*.5;E(g,s*7+o+2,-4,8,5);shape(g,lg(g,0,-9,0,0,'#2a2220','#0c0908'),1)}
    // sack on his back
    g.save();g.translate(-22,-46+b);g.rotate(-.18);E(g,0,0,14,19);shape(g,lg(g,-12,-18,12,18,'#9a7444','#5a4020'),1.2);g.strokeStyle='rgba(30,16,6,.5)';g.lineWidth=.7;g.beginPath();g.moveTo(-8,-6);g.quadraticCurveTo(-2,-2,-8,6);g.moveTo(5,-10);g.quadraticCurveTo(10,-2,4,8);g.stroke();
    g.fillStyle='#e8c04a';g.beginPath();g.arc(0,-17,2.6,0,6.283);g.fill();g.restore();
    // coat: wide at the belly, flared at the hem
    g.beginPath();g.moveTo(-19,-8);g.quadraticCurveTo(-24,-30+b,-17,-54+b);g.quadraticCurveTo(0,-62+b,17,-54+b);g.quadraticCurveTo(24,-30+b,19,-8);g.closePath();shape(g,lg(g,-20,0,20,0,'#7e1010','#d83030','#8e1414'),1.5);
    g.strokeStyle='rgba(60,0,0,.35)';g.lineWidth=.8;g.beginPath();g.moveTo(-12,-14);g.quadraticCurveTo(-14,-26+b,-11,-38+b);g.moveTo(12,-14);g.quadraticCurveTo(15,-26+b,11,-38+b);g.stroke();g.strokeStyle='rgba(255,140,140,.3)';g.beginPath();g.moveTo(-17,-22);g.quadraticCurveTo(-19,-34+b,-14,-48+b);g.stroke();
    // fur trim and front opening
    g.beginPath();g.moveTo(-20,-9);g.quadraticCurveTo(0,-4,20,-9);g.lineTo(19,-14);g.quadraticCurveTo(0,-9,-19,-14);g.closePath();shape(g,lg(g,0,-15,0,-5,'#ffffff','#d8d6d0'),1.1);
    g.beginPath();g.moveTo(-2.5,-13);g.lineTo(-2,-54+b);g.lineTo(2,-54+b);g.lineTo(2.5,-13);g.closePath();shape(g,lg(g,0,-50,0,-14,'#ffffff','#dedcd6'),.9);
    // belt and buckle
    g.beginPath();g.moveTo(-20,-30+b);g.quadraticCurveTo(0,-24+b,20,-30+b);g.lineTo(20,-24+b);g.quadraticCurveTo(0,-18+b,-20,-24+b);g.closePath();shape(g,lg(g,0,-30,0,-20,'#2a2220','#0c0908'),1);
    g.beginPath();g.rect(-5,-30+b,10,9);shape(g,lg(g,0,-30,0,-20,'#ffe7a0','#b88a24'),1);g.fillStyle='#14100a';g.fillRect(-2.4,-27.4+b,4.8,4);
    // far arm (behind the coat) and near arm: round shoulders sit on the coat, the sleeve bends at the elbow, so nothing hangs loose
    const sw=wind?2.6*wp+.3:strike?-1.4*sp-.2:Math.sin(tk*.08)*.12,arm=(sx,sy,ang,bend,front)=>{g.save();g.translate(sx,sy);g.rotate(ang);
      g.beginPath();g.moveTo(-4.4,-1);g.quadraticCurveTo(-6.4,10,-3.6,13);g.lineTo(5.6,13);g.quadraticCurveTo(7,6,5,-1);g.closePath();shape(g,lg(g,-5,0,6,0,front?'#a01616':'#7a0e0e',front?'#d83030':'#a81c1c'),1.2);
      g.translate(0,12.4);g.rotate(bend);g.beginPath();g.moveTo(-3.8,0);g.lineTo(-3.4,10);g.lineTo(4.8,10);g.lineTo(4.4,0);g.closePath();shape(g,lg(g,-4,0,5,0,front?'#a01616':'#7a0e0e',front?'#d83030':'#a81c1c'),1.2);
      g.beginPath();g.rect(-4.4,8,9.6,4);shape(g,'#f4f2ec',1);E(g,.4,15.4,4.4,4.4);shape(g,lg(g,0,11,0,20,'#2a2220','#0c0908'),1);g.restore()};
    arm(-13,-49+b,.28-(wind||strike?0:sw)*.4+(wind?-.4*wp:0)+(strike?.3*sp:0),-.35,false);
    g.beginPath();g.arc(-13,-49+b,5.4,0,6.283);shape(g,lg(g,-18,-54,-8,-44,'#c42222','#8a1212'),1.2);
    g.beginPath();g.arc(14,-49+b,5.6,0,6.283);shape(g,lg(g,9,-54,19,-44,'#e03a3a','#a01616'),1.2);
    arm(14,-49+b,(wind||strike?0:-.26)+sw,wind?.6:strike?-.15:-.5,true);
    // head
    E(g,2,-65+b,9.4,9.6);shape(g,lg(g,0,-75,0,-55,'#f8d8bc','#d49a78'),1.2);
    g.fillStyle='rgba(210,90,90,.5)';E(g,7,-63+b,2.4,1.8);g.fill();
    g.fillStyle='#fff';E(g,5,-67+b,2.1,1.9);g.fill();E(g,10.2,-67+b,2.1,1.9);g.fill();g.fillStyle='#2a4a6a';E(g,5.6,-67+b,1.1,1.4);g.fill();E(g,10.8,-67+b,1.1,1.4);g.fill();g.fillStyle='#000';E(g,5.7,-67+b,.55,.8);g.fill();E(g,10.9,-67+b,.55,.8);g.fill();
    g.strokeStyle='#e8e6e0';g.lineWidth=1.8;g.lineCap='round';g.beginPath();g.moveTo(3,-70+b);g.lineTo(7,-71.4+b);g.moveTo(9,-71.4+b);g.lineTo(13,-70+b);g.stroke();
    // beard, billowing and layered
    g.beginPath();g.moveTo(-8,-63+b);g.quadraticCurveTo(-12,-46+b,0,-38+b);g.quadraticCurveTo(10,-34+b,14,-44+b);g.quadraticCurveTo(15,-56+b,12,-63+b);g.quadraticCurveTo(9,-59+b,2,-59+b);g.quadraticCurveTo(-4,-59+b,-8,-63+b);g.closePath();shape(g,lg(g,0,-62,0,-36,'#ffffff','#d6d4ce'),1.3);
    g.strokeStyle='rgba(150,150,145,.55)';g.lineWidth=.6;g.beginPath();g.moveTo(-3,-55+b);g.quadraticCurveTo(0,-48+b,-4,-42+b);g.moveTo(6,-54+b);g.quadraticCurveTo(9,-48+b,6,-42+b);g.stroke();
    g.beginPath();g.moveTo(-1,-61+b);g.quadraticCurveTo(7,-64+b,13,-61+b);g.quadraticCurveTo(7,-57+b,-1,-61+b);g.closePath();shape(g,'#f2f0ea',.9);
    E(g,7.5,-62+b,2.5,2);shape(g,lg(g,5,-65,10,-60,'#f0a0a0','#c06868'),.8);g.fillStyle='rgba(255,255,255,.7)';E(g,6.6,-63+b,.8,.6);g.fill();
    // hat: curved cone, fur brim, bobble
    g.beginPath();g.moveTo(-8,-72+b);g.quadraticCurveTo(-4,-90+b,10,-90+b);g.quadraticCurveTo(22,-88+b,24,-76+b);g.quadraticCurveTo(14,-82+b,13,-72+b);g.closePath();shape(g,lg(g,-8,-90,24,-72,'#a01616','#6a0c0c'),1.4);
    g.beginPath();g.moveTo(-10,-73+b);g.quadraticCurveTo(2,-77+b,15,-73+b);g.quadraticCurveTo(16,-68+b,13,-67+b);g.quadraticCurveTo(2,-70+b,-9,-67+b);g.quadraticCurveTo(-12,-69+b,-10,-73+b);g.closePath();shape(g,lg(g,0,-77,0,-66,'#ffffff','#d8d6d0'),1.2);
    E(g,24,-74+b,4.6,4.6);shape(g,lg(g,20,-79,28,-69,'#ffffff','#cfcdc7'),1.1);
    g.restore()};
  drawSnowman=function(g,s,sword,swing){g.save();g.scale(s,s);
    // three snowballs with shading and a rim
    const ball=(x,y,r)=>{g.beginPath();g.arc(x,y,r,0,6.283);const gr=g.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);gr.addColorStop(0,'#ffffff');gr.addColorStop(.65,'#e3edf7');gr.addColorStop(1,'#a8bcd2');g.strokeStyle=OUT;g.lineWidth=.9;g.lineJoin='round';g.stroke();g.fillStyle=TINT||gr;g.fill()};
    ball(0,-8,9.4);ball(0,-21,7.2);ball(0,-31.5,5.4);
    // stick arms
    g.strokeStyle='#4a3018';g.lineWidth=1.3;g.lineCap='round';g.beginPath();g.moveTo(-6,-22);g.lineTo(-13,-26);g.moveTo(-10.5,-24.6);g.lineTo(-12.5,-29);g.stroke();
    // coal buttons, eyes and carrot
    g.fillStyle=TINT||'#14100a';for(const y of[-24,-19,-14]){g.beginPath();g.arc(0,y,1,0,6.283);g.fill()}
    g.beginPath();g.arc(-2,-33,.9,0,6.283);g.fill();g.beginPath();g.arc(2,-33,.9,0,6.283);g.fill();
    g.beginPath();g.moveTo(.4,-31.4);g.lineTo(7,-30.2);g.lineTo(.4,-29.4);g.closePath();g.fillStyle=TINT||'#ff8a2a';g.fill();g.strokeStyle=OUT;g.lineWidth=.5;g.stroke();
    // scarf with tail
    g.beginPath();g.moveTo(-6.4,-27.6);g.quadraticCurveTo(0,-24.4,6.4,-27.6);g.lineTo(6,-25);g.quadraticCurveTo(0,-22,-6,-25);g.closePath();g.fillStyle=TINT||'#c02828';g.fill();g.strokeStyle=OUT;g.lineWidth=.6;g.stroke();
    g.beginPath();g.moveTo(3,-24.4);g.lineTo(6.4,-24);g.lineTo(7.4,-16);g.lineTo(3.6,-16.4);g.closePath();g.fillStyle=TINT||'#a01c1c';g.fill();g.stroke();
    // top hat
    g.beginPath();g.ellipse(0,-36.4,7.4,1.6,0,0,6.283);g.fillStyle=TINT||'#1a1412';g.fill();g.strokeStyle=OUT;g.lineWidth=.6;g.stroke();
    g.beginPath();g.moveTo(-4,-36.4);g.lineTo(-3.6,-44);g.quadraticCurveTo(0,-45,3.6,-44);g.lineTo(4,-36.4);g.closePath();g.fillStyle=TINT||'#26201c';g.fill();g.stroke();
    g.fillStyle=TINT||'#c02828';g.fillRect(-3.9,-39.6,7.8,1.5);
    if(sword){g.save();g.translate(6,-20);g.rotate(swing);g.fillStyle=TINT||'#6a4a2a';g.fillRect(-1,-1,2,5);g.beginPath();g.moveTo(-1.8,-1);g.lineTo(1.8,-1);g.lineTo(.6,-21);g.lineTo(0,-22.4);g.lineTo(-.6,-21);g.closePath();g.fillStyle=TINT||'#cdeeff';g.fill();g.strokeStyle=OUT;g.lineWidth=.5;g.stroke();
      g.fillStyle=TINT||'#8ab0c8';g.fillRect(-3.4,-1.8,6.8,1.6);g.restore()}
    g.restore()}}

/* after the whole floor is built, drop any swinging blade whose arc touches stone (roofs, walls, platforms added late) */
{const _gl=genLevel;genLevel=function(){const r=_gl.apply(this,arguments);try{if(typeof hazards!=='undefined'&&typeof bladeFree==='function')for(let i=hazards.length-1;i>=0;i--){const h=hazards[i];if(h.k!=='blade')continue;
  const x=Math.round((h.x-8)/TS),row=Math.round((h.y+h.len+13)/TS);if(!bladeFree(x,row))hazards.splice(i,1)}}catch(e){}return r}}

/* a swing, spin or special can't carry you over the line that wakes the boss: only walking (or a roll) does */
{const hold=()=>{try{if(mode==='play'&&ARN&&!bi&&boss&&boss.sleep&&pl&&ARN.trig<1e8){const st=pl.state;
  if(st!=='normal'&&st!=='roll'&&st!=='dead'&&st!=='cine'&&pl.x>ARN.trig-2){pl.x=ARN.trig-2;if(pl.vx>0)pl.vx=0}}}catch(e){}};
  const _t=tick;tick=function(){hold();const r=_t.apply(this,arguments);hold();return r}}

/* v4.3: Sword and Shield has a picture of its own (ground, rack and menus), and a big flask belt shows as one flask and a count */
{const _art=altArt;altArt=function(g,id,P){if(id!=='shield')return _art.apply(this,arguments);
  if(ALTD==='shield')return sword(g,16,1.8,false,SWT[Math.min(WT,SWT.length-1)]);/* in the hand it is only the sword: drawPl hangs the shield on his arm, and drawing both gave him two shields */
  g.save();g.rotate(.5);g.translate(-3,0);sword(g,16,1.8);g.restore();
  g.save();g.translate(6,3);g.beginPath();g.moveTo(-6,-7);g.lineTo(6,-7);g.lineTo(6,1);g.quadraticCurveTo(6,8,0,12);g.quadraticCurveTo(-6,8,-6,1);g.closePath();shape(g,lg(g,-6,-7,6,12,'#8a6a40','#4a3018'),1.2);
  g.beginPath();g.moveTo(-4.2,-5.2);g.lineTo(4.2,-5.2);g.lineTo(4.2,.8);g.quadraticCurveTo(4.2,6,0,9);g.quadraticCurveTo(-4.2,6,-4.2,.8);g.closePath();g.fillStyle=(typeof CAPE!=='undefined'&&pl&&CAPE[pl.cls]?CAPE[pl.cls][0]:'#a02c2c');g.fill();
  g.fillStyle='#e8d4a0';g.beginPath();g.arc(0,0,1.7,0,6.283);g.fill();g.restore()}}

/* v4.5: coins that have settled near each other pile into one fatter coin (same gold), so late floors never fill up with loose coins */
{const _uc=updCoins;updCoins=function(){_uc();if(tk%8||coins.length<3)return;
  const rest=coins.filter(c=>c.onGround&&!c.free&&c.t>40&&!c.got);
  for(let i=0;i<rest.length;i++){const a=rest[i];if(a.got)continue;for(let j=i+1;j<rest.length;j++){const b=rest[j];if(b.got)continue;if(Math.abs(a.x-b.x)<22&&Math.abs(a.y-b.y)<14){a.v=(a.v||1)+(b.v||1);b.got=1;a.x=(a.x+b.x)/2;a.px=a.x}}}
  if(rest.some(c=>c.got))coins=coins.filter(c=>!c.got)}}

/* v5.1 art: a detailed Greatsword (fuller, ridge, shaped crossguard, wrapped grip, pommel, edge highlight, no rust) and a ground picture of Sword and Shield that shows both */
function greatBlade(g,st){
  const c=st.c,gd=st.gd,L=30,W=2.5;
  if(st.glow&&!TINT){g.globalCompositeOperation='lighter';const gr=g.createLinearGradient(-5,0,5,0);gr.addColorStop(0,`rgba(${st.glow},0)`);gr.addColorStop(.5,`rgba(${st.glow},${.28+Math.sin(tk*.15)*.08})`);gr.addColorStop(1,`rgba(${st.glow},0)`);g.fillStyle=gr;g.fillRect(-5,2,10,L);g.globalCompositeOperation='source-over'}
  // grip, wrapped
  g.fillStyle=C('#4a2e1e');g.fillRect(-1,-6.2,2,6.6);g.strokeStyle=OUT;g.lineWidth=.35;g.strokeRect(-1,-6.2,2,6.6);
  if(!TINT){g.strokeStyle='#8a6a48';g.lineWidth=.5;g.beginPath();for(let y=-5.6;y<0;y+=1.3){g.moveTo(-1,y);g.lineTo(1,y+.8)}g.stroke()}
  // pommel
  el(g,0,-7.4,1.7,1.7);shape(g,C(gd),.8);if(!TINT){g.fillStyle='rgba(255,245,200,.7)';g.fillRect(-.8,-8.4,.7,.7)}
  // blade
  g.beginPath();g.moveTo(-W,1.8);g.lineTo(-W*.95,L-6);g.lineTo(-W*.55,L-2);g.lineTo(0,L+2);g.lineTo(W*.55,L-2);g.lineTo(W*.95,L-6);g.lineTo(W,1.8);g.closePath();
  shape(g,lg(g,-W,0,W,0,c[0],c[1],c[2]),1);
  if(!TINT){
    // fuller: darker groove either side of a centre ridge
    g.fillStyle='rgba(40,50,70,.35)';g.beginPath();g.moveTo(-1.2,3);g.lineTo(-.9,L-9);g.lineTo(.9,L-9);g.lineTo(1.2,3);g.closePath();g.fill();
    g.strokeStyle=st.rune||'rgba(250,252,255,.85)';g.lineWidth=.45;g.beginPath();g.moveTo(0,3);g.lineTo(0,L-5);g.stroke();
    g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=.4;g.beginPath();g.moveTo(-W+.35,3);g.lineTo(-W*.9+.3,L-6);g.lineTo(-W*.5,L-2.6);g.stroke();
    g.strokeStyle='rgba(30,40,60,.45)';g.lineWidth=.35;g.beginPath();g.moveTo(W-.3,3);g.lineTo(W*.9-.25,L-6);g.stroke();
    if(st.rune)for(let y=6;y<L-8;y+=3.6){g.strokeStyle=st.rune;g.lineWidth=.45;g.beginPath();g.moveTo(-.9,y);g.lineTo(.9,y+1.1);g.stroke()}}
  // crossguard: curved quillons, a centre boss and end knobs
  g.beginPath();g.moveTo(-6.6,.4);g.quadraticCurveTo(-4,-.9,0,-.4);g.quadraticCurveTo(4,-.9,6.6,.4);g.lineTo(6.2,2.1);g.quadraticCurveTo(3.4,.9,0,1.6);g.quadraticCurveTo(-3.4,.9,-6.2,2.1);g.closePath();shape(g,lg(g,0,-1,0,2.2,'#f0dc9a',gd,'#6a5224'),.9);
  for(const s of[-1,1]){el(g,s*6.6,1.2,1,1.2);shape(g,C(gd),.7)}
  el(g,0,.7,1.7,1.8);shape(g,C(gd),.7);if(!TINT){g.fillStyle=st.rune||'#a02a2a';g.beginPath();g.arc(0,.7,.7,0,6.283);g.fill()}
}
{const _art=altArt;altArt=function(g,id,P){if(id!=='great')return _art.apply(this,arguments);greatBlade(g,SWT[Math.min(WT,SWT.length-1)])}}
{const _dai=drawAltIcon;drawAltIcon=function(g,id,x,y){
  if(id==='great'){g.save();g.translate(x+1,y+2);g.rotate(-.75);g.scale(.6,.6);g.translate(0,-4);const keep=WT;WT=Math.max(WT,2);greatBlade(g,SWT[Math.min(WT,SWT.length-1)]);WT=keep;g.restore();return}
  if(id==='shield'){const keep=WT;WT=2;const cap=typeof CAPE!=='undefined'&&pl&&CAPE[pl.cls]?CAPE[pl.cls][0]:'#a02c2c';
    g.save();g.translate(x,y+1);
    // the sword stands behind, point up and to the left
    g.save();g.translate(1,6);g.rotate(2.75);g.scale(.72,.72);sword(g,16,1.8,false,SWT[2]);g.restore();
    // the shield leans in front
    g.save();g.translate(2.6,3.6);g.rotate(.15);g.scale(.52,.52);g.beginPath();g.moveTo(-6,-7);g.lineTo(6,-7);g.lineTo(6,1);g.quadraticCurveTo(6,8,0,12);g.quadraticCurveTo(-6,8,-6,1);g.closePath();shape(g,lg(g,-6,-7,6,12,'#9a7a4a','#4a3018'),1.4);
    g.beginPath();g.moveTo(-4.2,-5.2);g.lineTo(4.2,-5.2);g.lineTo(4.2,.8);g.quadraticCurveTo(4.2,6,0,9);g.quadraticCurveTo(-4.2,6,-4.2,.8);g.closePath();g.fillStyle=cap;g.fill();
    g.fillStyle='#e8d4a0';g.beginPath();g.arc(0,0,1.8,0,6.283);g.fill();g.restore();
    WT=keep;g.restore();return}
  return _dai.apply(this,arguments)}}

/* v5.1 art: the pinned adventurer. Pinned: he struggles under the beam. Freed (Lift the beam): the beam is heaved aside, he rolls up, sits, stands, dusts himself off, waves and walks away.
   Drawing only: EVFD is ticks since he was freed (set by the wrapper below from the event's own timer), EVRES is the choice taken. */
let EVFD=-1,EVRES=-1;
{const _de=drawEvents;drawEvents=function(g){try{EVFD=-1;EVRES=-1;for(const E of EVS)if(E.k==='trapped'){if(E.done&&E.fd0==null)E.fd0=E.t;if(E.done){EVFD=E.t-E.fd0;EVRES=E.res}}}catch(e){}return _de.apply(this,arguments)}}
function evTrapDraw(g,t,done){
  const fd=done&&EVRES===0&&EVFD>=0?EVFD:-1,L=(a,b,u)=>a+(b-a)*Math.max(0,Math.min(1,u)),ez=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)};
  // rubble that stays
  for(let i=0;i<5;i++){g.beginPath();g.rect(2+i*2.4,-4-(i%2)*1.5,2.4,2.2);shape(g,C('#4a4450'),.5)}
  // the beam: pinned across him; lifted, thrown aside to lie on the ground
  g.save();
  if(fd<0){g.beginPath();g.rect(-12,-9,26,3);g.rotate(-.18);shape(g,lg(g,0,-9,0,-6,'#5a3a22','#2a1a0e'),.9)}
  else{const u1=ez(fd/34),u2=ez((fd-34)/22);let bx=L(0,L(0,22,u2),1),by=-L(0,16,Math.sin(Math.min(1,fd/34)*Math.PI*.5))+L(0,16,u2)+L(0,0,u2),rot=L(-.18,-.7,u1);rot=L(rot,0,u2);
    bx=L(0,5,u1)+L(0,17,u2);by=-L(0,10,u1)+L(0,10,u2)+L(0,4,u2);g.translate(bx,by);g.rotate(rot);g.beginPath();g.rect(-12,-9,26,3);shape(g,lg(g,0,-9,0,-6,'#5a3a22','#2a1a0e'),.9)}
  g.restore();
  // the man
  let u,walkx=0,alpha=1,dust=0,wave=0,gait=0,face=1;
  if(fd<0){u=0}else{u=ez((fd-34)/70);if(fd>104&&fd<150)dust=1;if(fd>=150&&fd<215)wave=1;if(fd>=215){walkx=(fd-215)*.35;gait=Math.sin(fd*.4);alpha=Math.max(0,1-(fd-215)/110)}if(fd>=325)return}
  g.save();g.globalAlpha=alpha;g.translate(walkx,0);
  const th=L(Math.PI+.1,Math.PI*1.5,u),hx=L(3,0,u),hy=L(-3,-9,u),tl=8,sx=hx+Math.cos(th)*tl,sy=hy+Math.sin(th)*tl,phi=L(0,Math.PI/2,Math.min(1,u*1.15));
  const cloth='#7a5a3a',pants='#4a4a58',skin='#e0b890';
  // legs (a step as he walks off)
  for(const s of[-1,1]){const lp=phi+(gait?s*gait*.5:0),ex=hx+Math.cos(lp)*9+s*u*1.6,ey=hy+Math.sin(lp)*9;limb(g,[[hx,hy],[ex,Math.min(ey,0)]],1.6,s<0?'#3a3a48':pants);}
  // far arm
  const arm=(sh,ex,ey,col)=>limb(g,[[sx,sy],[ex,ey]],1.3,col);
  const ang=(a,l)=>[sx+Math.cos(a)*l,sy+Math.sin(a)*l];
  let a1,a2;
  if(fd<0){a1=[-12,-6+Math.sin(t*.2)*2];a2=[sx-4,sy-1+Math.sin(t*.2+1)*1.2];arm(0,a1[0],a1[1],'#9a7a58');limb(g,[[sx,sy],a1],1.3,'#7a5a3a')}
  else{
    // push off the ground while rising, then arms hang, swat the coat, or wave
    const push=fd<104?1-u:0;
    const fa=dust?[sx+Math.cos(1.5+Math.sin(fd*.7)*.5)*7*.8,sy+4]:[sx-1+push*-3,sy+6-push*2];
    const fb=wave?ang(-1.0+Math.sin(fd*.35)*.5,8):dust?[sx+Math.cos(1.2+Math.sin(fd*.7+2)*.5)*5,sy+5]:[sx+1.5+push*-2,sy+6.5-push*3];
    limb(g,[[sx,sy],fa],1.3,'#6a4a2a');limb(g,[[sx,sy],fb],1.3,'#6a4a2a');
    if(wave){g.fillStyle=C(skin);g.beginPath();g.arc(fb[0],fb[1],1.1,0,6.283);g.fill()}
    if(dust&&!TINT){g.fillStyle='rgba(200,185,160,.5)';for(let i=0;i<4;i++){const d=((fd*.6+i*5)%12);g.fillRect(sx-3+i*2.2+Math.sin(i+fd*.2),sy+3+d,1,1)}}}
  // torso
  limb(g,[[hx,hy],[sx,sy]],3.4,cloth);
  if(!TINT){g.strokeStyle='#2a1c10';g.lineWidth=.7;g.beginPath();const bx=hx+(sx-hx)*.12,by=hy+(sy-hy)*.12,bx2=hx+(sx-hx)*.2,by2=hy+(sy-hy)*.2;g.moveTo(bx-1.7,by);g.lineTo(bx2+1.7,by2);g.stroke()}
  // head, hair, face
  const hdx=sx+Math.cos(th)*3.2,hdy=sy+Math.sin(th)*3.2;
  el(g,hdx,hdy,2.7,2.8);shape(g,lg(g,hdx,hdy-3,hdx,hdy+3,'#f0c8a0','#c89a70'),.8);
  g.fillStyle=C('#4a3018');g.beginPath();g.arc(hdx,hdy-.6,2.8,Math.PI*1.05,Math.PI*1.95);g.fill();
  if(!TINT){const up=u>.6||fd>=0&&fd>60;g.fillStyle='#14100a';g.fillRect(hdx+.6,hdy-.4,.7,.7);g.fillRect(hdx+1.9,hdy-.4,.7,.7);
    if(wave||dust){g.fillRect(hdx+.7,hdy+1,1.6,.4)}else if(fd<0){g.fillRect(hdx+.8,hdy+1.2,1.3,.7)}}
  g.restore()}
