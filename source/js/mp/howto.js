/* Deepdelve: multiplayer how-to-play page, and the sounds for players joining, falling, reviving and winning (task 15). */
const MPHELP=[
  ['Online',[
    'Open Multiplayer, pick Host Co-op, and send your friends the 5-letter room code.',
    'They open the same game, pick Join Co-op and type the code. Up to 4 can play.',
    'Everyone presses Ready, then the host presses Start.',
    'When a friend falls, stand next to them and hold Down to revive them.',
    'If you drop out, join the same code again to get your hero back.']],
  ['Duels',[
    'Pick Duels to fight your friends. The last one standing wins the round.',
    'Gear is the same for everyone, and it never changes your save.',
    'White wind-ups can be parried. Red ones can\'t, so roll.',
    'Five quick hits in a row knock you clear, with a moment of safety.',
    'The host sets the arena, the hazards and how many rounds win.']],
  ['Can\'t connect?',[
    'Online play is blocked on claude.ai. Play on the Deepdelve website or itch.io instead.',
    'Check the code, and that your friend is still in their lobby.',
    'Both of you should reload the page, so you have the same version.',
    'School and work networks often block this. Try home Wi-Fi or a phone hotspot.',
    'Keep the host\'s game open and in front. If the host leaves, the run ends for everyone.',
    'Players connect directly to each other, so only share codes with people you trust.']]];
let mpHelpTab=0;
{const _bt=buildTitle;buildTitle=function(){
  if(titleSub==='mphelp'){
    const box=cEl('div','tmenu tcred mphelp');box.append(cEl('h2','','How to play together'));
    const tabs=cEl('div','mptabs');MPHELP.forEach(([n],i)=>{const b=mkBtn(n,'chip'+(i===mpHelpTab?' sel':''),()=>{mpHelpTab=i;buildTitle();$('title').querySelectorAll('.mptabs button')[i]?.focus()});b.setAttribute('aria-pressed',i===mpHelpTab);tabs.append(b)});
    const ul=cEl('ul','');for(const t of MPHELP[mpHelpTab][1])ul.append(cEl('li','',t));
    box.append(tabs,ul,mkBtn('Back','tbtn',()=>{titleSub='mp';buildTitle()}));$('title').replaceChildren(box);box.querySelector('.chip.sel')?.focus();return}
  _bt();
  if(titleSub==='mp'){const box=$('title').querySelector('.tmenu'),back=[...box.querySelectorAll('button')].find(b=>b.textContent==='Back');
    box.insertBefore(mkBtn('How to play','tbtn',()=>{titleSub='mphelp';buildTitle()}),back)}}}

/* ---------- sounds ---------- */
Object.assign(SFX,{
  mpjoin(){tn('triangle',392,392,.22,.1);tn('triangle',587,587,.34,.1,.11)},
  mpleave(){tn('triangle',494,494,.2,.08);tn('triangle',330,320,.4,.08,.12)},
  mpdown(){tn('sine',110,42,.7,.32);nz(.3,'lowpass',700,80,1,.35);tn('triangle',311,196,.8,.09,.12)},
  mprevive(){[330,440,554,740].forEach((f,i)=>tn('triangle',f,f,.45,.085,i*.08));nz(.6,'highpass',2600,6500,.8,.05)},
  mpround(){nz(.35,'lowpass',900,70,1,.45);[294,370,440,587].forEach((f,i)=>tn('sawtooth',f,f,.55,.035,.1+i*.06))}});
/* play the new sound where an older shared one was used */
let sfxSwap=null;
{const _s=sfx;sfx=function(n,x){const k=sfxSwap&&sfxSwap[n]||n;return x==null?_s(k):_s(k,x)}}
const withSfx=(m,f)=>{const o=sfxSwap;sfxSwap=m;try{return f()}finally{sfxSwap=o}};
{const _f=revive;revive=function(p,by){return withSfx({level:'mprevive'},()=>_f(p,by))}}
{const _f=coopDowned;coopDowned=function(){return withSfx({hurt:'mpdown'},()=>_f())}}
{const _f=MPH.hi;MPH.hi=(L,m)=>withSfx({pickup:'mpjoin'},()=>_f(L,m))}
{const _f=mpPlayerLeft;mpPlayerLeft=function(L,why){return withSfx({ui:'mpleave'},()=>_f(L,why))}}
/* friends who joined hear others come and go as well */
{const _f=MPH.lob;MPH.lob=(L,m)=>{const a=LOBBY?LOBBY.players.length:0,r=_f(L,m),b=LOBBY?LOBBY.players.length:0;if(a&&b!==a)sfx(b>a?'mpjoin':'mpleave');return r}}
/* winning a round: its own sound, and a burst of light around the winners */
{const _f=duelTick;duelTick=function(){const st=DUEL&&DUEL.st,r=withSfx({vanq:'mpround'},()=>_f());
  if(DUEL&&st==='fight'&&DUEL.st==='rend'&&DUEL.rw>=0)for(const p of PLAYERS)if(!p.spec&&p.state!=='dead'&&teamOf(p)===DUEL.rw){burst(p.x+5,p.y+12,p.col||'#e0b464',26,{sp:2.6,glow:1,life:40,g:-.03});rings.push({x:p.x+5,y:p.y+12,r:40,t:0,c:'224,180,100'})}
  return r}}
/* title.js draws the menu before these files load, so draw it again now that Multiplayer exists */
if(titleOn)buildTitle();
