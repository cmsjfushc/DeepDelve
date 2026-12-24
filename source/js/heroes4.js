/* Deepdelve v5.2: the Beast Tamer, the ninth hero.
   Fights like the Knight (CLS.tamer.base = 'knight': whip combos in the sword's rhythm, a lash-spin special), but never alone.
   One tamed beast follows and fights beside the tamer. It is NOT a hireling: it does not count toward the two-hireling limit and
   foes do not hunt it. It comes back by itself after a cooldown if it falls.
   - BOND: fills when the beast bites and when tamer and beast hit the same foe. At full Bond the beast goes into a FRENZY
     (the Bond bar drains as the frenzy runs out): more damage, quicker bites, faster feet; the tamer hits a little harder too.
   - Special, Call of the Wild: the whip lashes all round and the beast is sent in (its next three attacks hit hard and stun).
     If the beast is down, the call brings it back at once.
   - Beasts: wolf (fast, its bite makes foes bleed), hawk (flies; dives on foes and marks them, +15% damage from you),
     boar (charges through a line of foes), bear (slow and tough; takes 12% of the damage meant for you and stops arrows).
     One is active at a time. The Wolf is yours from the start; the others are found (the first boss you slay each run brings
     the next one you have not tamed) or bought at camp. Change the active beast at camp or with H in a run.
   - Web: signature skills fangX, bondX, frenzy, hide, recall and three unlocks, see the end of this file. */
const TB_K={
 wolf:{n:'Wolf',hp:55,hpf:20,pow:.5,spd:2.7,w:14,h:11,reach:20,cd:[28,40],buy:0,
  d:'Fast and loyal. Its bite makes foes bleed.',L:15,H:10,hr:4.1,sn:3.2,c:'#8a8f98',dk:'#4e535c',lt:'#cdd2d8',ear:'point',tail:'bushy',eye:'#ffd66a'},
 hawk:{n:'Hawk',hp:30,hpf:12,pow:.42,spd:3.3,w:12,h:10,fly:1,cd:[44,64],buy:300,
  d:'Scouts above you and dives on foes. Foes it marks take 15% more damage from you.'},
 boar:{n:'Boar',hp:90,hpf:24,pow:.55,spd:2.1,w:17,h:13,reach:18,cd:[60,80],buy:500,
  d:'Charges through a line of foes and knocks them flying.',L:17,H:11,hr:4.4,sn:3.6,c:'#5e4636',dk:'#33261c',lt:'#8a6a52',ear:'small',tail:'stub',tusk:1,ridge:1,eye:'#ff9a5a'},
 bear:{n:'Bear',hp:140,hpf:34,pow:.8,spd:1.6,w:19,h:17,reach:26,cd:[56,76],buy:700,
  d:'Slow and tough. Takes 12% of the damage meant for you, and stops arrows.',L:20,H:15,hr:5.2,sn:3.6,c:'#7a5636',dk:'#3e2a1a',lt:'#a8825a',ear:'round',tail:'stub',hump:1,eye:'#ffe0a0'}};
const TB_ORDER=['wolf','hawk','boar','bear'];
/* the beast's state. In co-op every Tamer has their own (kept on the hero), so TMB is always the one of the hero being run;
   `beasts` is the list the host sends, so everyone sees everyone's beast */
const mkTMB=()=>({a:null,down:0,frenzy:0,fmax:0,last:0,warp:0,swapT:0}),TMB1=mkTMB();let beasts=[];
Object.defineProperty(window,'TMB',{get:()=>PLAYERS.length&&pl?pl.tmb||(pl.tmb=mkTMB()):TMB1});
if(typeof SYNC_ARR!=='undefined')SYNC_ARR.push('beasts');
const tsave=()=>{const s=save.tamer||(save.tamer={beast:'wolf',own:['wolf']});if(!Array.isArray(s.own)||!s.own.includes('wolf'))s.own=['wolf'].concat((s.own||[]).filter(k=>k!=='wolf'&&TB_K[k]));if(!TB_K[s.beast]||!s.own.includes(s.beast))s.beast='wolf';return s};
const isTamer=()=>pl&&pl.cls==='tamer'&&!isClient()&&!(typeof duelOn==='function'&&duelOn());// a guest's beast is run by the host
const tst=k=>(pl&&pl.st&&pl.st[k])||0;

/* ---------- the hero: stats, look, weapons ---------- */
const NEWHEROES_T={
 tamer:{base:'knight',name:'Beast Tamer',hp:105,armor:1,dmg:9,spd:2.0,rollCd:54,spCd:420,special:'Call of the Wild',
  desc:'A hooded wanderer with a whip and a loyal wolf. Fight beside your beast, build Bond, and when it is full the beast goes into a frenzy. Find a hawk, a boar and a bear to fight with.',
  weps:['Rope lash','Leather whip','Braided whip','Barbed whip','Wyrmhide whip','Whip of the Wild Hunt'],
  // steel turns tanned leather, red cloth turns forest green, browns and golds stay
  pal:palRule('tam',(h,s,l)=>s<.18?[30,.32,Math.min(.8,l*.78+.04)]:(h>=335||h<20)?[108,Math.min(.5,s*.7),l*.85]:[h,s,l]),
  cape:['#4a3a22','#22180c',6,3],tough:d=>.92-.012*d,
  moves:['Tap attack: three-lash whip combo','Hold attack: a heavy overhead crack','Your beast fights beside you. Hitting what it bites builds Bond; full Bond sends it into a frenzy','{S}: Call of the Wild (lashes all round and sends the beast in; brings it back if it fell)','{H}: change beast'],
  alts:[{id:'tspear',as:'spear',n:'Hunting Spear',d:'Fast, long thrusts with a big lunge. Keep them at arm\'s length.'},
        {id:'tnet',as:'great',n:'Weighted Net',d:'Slow, wide throws: +40% damage, longer reach, foes knocked flying.'}]}};
Object.assign(NEWHEROES,NEWHEROES_T);
{const k='tamer',h=NEWHEROES[k];
 CLS[k]={name:h.name,hp:h.hp,armor:h.armor,dmg:h.dmg,spd:h.spd,rollCd:h.rollCd,spCd:h.spCd,special:h.special,desc:h.desc,weps:h.weps.concat(['Void lash','Bloodbraid whip','Emerald coil whip','Whip of the Sun']),base:h.base};
 RIG[k]={...RIG[h.base]};CAPE[k]=h.cape;if(typeof TOUGH!=='undefined')TOUGH[k]=h.tough;if(typeof MOVES!=='undefined')MOVES[k]=h.moves.map(m=>m);
 if(!save.cls[k])save.cls[k]={cls:k,lvl:1,xp:0,pts:0,ranks:{},wep:0};else if(!save.cls[k].cls)save.cls[k].cls=k;
 ALTW[k]=h.alts.map(a=>({id:a.id,n:a.n,d:a.d}));for(const a of h.alts){AW[a.id]={id:a.id,n:a.n,d:a.d,cls:h.base,as:a.as,hero:k};ALTAS[a.id]=a.as}
 // 'S' for Special: the Knight's Whirlwind is the lash-spin; the toast and the camp name say Call of the Wild
}
/* the Weighted Net: a pole with a woven hoop */
function netArt(g,P){g.fillStyle=C('#6a4a2a');g.fillRect(-.7,-3.6,1.4,15);el(g,0,-3.9,1,1);shape(g,C('#c9a24a'),.6);
  g.save();g.translate(0,15.5);g.strokeStyle=OUT;g.lineWidth=2.2;el(g,0,0,4.6,4.2);g.stroke();g.strokeStyle=C('#a8743a');g.lineWidth=1.1;g.stroke();
  g.strokeStyle=C('#e8d8b0');g.lineWidth=.4;for(let i=-3;i<=3;i+=1.5){g.beginPath();g.moveTo(i,-3.6);g.lineTo(i,3.6);g.moveTo(-4,i*.9);g.lineTo(4,i*.9);g.stroke()}g.restore()}
{const _art=altArt;altArt=function(g,id,P){if(id==='tnet')return netArt(g,P);return _art(g,id,P)}}
/* the whip: a braided handle and a long lash that sways. Each upgrade is a better cord, then a barbed tip, then a glow */
const WHIPT=[['#b89a68','#8a6e44',0],['#8a5a30','#5a3a1c',0],['#6e4426','#3e2410',0],['#4a3020','#241408',1],['#3e5a3a','#1e301c',1],['#2e2a22','#8a6a2a',2]];
const WHIPG=['170,110,255','255,60,70','80,255,140','255,220,120'];
function whip(g,wt){const t=WHIPT[Math.min(5,wt)],ex=wt>5?wt-5:0,sw=Math.sin(tk*.22)*.9,gl=ex?WHIPG[ex-1]:(wt>=5?'255,200,110':null);
  g.fillStyle=C('#5a3c22');g.fillRect(-1,-3.6,2,6.4);g.fillStyle=C('#c9a24a');g.fillRect(-1.2,2,2.4,.9);g.fillRect(-1.2,-3.6,2.4,.8);
  g.lineCap='round';
  const path=()=>{g.beginPath();g.moveTo(0,2.8);g.bezierCurveTo(3.6+sw,6,-3.6-sw,9.6,2+sw,13);g.bezierCurveTo(4.6,15.2,1.2,16.4,2.8+sw*.4,19)};
  g.strokeStyle=OUT;g.lineWidth=2.1;path();g.stroke();g.strokeStyle=C(t[0]);g.lineWidth=1.2;path();g.stroke();g.strokeStyle=C(t[1]);g.lineWidth=.35;path();g.setLineDash([.9,.9]);g.stroke();g.setLineDash([]);
  if(t[2]||ex){g.beginPath();g.moveTo(2.8+sw*.4-1,18.6);g.lineTo(2.8+sw*.4,21.8);g.lineTo(2.8+sw*.4+1,18.6);g.closePath();shape(g,C('#c8ccd4'),.5)}
  else{el(g,2.8+sw*.4,19,.9,.9);shape(g,C(t[1]),.4)}
  if(gl&&!TINT){g.save();g.globalCompositeOperation='lighter';const gr=g.createRadialGradient(2,13,0,2,13,10);gr.addColorStop(0,`rgba(${gl},${.3+Math.sin(tk*.15)*.1})`);gr.addColorStop(1,`rgba(${gl},0)`);g.fillStyle=gr;g.fillRect(-9,3,22,22);g.restore()}}
{const R=RIG.tamer;
 R.torso=function(g,J){inT(g,J,()=>{
   g.beginPath();g.moveTo(-4,1.2);g.lineTo(-4.8,-8);g.quadraticCurveTo(0,-10.2,4.8,-8);g.lineTo(4,1.2);g.closePath();shape(g,lg(g,-4.8,0,4.8,0,'#5a3c22','#8a6038','#6b4a2a'),1);
   if(!TINT){g.strokeStyle=C('#d8c49a');g.lineWidth=.34;g.beginPath();for(let i=0;i<5;i++){g.moveTo(.2,-7+i*1.1);g.lineTo(1.6,-6.4+i*1.1)}g.moveTo(1,-7.2);g.lineTo(1,-2);g.stroke()}
   g.fillStyle=C('#3e2a18');g.fillRect(-4.3,-1.8,8.6,1.7);g.fillStyle=C('#c9a24a');g.fillRect(-.7,-1.9,1.4,1.9);
   // the coiled whip hangs at the hip
   g.lineWidth=2;g.strokeStyle=OUT;for(let i=0;i<3;i++){el(g,-4.4,.2,1.7-i*.4,2.2-i*.55);g.stroke()}g.lineWidth=.9;g.strokeStyle=C('#a8743a');for(let i=0;i<3;i++){el(g,-4.4,.2,1.7-i*.4,2.2-i*.55);g.stroke()}
   // fur mantle across the shoulders
   g.beginPath();g.moveTo(-5.8,-7.4);for(let i=0;i<7;i++){g.lineTo(-5.8+i*1.9+.5,-5.2+(i%2)*1.3)}g.lineTo(5.8,-7.6);g.quadraticCurveTo(0,-11.2,-5.8,-7.4);g.closePath();shape(g,lg(g,0,-10,0,-4.4,'#e0cfa8','#a8845a'),1)})};
 R.head=function(g,J,P){inH(g,J,()=>{
   // face (looks right), then the hood over the top and back
   el(g,1.1,.8,3.4,3.5);shape(g,lg(g,0,-2,0,4,'#e6b888','#cf9a68'),1);
   g.fillStyle=C('#1a120c');g.fillRect(2.4,.1,.9,1);g.fillStyle=C('#b8744e');g.fillRect(2.8,2.2,1.6,.5);
   g.beginPath();g.moveTo(-4.6,3.6);g.quadraticCurveTo(-6.2,-5.2,-.4,-5.6);g.quadraticCurveTo(4.8,-5.8,4.4,-1.4);g.quadraticCurveTo(2.4,-2.9,.5,-2.2);g.quadraticCurveTo(-1.2,.6,-2.6,3.6);g.closePath();shape(g,lg(g,-5,-5,4,3,'#6a8a48','#3e5a30','#2e4424'),1);
   g.beginPath();g.moveTo(-4.8,-3.4);g.lineTo(-7.4,-5.6);g.lineTo(-4.2,-5);g.closePath();shape(g,C('#3e5a30'),.7);
   // a hawk feather tucked in the hood
   g.beginPath();g.moveTo(-1.8,-4.8);g.quadraticCurveTo(-3.4,-8,-1,-9.4);g.quadraticCurveTo(-.4,-7.4,-1.8,-4.8);g.closePath();shape(g,lg(g,-3,-8,0,-5,'#e8d8b0','#9a6a3a'),.6)})};
 R.wpn=function(g,J,P){if(ALTD&&AW[ALTD]&&AW[ALTD].hero==='tamer')return inW(g,J.hF,P.wpn??1.9,()=>altArt(g,ALTD,P));inW(g,J.hF,P.wpn,()=>whip(g,WT|0))}}
// no red plume on a hood
{const _dh=drawHero;drawHero=function(g,p,P,ox,oy){if(!p||p.cls!=='tamer'||!p.plume)return _dh(g,p,P,ox,oy);const pl0=p.plume;p.plume=null;try{return _dh(g,p,P,ox,oy)}finally{p.plume=pl0}}}
// the hero card at camp (the first eight were made by heroes2)
{const k='tamer',c=CLS[k],b=document.createElement('button');b.className='card';const cvs=document.createElement('canvas');cvs.width=300;cvs.height=300;
  const nm=document.createElement('b');nm.textContent=c.name;const ds=document.createElement('span');ds.textContent=c.desc;const sm=document.createElement('small');sm.textContent=`Health ${c.hp}. Special: ${c.special}`;
  b.dataset.k=k;b.append(cvs,nm,ds,sm);b.onclick=()=>{selCls=k;buildHub()};$('cards').append(b);
  prev.push({k,g:cvs.getContext('2d'),pe:{cls:k,x:0,y:0,face:1,state:'normal',t:0,onGround:true,vx:0,vy:0,run:0,runP:0,land:0,jsq:0,cape:mkChain(7,0,-18,3.1),plume:mkChain(4,0,-30,2.3)}})}
{const _dp=drawPreviews;drawPreviews=function(){_dp();const p=prev.find(q=>q.k==='tamer');if(!p||!p.g||p.g.canvas.parentNode.hidden||$('ov').classList.contains('result'))return;try{const g=p.g,b=tsave().beast;g.setTransform(1,0,0,1,0,0);drawBeastAt(g,b,236,TB_K[b].fly?196+Math.sin(tk*.05)*5:252,3.6,-1,{t:tk,ph:tk*.5});
  if(selCls==='tamer'){const c=document.querySelector('#ov.camp .cbig');if(c){const g2=c.getContext('2d');g2.clearRect(0,0,300,300);g2.drawImage(g.canvas,0,0,300,300)}}}catch(e){}}}
/* a few skills in the old tree (the Web shows instead, but ranks and saves expect a tree) */
{const T2=(id,n,d,m,ap)=>({id,n,d,m,ap});
 TREE.tamer=[
  {n:'Whip',c:'#e0b060',s:[T2('ta_lash','Sharp Lash','+15% damage per rank.',3,(s,r)=>{s.dmg+=.15*r}),T2('ta_crit','Crack','+8% critical chance per rank.',2,(s,r)=>{s.crit+=.08*r})]},
  {n:'Pelt',c:'#a8c080',s:[T2('ta_hide','Thick Pelt','+2 armour per rank.',3,(s,r)=>{s.armor+=2*r}),T2('ta_vit','Hardy','+12 maximum health per rank.',3,(s,r)=>{s.hp+=12*r})]},
  {n:'Bond',c:'#ffd070',s:[T2('ta_fang','Fang and Claw','Your beast deals +20% damage per rank.',3,(s,r)=>{s.fangX=(s.fangX||1)+.2*r}),T2('ta_bond','Pack Bond','Bond fills 20% faster per rank.',3,(s,r)=>{s.bondX=(s.bondX||1)+.2*r}),T2('ta_frenzy','Long Frenzy','Frenzy lasts 2 seconds longer per rank.',2,(s,r)=>{s.frenzyT=(s.frenzyT||8)+2*r})]}];
 for(const br of TREE.tamer)for(const n of br.s)T2AP[n.id]=n.ap}
/* boons of its own: one Rare and one Legendary */
{const L=[{id:'ta_pack',n:'Pack Bond',t:'class',c:'tamer',r:'r',d:'Bond fills 40% faster, and your beast deals 15% more damage.',st:s=>{s.bondX=(s.bondX||1)+.4;s.fangX=(s.fangX||1)+.15}},
  {id:'ta_alpha',n:'Alpha of the Deep',t:'class',c:'tamer',r:'l',d:'Your beast deals 50% more damage and has 50% more health, frenzy lasts 4 seconds longer, and you deal 15% more damage.',st:s=>{s.fangX=(s.fangX||1)+.5;s.beastHp=(s.beastHp||1)+.5;s.frenzyT=(s.frenzyT||8)+4;s.dmg+=.15}}];
 CARDS.push(...L);for(const c of L)CARD[c.id]=c}

/* ---------- the beast ---------- */
const beastDead=a=>!a||a.state==='dead';
const bpow=a=>{const K=TB_K[a.kind];return(8+5*depth+WDMG[pl.wep]*.5)*K.pow*(tst('fangX')||1)*(TMB.frenzy>0?1.6:1)};
/* its health grows with the floor and with your skills and boons, for a beast that has lived since floor 1 too */
const beastMax=k=>Math.round((TB_K[k].hp+TB_K[k].hpf*(depth-1))*(tst('beastHp')||1));
function mkBeast(kind,x,y){const K=TB_K[kind];
  const a={beast:1,kind,x,y,px:x,py:y,w:K.w,h:K.h,vx:0,vy:0,face:pl?pl.face:1,onGround:false,state:'normal',t:0,run:0,runP:0,land:0,jsq:0,cd:30,inv:40,id:++uid,lost:0,wait:0,stuck:0,leap:0,near:1e9,ign:0,drop:1,fl:0,sicN:0,sicT:0,busy:0,hit:null,ch:0,hv:0};
  a.max=a.hp=beastMax(kind);if(K.fly){a.vx=0;a.vy=0}
  burst(x+a.w/2,y+a.h/2,'#ffe9a0',18,{sp:2.2,glow:1,g:-.03,life:26});rings.push({x:x+a.w/2,y:y+a.h/2,r:26,t:0,c:'255,230,160'});return a}
function beastSpot(){const x=typeof allySpot==='function'?allySpot():pl.x;return x}
function spawnBeast(frac=1){const a=mkBeast(pl.bk,beastSpot(),pl.y-4);a.hp=Math.max(1,Math.round(a.max*frac));TMB.a=a;a.px=a.x;a.py=a.y;sfx('bell')}
function bondAdd(n){const p=pl;if(!p||TMB.frenzy>0||beastDead(TMB.a))return;p.bond=Math.min(100,(p.bond||0)+n*(tst('bondX')||1));TMB.last=tk;
  if(p.bond>=(tst('alpha')?70:100))startFrenzy();
  else if(p.bond>12&&isMine(p)&&!tsave().bt){const s=tsave();s.bt=1;saveGame();toast('Your Bond is growing','Hit the foe your '+TB_K[TMB.a.kind].n.toLowerCase()+' is fighting to fill it. When it is full, your beast goes into a Frenzy: '+(tst('frenzyT')||8)+' seconds of faster, harder hits')}}
function startFrenzy(){const p=pl;TMB.fmax=TMB.frenzy=Math.round(60*(tst('frenzyT')||8));p.bond=100;sfx('roar',TMB.a.x);flashW=6;doShake(5);
  const a=TMB.a;burst(a.x+a.w/2,a.y+a.h/2,'#ff7a4a',34,{sp:3.2,glow:1,g:-.04,life:34});rings.push({x:a.x+a.w/2,y:a.y+a.h/2,r:56,t:0,c:'255,120,70'});num(a.x+a.w/2,a.y-14,'Frenzy','#ff9a5a',1.3);toast('Frenzy!','Your '+TB_K[a.kind].n.toLowerCase()+' is wild with the bond')}
function hurtBeast(a,d,fromX){if(a.inv>0||beastDead(a))return false;d=Math.max(1,Math.round(d));a.hp-=d;a.inv=36;a.fl=6;num(a.x+a.w/2,a.y-4,d,'#ffb070',.9);burst(a.x+a.w/2,a.y+a.h/2,'#6a0e16',8,{sp:2});sfx('hit',a.x);
  a.vx=Math.sign(a.x+a.w/2-fromX||1)*1.4;if(!TB_K[a.kind].fly)a.vy=-1.4;if(a.state!=='atk'&&a.state!=='charge'&&a.state!=='dive'){a.state='hurt';a.t=0}
  if(a.hp<=0){a.hp=0;a.state='dead';a.t=0;a.vy=-2.4;burst(a.x+a.w/2,a.y+a.h/2,'#b3192c',24,{sp:2.8,life:40});sfx('kill',a.x);
    TMB.down=tk+Math.round(60*18/(tst('recallX')||1));toast('Your '+TB_K[a.kind].n.toLowerCase()+' has fallen','It will return in '+Math.round(18/(tst('recallX')||1))+' seconds. '+kpress('S')+' calls it back now.');TMB.frenzy=0;if(pl)pl.bond=0}return true}
function beastHurtTick(a){if(a.inv>0||beastDead(a))return;const box={x:a.x-4,y:a.y-2,w:a.w+8,h:a.h+4};
  for(const e of enemies){if(e.dead||e.sleep||e.hide||!e.aggro||e.stun>0||(e.alpha??1)<.5)continue;if(/^(walk|rest|intro|roar|phase|sunk|emerge|crouch|kneel|rise|appear|mv)$|W$|^(wind|draw|swell)/.test(e.st||'walk'))continue;if(ET[e.k].dmg<=0)continue;
    if(ov(box,e)){hurtBeast(a,e.dmg*.55,e.x+e.w/2);return}}
  for(const p of proj){if(p.own||p.dead||!ov(p,a))continue;if(hurtBeast(a,(p.d||8)*(a.kind==='bear'?.5:1),p.x)&&p.k!=='wave'&&p.k!=='hook')p.dead=1;return}}
/* a hit from the beast: damage, bond, kind-specific rider */
function beastStrike(a,e,mult,kb,o){const sic=a.sicN>0;let m=mult*(sic?1.8:1);const d=Math.max(1,Math.round(bpow(a)*m*rf(.9,1.1)));
  const r=damageEnemy(e,d,a.face||1,kb*(sic?1.3:1),Object.assign({small:!o||!o.big,beast:1},o||{}));
  if(r!=='blocked'&&!e.dead){if(sic){e.stun=Math.max(e.stun||0,ET[e.k].isBoss?20:60)}
    if(a.kind==='wolf'||tst('rend'))addStatus(e,'bleed',a.kind==='wolf'&&TMB.frenzy>0?2:1);
    if(a.kind==='hawk')e.hawk=tk+60*6}
  if(r!=='blocked'){if(tst('bloodbond')&&pl.hp<pl.max&&tk%2===0){pl.hp=Math.min(pl.max,pl.hp+1);hudKey=''}}return r}
function beastTarget(a){const ax=a.x+a.w/2,ay=a.y+a.h/2,K=TB_K[a.kind],sic=a.sicT>tk;let best=null,bd=1e9;
  for(const e of enemies){if(e.dead||e.sleep||e.hide||(e.alpha??1)<.4||e.k==='dummy'||e.k==='spar')continue;const dx=e.x+e.w/2-ax,dy=e.y+e.h/2-ay;
    if(Math.abs(dx)>(sic?440:K.fly?330:250)||Math.abs(dy)>(K.fly?240:sic?130:90)||!K.fly&&Math.abs(e.y+e.h-a.y-a.h)>=44)continue;/* no standing under a foe it can't reach */if(!sic&&!e.aggro&&Math.abs(e.x-pl.x)>180)continue;
    const d=Math.abs(dx)+Math.abs(dy)*1.5;if(d<bd){bd=d;best=e}}return best}
function beastWarp(a){burst(a.x+a.w/2,a.y+a.h/2,'#ffe9a0',12,{sp:1.6,glow:1,life:20});a.x=beastSpot();a.y=pl.y-4;a.vx=a.vy=0;a.lost=0;a.wait=0;a.stuck=0;a.ign=0;a.near=1e9;a.inv=Math.max(a.inv,40);a.state='normal';a.t=0;a.px=a.x;a.py=a.y;
  burst(a.x+a.w/2,a.y+a.h/2,'#ffe9a0',14,{sp:2,glow:1,life:22});sfx('blink',a.x)}
const bFree=(x,y)=>!solid(Math.floor(x/TS),Math.floor(y/TS));
/* ground beasts and the hawk think in different ways */
function updBeast(a){
  a.px=a.x;a.py=a.y;a.t++;a.runP=a.run;for(const k of['inv','cd','land','jsq','fl'])if(a[k]>0)a[k]--;
  if(a.state!=='dead'){const m=beastMax(a.kind);if(m!==a.max){a.hp=Math.max(1,Math.round(a.hp*m/a.max));a.max=m}}
  const K=TB_K[a.kind],fr=TMB.frenzy>0,idle=bi||(typeof HOL!=='undefined'&&HOL&&HOL.intro)||pl.state==='dead'||mode!=='play';
  if(a.sicT<=tk&&a.sicN)a.sicN=0;
  const dxp=Math.abs(pl.x-a.x),dyp=Math.abs((pl.y+pl.h)-(a.y+a.h));
  if(a.state==='dead'){a.vx*=.9;if(!K.fly){a.vy=Math.min(a.vy+.32,6.2);moveEnt(a)}else{a.vy=Math.min(a.vy+.3,5);a.y+=a.vy;if(!bFree(a.x+a.w/2,a.y+a.h)){a.y-=a.vy;a.vy=0}a.x+=a.vx}if(a.t>70)TMB.a=null;return}
  if(a.state==='hurt'&&a.t>=10){a.state='normal';a.t=0}
  const spdM=(fr?1.3:1)*(a.sicT>tk?1.35:1);
  if(K.fly)return updHawk(a,K,fr,idle,spdM,dxp,dyp);
  const grav=()=>{const vy=a.vy,wasG=a.onGround;a.vy=Math.min(a.vy+.32,6.2);moveEnt(a);if(!wasG&&a.onGround&&vy>2.6){a.land=7;burst(a.x+a.w/2,a.y+a.h,'#6b6478',4,{sp:1,up:.3,g:.05,life:14})}if(a.onGround)a.run+=Math.abs(a.vx)*.2};
  // lost: out of a pit, from far behind
  {const tx=Math.floor((a.x+a.w/2)/TS),ty=Math.floor((a.y+a.h-4)/TS),pit=a.y>LH*TS||tAt(tx,ty)===3||a.y+a.h>=(LH-2)*TS,inWall=solid(tx,Math.floor((a.y+a.h/2)/TS));
    a.lost=pit||inWall||dxp>340||dyp>150?(a.lost||0)+1:0;if(a.wait>0)a.wait--;if(a.ign>0)a.ign--;
    const apart=dxp>56||dyp>44;if(!apart||a.state!=='normal'||a.busy){a.stuck=0;a.near=1e9}else{const d=dxp+dyp;if(d<a.near-5){a.near=d;a.stuck=0}else if(!(a.vx*(pl.x-a.x)>0&&Math.abs(a.vx)>1))a.stuck=(a.stuck||0)+1}
    if(pl.onGround&&pl.state!=='dead'&&(pit&&a.lost>12||dxp>540||a.lost>60||a.wait>40&&apart&&!a.busy||a.stuck>55)){beastWarp(a)}}
  let T=idle||a.ign>0?null:beastTarget(a);a.far=a.sicT<=tk&&(dxp>230||a.far&&dxp>120);if(T&&a.sicT<=tk&&(a.far||dxp>170&&Math.abs(T.x-pl.x)>dxp-40))T=null;/* you have gone on: it runs after you */a.busy=T?1:0;
  if(T&&a.wait>30){a.ign=150;a.wait=0}
  if(a.state==='normal'){
    if(!T){if(idle)a.vx=appr(a.vx,0,.3);else{const tx=pl.x-pl.face*(a.kind==='bear'?26:34),dx=tx-a.x,close=dxp<50&&dyp<30;if(Math.abs(dx)>12){allyGo(a,Math.sign(dx),Math.min(Math.max(K.spd*spdM,pl.st.spd*1.15),.9+Math.abs(dx)*.025),close);if(close)a.wait=0}else{a.vx=appr(a.vx,0,.3);a.face=pl.face}}}
    else{const dx=T.x+T.w/2-(a.x+a.w/2),ad=Math.abs(dx),dir=Math.sign(dx)||a.face,vgap=Math.abs(T.y+T.h-(a.y+a.h));
      if(a.kind==='boar'&&a.cd<=0&&ad>46&&ad<260&&vgap<40&&a.onGround){a.state='charge';a.t=0;a.face=dir;a.hit=new Set();sfx('roar',a.x)}
      else if(ad>T.w/2+K.reach*.6){allyGo(a,dir,K.spd*spdM)}
      else{a.vx=appr(a.vx,0,.4);a.face=dir;if(a.cd<=0&&vgap<44){a.state='atk';a.t=0;a.hit=new Set()}}}}
  else if(a.state==='atk'){const w=a.kind==='bear'?16:a.kind==='boar'?10:8,rest=a.kind==='bear'?16:12;a.vx=appr(a.vx,a.t===w?a.face*(a.kind==='wolf'?2.6:1.2):0,.5);
    if(a.t===w){const R=K.reach+(a.kind==='bear'?10:6),hb={x:a.face>0?a.x+a.w-5:a.x+5-R,y:a.y-10,w:R,h:a.h+12};let hit=0;
      for(const e of enemies)if(!e.dead&&!e.sleep&&!e.hide&&ov(hb,e)){const r=beastStrike(a,e,a.kind==='bear'?1.25:1,a.kind==='bear'?3.2:1.4,{big:a.kind==='bear'});if(r!=='blocked'){hit=1;bondAdd(2.5)}if(a.sicN>0&&hit)a.sicN--}
      sfx(a.kind==='bear'?'smash':'swing',a.x);if(hit){hitstop(1);if(a.kind==='bear')doShake(3)}burst(a.x+a.w/2+a.face*K.reach*.7,a.y+4,'#fff3c0',4,{sp:1.4,glow:1,life:10})}
    if(a.t>=w+rest){a.state='normal';a.t=0;a.cd=Math.round(ri(K.cd[0],K.cd[1])*(fr?.55:1)*(a.sicT>tk?.4:1))}}
  else if(a.state==='charge'){const W=12;
    if(a.t<W){a.vx=appr(a.vx,0,.5)}
    else{a.vx=a.face*5.6*(fr?1.2:1);if(a.t%3===0)burst(a.x+a.w/2-a.face*8,a.y+a.h,'#8a7a66',2,{sp:1,up:.4,g:.05,life:12});
      const hb={x:a.x-2,y:a.y-6,w:a.w+4,h:a.h+8};
      for(const e of enemies)if(!e.dead&&!e.sleep&&!e.hide&&!a.hit.has(e)&&ov(hb,e)){a.hit.add(e);const r=beastStrike(a,e,1.5,3.6,{big:1});if(r!=='blocked'){bondAdd(2.5);doShake(3);sfx('smash',a.x);hitstop(1);burst(e.x+e.w/2,e.y+e.h/2,'#fff3c0',10,{sp:2.4,glow:1,life:16});if(a.sicN>0)a.sicN--}}
      if(a.t>=W+26||a.hw){a.state='normal';a.t=0;a.vx*=.3;a.cd=Math.round(ri(K.cd[0],K.cd[1])*(fr?.55:1)*(a.sicT>tk?.4:1))}}}
  else if(a.state==='hurt')a.vx*=.85;
  grav();beastHurtTick(a)}
function updHawk(a,K,fr,idle,spdM,dxp,dyp){
  const cx=a.x+a.w/2,cy=a.y+a.h/2,sp=K.spd*spdM;a.run+=.4;
  const mv=(vx,vy)=>{const nx=a.x+vx,ny=a.y+vy;if(bFree(nx+(vx>0?a.w:0),a.y+a.h/2)&&bFree(nx+a.w/2,a.y+a.h/2))a.x=nx;else a.vx=0;if(bFree(a.x+a.w/2,ny+(vy>0?a.h:0))&&ny>8&&ny<(LH-3)*TS)a.y=ny;else a.vy=0};
  const hx=pl.x+5+Math.sin(tk*.03)*34-pl.face*8,hy=pl.y-34+Math.sin(tk*.07)*5;
  if(dxp>520||dyp>260){beastWarp(a);return}
  const T=idle?null:beastTarget(a);a.busy=T?1:0;
  if(a.state==='normal'||a.state==='hurt'){
    a.vx=appr(a.vx,clamp((hx-cx)*.06,-sp,sp),.25);a.vy=appr(a.vy,clamp((hy-cy)*.06,-sp,sp),.25);if(Math.abs(a.vx)>.3)a.face=Math.sign(a.vx);mv(a.vx,a.vy);
    if(a.state==='hurt'&&a.t>=10){a.state='normal';a.t=0}
    if(T&&a.state==='normal'&&a.cd<=0){a.state='dive';a.t=0;a.hit=new Set();a.tid=T.id;a.tx=T.x+T.w/2;a.ty=T.y+T.h*.45;a.face=Math.sign(a.tx-cx)||a.face;sfx('swoop',a.x)}}
  else if(a.state==='dive'){
    if(a.t<12){a.vx=appr(a.vx,-a.face*1.2,.3);a.vy=appr(a.vy,-1.6,.3);mv(a.vx,a.vy)}
    else{const T2=enemies.find(q=>!q.dead&&q.id===a.tid);const tx=T2?T2.x+T2.w/2:a.tx,ty=T2?T2.y+T2.h*.45:a.ty,dx=tx-cx,dy=ty-cy,d=Math.hypot(dx,dy)||1,v=5.8*(fr?1.2:1);a.vx=dx/d*v;a.vy=dy/d*v;a.face=Math.sign(dx)||a.face;mv(a.vx,a.vy);
      if(a.t%2===0)burst(cx,cy,'#e8d8b0',1,{sp:.6,g:0,life:10});
      const hb={x:a.x-3,y:a.y-3,w:a.w+6,h:a.h+6};let hit=0;
      for(const e of enemies)if(!e.dead&&!e.sleep&&!e.hide&&!a.hit.has(e)&&ov(hb,e)){a.hit.add(e);const r=beastStrike(a,e,1.5,1.2,{});if(r!=='blocked'){hit=1;bondAdd(2.5);burst(e.x+e.w/2,e.y+e.h/2,'#e8d8b0',8,{sp:2,glow:1,life:14});if(a.sicN>0)a.sicN--}}
      if(hit)hitstop(1);
      if(hit||a.t>46||d<5||a.hit.size){a.state='rise';a.t=0;a.vy=-3.2;a.vx=-a.face*1.6}}}
  else if(a.state==='rise'){mv(a.vx,a.vy);a.vx*=.96;a.vy=appr(a.vy,-1,.08);if(a.t>=16){a.state='normal';a.t=0;a.cd=Math.round(ri(K.cd[0],K.cd[1])*(fr?.55:1)*(a.sicT>tk?.4:1))}}
  beastHurtTick(a)}
/* ---------- drawing the beasts ---------- */
const bE=(g,x,y,rx,ry,r=0)=>{g.beginPath();g.ellipse(x,y,rx,ry,r,0,6.283)};
function quad(g,K,P){const L=K.L,H=K.H,bodyY=-H*.8-(P.bob||0),mv=P.mv;
  const leg=(x,ph,col,hind)=>{const sw=Math.sin(ph)*L*.16*mv,lift=Math.max(0,Math.cos(ph))*2.6*mv;limb(g,[[x,bodyY+H*.1],[x+sw*.5+(hind?-.8:.8),-H*.38],[x+sw,-lift]],K.hump?4.2:K.H*.2,col)};
  const f=P.fr?1:0;
  leg(-L*.3,P.ph+Math.PI,K.dk,1);leg(L*.28,P.ph,K.dk,0);
  // tail
  g.save();g.translate(-L*.46,bodyY-H*.08);const wag=Math.sin(P.t*(f?.5:.12))*(K.tail==='bushy'?.35:.2);
  if(K.tail==='bushy'){g.rotate(.5+wag);g.beginPath();g.moveTo(0,-1.6);g.quadraticCurveTo(-4,-4,-8,-1.4);g.quadraticCurveTo(-4,1.6,0,1.6);g.closePath();shape(g,lg(g,0,0,-8,0,K.c,K.dk),.9)}
  else{g.rotate(.3+wag);g.beginPath();g.moveTo(0,-1);g.lineTo(-3,-1.8+wag);g.lineTo(0,1);g.closePath();shape(g,K.dk,.7)}g.restore();
  // body
  bE(g,0,bodyY,L*.5,H*.4);shape(g,lg(g,0,bodyY-H*.4,0,bodyY+H*.4,K.c,K.dk),1);
  if(K.hump){bE(g,L*.18,bodyY-H*.22,L*.3,H*.34);shape(g,lg(g,0,bodyY-H*.6,0,bodyY,K.c,K.c),.8)}
  bE(g,0,bodyY+H*.2,L*.34,H*.17);g.fillStyle=C(K.lt);g.fill();
  if(K.ridge){for(let i=0;i<6;i++){const x=-L*.36+i*L*.13;g.beginPath();g.moveTo(x-1.4,bodyY-H*.32);g.lineTo(x,bodyY-H*.58-(i%2)*.8);g.lineTo(x+1.4,bodyY-H*.32);g.closePath();shape(g,K.dk,.6)}}
  leg(-L*.26,P.ph,K.c,1);leg(L*.34,P.ph+Math.PI,K.c,0);
  // head
  g.save();g.translate(L*.46+P.hx,bodyY-H*.1+P.hy);g.rotate(P.hr);
  if(K.ear==='point'){for(const[ex,r]of[[-1.2,-.1],[.7,.2]]){g.beginPath();g.moveTo(ex-1.6,-K.hr*.5);g.lineTo(ex-.4,-K.hr*1.45);g.lineTo(ex+1.6,-K.hr*.55);g.closePath();shape(g,K.dk,.7)}}
  else{for(const ex of[-1.6,.8]){bE(g,ex,-K.hr*.85,K.ear==='round'?1.9:1.2,K.ear==='round'?1.9:1.2);shape(g,K.dk,.7)}}
  // lower jaw, then skull, snout
  g.save();g.translate(K.hr*.4,K.hr*.45);g.rotate(P.jaw);bE(g,K.sn*.55,0,K.sn*.8,K.hr*.22);shape(g,K.lt,.6);g.restore();
  bE(g,0,0,K.hr,K.hr*.88);shape(g,lg(g,0,-K.hr,0,K.hr,K.c,K.dk),.9);
  bE(g,K.hr*.72,K.hr*.18,K.sn,K.hr*.42);shape(g,lg(g,0,-K.hr*.3,0,K.hr*.6,K.c,K.lt),.8);
  g.fillStyle=C('#120d0a');g.beginPath();g.arc(K.hr*.72+K.sn*.82,K.hr*.04,.8,0,6.283);g.fill();
  if(K.tusk){g.fillStyle=C('#f0e6cc');for(const dx of[0,1.8]){g.beginPath();g.moveTo(K.hr*.7+dx,K.hr*.45);g.lineTo(K.hr*.7+dx+.5,K.hr*.45-3);g.lineTo(K.hr*.7+dx+1.2,K.hr*.5);g.closePath();g.fill()}}
  g.fillStyle=f&&!TINT?'#ff4a2a':C(K.eye);g.fillRect(K.hr*.32,-K.hr*.28,1.5,1.2);
  if(f&&!TINT){g.save();g.globalCompositeOperation='lighter';const gr=g.createRadialGradient(K.hr*.4,-K.hr*.2,0,K.hr*.4,-K.hr*.2,5);gr.addColorStop(0,'rgba(255,90,40,.7)');gr.addColorStop(1,'rgba(255,90,40,0)');g.fillStyle=gr;g.fillRect(-5,-8,12,12);g.restore()}
  g.restore()}
/* the whip's trail in render.js: a thin leather lash as long as the blow really reaches, and a crack at its end */
const whipOut=p=>p.cls==='tamer'&&!AW[p.alt];
function lashTrail(g,cx,cy,R,a0,a1,q,al){const gl=pl.wep>5?WHIPG[Math.min(3,pl.wep-6)]:'240,206,150';g.save();
  const P=(a,r)=>[cx+Math.sin(a)*r,cy+Math.cos(a)*r],n=14;
  for(const[r,w,c,o]of[[R-4,5,'214,170,110',.16],[R-1,2.4,'60,36,18',.75],[R-1,1.4,gl,1]]){g.lineCap=w>4?'butt':'round';for(let i=0;i<n;i++){const f=(i+1)/n,A=P(lerp(a0,a1,i/n),r-(1-f)*6),B=P(lerp(a0,a1,f),r-(1-f-1/n)*6);g.strokeStyle=`rgba(${c},${o*f*al})`;g.lineWidth=w*(.3+.7*f);g.beginPath();g.moveTo(...A);g.lineTo(...B);g.stroke()}}
  if(q>.55){const[x,y]=P(a1,R-1),k=(1-al*.4)*5.5;g.globalCompositeOperation='lighter';g.strokeStyle=`rgba(255,240,200,${.9*al})`;g.lineWidth=.9;g.beginPath();for(let i=0;i<5;i++){const a=i*1.257+.4;g.moveTo(x+Math.cos(a)*1.4,y+Math.sin(a)*1.4);g.lineTo(x+Math.cos(a)*k,y+Math.sin(a)*k)}g.stroke()}
  g.restore()}
function lashRing(g,t){g.lineCap='round';for(const[c,w]of[['60,36,18',2.6],['226,184,122',1.5]])for(let i=0;i<2;i++)for(let j=0;j<8;j++){const a=t*.5+i*3.14+j*.3;g.strokeStyle=`rgba(${c},${.12+.1*j})`;g.lineWidth=w*(.4+.075*j);g.beginPath();g.ellipse(0,Math.sin(a+t*.2)*1.5,33,11,0,a,a+.32);g.stroke()}}
/* the hawk: a fan of long feathers at the tip of each wing, a row of covers over them, a barred tail and a hooked beak */
function hawkArt(g,P){const fl=P.dive?0:Math.sin(P.ph*.9),up=P.dive?.35:fl*.95,c='#9a6a42',md='#74492a',dk='#452b18',lt='#efe0bc',gold='#e8b040';
  // a wing: long feathers fan from the wrist, short ones run back along the arm. `up` 1 is raised, -1 pressed down (the same wing, squashed and turned over)
  const wing=far=>{const v=P.dive?.8:up<0?up*.6-.22:.22+up*.78;g.save();g.translate(far?1.2:-.4,-1.4);g.scale(1,v*(far?.86:1));const wx=P.dive?-2:1,wy=-5;
    const fe=(x,y,a,l,w,col)=>{g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(0,-w*.5);g.quadraticCurveTo(l*.7,-w*.75,l,0);g.quadraticCurveTo(l*.6,w*.8,0,w*.5);g.closePath();shape(g,col,.45);g.restore()};
    const a0=P.dive?-2.95:-2.6,a1=P.dive?-2.6:far?-1.6:-1.42;
    for(let i=0;i<4;i++){const f=i/4;fe(wx*f-.6,wy*f,lerp(a0,a1,f*.5),5.4+f*1.4,2.3,far?dk:md)}
    for(let i=0;i<6;i++){const f=i/5;fe(wx,wy,lerp(a0,a1,f),7.2+f*2.6,1.9,far?'#33200f':i%2?dk:'#573721')}
    g.beginPath();g.moveTo(1.8,.4);g.quadraticCurveTo(wx+1.4,wy*.5,wx+1.2,wy-.6);g.quadraticCurveTo(wx-1.6,wy+.4,-2.6,.8);g.closePath();shape(g,far?md:lg(g,0,wy,0,1,c,md),.6);
    if(!far){g.strokeStyle=C(lt);g.lineWidth=.35;g.globalAlpha*=.7;g.beginPath();g.moveTo(-1.6,.1);g.lineTo(wx-.6,wy+.6);g.stroke()}
    g.restore()};
  const tilt=P.dive?.55:.1;g.save();g.rotate(tilt*.4);wing(1);g.save();g.rotate(tilt*.6);
  for(const r of[-.22,.2,0]){g.save();g.translate(-3.6,.2);g.rotate(r+(P.dive?0:fl*.08));g.beginPath();g.moveTo(0,-1);g.lineTo(-7,-1.3);g.lineTo(-7.6,0);g.lineTo(-7,1.3);g.lineTo(0,1);g.closePath();shape(g,r?dk:md,.5);g.fillStyle=C(lt);g.globalAlpha*=.55;g.fillRect(-6.2,-1.1,.7,2.2);g.fillRect(-4.4,-1,.6,2);g.restore()}
  bE(g,.3,.1,5,2.7);shape(g,lg(g,0,-2.8,0,2.8,c,lt),.8);g.strokeStyle=C(md);g.lineWidth=.45;g.beginPath();for(const[x,y]of[[0,1],[1.7,1.3],[3,.7],[1,1.9],[-1.4,1.4]]){g.moveTo(x-.5,y);g.lineTo(x,y+.6);g.lineTo(x+.5,y)}g.stroke();
  g.strokeStyle=C(gold);g.lineWidth=.8;g.beginPath();for(const x of[-.8,.8]){if(P.dive){g.moveTo(x+1,2.2);g.lineTo(x+3,4);g.lineTo(x+4.3,3.6);g.moveTo(x+3,4);g.lineTo(x+3.6,5)}else{g.moveTo(x,2.4);g.lineTo(x-.8,3.8);g.lineTo(x-2,3.7)}}g.stroke();
  g.save();g.translate(4.6,-1.7);g.rotate(-tilt*.6);bE(g,0,0,2.3,2.1);shape(g,lg(g,0,-2,0,2,c,lt),.7);g.beginPath();g.moveTo(1.7,-1);g.quadraticCurveTo(4.3,-.9,4,1.7);g.quadraticCurveTo(3,.7,1.8,.8);g.closePath();shape(g,gold,.5);
  g.strokeStyle=C(dk);g.lineWidth=.6;g.beginPath();g.moveTo(-.2,-1.2);g.lineTo(2,-.7);g.stroke();g.fillStyle=P.fr&&!TINT?'#ff4a2a':C('#ffd860');g.fillRect(.5,-.8,1.1,1);g.fillStyle=C('#120d0a');g.fillRect(.95,-.7,.55,.8);g.restore();
  g.restore();wing(0);g.restore()}
/* one beast at (x,y) (feet, or the centre for the hawk): used in the world, at camp and in the hero card */
function drawBeastAt(g,kind,x,y,s,face,o={}){const K=TB_K[kind];if(!K)return;const t=o.t||0;
  g.save();g.translate(x,y);g.scale(s*face,s);
  const P={t,ph:o.ph!=null?o.ph:t*.04,mv:o.mv||0,bob:o.mv?Math.abs(Math.sin(o.ph||0))*.8:Math.sin(t*.07)*.35,hx:0,hy:0,hr:0,jaw:.05,fr:o.fr,dive:o.dive};
  if(o.q){P.hx=-1.6*o.q;P.hy=1.2*o.q;P.hr=-.1*o.q;P.jaw=.1+.5*o.q;P.bob-=1.2*o.q}
  if(o.s){P.hx=3.2*o.s;P.hy=-.4;P.hr=.12*o.s;P.jaw=.75*o.s}
  if(o.hd)P.hy=2.4,P.hr=.34;
  if(o.fl&&!TINT)TINT='#ffffff';
  try{if(K.fly){g.translate(0,0);hawkArt(g,P)}else quad(g,K,P)}finally{if(o.fl)TINT=null}
  g.restore()}
function drawBeast(g,a,al){const K=TB_K[a.kind],x=lerp(a.px,a.x,al)+a.w/2,y=lerp(a.py,a.y,al)+a.h;if(x<cam.x-50||x>cam.x+VW+50)return;
  const dead=a.state==='dead',fr=a.fz>0&&!dead,o={t:tk+a.id*7,fr,fl:a.fl>0};
  if(a.inv>0&&!dead&&(tk>>2)%2&&a.fl<=0&&a.t>6)g.globalAlpha=.6;
  g.save();if(dead){g.globalAlpha=Math.max(0,1-a.t/70);}
  if(K.fly){const cy=y-a.h/2,dive=a.state==='dive'&&a.t>=12;o.ph=a.run;o.dive=dive;
    if(!dead){g.save();g.globalAlpha*=.25;g.fillStyle='#000';let gy=cy;for(let i=0;i<14&&bFree(x,gy);i++)gy+=TS;g.beginPath();g.ellipse(x,gy,5,1.4,0,0,6.283);g.fill();g.restore()}
    g.save();g.translate(x,cy);if(dive)g.rotate(Math.atan2(a.vy,Math.abs(a.vx))*(a.face>0?1:-1)*.8);if(a.state==='hurt')g.rotate(.3*a.face);if(dead)g.rotate(Math.min(1.4,a.t/20)*a.face);drawBeastAt(g,a.kind,0,0,1,a.face,o);g.restore()}
  else{const mv=Math.abs(a.vx)>.3&&a.onGround;o.mv=mv?Math.min(1,Math.abs(a.vx)/2.2):0;o.ph=a.run*(mv?1.6:1);
    let rot=0,sq=1,sx=1,dx=0;
    if(a.state==='atk'){const w=a.kind==='bear'?16:a.kind==='boar'?10:8;if(a.t<w)o.q=a.t/w;else o.s=Math.max(0,1-(a.t-w)/10)}
    else if(a.state==='charge'){o.hd=1;if(a.t<12){o.q=a.t/12;dx=-a.face*.12*a.t}else{rot=.06*a.face;o.mv=1;o.ph=a.t*.9}}
    else if(a.state==='hurt'){rot=-.1*a.face;dx=-a.face}
    else if(dead){rot=Math.min(1,a.t/16)*1.3*a.face}
    if(!a.onGround){sq=1+Math.min(.1,Math.abs(a.vy)*.02)}else if(a.land>0){sq=1-.1*a.land/7;sx=1+.1*a.land/7}
    g.save();g.translate(x+dx,y);g.rotate(rot);g.scale(sx,sq);drawBeastAt(g,a.kind,0,0,1,a.face,o);g.restore();
    if(!dead){g.save();g.globalAlpha*=.3;g.fillStyle='#000';g.beginPath();g.ellipse(x,y,K.L*.5,1.6,0,0,6.283);g.fill();g.restore()}}
  if(fr){g.save();g.globalCompositeOperation='lighter';const cy=y-a.h/2,r=Math.max(a.w,a.h)*1.3,gr=g.createRadialGradient(x,cy,0,x,cy,r);gr.addColorStop(0,'rgba(255,110,50,.28)');gr.addColorStop(1,'rgba(255,110,50,0)');g.fillStyle=gr;g.fillRect(x-r,cy-r,r*2,r*2);g.restore()}
  g.restore();
  if(!dead){const w=Math.max(16,a.w+4),by=y-a.h-(K.fly?10:7);g.fillStyle='rgba(7,5,10,.8)';g.fillRect(x-w/2-.8,by-.8,w+1.6,3);g.fillStyle=a.hp/a.max<.3?'#d84a3a':'#e8b060';g.fillRect(x-w/2,by,w*Math.max(0,a.hp/a.max),1.4)}
  g.globalAlpha=1}

/* ---------- special, switching, finding ---------- */
{const _ss=startSpecial;startSpecial=function(){_ss.apply(this,arguments);if(isTamer())callWild()}}
function callWild(){const p=pl;TMB.last=tk;
  if(beastDead(TMB.a)&&(!TMB.a||TMB.a.state==='dead')){// the call brings it back at once
    if(TMB.a&&TMB.a.state==='dead')TMB.a=null;TMB.down=0;spawnBeast(.6);toast('Called back','Your '+TB_K[pl.bk].n.toLowerCase()+' answers');return}
  const a=TMB.a;a.sicN=3;a.sicT=tk+60*5;a.cd=0;a.ign=0;if(a.state==='normal'||a.state==='hurt'){a.state='normal'}
  sfx('roar',p.x);rings.push({x:p.x+5,y:p.y+12,r:50,t:0,c:'255,200,120'});rings.push({x:a.x+a.w/2,y:a.y+a.h/2,r:34,t:0,c:'255,160,80'});burst(a.x+a.w/2,a.y+a.h/2,'#ffcf7a',16,{sp:2.4,glow:1,life:22});bondAdd(8)}
function switchBeast(){const s=tsave(),own=TB_ORDER.filter(k=>s.own.includes(k));
  if(own.length<2){toast('Only the wolf at your side','Slay a boss, or buy one at camp');sfx('deny');return}
  if(tk<TMB.swapT){sfx('deny');return}const i=own.indexOf(pl.bk),k=own[(i+1)%own.length];TMB.swapT=tk+90;
  pl.bk=k;s.beast=k;saveGame();if(TMB.a&&TMB.a.state!=='dead'){burst(TMB.a.x+TMB.a.w/2,TMB.a.y+TMB.a.h/2,'#ffe9a0',16,{sp:2,glow:1,life:22});}TMB.a=null;TMB.frenzy=0;pl.bond=Math.round((pl.bond||0)*.5);TMB.down=tk+50;
  toast(TB_K[k].n,TB_K[k].d);sfx('hex',pl.x)}
{const _h=hire;hire=function(){if(isTamer()&&!(typeof nearGrave==='function'&&nearGrave())&&mode==='play'&&pl.state!=='dead'&&!bi){switchBeast();return}return _h.apply(this,arguments)}}
{const i=ACTIONS.findIndex(a=>a[0]==='H');if(i>=0&&!/Tamer/.test(ACTIONS[i][1]))ACTIONS[i][1]=ACTIONS[i][1].replace(/\)$/,'; Tamer: change beast)')}
function tameFind(){const s=tsave(),k=TB_ORDER.find(q=>!s.own.includes(q));if(!k)return false;s.own.push(k);s.beast=k;pl.bk=k;saveGame();TMB.a=null;TMB.frenzy=0;TMB.down=tk+40;
  toast('A wild '+TB_K[k].n.toLowerCase()+' takes to you',TB_K[k].d+' '+kpress('H')+' changes beast.');sfx('legend');flashW=5;return true}
{const _k=killEnemy;killEnemy=function(e){const was=e.dead;_k.apply(this,arguments);if(!was&&e.dead&&isTamer()&&ET[e.k]&&ET[e.k].isBoss&&e.k!=='dummy'&&!(typeof training!=='undefined'&&training)){const p=pl;setTimeout(()=>{const o=pl;try{if(PLAYERS.length)pl=p;if(!pl||!isTamer()||mode!=='play')return;const L=pl.inp&&pl.inp.src==='net'&&NET.peers.get(pl.lid);if(L)netSend(L,{t:'tame'});else tameFind()}catch(_){}finally{pl=o}},900)}}}
MPH.tame=()=>{if(isClient()&&pl&&pl.cls==='tamer')tameFind()};// found by an online guest: it belongs in the guest's own save
/* ---------- the tick ---------- */
{const _np=newPlayer;newPlayer=function(cls){const p=_np(cls);if(cls==='tamer'){p.bk=tsave().beast;p.bond=0}return p}}
RUNKEEP.push('bk','bond');
{const _sr=startRun;startRun=function(){TMB.a=null;TMB.down=0;TMB.frenzy=0;TMB.last=0;TMB.swapT=0;return _sr.apply(this,arguments)}}
{const _er=endRun;endRun=function(){TMB.a=null;TMB.frenzy=0;return _er.apply(this,arguments)}}
{const _gl=genLevel;genLevel=function(){const r=_gl.apply(this,arguments);eachP(()=>{if(TMB.a&&TMB.a.state!=='dead'){TMB.warp=1;TMB.a.hp=Math.min(TMB.a.max,TMB.a.hp+Math.round(TMB.a.max*.4))}});return r}}
{const _hp=hurtPlayer;hurtPlayer=function(d,fromX,trap){if(isTamer()&&TMB.a&&TMB.a.kind==='bear'&&TMB.a.state!=='dead'&&Math.abs(TMB.a.x-pl.x)<170&&d>0)d=Math.max(1,Math.round(d*.88));return _hp.call(this,d,fromX,trap)}}
{const _de=damageEnemy;damageEnemy=function(e,d,dir,kb,o={}){const T=isTamer()&&!o.beast&&!o.dot&&!o.env&&!o.zone;
  if(T){if(TMB.frenzy>0)d=Math.round(d*1.1);if(e.hawk>tk)d=Math.round(d*1.15)}
  const r=_de.call(this,e,d,dir,kb,o);
  if(r!=='blocked'&&isTamer()&&!beastDead(TMB.a)){if(o.beast)e.bt=tk;else if(T)bondAdd(e.bt&&tk-e.bt<90?4.5:1.5)}
  return r}}
function tamerTick(){
  if(!pl||mode!=='play'||paused||titleOn||stop>0||!isTamer())return;
  const a=TMB.a;
  if(!a){if(tk>=TMB.down&&pl.state!=='dead'&&pl.onGround){if(!TB_K[pl.bk])pl.bk=tsave().beast;spawnBeast(1)}}
  else{if(a.kind!==pl.bk){TMB.a=null;TMB.down=tk}else{if(TMB.warp){TMB.warp=0;beastWarp(a)}updBeast(a)}}
  // bond runs down in a frenzy and fades when nothing is fought
  if(TMB.frenzy>0){TMB.frenzy--;pl.bond=Math.max(0,100*TMB.frenzy/(TMB.fmax||1));if(TMB.frenzy===0){pl.bond=0;toast('Frenzy over')}}
  else if(pl.bond>0&&tk-TMB.last>360)pl.bond=Math.max(0,pl.bond-.06);
  pl.fz=Math.ceil(TMB.frenzy/60);pl.fq=TMB.frenzy>0?Math.round(20*TMB.frenzy/(TMB.fmax||1))/20:0;pl.bdn=beastDead(TMB.a)?Math.max(0,Math.ceil((TMB.down-tk)/60)):0;// for the guest's own screen
  if(TMB.a){TMB.a.fz=pl.fz;TMB.a.pid=pl.pid;beasts.push(TMB.a)}}
{const _t=tick;tick=function(){const r=_t.apply(this,arguments);if(!isClient()&&!paused&&stop<=0){beasts=[];eachP(tamerTick)}return r}}
/* the beast's lines in the corner list (company.js): [words, how full, colour] */
function beastRows(){if(!pl||pl.cls!=='tamer'||duelOn())return[];const on=PLAYERS.length>0,a=on?beasts.find(q=>q.pid===pl.pid):TMB.a,K=TB_K[a?a.kind:pl.bk];if(!K)return[];
  if(beastDead(a)){const s=pl.bdn||0,t=18/(tst('recallX')||1);return[[s?`${K.n} comes back in ${s} s`:`${K.n} is on its way`,1-s/t,'#8a8478']]}
  const f=pl.fz>0,q=(pl.bond||0)/(tst('alpha')?70:100);return[[K.n,a.hp/a.max,a.hp<a.max*.3?'#e06060':'#e8b060'],[f?`Frenzy, ${pl.fz} s`:`Bond, ${Math.min(100,Math.floor(q*100))}%`,f?pl.fq:q,f?'#ff7a3c':'#c9a24a']]}
{const _f=drawIntroFx;drawIntroFx=function(g){const r=_f(g);if(mode==='camp')return r;if(PLAYERS.length)for(const a of beasts)drawBeast(g,a,0);
  if(!pl||pl.cls!=='tamer'||duelOn())return r;const a=PLAYERS.length?null:TMB.a;if(a)drawBeast(g,a,0);
  // the Bond bar over the hero's head, and the hawk's marks over foes
  const p=pl;if(p.state!=='dead'&&mode==='play'){const b=p.bond||0,w=26,x=p.x+5-w/2,y=p.y-11;
    const fz=p.fz>0;if(b>0.5||fz){g.save();g.fillStyle='rgba(7,5,10,.75)';g.fillRect(x-.8,y-.8,w+1.6,3.6);g.font='600 5.4px "Alegreya Sans",sans-serif';g.textAlign='center';g.lineWidth=1.8;g.strokeStyle='rgba(7,5,10,.85)';{const t=fz?'Frenzy':'Bond';g.strokeText(t,p.x+5,y-2.4);g.fillStyle='#ffe0a8';g.fillText(t,p.x+5,y-2.4)}g.fillStyle=fz?`rgb(255,${110+Math.sin(tk*.4)*40|0},60)`:'#e8b060';g.fillRect(x,y,w*Math.min(1,b/100),2);
      if(fz){g.globalCompositeOperation='lighter';g.fillStyle='rgba(255,120,60,.25)';g.fillRect(x-2,y-2,w+4,6)}g.restore()}}
  for(const e of enemies){if(e.dead||!(e.hawk>tk)||e.hide||e.sleep)continue;const x=e.x+e.w/2,y=e.y-9+Math.sin(tk*.12)*1.2;g.save();g.fillStyle='#ff6a5a';g.beginPath();g.moveTo(x,y+2.6);g.lineTo(x-2.4,y);g.lineTo(x,y-2.6);g.lineTo(x+2.4,y);g.closePath();g.fill();g.restore()}
  return r}}
/* the hand-off: a touch Use button and the hotbar slot show for H when there is more than one beast */
const tamerH=()=>pl&&pl.cls==='tamer'&&!duelOn()&&tsave().own.length>1;

/* ---------- camp: pick the companion ---------- */
function tamerCamp(){const hero=document.querySelector('#hub .chero');if(!hero||selCls!=='tamer'||hero.querySelector('.tcomp'))return;
  const s=tsave(),box=cEl('div','tcomp');box.append(cEl('h4','','Companion'));const row=cEl('div','tcrow');
  for(const k of TB_ORDER){const K=TB_K[k],own=s.own.includes(k),b=cEl('button','tcbtn'+(s.beast===k?' sel':'')+(own?'':' lock'));
    const cv=cEl('canvas');cv.width=96;cv.height=60;cv.style.cssText='width:48px;height:30px';const g=cv.getContext('2d');drawBeastAt(g,k,48,K.fly?26:52,2.2,1,{t:20});if(!own){g.globalCompositeOperation='source-atop';g.fillStyle='rgba(10,10,16,.6)';g.fillRect(0,0,96,60)}
    const nm=cEl('b','',K.n),sm=cEl('small','',own?(s.beast===k?'With you':'Choose'):'Tame '+K.buy+' gold');b.append(cv,nm,sm);b.title=K.d+(own?'':' Also found by slaying a boss.');b.setAttribute('aria-label',K.n+'. '+K.d);
    b.onclick=()=>{if(own){s.beast=k;saveGame();buildHub();return}if(save.gold<K.buy){sfx('deny');toast('Not enough gold',K.buy+' gold to tame a '+K.n.toLowerCase());return}save.gold-=K.buy;s.own.push(k);s.beast=k;saveGame();sfx('coin');buildHub()};row.append(b)}
  box.append(row,cEl('p','tcnote',TB_K[s.beast].d));
  const anchor=hero.querySelector('.ckit');if(anchor)anchor.after(box);else hero.append(box)}
{const _bh=buildHub;buildHub=function(){const r=_bh.apply(this,arguments);try{tamerCamp()}catch(e){}return r}}
{const st=document.createElement('style');st.textContent=`.tcomp{margin:8px 0 2px}.tcomp h4{margin:0 0 4px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--acc,#c9a24a)}
.tcrow{display:flex;gap:6px;flex-wrap:wrap}.tcbtn{display:flex;flex-direction:column;align-items:center;gap:1px;min-width:62px;min-height:44px;padding:4px 6px;background:rgba(22,26,34,.85);border:1px solid #3a4150;border-radius:6px;color:#e8dcc0;cursor:pointer;font:inherit}
.tcbtn.sel{border-color:var(--acc,#c9a24a);box-shadow:0 0 0 1px var(--acc,#c9a24a) inset}.tcbtn.lock b{opacity:.7}.tcbtn small{font-size:11px;opacity:.85}.tcnote{margin:5px 0 0;font-size:12px;opacity:.85;max-width:300px}`;document.head.append(st)}

/* ---------- the Endless Web: skills about the beast and the bond ---------- */
Object.assign(SIG,{
 fang:{b:.1,p:v=>`your beast deals ${wpc(v)} more damage`,f:(s,v)=>{s.fangX=(s.fangX||1)+wsc(v,3)}},
 bondX:{b:.06,p:v=>`Bond fills ${wpc(v)} faster`,f:(s,v)=>{s.bondX=(s.bondX||1)+wsc(v,2)}},
 frenzy:{b:1,int:1,p:v=>`Frenzy lasts ${wn(v,'second','seconds')} longer`,f:(s,v)=>{s.frenzyT=(s.frenzyT||8)+Math.round(wsc(v,12))}},
 hide:{b:.12,p:v=>`your beast has ${wpc(v)} more health`,f:(s,v)=>{s.beastHp=(s.beastHp||1)+wsc(v,3)}},
 recall:{b:.1,p:v=>`a fallen beast returns ${wpc(v)} sooner`,f:(s,v)=>{s.recallX=(s.recallX||1)+wsc(v,3)}}});
Object.assign(UNL,{
 rend:['Rending Fangs','Every bite from your beast makes foes bleed.',s=>{s.rend=1}],
 bloodbond:['Blood Bond','When your beast hits a foe, you heal a little.',s=>{s.bloodbond=1}],
 alpha:['Alpha','Frenzy begins at 70% Bond instead of full.',s=>{s.alpha=1}]});
WEBC.tamer={t:[['Whip','#e0a860','dmg,crit,spDmg','dmg:.02,crit:.01'],['Pelt','#a8c080','armor,hp,taken','armor:1,hp:6'],['Wild','#7fd08a','spd,rollCd,life','spd:.015,life:1'],['Fang','#e06a5a','fang,crit,dmg','fang:.1,dmg:.01'],['Bond','#ffd070','bondX,frenzy,spCd','bondX:.06,spCd:.02'],['Lair','#c0a0e8','hide,recall,flaskX','hide:.1,recall:.08']],
  u:['rend','bloodbond','alpha'],
  a:['Feral','Loyal','Snarling','Patient','Wild','Pack-bound'],n:['Lash','Pelt','Trail','Fang','Bond','Lair'],
  k:[['Feral Pact','Your beast deals 60% more damage and has 40% more health, but you deal 15% less',s=>{s.fangX=(s.fangX||1)+.6;s.beastHp=(s.beastHp||1)+.4;s.dmg-=.15}],
     ['Lone Hunter','+30% damage and +20 health, but your beast has 35% less health',s=>{s.dmg+=.3;s.hp+=20;s.beastHp=Math.max(.3,(s.beastHp||1)-.35)}],
     ['Endless Frenzy','Frenzy lasts 5 seconds longer and Bond fills 30% faster, but you take 10% more damage',s=>{s.frenzyT=(s.frenzyT||8)+5;s.bondX=(s.bondX||1)+.3;s.taken*=1.1}],
     ['Quick Recall','A fallen beast returns in half the time and Call of the Wild recharges 15% faster, but 10% less damage',s=>{s.recallX=(s.recallX||1)+1;s.spCd*=.85;s.dmg-=.1}]]};
/* the hotbar slot for H reads Beast for the tamer (necro2.js sets the others) */
{const _l=HOT[3][1];HOT[3][1]=()=>pl&&pl.cls==='tamer'?'Beast':_l()}

/* ---------- two small marks in the world ---------- */
/* Rogue: a purple point on a foe's back while you stand behind it, close enough to stab.
   Knight family: after a parry that met nothing, a shield by your feet fills up until you can parry again. */
{const _f=drawIntroFx;drawIntroFx=function(g){const r=_f(g),p=pl;if(!p||mode!=='play'||p.state==='dead')return r;
  if(fam(p)==='rogue'){const cx=p.x+5;for(const e of enemies){if(e.dead||e.sleep||e.hide||(e.alpha??1)<.5)continue;const d=e.x+e.w/2-cx;if(Math.abs(d)>e.w/2+56||Math.sign(d)!==e.face||e.y>p.y+p.h||e.y+e.h<p.y)continue;
    const x=e.x+e.w/2-e.face*(e.w/2+3),y=e.y+e.h*.45;g.save();g.beginPath();g.moveTo(x+e.face*3,y);g.lineTo(x-e.face*3,y-3.5);g.lineTo(x-e.face*1,y);g.lineTo(x-e.face*3,y+3.5);g.closePath();g.lineWidth=1.6;g.lineJoin='round';g.strokeStyle='#07050a';g.stroke();g.fillStyle='#dcc4ff';g.fill();g.restore()}}
  if(fam(p)==='knight'&&p.pcd>0){const x=p.x+5,y=p.y+p.h+3,q=clamp(1-p.pcd/FEEL.parryCd,0,1),sh=()=>{g.beginPath();g.moveTo(x-4,y);g.lineTo(x+4,y);g.lineTo(x+4,y+4);g.lineTo(x,y+9);g.lineTo(x-4,y+4);g.closePath()};
    g.save();sh();g.fillStyle='rgba(7,5,10,.85)';g.fill();g.save();g.clip();g.fillStyle='#d8b060';g.fillRect(x-4,y+9*(1-q),8,9*q);g.restore();sh();g.strokeStyle='#f2eadc';g.lineWidth=.8;g.stroke();g.restore()}
  return r}}
