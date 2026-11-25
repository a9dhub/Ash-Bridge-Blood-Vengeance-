# Meshy reference images

One clean, full-body image per character, cut from `../concept/cast-sheet.jpg` and enlarged to 1024×1024.
Upload them to **Meshy → Image to 3D** (one at a time), then rig and animate in **Mixamo**, exactly like `game/models/ash.glb`.

Ash is already done, so these are the rest of the cast.

## Meshy settings that worked for Ash
- **Topology:** quad, target about **15–30k polygons** (phones). **Symmetry:** auto. **Texture:** on, PBR on.
- Export **FBX** for Mixamo. In Mixamo pick **Without Skin** for extra clips, download each clip, and export one combined GLB.
- **Animations each enemy needs:** Idle (Pistol Idle / Rifle Idle), Walking, Running, Shooting, Hit Reaction, Death.
- **For Ash, add:** Pistol Idle, Shooting, Dive Roll, Punch, Kick, Death.

## Prompts (paste into Meshy's text box alongside the image, or use Text to 3D if an image won't work)
| File | Character | Prompt |
|---|---|---|
| `01-pistol-thug.png` | Pistol thug | Street gangster, grey balaclava, grey zip jacket over a beige t-shirt, dark jeans, worn boots, pistol in right hand, standing, full body, game character, realistic |
| `02-uzi-goon.png` | Uzi goon | Syndicate soldier, black balaclava, olive plate carrier vest with pouches, olive cargo pants, knee pads, combat boots, holding a compact submachine gun, standing, full body |
| `03-shotgun-enforcer.png` | Shotgun enforcer | Heavyset bearded enforcer, black tactical vest over a dark jacket, blue jeans, knee pads, boots, pump-action shotgun held across the body, standing, full body |
| `04-rifle-merc.png` | Rifle merc | Mercenary in black tactical gear, black helmet and face mask, plate carrier, gloves, assault rifle at the ready, standing, full body |
| `05-first-boss-kaelen.png` | Victor "Scar" Kaelen | Big scarred enforcer, short dark hair, facial scar, black tactical vest and pants, drum-fed submachine gun, thigh holster, combat boots, standing, full body |
| `06-twin-rook.png` / `07-twin-wren.png` | The Twins | Slim female assassin, black bob haircut, black leather jacket and leather pants, high-heeled boots, holding a compact submachine gun, full body. **Make one model and use it for both twins.** The game tints their scarves green and white. |
| `08-mob-boss-vane-seated.png` | Augustin Vane | Elderly mob boss, silver hair, dark pinstripe three-piece suit, red tie, gold-topped walking cane, **standing**, full body. The concept is seated, so tell Meshy "standing", or generate a standing image first, or it will model the chair too. |
| `09-daughter-maya.png` | Maya (daughter) | Young girl about 8 years old, dark shoulder-length hair, pink short-sleeved dress, white shoes, standing, full body |
| `10-wife-sarah.png` | Sarah (wife) | Woman in her thirties, shoulder-length brown hair, simple black short-sleeved dress, standing relaxed, full body |

## Tips
- If Meshy fuses the gun into the body, regenerate with "**A-pose, arms slightly away from the body**".
- Keep each final GLB under about 3 MB. Claude will shrink the textures (1024² WebP) and wire it into the game.
- Send models back the same way you sent Ash: attach the animated GLB.
