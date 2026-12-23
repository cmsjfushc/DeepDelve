/* Deepdelve: status effects on foes and on you.
   Burn (Pyromancer, fire): damage over time, spreads to foes standing close.
   Bleed (Rogue hits, Knight finishers): stacks; at 5 stacks it bursts for big damage.
   Chill: slows a foe; 3 stacks freeze it solid, and a heavy hit on a frozen foe shatters it.
   Poison (Ranger arrows, plague gas): damage over time that ignores armor.
   Combos: burning + poisoned = toxic explosion; burning + chilled = scalding steam. */
const STS={
 burn:{n:'Burn',c:'#ff9a4a',rgb:'255,150,70',max:3},
 bleed:{n:'Bleed',c:'#d0303a',rgb:'210,40,50',max:5},
 chill:{n:'Chill',c:'#8fd0ff',rgb:'150,210,255',max:3},
 poison:{n:'Poison',c:'#9adf4a',rgb:'150,225,80',max:3}
};
const stsDmg=(e,f)=>Math.max(1,Math.round(baseDmg()*f*(ET[e.k].isBoss?FEEL.stsBoss:1)));
function addStatus(e,k,n=1){
  if(!e||e.dead||e.sleep)return;const S=e.sts||(e.sts={}),s=S[k]||(S[k]={n:0,t:0,tk:0});
  if(k==='chill'&&e.frz>0)return;
  s.n=Math.min(STS[k].max+(k==='burn'&&pl&&pl.st.burnX?1:0)+(k==='poison'&&pl&&pl.st.poisonX||0),s.n+n);s.t=FEEL[k+'Dur'];
  if(k==='bleed'&&s.n>=STS.bleed.max){delete S.bleed;bleedBurst(e)}
  else if(k==='chill'&&s.n>=STS.chill.max){delete S.chill;freeze(e)}
  if(S.burn&&S.poison)toxic(e);else if(S.burn&&(S.chill||e.frz>0))steam(e);
}
function bleedBurst(e){const cx=e.x+e.w/2,cy=e.y+e.h/2;sfx('bleedBurst',cx);
  burst(cx,cy,'#b3192c',26,{sp:3.4,life:34});burst(cx,cy,'#ff6a6a',10,{sp:2,glow:1,life:16,streak:1});splat(cx,e.y+e.h-2,'#5a0e16',6);rings.push({x:cx,y:cy,r:22,t:0,c:'220,50,60'});
  num(cx,e.y-14,'Bleed burst','#ff5a5a',1);damageEnemy(e,stsDmg(e,FEEL.bleedBurst),0,0,{dot:1,c:'#ff4a4a',big:1});
  if(typeof cardOnBleed==='function')cardOnBleed(e)}
function freeze(e){const B=ET[e.k].isBoss;e.frz=Math.round(FEEL.freezeDur*(B?.4:1));e.stun=Math.max(e.stun||0,e.frz);e.vx=0;sfx('freeze',e.x);
  burst(e.x+e.w/2,e.y+e.h/2,'#cfeaff',16,{sp:1.8,glow:1,life:22,g:.02});num(e.x+e.w/2,e.y-14,'Frozen','#bfe8ff',1)}
function shatter(e){const cx=e.x+e.w/2,cy=e.y+e.h/2;e.frz=0;e.stun=Math.min(e.stun||0,6);sfx('shatter',cx);
  burst(cx,cy,'#e6f6ff',30,{sp:3.6,glow:1,life:26,g:.12,streak:1});rings.push({x:cx,y:cy,r:26,t:0,c:'190,230,255'});num(cx,e.y-16,'Shatter','#dff4ff',1.2);
  damageEnemy(e,stsDmg(e,FEEL.shatter),0,0,{dot:1,c:'#bfe8ff',big:1})}
function toxic(e){const S=e.sts;delete S.burn;delete S.poison;const cx=e.x+e.w/2,cy=e.y+e.h/2;sfx('toxic',cx);
  burst(cx,cy,'#9adf4a',30,{sp:3,glow:1,life:30,g:-.02});burst(cx,cy,'#ffb04a',14,{sp:2.4,glow:1,life:22});burst(cx,cy,'#3a4a1a',14,{sp:1.2,life:44,g:-.04});
  rings.push({x:cx,y:cy,r:FEEL.toxicR,t:0,c:'160,230,80'});num(cx,e.y-16,'Toxic blast','#b8ff6a',1.1);doShake(4);
  for(const q of enemies)if(!q.dead&&!q.hide&&Math.hypot(q.x+q.w/2-cx,q.y+q.h/2-cy)<FEEL.toxicR+q.w/2)damageEnemy(q,stsDmg(q,FEEL.toxicDmg),0,0,{dot:1,c:'#b8ff6a',big:1})}
function steam(e){const S=e.sts;delete S.burn;delete S.chill;e.frz=0;const cx=e.x+e.w/2,cy=e.y+e.h/2;sfx('steam',cx);
  burst(cx,cy,'#e8eef2',26,{sp:1.6,life:40,g:-.06,up:1});num(cx,e.y-16,'Scald','#f2f6ff',1);
  damageEnemy(e,stsDmg(e,FEEL.steamDmg),0,0,{dot:1,c:'#f2f6ff',big:1});if(!ET[e.k].isBoss)e.stun=Math.max(e.stun||0,FEEL.steamStun)}
function stsTick(e){
  if(e.frz>0){e.frz--;if(e.frz>0)e.stun=Math.max(e.stun||0,1);if(tk%10===0)burst(e.x+rf(0,e.w),e.y+rf(0,e.h),'#cfeaff',1,{sp:.3,g:.03,glow:1,life:16})}
  const S=e.sts;if(!S)return;
  for(const k in S){const s=S[k];s.tk++;if(--s.t<=0){delete S[k];continue}
    if(tk%8===0){const x=e.x+rf(0,e.w),y=e.y+rf(0,e.h);
      if(k==='burn')burst(x,y,pick(['#ffb04a','#ff7a2a','#ffe08a']),1,{sp:.4,g:-.06,up:.5,glow:1,life:20});
      else if(k==='bleed')burst(x,y,'#8a0e1a',1,{sp:.2,g:.15,life:24});
      else if(k==='chill')burst(x,y,'#cfeaff',1,{sp:.3,g:.02,glow:1,life:22});
      else burst(x,y,'#9adf4a',1,{sp:.2,g:-.03,up:.3,glow:1,life:26})}
    if(s.tk%FEEL.stsTick===0){
      if(k==='burn'){damageEnemy(e,stsDmg(e,FEEL.burnDmg*s.n*(pl.st.burnD||1)),0,0,{dot:1,c:STS.burn.c,status:'burn'});
        if(!e.dead)for(const q of enemies)if(q!==e&&!q.dead&&!q.hide&&!(q.sts&&q.sts.burn)&&Math.abs(q.x+q.w/2-(e.x+e.w/2))<FEEL.burnSpread&&Math.abs(q.y-e.y)<24)addStatus(q,'burn',1)}
      else if(k==='poison')damageEnemy(e,stsDmg(e,FEEL.poisonDmg*s.n),0,0,{dot:1,c:STS.poison.c,status:'poison'});
      if(e.dead)return}}
}
/* chilled foes act at two thirds speed */
{const _ue=updEnemy;updEnemy=function(e){if(!e.dead&&!e.sleep){stsTick(e);if(e.dead)return;if(e.sts&&e.sts.chill&&tk%3===0){e.vx*=.5;return}}_ue(e)}}
/* what your hits apply */
{const _de=damageEnemy;damageEnemy=function(e,d,dir,kb,o={}){
  const frozen=e.frz>0&&(o.big||o.heavy||o.fin);
  const r=_de(e,d,dir,kb,o);if(r==='blocked'||o.dot||o.env||!pl||e.dead)return r;
  if(frozen){shatter(e);return r}
  const c=fam(pl),s=pl.st;
  if(c==='pyro'&&!o.cold)addStatus(e,'burn',1);/* ice and bone shards don't burn: burning melted every chill, so the Frost Staff never froze anything */
  if(c==='rogue'&&!o.ranged)addStatus(e,'bleed',o.back?2:1);
  if(c==='knight'&&o.fin)addStatus(e,'bleed',2);
  if(c==='ranger'&&o.ranged)addStatus(e,'poison',o.heavy?2:1);
  if(s.rime&&!o.ranged)addStatus(e,'chill',1);
  if(s.burnAll&&c!=='pyro'&&(o.fin||o.heavy))addStatus(e,'burn',1);
  return r}}

/* ---------- statuses on you ---------- */
const FOE_STS={hound:['bleed',1],rat:['bleed',.35],bat:['bleed',.35],gaoler:['bleed',1],wraith:['chill',1],abbot:['chill',.7],
  shaman:['poison',1],bloat:['poison',1],vermin:['poison',.6],imp:['burn',1],boss:['burn',.7],golem:['burn',.5]};
function pAddStatus(k,n=1){const p=pl;if(!p||p.state==='dead')return;const S=p.sts||(p.sts={}),s=S[k]||(S[k]={n:0,t:0,tk:0});
  s.n=Math.min(STS[k].max,s.n+n);s.t=FEEL['p'+k[0].toUpperCase()+k.slice(1)+'Dur'];sfx('stsOn');
  if(k==='bleed'&&s.n>=STS.bleed.max){delete S.bleed;num(p.x+5,p.y-16,'Bleed burst','#ff5a5a',1);pDot(Math.round(p.max*FEEL.pBleedBurst),'#ff4a4a','Bled out');burst(p.x+5,p.y+12,'#b3192c',20,{sp:3,life:30})}}
function pDot(d,c,cause){const p=pl;if(p.state==='dead'||p.state==='won')return;
  if(p.hp-d<=0){const i=p.inv;p.inv=0;hurtPlayer(d,p.x+5,true);if(p.state==='dead')p.cause=cause;else p.inv=Math.max(p.inv,i);return}
  p.hp-=d;rsTaken(d);num(p.x+5,p.y-4,d,c,.8)}
{const _hp=hurtPlayer;hurtPlayer=function(d,fromX,trap){const r=_hp(d,fromX,trap);
  if(r===true&&!trap&&pl.state!=='dead'){let e=null,bd=160;for(const q of enemies)if(!q.dead&&!q.hide){const dd=Math.abs(q.x+q.w/2-fromX);if(dd<bd){bd=dd;e=q}}
    const m=e&&FOE_STS[e.k];if(m&&Math.random()<m[1])pAddStatus(m[0],1)}
  return r}}
{const _eh=envHurt;envHurt=function(d,x,cause){_eh(d,x,cause);if(/gas/.test(cause))pAddStatus('poison',1);else if(/cinder/.test(cause))pAddStatus('burn',1)}}
{const _up=updatePlayer;updatePlayer=function(){_up();const p=pl;if(!p||!p.sts||mode!=='play')return;
  if(p.state==='dead'){p.sts={};return}
  if(p.sts.chill&&p.state!=='roll')p.vx*=FEEL.pChillSlow;
  for(const k in p.sts){const s=p.sts[k];s.tk++;if(--s.t<=0){delete p.sts[k];continue}
    if(tk%9===0){const x=p.x+rf(0,p.w),y=p.y+rf(0,p.h);burst(x,y,STS[k].c,1,{sp:.3,g:k==='bleed'?.15:-.04,up:.3,glow:k!=='bleed',life:20})}
    if(s.tk%FEEL.pStsTick===0){
      if(k==='burn')pDot(Math.max(1,Math.round(p.max*FEEL.pBurnDmg*s.n)),STS.burn.c,'Burned alive');
      else if(k==='poison')pDot(Math.max(1,Math.round(p.max*FEEL.pPoisonDmg*s.n)),STS.poison.c,'Succumbed to poison');}}
  if(p.sts.burn&&p.sts.poison){delete p.sts.burn;delete p.sts.poison;num(p.x+5,p.y-16,'Toxic blast','#b8ff6a',1);pDot(Math.round(p.max*FEEL.pToxic),'#b8ff6a','Burst in a toxic blast');sfx('toxic',p.x)}}}
/* a flask cleanses you */
function stsCleanse(){if(pl)pl.sts={}}
/* drawing */
/* a frozen foe stands in a rough block of ice (w is half its width) */
function iceBlock(g,x,y,w,h,id,a){const r=i=>hr(id,i)-.5,P=[[-w-1,0],[-w+r(1)*2,-h*.45],[-w*.78+r(2)*2,-h*.82],[-w*.25,-h+r(3)*2],[w*.4+r(4)*2,-h*.97],[w*.85,-h*.72+r(5)*3],[w+r(6)*2,-h*.35],[w+1,0]];
  const path=()=>{g.beginPath();P.forEach(([px,py],i)=>i?g.lineTo(x+px,y+py):g.moveTo(x+px,y+py));g.closePath()};
  g.save();g.globalAlpha*=a;path();const gr=g.createLinearGradient(x-w,y-h,x+w,y);gr.addColorStop(0,'rgba(225,245,255,.62)');gr.addColorStop(.5,'rgba(140,205,250,.34)');gr.addColorStop(1,'rgba(90,160,225,.6)');g.fillStyle=gr;g.fill();
  g.strokeStyle='#e6f6ff';g.lineWidth=.7;g.lineJoin='round';g.stroke();g.strokeStyle='rgba(235,250,255,.55)';g.lineWidth=.5;g.beginPath();g.moveTo(x+P[3][0],y+P[3][1]);g.lineTo(x-w*.35,y-h*.55);g.lineTo(x+P[1][0],y+P[1][1]);g.moveTo(x-w*.35,y-h*.55);g.lineTo(x+w*.2,y-h*.2);g.lineTo(x+P[6][0],y+P[6][1]);g.moveTo(x+w*.2,y-h*.2);g.lineTo(x-w*.4,y);g.stroke();
  g.fillStyle='rgba(255,255,255,.75)';g.beginPath();g.moveTo(x-w*.7,y-h*.74);g.lineTo(x-w*.42,y-h*.84);g.lineTo(x-w*.62,y-h*.52);g.fill();g.restore()}
function drawStatus(g,e,x,y){if(e.dead)return;
  if(e.frz>0){iceBlock(g,x,y,e.w/2+3.5,e.h+4,e.id,Math.min(1,e.frz/12));}
  const S=e.sts;if(!S)return;const ks=Object.keys(S);if(!ks.length)return;
  if(S.chill){g.save();g.fillStyle='rgba(190,230,255,.85)';for(let i=-2;i<=2;i++){const h=(2.4+hr(e.id,i)*3.4)*Math.min(1,.45+S.chill.n*.3),bx=x+i*e.w*.24;g.beginPath();g.moveTo(bx-1.3,y);g.lineTo(bx+(hr(i,e.id)-.5)*1.6,y-h);g.lineTo(bx+1.3,y);g.fill()}g.restore()}/* frost at its feet */
  let ix=x-(ks.length-1)*4,iy=y-e.h-(e.alert>0?16:7);
  for(const k of ks){const s=S[k],blink=s.t<40&&(tk>>2)%2;if(!blink){g.fillStyle='#07050a';g.beginPath();g.arc(ix,iy,2.6,0,6.283);g.fill();g.fillStyle=STS[k].c;g.beginPath();
      if(k==='burn'){g.moveTo(ix,iy-2.2);g.quadraticCurveTo(ix+2,iy,ix,iy+1.8);g.quadraticCurveTo(ix-2,iy,ix,iy-2.2)}
      else if(k==='bleed'){g.moveTo(ix,iy-2.2);g.quadraticCurveTo(ix+1.8,iy+.8,ix,iy+1.8);g.quadraticCurveTo(ix-1.8,iy+.8,ix,iy-2.2)}
      else if(k==='chill'){g.rect(ix-.4,iy-2,.8,4);g.rect(ix-2,iy-.4,4,.8)}
      else g.arc(ix,iy,1.6,0,6.283);
      g.fill();if(s.n>1){g.font='700 4px Rubik,sans-serif';g.textAlign='center';g.fillStyle='#fff';g.fillText(s.n,ix+2.4,iy+3.6)}}
    ix+=8}}
{const _dr=drawEnemy;drawEnemy=function(g,e,al){_dr(g,e,al);if(e.hide)return;const x=lerp(e.px,e.x,al)+e.w/2,y=lerp(e.py,e.y,al)+e.h;if(x<cam.x-60||x>cam.x+VW+60)return;drawStatus(g,e,x,y)}}
let stsKey='';
{const _h=hud;hud=function(){_h();if(!pl)return;const S=pl.sts||{},k=Object.entries(S).map(([a,s])=>a+s.n+(s.t<60?'!':'')).join();if(k===stsKey)return;stsKey=k;
  const el=$('psts');if(!el)return;el.replaceChildren(...Object.entries(S).map(([a,s])=>{const c=document.createElement('span');c.className='sts'+(s.t<60?' fade':'');c.style.setProperty('--c',STS[a].c);c.textContent=STS[a].n+(s.n>1?' ×'+s.n:'');return c}))}}
Object.assign(SFX,{
 bleedBurst(){nz(.25,'lowpass',1600,200,1,.4);tn('sine',120,50,.25,.2)},
 freeze(){tn('sine',1800,900,.3,.06);nz(.3,'highpass',4000,8000,1,.12)},
 shatter(){nz(.35,'highpass',2500,6000,1,.4);tn('triangle',2400,1200,.2,.08)},
 toxic(){nz(.4,'lowpass',900,120,1,.45);tn('sawtooth',90,40,.35,.1);nz(.3,'bandpass',600,300,2,.15)},
 steam(){nz(.6,'highpass',2000,5000,.4,.25)},
 stsOn(){tn('triangle',300,200,.1,.06)}
});
