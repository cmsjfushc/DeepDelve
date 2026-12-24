/* Deepdelve: your company and the Barracks.
   Recruits are no longer bought in a run. You hire them at camp (Barracks tab); they are yours between runs
   (save.crew), you pick up to two to bring (save.crewSel), they gain levels as you do (never past your own level),
   you can train them with gold, and at level 5 you choose what they become (CCLS). Each class changes how they fight.
   In a run they have names and voices, take orders (Y: Follow, Hold, Charge), and a fallen recruit leaves a banner:
   stand beside it and press H to rally them for about half a hire. */
const CKIND={sell:{n:'Sellsword',d:'Wades in with a sword. Tough.'},bow:{n:'Bowman',d:'Shoots from behind you.'},witch:{n:'Hedge-witch',d:'Throws fire and mends your wounds.'}};
const CCLS={
 guardian:{k:'sell',n:'Guardian',d:'A wall of steel: 60% more health and 25% less damage taken, but softer blows.',hp:1.6,dmg:.8,taken:.75},
 berserker:{k:'sell',n:'Berserker',d:'Hits 50% harder and waits 30% less between swings, but is easier to kill.',dmg:1.5,cd:.7,hp:.85},
 captain:{k:'sell',n:'Captain',d:'Fights well and inspires you: +10% damage to you while they stand.',dmg:1.1,buff:.1},
 sharpshooter:{k:'bow',n:'Sharpshooter',d:'Slow, deadly shots: 70% harder, and arrows pierce a foe.',dmg:1.7,cd:1.35,pierce:1},
 skirmisher:{k:'bow',n:'Skirmisher',d:'Waits 35% less between shots, but each arrow hits a little softer.',dmg:.9,cd:.65},
 warden:{k:'bow',n:'Warden',d:'A hardy archer: 40% more health, 15% less damage taken, +5% damage to you.',hp:1.4,taken:.85,buff:.05},
 pyromancer:{k:'witch',n:'Pyromancer',d:'Hotter flames: 60% harder bolts, but weaker mending.',dmg:1.6,heal:.7},
 cleric:{k:'witch',n:'Cleric',d:'Mends you more than twice as often and much more, but burns less.',dmg:.6,heal:2.3},
 arcanist:{k:'witch',n:'Arcanist',d:'Waits 40% less between spells, and hits a little harder.',dmg:1.1,cd:.6}};
const PROMO=5,CREWMAX=6,CPRICE=[120,260,480,800,1250,1800];
const ORDERS={follow:{n:'Follow',d:'Stay close and fight what comes.',next:'hold'},hold:{n:'Hold',d:'Stay here and guard this spot.',next:'charge'},charge:{n:'Charge',d:'Go and get them. Wider reach.',next:'follow'}};
const CNAMES={sell:['Garrick','Bran','Hild','Osric','Maud','Tomas','Wulf','Edda','Rurik','Sunniva'],bow:['Wren','Alder','Fenn','Isolde','Kit','Rook','Sable','Tamsin','Perrin','Lark'],
  witch:['Morwen','Elspeth','Nettle','Hazel','Brigid','Ysolde','Sorrel','Thessaly','Bryony','Agnes']};
const CSAY={
 sell:{hire:['Steel is ready.','Point me at them.','A fair wage for honest work.'],kill:['Next!','Stay down.','Hah!','That one is done.'],hurt:['Hold on, I am coming!','Stay behind me!'],low:['I cannot take much more!','Still standing... barely.'],boss:['That is a big one.','Shields up. Here we go.'],floor:['Lead on.','Down we go.','Stay sharp.'],rank:['Feeling stronger.','I have earned this.'],rally:['Back already? Fine by me.'],follow:['Right behind you.'],hold:['I will hold here.'],charge:['For gold and glory!']},
 bow:{hire:['I have got your back.','Keep them off me and I will not miss.'],kill:['Clean shot.','One less.','Got him.','Easy.'],hurt:['You are hurt! Hang on!','Duck! I will cover you.'],low:['I am hit! Falling back!','Not like this...'],boss:['Gods, look at it.','Aim for the eyes.'],floor:['Quiet down here.','Watch the dark.'],rank:['My aim is better already.','Steady hands now.'],rally:['That was close.'],follow:['Staying close.'],hold:['I will watch this spot.'],charge:['Open fire!']},
 witch:{hire:['Let us see what burns.','Hmm, you will do.'],kill:['Burn.','Mm, lovely.','Ashes.','Hush now.'],hurt:['Let me mend that!','Breathe. I have you.'],low:['The flame is guttering...','Oh dear, that hurt.'],boss:['Something old is awake.','Oh, that will burn nicely.'],floor:['I smell old magic.','Deeper again.'],rank:['The fire answers me better.','Oh, I like this.'],rally:['Death is a rude interruption.'],follow:['Coming, dear.'],hold:['I shall wait here.'],charge:['Fire everywhere!']}};
let GR=[],lastBark=0,lowSaid=0,bossSaid=null,crewDone=false,lastTot=null;
const cLive=()=>allies.filter(a=>a.state!=='dead'&&!a.snow&&!a.skel&&a.name),cPick=a=>a[Math.floor(Math.random()*a.length)];
const LV=a=>a&&a.cr?a.cr.lv:1,CC=a=>a&&a.cr&&a.cr.cls?CCLS[a.cr.cls]:null,cneed=l=>20+l*15;
const heroCap=()=>{let m=pl&&pl.lvl||1;try{for(const k in save.cls)m=Math.max(m,save.cls[k].lvl||1)}catch(e){}return m};
function allyMul(a){const c=CC(a);return(1+.08*(LV(a)-1))*(c&&c.dmg||1)}
const allyMax=a=>Math.round((HIRE[a.k].hp*((CC(a)&&CC(a).hp)||1)+22*(depth-1))*(1+.08*(LV(a)-1)));
const cTitle=m=>m.cls?CCLS[m.cls].n:CKIND[m.k].n;
function bark(a,type,force){if(!a||!a.name||a.state==='dead')return;if(!force&&tk-lastBark<170)return;const L=CSAY[a.k]&&CSAY[a.k][type];if(!L)return;lastBark=tk;a.bk={t:cPick(L),at:tk}}
function addXp(a,n){const m=a&&a.cr;if(!m||a.state==='dead')return;m.xp+=n;const cap=heroCap(),was=m.lv;let up=0;while(m.lv<cap&&m.xp>=cneed(m.lv)){m.xp-=cneed(m.lv);m.lv++;up++}
  if(m.lv>=cap)m.xp=Math.min(m.xp,cneed(m.lv)-1);
  if(up){a.max=allyMax(a);a.hp=Math.min(a.max,a.hp+Math.round(a.max*.3));toast(a.name+' is now level '+m.lv,'Stronger and tougher');sfx('relic');burst(a.x+5,a.y+8,'#ffe28a',18,{sp:2.2,glow:1,life:30,g:-.03});rings.push({x:a.x+5,y:a.y+13,r:28,t:0,c:'255,226,138'});bark(a,'rank',1);
    if(was<PROMO&&m.lv>=PROMO&&!m.cls)setTimeout(()=>toast(a.name+' is ready for a promotion','Choose a path in the Barracks, back at camp'),1800);saveGame()}}
/* guests (a rescued captive, the Christmas snowman) get a name too; recruits keep theirs */
{const _n=newAlly;newAlly=function(k,x,y,free){const a=_n.apply(this,arguments);if(CNAMES[k]){const used=new Set(allies.map(q=>q.name).concat(GR.map(g=>g.name)));
    const pool=CNAMES[k].filter(n=>!used.has(n));a.name=cPick(pool.length?pool:CNAMES[k]);a.max=allyMax(a);a.hp=a.max;bark(a,'hire',1)}return a}}
function spawnCrew(m,x,y){const a=newAlly(m.k,x,y);a.cr=m;a.name=m.name;a.max=allyMax(a);a.hp=a.max;return a}
/* class traits: attack speed, arrows that pierce, damage taken, and what they add to you */
{const _u=updAlly;updAlly=function(a){curAlly=a;const c=CC(a),n0=proj.length;try{_u(a)}finally{curAlly=null}
  if(c&&c.cd&&a.cd>0){a.cx=(a.cx||0)+(1/c.cd-1);if(a.cx>=1){a.cd--;a.cx-=1}else if(a.cx<=-1){a.cd++;a.cx+=1}}
  if(c&&c.pierce)for(let i=n0;i<proj.length;i++){const q=proj[i];if(q&&q.ally&&q.k==='arrow')q.pierce=(q.pierce||0)+c.pierce}}}
{const _h=hurtAlly;hurtAlly=function(a,d,fx){const was=a.state,c=CC(a);if(c&&c.taken)d*=c.taken;const r=_h.call(this,a,d,fx);
  if(r&&was!=='dead'&&a.state==='dead'&&a.name&&!a.skel&&!a.snow){GR.push({k:a.k,name:a.name,cr:a.cr,x:a.x+5,y:a.y+a.h,d:depth,t:0});toast(a.name+' has fallen',kpress('H')+' beside the banner to rally them'+(a.cr?', or they come back free next run':''))}return r}}
{const _st=stats;stats=function(p){const s=_st(p);if(p===pl&&typeof allies!=='undefined')for(const a of allies){const c=CC(a);if(c&&c.buff&&a.state!=='dead')s.dmg+=c.buff}return s}}
/* they grow with you: whenever you earn xp, your company earns most of it */
const totXp=()=>{let t=0;for(let l=1;l<pl.lvl;l++)t+=need(l);return t+pl.xp};
/* the banner of a fallen recruit */
const nearGrave=()=>{if(!pl)return null;let b=null,bd=1e9;for(const g of GR){const dx=Math.abs(g.x-(pl.x+5)),dy=Math.abs(g.y-(pl.y+pl.h));if(dx<64&&dy<50&&dx<bd){bd=dx;b=g}}return b};
const rallyCost=()=>Math.max(20,Math.round(hireCost()/10)*5);
{hire=function(){const p=pl,g=nearGrave();if(!p||mode!=='play'||p.state==='dead'||bi)return;
  if(!g){if(tk-(hire.t||-999)>240){hire.t=tk;toast('Recruits are hired at camp','Open the Barracks tab before you descend')}return}
  if(cLive().length>=HIRE_MAX){toast('Your company is full','Two at a time');sfx('deny');return}
  const c=rallyCost();if(p.gold<c){toast('Not enough gold','Rallying '+g.name+' costs '+c+' gold');sfx('deny');return}
  p.gold-=c;GR.splice(GR.indexOf(g),1);const a=g.cr?spawnCrew(g.cr,allySpot(),p.y-34):newAlly(g.k,allySpot(),p.y-34);a.vy=1;if(!g.cr)a.name=g.name;a.hp=Math.round(a.max*.6);
  sfx('coin');sfx('bell');toast(g.name+' rallies','Back in the fight. '+c+' gold.');bark(a,'rally',1);hudKey=''}}
/* orders */
function cycleOrder(){const live=cLive();if(!live.length){toast('No company','Hire recruits in the Barracks at camp');return}comOrder=ORDERS[comOrder].next;toast(ORDERS[comOrder].n,ORDERS[comOrder].d);sfx('pick');bark(live[0],comOrder,1)}
ACTIONS.splice(ACTIONS.findIndex(a=>a[0]==='H')+1,0,['Y','Orders for your recruits']);DEFBIND.Y=['y'];applyBinds();
{const _t=tick;tick=function(){const yp=pressed.has('Y')&&!(typeof DUEL!=='undefined'&&DUEL&&DUEL.on);const r=_t();
  if(!pl||titleOn||paused||(typeof shopOpen!=='undefined'&&shopOpen)||mode!=='play')return r;
  const away=(typeof training!=='undefined'&&training)||(typeof DUEL!=='undefined'&&DUEL&&DUEL.on);
  if(away){if(allies.some(a=>a.cr))allies=allies.filter(a=>!a.cr);return r}
  if(!crewDone){crewDone=true;const sel=((save.crew||[]).length?save.crewSel||[]:[]).slice(0,HIRE_MAX);let n=0;
    for(const id of sel){const m=(save.crew||[]).find(q=>q.id===id);if(m&&allies.filter(a=>a.state!=='dead'&&!a.snow&&!a.skel).length<HIRE_MAX){const a=spawnCrew(m,allySpot(),pl.y-34);a.vy=1;n++}}
    if(n&&!save.orderTip){save.orderTip=1;saveGame();setTimeout(()=>{if(pl&&mode==='play')toast('Orders',kpress('Y')+' to tell your company to hold or charge')},3500)}}
  if(yp)cycleOrder();
  const live=cLive();
  const t=totXp();if(lastTot!==null&&t>lastTot)for(const a of live)if(a.cr)addXp(a,Math.max(1,Math.round((t-lastTot)*.7)));lastTot=t;
  if(live.length&&pl.hp<pl.max*.3&&pl.state!=='dead'&&tk-lowSaid>600){lowSaid=tk;const n=live.slice().sort((a,b)=>Math.abs(a.x-pl.x)-Math.abs(b.x-pl.x))[0];bark(n,'hurt')}
  for(const a of live){if(a.hp<a.max*.3){if(!a.lowSaid){a.lowSaid=1;bark(a,'low')}}else if(a.hp>a.max*.6)a.lowSaid=0}
  if(live.length&&boss&&boss.aggro&&bossSaid!==boss&&!boss.dead){bossSaid=boss;bark(cPick(live),'boss',1)}
  return r}}
/* a kill near them: now and then they say something */
{const _k=killEnemy;killEnemy=function(e){const was=e.dead,r=_k.apply(this,arguments);if(!was&&e.dead&&pl&&mode==='play'){const near=cLive().filter(a=>Math.abs(a.x-e.x)<240&&Math.abs(a.y-e.y)<120);if(near.length&&Math.random()<.16)bark(cPick(near),'kill')}return r}}
/* a new floor: the company grows with the foes */
{const _g=genLevel;genLevel=function(){const r=_g.apply(this,arguments);GR=[];bossSaid=null;if(comOrder==='hold')comOrder='follow';// the spot they held is on the floor above
  for(const a of allies)if(a.name&&a.state!=='dead'&&!a.snow&&!a.skel){const f=a.hp/a.max;a.max=allyMax(a);a.hp=Math.min(a.max,Math.max(a.hp,Math.round(a.max*Math.min(1,f+.4))))}
  const live=cLive();if(live.length&&depth>1)setTimeout(()=>{if(mode==='play')bark(cPick(live),'floor')},900);return r}}
{const _s=startRun;startRun=function(...a){GR=[];comOrder='follow';bossSaid=null;lowSaid=0;lastBark=0;crewDone=false;lastTot=null;return _s.apply(this,arguments)}}
/* no mercenary peddler any more: recruits come from the Barracks */
try{const i=WARES3.findIndex(w=>w.k==='x_merc');if(i>=0)WARES3.splice(i,1)}catch(e){}
/* drawing: name and level over the health bar, what they say, an order mark, the banners */
{const _d=drawAlly;drawAlly=function(g,a,al){_d.apply(this,arguments);if(!a.name||a.state==='dead')return;const x=lerp(a.px,a.x,al)+5,y=lerp(a.py,a.y,al)+a.h,hy=y-a.h-7;
  g.save();g.textAlign='center';g.font='600 5.6px "Alegreya Sans",sans-serif';const lab=a.name+(a.cr?' L'+a.cr.lv:''),up=5+7*allies.filter(q=>q.id<a.id&&q.name&&q.state!=='dead'&&Math.abs(q.x-a.x)<44&&Math.abs(q.y-a.y)<12).length;/* two side by side: one name above the other */g.lineWidth=2;g.strokeStyle='rgba(7,5,10,.85)';g.strokeText(lab,x,hy-up);g.fillStyle=CC(a)?'#ffe28a':'#d8e2ff';g.fillText(lab,x,hy-up);
  if(comOrder!=='follow'){g.fillStyle=comOrder==='hold'?'#8ab0e8':'#ff9a7a';g.font='600 5px "Alegreya Sans",sans-serif';g.strokeText(comOrder==='hold'?'Hold':'Charge',x,hy+8.5);g.fillText(comOrder==='hold'?'Hold':'Charge',x,hy+8.5)}
  if(a.bk){const age=tk-a.bk.at,life=Math.min(230,100+a.bk.t.length*4);if(age>life)a.bk=null;else{g.globalAlpha=Math.min(1,age/8,(life-age)/18);g.font='600 6.4px "Alegreya Sans",sans-serif';const w=Math.min(150,g.measureText(a.bk.t).width+10),bx=x-w/2,by=hy-19-up;
    g.fillStyle='rgba(12,10,16,.88)';g.fillRect(bx,by,w,11);g.strokeStyle='rgba(216,176,96,.8)';g.lineWidth=.7;g.strokeRect(bx+.35,by+.35,w-.7,10.3);g.beginPath();g.moveTo(x-2.5,by+11);g.lineTo(x,by+14);g.lineTo(x+2.5,by+11);g.fill();
    g.fillStyle='#f2eadc';g.fillText(a.bk.t,x,by+7.8,w-6)}}
  g.restore()}}
{const _f=drawIntroFx;drawIntroFx=function(g){const r=_f(g);if(GR.length&&pl&&mode==='play'){const near=nearGrave();for(const q of GR){q.t++;const x=q.x,y=q.y,w=Math.sin(q.t*.07)*1.2;if(x<cam.x-30||x>cam.x+VW+30)continue;
    g.save();g.strokeStyle='#5a4a38';g.lineWidth=1.2;g.beginPath();g.moveTo(x,y);g.lineTo(x,y-20);g.stroke();
    const cap=HIRE[q.k]?HIRE[q.k].cape:['#2e4a86','#16264a'];g.fillStyle=cap[0];g.beginPath();g.moveTo(x,y-20);g.lineTo(x+9+w,y-17);g.lineTo(x+7+w,y-12);g.lineTo(x+9+w,y-8);g.lineTo(x,y-9);g.fill();
    g.fillStyle='#8a7a68';g.fillRect(x-4,y-1,8,2);
    g.textAlign='center';g.font='600 5.6px "Alegreya Sans",sans-serif';g.lineWidth=2;g.strokeStyle='rgba(7,5,10,.85)';const lab=q.name+(q.cr?' L'+q.cr.lv:'');g.strokeText(lab,x,y-24);g.fillStyle='#d8c8a0';g.fillText(lab,x,y-24);
    if(q===near){const t=`${kp('H')}: rally for ${rallyCost()} gold`;g.font='600 6px "Alegreya Sans",sans-serif';g.strokeText(t,x,y-31);g.fillStyle='#ffe28a';g.fillText(t,x,y-31)}
    g.restore()}}return r}}
/* the company list in the corner */
{const _r=render;render=function(al){_r(al);if(!pl||(typeof TOV!=='undefined'&&!TOV.hidden&&onTouch())||titleOn||introOn||(typeof atCamp==='function'&&atCamp())||mode!=='play'||$('hud').style.opacity==='0'||$('hud').hidden||(typeof DUEL!=='undefined'&&DUEL&&DUEL.on))return;
  const live=allies.filter(a=>a.name&&a.state!=='dead'&&!a.snow&&!a.skel),bs=typeof beastRows==='function'?beastRows():[];if(!live.length&&!bs.length)return;X.setTransform(1,0,0,1,0,0);X.textAlign='right';let y=(pl.shards?28:18)*K;
  const bar=(q,c)=>{const w=44*K,x0=cv.width-10*K-w;X.fillStyle='rgba(7,5,10,.8)';X.fillRect(x0-1,y+2*K-1,w+2,3.4*K+2);X.fillStyle=c;X.fillRect(x0,y+2*K,w*clamp(q,0,1),3.4*K);y+=11*K};
  for(const b of bs){X.font=`600 ${6.2*K}px Rubik,sans-serif`;X.fillStyle='#ffe0a8';X.fillText(b[0],cv.width-10*K,y);bar(b[1],b[2])}if(!live.length)return;
  X.font=`600 ${6*K}px Rubik,sans-serif`;X.fillStyle='rgba(220,214,200,.78)';X.fillText(`Orders: ${ORDERS[comOrder].n}${kx(kp('Y'))}`,cv.width-10*K,y);y+=9*K;
  for(const a of live){X.font=`600 ${6.2*K}px Rubik,sans-serif`;X.fillStyle=CC(a)?'#ffe28a':'#d8e2ff';X.fillText(`${a.name}, ${a.cr?'level '+a.cr.lv+' '+cTitle(a.cr):CKIND[a.k].n}`,cv.width-10*K,y);
    bar(a.hp/a.max,a.hp<a.max*.3?'#e06060':'#6a90e0')}}}
/* ---------- the Barracks (camp tab) ---------- */
CTABS.splice(2,0,['crew','Barracks']);
const crewList=()=>save.crew=save.crew||[],crewSel=()=>save.crewSel=(save.crewSel||[]).filter(id=>crewList().some(m=>m.id===id));
function recruit(k){const L=crewList(),price=CPRICE[Math.min(L.length,CPRICE.length-1)];if(L.length>=CREWMAX||save.gold<price)return;save.gold-=price;
  const used=new Set(L.map(m=>m.name)),pool=CNAMES[k].filter(n=>!used.has(n));const m={id:(save.crewId=(save.crewId||0)+1),k,name:cPick(pool.length?pool:CNAMES[k]),lv:1,xp:0,cls:null};L.push(m);
  if(crewSel().length<HIRE_MAX)save.crewSel.push(m.id);save.hired=(save.hired||0)+1;grant('hire1');if(save.hired>=10)grant('hire10');saveGame();sfx('coin');sfx('bell');buildHub()}
function trainCost(m){return 25*m.lv}
function train(m){const cap=heroCap(),c=trainCost(m);if(m.lv>=cap||save.gold<c)return;save.gold-=c;m.xp+=Math.ceil(cneed(m.lv)*.5);
  while(m.lv<cap&&m.xp>=cneed(m.lv)){m.xp-=cneed(m.lv);m.lv++}if(m.lv>=cap)m.xp=Math.min(m.xp,cneed(m.lv)-1);saveGame();sfx('relic');buildHub()}
function buildBarracks(pg){const cap=heroCap(),L=crewList(),sel=crewSel(),E=cEl;
  pg.append(E('p','plead',`Recruits are hired here and stay with you between runs. They gain levels as you do, never past your own level (${cap}). At level ${PROMO} you choose what they become. Bring up to ${HIRE_MAX} on a run. One who falls comes back free on your next run.`));
  const hire=E('div','pblock');hire.append(E('h4','',`Hire a recruit${L.length>=CREWMAX?' (barracks full)':''}`));const price=CPRICE[Math.min(L.length,CPRICE.length-1)],row=E('div','diffs');
  for(const k of['sell','bow','witch']){const b=mkBtn(`${CKIND[k].n}, ${nf(price)} gold`,'chip',()=>recruit(k));b.dataset.k='rc-'+k;b.title=CKIND[k].d;if(L.length>=CREWMAX||save.gold<price)b.disabled=true;row.append(b)}
  hire.append(row,E('p','dnote','Sellsword: wades in with a sword. Bowman: shoots from behind you. Hedge-witch: throws fire and mends your wounds.'));pg.append(hire);
  if(!L.length){pg.append(E('p','dnote','Nobody yet. Hire your first recruit above.'));return}
  pg.append(E('p','dnote',`Bringing ${sel.length} of ${HIRE_MAX} on the next run.`));
  for(const m of L){const d=E('div','pblock'),on=sel.includes(m.id);d.append(E('h4','',`${m.name}, ${m.cls?CCLS[m.cls].n:CKIND[m.k].n}, level ${m.lv}`));
    d.append(E('p','dnote',m.cls?CCLS[m.cls].d:`${CKIND[m.k].d} ${m.lv>=PROMO?'Ready to be promoted.':`Promotes at level ${PROMO}.`}`));
    d.append(E('p','dnote',m.lv>=cap?`Level ${m.lv}, as high as you. Level up to take them further.`:`${m.xp} of ${cneed(m.lv)} xp to the next level.`));
    const r=E('div','diffs');
    const bring=mkBtn(on?'Bringing':'Bring','chip'+(on?' sel':''),()=>{const s=crewSel();if(on)s.splice(s.indexOf(m.id),1);else if(s.length<HIRE_MAX)s.push(m.id);saveGame();sfx('pick');buildHub()});bring.dataset.k='cb-'+m.id;bring.setAttribute('aria-pressed',on);if(!on&&sel.length>=HIRE_MAX)bring.disabled=true;r.append(bring);
    const tb=mkBtn(m.lv>=cap?'Train (at your level)':`Train, ${nf(trainCost(m))} gold`,'chip',()=>train(m));tb.dataset.k='ct-'+m.id;if(m.lv>=cap||save.gold<trainCost(m))tb.disabled=true;r.append(tb);
    if(!m.cls&&m.lv>=PROMO)for(const id in CCLS)if(CCLS[id].k===m.k){const pb=mkBtn('Become '+CCLS[id].n,'chip',()=>{m.cls=id;saveGame();sfx('relic');buildHub()});pb.dataset.k='cp-'+m.id+id;pb.title=CCLS[id].d;r.append(pb)}
    d.append(r);
    if(!m.cls&&m.lv>=PROMO){const g=E('div','dnote');for(const id in CCLS)if(CCLS[id].k===m.k)g.append(E('p','',`${CCLS[id].n}: ${CCLS[id].d}`));d.append(g)}
    pg.append(d)}}
{const _bh=buildHub;buildHub=function(){const r=_bh.apply(this,arguments);try{const ov=$('ov'),pg=ov.querySelector('.cpage[data-p=crew]');ov.querySelector('.hpick')?.remove();if(pg)buildBarracks(pg)}catch(e){console.error(e)}return r}}
if(typeof atCamp==='function'&&atCamp())buildHub();
