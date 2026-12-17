/* Deepdelve multiplayer tuning. Every number that shapes how co-op and duels play or feel lives here,
   like js/feel.js does for single-player. Single-player never reads this file's values. */
const MPF={
  duelCls:{knight:.757,ranger:1.427,pyro:1.358,rogue:.899,cave:.72},// PvP damage per attacking class, tuned from bot duels (see the Duel balance report)
  duelVs:{'knight>ranger':.808,'ranger>knight':1.238,'knight>pyro':1.259,'pyro>knight':.795,'knight>rogue':.952,'rogue>knight':1.051,'ranger>pyro':.658,'pyro>ranger':1.522,'ranger>rogue':1.289,'rogue>ranger':.774,'pyro>rogue':.962,'rogue>pyro':1.039,'cave>rogue':1.1,'rogue>cave':.909,'cave>pyro':1.297,'pyro>cave':.771},// extra PvP damage for one class hitting another ('rogue>ranger':.9); fills in from the bot duels
  duelHpCls:{knight:.895,ranger:1.154,pyro:1.13,rogue:.958,cave:.88},// PvP maximum health per class
  /* ---------- netcode ---------- */
  snapHz:20,          // host -> clients state snapshots per second
  inputBatch:2,       // client sends inputs every N frames (each packet repeats the last 8 inputs, so a lost packet costs nothing)
  inputRedundancy:8,  // how many past inputs ride along in every input packet
  interpDelay:100,    // ms other heroes and enemies are drawn behind the newest snapshot, to smooth jitter
  queueCheck:20,      // frames between checks of each remote player's waiting inputs
  queueSpare:1,       // inputs kept waiting as a cushion against jitter; anything more is drained
  duelSnapHz:30,      // duels send snapshots more often and draw the opponent closer to now
  duelInterp:66,      // ms
  keyframeEvery:40,   // a full (non-delta) snapshot every N snapshots, so a lost packet can't leave stale fields forever
  snapDropAfter:2500, // ms without a snapshot before the client shows "Connection unstable"
  timeoutMs:8000,     // ms without any message before a peer counts as gone
  correctSnap:48,     // px: own-hero error above this snaps instead of blending
  correctBlend:.25,   // share of a small own-hero error corrected per frame
  version:'2.9',      // must match between host and client
  /* ---------- couch co-op ---------- */
  maxPlayers:4,
  leash:VW*.78,       // px: heroes further apart than this get pulled back towards the group
  afkTime:600,       // frames with no input before a hero counts as away and gets carried along (10 s)
  leashTeleport:VW*1.15, // px: beyond this they are teleported beside the group
  colors:['#e0b464','#6ab0e0','#e0705a','#8ad07a'],// player 1-4 marker and HUD colours
  /* ---------- co-op rules ---------- */
  bleedOut:20*60,     // frames a downed hero lasts before dying for the floor
  reviveTime:2.2*60,  // frames of holding Interact to revive
  reviveHp:.35,       // share of max health a revived hero gets back
  hpPerPlayer:.55,    // enemy and boss health multiplier added per extra player (2p = x1.55, 4p = x2.65)
  poisePerPlayer:.35, // poise added per extra player
  eliteChancePerPlayer:.06,
  targetSwitch:75,    // frames an enemy keeps a target before reconsidering
  bossSplitEvery:3,   // every Nth boss attack is aimed at a different hero
  cardTimer:25*60,    // frames everyone has to pick a boon between floors
  /* ---------- duels ---------- */
  duelDmg:.8,        // all player-vs-player damage is scaled by this
  duelHitstunMax:22,  // frames: cap on stagger from one hit
  duelKbMax:4.2,      // cap on knockback speed from one hit
  comboBreak:5,       // hits in a row within comboWindow before a knockdown with invulnerability
  comboWindow:70,
  knockdownIF:60,     // invulnerable frames after a knockdown
  duelSpCd:1.35,      // specials recharge slower in duels
  duelRangedDmg:1,  // extra scale on ranged hits so kiting doesn't win every matchup
  roundCountdown:3*60,
  roundEndSlow:90,
  inputDelayDefault:1,// frames of duel input delay (0-3, changeable in the lobby)
  lagCompMax:350      // ms: furthest back the host will rewind a target for a hit check
};
