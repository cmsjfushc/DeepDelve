/* Deepdelve: Boss Rush. Unlocked by the true ending. All five bosses back to back, each floor starting at its
   arena gate, with a boon pick and a partial heal between fights and a timer to beat. */
let RUSH=false,rushT=0,rushSkipEnd=false;
const rushOpen=()=>false;/* Boss Rush is turned off (a player found it unbalanced); was: !!(save&&save.trueEnd) */
ACH.push({id:'rush',n:'Gauntlet',d:'Finish a Boss Rush.',i:'⚔'},{id:'rush_fast',n:'Swift Executioner',d:'Finish a Boss Rush in under 6 minutes.',i:'⌛'});
function fmtT(t){const s=Math.floor(t/60),m=Math.floor(s/60);return m+':'+String(s%60).padStart(2,'0')}
function startRush(){if(!rushOpen())return;save.crypt=1;RUSH=true;rushT=0;startRun(selCls,1);toast('Boss Rush','Five bosses. No rest.')}
function rushPlace(){if(!RUSH||!pl||!ARN)return;
  enemies=enemies.filter(e=>e===boss||e.x>ARN.l);hazards=hazards.filter(h=>h.x>ARN.l);chests=[];
  if(typeof MINI!=='undefined')MINI=null;if(typeof MER!=='undefined')MER=null;if(typeof RACK!=='undefined')RACK=null;if(typeof EVS!=='undefined')EVS=[];
  const a=ARN.gx-5;pl.x=a*TS;pl.y=gnd[a]*TS-pl.h;pl.vx=pl.vy=0;pl.safe={x:pl.x,y:pl.y};pl.cape=mkChain(7,pl.x,pl.y+6,3.1);pl.plume=mkChain(4,pl.x,pl.y-2,2.3);
  cam.x=cam.px=clamp(pl.x-VW/2,0,LW*TS-VW);cam.y=cam.py=clamp(pl.y-VH*.55,0,LH*TS-VH)}
{const _g=genLevel;genLevel=function(){const r=_g.apply(this,arguments);rushPlace();return r}}
{const _n=nextFloor;nextFloor=function(){if(RUSH&&pl){pl.hp=Math.min(pl.max,pl.hp+Math.round(pl.max*.4));if(pl.pot<pl.potMax)pl.pot++}return _n()}}
{const _t=tick;tick=function(){const r=_t();if(RUSH&&pl&&mode==='play'&&!paused&&!titleOn)rushT++;const el=$('rushT');if(el){const on=!!(RUSH&&pl&&(mode==='play'||mode==='trans'));if(el.hidden===on)el.hidden=!on;if(on&&tk%10===0)el.textContent='Boss Rush · '+fmtT(rushT)+(save.rushBest?' · best '+fmtT(save.rushBest):'')}return r}}
{const _e=endRun;endRun=function(won){if(!RUSH)return _e(won);const t=rushT,cls=pl.cls,newBest=won&&(!save.rushBest||t<save.rushBest);
  if(won){save.rushBest=newBest?t:save.rushBest;save.rushWins=(save.rushWins||0)+1;rushSkipEnd=true;grant('rush');if(t<6*3600)grant('rush_fast')}
  RUSH=false;const r=_e(won);
  setTimeout(()=>{const h=$('ov')&&$('ov').querySelector('h1,h2');const p=document.createElement('p');p.className='rushres';p.textContent=won?('Boss Rush cleared in '+fmtT(t)+(newBest?' · new best!':' · best '+fmtT(save.rushBest))):('The rush ends at floor '+depth+' after '+fmtT(t)+'.');(h?h.after(p):$('ov').prepend(p))},1500);
  saveGame();return r}}
{const _s=startEnding;startEnding=function(...a){if(rushSkipEnd){rushSkipEnd=false;return}return _s(...a)}}
{const d=document.createElement('div');d.id='rushT';d.hidden=true;$('stage').append(d)}
/* buttons: title screen and camp */
{const _bt=buildTitle;buildTitle=function(){_bt();if(!rushOpen()||titleSub)return;const box=$('title').querySelector('.tmenu');if(!box)return;const b=mkBtn('Boss Rush','tbtn',()=>leaveTitle(()=>{goCamp();startRush()}));const set=[...box.children].find(x=>x.textContent==='Settings');set?box.insertBefore(b,set):box.append(b)}}
{const _bh=buildHub;buildHub=function(){_bh();if(!rushOpen())return;const row=$('hub').querySelector('.hbtns');if(!row)return;row.append(mkBtn('Boss Rush'+(save.rushBest?' · '+fmtT(save.rushBest):''),'go alt',startRush))}}
