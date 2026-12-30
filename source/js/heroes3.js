/* Deepdelve: the Paladin, Huntress and Necromancer stop being reskins. Each keeps its base fighting style (see heroes2.js)
   but gets a mechanic only they have, shown on screen and with its own skill branch:
   - Paladin: FAITH. Every melee hit builds Faith. At full Faith the next swing sends a Smite, a wave of light that rolls
     along the floor and hits everything in its path. Holy Storm leaves Consecrated Ground: foes standing in it burn, you heal.
   - Huntress: HUNTER'S MARK. Your first arrow marks a foe: it takes 35% more damage from you, and killing it cuts your
     Arrow Storm recharge and passes the mark on. Rolling drops a Snare that stuns and cuts the first foe to step on it.
   - Necromancer: RAISE DEAD. Foes you (or your minions) kill rise as skeletons that fight for you for 14 seconds (three
     at a time), and Soul Nova calls two more. */
HIRE.skel={n:'Risen Dead',cls:'knight',hp:26,cape:['#1a3a22','#08150c'],d:'A skeleton raised to fight for you.',pow:.4};
const H3={smites:[],zones:[],snares:[]};
const isH3=c=>pl&&pl.cls===c;
const ranks3=id=>(pl&&pl.ranks&&pl.ranks[id])||0;
/* skill branches */
{const add=(k,br)=>{TREE[k].push(br);for(const n of br.s)T2AP[n.id]=n.ap};
 add('paladin',{n:'Light',c:'#fff0b0',s:[T2('pa_fervor','Fervor','Smite needs 1 fewer hit per rank.',3,(s,r)=>{s.faithNeed=(s.faithNeed||8)-r}),T2('pa_wide','Wide Smite','Smite deals +40% damage per rank.',2,(s,r)=>{s.smiteX=(s.smiteX||1)+.4*r}),T2('pa_ground','Hallowed Ground','Consecrated Ground lasts 40% longer and is wider, per rank.',2,(s,r)=>{s.groundX=(s.groundX||1)+.4*r}),T2('pa_sanct','Sanctuary','Consecrated Ground heals twice as much.',1,(s,r)=>{s.sanct=1})]});
 add('huntress',{n:'Hunt',c:'#ff9a8a',s:[T2('hu_deadeye','Deadeye','Your mark adds +15% more damage per rank.',3,(s,r)=>{s.markX=(s.markX||.35)+.15*r}),T2('hu_jaws','Iron Jaws','You can lay one more Snare per rank.',2,(s,r)=>{s.snares=(s.snares||2)+r}),T2('hu_thrill','Thrill','Killing your mark recharges Arrow Storm 15% more, per rank.',2,(s,r)=>{s.thrill=(s.thrill||.3)+.15*r}),T2('hu_barbs','Barbs','Snares hit 50% harder per rank.',2,(s,r)=>{s.barbs=(s.barbs||1)+.5*r})]});
 add('necro',{n:'Legion',c:'#6cff9a',s:[T2('ne_legion','Legion','Raise one more skeleton at a time, per rank.',2,(s,r)=>{s.legion=(s.legion||3)+r}),T2('ne_bonearm','Bone Armour','Skeletons have 40% more health per rank.',3,(s,r)=>{s.boneHp=(s.boneHp||1)+.4*r}),T2('ne_chill','Grave Chill','Skeletons last 4 seconds longer per rank.',2,(s,r)=>{s.boneT=(s.boneT||14)+4*r}),T2('ne_dread','Dread','Skeletons hit 60% harder.',1,(s,r)=>{s.dread=1.6})]})}
/* new text for the hero cards and move lists */
for(const[k,t]of Object.entries({
 paladin:'A holy warrior. Every blow builds Faith; at full Faith your next swing sends a Smite along the floor. Holy Storm leaves Consecrated Ground that burns foes and heals you.',
 huntress:'A winter hunter. Your first arrow marks a foe for extra damage; killing it recharges your Arrow Storm. Roll to drop Snares that stun and cut.',
 necro:'A pale mage of the grave. Foes that die rise as skeletons that fight for you. Soul Nova calls more, and heals you for each foe it touches.'}))CLS[k].desc=t;
if(typeof MOVES!=='undefined'){
 MOVES.paladin=['Tap attack: 3-hit mace combo. Every hit builds Faith','At full Faith your next swing also sends a Smite along the floor','{B}: parry a white-glow blow just before it lands','{S}: Holy Storm (heals you, leaves Consecrated Ground)'];
 MOVES.huntress=['Tap attack: frost arrow. The first one marks a foe (+35% damage, and a kill recharges Arrow Storm)','Hold attack: full draw, pierces everything','Roll: drops a Snare that stuns and cuts the first foe to step on it','{S}: Arrow Storm'];
 MOVES.necro=['Tap attack: soul bolt (drains life from kills)','Foes that die rise as skeletons for 14 seconds (three at a time)','Hold attack: a stream of soul fire (bosses can\'t guard against it)','{S}: Soul Nova (calls two skeletons, heals you for each foe it hits)']}
/* ---------- Paladin ---------- */
const faithNeed=()=>Math.max(3,(pl.st&&pl.st.faithNeed)||8);
{const _de=damageEnemy;damageEnemy=function(e,d,dir,kb,o={}){const p=pl,r=_de(e,d,dir,kb,o);
  if(p&&p.cls==='paladin'&&!o.dot&&!o.ranged&&!o.smite&&!o.zone&&!o.env&&r!=='blocked'&&p.state!=='dead'){const n=faithNeed();if((p.faith||0)<n){p.faith=(p.faith||0)+1;if(p.faith>=n){p.faithFull=tk;sfx('relic');num(p.x+5,p.y-22,'Smite ready','#fff0b0',1.1);rings.push({x:p.x+5,y:p.y+12,r:30,t:0,c:'255,236,170'})}}}
  return r}}
{const _sa=startAttack;startAttack=function(i){const p=pl,go=p&&p.cls==='paladin'&&(p.faith||0)>=faithNeed()&&p.state!=='dead';_sa.apply(this,arguments);
  if(go&&!isClient()){p.faith=0;const x=p.x+5+p.face*10,y=p.y+p.h-2;H3.smites.push({pid:p.pid,x,y,dir:p.face,t:0,w:8,hit:new Set(),d:Math.round(baseDmg()*1.5*(p.st.smiteX||1))});burst(x,y,'#fff3c0',14,{sp:2.4,glow:1,life:22});sfx('swoop',p.x)}}}
/* the wave keeps to the floor: it climbs steps of up to two tiles, runs down them, comes down from a jump, and crosses pits */
function smiteFloor(s){const nx=Math.floor((s.x+s.dir*6)/TS),ny=Math.floor((s.y-4)/TS);
  if(solid(nx,ny))for(let u=1;u<3;u++)if(!solid(nx,ny-u)&&!solid(nx,ny-u-1)){s.y-=u*TS;break}
  // the highest floor under the wave or just ahead of it; over a pit there is none, so it flies on
  let g=1e9;for(const fx of[Math.floor(s.x/TS),nx]){let ty=Math.floor((s.y+3)/TS);for(let i=0;i<7&&!tAt(fx,ty);i++)ty++;if(standable(fx,ty)||solid(fx,ty))g=Math.min(g,ty*TS-2)}
  if(g<1e9)s.y=Math.min(s.y+7,g)}
/* Consecrated Ground always lands on the floor below, even when Holy Storm is cast in the air */
function zGround(x,y){const tx=Math.floor(x/TS);for(let ty=Math.max(0,Math.floor((y-2)/TS));ty<LH;ty++)if(tAt(tx,ty)>0)return ty*TS;return y}
{const _up=updatePlayer;updatePlayer=function(){const p=pl,was=p&&p.state;_up();if(!p||p.cls!=='paladin'||p.state!=='spin'||was==='spin'||isClient())return;
  const R=Math.round(62*(p.st.groundX||1)),T=Math.round(300*(p.st.groundX||1));H3.zones.push({pid:p.pid,x:p.x+5,y:zGround(p.x+5,p.y+p.h),r:R,t:T,max:T,k:p.st.sanct?2:1})}}
/* ---------- Huntress ---------- */
const markOf=p=>p&&p.mk?enemies.find(q=>q.id===p.mk&&!q.dead):null;
{const _de=damageEnemy;damageEnemy=function(e,d,dir,kb,o={}){const p=pl;let mark=false;
  if(p&&p.cls==='huntress'&&!o.dot&&!o.env&&e.id===p.mk&&!e.dead){d=Math.round(d*(1+(p.st.markX||.35)));mark=true}
  const r=_de(e,d,dir,kb,o);
  if(p&&p.cls==='huntress'&&!o.dot&&!o.env&&r!=='blocked'){
    const mk=markOf(p);/* a marked foe you left behind (off the screen) gives the mark up to the next one you hit */
    if(o.ranged&&!e.dead&&e.k!=='dummy'&&(!mk||mk!==e&&(Math.abs(mk.x-p.x)>VW*.75||Math.abs(mk.y-p.y)>VH))){p.mk=e.id;rings.push({x:e.x+e.w/2,y:e.y+e.h/2,r:22,t:0,c:'255,120,110'});sfx('lock')}
    if(mark&&e.dead){const t=Math.min(.9,p.st.thrill||.3);p.scd=Math.floor((p.scd||0)*(1-t));num(p.x+5,p.y-22,'Mark claimed','#ff9a8a',1);
      let best=null,bd=220;for(const q of enemies)if(!q.dead&&!q.hide&&!q.sleep&&q!==e){const dd=Math.abs(q.x-e.x)+Math.abs(q.y-e.y);if(dd<bd){bd=dd;best=q}}p.mk=best?best.id:0}}
  return r}}
{const _up=updatePlayer;updatePlayer=function(){const p=pl,was=p&&p.state;_up();if(!p||p.cls!=='huntress'||p.state!=='roll'||was==='roll'||isClient())return;
  /* it always lies on the floor: a roll in the air drops it to the ground below, never into a pit or onto spikes */
  let sx=p.x+5-p.face*8;const flr=x=>{const tx=Math.floor(x/TS),y=zGround(x,p.y+p.h),t=tAt(tx,Math.floor((y+1)/TS));return t>0&&t!==3&&y-p.y<240?y:null};let sy=flr(sx);if(p.onGround&&(sy===null||sy-p.y-p.h>8)){sx=p.x+5;sy=flr(sx)}if(sy===null)return;
  const max=p.st.snares||2;H3.snares=H3.snares.filter(s=>!s.dead);const mine=H3.snares.filter(s=>s.pid===p.pid);if(mine.length>=max)H3.snares.splice(H3.snares.indexOf(mine[0]),1);
  H3.snares.push({pid:p.pid,x:sx,y:sy,t:900,arm:24,d:Math.round(baseDmg()*.9*(p.st.barbs||1))});burst(sx,sy,'#9aa4b4',6,{sp:1,up:.4,life:14})}}
/* ---------- Necromancer ---------- */
const skels=()=>allies.filter(a=>a.skel&&a.pid===(pl&&pl.pid)&&!a.bossSoul&&a.state!=='dead');
function raiseSkel(x,y){if(!pl||pl.cls!=='necro'||isClient()||(typeof training!=='undefined'&&training))return;const cap=pl.st.legion||3;if(skels().length>=cap)return;
  const a=newAlly('skel',x-5,y-20,true);a.skel=1;a.ttl=Math.round(60*(pl.st.boneT||14));a.max=a.hp=Math.round(a.max*.5*(pl.st.boneHp||1));a.inv=20;
  burst(x,y,'#6cff9a',16,{sp:2,glow:1,g:-.04,life:26});rings.push({x,y:y+8,r:24,t:0,c:'110,255,160'});sfx('hex',x)}
{const _k=killEnemy;killEnemy=function(e){const was=e.dead;_k(e);if(was||!e.dead||!pl||pl.cls!=='necro'||ET[e.k].isBoss||e.k==='dummy'||e.small||Math.abs(e.x-pl.x)>VW)return;/* a foe that a trap killed far away stays dead */raiseSkel(e.x+e.w/2,e.y+e.h)}}
{const _up=updatePlayer;updatePlayer=function(){const p=pl,was=p&&p.state;_up();if(!p||p.cls!=='necro'||p.state!=='nova'||was==='nova')return;raiseSkel(p.x-14,p.y+p.h);raiseSkel(p.x+24,p.y+p.h)}}
{const _da=drawAlly;drawAlly=function(g,a,al){if(!a.skel)return _da.apply(this,arguments);const was=PALF;PALF=NEWHEROES.necro.pal;try{return _da.apply(this,arguments)}finally{PALF=was}}}
/* ---------- the tick: smites, ground, snares, minion timers ---------- */
{const _t=tick;tick=function(){const r=_t.apply(this,arguments);
  if(!pl||mode!=='play'||paused||titleOn||stop>0||isClient())return r;// the host runs these and a guest's screen draws what it sends
  for(const s of H3.smites)asOwner(s,()=>{if(s.w>0){s.w--;return}s.t++;s.x+=s.dir*3.4;smiteFloor(s);const nx=Math.floor((s.x+s.dir*6)/TS),ny=Math.floor((s.y-4)/TS);if(s.t>58||solid(nx,ny)){s.dead=1;burst(s.x,s.y-8,'#fff3c0',10,{sp:2,glow:1,life:18});return}
    if(s.t%3===0)burst(s.x,s.y-6,'#ffe9a0',2,{sp:1,glow:1,g:-.03,life:14});
    const box={x:s.x-6,y:s.y-30,w:12,h:34};for(const e of enemies)if(!e.dead&&!e.hide&&!e.sleep&&!s.hit.has(e)&&ov(box,e)){s.hit.add(e);damageEnemy(e,s.d,s.dir,2.2,{big:1,smite:1});burst(e.x+e.w/2,e.y+e.h/2,'#fff3c0',12,{sp:2.6,glow:1,life:20});doShake(3)}});
  H3.smites=H3.smites.filter(s=>!s.dead);
  for(const z of H3.zones)asOwner(z,()=>{z.t--;if(z.t%20===0){const own=pl;
      eachP(p=>{if((!duelOn()||teamOf(p)===teamOf(own))&&Math.abs(p.x+5-z.x)<z.r&&Math.abs(p.y+p.h-z.y)<40&&p.state!=='dead'){const h=Math.ceil(p.max*.012*z.k);p.hp=Math.min(p.max,p.hp+h);hudKey=''}});
      for(const e of enemies)if(!e.dead&&!e.hide&&!e.sleep&&Math.abs(e.x+e.w/2-z.x)<z.r+e.w/2&&Math.abs(e.y+e.h-z.y)<46)damageEnemy(e,Math.max(1,Math.round(baseDmg()*.3)),0,0,{dot:1,zone:1,small:1,c:'#ffe9a0'})}});
  H3.zones=H3.zones.filter(z=>z.t>0);
  for(const s of H3.snares)asOwner(s,()=>{s.t--;if(s.arm>0){s.arm--;return}
    for(const e of enemies)if(!e.dead&&!e.hide&&!e.sleep&&!ET[e.k].fly&&Math.abs(e.x+e.w/2-s.x)<9+e.w/2&&Math.abs(e.y+e.h-s.y)<10){
      damageEnemy(e,s.d,Math.sign(e.x-s.x)||1,.4,{small:1,snare:1});if(!e.dead){e.stun=ET[e.k].isBoss?30:110;addStatus(e,'bleed',2)}burst(s.x,s.y-3,'#c8ccd6',14,{sp:2.2,glow:1,life:20});sfx('hit',s.x);s.dead=1;break}});
  H3.snares=H3.snares.filter(s=>!s.dead&&s.t>0);
  for(const a of allies)if(a.skel&&a.state!=='dead'&&--a.ttl<=0){a.hp=0;a.state='dead';a.t=0;a.vy=-2;burst(a.x+5,a.y+10,'#6cff9a',14,{sp:2,glow:1,life:26})}
  return r}}
/* a new floor clears everything laid or summoned */
{const _gl=genLevel;genLevel=function(){H3.smites=[];H3.zones=[];H3.snares=[];eachP(p=>{if(p)p.mk=0});const r=_gl.apply(this,arguments);allies=allies.filter(a=>!a.skel);return r}}
/* ---------- drawing ---------- */
{const _f=drawFxq;drawFxq=function(g){const r=_f(g);
  g.save();g.globalCompositeOperation='lighter';
  for(const z of H3.zones){const q=Math.min(1,z.t/40),pul=.5+Math.sin(tk*.1)*.15;
    const gr=g.createRadialGradient(z.x,z.y,2,z.x,z.y,z.r);gr.addColorStop(0,`rgba(255,236,170,${.34*q*pul})`);gr.addColorStop(.7,`rgba(255,220,120,${.16*q})`);gr.addColorStop(1,'rgba(255,220,120,0)');
    g.fillStyle=gr;g.beginPath();g.ellipse(z.x,z.y,z.r,z.r*.28,0,0,6.283);g.fill();
    g.strokeStyle=`rgba(255,240,190,${.5*q})`;g.lineWidth=1;g.beginPath();g.ellipse(z.x,z.y,z.r*.92,z.r*.24,0,0,6.283);g.stroke();
    for(let i=0;i<5;i++){const a=i*1.26+tk*.012,x=z.x+Math.cos(a)*z.r*.7,h=10+Math.sin(tk*.08+i*2)*5;g.fillStyle=`rgba(255,240,190,${.22*q})`;g.fillRect(x-.6,z.y-h,1.2,h)}}
  for(const s of H3.smites){if(s.w>0)continue;const gr=g.createRadialGradient(s.x,s.y-12,1,s.x,s.y-12,22);gr.addColorStop(0,'rgba(255,248,210,.85)');gr.addColorStop(.5,'rgba(255,226,140,.4)');gr.addColorStop(1,'rgba(255,220,120,0)');
    g.fillStyle=gr;g.beginPath();g.ellipse(s.x,s.y-12,10,22,0,0,6.283);g.fill();g.fillStyle='rgba(255,252,230,.9)';g.fillRect(s.x-1,s.y-30,2,30)}
  g.restore();
  for(const s of H3.snares){const a=s.arm>0?.5:1;g.save();g.globalAlpha=a;g.translate(s.x,s.y-1.5);g.strokeStyle='#8a92a4';g.fillStyle='#3a3f4a';g.lineWidth=1;g.beginPath();g.ellipse(0,0,6,2,0,0,6.283);g.fill();g.stroke();
    g.fillStyle='#c8ccd6';for(let i=-2;i<=2;i++){g.beginPath();g.moveTo(i*2.2-1,0);g.lineTo(i*2.2,-3.4);g.lineTo(i*2.2+1,0);g.fill()}g.restore()}
  const p=pl;if(p&&mode==='play'&&p.state!=='dead'){
    if(p.cls==='paladin'){const n=faithNeed(),f=Math.min(n,p.faith||0);if(f>0){const w=n*4.2,x0=p.x+5-w/2+1,y=p.y-9,full=f>=n,pu=.5+.5*Math.sin(tk*.2);g.save();
      // ready: one solid bright bar and a light on the mace; still filling: separate marks, the empty ones hollow
      if(full){g.fillStyle='rgba(255,226,140,.95)';g.fillRect(x0-1.4,y-1.2,w+1.6,4.6);g.fillStyle='#fffbe6';g.fillRect(x0-.4,y-.2,w-.4,2.6);
        g.globalCompositeOperation='lighter';for(const[x,yy,r]of[[p.x+5,y+1,w*.62],[p.x+5+p.face*13,p.y+9,11]]){const gr=g.createRadialGradient(x,yy,0,x,yy,r);gr.addColorStop(0,`rgba(255,232,150,${.4+.3*pu})`);gr.addColorStop(1,'rgba(255,220,120,0)');g.fillStyle=gr;g.fillRect(x-r,yy-r,r*2,r*2)}}
      else for(let i=0;i<n;i++){if(i<f){g.fillStyle='#ffe08a';g.fillRect(x0+i*4.2,y,3,2.2)}else{g.strokeStyle='rgba(200,184,140,.75)';g.lineWidth=.5;g.strokeRect(x0+i*4.2+.25,y+.25,2.5,1.7)}}
      g.restore()}}
    if(p.cls==='huntress'&&markOf(p)){const e=markOf(p),x=e.x+e.w/2,y=e.y-8-Math.sin(tk*.12)*1.5;g.save();g.strokeStyle='#ff6a5a';g.fillStyle='#ff6a5a';g.lineWidth=1.1;g.beginPath();g.arc(x,y,3.6,0,6.283);g.stroke();
      g.beginPath();g.moveTo(x-6,y);g.lineTo(x-2.4,y);g.moveTo(x+2.4,y);g.lineTo(x+6,y);g.moveTo(x,y-6);g.lineTo(x,y-2.4);g.moveTo(x,y+2.4);g.lineTo(x,y+6);g.stroke();g.restore()}}
  return r}}
