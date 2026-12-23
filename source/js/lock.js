/* Deepdelve: a new save picks one hero and one difficulty, and keeps them for good.
   Saves made before this rule (with progress already in them) keep their free choice. */
const freshSave=s=>!s.lock&&!(s.runs>0)&&!(s.gold>0)&&Object.values(s.cls).every(c=>(c.lvl||1)<=1&&!c.xp&&!c.wep);
let choosing=freshSave(save);
/* how each hero plays, for the choice screen: where it fights, how hard it is to learn */
const HOWPLAY={knight:['Fights up close','easy to learn'],ranger:['Fights from far away','takes some practice'],pyro:['Fights from far away','hard, breaks easily'],rogue:['Fights up close','hard, needs quick hands'],
 cave:['Fights up close','easy to learn'],paladin:['Fights up close','easy to learn, the toughest'],huntress:['Fights from far away','takes some practice'],necro:['Fights from far away beside the foes he raises','takes some practice'],tamer:['Fights at mid range beside a wolf','takes some practice']};
/* Enter on the choice screen asks once more, so hurrying through the story with Enter can't lock in a hero */
let chAt=0,chArm='',chArmT=0;
function beginSave(){if(!choosing)return;const di=save.diff??1;save.lock={cls:selCls,diff:di};save.diff=di;saveGame();choosing=false;buildHub();startRun(selCls,1)}
function chooseEnter(){const n=performance.now(),k=selCls+(save.diff??1);if(n-chAt<1500)return;
  if(chArm!==k){chArm=k;chArmT=n;toast('Begin as '+CLS[selCls].name+'?',`Press ${kp('En')} again. You can't change it later.`);return}if(n-chArmT>500)setTimeout(beginSave,0)}
function lockedDiff(){return save.lock?save.lock.diff:save.diff??1}
/* a save locked to a hero whose file loads later (Paladin, Huntress, Necromancer, Beast Tamer) waits: the camp is drawn once everything is in */
let hubLate=false;document.addEventListener('DOMContentLoaded',()=>{if(hubLate){hubLate=false;buildHub()}});
{const _bh=buildHub;buildHub=function(){
  if(save.lock&&!CLS[save.lock.cls]){hubLate=true;return}
  if(save.lock){selCls=save.lock.cls;if(save.diff!==save.lock.diff){save.diff=save.lock.diff;saveGame()}DIF=DIFFS[save.diff]}
  _bh();
  for(const b of document.querySelectorAll('#cards .card'))b.hidden=!!save.lock&&b.dataset.k!==save.lock.cls;$('cards').style.gridTemplateColumns=save.lock?'minmax(0,170px)':'';
  const h=$('hub');
  if(choosing){
    const di=save.diff??1,c=CLS[selCls],how=HOWPLAY[selCls],mk=(t,k,x)=>{const n=document.createElement(t);if(k)n.className=k;if(x)n.textContent=x;return n};
    $('ovt').textContent='Choose your hero';$('ovt').style.color='';$('ovp').textContent="This save keeps the hero and the difficulty you begin with for good. They can't be changed later, so look around first.";
    const info=mk('div','newsave hinfo');info.append(mk('b','',c.name),mk('p','htag',(how?how[0]+', '+how[1]+'. ':'')+`Health ${c.hp}. Special: ${c.special}.`),mk('p','',c.desc));
    const box=mk('div','newsave begin'),go=mkBtn(`Begin as ${c.name}`+kx(onPad()?'':kp('En')),'go',beginSave),tr=mkBtn('Try this hero','go alt tryb',()=>startTraining(selCls));tr.title='Practise in the training yard, then come back here.';
    if(inputMode==='kb')box.append(mk('p','chkeys',`${kp('L')} and ${kp('R')} or 1-${Object.keys(CLS).length}: look at each hero`));box.append(tr,go);
    h.prepend(info);const dn=mk('p','ddesc',DIFFS[di].d);h.querySelector('.htop')?.append(dn);
    // during the choice only the heroes, the difficulty and these buttons matter
    for(const el of h.querySelectorAll('.shop,.hbtns,.dly,.hstat'))el.style.display='none';
    h.append(box);return}
  if(save.lock){for(const b of h.querySelectorAll('.dbtn')){if(!b.classList.contains('sel'))b.disabled=true;b.title='Difficulty is locked for this save'}
    const n=document.createElement('p');n.className='ddesc';n.textContent=`This save is locked to the ${CLS[save.lock.cls].name} on ${DIFFS[save.lock.diff].n}. To play another, reset it in Save.`;h.querySelector('.htop')?.after(n)}
}}
{const _sr=startRun;startRun=function(...a){if(choosing&&!(typeof trainGo!=='undefined'&&trainGo)){chooseEnter();return}if(save.lock)a[0]=save.lock.cls;return _sr(...a)}}
if(typeof atCamp==='function'&&atCamp())buildHub();
