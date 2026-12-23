/* Deepdelve: a much bigger skill tree (a player found the old one too easy to max out). Every hero gets three new
   branches of five skills each: 120 new skills, 54 more ranks to spend per hero. The new branches sit under the old
   three. A skill unlocks once the one above it has a rank, like everywhere else. Each skill is a small stat boost
   per rank, written once as a spec ('dmg:.03' means +3% damage per rank) so its text and its effect always agree.
   Damage taken, the special's and the roll's recharge have a floor so a fully maxed hero is strong but not untouchable. */
const T3SPEC={dmg:{p:v=>`+${Math.round(v*100)}% damage`,f:(s,v,r)=>{s.dmg+=v*r}},
  crit:{p:v=>`+${+(v*100).toFixed(1)}% critical chance`,f:(s,v,r)=>{s.crit+=v*r}},
  armor:{p:v=>`+${v} armour`,f:(s,v,r)=>{s.armor+=v*r}},
  hp:{p:v=>`+${v} maximum health`,f:(s,v,r)=>{s.hp+=v*r}},
  life:{p:v=>`every kill heals ${v}`,f:(s,v,r)=>{s.life+=v*r}},
  spd:{p:v=>`+${+(v*100).toFixed(1)}% run speed`,f:(s,v,r)=>{s.spd*=1+v*r}},
  rollCd:{p:v=>`roll recharges ${Math.round(v*100)}% faster`,f:(s,v,r)=>{s.rollCd*=1-v*r}},
  spCd:{p:v=>`special recharges ${Math.round(v*100)}% faster`,f:(s,v,r)=>{s.spCd*=1-v*r}},
  spDmg:{p:v=>`special hits ${Math.round(v*100)}% harder`,f:(s,v,r)=>{s.spDmg+=v*r}},
  taken:{p:v=>`you take ${Math.round(v*100)}% less damage`,f:(s,v,r)=>{s.taken*=1-v*r}},
  goldX:{p:v=>`foes drop ${Math.round(v*100)}% more gold`,f:(s,v,r)=>{s.goldX=(s.goldX||1)*(1+v*r)}},
  flaskX:{p:v=>`flasks heal ${Math.round(v*100)}% more`,f:(s,v,r)=>{s.flaskX=(s.flaskX||1)*(1+v*r)}}};
const t3parse=sp=>sp.split(',').map(x=>{const[k,v]=x.split(':');return[k,+v]});
const t3desc=sp=>{const t=t3parse(sp).map(([k,v])=>T3SPEC[k].p(v)).join(', ');return t.charAt(0).toUpperCase()+t.slice(1)+' per rank.'};
/* [name, most ranks, spec] x5, three branches [name, colour, nodes] per hero */
const TREE3={
 knight:[['Vanguard','#c0504d',[['Sharpened Edge',5,'dmg:.03'],['Hard Strikes',4,'crit:.02'],['Executioner\'s Eye',4,'dmg:.02,crit:.015'],['War Cry',3,'spDmg:.06'],['Blade Master',2,'dmg:.05,crit:.03']]],
         ['Bastion','#8aa0c8',[['Tempered Steel',5,'armor:1'],['Stout Heart',4,'hp:8'],['Shield Wall',4,'taken:.02'],['Guard Training',3,'rollCd:.04'],['Unbreakable',2,'armor:2,hp:10']]],
         ['Warlord','#c8a050',[['Battle Rhythm',5,'spCd:.03'],['Plunder',4,'goldX:.05'],['Field Rations',4,'flaskX:.05'],['Crusader\'s March',3,'spd:.025'],['Conqueror',2,'spDmg:.08,life:1']]]],
 ranger:[['Hunter','#c0504d',[['Fletcher\'s Craft',5,'dmg:.03'],['Steady Aim',4,'crit:.02'],['Deadeye',4,'dmg:.02,crit:.015'],['Hawk\'s Focus',3,'spDmg:.06'],['Master Archer',2,'dmg:.05,crit:.03']]],
         ['Wilds','#7fd08a',[['Light Step',5,'spd:.025'],['Quick Roll',4,'rollCd:.04'],['Thick Cloak',4,'taken:.02'],['Herbalist',3,'flaskX:.06'],['Wild Vigor',2,'hp:10,life:1']]],
         ['Pathfinder','#d8b060',[['Rapid Nock',5,'spCd:.03'],['Treasure Sense',4,'goldX:.05'],['Bark Armour',4,'armor:1'],['Wind Runner',3,'spd:.02,rollCd:.03'],['Legend of the Wild',2,'spDmg:.08,dmg:.03']]]],
 pyro:[['Pyre','#ff8a3a',[['Fanned Flames',5,'dmg:.03'],['Hot Streak',4,'crit:.02'],['White Fire',4,'dmg:.02,crit:.015'],['Firestorm',3,'spDmg:.06'],['Archmage',2,'dmg:.05,crit:.03']]],
       ['Smolder','#9ad8ff',[['Cinder Skin',5,'armor:1'],['Ember Blood',4,'hp:8'],['Heat Haze',4,'taken:.02'],['Flicker',3,'rollCd:.04'],['Living Flame',2,'armor:2,hp:10']]],
       ['Phoenix','#e8c060',[['Quick Kindling',5,'spCd:.03'],['Gold Leaf',4,'goldX:.05'],['Warm Brew',4,'flaskX:.05'],['Wildfire',3,'spd:.025'],['Rebirth',2,'spDmg:.08,life:1']]]],
 rogue:[['Edges','#c0504d',[['Honed Blades',5,'dmg:.03'],['Weak Spots',4,'crit:.02'],['Twist the Knife',4,'dmg:.02,crit:.015'],['Smoke and Steel',3,'spDmg:.06'],['Master Thief',2,'dmg:.05,crit:.03']]],
        ['Veil','#8a6ab0',[['Soft Boots',5,'spd:.025'],['Slip Away',4,'rollCd:.04'],['Shadow Cloak',4,'taken:.02'],['Fast Fingers',3,'spCd:.04'],['Ghost',2,'hp:10,life:1']]],
        ['Fortune','#d8b060',[['Pickpocket',5,'goldX:.05'],['Lucky Streak',4,'crit:.015'],['Padded Vest',4,'armor:1'],['Hidden Stash',3,'flaskX:.06'],['Prince of Thieves',2,'spDmg:.08,dmg:.03']]]],
 cave:[['Fury','#c0504d',[['Heavy Swing',5,'dmg:.03'],['Lucky Bash',4,'crit:.02'],['Skull Cracker',4,'dmg:.02,crit:.015'],['Mighty Roar',3,'spDmg:.06'],['Warchief',2,'dmg:.05,crit:.03']]],
       ['Stone','#9aa8bd',[['Tough Hide',5,'armor:1'],['Big Appetite',4,'hp:8'],['Rock Skin',4,'taken:.02'],['Dodge Dance',3,'rollCd:.04'],['Mountain',2,'armor:2,hp:10']]],
       ['Tribe','#c8a050',[['Drum Beat',5,'spCd:.03'],['Shiny Things',4,'goldX:.05'],['Roast Meat',4,'flaskX:.05'],['Long Strides',3,'spd:.025'],['Elder',2,'spDmg:.08,life:1']]]],
 paladin:[['Zeal','#e8c060',[['Holy Might',5,'dmg:.03'],['Righteous Blow',4,'crit:.02'],['Smite',4,'dmg:.02,crit:.015'],['Divine Wrath',3,'spDmg:.06'],['Champion',2,'dmg:.05,crit:.03']]],
          ['Devotion','#8ab0e8',[['Blessed Plate',5,'armor:1'],['Steadfast',4,'hp:8'],['Aura of Warding',4,'taken:.02'],['Sure Footing',3,'rollCd:.04'],['Bulwark of Light',2,'armor:2,hp:10']]],
          ['Glory','#e8d8a0',[['Hymn of Dawn',5,'spCd:.03'],['Tithes',4,'goldX:.05'],['Holy Water',4,'flaskX:.05'],['Pilgrim\'s Road',3,'spd:.025'],['Saint',2,'spDmg:.08,life:1']]]],
 huntress:[['Rime','#9ad8ff',[['Frozen Tips',5,'dmg:.03'],['Cold Eye',4,'crit:.02'],['Winter Hunt',4,'dmg:.02,crit:.015'],['Blizzard',3,'spDmg:.06'],['Queen of Winter',2,'dmg:.05,crit:.03']]],
          ['Pack','#7fd08a',[['Snowshoes',5,'spd:.025'],['Sidestep',4,'rollCd:.04'],['Fur Mantle',4,'taken:.02'],['Hot Broth',3,'flaskX:.06'],['Pack Leader',2,'hp:10,life:1']]],
          ['Moon','#c8d0f0',[['Moonlit String',5,'spCd:.03'],['Trophy Hunter',4,'goldX:.05'],['Hardened Leather',4,'armor:1'],['Night Runner',3,'spd:.02,rollCd:.03'],['Huntress of the Moon',2,'spDmg:.08,dmg:.03']]]],
 necro:[['Decay','#8affb0',[['Rotting Touch',5,'dmg:.03'],['Grim Insight',4,'crit:.02'],['Withering Gaze',4,'dmg:.02,crit:.015'],['Soul Tide',3,'spDmg:.06'],['Lich',2,'dmg:.05,crit:.03']]],
        ['Bone','#d8d0b8',[['Bone Plating',5,'armor:1'],['Marrow',4,'hp:8'],['Deathless',4,'taken:.02'],['Spectral Step',3,'rollCd:.04'],['Ossuary',2,'armor:2,hp:10']]],
        ['Souls','#b090e8',[['Quick Harvest',5,'spCd:.03'],['Grave Goods',4,'goldX:.05'],['Ichor',4,'flaskX:.05'],['Haunt',3,'spd:.025'],['Soul Feast',2,'spDmg:.08,life:1']]]]};
const T3AP={};
for(const c in TREE3){if(!TREE[c])continue;for(const[bn,col,nodes]of TREE3[c]){
  const br={n:bn,c:col,s:[]};nodes.forEach(([n,m,sp],i)=>{const id=`t3_${c}_${bn.toLowerCase()}_${i}`;br.s.push({id,n,d:t3desc(sp),m});const L=t3parse(sp);T3AP[id]=(s,r)=>{for(const[k,v]of L)T3SPEC[k].f(s,v,r)}});
  if(!TREE[c].some(b=>b.n===bn))TREE[c].push(br)}}
{const _st=stats;stats=function(p){const s=_st(p);const R=p.ranks||{};for(const id in R)if(R[id]>0&&T3AP[id])T3AP[id](s,R[id]);
  const c=CLS[p.cls];if(c){s.taken=Math.max(.4,s.taken==null?1:s.taken);s.spCd=Math.max(c.spCd*.3,s.spCd);s.rollCd=Math.max(c.rollCd*.35,s.rollCd)}s.hp=Math.max(20,s.hp);return s}}
