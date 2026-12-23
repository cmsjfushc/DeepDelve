'use strict';
/* v5.5. While a foe is after a recruit, beast or servant, `pl` is a stand-in for that companion (allyfoes.js). A foe that burns,
   bleeds or falls to its death in its own turn is still the hero's kill: the XP, the boons and the counters go to the hero. */
for(const nm of['damageEnemy','killEnemy'])try{const f=nm==='killEnemy'?killEnemy:damageEnemy,w=function(){
    if(!ALLYD||pl!==ALLYD)return f.apply(this,arguments);const d=pl;pl=ALLYR;try{return f.apply(this,arguments)}finally{pl=d}};
  if(nm==='killEnemy')killEnemy=w;else damageEnemy=w}catch(e){console.error(e)}
