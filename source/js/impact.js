/* Deepdelve: hit impact. Material sparks along the blow, camera kick, squash, muzzle flashes and kill pops.
   All the numbers live in feel.js. */
const MAT={skeleton:'bone',revenant:'bone',abbot:'bone',shield:'armor',golem:'armor',gaoler:'armor',boss:'armor',wraith:'ether',banshee:'ether'};
const matOf=e=>MAT[e.k]||'flesh';
const kick={x:0,y:0};
function kickCam(dx,dy,a){if(!fxOn.shake())return;kick.x=clamp(kick.x+dx*a,-6,6);kick.y=clamp(kick.y+dy*a,-6,6)}
const wtOf=e=>FEEL.weight[e.k]??1;
/* sparks fly along the blow: ang is the direction the hit travels */
function sparkFx(x,y,ang,mat,big,blood){
  const n=big?1.6:1,cone=(c,k,sp,o)=>{for(let i=0;i<k*n&&parts.length<800;i++){const a=ang+rf(-c,c),v=sp*rf(.45,1)*(big?1.25:1);parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(o.up||0),g:o.g??.12,life:Math.round(rf(.6,1.1)*(o.life||18)),max:o.life||18,c:typeof o.c==='function'?o.c():o.c,s:o.s||1,glow:o.glow||0,fric:o.fric??.9,streak:o.streak||0})}};
  cone(.35,5,4.2,{c:'#fff6dc',glow:1,streak:1,g:0,life:9,s:.9});                       // white flash streaks on every hit
  if(mat==='flesh'){cone(.7,8,2.8,{c:blood||'#7a1420',g:.16,life:30,s:1.1,fric:.95,up:.4})}
  else if(mat==='bone'){cone(.8,7,2.6,{c:()=>pick(['#d8cfb8','#b8ae96','#efe6d0']),g:.18,life:30,s:1.3,fric:.94,up:.6});cone(1.2,4,1,{c:'rgba(200,190,170,.6)',g:-.01,life:26,s:2.2,fric:.92})}
  else if(mat==='armor'){cone(.5,10,5.2,{c:()=>pick(['#ffe9a0','#ffd060','#ffffff']),glow:1,streak:1,g:.14,life:16,s:.8,fric:.93})}
  else if(mat==='ether'){cone(1,9,1.8,{c:()=>pick(['#9ae4ff','#c8f4ff','#5ab8d0']),glow:1,g:-.03,life:34,s:1.2,fric:.93})}
}
/* short-lived drawn effects: muzzle flashes, kill slashes */
let fxq=[];
function muzzle(x,y,ang,col,big){fxq.push({k:'muzzle',x,y,a:ang,t:0,max:big?7:5,c:col,big})}
function updFxq(){for(const f of fxq)f.t++;fxq=fxq.filter(f=>f.t<f.max)}
function drawFxq(g){
  g.save();g.globalCompositeOperation='lighter';
  for(const f of fxq){const q=1-f.t/f.max;
    if(f.k==='muzzle'){const L=(f.big?16:10)*(.6+.4*q),W=(f.big?4:2.6)*q;g.save();g.translate(f.x,f.y);g.rotate(f.a);
      const gr=g.createRadialGradient(0,0,0,0,0,L*.9);gr.addColorStop(0,`rgba(255,255,240,${.9*q})`);gr.addColorStop(.4,`rgba(${f.c},${.6*q})`);gr.addColorStop(1,`rgba(${f.c},0)`);g.fillStyle=gr;g.beginPath();g.arc(0,0,L*.9,0,6.283);g.fill();
      g.fillStyle=`rgba(255,250,225,${q})`;g.beginPath();g.moveTo(-2,0);g.lineTo(0,-W);g.lineTo(L,0);g.lineTo(0,W);g.closePath();g.fill();
      g.beginPath();g.moveTo(0,-W*1.8);g.lineTo(W*.5,0);g.lineTo(0,W*1.8);g.lineTo(-W*.5,0);g.closePath();g.fill();g.restore()}
    else if(f.k==='slash'){g.strokeStyle=`rgba(255,250,235,${q})`;g.lineWidth=2.4*q+.3;g.beginPath();g.moveTo(f.x-Math.cos(f.a)*f.r,f.y-Math.sin(f.a)*f.r);g.lineTo(f.x+Math.cos(f.a)*f.r,f.y+Math.sin(f.a)*f.r);g.stroke()}}
  g.restore();
}
/* the main impact: called by damageEnemy for every direct hit */
function impactFx(e,d,dir,o){
  const cx=e.x+e.w/2,cy=e.y+e.h/2,heavy=o.crit||o.big,ang=o.ang??(dir>=0?0:Math.PI);
  e.sq=o.small?.5:heavy?1.2:1;e.sqd=dir||0;
  sparkFx(cx-Math.cos(ang)*e.w*.3,cy,ang,matOf(e),heavy,ET[e.k].blood);
  splat(cx,e.y+e.h-2,ET[e.k].blood,heavy?4:2);
  rings.push({x:cx,y:cy,r:heavy?14:9,t:6,c:'255,240,220'});
  if(o.small){hitstop(FEEL.stopSmall);return}
  hitstop((o.fin?FEEL.stopFinisher:o.crit?FEEL.stopCrit:o.big?FEEL.stopHeavy:FEEL.stopLight)+Math.min(FEEL.stopDmgMax,Math.floor(d/FEEL.stopDmgPer)));if(o.fin){sfx('finisher',cx);rings.push({x:cx,y:cy,r:e.h*.8+12,t:0,c:'255,225,170'})}
  doShake(o.fin?FEEL.shakeFinisher:heavy?FEEL.shakeHeavy:FEEL.shakeLight);
  kickCam(Math.cos(ang),Math.sin(ang)*.6,o.fin?FEEL.kickKill:heavy?FEEL.kickHeavy:FEEL.kickLight);
}
function killFx(e){
  const cx=e.x+e.w/2,cy=e.y+e.h/2,dir=Math.sign(cx-(pl.x+5))||1;
  fxq.push({k:'slash',x:cx,y:cy,a:rf(-.5,.5)+(dir>0?.3:-.3),r:e.h*.9+8,t:0,max:9});
  rings.push({x:cx,y:cy,r:e.h*.9+10,t:2,c:'255,236,200'});
  burst(cx,cy,'#fff3c0',10,{sp:3.6,glow:1,life:16,g:0,streak:1});
  kickCam(dir,0,FEEL.kickKill);sfx('killPop',cx);stop+=Math.round(FEEL.stopKillExtra*fxOn.stopMul());
}
Object.assign(SFX,{killPop(){nz(.18,'lowpass',2600,300,1,.32);tn('sine',220,60,.22,.22);nz(.05,'highpass',4000,3000,1,.18)}});
{const _u=updParts;updParts=function(){_u();updFxq()}}
