# Tests

Browser tests for the game, run in headless Chromium with Playwright. Each file is a plain Node script that
prints `PASS` / `FAIL` lines and a summary, and exits non-zero if anything failed.

```
tests/run.sh              # all of them (starts the game's server on port 8123 if it isn't running)
tests/run.sh core mp      # just these
node tests/perf.js out.json   # performance numbers (not pass/fail), optionally saved to compare runs
```

Playwright must be installed where Node can find it (`run.sh` sets `NODE_PATH` to the global modules).

| File | What it checks |
| --- | --- |
| `core.js` | The game starts; chunks mesh; edits across section lines show; raycasts; light; every chunk shows what meshing it from scratch gives |
| `layers.js` | The deep layer and the Hush stream, mesh and take edits |
| `mp.js` | Two players on the server: an edit reaches the other player and is meshed right; the shared forecast and guardian wins; another player's clothes and cape |
| `creatures.js` | Creature models merge their boxes, keep moving parts, and hide past the fog |
| `farland.js` | Far-land tiles refine near the player, coarsen far off, and cover the view ring |
| `caves.js` | Land made in a worker matches the main thread's; light is settled across chunk borders; cave culling leaves sections out but draws the same picture, pixel for pixel; the chunk batches stay consistent |
| `blueprints.js` | Every block turns and flips back to itself; a blueprint's code reads back the same (a missing mod's block turns placeholder); saving a build keeps its signs and banners; creative builds it turned, and undo takes it back; a survival ghost is filled by hand (turned to the ghost's facing) and by the builder's satchel; ghosts are saved and cleared; the blueprint book exports and imports; two players share a ghost |
| `building.js` | Vertical slabs for every slab material (the half on their facing side), placed against a side or on the far side of a top, two making a full block; the paint roller loaded with dye (another colour washes it), repainting wool, both halves of a door, a banner's cloth and a sneak 3 × 3 patch, a coat a block, undone in creative; shingles in every shape, copper weathering, slate in the deep; grown village houses roofed in shingles, old ones not |
| `coast.js` | Rock pools (mussels, sea glass) and hot springs (with crust) in made land; the new recipes and blocks; the weather planned ahead, the forecast's words, fair weather, the weather that comes being the weather forecast; the weathervane; a barometer's signal, its storms-only mode and going quiet; fleece and glass sparing crops, frost setting tender crops back (killing one just sown, leaving hardy ones), on frost nights only and not on peaceful; hail up high; the tide rising a block and going again (more in `water.js`); bathing in a hot spring; charts copied, updated, locked, merged and read |
| `water.js` | (F10) Water in sixteen levels: a source runs 15 blocks, a level lower each, all round, drawn in sixteenths, and drains when taken; running water from older saves carries on in the new levels. The tide: the sea within 64 blocks of the shore rises a block (all of the lake by the start), runs out over the beach a level lower each block, is all drawn, isn't saved, and goes at low tide (old tide water too), a little each frame; it floods through plants, bushes and leaves (a plant set in it flooded and drawn with the water, the water left when one's broken, the plants dry again at low tide); a server drops old tide water |
| `style.js` | (F7) The clothes items; making them at the loom (and not without the wool), recolouring there and with a loaded roller; the clothes slots taking only the right piece, tapping to wear, drawn on your figure and the sleeve, carried in your look, armour still counting, a banner worn as a cape; armour stands taking, drawing and giving back clothes (and when broken); clothes kept in the save; workers selling theirs; the battery saver's effects, resolution, far creatures, 30 and 10 fps, auto and off; the interface size scaling the HUD and panels, which still fit on a phone at 150% |
| `guardians.js` | The Bellwarden and the Squall and what they leave; the Bellwarden asleep behind a shut vault and waking (only one) once it's open, its bubble vents, a toll throwing you back and squeezing the air out, breath over a vent, the lanterns going out one by one from half health and coming back on when it falls; the Squall staying away from a full chest or a calm sky and coming in a thunderstorm, its dark core shrugging off blows, its lit core after a throw, its own lightning sparing it, metal armour noticed, its split into three, the little squalls going with it; both back a year on, stronger; the year saved and a bad save cleaned; stormglass power in a storm and charged by lightning; the tidal hammer in water; the weather charm once a day |
| `perf.js` | Draw calls, triangles and frame rate at fixed spots (on the surface, in caves, inside rock), desktop-sized and phone-sized; and the walking hitch: the world's own work in each frame while flying in a line, with the CPU slowed down like a phone's (`ONLY=walk` for just that) |
| `i18n.js` | Translation: `lang/en.json` complete; the test language (`?lang=pseudo`) on the page, menus, inventory, guidebook, skills, names, toasts and the death screen; plurals and nested keys; mods' strings; longer text fitting a phone at 150%; server messages as keys |
| `desktop.js` | The desktop app: the game from `app://`, nothing of Node in the page, storage kept across restarts, exports as files, F11 and the browser keys, and Host a game (a browser player joining, stopping, quitting). Needs `cd desktop && npm install`; `run.sh` includes it once that's done, and gives it a virtual screen |

`lib.js` has the shared helpers: `openGame` starts a fresh world on a fixed seed (`?seed=` in the address),
`settle` waits for every chunk in view to be meshed, `goTo` moves the player, `caveSpot` finds open space underground, and `sceneStats` adds up what one
frame draws. Tests use `window.minicraft`, the game's handle for tests, and `world.verifyMeshes()`, which meshes
each shown chunk again and lists any whose triangles differ from what's on screen.

Lint with `node $(npm root -g)/eslint/bin/eslint.js .`. The config is `eslint.config.mjs`. It needs no plugins and
only catches mistakes like undefined names and duplicate keys; it doesn't enforce a style.

**In the desktop app.** After `cd desktop && npm install`, `DESKTOP=1 tests/run.sh core style i18n mp` runs those
tests in the app instead of Chromium: each browser context is the app started on a data folder of its own, and the
game is loaded from `app://minicraft/` (multiplayer still uses the test server). Add
`MINICRAFT_APP=desktop/dist/linux-unpacked/minicraft` to run them in a built app (after `npm run desktop:dist`).
With no screen, `run.sh` puts the app on a virtual one (`xvfb-run`). `perf.js` is browser-only.
