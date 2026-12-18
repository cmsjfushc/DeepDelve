/* Deepdelve: your company. Hirelings used to be nameless puppets that followed you. Now each one is a person:
   - a name and a voice (they talk: when they arrive, when they kill, when you are hurt, when a boss wakes)
   - ranks: Recruit, Soldier, Veteran, Champion. They earn them by being at your side when foes fall and for every
     floor they survive. A rank is +20% health and +12% hit strength, and they grow with the floors (they used to
     stay as weak as the day you hired them)
   - orders (Y, L3 on a pad, Orders on touch): Follow, Hold (stay put and guard that spot) or Charge (go and get them)
   - a fallen recruit leaves a banner. Stand by it and press H to rally them back for half the price, with their name
     and rank, instead of paying again for a stranger
   - a company list in the corner with each one's name, rank and health. */
const ORDERS={follow:{n:'Follow',d:'Stay close and fight what comes.',next:'hold'},hold:{n:'Hold',d:'Stay here and guard this spot.',next:'charge'},charge:{n:'Charge',d:'Go and get them. Wider reach.',next:'follow'}};
const RANKS=['Recruit','Soldier','Veteran','Champion'],RANKXP=[0,8,24,50];
const CNAMES={sell:['Garrick','Bran','Hild','Osric','Maud','Tomas','Wulf','Edda','Rurik','Sunniva'],bow:['Wren','Alder','Fenn','Isolde','Kit','Rook','Sable','Tamsin','Perrin','Lark'],
  witch:['Morwen','Elspeth','Nettle','Hazel','Brigid','Ysolde','Sorrel','Thessaly','Bryony','Agnes']};
const CSAY={
 sell:{hire:['Steel is ready.','Point me at them.','A fair wage for honest work.'],kill:['Next!','Stay down.','Hah!','That one is done.'],hurt:['Hold on, I am coming!','Stay behind me!'],low:['I cannot take much more!','Still standing... barely.'],boss:['That is a big one.','Shields up. Here we go.'],floor:['Lead on.','Down we go.','Stay sharp.'],rank:['Feeling stronger.','I have earned this.'],rally:['Back already? Fine by me.'],follow:['Right behind you.'],hold:['I will hold here.'],charge:['For gold and glory!']},
 bow:{hire:['I have got your back.','Keep them off me and I will not miss.'],kill:['Clean shot.','One less.','Got him.','Easy.'],hurt:['You are hurt! Hang on!','Duck! I will cover you.'],low:['I am hit! Falling back!','Not like this...'],boss:['Gods, look at it.','Aim for the eyes.'],floor:['Quiet down here.','Watch the dark.'],rank:['My aim is better already.','Steady hands now.'],rally:['That was close.'],follow:['Staying close.'],hold:['I will watch this spot.'],charge:['Open fire!']},
 witch:{hire:['Let us see what burns.','Hmm, you will do.'],kill:['Burn.','Mm, lovely.','Ashes.','Hush now.'],hurt:['Let me mend that!','Breathe. I have you.'],low:['The flame is guttering...','Oh dear, that hurt.'],boss:['Something old is awake.','Oh, that will burn nicely.'],floor:['I smell old magic.','Deeper again.'],rank:['The fire answers me better.','Oh, I like this.'],rally:['Death is a rude interruption.'],follow:['Coming, dear.'],hold:['I shall wait here.'],charge:['Fire everywhere!']}};
let GR=[],lastBark=0,lowSaid=0,bossSaid=null;
const cLive=()=>allies.filter(a=>a.state!=='dead'&&!a.snow&&!a.skel&&a.name),cPick=a=>a[Math.floor(Math.random()*a.length)];
const allyMax=a=>Math.round((HIRE[a.k].hp+22*(depth-1))*(1+.2*(a.rank||0)));
function bark(a,type,force){if(!a||!a.name||a.state==='dead')return;if(!force&&tk-lastBark<170)return;const L=CSAY[a.k]&&CSAY[a.k][type];if(!L)return;lastBark=tk;a.bk={t:cPick(L),at:tk}}
function addXp(a,n){if(!a||!a.name||a.state==='dead')return;a.xp=(a.xp||0)+n;
  while((a.rank||0)<3&&a.xp>=RANKXP[(a.rank||0)+1]){a.rank=(a.rank||0)+1;a.max=allyMax(a);a.hp=Math.min(a.max,a.hp+Math.round(a.max*.3));
    toast(a.name+' is now a '+RANKS[a.rank],'Stronger and tougher');sfx('relic');burst(a.x+5,a.y+8,'#ffe28a',18,{sp:2.2,glow:1,life:30,g:-.03});rings.push({x:a.x+5,y:a.y+13,r:28,t:0,c:'255,226,138'});bark(a,'rank',1)}}
/* names for the three hireling kinds */
{const _n=newAlly;newAlly=function(k,x,y,free){const a=_n.apply(this,arguments);if(CNAMES[k]){const used=new Set(allies.map(q=>q.name).concat(GR.map(g=>g.name)));
    const pool=CNAMES[k].filter(n=>!used.has(n));a.name=cPick(pool.length?pool:CNAMES[k]);a.rank=0;a.xp=0;a.max=allyMax(a);a.hp=a.max;bark(a,'hire',1);if(!save.orderTip&&typeof daily==='undefined'||!save.orderTip&&!daily){save.orderTip=1;saveGame();setTimeout(()=>{if(pl&&mode==='play')toast('Orders',kpress('Y')+' to tell your company to hold or charge')},3500)}}return a}}
/* xp: foes that fall near your company */
{const _k=killEnemy;killEnemy=function(e){const was=e.dead,r=_k.apply(this,arguments);if(!was&&e.dead&&pl&&mode==='play'){const near=cLive().filter(a=>Math.abs(a.x-e.x)<240&&Math.abs(a.y-e.y)<120);
    const big=typeof boss!=='undefined'&&boss===e||ET[e.k]&&ET[e.k].isBoss;for(const a of near)addXp(a,big?6:1);if(near.length&&Math.random()<.16)bark(cPick(near),'kill')}return r}}
/* a fallen recruit leaves a banner */
{const _h=hurtAlly;hurtAlly=function(a,d,fx){const was=a.state,r=_h.apply(this,arguments);if(r&&was!=='dead'&&a.state==='dead'&&a.name&&!a.skel&&!a.snow){
    GR.push({k:a.k,name:a.name,rank:a.rank||0,xp:a.xp||0,x:a.x+5,y:a.y+a.h,d:depth,t:0});toast(a.name+' has fallen',kpress('H')+' beside the banner to rally them')}return r}}
const nearGrave=()=>{if(!pl)return null;let b=null,bd=1e9;for(const g of GR){const dx=Math.abs(g.x-(pl.x+5)),dy=Math.abs(g.y-(pl.y+pl.h));if(dx<64&&dy<50&&dx<bd){bd=dx;b=g}}return b};
const rallyCost=()=>Math.max(20,Math.round(hireCost()/10)*5);
{const _hire=hire;hire=function(){const p=pl,g=nearGrave();if(!g||!p||mode!=='play'||p.state==='dead'||bi)return _hire.apply(this,arguments);
  if(cLive().length>=HIRE_MAX){toast('Your company is full','Two at a time');sfx('deny');return}
  const c=rallyCost();if(p.gold<c){toast('Not enough gold','Rallying '+g.name+' costs '+c+' gold');sfx('deny');return}
  p.gold-=c;GR.splice(GR.indexOf(g),1);const a=newAlly(g.k,allySpot(),p.y-34);a.vy=1;a.name=g.name;a.rank=g.rank;a.xp=g.xp;a.max=allyMax(a);a.hp=Math.round(a.max*.6);
  sfx('coin');sfx('bell');toast(g.name+' rallies','Back in the fight, '+RANKS[a.rank]+'. '+c+' gold.');bark(a,'rally',1);hudKey=''}}
/* orders */
function cycleOrder(){const live=cLive();if(!live.length){toast('No company','Hire someone first');return}comOrder=ORDERS[comOrder].next;toast(ORDERS[comOrder].n,ORDERS[comOrder].d);sfx('pick');bark(live[0],comOrder,1)}
ACTIONS.splice(ACTIONS.findIndex(a=>a[0]==='H')+1,0,['Y','Orders for your company']);DEFBIND.Y=['y'];applyBinds();
{const _t=tick;tick=function(){const yp=pressed.has('Y')&&!(typeof DUEL!=='undefined'&&DUEL&&DUEL.on);const r=_t();
  if(!pl||titleOn||paused||(typeof shopOpen!=='undefined'&&shopOpen)||mode!=='play')return r;
  if(yp)cycleOrder();
  const live=cLive();
  if(live.length&&pl.hp<pl.max*.3&&pl.state!=='dead'&&tk-lowSaid>600){lowSaid=tk;const n=live.slice().sort((a,b)=>Math.abs(a.x-pl.x)-Math.abs(b.x-pl.x))[0];bark(n,'hurt')}
  for(const a of live){if(a.hp<a.max*.3){if(!a.lowSaid){a.lowSaid=1;bark(a,'low')}}else if(a.hp>a.max*.6)a.lowSaid=0}
  if(live.length&&boss&&boss.aggro&&bossSaid!==boss&&!boss.dead){bossSaid=boss;bark(cPick(live),'boss',1)}
  return r}}
/* a new floor: the company grows with the foes, and each one who made it earns a little */
{const _g=genLevel;genLevel=function(){const r=_g.apply(this,arguments);GR=[];bossSaid=null;
  for(const a of allies)if(a.name&&a.state!=='dead'){const f=a.hp/a.max;a.max=allyMax(a);a.hp=Math.min(a.max,Math.max(a.hp,Math.round(a.max*Math.min(1,f+.4))));addXp(a,2)}
  const live=cLive();if(live.length&&depth>1)setTimeout(()=>{if(mode==='play')bark(cPick(live),'floor')},900);return r}}
{const _s=startRun;startRun=function(...a){GR=[];comOrder='follow';bossSaid=null;lowSaid=0;lastBark=0;return _s.apply(this,arguments)}}
/* drawing: name and rank over the health bar, what they say, an order mark, the banners */
{const _d=drawAlly;drawAlly=function(g,a,al){_d.apply(this,arguments);if(!a.name||a.state==='dead')return;const x=lerp(a.px,a.x,al)+5,y=lerp(a.py,a.y,al)+a.h,hy=y-a.h-7;
  g.save();g.textAlign='center';g.font='600 5.6px "Alegreya Sans",sans-serif';const lab=a.name+(a.rank?' '+'★'.repeat(a.rank):'');g.lineWidth=2;g.strokeStyle='rgba(7,5,10,.85)';g.strokeText(lab,x,hy-5);g.fillStyle=a.rank>=3?'#ffe28a':'#d8e2ff';g.fillText(lab,x,hy-5);
  if(comOrder!=='follow'){g.fillStyle=comOrder==='hold'?'#8ab0e8':'#ff9a7a';g.font='600 5px "Alegreya Sans",sans-serif';g.strokeText(comOrder==='hold'?'HOLD':'CHARGE',x,hy+8.5);g.fillText(comOrder==='hold'?'HOLD':'CHARGE',x,hy+8.5)}
  if(a.bk){const age=tk-a.bk.at,life=Math.min(230,100+a.bk.t.length*4);if(age>life)a.bk=null;else{const al2=Math.min(1,age/8,(life-age)/18);g.globalAlpha=al2;g.font='600 6.4px "Alegreya Sans",sans-serif';const w=Math.min(150,g.measureText(a.bk.t).width+10),bx=x-w/2,by=hy-24;
    g.fillStyle='rgba(12,10,16,.88)';g.fillRect(bx,by,w,11);g.strokeStyle='rgba(216,176,96,.8)';g.lineWidth=.7;g.strokeRect(bx+.35,by+.35,w-.7,10.3);g.beginPath();g.moveTo(x-2.5,by+11);g.lineTo(x,by+14);g.lineTo(x+2.5,by+11);g.fill();
    g.fillStyle='#f2eadc';g.fillText(a.bk.t,x,by+7.8,w-6)}}
  g.restore()}}
{const _f=drawIntroFx;drawIntroFx=function(g){const r=_f(g);if(GR.length&&pl&&mode==='play'){const near=nearGrave();for(const q of GR){q.t++;const x=q.x,y=q.y,w=Math.sin(q.t*.07)*1.2;if(x<cam.x-30||x>cam.x+VW+30)continue;
    g.save();g.strokeStyle='#5a4a38';g.lineWidth=1.2;g.beginPath();g.moveTo(x,y);g.lineTo(x,y-20);g.stroke();
    const cap=HIRE[q.k]?HIRE[q.k].cape:['#2e4a86','#16264a'];g.fillStyle=cap[0];g.beginPath();g.moveTo(x,y-20);g.lineTo(x+9+w,y-17);g.lineTo(x+7+w,y-12);g.lineTo(x+9+w,y-8);g.lineTo(x,y-9);g.fill();
    g.fillStyle='#8a7a68';g.fillRect(x-4,y-1,8,2);
    g.textAlign='center';g.font='600 5.6px "Alegreya Sans",sans-serif';g.lineWidth=2;g.strokeStyle='rgba(7,5,10,.85)';const lab=q.name+' '+'★'.repeat(q.rank);g.strokeText(lab,x,y-24);g.fillStyle='#d8c8a0';g.fillText(lab,x,y-24);
    if(q===near){const t=`${kp('H')}: rally for ${rallyCost()} gold`;g.font='600 6px "Alegreya Sans",sans-serif';g.strokeText(t,x,y-31);g.fillStyle='#ffe28a';g.fillText(t,x,y-31)}
    g.restore()}}return r}}
/* the company list in the corner */
{const _r=render;render=function(al){_r(al);if(!pl||(typeof TOV!=='undefined'&&!TOV.hidden&&onTouch())||titleOn||introOn||(typeof atCamp==='function'&&atCamp())||mode!=='play'||$('hud').style.opacity==='0'||$('hud').hidden||(typeof DUEL!=='undefined'&&DUEL&&DUEL.on))return;
  const live=allies.filter(a=>a.name&&a.state!=='dead');if(!live.length)return;X.setTransform(1,0,0,1,0,0);X.textAlign='right';let y=(pl.shards?40:30)*K;
  X.font=`600 ${6*K}px Rubik,sans-serif`;X.fillStyle='rgba(220,214,200,.78)';X.fillText(`Orders: ${ORDERS[comOrder].n}${kx(kp('Y'))}`,cv.width-10*K,y);y+=9*K;
  for(const a of live){X.font=`600 ${6.2*K}px Rubik,sans-serif`;X.fillStyle=a.rank>=3?'#ffe28a':'#d8e2ff';X.fillText(`${a.name} ${RANKS[a.rank||0]}`,cv.width-10*K,y);
    const w=44*K,x0=cv.width-10*K-w;X.fillStyle='rgba(7,5,10,.8)';X.fillRect(x0-1,y+2*K-1,w+2,3.4*K+2);X.fillStyle=a.hp<a.max*.3?'#e06060':'#6a90e0';X.fillRect(x0,y+2*K,w*Math.max(0,a.hp)/a.max,3.4*K);y+=11*K}}}
