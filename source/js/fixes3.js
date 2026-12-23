/* Deepdelve: fixes from player reports (December 2026).
   - Chests never sit in a trap's reach or on spikes: after a floor is made, such a chest is slid along the floor to
     the nearest clear spot, or taken away if there is none.
   - On phones the Use button shows by the trader, a weapon rack and an event, not only when reviving in co-op. */
/* a chest on top of the trader, a weapon rack, an event or another chest */
function chestOnThing(c){const by=c.y+c.h,at=(x0,x1,y)=>c.x+c.w>x0&&c.x<x1&&Math.abs(y-by)<30;
  return(typeof MER!=='undefined'&&MER&&at(MER.x-20,MER.x+32,MER.y))||(typeof RACK!=='undefined'&&RACK&&at(RACK.x-14,RACK.x+14,RACK.y))||(typeof EVS!=='undefined'&&EVS.some(E=>at(E.x-24,E.x+24,E.y)))||chests.some(o=>o!==c&&!o.wall&&Math.abs(o.x-c.x)<20&&Math.abs(o.y-c.y)<20)}
function chestBad(c){const fy=c.y+c.h,T=(x,y)=>tl[Math.floor(y/TS)*LW+Math.floor(x/TS)];
  for(const x of[c.x+2,c.x+c.w/2,c.x+c.w-2])if(T(x,fy+2)===3||T(x,fy-3)===3)return true;
  for(const h of hazards){const z=typeof trapZone==='function'&&trapZone(h.k==='icicle'?{...h,st:1}:h,c.h);if(z&&c.x+c.w>z[0]-6&&c.x<z[1]+6&&Math.abs(z[2]-fy)<24)return true}
  return false}
function chestFits(c){const fy=c.y+c.h,T=(x,y)=>tl[Math.floor(y/TS)*LW+Math.floor(x/TS)];if(c.x<2*TS||c.x+c.w>(LW-2)*TS)return false;
  for(const x of[c.x+2,c.x+c.w/2,c.x+c.w-2]){const u=T(x,fy+2);if(u!==1&&u!==2)return false;const b=T(x,fy-3),t=T(x,c.y+1);if(b===1||b===2||b===3||t===1)return false}
  if(chests.some(o=>o!==c&&Math.abs(o.x-c.x)<20&&Math.abs(o.y-c.y)<20))return false;
  return !chestBad(c)&&!chestOnThing(c)}
function fixChests(){if(!Array.isArray(chests))return;const gone=[];
  for(const c of chests){const bad=chestBad(c);if(c.wall||c.open||!bad&&!chestOnThing(c))continue;const x0=c.x;let ok=false;
    for(let d=1;d<=30&&!ok;d++)for(const s of[1,-1]){c.x=x0+s*d*8;if(chestFits(c)){ok=true;break}}
    if(!ok){c.x=x0;if(bad)gone.push(c)}}
  if(gone.length)chests=chests.filter(c=>!gone.includes(c))}
{const _gl=genLevel;genLevel=function(){const r=_gl.apply(this,arguments);try{fixChests()}catch(e){}return r}}
/* the phone's Use button for everything that takes Down */
{const _t=tick;tick=function(){const r=_t.apply(this,arguments);
  try{if(pl&&mode==='play'&&!paused&&!(typeof shopOpen!=='undefined'&&shopOpen)){
    if((typeof merNear==='function'&&merNear())||(typeof RACK!=='undefined'&&RACK&&RACK.w&&typeof rackNear==='function'&&rackNear())||(typeof evNear==='function'&&evNear()))useHint=tk}}catch(e){}
  return r}}
{const _cf=cardOnFloor;cardOnFloor=function(){const r=_cf.apply(this,arguments);try{fixChests()}catch(e){}return r}}
/* a foe never starts inside a sealed secret room (it looks like it is stuck in the wall); it is moved onto the
   room's roof instead. The rooms are empty tiles drawn as stone until the wall is broken. */
function foeInSecret(e){if(typeof SEC==='undefined')return null;for(const S of SEC){if(S.open)continue;if(ov({x:S.a*TS,y:(S.g-3)*TS,w:8*TS,h:3*TS},e))return S}return null}
function freeFromSecrets(){for(const e of enemies){if(e.dead||ET[e.k].isBoss)continue;const S=foeInSecret(e);if(S){e.y=(S.g-3)*TS-e.h-1;e.py=e.y;e.vy=0}}}
{const _gl=genLevel;genLevel=function(){const r=_gl.apply(this,arguments);try{freeFromSecrets()}catch(e){}return r}}
{const _s=spawn;spawn=function(k){const r=_s.apply(this,arguments);try{const e=enemies.at(-1);if(e&&e.k===k&&!ET[k].isBoss&&foeInSecret(e)){const S=foeInSecret(e);e.y=(S.g-3)*TS-e.h-1;e.py=e.y}}catch(err){}return r}}
/* Thunderclap (every fifth hit calls lightning) shows its count in the HUD, lit when the next hit strikes */
{const rl=document.getElementById('rl');if(rl&&!document.getElementById('thun')){const t=document.createElement('span');t.id='thun';t.hidden=true;t.innerHTML='<i></i><span></span>';rl.after(t)}}
{const _t=tick;tick=function(){const r=_t.apply(this,arguments);try{const t=document.getElementById('thun');if(!t)return r;
  const on=!!(pl&&mode==='play'&&typeof hasCard==='function'&&hasCard('l_thunder'));if(t.hidden===on)t.hidden=!on;if(!on)return r;
  const n=(pl.thunN||0)%5,txt=n===4?'Thunderclap next hit':'Thunderclap '+n+' of 5';if(t.lastChild.textContent!==txt){t.lastChild.textContent=txt;t.firstChild.style.width=(n/4*100)+'%';t.classList.toggle('rdy',n===4)}}catch(e){}return r}}
/* choose which hireling H calls (Camp folk tab): mixed, or always one kind */
{const _bh=buildHub;buildHub=function(){const r=_bh.apply(this,arguments);try{const pg=$('ov').querySelector('.cpage[data-p=folk]');
  if(pg&&!pg.querySelector('.hpick')){const d=cEl('div','pblock hpick');d.append(cEl('h4','','Hirelings'),cEl('p','dnote','Who comes when you call for a hireling in a run.'));
    const row=cEl('div','diffs');for(const[k,n]of[['','Mixed'],['sell','Sellsword'],['bow','Bowman'],['witch','Hedge-witch']]){const on=(save.hirePick||'')===k;
      const b=mkBtn(n,'chip'+(on?' sel':''),()=>{if(k)save.hirePick=k;else delete save.hirePick;saveGame();sfx('pick');buildHub()});b.dataset.k='hp-'+(k||'mix');b.setAttribute('aria-pressed',on);row.append(b)}
    d.append(row);pg.append(d)}}catch(e){}return r}}
/* the floor's title card is not drawn while a menu covers the game (it showed through the death screen) */
{const _fc=drawFloorCard;drawFloorCard=function(){if(mode!=='play'&&mode!=='trans')return;if(typeof XM!=='undefined'&&XM&&XM.active)return;if(typeof picking!=='undefined'&&picking)return;if(typeof paused!=='undefined'&&paused)return;return _fc.apply(this,arguments)}}
/* ledge help (a report: "some spots you can't jump up to very well"): pressing toward a wall in the air, with your
   feet up to 14 px below its top and room above it, lifts you onto it */
{const _up=updatePlayer;updatePlayer=function(){const r=_up.apply(this,arguments);try{const p=pl;
  if(!p||window.NOLEDGE||p.onGround||p.state==='dead'||p.state==='hurt'||(p.vy<-1.2))return r;const dir=held.R?1:held.L?-1:0;if(!dir)return r;
  const fx=Math.floor((dir>0?p.x+p.w+1:p.x-1)/TS),feet=p.y+p.h;
  for(let ly=Math.floor((feet-1)/TS);ly>=Math.floor((feet-15)/TS);ly--){const top=ly*TS;if(!solid(fx,ly))continue;if(solid(fx,ly-1))break;
    const gap=feet-top;if(gap<0||gap>14)break;let room=true;for(let k=1;k<=Math.ceil(p.h/TS);k++)if(solid(fx,ly-k))room=false;
    const nx=p.x+dir*Math.max(2,Math.min(6,Math.abs(p.vx)+2));if(room){p.y=top-p.h;p.vy=0;p.x=nx;p.px=p.x;p.py=p.y;p.onGround=true}break}}catch(e){}return r}}
/* below the first sixteen floors (the Abyss), every boon pick between floors is three Boss boons: two that suit the boss
   you just beat (ABYFIT, ids without bb_) and one from all of them. Chests keep their own picks. */
const ABYFIT={blacksun:'ashen,kingfire,emberheart',mourner:'lastrites,lastpage,embalm',orchard:'rot,mycelium,brood',houndmaster:'scurry,communion,thunder',tideglass:'undertow,prism,tide',broker:'hoard,turnkey,redmass',mothsaint:'refract,bloom,rite',cantor:'annot,rite,gears',giant:'breath,collar,crown',
 briar:'mirror,boneward,swarm',bellringer:'shackle,annot,self',stareater:'refract,margin,tithe',saltwidow:'embalm,plague,swarm',willking:'wflame,refract,crown',forgemother:'gears,scrap,emberheart',gardener:'bloom,mycelium,rot',thunderprince:'chain,haste,thunder',twin:'mirror,self,learned',ashbishop:'ashen,wflame,redmass',
 winterqueen:'frostbite,mantle,shatter',coralwarden:'scales,breath,tide',lightless:'lastrites,undertow,margin',timekeeper:'annot,haste,gears',redherald:'communion,tithe,redmass',scribe:'annot,margin,lastpage',greatworm:'brood,scales,plague',moonsedge:'prism,learned,margin',rottingking:'rot,plague,decree',
 emberheart:'emberheart,wflame,kingfire',gatekeeper:'scrap,collar,shackle',glassmonk:'prism,refract,mirror',tidemother:'undertow,tide,breath',furnaceking:'steam,gears,emberheart',laststep:'haste,lastpage,scurry'};
const abyBoons=()=>typeof BBFOR!=='undefined'&&BBFOR>=16&&!(typeof duelOn==='function'&&duelOn())&&!(typeof CHESTPICK!=='undefined'&&CHESTPICK);
{const _d=drawCardOffer;drawCardOffer=function(){if(abyBoons()&&pl){const own=new Set(pl.cards),L=BOSSBOONS.filter(c=>!own.has(c.id)),out=[];
    const fit=rerolling?[]:(ABYFIT[(BOSSES[BBFOR-1]||{}).k]||'').split(',').map(k=>CARD['bb_'+k]).filter(c=>c&&!own.has(c.id));while(out.length<2&&fit.length)out.push(fit.splice(ri(0,fit.length-1),1)[0]);
    while(out.length<3&&out.length<L.length){const c=pick(L);if(!out.includes(c))out.push(c)}if(out.length)return out}
  return _d.apply(this,arguments)}}
{const _sc=showCards;showCards=function(done){const ab=abyBoons();const r=_sc.apply(this,arguments);
  try{if(ab&&picking&&picking.offer.length&&picking.offer.every(c=>c.r==='b')){const box=$('pick').querySelector('.pbox');box.classList.add('bosspick');
    const h=box.querySelector('h2');if(h)h.textContent='Spoils of '+(BOSSES[BBFOR-1]?bbName(BOSSES[BBFOR-1].name):'the deep');const sub=box.querySelector('.psub');if(sub)sub.textContent=(rerolling?'Fate twists: other Boss boons.':'Boss boons, taken from the deep.')+' Choose one; your hero keeps it for later runs.'}}catch(e){}return r}}
