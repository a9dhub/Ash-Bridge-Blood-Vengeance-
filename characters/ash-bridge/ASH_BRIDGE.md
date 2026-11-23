# Ash Bridge — Player Character Sheet

![Turnaround: front, side, back, dual aim, top-down](ash_bridge_sheet.png)

Reference art: `reference/turnaround.jpg`, `reference/action-pose.jpg`

## Look
| Part | Spec | Colour |
|---|---|---|
| Cap | Red flat-brim snapback, worn forward | `#C0231B` |
| Head | Black balaclava with an eye opening | `#0C0C0E` |
| Torso | Black two-button suit jacket, worn open; white open-collar shirt | `#15161A` / `#E8E6E0` |
| Jewellery | Silver chain with a cross pendant | silver |
| Belt | Tactical belt, steel buckle, 5 brass shotgun-shell loops, side pouch | olive/black |
| Legs | Black trousers, drop-leg platforms with 2 straps per thigh | `#111114` |
| Holsters | **Twin holsters on EACH thigh** (front + rear), 4 holstered pistols | olive `#3D4034` |
| Hands | **Two pistols in each hand**, held side by side (the outer gun is canted out), so 4 in hand + 4 holstered = 8 pistols on the body | gunmetal |
| Boots | Worn grey tactical boots, black soles | `#3A3A36` |

Top-down read: the **red cap** is the main silhouette marker from the game camera, and the white shirt V is the second.

## Rig / node names (in `ash_bridge.glb`)
`Hips › Spine › Neck › Head`, `ShoulderL/R › ElbowL/R › HandL/R › HandPistolL/R A (inner) + B (outer)`,
`HipL/R › KneeL/R › AnkleL/R`. Holsters: `HolsterFrontL/R`, `HolsterRearL/R`; each contains a `_Pistol`.
Every pistol has a `_MuzzleSocket` node for VFX and bullet spawn. The model is 1.88 m tall and faces +Z, with Y up and units in metres.

## Holster → weapon-slot mapping (gameplay hook)
| Holster | Slot |
|---|---|
| In hands (4 guns) | 1. Iconic Quad Pistols (infinite reserve). They fire as a rolling volley: L-inner, R-inner, L-outer, R-outer |
| Front L+R | 2. Twin Uzis (visual stand-ins: swap the mesh when equipped) |
| Rear L+R | Backup pistols, used for the "Quick-Draw" reload-cancel / holster-swap animation |
| Back / hand-carried | 3. Shotgun, 4. Assault Rifle (picked up from the ground, not holstered) |

## Viewer
Open `ash_bridge_viewer.html` in a browser. It needs internet access because it loads three.js from a CDN. You can:
- switch poses: Idle (turnaround stance), Dual Aim, Run & Gun
- Fire (Space): cycles through all 4 hand guns, with muzzle flash, recoil and ejected brass
- Holster Swap (Q)
- Top-Down camera: Ash turns to face your cursor
- **Download .glb** for Unity, Unreal, Godot or Blender
