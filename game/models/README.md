# Character models

| File | Who | Source | Notes |
|---|---|---|---|
| `ash.glb` (+ `ash.json`, the same file base64-encoded for the artifact host, which does not serve .glb) | Ash Bridge (player) | Meshy AI, rigged with Mixamo ("Crimson Enforcer") | 13.8k vertices, Mixamo skeleton, animations: Running, Walking, Casual_Walk. Textures resized to 1024² WebP (13.2 MB → 1.4 MB) with `gltf-transform resize` + `webp`. |

## How the game uses it (`play.html` → `setupAshGLB` / `updateAshGLB`)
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
