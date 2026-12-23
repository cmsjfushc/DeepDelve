/* Deepdelve: dropping out and rejoining an online run (multiplayer task 13).
   - Each browser has a small random id (its own storage key, never the save or settings).
   - When a player drops, the host keeps their hero (gear, level, cards) but takes it out of play.
   - Joining the same room code again from the same browser hands that hero back, on the current floor.
   - A client that loses the host goes back to the title with its run progress saved, and the join
     screen opens with the room code filled in, so rejoining is one click.
   Duels don't take returning players mid-match; they can join again after the match. */
const MP_NID=(()=>{const mk=()=>Math.random().toString(36).slice(2,10);try{let v=localStorage.getItem('deepdelve-netid');if(!v){v=mk();localStorage.setItem('deepdelve-netid',v)}return v}catch(e){return mk()}})();
{const _mi=myHeroInfo;myHeroInfo=function(cls){const o=_mi(cls);o.nid=MP_NID;return o}}
{const _hi=MPH.hi;MPH.hi=(L,m)=>{_hi(L,m);if(LOBBY){const p=LOBBY.players.find(q=>q.lid===L.id);if(p&&!p.nid)p.nid=m.nid?String(m.nid).slice(0,12):null}}}
{const _mk=mkRemoteHero;mkRemoteHero=function(rp){const p=_mk(rp);p.nid=rp.nid||null;return p}}

/* host: is this a player coming back to a hero that dropped out? */
mpLateJoin=function(L,m){
  if(!isHost()||ONL.ended||!m||!m.nid)return false;
  if(typeof duelOn==='function'&&duelOn())return false;
  const h=PLAYERS.find(p=>p.gone&&p.nid===m.nid&&p.inp&&p.inp.src==='net');
  if(!h)return false;m.rpid=h.pid;m.cls=h.cls;return true};
function mpLevelMsg(){return{t:'lvl',d:depth,rs:RUNSEED,LW,tl:Array.from(tl),gnd:Array.from(gnd),ceil:Array.from(ceil),sl:seedL,tr:torches.map(t=>[t.x,t.y])}}
function mpRejoin(L,pid){
  const h=PLAYERS.find(p=>p.pid===pid);if(!h)return;
  h.gone=false;h.lid=L.id;h.inp=newInp('net');h.inp.q=[];h.inp.last=0;
  const a=PLAYERS.find(p=>p!==h&&!p.gone&&p.state!=='dead'&&!p.down)||pl;
  h.x=a.x;h.y=a.y;h.px=h.x;h.py=h.y;h.vx=h.vy=0;h.inv=Math.max(h.inv||0,90);
  if(typeof mkChain==='function')h.cape=mkChain(7,h.x,h.y+6,3.1);
  L.ackSnap=null;L.lastInp=0;L.lastKey=0;L.bld='';
  netSend(L,{t:'go',seed:RUNSEED,id:ONL.run,set:LOBBY.set,kind:LOBBY.kind,rj:1,fl:depth,ro:LOBBY.players.map(p=>({pid:p.pid,name:p.name,cls:p.cls,cos:p.cos}))});
  netSend(L,mpLevelMsg());
  burst(h.x+5,h.y+12,h.col||'#fff',18,{sp:2,glow:1,life:24});
  if(typeof toastAll==='function')toastAll(h.name+' is back');else toast(h.name+' is back');
  if(typeof sfx==='function')sfx('pickup')}

/* client: rejoining starts straight on the floor the group is on */
{const _go=MPH.go;MPH.go=(L,m)=>{if(m&&m.rj)m.set={...m.set,floor:m.fl||1,rejoin:1};return _go(L,m)}}

/* client: lost the host mid-run -> offer to rejoin with the same code */
{const _hg=mpHostGone;mpHostGone=function(why){
  const code=LOBBY&&LOBBY.code,inRun=LOBBY&&LOBBY.inRun;
  const r=_hg.apply(this,arguments);
  if(code&&inRun&&why==='timeout'){try{showJoin('Lost the connection. Join the same code again to get your hero back.');const c=document.querySelector('#lobby .jcode');if(c)c.value=code}catch(e){}}
  return r}}

/* host: away-from-keyboard players are carried along. A hero with no input for MPF.afkTime is teleported
   beside the nearest active hero whenever it falls more than a screen behind, and is marked "away". */
{const _t=tick;tick=function(){const r=_t.apply(this,arguments);
  if(isHost()&&PLAYERS.length>1&&mode==='play'&&!(typeof duelOn==='function'&&duelOn())){
    for(const p of PLAYERS){if(p.gone)continue;const I=p.inp;if(!I)continue;
      const busy=Object.values(I.held||{}).some(Boolean)||(I.pressed&&I.pressed.size>0)||(p===pl&&Object.values(held).some(Boolean));
      p.idle=busy?0:(p.idle||0)+1;p.away=p.idle>MPF.afkTime?1:0}
    for(const p of PLAYERS){if(!p.away||p.gone||p.state==='dead'||p.down||p.state==='cine')continue;
      let best=null,bd=1e9;for(const q of PLAYERS){if(q===p||q.gone||q.away||q.state==='dead'||q.down)continue;const d=Math.hypot(q.x-p.x,q.y-p.y);if(d<bd){bd=d;best=q}}
      if(best&&bd>MPF.leashTeleport){burst(p.x+5,p.y+12,'#8a8478',10,{sp:1.6,life:20});p.x=best.x-best.face*12;p.y=best.y;p.px=p.x;p.py=p.y;p.vx=p.vy=0;p.inv=Math.max(p.inv||0,60);if(typeof mkChain==='function')p.cape=mkChain(7,p.x,p.y+6,3.1);burst(p.x+5,p.y+12,'#8a8478',10,{sp:1.6,life:20})}}}
  return r}}
/* a small "away" tag over idle heroes */
{const _rd=render;render=function(al){const r=_rd.apply(this,arguments);
  if(PLAYERS.length>1&&mode==='play'&&typeof X!=='undefined'){const S=K;X.setTransform(1,0,0,1,0,0);for(const p of PLAYERS){if(!p.away||p.gone)continue;const sx=(p.x+5-cam.x)*S,sy=(p.y-10-cam.y)*S;
    X.save();X.font=Math.round(5*S)+'px "Alegreya Sans",sans-serif';X.textAlign='center';X.fillStyle='rgba(0,0,0,.6)';X.fillText('away',sx+S*.5,sy+S*.5);X.fillStyle='#bdb3a2';X.fillText('away',sx,sy);X.restore()}}
  return r}}
/* controllers: the duel scoreboard is a menu too (D-pad to Rematch / Back, A to choose) */
{const _pm=padMenu;padMenu=function(){const el=document.getElementById('duelend');if(el&&!el.hidden&&!setOpen)return el;return _pm()}}