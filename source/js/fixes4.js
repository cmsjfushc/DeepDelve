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
    // boots
    for(const s of[-1,1]){const o=s*walk*.5;E(g,s*7+o+2,-4,8,5);shape(g,lg(g,0,-9,0,0,'#2a2220','#0c0908'),1)}
    // sack on his back
    g.save();g.translate(-22,-46+b);g.rotate(-.18);E(g,0,0,14,19);shape(g,lg(g,-12,-18,12,18,'#9a7444','#5a4020'),1.2);g.strokeStyle='rgba(30,16,6,.5)';g.lineWidth=.7;g.beginPath();g.moveTo(-8,-6);g.quadraticCurveTo(-2,-2,-8,6);g.moveTo(5,-10);g.quadraticCurveTo(10,-2,4,8);g.stroke();
    g.fillStyle='#e8c04a';g.beginPath();g.arc(0,-17,2.6,0,6.283);g.fill();g.restore();
    // coat: wide at the belly, flared at the hem
    g.beginPath();g.moveTo(-19,-8);g.quadraticCurveTo(-24,-30+b,-17,-54+b);g.quadraticCurveTo(0,-62+b,17,-54+b);g.quadraticCurveTo(24,-30+b,19,-8);g.closePath();shape(g,lg(g,-20,0,20,0,'#7e1010','#d83030','#8e1414'),1.5);
    // fur trim and front opening
    g.beginPath();g.moveTo(-20,-9);g.quadraticCurveTo(0,-4,20,-9);g.lineTo(19,-14);g.quadraticCurveTo(0,-9,-19,-14);g.closePath();shape(g,lg(g,0,-15,0,-5,'#ffffff','#d8d6d0'),1.1);
    g.beginPath();g.moveTo(-2.5,-13);g.lineTo(-2,-54+b);g.lineTo(2,-54+b);g.lineTo(2.5,-13);g.closePath();shape(g,lg(g,0,-50,0,-14,'#ffffff','#dedcd6'),.9);
    // belt and buckle
    g.beginPath();g.moveTo(-20,-30+b);g.quadraticCurveTo(0,-24+b,20,-30+b);g.lineTo(20,-24+b);g.quadraticCurveTo(0,-18+b,-20,-24+b);g.closePath();shape(g,lg(g,0,-30,0,-20,'#2a2220','#0c0908'),1);
    g.beginPath();g.rect(-5,-30+b,10,9);shape(g,lg(g,0,-30,0,-20,'#ffe7a0','#b88a24'),1);g.fillStyle='#14100a';g.fillRect(-2.4,-27.4+b,4.8,4);
    // far arm (behind the coat) and near arm: round shoulders sit on the coat, the sleeve bends at the elbow, so nothing hangs loose
    const sw=/W$/.test(e.st||'')?-.9:Math.sin(tk*.08)*.12,arm=(sx,sy,ang,bend,front)=>{g.save();g.translate(sx,sy);g.rotate(ang);
      g.beginPath();g.moveTo(-4.4,-1);g.quadraticCurveTo(-6.4,10,-3.6,13);g.lineTo(5.6,13);g.quadraticCurveTo(7,6,5,-1);g.closePath();shape(g,lg(g,-5,0,6,0,front?'#a01616':'#7a0e0e',front?'#d83030':'#a81c1c'),1.2);
      g.translate(0,12.4);g.rotate(bend);g.beginPath();g.moveTo(-3.8,0);g.lineTo(-3.4,10);g.lineTo(4.8,10);g.lineTo(4.4,0);g.closePath();shape(g,lg(g,-4,0,5,0,front?'#a01616':'#7a0e0e',front?'#d83030':'#a81c1c'),1.2);
      g.beginPath();g.rect(-4.4,8,9.6,4);shape(g,'#f4f2ec',1);E(g,.4,15.4,4.4,4.4);shape(g,lg(g,0,11,0,20,'#2a2220','#0c0908'),1);g.restore()};
    arm(-13,-49+b,.28-sw*.4,-.35,false);
    g.beginPath();g.arc(-13,-49+b,5.4,0,6.283);shape(g,lg(g,-18,-54,-8,-44,'#c42222','#8a1212'),1.2);
    g.beginPath();g.arc(14,-49+b,5.6,0,6.283);shape(g,lg(g,9,-54,19,-44,'#e03a3a','#a01616'),1.2);
    arm(14,-49+b,-.26+sw,-.5,true);
    // head
    E(g,2,-65+b,9.4,9.6);shape(g,lg(g,0,-75,0,-55,'#f8d8bc','#d49a78'),1.2);
    g.fillStyle='rgba(210,90,90,.5)';E(g,7,-63+b,2.4,1.8);g.fill();
    g.fillStyle='#14100a';E(g,5,-67+b,1.2,1.5);g.fill();E(g,10,-67+b,1.2,1.5);g.fill();
    g.strokeStyle='#e8e6e0';g.lineWidth=1.8;g.lineCap='round';g.beginPath();g.moveTo(3,-70+b);g.lineTo(7,-71.4+b);g.moveTo(9,-71.4+b);g.lineTo(13,-70+b);g.stroke();
    // beard, billowing and layered
    g.beginPath();g.moveTo(-8,-63+b);g.quadraticCurveTo(-12,-46+b,0,-38+b);g.quadraticCurveTo(10,-34+b,14,-44+b);g.quadraticCurveTo(15,-56+b,12,-63+b);g.quadraticCurveTo(9,-59+b,2,-59+b);g.quadraticCurveTo(-4,-59+b,-8,-63+b);g.closePath();shape(g,lg(g,0,-62,0,-36,'#ffffff','#d6d4ce'),1.3);
    g.strokeStyle='rgba(150,150,145,.55)';g.lineWidth=.6;g.beginPath();g.moveTo(-3,-55+b);g.quadraticCurveTo(0,-48+b,-4,-42+b);g.moveTo(6,-54+b);g.quadraticCurveTo(9,-48+b,6,-42+b);g.stroke();
    g.beginPath();g.moveTo(-1,-61+b);g.quadraticCurveTo(7,-64+b,13,-61+b);g.quadraticCurveTo(7,-57+b,-1,-61+b);g.closePath();shape(g,'#f2f0ea',.9);
    E(g,7,-62+b,2.3,1.6);g.fillStyle='#d98080';g.fill();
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
  g.save();g.rotate(.5);g.translate(-3,0);sword(g,16,1.8);g.restore();
  g.save();g.translate(6,3);g.beginPath();g.moveTo(-6,-7);g.lineTo(6,-7);g.lineTo(6,1);g.quadraticCurveTo(6,8,0,12);g.quadraticCurveTo(-6,8,-6,1);g.closePath();shape(g,lg(g,-6,-7,6,12,'#8a6a40','#4a3018'),1.2);
  g.beginPath();g.moveTo(-4.2,-5.2);g.lineTo(4.2,-5.2);g.lineTo(4.2,.8);g.quadraticCurveTo(4.2,6,0,9);g.quadraticCurveTo(-4.2,6,-4.2,.8);g.closePath();g.fillStyle=(typeof CAPE!=='undefined'&&pl&&CAPE[pl.cls]?CAPE[pl.cls][0]:'#a02c2c');g.fill();
  g.fillStyle='#e8d4a0';g.beginPath();g.arc(0,0,1.7,0,6.283);g.fill();g.restore()}}

/* v4.5: coins that have settled near each other pile into one fatter coin (same gold), so late floors never fill up with loose coins */
{const _uc=updCoins;updCoins=function(){_uc();if(tk%8||coins.length<3)return;
  const rest=coins.filter(c=>c.onGround&&!c.free&&c.t>40&&!c.got);
  for(let i=0;i<rest.length;i++){const a=rest[i];if(a.got)continue;for(let j=i+1;j<rest.length;j++){const b=rest[j];if(b.got)continue;if(Math.abs(a.x-b.x)<22&&Math.abs(a.y-b.y)<14){a.v=(a.v||1)+(b.v||1);b.got=1;a.x=(a.x+b.x)/2;a.px=a.x}}}
  if(rest.some(c=>c.got))coins=coins.filter(c=>!c.got)}}
