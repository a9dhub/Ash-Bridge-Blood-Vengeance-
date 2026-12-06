# Prop kit (Blender)

`kit.py` builds every furniture and room model in the game, then exports `kit.glb`: one root node per model. It covers desks, chairs, sofas, tables, shelves, kitchen units, crates, drums, cars, door frames, paintings, lamps and more.

```sh
pip install bpy          # Blender 5.x as a Python module
python kit.py -- kit.glb
```

The textures in `tex/` are generated and shared across the models. Materials whose name ends in `_tint` take each prop's colour from the level data.

After exporting, shrink the textures to 512 px and convert them to WebP (the game used `gltf-transform resize` then `gltf-transform webp`). Copy the result to `game/models/kit.glb`, and also save it as base64 in `game/models/kit.json` for the claude.ai artifact host.

The game fits each model into its prop's box (`KIT_RULES` and `KIT_NOM` in `game/play.html`). If you change a model's proportions, update its entry in `KIT_NOM`.
