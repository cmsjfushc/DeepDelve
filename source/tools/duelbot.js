/* Deepdelve duel balance bots (test builds only; paste or inject into a #dbg page).
   DUELSIM(a, b, n, opts) plays n first-to-1 couch duels between two scripted heroes of classes a and b,
   swapping sides each match and cycling the arenas (hazards off). Returns {a, b, winsA, winsB, draws, avgSec}.
   The bots approach to their class's range, attack, roll out of telegraphed swings and incoming shots,
   parry sometimes (Knight), use specials when in range and drink below 35% health. */
(function(){
const RANGE={knight:16,rogue:14,ranger:105,pyro:100,cave:17};
function botStep(p,o,I,rng){
  for(const k of['L','R','A','O','J','S','B','F','D'])I.held[k]=false;
  if(I.jt>0){I.held.J=true;I.jt--}if(I.cool>0)I.cool--;// hold jump for a full-height jump
  if(p.state==='dead'||p.state==='cine'||o.state==='dead')return;
  const dx=(o.x+5)-(p.x+5),ad=Math.abs(dx),dir=Math.sign(dx)||1,dy=o.y-p.y,k=fam(p),want=RANGE[k],ranged=want>50;// the newer heroes fight like the hero they are built on
  const press=q=>{I.pressed.add(q);I.held[q]=true;if(q==='J')I.jt=14};
  if(p.hp<p.max*.35&&p.pot>0&&rng()<.05)press('F');
  // incoming danger: the opponent swinging at us, or one of its shots closing in
  const swing=o.state==='atk'&&ad<46&&Math.sign(-dx)===o.face;
  let shot=false;for(const a of proj)if(a.own&&a.pid===o.pid&&Math.abs(a.x-(p.x+5))<36&&Math.abs(a.y-(p.y+12))<24&&Math.sign((p.x+5)-a.x)===Math.sign(a.vx||1))shot=true;
  if((swing||shot)&&rng()<.5){
    if(k==='knight'&&swing&&rng()<.45){p.face=dir;press('B');return}
    if(p.rcd<=0){I.held[dir>0?'L':'R']=true;press('O');return}
    if(shot&&p.onGround){press('J');return}}
  if(Math.abs(dy)>40&&p.onGround&&dy<0&&rng()<.04)press('J');
  // no clear line to the target: close in (and the step rule below jumps any wall)
  let blocked=false;for(let i=1;i<8;i++){const x=p.x+5+dx*i/8,y=p.y+10+(o.y-p.y)*i/8;if(solid(Math.floor(x/TS),Math.floor(y/TS))){blocked=true;break}}
  if(ranged&&blocked){I.held[dir>0?'R':'L']=true}else
  if(ranged){
    const nearWall=(p.x<3*TS&&dir>0)||(p.x>(LW-4)*TS&&dir<0);
    if(ad<want-35&&!nearWall)I.held[dir>0?'L':'R']=true;
    else if(ad<want-35&&nearWall&&p.rcd<=0&&rng()<.2){I.held[dir>0?'R':'L']=true;press('O')}
    else if(ad>want+45)I.held[dir>0?'R':'L']=true;
    else{p.face=dir;// tap to shoot (a long hold would be the flamethrower or a charged shot); the Ranger sometimes charges
      if(I.chg>0){I.held.A=true;I.chg--}else if(p.state!=='atk'&&!(I.cool>0)){press('A');I.cool=10+Math.floor(rng()*10);if(k==='ranger'&&rng()<.25)I.chg=40;if(k==='pyro'&&ad<40&&rng()<.5)I.chg=30}}}
  else{
    if(I.chg>0){I.held.A=true;I.chg--;p.face=dir}else if(ad>want+6)I.held[dir>0?'R':'L']=true;else{p.face=dir;if(!(I.cool>0)){press('A');I.cool=6+Math.floor(rng()*7);if(rng()<.12)I.chg=34}}}
  if(p.scd<=0&&ad<(ranged?150:44)&&rng()<.05){p.face=dir;press('S')}
  // a step or ledge in the way: jump it
  const mv=I.held.R?1:I.held.L?-1:0;if(mv&&p.onGround){const fx=Math.floor((p.x+5+mv*9)/TS),fy=Math.floor((p.y+p.h-6)/TS);if(solid(fx,fy)||solid(fx,fy-1))press('J')}
  // stuck below or above for a while: climb or drop
  if(Math.abs(dy)>24&&p.onGround&&ad<70&&rng()<.06){if(dy<0)press('J');else{I.held.D=true;press('J')}}}
window.__bs=botStep;
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
window.DUELSIM=function(a,b,n=20,opt={}){
  const res={a,b,winsA:0,winsB:0,draws:0,secs:0,timeouts:[0,0,0,0]};const rng=mulberry(opt.seed||1234);const keep=Math.random;
  choosing=false;titleOn=false;$('title').hidden=true;
  for(let m=0;m<n;m++){const swap=m%2===1;
    MP.kind='local';MP.roster=[{cls:swap?b:a,name:'P1',src:'bot'},{cls:swap?a:b,name:'P2',src:'bot'}];selCls=swap?b:a;save.lock={cls:selCls,diff:1};
    window.COUCHDUEL={team:'ffa',first:1,arena:m%4,haz:false,draft:false,lc:false};
    mouse.on=false;duelStart();const A=PLAYERS[swap?1:0],B=PLAYERS[swap?0:1];let t=0;const g0={};// player 1's bot state lives here between frames
    while(DUEL&&DUEL.st!=='match'&&t<60*90){t++;
      const P0=PLAYERS[0],P1=PLAYERS[1];
      g0.held=held;g0.pressed=pressed;botStep(P0,P1,g0,rng);botStep(P1,P0,P1.inp,rng);
      tick()}
    res.secs+=t/60;
    if(!DUEL||DUEL.st!=='match'){res.timeouts[m%4]++;const fa=A.hp/A.max,fb=B.hp/B.max;if(Math.abs(fa-fb)<.05)res.draws++;else if(fa>fb)res.winsA++;else res.winsB++}
    else if(teamOf(A)===DUEL.mw)res.winsA++;else res.winsB++;
    duelEl().hidden=true;DUEL=null;PLAYERS=[];MP.kind=null;MP.roster=[];for(const k in held)held[k]=false;pressed.clear()}
  res.avgSec=+(res.secs/n).toFixed(1);delete res.secs;res.pctA=Math.round(100*(res.winsA+res.draws/2)/n);return res};
})();
