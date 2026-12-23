/* Deepdelve: Game tick and fixed-timestep main loop. */
/* =========================== tick =========================== */
function tick(){
  pollPad();
  if(setOpen){if(pressed.has('P'))closeSettings();pressed.clear();return}
  if(achOpen){if(pressed.has('P'))closeAch();pressed.clear();return}
  if(pressed.has('M'))toggleMute();
  tk++;
  if(pressed.has('P')&&treeOpen){closeTree();pressed.delete('P')}
  if(atCamp()&&!treeOpen){for(const[i,k]of['c1','c2','c3','c4','c5','c6','c7','c8','c9'].entries())if(pressed.has(k)){selCls=Object.keys(CLS)[i];buildHub()}if(pressed.has('En')){pressed.clear();newRun(selCls,(save.cp&&save.cp[selCls])||1);return}}
  if(pressed.has('T')&&!paused&&(mode==='play'||atCamp())){treeOpen?closeTree():openTree()}
  if(pressed.has('P')){if(treeOpen)closeTree();else if(mode==='play')setPaused(!paused)}
  if(paused||treeOpen){pressed.clear();return}
  if(bi&&pressed.has('En'))bi.skip=1;
  if(pl){const B=FEEL.buf;if(pressed.has('J'))pl.jb=B.jump;if(pressed.has('A'))pl.ab=B.attack;if(pressed.has('O'))pl.rb=B.roll;if(pressed.has('F'))pl.fb=B.flask;if(pressed.has('S'))pl.sb=B.special;if(pressed.has('B'))pl.pb=B.parry}
  pressed.clear();
  if(fade!==fadeTo){fade=appr(fade,fadeTo,1/18);if(fade===1&&onFaded){const f=onFaded;onFaded=null;f()}}
  if(!pl||mode==='title')return;
  shake*=FEEL.shakeDecay;kick.x*=FEEL.kickDecay;kick.y*=FEEL.kickDecay;if(shake<.3)shake=0;if(flashR>0)flashR--;
  pl.px=pl.x;pl.py=pl.y;cam.px=cam.x;cam.py=cam.y;
  lb=appr(lb,bi||(vq&&vq.t<150)?1:0,1/22);if(flashW>0)flashW--;
  for(const e of enemies){e.px=e.x;e.py=e.y}for(const c of coins){c.px=c.x;c.py=c.y}
  if(vq){vq.t++;if(vq.t===70)bossReward();if(vq.t===110&&ARN){ARN.opening=1;for(let y=3;y<ARN.fy;y++)tl[y*LW+ARN.gx]=0;sfx('gate')}if(vq.t>220)vq=null}
  if(ARN&&ARN.opening){ARN.gate=appr(ARN.gate,0,.025);if(!ARN.gate)ARN.opening=0}
  if(slowT>0)slowT--;
  if(stop>0){stop--;eachP(p=>{if(p.state==='roll')p.rollStart++});return}/* a freeze (a hireling's kill, say) doesn't use up a roll's safe frames */
  if(mode==='play'&&ARN&&!bi&&boss&&boss.sleep&&pl.x>ARN.trig&&pl.state!=='dead'&&pl.state!=='roll')startIntro();
  if(bi){updIntro();if(pl.state==='cine'){pl.vx=appr(pl.vx,bi&&bi.t<24?1.3:0,.12);pl.face=bi&&bi.t<24?1:Math.sign(boss.x-pl.x)||1}}
  if(mode==='play'||mode==='dead'||mode==='win'){
    updatePlayer();updHazards();
    for(const e of enemies)if(anyP(q=>Math.abs(e.x-q.x)<VW*1.2)||e.aggro)updEnemy(e);
    enemies=enemies.filter(e=>!e.dead||e.dt<26);
    updProj();updCoins();
    if(mode==='play'&&RS)RS.t++;
  }
  updParts();
  cam.look=appr(cam.look,pl.face*(pl.spr>30?80:34),pl.spr>30?2.4:1.2);
  let tx=clamp(pl.x+5+cam.look-VW/2,0,LW*TS-VW),ty=clamp(pl.y+10-VH*.56,0,LH*TS-VH);
  if(bi&&bi.t>36&&bi.t<215){tx=clamp(boss.x+boss.w/2-VW/2,0,LW*TS-VW);ty=clamp(boss.y+boss.h/2-VH*.55,0,LH*TS-VH)}
  else if(ARN&&boss&&!boss.dead&&boss.aggro){tx=clamp((pl.x+boss.x+boss.w/2)/2-VW/2,ARN.l-TS*3,LW*TS-VW)}
  cam.x+=(tx-cam.x)*.1;cam.y+=(ty-cam.y)*.08;
}

if(location.hash==='#dbg')window.DD={get pl(){return pl},get boss(){return boss},get ARN(){return ARN},get bi(){return bi},get vq(){return vq},get depth(){return depth},set depth(v){depth=v},startRun,genLevel,startIntro,killEnemy,damageEnemy,spawn,get enemies(){return enemies},get door(){return door}};
/* ---------- fixed-timestep loop: 60 game steps per second on every screen ---------- */
let acc=0,last=performance.now();
// One bad frame must never stop the game: the next frame is always asked for first.
let loopErr=0,perfEma=16.7,perfSlow=0,perfTold=false;
function perfWatch(now){const dt=now-(perfWatch.l||now);perfWatch.l=now;if(dt>0&&dt<500)perfEma=perfEma*.97+dt*.03;if(perfEma>30&&mode==='play'&&!paused)perfSlow++;else if(perfEma<=30)perfSlow=Math.max(0,perfSlow-2);
  if(perfSlow>400&&!perfTold){perfTold=true;try{if(K>2)toast('Running slowly?','Settings has a Low graphics switch that makes the game smoother.')}catch(e){}}}
/* a full-screen menu dims the dungeon to a tenth or less, so behind one it is drawn every fourth frame, and held still between two game steps */
let backN=0;
function drawGame(al){const back=!titleOn&&!introOn&&(paused||treeOpen||atCamp());if(!back)backN=0;else if(backN++%4)return;render(back?1:al)}
function loop(now){
  requestAnimationFrame(loop);if(typeof titleOn==='undefined'){last=now;return}/* on a slow connection the scripts after this one are still on their way */
  try{
    acc+=Math.min(250,now-last)*(slowT>0&&fxOn.slow()?.38:1);last=now;
    let n_=0;while(acc>=STEP&&n_<4){tick();acc-=STEP;n_++}if(acc>STEP*4)acc=STEP;/* a slow computer drops to slow motion instead of running a pile of catch-up steps per frame */
    perfWatch(now);
    drawGame(acc/STEP);hud();
    if(n_&&!$('ov').hidden)drawPreviews();/* once per game step, so the heroes don't move faster on a 120 or 144 Hz screen */
  }catch(e){acc=0;if(loopErr++<5)console.error(e)}
}
requestAnimationFrame(loop);
