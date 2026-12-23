/* Deepdelve: the last builder. A floor is made in layers (rooms, then secret walls, a merchant's camp, a mini-boss hall,
   sigil walls...) and a later layer can land on top of an earlier one. This pass runs after all of them and puts right
   whatever that broke: sealed passages, buried torches and traps, foes inside masonry, camps left hanging in the air.
   It uses no randomness, so Daily Runs stay the same for everyone. */
const rockAt=(x,y)=>tAt(x,y)===1;
function digTo(c,top){// open column c from its ceiling up to (not including) row top
  if(c<1||c>=LW-1)return;top=Math.max(1,top);if(ceil[c]<=top)return;for(let y=top+1;y<=ceil[c];y++)tl[y*LW+c]=0;ceil[c]=top}
const footOf=c=>gnd[c]>0?gnd[c]:LH-2;
function boxFree(x,y,w,h){for(let ty=Math.floor(y/TS);ty<=Math.floor((y+h-.1)/TS);ty++)for(let tx=Math.floor(x/TS);tx<=Math.floor((x+w-.1)/TS);tx++)if(solid(tx,ty))return false;return true}
/* a flat bit of open floor, `r` tiles each way, nearest to column a */
function flatNear(a,r,lo,hi,ok){for(let i=0;i<LW;i++)for(const c of i?[a-i,a+i]:[a]){if(c-r<lo||c+r>hi)continue;const g=gnd[c];if(g<6)continue;let f=true;
    for(let x=c-r;x<=c+r&&f;x++)if(gnd[x]!==g||tAt(x,g-1)!==0||tAt(x,g-2)!==0||tAt(x,g-3)!==0)f=false;if(f&&(!ok||ok(c)))return{a:c,g}}return null}
function tidyLevel(){
  if(!pl||!tl||!ARN||(typeof training!=='undefined'&&training)||RUSH)return;
  const end=ARN.gx,midBox=(b)=>[Math.floor((b.x+b.w/2)/TS),Math.floor((b.y+b.h/2)/TS)];
  clearRuins();
  /* 1. the way through. Room to climb over every secret block, and a gap you can fit through between all neighbours */
  for(const S of SEC)for(let c=S.a-2;c<=S.a+9;c++)if(c<end)digTo(c,S.g-8);
  for(let c=2;c<end;c++)digTo(c,footOf(c)-5);
  for(let c=2;c<end;c++){const f=Math.min(footOf(c),footOf(c+1));digTo(c,f-5);if(c+1<end)digTo(c+1,f-5)}
  // a secret room under a low ledge leaves no gap to climb through: cut the ledge for a sigil, otherwise give the room up
  for(const S of SEC.slice()){let low=false;for(let c=S.a-1;c<=S.a+8;c++)for(let y=S.g-6;y<S.g-3;y++)if(solid(c,y))low=true;if(!low)continue;
    if(S.sig){for(let c=S.a-2;c<=S.a+9;c++)for(let y=S.g-7;y<S.g-3;y++)if(gnd[c]>y&&c>1&&c<end)tl[y*LW+c]=0}
    else{for(let c=S.a;c<S.a+8;c++)for(let y=S.g-3;y<S.g;y++)tl[y*LW+c]=0;SEC.splice(SEC.indexOf(S),1);chests=chests.filter(c=>c.wall!==S)}}
  // stairs where a levelled hall or camp meets much higher ground
  const stairs=(edge,d,g)=>{for(let k=0;k<12;k++){const c=edge+d*(k+1),want=g-3*((k>>1)+1);if(c<3||c>=end||gnd[c]<0||gnd[c]>=want||SEC.some(S=>c>=S.a-1&&c<=S.a+8))break;for(let y=gnd[c];y<want;y++)tl[y*LW+c]=0;gnd[c]=want}};
  for(const[o,r]of[[MINI,10],[MER,6]])if(o)for(const d of[-1,1]){const e=o.a+d*r;if(gnd[e+d]>0&&gnd[e]-gnd[e+d]>4)stairs(e,d,gnd[e])}
  // a cliff too tall to double-jump, with its planks gone: hang new ones
  for(let c=16;c<end-1;c++){const g=gnd[c];if(g<0||!rockAt(c+1,g-1))continue;let up=g;while(up>1&&rockAt(c+1,up-1))up--;if(g-up<=5||up<4||SEC.some(S=>c+1>=S.a&&c+1<S.a+8))continue;let shut=false;for(let y=up-2;y<g;y++)if(rockAt(c,y))shut=true;if(shut)continue;
    const has=y=>{for(let x=c-7;x<=c;x++)if(tAt(x,y)===2)return true;return false},need=[];for(let cur=g;cur-up>5;){let y=cur-2,hit=0;for(let k=cur-5;k<=cur-2;k++)if(has(k)){hit=k;break}if(hit)cur=hit;else{cur-=4;need.push(cur)}}
    for(const y of need){const x0=c-2;for(let x=x0;x<=c;x++)if(tAt(x,y)===0)tl[y*LW+x]=2;plats.push({x:x0,y,w:3})}}
  // anything still sealed: cut straight through the rock
  for(let n=0;n<60;n++){const R=reachMap();if(R.seen[(ARN.fy-1)*LW+Math.floor(ARN.trig/TS)])break;let far=0,fy=0;
    for(let c=LW-1;c>0&&!far;c--)for(let y=LH-1;y>0;y--)if(R.seen[y*LW+c]){far=c;fy=y;break}
    for(let c=far;c<=Math.min(far+1,end);c++)for(let y=Math.max(1,fy-3);y<=fy;y++)if(rockAt(c,y)){tl[y*LW+c]=0;if(gnd[c]>0&&y>=gnd[c])gnd[c]=y+1}}
  // a secret wall boxed in under a hanging ledge: open the space above and in front of it
  for(const S of SEC){if(reachMap().seen[(S.g-1)*LW+S.wx+S.dir])continue;for(let c=S.a-3;c<=S.a+10;c++)for(let y=S.g-7;y<(c<S.a||c>S.a+7?S.g:S.g-3);y++)if(c>1&&c<end&&gnd[c]>y&&!SEC.some(q=>q!==S&&c>=q.a&&c<q.a+8&&y>=q.g-3)&&[1,2].includes(tAt(c,y)))tl[y*LW+c]=0}
  /* 2. crumbling floors, hanging planks, cracked walls */
  for(const[k]of[...crumb])if(tl[k]!==5)crumb.delete(k);for(let k=0;k<tl.length;k++)if(tl[k]===5&&!crumb.has(k))tl[k]=1;
  {const out=[];for(const p of plats){let s=-1;for(let i=0;i<=p.w;i++){const on=i<p.w&&tAt(p.x+i,p.y)===2;if(on&&s<0)s=i;if(!on&&s>=0){out.push({...p,x:p.x+s,w:i-s});s=-1}}}plats=out}
  for(const S of SEC)if(!S.open&&!chests.some(c=>c.wall===S))chests.push({x:S.wx*TS,y:(S.g-2)*TS,w:TS,h:2*TS,open:0,wall:S,lastHit:-99});
  /* 3. torches, banners and traps */
  torches=torches.filter(t=>{const c=Math.floor(t.x/TS);if(!rockAt(c,Math.floor(t.y/TS)))return true;if(gnd[c]>0&&!rockAt(c,gnd[c]-3)){t.y=(gnd[c]-3)*TS;return true}return false});
  // under a low roof the flame hangs a little lower, so it isn't half inside the stone
  for(const t of torches){const c=Math.floor(t.x/TS),r=Math.floor((t.y-10)/TS);if(rockAt(c,r))t.y=(r+1)*TS+12}
  torches=torches.filter(t=>!rockAt(Math.floor(t.x/TS),Math.floor((t.y+10)/TS)));
  for(const b of banners){const c=Math.floor((b.x+7)/TS);b.y=(Math.max(ceil[c],0)+1)*TS}
  banners=banners.filter(b=>{for(const x of[b.x,b.x+13])for(let y=Math.floor(b.y/TS);y<=Math.floor((b.y+b.len)/TS);y++)if(rockAt(Math.floor(x/TS),y))return false;return true});
  hazards=hazards.filter(h=>{const tx=Math.floor((h.x+(h.w||0)/2)/TS);if(h.x>=ARN.l)return true;if(SEC.some(S=>tx>=S.a-1&&tx<=S.a+8)||MINI&&Math.abs(tx-MINI.a)<13)return false;const up=['blade','icicle','press'].includes(h.k),dn=['col','spur','bones','vent'].includes(h.k);
    if(up){const g=gnd[tx];if(g<0||rockAt(tx,Math.floor((h.y+4)/TS)))return false;let top=Math.floor((h.y+4)/TS);while(top>0&&!rockAt(tx,top-1))top--;const y=top*TS;if(h.k==='blade'){h.len+=h.y-y;h.y=y;if(h.len<70||Math.abs(h.y+h.len+13-g*TS)>1)return false;for(const o of[-3,3])if(rockAt(tx+o,g-2))return false}else if(h.k==='press')h.y=y;else h.y=y;return true}
    if(dn){for(const x of h.w?[h.x+2,h.x+h.w-2]:[h.x]){const c=Math.floor(x/TS),r=Math.round(h.y/TS);if(!rockAt(c,r)||rockAt(c,r-1))return false}if(h.top!=null){let t=Math.round(h.y/TS)-1;while(t>0&&!rockAt(tx,t-1))t--;h.top=t*TS}}
    return true});
  /* 4. the merchant, events and weapon rack stand on real, open floor */
  const busy=(c,me)=>(MER&&me!==MER&&Math.abs(MER.a-c)<14)||(MINI&&me!==MINI&&Math.abs(MINI.a-c)<18)||EVS.some(E=>E!==me&&Math.abs(E.a-c)<12)||(RACK&&me!==RACK&&Math.abs(RACK.a-c)<8)||SEC.some(S=>c>S.a-6&&c<S.a+14)||(typeof HOL!=='undefined'&&HOL&&Math.abs(HOL.a-c)<24);
  const R0=reachMap(),okAt=(a,g,r)=>{for(let c=a-r;c<=a+r;c++)if(gnd[c]!==g||rockAt(c,g-1)||rockAt(c,g-2)||rockAt(c,g-3))return false;return!!R0.seen[(g-1)*LW+a]};
  const deep=g=>!!WATER&&g>WATER.md;// ground the tide covers over your head
  const seat=(o,r,off)=>{const here=okAt(o.a,o.g??gnd[o.a],r);if(here&&!deep(o.g??gnd[o.a]))return true;for(let q=r;q>(here?r-1:0);q--){const p=flatNear(o.a,q,18,end-6,c=>!busy(c,o)&&R0.seen[(gnd[c]-1)*LW+c]&&!(here&&deep(gnd[c])));if(p){o.a=p.a;if('g'in o)o.g=p.g;o.x=p.a*TS+off;o.y=p.g*TS;hazards=hazards.filter(h=>Math.abs(h.x-o.x)>(q+3)*TS);return true}}return here};
  if(MER&&!seat(MER,3,0))MER=null;EVS=EVS.filter(E=>seat(E,2,8));if(RACK&&gnd[RACK.a]>0)RACK.y=gnd[RACK.a]*TS;if(RACK&&!seat(RACK,1,8))RACK=null;
  /* 5. foes and chests: out of the masonry, onto the floor, somewhere you can get to */
  const R=reachMap(),open=(x,y,w,h)=>boxFree(x,y,w,h)&&!!R.seen[Math.floor((y+h-2)/TS)*LW+Math.floor((x+w/2)/TS)];
  for(const e of enemies){if(e===boss||e.mini)continue;const fly=ET[e.k].fly,ok=(x,y)=>x>14*TS&&x+e.w<(end-1)*TS&&open(x,y,e.w,e.h);if(ok(e.x,e.y))continue;let hit=null;
    for(let i=0;i<30&&!hit;i++)for(const d of i?[-i,i]:[0]){const c=Math.floor((e.x+e.w/2)/TS)+d;if(c<15||c>end-3||gnd[c]<6)continue;const x=c*TS+8-e.w/2;
      for(const y of fly?[(gnd[c]-5)*TS,(gnd[c]-4)*TS,(gnd[c]-3)*TS,gnd[c]*TS-e.h-2]:[gnd[c]*TS-e.h])if(ok(x,y)){hit={x,y};break}if(hit)break}
    if(hit){e.x=e.px=hit.x;e.y=e.py=hit.y}else e.gone=1}
  enemies=enemies.filter(e=>!e.gone);
  for(const c of chests)if(!c.wall){const x=Math.floor((c.x+8)/TS);let y=Math.floor((c.y+c.h+2)/TS);while(y<LH-2&&!standable(x,y)&&tAt(x,y)!==3)y++;if(standable(x,y))c.y=y*TS-c.h}
  // the ceiling may have moved: redraw everything from the final tiles
  for(const c of chunks.values())c.width=c.height=0;chunks=new Map()}
{const _gl=genLevel;genLevel=function(){const r=_gl.apply(this,arguments);tidyLevel();return r}}
