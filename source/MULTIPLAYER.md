# Deepdelve: Multiplayer Update

Instructions for Claude Code. Add **full working multiplayer** to Deepdelve: **co-op campaign** (2–4 players through the whole dungeon, floors 1–5, bosses, the Hollow, Boss Rush) and **duels** (player-vs-player arena fights). It must work **online between different computers and Chromebooks** with a simple room code, **and locally** on one screen with keyboard + controllers.

ROADMAP.md, COMBAT_OVERHAUL.md and BIG_UPDATE.md are finished; leave them as history. Multiplayer is the hardest thing yet, so plan carefully, build in layers and test every layer before the next.

## Hard requirements
- **No server to run or pay for.** The game is hosted as static files (itch.io, GitHub Pages). Use **WebRTC peer-to-peer** with **PeerJS** for connecting players by room code (its free public broker handles the handshake). Vendor the PeerJS library into `js/vendor/` rather than loading from a CDN at runtime, and keep the code that talks to it in one file (`js/net/transport.js`) so the transport could be swapped later.
- **Host-authoritative.** The host's game simulates everything (enemies, damage, loot, RNG, bosses). Clients send only their **inputs**; the host sends back **state snapshots**. Clients never decide damage, drops or deaths. This stops desyncs and cheating.
- **Smooth on real internet.** Client-side prediction for your own hero (movement, jumps, rolls, attack animations play instantly), reconciliation when the host's state disagrees, and interpolation (~100 ms buffer) for everyone else. Snapshots ~20/s with delta compression; inputs every frame, batched. Must stay playable at 150 ms ping with small packet loss.
- **Single-player must stay exactly as it is.** All multiplayer code lives behind a mode flag. Run single-player after every task and confirm nothing changed (feel, balance, saves, Daily Run, achievements).
- **Saves:** never wipe or break `deepdelve4-save` or `deepdelve-settings`. Each player keeps their own progression (levels, unlocks, cosmetics, Ember Shards) on their own computer; online runs award XP, shards and achievements to each player locally.
- **Works on Chromebook:** online play and touch controls must work in Chrome on a Chromebook.

## How to work through this list
1. Before Task 1, checkpoint the game (git commit if this is a repo, else `.checkpoints/60-before-multiplayer/`).
2. Do the first task still `- [ ]` completely. New code goes under `js/net/` and `js/mp/`.
3. **Test it.** Run the "deepdelve" server in `.claude/launch.json` (port 5173). For online features, test with **two or more browser windows** on the same machine (host + clients), using a dev-only **fake latency / packet loss** setting you add in Task 1. Check for console errors on every window. Play single-player afterwards too.
4. Checkpoint (`.checkpoints/6N-<task-name>/` or a git commit). Mark `- [x]` with one or two lines on what you did, then add a player-friendly entry to `WHATS_NEW.md` under a new "Multiplayer" heading.
5. Go straight on to the next task without stopping unless truly blocked. If a task breaks the game and you can't fix it, roll back, mark it `- [!]` with the reason and continue where possible.
6. Every multiplayer tuning number (snapshot rate, interpolation delay, enemy HP scaling, revive time, duel damage scale…) goes in **`js/mp/mpfeel.js`**, commented, like `js/feel.js`.

---

## Tasks

- [x] **1. Architecture and test harness.** Read the whole codebase and write a "Multiplayer design" section at the bottom of this file: how the game loop, entities, RNG, input, camera, HUD and saves work today and exactly how you'll split them for host/client. Make the simulation deterministic where it matters: route all gameplay randomness through seeded RNGs, give every entity a stable network ID, and separate "read input → simulate → render" cleanly so the host can simulate several players. Add a dev panel (only in test builds, toggle with F9) showing ping, snapshot rate, bandwidth, prediction corrections, plus fake latency and packet-loss sliders.
  - Done: design written below (one `pl` at a time, swapped per hero; host-authoritative snapshots; run seed). Added `js/net/ns.js` (`?ns=` per-window saves for testing), `js/net/ids.js` (run seed wrapping all floor generation, network IDs), `js/net/dev.js` (F9 panel with latency/jitter/loss sliders) and `js/mp/mpfeel.js`. Same seed gives the identical floor; single-player smoke run clean.

- [x] **2. Multiple heroes in one world (local first).** Refactor the single `pl` player into a list of players, each with its own class, gear, relics, cards, statuses, cooldowns, HUD and input source. Single-player is simply a list of one. Enemy AI must choose targets among all living players (nearest or most threatening, respecting attack tokens). Make sure every system that assumed one player (pickups, hazards, cards, relics, hirelings, events, merchant, secrets, camera, achievements, run stats) works per-player.
  - Done: `PLAYERS` list in `js/mp/players.js`; each hero is a full player object with its own input, and `pl` is swapped per hero, so gear, relics, statuses, cooldowns and cards stay per hero. Enemies hunt the nearest living hero (sticky; bosses rotate targets); projectiles, coins, pickups, hazards and crumbling floors check every hero; projectile kills credit their owner; every hero is drawn and lit; floor changes bring everyone (fallen heroes return at half health). Tick-wrapper systems (merchant, events, racks, secrets, hirelings) run with a rotating focus hero. Run stats stay shared for now; per-player card picks come in task 7.

- [x] **3. Local couch co-op.** 2–4 players on one screen: player 1 on keyboard (or touch), players 2–4 on controllers ("Press A to join" at camp). Shared camera that follows the group and zooms out (within limits) to keep everyone visible; if someone gets too far, gently pull/teleport them back with a clear effect. Each player gets their own small HUD in a screen corner in their colour, plus a coloured marker above their hero. This proves the multi-hero world works before adding networking.
  - Done: camp "Couch co-op" screen (`js/mp/couch.js`): controllers press A to join as players 2-4, pick a hero with the D-pad, B leaves, Menu starts. Each controller drives only its own hero; player 1 keeps keyboard, touch and any unclaimed controller. Group camera, leash (pull back, then teleport with an effect), coloured P1-P4 markers, corner HUDs and edge arrows for off-screen teammates. Tested with simulated controllers. Limit: the renderer draws at a fixed scale, so the camera frames the group and the leash keeps everyone on one screen instead of zooming out.

- [x] **4. Networking layer.** `js/net/transport.js` (PeerJS wrapper: host a room, join by code, reliable channel for events, unreliable/unordered channel for snapshots and inputs) and `js/net/protocol.js` (compact message formats, versioning, delta-compressed snapshots, input packets with sequence numbers and acks). Room codes are 5 friendly letters (no confusing letters like O/0, I/1). Handle: connection failure with a clear message (including "your school or work network may block peer-to-peer"), timeouts, a client leaving or crashing, the host leaving (end the run cleanly and return everyone to the title with progress kept), and version mismatch ("your friend has a different version").
  - Done: PeerJS 1.5.5 (MIT) vendored from npm into `js/vendor/`; `js/net/transport.js` wraps it (reliable ordered channel plus a raw unordered, no-retransmit WebRTC channel), with a BroadcastChannel backend for same-computer testing; fake latency/jitter/loss apply both ways. `js/net/protocol.js`: 5-letter codes (no O or I), input packets (bit-packed keys, sequence numbers), generic delta snapshots against the client's acked state with keyframes, version check. Tested over real PeerJS between two windows (joined in under 1 s) and the local backend: messages both ways, ping, client leave, host leave, unknown code, version-mismatch text, delta round trip with a lost packet.

- [x] **5. Online lobby.** From the title screen: **Multiplayer → Host Co-op / Join Co-op / Duels**. The lobby shows the room code (with a copy button), each player's name (editable, saved), chosen class, cosmetics, ping and a Ready tick. Host picks difficulty/Heat, starting floor (from unlocked checkpoints) and settings like friendly fire (off by default). Players can change class in the lobby; duplicates allowed. Lobby text chat with a few quick-chat buttons ("Help!", "Over here", "Nice!", "Wait") usable from controller. Everything works with keyboard, mouse, controller and touch.
  - Done: `js/mp/lobby.js`. Title → Multiplayer → Host Co-op / Join Co-op / Duels (Host Duel / Join Duel) / Couch co-op. Lobby: room code with Copy, editable saved name, class switcher (locked saves keep their hero), level, cosmetics, ping, Ready; host settings (difficulty, Heat from camp, starting floor from checkpoints, friendly fire off); chat with Help! / Over here / Nice! / Wait; host Start once everyone is ready. Text boxes don't leak keys into the game; the lobby is a controller menu. Tested: join, class change, ready, chat both ways, version mismatch message, host leaving returns the client to the title.

- [x] **6. Online co-op: the core loop.** Host-authoritative simulation for 2–4 players with prediction, reconciliation and interpolation as described above. Hits, hitstop, screen shake and particles must still feel great for every player: predict your own attack animations and impact effects, confirm damage from the host. Each client has its own camera following its own hero, and arrows at the screen edge point to teammates who are off-screen. Test a full floor at 0 ms and at 150 ms with 2% packet loss, and fix anything that feels floaty, rubber-bandy or unfair.
  - Done: `js/mp/online.js`. Host runs the world; 20 Hz delta snapshots of every hero, foe, projectile, coin, pickup, hazard and arena object (plus sounds); tiles sent per floor and on change. Clients draw snapshots 100 ms behind with interpolation, predict their own hero (instant movement, attacks, local hit sparks and shake) and reconcile by replaying unacknowledged inputs. Remote inputs are applied exactly once, in order (held back during hitstop). Own camera per client, edge arrows for off-screen teammates, achievements earned by a remote hero go to that player. Tested floor 1 → floor 2, a full boss intro and the fight start, run end and back to the lobby, at 0 ms and at 150 ms / 2% loss (positions matched to the pixel; only small corrections, no snaps). Also fixed a crash: the floor-2 mini-boss arena added torches without a flicker phase, which threw while drawing.

- [x] **7. Co-op rules.** Make co-op feel designed, not just "more heroes":
  - **Downed, not dead:** at 0 HP a player is downed and bleeds out over ~20 s; teammates revive by holding Interact next to them (interrupted by damage). The run ends only when everyone is down. Downed players can spectate teammates.
  - **Scaling:** enemy and boss health, poise and elite chance scale with player count; bosses get extra attacks aimed at different players so nobody is ignored.
  - **Loot:** gold and XP go to everyone; chests drop one item per player; relics and weapon racks are "first to grab" with a short claim highlight; merchant stock is per player.
  - **Cards:** every player picks their own boon between floors, with a shared timer; show what teammates picked.
  - **Events and shrines:** the player who activates chooses; show the choice to all.
  - **Team synergies:** at least 6 new co-op-only cards/relics (e.g. "Reviving a teammate grants both of you a shield", "Your burn also heals allies standing in it", "Combo finishers mark enemies for bonus damage from teammates", "Perfect dodge near an ally gives them a free crit").
  - **Revisit every boss** (all five, plus mini-bosses and the hidden super-boss) for co-op: targeting, arena space, telegraphs readable with several heroes on screen.
  - Done: `js/mp/coop.js`. At 0 HP you're downed for 20 s (bleed-out ring and countdown); a teammate holds Down beside you for ~2 s to revive you at 35% (taking a hit resets it); the run ends when nobody is standing. Foe health +55%, poise +35% and elite chance +6% per extra hero. XP goes to everyone; chests roll one extra drop per extra hero; relics/weapons say who claimed them. Everyone picks their own boon at once on a 25 s timer (time-out takes the first card) and everyone sees the picks. Events: the opener chooses and everyone is told. 7 co-op-only cards (Shared Shield, Warm Embers, Mark for Death, Guardian Step, Rally, Blood Pact, Back to Back), never offered solo. Bosses re-target between heroes, mark who they're about to hit, and drop a telegraphed falling stone on a hero they aren't facing during big attacks. Fixed: each hero's alternate weapon now keeps its own swing stats in co-op. Limit: online guests can use weapon racks and swaps but merchants, shrines and events are opened by the host's heroes.

- [x] **8. Campaign progress in co-op.** Co-op runs use the full campaign: title, prologue (skippable by vote), all 5 floors, mini-bosses, secrets, merchant, events, Hollow, endings and credits, plus Boss Rush and Daily Run in co-op. Each player's local save records their own unlocks, endings seen, bestiary entries, achievements and shards earned during the run. Add co-op achievements (e.g. "Beat the Ember Warden in co-op", "Revive a teammate during a boss's phase 2", "Win a 4-player run").
  - Done: `js/mp/coopprog.js`. Co-op runs use the full campaign (floors, mini-bosses, secrets, merchant, events, Hollow, endings and credits play on every screen at the run's end). New lobby options: Run = Campaign / Boss Rush (if the host has unlocked it) / Daily floors (today's seed for the group; doesn't use anyone's solo daily attempt), and Prologue = play it with skip-by-vote (majority). Each player's own save records bestiary sightings and kill counts, lore pages, ember shards (a shard picked by anyone counts for everyone) and achievements. 6 co-op achievements: Shoulder to Shoulder, Not Today, Back on Your Feet, Embers Shared, Full Company, Fellowship. Tested: vote skip, goblin kill reaching the guest's bestiary, revive and floor-clear achievements, daily and rush starting with identical floors on both screens; solo smoke for all four classes clean.

- [x] **9. Duels: arenas and rules.** A PvP mode for **1v1** and **2v2** (online and local). 4 duel arenas based on the floors (Gatehouse yard, flooded Cellars, Ossuary chapel, Ember Vault bridge), each with a different layout and a light hazard that can be switched off. Rounds: first to 3 round wins (host can choose 1/3/5), short countdown, round-win slow-mo and banner, then a quick reset. Everyone gets the same fixed loadout per class, with no relics or permanent upgrades, so duels are fair. Optionally the host can turn on "Draft mode": each player picks 1 card from 3 between rounds.
  - Done: `js/mp/duel.js`. Title → Multiplayer → Duels (online) and a Couch duel button on the couch screen. Modes 1v1 (extra players watch), 2v2 and free-for-all. Four 30-tile arenas, each with a hazard that can be switched off: Gatehouse yard (falling rubble), Flooded cellars (sewage rises in the trench), Ossuary chapel (spirit-fire pillars), Ember Vault bridge (ember geysers); all hazards flash red first. First to 1/3/5, 3-second countdown, slow-motion round win with a banner, quick reset. Fixed loadout for everyone (tier-2 weapon, padded armour, one flask, no skills, relics, cards or upgrades); optional draft of 1 card from 3 between rounds. Each opponent is stood in for by an invisible foe that tracks them, so every attack, projectile, parry and perfect dodge works against players. Tested online and on the couch: hits both ways, round and match end, rematch, winner stays on with a spectator, back to the lobby.

- [x] **10. Duels: PvP combat balance.** Tune combat for player-vs-player using separate PvP numbers in `mpfeel.js` (never change PvE values): damage scale, hitstun and knockback limits, no infinite juggles or stunlocks (add a combo breaker or knockdown with brief invulnerability), parry and perfect dodge working against player attacks with the same white/red telegraph language, special cooldowns, and ranged-vs-melee fairness. Simulate many bot-vs-bot duels with `tools/bot.js` for every class matchup (including any 5th class) and write a "Duel balance report" at the bottom of this file. Aim for no matchup worse than 40/60.
  - Done: all PvP numbers live in `js/mp/mpfeel.js` (duelDmg 0.8, per-class damage and health, per-matchup damage, knockback cap 4.2, hitstun cap, 1.35× special cooldowns); PvE values untouched. Hits leave only ~0.15 s of invulnerability so combos land, but the 5th hit inside 70 frames is a Breakaway knockdown with 1 s of invulnerability (no infinite juggles). Parry and perfect dodge work against players (white wind-ups parryable; heavies and finishers are red and can't be parried; a parried melee attacker is staggered). Bot duels with `tools/duelbot.js`; see the Duel balance report below.

- [x] **11. Duels: flow and extras.** After a match: scoreboard (damage dealt, parries, perfect dodges, longest combo), Rematch and Back to Lobby buttons. Keep a local duel record per class and per opponent name, and add duel achievements. Spectators: extra players in a duel lobby watch and can join the next match ("winner stays on" option).
  - Done: match-end scoreboard (damage dealt, parries, perfect dodges, best combo, winner highlighted) with Rematch (everyone votes; shows n/needed) and Back to the lobby (or Back to camp on the couch). Each player's save keeps a duel record per class and per opponent name plus win streaks, shown under Records at camp. 5 duel achievements: First Blood Drawn, Untouchable, Read Like a Book, King of the Yard, Master of Arms. In 1v1 with 3–4 players the extras watch (camera on the fight) and rotate in; with Winner stays on, the winner keeps their place and the next in line replaces the loser. Tested with 3 players: spectator, winner stays on, rematch votes, records and achievements reaching each player's own save.

- [x] **12. Netcode for duels.** Duels need the tightest feel: add input delay settings (0–3 frames) and a **lag-compensated hit check** (the host checks hits against where the target was on the attacker's screen, within a capped window) so hits feel fair on both sides. Test at 0, 80 and 150 ms and write down what you saw.
  - Done: input delay 0–3 frames (lobby option, default 1) and lag-compensated hits. Every input frame a client sends carries the exact in-between snapshot moment its screen was showing; when the host runs that frame it rewinds the other heroes to that moment (capped at `MPF.lagCompMax`, 350 ms) before checking hits, so what you see is what you hit. An earlier version of this note was wrong (it was measured with the rewind cap raised, faster than real time, and with 0.02% loss instead of 2%). Retested at real 60 fps pacing with the shipped settings, which showed lag compensation failing beyond its cap because the host let each remote player's inputs pile up (about 8 frames, in co-op too). Fixed: the waiting inputs are drained to a one-frame cushion, and duels use 30 snapshots/s with a 66 ms display delay. Scripted Rogue chasing a moving Knight, input delay 1, swings that touched on the client's screen / hits that landed on the host (a swing can land more than once, so this compares totals, not swing by swing): 0 ms 14/20 (12/5 with lag comp off); 80 ms 27/30 over two runs (19/9 off); 150 ms + 2% loss 33/35 over two runs (10/4 off). No large prediction corrections in any run. Co-op at 150 ms + 2% loss: 19 small corrections and 0 large in 25 s, both screens ending on the same position. Input delay itself was only compared in the older, faster-than-real-time runs, so the default stays 1.

- [x] **13. Disconnects and rejoin.** If a client drops mid-run, their hero is safely removed (or AI-controlled as a hireling until they return); they can **rejoin the same room with the same code** and get their hero back with the same gear. Pausing in online co-op brings up a menu without freezing others. AFK players are carried along. Never lose a player's local progress because of a disconnect.
  - Done (`js/mp/rejoin.js`): when a player drops, the host keeps their hero (gear, level, cards, health) out of play. Each browser has a small random id in its own storage key (`deepdelve-netid`; the save and settings are never touched), so joining the same room code again hands back the same hero on the current floor. A client that loses the host goes to the title with its run progress saved, and the join screen opens with the code already filled in. Pausing online opens the menu while the world keeps running for everyone else (as before). Heroes with no input for 10 s are marked "away" and are teleported beside the nearest active hero whenever they fall more than a screen behind. Tested: Ranger at level 7 with weapon tier 3 and 40 HP dropped, rejoined with the same code, got the same hero back, moved, and changed floors in sync; an idle hero was carried to the host. Limit: duels don't take a returning player mid-match (they can join after it).

- [x] **14. Touch, controller and Chromebook pass.** All multiplayer menus, the lobby, chat, revive prompts and duels must work fully with touch (Chromebook/tablet) and controllers. Test one window with touch emulation as a client. Make sure performance stays at 60 fps with 4 players, bosses and full effects on a mid-range laptop.
  - Done (`js/mp/access.js`). Fixed: players who joined online never got the on-screen touch buttons; the host's lobby redraw wiped a half-typed name and would close a tablet's keyboard; controllers couldn't enter a room code (there are letter buttons now) or back out of the join screen with B; the duel scoreboard wasn't a controller menu. Tested with simulated input on a joined client: stick movement, attack button, reviving the host by pulling the stick down, typing a code with a controller. Not tested on a real tablet, Chromebook or physical controller. Performance at real 60 fps pacing on this PC, floor 4, about 20 enemies: 4 heroes average 2.6-3.1 ms per frame (95% under 6 ms, worst 14.5 ms, 0 of 800 frames over 16.7 ms) against 1.6 ms for one hero. That was couch co-op with no boss in the scene, and no mid-range laptop was available to measure.

- [x] **15. How-to-play and polish.** A Multiplayer page in the title screen's How to Play: hosting, sharing the code, what to do if connecting fails, controls for couch co-op, and duel rules. Add sounds and effects for players joining or leaving, being downed, reviving and winning rounds. Check every new screen at 1280×720 and full-screen.
  - Done (`js/mp/howto.js`): Multiplayer > How to play, with four short tabs (Online, Couch, Duels, Can't connect?). New sounds for joining, leaving, falling, reviving and winning a round, confirmed to fire on the host and on joined players (not listened to: no speakers here), plus a burst of light around round winners. Looked at the Multiplayer menu, help page, join screen, duel lobby, duel and scoreboard at 1280x720, and fixed the player-colour stripe covering HUD text. Full-screen and the co-op lobby, boon pick and couch join screens were not looked at again in this pass.

- [x] **16. Release.** Rebuild `release/` and `release/deepdelve.zip` with the multiplayer version (include `js/vendor/`), bump the version to v2.0 on the title screen, and write proper multiplayer patch notes in `WHATS_NEW.md`. Confirm the release zip works when opened as a local file **and** when served from a web address, since itch.io serves it from the web.
  - Done: v2.0 on the title screen and in the room version check, v2.0 patch notes at the top of `WHATS_NEW.md`, `release/` and `release/deepdelve.zip` rebuilt with `js/vendor/`. Served from a local web address: all four heroes ran floors 1-4 by script with no errors, and hosting got a room code from the real PeerJS service. Opened as a local file in Chrome: title, hosting and a solo run all worked with no errors. Not tested on itch.io itself. The claude.ai copy can't do online play, because claude.ai blocks WebSocket and WebRTC; the game says so if you try. Couch co-op isn't affected.

---

## Final step
When you stop, write a summary at the bottom of this file: everything added, anything marked `- [!]` and why, known limitations (for example networks that block peer-to-peer), and a **"Try this first"** list for testing with a friend: how to host, share the code, join, and the 5 best things to try together.

---

## Multiplayer design

### How the game works today
- **Loop.** `main.js` runs a fixed 60 Hz `tick()` from `requestAnimationFrame` with an accumulator, then `render(alpha)` and `hud()`. `tick()` reads input (`pollPad`, the `pressed` edge set and `held` map from `core.js`), turns presses into short buffers on the hero (`pl.jb`, `pl.ab`, ...), then simulates: `updatePlayer()`, hazards, every enemy near the hero (`updEnemy`), projectiles, coins and pickups (`updProj`, `updCoins`), particles, and finally the camera.
- **Modules wrap functions.** About 60 files add behaviour by wrapping globals (`{const _t=tick;tick=function(){...}}`). Twenty wrap `tick`, five wrap `updatePlayer`, many wrap `damageEnemy`, `killEnemy`, `hurtPlayer`, `genLevel`, `startRun`, `endRun`, `render`, `hud`. Load order decides who is outermost.
- **Entities.** World state is a set of top-level `let` globals in `state.js`: `pl` (the hero), `enemies`, `proj`, `coins`, `pickups`, `chests`, `door`, `boss`, tiles `tl/gnd/ceil`, plus module globals (`ARN` arena, `MER` merchant, `RACK`, `EVS`, `MINI`, hazards, allies, Hollow state). Enemies have a numeric `id`; nothing else does.
- **The single hero.** `pl` is read about 830 times across 58 files. Enemies aim at `pl`, `hurtPlayer` hurts `pl`, coins fly to `pl`, `damageEnemy` reads `pl.st` for the attacker's bonuses, kills credit `pl`.
- **RNG.** `Math.random` everywhere (about 600 call sites). Level art uses a position hash `hr(x,y,seedL)`. The Daily Run swaps `Math.random` for a seeded `mulberry32` inside `seeded(tag,fn)` while a floor is generated.
- **Camera and render.** One camera follows `pl` (with look-ahead, boss framing). `render()` draws chunks, enemies, then the hero, then lighting (a light hole around the hero), particles and UI. The HUD is DOM (`#hud`) bound to `pl`.
- **Saves.** `save` (per slot, `deepdelve4-save`), `SET` settings (`deepdelve-settings`). Runs write XP, gold, shards and achievements back to `save` as they happen.

### The split
**1. Many heroes, one `pl` at a time.** Rewriting 830 references is not safe, so `pl` becomes *the hero currently being simulated or drawn*. `PLAYERS` holds 1-4 hero objects (single-player: none, and nothing changes). Each hero has its own `inp` (`held` map and `pressed` set), colour, name and slot index.
- The outermost `updatePlayer` wrapper runs the whole wrapped chain once per hero, with `pl` set to that hero and the global `held` swapped for that hero's input. Everything modules add to `updatePlayer` (status effects, defence, kit, cards, sound) therefore works per hero for free.
- The outermost `updEnemy` wrapper sets `pl` to the enemy's target (nearest living hero, sticky for `MPF.targetSwitch` frames, bosses split attacks between heroes). Enemy hits, boss attacks and status effects land on that hero.
- Places that test "is the hero touching X" with no wrapper of their own (enemy projectiles, coins, pickups, hazards, the door) loop over every hero with `eachP()`. In single-player `eachP` is just the one hero.
- Modules that act inside `tick` wrappers (merchant, events, racks, secrets, relic pickups, Hollow, hirelings) are run with a **rotating focus**: each tick one hero is `pl` and the global `pressed`/`held` are that hero's own. Interaction presses stay queued in the hero's `pressed` set until their turn, so with 4 players an interact press waits at most 3 frames.
- `damageEnemy`/`killEnemy` credit whoever is `pl` at that moment: the attacking hero during `updatePlayer`, or the owner of a projectile (projectiles are tagged with `pid` when spawned).
- Render draws every hero in the hero pass (same code path, `pl` swapped), and gives each hero a light hole.

**2. Host-authoritative networking.** The host runs the full simulation above. Clients do **not** simulate the world:
- **Level.** When a floor starts the host sends the static level (size, tiles, ground and ceiling arrays, `seedL`, torches, platforms, banners, decor) once on the reliable channel. Level art is drawn from that plus the position hash, so it matches exactly.
- **Snapshots** (~20/s, unreliable channel) carry every hero, enemy, projectile, coin, pickup, chest, hazard and module object the renderer needs, each under a stable network ID. They are delta-compressed per object (only changed fields; a keyframe every `MPF.keyframeEvery`). Objects are serialized generically (own fields that are numbers, strings, booleans or short arrays), so module-added fields replicate without per-module code. References to other objects become IDs.
- **Inputs.** Clients send their held keys, presses and aim every frame, batched, with sequence numbers and the last 8 inputs repeated for loss.
- **Prediction.** The client runs its own hero's `updatePlayer` locally against the level tiles (movement, jumps, rolls, attack animations and swing effects play at once). Enemy damage is not applied locally; the host confirms it and the hit numbers, kills and drops arrive in the snapshot. On each snapshot the client resets its hero to the host's state at the last acknowledged input and replays the unacknowledged inputs with effects muted. Small errors blend, large ones snap.
- **Interpolation.** Everything else is drawn `MPF.interpDelay` ms behind the newest snapshot, interpolated between the two snapshots around that time.
- **Events.** Sounds, toasts, cards, events, shop purchases, level-ups and achievements travel as reliable events addressed to the player they belong to, and are applied to that player's own local save.

**3. Determinism where it matters.** Clients don't simulate the world, so the game doesn't need lock-step determinism. Floors are generated inside a **run seed** (`RUNSEED`, `js/net/ids.js`): every module's level generation runs under one seeded generator, so a floor can be regenerated exactly (rejoin, debugging) and the Daily Run is the same keep in co-op. Network IDs come from `nidOf()`: enemies keep their `id`, other objects get one the first time the host sees them.

**4. Input → simulate → render.** Input is read into per-hero input objects (keyboard and touch → player 1, controllers → players 2-4, network packets → remote heroes). Simulation only reads those objects. Rendering only reads state, and works the same from live state (host, local) or from interpolated snapshots (client).

**5. Saves.** Each computer keeps its own `save`. A client's hero is built from the client's save and sent to the host in the lobby (class, levels, skills, gear, cosmetics). The host never writes anyone else's save. XP, shards, unlocks and achievements earned online arrive as events and are written by each player's own game.

**6. Tools.** `?ns=<name>` gives a window its own storage, so several windows can be different players on one computer. `tools/mptest.html` shows host and clients side by side. F9 (test builds only) opens the net panel: ping, snapshot rate, bandwidth, corrections, and fake latency, jitter and loss sliders.

## Duel balance report

Made with `tools/duelbot.js` (scripted bots in couch duels, first to 1, sides swapped every match, the four arenas in turn, hazards off). The bots walk to their class's range, tap combos and sometimes charge a heavy, roll out of telegraphed swings and incoming shots about half the time, parry sometimes (Knight), use specials in range, jump steps and ledges, and drink below 35% health.

**What I found and fixed along the way**
- With equal numbers, melee crushed ranged in these small arenas: Knight beat Ranger 100% of the time, and the Pyromancer won only 19% of all its duels.
- The harness first had a side bias (player 1's bot forgot its timers every frame, so mirrors went 0/8 or 8/8). Fixed before any of the numbers below.
- Class-wide damage and health multipliers alone can't fix rock-paper-scissors matchups (Ranger beat Pyromancer while losing to Rogue), so there is also a small per-matchup damage table (`duelVs`).

**Final numbers** (win % for the first class; 120 duels per pair, 60 for mirrors and Pyromancer–Rogue; about ±5% noise)

| Matchup | Win % | Average round |
|---|---|---|
| Knight v Ranger | 58 / 42 | 46 s |
| Knight v Pyromancer | 59 / 41 | 36 s |
| Knight v Rogue | 53 / 47 | 21 s |
| Ranger v Pyromancer | 53 / 47 | 21 s |
| Ranger v Rogue | 41 / 59 | 58 s |
| Pyromancer v Rogue | 43 / 57 | 25 s |
| Mirrors (Knight, Ranger, Pyro, Rogue) | 57, 50, 52, 45 | 19–30 s |

No matchup is worse than 40/60. The tuning:

- **Damage per class:** Knight 0.757, Ranger 1.427, Pyromancer 1.358, Rogue 0.899.
- **Health per class:** Knight 0.895, Ranger 1.154, Pyromancer 1.13, Rogue 0.958.
- **Matchup damage:** these are in `duelVs` in `mpfeel.js`. The biggest are Pyromancer hitting a Ranger (×1.52) and Ranger hitting a Pyromancer (×0.66).

**Limits:** bots aren't people. Real players kite, bait parries and use platforms far better, so treat this as a starting point and retune `duelVs` from what real duels feel like. There is no 5th class, so there was nothing more to simulate.

## Final summary (v2.0)

**Change after release:** couch co-op (task 3) was removed at Colin's request. Its place at camp is now a Multiplayer button. Earlier notes that mention couch play are history.

**Added:** online co-op and duels with room codes, revives, shared XP and per-player boons, co-op campaign, Boss Rush and Daily floors, four duel arenas with PvP balance, scoreboards, records and spectators, rejoining, touch and controller support, a how-to-play page, sounds, and a test page (`tools/mptest.html`) with fake lag.

**Skipped or rolled back ([!]):** none.

**Known limits**
- Online play can't work on claude.ai. Use itch.io or a downloaded copy.
- Everything online was tested with several windows on one PC. Two different computers on different networks have not been tried.
- There is no relay server, so some school, work and mobile networks will refuse to connect.
- The host runs the game. If the host leaves or closes the tab, the run ends for everyone, and a host whose tab is hidden may stall the game.
- A player who drops out of a duel can't return until the match is over.
- Duel balance comes from scripted bots, not people. Several matchups sit close to the 40/60 limit (41/59 at worst, with about 5% noise).
- Touch and controllers were tested with simulated input, and performance on this PC only.

**Try this first**
1. Host a co-op game and have a friend join from another computer, ideally on different Wi-Fi.
2. Get knocked down and have them revive you.
3. Beat a floor boss together and pick boons.
4. Have your friend close the tab mid-run, then join the same code again.
5. Play a first-to-3 duel with each class. Tell-tale signs of bad balance: one class always winning.
6. Play online with a real controller.
7. Join from a Chromebook or tablet with touch.
8. Listen to the join, down, revive and round-win sounds.
