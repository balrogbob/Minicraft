# Loose ends: a plan for the ideas we never built

This is a plan. F1 to F9 are built, so all of it (each has an "As built" note); the rest isn't yet. Over earlier rounds, a number
of ideas were suggested and never picked up. This plan gathers them and sets out stages (F1 to F9) for building
them, the way E1 to E8 and R1 to R6 were built.

## Contents

- [What's in and what's out](#whats-in-and-whats-out)
- [Stages at a glance](#stages-at-a-glance)
- [F1: Performance I, sections and draw calls](#f1-performance-i-sections-and-draw-calls)
- [F2: Performance II, workers and cave culling](#f2-performance-ii-workers-and-cave-culling)
- [F3: Blueprints](#f3-blueprints)
- [F4: Building tools and shapes](#f4-building-tools-and-shapes)
- [F5: Weather, crops and the coast](#f5-weather-crops-and-the-coast)
- [F6: Two new guardians](#f6-two-new-guardians)
- [F7: Clothes, battery saver and UI scale](#f7-clothes-battery-saver-and-ui-scale)
- [F8: Translations](#f8-translations)
- [F9: Desktop app](#f9-desktop-app)
- [F10: Water and the tide, redone](#f10-water-and-the-tide-redone)
- [Playing together](#playing-together)
- [Risks](#risks)
- [Decisions](#decisions)

## What's in and what's out

**In**, as ideas that came up and were checked against the code as not built:

| Idea | Stage |
| --- | --- |
| Chunks split into 16-high sections, fewer draw calls for creatures and models, coarser distant land | F1 |
| Generation and lighting off the main thread, culling caves you can't see | F2 |
| Blueprints: save a copy-tool selection and build it again, in any world | F3 |
| Paint roller, vertical slabs, roof shingles | F4 |
| Weathervane and barometer, frost and hail damage to crops | F5 |
| Tides and rock pools, hot springs | F5 |
| Cartography table | F5 |
| A guardian for the sunken temples, and a storm creature for the sky islands | F6 |
| Decorative clothes worn over armour | F7 |
| Battery-saver mode, UI scale slider | F7 |
| Translations | F8 |
| A desktop app (Electron) | F9 |

**Out:**

- **A storage network.** The logistics network already does this. Its Request Table lists and searches everything
  the network holds or can make and orders it, and the remote orderer works from anywhere. Only a "storage drive"
  block would be new, and it would add little.
- **A cavern boss.** It already exists: the Hollow Warden keeps the lost halls, and the deep fortress has its golem.

## Stages at a glance

| Stage | What | Size |
| --- | --- | --- |
| F1 | Performance I: 16-high sections, merged creature and model meshes, far-land rings | L |
| F2 | Performance II: generation and lighting in workers, cave culling | L |
| F3 | Blueprints | M |
| F4 | Paint roller, vertical slabs, roof shingles | M |
| F5 | Forecasts, crop frost and hail, tides, rock pools, hot springs, cartography table | L |
| F6 | The temple guardian and the storm creature | M–L |
| F7 | Clothes over armour, battery saver, UI scale | M |
| F8 | Translations | L |
| F9 | Desktop app | M |

The order puts performance first: every later stage adds things to draw, and F1 and F2 carry the most risk, so they
are best done while the rest stands still. Translations come late, so that the one big sweep for text also picks up
everything F3 to F7 add. The desktop app comes last because it packages whatever the game is by then.

Each stage is one PR, with its own browser tests and multiplayer tests where they apply, the full suite, a README
update, guidebook goals and achievements where they fit, and a note here on what was built.

## F1: Performance I, sections and draw calls

PERFORMANCE.md lists 12 changes. Shader variants, automatic resolution, meshing in workers and the performance
overlay are in. This stage takes items 5, 10 and 11, and starts by re-checking the others (3, 8 and 9) and doing any
that aren't.

- **16-high sections (item 5).** Each chunk column is meshed as one mesh today. Instead:
  - Mesh it as 16-high sections, 8 in a normal world and more in a tall one, each with its own solid and water
    mesh.
  - Skip sections that are all air, and sections that are all solid with solid neighbours on every side.
  - Frustum-cull each section on its own.
  - An edit re-meshes only its own section, plus the section above or below when it's on the boundary.
  - The worker job gains a y range. Light, AO and face culling still read the whole 3×3 column neighbourhood, so
    sections join up without seams.
  - Mirrors and the deep layer read the chunk data, not the meshes, so they are unaffected. That needs checking.
    Path tracing is switched off (see [Decisions](#decisions)) and isn't kept working.
- **Creatures and models (item 10).**
  - Merge each creature's boxes into one geometry per part that moves (body, head, legs), not one mesh per box.
  - Merge furniture and decor models in a chunk into the section mesh, which is mostly done already for blocks with
    models.
  - Hide creatures past a distance, a little beyond the fog, and stop animating them.
- **Distant land (item 11).** Put far-land tiles in rings of coarser detail, halving resolution each ring, and merge
  each ring into a few meshes.
- **Measuring.** The same scripts as PERFORMANCE.md, before and after, at a phone-like 2× pixel ratio and at
  desktop size. Draw calls, triangles and fps all go in the stage notes.
- **Target:** under 100 draw calls on a typical view, and a fifth fewer triangles at view distance 6.

### As built in F1

- **Sections.** Chunks are meshed in 16-high sections in the worker. An edit re-meshes only the sections it
  touches: its own, plus the one above or below on a boundary. Falling water, wheels and plants reach a little
  further. Each chunk still draws as **one** solid and one water mesh, with the fresh sections spliced in. Before
  each draw, a per-camera draw range cuts it down to the sections in view, using each section's exact box. Separate
  meshes per section were tried first; draw calls nearly doubled (250 → 440), so they were dropped. Shadow, mirror
  and reflection passes draw the whole chunk.
- **Creatures.** Each creature's boxes are merged into one geometry per material for every part that moves, and
  parts the game shows and hides stay separate. Over all 45 kinds, meshes per creature went from 15.8 to 7.4 on
  average (villager 14 → 6, horse 18 → 7, buffalo 23 → 7). Creatures past the fog are hidden and not animated.
  Birds, owls and bats are left as they were: they have few parts, and those are referenced by name.
- **Far land.** A three-level quadtree of tiles (64, 128 and 256 blocks, all 16 × 16 cells). Coarse tiles have
  skirts so the levels meet without gaps. About 27 tiles are in view, against about 85 before.
- **Items 3, 8 and 9.** Item 3 doesn't apply: path tracing is off and its code sits behind its own define. Item 8 is
  done: the meshing budget is 3 ms on phones, and a mesh is only forced through for chunks next to the player.
  Item 9 was dropped: a CPU profile put the game's own script at under 2% of main-thread time, with nearly all the
  rest spent in rendering, so throttling ticks would gain nothing measurable.
- **Tests.** They now live in `tests/` (see its README): core, layers, multiplayer, creatures and far land, 39
  checks. `world.verifyMeshes()` meshes every shown chunk from scratch and compares it with what's on screen.
- **Measured** at the same spots, seed 12345, view distance 6, desktop 960×540. Frame rates are from software
  rendering, so only the direction counts. Each fps value is the range over two runs.

  | View | Triangles | Draw calls | fps |
  | --- | --- | --- | --- |
  | Surface, looking out | 542k → 420k (−22%) | 239–448 → 193–220 | about the same (9–13 → 10–11) |
  | Surface, looking down | 633k → 336k (−47%) | 363–456 → 260–289 | 11–15 → 17–18.5 |
  | In the deep | 522k → 209k (−60%) | 125 → 122 | 14–15 → 18–19 |

  The triangle target is met. **The draw-call target isn't.** A typical view still makes about 190 calls: about 130
  chunks, 20–90 creatures and about 30 others. Getting under 100 needs chunks batched into a few large buffers drawn
  together. F2's cave culling needs that same buffer machinery, so it moves there.

## F2: Performance II, workers and cave culling

- **Generation and lighting in workers.**
  - The terrain generator is pure, apart from its seed and the mod hooks, so it can run in a worker:
    `generateChunk`, `generateDeep` and `generateHush`.
  - Its first sunlight and block-light pass goes with it.
  - Light from *edits* stays on the main thread, since it's small and has to be immediate.
  - Mods that add terrain (E8) send their generator hooks to the worker the way mods' blocks already go to the mesh
    workers. A mod that can't be sent falls back to the main thread for its chunks.
  - The `?syncmesh` style switch, `?syncgen`, keeps everything on the main thread for tests.
- **Cave culling (item 6).**
  - Per section, store which of its six faces can see each other through non-opaque cells: the usual connectivity
    flood fill, done in the worker when the section is meshed.
  - Each frame, walk from the camera's section through faces that connect, and draw only the sections reached.
  - On the surface, most caves drop out. Underground, most of the surface does.
  - The flood fill is redone only when a section changes.
- **Measuring:** the walking hitch on a phone profile (the 20–30 ms spikes in PERFORMANCE.md), and triangles drawn
  on the surface and in caves.

### As built in F2

- **Land in workers.** One or two workers make new chunks: `gen-worker.js` sets up a generator like the game's,
  with the same seed and the same layout calls replayed, and makes each chunk. They also light it by itself
  (`light.js`): sunlight down its columns and light from its own lamps, spread as far as they reach inside it. The
  world then joins the light up across the chunk's borders and the seam between the layers. It compares each pair
  of cells across them, and spreads on only where one side would brighten the other. That's the same settled light
  as before: on the same seed, the light in every chunk round the start matched the old lighting exactly. Chunks
  loaded from storage, or made with no workers, are lit the same two-step way on the main thread. `?syncgen` keeps
  it all there. No mod adds terrain yet, so there were no mod generator hooks to send.
- **Chunks in batches.** That's the draw-call work carried over from F1. Every chunk section is a piece of a
  BatchedMesh, one for solid blocks and one for water, and a whole one is drawn with a single draw call. Before
  each picture (the view, a shadow, a mirror) each works out which of its pieces are in that camera's view, by
  their boxes, and sorts them: near first, or far first for water. The pieces go in fixed pages of 512k vertices
  (64k for water), and a full page means another page, never a copy. A first version grew its buffers instead, and
  that cost a 300 ms pause in the middle of a walk. Free room in a page is found best-fit, and freed room is joined
  up again. At view distance 6 the pages hold 2.1M vertices for 1.86M in use: about what the separate meshes took.
  Vertices stay chunk-local; each piece is moved to its chunk by its own matrix.
- **Cave culling (item 6).** The mesher works out, for each section, which of its faces see which others through
  cells that aren't solid. Each picture of the view walks from the camera's section out through faces that join
  up, never doubling back, and draws only the sections it reaches. The walk takes about 0.2 ms, and is redone when
  the camera moves into another section, or (at most four times a second) when sections change. It's off with the
  camera inside a solid block or outside the world, and only the view uses it. Shadows and mirrors see everything.
- **Tests.** `tests/caves.js` (18 checks):
  - a worker makes the same land as the main thread, for the surface, the deep and the Hush;
  - light is settled across chunk borders: no cell anywhere could be brighter from a neighbour;
  - each view is drawn twice in the same instant, cave culling on and off, and is the same picture to the pixel
    (on the surface, in a cave, after digging a room there, in the deep);
  - culling does leave sections out;
  - after a long flight away and back, every chunk matches a fresh mesh, and the batches hold just the chunks'
    pieces.

  The core test's edit check now looks at the edited chunk only (plants growing elsewhere could cancel a cut out).
- **Measured.** Seed 12345, view distance 6, desktop 960×540 (phone 400×225 at 2×).

  The walking hitch: the world's own main-thread work in each frame while flying east at 16 blocks a second, with
  the CPU slowed 4× like a phone's.

  | | Mean | 95th percentile | Worst | Frames over 16 ms |
  | --- | --- | --- | --- | --- |
  | desktop, before | 26.6 ms | 45 ms | 63 ms | 127 of 139 |
  | desktop, after | 7.7 ms | 15 ms | 19 ms | 3 of 101 |
  | phone, before | 26.5 ms | 45 ms | 67 ms | 144 of 156 |
  | phone, after | 7.1 ms | 16 ms | 29 ms | 6 of 112 |

  Draw calls and triangles:

  | View | Draw calls (chunks) | Triangles |
  | --- | --- | --- |
  | Surface, looking out | 214 → 54 (148 → 8) | 420k → 354k |
  | Surface, looking down | 276 → 61 (146 → 7) | 329k → 225k |
  | In a cave under the surface | 213 → 50 | 339k → 155k |
  | In a cave in the deep | 114 → 24 | 202k → 86k |

  Frame rates are from software rendering, so only the direction counts. Over three alternating 10-second runs,
  looking down went from 30–35 fps to 40–47, and the deep cave from 19–22 to 26–30. Looking out went the other
  way, from 16–18 fps to 14–16, though it draws fewer triangles with far fewer calls. The software renderer's
  handling of one big batch is the likeliest cause: reading only each piece's position, not its whole matrix, made
  no difference. A real GPU is what batching is for, so this needs checking on one. **The draw-call target is
  met**: 24–61 on the desktop and 24–122 on the phone. The phone's high is looking down, with birds and others in
  view. Chunks take 4–8 calls a picture.

## F3: Blueprints

- **Making one.** A **blueprint** is crafted from paper, blue dye and a book.
  - Make a selection with the copy tool, then use a blank blueprint to save it under a name.
  - The blueprint keeps the blocks, including their facing, shapes and the contents of signs and banners. It
    doesn't keep the contents of chests and machines.
  - It's limited to 32×32×32 blocks.
- **Building it.**
  - Hold the blueprint and a ghost outline follows your aim. You can turn it and flip it before setting it down.
  - **Creative:** the build appears at once, and creative undo covers it.
  - **Survival:** it stays as a ghost to be filled in.
    - Each block you place that matches the ghost fills it in.
    - A **builder's satchel** fills it from your inventory, a few blocks a second, while you stand within 8 blocks.
    - The hotbar shows a list of what's still missing.
    - The ghost is saved with the world and can be cleared.
- **Sharing.**
  - Blueprints live in a **blueprint book** in your inventory.
  - Export one as a small `.mcbp` file, or as a code to copy and paste, and import it into any world or save
    slot.
  - Mods' blocks are saved by id with the mod's name, and turn to a placeholder if the mod is missing.
- **Playing together:** the ghost is shared, and filling it in is an ordinary block edit.

### As built in F3

- **Items.** A blank **blueprint** (4 paper, a blue dye and a book make four), the **blueprint book** (a book, 2 blue
  dye, a leather) and the **builder's satchel** (3 leather, 2 string, a blue dye). There's also a **Missing Block**, a
  magenta placeholder.
- **Saving.** A blank blueprint saves what the copy wand last copied or, with no copy, the box between two corners
  tapped with the blueprint itself, so it works in survival too. The build is kept in a doc, as written books are
  (E2): `{ k: 'p', t: name, a: author, c: code }`. The blueprint carries the doc's hash, so it goes through chests,
  drops and other players like any book. Signs keep their writing (and its colour), and banners their design.
  Chests and machines are kept as blocks, with nothing inside.
- **The file and the code** (`js/blueprints.js`). "MCBP", a version byte, then varints:
  - the size and the name;
  - a palette, each a block id or a mod block's key and its mod's name;
  - the cells as runs;
  - the extras.

  The code is `MCBP-` and the same bytes in base64url. A 5 × 4 × 5 hut is about a hundred characters. A blueprint's code
  is at most 56,000 characters, so it fits in one message to the server; a build with more detail than that is
  refused when you save it. An import can be the file or a text file holding the code.
- **Mods' blocks** are kept by key (`mymod:glow_stone`) with the mod's name. If the key isn't loaded where the
  blueprint is read, the block becomes the placeholder, and the game says which mods are missing.
- **Turning and flipping.**
  - Nothing is written per block. Blocks are grouped into families: everything about them alike except their
    pose. A pose is the way the block faces, its axis, the wall a torch is on, a rail's ends and slope, and a shaft's
    axis.
  - Turning a block means finding the block in its family with the turned pose. Where a family has several, it's
    the one in the same run of ids (paintings).
  - Every block turns back to itself after four quarter turns and after two flips. Switch rails stay as they are.
    A ruin's loot chest is saved as a plain chest, so a blueprint can't make loot.
  - New blocks with facings are covered without any change here.
- **Setting it down.** The build goes against the face you aim at, starting at the aimed block and stretching away
  from you, centred across your view. (Centred on the aim, it swallowed the player.) The preview is drawn the same
  way as ghosts, in white.
  - **Creative:** the build goes in at once inside the place's undo step, air included, as the copy wand pastes.
  - **Survival:** it's a ghost.
- **Ghosts** are kept by their lowest corner, at most 24 to a world, and saved with it (`ghosts` in the save).
  - **Filling it in.** A cell counts as built when it holds the ghost's block or another state of it, such as an open
    door or a lit lamp. A block you place that lands in a ghost takes the ghost's exact variant, such as a stair's
    facing or a slab's half, and the sign's writing or the banner's design.
  - **What a cell costs.** The top half of a door and the head of a bed cost nothing; they go in once their other
    half is there. Water and placeholders aren't asked for.
  - **The satchel** works from the bottom up, at four blocks a second, from 8 blocks away. It skips cells where
    something else is in the way, and cells you'd be standing in.
  - **The list over the hotbar** shows the nearest ghost within 24 blocks: up to 8 items, green where you carry
    enough, with a ✕ to clear it. Holding break with a blueprint in hand also clears the ghost nearest you.
  - A finished ghost goes away with a toast.
  - Each ghost is drawn as one instanced mesh of faint boxes with an outline.
- **The blueprint book** holds up to 54 blueprints (their hashes, kept like a backpack's contents). From it you can:
  - put in every blueprint you carry, or take one out;
  - download one as a `.mcbp` file, or copy its code;
  - import one from a file or a pasted code. In survival an import takes a blank blueprint.
- **Playing together.** Ghosts are a new channel, `ghost`, in the server's shared contents (with chests, signs and
  frames). The server allows 60 kB for a ghost or a blueprint doc, against 16 kB for the others. Filling and building
  are ordinary block edits.
- **Keys.** X turns and H flips. Both can be rebound under ☰ → Keys. On a touch screen, ⟳ Turn and ⇋ Flip buttons show
  while you hold a saved blueprint.
- **Tests.** `tests/blueprints.js` (27 checks):
  - every block turns and flips back to itself;
  - the code reads back the same, and a missing mod gives a placeholder;
  - saving keeps signs and banners;
  - creative builds it turned, and undo takes it back;
  - a survival ghost is drawn and listed, and a stair placed by hand takes the ghost's facing;
  - the satchel finishes the ghost using just what it needs, at a few blocks a second;
  - the ghost survives a reload and can be cleared;
  - the book exports and imports;
  - two players on the server share a ghost, fill it and clear it.

## F4: Building tools and shapes

- **Paint roller.** It holds a dye and repaints placed blocks that come in colours without breaking them: wool,
  carpet, stained glass, terracotta, banners' cloth, concrete-like polymer blocks and coloured doors and windows.
  - Each dye loads 32 coats.
  - A sneak-tap paints a 3×3 patch facing you.
  - It's an ordinary block edit, so undo and multiplayer need nothing new.
- **Vertical slabs.**
  - A new shape that fills half a cell against one side, in every material that has slabs today.
  - It sits next to the slab and stair range in `SHAPED`, which grows from 6 to 10 shapes per material. The
    mesher, collision, raycasting and path tracing all gain the new shape.
  - Old saves keep their ids, as the new shapes take a new id range.
- **Roof shingles.**
  - New blocks in 5 materials: oak, spruce, slate (from the deep), terracotta and copper.
  - Each comes as a full block, a slab, stairs and a vertical slab, so roofs can step, flatten and hip.
  - Copper turns green over in-game years, as copper does elsewhere.
  - Generated villages use shingles for the roofs of new buildings. Old villages are left alone.

### As built in F4

- **Vertical slabs.** Every slab material (the 8 old ones and the 7 shingle ones) has a vertical slab facing each of
  the four ways, `VSLAB` + material × 4 + facing (1850 on). They are model blocks, so the mesher, collision and
  picking come from their one box and needed no change. Path tracing is off for now, so it wasn't touched. Old ids
  are unchanged.
  - **Placing one.** Tapped onto a block's side, it stands against that block. Tapped onto a top or a bottom, it goes
    on the far side of the space, the way you look. Placed into the open half of one of the same material, the two
    make the full block.
  - **Recipes.** Six from three full blocks on a table, or one from a slab in hand.
- **Roof shingles.** `SHINGLES` (1784 on), each a full block with a slab, stairs and vertical slab in a new shape
  range, `SHAPED3` (1800 on).
  - **Oak** is made from planks. **Tarred** shingles are planks and coal or charcoal; the plan said spruce, but there
    are no spruce trees, so these are the dark wood ones.
  - **Slate** is made from **slate**, which lies in pockets in the deep (about 4% of its stone). Pockets keep inside
    a chunk, so no new layout flag was needed.
  - **Terracotta** is made from terracotta, and **copper** from copper ingots.
  - **Copper** weathers in every shape, keeping that shape: copper, then weathered, then verdigris. It is a step about
    every in-game year, run on the plant tick, a little sooner in the rain. Bone meal doesn't hurry it.
- **Village roofs.** A house or tavern a village builds from now on is roofed in shingles that suit its walls:
  - timber in oak;
  - brick in tarred;
  - stone and manor in slate;
  - tiled and red brick in terracotta;
  - about one in eight in copper.

  The houses made with the world keep their old roofs, as do desert houses with their flat ones. The choice is
  saved with a building site.
- **Paint roller** (a wool and two sticks). Drop a dye onto it in the inventory to load it: 32 coats a dye, up to
  128. A dye of another colour washes out what was on it. Its load shows as a bar in the colour, and is kept as the
  stack's `paint`.
  - **What it paints.** It repaints wool, carpet, stained glass, glass panes, terracotta, glazed tile, painted planks,
    polymer blocks and doors (both halves). On a banner it repaints the cloth and keeps the design.
  - **Coats.** A tap paints one block; a sneak-tap paints the 3 × 3 patch in the plane of the face you tap. A coat is
    used only for a block that changes colour.
  - It's a block edit, so creative undo and playing together need nothing new; a banner's cloth goes out on the frame
    channel as before.
- **Tests.** `tests/building.js` (22 checks): vertical slab shapes and placing, the roller's loading, painting,
  sneak patch, coats and undo, shingles in every shape, copper weathering, slate in the deep, and village roofs.

## F5: Weather, crops and the coast

- **Forecasts.**
  - A **weathervane** shows the coming day's wind, which matters to sailing ships and the glider.
  - A **barometer** shows rain, storm, hail or snow coming in the next half day.
  - They read the same weather schedule the game already runs ahead of time, so the forecast is never wrong. It is
    only vague: it says "likely", not the hour.
  - A comparator reading lets machines act on the forecast, for example shutting greenhouse vents or bringing in a
    boat.
- **Frost and hail on crops.**
  - Tender crops are damaged on frost nights in autumn and spring: the crops added in v26, v27 and v34, plus fruit
    blossom.
    - A crop drops a growth stage, or is killed if it was just sown.
  - Hail flattens crops in the mountains.
  - Ways to protect them:
    - a greenhouse, where they're under glass already;
    - a lit fire or lamp within 4 blocks;
    - a new **fleece cover** of cloth on sticks, placed over a crop.
  - The barometer gives warning.
  - Difficulty "relaxed" turns crop damage off.
- **Tides.**
  - The sea rises and falls by one block twice a day.
  - It only changes **shore cells**: the generator marks sea cells in the top layer next to land, and the
    level is set for those cells in loaded chunks only, a few cells a frame.
  - Open sea doesn't change, so it costs very little.
  - Boats, canal locks and water machines are unaffected.
- **Rock pools.**
  - At low tide, shore hollows hold pools with **crabs**, **mussels** and **sea glass**.
  - Mussels cook into a new dish, and sea glass crafts into coloured glass.
- **Hot springs.**
  - Rare pools near volcanoes and in the warm biomes, steaming, with mineral crust round the edge.
  - Bathing heals slowly, cures the cold and chills, and gives a "warmed" buff that holds off chill for a while.
  - A new kind of water block keeps them warm, so they never freeze in winter.
- **Cartography table.**
  - Copy a map onto paper.
  - Merge two maps' explored land and waypoints into one.
  - Lock a map so it stops updating, as a record of a place.
  - Rename waypoints.
  - A copied map handed to another player in multiplayer gives them your waypoints.

### As built in F5

- **A weather plan.** The game didn't plan its weather ahead, so `weather.js` now keeps a queue of the next few spells
  (`plan`: rain or not, how long, a storm or not), taken one at a time as each ends. `forecast(seconds)` reads it: is
  rain (or a storm) coming in that time, and when. It's saved with the world and sent with the clock, so playing
  together everyone's forecast comes from the host's plan.
- **Barometer and weathervane.**
  - There is no comparator in the game, so the barometer is an on/off sensor, like the daylight sensor. It signals
    while rain is coming in the next half day; sneak-tap it to make it signal only for a storm. A tap reads out the
    forecast, in the words for what falls there (rain, snow, hail or sand), with a frost warning on frost nights.
  - The weathervane turns (four facings) to tomorrow's wind, which comes from the day, as the wind always has.
- **Frost and hail.**
  - A frost comes on some spring and autumn nights (decided by the day, so the barometer can warn of it), just before
    dawn. Hail falls on crops where rain would fall as hail (high up), now and then while it lasts.
  - Tender crops are the v26, v27 and v34 ones: carrots, potatoes, pumpkins, grapes, onions, beans, tomatoes, herbs,
    coffee, rice and chillies. A growing crop drops a stage, and one just sown dies. Ripe crops have stopped growing
    and are left alone. Fruit blossom has no block of its own, so fruit trees aren't touched.
  - A crop is spared under glass, under a fleece cover, with block light of 10 or more where it grows (a fire or a
    lamp within about 4), or under any roof. There is no "relaxed" difficulty, so crop harm is off on peaceful, in
    creative and with hazards off.
- **Tides.** Rather than mark shore cells in the generator, high tide fills the open air one block over the sea
  (`SEA_LEVEL + 1`) in a two-cell band at the shore's edge: over the last row of sea next to land, and over the beach
  at sea level beside it. It fills with **tide water**, its own block, drawn as water and wet to everything that
  cares, but left alone by water's flow, and taken as air when you build in it. Each loaded chunk works out its own
  shore as the tide turns, about 4 chunks a frame; next to a canal lock it leaves the water alone. Playing together,
  each cell is changed by whichever game owns it.
- **Rock pools and hot springs.** Both are made with the land. Rock pools are hollows two deep in the beach at sea
  level, with a stone rim, mussel beds and sea glass. Hot springs are a small pool of **hot spring** water ringed with
  mineral crust, near a volcano or (rarely) in warm land on flat ground; they steam, never freeze, and a bath heals,
  clears the chill and warms you. Crabs live on the shore; they're critters, and drop nothing.
- **Cartography table.** A chart is a document (`{ k: 'm' }`, see `writing.js`), shared like books: the land
  explored nearest where it was made (up to 6,000 chunks) and up to 12 waypoints. At the table you copy your map onto
  a paper, copy a chart, bring one up to date, lock it, merge ticked charts, and rename your waypoints. Tapping with a
  chart adds its land and waypoints to your map, which is how a friend gets yours.
- **Tests.** `tests/coast.js` (31 checks): pools and springs in made land, recipes and blocks, the forecast and the
  weather that follows it, the barometer's two modes, the vane, frost (what spares a crop, what it does, when it comes,
  not on peaceful), hail, tides in and out, bathing, and charts.

## F6: Two new guardians

Both work the way lair guardians do: they keep a place, drop a trophy and a part for one top-tier item, come back
stronger a year (24 days) later, and are shared fights when playing together.

- **The temple guardian: the Bellwarden.**
  - A drowned bronze bell the size of a hut, hanging in the vault of a sunken temple, with a body of chains and
    weed below it. It wakes when the vault is opened.
  - **The fight is underwater:**
    - Each toll pushes out a ring of pressure that knocks you back and drains air.
    - Its chains sweep the floor.
    - At half health it rings the temple's sea lanterns dark one by one.
  - Diving gear, the tide charm and breathing potions all help. Air bubbles from vents in the floor let you
    breathe without them.
  - **It drops:**
    - the **bell clapper**, which makes a **tidal hammer**: it hits creatures in water twice as hard and its
      shockwave works underwater;
    - a **bronze bell** block that rings across the map, which waygates and settlements can use as a signal.
- **The sky-island guardian: the Squall.**
  - A creature of cloud with a crackling core that comes for a sky island in a thunderstorm, when you've taken the
    island's loot.
  - **It flies:**
    - It throws lightning at metal you wear.
    - Its gusts blow you toward the edge, and the glider and slow-fall become a lifeline.
    - It splits into small squalls below a third of its health.
  - It can only be hurt while its core is lit, just after it throws lightning.
  - **It drops:**
    - the **storm core**, which makes **stormglass**, a block that stores lightning and gives power in a storm;
    - a **weather charm** that calls rain or clears it once a day.
- **For both:** guidebook goals, two achievements, and entries on the explorer's map once found.

### As built in F6

- **The Bellwarden** hangs in the temple's front hall (the vault itself is too small for it). It wakes when you're
  in the hall with the vault's gate open, and isn't moved by anything; it sways a little.
  - A toll every few seconds (quicker below half health, and when risen) throws you back, takes 3 seconds of breath
    and a little health within 9 blocks. Its chains sweep the floor round it every 6 seconds.
  - From half health it turns the temple's sea lanterns to sea brick, one every second and a half, and lights them all
    again when it's beaten (or if it goes back to sleep with nobody near).
  - Three **bubble vents** open in the hall's floor when it wakes, and stay. Over one, in water, your breath fills.
- **The Squall** comes in a thunderstorm to a sky island within 40 blocks whose chest has been opened. It hovers a
  few blocks over you and keeps to its island.
  - Every few seconds it throws lightning: straight at you in bronze, iron, steel or stainless armour, a few blocks
    off otherwise. Its core lights for two and a half seconds after, and only then can it be hurt.
  - Every 7 seconds a gust pushes you away from the island's middle. Below a third of its health it splits off three
    little squalls. When the storm ends it goes.
  - Lightning no longer kills a guardian, or what one calls up.
- **Their years.** Each temple and island keeps its own record (`wardens`, saved with the world): beaten, it comes
  back 24 days later at the next level, as the lair guardians do, and leaves gold, crystal and starsteel on top.
- **Playing together.** The game that owns the spot runs the guardian. Each game feels its tolls and throws for
  itself: the puppet's look carries `lit`, which comes on at each toll and each throw. A win sends `warden` to
  everyone, and those within 64 blocks share it (with the drops); others only start its year.
- **What they leave.**
  - The **tidal hammer** hits a creature in water twice as hard, and half as hard again to others in the water within 3.
  - **Stormglass** is an electric generator: 12 in a thunderstorm, or after lightning strikes within 4 (it turns to
    charged stormglass, which fades back over about 3 minutes).
  - The **bronze bell** rings when tapped or when a signal comes on. Everyone hears it, with a line in the chat saying
    how far and which way. It isn't joined to waygates or settlements; it's the signal for players to use.
  - The **weather charm** turns rain on or off once a day. Playing together, a guest's charm asks the host's game.
- **Guidebook and map.** A chapter, "Wind, Tide and Storm", follows Sea Voyages, with goals for the barometer, the
  vane, mussels, a chart, both guardians, the hammer and stormglass. Beaten guardians' places go on the map.
- **Tests.** `tests/guardians.js` (30 checks): what they are and leave, waking and not, the toll, vents, lanterns,
  the win and the year, the core, lightning, the split, leaving with the storm, both drawn for a while without
  errors, the save, stormglass, the hammer and the charm.

## F7: Clothes, battery saver and UI scale

- **Clothes over armour.**
  - Four cosmetic slots (hat, coat, trousers, shoes) sit beside the armour slots.
  - What you wear there is drawn over your armour, and the armour still counts.
  - Clothes are made at the loom from wool, cloth and dye, about 24 pieces to start:
    - hats: brimmed, woolly, hood, crown of flowers;
    - coats: long, short, apron, cloak;
    - trousers and skirts;
    - boots and sandals.
  - The paint roller (F4) or dye at the loom recolours them.
  - Village clothes from the villager jobs become wearable.
  - Banners (E3) can be worn as a cape.
  - Other players see them, and they show in photo mode, on the armour stand and in the third-person view.
- **Battery saver.** A setting with three choices: off, on, or auto when the browser says the battery is low and not
  charging. When on, it:
  - caps the frame rate at 30;
  - drops the render scale one step;
  - turns off the costliest effects, the same set the "Low" preset turns off;
  - slows the ticks for things far from you;
  - drops to 10 fps while the game is paused or the menu is open.
- **UI scale.** A slider from 75% to 150% that scales the whole HUD and every menu, separate from text size. It
  uses one CSS variable that the existing text-size zoom already uses. Each panel needs checking to make sure it
  still fits on a phone.

### As built in F7

- **Clothes** (`js/clothes.js`): 32 items, ids 3455 to 3486. 24 are made at the loom, six for each slot:
  - hats: brimmed, woolly, hood, flower crown, cap, top hat;
  - coats: long coat, short jacket, apron, cloak, waistcoat, robe;
  - legs: trousers, shorts, skirt, long skirt, breeches, kilt;
  - feet: boots, sandals, clogs, slippers, tall boots, shoes.
  - The other 8 are the workers' own, sold in their trades: straw hat, chef's hat, goggles, smith's apron, cleric's
    robe, harbourmaster's coat, guard's tabard and fisher's boots.
- **Colour.** A piece's colour is its stack's `dye` (0 to 9), kept through chests, drops, machines and saves; with
  none it's the piece's own colour. Dyed pieces get an icon in their colour.
- **The loom.** Tapped without a banner, it makes clothes: wool (flowers for the crown) and a dye, white free. Come
  holding a piece to recolour it for a dye. A loaded paint roller dropped on a piece dyes it for one coat.
  "Dressed the Part" is the 89th achievement.
- **Wearing them.** Four slots (`clothes`, saved with the world) under the armour slots, or tap holding a piece. They
  only change your look: armour isn't drawn on players anyway, and still counts. A banner in the coat slot is a cape.
- **Drawn.** Each piece is a set of boxes on the figure's head, body, arms or legs. A cape is the banner's own design
  on a plane down the back. The first-person sleeve takes the colour of a coat with sleeves.
  - Your look (`clothes` as [style, dye] and `cape`) goes with `hello` and a new `look` message whenever it changes.
    The server checks it (`cleanLook`), and each game checks it again before drawing.
  - Armour stands keep four more entries for clothes (a cape as the banner and its design), draw them, and give them
    back when broken.
- **Battery saver** (`settings.battery`: off, on, auto via `navigator.getBattery`). It:
  - skips frames to 30 fps, and 10 while paused;
  - drops one level from `RES_LEVELS`;
  - clamps every graphics setting at the Low preset's (`gfx.set` is wrapped, so settings keep their own values);
  - lowers the land-loading budget to the phone's;
  - has `mobs.slowFar` step creatures past the fog every other frame (not pets or guardians);
  - holds Auto graphics and Auto resolution while on.
- **Interface size** (`settings.uiScale`, 75 to 150). `--ui-zoom` is now the text size times it, and `uiZoom()`
  returns that. A new `--hud-zoom` scales the HUD: corner buttons, health and hunger, the hotbar, round buttons,
  the photo and blueprint bars. It's held down so the hotbar fits the screen's width. Windows go to one column by
  the size they come to.
- **Tests.** `tests/style.js` (30 checks):
  - the items, the loom (making, recolouring, not without wool), the roller;
  - the slots (the wrong piece refused, tapping to wear), drawing, the look and the sleeve, armour still counting,
    the cape;
  - the stand (taking, drawing, giving back, breaking), the save, the trades;
  - the battery saver (effects, resolution, slow far creatures, 30 and 10 fps, auto, and back off);
  - the interface size, and on a phone at 150% the inventory, menu and loom fit.
  - `tests/mp.js` gains a check that another player sees a flower crown and a cape.

## F8: Translations

- **The framework.**
  - A small `t(key, vars)` helper with language files in `lang/` (`en.json` first).
  - Plurals and `{n}`-style placeholders are supported.
  - A language picker in the settings follows the browser's language by default.
- **What gets moved.**
  - All UI text in `index.html`, menus and settings.
  - Block and item names and descriptions.
  - Toasts, quest and tavern text, the guidebook, achievements, death messages and captions.
  - That is a few thousand strings. A script pulls them out of the code and writes them to `en.json` with stable keys,
    and a test fails if a key is missing or unused.
  - Generated text such as rumours, signpost names and the music's names is built from translated parts.
- **Mods** (E8) can add their own strings per language.
- **Languages.**
  - English ships complete.
  - Other languages are added in the same PR as translation files, starting with the ones you pick (see the
    questions).
  - The files are drafted by me and marked as needing a native speaker's review.
- **Layout.** Menus are checked for longer text, such as German, overflowing. Right-to-left languages are left out
  for now.
- **Multiplayer:** the server's messages go out as keys and are translated by each player's game, so players with
  different languages can play together.

### As built in F8

- **The framework** (`js/i18n.js`, loaded before the rest with a top-level `await`):
  - Keys are the English text. ``t`...` `` is a tagged template whose key has `{0}`, `{1}`... for its values; `t.fmt(key,
    values)` fills a key from elsewhere (values may themselves be `{ k, v }` keys); `tr(s)` looks up a plain string.
  - A language file's value can be a plural object (`one`, `other` and the language's other forms, chosen with
    `Intl.PluralRules` by the first number, or the one `"#"` names).
  - English loads nothing and looks nothing up. Not in English, `translatePage` and a `MutationObserver` translate
    the page's own text and its `title`, `placeholder` and `aria-label` attributes, including text set later.
  - The language follows `?lang=`, then `settings.lang`, then the browser. ☰ → **Language** changes it, with a reload.
  - `?lang=pseudo` is a test language built from `en.json`: accented, a third longer, in ⟦ ⟧.
- **What was moved.** About 4,000 strings:
  - in the code: some 1,300 templates in `main.js` (tagged ``T`...` ``, since `t` is a common local name there), plus
    `mods.js`;
  - the data tables, translated in place at start-up by `localise()`: block and item names and descriptions (the
    English kept as `nameEn` and `aboutEn` for the few rules that go by name), achievements, the guidebook, skills
    and perks, creature names and death causes, jobs, captions, enchantments, banner patterns, colours, armour and
    clothes slots, difficulties, keyboard actions and the graphics options;
  - `index.html`'s text.
  - Generated text (village, tavern and isle names, rumours, festivals, the vigil) is built from translated parts.
- **`lang/extract.js`** (plain Node, with its own small lexer for tagged templates) gathers the strings from the code,
  the tables (imported, or read from `mobs.js` and `graphics.js`, which import three.js) and `index.html`, and writes
  `lang/en.json`. `--check` lists missing and unused keys.
- **The server** writes its messages with ``tn`...` ``, which keeps the key and values; each one is sent as `text`
  (English, for older games and the console) with `k` and `v`, and `net.js` shows it with `t.fmt`.
- **Mods**: `mc.strings(lang, table)` and `mc.t(key, values)`; a mod block's or item's name and description are
  looked up as they're added.
- **Layout.** Buttons wrap long words, the look buttons shrink to fit, sliders put their bar under a long label, and
  the skills grid fits a narrow window.
- **Left in English**: the names of physical keys (Space, Left Shift), heraldry's written descriptions of a design,
  and players' own words. A string the sweep missed shows in English under `?lang=pseudo`, so it's easy to find.
- **Tests.** `tests/i18n.js` (24 checks): `en.json` complete with nothing unused; English unchanged with nothing
  loaded; in the test language, block names, the page, achievements, toasts, the death screen, the menu, the
  multiplayer panel, the inventory, the guidebook and the skills all translated; plurals, nested keys, strings from
  mods; the menu, inventory and skills fitting a phone at 150%; and the server's `/who` reply arriving as a key.

## F9: Desktop app

- **What it is.**
  - A `desktop/` folder with an Electron shell that loads the game from its own files, with no web server needed.
  - It works offline.
  - It keeps saves in the app's data folder, so they survive cleared browser data.
- **Extras over the browser.**
  - Real Open and Save dialogs for world exports and blueprints.
  - A "Host a game" button that starts the existing Node.js multiplayer server inside the app, shows the address
    to share and stops the server when you quit.
  - A full-screen toggle, and no browser keys that get in the way (Ctrl+W, F5).
- **Building it.**
  - `npm run desktop` runs it locally.
  - `electron-builder` makes installers.
  - A GitHub Actions workflow builds Windows, macOS and Linux installers when a version tag is pushed, and attaches
    them to a release.
  - The installers are unsigned at first, so Windows and macOS will warn on first launch. Signing needs
    certificates that only you can get.
- **Testing.** Here, the Linux build is checked by starting it headless and running the existing browser tests
  against it. The Windows and macOS builds are only checked by the CI run.

### As built in F9

- **`desktop/`** is an Electron 45 app. `main.js`:
  - serves the game's files to the window at `app://minicraft/` (a privileged, standard, secure scheme of its own:
    ES modules, workers, `fetch` and storage all work as on https). `/server/`, `/desktop/`, `/tests/` and dotfiles
    aren't served. Installed, the game's files are a copy beside the app (`resources/game`); from the repo, the
    repo's own;
  - keeps the window on the game: other links open in the system's browser, and it never navigates away;
  - has no menu (on a Mac, a small one for Quit and copy and paste), so Ctrl+W, Ctrl+R and F5 do nothing. F11
    (Ctrl+Cmd+F) toggles full screen, as does the game's full-screen button in the app;
  - asks where to save downloads (exports, blueprints, photos), starting in Documents with the right file type;
  - ignores the GPU blocklist and switches off Chromium's component updates, so nothing calls home.
- **`preload.js`** gives the page `window.desktop`: `host`, `stopHost`, `hosting`, `onHostStopped`, `fullscreen`,
  `info`. Context isolation and the sandbox are on; the page gets nothing of Node.
- **Hosting.** `server/server.js`, run by the app's own executable as Node (`ELECTRON_RUN_AS_NODE`), on port
  8080 (or the next free one up to 8089), its world in the app's data folder (`server/world.json`), with your name
  as the first operator. The game joins `ws://localhost:<port>/mc` and shows the network addresses for others.
  Stopping sends the server's new console-only `stop` command (save, then exit); quitting the app does the same
  first.
- **Storage** is the app's own (Electron's data folder for `app://minicraft`), so it's apart from browsers'.
- **Building.** `npm run desktop` / `npm run desktop:dist` at the root; `electron-builder` 26 makes an NSIS
  installer (Windows x64), a DMG (macOS x64 and arm64) and an AppImage and a .deb (Linux x64). The icon
  (`desktop/build/icon.png`) is drawn for the app: a floating island with a tree and a lit cottage at dusk.
- **Releases.** `.github/workflows/desktop.yml`: on a `v*` tag, the three systems build (the tag sets the version),
  and a last job makes a **draft** release with the installers. By hand, it builds them as the run's artifacts.
- **Tests.** `tests/desktop.js` (22 checks), with Playwright's Electron on a virtual screen (`xvfb-run`):
  - the game from `app://`, no errors, `window.desktop` and no Node, the hidden folders;
  - storage in the data folder, and still there (with a world change) after a restart;
  - an export saved as a file;
  - F11 and the full-screen button; Ctrl+W, Ctrl+R and F5 doing nothing;
  - Host a game: the server started, you joined as an operator, the address shown, a browser player joining,
    Stop hosting (back to your world, the hosted world saved, the guest told), hosting again, and quitting stopping
    and saving the server.
  - `DESKTOP=1 tests/run.sh core style i18n mp blueprints building` runs those suites in the app instead of
    Chromium, and `MINICRAFT_APP=desktop/dist/linux-unpacked/minicraft` runs them in the built Linux app. Both pass
    here. Windows and macOS are only built by CI.

## F10: Water and the tide, redone

After F9, every new world's lakes showed holes, stray patches and a ring of water a block up round the edge. F5's
tide was the cause: a two-cell band of tide water round each shore (and beside anything standing in the water),
saved as changes to the world. Asked for instead: running water in sixteen levels, and a tide 64 blocks wide.

### As built in F10

- **Sixteen levels.** A source (and falling water, and the tide's still water) is level 16; running water is 1 to
  15 (new ids 240..254, `flowId(level)`), a level lower each block, so it runs 15 blocks. The mesher draws it in
  sixteenths. The old ids (190..196, levels 1..7) still read as water, at twice their level, and the water sim
  turns them into the new ones as it runs, so old saves carry on.
- **The tide** (`tickTides` and `layTide` in main.js). At high tide, over all the land loaded:
  - each column a block over sea level is sea (water below, open above), land, or beach (solid ground at sea level,
    open above). Lock gates count as land;
  - a two-pass distance transform gives each sea column its distance from land. Within 64 blocks the sea rises
    a block (`TIDE_WATER`), so all of a smaller lake does; past that it eases down a level a block or so;
  - from the full tide, a breadth-first run over the beach lays the tide's running water (`TIDE_FLOW`, levels 1
    to 15), a level lower each block.
  - It's a generator stepped for about 1.5 ms a frame (a few frames in all), redone when the tide turns, as land
    loads, and every 10 seconds. At low tide a few chunks a frame are cleared.
- **Plants in the tide.** `floodable(id)` (blocks.js): plants and crops (anything drawn as a cross), bushes, leaves,
  lily pads and sea glass. The tide counts their cells as open: the plant stays in the block data, and the tide's
  water is kept in the chunk's `flooded` map (cell index to tide id), as a water wheel's water is in `wheelWater`.
  `waterAt` gives it (so you swim there), the mesher gets it with the snapshot (`floods`) and draws the water round
  the plant, with a lily pad lifted to the surface. Break a flooded plant and the tide's water is left; set a plant in
  the tide and it's flooded. In multiplayer a broken plant is still sent as air.
- **Not a change to the world.** The tide is written into the chunks directly, not through `setBlock`: it isn't
  saved as an edit, sent in multiplayer, or run by the water sim. Each game works out the same tide from the same
  land and clock. Tide water left in a save is cleared, or laid again, next time; a server drops what older
  versions kept, and refuses any more. (A chunk's `top` is raised for it, or a lake chunk's mesh stops short of it:
  that was a hole whole chunks wide.)
- **Tests.** `tests/water.js` (22 checks): the levels, a source running 15 blocks all round and draining, the
  drawing, old saves' running water; the tide over the lake by the start, the beach, nothing hidden or saved, low
  tide, old tide water, the time a frame; plants in the tide (flooded, planted, drawn, broken, left at low tide); a
  server dropping old tide water.

## Playing together

| Stage | What playing together needs |
| --- | --- |
| F1, F2 | Nothing new, since they only change how chunks are drawn and made. The multiplayer suites must still pass. |
| F3 | Ghost outlines are shared. Filling them in uses ordinary edits. |
| F4 | Painting uses ordinary edits. |
| F5 | The host runs tides, crop frost and hail. The forecast comes from the shared weather. |
| F6 | Shared guardian fights, as with the Gloam and the Unlit. |
| F7 | Clothes go out with each player's look. The other two settings are per player. |
| F8 | Messages travel as keys. |
| F9 | Can host a server. |

## Risks

- **F1 and F2 touch the heart of the engine.**
  - Meshing, light and culling all change, and a seam between sections or a missed re-mesh would show up
    everywhere.
  - Each lands behind a switch that falls back to the old path (`?syncgen`, and a sections switch for F1) until
    the tests are happy.
  - The deep layer and the Hush both go through the same code, so both get their own test.
- **Tides** change water near the shore all day. They must not set off water flow, wake machines that react to
  water, or fill canal locks. Tide water is its own state of still water, so those systems ignore it.
- **Translations** touch nearly every file. It's a big, mechanical change that will conflict with anything else in
  flight. It should be the only open PR while it's in review.
- **The desktop app** can't be tested on Windows or macOS from here, only built for them by CI.
- **Battery status** is only reported by some browsers (Chrome and Edge on desktop and Android, not Safari or
  Firefox). Elsewhere, "auto" behaves as "off", and the setting says so.

## Decisions

Settled before F1 started:

1. **Order:** performance first, as laid out (F1, F2, then the rest).
2. **Languages:** F8 ships English only, with the framework ready for more languages later.
3. **Crop damage:** on by default; the "relaxed" difficulty turns it off.
4. **Tides:** one block.
5. **Desktop app releases:** a version tag builds the installers into a **draft** release, which you publish by
   hand (settled before F9).
6. **Path tracing** (WebGPU) is switched off for now: the option is hidden and old settings are ignored. It will be
   repaired or replaced later, using the principles of a separate ray tracer project. Until then, F1 and F2 don't
   have to keep it working, but they don't remove it either. `?pathtrace` turns it back on for that work.
   Traced lighting (the voxel-texture lighting) is a different feature and stays.

The questions as first asked:

1. **Order.** Performance first (F1, F2), or the content stages first and performance after?
2. **Languages.** Which languages beyond English should F8 ship with, for example Spanish, French, German,
   Portuguese, Japanese? I'd draft them for a native speaker to review. Or should it ship English only with the
   framework ready?
3. **Desktop app.** Should the CI workflow publish GitHub releases automatically on a version tag, or only build
   the installers as downloadable CI files?
4. **Crop damage.** Frost and hail damage to crops is a new loss for farmers. On by default, with "relaxed" turning
   it off, or off by default?
5. **Tides.** One block of tide is gentle. Do you want it bigger, for example two blocks, which would put more of
   the shore under water?
