/* Deepdelve Caveman test (test builds only). Needs deeptest.js. CAVET(alt, wep) plays every move and shows close-up frames. */
window.CAVET=window.eval(`(function(alt,wep,cls){cls=cls||'cave';const out={},pics=[];delete save.lock;save.cls[cls].wep=wep||0;startRun(cls,1);if(alt){pl.wpns=['base',alt];equipW(pl,1)}DT.run(200);
 const shot=lab=>{render(1);const s=document.getElementById('c')||document.querySelector('canvas'),k=s.width/VW,c=document.createElement('canvas');c.width=480;c.height=300;const x=c.getContext('2d');
   x.drawImage(s,(pl.x-cam.x-35)*k,(pl.y-cam.y-38)*k,120*k,75*k,0,0,480,300);x.fillStyle='#fff';x.font='16px sans-serif';x.fillText(lab,6,18);pics.push(c)};
 const flat=()=>{enemies=[boss];hazards=[];chests=[];wproj=[];allies=[];for(let c=2;c<40;c++){ceil[c]=3;gnd[c]=15;for(let y=0;y<LH;y++)tl[y*LW+c]=y<=3||y>=15?1:0}chunks=new Map();for(const k in held)held[k]=false;stop=0;
   pl.x=8*TS;pl.y=15*TS-pl.h;pl.vx=pl.vy=0;pl.state='normal';pl.face=1;pl.hp=pl.max;pl.rage=0;DT.run(30)};
 const foe=(k,d)=>{spawn(k,pl.x+d,15*TS-ET[k].h);const e=enemies.at(-1);e.hp=e.max=50000;e.sleep=false;return e};
 const still=(e,n,f)=>DT.run(n,i=>{const x=e.x;e.st='walk';e.t=0;e.cd=99;e.vx=0;return f&&f(i)});
 flat();shot('idle');let e=foe('ogre',24);const seen=new Set();
 still(e,110,i=>{held.A=false;if(i%4===0)press('A');const q=pl.state+pl.ci+':'+pl.t;if(/^atk/.test(pl.state)&&!seen.has(q)&&(pl.t===4||pl.t===9||pl.ci===2&&(pl.t===11||pl.t===15)))shot(q);seen.add(q);return false});
 out.combo=50000-e.hp;out.rage=pl.rage;
 for(const d of[40,90,150,200]){flat();e=foe('goblin',d);held.A=true;press('A');still(e,50);if(d===90)shot('charge');held.A=false;still(e,6);if(d===90)shot('throw');still(e,9);if(d===150)shot('fly');still(e,50);out['rock'+d]=50000-e.hp}
 flat();e=foe('skeleton',50);pl.scd=0;press('S');DT.run(10);shot('roar wind');DT.run(7);shot('roar');out.roar=50000-e.hp;out.stun=e.stun;
 flat();e=foe('goblin',20);press('J');still(e,8);held.J=false;press('A');still(e,6);held.A=false;shot('air ci'+pl.ci);still(e,40);out.air=50000-e.hp;
 flat();e=foe('goblin',0);e.x=pl.x;press('J');still(e,14);held.D=true;press('A');still(e,5);shot('down');still(e,30);held.D=false;out.pogo=50000-e.hp;
 flat();held.R=true;DT.run(20);shot('run');held.R=false;press('O');DT.run(6);shot('roll');
 flat();pl.inv=0;hurtPlayer(10,pl.x+20);DT.run(3);shot('hurt');pl.rage=6;pl.rageT=240;pl.state='normal';DT.run(30);shot('raging');
 out.errs=DT.errs;document.querySelectorAll('#dts').forEach(q=>q.remove());window.CPICS=pics;DT.sheet(pics,6);return JSON.stringify(out)})`);
