/* Deepdelve: stable network IDs. Enemies already carry e.id; every other replicated object (projectiles,
   coins, pickups, chests, hazards) gets one the first time the host's snapshot encoder sees it. */
const NID=new WeakMap();let nidNext=1;
function nidOf(o){let n=NID.get(o);if(!n){n=o.id&&o.hp!==undefined?('e'+o.id):(nidNext++);NID.set(o,n)}return n}
/* run seed: co-op runs (and the Daily Run) generate every floor from one seed, so the host can regenerate a
   floor exactly (rejoin, replays, debugging) and Daily Runs stay the same keep in co-op */
let RUNSEED=null;
{const _s=seeded;seeded=function(tag,fn){
  if(daily||RUNSEED===null)return _s(tag,fn);
  const real=Math.random;Math.random=mulberry(strSeed('deepdelve|run|'+RUNSEED+'|'+tag));
  try{return fn()}finally{Math.random=real}}}
/* the whole floor (every module's additions to genLevel) is generated inside the run seed */
{const _gl=genLevel;genLevel=function(){return RUNSEED===null?_gl.apply(this,arguments):seeded('floorAll'+depth,()=>_gl.apply(this,arguments))}}
