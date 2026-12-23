/* Deepdelve: a bigger skill tree (players asked for it). Every branch of every hero gets a fourth skill, and the
   tree fills the game screen on phones and computers. The Caveman also got quicker: players found him slow. */
const TREE4={
 knight:[{id:'k_exec',n:'Headsman',d:'+60% damage to foes under 30% health.',m:1,ap:(s,r)=>{s.exec=1}},
         {id:'k_thorn',n:'Spiked Plate',d:'Foes that strike you take damage back, and +1 armour.',m:1,ap:(s,r)=>{s.thorns=1;s.armor+=1}},
         {id:'k_eye',n:'Eye of the Storm',d:'+20% Whirlwind damage and every kill heals 2, per rank.',m:2,ap:(s,r)=>{s.spDmg+=.2*r;s.life+=2*r}}],
 ranger:[{id:'r_broad',n:'Broadheads',d:'Critical hits make foes bleed, and +5% critical chance.',m:1,ap:(s,r)=>{s.critBleed=1;s.crit+=.05}},
         {id:'r_hunt',n:'Hunter\'s Pace',d:'Each kill gives +40% run speed for 3 seconds.',m:1,ap:(s,r)=>{s.rush=1}},
         {id:'r_storm',n:'Storm of Arrows',d:'+25% Volley damage per rank.',m:3,ap:(s,r)=>{s.spDmg+=.25*r}}],
 pyro:[{id:'p_scorch',n:'Scorch',d:'Burn stacks one higher, and +10% damage.',m:1,ap:(s,r)=>{s.burnX=1;s.dmg+=.1}},
       {id:'p_warm',n:'Warmth',d:'Every kill heals 2 per rank.',m:2,ap:(s,r)=>{s.life+=2*r}},
       {id:'p_star',n:'Starfire',d:'+8% critical chance per rank.',m:2,ap:(s,r)=>{s.crit+=.08*r}}],
 rogue:[{id:'g_coup',n:'Coup de Grâce',d:'+60% damage to foes under 30% health.',m:1,ap:(s,r)=>{s.exec=1}},
        {id:'g_price',n:'Blood Price',d:'Every kill heals 2 per rank.',m:2,ap:(s,r)=>{s.life+=2*r}},
        {id:'g_screen',n:'Smoke Screen',d:'You take 10% less damage per rank.',m:2,ap:(s,r)=>{s.taken*=1-.1*r}}],
 cave:[{id:'c_bonk',n:'Bone Breaker',d:'+10% damage and +4% critical chance per rank.',m:3,ap:(s,r)=>{s.dmg+=.1*r;s.crit+=.04*r}},
       {id:'c_fur',n:'Spiky Fur',d:'Foes that strike you take damage back, and +2 armour.',m:1,ap:(s,r)=>{s.thorns=1;s.armor+=2}},
       {id:'c_wild',n:'Wild Heart',d:'Every kill heals 3 per rank, and Primal Roar recharges 10% faster per rank.',m:2,ap:(s,r)=>{s.life+=3*r;s.spCd*=1-.1*r}}]};
for(const[c,L]of Object.entries(TREE4))if(TREE[c])L.forEach((n,i)=>{const br=TREE[c][i];if(br&&!br.s.some(x=>x.id===n.id))br.s.push({id:n.id,n:n.n,d:n.d,m:n.m})});
const TREE4AP={};for(const L of Object.values(TREE4))for(const n of L)TREE4AP[n.id]=n.ap;
{const _st=stats;stats=function(p){const s=_st(p);const R=p.ranks||{};for(const id in TREE4AP){const r=R[id]||0;if(r>0)TREE4AP[id](s,r)}s.hp=Math.max(20,s.hp);return s}}
// the Caveman: quicker on his feet, his roll and his roar
Object.assign(CLS.cave,{spd:1.92,rollCd:62,spCd:420});
