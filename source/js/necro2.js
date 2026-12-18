/* v4.4: the Necromancer's dead rise as themselves. A slain foe comes back as that foe (its own body, its size, its
   strength; a bow-foe shoots), and a slain boss leaves a soul you can call back (H) as a risen mini-boss, with a long wait. */
const SOUL_CD=60*90,SOUL_TTL=60*28;
let SOULSRC=null;const RECENT=[];
const bossName=k=>(typeof BOSSES!=='undefined'&&(BOSSES.find(b=>b.k===k)||{}).name)||(typeof DB!=='undefined'&&DB[k]&&DB[k].name)||(typeof ABOSS!=='undefined'&&(ABOSS.find(b=>b.k===k)||{}).name)||k;
const soulCase=s=>String(s).toLowerCase().replace(/(^|[\s'-])(\w)/g,(m,a,b)=>a+b.toUpperCase()).replace(/\bOf\b/g,'of').replace(/\bThe\b/g,'the');
/* what an ally does is decided by its kind: 'sell' swings a sword, 'bow' shoots arrows, anything else throws fire (the old servants all threw fire) */
function morphSoul(a,k){const T=ET[k];if(!a||!T)return;a.src=k;const far=typeof FEEL!=='undefined'&&FEEL.rangedFoes&&FEEL.rangedFoes.includes(k);a.cls=far?'ranger':'knight';a.k=far?'bow':'sell';
  const f=clamp(Math.sqrt(T.hp/30),.6,1.8);a.max=a.hp=Math.round(a.max*f);a.dm=clamp(T.dmg/9,.6,2)}
/* every kill is remembered, and a foe that dies as the necromancer's kill rises as itself */
{const _k=killEnemy;killEnemy=function(e){const was=e.dead,ok=!was&&pl&&pl.cls==='necro'&&!(typeof training!=='undefined'&&training);if(ok&&!ET[e.k].isBoss&&e.k!=='dummy'&&!e.small){SOULSRC=e.k;RECENT.push(e.k);if(RECENT.length>6)RECENT.shift()}
  try{_k(e)}finally{SOULSRC=null}
  if(ok&&e.dead&&ET[e.k].isBoss){pl.soul=e.k;pl.soulCd=Math.min(pl.soulCd||0,tk+60*20);toast('Soul taken: '+soulCase(bossName(e.k)),kpress('H')+' to raise it as your servant');sfx('relic')}}}
{const _rs=raiseSkel;raiseSkel=function(x,y){const n0=allies.length;_rs.apply(this,arguments);if(allies.length>n0){const a=allies[allies.length-1];if(a&&a.skel){const k=SOULSRC||(RECENT.length?RECENT[(Math.random()*RECENT.length)|0]:null);if(k)morphSoul(a,k);else a.k='sell'}}}}
function summonSoul(){const p=pl;if(!p||p.cls!=='necro'||mode!=='play'||p.state==='dead'||bi)return false;
  if(typeof training!=='undefined'&&training){toast('No souls in the yard','Raise a boss soul in a real run');return true}
  if(!p.soul){toast('No soul to raise','Slay a boss and take its soul');sfx('deny');return true}
  if(tk<(p.soulCd||0)){toast('The soul is still gathering',Math.ceil((p.soulCd-tk)/60)+' seconds');sfx('deny');return true}
  if(allies.some(a=>a.bossSoul&&a.state!=='dead')){toast('A soul already walks beside you');return true}
  const a=newAlly('skel',allySpot(),p.y-34,true);a.skel=1;a.bossSoul=1;a.src=p.soul;a.cls='knight';a.k='sell';a.ttl=Math.round(SOUL_TTL*((p.st&&p.st.boneT)||14)/14);
  a.max=a.hp=Math.round((300+depth*40)*((p.st&&p.st.boneHp)||1));a.dm=2.4;a.inv=40;a.w=12;
  p.soulCd=tk+SOUL_CD;sfx('legend');flashW=8;burst(a.x+5,a.y+13,'#6cff9a',50,{sp:3.4,glow:1,g:-.04,life:44});rings.push({x:a.x+5,y:a.y+13,r:70,t:0,c:'108,255,154'});
  toast('Risen: '+soulCase(bossName(p.soul)),'It fights for you for '+Math.round(a.ttl/60)+' seconds');return true}
{const _h=hire;hire=function(){if(pl&&pl.cls==='necro'&&!(typeof nearGrave==='function'&&nearGrave())&&summonSoul())return;return _h.apply(this,arguments)}}
{const i=ACTIONS.findIndex(a=>a[0]==='H');if(i>=0)ACTIONS[i][1]='Rally a fallen recruit (Necromancer: raise a boss soul)'}
/* drawn as the foe it was: the real body of that foe, scaled to a servant's size, with a green soul-glow */
{const _da=drawAlly;drawAlly=function(g,a,al){if(!a.skel||!a.src||!ET[a.src])return _da.apply(this,arguments);
  const T=ET[a.src],x=lerp(a.px,a.x,al)+5,y=lerp(a.py,a.y,al)+a.h;if(x<cam.x-70||x>cam.x+VW+70)return;
  const dead=a.state==='dead';if(a.inv>0&&!dead&&(tk>>2)%2)return;
  const s=a.bossSoul?Math.min(.8,64/T.h):Math.min(1,36/T.h),fx=x-T.w/2,fy=y-T.h,moving=Math.abs(a.vx)>.2;
  const fake={k:a.src,w:T.w,h:T.h,x:fx,y:fy,px:fx,py:fy,face:a.face||1,st:'walk',t:tk,vx:a.vx,vy:a.vy,onGround:a.onGround,ph:(a.id*37)%100,hp:a.bossSoul?1:a.hp,max:a.bossSoul?1:a.max,flash:0,dead:false,dt:0,sq:0,alpha:1,sleep:false,hide:false,aggro:true,guard:0,alert:0,ash:0,stag:0,dot:null,id:a.id};
  g.save();g.globalAlpha=dead?Math.max(0,1-a.t/40):1;
  try{g.save();g.translate(x,y);g.scale(s,s);g.translate(-x,-y);drawEnemy(g,fake,al);g.restore()}catch(e){g.restore();g.restore();return _da.apply(this,arguments)}
  if(!dead){g.save();g.globalCompositeOperation='lighter';const r=Math.max(T.w,T.h)*s*.8,cy=y-T.h*s*.5,gr=g.createRadialGradient(x,cy,0,x,cy,r);gr.addColorStop(0,'rgba(108,255,154,'+(a.bossSoul?.26:.18)+')');gr.addColorStop(1,'rgba(108,255,154,0)');g.fillStyle=gr;g.fillRect(x-r,cy-r,r*2,r*2);g.restore();
    if(a.bossSoul){const w=26,by=y-T.h*s-8;g.fillStyle='#07050a';g.fillRect(x-w/2-.8,by-.8,w+1.6,3.2);g.fillStyle='#6cff9a';g.fillRect(x-w/2,by,w*Math.max(0,a.hp/a.max),1.6)}}
  g.restore()}}
/* a small prompt for the keyboard and pad: which soul you hold and when it can rise */
{const _r=render;render=function(al){_r(al);if(!pl||pl.cls!=='necro'||!pl.soul||mode!=='play'||titleOn||(typeof introOn!=='undefined'&&introOn)||paused)return;
  const left=Math.max(0,((pl.soulCd||0)-tk)/60),nm=soulCase(bossName(pl.soul)).replace(/^./,c=>c.toUpperCase()),t=left>0?nm+', ready in '+Math.ceil(left)+'s':kp('H')+': raise '+nm;
  X.save();X.setTransform(1,0,0,1,0,0);X.font='600 '+(6*K)+'px Rubik,sans-serif';X.textAlign='center';X.lineWidth=2.4*K/3;X.strokeStyle='#07050a';X.strokeText(t,cv.width/2,cv.height-6*K);X.fillStyle=left>0?'rgba(190,205,195,.7)':'#8cffb4';X.fillText(t,cv.width/2,cv.height-6*K);X.restore()}}
{const T=['Tap attack: soul bolt (drains life from kills)','Foes you kill rise as themselves and fight for you for 14 seconds (three at a time)','Hold attack: a stream of soul fire','{S}: Soul Nova (calls two servants, heals you for each foe it hits)','{H}: after a boss dies, raise its soul as a risen mini-boss for 28 seconds (long wait)'];MOVES.necro=T;
  if(CLS.necro)CLS.necro.desc='A pale mage of the grave. Foes you kill rise as themselves to fight for you, and a slain boss can be raised as a servant. Soul Nova calls more and heals you for each foe it touches.';
  if(typeof NEWHEROES!=='undefined'&&NEWHEROES.necro&&NEWHEROES.necro.moves)NEWHEROES.necro.moves=T}

HOT[3][1]=()=>pl&&pl.cls==='necro'&&pl.soul?'Raise':'Rally';
