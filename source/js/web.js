/* Deepdelve: the Endless Web, a skill tree that never ends (like the passive web in Path of Exile).
   Under the normal skills, every hero has a Web. Each step offers three different skills made on the spot from a
   seed (hero + step number), so every player sees the same three, always. Pick one with a skill point and the web
   grows to the next step, forever. Every fifth step has stronger "notable" skills; every tenth offers a keystone,
   a big boost with a price. Skills belong to five themes; every 4 skills of one theme add a bonus on top, so what
   you pick decides your build. Picks are saved in the hero's ranks as wb<step> = 1, 2 or 3. It is a generator
   with fixed rules, not a learning AI, so a pick can never be unfair or break a save. */
/* base size of each stat per skill; a theme only uses its own three stats */
const WEBM={dmg:.03,crit:.02,armor:1,hp:8,taken:.02,spd:.025,rollCd:.04,spCd:.03,spDmg:.06,goldX:.05,flaskX:.05,life:1};
/* a hero: five themes [name, colour, its three stats, bonus for every 4 skills], name words, four keystones of its own */
const WEBC={
 knight:{t:[['Vanguard','#e06a5a','dmg,crit,spDmg','dmg:.02,crit:.01'],['Bastion','#8aa8d8','armor,hp,taken','armor:1,hp:6'],['Warlord','#d8b060','spCd,goldX,flaskX','spCd:.02,goldX:.03'],['March','#7fd08a','spd,rollCd,life','spd:.015,rollCd:.02'],['Crusade','#e8d8a0','dmg,armor,life','dmg:.015,armor:1']],
  a:['Tempered','Gallant','Ironclad','Sworn','Steadfast','Battle-worn'],n:['Blade','Shield','Banner','Greave','Oath','Rampart'],
  k:[['Last Bastion','+6 armor and +20 health, but you run 10% slower',s=>{s.armor+=6;s.hp+=20;s.spd*=.9}],['Warlord\'s Due','Foes drop 40% more gold and kills heal 2, but 12% less damage',s=>{s.goldX*=1.4;s.life+=2;s.dmg-=.12}],['Titan\'s Grip','+30% damage, but your roll recharges 25% slower',s=>{s.dmg+=.3;s.rollCd*=1.25}],['Crusader\'s Oath','You take 12% less damage and the special recharges 12% faster, but flasks heal 15% less',s=>{s.taken*=.88;s.spCd*=.88;s.flaskX*=.85}]]},
 ranger:{t:[['Hunter','#e06a5a','dmg,crit,spDmg','dmg:.02,crit:.01'],['Wilds','#7fd08a','spd,rollCd,taken','spd:.015,rollCd:.02'],['Pathfinder','#d8b060','spCd,goldX,flaskX','spCd:.02,flaskX:.03'],['Bark','#a8c080','armor,hp,life','armor:1,hp:6'],['Volley','#9ad8ff','crit,spCd,dmg','crit:.01,spCd:.02']],
  a:['Keen','Silent','Fletched','Far-sighted','Nimble','Wild'],n:['Arrow','Quiver','Hawk','Trail','Bowstring','Thicket'],
  k:[['Dead Eye','+15% critical chance, but 10 less health',s=>{s.crit+=.15;s.hp-=10}],['Fleet Quarry','+20% run speed and a 15% faster roll, but you take 10% more damage',s=>{s.spd*=1.2;s.rollCd*=.85;s.taken*=1.1}],['Wild Bounty','Foes drop 50% more gold, but 8% less damage',s=>{s.goldX*=1.5;s.dmg-=.08}],['Volley Master','Special hits 35% harder and recharges 10% faster, but 12 less health',s=>{s.spDmg+=.35;s.spCd*=.9;s.hp-=12}]]},
 pyro:{t:[['Pyre','#ff8a3a','dmg,spDmg,crit','dmg:.02,spDmg:.04'],['Smolder','#9ad8ff','armor,hp,taken','armor:1,hp:6'],['Phoenix','#e8c060','spCd,life,flaskX','spCd:.02,life:1'],['Wildfire','#e06a5a','spd,spDmg,rollCd','spd:.015,spDmg:.04'],['Gold Leaf','#d8b060','goldX,flaskX,hp','goldX:.03,hp:6']],
  a:['Searing','Smouldering','Roaring','Ashen','Blazing','Molten'],n:['Ember','Flame','Spark','Cinder','Pyre','Brand'],
  k:[['Inferno Heart','+30% special damage and +10% damage, but you take 12% more',s=>{s.spDmg+=.3;s.dmg+=.1;s.taken*=1.12}],['Cinder Skin','+5 armor and you take 10% less damage, but the special recharges 15% slower',s=>{s.armor+=5;s.taken*=.9;s.spCd*=1.15}],['Phoenix Vow','Every kill heals 4 more, but 20 less health',s=>{s.life+=4;s.hp-=20}],['Wildfire Dance','+18% run speed and +10% critical chance, but 3 less armor',s=>{s.spd*=1.18;s.crit+=.1;s.armor=Math.max(0,s.armor-3)}]]},
 rogue:{t:[['Edges','#e06a5a','dmg,crit,spDmg','dmg:.02,crit:.01'],['Veil','#b090e8','spd,rollCd,taken','spd:.015,rollCd:.02'],['Fortune','#d8b060','goldX,crit,flaskX','goldX:.03,crit:.01'],['Shadow','#8a8aa8','spCd,rollCd,hp','spCd:.02,hp:6'],['Venom','#8affb0','spDmg,dmg,life','spDmg:.04,life:1']],
  a:['Quick','Hidden','Silent','Cunning','Wicked','Slippery'],n:['Dagger','Shadow','Purse','Trick','Cloak','Fang'],
  k:[['Knife in the Dark','+14% critical chance and +8% damage, but you take 12% more',s=>{s.crit+=.14;s.dmg+=.08;s.taken*=1.12}],['Ghost Step','Roll recharges 30% faster and +10% speed, but 12 less health',s=>{s.rollCd*=.7;s.spd*=1.1;s.hp-=12}],['Lucky Fence','Foes drop 70% more gold, but 10% less damage',s=>{s.goldX*=1.7;s.dmg-=.1}],['Poisoned Pride','Special hits 35% harder, but 8% less damage',s=>{s.spDmg+=.35;s.dmg-=.08}]]},
 cave:{t:[['Fury','#e06a5a','dmg,crit,spDmg','dmg:.02,crit:.01'],['Stone','#9aa8bd','armor,hp,taken','armor:1,hp:6'],['Tribe','#d8b060','spCd,goldX,flaskX','spCd:.02,goldX:.03'],['Hunt','#7fd08a','spd,rollCd,life','spd:.015,life:1'],['Feast','#e8a070','flaskX,life,hp','flaskX:.03,hp:6']],
  a:['Savage','Thick-skinned','Hungry','Mighty','Fierce','Ancient'],n:['Club','Hide','Drum','Spear','Bone','Roar'],
  k:[['Berserker','+40% damage, but you take 20% more damage',s=>{s.dmg+=.4;s.taken*=1.2}],['Mountain Heart','+30 health and +3 armor, but you run 10% slower',s=>{s.hp+=30;s.armor+=3;s.spd*=.9}],['Feast of Kings','Kills heal 5 and flasks heal 25% more, but 12% less damage',s=>{s.life+=5;s.flaskX*=1.25;s.dmg-=.12}],['Roar of Ages','Special hits 45% harder, but recharges 20% slower',s=>{s.spDmg+=.45;s.spCd*=1.2}]]},
 paladin:{t:[['Zeal','#e8c060','dmg,crit,spDmg','dmg:.02,crit:.01'],['Devotion','#8ab0e8','armor,hp,taken','armor:1,hp:6'],['Glory','#e8d8a0','spCd,goldX,flaskX','spCd:.02,flaskX:.03'],['Smite','#ffe08a','spDmg,dmg,rollCd','spDmg:.04,rollCd:.02'],['Mercy','#a0e0b0','life,hp,flaskX','life:1,hp:6']],
  a:['Radiant','Blessed','Righteous','Holy','Devout','Unyielding'],n:['Hammer','Halo','Vow','Aegis','Psalm','Crown'],
  k:[['Martyr','You take 20% less damage, but deal 12% less',s=>{s.taken*=.8;s.dmg-=.12}],['Wrath of Dawn','+25% damage and +10% critical chance, but 10 less health',s=>{s.dmg+=.25;s.crit+=.1;s.hp-=10}],['Divine Provider','Flasks heal 40% more and kills heal 2, but you run 10% slower',s=>{s.flaskX*=1.4;s.life+=2;s.spd*=.9}],['Vow of Speed','Roll and special recharge 18% faster, but 3 less armor',s=>{s.rollCd*=.82;s.spCd*=.82;s.armor=Math.max(0,s.armor-3)}]]},
 huntress:{t:[['Rime','#9ad8ff','dmg,crit,spDmg','dmg:.02,crit:.01'],['Pack','#7fd08a','spd,rollCd,taken','spd:.015,rollCd:.02'],['Moon','#c8d0f0','spCd,spDmg,flaskX','spCd:.02,spDmg:.04'],['Snare','#e06a5a','crit,dmg,life','crit:.01,life:1'],['Trophy','#d8b060','goldX,armor,hp','goldX:.03,armor:1']],
  a:['Frosted','Moonlit','Prowling','Patient','Sleek','Relentless'],n:['Bow','Fang','Snowfall','Track','Talon','Pelt'],
  k:[['Trophy Hunt','Foes drop 50% more gold and +8% critical chance, but you take 8% more',s=>{s.goldX*=1.5;s.crit+=.08;s.taken*=1.08}],['Winter\'s Edge','+25% damage, but your roll recharges 15% slower',s=>{s.dmg+=.25;s.rollCd*=1.15}],['Pack Instinct','+16% run speed and +12 health, but 10% less special damage',s=>{s.spd*=1.16;s.hp+=12;s.spDmg-=.1}],['Moonshot','Special hits 40% harder and +8% critical chance, but you take 10% more',s=>{s.spDmg+=.4;s.crit+=.08;s.taken*=1.1}]]},
 necro:{t:[['Decay','#8affb0','dmg,crit,spDmg','dmg:.02,spDmg:.04'],['Bone','#d8d0b8','armor,hp,taken','armor:1,hp:6'],['Souls','#b090e8','spCd,life,flaskX','spCd:.02,life:1'],['Grave','#8a8aa8','goldX,hp,rollCd','goldX:.03,rollCd:.02'],['Plague','#c0e060','crit,dmg,spd','crit:.01,spd:.015']],
  a:['Rotting','Hollow','Whispering','Deathless','Cursed','Withered'],n:['Skull','Shroud','Soul','Crypt','Rune','Marrow'],
  k:[['Soul Tithe','Kills heal 5, but 25 less health',s=>{s.life+=5;s.hp-=25}],['Lich Form','+35% special damage, but 15% less damage',s=>{s.spDmg+=.35;s.dmg-=.15}],['Bone Armor','+7 armor, but you run 10% slower and deal 8% less',s=>{s.armor+=7;s.spd*=.9;s.dmg-=.08}],['Grave Bargain','Foes drop 45% more gold and flasks heal 30% more, but you take 12% more',s=>{s.goldX*=1.45;s.flaskX*=1.3;s.taken*=1.12}]]}};
/* keystones every hero can find */
const WEBK=[['Glass Soul','+35% damage, but you take 15% more damage',s=>{s.dmg+=.35;s.taken*=1.15}],
  ['Iron Pact','You take 18% less damage, but run 8% slower',s=>{s.taken*=.82;s.spd*=.92}],
  ['Hasty Hand','Special and roll recharge 20% faster, but 10% less damage',s=>{s.spCd*=.8;s.rollCd*=.8;s.dmg-=.1}],
  ['Stormcaller','Special hits 40% harder, but recharges 15% slower',s=>{s.spDmg+=.4;s.spCd*=1.15}]];
const webKeys=cls=>WEBK.concat((WEBC[cls]||WEBC.knight).k);
const webRng=seed=>{let a=seed>>>0;const f=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};for(let i=0;i<4;i++)f();return f};
const webSeed=(cls,step,o)=>{let h=2166136261;for(const ch of cls+':'+step+':'+o){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}h^=h>>>16;h=Math.imul(h,2246822507);h^=h>>>13;h=Math.imul(h,3266489909);h^=h>>>16;return h>>>0};
const WEBAP=(sp,s,r)=>{for(const[k,v]of t3parse(sp))T3SPEC[k].f(s,v,r)};
/* the skill offered as choice o (0-2) at a step; "owned" are the keystones already taken */
function webNode(cls,step,o,owned){
  const H=WEBC[cls]||WEBC.knight,R=webRng(webSeed(cls,step,o)),pick=a=>a[Math.floor(R()*a.length)],kind=step%10===0?'key':step%5===0?'notable':'minor';
  const ord=[0,1,2,3,4],R0=webRng(webSeed(cls,step,'t'));for(let i=4;i>0;i--){const j=Math.floor(R0()*(i+1));[ord[i],ord[j]]=[ord[j],ord[i]]}
  const T=H.t[ord[o]];
  if(kind==='key'){const K=webKeys(cls),free=K.map((k,i)=>i).filter(i=>!owned.has(i));
    if(free.length){for(let q=free.length-1;q>0;q--){const j=Math.floor(R0()*(q+1));[free[q],free[j]]=[free[j],free[q]]}const i=free[o%free.length];return{kind,theme:'Keystone',key:i,n:K[i][0],d:K[i][1],col:'#f0d090'}}}
  const st=T[2].split(','),nm=kind==='minor'?2:3,mul=(kind==='minor'?1:1.7)*(1+Math.min(step,200)*.012),pool=st.slice(),mods=[];
  while(mods.length<nm&&pool.length)mods.push(pool.splice(Math.floor(R()*pool.length),1)[0]);
  const v=k=>{const x=WEBM[k]*mul;return k==='armor'||k==='life'?Math.max(1,Math.round(x)):k==='hp'?Math.round(x):+x.toFixed(3)};
  const spec=mods.map(k=>k+':'+v(k)).join(',');
  return{kind,theme:T[0],spec,n:(kind==='notable'?'Greater ':'')+pick(H.a)+' '+H.n[ord[o]],d:t3desc(spec).replace(' per rank.','.'),col:T[1]}}
function webState(cls,R){let step=1,owned=new Set();const th={},picks=[];
  while(R['wb'+step]){const o=R['wb'+step]-1,n=webNode(cls,step,o,owned);if(n.kind==='key'&&n.key!=null)owned.add(n.key);th[n.theme]=(th[n.theme]||0)+1;picks.push(n);step++;if(step>5000)break}
  return{step,owned,th,picks}}
/* the old skill tree is gone: refund every point spent in it, once */
function webMig(R,h){if(!R||R.wbm)return;let n=0;for(const k of Object.keys(R)){if(/^wb\d+$/.test(k))continue;n+=Math.max(0,+R[k]||0);delete R[k]}R.wbm=1;h.pts=(h.pts||0)+n;
  if(typeof pl!=='undefined'&&pl&&pl.ranks===R&&h!==pl)pl.pts=(pl.pts||0)+n}
function webMigAll(){try{for(const k in save.cls)webMig(save.cls[k].ranks,save.cls[k])}catch(e){}}
webMigAll();
if(typeof goCamp==='function'){const _g=goCamp;goCamp=function(){webMigAll();return _g.apply(this,arguments)}}
{const _st=stats;stats=function(p){const s=_st(p);const R=p&&p.ranks;if(!R)return s;if(!R.wbm&&p===pl){webMig(R,pl);syncPl();return stats(p)}
  if(!R.wb1)return s;const W=webState(p.cls,R),H=WEBC[p.cls]||WEBC.knight,K=webKeys(p.cls);
  for(const n of W.picks){if(n.kind==='key')K[n.key][2](s);else WEBAP(n.spec,s,1)}
  for(const T of H.t){const k=Math.floor((W.th[T[0]]||0)/4);if(k)WEBAP(T[3],s,k)}
  const c=CLS[p.cls];if(c){s.taken=Math.max(.4,s.taken==null?1:s.taken);s.spCd=Math.max(c.spCd*.3,s.spCd);s.rollCd=Math.max(c.rollCd*.35,s.rollCd);s.spd=Math.min(s.spd,c.spd*1.6)}s.hp=Math.max(20,s.hp);return s}}
{const _bt=buildTree;buildTree=function(){_bt();const box=$('tree').querySelector('.tbox');if(!box||!tt||!TREE[tt.cls])return;
  webMig(tt.ranks,tt);const R=tt.ranks,W=webState(tt.cls,R),E=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
  const old=box.querySelector('.tcols');if(old)old.style.display='none';const hn=box.querySelector('.thint');if(hn)hn.textContent='Each point picks one skill in your web. Kill foes to earn XP and level up.';const sec=E('section','webbox'),h=E('h3',null,'The Endless Web');h.style.color='#f0d090';
  sec.append(h,E('p','webnote','Your skill tree never ends. Each step offers three skills from three different themes; pick one and the web grows. Every 4 skills of a theme add a bonus on top. Every tenth step offers a keystone with a price.'));
  const th=E('div','webth');for(const T of WEBC[tt.cls].t){const n=W.th[T[0]]||0,s=E('span','webt',`${T[0]} ${n}, every 4: ${t3desc(T[3]).replace(' per rank.','')}`+(n>=4?` (x${Math.floor(n/4)} now)`:''));s.style.borderColor=T[1];s.style.color=T[1];th.append(s)}
  sec.append(th);
  const done=E('div','webdone');const last=W.picks.slice(-6);if(W.picks.length>6)done.append(E('small',null,`${W.picks.length-6} earlier skills `));
  last.forEach(n=>{const c=E('span','webp',n.n);c.style.color=n.col;c.title=n.d;done.append(c)});sec.append(done);
  sec.append(E('h4',null,`Step ${W.step}${W.step%10===0?' (keystone)':W.step%5===0?' (notable)':''}: choose one`));
  const row=E('div','webrow');
  for(let o=0;o<3;o++){const n=webNode(tt.cls,W.step,o,W.owned),b=E('button','node'+(tt.pts>0?' av':' lock')),ic=E('span','ic',n.kind==='key'?'K':n.kind==='notable'?'N':'+');ic.style.borderColor=n.col;ic.style.color=n.col;
    const nb=E('b',null,n.n),ds=E('small',null,n.d),pp=E('span','pp',n.theme+(n.kind==='minor'?'':' '+n.kind));pp.style.color=n.col;b.append(ic,nb,ds,pp);
    b.onclick=()=>{if(tt.pts<1)return;R['wb'+W.step]=o+1;tt.pts--;if(tt===pl){restat();syncPl();toast(n.n,'Web grows')}else saveGame();const sy=($('tree').querySelector('.tbox')||{}).scrollTop||0;buildTree();const nb2=$('tree').querySelector('.tbox');if(nb2)nb2.scrollTop=sy};
    row.append(b)}
  sec.append(row);box.insertBefore(sec,box.querySelector('.thint'))}}
