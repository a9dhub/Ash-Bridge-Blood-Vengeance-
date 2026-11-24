# Mission 4: Sins of the Brother

**Act II: Ledger of Debt** · Length about 8–12 min · The Halvorsen tenements, east side, on fire, in the rain · Ends with the rooftop ambush, which leads into Mission 5

![Plan view: ground, floor 2, floor 3 and roof, left to right](mission04_plan.png)
![Noir lighting pass](mission04_noir.png)

| File | What it is |
|---|---|
| [`game/play.html`](../../game/README.md) | **Playable**: pick Mission 4 on the mission-select screen |
| `mission04_blockout.html` | Greybox viewer, with the fire zones shown in orange |
| `game/missions/mission04.js` | Layout and gameplay data, shared by both |

**How the floors work:** the building's four levels are laid out side by side on one plane. Walking into a **stair zone** fades to black and puts Ash at the top of the stairs on the next floor.
Ground (x -20..20) → Floor 2 (x 44..80) → Floor 3 (x 94..130) → Roof (x 140..170).

---

## Story
Pike gave up the address: **Danny Bridge**, Ash's brother, is hiding in the Halvorsen tenements. Vane got there first. His hitters have set the building on fire and are clearing it floor by floor, led by **Silas, Vane's cleaner**.

**The twist:** Danny never just gambled the money away. He **stole Vane's ledger**, the book of every judge and cop Vane owns, thinking it would make them even. That theft is why Vane made an example of Ash's family.

**The rooftop ambush:** on the roof Danny gives Ash a locker key (*Union Station, locker 117: the ledger*). Then two **green laser dots** settle on the brothers' chests.
> *"Four guns, Bridge?"* … *"We brought eight."*

Ash shouts *"DOWN!"* (a white flash) and tackles Danny over the edge onto the fire escape. The shots go wide, but one clips Danny's leg. The ledger has a page on the shooters: *Thursday freight, the railyard, Lot 9*. That leads into **Mission 5** and the Hollow Twins. The result screen's **Next mission** button goes straight there.

---

## Beat-by-beat walkthrough
| Zone | Where | Beat |
|---|---|---|
| **1. Street** | x -20..20, z 30..40 | Rain, a **burning car** (explosive, and its fire hurts), lookouts by the van. Ash starts with the **pistols and a shotgun**, carried over from the earlier missions. |
| **2. Courtyard** | iron gate, dry fountain | A shotgunner, an Uzi thug, and an **armoured thug** guarding the lobby doors. |
| **3. Lobby** | mailboxes, broken elevator | Smells of gasoline. Three hitters, one waiting at the foot of the stairs. **Stairs up** are in the south-east corner. |
| **4. Second floor** | a corridor with 5 apartments | You arrive on the east landing. A **rifleman holds the west end of the corridor** (the stairs up are behind him). **Apt 2C is on fire.** A blast hole joins 2B and 2C for a flank. 7 hitters, one armoured. |
| **5. Third floor** | Danny's apartment, 3C | Danny shouts through a barricaded door. **Silas** is breaching it: 1,300 HP, armoured, twin-barrel shotgun, charge telegraph, enraged below 50%. **Apt 3B is on fire.** |
| **Scene** | after Silas falls | Danny's confession, the twist above. Danny then **follows Ash**. The **roof stairs** at the west end of the hall are locked ("Find Danny first.") until now. |
| **6. Roof** | water tower, AC units | A searchlight and police lights far below. An Uzi thug, a pistol, a shotgunner by the door, and a **sniper on the water tower**. Clear it, then take Danny to the **fire escape** (the red strip on the north edge). |
| **Finale** | fire escape | The locker key, the lasers, the twins' voices, Ash tackling Danny to safety, then the lead into Mission 5. |

## New gameplay in this mission
| Feature | Detail |
|---|---|
| **Fire zones** | 6 damage every 0.35 s while you stand in one. **Jumping over fire is safe**, because you're in the air. Flickering orange light and embers. |
| **Stairs** | Fade, then teleport. Each new floor saves a checkpoint. A stair can require a story flag (the roof needs Danny). |
| **Mid-mission scene** | A boss's death can trigger a dialogue scene that sets a story flag, then returns you to play. |
| **Follower** | Danny follows a step behind Ash, changes floors with him, and can't be hurt. |
| **Finale scene** | The final scene draws sniper lasers onto Ash and Danny, then a white-flash "shot" moment. A `finale.tbc: true` setting can still end a mission on a "To be continued…" card. |

## Encounter summary
| Zone | Enemies |
|---|---|
| 1 Street | H1 pistol, H2 Uzi, H3 pistol |
| 2 Courtyard | C1 shotgun, C2 Uzi, **C3 armoured** |
| 3 Lobby | L1 pistol, L2 Uzi, L3 shotgun |
| 4 Floor 2 | F1 pistol, F2 Uzi, F3 shotgun, F4 pistol, F5 Uzi, **F6 rifle (corridor)**, **F7 armoured** |
| 5 Floor 3 | T1 pistol, T2 Uzi, T3 shotgun, T4 pistol, **SILAS (boss)** |
| 6 Roof | R1 Uzi, R2 pistol, **R3 rifle (water tower perch)**, R4 shotgun |

**Total:** 25. Collectible: **Danny's photo** in Apt 2E (*two brothers on a pier, years ago*).

## Build checklist
- [ ] Real multi-storey building with stairwell transitions (the prototype fakes floors side by side)
- [ ] Fire spread VFX and smoke that cuts visibility, plus sprinklers as a possible counter
- [ ] Silas: breach animation on Danny's door, charge stun when he hits a wall
- [ ] Danny's companion behaviour: take cover, follow, never block doorways
- [ ] Finale cinematic: laser sight VFX, the twins' voice-over, the tackle over the edge onto the fire escape
