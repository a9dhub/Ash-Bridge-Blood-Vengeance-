# Ash Bridge: style guide (from the concept art)

| File | What it shows |
|---|---|
| `concept/cast-sheet.jpg` | The whole cast: Ash, Sarah (wife), Maya (daughter), the first boss, the twins, the mob boss, and the four thug types |
| `concept/ash-sheet-hud.jpg` | Ash turnaround, the four weapons, and the HUD (portrait and health bar, Focus dial, minimap, red target lock) |
| `concept/level-house.jpg` | Mission 1 as a dollhouse cutaway: wood floors, warm fallen lamp, wet street, police lights |
| `concept/level-casino.jpg` | Mission 3: red chevron carpet, green felt, magenta neon, a warm amber bar |
| `concept/level-containers.jpg` | Mission 2: rusted stacks, sodium floodlight, puddles, blood trail |

## How the game follows it
- **Camera and walls:** high three-quarter cutaway. Walls are drawn with **dark caps** so rooms read like the dollhouse renders.
- **Floors** (procedural textures in `game/play.html` → `surfaceKind`):
  - Casino, VIP and grand hall: **red chevron carpet**.
  - House rooms, apartments and offices: **wood**.
  - Kitchens and server rooms: **tile**.
  - Lobbies: **marble**.
  - Yards and gardens: **grass**.
  - Streets, lots and yards: **wet asphalt** with a specular sheen that catches the lamps.
  - Everything else: concrete.
- **Cast:**
  - **Thugs:** balaclavas. Pistol thugs wear a grey jacket. Uzi, shotgun and rifle thugs wear olive plate carriers. Riflemen and armoured thugs wear helmets.
  - **First boss:** bare scarred head and tactical black.
  - **Twins:** black leather and a black bob. Their scarves stay green (Rook) and white (Wren) so you can tell them apart from above.
  - **Mob boss:** a dark pinstripe three-piece, silver hair, and a cane with a gold knob.
  - **Sarah:** black dress. **Maya:** pink dress.
- **HUD:**
  - A **circular portrait** whose orange **ring is the Focus meter**. It glows when Dead-Eye is ready.
  - An **angled red health bar**.
  - The **square minimap** with red dots and a white arrow.
  - A **red bracket target lock** on whoever Ash is aiming at.
- **Light:** warm sodium and lamp sources against cold blue, plus magenta neon indoors and red/blue police wash outside. Always rain outdoors.
