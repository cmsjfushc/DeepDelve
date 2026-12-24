/* Deepdelve: a guide for new players. On a new save's first run, a small card at the bottom of the screen
   walks through moving, jumping, attacking, rolling and the special, one step at a time; each step ends
   when you do it. Later tips show once, when they first matter: the flask, the glow before a blow, the
   first boss, the first boon pick and camp. Settings > Tips for new players turns it off; turning it back
   on shows the tips again. The first two runs are a little gentler: on floors 1-5 foes hit 25% softer and a fall costs half.
   Not in daily runs, duels or the training yard. Saved in save.tut ({s: step, f: tips shown, done}). */
let gEl=null,gCur=null,gT=0,gStart=null,gTipsWas=SET.tips;
function tutState(){if(!save.tut)save.tut=(save.runs||0)>=3?{done:1,f:{}}:{s:0,f:{}};if(!save.tut.f)save.tut.f={};return save.tut}
function guideFree(){return !training&&!daily&&!(typeof duelOn==='function'&&duelOn())}
function guideOn(){return SET.tips!==false&&guideFree()}
/* "A and D, or ← and →": every pair of keys that walks */
function walkKeys(){const of=a=>Object.keys(KM).filter(k=>KM[k]===a).map(keyName).reverse(),l=of('L'),r=of('R'),n=Math.min(l.length,r.length,2),p=[];for(let i=0;i<n;i++)p.push(l[i]+' and '+r[i]);return p.join(', or ')||kp('L')+' and '+kp('R')}
/* the edge of a pit close ahead: how far to walk to reach the far side */
let gPit=0,gHit=-99;
function pitAhead(){if(!pl.onGround)return 0;const x0=Math.floor((pl.x+5)/TS),d=pl.face;for(let i=1;i<=5;i++){const x=x0+i*d;if(x<1||x>=LW-1)return 0;if(gnd[x]<0){let e=x;while(e>0&&e<LW-1&&gnd[e]<0)e+=d;return e*TS+8}}return 0}
const GSTEPS=[
 {h:'Move',t:()=>onTouch()?'Drag the stick to walk.':onPad()?'Use the left stick to walk.':`Use ${walkKeys()} to walk.`,ok:()=>gStart!==null&&Math.abs(pl.x-gStart)>48},
 {h:'Jump',t:()=>`${kpress('J')} to jump, and again in the air to jump higher.`,ok:()=>!pl.onGround&&pl.vy<-1},
 {h:'Attack',t:()=>inputMode==='kb'?`Click or press ${kp('A')}. Hold it for a stronger attack.${mouse.on&&SET.attackDir==='mouse'?' You strike toward the mouse.':''}`:`${kpress('A')}. Hold it for a stronger attack.`,ok:()=>['atk','charge','flame','dstab'].includes(pl.state)},
 {h:'Roll',t:()=>`${kpress('O')}. Roll just as a blow lands to dodge it.`,ok:()=>pl.state==='roll'},
 {h:()=>CLS[pl.cls].special,t:()=>`${kpress('S')} to use your special move. It recharges after each use.`,wait:()=>pl.scd===0,ok:()=>pl.scd>0},
 {h:'Onward',t:()=>'Head right to the boss. Its gate stays shut until you beat enough foes. The number left is under your health.',time:480}];
const GTIPS={
 pit:{when:()=>depth<=3&&(save.runs||0)<3&&pl.state!=='hurt'&&(gPit=pitAhead())>0,h:'A pit',t:()=>`${kpress('J')} at the edge, and again in the air, to get across. A fall hurts.`,ok:()=>pl.onGround&&gPit&&Math.abs(pl.x+5-gPit)<24,time:480},
 gate:{when:()=>typeof sealed==='function'&&sealed()&&ARN.sB,h:'The boss gate',t:()=>`The boss waits behind it. Beat ${ARN.sL} more ${ARN.sL===1?'foe':'foes'} on this floor to open it. A gold arrow helps you find them.`,ok:()=>!sealed(),time:600},
 flask:{when:()=>pl.hp<pl.max*.6&&pl.pot>0&&pl.state!=='dead',h:'Flask',t:()=>`${kpress('F')} to drink and heal. Each new floor gives one back.`,ok:()=>pl.state==='drink',time:900},
 glow:{when:()=>pl.state==='hurt'&&tk-gHit<30,h:'Read the glow',t:()=>fam(pl)==='knight'?`Foes glow before they strike. White: ${kpress('B').replace(/^./,c=>c.toLowerCase())} to parry it. Red: roll away.`:'Foes glow before they strike. When you see it, roll away.',time:480},
 blade:{when:()=>hazards.some(h=>h.k==='blade'&&h.x-pl.x>30&&h.x-pl.x<150&&Math.abs(h.y+h.len-(pl.y+pl.h))<60),h:'Swinging blade',t:()=>`Wait for it to swing away, then run under it, or ${kpress('O').replace(/^./,c=>c.toLowerCase())} as it comes down to roll through.`,time:420},
 boss:{when:()=>boss&&boss.aggro&&!boss.dead,h:'A boss',t:()=>'Learn its moves, hit it between them, and drink when you are low.',time:420}};
function guideShow(h,t){if(!gEl){gEl=cEl('div','');gEl.id='guide';gEl.setAttribute('role','status');gEl.setAttribute('aria-live','polite')}
  if(!gEl.isConnected)$('frame').append(gEl);const b=cEl('b','',typeof h==='function'?h():h);gEl.replaceChildren(b,cEl('span','',t));gEl.hidden=false}
function guideHide(){if(gEl)gEl.hidden=true;gCur=null}
function guideTick(){
  if(SET.tips!==false&&gTipsWas===false){save.tut={s:0,f:{}};saveGame()}gTipsWas=SET.tips;
  if(mode!=='play'||!pl||!guideOn()||(typeof paused!=='undefined'&&paused)||(typeof picking!=='undefined'&&picking)||!$('pick').hidden){if(gEl&&!gEl.hidden)gEl.hidden=true;return}
  if(gCur&&gEl&&gEl.hidden)gEl.hidden=false;
  const T=tutState();if(gStart===null)gStart=pl.x;
  if(gCur&&gCur.step&&!T.f.pit&&GTIPS.pit.when())guideHide();// a pit can't wait: its card comes first, then the step goes on
  // the shut gate can't wait either: it goes over whatever card is up
  if(gCur&&gCur.k!=='gate'&&!T.f.gate&&GTIPS.gate.when())guideHide();
  if(gCur){gT++;const c=gCur.c;const done=(c.ok&&c.ok())||(c.time&&gT>=c.time);
    if(done){if(gCur.step)T.s++;else T.f[gCur.k]=1;if(T.s>=GSTEPS.length&&!T.done)T.done=1;saveGame();
      if(gCur.step&&!c.time){gEl.classList.add('gok');setTimeout(()=>gEl&&gEl.classList.remove('gok'),400)}guideHide()}
    else if(!gCur.step||!c.time){const s=gEl.querySelector('span'),t=c.t();if(s.textContent!==t)s.textContent=t}return}
  if(pl.state==='dead')return;
  for(const k of['gate',...Object.keys(GTIPS)])if(!T.f[k]&&GTIPS[k].when()){gCur={k,c:GTIPS[k]};gT=0;guideShow(GTIPS[k].h,GTIPS[k].t());return}
  if(!T.done&&depth===1&&T.s<GSTEPS.length){const c=GSTEPS[T.s];if(c.wait&&!c.wait())return;gCur={step:1,c};gT=0;guideShow(c.h,c.t())}}
{const _t=tick;tick=function(){FEEL.pitDmg=pl&&gentle()?PITDMG/2:PITDMG;const r=_t.apply(this,arguments);try{guideTick()}catch(e){}return r}}
{const _sr=startRun;startRun=function(){gStart=null;guideHide();return _sr.apply(this,arguments)}}
/* a new save's first run: floor 1 has no pit in its first 20 tiles */
function easyStart(){return depth===1&&!(save.runs>0)&&guideFree()&&!weekly}
/* the first two runs are gentler on the first five floors */
function gentle(){return guideFree()&&(save.runs||0)<2&&depth<=5}
{const _hp=hurtPlayer;hurtPlayer=function(d,...a){if(gentle()&&d>1)d=Math.max(1,Math.round(d*.75));if(d>0&&!a[1])gHit=tk;return _hp.call(this,d,...a)}}
const PITDMG=FEEL.pitDmg;
/* the first boon pick says what boons are */
{const _sc=showCards;showCards=function(done){const r=_sc.apply(this,arguments);try{const T=tutState(),box=$('pick');
  if(SET.tips!==false&&guideFree()&&!T.f.boon&&box&&!box.hidden&&!box.querySelector('.gnote')){T.f.boon=1;saveGame();
    const n=cEl('p','gnote','Boons make you stronger as you go down. Pacts give power at a cost, and last only this run.');
    (box.querySelector('.psub')||box.querySelector('h2'))?.after(n)}}catch(e){}return r}}
/* a new player's camp starts with fewer tabs: until a second run is over, a tab shows only once it has a use */
function campTabHidden(k){if(!save.lock||save.runs>=2)return false;
  return k==='trials'||k==='folk'&&!save.shards&&!Object.keys(save.meta||{}).length||k==='crew'&&!(save.crew||[]).length&&!(typeof CPRICE!=='undefined'&&save.gold>=CPRICE[0])}
{const _st=showTab;showTab=function(){if(campTabHidden(campTab))campTab='forge';for(const t of $('ov').querySelectorAll('.ctab'))t.hidden=campTabHidden(t.dataset.k.slice(4));return _st.apply(this,arguments)}}
/* camp, after the first runs: where the gold and skill points go */
{const _bh=buildHub;buildHub=function(){const r=_bh.apply(this,arguments);try{const T=tutState(),h=$('hub');
  if(SET.tips!==false&&(save.runs||0)>=1&&(save.runs||0)<=2&&h&&!$('ov').querySelector('.gnote.camp')){
    const n=cEl('p','gnote camp',`Gold you bring back buys upgrades at the Forge. Levels give skill points. ${kpress('T')} to spend them.`+((save.runs||0)<2?' More of camp opens up as you play.':''));
    /* inside the Forge tab: put at the top of #hub it pushed the menu links under the tabs, so Save couldn't be clicked */
    const pg=$('ov').querySelector('.cpage[data-p=forge]');if(pg)pg.prepend(n)}}catch(e){}return r}}
/* the first deaths: say what is kept, and point at the first thing the gold can buy */
{const _bh=buildHub;buildHub=function(){const r=_bh.apply(this,arguments);try{const ov=$('ov'),row=ov.querySelector('.resbtns'),R=save.cls[selCls];
  ov.querySelector('.gnote.fell')?.remove();
  if(SET.tips!==false&&row&&mode==='dead'&&guideFree()&&(save.runs||0)<=3){
    const w=R.wep+1,buy=[w<CLS[selCls].weps.length&&[WPRICE[w],CLS[selCls].weps[w]],ARM[save.armor+1]&&[ARM[save.armor+1].c,ARM[save.armor+1].n]].find(x=>x&&x[0]<=save.gold);
    const n=cEl('p','gnote fell','You keep your gold, your level and your boons. '+(buy?`You can afford a better ${w<CLS[selCls].weps.length&&buy[1]===CLS[selCls].weps[w]?'weapon':'armour'} now: ${buy[1]}, ${buy[0]} gold at the Forge.`:'Gold buys better gear at the Forge in camp.')+(R.pts>0?' You also have a skill point to spend.':''));
    $('runstats').before(n);if(buy||R.pts>0){const[c,d]=row.children;c.classList.remove('alt');c.textContent='Spend it in camp';c.addEventListener('click',()=>{const p=ov.querySelector('.cpanel');if(p)ov.scrollTop+=p.getBoundingClientRect().top-ov.getBoundingClientRect().top});d?.classList.remove('descend');d?.classList.add('alt')}}}catch(e){}return r}}
