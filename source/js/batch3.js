/* Deepdelve: player ideas, third batch (December 2026).
   - Lightning on floor 12 (and the Abyss's light columns) is easier to see: a bright mark on the ground all the time,
     and a pulsing column from the sky while it charges.
   - After the Black Sun, going down into the Abyss is the bold choice, and a win at floor 16 says there is more below.
   - Save a run and come back to it: the run is saved at the start of each floor, every 20 seconds, when the page is
     hidden or closed, and from the pause menu (Save and leave). Camp shows Continue, which puts you back on that floor
     as you left it, with everything you carried. Not for daily or weekly runs, Boss Rush, the yard, duels or online.
   - A new find for the Knight and the Paladin: Sword and Shield. Blows from the front do half damage while you
     aren't attacking; a little less damage with the sword.
   - 12 more boons and 8 more relics.
   - Two more skills in every branch of every hero's tree (48 in all).
   - The Peddler stocks two of eight extra wares, different each visit. */

/* ---------- lightning you can see coming ---------- */
{const _dh=drawHazards;drawHazards=function(g,al){const r=_dh.apply(this,arguments);try{for(const h of hazards){if(h.k!=='col'||(h.s!=='bolt'&&h.s!=='light'))continue;if(h.x<cam.x-40||h.x>cam.x+VW+40)continue;
  const c=(tk+h.ph)%h.per,C=(typeof COLR!=='undefined'&&COLR[h.s])||'200,220,255';g.save();
  g.fillStyle=`rgba(${C},.18)`;g.beginPath();g.ellipse(h.x,h.y-.5,13,3,0,0,6.283);g.fill();g.strokeStyle=`rgba(${C},.75)`;g.lineWidth=1;g.beginPath();g.ellipse(h.x,h.y-.5,13,3,0,0,6.283);g.stroke();
  g.strokeStyle=`rgba(${C},.9)`;g.lineWidth=1.1;g.beginPath();g.moveTo(h.x+2,h.y-11);g.lineTo(h.x-2,h.y-6);g.lineTo(h.x+1.5,h.y-6);g.lineTo(h.x-2,h.y-1.5);g.stroke();
  if(c>=60&&c<138){const q=c<94?(c-60)/34*.4:.4+.6*(c-94)/44,pul=.5+.5*Math.sin(tk*.6);g.globalCompositeOperation='lighter';
    g.fillStyle=`rgba(${C},${(.06+.14*q)*(.7+.3*pul)})`;g.fillRect(h.x-9,h.top,18,h.y-h.top);
    g.strokeStyle=`rgba(${C},${.25+.55*q})`;g.lineWidth=1;g.setLineDash([4,3]);g.beginPath();g.moveTo(h.x-9,h.top);g.lineTo(h.x-9,h.y);g.moveTo(h.x+9,h.top);g.lineTo(h.x+9,h.y);g.stroke();g.setLineDash([]);
    g.fillStyle=`rgba(${C},${.25+.5*q*pul})`;g.beginPath();g.ellipse(h.x,h.y-.5,16,3.6,0,0,6.283);g.fill()}
  g.restore()}}catch(e){}return r}}

/* ---------- the Abyss is the bold choice ---------- */
{const _aa=abyssAsk;abyssAsk=function(){const r=_aa.apply(this,arguments);try{const box=$('pick').querySelector('.abyask');if(box){const B=[...box.querySelectorAll('button')];
  const rise=B.find(b=>/Amulet/.test(b.textContent)),down=B.find(b=>/Abyss/.test(b.textContent));
  if(rise){rise.className='go alt';rise.textContent='Take the Amulet and win the run'}
  if(down){down.className='go descend';down.textContent='Descend into the Abyss: 30 more floors';box.append(down);if(!onPad())down.focus()}}}catch(e){}return r}}
{const _er=endRun;endRun=function(won){const d=depth,fin=FINAL,r=_er.apply(this,arguments);if(won&&d===RUNLEN&&fin===RUNLEN)setTimeout(()=>{const p=$('ovp');if(p&&!p.querySelector('.abynote'))p.append(cEl('span','abynote',' There is more: thirty floors of the Abyss lie below the Black Sun. Next time, choose to descend.'))},80);return r}}

/* ---------- save a run, and continue it ---------- */
const RUNKEEP=['hp','gold','pot','potMax','kills','cards','rel','relics','wpns','wi','alt','shards','thunN','bHp','bArmor','rdmg','rspc','rx','reroll','wep','phxUsed','phx','curses','cursed','soul','soulNew','swUsed','scd','bond','amulet','prep','gift','giftF','banked'];
/* a floor is built from its own seed, so a saved run (or a trip to Santa) can come back to the same floor, with the
   same chests opened, foes dead, walls broken and boss beaten. Daily and weekly floors use the day's or week's seed for
   the whole floor, later additions included, so everyone gets the same. SEC is cleared first: the old floor's secret
   rooms used to push new foes about. Wraps genLevel last of all, once every script has loaded. */
let FLS=0,FLH=0,FLNEXT=0,FL0=null,FLT=0;
const flNext=F=>{FLNEXT=F&&F.s||0;FLSIG=F&&F.sg!=null?F.sg:-1};// the next floor is this saved one
document.addEventListener('DOMContentLoaded',()=>{const _gl=genLevel;genLevel=function(){
  if(runOther(false)||(typeof duelOn==='function'&&duelOn())||(typeof XM!=='undefined'&&XM&&XM.active)){FLS=0;return _gl.apply(this,arguments)}
  SEC=[];SHRINES=[];if(daily){FLS=0;return seeded('floorAll'+depth,()=>_gl.apply(this,arguments))}
  FLS=FLNEXT||1+Math.floor(Math.random()*2e9);const real=Math.random;Math.random=mulberry(strSeed('deepdelve|floor|'+FLS+'|'+depth));let r;try{r=_gl.apply(this,arguments)}finally{Math.random=real}
  FL0=tl.slice();FLT=0;enemies.forEach((e,i)=>e.fi=i);chests.forEach((c,i)=>c.fi=i);FLH=strSeed(tl.join('')+'|'+enemies.length+'|'+chests.length+'|'+SEC.length+'|'+EVS.length);return r}});
const flPlain=L=>L.filter(o=>!o.got&&!o.dead).map(o=>{const q={};for(const k in o)if(/^(number|string|boolean)$/.test(typeof o[k])&&k!=='nid')q[k]=typeof o[k]==='number'?Math.round(o[k]*100)/100:o[k];return q});
/* what has happened on this floor so far */
function flSnap(){if(!FLS||!FL0||!pl||!boss)return null;const busy=boss.aggro&&!boss.dead||(HOL&&(HOL.on||HOL.intro))||(MINI&&MINI.on),won=boss.dead?(vq&&vq.t<70?1:2):0,df=[];
  if(!(HOL&&HOL.on)&&!(MINI&&MINI.on))for(let i=0;i<tl.length&&df.length<1200;i++)if(tl[i]!==FL0[i]&&FL0[i]!==5&&(won||!ARN||i%LW!==ARN.gx))df.push(i,tl[i]);
  return{s:FLS,sg:SIGB,h:FLH,w:won,b:boss.max,x:busy||!pl.safe?0:Math.round(pl.safe.x),y:busy||!pl.safe?0:Math.floor(pl.safe.y),t:df,
    e:enemies.filter(e=>!e.dead&&e!==boss&&e.fi!=null).map(e=>e.fi),c:chests.filter(c=>c.fi!=null&&!c.open).map(c=>c.fi),o:chests.filter(c=>c.fi!=null&&c.open).map(c=>c.fi),cx:flPlain(chests.filter(c=>c.fi==null&&!c.wall)),
    r:SEC.map(S=>S.open?1:0),v:EVS.map(E=>E.done?1:0),sh:flPlain(SHRINES),m:MER?MER.stock.map(i=>i.sold?1:0):0,k:RACK?RACK.w||0:0,hl:HOL&&HOL.done?(HOL.reward>0?1:2):0,mn:MINI&&MINI.done?1:0,
    p:flPlain(pickups),n:flPlain(coins),g:typeof GR!=='undefined'?GR.map(g=>({k:g.k,name:g.name,id:g.cr?g.cr.id:0,x:g.x,y:g.y})):[]}}
/* put the floor back as it was. If the floor came out different (a newer version of the game), only what matters is kept:
   the boss stays beaten and as many chests stay open */
function flApply(F){if(!F||!pl)return;const same=F.h===FLH;
  if(same){for(let i=0;i<(F.t||[]).length;i+=2)tl[F.t[i]]=F.t[i+1];const al=new Set(F.e),ch=new Set(F.c),op=new Set(F.o);enemies=enemies.filter(e=>e===boss||al.has(e.fi));
    chests=chests.filter(c=>ch.has(c.fi)||op.has(c.fi));for(const c of chests)if(op.has(c.fi))c.open=10;for(const c of F.cx||[])chests.push({...c});
    SEC.forEach((S,i)=>{if(F.r[i])S.open=true});EVS.forEach((E,i)=>{if(F.v[i])E.done=true});SHRINES=(F.sh||[]).map(s=>({...s}));if(MER&&F.m)MER.stock.forEach((it,i)=>{if(F.m[i])it.sold=1});
    if(RACK){RACK.w=F.k||null;if(!F.k)RACK.empty=1}if(HOL&&F.hl){HOL.done=HOL.woke=true;HOL.on=false;HOL.unsealed=1;if(F.hl===1)HOL.reward=2}if(MINI&&F.mn){MINI.done=true;MINI.on=false}
    pickups=(F.p||[]).map(p=>({...p}));coins=(F.n||[]).map(c=>({...c,px:c.x,py:c.y}));
    if(F.b>0&&!F.w)boss.hp=boss.max=F.b;if(F.x)placeHero(F.x,F.y)}
  else{let n=(F.o||[]).length;for(const c of chests)if(!c.wall&&n-->0)c.open=10}
  if(F.w){const c={x:boss.x+boss.w/2,y:boss.y+boss.h/2},D=BOSSES[depth-1];boss.dead=true;boss.sleep=false;enemies=[];for(let y=3;y<ARN.fy;y++)tl[y*LW+ARN.gx]=0;ARN.opening=1;
    if(F.w===1)vq={t:69,name:D.name,col:D.col,...c};else if(depth<FINAL)door={x:(LW-8)*TS,y:ARN.fy*TS-46,w:32,h:46,t0:tk};
    else if(!pickups.some(p=>p.k==='amulet'))pickups.push({x:clamp(c.x,ARN.l+20,ARN.r-20)-5,y:ARN.fy*TS-40,w:10,h:10,vy:-3,k:'amulet',t:0});/* left between the reward and the Amulet */if(!same)placeHero((ARN.gx+4)*TS,ARN.fy*TS-pl.h)}
  if(typeof GR!=='undefined')GR=same?(F.g||[]).map(g=>({k:g.k,name:g.name,cr:g.id?(save.crew||[]).find(m=>m.id===g.id):undefined,x:g.x,y:g.y,d:depth,t:0})):[];
  for(const c of chunks.values())c.width=c.height=0;chunks=new Map();if(typeof REACH!=='undefined')REACH=null}
function placeHero(x,y){const p=pl;p.x=p.px=x;p.y=p.py=y;p.vx=p.vy=0;p.safe={x,y};p.inv=90;p.cape=mkChain(7,x,y+6,3.1);p.plume=mkChain(4,x,y-2,2.3);
  cam.x=cam.px=clamp(x-VW/2,0,LW*TS-VW);cam.y=cam.py=clamp(y-VH*.55,0,LH*TS-VH);for(const a of allies){a.x=a.px=x-12;a.y=a.py=y;a.vx=a.vy=0}}
function runSaveOk(){return pl&&mode==='play'&&pl.state!=='dead'&&!daily&&!(typeof training!=='undefined'&&training)&&!(typeof RUSH!=='undefined'&&RUSH)&&!(typeof duelOn==='function'&&duelOn())&&!(typeof NET!=='undefined'&&NET.role)&&!(typeof XM!=='undefined'&&XM&&XM.active)}
function runSave(){if(!runSaveOk())return false;const P={};for(const k of RUNKEEP)if(pl[k]!==undefined)P[k]=JSON.parse(JSON.stringify(pl[k]));
  const L=allies.filter(a=>a.state!=='dead'&&!a.snow&&!a.skel&&!a.beast);
  save.run={cls:pl.cls,depth,FINAL,at:Date.now(),pl:P,RS:RS?JSON.parse(JSON.stringify(RS)):null,heat:typeof RUNHEAT!=='undefined'?RUNHEAT.slice():[],diff:save.diff??1,goldX:DIF.gold,snow:!!(typeof XM!=='undefined'&&XM&&XM.snow),
    xm:typeof XM!=='undefined'&&XM?{at:XM.at,roll:XM.roll,done:XM.done}:null,soulCd:Math.max(0,(pl.soulCd||0)-tk),ord:typeof comOrder!=='undefined'?comOrder:'follow',fl:flSnap(),
    hire:L.map(a=>a.k),crew:typeof crewDone!=='undefined'&&!crewDone?undefined:L.map(a=>({k:a.k,id:a.cr?a.cr.id:0,name:a.name,hp:Math.round(a.hp)}))};saveGame();return true}
/* saved at the start of every floor, every 20 seconds, when you walk through the exit, and when the page is hidden or closed */
{const _t=tick;tick=function(){const r=_t.apply(this,arguments);if(FLS&&mode==='play'&&!paused&&++FLT%1200===5)try{runSave()}catch(e){}return r}}
{const _nf=nextFloor;nextFloor=function(){try{runSave()}catch(e){}return _nf.apply(this,arguments)}}
addEventListener('pagehide',()=>{try{runSave()}catch(e){}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)try{runSave()}catch(e){}});
/* daily, weekly, training, Boss Rush, duels and online games can't be saved, so they must not throw away a saved run either */
const runOther=d=>!!(d||(typeof trainGo!=='undefined'&&trainGo)||(typeof training!=='undefined'&&training)||(typeof RUSH!=='undefined'&&RUSH)||(typeof NET!=='undefined'&&NET.role)||(typeof MP!=='undefined'&&MP.kind));
{const _er=endRun;endRun=function(){if(save&&save.run&&!RUNCONT&&!runOther(daily)){delete save.run;saveGame()}return _er.apply(this,arguments)}}
let RUNCONT=false;
{const _sr=startRun;startRun=function(){if(!RUNCONT&&save&&save.run&&!arguments[2]&&!runOther(false)){delete save.run}return _sr.apply(this,arguments)}}
/* a new descent over a saved run asks first (press twice), and then its gold and boons come home, as if it was abandoned */
let NEWARM=0;
function newRun(cls,fl){const R=save.run;if(R&&R.pl&&!(typeof choosing!=='undefined'&&choosing)){const g=Math.round(((+R.pl.gold||0)-giftBack(R.pl,R.depth))*(+R.goldX||1)),dt=Date.now()-NEWARM;
    if(dt>8000||dt<350){if(dt>8000)NEWARM=Date.now();sfx('deny');toast('End your saved run on floor '+R.depth+'?','Press again to end it and start a new one'+(g?'. You keep its '+g+' gold':'')+'. Choose Continue run to go on with it.');return}
    NEWARM=0;save.gold+=g;const k=save.keep||(save.keep={});k[R.cls]=[...new Set([...(k[R.cls]||[]),...(R.pl.cards||[]).filter(id=>keepable(id)&&id!==R.pl.prep)])]}
  startRun(cls,fl)}
function runContinue(){const R=save.run;if(!R)return;const h=save.heat,d=save.diff;RUNCONT=true;try{if(R.heat)save.heat=R.heat.slice();if(R.diff!=null)save.diff=R.diff;startRun(R.cls,R.depth)}finally{RUNCONT=false;save.heat=h;save.diff=d;if(h===undefined)delete save.heat;if(d===undefined)delete save.diff}
  const p0={wep:pl.wep,bHp:pl.bHp,bArmor:pl.bArmor};if(R.FINAL)FINAL=R.FINAL;for(const k in R.pl)pl[k]=JSON.parse(JSON.stringify(R.pl[k]));for(const k in p0)pl[k]=Math.max(pl[k]||0,p0[k]);// gear bought at camp since then counts
  pl.cards=(pl.cards||[]).filter(id=>CARD[id]);if(pl.rel)pl.rel=pl.rel.filter(id=>RELIC[id]);if(pl.wpns){pl.wpns=pl.wpns.filter(w=>w==='base'||AW[w]);if(!pl.wpns.length)pl.wpns=['base'];if(!pl.wpns[pl.wi]){pl.wi=0;pl.alt=null}}
  if(R.soulCd)pl.soulCd=tk+R.soulCd;if(typeof applyAlt==='function')applyAlt(pl);restat();
  if(R.RS&&RS)Object.assign(RS,R.RS);if(R.heat&&typeof RUNHEAT!=='undefined')RUNHEAT=R.heat.slice();
  if(R.xm&&typeof XM!=='undefined'&&XM)Object.assign(XM,R.xm);if(R.snow&&typeof XM!=='undefined'&&XM){XM.snow=true;XM.done=true}
  /* the floor again, now that the hero has their own boons (foes' health depends on them) */
  flNext(R.fl);mode='trans';try{genLevel();cardOnFloor()}finally{flNext();mode='play'}try{flApply(R.fl)}catch(e){}pl.swUsed=!!R.pl.swUsed;
  if(R.crew){crewDone=true;comOrder=ORDERS[R.ord]?R.ord:'follow';for(const c of R.crew)try{const m=c.id&&(save.crew||[]).find(m=>m.id===c.id);if(c.id&&!m)continue;const a=m?spawnCrew(m,allySpot(),pl.y-20):newAlly(c.k,allySpot(),pl.y-20);if(!m&&c.name)a.name=c.name;a.hp=clamp(c.hp||a.max,1,a.max)}catch(e){}}
  else if(!(save.crewSel||[]).length)for(const k of R.hire||[])try{newAlly(k,pl.x-14,pl.y-20)}catch(e){}
  restat();pl.hp=Math.min(pl.max,Math.max(1,R.pl.hp||pl.max));save.run=R;// kept until the next save, in case the game closes now
  hudKey='';toast('Run continued','Floor '+depth+', '+FLOORS[depth-1]+'. '+(R.fl&&R.fl.h===FLH?'Just as you left it.':'You start at the beginning of the floor.'))}
function runSaveQuit(){if(!runSave()){toast('Can\'t save this run','Daily runs, weekly runs and online games can\'t be saved.');return}
  /* the gold and shards picked up so far come to camp, to spend now (they used to stay shut inside the saved run) */
  {const R=save.run,g=Math.max(0,(R.pl.gold||0)-giftBack(R.pl,R.depth)),got=Math.round(g*(R.goldX||1)),n=R.pl.shards||0;
    if(g||n){save.gold+=got;save.shards=(save.shards||0)+n;R.pl.gold-=g;R.pl.shards=0;R.pl.banked=(R.pl.banked||0)+g;pl.gold=R.pl.gold;pl.shards=0;saveGame();
      setTimeout(()=>toast('Brought back to camp',[got?nf(got)+' gold':'',n?n+' Ember Shard'+(n>1?'s':''):''].filter(Boolean).join(' and ')),300)}}
  setPaused(false);mode='dead';enemies=[];allies=[];proj=[];dsh=[];/* nothing goes on fighting (and earning xp) behind the camp */$('hud').hidden=true;$('bossbar').hidden=true;$('runstats').hidden=true;
  $('ovt').textContent='Camp';$('ovt').style.color='#c9a24a';$('ovp').textContent='Your run is saved. Continue it from camp whenever you like.';buildHub();$('ov').hidden=false}
{const _bp=buildPause;buildPause=function(){const r=_bp.apply(this,arguments);try{if(runSaveOk()){const pm=$('pause'),ab=pm.querySelector('.danger');
  if(ab&&!pm.querySelector('.savequit')){const b=mkBtn('Save and leave','go alt savequit',runSaveQuit);b.title='Back to camp with your gold and shards. Continue this run later from camp.';ab.before(b)}}}catch(e){}return r}}
{const _bh=buildHub;buildHub=function(){const r=_bh.apply(this,arguments);try{const R=save.run,ov=$('ov');if(!R||!ov.classList.contains('camp')||ov.querySelector('.runcont'))return r;
  const foot=ov.querySelector('.cfoot');if(!foot)return r;const d=cEl('div','runcont'),when=new Date(R.at).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
  d.append(cEl('span','',`Saved run: ${CLS[R.cls]?.name||R.cls}, floor ${R.depth}, ${nf(R.pl.gold)} gold, ${(R.pl.cards||[]).length} ${(R.pl.cards||[]).length===1?'boon':'boons'}. Saved ${when}.`));
  const b=mkBtn('Continue run','go',runContinue);d.append(b);foot.querySelector('.chint')?.remove();foot.prepend(d)}catch(e){}return r}}
/* the page warning on close isn't needed once the run is saved: closing saves it */
addEventListener('beforeunload',e=>{try{if(runSave()){e.stopImmediatePropagation()}}catch(err){}},true);

/* ---------- Sword and Shield ---------- */
{const S={id:'shield',n:'Sword and Shield',d:'Blows from the front do half damage while you aren\'t attacking. Red blows still land in full. The sword hits 10% softer.'};
  for(const k of['knight','paladin'])if(ALTW[k]&&!ALTW[k].some(w=>w.id==='shield'))ALTW[k].push({...S});AW.shield={...S,cls:'knight'};
  save.altU=save.altU||{};save.altU.shield=1}
{const _a=applyAlt;applyAlt=function(p){const r=_a.apply(this,arguments);if(p&&p.alt==='shield')for(const s of KSW)s.d*=.9;return r}}
{const _hp=hurtPlayer;hurtPlayer=function(d,fromX,trap){const p=pl;if(p&&p.alt==='shield'&&!trap&&!(p.inv>0)&&p.state!=='dead'&&typeof d==='number'&&!redNow&&p.state!=='atk'&&p.state!=='roll'&&fromX!=null&&Math.sign(fromX-(p.x+5))===p.face){
  d=Math.max(1,Math.round(d*.5));burst(p.x+5+p.face*7,p.y+11,'#d8d0b8',6,{sp:1.4,life:12});sfx('clang',p.x)}return _hp.call(this,d,fromX,trap)}}
{const _dp=drawPl;drawPl=function(g,al){const r=_dp.apply(this,arguments);try{if(pl&&pl.alt==='shield'&&pl.state!=='dead'){const f=pl.face,x=r[0]+f*5,y=r[1]-15,up=pl.state==='atk'?2:0;
  g.save();g.translate(x,y-up);g.scale(f,1);g.fillStyle='#5a4028';g.beginPath();g.moveTo(-1,-6);g.lineTo(5,-6);g.lineTo(5,1);g.quadraticCurveTo(5,6,2,8);g.quadraticCurveTo(-1,6,-1,1);g.closePath();g.fill();
  g.fillStyle=(typeof CAPE!=='undefined'&&CAPE[pl.cls]?CAPE[pl.cls][0]:'#8a2a2a');g.beginPath();g.moveTo(0,-5);g.lineTo(4,-5);g.lineTo(4,1);g.quadraticCurveTo(4,5,2,6.8);g.quadraticCurveTo(0,5,0,1);g.closePath();g.fill();
  g.fillStyle='#d8b860';g.fillRect(1.6,-5,.8,11);g.fillRect(0,-1.2,4,.8);g.restore()}}catch(e){}return r}}

/* ---------- more boons ---------- */
const B3CARDS=[
 {id:'b3_iron',n:'Thick Hide',t:'boon',r:'c',d:'+2 armour and +10 maximum health.',st:s=>{s.armor+=2;s.hp+=10}},
 {id:'b3_keen',n:'Honed Edge',t:'boon',r:'c',d:'+10% damage.',st:s=>{s.dmg+=.1}},
 {id:'b3_quick',n:'Light Feet',t:'boon',r:'c',d:'+8% run speed, and your roll recharges 10% faster.',st:s=>{s.spd*=1.08;s.rollCd*=.9}},
 {id:'b3_greed',n:'Magpie',t:'boon',r:'c',d:'Foes drop 25% more gold.',st:s=>{s.goldX*=1.25}},
 {id:'b3_frost',n:'Winter\'s Bite',t:'boon',r:'r',d:'Your hits have a 25% chance to chill foes.',hit:['chill',.25,1]},
 {id:'b3_venom',n:'Venom Coat',t:'boon',r:'r',d:'Your hits have a 25% chance to poison foes.',hit:['poison',.25,1]},
 {id:'b3_flame',n:'Ember Edge',t:'boon',r:'r',no:['pyro'],d:'Your hits have a 20% chance to set foes burning.',hit:['burn',.2,1]},
 {id:'b3_feast',n:'Feast',t:'boon',r:'r',d:'Every kill heals 3.',st:s=>{s.life+=3}},
 {id:'b3_focus',n:'Deep Focus',t:'boon',r:'r',d:'Your special recharges 20% faster and hits 15% harder.',st:s=>{s.spCd*=.8;s.spDmg+=.15}},
 {id:'b3_giant',n:'Giant\'s Heart',t:'boon',r:'r',d:'+40 maximum health, and you take 5% less damage.',st:s=>{s.hp+=40;s.taken*=.95}},
 {id:'b3_reaper',n:'The Reaper',t:'boon',r:'l',d:'+60% damage to foes under 30% health, +12% critical chance, and every kill heals 4.',st:s=>{s.exec=1;s.crit+=.12;s.life+=4}},
 {id:'b3_titan',n:'Titan\'s Blood',t:'boon',r:'l',d:'+25% damage, +40 maximum health and +3 armour.',st:s=>{s.dmg+=.25;s.hp+=40;s.armor+=3}}];
CARDS.push(...B3CARDS);for(const c of B3CARDS)CARD[c.id]=c;
/* status-on-hit for every boon but the boss boons (their own handler does those) */
{const _de=damageEnemy;damageEnemy=function(e,d,dir,kb,o){const r=_de.apply(this,arguments);try{if(pl&&e&&!e.dead&&!(o&&(o.dot||o.trap))&&pl.cards){for(const id of pl.cards){const c=CARD[id];if(c&&c.hit&&c.r!=='b'&&Math.random()<c.hit[1])addStatus(e,c.hit[0],c.hit[2])}}}catch(err){}return r}}
/* ---------- more relics ---------- */
const B3RELICS=[
 {id:'r3_horn',n:'Drinking Horn',d:'Flasks heal 25% more.',ic:'flask',c:'#c89050',st:s=>{s.flaskX=(s.flaskX||1)*1.25}},
 {id:'r3_gauntlet',n:'Steel Gauntlet',d:'+10% damage and +1 armour.',ic:'buckle',c:'#a0a8b4',st:s=>{s.dmg+=.1;s.armor+=1}},
 {id:'r3_feather',n:'Owl Feather',d:'+8% run speed and +5% critical chance.',ic:'feather',c:'#d8d0c0',st:s=>{s.spd*=1.08;s.crit+=.05}},
 {id:'r3_heart',n:'Stone Heart',d:'+35 maximum health.',ic:'heart',c:'#8a8278',st:s=>{s.hp+=35}},
 {id:'r3_purse',n:'Bottomless Purse',d:'Foes drop 30% more gold.',ic:'coin',c:'#e0c060',st:s=>{s.goldX*=1.3}},
 {id:'r3_rune',n:'Rune of Haste',d:'Your special recharges 15% faster, and your roll 15% faster.',ic:'glass',c:'#8ac8e8',st:s=>{s.spCd*=.85;s.rollCd*=.85}},
 {id:'r3_tooth',n:'Wolf Tooth',d:'Every kill heals 2, and +6% critical chance.',ic:'tooth',c:'#e8e0c8',st:s=>{s.life+=2;s.crit+=.06}},
 {id:'r3_ward',n:'Warding Charm',d:'You take 10% less damage.',ic:'bell',c:'#9ab0e0',st:s=>{s.taken*=.9}}];
for(const R of B3RELICS){RELICS.push(R);RELIC[R.id]=R}

/* ---------- two more skills in every branch ---------- */
const TREE5=[[{n:'Mastery',d:'+6% damage per rank.',m:3,ap:(s,r)=>{s.dmg+=.06*r}},{n:'Killer Instinct',d:'+4% critical chance per rank.',m:3,ap:(s,r)=>{s.crit+=.04*r}}],
             [{n:'Fortitude',d:'+12 maximum health and +1 armour per rank.',m:3,ap:(s,r)=>{s.hp+=12*r;s.armor+=r}},{n:'Scavenger',d:'Every kill heals 1 per rank.',m:3,ap:(s,r)=>{s.life+=r}}],
             [{n:'Focus',d:'Your special recharges 6% faster and hits 6% harder per rank.',m:3,ap:(s,r)=>{s.spCd*=1-.06*r;s.spDmg+=.06*r}},{n:'Fleet',d:'+4% run speed and a 5% quicker roll per rank.',m:2,ap:(s,r)=>{s.spd*=1+.04*r;s.rollCd*=1-.05*r}}]];
const TREE5AP={};
for(const c in TREE){const T=TREE[c];if(!Array.isArray(T))continue;T.forEach((br,i)=>{if(!br||!br.s)return;const L=TREE5[i%3];L.forEach((n,j)=>{const id=`t5_${c}_${i}_${j}`;if(br.s.some(x=>x.id===id))return;br.s.push({id,n:n.n,d:n.d,m:n.m});TREE5AP[id]=n.ap})})}
{const _st=stats;stats=function(p){const s=_st(p);const R=p.ranks||{};for(const id in TREE5AP){const r=R[id]||0;if(r>0)TREE5AP[id](s,r)}
  const X=p.rx;if(X){s.armor+=X.armor||0;s.crit+=X.crit||0;if(X.spd)s.spd*=1+X.spd;s.life+=X.life||0;s.hp+=X.hp||0;s.taken*=1-Math.min(.5,X.taken||0)}return s}}

/* ---------- the Peddler's extra wares: two of these each visit ---------- */
const WARES3=[
 {k:'x_plate',n:'Iron Plates',d:'+3 armour, and you take 4% less damage for the rest of this run.',b:80,go:()=>{(pl.rx=pl.rx||{}).armor=(pl.rx.armor||0)+3;pl.rx.taken=(pl.rx.taken||0)+.04}},
 {k:'x_vigor',n:'Troll Broth',d:'+25 maximum health for the rest of this run.',b:85,go:()=>{(pl.rx=pl.rx||{}).hp=(pl.rx.hp||0)+25;pl.hp+=25}},
 {k:'x_flask',n:'Spare Flask',d:'Carry one more flask, and it comes full.',b:95,go:()=>{pl.potMax++;pl.pot++}},
 {k:'x_lens',n:'Hunter\'s Lens',d:'+10% critical chance for the rest of this run.',b:80,go:()=>{(pl.rx=pl.rx||{}).crit=(pl.rx.crit||0)+.1}},
 {k:'x_boots',n:'Oiled Boots',d:'+6% run speed for the rest of this run.',b:70,go:()=>{(pl.rx=pl.rx||{}).spd=(pl.rx.spd||0)+.06}},
 {k:'x_leech',n:'Leech Jar',d:'Every kill heals 2 for the rest of this run.',b:90,go:()=>{(pl.rx=pl.rx||{}).life=(pl.rx.life||0)+2}},
 {k:'x_merc',n:'Sellsword\'s Contract',d:'A recruit fights beside you for the rest of this run.',b:60,go:()=>{if(typeof newAlly==='function')newAlly(save.hirePick&&HIRE[save.hirePick]?save.hirePick:pick(['sell','bow','witch']),pl.x-14,pl.y-20)}},
 {k:'x_map',n:'Treasure Map',d:'Leads to buried gold: you get back nearly twice what you paid.',b:40,go:it=>{const n=Math.round((it&&it.p?it.p:40)*1.8);const gx=pl.st&&pl.st.goldX;pl.gold+=Math.max(0,n-6);num(pl.x+5,pl.y-22,'+'+n+' gold','#ffd24a',1.1);if(pl.st)pl.st.goldX=1;try{dropCoins(pl.x+5,pl.y-6,6)}finally{if(pl.st)pl.st.goldX=gx}}}];
{const _ms=merStock;merStock=function(){const L=_ms.apply(this,arguments);try{const W=WARES3.slice(),out=[];while(out.length<2&&W.length){const w=W.splice(ri(0,W.length-1),1)[0];out.push({k:w.k,n:w.n,d:w.d,p:merPrice(w.b)})}L.push(...out)}catch(e){}return L}}
{const _bw=buyWare;buyWare=function(i){const it=MER&&MER.stock[i];const W=it&&!it.sold&&WARES3.find(w=>w.k===it.k);if(!W)return _bw.apply(this,arguments);
  if(pl.gold<it.p){merLine('poor');sfx('deny');buildShop();return}pl.gold-=it.p;it.sold=1;if(RS)RS.spent=(RS.spent||0)+it.p;sfx('coin');sfx('level');W.go(it);restat();hudKey='';toast(W.n,W.d);merLine('buy');buildShop()}}
