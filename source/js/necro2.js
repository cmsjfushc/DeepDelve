/* v4.4: the Necromancer's dead rise as themselves. A slain foe comes back as that foe (its own body, its size, its
   strength; a bow-foe shoots), and a slain boss leaves a soul you can call back (H) as a risen mini-boss, with a long wait. */
const SOUL_CD=60*90,SOUL_TTL=60*28;
let SOULSRC=null;const RECENT=[];
{const _sr=startRun;startRun=function(){RECENT.length=0;return _sr.apply(this,arguments)}}
const bossName=k=>(typeof BOSSES!=='undefined'&&(BOSSES.find(b=>b.k===k)||{}).name)||(typeof DB!=='undefined'&&DB[k]&&DB[k].name)||(typeof ABOSS!=='undefined'&&(ABOSS.find(b=>b.k===k)||{}).name)||k;
const soulCase=s=>String(s).toLowerCase().replace(/(^|[\s'-])(\w)/g,(m,a,b)=>a+b.toUpperCase()).replace(/\bOf\b/g,'of').replace(/\bThe\b/g,'the');
/* what an ally does is decided by its kind: 'sell' swings a sword, 'bow' shoots arrows, anything else throws fire (the old servants all threw fire) */
function morphSoul(a,k){const T=ET[k];if(!a||!T)return;a.src=k;const far=typeof FEEL!=='undefined'&&FEEL.rangedFoes&&FEEL.rangedFoes.includes(k);a.cls=far?'ranger':'knight';a.k=far?'bow':'sell';
  const f=clamp(Math.sqrt(T.hp/30),.6,1.8);a.max=a.hp=Math.round(a.max*f);a.dm=clamp(T.dmg/9,.6,2)}
/* every kill is remembered, and a foe that dies as the necromancer's kill rises as itself */
{const _k=killEnemy;killEnemy=function(e){const was=e.dead,ok=!was&&pl&&pl.cls==='necro'&&!(typeof training!=='undefined'&&training);if(ok&&!ET[e.k].isBoss&&e.k!=='dummy'&&!e.small){SOULSRC=e.k;RECENT.push(e.k);if(RECENT.length>6)RECENT.shift()}
  try{_k(e)}finally{SOULSRC=null}
  if(ok&&e.dead&&ET[e.k].isBoss){const solo=!(typeof MP!=='undefined'&&MP.kind)&&!(typeof NET!=='undefined'&&NET.role)&&!(typeof duelOn==='function'&&duelOn());
    if(pl.soul&&pl.soul!==e.k&&solo){pl.soulNew=e.k;pl.soulT=tk+130;/* let the boss fall first */toast('A new soul stirs','You can keep only one boss soul')}else takeSoul(e.k)}}}
function takeSoul(k){pl.soul=k;pl.soulNew=null;pl.soulCd=Math.min(pl.soulCd||0,tk+60*20);toast('Soul taken: '+soulCase(bossName(k)),(onTouch()?'Tap Raise':kpress('H'))+' to raise it as your servant');sfx('relic')}
/* at the servant limit, a kill clearly stronger than your weakest servant takes its place (it used to be lost) */
const svPow=k=>{const T=ET[k];return T?clamp(Math.sqrt(T.hp/30),.6,1.8)*clamp(T.dmg/9,.6,2):0};
{const _rs=raiseSkel;raiseSkel=function(x,y){
  if(SOULSRC&&pl&&pl.cls==='necro'&&!isClient()&&!(typeof training!=='undefined'&&training)){const S=skels();if(S.length&&S.length>=(pl.st.legion||3)){const w=S.reduce((a,b)=>svPow(b.src)<svPow(a.src)?b:a);
    if(svPow(SOULSRC)>svPow(w.src)*1.25){allies.splice(allies.indexOf(w),1);burst(w.x+5,w.y+10,'#6cff9a',14,{sp:2,glow:1,life:26});num(x,y-30,'Stronger servant','#8cffb4',.9)}}}
  const n0=allies.length;_rs.apply(this,arguments);if(allies.length>n0){const a=allies[allies.length-1];if(a&&a.skel){const k=SOULSRC||(RECENT.length?RECENT[(Math.random()*RECENT.length)|0]:null);if(k)morphSoul(a,k);else{a.k='sell';a.src='revenant'}}}}}/* nothing slain yet: a plain sword skeleton (it used to look like a green knight) */
function summonSoul(){const p=pl;if(!p||p.cls!=='necro'||mode!=='play'||p.state==='dead'||bi)return false;
  if(typeof training!=='undefined'&&training){toast('No souls in the yard','Raise a boss soul in a real run');return true}
  if(!p.soul){toast('No soul to raise','Slay a boss and take its soul');sfx('deny');return true}
  if(tk<(p.soulCd||0)){toast('The soul is still gathering',Math.ceil((p.soulCd-tk)/60)+' seconds');sfx('deny');return true}
  if(allies.some(a=>a.bossSoul&&a.state!=='dead'&&a.pid===p.pid)){toast('A soul already walks beside you');return true}
  const a=newAlly('skel',allySpot(),p.y-34,true);a.skel=1;a.bossSoul=1;a.src=p.soul;a.cls='knight';a.k='sell';a.ttl=Math.round(SOUL_TTL*((p.st&&p.st.boneT)||14)/14);
  a.max=a.hp=Math.round((300+depth*40)*((p.st&&p.st.boneHp)||1));a.dm=2.4;a.inv=40;a.w=12;
  p.soulCd=tk+SOUL_CD;sfx('legend');flashW=8;burst(a.x+5,a.y+13,'#6cff9a',50,{sp:3.4,glow:1,g:-.04,life:44});rings.push({x:a.x+5,y:a.y+13,r:70,t:0,c:'108,255,154'});
  toast('Risen: '+soulCase(bossName(p.soul)),'It fights for you for '+Math.round(a.ttl/60)+' seconds');return true}
{const _h=hire;hire=function(){if(pl&&pl.cls==='necro'&&!(typeof nearGrave==='function'&&nearGrave())&&summonSoul())return;return _h.apply(this,arguments)}}
{const i=ACTIONS.findIndex(a=>a[0]==='H');if(i>=0)ACTIONS[i][1]='Rally a fallen recruit (Necromancer: raise a boss soul)'}
/* drawn as the foe it was: the real body of that foe, scaled to a servant's size, with a green soul-glow */
{const _da=drawAlly;drawAlly=function(g,a,al){if(!a.skel||!a.src||!ET[a.src])return _da.apply(this,arguments);
  const T=ET[a.src],x=lerp(a.px,a.x,al)+5,y0=lerp(a.py,a.y,al)+a.h;if(x<cam.x-70||x>cam.x+VW+70)return;
  const dead=a.state==='dead';if(a.inv>0&&!dead&&(tk>>2)%2)return;
  /* what flew in life hovers in death instead of sliding along the floor */
  const hov=T.fly&&!a.bossSoul?(T.h<14?13:5)+Math.sin(tk*.12+a.id)*1.6:0,y=y0-(dead?hov*Math.max(0,1-a.t/18):hov);
  const s=a.bossSoul?Math.min(.8,64/T.h):Math.min(1,36/T.h),fx=x-T.w/2,fy=y-T.h,moving=Math.abs(a.vx)>.2;
  const fake={k:a.src,w:T.w,h:T.h,x:fx,y:fy,px:fx,py:fy,face:a.face||1,st:'walk',t:tk,vx:a.vx,vy:a.vy,onGround:a.onGround,ph:(a.id*37)%100,hp:1,max:1,srv:1,flash:0,dead:false,dt:0,sq:0,alpha:1,sleep:false,hide:false,aggro:true,guard:0,alert:0,ash:0,stag:0,dot:null,id:a.id};
  /* which pose: the foe's own wind-up and strike while a servant swings or draws, a boss's own move names while it runs a move */
  const bossy=!!T.isBoss,face=a.face||1;let q=0,sq=1,sx=1,rot=0,dx=0,dy=0;
  if(a.mv){const D=SMV[a.mv.n],w=a.mv.t<D.w,tt=a.mv.t;fake.st=({slam:w?'slamW':'slam',cleave:w?'slamW':'slam',charge:w?'chargeW':'charge',leap:w?'leapW':'leap'})[a.mv.n]||(w?'wind':'rest');fake.t=w?tt:tt-D.w;
    if(w){q=tt/D.w;rot=-.26*q*face;sq=1+.1*q;dy=1.2*q}else{const r=(tt-D.w);rot=(a.mv.n==='charge'?.34:.3*Math.max(0,1-r/12))*face;sx=1.08;sq=.94}}
  else if(a.state==='atk'&&a.k==='sell'){const sw=KSW[a.ci||0],w=a.t<sw.w;fake.st=w?(bossy?'slamW':'wind'):(bossy?'slam':(a.src==='ogre'?'smash':'lunge'));fake.t=w?a.t:a.t-sw.w;
    if(w){q=a.t/sw.w;rot=-.2*q*face;sq=1+.07*q}else{const r=a.t-sw.w;rot=.3*Math.max(0,1-r/10)*face;sx=1+.08*Math.max(0,1-r/8)}}
  else if(a.state==='atk'&&a.k==='bow'){fake.st=a.src==='skeleton'?'draw':'walk';fake.t=a.t;q=Math.min(1,a.t/CHG);rot=-.08*q*face;dx=-face*1.2*q;if(a.shot&&a.t<a.relT+4){dx=face*1.4;rot=.1*face}}
  else if(a.state==='hurt'){rot=-.16*face;dx=-face*1.5;fake.flash=3}
  else if(dead){rot=Math.min(1,a.t/18)*1.45*face;dy=Math.min(1,a.t/18)*2}
  else{if(moving){dy=-Math.abs(Math.sin(tk*.34+a.id))*1.6;rot=face*.07;sq=1+Math.sin(tk*.34+a.id)*.025}else{sq=1+Math.sin(tk*.09+a.id)*.018}
    if(!a.onGround){sq=1+Math.min(.14,Math.abs(a.vy)*.03);sx=1/Math.sqrt(sq)}else if(a.land>0){sq=1-.1*a.land/7;sx=1+.1*a.land/7}}
  const going=!dead&&a.ttl<180&&(tk>>3)%2;/* blinks for its last 3 seconds */
  g.save();fake.alpha=dead?Math.max(0,1-a.t/40):going?.4:1;/* drawEnemy sets its own alpha, so the fade goes in here */
  try{g.save();g.translate(x+dx,y+dy);g.rotate(rot);g.scale(s*sx,s*sq);g.translate(-x,-y);drawEnemy(g,fake,al);g.restore()}catch(e){g.restore();g.restore();return _da.apply(this,arguments)}
  if(!dead){g.save();g.globalCompositeOperation='lighter';const r=Math.max(T.w,T.h)*s*.8,cy=y-T.h*s*.5,gr=g.createRadialGradient(x,cy,0,x,cy,r);gr.addColorStop(0,'rgba(108,255,154,'+(a.bossSoul?.26:.18)+')');gr.addColorStop(1,'rgba(108,255,154,0)');g.fillStyle=gr;g.fillRect(x-r,cy-r,r*2,r*2);g.restore();
    if(a.bossSoul){const w=26,by=y-T.h*s-8;g.fillStyle='#07050a';g.fillRect(x-w/2-.8,by-.8,w+1.6,3.2);g.fillStyle='#6cff9a';g.fillRect(x-w/2,by,w*Math.max(0,a.hp/a.max),1.6)}
    else{/* the mark every ally wears, in soul green, and a green health bar once hurt, so nobody takes it for a foe */
      const w=14,by=y-T.h*s-6;if(a.hp<a.max){g.fillStyle='#07050a';g.fillRect(x-w/2-.8,by-.8,w+1.6,3);g.fillStyle='#6cff9a';g.fillRect(x-w/2,by,w*Math.max(0,a.hp/a.max),1.4)}
      g.beginPath();g.moveTo(x-2.6,by-4.4);g.lineTo(x,by-1.8);g.lineTo(x+2.6,by-4.4);g.closePath();g.lineWidth=1.4;g.lineJoin='round';g.strokeStyle='#07050a';g.stroke();g.fillStyle='#8cffb4';g.fill()}}
  g.restore()}}
/* v4.9: risen foes move like living ones, and a risen boss keeps some of the moves it was made of.
   Moves come from the boss's own list (the Abyss bosses) or from what kind of body it had; each has a wind-up you can see. */
const MVMAP={slam:'slam',cleave:'cleave',sweep:'cleave',blink:'cleave',thrust:'charge',charge:'charge',leap:'leap',rain:'rain',pillars:'rain',fan:'fan',homing:'fan',beam:'fan',bounce:'fan',nova:'nova'};
const MVNAME={slam:'Slam',cleave:'Cleave',charge:'Charge',leap:'Leap',rain:'Rain of fire',fan:'Fan of bolts',nova:'Soul nova'};
/* the bosses of floors 1 to 16 keep the moves they were known for */
const SOULMV={gaoler:['cleave','slam','charge'],vermin:['leap','charge','cleave'],abbot:['rain','charge','fan'],boss:['slam','charge','leap'],dking:['charge','rain','cleave'],rime:['slam','fan','rain'],bloom:['cleave','rain','slam'],archiv:['fan','slam','rain'],
  engine:['slam','charge','fan'],cardinal:['cleave','rain','fan'],wyrm:['charge','fan','nova'],storm:['charge','fan','leap'],pharaoh:['cleave','fan','nova'],mirror:['cleave','charge','fan'],first:['cleave','rain','slam'],blacksun:['nova','fan','rain']};
function soulMoves(k){if(SOULMV[k])return SOULMV[k].slice();const B=typeof ABOSS!=='undefined'&&ABOSS.find(b=>b.k===k),out=[];
  if(B)for(const n of [].concat(B.near||[],B.far||[],B.p2||[])){const m=MVMAP[n];if(m&&!out.includes(m))out.push(m);if(out.length>=3)break}
  if(out.length<2){const fly=ET[k]&&ET[k].fly;for(const m of(fly?['fan','nova','rain']:['slam','charge','leap'])){if(!out.includes(m))out.push(m);if(out.length>=3)break}}
  return out}
const SMV={
  slam:{w:30,len:1,rest:26,on(a,m){doShake(7);sfx('smash',a.x);const fx=a.x+5+a.face*30;burst(fx,a.y+a.h,'#6cff9a',22,{sp:3,up:1.2,life:28,glow:1});rings.push({x:fx,y:a.y+a.h,r:60,t:0,c:'108,255,154'});svHit(a,{x:fx-52,y:a.y-34,w:104,h:a.h+38},3.2,4,1)}},
  cleave:{w:20,len:1,rest:22,on(a,m){sfx('swing',a.x);burst(a.x+5,a.y+8,'#b8ffd0',14,{sp:2.6,glow:1,life:16});svHit(a,{x:a.x+5-62,y:a.y-8,w:124,h:a.h+14},2.4,3,0)}},
  charge:{w:22,len:26,rest:20,on(a,m){sfx('roar',a.x)},act(a,m){const nx=a.x+a.face*5.2,tx=Math.floor((nx+(a.face>0?a.w+2:-2))/TS),ty=Math.floor((a.y+a.h-6)/TS);if(!solid(tx,ty))a.x=nx;else m.t=m.w+m.len;
    if(m.t%3===0)burst(a.x+5-a.face*4,a.y+a.h,'#6cff9a',2,{sp:1.2,up:.5,life:12,glow:1});svHit(a,{x:a.x-4,y:a.y-2,w:a.w+8,h:a.h+4},2.6,4,1,m)}},
  leap:{w:20,len:36,rest:22,on(a,m){a.vy=-7.4;a.onGround=false;m.dir=a.face;sfx('jump',a.x)},act(a,m){const nx=a.x+m.dir*2.6;if(!solid(Math.floor((nx+(m.dir>0?a.w+2:-2))/TS),Math.floor((a.y+a.h-6)/TS)))a.x=nx;
    if(m.t>m.w+6&&a.onGround){doShake(7);sfx('smash',a.x);burst(a.x+5,a.y+a.h,'#6cff9a',20,{sp:3,up:1,life:26,glow:1});rings.push({x:a.x+5,y:a.y+a.h,r:56,t:0,c:'108,255,154'});svHit(a,{x:a.x-48,y:a.y-30,w:104,h:a.h+34},3,4,1);m.t=m.w+m.len}}},
  fan:{w:18,len:1,rest:18,on(a,m){sfx('cast',a.x);const T=svTarget(a),ay=T?clamp(Math.atan2(T.y+T.h/2-(a.y+8),Math.abs(T.x+T.w/2-(a.x+5))),-.7,.7):0,d=svBase(a)*1.05;
    for(let i=-2;i<=2;i++){const an=ay+i*.2;proj.push({k:'bolt',own:1,ally:1,x:a.x+5+a.face*10,y:a.y+8,w:7,h:7,vx:Math.cos(an)*4.6*a.face,vy:Math.sin(an)*4.6,d:Math.round(d),life:80})}burst(a.x+5+a.face*10,a.y+8,'#6cff9a',8,{sp:1.6,glow:1,life:14,g:0})}},
  nova:{w:28,len:1,rest:24,on(a,m){sfx('boomBig',a.x);doShake(4);rings.push({x:a.x+5,y:a.y+8,r:70,t:0,c:'108,255,154'});const d=svBase(a)*.9;
    for(let i=0;i<12;i++){const an=i/12*Math.PI*2;proj.push({k:'bolt',own:1,ally:1,x:a.x+5,y:a.y+8,w:7,h:7,vx:Math.cos(an)*3.6,vy:Math.sin(an)*3.6,d:Math.round(d),life:60})}}},
  rain:{w:22,len:24,rest:18,on(a,m){sfx('roar',a.x);doShake(3)},act(a,m){if(m.t%5!==0)return;const near=enemies.filter(e=>!e.dead&&!e.sleep&&!e.hide&&Math.abs(e.x-a.x)<260),T=near.length?near[(Math.random()*near.length)|0]:null,x=T?T.x+T.w/2+rf(-14,14):a.x+5+a.face*rf(40,200);
    proj.push({k:'bolt',own:1,ally:1,x:x,y:a.y-120,w:7,h:7,vx:0,vy:5.2,d:Math.round(svBase(a)*1.15),life:50});burst(x,a.y-118,'#6cff9a',3,{sp:.8,glow:1,life:10,g:0})}}};
function svBase(a){const c=curAlly;curAlly=a;try{return Math.max(2,hirePow()*HIRE.sell.pow)}finally{curAlly=c}}
function svTarget(a){let b=null,bd=1e9;for(const e of enemies){if(e.dead||e.sleep||e.hide||(e.alpha??1)<.5)continue;const d=Math.abs(e.x+e.w/2-(a.x+5)),dy=Math.abs((e.y+e.h)-(a.y+a.h));if(d<240&&dy<130&&d<bd){bd=d;b=e}}return b}
function svHit(a,hb,mult,kb,big,m){const d0=svBase(a)*mult;let hit=0;for(const e of enemies){if(e.dead||e.sleep||e.hide||!ov(hb,e)||(m&&m.hit.has(e.id)))continue;if(m)m.hit.add(e.id);
  const r=damageEnemy(e,Math.max(1,Math.round(d0*rf(.9,1.1))),a.face,kb,{small:!big,big:!!big});if(r!=='blocked')hit=1}if(hit)hitstop(2)}
/* the servant runs its own moves on top of the ordinary ally code: that code only follows and keeps the body on the ground */
{const _ua=updAlly;updAlly=function(a){if(!a.bossSoul||a.state==='dead'||!a.src)return _ua.apply(this,arguments);
  if(a.state==='hurt'&&a.mv){a.mv=null;a.mvc=50}
  if(a.mvc>0)a.mvc--;
  if(!a.mv&&a.state==='normal'&&!(a.mvc>0)&&mode==='play'&&!bi){const T=svTarget(a);if(T){const list=a.mvl||(a.mvl=soulMoves(a.src)),far=Math.abs(T.x+T.w/2-(a.x+5))>120;a.mvi=((a.mvi||0)+1)%list.length;let nm=list[a.mvi];if(far&&(nm==='cleave'||nm==='slam'))nm=list.find(x=>x==='charge'||x==='leap'||x==='fan'||x==='rain')||nm;
    a.face=Math.sign(T.x+T.w/2-(a.x+5))||a.face;a.mv={n:nm,t:0,hit:new Set(),w:SMV[nm].w,len:SMV[nm].len};num(a.x+5,a.y-16,MVNAME[nm],'#8cffb4',.9)}}
  const m=a.mv,x0=a.x;if(m){a.ign=3;a.cd=Math.max(a.cd||0,3)}
  _ua.apply(this,arguments);
  if(m&&a.mv===m){a.x=x0;a.vx=0;const D=SMV[m.n];m.t++;
    if(m.t===D.w)D.on(a,m);if(m.t>D.w&&m.t<=D.w+D.len&&D.act)D.act(a,m);
    if(m.t>=D.w+D.len+D.rest){a.mv=null;a.mvc=ri(60,95)}}}}
/* v5.3: a second boss soul: choose to take the new one or keep the one you hold (solo; online and duels take the new one) */
let SOULSEL=false,SOULAT=0;
const MVTIP={slam:'Slam: a heavy blow in front of it',cleave:'Cleave: a wide swing around it',charge:'Charge: runs foes down',leap:'Leap: jumps and lands hard',rain:'Rain of fire: strikes foes from above',fan:'Fan of bolts: five bolts from afar',nova:'Soul nova: bolts in every direction'};
function soulBlurb(k){return soulMoves(k).map(m=>MVTIP[m]).join('. ')+'.'}
function soulScreen(){SOULSEL=true;const el=$('pick'),box=cEl('div','pbox cpick bswap'),cur=pl.soul,nw=pl.soulNew;
  box.append(cEl('h2','','Choose a soul'),cEl('p','psub','You can hold only one. The other is gone for good.'));SOULAT=performance.now();
  const row=cEl('div','crow');row.style.cssText='justify-content:center;flex-wrap:wrap';
  const card=(k,tag,fn,wait)=>{const b=cEl('button','mcard rar-l');b.style.cssText='width:230px;min-height:0;margin:4px';const ck=cEl('span','ckey'),i=row.children.length;live(ck,()=>pickKey(i));const pic=cEl('canvas','soulpic');pic.width=220;pic.height=132;pic.setAttribute('aria-hidden','true');try{beastPortrait(pic,k)}catch(e){}b.append(cEl('span','ctag',tag),pic,cEl('b','',soulCase(bossName(k)).replace(/^./,x=>x.toUpperCase())),cEl('span','cdesc',soulBlurb(k)),cEl('span','cdesc',wait>0?'Ready in '+wait+' seconds.':'Ready now.'),ck);b.onclick=()=>{if(performance.now()-SOULAT<450)return;/* a click or press meant for the fight */fn();SOULSEL=false;$('pick').hidden=true;hudKey=''};row.append(b)};
  const cd=Math.max(0,Math.ceil(((pl.soulCd||0)-tk)/60));card(nw,'Take the new soul',()=>takeSoul(nw),Math.min(cd,20));
  card(cur,'Keep your soul',()=>{pl.soulNew=null;toast('Kept',soulCase(bossName(cur)))},cd);
  box.append(row);el.replaceChildren(box);el.hidden=false;sfx('relic');if(inputMode==='pad')row.querySelector('button')?.focus()}
addEventListener('keydown',e=>{if(!SOULSEL||setOpen||e.repeat)return;const b=$('pick').querySelectorAll('.bswap .mcard')['12'.indexOf(e.key)];if(b){e.preventDefault();e.stopImmediatePropagation();b.click()}},true);
{const _t=tick;tick=function(){
  if(SOULSEL){if(!pl||!pl.soulNew||mode!=='play'){SOULSEL=false;$('pick').hidden=true}else{if(typeof pollPad==='function')pollPad();pressed.clear();return}}
  try{if(pl&&pl.soulNew&&!(pl.soulT>tk&&pl.soulT-tk<200)&&pl.cls==='necro'&&mode==='play'&&!picking&&!(typeof shopOpen!=='undefined'&&shopOpen)&&!CHESTPICK&&!SWAP&&$('pick').hidden){soulScreen();pressed.clear();return}}catch(e){SOULSEL=false}
  return _t.apply(this,arguments)}}
{const _pm=padMenu;padMenu=function(){if(SOULSEL)return $('pick');return _pm()}}
/* at the foot of the picture: which soul you hold and when it can rise (or how long it still fights), and how many servants
   walk with you, each with a bar for the time it has left */
{const _r=render;render=function(al){_r(al);if(!pl||pl.cls!=='necro'||mode!=='play'||titleOn||(typeof introOn!=='undefined'&&introOn)||paused||SOULSEL)return;
  const S=skels(),up=allies.find(a=>a.bossSoul&&a.state!=='dead');if(!S.length&&!pl.soul)return;
  X.save();X.setTransform(1,0,0,1,0,0);X.font='600 '+(6*K)+'px Rubik,sans-serif';X.textAlign='center';X.lineWidth=2.4*K/3;X.strokeStyle='#07050a';let y=cv.height-6*K;const say=(t,c)=>{X.strokeText(t,cv.width/2,y);X.fillStyle=c;X.fillText(t,cv.width/2,y)};
  if(pl.soul){const nm=k=>soulCase(bossName(k)).replace(/^./,c=>c.toUpperCase()),left=Math.max(0,((pl.soulCd||0)-tk)/60);
    say(up?nm(up.src)+' fights for you, '+Math.ceil(up.ttl/60)+'s left':left>0?nm(pl.soul)+', ready in '+Math.ceil(left)+'s':(onTouch()?'Raise: ':kp('H')+': raise ')+nm(pl.soul),!up&&left>0?'rgba(190,205,195,.7)':'#8cffb4');y-=10*K}
  if(S.length){const n=S.length,w=12*K,gap=3*K;let x=cv.width/2-(n*w+(n-1)*gap)/2;
    for(const a of S){a.ttl0=Math.max(a.ttl0||0,a.ttl);X.fillStyle='rgba(7,5,10,.85)';X.fillRect(x-1,y-1.6*K-1,w+2,1.8*K+2);X.fillStyle=a.ttl<180?'#d8e0c8':'#6cff9a';X.fillRect(x,y-1.6*K,w*Math.max(0,a.ttl/a.ttl0),1.8*K);x+=w+gap}
    y-=5*K;say('Servants: '+n+' of '+Math.max(n,(pl.st&&pl.st.legion)||3),'#8cffb4')}
  X.restore()}}
{const T=['Tap attack: soul bolt (drains life from kills)','Foes you kill rise as themselves and fight for you for 14 seconds (three at a time)','Hold attack: a stream of soul fire','{S}: Soul Nova (calls two servants, heals you for each foe it hits)','{H}: after a boss dies, raise its soul as a risen mini-boss for 28 seconds (long wait)'];MOVES.necro=T;
  if(CLS.necro)CLS.necro.desc='A pale mage of the grave. Foes you kill rise as themselves to fight for you, and a slain boss can be raised as a servant. Soul Nova calls more and heals you for each foe it touches.';
  if(typeof NEWHEROES!=='undefined'&&NEWHEROES.necro&&NEWHEROES.necro.moves)NEWHEROES.necro.moves=T}

HOT[3][1]=()=>pl&&pl.cls==='necro'&&pl.soul?'Raise':'Rally';
