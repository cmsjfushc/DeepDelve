/* Deepdelve: 1,152 more boons, each a different combination you can build a run around.
   1,080 TRIGGER boons: one of 15 moments (a kill, every third hit, a crit, being struck, a roll, your special, a flask, a new
   floor, a pile of gold, standing still, an air hit, low health, a chest, an elite kill) that sets off one of 24 effects
   (heal, gold, speed, damage, armour, a barrier, a nova, chain lightning, burn, frost, poison, bleed, a shove, refunds,
   a ghost step, crits, coin magnet, thorns, a flask, a siphon, XP, ember shards, a lance). Three strengths each (common,
   rare, legendary). 72 STANCE boons: 8 conditions (full health, wounded, standing still, moving, airborne, in a fight,
   alone, flasks full) each boosting one of 9 stats while it holds. A strong effect rests a few seconds between uses (EC4, also
   said in its text), and gifts from a roll, a special or standing still need a fight, so nothing can be farmed in an empty room. Every name is made from its own trigger word and its own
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
 ['still',['Meditative','Rooted','Monastic'],1.4,0,1,'When you stand still for 1.5 seconds'],
 ['air',['Soaring','Skyborne','Stormwing'],1,40,.5,'When you hit a foe from the air'],
 ['low',['Cornered','Dying','Final'],2.2,720,1,'When your health is below a third'],
 ['chest',['Curious','Plundering','Treasured'],3,0,1,'When you open a chest'],
 ['elite',['Hunting','Slaying','Kingslaying'],2,0,1,'When you slay an elite, a mini-boss or a boss']];
const R4=n=>Math.round(n);const SC=(v,cap)=>cap*(1-Math.exp(-v/cap));
/* how long (ticks) an effect rests before the same boon can bring it again, and what a boon says when it works */
const EC4={heal:300,siphon:300,barrier:300,gold:600,magnet:600,surge:600,shards:600,restock:600,ghost:240,blast:240,frost:240,ignite:120,venom:120,rend:120,refsp:120,smite:120,nova:60,chain:60,thorns:60,refroll:60};
const RICH4=['heal','gold','magnet','restock','surge','shards'],FARM4=['roll','still','spec'];
const g4say=(p,t,c)=>{p.g4sn=tk-p.g4st<26?((p.g4sn||0)+1)%4:0;p.g4st=tk;num(p.x+5,p.y-18-p.g4sn*8,t,c,.9)},/* two at once stand above each other */G4N=(m,ri)=>Math.max(ri+1,m>2.4?3:m>1.3?2:1),G4R=(m,ri)=>60+m*7+ri*12;
const g4st=(verb)=>(m,ri)=>{const n=G4N(m,ri);return`${verb} (${n} stack${n>1?'s':''}, within ${R4(G4R(m,ri)/10)} steps)`};
const E4=[ // id, three names, text(m,strength 0-2), effect(p,m,strength)
 ['heal',['Salve','Elixir','Panacea'],m=>`heal ${Math.max(1,R4(3.5*m))}% of your health`,(p,m)=>{const h=Math.max(1,Math.ceil(p.max*.035*m));p.hp=Math.min(p.max,p.hp+h);g4say(p,'+'+h,'#7dff8a');hudKey=''}],
 ['gold',['Purse','Hoard','Vault'],m=>`gain ${R4(8*m)} gold, more on deeper floors`,(p,m)=>{const g=R4((6+depth*2)*m);p.gold+=g;g4say(p,'+'+g+' gold','#ffd27a')}],
 ['haste',['Gust','Gale','Tempest'],m=>`+${R4(SC(12*m,50))}% run speed for 4 seconds`,(p,m)=>g4buff(p,'spd',SC(12*m,50)/100,240)],
 ['might',['Whetstone','Warhorn','Warcry'],m=>`+${Math.min(60,R4(10*m))}% damage for 5 seconds`,(p,m)=>g4buff(p,'dmg',Math.min(.6,.1*m),300)],
 ['ward',['Buckler','Bulwark','Bastion'],m=>`+${Math.min(8,R4(1+1.2*m))} armour for 6 seconds`,(p,m)=>g4buff(p,'armor',Math.min(8,R4(1+1.2*m)),360)],
 ['barrier',['Veil','Mantle','Shroud'],m=>`gain a barrier that blocks damage worth ${Math.max(2,R4(4*m))}% of your health`,(p,m)=>{p.bar=Math.round(Math.min(p.max*.6,(p.bar||0)+Math.max(1,p.max*.04*m)));g4say(p,'Barrier '+R4(p.bar),'#a0c8ff');rings.push({x:p.x+5,y:p.y+12,r:20,t:0,c:'160,200,255'})}],
 ['nova',['Pulse','Burst','Cataclysm'],m=>`a shockwave hits nearby foes for ${R4(60*m)}% of your damage`,(p,m)=>g4hurt(p,70,Math.round(baseDmg()*.6*m),'255,235,180')],
 ['chain',['Spark','Arc','Stormchain'],m=>`lightning strikes up to ${m>3?4:m>1.6?3:2} foes for ${R4(50*m)}% of your damage`,(p,m)=>g4chain(p,m>3?4:m>1.6?3:2,Math.round(baseDmg()*.5*m))],
 ['ignite',['Cinder','Blaze','Inferno'],g4st('set nearby foes on fire'),(p,m,ri)=>g4status(p,'burn',G4N(m,ri),G4R(m,ri))],
 ['frost',['Frost','Rime','Glacier'],g4st('chill nearby foes'),(p,m,ri)=>g4status(p,'chill',G4N(m,ri),G4R(m,ri))],
 ['venom',['Sting','Venom','Plague'],g4st('poison nearby foes'),(p,m,ri)=>g4status(p,'poison',G4N(m,ri),G4R(m,ri))],
 ['rend',['Nick','Rend','Flaying'],g4st('make nearby foes bleed'),(p,m,ri)=>g4status(p,'bleed',G4N(m,ri),G4R(m,ri))],
 ['blast',['Shove','Ram','Quake'],m=>`throw nearby foes back and stun them for ${(SC(m*50,120)/60).toFixed(1)} seconds`,(p,m)=>{for(const e of nearFoes(p.x+5,p.y+12,64)){if(ET[e.k].isBoss)continue;e.vx=(Math.sign(e.x-p.x)||1)*Math.min(5,2+m);e.stun=Math.max(e.stun||0,R4(SC(m*50,120)))}rings.push({x:p.x+5,y:p.y+12,r:34,t:0,c:'220,220,230'});doShake(2)}],
 ['refsp',['Focus','Wellspring','Font'],m=>`your special is ready ${R4(SC(12*m,60))}% sooner`,(p,m)=>{if(!(p.scd>0))return 0;p.scd=Math.floor(p.scd*(1-SC(12*m,60)/100));g4say(p,'Special sooner','#9ae4ff');hudKey=''}],
 ['refroll',['Boots','Greaves','Wings'],m=>`your roll is ready ${R4(SC(25*m,100))}% sooner`,(p,m)=>{if(!(p.rcd>0))return 0;p.rcd=Math.floor(p.rcd*(1-SC(25*m,100)/100));g4say(p,'Roll sooner','#bfe8ff')}],
 ['ghost',['Mist','Wraith','Phantom'],m=>`nothing can hurt you for ${(SC(16*m,80)/60).toFixed(1)} seconds`,(p,m)=>{p.inv=Math.max(p.inv||0,R4(SC(16*m,80)));g4say(p,'Untouchable','#e8e4ff');burst(p.x+5,p.y+12,'#d8d8f0',10,{sp:1.2,glow:1,g:-.03,life:22})}],
 ['keen',['Eye','Sight','Oracle'],m=>`+${R4(SC(15*m,60))}% critical chance for 5 seconds`,(p,m)=>g4buff(p,'crit',SC(15*m,60)/100,300)],
 ['magnet',['Lodestone','Siren','Lodestar'],m=>`every coin on the floor flies to you, and you gain ${R4(4*m)} gold`,(p,m)=>{for(const c of coins)c.free=1;const g=R4(4*m);p.gold+=g;g4say(p,'+'+g+' gold','#ffd27a')}],
 ['thorns',['Thorn','Briar','Bramble'],m=>`a ring of thorns hits foes close by for ${R4(40*m)}% of your damage, and more with armour`,(p,m)=>g4hurt(p,46,Math.round(baseDmg()*.4*m+p.st.armor*2),'200,230,150')],
 ['restock',['Stopper','Draught','Cask'],m=>`${Math.min(90,R4(14*m))}% chance to refill a flask`,(p,m)=>{if(p.pot>=p.potMax||Math.random()>=Math.min(.9,.14*m))return 0;p.pot++;g4say(p,'+1 flask','#9ae4ff');hudKey=''}],
 ['siphon',['Leech','Drain','Ghoul'],m=>`drain 2 health from each foe within reach (up to ${Math.max(2,R4(3*m))} health)`,(p,m)=>{const n=nearFoes(p.x+5,p.y+12,90).length;if(!n)return 0;const h=Math.min(Math.max(2,R4(3*m)),n*2);p.hp=Math.min(p.max,p.hp+h);g4say(p,'+'+h,'#c08aff');hudKey=''}],
 ['surge',['Insight','Lesson','Epiphany'],m=>`gain ${R4(13*m)} experience, more on deeper floors`,(p,m)=>{const x=R4((10+depth*3)*m);gainXp(x);g4say(p,'+'+x+' XP','#9ae4ff')}],
 ['shards',['Ember','Coal','Hearth'],m=>`${Math.min(60,R4(9*m))}% chance of an Ember Shard`,(p,m)=>{if(daily||Math.random()>=Math.min(.6,.09*m))return 0;p.shards=(p.shards||0)+1;g4say(p,'+1 shard','#ffb070')}],
 ['smite',['Lance','Javelin','Judgement'],m=>`a bolt strikes the toughest foe nearby for ${R4(120*m)}% of your damage`,(p,m)=>{let b=null;for(const e of nearFoes(p.x+5,p.y+12,150))if(!b||e.hp>b.hp)b=e;if(!b)return 0;damageEnemy(b,Math.round(baseDmg()*1.2*m),Math.sign(b.x-p.x)||1,1,{small:1,gx:1});bolts.push({x1:b.x+b.w/2,y1:b.y-60,x2:b.x+b.w/2,y2:b.y+b.h/2,t:12,seed:Math.random()*99});burst(b.x+b.w/2,b.y+b.h/2,'#fff3c0',10,{sp:2,glow:1,life:18})}]];
/* a timed boost: says so when it starts (or grows), not each time it is renewed */
const G4B={spd:['speed','#9ae8b0'],dmg:['damage','#ffb070'],armor:['armour','#b8c8e0'],crit:['critical','#ffcf5a']};
function g4buff(p,k,v,t){p.gb=p.gb||[];const b=p.gb.find(x=>x.k===k),B=G4B[k];if(!b||v>b.v+.001){g4say(p,'+'+(k==='armor'?v:R4(v*100)+'%')+' '+B[0],B[1]);burst(p.x+5,p.y+p.h-2,B[1],8,{sp:1.2,glow:1,g:-.05,life:20})}
  if(b){b.v=Math.max(b.v,v);b.t=Math.max(b.t,t)}else p.gb.push({k,v,t});restat()}
function g4hurt(p,R,d,col){for(const e of nearFoes(p.x+5,p.y+12,R))damageEnemy(e,Math.max(1,d),Math.sign(e.x-p.x)||1,1.2,{small:1,gx:1});rings.push({x:p.x+5,y:p.y+12,r:R*.7,t:0,c:col});sfx('cleave',p.x)}
function g4chain(p,n,d){const seen=new Set();let cx=p.x+5,cy=p.y+10;for(let i=0;i<n;i++){let b=null,bd=150;for(const q of enemies)if(!q.dead&&!q.hide&&!q.sleep&&!seen.has(q.id)){const dd=Math.hypot(q.x+q.w/2-cx,q.y+q.h/2-cy);if(dd<bd){bd=dd;b=q}}if(!b)break;seen.add(b.id);
  bolts.push({x1:cx,y1:cy,x2:b.x+b.w/2,y2:b.y+b.h/2,t:12,seed:Math.random()*99});damageEnemy(b,Math.max(1,d),Math.sign(b.x-cx)||1,.6,{small:1,gx:1});cx=b.x+b.w/2;cy=b.y+b.h/2}}
function g4status(p,k,n,R){for(const e of nearFoes(p.x+5,p.y+12,R||74))addStatus(e,k,n);rings.push({x:p.x+5,y:p.y+12,r:34,t:0,c:{burn:'255,150,80',chill:'170,220,255',poison:'150,230,120',bleed:'230,80,90'}[k]})}
/* build the 1,080 trigger boons */
{const RN=['c','r','l'],RT=['Common','Rare','Legendary'],seen=new Set();
 T4.forEach((T,ti)=>E4.forEach((E,ei)=>RN.forEach((r,ri)=>{let m=T[2]*G4.rar[r];
   const farm=RICH4.includes(E[0])&&FARM4.includes(T[0])?1:0,ec=['flask','floor','chest','elite'].includes(T[0])?0:EC4[E[0]]||0,cd=Math.max(T[3],ec),pc=ec>=240?1:T[4];// a long rest makes up for the chance
   const mk=()=>`${T[5]}${farm?' in a fight':''}${pc<1?` (${pc===.5?'half':Math.round(pc*100)+'% of'} the time)`:''}: ${E[2](m,ri)}${cd>=120?`, at most every ${R4(cd/60)} seconds`:''}.`;
   let d=mk(),k=0;while(seen.has(d)&&k++<80){m*=1.03;d=mk()}
   seen.add(d);
   G4.list.push({id:`g4_${T[0]}_${E[0]}_${r}`,n:`${T[1][ri]} ${E[1][ri]}`,t:'boon',r,g:1,tr:T[0],ef:ei,m,ri,cd,ec,pc,farm,d})})))}
/* the 72 stance boons */
const C4=[['full',['Hale','Vigorous'],'while your health is nearly full',p=>p.hp>=p.max*.9],['hurt',['Wounded','Bloodied'],'while you are below 40% health',p=>p.hp<=p.max*.4],
 ['still',['Poised','Grounded'],'while you stand still',p=>(p.stillT||0)>30],['move',['Restless','Swift-footed'],'while you are running',p=>Math.abs(p.vx)>1.2&&p.onGround],
 ['air',['Airborne','Weightless'],'while you are in the air',p=>!p.onGround],['fight',['Embattled','Cornered'],'while a foe is within reach',p=>enemies.some(e=>!e.dead&&!e.hide&&!e.sleep&&Math.abs(e.x-p.x)<64&&Math.abs(e.y-p.y)<50)],
 ['alone',['Solitary','Wandering'],'while no foe is near',p=>!enemies.some(e=>!e.dead&&!e.hide&&!e.sleep&&Math.abs(e.x-p.x)<170&&Math.abs(e.y-p.y)<80)],['flask',['Stocked','Provisioned'],'while your flasks are full',p=>p.pot>=p.potMax]];
const S4=[['dmg','Edge','+12% damage',s=>{s.dmg+=.12}],['crit','Fortune','+12% critical chance',s=>{s.crit+=.12}],['armor','Hide','+3 armour',s=>{s.armor+=3}],['spd','Stride','+16% run speed',s=>{s.spd*=1.16}],
 ['roll','Tumble','your roll recharges 25% faster',s=>{s.rollCd*=.75}],['sp','Focus','your special recharges 25% faster',null],['life','Thirst','every kill heals 3 more',s=>{s.life+=3}],['gold','Greed','foes drop 25% more gold',s=>{s.goldX*=1.25}],['guard','Resolve','you take 12% less damage',s=>{s.taken*=.88}]];
C4.forEach((C,ci)=>S4.forEach(S=>{G4.stance.push({id:`g4s_${C[0]}_${S[0]}`,n:`${C[1][0]} ${S[1]}`,t:'boon',r:'r',g:1,cond:ci,sf:S[3],sp:S[0]==='sp',d:`${C[2][0].toUpperCase()+C[2].slice(1)}: ${S[2]}.`})}));

/* register them: the same lookup every other boon uses. A pair that can do nothing stays out of the offers (a hero who kept one
   still has it): no foe stands near you as you arrive on a floor, and a roll is ready again long before 1.5 seconds are up. */
const DEAD4=c=>c.tr==='floor'&&!['heal','gold','barrier','restock','surge','shards'].includes(E4[c.ef][0])||c.tr==='still'&&E4[c.ef][0]==='refroll';
for(const c of[...G4.list,...G4.stance]){if(!DEAD4(c))CARDS.push(c);CARD[c.id]=c}
/* what you own, sorted by kind (cached until your boons change) */
function g4own(p){const L=p.cards||[],k=L.length+(L[L.length-1]||'');if(p.g4n===k&&p.g4t)return p;p.g4n=k;p.g4t=[];p.g4s=[];for(const id of p.cards||[]){const c=CARD[id];if(c&&c.g){if(c.tr)p.g4t.push(c);else p.g4s.push(c)}}return p}
function g4fire(tr){const p=pl;if(G4.busy||!p||!p.cards||p.state==='dead'||mode!=='play')return;g4own(p);if(!p.g4t.length)return;
  for(const c of p.g4t){if(c.tr!==tr)continue;const Q=p.g4cd||(p.g4cd={}),e=E4[c.ef][0];if((Q[c.id]||0)>tk||c.ec&&(Q[e]||0)>tk)continue;
    if(c.farm&&!(tk-p.g4ht<300))continue;if(c.pc<1&&Math.random()>=c.pc)continue;
    G4.busy++;let did;try{did=E4[c.ef][3](p,c.m,c.ri)}catch(e){}finally{G4.busy--}
    if(did===0&&!/restock|shards/.test(e))continue;/* it had nothing to do: keep it ready */
    Q[c.id]=tk+c.cd;if(c.ec)Q[e]=tk+R4(c.ec/3);/* two boons with the same effect take turns */
    if(!(p.g4sf>tk)&&did!==0){p.g4sf=tk+30;sfx('boon',p.x)}}}
Object.assign(SFX,{boon(){tn('sine',1046,1318,.12,.022);tn('sine',1568,1568,.16,.014,.05)}});
/* effects on your stats: timed buffs and the stances that currently hold */
{const _st=stats;stats=function(p){const s=_st(p);if(!p)return s;
  if(p.gb)for(const b of p.gb){if(b.k==='dmg')s.dmg+=b.v;else if(b.k==='spd')s.spd*=1+b.v;else if(b.k==='armor')s.armor+=b.v;else if(b.k==='crit')s.crit+=b.v}
  if(p.cards&&p.cs){g4own(p);for(const c of p.g4s)if(c.sf&&p.cs[c.cond])c.sf(s)}
  return s}}
/* the moments */
{const _de=damageEnemy;damageEnemy=function(e,d,dir,kb,o={}){const p=pl,r=_de(e,d,dir,kb,o);
  if(p&&p.cards&&!o.env&&r!=='blocked')p.g4ht=tk;
  if(p&&p.cards&&!o.dot&&!o.env&&!o.gx&&r!=='blocked'&&p.state!=='dead'&&!G4.busy){g4own(p);if(p.g4t.length){p.g4h=(p.g4h||0)+1;if(p.g4h%3===0)g4fire('hit3');if(p.g4h%7===0)g4fire('hit7');if(o.crit)g4fire('crit');if(!p.onGround)g4fire('air')}}
  return r}}
{const _k=killEnemy;killEnemy=function(e){const was=e.dead;_k(e);if(was||!e.dead||!pl||!pl.cards)return;g4fire('kill');if(e.elN||e.mini||ET[e.k].isBoss)g4fire('elite')}}
/* a barrier stands in front of your health, so it also stops a blow that would have killed you */
{const _hp=hurtPlayer;hurtPlayer=function(d,x,trap){const p=pl,b=p&&p.hp,B=p&&p.bar>0&&b>0?p.bar:0;if(B)p.hp=b+B;const r=_hp(d,x,trap);
  if(!p)return r;
  if(B){if(p.hp<=0||p.state==='dead')p.bar=0;
    else if(p.hp<b+B){p.bar=Math.max(0,p.hp-b);if(p.bar<1)p.bar=0;p.hp=Math.min(p.hp,b);rings.push({x:p.x+5,y:p.y+12,r:14,t:0,c:'160,200,255'});hudKey='';if(!p.bar)num(p.x+5,p.y-18,'Barrier broken','#a0c8ff',.9)}
    else p.hp=Math.min(p.max,p.hp-B)}
  if(p.hp<b&&p.hp>0)g4fire('hurt');
  return r}}
{const _up=updatePlayer;updatePlayer=function(){const p=pl,was=p&&p.state,sc=p&&p.scd;_up();if(!p||!p.cards)return;
  if(p.state==='roll'&&was!=='roll')g4fire('roll');if(p.state==='drink'&&was!=='drink')g4fire('flask');if((p.scd||0)>(sc||0)+20)g4fire('spec')}}
{const _oc=openChest;openChest=function(c){const was=c.open;_oc(c);if(!was&&c.open&&!c.wall)g4fire('chest')}}
function g4tick(){const p=pl;if(!p||!p.cards||mode!=='play'||paused||titleOn||p.state==='dead')return;
  if(p.g4d!==depth){p.g4d=depth;p.g4fl=54}if(p.g4fl>0&&--p.g4fl===0)g4fire('floor');// a new floor, a moment after you arrive
  g4own(p);if(!p.g4t.length&&!p.g4s.length&&!(p.gb&&p.gb.length))return;
  if(p.gb&&p.gb.length){let cut=0;for(const b of p.gb)if(--b.t<=0)cut=1;if(cut){p.gb=p.gb.filter(b=>b.t>0);restat()}}
  if(p.state==='normal'&&p.onGround&&Math.abs(p.vx)<.05){p.stillT=(p.stillT||0)+1;if(p.stillT===90)g4fire('still')}else p.stillT=0;
  if(p.g4g==null)p.g4g=p.gold;const dg=p.gold-p.g4g;if(dg>0){p.g4c=(p.g4c||0)+dg;while(p.g4c>=40){p.g4c-=40;g4fire('coin')}}p.g4g=p.gold;
  if(p.hp<p.max/3)g4fire('low');
  if(p.scd>0&&tk%3===0&&p.cs)for(const c of p.g4s)if(c.sp&&p.cs[c.cond]&&p.scd>0)p.scd--;// 'recharges faster while': it speeds up only as long as the stance holds
  if(p.g4s.length&&tk%6===0){const cs={};let key='';C4.forEach((C,i)=>{const v=!!C[3](p);cs[i]=v;key+=v?1:0});if(key!==p.csk){p.csk=key;p.cs=cs;restat()}}}
{const _t=tick;tick=function(){const r=_t.apply(this,arguments);eachP(g4tick);return r}}
RUNKEEP.push('g4d','bar');// a continued run doesn't greet the same floor twice
/* the barrier: a pale shell round the hero, brighter the more it can still take */
{const _f=drawFxq;drawFxq=function(g){const r=_f(g);if(mode==='play')eachP(p=>{if(!(p.bar>0)||p.state==='dead')return;const q=Math.min(1,p.bar/(p.max*.3)),x=p.x+5,y=p.y+13;
  g.save();g.strokeStyle=`rgba(160,205,255,${.35+.4*q+Math.sin(tk*.1)*.08})`;g.lineWidth=.8+q;g.beginPath();g.ellipse(x,y,12,18,0,0,6.283);g.stroke();g.fillStyle=`rgba(160,205,255,${.05+.08*q})`;g.fill();g.restore()});return r}}
/* on the HUD: what is boosting you right now, each with its own shape, a word and the seconds left */
const BOOSTI={dmg:'M2 14l2-2M3 10l3 3M5 11l8-8 1-2-2 1-8 8z',spd:'M2 3l5 5-5 5M8 3l5 5-5 5',armor:'M8 1l6 2v5c0 4-3 6-6 7-3-1-6-3-6-7V3z',crit:'M8 1l2 5 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1z',bar:'M8 2a6 6 0 1 0 0 12a6 6 0 1 0 0-12M8 5a3 3 0 1 0 0 6a3 3 0 1 0 0-6'};
function boostHud(){const p=pl,L=[];if(p&&p.gb)for(const b of p.gb)if(G4B[b.k]&&b.t>0)L.push([b.k,G4B[b.k][0],Math.ceil(b.t/60)+'s',G4B[b.k][1]]);if(p&&p.bar>0)L.push(['bar','barrier',''+Math.ceil(p.bar),'#a0c8ff']);
  let el=$('boosts');const key=L.join();if(!el){if(!key)return;el=document.createElement('div');el.id='boosts';$('hud').append(el)}if(el.dataset.k===key)return;el.dataset.k=key;el.hidden=!L.length;
  el.replaceChildren(...L.map(([k,n,v,col])=>{const c=document.createElement('span');c.style.color=col;c.innerHTML='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="'+BOOSTI[k]+'"/></svg>';c.append(n[0].toUpperCase()+n.slice(1)+' '+v);return c}))}
{const _t=tick;tick=function(){const r=_t.apply(this,arguments);if(tk%6===0||!pl)boostHud();return r}}
/* the pick screen: about half the slots come from the new boons (they are seven times as many as the old ones).
   - What you were just offered and left is not offered again for the next three picks.
   - The choices differ: no two with the same moment or the same effect.
   - One choice often leans to what you carry (g4tag: burning, crits, rolls, gold...), so a build can come together.
     The lean only picks another boon of the same rarity, so how often each rarity comes does not change. */
const TAG4=[/burn|fire|alight/i,/chill|freez/i,/poison/i,/bleed/i,/gold|coin/i,/critical/i,/special/i,/armou?r|barrier|less damage|hurt you/i,/heal|drain/i,/\broll/i,/speed/i,/when you slay|each kill|slain/i,/(in|from) the air/i,/stand still/i,/run(ning)?\b/i,/flask/i];
const g4tag=c=>c.tg||(c.tg=TAG4.map((x,i)=>x.test(c.d)?i:-1).filter(i=>i>=0));
const G4SEEN=new WeakMap();
{const _dco=drawCardOffer;drawCardOffer=function(){const base=_dco.apply(this,arguments);
  if((typeof CHESTPICK!=='undefined'&&CHESTPICK)||base.some(c=>c.r==='b'))return base;
  const fits=typeof cardFits==='function'?cardFits:c=>!c.c||c.c===pl.cls,own=new Set(pl.cards),seen=G4SEEN.get(pl)||[],out=[];
  const pool=CARDS.filter(c=>!own.has(c.id)&&fits(c)&&!seen.includes(c.id)),nu=pool.filter(c=>c.g),old=pool.filter(c=>!c.g&&!c.c),cls=pool.filter(c=>!c.g&&c.c);
  const free=c=>!out.includes(c)&&!(c.r==='l'&&out.some(o=>o.r==='l'))&&!(c.g&&out.some(o=>o.g&&(c.tr?o.tr===c.tr||o.ef===c.ef:o.cond===c.cond)));
  /* rarity weights and at most one legendary, as in cards2.js (a flat pick made a third of all slots legendary) */
  const wp=L=>{L=L.filter(free);if(!L.length)return null;let x=Math.random()*L.reduce((a,c)=>a+RAR[c.r].w,0);for(const c of L){x-=RAR[c.r].w;if(x<=0)return c}return L[L.length-1]};
  if(cls.length&&Math.random()<Math.min(.6,.12*cls.length)){const c=wp(cls);if(c)out.push(c)}
  let guard=0,lean=Math.random()<.6?1:0;while(out.length<3&&guard++<80){const L=nu.length&&(Math.random()<.55||!old.length)?nu:old;let c=wp(L);if(!c)continue;
    if(lean){lean=0;const H=pl.cards.map(id=>CARD[id]).filter(q=>q&&g4tag(q).length);if(H.length){const t=pick(g4tag(pick(H))),M=L.filter(q=>q.r===c.r&&free(q)&&g4tag(q).includes(t));if(M.length)c=pick(M)}}
    out.push(c)}
  G4SEEN.set(pl,[...seen,...out.map(c=>c.id)].slice(-9));
  return out.length?out.sort(()=>Math.random()-.5):base}}
