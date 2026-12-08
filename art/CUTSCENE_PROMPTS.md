# Cutscene images: what to generate

The story comics play between missions as full-screen stills with a slow pan and zoom. The game reads them from **`game/cutscenes/`** using the file names below. Any image that doesn't exist yet shows as a noir title card instead, so you can add them one at a time.

## Format (same for every image)
- **16:9 landscape, 1920×1080** (1600×900 is fine), saved as **.jpg**.
- **Keep the subject in the middle third.** Phones in portrait crop the sides, and the slow zoom crops the edges.
- **No text, speech bubbles, logos or watermarks.** The game adds the captions.
- **Leave the bottom fifth fairly dark.** Captions sit there.

**Style line.** Paste this at the end of every prompt:
> cinematic noir digital painting, rain, wet reflective surfaces, warm sodium-orange lamp light against cold blue shadows, magenta neon accents, red and blue police light wash, film grain, dramatic chiaroscuro, painterly, highly detailed, 16:9, no text

**Character lines.** Paste these whenever the character appears, so they stay consistent:
- **ASH:** a man in a red baseball cap and black balaclava, black suit jacket over an open white shirt, silver cross chain, twin drop-leg holsters
- **DANNY:** Ash's younger brother, Black man in his late 20s, short fade haircut, light beard, two thick gold chains, gold watch, black T-shirt with a red "A9D" logo, black jeans
- **SARAH:** Ash's wife, early 30s, dark hair, a black dress
- **MAYA:** Ash's daughter, about 7, long dark hair, a pink dress
- **KANE:** a bald man with a scarred head, black tactical gear, holding a drum-fed SMG
- **VANE:** an older man with silver hair, a dark pinstripe three-piece suit and a cane with a gold knob

---

## 1. Intro: before Mission 1 (`intro`)
`intro-1.jpg` already uses your house concept art. Replace it if you want a closer shot.

| File | Prompt |
|---|---|
| `intro-1.jpg` | Wide establishing shot of a quiet suburban street at midnight in heavy rain; a small two-storey house with one warm window; a black sedan with its headlights off parked across the road; puddles reflecting the streetlamp |
| `intro-2.jpg` | Low angle from the hallway floor as the front door explodes inward off its hinges; masked thugs in balaclavas silhouetted in the doorway against the rain and car headlights; splinters and glass in the air |
| `intro-3.jpg` | Through a rain-streaked car window: KANE pushing a crying little girl in a pink dress (MAYA) into the back of a black car at night; red tail lights; a woman's hand reaching from the doorway in the background |
| `intro-4.jpg` | ASH standing alone in the wrecked living room, face lit from below by a fallen lamp, rain blowing through the broken door; he is loading a pistol; four pistols on the table in front of him; jaw set, eyes hard |

## 2. Danny's confession: Mission 4, before the scene with Danny (`m4-confession`)
| File | Prompt |
|---|---|
| `m4-1.jpg` | DANNY slumped behind an overturned fridge used as a barricade in a trashed apartment kitchen at night; blood on his shirt; a shaking pistol in his hand; door riddled with bullet holes; harsh flickering fluorescent light |
| `m4-2.jpg` | Close-up of DANNY's face, bloodied and guilty, holding up a thick black leather ledger book; ASH out of focus in the foreground; a single orange lamp |
| `m4-3.jpg` | ASH helping DANNY to his feet, arm over his shoulder; both brothers lit by red and blue police light through a broken window; rain outside; determined |

## 3. Maya at the window: end of Mission 6 (`m6-window`)
| File | Prompt |
|---|---|
| `m6-1.jpg` | Close-up through a helicopter's rain-covered side window at night: MAYA's small face and hand pressed against the glass, frightened; the city lights far below; the window lit by the cockpit glow |
| `m6-2.jpg` | ASH alone on a skyscraper helipad in heavy rain, seen from behind, watching a helicopter's lights disappear into storm clouds; searchlights; a pistol hanging empty in his hand |
| `m6-3.jpg` | DANNY's hand on ASH's shoulder on the rooftop; both looking toward a distant mansion on sea cliffs lit by lightning on the horizon |

## 4. The reunion: end of Mission 7, the finale (`m7-reunion`)
| File | Prompt |
|---|---|
| `m7-1.jpg` | ASH on his knees in wet grass in a cliffside garden, hugging MAYA tightly; rain easing; the first grey-blue light of dawn over the sea; a fallen cane with a gold knob in the grass nearby |
| `m7-2.jpg` | A quiet hospital room at dawn; SARAH in the bed opening her eyes; soft warm light through the blinds; MAYA asleep in a chair beside her holding her hand |
| `m7-3.jpg` | ASH and DANNY walking away down a long coastal road at sunrise, seen from behind, the storm clouds breaking; ASH carrying his red cap in his hand |
| `m7-4.jpg` | A title image: a rain-soaked bridge at dawn, empty, with a red baseball cap resting on the railing; plenty of empty sky for the title |

---

## Adding them
1. Save the images with these exact file names.
2. Send them to me in chat. I'll compress them, put them in `game/cutscenes/` and republish the game.

   Or drop them into `game/cutscenes/` yourself.
3. Anything missing keeps showing its title card, so partial sets are fine.

The **in-engine cutscenes** need no images, because they use the 3D models in the level:
- Kane at Pier 9
- Brutus's entrance
- the Halvorsen roof
- the Hollow Twins
- Vane's gunship
- Vane and Maya in the garden
- the end of each mission

Their shots and lines are in `game/missions/cutscenes.js`.
