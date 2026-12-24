/* Deepdelve: camp layout. Every module still builds its own pieces into #hub; this sorts them into
   one screen: a purse and menu links on top, the hero on the left, a tabbed panel on the right
   and a single Descend button. After a run the result is shown on its own first. */
let campTab='forge';
const CTABS=[['forge','Forge'],['folk','Camp folk'],['trials','Challenges'],['records','Records']];
const campBtnKey=b=>(b.dataset.k||b.textContent.split(/[·(\d]/)[0].trim());
{const _bh=buildHub;buildHub=function(){
  const ov=$('ov'),cards=$('cards'),hub=$('hub');
  const fa=document.activeElement,fk=fa&&fa.tagName==='BUTTON'&&ov.contains(fa)?campBtnKey(fa):null;
  if(cards.parentNode!==ov)ov.insertBefore(cards,hub);// ui.js replaces #hub's children: keep the hero cards out of the way
  _bh();layCamp();
  if(fk){const m=[...ov.querySelectorAll('button')].find(b=>b.offsetParent&&campBtnKey(b)===fk);if(m)m.focus()}
}}
function cEl(t,c,x){const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n}
function layCamp(){
  const ov=$('ov'),hub=$('hub'),cards=$('cards');
  const res=!$('runstats').hidden,ch=typeof choosing!=='undefined'&&choosing;
  ov.classList.toggle('result',res&&!ch);ov.classList.toggle('choose',ch);ov.classList.toggle('camp',!res&&!ch);ov.classList.toggle('locked',!!save.lock);
  if(ch)return;
  const q=s=>hub.querySelector(s),B=[...(q('.hbtns')?.children||[])],find=re=>B.find(b=>re.test(b.textContent));
  const go=B.find(b=>b.classList.contains('go')&&!b.classList.contains('alt'));
  const f1=find(/^Start from floor 1/);
  if(res){
    const row=cEl('div','resbtns');
    row.append(mkBtn('Return to camp','go alt',()=>{$('runstats').hidden=true;ov.querySelector('.rushres')?.remove();buildHub();ov.scrollTop=0;ov.querySelector('.cfoot .descend')?.focus({preventScroll:true})}));
    if(go){go.textContent=go.textContent.replace(/^Descend as \w+/,'Descend again');row.append(go)}
    hub.replaceChildren(row);return}
  const r=save.cls[selCls],c=CLS[selCls];
  /* top bar: purse and menu links */
  const top=cEl('div','ctop'),purse=cEl('div','purse');
  const coin=(n,v,cl)=>{const s=cEl('span',cl);s.append(cEl('b','',v),' '+n);return s};
  purse.append(coin('gold',nf(save.gold),'pg'),coin('ember shards',nf(save.shards),'ps'));
  const links=cEl('nav','clinks');
  for(const b of [find(/^Settings/),find(/^Save$/),find(/^Title/)])if(b){b.className='lnk'+(b.classList.contains('ttl')?' ttl':'');b.textContent=b.textContent.replace(/\s*·\s*/,' ');links.append(b)}
  top.append(purse,links);
  /* hero column */
  const hero=cEl('section','chero');
  const big=cEl('canvas','cbig');big.width=big.height=300;
  const id=cEl('div','cid');id.append(cEl('h3','',c.name),cEl('p','',`Level ${r.lvl}`+(r.pts?`, ${nf(r.pts)} skill point${r.pts>1?'s':''} to spend`:'')));
  const kit=cEl('dl','ckit');
  const row=(k,v)=>{kit.append(cEl('dt','',k),cEl('dd','',v))};
  row('Weapon',c.weps[r.wep]);row('Armour',ARM[save.armor].n);row('Flasks',String(flaskMax()));row('Special',c.special);
  const hb=cEl('div','chb');const sk=find(/^Skills/),tr=find(/^Training/);
  if(sk){sk.textContent='Skills'+(r.pts?` (${r.pts})`:'');hb.append(sk)}if(tr)hb.append(tr);
  hero.append(cards,big,id,kit,hb);
  const note=q('.ddesc');if(note)hero.append(note);
  /* tabbed panel */
  const panel=cEl('section','cpanel'),tabs=cEl('div','ctabs'),body=cEl('div','cbody');tabs.setAttribute('role','tablist');
  const pages={};
  for(const[k,n]of CTABS){const t=cEl('button','ctab',n);t.dataset.k='tab-'+k;t.setAttribute('role','tab');t.onclick=()=>{campTab=k;showTab()};tabs.append(t);pages[k]=cEl('div','cpage');pages[k].dataset.p=k}
  // forge
  const shop=q('.shop');if(shop){for(const b of shop.querySelectorAll('button'))b.textContent=b.textContent.replace(/^Buy · /,'');pages.forge.append(cEl('p','plead','Better gear for every run. Weapons are for this hero; armour and flasks are shared.'),shop)}
  for(const b of pages.forge.querySelectorAll('button:disabled')){const m=b.textContent.replace(/,/g,'').match(/^(\d+) gold/);if(m&&+m[1]>save.gold)b.title='You need '+nf(+m[1]-save.gold)+' more gold'}
  // camp folk
  const folk=q('.folkrow');if(folk){folk.querySelector('.shardc')?.remove();pages.folk.append(cEl('p','plead','Spend Ember Shards on lasting upgrades. Shards drop from bosses, mini-bosses and some elites.'),folk)}
  // challenges
  const dr=q('.diffs');if(dr){const d=cEl('div','pblock');d.append(cEl('h4','','Difficulty'),dr,cEl('p','dnote',DIFFS[save.diff??1].d));pages.trials.append(d)}
  const heat=q('.heatp');if(heat){heat.open=true;const d=cEl('div','pblock');d.append(cEl('h4','','Heat'),cEl('p','dnote',(heat.querySelector('summary small')?.textContent||'').trim()),heat);pages.trials.append(d)}
  const dly=q('.dly');if(dly){const d=cEl('div','pblock');d.append(cEl('h4','','Daily run'),dly);pages.trials.append(d)}
  const rush=find(/^Boss Rush/);if(rush){const d=cEl('div','pblock');d.append(cEl('h4','','Boss Rush'),rush);pages.trials.append(d)}
  // records
  const rec=cEl('div','rlist');
  for(const[re,d]of[[/^Achievements/,'Feats you have earned'],[/^Bestiary/,'Every foe you have met, and lore pages'],[/^Wardrobe/,'Capes and weapon glows'],[/^Watch the ending/,'See the end of the deepest road again']]){const b=find(re);if(!b)continue;
    const m=b.textContent.match(/^(\w+)\s+(\d+\/\d+)/);b.className='rrow';const nm=m?m[1]:b.textContent;b.textContent='';b.append(cEl('b','',nm),cEl('span','',d),cEl('em','',m?m[2]:''));rec.append(b)}
  pages.records.append(rec);
  for(const[k]of CTABS)body.append(pages[k]);
  panel.append(tabs,body);
  /* footer */
  const foot=cEl('div','cfoot');
  const hint=cEl('span','chint',onTouch()?'':(save.lock||onPad()?'':'1-'+Object.keys(CLS).length+' picks a hero, ')+kp('T')+' opens skills, '+kp(inputMode==='pad'?'P':'En')+' descends');
  if(f1){f1.className='lnk';foot.append(f1)}
  foot.prepend(hint);if(go){go.classList.add('descend');foot.append(go)}
  hub.replaceChildren(top,hero,panel,foot);
  showTab();
}
function showTab(){const ov=$('ov');for(const t of ov.querySelectorAll('.ctab')){const on=t.dataset.k==='tab-'+campTab;t.classList.toggle('sel',on);t.setAttribute('aria-selected',on)}
  for(const p of ov.querySelectorAll('.cpage'))p.hidden=p.dataset.p!==campTab}
{const _dp=drawPreviews;drawPreviews=function(){_dp();const c=document.querySelector('#ov.camp .cbig');if(!c)return;const src=document.querySelector('#cards .card.sel canvas')||document.querySelector('#cards .card:not([hidden]) canvas');if(!src)return;const g=c.getContext('2d');g.clearRect(0,0,300,300);g.drawImage(src,0,0,300,300)}}
for(const b of document.querySelectorAll('#cards .card b'))b.textContent=b.textContent.replace(/^\d\.\s*/,'');
if(typeof atCamp==='function'&&atCamp())buildHub();
