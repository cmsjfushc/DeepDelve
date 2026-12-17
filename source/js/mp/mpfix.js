/* Deepdelve: co-op and duel fixes (December 2026 player reports).
   1. Guests count everywhere: walking up to a boss arena, a mini-boss or a weapon rack works for any hero, not only
      the host's (the world's own tick only ever looks at the host's hero).
   2. Guests can use events (the Gambling Skull and the rest): the guest's own screen opens the window, the host
      runs the choice on the guest's hero and sends back what happened.
   3. "Away": a hero only counts as away with no input at all, mouse included, and is only ever carried to a spot
      where another hero is standing on the ground, never into a wall or a pit.
   4. Duels: ranged hits can't keep a melee hero staggered: one flinch per second from ranged hits.
   5. Duels: no gold boons (there is no gold in a duel). */

/* ---------- 1. walk-up triggers for remote heroes (host) ---------- */
function remoteHeroes(){return PLAYERS.filter(p=>!p.gone&&p.inp&&p.inp.src==='net'&&p.state!=='dead'&&!p.down)}
{const _t=tick;tick=function(){const r=_t.apply(this,arguments);
  if(!isHost()||PLAYERS.length<2||mode!=='play'||paused||(typeof duelOn==='function'&&duelOn()))return r;
  const keep=pl;try{for(const p of remoteHeroes()){pl=p;
    if(ARN&&!bi&&boss&&boss.sleep&&p.x>ARN.trig&&p.state!=='roll'&&p.state!=='cine'){startIntro();break}
    if(typeof MINI!=='undefined'&&MINI&&MINI.e&&!MINI.on&&!MINI.done&&Math.abs(p.x-(MINI.e.x+MINI.e.w/2))<170&&Math.abs(p.y-MINI.e.y)<120)miniWake();
    if(typeof RACK!=='undefined'&&RACK&&RACK.w&&p.inp.pressed&&p.inp.pressed.has('D')&&p.state==='normal'&&rackNear()){const d=takeW(RACK.w,RACK.x,RACK.y-12);RACK.w=d||null;if(!RACK.w)RACK.empty=1}}}
  finally{pl=keep}return r}}

/* ---------- 2. events for guests ---------- */
// guest: press Use next to an event to open it on this screen
let evRemote=null;// the event a guest has open: {x}
{const _ct=clientTick;clientTick=function(){
  if(evOpen){// the window is open: the hero stands still (but keeps talking to the host)
    if(pressed.has('P')||mode!=='play'){closeEv();pressed.delete('P')}
    for(const k in held)held[k]=false;pressed.clear();return _ct()}
  const pd=pressed.has('D')&&!pressed.has('J'),r=_ct();
  if(pd&&mode==='play'&&pl&&pl.state!=='dead'&&!pl.down&&Array.isArray(EVS)){const E=evNear();if(E){evRemote={x:E.x};EV=E;evOpen=true;sfx('pickup');buildEv()}}
  return r}}
{const _pe=pickEv;pickEv=function(i){
  if(!isClient())return _pe.apply(this,arguments);
  if(!EV||EV.done||EV.wait)return closeEv();EV.wait=1;netSend(netHostLink(),{t:'evp',x:EV.x,i})}}
MPH.evr=(L,m)=>{if(!isClient()||!evOpen||!EV||!evRemote||Math.round(EV.x)!==Math.round(m.x))return;EV.wait=0;
  if(m.g!=null)pl.gold=m.g;if(m.h!=null)pl.hp=m.h;
  if(m.r==='__poor'||m.r==='__noflask'){sfx('deny');buildEv(m.r==='__poor'?'You don\'t have enough gold for that.':'You have no flask to give.');setTimeout(()=>{if(evOpen&&EV&&!EV.done)buildEv()},900);return}
  if(m.r===null){closeEv();return}
  EV.done=true;hudKey='';buildEv(String(m.r||''))};
{const _ce=closeEv;closeEv=function(){evRemote=null;if(EV)EV.wait=0;return _ce()}}
// host: run the choice on that guest's hero
MPH.evp=(L,m)=>{if(!isHost()||!Array.isArray(EVS))return;const p=PLAYERS.find(q=>q.lid===L.id&&!q.gone);if(!p)return;
  const E=EVS.find(e=>Math.round(e.x)===Math.round(m.x));const reply=r=>netSend(L,{t:'evr',x:m.x,r,g:p.gold,h:p.hp});
  if(!E||E.done)return reply(null);if(Math.abs(p.x+5-E.x)>60)return reply(null);
  const c=EVT[E.k]&&EVT[E.k].ch[m.i|0];if(!c)return reply(null);
  const keepPl=pl,keepEv=EV;let r;try{pl=p;EV=E;r=c.go(c)}catch(e){r=null}finally{pl=keepPl;EV=keepEv}
  if(r!=='__poor'&&r!=='__noflask'&&r!==null){E.done=true;E.res=m.i|0;if(typeof toastAll==='function')toastAll(p.name+' chose: '+c.n,EVT[E.k].n||'')}
  reply(r===undefined?'':r)};

/* ---------- 3. away: any input counts, and only ever carried to solid ground ---------- */
{const _t=tick;tick=function(){
  // the host's own hero: mouse clicks and aiming count as input too
  if(isHost()&&PLAYERS.length>1&&pl){const me=PLAYERS[0];if(me&&(pressed.size||(typeof mouse!=='undefined'&&performance.now()-mouse.last<300)))me.idle=0}
  // remember where every hero last stood safely
  const r=_t.apply(this,arguments);
  if(PLAYERS.length>1)for(const p of PLAYERS)if(!p.gone&&p.onGround&&p.state!=='dead'&&!p.down&&!solid(Math.floor((p.x+5)/TS),Math.floor((p.y+p.h-4)/TS)))p.safe={x:p.x,y:p.y};
  return r}}
// guests: aiming counts as input (a guest aiming a bow with the mouse is not away)
{const _ni=netInputs;netInputs=function(){const before=new Map(PLAYERS.map(p=>[p,p.inp&&p.inp.aim?p.inp.aim.x+','+p.inp.aim.y:'']));_ni();
  for(const p of PLAYERS){const a=p.inp&&p.inp.aim?p.inp.aim.x+','+p.inp.aim.y:'';if(a&&a!==before.get(p))p.idle=0}}}
// the carry itself: rejoin.js moves an away hero beside the nearest active one; put it where that hero last stood safely instead
{const _t=tick;tick=function(){const pos=new Map(PLAYERS.map(p=>[p,[p.x,p.y]]));const r=_t.apply(this,arguments);
  if(isHost()&&PLAYERS.length>1)for(const p of PLAYERS){const o=pos.get(p);if(!p.away||p.gone||!o||Math.hypot(p.x-o[0],p.y-o[1])<40)continue;
    // it was just carried: find who it was carried to, and use that hero's last safe spot
    let best=null,bd=1e9;for(const q of PLAYERS){if(q===p||q.gone||q.away)continue;const d=Math.hypot(q.x-p.x,q.y-p.y);if(d<bd){bd=d;best=q}}
    const s=best&&(best.safe||(best.onGround?{x:best.x,y:best.y}:null));
    if(s&&bd<60){p.x=p.px=s.x;p.y=p.py=s.y;p.vx=p.vy=0;if(typeof mkChain==='function')p.cape=mkChain(7,p.x,p.y+6,3.1)}}
  return r}}

/* ---------- 4. duels: ranged hits flinch at most once a second ---------- */
{const _de=damageEnemy;damageEnemy=function(e,d,dir,kb,o={}){
  if(!e||e.k!=='duelist'||!o||!o.ranged||!(typeof duelOn==='function'&&duelOn()))return _de.apply(this,arguments);
  const H=PLAYERS[e.hero],st0=H&&H.state,t0=H&&H.t,r=_de.apply(this,arguments);
  if(H&&H.state==='hurt'&&st0!=='hurt'&&H.hp>0){if(tk-(H.rFlinch||-999)<60){H.state=st0==='roll'||st0==='atk'?st0:'normal';H.t=st0==='hurt'?t0:0;H.vx*=.4}else H.rFlinch=tk}
  return r}}

/* ---------- 5. duels: no gold boons ---------- */
{const _dco=drawCardOffer;drawCardOffer=function(){
  if(!(typeof duelOn==='function'&&duelOn()))return _dco();
  const all=CARDS.splice(0,CARDS.length);try{CARDS.push(...all.filter(c=>!/gold/i.test(c.d||'')&&!/gold/i.test(c.n||'')));return _dco()}finally{CARDS.splice(0,CARDS.length,...all)}}}
