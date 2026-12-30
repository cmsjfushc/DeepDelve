/* v6.7: cards with the camp folk (asked for by a player). Five-card draw against one of them, for camp gold only:
   both ante, you hold what you like and draw once, the better hand takes both antes. A day's winnings are capped, so
   it stays a game and not a gold mine. Opened from the Camp folk tab; it borrows the folk window (folkOpen). */
const PK={ante:[10,25,50],cap:500,S:null};
const PKR=['2','3','4','5','6','7','8','9','10','J','Q','K','A'],PKS=['♠','♥','♦','♣'];
const PKN=['High card','Pair','Two pair','Three of a kind','Straight','Flush','Full house','Four of a kind','Straight flush'];
/* a hand's strength as a list to compare, first the kind of hand */
function pkRank(h){const v=h.map(c=>c%13).sort((a,b)=>b-a),n={};for(const x of v)n[x]=(n[x]||0)+1;
  const g=Object.keys(n).map(Number).sort((a,b)=>n[b]-n[a]||b-a),flush=h.every(c=>(c/13|0)===(h[0]/13|0));
  let hi=-1;if(g.length===5){if(v[0]-v[4]===4)hi=v[0];else if(v.join()==='12,3,2,1,0')hi=3}
  const k=hi>=0&&flush?8:n[g[0]]===4?7:n[g[0]]===3&&n[g[1]]===2?6:flush?5:hi>=0?4:n[g[0]]===3?3:n[g[0]]===2&&n[g[1]]===2?2:n[g[0]]===2?1:0;
  return[k,...(hi>=0?[hi]:g)]}
const pkCmp=(a,b)=>{const x=pkRank(a),y=pkRank(b);for(let i=0;i<Math.max(x.length,y.length);i++)if((x[i]??-1)!==(y[i]??-1))return(x[i]??-1)-(y[i]??-1);return 0};
/* the folk keep their pairs and better, else their two highest */
function pkFolkDraw(h,deck){const n={};for(const c of h)n[c%13]=(n[c%13]||0)+1;if(pkRank(h)[0]>=4)return h;
  const keep=Object.values(n).some(x=>x>1)?h.filter(c=>n[c%13]>1):[...h].sort((a,b)=>b%13-a%13).slice(0,2);
  return[...keep,...deck.splice(0,5-keep.length)]}
function pkDay(){const d=new Date().toDateString(),P=save.poker&&save.poker.day===d?save.poker:(save.poker={day:d,won:0});return P}
function pkDeal(bet){if(save.gold<bet){sfx('deny');return}if(pkDay().won>=PK.cap){sfx('deny');return}
  const deck=[...Array(52).keys()];for(let i=51;i>0;i--){const j=Math.random()*(i+1)|0;[deck[i],deck[j]]=[deck[j],deck[i]]}
  save.gold-=bet;pkDay().won-=bet;saveGame();sfx('pick');
  PK.S={...PK.S,bet,deck,mine:deck.splice(0,5),theirs:deck.splice(0,5),hold:[0,0,0,0,0],done:false,say:''};pkDraw()}
function pkFinish(){const S=PK.S;if(!S||S.done||!S.mine)return;
  S.mine=S.mine.map((c,i)=>S.hold[i]?c:S.deck.shift());S.theirs=pkFolkDraw(S.theirs,S.deck);S.done=true;
  const r=pkCmp(S.mine,S.theirs),back=r>0?S.bet*2:r===0?S.bet:0;save.gold+=back;pkDay().won+=back;saveGame();
  S.say=`${PKN[pkRank(S.mine)[0]]} against ${PKN[pkRank(S.theirs)[0]].toLowerCase()}. `+(r>0?`You win ${S.bet} gold.`:r<0?`You lose ${S.bet} gold.`:'A draw: your gold comes back.');
  sfx(r>0?'coin':r<0?'deny':'pick');pkDraw()}
function pkCard(c,hidden,on,fn){const b=document.createElement(fn?'button':'div'),red=!hidden&&((c/13|0)===1||(c/13|0)===2);
  b.style.cssText=`min-width:52px;height:76px;border-radius:7px;border:2px solid ${on?'var(--acc)':'#6a6250'};background:${hidden?'#3a2a34':'#efe6cc'};color:${red?'#a8202a':'#1a1612'};font:700 19px "Alegreya Sans",sans-serif;display:flex;align-items:center;justify-content:center;transform:translateY(${on?'-6px':'0'});padding:0 4px`;
  b.textContent=hidden?'?':PKR[c%13]+PKS[c/13|0];if(fn){b.onclick=fn;b.setAttribute('aria-pressed',on?'true':'false')}return b}
function pkDraw(){if(folkOpen!=='poker')return;const S=PK.S,F=FOLK.find(f=>f.k===S.who)||FOLK[0],el=$('pick'),box=cEl('div','pbox folkbox');box.style.setProperty('--fc',F.col);
  const row=()=>{const d=cEl('div','');d.style.cssText='display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin:8px 0';return d};
  box.append(cEl('h2','','Cards with '+F.n),cEl('p','psub',`Five-card draw. You have ${nf(save.gold)} gold.`));
  if(S.mine){const t=row();S.theirs.forEach(c=>t.append(pkCard(c,!S.done)));const m=row();
    S.mine.forEach((c,i)=>m.append(pkCard(c,false,!S.done&&S.hold[i],S.done?null:()=>{S.hold[i]^=1;pkDraw();$('pick').querySelectorAll('[aria-pressed]')[i]?.focus()})));
    box.append(t,m,cEl('p','psub',S.done?S.say:`Pick the cards to keep, then draw. Ante ${S.bet} gold.`))}
  const acts=row();
  if(S.mine&&!S.done)acts.append(mkBtn('Draw','go',pkFinish));
  else if(pkDay().won>=PK.cap)box.append(cEl('p','psub','The camp folk have lost enough for one day. Come back tomorrow.'));
  else for(const a of PK.ante){const b=mkBtn('Ante '+a+' gold','go alt',()=>pkDeal(a));if(save.gold<a)b.disabled=true;acts.append(b)}
  box.append(acts,live(mkBtn('','go alt',closeFolk),()=>'Back to camp'+kx(backKey())));el.replaceChildren(box);el.hidden=false;
  if(inputMode==='pad')box.querySelector('button:not([disabled])')?.focus()}
function openPoker(){const who=PK.S&&PK.S.mine&&!PK.S.done?PK.S.who:pick(FOLK).k;folkOpen='poker';if(!(PK.S&&PK.S.mine&&!PK.S.done))PK.S={who};pkDraw()}
{const _bh=buildHub;buildHub=function(){const r=_bh.apply(this,arguments);try{const pg=$('ov').querySelector('.cpage[data-p=folk]');
  if(pg&&!pg.querySelector('.pokerb')){const b=mkBtn('Play cards with the camp folk','go alt pokerb',openPoker);pg.append(b)}}catch(e){}return r}}
