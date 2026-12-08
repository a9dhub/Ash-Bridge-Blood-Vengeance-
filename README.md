# Roots of War

*Build your homeland. Defend your heritage. Rise as an empire.*

A 3D real-time strategy and village-building game inspired by African history,
starting with Zimbabwe and Great Zimbabwe. This is the playable **browser alpha**
(HTML5 / WebGL with three.js). There is no build step.

## Run it

The game uses ES modules, so serve the `game/` folder from any static web server
and open it in a browser:

```bash
cd game
python3 -m http.server 8000      # or: npx serve .
# then open http://localhost:8000
```

Opening `index.html` straight from disk (`file://`) will not work, because
browsers block module imports there.

## What is in the alpha

- **Main menu**: new game (nation, clan name, emblem), continue, 3 save slots, settings, Historical Codex, credits.
- **Village**: 13 building types, each with 4 visual levels and timed upgrades. A grid overlay shows green (valid), red (invalid) and yellow (selected). Buildings can be moved and rotated in Edit Mode. Resources are collected from producers, and the territory can be expanded.
- **Walls**: 4 wall tiers, each segment with its own health, plus a gate the defenders can pass through. Walls block enemies and break into breaches, and can be repaired. Watchtowers fire visible arrows.
- **Warriors**: Spearman, Royal Archer, Shadow Scout, Imperial Shield Guardian, Wall Breaker, Ancestral Healer, Spirit Caller, War Elephant. Each is rigged and animated, with 4 upgrade levels.
- **War Wardrobe**: a 3D preview you can rotate, plus training queues and upgrades.
- **Invasions**: they arrive automatically on a countdown and are fought inside your live village. Enemies are colonial expeditionary forces and fictional raiders.
- **Raids**: an 8-stage campaign and rival camps, each with 30 s of scouting, a 3-minute battle, deployment from the map edges, and a 3-star score.
- **Ancestral Abilities**: Emerald Healing, Lion's Fury, Ancestral Protection, Thunder of the Ancestors, Earth Awakening. These are clearly marked as fiction.
- **Camera**: drag, pinch or scroll to zoom, Q/E to rotate, Space to reset.
- **Audio and saves**: procedural adaptive music for the village, danger and battle states. Saves go to localStorage and autosave.

## Layout

```
game/            the playable game (index.html, css/, src/, vendor/three/)
game/src/        config.js (all balance data), game.js (rules), battle.js (combat),
                 village.js, world.js, ui.js, models/ (procedural 3D models)
game/assets/     drop-in folder for future GLB models (see its README)
docs/            design notes and the concept-art references
```

See `docs/DESIGN.md` for design notes and the roadmap.
