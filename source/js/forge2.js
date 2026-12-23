/* Deepdelve: a bigger Forge (players asked for more, and higher caps).
   - Weapons go to 10 levels for every hero (four new weapons each, with new glowing looks).
   - Armour goes to 9 levels, the flask belt to 8 flasks.
   - Five new upgrades for every hero: Whetstone, Swift Boots, Lucky Charm, Amulet of Fortune, Heart of Oak (save.forge). */
const MOREWEPS={
 knight:['Voidsteel blade','Bloodforged blade','Emerald greatblade','Sunsteel blade'],
 ranger:['Voidstring bow','Bloodwood bow','Emerald longbow','Sunsteel bow'],
 pyro:['Void staff','Bloodfire staff','Emerald staff','Staff of the Sun'],
 rogue:['Void daggers','Bloodletters','Emerald fangs','Sunsteel daggers'],
 cave:['Void rock','Blood club','Emerald boulder','Sun rock'],
 paladin:['Void hammer','Bloodforged hammer','Emerald maul','Hammer of the Sun'],
 huntress:['Void bow','Bloodmoon bow','Emerald bow','Bow of the Dawn'],
 necro:['Void staff','Staff of Blood','Emerald skull staff','Staff of the Black Sun']};
for(const[k,L]of Object.entries(MOREWEPS))if(CLS[k]&&CLS[k].weps.length===6)CLS[k].weps.push(...L);
WDMG.push(36,48,62,80);WPRICE.push(1050,1450,1950,2600);
ARM.push({n:'Runed plate',a:8,hp:60,c:900},{n:'Dragonscale mail',a:10,hp:75,c:1300},{n:'Starforged plate',a:12,hp:90,c:1800},{n:'Armour of the First King',a:15,hp:110,c:2500});
BELT.push(700,1200,1800);
// the new weapon levels look new: the finest look of each hero, with a void, blood, emerald or sun glow
{const TH=[{glow:'170,110,255',hue:270},{glow:'255,60,70',hue:355},{glow:'80,255,140',hue:140},{glow:'255,220,120',hue:45}];
 const tint=(c,h)=>{if(typeof c!=='string'||c[0]!=='#')return c;const[,s,l]=hx2hsl(c);return hsl2hx(h,Math.max(.35,s),l)};
 for(const A of[SWT,BWT,OWT,typeof DWT!=='undefined'?DWT:null,typeof CWT!=='undefined'?CWT:null]){if(!A||A.length!==6)continue;const top=A[5];
   TH.forEach((t,i)=>{const o=JSON.parse(JSON.stringify(top));for(const k in o){if(Array.isArray(o[k]))o[k]=o[k].map(c=>tint(c,t.hue));else if(typeof o[k]==='string'&&o[k][0]==='#'&&k!=='wood'&&k!=='wd')o[k]=tint(o[k],t.hue)}
     if('glow'in top||A===SWT||A===DWT||A===OWT)o.glow=t.glow;if(A===BWT){o.wd=['#7a56c0','#a82c3a','#2fa35c','#ffc83a'][i];o.tip=['#e4d4ff','#ffc0c0','#d0ffe0','#ffffff'][i];o.str='rgba('+t.glow+',1)'}if('rune'in top)o.rune='rgba('+t.glow+',1)';if('edge'in top)o.edge='rgba('+t.glow+',.95)';
     if(typeof o.len==='number')o.len+=.5*(i+1);if(typeof o.r==='number')o.r+=.15*(i+1);if(typeof o.s==='number')o.s+=.2*(i+1);A.push(o)})}}
// ...in their own colours, not turned by a hero's colour rule: the Necromancer's last four staffs were all the same green, the Huntress's bows all white
for(const k of['paladin','huntress','necro']){const R=RIG[k],_w=R&&R.wpn;if(_w)R.wpn=function(g,J,P){if(WT<6||!PALF||ALTD)return _w.call(this,g,J,P);const f=PALF;PALF=null;try{return _w.call(this,g,J,P)}finally{PALF=f}}}

/* the five new upgrades */
const FORGE2=[
 {id:'edge',t:'Whetstone',n:l=>`+${5*l}% damage`,d:'+5% damage per level. All heroes.',p:[200,400,700,1100,1600],ap:(s,l)=>{s.dmg+=.05*l}},
 {id:'boots',t:'Swift Boots',n:l=>`+${4*l}% run speed`,d:'+4% run speed per level. All heroes.',p:[250,550,950],ap:(s,l)=>{s.spd*=1+.04*l}},
 {id:'luck',t:'Lucky Charm',n:l=>`+${3*l}% critical chance`,d:'+3% critical chance per level. All heroes.',p:[300,600,1000,1500],ap:(s,l)=>{s.crit+=.03*l}},
 {id:'fortune',t:'Amulet of Fortune',n:l=>`+${10*l}% gold`,d:'Foes drop 10% more gold per level. All heroes.',p:[200,450,800,1300],ap:(s,l)=>{s.goldX=(s.goldX||1)*(1+.1*l)}},
 {id:'oak',t:'Heart of Oak',n:l=>`+${10*l} maximum health`,d:'+10 maximum health per level. All heroes.',p:[150,350,600,950,1400],ap:(s,l)=>{s.hp+=10*l}}];
const fLvl=id=>{const s=ownSave();return(s&&s.forge&&s.forge[id])||0};
{const _st=stats;stats=function(p){const s=_st(p);if(typeof duelOn==='function'&&duelOn())return s;for(const f of FORGE2){const l=fLvl(f.id);if(l>0)f.ap(s,l)}s.hp=Math.max(20,s.hp);return s}}
{const _bh=buildHub;buildHub=function(){const r=_bh.apply(this,arguments);try{
  const shop=document.querySelector('#ov .shop');if(!shop||shop.querySelector('.ware.f2'))return r;
  for(const f of FORGE2){const l=fLvl(f.id),max=f.p.length,d=document.createElement('div');d.className='ware f2';
    const s=document.createElement('small');s.textContent=f.t;const n=document.createElement('b');const ds=document.createElement('span');const b=document.createElement('button');b.className='go';
    if(l>=max){n.textContent=f.n(l)+', the most there is';ds.textContent='The finest there is.';b.textContent='Owned';b.disabled=true}
    else{n.textContent=f.n(l+1)+', level '+(l+1)+' of '+max;ds.textContent=(save.lock?f.d.replace(' All heroes.',''):f.d)+(l?' Now: '+f.n(l)+'.':'');const pr=f.p[l];b.textContent=nf(pr)+' gold';if(save.gold<pr)b.title='You need '+nf(pr-save.gold)+' more gold';b.disabled=save.gold<pr;
      b.onclick=()=>{if(save.gold<pr||fLvl(f.id)!==l)return;save.gold-=pr;save.forge=save.forge||{};save.forge[f.id]=l+1;saveGame();sfx('level');buildHub();toast(f.t,f.n(l+1))}}
    d.append(s,n,ds,b);shop.append(d)}
  const lead=document.querySelector('#ov .plead');if(lead&&!/upgrades/.test(lead.textContent))lead.textContent=[...shop.querySelectorAll('button')].every(b=>b.textContent==='Owned')?'Everything in the Forge is yours. Gold still hires and trains recruits in the Barracks.':'What you buy here is yours for good, in every run.'+(save.lock?'':' Weapons are for this hero; armour, flasks and the other upgrades are shared.');
 }catch(e){}return r}}
