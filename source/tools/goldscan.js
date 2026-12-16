/* Test helper: builds many floors and checks every coin and chest can be reached by a hero-sized box.
   In the game page (use ?ns=<name> so no real save is touched): load this file, then goldScan(40). */
function goldScan(N){
  choosing=false;save.lock={cls:'knight',diff:1};titleOn=false;$('title').hidden=true;
  const out={hero:null,tile:TS,floors:0,rooms:{},bad:{}};
  for(let d=1;d<=RUNLEN;d++)for(let n=0;n<N;n++){
    startRun('knight',d);out.floors++;out.hero=[pl.w,pl.h];
    const W=LW,H=LH,cracked=new Set();for(const c of chests)if(c.wall){const x=Math.floor(c.x/TS),y=Math.floor(c.y/TS);cracked.add(y*W+x);cracked.add((y+1)*W+x)}
    // breakable walls and crumbling floors count as open
    const open=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&(tl[y*W+x]!==1&&tl[y*W+x]!==4||cracked.has(y*W+x));
    const need=Math.ceil(pl.h/TS),fit=(x,y)=>{for(let i=0;i<need;i++)if(!open(x,y-i))return false;return true};
    const seen=new Uint8Array(W*H),q=[[Math.floor((pl.x+5)/TS),Math.floor((pl.y+pl.h-1)/TS)]];seen[q[0][1]*W+q[0][0]]=1;
    while(q.length){const[x,y]=q.pop();for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b;if(X<0||Y<0||X>=W||Y>=H||seen[Y*W+X]||!fit(X,Y))continue;seen[Y*W+X]=1;q.push([X,Y])}}
    const side=RM_MARK.rooms.filter(r=>/strongroom|alcove|hatch/.test(r)).map(r=>r.replace(' (mirrored)','')).join()||'none';out.rooms[side]=(out.rooms[side]||0)+1;
    const chk=(k,px,py)=>{const x=Math.floor(px/TS),y=Math.floor(py/TS);let s=tAt(x,y)===1?'buried':tAt(x,y)===3?'in spikes':'';
      if(!s&&![-1,0,1].some(dy=>seen[(y+dy)*W+x]))s='sealed off';if(s){const key=k+' '+s+', side room: '+side;out.bad[key]=(out.bad[key]||0)+1}};
    for(const c of coins)chk('coin',c.x+2,c.y+2);for(const c of chests)if(!c.wall)chk('chest',c.x+8,c.y+6)}
  mode='dead';return JSON.stringify(out)}
