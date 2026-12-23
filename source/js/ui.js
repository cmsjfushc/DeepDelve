/* Deepdelve: Run flow, skill tree, camp and class select. */
/* =========================== flow =========================== */
function startRun(cls,fl=1,dly=false){
  daily=dly;DIF=DIFFS[dly?1:(save.diff??1)];depth=fl;pl=newPlayer(cls);newRunStats(cls,fl);$('runstats').hidden=true;genLevel();mode='play';setPaused(false);treeOpen=false;$('ov').hidden=true;$('tree').hidden=true;$('hud').hidden=false;fade=1;fadeTo=0;hudKey='';
  toast('Floor '+depth,FLOORS[depth-1]);
}
function nextFloor(){mode='trans';fadeTo=1;sfx('door');achFloorClear();if(RS){RS.floorTaken=0;RS.bossFlask=0}onFaded=()=>{depth++;if(pl.pot<pl.potMax)pl.pot++;showCards(()=>{genLevel();cardOnFloor();mode='play';fadeTo=0;toast('Floor '+depth,FLOORS[depth-1])})}}
function endRun(won){
  mode=won?'win':'dead';$('bossbar').hidden=true;$('hud').style.opacity='';
  if(won){pl.state='won';burst(pl.x+5,pl.y,'#ff4fa3',60,{sp:4,glow:1,life:60});doShake(10)}
  if(depth>best){best=depth;try{localStorage.setItem(bestKey(SLOT),best)}catch(e){}}
  if(RS)RS.maxFloor=depth;if(won)achFloorClear();const earned=Math.round((pl.gold+(won?200:0))*DIF.gold);save.gold+=earned;save.runs++;syncPl();achRunEnd(won);const dsc=daily?recordDaily(won):null;
  setTimeout(()=>{
    $('ovt').textContent=won?'Victory':'You have fallen';$('ovt').style.color=won?'#c9a24a':'#9e2a36';
    $('ovp').textContent=(won?`The Amulet of Embers is yours. ${pl.kills} ${pl.kills===1?"foe":"foes"} slain.`
      :`${pl.cause||'Slain'} on floor ${depth}, ${FLOORS[depth-1]}. ${pl.kills} ${pl.kills===1?"foe":"foes"} slain.`)+` You bring back ${nf(earned)} gold. `+(dsc!==null?`Daily score: ${nf(dsc)}.`:'Arm yourself and descend again.');
    showRunStats(won,earned);selCls=pl.cls;buildHub();$('ov').hidden=titleOn;$('hud').hidden=true;// not over the title, when an online run ended because the host was lost
  },won?1400:900);
}

/* ---------- skill tree screen ---------- */
let tt=null;// whose skills the tree shows: the live hero in a run, or a saved hero at camp
const atCamp=()=>!$('ov').hidden&&mode!=='play'&&mode!=='trans';
function openTree(){if(mode==='play')tt=pl;else if(atCamp())tt=save.cls[selCls];else return;treeOpen=true;buildTree();$('tree').hidden=false;$('tree').querySelector('button')?.focus()}
function closeTree(){treeOpen=false;$('tree').hidden=true;if(atCamp())buildHub()}
function buildTree(){
  const T=TREE[tt.cls],r=tt.ranks,box=document.createElement('div');box.className='tbox';
  const head=document.createElement('div');head.className='thead';
  const h=document.createElement('h2');h.textContent=CLS[tt.cls].name+' skills';
  const sp=document.createElement('span');sp.append('Level '+tt.lvl+' · ');const b=document.createElement('b');b.textContent=tt.pts;sp.append(b,tt.pts===1?' point':' points');
  const cl=document.createElement('button');cl.className='go';live(cl,()=>'Close'+kx(onPad()?backKey():kp('T')));cl.onclick=closeTree;
  head.append(h,sp,cl);
  const cols=document.createElement('div');cols.className='tcols';
  T.forEach(br=>{const s=document.createElement('section');s.style.setProperty('--c',br.c);
    const h3=document.createElement('h3');h3.textContent=br.n;h3.style.color=br.c;s.append(h3);
    br.s.forEach((n,i)=>{
      const have=r[n.id]||0,open=i===0||(r[br.s[i-1].id]||0)>0,mx=have>=n.m,can=open&&!mx&&tt.pts>0;
      if(i){const l=document.createElement('div');l.className='link'+(open?' on':'');s.append(l)}
      const bt=document.createElement('button');bt.className='node'+(have?' own':'')+(can?' av':'')+(!open?' lock':'')+(mx?' max':'');
      const ic=document.createElement('span');ic.className='ic';ic.textContent=['I','II','III','IV','V','VI','VII'][i];
      const nb=document.createElement('b');nb.textContent=n.n;const ds=document.createElement('small');ds.textContent=n.d;
      const pp=document.createElement('span');pp.className='pp';pp.textContent='●'.repeat(have)+'○'.repeat(n.m-have)+(open?'':'  locked');
      bt.append(ic,nb,ds,pp);
      bt.onclick=()=>{if(!can)return;r[n.id]=have+1;tt.pts--;if(tt===pl){restat();syncPl();toast(n.n+(n.m>1?' '+(have+1):''),'Skill learned')}else saveGame();const kp0=$('tree').querySelector('.tbox'),sy=kp0?kp0.scrollTop:0,ix=[...$('tree').querySelectorAll('.node')].indexOf(bt);buildTree();const nb2=$('tree').querySelector('.tbox');if(nb2)nb2.scrollTop=sy;($('tree').querySelectorAll('.node')[ix]||$('tree').querySelector('.go'))?.focus({preventScroll:true});if(nb2)nb2.scrollTop=sy};
      s.append(bt)});
    cols.append(s)});
  const hint=document.createElement('p');hint.className='thint';hint.textContent='Each point raises one skill by a rank. A skill opens once the one above it has a rank. Kill foes to earn XP and level up.';
  box.append(head,cols,hint);$('tree').replaceChildren(box);
}

/* ---------- camp: shown at the start and after every run ---------- */
let selCls='knight';
function buildHub(){
  for(const b of document.querySelectorAll('#cards .card'))b.classList.toggle('sel',b.dataset.k===selCls);
  const r=save.cls[selCls],c=CLS[selCls],h=$('hub');
  const stat=document.createElement('p');stat.className='hstat';
  const B=t=>{const b=document.createElement('b');b.textContent=t;return b};
  stat.append('Gold ',B(save.gold),` · ${c.name} level `,B(r.lvl),' · ',B(r.pts),r.pts===1?' skill point':' skill points');
  if(!ARM[save.armor]||!c.weps[r.wep])return;/* the first draws come before the Forge's later levels are loaded; the camp is drawn again after */
  const nw=r.wep+1,na=save.armor+1,all=save.lock?'':' All heroes.',A0=ARM[save.armor],A1=ARM[na],items=[
    nw<c.weps.length?{t:'Weapon',n:c.weps[nw],d:`Damage ${c.dmg+WDMG[r.wep]} to ${c.dmg+WDMG[nw]}. Now: ${c.weps[r.wep]}.`,p:WPRICE[nw],buy:()=>{r.wep=nw}}:{t:'Weapon',n:c.weps[r.wep],d:'The finest weapon there is.'},
    na<ARM.length?{t:'Armour',n:ARM[na].n,d:`Armour ${A0.a} to ${A1.a}, health +${A0.hp} to +${A1.hp}.${all}`,p:ARM[na].c,buy:()=>{save.armor=na}}:{t:'Armour',n:ARM[save.armor].n,d:'The best armour there is.'},
    save.belt<BELT.length?{t:'Flask belt',n:`${flaskMax()+1} flasks`,d:`Carry one more healing flask.${all}`,p:BELT[save.belt],buy:()=>{save.belt++}}:{t:'Flask belt',n:`${flaskMax()} flasks`,d:'Your belt is full.'}];
  const shop=document.createElement('div');shop.className='shop';
  for(const it of items){const d=document.createElement('div');d.className='ware';
    const s=document.createElement('small');s.textContent=it.t;const n=document.createElement('b');n.textContent=it.n;const ds=document.createElement('span');ds.textContent=it.d;
    const b=document.createElement('button');b.className='go';
    if(!it.buy){b.textContent='Owned';b.disabled=true}
    else{b.textContent=`Buy · ${nf(it.p)} gold`;b.disabled=save.gold<it.p;b.onclick=()=>{if(save.gold<it.p)return;save.gold-=it.p;it.buy();saveGame();sfx('level');buildHub();toast(it.n,it.d.replace(/ Now: .*| All heroes\./,''))}}
    d.append(s,n,ds,b);shop.append(d)}
  const row=document.createElement('div');row.className='hbtns';
  const sk=document.createElement('button');sk.className='go alt';sk.textContent='Skills'+kx(kp('T'))+(r.pts?` · ${r.pts} to spend`:'');sk.onclick=openTree;
  const cp=(save.cp&&save.cp[selCls])||1;
  const go=document.createElement('button');go.className='go descend';go.textContent=cp>1?`Descend to floor ${cp}${kx(kp(inputMode==='pad'?'P':'En'))}`:`Descend as ${c.name}${kx(kp(inputMode==='pad'?'P':'En'))}`;go.onclick=()=>newRun(selCls,cp);
  const dr=document.createElement('div');dr.className='diffs';const di=save.diff??1;
  DIFFS.forEach((D,i)=>{const b=document.createElement('button');b.className='dbtn'+(i===di?' sel':'');const n=document.createElement('b');n.textContent=D.n;const sm=document.createElement('small');sm.textContent=`${['Easy','Normal','Hard','Very hard'][i]}${D.gold===1?'':`, ${Math.abs(Math.round(D.gold*100-100))}% ${D.gold<1?'less':'more'} gold`}`;b.append(n,sm);b.title=D.d;b.setAttribute('aria-label',D.n+'. '+D.d);b.onclick=()=>{save.diff=i;saveGame();buildHub()};dr.append(b)});
  const dd=document.createElement('p');dd.className='ddesc';dd.textContent=DIFFS[di].d;
  row.append(sk,mkBtn('Achievements '+achGot()+'/'+achList().length,'go alt',openAch),mkBtn('Settings','go alt',openSettings),mkBtn('Save','go alt',openSaves));if(cp>1){const f1=document.createElement('button');f1.className='go alt';f1.textContent='Start from floor 1';f1.onclick=()=>newRun(selCls,1);row.append(f1)}row.append(go);const top=document.createElement('div');top.className='htop';top.append(stat,dr);h.replaceChildren(top,shop,row,dailyPanel());
}
$('tree').addEventListener('pointerdown',e=>{if(e.target.id==='tree')closeTree()});

/* ---------- class select ---------- */
const prev=[];
for(const[i,k]of Object.keys(CLS).entries()){
  const c=CLS[k],b=document.createElement('button');b.className='card';
  const cvs=document.createElement('canvas');cvs.width=300;cvs.height=300;
  const nm=document.createElement('b');nm.textContent=(i+1)+'. '+c.name;
  const ds=document.createElement('span');ds.textContent=c.desc;
  const sm=document.createElement('small');sm.textContent=`Health ${c.hp}. Special: ${c.special}`;
  b.dataset.k=k;b.append(cvs,nm,ds,sm);b.onclick=()=>{selCls=k;buildHub()};$('cards').append(b);
  const pe={cls:k,x:0,y:0,face:1,state:'normal',t:0,onGround:true,vx:0,vy:0,run:0,runP:0,land:0,jsq:0,cape:mkChain(7,0,-18,3.1),plume:mkChain(4,0,-30,2.3)};
  prev.push({k,g:cvs.getContext('2d'),pe});
}
buildHub();
/* a long blade, mace or whip needs room: from the third sword on the point was cut off the picture */
const longArm=(cls,w)=>fam({cls})==='knight'&&(w>0||cls==='tamer');
function drawPreviews(){
  const ov=$('ov');if(ov.classList.contains('result'))return;/* no hero cards on the results screen */
  for(const p of prev){if(p.g.canvas.parentNode.hidden)continue;/* a save has one hero: the other cards are hidden */
    const g=p.g,pe=p.pe,far=longArm(pe.cls,save.cls[pe.cls].wep);g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,300,300);
    const gr=g.createRadialGradient(150,170,10,150,170,150);gr.addColorStop(0,'rgba(255,140,70,.08)');gr.addColorStop(1,'rgba(255,160,80,0)');g.fillStyle=gr;g.fillRect(0,0,300,300);
    g.fillStyle='rgba(0,0,0,.5)';g.beginPath();g.ellipse(far?112:150,250,far?38:44,7,0,0,6.283);g.fill();
    pe.wep=save.cls[pe.cls].wep;pe.t++;const P=heroPose(pe,0),J=rig(RIG[pe.cls],P);
    updChain(pe.cape,J.sB[0]-.6,J.sB[1]+1,-.05+Math.sin(tk*.03)*.04,.24,0);
    if(fam(pe)==='knight')updChain(pe.plume,J.head[0]-1.6,J.head[1]-4,-.12,.12,0);
    far?g.setTransform(5.8,0,0,5.8,112,250):g.setTransform(7,0,0,7,150,250);
    drawHero(g,pe,P,0,0);
  }
}
function drawHero(g,p,P,ox,oy){
  const cp=CAPE[p.cls];WT=p.wep|0;
  g.save();
  if(P.dead){g.rotate(-P.dead*1.45*p.face)}
  g.save();g.scale(p.face,1);g.scale(P.sx,P.sy);if(P.rot){g.translate(0,-9);g.rotate(P.rot);g.translate(0,9)}g.scale(p.face,1);
  ribbon(g,p.cape,cp[2],cp[3],cp[0],cp[1],ox,oy);
  g.restore();
  g.scale(p.face,1);g.scale(P.sx,P.sy);if(P.rot){g.translate(0,-9);g.rotate(P.rot);g.translate(0,9)}
  const J=drawRig(g,RIG[p.cls],P);
  if(P.flask){g.save();g.translate(J.hB[0],J.hB[1]);g.rotate(-.6);el(g,0,0,1.8,2.2);shape(g,C('#e0324a'),1);g.fillStyle=C('#a86f3a');g.fillRect(-.7,-3.6,1.4,1.4);g.restore()}
  g.restore();
  if(fam(p)==='knight'&&p.plume&&!P.rot){g.save();g.scale(p.face,1);g.scale(p.face,1);ribbon(g,p.plume,2.4,.6,'#7a2228','#5a0e16',ox,oy);g.restore()}
  return J;
}
