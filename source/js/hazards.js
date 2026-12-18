/* Deepdelve: Floor hazards. Each floor has its own trap, always telegraphed and always avoidable.
   Gatehouse: swinging blades · Cellars: collapsing floors · Ossuary: bone-spike traps · Ember Vault: fire vents */
let hazards=[],crumb=new Map();
/* the blade only cuts near the bottom of its swing, and swings slower, so a well-timed run gets under it (it used to be
   impossible: the arc was wider than you can cross between passes). A roll also goes through it. */
const BLADE_CUT=.3,BLADE_SLOW=1.6;
Object.assign(SFX,{
 bladeSw(){nz(.32,'bandpass',380*vr(),1500,1.6,.26);tn('sine',140,90,.2,.04)},
 creak(){nz(.25,'bandpass',900,700,9,.07);tn('sawtooth',150,130,.2,.02)},
 crack(){nz(.08,'highpass',2500,1200,1,.25);tn('square',300,120,.06,.05);nz(.18,'lowpass',900,200,1,.2,.06)},
 rubble(){nz(.55,'lowpass',900,60,.8,.55);tn('sine',70,30,.4,.3);for(let i=0;i<3;i++)nz(.05,'bandpass',1800-i*300,700,3,.12,.08+i*.07)},
 rattle(){for(let i=0;i<5;i++)nz(.04,'bandpass',2400+i*120,1500,4,.14,i*.06)},
 boneUp(){nz(.18,'bandpass',2000,600,2,.45);tn('square',500,140,.08,.08);nz(.08,'highpass',3500,2500,1,.2,.03)},
 hiss(){nz(.5,'highpass',3000,5000,1,.1)},
 flameUp(){nz(.6,'bandpass',300,1200,1,.45);nz(.4,'lowpass',800,120,1,.3);tn('sawtooth',70,45,.4,.06)}
});
const floorCause={blade:'Cut down by a swinging blade',bones:'Skewered by the bone spikes',vent:'Burned alive in the vents'};
const flatAt=(x,r)=>{for(let i=-r;i<=r;i++)if(gnd[x+i]!==gnd[x]||gnd[x+i]<0)return false;return true};

function genHazards(arena){
  hazards=[];crumb=new Map();fx2=[];
  const spots=(n,r,minGap,need)=>{const out=[];for(let tries=0;tries<400&&out.length<n;tries++){const x=ri(30,arena-10);if(!flatAt(x,r)||!need(x))continue;if(out.some(o=>Math.abs(o-x)<minGap))continue;out.push(x)}return out.sort((a,b)=>a-b)};
  if(depth===1){ // pendulum blades hung from the vault
    for(const x of spots(2,3,40,x=>gnd[x]-ceil[x]>=8&&bladeFree(x))){const py=(ceil[x]+1)*TS,len=gnd[x]*TS-py-13;
      hazards.push({k:'blade',x:x*TS+8,y:py,len,per:Math.round(ri(130,165)*BLADE_SLOW),ph:ri(0,160),amp:rf(.9,1.05),a:0,pa:0,hit:0})}
  }
  if(depth===2){ // spike pits get a crumbling stone bridge
    for(let x=20;x<arena-2;x++){if(gnd[x]>=0||gnd[x-1]<0)continue;let e=x;while(e<arena&&gnd[e]<0)e++;const row=gnd[x-1];
      if(Math.random()<.8)for(let i=x;i<e;i++){tl[row*LW+i]=5;crumb.set(row*LW+i,{tx:i,ty:row,st:0,t:0})}x=e}
    // and a few false floors over the dark
    for(const x of spots(3,4,30,()=>true)){const row=gnd[x];for(let i=x-1;i<=x+1;i++){for(let y=row;y<LH;y++)tl[y*LW+i]=0;tl[(LH-2)*LW+i]=3;tl[(LH-1)*LW+i]=1;tl[row*LW+i]=5;crumb.set(row*LW+i,{tx:i,ty:row,st:0,t:0});gnd[i]=-1}}
  }
  if(depth===3){ // bone spikes that burst from the floor on a rhythm
    for(const x of spots(6,2,16,()=>true)){const w=ri(2,3);hazards.push({k:'bones',x:x*TS-TS*(w>>1),y:gnd[x]*TS,w:w*TS,per:210,ph:ri(0,209),h:0})}
  }
  if(depth===4){ // grates that vent fire
    for(const x of spots(6,1,14,x=>gnd[x]-ceil[x]>=6)){hazards.push({k:'vent',x:x*TS+2,y:gnd[x]*TS,w:12,per:200,ph:ri(0,199),f:0})}
  }
}
const near=(x,d=VW*.7)=>Math.abs(x-(pl.x+5))<d;
function trapHit(h,frac,fromX){
  const p=pl;if(p.state==='dead'||p.inv>0||rollIF(p))return;
  const lethal=p.hp<=Math.max(1,Math.round(p.max*frac-p.st.armor));
  if(hurtPlayer(Math.round(p.max*frac),fromX,true)&&lethal&&p.state==='dead')p.cause=floorCause[h.k];
}
/* traps kill ordinary foes outright (bosses take nothing, mini-bosses a share of their health) */
function trapFoe(e,frac,dir,kb,o){if(e.dead)return;if(e.k==='duelist')return damageEnemy(e,Math.round(e.max*frac),dir,kb,o||{});
  if(e.mini)return damageEnemy(e,Math.round(e.max*frac),dir,kb,o||{});
  damageEnemy(e,Math.max(1,Math.ceil(e.hp)),dir||0,0,{dot:1,c:'#ff6a4a'});if(!e.dead)killEnemy(e)}
/* where a trap can reach a foe standing on the floor: [left, right, floor y], or null */
function trapZone(h,eh){
  if(h.k==='blade'){const L=h.len,c=Math.min(1,(L+3-eh)/L),r=L*Math.sin(Math.min(h.amp,Math.acos(c)))+12;return[h.x-r,h.x+r,h.y+L+13]}
  if(h.k==='bones'||h.k==='spur')return[h.x,h.x+h.w,h.y];
  if(h.k==='vent')return[h.x-1,h.x+h.w+1,h.y];
  if(h.k==='press')return[h.x,h.x+h.w,h.gy];
  if(h.k==='col')return[h.x-7,h.x+7,h.y];
  if(h.k==='icicle')return h.st===1||h.st===2?[h.x-7,h.x+7,h.gy]:null;
  return null}
/* foes that walk won't step into a trap, or onto spikes; one standing in a trap's reach can still walk out.
   They can still be knocked in. */
function trapAhead(e,dir){const f=e.y+e.h,a=e.x+dir*6,b=a+e.w;
  for(const h of hazards){const z=trapZone(h,e.h);if(!z||Math.abs(z[2]-f)>18)continue;
    const l=z[0]-3,r=z[1]+3;if(a<r&&b>l&&!(e.x<r&&e.x+e.w>l))return true}
  return false}
{const _b=blocked;blocked=function(e,dir){if(_b(e,dir))return true;if(!e.k||!ET[e.k]||ET[e.k].isBoss||ET[e.k].fly||e.mini)return false;return trapAhead(e,dir)}}
function updHazards(){
  const p=pl,box={x:p.x,y:p.y,w:p.w,h:p.h};
  for(const h of hazards){
    if(h.k==='blade'){h.pa=h.a;h.a=h.amp*Math.sin((tk+h.ph)/h.per*6.283);
      const bx=h.x+Math.sin(h.a)*h.len,by=h.y+Math.cos(h.a)*h.len;h.bx=bx;h.by=by;
      if(Math.sign(h.a)!==Math.sign(h.pa)&&near(h.x))sfx('bladeSw',h.x);
      if(Math.abs(h.a)>h.amp*.97&&Math.abs(h.pa)<=h.amp*.97&&near(h.x,VW*.45))sfx('creak',h.x);
      if(h.hit>0)h.hit--;
      if(!h.hit&&Math.abs(h.a)<BLADE_CUT)eachP(q=>{if(!h.hit&&!(q.state==='roll'&&typeof rollIF==='function'&&rollIF(q))&&ov({x:bx-11,y:by-6,w:22,h:16},q)){/* a well-timed roll passes through: the blade is too wide to outrun */const v=Math.cos((tk+h.ph)/h.per*6.283);trapHit(h,.4,bx-Math.sign(v)*20);h.hit=30}});
      for(const e of enemies)if(!e.dead&&!e.sleep&&!ET[e.k].isBoss&&!(e.bhit>tk)&&ov({x:bx-11,y:by-6,w:22,h:16},e)){e.bhit=tk+30;trapFoe(e,.5,Math.sign(Math.cos((tk+h.ph)/h.per*6.283))||1,3)}
    }
    if(h.k==='bones'){const c=(tk+h.ph)%h.per;
      if(c===120&&near(h.x))sfx('rattle',h.x);
      if(c>=120&&c<160&&tk%5===0)burst(h.x+rf(2,h.w-2),h.y-1,'#8e8670',1,{sp:.5,up:.8,g:.08,life:16});
      if(c===160){if(near(h.x))sfx('boneUp',h.x);burst(h.x+h.w/2,h.y-2,'#cfc6ae',12,{sp:2.2,up:1,life:20})}
      h.h=c<160?(c>=120?((c-120)%10<5?1.2:0):0):c<165?(c-160)/5*18:c<190?18:Math.max(0,18*(1-(c-190)/12));
      if(h.h>8){const hb={x:h.x+1,y:h.y-h.h,w:h.w-2,h:h.h};
        eachP(q=>{if(ov(hb,q)&&!(q.pogoT>0)&&q.state!=='dead'&&!(q.inv>0)){trapHit(h,FEEL.boneDmg,h.x+h.w/2);sfx('impale');burst(q.x+5,q.y+q.h-6,'#6a0e16',20,{sp:2.8,life:40})}});
        for(const e of enemies)if(!e.dead&&!e.sleep&&!ET[e.k].isBoss&&!ET[e.k].fly&&ov(hb,e))killEnemy(e,0)}
    }
    if(h.k==='vent'){const c=(tk+h.ph)%h.per;
      if(c===100&&near(h.x))sfx('hiss',h.x);
      if(c>=100&&c<140){if(tk%3===0)parts.push({x:h.x+rf(1,h.w-1),y:h.y-1,vx:rf(-.2,.2),vy:-rf(.6,1.4),g:0,life:22,max:22,c:pick(['#ffb04a','#ff5a2a']),s:.9,glow:1,fric:.97})}
      else if(c<100&&tk%14===0)parts.push({x:h.x+rf(2,h.w-2),y:h.y-1,vx:0,vy:-.35,g:0,life:50,max:50,c:'rgba(90,85,95,.5)',s:2.4,fric:1});
      if(c===140){if(near(h.x))sfx('flameUp',h.x);doShake(near(h.x,90)?3:0)}
      h.f=c<140?0:c<146?(c-140)/6:c<186?1:Math.max(0,1-(c-186)/10);
      if(h.f>.5){const H=58*h.f,hb={x:h.x-1,y:h.y-H,w:h.w+2,h:H};if(tk%2===0)burst(h.x+h.w/2,h.y-rf(4,H),pick(['#ffb04a','#ff7a2a','#ffe9a0']),1,{sp:.6,g:-.08,up:.6,glow:1,life:16});
        eachP(q=>{if(ov(hb,q))trapHit(h,.35,h.x+h.w/2)});
        for(const e of enemies)if(!e.dead&&!e.sleep&&!ET[e.k].isBoss&&!(e.vhit>tk)&&ov(hb,e)){e.vhit=tk+30;trapFoe(e,.3,0,0,{dot:0})}}
    }
  }
  // spike pits: a foe knocked down onto the spikes dies
  for(const e of enemies){if(e.dead||e.sleep||ET[e.k].isBoss||ET[e.k].fly||e.phit>tk)continue;const ty=Math.floor((e.y+e.h+1)/TS);
    for(const x of[e.x+2,e.x+e.w-2])if(tAt(Math.floor(x/TS),ty)===3||tAt(Math.floor(x/TS),ty-1)===3){e.phit=tk+40;sfx('impale');trapFoe(e,.3,0,0,{});break}}
  updFoes2();
  // collapsing floors: step on cracked stone and it gives way half a second later; it grows back after a while
  if(crumb.size){
    eachP(p=>{if(p.onGround&&p.state!=='dead'){const fy=Math.floor((p.y+p.h+1)/TS);for(const fx of[Math.floor((p.x+1)/TS),Math.floor((p.x+p.w-1)/TS)]){const c=crumb.get(fy*LW+fx);if(c&&c.st===0){c.st=1;c.t=0;sfx('crack',fx*TS);burst(fx*TS+8,fy*TS+2,'#5b5566',6,{sp:.8,up:.3,life:20})}}}});
    for(const c of crumb.values()){c.t++;
      if(c.st===1){if(tk%4===0)parts.push({x:c.tx*TS+rf(1,15),y:c.ty*TS+rf(6,14),vx:0,vy:rf(.4,1),g:.08,life:30,max:30,c:'#3a3542',s:1.2,fric:1});
        if(c.t>=30){c.st=2;c.t=0;tl[c.ty*LW+c.tx]=0;sfx('rubble',c.tx*TS);doShake(near(c.tx*TS,60)?3:0);
          for(let i=0;i<6;i++)parts.push({x:c.tx*TS+rf(1,15),y:c.ty*TS+rf(0,10),vx:rf(-.6,.6),vy:rf(0,1),g:.25,life:60,max:60,c:pick(['#2a2630','#3a3542','#4a4552']),s:rf(2,3.6),fric:.99})}}
      else if(c.st===2&&c.t>=420&&!anyP(q=>ov({x:c.tx*TS,y:c.ty*TS,w:TS,h:TS},q))){c.st=0;c.t=0;tl[c.ty*LW+c.tx]=5;burst(c.tx*TS+8,c.ty*TS+4,'#5b5566',4,{sp:.6,life:16})}}
  }
}

/* ---------- drawing ---------- */
function drawCrumble(g,c,al){
  const x=c.tx*TS,y=c.ty*TS,j=c.st===1?Math.sin((tk+al)*2.1)*Math.min(1.2,c.t/14):0,dy=c.st===1?c.t/30*1.5:0;
  g.save();g.translate(x+j,y+dy);
  const gr=g.createLinearGradient(0,-1,0,11);gr.addColorStop(0,'#4a4552');gr.addColorStop(.25,'#2f2b37');gr.addColorStop(1,'#141119');
  g.fillStyle='#0a0810';g.fillRect(-.4,-1.4,TS+.8,12.6);g.fillStyle=gr;g.fillRect(0,-1,TS,11);
  g.fillStyle='rgba(150,170,190,.18)';g.fillRect(0,-1,TS,.6);
  g.strokeStyle='rgba(0,0,0,.75)';g.lineWidth=.7;g.beginPath();const s=hr(c.tx,c.ty,7);
  g.moveTo(2+s*4,-1);g.lineTo(5+s*3,4);g.lineTo(3+s*5,10);g.moveTo(5+s*3,4);g.lineTo(11,5+s*2);g.lineTo(14-s*2,-1);g.moveTo(11,5+s*2);g.lineTo(12,10);g.stroke();
  g.fillStyle='#1d1924';for(const[a,b]of[[3,10],[8,10],[13,10]]){g.beginPath();g.moveTo(a-1.5,b);g.lineTo(a,b+2.5+s*2);g.lineTo(a+1.5,b);g.fill()}
  if(c.st===1){g.fillStyle=`rgba(255,240,220,${.15*Math.sin(tk*.6)+.1})`;g.fillRect(0,-1,TS,1)}
  g.restore();
}
function drawHazards(g,al){
  drawFoes2(g,al);
  const ox=cam.x,l=ox-60,r=ox+VW+60;
  for(const c of crumb.values())if(c.st!==2&&c.tx*TS>l&&c.tx*TS<r)drawCrumble(g,c,al);
  for(const h of hazards){if(h.x<l-80||h.x>r+80)continue;
    if(h.k==='blade'){const a=lerp(h.pa,h.a,al),bx=h.x+Math.sin(a)*h.len,by=h.y+Math.cos(a)*h.len;
      // the sweep is scratched into the floor so you can read its reach
      g.strokeStyle='rgba(150,140,125,.13)';g.lineWidth=.7;g.setLineDash([3,4]);g.beginPath();g.arc(h.x,h.y,h.len+5,Math.PI/2-h.amp,Math.PI/2+h.amp);g.stroke();g.setLineDash([]);
      g.fillStyle='#211d27';g.fillRect(h.x-4,h.y-1,8,3);g.fillStyle='#3a3542';g.fillRect(h.x-4,h.y-1,8,.7);
      g.strokeStyle='#3c3844';g.lineWidth=1.1;g.beginPath();g.moveTo(h.x,h.y+1);g.lineTo(bx,by-4);g.stroke();
      g.strokeStyle='#2a2630';g.lineWidth=.5;for(let i=1;i<h.len/4;i++){const q=i*4/h.len;g.beginPath();g.arc(h.x+(bx-h.x)*q,h.y+(by-4-h.y)*q,.8,0,6.283);g.stroke()}
      g.save();g.translate(bx,by);g.rotate(-a);g.scale(1.35,1.35);
      g.fillStyle='#2a2630';g.fillRect(-2.5,-6,5,5);
      g.beginPath();g.moveTo(-14,-1);g.quadraticCurveTo(0,13,14,-1);g.quadraticCurveTo(0,5,-14,-1);g.closePath();
      g.fillStyle=lg(g,0,-1,0,10,'#a7aab4','#4b4e58');g.fill();g.strokeStyle='#0a0810';g.lineWidth=.8;g.stroke();
      g.strokeStyle='rgba(235,240,255,.55)';g.lineWidth=.5;g.beginPath();g.moveTo(-12,1.2);g.quadraticCurveTo(0,11.4,12,1.2);g.stroke();
      g.fillStyle='rgba(90,14,22,.75)';g.beginPath();g.ellipse(5,4,3,1.2,.4,0,6.283);g.fill();
      g.restore();
      const sp=Math.abs(h.a-h.pa);if(sp>.02){g.globalCompositeOperation='lighter';g.strokeStyle=`rgba(200,210,230,${Math.min(.25,sp*4)})`;g.lineWidth=5;g.beginPath();g.arc(h.x,h.y,h.len+3,Math.PI/2-a-(h.a>h.pa?-.18:.18),Math.PI/2-a,h.a<h.pa);g.stroke();g.globalCompositeOperation='source-over'}
    }
    if(h.k==='bones'){const c=(tk+h.ph)%h.per,warn=c>=120&&c<160;
      g.fillStyle='#17131c';g.fillRect(h.x,h.y-1.5,h.w,1.8);
      for(let i=2;i<h.w;i+=4){g.fillStyle=warn&&(tk>>2)%2?'#8a2a20':'#2b2530';g.fillRect(h.x+i,h.y-1.4,1.6,1)}
      if(h.h>0){for(let i=0;i<h.w/4;i++){const bx=h.x+2+i*4,hh=h.h*(.75+hr(i,h.x,3)*.25),lean=(hr(i,h.x,4)-.5)*2;
        g.beginPath();g.moveTo(bx-1.6,h.y);g.lineTo(bx+lean,h.y-hh);g.lineTo(bx+1.6,h.y);g.closePath();g.fillStyle=lg(g,0,h.y-hh,0,h.y,'#e6dcc4','#7a725e');g.fill();g.strokeStyle='#120e10';g.lineWidth=.4;g.stroke();
        if(hh>8){g.fillStyle='#5a0e16';g.beginPath();g.arc(bx+lean*.9,h.y-hh+1.5,.7,0,6.283);g.fill()}}}
      else for(let i=0;i<3;i++)if(hr(i,h.x,9)<.6){g.fillStyle='#6e6656';g.fillRect(h.x+3+i*(h.w/3),h.y-2.2,3,1)}
    }
    if(h.k==='vent'){const c=(tk+h.ph)%h.per,sp=c>=100&&c<140;
      g.fillStyle='#120e10';g.fillRect(h.x-1,h.y-2,h.w+2,2.4);
      for(let i=0;i<4;i++){g.fillStyle=sp?`rgb(${150+((tk+i*3)%8)*12},60,20)`:'#3a2a22';g.fillRect(h.x+1+i*3,h.y-1.8,1.6,1.6)}
      if(h.f>0){const H=58*h.f;g.globalCompositeOperation='lighter';
        for(let i=0;i<3;i++){const w=h.w*(1.2-i*.3),fl=Math.sin((tk+al)*.6+i)*1.5;
          g.beginPath();g.moveTo(h.x+h.w/2-w/2,h.y);g.quadraticCurveTo(h.x+h.w/2-w*.7+fl,h.y-H*.5,h.x+h.w/2+fl*.5,h.y-H*(1-i*.15));g.quadraticCurveTo(h.x+h.w/2+w*.7+fl,h.y-H*.5,h.x+h.w/2+w/2,h.y);g.closePath();
          g.fillStyle=['rgba(200,60,20,.55)','rgba(255,140,50,.6)','rgba(255,230,160,.7)'][i];g.fill()}
        g.globalCompositeOperation='source-over'}
    }
  }
}
function hazLights(hole,ox,oy){
  foesLights(hole,ox,oy);
  for(const h of hazards){if(h.k==='vent'){const c=(tk+h.ph)%h.per;if(h.f>0)hole(h.x+6-ox,h.y-26-oy,60,.75*h.f);else if(c>=100)hole(h.x+6-ox,h.y-4-oy,26,.5)}
    if(h.k==='bones'){const c=(tk+h.ph)%h.per;if(c>=120)hole(h.x+h.w/2-ox,h.y-8-oy,34,.5)}
    if(h.k==='blade'&&h.bx!==undefined)hole(h.bx-ox,h.by-oy,44,.6)}
}

/* a blade's whole swing must be clear: no stone anywhere inside the arc it sweeps (pivot under the roof, reach down to the floor) */
function bladeFree(x,row){if(row===undefined)row=gnd[x];if(row<0||x<2||x>=LW-2)return false;const px=x*TS+8,py=(ceil[x]+1)*TS,len=row*TS-py-13;if(len<30)return false;
  const R=len+14,n=Math.ceil(R/TS)+1;
  for(let c=x-n;c<=x+n;c++)for(let ty=ceil[x]+1;ty<=Math.min(LH-1,Math.ceil((py+R)/TS));ty++){if(tAt(c,ty)<=0)continue;
    const dx=c*TS+8-px,dy=ty*TS+8-py;if(dy<TS*.5&&Math.abs(dx)<TS*1.2){continue}
    const d=Math.hypot(dx,dy);if(d>R+6)continue;if(Math.atan2(Math.abs(dx),dy)<=1.2||dy<0&&Math.abs(dx)<R*.9&&false)return false}
  return true}
