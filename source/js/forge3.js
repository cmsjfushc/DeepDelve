/* Deepdelve: six more shared Forge upgrades (a player asked for more things to buy with gold). They join the five in
   forge2.js, so they show in the camp Forge, work for every hero and wait on the same floor rule (forgegate.js). */
FORGE2.push(
 {id:'iron',t:'Iron Skin',n:l=>`+${l} armour`,d:'+1 armour per level: every hit hurts 1 less. All heroes.',p:[300,650,1100,1700],ap:(s,l)=>{s.armor+=l}},
 {id:'focus',t:'Focus Gem',n:l=>`${5*l}% faster special`,d:'The special recharges 5% faster per level. All heroes.',p:[350,750,1250,1900],ap:(s,l)=>{s.spCd*=1-.05*l}},
 {id:'rollb',t:'Rolling Boots',n:l=>`${5*l}% faster roll`,d:'The roll recharges 5% faster per level. All heroes.',p:[300,650,1100],ap:(s,l)=>{s.rollCd*=1-.05*l}},
 {id:'draught',t:'Healer\'s Draught',n:l=>`flasks heal ${10*l}% more`,d:'Each flask heals 10% more per level. All heroes.',p:[250,500,850,1300],ap:(s,l)=>{s.flaskX=(s.flaskX||1)*(1+.1*l)}},
 {id:'fang',t:'Vampire Fang',n:l=>`+${l} health per kill`,d:'Heal 1 health for each foe you kill, per level. All heroes.',p:[400,900,1500],ap:(s,l)=>{s.life+=l}},
 {id:'tome',t:'Scholar\'s Tome',n:l=>`+${8*l}% experience`,d:'Foes give 8% more experience per level. All heroes.',p:[250,550,900,1400],ap:()=>{}});
/* the odd part comes by chance: 8% more of 4 experience was always 4 */
{const _gx=gainXp;gainXp=function(n){return _gx(Math.floor(n*(1+.08*fLvl('tome'))+Math.random()))}}
