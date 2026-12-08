# Mission 6: Glass & Concrete

**Act III: Reckoning** · Length about 10–14 min · Vane Tower: plaza, lobby, floor 30, floor 41, roof · Ends with Vane's escape, which leads into Mission 7

![Plan view: plaza and lobby, floor 30, floor 41 and roof, left to right](mission06_plan.png)
![Noir lighting pass](mission06_noir.png)

| File | What it is |
|---|---|
| [`game/play.html`](../../game/README.md) | **Playable**: pick Mission 6, or press **Next mission** after Mission 5 |
| `mission06_blockout.html` | Greybox viewer |
| `game/missions/mission06.js` | Layout and gameplay data, shared by both |

---

## Story
Ash came back from the railyard to an empty car: doors open, blood on the seat. Vane has taken **Danny**. Ash has Vane's ledger, and Vane wants it back.
> **VANE (phone):** *"You have my ledger. I have your brother. Come up, Mr. Bridge. Everyone does, eventually."*

Ash fights up through the tower. On **floor 41** he finds Danny being interrogated, kills **Marlowe**, and **hands his brother one of his four pistols**. For the first time, the brothers fight side by side.

On the roof they bring down Vane's **gunship**. But behind the fence, **Vane's private helicopter lifts off**, with Ash's daughter pressed against the window.
> **DAUGHTER:** *"DAAAD!"* … **VANE (loudspeaker):** *"Bring me my ledger, Mr. Bridge. You know where to find me. Everyone does."*
> **DANNY:** *"We'll get her back. Together this time. I swear it."*

**Brother saved. Daughter taken.** The result screen's **Next mission** button goes straight into Mission 7.

**Switch brothers:** from the moment Danny is freed, press **TAB** (or C), or tap **⇄ DANNY** at the top right, to play as Danny. Ash then fights beside you. Each brother keeps his own health, and Danny moves faster.

---

## Four new mechanics
| Mechanic | How it plays |
|---|---|
| **BLACKOUT stealth** (floor 30) | Shoot the **fuse box** by the elevator and the floor goes black. The office lights die, red emergency lights strobe, and a faint glow shows Ash. Guards switch to **flashlight patrols**: they wander near their post, sweeping a **beam that you can see** on the floor. They only spot you **inside the beam** (9 m, or 5 m if you're in cover) or when you're right next to them. A **suspicion meter** fills, and the beam turns **orange, then red**. When one spots you, guards within 7 m join in. |
| **Silent takedown** | Get close to a guard who hasn't seen you in the dark and the MELEE button becomes **SILENT**. It's a one-hit kill that makes no noise (+15 Focus). **Gunfire gives you away:** every unalerted guard within 13 m turns toward you. Alerted guards in the dark still aim worse. You can skip the fuse box and fight the floor in full light, but it's a lot harder. |
| **Breakable glass** | The lobby facade, the glass office, the server room and the interrogation room's **one-way mirror** all shatter when shot (40 damage per pane). That opens new routes and sight lines, and enemy fire breaks it too. |
| **Your brother fights** (after the rescue) | Danny follows a step behind and **shoots the nearest enemy he can see** (12 damage, about every 0.8 s), including the gunship. He can't be hurt. |
| **Gunship boss** (roof) | 1,600 HP. It hovers just ahead of you, weaving across the roof. **Strafing run:** a red strip shows for 1 s, then the bullets walk along it (24 damage). **Rockets:** three red circles show for 1.2 s, then explode (28 damage). **Minigun:** bursts of 8, or 12 when it's damaged. At 60% HP it makes a **rope drop** of 3 thugs. Below 30% it attacks faster. Jumping clears strafes and rockets, and cover softens the minigun. Its strafes and rockets kill its own men too. |

## Beat-by-beat walkthrough
| Zone | Where | Beat |
|---|---|---|
| **1. Plaza** | x -20..20, z 28..42 | Rain and a limo. Vane calls. The **glass facade** can be shot out instead of using the door. |
| **2. Lobby** | marble pillars, reception, security gates | Two **armoured** guards behind the desk, a rifleman by the elevators, and a glass office on the left. Take the elevator. |
| **3. Floor 30, security** | open-plan office, server room | 8 guards. **Shoot the fuse box** (right by the elevator doors) to start the blackout, then sneak, take guards down silently, or fight in the dark. The way out is the **server-room elevator**: break the glass or use the door. |
| **4. Floor 41** | hall, lounge, observation, interrogation | Danny screams behind the one-way mirror. **Marlowe, Vane's interrogator** (1,100 HP, charge and shotgun). Then the rescue scene: Ash gives Danny a pistol. The **roof stairs** (observation room) unlock now that Danny is with you. |
| **5. Roof** | helipad, Vane's fenced pad | Three roof guards plus the **gunship**. Danny fights beside you. Vane and your daughter are visible on the far pad behind the fence. |
| **Finale** | gunship down | The gunship crashes, the camera rises with **Vane's helicopter** as it lifts off, the dialogue plays, then on to Mission 7. |

## Encounter summary
| Zone | Enemies |
|---|---|
| 1 Plaza | Q1 pistol, Q2 Uzi |
| 2 Lobby | **L1, L2 armoured**, L3 rifle, L4 shotgun, L5 pistol |
| 3 Floor 30 | S1 pistol, S2 Uzi, S3 shotgun, S4 pistol, S5 rifle, **S6 armoured**, S7 Uzi, S8 pistol (all flashlight patrols after the blackout) |
| 4 Floor 41 | I1 pistol, I2 Uzi, I3 shotgun, I4 pistol, **I5 armoured**, **MARLOWE** |
| 5 Roof | R1 Uzi, R2 pistol, R3 shotgun, **GUNSHIP**, plus the 3-man rope drop |
