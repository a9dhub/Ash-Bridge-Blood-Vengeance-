# Mission 2: Iron Rain

**Act I: The Broken Threshold** · Length about 12–15 min (including about 5 min of boss fight) · Harbour district, 2 a.m., heavy rain

![Plan view](mission02_plan.png)
![Noir lighting pass](mission02_noir.png)
![Boss arena](mission02_arena.png)

Interactive blockout: open `mission02_blockout.html` in a browser. It has the same controls as Mission 1, plus a **Boss arena** camera.
Coordinates are **metres, with x pointing east and z pointing south**. The level runs **from south to north**: the gate at z≈44 to the water at z≈-36. All the data is in the `L` object at the top of the HTML file.

---

## Story setup
The broken tail light Ash shot in Mission 1, plus some police-radio chatter, leads him to **Pier 9**, a syndicate chop-shop where stolen cars get stripped and "cargo" gets moved by boat. Kane's car is parked inside. **Kane himself** is on the pier overseeing a shipment. Ash's daughter has already been moved on, but Ash doesn't know that yet.

## Goals of the mission
1. **Introduce armoured enemies**, so the scavenged Shotgun and Rifle start to matter before Kane's armour plates do.
2. **Introduce route choice**: the loud main gate or the quiet rail spur.
3. **Introduce snipers** (laser telegraphs) in the container maze, which prepares players for the Act II Twins.
4. **Deliver the first boss**, exactly as specified in `design/BOSSES.md`.

## Footprint
| Area | Bounds (x1,z1 → x2,z2) | Purpose |
|---|---|---|
| Access Road + Truck Lot | -8,32 → 20,46 | Start, main gate |
| Rail Spur | -20,10 → -8,46 | Quiet flank route, boxcars as cover |
| Shop Yard | -8,26 → 20,32 | Short outdoor fight |
| Chop-Shop (Bay / Office / Paint Booth) | -4,10 → 16,26 | Interior fight, story beat |
| Container Stacks | -20,-6 → 20,10 | Sniper maze |
| **Pier 9 Arena** | -20,-36 → 20,-6 (40 × 30 m) | Kane boss fight |
| Jetty + Speedboat | -3,-48 → 3,-36 | Kane's phase-3 escape target |

---

## Beat-by-beat walkthrough

### Zone 1: The Gate (0:00 – 2:00)
**Lighting:** one **sodium lamp** over the gate (amber), a flickering **fluorescent tube** in the guard booth, and rain blowing sideways through the light. The rail spur is nearly black apart from **G2's flashlight cone**.

**T1, the choice.** Ash's car rolls up with its headlights off. Two routes are visible from the start:

| Route | Path | Feel | Reward |
|---|---|---|---|
| **Loud: main gate** (red) | Straight through the barrier | **G3** behind the barrier and **G1** in the booth, with **G4** sniping from the boxcar | Faster. **Ammo crate** in the booth |
| **Quiet: rail spur** (orange) | Through the hole in the fence and along the boxcars | Take **G2** (patrol) out alone, then hit G4 from behind | **G1 never radios ahead**, so **S4 and S5 don't spawn** in Zone 4 |

The rain hides sound: thugs' hearing range drops 50% in this mission. Shooting **G1 within 4 s** of an alert stops the radio call. The booth window flashes red while he's calling.

### Zone 2: The Chop-Shop (2:00 – 5:00)
**Lighting:** cold **fluorescent tubes** in the bay (one is flickering), a **red glow from the paint booth**, and a warm desk lamp in the office. The air is thick with paint mist that catches muzzle flashes.

| Beat | Detail |
|---|---|
| Shop yard | **Y1** behind a car hulk. The side door from the alley (west wall) is the way in. The south roller door is chained. |
| **T2: Kane's car** | Ash walks up to the **black car with the broken tail light** (in-engine, he keeps control). The **daughter's hair ribbon** is caught in the rear door. Picking it up plays a short line: *"She was here."* Then **C3** (shotgun) **ambushes from behind the parts shelving.** |
| Bay fight | **C1** at the workbench. **C2** under the **car lift**: shoot the lift's hydraulics and the car drops on him (environmental kill). |
| Office (optional) | **C4** guards the **Ferry Schedule (intel)**, which shows *"Pier 9 — 02:30 — 1 pkg → Velvet Room"* and points ahead to Mission 3. He drops the **office key**, which opens a shortcut into the paint booth. |
| Paint booth | **C5** (Uzi) stands next to **explosive paint drums**. One shot turns the booth into a fireball. |
| **First armoured thug (A1)** | He waits at the **roller shutter** (north wall). A tutorial prompt shows: *"Armoured — pistols barely scratch him. Switch to Shotgun / Rifle."* If the player hasn't brought a Shotgun from Mission 1, **C3 always drops one**. |

### Zone 3: The Container Stacks (5:00 – 8:00)
**T3.** A1 hits the shutter switch as he dies (or the player does). The **shutter rolls up, a siren starts wailing**, and the music adds its second layer.

**Lighting:** one tall **floodlight** in the centre of the stacks. The narrow lanes between containers are dark, so **sniper lasers glow** in the rain.

| Beat | Detail |
|---|---|
| **T4: snipers** | **S1** and **S2** stand on top of **double-stacked containers** (5.2 m). Their laser shows 1.5 s before each shot, the same "Green Line" idea the Twins use later. Break line of sight with containers, or use Bullet Time to shoot them during the lock-on flash. |
| Container ambush | **S3** (shotgun) **bursts out of the open orange container** the moment the player passes it. |
| Flankers | **S4** (west) and **S5** (east). They **only spawn on the Loud route**. |
| **A2** (armoured) | Stands near the **forklift**. Shoot the forklift's fuel tank as he walks past to blow it up. |
| Pickups | Ammo and shells (west lane), first aid (east lane). |

Exit: the lanes all lead to one gap at z = -6 that opens onto the arena.

### Zone 4: Pier 9, the boss fight with Kane (8:00 – 13:00)
Everything here follows **`design/BOSSES.md` §1**, placed in this layout:

**T5, boss intro.** The exits lock (a container slams down behind Ash). **Kane** stands under the **gantry crane** at (0,-20.5), with the **speedboat** idling at the jetty behind him.
> **Kane:** *"Nothing personal, Bridge. I just move the cargo."*

| Phase | Where things happen |
|---|---|
| **P1 "The Toll"** (100–66%) | The four **double-stacked corner containers** are the main flanking cover. His **Whistle Up** thugs enter through spawn points **SP-W (-12,-8)** and **SP-E (12,-8)**. Thugs drop Uzi ammo, and one always drops a Shotgun. |
| **P2 "Moving Cargo"** (66–33%) | The **gantry crane** rolls north and south on its yellow rails (x = ±18.5) and drops containers into the **5 red drop zones**, which permanently reshape the cover. A **Rifleman** add comes in at SP-E and drops the Assault Rifle. Shoulder Charge smashes the **breakable crates**. |
| **P3 "Last Crossing"** (33–0%) | The **fuel drums** go up (centre, west and east), and Kane limps along the **pink escape route** toward the jetty (`bossPath`) with a **45 s** timer and 3 bodyguards. If he reaches the speedboat, the mission switches to a short **boat-chase shooting segment** and you lose the bonus intel. |

**Lighting:** two **crane sodium floods** light the centre, while a **red crane beacon** sweeps the whole yard (a strobe through the rain). **Blue harbour fog** rolls in from the water, and **red and green ship lights** sit far out in the bay. In phase 3, burning drums add orange firelight.

### Ending (13:00 – 14:00)
The in-engine interrogation on the wet jetty and the **Spare / Finish** choice work as written in `BOSSES.md`.
> **Kane:** *"Already sold up the line… the Velvet Room keeps the ledger. Ask your brother."*

Ash looks out at the water, puts the ribbon in his jacket pocket and holsters all four guns.
Then the loading screen shows the intel board: Kane crossed out (or marked "informant"), the Ferry Schedule, and **"THE VELVET ROOM"** circled in red.

---

## Encounter summary
| ID | Type | Spawn (x,z) | Zone | Notes |
|---|---|---|---|---|
| G1 | Pistol | 4.5,36.4 | 1 | Booth, radio call |
| G2 | Pistol | -12.5,34 | 1 | Flashlight patrol (quiet route) |
| G3 | Uzi | -1.5,34 | 1 | Behind the barrier |
| G4 | Rifle | -14,44 | 1 | Boxcar roof |
| Y1 | Pistol | -1,27.4 | 2 | Car hulk |
| C1 | Pistol | -2.2,16 | 2 | Workbench |
| C2 | Uzi | 6.5,12.2 | 2 | Car-lift kill |
| C3 | Shotgun | 7.5,23.5 | 2 | Ambush at T2, **guaranteed Shotgun drop** |
| C4 | Pistol | 13,23.5 | 2 | Office key |
| C5 | Uzi | 12,12 | 2 | Paint-drum kill |
| **A1** | **Armoured** | 5,11.2 | 2 | First armoured enemy |
| S1, S2 | Rifle (sniper) | -5,6 / 10,2 | 3 | Container tops |
| S3 | Shotgun | -1,4.6 | 3 | Open-container ambush |
| S4, S5 | Uzi | -12,-5.4 / 14,-5.6 | 3 | Loud route only |
| **A2** | **Armoured** | 4,-4.6 | 3 | Forklift kill |
| **KANE** | Boss | 0,-20.5 | 4 | 3,000 HP, 4 plates |

**Armoured thug stats:** 300 HP. Pistols do 25% damage to him, Uzis 30%, Shotgun 100% and Rifle 90%. He walks slowly and fires a 3-round burst. He drops a **Flak Plate** pickup worth +25 armour.

## Triggers
| ID | Effect |
|---|---|
| T1 | Start. Route choice, rain reduces enemy hearing |
| T2 | Kane's car: ribbon story beat, C3 ambush |
| T3 | Shutter opens: siren, music layer 2, stacks wave |
| T4 | Sniper lasers turn on, S3 bursts out of the container |
| T5 | Boss intro: exits lock, boss HP bar, phase state machine starts |

## Audio
- **Gate:** rain on corrugated metal, a crackling booth radio, and a far-off **foghorn** every 40 s.
- **Shop:** an air compressor hum, fluorescent buzz, and a paint-booth fan.
- **Stacks:** the siren, rain dripping off containers, and a **sniper laser hum** that rises in pitch as the shot gets close.
- **Arena:** crane motors, chains clanking, the speedboat engine idling, and the harbour bell.
- **Music:** a tense bass ostinato, percussion added at T3, the **Kane theme** (brass and distorted drums) at T5. The music drops to just rain and engine noise in phase 3.

## Build checklist
- [ ] Block out the geometry from the `L` data, including the fence, shop walls and container stacks
- [ ] Route-choice flag (`loudRoute`) that sets whether S4 and S5 spawn
- [ ] Radio-call timer on G1 (4 s, with a red booth flash)
- [ ] Destructibles: car-lift hydraulics, paint drums, forklift fuel, crates, fuel drums, the shutter
- [ ] Sniper laser telegraph component (shared with the Twins in Mission 5)
- [ ] Crane: rail movement, drop-zone decals, container spawns that change the navmesh at runtime
- [ ] Kane boss state machine (P1 → P2 → P3) and the escape-timer / boat-chase fallback
- [ ] Collectibles: daughter's ribbon, Ferry Schedule (intel)
- [ ] Lighting pass to match the Noir mode of the blockout
