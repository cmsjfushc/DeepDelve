/* Deepdelve: cracked walls on the deeper floors (a player report: secret room walls didn't show). From floor 6 the
   floors' own painting (depths.js, deepart.js) repaints the stone after secrets.js has drawn the crack, which hid it.
   This wrapper is loaded last, so it draws the crack again on top, a little stronger, with a pale edge so it can be
   seen on dark stone. Floors 1 to 5 are left to secrets.js. */
{const _pc=paintChunk;paintChunk=function(ci){const c=_pc.apply(this,arguments);
  if(depth<6||typeof SEC==='undefined'||!SEC.length)return c;
  try{const g=c.getContext('2d'),x0=ci*CH*TS;g.save();g.setTransform(K,0,0,K,-x0*K,0);
    for(const S of SEC){if(S.open||(S.a+8)*TS<x0-TS||S.a*TS>x0+CH*TS+TS)continue;
      const x=S.wx*TS,y=(S.g-2)*TS;
      g.fillStyle='rgba(0,0,0,.3)';g.fillRect(x+1,y+1,TS-2,2*TS-2);
      g.lineJoin='round';g.lineCap='round';
      const crack=()=>{g.beginPath();g.moveTo(x+4,y+1);g.lineTo(x+8,y+9);g.lineTo(x+6,y+15);g.lineTo(x+11,y+23);g.moveTo(x+8,y+9);g.lineTo(x+13,y+12);g.moveTo(x+6,y+15);g.lineTo(x+2,y+19);g.stroke()};
      g.strokeStyle='rgba(230,214,170,.5)';g.lineWidth=2.4;crack();
      g.strokeStyle='rgba(0,0,0,.9)';g.lineWidth=1.2;crack();
      if(S.sup){g.fillStyle='rgba(255,210,120,.25)';g.fillRect(x+7,y+8,1,6)}}
    g.restore()}catch(e){}
  return c}}
