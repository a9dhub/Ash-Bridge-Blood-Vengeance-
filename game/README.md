# Ash Bridge: playable prototype

`play.html` is the whole game: a mission-select screen and all 7 missions. It runs on phones (touch twin-stick) and desktop (keyboard and mouse).
Open it in a browser. It loads three.js r149 from jsDelivr, so it needs internet access.

```
game/
├── play.html            engine, HUD, controls, AI, bosses, screens
└── missions/
    ├── mission01.js     Blood on the Welcome Mat  (house → street, getaway car)
    ├── mission02.js     Iron Rain                 (gate → chop-shop → stacks → Kane at Pier 9)
    ├── mission03.js     Neon & Velvet             (alley → kitchen → casino → Brutus)
    ├── mission04.js     Sins of the Brother       (burning tenement → Silas → rooftop ambush)
    ├── mission05.js     The Midnight Freight      (railyard → Car 9 → moving train → the Hollow Twins)
    ├── mission06.js     Glass & Concrete          (Vane Tower → blackout → Danny → gunship → Vane escapes)
    └── mission07.js     The Final Ledger          (estate → money tables → Danny's vault → hostage → duel → The End)
```
Each mission file holds **both** the level layout (read by the greybox viewers in `levels/`) and the gameplay settings (`zones`, `game`).
Edit a layout once and the blockout viewer and the game both change.

## Controls
| Action | Phone | Keyboard + mouse |
|---|---|---|
| Move | Left thumb (floating stick, rests in the bottom-left corner) | WASD |
| Aim | Right thumb (floating stick, rests in the bottom-right corner; aim assist snaps to targets) | Mouse |
| Fire | Depends on the shooting mode, see below | Click (or auto-fire) |
| **Jump** | JUMP | Space |
| **Switch brothers** (Mission 6 after the rescue, and Mission 7) | ⇄ button, top right | TAB or C |
| **Map** | Top-right minimap. Tap it for the whole level | Click the minimap |
| **Melee** (enemy within 2.2 m) | MELEE (pops up when someone is in reach) | F / right-click |
| **Take cover** | Push into a wall | Push into a wall |
| Switch weapon | SWAP, or tap a weapon chip | 1–4, Q, mouse wheel |
| Bullet Time | BULLET TIME | Shift |
| Dead-Eye (full Focus) | DEAD-EYE | E |
| Pause | ‖ | P / Esc |

**Shooting modes** (title screen or pause menu, remembered per device):
| Mode | How it works |
|---|---|
| **Auto-fire** (phone default) | Ash shoots the nearest visible enemy within 12 m. The right stick still aims and fires manually. |
| **Fire button** | A big FIRE button replaces the parked aim stick. Hold it to shoot. Ash locks on to the enemy he's facing, else the nearest one. The right stick only aims. |
| **Aim stick fires** | Classic twin-stick: pushing the right stick aims and shoots. |
| Click to fire (desktop default) | Mouse aims, holding the button shoots. Desktop also offers Auto-fire. |

**Jump (shoot-dodge)**
- Ash dives in the direction you're moving: forward, left, right or back. If you're standing still, he dives backwards, away from where he's aiming.
- He's untouchable while in the air. When he lands he rolls back to his feet.
- He keeps shooting the whole time, at full fire rate.
- **In Bullet Time** the dive is slower and floatier (about 1.05 s in the air plus a 0.7 s roll, instead of 0.48 s plus 0.34 s), while the world crawls at 30%.
- On phones a soft shadow under Ash shows his height while he's in the air.

**Melee: punch, punch, kick**
- The MELEE button only appears when an enemy is within arm's reach. Tap within 0.6 s of the last hit to chain the combo.
- Punches do 30 damage and stagger the target for 0.55 s, so they can't shoot. The kick does 60 damage, knocks the target back 1.8 m and stuns for 1.2 s.
- Armoured enemies and bosses take 60% damage and barely flinch.
- A melee kill gives +10 Focus.

**Cover**
- Push into any wall or tall object (1.1 m or higher) for a moment. Ash turns his back to it and crouches, and an "IN COVER" tag appears.
- Incoming bullets do **30%** damage and enemies aim worse.
- Firing pops him out: he turns to aim, and the protection drops until 0.35 s after his last shot.
- Push along the wall to shuffle sideways. Move away from it, jump or melee to leave cover.

**Pacing (time to breathe and react)**
- Enemies wait 0.9–2.3 s after spotting you before their first shot.
- Every shot has a **0.4 s white glint** at the muzzle first, and riflemen keep their laser.
- **No more than three** enemies can start an attack in the same second. The rest reposition.
- Enemy cooldowns are 25% longer, and their bullets are 12% slower, so jumps and cover read clearly.
- Health starts coming back 3 s after your last hit, at 9 HP/s.

**Blackout stealth (Mission 6):** shoot the fuse box to kill the lights. Guards patrol with visible flashlight beams and only see you inside them. A suspicion meter fills (the beam turns orange, then red) before they open fire. Get close to an unalerted guard for a one-hit **SILENT** takedown. Gunfire alerts everyone within 13 m.

**Breakable glass:** `walls` entries with `glass` and `breakable` set shatter after 40 damage.

**Minimap:** north-up, with red enemies, a magenta boss, grey for unalerted guards in a blackout, a blue dot for your brother, and Ash as a white arrow. A **gold diamond** marks where to go next (the next waypoint, the next stairs or elevator, the vault, or the boss). When it's off the map, a gold arrow on the edge points the way.

**Brother switching:** the player and the AI brother trade bodies, positions and health. Danny is faster (7.2 vs 6.4 m/s). Only Danny can crack Vane's vault (`game.vault`).

**Final boss systems (Mission 7):** `game.waves` (money tables fund waves of guards), `game.hostage` (trust meter: shots near the daughter cost 25%), and the quick-draw **standoff** (time stops; fire when the ring hits the gold band).

**Animation:** every character has hips, knees and a shoulder pivot. A shared walk cycle (`gait`) drives the stride, with knees folding on the forward swing, the weight bobbing and the free arm counter-swinging. Ash's guns sit at low-ready while he runs, come up to aim, and kick back with recoil. The pelvis twists and sways, he breathes at rest, and his knees absorb landings. Enemies ease into and out of movement, raise their gun arm in a fight, flinch when hit, and on death buckle at the knees and topple away from the shot.

**Effects:** rain in outdoor areas, with lightning and thunder. Muzzle smoke, ejected brass, blood splats (capped at 70) and dust from wall hits.

**Audio (all synthesized, no files):** separate music, effects and ambience buses. Gunshots are layered per weapon. Footsteps, a rain bed, thunder, and a looping D-minor noir score whose drums and hats come in when a fight starts.

**Progress and settings:** missions unlock as you beat them, and **Continue** resumes your furthest one. Settings has difficulty (Story ×0.55 damage taken and ×0.8 enemy HP, Normal, Noir ×1.35 and ×1.2), master, music and effects volume, touch control size, shooting mode and "Unlock all missions". Everything is saved per device. If the browser blocks storage, all missions stay open.

**Facing:** on desktop Ash faces the way he walks. Holding fire turns his torso to the mouse, and his legs keep stepping toward the walking direction (walking backwards if you move away from where you aim).

**Movement feel:** Ash accelerates and brakes smoothly, slides along walls, and leans into his run. The sticks have a dead zone and an eased response curve, so small thumb movements give fine control.

## Arsenal
| Slot | Weapon | Feel | Ammo | vs. armour |
|---|---|---|---|---|
| 1 | **4× Pistols** | Rolling volley across all four guns, about 12 shots/s | Infinite reserve, 32-round magazine | 45% |
| 2 | **Twin Uzis** | 20 shots/s, wide spray | Dropped by Uzi thugs, 256 max | 50% |
| 3 | **Shotgun** | 8 pellets, short range, knockback | Dropped by shotgunners, 36 max | **100%** |
| 4 | **Assault Rifle** | Accurate, pierces one enemy | Dropped by riflemen, 150 max | 90% |

- Enemies drop their weapon when they die. Walking over a new weapon equips it. Walking over one you already own tops up its ammo.
- Ammo crates top up every scavenged weapon.
- Armoured thugs drop a **Flak plate** (+30 health).
- When a scavenged weapon runs dry, Ash switches back to the pistols.

## Bosses
| Boss | Mission | Mechanics |
|---|---|---|
| Kane (scripted) | 1 | Can't be damaged. Fires suppressing bursts and leaves in the car after 20 s. The mission ends when the car is gone and the street is clear. |
| **Kane, "The Ferryman"** | 2 | Front plates block 70% of damage; the glowing back canister takes 160%. **P1:** Toll Sweep (fan telegraph, then a 2 s sweep), Hook Throw (pulls you in), whistles for backup. **P2:** crane container drops on 5 zones that change the cover, plus charges. **P3:** runs for the boat with a 45 s timer and bodyguards while the fuel drums explode. Downed → Spare / Finish. Escaped → the mission still completes, with a lower rank. |
| **Brutus** | 3 | Armoured twin-barrel shotgun, charge telegraph, enraged below 50%. |
| **The Hollow Twins** | 5 | Rook (sniper on boxcar roofs, green laser) and Wren (knife fans, dashes behind you) share one bar. They smoke-swap roles every 30 s, circle you and alternate fire below 50%, and the survivor enrages. A Dead-Eye that marks both = Twin Kill. |
| **Marlowe** | 6 | Brutus-style interrogator. His death frees Danny, who then fights beside Ash. |
| **Gunship** | 6 | Hovers ahead of you: telegraphed strafing runs (red strip), rocket circles, minigun bursts, a rope drop at 60%. Its death triggers the "To be continued…" finale. |
| **Silas** | 4 | Same kit as Brutus (1,300 HP). His death triggers Danny's scene instead of ending the mission. |

## Adding a mission
1. Copy a `missions/missionNN.js` file. Set the layout arrays (`floors`, `walls`, `props`, `enemies`, `pickups`, `lights`, `path`), `zones`, and `game` (title, brief, bosses, end condition, dialogue).
2. Add a `<script src="missions/missionNN.js">` line to `play.html`. It shows up on the mission-select screen automatically.
3. Optional settings in `game`: `quietZones`, `events` (subtitle, forced Bullet Time, give Focus), `delayed` spawns, a `radio` call that unlocks extra enemies, `signs`, `collectibles` text, `lightScale`, `loadout`, `fires` (damage zones), `stairs` (floor transitions, optionally locked behind a story flag), `bossScene` (dialogue after a boss that sets a flag; a story character with "Danny" in the name then follows Ash), and `end: { kind: 'cliffhanger' }` with a `finale` (lines, the line where the sniper lasers appear) for a "To be continued…" ending.

## Engine notes
- Collision uses axis-aligned boxes. Props taller than 3 m with an enemy spawned on top become sniper perches.
- Enemies navigate with a flow field: a 0.5 m grid, BFS from the player every 0.25 s.
- Enemies wake by zone (entering it), by sight (within 11 m) or by being shot. Each zone saves a checkpoint.
- Performance on phones: shadows off, pixel ratio capped at 1.5, a fixed set of lights per mission (never added mid-game), and pooled bullets and sparks.
