/* Deepdelve: Entity table, spawning, movement and effects. */
/* =========================== entities =========================== */
const ET={
 rat:{w:14,h:8,hp:18,dmg:7,range:150,gold:2,xp:4,blood:'#5a0e16',spd:1.5},
 goblin:{w:9,h:18,hp:30,dmg:12,range:170,gold:4,xp:8,blood:'#4f7d22',spd:1},
 skeleton:{w:9,h:27,hp:26,dmg:10,range:250,gold:4,xp:9,blood:'#a89e84',spd:.7},
 ogre:{w:18,h:34,hp:95,dmg:22,range:180,gold:10,xp:22,blood:'#7a1420',spd:.55,res:.8},
 wraith:{w:14,h:22,hp:40,dmg:14,range:200,gold:6,xp:16,blood:'#3e6670',fly:1},
 boss:{w:22,h:42,hp:1000,dmg:25,range:230,gold:40,xp:0,blood:'#ff7a2a',res:1,isBoss:1},
 gaoler:{w:24,h:40,hp:420,dmg:18,range:9999,gold:35,xp:60,blood:'#5a0e16',res:1,isBoss:1},
 vermin:{w:40,h:24,hp:620,dmg:18,range:9999,gold:40,xp:80,blood:'#5a0e16',res:1,isBoss:1},
 abbot:{w:16,h:38,hp:800,dmg:21,range:9999,gold:45,xp:100,blood:'#a89e84',res:1,isBoss:1,fly:1}
};
/* how much tougher foes get per floor: steep down to the crypt, then a steadier climb through the Deeps */
const foeHpX=d=>d<=5?1+.3*(d-1):2.2+.29*(d-5),foeDmgX=d=>d<=5?1+.15*(d-1):1.6+.115*(d-5);
function spawn(k,x,y){
  const t=ET[k],m=(t.isBoss?FEEL.bossHpX[depth-1]||1:foeHpX(depth))*DIF.hp,hp=Math.round(t.hp*m);
  enemies.push({k,x,y,px:x,py:y,w:t.w,h:t.h,vx:0,vy:0,hp,max:hp,dmg:Math.round(t.dmg*(t.isBoss?FEEL.bossDmgX[depth-1]||1:foeDmgX(depth))*DIF.dmg),face:-1,st:'walk',t:0,cd:ri(40,90),flash:0,stun:0,aggro:false,pdir:pick([-1,1]),ph:Math.random()*100,id:++uid,onGround:false,alert:0,hit:false,bite:0,dot:null});
}
function newPlayer(cls){const p={cls,x:0,y:0,px:0,py:0,w:10,h:26,vx:0,vy:0,face:1,onGround:false,state:'normal',t:0,ci:0,coy:0,jumps:1,jb:0,ab:0,rb:0,fb:0,sb:0,inv:0,rcd:0,scd:0,drop:0,run:0,runP:0,land:0,jsq:0,hp:1,max:1,wep:0,gold:0,pot:2,potMax:3,kills:0,lvl:1,xp:0,pts:0,ranks:{},bHp:0,bArmor:0,swUsed:false,shot:false,cards:[],rush:0};
  const r=save.cls[cls],ar=ARM[save.armor];Object.assign(p,{lvl:r.lvl,xp:r.xp,pts:r.pts,ranks:r.ranks,wep:r.wep,bArmor:ar.a,bHp:ar.hp,potMax:3+save.belt,pot:2+save.belt});
  p.st=stats(p);p.max=p.hp=p.st.hp;return p}

function moveEnt(e){
  e.x+=e.vx;e.hw=0;
  const t0=Math.floor(e.y/TS),t1=Math.floor((e.y+e.h-.01)/TS);
  if(e.vx>0){const tx=Math.floor((e.x+e.w-.01)/TS);for(let ty=t0;ty<=t1;ty++)if(solid(tx,ty)){e.x=tx*TS-e.w;e.vx=0;e.hw=1;break}}
  else if(e.vx<0){const tx=Math.floor(e.x/TS);for(let ty=t0;ty<=t1;ty++)if(solid(tx,ty)){e.x=(tx+1)*TS;e.vx=0;e.hw=-1;break}}
  const ob=e.y+e.h;e.y+=e.vy;e.onGround=false;
  const a0=Math.floor(e.x/TS),a1=Math.floor((e.x+e.w-.01)/TS);
  if(e.vy>0){const ty=Math.floor((e.y+e.h-.01)/TS);for(let tx=a0;tx<=a1;tx++){const t=tAt(tx,ty);if(t===1||t===4||t===5||(t===2&&ob<=ty*TS+.5&&!(e.drop>0))){e.y=ty*TS-e.h;e.vy=0;e.onGround=true;break}}}
  else if(e.vy<0){const ty=Math.floor(e.y/TS);for(let tx=a0;tx<=a1;tx++)if(solid(tx,ty)){e.y=(ty+1)*TS;e.vy=0;break}}
}
function blocked(e,dir){
  const tx=Math.floor((dir>0?e.x+e.w+2:e.x-2)/TS);
  if(!standable(tx,Math.floor((e.y+e.h+2)/TS)))return true;
  for(let ty=Math.floor(e.y/TS);ty<=Math.floor((e.y+e.h-1)/TS);ty++)if(solid(tx,ty))return true;
  return false;
}

/* ---------- effects ---------- */
function burst(x,y,c,n,o={}){
  const{sp=2.2,g=.14,life=30,s=1,glow=0,up=1,fric=.96,streak=0}=o;
  const cap=enemies.length>14?380:800;for(let i=0;i<n&&parts.length<cap;i++){const a=Math.random()*6.283,v=sp*(.3+Math.random()*.7);
    parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-up,g,life:Math.round(life*(.6+Math.random()*.6)),max:life,c,s:s*(.6+Math.random()*.8),glow,fric,streak})}
}
function num(x,y,v,c,sc=1){if(texts.length>=36)texts.shift();texts.push({x,y,s:String(v),c,sc,life:46,vy:-1.3})}
function doShake(a){if(a>=3)padRumble(Math.min(1,a/16),60+a*12,Math.min(1,a/9));if(!RM&&SET.shake)shake=Math.max(shake,a)}
function toast(t,sub=''){const el=$('toast');el.textContent=t;if(sub){const s=document.createElement('small');s.textContent=sub;el.append(s)}el.classList.remove('on');el.classList.toggle('menu',mode!=='play'&&mode!=='trans'&&(!$('ov').hidden||!$('title').hidden||!$('achs').hidden));/* in the menus it needs its own box, over them */void el.offsetWidth;el.classList.add('on')}
/* a big drop is a few fat coins, not hundreds of loose ones: each coin carries a value `v` (many coins on a floor lagged slow computers) */
function dropCoins(x,y,n){n=Math.floor(n*((pl&&pl.st&&pl.st.goldX)||1)+Math.random());/* by chance, not to the nearest: 10% more of a 4 gold drop was always 4 */if(n<=0)return;const k=Math.min(n,depth>=17?4:6),base=Math.floor(n/k);let extra=n-base*k;
  for(let i=0;i<k;i++){const v=base+(i<extra?1:0);if(!v)continue;
    if(coins.length>=30){const q=coins[(Math.random()*coins.length)|0];q.v=(q.v||1)+v;continue}
    coins.push({x,y,w:4,h:4,vx:rf(-1.6,1.6),vy:rf(-3.5,-1.5),t:0,px:x,py:y,sp:Math.random()*6,v})}}
