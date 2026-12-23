/* Deepdelve: one telegraph language for every attack.
   WHITE glint + white glow = can be parried.  RED glint + red glow = must be dodged.
   Each wind-up state is listed here with its colour; the struck attack that follows inherits it. */
const TELE={
 goblin:{wind:'w'},skeleton:{draw:'w'},ogre:{wind:'r'},wraith:{wind:'w'},
 hound:{pounceW:'w'},bat:{diveW:'w'},shield:{bashW:'w'},
 xbow:{aimW:'w'},shaman:{hexW:'r'},bloat:{swell:'r'},burrower:{eruptW:'r'},revenant:{wind:'w'},
 banshee:{screamW:'r'},imp:{throwW:'r'},golem:{slamW:'r'},
 boss:{slamW:'r',chargeW:'r',leapW:'r'},gaoler:{sweepW:'w',slamW:'r',hookW:'w'},
 vermin:{leapW:'r',chargeW:'r'},abbot:{spearW:'w',rainW:'r'}};
/* the attacks themselves that can't be parried */
const REDATK={ogre:['smash'],golem:['slam'],burrower:['erupt'],boss:['slam','charge','leap'],gaoler:['slam'],vermin:['leap','charge']};
let redNow=false;
const teleOf=e=>!e||e.dead||e.sleep||e.srv/* a risen servant: its swings are no danger to you */?null:(TELE[e.k]&&TELE[e.k][e.st])||null;
const isRedAtk=e=>!!(REDATK[e.k]&&REDATK[e.k].includes(e.st));
/* wind-up sounds: a bright ring for parryable, a low warning horn for unparryable */
function teleTick(e){if(typeof tokenTick==='function')tokenTick(e);if(e.st!==e.pst){e.pst=e.st;const c=teleOf(e);if(c&&near(e.x+e.w/2,VW*.75)){sfx(c==='r'?'telR':'telW',e.x);e.gl=0}}if(teleOf(e))e.gl=(e.gl||0)+1}
/* glint on the weapon: drawn in world space by drawEnemy */
function drawTele(g,e,x,y){const c=teleOf(e);if(!c)return;
  const col=c==='r'?'255,60,50':'255,255,255',t=e.gl||0;
  // body glow
  g.save();g.globalCompositeOperation='lighter';const r=e.h*.9,gr=g.createRadialGradient(x,y-e.h/2,0,x,y-e.h/2,r);gr.addColorStop(0,`rgba(${col},${c==='r'?.28:.18})`);gr.addColorStop(1,`rgba(${col},0)`);g.fillStyle=gr;g.fillRect(x-r,y-e.h/2-r,r*2,r*2);
  // the glint: a sharp four-point star that blooms in the first frames of the wind-up
  if(t<FEEL.glintLen){const q=Math.sin(t/FEEL.glintLen*Math.PI),gx=x+(e.face||1)*(e.w/2+3),gy=y-e.h*.68,L=(c==='r'?11:9)*q+1;
    const gg=g.createRadialGradient(gx,gy,0,gx,gy,L);gg.addColorStop(0,`rgba(${col},${.9*q})`);gg.addColorStop(1,`rgba(${col},0)`);g.fillStyle=gg;g.fillRect(gx-L,gy-L,L*2,L*2);
    g.fillStyle=`rgba(255,255,255,${q})`;g.beginPath();g.moveTo(gx-L,gy);g.lineTo(gx,gy-.8);g.lineTo(gx+L,gy);g.lineTo(gx,gy+.8);g.closePath();g.moveTo(gx,gy-L*.8);g.lineTo(gx+.8,gy);g.lineTo(gx,gy+L*.8);g.lineTo(gx-.8,gy);g.closePath();g.fill();
    if(c==='r'){g.strokeStyle=`rgba(255,70,60,${q})`;g.lineWidth=.9;g.beginPath();g.arc(gx,gy,L*.55,0,6.283);g.stroke()}}
  g.restore();
}
Object.assign(SFX,{
 telW(){tn('triangle',2400,2600,.12,.05);tn('sine',3600,3400,.18,.03)},
 telR(){tn('sawtooth',110,92,.32,.07);tn('square',220,180,.22,.03);nz(.2,'lowpass',400,200,1,.08)}
});
