# The Hush: a plan for a second realm

This is a plan only. Nothing here is built yet. It describes a second realm behind the waygates, reached with a
portal key, and how it could be built in stages the way E1 to E8 were.

## Contents

- [The idea](#the-idea)
- [Getting there](#getting-there)
- [The realm](#the-realm)
- [Things to find and make](#things-to-find-and-make)
- [Creatures](#creatures)
- [The goal: the Vigil and the Unlit](#the-goal-the-vigil-and-the-unlit)
- [What it gives back to the overworld](#what-it-gives-back-to-the-overworld)
- [How it would be built](#how-it-would-be-built)
- [Playing together](#playing-together)
- [Stages](#stages)
- [Risks](#risks)
- [Questions to settle first](#questions-to-settle-first)

## The idea

The Fallen Star story says the Gloam ate the star's light. The Hush is where that light went.

It's a twilight realm of broken land hanging over a sea of mist, lit by the glow of what fell through.
- **No sun, no night**: a slow "breath" of brighter and dimmer twilight.
- **Quiet**: sounds are muffled and the music thins out.

You go there to gather the scattered starlight, and to bring back materials and gear you can't get anywhere else.

The portal key's own description already hints at this: "The old stories say keys like it opened other doors
too."

It should feel different from both the overworld and the deep:
- The deep is closed in and dark, with heavy ore.
- The Hush is open and airy, but it's dangerous to cross: islands, gaps and drops.

## Getting there

- **The threshold**:
  - Tap an attuned waygate holding a second portal key, and the gate offers "Open the other door".
  - The key is used up, and the ring's violet light turns pale gold. The gate is now a **threshold**.
  - A threshold still works as a waygate. Its list of destinations gains **The Hush**.
  - You need The Old Ways done, as for any gate.
- **The way in**:
  - Step through and you arrive on the **Landing**: a small island with a matching threshold, the same in every world
    of that seed.
  - The Landing's threshold always takes you back to the gate you came through.
  - If that gate is gone, it takes you to your bed, or to the world's start.
- **More ways in**:
  - Each threshold you make in the overworld gets a twin threshold in the Hush, at the same x and z divided by 8.
  - So the two realms line up loosely, as a shortcut map: 8 blocks walked in the Hush covers 64 in the overworld.
  - The twin threshold is built on the nearest island when you first step through.
- **Leaving without a gate**: the **Hush Lantern** (see below) brings you back to your bed, once a day.
- **Creative mode**: the menu gets a "Go to the Hush" button.

## The realm

- **Shape**:
  - Islands of pale **hushstone** float between heights 30 and 110. Some are a few blocks across; some are big
    enough to build a town on.
  - Below everything lies the **mist sea**.
  - Bridges of old **arch stone** link some islands. Most gaps you cross yourself, by bridging, gliding, or riding a
    driftback (see [Creatures](#creatures)).
- **The mist sea**:
  - Mist is a non-solid layer. It slows your fall and hides what's under it.
  - Falling all the way through puts you back on the last island you stood on, a few hearts down, with a "The mist
    gives you back" toast.
  - Dropped items that fall in are lost.
- **The breath**:
  - Light rises and falls over a 20-minute cycle, in place of day and night.
  - In the dim half, the hostile creatures come out and the starlight motes drift up off the islands to be caught.
  - There's no weather, no seasons and no sleeping. Beds don't work here, and say why.
- **The sky**: a huge, faint star hangs overhead (the fallen star's shadow). It grows brighter as you light the
  spires.
- **Places**:
  - **Lantern groves**: twisted lanternwood trees whose seed pods glow.
  - **Still pools** of quietwater.
  - **Echo halls**: ruined, roofless halls where echoes gather, with chests.
  - **Shard spires**: tall broken towers of star glass, five in the realm, which are the goal.
- **Sound**: an underwater-like muffle on effects, and sparse, slow music. Both use the existing generated-music and
  sound code.

## Things to find and make

| Thing | Where it comes from | What it's for |
| --- | --- | --- |
| Hushstone, arch stone | Islands, bridges | Building: pale stone, bricks, slabs, stairs, walls |
| Lanternwood (log, planks) | Lantern groves | Wood that glows faintly; lanternwood lamps |
| Lantern pod | Lanternwood leaves | Food (a little) and a light source you can throw |
| Quietwater | Still pools (bucket) | A liquid that never flows. Placed anywhere it stays put: still water for builders |
| Gleam ore, gleam ingot | Island undersides (needs a cobalt pick) | Gleam tools and armour: lighter and faster than cobalt, with a little reach |
| Mistcloth | Mist moths | Glider upgrade (longer, slower glides), Mist Cloak (fall slowly) |
| Star mote | Caught in the dim half with a jar | Lighting the spires; star lamps; the Hush Lantern |
| Hush Lantern | 4 gleam ingots, 1 star mote, 1 lantern pod | Carried: takes you home to your bed, once a day, from the Hush |

Gleam is the material progression: it sits between cobalt (the deep) and starsteel (the Gloam). That gives each
realm a reason to be visited in turn.

## Creatures

| Creature | Kind | What it does |
| --- | --- | --- |
| Mist moth | Harmless | Flutters over the mist; drops mistcloth. Drawn to lantern light |
| Driftback | Harmless, rideable | A slow, floating jelly. Tap it with a lantern pod to ride; it drifts the way you face, between islands |
| Echo | Hostile (dim half) | Pale copies of a player. They repeat what you did a few seconds ago (where you walked, when you swung). Read them, and step out of where you were |
| Hushwing | Hostile (dim half) | A wide gliding ray that swoops at you over gaps and tries to knock you off the edge |
| Quiet One | Neutral, rare | A tall, still figure at the edge of islands. Trades gleam and motes for overworld goods. It never speaks: its trades are pictures |

Echoes are the signature enemy. They're original, cheap to build (they replay a short buffer of the player's own
movement), and they make you think about where you've been.

## The goal: the Vigil and the Unlit

A quest chain in the log (**J**), **The Vigil**:

1. **Arrival**: reach the Landing.
2. **The spires**: the five shard spires appear on a Hush map one at a time.
   - At each one, set a star mote in its crown during the dim half.
   - Then hold the spire against waves of echoes and hushwings for 60 seconds.
   - A lit spire stays lit and lights the islands around it, with no creatures spawning there.
3. **The Unlit**: with all five lit, the faint star overhead flares and the **Unlit** comes down to the Landing.
   - It's the shadow the star's light left behind: a hollow figure that is dark where everything else is bright.
   - It splits into echoes of itself.
   - It pulls the light out of nearby lanterns to heal.
   - Below 30%, it calls the mist up over the Landing, so you fight half-blind.
4. **The reward**:
   - The **Dawnstone**: a block that, set down in the overworld, makes its surroundings count as lit spire ground.
     No creatures spawn within 24 blocks.
   - The **Hushblade**: a gleam sword that hits echoes and shadows twice as hard.
   - An achievement, **The Vigil Kept**.
   - As with the other bosses, the Unlit returns a year (24 days) later, stronger.

This ties the Hush back into the existing story without changing how the Fallen Star or the Gloam work.

## What it gives back to the overworld

- Gleam gear: a new top tier below starsteel.
- Quietwater: builders' still water.
- Lanternwood and star lamps: new lights.
- Mistcloth for the glider and a slow-fall cloak.
- The Dawnstone: a safe zone for a base.
- The threshold shortcut map: travel 8× faster through the Hush.

## How it would be built

> **As built in R1.** The Hush ended up simpler than the third-map design below. It lies *past the edge of the
> world*:
> - **Where**: x from `HUSH_X` (twice the world's width), z from 0, 2,048 blocks each way. Its chunk keys run
>   from `HUSH_KEY` (1 << 21) up, so they never meet the deep layer's.
> - **What carries over unchanged**: the world's ordinary chunk map, streaming, light, meshing and saving all
>   work there as they are. Everything kept by position stays in its own realm by itself: chests, signs, gates,
>   creatures, drops, graves, and multiplayer edits and hosts.
> - **What's special-cased**: `inHush(x)` covers the few things that differ. These are the sky, weather, spawning,
>   the far land, the deep layer, the world map and the generator (`generateHush`, and the `'hush'` land).
>
> **As built in R2.** Thresholds follow "Getting there" with one change: a threshold sends you to its own twin,
> not to the Landing. The Landing keeps a threshold of its own (rebuilt if it's broken), which takes you back the way
> you came; the creative menu's button goes there.
> - A gate's attuned flag is 2 for a threshold someone made and 3 for one nobody did (the twins and the Landing's).
> - A twin in the Hush takes you to the world's threshold nearest the land below it.
> - Playing together, players in the other realm aren't drawn, and a gate's frame waits for others' changes to its
>   chunk before it's tidied away. Hosts and edits need nothing more, since the Hush is just far away.
>
> **As built in R3.** The land follows "The realm" closely. Islands sit one to a 56-block cell (just over half the
> cells have one), with the Landing alone in its own; bridges join neighbouring cells. Quietwater is its own still
> liquid, never flowing; falling into the mist slows you to a drift and returns you to the last firm ground you stood
> on, with 6 damage (never fatal). Lantern leaves drop pods and never decay. Gleam is tier 6 and smelts, but **gleam
> gear and throwable pods move to R4**, alongside the rest of the Hush's gear.
>
> **As built in R4.** The creatures follow "Creatures". Mist moths give mistcloth when tapped (on a cooldown)
> rather than on a kill. Echoes replay the player's own trail (kept 10 seconds, walked 3 seconds behind) and hurt by
> swinging where you swung or by walking into you. A hushwing's hit sweeps you 15 blocks a second sideways. Star motes
> come only from the Quiet One for now: **catching them with a jar moves to R5**, with the spires. Gleam tools reach
> a block further; gleam armour adds 4% speed a piece. The mist cloak is worn in the chestplate slot.
>
> **As built in R5.** The Vigil follows "The goal" with a few details settled:
> - The spires stand 150 to 330 blocks round the Landing, one in each fifth of the circle. The quest log points the way
>   to the next unlit one (the Hush map comes in R6).
> - A star mote is set in a spire's crown in the dim half, and the spire is held for 60 seconds within 28 blocks.
>   Leave, or fall, and the mote drops back out.
> - A lit spire keeps echoes and hushwings 64 blocks off, and a Dawnstone keeps the world's creatures 24 blocks off.
>   Both are a block's `ward`, tracked per chunk, so they work for blocks other players set down.
> - The Unlit's mist rises for everyone at the Landing, and only the game that runs the Landing calls it down.
> - Its year return follows the Gloam's.
>
> **As built in R6.** The plan is done:
> - **The Hush map** is the world map, drawn for the realm you're in. Islands you've seen come from their blocks while
>   loaded and from the generator after that. The Landing is home, and the five spires are always marked.
> - **The guidebook** has a chapter of 8 goals for the Hush, after "The Fallen Star".
> - **Achievements**: five new ones (86 in all).
> - **Performance**: measured with a view distance of 4 and of 8.
>   - Going either way takes 1.2 to 1.5 seconds, most of it the fade, against a target of 3.
>   - The other realm's chunks are all let go, so only one realm is ever loaded.
>   - Nothing needed changing.
>
> The rest of this section is the original design, kept for reference.

### The realm as a third layer

The deep layer (next Cb1) already shows the way:
- Deep chunks are keyed by their column's chunk key plus `DEEP_KEY` (1 << 20).
- They live in their own map (`world.deep`) and are generated by their own function (`generateDeep`).
- They're saved under their own keys.

The Hush can be a **third layer**:
- **Keys**: a Hush chunk's key is its column key plus `HUSH_KEY` (1 << 21).
- **Storage**: its loaded chunks live in `world.hush`.
- **Generation**: `generateHush(cx, cz)` builds its terrain, a pure function of the seed and position like the rest.
- **Coordinates**: the same x, z and 0..127 range as the overworld.

The difference from the deep is that the Hush is **not next to** the overworld. It's a separate place you switch to.

- **`world.realm`** (0 overworld, 1 Hush) says which layer is live.
  - `get`, `setBlock`, light, raycasts, meshing and streaming all read the live layer's map.
  - This is where most of the engine work is. Every place that picks `chunks` or `deep` today, about 15 in
    `world.js`, has to pick by realm as well. A helper such as `layerMap(realm, y)` keeps that tidy.
- **Switching realm** (stepping through a threshold):
  - Fade out.
  - Let go of the current layer's chunks, except those a drone pad keeps loaded, which pause.
  - Set `world.realm`, move the player, stream the new layer around them, then fade in.
  - The loading screen's chunk-wait logic (main.js ~6056) already waits for a layer's chunks.
- **What stays per realm**: creatures (`mobs` gets a realm tag and only the live realm's are ticked and shown),
  dropped items, graves and the map.
  - Machines, pipes and drones run only in the live realm.
  - Drone pads keep chunks loaded only in their own realm. The README should say so.
- **Sky and light**:
  - The Hush has no sun. Its sky light is a fixed, low level that follows the breath cycle.
  - It uses its own fog colour and its own sky shader settings: a dim violet-gold twilight with the big faint star.
  - Path tracing and god rays read the same sun direction and strength values, so the Hush sets them to "none".
- **Saving**:
  - Hush chunks save under their own keys in the same slot.
  - The save holds `realm` (which one you're in), the thresholds and their twins, the lit spires, and the
    Vigil's state.
  - Older worlds need no migration. The Hush is generated the first time anyone goes there.

### Why not something else

- **A far-off region of the same world** (say x + 20,000). Chunk keys assume `cx < WORLD_CHUNKS`, the map would
  show it, and anything could walk there. The layer approach is cleaner.
- **A separate world slot.** That would split saves, inventories and multiplayer in two. Too heavy.

### Mods

`mc.world.realm` tells a mod which realm you're in. A `realmChanged` event tells it when you switch.

## Playing together

- **Server**:
  - Block edits are already keyed by `"x,y,z"`. Hush edits are keyed `"h:x,y,z"`, and block messages carry
    `r: 1`.
  - The server stores both in `world.edits`, with no change to the save format beyond the prefix.
  - A world flag `hush: 1` isn't needed, since every world can have the Hush.
- **Players**:
  - A player's state carries their realm.
  - You only see, hear and receive creature, item and chat-bubble updates from players in your own realm.
  - Chat itself is shared.
- **Hosts**:
  - Each realm with players in it needs a host for its creatures and world simulation.
  - The host election that already exists runs per realm: the first player in a realm hosts it.
- **Thresholds and spires** are shared. A spire lit by anyone is lit for everyone. The Unlit fight is shared like
  the Gloam's.
- **The Vigil**: as with The Old Ways, each player follows it for their own reward, but the spires stay lit for all.

## Stages

Each stage is one PR with tests, like E1 to E8.

| Stage | What | Tests |
| --- | --- | --- |
| **R1: the layer** | `HUSH_KEY`, `world.realm` and the layer switch in `world.js`; an empty Hush (flat hushstone island over mist); stepping through a creative-menu button; saving and loading a world while in the Hush; per-realm creatures, drops and graves | Switch there and back; blocks set in one realm aren't in the other; save and reload in the Hush; no deep-layer regressions |
| **R2: thresholds** | Second portal key → threshold; twin thresholds at x/8, z/8; the Landing; return rules; the fade; multiplayer realm field, `h:` edits, per-realm hosts | Threshold making and travel both ways; twin placement; two clients in different realms don't see each other; edits stay in their realm |
| **R3: the land** | `generateHush`: islands, mist sea, arch bridges, lantern groves, still pools, echo halls; hushstone family, lanternwood, quietwater, gleam ore; the breath cycle, sky, fog and muffled sound; falling through the mist | Generation is deterministic and has islands, groves, pools and halls; quietwater never flows; the mist returns you; the breath cycle |
| **R4: life** | Mist moths, driftbacks (riding), echoes (replaying your movement), hushwings (knock-off swoop), the Quiet One's trades; gleam gear, mistcloth glider and cloak, Hush Lantern | Each creature's behaviour; gleam tier between cobalt and starsteel; the lantern's once-a-day trip home |
| **R5: the Vigil** | Shard spires, star motes and jars, defending a spire, the spire light; the Unlit boss; Dawnstone, Hushblade; year return | Lighting a spire; the Unlit's phases; rewards; the Dawnstone stops spawns; the return a year on; multiplayer shared spires and fight |
| **R6: polish** | Guidebook chapter, achievements, the Hush map, README section, performance pass (switch time, memory with one realm loaded) | Full suite and all stage tests; switch takes under 3 s on the test machine |

R1 and R2 are pure engine work and carry most of the risk. R3 to R5 are content on top.

## Risks

- **Places that assume two layers.**
  - `world.js` picks between `chunks` and `deep` in many spots (the `DEEP_KEY` and `kOff` logic). Missing one would
    show up as wrong light or missing meshes after a switch.
  - R1 should route them all through one helper, and test light, meshing and raycasts after switching.
- **Things that run in the background.**
  - Machines, drones, crops and leaf decay tick by loaded chunk.
  - Pausing the other realm is simple and safe. Running it "off screen" isn't planned.
- **The mesh workers** don't need to know which realm a job is for. Both realms share `BLOCKS`, and each job
  carries its own chunk data.
- **Path tracing** builds a voxel volume around the player. It must be rebuilt on a switch, which the existing
  teleport path should already do (to check in R1).
- **Multiplayer hosts per realm** is new. If it proves too fiddly, a fallback is one host for both, simulating only
  the realm it's in, with the other realm's creatures frozen.
- **Echoes** replaying the player's moves need care in multiplayer: each echo copies one player, kept on the host.

## Questions to settle first

1. **Name and tone.** "The Hush" with twilight, mist and quiet: is that the feel you want, or something else
   (wilder, stranger, more hostile)?
2. **Entry cost.** A second portal key per threshold. Is that right, or should a threshold need something from the
   Fallen Star (for example, only after the Gloam is beaten)?
3. **Shortcut map.** The x/8 link lets the Hush act as fast travel. Keep it, or keep the realms unrelated?
4. **Background running.** Is it acceptable that farms and machines in the realm you're not in are paused?
5. **Scope.** All six stages, or stop after R3 (a place to explore and build) and see how it feels?
