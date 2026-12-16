/* Deepdelve: no unreachable treasure. After a floor is finished, every chest and coin that a hero can't walk or jump
   to (buried by a later building step, or in a pocket with no way in) is moved to open ground nearby. During play,
   coins and items that end up inside a wall, on spikes or in a sealed pocket float back to the nearest hero. */
let REACH=null;// {W, seen}: tiles a hero-sized box can get to, counting breakable walls, gates and crumbling floors as open
function reachMap(){
  const W=LW,H=LH,crk=new Set();for(const c of chests)if(c.wall){const x=Math.floor(c.x/TS),y=Math.floor(c.y/TS);crk.add(y*W+x);crk.add((y+1)*W+x)}
  const open=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&(tl[y*W+x]!==1||crk.has(y*W+x)),need=Math.ceil(pl.h/TS),fit=(x,y)=>{for(let i=0;i<need;i++)if(!open(x,y-i))return false;return true};
  const seen=new Uint8Array(W*H),sx=Math.floor((pl.x+pl.w/2)/TS),sy=Math.floor((pl.y+pl.h-1)/TS),q=[[sx,sy]];seen[sy*W+sx]=1;
  while(q.length){const[x,y]=q.pop();for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b;if(X<0||Y<0||X>=W||Y>=H||seen[Y*W+X]||!fit(X,Y))continue;seen[Y*W+X]=1;q.push([X,Y])}}
  return{W,seen}}
function canReach(px,py){if(!REACH||REACH.W!==LW)return true;const x=Math.floor(px/TS),y=Math.floor(py/TS);if(x<0||x>=LW||y<0||y>=LH)return false;
  const t=tl[y*LW+x];if(t===1||t===3)return false;for(let d=-1;d<=1;d++)if(y+d>=0&&y+d<LH&&REACH.seen[(y+d)*LW+x])return true;return false}
/* the nearest stretch of open, flat, trap-free ground that has no chest on it */
function goodGround(tx){
  for(let i=0;i<LW;i++)for(const x of i?[tx-i,tx+i]:[tx]){if(x<16||x>LW-52)continue;const g=gnd[x];
    if(g<=0||gnd[x+1]!==g||!REACH.seen[(g-1)*LW+x]||!REACH.seen[(g-1)*LW+x+1]||tAt(x,g-1)!==0||tAt(x+1,g-1)!==0||!standable(x,g))continue;
    if(hazards.some(h=>Math.abs(h.x-x*TS)<40)||chests.some(c=>Math.abs(c.x-x*TS)<32)||SEC.some(S=>x>=S.a-1&&x<=S.a+8))continue;
    return{x,g}}
  return null}
/* a later building step (a mini-boss ring, a merchant's camp) can cut through a secret room. What was left looked solid,
   because the room is hidden behind painted bricks, with gold apparently stuck inside. Clear such a ruin away completely */
function secretWhole(S){for(let c=S.a;c<S.a+8;c++){if(gnd[c]!==S.g||tAt(c,S.g-3)!==1)return false;const side=c===S.a||c===S.a+7;for(let y=S.g-2;y<S.g;y++)if((tAt(c,y)===1)!==side)return false}return tAt(S.wx+S.dir,S.g-1)!==1}
function clearRuins(){if(typeof SEC==='undefined')return;
  for(const S of SEC.filter(S=>!S.open&&!secretWhole(S))){for(let c=S.a;c<S.a+8;c++)for(let y=S.g-3;y<S.g;y++)if(y>ceil[c]&&(gnd[c]<0||y<gnd[c])&&tAt(c,y)===1)tl[y*LW+c]=0;
    SEC.splice(SEC.indexOf(S),1);chests=chests.filter(c=>c.wall!==S);chunks.clear()}}
function freeTreasure(){
  REACH=null;if(!pl||!tl||(typeof training!=='undefined'&&training))return;clearRuins();REACH=reachMap();
  for(const c of chests.filter(c=>!c.wall&&!canReach(c.x+c.w/2,c.y+c.h/2))){const p=goodGround(Math.floor(c.x/TS));if(p){c.x=p.x*TS;c.y=p.g*TS-c.h}else chests.splice(chests.indexOf(c),1)}
  const spot=new Map();for(const c of coins){if(canReach(c.x+2,c.y+2))continue;const k=Math.floor(c.x/TS);if(!spot.has(k))spot.set(k,goodGround(k));const p=spot.get(k);
    if(p){c.x=c.px=p.x*TS+8;c.y=c.py=p.g*TS-6}else c.got=1}
  coins=coins.filter(c=>!c.got)}
{const _gl=genLevel;genLevel=function(){const r=_gl.apply(this,arguments);freeTreasure();return r}}
{const _uc=updCoins;updCoins=function(){
  for(const c of coins){if(c.free)continue;c.stk=canReach(c.x+2,c.y+2)?0:(c.stk||0)+1;if(c.stk>45)c.free=1}
  for(const it of pickups){if(!it.free){it.stk=canReach(it.x+5,it.y+5)?0:(it.stk||0)+1;if(it.stk>45)it.free=1}
    if(it.free){const p=nearP(it.x,it.y),dx=p.x-it.x,dy=p.y+8-it.y,d=Math.hypot(dx,dy)||1;it.vy=0;if(p.state!=='dead'&&d>3){const v=Math.min(3.5,d);it.x+=dx/d*v;it.y+=dy/d*v}}}
  return _uc()}}