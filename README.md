# Pokémon Genesis — starter project

A free, browser-playable Pokémon fan-game prototype with an original region and enhanced GBA-inspired presentation.

## Run locally
Because the project uses JavaScript modules, run it from a local web server (not by opening `index.html` directly).

### Option A: Python
```bash
python3 -m http.server 8000
```
Then open http://localhost:8000

### Option B: VS Code
Install the free Live Server extension, right-click `index.html`, and choose **Open with Live Server**.

## Controls
- Move: Arrow keys or WASD
- Interact / advance dialogue: Space, Enter, or on-screen A button
- Menu: Escape, X, or MENU
- Save: Save button

## Current prototype
- Canvas-based crisp pixel rendering
- Original placeholder player and NPC sprites
- Data-driven starter village map
- Collision with trees, water, buildings and NPCs
- NPC and sign interactions
- Basic menu and local browser save

## Development notes
This is the first foundation build, not the complete game. The next systems should be implemented as separate modules: tile-map loading, sprite animation, encounter zones, creature database, battle engine, party, inventory, quests, and save migration.

The prototype currently uses original placeholder graphics and does not include official Pokémon artwork, music, or game files. Pokémon and related names are trademarks of their respective owners. This is an unofficial fan project.
