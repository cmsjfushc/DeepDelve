/* Deepdelve: Per-run statistics and the end-of-run stats panel. */
const ENAME={rat:'Rat',goblin:'Goblin',skeleton:'Skeleton archer',ogre:'Ogre',wraith:'Wraith',hound:'Hound',bat:'Bat',shield:'Shieldbearer',
 xbow:'Crossbowman',shaman:'Goblin shaman',bloat:'Bloat',burrower:'Burrower',revenant:'Revenant',banshee:'Banshee',imp:'Imp',golem:'Ember golem',
 gaoler:'Gorrak',vermin:'Mother Vermin',abbot:'The Bone Abbot',boss:'The Ember Warden'};
let RS=null;
function newRunStats(cls,fl){RS={cls,start:fl,t:0,kills:{},dealt:0,taken:0,gold:0,parries:0,flasks:0,floorTaken:0,bossFlask:0,maxFloor:fl}}
function rsKill(e){if(RS)RS.kills[e.k]=(RS.kills[e.k]||0)+1;achOnKill(e)}
function rsDealt(d){if(RS&&d>0)RS.dealt+=d}
function rsTaken(d){if(RS&&d>0){RS.taken+=d;RS.floorTaken+=d}}
// who struck the killing blow: the nearest living foe to where the hit came from
function rsCause(fromX){
  let b=null,bd=1e9;for(const e of enemies)if(!e.dead){const d=Math.abs(e.x+e.w/2-fromX)+Math.abs(e.y+e.h/2-pl.y)*.5;if(d<bd){bd=d;b=e}}
  if(b&&bd<140){const n=ENAME[b.k]||b.k;return ET[b.k].isBoss?'Slain by '+n:'Killed by '+(/^[AEIOU]/.test(n)?'an ':'a ')+n.toLowerCase()}
  return 'Slain in the dark'}
const fmtTime=t=>{const s=Math.floor(t/60);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function showRunStats(won,earned){
  const box=$('runstats');if(!RS){box.hidden=true;return}
  const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n};
  const head=el('div','rs-cause');head.append(el('b','',won?'The Amulet of Embers is yours':(pl.cause||'Slain in the dark')));if(!won)head.classList.add('dead');
  const nums=el('div','rs-nums');
  for(const[k,v]of[['Time',fmtTime(RS.t)],['Floor reached',depth+' / '+FINAL],['Damage dealt',RS.dealt],['Damage taken',RS.taken],['Gold earned',earned],['Hero level',pl.lvl]]){const c=el('div','rs-n');c.append(el('b','',typeof v==='number'?nf(v):v),el('small','',k));nums.append(c)}
  const kl=el('div','rs-kills');kl.append(el('h4','',pl.kills===1?'1 foe slain':pl.kills+' foes slain'));
  const ks=Object.entries(RS.kills).sort((a,b)=>b[1]-a[1]),mx=ks.length?ks[0][1]:1;
  if(!ks.length)kl.append(el('p','rs-none','None'));
  for(const[k,n]of ks){const r=el('div','rs-k'+(ET[k].isBoss?' boss':''));const bar=el('i');bar.style.width=(8+92*n/mx)+'%';r.append(el('span','',ENAME[k]||k),bar,el('b','',n));kl.append(r)}
  const cd=el('div','rs-cards');cd.append(el('h4','',pl.cards.length===1?'1 boon':pl.cards.length+' boons'));
  if(!pl.cards.length)cd.append(el('p','rs-none','None picked'));
  for(const id of pl.cards){const c=CARD[id];if(c)cd.append(el('span','rs-chip '+c.t,c.n))}
  const cols=el('div','rs-cols');cols.append(kl,cd);
  box.replaceChildren(head,nums,cols);box.hidden=false;
}
