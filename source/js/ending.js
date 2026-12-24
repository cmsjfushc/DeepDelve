/* Deepdelve: endings and credits. Winning plays a short animated ending (one for the Ember Warden, a true ending
   for the Drowned King), then the credits roll. First wins unlock cape colours. Skip with Esc, Enter, Space or a click. */
function unlockCos(cls,kind,id){save.cos=save.cos||{};const c=save.cos[cls]||(save.cos[cls]={cape:['base'],glow:['none']});const L=c[kind]||(c[kind]=[]);if(L.includes(id))return false;L.push(id);saveGame();return true}
let ENDING=null;
const END_TXT={
 warden:['The Ember Warden falls, and the fire goes out of the vault.','The Amulet is cold in your hand. Cold, and heavy.','You climb toward the grey light. Behind you, deep below, water is moving.'],
 king:['The Drowned King sinks, and this time the lake keeps him.','The black water goes still. The keep groans, and settles, and sleeps.','You walk out into the first real morning Deepdelve has seen in a hundred years.']};
const CREDITS=[['DEEPDELVE','t'],['',''],['Created by','s'],['Colin','b'],['',''],['Built with','s'],['Claude Code','b'],['',''],['Design, direction and playtesting','s'],['Colin','b'],['',''],['Heroes','s'],['The Knight, the Ranger','n'],['The Pyromancer, the Rogue','n'],['The Caveman, the Paladin','n'],['The Huntress, the Necromancer','n'],['The Beast Tamer','n'],['',''],['Foes','s'],['Gorrak, Mother Vermin, the Bone Abbot','n'],['The Ember Warden, the Drowned King','n'],['Bram, Sister Marrow, Cinderfang, Captain Silt','n'],['',''],['Camp','s'],['Hurne, Mother Wyse, Brother Aldo, Pell','n'],['',''],['',''],['Thank you for playing','b'],['The keep is never the same twice.','n']];
function startEnding(kind,cls,unlocks){const c=document.createElement('canvas');c.id='ending';c.width=960;c.height=540;$('stage').append(c);
  ENDING={kind,cls,t:0,c,g:c.getContext('2d'),unlocks,done:false,last:performance.now(),acc:0};sfx('vanquish');
  const skip=e=>{if(!ENDING)return;if(e.type==='keydown'&&!['Escape','Enter',' '].includes(e.key))return;e.preventDefault?.();e.stopImmediatePropagation?.();
    if(ENDING.t<ENDING.creditsAt)ENDING.t=ENDING.creditsAt;else endEnding()};
  ENDING.skip=skip;addEventListener('keydown',skip,true);c.addEventListener('pointerdown',skip);
  ENDING.creditsAt=60*16;ENDING.len=ENDING.creditsAt+60*60;requestAnimationFrame(endFrame)}
function endEnding(){if(!ENDING)return;removeEventListener('keydown',ENDING.skip,true);ENDING.c.remove();ENDING=null}
function endFrame(now){const E=ENDING;if(!E)return;E.acc+=Math.min(100,now-E.last);E.last=now;while(E.acc>=1000/60){E.acc-=1000/60;E.t++}
  const gp=activePad(),gb=gp?padRead(gp).b:[],pp=!!(gb[9]||gb[0]);if(pp&&!E.pp&&E.t>30)E.skip({type:'pad'});E.pp=pp;if(!ENDING)return;
  drawEnding(E);if(E.t>=E.len){endEnding();return}requestAnimationFrame(endFrame)}
function drawEnding(E){const g=E.g,W=960,H=540,t=E.t,K2=W/320;g.setTransform(1,0,0,1,0,0);
  if(t<E.creditsAt){const p=t/E.creditsAt;
    if(E.kind==='warden'){const dawn=clamp((p-.25)/.6,0,1),sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,`rgb(${lerp(10,90,dawn)|0},${lerp(8,80,dawn)|0},${lerp(14,110,dawn)|0})`);sky.addColorStop(1,`rgb(${lerp(30,230,dawn)|0},${lerp(10,140,dawn)|0},${lerp(8,90,dawn)|0})`);g.fillStyle=sky;g.fillRect(0,0,W,H);
      g.fillStyle=`rgba(255,220,160,${dawn*.9})`;g.beginPath();g.arc(W*.78,H*.72-dawn*60,40,0,6.283);g.fill();
      // the ruined keep, crumbling into ash
      g.fillStyle='#0a0708';const keep=[[80,250],[130,180],[170,300],[220,140],[260,260],[300,210]];for(const[x,h]of keep){const sink=clamp((p-.5)*2,0,1)*h*.35*hr(x,1,2);tower(g,x,H-h+sink,34,H,'#0a0708','rgba(255,120,50,'+(.5*(1-dawn))+')')}
      for(let i=0;i<40;i++){const x=hr(i,2,3)*360+60,y=H-((t*.4+hr(i,4,5)*400)%400);g.fillStyle=`rgba(${dawn>0.5?'180,170,160':'255,140,60'},${.5*hr(i,6,7)})`;g.fillRect(x,y,2,2)}
      g.fillStyle='#120c0a';g.beginPath();g.moveTo(0,H);g.lineTo(0,H-60);for(let x=0;x<=W;x+=40)g.lineTo(x,H-60-Math.sin(x*.01)*20-x*.06);g.lineTo(W,H);g.fill();
      // the hero climbing the slope
      const hx=lerp(260,760,clamp(p*1.25,0,1)),hy=H-60-Math.sin(hx*.01)*20-hx*.06;endHero(g,hx,hy,E.cls,t,dawn);
    }else{const dawn=clamp((p-.3)/.6,0,1),sky=g.createLinearGradient(0,0,0,H*.62);sky.addColorStop(0,`rgb(${lerp(6,120,dawn)|0},${lerp(14,150,dawn)|0},${lerp(20,190,dawn)|0})`);sky.addColorStop(1,`rgb(${lerp(20,250,dawn)|0},${lerp(40,200,dawn)|0},${lerp(50,150,dawn)|0})`);g.fillStyle=sky;g.fillRect(0,0,W,H*.62);
      g.fillStyle=`rgba(255,236,190,${dawn})`;g.beginPath();g.arc(W*.5,H*.62,60*dawn+10,Math.PI,0);g.fill();
      const sink=clamp((p-.15)/.6,0,1);for(const[x,h]of[[300,200],[350,280],[400,240],[455,320],[510,230],[560,270],[610,190]])tower(g,x,H*.62-h*(1-sink*.9),40,H*.62,'#081012','rgba(120,230,210,'+(.4*(1-sink))+')');
      const wa=g.createLinearGradient(0,H*.62,0,H);wa.addColorStop(0,`rgb(${lerp(20,170,dawn)|0},${lerp(50,180,dawn)|0},${lerp(60,190,dawn)|0})`);wa.addColorStop(1,'#04090a');g.fillStyle=wa;g.fillRect(0,H*.62,W,H*.38);
      g.strokeStyle=`rgba(255,240,210,${.15+dawn*.4})`;g.lineWidth=2;for(let i=0;i<8;i++){const y=H*.65+i*18;g.beginPath();g.moveTo(W*.5-80+i*6+Math.sin(t*.03+i)*8,y);g.lineTo(W*.5+80-i*6+Math.sin(t*.03+i)*8,y);g.stroke()}
      if(p<.35){const q=p/.35;g.save();g.globalAlpha=1-q;g.fillStyle='#1a3a38';g.beginPath();g.ellipse(W*.5,H*.62+q*60,30,60,0,Math.PI,0);g.fill();g.fillStyle='#d8b858';g.beginPath();g.moveTo(W*.5-24,H*.62-50+q*60);for(let i=0;i<5;i++)g.lineTo(W*.5-20+i*10,H*.62-(i%2?62:74)+q*60);g.lineTo(W*.5+24,H*.62-50+q*60);g.fill();g.restore()}
      const hx=lerp(140,300,clamp(p*1.3,0,1));g.fillStyle='#0a0c0c';g.fillRect(0,H*.62-6,360,10);endHero(g,hx,H*.62-6,E.cls,t,dawn)}
    // the words
    const L=END_TXT[E.kind],seg=E.creditsAt/(L.length+.5);L.forEach((s,i)=>{const lt=t-i*seg-30,a=clamp(lt/40,0,1)*clamp((seg*1.6-lt)/40,0,1);if(a<=0)return;g.globalAlpha=a;g.font='italic 26px Rubik,sans-serif';g.textAlign='center';g.fillStyle='#000';g.fillText(s,W/2+2,80+i*40+2);g.fillStyle='#f0e6d0';g.fillText(s,W/2,80+i*40);g.globalAlpha=1});
    if(E.unlocks.length&&t>E.creditsAt*.6){const a=clamp((t-E.creditsAt*.6)/30,0,1);g.globalAlpha=a;g.font='600 18px Rubik,sans-serif';g.fillStyle='#ffd27a';g.textAlign='center';E.unlocks.forEach((u,i)=>g.fillText('Unlocked: '+u,W/2,H-70+i*24));g.globalAlpha=1}
    const fin=clamp((t-E.creditsAt+50)/50,0,1);if(fin>0){g.fillStyle=`rgba(0,0,0,${fin})`;g.fillRect(0,0,W,H)}
  }else{const ct=t-E.creditsAt;g.fillStyle='#070508';g.fillRect(0,0,W,H);
    for(let i=0;i<60;i++){const x=hr(i,1,9)*W,y=(hr(i,2,9)*H-ct*.2*hr(i,3,9)+H*4)%H;g.fillStyle=`rgba(255,140,60,${.25*hr(i,4,9)})`;g.fillRect(x,y,2,2)}
    let y=H+40-ct*1.05;g.textAlign='center';for(const[s,k]of CREDITS){if(y>-60&&y<H+60){if(k==='t'){g.font='64px "Pirata One",serif';g.fillStyle='#c9a24a';g.shadowColor='rgba(255,140,60,.6)';g.shadowBlur=20;g.fillText(s,W/2,y);g.shadowBlur=0}
        else if(k==='s'){g.font='600 15px Rubik,sans-serif';g.fillStyle='#a89c8c';g.fillText(s.toUpperCase(),W/2,y)}else if(k==='b'){g.font='34px "Pirata One",serif';g.fillStyle='#f0e6d0';g.fillText(s,W/2,y)}else if(k==='n'){g.font='18px Rubik,sans-serif';g.fillStyle='#d8ccbc';g.fillText(s,W/2,y)}}
      y+=k==='t'?70:k==='b'?44:k==='s'?38:k===''?24:28}
    if(y<H*.45)E.len=Math.min(E.len,t+120)}
  g.font='600 13px Rubik,sans-serif';g.textAlign='right';g.fillStyle='rgba(200,190,170,.55)';g.fillText((onPad()?padName(9):onTouch()?'Tap':'Esc')+': skip',W-16,H-14)}
function endHero(g,x,y,cls,t,light){const step=Math.sin(t*.18),cape=(typeof capeCol==='function'?capeCol(cls):null)||'#7a1c22';g.save();g.translate(x,y);g.scale(2.6,2.6);g.lineCap='round';
  g.fillStyle=cape;g.beginPath();g.moveTo(-2,-22);g.quadraticCurveTo(-12-Math.sin(t*.1)*2,-12,-14-Math.sin(t*.13)*3,-2);g.lineTo(-4,-6);g.closePath();g.fill();
  const c=`rgb(${lerp(8,30,light)|0},${lerp(6,24,light)|0},${lerp(8,26,light)|0})`;g.strokeStyle=c;g.fillStyle=c;g.lineWidth=3;
  g.beginPath();g.moveTo(0,-12);g.lineTo(-2+step*3,0);g.moveTo(0,-12);g.lineTo(2-step*3,0);g.stroke();g.lineWidth=4.4;g.beginPath();g.moveTo(0,-12);g.lineTo(1,-23);g.stroke();
  g.beginPath();g.arc(1.4,-26,3,0,6.283);g.fill();g.lineWidth=2;g.beginPath();g.moveTo(1,-21);g.lineTo(5,-14+step);g.stroke();
  g.globalCompositeOperation='lighter';g.fillStyle='rgba(255,90,160,.9)';g.beginPath();g.arc(5.4,-13.4+step,1.4,0,6.283);g.fill();const gr=g.createRadialGradient(5.4,-13.4,0,5.4,-13.4,8);gr.addColorStop(0,'rgba(255,90,160,.45)');gr.addColorStop(1,'rgba(255,90,160,0)');g.fillStyle=gr;g.fillRect(-3,-22,17,17);g.restore()}
/* hook into winning runs */
{const _er=endRun;endRun=function(won){const d=depth,cls=pl&&pl.cls,dly=daily,r=_er(won);if(!won||dly||(typeof training!=='undefined'&&training))return r;
  const kind=d>=15?'deep':d>=5?'king':'warden',unl=[];if(unlockCos(cls,'cape','victor'))unl.push(`Victor's gold cape for the ${CLS[cls].name}`);if(kind==='king'&&unlockCos(cls,'cape','drowned'))unl.push(`Drowned King's sea-green cape for the ${CLS[cls].name}`);
  if(kind==='deep'&&unlockCos(cls,'cape','firstk'))unl.push(`First King's black and gold cape for the ${CLS[cls].name}`);if(kind!=='warden'){save.trueEnd=1;saveGame()}
  setTimeout(()=>startEnding(kind,cls,unl),1300);return r}}

function tower(g,x,top,w,bot,c,win){g.fillStyle=c;g.fillRect(x,top,w,bot-top);for(let i=0;i<4;i++)g.fillRect(x+i*w/3.5,top-8,w/7,8);if(hr(x,3,4)>.6){g.beginPath();g.moveTo(x+w*.2,top-8);g.lineTo(x+w/2,top-40);g.lineTo(x+w*.8,top-8);g.fill()}g.fillStyle=win;for(let y=top+18;y<bot-20;y+=34)if(hr(x,y,6)>.35)g.fillRect(x+w/2-2,y,4,10)}
/* once you have beaten floor 50, the ending can be watched again from camp */
{const _bh=buildHub;buildHub=function(){_bh.apply(this,arguments);const row=$('hub').querySelector('.hbtns');if(!row||!save.ach||!save.ach.abyss_end)return;
  const b=mkBtn('Watch the ending','go alt',()=>{if(!ENDING){b.blur();startEnding('deep',save.lock||selCls,[])}});
  const a=[...row.children].find(x=>/^Achievements/.test(x.textContent));a?a.after(b):row.append(b)}}
{const _pm=padMenu;padMenu=function(){if(ENDING)return null;return _pm()}}
