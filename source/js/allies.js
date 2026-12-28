/* Deepdelve: hirelings. Press H (R3 on a controller, Hire on touch) to spend gold and call a hireling to your side.
   A Sellsword who wades in with a sword, a Bowman who shoots from behind you, or a Hedge-witch who throws fire and
   mends your wounds. Two at a time. They follow you down the stairs until they fall, and every hire this run costs more.
   Foes don't chase them, but they get hit if they stand in a swing, and they block arrows meant for you. */
const HIRE={
  sell:{n:'Sellsword',cls:'knight',hp:70,cape:['#2e4a86','#16264a'],d:'Wades in with a sword. Tough.',pow:.45},
  bow:{n:'Bowman',cls:'ranger',hp:50,cape:['#2e6a7a','#16363e'],d:'Shoots from behind you.',pow:.75},
  witch:{n:'Hedge-witch',cls:'pyro',hp:45,cape:['#4a2e7a','#22143e'],d:'Throws fire and mends your wounds.',pow:.8}};
const HIRE_ORDER=['sell','bow','witch'],HIRE_MAX=2;
let allies=[],hireRun=0,hireRot=0,comOrder='follow',curAlly=null;
const hirePow=()=>(8+5*depth+WDMG[pl.wep]*.5)*((pl.cls==='necro'&&pl.st&&pl.st.dread)||1)*(curAlly&&typeof allyMul==='function'?allyMul(curAlly):1)*((curAlly&&curAlly.dm)||1);
const hireCost=()=>Math.round((30+15*(depth-1))*(1+.35*hireRun)/5)*5;
ACH.push({id:'hire1',n:'Coin for Steel',d:'Hire your first recruit in the Barracks at camp.',i:'⚑'},{id:'hire10',n:'Company Captain',d:'Hire 10 recruits.',i:'⚔'});
/* controls: H on the keyboard (rebindable), R3 on a controller, a Hire button on touch screens */
ACTIONS.splice(ACTIONS.findIndex(a=>a[0]==='W')+1,0,['H','Rally, raise or change beast']);DEFBIND.H=['h'];applyBinds();

{const tb=document.createElement('button');tb.dataset.k='H';tb.className='tsm';tb.textContent='Hire';const top=TOV.querySelector('.ttop');top&&top.insertBefore(tb,top.firstChild);
  const up=()=>{held.H=false;tb.classList.remove('on')};
  tb.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();try{tb.setPointerCapture(e.pointerId)}catch(_){}press('H');tb.classList.add('on')});
  tb.addEventListener('pointerup',up);tb.addEventListener('pointercancel',up);tb.addEventListener('lostpointercapture',up)}
function newAlly(k,x,y,free){const H=HIRE[k];
  const a={k,cls:H.cls,x,y,px:x,py:y,w:10,h:26,vx:0,vy:0,face:pl?pl.face:1,onGround:false,state:'normal',t:0,ci:0,run:0,runP:0,land:0,jsq:0,aimA:0,shot:false,relT:0,
    wep:Math.min(3,Math.max(1,pl?pl.wep:1)),inv:50,cd:30,heal:200,lost:0,wait:0,stuck:0,ign:0,near:1e9,busy:0,leap:0,id:++uid,free:!!free,drop:1,combo:0,_cape:'base',_glow:'none',
    cape:mkChain(7,x,y+6,3.1),plume:null};if(PLAYERS.length&&pl)a.pid=pl.pid;// co-op: it follows and fights for the hero who called it
  a.max=a.hp=Math.round(H.hp+22*(depth-1));allies.push(a);
  burst(x+5,y+13,'#9ab8ff',26,{sp:2.4,glow:1,g:-.03,life:30});rings.push({x:x+5,y:y+13,r:34,t:0,c:'150,180,255'});return a}
/* is there floor to land on at column c, close to row r? (never spikes) */
function allyFloor(c,r,up=2,down=3){for(let y=r-up;y<=r+down;y++){const t=tAt(c,y);if(t===3)return false;if(t===1||t===2||t===5){if(!solid(c,y-1)&&!solid(c,y-2))return true;if(t!==1)return false}}return false}
/* where a hireling can stand near the hero: open air, with real floor underneath */
function allySpot(){const p=pl,r=Math.round((p.y+p.h)/TS);for(const d of[-p.face,p.face])for(const o of[18,10,26]){const x=p.x+d*o,tx=Math.floor((x+5)/TS);let ok=allyFloor(tx,r,0,1);
    for(let ty=Math.floor((p.y-30)/TS);ty<=Math.floor((p.y+p.h-1)/TS);ty++)if(solid(tx,ty)||solid(Math.floor(x/TS),ty)||solid(Math.floor((x+9)/TS),ty))ok=false;if(ok)return x}
  return p.x}
function allyWarp(a){const puff=(n,s)=>burst(a.x+5,a.y+13,'#9ab8ff',n,{sp:s,glow:1,life:22});puff(14,1.6);a.x=allySpot();a.y=pl.y-2;a.vx=a.vy=0;a.lost=0;a.wait=0;a.stuck=0;a.ign=0;a.near=1e9;a.inv=Math.max(a.inv,40);a.state='normal';a.t=0;a.face=pl.face;
  a.cape=mkChain(7,a.x,a.y+6,3.1);a.px=a.x;a.py=a.y;puff(18,2);rings.push({x:a.x+5,y:a.y+13,r:20,t:0,c:'150,180,255'});sfx('blink',a.x)}
function hire(){const p=pl;
  if(!p||mode!=='play'||p.state==='dead'||bi||(typeof HOL!=='undefined'&&HOL&&HOL.intro))return;
  if(typeof training!=='undefined'&&training){toast('No recruits in the yard','Practise on your own');return}
  if(allies.filter(a=>a.state!=='dead'&&!a.snow&&!a.skel).length>=HIRE_MAX){toast('Your company is full','Two recruits at a time');sfx('deny');return}
  const cost=hireCost();if(p.gold<cost){toast('Not enough gold','A recruit costs '+cost+' gold right now');sfx('deny');return}
  p.gold-=cost;hireRun++;const have=new Set(allies.filter(a=>a.state!=='dead'&&!a.snow&&!a.skel).map(a=>a.k));
  let k=HIRE_ORDER[hireRot%3];for(let i=0;i<3&&have.has(k);i++){hireRot++;k=HIRE_ORDER[hireRot%3]}hireRot++;
  if(save.hirePick&&HIRE[save.hirePick])k=save.hirePick;// chosen in camp (Camp folk): always this kind
  const a=newAlly(k,allySpot(),p.y-34);a.vy=1;
  sfx('coin');sfx('bell');for(let i=0;i<10;i++)parts.push({x:p.x+5,y:p.y+6,vx:rf(-1.4,1.4),vy:-rf(1,2.6),g:.14,life:30,max:30,c:'#e8c060',s:1.1,glow:1,fric:.98});
  toast(HIRE[k].n+' hired',HIRE[k].d+' '+cost+' gold.');hudKey='';
  save.hired=(save.hired||0)+1;grant('hire1');if(save.hired>=10)grant('hire10');saveGame()}
function asOwner(a,fn){const p=ownerOf(a),o=pl;if(p&&!p.gone)pl=p;try{return fn(a)}finally{pl=o}}
/* ---------- thinking ---------- */
function allyTarget(a){{const d=Math.abs(pl.x-a.x);a.far=comOrder==='follow'&&(d>230||a.far&&d>120);if(a.far)return null}let best=null,bd=1e9;const ax=a.x+5,ay=a.y+13,off=comOrder==='follow'?Math.abs(pl.x-a.x):0;
  for(const e of enemies){if(e.dead||e.sleep||e.hide||(e.alpha??1)<.4||e.k==='dummy'||e.k==='spar')continue;const dx=e.x+e.w/2-ax,dy=e.y+e.h/2-ay;const ch=comOrder==='charge',hd=comOrder==='hold';if(Math.abs(dx)>(ch?360:hd?150:230)||Math.abs(dy)>(ch?130:90)||off>170&&Math.abs(e.x-pl.x)>off-40)continue;/* told to follow: when you have gone on, only a foe nearer to you is worth stopping for */
    if(!ch&&!e.aggro&&Math.abs(e.x-pl.x)>180||a.k==='sell'&&Math.abs(e.y+e.h-a.y-a.h)>=40&&!ET[e.k].fly)continue;/* a sword can't reach it up there: don't stand under it */const d=Math.abs(dx)+Math.abs(dy)*1.5;if(d<bd){bd=d;best=e}}
  return best}
/* walk one way. Hops steps and blocks up to 3 high, jumps a gap only when there is floor within reach, and otherwise stops
   at the edge (a.wait counts how long). `back`: stepping away from a foe, which never jumps anything */
function allyGo(a,dir,spd,back){a.face=dir;const stopAt=()=>{a.vx=a.onGround?appr(a.vx,0,.6):a.vx*.8;a.wait=(a.wait||0)+2};
  if(!a.onGround){a.vx=appr(a.vx,dir*Math.max(spd,a.leap||0),.2);return}
  a.leap=0;const cx=Math.floor((a.x+5)/TS),fx=Math.floor((a.x+5+dir*11)/TS),r=Math.round((a.y+a.h)/TS);
  if(solid(fx,r-1)||solid(fx,r-2)){// a step or a block in the way
    let top=r-1;while(top>r-5&&solid(fx,top-1))top--;const high=r-top;
    if(back||high>3||solid(fx,top-1)||solid(fx,top-2)||solid(cx,r-3)||solid(cx,top-1)||solid(cx,top-2))return stopAt();
    a.vy=high>2?-7.1:-5.8;a.jsq=7;a.leap=spd;a.vx=appr(a.vx,dir*spd,.3);return}
  if(fx!==cx&&!allyFloor(fx,r,0,3)){// a drop: how far is the other side?
    if(back)return stopAt();let land=0;for(let i=2;i<=5&&!land;i++)if(allyFloor(cx+dir*i,r,1,3))land=i;
    for(let i=1;i<=land;i++)for(let y=r-4;y<r-1;y++)if(solid(cx+dir*i,y))land=0;
    if(!land||land>4)return stopAt();a.vy=land>3?-6.2:-5.4;a.jsq=7;a.leap=land>3?2.5:land>2?2.2:1.8;a.vx=dir*a.leap;return}
  a.vx=appr(a.vx,dir*spd,.3)}
/* each has a place of their own beside the hero (swords first, then bows and staffs), so two never stand inside each other. While the hero stands still they keep the side they are on */
function allyFollow(a,spd){const ra=q=>q.k==='sell'?0:1,n=allies.filter(q=>q!==a&&q.state!=='dead'&&(ra(q)<ra(a)||ra(q)===ra(a)&&q.id<a.id)).length%3,
  sd=Math.abs(pl.vx)>.5||Math.abs(a.x-pl.x)<9?-pl.face:Math.sign(a.x-pl.x),dx=pl.x+sd*(20+19*n)-a.x;// already at the hero's side: shuffle into place, but don't hop onto things to do it
  const close=Math.abs(pl.x-a.x)<62&&Math.abs(pl.y+pl.h-a.y-a.h)<30;
  // someone ahead has stopped (at a ledge, say): wait behind them, not inside them
  const ds=Math.sign(dx),q=a.onGround&&allies.find(q=>q!==a&&q.state!=='dead'&&!q.beast&&!q.bossSoul&&q.onGround&&Math.abs(q.vx)<.5&&Math.abs(q.y+q.h-a.y-a.h)<12&&((q.x-a.x)*ds>.5&&(q.x-a.x)*ds<15||Math.abs(q.x-a.x)<=.5&&q.id<a.id));
  if(q&&Math.abs(dx)>10){const gap=(q.x-a.x)*ds,bx=a.x+(ds>0?-4:a.w+4);if(gap<11&&!inStone({x:a.x-ds*4,y:a.y,w:a.w,h:a.h})&&standable(Math.floor(bx/TS),Math.floor((a.y+a.h+2)/TS)))a.vx=appr(a.vx,-ds*.8,.2);else a.vx=appr(a.vx,0,.3);a.face=pl.face;return}
  if(Math.abs(dx)>10){const s=Math.min(spd,.9+Math.abs(dx)*.02);allyGo(a,Math.sign(dx),s,close);if(close)a.wait=0}else{a.vx=appr(a.vx,0,.3);a.face=pl.face}}
function allyHit(a,s){const R=s.reach+4,hb={x:a.face>0?a.x+5:a.x+5-R,y:a.y-2,w:R,h:a.h+4};let hit=0;
  for(const e of enemies)if(!e.dead&&!e.sleep&&!e.hide&&ov(hb,e)){const r=damageEnemy(e,Math.max(1,Math.round(hirePow()*HIRE.sell.pow*s.d*rf(.9,1.1))),a.face,s.kb*.55,{small:!s.big,big:!!s.big});if(r!=='blocked')hit=1}
  sfx('swing',a.x);if(hit)hitstop(1)}
function updAlly(a){
  a.px=a.x;a.py=a.y;a.t++;a.runP=a.run;for(const k of['inv','cd','land','jsq'])if(a[k]>0)a[k]--;
  const grav=()=>{const vy=a.vy,wasG=a.onGround;a.vy=Math.min(a.vy+.32,6.2);moveEnt(a);if(!wasG&&a.onGround&&vy>2.6){a.land=7;burst(a.x+5,a.y+a.h,'#6b6478',5,{sp:1,up:.3,g:.05,life:14})}if(a.onGround)a.run+=Math.abs(a.vx)*.2};
  if(a.state==='dead'){a.vx*=.9;grav();allyCape(a);return}
  if(a.state==='hurt'&&a.t>=12){a.state='normal';a.t=0}
  // catch up with the hero: out of a pit, out of a wall, from far behind, or from the wrong side of something too big to cross
  {const p=pl,safe=p.onGround&&p.state!=='dead'&&p.state!=='hurt',dx=Math.abs(p.x-a.x),dy=Math.abs((p.y+p.h)-(a.y+a.h)),tx=Math.floor((a.x+5)/TS),ty=Math.floor((a.y+a.h-4)/TS);
    const pit=a.y>LH*TS||tAt(tx,ty)===3||tAt(Math.floor((a.x+1)/TS),ty)===3||tAt(Math.floor((a.x+9)/TS),ty)===3||a.y+a.h>=(LH-2)*TS,inWall=solid(tx,Math.floor((a.y+13)/TS));
    a.lost=pit||inWall||dx>290||dy>150?(a.lost||0)+1:0;if(a.wait>0)a.wait--;if(a.ign>0)a.ign--;
    // no closer to the hero for a while, with nothing to fight: stuck
    const apart=dx>70||dy>44;if(!apart||a.state!=='normal'||a.busy){a.stuck=0;a.near=1e9}else{const d=dx+dy;if(d<a.near-5){a.near=d;a.stuck=0}else if(!(a.vx*(p.x-a.x)>0&&Math.abs(a.vx)>1))a.stuck=(a.stuck||0)+1}/* running after a hero who runs too is not stuck */
    // the gate of a boss arena has shut behind you with them outside
    const shut=ARN&&boss&&boss.aggro&&!boss.dead&&!bi&&p.x>ARN.gx*TS&&a.x<ARN.gx*TS;
    if(safe&&(shut||pit&&a.lost>12||comOrder!=='hold'&&(dx>520||a.lost>60||a.wait>40&&apart&&!a.busy||a.stuck>55)))allyWarp(a)}
  const idle=bi||(typeof HOL!=='undefined'&&HOL&&HOL.intro)||pl.state==='dead'||mode!=='play';
  const T=idle||a.ign>0?null:allyTarget(a),H=HIRE[a.k];a.busy=T?1:0;
  // can't get to that foe (it is across a gap): leave it and stay with the hero
  if(T&&a.k==='sell'&&a.wait>30){a.ign=150;a.wait=0}
  if(a.state==='normal'){
    if(!T){if(idle||comOrder==='hold')a.vx=appr(a.vx,0,.3);else allyFollow(a,Math.max(2.1,pl.st.spd*1.15))}
    else{const dx=T.x+T.w/2-(a.x+5),ad=Math.abs(dx),dir=Math.sign(dx)||a.face;
      if(a.k==='sell'){/* two swords on the same foe: the second fights from a step behind the first (still in reach) */const bk=allies.some(q=>q!==a&&q.k==='sell'&&!q.bossSoul&&q.state!=='dead'&&q.id<a.id&&Math.abs(q.x-a.x)<11&&Math.abs(q.y+q.h-a.y-a.h)<12)?10:0,bx=a.x+(dir>0?-4:a.w+4);
        if(ad>T.w/2+15+bk)allyGo(a,dir,1.8);else{a.vx=appr(a.vx,bk&&a.onGround&&ad<T.w/2+13+bk&&!inStone({x:a.x-dir*4,y:a.y,w:a.w,h:a.h})&&standable(Math.floor(bx/TS),Math.floor((a.y+a.h+2)/TS))?-dir*.9:0,.35);a.face=dir;if(a.cd<=0&&Math.abs(T.y+T.h-(a.y+a.h))<40){a.state='atk';a.t=0;a.ci=a.combo%3}
          // a flier out of reach overhead: jump up at it
          else if(a.cd<=0&&a.onGround&&ET[T.k].fly&&!(a.hopT>tk)){const up=a.y+a.h-T.y-T.h;if(up>=40&&up<115&&!solid(Math.floor((a.x+5)/TS),Math.floor(a.y/TS)-1)){a.vy=-Math.min(7.6,Math.sqrt(.64*(up-14)));a.jsq=7;a.hopT=tk+50}}}}
      else{const want=a.k==='bow'?100:90;
        if(ad<want-36)allyGo(a,-dir,1.6,true);else if(ad>want+70)allyGo(a,dir,1.8);else{a.vx=appr(a.vx,0,.3);a.face=dir}
        if(a.cd<=0&&ad<240&&a.onGround){a.face=dir;a.state='atk';a.t=0;a.shot=false;a.tgt=T.id;a.aimA=clamp(Math.atan2(T.y+T.h/2-(a.y+8),ad),-.8,.8)}}}}
  else if(a.state==='atk'){
    if(a.k==='sell'){const s=KSW[a.ci];a.vx=appr(a.vx,a.t===s.w?a.face*s.lunge*.8:0,.4);if(a.t===s.w)allyHit(a,s);
      if(a.t>=s.w+s.a+s.r){a.state='normal';a.t=0;a.combo++;a.cd=a.combo%3===0?ri(36,54):2}}
    else if(a.k==='bow'){a.vx=appr(a.vx,0,.3);const T2=enemies.find(q=>q.id===a.tgt&&!q.dead);
      if(T2&&!a.shot){const dx=T2.x+T2.w/2-(a.x+5);a.face=Math.sign(dx)||a.face;a.aimA=clamp(Math.atan2(T2.y+T2.h/2-(a.y+8),Math.abs(dx)),-.8,.8)}
      if(!a.shot&&a.t>=CHG){a.shot=true;a.relT=a.t;const sp=5.6;sfx('bow',a.x);
        proj.push({k:'arrow',own:1,ally:1,x:a.x+5+a.face*6,y:a.y+8,w:9,h:3,vx:Math.cos(a.aimA)*sp*a.face,vy:Math.sin(a.aimA)*sp,d:Math.max(1,Math.round(hirePow()*H.pow*rf(.9,1.1))),pierce:0,hit:new Set(),life:120,pow:.5,tgt:a.tgt,crit:Math.random()<.1});
        burst(a.x+5+a.face*8,a.y+8,'#fff3c0',4,{sp:1.2,glow:1,life:10,g:0})}
      if(!T2&&!a.shot&&a.t>8){a.state='normal';a.t=0;a.cd=20}
      if(a.shot&&a.t>=a.relT+12){a.state='normal';a.t=0;a.cd=ri(58,78)}}
    else{a.vx=appr(a.vx,0,.3);
      if(a.t===FEEL.pyroCast){sfx('cast',a.x);const an=a.aimA;proj.push({k:'bolt',own:1,ally:1,x:a.x+5+a.face*10,y:a.y+8,w:7,h:7,vx:Math.cos(an)*4.2*a.face,vy:Math.sin(an)*4.2,d:Math.max(1,Math.round(hirePow()*H.pow*rf(.9,1.1))),life:80});
        burst(a.x+5+a.face*10,a.y+8,'#ff9a4a',6,{sp:1.2,glow:1,life:12,g:-.03})}
      if(a.t>=26){a.state='normal';a.t=0;a.cd=ri(80,100)}}}
  else if(a.state==='hurt')a.vx*=.85;
  // the hedge-witch mends you now and then
  if(a.k==='witch'&&!idle&&--a.heal<=0){const hm=(typeof CC==='function'&&CC(a)&&CC(a).heal)||1;a.heal=Math.round(360/hm);const d=Math.hypot(pl.x-a.x,pl.y-a.y);if(pl.hp<pl.max&&d<150){const h=Math.max(2,Math.round(pl.max*.05*hm));pl.hp=Math.min(pl.max,pl.hp+h);num(pl.x+5,pl.y-6,'+'+h,'#7dff8a',.9);sfx('healW',a.x);
    for(let i=0;i<12;i++){const q=i/12;parts.push({x:lerp(a.x+5,pl.x+5,q),y:lerp(a.y+6,pl.y+6,q)-Math.sin(q*Math.PI)*16,vx:0,vy:-.3,g:0,life:24,max:24,c:'#9aff9a',s:.9,glow:1,fric:1})}}else a.heal=60}
  grav();allyCape(a);allyHurtTick(a)}
/* they get hurt by swings they stand in and arrows they stop */
function hurtAlly(a,d,fromX){if(a.inv>0||a.state==='dead')return false;d=Math.max(1,Math.round(d));a.hp-=d;a.inv=40;num(a.x+5,a.y-4,d,'#9ab8ff',.9);burst(a.x+5,a.y+10,'#6a0e16',8,{sp:2});sfx('hit',a.x);
  a.vx=Math.sign(a.x+5-fromX||1)*1.6;a.vy=-1.6;if(a.state!=='atk'||a.k!=='sell'){a.state='hurt';a.t=0}
  if(a.hp<=0){a.hp=0;a.state='dead';a.t=0;a.vy=-2.6;burst(a.x+5,a.y+10,'#b3192c',24,{sp:2.8,life:40});if(!a.skel)toast(a.snow?'Frost the snowman has fallen':'Your '+HIRE[a.k].n.toLowerCase()+' has fallen');sfx('kill',a.x)}return true}
function allyHurtTick(a){if(a.inv>0||a.state==='dead')return;const box={x:a.x-6,y:a.y,w:a.w+12,h:a.h};
  for(const e of enemies){if(e.dead||e.sleep||e.hide||!e.aggro||e.stun>0||(e.alpha??1)<.5)continue;if(/^(walk|rest|intro|roar|phase|sunk|emerge|crouch|kneel|rise|appear|mv)$|W$|^(wind|draw|swell)/.test(e.st||'walk'))continue;if(ET[e.k].dmg<=0)continue;
    if(ov(box,e)){hurtAlly(a,e.dmg*.6,e.x+e.w/2);return}}
  for(const p of proj){if(p.own||p.dead||!ov(p,a))continue;if(hurtAlly(a,p.d||8,p.x)&&p.k!=='wave'&&p.k!=='hook')p.dead=1;return}}
function allyCape(a){const J=rig(RIG[a.cls],heroPose(a,0)),f=a.face,bx=a.x+5,by=a.y+a.h;
  updChain(a.cape,bx+f*(J.sB[0]-.6),by+J.sB[1]+1,-a.vx*.06-f*.05,.24,by-.5);
  if(a.plume)updChain(a.plume,bx+f*(J.head[0]-1.6),by+J.head[1]-4,-a.vx*.08-f*.12,.12,by)}
{const _t=tick;tick=function(){const hp=pressed.has('H')&&!(typeof DUEL!=='undefined'&&DUEL&&DUEL.on);const r=_t();
  if(!pl||titleOn||paused||(typeof shopOpen!=='undefined'&&shopOpen))return r;
  if(hp&&mode==='play')hire();
  if(stop<=0&&(mode==='play'||mode==='dead'||mode==='win')){for(const a of allies)asOwner(a,updAlly);allies=allies.filter(a=>a.state!=='dead'||a.t<40)}
  return r}}
/* a new run starts alone; a new floor brings your company down the stairs with you, a little rested */
{const _sr=startRun;startRun=function(...a){allies=[];hireRun=0;hireRot=0;const r=_sr(...a);
  return r}}
{const _gl=genLevel;genLevel=function(){const r=_gl.apply(this,arguments);allies=allies.filter(a=>a.state!=='dead'&&!a.snow&&!a.skel);
  for(const a of allies){asOwner(a,()=>{a.x=allySpot();a.y=pl.y-4});a.px=a.x;a.py=a.y;a.vx=a.vy=0;a.state='normal';a.t=0;a.lost=a.wait=a.stuck=a.ign=0;a.near=1e9;a.hp=Math.min(a.max,a.hp+Math.round(a.max*.4));a.cape=mkChain(7,a.x,a.y+6,3.1)}return r}}
/* ---------- drawing: the heroes' own rigs in company colours ---------- */
function drawAlly(g,a,al){const x=lerp(a.px,a.x,al)+5,y=lerp(a.py,a.y,al)+a.h;if(x<cam.x-40||x>cam.x+VW+40)return;
  const dead=a.state==='dead';g.globalAlpha=dead?Math.max(0,1-a.t/40):1;
  g.save();g.globalAlpha*=.45;g.fillStyle='#000';g.beginPath();g.ellipse(x,y,6,1.6,0,0,6.283);g.fill();g.restore();
  if(a.inv>0&&!dead&&(tk>>2)%2){g.globalAlpha=1;return}
  const P=heroPose(a,al);if(dead)P.dead=Math.min(1,a.t/18);if(a.state==='hurt'&&a.t<4)TINT='#ffffff';
  const base=CAPE[a.cls],keep=base.slice(),hc=HIRE[a.k].cape;base[0]=hc[0];base[1]=hc[1];
  g.save();g.translate(x,y);try{drawHero(g,a,P,-x,-y)}finally{base[0]=keep[0];base[1]=keep[1];TINT=null;g.restore()}
  if(!dead){const hy=y-a.h-7,w=14;g.fillStyle='#07050a';g.fillRect(x-w/2-.8,hy-.8,w+1.6,3);g.fillStyle='#6a90e0';g.fillRect(x-w/2,hy,w*a.hp/a.max,1.4);
    g.fillStyle='rgba(150,180,255,.85)';g.beginPath();g.moveTo(x-2,hy-4);g.lineTo(x,hy-2);g.lineTo(x+2,hy-4);g.closePath();g.fill()}
  g.globalAlpha=1}
{const _f=drawIntroFx;drawIntroFx=function(g){const r=_f(g);if(allies.length&&pl&&mode!=='camp'){const al=0;for(const a of allies)drawAlly(g,a,al)}return r}}
/* the hedge-witch's heal sound exists already (shaman); keep the bell for arrivals */
