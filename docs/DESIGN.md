# Colonel Wars: design notes (alpha)

## Core loop
Collect, then build, then upgrade (4 levels), then train, then raid, then defend.

## Tuning
All numbers live in `game/src/config.js`: buildings, walls, units, enemies,
abilities, campaign, missions and the invasion timer.

## Combat
One shared simulation (`battle.js`) runs both village defence and raids:
- A* pathfinding on a 64×64 grid. Walls are passable at a cost, which makes units attack them and leaves a breach. Gates let only their owners through.
- Melee and ranged attacks, splash damage, healers, a guardian taunt, a wall-breaker bonus against walls, and elephants that trample.
- Abilities hook into the same damage pipeline.

## History and fiction
The Historical Codex tags every entry as **History** or **Game fiction**.
Emerald Bloom, Ancestral Stones and the ancestral abilities are fiction.
Enemies are 19th-century colonial expeditionary forces and fictional raiders.
The game does not target any present-day nation or ethnic group.

## Roadmap
1. Authored GLB models and animations (see `game/assets/README.md`). Recorded audio.
2. More nations (Ethiopia/Aksum, Mali, Asante, Zulu, Kongo …). They are already listed in `NATIONS`.
3. Districts and empire map, alliances, and an online PvP backend.
4. A possible port to Godot or Unity. The rules and data in `config.js`, `game.js` and `battle.js` are engine-agnostic.
