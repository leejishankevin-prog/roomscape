# Roomscape
- index.html: layout and Three.js CDN import
- style.css: interface styling
- app.js: models, room, editing, lighting, saving

Run locally: `python3 -m http.server` in this folder, then open http://localhost:8000 (double-clicking index.html will not work).

GitHub Pages: create a repository, use Add file > Upload files to add these files at its root, then Settings > Pages > Deploy from a branch > main, / (root).

Controls: left-drag orbits, right-drag pans, scroll zooms, drag objects to move. R rotates, Delete removes, Ctrl+Z / Ctrl+Y undo and redo, Ctrl+D duplicates, Ctrl+S saves.

Limitations: no corner window; no hanging plant or separate monitor light bar; screens share one tilt and have no separate swivel; objects can overlap; accessories do not snap onto headphone stands or shelves; moving or rotating a desk by number fields does not carry its accessories; simple untextured materials; many lamps will slow a Chromebook; designs are stored only in this browser.
