/* Deepdelve: combat sound pass. Layered hits by material (flesh, bone, armor, ethereal), a heavier layer for
   crits and finishers, a whiff when a swing lands on nothing, and a sound for every status. All go through
   the existing sfx() bus, so the volume settings still apply. */
const HITSND={flesh:'hit',bone:'bone',armor:'clank',ether:'ether'};
function playHit(e,o,cx){sfx(HITSND[MAT[e.k]||'flesh'],cx);if(o.crit)sfx('critRing',cx);if(o.fin||o.heavy)sfx('heavyThud',cx);if(o.back)sfx('stab',cx)}
const sndT={};const once=(k,n=5)=>{if(sndT[k]>tk)return false;sndT[k]=tk+n;return true};
{const _as=addStatus;addStatus=function(e,k,n){const had=!!(e&&e.sts&&e.sts[k]);_as(e,k,n);if(!had&&e&&!e.dead&&once('s'+k,6))sfx('st_'+k,e.x)}}
{const _de=damageEnemy;damageEnemy=function(e,d,dir,kb,o={}){const r=_de(e,d,dir,kb,o);if(o.status==='burn'&&once('crk',8))sfx('crackle',e.x);else if(o.status==='poison'&&once('bub',8))sfx('bubble',e.x);return r}}
/* whiff: a melee swing whose active frames hit nothing */
{const _up=updatePlayer;updatePlayer=function(){const p=pl,was=p&&p.state==='atk'&&(fam(p)==='knight'||fam(p)==='rogue')?atkPhase(p):'';_up();
  if(was==='active'&&p.state==='atk'&&atkPhase(p)==='rec'&&p.hitSet&&p.hitSet.size===0)sfx('whiff')}}
Object.assign(SFX,{
 clank(){nz(.08,'bandpass',3200*vr(),2400,6,.4);tn('square',760*vr(),640,.14,.06);tn('triangle',1900,1700,.2,.05);nz(.12,'lowpass',900,200,1,.2)},
 ether(){tn('sine',620*vr(),300,.25,.12);nz(.3,'bandpass',1400,700,3,.14);tn('sine',930,460,.3,.04)},
 critRing(){tn('triangle',1600,1300,.28,.08);tn('sine',2400,2200,.35,.05,.02)},
 heavyThud(){tn('sine',90,38,.28,.4);nz(.2,'lowpass',500,80,1,.35)},
 stab(){nz(.08,'bandpass',2600,1200,4,.3);tn('sawtooth',300,120,.08,.05)},
 whiff(){nz(.14,'bandpass',900*vr(),3000,1.2,.12)},
 st_burn(){nz(.35,'bandpass',800,1800,1,.18);tn('triangle',300,520,.2,.04)},
 st_bleed(){nz(.12,'lowpass',1200,300,1,.2);tn('sine',520,260,.14,.06)},
 st_chill(){tn('sine',2200,2600,.3,.05);nz(.25,'highpass',5000,7000,1,.08)},
 st_poison(){tn('sine',180,240,.25,.08);nz(.3,'bandpass',500,300,3,.12)},
 crackle(){for(let i=0;i<3;i++)nz(.03,'highpass',2500+Math.random()*2000,3000,1,.08,i*.04)},
 bubble(){tn('sine',260,420,.08,.05);tn('sine',300,520,.07,.04,.07)}
});
