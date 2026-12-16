/* Deepdelve ally tests (test builds only). ALLY(kind, shape): the hero crosses an obstacle and waits; does the hireling join them? */
window.ALLY=function(k,shape,n=0){goCamp();delete save.lock;startRun('knight',1);for(let i=0;i<5;i++)tick();enemies=[boss];hazards=[];chests=[];coins=[];SEC=[];MER=null;EVS=[];RACK=null;allies=[];chunks.clear();
  for(let c=1;c<60;c++){ceil[c]=3;gnd[c]=15;for(let y=0;y<LH;y++)tl[y*LW+c]=y<=3||y>=15?1:0}
  const pit=(a,b)=>{for(let c=a;c<=b;c++){gnd[c]=-1;for(let y=15;y<LH;y++)tl[y*LW+c]=0;tl[(LH-2)*LW+c]=3;tl[(LH-1)*LW+c]=1}};
  if(shape.pit)pit(20,19+shape.pit);if(shape.wall)for(let c=20;c<28;c++)for(let y=15-shape.wall;y<15;y++)tl[y*LW+c]=1;if(shape.low)for(let c=18;c<32;c++)for(let y=4;y<15-shape.wall-1;y++)tl[y*LW+c]=1;
  pl.x=14*TS;pl.y=15*TS-pl.h;const a=newAlly(k,12*TS,15*TS-26,1);if(shape.inpit){a.x=21*TS;a.y=17*TS}
  for(let i=0;i<40;i++)tick();let spikes=0,warps=0,t=0;const _w=allyWarp;allyWarp=x=>{warps++;_w(x)};const far=34*TS;pl.x=far;pl.y=15*TS-pl.h;
  for(;t<600;t++){pl.x=far;pl.vx=0;pl.hp=pl.max;tick();if(tAt(Math.floor((a.x+5)/TS),Math.floor((a.y+a.h-4)/TS))===3)spikes++;if(Math.abs(a.x-pl.x)<45&&a.onGround)break}allyWarp=_w;
  return{joined:t<600,sec:+(t/60).toFixed(1),warps,spikes}};
