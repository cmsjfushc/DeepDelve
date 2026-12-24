/* Deepdelve: floors 17 to 50, below the Black Sun (once "the Abyss"; every run is fifty floors now, with no choice to make).
   Each floor borrows the scenery, weather and music of one of floors 6-16 (its "src"), recoloured, with its own
   foes, traps, one rule of its own (ice, wind, low gravity, falling embers...) and its own boss.
   Also here: every boss in the game has a voice and a temper (lines it says, how it fights you) and weight
   (heavy bosses shake the ground). */
const ABYSS0=17,ABYSSEND=50;// every run is fifty floors now: these are simply floors 17 to 50, after the Black Sun
ROMAN.push('XVII','XVIII','XIX','XX','XXI','XXII','XXIII','XXIV','XXV','XXVI','XXVII','XXVIII','XXIX','XXX','XXXI','XXXII','XXXIII','XXXIV','XXXV','XXXVI','XXXVII','XXXVIII','XXXIX','XL','XLI','XLII','XLIII','XLIV','XLV','XLVI','XLVII','XLVIII','XLIX','L');
const inAbyss=()=>depth>=ABYSS0&&depth<=ABYSSEND;

/* ---------- colour turning: hue in degrees, saturation and lightness multipliers ---------- */
const rotHex=(c,o)=>{const[h,s,l]=hx2hsl(c);return hsl2hx(h+o.h,Math.min(1,s*o.s),Math.min(1,l*o.l))};
const rotCol=(c,o)=>{if(typeof c!=='string')return c;if(c[0]==='#')return rotHex(c,o);
  const m=c.match(/^(rgba?\()?\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+))?\)?$/);if(!m)return c;
  const h=rotHex('#'+[m[2],m[3],m[4]].map(v=>(+v).toString(16).padStart(2,'0')).join(''),o),n=parseInt(h.slice(1),16),rgb=(n>>16&255)+','+(n>>8&255)+','+(n&255);
  return m[1]?(m[5]!=null?'rgba('+rgb+','+m[5]+')':'rgb('+rgb+')'):rgb};
// a fast hue/saturation/brightness turn of a whole painted canvas (once per floor)
function turnCanvas(cv,o){try{const g=cv.getContext('2d'),im=g.getImageData(0,0,cv.width,cv.height),d=im.data,a=o.h*Math.PI/180,C=Math.cos(a),S=Math.sin(a),s=o.s,b=o.l;
  const m=[.213+C*.787-S*.213,.715-C*.715-S*.715,.072-C*.072+S*.928,.213-C*.213+S*.143,.715+C*.285+S*.140,.072-C*.072-S*.283,.213-C*.213-S*.787,.715-C*.715+S*.715,.072+C*.928+S*.072];
  for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;let r=d[i],gg=d[i+1],bb=d[i+2];let R=m[0]*r+m[1]*gg+m[2]*bb,G=m[3]*r+m[4]*gg+m[5]*bb,B=m[6]*r+m[7]*gg+m[8]*bb;const L=.3*R+.59*G+.11*B;
    R=(L+(R-L)*s)*b;G=(L+(G-L)*s)*b;B=(L+(B-L)*s)*b;d[i]=R<0?0:R>255?255:R;d[i+1]=G<0?0:G>255?255:G;d[i+2]=B<0?0:B>255?255:B}
  g.putImageData(im,0,0)}catch(e){}return cv}

/* ---------- the thirty floors ----------
   [name, tagline, src floor (scenery, weather and music), colour turn {h,s,l}, weather, foes, traps, rule] */
const FL=(n,tag,src,h,s,l,amb,pool,traps,rule)=>({n,tag,src,o:{h,s,l},amb,pool,traps,rule});
const ABY=[
 FL('The Weeping Stair','Every step down is wet with someone\'s grief',12,10,.5,.85,['rain',1],['drowned','drowned','wraith','banshee','revenant','golem','xbow'],[['blade',2],['col',4,'tide']],'slip'),
 FL('The Ember Orchard','Fruit of fire hangs heavy on black trees',10,25,1.1,1,['spark',4],['imp','imp','hound','golem','shaman','revenant','ogre'],[['col',5,'gold'],['spur',4,'spear']],'ember'),
 FL('The Hall of Hounds','They still remember the scent of the living',9,-12,.9,.95,['spark',6],['hound','hound','hound','skeleton','xbow','shield','ogre'],[['press',5],['crumble',3]],'haste'),
 FL('The Glass Sea','A frozen tide that sings when you walk on it',14,45,1,1.05,['shard',7],['wisp','wisp','golem','drowned','banshee','xbow','revenant'],[['icicle',6,'glass'],['spur',4,'crystal']],'glass'),
 FL('The Bone Market','Everything here was someone. Everything is for sale',13,-25,.8,1,['mote',3],['skeleton','skeleton','revenant','shield','xbow','burrower','golem'],[['spur',2,'spear'],['icicle',4,'hook'],['icicle',3,'cleaver'],['press',2],['crumble',3]],'gold'),
 FL('The Moth Chapel','A thousand wings around one candle',11,60,.9,.9,['mote',5],['wisp','wisp','banshee','imp','shaman','wraith','revenant'],[['col',5,'light'],['icicle',4,'lamp']],'dark'),
 FL('The Rusted Choir','The machines learned to sing hymns',9,140,.8,.95,['spark',5],['golem','golem','shield','xbow','imp','ogre','hound'],[['press',6],['blade',2]],'rock'),
 FL('The Sleeping Giant','You are walking on his back',15,-30,.85,.95,['gold',5],['golem','golem','ogre','ogre','drowned','revenant','shield'],[['crumble',4],['spur',4,'spear']],'quake'),
 FL('The Thorn Maze','It grows back behind you',7,100,1.1,.95,['spore',4],['bloat','burrower','burrower','shaman','hound','wisp','ogre'],[['col',6,'spore'],['spur',4,'spear']],'bloodmoon'),
 FL('The Silent Bell','Ring it once and everything below wakes',8,200,.8,.9,['page',12],['wraith','wraith','banshee','revenant','imp','skeleton','shaman'],[['icicle',5,'lamp'],['blade',2]],'fog'),
 FL('The Drowned Stars','The sky fell into the sea and kept shining',6,60,1.1,.95,['mote',4],['drowned','drowned','wisp','wraith','banshee','bat','golem'],[['icicle',6,'icicle'],['col',4,'tide']],'lowgrav'),
 FL('The Salt Wastes','Nothing grows. Nothing rots. Nothing forgets',13,-40,.35,1.15,['sand',1],['revenant','revenant','burrower','golem','xbow','hound','shield'],[['spur',5,'crystal'],['crumble',4]],'wind'),
 FL('The Lantern Bog','Follow the lights. They know the way down',7,40,1,.85,['mote',3],['bloat','bloat','wisp','wisp','drowned','shaman','burrower'],[['col',5,'spore'],['icicle',4,'lamp']],'dark'),
 FL('The Iron Vein','The mountain bleeds metal here',9,180,.9,.9,['spark',3],['golem','golem','shield','shield','xbow','ogre','imp'],[['press',6],['blade',2]],'swarm'),
 FL('The Pale Gardens','Flowers bloom only where something died',10,120,.55,1.15,['petal',6],['banshee','banshee','wraith','revenant','shaman','wisp','drowned'],[['col',5,'light'],['spur',4,'spear']],'vampire'),
 FL('The Storm Wells','Lightning falls up here',12,220,1.1,1,['rain',1],['xbow','xbow','wraith','imp','imp','shield','hound'],[['col',7,'bolt'],['blade',2]],'star'),
 FL('The Mirror Mines','Every tunnel shows you a worse road',14,300,1,.95,['shard',6],['golem','wisp','revenant','revenant','xbow','banshee','imp'],[['icicle',5,'glass'],['spur',5,'crystal']],'frenzy'),
 FL('The Ash Cathedral','The last fire burned for a thousand years',11,-30,.4,.9,['spark',4],['revenant','revenant','imp','imp','banshee','shield','ogre'],[['col',6,'gold'],['press',3]],'ember'),
 FL('The Frost Throne','A queen sits here, and has not blinked in an age',6,-20,1.05,1.05,['snow',1],['drowned','wraith','wraith','golem','banshee','hound','xbow'],[['icicle',8,'icicle'],['crumble',3]],'hail'),
 FL('The Coral Tomb','The sea built a grave for the stars',12,150,1.1,1,['mote',4],['drowned','drowned','bloat','burrower','wisp','golem','shaman'],[['col',5,'tide'],['spur',4,'spear']],'lowgrav'),
 FL('The Last Dark','No torch has ever been carried this far',15,200,.4,.75,['mote',6],['wraith','wraith','banshee','banshee','revenant','imp','golem'],[['blade',3],['col',4,'light']],'dark'),
 FL('The Clock Without Hands','Time is kept here, and it is lost',9,250,.9,.95,['page',10],['golem','shield','xbow','imp','imp','hound','revenant'],[['press',6],['blade',3]],'haste'),
 FL('The Bleeding Sky','The red comes down like rain',11,0,1.25,.95,['rain',1],['revenant','revenant','banshee','hound','hound','imp','ogre'],[['col',6,'bolt'],['spur',5,'spear']],'bloodmoon'),
 FL('The Hollow Library','The last book is empty, and waiting for your name',8,120,.8,.9,['page',8],['wraith','wisp','banshee','shaman','shaman','revenant','imp'],[['icicle',7,'lamp'],['crumble',4]],'fog'),
 FL('The Worm Road','Something vast moved through here, and still is',13,60,.9,.9,['sand',2],['burrower','burrower','burrower','golem','revenant','hound','ogre'],[['spur',6,'spear'],['crumble',4]],'quake'),
 FL('The Shattered Moon','It fell, and it broke, and it is still falling',14,190,.6,1.1,['shard',5],['wisp','wisp','golem','banshee','xbow','revenant','drowned'],[['icicle',6,'glass'],['col',5,'light']],'star'),
 FL('The Throne of Rot','Every king of the deep rots here',7,-60,1,.9,['spore',3],['bloat','bloat','burrower','revenant','revenant','shaman','ogre'],[['col',6,'spore'],['press',4]],'swarm'),
 FL('The Ember Heart','The fire under every fire',15,-10,1.3,1,['spark',2],['imp','imp','imp','golem','revenant','ogre','hound'],[['col',7,'gold'],['blade',3]],'ember'),
 FL('The Edge of Nothing','One more step and there is no floor at all',16,100,.7,.95,['mote',4],['wraith','banshee','revenant','golem','imp','xbow','wisp'],[['crumble',5],['blade',3]],'wind'),
 FL('The Glass Chapel','Every window shows the day you will fall',11,190,.5,1.2,['shard',5],['golem','golem','wisp','revenant','banshee','xbow','shield'],[['spur',6,'crystal'],['icicle',4,'glass']],'slip'),
 FL('The Mother of Tides','The sea came down here to sleep',13,150,1,.85,['mote',4],['drowned','eel','bloat','wraith','revenant','shaman','imp'],[['col',6,'tide'],['crumble',4]],'fog'),
 FL('The Furnace of Kings','Every crown ever melted was melted here',15,20,1.2,1.05,['spark',4],['imp','imp','golem','ogre','revenant','shield','hound'],[['press',5],['col',6,'gold']],'ember'),
 FL('The Last Stair','Thirty more steps. Then nothing at all',16,240,.5,.8,['mote',5],['revenant','banshee','golem','wraith','imp','xbow','wisp','shield'],[['blade',3],['spur',5,'spear']],'quake'),
 FL('The Hollow God','Below everything, something was always listening',16,160,.9,1.05,['gold',3],['revenant','revenant','golem','banshee','imp','wisp','shield','xbow'],[['col',6,'light'],['spur',5,'crystal']],'glass')];
const ABYF=d=>ABY[d-ABYSS0];
const RULEDESC={slip:'The floor is slick: you slide when you stop.',ember:'Embers fall from above. Watch for their glow on the floor.',haste:'Foes here move faster.',glass:'Everyone hits 35% harder, you and your foes.',
  gold:'Foes drop twice the gold.',dark:'It is darker here. Look for foes and traps near the lights.',rock:'Loose rocks fall from the ceiling.',quake:'The ground shakes, and stones come down.',bloodmoon:'Foes slowly heal their wounds.',
  fog:'A thick fog hides what lies ahead.',lowgrav:'You float: jumps go higher and fall slower.',wind:'Strong gusts push you and your foes sideways. Watch out near pits.',swarm:'More foes than usual.',vampire:'Every kill heals you.',
  star:'Lightning strikes from above. Watch for the marks.',frenzy:'Foes hit 25% harder but have 25% less health.',hail:'Hail falls from the ceiling.'};
const ruleNow=()=>(typeof weekRule==='function'&&weekRule())||(inAbyss()&&ABYF(depth)?ABYF(depth).rule:null);

// floor names, lights, stone and torch colours: the src floor's, turned
if(BIO.length!==ABYSS0||FLOORS.length!==ABYSS0-1)console.warn('Abyss: floor tables are not where they should be',BIO.length,FLOORS.length);
for(const F of ABY){const B=BIO[F.src],o=F.o,R=c=>rotCol(c,o);const b={...B,n:F.n,tag:F.tag,col:R(B.col),tint:R(B.tint),hue:R(B.hue),lift:R(B.lift),flame:(B.flame||[]).map(R),torch:R(B.torch),spark:R(B.spark),dark:F.rule==='dark'?Math.min(.62,(B.dark||.3)+.2):B.dark};
  FLOORS.push(F.n);BIO.push(b)}
ABY.forEach((F,i)=>{const d=ABYSS0+i;DEEPPOOL[d]=F.pool;DEEPTRAP[d]=F.traps;DEEPAMB[d]=F.amb});
while(DEEPHASTE.length<ABYSSEND)DEEPHASTE.push(6);

/* ---------- looks: while a floor's scenery, stone, weather or music is made, it is its src floor in its own colours ---------- */
function asSrc(f){const d=depth,F=ABYF(d);if(!inAbyss()||!F)return f();const s=F.src,kb=BIO[s],ka=DEEPAMB[s];BIO[s]=BIO[d];DEEPAMB[s]=F.amb;depth=s;try{return f()}finally{depth=d;BIO[s]=kb;DEEPAMB[s]=ka}}
{const _bg=bgFor;bgFor=function(d){const F=d>=ABYSS0&&d<=ABYSSEND?ABYF(d):null;if(!F)return _bg(d);if(DBG&&DBG.d===d)return DBG;
  bgDrop(d);if(DBG)for(const k of['sky','far','mid'])if(DBG[k])DBG[k].width=DBG[k].height=0;const S=DEEPBG[F.src],keep=depth;depth=F.src;
  try{DBG={d,sky:turnCanvas(mk(VW,VH,S.sky),F.o),far:turnCanvas(mk(640,VH,S.far),F.o),mid:turnCanvas(mk(384,VH,S.mid),F.o)}}finally{depth=keep}return DBG}}
{const _db=drawBack;drawBack=function(ox,oy){const F=inAbyss()&&ABYF(depth);if(!F)return _db(ox,oy);const b=bgFor(depth),S=DEEPBG[F.src],src=F.src;
  const lv=()=>{X.save();X.setTransform(K,0,0,K,0,0);try{asSrc(()=>S.live(turnedCtx(X,F.o),ox,RM?600:tk))}finally{X.restore()}X.globalCompositeOperation='source-over';X.globalAlpha=1};
  X.setTransform(1,0,0,1,0,0);X.drawImage(b.sky,0,0);const front=src===10||src===13||src===11||src===8;if(!front)lv();drawPar(b.far,ox*.15,-oy*.08+10);if(front)lv();drawPar(b.mid,ox*.45,-oy*.25+30);}}
{const _pc=paintChunk;paintChunk=function(ci){return asSrc(()=>_pc(ci))}}
{const _a=ambTick;ambTick=function(){return asSrc(()=>_a())}}
{const _mp=musPlay;musPlay=function(step,t){return asSrc(()=>_mp(step,t))}}
/* ---------- the Hollow God has a piece of his own, the last fight of the run ----------
   A slow D minor with a flat-second chord before the end, tolling bells and a tune that is the same every time round, so it
   can be learned. Below half health the drums and a running lute come in, and in the last quarter a high voice joins. */
const HGCH=[[50,53,57],[46,50,53],[43,46,50],[45,49,52],[50,53,57],[53,57,60],[51,55,58],[45,49,52]];
const HGTUNE=[[74,72,69,70],[70,69,65,67],[67,65,62,63],[64,61,57,0],[74,77,76,74],[72,69,72,77],[75,74,70,67],[69,73,76,81]];
function hollowSong(step,t){const bar=(step>>3)%8,s=step%8,c=HGCH[bar],two=boss.ph2,last=boss.ph3b;
  if(s===0){organ(c,t,BEAT*3.6);pad(c.map(n=>n+12),t,BEAT*3.4);bass(c[0]-12,t,BEAT*3,.08);if(!(bar%2))bell(c[0]+12,t,.028)}
  if(s===0||s===3)drum(t,s?.12:.22);/* a heartbeat */
  if(two){if(s===4||s===6)drum(t,.16);bass(c[0]-12+(s===7?1:s%4===2?7:0),t,BEAT*.45,.05);pluck(c[[0,1,2,1,0,2,1,2][s]]+12,t,.02,.5)}
  if(s%2===0){const m=HGTUNE[bar][s/2];if(m){bell(m,t,.024);pluck(m-12,t,.04,1.6);if(last)pluck(m+12,t,.02,1.2)}}
  else if(last&&s===7)nz(.5,'highpass',4000,7000,1,.03)}
const hgOn=()=>depth===ABYSSEND&&musFight()&&boss.k==='hollowgod'&&!(typeof training!=='undefined'&&training);
{const _mp=musPlay;musPlay=function(step,t){if(hgOn())return hollowSong(step,t);return _mp(step,t)}}
{const _mb=musBoss;musBoss=function(step,t,id){if(!hgOn())return _mb(step,t,id)}}

/* the moving layer of the scenery is drawn through a stand-in for the canvas that turns each colour as it is set
   (a canvas filter did the same, but froze some phones and Chromebooks for seconds at a time) */
const TURNC=new Map();let TCX=null,TCO=null;
function turnedCtx(g,o){if(TCX&&TCX.g===g&&TCO===o)return TCX.p;const key=o.h+'|'+o.s+'|'+o.l,tc=c=>{if(typeof c!=='string')return c;const k=key+c;let v=TURNC.get(k);if(v===undefined){v=rotCol(c,o);if(TURNC.size>4000)TURNC.clear();TURNC.set(k,v)}return v};
  const grad=gr=>{const a=gr.addColorStop.bind(gr);gr.addColorStop=(at,c)=>a(at,tc(c));return gr};
  const p=new Proxy(g,{get(t,k){if(k==='createLinearGradient'||k==='createRadialGradient')return(...a)=>grad(t[k](...a));const v=t[k];return typeof v==='function'?v.bind(t):v},
    set(t,k,v){t[k]=(k==='fillStyle'||k==='strokeStyle'||k==='shadowColor')?tc(v):v;return true}});
  TCX={g,p};TCO=o;return p}

/* ---------- the floor rules ---------- */
let DEB=[];const DEBK={ember:{c:'#ff8a3a',g:'255,140,60',n:'ember'},rock:{c:'#6a6070',g:'200,190,180',n:'rock'},quake:{c:'#6a6070',g:'200,190,180',n:'rock'},star:{c:'#d8e8ff',g:'200,225,255',n:'bolt'},hail:{c:'#e6f6ff',g:'200,235,255',n:'ice'}};
Object.assign(floorCause,{ember:'Burned by a falling ember',rock:'Crushed by falling rock',bolt:'Struck by lightning',ice:'Struck down by hail'});
function debSpawn(kind,x){const col=Math.floor(x/TS);if(col<2||col>=LW-2||!(gnd[col]>0))return;const gy=gnd[col]*TS;DEB.push({x,y:(ceil[col]+1)*TS,gy,vy:0,warn:kind==='star'?40:56,k:kind,t:0})}
{const _sr=startRun;startRun=function(...a){DEB=[];return _sr(...a)}}
{const _gl=genLevel;genLevel=function(){DEB=[];windT=0;const r=_gl.apply(this,arguments);const F=inAbyss()&&ABYF(depth);
  if(F&&F.rule==='swarm'){for(const e of enemies.slice())if(!ET[e.k].isBoss&&!e.mini&&!e.sleep&&Math.random()<.4){spawn(e.k,e.x+rf(-24,24),e.y);freeFoe&&freeFoe(enemies.at(-1))}}
  if(F&&F.rule==='frenzy')for(const e of enemies)if(!ET[e.k].isBoss){e.hp=e.max=Math.round(e.max*.75);e.dmg=Math.round(e.dmg*1.25)}
  return r}}
{const _cf=cardOnFloor;cardOnFloor=function(){const r=_cf.apply(this,arguments);const F=inAbyss()&&ABYF(depth);if(F)setTimeout(()=>toast(F.n,RULEDESC[F.rule]||''),2600);
  if(depth===ABYSS0)grant('abyss_in');if(depth===31)grant('abyss_mid');return r}}
let windT=0,windDir=1,windSaid=null;
{const _up=updatePlayer;updatePlayer=function(){const p=pl,R=ruleNow();if(!p||!R||p.state==='dead')return _up();const vx0=p.vx;_up();
  if(R==='slip'&&p.onGround&&!held.L&&!held.R&&p.state==='normal'&&Math.abs(vx0)>Math.abs(p.vx))p.vx=vx0*.955;
  if(R==='lowgrav'&&!p.onGround&&p.state!=='roll')p.vy-=.12;
  if(R==='wind'&&windT>0&&p.state!=='roll'&&p.state!=='dead'){const x0=p.x;windPush(p,windDir*(p.onGround?.8:.55));/* standing still, the wind slides you to the edge but never over it: only a step or a jump of your own can end in a pit */if(p.onGround&&!held.L&&!held.R&&!standable(Math.floor((windDir>0?p.x+p.w-1:p.x)/TS),Math.floor((p.y+p.h+2)/TS)))p.x=x0}}}
/* a gust shoves the body sideways, stopped by stone */
function windPush(e,dx){const ox=e.x;e.x+=dx;const t0=Math.floor(e.y/TS),t1=Math.floor((e.y+e.h-.01)/TS),tx=Math.floor((dx>0?e.x+e.w-.01:e.x)/TS);for(let ty=t0;ty<=t1;ty++)if(solid(tx,ty)){e.x=ox;return}}
{const _uh=updHazards;updHazards=function(){_uh();const R=ruleNow();if(!R||mode!=='play'||!pl)return;
  if(R==='wind'){if(windT>0){windT--;if(tk%2===0)parts.push({x:cam.x+(windDir>0?-4:VW+4),y:cam.y+rf(10,VH-20),vx:windDir*rf(5,8),vy:rf(-.2,.2),g:0,life:70,max:70,c:'rgba(220,230,240,.5)',s:1,fric:1});for(const e of enemies)if(!e.dead&&!e.sleep&&!ET[e.k].isBoss&&(ET[e.k].res||0)<.5&&ET[e.k].w<=16)windPush(e,windDir*.4)}else{const c=tk%480;/* a few streaks run ahead of every gust, so you see which way it will push; the words come only with the first one on a floor */if(c===420)windDir=Math.random()<.5?-1:1;
    if(c>=420&&tk%6===0)parts.push({x:cam.x+(windDir>0?-4:VW+4),y:cam.y+rf(10,VH-20),vx:windDir*rf(3,5),vy:0,g:0,life:120,max:120,c:'rgba(220,230,240,.45)',s:1,fric:1});
    if(c===0){windT=200;sfx('hiss',pl.x);if(windSaid!==tl){windSaid=tl;toast('A gust of wind',windDir>0?'blowing right':'blowing left')}}}}
  const K2=DEBK[R];if(K2&&!(bi)&&!(boss&&boss.aggro)){const every=R==='quake'?600:R==='star'?130:R==='hail'?70:110;
    if(R==='quake'){if(tk%every===0){doShake(9);sfx('rumble');for(let i=0;i<5;i++)debSpawn('rock',pl.x+5+rf(-150,150))}}
    else if(tk%every===0)debSpawn(R,pl.x+5+pl.vx*30+rf(-120,120))}
  for(const o of DEB){o.t++;if(o.warn>0){o.warn--;continue}o.vy=Math.min(o.vy+.32,7.5);o.y+=o.vy;
    if(!o.hit&&anyP(q=>q.state!=='dead'&&Math.abs(q.x+5-o.x)<6&&o.y>q.y&&o.y<q.y+q.h)){o.hit=1;eachP(q=>{if(Math.abs(q.x+5-o.x)<6&&o.y>q.y&&o.y<q.y+q.h&&!(q.inv>0))trapHit({k:DEBK[o.k].n},.07,o.x)})}
    if(o.y>=o.gy){o.dead=1;burst(o.x,o.gy,DEBK[o.k].c,10,{sp:1.8,up:1,glow:o.k!=='rock'&&o.k!=='quake'?1:0,life:20});if(near(o.x,140))sfx(o.k==='star'?'zap':'thunk',o.x)}}
  DEB=DEB.filter(o=>!o.dead)}}
{const _dh=drawHazards;drawHazards=function(g,al){_dh(g,al);if(!DEB.length)return;for(const o of DEB){const K2=DEBK[o.k];
  if(o.warn>0){const q=1-o.warn/56;g.globalCompositeOperation='lighter';g.fillStyle=`rgba(${K2.g},${.15+.35*q*((tk>>2)%2?1:.6)})`;g.beginPath();g.ellipse(o.x,o.gy-.5,5+q*3,1.4,0,0,6.283);g.fill();g.globalCompositeOperation='source-over';continue}
  if(o.k==='star'){g.globalCompositeOperation='lighter';g.strokeStyle=`rgba(${K2.g},.9)`;g.lineWidth=1.4;g.beginPath();g.moveTo(o.x+rf(-2,2),o.y-40);g.lineTo(o.x+rf(-3,3),o.y-20);g.lineTo(o.x,o.y);g.stroke();g.globalCompositeOperation='source-over'}
  else{g.fillStyle=K2.c;g.beginPath();g.arc(o.x,o.y,o.k==='hail'?2:3,0,6.283);g.fill();if(o.k==='ember'){g.globalCompositeOperation='lighter';dGlow(g,o.x,o.y,8,K2.g,.5);g.globalCompositeOperation='source-over'}}}}}
{const _ue=updEnemy;updEnemy=function(e){_ue(e);const R=ruleNow();if(!R||e.dead||e.sleep||ET[e.k].isBoss)return;
  if(R==='haste'&&(tk+e.id)%5===0)_ue(e);
  if(R==='bloodmoon'&&(tk+e.id)%60===0&&e.hp<e.max){e.hp=Math.min(e.max,e.hp+Math.ceil(e.max*.025));if(near(e.x,200))burst(e.x+e.w/2,e.y+e.h/2,'#c01428',3,{sp:.6,g:-.03,life:18})}}}
{const _ke=killEnemy;killEnemy=function(e){const was=e.dead;_ke(e);if(!was&&e.dead&&pl&&ruleNow()==='vampire'&&e.k!=='duelist'){const h=Math.min(pl.max-pl.hp,Math.ceil(pl.max*.03));if(h>0){pl.hp+=h;num(pl.x+5,pl.y-4,'+'+h,'#7ae08a',.9);burst(e.x+e.w/2,e.y+e.h/2,'#ff5a7a',6,{sp:1,glow:1,g:-.03,life:22})}hudKey=''}}}
{const _st=stats;stats=function(p){const s=_st(p);if(ruleNow()==='gold')s.goldX=(s.goldX||1)*2;return s}}
{const _de=damageEnemy;damageEnemy=function(e,d,dir,kb,o){if(ruleNow()==='glass'&&typeof d==='number')d=Math.round(d*1.35);return _de(e,d,dir,kb,o)}}
{const _hp=hurtPlayer;hurtPlayer=function(d,fromX,trap){if(ruleNow()==='glass'&&typeof d==='number')d=Math.round(d*1.35);return _hp(d,fromX,trap)}}
// fog: a veil in the floor's own colour over everything but the space around you, with banks of mist drifting through it.
// It thins once the boss is awake: what he throws has to be seen
{let FT=0;const _r=render;render=function(al){_r(al);if(ruleNow()!=='fog'||!pl||mode!=='play'||typeof X==='undefined')return;const F=boss&&boss.aggro&&!boss.dead;FT+=((F?.42:.74)-FT)*.02;if(FT<.4)FT=F?.42:.74;
  const px=(pl.x+5-cam.x)*K,py=(pl.y+10-cam.y)*K,c=(bio().col||'200,205,215').split(',').map(v=>Math.round(v*.3+34)).join(','),gr=X.createRadialGradient(px,py,(F?90:62)*K,px,py,(F?300:225)*K);gr.addColorStop(0,'rgba('+c+',0)');gr.addColorStop(1,'rgba('+c+','+FT.toFixed(3)+')');
  X.save();const t=RM?0:tk;X.globalAlpha=F?.6:1;drawPar(fog,cam.x*1.2+t*.5,24);drawPar(fog,cam.x*1.35-t*.35+200,104);X.globalAlpha=1;X.setTransform(1,0,0,1,0,0);X.fillStyle=gr;X.fillRect(0,0,VW*K,VH*K);X.restore()}}

/* ---------- the way down: after the Black Sun, choose to rise or descend ---------- */
let ABYASK=false;
function abyssAsk(){ABYASK=true;const el=$('pick'),box=cEl('div','pbox abyask');box.append(cEl('h2','','The Black Sun is gone'),cEl('p','psub','The Amulet lies before you. Below it, the floor is open, and something far down is listening.'));
  const rise=mkBtn('Take the Amulet and rise · win the run','go',()=>{ABYASK=false;el.hidden=true;toast('Take the Amulet','It is yours')});
  const down=mkBtn('Descend into the Abyss · 30 more floors','go alt danger',()=>{ABYASK=false;el.hidden=true;abyssDown()});
  box.append(cEl('p','thint','Going down keeps the Amulet with you. Win by beating the thing at the bottom, on floor 46. If you fall in the Abyss, your run still counts as far as you got.'),rise,down);
  el.replaceChildren(box);el.hidden=false;sfx('legend');(onPad()?rise:null)?.focus()}
function abyssDown(){FINAL=ABYSSEND;hudKey='';grant('sunless');const p=pl;if(!daily){save.cp=save.cp||{};save.cp[p.cls]=Math.max(save.cp[p.cls]||1,ABYSS0);saveGame()}
  door={x:(LW-8)*TS,y:ARN.fy*TS-46,w:32,h:46,t0:tk};burst(door.x+16,door.y+30,'#c8a8ff',40,{sp:2.4,glow:1,life:44,g:-.02});doShake(10);sfx('roar');
  toast('The Abyss opens','Pick up the Amulet and take the door down · your next run can start on floor '+ABYSS0)}
{const _br=bossReward;bossReward=function(){const r=_br.apply(this,arguments);if(false&&depth===RUNLEN&&FINAL===RUNLEN&&!daily&&!(typeof RUSH!=='undefined'&&RUSH)&&!(typeof isClient==='function'&&isClient()))setTimeout(()=>{if(mode==='play'&&depth===RUNLEN)abyssAsk()},900);return r}}
{const _t=tick;tick=function(){if(ABYASK&&mode==='play'){pollPad();pressed.clear();return}return _t()}}
{const _pm=padMenu;padMenu=function(){if(ABYASK)return $('pick');return _pm()}}
/* the last boss leaves the Amulet, but only once its name has faded and its reward has dropped: before, a hero standing
   close picked it up at once and the run ended without the relic, the gold or the skill point */
{const _t=tick;tick=function(){const n=vq&&vq.t,r=_t();if(vq&&vq.t===150&&n!==150&&depth===ABYSSEND&&!(typeof isClient==='function'&&isClient())&&!pickups.some(p=>p.k==='amulet')){const x=clamp(vq.x,ARN.l+20,ARN.r-20),y=Math.min(vq.y,ARN.fy*TS-30);
  pickups.push({x:x-5,y:y-10,w:10,h:10,vy:-3,k:'amulet',t:0});burst(x,y,'#ff4fa3',50,{sp:3,glow:1,g:-.03,life:50});for(const q of[40,90])rings.push({x,y,r:q,t:0,c:'255,90,170'});sfx('legend');toast('The Amulet of Embers','Take it and climb home.')}return r}}
{const _er=endRun;endRun=function(won){const d=depth;if(won&&d>=ABYSSEND&&!daily)grant('abyss_end');return _er.apply(this,arguments)}}
ACH.push({id:'abyss_in',n:'Below the Sun',d:'Go below the Black Sun, to floor 17.',i:'▼'},{id:'abyss_mid',n:'Halfway to Nothing',d:'Reach floor 31.',i:'◆'},{id:'abyss_end',n:'Silence',d:'Beat the Hollow God on floor 50.',i:'✦'});

/* ---------- moves the Abyss bosses are made of: col is the colour, s the shape of what they throw ---------- */
/* the box of a blow in front of a boss, never so high that a tall boss swings over a hero who is standing still */
const blow=(e,reach,h,yo)=>front(e,reach,h,Math.max(yo,e.h-h-16));
const MV={
 slam:(c,s)=>({w:34,len:16,c:'r',p:'over',on(e,x){doShake(11);sfx('smash',e.x);burst(x.cx+e.face*30,x.fy,'rgb('+c+')',30,{sp:3,up:1.4,life:30});floorWave(e,x,s,e.ph2?3.2:2.6,18,.6)},act(e){strike(e,blow(e,62,52,0),e.dmg)}}),
 cleave:c=>({w:24,len:14,c:'w',p:'sweep',on(e){sfx('swingBig',e.x)},act(e){strike(e,blow(e,80,42,4),e.dmg)}}),
 thrust:c=>({w:22,len:18,c:'w',p:'thrust',move:1,lock:1,on(e){e.vx=e.face*6.6;sfx('swingBig',e.x)},act(e,x){strike(e,blow(e,56,20,14),e.dmg);e.vx=appr(e.vx,0,.32);if(tk%2===0)burst(x.cx-e.face*8,x.cy,'rgb('+c+')',2,{sp:.8,glow:1,life:14,streak:1})}}),
 charge:c=>({w:30,len:90,c:'r',p:'dash',lock:1,move:1,rest:1.3,on(e){sfx('roar',e.x)},act(e,x){if(e.n>9){e.vx=appr(e.vx,0,.4);return}e.vx=appr(e.vx,e.face*(e.ph2?5.8:5),.35);strike(e,{x:e.x-3,y:e.y+6,w:e.w+6,h:e.h-6},e.dmg);if(tk%2===0)burst(x.cx-e.face*20,x.fy,'rgb('+c+')',2,{sp:1.6,up:1,glow:1,life:16});
   if(e.face>0?e.x+e.w>=x.R-3:e.x<=x.L+3){doShake(13);sfx('smash',e.x);e.n=10;e.t=Math.max(e.t,78)}}}),
 leap:(c,s)=>({w:28,len:48,c:'r',p:'raise',move:1,on(e,x){e.landed=0;e.vy=-6.4;e.vx=clamp((x.px-x.cx)/34,-5,5);sfx('swingBig',e.x)},act(e,x){if(e.t>6&&e.onGround&&!e.landed){e.landed=1;e.vx=0;doShake(13);sfx('smash',e.x);burst(x.cx,x.fy,'rgb('+c+')',26,{sp:3,up:1.2,life:26});strike(e,{x:e.x-26,y:e.y+e.h-24,w:e.w+52,h:26},e.dmg);floorWave(e,x,s,2.8,16,.55)}}}),
 rain:(c,s)=>({w:30,len:30,c:'r',p:'raise',on(e,x){sfx('roar',e.x);doShake(5);const n=e.ph2?8:5;for(let i=0;i<n;i++)dropAt(x,x.px+(i-(n-1)/2)*36+rf(-8,8),30+i*5,{s,w:10,h:20,d:x.d(.6),c})}}),
 pillars:(c,s)=>({w:32,len:40,c:'r',p:'over',on(e){sfx('rumble');doShake(5)},act(e,x){if(e.t%9===1&&e.t<(e.ph2?40:28))pilAt(x,x.px+(pl.vx||0)*10,26,{s,h:54,w:20,d:x.d(.7),c})}}),
 fan:(c,s)=>({w:26,len:30,c:'w',p:'cast',on(e,x){sfx('cast',e.x);aimFan(x.cx+e.face*14,e.y+14,e.ph2?7:5,.22,3,{s,d:x.d(.5),c,br:1})}}),
 homing:(c,s)=>({w:28,len:40,c:'w',p:'cast',act(e,x){if(e.t%10===1&&e.t<30)dShot({k:'orb',s,x:x.cx,y:e.y+8,vx:e.face*1.5,vy:-1.6,hm:.06,r:4.4,life:220,d:x.d(.5),c,br:1})}}),
 beam:c=>({w:30,len:50,c:'r',p:'cast',lock:1,on(e,x){const a=Math.atan2(x.py-x.cy,x.px-x.cx);dShot({k:'beam',x:x.cx+e.face*14,y:x.cy,a,da:0,len:620,w:8,warn:28,wm:28,act:20,d:x.d(.8),c})}}),
 sweep:c=>({w:34,len:60,c:'r',p:'cast',lock:1,on(e,x){const a=Math.atan2(x.py-x.cy,x.px-x.cx),s2=Math.random()<.5?1:-1;dShot({k:'beam',x:x.cx+e.face*18,y:x.cy,a:a+s2*.62,da:-s2*.026,len:620,w:9,warn:26,wm:26,act:48,d:x.d(.8),c})}}),
 nova:c=>({w:30,len:30,c:'r',p:'raise',on(e,x){sfx('boomBig',e.x);doShake(8);dShot({k:'nova',x:x.cx,y:x.cy,r:8,v:2.6,max:270,d:x.d(.7),c,red:1});if(e.ph2)dShot({k:'nova',x:x.cx,y:x.cy,r:8,v:2.6,max:270,warn:96,d:x.d(.7),c,red:1})}}),
 bounce:(c,s)=>({w:28,len:30,c:'w',p:'cast',on(e,x){sfx('cast',e.x);for(let i=0;i<(e.ph2?4:3);i++)dShot({k:'orb',s,x:x.cx,y:e.y+6,vx:e.face*(1.4+i*.7),vy:-3.4-i*.4,g:.14,bn:1,r:5,life:330,d:x.d(.55),c})}}),
 blink:c=>({w:24,len:30,c:'w',p:'thrust',move:1,on(e,x){const s2=Math.sign(x.dx)||1;burst(x.cx,x.cy,'rgb('+c+')',18,{sp:2,glow:1,life:20});e.x=clamp(x.px+s2*42-e.w/2,x.L,x.R-e.w);e.px=e.x;e.face=-s2;sfx('blink',e.x)},act(e){if(e.t>8)strike(e,blow(e,48,30,6),e.dmg)}}),
 summon:c=>({w:30,len:30,c:'w',p:'raise',on(e,x){sfx('roar',e.x);const L=(DEEPPOOL[depth]||['wraith']).filter(k=>ET[k]&&!ET[k].isBoss);if(enemies.filter(q=>!q.dead&&!ET[q.k].isBoss).length>=5)return;
   for(const s2 of[-1,1]){const k=pick(L);spawn(k,clamp(x.px+s2*70,x.L+10,x.R-30),x.fy-ET[k].h-2);const q=enemies.at(-1);q.aggro=true;freeFoe&&freeFoe(q);burst(q.x+q.w/2,q.y+q.h,'rgb('+c+')',12,{sp:1.6,glow:1,life:20})}}})};
const FLYOK=['fan','homing','beam','sweep','nova','bounce','rain','pillars','blink','summon','thrust','charge'];

/* ---------- the thirty lords of the Abyss ----------
   [key, name, title, colour, body (r: a rig, d: a drawing), body source, size, colour turn h/s/l, temper, near, far, phase 2, chase, shape, flies] */
const BL=(k,name,title,col,body,src,sc,h,s,l,temper,near,far,p2,chase,shp,fly)=>({k,name,title,col,body,src,sc,o:{h,s,l},temper,near,far,p2,chase,shp,fly:!!fly});
const ABOSS=[
 BL('mourner','THE MOURNER','She Weeps for Everyone Who Came Before','150,190,255','r','cardinal',1.15,200,.6,1.1,'patient',['cleave','slam'],['rain','fan'],['sweep'],'rain','ice'),
 BL('orchard','THE ORCHARD KEEPER','Tends a Garden That Burns','255,150,60','d','bloom',1.05,-90,1.2,1.05,'cruel',['cleave','pillars'],['bounce','rain'],['nova'],'pillars','root'),
 BL('houndmaster','THE HOUNDMASTER','Every Dog Down Here Answers to Him','220,120,90','r','gaoler',1.2,-10,1,1,'aggressive',['cleave','thrust'],['summon','charge'],['leap'],'charge','spear'),
 BL('tideglass','THE TIDEGLASS','A Wave That Forgot to Fall','120,240,230','d','wyrm',1.1,-40,1.1,1.1,'erratic',['blink','fan'],['sweep','bounce'],['nova'],'blink','crystal',1),
 BL('broker','THE BROKER','Buys Bones, Sells Souls','230,200,120','r','abbot',1.25,30,.8,1,'cunning',['cleave','blink'],['fan','summon'],['rain'],'blink','spear'),
 BL('mothsaint','THE MOTH SAINT','Worships the Last Candle','240,230,170','d','archiv',1.1,40,.6,1.15,'proud',['fan','blink'],['homing','beam'],['sweep'],'homing','page',1),
 BL('cantor','THE CANTOR ENGINE','A Machine That Learned to Pray','140,240,160','d','engine',1,120,1,1,'patient',['slam','charge'],['pillars','rain'],['nova'],'charge','gear'),
 BL('giant','THE WAKING GIANT','You Have Been Standing on Him','210,170,120','r','first',1.6,-20,.7,.95,'patient',['slam','cleave'],['rain','pillars'],['leap'],'leap','block'),
 BL('briar','THE BRIAR QUEEN','Her Crown Grows Inward','255,90,120','d','bloom',1.15,-150,1.1,1,'cruel',['pillars','cleave'],['bounce','pillars'],['summon'],'pillars','root'),
 BL('bellringer','THE BELLRINGER','One Ring for Every Death','200,200,255','r','storm',1.2,210,.6,1.05,'aggressive',['thrust','cleave'],['nova','charge'],['slam'],'thrust','bolt'),
 BL('stareater','THE STAR EATER','Swallowed the Sky, Still Hungry','190,170,255','d','eel',3.2,60,1.1,1.1,'erratic',['charge','blink'],['homing','sweep'],['nova'],'charge','shard',1),
 BL('saltwidow','THE SALT WIDOW','Weeps Salt, Bleeds Salt','245,245,235','r','cardinal',1.15,-40,.2,1.35,'cunning',['cleave','blink'],['pillars','fan'],['rain'],'blink','crystal'),
 BL('willking','THE WILL-O-KING','Ruler of Every False Light','255,230,120','d','archiv',1.15,-40,1.2,1.15,'proud',['blink','homing'],['beam','bounce'],['summon'],'blink','spore',1),
 BL('forgemother','THE FORGEMOTHER','She Made the Iron, and the Iron Made Her','255,110,70','d','engine',1.15,-30,1.2,1,'aggressive',['slam','cleave'],['rain','bounce'],['nova'],'charge','block'),
 BL('gardener','THE PALE GARDENER','Prunes the Living','230,240,230','r','abbot',1.2,100,.25,1.3,'patient',['cleave','pillars'],['summon','rain'],['sweep'],'pillars','root'),
 BL('thunderprince','THE THUNDER PRINCE','Heir to the Storm Marshal','255,230,140','r','storm',1.25,-170,1.2,1.1,'aggressive',['thrust','thrust'],['beam','charge'],['nova'],'thrust','bolt'),
 BL('twin','THE HOLLOW TWIN','You, Without a Heart','200,160,255','r','dking',1.2,90,1,1,'cunning',['blink','cleave'],['fan','blink'],['summon'],'blink','shard'),
 BL('ashbishop','THE ASH BISHOP','His Sermon Is a Fire','180,170,160','r','cardinal',1.2,20,.15,.85,'proud',['cleave','slam'],['rain','nova'],['pillars'],'rain','sand'),
 BL('winterqueen','THE WINTER QUEEN','Has Not Blinked in an Age','200,170,255','r','rime',1.05,60,1,1.1,'patient',['slam','cleave'],['rain','sweep'],['pillars'],'rain','ice'),
 BL('coralwarden','THE CORAL WARDEN','Keeper of the Drowned Stars','255,140,150','d','pharaoh',1.15,140,1.1,1.1,'erratic',['blink','bounce'],['fan','homing'],['summon'],'blink','scarab',1),
 BL('lightless','THE LIGHTLESS','There Was Never a Light to Put Out','150,150,180','r','first',1.3,220,.2,.6,'cruel',['cleave','thrust'],['sweep','summon'],['nova'],'thrust','shard'),
 BL('timekeeper','THE TIMEKEEPER','Every Second He Steals Is Yours','140,190,255','d','engine',1.05,-160,1,1.05,'cunning',['charge','blink'],['pillars','beam'],['rain'],'blink','gear'),
 BL('redherald','THE RED HERALD','Announces the End, Loudly','255,80,80','r','storm',1.25,-200,1.3,1,'aggressive',['thrust','cleave'],['charge','rain'],['leap'],'charge','blood'),
 BL('scribe','THE SCRIBE OF ENDINGS','Writes Your Name in the Last Book','150,255,170','d','archiv',1.2,120,1,1.05,'proud',['blink','fan'],['homing','sweep'],['summon'],'homing','quill',1),
 BL('greatworm','THE GREAT WORM','The Road Itself','230,200,140','d','eel',3.6,-160,.8,1.1,'aggressive',['charge','charge'],['pillars','rain'],['nova'],'charge','sand',1),
 BL('moonsedge','THE MOON\'S EDGE','A Shard of the Fallen Moon','230,240,255','d','wyrm',1.25,180,.2,1.3,'erratic',['blink','fan'],['sweep','bounce'],['rain'],'blink','glass',1),
 BL('rottingking','THE ROTTING KING','Every King Down Here Ends Up Like Him','170,220,110','r','first',1.35,-130,.9,.9,'cruel',['cleave','slam'],['summon','pillars'],['rain'],'pillars','spore'),
 BL('emberheart','THE EMBER HEART','The Fire Under Every Fire','255,120,40','d','pharaoh',1.3,-30,1.3,1.1,'patient',['bounce','fan'],['nova','rain'],['sweep'],'rain','sand',1),
 BL('gatekeeper','THE GATEKEEPER','Nothing Passes. Nothing Ever Has','240,200,120','r','gaoler',1.6,170,.8,.9,'proud',['slam','cleave'],['charge','pillars'],['leap'],'charge','block'),
 BL('glassmonk','THE GLASS MONK','Prays Until You Shatter','200,240,255','r','abbot',1.3,190,.5,1.2,'patient',['slam','cleave'],['pillars','fan'],['nova'],'slam','crystal'),
 BL('tidemother','THE MOTHER OF TIDES','Every Wave Comes Home to Her','90,210,190','d','wyrm',1.3,150,1,.9,'erratic',['blink','sweep'],['rain','bounce'],['summon'],'blink','ice',1),
 BL('furnaceking','THE FURNACE KING','Wears Every Crown at Once','255,150,60','r','first',1.5,10,1.3,1.05,'aggressive',['charge','cleave'],['rain','pillars'],['nova','leap'],'charge','block'),
 BL('laststep','THE LAST STEP','Waits Where the Stairs Run Out','180,170,220','r','dking',1.35,230,.6,.9,'cruel',['blink','slam'],['homing','fan','pillars'],['summon','sweep'],'blink','shard'),
 BL('hollowgod','THE HOLLOW GOD','Below Everything, It Was Always Listening','255,240,200','d','blacksun',1.25,60,.6,1.2,'cunning',['blink','nova'],['sweep','homing','rain'],['summon','beam'],'blink','glass',1)];
/* each one's Bestiary advice, matching its own moves (its signature attack is added after it, in bosssig.js) */
const ATIP={
 mourner:'Parry her swing and jump the wave from her slam. From afar she drops ice on your spot, so keep walking. Below half health, roll through her sweeping beam.',
 orchard:'Roots burst from the glowing floor, so step off it. Jump or roll past the bouncing shots. Below half health, roll through each ring.',
 houndmaster:'Parry his swing and his lunge. He calls two foes: clear them early. Roll his charge and hit him while he rests at the end. Below half health he leaps at you.',
 tideglass:'It vanishes and strikes from your other side, so turn and parry. Swat its fans of shards. Roll through its sweeping beam and, below half health, its rings.',
 broker:'He blinks behind you: turn and parry. Swat his coin fans and beat the helpers he calls. Below half health, keep moving out from under the falling shots.',
 mothsaint:'Parry it when it blinks beside you. Swat the pages that chase you. Step off the line before its beam fires. Below half health the beam sweeps: roll through.',
 cantor:'Jump the wave from its slam. Roll its charge and strike while it rests at the wall. Keep moving off glowing floor. Below half health, roll through each ring.',
 giant:'Parry his swing and jump the wave from his slam. Keep walking when blocks fall or rise. Below half health he leaps: roll out from under him.',
 briar:'Her roots come up where you stand, so never stop long. Parry her swing. Below half health she calls two foes: beat them first.',
 bellringer:'Parry the lunge and the swing. Roll through the ring of sound and roll past the charge. Below half health he slams: jump the wave.',
 stareater:'Roll its charge and hit it while it rests. Parry it after it blinks. Swat the chasing stars. Roll through its sweeping beam and, below half health, its rings.',
 saltwidow:'She blinks to your other side: turn and parry. Step off glowing floor before the crystal rises. Below half health, keep moving as salt falls.',
 willking:'Parry it after it blinks. Swat the chasing lights and step off the line of its beam. Below half health it calls two foes: beat them first.',
 forgemother:'Jump the wave from her slam. Iron blocks fall and bounce, so keep an eye above you. Below half health, roll through each ring.',
 gardener:'Parry the swing and step off glowing floor before the roots rise. Clear the two foes it calls. Below half health, roll through its sweeping beam.',
 thunderprince:'He lunges often and each lunge can be parried. Step off the line before his beam fires. Roll his charge. Below half health, roll through each ring.',
 twin:'It blinks to your other side: turn and parry. Swat its fans of shards. Below half health it calls two foes: beat them before you go back to it.',
 ashbishop:'Parry his swing and jump the wave from his slam. Keep moving when ash falls, and roll through his ring. Below half health, step off glowing floor.',
 winterqueen:'Jump the wave from her slam. Keep walking as ice falls, and roll through her sweeping beam. Below half health, ice rises under your feet.',
 coralwarden:'Parry it after it blinks. Jump the bouncing shots and swat the ones that chase you. Below half health it calls two foes: beat them first.',
 lightless:'Parry the swing and the lunge. Roll through the sweeping beam and clear the foes it calls. Below half health, roll through each ring.',
 timekeeper:'Roll the charge and hit it while it rests. Parry it after it blinks. Move off glowing floor and out of its beam. Below half health, gears rain down.',
 redherald:'Parry the lunge and the swing. Roll the charge and punish him at the wall. Keep moving under falling shots. Below half health he leaps at you.',
 scribe:'Parry it after it blinks. Swat the quills, both the fans and the ones that chase. Roll through its sweeping beam. Below half health it calls two foes.',
 greatworm:'Roll each charge and strike while it rests at the wall. Keep moving as sand rises and falls. Below half health, roll through each ring.',
 moonsedge:'Parry it after it blinks and swat its fans of glass. Roll through the sweeping beam and jump the bouncing shards. Below half health, glass falls from above.',
 rottingking:'Parry his swing and jump the wave from his slam. Beat the foes he calls and step off glowing floor. Below half health, rot falls from above.',
 emberheart:'Jump the bouncing shots and swat its fans. Roll through its ring and keep moving under falling sand. Below half health, roll through its sweeping beam.',
 gatekeeper:'Parry his swing and jump the wave from his slam. Roll his charge and hit him while he rests. Move off glowing floor. Below half health he leaps.',
 glassmonk:'Parry his swing and jump the wave from his slam. Swat his fans of crystal and step off glowing floor. Below half health, roll through each ring.',
 tidemother:'Parry her after she blinks and roll through her sweeping beam. Keep moving under falling ice. Below half health she calls two foes.',
 furnaceking:'Parry his swing and roll his charge, then hit him while he rests. Keep moving as blocks fall and rise. Below half health, watch for his leap and his rings.',
 laststep:'It blinks to your other side and slashes: turn and parry. Jump the wave from its slam and swat its shards. Below half health it calls foes and sweeps a beam.',
 hollowgod:'Parry him after he blinks and roll through his rings and sweeping beam. Swat the glass that chases you. Below half health he calls foes and fires a straight beam.'};
const RELICFX=[
 ['+12% damage.',s=>{s.dmg+=.12}],['+30 maximum health.',s=>{s.hp+=30}],['+3 armour.',s=>{s.armor+=3}],['+10% critical chance.',s=>{s.crit+=.1}],['Every kill heals 3.',s=>{s.life+=3}],
 ['Your special recharges 15% faster.',s=>{s.spCd*=.85}],['+8% run speed.',s=>{s.spd*=1.08}],['You take 10% less damage.',s=>{s.taken*=.9}]];
const ABYSSHP=d=>14000+(d-RUNLEN)*900,ABYSSDMG=d=>72+(d-RUNLEN)*2;
/* bosses whose drawn body is bigger than their old body: the hit box is made to cover the picture (bossart.js draws it smaller to match) */
const BOXFIX={tideglass:[48,33]};
ABOSS.forEach((B,i)=>{const d=ABYSS0+i,S=ET[B.src]||ET.first,col=B.col,shp=B.shp;const mv={};
  for(const m of new Set([...B.near,...B.far,...B.p2,B.chase]))mv[m]=MV[m](col,shp);
  const RF=RELICFX[i%RELICFX.length],w=Math.round(Math.min(64,S.w*B.sc)),h=Math.round(Math.min(96,S.h*B.sc));
  const HB=BOXFIX[B.k]||[w,h];
  deepBoss({k:B.k,chase:B.chase,name:B.name,title:B.title,col,w:HB[0],h:HB[1],hp:ABYSSHP(d),dmg:ABYSSDMG(d),poise:260+i*4,blood:'rgb('+col+')',spd:B.temper==='aggressive'?.9:B.temper==='patient'?.55:.72,nr:86,fly:B.fly?1:0,low:B.src==='pharaoh'?1:0,gap:B.temper==='aggressive'?36:B.temper==='patient'?52:44,third:d>=36?[B.name+' will not fall','It is everything now']:null,rise:'rise',
    relic:{n:'Heart of '+B.name.toLowerCase().replace(/(^|[\s-])(?!of\b)\S/g,m=>m.toUpperCase()).replace(/^The /,'the '),d:RF[0],ic:'heart',c:hsl2hx(...((h=>[h[0],h[1],h[2]])(hx2hsl('#'+col.split(',').map(v=>(+v).toString(16).padStart(2,'0')).join(''))))),st:RF[1]},
    page:ABY[i].tag+'.',tip:ATIP[B.k],
    say:[B.name.toLowerCase().replace(/(^|[\s-])(?!of\b)\S/g,m=>m.toUpperCase())+' grows desperate','It changes how it fights'],
    near:B.near.filter(m=>!B.fly||FLYOK.includes(m)),far:B.far.filter(m=>!B.fly||FLYOK.includes(m)),p2:B.p2,moves:mv});
  // the body: a recoloured, resized rig or drawing of an older boss
  const pal=palRule('ab_'+B.k,(hh,ss,ll)=>[hh+B.o.h,Math.min(1,ss*B.o.s),Math.min(1,ll*B.o.l)]),f=Math.min(w/S.w,h/S.h);
  if(B.body==='r'){RIG[B.k]={...(RIG[B.src]||RIG.first)};DRAW[B.k]=(g,e,al)=>{const was=PALF;PALF=pal;try{g.scale(f,f);const P=enemyPose(e,al);if(P.dead)g.rotate(-P.dead*1.45*e.face);g.scale(e.face,1);drawRig(g,RIG[B.k],P)}finally{PALF=was}}}
  else DRAW[B.k]=(g,e,al)=>{const was=PALF;PALF=pal;try{g.scale(f,f);(DRAW[B.src]||DRAW.engine)(g,e,al)}finally{PALF=was}}});
// the credits name every one of them, two to a line, with the last boss on his own
{const i=CREDITS.findIndex(c=>/The Black Sun/i.test(c[0])),N=ABOSS.slice(0,-1).map(B=>ENAME[B.k]);if(i>0)CREDITS.splice(i+1,0,...N.flatMap((n,j)=>j%2?[]:[[N[j+1]?n.replace(/^the /,'The ')+', '+N[j+1]:n.replace(/^the /,'The '),'n']]),['',''],['The Hollow God','b'],['',''])}
if(BOSSES.length!==ABYSSEND)console.warn('Abyss: boss count',BOSSES.length);

/* ---------- every boss: a voice, a temper, and weight ----------
   lines: [wake, when it hits you, when you hurt it badly, its second phase, near death, its last words] */
const PERS={
 gaoler:{v:90,t:'proud',l:['Another one for the cells.','Back in your cage!','You dare?','No more keys! No more doors!','I... still hold the keys...','The gate... is yours...']},
 vermin:{v:200,t:'cruel',l:['My children are hungry.','Gnaw it, my darlings.','You hurt their mother!','ALL of you! Feed!','Mother... tired...','Who will feed them now...']},
 abbot:{v:110,t:'patient',l:['Kneel, and be counted with the dead.','Another bone for the choir.','A heretic\'s blow.','The ossuary sings!','My hymn... is ending...','Bury me... with the others...']},
 boss:{v:80,t:'aggressive',l:['The Amulet is not for you.','Burn!','Embers do not die so easily!','Then let everything burn!','The fire... dims...','Keep it... lit...']},
 dking:{v:70,t:'patient',l:['The lake remembers every swimmer.','Down you go.','Water does not bleed.','The deep rises!','The tide... turns...','Let the water... be still...']},
 rime:{v:60,t:'patient',l:['Be still. Be cold.','Freeze.','A crack. Only a crack.','The cold deepens!','I... am melting...','Spring... at last...']},
 bloom:{v:180,t:'cruel',l:['You will make such lovely soil.','Take root.','You pull my petals!','Bloom! Everything bloom!','Wilting... wilting...','Plant me... somewhere warm...']},
 archiv:{v:150,t:'cunning',l:['I have read how this ends.','As it was written.','That was not in the book.','A new chapter, then.','The ink... runs dry...','Close the book... gently...']},
 engine:{v:70,t:'aggressive',l:['GRIND. GRIND. GRIND.','CRUSHED.','DAMAGE. DAMAGE.','OVERDRIVE!','GEARS... SLIPPING...','STOP... AT LAST...']},
 cardinal:{v:120,t:'proud',l:['Come, child. Give your blood to the choir.','A sacrament!','You spill holy blood!','The choir sings for YOU now!','My cup... runs dry...','Pray... for me...']},
 wyrm:{v:220,t:'erratic',l:['Sing with me! Sing!','A lovely note!','You cracked my voice!','The walls are waking!','Out of tune... out of...','The song... ends...']},
 storm:{v:110,t:'aggressive',l:['Stand and face the storm.','Lightning answers!','A worthy strike.','The sky is mine!','The storm... passes...','Rest... at last...']},
 pharaoh:{v:90,t:'proud',l:['You walk in a king\'s tomb.','Bow!','You strike a god-king?','My kingdom rises!','The sand... runs out...','Bury me... again...']},
 mirror:{v:160,t:'cunning',l:['I know every move you will make.','You taught me that one.','Clever. I will learn it.','Now I fight like YOU.','Is this... how you feel?','We were... the same...']},
 first:{v:60,t:'patient',l:['I was here before the stone.','Kneel.','So. You can bleed a king.','Then I will be a king of nothing!','Every crown... falls...','It was... so long...']},
 blacksun:{v:50,t:'cunning',l:['I have eaten every light. You are a small one.','Dim.','You burn me?','HUNGER!','Going... out...','Dark... at last...']},
 mourner:{v:170,t:'patient',l:['Another soul to weep for.','I am sorry.','Even this hurts less than grief.','Then let the tears fall!','I can rest... now...','Weep... for me...']},
 orchard:{v:130,t:'cruel',l:['Ripe. You look ripe.','Picked!','You bruise my fruit!','The whole orchard burns!','Harvest... is over...','Ash... to seed...']},
 houndmaster:{v:80,t:'aggressive',l:['Fetch.','Good dog! Good!','Down, you cur!','The whole pack! NOW!','Who will... feed them...','Let them... run free...']},
 tideglass:{v:230,t:'erratic',l:['Splash! Splash!','Swept away!','You cracked the wave!','High tide! HIGH TIDE!','Ebbing... ebbing...','Fall... at last...']},
 broker:{v:120,t:'cunning',l:['Everything has a price. What is yours?','Paid in full.','A poor bargain.','Time to collect!','No refunds...','The market... closes...']},
 mothsaint:{v:210,t:'proud',l:['Come closer to the light.','Burned, like all the others.','You singe my wings!','The candle flares!','The flame... gutters...','Dark... so dark...']},
 cantor:{v:90,t:'patient',l:['AMEN. AMEN. AMEN.','HALLELUJAH.','A WRONG NOTE.','THE CHOIR RISES.','LAST... VERSE...','AMEN...']},
 giant:{v:40,t:'patient',l:['Who... walks on me?','Squash.','Ow.','NOW I AM AWAKE.','Sleepy... again...','Back... to sleep...']},
 briar:{v:190,t:'cruel',l:['Lost in my maze? Good.','Thorned!','You cut my roses!','Grow! GROW!','Withering...','Let the hedge... fall...']},
 bellringer:{v:100,t:'aggressive',l:['Ding. Dong. You are dead.','Toll!','My bell rings for YOU!','Every bell at once!','The last... toll...','Silence...']},
 stareater:{v:60,t:'erratic',l:['Little light. Little snack.','Delicious!','Bitter star!','HUNGRY! HUNGRY!','Too... full...','Spit them... back out...']},
 saltwidow:{v:180,t:'cunning',l:['I have cried this sea. Swim in it.','Taste the salt.','You open old wounds.','The wastes remember!','Dry... so dry...','No more... tears...']},
 willking:{v:240,t:'proud',l:['Follow me! This way!','Wrong way!','You caught me? Me?','A thousand false lights!','Flickering...','Out...']},
 forgemother:{v:80,t:'aggressive',l:['Into the fire, child.','Tempered!','You chip my iron!','THE FORGE ROARS!','Cooling... cooling...','Quench me...']},
 gardener:{v:120,t:'patient',l:['A weed. In my garden.','Pruned.','You bend my shears.','Everything must be cut back!','Fallow... ground...','Let it... grow wild...']},
 thunderprince:{v:130,t:'aggressive',l:['Father fell. I will not.','THUNDER!','You dare strike a prince?','The crown of storms!','Father... I tried...','The sky... is quiet...']},
 twin:{v:150,t:'cunning',l:['Hello, me.','That is how you do it.','You hit yourself.','Let us see who is real!','I was... the real one...','Live... for both of us...']},
 ashbishop:{v:100,t:'proud',l:['Sit. The sermon is fire.','Burn, sinner!','You strike the cloth?','Let all of it be ash!','The pulpit... crumbles...','Ash... to ash...']},
 winterqueen:{v:200,t:'patient',l:['Kneel before the queen of winter.','Frozen.','A crack in the ice?','Endless winter!','The thaw... comes...','Spring... at last...']},
 coralwarden:{v:170,t:'erratic',l:['The stars are mine to keep!','Drowned!','My coral cracks!','The tide of stars!','Sinking... sinking...','Let the sea... have me...']},
 lightless:{v:50,t:'cruel',l:['...','There.','...!','THERE IS NO LIGHT.','...','...finally.']},
 timekeeper:{v:140,t:'cunning',l:['You are late.','Time is up.','You stole a second from me!','Faster! FASTER!','Unwinding...','Midnight...']},
 redherald:{v:110,t:'aggressive',l:['HEAR ME! THE END IS COME!','Proclaimed!','You silence a herald?','THE RED HOUR!','The message... delivered...','The end... is mine...']},
 scribe:{v:180,t:'proud',l:['Your name is already written.','Noted.','You smudge my ink!','The last chapter!','The page... tears...','Write me... kindly...']},
 greatworm:{v:30,t:'aggressive',l:['RRRRMMMMM.','CRUNCH.','RRAAH!','THE ROAD SHAKES!','mmmm...','...']},
 moonsedge:{v:250,t:'erratic',l:['Falling! Falling! Still falling!','Shattered!','Another piece breaks!','The moon comes down!','Last... shard...','Land... at last...']},
 rottingking:{v:70,t:'cruel',l:['Kneel in the rot.','Fester.','My flesh falls away anyway.','Every king rots! EVERY KING!','Crumbling...','Rest... in rot...']},
 emberheart:{v:90,t:'patient',l:['Every fire began with me.','Burn.','You cannot cool me.','The heart beats faster!','The beat... slows...','Embers... only embers...']},
 gatekeeper:{v:45,t:'proud',l:['Nothing passes.','Turned back.','You scratch the gate.','THE GATE WILL HOLD!','The hinge... breaks...','Pass... then...']},
 glassmonk:{v:150,t:'patient',l:['Kneel. The glass is listening.','Crack.','You chipped the saint!','Let every window break!','So many... pieces...','Pray for me... quietly...']},
 tidemother:{v:75,t:'erratic',l:['Come in. The water is warm.','Under you go.','The tide does not bruise.','ALL THE SEA, AT ONCE!','I am... going out...','The water... is calm now...']},
 furnaceking:{v:65,t:'aggressive',l:['Bow. Then burn.','Melt!','You dent the crown!','Feed the furnace everything!','The fire... cools...','Melt me... into something kind...']},
 laststep:{v:55,t:'cruel',l:['There is no step after this one.','Fall.','You should not be standing.','Then we both go down!','The stair... ends...','Go on... there is nothing below...']},
 hollowgod:{v:40,t:'cunning',l:['I have been listening to you since floor one.','I heard that coming.','You surprise me. Nothing surprises me.','THEN HEAR EVERYTHING!','The silence... is so loud...','Listen... to the quiet...']}};
const TEMPLN={aggressive:{heal:'Drink faster!',kill:'Again! Get up again!'},patient:{heal:'Rest. I will wait.',kill:'It was always going to end so.'},cunning:{heal:'I saw that.',kill:'Predictable.'},
  cruel:{heal:'It will not be enough.',kill:'Stay down there.'},proud:{heal:'Yes, mend yourself. Make it worth my while.',kill:'Kneel, as you should.'},erratic:{heal:'Heal! Heal! Ha!',kill:'Broken! Broken toy!'}};
let BUB=null;
function bossSay(e,txt,force){if(!e||!txt||e.dead&&!force)return;if(BUB&&BUB.e===e&&!force&&tk-BUB.at<80)return;BUB={e,txt,at:tk,life:Math.min(260,110+txt.length*4)};
  const P=PERS[e.k],v=P?P.v:100;try{if(typeof AC!=='undefined'&&AC&&(SET.master??100)>0&&(SET.sfx??100)>0){const n=Math.min(6,2+Math.round(txt.length/10));for(let i=0;i<n;i++)tn(v<70?'sawtooth':'square',v*(1+((i*7)%5)*.08),v*.9,.07,.018,i*.075)}}catch(err){}}
const weightOf=e=>{const T=ET[e.k];if(!T||T.fly)return 0;return clamp(T.w*T.h/1400,.6,3)};
{const _ue=updEnemy;updEnemy=function(e){const air=!e.onGround,vy=e.vy;_ue(e);if(e!==boss||e.dead)return;const P=PERS[e.k],W=weightOf(e);
  if(e.aggro&&!e.saidWake&&!bi){e.saidWake=1;if(P)bossSay(e,P.l[0],1)}
  if(P&&e.ph2&&!e.saidP2){e.saidP2=1;bossSay(e,P.l[3],1);hitstop(10)}
  if(P&&e.hp<e.max*.22&&!e.saidLow){e.saidLow=1;bossSay(e,P.l[4],1)}
  // weight: heavy steps shake the floor; a heavy landing more so
  if(W>0&&e.aggro){if(e.onGround&&Math.abs(e.vx)>.35){const every=Math.max(12,Math.round(30/Math.abs(e.vx)));if((tk+e.id)%every===0){doShake(Math.min(4,W*1.4));burst(e.x+e.w/2+rf(-e.w/3,e.w/3),e.y+e.h,'#8a8478',Math.round(3+W*3),{sp:1,up:.6,life:18});if(W>1.4&&near(e.x,160))sfx('thunk',e.x)}}
    if(air&&e.onGround&&vy>2.5){doShake(Math.min(12,3+W*3));burst(e.x+e.w/2,e.y+e.h,'#a8a090',Math.round(8+W*6),{sp:2.2,up:1,life:24});sfx('smash',e.x)}}
  // temper: how it fights you
  const T=P&&P.t,b=DB[e.k];if(!b||!e.aggro||e.dead)return;
  if(e.st==='walk'){if(T==='aggressive')e.t+=.35;else if(T==='patient')e.t-=.2;else if(T==='erratic')e.t+=rf(-.5,.9);else if(T==='cruel'&&pl&&pl.hp<pl.max*.35)e.t+=.5}
  if(T==='cunning'&&pl&&pl.state==='drink'&&e.st==='walk'&&GAP[e.k]&&!e.punished){e.punished=1;e.st=GAP[e.k];e.t=0;e.hit=false;bossSay(e,TEMPLN.cunning.heal,1)}
  if(pl&&pl.state!=='drink')e.punished=0}}
{const _hp=hurtPlayer;hurtPlayer=function(d,fromX,trap){const p=pl,h0=p&&p.hp,r=_hp(d,fromX,trap);const e=boss;
  if(r===true&&!trap&&e&&!e.dead&&e.aggro&&typeof fromX==='number'&&fromX>e.x-60&&fromX<e.x+e.w+60){const P=PERS[e.k],W=weightOf(e);
    if(W>1.2){hitstop(Math.round(2+W*2));doShake(Math.round(2+W*2))}
    if(P){if(p.state==='dead')bossSay(e,TEMPLN[P.t]?.kill||P.l[1],1);else if(Math.random()<.35)bossSay(e,P.l[1])}
    if(P&&P.t==='proud'&&DB[e.k]&&p.state!=='dead'){e.restMin=Math.max(e.restMin||0,50);if(Math.random()<.5)bossSay(e,'Ha! Is that all?')}}
  return r}}
{const _de=damageEnemy;damageEnemy=function(e,d,dir,kb,o={}){const h0=e.hp,r=_de(e,d,dir,kb,o);if(e===boss&&!e.dead&&PERS[e.k]&&h0-e.hp>e.max*.04&&tk-(e.saidHurt||0)>300){e.saidHurt=tk;bossSay(e,PERS[e.k].l[2])}return r}}
{const _ke=killEnemy;killEnemy=function(e){const was=e.dead;_ke(e);if(!was&&e.dead&&e===boss&&PERS[e.k])bossSay(e,PERS[e.k].l[5],1)}}
{const _up=updatePlayer;updatePlayer=function(){const was=pl&&pl.state;_up();if(pl&&pl.state==='drink'&&was!=='drink'&&boss&&boss.aggro&&!boss.dead&&PERS[boss.k]&&PERS[boss.k].t!=='cunning'&&Math.random()<.5)bossSay(boss,TEMPLN[PERS[boss.k].t].heal)}}
{const _sr=startRun;startRun=function(...a){BUB=null;return _sr(...a)}}
{const _gl=genLevel;genLevel=function(){BUB=null;return _gl.apply(this,arguments)}}
// the speech, drawn above the boss
{const _f=drawFxq;drawFxq=function(g){const r=_f(g);if(!BUB)return r;const e=BUB.e,age=tk-BUB.at;if(age>BUB.life||!e){BUB=null;return r}
  const a=Math.min(1,age/8,(BUB.life-age)/20),x=e.x+e.w/2,y=e.y-8+(e.yo||0);g.save();g.globalAlpha=a;g.font='600 7px "Alegreya Sans",sans-serif';const w=Math.min(170,g.measureText(BUB.txt).width+10),bx=clamp(x-w/2,cam.x+4,cam.x+VW-w-4);
  g.fillStyle='rgba(12,10,9,.86)';g.strokeStyle='rgba('+((BOSSES.find(B=>B.k===e.k)||{}).col||'230,220,200')+',.8)';g.lineWidth=.6;g.beginPath();g.roundRect?g.roundRect(bx,y-12,w,11,2):g.rect(bx,y-12,w,11);g.fill();g.stroke();
  g.fillStyle='#f2eadc';g.textAlign='center';g.fillText(BUB.txt,bx+w/2,y-4,w-6);g.restore();return r}}
/* beating the Black Sun is its own feat, now that the run goes on past it */
{const _k=killEnemy;killEnemy=function(e){const was=e&&e.dead;_k.apply(this,arguments);if(e&&!was&&e.dead&&(e.k==='blacksun'||e.k==='first')&&depth===RUNLEN&&!daily)grant('sunless')}}
