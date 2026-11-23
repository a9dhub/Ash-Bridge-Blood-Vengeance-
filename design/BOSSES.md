# Boss Design Sheets — *Ash Bridge: Ledger of Blood*

Three bosses, one for each act. Each one tests a different part of Ash's kit:

| Act | Boss | Mission | What it tests |
|---|---|---|---|
| I | **Marcus "The Ferryman" Kane** | 2 · Iron Rain (Harbor Docks) | Flanking, Bullet Time, and choosing the right weapon against armour |
| II | **The Hollow Twins: Rook & Wren** | 5 · The Midnight Freight (Railyard) | Splitting your attention, Multi-Target Mark, and moving across lanes |
| III | **Augustin Vane, "The Ledger King"** | 6–7 · Glass & Concrete / The Final Ledger | Everything, plus precision under hostage pressure |

**Shared rules for every boss**
- **Telegraphs.** Every heavy attack shows a red ground decal or laser 0.6–1.0 s before it lands. In Bullet Time a telegraph lasts about 3× longer, which is the main reward for spending Focus.
- **Ash's quad-pistol volley** (2 guns per hand, rolling fire) is the reliable baseline. Bosses wear **armour plates** that pistols only chip, so players pick up and use the scavenged Shotgun or Rifle.
- **Stagger bar.** It sits under the boss HP bar. Filling it knocks the boss down for 2.5 s, opening a **Dead-Eye window** where Multi-Target Mark can tag weak points as well as minions.
- **Phase transitions** last about 2 s, happen in-engine, and don't take the camera away. Rain and lighting get stronger with each phase.
- **Difficulty scaling** (Normal / Hard / Noir): boss HP ×1.0 / ×1.3 / ×1.6 and telegraph time ×1.0 / ×0.85 / ×0.7. On Noir only, the phase-3 adds respawn.

---

## 1. Marcus "The Ferryman" Kane — First Boss

> *"Nothing personal, Bridge. I just move the cargo. Your girl was cargo."*

### Who he is
The syndicate's top enforcer and "ferryman". He moves high-value people and contraband across the harbour, and he's the man who dragged Ash's daughter into the getaway car in Mission 1. He's loyal, methodical and proud of never losing a package. He's also the first person to make this personal, so he's the first person Ash makes pay.

### Look (silhouette from the top-down camera)
- Huge frame at **2.15 m**, about 1.15× Ash's scale, so he reads as a big dark mass on screen.
- Black wool **longshoreman peacoat** over **steel-plate dock armour**: a chest plate, two shoulder plates and a back plate. Each plate is its own breakable mesh.
- **Orange-yellow hi-vis armband**. It's his top-down readable marker in the same way the red cap is Ash's.
- A shaved scarred head and a **ferry-token chain** (an old brass coin) mirroring Ash's cross.
- Weapon: a **drum-fed SMG ("The Toll")** in his right hand. A **cargo hook** hangs on a chain from his left wrist.
- A rusted **canister backpack** (signal flares and ammo) is his glowing weak point. It pulses amber.

### Arena: Pier 9 Chop-Shop & Container Yard (about 40 × 30 m)
```
 N  ═════════════════ WATER ═════════════════
    [SPEEDBOAT]  ← phase-3 escape
    ║ pier ║
 ┌──╨──────╨──────────────────────────────┐
 │  ▓▓  ▓▓      ⊓ GANTRY CRANE ⊓     ▓▓    │   ▓ = shipping container (full cover)
 │  ▓▓      ░░        ↕ rail ↕   ░░  ▓▓    │   ░ = crates (break under shotgun / charge)
 │      ░░      ★ boss start       ░░      │   ⊓ = crane drops containers in phase 2
 │  ▓▓      ░░    ⛽ fuel drums   ░░   ▓▓   │   ⛽ = explosive drums (shoot to detonate)
 │  ▓▓  ░░          ◉ Ash start       ▓▓   │
 └───────────────[CHOP-SHOP SHUTTER]──────┘
                 S  (entrance from Mission-2 run)
```
Lighting: sodium-orange floodlights on the crane, plus a cold blue harbour fog bank to the north. The crane's red warning beacon sweeps across the yard.

### Stats
| | Normal |
|---|---|
| HP | 3,000 (3 bars of 1,000) |
| Armour plates | Chest 600 · L shoulder 250 · R shoulder 250 · Back 400 |
| Damage taken through plates | Pistols 20% · Uzis 25% · Shotgun 100% · Rifle 80% |
| Weak point | Canister backpack: ×2.5 damage, exposed once the back plate breaks |
| Move speed | 60% of Ash's (heavy), with charge bursts at 180% |

### Phase 1: "The Toll" (100% → 66%)
Fully armoured, slow and methodical. He teaches the player to **flank**.

| Attack | Telegraph | Behaviour | Counter |
|---|---|---|---|
| **Toll Sweep** | A red laser fan (90°) shows for 0.8 s | A 2.5 s drum-SMG sweep from left to right | Get behind a container, or roll through the gap the fan leaves behind him |
| **Hook Throw** | He winds back his left arm and a chain-glint VFX plays | A 10 m line hook. If it hits, it **pulls Ash to him** for a point-blank stomp (heavy damage) | Dodge-roll sideways. A Bullet Time shot to the hook mid-flight snaps the chain and stuns him for 1.5 s |
| **Whistle Up** | He puts two fingers to his mouth and an audio cue plays | 3 dock thugs (pistol/Uzi) arrive through the shutter every 25 s | Thugs drop **Uzi ammo** and the **first Shotgun** of the mission |

Design intent: shooting him from the front does almost nothing. The arena funnels the player around containers to hit his back plate, which shows Bullet Time's value for slipping behind him during a sweep.

### Phase 2: "Moving Cargo" (66% → 33%)
**Transition:** he radios the crane operator, the gantry crane starts moving, and the rain gets heavier.

| Attack | Telegraph | Behaviour | Counter |
|---|---|---|---|
| **Container Drop** | A red square decal and a creaking chain sound, 1.0 s | The crane drops a container on Ash's position. It **reshapes the cover layout** and can crush thugs | Keep moving. You can lure his adds under it |
| **Shoulder Charge** | He drops low and his eyes flare, 0.7 s | A 12 m charge that **smashes through crates** (░). If he hits a container he stuns himself for 2 s | Bait him into a ▓ container, then unload the Shotgun into his back |
| **Flare Barrage** | Hissing canister VFX | 3 red flares that light the yard red, mark Ash's position, and open 2 s of focused fire | Break line of sight, or shoot the flares out of the air |
| Toll Sweep and Hook Throw | | Still in use, 20% faster | |

A **Rifleman** add appears and drops the **Assault Rifle**, the best tool for breaking his remaining shoulder plates from range.

### Phase 3: "Last Crossing" (33% → 0%)
**Transition:** his remaining armour is broken off, the fuel drums ignite, and he limps toward the **speedboat on the pier**.

- **Escape timer (45 s).** He moves toward the boat. If he reaches it, the boat roars off and the player gets a short **boat-chase shooting segment**. That isn't a fail state, but you lose the bonus intel.
- He fires backwards in short bursts with the SMG, then switches to **a pistol in each hand when the drum runs dry**, mirroring Ash.
- **3 bodyguards** form a moving shield around him.
- **The finisher:** once the stagger bar fills, he stumbles. That's the perfect **Multi-Target Mark** moment, tagging all 3 guards plus Kane's knees for a slow-motion drop.

### Defeat and story payoff
- **No kill cam.** Kane falls on the wet pier and the player walks Ash up to him (a short in-engine interrogation):
  > **Ash:** "Where is she?"
  > **Kane:** "Already sold up the line… the Velvet Room keeps the ledger. Ask your brother — he knows the books better than anyone."
- **Choice (light branching):** *Spare* or *Finish*. Sparing him means he reappears in Act III as an unwilling informant. Finishing him gets you his **ferry token** (a trinket that grants +10% Focus gain).
- **Rewards:** the **"Toll" drum magazine** (unlocks the Uzi drum-mag upgrade early), $5,000 syndicate cash, and the Intel "Velvet Room" (unlocks Mission 3).

---

## 2. The Hollow Twins: Rook & Wren — Act II Boss

> **Wren:** *"Four guns, Bridge?"* **Rook:** *"We brought eight."*

### Who they are
Twin assassins raised inside the syndicate who finish each other's sentences and contracts. They're the boss's personal "erasers" and they guard the trafficking freight. They're **dual-wielders like Ash**, so the fight feels like a mirror match.

### Look
- Matching charcoal trench coats, one with a **white silk scarf (Wren)** and one with a **black scarf (Rook)**, so they're easy to tell apart from above.
- Both wear **white porcelain half-masks**, which glow faintly in the dark railyard.
- **Rook** (long range) carries a suppressed rifle with a **green sniper laser**. **Wren** (close range) carries twin machine pistols and throwing knives.

### Arena: Midnight Freight Yard (moving train)
Three parallel rail lanes. The middle lane is a **moving freight train** where cars pass every 8–12 s, creating and removing cover. There's heavy fog, and the train's headlight sweeps the yard like a searchlight.

### Stats
| | Rook | Wren |
|---|---|---|
| HP | 1,600 | 1,600 |
| Behaviour | Stays on top of the train cars, repositions every 10 s | Aggressive flanker, always closing in |
| Shared | **Link bar**: when one twin takes damage, the other gets 1% faster per 100 damage |

### Phase 1: "Crossfire"
- **Rook: Green Line.** A sniper laser tracks Ash for 1.5 s, then fires (60% HP). The laser shows through fog. **Counter:** break line of sight with a passing train car, or shoot during the 0.5 s lock-on flash.
- **Wren: Knife Fan.** 5 knives in a cone (0.6 s telegraph), then a dash behind Ash.
- **Smoke Swap.** Every 30 s they throw smoke and **swap positions and roles** (Wren gets the rifle, Rook goes close). The scarves let the player track who is who.

### Phase 2: "One Becomes Two" (when either twin drops below 50%)
- Both come down to the ground for a **synchronized mirror dance**, flanking Ash from opposite sides and firing in alternating rhythm (*left-right-left*), echoing Ash's own rolling volley.
- **Twin Kill.** If **Multi-Target Mark tags both twins** in the same activation, both take ×2 damage and are staggered. This is the designed "aha" moment of the fight.

### Phase 3: "Grief" (when one twin dies)
- The survivor **enrages**: +40% speed, picks up the fallen twin's weapons and uses **both kits at once**, and the music cuts to just a heartbeat.
- If **both die within 5 s of each other** (another Twin Kill), you skip this phase entirely and get the hidden achievement **"Same Night, Same Train."**

### Payoff and rewards
- Wren's dying line: *"He keeps the girl in the tower… top floor… where he counts his money."*
- Rewards: the **Dragon's Breath shells** upgrade, the "Freight Manifest" intel (unlocks Act III), and the twin masks (a cosmetic for the safehouse wall).

---

## 3. Augustin Vane, "The Ledger King" — Final Boss

> *"Everything has a price, Mr. Bridge. Your brother's debt. Your wife's blood. Your daughter. Name yours, and we'll close the book."*

### Who he is
The head of the syndicate: an old-money financier who treats murder as bookkeeping. He's never seen holding a gun until the very end. His real weapon is leverage, and **Ash's daughter is the last thing he has left.**

### Look
- A slim, older man in an **immaculate cream three-piece suit**. He's the only figure on screen in light colours, so he stands out on the black rooftop.
- **Gold-rimmed glasses**, a pocket watch, and a **leather ledger** chained to his wrist (the book Ash's brother stole).
- Final weapon: a pair of **engraved gold revolvers**, "Debit" and "Credit".

### Arenas
1. **Mission 6, Penthouse Office** (phase 1): glass walls, a marble floor, money-counting tables and a skyline view. The glass shatters.
2. **Mission 7, Rooftop Helipad** (phases 2–3): a rain-lashed circular pad with an H marker, AC units for cover, and a **helicopter** hovering off the edge. Lightning flashes the screen to white for a frame.

### Phase 1: "Accounts Payable" (Penthouse, he doesn't fight directly)
- Vane talks over the PA while **waves of armoured guards** come in. He **"pays"** for reinforcements: a cash-counter UI shows each wave's cost, and you can **shoot the money tables** to burn his funds and reduce the next wave.
- When his funds hit $0 he flees up the elevator shaft to the roof.

### Phase 2: "Collateral" (Helipad, hostage)
- Vane holds the **daughter as a human shield** while **4–6 bodyguards** surround the pad.
- **Rule: you can't shoot freely.** Stray shots near the daughter cost "Trust", and if Trust hits zero you fail. This is a **precision puzzle for Multi-Target Mark**: mark every guard, avoid her outline (marks on her are blocked), then release.
- The **helicopter gunship** strafes the pad (with a red line telegraph). Shoot its **spotlight** to blind the pilot for 6 s, or its **tail rotor** with the Rifle to bring it down onto the pad as a set piece.
- Once all the guards fall, Vane shoves the daughter toward the stairwell, and she escapes safely (scripted).

### Phase 3: "The Final Ledger" (the duel)
The arena shrinks to the H marker. The rain gets louder and the music drops out. It's **Ash's four pistols against Vane's two revolvers.**

| Mechanic | How it works |
|---|---|
| **Quick-Draw Standoffs** | Three times during the fight the camera tightens and the world freezes into **mandatory Bullet Time**. A reticle shrinks on Vane's chest; release fire inside the gold ring. A hit takes off a big chunk of HP. If you're late, Vane fires first (heavy damage). |
| **Debit & Credit** | In between standoffs he fans his revolvers (6-shot fan, 0.6 s telegraph) and rolls to the edge of the pad. |
| **Calling In the Debt** | Each time he drops below a third of his HP he tears pages from the ledger. Each page names a past target ("**Marcus Kane – PAID**"), and **ghost-silhouettes of past bosses' attacks** replay as telegraphs: a Toll Sweep laser fan, then a green sniper line. It's a callback gauntlet. |

### Ending
- On the final standoff Ash **holsters all four pistols** (an in-engine animation of the guns going into the twin holsters) and takes the ledger. The player chooses to **burn it or give it to the police**, which sets the epilogue tone.
- Final shot: Ash walks his daughter down the stairwell as sirens wash red and blue across the rain, and the red cap is the last colour on screen.

---

## Implementation checklist (per boss)
- [ ] Model and breakable armour sub-meshes (Kane: 4 plates; Vane: none, ledger prop)
- [ ] Telegraph decals: line, cone, circle, square (shared library)
- [ ] Boss HP UI: segmented bar, stagger bar, plate icons
- [ ] Phase state machine: `Intro → P1 → T1 → P2 → T2 → P3 → Defeat`
- [ ] Add spawner hooks with weapon-drop tables (Mission 2: Uzi → Shotgun → Rifle in that order)
- [ ] Bullet Time–aware telegraph timing (scale with `timeScale`, not wall-clock)
- [ ] Multi-Target Mark target rules: weak points markable during stagger; hostages unmarkable
