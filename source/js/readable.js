/* Deepdelve: combat readability. Drawn after the lighting so it always shows:
   enemy shots get a red ring and point, yours a pale glint; small health bars over foes you've hit;
   combined, colour-coded damage numbers; particle and decal caps; a soft rim light on you when it's busy. */
const busyNow=()=>enemies.filter(e=>!e.dead&&!e.hide&&e.aggro&&Math.abs(e.x-pl.x)<140).length>=FEEL.busyFoes||parts.length>FEEL.busyParts;
{const _de=damageEnemy;damageEnemy=function(e,d,dir,kb,o={}){const r=_de(e,d,dir,kb,o);if(r!=='blocked')e.hbT=tk;return r}}
/* damage numbers: rapid hits on the same spot add up instead of stacking */
{const _n=num;num=function(x,y,v,c,sc=1){
  if(typeof v==='number'){if(SET.nums===false)return;
    for(const t of texts)if(t.n!==undefined&&t.c===c&&t.life>46-FEEL.numMerge&&Math.abs(t.x0-x)<16&&Math.abs(t.y0-y)<16){t.n+=v;t.s=String(t.n);t.life=46;t.vy=-1.1;t.sc=Math.min(2.2,Math.max(t.sc,sc)+.06);return}
    _n(x,y,v,c,sc);const t=texts[texts.length-1];t.n=v;t.x0=x;t.y0=y;}
  else _n(x,y,v,c,sc);
  if(texts.length>FEEL.maxTexts)texts.splice(0,texts.length-FEEL.maxTexts)}}
/* busier fights spawn fewer particles */
{const _b=burst;burst=function(x,y,c,n,o){if(parts.length>FEEL.busyParts)n=Math.ceil(n*.5);_b(x,y,c,n,o)}}
{const _up=updParts;updParts=function(){_up();if(ghosts.length>60)ghosts.splice(0,ghosts.length-60);if(rings.length>30)rings.splice(0,rings.length-30);if(decals.length>FEEL.maxDecals)decals.splice(0,decals.length-FEEL.maxDecals)}}
function drawReadable(){
  if(!pl||mode!=='play')return;const S=K,sx=x=>(x-cam.x)*S,sy=y=>(y-cam.y)*S;X.setTransform(1,0,0,1,0,0);
  /* enemy vs player shots */
  X.save();X.globalCompositeOperation='lighter';
  const foeShot=(x,y)=>{const px=sx(x),py=sy(y);if(px<-20||px>cv.width+20)return;const p=.7+.3*Math.sin(tk*.5);X.strokeStyle=`rgba(255,70,55,${.75*p})`;X.lineWidth=1.4;X.beginPath();X.arc(px,py,4.6*S/3+p,0,6.283);X.stroke();
    X.fillStyle=`rgba(255,60,40,${.18*p})`;X.beginPath();X.arc(px,py,8*S/3,0,6.283);X.fill()};
  const myShot=(x,y)=>{const px=sx(x),py=sy(y);if(px<-20||px>cv.width+20)return;X.fillStyle='rgba(190,230,255,.45)';X.beginPath();X.arc(px,py,2.2*S/3,0,6.283);X.fill()};
  for(const a of proj){if(a.dead||a.stuck||a.k==='coin')continue;const cx=a.x+(a.w||0)/2,cy=a.y+(a.h||0)/2;if(a.own)myShot(cx,cy);else if(!(a.k==='wave'&&a.dust))foeShot(cx,cy)}
  if(typeof fx2!=='undefined')for(const a of fx2)if(!a.dead&&(a.k==='xbolt'||a.k==='hex'||a.k==='fball'))foeShot(a.x,a.y);
  if(typeof globs!=='undefined')for(const b of globs)foeShot(b.x,b.y);
  X.restore();
  /* foe health bars */
  if(SET.hpbars!==false)for(const e of enemies){if(e.dead||e.hide||ET[e.k].isBoss||!e.hbT)continue;const age=tk-e.hbT;if(age>FEEL.hpBarShow)continue;
    const a=age<FEEL.hpBarShow-40?1:(FEEL.hpBarShow-age)/40,w=Math.max(14,e.w+4)*S,x=sx(e.x+e.w/2)-w/2,y=sy(e.y)-7*S;
    X.globalAlpha=a*.9;X.fillStyle='#07050a';X.fillRect(x-1,y-1,w+2,S*1.4+2);X.fillStyle='#3a1418';X.fillRect(x,y,w,S*1.4);
    X.fillStyle=e.stag>0?'#ffd890':'#c23040';X.fillRect(x,y,w*Math.max(0,e.hp/e.max),S*1.4);X.globalAlpha=1}
  /* you, always findable */
  if(pl.state!=='dead'&&busyNow()){const x=sx(pl.x+5),y=sy(pl.y+pl.h/2),gr=X.createRadialGradient(x,y,4*S,x,y,22*S);gr.addColorStop(0,'rgba(255,240,210,.16)');gr.addColorStop(1,'rgba(255,240,210,0)');
    X.save();X.globalCompositeOperation='lighter';X.fillStyle=gr;X.fillRect(x-22*S,y-22*S,44*S,44*S);X.strokeStyle='rgba(255,236,200,.35)';X.lineWidth=1;X.beginPath();X.ellipse(x,sy(pl.y+pl.h),8*S,2*S,0,0,6.283);X.stroke();X.restore()}
}
{const _ew=drawEdgeWarn;drawEdgeWarn=function(){drawReadable();_ew()}}
