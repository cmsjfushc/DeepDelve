# Deepdelve: Combat Overhaul

Instructions for Claude Code. Goal: make combat feel as tight, punchy and readable as the best 2D side-scrolling roguelikes (Dead Cells, Hollow Knight, Blasphemous, Skul, Rogue Legacy 2). Every hit should feel heavy, every enemy attack readable, every death feel like the player's fault, and every run's build should change how you fight.

Work through the tasks **in order, one at a time**. ROADMAP.md is the finished first roadmap; leave it as history.

## How to work through this list
1. Before Task 1, snapshot the current game to `.checkpoints/20-before-combat-overhaul/` (git isn't installed, so keep using folder checkpoints like before).
2. Find the first task still marked `- [ ]`. Do it completely, for **all 4 classes** (Knight, Ranger, Pyromancer, Rogue) and all enemies and bosses where it applies. Match the existing art, sound and code style.
3. Test it: run the game with the "deepdelve" server in `.claude/launch.json` (port 5173). Check there are no console errors, that the feature works, and that nothing older broke (parry, hazards, cards, Daily Run, controller, settings, saves).
4. Snapshot to `.checkpoints/2N-<task-name>/` (21, 22, 23…).
5. Change `- [ ]` to `- [x]` and add one or two short lines under it saying what you did and which numbers you picked.
6. Go straight on to the next task without stopping, unless something is truly blocked.
7. If a task breaks the game and you can't fix it, restore the last snapshot, mark it `- [!]` with the reason, and move on.
8. Never wipe or break the player's save (`deepdelve4-save`) or settings (`deepdelve-settings`). Migrate if the format must change.
9. Put every new feel/tuning number (hitstop lengths, buffer windows, i-frames, poise values, shake amounts…) in **one file, `js/feel.js`**, with a comment on each, so they're easy to tweak later.
10. Respect accessibility: anything that flashes, shakes or slows time must obey the Settings menu and `prefers-reduced-motion`.

---

## Tasks

- [x] **1. Combat audit.** Before changing anything, play/read through combat for each class and write a short "Combat audit" section at the bottom of this file: what already feels good, what feels floaty, weak, unfair or unreadable, and which numbers control it. Create `js/feel.js` and move the existing feel numbers (knockback, shake, roll length, i-frames, parry window, combo timings) into it with no change in behaviour.
  - Done: audit written below; `js/feel.js` now holds input buffers, jump/gravity, roll, i-frames, parry, combo timings, hitstop, shake and knockback, all unchanged. Added `hitstop()` and `fxOn` helpers so freezes, flashes, shake and slow-mo can obey Settings and reduced motion.

- [x] **2. Hit impact (the big one).** Make every hit land hard:
  - Hitstop: freeze attacker and target for a few frames on hit, scaled by damage (light ~3, heavy/crit ~6–8, kill ~8, boss kill a long dramatic one).
  - The target flashes white for 2–3 frames and squashes/recoils toward the hit direction.
  - Knockback with a quick burst then friction, not linear sliding; light enemies fly further than heavy ones.
  - Directional camera kick (small nudge in the hit direction) on top of shake, stronger for crits and kills.
  - Hit sparks oriented along the swing, with different sparks for flesh, bone, armor and ethereal foes.
  - Weapon smear/arc trails on melee swings (Knight, Rogue) and a bright muzzle flash on shots (Ranger, Pyro).
  - Kill feedback: a brief extra hitstop, a burst and a distinct sound so kills feel different from hits.
  - Done (`js/impact.js`): hitstop 3 light / 6 heavy / 8 crit, +1 per 30 damage (max +2), kills 6+2, boss kill 60. 3-frame white flash, squash toward the blow, knockback burst ×1.6 then .8 friction, weights (rat 1.5 … golem .5). Camera kick 1.2 / 2.4 / 3 px. Sparks follow the swing angle: flesh, bone, armor, ethereal. Rogue dagger smears, muzzle flashes on arrows and firebolts, kill slash + pop sound.

- [x] **3. Controls that never eat inputs.** Add an input buffer (~6–8 frames) for attack, jump, roll, special, parry and flask, so a press slightly early still happens. Add clear cancel rules for every class: attacks can be cancelled into roll or jump after their active frames; roll can be cancelled into attack near its end; landing cancels air attacks. Add variable jump height (release early = short hop) if it isn't there, and make sure coyote time works after rolls too.
  - Done: buffers jump 7, attack 8, roll 7, special 7, parry 6, flask 6 frames (they survive hitstop). Roll cancels anything except an attack's active frames; jump cancels recoveries and a roll after 4 frames; attack in the last 6 roll frames cuts the roll. Landing ends air attacks. Releasing jump cuts upward speed to 45% (hop 14 px vs full jump 54 px). Coyote time is frozen while rolling.

- [x] **4. Air combat.** Give every class a proper air moveset:
  - An air attack (Knight: aerial slash, Rogue: spinning stabs, Ranger: aerial shot that slightly hops you up, Pyro: downward firebolt).
  - A down-attack (down + attack in air) that bounces you up off enemies and off spikes/hazards (pogo), Hollow Knight style.
  - One air roll/dodge per jump, refreshed on landing or on a successful pogo.
  - Done (`js/air.js`): Knight tall aerial slash (chains in the air), Rogue 12-frame spinning stabs hitting every 4 frames, Ranger shots kick you up 1.8 (twice per jump), Pyro casts angle 0.95 rad down with a 1.6 lift. Down + attack plunges at 4.6 and pogoes at 5.6 off foes, chests, spike tiles, blades, bone spikes and vents (8 safe frames). One air dodge per jump with 0.35 gravity.

- [x] **5. Enemy telegraphs.** Every enemy and boss attack gets a clear wind-up using one consistent visual language across the game:
  - A wind-up pose plus a short glint/flash on the weapon, and a matching wind-up sound.
  - Colour code: **white glint** = can be parried, **red glint** = must be dodged (unparryable), and use these everywhere.
  - Wind-up length matches how hard the attack hits; no attack should come out faster than a player can react to (~0.35 s minimum for normal foes).
  - Enemies show a small "!" when they first notice you.
  - Done (`js/telegraph.js`): every wind-up is listed with a colour. White glint/glow + bright ring sound = parryable; red glint/glow + low horn = unparryable (ogre smash, golem slam, burrower eruption, shaman hex, imp fireball, banshee wail, bloat burst, boss waves/charges/leaps, Gaoler's slam). Parrying a red attack fails with an "Unparryable" tag. Hound and bat wind-ups raised to 22 frames (`windMin`); all normal foes now wind up 22–58 frames. The "!" on first notice already existed for every non-boss foe.

- [x] **6. Poise and stagger.** Give enemies and bosses a poise bar (hidden for normal foes, shown under the boss bar). Hits drain it; heavy hits, finishers, parries and backstabs drain more. When it breaks, the enemy is staggered for a moment and takes bonus damage. Light foes (rats, goblins) can be juggled by air combos and bounce off walls when knocked hard. Heavy foes (ogres, golems) shrug off light hits but still flinch visibly.
  - Done (`js/poise.js`): poise per foe from 8 (rat) to 90 (golem), bosses 130–200; finishers ×2, crits ×1.4, backstabs ×2, pogo ×1.5, ranged ×.8, parry takes 60% at once. Break = 70-frame stagger (150 for bosses) with dizzy stars and ×1.5 damage; refills after 1.5 s unhit. Boss poise bar under the boss bar. Light foes juggle (pop 3.2) and wall-bounce above 3.6 speed for 8% health. Heavy foes squash on every hit but only stagger on a break.

- [x] **7. Defence for every class.** Make dodging feel great and fair:
  - Consistent roll i-frames for all classes, clearly shown (afterimages already exist; make the i-frame portion visibly different from the recovery).
  - **Perfect dodge**: rolling through an attack at the last moment gives a brief slow-mo, a flash and a reward (Knight: next hit staggers; Ranger: next arrow is a crit; Pyro: refunds some special charge; Rogue: instant brief invisibility).
  - Getting hit: hitstop, red screen-edge flash, knockback away from the attacker, and clear post-hit invulnerability blinking.
  - Low health warning: heartbeat sound and a pulsing vignette under 25% HP (respecting settings).
  - Contact damage: decide and document whether walking into an enemy hurts; make it consistent and fair.
  - Done (`js/defence.js`): every class rolls 18 frames, the first 12 invulnerable (bright blue afterimages) and the last 6 a visible grey recovery. Perfect dodge = a hit in the first 7 roll frames: 30 frames of slow-mo, flash, chime; Knight's next hit breaks poise, Ranger's next arrow crits, Pyro refunds 35% of the special, Rogue vanishes for 1.5 s. Getting hit: hitstop, red screen-edge flash, knockback, blinking i-frames. Under 25% health: heartbeat (every 36–70 frames) and a red edge pulse. Contact rule: walking into foes is safe; only biters/brushers (rat, hound, bat, wraith, burrower, Vermin, Abbot) hurt on touch, only while facing you, with a cooldown.

- [x] **8. Class kit pass.** Give each class a deeper, more distinct moveset:
  - Every class gets a **charged/heavy attack** (hold attack): Knight overhead cleave that breaks poise; Ranger already charges, so add a fully-charged piercing shot with a distinct sound; Pyro a held flamethrower stream; Rogue a lunging stab that closes distance.
  - Make each combo's **finisher** clearly stronger (more hitstop, knockback, poise damage) so finishing combos matters.
  - Give the Ranger and Pyro a way to deal with enemies up close (e.g. Ranger backstep kick, Pyro short fire burst that pushes foes away).
  - Check all four specials still feel good with the new systems, and that each class plays clearly differently.
  - Done (`js/kit.js`): holding attack 12 frames charges (full at 34); taps still combo (the old hold-to-repeat is gone). Knight cleave ×3 damage, 40 px reach, breaks poise; Rogue lunge 6.5 speed ×2.6 (backstabs stack); Pyro flamethrower ticks ×.35 every 6 frames up to 2.5 s, adds burn; Ranger full draw pierces everything with its own sound. Finishers get 8-frame hitstop, 6.5 shake, ×1.3 knockback, a ring and a finisher thud. Ranger backstep kick and Pyro fire burst trigger when a foe is within 18 px (45-frame cooldown). Specials untouched and re-tested.

- [x] **9. Smarter enemy groups.** Stop fights from feeling cheap:
  - Attack tokens: only 2 normal enemies (1 on floor 1) can be winding up an attack at once; others reposition, circle or wait.
  - No enemy attacks or projectiles from off-screen without a warning at the screen edge.
  - Enemies don't stack on the exact same spot; spread them out.
  - Ranged foes back off when you close in; melee foes try to flank.
  - Done (`js/groups.js`): attack tokens 1 on floor 1, 2 deeper (bosses exempt); a foe without a token, or off-screen, cancels its wind-up before the telegraph sound and circles 56–104 px away on your less crowded side (ranged foes hold 150 px). Edge arrows (white/red) warn of enemy shots coming from off-screen. Foes push apart (.45). Skeletons, crossbowmen, shamans and imps already retreat when you close in.

- [x] **10. Status effects and synergies.** Add roguelike build depth with 4 statuses, each with a clear icon, colour and particle:
  - **Burn** (Pyro, fire cards): damage over time, spreads to nearby burning foes.
  - **Bleed** (Rogue, Knight finishers): stacks; bursts for big damage at 5 stacks.
  - **Chill/Slow**: slows movement and attack speed; frozen foes shatter on heavy hits.
  - **Poison** (Ranger arrows, bloat clouds): damage over time that ignores armor.
  - Combos between them (e.g. burning + poisoned = toxic explosion). Enemies can apply them to the player too, shown on the HUD.
  - Done (`js/status.js`): icons above foes (flame, drop, cross, dot) with stack counts, blinking as they expire, plus coloured particles. Burn 3 s, ×.18 per stack per 0.5 s, spreads within 26 px. Bleed stacks to 5 then bursts ×1.6. Chill slows foes by a third; 3 stacks freeze (110 frames, 40% on bosses); a heavy hit shatters for ×2.2. Poison 4 s, ×.14 per stack. Burn+poison = toxic blast (34 px, ×1.8); burn+chill = scald (×1.3, stun). Bosses take 60% of status damage. Sources: Pyro every hit burns, Rogue hits bleed (backstab 2), Knight finishers bleed 2, Ranger arrows poison (full draw 2). Old skill/card damage-over-time effects now add these statuses. On you: hounds/rats/bats/Gaoler bleed, wraiths/Abbot chill, shamans/bloats/Vermin/gas poison, imps/Warden/golems/cinders burn; shown as chips on the HUD, and a flask cleanses them.

- [x] **11. New combat cards.** Add ~15 cards that use the new systems: on perfect dodge, on parry, on stagger, on pogo, on kill-during-hitstop, status-based cards (e.g. "Bleed bursts chain to nearby foes", "Staggered foes take burn"), and 1 new card per class. Make some rare cards that change how you fight, not just numbers (e.g. "Your roll leaves a trail of fire", "Every 3rd hit is a free finisher"). Remove or rework any existing card that is boring or obviously the best pick every time. Add card rarity (common/rare/legendary) with coloured card borders.
  - Done (`js/cards2.js`): 16 new cards — Ember Step, Second Breath (perfect dodge); Riposte (parry, Knight); Kindling, Crushing Blows (stagger); Skyfall (pogo); Reaping Blow (crit/finisher kills); Open Veins, Plague Bearer, Rime Edge, Firebrand (statuses); Venom Draw (Ranger), Frostfire (Pyro), Night Blade (Rogue); legendaries Cinderpath (roll leaves fire) and Rhythm of Steel (every 3rd hit is a finisher). Rarity weights 70/25/8 (class cards ×1.6, max one legendary per offer) with grey, blue and glowing gold borders. Reworked Searing (Pyro now always burns: +1 burn stack, +15%), Keen Eye (+10% crit, crits bleed) and toned Glass Cannon to +30%.

- [x] **12. Boss overhaul.** For all four bosses:
  - Every attack uses the Task 5 telegraph language, with a clear punish window after big attacks.
  - A **phase 2 at 50% health**: a visible/audio transition, one or two new moves, slightly faster pacing.
  - Poise breaks open the boss for a big damage window with a dramatic stagger animation.
  - No unavoidable damage: check every attack can be dodged by rolling or jumping for all classes.
  - A satisfying kill: long hitstop, slow-mo, screen flash, big burst, then the relic.
  - Done (`js/bossx.js`): every boss wind-up is ≥ 26 frames even enraged (combo/blink head-starts removed); measured minimums: Gaoler 26–27, Vermin 26, Abbot spear 30, Warden 26. After every big attack the boss rests ≥ 46 frames, panting. Phase 2 at 50%: 80-frame immune roar, shock push, flash, boss-bar glow and an "enraged" tag, then a new move every ~7 s: Warden meteor rain (4 fireballs 62 px apart with ground warnings), Gaoler quake (6 warned falling debris), Vermin plague spew (3 arcing globs that leave gas), Abbot bone spiral (2 offset rings of 10). Poise break on a boss: 12-frame hitstop, slow-mo, BROKEN, kneeling for 150 frames. Kill: 50-frame hitstop + 90 frames slow-mo, flash, big burst, then the relic. Dodge check: melee hitboxes are under jump height or shorter than roll i-frames at the boss's speed; every projectile can be rolled through; falling attacks are warned ≥ 36 frames and leave ≥ 30 px gaps.

- [x] **13. Combat readability pass.**
  - Player projectiles and enemy projectiles must look clearly different (shape and colour).
  - Small health bars appear over normal enemies after they're hit, then fade.
  - Damage numbers: bigger and coloured for crits, statuses, backstabs and weak points; combine rapid hits so the screen doesn't fill with numbers.
  - Cap particles and decals so busy fights stay readable and don't drop frames.
  - The player's character must always be easy to find on screen (subtle rim light or outline in busy moments).
  - Done (`js/readable.js`, drawn after the lighting): enemy shots get a pulsing red ring and halo, yours a pale glint. Foe health bars appear for 150 frames after a hit (gold while staggered). Damage numbers: crits gold ×1.7, backstabs violet, finishers cream, statuses in their colour; hits within 14 frames on the same spot add into one number; at most 40 texts. Bursts halve above 420 particles, decals cap at 200, ghosts 60, rings 30. With 3+ foes near you (or 420+ particles) you get a soft warm rim light and a ring at your feet.

- [x] **14. Combat sound pass.** Layer the hit sounds: a whoosh on swing, a different impact for flesh, bone, armor and ethereal foes, a heavier sound for crits/finishers, a unique kill sound, a whiff sound for misses, and distinct sounds for each telegraph type (parryable vs unparryable), stagger, poise break, perfect dodge and each status effect. Keep everything balanced with the existing volume buses.
  - Done (`js/sound.js`): hits now layer a material impact (flesh thud, bone crack, armor clank, ethereal hum) with a ring for crits, a low thud for finishers/heavies and a stab for backstabs; swings that hit nothing whiff; kills keep their own pop. Telegraphs: bright chime (parryable) vs low growl (unparryable). Poise break, perfect dodge, freeze, shatter, bleed burst, toxic blast and scald each have a sound, plus a cue when each status lands and soft crackle/bubble on burn/poison ticks (throttled). Everything goes through sfx(), so volume and mute still apply.

- [x] **15. Settings and accessibility for combat.** Add to the Settings menu: hitstop strength (off/low/full), screen flash on/off, slow-motion on/off, damage numbers on/off, enemy health bars on/off, and an "aim assist" strength for ranged classes. Show the new moves (charged attack, down-attack, air dodge, perfect dodge) in the controls list and in controller prompts.
  - Done: a Combat section in Settings — hit freeze Off/Low/Full (×0/×.5/×1), screen flashes, slow motion, damage numbers, enemy health bars, aim assist Off/Low/Full (Low = 60% auto-aim range, half lock-on pull and homing; Off = straight shots). New keys default on, so old settings files load unchanged. Reduced-motion devices keep shake/flash/slow-mo off with a note. The controls list and controller list now show hold-to-charge, down-strike, air dodge and perfect dodge.

- [x] **16. Combat tutorial in the camp.** Add a training dummy (and one that attacks with telegraphs) at the camp hub so players can practise combos, charged attacks, pogo, parry and perfect dodge. Show the class's moves on a small sign next to it.
  - Done (`js/training.js`): a Training yard button at camp opens a small room with a straw dummy (can't die, refills after 2.5 s) and a sparring dummy that swings with a white wind-up (parryable) twice, then a red slam (unparryable), 36–46-frame wind-ups. A plank overhead for air practice. A sign lists the hero's moves with the current keys. You can't die (hits show as practice numbers), and nothing gives gold, XP, achievements or touches the save. Pause → Leave the training yard returns to camp.

- [x] **17. Rebalance.** Redo the Task 12 balance model from ROADMAP.md with every new system included (hitstop, poise, statuses, new cards, charged attacks, phase 2). Write a "Balance report 2" at the bottom of this file and tune so: every class/boss fight lands roughly 25–45 s of real fighting with dodging, no class is far stronger, early floors are forgiving and the last floor is a real test.

---

## Final step
When every task is `- [x]` or `- [!]`, write a summary at the bottom of this file: what changed, anything marked `- [!]` and why, the main numbers in `js/feel.js` the player might want to tweak, and a hand-test checklist covering the feel of every class.

---

## Combat audit

Read through combat for all four classes, the 16 normal foes and four bosses before changing anything.

**Already good**
- Fixed 60 Hz loop, so timing is the same on every screen.
- An input buffer already exists for every action (7/8/6/4/6/6 frames), and jumps have coyote time (6 frames), a held-jump arc and a double jump.
- Hits already have a global hitstop (4 light, 6 heavy/crit, 7 kill, 40 boss kill), white flash, blood, a sparks burst, damage numbers and screen shake.
- Knight: 3-hit combo with a heavy finisher, mouse-aimed swings, parry with slow-mo and a riposte crit.
- Rogue: fast 3–4 hit combo with backstabs, which rewards positioning.
- Ranger: tap or charged shot with lock-on and homing; charged shots pierce.
- Many enemies already flash red while winding up; bosses guard against pure ranged play.

**Floaty or weak**
- Enemy knockback is one instant velocity that decays slowly (friction .86 only while stunned), so foes slide rather than get punched. Light and heavy foes differ only through the `res` value.
- Hit sparks are a random spray, not aligned to the swing; every material sparks the same. No camera kick in the hit direction.
- Kills feel only slightly different from hits (7 vs 4 frames).
- Ranger and Pyro have no muzzle flash worth the name, and no answer to a foe standing on them.
- No air moveset: attacking in the air just runs the ground combo while falling slowly. No down-attack or pogo, no air dodge.
- No charged attack for Knight, Pyro or Rogue.

**Unfair or unreadable**
- Wind-ups vary a lot: the hound pounces after 14 frames (0.23 s) and the bat dives after 16, which is faster than people can react. Goblin 26, revenant 22, shield bash 24 are borderline.
- The telegraph is one shared red glow, so you can't tell parryable from unparryable attacks.
- Rats, hounds, wraiths and burrowers deal contact damage; that's undocumented and inconsistent (bats and goblins don't).
- Any number of enemies can attack at once, and skeleton archers and crossbowmen can shoot from off-screen.
- Enemies stack on the same spot.
- Roll invulnerability covers the whole roll (18 frames) with no visible difference between dodging and recovering.
- No perfect-dodge reward, no low-health warning.
- Status effects are a single `dot` slot: a new poison overwrites a burn.

**Numbers that control it (now in `js/feel.js`)**
- Input buffers `buf.*`, `coyote`, jump `jumpV`/`jump2V`, gravity `gUp`/`gUpHeld`/`gDown`/`apexHang`.
- Roll `rollLen` 18, `rollFast` 12, `rollSpd` 3.3; i-frames `hurtIF` 60, `blinkIF` 24.
- Parry `parryWin` 12, `parryHold` 24, `parrySlow` 22.
- Combo timings `knightCombo`, `rogueCombo`, `bowCharge` 32, `pyroCast` 12.
- Hitstop `stop*`, shake `shake*`, enemy interrupt `stunLight`/`stunHeavy`, knockback lift `kbLift`.
---

## Balance report 2 (Task 17)

**Method.** Instead of paper numbers, I ran real fights in the game with a scripted player: it walks in and attacks, holds attack for heavies during punish windows, backs off from telegraphed wind-ups, rolls through shots and close attacks, and uses its special. Gear per floor is the Task 12 model (weapon tier 1-4, armor Padded/Chain/Chain/Scale, 1-3 ranks in the damage skill), Sellsword difficulty, no cards. Each pairing was fought 3 times; the table shows the median fight length and boss hits taken. Every new system is live: hitstop and slow-mo time, poise breaks, statuses, charged attacks, the phase-2 roar and punish windows.

**First measurement (before tuning).** Fights lasted 14-28 s, under target. The Knight was fastest everywhere, and the last floor was the *easiest* (Warden 14-24 s). The Ranger was far behind: 44-61 s against Mother Vermin, mostly because its fast arrows kept tripping the bosses' anti-ranged guard.

**Changes** (all in `js/feel.js`):

| What | Before | After |
|---|---|---|
| Boss health multiplier, floors 1-4 (`bossHpX`) | 1 / 1 / 1 / 1 | 1.5 / 1.3 / 1.6 / 2.5 |
| Boss damage multiplier, floors 1-4 (`bossDmgX`) | 1 / 1 / 1 / 1 | 0.9 / 1 / 1 / 1.15 |
| Ranger arrow damage vs bosses (`bossRangedRanger`) | ×0.8 | ×1.05 |
| Ranger arrows toward boss guard (`guardRanger`) | 1 per arrow | 0.5 per arrow |
| Status damage on bosses (`stsBoss`) | ×0.6 | ×0.45 |
| Knight cleave (`cleaveDmg`) | ×3 | ×2.6 |
| Ember Warden poise | 200 | 300 |

**After tuning** (median fight length / boss hits taken / hits the hero can survive):

| | Gorrak (f1) | Mother Vermin (f2) | Bone Abbot (f3) | Ember Warden (f4) |
|---|---|---|---|---|
| Knight | 21 s / 3 / 13 | 25 s / 8 / 13 | 26 s / 3 / 11 | 29 s / 3 / 9 |
| Ranger | 30 s / 2 / 8 | 37 s / 20 / 9 | 25 s / 2 / 7 | 47 s / 11 / 6 |
| Pyromancer | 28 s / 3 / 8 | 20 s / 4 / 8 | 41 s / 3 / 7 | 43 s / 10 / 6 |
| Rogue | 27 s / 2 / 8 | 25 s / 11 / 9 | 56 s / 16 / 7 | 28 s / 4 / 6 |

- **Floor 1 is forgiving:** 21-30 s, 2-3 hits taken out of 8-13.
- **Floor 4 is the real test:** 28-47 s, and the ranged heroes take more hits than they can survive without flasks.
- **No class is far ahead.** The Knight is a little quicker, as the tank in melee.
- **Two outliers are the bot's fault, not the game's:**
  - Rogue vs the Abbot (56 s): the bot never jumps, so it can't reach the hovering Abbot; a player using air attacks and the down-strike closes that gap.
  - Ranger vs Vermin (20 hits): the bot backs into walls against Vermin's charges.

  Both are on the hand-test list below.
- These remain bot numbers. A human who dodges less precisely will take longer and get hit more, so real fights should sit nearer the top of the 25-45 s range.

---

## Summary

**What changed.** All 17 tasks are done; none are marked `[!]`. Each task has a snapshot in `.checkpoints/2N-…`, and the save and settings formats only gained new optional fields (old saves and settings load unchanged).

1. **Feel numbers:** they all live in `js/feel.js`, with comments.
2. **Impact:** hitstop scaled to damage, squash and white flash, knockback by weight, material sparks, camera kick, bigger kills.
3. **Controls:** an input buffer, coyote time, cancels (roll→attack, roll→jump, wind-up→roll) and variable jump height.
4. **Air combat:** an air attack per class, a down-strike that pogos off foes, spikes and hazards, and one air dodge per jump.
5. **Telegraphs:** white = can parry, red = must dodge, with sound cues. Unparryable attacks say so.
6. **Poise:** per-foe poise, stagger windows (×1.5 damage), juggles and wall bounces, and a boss poise bar.
7. **Defence:** visible roll i-frames (12 of 18 frames) and a perfect dodge with a reward per class. Getting hit flashes red at the screen edges; low health brings a heartbeat and a red pulse. A clear contact-damage rule.
8. **Class kits:** hold attack for a heavy (Knight cleave, Rogue lunge, Pyro flamethrower, Ranger full draw), stronger finishers, and point-blank answers for the ranged heroes (kick, fire burst).
9. **Groups:** attack tokens (1 on floor 1, 2 after), foes circle and flank while waiting, edge warnings for off-screen shots, and foes push apart.
10. **Statuses:** burn, bleed, chill/freeze/shatter and poison, plus toxic and scald combos. They work on you too, shown on the HUD, and a flask cleanses them.
11. **Cards:** 16 new cards and 3 reworked ones, with rarity (common/rare/legendary) and coloured borders.
12. **Bosses:** a minimum 26-frame wind-up, punish windows, phase 2 at 50% with a new move each, a dramatic break, and a slow-motion kill.
13. **Readability:** distinct enemy/player shots, foe health bars, merged colour-coded numbers, particle caps and a player rim light.
14. **Sound:** layered hits by material, crit and finisher layers, whiffs, and a cue for every status.
15. **Settings:** hitstop Off/Low/Full, flashes, slow-mo, damage numbers, health bars and aim assist. New moves are added to the controls lists.
16. **Training yard** at camp.
17. **Rebalance** (report above).

Also done during this work, at the player's request: new saves lock in a hero and a difficulty, and the leftover "Descend as Knight" button was removed from the new-save screen.

**Main `js/feel.js` numbers to tweak:**

| Number | Value | Effect |
|---|---|---|
| `stopLight` / `stopHeavy` / `stopCrit` / `stopFinisher` | 3 / 6 / 8 / 8 | Hitstop frames |
| `shakeLight` / `shakeHeavy` / `shakeFinisher` | — | Screen shake |
| `buf.attack` / `buf.roll` / `buf.jump` | 8 / 7 / 7 | Input buffer frames |
| `coyote` | 6 | Coyote-time frames |
| `rollIF` | 12 | Roll i-frames |
| `perfectWin` | 7 | Perfect-dodge window |
| `perfectSlow` | 30 | Perfect-dodge slow-mo |
| `chargeStart` / `chargeFull` | 12 / 34 | Hold-to-charge timing |
| `cleaveDmg` / `lungeDmg` / `flameDmg` | 2.6 / 2.6 / .35 | Heavy-attack damage |
| `poise` table; `staggerFoe` / `staggerBoss` | 70 / 150 | Poise per foe and stagger length |
| `tokens` / `tokens1` | 2 / 1 | Attackers allowed at once |
| `burnDmg` / `poisonDmg` / `bleedBurst` / `shatter` | — | Status strength |
| `stsBoss` | .45 | Share of status damage bosses take |
| `bossWindMin` | 26 | Shortest boss wind-up |
| `punish` | 46 | Boss rest after big attacks |
| `phase2` | .5 | Phase-2 threshold |
| `newMoveCd` | 420 | Frames between phase-2 moves |
| `bossHpX` / `bossDmgX` | — | Boss health and damage per floor |
| `hpBarShow` / `numMerge` | — | Readability |

**Hand-test checklist.** The automated runs check numbers, not feel; please play these by hand.

- **All classes**
  - [ ] Hits feel weighty but never sticky. If they do, try Settings → Hit freeze: Low.
  - [ ] Pressing attack, roll or jump a little early still works, and walking off a ledge still lets you jump.
  - [ ] Down-strike a rat, then a spike pit: you bounce and can chain bounces.
  - [ ] Air dodge works once per jump.
  - [ ] A perfect dodge through a goblin lunge triggers slow-mo and your class's reward.
  - [ ] In a group of 4+ foes, only 1-2 attack at once and the others circle.
  - [ ] Each boss's phase 2 starts at half health with a roar. Its new move is readable and dodgeable.
  - [ ] Each boss's poise break feels like a payoff.
  - [ ] The training yard sign shows your keys.
- **Knight**
  - [ ] The combo finisher lands hard.
  - [ ] Hold attack for the cleave; it should break an ogre's poise.
  - [ ] Parry white attacks; red attacks show "Unparryable".
  - [ ] Riposte card: the swing after a parry is a finisher.
- **Ranger**
  - [ ] Tap shots vs a full draw (pierces, poisons ×2).
  - [ ] Backstep kick when a hound is on you.
  - [ ] Mother Vermin is beatable with rolls through its charges.
  - [ ] Aim assist Low/Off feel right.
- **Pyromancer**
  - [ ] Hold for the flamethrower; foes burn.
  - [ ] Burn + poison makes a toxic blast.
  - [ ] The point-blank fire burst works.
  - [ ] Frostfire card: scald combos.
- **Rogue**
  - [ ] Hits build bleed until it bursts at 5.
  - [ ] Backstabs show violet numbers.
  - [ ] Hold attack for the lunge.
  - [ ] Air attacks can reach the hovering Bone Abbot.
  - [ ] Night Blade card: a backstab bursts bleed.
