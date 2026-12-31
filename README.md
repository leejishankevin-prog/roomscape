# Roomscape
- index.html: layout and Three.js CDN import
- style.css: interface styling
- app.js: models, room, editing, lighting, saving

Run locally: `python3 -m http.server` in this folder, then open http://localhost:8000 (double-clicking index.html will not work).

GitHub Pages: create a repository, use Add file > Upload files to add these files at its root, then Settings > Pages > Deploy from a branch > main, / (root).

Controls: left-drag orbits, right-drag pans, scroll zooms, drag objects to move. R rotates, Delete removes, Ctrl+Z / Ctrl+Y undo and redo, Ctrl+D duplicates, Ctrl+S saves.

New: drag handles, Lock all, Walk mode (WASD moves, mouse or arrows look, Space jumps, Shift sneaks, R sprints; press Esc to free the mouse, Esc again to exit), screen pictures.

Limitations: fan blades do not spin; furniture can overlap; walk mode needs a keyboard and passes through furniture; designs stay in this browser.
