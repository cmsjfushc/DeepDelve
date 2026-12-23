/* Deepdelve: teammates on screen (markers, corner panels, off-screen arrows) and the camp's Multiplayer button.
   Couch co-op was removed in v2.0; the local multi-hero mode (MP.kind 'local') is only used by the bots in tools/. */
const CLSK=()=>Object.keys(CLS);
/* the camp has a Multiplayer button next to Settings */
function openMpMenu(){showTitle();titleSub='mp';buildTitle()}
{const _bh=buildHub;buildHub=function(){const r=_bh.apply(this,arguments);
  const nav=document.querySelector('#hub .clinks');if(nav&&!nav.querySelector('.mplnk')){const b=cEl('button','lnk mplnk','Multiplayer');b.dataset.k='mp';b.onclick=openMpMenu;nav.prepend(b)}
  return r}}

/* ---------- controllers for players 2-4 during a run ---------- */
function pollHeroPads(){
  const gs=navigator.getGamepads?navigator.getGamepads():[];
  for(const p of PLAYERS){const I=p.inp;if(!I||I.src!=='pad')continue;const g=gs[I.pad];
    if(!g||!g.connected){I.held={};I.aim=null;if(!p.padLost){p.padLost=1;toast(p.name+'\'s controller disconnected')}continue}
    if(p.padLost){p.padLost=0;toast(p.name+' is back')}
    const bs=g.buttons.map(b=>b.pressed||b.value>.5),ax=g.axes,now={};
    if(typeof bi!=='undefined'&&bi){if(bs[0]&&!(I.prevB||[])[0])pressed.add('En');I.prevB=bs;I.held={};continue}
    for(const i in PADB)if(bs[+i])now[PADB[i]]=1;
    const sx=ax[0]||0,sy=ax[1]||0,rx=ax[2]||0,ry=ax[3]||0;if(sx<-.45)now.L=1;if(sx>.45)now.R=1;if(sy>.6)now.D=1;
    if(!I.prevB){I.prevB=bs;I.held=now;continue}// buttons already down when the run starts (Menu that started it) don't count as presses
    for(const k in now)if(!I.held[k])I.pressed.add(k);
    I.held=now;I.aim=Math.hypot(rx,ry)>.45?{x:rx,y:ry}:null;I.prevB=bs}
}

/* ---------- markers, corner HUDs and arrows for teammates ---------- */
drawPMark=function(g,px,py,al){
  const c=pl.col||'#fff',y=py-38+Math.sin(tk*.08)*1.2,down=pl.down||pl.state==='dead';
  g.save();g.globalAlpha=down?.55:.95;g.fillStyle=c;g.strokeStyle='rgba(0,0,0,.7)';g.lineWidth=.8;
  g.beginPath();g.moveTo(px-3.2,y);g.lineTo(px+3.2,y);g.lineTo(px,y+3.6);g.closePath();g.fill();g.stroke();
  g.font='700 5px Rubik,sans-serif';g.textAlign='center';g.lineWidth=1.6;g.strokeText('P'+(pl.pid+1),px,y-1.6);g.fillText('P'+(pl.pid+1),px,y-1.6);
  g.restore()};
function teamHud(){
  if(!PLAYERS.length||mode==='title'||(typeof atCamp==='function'&&atCamp()))return;
  const me=mpView(),S=K,W=cv.width,H=cv.height;X.setTransform(1,0,0,1,0,0);
  // corner panels for everyone who isn't the hero the main HUD shows
  const spots=[[8*S,H-36*S],[W-98*S,H-36*S],[W-98*S,30*S]];let si=0;
  for(const p of PLAYERS){if(p===me)continue;const sp=spots[si++];if(!sp)break;const[x,y]=sp,w=90*S,h=28*S;
    X.globalAlpha=p.gone?.45:1;X.fillStyle='rgba(12,10,9,.78)';X.fillRect(x,y,w,h);X.fillStyle=p.col;X.fillRect(x,y,2.4*S,h);
    X.font=`600 ${6.4*S}px Rubik,sans-serif`;X.textAlign='left';X.fillStyle='#ebe3d4';X.fillText(p.name+', '+CLS[p.cls].name,x+6*S,y+8.5*S);
    const f=p.gone?0:clamp(p.hp/p.max,0,1);X.fillStyle='#2a1a18';X.fillRect(x+6*S,y+12*S,w-12*S,5*S);X.fillStyle=p.down?'#8a6a3a':'#a8323a';X.fillRect(x+6*S,y+12*S,(w-12*S)*f,5*S);
    X.font=`500 ${5.4*S}px Rubik,sans-serif`;X.fillStyle='#a69b8b';
    const st=p.gone?'Disconnected':p.lag?'Weak connection':p.down?'Down! Revive them':p.state==='dead'?'Fallen':('Flask '+p.pot+'/'+p.potMax+(p.scd>0?'':', special ready'));
    X.fillText(st,x+6*S,y+24*S);X.globalAlpha=1}
  // arrows at the screen edge pointing at teammates who are off screen
  for(const p of PLAYERS){if(p===me||p.gone)continue;const sx=p.x+5-cam.x,sy=p.y+12-cam.y;if(sx>4&&sx<VW-4&&sy>4&&sy<VH-4)continue;
    const ax=clamp(sx,10,VW-10),ay=clamp(sy,14,VH-12),a=Math.atan2(sy-ay,sx-ax)||(sx<0?Math.PI:0);
    X.save();X.translate(ax*S,ay*S);X.rotate(a);X.fillStyle=p.col;X.strokeStyle='rgba(0,0,0,.7)';X.lineWidth=S;X.beginPath();X.moveTo(7*S,0);X.lineTo(-4*S,-5*S);X.lineTo(-4*S,5*S);X.closePath();X.fill();X.stroke();X.restore();
    X.font=`700 ${5.4*S}px Rubik,sans-serif`;X.textAlign='center';X.fillStyle=p.col;X.fillText('P'+(p.pid+1),ax*S-Math.cos(a)*12*S,ay*S-Math.sin(a)*10*S+2*S)}
}
{const _r=render;render=function(al){_r(al);teamHud()}}
{const _h=hud;hud=function(){_h();const el=$('hud');if(!el)return;const c=PLAYERS.length&&pl?pl.col:'';if(el.dataset.pc!==c){el.dataset.pc=c;el.style.boxShadow=c?`inset 3px 0 0 ${c}`:'';el.style.paddingLeft=c?'9px':''}}}
