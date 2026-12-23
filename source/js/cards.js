/* Deepdelve: Modifier cards. After each boss, before the next floor, pick 1 of 3.
   Boons are plain upgrades, pacts trade something away, class cards only appear for that hero. */
const CARDS=[
 {id:'glass',n:'Glass Cannon',t:'pact',d:'+35% damage. −25 maximum health.',st:s=>{s.dmg+=.35;s.hp-=25}},
 {id:'swift',n:'Quicksilver',t:'pact',d:'+30% run speed. −20 maximum health.',st:s=>{s.spd*=1.3;s.hp-=20}},
 {id:'iron',n:'Ironhide',t:'pact',d:'+3 armour. −10% run speed.',st:s=>{s.armor+=3;s.spd*=.9}},
 {id:'vamp',n:'Leech',t:'pact',d:'Every kill heals 4. −10 maximum health.',st:s=>{s.life+=4;s.hp-=10}},
 {id:'curse',n:'Cursed Gold',t:'pact',d:'Foes drop twice the gold. You take 25% more damage.',st:s=>{s.goldX*=2;s.taken*=1.25}},
 {id:'greed',n:'Greed',t:'pact',d:'Foes drop 50% more gold but have 15% more health.',st:s=>{s.goldX*=1.5;s.foeHp*=1.15}},
 {id:'bombs',n:'Powder Kegs',t:'boon',d:'Slain foes drop a lit keg that bursts a moment later, hurting other foes.',st:s=>{s.bombs=1}},
 {id:'thorns',n:'Thorned Mail',t:'boon',d:'Foes that strike you take damage back.',st:s=>{s.thorns=1}},
 {id:'rush',n:'Bloodrush',t:'boon',d:'Each kill gives +40% run speed for 3 seconds.',st:s=>{s.rush=1}},
 {id:'exec',n:'Executioner',t:'boon',d:'+60% damage to foes under 30% health.',st:s=>{s.exec=1}},
 {id:'crit',n:'Keen Eye',t:'boon',d:'+15% critical chance.',st:s=>{s.crit+=.15}},
 {id:'flow',n:'Arcane Flow',t:'pact',d:'Your special recharges 35% faster. −15% damage.',st:s=>{s.spCd*=.65;s.dmg-=.15}},
 {id:'second',n:'Last Stand',t:'boon',d:'Once per floor, a killing blow leaves you at 1 health.',st:s=>{s.sw=1}},
 {id:'flask',n:'Deep Pockets',t:'boon',d:'Carry one more flask, and refill one now.',once:p=>{p.potMax++;p.pot++}},
 {id:'kwall',n:'Shield Wall',t:'class',c:'knight',d:'Your parry window is twice as long.',st:s=>{s.parryX=2}},
 {id:'kstorm',n:'Bladestorm',t:'class',c:'knight',d:'+50% Whirlwind damage and it recharges 20% faster.',st:s=>{s.spDmg+=.5;s.spCd*=.8}},
 {id:'rbodkin',n:'Bodkin Points',t:'class',c:'ranger',d:'Arrows pierce 2 more foes.',st:s=>{s.pierce+=2}},
 {id:'rmark',n:"Hunter's Rain",t:'class',c:'ranger',d:'Volley fires 4 more arrows.',st:s=>{s.arrows+=4}},
 {id:'pwild',n:'Wildfire',t:'class',c:'pyro',d:'Fire blasts are 40% wider.',st:s=>{s.radius+=.4}},
 {id:'psear',n:'Searing',t:'class',c:'pyro',d:'All your fire sets foes burning, and +20% damage.',st:s=>{s.burn=1;s.dmg+=.2}}
];
const CARD=Object.fromEntries(CARDS.map(c=>[c.id,c]));
function applyCards(s,p){s.goldX=1;s.taken=1;s.foeHp=1;s.parryX=1;for(const id of p.cards||[])CARD[id]?.st?.(s,p)}
/* can this hero use it? c: only that hero; no: hero families it would do nothing for (a melee boon for an archer, burning for a fire mage) */
const cardFits=c=>(!c.c||c.c===pl.cls)&&!(c.no&&c.no.includes(fam(pl)));
const hasCard=id=>!!(pl&&pl.cards&&pl.cards.includes(id));

/* ---------- card effects that happen during play ---------- */
function cardOnKill(e){
  const p=pl;if(!p||!p.st)return;
  if(p.st.rush){p.rush=180;if(!(p.rushT>tk)){p.rushT=tk+60;burst(p.x+5,p.y+p.h,'#c9a24a',6,{sp:1.2,up:.6,life:16})}}
  if(p.st.bombs&&!ET[e.k].isBoss)fx2.push({k:'keg',x:e.x+e.w/2,y:e.y+e.h-5,vy:-2,t:0});
}
function cardOnHurt(fromX){
  const p=pl;if(!p.st.thorns)return;let e=null,bd=50;
  for(const q of enemies)if(!q.dead&&!q.hide){const d=Math.abs(q.x+q.w/2-fromX)+Math.abs(q.x+q.w/2-(p.x+5))*.5;if(d<bd){bd=d;e=q}}
  if(e){damageEnemy(e,6+depth*3,Math.sign(e.x+e.w/2-(p.x+5))||1,1.5,{small:1});burst(e.x+e.w/2,e.y+e.h/2,'#c9c2b2',6,{sp:2,streak:1,glow:1,life:10})}
}
function cardOnFloor(){
  const m=pl.st.foeHp||1;if(m!==1)for(const e of enemies)if(!ET[e.k].isBoss){e.max=Math.round(e.max*m);e.hp=e.max}
}
function updKeg(a){
  a.vy=Math.min(a.vy+.3,5);const ny=a.y+a.vy;if(!standable(Math.floor(a.x/TS),Math.floor((ny+5)/TS)))a.y=ny;else a.vy=0;
  if(tk%3===0)parts.push({x:a.x+1,y:a.y-5,vx:rf(-.2,.2),vy:-.6,g:0,life:12,max:12,c:'#ffd27a',s:.7,glow:1,fric:1});
  if(a.t>=55){a.dead=1;sfx('boom',a.x);explode(a.x,a.y,30,Math.round(baseDmg()*1.2),2.4,false);burst(a.x,a.y,'#ff9a4a',20,{sp:2.6,glow:1,life:24})}
}
function drawKeg(g,a){
  g.save();g.translate(a.x,a.y);el(g,0,0,3.2,4);shape(g,lg(g,-3,0,3,0,'#4a3018','#7a5430','#4a3018'),1);
  g.fillStyle='#2a2622';g.fillRect(-3.2,-2.2,6.4,.8);g.fillRect(-3.2,1.4,6.4,.8);
  g.strokeStyle='#c9c2b2';g.lineWidth=.5;g.beginPath();g.moveTo(0,-4);g.quadraticCurveTo(1.6,-6,1,-7);g.stroke();
  if((a.t>>(a.t>38?1:2))%2){g.globalCompositeOperation='lighter';g.fillStyle='rgba(255,200,100,.9)';g.beginPath();g.arc(1,-7,1.2,0,6.283);g.fill();g.globalCompositeOperation='source-over'}
  g.restore();
}

/* ---------- the pick screen ---------- */
let picking=null;
function drawCardOffer(){
  const own=new Set(pl.cards),pool=CARDS.filter(c=>!own.has(c.id)&&cardFits(c));
  const cls=pool.filter(c=>c.c),gen=pool.filter(c=>!c.c),out=[];
  if(cls.length&&Math.random()<.6)out.push(pick(cls));
  while(out.length<3&&out.length<pool.length){const c=pick(Math.random()<.2&&cls.length?cls:gen.length?gen:cls);if(!out.includes(c))out.push(c)}
  return out.sort(()=>Math.random()-.5);
}
function showCards(done){
  const offer=seeded('cards'+depth,drawCardOffer);if(!offer.length){done();return}
  picking={offer,done};const el=$('pick'),box=document.createElement('div');box.className='pbox cpick';
  const h=document.createElement('h2');h.textContent='Choose a boon';const sub=document.createElement('p');sub.className='psub';sub.textContent=`Before floor ${depth}, ${FLOORS[depth-1]}. ${offer.some(c=>c.t==='pact')?'Your hero keeps boons for later runs; a pact ends with this run.':'Your hero keeps it for later runs.'}`;
  const row=document.createElement('div');row.className='crow';
  offer.forEach((c,i)=>{const b=document.createElement('button');b.className='mcard '+c.t;b.style.setProperty('--d',i*.08+'s');
    const tag=document.createElement('span');tag.className='ctag';tag.textContent=c.t==='class'?CLS[c.c].name:c.t==='pact'?'Pact':'Boon';
    const sig=document.createElement('span');sig.className='csig';sig.textContent=['I','II','III'][i];
    const n=document.createElement('b');n.textContent=c.n;const d=document.createElement('span');d.className='cdesc';d.textContent=c.d;
    const k=document.createElement('span');k.className='ckey';live(k,()=>pickKey(i));
    b.append(tag,sig,n,d,k);b.onclick=()=>takeCard(i);row.append(b)});
  box.append(h,sub,row);el.replaceChildren(box);el.hidden=false;sfx('pickup');
  if(inputMode==='pad')row.querySelector('button')?.focus();
}
function takeCard(i){
  if(!picking)return;const c=picking.offer[i],done=picking.done;picking=null;
  pl.cards.push(c.id);c.once?.(pl);restat();sfx('level');$('pick').hidden=true;
  done();setTimeout(()=>toast(c.n,c.d),400);
}
addEventListener('keydown',e=>{if(!picking||setOpen)return;const i=['1','2','3'].indexOf(e.key);if(i>=0&&i<picking.offer.length){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat&&!pickHush())takeCard(i)}},true);

/* ---------- chosen cards on the pause screen ---------- */
function pauseExtras(){
  if(!pl||!pl.cards||!pl.cards.length)return[];
  const w=document.createElement('div');w.className='pcards';const h=document.createElement('h3');h.textContent='Boons this run';
  const row=document.createElement('div');row.className='pchips';
  for(const id of pl.cards){const c=CARD[id];const s=document.createElement('span');s.className='pchip '+c.t;s.title=c.d;const b=document.createElement('b');b.textContent=c.n;const d=document.createElement('i');d.textContent=c.d;s.append(b,d);row.append(s)}
  w.append(h,row);return[w];
}
