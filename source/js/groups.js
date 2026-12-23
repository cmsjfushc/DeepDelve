/* Deepdelve: fair fights in groups.
   Attack tokens: only a few normal foes may wind up at once (1 on floor 1); the rest circle and wait, melee foes
   drifting to your open side to flank. Foes never start an attack from off-screen, enemy shots coming from
   off-screen get an edge warning, and foes push apart so they don't stack. Ranged foes already back off. */
const tokenCap=()=>depth<=1?FEEL.tokens1:FEEL.tokens+(depth>=8?1:0)+(depth>=12?1:0);// a third and a fourth attacker in the Deeps
const onScreen=(e,m=0)=>e.x+e.w>cam.x-m&&e.x<cam.x+VW+m&&e.y+e.h>cam.y-m&&e.y<cam.y+VH+m;
const idleSt=st=>st==='walk'||st==='rest'||st==='under'||st==='pile';
function tokenTick(e){
  const T=ET[e.k];if(T.isBoss||e.dead||e.sleep)return;
  if(idleSt(e.st))e.tok=false;
  if(teleOf(e)&&!e.tok){
    const busy=enemies.filter(q=>q!==e&&q.tok&&!q.dead&&!ET[q.k].isBoss).length;
    if(busy>=tokenCap()||!onScreen(e,-4)){e.st=e.k==='burrower'?'under':'walk';e.t=0;e.pst=e.st;e.cd=Math.max(e.cd||0,ri(18,36));e.wait=ri(40,80);return}
    e.tok=true;e.wait=0}
}
function waitTick(e){
  if(!(e.wait>0)||e.st!=='walk'||e.dead||ET[e.k].isBoss)return;e.wait--;
  const px=pl.x+5,T=ET[e.k];
  if(!e.side){let l=0,r=0;for(const q of enemies)if(q!==e&&!q.dead&&q.aggro){if(q.x<px)l++;else r++}e.side=l<r?-1:r<l?1:(Math.sign(e.x-px)||1)}
  const ranged=FEEL.rangedFoes.includes(e.k),dist=ranged?FEEL.waitDistRanged:FEEL.waitDist+(e.id%4)*16,tx=px+e.side*dist,cx=e.x+e.w/2;
  if(T.fly){e.vx=clamp(e.vx+Math.sign(tx-cx)*.06,-1,1);return}
  if(Math.abs(tx-cx)>6)walk(e,Math.sign(tx-cx),(T.spd||1)*.8);else{e.vx=appr(e.vx,0,.2);e.face=Math.sign(px-cx)||e.face}
  if(e.wait===0)e.side=0;
}
/* a crowd nudges foes apart gently: a push never speeds a foe past 2.2 (it used to stack up and fling them across the screen), nor off an edge */
function sepPush(o,dv){if(o.stun>0)return;const nv=o.vx+dv;if(Math.abs(nv)>Math.abs(o.vx)&&Math.abs(nv)>2.2)return;if(o.onGround&&Math.sign(nv)===Math.sign(dv)&&blocked(o,Math.sign(dv)))return;o.vx=nv}
function separate(){
  const L=enemies.filter(e=>!e.dead&&!e.sleep&&!e.hide&&!ET[e.k].isBoss);
  for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(!!ET[a.k].fly!==!!ET[b.k].fly)continue;
    const dx=(b.x+b.w/2)-(a.x+a.w/2),min=(a.w+b.w)*.45;if(Math.abs(dx)<min&&Math.abs((a.y+a.h)-(b.y+b.h))<12){const s=Math.sign(dx)||(a.id<b.id?1:-1),f=FEEL.separate*(1-Math.abs(dx)/min);
      sepPush(a,-s*f);sepPush(b,s*f);
      if(ET[a.k].fly){a.vy-=.05;b.vy+=.05}}}
}
{const _ue=updEnemy;updEnemy=function(e){const v0=e.vx,w=e.wait>0&&e.st==='walk'&&!ET[e.k].fly;_ue(e);if(!e.dead&&!e.sleep&&!(e.stun>0)&&e.aggro){if(w&&e.wait>0&&e.st==='walk'&&!e.hw)e.vx=v0;/* undo the step toward you, or the two cancel out and it marches on the spot */waitTick(e)}if(!e.dead&&!ET[e.k].isBoss&&!(e.stun>0)&&Math.abs(e.vx)>12)e.vx=Math.sign(e.vx)*12}}
{const _up=updProj;updProj=function(){_up();if(mode==='play')separate()}}
/* edge warnings for enemy shots and wind-ups just off-screen */
function drawEdgeWarn(){
  if(!pl||mode!=='play')return;const S=K;
  const warn=(x,y,col)=>{const sx=clamp(x-cam.x,6,VW-6),sy=clamp(y-cam.y,10,VH-10),left=x<cam.x;X.setTransform(1,0,0,1,0,0);
    const a=.6+.4*Math.sin(tk*.4);X.fillStyle=`rgba(${col},${a})`;X.beginPath();const bx=sx*S,by=sy*S,d=left?1:-1;X.moveTo(bx-d*0,by);X.lineTo(bx+d*10*S/3,by-7*S/3);X.lineTo(bx+d*10*S/3,by+7*S/3);X.closePath();X.fill()};
  for(const a of proj){if(a.own||a.dead||a.k==='wave'&&a.dust)continue;const inView=a.x>cam.x&&a.x<cam.x+VW;if(inView)continue;
    if(Math.abs(a.x-(pl.x+5))<VW*.9&&Math.sign((pl.x+5)-a.x)===Math.sign(a.vx||0))warn(a.x,a.y,a.k==='wave'?'255,70,60':'255,255,255')}
  if(typeof fx2!=='undefined')for(const a of fx2){if(!('vx'in a)||a.own||a.dead||!a.d)continue;if(a.x>cam.x&&a.x<cam.x+VW)continue;
    if(Math.abs(a.x-(pl.x+5))<VW*.9&&Math.sign((pl.x+5)-a.x)===Math.sign(a.vx))warn(a.x,a.y,a.k==='xbolt'?'255,255,255':'255,70,60')}
}
