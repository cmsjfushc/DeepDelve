/* Deepdelve: the Sunken Crypt's water (floor 5), from two player ideas.
   Drowning: while your whole body is under the water you hold your breath for 3 seconds. A row of bubbles over your
   head shows how much is left; it refills fast once you surface. Out of breath, the water hurts you (6% of your
   max health every 1/6 of a second, so you must hurry out). Not in the Drowned King's arena or in training.
   Water jets: the Sunken Crypt has jets of water in the floor instead of fire. Bubbling rings warn you, then a jet
   throws you up into the air and bruises you, and kills ordinary foes (the same 'col' trap as the deep floors, style
   'tide'). The deeper water floors (Weeping Stair, Drowned Stars, Coral Tomb, Mother of Tides) use them too. */
const BREATH=180;
Object.assign(floorCause,{drown:'Drowned, out of breath'});
{const _gh=genHazards;genHazards=function(arena){_gh(arena);if(!tideOn())return;
  const gs=gnd.slice(14,LW-50).filter(v=>v>0).sort((a,b)=>a-b),md=gs[gs.length>>1]||12,used=[];
  for(let t=0,c=0;t<600&&c<5;t++){const x=ri(26,arena-9);if(gnd[x]>md+1||!trapFits('col',x)||used.some(o=>Math.abs(o-x)<14))continue;used.push(x);deepTrap('col','tide',x);c++}}}
/* trap rooms on this floor get water jets too (they used to get the Ember Vault's fire vents) */
{const _rh=roomHazards;roomHazards=function(){if(!tideOn())return _rh();if(!RM_MARK)return;
  for(const m of RM_MARK.h){if(gnd[m.x]!==m.y||hazards.some(h=>Math.abs(h.x-m.x*TS)<6*TS))continue;if(trapFits('col',m.x))deepTrap('col','tide',m.x)}}}
/* swimming: in deep water hold Jump/Up to rise, Down to dive; you sink slowly otherwise and move slower. Shallows (ankle-deep) stay normal. */
{const _up=updatePlayer;updatePlayer=function(){const p=pl;
  if(WATER&&p&&mode==='play'&&p.state==='normal'&&!(ARN&&p.x>ARN.l-20)&&p.y+p.h-waterY()>16){
    p.jb=0;p.jumped=0;const want=held.J?-1.5:held.D?1.5:.5;
    p.vy=clamp(p.vy,-2.2,2.2);p.vy+=(want-p.vy)*.22-(want<0?FEEL.gUpHeld:FEEL.gDown);p.vx*=.93;p.swim=1;
    if(SET.tips!==false&&PLAYERS.length<2){const F=tutState().f;if(!F.swim){F.swim=1;saveGame();toast('You are swimming','Hold '+kp('J')+' to swim up. The bubbles over your head are your breath.')}}
    if(tk%18===0)parts.push({x:p.x+rf(1,p.w-1),y:p.y+rf(0,6),vx:rf(-.1,.1),vy:-rf(.4,.8),g:0,life:26,max:26,c:'rgba(210,245,250,.6)',s:1.1,fric:1})}
  else if(p)p.swim=0;
  return _up.apply(this,arguments)}}
const submerged=p=>WATER&&p&&p.state!=='dead'&&!(ARN&&p.x>ARN.l-20)&&p.y>waterY();
function breathe(){
  if(WATER&&pl&&mode==='play'&&!paused&&!titleOn&&pl.state!=='dead'){
    if(pl.breath===undefined)pl.breath=BREATH;
    if(submerged(pl)){
      pl.breath=Math.max(0,pl.breath-1);
      if(tk%14===0)parts.push({x:pl.x+rf(1,pl.w-1),y:pl.y+2,vx:rf(-.1,.1),vy:-rf(.5,.9),g:0,life:28,max:28,c:'rgba(210,245,250,.7)',s:1.3,fric:1});
      if(pl.breath===60)sfx('gurgle',pl.x);
      if(pl.breath<=0&&tk%10===0){sfx('splash',pl.x);{const pi=pl.inv;pl.inv=0;hurtPlayer(Math.max(1,Math.round(pl.max*.06)),pl.x,true);if(pl.state!=='dead')pl.inv=pi}if(pl.state==='dead')pl.cause=floorCause.drown;
        burst(pl.x+pl.w/2,pl.y+2,'#d8f6ff',6,{sp:1.2,up:1.2,life:20})}}
    else pl.breath=Math.min(BREATH,pl.breath+4)}
  else if(pl&&!WATER)pl.breath=undefined}
{const _t=tick;tick=function(){const r=_t();eachP(breathe);return r}}
/* the breath bubbles, only while it is not full */
{const _f=drawFxq;drawFxq=function(g){const r=_f(g);
  if(WATER&&pl&&mode==='play'&&pl.state!=='dead'&&pl.breath!==undefined&&pl.breath<BREATH){const n=5,on=Math.ceil(pl.breath/BREATH*n),low=pl.breath<=60,x0=pl.x+pl.w/2-(n-1)*3.5,y=pl.y-9;
    g.save();for(let i=0;i<n;i++){const lit=i<on;g.beginPath();g.arc(x0+i*7,y+(lit?Math.sin(tk*.2+i)*.8:0),2.4,0,6.283);
      if(lit){g.fillStyle=low&&(tk>>3)%2?'rgba(255,150,130,.85)':'rgba(215,245,252,.85)';g.fill();g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=.6;g.stroke()}
      else{g.strokeStyle='rgba(215,245,252,.3)';g.lineWidth=.6;g.stroke()}}g.restore()}
  return r}}
