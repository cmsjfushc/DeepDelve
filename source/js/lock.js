/* Deepdelve: a new save picks one hero and one difficulty, and keeps them for good.
   Saves made before this rule (with progress already in them) keep their free choice. */
const freshSave=s=>!s.lock&&!(s.runs>0)&&!(s.gold>0)&&Object.values(s.cls).every(c=>(c.lvl||1)<=1&&!c.xp&&!c.wep);
let choosing=freshSave(save);
function lockedDiff(){return save.lock?save.lock.diff:save.diff??1}
{const _bh=buildHub;buildHub=function(){
  if(save.lock){selCls=save.lock.cls;if(save.diff!==save.lock.diff){save.diff=save.lock.diff;saveGame()}DIF=DIFFS[save.diff]}
  _bh();
  for(const b of document.querySelectorAll('#cards .card'))b.hidden=!!save.lock&&b.dataset.k!==save.lock.cls;$('cards').style.gridTemplateColumns=save.lock?'minmax(0,170px)':'';
  const h=$('hub');
  if(choosing){
    const di=save.diff??1,box=document.createElement('div');box.className='newsave';
    const t=document.createElement('b');t.textContent='Begin a new save';
    const p=document.createElement('p');p.textContent=`Choose your hero${onPad()?'':' (1-'+Object.keys(CLS).length+')'} and a difficulty above. This save will keep that hero and that difficulty for good — they can't be changed later. Chosen: ${CLS[selCls].name}, ${DIFFS[di].n}.`;
    const go=mkBtn(`Begin as ${CLS[selCls].name} · ${DIFFS[di].n}`,'go',()=>{save.lock={cls:selCls,diff:di};save.diff=di;saveGame();choosing=false;buildHub();$('hub').querySelector('.go')?.focus()});
    box.append(t,p,go);
    // during the choice only the hero cards, difficulty buttons and the begin button matter
    for(const el of h.querySelectorAll('.shop,.hbtns,.dly,.hstat'))el.style.display='none';
    h.append(box);return}
  if(save.lock){for(const b of h.querySelectorAll('.dbtn')){if(!b.classList.contains('sel'))b.disabled=true;b.title='Difficulty is locked for this save'}
    const n=document.createElement('p');n.className='ddesc';n.textContent=`This save is locked to the ${CLS[save.lock.cls].name} on ${DIFFS[save.lock.diff].n}. To play another, reset it in Save.`;h.querySelector('.htop')?.after(n)}
}}
{const _sr=startRun;startRun=function(...a){if(choosing){toast('Choose your hero and difficulty first');return}if(save.lock)a[0]=save.lock.cls;return _sr(...a)}}
if(typeof atCamp==='function'&&atCamp())buildHub();
