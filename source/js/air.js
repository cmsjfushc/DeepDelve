/* Deepdelve: air combat. Air attacks for every class, the down-attack pogo, and one air dodge per jump. */
/* Knight aerial slash: a tall overhead-to-low arc (KSW[3]); Rogue spinning stabs (RSW[4]) */
KSW[3]={...FEEL.airSlash,d:1.15,kb:2.2,lunge:0,reach:30,air:1,A:[3.2,2.8,3.6],B:[.4,.2,-.3],L:[-.2,.35]};
RSW[4]={...FEEL.airSpin,d:.55,kb:1,lunge:0,reach:20,hand:0,spin:1};
function curRSW(p){if(fam(p)==='cave')return CSW[p.ci]||CSW[0];return p.ci===9?RSW[4]:RSW[rogueCombo(p)[p.ci]]||RSW[0]}

/* air attacks: down + attack is the pogo, otherwise each class gets its own air move */
{const _sa=startAttack;startAttack=function(i){const p=pl;
  if(!p.onGround&&held.D&&i===0)return startDstab(p);
  _sa(i);if(!p.onGround&&i===0){if(fam(p)==='knight'||fam(p)==='cave')p.ci=3;if(fam(p)==='rogue')p.ci=9}}}

function startDstab(p){p.pb=0;p.ab=0;p.state='dstab';p.t=0;p.hitSet=new Set();p.vx*=.5;if(p.invis>0&&!p.st.vanish)p.invis=0;sfx('dstab');}
function pogo(p,x,y,what){
  p.vy=-FEEL.pogoV;p.state='normal';p.t=0;p.jumps=1;p.airDodge=1;p.airHops=0;p.jumped=0;p.pogoT=FEEL.pogoSafe;p.inv=Math.max(p.inv,FEEL.pogoSafe);
  sfx('pogo',x);hitstop(FEEL.stopPogo);burst(x,y,what==='foe'?'#fff3c0':'#cfc6ae',10,{sp:2.4,up:.5,glow:1,life:14,streak:1});rings.push({x,y,r:12,t:4,c:'255,240,210'});
  if(typeof cardOnPogo==='function')cardOnPogo(x,y);
}
function dstabTick(p,dir){
  if(dir)p.vx=appr(p.vx,dir*FEEL.dstabSteer,.2);else p.vx*=.9;
  p.vy=Math.max(p.vy,p.t<4?1:FEEL.dstabFall);
  if(p.t%3===0)ghosts.push({x:p.x,y:p.y,face:p.face,P:heroPose(p,0),life:10,c:'rgba(255,236,200,1)'});
  const hb={x:p.x-3,y:p.y+p.h-6,w:p.w+6,h:16},cx=p.x+5,by=p.y+p.h;
  for(const e of enemies)if(!e.dead&&!e.hide&&!p.hitSet.has(e.id)&&ov(hb,e)){p.hitSet.add(e.id);
    const cr=ripUse(p,e)||Math.random()<p.st.crit,r=damageEnemy(e,Math.round(baseDmg()*FEEL.dstabDmg*(isHeavyCls(p)&&fam(p)!=='pyro'?wepX(p).d:1)*(cr?1.7:1)*rf(.9,1.1)),p.face,.6,{crit:cr,ang:Math.PI/2,pogo:1});
    pogo(p,cx,e.y,'foe');if(r!=='blocked'&&!e.dead&&!ET[e.k].isBoss&&!e.nostun)e.vy=Math.max(e.vy,1.5);return}
  for(const c of chests)if(!c.open&&ov(hb,c)){openChest(c);pogo(p,cx,c.y,'chest');return}
  // spikes and traps: the pogo bounces you off them instead of killing you
  const ty=Math.floor((by+8)/TS);for(let x=p.x-3;x<=p.x+p.w+3;x+=4)if(tAt(Math.floor(x/TS),ty)===3){pogo(p,cx,ty*TS,'spike');return}
  for(const h of hazards){let box=null;
    if(h.k==='blade'&&h.bx!==undefined)box={x:h.bx-11,y:h.by-6,w:22,h:16};
    else if(h.k==='bones'&&h.h>4)box={x:h.x+1,y:h.y-h.h,w:h.w-2,h:h.h};
    else if(h.k==='vent'&&h.f>.3){const H=58*h.f;box={x:h.x-1,y:h.y-H,w:h.w+2,h:H}}
    if(box&&ov(hb,box)){pogo(p,cx,box.y,'trap');return}}
  if(p.onGround){p.state='normal';p.land=7;sfx('land');doShake(2);burst(cx,by,'#6b6478',10,{sp:1.8,up:.4,g:.05,life:16})}
}
/* one air dodge per jump: refreshed on landing or a pogo */
{const _sr=startRoll;startRoll=function(){const p=pl;
  if(!p.onGround){if(!p.airDodge){p.rb=0;if(!(p.airMsg>tk)){p.airMsg=tk+40;num(p.x+5,p.y-14,'One roll per jump','#bfe8ff',.8);sfx('noRoll')}return}p.airDodge=0;p.airRoll=1;_sr();p.vy=Math.min(p.vy,-FEEL.airRollLift);return}
  p.airRoll=0;_sr()}}

/* poses for the new moves */
{const _hp=heroPose;heroPose=function(p,al){const P=_hp(p,al);
  if(p.state==='dstab'){P.lt1=.75;P.ls1=-1;P.lt2=.15;P.ls2=-.7;P.lean=0;P.bob=0;
    if(fam(p)==='knight'){P.au1=.15;P.al1=.05;P.wpn=.02;P.au2=-.6;P.al2=-.2}
    else if(fam(p)==='rogue'){P.au1=.1;P.al1=0;P.wpn=0;P.au2=.25;P.al2=.1;P.wpn2=0}
    else if(fam(p)==='ranger'){P.lt1=.05;P.ls1=0;P.lt2=-.7;P.ls2=-1.3;P.au1=2.4;P.al1=2.7;P.au2=2.2;P.al2=2.5}
    else{P.au1=.2;P.al1=.1;P.wpn=.08;P.au2=-.5;P.al2=-.1}}
  if(p.state==='atk'&&fam(p)==='rogue'&&p.ci===9){const t=p.t+al,s=(t>>1)%2;P.au1=s?1.6:.3;P.al1=s?1.5:.2;P.wpn=s?1.57:.6;P.au2=s?.3:1.6;P.al2=s?.2:1.5;P.wpn2=s?.6:1.57;P.lt1=.8;P.ls1=-.9;P.lt2=.4;P.ls2=-.8}
  return P}}

Object.assign(SFX,{
 dstab(){nz(.16,'bandpass',900,2400,1.4,.22);tn('triangle',500,240,.12,.05)},
 pogo(){tn('square',380,760,.07,.05);nz(.06,'highpass',2600,4000,1,.16);tn('sine',160,90,.1,.12)}
});

/* starting a run on a deep floor (a checkpoint) skipped the floor-rule notice, so a floating jump on a low-gravity floor looked like a bug; say the rule once at the start */
{const _sr=startRun;startRun=function(){const r=_sr.apply(this,arguments);try{if(depth>1&&typeof ruleNow==='function'&&typeof RULEDESC!=='undefined'){const R=ruleNow(),F=typeof ABYF==='function'&&inAbyss()?ABYF(depth):null;if(R&&RULEDESC[R])setTimeout(()=>{if(mode==='play'&&pl)toast(F?F.n:'Floor rule',RULEDESC[R])},1800)}}catch(e){}return r}}
