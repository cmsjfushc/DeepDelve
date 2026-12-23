/* Deepdelve: Enemy AI, projectiles, coins and particles. */
/* =========================== enemies =========================== */
const LOSES=/^(wind|lunge|draw|smash|swoop|pounceW?|diveW?|bashW?|aimW|hexW|slash|screamW|throwW|slamW?|castW|eelW|eelS)$/;// attacks that need to see you
function updEnemy(e){
  if(e.dead){e.dt++;return}
  if(e.sleep)return;
  if(e.guard>0)e.guard--;if(e.rngT>0&&--e.rngT===0)e.rng=0;
  if(e.gap&&(e.st==='walk'||e.st==='rest')&&e.aggro){e.gap=0;e.st=GAP[e.k];e.t=0;e.vx=0}
  e.t++;if(e.flash>0)e.flash--;if(e.sq>0){e.sq*=FEEL.squashDecay;if(e.sq<.04)e.sq=0}if(e.cd>0)e.cd--;if(e.bite>0)e.bite--;if(e.alert>0)e.alert--;
  if(e.dot){e.dot.t++;if(e.dot.t%10===0)burst(e.x+rf(0,e.w),e.y+rf(0,e.h),e.dot.c,1,{sp:.4,g:-.05,up:.3,glow:1,life:24});if(e.dot.t%30===0){damageEnemy(e,e.dot.d,0,0,{dot:1,c:e.dot.c});if(--e.dot.n<=0)e.dot=null;if(e.dead)return}}
  const T=ET[e.k],dx=(pl.x+5)-(e.x+e.w/2),dy=(pl.y+pl.h)-(e.y+e.h),adx=Math.abs(dx),alive=pl.state!=='dead'&&!(pl.invis>0&&!T.isBoss);
  if(!e.aggro&&alive&&!T.isBoss&&adx<T.range&&Math.abs(dy)<80){e.aggro=true;e.alert=36}
  if(!alive){e.aggro=false;/* a foe that loses you lets its attack go: it used to hold the blow back and land it, without a new warning, the moment you were seen */
    if(pl.invis>0&&LOSES.test(e.st)){e.st='walk';e.t=0;e.tok=false;e.cd=Math.max(e.cd||0,30)}}
  if(e.stun>0){e.stun--;e.vx*=FEEL.kbFric;phys(e);return}
  AI[e.k](e,dx,dy,adx);teleTick(e);
  phys(e);
}
function phys(e){if(ET[e.k].fly){e.x+=e.vx;e.y+=e.vy;e.vx*=.97;e.vy*=.97}else{e.vy=Math.min(e.vy+.36,6.5);moveEnt(e);if(e.y>LH*TS+40){/* a foe you hurt and knocked into a pit is your kill: its gold flies up to you */if(e.hp<e.max&&!e.dead&&!ET[e.k].isBoss&&pl.state!=='dead'){const n=coins.length;killEnemy(e);for(let i=n;i<coins.length;i++)coins[i].free=1}e.dead=true;e.dt=99}}}
function walk(e,dir,spd){e.face=dir;if(blocked(e,dir)){e.vx=appr(e.vx,0,.3);return false}e.vx=appr(e.vx,dir*spd,.15);return true}
function patrol(e,spd){if((e.t+e.ph)%200<130){if(!walk(e,e.pdir,spd*.5))e.pdir*=-1}else e.vx=appr(e.vx,0,.2)}
/* step up to you and stop at arm's length: a foe between blows used to run back and forth through you */
function closeIn(e,dx,spd){const d=Math.sign(dx)||e.face;if(Math.abs(dx)<18&&e.cd>0){e.vx=appr(e.vx,0,.3);e.face=d}else walk(e,d,spd)}
function strike(e,hb,d){if(!e.hit&&ov(hb,pl)){redNow=isRedAtk(e);if(hurtPlayer(d,e.x+e.w/2))e.hit=true;redNow=false}}
/* is there open air between a foe's eyes and yours? Archers and casters step closer instead of shooting at stone */
function seeP(e){const x=e.x+e.w/2,y=e.y+8,dx=pl.x+5-x,dy=pl.y+10-y,n=Math.ceil(Math.hypot(dx,dy)/7);for(let i=1;i<n;i++)if(solid(Math.floor((x+dx*i/n)/TS),Math.floor((y+dy*i/n)/TS)))return false;return true}
const front=(e,reach,h,yo=0)=>({x:e.face>0?e.x+e.w/2:e.x+e.w/2-reach,y:e.y+yo,w:reach,h});
const AI={
 rat(e,dx,dy,adx){if(!e.aggro)return patrol(e,1.5);walk(e,Math.sign(dx)||e.face,1.5);if(e.onGround&&Math.random()<.012)e.vy=-2.6;touch(e,e.dmg,45)},
 goblin(e,dx,dy,adx){
  if(!e.aggro)return patrol(e,1);
  if(e.st==='walk'){closeIn(e,dx,1);if(adx<48&&Math.abs(dy)<24&&e.cd===0){e.st='wind';e.t=0;e.vx=0}}
  else if(e.st==='wind'){e.vx=appr(e.vx,0,.3);if(e.t>=26){e.st='lunge';e.t=0;e.hit=false;e.vx=e.face*3.8;sfx('swing',e.x);burst(e.x+4,e.y+e.h,'#6b6478',5,{sp:1,life:12})}}
  else if(e.st==='lunge'){if(blocked(e,e.face))e.vx=0;strike(e,front(e,17,14,2),e.dmg);if(e.t>=12){e.st='rest';e.t=0}}
  else{e.vx=appr(e.vx,0,.2);if(e.t>=34){e.st='walk';e.t=0;e.cd=40}}},
 skeleton(e,dx,dy,adx){
  if(!e.aggro)return patrol(e,.7);
  if(e.st==='walk'){
    const ready=e.cd===0&&e.onGround,sees=!ready||seeP(e);
    if(!sees)walk(e,Math.sign(dx)||e.face,.7);else if(adx<72){walk(e,-Math.sign(dx)||1,.75);e.face=Math.sign(dx)||e.face}else if(adx>160)walk(e,Math.sign(dx),.7);else{e.vx=appr(e.vx,0,.2);e.face=Math.sign(dx)||e.face}
    if(ready&&sees&&adx<230&&Math.abs(dy)<110){e.st='draw';e.t=0;e.aimA=0}}
  else if(e.st==='draw'){e.vx=appr(e.vx,0,.3);e.face=Math.sign(dx)||e.face;
    // level with you it shoots straight; above or below you it aims, and holds that aim for the last moments
    if(e.t<26)e.aimA=Math.abs(dy)>22&&pl.onGround?clamp(Math.atan2(pl.y+12-(e.y+10),Math.max(20,adx)),-.8,.8):0;
    if(e.t>=36){const a=e.aimA||0;sfx('bow',e.x);proj.push({k:'arrow',x:e.x+e.w/2+e.face*6,y:e.y+9,w:9,h:3,vx:Math.cos(a)*e.face*3.4,vy:Math.sin(a)*3.4,d:e.dmg,life:200});e.st='walk';e.t=0;e.cd=ri(80,110)}}},
 ogre(e,dx,dy,adx){
  if(!e.aggro)return patrol(e,.55);
  if(e.st==='walk'){walk(e,Math.sign(dx)||e.face,.55);if(adx<54&&Math.abs(dy)<30&&e.cd===0){e.st='wind';e.t=0}}
  else if(e.st==='wind'){e.vx=0;if(e.t>=42){e.st='smash';e.t=0;e.hit=false;doShake(7);sfx('smash',e.x);burst(e.x+e.w/2+e.face*28,e.y+e.h,'#6b6478',16,{sp:2.4,up:1.2,life:24})}}
  else if(e.st==='smash'){strike(e,front(e,48,40,-6),e.dmg);if(e.t>=8){e.st='rest';e.t=0}}
  else if(e.t>=44){e.st='walk';e.t=0;e.cd=50}},
 wraith(e,dx,dy,adx){
  const cx=e.x+e.w/2,cy=e.y+e.h/2,tx=pl.x+5,ty=pl.y+pl.h/2,dist=Math.hypot(tx-cx,ty-cy)||1;
  if(!e.aggro){e.vy=Math.sin((tk+e.ph)/40)*.3;return}
  e.face=Math.sign(tx-cx)||e.face;
  if(e.st==='walk'){const gx=tx+Math.sin((tk+e.ph)/50)*50,gy=ty-36+Math.sin((tk+e.ph)/23)*8;
    e.vx=clamp(e.vx+Math.sign(gx-cx)*.05,-1.1,1.1);e.vy=clamp(e.vy+Math.sign(gy-cy)*.05,-1,1);
    touch(e,Math.round(e.dmg*.6),60);
    if(e.cd===0&&dist<160){e.st='wind';e.t=0}}
  else if(e.st==='wind'){e.vx*=.85;e.vy*=.85;if(e.t>=30){e.st='swoop';e.t=0;e.hit=false;sfx('swoop',e.x);e.vx=(tx-cx)/dist*3.6;e.vy=(ty-cy)/dist*3.6}}
  else if(e.st==='swoop'){e.vx/=.97;e.vy/=.97;strike(e,e,e.dmg);if(e.t>=32){e.st='walk';e.t=0;e.cd=ri(110,150)}}},
 boss(e,dx,dy,adx){
  if(!e.aggro)return;
  const rage=e.hp<e.max*DIF.rage,sp=rage?.75:1;
  if(rage&&tk%4===0)burst(e.x+rf(0,e.w),e.y+rf(0,e.h),'#ff8a3a',1,{sp:.4,g:-.06,up:.3,glow:1,life:30});
  const waves=()=>{for(const d of[-1,1])proj.push({k:'wave',x:e.x+e.w/2+d*12-5,y:e.y+e.h-16,w:10,h:16,vx:d*2.7,vy:0,d:Math.round(e.dmg*.65),life:90});doShake(9)};
  if(e.st==='walk'){walk(e,Math.sign(dx)||e.face,.85);if(e.t>=(rage?30:50)){e.t=0;e.st=adx<66?'slamW':adx>150?pick(['chargeW','leapW']):pick(['slamW','chargeW','leapW','chargeW','leapW'])}}
  else if(e.st==='slamW'){e.vx=appr(e.vx,0,.3);if(e.t>=Math.max(FEEL.bossWindMin,36*sp)){e.st='slam';e.t=0;e.hit=false;waves();sfx('boomBig',e.x);burst(e.x+e.w/2+e.face*32,e.y+e.h,'#ff8a3a',20,{sp:2.8,glow:1,life:26})}}
  else if(e.st==='slam'){strike(e,front(e,58,48,-8),e.dmg);if(e.t>=10){e.st='rest';e.t=0}}
  else if(e.st==='chargeW'){e.face=Math.sign(dx)||e.face;e.vx=appr(e.vx,0,.3);if(tk%3===0)burst(e.x+e.w/2-e.face*8,e.y+e.h,'#ffb070',1,{sp:1,glow:1,life:10});if(e.t>=Math.max(FEEL.bossWindMin,32*sp)){e.st='charge';e.t=0;e.hit=false;sfx('roar',e.x)}}
  else if(e.st==='charge'){e.vx=e.face*4.4;strike(e,e,Math.round(e.dmg*.85));if(tk%2===0)burst(e.x+e.w/2,e.y+e.h,'#6b6478',1,{sp:1,life:12});if(e.hw||e.t>=50){if(e.hw){doShake(8);burst(e.x+e.w/2+e.face*10,e.y+10,'#6b6478',14,{sp:2.4,life:20})}e.st='rest';e.t=0;e.vx=-e.face*1.5}}
  else if(e.st==='leapW'){e.vx=appr(e.vx,0,.3);if(e.t>=Math.max(FEEL.bossWindMin,22*sp)){e.st='leap';e.t=0;e.vy=-7;e.vx=clamp(dx/42,-3.6,3.6)}}
  else if(e.st==='leap'){if(e.t>4&&e.onGround){e.st='rest';e.t=0;e.vx=0;waves();burst(e.x+e.w/2,e.y+e.h,'#6b6478',22,{sp:2.8,up:1,life:24})}else{e.hit=false;strike(e,e,Math.round(e.dmg*.7))}}
  else{e.vx=appr(e.vx,0,.25);if(e.t>=(rage?28:44)){e.st='walk';e.t=0}}}
};

/* an arrow that goes through its foe bends on to the next one in the line, instead of running into the floor behind the first */
function nextInLine(a){const s=Math.sign(a.vx),x=a.x+a.w/2,y=a.y+a.h/2;let b=0,bd=220;for(const e of enemies){if(e.dead||e.hide||a.hit.has(e.id))continue;const dx=(e.x+e.w/2-x)*s,dy=e.y+e.h/2-y;if(dx>4&&dx<bd&&Math.abs(dy)<12+dx*.4&&clearShot(x,y,e.x+e.w/2,e.y+e.h/2)){bd=dx;b=e.id}}return b}
function updProj(){
  for(const a of proj){
    if(a.dead)continue;a.life--;
    if(a.k==='bone'||a.k==='hook'){const _o=pl,_t=a.tp!=null&&PLAYERS[a.tp];if(_t)pl=_t;try{updBossProj(a)}finally{pl=_o}if(a.life<=0)a.dead=1;continue}
    if(a.k==='arrow'||a.k==='parrow'){let near=null;
      if(a.stuck){if(a.life<=0)a.dead=1;continue}
      if(a.tgt&&a.own){const e=enemies.find(q=>q.id===a.tgt&&!q.dead);if(e){const dx=e.x+e.w/2-(a.x+a.w/2),dy=e.y+e.h/2-(a.y+a.h/2);if(dx*Math.sign(a.vx)>0){const sp=Math.hypot(a.vx,a.vy),cu=Math.atan2(a.vy,a.vx);let d=Math.atan2(dy,dx)-cu;d=Math.atan2(Math.sin(d),Math.cos(d));const na=cu+clamp(d,-.07*aimMul(),.07*aimMul());a.vx=Math.cos(na)*sp;a.vy=Math.sin(na)*sp}}}
      a.vy+=a.g||0;a.x+=a.vx;a.y+=a.vy;if(a.own&&tk%2===0)parts.push({x:a.x+(a.vx>0?0:a.w),y:a.y+a.h/2,vx:0,vy:0,g:0,life:a.pow>=1?16:9,max:16,c:a.pow>=1?'#ffd890':'#9a958c',s:a.pow>=1?1:.6,glow:1,fric:1});
      if(a.nx!=null){const x0=Math.min(a.nx-2,a.x),y0=Math.min(a.y,a.ny-28);near={x:x0,y:y0,w:Math.max(a.nx+2,a.x+a.w)-x0,h:Math.max(a.ny,a.y+a.h)-y0};delete a.nx;delete a.ny}
      const wall=solid(Math.floor((a.x+(a.vx>0?a.w:0))/TS),Math.floor((a.y+a.h/2)/TS));
      if(wall&&!near){a.stuck=1;a.life=50;sfx('thunk',a.x);burst(a.x,a.y,'#9a7040',3,{sp:1,life:10});continue}
      if(a.own){const _o=pl,_w=ownerOf(a);if(_w)pl=_w;for(const e of enemies)if(!e.dead&&!e.hide&&!a.hit.has(e.id)&&ov(near||a,e)){a.hit.add(e.id);if(damageEnemy(e,a.d,Math.sign(a.vx),1.2+2.4*(a.pow||0),{crit:a.crit,small:!(a.pow>=1),big:a.pow>=1,heavy:a.pow>=1,ranged:1})==='blocked'){a.dead=1;break}if(pl.st.poison&&!e.dead)addStatus(e,'poison',1);if(--a.pierce<0){a.dead=1;break}if(a.tgt===e.id)a.tgt=nextInLine(a)}
        for(const c of chests)if(!c.open&&ov(a,c)){openChest(c);a.dead=1}pl=_o;if(wall&&!a.dead){a.stuck=1;a.life=50}}
      else eachP(q=>{if(!a.dead&&ov(a,q)&&hurtPlayer(a.d,a.x))a.dead=1});
    }else if(a.k==='bolt'){
      a.x+=a.vx;a.y+=a.vy||0;if(tk%1===0)burst(a.x+3,a.y+3,pick(a.soul?['#7dff9a','#2aff6a','#e0ffe8']:['#ffb04a','#ff7a2a','#ffe9a0']),2,{sp:.6,g:-.04,up:.2,glow:1,life:16});
      let boom=solid(Math.floor((a.x+3)/TS),Math.floor((a.y+3)/TS))||a.life<=0;
      if(!boom)for(const e of enemies)if(!e.dead&&!e.hide&&ov(a,e)){boom=true;break}/* a foe under the floor or water doesn't stop a shot */
      if(!boom)for(const c of chests)if(!c.open&&ov(a,c))boom=true;
      if(boom){const _o=pl,_w=ownerOf(a);if(_w)pl=_w;SOULFX=!!a.soul;try{explode(a.x+3,a.y+3,20*pl.st.radius,a.d,2.2,false,1)}finally{pl=_o;SOULFX=false}a.dead=1}
    }else{
      a.x+=a.vx;
      const tx=Math.floor((a.x+a.w/2+Math.sign(a.vx)*6)/TS),ty=Math.floor((a.y+a.h+2)/TS);
      if(solid(tx,Math.floor((a.y+4)/TS))||!standable(tx,ty))a.life=Math.min(a.life,1);
      if(tk%2===0)burst(a.x+a.w/2,a.y+a.h,a.dust?'#6b6478':'#ff8a3a',a.dust?2:1,{sp:.8,g:a.dust?.02:-.08,up:.6,glow:a.dust?0:1,life:18});
      eachP(q=>{if(a.life>0&&ov(a,q)){redNow=true;if(hurtPlayer(a.d,a.x))a.life=0;redNow=false}});
    }
    if(a.life<=0)a.dead=1;
  }
  proj=proj.filter(a=>!a.dead);
}
function updCoins(){
  for(const c of coins){
    c.t++;c.sp+=.25;const tp=nearP(c.x,c.y),dx=tp.x+5-c.x,dy=tp.y+10-c.y,d=Math.hypot(dx,dy)||1;
    if((c.free||c.t>28&&d<80)&&tp.state!=='dead'){c.vx+=dx/d*.5;c.vy+=dy/d*.5;c.vx*=.9;c.vy*=.9;c.x+=c.vx;c.y+=c.vy}
    else{c.vy=Math.min(c.vy+.25,5);const vy=c.vy;moveEnt(c);if(c.onGround&&vy>1.2)c.vy=-vy*.45;c.vx*=c.onGround?.8:.98}
    if(d<9&&c.t>10){c.got=1;const cv_=c.v||1;if(PLAYERS.length){for(const q of PLAYERS)if(!q.gone)q.gold+=cv_}else pl.gold+=cv_;if(RS)RS.gold+=cv_;if(tk-lastCoin>3){lastCoin=tk;sfx('coin')}burst(c.x,c.y,'#c9a24a',2,{sp:.8,glow:1,life:10,g:0})}
  }
  coins=coins.filter(c=>!c.got);
  for(const it of pickups){it.t++;if(it.vy!==0){it.vy=Math.min(it.vy+.2,4);it.y+=it.vy;if(it.vy<0){const cy=Math.floor(it.y/TS);if(solid(Math.floor((it.x+5)/TS),cy)&&!solid(Math.floor((it.x+5)/TS),cy+1)){it.y=(cy+1)*TS;it.vy=.1}}const ty=Math.floor((it.y+it.h)/TS);if(it.vy>0&&standable(Math.floor((it.x+5)/TS),ty)){it.y=ty*TS-it.h;it.vy=0}}
    if(it.t>20)eachP(q=>{if(!it.got&&ov(it,q)&&q.state!=='dead'&&!q.down){it.got=1;grab(it)}})}
  pickups=pickups.filter(i=>!i.got);
}
function updParts(){
  for(const q of parts){q.vx*=q.fric;q.vy+=q.g;q.x+=q.vx;q.y+=q.vy;q.life--;
    if(!q.glow&&q.vy>0&&solid(Math.floor(q.x/TS),Math.floor(q.y/TS))){q.y-=q.vy;q.vy=0;q.vx*=.5}}
  parts=parts.filter(q=>q.life>0);
  for(const t of texts){t.life--;t.y+=t.vy;t.vy*=.92}texts=texts.filter(t=>t.life>0);
  for(const g of ghosts)g.life--;ghosts=ghosts.filter(g=>g.life>0);
  for(const r of rings)r.t++;rings=rings.filter(r=>r.t<18);
  for(const t of torches)if(Math.abs(t.x-cam.x-VW/2)<VW&&Math.random()<.08)parts.push({x:t.x+rf(-2,2),y:t.y-8,vx:rf(-.2,.2),vy:rf(-.9,-.4),g:-.004,life:70,max:70,c:'#ffb054',s:.8,glow:1,fric:.99});
  if(Math.random()<.14)parts.push({x:cam.x+rf(0,VW),y:cam.y+rf(0,VH),vx:rf(-.25,.1),vy:rf(.12,.35),g:0,life:200,max:200,c:pick(['#8a8580','#6e6a66','#a09a92']),s:rf(.4,.8),glow:0,fric:1});
}
