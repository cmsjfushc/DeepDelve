/* Deepdelve: title screen, story intro, credits, and shared helpers for drawing heroes and foes as portraits. */
const VERSION='2.0';
let titleOn=true,introOn=null,titleT=0,titleEmb=[],titleSub='';
/* ---------- portrait helpers (used by the intro, the bestiary and cosmetics) ---------- */
function drawHeroAt(g,cls,x,y,s,face=1,opt={}){
  const pr=prev.find(p=>p.k===cls);if(!pr)return;const pe=pr.pe;pe.face=face;pe.wep=opt.wep??save.cls[cls].wep;pe.t++;
  const P=heroPose(pe,0),J=rig(RIG[cls],P);updChain(pe.cape,J.sB[0]-.6,J.sB[1]+1,-.05*face+Math.sin(tk*.03)*.04,.24,0);
  if(cls==='knight')updChain(pe.plume,J.head[0]-1.6,J.head[1]-4,-.12,.12,0);
  g.save();g.translate(x,y);g.scale(s,s);if(opt.tint)TINT=opt.tint;drawHero(g,pe,P,0,0);TINT=null;g.restore();
}
function drawFoeAt(g,k,x,y,s,o={}){
  const t=ET[k];if(!t)return;const e={k,x:-t.w/2,y:-t.h,px:-t.w/2,py:-t.h,w:t.w,h:t.h,vx:o.vx||0,vy:0,hp:1,max:1,face:o.face??1,st:o.st||'walk',t:o.t??20,cd:99,flash:0,stun:0,
    aggro:true,pdir:1,ph:o.ph||0,id:-1,onGround:true,alert:0,hit:false,bite:0,dot:null,dead:false,poise:0,maxPoise:0,yo:0};
  const cx=cam.x,cy=cam.y;cam.x=-VW;cam.y=-VH;g.save();g.translate(x,y);g.scale(s,s);
  try{if(o.tint)TINT=o.tint;const pt=TINT;CUR_E=e;
    if(k==='rat')drawRat(g,e,0);else if(k==='vermin')drawVermin(g,e,0);else if(k==='wraith')drawWraith(g,e,0);else if(k==='hound')drawHound(g,e,0);else if(k==='bat')drawBat(g,e,0);
    else if(DRAW[k])DRAW[k](g,e,0);else{g.translate(t.w/2-t.w/2,0);const P=enemyPose(e,0);g.scale(e.face,1);drawRig(g,RIG[k],P)}
    TINT=pt}catch(err){}finally{TINT=null;CUR_E=null;g.restore();cam.x=cx;cam.y=cy}
}
/* ---------- the keep on its crag ---------- */
const keepArt=mk(VW,VH,g=>{
  // far ridges
  g.fillStyle='#0b1016';g.beginPath();g.moveTo(0,VH);for(let x=0;x<=VW;x+=12)g.lineTo(x,178+Math.sin(x*.021)*12+Math.sin(x*.057)*7+hr(x,1,5)*6);g.lineTo(VW,VH);g.fill();
  g.fillStyle='#080b10';g.beginPath();g.moveTo(0,VH);for(let x=0;x<=VW;x+=10)g.lineTo(x,200+Math.sin(x*.015+2)*10+hr(x,2,6)*5);g.lineTo(VW,VH);g.fill();
  const S='#040507',R='rgba(140,170,200,.16)';
  // crag
  g.fillStyle=S;g.beginPath();g.moveTo(90,VH);g.lineTo(150,214);g.lineTo(178,196);g.lineTo(196,190);g.lineTo(312,186);g.lineTo(336,198);g.lineTo(366,212);g.lineTo(420,VH);g.fill();
  const tower=(x,w,top,roof)=>{g.fillStyle=S;g.fillRect(x,top,w,200-top);if(roof){g.beginPath();g.moveTo(x-3,top);g.lineTo(x+w/2,top-roof);g.lineTo(x+w+3,top);g.fill();g.strokeStyle=R;g.lineWidth=.7;g.beginPath();g.moveTo(x+w/2,top-roof);g.lineTo(x+w+3,top);g.stroke()}
    else{for(let i=0;i<w;i+=5)g.fillRect(x+i,top-4,3,4)}g.fillStyle=R;g.fillRect(x+w-1,top,1,200-top)};
  g.fillStyle=S;g.fillRect(186,132,140,60);for(let i=186;i<326;i+=7)g.fillRect(i,127,4.5,5);
  tower(178,22,96,30);tower(316,20,108,26);tower(232,44,58,0);tower(246,16,30,22);tower(206,14,120,0);tower(296,14,126,0);
  // a ruined, broken spire on the far right
  g.fillStyle=S;g.beginPath();g.moveTo(340,200);g.lineTo(340,140);g.lineTo(346,134);g.lineTo(349,142);g.lineTo(353,136);g.lineTo(356,200);g.fill();
  // gate
  g.fillStyle='#0a0c10';g.beginPath();g.moveTo(244,192);g.lineTo(244,170);g.arc(256,170,12,Math.PI,0);g.lineTo(268,192);g.fill();
  g.strokeStyle='#14181e';g.lineWidth=.8;for(let i=0;i<5;i++){g.beginPath();g.moveTo(247+i*4.5,160);g.lineTo(247+i*4.5,192);g.stroke()}
  // foreground: a road, dead trees, grave markers
  g.fillStyle='#030304';g.beginPath();g.moveTo(0,VH);g.lineTo(0,238);g.quadraticCurveTo(120,226,200,236);g.quadraticCurveTo(330,248,480,232);g.lineTo(480,VH);g.fill();
  const tree=(x,y,h,d)=>{g.strokeStyle='#030304';g.lineCap='round';g.lineWidth=3;g.beginPath();g.moveTo(x,y);g.lineTo(x+d*2,y-h);g.stroke();g.lineWidth=1.4;
    for(let i=0;i<5;i++){const by=y-h*(.35+i*.13),bx=x+d*2*(.35+i*.13),L=10+hr(x,i,3)*14,a=(i%2?-1:1)*(.5+hr(x,i,4)*.6)-1.57;g.beginPath();g.moveTo(bx,by);g.lineTo(bx+Math.cos(a)*L,by+Math.sin(a)*L);g.stroke()}};
  tree(40,244,70,1);tree(448,240,58,-1);tree(420,246,34,1);
  for(const[x,h]of[[96,9],[112,7],[380,8],[396,10]]){g.fillStyle='#050506';g.fillRect(x,240-h,4,h);g.fillRect(x-2,240-h+2,8,2)}
});
const KEEP_WIN=[[187,112],[189,130],[240,72],[262,74],[254,96],[236,110],[268,112],[322,122],[324,140],[212,140],[300,146],[220,160],[292,164],[200,170]];
function keepScene(g,glow=1,emberY=46){
  g.drawImage(sky,0,0,VW,VH);
  const pu=.5+Math.sin(titleT*.05)*.15+Math.sin(titleT*.13)*.06;
  // the vault's fire at the top of the great tower
  g.globalCompositeOperation='lighter';
  const gr=g.createRadialGradient(254,emberY,0,254,emberY,110*glow);gr.addColorStop(0,`rgba(255,120,40,${.42*pu*glow})`);gr.addColorStop(.4,`rgba(200,60,20,${.16*pu*glow})`);gr.addColorStop(1,'rgba(120,20,10,0)');g.fillStyle=gr;g.fillRect(0,0,VW,VH);
  g.globalCompositeOperation='source-over';
  g.drawImage(keepArt,0,0,VW,VH);
  g.globalCompositeOperation='lighter';
  for(const[i,[x,y]]of KEEP_WIN.entries()){const f=.55+.45*Math.sin(titleT*.09+i*2.3)*Math.sin(titleT*.031+i);g.fillStyle=`rgba(255,${150+i*5},70,${.35+.4*f})`;g.fillRect(x,y,2,3.2);
    const wg=g.createRadialGradient(x+1,y+1.6,0,x+1,y+1.6,7);wg.addColorStop(0,`rgba(255,140,60,${.18*f})`);wg.addColorStop(1,'rgba(255,140,60,0)');g.fillStyle=wg;g.fillRect(x-7,y-6,16,16)}
  g.globalCompositeOperation='source-over';
}
function stepEmbers(sx=254,sy=50){
  if(titleEmb.length<90&&Math.random()<.5)titleEmb.push(Math.random()<.45?{x:sx+rf(-10,10),y:sy+rf(-4,10),vx:rf(-.15,.25),vy:-rf(.15,.45),life:ri(120,260),s:rf(.5,1.2)}:{x:rf(0,VW),y:VH+4,vx:rf(-.2,.3),vy:-rf(.25,.7),life:ri(260,420),s:rf(.4,1.1)});
  for(const e of titleEmb){e.x+=e.vx+Math.sin((titleT+e.life)*.03)*.15;e.y+=e.vy;e.life--}titleEmb=titleEmb.filter(e=>e.life>0&&e.y>-10);
}
function drawEmbers(g){g.globalCompositeOperation='lighter';for(const e of titleEmb){const a=Math.min(1,e.life/60);g.fillStyle=`rgba(255,${130+((e.s*90)|0)},60,${.75*a})`;g.fillRect(e.x,e.y,e.s,e.s)}g.globalCompositeOperation='source-over'}
function drawLogo(g,x,y,size,t){
  const word='DEEPDELVE';g.font=`400 ${size}px "Pirata One", serif`;g.textAlign='left';g.textBaseline='alphabetic';
  const W=g.measureText(word).width;let cx=x-W/2;
  for(let i=0;i<word.length;i++){const ch=word[i],w=g.measureText(ch).width,q=clamp((t-i*5)/22,0,1);if(q<=0){cx+=w;continue}
    const yo=(1-eOut(q))*10;g.globalAlpha=q;
    g.fillStyle='#000';g.fillText(ch,cx+1.5,y+2.5-yo);
    const gr=g.createLinearGradient(0,y-size*.8,0,y);gr.addColorStop(0,'#ffe7a8');gr.addColorStop(.45,'#d4a24e');gr.addColorStop(1,'#7a5220');g.fillStyle=gr;g.fillText(ch,cx,y-yo);
    cx+=w}
  g.globalAlpha=1;
  // a slow shimmer sweeping across the letters
  if(t>60){const sw=((t-60)%300)/300*(W+120)-60;g.save();g.beginPath();g.rect(x-W/2+sw-18,y-size,36,size*1.2);g.clip();g.globalCompositeOperation='lighter';g.fillStyle='rgba(255,240,200,.35)';g.fillText(word,x-W/2,y);g.restore()}
  const lw=clamp((t-50)/40,0,1)*W*.42;g.strokeStyle='rgba(212,162,78,.7)';g.lineWidth=.8;g.beginPath();g.moveTo(x-lw,y+9);g.lineTo(x+lw,y+9);g.stroke();
  g.fillStyle='rgba(212,162,78,.9)';if(lw>4){g.beginPath();g.moveTo(x,y+6.5);g.lineTo(x+2.5,y+9);g.lineTo(x,y+11.5);g.lineTo(x-2.5,y+9);g.fill()}
}
function renderTitle(){
  X.setTransform(K,0,0,K,0,0);X.globalAlpha=1;X.globalCompositeOperation='source-over';
  keepScene(X);drawEmbers(X);
  X.globalAlpha=.8;drawPar(fog,titleT*.2,VH-80);X.globalAlpha=1;X.setTransform(K,0,0,K,0,0);
  const sh=X.createLinearGradient(0,0,0,VH);sh.addColorStop(0,'rgba(0,0,0,.35)');sh.addColorStop(.35,'rgba(0,0,0,0)');sh.addColorStop(.7,'rgba(0,0,0,.25)');sh.addColorStop(1,'rgba(0,0,0,.7)');X.fillStyle=sh;X.fillRect(0,0,VW,VH);
  if(!titleSub)drawLogo(X,VW/2,74,58,titleT);
  X.font='italic 500 10px Rubik, sans-serif';X.textAlign='center';X.fillStyle=`rgba(214,206,189,${clamp((titleT-80)/40,0,1)*.9})`;try{X.letterSpacing='0px'}catch(e){}if(!titleSub)X.fillText('A dark medieval roguelite',VW/2,98);
  X.textAlign='right';X.fillStyle='rgba(164,157,144,.7)';X.font='500 7px Rubik, sans-serif';
  grade();X.setTransform(1,0,0,1,0,0);X.drawImage(vig,0,0);
  if(titleT<40){X.fillStyle=`rgba(0,0,0,${1-titleT/40})`;X.fillRect(0,0,cv.width,cv.height)}
}
/* ---------- story intro: four illustrated panels ---------- */
const STORY=[
 {t:'For three hundred winters the keep of Deepdelve guarded the Amulet of Embers, a flame that held the long night back from the valley.',art:'keep'},
 {t:'Its warden was sworn to keep that flame. He listened to it for too long. Now the Ember Warden wears the fire as armour, and the gates are sealed.',art:'warden'},
 {t:'The valley freezes. In the halls below, rats grow fat, the dead stand up again, and things with no names wait in the dark.',art:'halls'},
 {t:'You go down. Cut through the keep, break the Warden, take back the Amulet, and follow where it pulls you. Fall, and the keep rebuilds itself — and you begin again.',art:'hero'}];
const introSkip=mkBtn('Skip the story','go alt introskip',()=>introDone());introSkip.hidden=true;$('frame').append(introSkip);
function playIntro(then){introOn={i:0,t:0,then};introSkip.hidden=false;$('title').hidden=true;$('ov').hidden=true;sfx('door')}
function introNext(){if(!introOn)return;const it=introOn,full=it.t>=STORY[it.i].t.length/.9+10;if(!full){it.t=999;return}it.i++;it.t=0;if(it.i>=STORY.length)introDone();else sfx('pick')}
function introDone(){const f=introOn&&introOn.then;introOn=null;save.introSeen=1;saveGame();if(f)f();else showTitle()}
function wrapText(g,s,x,y,w,lh){const words=s.split(' ');let line='',yy=y;for(const wd of words){const t2=line?line+' '+wd:wd;if(g.measureText(t2).width>w&&line){g.fillText(line,x,yy);line=wd;yy+=lh}else line=t2}if(line)g.fillText(line,x,yy)}
function renderIntro(){
  const it=introOn,P=STORY[it.i],fi=clamp(it.t/20,0,1);
  X.setTransform(K,0,0,K,0,0);X.globalAlpha=1;X.globalCompositeOperation='source-over';X.fillStyle='#030304';X.fillRect(0,0,VW,VH);
  const zoom=1+it.t*.00025;X.save();X.translate(VW/2,VH*.45);X.scale(zoom,zoom);X.translate(-VW/2,-VH*.45);
  if(P.art==='keep'){keepScene(X,1.6,46);drawEmbers(X)}
  else if(P.art==='warden'){const gr=X.createRadialGradient(VW/2,120,10,VW/2,120,260);gr.addColorStop(0,'#3a140a');gr.addColorStop(.5,'#160806');gr.addColorStop(1,'#050303');X.fillStyle=gr;X.fillRect(0,0,VW,VH);
    X.globalCompositeOperation='lighter';const pu=.6+Math.sin(titleT*.08)*.2;const ag=X.createRadialGradient(VW/2,120,0,VW/2,120,90);ag.addColorStop(0,`rgba(255,110,40,${.35*pu})`);ag.addColorStop(1,'rgba(255,60,20,0)');X.fillStyle=ag;X.fillRect(0,0,VW,VH);X.globalCompositeOperation='source-over';
    X.fillStyle='#0a0606';X.fillRect(0,192,VW,78);drawFoeAt(X,'boss',VW/2,192,2.7,{face:-1});drawEmbers(X)}
  else if(P.art==='halls'){X.drawImage(sky,0,0,VW,VH);drawPar(mid,titleT*.05,40);X.setTransform(K,0,0,K,0,0);X.save();X.translate(VW/2,VH*.45);X.scale(zoom,zoom);X.translate(-VW/2,-VH*.45);
    X.fillStyle='#050507';X.fillRect(0,214,VW,56);
    const sil='#17141b';drawFoeAt(X,'skeleton',150,214,2.2,{tint:sil,face:1});drawFoeAt(X,'ogre',318,214,2.1,{tint:sil,face:-1});drawFoeAt(X,'rat',214,214,2.2,{tint:sil,face:1,vx:1});drawFoeAt(X,'wraith',380,150,2,{tint:sil,face:-1});
    X.globalCompositeOperation='lighter';for(const[x,y,i]of[[160,160,0],[322,148,1],[230,200,2],[386,118,3],[82,180,4],[430,196,5],[60,120,6]]){const b=(Math.sin(titleT*.05+i*1.7)>-.7)?1:0;if(!b)continue;X.fillStyle='rgba(255,50,40,.9)';X.fillRect(x,y,2,1.2);X.fillRect(x+4,y,2,1.2);const eg=X.createRadialGradient(x+3,y,0,x+3,y,8);eg.addColorStop(0,'rgba(255,40,30,.25)');eg.addColorStop(1,'rgba(255,40,30,0)');X.fillStyle=eg;X.fillRect(x-6,y-8,18,16)}
    X.globalCompositeOperation='source-over';X.restore()}
  else if(P.art==='hero'){keepScene(X,.8,46);X.fillStyle='rgba(0,0,0,.35)';X.fillRect(0,0,VW,VH);
    X.globalCompositeOperation='lighter';const tg=X.createRadialGradient(150,160,0,150,160,70);tg.addColorStop(0,'rgba(255,150,70,.4)');tg.addColorStop(1,'rgba(255,150,70,0)');X.fillStyle=tg;X.fillRect(60,110,180,160);X.globalCompositeOperation='source-over';
    drawHeroAt(X,save.lock?save.lock.cls:selCls,150,186,2.4,1);drawEmbers(X)}
  X.restore();
  // story text
  const tb=X.createLinearGradient(0,VH-86,0,VH);tb.addColorStop(0,'rgba(0,0,0,0)');tb.addColorStop(.35,'rgba(0,0,0,.78)');tb.addColorStop(1,'rgba(0,0,0,.92)');X.fillStyle=tb;X.fillRect(0,VH-86,VW,86);
  const n=Math.floor(it.t*.9),txt=P.t.slice(0,n);X.font='500 11px Rubik, sans-serif';X.textAlign='left';X.fillStyle='#e6dccb';wrapText(X,txt,40,VH-52,VW-80,14);
  X.font='400 14px "Pirata One", serif';X.fillStyle='#c9a24a';X.fillText(['I','II','III','IV'][it.i],40,VH-66);
  X.font=`500 ${onTouch()?9:8}px Rubik, sans-serif`;X.textAlign='right';X.fillStyle='rgba(220,210,190,.85)';if(!it.mp)X.fillText(onTouch()?'Tap for the next page':`${kp('En')}${onPad()?'':' or click'}: next page`+(onPad()?`, ${kp('P')}: skip`:''),VW-12,VH-8);
  grade();X.setTransform(1,0,0,1,0,0);X.drawImage(vig,0,0);
  const fo=it.i===STORY.length-1?0:0;X.fillStyle=`rgba(0,0,0,${1-fi+fo})`;X.fillRect(0,0,cv.width,cv.height);
}
/* ---------- title menu ---------- */
const DD_VERSION='5.4';
{const d=document.createElement('div');d.id='title';d.className='over';$('stage').append(d)}
function buildTitle(){
  const box=document.createElement('div');box.className='tmenu';const fresh=typeof choosing!=='undefined'&&choosing;
  if(titleSub==='credits'){box.classList.add('tcred');
    const lines=[['Deepdelve','h'],['Created by Colin','b'],['Built with Claude Code',''],['Design, code, art and music are all made in code: every hero, foe and torch is drawn live on a canvas, every sound is synthesised.','s'],['Thank you for playing.','s']];
    for(const[t,c]of lines){const p=document.createElement(c==='h'?'h2':'p');p.textContent=t;if(c)p.className=c;box.append(p)}
    box.append(mkBtn('Back','tbtn',()=>{titleSub='';buildTitle()}));$('title').replaceChildren(box);box.querySelector('button').focus();return}
  const dd=typeof dailyDone==='function'&&dailyDone();
  const items=[
    [fresh?'Begin a new save':'Continue',()=>leaveTitle(goCamp)],
    ['New Run',()=>leaveTitle(()=>{goCamp();startRun(selCls,1)}),fresh],
    [dd?'Daily Run · done today':'Daily Run',()=>leaveTitle(()=>{goCamp();startDaily()}),fresh||dd],
    ['Settings',openSettings],['Achievements',openAch],['Prologue',()=>playIntro(showTitle)],['Credits',()=>{titleSub='credits';buildTitle()}]];
  for(const[t,f,dis]of items){const b=mkBtn(t,'tbtn',f);b.disabled=!!dis;box.append(b)}
  const ver=document.createElement('div');ver.className='tver';ver.textContent='v'+DD_VERSION;
  $('title').replaceChildren(box,ver);
}
function leaveTitle(then){if(!save.introSeen)playIntro(then);else{titleOn=false;$('title').hidden=true;then()}}
function goCamp(){chAt=performance.now();titleOn=false;introOn=null;$('title').hidden=true;$('ov').hidden=false;$('hud').hidden=true;buildHub();const f=choosing?$('cards').querySelector('.card.sel'):$('hub').querySelector('.descend');f?.focus({preventScroll:true});$('ov').scrollTop=0}
function showTitle(){titleOn=true;introOn=null;titleSub='';titleT=Math.max(titleT,60);mode='title';$('ov').hidden=true;$('hud').hidden=true;$('bossbar').hidden=true;$('title').hidden=false;buildTitle();$('title').querySelector('button:not([disabled])')?.focus()}
$('ov').hidden=true;buildTitle();
/* ---------- hooks ---------- */
{const _r=render;render=function(al){if(introOn)return renderIntro();if(titleOn)return renderTitle();return _r(al)}}
{const _t=tick;tick=function(){
  if(introSkip.hidden===!!introOn)introSkip.hidden=!introOn;
  if((titleOn||introOn)&&!setOpen&&!achOpen){pollPad();tk++;titleT++;stepEmbers();
    if(introOn){introOn.t++;if(pressed.has('P'))introDone();else if(pressed.has('En')||pressed.has('J')||pressed.has('A'))introNext();pressed.clear();return}
    const list=[...$('title').querySelectorAll('button:not([disabled])')],i=list.indexOf(document.activeElement);
    if(pressed.has('J')&&list.length)list[(i-1+list.length)%list.length].focus();
    if(pressed.has('D')&&list.length)list[(i+1)%list.length].focus();
    if(pressed.has('En')&&list.length)(i>=0?list[i]:list[0]).click();
    if(pressed.has('P')&&titleSub){titleSub='';buildTitle()}
    if(pressed.has('M'))toggleMute();
    pressed.clear();return}
  if(choosing&&atCamp()&&!treeOpen&&!setOpen&&!achOpen&&(pressed.has('L')||pressed.has('R'))){const H=Object.keys(CLS);selCls=H[(H.indexOf(selCls)+(pressed.has('R')?1:H.length-1))%H.length];buildHub()}
  if(atCamp()&&!treeOpen&&!setOpen&&!achOpen&&pressed.has('P')){pressed.delete('P');showTitle();return}
  return _t()}}
{const _pm=padMenu;padMenu=function(){if(setOpen||achOpen)return _pm();if(introOn)return null;if(titleOn)return $('title');return _pm()}}
{const _cs=closeSettings;closeSettings=function(){_cs();if(titleOn)$('title').querySelector('button')?.focus()}}
{const _ca=closeAch;closeAch=function(){_ca();if(titleOn)$('title').querySelector('button')?.focus()}}
$('frame').addEventListener('pointerdown',e=>{if(introOn&&!e.target.closest('button'))introNext()});
{const _bh=buildHub;buildHub=function(){_bh();const r=$('hub').querySelector('.hbtns');if(r&&!r.querySelector('.ttl')){const b=mkBtn('Title'+kx(onPad()?padName(1):'Esc'),'go alt ttl',showTitle);r.prepend(b)}}}
/* ---------- title music: a slow bell over a low drone ---------- */
const TMOTIF=[74,0,72,69,65,0,67,69,70,0,69,65,62,0,0,0,74,0,76,77,76,0,74,72,69,0,67,65,62,0,0,0];
function bell(m,t,v){const o=AC.createOscillator(),o2=AC.createOscillator(),g=AC.createGain(),g2=AC.createGain();o.type='sine';o2.type='sine';o.frequency.value=mf(m);o2.frequency.value=mf(m)*2.76;g2.gain.value=.25;
  vEnv(g,t,v,.005,3.2);o.connect(g);o2.connect(g2);g2.connect(g);g.connect(MUS);o.start(t);o2.start(t);o.stop(t+3.3);o2.stop(t+3.3)}
{const _mp=musPlay;musPlay=function(step,t){
  if(!(titleOn||introOn))return _mp(step,t);
  const bar=Math.floor(step/8)%8,s8=step%8,ch=PROG[bar];
  if(s8===0){pad(ch.map(n=>n-12),t,BEAT*4);bass(ch[0]-24,t,BEAT*4,.06)}
  if(step%16===0)drum(t,.1);
  const m=TMOTIF[step%32];if(m&&step%2===0)bell(m,t,.035);
  if(s8===4&&Math.random()<.5)pluck(ch[1]+12,t,.02,2.6);
}}
