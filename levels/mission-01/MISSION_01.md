# Mission 1: Blood on the Welcome Mat

**Act I: The Broken Threshold** · Length about 6–8 min · Ash's house, then his street, on a stormy night

![Plan view](mission01_plan.png)
![Noir lighting pass](mission01_noir.png)

Interactive blockout: open `mission01_blockout.html` in a browser. You can toggle layers, switch between Greybox and Noir lighting, and switch between Plan, Game camera and Iso views.
Every coordinate in this doc and in the blockout uses **metres, with x pointing east and z pointing south toward the street**. The `L` data object at the top of the HTML file is the single source of truth, so you can copy it straight into an engine importer.

---

## Goals of the mission
1. **Teach the whole kit in 7 minutes:** move and aim, the quad-pistol volley, cover, the dodge-roll, **Bullet Time**, weapon pickups (Uzis → Shotgun → Rifle) and **Multi-Target Mark**.
2. **Make it personal:** the wounded wife, the daughter's empty room, the brother's IOU, and Kane driving off with the daughter.
3. **Readable top-down spaces:** 1.3 m cutaway walls, one clear critical path (the red line), and every door frame marked in red.

## Footprint
| Area | Bounds (x1,z1 → x2,z2) | Size | Purpose |
|---|---|---|---|
| Living Room | -8,-12 → 2,-4 | 10 × 8 m | Start room, tutorial arena |
| Hallway | 2,-12 → 4.5,-4 | 2.5 × 8 m | Tight-quarters pressure |
| Kitchen | 4.5,-12 → 8,-5 | 3.5 × 7 m | Flank route, explosive stove |
| Study | 4.5,-5 → 8,0 | 3.5 × 5 m | Breach moment, intel |
| Foyer | -2,-4 → 4.5,0 | 6.5 × 4 m | Last interior fight, front door |
| Daughter's Room | -8,-4 → -2,0 | 6 × 4 m | Optional, story beat |
| Porch | -2,0 → 5,2.5 | | Slow-mo reveal |
| Front Yard + Driveway | -12,2.5 → 10,9 | | Hedge and car cover |
| Street | -16,9 → 20,20 | | Climax, getaway |

> **Change from the earlier blueprint:** the foyer now sits at the **end** of the hallway, by the front door. That makes the critical path a single loop (Living Room → Hall → Foyer → Front Door → Street) with no backtracking. The breachers came in through the front door and the patio, which explains the damage in both places.

---

## Beat-by-beat walkthrough

### Zone 1: The Living Room (0:00 – 1:30)
**Lighting:** the **only** light inside is a **fallen floor lamp** (warm, low, 0.4 m high) by the TV, which throws long shadows of the furniture across the floor. **Cold blue moonlight** and rain come in through the shattered **patio door** on the back wall.

| Time | Beat |
|---|---|
| 0:00 | **T1, in-engine intro (3 s).** The camera drifts down over the room. Ash is on the floor at (-4,-9.8) with his wife unconscious beside him and glass everywhere. Ash pulls himself up and draws **two pistols into each hand**, a signature animation pulling 4 guns from the twin holsters. Control starts. |
| 0:05 | **L1** (pistol) is looting the TV unit and turns. A prompt shows: *Aim (right stick / mouse), Fire*. |
| 0:10 | **L2** (Uzi) pops up from behind the **overturned sofa**. A prompt shows: *Move into cover*. Killing him drops the **TWIN UZIS** with a noir highlight on the floor. |
| 0:16 | **L3** steps in through the patio, backlit by moonlight. The game **forces the first Bullet Time** (the meter is pre-filled) with the prompt *Hold LT / Shift*. Rain drops hang in the air and the lamp light sharpens. |
| — | Pickup: **pistol ammo** at (-7,-11) teaches that walking over ammo picks it up. |

Exit: **living → hall door** at x=2, z -8 to -6.5. The patio is blocked by a **collapsed awning**, so the player can see outside but can't leave that way.

### Zone 2: The Hallway, Kitchen and Study (1:30 – 4:00)
**Lighting:** two **flickering ceiling fixtures** in the hall. Muzzle flashes strobe across **family photos** on the walls. The study has one warm **desk lamp**, and the kitchen glows **cold blue from the open fridge**.

| Trigger | Beat |
|---|---|
| **T2**, entering the hall | The music adds its second layer (bass and percussion). **H1 and H2** push up the 2.5 m corridor, using the **console table** as cover. There's nowhere to sidestep, so this is where the **quad-pistol volley** feels best. |
| +6 s | **K1** (Uzi flanker) comes in through the **kitchen side door** (east wall) and cuts through the kitchen toward the hall door, threatening Ash from the side. **Option:** shoot the **gas stove** (it glows orange) while K1 passes for an explosion and an environmental kill. |
| **T3**, study breach | **S1** kicks the study door open at (4.5,-2.9). The game **automatically slows into Bullet Time** for 1.5 s (the "breach" moment) so the player can line up a clean slow-motion headshot. S1 drops the **SHOTGUN**. |
| — | **F1** is crouched behind the shoe bench in the foyer. The new Shotgun blasts him back through the front door frame, a satisfying first use. |

Pickups and secrets:
- **Ammo box** at the north end of the hall, and a **first aid kit** in the kitchen (the reward for clearing the flank route).
- **Brother's IOU (intel)** in the study's **wall safe**. It's open because the thugs were searching for it. It reads *"Owe V. — $380,000 — due in blood if not in cash."* and sets up Act II.
- **Daughter's Room (optional):** a silent room with an unmade bed and a **music box** on the floor. Picking it up plays a 6-second lullaby that **cuts off all combat audio**. It's a collectible and an emotional beat, and it gives a +10% Focus pickup.

### Zone 3: The Porch and Street (4:00 – 6:30)
**Lighting:** pools of **amber streetlamp** light on wet asphalt, the getaway car's **headlights** cutting through the rain, and a **distant red/blue police wash** from the east end of the street.

| Trigger | Beat |
|---|---|
| **T4**, front door | Ash bursts through the shattered door and **time slows for 2 s** (cinematic, but the player keeps control). Down the path, **Kane** shoves the **daughter** into the black muscle car. She screams "*DAD!*" Kane turns and fires a **suppressing SMG burst** (a red laser fan telegraph) that forces Ash behind the porch pillars. |
| — | Yard fight: **Y1** behind the west hedge and **Y2** using **Ash's own sedan** as cover in the driveway. |
| **T5**, sidewalk | The **20-second getaway timer** starts. **R1** (rifle, behind the delivery van), **R2** (behind the west parked car) and **R3** (flanking from the east) are all in view. A tutorial prompt appears: **"Hold RB / E — Multi-Target Mark."** The meter is full, so the player sweeps across R1–R3 (plus any survivors) and releases. Ash's four pistols snap from target to target in slow motion. R1 drops the **ASSAULT RIFLE**. |
| T5 + 20 s | **Kane's car screeches away** whatever happens (scripted). If the player shoots the car, sparks fly, the **rear light breaks**, and a line plays: *"Got you marked."* That broken light is how Mission 2 tracks the car. |

### Ending (6:30 – 7:00)
In-engine: the rain gets heavier and the sirens get closer. Ash stands in the middle of the street, then holsters all four guns (all four slide into the twin thigh holsters). The camera cranes up to the **red cap** standing out against the wet black asphalt. Title card: **ASH BRIDGE — LEDGER OF BLOOD.**
Then the loading screen shows the intel board: Kane's face, the broken tail light, and "Pier 9."

---

## Encounter summary
| ID | Type | Spawn (x,z) | Zone | Drop / role |
|---|---|---|---|---|
| L1 | Pistol | -1.6,-10.2 | 1 | First target |
| L2 | Uzi | -6.2,-5.6 | 1 | **Twin Uzis** |
| L3 | Pistol | -4.0,-13.5 → patio | 1 | Bullet Time tutorial |
| H1, H2 | Pistol | 3.2,-5 / 3.4,-3 | 2 | Corridor push |
| K1 | Uzi | 9.0,-10.5 → kitchen | 2 | Flanker, stove kill |
| S1 | Shotgun | 6.2,-1.2 | 2 | **Shotgun**, breach |
| F1 | Pistol | -0.5,-1.5 | 2 | First shotgun target |
| Y1, Y2 | Pistol / Uzi | -5,7.6 / 6.6,7 | 3 | Yard cover fight |
| R1 | Rifle | 4.5,14.4 | 3 | **Assault Rifle** |
| R2, R3 | Pistol / Uzi | -9,14.2 / 12,16.6 | 3 | Multi-Target Mark targets |
| KANE | Boss (scripted) | -1,14.2 | 3 | Can't be damaged; leaves after T5 + 20 s |

**Total:** 13 thugs. Normal difficulty adds nothing extra. Hard adds 2 extra thugs at T2 and T5. On Noir, the L3, K1 and S1 encounters happen at the same time.

## Triggers
| ID | Volume | Effect |
|---|---|---|
| T1 | Living room | Intro, give control, Bullet Time pre-filled |
| T2 | Hall (z -8.5 → -6) | Music layer 2, H1/H2 advance, K1 spawns 6 s later |
| T3 | Hall south end | Study door breach, auto Bullet Time for 1.5 s |
| T4 | Front door | 2 s slow-mo reveal of Kane and the daughter |
| T5 | Sidewalk | Multi-Target Mark tutorial, 20 s getaway timer |

## Audio
- **Interior:** muffled rain on the roof, a TV playing static, and the fallen lamp buzzing. Shell casings clink on hardwood.
- **Hall:** a light fixture buzzes and sparks when it gets hit.
- **Street:** full rain, a car engine idling, then a screech, and sirens getting closer from the east.
- **Music:** a sparse noir synth bass in Zone 1, percussion added at T2, full theme at T5, then it drops to just rain when the car leaves.

## Build checklist
- [ ] Block out the geometry from the `L` data (floors, walls with gaps, props)
- [ ] Wall cutaway shader: walls between the camera and Ash fade to 20%
- [ ] Spawners and AI paths: K1 route via side door → kitchen → hall door
- [ ] Script T1–T5, the getaway car spline, and the Kane/daughter animation
- [ ] Destructibles: patio glass, hall photo frames, light fixtures, explosive stove, car tail light
- [ ] Collectibles: Brother's IOU (intel), music box
- [ ] Lighting pass to match the Noir mode of the blockout
