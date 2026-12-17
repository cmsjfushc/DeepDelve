/* Deepdelve: defence. Roll i-frames you can see, perfect dodges, hit feedback and the low-health warning.
   CONTACT RULE: walking into a foe never hurts. Only creatures whose attack IS a bite or a brush
   (rats, hounds, bats, wraiths, burrowers, Mother Vermin, the Bone Abbot) hurt on touch, and only while
   facing you, with a cooldown between bites. Everything else must swing, shoot or slam to hurt you. */
const rollIF=p=>p.state==='roll'&&tk-(p.rollStart||0)<FEEL.rollIF;
function touch(e,d,cd){
  if(e.bite>0||!ov(e,pl))return;
  const rel=pl.x+5-(e.x+e.w/2);if(!ET[e.k].fly&&Math.abs(rel)>4&&Math.sign(rel)!==e.face)return;
  if(hurtPlayer(d,e.x+e.w/2))e.bite=cd;
}
function perfectDodge(p,fromX){
  p.pdT=tk+FEEL.perfectCd;if(RS)RS.perfect=(RS.perfect||0)+1;
  const x=p.x+5,y=p.y+12;sfx('perfect',x);
  if(fxOn.slow())slowT=Math.max(slowT,FEEL.perfectSlow);if(fxOn.flash())flashW=Math.max(flashW,5);
  rings.push({x,y,r:30,t:0,c:'160,220,255'});burst(x,y,'#bfe8ff',18,{sp:2.6,glow:1,life:22,g:0,streak:1});
  let msg='Perfect dodge';
  if(fam(p)==='knight'){p.pdNext=1;msg+=' · next hit staggers'}
  else if(fam(p)==='ranger'){p.pdCrit=1;msg+=' · next arrow crits'}
  else if(fam(p)==='pyro'){const r=Math.round(p.st.spCd*FEEL.perfectRefund);p.scd=Math.max(0,p.scd-r);msg+=' · special recharged'}
  else if(fam(p)==='cave'){rageUp(p,3);msg+=' · angry'}
  else if(fam(p)==='rogue'){p.invis=Math.max(p.invis||0,FEEL.perfectInvis);p.amb=1;msg+=' · vanished'}
  num(x,p.y-16,msg,'#bfe8ff',.9);
  if(typeof cardOnPerfect==='function')cardOnPerfect(p);
}
/* the Knight's perfect dodge reward: the next melee hit breaks poise outright */
{const _de=damageEnemy;damageEnemy=function(e,d,dir,kb,o={}){
  if(pl&&pl.pdNext&&!o.dot&&!o.ranged&&!e.dead&&fam(pl)==='knight'){pl.pdNext=0;const r=_de(e,d,dir,kb,o);if(r!=='blocked'&&!e.dead&&!(e.stag>0)){initPoise(e);breakPoise(e,dir)}return r}
  return _de(e,d,dir,kb,o)}}
/* low-health heartbeat */
let beatT=0;
{const _up=updatePlayer;updatePlayer=function(){_up();const p=pl;if(!p||p.state==='dead'||mode!=='play')return;
  const q=p.hp/p.max;if(q<FEEL.lowHp){if(--beatT<=0){sfx('heart');beatT=Math.round(FEEL.beatMin+(FEEL.beatMax-FEEL.beatMin)*q/FEEL.lowHp)}}else beatT=0}}
function drawDefence(){
  const p=pl;if(!p)return;const W=cv.width,H=cv.height;
  // red edge flash when hit
  if(flashR>0&&fxOn.flash()){const a=flashR/12*.55,gr=X.createRadialGradient(W/2,H/2,H*.35,W/2,H/2,W*.62);gr.addColorStop(0,'rgba(200,20,40,0)');gr.addColorStop(1,`rgba(200,20,40,${a})`);X.fillStyle=gr;X.fillRect(0,0,W,H)}
  // low-health pulse
  if(p.state!=='dead'&&p.hp/p.max<FEEL.lowHp&&mode==='play'){const pulse=fxOn.flash()?.5+.5*Math.sin(tk*.12):.5,a=.18+.22*pulse,gr=X.createRadialGradient(W/2,H/2,H*.42,W/2,H/2,W*.62);gr.addColorStop(0,'rgba(120,0,10,0)');gr.addColorStop(1,`rgba(120,0,10,${a})`);X.fillStyle=gr;X.fillRect(0,0,W,H)}
}
Object.assign(SFX,{
 perfect(){tn('sine',880,1760,.25,.09);tn('triangle',1320,2640,.2,.05,.04);nz(.3,'highpass',3000,6000,1,.08)},
 heart(){tn('sine',62,40,.14,.3);tn('sine',58,38,.16,.22,.2)}
});
