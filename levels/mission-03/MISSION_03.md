# Mission 3: Neon & Velvet

**Act II: Ledger of Debt** · Length about 5–8 min · The Velvet Room, an underground casino downtown, at 1 a.m.

![Plan view](mission03_plan.png)
![Mobile, landscape](mission03_mobile.png)
![Dead-Eye on desktop](mission03_deadeye.png)

| File | What it is |
|---|---|
| [`game/play.html`](../../game/README.md) | **Playable**: Missions 1–3, for phone (touch) and desktop (keyboard and mouse) |
| `mission03_blockout.html` | Greybox viewer, the same tool as Missions 1–2 |
| `game/missions/mission03.js` | Level data **shared by both**. Edit the layout once and both update |

Coordinates are **metres, with x pointing east and z pointing south**. The level runs **from south to north**: the alley at z≈30 to the counting room at z≈-26.

---

## Story
Kane's last words pointed to the Velvet Room, the casino where the syndicate keeps its books. Ash goes in through the kitchen to find **Oswin Pike**, the bookkeeper who manages his brother's debt. Pike hides behind **bulletproof glass** in the counting room, guarded by his bodyguard **Brutus**.

**What the player learns** (it sets up the rest of Act II):
1. The debt is held by **Augustin Vane**, the Ledger King.
2. Ash's brother **stole Vane's ledger**, which is why the family was targeted.
3. The brother is hiding in the **Halvorsen tenements**, and Vane's hitters are on the way. That's Mission 4.
4. The daughter is "off the books", on the **Thursday freight at the railyard**. That's Mission 5.

## Goals of the mission
- **Neon contrast:** purple carpet, an amber bar, magenta signs, green felt and cyan slot machines. Every zone has its own colour.
- **Bulletproof glass** between the casino floor and the counting room. The player **sees Pike and Brutus** from the floor long before they can reach them. Shots against the glass throw cyan sparks.
- **Two routes into the casino:** through the kitchen swing doors (main) or the staff corridor (a flank with an Uzi ambush).
- **The first mid-boss in a small room:** Brutus fights in a tight counting room, so the player has to read his charge telegraph and dash out of the way.

## Footprint
| Area | Bounds (x1,z1 → x2,z2) | Purpose |
|---|---|---|
| Back Alley | -8,20 → 8,32 | Start, neon sign, 2 guards |
| Kitchen | -10,10 → 6,20 | Tight fight, explosive gas range |
| Staff Corridor | 6,10 → 9,20 | Flank route |
| Casino Floor | -16,-14 → 16,10 (32 × 24 m) | Main arena |
| VIP Lounge | -16,-28 → 0,-14 | Velvet booths, aquarium |
| Counting Room | 0,-28 → 16,-14 | Brutus fight, Pike |
| Back Stair | 12,-32 → 16,-28 | Pike's escape (Brutus blocks it) |

---

## Beat-by-beat walkthrough
| Zone | Trigger | Beat |
|---|---|---|
| **1. Back Alley** | T1 | Rain, the magenta **THE VELVET ROOM** sign over the service door, and two guards, A1 smoking and A2 the bouncer. A quiet place to learn the controls. |
| **2. Kitchen** | T2 | A pot boils over and someone shouts for the bouncers. **K2 (shotgun)** rushes around the island. Shoot the **red gas range** when cooks pass it. **C1** waits in the staff corridor if you take the flank. First aid by the north door. |
| **3. Casino Floor** | T3 | The band keeps playing. The largest fight so far: **F1** behind the bar, Uzi thugs between the card tables, **F6 (rifle)** with a green laser by the stage, **F4** flanking from the roulette side, and **F7, the armoured pit boss**. **Pike is visible through the glass wall** to the north. Focus shots sit in the north corners. |
| **4. VIP Lounge** | T4 | Pike shouts over the PA: *"Brutus! Keep him away from me!"* There are velvet booths, an aquarium as cover, and **V3** waiting behind the velvet rope. |
| **5. Counting Room** | T5 | **Brutus**: 1,100 HP with armour plates, so pistols do 60% damage. He fires a twin-barrel shotgun. **Charge:** a red strip shows on the floor for 0.75 s, then he charges 7.5 m. Jump sideways. If he hits a wall he stops. **Enraged below 50%:** he fires faster, takes double shots and charges more often. G1 and G2 back him up. |
| **Ending** | Brutus down | An interrogation between Ash and Pike, shown as dialogue. Then the mission summary: time, kills, accuracy, damage taken, retries and a **rank from S to C**. |

**Checkpoints:** zones 2–5 each save a checkpoint when you first enter them. If Ash dies, that zone and everything after it respawns. The zones you've already cleared stay cleared.

---

## Playing on mobile (applies to the whole game)
The prototype uses the control scheme planned for every mission:

| Action | Phone / tablet | Keyboard + mouse |
|---|---|---|
| Move | **Left thumb**: a floating stick that appears where you touch, anywhere on the left half | WASD / arrow keys |
| Aim + fire | **Right thumb**: a floating stick on the right half. Pushing it fires | Mouse aim, click to fire |
| Aim assist | When you aim with the stick, shots snap to an enemy within about 16° | (off) |
| **Auto-fire** (option) | **On by default** on phones: fires at the nearest visible enemy within 12 m while you only move | Off by default, can be switched on |
| Jump (dive + roll, keeps shooting) | **JUMP** button | Space |
| Bullet Time | **BULLET TIME** button (toggle) | Shift |
| Dead-Eye | **DEAD-EYE** pill. It glows red when Focus is full | E |
| Pause | ‖ button, top right | P / Esc |

Mobile design rules:
- **Landscape plays best.** Portrait works too: the camera rises to 21 m and widens its view so you see the same area.
- **Thumbs don't cover the action.** Subtitles move to the top on phones, and the HUD sits in the safe-area corners.
- **Readability from above:** every enemy wears a **glowing belt in its weapon colour** (white pistol, blue Uzi, orange shotgun, green rifle, grey armour, magenta boss). Ash's red cap is the brightest thing on screen.
- **Performance budget:** 9 neon point lights plus 1 muzzle-flash light. Shadows are off on touch devices, and pixel ratio is capped at 1.5. Lights are never added mid-game, because that forces a shader recompile.
- **Fairer on a phone:** health regenerates after 4 s without damage, the game pauses automatically when it loses focus or the app goes to the background, and checkpoints are per zone.

## Prototype numbers (good starting values for tuning)
| | Value |
|---|---|
| Ash | 100 HP, 6.2 m/s, **4-gun rolling volley** at about 12 shots/s, 13 damage, 32-round magazine, 1.0 s reload, infinite ammo |
| Jump | Dive 0.48 s at 9.5 m/s (invulnerable), then a 0.34 s roll. In Bullet Time: 1.05 s plus 0.7 s, slower and floatier |
| Focus | Start 60. +2.2 per hit, +12 per kill (+6 during Bullet Time). Bullet Time drains 18/s and slows the world to 30% |
| Dead-Eye | Needs 100 Focus. Marks up to **6** enemies in sight within 18 m and kills them in sequence (Brutus takes 240) |
| Enemies (HP) | Pistol 55, Uzi 50, Shotgun 80, Rifle 55, Armoured 220 (55% damage taken), Brutus 1,100 (60%) |

**Not in the prototype yet** (they're in the design): civilians fleeing the casino floor (no-shoot targets); breakable glass; Pike running for the back stair if Brutus is taken too slowly; audio beyond simple synthesized gunshots.

## Build checklist
- [ ] Port the `mission03_data.js` layout into the engine (walls, props, glass wall, door gaps)
- [ ] Neon lighting pass: 9 lights, one colour per zone, the flickering kitchen tube, and the Bullet Time grade (desaturated, high contrast)
- [ ] Zone activation, checkpoints and flow-field navigation (the prototype's flow field is a 0.5 m grid with BFS from the player every 0.25 s)
- [ ] Brutus: charge telegraph decal, wall stun, enraged phase
- [ ] Interrogation dialogue and the end-of-mission ranking
- [ ] Touch controls: floating sticks, aim assist, auto-fire option, safe-area HUD
