/* Deepdelve: three more heroes, each with their own look, weapons, two weapons to find, special and skill tree.
   Each fights in the way of one of the first five (CLS[k].base, read through fam(p)): the Paladin like the Knight,
   the Huntress like the Ranger, the Necromancer like the Pyromancer. Their colours come from a colour rule
   (PALF in art.js) laid over that hero's rig while it is drawn. */
const hx2hsl=h=>{const n=parseInt(h.length===4?h.replace(/#(.)(.)(.)/,'#$1$1$2$2$3$3').slice(1):h.slice(1,7),16),r=(n>>16&255)/255,g=(n>>8&255)/255,b=(n&255)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;
  if(mx===mn)return[0,0,l];const d=mx-mn,s=l>.5?d/(2-mx-mn):d/(mx+mn);let H=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;return[H*60,s,l]};
const hsl2hx=(h,s,l)=>{h=((h%360)+360)%360;const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)));return'#'+[f(0),f(8),f(4)].map(x=>Math.round(Math.max(0,Math.min(1,x))*255).toString(16).padStart(2,'0')).join('')};
const palRule=(id,fn)=>{const f=c=>{const[h,s,l]=hx2hsl(c);const r=fn(h,s,l);return hsl2hx(...r)};f.id=id;return f};
const NEWHEROES={
 paladin:{base:'knight',name:'Paladin',hp:140,armor:3,dmg:11,spd:1.82,rollCd:70,spCd:420,special:'Holy Storm',
  desc:'A holy warrior. Every blow builds Faith; at full Faith your next swing sends a Smite along the floor. Holy Storm leaves Consecrated Ground that burns foes and heals you.',
  weps:['Wooden mace','Iron mace','Blessed mace','Sunforged hammer','Dawnbreaker','Hammer of the Saints'],
  // red cloth turns royal blue, gold stays gold, steel turns bright silver
  pal:palRule('pal',(h,s,l)=>s<.18?[h,s*.6,Math.min(.92,l*1.22+.04)]:(h>=25&&h<=65)?[h,s,l*1.08]:[218,Math.min(.75,s*1.1),Math.min(.6,l*1.15)]),
  cape:['#1e3a7a','#0e1e44',7,3.4],tough:()=>1.05,
  moves:['Tap attack: 3-hit mace combo, the last hit is a finisher','Hold attack: overhead smash (breaks poise)','{B}: parry a white-glow blow just before it lands','{S}: Holy Storm (spins, and heals you 15%)'],
  alts:[{id:'pmaul',as:'great',n:'Great Maul',d:'Slow, crushing swings: +40% damage, longer reach, foes knocked flying.'},
        {id:'pflail',as:'spear',n:'Flail',d:'Quick, long swings on a chain with a big lunge. Keep them at arm\'s length.'}]},
 huntress:{base:'ranger',name:'Huntress',hp:95,armor:1,dmg:9,spd:2.1,rollCd:46,spCd:300,special:'Arrow Storm',
  desc:'A winter hunter. Your first arrow marks a foe for extra damage; killing it recharges your Arrow Storm. Roll to drop Snares that stun and cut.',
  weps:['Birch bow','Ashwood bow','Wolfbone bow','Frostwood bow','Moonstring bow','Bow of the Wild Hunt'],
  // green turns icy blue, leather turns pale and grey-white like winter furs
  pal:palRule('hun',(h,s,l)=>(h>=60&&h<=180)?[205,Math.min(.6,s+.1),Math.min(.62,l*1.25+.05)]:(h>=15&&h<60)?[h,s*.45,Math.min(.85,l*1.35+.08)]:[h,s,l]),
  cape:['#5a8ab0','#2a4a6a',5.5,2.6],tough:d=>.76-.015*d,
  moves:['Tap attack: quick frost arrow (chills)','Hold attack: full draw, pierces everything','Attack a foe right in front of you: backstep kick','{S}: Arrow Storm (more arrows than a Volley)'],
  alts:[{id:'hjav',as:'xbow',n:'Javelins',d:'Every throw is a heavy javelin that goes through every foe in its way. Slow to ready. Hold attack to keep throwing.'},
        {id:'hsling',as:'short',n:'Sling',d:'Rapid stones with no charging. Tap fast, or hold attack to keep slinging.'}]},
 necro:{base:'pyro',name:'Necromancer',hp:85,armor:0,dmg:14,spd:1.85,rollCd:64,spCd:420,special:'Soul Nova',
  desc:'A pale mage of the grave. Foes you kill rise as themselves to fight for you, and a slain boss can be raised as a servant. Soul Nova calls more and heals you for each foe it touches.',
  weps:['Bone wand','Grave rod','Skull staff','Wraithwood staff','Soulfire staff','Staff of the Last Night'],
  // crimson and flame turn deathly green, dark cloth turns black-violet
  pal:palRule('nec',(h,s,l)=>(h>=330||h<=50)?[135,Math.min(.8,s),l*(l>.5?1:.85)]:(h>=250&&h<330)?[275,s*.7,l*.8]:[h,s,l]),
  cape:['#1a2a1e','#08120a',6.5,3],tough:d=>.76-.016*d,
  moves:['Tap attack: soul bolt (drains life from kills)','Hold attack: a stream of soul fire (bosses can\'t guard against it)','Attack a foe right in front of you: soul burst','{S}: Soul Nova (heals you for each foe it hits)'],
  alts:[{id:'nbone',as:'frost',n:'Bone Staff',d:'Shards of bone that chill. Three chills freeze a foe solid.'},
        {id:'nsoul',as:'storm',n:'Soul Staff',d:'Soul lightning that leaps between up to 4 foes.'}]}};

for(const[k,h]of Object.entries(NEWHEROES)){
  CLS[k]={name:h.name,hp:h.hp,armor:h.armor,dmg:h.dmg,spd:h.spd,rollCd:h.rollCd,spCd:h.spCd,special:h.special,desc:h.desc,weps:h.weps,base:h.base};
  RIG[k]={...RIG[h.base]};CAPE[k]=h.cape;if(typeof TOUGH!=='undefined')TOUGH[k]=h.tough;if(typeof MOVES!=='undefined')MOVES[k]=h.moves;
  if(!save.cls[k])save.cls[k]={cls:k,lvl:1,xp:0,pts:0,ranks:{},wep:0};
  ALTW[k]=h.alts.map(a=>({id:a.id,n:a.n,d:a.d}));for(const a of h.alts)AW[a.id]={id:a.id,n:a.n,d:a.d,cls:h.base,as:a.as,hero:k}}
// a found weapon works like the first-five weapon it is made from
const ALTAS={};for(const h of Object.values(NEWHEROES))for(const a of h.alts)ALTAS[a.id]=a.as;
{const _aa=applyAlt;applyAlt=function(p){if(p&&ALTAS[p.alt]){const q=Object.create(p);q.alt=ALTAS[p.alt];return _aa(q)}return _aa(p)}}
{const _s=stats;stats=function(p){if(p&&ALTAS[p.alt]){const q=Object.create(p);q.alt=ALTAS[p.alt];const s=_s(q);return s}return _s(p)}}
{const _art=altArt;altArt=function(g,id,P){if(id==='hjav')return javArt(g,P);if(id==='hsling')return slingArt(g,P);return _art(g,ALTAS[id]||id,P)}}
/* the Huntress's finds in the hand, on the rack and on the ground. A thrown javelin leaves the hand empty until the next one is ready */
const thrown=P=>P.aim!=null&&pl&&pl.state==='atk'&&pl.shot;
function javArt(g,P){if(thrown(P)&&pl.t-pl.relT<14)return;g.save();g.translate(0,-(P.pull||0)*2.2);limb(g,[[0,-13],[0,16]],1.2,'#7a5630');
  g.beginPath();g.moveTo(-1.9,15.4);g.lineTo(0,23);g.lineTo(1.9,15.4);g.lineTo(0,14);g.closePath();shape(g,lg(g,-1.9,0,1.9,0,'#8a94a4','#eef4fa','#7a8494'),.8);
  g.fillStyle=C('#e8e0c8');g.fillRect(-1.1,-1.6,2.2,3.4);g.fillStyle=C('#4a7a9a');g.fillRect(-1,12.4,2,1.4);g.restore()}
function slingArt(g,P){const go=thrown(P),w=P.aim!=null&&pl&&pl.state==='atk'&&!go;g.save();if(w)g.rotate(tk*1.3);const L=go?11:8.5;
  g.strokeStyle=OUT;g.lineWidth=1.7;g.beginPath();g.moveTo(0,0);g.lineTo(-1.9,L);g.moveTo(0,0);if(go)g.quadraticCurveTo(3,5,5,8);else g.lineTo(1.9,L);g.stroke();g.strokeStyle=C('#c9b48a');g.lineWidth=.8;g.stroke();
  g.beginPath();g.moveTo(-2.6,L-.6);g.quadraticCurveTo(0,L+3.6,2.6,L-.6);g.quadraticCurveTo(0,L+1,-2.6,L-.6);g.closePath();shape(g,C('#7a5630'),.8);if(!go){el(g,0,L-.2,1.8,1.7);shape(g,C('#a8a29a'),.7)}g.restore()}
// families: the first-five weapon art for the new rigs (the old wrapper only knew the first five)
for(const[k,h]of Object.entries(NEWHEROES)){const R=RIG[k],_w=R.wpn;if(!_w)continue;
  R.wpn=function(g,J,P){if(!ALTD||!AW[ALTD]||AW[ALTD].hero!==k)return _w.call(this,g,J,P);const ang=h.base==='ranger'?(P.aim??1.2):(P.wpn??1.9);inW(g,J.hF,ang,()=>altArt(g,ALTD,P))}}

/* drawing: the hero's colour rule is on while it is drawn */
{const _dh=drawHero;drawHero=function(g,p,P,ox,oy){const h=NEWHEROES[p&&p.cls],was=PALF;if(h)PALF=h.pal;try{return _dh(g,p,P,ox,oy)}finally{PALF=was}}}
{const _da=typeof drawHeroAt==='function'?drawHeroAt:null;if(_da)drawHeroAt=function(g,cls,...a){const h=NEWHEROES[cls],was=PALF;if(h)PALF=h.pal;try{return _da(g,cls,...a)}finally{PALF=was}}}

/* specials and touches of their own */
{const _up=updatePlayer;updatePlayer=function(){const p=pl,was=p&&p.state;_up();if(!p||!NEWHEROES[p.cls])return;
  if(p.cls==='paladin'&&p.state==='spin'&&was!=='spin'){const h=Math.ceil(p.max*.15);p.hp=Math.min(p.max,p.hp+h);num(p.x+5,p.y-20,'+'+h,'#ffe9a0',1);rings.push({x:p.x+5,y:p.y+12,r:46,t:0,c:'255,236,170'});burst(p.x+5,p.y+12,'#fff3c0',22,{sp:2.4,glow:1,life:24,g:-.04});hudKey=''}
  if(p.cls==='necro'&&p.state==='nova'&&was!=='nova'){const n=nearFoes(p.x+5,p.y+12,70).length,h=Math.min(Math.ceil(p.max*.3),4+n*5);p.hp=Math.min(p.max,p.hp+h);num(p.x+5,p.y-20,'+'+h,'#7dff9a',1);hudKey=''}}}
{const _st=stats;stats=function(p){const s=_st(p);if(p&&p.cls==='huntress')s.arrows=(s.arrows||0)+2;if(p&&p.cls==='necro')s.life+=2;return s}}
{const _de=damageEnemy;damageEnemy=function(e,d,dir,kb,o={}){const p=pl,r=_de(e,d,dir,kb,o);
  if(p&&p.cls==='huntress'&&o.ranged&&!o.dot&&!e.dead&&r!=='blocked'&&Math.random()<.3)addStatus(e,'chill',1);
  if(p&&p.cls==='necro'&&!o.dot&&!o.env&&!e.dead&&r!=='blocked'&&(p.ranks.ne_rot||0)>0)addStatus(e,'poison',1);return r}}

/* skill trees: three branches of four skills each */
const T2=(id,n,d,m,ap)=>({id,n,d,m,ap});
TREE.paladin=[
 {n:'Mace',c:'#e0b84a',s:[T2('pa_might','Righteous Might','+15% damage per rank.',3,(s,r)=>{s.dmg+=.15*r}),T2('pa_crush','Crushing Blow','Your finisher deals +40% damage and makes foes bleed.',1,(s,r)=>{s.dmg+=.06}),T2('pa_zeal','Zeal','+8% critical chance per rank.',2,(s,r)=>{s.crit+=.08*r}),T2('pa_judge','Judgement','+60% damage to foes under 30% health.',1,(s,r)=>{s.exec=1})]},
 {n:'Faith',c:'#9ec4e8',s:[T2('pa_plate','Blessed Plate','+2 armour per rank.',3,(s,r)=>{s.armor+=2*r}),T2('pa_vit','Devotion','+15 maximum health per rank.',3,(s,r)=>{s.hp+=15*r}),T2('pa_martyr','Martyr','Once per floor, a killing blow leaves you at 1 health.',1,(s,r)=>{s.sw=Math.max(s.sw||0,1)}),T2('pa_thorn','Retribution','Foes that strike you take damage back.',1,(s,r)=>{s.thorns=1})]},
 {n:'Storm',c:'#fff0b0',s:[T2('pa_storm','Holy Wind','+25% Holy Storm damage per rank.',3,(s,r)=>{s.spDmg+=.25*r}),T2('pa_prayer','Prayer','Holy Storm recharges 20% faster per rank.',2,(s,r)=>{s.spCd*=1-.2*r}),T2('pa_grace','Grace','Every kill heals 3 per rank.',2,(s,r)=>{s.life+=3*r}),T2('pa_halo','Halo','You take 15% less damage.',1,(s,r)=>{s.taken*=.85})]}];
TREE.huntress=[
 {n:'Frost',c:'#9ad8ff',s:[T2('hu_eye','Winter Eye','+15% damage per rank.',3,(s,r)=>{s.dmg+=.15*r}),T2('hu_pierce','Ice Point','Arrows pass through one more foe per rank.',2,(s,r)=>{s.pierce+=r}),T2('hu_crit','Cold Aim','+8% critical chance per rank.',3,(s,r)=>{s.crit+=.08*r}),T2('hu_shatter','Shatter Shot','Critical hits make foes bleed.',1,(s,r)=>{s.critBleed=1})]},
 {n:'Wild',c:'#c8d8e8',s:[T2('hu_fleet','Snow Runner','+8% run speed per rank.',2,(s,r)=>{s.spd*=1+.08*r}),T2('hu_evade','Drift','Roll recharges 20% faster per rank.',2,(s,r)=>{s.rollCd*=1-.2*r}),T2('hu_vit','Thick Furs','+12 maximum health per rank.',3,(s,r)=>{s.hp+=12*r}),T2('hu_pack','Pack Hunter','Each kill gives +40% run speed for 3 seconds.',1,(s,r)=>{s.rush=1})]},
 {n:'Storm',c:'#7fb0ff',s:[T2('hu_more','Hail','Arrow Storm fires 2 more arrows per rank.',2,(s,r)=>{s.arrows=(s.arrows||0)+2*r}),T2('hu_quick','Gale','Arrow Storm recharges 20% faster per rank.',2,(s,r)=>{s.spCd*=1-.2*r}),T2('hu_bite','Frostbite','Arrow Storm deals 25% more damage per rank.',3,(s,r)=>{s.spDmg+=.25*r}),T2('hu_venom','Wolfsbane','All arrows poison foes over time.',1,(s,r)=>{s.poison=Math.max(s.poison||0,1)})]}];
TREE.necro=[
 {n:'Soul',c:'#7dff9a',s:[T2('ne_dark','Dark Arts','+15% damage per rank.',3,(s,r)=>{s.dmg+=.15*r}),T2('ne_reap','Reaper','Soul bolt blasts are 30% wider per rank.',2,(s,r)=>{s.radius+=.3*r}),T2('ne_rot','Rot','Your hits poison foes.',1,(s,r)=>{s.poison=Math.max(s.poison||0,1)}),T2('ne_doom','Doom','+60% damage to foes under 30% health.',1,(s,r)=>{s.exec=1})]},
 {n:'Grave',c:'#a08ac8',s:[T2('ne_bone','Bone Ward','+2 armour per rank.',3,(s,r)=>{s.armor+=2*r}),T2('ne_vit','Undying','+12 maximum health per rank.',3,(s,r)=>{s.hp+=12*r}),T2('ne_lich','Lich Step','Your roll becomes a long teleport.',1,(s,r)=>{s.blink=1}),T2('ne_grave','Grave Pact','Once per floor, a killing blow leaves you at 1 health.',1,(s,r)=>{s.sw=Math.max(s.sw||0,1)})]},
 {n:'Nova',c:'#3aff7a',s:[T2('ne_nova','Soul Storm','+25% Soul Nova damage per rank.',3,(s,r)=>{s.spDmg+=.25*r}),T2('ne_quick','Hunger','Soul Nova recharges 20% faster per rank.',2,(s,r)=>{s.spCd*=1-.2*r}),T2('ne_drain','Drain','Every kill heals 2 more per rank.',2,(s,r)=>{s.life+=2*r}),T2('ne_crit','Death Mark','+8% critical chance per rank.',2,(s,r)=>{s.crit+=.08*r})]}];
const T2AP={};for(const k of Object.keys(NEWHEROES))for(const br of TREE[k])for(const n of br.s)T2AP[n.id]=n.ap;
{const _st=stats;stats=function(p){const s=_st(p);if(p&&NEWHEROES[p.cls]){const R=p.ranks||{};for(const id in R)if(T2AP[id]&&R[id]>0)T2AP[id](s,R[id]);s.hp=Math.max(20,s.hp)}return s}}

/* boons of their own: one Rare and one Legendary each */
const NEWHCARDS=[
 {id:'pa_light',n:'Light of Dawn',t:'class',c:'paladin',r:'r',d:'A parry heals you for 8% of your health.'},
 {id:'pa_avatar',n:'Avatar',t:'class',c:'paladin',r:'l',d:'+25% damage, +40 maximum health and +3 armour.',st:s=>{s.dmg+=.25;s.hp+=40;s.armor+=3}},
 {id:'hu_wolf',n:'Wolf Pack',t:'class',c:'huntress',r:'r',d:'Your arrows chill foes twice as often, and +10% damage.',st:s=>{s.dmg+=.1}},
 {id:'hu_moon',n:'Moonshot',t:'class',c:'huntress',r:'l',d:'+20% critical chance, +20% damage, and arrows pierce 2 more foes.',st:s=>{s.crit+=.2;s.dmg+=.2;s.pierce+=2}},
 {id:'ne_army',n:'Soul Harvest',t:'class',c:'necro',r:'r',d:'Every kill heals 4 more.',st:s=>{s.life+=4}},
 {id:'ne_lichking',n:'Lich King',t:'class',c:'necro',r:'l',d:'+30% damage, and Soul Nova recharges 40% faster.',st:s=>{s.dmg+=.3;s.spCd*=.6}}];
CARDS.push(...NEWHCARDS);for(const c of NEWHCARDS)CARD[c.id]=c;
{const _dp=doParry;doParry=function(fromX){const r=_dp(fromX);if(pl&&hasCard('pa_light')){pl.hp=Math.min(pl.max,pl.hp+Math.ceil(pl.max*.08));hudKey=''}return r}}
{const _de=damageEnemy;damageEnemy=function(e,d,dir,kb,o={}){const p=pl,r=_de(e,d,dir,kb,o);
  if(p&&hasCard('hu_wolf')&&o.ranged&&!o.dot&&!e.dead&&r!=='blocked'&&Math.random()<.3)addStatus(e,'chill',1);return r}}

/* camp: a card for each new hero (the first five were made when the page loaded) */
for(const[k]of Object.entries(NEWHEROES)){const i=Object.keys(CLS).indexOf(k),c=CLS[k],b=document.createElement('button');b.className='card';
  const cvs=document.createElement('canvas');cvs.width=300;cvs.height=300;
  const nm=document.createElement('b');nm.textContent=c.name;const ds=document.createElement('span');ds.textContent=c.desc;
  const sm=document.createElement('small');sm.textContent=`Health ${c.hp}. Special: ${c.special}`;
  b.dataset.k=k;b.append(cvs,nm,ds,sm);b.onclick=()=>{selCls=k;buildHub()};$('cards').append(b);
  prev.push({k,g:cvs.getContext('2d'),pe:{cls:k,x:0,y:0,face:1,state:'normal',t:0,onGround:true,vx:0,vy:0,run:0,runP:0,land:0,jsq:0,cape:mkChain(7,0,-18,3.1),plume:mkChain(4,0,-30,2.3)}})}
// a save from before these heroes keeps its lock, but a new save can choose them
for(const k of Object.keys(NEWHEROES))if(save.cls[k]&&!save.cls[k].cls)save.cls[k].cls=k;

/* the Paladin carries a mace, not a sword: a wooden haft and a flanged head in the colours of each upgrade */
function mace(g,st){const len=(st?st.len:16)-2,c=st?st.c:['#ffffff','#dfe5ee','#8f99aa'];
  g.fillStyle=C('#5a3c28');g.fillRect(-.75,-3.4,1.5,len);el(g,0,-3.9,1.1,1.1);shape(g,C(st?st.gd:'#a8843e'),.8);
  if(st&&st.glow&&!TINT){g.globalCompositeOperation='lighter';const gr=g.createRadialGradient(0,len-1,0,0,len-1,6);gr.addColorStop(0,`rgba(${st.glow},${.35+Math.sin(tk*.15)*.1})`);gr.addColorStop(1,`rgba(${st.glow},0)`);g.fillStyle=gr;g.fillRect(-6,len-7,12,12);g.globalCompositeOperation='source-over'}
  for(const a of[-1,1]){g.beginPath();g.moveTo(a*1.4,len-4.2);g.lineTo(a*3.6,len-1.4);g.lineTo(a*1.4,len+1.4);g.closePath();shape(g,lg(g,-3,0,3,0,...c),.7)}
  el(g,0,len-1.4,2.3,3);shape(g,lg(g,-2.3,0,2.3,0,...c),.9);
  g.beginPath();g.moveTo(-.9,len+1.4);g.lineTo(0,len+3.4);g.lineTo(.9,len+1.4);g.closePath();shape(g,lg(g,-1,0,1,0,...c),.6)}
{const R=RIG.paladin,_w=R.wpn;R.wpn=function(g,J,P){if(ALTD&&AW[ALTD]&&AW[ALTD].hero==='paladin')return _w.call(this,g,J,P);inW(g,J.hF,P.wpn,()=>mace(g,SWT[WT]))}}

/* soul-green effects for the Necromancer: his sparks, blasts, rings and cast flashes */
const soulC=c=>{const f=NEWHEROES.necro.pal;if(typeof c!=='string')return c;if(c[0]==='#'){const k='soul'+c;let v=PALC.get(k);if(!v){v=f(c);PALC.set(k,v)}return v}
  if(/^\d+,\d+,\d+$/.test(c)){const h=soulC('#'+c.split(',').map(v=>(+v).toString(16).padStart(2,'0')).join('')),n=parseInt(h.slice(1),16);return(n>>16&255)+','+(n>>8&255)+','+(n&255)}return c};
{const _b=burst;burst=function(x,y,c,...r){return _b(x,y,SOULFX?soulC(c):c,...r)}}
{const _m=muzzle;muzzle=function(x,y,a,c,big){return _m(x,y,a,SOULFX?soulC(c):c,big)}}
{const _ex=explode;explode=function(...a){const n=rings.length,r=_ex(...a);if(SOULFX)for(let i=n;i<rings.length;i++)rings[i].c=soulC(rings[i].c);return r}}
{const _up=updatePlayer;updatePlayer=function(){const was=SOULFX;SOULFX=!!(pl&&pl.cls==='necro');try{return _up()}finally{SOULFX=was}}}
