/* Deepdelve: the Endless Web, a skill tree that never ends (like the passive web in Path of Exile).
   Under the normal skills, every hero has a Web. Each step offers three different skills made on the spot from a
   seed (hero + step number), so every player sees the same three, always. Pick one with a skill point and the web
   grows to the next step, forever. Every fifth step has stronger "notable" skills; every tenth offers a keystone,
   a big boost with a price. Skills belong to five themes; every 4 skills of one theme add a bonus on top, so what
   you pick decides your build. Picks are saved in the hero's ranks as wb<step> = 1, 2 or 3. It is a generator
   with fixed rules, not a learning AI, so a pick can never be unfair or break a save. */
const WEBT={Blade:{c:'#e06a5a',s:'dmg:.02,crit:.01'},Ward:{c:'#8aa8d8',s:'armor:1,hp:6'},Wind:{c:'#7fd08a',s:'spd:.015,rollCd:.02'},
  Arcana:{c:'#b090e8',s:'spCd:.02,spDmg:.04'},Fortune:{c:'#d8b060',s:'goldX:.03,life:1'}};
const WEBM=[['dmg',.03,'Blade'],['crit',.02,'Blade'],['armor',1,'Ward'],['hp',8,'Ward'],['taken',.02,'Ward'],['spd',.025,'Wind'],['rollCd',.04,'Wind'],
  ['spCd',.03,'Arcana'],['spDmg',.06,'Arcana'],['goldX',.05,'Fortune'],['flaskX',.05,'Fortune'],['life',1,'Fortune']];
const WEBN={Blade:[['Keen','Cruel','Savage','Honed','Ruthless','Bloodied'],['Edge','Fang','Cut','Reaper','Talon','Rend']],
  Ward:[['Stout','Iron','Warded','Steadfast','Granite','Bastioned'],['Hide','Plate','Bulwark','Aegis','Ward','Mantle']],
  Wind:[['Swift','Fleet','Restless','Gliding','Quick','Windborne'],['Stride','Step','Gale','Dance','Flight','Current']],
  Arcana:[['Arcane','Focused','Humming','Seething','Deep','Rune-etched'],['Surge','Spark','Weave','Channel','Sigil','Pulse']],
  Fortune:[['Lucky','Gilded','Fed','Thriving','Plundering','Charmed'],['Purse','Feast','Fortune','Hoard','Toast','Coin']]};
const WEBK=[['Glass Soul','+35% damage, but you take 15% more damage',s=>{s.dmg+=.35;s.taken*=1.15}],
  ['Iron Pact','You take 18% less damage, but run 8% slower',s=>{s.taken*=.82;s.spd*=.92}],
  ['Hasty Hand','Special and roll recharge 20% faster, but 10% less damage',s=>{s.spCd*=.8;s.rollCd*=.8;s.dmg-=.1}],
  ['Blood Price','Every kill heals 4 more, but 15 less maximum health',s=>{s.life+=4;s.hp-=15}],
  ['Gilded Greed','Foes drop 60% more gold, but flasks heal 20% less',s=>{s.goldX*=1.6;s.flaskX*=.8}],
  ['Sharpened Doom','+12% critical chance, but special hits 20% weaker',s=>{s.crit+=.12;s.spDmg-=.2}],
  ['Marathon','+15% run speed and +10 health, but 8% less damage',s=>{s.spd*=1.15;s.hp+=10;s.dmg-=.08}],
  ['Stormcaller','Special hits 40% harder, but recharges 15% slower',s=>{s.spDmg+=.4;s.spCd*=1.15}]];
const webRng=seed=>{let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}};
const webSeed=(cls,step,o)=>{let h=2166136261;for(const ch of cls+':'+step+':'+o){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
const WEBAP=(sp,s,r)=>{for(const[k,v]of t3parse(sp))T3SPEC[k].f(s,v,r)};
/* the skill offered as choice o (0-2) at a step; "owned" are the keystones already taken */
function webNode(cls,step,o,owned){
  const R=webRng(webSeed(cls,step,o)),pick=a=>a[Math.floor(R()*a.length)],kind=step%10===0?'key':step%5===0?'notable':'minor';
  if(kind==='key'){const free=WEBK.map((k,i)=>i).filter(i=>!owned.has(i));
    if(free.length){const i=free[Math.floor(R()*free.length)];return{kind,theme:'Fate',key:i,n:WEBK[i][0],d:WEBK[i][1],col:'#f0d090'}}}
  const nm=kind==='minor'?2:3,mul=(kind==='minor'?1:1.7)*(1+Math.min(step,200)*.012),used=new Set(),mods=[];
  while(mods.length<nm){const m=pick(WEBM);if(used.has(m[0]))continue;used.add(m[0]);mods.push(m)}
  const v=m=>{const x=m[1]*mul;return m[0]==='armor'||m[0]==='life'?Math.max(1,Math.round(x)):m[0]==='hp'?Math.round(x):+x.toFixed(3)};
  const spec=mods.map(m=>m[0]+':'+v(m)).join(','),theme=mods[0][2],nn=WEBN[theme];
  return{kind,theme,spec,n:(kind==='notable'?'Greater ':'')+pick(nn[0])+' '+pick(nn[1]),d:t3desc(spec).replace(' per rank.','.'),col:WEBT[theme].c}}
function webState(cls,R){let step=1,owned=new Set();const th={},picks=[];
  while(R['wb'+step]){const o=R['wb'+step]-1,n=webNode(cls,step,o,owned);if(n.kind==='key'&&n.key!=null)owned.add(n.key);th[n.theme]=(th[n.theme]||0)+1;picks.push(n);step++;if(step>5000)break}
  return{step,owned,th,picks}}
{const _st=stats;stats=function(p){const s=_st(p);const R=p&&p.ranks;if(!R||!R.wb1)return s;const W=webState(p.cls,R);
  for(const n of W.picks){if(n.kind==='key')WEBK[n.key][2](s);else WEBAP(n.spec,s,1)}
  for(const t in W.th){const k=Math.floor(W.th[t]/4);if(k&&WEBT[t])WEBAP(WEBT[t].s,s,k)}
  const c=CLS[p.cls];if(c){s.taken=Math.max(.4,s.taken==null?1:s.taken);s.spCd=Math.max(c.spCd*.3,s.spCd);s.rollCd=Math.max(c.rollCd*.35,s.rollCd);s.spd=Math.min(s.spd,c.spd*1.6)}s.hp=Math.max(20,s.hp);return s}}
{const _bt=buildTree;buildTree=function(){_bt();const box=$('tree').querySelector('.tbox');if(!box||!tt||!TREE[tt.cls])return;
  const R=tt.ranks,W=webState(tt.cls,R),E=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
  const sec=E('section','webbox'),h=E('h3',null,'The Endless Web');h.style.color='#f0d090';
  sec.append(h,E('p','webnote','Never ends. Each step offers three skills; pick one and the web grows. Every 4 skills of a theme add a bonus on top. Every tenth step offers a keystone with a price.'));
  const th=E('div','webth');for(const t in WEBT){const n=W.th[t]||0,s=E('span','webt',`${t} ${n}`+(n?` (bonus x${Math.floor(n/4)}, next at ${(Math.floor(n/4)+1)*4})`:''));s.style.borderColor=WEBT[t].c;s.style.color=WEBT[t].c;th.append(s)}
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
