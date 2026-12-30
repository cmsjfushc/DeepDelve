# Deepdelve work log

What was done, newest first, in plain words. One entry per update: what changed, whether it is live, and anything
left open. `CLAUDE.md` holds the standing rules; this file holds the story. Player-facing patch notes are in
`source/WHATS_NEW.md`.

## Open
- Not tested by real people yet: the backup route on a real school network, an online game between two homes (the fix for a friend in Canada is live), a real
  PS5 controller, the game on a real Xbox, and the Abyss (floors 17-46) played through by hand.
- A player once saw the shop and cursed chests floating; couldn't be reproduced. Ask for a screenshot if it returns.

## 2026-12-30 v6.7: the rest of Davis's list
- Boss weaknesses, ward boons, wider hit boxes, themed spikes, swing styles, Huntress/Necromancer specials, camp cards, signature attacks every second time, blasts stop at walls, copy of a cloud-replaced save, old King Aldric geyser drawing error.
- Checked by script; nobody has played it by hand. Watch: balance (weaknesses x1.4/x0.6, more signatures).
- Open: "no weapons to buy in camp" and a stuck key label not reproduced (ask Davis); bosses have no new bodies or new attacks of their own. No replies or announcement sent.

## 2026-12-30 v6.6: Davis's second report
- "Save and leave" now moves the run's gold and shards to camp (the continued run starts with 0; `pl.banked` keeps the score). Necromancer held soul fire is not "ranged", so no boss guard.
- Open: "no weapons to buy, the villagers are gone" not reproduced (ask Davis what they see). Staff damage equals the Pyromancer's on a dummy, so only the guard was changed. Bosses sharing attacks: not done.

## 2026-12-29 v6.5: leaderboard up to 500 million (live once pushed)
- The user asked. Server (`submit_score`, `submit_weekly`, migration `leaderboard_cap_500_million`) and game limits raised; every device sends its best once more. Anyone can now fake up to 500M; bad entries can be deleted on request.

## 2026-12-28 v6.4: Davis Cook's report (live once pushed)
- Fixed: screen going white on boss deaths, weapons hard to see on the floor, chests now sometimes hold a boon, lore pages after all found, snowman "sellsword" message, swinging blade in the secret boss hall. Per-player suggestion limit removed on the server (user asked).
- Open: "161 mil" score not on the board (server refuses that size; no gold bug found, ask for a screenshot); key labels follow rebinding in tests (ask which message is stuck); boss hit boxes (ask which boss). Their ideas are not done.

## 2026-12-24 v6.3: leaderboard misses game wins (live once pushed)
- The user's friend beat the game on Damned and it did not show. No floor 50 win was on the board.
- Fixed: the server refused very high scores and the game dropped them; wins worth fewer points than an older run were invisible. New column `beat`; cap raised by 3,000,000; every device sends its best once more.
- Database changed live (migration `leaderboard_beat_mark_and_higher_cap`, `tools/global-scores.sql`). Open: ask the friend's name and check their entry after they reopen the game.

## 2026-12-24 v6.2: every boss has its own music (live once pushed)
- The user asked for it. 55 pieces in `js/bossmusic.js`: all floor bosses, mini-bosses, Santa and the secret boss; the last boss keeps its own.
- Checked by script (each renders, switches in and out of real fights). Nobody has listened to them yet; loudness and taste may need tuning.

## 2026-12-24 v6.1: ten agents, a longer update (live once pushed)
- The user asked for a decent long update with 10 agents and went to bed. No new player reports, so it came from leftover ideas and bug hunting.
- Combat: hits stop at one-tile walls; Roar staggers ogres; riposte and backstab clearer. Bosses: flying bosses drop when staggered; Black Sun tougher, hides less; Hollow God music; own Bestiary tips; Watch the ending.
- Floors: two secret rooms from floor 6. Boons: curses now stay; tapped Shortbow and Sling weaker; boost chips. Gate: banshees can't step through it.
- New players: no early pit on the first run, gate tip, fewer camp tabs for two runs. Devices: controller letters, move stick either side, fixes for phone screens.
- Online: co-op floor no longer stuck if the host is down at the boss kill; guests get boss speech, checkpoints and real results.
- Checked by script (solo, phone size, two players); nobody has played it by hand. Balance changes to watch: curses, Shortbow/Sling, Black Sun, extra secrets.
- Open: two devices with different cloud saves overwrite one without asking (idea: keep a backup); explosions still splash through walls; no announcement posted.

## 2026-12-24 v6.0: no running past everything to the boss (live once pushed)
- The user asked for it. The boss gate is shut from the start of each floor and opens once 60% of its foes are dead (6 to 9 foes early, 24 on floor 50). `js/seal.js`.
- The count shows in the HUD and on the gate; after reaching the gate, an arrow points to the nearest foe. Works in co-op, daily and weekly runs, and saved runs.
- Tune with `SEALPART` if players find it too much or too little.

## 2026-12-23 v5.9: smarter deep foes, nine new scenes, recruits, handy fixes (live once pushed)
- No new player reports were waiting; the user picked all four themes offered.
- `js/foes3.js`: all 17 common foes past floor 16 have one more trick (waves, second swoops, a pack howl...), the floor's colours and a mark. The Bestiary says what each does.
- Floors 17, 23, 28, 29, 33, 35, 40, 45 and 46 have scenes of their own (`SCN` in deepart.js). Every deep floor now has its own backdrop.
- `js/handy.js`: recruit portraits and Let go; player 2 sees and rallies fallen recruits; Undo reset for 7 days; a small Saved note; Low graphics turns on for the next visit when the game is slow; take back skills for gold in camp.
- Checked by script on desktop, phone size and two-player. Not played by hand: watch for reports that deep foes are too hard.

## 2026-12-23 v5.8: slower run and sprint
- The user found both too fast. Run 10% slower, sprint 1.3 times the run (was 1.9) and later to start, top run speed capped at 2.4 so boots and boons can't stack past it. Duels unchanged. Numbers: `runX`, `runMax`, `sprint` in feel.js.

## 2026-12-23 v5.7: announcement banners really close
- Third report of this. Real cause: the banner's own `display:flex` beat the `hidden` attribute, so Close marked it hidden while it stayed on screen until a reload. Earlier tests read `el.hidden` and passed. Closing now removes it from the page.
- Only the newest announcement shows, and closing it closes older ones. The closing tap can't press a button underneath.
- Lesson: test what can be seen (computed display, element at that point), not the flag.

## 2026-12-23 v5.6: fewer, harder foes; sprint; boons you choose
- `js/heavies.js`: floors keep about half their foes, at most about 40 (floor 50 had 136). Each has about twice the health, hits 40-50% harder and attacks sooner, and pays the gold and experience of the ones removed. Floors 1-2 change little.
- Sprint (`p.spr` in player.js): keep running and speed nearly doubles. A swing, a blow or a boss fight ends it; a step only slows it. Off in duels.
- `js/boonkit.js`: choose which 10 kept boons come along (`save.keepSel`, through `keepList`), a "Fits your ... boons" line on offers, how many of 15 you carry, a Drop button on the pause screen (now in online co-op too), and four shard upgrades up to level 20 from floor 11 on.
- A run saved in v5.5 continues at the start of its floor, because floors now hold fewer foes.
- Difficulty was set from numbers and scripts, not from people playing: watch for reports that it is too hard.

## 2026-12-23 v5.5: thirty agents went over the whole game (live once pushed)
- One agent per area (heroes, foes, bosses, floors, traps, boons, Forge, Web, co-op, duels, phones, menus, HUD, controllers, sound, saves, speed, balance, wording and more). Every change was read, merged by hand and tested before release.
- Bugs: floor 11's boss could vanish and lock the run; Continue sometimes rebuilt a different floor; the Prepared upgrade slowly pushed out kept Legendary boons; saves of the four newer heroes threw errors at start; guests missed camp upgrades when a run started below floor 1; mashing attack could pick a boon; holy ground healed the enemy in duels.
- New in the code: `js/fixes5.js` (XP beside recruits), `SCN` scenery in deepart.js, `ownSave`/`gearUp` online, `cardFits`, `ABYFIT` (boss-suited boons), `pickHush` (boon screens ignore early presses), `wound` (armour stops at most 75% of a blow), `nf` (commas in numbers), `DUELDUD` boon filter for duels.
- Players may find it harder: armour is capped, and the Ranger and Pyromancer take real damage on deep floors. Balance and duels were tuned with bots.
- During testing, one script probably reached the real online relay (7 joins to a made-up room, no player data, no database writes). The test kit now blocks outside hosts.
- Not tested: real phones, Safari, a real controller, two homes, more than two players, and nobody has listened to the new sound mix.
- Ideas from the agents: four were taken up in v5.6; a colour-blind option was turned down by the user. The rest wait for the user's OK.

## 2026-12-23 v5.4: a signature attack for each of the 34 deep bosses (live once pushed)
- Every boss on floors 17-50 has one attack no other boss uses, with its own way to beat it (`js/bosssig.js`). It comes every third attack; its name shows over the boss, and the first time in a fight a line says how to beat it. The Bestiary tips list it too.
- The Forgemother no longer has the same attack list as the Cantor Engine.
- Checked by script: all 34 in both phases, a bot that follows each hint against one that stands still, pictures of all 34, and seven of them in a two-player game. Not played by hand; damage and how often they come are not tuned by play. The Hollow Twin's second phase (two echoes) still caught the bot about once per attack.

## 2026-12-23 v5.3: Necromancer chooses which boss soul to keep (live once pushed)
- Killing a second, different boss as the Necromancer now opens a "Choose a soul" screen: take the new soul or keep the one you hold, each card showing the boss's moves. Solo only; online and duels still take the new one. `js/necro2.js`.

## 2026-12-23 v5.2: player reports and a ninth hero, the Beast Tamer (live once pushed)
- New hero, the Beast Tamer (`js/heroes4.js`, class `tamer`): knight-style whip fighter with a tamed beast (wolf free; hawk 300, boar 500, bear 700 gold at camp or tamed after the first boss each run), Bond meter and frenzy, Call of the Wild special, own Endless Web. Beast is off in online and duel games. Database `submit_score` and `submit_weekly` now accept `tamer` (migrations `submit_score_allow_tamer`, `submit_weekly_allow_tamer`).
- Combat: falling while attacking no longer hovers or slows you (air attack fall cap and swing pop removed); Whirlwind opens chests and cracked walls; mage bolts reach about 27% less. Roll-on-cooldown could not be reproduced; the high jump at run start is only explained if it was a checkpoint start on a low-gravity floor (a rule notice now shows); the hit-freeze setting already existed (Settings: Off, Low, Full).
- Floors: events keep clear of chests and each other (overlaps 48 of 222 to 0); Bone Market redone as a bone-stall market (fewer spikes, hooks and cleavers); Glass Sea secret rooms in glass; Sunken Crypt swimming, water jets instead of fire, drowning 6%; wind gusts push you; Tideglass hitbox covers its body.
- Progression: 15 boon cap with a drop-or-skip screen (solo; online drops the oldest); bosses much tougher (x1.35 health floors 6-16, x1.5-1.83 floors 17-50, more damage, 5% per boon), foes grow with depth, Damned harder; Treasure Map pays exactly 1.8x; leaderboard client accepts scores up to 99,999,999 and keeps your own row.
- Art: new greatsword, Sword and Shield ground icon, snowy Santa arena and a more detailed Santa, the pinned man gets up and walks off, bigger Gardener, Glass Monk and Last Step, lighter Ember Heart plates, a real quill for the Scribe.
- Checked by script on all nine heroes and 17 floors; not played by hand. Boss difficulty not tuned by play.
- Left open: the sea boss trident lag could not be reproduced (ask a player for the floor); hooks and cleavers reuse the icicle trigger (they fall when you stand under them); hawk wing art is simple; whip arcs use sword colours; "won but shows floor 29" likely the database keeping the highest-scoring run.

## 2026-12-23 v5.1: every boss on floors 17-50 has its own body (live once pushed)
- The 34 re-skinned Abyss bosses are redrawn from scratch in `js/bossart.js` (after `deepart.js`): a widow of mist, a walking apple tree, a huntsman with three hounds, a glass wave, a brass organ, a bell, a star-eating leviathan, a pocket watch, a sand-worm, a jellyfish, a cracked white mask and more. Each has idle motion, a wind-up and strike pose from its move state, and a phase-2 glow. Stats, moves and hitboxes are unchanged.
- Checked: all 34 ran ~900 ticks with no errors, contact sheet shows no two alike. Not played by hand.
- Left open: Gardener, Glass Monk and Last Step look small; Ember Heart's shell plates look heavy; the Scribe's quill looks a bit like a fern; some bodies draw wider than their hitbox. The old `DA` plans in `deepart.js` are unused for these 34.

## 2026-12-23 v5.0: six bug-hunt agents, eleven fixes (live once pushed)
- Menus: title buttons 44px on phones, screen headings no longer squeezed, touch-controls Settings row wraps on narrow phones.
- Progress: four web keystones' flask effects work (the stat started undefined), boon offers use the designed rarity (about 6% legendary, never two), the Peddler no longer sells a boon or relic you own, the Whispering Well checks you have 25 gold.
- Saves: a saved run survives Daily, Weekly, Training, duels and co-op; the Phoenix Heart and Phoenix Feather flags are saved with the run.
- Necromancer: kills from the last run no longer rise in the next one.
- Bosses: a boss with a repeated move can't pick "undefined" and stand still (Thunder Prince, Great Worm); flying Abyss bosses now chase you (11 of them barely moved).
- Weekly board: the database and game now accept floors up to 50, up to 20000 kills and the wider score room (they were capped at floor 16, so deep runs were silently refused). Migration `submit_weekly_allow_deep_runs`; `tools/weekly-scores.sql` updated.
- Floors 1-50 scanned (walls, reachability, live play): nothing found.
- Left open: Treasure Map pays far more than 1.8x with stacked gold bonuses; some Peddler buys don't count toward spending; base boss health dips at floor 11; hired allies once strayed 400 px on floor 1 (not reproduced); cloud Reset while offline is undone at next sync.

## 2026-12-23 v4.9: risen servants move, risen bosses fight with their own moves (live once pushed)
- Necromancer servants now animate: they lean back in a wind-up and swing forward, the archers draw and loose, they bob when walking, breathe when idle, squash on landing, flinch when hurt and topple when they fall. The risen boss uses the boss's own wind-up poses.
- A risen boss (H after a boss dies) now uses up to three of that boss's moves (slam, cleave, charge, leap, bolt fan, soul nova, rain of fire), taken from the Abyss boss's own move list, or from its body type for the first fifteen bosses. Each has a visible wind-up and its name floats above it. `js/necro2.js`.
- Checked by script on three bosses (all moves fired, foes took damage, no errors) and by screenshot; not played by hand.

## 2026-12-18 v4.8: re-send every player's best score once (live once pushed)
- The database now has no deeper record than floor 15: runs past it were refused by the old score cap (fixed in the database), and the game treated a refused score as delivered (`ok=a!=='busy'`), so it never tried again. Each device now queues its best score once more (`LB.rs`) so floors past 14 appear after players open the game.

## 2026-12-18 leaderboard fix (database only, live now)
- Players said the leaderboard wasn't updating. The database was taking scores (13 updates today), but `submit_score` refused any run with more than 3,000 kills or whose score was more than 20,000 over floors x 1,000 + kills x 15. A score adds the gold you carry, so long 50-floor runs with lots of gold were refused ('invalid') and never reached the board; the game kept retrying forever. Now kills up to 20,000 and 200,000 of room (migration `submit_score_allow_long_runs`; `tools/global-scores.sql` matches). Already-stuck scores go up the next time a player opens the game (the game keeps them due).
- Not known for sure that this was the player's case: I couldn't see their score. If a board still looks stale, ask for the hero, floor and what the screen shows.

## 2026-12-18 v4.7: Necromancer servants fight like their foes (live once pushed)
- Cause: an ally's attack is chosen by its kind (`sell` swings, `bow` shoots, anything else throws fire), and servants had kind `skel`, so every one threw fireballs. Now melee foes become `sell` (sword swings) and foes that shoot become `bow` (arrows); the risen boss swings. Test: a rat, goblin and skeleton servant became sell, sell, bow, and only arrows were fired.

## 2026-12-18 v4.6: announcement banner closes more ways (live once pushed)
- A press or tap anywhere on the banner, the Close button, Enter on it, or Escape now closes it; it sits above everything (z-index 9999) and closes itself after 15 seconds. I could not reproduce a banner that wouldn't close (the live site closed fine on desktop, phone and touch laptop), so this is a safety net; if it still sticks, ask which device and which screen it was on.

## 2026-12-18 v4.5: gold stacks (live once pushed)
- Coins that settle near each other now pile into one bigger coin (same gold), every few ticks. A drop is at most 6 coins (4 from floor 17), and a floor holds at most 30. A test of 8,000 gold dropped on floor 30 left 10 coins on the floor and no gold lost.

## 2026-12-18 v4.4: the Necromancer's dead rise as themselves (live once pushed)
- A foe the Necromancer kills now rises as that foe: its own body (scaled to servant size, green soul-glow), health and damage scaled from the foe's own stats, and bow-foes shoot. Soul Nova calls servants shaped like recent kills (`js/necro2.js`).
- Killing a boss takes its soul. H (R3 on a pad, the Raise button on touch, hotbar slot 4) raises it as a risen mini-boss: about 300 health plus 40 a floor, 2.4 times servant damage, 28 seconds, then a 90 second wait. It doesn't count toward the three-servant cap. The soul stays until the next boss replaces it.
- Tested by script (raised types and stats, boss soul, cooldown, no second boss at once, drawing); not played by hand, so balance is a first guess.

## 2026-12-18 v4.3: lag, news popup, flask bar, Sword and Shield picture (live once pushed)
- Gold lag: a drop is now at most 10 coins that each carry a value (`c.v`), and at most 60 coins exist on a floor (extra value merges into existing coins). Same gold, far fewer things to update and draw. Coins are drawn flat (no gradient per coin).
- Slow computers: the game loop runs at most 4 steps per frame (slow motion instead of a spiral of catch-up steps); a Settings switch "Low graphics" renders at 960x540 instead of 1440x810 (`K` in core.js, read from `deepdelve-gfx`, takes effect next time the game opens); if the game stays slow for several seconds a toast points to it. Not measured on a real Chromebook: headless Chromium has no GPU, so frame timings here weren't meaningful.
- News popup: Close now also works on pointer-down and keyboard, and the banner closes itself after 30 seconds. I could not reproduce the stuck popup (Close worked in tests at 1366 and 1100 wide), so the cause may have been lag.
- Flask bar: with more than 8 flasks it shows one flask and a count; flasks no longer shrink.
- Sword and Shield has a ground/rack/menu picture.

## 2026-12-18 v4.2: five more player reports (live once pushed)
- Treasure Map now pays back 1.8 times its price (it paid 18 gold for a 40+ gold ware).
- Drowning: it was meant to hit every 40 ticks but the hurt-flash immunity (60 ticks) swallowed most hits, so it really hit about every 80. Now 4% of max health every 10 ticks, ignoring that immunity (about 20% of max health per 2 seconds under water).
- Santa's arms have round shoulders and bent sleeves, so they sit on the coat; a far arm was added.
- A swing, spin or special can no longer carry you over the line that wakes a boss (`js/fixes4.js`): only walking or rolling wakes it.
- Holy Storm's Consecrated Ground lands on the floor below even when cast in the air (`zGround` in `js/heroes3.js`).
- "Amulet boss ... spawn by swings" was read as the boss waking when a swing's lunge crossed the trigger line; ask the player if it was something else.

## 2026-12-18 v4.1: player-report fixes (live once pushed)
- Foes no longer fly across the screen: a crowd's push-apart was adding speed every tick with no limit (found by watching foe speed on a crowded floor); it's now gentle and capped (`sepPush` in `js/groups.js`).
- Swinging blades: a blade is only kept if nothing solid touches its whole arc, checked after the floor is built (`bladeFree` in `js/hazards.js`, pruned in `js/fixes4.js`, also used by trap rooms). Fixes the roof blocking dodges and blades cutting through walls. 42 blades over 9 floors, none touching stone.
- Every Peddler ware has a picture now (`js/fixes4.js`); Santa and the snowman ally are redrawn with curves, shading and outlines.
- The 4th hotbar slot says Rally and only lights up beside a banner.
- Replying to the follow-up on the teleport report is still open (needs the user's wording).

## 2026-12-18 v4.0: recruits are hired at camp, trained and promoted (live once pushed)
- No more hiring in a run (H only rallies a fallen recruit at their banner; the Peddler's Sellsword's Contract is gone; a rescued captive in the Hollow still joins as a guest).
- New Barracks tab in camp (`js/company.js`): hire up to 6 recruits (price rises 120 to 1,800 gold), bring 2 on a run, train them with gold, and they gain 70% of your xp so they level with you, never past your highest hero level. At level 5 choose a class: Sellsword (Guardian, Berserker, Captain), Bowman (Sharpshooter, Skirmisher, Warden), Hedge-witch (Pyromancer, Cleric, Arcanist). Classes change health, damage, attack speed, healing, piercing arrows, damage taken and a buff to you. Recruits live in `save.crew`, the squad in `save.crewSel`.
- The old camp-folk Hirelings picker is hidden. Camp tabs no longer wrap on phones.
- Open: the prices, the 8% per level and the class numbers are a first guess. Existing saves start with an empty barracks.

## 2026-12-18 v3.9: your company, hirelings that feel like allies (live once pushed)
- New `js/company.js` (+ small edits in allies.js, mobile.js, gamepad.js): hirelings have names, voices (speech bubbles for arriving, kills, you hurt, a boss waking, new floors), ranks (Recruit, Soldier, Veteran, Champion: +20% health, +12% hit strength each, earned from foes that fall near them and floors survived) and now grow with the floors.
- Orders on Y (L3 on a pad, Orders on touch): Follow, Hold, Charge.
- A fallen recruit leaves a banner; H beside it rallies them for about half the price with their name and rank.
- Company list with names, rank and health in the top right.
- Open: the speech lines and rank numbers are a first guess; ask players how it feels. Not tested with a real controller or on a phone by hand.

## 2026-12-18 v3.8: each hero's web is built around how they play (live once pushed)
- `js/web.js`: every hero has a sixth theme about their own mechanic (Knight Riposte parry, Ranger Barrage pierce and arrows, Pyro Conflagration blasts, Rogue Backstab, Caveman Rage, Paladin Faith and Smite, Huntress Mark and Snares, Necromancer Legion skeletons). Repeating signature skills add up with fading returns (`SIG`), so they keep helping but never break the game.
- The old signature skills come back as unlocks (`UNL`: Second Wind, Cleave, Cyclone, Venom Tips, Blink, Phoenix, Flurry, Vanish, Choking Smoke, Ground Shaker, Sanctuary, Dread and more), one offered at a time on steps 5, 15, 25...
- Special-move wording uses the hero's own special's name.
- Tested: all eight heroes, 150 picks each, no NaN or errors.

## 2026-12-18 v3.7: the Endless Web is the skill tree, one per hero (live once pushed)
- The old skill branches are gone from the screen. Their effects are removed and every point spent in them was refunded once (`webMig`, flag `wbm` in the hero's ranks; also runs on cloud-synced saves when the tree opens).
- Each hero has its own web in `WEBC` (js/web.js): five themes with their own stats and bonuses, their own name words and four keystones of their own, plus four keystones all heroes share. Each step offers three different themes.
- Open: some class signature skills from the old tree (for example the Ranger's pierce, the Necromancer's rot) are no longer buyable. Ask players if they miss them.

## 2026-12-18 v3.6: the Endless Web, a skill tree that never ends (live once pushed)
- New `js/web.js`: under the normal skills every hero gets a Web. Each step offers 3 skills made from a seed (hero + step), pick one with a point and the next step appears, forever. Every 5th step is a notable, every 10th a keystone with a price. Five themes give a bonus for every 4 skills of one theme. Picks are saved as `wb<step>` in the hero's ranks. Run speed is capped at 1.6x so it can't run away. It is a rule-based generator, not a learning AI.

## 2026-12-18 v3.5: 1,152 more boons (live once pushed)
- New `js/boons4.js`: 1,080 trigger boons (15 triggers such as a kill, a roll or standing still, times 24 effects, in Common, Rare and Legendary) and 72 stance boons (a condition like full health or in the air gives a stat). Every name and every description is different. Chests give the Common ones, boss and vault picks are unchanged.
- Balance is a first guess; some combinations (Legendary elite kill + lightning) may be too strong.

## 2026-12-18 v3.4: the Paladin, Huntress and Necromancer play differently (live)
- Players said the newer heroes were reskins. Each now has its own mechanic (js/heroes3.js) and a fourth skill branch: Paladin Faith and Smite plus Consecrated Ground, Huntress Hunter's Mark plus Snares on roll, Necromancer Raise Dead skeletons (allies with a.skel, not counted as hirelings).
- Tested each mechanic in the game with real inputs; the look of the effects was only checked by eye in a script, not on a real device. Balance is a first guess: watch for reports.

## 2026-12-18 v3.3: news Close, Boss Rush off, Ember Shards go further (live)
- News banner: Close now also works when the browser blocks storage (the banner used to come straight back). I could not reproduce the player's problem, so this is the likely cause, not proven.
- Boss Rush is turned off (rushOpen() is false in rush.js; menu buttons gone, co-op run type removed); old clears and achievements stay.
- Ember Shards: more drop (boss 4, deep boss 6, mini-boss 3, elites 40%) and eleven new camp-folk upgrades (js/shards2.js).

## 2026-12-18 v3.2: fixes and ideas from 15 player reports (live)
- Weapons: a weapon you already carry is no longer eaten from the floor or rack; a weapon found on the floor now waits for S / Down (alone; co-op keeps the old pickup).
- HUD scales with the window (it covered half a small screen); Settings > HUD size (Small, Medium, Large). Skill tree keeps its scroll after buying. Sellsword wording fixed.
- Harder: foes +3.5% health per floor from floor 4; bosses +3% health per boon carried (up to +100%) and +1.5% per floor from floor 3 (js/hardness.js).
- Forge: the stronger steps wait for a floor (js/forgegate.js), and six more shared upgrades (js/forge3.js). Bestiary button in the pause menu. Bone Market gets crumbling floors. Mouse aim has a dead zone near the player.
- Lag when hitting a crowd: sounds capped per instant, fewer particles with many foes, damage numbers cheaper. Could only be measured in a headless browser, so not proven on a real Chromebook.
- Not fixed: report 63 (foes teleporting on respawn) could not be reproduced; ask Davis Cook which floor. Report 64 ("no falling trap on sand") was unclear; I read it as adding one.

## 2026-12-18 Supabase queries no longer ask for approval
- Added permissions.allow mcp__Supabase__execute_sql to .claude/settings.json (the user asked). It can run any SQL on the live database, so only run what a command or the user's request calls for; never delete or change player data unasked. Applies to new sessions with this repository.

## 2026-12-17 /tempannounce (live)
- A 10 second message to everyone who has the game open: a 'temp' row plus a ping on Realtime channel deepdelve-news, games fetch the words and show a box for the seconds left (menus and runs). Each open game holds one websocket (closed a minute after the tab is hidden); the free plan allows about 200 at once, shared with co-op's backup route. Skill .claude/skills/tempannounce. Nothing sent yet.

## 2026-12-17 Public game announcements, PGA (live)
- /announce posts a message every player sees as a banner in the menus (title and camp) until it ends (7 days by default) or they close it. js/announce.js, public.announcements, announcements_now() (migration announcements, tools/announcements.sql), skill .claude/skills/announce. Nothing is posted yet. Only post with the user's exact words or OK.

## 2026-12-17 Two-way suggestions (live)
- Players now see developer replies in the game: Suggest > Your messages (a count shows on the Suggest button, a toast once per visit), and can answer. js/suggest.js; database: suggestion_msgs, my_threads(p_key), add_followup, send_suggestion with a key (migration suggestion_threads, notes in tools/suggestions.sql). A player owns a thread through a random key on their device (hash stored).
- I reply by inserting into suggestion_msgs when the user asks (see /report). /report now also lists players' follow-ups. Old suggestions (before this) can't get replies.

## 2026-12-17 Three bug fixes, v3.1 (live)
- Cracked walls hid on floors 6 and deeper (the floors' own painting covered the crack): js/crackfix.js redraws it last, stronger, with a pale edge.
- Chests on platforms, crumbling bridges, over pits or on spikes: js/chestfix.js moves them to the nearest flat stone floor, or removes them. About 1 chest in 5 was on shaky ground before; none now.
- Swift foes: could not reproduce 'ghosts and demons never attack' (in tests swift ones attacked more than plain ones, on every floor type I tried). Made the cooldown speed-up whole numbers only (an extra tick every other tick) so no foe can wait on a fractional cooldown. Ask the player which floor and hero if it comes back.
- Version 3.1: both co-op players must reload.

## 2026-12-17 Bigger skill tree (live)
- From a player idea (too easy to max out). Every hero got three new branches of five skills (js/tree3.js): 120 new skills, about 54 more ranks to spend per hero, so a hero now has 6 branches and about 94 ranks. Small stat boosts per rank (damage, critical, armor, health, speed, recharges, gold, flasks, damage taken), floors on damage taken (x0.4) and on the special and roll recharge.
- Next: the three bugs from the same player (cracked walls in secret rooms, swift ghosts and demons can't attack, chests above spike pits).

## 2026-12-17 Drowning and water jets, v3.0 (live)
- From a player idea (Goonpro67, itch.io). The Sunken Crypt (floor 5) has 5 jets of water in the floor (bubbling ring, then a jet that throws you up and bruises you, kills ordinary foes). The Weeping Stair, Drowned Stars, Coral Tomb and Mother of Tides use water jets too (were lightning or spores).
- Drowning on floor 5: under water you hold your breath for 3 seconds (bubbles over your head), then lose 9% health every 2/3 second until you surface. Not in the boss arena.
- Version 3.0: both co-op players must reload. The game has no fire on any water floor; the fire vents are only on floor 4 (Ember Vault).

## 2026-12-17 Santa more common (live)
- Frost and Santa now turn up in 85% of runs (was half), 3 to 6 minutes in (was 5 to 10). Same rules as before: Christmas only, not daily, weekly, Rush, duels or online.

## 2026-12-17 Floors 17-50: own tiles and lights (live)
- deepart.js: every floor from 17 to 50 repaints its stone with its own material (brick, glass, bone, roots, brass plate, ice, coral, paper, sand, obsidian, flesh, gold), darker the deeper it goes, with its own edge (snow, moss, crystals, embers, salt, rot, ink...).
- Torches there are swapped for the floor's own light (lantern, crystal, candles, brazier, mushroom, jellyfish, gear lamp, skull candle, bell, wisp) through the `drawLampX` hook in render.js. Lighting still uses the torch spots.
- Still shared: the base painted background layers of floors 17-50 are recoloured older floors (the own motifs are drawn on top).

## 2026-12-17 Floors 17-50: unique bosses and scenery (live)
- Asked for: the deep bosses and floors were renamed reused ones. js/deepart.js: every one of the 34 bosses below floor 16 has its own drawn body (body plans: robed, armoured, hulk, serpent, orb/eye, machine, moth, tree, ghost, coral; own colours, head, weapon, details; the Ink Worm keeps its bookworm body). Every floor 17-50 has its own scenery (bells, clocks, coral, stained glass, a broken moon...), drawn behind as a slow skyline and on the back wall in open space. One floor's scenery is kept in memory at a time.
- Still from older floors: the tiles, torches and the painted base layers (recoloured).

## 2026-12-17 v2.9: every run is 50 floors (live)
- Asked for: no Abyss choice. FINAL is 50 for every normal run (crypt.js); the Black Sun on 16 is a normal boss (door down, checkpoint, 'sunless' granted on the kill); ABYSSEND 50 with four new floors and bosses before the Hollow God: The Glass Chapel / The Glass Monk (46), The Mother of Tides (47), The Furnace of Kings / The Furnace King (48), The Last Stair / The Last Step (49); the Hollow God is on 50. Each new boss has its own voice and temper.
- World board accepts floors 1-50 (applied). Version 2.9 so 2.8 and 2.9 can't play together.
- The new bosses' bodies are recoloured older bosses, like the other 30 deep ones; not brand-new drawings.

## 2026-12-17 Game-style UI (live)
- Asked for: make the UI look like a real game, taking ideas from other roguelites (genre conventions only, no copied art). js/uiv2.js and the "forged UI" CSS block: panels framed in iron with a brass hairline and corner studs; buttons as pressable brass plates (actions) and iron plates (the rest); the HUD has a portrait medallion with a level badge, a thick framed health bar with ticks (pulses when low), bottles for flasks and a coin for gold; the boss bar is thick with brass end caps; boon cards are framed with a rarity gem on top.

## 2026-12-17 Player ideas, third batch (live)
- js/batch3.js: clearer lightning (ground mark always, a pulsing column while it charges); after the Black Sun, Descend into the Abyss is the bold button and a floor-16 win says the Abyss is below; save a run (save.run at each floor start, on page hide/close, or Pause > Save and leave) and Continue from camp at the start of that floor; Sword and Shield find for Knight and Paladin (front hits halved when not attacking); 12 boons and 8 relics; two more skills in every branch of every tree (48); the Peddler stocks two of eight extra wares each visit.
- Not done from Goonpro67's list: 34 more floors (the game already has 46 with the Abyss).

## 2026-12-17 Santa is a hard fight (live)
- Asked for. Santa has 2x the floor boss's health (at least 3500) and hits 1.3x as hard (at least 26), 12 moves instead of 8 (adds cleave, leap, pillars, bounce, sweep), a third phase, more poise and less rest. Test bot: about 2-3x as long as the floor's own boss and 3-5x the damage taken (knight floor 7: 64 s, 1 death vs 30 s, 0); still beaten every time from floor 3 up.

## 2026-12-17 Santa's arena is called Santa's Hall (live)
- Asked for: it showed the floor's name (e.g. The Ember Vault). While the fight is on, FLOORS[depth-1] is "Santa's Hall" (HUD, pause, death screen), restored after; the floor title card is hidden there.

## 2026-12-17 Santa's arena dressed for Christmas (live)
- js/xmas.js: while the Santa fight is on, a night sky with stars, an aurora and the moon, snowy hills and pine trees (some lit), no roof, snow-capped ground with icicles, a great lit tree with a star and presents, candy-cane posts with blinking strings of lights, little snowmen. No torches or banners. The floor's title card no longer shows there.

## 2026-12-17 Christmas: Santa event (live)
- js/xmas.js (1 Dec to 10 Jan): in half of runs, 5-10 minutes in (on a normal floor, before its boss), Frost the snowman offers a trip to Santa. Yes: a snowy hall and SANTA CLAUS (deepBoss with moves slam, charge, rain, fan, homing, nova, summon; his own drawing and lines; health 1.4x the floor's boss). Win: full health, gold, 2 shards, a Legendary pick ("Santa's sack"), and a Warrior Snowman ally for the run (3x health, a frost nova every few seconds, doesn't count toward the 2 hirelings, rebuilds each floor). Then back to the start of the same floor (regenerated). Not in daily/weekly, Boss Rush, yard, duels or online.
- While the fight is on BOSSES[depth-1] is swapped for Santa's entry and swapped back after (also on death).

## 2026-12-17 Five player ideas (live)
- js/ideas5.js: library floors (8 and the Abyss's Hollow Library) have book floors that give way; the Archivist is now THE BOOKWORM and the Scribe of Endings THE INK WORM (new worm bodies of books, same moves, Bestiary renamed); chandeliers drop where you're heading, warn for half as long, fall faster and hit wider, and there are more of them; one or two swinging blades on every floor after the first (chests cleared from their reach); a skill bar inside the HUD on keys 1-4 (Special, Flask, Swap, Hire) with cooldowns, clickable, keyboard only, Settings > Skill bar on 1 to 4.

## 2026-12-17 Abyss boon picks are Boss boons (live)
- Asked for. After the Black Sun (leaving floor 16 and every Abyss floor), the boon pick between floors is three Boss boons drawn from all 45 (js/fixes3.js, "Spoils of the deep"). Chest picks are unchanged.

## 2026-12-17 Second batch of player reports (live)
- Monsters in walls: none in stone across 46 floors of play (250k checks); the one real case found is a foe placed inside a sealed secret room (drawn as stone), now moved onto its roof. Still ask for a screenshot if reported again.
- Thunderclap (every fifth hit) has a HUD counter, lit when the next hit strikes.
- Camp folk > Hirelings: Mixed, Sellsword, Bowman or Hedge-witch (save.hirePick).
- The floor title card no longer shows through the death screen and other menus.
- Ledge help: pressing toward a wall in the air with feet up to 14 px below its top lifts you onto it (7-tile walls now climbable with a double jump; were 6).

## 2026-12-17 /player command (live)
- New table public.visits and RPC ping (tools/visits.sql, applied). js/analytics.js pings once a minute while the game is open: random device id, site, version, in a run or not, runs today. /player (.claude/skills/player) shows online now, today, new vs returning, 7/30 days, all time, runs, hours, website vs itch, versions, and leaderboard/weekly/account counts. Counting starts 17 Dec 2026; itch.io's own views/downloads stay on its dashboard.

## 2026-12-17 Fix: Save and the camp links couldn't be clicked (live)
- The new-player camp tip (shown after runs 1-2) was put at the top of #hub, which pushed the menu links under the tabs row; the tabs covered Save, Settings, Suggest and Title. The tip now sits at the top of the Forge tab. Checked every camp button on desktop, a 1280x650 Chromebook and a phone.

## 2026-12-17 Player-reported bugs (live)
- Swift elites never attacked: their cooldown went fractional and 17 foe kinds wait for cd===0. Kept whole; all foes' cd is tidied each frame.
- Swinging blades could not be passed without a hit (arc wider than you can run between passes): now they only cut near the bottom of the swing, swing 1.6x slower, and a roll goes through. Tip for new players on floor 1.
- Chests in a trap's reach or on spikes are slid clear after the floor is made (js/fixes3.js).
- A found weapon goes to your other hand; what you hold stays in hand.
- Charge attacks: a mouse button let go outside the game no longer leaves the charge stuck; hold time 12 -> 18 frames; Settings > Hold attack to charge.
- Phones: the Use button shows by the trader, weapon racks and events; prompts say Use.
- Foes in stone: none found in 156 floors (wallfix already handles it; the report was from 2.5).

## 2026-12-17 Fix: player 2 kicked after switching to the backup route (live)
- Likely cause of the school drops: at school PeerJS signaling works but the direct link never opens; after the switch to the backup route, the abandoned direct attempt's 25 s timer called netFail and ended the game. A client that is linked, or on the backup route, now ignores those late failures. Join failures also send an auto-report.

## 2026-12-17 Co-op drop reports (live)
- After the last change, player 2 "crashes immediately" at school. Can't reproduce here. Added js/net/netlog.js: a diary of network events and errors; when player 2 loses the host it sends an "[auto]" bug note (name auto-report) to suggestions, read with /report. The drop message no longer says "The host left" for a lost connection. Hosts only zip for clients that can unzip.
- Next: wait for an auto-report from a school test.

## 2026-12-17 Backup route: less lag, survives drops (live)
- Report from a real school test: lobby worked (268 ms), but in the run player 2 lagged badly and was dropped after about 6 s.
- Couldn't reproduce here (40 s stable), so made it sturdier: host snapshots at 12 a second on the backup route (half the data), big batches gzipped (host went from about 33 KB/s to 12 KB/s), a dropped websocket reconnects with the same name and the links wait (tested with forced drops), relay links get 16 s before a timeout, and player 2's corrections are softer. The lobby says "backup route" next to the ping.
- Still open: try again at school.

## 2026-12-17 Attacks follow the mouse again (live)
- Asked for. SET.attackDir defaults to 'mouse'; every player's setting was moved back to it once (SET.aimV=2). Settings > Attacks go can still pick "Where you face".

## 2026-12-17 Backup route for online play (live)
- js/net/relay.js: when the direct link fails (school/work networks), online play goes through Supabase Realtime broadcast on the leaderboard project. Hosts always listen on it; clients switch after a failure or 12 s. Batched every 100 ms. ?relay=1 forces it.
- Tested here, where PeerJS is blocked like at a school: two players joined in about 1 s and played. Not yet tried on a real school network.
- Free plan: about 2 million Realtime messages a month, roughly 10-15 hours of relayed co-op. Check usage in Supabase if players use it a lot.

## 2026-12-17 Foes fight hirelings (live)
- From a player report. js/allyfoes.js: a foe turns on a hireling that is closer than you or just hit it, runs its AI against a stand-in, and blows land on the hireling; crossbow bolts, hexes and fireballs stop on hirelings. Hirelings have 30% more health. Solo only.

## 2026-12-17 Five ideas finished (live)
- Weekly: two twists of its own, All elite and No flasks (16 twists now; this week became Earthquakes). Hero stays your own: saves are locked.
- World board shows each player's mastery title: scores.mrank and p_mrank (default 1, older games still work); tools/global-scores.sql updated and applied. Board rows now show floors past 16 and no dot-joins.
- Each boss roars in its own voice when it changes phase (follows the Boss voices slider).

## 2026-12-17 Weekly challenge, past runs, mastery, sound (live)
- js/weekly.js: a seeded weekly keep with a twist (an Abyss rule via weekRule/ruleNow), unlimited tries, best counts. World board: public.weekly_scores with submit_weekly/top_weekly (tools/weekly-scores.sql, applied to the project).
- js/history.js: last 30 runs in save.hist; Camp > Records > Past runs.
- js/mastery.js: per-hero mastery points (save.mast), 10 ranks with titles; ranks 3/5/7/9 give capes, 10 a glow. Shown in camp, not on the world board.
- js/sound2.js: Boss voices and Pickups and menus sliders, low-health heartbeat (toggle), boss bell, weekly horn, rank chime, menu click.
- Not yet seen by a real player; the weekly world board was tested on a local Postgres only.

## 2026-12-17 Guide for new players (live)
- js/guide.js: on a new save's first run, a card walks through move, jump, attack, roll and the special; one-time tips for the flask, the glow before a blow, the first boss, the first boon pick and camp.
- First two runs: foes on floors 1-5 hit 25% softer. Old saves (3+ runs) see none of it. Settings > Tips for new players turns it off; turning it on again replays the tips.
- Boon pick text fixed: boons are kept for later runs (it said they last one run). "1 foe slain" plural fixed.

## 2026-12-17 Audit, adapt and harden fixes (live)
- Tab no longer opens Skills (it moves between buttons); pause puts focus on Resume; toasts are read out; the game view has a label.
- Warning toast when the browser can't save; warning before closing the page mid-run.
- Upright iPad: game centred. Phone title no longer squeezed. Save/Title links 44px wide.
- Death screen, score line, hire line, elite tags, title tagline and Camp folk counters reworded or restyled.
- Tried 44px title menu items on touch; undone because they overlapped the logo (they are 24-35px, above the 24px minimum).

## 2026-12-17 (afternoon)
- **All 12 impeccable critique findings fixed** (score was 28/40): health bar shows lost health as a dark track with an ember trail; HUD on a stone strip, facts in parchment, ready abilities in brass, empty flasks in ember; "Floor 3 of 16" (difficulty on the pause screen); the weapon line only when carrying two; the game fits the window height and Descend stays in view; 44px touch targets in camp; dim text at 4.5:1 or better; "Title (Esc)"; a note on greyed title items; floor intros without the spaced capital label; Settings jump links. Live.
- **impeccable** design skill added (pbakaus, 24 design playbooks). Its downloaded engine program and hooks are left off on purpose; the playbooks are read directly.
- **Work log** (this file) added instead of the claude-mem memory program: claude-mem needs a background program,
  watches every action with a second AI (doubling cost), keeps its memory in the container (lost every cloud
  session) and sends telemetry by default.
- **Superpowers skills** (obra/superpowers, 15 skills) added after reading all 80 files; `CLAUDE.md` says where this
  project's rules win.
- **Menus redone** with Anthropic's frontend-design skill: night-stone panels, parchment text, brass for actions,
  ember red only for danger, a riveted brass Descend plate, boon rarity shown by card edges, no dot-joined labels.
  Live.
- **find-skills** skill added; skills.sh allowed in the cloud environment's network so searches work.
- **v2.8, the Abyss**: after the Black Sun, keep the Amulet and win, or descend to floors 17-46. Each floor has its
  own look, weather, foes, traps, one rule and a boss (30 new bosses). Every boss now talks, has a temper, and heavy
  bosses shake the floor. Leaderboard accepts floors up to 46. Fixed a 2-3 second freeze on phones caused by a canvas
  filter. Live.
- Saves stay locked to one hero, even for new heroes (the user said no to switching).

## 2026-12-17 (early morning)
- **v2.7, bigger Forge**: weapons to 10 levels, armour to 9, belt to 8 flasks, five new shared upgrades.
- **v2.6, three new heroes**: Paladin, Huntress, Necromancer, each with weapons, finds, special, 12-skill tree.
- **Ten more Legendary boons**; gilded vaults offer a choice of them.
- **Every player report fixed** (13 at the time): co-op shop freeze, leaving co-op, invisible rats, enemies that
  couldn't reach you, kept boons shown in camp; mini-bosses off, longer floors, higher double jump, attacks where you
  face, touch/keyboard switching, bigger skill tree, quicker Caveman.
- **Monsters inside walls** fixed (flying foes drifted through stone).
- **Boons kept after death**, boss boons made from each boss, chest boons as a choice, Suggest in the pause menu.
- **Traps kill enemies**, and enemies avoid walking into them.
- **Xbox**: plays in Microsoft Edge with a controller and fills the TV.
- Fixed endless reloading after resetting a save while signed in; online play between homes gets relay servers and a
  longer wait.

## 2026-12-16
- The game moved into this repository with its source, build scripts, the official website, automatic itch.io
  uploads, the world leaderboard, accounts and cloud saves, suggestions with `/report`, `/up` and `/12`, phone and
  iPhone fixes, and floor 16 with the Black Sun.
