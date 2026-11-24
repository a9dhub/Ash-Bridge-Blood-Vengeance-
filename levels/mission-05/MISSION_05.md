# Mission 5: The Midnight Freight

**Act II: Ledger of Debt** · Length about 8–10 min · The railyard, Lot 9, at midnight in rain and fog

![Plan view](mission05_plan.png)
![Noir lighting pass](mission05_noir.png)

| File | What it is |
|---|---|
| [`game/play.html`](../../game/README.md) | **Playable**: pick Mission 5, or press **Next mission** after Mission 4 |
| `mission05_blockout.html` | Greybox viewer, showing a snapshot of the moving freight train |
| `game/missions/mission05.js` | Layout and gameplay data, shared by both |

The level runs **west to east**: the yard gate (x 0..25), then the loading platform (x 25..60), then the switching yard and boss arena (x 60..110).

---

## Story
On the tenement roof, Ash tackled Danny onto the fire escape as two shots went wide. The shots came from **the Hollow Twins**, Vane's erasers. Danny's leg was clipped. The stolen ledger has a page on the twins: *Thursday freight, the railyard, Lot 9.*

Danny waits in the car with the engine running and talks to Ash over the radio. Ash goes in alone.
- **Car 9 is empty.** There's a child's shoe on the floor. She was moved hours ago.
- **The twins** are waiting in the switching yard. When the last twin falls, they give up the location: *"He keeps the girl in the tower… top floor… where he counts his money."* That sets up Act III and **Vane Tower**.

## Beat-by-beat walkthrough
| Zone | Beat |
|---|---|
| **1. Yard gate** | A quiet start: enemies only wake if they see you. Danny's car, a red-lit **signal box** with a shotgunner inside, and the **freight manifest** (intel: *"Lot 9. 1 pkg. Pickup cancelled. Signed: V."*). Explosive oil drums. |
| **2. Loading platform** | **Car 9** with a rifleman on its roof, crates for cover, an armoured guard, and an explosive forklift. Walk up to Car 9's open door to trigger the story beat (*TOO LATE*). The **engine shed** blocks the middle, so you choose the north or south gap into the yard. |
| **3. Switching yard: the Hollow Twins** | Three tracks. The outer tracks hold **parked boxcars** (sniper perches and cover). The **middle track carries a moving freight train**: a locomotive plus 3 cars, passing about every 16 s. You get a "TRAIN!" warning and a horn first. If it hits you it does 30 damage and throws you aside, and it kills thugs outright. The train blocks bullets and sight lines while it passes. |

## The Hollow Twins (as designed in `design/BOSSES.md` §2)
They share one boss bar, **THE HOLLOW TWINS**, with 900 HP each.

| | Rook (green scarf) | Wren (white scarf) |
|---|---|---|
| Starting role | **Sniper**. Stands on boxcar roofs. The **green laser** shows for 1.5 s before every 26-damage shot. Moves to a different boxcar every 10 s in a puff of smoke. | **Flanker**. Twin machine-pistol bursts, plus a **knife fan**: a red cone shows for 0.6 s, then 5 knives. Then she **dashes behind you**. |

| Phase | Trigger | What happens |
|---|---|---|
| **1: Crossfire** | Start | Sniper and flanker at the same time. Every 30 s comes a **smoke swap**: they trade roles. Track them by scarf colour. |
| **2: One becomes two** | Either twin drops below 50% | Both drop to the ground and **circle you on opposite sides**, taking turns to fire (*left, right, left*), echoing Ash's own rolling volley. |
| **3: Grief** | One twin dies | The survivor **enrages**: 40% faster, shorter cooldowns, and uses **both kits** (laser shots and knife fans). |

- **Twin kill:** if one **Dead-Eye** marks **both** twins, each takes double damage (480) and is stunned.
- **"Same night, same train":** if both twins die within 5 s of each other, you skip phase 3, and the result screen and stats call it out.
- The last twin standing delivers the final dialogue. Wren and Rook each have their own version.

## Encounter summary
| Zone | Enemies |
|---|---|
| 1 Yard gate | Y1 pistol, Y2 Uzi, Y3 pistol, Y4 shotgun (signal box) |
| 2 Loading platform | P1 pistol, P2 Uzi, P3 shotgun, **P4 armoured**, **P5 rifle (Car 9 roof)**, P6 Uzi, P7 pistol |
| 3 Switching yard | **ROOK**, **WREN** |

## New engine features
- **Moving train:** colliders that move along a lane. They block bullets and sight lines, push the player off the track (with damage), and kill regular enemies. The headlight moves with the locomotive. Toast and horn warning before each pass.
- **Dynamic perches:** a boss can climb onto, swap between, or come down from tall props (`game.perches`).
- **Boss group:** several bosses share one health bar (`bossBarName`), and the final dialogue depends on which one dies last (`dialogueBy`).
