/* Deepdelve: 1,152 more boons, each a different combination you can build a run around.
   1,080 TRIGGER boons: one of 15 moments (a kill, every third hit, a crit, being struck, a roll, your special, a flask, a new
   floor, a pile of gold, standing still, an air hit, low health, a chest, an elite kill) that sets off one of 24 effects
   (heal, gold, speed, damage, armour, a barrier, a nova, chain lightning, burn, frost, poison, bleed, a shove, refunds,
   a ghost step, crits, coin magnet, thorns, a flask, a siphon, XP, ember shards, a lance). Three strengths each (common,
   rare, legendary). 72 STANCE boons: 8 conditions (full health, wounded, standing still, moving, airborne, in a fight,
   alone, flasks full) each boosting one of 9 stats while it holds. Every name is made from its own trigger word and its own
   effect word, so no two read alike. Nothing here uses randomness: every machine builds the same list. */
const G4={rar:{c:1,r:1.7,l:2.8},busy:0,list:[],stance:[]};
const T4=[ // id, three names by strength, weight, cooldown (ticks), chance, clause
 ['kill',['Hungry','Ravenous','Insatiable'],.8,24,.5,'When you slay a foe'],
 ['hit3',['Steady','Rhythmic','Metronome'],.7,0,1,'Every third hit you land'],
 ['hit7',['Patient','Crescendo','Grand'],1.25,0,1,'Every seventh hit you land'],
 ['crit',['Lucky','Fateful','Prophetic'],.9,30,.6,'When you land a critical hit'],
 ['hurt',['Stubborn','Defiant','Unbroken'],1,90,1,'When you are struck'],
 ['roll',['Slippery','Fleeting','Elusive'],1.1,60,1,'When you roll'],
 ['spec',['Channeled','Overflowing','Sovereign'],1.6,0,1,'When you use your special'],
 ['flask',['Bitter','Heady','Sacred'],1.8,0,1,'When you drink a flask'],
 ['floor',['Dawning','Wandering','Pilgrim'],3,0,1,'When you enter a new floor'],
 ['coin',['Gilded','Opulent','Midas'],1.2,0,1,'After every 40 gold you pick up'],
 ['still',['Meditative','Rooted','Monastic'],1.4,0,1,'When you stand still for a moment'],
 ['air',['Soaring','Skyborne','Stormwing'],1,40,.5,'When you hit a foe in mid-air'],
 ['low',['Cornered','Dying','Final'],2.2,720,1,'When your health falls below a third (once every 12 seconds)'],
 ['chest',['Curious','Plundering','Treasured'],3,0,1,'When you open a chest'],
 ['elite',['Hunting','Slaying','Kingslaying'],2,0,1,'When you slay an elite, a mini-boss or a boss']];
const R4=n=>Math.round(n);const SC=(v,cap)=>cap*(1-Math.exp(-v/cap));
const E4=[ // id, three names, text(m), effect(p,m,x,y)
 ['heal',['Salve','Elixir','Panacea'],m=>`heal ${Math.max(1,R4(3.5*m))}% of your health`,(p,m)=>{const h=Math.max(1,Math.ceil(p.max*.035*m));p.hp=Math.min(p.max,p.hp+h);num(p.x+5,p.y-18,'+'+h,'#7dff8a',.9);hudKey=''}],
 ['gold',['Purse','Hoard','Vault'],m=>`gain ${R4(8*m)} gold, plus more on deeper floors`,(p,m)=>{const g=R4((6+depth*2)*m);p.gold+=g;num(p.x+5,p.y-18,'+'+g,'#ffd27a',.9)}],
 ['haste',['Gust','Gale','Tempest'],m=>`+${R4(SC(12*m,50))}% run speed for 4 seconds`,(p,m)=>g4buff(p,'spd',SC(12*m,50)/100,240)],
 ['might',['Whetstone','Warhorn','Warcry'],m=>`+${Math.min(60,R4(10*m))}% damage for 5 seconds`,(p,m)=>g4buff(p,'dmg',Math.min(.6,.1*m),300)],
 ['ward',['Buckler','Bulwark','Bastion'],m=>`+${Math.min(8,R4(1+1.2*m))} armor for 6 seconds`,(p,m)=>g4buff(p,'armor',Math.min(8,R4(1+1.2*m)),360)],
 ['barrier',['Veil','Mantle','Shroud'],m=>`a barrier that soaks ${Math.max(2,R4(4*m))}% of your health in damage`,(p,m)=>{p.bar=Math.min(p.max*.6,(p.bar||0)+p.max*.04*m);rings.push({x:p.x+5,y:p.y+12,r:20,t:0,c:'160,200,255'})}],
 ['nova',['Pulse','Burst','Cataclysm'],m=>`a shockwave hitting nearby foes for ${R4(60*m)}% of your damage`,(p,m)=>g4hurt(p,70,Math.round(baseDmg()*.6*m),'255,235,180')],
 ['chain',['Spark','Arc','Stormchain'],m=>`lightning leaps to ${m>3?4:m>1.6?3:2} foes for ${R4(50*m)}% damage`,(p,m)=>g4chain(p,m>3?4:m>1.6?3:2,Math.round(baseDmg()*.5*m))],
 ['ignite',['Cinder','Blaze','Inferno'],m=>`set nearby foes alight (${m>2.4?3:m>1.3?2:1} stacks, within ${R4(60+m*7)} paces)`,(p,m)=>g4status(p,'burn',m>2.4?3:m>1.3?2:1,60+m*7)],
 ['frost',['Frost','Rime','Glacier'],m=>`chill nearby foes (${m>2.4?3:m>1.3?2:1} stacks, within ${R4(60+m*7)} paces)`,(p,m)=>g4status(p,'chill',m>2.4?3:m>1.3?2:1,60+m*7)],
 ['venom',['Sting','Venom','Plague'],m=>`poison nearby foes (${m>2.4?3:m>1.3?2:1} stacks, within ${R4(60+m*7)} paces)`,(p,m)=>g4status(p,'poison',m>2.4?3:m>1.3?2:1,60+m*7)],
 ['rend',['Nick','Rend','Flaying'],m=>`make nearby foes bleed (${m>2.4?3:m>1.3?2:1} stacks, within ${R4(60+m*7)} paces)`,(p,m)=>g4status(p,'bleed',m>2.4?3:m>1.3?2:1,60+m*7)],
 ['blast',['Shove','Ram','Quake'],m=>`throw nearby foes back and stun them for ${(SC(m*50,120)/60).toFixed(2)} seconds`,(p,m)=>{for(const e of nearFoes(p.x+5,p.y+12,64)){if(ET[e.k].isBoss)continue;e.vx=(Math.sign(e.x-p.x)||1)*Math.min(5,2+m);e.stun=Math.max(e.stun||0,R4(SC(m*50,120)))}rings.push({x:p.x+5,y:p.y+12,r:34,t:0,c:'220,220,230'});doShake(2)}],
 ['refsp',['Focus','Wellspring','Font'],m=>`your special recharges ${R4(SC(12*m,60))}% faster right now`,(p,m)=>{p.scd=Math.floor((p.scd||0)*(1-SC(12*m,60)/100));hudKey=''}],
 ['refroll',['Boots','Greaves','Wings'],m=>`your roll recharges ${R4(SC(25*m,100))}% sooner right now`,(p,m)=>{p.rcd=Math.floor((p.rcd||0)*(1-SC(25*m,100)/100))}],
 ['ghost',['Mist','Wraith','Phantom'],m=>`you cannot be hurt for ${(SC(16*m,80)/60).toFixed(2)} seconds`,(p,m)=>{p.inv=Math.max(p.inv||0,R4(SC(16*m,80)))}],
 ['keen',['Eye','Sight','Oracle'],m=>`+${R4(SC(15*m,60))}% critical chance for 5 seconds`,(p,m)=>g4buff(p,'crit',SC(15*m,60)/100,300)],
 ['magnet',['Lodestone','Siren','Lodestar'],m=>`every coin on the floor flies to you, and you gain ${R4(4*m)} gold`,(p,m)=>{for(const c of coins)c.free=1;const g=R4(4*m);p.gold+=g;num(p.x+5,p.y-18,'+'+g,'#ffd27a',.9)}],
 ['thorns',['Thorn','Briar','Bramble'],m=>`a ring of thorns hitting foes close by for ${R4(40*m)}% damage plus your armor`,(p,m)=>g4hurt(p,46,Math.round(baseDmg()*.4*m+p.st.armor*2),'200,230,150')],
 ['restock',['Stopper','Draught','Cask'],m=>`${Math.min(90,R4(14*m))}% chance to refill a flask`,(p,m)=>{if(Math.random()<Math.min(.9,.14*m)&&p.pot<p.potMax){p.pot++;num(p.x+5,p.y-18,'+flask','#9ae4ff',.9);hudKey=''}}],
 ['siphon',['Leech','Drain','Ghoul'],m=>`drain 2 health from each foe within reach (up to ${Math.max(2,R4(3*m))} health)`,(p,m)=>{const n=nearFoes(p.x+5,p.y+12,90).length;if(n){const h=Math.min(Math.max(2,R4(3*m)),n*2);p.hp=Math.min(p.max,p.hp+h);num(p.x+5,p.y-18,'+'+h,'#c08aff',.9);hudKey=''}}],
 ['surge',['Insight','Lesson','Epiphany'],m=>`gain ${R4(13*m)} experience, plus more on deeper floors`,(p,m)=>{const x=R4((10+depth*3)*m);gainXp(x);num(p.x+5,p.y-18,'+'+x+' xp','#9ae4ff',.8)}],
 ['shards',['Ember','Coal','Hearth'],m=>`${Math.min(60,R4(9*m))}% chance of an Ember Shard`,(p,m)=>{if(Math.random()<Math.min(.6,.09*m)&&!daily){p.shards=(p.shards||0)+1;num(p.x+5,p.y-18,'+1 shard','#ffb070',.8)}}],
 ['smite',['Lance','Javelin','Judgement'],m=>`a bolt strikes the toughest foe nearby for ${R4(120*m)}% damage`,(p,m)=>{let b=null;for(const e of nearFoes(p.x+5,p.y+12,150))if(!b||e.hp>b.hp)b=e;if(b){damageEnemy(b,Math.round(baseDmg()*1.2*m),Math.sign(b.x-p.x)||1,1,{small:1,gx:1});bolts.push({x1:b.x+b.w/2,y1:b.y-60,x2:b.x+b.w/2,y2:b.y+b.h/2,t:12,seed:Math.random()*99});burst(b.x+b.w/2,b.y+b.h/2,'#fff3c0',10,{sp:2,glow:1,life:18})}}]];
function g4buff(p,k,v,t){p.gb=p.gb||[];const b=p.gb.find(x=>x.k===k);if(b){b.v=Math.max(b.v,v);b.t=Math.max(b.t,t)}else p.gb.push({k,v,t});restat()}
function g4hurt(p,R,d,col){for(const e of nearFoes(p.x+5,p.y+12,R))damageEnemy(e,Math.max(1,d),Math.sign(e.x-p.x)||1,1.2,{small:1,gx:1});rings.push({x:p.x+5,y:p.y+12,r:R*.7,t:0,c:col});sfx('cleave',p.x)}
function g4chain(p,n,d){const seen=new Set();let cx=p.x+5,cy=p.y+10;for(let i=0;i<n;i++){let b=null,bd=150;for(const q of enemies)if(!q.dead&&!q.hide&&!q.sleep&&!seen.has(q.id)){const dd=Math.hypot(q.x+q.w/2-cx,q.y+q.h/2-cy);if(dd<bd){bd=dd;b=q}}if(!b)break;seen.add(b.id);
  bolts.push({x1:cx,y1:cy,x2:b.x+b.w/2,y2:b.y+b.h/2,t:12,seed:Math.random()*99});damageEnemy(b,Math.max(1,d),Math.sign(b.x-cx)||1,.6,{small:1,gx:1});cx=b.x+b.w/2;cy=b.y+b.h/2}}
function g4status(p,k,n,R){for(const e of nearFoes(p.x+5,p.y+12,R||74))addStatus(e,k,n);rings.push({x:p.x+5,y:p.y+12,r:34,t:0,c:{burn:'255,150,80',chill:'170,220,255',poison:'150,230,120',bleed:'230,80,90'}[k]})}
/* build the 1,080 trigger boons */
{const RN=['c','r','l'],RT=['Common','Rare','Legendary'],seen=new Set();
 T4.forEach((T,ti)=>E4.forEach((E,ei)=>RN.forEach((r,ri)=>{let m=T[2]*G4.rar[r];const pc=T[4];
   const mk=()=>`${T[5]}${pc<1?` (${Math.round(pc*100)}% of the time)`:''}: ${E[2](m)}.`;
   let d=mk(),k=0;while(seen.has(d)&&k++<80){m*=1.03;d=mk()}
   seen.add(d);
   G4.list.push({id:`g4_${T[0]}_${E[0]}_${r}`,n:`${T[1][ri]} ${E[1][ri]}`,t:'boon',r,g:1,tr:T[0],ef:ei,m,cd:T[3],pc,d})})))}
/* the 72 stance boons */
const C4=[['full',['Hale','Vigorous'],'while your health is nearly full',p=>p.hp>=p.max*.9],['hurt',['Wounded','Bloodied'],'while you are below 40% health',p=>p.hp<=p.max*.4],
 ['still',['Poised','Grounded'],'while you stand still',p=>(p.stillT||0)>30],['move',['Restless','Swift-footed'],'while you are running',p=>Math.abs(p.vx)>1.2&&p.onGround],
 ['air',['Airborne','Weightless'],'while you are in the air',p=>!p.onGround],['fight',['Embattled','Cornered'],'while a foe is within reach',p=>enemies.some(e=>!e.dead&&!e.hide&&!e.sleep&&Math.abs(e.x-p.x)<64&&Math.abs(e.y-p.y)<50)],
 ['alone',['Solitary','Wandering'],'while no foe is near',p=>!enemies.some(e=>!e.dead&&!e.hide&&!e.sleep&&Math.abs(e.x-p.x)<170&&Math.abs(e.y-p.y)<80)],['flask',['Stocked','Provisioned'],'while your flasks are full',p=>p.pot>=p.potMax]];
const S4=[['dmg','Edge','+12% damage',s=>{s.dmg+=.12}],['crit','Fortune','+12% critical chance',s=>{s.crit+=.12}],['armor','Hide','+3 armor',s=>{s.armor+=3}],['spd','Stride','+16% run speed',s=>{s.spd*=1.16}],
 ['roll','Tumble','your roll recharges 25% faster',s=>{s.rollCd*=.75}],['sp','Focus','your special recharges 25% faster',s=>{s.spCd*=.75}],['life','Thirst','every kill heals 3 more',s=>{s.life+=3}],['gold','Greed','foes drop 25% more gold',s=>{s.goldX*=1.25}],['guard','Resolve','you take 12% less damage',s=>{s.taken*=.88}]];
C4.forEach((C,ci)=>S4.forEach(S=>{G4.stance.push({id:`g4s_${C[0]}_${S[0]}`,n:`${C[1][0]} ${S[1]}`,t:'boon',r:'r',g:1,cond:ci,sf:S[3],d:`${C[2][0].toUpperCase()+C[2].slice(1)}: ${S[2]}.`})}));

/* register them: the same lookup every other boon uses */
for(const c of[...G4.list,...G4.stance]){CARDS.push(c);CARD[c.id]=c}
/* what you own, sorted by kind (cached until your boons change) */
function g4own(p){if(p.g4n===(p.cards||[]).length&&p.g4t)return p;p.g4n=(p.cards||[]).length;p.g4t=[];p.g4s=[];for(const id of p.cards||[]){const c=CARD[id];if(c&&c.g){if(c.tr)p.g4t.push(c);else p.g4s.push(c)}}return p}
function g4fire(tr){const p=pl;if(G4.busy||!p||!p.cards||p.state==='dead'||mode!=='play')return;g4own(p);if(!p.g4t.length)return;
  for(const c of p.g4t){if(c.tr!==tr)continue;p.g4cd=p.g4cd||{};if((p.g4cd[c.id]||0)>tk)continue;if(c.pc<1&&Math.random()>=c.pc)continue;p.g4cd[c.id]=tk+c.cd;
    G4.busy++;try{E4[c.ef][3](p,c.m)}catch(e){}finally{G4.busy--}}}
/* effects on your stats: timed buffs and the stances that currently hold */
{const _st=stats;stats=function(p){const s=_st(p);if(!p)return s;
  if(p.gb)for(const b of p.gb){if(b.k==='dmg')s.dmg+=b.v;else if(b.k==='spd')s.spd*=1+b.v;else if(b.k==='armor')s.armor+=b.v;else if(b.k==='crit')s.crit+=b.v}
  if(p.cards&&p.cs){g4own(p);for(const c of p.g4s)if(p.cs[c.cond])c.sf(s)}
  return s}}
/* the moments */
{const _de=damageEnemy;damageEnemy=function(e,d,dir,kb,o={}){const p=pl,r=_de(e,d,dir,kb,o);
  if(p&&p.cards&&!o.dot&&!o.env&&!o.gx&&r!=='blocked'&&p.state!=='dead'&&!G4.busy){g4own(p);if(p.g4t.length){p.g4h=(p.g4h||0)+1;if(p.g4h%3===0)g4fire('hit3');if(p.g4h%7===0)g4fire('hit7');if(o.crit)g4fire('crit');if(!p.onGround&&!o.ranged)g4fire('air')}}
  return r}}
{const _k=killEnemy;killEnemy=function(e){const was=e.dead;_k(e);if(was||!e.dead||!pl||!pl.cards)return;g4fire('kill');if(e.elN||e.mini||ET[e.k].isBoss)g4fire('elite')}}
{const _hp=hurtPlayer;hurtPlayer=function(d,x,trap){const p=pl,b=p&&p.hp;const r=_hp(d,x,trap);
  if(p&&p.hp<b&&p.hp>0){if(p.bar>0){const a=Math.min(p.bar,b-p.hp);p.hp+=a;p.bar-=a;if(p.bar<1)p.bar=0;rings.push({x:p.x+5,y:p.y+12,r:14,t:0,c:'160,200,255'});hudKey=''}if(p.hp<b)g4fire('hurt')}
  return r}}
{const _up=updatePlayer;updatePlayer=function(){const p=pl,was=p&&p.state,sc=p&&p.scd;_up();if(!p||!p.cards)return;
  if(p.state==='roll'&&was!=='roll')g4fire('roll');if(p.state==='drink'&&was!=='drink')g4fire('flask');if((p.scd||0)>(sc||0)+20)g4fire('spec')}}
{const _oc=openChest;openChest=function(c){const was=c.open;_oc(c);if(!was&&c.open&&!c.wall)g4fire('chest')}}
{const _gl=genLevel;genLevel=function(){const r=_gl.apply(this,arguments);if(pl&&pl.cards&&mode==='play')setTimeout(()=>eachP(()=>g4fire('floor')),900);return r}}
function g4tick(){const p=pl;if(!p||!p.cards||mode!=='play'||paused||titleOn||p.state==='dead')return;
  g4own(p);if(!p.g4t.length&&!p.g4s.length&&!(p.gb&&p.gb.length))return;
  if(p.gb&&p.gb.length){let cut=0;for(const b of p.gb)if(--b.t<=0)cut=1;if(cut){p.gb=p.gb.filter(b=>b.t>0);restat()}}
  if(p.state==='normal'&&p.onGround&&Math.abs(p.vx)<.05){p.stillT=(p.stillT||0)+1;if(p.stillT===90)g4fire('still')}else p.stillT=0;
  if(p.g4g==null)p.g4g=p.gold;const dg=p.gold-p.g4g;if(dg>0){p.g4c=(p.g4c||0)+dg;while(p.g4c>=40){p.g4c-=40;g4fire('coin')}}p.g4g=p.gold;
  if(p.hp<p.max/3)g4fire('low');
  if(p.g4s.length&&tk%6===0){const cs={};let key='';C4.forEach((C,i)=>{const v=!!C[3](p);cs[i]=v;key+=v?1:0});if(key!==p.csk){p.csk=key;p.cs=cs;restat()}}}
{const _t=tick;tick=function(){const r=_t.apply(this,arguments);eachP(g4tick);return r}}
/* the pick screen: more than half the slots come from the new boons (they are seven times as many as the old ones) */
{const _dco=drawCardOffer;drawCardOffer=function(){const base=_dco.apply(this,arguments);
  if((typeof CHESTPICK!=='undefined'&&CHESTPICK)||base.some(c=>c.r==='b'))return base;
  const own=new Set(pl.cards),pool=CARDS.filter(c=>!own.has(c.id)&&(!c.c||c.c===pl.cls)),nu=pool.filter(c=>c.g),old=pool.filter(c=>!c.g&&!c.c),cls=pool.filter(c=>!c.g&&c.c),out=[];
  /* rarity weights and at most one legendary, as in cards2.js (a flat pick made a third of all slots legendary) */
  const wp=L=>{L=L.filter(c=>!(c.r==='l'&&out.some(o=>o.r==='l')));if(!L.length)return null;let x=Math.random()*L.reduce((a,c)=>a+RAR[c.r].w,0);for(const c of L){x-=RAR[c.r].w;if(x<=0)return c}return L[L.length-1]};
  if(cls.length&&Math.random()<.6)out.push(wp(cls)||pick(cls));
  let guard=0;while(out.length<3&&guard++<80){const c=nu.length&&(Math.random()<.55||!old.length)?wp(nu):old.length?wp(old):null;if(c&&!out.includes(c))out.push(c)}
  return out.length?out.sort(()=>Math.random()-.5):base}}
