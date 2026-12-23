/* Deepdelve: several heroes in one world. Single-player leaves PLAYERS empty and nothing here runs.
   In co-op every hero is a full player object (its own class, gear, cards, statuses, cooldowns) and pl is
   swapped to whichever hero is being simulated. See "Multiplayer design" in MULTIPLAYER.md. */
const MP={kind:null,roster:[],focus:0};// kind: 'local' (couch), 'host', 'client'; roster: who starts the next run
function newInp(src,pad){return{src,pad:pad??-1,held:{},pressed:new Set(),aim:null}}
const heroName=i=>MP.roster[i]&&MP.roster[i].name||'Player '+(i+1);
/* build a hero for slot i from this computer's save (couch co-op heroes all come from the local save) */
function mkHero(cls,i,o={}){const p=newPlayer(cls);p.pid=i;p.col=MPF.colors[i];p.name=o.name||heroName(i);p.inp=newInp(o.src||'pad',o.pad);if(o.cos)p.cos=o.cos;p.x=pl?pl.x:0;p.y=pl?pl.y:0;return p}
function placeHeroes(anchor){anchor=anchor||PLAYERS[0]||pl;if(!anchor)return;let n=0;
  for(const p of PLAYERS){if(p===anchor||p.gone)continue;n++;let x=anchor.x-n*14;const tx=Math.floor((x+5)/TS);if(tx<1||solid(tx,Math.floor((anchor.y+10)/TS)))x=anchor.x+n*10;
    p.x=x;p.y=anchor.y;p.px=p.x;p.py=p.y;p.vx=p.vy=0;p.face=anchor.face;p.safe={x:p.x,y:p.y};p.cape=mkChain(7,p.x,p.y+6,3.1);p.plume=mkChain(4,p.x,p.y-2,2.3)}}
function mpClear(){PLAYERS=[];MP.kind=null}
const liveHeroes=()=>PLAYERS.filter(p=>!p.gone&&p.state!=='dead'&&!p.down);

/* ---------- start a run with everyone in the roster ---------- */
{const _sr=startRun;startRun=function(cls,fl,dly){
  PLAYERS=[];
  const r=_sr.apply(this,arguments);
  if(MP.kind==='local'&&MP.roster.length>1&&pl){
    pl.pid=0;pl.col=MPF.colors[0];pl.name=heroName(0);pl.inp=newInp('kb');
    PLAYERS=[pl];for(let i=1;i<MP.roster.length;i++){const R=MP.roster[i];PLAYERS.push(mkHero(R.cls,i,{pad:R.pad,src:R.src==='bot'?'bot':'pad',name:R.name}))}
    placeHeroes(pl);hudKey=''}
  return r}}
/* every new floor: everyone arrives together; heroes who fell on the last floor come back */
{const _gl=genLevel;genLevel=function(){const r=_gl.apply(this,arguments);
  if(PLAYERS.length&&pl){const a=pl;for(const p of PLAYERS){if(p.gone)continue;if(p.state==='dead'||p.down){p.state='normal';p.down=0;p.hp=Math.max(1,Math.round(p.max*.5));p.t=0;p.inv=60}}placeHeroes(a)}
  return r}}
/* the run only ends when no hero is left standing */
{const _er=endRun;endRun=function(won){if(PLAYERS.length&&!won&&liveHeroes().length)return;return _er.apply(this,arguments)}}

/* ---------- the tick: rotating focus for modules that act inside tick wrappers ---------- */
let mpRot=0,mpPrevBi=null,mpSkipPad=false;
{const _pp=pollPad;pollPad=function(){if(mpSkipPad)return;return _pp()}}
function setGlobalInput(h,pr){for(const k in held)delete held[k];Object.assign(held,h);pressed.clear();if(pr)for(const k of pr)pressed.add(k)}
{const _t=tick;tick=function(){
  if(!PLAYERS.length)return _t();
  pollPad();mpSkipPad=true;// player 1's controller (if any) reads into the keyboard hero before inputs are swapped
  const kb={...held};
  for(const p of PLAYERS){if(!p.inp)continue;if(p.inp.src==='kb'){p.inp.held=kb;for(const k of pressed)p.inp.pressed.add(k)}p.px=p.x;p.py=p.y}
  if(typeof pollHeroPads==='function')pollHeroPads();
  if(typeof netInputs==='function')netInputs();
  const live=PLAYERS.filter(p=>!p.gone&&!(p.inp&&p.inp.src==='net')),f=live.length?live[(mpRot++)%live.length]:PLAYERS[0];// remote heroes never take the focus: their presses can't open this screen's menus
  setGlobalInput(f.inp?f.inp.held:{},f.inp?f.inp.pressed:null);if(f.inp)f.inp.pressed.clear();
  pl=f;
  try{_t()}finally{mpSkipPad=false;setGlobalInput(kb,null);pl=mpView()}
  mpAfterTick();
}}
/* the hero the camera, HUD and sounds follow on this screen */
function mpView(){return PLAYERS.find(p=>p.pid===MP.focus&&!p.gone)||PLAYERS.find(p=>!p.gone)||PLAYERS[0]}
function mpAfterTick(){
  // boss intro: everyone is pulled into the arena with the hero who triggered it, and stands still for it
  if(bi&&!mpPrevBi){const a=PLAYERS.find(p=>p.state==='cine')||pl;for(const p of PLAYERS)if(p!==a&&!p.gone){if(p.state==='dead'||p.down){p.state='normal';p.down=0;p.hp=Math.max(1,Math.round(p.max*.3))}p.x=clamp(a.x-14*(p.pid+1),ARN?ARN.l+4:a.x,a.x);p.y=a.y;p.vx=p.vy=0;p.px=p.x;p.py=p.y;p.cape=mkChain(7,p.x,p.y+6,3.1)}}
  if(bi)for(const p of PLAYERS)if(!p.gone&&p.state!=='dead'){p.state='cine';p.inv=9999;p.vx*=.8}
  if(!bi&&mpPrevBi)for(const p of PLAYERS)if(p.state==='cine'){p.state='normal';p.inv=30}
  mpPrevBi=bi;
  if(MP.kind==='local'&&mode==='play')mpLeash();
  if(MP.kind!=='client')mpCamera();
}

/* ---------- per-hero simulation ---------- */
// put on last, around what every later script adds (new heroes' specials, swimming, wind, ledge help, boons), so all of it runs for each hero and not only the host's
addEventListener('DOMContentLoaded',()=>{const _u=updatePlayer;updatePlayer=function(){
  if(!PLAYERS.length||MP.kind==='client')return _u();
  const f=pl,saved={...held},mOn=mouse.on,pa=padAim;
  try{for(const p of PLAYERS){if(p.gone)continue;pl=p;if(typeof applyAlt==='function')applyAlt(p);// swing tables follow each hero's own weapon
    if(p!==f&&p.inp){setGlobalInput(p.inp.held,null);const B=FEEL.buf,pr=p.inp.pressed;
      if(pr.has('J'))p.jb=B.jump;if(pr.has('A'))p.ab=B.attack;if(pr.has('O'))p.rb=B.roll;if(pr.has('F'))p.fb=B.flask;if(pr.has('S'))p.sb=B.special;if(pr.has('B'))p.pb=B.parry;
      for(const k of['J','A','O','F','S','B'])pr.delete(k)}
    else setGlobalInput(f.inp&&p===f?f.inp.held:saved,null);
    // only the keyboard hero aims with the mouse; controller heroes aim with their own right stick
    mouse.on=p.inp&&p.inp.src==='kb'?mOn:false;padAim=p.inp&&p.inp.src!=='kb'?p.inp.aim:(p.inp&&p.inp.src==='kb'?null:pa);
    if(typeof mpPreHero==='function')mpPreHero(p);
    const n0=proj.length,g0=ghosts.length;
    try{_u()}finally{for(let i=n0;i<proj.length;i++){const a=proj[i];if(a&&a.own&&a.pid==null)a.pid=p.pid}for(let i=g0;i<ghosts.length;i++)ghosts[i].cls=p.cls}}
  }finally{pl=f;if(typeof mpPostHeroes==='function')mpPostHeroes();if(typeof applyAlt==='function')applyAlt(f);mouse.on=mOn;padAim=pa;setGlobalInput(saved,null)}
}});
/* ---------- enemies pick a hero to hunt ---------- */
function targetOf(e){
  let t=heroOf(e.tgtP);
  const ok=p=>p&&!p.gone&&p.state!=='dead'&&!p.down;
  const lost=p=>p&&p.invis>0&&!ET[e.k].isBoss;/* a hidden Rogue is the last one a foe goes for */
  if(!ok(t)||!(e.tgtT>tk)||lost(t)){let b=null,bd=1e9;const cx=e.x+e.w/2,cy=e.y+e.h/2;
    for(const p of PLAYERS){if(!ok(p))continue;let d=Math.abs(p.x+5-cx)+Math.abs(p.y+p.h/2-cy)*.7;if(lost(p))d+=9e3;if(p===t)d*=.8;// a little loyal to the current target
      if(ET[e.k].isBoss&&e.splitN>0&&p===t)d*=3;if(d<bd){bd=d;b=p}}
    if(b){e.tgtP=b.pid;e.tgtT=tk+MPF.targetSwitch}t=b||PLAYERS.find(ok)||PLAYERS.find(p=>!p.gone)}
  return t}
{const _ue=updEnemy;updEnemy=function(e){
  if(!PLAYERS.length||MP.kind==='client')return _ue(e);
  const t=targetOf(e),o=pl,n0=proj.length,st0=e.st;pl=t;
  try{return _ue(e)}finally{for(let i=n0;i<proj.length;i++){const a=proj[i];if(a&&!a.own&&a.tp==null)a.tp=t.pid}
    // bosses: every few attacks, look for someone else, so nobody is ignored
    if(ET[e.k].isBoss&&e.st!==st0&&/rest|recover/.test(e.st||'')){e.splitN=((e.splitN||0)+1)%MPF.bossSplitEvery;if(e.splitN===0)e.tgtT=0}
    pl=o}}}
/* ---------- couch co-op camera and leash ---------- */
function mpCamera(){
  let L=liveHeroes().length?liveHeroes():PLAYERS.filter(p=>!p.gone);if(MP.kind!=='local')L=[mpView()];if(!L.length)return;
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const p of L){x0=Math.min(x0,p.x);x1=Math.max(x1,p.x+p.w);y0=Math.min(y0,p.y);y1=Math.max(y1,p.y+p.h)}
  const cx=(x0+x1)/2,cy=(y0+y1)/2;
  let tx=clamp(cx-VW/2,0,LW*TS-VW),ty=clamp(cy-VH*.56,0,LH*TS-VH);
  if(bi&&bi.t>36&&bi.t<215&&boss){tx=clamp(boss.x+boss.w/2-VW/2,0,LW*TS-VW);ty=clamp(boss.y+boss.h/2-VH*.55,0,LH*TS-VH)}
  else if(ARN&&boss&&!boss.dead&&boss.aggro){tx=clamp((cx+boss.x+boss.w/2)/2-VW/2,ARN.l-TS*3,LW*TS-VW)}
  cam.x=cam.px+(tx-cam.px)*.1;cam.y=cam.py+(ty-cam.py)*.08;
  if(MP.kind!=='local')return;
}
function mpLeash(){
  const L=liveHeroes();if(L.length<2)return;
  for(const p of L){const O=L.filter(q=>q!==p),cx=O.reduce((s,q)=>s+q.x,0)/O.length,d=p.x-cx;
    if(Math.abs(d)>MPF.leashTeleport){const a=O.reduce((b,q)=>Math.abs(q.x-p.x)<Math.abs(b.x-p.x)?q:b,O[0]);
      burst(p.x+5,p.y+12,p.col||'#fff',16,{sp:2,glow:1,life:22});p.x=a.x-6*Math.sign(d);p.y=a.y-2;p.vx=p.vy=0;p.px=p.x;p.py=p.y;p.cape=mkChain(7,p.x,p.y+6,3.1);burst(p.x+5,p.y+12,p.col||'#fff',16,{sp:2,glow:1,life:22});sfx('blink')}
    else if(Math.abs(d)>MPF.leash){const pull=Math.min((Math.abs(d)-MPF.leash)*.05,2.2);const nx=p.x-Math.sign(d)*pull,ex=Math.floor((d>0?nx:nx+p.w)/TS);if(!solid(ex,Math.floor((p.y+2)/TS))&&!solid(ex,Math.floor((p.y+p.h-2)/TS)))p.x=nx;if(Math.sign(p.vx)===Math.sign(d))p.vx*=.6;
      if(tk%6===0)parts.push({x:p.x+5-Math.sign(d)*6,y:p.y+rf(4,20),vx:-Math.sign(d)*.6,vy:0,g:0,life:16,max:16,c:p.col||'#fff',s:.8,glow:1,fric:.96})}}}
/* test helper (console): add a hero driven by nothing, to check the multi-hero world */
function mpTestAdd(cls){if(!pl)return;if(!PLAYERS.length){pl.pid=0;pl.col=MPF.colors[0];pl.name=heroName(0);pl.inp=newInp('kb');PLAYERS=[pl];MP.kind=MP.kind||'local'}
  const p=mkHero(cls||'ranger',PLAYERS.length,{src:'test'});PLAYERS.push(p);placeHeroes(PLAYERS[0]);return p}
