/* Deepdelve balance bot (test builds only). BOT(cls, floor, opts) fights that floor's boss (or opts.mini for the
   mini-boss) with a scripted player that approaches, attacks, rolls away from telegraphed attacks and uses its
   special. Returns {t: seconds, hits, taken, died, maxHp}. Gear: opts.wep (0-5), opts.armor (0-4), opts.ranks. */
window.BOT=function(cls,fl,o={}){
  goCamp();const keep={wep:save.cls[cls].wep,armor:save.armor,ranks:save.cls[cls].ranks,lvl:save.cls[cls].lvl,meta:save.meta,heat:save.heat,crypt:save.crypt};
  save.cls[cls].wep=o.wep??Math.min(4,fl);save.armor=o.armor??[1,2,2,3,3][fl-1]??4;save.meta={};save.heat=o.heat||[];save.crypt=1;save.cls[cls].ranks=o.ranks||{};
  try{delete save.lock;startRun(cls,fl);if(pl.cls!==cls)throw new Error('wrong hero: '+pl.cls);for(let i=0;i<5;i++)tick();
    if(o.alt){pl.wpns=['base',o.alt];equipW(pl,1)}
    // o.build: what a run picks up on the way down: each boss relic, one trinket per two floors and a card per floor
    if(o.build){for(let i=0;i<fl-1;i++){giveRelic(BOSS_RELIC[i]||'r_dking',pl.x,pl.y);if(i%2)giveRelic(['fang','oak','buckle','knuckle','leech','vial','dice'][i>>1],pl.x,pl.y);if(o.cards)botCard(i)}pl.hp=pl.max}
    if(o.relic){giveRelic(o.relic,pl.x,pl.y)}
    let foe;if(o.mini){foe=MINI&&MINI.e;if(!foe)return null;pl.x=foe.x-90;pl.y=foe.y+foe.h-pl.h-2;for(let i=0;i<4;i++)tick();if(!MINI.on)miniWake()}
    else{pl.x=ARN.trig+10;pl.y=ARN.fy*TS-pl.h-2;for(let i=0;i<4;i++)tick();if(bi){bi.skip=1;for(let i=0;i<60&&bi;i++)tick()}foe=boss}
    for(const e of enemies)if(e!==foe&&!e.dead&&Math.abs(e.x-foe.x)>200){e.dead=true;e.dt=99}
    const ranged=cls==='ranger'||cls==='pyro'||o.alt==='knives';let t=0,hits=0,taken=0,died=0,lastHp=pl.hp;const maxHp=pl.max,L=o.limit||60*150;
    while(t<L&&!foe.dead){t++;for(const k of['L','R','A','O','S','J'])held[k]=false;
      if(pl.hp<lastHp){hits++;taken+=lastHp-pl.hp}lastHp=pl.hp;
      if(pl.hp<=0||pl.state==='dead'){died++;pl.state='normal';pl.hp=pl.max;lastHp=pl.hp;pl.inv=60}
      if(pl.hp<pl.max*.35&&pl.pot>0&&t%10===0)press('F');
      const cx=foe.x+foe.w/2,px=pl.x+5,dx=cx-px,ad=Math.abs(dx),dir=Math.sign(dx)||1,tel=typeof teleOf==='function'&&teleOf(foe)&&!foe.dead;
      const want=ranged?95:Math.max(14,foe.w/2+8);
      if(tel&&ad<(ranged?70:110)&&(foe.gl||0)>6){held[dir>0?'L':'R']=true;if(pl.rcd<=0&&t%3===0)press('O')}
      else if(foe.hide||(foe.yo||0)>20){held[dir>0?'L':'R']=ad<60}
      else{if(ad>want+6)held[dir>0?'R':'L']=true;else if(ranged&&ad<want-30)held[dir>0?'L':'R']=true;else pl.face=dir;
        if(ad<want+(ranged?60:10)&&t%(ranged?7:5)===0){pl.face=dir;press('A')}
        if(pl.scd<=0&&ad<(ranged?140:50)&&t%30===0)press('S');
        if(foe.y+foe.h<pl.y-10&&pl.onGround&&ad<40&&t%40===0)press('J')}
      for(const p of proj)if(!p.own&&Math.abs(p.x-px)<30&&Math.abs(p.y-pl.y-10)<20&&pl.rcd<=0){press('O');break}
      if(typeof dsh!=='undefined')for(const d of dsh){const near=Math.abs(d.x-px);if(d.k==='orb'&&!(d.wt>0)&&near<34&&Math.abs(d.y-pl.y-12)<24||d.k==='wave'&&!(d.warn>0)&&near<Math.abs(d.vx)*9+12&&(px-d.x)*d.vx>0||(d.k==='drop'||d.k==='pil')&&d.warn<9&&near<d.w/2+9||d.k==='nova'&&Math.abs(Math.hypot(d.x-px,d.y-pl.y-12)-d.r)<22){if(d.k==='wave'&&d.h<30)press('J');else if(pl.rcd<=0)press('O');else press('J');break}}
      tick();if(!pl)break}
    return{t:+(t/60).toFixed(1),hits,taken,died,maxHp,dead:!!foe.dead,hpLeft:foe.dead?0:Math.round(100*foe.hp/foe.max)}}
  finally{save.cls[cls].wep=keep.wep;save.armor=keep.armor;save.cls[cls].ranks=keep.ranks;save.meta=keep.meta;save.heat=keep.heat;save.crypt=keep.crypt;for(const k of['L','R','A','O','S','J','D'])held[k]=false}};
window.MED=a=>{const s=[...a].sort((x,y)=>x-y);return s[s.length>>1]};
window.botCard=i=>{const own=new Set(pl.cards||[]);const L=CARDS.filter(c=>!own.has(c.id)&&c.st);const c=L[(i*7)%L.length];(pl.cards=pl.cards||[]).push(c.id);c.once?.(pl);restat()};
window.CLIMB=(cls,fs,n=3,ms=38000)=>{const t0=performance.now(),R=[];for(const f of fs){const a=[];for(let i=0;i<n;i++){if(performance.now()-t0>ms)break;a.push(BOT(cls,f,{build:1,cards:1,limit:60*180}))}if(a.length)R.push(f+': '+MED(a.map(r=>r.t))+'s taken '+Math.round(100*MED(a.map(r=>r.taken/r.maxHp)))+'% died '+a.map(r=>r.died).join('')+(a.some(r=>!r.dead)?' UNBEATEN':'')+' n'+a.length)}return R};

/* BAL(floors, n, ms): all four heroes against the same bosses */
window.BAL=(fs,n,ms,o={})=>{const t0=performance.now(),R={};for(const f of fs)for(const c of o.cls||['knight','ranger','pyro','rogue','cave']){const a=[];for(let i=0;i<n;i++){if(performance.now()-t0>ms)break;a.push(BOT(c,f,{build:1,cards:1,limit:60*150,...o}))}if(a.length)(R[f]=R[f]||{})[c]=MED(a.map(r=>r.t))+'s hurt '+Math.round(100*a.reduce((s,r)=>s+r.taken/r.maxHp,0)/a.length)+'% d'+a.map(r=>r.died).join('')+(a.some(r=>!r.dead)?' UNB'+a.map(r=>r.hpLeft).join('/'):'')+' n'+a.length}return JSON.stringify(R).replaceAll('},','},\n')};
/* DPS(cls, weapon, style, foe, distance, fromBehind): damage per second on a foe that stands still */
window.DPS=(cls,wep,style,foe,dist,back)=>{goCamp();delete save.lock;const k=save.cls[cls].wep;save.cls[cls].wep=wep;save.meta={};save.heat=[];startRun(cls,1);for(let i=0;i<5;i++)tick();enemies=[boss];hazards=[];chests=[];
  for(let c=2;c<24;c++){ceil[c]=3;gnd[c]=15;for(let y=0;y<LH;y++)tl[y*LW+c]=y<=3||y>=15?1:0}pl.x=8*TS;pl.y=15*TS-pl.h;const x=8*TS;spawn(foe,x+dist,15*TS-ET[foe].h);const e=enemies.at(-1),T=1500;e.max=e.hp=1e7;
  for(let i=0;i<T;i++){e.x=e.px=x+dist;e.y=15*TS-e.h;e.vx=e.vy=0;e.st='walk';e.t=0;e.cd=99;e.stun=9;e.sleep=false;e.dead=false;e.face=back?1:-1;e.poise=e.pmax=1e9;e.stg=0;e.guard=0;e.rng=0;pl.hp=pl.max;pl.x=x;pl.face=1;for(const q of['L','R','A','O','S','J'])held[q]=false;
    if(style==='tap'){if(i%4===0)press('A')}else if(style==='hold'){const c=cls==='ranger'?46:cls==='pyro'?224:66;if(i%c<(cls==='ranger'?34:cls==='pyro'?152:40)){if(i%c===0)press('A');held.A=true}}
    else if(pl.scd<=0)press('S');tick()}
  save.cls[cls].wep=k;return Math.round((1e7-e.hp)/(T/60))};