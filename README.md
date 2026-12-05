# Ash Bridge: Blood Vengeance

A 3D top-down noir shooter.

- **Player character:** [`characters/ash-bridge/`](characters/ash-bridge/ASH_BRIDGE.md) includes an interactive 3D viewer, a `.glb` model and the character sheet.
- **Boss design:** [`design/BOSSES.md`](design/BOSSES.md) covers Marcus "The Ferryman" Kane, the Hollow Twins and Augustin Vane.
- **Mission 1 layout:** [`levels/mission-01/`](levels/mission-01/MISSION_01.md) has an interactive 3D greybox blockout and a beat-by-beat walkthrough.
- **Mission 2 layout:** [`levels/mission-02/`](levels/mission-02/MISSION_02.md) covers the harbour gate, chop-shop, container stacks and the Pier 9 fight with Kane.
- **Mission 3 layout:** [`levels/mission-03/`](levels/mission-03/MISSION_03.md) has the greybox blockout and walkthrough, plus the mobile control scheme.
- **Mission 4 layout:** [`levels/mission-04/`](levels/mission-04/MISSION_04.md) covers the burning tenement, Danny's twist and the rooftop ambush.
- **Mission 5 layout:** [`levels/mission-05/`](levels/mission-05/MISSION_05.md) covers the railyard, the moving freight train and the Hollow Twins.
- **Mission 6 layout:** [`levels/mission-06/`](levels/mission-06/MISSION_06.md) covers Vane Tower: blackout stealth, Danny's rescue, the gunship, and Vane's escape.
- **Mission 7 layout:** [`levels/mission-07/`](levels/mission-07/MISSION_07.md) is the finale: brother switching, Accounts Payable, Danny's vault, the hostage, and the quick-draw duel with Vane.

## Play it
[`game/play.html`](game/play.html) is the whole game, on phone (touch twin-stick) and desktop (keyboard and mouse).

- **Story mode:** all 7 missions, from the house to The End. It has the 4-weapon arsenal with enemy drops, Bullet Time, Dead-Eye, cover, diving and melee, and the Kane, Brutus, Silas, Hollow Twins, Marlowe, gunship and Vane boss fights. There's blackout stealth in Mission 6 and brother switching in Missions 6 and 7.
- **Cutscenes:** in-engine scenes with the 3D models, and picture-comic story panels (`game/cutscenes/`). **Cutscenes** on the title screen plays any of them, or the whole story.
- **VS Mode:** online battles between friends on any level, with 10 fighters to choose from. Online play works when the game runs as a claude.ai artifact (it uses the page's `room` capability), for people added in its Share menu. Anywhere else, **Practise alone** still works.
- **Camera:** top-down, behind Ash (third person), or first person with his hands and guns. Switch with **CAM** or the **T** key.
- **Audio:** music that reacts to fights, footsteps for each floor type, positional gunfire, and guard shouts (`game/voices/barks/`, made with `tools/make-barks.py`).

### Run it yourself
The game loads its models and images with `fetch`, so it needs a web server rather than opening the file directly:

```sh
cd game
python3 -m http.server 8000
# then open http://localhost:8000/play.html
```

Three.js is loaded from the jsDelivr CDN, so you need an internet connection. The character models are in `game/models/` (each as a `.glb` and a base64 `.json` copy).
