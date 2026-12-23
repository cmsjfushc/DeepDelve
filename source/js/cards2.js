/* Deepdelve: combat cards that use the new systems, and card rarity (common, rare, legendary). */
const RAR={c:{n:'Common',w:70},r:{n:'Rare',w:25},l:{n:'Legendary',w:8}};
const NEWCARDS=[
 {id:'emberstep',n:'Ember Step',t:'boon',r:'r',d:'A perfect dodge bursts into flame, setting nearby foes burning.'},
 {id:'breath',n:'Second Breath',t:'boon',r:'c',d:'A perfect dodge heals 10% of your health.'},
 {id:'kindling',n:'Kindling',t:'boon',r:'c',no:['pyro'],d:'Staggered foes catch fire.'},
 {id:'crush',n:'Crushing Blows',t:'boon',r:'r',d:'Breaking a foe\'s poise sends out a shockwave that hurts and unsettles foes nearby.'},
 {id:'skyfall',n:'Skyfall',t:'boon',r:'c',d:'Every pogo bounce resets your dodge roll.'},
 {id:'reaper',n:'Reaping Blow',t:'boon',r:'r',d:'Killing a foe with a critical hit or a finisher blasts the foes around it.'},
 {id:'veins',n:'Open Veins',t:'boon',r:'r',d:'Your hits have a 25% chance to make foes bleed. When bleed bursts, it spreads to foes nearby.',hit:['bleed',.25,1]},
 {id:'plague',n:'Plague Bearer',t:'boon',r:'c',d:'Your hits have a 15% chance to poison. Foes that die poisoned spread it to foes nearby.',hit:['poison',.15,1]},
 {id:'rime',n:'Rime Edge',t:'boon',r:'c',no:['ranger','pyro'],d:'Your melee hits chill. Three chills freeze a foe; hit it hard to shatter it.',st:s=>{s.rime=1}},
 {id:'firebrand',n:'Firebrand',t:'boon',r:'r',no:['pyro'],d:'Your finishers and heavy attacks set foes burning.',st:s=>{s.burnAll=1}},
 {id:'cinderpath',n:'Cinderpath',t:'boon',r:'l',d:'Your dodge roll leaves a trail of fire behind you.'},
 {id:'rhythm',n:'Rhythm of Steel',t:'boon',r:'l',d:'Every third hit you land is a free finisher.'},
 {id:'kbulwark',n:'Riposte',t:'class',c:'knight',r:'r',d:'A parry makes your next swing a finisher that deals 50% more damage.'},
 {id:'rvenom',n:'Venom Draw',t:'class',c:'ranger',r:'c',d:'A fully drawn arrow poisons as much as it can in one hit, and poison stacks up to 4 times, not 3.',st:s=>{s.poisonX=1}},
 {id:'pfrost',n:'Frostfire',t:'class',c:'pyro',r:'l',d:'Your fire also chills. Burning, chilled foes scald.',st:s=>{s.frostfire=1}},
 {id:'rshadow',n:'Night Blade',t:'class',c:'rogue',r:'r',d:'A backstab on a bleeding foe bursts its bleed at once.'}
];
CARDS.push(...NEWCARDS);for(const c of NEWCARDS)CARD[c.id]=c;
/* reworks: Searing was redundant now that the Pyromancer always burns; Keen Eye was a plain number */
Object.assign(CARD.psear,{d:'Burn stacks one higher, and +15% damage.',st:s=>{s.burnX=1;s.dmg+=.15}});
Object.assign(CARD.crit,{d:'+10% critical chance. Critical hits make foes bleed.',st:s=>{s.crit+=.1;s.critBleed=1}});
Object.assign(CARD.glass,{d:'+30% damage. −25 maximum health.',st:s=>{s.dmg+=.3;s.hp-=25}});
for(const c of CARDS)c.r=c.r||({glass:'r',curse:'r',bombs:'r',second:'r',kstorm:'r',rmark:'r',psear:'r',exec:'r'}[c.id]||'c');

/* offers weighted by rarity, at most one legendary */
drawCardOffer=function(){
  const own=new Set(pl.cards),pool=CARDS.filter(c=>!own.has(c.id)&&cardFits(c)),out=[];
  const wt=c=>RAR[c.r].w*(c.c?1.6:1);
  while(out.length<3){const L=pool.filter(c=>!out.includes(c)&&!(c.r==='l'&&out.some(o=>o.r==='l')));if(!L.length)break;
    let tot=L.reduce((a,c)=>a+wt(c),0),x=Math.random()*tot;for(const c of L){x-=wt(c);if(x<=0){out.push(c);break}}}
  return out};
{const _sc=showCards;showCards=function(done){_sc(done);if(!picking)return;
  $('pick').querySelectorAll('button.mcard').forEach((b,i)=>{const c=picking.offer[i];if(!c)return;b.classList.add('rar-'+c.r);
    const t=b.querySelector('.ctag');if(t)t.textContent=RAR[c.r].n+' '+(c.t==='pact'?'pact':c.t==='class'?CLS[c.c].name+' boon':'boon')});
  if(picking.offer.some(c=>c.r==='l'))sfx('legend')}}

/* ---------- hooks ---------- */
const nearFoes=(x,y,R,skip)=>enemies.filter(q=>q!==skip&&!q.dead&&!q.hide&&!q.sleep&&Math.hypot(q.x+q.w/2-x,q.y+q.h/2-y)<R+q.w/2);
function cardOnPerfect(p){const x=p.x+5,y=p.y+12;
  if(hasCard('emberstep')){burst(x,y,'#ffb04a',26,{sp:2.8,glow:1,life:26,g:-.03});rings.push({x,y,r:44,t:0,c:'255,150,60'});for(const e of nearFoes(x,y,44))addStatus(e,'burn',2)}
  if(hasCard('breath')){const h=Math.ceil(p.max*.1);p.hp=Math.min(p.max,p.hp+h);num(x,p.y-24,'+'+h,'#7dff8a',.9)}}
function cardOnStagger(e){const x=e.x+e.w/2,y=e.y+e.h/2;
  if(hasCard('kindling'))addStatus(e,'burn',2);
  if(hasCard('crush')){rings.push({x,y,r:50,t:0,c:'230,220,200'});doShake(5);sfx('cleave',x);
    for(const q of nearFoes(x,y,50,e)){damageEnemy(q,Math.round(baseDmg()*1.5),Math.sign(q.x-e.x)||1,3,{big:1,env:1});if(!q.dead&&q.pmax){q.poise-=q.pmax*.5;q.pT=0}}}}
function cardOnPogo(x,y){if(hasCard('skyfall')&&pl.rcd>0){pl.rcd=0;num(pl.x+5,pl.y-14,'Roll ready','#bfe8ff',.8)}}
function cardOnBleed(e){if(!hasCard('veins'))return;const x=e.x+e.w/2,y=e.y+e.h/2;for(const q of nearFoes(x,y,46,e)){addStatus(q,'bleed',2);burst(q.x+q.w/2,q.y+q.h/2,'#b3192c',6,{sp:2,streak:1,life:14})}}
{const _dp=doParry;doParry=function(fromX){const r=_dp(fromX);if(hasCard('kbulwark')){pl.nextFin=1;num(pl.x+5,pl.y-22,'Riposte ready','#ffd890',.8)}return r}}
let rhythmN=0;
{const _de=damageEnemy;damageEnemy=function(e,d,dir,kb,o={}){
  const p=pl,mine=p&&!o.dot&&!o.env&&!e.dead;
  if(mine){
    if(p.nextFin&&!o.ranged){p.nextFin=0;o={...o,fin:1,big:1};d=Math.round(d*1.5)}
    if(hasCard('rhythm')&&++rhythmN%3===0){o={...o,fin:1,big:1};d=Math.round(d*1.6);num(e.x+e.w/2,e.y-20,'III','#ffd890',.8)}}
  const bleeding=!!(e.sts&&e.sts.bleed),alive=!e.dead;
  const r=_de(e,d,dir,kb,o);if(!mine||r==='blocked')return r;
  if(p.st.critBleed&&o.crit&&!e.dead)addStatus(e,'bleed',1);
  if(hasCard('rvenom')&&o.ranged&&o.heavy&&!e.dead)addStatus(e,'poison',4);
  if(p.st.frostfire&&fam(p)==='pyro'&&!e.dead&&Math.random()<.35)addStatus(e,'chill',1);
  if(hasCard('rshadow')&&o.back&&bleeding&&!e.dead&&e.sts&&e.sts.bleed){delete e.sts.bleed;bleedBurst(e)}
  if(alive&&e.dead&&hasCard('reaper')&&(o.crit||o.fin)){const x=e.x+e.w/2,y=e.y+e.h/2;rings.push({x,y,r:40,t:0,c:'255,236,190'});burst(x,y,'#fff3c0',16,{sp:3,glow:1,life:16,streak:1});
    for(const q of nearFoes(x,y,40,e))damageEnemy(q,Math.round(baseDmg()*1.2),Math.sign(q.x-e.x)||1,3,{big:1,env:1})}
  return r}}
{const _ke=killEnemy;killEnemy=function(e){const pois=!!(e.sts&&e.sts.poison);_ke(e);
  if(e.dead&&pois&&hasCard('plague')){const x=e.x+e.w/2,y=e.y+e.h/2;burst(x,y,'#9adf4a',16,{sp:1.6,glow:1,life:30,g:-.03});for(const q of nearFoes(x,y,44,e))addStatus(q,'poison',2)}}}
/* Cinderpath: a burning trail behind your roll */
let cinders=[];
{const _up=updatePlayer;updatePlayer=function(){const x0=pl&&pl.x;_up();const p=pl;if(!p)return;
  if(hasCard('cinderpath')&&p.state==='roll'&&p.st.blink&&p.onGround&&Math.abs(p.x-x0)>12)for(let x=Math.min(x0,p.x);x<Math.max(x0,p.x);x+=9)cinders.push({x:x+5,y:p.y+p.h,life:150});// a teleport leaves its trail all at once
  if(hasCard('cinderpath')&&p.state==='roll'&&p.onGround&&tk%3===0)cinders.push({x:p.x+5,y:p.y+p.h,life:150});
  for(const c of cinders){c.life--;if(tk%6===0)burst(c.x+rf(-3,3),c.y-1,pick(['#ffb04a','#ff7a2a']),1,{sp:.3,g:-.05,up:.6,glow:1,life:16});
    if(c.life%15===0)for(const e of enemies)if(!e.dead&&!e.hide&&Math.abs(e.x+e.w/2-c.x)<6+e.w/2&&Math.abs(e.y+e.h-c.y)<8){addStatus(e,'burn',1)}}
  cinders=cinders.filter(c=>c.life>0);if(cinders.length>60)cinders.splice(0,cinders.length-60)}}
{const _dc=drawCharge;drawCharge=function(g,px,py){_dc(g,px,py);if(!cinders.length)return;g.save();g.globalCompositeOperation='lighter';
  for(const c of cinders){const a=Math.min(1,c.life/40)*(.5+.2*Math.sin(tk*.3+c.x));const gr=g.createRadialGradient(c.x,c.y,0,c.x,c.y,6);gr.addColorStop(0,`rgba(255,150,60,${a})`);gr.addColorStop(1,'rgba(255,90,30,0)');g.fillStyle=gr;g.fillRect(c.x-6,c.y-6,12,8)}g.restore()}}
{const _sr=startRun;startRun=function(...a){cinders=[];rhythmN=0;return _sr(...a)}}
Object.assign(SFX,{legend(){tn('sine',523,523,.5,.05);tn('sine',659,659,.5,.04,.08);tn('sine',784,784,.6,.05,.16);tn('sine',1046,1046,.7,.04,.24)}});
