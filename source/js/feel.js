/* Deepdelve: every combat "feel" number in one place. Frames are game steps (60 per second).
   Tweak freely: nothing else in the game hard-codes these. */
const FEEL={
  /* ---------- input ---------- */
  buf:{jump:7,attack:8,roll:7,flask:6,special:7,parry:6}, // frames a press is remembered before it can happen (input buffer)
  coyote:6,            // frames you can still jump after running or rolling off a ledge
  rollAtkCancel:6,     // an attack pressed in the last this-many frames of a roll cuts the roll short
  rollJumpCancel:4,    // a roll can be jump-cancelled after this many frames
  jumpCut:.45,         // releasing jump while rising multiplies upward speed by this (short hop)
  jumpCutMin:1.2,      // ...only if still rising faster than this
  /* ---------- movement ---------- */
  jumpV:5.4,           // first jump speed
  jump2V:5.6,          // double-jump speed (raised from 4.7: players asked for a higher double jump, about 40% higher)
  gUp:.52,             // gravity while rising with jump released (short hop)
  gUpHeld:.26,         // gravity while rising with jump held (full jump)
  gDown:.36,           // gravity while falling
  apexHang:.6,         // gravity multiplier near the top of a held jump
  fallMax:6.5,         // terminal fall speed
  airAtkFall:1.5,      // max fall speed while attacking in the air
  /* ---------- dodge roll ---------- */
  rollLen:18,          // total roll frames
  rollFast:12,         // frames at full roll speed before it slows
  runX:.9,             // run speed outside duels, times each hero's own (players found 1 too fast)
  runMax:2.4,          // the fastest a run gets, whatever boots and boons add
  sprint:1.3,          // sprint, times the run
  rollSpd:3.3,         // roll speed
  rollSlow:.7,         // speed multiplier for the end of the roll
  rollExit:1.8,        // speed you keep when the roll ends
  rollIF:12,           // invulnerable frames at the start of a roll (the last 6 are a visible recovery)
  perfectWin:7,        // an attack that would hit you in the first this-many roll frames is a perfect dodge
  perfectCd:30,        // frames before another perfect dodge can trigger
  perfectSlow:30,      // slow-motion frames on a perfect dodge
  perfectRefund:.35,   // Pyromancer: fraction of the special's cooldown refunded
  perfectInvis:90,     // Rogue: frames of invisibility
  lowHp:.25,           // below this fraction of health the heartbeat and red pulse start
  beatMin:36,          // frames between heartbeats at 1 health...
  beatMax:70,          // ...and at the warning threshold
  blinkIF:24,          // invulnerable frames after the Pyromancer's blink
  /* ---------- getting hit ---------- */
  hurtIF:60,           // invulnerable frames after taking a hit
  hurtStun:14,         // frames you lose control after a hit
  hurtKbX:2.6,         // knockback away from the attacker
  hurtKbY:2.6,         // little hop when hit
  /* ---------- Knight parry ---------- */
  parryWin:12,         // frames at the start of a parry that turn a blow aside
  parryHold:24,        // frames a whiffed parry lasts
  parryHoldHit:16,     // frames a successful parry lasts
  parryCd:24,          // cooldown after a whiffed parry
  parrySlow:22,        // slow-motion frames after a successful parry
  parryStunFoe:80,     // frames a parried normal foe is staggered
  parryStunBoss:45,    // frames a parried boss is staggered
  /* ---------- combos (wind-up w, active a, recovery r frames) ---------- */
  knightCombo:[{w:5,a:5,r:12},{w:4,a:5,r:12},{w:9,a:6,r:18}],
  rogueCombo:[{w:2,a:4,r:8},{w:2,a:4,r:8},{w:2,a:4,r:8},{w:6,a:5,r:15}],
  airSlash:{w:3,a:5,r:10}, // Knight aerial slash timings
  airSpin:{w:2,a:12,r:8},  // Rogue spinning air stabs (hits every 4 frames while active)
  airShotHop:1.8,      // Ranger: upward kick from shooting in the air (twice per jump)
  pyroAirAim:.95,      // Pyro: firebolts cast in the air angle this far down (radians) unless you aim with the mouse
  pyroAirHop:1.6,      // Pyro: small lift from casting in the air (twice per jump)
  dstabFall:4.6,       // down-attack fall speed
  dstabSteer:1.3,      // sideways control during a down-attack
  dstabDmg:1,          // down-attack damage (x weapon damage)
  pogoV:5.6,           // bounce speed off a foe, chest, spike or trap
  pogoSafe:8,          // frames of safety after a pogo bounce
  stopPogo:3,          // hitstop on a pogo bounce
  airRollLift:.8,      // air dodge gives this little lift
  airRollGrav:.35,     // gravity multiplier during an air dodge
  bowCharge:32,        // frames to fully draw the bow
  pyroCast:12,         // frame the firebolt leaves the staff
  pyroEnd:24,          // frames for a whole firebolt cast
  /* ---------- class kits: hold attack ---------- */
  chargeStart:18,      // hold attack this many frames to start charging (taps still combo)
  chargeMin:20,        // release earlier than this and the charge fizzles
  chargeFull:34,       // frames to a full charge
  chargeCd:20,         // frames before another heavy can start
  cleaveWind:6,        // Knight cleave: frames from release to impact
  cleaveRec:22,        // ...recovery after it
  cleaveReach:40,      // ...reach in pixels (+2 per weapon tier)
  cleaveDmg:2.6,       // ...damage at full charge (x weapon damage; 60% at minimum charge)
  lungeLen:10,         // Rogue lunge: dash frames
  lungeSpd:6.5,        // ...dash speed
  lungeDmg:2.6,        // ...damage at full charge (backstabs multiply it)
  flameTick:6,         // Pyro flamethrower: frames between damage ticks
  flameReach:70,       // ...reach
  flameDmg:.35,        // ...damage per tick (x weapon damage), each tick adds burn
  flameMax:150,        // ...longest stream
  flameCd:70,          // ...cooldown after it
  fullPierce:99,       // Ranger: a full draw pierces everything in its path
  closeRange:18,       // Ranger kick / Pyro burst trigger when a foe is this close in front
  closeCd:45,          // ...cooldown
  kickDmg:.8, kickKb:4.5, kickBack:2.6, // Ranger backstep kick
  fburstR:30, fburstDmg:1, fburstKb:4,  // Pyro close fire burst
  stopFinisher:8,      // hitstop for combo finishers and heavies
  shakeFinisher:6.5,   // shake for combo finishers and heavies
  finKb:1.3,           // finisher knockback multiplier  /* ---------- groups ---------- */
  tokens:2,            // normal foes allowed to wind up an attack at the same time...
  tokens1:1,           // ...on floor 1
  waitDist:56,         // melee foes without a token circle at about this distance (on your open side)
  waitDistRanged:150,  // ranged foes without a token hold this distance
  rangedFoes:['skeleton','xbow','shaman','imp'],
  separate:.45,        // push between foes standing in the same spot  /* ---------- status effects ---------- */
  stsTick:30,          // frames between burn/poison damage ticks on foes
  stsBoss:.45,         // bosses take this share of status damage
  burnDur:180, burnDmg:.18, burnSpread:26,  // burn: frames, damage per tick per stack (x weapon damage), spread distance
  bleedDur:240, bleedBurst:1.6,             // bleed: frames a stack lasts, burst damage at 5 stacks
  chillDur:150, freezeDur:110, shatter:2.2, // chill: frames, freeze length at 3 stacks, shatter damage on a heavy hit
  poisonDur:240, poisonDmg:.14,             // poison: frames, damage per tick per stack
  toxicR:34, toxicDmg:1.8,                  // burn + poison combo explosion
  steamDmg:1.3, steamStun:40,               // burn + chill combo
  pStsTick:40,         // frames between status ticks on you
  pBurnDur:150, pBurnDmg:.015, pBleedDur:240, pBleedBurst:.12, pChillDur:120, pChillSlow:.9, pPoisonDur:240, pPoisonDmg:.012, pToxic:.1,  /* ---------- bosses ---------- */
  bossHpX:[1.5,1.3,1.6,2.5],   // boss health multiplier on floors 1-4 (Balance report 2)
  bossDmgX:[.9,1,1,1.15],       // boss damage multiplier on floors 1-4
  bossRanged:.88,       // arrows and firebolts deal this share to bosses...
  bossRangedRanger:1.05, // ...but the Ranger, who has nothing else, keeps more
  guardRanger:.5,      // each Ranger arrow counts this much toward a boss raising its guard (others count 1)
  bossWindMin:26,      // no boss wind-up is ever shorter than this, even enraged
  bossNewWind:34,      // wind-up for the phase-2 moves
  phase2:.5,           // phase 2 starts at this share of health
  pitDmg:.3,           // falling into a spike pit costs this share of your health...
  pitSafe:90,          // ...and leaves you untouchable this many frames back on solid ground
  boneDmg:.35,         // bone spikes bursting from the floor cost this share
  phaseLen:80,         // frames of the phase-2 roar (the boss is immune and you are pushed back)
  newMoveCd:420,       // frames between uses of a boss's phase-2 move
  punish:46,           // a boss rests at least this long after every big attack
  meteorGap:62, meteorWarn:55, quakeGap:44, spiralN:10,
  bossBreakStop:12, bossBreakSlow:30, bossKillSlow:90,  /* ---------- readability ---------- */
  hpBarShow:150,       // frames a foe's health bar stays after it's hit (fades over the last 40)
  numMerge:14,         // hits within this many frames on the same spot add into one number
  maxTexts:40,         // most floating texts at once
  busyFoes:3,          // this many foes near you, or...
  busyParts:420,       // ...this many particles, counts as busy: rim light on you, half-size bursts
  maxDecals:200,       // most blood/scorch decals kept on the floor  /* ---------- hitstop (freeze frames on impact) ---------- */
  stopSmall:2,         // multi-hit specials and explosions
  stopLight:3,         // ordinary hit
  stopHeavy:6,         // finisher / big hit
  stopCrit:8,          // critical hit
  stopDmgPer:30,       // +1 freeze frame for every this much damage...
  stopDmgMax:2,        // ...up to this many extra frames
  stopKill:6,          // killing a normal foe...
  stopKillExtra:2,     // ...plus this many frames added on top, so kills always freeze longer than hits
  stopBossKill:60,     // killing a boss
  stopHurt:5,          // the player gets hit
  stopParry:7,         // successful parry
  stopDeath:18,        // the player dies
  /* ---------- screen shake ---------- */
  shakeLight:2.5, shakeHeavy:5, shakeKill:6, shakeBossKill:16, shakeHurt:6, shakeDeath:12, shakeParry:4,
  shakeDecay:.86,      // how fast shake dies out each frame
  /* ---------- enemy knockback ---------- */
  hitFlash:3,          // frames a struck foe flashes pure white
  squashDecay:.72,     // how fast the hit squash springs back (lower = snappier)
  kbBurst:1.6,         // knockback launch multiplier (quick burst...)
  kbFric:.8,           // ...then this friction per frame while stunned
  weight:{rat:1.5,bat:1.5,imp:1.4,hound:1.3,goblin:1.3,bloat:1.2,shaman:1.2,ogre:.6,golem:.5,shield:.8}, // light foes fly further
  kickLight:1.2,       // camera nudge in the hit direction (pixels)
  kickHeavy:2.4,       // ...for crits and finishers
  kickKill:3,          // ...for kills
  kickDecay:.78,       // how fast the camera nudge settles
  glintLen:12,         // frames the wind-up glint blooms on the weapon
  windMin:22,          // no normal foe's wind-up is shorter than this (0.37 s)
  /* ---------- poise and stagger ---------- */
  poise:{rat:8,bat:8,imp:14,hound:14,goblin:20,bloat:20,shaman:18,skeleton:24,xbow:28,revenant:30,wraith:26,banshee:30,burrower:36,shield:50,ogre:70,golem:90,gaoler:130,vermin:150,abbot:160,boss:300}, // poise per foe (scaled up a little on deeper floors)
  poiseDmg:1,          // poise lost per point of damage...
  poiseBig:2,          // ...x this for finishers and charged/heavy hits
  poiseHeavy:1.5,      // ...x this for held charged attacks (stacks with big)
  poiseCrit:1.4,       // ...x this for crits
  poiseBack:2,         // ...x this for backstabs
  poisePogo:1.5,       // ...x this for down-attacks
  poiseSmall:.6,       // ...x this for multi-hit specials and explosions
  poiseRanged:.8,      // ...x this for arrows and firebolts
  poiseParry:.6,       // a parry takes this fraction of max poise at once
  poiseRegenDelay:90,  // frames without being hit before poise refills...
  poiseRegen:.012,     // ...this fraction of max per frame
  staggerFoe:70,       // frames a normal foe is staggered
  staggerBoss:150,     // frames a boss is staggered (the big damage window)
  staggerDmg:1.5,      // damage multiplier against staggered foes
  stopBreak:6,         // hitstop when poise breaks
  stopBreakBoss:14,    // ...on a boss
  juggleV:3.2,         // light foes struck while you're airborne pop up this fast
  juggleStun:24,       // ...and hang helpless this long
  wallBounceV:3.6,     // knockback faster than this slams light foes into walls
  wallBounce:.55,      // rebound speed fraction
  wallBounceDmg:.08,   // wall slam damage (fraction of max health)
  stunLight:12,        // frames a light hit interrupts a normal foe
  stunHeavy:22,        // frames a heavy hit interrupts a normal foe
  kbLift:1.6,          // upward pop on a hit (walkers)
  kbLiftFly:.8,        // upward pop on a hit (flyers)
};

/* ---------- accessibility-aware effect helpers ---------- */
const fxOn={
  shake:()=>!RM&&(typeof SET==='undefined'||SET.shake),
  flash:()=>!RM&&(typeof SET==='undefined'||SET.flash!==false),
  slow:()=>!RM&&(typeof SET==='undefined'||SET.slowmo!==false),
  aim:()=>typeof SET==='undefined'?1:SET.aim==='off'?0:SET.aim==='low'?.5:1,
  stopMul:()=>typeof SET==='undefined'?1:SET.hitstop==='off'?0:SET.hitstop==='low'?.5:1,
};
function hitstop(n){if(n>1)padRumble(Math.min(.5,n*.03),50+n*6,Math.min(.8,n*.07));stop=Math.max(stop,Math.round(n*fxOn.stopMul()))}
const aimMul=()=>fxOn.aim();
