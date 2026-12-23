/* Deepdelve: hand-designed room templates, stitched left to right by the generator.
   Legend:  # stone   = plank   ^ spike pit (whole column)   e foe   c maybe-chest   C chest   $ coins   h floor trap
   Rows are padded on the right with their last character. Each room is also used mirrored. */
const ROOMS=[
 {n:'corridor',r:['..............','..............','...e......e...','##############','##############']},
 {n:'step up',r:['..........e....','........#######','...e....#######','###############']},
 {n:'stairs up',r:['..............e.','............####','........e...####','........########','....############','..e.############','################']},
 {n:'spike gap',r:['................','..e..........e..','#####^^^########','#####^^^########']},
 {n:'plank crossing',r:['..................','..................','........c.........','......======......','..................','.e..............e.','###^^^^^^^^^^^^###']},
 {n:'great hall',r:['........................','.===................===.','........................','........................','...e.....e......e....e..','########################']},
 {n:'shaft',r:['............','.........###','.........###','......===###','.........###','.........###','..===....###','.........###','.........###','.e.......###','############']},
 {n:'pillars',r:['................','....#......#....','..e.#..e...#.e..','################']},
 {n:'stepping stones',r:['..................','..................','..................','....#...#...#.....','..................','.e..............e.','##^^^^^^^^^^^^^^##']},
 {n:'trap hall',r:['................','................','................','..e....h....e...','################']},
 {n:'low passage',r:['################','################','................','................','................','..e.........e...','################']},
 {n:'balcony',r:['.................','..=====...=====..','.................','.................','.......c.........','#################']},
 {n:'double gap',r:['....................','.e.......e.......e..','####^^^####^^^######','####^^^####^^^######']},
 {n:'rise and pit',r:['..............','..........e...','........######','..e.....######','####^^^#######']},
 {n:'gate yard',f:[1],r:['......................','......................','..........h...........','..e.......c.......e...','######################']},
 {n:'barracks',f:[1],r:['....................','..====........====..','....................','....................','...e....e.....e.....','#####..........#####','####################']},
 {n:'murder holes',f:[1],r:['##########################','##########################','..........................','..........................','.....e.........e....e.....','##########################']},
 {n:'flooded cellar',f:[2],r:['......................','.....===.......===....','......................','.e......e...........e.','##^^^^^^##^^^^^^^^####']},
 {n:'barrel racks',f:[2],r:['..................','...===....===.....','..................','......===....===..','..................','..e.......e.....e.','##################']},
 {n:'sluice',f:[2],r:['................','................','.......===......','................','.e...........e..','#####^^^^^^#####']},
 {n:'bone pits',f:[3],r:['......................','.e........e........e..','###^^####^^####^^#####']},
 {n:'catacomb steps',f:[3],r:['......................','...........#..........','......#....#....#.....','..e...#..e.#....#..e..','######################']},
 {n:'reliquary',f:[3],r:['....................','.......c............','......####..........','....................','..e.......h.....e...','####################']},
 {n:'furnace run',f:[4],r:['........................','..........====..........','........................','.e....................e.','##^^^##^^^####^^^##^^^##']},
 {n:'vault stairs',f:[4],r:['..................','.............h....','............######','........e...######','........##########','..e.h...##########','##################']},
 {n:'smelter',f:[4],r:['....................','.....====...........','....................','..e......h.....e....','#########^^^########']}
];
// optional side paths: a climb off the main route to a hidden alcove with a rich chest
const SIDE=[
 {n:'hidden alcove',side:1,r:['............................','..#######...................','..#.........................','..#C..$.....................','..######====................','...............===..........','............................','..........===...............','.....e..............e.......','############################']},
 {n:'cellar hatch',side:1,r:['..........................','..e...................e...','#######====###############','#####..........###########','#####.==.......###########','#####...$...C..###########','##########################']},
 {n:'high strongroom',side:1,r:['..........................','...............########...','.......................#...','..................$..C.#...','.........======#########...','..........................','.....===..................','..........................','..e...............e.......','##########################']}
];
function prepRoom(T){
  const w=Math.max(...T.r.map(s=>s.length)),rows=T.r.map(s=>s.padEnd(w,s[s.length-1])),h=rows.length;
  const pit=[],floor=[];
  for(let c=0;c<w;c++){pit[c]=rows.some(s=>s[c]==='^');let f=h;while(f>0&&rows[f-1][c]==='#')f--;floor[c]=f}
  return{...T,rows,w,h,pit,floor,ein:floor[0],eout:floor[w-1]};
}
const mirrorRoom=T=>prepRoom({...T,n:T.n+' (mirrored)',r:T.rows.map(s=>[...s].reverse().join(''))});
const ROOMLIB=ROOMS.map(prepRoom).flatMap(T=>[T,mirrorRoom(T)]),SIDELIB=SIDE.map(prepRoom).flatMap(T=>[T,mirrorRoom(T)]);
let RM_MARK=null;
function layRooms(x0,arena,g0){
  const set=(x,y,v)=>{if(x>=0&&x<LW&&y>=0&&y<LH)tl[y*LW+x]=v};
  const M=RM_MARK={e:[],c:[],C:[],coin:[],h:[],rooms:[]};let x=x0,g=g0,sideDone=false;
  const pool=ROOMLIB.filter(T=>!T.f||T.f.includes(Math.min(depth,4)));
  const fits=(T,oy)=>{if(oy<2||oy+T.h-1>LH-1)return false;const eo=T.eout+oy;if(eo<8||eo>17)return false;for(let c=0;c<T.w;c++)if(!T.pit[c]&&(T.floor[c]+oy<5||T.floor[c]+oy>LH-3))return false;return true};
  const plain=n=>n.replace(' (mirrored)',''),near=[],used={};// a room (or its mirror image) comes back only after four others, and rarely a third time
  while(x<arena-3){
    const wantSide=!sideDone&&x>x0+(arena-x0)*.2;let T=null,oy=0;
    for(let tries=0;tries<40&&!T;tries++){const c=wantSide&&tries<30?pick(SIDELIB):pick(pool);const n=plain(c.n);if(tries<26&&near.includes(n)||tries<18&&used[n]>1)continue;if(x+c.w>arena)continue;const o=g-c.ein;if(fits(c,o)){T=c;oy=o}}
    if(!T){const n=Math.min(3,arena-x);for(let i=0;i<n;i++,x++){gnd[x]=g;for(let y=g;y<LH;y++)set(x,y,1)}continue}
    {const n=plain(T.n);near.push(n);if(near.length>4)near.shift();used[n]=(used[n]||0)+1}M.rooms.push(T.n);if(T.side)sideDone=true;
    for(let c=0;c<T.w;c++){const wx=x+c;
      for(let y=Math.max(ceil[wx]+1,0);y<oy;y++)set(wx,y,0);
      if(T.pit[c]){for(let y=oy;y<LH;y++)set(wx,y,0);set(wx,LH-2,3);set(wx,LH-1,1)}
      for(let r=0;r<T.h;r++){const ch=T.rows[r][c],y=r+oy;
        if(ch==='#')set(wx,y,1);else if(ch==='=')set(wx,y,2);else if(ch==='^'){if(y<LH-2)set(wx,y,0)}else set(wx,y,0);
      }
      if(!T.pit[c])for(let y=oy+T.h;y<LH;y++)set(wx,y,1);
      for(let r=0;r<T.h;r++){const ch=T.rows[r][c],y=r+oy;if(ch==='e'||ch==='c'||ch==='C'||ch==='$'||ch==='h'){let fy=y+1;while(fy<LH&&!standable(wx,fy))fy++;
          const k=ch==='e'?'e':ch==='c'?'c':ch==='C'?'C':ch==='$'?'coin':'h';if(fy<LH-2)M[k].push({x:wx,y:fy})}}
      // planks hang on chains when the air above them is open to the ceiling
      for(let r=0;r<T.h;r++)if(T.rows[r][c]==='='&&(c===0||T.rows[r][c-1]!=='=')){let n=0;while(c+n<T.w&&T.rows[r][c+n]==='=')n++;let open=true;for(let i=0;i<n&&open;i++)for(let y=r-1;y>=0;y--)if(T.rows[y][c+i]==='#')open=false;if(open&&T.rows[r][c-1]!=='#'&&T.rows[r][c+n]!=='#')plats.push({x:wx,y:r+oy,w:n})}
    }
    x+=T.w;g=T.eout+oy;
  }
  // derive the ground and ceiling lines from the tiles
  for(let cx=x0;cx<x;cx++){let c=0;while(c<LH-1&&tAt(cx,c+1)===1)c++;ceil[cx]=c;
    if(tAt(cx,LH-2)===3){gnd[cx]=-1;continue}let f=LH-1;while(f>0&&tAt(cx,f-1)===1)f--;gnd[cx]=f}
  return{x,g};
}
/* trap rooms: each 'h' becomes this floor's own trap */
function roomHazards(){if(!RM_MARK)return;const d=Math.min(depth,4);
  for(const m of RM_MARK.h){const x=m.x,row=m.y;if(hazards.some(h=>Math.abs(h.x-x*TS)<5*TS))continue;
    if(d===1){if(row-ceil[x]<8||(typeof bladeFree==='function'&&!bladeFree(x,row)))continue;const py=(ceil[x]+1)*TS;hazards.push({k:'blade',x:x*TS+8,y:py,len:row*TS-py-13,per:Math.round(ri(130,165)*BLADE_SLOW),ph:ri(0,160),amp:rf(.9,1.05),a:0,pa:0,hit:0})}
    if(d===2){for(let i=x-1;i<=x+1;i++){if(gnd[i]!==row)continue;for(let y=row;y<LH;y++)tl[y*LW+i]=0;tl[(LH-2)*LW+i]=3;tl[(LH-1)*LW+i]=1;tl[row*LW+i]=5;crumb.set(row*LW+i,{tx:i,ty:row,st:0,t:0});gnd[i]=-1}}
    if(d===3)hazards.push({k:'bones',x:x*TS-TS,y:row*TS,w:2*TS,per:210,ph:ri(0,209),h:0});
    if(d===4&&row-ceil[x]>=6)hazards.push({k:'vent',x:x*TS+2,y:row*TS,w:12,per:200,ph:ri(0,199),f:0})}}
/* the side path's strongbox is worth the climb */
{const _oc=openChest;openChest=function(c){_oc(c);if(!c.rich)return;dropCoins(c.x+8,c.y,ri(14,22));pickups.push({x:c.x+3,y:c.y-8,w:10,h:10,vy:-3.6,k:pick(['heart','armor','flask']),t:0});toast('A hidden cache','The side path paid off');sfx('level')}}
