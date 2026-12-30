/* v6.7: the rest of a player's list. Bigger hit boxes on the bosses drawn much larger than they could be hit, boss
   weaknesses and resistances (fire, poison, frost), boons that resist your statuses, spikes to match each floor, swing
   styles, a Huntress and Necromancer special of their own, and a copy kept of a save the cloud is about to replace. */

/* ---------- hit boxes ---------- */
for(const[k,o]of Object.entries({archiv:{w:46},wyrm:{w:64},vermin:{w:52},gardener:{w:36},redherald:{w:42},forgemother:{w:70},first:{h:80},pharaoh:{h:68},glassmonk:{h:62}}))if(ET[k])Object.assign(ET[k],o);

/* ---------- weaknesses: boss key -> [weak to, resists] ---------- */
const BWEAK={gaoler:['poison','frost'],vermin:['fire','poison'],abbot:['fire','frost'],boss:['frost','fire'],dking:['fire','frost'],
  rime:['fire','frost'],bloom:['fire','poison'],archiv:['fire','poison'],engine:['frost','poison'],cardinal:['frost','poison'],wyrm:['poison','frost'],storm:['poison','frost'],pharaoh:['fire','poison'],mirror:['poison','frost'],first:['poison','fire'],blacksun:['frost','fire'],
  mourner:['fire','frost'],orchard:['frost','fire'],houndmaster:['fire','frost'],tideglass:['poison','fire'],broker:['fire','poison'],mothsaint:['fire','poison'],cantor:['frost','poison'],giant:['poison','frost'],briar:['fire','poison'],bellringer:['frost','poison'],
  stareater:['fire','frost'],saltwidow:['frost','poison'],willking:['frost','fire'],forgemother:['frost','fire'],gardener:['fire','poison'],thunderprince:['poison','fire'],twin:['poison','frost'],ashbishop:['frost','fire'],winterqueen:['fire','frost'],coralwarden:['poison','fire'],
  lightless:['fire','poison'],timekeeper:['frost','poison'],redherald:['frost','fire'],scribe:['fire','frost'],greatworm:['poison','fire'],moonsedge:['poison','frost'],rottingking:['fire','poison'],emberheart:['frost','fire'],gatekeeper:['poison','frost'],glassmonk:['poison','fire'],
  tidemother:['poison','frost'],furnaceking:['frost','fire'],laststep:['fire','poison'],hollowgod:['fire','frost']};
const WEAKX=1.4,RESX=.6;
function elemOf(o){if(!o)return null;if(o.status==='burn'||o.fire)return'fire';if(o.status==='poison')return'poison';if(o.cold)return'frost';return null}
{const _de=damageEnemy;damageEnemy=function(e,d,dir,kb,o={}){const W=e&&ET[e.k]&&ET[e.k].isBoss&&BWEAK[e.k],el=W&&elemOf(o);
  if(el){if(el===W[0]){d=Math.max(1,Math.round(d*WEAKX));if(!(e.wkT>tk)){e.wkT=tk+90;num(e.x+e.w/2,e.y-18,'Weak to '+el,'#ffe28a',.9)}}
    else if(el===W[1]){d=Math.max(1,Math.round(d*RESX));if(!(e.wkT>tk)){e.wkT=tk+90;num(e.x+e.w/2,e.y-18,'Resists '+el,'#aab2c0',.9)}}}
  return _de.call(this,e,d,dir,kb,o)}}
/* said under the boss's name */
{const _r=render;render=function(al){_r(al);try{const bar=$('bossbar');if(!bar||bar.hidden||!boss)return;let s=$('bbWeak');
  if(!s){s=cEl('small','');s.id='bbWeak';s.style.cssText='display:block;font-size:12px;opacity:.85;text-align:center';bar.append(s)}
  const W=BWEAK[boss.k],t=W?`Weak to ${W[0]}. Resists ${W[1]}.`:'';if(s.textContent!==t)s.textContent=t}catch(e){}}}

/* ---------- boons against what foes put on you ---------- */
const WARDS=[['burn','Ashen Ward','Burns on you are rare and fade quickly.'],['poison','Bitter Blood','Poison on you is rare and fades quickly.'],
  ['chill','Warm Heart','Chills on you are rare and fade quickly.'],['bleed','Thick Hide','Bleeding on you is rare and fades quickly.']]
  .map(([k,n,d])=>({id:'w6_'+k,n,t:'boon',r:'c',d,st:s=>{(s.ward||(s.ward={}))[k]=1}}));
CARDS.push(...WARDS);for(const c of WARDS)CARD[c.id]=c;
{const _pa=pAddStatus;pAddStatus=function(k,n=1){const w=pl&&pl.st&&pl.st.ward&&pl.st.ward[k];if(!w)return _pa(k,n);
  if(Math.random()<.7)return;_pa(k,n);const s=pl.sts&&pl.sts[k];if(s)s.t=Math.round(s.t/2)}}

/* ---------- spikes to suit the floor: [dark, light, shaded, tip], shape ---------- */
const SPK={ice:[['#3a4a5a','#e4f6ff','#8fc0e0','#ffffff'],'jag'],bone:[['#2a2318','#e8ddc0','#a89878','#fff6e0'],'jag'],
  thorn:[['#1c2414','#6a8a3a','#3a5220','#d05a6a'],'thorn'],ember:[['#140a08','#5a3a34','#241412','#ff8a3a'],'jag'],
  coral:[['#14262c','#e07a6a','#8a3a44','#ffd0b8'],'thorn'],crystal:[['#1c1a34','#c8b8ff','#7a68c0','#f4f0ff'],'jag'],
  brass:[['#221a10','#d0a850','#7a5a20','#ffe8a0'],'point'],wood:[['#22180e','#a8804a','#5e4224','#d8b880'],'stake'],
  blood:[['#1c080a','#b0404a','#5a1620','#ff8a8a'],'point'],void:[['#0a0814','#6a5a9a','#2a2048','#ff6ad0'],'jag']};
const SPKF={};for(const[s,L]of Object.entries({ice:[6,35],bone:[3,19,21,24],thorn:[7,25,31],ember:[4,18,34,44,48],coral:[5,27,36,47],crystal:[11,20,28,33,46],brass:[9,23,30,38],wood:[8,13,29,40],blood:[10,39,43],void:[14,16,37,41,42,45,50]}))for(const d of L)SPKF[d]=s;
{const _sp=spikes;spikes=function(g,tx,ty){const S=SPK[SPKF[depth]];if(!S||(typeof XM!=='undefined'&&XM&&XM.active))return _sp(g,tx,ty);
  const[c,shape]=S,x=tx*TS,y=ty*TS+TS;g.fillStyle=c[0];g.fillRect(x,y-3,TS,3);
  const n=shape==='stake'?4:5,w=TS/n;
  for(let i=0;i<n;i++){const bx=x+i*w,h=8+hr(tx,i,seedL)*3.5,lean=shape==='thorn'?(i%2?2:-2):shape==='jag'?(hr(i,tx,seedL)-.5)*2.4:0,mx=bx+w/2+lean,top=y-3-h;
    g.fillStyle=c[1];g.beginPath();g.moveTo(bx,y-3);if(shape==='thorn')g.quadraticCurveTo(bx+w*.2,y-3-h*.6,mx,top);else g.lineTo(mx,shape==='stake'?top+2:top);if(shape==='stake'){g.lineTo(mx,top+2)}g.lineTo(bx+w/2,y-3);g.fill();
    g.fillStyle=c[2];g.beginPath();g.moveTo(mx,shape==='stake'?top+2:top);if(shape==='thorn')g.quadraticCurveTo(bx+w*.9,y-3-h*.5,bx+w,y-3);else g.lineTo(bx+w,y-3);g.lineTo(bx+w/2,y-3);g.fill();
    g.fillStyle=c[3];g.fillRect(mx-.3,shape==='stake'?top+1.8:top+.6,.6,1)}}}

/* ---------- swing styles: every new chain of blows stands a little differently (the hit itself is the same) ---------- */
{const _sa=startAttack;startAttack=function(i){if(i===0&&pl)pl.sty=((pl.sty||0)+1)%3;return _sa(i)}}
{const _hp=heroPose;heroPose=function(p,al){const P=_hp(p,al);if(p.state!=='atk'||!p.sty||fam(p)==='ranger')return P;
  if(p.sty===1){/* low and wide: a sweeping cut */P.lean=(P.lean||0)+.22;P.bob=(P.bob||0)+1.6;if(p.onGround){P.lt1=.9;P.ls1=.1;P.lt2=-.8;P.ls2=-.35}P.au2=-1.5;P.al2=-1.1}
  else{/* both hands, upright */P.lean=(P.lean||0)-.12;P.au2=P.au1-.15;P.al2=P.al1-.1;if(p.onGround){P.lt1=.2;P.ls1=.1;P.lt2=-.25;P.ls2=-.1}}
  return P}}

/* ---------- specials of their own ---------- */
/* Huntress: Arrow Storm falls from above onto the foes in view (it was the Ranger's Volley with more arrows).
   Necromancer: Soul Nova first drags nearby foes in */
/* a falling arrow follows its foe a little, so a walking one is still hit */
{const _t=tick;tick=function(){for(const a of proj||[])if(a.rain){const e=enemies.find(q=>q.id===a.rain&&!q.dead);if(e)a.x+=clamp(e.x+e.w/2-(a.x+3),-2.5,2.5)}return _t.apply(this,arguments)}}
{const _up=updatePlayer;updatePlayer=function(){const p=pl,was=p&&p.state,n0=proj.length;const r=_up.apply(this,arguments);if(!p)return r;
  if(p.cls==='huntress'&&p.state==='volley'&&p.t===10){const mine=proj.slice(n0).filter(a=>a.own&&a.k==='parrow');
    const T=enemies.filter(e=>!e.dead&&!e.hide&&!e.sleep&&Math.abs(e.x-p.x)<VW*.6&&Math.abs(e.y-p.y)<120).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x)).slice(0,6);
    mine.forEach((a,i)=>{const e=T.length?T[i%T.length]:null,tx=e?e.x+e.w/2+(e.vx||0)*9+rf(-3,3):p.x+5+p.face*(30+i*16),ty=e?e.y:p.y;
      let y=ty-8;while(y>ty-80&&!solid(Math.floor(tx/TS),Math.floor((y-8)/TS)))y-=8;
      Object.assign(a,{x:tx-3,y,w:6,h:10,vx:0,vy:8.5+(i%3)*.4,g:0,nx:null,ny:null,tgt:0,life:60,rain:e?e.id:0})/* an id, not the foe itself: shots are sent to the other players */})}
  if(p.cls==='necro'&&p.state==='nova'&&was!=='nova'){for(const e of enemies){if(e.dead||e.hide||e.sleep||ET[e.k].isBoss)continue;const dx=p.x+5-(e.x+e.w/2);
      if(Math.abs(dx)<110&&Math.abs(e.y-p.y)<50){e.vx=Math.sign(dx)*Math.min(8,Math.abs(dx)/7);e.stun=Math.max(e.stun||0,26);burst(e.x+e.w/2,e.y+e.h-4,'#6cff9a',8,{sp:1.2,glow:1,life:22,g:-.05})}}
    rings.push({x:p.x+5,y:p.y+14,r:110,t:0,c:'108,255,154'})}
  return r}}
if(typeof MOVES!=='undefined'){for(const[k,a,b]of[['huntress','{S}: Arrow Storm','{S}: Arrow Storm (arrows fall on the foes in view)'],['necro','{S}: Soul Nova','{S}: Soul Nova (drags foes in first)']])
  if(MOVES[k])MOVES[k]=MOVES[k].map(s=>s.startsWith(a)?s.replace(a,b).replace('(arrows fall on the foes in view) (more arrows than a Volley)','(arrows fall on the foes in view)'):s)}

/* ---------- a save the cloud replaces is kept, on this device, so it can be brought back ---------- */
const CLOUDKEPT='deepdelve-cloudkept';
function keepReplaced(n){try{const d=slotData(n);if(d.save&&d.save.cls&&(d.save.runs||d.save.gold))localStorage.setItem(CLOUDKEPT,JSON.stringify({save:d.save,best:d.best||0,at:Date.now()}))}catch(e){}}
{const _o=openSaves;openSaves=function(){const r=_o.apply(this,arguments);try{const u=JSON.parse(localStorage.getItem(CLOUDKEPT)),box=$('achs').querySelector('.abox'),row=box&&box.querySelector('.sbtns');
  if(!u||!u.save||!u.save.cls||!row||Date.now()-u.at>7*864e5)return r;
  const b=mkBtn('Bring back the replaced save','go alt',()=>{if(!b.dataset.arm){b.dataset.arm=1;b.textContent=`Replace this save with the old one (${nf(u.save.gold||0)} gold, ${nf(u.save.runs||0)} runs)? Press again`;setTimeout(()=>{if(b.isConnected){delete b.dataset.arm;b.textContent='Bring back the replaced save'}},5000);return}
    const f=JSON.stringify({game:'deepdelve',kind:'save',format:1,best:u.best,save:u.save});if(loadSaveInto(SLOT,f)!==false)try{localStorage.removeItem(CLOUDKEPT)}catch(e){}});b.dataset.k='cloudkept';row.append(b)}catch(e){}return r}}
