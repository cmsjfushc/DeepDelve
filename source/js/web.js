/* Deepdelve: the Endless Web, a skill tree that never ends (like the passive web in Path of Exile).
   Under the normal skills, every hero has a Web. Each step offers three different skills made on the spot from a
   seed (hero + step number), so every player sees the same three, always. Pick one with a skill point and the web
   grows to the next step, forever. Every fifth step has stronger "notable" skills; every tenth offers a keystone,
   a big boost with a price. Skills belong to five themes; every 4 skills of one theme add a bonus on top, so what
   you pick decides your build. Picks are saved in the hero's ranks as wb<step> = 1, 2 or 3. It is a generator
   with fixed rules, not a learning AI, so a pick can never be unfair or break a save. */
/* base size of each stat per skill; a theme only uses its own three stats */
const WEBM={dmg:.03,crit:.02,armor:1,hp:8,taken:.02,spd:.025,rollCd:.04,spCd:.03,spDmg:.06,goldX:.05,flaskX:.05,life:1};

/* signature skills: they change how the hero plays. Repeating ones add up with fading returns (never a hard wall, never
   a hole); unlocks are offered one at a time on special steps. */
const wpc=x=>Math.round(x*100)+'%',wsc=(v,cap)=>cap*(1-Math.exp(-v/cap)),wn=(v,a,b)=>v+' '+(v===1?a:b);
const SIG={
 parry:{b:.1,p:v=>`your parry window is ${wpc(v)} longer`,f:(s,v)=>{s.parryX=Math.min(2,(s.parryX||1)+wsc(v,1.5))}},
 pierce:{b:1,int:1,p:v=>`arrows pierce ${wn(v,'more foe','more foes')}`,f:(s,v)=>{s.pierce+=Math.round(wsc(v,8))}},
 arrows:{b:2,int:1,p:v=>`special fires ${v} more arrows`,f:(s,v)=>{s.arrows=(s.arrows||0)+Math.round(wsc(v,20))}},
 radius:{b:.15,p:v=>`your blasts are ${wpc(v)} wider`,f:(s,v)=>{s.radius+=wsc(v,1.6)}},
 back:{b:.2,p:v=>`backstabs hit ${wpc(v)} harder`,f:(s,v)=>{s.back=(s.back||1.75)+wsc(v,2.5)}},
 cloud:{b:1,int:1,p:v=>`you stay hidden ${wn(v,'second','seconds')} longer`,f:(s,v)=>{s.cloud=(s.cloud||0)+Math.round(wsc(v,6))}},
 rage:{b:.004,p:v=>`each point of Rage gives +${+(v*100).toFixed(1)}% more damage`,f:(s,v)=>{s.rage=(s.rage||0)+wsc(v,.06)}},
 faith:{b:1,int:1,p:v=>`Smite needs ${v} fewer hit${v>1?'s':''}`,f:(s,v)=>{s.faithNeed=(s.faithNeed||8)-Math.round(wsc(v,5))}},
 smite:{b:.15,p:v=>`Smite deals ${wpc(v)} more damage`,f:(s,v)=>{s.smiteX=(s.smiteX||1)+wsc(v,3)}},
 ground:{b:.2,p:v=>`Consecrated Ground lasts and spreads ${wpc(v)} more`,f:(s,v)=>{s.groundX=(s.groundX||1)+wsc(v,3)}},
 mark:{b:.08,p:v=>`your Hunter's Mark adds ${wpc(v)} more damage`,f:(s,v)=>{s.markX=(s.markX||.35)+wsc(v,1.2)}},
 snare:{b:1,int:1,p:v=>`you can lay ${v} more Snare${v>1?'s':''}`,f:(s,v)=>{s.snares=(s.snares||2)+Math.round(wsc(v,5))}},
 barb:{b:.2,p:v=>`Snares hit ${wpc(v)} harder`,f:(s,v)=>{s.barbs=(s.barbs||1)+wsc(v,3)}},
 thrill:{b:.08,p:v=>`killing your mark recharges your special ${wpc(v)} more`,f:(s,v)=>{s.thrill=Math.min(.9,(s.thrill||.3)+wsc(v,.9))}},
 legion:{b:1,int:1,p:v=>`raise ${v} more servant${v>1?'s':''} at a time`,f:(s,v)=>{s.legion=(s.legion||3)+Math.round(wsc(v,8))}},
 bone:{b:.15,p:v=>`servants have ${wpc(v)} more health`,f:(s,v)=>{s.boneHp=(s.boneHp||1)+wsc(v,3)}},
 time:{b:2,int:1,p:v=>`servants last ${wn(v,'second','seconds')} longer`,f:(s,v)=>{s.boneT=(s.boneT||14)+Math.round(wsc(v,20))}}};
const UNL={sw:['Second Wind','Once per floor, a killing blow leaves you at 1 health.',s=>{s.sw=1}],
 cleave:['Cleave','Your combo finisher hits wider and deals 40% more damage.',s=>{s.cleave=1}],
 cyclone:['Cyclone','Whirlwind lasts longer and drags foes in.',s=>{s.cyclone=1}],
 poison:['Venom Tips','Every arrow leaves a double dose of poison.',s=>{s.poison=1}],
 burn:['Searing','All your fire sets foes burning.',s=>{s.burn=1}],
 blink:['Blink','Your roll becomes a long teleport.',s=>{s.blink=1}],
 phoenix:['Phoenix','Flame Nova heals you for 12% of your health.',s=>{s.phoenix=1}],
 bleed:['Barbed Knives','Your stabs and thrown knives make foes bleed.',s=>{s.bleed=1}],
 flurry:['Flurry','Your combo gains a fourth, faster strike.',s=>{s.flurry=1}],
 vanish:['Vanish','Attacking no longer breaks your hiding.',s=>{s.vanish=1}],
 choke:['Choking Smoke','Your smoke cloud hurts the foes inside it.',s=>{s.choke=1}],
 quake:['Ground Shaker','Your overhead smash runs on along the floor.',s=>{s.quake=1}],
 skull:['Thick Skull','Being hit no longer stops your overhead smash.',s=>{s.skull=1}],
 feast:['Loud Lunch','Primal Roar heals you for each foe it hits.',s=>{s.feast=1}],
 sanct:['Sanctuary','Consecrated Ground heals twice as much.',s=>{s.sanct=1}],
 dread:['Dread','Your servants hit 60% harder.',s=>{s.dread=1.6}]};
/* a hero: five themes [name, colour, its three stats, bonus for every 4 skills], name words, four keystones of its own */
const WEBC={
 knight:{t:[['Vanguard','#e06a5a','dmg,crit,spDmg','dmg:.02,crit:.01'],['Bastion','#8aa8d8','armor,hp,taken','armor:1,hp:6'],['Warlord','#d8b060','spCd,goldX,flaskX','spCd:.02,goldX:.03'],['March','#7fd08a','spd,rollCd,life','spd:.015,rollCd:.02'],['Crusade','#e8d8a0','dmg,armor,life','dmg:.015,armor:1'],['Riposte','#ffd8a0','parry,spDmg,spCd','parry:.1,spDmg:.04']],
  u:['sw','cleave','cyclone'],
  a:['Tempered','Gallant','Ironclad','Sworn','Steadfast','Battle-worn'],n:['Blade','Shield','Banner','Greave','Oath','Whirl'],
  k:[['Last Bastion','+6 armour and +20 health, but you run 10% slower',s=>{s.armor+=6;s.hp+=20;s.spd*=.9}],['Warlord\'s Due','Foes drop 40% more gold and kills heal 2, but 12% less damage',s=>{s.goldX*=1.4;s.life+=2;s.dmg-=.12}],['Titan\'s Grip','+30% damage, but your roll recharges 25% slower',s=>{s.dmg+=.3;s.rollCd*=1.25}],['Crusader\'s Oath','You take 12% less damage and the special recharges 12% faster, but flasks heal 15% less',s=>{s.taken*=.88;s.spCd*=.88;s.flaskX*=.85}]]},
 ranger:{t:[['Hunter','#e06a5a','dmg,crit,spDmg','dmg:.02,crit:.01'],['Wilds','#7fd08a','spd,rollCd,taken','spd:.015,rollCd:.02'],['Pathfinder','#d8b060','spCd,goldX,flaskX','spCd:.02,flaskX:.03'],['Bark','#a8c080','armor,hp,life','armor:1,hp:6'],['Volley','#9ad8ff','crit,spCd,dmg','crit:.01,spCd:.02'],['Barrage','#ffd070','pierce,arrows,crit','pierce:1,arrows:2']],
  u:['poison'],
  a:['Keen','Silent','Fletched','Far-sighted','Nimble','Wild'],n:['Arrow','Quiver','Hawk','Trail','Bowstring','Volley'],
  k:[['Dead Eye','+15% critical chance, but 10 less health',s=>{s.crit+=.15;s.hp-=10}],['Fleet Quarry','+20% run speed and a 15% faster roll, but you take 10% more damage',s=>{s.spd*=1.2;s.rollCd*=.85;s.taken*=1.1}],['Wild Bounty','Foes drop 50% more gold, but 8% less damage',s=>{s.goldX*=1.5;s.dmg-=.08}],['Volley Master','Special hits 35% harder and recharges 10% faster, but 12 less health',s=>{s.spDmg+=.35;s.spCd*=.9;s.hp-=12}]]},
 pyro:{t:[['Pyre','#ff8a3a','dmg,spDmg,crit','dmg:.02,spDmg:.04'],['Smolder','#9ad8ff','armor,hp,taken','armor:1,hp:6'],['Phoenix','#e8c060','spCd,life,flaskX','spCd:.02,life:1'],['Wildfire','#e06a5a','spd,spDmg,rollCd','spd:.015,spDmg:.04'],['Gold Leaf','#d8b060','goldX,flaskX,hp','goldX:.03,hp:6'],['Conflagration','#ff7a3a','radius,spDmg,spCd','radius:.15,spDmg:.04']],
  u:['burn','blink','phoenix'],
  a:['Searing','Smouldering','Roaring','Ashen','Blazing','Molten'],n:['Ember','Flame','Spark','Cinder','Pyre','Nova'],
  k:[['Inferno Heart','+30% special damage and +10% damage, but you take 12% more',s=>{s.spDmg+=.3;s.dmg+=.1;s.taken*=1.12}],['Cinder Skin','+5 armour and you take 10% less damage, but the special recharges 15% slower',s=>{s.armor+=5;s.taken*=.9;s.spCd*=1.15}],['Phoenix Vow','Every kill heals 4 more, but 20 less health',s=>{s.life+=4;s.hp-=20}],['Wildfire Dance','+18% run speed and +10% critical chance, but 3 less armour',s=>{s.spd*=1.18;s.crit+=.1;s.armor=Math.max(0,s.armor-3)}]]},
 rogue:{t:[['Edges','#e06a5a','dmg,crit,spDmg','dmg:.02,crit:.01'],['Veil','#b090e8','spd,rollCd,taken','spd:.015,rollCd:.02'],['Fortune','#d8b060','goldX,crit,flaskX','goldX:.03,crit:.01'],['Shadow','#8a8aa8','spCd,rollCd,hp','spCd:.02,hp:6'],['Venom','#8affb0','spDmg,dmg,life','spDmg:.04,life:1'],['Backstab','#c0a0e8','back,cloud,crit','back:.2,cloud:1']],
  u:['bleed','flurry','vanish','choke'],
  a:['Quick','Hidden','Silent','Cunning','Wicked','Slippery'],n:['Dagger','Shadow','Purse','Trick','Cloak','Backstab'],
  k:[['Knife in the Dark','+14% critical chance and +8% damage, but you take 12% more',s=>{s.crit+=.14;s.dmg+=.08;s.taken*=1.12}],['Ghost Step','Roll recharges 30% faster and +10% speed, but 12 less health',s=>{s.rollCd*=.7;s.spd*=1.1;s.hp-=12}],['Lucky Fence','Foes drop 70% more gold, but 10% less damage',s=>{s.goldX*=1.7;s.dmg-=.1}],['Poisoned Pride','Strikes from hiding hit 35% harder, but 8% less damage',s=>{s.spDmg+=.35;s.dmg-=.08}]]},
 cave:{t:[['Fury','#e06a5a','dmg,crit,spDmg','dmg:.02,crit:.01'],['Stone','#9aa8bd','armor,hp,taken','armor:1,hp:6'],['Tribe','#d8b060','spCd,goldX,flaskX','spCd:.02,goldX:.03'],['Hunt','#7fd08a','spd,rollCd,life','spd:.015,life:1'],['Feast','#e8a070','flaskX,life,hp','flaskX:.03,hp:6'],['Rage','#ff8a4a','rage,dmg,life','rage:.004,dmg:.02']],
  u:['quake','skull','feast'],
  a:['Savage','Thick-skinned','Hungry','Mighty','Fierce','Ancient'],n:['Club','Hide','Drum','Spear','Bone','Roar'],
  k:[['Berserker','+40% damage, but you take 20% more damage',s=>{s.dmg+=.4;s.taken*=1.2}],['Mountain Heart','+30 health and +3 armour, but you run 10% slower',s=>{s.hp+=30;s.armor+=3;s.spd*=.9}],['Feast of Kings','Kills heal 5 and flasks heal 25% more, but 12% less damage',s=>{s.life+=5;s.flaskX*=1.25;s.dmg-=.12}],['Roar of Ages','Special hits 45% harder, but the special recharges 20% slower',s=>{s.spDmg+=.45;s.spCd*=1.2}]]},
 paladin:{t:[['Zeal','#e8c060','dmg,crit,spDmg','dmg:.02,crit:.01'],['Devotion','#8ab0e8','armor,hp,taken','armor:1,hp:6'],['Glory','#e8d8a0','spCd,goldX,flaskX','spCd:.02,flaskX:.03'],['Smite','#ffe08a','spDmg,dmg,rollCd','spDmg:.04,rollCd:.02'],['Mercy','#a0e0b0','life,hp,flaskX','life:1,hp:6'],['Faith','#fff0b0','faith,smite,ground','smite:.15,faith:1']],
  u:['sanct'],
  a:['Radiant','Blessed','Righteous','Holy','Devout','Unyielding'],n:['Hammer','Halo','Vow','Aegis','Psalm','Smite'],
  k:[['Martyr','You take 20% less damage, but deal 12% less',s=>{s.taken*=.8;s.dmg-=.12}],['Wrath of Dawn','+25% damage and +10% critical chance, but 10 less health',s=>{s.dmg+=.25;s.crit+=.1;s.hp-=10}],['Divine Provider','Flasks heal 40% more and kills heal 2, but you run 10% slower',s=>{s.flaskX*=1.4;s.life+=2;s.spd*=.9}],['Vow of Speed','Roll and special recharge 18% faster, but 3 less armour',s=>{s.rollCd*=.82;s.spCd*=.82;s.armor=Math.max(0,s.armor-3)}]]},
 huntress:{t:[['Rime','#9ad8ff','dmg,crit,spDmg','dmg:.02,crit:.01'],['Pack','#7fd08a','spd,rollCd,taken','spd:.015,rollCd:.02'],['Moon','#c8d0f0','spCd,spDmg,flaskX','spCd:.02,spDmg:.04'],['Snare','#e06a5a','barb,thrill,crit','barb:.2,thrill:.08'],['Trophy','#d8b060','goldX,armor,hp','goldX:.03,armor:1'],['Mark','#ff9a8a','mark,snare,pierce','mark:.08,snare:1']],
  u:['poison'],
  a:['Frosted','Moonlit','Prowling','Patient','Sleek','Relentless'],n:['Bow','Fang','Snowfall','Track','Talon','Mark'],
  k:[['Trophy Hunt','Foes drop 50% more gold and +8% critical chance, but you take 8% more',s=>{s.goldX*=1.5;s.crit+=.08;s.taken*=1.08}],['Winter\'s Edge','+25% damage, but your roll recharges 15% slower',s=>{s.dmg+=.25;s.rollCd*=1.15}],['Pack Instinct','+16% run speed and +12 health, but 10% less special damage',s=>{s.spd*=1.16;s.hp+=12;s.spDmg-=.1}],['Moonshot','Special hits 40% harder and +8% critical chance, but you take 10% more',s=>{s.spDmg+=.4;s.crit+=.08;s.taken*=1.1}]]},
 necro:{t:[['Decay','#8affb0','dmg,crit,spDmg','dmg:.02,spDmg:.04'],['Bone','#d8d0b8','armor,hp,taken','armor:1,hp:6'],['Souls','#b090e8','spCd,life,flaskX','spCd:.02,life:1'],['Grave','#8a8aa8','goldX,hp,rollCd','goldX:.03,rollCd:.02'],['Plague','#c0e060','crit,dmg,spd','crit:.01,spd:.015'],['Legion','#6cff9a','legion,bone,time','legion:1,bone:.15']],
  u:['dread'],
  a:['Rotting','Hollow','Whispering','Deathless','Cursed','Withered'],n:['Skull','Shroud','Soul','Crypt','Rune','Legion'],
  k:[['Soul Tithe','Kills heal 5, but 25 less health',s=>{s.life+=5;s.hp-=25}],['Lich Form','+35% special damage, but 15% less damage',s=>{s.spDmg+=.35;s.dmg-=.15}],['Bone Armour','+7 armour, but you run 10% slower and deal 8% less',s=>{s.armor+=7;s.spd*=.9;s.dmg-=.08}],['Grave Bargain','Foes drop 45% more gold and flasks heal 30% more, but you take 12% more',s=>{s.goldX*=1.45;s.flaskX*=1.3;s.taken*=1.12}]]}};
/* keystones every hero can find */
const WEBK=[['Glass Soul','+35% damage, but you take 15% more damage',s=>{s.dmg+=.35;s.taken*=1.15}],
  ['Iron Pact','You take 18% less damage, but run 8% slower',s=>{s.taken*=.82;s.spd*=.92}],
  ['Hasty Hand','Special and roll recharge 20% faster, but 10% less damage',s=>{s.spCd*=.8;s.rollCd*=.8;s.dmg-=.1}],
  ['Stormcaller','Special hits 40% harder, but the special recharges 15% slower',s=>{s.spDmg+=.4;s.spCd*=1.15}]];
const webKeys=cls=>WEBK.concat((WEBC[cls]||WEBC.knight).k);
const webRng=seed=>{let a=seed>>>0;const f=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};for(let i=0;i<4;i++)f();return f};
const webSeed=(cls,step,o)=>{let h=2166136261;for(const ch of cls+':'+step+':'+o){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}h^=h>>>16;h=Math.imul(h,2246822507);h^=h>>>13;h=Math.imul(h,3266489909);h^=h>>>16;return h>>>0};
const wsp=cls=>((CLS[cls]&&CLS[cls].special)||'special');
const webDesc=(spec,cls,raw)=>{const t=t3parse(spec).map(([k,v])=>SIG[k]?SIG[k].p(v):k==='spDmg'&&fam({cls})==='rogue'?`strikes from hiding hit ${Math.round(v*100)}% harder`:T3SPEC[k].p(v)).join(', ').replace(/\bspecial\b/g,wsp(cls));return raw?t:t.charAt(0).toUpperCase()+t.slice(1)+'.'};
/* apply skill specs: normal stats at once, signature stats added up first so their fading returns work on the total */
const WEBAP=(sp,s,r,acc)=>{for(const[k,v]of t3parse(sp)){if(SIG[k]||k==='goldX'||k==='flaskX')acc[k]=(acc[k]||0)+v*r;else T3SPEC[k].f(s,v,r)}};
/* the totals: signature skills fade, gold and flask skills add up (they used to multiply each other: 55 times the gold after 200 skills) */
const WEBEND=(s,acc)=>{for(const k in acc)if(SIG[k])SIG[k].f(s,acc[k]);else s[k]=(s[k]||1)*(1+acc[k])};
/* what the web alone has done so far (G.s the stats, G.acc the sums), kept so a skill can tell when it would do nothing */
const webG=cls=>{const c=CLS[cls]||CLS.knight;return{s:{dmg:1,armor:c.armor,hp:c.hp,crit:.1,spd:c.spd,rollCd:c.rollCd,spCd:c.spCd,spDmg:1,life:0,taken:1,goldX:1,flaskX:1},acc:{}}};
const FLASKFULL=1/.45;// a flask heals 45% of your health, so this much more is all of it
const WFULL={crit:s=>s.crit>=1,spCd:(s,c)=>s.spCd<=c.spCd*.32,rollCd:(s,c)=>s.rollCd<=c.rollCd*.36,taken:s=>s.taken<=.4,spd:(s,c)=>s.spd>=c.spd*1.6,flaskX:(s,c,a)=>s.flaskX*(1+(a.flaskX||0))>=FLASKFULL};
const sigSum=(k,v)=>{const o={pierce:0,arrows:0,radius:1};SIG[k].f(o,v);return Object.values(o).reduce((a,b)=>a+b,0)},sigGain=(k,a,v)=>+Math.abs(sigSum(k,a+v)-sigSum(k,a)).toFixed(4);
/* what v more of stat k would really give now: [nominal, real], or null if the stat is as good as full */
function webReal(k,v,G,c){if(!G)return[v,v];if(!SIG[k])return WFULL[k]&&WFULL[k](G.s,c,G.acc)?null:[v,v];
  const a=G.acc[k]||0;if(!SIG[k].int){const g=sigGain(k,a,v);return g<v*.2?null:[v,g]}
  for(let i=0;i<3;i++){const g=sigGain(k,a,v+i);if(g>=1)return[v+i,g]}return null}
/* the skill offered as choice o (0-2) at a step; "owned" holds the keystones (numbers) and unlocks ('u:key') already taken */
function webNode(cls,step,o,owned,G){
  const H=WEBC[cls]||WEBC.knight,R=webRng(webSeed(cls,step,o)),pick=a=>a[Math.floor(R()*a.length)];let kind=step%10===0?'key':step%5===0?'notable':'minor';
  const n6=H.t.length,ord=[...Array(n6).keys()],R0=webRng(webSeed(cls,step,'t'));for(let i=n6-1;i>0;i--){const j=Math.floor(R0()*(i+1));[ord[i],ord[j]]=[ord[j],ord[i]]}
  const T=H.t[ord[o]];
  if(kind==='key'){const K=webKeys(cls),free=K.map((k,i)=>i).filter(i=>!owned.has(i));
    if(free.length){for(let q=free.length-1;q>0;q--){const j=Math.floor(R0()*(q+1));[free[q],free[j]]=[free[j],free[q]]}const i=free[o%free.length];return{kind,theme:'Keystone',key:i,n:K[i][0],d:K[i][1].replace('Special hits',fam({cls})==='rogue'?'Strikes from hiding hit':'Special hits').replace(/\b(the )?special\b/gi,wsp(cls)),col:'#f0d090'}}kind='notable'}
  if(kind==='notable'&&step%10===5&&o===1){const u=(H.u||[]).find(x=>!owned.has('u:'+x));if(u)return{kind:'unlock',theme:'Signature',u,n:UNL[u][0],d:UNL[u][1],col:'#ffe8a0'}}
  const st=T[2].split(','),nm=kind==='minor'?2:3,mul=(kind==='minor'?1:1.7)*(1+Math.min(step,200)*.012),pool=st.slice(),mods=[];
  while(mods.length<nm&&pool.length)mods.push(pool.splice(Math.floor(R()*pool.length),1)[0]);
  const v=k=>{const b=SIG[k]?SIG[k].b:WEBM[k],x=b*mul;return SIG[k]?(SIG[k].int?Math.max(1,Math.round(x)):+x.toFixed(4)):k==='armor'||k==='life'?Math.max(1,Math.round(x)):k==='hp'?Math.round(x):+x.toFixed(3)};
  /* a stat that is full makes way for the theme's other one, then for health, damage or armor: no skill does nothing */
  const use=[],c=CLS[cls]||CLS.knight;for(const k of[...mods,...pool,'hp','dmg','armor']){if(use.length>=nm)break;if(use.some(u=>u[0]===k))continue;const r=webReal(k,v(k),G,c);if(r)use.push([k,...r])}
  const spec=use.map(u=>u[0]+':'+u[1]).join(',');
  return{kind,theme:T[0],spec,n:(kind==='notable'?'Greater ':'')+pick(H.a)+' '+H.n[ord[o]],d:webDesc(use.map(u=>u[0]+':'+u[2]).join(','),cls),col:T[1]}}
const WEBMEMO=new WeakMap();
function webState(cls,R){let key=cls;for(let i=1;R['wb'+i]&&i<=5000;i++)key+=R['wb'+i];const m=WEBMEMO.get(R);if(m&&m.key===key)return m;
  let step=1,owned=new Set();const th={},picks=[],G=webG(cls),H=WEBC[cls]||WEBC.knight,K=webKeys(cls);
  while(R['wb'+step]){const o=R['wb'+step]-1,n=webNode(cls,step,o,owned,G);
    if(n.kind==='key'){owned.add(n.key);K[n.key][2](G.s)}else if(n.kind==='unlock')owned.add('u:'+n.u);else WEBAP(n.spec,G.s,1,G.acc);
    th[n.theme]=(th[n.theme]||0)+1;if(th[n.theme]%4===0){const T=H.t.find(t=>t[0]===n.theme);if(T)WEBAP(T[3],G.s,1,G.acc)}picks.push(n);step++;if(step>5000)break}
  const W={key,step,owned,th,picks,G};WEBMEMO.set(R,W);return W}
/* the old skill tree is gone: refund every point spent in it, once */
function webMig(R,h){if(!R||R.wbm)return;let n=0;for(const k of Object.keys(R)){if(/^wb\d+$/.test(k))continue;n+=Math.max(0,+R[k]||0);delete R[k]}R.wbm=1;h.pts=(h.pts||0)+n;
  if(typeof pl!=='undefined'&&pl&&pl.ranks===R&&h!==pl)pl.pts=(pl.pts||0)+n}
function webMigAll(){try{for(const k in save.cls)webMig(save.cls[k].ranks,save.cls[k])}catch(e){}}
webMigAll();
if(typeof goCamp==='function'){const _g=goCamp;goCamp=function(){webMigAll();return _g.apply(this,arguments)}}
{const _st=stats;stats=function(p){const s=_st(p);const R=p&&p.ranks;if(!R)return s;if(s.flaskX==null)s.flaskX=1;/* keystones multiply it: undefined gave NaN, which the flask read as 1 */if(!R.wbm&&p===pl){webMig(R,pl);syncPl();return stats(p)}
  if(!R.wb1)return s;const W=webState(p.cls,R),H=WEBC[p.cls]||WEBC.knight,K=webKeys(p.cls);
  const acc={};for(const n of W.picks){if(n.kind==='key')K[n.key][2](s);else if(n.kind==='unlock')UNL[n.u][2](s);else WEBAP(n.spec,s,1,acc)}
  for(const T of H.t){const k=Math.floor((W.th[T[0]]||0)/4);if(k)WEBAP(T[3],s,k,acc)}
  WEBEND(s,acc);
  const c=CLS[p.cls];if(c){s.taken=Math.max(.4,s.taken==null?1:s.taken);s.spCd=Math.max(c.spCd*.3,s.spCd);s.rollCd=Math.max(c.rollCd*.35,s.rollCd);s.spd=Math.min(s.spd,c.spd*1.6)}s.hp=Math.max(20,s.hp);return s}}
/* ---------- the screen: what you can pick (with your real numbers now and after), then what the web has given you ---------- */
const wbSec=f=>+(f/60).toFixed(1)+' s',wbHide=s=>3+(s.cloud||0)+' s';
/* a stat of the hero as a player reads it: [label, text]; the same text before and after means nothing changed */
const WBROW={dmg:['Damage',s=>wpc(s.dmg)],crit:['Critical chance',s=>wpc(Math.min(1,s.crit))],spDmg:[c=>fam({cls:c})==='rogue'?'Strikes from hiding':wsp(c)+' damage',s=>wpc(s.spDmg)],armor:['Armour',s=>s.armor],hp:['Health',s=>s.hp],
 taken:['Damage you take',s=>wpc(s.taken==null?1:s.taken)],life:['Health per kill',s=>s.life||0],spd:['Run speed',(s,c)=>wpc(s.spd/c.spd)],rollCd:['Roll recharge',s=>(s.rollCd/60).toFixed(2)+' s'],spCd:[c=>wsp(c)+' recharge',s=>wbSec(s.spCd)],
 goldX:['Gold from foes',s=>wpc(s.goldX||1)],flaskX:['Health from a flask',s=>wpc(Math.min(1,.45*(s.flaskX||1)))],parryX:['Parry window',s=>wpc(Math.min(2,s.parryX||1))],pierce:['Extra foes an arrow hits',s=>s.pierce||0],arrows:['Extra arrows',s=>s.arrows||0],
 radius:['Blast size',s=>wpc(s.radius||1)],back:['Backstab damage',s=>wpc(s.back||1.75)],cloud:['Time hidden',wbHide],rage:['Extra damage per Rage',s=>'+'+(100*(s.rage||0)).toFixed(1)+'%'],
 faithNeed:['Hits for a Smite',s=>Math.max(3,s.faithNeed||8)],smiteX:['Smite damage',s=>wpc(s.smiteX||1)],groundX:['Consecrated Ground',s=>wpc(s.groundX||1)],markX:["Hunter's Mark bonus",s=>'+'+wpc(s.markX||.35)],snares:['Snares',s=>s.snares||2],barbs:['Snare damage',s=>wpc(s.barbs||1)],
 thrill:['Recharge from a marked kill',s=>wpc(Math.min(.9,s.thrill||.3))],legion:['Servants at a time',s=>s.legion||3],boneHp:['Servant health',s=>wpc(s.boneHp||1)],boneT:['Servant time',s=>(s.boneT||14)+' s'],
 fangX:['Beast damage',s=>wpc(s.fangX||1)],bondX:['Bond gain',s=>wpc(s.bondX||1)],frenzyT:['Frenzy time',s=>(s.frenzyT||8)+' s'],beastHp:['Beast health',s=>wpc(s.beastHp||1)],recallX:['Fallen beast returns in',s=>+(18/(s.recallX||1)).toFixed(1)+' s']};
/* this hero's stats with these ranks: in a run with its boons and finds, in camp as it would start one */
function webStats(R){if(tt!==pl||mode!=='play'){const q=newPlayer(tt.cls);q.ranks=R;return stats(q)}const q=Object.create(pl);q.ranks=R;return stats(q)}
const WBLOW=new Set(['taken','rollCd','spCd','faithNeed','recallX']);// less is better
function webDiff(cls,A,B){const c=CLS[cls],L=[];for(const k in WBROW){const[l,f]=WBROW[k],a=String(f(A,c)),b=String(f(B,c));if(a!==b)L.push([typeof l==='function'?l(cls):l,a,b,WBLOW.has(k)?parseFloat(b)>parseFloat(a):parseFloat(b)<parseFloat(a)])}return L}
/* "Damage 100% to 103%", with the word worse when it is */
function webLines(el,D){for(const[l,a,z,bad]of D){const r=document.createElement('span'),i=document.createElement('i'),b=document.createElement('b');i.textContent=a;b.textContent=z+(bad?' (worse)':'');if(bad)b.className='bad';r.append(l+' ',i,' to ',b);el.append(r)}return el}
let webAt=0,webOpen='';// the theme whose skills are listed
{const _ot=openTree;openTree=function(){webOpen='';return _ot.apply(this,arguments)}}
{const _bt=buildTree;buildTree=function(){_bt();const box=$('tree').querySelector('.tbox');if(!box||!tt||!TREE[tt.cls])return;
  webMig(tt.ranks,tt);const cls=tt.cls,R=tt.ranks,W=webState(cls,R),H=WEBC[cls]||WEBC.knight,E=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
  box.querySelector('.tcols')?.remove();box.querySelector('.thint')?.remove();
  const hs=box.querySelector('.thead span'),pb=E('b',null,tt.pts);if(hs)hs.replaceChildren('Level '+tt.lvl+', ',pb,tt.pts===1?' skill point':' skill points');
  const redo=sel=>{const y=box.scrollTop;buildTree();const b=$('tree').querySelector('.tbox');$('tree').querySelector(sel)?.focus({preventScroll:true});if(b)b.scrollTop=y;return b};
  const sec=E('section','webbox');sec.append(E('h3',null,'The Endless Web'));if(W.picks.length<8)sec.append(E('p','webnote','One skill point buys one of these three skills. Then three new ones appear, and it never ends. Each hero has a web of their own.'));
  const cur=[0,1,2].map(o=>webNode(cls,W.step,o,W.owned,W.G)),kd=cur.some(n=>n.kind==='key')?'Keystones: a big boost with a downside. ':cur.some(n=>n.kind==='unlock')?'One of these teaches you something new. ':cur[0].kind==='notable'?'Stronger skills this time. ':'';
  const xp=`Slay foes to level up: ${need(tt.lvl)-tt.xp} XP to go for the next point.`;
  sec.append(E('h4',null,`Skill ${W.step}. ${kd}${tt.pts>0?'Pick one for 1 point.':''}`));if(tt.pts<1)sec.append(E('p','webnote webno',xp));
  const row=E('div','webrow'),A=webStats(R);
  cur.forEach((n,o)=>{const b=E('button','node webch'+(tt.pts>0?' av':' off')),ic=E('span','ic',inputMode==='kb'?o+1:n.kind==='key'?'K':n.kind==='unlock'?'S':n.kind==='notable'?'++':'+');ic.style.borderColor=ic.style.color=n.col;b.style.setProperty('--c',n.col);
    const pp=E('span','pp',n.theme+(n.kind==='key'?'':n.kind==='unlock'?' skill':', you have '+(W.th[n.theme]||0)));pp.style.color=n.col;b.append(ic,E('b',null,n.n),pp,E('small',null,n.d));
    const D=webDiff(cls,A,webStats({...R,['wb'+W.step]:o+1})),dl=webLines(E('span','webd'),D);
    if(!D.length&&n.kind!=='unlock')dl.append(E('span',null,'Already full: your other gear and boons give this'));if(dl.firstChild)b.append(dl);
    b.setAttribute('aria-disabled',tt.pts<1);
    b.onclick=()=>{if(tt.pts<1){sfx('deny');return}const now=performance.now();if(now-webAt<250)return;webAt=now;/* a double click buys one */R['wb'+W.step]=o+1;tt.pts--;if(tt===pl){restat();syncPl();toast(n.n,'Skill learned')}else saveGame();sfx('level');redo(`.webch:nth-child(${o+1})`)};
    row.append(b)});
  sec.append(row);
  // what you have: the sum, then the themes (press one to read its skills)
  if(W.picks.length){const base={wbm:1},D=webDiff(cls,webStats(base),A);sec.append(E('h4',null,`What your ${W.picks.length} ${W.picks.length===1?'skill has':'skills have'} given you`));
    sec.append(webLines(E('div','webd websum'),D))}
  sec.append(E('h4',null,'Your themes: every 4 skills of one theme give its bonus again'));
  const th=E('div','webth'),big=W.picks.filter(n=>n.kind==='key'||n.kind==='unlock');
  const card=(id,col,nm,t)=>{const b=E('button','webt'+(webOpen===id?' on':''));b.dataset.th=id;b.style.setProperty('--c',col);b.append(E('b',null,nm),E('small',null,t));b.setAttribute('aria-expanded',webOpen===id);
    b.onclick=()=>{webOpen=webOpen===id?'':id;redo(`.webt[data-th="${id}"]`);$('tree').querySelector('.weblist')?.scrollIntoView({block:'nearest'})};th.append(b)};
  for(const T of H.t){const n=W.th[T[0]]||0,k=Math.floor(n/4);card(T[0],T[1],`${T[0]}: ${n} ${n===1?'skill':'skills'}`,`${4-n%4} more for: ${webDesc(T[3],cls,1)}${k?` (you have it ${k===1?'once':k===2?'twice':k+' times'})`:''}`)}
  if(big.length)card('*','#f0d090',`Special skills: ${big.length}`,big.map(n=>n.n).join(', '));
  sec.append(th);
  if(webOpen){const L=(webOpen==='*'?big:W.picks.filter(n=>n.theme===webOpen&&n.kind!=='key'&&n.kind!=='unlock')).slice().reverse(),ul=E('div','weblist');
    for(const n of L.slice(0,12)){const p=E('p');p.append(E('b',null,n.n),' '+n.d);ul.append(p)}
    if(!L.length)ul.append(E('p',null,'No skills of this theme yet.'));if(L.length>12)ul.append(E('p',null,`And ${L.length-12} older ones.`));sec.append(ul)}
  if(tt.pts>0)sec.append(E('p','webnote webxp',xp));box.append(sec)}}
/* on the keyboard: 1, 2 and 3 pick like the boon cards, the arrows move, Enter or Space presses */
addEventListener('keydown',e=>{if(!treeOpen||e.ctrlKey||e.metaKey||e.altKey||setOpen)return;const T=$('tree'),i=['1','2','3'].indexOf(e.key),ar={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key],f=document.activeElement,go=(e.key==='Enter'||e.key===' ')&&T.contains(f)&&f.tagName==='BUTTON';
  if(i<0&&!ar&&!go)return;e.preventDefault();e.stopImmediatePropagation();if(ar)return padFocus(T,...ar);if(!e.repeat)(go?f:T.querySelectorAll('.webch')[i])?.click()},true);
