/* Deepdelve: alternate weapons. Each class can find two weapons that change how it fights.
   You carry two (your own weapon plus one find, or two finds) and swap with G (gamepad LT).
   Finds come from weapon racks (one on most floors; press Down beside it to swap with what's on it) and sometimes chests. */
const ALTW={
 knight:[{id:'great',n:'Greatsword',d:'Slow, enormous swings: +40% damage, longer reach, foes knocked flying.'},
         {id:'spear',n:'War Spear',d:'Fast, long thrusts with a big lunge. Keep them at arm\'s length.'}],
 ranger:[{id:'xbow',n:'Crossbow',d:'Every shot is a full-power bolt that goes through every foe in its way. Slow to reload. Hold attack to keep shooting.'},
         {id:'short',n:'Shortbow',d:'Rapid light arrows with no charging. Tap fast, or hold attack to keep shooting.'}],
 pyro:[{id:'frost',n:'Frost Staff',d:'Ice shards that chill. Three chills freeze a foe solid.'},
       {id:'storm',n:'Storm Staff',d:'Lightning that leaps between up to 4 foes.'}],
 rogue:[{id:'claws',n:'Iron Claws',d:'Quicker slashes, and every hit makes foes bleed.'},
        {id:'knives',n:'Throwing Knives',d:'Throw a fan of knives instead of stabbing.'}],
 cave:[{id:'tusk',n:'Mammoth Tusk',d:'Huge and slow: +40% damage, longer reach, foes knocked flying.'},
       {id:'axe',n:'Stone Axe',d:'Quicker chops that make foes bleed.'}]};
const AW={};for(const c in ALTW)for(const w of ALTW[c])AW[w.id]={...w,cls:c};
const KSW0=KSW.map(s=>({...s})),RSW0=RSW.map(s=>({...s})),CSW0=CSW.map(s=>({...s}));
const wName=(p,id)=>id==='base'?(CLS[p.cls].weps?.[p.wep]||'Your weapon'):AW[id].n;
function applyAlt(p){
  KSW.forEach((s,i)=>Object.assign(s,KSW0[i]));RSW.forEach((s,i)=>Object.assign(s,RSW0[i]));CSW.forEach((s,i)=>Object.assign(s,CSW0[i]));
  const a=p&&p.alt;
  if(a==='great')for(const s of KSW){s.w=Math.round(s.w*1.5)+1;s.r=Math.round(s.r*1.3);s.d*=1.4;s.kb*=1.5;s.reach+=10;s.lunge*=.7}
  if(a==='spear')for(const s of KSW){s.w=Math.max(2,s.w-1);s.d*=.9;s.reach+=20;s.lunge*=1.6}
  if(a==='tusk')for(const s of CSW){s.w=Math.round(s.w*1.35)+1;s.r=Math.round(s.r*1.25);s.d*=1.4;s.kb*=1.4;s.reach+=10;s.lunge*=.7}
  if(a==='axe')for(const s of CSW){s.w=Math.max(2,s.w-2);s.r-=3;s.d*=.82;s.kb*=.8}
  if(a==='claws')for(const s of RSW){s.w=Math.max(1,s.w-1);s.r=Math.max(2,s.r-2);s.d*=.85}
}
/* a newer hero's find works like one of the first five's (ALTAS in heroes2.js): ask this, never p.alt, for how a weapon behaves */
const altAs=p=>p.alt&&ALTAS[p.alt]||p.alt;
function equipW(p,i){p.wi=i;p.alt=p.wpns[i]==='base'?null:p.wpns[i];applyAlt(p);restat();hudKey='';wKey=''}
{const _np=newPlayer;newPlayer=function(cls){const p=_np(cls);p.wpns=['base'];p.wi=0;p.alt=null;applyAlt(null);return p}}
/* claws bleed on every hit */
{const _s=stats;stats=function(p){const s=_s(p);if(p.alt==='claws')s.bleed=1;if(p.alt==='axe')s.axe=1;return s}}
/* pressed in the middle of a swing: the swap waits for the swing to end (it used to be lost) */
function swapW(){const p=pl;if(!p||p.wpns.length<2)return;if(p.state!=='normal'){if(p.state!=='dead')p.swQ=tk+90;return}p.swQ=0;equipW(p,1-p.wi);sfx('swap');
  burst(p.x+5,p.y+8,'#e0d8c0',8,{sp:1.4,glow:1,life:14});toast(wName(p,p.wpns[p.wi]),p.alt?AW[p.alt].d:'Back to your own weapon')}
function takeW(id,x,y){const p=pl;let dropped=null;
  if(p.wpns.includes(id))return null;
  /* a find goes into your other hand: what you're holding stays in your hand (players asked for no auto swap) */
  let inHand=false;
  if(p.wpns.length<2){p.wpns.push(id);equipW(p,p.wi)}
  else{const o=1-p.wi;if(p.wpns[o]!=='base'){dropped=p.wpns[o];p.wpns[o]=id;equipW(p,p.wi)}else{dropped=p.wpns[p.wi];p.wpns[p.wi]=id;equipW(p,p.wi);inHand=true}}
  sfx('relic');burst(x,y,'#e0d8c0',18,{sp:2,glow:1,g:-.04,life:30});toast(AW[id].n,AW[id].d+(inHand?'':onTouch()?' Tap Swap to use it.':' '+kpress('W')+' to use it.'));return dropped}
const altOk=(cls,id)=>ALTW[cls][0].id===id||!!(save&&save.altU&&save.altU[id]);
const altFor=p=>ALTW[p.cls].map(w=>w.id).filter(id=>!p.wpns.includes(id)&&altOk(p.cls,id));
/* pickups and chests */
/* A weapon you already carry stays on the floor (it used to be eaten, and players lost it). Playing alone, a find also
   waits for S / Down instead of equipping itself the moment you walk over it. */
const altSolo=()=>!(typeof PLAYERS!=='undefined'&&PLAYERS.length);
{const _g=grab;grab=function(it){if(it.k==='altw'){const p=pl;
  if(p.wpns.includes(it.wid)){it.got=0;it.t=-90;if(tk-(p.dupT||-999)>150){p.dupT=tk;toast('You already carry the '+AW[it.wid].n)}return}
  if(altSolo()&&!it.take){it.got=0;return}
  const d=takeW(it.wid,it.x+5,it.y+5);if(d)pickups.push({x:it.x,y:it.y-4,w:10,h:10,vy:-3,k:'altw',wid:d,t:-40});return}return _g(it)}}
const altNear=()=>altSolo()&&pl&&pickups.find(i=>i.k==='altw'&&!i.got&&i.t>20&&ov(i,pl)&&!pl.wpns.includes(i.wid));
function drawAltPrompt(g){const it=altNear();if(!it||mode!=='play')return;useHint=tk;
  const nm=AW[it.wid].n,t=(onTouch()?'Use':kp('D'))+'  Take '+nm,x=it.x+5,y=it.y-8;
  g.save();g.font='bold 6px Rubik,sans-serif';g.textAlign='center';g.fillStyle='rgba(0,0,0,.7)';g.fillText(t,x+.5,y+.5);g.fillStyle=`rgba(232,208,150,${.6+Math.sin(tk*.12)*.3})`;g.fillText(t,x,y);g.restore()}
{const _oc=openChest;openChest=function(c){const was=c.open;_oc(c);if(was||c.wall||!c.open||!pl)return;const L=altFor(pl);if(L.length&&Math.random()<(c.rich?.22:.07))pickups.push({x:c.x+3,y:c.y-10,w:10,h:10,vy:-3.6,k:'altw',wid:pick(L),t:0})}}
/* weapon racks */
let RACK=null;
function placeRack(){RACK=null;if(typeof training!=='undefined'&&training)return;if(!pl||Math.random()>.7)return;const L=altFor(pl);if(!L.length)return;
  const arena=LW-50;for(let t=0;t<200&&!RACK;t++){const a=ri(Math.round(arena*.15),Math.round(arena*.85)),g=gnd[a];if(g<6)continue;let ok=true;
    for(let c=a-1;c<=a+1;c++)if(gnd[c]!==g||g-ceil[c]<5)ok=false;if(!ok)continue;
    if(MER&&Math.abs(MER.a-a)<12)continue;if(hazards.some(h=>Math.abs(h.x-a*TS)<5*TS))continue;
    RACK={x:a*TS+8,y:g*TS,a,w:pick(L)}}}
{const _gl=genLevel;genLevel=function(){const r=_gl.apply(this,arguments);if(pl)seeded('rack'+depth,placeRack);else RACK=null;return r}}
const rackNear=()=>RACK&&pl&&Math.abs(pl.x+5-RACK.x)<18&&Math.abs(pl.y+pl.h-RACK.y)<16;
/* projectiles of the alternate staffs and knives live in their own list */
let wproj=[];
function altCast(p,a,cr){const d=Math.round(baseDmg()*(cr?1.7:1)*rf(.9,1.1));
  const so=p.cls==='necro'?1:0;
  if(altAs(p)==='frost'){for(const o of[-.09,0,.09])wproj.push({k:'ice',so,x:p.x+5+p.face*10,y:p.y+8,vx:Math.cos(a+o)*6*p.face,vy:Math.sin(a+o)*6,d:Math.round(d*.36),crit:cr,life:60,chill:o===0});sfx('ice')}
  else{wproj.push({k:'spark',so,x:p.x+5+p.face*10,y:p.y+8,vx:Math.cos(a)*7.5*p.face,vy:Math.sin(a)*7.5,d:Math.round(d*.8),crit:cr,life:50});sfx('zap')}}
function throwKnives(p,big){const a=p.aimA||0,n=big?3:2,amb=p.amb>0;p.amb=0;for(let i=0;i<n;i++){const o=(i-(n-1)/2)*.1,cr=amb||Math.random()<p.st.crit;
  wproj.push({k:'knife',x:p.x+5+p.face*8,y:p.y+9,vx:Math.cos(a+o)*7*p.face,vy:Math.sin(a+o)*7,d:Math.round(baseDmg()*(big?.58:.45)*(cr?1.7:1)*(amb?p.st.spDmg:1)*rf(.9,1.1)),crit:cr,life:55,rot:0})}sfx('throw')}
function hitW(e,a,dir){const back=fam(pl)==='rogue'&&e.face===Math.sign(a.vx);
  const r=damageEnemy(e,Math.round(a.d*(back?(pl.st.back||1.75):1)),dir,a.k==='knife'?1.2:.8,{crit:a.crit||back,small:1,ranged:1,back,cold:a.k==='ice'});
  if(back&&r!=='blocked')num(e.x+e.w/2,e.y-34,'Backstab','#c9a2ff',.9);return r}
function chainFrom(e,d,n,seen){const cx=e.x+e.w/2,cy=e.y+e.h/2;let best=null,bd=90;
  for(const q of enemies)if(!q.dead&&!q.hide&&!seen.has(q.id)){const dd=Math.hypot(q.x+q.w/2-cx,q.y+q.h/2-cy);if(dd<bd){bd=dd;best=q}}
  if(!best||n<=0)return;seen.add(best.id);bolts.push({x1:cx,y1:cy,x2:best.x+best.w/2,y2:best.y+best.h/2,t:12,so:pl.cls==='necro'?1:0,seed:Math.random()*99});
  damageEnemy(best,Math.max(1,Math.round(d)),Math.sign(best.x-e.x)||1,.6,{small:1,ranged:1});if(!best.dead&&Math.random()<.35)best.stun=Math.max(best.stun||0,14);
  chainFrom(best,d*.8,n-1,seen)}
let bolts=[];
function updWproj(){
  for(const a of wproj){a.life--;a.x+=a.vx;a.y+=a.vy;if(a.k==='knife'){a.vy+=.08;a.rot+=.6}
    if(a.k==='rock'){rockTick(a);continue}
    if(a.k==='ice'&&tk%2===0)parts.push({x:a.x,y:a.y,vx:0,vy:0,g:0,life:12,max:12,c:a.so?'#e8e0c4':'#bfe8ff',s:.8,glow:1,fric:1});
    if(a.k==='spark')parts.push({x:a.x+rf(-1,1),y:a.y+rf(-1,1),vx:rf(-.4,.4),vy:rf(-.4,.4),g:0,life:8,max:8,c:a.so?'#8dffb0':'#d8c8ff',s:.8,glow:1,fric:.9});
    if(solid(Math.floor(a.x/TS),Math.floor(a.y/TS))||a.life<=0){a.dead=1;burst(a.x,a.y,a.k==='ice'?a.so?'#efe6cc':'#cfeaff':a.k==='spark'?a.so?'#7dff9a':'#c8b8ff':'#c0c4cc',5,{sp:1.2,glow:a.k!=='knife',life:12});continue}
    const box={x:a.x-3,y:a.y-3,w:6,h:6};
    for(const e of enemies)if(!e.dead&&!e.hide&&ov(box,e)){const r=hitW(e,a,Math.sign(a.vx)||1);a.dead=1;
      if(r!=='blocked'){if(a.k==='ice'&&a.chill)addStatus(e,'chill',1);if(a.k==='knife'&&pl.st.bleed)addStatus(e,'bleed',1);
        if(a.k==='spark'){const seen=new Set([e.id]);chainFrom(e,a.d*.8,3,seen);rings.push({x:a.x,y:a.y,r:14,t:0,c:a.so?'125,255,154':'200,180,255'});doShake(2)}}
      break}
    if(!a.dead)for(const c of chests)if(!c.open&&ov(box,c)){openChest(c);a.dead=1;break}}
  wproj=wproj.filter(a=>!a.dead);for(const b of bolts)b.t--;bolts=bolts.filter(b=>b.t>0)}
/* ---------- hooks into the attack code ---------- */
{const _ra=rogueAttack;rogueAttack=function(p,dir){if(p.alt!=='knives')return _ra(p,dir);
  const seq=rogueCombo(p),sw=curRSW(p),end=sw.w+sw.a+sw.r;
  if(p.t<sw.w)p.vx*=.6;else if(p.t===sw.w){const ma=aimFor(p);if(ma!==null)p.aimA=clamp(ma,-1.1,1.1);else p.aimA=autoAim(p,300);throwKnives(p,sw.big);p.vx=-p.face*.8}
  else if(p.t<end){p.vx*=.8;if(p.ab&&p.ci<seq.length-1&&p.t>=sw.w+sw.a)startAttack(p.ci+1)}else p.state='normal'}}
{const _t=tick;tick=function(){
  const sw=pressed.has('W'),pd=pressed.has('D')&&!pressed.has('J');if(pl&&pl.swQ)pressed.delete('A');const r=_t();
  if(!pl||mode!=='play'||paused||titleOn||(typeof shopOpen!=='undefined'&&shopOpen))return r;
  if(sw)swapW();
  eachP(p=>{if(!p.swQ)return;if(tk>p.swQ||p.state==='dead')p.swQ=0;else if(p.state==='normal')swapW();else p.ab=0});
  if(RACK&&RACK.w&&rackNear()&&pd&&pl.state==='normal'){if(pl.wpns.includes(RACK.w)){if(tk-(pl.dupT||-999)>150){pl.dupT=tk;toast('You already carry the '+AW[RACK.w].n)}}else{const d=takeW(RACK.w,RACK.x,RACK.y-12);if(d){RACK.w=d}else RACK.w=null;if(!RACK.w)RACK.empty=1}}
  else if(pd&&pl.state==='normal'&&altSolo()&&!(RACK&&rackNear())){const it=altNear();if(it){it.take=1;it.got=1;grab(it)}}
  if(stop<=0)updWproj();updWKey();return r}}
/* ---------- art ---------- */
let ALTD=null;
{const _dh=drawHero;drawHero=function(g,p,P,ox,oy){ALTD=p===pl?p.alt:null;try{return _dh(g,p,P,ox,oy)}finally{ALTD=null}}}
function altArt(g,id,P){
  switch(id){
    case'great':g.save();g.scale(1.25,1.45);sword(g,18,2.9,false,{...SWT[Math.min(WT,SWT.length-1)],len:19,w:3.1,gw:4.4});g.restore();break;
    case'spear':limb(g,[[0,-12],[0,22]],1.1,'#5a3c20');g.beginPath();g.moveTo(-1.6,21);g.lineTo(0,28);g.lineTo(1.6,21);g.lineTo(0,19.6);g.closePath();shape(g,lg(g,-1.6,0,1.6,0,'#8a909a','#e6ebf2','#7a808a'),.8);g.fillStyle=C('#7a2a30');g.fillRect(-1.2,18.6,2.4,1.2);break;
    case'xbow':crossbow(g,(P.pull||0)>.2?0:1);break;
    case'short':bow(g,5.8,P.pull||0,'#7a5a36',(P.pull||0)>.3);break;
    case'frost':case'storm':{const fr=id==='frost';limb(g,[[0,-9],[0,14]],1.4,fr?'#4a5a6a':'#3a2e4a');
      g.strokeStyle=OUT;g.lineWidth=1.2;g.beginPath();g.moveTo(-2.4,12);g.lineTo(-3,18);g.moveTo(2.4,12);g.lineTo(3,18);g.stroke();g.strokeStyle=C(fr?'#bfe8ff':'#b8a0e8');g.lineWidth=.6;g.stroke();
      const r=2.3+Math.sin(tk*.25)*.25;g.beginPath();if(fr){g.moveTo(0,16.6-r*1.5);g.lineTo(r,16.6);g.lineTo(0,16.6+r*1.5);g.lineTo(-r,16.6);g.closePath()}else g.arc(0,16.6,r,0,6.283);
      g.fillStyle=TINT||(fr?'#dff4ff':'#e8deff');g.fill();
      if(!TINT){g.globalCompositeOperation='lighter';const gl=g.createRadialGradient(0,16.6,0,0,16.6,r*4);gl.addColorStop(0,fr?'rgba(150,210,255,.5)':'rgba(180,150,255,.55)');gl.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gl;g.fillRect(-r*4,16.6-r*4,r*8,r*8);
        if(!fr&&tk%6<3){g.strokeStyle='rgba(230,220,255,.9)';g.lineWidth=.4;g.beginPath();g.moveTo(0,16.6);for(let i=1;i<4;i++)g.lineTo(rf(-4,4),16.6+rf(-4,4));g.stroke()}g.globalCompositeOperation='source-over'}}break;
    case'claws':for(const o of[-1.1,0,1.1]){g.beginPath();g.moveTo(o-.5,0);g.quadraticCurveTo(o+.6,4,o+.2,8.5);g.lineTo(o+.5,0);g.closePath();shape(g,C('#c8ccd4'),.6)}g.fillStyle=C('#3a2e26');g.fillRect(-2,-1.5,4,2);break;
    case'tusk':g.beginPath();g.moveTo(-2.2,-4);g.quadraticCurveTo(-5,12,3.4,23);g.quadraticCurveTo(1.6,11,2.2,-4);g.closePath();shape(g,lg(g,-3,0,3,0,'#a89e84','#f0e6cc','#b8ae94'),1);g.fillStyle=C('#6a4420');g.fillRect(-2.6,-2.4,5,3);break;
    case'axe':limb(g,[[0,-4],[0,14]],1.5,'#5a3c20');g.beginPath();g.moveTo(-1.4,8);g.lineTo(6.4,6.4);g.quadraticCurveTo(8,11,6,15.4);g.lineTo(-1.4,13);g.closePath();shape(g,lg(g,0,6,0,15,'#9a9ea6','#54565e'),1);g.strokeStyle=C('#c9b48a');g.lineWidth=.7;g.beginPath();g.moveTo(-1.6,9.4);g.lineTo(1.8,12);g.moveTo(1.8,9);g.lineTo(-1.6,12.2);g.stroke();break;
    case'knives':g.beginPath();g.moveTo(-.6,0);g.lineTo(0,6);g.lineTo(.6,0);g.closePath();shape(g,C('#d8dde6'),.6);g.fillStyle=C('#5a2a20');g.fillRect(-.5,-2.4,1,2.4);g.save();g.rotate(.5);g.beginPath();g.moveTo(-.5,0);g.lineTo(0,5);g.lineTo(.5,0);g.closePath();shape(g,C('#c0c6d0'),.5);g.restore();break;
  }}
for(const c of['knight','ranger','pyro','rogue','cave']){const R=RIG[c],_w=R.wpn;R.wpn=function(g,J,P){if(!ALTD||AW[ALTD]?.cls!==c)return _w.call(this,g,J,P);
  const ang=c==='ranger'?(P.aim??1.2):(P.wpn??1.9);inW(g,J.hF,ang,()=>altArt(g,ALTD,P))}}
function drawAltIcon(g,id,x,y){g.save();g.translate(x,y);g.rotate(-.75);g.scale(.6,.6);const keep=WT;WT=2;altArt(g,id,{pull:0});WT=keep;g.restore()}
{const _di=drawItem;drawItem=function(g,k,x,y,it){if(k==='altw'&&it){/* a dark patch with a gold rim behind, and the weapon drawn large: small ones were lost against bright floors */
  g.save();g.beginPath();g.arc(x+5,y+1,9,0,6.283);g.fillStyle='rgba(12,10,16,.72)';g.fill();g.lineWidth=.8;g.strokeStyle='rgba(240,205,120,.85)';g.stroke();g.restore();
  if(it.wid==='base'){g.save();g.translate(x+5,y+5);g.rotate(-.75);g.scale(.6,.6);WT=pl.wep|0;const R=RIG[pl.cls];g.translate(0,-6);if(fam(pl)==='ranger')bow(g,8,0,'#4e3a26',false,BWT[WT]);else if(fam(pl)==='pyro')staff(g,0);else if(fam(pl)==='rogue')dagger(g,DWT[WT]||DWT[0]);else if(fam(pl)==='cave')club(g,CWT[WT]||CWT[0]);else sword(g,16,1.9,false,SWT[WT]);g.restore()}
  else{g.save();g.translate(x+5,y+1);const sc=it.wid==='knives'||it.wid==='claws'?2.6:it.wid==='hsling'?2:1.5;g.scale(sc,sc);drawAltIcon(g,it.wid,0,0);g.restore()}return}return _di(g,k,x,y,it)}}
function drawRack(g){if(!RACK||RACK.x<cam.x-150||RACK.x>cam.x+VW+150)return;const x=RACK.x,y=RACK.y;
  g.fillStyle='#2a1c12';g.fillRect(x-9,y-20,2,20);g.fillRect(x+7,y-20,2,20);g.fillStyle='#3e2a1a';g.fillRect(x-10,y-18,20,2);g.fillRect(x-10,y-8,20,2);g.strokeStyle='#120c08';g.lineWidth=.5;g.strokeRect(x-10,y-18,20,2);g.strokeRect(x-10,y-8,20,2);
  if(RACK.w){if(RACK.w==='base')drawItem(g,'altw',x-5,y-18,{wid:'base'});else{g.save();g.translate(x,y-20);g.rotate(.25);g.scale(.8,.8);const keep=WT;WT=2;altArt(g,RACK.w,{pull:0});WT=keep;g.restore()}
    if(rackNear()){const nm=wName(pl,RACK.w);g.font='bold 6px Rubik,sans-serif';g.textAlign='center';g.fillStyle='rgba(0,0,0,.7)';const tk_=(onTouch()?'Use':kp('D'))+'  Take '+nm;g.fillText(tk_,x+.5,y-27.5);g.fillStyle=`rgba(232,208,150,${.6+Math.sin(tk*.12)*.3})`;g.fillText(tk_,x,y-28)}}}
function drawWproj(g){
  for(const a of wproj){g.save();g.translate(a.x,a.y);g.rotate(Math.atan2(a.vy,a.vx)+(a.k==='knife'?a.rot:0));
    if(a.k==='rock'){g.rotate(-Math.atan2(a.vy,a.vx)+a.rot);rockArt(g,5.4,a.hot);g.restore();continue}
    if(a.k==='ice'){g.globalCompositeOperation='lighter';g.fillStyle=a.so?'rgba(230,220,180,.35)':'rgba(170,220,255,.5)';g.beginPath();g.arc(0,0,4,0,6.283);g.fill();g.globalCompositeOperation='source-over';g.fillStyle=a.so?'#f4ecd2':'#e8f8ff';g.beginPath();g.moveTo(4,0);g.lineTo(-2,-1.5);g.lineTo(-3,0);g.lineTo(-2,1.5);g.fill()}
    else if(a.k==='spark'){g.globalCompositeOperation='lighter';const gr=g.createRadialGradient(0,0,0,0,0,7);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.35,a.so?'rgba(110,255,150,.9)':'rgba(190,160,255,.9)');gr.addColorStop(1,a.so?'rgba(20,190,80,0)':'rgba(120,80,255,0)');g.fillStyle=gr;g.beginPath();g.arc(0,0,7,0,6.283);g.fill();g.globalCompositeOperation='source-over'}
    else{g.fillStyle='#d8dde6';g.beginPath();g.moveTo(4,0);g.lineTo(-1,-1);g.lineTo(-1,1);g.fill();g.fillStyle='#4a2a20';g.fillRect(-3.5,-.6,2.6,1.2)}
    g.restore()}
  g.globalCompositeOperation='lighter';for(const b of bolts){const al=b.t/12;g.strokeStyle=`rgba(${b.so?'140,255,170':'210,190,255'},${al})`;g.lineWidth=1.4;g.beginPath();g.moveTo(b.x1,b.y1);let r=b.seed;
    for(let i=1;i<6;i++){const q=i/6;r=(r*9301+49297)%233280;g.lineTo(lerp(b.x1,b.x2,q)+(r/233280-.5)*8,lerp(b.y1,b.y2,q)+((r*7)%233280/233280-.5)*8)}g.lineTo(b.x2,b.y2);g.stroke();g.strokeStyle=`rgba(255,255,255,${al})`;g.lineWidth=.5;g.stroke()}
  g.globalCompositeOperation='source-over'}
{const _f=drawFxq;drawFxq=function(g){drawRack(g);drawAltPrompt(g);drawWproj(g);return _f(g)}}
/* ---------- HUD: what you're holding ---------- */
let wKey='';
function updWKey(){if(!pl)return;const k=pl.wpns.join()+pl.wi+pl.wep+kp('W');if(k===wKey)return;wKey=k;let el=$('wpnT');if(!el){el=document.createElement('div');el.id='wpnT';el.className='hudrow';$('hud').append(el)}
  const cur=wName(pl,pl.wpns[pl.wi]),oth=pl.wpns.length>1?wName(pl,pl.wpns[1-pl.wi]):null;el.hidden=!oth;el.textContent=oth?cur+', swap to '+oth+kx(kp('W')):''}
Object.assign(SFX,{swap(){nz(.12,'bandpass',1800,600,2,.25);tn('triangle',520,780,.08,.05,.05)},
  ice(){nz(.18,'highpass',5000,2500,2,.3);tn('sine',1400,900,.12,.06)},
  zap(){nz(.2,'bandpass',3000,600,6,.35);tn('square',900,180,.12,.06);tn('sawtooth',1600,300,.08,.04,.03)},
  throw(){nz(.1,'bandpass',2600,1200,3,.3);tn('triangle',700,400,.05,.04)}});
