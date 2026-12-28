/* Deepdelve: five player ideas (December 2026).
   - Library floors (floor 8, the Silent Library, and the Abyss's Hollow Library): breaking floors are stacked books.
   - The library bosses are bookworms: the Archivist becomes THE BOOKWORM, and the Scribe of Endings a worm of ink
     and pages. Same moves, new bodies (a head and a tail of books that follow its path).
   - Swinging blades on every floor (not only the Gatehouse): one or two where the ceiling is high enough.
   - A skill bar on 1 2 3 4 (keyboard): Special, Flask, Swap weapon, Hireling, with cooldowns; it can be clicked. */
const isLibrary=()=>depth===8||(typeof inAbyss==='function'&&inAbyss()&&typeof ABYF==='function'&&ABYF(depth)&&/Library/.test(ABYF(depth).n));
/* ---------- book floors ---------- */
const BOOKC=['#7a2e22','#2c4a66','#6b5a24','#4a2a5c','#28553a','#7a5530','#5c2430','#3a3a5a'];
{const _dc=drawCrumble;drawCrumble=function(g,c,al){if(!isLibrary())return _dc(g,c,al);
  const x=c.tx*TS,y=c.ty*TS,j=c.st===1?Math.sin((tk+al)*2.1)*Math.min(1.2,c.t/14):0,dy=c.st===1?c.t/30*1.5:0;
  g.save();g.translate(x+j,y+dy);g.fillStyle='#120d0a';g.fillRect(-.4,-1.4,TS+.8,12.6);
  for(let i=0;i<2;i++){const by=-1+i*5.5,bw=TS-(i?1.5:0),bx=i?1:0,col=BOOKC[(c.tx*3+c.ty+i)%BOOKC.length];
    g.fillStyle=col;g.fillRect(bx,by,bw,5);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(bx,by,bw,1);
    g.fillStyle='#e6d9b8';g.fillRect(bx+bw-3,by+1,2.4,3);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(bx+2,by+1.6,.6,2);g.fillRect(bx+5,by+1.6,.6,2)}
  g.fillStyle='#3b2a1a';g.fillRect(0,10,TS,1.2);
  if(c.st===1){g.strokeStyle='rgba(255,230,180,.5)';g.lineWidth=.5;g.beginPath();g.moveTo(TS*.3,-1);g.lineTo(TS*.5,4);g.lineTo(TS*.4,10);g.stroke()}
  g.restore()}}
/* ---------- the bookworm ---------- */
function drawBookworm(g,e,al,ink){
  const F=c=>TINT||c,ox=lerp(e.px,e.x,al)+e.w/2,oy=lerp(e.py,e.y,al)+e.h,hx=e.x+e.w/2,hy=e.y+e.h*.42;
  const T=e._wtr||(e._wtr=[]);if(!T.length||Math.hypot(T[0][0]-hx,T[0][1]-hy)>2.5){T.unshift([hx,hy]);if(T.length>70)T.length=70}
  const n=8;for(let i=n;i>=1;i--){const k=i*5;let px,py;if(T[k]){px=T[k][0];py=T[k][1]}else{px=hx-e.face*i*9;py=hy+4}
    const sx=px-ox,sy=py-oy+Math.sin(tk*.12+i*.9)*2,sc=1.15-i*.055;g.save();g.translate(sx,sy);g.rotate(Math.sin(tk*.07+i*1.3)*.3);
    const col=ink?(i%2?'#1e2a24':'#2c3a30'):BOOKC[i%BOOKC.length];g.fillStyle=F('#120d0a');g.fillRect(-10*sc,-7*sc,20*sc,14*sc);
    g.fillStyle=F(col);g.fillRect(-9*sc,-6*sc,18*sc,12*sc);g.fillStyle=F(ink?'#b8e6c0':'#e6d9b8');g.fillRect(-8*sc,-6*sc,16*sc,2.2*sc);
    g.fillStyle=F('rgba(255,220,150,.55)');g.fillRect(-9*sc,-1*sc,18*sc,.9*sc);g.restore()}
  g.save();g.translate(0,-e.h*.58);g.scale(e.face,1);const open=e.st&&/W$/.test(e.st)?.35:Math.max(0,Math.sin(tk*.08))*.12;
  g.fillStyle=F('#120d0a');g.beginPath();g.ellipse(0,0,15,13,0,0,6.283);g.fill();
  g.fillStyle=F(ink?'#3a5a44':'#c8b07c');g.beginPath();g.ellipse(0,0,14,12,0,0,6.283);g.fill();
  g.fillStyle=F(ink?'#2a4232':'#a88e5c');for(let r=-8;r<=8;r+=4){g.fillRect(-12,r,24,1.2)}
  g.fillStyle=F('#2a1a10');g.save();g.translate(12,4);g.rotate(open);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(9,-2,11,-8);g.lineTo(8,-1);g.closePath();g.fill();g.restore();
  g.save();g.translate(12,6);g.rotate(-open);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(9,2,11,8);g.lineTo(8,1);g.closePath();g.fill();g.restore();
  g.strokeStyle=F('#d8b860');g.lineWidth=1.1;g.beginPath();g.arc(5,-3,3.6,0,6.283);g.stroke();g.beginPath();g.arc(-3,-3,3.6,0,6.283);g.stroke();g.beginPath();g.moveTo(1.4,-3);g.lineTo(.6,-3);g.stroke();
  const glow=`rgba(${e.k==='archiv'?'255,205,110':'150,255,170'},${.7+Math.sin(tk*.2)*.3})`;g.fillStyle=TINT||glow;g.beginPath();g.arc(5,-3,1.6,0,6.283);g.arc(-3,-3,1.6,0,6.283);g.fill();
  g.restore()}
{const pa=DRAW.archiv;DRAW.archiv=function(g,e,al){if(e.k!=='archiv')return pa?pa(g,e,al):undefined;drawBookworm(g,e,al,false)}}
if(DRAW.scribe){const ps=DRAW.scribe;DRAW.scribe=function(g,e,al){if(e.k!=='scribe')return ps(g,e,al);drawBookworm(g,e,al,true)}}
{for(const B of BOSSES){if(B.k==='archiv'){B.name='THE BOOKWORM';B.title='Eater of Every Last Page'}if(B.k==='scribe'){B.name='THE INK WORM';B.title='Writes Your Name in the Last Book'}}
  if(typeof DB!=='undefined'&&DB.archiv){Object.assign(DB.archiv,{name:'THE BOOKWORM',title:'Eater of Every Last Page',page:'Lord of the Silent Library. It ate every book down here, and it is still hungry.'})}
  if(typeof ABOSS!=='undefined')for(const B of ABOSS)if(B.k==='scribe'){B.name='THE INK WORM'}
  for(const c of BOSSBOONS)if(c.boss==='THE ARCHIVIST')c.boss='THE BOOKWORM'}
/* ---------- swinging blades on every floor ---------- */
{const _gl=genLevel;genLevel=function(){const r=_gl.apply(this,arguments);try{if(depth>1&&!(typeof training!=='undefined'&&training)&&!(typeof RUSH!=='undefined'&&RUSH)&&!(typeof DUEL!=='undefined'&&DUEL&&DUEL.on)){seeded('xblades'+depth,addBlades);if(typeof fixChests==='function')fixChests()}}catch(e){}return r}}
function addBlades(){const arena=(typeof ARN!=='undefined'&&ARN&&ARN.l)?Math.floor(ARN.l/TS)-6:LW-50,want=1+(Math.random()<.5?1:0);let n=0;
  for(let tries=0;tries<300&&n<want;tries++){const x=ri(34,Math.max(35,arena-8));
    if(typeof HOL!=='undefined'&&HOL&&x*TS>HOL.l-4*TS&&x*TS<HOL.r+4*TS)continue;/* the secret boss's hall stays clear */
    if(gnd[x]<0||gnd[x]-ceil[x]<8||MINI&&Math.abs(x-MINI.a)<13)continue;let flat=true;for(let i=-3;i<=3;i++)if(gnd[x+i]!==gnd[x])flat=false;if(!flat)continue;if(!bladeFree(x))continue;
    if(hazards.some(h=>Math.abs(h.x-x*TS)<14*TS))continue;if(chests.some(c=>Math.abs(c.x-x*TS)<5*TS))continue;
    if(typeof MER!=='undefined'&&MER&&Math.abs(MER.x-x*TS)<8*TS)continue;if(typeof SEC!=='undefined'&&SEC.some(S=>x>=S.a-3&&x<=S.a+10))continue;
    if(door&&Math.abs(door.x-x*TS)<10*TS)continue;if(typeof EVS!=='undefined'&&EVS.some(E=>Math.abs(E.x-x*TS)<7*TS))continue;if(typeof RACK!=='undefined'&&RACK&&Math.abs(RACK.x-x*TS)<6*TS)continue;
    const py=(ceil[x]+1)*TS,len=gnd[x]*TS-py-13;hazards.push({k:'blade',x:x*TS+8,y:py,len,per:Math.round(ri(130,165)*BLADE_SLOW),ph:ri(0,160),amp:rf(.9,1.05),a:0,pa:0,hit:0,extra:1});n++}}
/* ---------- the 1 2 3 4 skill bar (keyboard) ---------- */
const HOT=[['S',()=>CLS[pl.cls].special],['F',()=>'Flask'],['W',()=>'Swap'],['H',()=>'Rally']];
{const fr=document.getElementById('hud');if(fr&&!document.getElementById('hotbar')){const hb=document.createElement('div');hb.id='hotbar';hb.hidden=true;
  HOT.forEach(([a],i)=>{const b=document.createElement('button');b.className='hk';b.dataset.a=a;b.innerHTML=`<i class="hkcd"></i><b>${i+1}</b><span></span>`;b.tabIndex=-1;
    b.addEventListener('pointerdown',ev=>{ev.preventDefault();ev.stopPropagation();press(a);setTimeout(()=>{held[a]=false},90)});hb.append(b)});fr.append(hb)}}
/* number keys 1-4 act as the bar while playing (they still pick boons on the boon screen) */
addEventListener('keydown',ev=>{if(!pl||mode!=='play'||paused||ev.repeat)return;if(typeof picking!=='undefined'&&picking)return;if(typeof shopOpen!=='undefined'&&shopOpen)return;
  if(ev.target&&/INPUT|TEXTAREA/.test(ev.target.tagName))return;const i='1234'.indexOf(ev.key);if(i<0)return;const a=HOT[i][0];press(a);setTimeout(()=>{held[a]=false},90)},true);
{const _t=tick;tick=function(){const r=_t.apply(this,arguments);try{const hb=document.getElementById('hotbar');if(!hb)return r;
  const show=!!(pl&&mode==='play'&&inputMode==='kb'&&!(typeof training!=='undefined'&&training&&false)&&SET.hotbar!==false);if(hb.hidden===show)hb.hidden=!show;if(!show||tk%4)return r;
  const p=pl,B=hb.children;
  const st=[[p.scd>0?p.scd/p.st.spCd:0,p.scd>0],[p.pot>0?0:1,p.pot<1],[0,!(p.wpns&&p.wpns.length>1)],[0,!((typeof nearGrave==='function'&&nearGrave())||(p.cls==='necro'&&p.soul&&tk>=(p.soulCd||0))||(typeof tamerH==='function'&&tamerH()))]];
  for(let i=0;i<4;i++){const b=B[i],[cd,off]=st[i];const lab=HOT[i][1]()+(i===0&&p.scd>0?' '+(p.scd/60).toFixed(1)+'s':'');b.classList.toggle('rdy',i===0&&!off);
    if(b.lastChild.textContent!==lab)b.lastChild.textContent=lab;b.firstChild.style.height=(cd*100).toFixed(0)+'%';b.classList.toggle('off',!!off)}}catch(e){}return r}}
/* the Bestiary and boss names follow, and the relic */
for(const r of Object.values(RELIC))if(r.n==='Heart of the Scribe of Endings')r.n='Heart of the Ink Worm';
{const f=s=>s.replace('Scribe of Endings','Ink Worm').replace('SCRIBE OF ENDINGS','INK WORM').replace('Archivist','Bookworm');for(const k of['archiv','scribe']){const d=DB[k];if(d)for(const t of['say','third'])if(d[t])d[t]=d[t].map(f)}for(const c of CREDITS)c[0]=f(c[0])}
{for(const[k,n,pg]of[['archiv','The Bookworm','Lord of the Silent Library. It ate every book down here, and it is still hungry.'],['scribe','The Ink Worm',null]]){
  if(typeof ENAME!=='undefined'&&ENAME[k])ENAME[k]=n.replace(/^The /,'the ');
  if(typeof BIDX!=='undefined'&&BIDX.hasOwnProperty(k)){const E=BEAST[BIDX[k]];E[1]=n;if(pg)E[2]=pg}}}
