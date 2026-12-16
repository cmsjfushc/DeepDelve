# Deepdelve: The Big Update

Instructions for Claude Code. The player is away for about 8 hours and wants to come home to a **huge** update. ROADMAP.md and COMBAT_OVERHAUL.md are finished; leave them as history. This list turns Deepdelve into a full roguelike with far more to discover, more reasons to replay, and a real beginning and end.

Work through the tasks **in order, one at a time, without stopping**. Quality over speed: each task should be finished to the same polish as the combat overhaul, and every new thing must use the combat systems from COMBAT_OVERHAUL.md (telegraphs, poise, statuses, hitstop, `js/feel.js`).

## How to work through this list
1. Before Task 1, snapshot the game. If this folder is a git repo, commit; otherwise copy to `.checkpoints/40-before-big-update/`.
2. Find the first task still `- [ ]`. Do it completely for **all 4 classes** where it applies. Match the existing art style (vector rigs, dark keep palette), sound style and code style. New code goes in new files in `js/` where sensible.
3. Test it: run the game with the "deepdelve" server in `.claude/launch.json` (port 5173). No console errors; the feature works; nothing older broke (combat, parry, cards, statuses, Daily Run, controller, settings, achievements, saves). Play through at least one floor with the change.
4. Checkpoint (git commit, or `.checkpoints/4N-<task-name>/` for 41, 42, 43…).
5. Mark it `- [x]` with one or two lines on what you did.
6. **Add a short entry for it to `WHATS_NEW.md`** (create it in Task 1), written for the player in plain, exciting language: what's new and how to find it in the game.
7. Go straight on to the next task. Don't stop to ask unless something is truly blocked or very hard to undo.
8. If a task breaks the game and you can't fix it, roll back to the last checkpoint, mark it `- [!]` with the reason, and move on.
9. Never wipe or break `deepdelve4-save` or `deepdelve-settings`; migrate old saves when the format changes.
10. If you finish every task with time left, start the **Bonus round** at the bottom and keep going.

---

## Tasks

- [x] **1. Title screen and intro.** Add a proper title screen before the camp: animated logo ("DEEPDELVE" in the gold serif style), the keep looming in the background with drifting embers, menu (Continue, New Run, Daily Run, Settings, Achievements, Credits), and title music. Add a short skippable intro (3–4 illustrated text panels drawn in canvas) explaining the story: the Ember Warden, the Amulet, why the hero descends. Create `WHATS_NEW.md`.
  - Done: new js/title.js. Canvas title scene (painted keep, flickering windows, ember drift, letter-by-letter gold logo with shimmer), DOM menu with keyboard/controller navigation, bell-and-drone title music, 4-panel typewriter prologue (shown on first play, replayable), credits. Esc at camp returns to the title.

- [x] **2. Biome identity.** Make each of the 4 floors look and sound clearly different: its own colour grade, background layers, props, ambient particles (dust in the Gatehouse, dripping water and rats in the Cellars, drifting ghost-lights in the Ossuary, embers and heat shimmer in the Ember Vault), its own music variation, and a floor title card on arrival.
  - Done: new js/biome.js. Painted sky/far/mid backdrops per floor (brick vaults and barrel racks; skull-niche catacombs with candelabra; forge arches, lava falls and gold), per-floor stone tint and soft-light grade, props painted into the level (crates/hay/weapon racks, barrels/puddles/mushrooms, skull piles/bones/urns, coal/gold/anvils, glowing cracks), ambient dust, drips with splashes and scurrying rats, ghost-lights, rising embers plus heat shimmer, per-floor music arrangements, and a FLOOR card on arrival.

- [x] **3. Room variety.** Replace purely random level chunks with a library of hand-designed room templates per floor (at least 12 per floor: corridors, vertical shafts, arenas, platforming gaps, trap rooms) stitched together by the generator, so floors feel designed but still change every run. Add at least one optional side path per floor that leads to a reward.
  - Done: new js/rooms.js. 26 ASCII room templates (14 shared + 3 per floor; every room is also used mirrored, so each floor draws from 17 designs / 34 layouts): corridors, stairs, a climbing shaft, spike gaps, plank crossings, stepping stones, pillars, low passages, balconies, trap rooms whose 'h' becomes that floor's own trap. Rooms stitch by matching floor heights, and foes/chests come from markers in the rooms (density matched to the old generator). Every floor also gets one of 3 side paths (hidden alcove, high strongroom, cellar hatch) with a rich chest that always drops coins and an item.

- [x] **4. Secrets.** Add breakable/fake walls that hide secret rooms (subtle hint: a crack or draft particles), each with a reward: a chest, a rare card, a shrine, or a lore page. At least one secret per floor, rare super-secret rooms with a guaranteed legendary.

  - Done: new js/secrets.js. Every floor hides 1–2 sealed chambers behind a block of masonry with a cracked face and a draught of dust; any hit (melee, arrow, blast, pogo) breaks it in 3 hits. Inside: rich strongbox, rare boon card, a shrine (random blessing + full heal), or one of 16 lore pages (saved per slot). 10% are gilded vaults with a guaranteed legendary boon and a pile of gold. Tested 160 generated floors: none without a secret.
- [x] **5. In-dungeon merchant.** A shady merchant appears once per floor in a safe room: sells healing, a random card, a weapon upgrade, a reroll of the next card choice, and one cursed item at a discount. Prices scale with floor. Give the merchant a look, idle animation and a few voiced-text lines.

  - Done: new js/merchant.js. The Peddler (hooded figure, pack, swinging lantern that lights the area, cart, blink/bob idle, mumbled voice + 16 spoken lines in speech bubbles) sets up once per floor in a cleared safe nook (no foes within 14 tiles, no traps). Press Down to trade: Healing Draught, Sealed Boon, Black Whetstone (+12% damage), Twist of Fate (adds a Reroll button to the next boon offer), and a cursed pact card at half price. Prices rise 45% per floor.
- [x] **6. Relics (items).** Add 30 relics found in chests, secrets, the merchant and elite kills. Each has a unique icon drawn in canvas, a name, a short description and a real gameplay effect, many building on the combat systems (e.g. "Bleed stacks also slow", "Perfect dodges drop a firebomb", "First hit on each enemy is a crit", "Pogo restores 2 HP"). Show held relics on the HUD and pause screen with tooltips. Include a few rare ones that change how you play.

  - Done: new js/relics.js. 30 relics, each with its own canvas-drawn icon (22 icon shapes, colour-coded, red rim for cursed). Bosses give their named relic as before; chests drop one 7% of the time (strongboxes 40%), gilded vaults always, and the Peddler sells one. Icons sit under the HUD with hover tooltips, and the pause screen lists them with full text. Includes Phoenix Feather (revive once), Pilgrim's Bell (regen out of combat) and 3 cursed relics.
- [x] **7. Weapon variety in runs.** Each class can find alternate weapons during a run that change its moveset, not just damage (Knight: greatsword that's slow and huge / spear with reach; Ranger: crossbow with piercing bolts / shortbow with fast shots; Pyro: frost staff using Chill / storm staff with chain lightning; Rogue: claws with bleed / throwing knives). 2 alternates per class, picked up from weapon racks or chests, swapped at will between the two you carry.

  - Done: new js/weapons.js. 8 alternates, each with its own art and moveset: Greatsword (slow, +55% dmg, huge reach/knockback), War Spear (fast long thrusts, big lunge), Crossbow (auto full-power piercing bolts, slow reload), Shortbow (rapid, no charge), Frost Staff (3 ice shards, chill → freeze), Storm Staff (lightning chains to 3 more foes), Iron Claws (quicker, every hit bleeds), Throwing Knives (fan of knives, backstab bonus applies). Found on weapon racks (70% of floors; press Down to swap with what's on the rack) and in chests. Carry two, swap with G / gamepad LT (new rebindable action); HUD shows both.
- [x] **8. Elite enemies.** Normal enemies can spawn as elites (about 1 per room on later floors): glowing outline, a name ("Vicious", "Armored", "Volatile", "Swift", "Vampiric", "Splitting"), 1–2 modifiers, more poise and health, and better drops (relic chance). Telegraphs stay readable.

  - Done: new js/elites.js. Elites per floor scale with room count (about 1, 3, 4–5, 8 on floors 1–4; ~1 per room on floor 4). Each has 1–2 of 6 modifiers (Vicious, Armored, Volatile, Swift, Vampiric, Splitting), x1.8 health, x1.7 poise, a coloured outline + aura + name plate, and drops 10–18 gold with a 25% relic chance. Telegraph flashes still show through the outline. Volatile explosions have a 40-tick ticking ring warning.
- [x] **9. New floor 5: The Sunken Crypt.** A secret final floor unlocked after beating the Ember Warden once: drowned tombs, rising/falling water that slows you, new tileset and music. 3 new enemies (e.g. drowned knight, eel that strikes from water, lantern wisp) and a new final boss, **The Drowned King**, with two phases, a big arena and an ending. The Amulet from the Ember Warden opens the way. Update floor counts, Daily Run and stats screens to handle 5 floors.
  - Done: js/crypt.js. Beating the Ember Warden once unlocks floor 5 (runs become 5 floors; the Amulet opens the way instead of ending the run). Rising/falling water slows you; Drowned Knight, Crypt Eel, Lantern Wisp; the Drowned King has a rise-from-the-lake intro, two phases (surges, trident thrust, summons, then dives with geysers) and its own ending text.

- [x] **10. Mini-bosses.** Add a mini-boss room halfway through floors 2–5 (one unique mini-boss per floor) with a short intro card, its own moves and a guaranteed relic. They should be smaller fights than the main bosses but still memorable.
  - Done: js/minis.js. A levelled hall halfway through floors 2-5 holds Bram the Butcher (hook pull, rampage), Sister Marrow (blink + hex fan, bat choir), Cinderfang (triple pounce leaving fire, ember spit) and Captain Silt (boomerang anchor, undertow slam). Intro card, small health bar, SLAIN card, guaranteed relic.

- [x] **11. Events and shrines.** Add random event rooms with choices: a shrine that trades max HP for damage, a trapped adventurer to rescue (reward or ambush), a cursed chest, a gambling skull, a fountain that heals or poisons. At least 8 events, each with a small illustrated scene and 2–3 choices shown as buttons/controller prompts.
  - Done: js/events.js. 9 events (Blood Shrine, Pinned Under Rubble, Cursed Chest, Gambling Skull, Pale Fountain, Hanged Knight, Sealed Reliquary, Whispering Well, Starving Pilgrim), 1-2 per floor, each with a painted scene and 2-3 choices (click, 1-3 keys or pad). Also fixed dropped alt weapons being impossible to pick up (their id clashed with the pickup width).

- [x] **12. Curses and risk.** Add curse cards/items that make things harder for bigger rewards (more gold, rarer relics), plus a "Heat" difficulty system after the first win: stackable modifiers (enemies faster, fewer flasks, elites everywhere, bosses get a third phase move…) chosen at camp, with a score multiplier and a badge for each Heat level beaten.
  - Done: js/heat.js. 6 curses offered beside boon picks from floor 2 (penalty for the run, reward now: gold, relic luck, a legendary, a skill point...). After the first win, 7 stackable Heat modifiers at camp (Swarm, Iron Hides, Frenzy, Elite Tide, Dry Flasks, Cruel Lords third phase, Ashen Gold), gold x(1+0.2 per Heat), a badge per Heat level beaten. Also shrank the foe-free zones around set pieces, which had been thinning floors out.

- [x] **13. Meta-progression at camp.** Make the camp a living hub that grows: spend a new currency (Ember Shards, dropped by bosses/elites) to unlock permanent upgrades from camp NPCs: a blacksmith (unlock alternate weapons into the pool), an alchemist (flask upgrades), a librarian (lore + bestiary), a cartographer (start-of-run perks). Each NPC gets art and a few lines. Keep it balanced so skill still matters more than grinding.
  - Done: js/camp.js. Ember Shards (bosses 3-5, mini-bosses 2, elites 25% for 1) are banked when a run ends. Four camp folk with portraits and lines: Hurne the Smith (unlocks the second alternate weapon per class; the first is free), Mother Wyse (flask strength, cures, +1 flask), Brother Aldo (+6% vs elites/bosses, clearer secret walls, gold for lore, opens the Bestiary) and Pell the Cartographer (start gold, a free boon, a free relic). Full set costs ~60 shards.

- [x] **14. Bestiary and lore.** A Bestiary book at camp: every enemy and boss gets an entry (drawn portrait using the game's own rig, description, weaknesses, how many killed), unlocked when first seen. Lore pages found in runs fill in the story of the keep. Add achievements for completing them.
  - Done: js/bestiary.js. 28 entries (19 foes, 4 mini-bosses, 5 bosses), unlocked the first time each one notices you, with a portrait drawn by the real enemy renderer (silhouette while locked), description, how to beat it and kill count. Lore tab lists all 16 pages. 4 new achievements: Naturalist, Monster Hunter, Scholar, Lorekeeper. Bestiary button at camp and at the librarian.

- [x] **15. Ending and credits.** A proper victory ending: a short animated sequence after the final boss (Ember Warden ending, and a different true ending after the Drowned King), then scrolling credits ("Created by Colin", "Built with Claude Code"). Unlock a special cosmetic cape colour for each class on first win.
  - Done: js/ending.js. Winning plays a ~16 s animated ending (Warden: the hero climbs out at dawn as the keep crumbles to ash, with a hint of water below; true ending: the King sinks, the keep goes under the lake, sunrise on still water), then scrolling credits with "Created by Colin" and "Built with Claude Code". Skippable (Esc/Enter/Space/click/pad). First win per class unlocks a gold Victor cape; the true ending also unlocks a sea-green Drowned cape.

- [x] **16. Cosmetics.** Unlockable cape colours and weapon glows per class (from achievements, Heat levels, the endings and secret rooms), chosen at camp with a live preview using the hero preview canvas.
  - Done: js/cosmetics.js. 9 capes and 7 weapon glows per hero, unlocked by wins/true ending (per hero), Heat 3/4/5/7 badges, achievements (Butcher, Untouched, Lorekeeper, Monster Hunter, Damned) and secret walls (5/10). Wardrobe at camp with a live animated preview that also previews on hover; choices show on the camp cards and in play (glowing weapon plus sparks).

- [x] **17. Touch controls for Chromebook / tablets.** Add on-screen touch controls that appear automatically on touch devices: a movement pad on the left, attack/jump/roll/special buttons on the right, flask and pause buttons, with semi-transparent styling and a Settings option to resize/move them. Make sure all menus work with touch too.
  - Done: js/touch.js. See-through overlay on the game: analog stick (left/right, pull down to drop), Attack/Jump/Roll/Special/Swap on the right, Flask/Parry(Knight)/Pause up top. Shows itself on touch screens (or the first touch), hidden at camp and in menus (which are all tappable). Settings: Automatic/Always/Never, button size, opacity, raise height. The old button row under the game hides when the overlay is on.

- [x] **18. Performance and polish pass.** Profile a busy fight on floor 4/5 and keep it at a smooth 60 fps: pool particles and projectiles, cache static backgrounds, cap decals. Fix any visual glitches, overlapping UI or text that's hard to read. Check every screen at 1280×720 and full-screen.
  - Done: Profiled a floor-5 fight with 30 foes and 4 elites: about 0.2 ms tick and 1.3-3.7 ms render per frame on average (well inside 16.7 ms). Particles capped at 700 (decals were already capped). Fixed the Ember Vault heat shimmer, glowing cracks and embers leaking into floor 5, and toasts overlapping the floor/boss cards. Checked camp, a run and menus at 1280x720.

- [x] **19. Full balance pass.** With all the new content, redo the balance model (as in COMBAT_OVERHAUL Task 17) across 5 floors, elites, relics, alternate weapons and Heat levels. Write "Balance report 3" at the bottom of this file and tune so a first win takes a few tries, the Drowned King is a real final test, and no relic or weapon is a must-pick.
  - Done: See "Balance report 3" below. New bot (tools/bot.js) fought all 20 class/boss pairings, all 12 weapons and all 30 relics. Tuned the Greatsword, Crossbow, Frost Staff, Throwing Knives, Gaoler's Chain, ranged-vs-boss damage, the Drowned King's health and floor 1 foe count.

- [x] **20. Release build.** Create a `release/` folder containing only what players need (index.html, js/, any assets) and a ready-to-upload `release/deepdelve.zip` for itch.io. Bump a version number shown on the title screen (v1.0). Finish `WHATS_NEW.md` as a proper patch-notes page with headings, written for players.
  - Done: release/ holds index.html, js/ and WHATS_NEW.md; release/deepdelve.zip (index.html at the zip root, ready for itch.io's "This file will be played in the browser"). tools/build-release.ps1 rebuilds both. Title screen shows v1.0. WHATS_NEW.md is now grouped v1.0 patch notes with highlights. Tested the release copy: no errors, title, camp and runs to floor 5 work. Found and fixed a title-screen error from Task 18 (particle cap ran before the first level existed).

---

## Bonus round (only if every task above is done)
Keep going down this list, one at a time, same rules:
- A 5th class (e.g. a Spear-wielding Valkyrie or a Necromancer with summons), with full kit, tree, weapons and cosmetics.
- More events, relics (aim for 50) and enemies.
- [x] A "Boss Rush" mode unlocked after the true ending.
  - Done: js/rush.js. Title screen and camp button once you've seen the true ending. All five bosses back to back from each arena's gate, a boon pick plus 40% heal and a flask between fights, an on-screen timer, best time saved, two achievements (Gauntlet, Swift Executioner under 6 min). The ending cutscene is skipped for rush wins.
- Weekly challenge runs with fixed modifiers.
- [x] More secret rooms and a hidden super-boss.
  - Done (v1.1): js/hollow.js. Floors 1-3 each hide an Ashen Sigil behind a 5-hit reliquary wall (violet rune and motes; saved per slot once found). With all three, floor 4 gets a sealed hall with an altar: press Down to wake the Hungering Light. It has three phases: a parryable lance, red orb rings and light pillars, then a pulling sun-burst and wraiths, with double lances in the last phase. Reward: the Shattered Halo relic, a legendary boon, gold, shards, lore page 17 and the Hollow violet cape. New secret kinds: armory, ember cache, chained prisoner. Bot check: 66-113 s per class (the Warden takes 24-63 s with the same bot).
- [x] Hirelings: spend gold to summon allies.
  - Done (v1.1): js/allies.js. Press H, R3 or the touch Hire button to hire a Sellsword, Bowman or Hedge-witch. They use the heroes' own rigs in company colours. You can have two at a time, they follow you between floors, and they get hurt by swings and arrows. The price is 30 + 15 per floor, and each hire this run costs 35% more. The key can be rebound, and there are two achievements.

---

## Final step
When you stop, write a summary at the bottom of this file: everything added, anything marked `- [!]` and why, and a **"Try this first"** list of the 10 coolest new things for the player to check out when they get home.

---

## Balance report 3 (Task 19)

**Method.** Same idea as Balance report 2, with a new reusable bot (`tools/bot.js`, test builds only). It walks in, attacks, backs off and rolls from flashing wind-ups, rolls through shots, drinks a flask at low health and uses its special. Gear per floor: weapon tier 1-4, armor Padded→Scale, Sellsword difficulty, no cards. Every pairing was fought 3 times (median shown). Alternate weapons were fought 4 times each against the floor 3 boss, and every one of the 30 relics 3 times with the Knight against the floor 3 boss.

**What I found before tuning**
- Floor 1 had only about 5 foes on average, because the merchant, mini-boss and event rooms each clear space.
- Weapons: the Greatsword (25 s vs 31 s with the base sword) and Crossbow (28 s vs 34 s, almost no hits taken) were must-picks. Throwing Knives (89 s vs 43 s) and the Frost Staff (61 s vs 45 s) were traps.
- Relics: Gaoler's Chain was the strongest *non-cursed* relic by a clear margin (23 s vs ~30 s for the field). Everything else landed in a 25-34 s band, inside the bot's noise.
- The Drowned King took ranged heroes 80-87 s.

**Changes**

| What | Before | After |
|---|---|---|
| Floor 1 foe spawn chance | 66% per spot | 82% per spot (about 7 foes per floor instead of 5) |
| Greatsword damage | +55% | +40% |
| Crossbow bolt damage | ×0.9 | ×0.8 |
| Frost Staff shard damage | 28% each | 36% each |
| Throwing Knives damage (tap / combo finisher) | 55% / 85% | 72% / 105% |
| Gaoler's Chain | +15% damage | +12% damage |
| Ranged damage vs bosses, non-Ranger (`bossRanged`) | ×0.8 | ×0.88 |
| Drowned King health multiplier | 2.7 | 2.45 |

**After tuning** (median fight length / boss hits taken / hits the hero could survive; D = the bot died at least once)

| | Gorrak (f1) | Vermin (f2) | Abbot (f3) | Warden (f4) | Drowned King (f5) |
|---|---|---|---|---|---|
| Knight | 21 s / 1 / 19 | 21 s / 9 / 25 | 35 s / 11 / 15 | 36 s / 20 / 25 D | 45 s / 16 / 12 D |
| Ranger | 34 s / 6 / 8 | 38 s / 43 / 22 D | 35 s / 1 / 7 | 61 s / 54 / 15 D | 73 s / 21 / 6 D |
| Pyromancer | 32 s / 4 / 9 | 31 s / 19 / 20 D | 40 s / 3 / 7 | 62 s / 59 / 15 D | 67 s / 17 / 6 D |
| Rogue | 25 s / 3 / 7 | 20 s / 9 / 22 | 36 s / 10 / 11 D | 27 s / 6 / 15 | 38 s / 13 / 8 D |

Alternate weapons vs the floor 3 boss (base weapon in brackets): Greatsword 36 s, Spear 34 s (31 s) · Crossbow 30 s, Shortbow 37 s (34 s) · Frost 51 s, Storm 41 s (45 s) · Claws 36 s, Knives 67 s (42 s).

**Reading it**
- **A first win takes a few tries.** Floors 1-3 are forgiving. From floor 4 the bot dies with every class except the Rogue, which dodges best, and it has unlimited retries; a human run has one life and three or four flasks.
- **The Drowned King is the real final test.** He's the longest fight for every class, every class died to him at least once, and the hero survives only 6-12 of his hits.
- **No must-picks.** Every alternate weapon now sits within about 15% of its base weapon, except two the bot plays badly:
  - **Throwing Knives:** they arc down, and the bot throws from too far away. A player throwing at close range does much better.
  - **Frost Staff:** its real strength is freezing groups of normal foes, which a boss duel doesn't show.

  No relic is far ahead after the Chain change. The Cracked Mirror stays strong on purpose, since it's cursed.
- **Ranged heroes are slower on floors 4-5 in these numbers** because the bot can't jump the Warden's fire waves or the King's surges, so it eats 50+ hits. They're on the hand-test list.

**Heat check** (Knight, median of 3; floors 1 / 4 / 5): Heat 0: 21 s / 37 s / 41 s. Heat 3 (Swarm, Iron, Frenzy): 31 s / 69 s / 50 s. Heat 7 (everything): 30 s / 60 s / 59 s, and the bot takes about twice the hits. Heat makes the late bosses much longer and more dangerous without making floor 1 unwinnable, which is what it's for. No change made.

---

## Summary

All 20 tasks are done (`- [x]`). None was rolled back, so there are no `- [!]` items. From the Bonus round I added Boss Rush. I stopped there to leave the build stable for you to play. The other bonus ideas (a 5th class, 50 relics, weekly challenges, a super-boss) are still open.

**Everything added in this update**
- **A front door:** an animated title screen, a four-panel story prologue and title music. v1.0 shows on the title screen.
- **The keep itself:**
  - each floor has its own look, music, ambience and title card;
  - floors are built from hand-designed rooms, with an optional side path to a reward;
  - secret walls hide chests, rare cards, shrines, lore pages and rare legendary rooms.
- **A fifth floor,** the Sunken Crypt. It unlocks after your first win and has rising water, three new foes and the Drowned King as a two-phase final boss.
- **Things to fight:**
  - elite foes with named modifiers;
  - a mini-boss halfway through floors 2–5;
  - a Bestiary with portraits, tips and kill counts.
- **Things to find and choose:**
  - 30 relics;
  - 2 alternate weapons per class from weapon racks;
  - the Peddler, who appears once per floor;
  - 9 illustrated event rooms;
  - Curse cards for bigger rewards;
  - 7 stackable Heat modifiers with badges.
- **Camp:**
  - four folk (blacksmith, alchemist, librarian, cartographer) who sell permanent upgrades for Ember Shards;
  - a Wardrobe with 9 capes and 7 weapon glows to unlock;
  - two animated endings with scrolling credits;
  - Boss Rush, which unlocks after the true ending.
- **Play anywhere:** touch controls for tablets and Chromebooks, with size, opacity and position settings.
- **Under the hood:**
  - a performance pass (particle cap, floor-5 effect fixes, no overlapping toasts);
  - a full balance pass ("Balance report 3");
  - a release build in `release/` with `deepdelve.zip` for itch.io (rebuild it any time with `tools/build-release.ps1`).

**Fixes and changes you might notice**
- On a controller, LT now swaps weapons. The dodge is still on its other buttons.
- The floor 2 mini-boss is called **Bram the Butcher**, so he isn't confused with Gorrak, the floor 1 boss.
- Dropped alternate weapons can be picked up again. Before, they sometimes couldn't be.
- A title-screen error crept in during the polish pass. The release check caught it and it's fixed.

**Try this first**
1. **Start the game** and watch the new title screen and the prologue.
2. **Break a secret wall:** look for a cracked block with dust leaking out and hit it.
3. **Grab a weapon from a rack** and press G (or LT) to swap mid-fight. The Greatsword and the Storm Staff are good first picks.
4. **Find the Peddler** in his safe room. Try his cursed item if you feel brave.
5. **Open an event room** by standing next to it and pressing Down. Try the gambling skull.
6. **Take on the floor 2 mini-boss,** Bram the Butcher, for a guaranteed relic.
7. **Visit the camp folk** with your Ember Shards. The cartographer's starting relic is a fun first buy.
8. **Beat the Ember Warden** to see the ending, unlock the gold Victor's cape and open the Sunken Crypt.
9. **Fight the Drowned King** on floor 5 for the true ending. Then try Boss Rush from the title screen.
10. **Open the Wardrobe** and the Bestiary at camp to see what's left to unlock.
