# Assets

All alpha models are generated procedurally in `src/models/`. They are low-poly
stand-ins built from primitives, with code-driven rigs and animations.

To swap in authored art (for example GLB exports from Blender or Meshy):

- `models/buildings/<type>_L<1-4>.glb`: one file per building level, with its origin at the footprint centre and +Z facing forward.
- `models/units/<type>.glb`: one rigged character per class. Use the clips `idle`, `walk`, `run`, `attack`, `hit`, `die`, `victory` and `train`.

`GLTFLoader` and `SkeletonUtils` are already vendored in `vendor/three/`. The
hooks to change are `buildingModel()` in `src/models/buildings.js` and
`createUnitModel()` in `src/models/units.js`. Fall back to the procedural model
when a file is missing.
