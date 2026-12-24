/* Deepdelve v6.2: every boss has a piece of music of its own (asked for by the owner). The Hollow God already had one
   (hollowSong in abyss.js). Each theme below is written by hand: tempo, home note, scale, bar length, chords, lead and backing
   instruments, bass line, drum beat, a four-bar tune that can be learned, and for many a sound from the boss's world.
   Below half health the tune is doubled, the beat fills in and the piece speeds up a little. */
const BSC={aeo:[0,2,3,5,7,8,10],dor:[0,2,3,5,7,9,10],phr:[0,1,3,5,7,8,10],lyd:[0,2,4,6,7,9,11],mix:[0,2,4,5,7,9,10],maj:[0,2,4,5,7,9,11],
 har:[0,2,3,5,7,8,11],phd:[0,1,4,5,7,8,10],hun:[0,2,3,6,7,8,11],loc:[0,1,3,5,6,8,10],who:[0,2,4,6,8,10],dim:[0,2,3,5,6,8,9,11],pen:[0,3,5,7,10],jin:[0,1,5,7,8],mel:[0,2,3,5,7,9,11]};
/* name: [tempo, home note, scale, steps in a bar, chord of each of 4 bars (step of the scale), lead, backing, bass, drums over 2 bars, tune over 4 bars, extra]
   tune: 0-9 a-e are notes of the scale, '.' rests, '-' holds. bass: x home, o octave, f fifth. drums: K deep, S snare, H tick, T tom, A anvil, W wood, B deep and snare */
const BTH={
 gaoler:[92,45,'phr',8,'0010','brass','drone','x..x..x.','K...A...K.K.A...','0--1 0-.. 3-21 0--- 0--1 0-.. 4-35 1---','chains'],
 vermin:[150,50,'loc',6,'0101','chip','pulse','x.xx.x','K.HS.HK.HS.H','043043 154154 043043 6543 21','skitter'],
 abbot:[76,48,'aeo',8,'0350','organ','choir','x...f...','K.......K...W...','4--- 3-2- 5--- 4--- 7--- 6-5- 4--3 4---','toll'],
 boss:[108,43,'har',8,'0564','brass','stab','x.x.x.x.','K..KS...K..KS.K.','0-23 4--- 5-43 2--- 0-23 4-7- 6543 4---','crackle'],
 dking:[84,46,'dor',6,'0340','strings','harp','x..f..','K.....S.....','4--5-4 2--0-- 3--4-3 1----- 4--5-7 8--7-4 5--3-2 0-----','drip'],
 rime:[96,53,'lyd',8,'0140','glass','pad','x.......','K.......H...H...','7-4- 8-4- 9--- 7--- a-8- 9-7- 8-6- 7---','wind'],
 bloom:[88,47,'dim',6,'0202','marimba','drone','x.f.o.','T..T.WT..W..','024 246 135 357 024 246 753 1--','bubbles'],
 archiv:[118,52,'dor',8,'0314','musicbox','arp','x...x.f.','W.W.W.W.W.W.W.WW','0247 4202 1358 5313 0247 9742 86431210',''],
 engine:[126,40,'phr',8,'0001','saw','pulse','xxoxxxox','A.K.A.K.A.K.AAK.','0.0. 1.0. 0.0. 3.1. 0.0. 1.0. 4.3. 1.0.','anvil'],
 cardinal:[104,50,'har',6,'0540','choir','organ','x.....','K..S..K.KS..','4--3-4 5--4-- 6--5-4 4----- 2--3-4 7--6-5 4--2-1 0-----','toll'],
 wyrm:[132,54,'who',8,'0213','glass','arp','x..x..f.','K.H.S.H.K.HKS.HH','0246 8642 1357 9753 2468 a864 9-7- 5---',''],
 storm:[138,43,'aeo',8,'0650','brass','trem','x.xxx.xx','KKS.KKS.KKS.KSSS','0-0- 4-4- 3243 2--- 0-0- 7-7- 6576 4---','thunder'],
 pharaoh:[100,49,'phd',8,'0110','oud','drone','x..x.f..','T.TW.T.WT.TW.TWW','0121 0--- 3454 3210 4567 5432 1210 0---','sand'],
 mirror:[112,57,'mel',7,'0404','flute','harp','x..f.o.','K..S.W.K..S.WW','0246 420 6420 246 0246 876 8765 420',''],
 first:[94,38,'aeo',8,'0536','brass','choir','x...x...','K...K.S.K...KSSS','0--- 2-4- 3--- 1--- 4--- 7-6- 5-3- 4---',''],
 blacksun:[82,36,'hun',8,'0302','choir','drone','x.....x.','K..K....K..K....','7--- --6- 3--- ---- 7--- --8- 6--- 4---','heart'],
 mourner:[66,51,'aeo',6,'0530','flute','strings','x.....','K...........','4----3 2----- 3----1 0----- 4----5 6----4 3--2-1 0-----','drip'],
 orchard:[98,55,'mix',6,'0430','oud','harp','x..f..','W..W..W..W.W','024-2- 134-3- 245-4- 753--- 789-7- 654-2- 431-2- 0-----','creak'],
 houndmaster:[144,45,'pen',6,'0001','saw','stab','x.xx.x','K.HS.HK.KS.H','0-0234 3-2-0- 0-0234 5-4-3- 7-7542 3-2-0- 2345 43 0--0--','howl'],
 tideglass:[78,56,'lyd',8,'0121','musicbox','pad','x...o...','H.......H.......','4-2- 6-4- 5-3- 4--- 8-6- 9-8- 7-6- 4---','drip'],
 broker:[116,48,'mel',8,'0413','marimba','stab','x.f.x.of','K.W.S.W.K.WKS.W.','02.4 .65. 13.5 .76. 02.4 .9.8 7.6. 4...','coins'],
 mothsaint:[90,58,'jin',6,'0102','whistle','trem','x.....','H.H.H.H.H.H.','3-4-3- 2----- 4-5-4- 3----- 7-6-5- 4-3-2- 3-2-1- 0-----','wings'],
 cantor:[120,46,'maj',8,'0453','chip','organ','x.o.x.o.','K.H.K.H.K.H.K.HH','0-4- 2-4- 1-5- 3-5- 4-7- 6-5- 4-3- 2---','tick'],
 giant:[60,33,'phr',8,'0100','brass','drone','x.......','K.......K...K...','0--- ---- 1--- 0--- 3--- ---- 1--- ----','quake'],
 briar:[110,51,'har',6,'0426','strings','arp','x.f.f.','T..W..T.TW..','0-2-4- 6--4-2 1-3-5- 7----- 4-6-8- 7-6-4- 5-4-2- 6-----',''],
 bellringer:[72,44,'mix',8,'0340','bell','organ','x...f...','K.......K.......','4-0- 2-4- 5-1- 3-5- 7-4- 2-0- 1-3- 4---','toll'],
 stareater:[86,41,'who',7,'0120','glass','choir','x...f..','K......T...T..','0--6--- 5--3--- 1--7--- 8--4---','hum'],
 saltwidow:[102,53,'phr',6,'0120','oud','trem','x..x..','W.TW.TW.TWTT','765-4- 3-4-3- 2-1-0- 1----- 89a-9- 7-8-7- 5-4-3- 4-----','sand'],
 willking:[128,59,'dor',12,'0354','whistle','harp','x..f..o..f..','K..H..S..H..K..H..S.HH..','0-24-5 4-2---  3-57-8 7-5--- 4-79-a 9-7-4- 5-4-2- 0-----','wisps'],
 forgemother:[106,39,'hun',8,'0450','saw','stab','x.x..xo.','A...K.A.A...K.AA','04-3 2-0- 3-45 4--- 7-65 4-3- 2-31 0---','anvil'],
 gardener:[70,54,'maj',6,'0251','musicbox','strings','x..f..','H..H..H..H..','4-5-4- 2----- 3-4-3- 1----- 4-6-8- 7----- 5-3-1- 2-----','snip'],
 thunderprince:[152,47,'mix',8,'0636','brass','pulse','xxfxxxox','K.SKK.S.K.SKKSSS','4-44 7-4- 6-66 8-6- 4-44 9-7- 87654-4-','thunder'],
 twin:[114,50,'aeo',5,'0505','flute','arp','x..f.','K.S..K.SS.','02468 86420 13579 97531',''],
 ashbishop:[80,42,'har',8,'0473','organ','choir','x.......','K...K...K...K.T.','0--2 1--- 4--6 5--- 7--6 4--5 3--2 1---','crackle'],
 winterqueen:[124,57,'aeo',6,'0563','glass','trem','x..x..','K..H..S..H..','7-9-7- 4----- 8-a-8- 5----- 9-b-9- a-8-7- 6-5-4- 4-----','wind'],
 coralwarden:[92,52,'lyd',6,'0314','marimba','harp','x.f.o.','T.....W.....','047421 158532 269643 7-4---','bubbles'],
 lightless:[68,37,'loc',8,'0100','strings','drone','x.......','K..K............','.... 4--- .... 3--1 .... 5--- .... 1--0','heart'],
 timekeeper:[120,49,'dor',7,'0432','bell','pulse','x.f.x.f','WHWHWHWWHWHWHK','040424. 151535. 0246420 6-4-2-0','tick'],
 redherald:[134,44,'phd',8,'0151','brass','stab','x.xxx.x.','S.SSK.S.S.SSK.SK','0-00 1--- 4-44 5--- 4-54 2-1- 01210---',''],
 scribe:[100,55,'dim',6,'0313','musicbox','drone','x...f.','W.W..WW..W.W','013467 643-1- 245780 8-7-5-','scratch'],
 greatworm:[64,35,'phd',6,'0010','choir','trem','x..x..','K.....K..K..','0----1 ------ 2----1 0----- 3----4 ------ 2----1 0-----','quake'],
 moonsedge:[76,58,'jin',8,'0240','flute','pad','x.......','H...........H...','5--- 7-8- a--- 8--- 7--- 5-3- 4--- 5---','wind'],
 rottingking:[88,40,'loc',8,'0403','oud','organ','x...x.f.','K...W...K.K.W...','4-3- 4-1- 0--- ---- 6-4- 5-3- 1--- 0---','bubbles'],
 emberheart:[140,48,'hun',6,'0540','saw','choir','x.xx.x','K.KS..K.KS.H','034-3- 654-3- 034-6- 7-6-4- a98-7- 654-3- 432-1- 0--0--','heart'],
 gatekeeper:[96,50,'mel',8,'0456','organ','brass','x.f.x.f.','B...K...B...KKSS','0-0- 4--- 5-4- 6--- 7-7- 4--- 3-2- 1-0-','chains'],
 glassmonk:[82,56,'pen',8,'0230','bell','drone','x.......','W.......W.W.....','0--- 2--- 3--- 2--- 5--- 4--- 3--- 0---',''],
 tidemother:[104,45,'aeo',12,'0635','choir','harp','x.....f.....','K.....S.....K..T..S.....','0-2-4-7-6-4- 5-4-2-4---.. 2-4-6-9-8-6- 7-6-4-0---..','drip'],
 furnaceking:[130,38,'phr',8,'0160','brass','pulse','x.xox.xo','KAK.KAK.KAKAKSSS','0-1- 0-3- 4-31 0--- 0-1- 0-5- 7-65 4---','anvil'],
 laststep:[74,46,'har',8,'0546','strings','choir','x...f...','K...K...K..KK...','0--- 1--- 2--- 3--- 4--- 5--- 6--- 7---','heart'],
 santa:[138,55,'maj',8,'0340','bell','stab','x.f.x.f.','K.HHS.HHK.HHS.HH','222- 222- 2401 2--- 3333 3222 2112 1-4-','sleigh'],
 hunger:[98,43,'dim',7,'0230','glass','trem','x..x.f.','K..K...K..KSS.','0367 630 1478 741 0367 a96 8743 10-','hum'],
 ogre:[86,41,'pen',8,'0010','saw','drone','x...x...','T...T.T.T...TTTT','0--0 2-0- 0--0 3-2- 0--0 4-3- 2-0- 0---',''],
 shaman:[110,49,'jin',6,'0101','whistle','pulse','x..f..','T.TW.TT.TWWW','012-1- 234-3- 012-4- 3-2-1-',''],
 hound:[148,46,'phr',8,'0001','brass','trem','xx.xxx.x','K.S.KKS.K.S.KKSS','0401 0--- 0401 3--- 0401 6-5- 4-3- 1-0-','crackle'],
 drowned:[90,51,'dor',6,'0430','oud','organ','x..f..','K..W..K..WW.','4-4-57 4-2--- 3-3-46 3-1--- 4-4-79 8-7-4- 5-4-2- 0-----','drip']};
/* ---------- instruments ---------- */
function bmTone(type,f,t,d,v,o={}){const os=AC.createOscillator(),g=AC.createGain(),a=o.a??.008;os.type=type;os.frequency.setValueAtTime(f,t);if(o.to)os.frequency.exponentialRampToValueAtTime(o.to,t+d);
  if(o.vib){const l=AC.createOscillator(),lg=AC.createGain();l.frequency.value=5.4;lg.gain.value=f*o.vib;l.connect(lg);lg.connect(os.frequency);l.start(t);l.stop(t+d+.1)}
  if(o.det)os.detune.value=o.det;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+Math.min(a,d*.6));if(o.sus)g.gain.setValueAtTime(v,t+d*o.sus);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  let n=os;if(o.lp||o.bp){const fl=AC.createBiquadFilter();fl.type=o.bp?'bandpass':'lowpass';fl.frequency.value=o.lp||o.bp;fl.Q.value=o.q??.7;os.connect(fl);n=fl}n.connect(g);g.connect(MUS);os.start(t);os.stop(t+d+.05)}
function bmNoise(ty,f0,f1,q,t,d,v){const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NB;f.type=ty;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+Math.min(.01,d*.3));g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f);f.connect(g);g.connect(MUS);s.start(t,(f0%97)/97);s.stop(t+d+.03)}
const bmHz=m=>440*2**((m-69)/12);
const BLEAD={
 lute:(m,t,d)=>pluck(m,t,.06,Math.max(.6,d*1.6)),
 bell:(m,t,d)=>{bmTone('sine',bmHz(m+12),t,d+1.1,.04);bmTone('sine',bmHz(m+12)*2.76,t,.5,.012)},
 flute:(m,t,d)=>{bmTone('sine',bmHz(m+12),t,d+.12,.055,{a:.06,sus:.75,vib:.008});bmNoise('bandpass',bmHz(m+24),bmHz(m+24),6,t,.09,.012)},
 brass:(m,t,d)=>{for(const det of[-7,7])bmTone('sawtooth',bmHz(m),t,d+.08,.028,{a:.04,sus:.7,lp:1500,det})},
 choir:(m,t,d)=>{for(const det of[-11,0,11])bmTone('sawtooth',bmHz(m),t,d+.35,.03,{a:.12,sus:.7,bp:900,q:1.6,det})},
 chip:(m,t,d)=>bmTone('square',bmHz(m+12),t,Math.min(d,.2),.022,{lp:3200}),
 glass:(m,t,d)=>{bmTone('triangle',bmHz(m+12),t,d+.7,.038,{a:.02});bmTone('sine',bmHz(m+24)*1.003,t,d+.9,.018,{a:.05})},
 marimba:(m,t)=>{bmTone('sine',bmHz(m+12),t,.32,.085);bmTone('sine',bmHz(m+12)*3.99,t,.07,.02)},
 organ:(m,t,d)=>{for(const[h,v]of[[1,.03],[2,.016],[3,.01],[4,.006]])bmTone('sine',bmHz(m)*h,t,d+.05,v,{a:.03,sus:.85})},
 strings:(m,t,d)=>{for(const det of[-9,9])bmTone('sawtooth',bmHz(m),t,d+.25,.024,{a:.14,sus:.7,lp:2100,det,vib:.006})},
 oud:(m,t,d)=>{bmTone('sawtooth',bmHz(m),t,Math.max(.35,d),.055,{lp:1100,q:2});if(d>.3)bmTone('sawtooth',bmHz(m),t+.09,.25,.025,{lp:900,q:2})},
 musicbox:(m,t)=>{bmTone('sine',bmHz(m+24),t,.8,.032,{a:.003});bmTone('sine',bmHz(m+36),t,.25,.008,{a:.003})},
 saw:(m,t,d)=>bmTone('sawtooth',bmHz(m),t,Math.max(.14,d*.85),.036,{lp:2400,q:3}),
 whistle:(m,t,d)=>bmTone('sine',bmHz(m+24),t,d+.06,.028,{a:.03,sus:.8,vib:.016})};
/* backing: what holds the chord under the tune. s is the step in the bar, B the bar length in seconds */
const BBACK={
 pad:(c,s,m,t,sp)=>{if(!s)for(const n of c)bmTone('triangle',bmHz(n),t,m*sp+.4,.022,{a:.5,sus:.7})},
 strings:(c,s,m,t,sp)=>{if(!s)for(const n of c)for(const det of[-8,8])bmTone('sawtooth',bmHz(n),t,m*sp+.3,.009,{a:.5,sus:.7,lp:1500,det})},
 brass:(c,s,m,t,sp)=>{if(!s||s===m>>1)for(const n of c)bmTone('sawtooth',bmHz(n-12),t,sp*(m/2)*.9,.016,{a:.08,sus:.7,lp:900})},
 organ:(c,s,m,t,sp)=>{if(!s)for(const n of c)for(const h of[1,2])bmTone('sine',bmHz(n)*h,t,m*sp,.015/h,{a:.08,sus:.8})},
 choir:(c,s,m,t,sp)=>{if(!s)for(const n of c)for(const det of[-10,10])bmTone('sawtooth',bmHz(n),t,m*sp+.3,.011,{a:.6,sus:.7,bp:700,q:1.2,det})},
 drone:(c,s,m,t,sp)=>{if(!s){bmTone('sawtooth',bmHz(c[0]-12),t,m*sp+.3,.04,{a:.3,sus:.8,lp:260});bmTone('sawtooth',bmHz(c[2]-12),t,m*sp+.3,.022,{a:.4,sus:.8,lp:340,det:6})}},
 arp:(c,s,m,t,sp)=>bmTone('triangle',bmHz(c[[0,1,2,1][s%4]]+(s%8>3?12:0)),t,sp*1.7,.033,{lp:2200}),
 harp:(c,s,m,t)=>{if(s%2===0)pluck(c[(s>>1)%3]+((s>>1)>2?12:0),t,.028,1.1)},
 stab:(c,s,m,t,sp)=>{if(s===0||s===(m>>1)+1)for(const n of c)bmTone('sawtooth',bmHz(n),t,sp*.9,.018,{lp:1700})},
 pulse:(c,s,m,t,sp)=>bmTone('square',bmHz(c[s%2?2:0]),t,sp*.55,.014,{lp:1100}),
 trem:(c,s,m,t,sp)=>{for(const k of[0,.5])bmTone('sawtooth',bmHz(c[2]),t+sp*k,sp*.45,.013,{a:.02,lp:1800});if(!s)bmTone('sawtooth',bmHz(c[0]),t,m*sp,.02,{a:.2,sus:.7,lp:900})}};
const BDRUM={K:t=>drum(t,.17),S:t=>bmNoise('bandpass',1900,1500,.8,t,.11,.085),H:t=>bmNoise('highpass',7000,6000,1,t,.04,.03),
 T:t=>bmTone('sine',150,t,.22,.11,{to:80}),W:t=>bmTone('triangle',820,t,.06,.06,{to:640}),A:t=>{bmTone('square',1270,t,.16,.014,{bp:2600,q:4});bmTone('sine',1910,t,.3,.02)},B:t=>{BDRUM.K(t);BDRUM.S(t)}};
/* a sound from the boss's world, now and then (step counts from the start of the piece) */
const BFX={
 chains:(st,t,m)=>{if(st%(m*4)===m*3)for(let i=0;i<5;i++)bmNoise('bandpass',3400-i*180,2600,9,t+i*.07,.05,.05)},
 skitter:(st,t)=>{if(st%12>8)bmNoise('highpass',5200,7000,3,t,.03,.035)},
 toll:(st,t,m,root)=>{if(st%(m*4)===0)bell(root+12,t,.045)},
 crackle:(st,t)=>{if(st%5===2)bmNoise('highpass',3000,5000,2,t+(st%3)*.05,.025,.045)},
 drip:(st,t,m,root)=>{if(st%11===7)bmTone('sine',bmHz(root+36),t,.12,.03,{to:bmHz(root+43)})},
 wind:(st,t,m)=>{if(st%(m*2)===0)bmNoise('bandpass',420,1100,3,t,1.6,.03)},
 bubbles:(st,t)=>{if(st%7===5)for(let i=0;i<3;i++)bmTone('sine',260+i*70,t+i*.06,.09,.03,{to:520+i*90})},
 anvil:(st,t,m)=>{if(st%(m*2)===m*2-1){BDRUM.A(t);BDRUM.A(t+.09)}},
 thunder:(st,t,m)=>{if(st%(m*8)===m*7)bmNoise('lowpass',900,60,.7,t,1.7,.13)},
 sand:(st,t)=>{if(st%4===2)bmNoise('highpass',4200,3000,1,t,.14,.018)},
 heart:(st,t,m)=>{const s=st%m;if(s===0||s===1)bmTone('sine',70,t,.16,s?.07:.12,{to:42})},
 creak:(st,t,m)=>{if(st%(m*4)===m*2)bmTone('sawtooth',140,t,.5,.018,{to:190,bp:900,q:6,a:.1})},
 howl:(st,t,m,root)=>{if(st%(m*8)===m*6)bmTone('sawtooth',bmHz(root+19),t,1.3,.022,{to:bmHz(root+24),a:.35,lp:1100,vib:.01})},
 coins:(st,t,m)=>{if(st%(m*2)===m){bmTone('square',1760,t,.05,.012);bmTone('square',2640,t+.06,.12,.012)}},
 wings:(st,t)=>{if(st%8===4)for(let i=0;i<4;i++)bmNoise('bandpass',1500,900,4,t+i*.05,.03,.03)},
 tick:(st,t)=>bmTone('square',st%2?1500:2100,t,.02,.012),
 quake:(st,t,m)=>{if(st%(m*4)===0)bmNoise('lowpass',220,45,.8,t,1.4,.16)},
 hum:(st,t,m,root)=>{if(st%(m*4)===0)bmTone('sine',bmHz(root+31),t,3,.016,{a:1.2,vib:.02})},
 wisps:(st,t,m,root)=>{if(st%9===4)bmTone('sine',bmHz(root+43+(st%5)*2),t,.5,.013,{a:.2})},
 snip:(st,t,m)=>{if(st%(m*2)===m+2){bmNoise('highpass',6000,8000,2,t,.03,.05);bmNoise('highpass',5000,7000,2,t+.1,.03,.05)}},
 scratch:(st,t)=>{if(st%13===6)bmNoise('bandpass',2600,4200,5,t,.22,.04)},
 sleigh:(st,t)=>{if(st%2===0)for(const f of[5300,6700])bmTone('square',f,t,.05,.005)}};
/* ---------- playing ---------- */
const BPARSE={};
function bmTheme(k){let T=BPARSE[k];if(T)return T;const a=BTH[k];if(!a)return null;
  const[bpm,root,sc,m,ch,lead,back,bass,drums,tune,fx]=a,flat=tune.replace(/ /g,''),notes=[];
  for(let i=0;i<flat.length;i++){const c=flat[i];if(c==='.'||c==='-')continue;let n=1;while(flat[i+n]==='-')n++;notes[i]=[parseInt(c,36),n]}
  return BPARSE[k]={bpm,root,sc:BSC[sc],m,ch:[...ch].map(Number),lead,back,bass,drums,notes,len:flat.length,fx}}
const bmNote=(T,d)=>T.root+T.sc[d%T.sc.length]+12*Math.floor(d/T.sc.length);
function bmPlay(T,step,t,two){const sp=30/T.bpm,s=step%T.m,bar=Math.floor(step/T.m)%4,d=T.ch[bar],c=[0,2,4].map(i=>bmNote(T,d+i)+12);
  BBACK[T.back](c,s,T.m,t,sp);
  const b=T.bass[s];if(b&&b!=='.')bass(bmNote(T,d)-12+(b==='o'?12:b==='f'?7:0),t,sp*1.3,.085);
  const hit=T.drums[step%(T.m*2)];if(hit&&hit!=='.')BDRUM[hit](t);else if(two&&s%2===1)BDRUM.H(t);
  const n=T.notes[step%T.len];if(n){BLEAD[T.lead](bmNote(T,n[0])+12,t,n[1]*sp);if(two)pluck(bmNote(T,n[0])+(step%(T.len*2)<T.len?24:12),t+sp*.5,.022,.5)}
  if(T.fx)BFX[T.fx](step,t,T.m,T.root)}
/* which boss is being fought right now: the floor's, a mini-boss, or the secret one. The Hollow God keeps his own song */
function bmKey(){if(mode!=='play'||!pl||pl.state==='dead'||training)return null;
  if(typeof HOL!=='undefined'&&HOL&&HOL.on&&HOL.e&&!HOL.e.dead)return'hunger';
  if(musFight())return BTH[boss.k]?boss.k:null;
  if(typeof MINI!=='undefined'&&MINI&&MINI.on&&MINI.e&&!MINI.e.dead)return BTH[MINI.e.k]?MINI.e.k:null;
  return null}
