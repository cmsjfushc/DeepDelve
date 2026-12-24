/* Deepdelve multiplayer tuning. Every number that shapes how co-op and duels play or feel lives here,
   like js/feel.js does for single-player. Single-player never reads this file's values. */
const MPF={
  duelCls:{knight:1.28,ranger:0.88,pyro:0.79,rogue:1.5,cave:1.32,paladin:0.93,huntress:0.55,necro:0.63,tamer:1.38},// PvP damage per attacking class, tuned for all nine heroes from bot duels (tools/duelbot.js)
  duelVs:{'knight>ranger':0.92,'ranger>knight':1.09,'knight>pyro':1.22,'pyro>knight':0.82,'knight>cave':1.12,'cave>knight':0.89,'knight>paladin':0.88,'paladin>knight':1.13,'knight>huntress':0.96,'huntress>knight':1.05,'ranger>pyro':0.92,'pyro>ranger':1.08,'ranger>rogue':1.12,'rogue>ranger':0.89,'ranger>cave':1.22,'cave>ranger':0.82,'ranger>paladin':1.22,'paladin>ranger':0.82,'ranger>huntress':0.89,'huntress>ranger':1.13,'ranger>necro':0.92,'necro>ranger':1.09,'ranger>tamer':1.22,'tamer>ranger':0.82,'pyro>rogue':0.82,'rogue>pyro':1.23,'pyro>tamer':0.81,'tamer>pyro':1.23,'rogue>cave':0.88,'cave>rogue':1.13,'rogue>paladin':0.92,'paladin>rogue':1.09,'rogue>huntress':1.35,'huntress>rogue':0.74,'rogue>tamer':1.04,'tamer>rogue':0.96,'cave>paladin':0.85,'paladin>cave':1.18,'cave>huntress':0.85,'huntress>cave':1.18,'cave>tamer':0.92,'tamer>cave':1.09,'paladin>necro':0.78,'necro>paladin':1.27,'huntress>tamer':1.08,'tamer>huntress':0.93,'knight>necro':1.04,'necro>knight':0.96,'pyro>paladin':1.04,'paladin>pyro':0.96,'pyro>huntress':1.17,'huntress>pyro':0.85,'pyro>necro':1.04,'necro>pyro':0.96,'paladin>huntress':0.98,'huntress>paladin':1.03,'paladin>tamer':1.04,'tamer>paladin':0.96,'pyro>cave':0.89,'cave>pyro':1.13,'rogue>necro':1.08,'necro>rogue':0.93},// extra PvP damage for one class hitting another ('rogue>ranger':.9); fills in from the bot duels
  duelHpCls:{knight:1.24,ranger:0.98,pyro:0.93,rogue:1.3,cave:1.26,paladin:1.02,huntress:0.87,necro:0.98,tamer:1.29},// PvP maximum health per class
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
  version:'6.3',      // must match between host and client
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
  duelDmg:1,         // all player-vs-player damage is scaled by this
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
