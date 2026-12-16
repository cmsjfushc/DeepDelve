/* Deepdelve wall scanner (test builds only). WALLS(ms): builds random floors and lists anything placed wrongly.
   WALK(floor, tries): a test hero runs from the start to the boss gate with real physics; reports where it gets stuck. */
window.WSEED=function(n,fn){const r=Math.random;Math.random=mulberry(n);try{return fn()}finally{Math.random=r}};
window.WALLS=function(ms=30000,fl){const bad={},ex={},t0=performance.now();let n=0;const hit=(k,x)=>{bad[k]=(bad[k]||0)+1;if(!ex[k])ex[k]={d:depth,daily,x:Math.round(x),n:n-1,rooms:RM_MARK.rooms.join()}};
  choosing=false;titleOn=false;$('title').hidden=true;
  const inWall=(b,p=3)=>{for(let y=Math.floor((b.y+p)/TS);y<=Math.floor((b.y+b.h-p)/TS);y++)for(let x=Math.floor((b.x+p)/TS);x<=Math.floor((b.x+b.w-p)/TS);x++)if(tAt(x,y)===1)return true;return false};
  const stands=(x,y)=>{const t=tAt(Math.floor(x/TS),Math.floor((y+2)/TS));return t===1||t===2||t===5};
  while(performance.now()-t0<ms){const dl=n%5===4;if(dl)save.daily.today='2027-'+(1+n%12)+'-'+(1+n%28);const d=fl||1+n%(dl?4:15);save.crypt=1;const N=n;WSEED(N+7e6,()=>startRun(Object.keys(CLS)[N%4],d,dl));n++;
    const R=reachMap(),ok=(x,y)=>!!R.seen[y*LW+x];
    for(let c=1;c<LW-1;c++){const g=gnd[c];if(g>0&&tAt(c,g)!==1&&tAt(c,g)!==5)hit('ground line is not solid',c);if(g>0&&g-ceil[c]<3)hit('ceiling touches the floor',c)}
    for(const e of enemies){if(inWall(e))hit('foe inside a wall: '+(e===boss?'boss':ET[e.k].fly?'flyer':'walker'),e.x/TS)}
    for(const c of chests){if(c.wall)continue;if(inWall(c))hit('chest in a wall',c.x/TS);else if(!stands(c.x+8,c.y+c.h))hit('chest floating',c.x/TS)}
    for(const t of torches)if(tAt(Math.floor(t.x/TS),Math.floor(t.y/TS))===1)hit('torch buried in a wall',t.x/TS);
    for(const b of banners)if(tAt(Math.floor((b.x+7)/TS),Math.floor((b.y+b.len/2)/TS))===1)hit('banner buried in a wall',b.x/TS);
    for(const p of plats){let gone=0;for(let i=0;i<p.w;i++)if(tAt(p.x+i,p.y)!==2)gone++;if(gone)hit('chains holding a missing plank',p.x)}
    for(const h of hazards){const tx=Math.floor((h.x+(h.w||0)/2)/TS);if(['blade','icicle','press'].includes(h.k)&&tAt(tx,Math.floor((h.y+12)/TS))===1)hit('trap in a wall: '+h.k,tx);if(['col','spur','bones','vent'].includes(h.k)&&(tAt(tx,Math.floor(h.y/TS)-1)===1||!stands(tx*TS+8,h.y)))hit('trap off the floor: '+h.k,tx)}
    if(door&&inWall(door))hit('door in a wall',door.x/TS);
    for(const E of EVS){if(tAt(E.a,E.g-1)===1||tAt(E.a,E.g-2)===1)hit('event in a wall',E.a);else if(!ok(E.a,E.g-1))hit('event out of reach',E.a);if(gnd[E.a]!==E.g)hit('event off the ground',E.a)}
    if(MER){if(gnd[MER.a]!==MER.g)hit('merchant off the ground',MER.a);if(tAt(MER.a,MER.g-1)===1)hit('merchant in a wall',MER.a)}
    if(RACK){const a=Math.floor((RACK.x+8)/TS);if(tAt(a,Math.floor((RACK.y-8)/TS))===1)hit('weapon rack in a wall',a)}
    for(const S of SEC){if(!secretWhole(S))hit('secret room damaged',S.a);const fx=S.wx+S.dir;if(!ok(fx,S.g-1))hit('secret wall out of reach',S.a);for(let c=S.a-1;c<=S.a+8;c++)for(let y=S.g-5;y<S.g-3;y++)if(solid(c,y)){hit('no room to climb over a secret block',c);y=99;c=999}if(!chests.some(c=>c.wall===S))hit('secret with no cracked wall',S.a);if(hazards.some(h=>h.x>S.a*TS&&h.x<(S.a+8)*TS))hit('trap inside a secret room',S.a)}
    for(const[k,c]of crumb)if(tl[k]!==5)hit('crumbling floor missing',c.tx);
    if(!ok(Math.floor(ARN.trig/TS),ARN.fy-1))hit('BOSS OUT OF REACH',ARN.trig/TS);
    for(const S of SEC.slice()){const c=chests.find(q=>q.wall===S);breakWall(S);if(c)chests.splice(chests.indexOf(c),1);for(let y=S.g-2;y<S.g;y++)if(tAt(S.wx,y)===1)hit('secret wall did not open',S.a)}
    const R2=reachMap();for(const S of SEC)if(!R2.seen[(S.g-1)*LW+S.a+4])hit('opened secret still sealed',S.a)}
  return{floors:n,bad,ex}};
window.WALK=function(fl,opt={}){choosing=false;titleOn=false;$('title').hidden=true;if(opt.n!=null){save.crypt=1;delete save.lock;WSEED(opt.n+7e6,()=>startRun(Object.keys(CLS)[opt.n%4],1+opt.n%15))}else startRun(opt.cls||'knight',fl,!!opt.daily);const clr=()=>{enemies=enemies.filter(e=>e===boss);hazards=[];proj=[]};clr();DT.run(60);
  let best=pl.x,bt=0,back=0,T=0;const lim=opt.lim||60*150;const K=k=>{for(const q of['L','R','J','D'])held[q]=k.includes(q)};
  while(T++<lim&&pl.x<ARN.trig-TS){pl.hp=pl.max;if(MINI&&MINI.on){if(MINI.e&&!MINI.e.dead){MINI.e.hp=1;damageEnemy(MINI.e,99,1)}}if(HOL&&HOL.on&&HOL.e&&!HOL.e.dead)damageEnemy(HOL.e,1e6,1);
    if(pl.x>best+4){best=pl.x;bt=0}else bt++;if(bt>60*25)break;
    if(bt&&bt%200===199)back=30+Math.random()*130|0;if(back>0)back--;
    const dir=back>0?-1:1,fx=Math.floor((pl.x+5+dir*14)/TS),fy=Math.floor((pl.y+pl.h-2)/TS),wall=solid(fx,fy)||solid(fx,fy-1),gap=pl.onGround&&!standable(fx,fy+1)&&!standable(fx,fy+2)&&!standable(fx,fy+3);
    let k=dir>0?'R':'L';const up=wall||gap||bt>90&&Math.random()<.05;
    if(pl.onGround&&up){held.J=false;press('J');k+='J';pl._j=0}else if(!pl.onGround){k+='J';if(pl.vy>.2&&!pl._j&&(bt>20||gap||wall||!standable(Math.floor((pl.x+5)/TS),fy+2))){held.J=false;press('J');pl._j=1}}
    K(k);try{tick()}catch(e){return{err:e.message}}if(T%120===0)clr();if(mode!=='play')break}
  K('');return{ok:pl.x>=ARN.trig-TS,at:Math.round(best/TS),of:Math.round(ARN.trig/TS),sec:Math.round(T/60),mode,seed:seedL}};
/* JUMPS(): can the slowest hero really walk and jump from the start to the boss gate (and to every treasure)? Tries every
   real jump arc from every standing spot. Uses the player's own jump numbers (FEEL) and a 10x26 body. No dashes or pogo. */
window.JUMPS=function(spd=1.85){const W=10,H=26,seen=new Set(),q=[],sol=(x,y)=>solid(x,y);
  const hitB=(x,y)=>{for(let ty=Math.floor(y/TS);ty<=Math.floor((y+H-.01)/TS);ty++)for(let tx=Math.floor(x/TS);tx<=Math.floor((x+W-.01)/TS);tx++)if(sol(tx,ty))return true;return false};
  const spike=(x,y)=>{const ty=Math.floor((y+H-2)/TS);return tAt(Math.floor((x+1)/TS),ty)===3||tAt(Math.floor((x+W-1)/TS),ty)===3};
  const add=(x,y)=>{const k=Math.round(x/4)+','+Math.round(y/TS*2);if(!seen.has(k)){seen.add(k);q.push([x,y])}};let best=0;const air=new Set();
  const fly=(x,y,dir,vy,dj,stopT,v0,drop)=>{let vx=v0,j=dj>=0?1:0;for(let t=0;t<170;t++){if(t===dj&&j){vy=-FEEL.jump2V;j=0}
      vx=appr(vx,(t>=stopT?0:dir)*spd,t>=stopT?.1:.22);let g=vy<0?FEEL.gUpHeld:FEEL.gDown;if(Math.abs(vy)<.9)g*=FEEL.apexHang;vy=Math.min(vy+g,FEEL.vmax||7);
      if(!hitB(x+vx,y))x+=vx;else vx=0;
      const ny=y+vy;if(vy<0){if(hitB(x,ny))vy=0;else y=ny}
      else{const f0=y+H,f1=ny+H,r=Math.floor(f1/TS);let land=hitB(x,ny);if(!land&&!(drop&&t<14)&&f0<=r*TS+.01&&f1>=r*TS)for(let c=Math.floor(x/TS);c<=Math.floor((x+W-.01)/TS);c++)if(tAt(c,r)===2)land=true;
        if(land){const yy=Math.floor((f1)/TS)*TS-H;if(!hitB(x,yy)){add(x,yy);}return}y=ny}
      air.add(Math.floor((y+H/2)/TS)*LW+Math.floor((x+5)/TS));if(spike(x,y)||y>LH*TS)return}};
  add(pl.x,Math.round(pl.y+pl.h)-H);
  while(q.length){const[x,y]=q.pop();best=Math.max(best,x);const r=Math.round((y+H)/TS);air.add((r-1)*LW+Math.floor((x+5)/TS));
    for(const d of[-1,1]){const nx=x+d*4;if(!hitB(nx,y)){const a=standable(Math.floor(nx/TS),r),b=standable(Math.floor((nx+W-.01)/TS),r);if(a||b)add(nx,y);else fly(nx,y,d,0,-1,999,d*spd),fly(nx,y,d,0,6,999,d*spd),fly(nx,y,d,0,-1,4,d*spd)}}
    const near=[-1,1].some(d=>{for(let i=1;i<4;i++){const c=Math.floor((x+5)/TS)+d*i;if(!standable(c,r)||sol(c,r-1)||sol(c,r-2))return true}return false});let over=false;for(let i=1;i<8;i++)for(let e=-3;e<=3;e++)if((i>2||e)&&standable(Math.floor((x+5)/TS)+e,r-i)&&tAt(Math.floor((x+5)/TS)+e,r-i-1)===0)over=true;
    if(near||over||Math.random()<.03)for(const d of[-1,0,1])for(const dj of[-1,8,16,24,33])for(const st of d?[999,46,36,28,20,12]:[999])fly(x,y,d,-FEEL.jumpV,dj,st,d*spd);
    if(tAt(Math.floor((x+5)/TS),r)===2)fly(x,y,0,0.5,-1,999,0,1)}
  const at=(c,g)=>{for(let d=-2;d<=0;d++)for(let e=-1;e<=1;e++)if(air.has((g+d)*LW+c+e))return true;return false};
  const miss=[];for(const c of chests){const C=Math.floor((c.x+(c.wall?8+c.wall.dir*TS:8))/TS),G=Math.floor((c.y+c.h+2)/TS);if(!at(C,G))miss.push([c.wall?'secret':c.rich?'rich':'chest',C,G])}
  for(const c of coins){const C=Math.floor(c.x/TS),G=Math.floor(c.y/TS)+1;if(!at(C,G)&&!at(C,G+1)&&!at(C,G+2))miss.push(['coin',C,G])}
  if(MER&&!at(MER.a,MER.g))miss.push(['merchant',MER.a]);for(const E of EVS)if(!at(E.a,E.g))miss.push(['event',E.a]);if(RACK&&!at(RACK.a,Math.round(RACK.y/TS)))miss.push(['rack',RACK.a]);
  return{ok:best>=ARN.trig-40,best:Math.round(best/TS),of:Math.round(ARN.trig/TS),miss}};
window.MAP=(a,b)=>{let s='';for(let y=0;y<LH;y++){for(let x=a;x<=b;x++)s+='.#=^GCx'[tAt(x,y)];s+='\n'}return s};
window.GEN=n=>{const dl=n%5===4;if(dl)save.daily.today='2027-'+(1+n%12)+'-'+(1+n%28);save.crypt=1;delete save.lock;WSEED(n+7e6,()=>startRun(Object.keys(CLS)[n%4],1+n%(dl?4:15),dl))};
window.JS=(a,ms)=>{const t0=performance.now(),F=[],M={};let n=a,sec=0;for(;performance.now()-t0<ms;n++){GEN(n);sec+=SEC.length;const r=JUMPS();if(!r.ok)F.push([n,depth,r.best,r.of]);else for(const m of r.miss)(M[m[0]]=M[m[0]]||[]).push([n,m[1],m[2]])}const o={};for(const k in M)o[k]=[M[k].length,M[k].slice(0,6)];return{n:n-a,next:n,sec,stuck:F.length,F:F.slice(0,15),miss:o}};
window.SHOW=J=>{let s='';for(const f of J.F.slice(0,4)){GEN(f[0]);const x=f[2];s+='\nn'+f[0]+' '+RM_MARK.rooms.join()+' SEC'+SEC.map(q=>q.a+q.kind[0])+' MINI'+(MINI&&MINI.a)+' MER'+(MER&&MER.a)+'\n'+MAP(Math.max(0,x-12),x+20).split('\n').slice(2,21).join('\n')}for(const k in J.miss){const m=J.miss[k][1][0];GEN(m[0]);const x=m[1];s+='\n'+k+' '+m+' floor '+depth+'\n'+MAP(x-12,x+12).split('\n').slice(2,21).join('\n')}return s};
