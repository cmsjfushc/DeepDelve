/* Deepdelve: the Hollow, a hidden super-boss, plus new secret rooms.
   - Ashen Sigils: floors 1-3 each hide one extra sealed reliquary (a wall with a faint violet rune and violet motes,
     five hits to break). A sigil stays found on this save once you pick it up.
   - With all three, the Ember Vault (floor 4) holds a sealed shrine part-way through the floor. Offer the sigils
     (press Down at the shrine) and the hall seals behind you: THE HUNGERING LIGHT, the thing the Amulet was keeping.
     Three phases: a parryable white lance, red orb rings and light pillars, then a sun that drags you in and bursts.
     It drops the Shattered Halo relic, a legendary boon, gold and Ember Shards; the first kill per hero gives a cape.
   - New kinds of secret room: an armory (alternate weapon), an ember cache (Ember Shards), and a chained captive
     who joins you as a free hireling. */
const SIGF=[1,2,3];
const sigHave=f=>!!(save.sigils&&save.sigils[f]);
const sigN=()=>SIGF.filter(sigHave).length;
const sigAll=()=>sigN()>=SIGF.length;
const noSpecial=()=>(typeof training!=='undefined'&&training)||(typeof RUSH!=='undefined'&&RUSH);
ACH.push({id:'sigils',n:'Ashen Seeker',d:'Find all three Ashen Sigils.',i:'✧'},{id:'hollow',n:'Lightbringer',d:'Slay the Hungering Light.',i:'☀'},{id:'hollow_clean',n:'Moth to the Flame',d:'Slay the Hungering Light without drinking a flask.',i:'❂'});
LORE.push({id:'l17',t:'The Keeper\'s Confession',x:'It was never a jewel. It is a cage the size of a jewel. We built the keep around the cage, and the warden around the keep, and still it is hungry.'});
/* ---------- the sigil walls ---------- */
let FLSIG=-1,SIGB=0;// a saved floor remembers whether its sigil had been taken before it was built (SIGB): FLSIG 0 or 1 builds it that way again
function placeSigil(){SIGB=FLSIG>=0?FLSIG:sigHave(depth)?1:0;if(depth>3||SIGB||noSpecial())return;const arena=LW-50;
  const clear=(a,m)=>!(SEC.some(s=>Math.abs(s.a-a)<14*m)||(MINI&&a+9>MINI.a-12*m&&a-1<MINI.a+12*m)||(MER&&Math.abs(MER.a-a-4)<12*m)||EVS.some(E=>Math.abs(E.a-a-4)<10*m)||(RACK&&Math.abs(RACK.a-a-4)<8*m)||(typeof HOL!=='undefined'&&HOL&&Math.abs(HOL.a-a-4)<22));
  for(let tries=0;tries<900;tries++){const m=tries<600?1:.7,a=ri(24,arena-14);if(!clear(a,m))continue;
    if(tries>=350){// no flat spot found: level a short stretch of floor for it (filling any gap)
      let gm=99;for(let c=a-2;c<=a+9;c++)if(gnd[c]>0)gm=Math.min(gm,gnd[c]);if(gm>LH-3||gm<8)continue;if(tries<850){let rough=false;for(let c=a-3;c<=a+10;c++)if(gnd[c]>0&&Math.abs(gnd[c]-gm)>3)rough=true;if(rough)continue}
      for(let c=a-2;c<=a+9;c++){if(gm-ceil[c]<8)ceil[c]=Math.max(0,gm-8);for(let y=0;y<LH;y++)tl[y*LW+c]=y<=ceil[c]||y>=gm?1:0;gnd[c]=gm}
      plats=plats.filter(p=>p.x+p.w<a-2||p.x>a+9);if(typeof crumb!=='undefined')for(const[k,cr]of[...crumb])if(cr.tx>=a-2&&cr.tx<=a+9)crumb.delete(k)}
    const g=gnd[a];if(g<6)continue;let ok=true;const head=tries<250?7:6;
    for(let c=a-1;c<=a+8&&ok;c++){if(gnd[c]!==g||g-ceil[c]<head+1)ok=false;else for(let y=g-head;y<g;y++)if(tAt(c,y)!==0)ok=false}
    if(!ok)continue;if(hazards.some(h=>h.x>(a-3)*TS&&h.x<(a+11)*TS)&&tries<300)continue;
    hazards=hazards.filter(h=>!(h.x>(a-3)*TS&&h.x<(a+11)*TS));chests=chests.filter(c=>!(c.x>(a-2)*TS&&c.x<(a+10)*TS));
    for(let c=a;c<a+8;c++)for(let y=g-3;y<g;y++)tl[y*LW+c]=1;
    for(let c=a+1;c<a+7;c++)for(let y=g-2;y<g;y++)tl[y*LW+c]=0;
    const dir=pick([-1,1]),wx=dir<0?a:a+7,S={a,g,dir,wx,kind:'sigil',sup:false,open:false,hp:5,sig:depth};
    chests.push({x:wx*TS,y:(g-2)*TS,w:TS,h:2*TS,open:0,wall:S,lastHit:-99});
    enemies=enemies.filter(e=>e===boss||e.x+e.w<(a-1)*TS||e.x>(a+9)*TS);for(const k of[...chunks.keys()])if(Math.abs(k*CH-a)<CH*2)chunks.delete(k);
    SEC.push(S);return}}
/* the old secret walls sometimes hide one of the new rooms instead */
{const _ps=placeSecrets;placeSecrets=function(){const r=_ps.apply(this,arguments);for(const S of SEC)if(!S.sup&&!S.sig&&Math.random()<.34)S.kind=pick(['armory','cache','captive']);return r}}
{const _gl=genLevel;genLevel=function(){const r=_gl.apply(this,arguments);hproj=[];hCard=null;
  if(!noSpecial()){seeded('sigil'+depth,placeSigil);seeded('hollow'+depth,placeHollow)}else HOL=null;return r}}
function sigilGlyph(g,x,y,r,a,col){g.save();g.translate(x,y);g.rotate(a);g.strokeStyle=col;g.lineWidth=r*.16;g.beginPath();g.arc(0,0,r,0,6.283);g.stroke();
  g.beginPath();for(let i=0;i<3;i++){const q=i/3*6.283-1.57;g.moveTo(Math.cos(q)*r,Math.sin(q)*r);g.lineTo(Math.cos(q+2.09)*r,Math.sin(q+2.09)*r)}g.stroke();
  g.beginPath();g.arc(0,0,r*.32,0,6.283);g.stroke();g.restore()}
{const _pc=paintChunk;paintChunk=function(ci){const c=_pc(ci),g=c.getContext('2d'),x0=ci*CH*TS;g.setTransform(K,0,0,K,-x0*K,0);
  for(const S of SEC){if(!S.sig||S.open||(S.a+8)*TS<x0-TS||S.a*TS>x0+CH*TS+TS)continue;const x=S.wx*TS+8,y=(S.g-1)*TS-2;
    sigilGlyph(g,x,y,4.2,.2,'rgba(170,140,230,.32)');g.fillStyle='rgba(10,6,16,.25)';g.fillRect(S.wx*TS+1,(S.g-2)*TS+1,TS-2,1)}
  if(HOL&&HOL.ax>x0-60&&HOL.ax<x0+CH*TS+60)paintHollowBack(g);
  return c}}
{const _bw=breakWall;breakWall=function(S){_bw(S);const mx=(S.a+4)*TS,fy=S.g*TS;
  if(S.kind==='sigil'){pickups.push({x:mx-5,y:fy-14,w:10,h:10,vy:-2.2,k:'sigil',f:S.sig,t:0});burst(mx,fy-10,'#b49aff',30,{sp:2.4,glow:1,g:-.04,life:40});rings.push({x:mx,y:fy-10,r:46,t:0,c:'180,150,255'});
    toast('A sealed reliquary','Something ashen burns inside');sfx('bell')}
  else if(S.kind==='armory'){chests.push({x:mx-8,y:fy-11,w:16,h:11,open:0,rich:1});const L=typeof altFor==='function'&&pl?altFor(pl):[];
    if(L.length)pickups.push({x:mx+6,y:fy-14,w:10,h:10,vy:-2.4,k:'altw',wid:pick(L),t:0});else dropCoins(mx,fy-8,20);toast('A forgotten armoury','Steel left behind by the keep\'s guard')}
  else if(S.kind==='cache'){if(typeof dropShards==='function')dropShards(mx,fy-10,2);dropCoins(mx,fy-8,24);burst(mx,fy-8,'#ff9a4a',20,{sp:2,glow:1,g:-.04,life:30});toast('An ember cache','Ember Shards, still warm')}
  else if(S.kind==='captive'){const k=pick(['sell','bow','witch']);if(typeof newAlly==='function'&&allies.filter(a=>a.state!=='dead').length<HIRE_MAX){const a=newAlly(k,mx-5,fy-26,true);a.face=-S.dir;toast('A prisoner, freed',HIRE[k].n+' will fight for you, free of charge')}
    else{dropCoins(mx,fy-8,30);toast('A prisoner, freed','Your company is full, so he pays you instead')}sfx('chain')}}}
{const _g=grab;grab=function(it){
  if(it.k==='sigil'){save.sigils=save.sigils||{};save.sigils[it.f||depth]=1;saveGame();const n=sigN();sfx('legend');flashW=8;
    burst(it.x+5,it.y+5,'#c8b0ff',40,{sp:3,glow:1,g:-.05,life:44});rings.push({x:it.x+5,y:it.y+5,r:60,t:0,c:'190,160,255'});hudKey='';
    if(n<3)toast('Ashen Sigil '+n+' of 3',n===1?'It whispers of two more, hidden above the Vault':'One more lies hidden in the keep');
    else{toast('All three Ashen Sigils','They burn as one. Something waits in the Ember Vault');grant('sigils')}return}
  return _g(it)}}
{const _di=drawItem;drawItem=function(g,k,x,y,it){if(k==='sigil'){g.save();g.translate(x+5,y+5);g.globalCompositeOperation='lighter';const gr=g.createRadialGradient(0,0,0,0,0,12);gr.addColorStop(0,'rgba(190,160,255,.55)');gr.addColorStop(1,'rgba(190,160,255,0)');g.fillStyle=gr;g.fillRect(-12,-12,24,24);g.globalCompositeOperation='source-over';
    g.beginPath();for(let i=0;i<6;i++){const a=i/6*6.283;g.lineTo(Math.cos(a)*4.6,Math.sin(a)*4.6)}g.closePath();shape(g,lg(g,0,-5,0,5,'#6a6470','#2a2630'),1);sigilGlyph(g,0,0,2.6,tk*.03,'rgba(220,200,255,.95)');g.restore();return}
  return _di(g,k,x,y,it)}}
/* violet motes leaking out of a sigil wall */
function sigTick(){for(const S of SEC){if(!S.sig||S.open)continue;const cx=S.wx*TS+(S.dir<0?0:TS),cy=(S.g-1)*TS;if(Math.abs(cx-pl.x)>240)continue;
  if(tk%22===(S.a%22))parts.push({x:cx+rf(-2,2),y:cy+rf(-10,8),vx:S.dir*rf(.05,.25),vy:-rf(.08,.25),g:0,life:70,max:70,c:'#b49aff',s:.8,glow:1,fric:.995})}}

/* ---------- the Hollow: a sealed shrine on floor 4 ---------- */
let HOL=null,hproj=[],hCard=null;
function placeHollow(){HOL=null;if(depth!==4||!sigAll())return;
  const arena=LW-50,lo=Math.round(arena*.13),hi=Math.round(arena*.33),far=(c,x,d)=>x==null||Math.abs(x-c)>=d;let a=-1;
  for(let t=0;t<300;t++){const c=ri(lo,hi);if(!far(c,MINI&&MINI.a,32)||!far(c,MER&&MER.a,24)||!far(c,RACK&&RACK.a,20)||EVS.some(E=>Math.abs(E.a-c)<22)||SEC.some(s=>s.a+8>c-18&&s.a<c+18))continue;if(gnd[c]>5&&gnd[c-16]>0&&gnd[c+16]>0){a=c;break}}
  if(a<0)a=Math.round(arena*.24);
  // clear the hall of anything else
  const L=a-17,R=a+17;SEC=SEC.filter(s=>s.a+8<L||s.a>R);chests=chests.filter(c=>c.wall?SEC.includes(c.wall):(c.x<(L-1)*TS||c.x>(R+1)*TS));EVS=EVS.filter(E=>E.a<L-3||E.a>R+3);
  if(RACK&&RACK.a>L-3&&RACK.a<R+3)RACK=null;if(MER&&MER.a>L-8&&MER.a<R+8)MER=null;
  let gm=0,n=0;for(let c=a-15;c<=a+15;c++)if(gnd[c]>0){gm+=gnd[c];n++}gm=n?Math.round(gm/n):15;gm=clamp(gm,13,LH-3);const top=gm-12;
  const setCol=(c,gy)=>{if(c<1||c>=LW-1)return;if(ceil[c]>gy-5){ceil[c]=Math.max(0,gy-5)}for(let y=0;y<LH;y++)tl[y*LW+c]=y<=ceil[c]?1:y<gy?0:1;gnd[c]=gy};
  for(let c=a-15;c<=a+15;c++){ceil[c]=Math.min(ceil[c],top);setCol(c,gm);if(c===a-15||c===a+15)for(let y=0;y<=top;y++)tl[y*LW+c]=1}
  for(let c=a-14;c<=a+14;c++){ceil[c]=top;for(let y=0;y<=top;y++)tl[y*LW+c]=1;for(let y=top+1;y<gm;y++)tl[y*LW+c]=0}
  // ease the ground outside the hall so you can walk in and out
  for(const d of[-1,1])for(let k=1;k<=6;k++){const c=a+d*(15+k);if(c<2||c>=LW-50)break;if(gnd[c]<0){setCol(c,gm+Math.min(2*k,3));continue}const tgt=gm+clamp(gnd[c]-gm,-2*k,2*k);if(tgt!==gnd[c])setCol(c,tgt)}
  plats=plats.filter(p=>p.x+p.w<L-6||p.x>R+6);hazards=hazards.filter(h=>h.x<(L-6)*TS||h.x>(R+6)*TS);enemies=enemies.filter(e=>e===boss||e.x+e.w<(L-2)*TS||e.x>(R+2)*TS);
  for(const k of[...chunks.keys()])if(Math.abs(k*CH-a)<CH*2.5)chunks.delete(k);
  torches.push({x:(a-11)*TS,y:(gm-4)*TS,ph:1},{x:(a+11)*TS,y:(gm-4)*TS,ph:4});
  HOL={a,fy:gm*TS,g:gm,top,l:(a-14)*TS,r:(a+15)*TS,ax:a*TS+8,woke:false,intro:null,on:false,done:false,e:null,reward:0,unseal:0,flask0:0}}
function paintHollowBack(g){const H=HOL,x=H.ax,fy=H.fy;
  // a tall violet-black arch carved into the back wall, with the altar stone at its foot
  g.save();g.fillStyle='rgba(8,5,14,.75)';g.beginPath();g.moveTo(x-22,fy);g.lineTo(x-22,fy-70);g.quadraticCurveTo(x,fy-104,x+22,fy-70);g.lineTo(x+22,fy);g.closePath();g.fill();
  g.strokeStyle='rgba(120,100,170,.35)';g.lineWidth=1.2;g.stroke();g.strokeStyle='rgba(40,30,60,.9)';g.lineWidth=.8;for(let i=-18;i<=18;i+=6){g.beginPath();g.moveTo(x+i,fy);g.lineTo(x+i*.9,fy-66+Math.abs(i)*.6);g.stroke()}
  for(const[sx,sy,r]of[[x-34,fy-52,5],[x+34,fy-52,5],[x,fy-92,6]])sigilGlyph(g,sx,sy,r,0,'rgba(150,120,210,.28)');g.restore()}
/* waking it */
function hollowWake(){const H=HOL;H.woke=true;H.intro={t:0};H.flask0=RS?RS.flasks||0:0;
  for(let y=H.top+1;y<H.g;y++){tl[y*LW+(H.a-15)]=4;tl[y*LW+(H.a+15)]=4}
  for(const m of enemies)if(!m.dead&&m!==boss&&m.x+m.w>H.l-20&&m.x<H.r+20){m.dead=true;m.dt=20;burst(m.x+m.w/2,m.y+m.h/2,'#b49aff',10,{sp:2,glow:1,life:20})}
  pl.state='cine';pl.t=0;pl.inv=9999;pl.vx=0;$('hud').style.opacity='0';sfx('rumble');doShake(6);proj=proj.filter(a=>a.own)}
function hollowIntro(){const H=HOL,I=H.intro,t=++I.t,x=H.ax,fy=H.fy;
  if(I.skip){I.skip=0;if(t<200){I.t=200;if(!H.e)hollowSpawn();H.e.alpha=1;H.e.y=fy-82;hCard=hCard||{t:40,name:'THE HUNGERING LIGHT',sub:'What the Amulet was keeping',col:'210,190,255'}}}
  pl.vx=appr(pl.vx,0,.2);pl.face=Math.sign(x-pl.x)||1;
  if(t<90&&t%2===0){const a=rf(0,6.283),r=rf(60,120);parts.push({x:x+Math.cos(a)*r,y:fy-60+Math.sin(a)*r*.6,vx:-Math.cos(a)*r/40,vy:-Math.sin(a)*r*.6/40,g:0,life:40,max:40,c:pick(['#e8dcff','#b49aff','#ffd8f0']),s:1,glow:1,fric:1})}
  if(t%30===0&&t<100){doShake(2+t/30);sfx('chain',x)}
  if(t===60){sfx('bell');for(let i=0;i<3;i++)rings.push({x,y:fy-60,r:30+i*16,t:0,c:'190,160,255'})}
  if(t===100)hollowSpawn();
  if(t>100&&H.e&&H.e.alpha<1)H.e.alpha=Math.min(1,H.e.alpha+.05);
  if(t===120)hCard={t:0,name:'THE HUNGERING LIGHT',sub:'What the Amulet was keeping',col:'210,190,255'};
  if(t===150){sfx('hunger',x);doShake(10);if(H.e){H.e.st='roarH';H.e.t=0}}
  if(t>=230){const e=H.e;e.sleep=false;e.aggro=true;e.st='walk';e.t=0;e.alpha=1;pl.state='normal';pl.inv=30;H.intro=null;H.on=true;$('hud').style.opacity='';
    showBossBar({name:'THE HUNGERING LIGHT',title:'What the Amulet was keeping',col:'200,175,255'})}}
function hollowSpawn(){const H=HOL;spawn('hunger',H.ax-ET.hunger.w/2,H.fy-84);const e=enemies.at(-1);H.e=e;e.max=e.hp=Math.round(e.max*1.2);e.sleep=true;e.alpha=0;e.face=Math.sign(pl.x-H.ax)||-1;e.st='intro';e.t=0;e.elN=null;e.mods=null;
  flashW=14;hitstop(8);doShake(14);sfx('boomBig',H.ax);burst(H.ax,H.fy-60,'#fff6e0',60,{sp:4,glow:1,life:40,g:-.01});burst(H.ax,H.fy-60,'#b49aff',40,{sp:3,glow:1,life:36});rings.push({x:H.ax,y:H.fy-60,r:90,t:0,c:'230,210,255'})}

/* ---------- THE HUNGERING LIGHT ---------- */
ET.hunger={w:22,h:44,hp:1000,dmg:24,range:9999,gold:80,xp:260,blood:'#cbb8ff',res:1,isBoss:1,fly:1};
FEEL.poise.hunger=260;TELE.hunger={lanceW:'w',orbsW:'r',pillarW:'r',sunW:'r'};REDATK.hunger=[];
if(typeof ENAME!=='undefined')ENAME.hunger='the Hungering Light';
BEAST.push(['hunger','The Hungering Light','Sealed beneath the Ember Vault. What the Amulet was keeping.','Parry or roll its white lance. Run from the pull of its sun before it bursts.']);BIDX.hunger=BEAST.length-1;
RELICS.push({id:'halo',n:'Shattered Halo',d:'+20% damage, and your special recharges 20% faster.',ic:'crown',c:'#e0d4ff',boss:1,st:s=>{s.dmg+=.2;s.spCd*=.8}});RELIC.halo=RELICS.at(-1);
CAPES.push({id:'hollow',n:'Hollow violet',c:['#6a4aa8','#241640'],req:'Slay the Hungering Light with this hero.',ok:c=>cosStored(c,'cape','hollow')});
GLOWS.push({id:'hungerg',n:'Hungering light',c:'225,205,255',req:'Find all three Ashen Sigils.',ok:()=>sigAll()});
function orbRing(e,n,off){const cx=e.x+e.w/2,cy=e.y+e.h*.42;sfx('hex',e.x);for(let i=0;i<n;i++){const a=off+i/n*6.283;hproj.push({k:'orb',x:cx,y:cy,vx:Math.cos(a)*1.5,vy:Math.sin(a)*1.5,d:Math.round(e.dmg*.5),life:240,age:0})}
  burst(cx,cy,'#e8dcff',16,{sp:2.4,glow:1,life:18})}
AI.hunger=function(e,dx,dy,adx){const H=HOL;if(!H){e.vx*=.9;e.vy*=.9;return}
  const fy=H.fy,cx=e.x+e.w/2,cy=e.y+e.h/2,px=pl.x+5,pcy=pl.y+pl.h/2,sp=e.ph3?.72:e.ph2?.86:1,W=n=>Math.max(FEEL.bossWindMin,Math.round(n*sp));
  const hov=(gx,gy,acc,mx)=>{e.vx=clamp(e.vx+clamp((gx-cx)*.008,-acc,acc),-mx,mx);e.vy=clamp(e.vy+clamp((gy-cy)*.012,-acc,acc),-mx,mx)};
  const look=()=>{e.face=Math.sign(px-cx)||e.face};
  if(tk%5===0)parts.push({x:cx+rf(-8,8),y:e.y+e.h-rf(0,10),vx:rf(-.2,.2),vy:rf(.2,.6),g:0,life:30,max:30,c:pick(['#e8dcff','#b49aff','#ffd8f0']),s:.8,glow:1,fric:.99});
  if(!e.ph2&&e.hp<=e.max*.55&&e.st!=='phase'){e.ph2=1;e.st='phase';e.t=0;e.vx*=.3;e.vy*=.3;e.vis=0}
  if(e.ph2&&!e.ph3&&e.hp<=e.max*.25&&e.st!=='phase'){e.ph3=1;toast('The light is starving','It strikes twice now');sfx('roar',e.x);doShake(8);rings.push({x:cx,y:cy,r:70,t:0,c:'220,200,255'});burst(cx,cy,'#e8dcff',40,{sp:3.4,glow:1,life:30})}
  if(e.nmCd>0)e.nmCd--;
  const s=e.st;
  if(s==='walk'){const side=Math.sign(cx-px)||1;hov(clamp(px+side*72,H.l+24,H.r-24),fy-48+Math.sin((tk+e.ph)/34)*8,.1,1.3);look();
    if(e.t>=(e.ph3?30:e.ph2?42:58)){e.t=0;let L=['lanceW','lanceW','orbsW','pillarW'];if(e.ph2)L.push('lanceW','pillarW');if(e.ph2&&!(e.nmCd>0))L=['sunW'];
      const L2=L.filter(m=>m!==e.last),m=pick(L2.length?L2:L);e.last=m;e.st=m;if(m==='sunW')e.nmCd=FEEL.newMoveCd;if(m==='lanceW'){e.dash=e.ph3?2:1;e.lside=Math.sign(cx-px)||1}}}
  else if(s==='lanceW'){const gy=Math.min(pl.y+pl.h-e.h/2-3,fy-e.h/2-2);hov(clamp(px+e.lside*118,H.l+16,H.r-16),gy,.24,2.9);look();
    if(tk%2===0)parts.push({x:cx+e.face*16,y:e.y+e.h*.45,vx:-e.face*rf(.2,.8),vy:rf(-.3,.3),g:0,life:16,max:16,c:'#fff6e0',s:.9,glow:1,fric:.95});
    if(e.t>=W(36)){e.st='lance';e.t=0;e.hit=false;e.vy=0;sfx('swingBig',e.x);sfx('blink',e.x);burst(cx,cy,'#fff6e0',14,{sp:2.4,glow:1,life:16,streak:1})}}
  else if(s==='lance'){e.vx=e.face*6.4;e.vy*=.6;strike(e,{x:e.x-6,y:e.y+e.h*.25,w:e.w+12,h:e.h*.5},e.dmg);
    for(const a of allies)if(a.state!=='dead'&&ov(a,e))hurtAlly(a,e.dmg*.7,cx);
    if(tk%2===0)burst(cx-e.face*10,cy,'#e8dcff',2,{sp:.6,glow:1,life:14,g:0,streak:1});
    if((e.face>0&&e.x+e.w>=H.r-6)||(e.face<0&&e.x<=H.l+6)||e.t>=46){e.vx*=.2;doShake(4);burst(cx+e.face*12,cy,'#fff6e0',12,{sp:2,glow:1,life:16});
      if(e.dash>1){e.dash--;e.st='lanceW';e.t=0;e.lside=Math.sign(cx-px)||-e.face}else{e.st='rest';e.t=0;e.restD=FEEL.punish+10}}}
  else if(s==='orbsW'){const mid=(H.l+H.r)/2;hov(mid+Math.sign(cx-mid||1)*56,fy-92,.1,1.6);look();
    if(e.t%3===0){const a=rf(0,6.283);parts.push({x:cx+Math.cos(a)*26,y:e.y+e.h*.42+Math.sin(a)*26,vx:-Math.cos(a)*.9,vy:-Math.sin(a)*.9,g:0,life:26,max:26,c:'#e8dcff',s:.9,glow:1,fric:1})}
    if(e.t>=W(40)){orbRing(e,e.ph2?12:9,rf(0,1));e.ring2=e.ph3?18:0;e.st='orbs';e.t=0}}
  else if(s==='orbs'){e.vx*=.9;e.vy*=.9;if(e.ring2&&--e.ring2===0)orbRing(e,10,.31);if(e.t>=30){e.st='rest';e.t=0;e.restD=40}}
  else if(s==='pillarW'){hov(cx,fy-90,.08,1.2);look();if(e.t===1)sfx('bell');
    if(e.t>=W(30)){const n=e.ph2?5:3,xs=[px];for(let i=1;i<n;i++)xs.push(px+(i%2?1:-1)*Math.ceil(i/2)*rf(46,60));
      for(const x of xs)hproj.push({k:'pillar',x:clamp(x,H.l+8,H.r-8),warn:46,max:46,d:Math.round(e.dmg*.8),life:100});e.st='pillar';e.t=0}}
  else if(s==='pillar'){e.vx*=.9;e.vy*=.9;if(e.t>=64){e.st='rest';e.t=0;e.restD=34}}
  else if(s==='sunW'){const mid=(H.l+H.r)/2,g0=30,g1=g0+W(96);e.sunG1=g1;hov(mid,fy-86,.14,2);e.face=Math.sign(px-cx)||e.face;
    if(e.t===1){sfx('rumble');if(!e.told){e.told=1;toast('It is pulling you in','Fight the pull and get clear before it bursts')}}
    if(e.t>g0&&e.t<g1){if(pl.state!=='dead'&&pl.state!=='roll'&&Math.abs(px-cx)<280)pl.vx+=Math.sign(cx-px)*(e.ph3?.2:.16);
      for(const a of allies)if(a.state!=='dead')a.vx+=Math.sign(cx-a.x-5)*.12;
      if(e.t%3===0){const a=rf(0,6.283),r=rf(70,130);parts.push({x:cx+Math.cos(a)*r,y:cy+Math.sin(a)*r,vx:-Math.cos(a)*r/28,vy:-Math.sin(a)*r/28,g:0,life:26,max:26,c:pick(['#ffe8c0','#e8dcff']),s:1,glow:1,fric:1})}
      if(e.t%10===0)hproj.push({k:'shard',x:clamp(px+rf(-50,50),H.l+8,H.r-8),y:(H.top+1)*TS,vy:0,warn:30,max:30,d:Math.round(e.dmg*.45),life:160});
      if(e.t%16===0)doShake(1.5)}
    if(e.t===g1){const R=78;if(pl.state!=='dead'&&Math.hypot(px-cx,pcy-cy)<R){redNow=true;hurtPlayer(Math.round(e.dmg*1.35),cx);redNow=false}
      for(const a of allies)if(a.state!=='dead'&&Math.hypot(a.x+5-cx,a.y+13-cy)<R)hurtAlly(a,e.dmg*1.2,cx);
      sfx('boomBig',e.x);doShake(14);flashW=Math.max(flashW,8);for(let i=0;i<3;i++)rings.push({x:cx,y:cy,r:R*(.6+i*.3),t:0,c:'255,236,200'});burst(cx,cy,'#fff6e0',70,{sp:5,glow:1,life:34,g:0});burst(cx,cy,'#b49aff',40,{sp:3.6,glow:1,life:40});
      e.st='rest';e.t=0;e.restD=FEEL.punish+30}}
  else if(s==='phase'){const mid=(H.l+H.r)/2;hov(mid,fy-92,.12,1.8);
    if(e.t===1){sfx('roar',e.x);sfx('boomBig',e.x);doShake(12);hitstop(10);flashW=10;toast('It feeds on the dark','The Hungering Light burns brighter');hproj=hproj.filter(p=>p.k!=='orb')}
    if(e.t%8===0)rings.push({x:cx,y:cy,r:40+(e.t%24),t:0,c:'200,175,255'});
    if(e.t===44)for(const x of[H.l+40,H.r-54]){spawn('wraith',x,fy-96);const w=enemies.at(-1);w.aggro=true;w.hunger=1;burst(x+7,fy-86,'#b49aff',16,{sp:2,glow:1,life:22})}
    if(e.t>=80){e.st='walk';e.t=0;e.nmCd=40}}
  else if(s==='roarH'){e.vx*=.9;e.vy*=.9}
  else{hov(cx,fy-e.h/2-3,.1,1.2);e.vx*=.92;if(e.t>=(e.restD||40)+10){e.st='walk';e.t=0;e.restD=0}}
  e.x=clamp(e.x,H.l,H.r-e.w);e.y=clamp(e.y,(H.top+1)*TS,fy-e.h)};
/* its projectiles: homing orbs, pillars of light, falling shards */
function updHproj(){const H=HOL;if(!H){hproj=[];return}
  for(const o of nearEach(hproj)){o.life--;
    if(o.k==='orb'){o.age++;if(o.age>26&&o.age<120){const dx=pl.x+5-o.x,dy=pl.y+12-o.y,d=Math.hypot(dx,dy)||1;o.vx=clamp(o.vx+dx/d*.028,-1.9,1.9);o.vy=clamp(o.vy+dy/d*.028,-1.9,1.9)}
      o.x+=o.vx;o.y+=o.vy;if(tk%3===0)parts.push({x:o.x,y:o.y,vx:0,vy:0,g:0,life:12,max:12,c:'#d8c8ff',s:.8,glow:1,fric:1});
      if(pl.state!=='dead'&&ov({x:o.x-3,y:o.y-3,w:6,h:6},pl)){redNow=true;if(hurtPlayer(o.d,o.x))o.dead=1;redNow=false}
      for(const a of allies)if(a.state!=='dead'&&ov({x:o.x-3,y:o.y-3,w:6,h:6},a)&&hurtAlly(a,o.d,o.x))o.dead=1;
      if(o.life<=0||solid(Math.floor(o.x/TS),Math.floor(o.y/TS))||(H&&(o.x<H.l-10||o.x>H.r+10))){o.dead=1;burst(o.x,o.y,'#d8c8ff',5,{sp:1.2,glow:1,life:12})}}
    else if(o.k==='pillar'){if(o.warn>0){o.warn--;if(o.warn%6===0)burst(o.x,H.fy,'#e8dcff',2,{sp:.8,up:1.4,glow:1,life:16});continue}
      if(o.t===undefined){o.t=0;sfx('blink',o.x);doShake(3)}o.t++;const hb={x:o.x-7,y:(H.top+1)*TS,w:14,h:H.fy-(H.top+1)*TS};
      if(o.t<18&&!o.hit&&pl.state!=='dead'&&ov(hb,pl)){redNow=true;if(hurtPlayer(o.d,o.x))o.hit=1;redNow=false}
      if(o.t<18)for(const a of allies)if(a.state!=='dead'&&ov(hb,a))hurtAlly(a,o.d,o.x);
      if(o.t%3===0)burst(o.x+rf(-5,5),H.fy-rf(0,60),'#fff6e0',1,{sp:.6,glow:1,life:14,g:-.03});if(o.t>28)o.dead=1}
    else if(o.k==='shard'){if(o.warn>0){o.warn--;continue}o.vy=Math.min(o.vy+.25,7);o.y+=o.vy;
      if(pl.state!=='dead'&&ov({x:o.x-3,y:o.y-8,w:6,h:10},pl)){redNow=true;if(hurtPlayer(o.d,o.x))o.dead=1;redNow=false}
      if(o.y>=H.fy-2||o.life<=0){o.dead=1;burst(o.x,H.fy-2,'#e8dcff',8,{sp:1.6,glow:1,life:16});sfx('crack',o.x)}}}
  hproj=hproj.filter(o=>!o.dead)}
function drawHproj(g){const H=HOL;if(!H)return;g.save();
  for(const o of hproj){
    if(o.k==='orb'){g.globalCompositeOperation='lighter';const gr=g.createRadialGradient(o.x,o.y,0,o.x,o.y,6);gr.addColorStop(0,'rgba(255,250,255,1)');gr.addColorStop(.4,'rgba(210,180,255,.8)');gr.addColorStop(1,'rgba(150,110,255,0)');g.fillStyle=gr;g.fillRect(o.x-6,o.y-6,12,12);
      g.strokeStyle='rgba(255,90,80,.55)';g.lineWidth=.6;g.beginPath();g.arc(o.x,o.y,3.4,0,6.283);g.stroke()}
    else if(o.k==='pillar'){const top=(H.top+1)*TS,h=H.fy-top;g.globalCompositeOperation='lighter';
      if(o.warn>0){const q=1-o.warn/o.max;g.strokeStyle=`rgba(255,80,70,${.25+.6*q})`;g.lineWidth=1;g.beginPath();g.ellipse(o.x,H.fy-1,9-3*q,2.2,0,0,6.283);g.stroke();
        g.fillStyle=`rgba(230,210,255,${.06+.12*q})`;g.fillRect(o.x-1-q*5,top,2+q*10,h)}
      else{const q=o.t<4?o.t/4:Math.max(0,1-(o.t-16)/12),w=14*q;const gr=g.createLinearGradient(o.x-w,0,o.x+w,0);gr.addColorStop(0,'rgba(200,170,255,0)');gr.addColorStop(.5,`rgba(255,250,240,${.95*q})`);gr.addColorStop(1,'rgba(200,170,255,0)');g.fillStyle=gr;g.fillRect(o.x-w,top,w*2,h)}}
    else if(o.k==='shard'){g.globalCompositeOperation='lighter';if(o.warn>0){const q=1-o.warn/o.max;g.strokeStyle=`rgba(255,80,70,${.3+.5*q})`;g.lineWidth=.8;g.beginPath();g.ellipse(o.x,H.fy-1,6-2*q,1.6,0,0,6.283);g.stroke()}
      else{g.fillStyle='#f4ecff';g.beginPath();g.moveTo(o.x,o.y+3);g.lineTo(o.x+2,o.y-4);g.lineTo(o.x,o.y-9);g.lineTo(o.x-2,o.y-4);g.closePath();g.fill()}}
    g.globalCompositeOperation='source-over'}
  g.restore()}
/* the body: a robe of pale flame under a cracked gold mask and a halo of embers, the Amulet's gem burning in its chest */
DRAW.hunger=function(g,e,al){const T=TINT,t=tk+al,H=e.h,s=e.st,tel=teleOf(e),f=e.face||1;
  g.save();g.translate(0,Math.sin(t*.06)*1.4);
  const hy=-H+7,cY=-H+20;
  if(!T){g.globalCompositeOperation='lighter';const gr=g.createRadialGradient(0,-H*.55,0,0,-H*.55,H*.95);gr.addColorStop(0,`rgba(225,205,255,${e.ph2?.32:.22})`);gr.addColorStop(1,'rgba(160,120,255,0)');g.fillStyle=gr;g.fillRect(-H,-H*1.5,H*2,H*2);g.globalCompositeOperation='source-over'}
  // halo of embers behind the head
  g.save();g.translate(0,hy-1);g.rotate(t*.012*(e.ph3?3:1));g.strokeStyle=C('#e8c870');g.lineWidth=1.1;g.beginPath();g.arc(0,0,11,0,6.283);g.stroke();
  for(let i=0;i<10;i++){const a=i/10*6.283,r0=11,r1=i%2?14:15.5+Math.sin(t*.2+i)*1;g.beginPath();g.moveTo(Math.cos(a)*r0,Math.sin(a)*r0);g.lineTo(Math.cos(a+.08)*r1,Math.sin(a+.08)*r1);g.stroke()}
  if(!T){g.globalCompositeOperation='lighter';for(let i=0;i<6;i++){const a=i/6*6.283+t*.03;g.fillStyle='rgba(255,210,140,.85)';g.beginPath();g.arc(Math.cos(a)*11,Math.sin(a)*11,.8,0,6.283);g.fill()}g.globalCompositeOperation='source-over'}
  g.restore();
  g.scale(f,1);
  // robe: shoulders to a ragged, flickering hem that never touches the floor
  g.beginPath();g.moveTo(-5,-H+13);g.quadraticCurveTo(0,-H+10,5,-H+13);g.quadraticCurveTo(10,-H+26,9+Math.sin(t*.1)*1.5,-8);
  for(let i=0;i<=8;i++){const x=9-i*(18/8),y=-6+(i%2?4.5:0)+Math.sin(t*.16+i*1.3)*1.6;g.lineTo(x+Math.sin(t*.1+i)*1.2,y)}
  g.quadraticCurveTo(-10,-H+26,-5,-H+13);g.closePath();shape(g,lg(g,0,-H+10,0,0,'#fbf6ff','#c4b0f0','#6a4ab0'),1.2);
  if(!T){g.globalCompositeOperation='lighter';g.strokeStyle='rgba(255,245,230,.5)';g.lineWidth=.6;for(const x of[-4,0,4]){g.beginPath();g.moveTo(x*.6,-H+16);g.quadraticCurveTo(x+Math.sin(t*.08+x)*1.5,-H*.5,x*1.3,-6);g.stroke()}g.globalCompositeOperation='source-over'}
  // the gem: the Amulet's light, burning in its chest
  const pulse=.75+.25*Math.sin(t*.15);el(g,0,cY,2.4,3);shape(g,lg(g,0,cY-3,0,cY+3,'#ffd0ea','#ff4fa3','#a01a5a'),.9);
  if(!T){g.globalCompositeOperation='lighter';const gr=g.createRadialGradient(0,cY,0,0,cY,10);gr.addColorStop(0,`rgba(255,120,190,${.6*pulse})`);gr.addColorStop(1,'rgba(255,80,160,0)');g.fillStyle=gr;g.fillRect(-10,cY-10,20,20);g.globalCompositeOperation='source-over'}
  // arms: long and thin, posed by what it is doing
  let fu=.5,fl=.3,bu=-.4,bl=-.2;
  if(s==='lanceW'){fu=-1.9;fl=-1.4;bu=.9;bl=1.2}else if(s==='lance'){fu=1.57;fl=1.57;bu=-1.2;bl=-1.5}
  else if(s==='orbsW'||s==='pillarW'||s==='sunW'||s==='phase'||s==='roarH'){fu=2.7+Math.sin(t*.2)*.1;fl=2.9;bu=-2.7-Math.sin(t*.2)*.1;bl=-2.9}
  else if(s==='orbs'||s==='pillar'){fu=1.9;fl=2.2;bu=-1.9;bl=-2.2}else if(s==='rest'){fu=.2;fl=.1;bu=-.1;bl=0}
  const sy=-H+15,arm=(sx,u,l)=>{const e1=[sx+Math.sin(u)*8,sy+Math.cos(u)*8],h=[e1[0]+Math.sin(l)*8,e1[1]+Math.cos(l)*8];limb(g,[[sx,sy],e1,h],1.5,'#e8dcff');
    g.strokeStyle=C('#f4ecff');g.lineWidth=.6;g.beginPath();for(const o of[-.5,0,.5]){g.moveTo(h[0],h[1]);g.lineTo(h[0]+Math.sin(l+o)*3,h[1]+Math.cos(l+o)*3)}g.stroke();
    // a broken chain from the wrist
    if(!T)for(let i=0;i<3;i++){g.strokeStyle=i%2?'#5a5468':'#8a8498';g.lineWidth=.5;g.beginPath();g.ellipse(e1[0]+Math.sin(l)*4,e1[1]+Math.cos(l)*4+2+i*1.6+Math.sin(t*.1+i)*.3,.5,.9,0,0,6.283);g.stroke()}return h};
  arm(-4,bu,bl);const hand=arm(4,fu,fl);
  // the lance of light in its front hand while it lines up and dashes
  if(s==='lanceW'||s==='lance'){const a=s==='lance'?1.57:fl,L=s==='lance'?30:22;g.save();g.translate(hand[0],hand[1]);g.rotate(-a+1.57);
    g.beginPath();g.moveTo(-6,0);g.lineTo(L,-.9);g.lineTo(L+5,0);g.lineTo(L,.9);g.closePath();shape(g,lg(g,-6,0,L+5,0,'#c4b0f0','#fffaf0','#fff6e0'),.8);
    if(!T){g.globalCompositeOperation='lighter';g.fillStyle='rgba(255,250,230,.35)';g.fillRect(-6,-2.4,L+10,4.8);g.globalCompositeOperation='source-over'}g.restore()}
  // the mask
  el(g,0,hy,4.4,5.4);shape(g,lg(g,-4,hy-5,4,hy+5,'#fff2c8','#d8b060','#8a6420'),1.1);
  g.strokeStyle=C('#2a1a10');g.lineWidth=.5;g.beginPath();g.moveTo(1.2,hy-5.2);g.lineTo(.4,hy-1.6);g.lineTo(1.6,hy+1);g.lineTo(.8,hy+5);g.stroke();
  g.fillStyle=C('#140a14');g.beginPath();g.ellipse(1.6,hy-.4,1.1,.5,-.2,0,6.283);g.ellipse(-1.8,hy-.4,1.1,.5,.2,0,6.283);g.fill();
  if(!T){const ec=tel==='r'?'255,90,80':tel==='w'?'255,255,255':e.ph2?'255,150,210':'220,200,255';g.globalCompositeOperation='lighter';g.fillStyle=`rgba(${ec},.95)`;g.fillRect(1,hy-.7,1.2,.6);g.fillRect(-2.4,hy-.7,1.2,.6);
    g.strokeStyle=`rgba(255,240,210,${.5+.3*Math.sin(t*.3)})`;g.lineWidth=.7;g.beginPath();g.moveTo(1.2,hy-5.2);g.lineTo(.4,hy-1.6);g.lineTo(1.6,hy+1);g.stroke();
    const gr=g.createRadialGradient(0,hy,0,0,hy,9);gr.addColorStop(0,`rgba(${ec},.35)`);gr.addColorStop(1,`rgba(${ec},0)`);g.fillStyle=gr;g.fillRect(-9,hy-9,18,18);g.globalCompositeOperation='source-over'}
  g.restore();
  // the sun's reach while it gathers: get outside the ring
  if(s==='sunW'&&!e._tint&&e.t>30&&e.sunG1){const q=clamp((e.t-30)/(e.sunG1-30),0,1),cy0=-H/2;g.save();g.globalCompositeOperation='lighter';g.strokeStyle=`rgba(255,80,70,${.25+.55*q})`;g.lineWidth=1+q;g.setLineDash([3,2]);g.lineDashOffset=-t*.4;g.beginPath();g.arc(0,cy0,78,0,6.283);g.stroke();g.setLineDash([]);
    const gr=g.createRadialGradient(0,cy0,0,0,cy0,20+q*20);gr.addColorStop(0,`rgba(255,250,235,${.5+.4*q})`);gr.addColorStop(1,'rgba(255,220,180,0)');g.fillStyle=gr;g.fillRect(-40,cy0-40,80,80);g.restore()}};
/* the shrine, the seal and the prompt */
function drawHollow(g){const H=HOL;if(!H)return;const x=H.ax,fy=H.fy;
  if(H.ax<cam.x-120||H.ax>cam.x+VW+120)return;
  // altar stone
  g.fillStyle='#1e1a24';g.fillRect(x-12,fy-7,24,7);g.fillStyle='#2e2836';g.fillRect(x-14,fy-9,28,2.4);g.fillStyle='#3a3444';g.fillRect(x-9,fy-16,18,7);g.fillStyle='#4a4456';g.fillRect(x-10,fy-17.4,20,1.6);
  const lit=!H.woke||H.intro;g.save();g.globalCompositeOperation='lighter';
  for(let i=0;i<3;i++){const a=t3(i),sx=x+Math.cos(a)*16,sy=fy-34+Math.sin(a)*6;sigilGlyph(g,sx,sy,3.2,tk*.02,`rgba(200,175,255,${lit?.75:.2})`)}
  if(lit){const gr=g.createRadialGradient(x,fy-24,0,x,fy-24,34);gr.addColorStop(0,'rgba(190,160,255,.28)');gr.addColorStop(1,'rgba(190,160,255,0)');g.fillStyle=gr;g.fillRect(x-34,fy-58,68,68)}
  // the seals at either end of the hall while it lives
  if(H.woke&&!H.unsealed)for(const c of[H.a-15,H.a+15]){const sx=c*TS,top=(H.top+1)*TS,h=fy-top;const gr=g.createLinearGradient(sx,0,sx+TS,0);gr.addColorStop(0,'rgba(150,110,255,0)');gr.addColorStop(.5,`rgba(200,175,255,${.35+.1*Math.sin(tk*.2+c)})`);gr.addColorStop(1,'rgba(150,110,255,0)');g.fillStyle=gr;g.fillRect(sx,top,TS,h);
    g.strokeStyle='rgba(235,220,255,.5)';g.lineWidth=.6;for(let i=0;i<4;i++){const yy=top+((tk*.8+i*h/4)%h);g.beginPath();g.moveTo(sx+3,yy);g.lineTo(sx+TS-3,yy-6);g.stroke()}}
  g.restore();
  if(!H.woke&&pl&&Math.abs(pl.x+5-x)<30&&Math.abs(pl.y+pl.h-fy)<20){g.save();g.font='600 6px Rubik,sans-serif';g.textAlign='center';g.lineWidth=2.4;g.strokeStyle='#07050a';const s=kp('D')+': offer the sigils';useHint=tk;g.strokeText(s,x,fy-48);g.fillStyle='#d8c8ff';g.fillText(s,x,fy-48);g.restore()}}
const t3=i=>i/3*6.283+tk*.015;
{const _f=drawFxq;drawFxq=function(g){drawHollow(g);const r=_f(g);if(hproj.length)drawHproj(g);return r}}
{const _hl=hazLights;hazLights=function(hole,ox,oy){_hl(hole,ox,oy);if(!HOL)return;hole(HOL.ax-ox,HOL.fy-30-oy,HOL.woke&&!HOL.intro?50:80,.75);const e=HOL.e;if(e&&!e.dead)hole(e.x+e.w/2-ox,e.y+e.h/2-oy,110,.75);for(const o of hproj)if(o.k!=='shard'||!o.warn)hole(o.x-ox,(o.y||HOL.fy-30)-oy,o.k==='pillar'?40:24,.6)}}
/* ---------- the fight's flow ---------- */
{const _t=tick;tick=function(){const pd=pressed.has('D')&&!pressed.has('J'),en=pressed.has('En');const r=_t();
  if(!pl||titleOn||paused||mode==='title')return r;
  if(mode==='play'&&!paused&&stop<=0)sigTick();
  if(hCard){hCard.t++;if(hCard.t>(hCard.big?140:110))hCard=null}
  const H=HOL;if(!H)return r;
  if(mode==='play'&&!H.woke&&pd&&pl.state==='normal'&&pl.onGround&&Math.abs(pl.x+5-H.ax)<30&&Math.abs(pl.y+pl.h-H.fy)<20)hollowWake();
  if(H.intro){if(en)H.intro.skip=1;lb=Math.min(1,lb+2/22);hollowIntro();cam.x+=(clamp(H.ax-VW/2,0,LW*TS-VW)-cam.x)*.06;cam.y+=(clamp(H.fy-60-VH*.55,0,LH*TS-VH)-cam.y)*.06}
  if(H.on&&H.e&&!H.e.dead&&stop<=0){const e=H.e;cam.x+=(clamp((pl.x+e.x+e.w/2)/2-VW/2,H.l-TS*3,H.r+TS*3-VW)-cam.x)*.05}
  if(stop<=0&&mode==='play')updHproj();
  if(H.reward>0&&--H.reward===0)hollowReward();
  if(H.unseal>0&&--H.unseal===0){H.unsealed=1;for(let y=H.top+1;y<H.g;y++){tl[y*LW+(H.a-15)]=0;tl[y*LW+(H.a+15)]=0}sfx('gate');burst(H.l,H.fy-30,'#b49aff',20,{sp:2,glow:1,life:24});burst(H.r,H.fy-30,'#b49aff',20,{sp:2,glow:1,life:24})}
  return r}}
{const _sr=startRun;startRun=function(...a){HOL=null;hproj=[];hCard=null;return _sr(...a)}}
/* defeat: its own card and rewards instead of the floor boss's */
{const _bd=bossDefeated;bossDefeated=function(e){if(e.k!=='hunger')return _bd(e);const H=HOL;if(!H)return;
  H.on=false;H.done=true;hproj=[];for(const m of enemies)if(m!==e&&!m.dead&&m.hunger){m.dead=true;m.dt=0;burst(m.x+m.w/2,m.y+m.h/2,'#b49aff',12,{sp:2.4,glow:1})}
  hCard={t:0,name:'EXTINGUISHED',sub:'The Hungering Light',col:'215,195,255',big:1};hitstop(50);flashW=20;sfx('vanquish');if(fxOn.slow())slowT=Math.max(slowT,FEEL.bossKillSlow);doShake(16);
  const cx=e.x+e.w/2,cy=e.y+e.h/2;H.rx=cx;H.ry=cy;for(let i=0;i<3;i++)rings.push({x:cx,y:cy,r:40+i*30,t:0,c:'215,195,255'});burst(cx,cy,'#fff6e0',60,{sp:4,glow:1,life:40,g:-.02});
  const bb=$('bossbar');bb.classList.add('dead');setTimeout(()=>{if(!(boss&&boss.aggro&&!boss.dead)){bb.hidden=true}bb.classList.remove('dead')},1400);
  H.reward=80;H.unseal=200}}
function hollowReward(){const H=HOL,p=pl;if(!p||p.state==='dead')return;const x=H.rx||H.ax,y=Math.min(H.ry||H.fy-40,H.fy-20);
  p.hp=p.max;hudKey='';pickups.push({x:x-5,y:y-12,w:10,h:10,vy:-3.6,k:'relic',rid:'halo',t:0});pickups.push({x:x+8,y:y-10,w:10,h:10,vy:-3,k:'legend',t:0});dropCoins(x,y-6,50);
  save.hollowKills=(save.hollowKills||0)+1;const first=typeof unlockCos==='function'&&unlockCos(p.cls,'cape','hollow');grant('hollow');if(RS&&(RS.flasks||0)===H.flask0)grant('hollow_clean');
  if(!save.lore.l17){pickups.push({x:x-14,y:y-10,w:10,h:10,vy:-2.6,k:'lore',t:0})}
  toast('The Hollow falls quiet','Health restored'+(first?' · Hollow violet cape unlocked':''));saveGame()}
/* the lore page it leaves is always its own confession the first time */
{const _g=grab;grab=function(it){if(it.k!=='lore')return _g(it);
  if(HOL&&HOL.done&&!save.lore.l17){save.lore.l17=1;saveGame();sfx('pickup');showLore(LORE.find(l=>l.id==='l17'));hudKey='';if(typeof bAch==='function')bAch();return}
  // ordinary lore pages never give away the Hollow's confession
  const i=LORE.findIndex(l=>l.id==='l17');if(i<0||save.lore.l17||Object.keys(save.lore).length>=LORE.length-1)return _g(it);const L17=LORE.splice(i,1)[0];try{return _g(it)}finally{LORE.splice(i,0,L17)}}}
/* the boss bar follows it while the fight is on */
{const _ub=updBossBar;updBossBar=function(){const H=HOL;if(!(H&&H.e&&(H.on||(H.done&&H.unseal>0))))return _ub();const e=H.e,bb=$('bossbar');if(bb.hidden)return;
  const w=`calc(${Math.max(0,100*e.hp/e.max)}% - 2px)`;$('bossFill').style.width=w;$('bbGhost').style.width=w;bb.classList.toggle('rage',!!e.ph2);
  if(typeof initPoise==='function'){initPoise(e);const f=$('bbPoise');if(f){f.style.width=(e.stag>0?100*e.stag/FEEL.staggerBoss:100*Math.max(0,e.poise)/e.pmax)+'%';f.parentNode.classList.toggle('broken',e.stag>0)}}}}
{const _h=hud;hud=function(){_h();if(HOL&&HOL.on)updBossBar()}}
{const _r=render;render=function(al){_r(al);if(titleOn||introOn||!pl||mode==='camp')return;if(hCard)drawCard(hCard.t,hCard.name,hCard.sub,hCard.col,!!hCard.big)}}
Object.assign(SFX,{
  hunger(){[220,277,330,415].forEach((f,i)=>tn('sine',f,f*.98,1.6,.06,i*.05));tn('sawtooth',55,45,1.4,.08);nz(1.2,'bandpass',800,300,2,.12)}});
