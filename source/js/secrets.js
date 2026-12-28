/* Deepdelve: secrets. A suspicious block of masonry with a cracked face hides a sealed chamber.
   Hit the crack (any attack, arrow, firebolt, blast or pogo) to break in. Inside: a strongbox, a rare boon,
   a shrine, or a lost page of the keep's history. Rarely, a gilded vault holds a legendary boon. */
const LORE=[
 {id:'l1',t:'The First Flame',x:'The Amulet was found in the ashes of a burned village, still warm. The valley built a keep around it so that no one would ever carry it away again.'},
 {id:'l2',t:'Gatehouse Ledger',x:'Day 40 of the long frost. The gaoler asks for more chain. He says the prisoners whisper to the fire at night. We gave him the chain.'},
 {id:'l3',t:'A Cook\'s Complaint',x:'The rats in the lower cellars have grown bold. One took a whole ham. One took the boy who went after the ham.'},
 {id:'l4',t:'The Warden\'s Oath',x:'I will keep the flame. I will not let it go out. I will not let it go out. I will not let it go out.'},
 {id:'l5',t:'Ossuary Rule',x:'Lay the dead facing the flame, so it knows them. The Abbot says the flame remembers every name it has warmed.'},
 {id:'l6',t:'Smith\'s Mark',x:'Steel forged in the vault never cools fully. My hammer hand has not stopped shaking since I came down here.'},
 {id:'l7',t:'Children\'s Rhyme',x:'Down the stairs and down again, past the rats and past the men, past the bones that count to ten, never come back up again.'},
 {id:'l8',t:'The Last Feast',x:'The warden would not eat. He sat with the Amulet in his lap and laughed when the candles bent toward him.'},
 {id:'l9',t:'Letter, Unsent',x:'Mara, the gates closed today. They say it is to keep the cold out. I think it is to keep something in. Burn this.'},
 {id:'l10',t:'Vermin Census',x:'Counted four hundred rats in the east cellar. Counted one very large shape behind them. Stopped counting.'},
 {id:'l11',t:'Abbot\'s Sermon',x:'Do not fear the dark beneath us. Fear the light that asks to be fed.'},
 {id:'l12',t:'Scorched Map',x:'Below the vault there is water. Old water. The map stops there, burned through as if the ink itself caught fire.'},
 {id:'l13',t:'Guard Rota',x:'No one is to stand watch alone in the Ossuary. No one is to answer if the dead ask the time.'},
 {id:'l14',t:'The Drowned Prince',x:'Before the keep there was a king beneath the lake. They say he still waits for the flame to fall into his water.'},
 {id:'l15',t:'Warden\'s Armour',x:'The armour fused to him on the ninth night. He said it was a gift. The smith said it was a cage.'},
 {id:'l16',t:'Final Entry',x:'If you are reading this, you came down. Good. Someone has to take it back. Do not listen to it.'}];
save.lore=save.lore&&typeof save.lore==='object'?save.lore:{};
/* pages still to find. l17, the Hollow's confession, only comes from the Hollow itself */
const loreLeft=()=>LORE.some(l=>l.id!=='l17'&&!save.lore[l.id]);
let SEC=[],SHRINES=[];
const BLESS=[{n:'Blessing of Steel',d:'+12% damage for this run',ap:p=>{p.rdmg=(p.rdmg||0)+.12}},{n:'Blessing of Stone',d:'+20 maximum health for this run',ap:p=>{p.bHp+=20}},{n:'Blessing of the Hunt',d:'Your special recharges 15% faster',ap:p=>{p.rspc=(p.rspc||1)*.85}}];
function placeSecrets(){
  SEC=[];SHRINES=[];const arena=LW-50,want=depth>=6?2:1+(depth>1&&Math.random()<.35?1:0);// from floor 6 every floor hides two, so looking around pays
  for(let tries=0;tries<600&&SEC.length<want;tries++){
    const a=ri(22,arena-12);if(tries>=500){let gm=99,bad=false;for(let c=a-1;c<=a+8;c++){if(gnd[c]<0)bad=true;gm=Math.min(gm,gnd[c])}if(bad||gm<6||SEC.some(s=>Math.abs(s.a-a)<30))continue;let hd=true;for(let c=a-2;c<=a+9;c++){if(gnd[c]-gm>2||gnd[c]<0)hd=false;for(let y=gm-6;y<gm&&hd;y++)if(y<=ceil[c]||tAt(c,y)!==0)hd=false}if(!hd)continue;/* check first, then level: only a gentle slope is ever filled in */for(let c=a-1;c<=a+8;c++){for(let y=gm;y<LH;y++)tl[y*LW+c]=1;gnd[c]=gm}plats=plats.filter(p=>p.x+p.w<a-1||p.x>a+8)}
    const g=gnd[a];if(g<6)continue;let ok=true;
    const head=tries<200?7:6;for(let c=a-1;c<=a+8&&ok;c++){if(gnd[c]!==g||g-ceil[c]<head+1)ok=false;else for(let y=g-head;y<g;y++)if(tAt(c,y)!==0)ok=false}
    if(!ok)continue;if(hazards.some(h=>h.x>(a-3)*TS&&h.x<(a+11)*TS)&&tries<400)continue;chests=chests.filter(c=>!(c.x>(a-2)*TS&&c.x<(a+10)*TS));if(SEC.some(s=>Math.abs(s.a-a)<30))continue;
    const dir=pick([-1,1]),sup=Math.random()<(depth>=6&&SEC.length?.05:.1),kind=sup?'legend':pick(['chest','chest','card','card','shrine','shrine','lore','lore']);
    for(let c=a;c<a+8;c++)for(let y=g-3;y<g;y++)tl[y*LW+c]=1;
    for(let c=a+1;c<a+7;c++)for(let y=g-2;y<g;y++)tl[y*LW+c]=0;
    const wx=dir<0?a:a+7,S={a,g,dir,wx,kind,sup,open:false,hp:3};
    chests.push({x:wx*TS,y:(g-2)*TS,w:TS,h:2*TS,open:0,wall:S,lastHit:-99});
    enemies=enemies.filter(e=>e===boss||e.x+e.w<(a-1)*TS||e.x>(a+9)*TS);
    SEC.push(S)}
}
{const _gl=genLevel;genLevel=function(){const r=_gl.apply(this,arguments);if(!(typeof training!=='undefined'&&training))seeded('secrets'+depth,placeSecrets);else SEC=[];return r}}
/* hide the chamber behind painted masonry and crack the face until it is broken */
{const _pc=paintChunk;paintChunk=function(ci){
  // a closed chamber is solid rock while it is being painted, so no inner edges give it away
  const fill=[];for(const S of SEC)if(!S.open)for(let x=S.a+1;x<S.a+7;x++)for(let y=S.g-2;y<S.g;y++){const i=y*LW+x;if(tl[i]===0){tl[i]=1;fill.push(i)}}
  let c;try{c=_pc(ci)}finally{for(const i of fill)tl[i]=0}const g=c.getContext('2d'),x0=ci*CH*TS;g.setTransform(K,0,0,K,-x0*K,0);
  for(const S of SEC){if(S.open||(S.a+8)*TS<x0-TS||S.a*TS>x0+CH*TS+TS)continue;
    const x=S.wx*TS,y=(S.g-2)*TS;g.fillStyle='rgba(0,0,0,.28)';g.fillRect(x+1,y+1,TS-2,2*TS-2);g.strokeStyle='rgba(0,0,0,.8)';g.lineWidth=1.1;g.beginPath();g.moveTo(x+4,y+1);g.lineTo(x+8,y+9);g.lineTo(x+6,y+15);g.lineTo(x+11,y+23);g.moveTo(x+8,y+9);g.lineTo(x+13,y+12);g.moveTo(x+6,y+15);g.lineTo(x+2,y+19);g.stroke();
    g.strokeStyle='rgba(220,205,175,.32)';g.lineWidth=.5;g.beginPath();g.moveTo(x+4.6,y+1);g.lineTo(x+8.6,y+9);g.lineTo(x+6.6,y+15);g.stroke();
    if(S.sup){g.fillStyle='rgba(255,210,120,.18)';g.fillRect(x+7,y+8,1,6)}}
  return c}}
function breakWall(S){
  S.open=true;for(let y=S.g-2;y<S.g;y++)tl[y*LW+S.wx]=0;
  for(const k of[...chunks.keys()])if(Math.abs(k*CH-S.a)<CH*2)chunks.delete(k);
  const cx=S.wx*TS+8,cy=(S.g-1)*TS;sfx('rubble');sfx('crack');doShake(7);hitstop(6);
  burst(cx,cy,'#6b6478',28,{sp:3,up:1.4,life:34});burst(cx,cy,'#a89e84',14,{sp:2.2,up:1.8,life:30});burst(cx,cy,'#3a3542',10,{sp:1.4,life:40,g:.05});
  const mx=(S.a+4)*TS,fy=S.g*TS;
  if(S.kind==='chest')chests.push({x:mx-8,y:fy-11,w:16,h:11,open:0,rich:1});
  if(S.kind==='card'||S.kind==='legend')pickups.push({x:mx-5,y:fy-14,w:10,h:10,vy:-2,k:S.kind==='legend'?'legend':'card',t:0});
  if(S.kind==='legend'){dropCoins(mx,fy-8,30);pickups.push({x:mx+8,y:fy-14,w:10,h:10,vy:-2.6,k:'relic',t:0})}
  if(S.kind==='lore'&&!loreLeft())dropCoins(mx,fy-8,25);/* every page found: gold instead */
  else if(S.kind==='lore')pickups.push({x:mx-5,y:fy-14,w:10,h:10,vy:-2,k:'lore',t:0});
  if(S.kind==='shrine')SHRINES.push({x:mx-6,y:fy-18,w:12,h:18,used:false});
  toast(S.sup?'A gilded vault!':'A secret room!',S.sup?'Something legendary glitters inside':'The wall gave way');
  // said at the wall itself, so the toasts of the other room kinds don't cover it and online guests see it too
  const left=SEC.filter(q=>!q.open).length;if(left)texts.push({x:mx,y:(S.g-4)*TS,s:left===1?'One more secret is hidden on this floor':left+' more secrets are hidden on this floor',c:'#ffe2a0',sc:1,life:170,vy:-1});
  if(save){save.secrets=(save.secrets||0)+1;saveGame()}
}
{const _oc=openChest;openChest=function(c){
  if(!c.wall)return _oc(c);
  c.open=0;if(c.wall.open||tk-c.lastHit<10)return;c.lastHit=tk;c.wall.hp--;
  sfx('crack',c.x);doShake(2);burst(c.x+8,c.y+16,'#8a8070',8,{sp:1.8,up:.8,life:20});
  if(c.wall.hp<=0){breakWall(c.wall);chests.splice(chests.indexOf(c),1)}}}
function giveCard(rar){
  const own=new Set(pl.cards),pool=CARDS.filter(c=>!own.has(c.id)&&cardFits(c));
  let L=pool.filter(c=>c.r===rar);if(!L.length)L=pool.filter(c=>c.r!=='c');if(!L.length)L=pool;if(!L.length)return null;
  const c=pick(L);pl.cards.push(c.id);c.once?.(pl);restat();sfx(rar==='l'?'legend':'level');toast(RAR[c.r].n+' boon: '+c.n,c.d);return c}
{const _g=grab;grab=function(it){
  if(it.k==='card'){giveCard('r');burst(it.x+5,it.y+5,'#9ec4e8',22,{sp:2,glow:1,g:-.04,life:34});hudKey='';return}
  if(it.k==='legend'){giveCard('l');burst(it.x+5,it.y+5,'#f0c85a',40,{sp:3,glow:1,g:-.04,life:44});rings.push({x:it.x+5,y:it.y+5,r:50,t:0,c:'240,200,90'});hudKey='';return}
  if(it.k==='lore'){if(!loreLeft()){pl.gold+=40;sfx('coin');toast('Nothing new on this page','+40 gold');hudKey='';return}
    const L=LORE.filter(l=>!save.lore[l.id]),l=L.length?pick(L):pick(LORE);save.lore[l.id]=1;saveGame();sfx('pickup');showLore(l);hudKey='';return}
  return _g(it)}}
{const _di=drawItem;drawItem=function(g,k,x,y){
  if(k==='card'||k==='legend'){const gold=k==='legend';g.save();g.translate(x+5,y+5);g.rotate(Math.sin(tk*.05)*.15);g.beginPath();g.rect(-4,-5.5,8,11);shape(g,lg(g,0,-6,0,6,gold?'#ffe7a8':'#cfe0f0',gold?'#a87a28':'#4a6a8a'),1);g.fillStyle=gold?'#7a5220':'#24384a';g.beginPath();g.moveTo(0,-3);g.lineTo(2.2,0);g.lineTo(0,3);g.lineTo(-2.2,0);g.fill();g.restore();return}
  if(k==='lore'){g.save();g.translate(x+5,y+5);g.rotate(-.12);g.beginPath();g.rect(-4,-5,8,10);shape(g,lg(g,-4,0,4,0,'#d8c8a0','#a8946a'),1);g.strokeStyle='rgba(60,40,20,.6)';g.lineWidth=.4;for(let i=-3;i<3;i+=1.6){g.beginPath();g.moveTo(-2.6,i);g.lineTo(2.6,i);g.stroke()}g.restore();return}
  return _di(g,k,x,y)}}
/* a lore page opens as a small parchment you can close */
function showLore(l){let el=$('lorep');if(!el){el=document.createElement('div');el.id='lorep';$('stage').append(el)}
  el.innerHTML='';const b=document.createElement('b');b.textContent=l.t;const p=document.createElement('p');p.textContent=l.x;const s=document.createElement('small');s.textContent='Lore page '+Object.keys(save.lore).length+' of '+LORE.length+', kept in your Bestiary';el.append(b,p,s);
  el.classList.remove('on');void el.offsetWidth;el.classList.add('on');clearTimeout(showLore.t);showLore.t=setTimeout(()=>el.classList.remove('on'),9000)}
/* shrines, draughts and the gilded glow */
function secTick(){
  for(const S of SEC){if(S.open)continue;const cx=S.wx*TS+(S.dir<0?0:TS),cy=(S.g-1)*TS;if(Math.abs(cx-pl.x)>260)continue;
    if(tk%34===(S.a%34))parts.push({x:cx+rf(-1,1),y:cy+rf(-10,6),vx:S.dir*rf(.15,.45),vy:-rf(.02,.12),g:0,life:60,max:60,c:S.sup?'#e8d090':'#b8b0a0',s:.8,fric:.995})}
  for(const s of SHRINES)eachP(()=>{if(s.used||!ov(pl,s))return;s.used=true;const B=pick(BLESS);B.ap(pl);restat();pl.hp=pl.max;hudKey='';sfx('bell');sfx('level');flashW=6;
    burst(s.x+6,s.y+4,'#ffe2a0',30,{sp:2.4,glow:1,g:-.05,life:40});rings.push({x:s.x+6,y:s.y+6,r:46,t:0,c:'255,220,150'});toast(B.n,B.d+'. Health restored')})
}
function drawShrines(g){for(const s of SHRINES){const x=s.x,y=s.y;
  g.fillStyle='#2a2620';g.fillRect(x,y+12,12,6);g.fillStyle='#3a342c';g.fillRect(x-1,y+11,14,2);g.fillStyle='#4a4438';g.fillRect(x+3,y+4,6,8);g.fillStyle='#5a5244';g.fillRect(x+2,y+3,8,1.6);
  if(!s.used){const fl=Math.sin(tk*.3)*.8;flame(g,x+6,y+3,3.6,7+fl,fl*.5,'#ffd890');flame(g,x+6,y+3,2,4+fl*.5,fl*.3,'#fff6d8');
    g.globalCompositeOperation='lighter';const gr=g.createRadialGradient(x+6,y,0,x+6,y,22);gr.addColorStop(0,'rgba(255,220,150,.3)');gr.addColorStop(1,'rgba(255,220,150,0)');g.fillStyle=gr;g.fillRect(x-16,y-22,44,44);g.globalCompositeOperation='source-over'}
  else{g.fillStyle='rgba(120,110,100,.5)';g.fillRect(x+5,y+1,2,2)}}}
{const _f=drawFxq;drawFxq=function(g){drawShrines(g);for(const S of SEC)if(S.open&&S.sup){g.globalCompositeOperation='lighter';const x=(S.a+4)*TS,y=(S.g-1)*TS,gr=g.createRadialGradient(x,y,0,x,y,50);gr.addColorStop(0,'rgba(255,210,120,.16)');gr.addColorStop(1,'rgba(255,210,120,0)');g.fillStyle=gr;g.fillRect(x-50,y-50,100,100);g.globalCompositeOperation='source-over'}return _f(g)}}
{const _t=tick;tick=function(){const r=_t();if(!titleOn&&!introOn&&pl&&mode==='play'&&!paused)secTick();return r}}
