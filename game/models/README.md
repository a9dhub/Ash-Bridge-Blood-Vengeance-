# Character models

| File | Who | Source | Notes |
|---|---|---|---|
| `ash.glb` (+ `ash.json`, the same file base64-encoded for the artifact host, which does not serve .glb) | Ash Bridge (player) | Meshy AI, rigged with Mixamo ("Crimson Enforcer") | 13.8k vertices, Mixamo skeleton, animations: Running, Walking, Casual_Walk. Textures resized to 1024² WebP (13.2 MB → 1.4 MB) with `gltf-transform resize` + `webp`. |

| `thug-pistol.glb` (+ `.json`) | Pistol thug (every `pistol` enemy) | Meshy AI "Masked Gunman" + Mixamo | 13k vertices. Clips: Idle_11/12, Walking, Running, Walk_Forward/Backward_While_Shooting, dying_backwards, Electrocuted_Fall. Textures 1024² WebP, 13.1 MB → 2.3 MB. |

| `merc-rifle.glb` (+ `.json`) | Rifle merc (every `rifle` enemy) | Meshy AI "Shadow Operative" + Mixamo | 18.5k vertices, 16 clips. Uses Idle/Alert, Walk_Forward_While_Shooting (also as his patrol walk, because plain Walking swings the rifle one-handed), Running, Walk_Backward_with_Gun. **No death clip:** the game topples him backwards in code. 14.3 MB → 2.5 MB. |

| `goon-uzi.glb` (+ `.json`) | Uzi goon (every `uzi` enemy) | Meshy AI "Masked Tactical Operative" + Mixamo, **empty hands** | 16k vertices, full finger bones. Clips: Idle_11, Walking, Running, dying_backwards. The Uzi is a game mesh on the right-hand bone (`handWeapon`). When he fights, both arms are raised in code (`procAim`). Backpedalling plays Walking in reverse (`revBack`). 13 MB → 2.1 MB. |

| `enforcer-shotgun.glb` (+ `.json`) | Shotgun enforcer (every `shotgun` enemy) | Meshy AI "Tactical Enforcer" + Mixamo, empty hands | 16.8k vertices. Clips: Idle_11, Walking, Running, Dead. Pump shotgun is a game mesh on the right hand. Arms are raised in code when he fights. 13 MB → 2.1 MB. |

| `boss-kane.glb` (+ `.json`) | Marcus "The Ferryman" Kane, first boss (Mission 1 at the car, Mission 2 at Pier 9) | Meshy AI "Battle Worn Operative" + Mixamo, empty hands | 17.7k vertices. Clips: Idle_03, Walking, Running, Shot_and_Fall_Backward. Drum-fed SMG on the right hand. 14 MB → 2.6 MB. |
| *(reuses `enforcer-shotgun`)* | Armoured thug (every `armored` enemy) | — | The enforcer model scaled to 1.3, tinted steel-grey, with a helmet, chest and back plates and shoulder pads bolted to the bones. Carries a rifle. |

| `boss-twin.glb` (+ `.json`) | The Hollow Twins, Rook and Wren (Mission 5) | Meshy AI "Midnight Sentinel" + Mixamo, empty hands | 14.3k vertices. Clips: Walking, Running, Walk_Forward_While_Shooting (also frozen as the standing pose), Fall_Dead_from_Abdominal_Injury. One model for both twins; a neck scarf in each twin's colour (Rook green, Wren white) tells them apart. Uzi on the right hand. 10.9 MB → 1.9 MB. |

| `boss-brutus.glb` (+ `.json`) | Brutus (M3), and for now Silas (M4) and Marlowe (M6) | Meshy AI "The Executive" + Mixamo, empty hands | Arrived at **176k vertices / 21 MB**; welded + `gltf-transform simplify --ratio 0.11` → 26k vertices, 3.6 MB. Clips: Idle_02, Idle_4, Walking, Running, Shot_and_Fall_Backward. Shotgun on the right hand. |

| `boss-vane.glb` (+ `.json`) | Augustin Vane, the Ledger King (M7) | Meshy AI "The Executive Stance" + Mixamo, empty hands | 189k vertices → simplified to 32k, 22.5 MB → 3.8 MB. Clips: Walking (also frozen as his standing pose), Running, Dead. Gold revolvers "Debit & Credit" in **both** hands (`dual`). |

| `danny.glb` (+ `.json`) | Danny Bridge (M4 companion; playable in M6–M7) | Meshy AI "AOD Sentinel" + Mixamo, empty hands | 14.8k vertices. Clips: Walking, Running, Shot_and_Blown_Back (played when you die as Danny). Uses the same brother code as Ash (`setupBrotherGLB`): speed-blended walk/run, legs follow movement, procedural aim. Pistol on the right hand, shown once Ash gives it to him. 11.8 MB → 1.6 MB. |

| `sarah.glb` (+ `.json`) | Sarah Bridge, Ash's wife (Mission 1) | Meshy AI "Outstretched Elegance" + Mixamo | 14.2k vertices. Shown lying wounded: the last frame of Fall_Dead_from_Abdominal_Injury (`STORY_MODELS`). 10 MB → 1.4 MB. |

| `maya.glb` (+ `.json`) | Maya Bridge, Ash's daughter (Missions 1, 6, 7) | Meshy AI "Still Wings" + Mixamo | 16.4k vertices. The npc root is already child-sized (×0.62). Stands on a frozen Walking frame and blends to Running when she moves (she runs to safety in the finale). 11.8 MB → 2.5 MB. |

All looping clips have their sideways root motion removed (`inPlace`), so animations can't slide a character away from where the game puts him.

**Enemies (`ENEMY_MODELS` in play.html):** one model per enemy type, cloned for every thug with its own mixer. The thug idles when calm, walks or runs, backpedals while shooting, holds an aiming pose while standing in a fight, flinches when hit and plays the death fall. Add a type by putting its file here and adding an entry to `ENEMY_MODELS` that maps its clip names.

## How the game uses Ash (`play.html` → `setupAshGLB` / `updateAshGLB`)
- The procedural Ash rig stays as the invisible "logic body": its muzzles still spawn bullets, and its pivot still tilts for the dive, roll, lean and melee. The skinned model rides inside it.
- **Walk/run blend** by actual speed. Idle is the walk cycle frozen on its feet-together frame. Backpedalling plays the cycle in reverse.
- **Legs follow the movement direction** while the spine twists back toward the aim (up to 90°).
- **Aim pose:** while shooting, both arms are pointed procedurally at the target, with recoil.
- The model's own pistols show only while the twin pistols are equipped. Other weapons use the game's gun meshes.
- If the file can't load, the game keeps the simple figure.

## Adding more characters
1. Generate in Meshy from the concept sheet, then rig and animate in Mixamo. Useful clips: Idle, Walking, Running, Pistol Idle, Shooting, Death, Dive/Roll, Punch.
2. Shrink: `gltf-transform resize in.glb tmp.glb --width 1024 --height 1024 && gltf-transform webp tmp.glb out.glb --quality 82`.
3. Drop the file here and tell Claude which character it is.
