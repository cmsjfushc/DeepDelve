/* Deepdelve: a creature of its own for each of the 34 bosses on floors 17 to 50 (art only: stats, moves and rules are
   untouched). deepart.js gave them shared body plans; here every one is drawn from scratch with its own silhouette,
   idle motion and wind-up / strike poses. Drawn with the origin at the boss's feet, facing right (the wrapper below
   turns it, squashes it when it dies and adds a pulse in phase 2). Hit flashes come through TINT like every other body.
   K(e,al) reads the boss's state: q is the wind-up (0 to 1, a state ending in W), x the strike (1 at the blow, fading),
   L leans back while winding and forward while striking, rest is the moment after a big move. Keep each one cheap:
   no canvas filters, a few glows each. */
const BA={};
const BAFULL=K>2; // false on Low graphics (inside the block below, K is the pose reader)
{const F=c=>TINT||c;
  const ell=(g,x,y,rx,ry,c,r=0,o=1)=>{g.beginPath();g.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),r,0,6.283);g.fillStyle=F(c);g.fill();if(o){g.lineWidth=.7;g.strokeStyle=OUT;g.stroke()}};
  const poly=(g,p,c,o=1)=>{g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fillStyle=F(c);g.fill();if(o){g.lineWidth=.7;g.lineJoin='round';g.strokeStyle=OUT;g.stroke()}};
  const crv=(g,p,c,o=1)=>{const n=p.length/2,m=(i,k)=>p[((i%n)+n)%n*2+k];g.beginPath();g.moveTo((m(0,0)+m(n-1,0))/2,(m(0,1)+m(n-1,1))/2);for(let i=0;i<n;i++)g.quadraticCurveTo(m(i,0),m(i,1),(m(i,0)+m(i+1,0))/2,(m(i,1)+m(i+1,1))/2);g.closePath();g.fillStyle=F(c);g.fill();if(o){g.lineWidth=.7;g.strokeStyle=OUT;g.stroke()}};
  const line=(g,x1,y1,x2,y2,c,w,o=1)=>{g.lineCap='round';if(o&&w>=1.5){g.strokeStyle=OUT;g.lineWidth=w+1.3;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()}g.strokeStyle=F(c);g.lineWidth=w;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()};
  const qc=(g,x1,y1,cx,cy,x2,y2,c,w)=>{g.lineCap='round';g.strokeStyle=F(c);g.lineWidth=w;g.beginPath();g.moveTo(x1,y1);g.quadraticCurveTo(cx,cy,x2,y2);g.stroke()};
  const glow=(g,x,y,r,rgb,a)=>{if(TINT)return;g.save();g.globalCompositeOperation='lighter';const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`rgba(${rgb},${a})`);gr.addColorStop(1,`rgba(${rgb},0)`);g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2);g.restore()};
  const eye=(g,x,y,r,rgb)=>{ell(g,x,y,r,r*.75,`rgb(${rgb})`,0,0);glow(g,x,y,r*5,rgb,.4)};
  const S=Math.sin,C=Math.cos,PI=Math.PI;
  const K=(e,al)=>{const t=tk+(al||0),st=e.st||'',w=/W$/.test(st),nm=w?st.slice(0,-1):st,M=DB[e.k]&&DB[e.k].moves[nm],et=e.t||0;
    const q=w?Math.min(1,et/24):0,x=(M&&!w)?Math.max(0,1-et/Math.max(12,M.len*.8)):0;
    return{t,q,x,w,ty:M?M.p:'',L:x-q,ph:e.ph2?1:0,mv:Math.abs(e.vx||0)>.4?1:0,rest:st==='rest'?1:0,st}};
  /* wrapper: facing, death collapse, phase 2 aura */
  const reg=(k,fn)=>{BA[k]=fn;DRAW[k]=function(g,e,al){const kk=K(e,al);g.save();g.scale(e.face||1,1);
    if(e.dead){g.rotate(Math.min(.5,e.dt*.02));g.scale(1+e.dt*.02,Math.max(.4,1-e.dt*.025))}
    try{fn(g,e.w,e.h,kk,e)}finally{g.restore()}
    if(kk.ph&&!e.dead&&!TINT&&DB[k]){g.save();g.scale(e.face||1,1);glow(g,0,-e.h*.5,e.h*.8,DB[k].col,.1+.05*S(kk.t*.12));g.restore()}}};

  /* 17 THE MOURNER: a drifting widow of mist, a long shroud trailing behind her, tears falling */
  reg('mourner',(g,w,h,k)=>{const t=k.t,fl=-5+S(t*.05)*2.5-k.rest*3,lx=k.L*5,hx=2+lx,hy=-h*.8+fl;g.save();g.translate(0,fl);
    for(let i=0;i<4;i++){const y0=-h*.6+i*h*.15,a=.55-i*.1,len=w*(1.2+i*.5);g.globalAlpha*=a;qc(g,-w*.1,y0,-w*.7-len*.4,y0+S(t*.08+i)*5-k.mv*3,-w*.5-len,y0+h*.12+S(t*.1+i*2)*7,'#6a80b0',w*(.35-i*.05));g.globalAlpha/=a}
    crv(g,[hx,-h*.95, hx+w*.28,-h*.84, w*.3+lx*.5,-h*.62, w*.42,-h*.3, w*.5,0, w*.2,-h*.06+S(t*.12)*2, 0,h*.02, -w*.25,-h*.06+S(t*.1+2)*2, -w*.5,0, -w*.38,-h*.34, -w*.25,-h*.64, hx-w*.28,-h*.84],'#7f98c4');
    crv(g,[hx,-h*.88,hx+w*.16,-h*.78,w*.18+lx*.4,-h*.55,w*.1,-h*.25,-w*.1,-h*.25,-w*.2,-h*.55,hx-w*.14,-h*.78],'#bcd0ec',0);
    ell(g,hx+w*.06,-h*.8,w*.17,h*.075,'#e4ecf8');line(g,hx+w*.02,-h*.8,hx+w*.14,-h*.8,'#2a3550',.9,0);
    for(let s=-1;s<=1;s+=2)for(let i=0;i<3;i++){const p=(t*1.1+i*9+(s>0?4:0))%26;g.globalAlpha*=1-p/30;ell(g,hx+w*.06+s*w*.08,-h*.77+p*.8,.9,1.5,'#cfe4ff',0,0);g.globalAlpha/=1-p/30}
    const sh=[hx*.6,-h*.7],ra=k.q*1.0+k.x*.0;for(let s=-1;s<=1;s+=2){let hx2,hy2;if(k.q>0){hx2=sh[0]+s*w*(.4+k.q*.35);hy2=-h*(.78+k.q*.2)}else if(k.x>0){hx2=w*(.5+k.x*.5);hy2=-h*(.6+s*.04*k.x)}else{hx2=w*.3+S(t*.04+s)*1.5;hy2=-h*.52+S(t*.06)*1.5+s*2}
      line(g,sh[0],sh[1],hx2,hy2,'#7f98c4',w*.26,1);ell(g,hx2,hy2,w*.1,w*.1,'#e4ecf8')}
    if(k.q>0||k.x>0)glow(g,hx,hy,w*1.4,'170,200,255',.35*(k.q+k.x));g.restore()});

  /* 18 THE ORCHARD KEEPER: a crooked, burning apple tree that walks on its roots */
  reg('orchard',(g,w,h,k)=>{const t=k.t,sw=S(t*.04)*.04+k.L*.18;
    for(let i=0;i<5;i++){const a=PI*(.1+i*.2);qc(g,(i-2)*w*.08,-h*.12,(i-2)*w*.3,0,(i-2)*w*.45+S(t*.05+i)*0,0,'#2a1a12',w*.09-i%2*1.5)}
    g.save();g.rotate(sw);crv(g,[-w*.2,0,-w*.12,-h*.35,-w*.28,-h*.6,-w*.1,-h*.68,w*.12,-h*.62,w*.2,-h*.35,w*.24,0],'#3a2418');
    ell(g,w*.02,-h*.38,w*.09,h*.1,'#0a0604');eye(g,w*.03,-h*.4,w*.035,'255,170,60');eye(g,-w*.0,-h*.34,w*.025,'255,170,60');
    const arms=[[-1.9,.5],[-1.25,.55],[-.7,.5],[-.2,.45]];
    arms.forEach(([a,l],i)=>{const aa=a-(i===3?(k.q*1.1-k.x*.9):0)+S(t*.05+i)*.06,L=h*(l+(i===3?k.x*.1:0)),x2=C(aa)*L+(i===3?w*.1:0),y2=-h*.66+S(aa)*L;qc(g,0,-h*.6,x2*.4,-h*.66+S(aa)*L*.35-6,x2,y2,'#3a2418',w*.07);
      for(let f=0;f<2;f++){const fx=x2*(.5+f*.4),fy=y2*(.6+f*.4)+(1-.6)*(-h*.66)*(.0);const px=x2+(f?w*.1:-w*.1),py=y2+(f?-3:6)+S(t*.2+i+f)*2;ell(g,px,py,3.4+k.q*2,3.4+k.q*2,'#e0661a');
        if(!TINT){glow(g,px,py,w*.3+k.q*5,'255,140,40',.5);const fh=4+S(t*.4+i*2+f)*1.5+k.q*3;poly(g,[px-2,py-2,px,py-2-fh,px+2,py-2],'#ffc050',0)}}
      ell(g,x2,y2,w*.14,h*.045,i%2?'#4a2a1a':'#5a3220',aa)});
    ell(g,-w*.1,-h*.82,w*.4,h*.1,'#4a2418');for(let i=0;i<4;i++)ell(g,-w*.35+i*w*.24,-h*.88+S(i)*3,w*.12,h*.05,'#5a2a14');g.restore()});

  /* 19 THE HOUNDMASTER: a huntsman in a long coat, three hounds on chains straining ahead of him */
  reg('houndmaster',(g,w,h,k)=>{const t=k.t,wk=k.mv?S(t*.3):0,lx=k.L*4;
    poly(g,[-w*.22,0,-w*.05,0,-w*.08+wk*2,-h*.4,-w*.28,-h*.4],'#463020');poly(g,[w*.04,0,w*.2,0,w*.22,-h*.4,w*.02-wk*2,-h*.4],'#463020');
    poly(g,[-w*.34,-h*.12,w*.3,-h*.12,w*.26,-h*.72,-w*.2+lx,-h*.78],'#8e4c30');poly(g,[-w*.34,-h*.12+S(t*.1)*1.5,-w*.5,-h*.02,-w*.3,-h*.02],'#74402a');
    line(g,-w*.1,-h*.7,w*.18,-h*.2,'#a06a3a',1.5,0);ell(g,0,-h*.45,w*.1,h*.02,'#a06a3a',0,0);
    poly(g,[-w*.32+lx,-h*.9,w*.05+lx,-h*.98,w*.2+lx,-h*.82,-w*.06+lx,-h*.72],'#58321f');ell(g,w*.08+lx,-h*.83,w*.1,h*.05,'#d8b890');eye(g,w*.12+lx,-h*.84,1.2,'255,140,60');
    poly(g,[-w*.4+lx,-h*.9,w*.3+lx,-h*.9,w*.2+lx,-h*.96,-w*.2+lx,-h*.96],'#4c2c1c');poly(g,[-w*.1+lx,-h*.96,w*.1+lx,-h*.96,w*.04+lx,-h*1.12],'#4c2c1c');
    ell(g,-w*.28,-h*.35,w*.08,h*.12,'#8a6a3a',.4);line(g,-w*.28,-h*.45,-w*.1,-h*.6,'#d8c890',1.3,0);
    const reach=k.q>0?-.35*k.q:k.x>0?k.x:0.1*S(t*.1);
    for(let i=0;i<3;i++){const bx=w*(.5+i*.1+reach*.75+(i===1?.0:0)),by=-h*(.62-i*.17)+S(t*.2+i*2)*2*(k.mv+1)-(k.q>0?i*0:0),aim=reach>.5?1:0;
      line(g,w*.15,-h*(.6-i*.1),bx-w*.1,by+2,'#8a8a90',.9,0);g.save();g.translate(bx,by);g.rotate((i-1)*.15-aim*.2);ell(g,-w*.05,0,w*.2,h*.07,'#64402a');
      const jw=.3+Math.max(0,reach)*.5+S(t*.5+i)*.12;poly(g,[w*.08,-1.5,w*.28,-jw*4-1,w*.28,-1],'#80563a');poly(g,[w*.08,1,w*.28,jw*5+1,w*.26,1],'#80563a');
      poly(g,[w*.0,-3,w*.07,-7,w*.1,-3],'#80563a');eye(g,w*.1,-2,.9,'255,90,40');ell(g,-w*.22,0,w*.07,h*.025,'#80563a',S(t*.4+i)*.5,0);g.restore()}});

  /* 20 THE TIDEGLASS: a wave of green glass frozen mid-break, its crest curling over, shards hanging in it */
  reg('tideglass',(g,W,H,k)=>{const w=W/1.3,h=H/1.12,t=k.t,cy=-h*.42+S(t*.07)*2,rise=k.q*h*.35-k.x*h*.1,cu=1+k.q*.35-k.x*.4;g.save();g.translate(0,cy);
    const fo=[-w*.55,h*.4,-w*.35,h*.05,-w*.1,-h*.3-rise*.5,w*.15,-h*.55-rise,w*.45*cu,-h*.7-rise*.7,w*.7*cu,-h*.55-rise*.3,w*.62*cu,-h*.3,w*.4,-h*.28,w*.3,-h*.12,w*.5,h*.1,w*.25,h*.4];
    g.globalAlpha*=.88;crv(g,fo,'#2a9a9a');g.globalAlpha/=.88;
    crv(g,[-w*.2,h*.3,-w*.05,0,w*.12,-h*.3-rise*.5,w*.4*cu,-h*.5-rise*.7,w*.2,-h*.1,w*.1,h*.28],'#5ad8c8',0);
    for(let i=0;i<5;i++){const a=i*.9,x=-w*.3+i*w*.17;line(g,x,h*.3,x+w*.1,-h*.05+S(t*.05+i)*3,'rgba(220,255,250,.5)',.7,0)}
    for(let i=0;i<7;i++){const px=w*.15*cu+C(i*2.1)*w*.3*cu+i*w*.05,py=-h*.62-rise*.8+S(i*1.7)*h*.1;poly(g,[px,py-3,px+2,py,px,py+3,px-2,py],'#d8fff8')}
    poly(g,[w*.5*cu,-h*.66-rise*.6,w*.72*cu,-h*.6-rise*.3,w*.6*cu,-h*.5],'#e8fffb');eye(g,w*.2,-h*.15,w*.07,'255,255,250');ell(g,w*.2,-h*.15,w*.025,w*.045,'#0a2a2a',0,0);
    for(let i=0;i<5;i++){const p=(t*.6+i*7)%20;g.globalAlpha*=1-p/22;ell(g,w*.55*cu+i*3-p*.1,-h*.32+p+rise*.3,1.4,2,'#cffaf2',0,0);g.globalAlpha/=1-p/22}g.restore()});

  /* 21 THE BROKER: a stooped bone-buyer under a huge sack of bones, a hooked cane, a purse of coins swinging */
  reg('broker',(g,w,h,k)=>{const t=k.t,stoop=.12+k.L*.1,wk=k.mv?S(t*.3):0;
    poly(g,[-w*.22,0,-w*.02,0,-w*.04+wk*2,-h*.34,-w*.2,-h*.34],'#3c2a3c');poly(g,[w*.04,0,w*.26,0,w*.22,-h*.34,w*.04-wk*2,-h*.34],'#3c2a3c');
    g.save();g.translate(-w*.1,-h*.4);g.rotate(stoop);
    crv(g,[-w*.9,-h*.1,-w*1.1,-h*.5,-w*.7,-h*.78,-w*.2,-h*.62,-w*.1,-h*.2],'#6a5a40');line(g,-w*.8,-h*.74,-w*.62,-h*.84,'#3a2a1a',1.2);
    for(let i=0;i<5;i++){const bx=-w*(.9-i*.17),by=-h*(.8+S(i*2)*.03);line(g,bx,by,bx+(i%2?3:-3),by-h*.1-i%2*3,'#e8e0cc',1.8,0);ell(g,bx+(i%2?3:-3),by-h*.1-i%2*3,1.6,1.6,'#e8e0cc',0,0)}
    crv(g,[-w*.25,0,-w*.3,-h*.4,-w*.1,-h*.6,w*.2,-h*.58,w*.34,-h*.3,w*.3,0],'#6e4c7c');poly(g,[-w*.04,0,w*.04,0,w*.03,-h*.58,-w*.03,-h*.58],'#d8b050',0);
    for(let i=0;i<3;i++)ell(g,-w*.15+i*w*.15,-h*.18,2,2,'#e0c060',0,0);
    ell(g,w*.1,-h*.74,w*.13,h*.09,'#c8b090');poly(g,[w*.2,-h*.76,w*.34,-h*.7,w*.2,-h*.68],'#c8b090');eye(g,w*.15,-h*.76,1.1,'255,220,120');
    ell(g,w*.02,-h*.82,w*.36,h*.03,'#4c3054');ell(g,w*.02,-h*.88,w*.17,h*.07,'#4c3054');
    const ar=k.q>0?-1.2*k.q-.2:k.x>0?.4-1.6*k.x:.4+S(t*.05)*.05;g.save();g.translate(w*.15,-h*.5);g.rotate(ar);line(g,0,0,0,h*.3,'#6e4c7c',w*.22);g.translate(0,h*.3);
    g.rotate(k.x>0?-.44+.1*k.x:-ar*.6-.2);line(g,0,0,0,h*.42,'#c09a58',2);g.strokeStyle=F('#c09a58');g.lineWidth=2;g.beginPath();g.arc(-w*.12,h*.42,w*.12,0,PI);g.stroke();
    ell(g,0,h*.02,w*.07,w*.07,'#c8b090');g.restore();
    g.save();g.translate(w*.3,-h*.2);g.rotate(S(t*.07)*.3+k.mv*.2);line(g,0,0,0,h*.12,'#8a6a2a',.7,0);ell(g,0,h*.14,w*.1,w*.1,'#e0c060');g.restore();g.restore()});

  /* 22 THE MOTH SAINT: a candle-bearing moth in vestments, great dusty wings with watching eyes */
  reg('mothsaint',(g,w,h,k)=>{const t=k.t,cy=-h*.5+S(t*.06)*2,fl=S(t*.16)*.22,up=k.q*.9-k.x*.7;g.save();g.translate(0,cy);
    for(let s=0;s<2;s++){g.save();g.translate(-w*.1,-h*.2);g.rotate(-(s?.35:.75)-fl*(s?1:.8)-up);g.globalAlpha*=s?.75:.95;
      crv(g,[0,0,-w*.5,-h*.45,-w*1.4,-h*.6,-w*1.9,-h*.3,-w*1.7,h*.1,-w*.9,h*.2,-w*.3,h*.1],s?'#b8a878':'#e8dcb0');
      ell(g,-w*1.1,-h*.2,w*.28,w*.28,'#f4ecd0');ell(g,-w*1.1,-h*.2,w*.15,w*.15,'#3a2a1a');ell(g,-w*1.1,-h*.2,w*.06,w*.06,'#f4ecd0',0,0);g.globalAlpha/=s?.75:.95;g.restore()}
    crv(g,[-w*.3,h*.55,-w*.15,h*.1,-w*.25,-h*.2,w*.05,-h*.3,w*.3,-h*.15,w*.22,h*.15,w*.3,h*.55],'#c8b888');line(g,w*.0,h*.5,w*.03,-h*.2,'#8a7a5a',1,0);
    poly(g,[-w*.35,-h*.28,-w*.2,-h*.2,-w*.1,-h*.32,w*.04,-h*.22,w*.18,-h*.33,w*.34,-h*.2,w*.34,-h*.28,w*.1,-h*.4,-w*.2,-h*.4],'#f0e8d0');
    ell(g,w*.05,-h*.46,w*.18,w*.18,'#8a7a5a');eye(g,w*.15,-h*.48,w*.07,'255,240,180');eye(g,w*.04,-h*.5,w*.05,'255,240,180');
    for(const s2 of[-1,1]){const x0=w*.12+s2*w*.08;qc(g,x0,-h*.6,x0+s2*w*.2+w*.1,-h*.8,x0+s2*w*.3+w*.3,-h*.72+S(t*.1+s2)*2,'#f0e8d0',1.2);for(let i=1;i<4;i++){const a=i*.2;line(g,x0+s2*w*.1+w*.1+a*10,-h*.7-a*8,x0+s2*w*.1+w*.1+a*10+3,-h*.7-a*8-3,'#f0e8d0',.7,0)}}
    const hx=w*.4+k.x*w*.3,hy=-h*.05-k.q*h*.35;line(g,w*.12,-h*.2,hx,hy,'#c8b888',w*.14);
    poly(g,[hx-w*.07,hy,hx+w*.07,hy,hx+w*.07,hy+h*.28,hx-w*.07,hy+h*.28],'#f0e8d0');ell(g,hx,hy-4,w*.045+k.q*2+k.x*3,h*.07+k.q*3+k.x*5,'#ffd060',0,0);poly(g,[hx-1.5,hy-1,hx,hy-8-S(t*.5)*2-k.q*4,hx+1.5,hy-1],'#fff2b0',0);
    glow(g,hx,hy-4,w*1.2+k.q*10+k.x*18,'255,220,120',.5);
    g.strokeStyle=F('#ffe8a0');g.lineWidth=.9;g.beginPath();g.ellipse(w*.05,-h*.72,w*.35,h*.05,0,0,6.283);g.stroke();g.restore()});

  /* 23 THE CANTOR ENGINE: a four-legged organ of green brass that sings, its pipes fanning out like a sunburst */
  reg('cantor',(g,w,h,k)=>{const t=k.t,br=1+S(t*.08)*.04+k.q*.18-k.x*.08,wk=k.mv?t*.25:0;
    for(let i=0;i<4;i++){const x=-w*.36+i*w*.24,ph=S(wk+i*1.6)*(k.mv?1:0),lh=h*.22+ph*3-(ph>0?0:0);line(g,x,-h*.22,x+ph*2,-ph*2,'#2a2a30',w*.07);ell(g,x+ph*2,-ph*2-1,w*.06,h*.04,'#1a1a20')}
    g.save();g.translate(0,-h*.22);g.scale(1,br);poly(g,[-w*.48,0,w*.48,0,w*.44,-h*.36,-w*.44,-h*.36],'#3a5a48');g.restore();
    for(let i=1;i<5;i++)line(g,-w*.46+i*w*.02,-h*.22-i*h*.07*br,w*.46-i*w*.02,-h*.22-i*h*.07*br,'#1a2a20',1,0);
    ell(g,-w*.08,-h*.38*br-h*.2,w*.1,w*.1,'#c8e8d0');ell(g,-w*.08,-h*.38*br-h*.2,w*.06,w*.06,'#8ad0a0',0,0);glow(g,-w*.08,-h*.38*br-h*.2,w*.35,'140,240,160',.5+k.q*.4);
    const px=0,py=-h*.22-h*.36*br;
    for(let i=0;i<9;i++){const a=-PI/2+(i-4)*.26+k.x*.12*(i-4)*.2+S(t*.06+i)*.01,L=h*(.38+(4-Math.abs(i-4))*.06)+k.q*h*.07*(i%2),wd=w*.045;g.save();g.translate(px,py);g.rotate(a+PI/2);
      poly(g,[-wd,0,wd,0,wd,-L,-wd,-L],i%2?'#8ad0a0':'#c8a850');ell(g,0,-L*.78,wd*.8,wd*.9,'#0a1410',0,0);g.restore();
      if(k.q>0||k.x>0||k.ph)glow(g,Math.sin(a)*L,py-Math.cos(a)*L*0+(-Math.cos(a)*L)*1,w*.15,'140,240,160',.4*(k.q+k.x)+.12*k.ph)}
    for(let s=0;s<2;s++){const hx=w*.5+k.x*4,hy=-h*(.34+s*.08);line(g,w*.3,-h*.38-s*3,hx,hy,'#c8a850',w*.06);ell(g,hx,hy,w*.05,w*.05,'#e8d890')}
    for(let i=0;i<6;i++)poly(g,[w*.36+i*2.2,-h*.2,w*.36+i*2.2+1.6,-h*.2,w*.36+i*2.2+1.6,-h*.24,w*.36+i*2.2,-h*.24],i%2?'#1a1a20':'#e8e8d8',0)});

  /* 24 THE WAKING GIANT: a hill that stood up: moss, a tree on its back, a sunk head with one open eye, fists like boulders */
  reg('giant',(g,w,h,k)=>{const t=k.t,br=S(t*.04)*h*.012,sw=k.L*.12;
    poly(g,[-w*.32,0,-w*.06,0,-w*.08,-h*.3,-w*.34,-h*.3],'#4a4034');poly(g,[w*.04,0,w*.34,0,w*.3,-h*.3,w*.04,-h*.3],'#4a4034');
    g.save();g.translate(0,-h*.3);g.rotate(sw);g.translate(0,h*.3);
    const arm=(sx,ang,len,c)=>{g.save();g.translate(sx,-h*.7+br);g.rotate(ang);line(g,0,0,0,len,c,w*.2);ell(g,0,len,w*.15,w*.14,c==='#6a5a44'?'#7a6a50':'#8a7a5c');ell(g,w*.02,len+3,2,1.2,'#4a4034',0,0);g.restore()};
    arm(-w*.4,.15+S(t*.03)*.03,h*.5,'#6a5a44');
    crv(g,[-w*.62,-h*.5,-w*.55,-h*.85+br,-w*.1,-h*.92+br,w*.3,-h*.8+br,w*.62,-h*.55,w*.4,-h*.3,-w*.4,-h*.3],'#7a6a50');
    crv(g,[-w*.5,-h*.7,-w*.3,-h*.9+br,w*.1,-h*.9+br,w*.2,-h*.84,-w*.2,-h*.78],'#5a7a3a',0);for(let i=0;i<4;i++)ell(g,-w*.4+i*w*.28,-h*.52,w*.1,h*.03,'#5a4a3a',0,0);
    ell(g,-w*.42,-h*.86+br,w*.1,h*.04,'#8a8070');ell(g,-w*.1,-h*.93+br,w*.13,h*.04,'#8a8070');
    line(g,-w*.32,-h*.9+br,-w*.34,-h*1.1+br,'#3a2818',2.4);for(let i=0;i<3;i++)ell(g,-w*.34+(i-1)*w*.14,-h*1.12+br-(i%2)*4,w*.16,h*.05,i%2?'#4a7a2a':'#3a6a2a');
    ell(g,w*.2,-h*.74+br,w*.2,h*.1,'#6a5a44');eye(g,w*.28,-h*.76+br,w*.055+k.q*1.4,'255,210,120');
    for(let i=0;i<5;i++)line(g,w*.12+i*w*.04,-h*.66+br,w*.1+i*w*.04+S(t*.05+i)*1.5,-h*.52,'#4a6a2a',1.2,0);
    const fa=k.q>0?-2.7*k.q+.1:k.x>0?.4-k.x*.0+(1-k.x)*0:-.1+S(t*.04)*.05;arm(w*.42,k.x>0?-.35+(1-k.x)*0:fa,h*.5+k.x*h*.06,'#7a6a50');
    g.restore()});

  /* 25 THE BRIAR QUEEN: a woman woven from thorned vines, her skirt a hedge, her crown spikes pointing inward */
  reg('briar',(g,w,h,k)=>{const t=k.t,sw=S(t*.05);
    for(let i=0;i<14;i++){const a=(i/13-.5)*2,x0=a*w*.18,x1=a*w*.52+S(t*.04+i)*2,m=i%2?'#94344c':'#5e1c34';qc(g,x0,-h*.46,x0*1.5+S(i)*4,-h*.2,x1,0,m,2.1);
      if(i%3===0){const ty=-h*(.1+((i*7)%5)*.07),tx=x1*(1-(ty/-h)*.3);poly(g,[tx,ty,tx+4,ty-2,tx+1,ty+2],'#f0c8a8',0)}}
    poly(g,[-w*.2,-h*.45,w*.2,-h*.45,w*.12,-h*.1,-w*.12,-h*.1],'#6a2038',0);
    crv(g,[-w*.14,-h*.45,-w*.12,-h*.62,-w*.1,-h*.72,w*.1,-h*.72,w*.12,-h*.62,w*.14,-h*.45],'#a83c56');for(let i=0;i<4;i++)qc(g,-w*.12,-h*.5-i*h*.06,0,-h*.45-i*h*.06+S(i+t*.03)*2,w*.12,-h*.52-i*h*.06,'#5e1c34',1.4);
    for(const[rx,ry]of[[-w*.14,-h*.7],[w*.16,-h*.5],[-w*.1,-h*.34]]){ell(g,rx,ry,w*.07,w*.07,'#c83048');ell(g,rx,ry,w*.04,w*.04,'#8a1a2c',0,0);ell(g,rx,ry,w*.015,w*.015,'#e06070',0,0)}
    const hx=w*.04+k.L*3,hy=-h*.84;ell(g,hx,hy,w*.12,h*.08,'#e8d4d0');eye(g,hx+w*.06,hy,w*.025,'255,90,120');
    for(let i=0;i<9;i++){const a=i/8*PI*1.3+PI*.85,rx=w*.2,ry=h*.1;const cx=hx+C(a)*rx,cy=hy-h*.02+S(a)*ry*.85;poly(g,[cx-1.5,cy-1.5,cx+1.5,cy+1.5,hx+C(a)*rx*.55,hy-h*.02+S(a)*ry*.5],'#d8a040',0)}
    g.strokeStyle=F('#b04258');g.lineWidth=1.4;g.beginPath();g.ellipse(hx,hy-h*.02,w*.2,h*.1,0,PI*.85,PI*2.15);g.stroke();
    for(let s=-1;s<=1;s+=2){let ex,ey;const sx=s*w*.12,sy=-h*.7;if(s>0&&k.q>0){ex=-w*.2;ey=-h*(1.0+k.q*.15)}else if(s>0&&k.x>0){ex=w*(.7+k.x*.4);ey=-h*.5+(1-k.x)*h*.2}else{ex=sx+s*w*.3+sw*3*s;ey=-h*.35+S(t*.07+s)*4+(s>0?-4:0)}
      g.strokeStyle=OUT;g.lineWidth=4.6;g.lineCap='round';g.beginPath();g.moveTo(sx,sy);g.quadraticCurveTo((sx+ex)/2+(s>0?w*.1:-w*.1),(sy+ey)/2-8+(s>0&&k.x>0?10:0),ex,ey);g.stroke();qc(g,sx,sy,(sx+ex)/2+(s>0?w*.1:-w*.1),(sy+ey)/2-8+(s>0&&k.x>0?10:0),ex,ey,'#a83c56',3);
      poly(g,[ex-2,ey-2,ex+5,ey,ex-2,ey+3],'#f0c8a8',0)}});

  /* 26 THE BELLRINGER: a great bronze bell that walks on two thin legs, the thing inside hanging from the mouth */
  reg('bellringer',(g,w,h,k)=>{const t=k.t,sw=S(t*.07)*.05+k.L*.4,wk=k.mv?S(t*.3):0;
    for(const s of[-1,1])line(g,s*w*.14,-h*.3,s*w*.18+s*wk*3,-1,'#2a2630',2.2);for(const s of[-1,1])ell(g,s*w*.18+s*wk*3,-1,w*.1,h*.02,'#2a2630');
    g.save();g.translate(0,-h*.98);g.rotate(sw);g.translate(0,h*.98);
    poly(g,[-w*.65,-h*.99,w*.65,-h*.99,w*.65,-h*.93,-w*.65,-h*.93],'#3a2a1a');
    crv(g,[-w*.14,-h*.94,-w*.28,-h*.8,-w*.34,-h*.6,-w*.5,-h*.42,-w*.66,-h*.3,w*.66,-h*.3,w*.5,-h*.42,w*.34,-h*.6,w*.28,-h*.8,w*.14,-h*.94],'#a8803a');
    crv(g,[-w*.1,-h*.9,-w*.2,-h*.7,-w*.3,-h*.5,-w*.2,-h*.4,-w*.05,-h*.5,-w*.05,-h*.7],'#d8b868',0);
    for(let i=0;i<3;i++)line(g,-w*.5+i*w*.04,-h*.42-i*h*.1,w*.5-i*w*.04,-h*.42-i*h*.1,'#6a4a1a',1,0);for(let i=0;i<4;i++)line(g,-w*.4+i*w*.25,-h*.3,-w*.4+i*w*.25+2,-h*.15,'#4a8a6a',1.1,0);
    ell(g,0,-h*.3,w*.66,h*.03,'#3a2a14');ell(g,0,-h*.2,w*.17,h*.1,'#1a1620',0,0);ell(g,w*.05,-h*.22,w*.09,h*.075,'#e8e0cc');eye(g,w*.08,-h*.23,1.4,'200,200,255');
    const cl=-S(sw*3)*w*.3;line(g,0,-h*.5,cl,-h*.12,'#4a3a2a',1,0);ell(g,cl,-h*.08,w*.1,w*.1,'#5a4a2a');
    for(const s of[-1,1]){const ex=s*w*(.62+(s>0?k.x*.25:0)),ey=-h*(.5-(s>0?k.q*.35:0));line(g,s*w*.55,-h*.36,ex+s*3,ey+8,'#2a2630',1.6)}
    g.restore();
    if(k.x>0&&!TINT){g.strokeStyle='rgba(255,230,160,'+(.8*k.x)+')';g.lineWidth=1.3;for(let i=0;i<3;i++){const r=(1-k.x)*40+i*9;g.beginPath();g.arc(w*.2,-h*.3,r,-.8,.8);g.stroke()}}});

  /* 27 THE STAR EATER: a night-sky leviathan with a jaw that hinges wide open on a mouth full of stars */
  reg('stareater',(g,w,h,k)=>{const t=k.t,cy=-h*.5+S(t*.05)*1.5,op=.22+S(t*.06)*.05+k.q*.75-k.x*.15,wag=S(t*.09);g.save();g.translate(0,cy);
    for(const s of[-1,1])crv(g,[-w*.42,0,-w*.62,s*h*.35+wag*4,-w*.8,s*h*.55+wag*7,-w*.72,s*h*.15+wag*4,-w*.62,0],'#2a1a54');
    const hx=w*.06,hy=h*.1,lx=hx+C(op)*w*.46,ly=hy+S(op)*w*.46;
    poly(g,[hx,hy-h*.02,w*.5,hy-h*.04,lx,ly,hx,hy+h*.02],'#07040f',0);
    for(let i=0;i<9;i++){const u=(i*.37+.1)%1,v=(i*.61+.2)%1,sx=hx+(w*.5-hx)*u+(lx-w*.5)*u*v,sy=hy-h*.04*u+(ly-hy)*v*u;if(!TINT){g.fillStyle='rgba(255,255,255,'+(.5+.5*S(t*.2+i*2))+')';g.fillRect(sx,sy,1.2,1.2)}}
    glow(g,w*.3,hy+S(op)*h*.5*.5,w*.35,'190,170,255',.35+k.q*.3);
    crv(g,[-w*.5,0,-w*.3,-h*.34,0,-h*.42,w*.3,-h*.3,w*.52,-h*.06,w*.5,hy-h*.04,hx,hy-h*.02,-w*.3,h*.2],'#3a2a6a');
    for(let i=0;i<5;i++)ell(g,-w*.25+i*w*.12,-h*.22+S(i*2)*3,.9,.9,'#fff',0,0);
    poly(g,[-w*.1,-h*.36,w*.05,-h*.34,-w*.1-w*.1,-h*.7-S(t*.1)*2],'#5a3a9a');
    g.save();g.translate(hx,hy);g.rotate(op);crv(g,[0,-h*.02,w*.44,-h*.01,w*.5,h*.06,w*.3,h*.22,0,h*.2],'#5a3a9a');
    for(let i=0;i<5;i++)poly(g,[w*.1+i*w*.08,-h*.01,w*.14+i*w*.08,-h*.01,w*.12+i*w*.08,-h*.09],'#f0ecff',0);g.restore();
    for(let i=0;i<5;i++)poly(g,[w*.12+i*w*.08,hy-h*.03,w*.16+i*w*.08,hy-h*.03,w*.14+i*w*.08,hy+h*.05],'#f0ecff',0);
    eye(g,w*.3,-h*.15,h*.07,'230,215,255');ell(g,w*.31,-h*.15,h*.025,h*.045,'#1a0a3a',0,0);
    if(k.ph)glow(g,0,0,w*.6,'160,120,255',.18);g.restore()});

  /* 28 THE SALT WIDOW: a spider-woman of white salt crystal, veiled in black, a red hourglass on her chest */
  reg('saltwidow',(g,w,h,k)=>{const t=k.t,wk=k.mv?S(t*.3)*3:0,lean=k.L*4;
    for(let i=0;i<9;i++){const x=-w*.6+i*w*.15;poly(g,[x,0,x+w*.07,-h*.08-(i%3)*h*.04,x+w*.14,0],i%2?'#e8e4d8':'#cfc8b8')}
    const legs=[[-1.05,-.35,-1.25],[-.6,-.8,-.8],[.65,-.8,.8],[1.05,-.4,1.2]];
    legs.forEach(([fx,ky,lx],i)=>{const fr=i>=2,bx=fr?w*.1:-w*.1;let kx=lx*w*.55,kyy=ky*h*1.05+(i%2?3:-2)*S(t*.08+i)*.6,fxx=fx*w*.9+(i%2?wk:-wk),fyy=-1;
      if(k.q>0){kyy-=h*.2*k.q;fxx+=(fr?-1:0)*w*.2*k.q;fyy-=h*.25*k.q*(fr?1:.3)}
      if(k.x>0&&fr){fxx=lerp(fxx,w*(1.45),k.x);fyy=lerp(fyy,-h*.32,k.x);kx=lerp(kx,w*.8,k.x);kyy=lerp(kyy,-h*.62,k.x)}
      g.strokeStyle=OUT;g.lineWidth=3.6;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(bx,-h*.5);g.lineTo(kx,kyy);g.lineTo(fxx,fyy);g.stroke();g.strokeStyle=F(i%2?'#f4f0e8':'#e0dccc');g.lineWidth=2.2;g.stroke();
      poly(g,[fxx-1.2,fyy-4,fxx+1.2,fyy-4,fxx,fyy+2],'#fff',0)});
    crv(g,[-w*.3,-h*.15,-w*.2,-h*.4,-w*.02+lean,-h*.62,w*.22+lean,-h*.62,w*.3,-h*.4,w*.34,-h*.1],'#e8e4d8');
    crv(g,[-w*.12,-h*.15,-w*.1,-h*.4,w*.05+lean*.5,-h*.55,w*.2,-h*.4,w*.2,-h*.15],'#f8f4ec',0);
    poly(g,[w*.06+lean*.4,-h*.5,w*.15+lean*.4,-h*.5,w*.1+lean*.4,-h*.43,w*.15+lean*.4,-h*.36,w*.06+lean*.4,-h*.36,w*.11+lean*.4,-h*.43],'#b02020',0);
    const hx=w*.1+lean,hy=-h*.76;ell(g,hx,hy,w*.15,h*.085,'#efe9dc');crv(g,[hx-w*.2,hy-h*.1,hx+w*.2,hy-h*.1,hx+w*.26,hy+h*.12,hx+w*.1,hy+h*.3,hx-w*.12,hy+h*.28,hx-w*.28,hy+h*.12],'rgba(20,18,28,.88)',0);
    ell(g,hx+w*.04,hy,w*.12,h*.06,'#efe9dc',0,0);for(const e2 of[0,.09])line(g,hx+w*.03+e2*w,hy-1,hx+w*.09+e2*w,hy-1,'#1a1a22',.9,0);
    for(let i=0;i<3;i++){const p=(t*.8+i*8)%22;g.globalAlpha*=1-p/24;ell(g,hx+w*.06,hy+3+p,.9,1.5,'#fff',0,0);g.globalAlpha/=1-p/24}
    for(const s2 of[0,1]){const ax=w*.2+lean+(k.x>0?k.x*w*.3:0)+(k.q>0?-w*.2*k.q:0),ay=-h*(.28-S(t*.05+s2)*.02)-(k.q>0?h*.25*k.q:0);line(g,w*.12+lean,-h*.56,ax+s2*3,ay+s2*3,'#e8e4d8',1.6)}});

  /* 29 THE WILL-O-KING: a teardrop of cold fire in a ragged cloak, a crown of little flames, wisps in attendance */
  reg('willking',(g,w,h,k)=>{const t=k.t,cy=-h*.5+S(t*.07)*3,sc=1+k.q*.35+k.x*.1,fk=S(t*.4)*1.5;g.save();g.translate(0,cy);
    for(let i=0;i<3;i++){const x0=(i-1)*w*.25;qc(g,x0,h*.1,x0+S(t*.09+i*2)*6-k.L*-4,h*.35,x0*1.6+S(t*.11+i)*8,h*.62+i%2*4,i%2?'#5a8ad8':'#9ac0ff',w*.2-i*.8)}
    g.globalAlpha*=.8;crv(g,[-w*.7,h*.3,-w*.5,-h*.1,-w*.2,-h*.35,w*.2,-h*.35,w*.5,-h*.1,w*.7,h*.3,w*.4,h*.22,0,h*.36,-w*.4,h*.22],'#2a3a7a');g.globalAlpha/=.8;
    g.save();g.scale(sc,sc);g.translate(k.L*3,0);crv(g,[0,-h*.55-fk,w*.2,-h*.32,w*.4,-h*.05,w*.3,h*.2,0,h*.28,-w*.3,h*.2,-w*.4,-h*.05,-w*.2,-h*.32],'#a8d0ff');
    crv(g,[0,-h*.38,w*.15,-h*.15,w*.22,h*.05,0,h*.2,-w*.22,h*.05,-w*.15,-h*.15],'#f0f8ff',0);
    ell(g,w*.06,-h*.02,w*.14,h*.09,'#16204a');eye(g,w*.12,-h*.03,w*.04,'255,255,255');eye(g,-w*.02,-h*.02,w*.035,'255,255,255');
    for(let i=0;i<5;i++){const a=(i-2)*.5,L=h*(.18+(i%2)*.06)+k.q*5,bx=S(a)*w*.3,by=-h*.42-C(a)*h*.04;poly(g,[bx-w*.06,by,bx+w*.06,by,bx+S(a)*3,by-L-S(t*.3+i)*2],i%2?'#ffe070':'#fff0a0')}
    g.fillStyle=F('#e8c04a');g.fillRect(-w*.3,-h*.44,w*.6,h*.05);g.restore();
    glow(g,0,0,w*1.5*sc,'150,190,255',.4+k.q*.3);
    for(let i=0;i<3;i++){const a=t*.05+i*2.09,ox=C(a)*w*(1+k.x*.4),oy=S(a)*h*.35;for(let j=1;j<4;j++){ell(g,C(a-j*.18)*w,S(a-j*.18)*h*.35,2.4-j*.5,2.4-j*.5,'rgba(160,200,255,.5)',0,0)}ell(g,ox,oy,3.2,3.2,'#e8f4ff',0,0);glow(g,ox,oy,9,'150,200,255',.5)}g.restore()});

  /* 30 THE FORGEMOTHER: a squat iron furnace-woman, chimney on her back, hammer in one fist and an anvil for the other */
  reg('forgemother',(g,w,h,k)=>{const t=k.t,wk=k.mv?S(t*.25)*2:0,br=1+S(t*.1)*.02;
    for(const s of[-1,1])poly(g,[s*w*.14-w*.1,0,s*w*.14+w*.1,0,s*w*.14+w*.12,-h*.28,s*w*.14-w*.12,-h*.28],'#2a1a14');
    for(let i=0;i<4;i++)ell(g,-w*.28+(t*.01+i*.4)%1*0+i*w*.04-w*.1,-h*.98-i*h*.07,3+i*1.2+S(t*.05+i),2.5+i,'rgba(120,110,110,'+(.55-i*.1)+')',0,0);
    poly(g,[-w*.4,-h*.72,-w*.26,-h*.72,-w*.24,-h*.95,-w*.38,-h*.95],'#3a2a26');ell(g,-w*.32,-h*.95,w*.07,h*.02,'#1a1010');
    g.save();g.scale(1,br);poly(g,[-w*.38,-h*.22,w*.38,-h*.22,w*.5,-h*.72,-w*.5,-h*.72],'#5a2a1a');g.restore();
    for(let i=0;i<4;i++){ell(g,-w*.36+i*w*.1,-h*.28,1.2,1.2,'#8a8a90',0,0);ell(g,w*.1+i*w*.1,-h*.28,1.2,1.2,'#8a8a90',0,0)}
    poly(g,[-w*.14,-h*.26,w*.14,-h*.26,w*.14,-h*.5,0,-h*.58,-w*.14,-h*.5],'#12080a');const fl=.7+S(t*.3)*.2+k.q*.5+k.x*.3;
    poly(g,[-w*.1,-h*.27,w*.1,-h*.27,w*.08,-h*.27-h*.17*fl,0,-h*.27-h*.26*fl,-w*.08,-h*.27-h*.17*fl],'#ff9a3a',0);poly(g,[-w*.05,-h*.27,w*.05,-h*.27,0,-h*.27-h*.14*fl],'#ffe090',0);glow(g,0,-h*.38,w*.5+k.q*10,'255,140,40',.5+k.q*.3);
    ell(g,w*.08,-h*.84,w*.14,h*.1,'#3a2a26');ell(g,w*.14,-h*.84,w*.09,h*.06,'#1a1010',0,0);eye(g,w*.17,-h*.84,w*.035,'255,150,70');poly(g,[w*.0,-h*.93,w*.2,-h*.92,w*.18,-h*.97,w*.02,-h*.97],'#6a4a3a');
    ell(g,-w*.46,-h*.5,w*.1,h*.2*br,'#6a3a2a');
    g.save();g.translate(-w*.42,-h*.68);g.rotate(.15+S(t*.05)*.03);line(g,0,0,0,h*.35,'#4a3a38',w*.15);poly(g,[-w*.1,h*.33,w*.1,h*.33,w*.12,h*.5,-w*.12,h*.5],'#6a6a72');g.restore();
    const ra=k.q>0?-2.5*k.q+.3:k.x>0?.25-1.25*k.x:.25+S(t*.05)*.04;g.save();g.translate(w*.42,-h*.7);g.rotate(ra);line(g,0,0,0,h*.4,'#5a2a1a',w*.16);g.translate(0,h*.4);g.rotate(-1.35*(1-Math.max(k.q,k.x)));
    line(g,0,0,0,h*.4,'#3a2a1a',w*.05);poly(g,[-w*.14,h*.36,w*.14,h*.36,w*.14,h*.54,-w*.14,h*.54],'#8a8a90');poly(g,[-w*.14,h*.36,w*.14,h*.36,w*.1,h*.4,-w*.1,h*.4],'#b0b0b8',0);g.restore();
    if(k.x>.4)for(let i=0;i<6;i++){const a=i*1.1;ell(g,w*.85+C(a)*(1-k.x)*40*(i%3+1)*.4,-h*.05-S(a)*(1-k.x)*30,1.2,1.2,'#ffd070',0,0)}});

  /* 31 THE PALE GARDENER: a tall, bone-pale pruner with a clipped hedge for a head and shears longer than himself */
  reg('gardener',(g,w,h,k)=>{const t=k.t,wk=k.mv?S(t*.3)*2:0,lean=k.L*3+2;
    for(let i=0;i<3;i++){const bx=-w*.1,by=-h*.62,ex=-w*(.5+i*.25)-S(t*.04+i)*2,ey=-h*(.8+i*.14);qc(g,bx,by,bx-w*.2,by-h*.3,ex,ey,'#3a5a3a',1.5);ell(g,ex,ey,3.5-i*.4,3.5-i*.4,i%2?'#4a7a4a':'#3a6a3a')}
    line(g,-w*.1,-h*.02,-w*.08+wk,-h*.42,'#2a2a2e',w*.18);line(g,w*.1,-h*.02,w*.1-wk,-h*.42,'#2a2a2e',w*.18);
    crv(g,[-w*.3,-h*.15,-w*.18,-h*.52,-w*.05+lean*.4,-h*.72,w*.14+lean*.4,-h*.72,w*.26,-h*.5,w*.34,-h*.15],'#c8d4c8');poly(g,[-w*.04,-h*.2,w*.1,-h*.2,w*.1,-h*.5,-w*.04,-h*.5],'#7a8a6a');
    const hx=w*.04+lean,hy=-h*.86;for(let i=0;i<7;i++){const a=i*.9;ell(g,hx+C(a)*w*.18,hy+S(a)*h*.06,w*.14,h*.045,i%2?'#3a6a3a':'#2e5a2e')}ell(g,hx,hy,w*.2,h*.08,'#4a7a4a');
    ell(g,hx+w*.06,hy+1,w*.11,h*.06,'#e8ece4');eye(g,hx+w*.09,hy,.9,'30,40,30');eye(g,hx+w*.03,hy,.9,'30,40,30');line(g,hx+w*.04,hy+h*.035,hx+w*.12,hy+h*.03,'#2a3a2a',.7,0);
    const sa=k.q>0?-.15-1.25*k.q:k.x>0?-.15-.95*k.x:-.15+S(t*.04)*.06,open=k.q>0?.75*k.q+.2:k.x>0?.05+(1-k.x)*.3:.3+S(t*.1)*.08;
    g.save();g.translate(w*.2+lean*.5,-h*.52);g.rotate(sa);line(g,0,0,0,h*.2,'#c8d4c8',w*.16);g.translate(0,h*.22);g.rotate(-1.1+.3*k.q+.75*k.x);
    for(const sg of[-1,1]){g.save();g.rotate(sg*open*.5);poly(g,[-2.6,0,2.2,0,.6,h*.78,0,h*.86],'#c0c8cc');ell(g,0,-h*.1,w*.1,h*.05,'#7a8a8a',0,1);g.restore()}ell(g,0,0,1.8,1.8,'#4a4a50');g.restore()});

  /* 32 THE THUNDER PRINCE: a gold-armoured prince riding a storm cloud, a jagged lightning spear, a crown of bolts */
  reg('thunderprince',(g,w,h,k)=>{const t=k.t,bob=S(t*.07)*2;g.save();g.translate(0,bob-3);
    for(let i=0;i<7;i++){const a=i*.9,bx=-w*.5+i*w*.17,by=-h*.07+S(a*2+t*.03)*3;ell(g,bx,by,w*.2,h*.08,i%2?'#4a5a8a':'#6a7aaa')}
    ell(g,0,-h*.08,w*.35,h*.1,'#7a8aba',0,0);if(!TINT&&tk%7<2){g.strokeStyle='#fff6b0';g.lineWidth=.9;g.beginPath();g.moveTo(-w*.2,-h*.1);g.lineTo(-w*.1,-h*.03);g.lineTo(-w*.16,0);g.stroke()}
    crv(g,[-w*.15,-h*.7,-w*.6,-h*.62+S(t*.06)*2,-w*.8,-h*.35,-w*.5,-h*.18,-w*.1,-h*.2],'#2a3a6a');for(let i=0;i<3;i++)ell(g,-w*.5-i*w*.1,-h*.45+i*h*.1+S(t*.08+i)*2,w*.18,h*.06,'#3a4a8a',0,0);
    const lx=k.L*3;poly(g,[-w*.2,-h*.2,w*.2,-h*.2,w*.24+lx,-h*.68,-w*.24+lx,-h*.68],'#c8a440');poly(g,[-w*.1,-h*.2,w*.1,-h*.2,w*.08,-h*.6,-w*.08,-h*.6],'#e8c860',0);
    for(const s2 of[-1,1])poly(g,[s2*w*.2+lx,-h*.66,s2*w*.4+lx,-h*.7,s2*w*.45+lx,-h*.58,s2*w*.28+lx,-h*.52],'#a88a30');
    const hx=w*.02+lx,hy=-h*.8;ell(g,hx,hy,w*.2,h*.1,'#d8b450');poly(g,[hx+w*.02,hy-h*.02,hx+w*.2,hy-h*.01,hx+w*.2,hy+h*.04,hx+w*.02,hy+h*.04],'#0a0a14',0);eye(g,hx+w*.12,hy,1.2,'255,250,170');
    for(let i=-1;i<=1;i++){const bx=hx+i*w*.14,bh=h*(.14+(1-Math.abs(i))*.05)+k.q*5;g.strokeStyle=F('#fff4a0');g.lineWidth=1.5;g.beginPath();g.moveTo(bx,hy-h*.09);g.lineTo(bx+3,hy-h*.09-bh*.4);g.lineTo(bx-2,hy-h*.09-bh*.55);g.lineTo(bx+1,hy-h*.09-bh);g.stroke()}
    const ra=k.q>0?-1.9*k.q-.1:k.x>0?1.57-(1-k.x)*.2:-.15+S(t*.05)*.05,len=h*.95;g.save();g.translate(w*.2+lx,-h*.52);g.rotate(ra);line(g,0,0,0,-h*.12,'#c8a440',w*.12);
    g.strokeStyle=OUT;g.lineWidth=3.2;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(0,h*.1);for(let i=1;i<=6;i++)g.lineTo((i%2?1:-1)*(i<6?2.2:0)+S(t*.4+i)*.6,h*.1-i*len/6);g.stroke();
    g.strokeStyle=F('#fff4b0');g.lineWidth=1.5;g.stroke();glow(g,0,-len*.7,w*.5+k.q*8+k.x*10,'255,235,140',.5);g.restore();
    if(k.x>0&&!TINT){g.strokeStyle='rgba(255,246,170,'+k.x+')';g.lineWidth=1.2;g.beginPath();g.moveTo(w*.4,-h*.52);for(let i=1;i<6;i++)g.lineTo(w*.4+i*w*.28,-h*.52+(i%2?-4:4));g.stroke()}g.restore()});

  /* 33 THE HOLLOW TWIN: a ragged figure with a hole where its heart should be, and a shade of itself a half-step behind */
  reg('twin',(g,w,h,k)=>{const t=k.t,wk=k.mv?S(t*.3)*2:0;
    const fig=(ox,al,main)=>{const L=main?k.L:k.L*.6+S(t*.06)*.2,q=main?k.q:Math.max(0,k.q-.15),x=main?k.x:k.x*.7;g.save();g.translate(ox,0);g.globalAlpha*=al;
      line(g,-w*.1,0,-w*.08+wk,-h*.4,main?'#2a2040':'#8a70c0',w*.14,main);line(g,w*.1,0,w*.1-wk,-h*.4,main?'#2a2040':'#8a70c0',w*.14,main);
      crv(g,[-w*.3,-h*.08,-w*.2,-h*.5,-w*.1+L*3,-h*.72,w*.14+L*3,-h*.72,w*.26,-h*.5,w*.34,-h*.04,w*.12,-h*.14,0,-h*.02,-w*.14,-h*.12],main?'#4a3a6a':'#7a60b0',main);
      if(main){ell(g,w*.02+L*1.5,-h*.5,w*.1,w*.1,'#07040e',0,0);g.strokeStyle='#c8a0ff';g.lineWidth=.8;g.beginPath();g.arc(w*.02+L*1.5,-h*.5,w*.12,0,6.283);g.stroke();for(let i=0;i<5;i++){const a=i*1.26+.4;line(g,w*.02+L*1.5+C(a)*w*.12,-h*.5+S(a)*w*.12,w*.02+L*1.5+C(a)*w*.22,-h*.5+S(a)*w*.22,'#c8a0ff',.7,0)}glow(g,w*.02,-h*.5,w*.35,'200,160,255',.45)}
      const hx=w*.04+L*3,hy=-h*.82;crv(g,[hx-w*.18,hy+h*.08,hx-w*.16,hy-h*.08,hx,hy-h*.14,hx+w*.16,hy-h*.06,hx+w*.2,hy+h*.08],main?'#2a2040':'#7a60b0',main);if(main){ell(g,hx+w*.06,hy,w*.11,h*.06,'#0a0612',0,0);eye(g,hx+w*.1,hy,1.2,'220,190,255');eye(g,hx+w*.02,hy,1.2,'220,190,255')}
      const ra=q>0?-2.3*q+.2:x>0?1.1+(1-x)*-.5:.3+S(t*.05)*.05;g.save();g.translate(w*.2+L*2,-h*.62);g.rotate(ra);line(g,0,0,0,h*.28,main?'#4a3a6a':'#7a60b0',w*.13,main);g.translate(0,h*.28);g.rotate(-ra*.4+(q>0?-.4:x>0?-.2:0)-PI*.5-.3);
      poly(g,[-1.2,0,1.2,0,1,h*.7,0,h*.78],main?'#d0c8f0':'#a090d8',main);line(g,-w*.16,0,w*.16,0,'#6a5a90',1.4,0);g.restore();g.restore()};
    fig(-5-S(t*.05)*3-k.x*5+k.q*4,.4,0);fig(0,1,1)});

  /* 34 THE ASH BISHOP: a tall crumbling prelate in a split mitre, swinging a censer on a long chain, ash falling from him */
  reg('ashbishop',(g,w,h,k)=>{const t=k.t,sw=S(t*.06)*.12+k.L*.1;
    poly(g,[-w*.3,0,w*.3,0,w*.36,-h*.05,w*.2,-h*.12,w*.28,-h*.18,-w*.26,-h*.18,-w*.2,-h*.1,-w*.38,-h*.04],'#4a4640',1);
    crv(g,[-w*.3,-h*.15,-w*.22,-h*.5,-w*.14,-h*.76,w*.14+k.L*2,-h*.76,w*.22,-h*.5,w*.32,-h*.15,w*.1,-h*.2,-w*.1,-h*.16],'#5a5650');poly(g,[-w*.04,-h*.2,w*.06,-h*.2,w*.05,-h*.74,-w*.03,-h*.74],'#c8c0b0',0);
    for(const[a,b,c2,d]of[[-.15,-.3,.0,-.45],[.1,-.4,.2,-.55],[-.2,-.55,-.05,-.62]])line(g,w*a,h*b,w*c2,h*d,'#ff8a3a',.8,0);glow(g,0,-h*.45,w*.5,'255,140,50',.2+k.ph*.15);
    const hx=w*.02+k.L*2,hy=-h*.84;ell(g,hx,hy,w*.13,h*.06,'#b8b0a0');eye(g,hx+w*.05,hy,1,'255,170,90');eye(g,hx-w*.02,hy,1,'255,170,90');
    poly(g,[hx-w*.2,hy-h*.04,hx+w*.2,hy-h*.04,hx+w*.12,hy-h*.1,hx+w*.02,hy-h*.34-S(t*.1)*.5,hx-w*.1,hy-h*.1],'#c8c0b0');line(g,hx+w*.0,hy-h*.12,hx+w*.02,hy-h*.3,'#2a2620',1,0);
    ell(g,hx-w*.12,hy-h*.04,w*.14,h*.02,'#a09888',0,0);
    line(g,-w*.1,-h*.7,-w*.38,-h*.42,'#5a5650',w*.2);ell(g,-w*.4,-h*.4,w*.07,w*.07,'#b8b0a0');
    const ang=k.q>0?1.9*k.q+S(t*.1)*.05:k.x>0?-1.35*k.x-.2:sw,cl=h*.34;g.save();g.translate(w*.28,-h*.62);line(g,0,0,w*.1,h*.12,'#5a5650',w*.18);g.translate(w*.1,h*.1);g.rotate(ang*(k.x>0||k.q>0?1:1));
    g.strokeStyle=F('#6a6a70');g.lineWidth=.9;g.setLineDash([2,1.4]);g.beginPath();g.moveTo(0,0);g.lineTo(0,cl);g.stroke();g.setLineDash([]);ell(g,0,cl+3,w*.14,w*.14,'#3a3430');line(g,-w*.1,cl+3,w*.1,cl+3,'#8a8478',.7,0);glow(g,0,cl+3,w*.6+k.q*6+k.x*10,'255,150,60',.5);
    for(let i=0;i<4;i++){const p=(t*.6+i*7)%24;ell(g,S(i*2+p*.1)*3,cl-p*.8,2+p*.07,2+p*.07,'rgba(110,104,98,'+(.5-p/60)+')',0,0)}g.restore();
    for(let i=0;i<7;i++){const p=(t*.5+i*9)%40,x=-w*.3+(i*5%7)*w*.1+S(t*.05+i)*3;if(!TINT){g.fillStyle='rgba(120,114,108,'+(.8-p/50)+')';g.fillRect(x,-h*.6+p*h*.012*3,1.6,1.2)}}});

  /* 35 THE WINTER QUEEN: a gown of stacked ice shards, a sunburst crown of icicles, eyes that have never closed */
  reg('winterqueen',(g,w,h,k)=>{const t=k.t,br=S(t*.04)*1;
    for(let l=0;l<3;l++){const y0=-h*(.12+l*.14),ww=w*(.56-l*.11);const p=[];const n=9;for(let i=0;i<=n;i++){const x=-ww+i*ww*2/n;p.push(x,y0+(i%2?-h*.02:h*.09+(l?-h*.02:0)))}p.push(ww*.7,y0-h*.16,-ww*.7,y0-h*.16);poly(g,p,['#6a7ac0','#8a9ad8','#a8b8f0'][l])}
    crv(g,[-w*.14,-h*.35,-w*.18,-h*.55,-w*.1,-h*.7+br,w*.12,-h*.7+br,w*.18,-h*.55,w*.14,-h*.35],'#cfe0ff');poly(g,[-w*.04,-h*.35,w*.04,-h*.35,w*.03,-h*.66,-w*.03,-h*.66],'#fff',0);
    const hx=w*.03+k.L*2,hy=-h*.8+br;for(let i=0;i<6;i++){const a=-2.6+i*.3;poly(g,[hx-w*.1,hy,hx-w*.16+C(a)*h*.22*(.8+k.q*.2),hy+S(a)*h*.32,hx-w*.05,hy+h*.04],'#cfeaff',0)}
    ell(g,hx,hy,w*.14,h*.075,'#e8f0ff');ell(g,hx+w*.05,hy,w*.045,w*.045,'#fff',0,0);ell(g,hx-w*.03,hy,w*.045,w*.045,'#fff',0,0);eye(g,hx+w*.05,hy,w*.02,'100,170,255');eye(g,hx-w*.03,hy,w*.02,'100,170,255');
    for(let i=0;i<11;i++){const a=-PI*.95+i*PI*.19,L2=h*(.2+(i%3)*.06)+(i===5?h*.08:0)+k.q*3;poly(g,[hx+C(a)*w*.1-1.6,hy-h*.06+S(a)*h*.06,hx+C(a)*w*.1+1.6,hy-h*.06+S(a)*h*.06,hx+C(a)*(w*.1+L2*.75),hy-h*.06+S(a)*(h*.06+L2)],'#e8f6ff',0);}
    glow(g,hx,hy-h*.1,w*.9,'190,230,255',.25+k.q*.3);
    for(const s2 of[-1,1]){let ex,ey;if(k.q>0){ex=s2*w*.3+w*.1;ey=-h*(.95+k.q*.1)}else if(k.x>0){ex=w*.6;ey=-h*.5+s2*3}else{ex=s2*w*.3+w*.1;ey=-h*.4+S(t*.05+s2)*2}
      line(g,s2*w*.12,-h*.62,ex,ey,'#cfe0ff',w*.1);poly(g,[ex-2,ey,ex+2,ey,ex,ey-h*.2*(k.q+.4)],'#e8f6ff',0)}
    if(k.x>0)for(let i=0;i<5;i++){const sx=w*(.55+i*.2),sh=h*(.1+.35*Math.sin(Math.min(1,(k.x*1.4-i*.12))*PI*.5)*(k.x>i*.1?1:0));poly(g,[sx-3,0,sx+3,0,sx,-sh],'#cfeaff')}
    for(let i=0;i<4;i++){const a=t*.03+i*1.57;ell(g,C(a)*w*.9,-h*.5+S(a)*h*.15,1.6,1.6,'#e8f6ff',0,0)}});

  /* 36 THE CORAL WARDEN: a drowned nautilus in a spiralled shell crowned with pink coral, tentacles gripping a coral trident */
  reg('coralwarden',(g,w,h,k)=>{const t=k.t,cy=-h*.5+S(t*.06)*3,pu=1+S(t*.12)*.03;g.save();g.translate(0,cy);
    for(let i=0;i<8;i++){const a=(i/7-.5)*1.4,bx=w*.2+S(a)*w*.3;let ex=w*.25+S(a)*w*.55+S(t*.09+i)*3,ey=h*.35+C(a)*h*.1;if(i<2&&k.q>0){ex=w*.5;ey=-h*.5*k.q+h*.1}if(i<2&&k.x>0){ex=w*(.7+k.x*.6);ey=-h*.02}
      qc(g,bx,h*.1,bx+S(a)*w*.2,h*.3+S(t*.1+i)*4,ex,ey,i%2?'#e0708a':'#c85a72',w*.07)}
    const tx=w*.7+(k.x>0?w*(.6*k.x):0),ty=-h*.02-(k.q>0?h*.3*k.q:0),ta=k.q>0?-.7*k.q:0;g.save();g.translate(tx,ty);g.rotate(ta+(k.x>0?PI/2*0:0));line(g,-w*.3,0,w*.55,0,'#d86a82',1.6);for(const o of[-3,0,3])poly(g,[w*.5,o-1,w*.7,o-.6,w*.5,o+1],'#ffd0d8',0);g.restore();
    g.save();g.scale(pu,pu);ell(g,0,0,w*.55,w*.55,'#ffc0c8');g.strokeStyle=F('#c8607a');g.lineWidth=1.5;g.beginPath();for(let i=0;i<=60;i++){const a=i*.2,r=w*.04*Math.exp(a*.2);const x=-w*.05+C(a+t*.0)*r,y=S(a)*r*1;i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();
    for(let i=0;i<5;i++){const a=-PI*.9+i*.5;line(g,C(a)*w*.55,S(a)*w*.55,C(a)*w*.62,S(a)*w*.62,'#ff90a0',1.4,0)}g.restore();
    for(let i=0;i<4;i++){const a=-PI*.78+i*.38,bx=C(a)*w*.52,by=S(a)*w*.52,len=w*(.35+(i%2)*.12),d=i%2?1:-1;qc(g,bx,by,bx+d*len*.2,by-len*.6,bx+d*len*.4,by-len,'#ff8a98',w*.07);qc(g,bx+d*len*.2,by-len*.5,bx+d*len*.5,by-len*.7,bx+d*len*.7,by-len*.8,'#ffb0bc',w*.05);ell(g,bx+d*len*.4,by-len,w*.04,w*.04,'#fff0e8',0,0)}
    ell(g,w*.4,h*.08,w*.2,h*.14,'#e0708a');eye(g,w*.5,h*.04,w*.06,'255,240,200');ell(g,w*.5,h*.04,w*.028,w*.028,'#1a0a10',0,0);if(k.ph)glow(g,0,0,w*.9,'255,120,150',.25);g.restore()});

  /* 37 THE LIGHTLESS: a tall hole in the shape of a person, four long arms, a smooth empty head, edges that fray into the dark */
  reg('lightless',(g,w,h,k)=>{const t=k.t,rim=TINT||'rgba(120,120,170,.8)',blk='#06050a';
    const tend=(x0,y0,x1,y1,wd)=>{g.lineCap='round';g.strokeStyle=rim;g.lineWidth=wd+1.4;g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo((x0+x1)/2+S(t*.07+x0)*3,(y0+y1)/2,x1,y1);g.stroke();g.strokeStyle=F(blk);g.lineWidth=wd;g.stroke()};
    for(let i=0;i<8;i++){const x=-w*.35+i*w*.1;tend(x,-h*.3,x+S(t*.06+i)*5,-1+i%2*-2,w*.07)}
    crv(g,[-w*.3,-h*.2,-w*.22,-h*.5,-w*.2,-h*.75,w*.1+k.L*3,-h*.78,w*.24,-h*.74,w*.26,-h*.45,w*.3,-h*.2,0,-h*.12],blk,0);
    g.strokeStyle=rim;g.lineWidth=.8;g.beginPath();g.moveTo(-w*.2,-h*.75);g.quadraticCurveTo(-w*.28,-h*.45,-w*.3,-h*.2);g.moveTo(w*.24,-h*.74);g.quadraticCurveTo(w*.27,-h*.45,w*.3,-h*.2);g.stroke();
    const hx=w*.04+k.L*4,hy=-h*.9+S(t*.04)*1;ell(g,hx,hy,w*.13,h*.07,blk,0,0);g.strokeStyle=rim;g.lineWidth=.8;g.beginPath();g.ellipse(hx,hy,w*.13,h*.07,0,0,6.283);g.stroke();
    if(!TINT){g.strokeStyle='rgba(90,90,130,'+(.4+.2*S(t*.1))+')';g.lineWidth=.6;g.beginPath();g.ellipse(hx,hy-h*.01,w*.24,h*.12,0,0,6.283);g.stroke()}
    eye(g,hx+w*.06,hy,.9,'200,200,230');
    for(let a=0;a<2;a++){const sx=w*.12,sy=-h*(.68-a*.12);let ex,ey,ex2,ey2;
      if(k.q>0){ex=-w*.55+a*w*.15;ey=-h*(1.0-a*.2)*k.q-h*.2*(1-k.q);ex=lerp(sx+w*.1,ex,k.q);ey=lerp(-h*.25,-h*(1.02-a*.25),k.q)}
      else if(k.x>0){ex=w*(.7+k.x*.55);ey=-h*(.58-a*.14)}
      else{ex=sx+w*.18+S(t*.05+a)*3;ey=-h*(.22-a*.0)+S(t*.04+a)*2}
      tend(sx,sy,ex,ey,w*.075);for(let f=0;f<3;f++)tend(ex,ey,ex+(f-1)*3+(k.x>0?4:0),ey+5+f%2*2,1.1)}
    for(let a=0;a<2;a++){const sx=-w*.14,sy=-h*(.68-a*.12);tend(sx,sy,-w*.4+a*w*.1+S(t*.05+a)*3,-h*(.2+a*.1)+S(t*.06)*2,w*.07)}});

  /* 38 THE TIMEKEEPER: a giant pocket watch on stubby brass legs, its minute hand a sword, a chain trailing from the crown */
  reg('timekeeper',(g,w,h,k)=>{const t=k.t,R=h*.46,cy=-h*.56,wk=k.mv?S(t*.3)*2:0;
    for(const s2 of[-1,1]){line(g,s2*w*.16,cy+R*.7,s2*w*.18+s2*wk,-1,'#8a6a2a',w*.09);ell(g,s2*w*.18+s2*wk,-1,w*.07,h*.025,'#4a3a14')}
    for(const[gx,gy,gr,gd]of[[-w*.38,cy+R*.3,R*.55,1],[w*.38,cy+R*.45,R*.45,-1]]){g.save();g.translate(gx,gy);g.rotate(t*.04*gd*(1+k.q*2));g.fillStyle=F('#5a4a24');g.beginPath();for(let i=0;i<16;i++){const a=i/16*6.283,r2=i%2?gr:gr*.8;g.lineTo(C(a)*r2,S(a)*r2)}g.closePath();g.fill();g.lineWidth=.7;g.strokeStyle=OUT;g.stroke();ell(g,0,0,gr*.3,gr*.3,'#2a2010',0,0);g.restore()}
    qc(g,-w*.05,cy-R,-w*.3,cy-R-h*.2+S(t*.06)*3,-w*.55,cy-R*.4,'#8a6a2a',1.2);ell(g,0,cy-R-2,w*.06,w*.05,'#c8a850');g.strokeStyle=F('#c8a850');g.lineWidth=1.3;g.beginPath();g.arc(0,cy-R-w*.09,w*.06,0,6.283);g.stroke();
    ell(g,0,cy,R,R,'#c8a850');ell(g,0,cy,R*.86,R*.86,'#dcd4b8');ell(g,0,cy,R*.86,R*.86,'#c0b898',0,0);g.strokeStyle=F('#6a5a2a');g.lineWidth=.8;
    for(let i=0;i<12;i++){const a=i*.5236;g.beginPath();g.moveTo(C(a)*R*.68,cy+S(a)*R*.68);g.lineTo(C(a)*R*.8,cy+S(a)*R*.8);g.stroke()}
    eye(g,-R*.3,cy-R*.2,R*.1,'140,190,255');eye(g,R*.3,cy-R*.2,R*.1,'140,190,255');
    if(k.ph){g.strokeStyle=F('#2a2a30');g.lineWidth=.7;g.beginPath();g.moveTo(-R*.5,cy-R*.6);g.lineTo(-R*.1,cy-R*.1);g.lineTo(-R*.2,cy+R*.3);g.lineTo(R*.3,cy+R*.6);g.stroke()}
    const hr=t*.012+k.q*(-1.4)+k.x*0;line(g,0,cy,C(hr)*R*.5,cy+S(hr)*R*.5,'#2a2020',R*.12);
    const ma=k.q>0?-PI*.75-k.q*.9:k.x>0?.1+(1-k.x)*-1.4:-PI*.5+t*.05%6.283*0+(Math.floor(t/20)%12)*.5236*0-1.0+S(t*.06)*.04,ml=R*(.85+k.x*.7+k.q*.2);
    g.save();g.translate(0,cy);g.rotate(ma);poly(g,[-1.4,0,1.4,0,1,ml*.88,0,ml*1.05],'#2a2020',1);if(k.x>0||k.q>0)glow(g,0,ml*.7,R*.6,'160,200,255',.5*Math.max(k.x,k.q));g.restore();ell(g,0,cy,R*.1,R*.1,'#c8a850',0,0);
    line(g,0,cy+R,S(t*.08)*4,cy+R+h*.07,'#8a6a2a',1,0);ell(g,S(t*.08)*4,cy+R+h*.09,w*.04,w*.04,'#c8a850')});

  /* 39 THE RED HERALD: a gaunt crier in a plumed cap and red tabard with a trumpet longer than his arm and a torn banner behind */
  reg('redherald',(g,w,h,k)=>{const t=k.t,wk=k.mv?S(t*.3)*2:0,lx=k.L*3;
    line(g,-w*.4,0,-w*.4,-h*.95,'#3a2a1a',1.6);crv(g,[-w*.4,-h*.95,-w*.9,-h*.9+S(t*.1)*2,-w*1.2,-h*.82+S(t*.1+1)*3,-w*.95,-h*.72,-w*1.1,-h*.62+S(t*.12)*2,-w*.4,-h*.6],'#a81818');line(g,-w*.4,-h*.78,-w*1.0,-h*.8+S(t*.1)*2,'#e8c050',.8,0);
    for(const s2 of[-1,1]){line(g,s2*w*.1,0,s2*w*.1+s2*wk,-h*.4,s2>0?'#a81818':'#e8c050',w*.1)}
    crv(g,[-w*.22,-h*.34,-w*.2,-h*.6,-w*.1+lx,-h*.72,w*.14+lx,-h*.72,w*.24,-h*.6,w*.24,-h*.34,0,-h*.28],'#c02020');poly(g,[-w*.08,-h*.34,w*.08,-h*.34,w*.08,-h*.66,-w*.08,-h*.66],'#e8c050',0);
    const hx=w*.03+lx,hy=-h*.8;ell(g,hx,hy,w*.14,h*.065,'#e8d0b0');poly(g,[hx+w*.04,hy+h*.02,hx+w*.2,hy+h*.04,hx+w*.04,hy+h*.06],'#e8d0b0',0);eye(g,hx+w*.08,hy-1,1,'255,90,90');
    poly(g,[hx-w*.2,hy-h*.04,hx+w*.18,hy-h*.04,hx+w*.1,hy-h*.14,hx-w*.12,hy-h*.12],'#8a1010');qc(g,hx-w*.1,hy-h*.12,hx-w*.5,hy-h*.3+S(t*.1)*2,hx-w*.6,hy-h*.1,'#e8c050',1.6);
    const ta=k.q>0?-.7-k.q*.4:k.x>0?.4:.9+S(t*.05)*.04;g.save();g.translate(w*.16+lx,-h*.56);g.rotate(0);
    let mx,my,bx,by;if(k.q>0){mx=w*.12;my=-h*.22;bx=w*.7;by=-h*(.5+k.q*.25)}else if(k.x>0){mx=w*.4;my=-h*.02;bx=w*(1.1+k.x*.3);by=-h*.0}else{mx=w*.3;my=h*.02;bx=w*.5;by=h*.3+S(t*.05)*2}
    line(g,0,0,mx,my,'#c02020',w*.1);const ang=Math.atan2(by-my,bx-mx),L=Math.hypot(bx-mx,by-my);g.save();g.translate(mx,my);g.rotate(ang);line(g,0,0,L*.8,0,'#e8c040',1.6);poly(g,[L*.7,-1,L*1.05,-w*.22,L*1.05,w*.22,L*.7,1],'#f0d060');ell(g,L*1.04,0,2,w*.22,'#3a2a0a',0,0);
    if(k.x>0&&!TINT){g.strokeStyle='rgba(255,200,120,'+k.x+')';g.lineWidth=1.3;for(let i=0;i<3;i++){g.beginPath();g.arc(L*1.05,0,(1-k.x)*34+i*8,-.7,.7);g.stroke()}}g.restore();g.restore()});

  /* 40 THE SCRIBE OF ENDINGS: a hooded shape behind a great floating book, a long quill in its hand and loose pages in orbit */
  reg('scribe',(g,w,h,k)=>{const t=k.t,cy=-h*.5+S(t*.06)*3;g.save();g.translate(0,cy);
    for(let i=0;i<4;i++){const x0=(i-1.5)*w*.2;qc(g,x0,h*.1,x0+S(t*.08+i)*5,h*.3,x0*1.4+S(t*.1+i*2)*6,h*.5,'#1a2a20',w*.2)}
    crv(g,[-w*.3,h*.15,-w*.25,-h*.2,-w*.12,-h*.4,w*.14+k.L*2,-h*.4,w*.28,-h*.2,w*.3,h*.15,0,h*.28],'#1e3a2a');
    const hx=w*.04+k.L*2,hy=-h*.42;ell(g,hx,hy,w*.2,h*.1,'#14281c');ell(g,hx+w*.06,hy,w*.12,h*.07,'#050a07',0,0);eye(g,hx+w*.1,hy,1.2,'150,255,170');eye(g,hx+w*.02,hy,1.2,'150,255,170');
    const open=.5+S(t*.1)*.08+k.q*.5+k.x*.2;g.save();g.translate(w*.32,-h*.02);g.rotate(-.1);
    for(const s2 of[-1,1]){g.save();g.rotate(s2*open*.55);crv(g,[0,0,s2*w*.5,-h*.16,s2*w*.62,h*.14,0,h*.2],'#e8dcc0');for(let i=0;i<4;i++)line(g,s2*w*.08,-h*.02+i*h*.05,s2*w*.5,-h*.02+i*h*.045,'#8a7a5a',.6,0);g.restore()}
    ell(g,0,h*.04,w*.05,h*.2,'#2a4a30',0,1);if(k.q>0||k.x>0)glow(g,0,0,w*.7,'150,255,170',.4);g.restore();
    const qa=k.q>0?-1.4*k.q:k.x>0?1.2:.35+S(t*.05)*.1;g.save();g.translate(w*.3,h*.0);g.rotate(qa);line(g,0,0,0,h*.15,'#1e3a2a',w*.14);
    g.translate(0,-h*.05);
      /* a real feather quill: a broad curved vane tapering to a tip, a shaft down the middle, torn barbs along the edge, and a dark split nib with an ink drop */
      crv(g,[-w*.01,h*.02,-w*.12,-h*.08,-w*.17,-h*.26,-w*.1,-h*.46,w*.02,-h*.66,w*.1,-h*.44,w*.12,-h*.24,w*.07,-h*.08],'#f4eedc');
      poly(g,[w*.01,-h*.02,w*.1,-h*.12,w*.12,-h*.26,w*.1,-h*.44,w*.02,-h*.62,w*.02,-h*.3],'#cfc6ac',0);
      for(let i=0;i<6;i++){const y=-h*.1-i*h*.085,xl=-w*(.13+S(i*1.7)*.02)*(1-i*.08);line(g,-w*.01,y,xl,y-h*.045,'#8a8068',.5,0);line(g,w*.01,y,w*.1*(1-i*.1),y-h*.04,'#8a8068',.5,0)}
      line(g,0,h*.1,w*.015,-h*.64,'#6a5a3a',1.1,0);line(g,0,h*.18,0,h*.02,'#e8e0c8',1.5);
      poly(g,[-1.7,h*.17,1.7,h*.17,.5,h*.3,0,h*.33,-.5,h*.3],'#14100c');line(g,0,h*.2,0,h*.3,'#d8d0b8',.35,0);ell(g,0,h*.36+S(t*.12)*1.5,.9,1.3,'#0a1a10',0,0);g.restore();
    for(let i=0;i<5;i++){const a=t*.035+i*1.256,px=C(a)*w*.95,py=S(a)*h*.3+(i%2)*h*.1;g.save();g.translate(px,py);g.rotate(a*2+i);poly(g,[-3,-4,3,-4,3,4,-3,4],'#e8dcc0');line(g,-2,-1.5,2,-1.5,'#8a7a5a',.5,0);g.restore()}
    if(k.ph)glow(g,0,0,w*1.1,'150,255,170',.15);g.restore()});

  /* 41 THE GREAT WORM: a vast banded sand-worm arching out of nowhere, a round mouth of turning teeth */
  reg('greatworm',(g,w,h,k)=>{const t=k.t,cy=-h*.5,N=14,rise=-k.q*h*.4+k.x*0,lunge=k.x*w*.12-k.q*w*.1;
    const P=[];for(let i=0;i<=N;i++){const u=i/N,x=w*.33-u*w*.95+lunge*(1-u),y=cy+S(u*PI*2.2+t*.06-i*.0)*h*.3*(u>.05?1:0)+rise*(1-u)*1.1+u*h*.05;P.push([x,y,h*.43*(1-u*.58)])}
    for(let i=N;i>=1;i--){const[x,y,r]=P[i],c=i%2?'#c8a878':'#b49462';ell(g,x,y,r*.85,r,c);ell(g,x-r*.15,y+r*.35,r*.6,r*.5,'#dcc496',0,0);g.strokeStyle=F('#6a4a2a');g.lineWidth=.8;g.beginPath();g.arc(x,y,r*.95,PI*.7,PI*1.3);g.stroke()}
    const[hx,hy,hr]=P[0],op=.4+S(t*.08)*.1+k.q*.5;ell(g,hx,hy,hr,hr,'#c8a878');ell(g,hx+hr*.25,hy,hr*.7,hr*.95*Math.min(1,.55+op*.7),'#1a0a08');
    g.save();g.translate(hx+hr*.25,hy);const tr=hr*.95*Math.min(1,.55+op*.7);for(let i=0;i<10;i++){const a=i*.628+t*.03;poly(g,[C(a)*hr*.7,S(a)*tr,C(a)*hr*.3,S(a)*tr*.4,C(a+.3)*hr*.7,S(a+.3)*tr],'#f0e4c8',0)}
    for(let i=0;i<6;i++){const a=i*1.047-t*.04;poly(g,[C(a)*hr*.4,S(a)*tr*.5,C(a)*hr*.15,S(a)*tr*.18,C(a+.4)*hr*.4,S(a+.4)*tr*.5],'#e0d0b0',0)}g.restore();
    eye(g,hx-hr*.2,hy-hr*.75,1.4,'255,220,150');if(k.x>0&&!TINT){for(let i=0;i<6;i++){ell(g,hx-hr*.8-i*5,hy+hr+S(i)*2,1.4+i*.2,1.1,'rgba(200,170,120,'+(.6-i*.08)+')',0,0)}}
    if(k.ph)glow(g,hx,hy,hr*2.5,'255,200,120',.2)});

  /* 42 THE MOON'S EDGE: a cracked crescent of fallen moon, horns pointing at you, shards of itself circling the hollow */
  reg('moonsedge',(g,w,h,k)=>{const t=k.t,R=h*.58,cy=-h*.5+S(t*.05)*2,tilt=S(t*.04)*.08-k.q*.55+k.x*.5;g.save();g.translate(-w*.05,cy);g.rotate(tilt);
    const d=R*.45,r2=R*.85,xi=(R*R-r2*r2+d*d)/(2*d),th=Math.atan2(Math.sqrt(R*R-xi*xi),xi),ph=Math.atan2(Math.sqrt(R*R-xi*xi),xi-d);
    const pts=[];for(let i=0;i<=16;i++){const a=th+i/16*(2*PI-2*th);pts.push(C(a)*R,S(a)*R)}for(let i=0;i<=12;i++){const a=2*PI-ph-i/12*(2*PI-2*ph);pts.push(d+C(a)*r2,S(a)*r2)}
    poly(g,pts,'#dfe6f4');g.save();g.beginPath();g.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.closePath();g.clip();
    ell(g,-R*.35,-R*.3,R*.22,R*.2,'#b8c4dc',0,0);ell(g,-R*.6,R*.25,R*.16,R*.14,'#b8c4dc',0,0);ell(g,-R*.15,R*.55,R*.12,R*.1,'#b8c4dc',0,0);ell(g,-R*.8,-R*.1,R*.1,R*.1,'#a8b4cc',0,0);
    g.strokeStyle=F('#6a7a9a');g.lineWidth=.8;g.beginPath();g.moveTo(-R*.9,-R*.4);g.lineTo(-R*.5,-R*.1);g.lineTo(-R*.6,R*.2);g.lineTo(-R*.2,R*.5);g.stroke();g.restore();
    eye(g,-R*.25,R*.02,R*.07,'180,210,255');ell(g,-R*.2,R*.02,R*.025,R*.07,'#1a2a4a',0,0);
    glow(g,R*.2,0,R*.7+k.q*12,'200,225,255',.25+k.q*.5+k.x*.3);g.restore();
    for(let i=0;i<6;i++){const a=t*.04*(i%2?-1:1)+i*1.05,rr=R*(.9+(i%3)*.15)+k.x*8,px=w*.1+C(a)*rr*.8,py=cy+S(a)*rr*.6;g.save();g.translate(px,py);g.rotate(a*2);poly(g,[-3,-1.5,3,0,-1,2.5],'#e8eefa');g.restore()}
    if(k.x>0&&!TINT){g.strokeStyle='rgba(220,235,255,'+k.x*.8+')';g.lineWidth=2;g.beginPath();g.arc(-w*.05,cy,R*1.25,-.9,.9);g.stroke()}});

  /* 43 THE ROTTING KING: a hunched, bloated corpse in the rags of a royal robe, ribs showing, flies circling a crooked crown */
  reg('rottingking',(g,w,h,k)=>{const t=k.t,wk=k.mv?S(t*.2)*2:0,br=S(t*.05)*1,lean=k.L*5;
    for(const s2 of[-1,1])line(g,s2*w*.12,0,s2*w*.14+s2*wk,-h*.3,'#5a6a3a',w*.16);for(const s2 of[-1,1])ell(g,s2*w*.16+s2*wk,-1,w*.14,h*.018,'#3a4a2a');
    crv(g,[-w*.45,-h*.12,-w*.5,-h*.4,-w*.4,-h*.65+br,-w*.1+lean,-h*.78+br,w*.25+lean,-h*.72+br,w*.42,-h*.45,w*.44,-h*.1,w*.2,-h*.16,0,-h*.08,-w*.2,-h*.15],'#4a3a4a');
    for(let i=0;i<6;i++)poly(g,[-w*.45+i*w*.15,-h*.14,-w*.4+i*w*.15,-h*.14,-w*.42+i*w*.15,-h*.05-S(i*3)*3],'#4a3a4a');
    crv(g,[-w*.15,-h*.34,-w*.2,-h*.55+br,w*.0+lean*.5,-h*.7+br,w*.2+lean*.5,-h*.55+br,w*.16,-h*.34],'#8a9a5a');for(let i=0;i<4;i++)line(g,-w*.14+lean*.2,-h*.62+i*h*.07+br,w*.16+lean*.2,-h*.6+i*h*.07+br,'#d8d4b8',1.1,0);line(g,w*.0+lean*.3,-h*.7+br,w*.0,-h*.36,'#d8d4b8',1.2,0);
    ell(g,-w*.3,-h*.62+br,w*.14,h*.08,'#6a7a3a');for(let i=0;i<3;i++){line(g,-w*.38+i*w*.08,-h*.68+br,-w*.38+i*w*.08,-h*.76+br,'#e8e0c8',1.2,0);ell(g,-w*.38+i*w*.08,-h*.77+br,w*.05,h*.015,'#a8c86a',0,0)}
    const hx=w*.18+lean,hy=-h*.82+br;ell(g,hx,hy,w*.15,h*.065,'#c8c8a0');ell(g,hx+w*.04,hy+h*.01,w*.06,h*.025,'#1a1a10',0,0);eye(g,hx+w*.07,hy,1,'200,255,120');poly(g,[hx-w*.04,hy+h*.05,hx+w*.12,hy+h*.05+k.q*3,hx+w*.1,hy+h*.1+k.q*4,hx-w*.02,hy+h*.08],'#b0b088');
    poly(g,[hx-w*.14,hy-h*.04,hx+w*.12,hy-h*.1,hx+w*.12,hy-h*.15,hx+w*.04,hy-h*.11,hx-w*.02,hy-h*.17,hx-w*.08,hy-h*.1,hx-w*.14,hy-h*.14],'#b8963a');
    for(const s2 of[0,1]){let ex,ey;const sx=w*.2*(s2?1:-.5)+lean,sy=-h*.66+br;if(k.q>0){ex=w*(.2+s2*.2)+lean;ey=-h*(1.0+k.q*.1)}else if(k.x>0){ex=w*(.8+k.x*.3);ey=-h*(.05+(1-k.x)*.4)}else{ex=sx+w*(.28+s2*.1)+S(t*.04+s2)*2;ey=-h*(.18-s2*.06)}
      g.strokeStyle=OUT;g.lineWidth=w*.16+1.2;g.lineCap='round';g.beginPath();g.moveTo(sx,sy);g.quadraticCurveTo((sx+ex)/2-4,(sy+ey)/2+h*.05,ex,ey);g.stroke();qc(g,sx,sy,(sx+ex)/2-4,(sy+ey)/2+h*.05,ex,ey,'#7a8a4a',w*.16);for(let f=0;f<3;f++)line(g,ex,ey,ex+3+f*1.2,ey+4+f*1.5,'#6a7a3a',1,0)}
    for(let i=0;i<5;i++){const a=t*.12+i*1.26,fx=hx+C(a)*w*.35,fy=hy-h*.05+S(a*1.3)*h*.1;ell(g,fx,fy,1.2,.9,'#1a1a10',0,0)}
    for(let i=0;i<3;i++){const p=(t*.5+i*10)%32;if(!TINT){g.fillStyle='rgba(150,200,80,'+(.8-p/40)+')';g.fillRect(-w*.3+i*w*.28,-h*.2+p*.8,1.4,2.5)}}});

  /* 44 THE EMBER HEART: a huge beating heart of black glass and magma, vessels rising from it, empty chains swinging from its sides */
  reg('emberheart',(g,w,h,k)=>{const t=k.t,pl=Math.max(0,S(t*.17*(1+k.q*.8)))**3,bt=1+pl*.08-k.x*.12,cy=-h*.5+S(t*.05)*2,s=w*.62;g.save();g.translate(0,cy);
    for(const sd of[-1,1]){let x=sd*s*.95,y=-s*.3;for(let i=0;i<5;i++){const nx=x+sd*2.5+S(t*.06+i+sd)*2,ny=y+4.2;line(g,x,y,nx,ny,'#5a5460',1.6);x=nx;y=ny}ell(g,x,y+2,2,2.6,'#3a3640')}
    for(const sd of[-1,1]){g.strokeStyle=OUT;g.lineWidth=w*.17+1.2;g.lineCap='round';g.beginPath();g.moveTo(sd*s*.35,-s*.5);g.quadraticCurveTo(sd*s*.3,-h*.4,sd*s*.1,-h*.55);g.stroke();qc(g,sd*s*.35,-s*.5,sd*s*.3,-h*.4,sd*s*.1,-h*.55,'#7a1a0a',w*.17);ell(g,sd*s*.1,-h*.56,w*.09,w*.04,'#1a0a06')}
    g.save();g.scale(bt,bt);const hp=()=>{g.beginPath();g.moveTo(0,s*.95);g.bezierCurveTo(-s*1.5,s*.1,-s*.95,-s*.95,0,-s*.4);g.bezierCurveTo(s*.95,-s*.95,s*1.5,s*.1,0,s*.95);g.closePath()};
    hp();g.fillStyle=F('#8a1a0a');g.fill();g.save();hp();g.clip();const op=k.q*5;
    glow(g,0,0,s*1.6,'255,140,40',.55+pl*.3+k.q*.3);g.strokeStyle=F('#ff9a4a');g.lineWidth=1.1;for(let i=0;i<5;i++){g.beginPath();g.moveTo(-s*.9+i*s*.45,-s*.6);g.quadraticCurveTo(-s*.6+i*s*.35+S(t*.05+i)*2,0,-s*.3+i*s*.15,s*.8);g.stroke()}
    ell(g,0,0,s*.3*(1+pl*.3),s*.3*(1+pl*.3),'#ffd080',0,0);
    const pl2=[[-s*1.1,-s*.5,-s*.2,-s*.9,-s*.1,-s*.1,-s*.8,s*.1],[s*1.1,-s*.5,s*.2,-s*.9,s*.1,-s*.1,s*.8,s*.1],[-s*.9,s*.2,-s*.1,s*.15,-s*.05,s*.9,-s*.4,s*.8],[s*.9,s*.2,s*.1,s*.15,s*.05,s*.9,s*.4,s*.8]];
    pl2.forEach((q2,i)=>{const sx=i%2?1:-1;g.save();g.translate(sx*op,(i>1?op:-op)*.5);g.globalAlpha*=.8;poly(g,q2.map(v=>v*.68),'#3a2630',0);g.globalAlpha/=.8;g.restore()});g.restore();hp();g.strokeStyle=OUT;g.lineWidth=.9;g.stroke();g.restore();
    for(let i=0;i<3;i++){const p=(t*.7+i*13)%34;if(!TINT){g.fillStyle='rgba(255,150,50,'+(1-p/36)+')';g.fillRect(-s*.4+i*s*.4,s*.8+p,1.6,2.6)}}
    if(k.x>0&&!TINT){g.strokeStyle='rgba(255,170,80,'+k.x+')';g.lineWidth=2;g.beginPath();g.arc(0,0,s*(1.2+(1-k.x)*2.5),0,6.283);g.stroke()}g.restore()});

  /* 45 THE GATEKEEPER: a walking gatehouse, stone arch with a face on the keystone, a portcullis for a ribcage, a giant key for a club */
  reg('gatekeeper',(g,w,h,k,e)=>{const t=k.t,wk=k.mv?S(t*.2)*1.5:0,rs=k.q*h*.28-k.x*h*.0,dr=k.x>0?0:rs;
    for(const s2 of[-1,1]){poly(g,[s2*w*.5-w*.12,0,s2*w*.5+w*.12,0,s2*w*.5+w*.1,-h*.12,s2*w*.5-w*.1,-h*.12],'#6a5a40');}
    poly(g,[-w*.52,-h*.1,-w*.3,-h*.1,-w*.3,-h*.62,-w*.52,-h*.62],'#8a7a5a');poly(g,[w*.3,-h*.1,w*.52,-h*.1,w*.52,-h*.62,w*.3,-h*.62],'#8a7a5a');
    g.save();g.beginPath();g.rect(-w*.3,-h*.62,w*.6,h*.52);g.clip();ell(g,0,-h*.35,w*.28,h*.3,'#0a0806',0,0);glow(g,0,-h*.35,w*.45,'255,210,120',.4+k.q*.4);eye(g,-w*.08,-h*.32,w*.04,'255,210,120');eye(g,w*.08,-h*.32,w*.04,'255,210,120');
    g.strokeStyle=F('#3a3a40');g.lineWidth=1.6;const gy=-h*.1-dr-(k.rest?h*.1:0);for(let i=0;i<5;i++){const x=-w*.26+i*w*.13;g.beginPath();g.moveTo(x,gy-h*.52);g.lineTo(x,gy);g.stroke();poly(g,[x-1.4,gy,x+1.4,gy,x,gy+4],'#3a3a40',0)}
    g.beginPath();g.moveTo(-w*.3,gy-h*.18);g.lineTo(w*.3,gy-h*.18);g.moveTo(-w*.3,gy-h*.4);g.lineTo(w*.3,gy-h*.4);g.stroke();g.restore();
    crv(g,[-w*.54,-h*.6,-w*.5,-h*.82,-w*.3,-h*.95,0,-h*1.0,w*.3,-h*.95,w*.5,-h*.82,w*.54,-h*.6,w*.3,-h*.62,w*.26,-h*.75,0,-h*.82,-w*.26,-h*.75,-w*.3,-h*.62],'#9a8a68');
    poly(g,[-w*.1,-h*.8,w*.1,-h*.8,w*.12,-h*.98,0,-h*1.04,-w*.12,-h*.98],'#c8b080');eye(g,-w*.04,-h*.92,w*.025,'255,210,120');eye(g,w*.04,-h*.92,w*.025,'255,210,120');line(g,-w*.04,-h*.85,w*.04,-h*.85,'#2a2418',.9,0);
    for(let i=0;i<4;i++)line(g,-w*.5,-h*(.2+i*.1),-w*.3,-h*(.2+i*.1),'#6a5a40',.7,0);
    line(g,-w*.52,-h*.55,-w*.7,-h*.28+S(t*.05)*1.5,'#3a3a40',w*.14);ell(g,-w*.7,-h*.26,w*.1,w*.1,'#5a5a62');
    const ra=k.q>0?-2.75-k.q*.8:k.x>0&&!e.gate?-.98-.5*k.x:-2.75+S(t*.05)*.03;g.save();g.translate(w*.52,-h*.55);g.rotate(ra);line(g,0,0,0,h*.3,'#3a3a40',w*.15);g.translate(0,h*.3);
    line(g,0,0,0,h*.55,'#e8c870',w*.07);g.strokeStyle=F('#e8c870');g.lineWidth=w*.07;g.beginPath();g.arc(0,h*.62,w*.09,0,6.283);g.stroke();poly(g,[w*.0,h*.38,w*.14,h*.38,w*.14,h*.44,w*.07,h*.44,w*.07,h*.5,0,h*.5],'#e8c870');g.restore()});

  /* 46 THE GLASS MONK: a hooded man of faceted glass at prayer, a broken halo of shards behind him, glass beads circling his hands */
  reg('glassmonk',(g,w,h,k)=>{const t=k.t,fl=-1+S(t*.05)*1.2,sp=t*.02*(1+k.q*3);g.save();g.translate(0,fl);
    for(let i=0;i<9;i++){const a=sp+i*.698,r=w*(.95+k.q*.5),px=C(a)*r*.9+w*.02,py=-h*.8+S(a)*r*.9;g.save();g.translate(px,py);g.rotate(a+1.57);poly(g,[-1.5,-4,1.5,-4,0,4],'rgba(190,235,255,.85)');g.restore()}
    g.globalAlpha*=.85;crv(g,[-w*.28,0,-w*.34,-h*.12,-w*.22,-h*.3,-w*.2,-h*.6,-w*.1,-h*.8,w*.1+k.L*2,-h*.82,w*.2,-h*.6,w*.24,-h*.3,w*.36,-h*.12,w*.3,0],'#9ad4f0');
    for(let i=0;i<5;i++)poly(g,[-w*.3+i*w*.15,0,-w*.2+i*w*.15,0,-w*.24+i*w*.15,-h*.09-(i%2)*h*.04],'#c8ecff',0);
    poly(g,[-w*.1,-h*.75,w*.04,-h*.8,w*.1,-h*.4,-w*.16,-h*.5],'rgba(255,255,255,.35)',0);poly(g,[w*.04,-h*.5,w*.2,-h*.45,w*.14,-h*.15,0,-h*.2],'rgba(80,160,220,.4)',0);g.globalAlpha/=.85;
    g.strokeStyle=F('#e8faff');g.lineWidth=.7;g.beginPath();g.moveTo(-w*.1,-h*.7);g.lineTo(-w*.02,-h*.5);g.lineTo(-w*.12,-h*.3);g.moveTo(w*.12,-h*.55);g.lineTo(w*.06,-h*.35);g.stroke();
    const hx=w*.02+k.L*2,hy=-h*.84;poly(g,[hx-w*.2,hy+h*.08,hx-w*.12,hy-h*.04,hx+w*.02,hy-h*.16,hx+w*.16,hy-h*.04,hx+w*.2,hy+h*.08],'#bfe8fa');ell(g,hx+w*.06,hy+h*.01,w*.1,h*.05,'#06121a',0,0);eye(g,hx+w*.1,hy,1,'160,240,255');eye(g,hx+w*.02,hy,1,'160,240,255');
    let hx2,hy2;if(k.q>0){hx2=w*.0;hy2=-h*(.95+k.q*.15)}else if(k.x>0){hx2=w*(.5+k.x*.4);hy2=-h*.55}else{hx2=w*.28;hy2=-h*.52+S(t*.05)}
    for(const s2 of[0,1])line(g,w*.05,-h*.68,hx2+s2*(k.q>0?-w*.2*0+w*.18*(s2?1:-1)*k.q:2),hy2+s2*1.5,'#9ad4f0',w*.14);ell(g,hx2,hy2,w*.08,w*.08,'#d8f4ff');
    if(k.q>0){poly(g,[hx2-2,hy2-4,hx2+2,hy2-4,hx2,hy2-12],'#f4fcff');glow(g,hx2,hy2-4,w*.8,'190,240,255',.6*k.q)}
    for(let i=0;i<7;i++){const a=t*.05+i*.9,bx=w*.2+C(a)*w*.35,by=-h*.5+S(a)*h*.05;ell(g,bx,by,1.2,1.2,'#e8faff',0,0)}
    if(k.x>0&&!TINT)for(let i=0;i<6;i++){const a=(i-2.5)*.22,d=(1-k.x)*w*1.4+w*.5;g.save();g.translate(C(a)*d,-h*.55+S(a)*d);g.rotate(a);poly(g,[-3,-1.2,3,0,-3,1.2],'rgba(210,245,255,'+k.x+')');g.restore()}
    g.restore()});

  /* 47 THE MOTHER OF TIDES: a vast jellyfish with a calm, closed-eyed face in her bell, tentacles cradling little fish */
  reg('tidemother',(g,w,h,k)=>{const t=k.t,cy=-h*.62+S(t*.05)*2,pu=1+S(t*.1)*.06+k.q*.18-k.x*.15;g.save();g.translate(0,cy);
    const tc=(i,n)=>{const a=(i/(n-1)-.5)*2,x0=a*w*.42;const lift=k.q>0?-k.q*h*.35:0,fwd=k.x>0?k.x*w*.6:0;const ex=x0*1.25+S(t*.07+i)*6+fwd,ey=h*(.55+(i%3)*.12)+lift*(i%2?1:.4);
      g.strokeStyle=OUT;g.lineWidth=w*.07+1.2;g.lineCap='round';g.beginPath();g.moveTo(x0,h*.05);g.quadraticCurveTo(x0*1.1+S(t*.09+i*2)*8,h*.25,ex,ey);g.stroke();qc(g,x0,h*.05,x0*1.1+S(t*.09+i*2)*8,h*.25,ex,ey,i%2?'#3aa890':'#2a8a7a',w*.07);
      if(i%3===1){ell(g,ex,ey+3,2.6,1.6,'#ffdd66');poly(g,[ex-2.5,ey+3,ex-5,ey+1,ex-5,ey+5],'#ffdd66',0)}};
    for(let i=0;i<9;i++)tc(i,9);
    g.save();g.scale(pu,2-pu);g.globalAlpha*=.9;crv(g,[-w*.52,h*.1,-w*.5,-h*.2,-w*.3,-h*.42,0,-h*.5,w*.3,-h*.42,w*.5,-h*.2,w*.52,h*.1,w*.3,h*.04,w*.15,h*.12,0,h*.04,-w*.15,h*.12,-w*.3,h*.04],'#2a8a7a');g.globalAlpha/=.9;
    crv(g,[-w*.4,0,-w*.35,-h*.18,-w*.15,-h*.34,w*.15,-h*.3,w*.34,-h*.15,w*.38,0,0,h*.02],'#5acab4',0);
    for(let i=0;i<5;i++)line(g,-w*.42+i*w*.21,h*.05,-w*.3+i*w*.15,-h*.4,'rgba(200,255,240,.35)',.8,0);
    ell(g,0,-h*.05,w*.17,h*.19,'#e8f4ee');for(const s2 of[-1,1]){g.strokeStyle='#2a3a3a';g.lineWidth=.9;g.beginPath();g.arc(s2*w*.07,-h*.08,w*.04,.2,PI-.2);g.stroke()}line(g,-w*.04,h*.02,w*.04,h*.02,'#a05a5a',.9,0);
    glow(g,0,-h*.1,w*.5,'120,230,200',.25+k.q*.3);g.restore();for(let i=0;i<4;i++){const a=t*.03+i*1.57;ell(g,C(a)*w*.7,h*.1+S(a)*h*.1,1.2,1.2,'rgba(200,255,240,.7)',0,0)}g.restore()});

  /* 48 THE FURNACE KING: a tower of crowns on a molten smelter-body, iron arms seamed with fire, slag dripping from his shoulders */
  reg('furnaceking',(g,w,h,k)=>{const t=k.t,wk=k.mv?S(t*.2)*2:0,lean=k.L*3;
    for(const s2 of[-1,1]){poly(g,[s2*w*.12-w*.1,0,s2*w*.12+w*.1,0,s2*w*.14+w*.09,-h*.3,s2*w*.14-w*.09,-h*.3],'#2a1a14');ell(g,s2*w*.12+s2*wk,-1,w*.13,h*.02,'#1a1008')}
    crv(g,[-w*.34,-h*.28,-w*.5,-h*.55,-w*.46,-h*.68,-w*.2+lean,-h*.76,w*.22+lean,-h*.76,w*.48,-h*.68,w*.5,-h*.55,w*.34,-h*.28,0,-h*.22],'#4a2a1c');
    poly(g,[-w*.2,-h*.3,w*.2,-h*.3,w*.16,-h*.58,-w*.16,-h*.58],'#1a0a06');const fl=.7+S(t*.3)*.15+k.q*.4+k.x*.3;poly(g,[-w*.14,-h*.3,w*.14,-h*.3,w*.1,-h*.3-h*.2*fl,0,-h*.3-h*.26*fl,-w*.1,-h*.3-h*.2*fl],'#ff9a3a',0);glow(g,0,-h*.42,w*.6+k.q*10,'255,150,50',.5+k.q*.2);
    g.strokeStyle=F('#ff9a3a');g.lineWidth=.8;for(const sd of[-1,1]){g.beginPath();g.moveTo(sd*w*.36,-h*.35);g.lineTo(sd*w*.3,-h*.5);g.lineTo(sd*w*.4,-h*.62);g.stroke()}
    const hx=w*.04+lean,hy=-h*.82;ell(g,hx,hy,w*.14,h*.045,'#3a2418');ell(g,hx+w*.04,hy+1,w*.09,h*.02,'#0a0604',0,0);eye(g,hx+w*.07,hy+1,1.2,'255,220,120');eye(g,hx-w*.01,hy+1,1.2,'255,220,120');
    for(let i=0;i<5;i++){const cw=w*(.22-i*.03),cy2=hy-h*.05-i*h*.055,ox=hx+S(t*.04+i)*.8+k.L*i*1.4+(S(i*3)*1.2);poly(g,[ox-cw,cy2,ox+cw,cy2,ox+cw,cy2-h*.045,ox+cw*.5,cy2-h*.02,ox,cy2-h*.06,ox-cw*.5,cy2-h*.02,ox-cw,cy2-h*.045],i%2?'#e8c04a':'#c89a30')}
    for(const sd of[0,1]){let ex,ey;const sx=sd?w*.5:-w*.48,sy=-h*.66;if(k.q>0){ex=sx+(sd?-w*.1:w*.1);ey=-h*(1.0+k.q*.1)}else if(k.x>0){ex=w*(.7+k.x*.3)+(sd?0:-w*.1);ey=-h*(.1+(1-k.x)*.3)}else{ex=sx+(sd?w*.18:-w*.16);ey=-h*.22+S(t*.04+sd)*2}
      g.strokeStyle=OUT;g.lineWidth=w*.22+1.2;g.lineCap='round';g.beginPath();g.moveTo(sx,sy);g.lineTo(ex,ey);g.stroke();line(g,sx,sy,ex,ey,'#4a2a1c',w*.22,0);line(g,sx,sy,ex,ey,'#ff9a3a',1,0);ell(g,ex,ey,w*.17,w*.16,'#5a3020')}
    for(let i=0;i<4;i++){const p=(t*.8+i*12)%46,x=-w*.4+i*w*.27;if(!TINT){g.fillStyle='rgba(255,150,40,'+(1-p/50)+')';g.fillRect(x,-h*.6+p*h*.012*2.4,1.8,3)}}});

  /* 49 THE LAST STEP: a flight of broken stairs that ends in nothing, and the hooded figure standing on the final stone, reaching into the void */
  reg('laststep',(g,w,h,k)=>{const t=k.t,sh=k.q>0?S(t*.9)*1:0;
    for(let i=0;i<5;i++){const x=-w*.62+i*w*.22+sh,y=-h*.08-i*h*.065;poly(g,[x,0,x+w*.23,0,x+w*.23,y,x,y],i%2?'#5a5470':'#4a4460');line(g,x,y,x+w*.23,y,'#8a84a8',.8,0)}
    poly(g,[w*.3+sh,0,w*.42,0,w*.38,-h*.12,w*.42,-h*.26,w*.3+sh,-h*.32],'#4a4460');
    for(let i=0;i<5;i++){const a=t*.03+i*1.4,fx=w*.55+i*w*.12,fy=-h*.1-S(a)*h*.18-i*2;poly(g,[fx,fy,fx+4,fy-1,fx+3,fy+3,fx-1,fy+2],'#5a5470')}
    const bx=w*.1+sh,by=-h*.34-h*.065*0;poly(g,[bx,by,bx+w*.3,by,bx+w*.3,by-h*.03,bx,by-h*.03],'#8a84a8',0);
    const lean=k.L*5+S(t*.04)*.8;crv(g,[bx+w*.02,by,bx-w*.04+lean,by-h*.3,bx+w*.0+lean,by-h*.55,bx+w*.18+lean,by-h*.58,bx+w*.24+lean*.8,by-h*.3,bx+w*.3,by,bx+w*.12,by-h*.04],'#2a2640');
    for(let i=0;i<4;i++)poly(g,[bx+w*.02+i*w*.05,by,bx+w*.07+i*w*.05,by,bx+w*.0+i*w*.05+S(t*.1+i)*2,by+h*.09+i%2*3],'#2a2640');
    const hx=bx+w*.12+lean,hy=by-h*.6;poly(g,[hx-w*.2,hy+h*.09,hx-w*.17,hy-h*.05,hx-w*.02,hy-h*.15,hx+w*.15,hy-h*.06,hx+w*.19,hy+h*.03,hx+w*.12,hy+h*.1],'#2a2640');ell(g,hx+w*.05,hy+h*.015,w*.1,h*.06,'#06040c',0,0);eye(g,hx+w*.03,hy+h*.01,.9,'200,190,255');eye(g,hx+w*.11,hy+h*.01,.9,'200,190,255');
    let ex,ey;if(k.q>0){ex=bx+w*.14;ey=by-h*(.5+k.q*.42)}else if(k.x>0){ex=bx+w*(.7+k.x*.5);ey=by-h*.35}else{ex=bx+w*.5+S(t*.04)*2;ey=by-h*.34+S(t*.05)*1.5}
    for(const s2 of[0,1]){g.strokeStyle=OUT;g.lineWidth=w*.1+1.2;g.lineCap='round';const x2=ex+(k.q>0?(s2?1:-1)*w*(.2+.3*k.q):0),y2=ey+s2*2,x1=hx+(k.q>0?(s2?w*.08:-w*.1):0);g.beginPath();g.moveTo(x1,by-h*.45);g.lineTo(x2,y2);g.stroke();line(g,x1,by-h*.45,x2,y2,'#3a3452',w*.1,0);if(k.q>0||k.x>0)for(let f=-1;f<2;f++)line(g,x2,y2,x2+(k.q>0?f*2.6:4),y2+(k.q>0?-5+Math.abs(f):f*2.6),'#d8d0f0',1.1,0)}
    if(k.q<=0&&k.x<=0)line(g,ex,ey,ex+3,ey+4,'#d8d0f0',.9,0);const lx=bx+w*.45,ly=by-h*.1+S(t*.06)*2;if(k.q<=0){line(g,ex,ey,lx,ly-h*.08,'#6a6a70',.7,0);poly(g,[lx-2,ly-h*.08,lx+2,ly-h*.08,lx+3,ly,lx-3,ly],'#2a2a30');ell(g,lx,ly-3,1.8,2.4,'#cfc0ff',0,0);glow(g,lx,ly-3,w*.5,'190,170,255',.55)}});

  /* 50 THE HOLLOW GOD: a tall white mask, broken open where the mouth should be, on a wheel of long pale arms that reach,
     grab and, while it listens, cup themselves round it like ears. It cracks as it is hurt, and splits in phase 2 */
  reg('hollowgod',(g,w,h,k,e)=>{const t=k.t,cy=-h*.52+S(t*.04)*2,ear=k.st==='sig'?1:0,hurt=1-clamp((e.hp||0)/(e.max||1),0,1),q=ear?0:k.q,x=ear?0:k.x,n=9,spin=t*.009*(ear?.3:1);
    // one ring of n arms, drawn as shared paths: limbs (their ends hide under the joints, so no round caps), hands, joints (a dark dot under a pale one: far cheaper than outlining)
    const arms=(n,a0,L,sc,c,c2)=>{const A=new Path2D(),H=new Path2D(),J=new Path2D(),O=new Path2D(),R=h*.24,dot=(x,y,r)=>{const i=TINT?r:r-.35;J.moveTo(x+i,y);J.arc(x,y,i,0,6.283);if(!TINT){O.moveTo(x+r+.35,y);O.arc(x,y,r+.35,0,6.283)}};for(let i=0;i<n;i++){const a=a0+i*6.283/n,ca=C(a),sa=S(a),x0=ca*R*.8,y0=sa*R,len=L*(sa>0?1-.42*sa:1)*(1+q*.22-x*.1),bend=ear?.5:.28+S(t*.05+a*3)*.08-q*.2,x1=x0+C(a-bend)*len*.5,y1=y0+S(a-bend)*len*.5;let ha=a+bend*(ear?2.6:.9);if(x>0)ha=lerp(ha,0,x*.5);const x2=x1+C(ha)*len*.42+x*w*.22*(ca>-.3?1:0),y2=Math.min(-cy-3,y1+S(ha)*len*.42),fa=Math.atan2(y2-y1,x2-x1),op=.2+q*.34-x*.1+(ear?.06:0),cl=ear?.75:.12+x*.9;
      A.moveTo(x0,y0);A.lineTo(x1,y1);A.lineTo(x2,y2);dot(x1,y1,1.9*sc);dot(x2,y2,2.5*sc);
      for(let f=0;f<4;f++){const f1=fa+(f-1.5)*op,ax=x2+C(f1)*5.4*sc,ay=y2+S(f1)*5.4*sc,bx=ax+C(f1+cl)*4.6*sc,by=ay+S(f1+cl)*4.6*sc;if(f%2){H.lineTo(x2,y2);H.lineTo(ax,ay);H.lineTo(bx,by)}else{H.moveTo(bx,by);H.lineTo(ax,ay)}}const th=fa+.95+op;H.moveTo(x2,y2);H.lineTo(x2+C(th)*4.4*sc,y2+S(th)*4.4*sc)}
      const st=(p,c,w)=>{const j=p===A;g.lineCap=j?'butt':'round';g.lineJoin=j?'bevel':'round';g.strokeStyle=TINT||c;g.lineWidth=w;g.stroke(p)};if(sc===1){st(A,OUT,4.3);st(H,OUT,2.7)}st(A,c,3*sc);st(H,c,1.4*sc);if(!TINT){g.fillStyle=OUT;g.fill(O)}g.fillStyle=TINT||c2;g.fill(J)};
    g.save();g.translate(0,cy);glow(g,0,0,w*(1.25+q*.2),'255,240,205',.26+q*.25+x*.25);
    if(!TINT){g.globalAlpha*=.5;g.strokeStyle='#e8dcc0';g.lineWidth=.7;g.beginPath();for(let i=0;i<3;i++){const a=t*.01*(i%2?1:-1)+i,R=h*(.62+i*.13)+S(t*.05+i)*1.2;g.moveTo(C(a)*R,S(a)*R);g.arc(0,0,R,a,a+4.2)}g.stroke();g.globalAlpha/=.5}
    if(BAFULL)arms(5,-spin*.8+.35,h*.74,.85,'#8a8272','#a39a88');
    arms(n,spin,h*.6,1,'#d6cdb9','#efe8d8');
    // the mask
    const sp=k.ph?1.3+S(t*.09)*.35+q:0,W=w*.29,T=-h*.5,B=h*.5;ell(g,0,0,W*.95,h*.44,'#070506',0,0);if(k.ph)glow(g,0,0,h*.55,'255,236,180',.75);
    for(const s2 of[-1,1]){g.save();g.translate(s2*sp,0);g.rotate(s2*sp*.02);
      g.beginPath();g.moveTo(0,T);g.quadraticCurveTo(s2*W*1.02,T*.98,s2*W*1.08,-h*.12);g.quadraticCurveTo(s2*W*1.02,h*.2,s2*W*.5,B*.86);g.lineTo(s2*W*.3,B*.62);g.lineTo(s2*W*.42,h*.2);g.lineTo(s2*W*.16,h*.12);g.lineTo(0,h*.17);g.closePath();
      if(TINT)g.fillStyle=TINT;else{const gr=g.createLinearGradient(-W,0,W,0);gr.addColorStop(0,'#b9b1a0');gr.addColorStop(.55,'#f6f1e4');gr.addColorStop(1,'#d8cfbc');g.fillStyle=gr}g.fill();g.lineWidth=.9;g.lineJoin='round';g.strokeStyle=OUT;g.stroke();
      // tall empty eyes, shut while it listens
      const ex=s2*W*.5;if(ear)qc(g,ex-W*.28,-h*.1,ex,-h*.03,ex+W*.28,-h*.1,'#1a1512',1.3);else{poly(g,[ex-W*.24,-h*.17,ex,-h*.27-q*2,ex+W*.24,-h*.17,ex+W*.16,h*.04,ex,h*.09,ex-W*.16,h*.04],'#060405',0);if(!TINT){g.fillStyle='#fff6da';g.beginPath();g.arc(ex+W*.08,-h*.08,.9+q*.7+(k.ph?.4:0),0,6.283);g.fill();glow(g,ex+W*.08,-h*.08,5+q*4,'255,236,180',.7)}}
      if(!TINT){qc(g,ex-s2*W*.02,h*.1,ex+s2*W*.06,h*.2,ex,h*.32,'rgba(20,14,12,.55)',1.1)}g.restore()}
    // cracks spread as it is hurt; the hole in the brow is an ear
    if(!TINT){const cr=[[.05,-.5,.2,-.38,.06,-.3],[-.9,-.2,-.6,-.28,-.42,-.42],[.95,.02,.72,.1,.8,.22],[-.7,.24,-.52,.12,-.66,.02],[.3,-.46,.62,-.36,.86,-.3]];g.strokeStyle='#5a5044';g.lineWidth=.8;for(let i=0;i<1+hurt*4.4&&i<5;i++){const c=cr[i];g.beginPath();g.moveTo(c[0]*W,c[1]*h);g.lineTo(c[2]*W,c[3]*h);g.lineTo(c[4]*W,c[5]*h);g.stroke()}
      const er=2.6+ear*1.6+S(t*.12)*.3;ell(g,0,-h*.36,er*.8,er,'#0a0607',0,0);g.strokeStyle='#8a7e6a';g.lineWidth=.8;g.beginPath();g.ellipse(0,-h*.36,er*.8+1,er+1.1,0,.6,5.6);g.stroke();if(ear)glow(g,0,-h*.36,12,'255,236,180',.6+.3*S(t*.2));
      for(let i=0;i<5;i++){const p=(t*.5+i*9)%44;g.fillStyle='rgba(12,8,10,'+(.7-p/64)+')';g.fillRect((i-2)*W*.22+S(t*.05+i)*1.5,h*.2+p*.45,1.8,3)}}
    g.restore()});
}

/* v5.1: three bosses read bigger at a glance (drawn larger around their feet; hitboxes unchanged) */
for(const[k,sc]of[['gardener',1.4],['glassmonk',1.4],['laststep',1.3]]){const f=DRAW[k];if(typeof f==='function')DRAW[k]=function(g,e,al){g.save();g.scale(sc,sc);try{f(g,e,al)}finally{g.restore()}}}
/* the reach of a blow, drawn in the boss's colour exactly over the box it hits (blow() in abyss.js): nobody is struck by an
   arm that is plainly too short */
{const SW={cleave:[80,42,4,14,0],slam:[62,52,0,12,0],thrust:[56,20,14,18,0],blink:[48,30,6,22,8]};// reach, height, top, frames, first frame
 for(const k in BA){const f=DRAW[k];DRAW[k]=function(g,e,al){f(g,e,al);const W=SW[e.st];if(!W||e.dead||TINT||!DB[k])return;const t=e.t+(al||0)-W[4];if(t<0||t>W[3])return;
  const[R,H,top]=W,y=-e.h+Math.max(top,e.h-H-16)+H/2,q=Math.min(1,(t+1.5)/4),a=t<W[3]*.5?1:1-.75*(t/W[3]-.5)*2,c=DB[k].col;g.save();g.scale(e.face||1,1);g.globalAlpha*=a;
  if(e.st==='thrust'){const gr=g.createLinearGradient(0,0,R,0);gr.addColorStop(0,`rgba(${c},0)`);gr.addColorStop(1,`rgba(${c},.85)`);g.fillStyle=gr;g.beginPath();g.moveTo(4,y-H*.32);g.lineTo(R*.8*q,y-H*.42);g.lineTo(R*q,y);g.lineTo(R*.8*q,y+H*.42);g.lineTo(4,y+H*.32);g.fill();g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=1;g.beginPath();g.moveTo(R*.3,y);g.lineTo(R*q,y);g.stroke()}
  else{const a0=-2,a1=lerp(-1.4,1.25,q),gr=g.createLinearGradient(0,0,R,0);gr.addColorStop(0,`rgba(${c},.1)`);gr.addColorStop(1,`rgba(${c},.8)`);g.fillStyle=gr;g.beginPath();g.ellipse(0,y,R,H/2,0,a0,a1);g.ellipse(-R*.12,y,R*.8,H*.4,0,a1,a0,true);g.fill();g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=1.1;g.beginPath();g.ellipse(0,y,R,H/2,0,Math.max(a0,a1-1.6),a1);g.stroke()}
  g.restore()}}}
