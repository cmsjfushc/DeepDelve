/* Deepdelve v5.6: boons you choose. Which kept boons come along, a "fits your build" mark on offers, a plain Drop button on the
   pause screen (co-op too), and Ember Shard upgrades that never run dry. */
/* ---------- camp: which kept boons come along ---------- */
let keepOpen=false;
function openKeep(){keepOpen=true;const cls=selCls,el=$('pick'),box=cEl('div','pbox cpick bswap kpick'),all=keepList(cls),S=save.keepSel||(save.keepSel={});
  const sel=new Set((S[cls]||[]).filter(id=>all.includes(id))),head=cEl('p','psub'),row=cEl('div','srow');
  const say=()=>{const free=Math.min(all.length,BOONSTART)-sel.size;head.textContent=sel.size+' of '+BOONSTART+' chosen. '+(free>0?'Your newest boons fill the other '+(free>1?free+' places.':'place.'):'These come with you on your next run.')};
  for(const id of [...all].reverse()){const c=CARD[id],b=cEl('button','sboon keepb rar-'+(c.r||'c'));b.append(cEl('b','',c.n),cEl('small','',(RAR[c.r]||RAR.c).n),cEl('span','',c.d));
    const mark=()=>{b.classList.toggle('sel',sel.has(id));b.setAttribute('aria-pressed',sel.has(id))};mark();
    b.onclick=()=>{if(sel.has(id))sel.delete(id);else if(sel.size>=BOONSTART){sfx('deny');head.textContent='You can bring '+BOONSTART+'. Take one off first.';return}else sel.add(id);S[cls]=[...sel];saveGame();sfx('pick');mark();say()};row.append(b)}
  say();const ft=cEl('div','crow2');ft.append(mkBtn('Clear all','go alt',()=>{S[cls]=[];saveGame();openKeep()}),live(mkBtn('','go',closeKeep),()=>'Done'+kx(backKey())));
  box.append(cEl('h2','','Boons to bring'),head,row,ft);el.replaceChildren(box);el.hidden=false;if(inputMode==='pad')row.querySelector('button')?.focus()}
function closeKeep(){if(!keepOpen)return;keepOpen=false;$('pick').hidden=true;buildHub()}
addEventListener('keydown',e=>{if(keepOpen&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();closeKeep()}},true);
{const _pm=padMenu;padMenu=function(){if(keepOpen)return $('pick');return _pm()}}
{const _sr=startRun;startRun=function(){keepOpen=false;return _sr.apply(this,arguments)}}
{const _bh=buildHub;buildHub=function(){const r=_bh.apply(this,arguments);const dd=$('ov').querySelector('.kboons');
  if(dd&&keepList(selCls).length>BOONSTART&&!dd.querySelector('.kchoose'))dd.prepend(mkBtn('Choose the '+BOONSTART+' you bring','go alt kchoose',openKeep));return r}}
/* ---------- offers: does this boon go with the ones you carry? ---------- */
const FITS=[['burning',/\bburn|flame|\bfire|ember/i],['bleeding',/bleed/i],['poison',/poison|venom/i],['frost',/chill|frost|freez|frozen/i],['lightning',/lightning|thunder/i],['roll',/\broll|dodge/i],['critical hit',/critical/i],['parry',/parr(y|ies)|block/i],
  ['special',/\bspecial\b/i],['flask',/flask/i],['jump',/\bjump|in the air|airborne/i],['combo',/combo|finisher|(third|fourth|fifth|seventh|tenth) hit/i],['low health',/health is below|below (half|a third|a quarter)/i],['armour',/armour/i],['kill',/\bkill|\bslay|slain/i],['gold',/\bgold\b|coins/i],['run speed',/run speed/i],['companion',/servant|recruit|companion|\bbeast\b/i]];
function boonFit(c,own){let best=null;for(const[n,re]of FITS){if(!re.test(c.d||''))continue;const k=own.filter(id=>id!==c.id&&CARD[id]&&re.test(CARD[id].d||'')).length;if(k>=2&&(!best||k>best[1]))best=[n,k]}return best}
new MutationObserver(()=>{if(!picking||!pl)return;const row=$('pick').querySelector('.cpick .crow');if(!row||row.dataset.fit)return;row.dataset.fit=1;const own=pl.cards||[];
  [...row.children].forEach((b,i)=>{const c=picking.offer[i],f=c&&boonFit(c,own);if(f){const s=cEl('span','cfit','Fits your '+f[1]+' '+f[0]+' boons');b.querySelector('.cdesc')?.after(s)}});
  const sub=$('pick').querySelector('.psub');if(sub&&!(typeof duelOn==='function'&&duelOn())){const n=own.length;sub.textContent+=' You carry '+n+' of '+BOONCAP+(n>=BOONCAP?(MP.kind?': your oldest one makes room. To choose, drop one from the pause screen.':', so you will choose one to drop.'):'.')}
}).observe($('pick'),{childList:true,attributes:true,attributeFilter:['hidden']});
/* ---------- co-op: a guest drops a boon; the host holds the list ---------- */
MPH.dropb=(L,m)=>{if(!isHost()||duelOn())return;const p=PLAYERS.find(q=>q.lid===L.id&&!q.gone);if(!p||!p.cards.includes(m.id))return;const o=pl;pl=p;try{dropBoon(m.id,1)}finally{pl=o}};
/* ---------- Ember Shards: one lasting upgrade at each of the camp folk, open once floor 11 is reached ---------- */
const EMB={smith:{id:'em_dmg',n:'Ember-forged edge',d:'+2% damage'},alch:{id:'em_hp',n:'Ember tonic',d:'+6 maximum health'},lib:{id:'em_crit',n:'Ember sight',d:'+1% critical hit chance'},cart:{id:'em_gold',n:'Ember compass',d:'+4% gold from foes'}},EMBMAX=20;
const embL=id=>{const s=ownSave();return Math.min(EMBMAX,+((s&&s.meta&&s.meta[id])||0)||0)};
for(const F of FOLK){const E=EMB[F.k];if(!E)continue;const o=F.ups;F.ups=()=>{const L=o();if(forgeDeep()<11&&!embL(E.id))return L;const l=embL(E.id);
  return L.concat({id:E.id,n:E.n+(l?', level '+l:''),d:E.d+' per level, up to level '+EMBMAX+'.'+(l<EMBMAX?' Can be bought again and again.':''),cost:8+3*l,has:()=>l>=EMBMAX,buy:()=>{const m=save.meta||(save.meta={});m[E.id]=embL(E.id)+1}})}}
{const _s=stats;stats=function(p){const s=_s(p);s.dmg+=.02*embL('em_dmg');s.hp+=6*embL('em_hp');s.crit+=.01*embL('em_crit');const g=embL('em_gold');if(g)s.goldX=(s.goldX||1)*(1+.04*g);return s}}
