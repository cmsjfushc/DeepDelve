# Deepdelve Roadmap

Instructions for Claude Code. Work through these tasks **in order, one at a time**.

## How to work through this list
1. Find the first task below that is still `- [ ]` (not done).
2. Do that task completely. Match the game's existing art style, sound style and code style.
3. Test it: start the game with the "deepdelve" server in `.claude/launch.json` (port 5173), check the browser console has no errors, and check that the feature works and nothing else broke.
4. Save a checkpoint: if this folder is a git repo, commit with the task name as the message. If it isn't, run `git init` first (before Task 1). Never delete or overwrite old commits.
5. Change that task's `- [ ]` to `- [x]` in this file and add one short line under it saying what you did.
6. Go straight on to the next unchecked task. Don't stop to ask unless something is truly blocked or a choice would be very hard to undo.
7. If a task fails or breaks the game and you can't fix it, roll back to the last commit, mark it `- [!]` with a note on why, and move on.
8. Keep save data working: don't wipe the player's existing save (`deepdelve4-save` in localStorage). If the save format must change, migrate old saves.

---

## Tasks

- [x] **1. Split the code into files.** Split index.html into separate JS files (audio, art/rigs, enemies & AI, bosses, player, UI/hub, main loop) loaded with plain `<script>` tags. Don't change any gameplay. Confirm everything still works exactly the same.
  - Moved the one inline script into 13 ordered files in `js/` (core, audio, state, level, art, world, player, enemies, ui, render, bosses, foes, main), with the code itself unchanged. Git isn't installed on this PC, so checkpoints are folder snapshots in `.checkpoints/` instead of commits.

- [x] **2. Gamepad support.** Add gamepad support using the Gamepad API: move, jump, attack, roll, special, potion, pause. Show the right button prompts in toasts and the hub when a controller is being used.
  - Added `js/gamepad.js`: stick/D-pad move, A jump, X/RT attack, B/LT roll, Y special, LB flask, View skills, Menu pause, right stick aims; D-pad/A/B drive the camp, skill tree and pause menus (LB/RB change difficulty at camp); rumble when hit. All prompts (HUD, toasts, hub, intro skip, info panel) switch between keyboard and controller labels.

- [x] **3. Settings menu.** Add a Settings menu reachable from the pause screen: master/music/SFX volume sliders, screen shake on/off, fullscreen toggle, and key rebinding. Save settings to localStorage.
  - Added `js/settings.js`: a real pause menu (Resume, Settings, Skill tree, Abandon run) and a Settings screen (also on the camp screen) with master/music/SFX sliders on their own audio buses, screen shake and fullscreen toggles, and per-action key rebinding (add/remove/replace keys; stolen keys move with a notice; Esc/Enter/1-3 stay fixed). Saved as `deepdelve-settings`.

- [x] **4. Knight parry.** Give the Knight a parry: pressing block right before an enemy hit negates it, staggers the enemy and slows time briefly. Add a satisfying sound and flash. Pick a free key that doesn't clash with existing controls, and add it to gamepad and rebinding too.
  - Knight raises his blade on F / I (RB on a controller, rebindable): a hit in the first 0.2 s while facing it is negated with a ringing clang, white flash, sparks and ~1 s of slow motion; the attacker is staggered and your next sword hit is a guaranteed "Riposte" crit. Works on arrows and Gorrak's hook too; a whiffed parry has a short cooldown.

- [x] **5. Floor hazards.** Add hazards that fit each floor's theme: swinging blades in the Gatehouse, collapsing floors in the Cellars, bone-spike traps in the Ossuary, fire vents in the Ember Vault. They should be fair: clearly telegraphed and avoidable.
  - New `js/hazards.js`: lit pendulum blades with a dashed sweep guide and creak/whoosh (40% max HP; roll through them); cracked-stone bridges and false floors that shake and drop half a second after you stand on them (run across) and regrow; bone spikes that rattle and glow for 0.7 s before bursting (instant kill, like other spikes); fire vents that hiss and spark before a flame column (35% max HP). Hazards hurt enemies too. Saved as one checkpoint with Task 4 (`.checkpoints/05-parry-and-hazards`).

- [x] **6. New enemies.** Add 2 new enemies per floor that force different tactics, e.g. a shielded skeleton that must be hit from behind, and a goblin shaman that heals other enemies. Each needs art, animation, AI, sounds and blood color matching the existing enemies.
  - New `js/foes2.js` with 8 foes, each with its own art, animation, AI, sounds and blood: Gatehouse crossbowman (red sight line that locks, then a fast bolt; hit it to break aim) and goblin shaman (green tether heals wounded foes, homing hex orbs); Cellars plague bloat (swells and bursts into a poison cloud) and burrower (hidden under a moving dirt mound, erupts beneath you, digs back down); Ossuary revenant (collapses into bones and rises again unless you smash the pile) and banshee (phased and untouchable until it screams); Ember Vault cinder imp (lobs fireballs that leave burning ground) and furnace golem (armored to 25% damage until its slam opens its core for 2.2×).

- [x] **7. Modifier cards between floors.** Between floors, let the player pick 1 of 3 random cards (e.g. "arrows pierce", "+30% speed but -20 max HP", "enemies drop bombs on death"). Make 20 cards, some class-specific. Show chosen cards in the pause screen.
  - New `js/cards.js`: after each floor's exit door a "Choose a boon" screen deals 3 animated cards (click, 1/2/3 or controller). 20 cards: 6 boons, 8 pacts with a drawback (Glass Cannon, Quicksilver, Cursed Gold, Greed…) and 2 per class (Shield Wall, Bladestorm, Bodkin Points, Hunter's Rain, Wildfire, Searing). Effects include powder kegs from slain foes, thorns, Bloodrush speed on kills and Executioner. Cards last the run and are listed on the pause screen.

- [x] **8. Rogue class.** Add a 4th class, the Rogue: daggers, fast combos, a backstab bonus, and a smoke-bomb special that turns you invisible briefly. Match the existing art style, give it 6 weapon tiers, its own skill tree, cape color and hub preview.
  - New `js/rogue.js`: a hooded Rogue with twin daggers (press 4 at camp). A three-stab combo ends in a double-dagger finisher. Hits from behind are backstabs (x1.75). The Smoke Bomb hides you for 3 s, so normal foes lose you, and your next hit is a guaranteed crit "Ambush". 6 dagger tiers from Rusty shiv to Nightglass, each drawn differently. Skill tree branches: Knives, Shadows and Smoke. A dark violet cape, 2 Rogue cards, and older saves gain a Rogue slot automatically.

- [x] **9. Run stats screen.** At the end of a run, show: time, kills by enemy type, damage dealt/taken, gold earned, cards picked, and cause of death.
  - New `js/stats.js`: tracks each run and shows a panel on the death or victory screen with time, floor reached, damage dealt and taken, gold earned, hero level, kills by type (bosses highlighted in gold) and the boons picked. Enemy deaths now name the killer, e.g. "Killed by an ogre" or "Slain by Gorrak".

- [x] **10. Achievements.** Add 15 achievements (e.g. beat Gorrak without potions, clear a floor with no damage, reach level 10 with each class, win with the Rogue) with a popup when unlocked and a list in the hub.
  - New `js/achievements.js`: 15 achievements, including Iron Stomach (beat Gorrak without a flask), Untouched (a floor with no damage), level 10 with each of the 4 classes, Shadow's Triumph (win as Rogue), Butcher, Unbreakable and Damned Soul. Unlocking one slides in a gold popup with a chime. The camp screen has an "Achievements n/15" button that lists them with unlock dates. They are stored in the save as `save.ach`, and existing level-10 heroes get credit on load.

- [x] **11. Daily Run mode.** Add a Daily Run: everyone gets the same seeded dungeon for the day (seed from today's date), one attempt per day, and show the best daily scores from previous days on the hub.
  - New `js/daily.js`: a Daily Run panel at camp. Each floor's layout, foes, traps, chests and boon offers come from a seed built from the date, so everyone gets the same keep that day; combat stays random. It uses fixed Sellsword difficulty, one attempt per day (counted from the start, so refreshing doesn't reset it), and it never moves your checkpoints. Score = floor x1000 + kills x15 + gold, plus a win and time bonus. The 5 best daily scores are listed. Stored as `save.daily`.

- [x] **12. Balance pass.** Go through all four bosses and the new enemies for every class (including the Rogue) at the level a player is likely to be. Write a short balance report at the bottom of this file, then tune the numbers so no class/boss pairing is far too easy or far too hard.
  - Measured every class against every boss and the new enemies at the level and gear expected on each floor (see Balance report below). Later bosses were dying about twice as fast as Gorrak, so boss health and damage now rise with depth. The Pyromancer's base damage went up, the Rogue gained a little health and the furnace golem hits a little softer.

---

## Final step
When every task is `- [x]` or `- [!]`, write a short summary at the bottom of this file: what was added, anything marked `- [!]` and why, and anything the player should test by hand.

---

## Balance report (Task 12)

**Method.** I modelled a typical player on each floor, using the game's own `stats()` code:

| Floor | Level | Weapon tier | Armor | Damage skill ranks |
|---|---|---|---|---|
| 1 | 3 | 1 | Padded | 1 |
| 2 | 5 | 2 | Chainmail | 2 |
| 3 | 7 | 3 | Chainmail | 3 |
| 4 | 9 | 4 | Scale | 3 |

Sustained damage comes from the real attack timings:
- **Knight:** the 3-hit combo.
- **Ranger:** tapped arrows.
- **Pyromancer:** firebolts.
- **Rogue:** the 3-stab combo, with no backstabs counted.

Crits are included, and so is the 0.8x penalty on ranged hits against bosses. "Time to kill" assumes nonstop attacking, so a real fight takes about 2-3 times as long once dodging is counted. "Hits" is how many boss hits kill that hero.

**Before tuning.**
- **Boss health didn't keep up with the player.** Player damage grows about 2.7x from floor 1 to floor 4, but boss health only went from 420 to 650.
  - The fights got shorter the deeper you went: the Knight killed Gorrak in 8.3 s but the Ember Warden in 4.7 s.
  - The final boss was the easiest boss for every class.
- **Boss damage didn't rise with depth either.** The Knight could take 10 hits from the Warden.
- **The Pyromancer was weakest.** It dealt about 70% of the Knight's damage, at 96 vs 137 per second on floor 4, and was the slowest on every boss.
- **The furnace golem hit too hard.** It killed squishy classes in 4 hits on floor 4.
- **The other new enemies were fine.** All die in under 1 s of focused damage and need 7 or more hits to kill you, except the golem, which is meant to be a mini-elite.

**Changes.**

| What | Before | After |
|---|---|---|
| Mother Vermin health / damage | 460 / 16 | 620 / 18 |
| Bone Abbot health / damage | 520 / 18 | 800 / 21 |
| Ember Warden health / damage | 650 / 22 | 1000 / 25 |
| Pyromancer base damage | 13 | 15 |
| Rogue health | 85 | 90 |
| Furnace golem damage | 24 | 20 |

Gorrak stays as he was, as the baseline.

**After tuning** (time to kill in seconds, then hits to die):

| | Gorrak | Mother Vermin | Bone Abbot | Ember Warden |
|---|---|---|---|---|
| Knight | 8.3 s / 9 | 8.3 s / 10 | 7.4 s / 9 | 7.3 s / 8 |
| Ranger | 10.3 s / 6 | 9.9 s / 7 | 8.6 s / 6 | 8.3 s / 6 |
| Pyromancer | 9.5 s / 6 | 10.1 s / 7 | 9.5 s / 6 | 9.8 s / 6 |
| Rogue | 10.1 s / 6 | 9.4 s / 7 | 8.0 s / 6 | 7.6 s / 6 |

- **Bosses:** every class and boss pairing now falls within 7-10 s, and no hero survives more than 10 boss hits.
- **Knight:** the tank, with more hits but melee range.
- **Ranger and Pyromancer:** they trade health for range.
- **Rogue:** sits in between, and backstabs and Ambush crits push it ahead when played well.
- **Golem:** now takes 5 hits to kill squishy heroes instead of 4.

These are paper numbers. A real fight depends on dodging and boss attack patterns, so see the hand-test list below.

---

## Summary

**What was added**

| # | Feature | Where |
|---|---|---|
| 1 | The single 2,000-line page is split into ordered script files | `js/` |
| 2 | Full gamepad support with controller button prompts and menu navigation | `js/gamepad.js` |
| 3 | Pause menu and Settings: volume buses, shake, fullscreen, key rebinding | `js/settings.js` |
| 4 | Knight parry with slow motion and Riposte crits | |
| 5 | Floor-themed hazards: blades, collapsing floors, bone spikes, fire vents | `js/hazards.js` |
| 6 | Eight new enemies, two per floor | `js/foes2.js` |
| 7 | 20 modifier cards picked between floors (22 with the Rogue's) | `js/cards.js` |
| 8 | The Rogue class: twin daggers, backstabs, Smoke Bomb, 6 weapon tiers and a skill tree | `js/rogue.js` |
| 9 | End-of-run stats panel and named causes of death | `js/stats.js` |
| 10 | 15 achievements with popups and a camp list | `js/achievements.js` |
| 11 | Seeded Daily Run with one attempt per day and a scores list | `js/daily.js` |
| 12 | Balance pass, with the report above | |

**Saves.** The player's `deepdelve4-save` is kept. New data is only added alongside the old (`ach`, `daily`, a `rogue` hero slot), so older saves load as before. Settings are stored separately as `deepdelve-settings`.

**Marked `- [!]`:** none.

**One deviation:** Git isn't installed on this PC, so each checkpoint is a dated folder snapshot in `.checkpoints/` instead of a commit. Nothing was ever overwritten.

**Please test by hand.** Automated tests ran every feature with no console errors, but feel and fairness need a human:
1. **Whole runs:** play a full run with each of the 4 classes on Sellsword. Do the boss fights feel fair now that the later bosses have more health?
2. **Rogue:**
   - Backstabs: get behind a goblin or shieldbearer.
   - Smoke Bomb: foes should lose track of you, and your next hit should be an "Ambush".
   - Note that bosses ignore the smoke on purpose.
3. **Parry timing:** the Knight's parry window is 0.2 s, on F / I or RB. Try it against goblins, arrows and Gorrak's hook.
4. **Hazards:** are blade swings and vent warnings readable in the dark? Crumbling bridges on floor 2 should be crossable at a run.
5. **Cards:** try Glass Cannon, Quicksilver and Powder Kegs. Do any feel too strong?
6. **Daily Run:** start it once. You can't start a second attempt that day, and the next day's keep should be different.
7. **Controller:** if you have one, check menus, the card picks and the achievements list.
8. **Sound:** the new sounds include the parry clang, smoke bomb, foe sounds and the achievement chime. Check they aren't too loud.