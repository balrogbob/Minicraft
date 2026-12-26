# Minicraft

A small block-building game for the browser, built with [three.js](https://threejs.org/). It is designed for
Android tablets (touch controls) but also plays with keyboard and mouse.

You start in the middle of a 16,384 × 16,384 block world that streams in as you explore. Chop trees, dig for
ore, farm, cook and build, then automate it all: machines driven by water, electricity and signals, item and
liquid logistics, and courier drones. Every texture and sound is made in the browser at startup, so there are no
image or audio files.

## Contents

- [Running it](#running-it) ([the desktop app](#the-desktop-app), [fancy graphics](#fancy-graphics), [playing together](#playing-together), [running a server](#running-a-server))
- [Controls](#controls) ([accessibility](#accessibility))
- [Getting started](#getting-started)
- [Basics](#basics)
- [The world](#the-world) ([the Hush](#the-hush))
- [Food, cooking and fishing](#food-cooking-and-fishing)
- [Farming](#farming)
- [Mining and metals](#mining-and-metals)
- [Tools, weapons and armour](#tools-weapons-and-armour)
- [Furniture, building and home](#furniture-building-and-home)
- [Water power and machines](#water-power-and-machines)
- [Electricity and reactors](#electricity-and-reactors)
- [Signals and automation](#signals-and-automation)
- [Logistics and liquids](#logistics-and-liquids)
- [Transport](#transport)
- [Animals and creatures](#animals-and-creatures)
- [Villages and trade](#villages-and-trade)
- [Survival, dungeons and exploration](#survival-dungeons-and-exploration) ([when you die](#when-you-die))
- [Inventory and recipes](#inventory-and-recipes)
- [Guidebook and music](#guidebook-and-music)
- [Writing and music](#writing-and-music)
- [Banners and flags](#banners-and-flags)
- [Waygates](#waygates)
- [Spears, crossbows, dodging and parrying](#spears-crossbows-dodging-and-parrying)
- [Training wolves](#training-wolves)
- [Earthquakes, floods and wildfires](#earthquakes-floods-and-wildfires)
- [Making mods](#making-mods)
- [Skills](#skills)
- [Worlds, creative mode, the map and achievements](#worlds-creative-mode-the-map-and-achievements)
- [Recent fixes](#recent-fixes)
- [Version history](#version-history)
- [Code layout](#code-layout)

## Running it

It is a static site, so there is no build step. Serve the folder over HTTP (ES modules don't load from `file://`):

```sh
python3 -m http.server 8000
# then open http://<your-computer's-ip>:8000 on the tablet (same Wi-Fi)
```

To play anywhere, host it on any static host, for example GitHub Pages
(Settings → Pages → deploy from a branch). three.js is vendored in `js/lib/`, so the game needs no CDN.

On Android Chrome, use **⋮ → Add to Home screen** to get a fullscreen, landscape app icon.

When hosted over https, a small service worker (`sw.js`) makes the browser fetch the latest game files
every time you're online (so updates aren't hidden by the browser cache) and lets the game load offline.
The version number is shown at the bottom of the ☰ menu; bump `GAME_VERSION` in `js/main.js` with each release.
☰ → **Performance info** shows FPS and how many chunks are loaded, drawn and waiting to be drawn.

### The desktop app

Minicraft also comes as an app for Windows, macOS and Linux (`desktop/`, built with Electron). It's the same game,
with a few extras:

- **No web server, no internet.** The game is inside the app and runs offline.
- **Its own storage.** Settings, worlds and blueprints are kept in the app's data folder, apart from any browser's,
  so clearing a browser's data doesn't touch them. (The browser game's worlds aren't moved over by themselves:
  export a world in the browser, ☰ → Worlds… → Export, and import it in the app.)
- **Host a game.** ☰ → Multiplayer → **Host a game** starts the multiplayer server inside the app and joins you to
  it as its operator. Others on your network join at the address it shows, in the app (Multiplayer → Join) or in
  a browser. The hosted world is kept in the app's data folder and comes back the next time you host. **Stop
  hosting**, or quitting the app, saves it and stops the server. (Your firewall may ask whether to let the app
  accept connections: allow it on private networks.)
- **Real files.** Exporting a world, saving a blueprint or a photo asks where to save; importing opens the
  system's file picker.
- **Keys.** F11 (Ctrl+Cmd+F on a Mac), or the full-screen button, toggles full screen. The browser's keys that
  close or reload a page (Ctrl+W, Ctrl+R, F5) do nothing.

**Installing.** Download the installer for your system from the repository's Releases page: `.exe` for Windows,
`.dmg` for macOS (Intel and Apple silicon), `.AppImage` or `.deb` for Linux. The installers aren't signed yet, so
the first time:

- on **Windows**, SmartScreen says it "protected your PC": choose **More info → Run anyway**;
- on a **Mac**, right-click the app and choose **Open**, then **Open** again (or allow it in System Settings →
  Privacy & Security);
- an **AppImage** needs to be made runnable first (`chmod +x Minicraft-*.AppImage`, or the file's Properties).

**Running it from the code.** With Node.js 18 or newer, `npm run desktop` in the repo's folder installs the app's
packages (Electron, about 400 MB) into `desktop/node_modules` and starts it. `npm run desktop:dist` makes the
installers for the system you're on into `desktop/dist`.

**Releases.** Pushing a version tag (`git tag v47 && git push origin v47`) runs the **Desktop app** workflow
(`.github/workflows/desktop.yml`): it builds the Windows, macOS and Linux installers, with the tag as their version
(v47 is 47.0.0), and attaches them to a **draft** release. Nothing is public until you open the draft on GitHub
(Releases), check it, and press **Publish release**. The workflow can also be run by hand (Actions → Desktop app
→ Run workflow) to build the installers without a release; they're kept with the run as its artifacts.

### Fancy graphics

The ☰ menu has extra effects for computers with a strong graphics card. They are all **off** to start
with, each has its own switch, and they are remembered between games. Turn on the ones you like, and
turn any off again if the game gets slow (☰ → Performance info shows the frame rate).

- **Sun shadows** (off / low / high): the sun casts soft shadows from blocks, trees, animals and machines within about 44
  blocks of you (and from you, in first person too). They lengthen towards evening, fade under clouds and go at night. (Torch and lamp light
  doesn't need these: it spreads block by block, so it already stops at walls.) **Low** is for mid-range
  machines: a smaller shadow picture over about 32 blocks, harder edges, redrawn every other frame.
  Sunlight through stained glass comes out coloured (see Building). On **high** a shadow's edge is sharp where
  it touches the thing casting it and grows softer the farther away it falls, as real shadows do: the top
  of a tall tower throws a blurry patch, a fence post a crisp one.
- **Torch shadows** (a slider, off or 1 to 50): the nearest few torches, lanterns, lamps and other lights
  cast shadows of their own: pillars, furniture, machines and animals standing in the light throw sharp
  shadows across the floor and walls. Lights out in the daytime sun are skipped (the sun drowns them out),
  so in the day this mostly matters indoors and underground; at night every light counts. With more than
  5 lights it looks 24 blocks around you instead of 16. **Torch shadows redrawn per frame** (1 to 50)
  sets how many lights get their shadows redrawn each frame, in turn (new lights are drawn at once):
  higher keeps shadows of moving animals smooth, lower is faster. **Torch shadows by day** counts the lights
  out in the sun too, so their shadows show in shady places by day (under roofs, in doorways).
- **Torch light shafts** (a slider, off or 1 to 50, and a strength slider, 10–200%): the nearest few lights shine through the air around
  them, so you see their light hang in a dark room: beams fan out through iron bars, a doorway or a window,
  and pillars and furniture cut dark gaps through the glow. Each light takes its colour (a blue glow lamp
  gives blue beams), and a light behind stained glass sends out beams in the glass's colours. They use the same shadow pictures as torch shadows (those are drawn for the shafts'
  lights even with torch shadows off), and show best at night and underground. High lights 2, Ultra 6.
- **Traced lighting** (off / shadows and shade / full): the game keeps a 3D copy of the blocks within about
  64 blocks of you on the graphics card and follows light through it block by block. **Shadows and shade**
  gives every block an exact, sharp shadow from the sun (as far as the copy reaches, with no shadow picture
  to run out of; animals and furniture still need Sun shadows for theirs) and soft shade in corners, under
  overhangs and where blocks crowd in. **Full** adds how much of the sky each spot can see (a deep porch or
  a narrow alley is dimmer than open ground) and real reflections: metal blocks, ice, glass, obsidian and
  puddles after rain mirror the blocks around them, or the sky. It fades out towards the edge of the copy.
  This is the heaviest setting: Ultra turns on Full, the other presets leave it off.
- **Path tracing (WebGPU)** is **switched off for now** while it's reworked: the option is hidden, and settings
  that had it on are ignored. (`?pathtrace` in the address brings it back, for working on it.) What it did:
  (off / on; only in browsers with WebGPU, such as recent Chrome and Edge): all the
  light is traced, the way films are made, instead of the shortcuts above. Sunlight (or moonlight) and its
  shadows, light from the sky, light bounced off the blocks around (a sunlit red wall tints the floor beside
  it, light spills round corners into a doorway) and the light of the nearest 32 torches, lanterns and lamps,
  each with its true shadow, all come from rays followed through the blocks around you. Animals, monsters,
  villagers and you are traced at their real shape, not as boxes: each is rebuilt every frame from its posed
  model as a grid of small cells (a 16th of a block), so a horse's legs cast four thin shadows while it walks,
  and your own body still casts its shadow in first person. Each frame traces every other pixel; the light of
  earlier frames is kept for the same spots and blurred along each surface, so it is grainy for a moment after
  something changes and settles while you look. It takes over the whole picture: the other settings that change
  light (shadows, torch shadows and shafts, traced lighting, colour bleed, bloom, god rays, water effects) have
  no effect while it's on. It needs a strong graphics card. If the browser has no WebGPU, or it fails, it turns
  itself off with a message. Not in any preset. Part blocks (slabs, stairs, fences, walls, panes, plants,
  torches) cast shadows at their real shape; sunlight and torch light pass through glass (stained glass colours
  it), through water (fading and turning blue-green the deeper it goes) and dappled through leaves. Lava and
  the lights within 32 blocks (in the sun or not) all light what's round them: a lava pool lights a whole cave
  orange. Metal blocks, ice, glass, obsidian, wet ground after rain and the surface of water mirror what's round
  them (metal in its own colour; water more the more slanting you look across it). Light hangs in the air:
  sunbeams through a hole in a roof or a window into a dark hall, the glow round lamps and over lava, and murkier
  under water.
- **Distance fog** (on by default): the world fades into the sky towards the edge of what's loaded. Turn it
  off for a clear view all the way out (the edge of the world then shows). Under water it's always murky.
- **Bloom**: bright things glow a little past their edges: lava, lamps, torch flames, the sky behind trees, sun
  glints.

Whatever the settings, the bright parts of things that give off light (a torch's flame, a lantern's glass, a
lamp, glowing mushrooms) glow: brighter than anything lit around them, so a torch looks lit even in full sun.
Only the parts that shine glow: the green flecks in uranium ore, not the stone around them. Blocky white clouds
drift across the sky, warm at sunrise and sunset, dim at night and grey when the weather turns.
Shiny things catch the sun: metal machines, ice, glass and obsidian show a glint where the sun reflects off
them towards you. After rain the ground stays wet for a while, and puddle patches on the open ground glint too.
- **God rays** (off / classic / volumetric): **classic** streams shafts of light out around whatever hides the
  sun when you look towards it (trees, hills, gaps in a wall); it is cheap, good for slower computers.
  **Volumetric** lights the air itself from the sun's shadow picture, so you see beams from any angle: down
  through holes in a roof, through windows into a dark hall, between trees and into cave mouths, coloured
  where they come through stained glass and broken up under passing clouds. It needs Sun shadows (with them
  off it falls back to classic). Both are strongest near sunrise and sunset. High uses classic, Ultra volumetric.
- **Cloud shadows**: the drifting clouds shade the land under them, soft-edged, moving with the wind (on from
  Medium up).
- **Swaying leaves and plants**: leaves stir and flowers, grass and crops bend in the wind (tall plants like
  sugar cane bend as one, from the root).
- **Fancy water**: moving waves, reflections of the sky that get stronger as you look across the water, and
  glints of sunlight.
- **Water reflections**: the water mirrors the hills, trees and buildings above it (the world is drawn a
  second time, upside down, at half size). Works on the water around you at the height most of it is.
- **Live mirrors**: mirror blocks show the world in front of them. Each flat wall of mirrors costs one more
  drawing of the world, at a quarter of the screen's pixels, and only the two nearest walls of mirrors in
  view are drawn. On from Medium up.
- **Colour bleed**: lit surfaces tint those beside them a little, as light bouncing off them would: a white
  floor goes pink beside a red wall, grass greens the bottom of a white house. On in High and Ultra.
- **Water refraction**: you see the bottom through the water, bent by the waves.
- **Water caustics**: rippling lines of light on blocks under sunlit water.
- **Underwater ripple**: the view wobbles gently while your head is under water.

If an effect doesn't work on your device it is switched off by itself, with a message.

**Graphics preset** at the top sets them all at once: **Off**, **Low** (water and swaying only), **Medium**
(low-cost sun shadows, 3 torch shadows, bloom, caustics, live mirrors), **High** (everything, 8 torch shadows) or **Ultra**
(24 torch shadows, more redrawn each frame). **Auto** starts at Medium and steps down a level when the game
drops below 40 frames a second, or up when it stays smooth (and won't climb back to a level that was too
slow). Changing any one effect yourself makes it **Custom**.

**Resolution**, below the preset, is how many pixels the game draws for each point of the screen. **Auto**
(the default) uses 1 on phones and up to 1.5 on computers, and draws fewer while the game is slow: down to
0.75× before the Auto preset turns any effect off, and lower only once everything is off. It goes back up
when the game is smooth again. Or pick a fixed level from 0.5× (blurry, fastest) to 2× (sharpest).

Whatever the settings, the water shows rings spreading round ducks, newts and anything else swimming,
round you as you swim, and round boats sitting still; boats leave a wake when they move; jumping in throws up
spray (more the further you fall), and now and then a duck has a splash about.

### Your character and what you hold

You see your arm and whatever you hold in it: blocks as little cubes, tools, food and everything else as
solid shapes. The arm swings as you dig, place and fight, bobs as you walk, and raises food to your mouth as
you eat. Press **V** (or the gamepad's right-stick click) to see yourself from behind or in front; your character
walks, swims and swings, and holds what you hold. ☰ → **Your character** changes skin, hair, shirt and trousers.


### Playing together

The game comes with a small server for playing in one world with friends. It needs [Node.js](https://nodejs.org)
18 or newer and nothing else (no packages to install):

```sh
node server/server.js
# Minicraft server running. Open http://localhost:8080 (or, on your network, http://192.168.1.20:8080)
```

Everyone opens that address in their browser, then ☰ → **Multiplayer…** → **Join** (the server box is
already filled in when the game comes from the server; otherwise type the server's address). You play the
server's world in a place of its own: your own worlds are left as they are, and **Leave** takes you back.
Everyone sees everyone else's character, with their name above it, walking, swimming and holding what they
hold, and every block anyone places or breaks. Press **T** (or 💬) to chat.

The host (or, on a server with operators, an operator) can switch **PvP** on in the Multiplayer window (it's
off to start with): then players can hit each other with whatever they hold, as they would a creature, through
each other's armour and shields, and a beating is announced in the chat. The server keeps the choice with its
world.

Options: `PORT=9000` (the port), `SEED=1234` (the world's seed, for a new world), `DATA=path/world.json`
(where the world is kept; `server/world.json` by default), `MAX_PLAYERS=16`. The server saves every half
minute and when you stop it (Ctrl+C).

What's shared:

- **The time, the day and the weather.** The first player to join is the *host*: their game keeps the clock
  and the weather for everyone (if they leave, the next player takes over). The server remembers them too.
- **Chests, machines, signs and item frames.** What's in a chest or a machine, how far along it is, the writing
  on a sign and what's in a frame are the same for everyone, and kept by the server.
- **The world running by itself.** Each part of the world is run by the game of the player nearest to it:
  crops grow, leaves fall, fires spread, machines work and creatures roam there, and everyone sees the result.
  As you walk about, the parts nearest you pass to your game.
- **Creatures.** Everyone sees the same animals, villagers and night creatures in the same places. Touching one
  (a hit, feeding, shearing, riding) hands it to your game for a few seconds so what you do sticks. Your pets
  are yours: they follow you, they're saved with you, and other players can't take them. If the player whose
  game runs a night creature falls (and is looking at the death screen), the game of whoever's nearest takes it
  on, wounds and all, so a fight isn't left frozen.
- **The Fallen Star.** There's one Starfall crater for everyone, built by whoever finds it first, and one Gloam
  (anyone can set a Star Key in the altar, or wake it again once a key is set; a friend who hasn't followed the
  trail can fight alongside you). Whoever strikes the last blow, everyone within 64 blocks of the crater who's
  still standing shares the win: the blade, the coins, the achievement and the ending. Dawn comes for everyone.
- **Things on the ground.** Everyone sees what's dropped or thrown, and only one player gets each thing.
- **Sleep.** Lie down in a bed and you wait for the others: the night passes when everyone is in bed (move
  away to get up).

Still each player's own: your inventory, health and hunger, your pets' saved state, and things riding conveyor
belts (only the game that runs that part of the world sees those).

### Running a server

In the desktop app, ☰ → Multiplayer → **Host a game** runs one for you (see [The desktop app](#the-desktop-app)).
For anything more, run `server/server.js` yourself.

A server open to more than a few friends needs someone to look after it. The server has **operators** (ops) for
that, and a few settings to keep it the way you want:

```sh
PASSWORD=sesame OPS=Alex,Sam MOTD="Welcome! Be kind." node server/server.js
```

- **A password**: everyone types it into the Multiplayer window's **Password** box to join (the game remembers
  it). After five wrong tries from one address, that address waits ten minutes.
- **Operators** can do everything below. Name them with `OPS` the first time, by typing `op <name>` into the
  server's own window, or an operator can make another with `/op <name>`.
- **Names belong to their players.** Each game has a key of its own, and the first game to join under a name
  keeps it: nobody else can join as that player (or as an operator) from another game. Someone playing from a
  new device asks an operator to `/forget <name>`, then joins as before.
- **A whitelist**: with it on, only the players on it (and operators) can join. Turning it on adds everyone
  playing at the time.

Operators type commands into the chat (they start with `/`); the same commands, without the `/`, can be typed
into the server's own window, where you're the operator. Everyone can use `/help` (what you can do), `/who`
(who's playing), `/msg <name> <words>` (say something to just one player) and `/me <action>`.

| Command | What it does |
|---|---|
| `/kick <name> [reason]` | Sends a player off the server (they can come back) |
| `/ban <name> [30m, 2h or 3d] [reason]` | Keeps a player out, for good or for a while. `/unban <name>`, `/bans` |
| `/mute <name> [time]` | Stops a player chatting, for good or for a while. `/unmute <name>` |
| `/op <name>`, `/deop <name>` | Makes a player an operator, or stops them being one. `/ops` lists them |
| `/whitelist on`, `off`, `add <name>`, `remove <name>`, `list` | The whitelist |
| `/tp <name>` | Takes you to a player. `/tp <name> <to name>` moves one player to another; `/tp [name] <x> <y> <z>` to a place |
| `/time day`, `noon`, `dusk`, `night`, `midnight`, `dawn` | Sets the time of day for everyone |
| `/weather clear`, `rain`, `storm` | Sets the weather for everyone |
| `/pvp on`, `off` | Lets players hurt each other, or stops it |
| `/protect add <name> <radius>` | Protects a circle round where you stand, from the bottom of the world to the top (in the server window, give its middle too: `protect add spawn 50 0 0`). `/protect remove <name>`, `/protect list` |
| `/protect allow <area> <player>` | Lets a player build in a protected area. `/protect disallow <area> <player>` |
| `/say <words>` | Speaks as the server |
| `/motd <words>` | The welcome message each player sees when they join (`/motd off` for none) |
| `/password <new>` | Changes the password (`/password off` for none) |
| `/forget <name>` | Frees a name for someone playing from a new device |
| `/save` | Saves the world now |

In a **protected area**, only operators and the players allowed in can place or break blocks; everyone else can
still open its doors and gates, pull its levers and use its chests and machines. (A protected area is kept by
everyone's game and checked by the server too. A changed copy of the game could still slip something past the
server, so give the people you trust a place of their own.)

As an operator, the Multiplayer window has a row for each player, with **Go to**, **Bring**, **Mute**, **Kick**,
**Ban** and **Make op** (the last three ask once more), and buttons for day, night, clear skies and rain.

The admin settings are kept next to the world in `server/world.admin.json` (or `ADMIN=path`), which is never
sent to players; it holds only a scrambled form (a hash) of each player's key. Everything operators do is written
to `server/world.admin.log`.

### Gamepad

A gamepad works too (any with the standard layout, in browsers that support them): left stick to walk,
right stick to look, **RT** break, **LT** place or use, **A** jump, **B** crouch (and closes windows),
**X** throw, **Y** inventory, **LB / RB** or the d-pad change the hotbar slot, **Back** the map, **Start** the
menu, right-stick click the view, d-pad up the guidebook, d-pad down fly (creative).

## Controls

| Action | Touch | Keyboard / mouse |
| --- | --- | --- |
| Move | Drag on the left side of the screen (floating joystick) | WASD |
| Look | Drag on the right side | Mouse (click to capture; closing a window with its ✕ captures it again) |
| Break | Double-tap and hold your finger still on the right side | Hold left button |
| Place / use crafting table | Tap on the right side | Right click |
| Tap an animal (bump, shear, pluck, milk…) | Tap it | Left or right click |
| Hit a night creature | Tap it (double-tap and hold to keep swinging) | Left or right click |
| Eat (or drink a slime bucket) | Tap with food in hand | Right click |
| Sleep / open a door or curtain / fuel a lamp | Tap it | Right click |
| Fish (cast / reel in) | Tap with the fishing rod in hand | Right click |
| Fill a bucket / pour water | Tap still water with an empty bucket / tap a block with a full one | Right click |
| Fill a lead bucket / pour lava | Tap lava with an empty lead bucket / tap a block with a full one | Right click |
| Climb a ladder or scaffolding | Walk into it (or ⤒) to go up, back away to go down | W / S |
| Wear armour | Tap with it in hand, or put it in an armour slot in 🎒 | Right click |
| Write on a sign | Tap it (it asks as soon as you place it) | Right click |
| Light a blasting charge | Tap it, then stand well back | Right click |
| Ride a minecart | Tap it to get in, tap again to get out; forward pushes, back brakes; double-tap and hold on it to pick it up | Right click / W / S |
| See how a machine is running | Tap it with nothing (or a tool) in hand | Right click |
| Open or shut a gate or trapdoor / flip a lever / press a button | Tap it | Right click |
| Put something in an item frame / take it out | Tap it with the thing in hand / tap it | Right click |
| Colour wool, carpet, glass, planks or sign writing | Tap it holding a dye | Right click |
| Repair a tool, weapon or armour | Tap an anvil holding it (with its material in your backpack) | Right click |
| Drink a tea | Tap with it in hand | Right click |
| Tame a wolf / camel | Tap it holding fish / wheat (it may take a few) | Right click |
| Ride a camel / tell a wolf to stay | Tap your tame camel (tap again to get off) / tap your wolf | Right click |
| Trade | Tap the wandering trader | Right click |
| Mark a sign or bed on the map | Tap it holding the map | Right click |
| Shoot the bow | Hold to draw, release to shoot (tap: quick shot) | Hold and release left button (right click: quick shot) |
| Jab / throw a spear | Tap a creature to jab; hold to draw back, let go to throw | Click to jab; hold left button and let go to throw |
| Wind / shoot the crossbow | Hold to wind it (takes an arrow); tap to shoot | Hold left button to wind; click to shoot |
| Dodge | ⤳ button (shows while a creature hunts you close by) | C (d-pad down on a gamepad) |
| Jump / swim up | ⤒ button (auto-jump also steps up 1-block ledges) | Space |
| Sprint (a third faster; hungrier work, and not with 3 loaves or fewer) | Push the stick well past its rim | Double-tap W, or hold R (left stick click on a gamepad) |
| Select item | Tap a hotbar slot | 1–9 / mouse wheel |
| Inventory & crafting | 🎒 button | E |
| First / third person view | — | V |
| Chat (multiplayer) | 💬 button | T |
| Throw an item (one / the whole stack) | Hold its hotbar slot (keeps throwing while held) | Q / Shift + Q |
| Put an item on a belt or into a hopper | Tap it with the item in hand | Right click |
| World map | ☰ → World map, or tap the corner map | M |
| Fly on / off (creative) | 🕊 button | F |
| Fly up / down (creative) | ⤒ / ⤓ buttons | Space / Left Shift |
| Undo your last block change (creative) | ↶ button | Ctrl + Z |
| Photo mode (free camera, no HUD) | ☰ → 📷 Photo mode; move and look as usual, ▲ ▼ to rise and sink, 📷 to save the picture, ✕ to leave | F2 (Space / Left Shift to rise and sink, Enter or P to snap, F2 or Esc to leave) |
| Copy and paste a build (creative) | Tap two corners with the copy wand, then tap to paste; double-tap and hold to clear | Right click / hold left button |
| Save a build on a blueprint | Hold a blank blueprint and tap two corners (or tap once after copying with the copy wand), then name it | Right click |
| Set a blueprint down | Hold it (a ghost shows where it goes), ⟳ Turn / ⇋ Flip, then tap | Right click; X turns it, H flips it |
| Clear a blueprint ghost | ✕ on its list over the hotbar, or double-tap and hold with a blueprint in hand | Hold left button with a blueprint in hand |
| Repaint a coloured block | Hold a loaded paint roller and tap it; sneak and tap for a 3 × 3 patch | Right click; Shift + right click |
| Load the paint roller | In the inventory, tap a dye, then the roller | Click a dye, then the roller |

On a touch screen, breaking needs a **double tap and hold**, so a finger resting on the look side while you
walk doesn't dig: a single tap still places or uses, a quick double tap counts as one tap, and with the bow
in hand you just hold to draw. (A tap's action waits a third of a second in case a second tap follows.) To go
back to plain hold-to-break, change ☰ → **Touch breaking**.

You aim with the crosshair in the middle of the screen. Volume, look speed, field of view and auto-jump are
in the ☰ menu, and every keyboard key above can be changed under ☰ → **Keyboard keys**.

### Accessibility

These are in the ☰ menu under **Accessibility**, and are kept for every world:

- **Text size**: Normal, Large or Larger. Windows, tooltips, messages and the words on screen grow; the hotbar
  and the world don't. At the larger sizes, windows switch to one column sooner so nothing runs off the edge.
- **Interface size**: a slider from 75% to 150% that makes the whole interface smaller or bigger: the hotbar,
  health and buttons on screen, and every window (together with the text size). The hotbar never grows wider
  than the screen.
- **Sound captions**: a line at the right of the screen for each sound worth knowing about: creatures (with what
  they're doing, like *Wolf barks* or *Gloomling snarls*), explosions, thunder, doors, splashes, fuses, alarms,
  fire, chimes and more. An arrow points the way a creature's call came from (↑ is ahead of you). A sound
  heard again while its line is up is counted (*Explosion ×2*). Your own footsteps and digging aren't captioned.
- **Colour-blind friendly colours**: things the game shows in red and green (how worn a tool is, which
  ingredients you're missing, pinned recipes you can make) use blue and orange instead, and missing
  ingredients are underlined too.
- **Sprint key / Sneak key: hold, or press to turn on and off.** Pressed once, a toggled key stays on until you
  press it again, through menus too, and a note above the hotbar says it's on. A toggled sneak doesn't apply
  while you fly (where the same key flies you down).
- **Guided start**: see below.

### Language

☰ → **Language** picks the language the game is shown in. It starts on **Automatic**, which follows your
browser's language when the game has it. Changing it reloads the game (your world is saved first). English is the
only language so far; the game is ready for more (see *Translating the game* below). In multiplayer each player sees
the server's messages in their own language.

### Battery saver

☰ → **Battery saver**: off, on, or auto (on only while the browser says the battery is low and it isn't
charging). While it's on the game runs at up to 30 frames a second (10 while it's paused or a menu is open),
draws one resolution level smaller, turns off the effects the Low graphics preset turns off (your own settings
come back when it's off), loads land more gently, and moves creatures out past the fog every other frame. Auto
graphics and Auto resolution wait while it's on.

## Getting started

A new world (in survival) opens with a small **Getting started** card at the top left. It walks you through the
first steps one at a time: walking and looking, chopping a tree, planks, a crafting table, a wooden pickaxe,
cobblestone, a stone pickaxe, torches, and the guidebook. Each step ticks off by itself as soon as you've done it
(and if you jump ahead, the steps you've skipped go too). For your first three days it also gives a tip the first
time it matters: when night is coming, when you get hungry or hurt, when you're running out of air, and the
first time you're somewhere dark. The words match how you play (touch or keyboard, and your own keys). Close it
with its ✕ for this world, or turn it off for new worlds under ☰ → **Guided start**. Worlds made before it don't
show it. The same steps, in more detail:

1. Hold on a tree trunk to collect **logs**. Once you have an axe, cutting the bottom log fells the whole tree.
2. Open 🎒 and craft **planks**, then **sticks** and a **crafting table**.
3. Place the table. With a table nearby (or after tapping one), you can craft wooden tools.
4. Stone needs a **pickaxe** to drop cobblestone. Use cobblestone to craft stone tools and stone bricks.
5. Mine **coal ore** for coal, or smelt logs into **charcoal**, which works anywhere coal does.
   Copper, tin, zinc, bauxite, lead and sulphur can be mined with a stone pickaxe; see **Ores and metals** below.
6. Build a **smelter** (8 cobblestone) to make **glass** from sand and **stone** from cobblestone, and an
   **oven** (6 cobblestone + 2 sand) to bake. Both burn logs, planks, sticks, coal, charcoal or slime fuel.
   Until you have an oven, raw **sugar cane** keeps you going: a heart of health and half a food point
   each, but eat five or more in a day and you'll get food poisoning.
7. Craft **torches** from 1 coal or charcoal + 1 stick (no table needed). Tap the top of a block to stand one up,
   or the side of a block to hang it on the wall. If the block a torch sits on is broken, the torch goes back to your inventory.

## Basics

- **The land** is hills, lakes and seas, beaches, trees, winding caves, coal and ten metal and mineral ores. You
  start in the middle; the edges are walls. The view distance is adjustable (48–160 blocks; past it, **Distant
  land** in the settings sketches the hills, sea and mountains for another 192 blocks), with a coordinates
  readout on screen.
- **Day and night** last 12 minutes, with sunrise and sunset skies, sun, moon and stars. Open ground is fully lit,
  while overhangs, tunnels and caves fade into darkness even at noon. Leaves and water dim the light a little, so
  it's shadier under trees and deeper in lakes.
- **Water** can be swum in. It flows into holes you dig next to it, as long as they're at or below sea level.
- **Health** is ten hearts. Falls of more than 3 blocks hurt, and you can drown (watch the bubbles underwater). A
  well-fed player slowly heals. If you die you respawn at your bed (or the world spawn); what you lose depends on
  the world (see [When you die](#when-you-die)).
- **Hunger** drains as you play (faster when walking and digging). Tap with food in hand to eat. When it runs out
  you're too weak to do more than stagger along.
- **Animals** are around the land: ducks paddle on lakes, buffalo graze the plains in herds, alpacas and yaks roam
  the hills, and newts scurry near water. Tap one to bump it and it runs off. Tapping also gathers **wool**,
  **feathers**, **milk** and **slime** (the last two with an empty wooden bucket in hand). Drinking a slime bucket
  gives you food poisoning.
- **A bow and arrows**: hold to draw, let go to shoot (tap for a quick shot). Arrows stick in blocks and you can
  walk over them to pick them back up.
- **Torches** light up the area around them with a warm, flickering glow. They stand on floors or hang on walls.
- **Sound and look**: the sound effects are synthesised, and the textures are generated in code. Voxel meshes have
  ambient-occlusion lighting.
- **Saving**: the world auto-saves in the browser, in one of three slots. Only chunks you've changed are stored (in
  IndexedDB); everything else regenerates from the world's seed. Worlds from the earlier 128 × 128 version are
  moved, builds and all, into the middle of the big world the first time you open the new version.

## The world

### World height

The world is 128 blocks high. Worlds made since version 43 are **tall worlds**: the sea is at height 56, with
about 56 blocks of rock, caves, ore and (right at the bottom) lava under it, and mountains climb to 116, with snow
on them from height 92. Sky islands float at about 100, and clouds drift at 136.

Worlds made before version 43 are **classic worlds**: their ground stays exactly as it was (sea at 24,
mountains to 50, snow from 46), and they get 64 more blocks of room to build in above. Old save files and
exported world files load into either kind as before. In multiplayer, the server's world is tall if it was
started fresh with version 43 or later.

### The deep layer

New tall worlds go down another 128 blocks, to bedrock at -128. Height 0 is solid stone, and below it lies
**the deep**: great caverns of dark stone, rich in iron, gold, silver, tungsten, uranium and sulphur, lit only by
**glowing mushrooms**, with a sea of **lava** on its floor (the lava that sat at the bottom of the world above now
lives down here). There's no sky in the deep: the view fades to black as you go down.

The deep is a layer of its own, so it costs nothing while you're up top. It starts loading when you go below
height 10 and is let go again once you're back above 15. On the way down, the ground above is let go once you're
10 blocks below height 0, and comes back above -5 (chunks kept loaded by a drone pad stay loaded either way).
Until the deep is loaded, a shaft dug through height 0 ends in black. Light, water and lava pass between the
layers, and so do machines, creatures and everything you build. Worlds made before this keep their bottom at 0.
In multiplayer, the server's world has the deep layer if it was started fresh with this version or later.

**Caverns.** Here and there the deep opens into vast caverns, up to 90 blocks from floor to ceiling, held up
by stone pillars. Their floors are carpeted in **glowmoss** (dig with a shovel; it glows faintly) and dotted
with **glow fungus**, and moss hangs from the roof. **Giant fungi** grow on the cavern floors: tall stalks
(chop with an axe) under wide, bright violet caps. A **fungus cap** block gives off strong light and sometimes
drops glow fungus when broken.

**Cobalt** ore is found only in the deep. It needs a tungsten-grade pick or better. Smelt or wash it like the
other ores into **cobalt ingots** for a pick, axe, shovel and sword that are faster and sharper than anything
made from ordinary metals.

**Creatures of the deep.** **Gloomstalkers** (quick, long-limbed hunters) and **sporebacks** (slow and heavy;
their spores poison you, and they drop glow fungus) come out where the deep is dark, along with gloomlings and
spiders. **Cave snails** creep over the glowmoss and do no harm.

**Lost halls.** Rarely a cavern holds the crumbling ruin of a hall: brick walls with doorways on every side,
four pillars topped with **hall lamps**, two chests of treasure (cobalt, crystal shards, gold, hall lamps, and
sometimes a Delver's Helmet or a cobalt tool), and the **Warden Shrine** in the middle. Step inside and
**the Hollow Warden** rises, a heavy guardian that hits hard and reaches far. Beat it for the **Warden's
Heart** and a few cobalt ingots. Its shrine then falls quiet for a year, and like the other bosses it comes back
stronger.

**Gear for the deep.**
- **Delver's Helmet** (5 iron ingots, 3 glow fungus, 1 glass): a helmet with a headlamp that switches on by
  itself wherever it's dark and lights the way a few blocks ahead of you. It needs no charge.
- **Deepward Charm** (the Warden's Heart, 2 cobalt ingots, 2 crystal shards): carried anywhere in your
  inventory, it halves the damage creatures of the deep do to you.
- **Hall lamp** (2 hall bricks, 2 glow fungus, 1 glass): a bright, cool-blue lamp.

The guidebook has a chapter, **The Deep**, and there are achievements for reaching the deep, standing on a
cavern floor and beating the Hollow Warden.

### The Hush

Behind the waygates lies **the Hush**, a realm of its own: pale **hushstone** islands hanging over nothing, under a
still violet twilight. There's no sun and no night there, only a slow breath of brighter and dimmer light (about 20
minutes round). There's no weather, and none of the world's creatures turn up there.

- Step through a **threshold** (see [Thresholds](#thresholds)) and you come out at its twin in the Hush.
- **The Landing** is a round island of hushstone with a threshold of its own, which takes you back the way you came.
- The Hush is somewhere else entirely, so what you build there stays there, and it's saved like the rest of the
  world.
- **The map of the Hush**: open your map (M) in the Hush and it's a map of the Hush instead, with the islands you've
  seen over the grey-blue mist, the Landing as home, its thresholds, and the five shard spires (pale until they're
  lit). The corner map shows the mist too. Back in the world, the map is the world's again.
- In creative mode the menu also has **Go to the Hush** (to the Landing) and **Back to the world**.
- Going there or back takes about a second and a half. Only the realm you're in is kept loaded.
- The guidebook's **The Hush** chapter (it opens with half of "The Fallen Star") leads from the Old Ways to the
  Vigil. Achievements: **Beyond the Veil** (step into the Hush), **The Other Door** (make a threshold), **Gleaming**
  (smelt gleam), **Bottled Starlight** (catch a star mote in a jar), **First Light** (light a spire) and
  **The Vigil Kept**.
- Its quest, **the Vigil**, is below.

#### The land of the Hush

- **Islands** of every size hang at many heights, from little rocks a few blocks across to great flat tops fifty
  wide. Some are linked by **old arch-stone bridges**, three blocks wide, sagging and missing the odd stone.
- **Lantern groves**: crooked **lanternwood** trees whose leaves glow softly. The leaves never fall, and now and then
  drop a **lantern pod** (a little food). Lanternwood logs make lanternwood planks.
- **Still pools** of **quietwater**, which never flows: pour it anywhere, even in mid-air, and it stays put. A bucket
  takes it up and pours it again, and you can swim in it.
- **Echo halls**: the broken brick floors, walls and columns of something long gone, each with a chest of things from
  the Hush (gleam, pods, crystal, coins, lamps, now and then a portal key).
- **Gleam ore** shows as pale gold flecks in the islands' undersides. It needs a cobalt pick, and smelts (or washes)
  into **gleam**.
- **Building**: hushstone makes **hushstone bricks**; bricks and **arch stone** come as slabs, stairs and walls; a
  **lantern lamp** (2 lanternwood planks, 3 pods and glass) gives full light.
- **The mist sea** lies far below. Its fog closes in round you and slows your fall; fall right through it and the
  mist gives you back where you last stood, a few hearts down. What falls into it is lost.
- The Hush's light breathes on the world's own clock, so everyone playing together sees the same breath. Sound is
  muffled there, and there's no night, so a bed does nothing.

#### Life in the Hush

None of the world's creatures turn up in the Hush, and none of the Hush's turn up in the world.

- **Mist moths** flutter over the islands and come to anyone carrying lantern light (a lantern pod, a lamp, a Hush
  Lantern or a star mote). Tap one for a shred of **mistcloth**; it needs a while to grow more.
- **Driftbacks** are great slow jellies floating between the islands. Offer one a lantern pod and it lets you ride:
  it drifts the way you face (look up to rise, down to sink), and it won't go down into the mist. When you get off it
  waits in the air where you left it, so get off over solid ground.
- In the dim half of the breath come the hunters (not when it's peaceful), and they fade as the light breathes in:
  - **Echoes** are pale copies of you. Each walks the path you took a few seconds ago, and swings wherever you swung.
    Move on and its swing finds nothing; stand where you were and it catches you.
  - **Hushwings** circle high overhead, then swoop. One that hits you sweeps you off your feet, and over an edge
    that's a long way down. They sometimes drop mistcloth.
- **The Quiet One** stands, tall and still, at the edge of an island now and then. It never speaks: its trades are
  pictures (hover for names). It gives gleam, star motes, mistcloth and lantern things for the world's goods, and
  always has a **star mote** among its offers.

**Gear from the Hush:**

- **Gleam tools** are quicker than cobalt (but not starsteel) and reach a block further. The **gleam sword** swings
  quicker than any other sword. **Gleam armour** is so light that each piece you wear quickens your step.
- A **mist glider** (a glider and 4 mistcloth) sinks half as fast, so you glide much further.
- A **mist cloak** (6 mistcloth and 2 string), worn in place of a chestplate, lets you drift down slowly, and falls
  never hurt you. Sneak to drop quickly.
- A thrown **lantern pod** lands as a little glowing **pod light** (break it to get the pod back).
- A **Hush Lantern** (4 gleam ingots, a star mote and a lantern pod) takes you home from the Hush to your bed (or
  where the world began), once a day.

#### The Vigil

The first time you reach the Landing, the great faint star overhead sets you a task (it's in your quest log, **J**).

- **Star motes** drift over the islands in the dim half of the breath, even in a peaceful world, and fade as the
  light comes back. They shy away from you. Tap one with a **glass jar** (3 glass make 3 jars) to catch it.
- **Five shard spires** stand on islands of their own round the Landing, 150 to 330 blocks out. Each is a ring of
  pale crystal shards round a dark **crown**. The quest log shows the way to the next one still unlit.
- **Lighting a spire**: set a star mote in its crown during the dim half (the crown won't take one while the Hush is
  bright). Then **hold the spire for a minute**: waves of echoes and, later, hushwings come for you (none in a
  peaceful world). Go more than 28 blocks off, or fall, and the mote gutters out and drops from the crown.
- **A lit spire** burns for good: its crown and the lamps at the tips of its shards give full light, and no echo or
  hushwing comes within 64 blocks of it (any that wander in fade away). Spires can't be broken.
- **The Unlit**: with all five lit, the star overhead flares. Go to the Landing in the dim half and the Unlit comes
  down, a hollow figure, dark where everything else is bright.
  - It keeps splitting off **shades** of itself, small dark copies that run at you.
  - From 60% it drinks the light out of lamps, torches and other lights near it (up to three at a time) and mends,
    so don't fight it among your lights.
  - Below 30% it calls the **mist** up over the Landing, and you fight half-blind.
  - Walk away from the Landing and it draws back, to come again in the next dim half.
- **The reward**:
  - The **Dawnstone**, a glowing block. Set it down anywhere and no creature of the dark spawns within 24 blocks
    (those that wander in fade away), so it makes a safe heart for a home.
  - The **Hushblade**, a gleam sword that hits echoes and shadows (shades, gloomlings, the Unlit, the Gloam) twice
    as hard.
  - The achievement **The Vigil Kept**.
- **A year on** (24 days) the star dims and the Unlit comes again, stronger, as the guardians do. Each win after the
  first brings coins, star motes and spoils.
- **Playing together**: the spires are blocks, so one lit by anyone is lit for everyone, and counts for each
  player's Vigil. Only the game nearest the Landing calls the Unlit down, so there's only ever one. Its mist rises
  for everyone there, and everyone at the Landing when it falls shares the win.

### Trees

- With any axe in hand, breaking a log brings down every log joined to it above (up to 64), and they all go
  into your inventory. It only works on trees, meaning logs that touch leaves, so log walls and pillars you
  build are safe. By hand, or with any other tool, you only get the one log.
- Leaves need a log within 4 blocks, counting through other leaves. When a tree is cut, its leaves wither
  one by one over a few seconds. Each withered or broken leaf block has about an 8% chance to drop a
  **sapling** and a 12% chance to drop a stick. A fruit tree's leaves drop saplings of that fruit instead of oak.
You collect these if you're within 16 blocks.
- Plant a sapling on top of grass or dirt. It grows into a tree after about 15 minutes on average, but only
  while its chunk is loaded and only if there's room above it for the trunk. If the block under a sapling is
  broken, the sapling goes back to your inventory.

### Biomes, lava and obsidian

Away from the temperate middle lands lie **deserts** and **tundra**. Deserts are deep sand over
sandstone, with cactus (it hurts to touch) and no trees. Tundra is snowy grass with few trees and frozen
lakes and seas: break ice and it melts back into water. Yaks and alpacas graze the snow. Peaks above
height 46 are capped with snow everywhere.

The deepest caves (below height 7, or the floor of the deep in a world with the deep layer) are flooded with **lava**, which glows and burns anyone who falls in.
Water poured onto lava, or lava onto water, cools into **obsidian**: very hard, blast-proof, and only
mined with a stainless steel pickaxe or better.

### Swamps, old forests, the steppe and red canyons

The green middle lands and the deserts hold four more lands, each announced the first time you walk into it
(see all four for the **Wanderer** achievement):

- **Swamps** lie low and flat, with still pools between muddy banks. **Cattails** grow along the water's edge
  (three twist into a **string**), **lily pads** float on the pools, and wide, low trees trail **hanging moss**.
  The ground is patchy **mud**: four mud and a wheat make four **mud bricks**. Ducks and newts live here, and
  **bog lurkers** wade out at night.
- **Old forests** are crowded with great trees twice the usual height, with **ferns** and **toadstools** in their
  shade. Deer, pigs and wolves live under them.
- **The steppe**, on the warm side of the green lands, is **dry grass** with **dry tufts** (now and then a seed),
  **dry bushes** (sticks) and lone flat-topped thorn trees. Horses and buffalo graze it in herds.
- **Red canyons** break up the deserts: mesas rising in steps of banded **terracotta** (white, red, orange,
  yellow and plain) under a skin of **red sand**, with dry bushes and the odd cactus. Some of the boulders are
  **scuttlers**.

Lily pads float on whatever water you tap with one. Wild plants (cattails, ferns, toadstools, tufts and bushes)
come away with the ground under them, and hanging moss with the block it hangs from.

A world made before the new lands gets their ground, plants and trees in land you haven't been to yet (anywhere
the map hasn't seen), but not their shapes, so its hills stay where they were; the flat swamps and the mesas only
rise in worlds made since. A world played on an older server keeps the old lands, as everyone's games must agree.

Worlds saved before version 17 load as they were. Parts of the world you haven't changed are generated
afresh, so new biomes, saltpetre and lava pools can appear there. Likewise, worlds from before version 18
grow flowers, berry bushes and dungeons in the parts you haven't changed.

### Weather

Every so often it rains for a few minutes. In the tundra it snows, and in the desert a sandstorm blows
in and closes the view right down. The sky clouds over and the day dims. Rain makes crops grow half again as fast and fills cauldrons left under the open sky.

### Storms and rainbows

- **Thunderstorms**: dark skies, thunder and **lightning**, which strikes the highest thing about and can set
  wood, leaves and wool **on fire**. Fire spreads, more slowly in the rain, and burns out. Stay under a roof.
- Up in the mountains rain falls as **hail**: it hurts unless you wear a helmet.
- When the rain stops there's often a **rainbow**, across the sky from the sun.

### Forecasts, frost and tides

- The weather is planned a little ahead, so it can be forecast. A **barometer** (2 glass, 2 copper, a wire) tells you,
  when you tap it, what's coming in the next half day: rain, a storm, hail, snow or a sandstorm, "within a few hours"
  or "later in the day", and whether a frost is likely tonight. It's never wrong, only vague. It gives a signal while
  rain is coming; sneak-tap it to make it signal only for a storm.
- A **weathervane** (3 copper, 2 sticks) turns to point the way tomorrow's wind will blow. Tap it to read it.
- **Frost.** Some nights in spring and autumn bring a frost just before dawn. Tender crops out in the open (carrots,
  potatoes, pumpkins, grapes, onions, beans, tomatoes, herbs, coffee, rice and chillies) drop back a stage, and
  one just sown dies. **Hail** up in the mountains flattens them too. A crop is spared under glass (in a greenhouse),
  with a fire or lamp close by, or under a **fleece cover** (2 wool, 4 sticks makes two). Ripe crops and hardy ones
  like wheat aren't hurt. On peaceful, or with hazards off, crops are never hurt.
- **Tides.** Twice a day the sea rises a block and goes back down. All the water within 64 blocks of the shore rises
  (so a lake or bay smaller than that rises all over), easing back down to the open sea's level further out. At the
  water's edge it runs out over the beach as flowing water does, up to 15 blocks, a little lower each block. It floods
  right through grass, flowers, reeds, crops, bushes and leaves, which stand in it underwater, and lily pads float up
  on it; only solid ground stops it. At low tide look in the **rock pools** along the beaches for **mussels** (steam three in an oven) and **sea glass** (four
  make two stained glass). Crabs scuttle about the shore.
- **Hot springs** steam near volcanoes, and now and then in warm land, ringed with mineral crust. A bath mends you
  slowly, cures a chill and leaves you warm for a while. They never freeze.

### Seasons, rivers, villages and bees

The year turns through **spring, summer, autumn and winter**, six days each (the season shows beside the
day). Crops grow fastest in summer and barely at all in winter; leaves turn in autumn and fall in winter,
when the grass frosts over and the rain turns to snow.

**Rivers** wind across the land. Fish in a river for **salmon**, in cold water for **icefish**, and in warm
water for **pufferfish** (which poison you if you eat them); now and then you hook junk or treasure. Bake
fish into a **fish pie** (with flour and butter) for a hearty meal.

**Villages** have houses, a well, a wheat field and a **bell** (tap it to hear the village's name).
Villagers are farmers, smiths, fishers and clerics, and each trades its own goods: tap one to trade. (In the
villages of Version 50 and later there are blacksmiths, railsmiths, mechanics and cooks too, and guards and children.)

**Bee hives** hang in trees. Bees fill them with honey (faster with flowers around, slower in winter) and
spread new flowers as they go. Tap a full hive holding a **glass bottle** for honey, or break it for
honeycomb. Honeycomb and a bottle in the cauldron make **honey tea**, which keeps out the cold.

Underground there are flooded caverns, caverns lit by **glowcap mushrooms** (cook three with butter in the
oven for mushroom stew) and **geodes** lined with **crystal**: break it for crystal shards.

### The sea

- In tall worlds the open sea, far from land, falls away into **deep ocean**, 40 blocks deep in places.
- Warm, shallow seas have **coral reefs**: mounds of **red, yellow, blue and pink coral** (mine it with a
  pickaxe) with **coral fans** growing on them. Meadows of **sea grass** cover the sandy bottom, and forests of
  **kelp** climb up through deeper and cooler water. Frozen seas have none.
- Coral fans, sea grass and kelp grow **underwater** only: their cell is full of water, so you swim through them
  and break them without letting the water out. Plant them on the sea bed (or kelp on top of kelp). Kelp grows
  slowly upward until it is two blocks short of the surface.
- Dry kelp on a **drying rack** to make **dried kelp**, a salty snack.
- The sea is full of life: **schools of fish** dart round the reefs (bright ones in warm water, silver in cold)
  and scatter when you swim at them; **sea turtles** paddle over warm shallows; **dolphins** swim beside you over
  the deep ocean and leap clear of the water; and **jellyfish** drift in open water, glowing at night. Don't
  touch a jellyfish: it stings.

### Isles and sea voyages

- Every new world has a **great sea** along one side (which side depends on the seed): the last 2000 or so blocks
  before that edge of the world are open water, behind a ragged coast of bays and headlands. Out past the empty
  water near the coast lie **large islands**, some hundreds of blocks across, with **villages** of their own. The
  great sea is a land of its own: its islands are warm and green, with wide sandy beaches, gentle hills and
  **palm trees** (no snow, desert or mountains), and its water never freezes.
- Out in the open sea, well away from the coast and never in cold waters, lie small **isles**: sandy humps with
  **palm trees** and shoals round them. Each has a name, and goes on your map when you come within sight of it
  (about 64 blocks). Setting foot on one earns **Landfall**.
- Three kinds:
  - a **harbour isle**, with a plank hut and a jetty out to sea. By day the **harbourmaster** is at home: they buy
    pearls, pearl necklaces, serpent scales and oysters, and sell sea charts, sailcloth, coconuts, palm saplings,
    grilled oysters, diving gear and now and then a sailing ship;
  - a **castaway's camp**, a lean-to of fronds over a chest of coconuts, oysters, string, sailcloth and fishing
    gear;
  - a **treasure isle**, with an **X of red sand** on it and a chest of gold, pearls and coins buried three
    deep under the middle (**X Marks the Spot**).
- **Palm trees** grow on sand, grass or dirt from a **palm sapling** (from their fronds). Their fronds sometimes
  carry **coconuts**: eat one for a little food and a minute of speed.
- **Oyster beds** grow on the shoals round an isle. Break one for **oysters** (grill them in an oven) and, now and
  then, a **pearl**. Six pearls, string and a gold ingot make a **pearl necklace**, which a harbourmaster pays well
  for.
- A **sea chart** (3 paper and a pearl, or from a harbourmaster) marks the three nearest isles you don't know yet,
  within 700 blocks, and is used up.
- Taverns' rumours now tell of isles too.
- A **sailing ship** (a chest boat, 3 sailcloth, 3 logs and 4 string; sailcloth is 3 wool and 2 string) is a
  long boat with a hold, a mast and a square sail. It goes with the **wind**: up to twice as fast as a rowing boat
  with the wind behind you, and slower than one heading into it. The wind blows from a new quarter each day and
  veers a little through it (stormier in a storm); while you sail, the top of the screen shows where it's from.
  Sneak and tap the ship to open its hold; break it to get it back with what's in the hold.
- At night, or in a storm, a **sea serpent** may rise from deep water: a long scaly creature that comes for
  anyone out on the sea, from its depth or from a boat. It never leaves the water, so getting ashore is the way
  out. It drops **serpent scales**, sometimes a pearl. Four scales, two pearls and a silver ingot make a **tide
  charm**: carry it and you swim half as fast again and hold your breath three times as long.
- Worlds from before this version get isles only in seas nobody has been to yet.
- The guidebook's **Sea Voyages** chapter leads through it all.

### Caves

- Big caverns now have **stalactites** hanging from the roof and **stalagmites** rising from the floor. Watch
  out in the dark: a loose stalactite can drop on you (and one falls whenever the rock above it is dug out).
- **Cave beetles** glow softly in the deep. Tap one to collect a **glow shell**; 3 glow shells and a glass make a
  **beetle lamp**. Pale **olms** swim in underground pools, and **glow-worms** twinkle on cave ceilings.

## Food, cooking and fishing

### Food

| Make | From | Where |
| --- | --- | --- |
| Wooden Bucket | 3 planks | crafting table |
| Mortar and Pestle | 3 cobblestone + 1 stick (lasts 96 grindings; mend it at an anvil with cobblestone) | crafting table |
| Butter Churn (placeable) | 7 planks | crafting table |
| Flour | 1 wheat, with the mortar (not used up) | anywhere |
| Sugar | 1 sugar cane, with the mortar (not used up) | anywhere |
| Milk Bucket | tap a yak holding an empty bucket | — |
| Butter | 1 milk bucket (you get the bucket back) | next to a butter churn |
| Bread (5 food) | 3 flour | oven |
| 9 Cookies (2 food each) | 3 flour + 3 sugar + 1 butter, with a milk bucket (not used up) | oven |
| Cake (12 food) | 3 flour + 3 sugar + 3 butter | oven |
| Wheat String | 1 slime bucket + 3 wheat (you get the bucket back) | anywhere |
| Arrow | 1 feather + 1 cobblestone + 1 stick | crafting table |
| Bow | 3 sticks + 3 wheat string | crafting table |
| Fishing Rod | 3 sticks + 2 wheat string | crafting table |
| Raw Fish (2 food) | catch with the fishing rod | — |
| Baked Fish (6 food) | 1 raw fish | oven |
| Coal Dust | 1 coal or charcoal, with the mortar (not used up) | anywhere |
| Slime Fuel | 3 coal dust + 1 slime bucket (the fuel stays in the bucket) | anywhere |

Tap a lamp holding slime fuel to pour in one unit (you keep the empty bucket). A lamp holds 3 units,
each burning for one in-game day while that part of the world is loaded.

### Fishing

Hold a fishing rod and tap while looking at water to cast the bobber (it flies in an arc, so aim a little
high to reach further). After a while a fish bites: the bobber dips under and splashes. Tap within about a
second to reel it in; too slow and it gets away, and you wait for the next one. Tap at any other time to reel
in empty. The line reels itself in if you put the rod away or walk too far off.

### Bait and fish traps

- Carry **worms** when you fish and one goes on the hook. Fish bite twice as fast, and you won't catch junk.
- A **fish trap** (8 sticks, 4 string, a plank) sunk in water and baited with worms catches a fish now and
  then, sometimes a salmon.

### Cauldron and teas

A **cauldron** (5 iron or copper ingots) is filled by tapping it with a water bucket, or by leaving it out
in the rain. Tap it to open it like an oven: put in **glass bottles** (3 glass make 3) and herbs, and fuel
underneath. Every two teas use a level of water.

| Tea | Brewed from | Effect |
| --- | --- | --- |
| Night-Eye Tea | bottle + cornflower | see in the dark for 4 minutes |
| Miner's Tea | bottle + dandelion | dig half as fast again for 3 minutes |
| Fireproof Tea | bottle + poppy + cactus | lava doesn't burn you for 2 minutes |
| Healing Tea | bottle + lavender + daisy, or bottle + 3 berries | heals you quickly |

Active teas show with their time left next to your coordinates. You keep the bottle.

## Farming

### Fruit trees, the cooking pot, greenhouses and scarecrows

- Some trees in the temperate lands are **apple**, **cherry** or **orange** trees. They blossom in spring and
  fruit in summer and autumn: tap a leaf with fruit on it to pick it (apples and oranges are 4 food, cherries 3).
  Fruit leaves sometimes drop a **fruit sapling** to plant your own orchard.
- A **cooking pot** (5 iron, a log; burns fuel like an oven) makes meals that also give you a buff:
  **apple pie** (3 apples, 2 flour, sugar, an egg; warms you through), **cherry pie** (heals you), **fish soup**
  (2 fish, a water bucket; warms you), **truffle soup** (a truffle, 2 glowcaps, a water bucket; see in the dark),
  **berry jam** (6 berries, 2 sugar, a bottle; heals) and **mushroom stew**. At the crafting grid, **fruit salad**
  (one of each fruit) lets you dig faster and **orange juice** (3 oranges, a bottle) lets you run faster.
- A **greenhouse**: crops with glass over them (anywhere above, with nothing but air between) grow as well in
  winter as in spring.
- **Crows** come down by day to eat ripe wheat under the open sky, knocking it back to green shoots. A
  **scarecrow** (3 sticks, 6 wheat, a wool) keeps them off everything within 8 blocks, and they fly off if you come
  near.

### Cocoa and chocolate

**Cocoa trees** grow wild in the warmest green land, where it borders the deserts. Their pods ripen in spring,
summer and autumn (more slowly than orchard fruit) and stay on through winter. Pick them like fruit, or plant a
cocoa sapling (from their leaves) to grow your own.

| Make | From | Where |
| --- | --- | --- |
| 3 Cocoa beans | 1 cocoa pod | anywhere |
| Roasted cocoa beans | cocoa beans | oven |
| Cocoa powder | 2 roasted cocoa beans | mortar |
| 3 Chocolate milk | milk bucket + 2 cocoa powder + 1 sugar + 3 glass bottles | anywhere |
| Hot chocolate | chocolate milk | oven |
| 2 Melted chocolate | 2 cocoa powder + 1 sugar + 1 butter + 2 glass bottles | cooking pot |
| Chocolate mould | 3 tin ingots | crafting table |
| Chocolate cake | 2 chocolate bars + chocolate milk + 2 flour + egg + sugar | crafting table |
| 4 Chocolate cookies | 4 cookies + 1 cocoa powder | anywhere |
| 2 Chocolate cherries | 4 cherries + 1 chocolate bar | anywhere |

- **The chocolate mould.** Set it down and tap it holding melted chocolate to pour it in. It sets in two
  steps of about a minute each: twice as fast somewhere cold (snowy land, winter, or with ice or snow beside
  it) and half as fast beside something hot. Tap it once it's set to knock out 4 chocolate bars.
- **Chocolate bars** give you a short burst of speed. **Hot chocolate** warms you right through (and keeps the
  chill off for longer than tea). **Chocolate cherries** heal you.
- **Chocolate cake** is set down like a block: tap it to eat a slice (4 slices). Each slice fills you up a
  little and heals a heart.

### Pork and chicken

Pigs and chickens are farm animals. Hit a grown one with a sword or an axe to butcher it: a pig gives 2–3 raw
pork, a chicken 1–2 raw chicken and some feathers. Babies and tame animals are safe, and every other animal
is only ever bumped. Raw chicken can give you food poisoning, so cook it first.

| Make | From | Where |
| --- | --- | --- |
| Roast pork (8 food) / roast chicken (7) | raw pork / raw chicken | oven |
| Pork pie (14 food; keeps you full) | 2 raw pork + 2 flour + 1 butter | oven |
| Chicken soup (10 food; heals, cures food poisoning) | raw chicken + carrot + onion + water bucket | cooking pot |
| Pork and beans (12 food; warms you) | raw pork + 3 beans + tomato | cooking pot |

### Dairy and preserving

- **Cream.** Spin a milk bucket in the comb centrifuge for 2 cream. A cream churns into 2 butter.
- **Ice cream and lollies.** The freezer makes **chocolate**, **cherry** and **honey ice cream** (cream with
  sugar and cocoa powder, sugar and 2 cherries, or 2 honey drops) and **ice lollies** (any juice and a stick).
  They cool you down: no heatstroke in the desert while it lasts.
- **Vinegar.** Fruit juice left in an urn sours into vinegar after a day. Make **pickles** (3 onions, beans or
  carrots, a vinegar and a bottle) and **fish and chips** (a fish, 2 potatoes and a vinegar, in the oven).
- **Smoking.** Tap a chimney over a burning fireplace to hang food in it. Fish turns into **smoked fish** in a
  minute, and pork and cheese into **smoked ham** and **smoked cheese** in two.
- **Drying.** A **drying rack** (6 sticks, 2 string) out in the sun dries grapes into **raisins**, fruit and berries
  into **dried fruit**, and pork into **jerky**. It dries twice as fast in the desert, and not at all at night,
  in the rain or under a roof. Raisins, dried fruit, roasted cocoa and a honey drop make 2 **trail mix**, which
  lets you run faster.

### Oven dishes and sweets

Fine crops work in these as well as plain ones.

| Make | From | Where |
| --- | --- | --- |
| Pizza (14 food; keeps you full) | 2 flour + tomato + cheese + herbs | oven |
| Carrot cake (12 food; see in the dark) | 2 carrots + 2 flour + sugar + egg | oven |
| 2 Pumpkin bread (9 food) | pumpkin + 2 flour + sugar | oven |
| Cheesy jacket potato (11 food; warms you) | potato + cheese + butter | oven |
| 2 Melted toffee | 3 sugar + butter + 2 glass bottles | cooking pot |
| 2 Honey syrup | 4 honey drops + 2 glass bottles | cooking pot |
| 3 Candied peel | 2 oranges + 2 sugar | cooking pot |

The chocolate mould takes melted toffee and honey syrup as well as chocolate. They set the same way into 4
**toffees** (a burst of speed) or 4 **honey candies** (heal you a little).

### Coffee, rice and chillies

- **Coffee bushes** grow wild in the warm land by the deserts, where cocoa trees grow. **Chillies** grow wild in
  the desert, and **rice** on temperate river banks and shores.
- Plant coffee cherries or chillies only in that warm land or under glass: anywhere else they won't grow.
  Chillies can go on sand as well as grass and dirt. Rice grows only with water right beside the block it's
  planted on, and can go on sand too.

| Make | From | Where |
| --- | --- | --- |
| Roasted coffee beans | coffee cherries | oven |
| Ground coffee | 2 roasted coffee beans | mortar |
| 3 Coffee (dig faster) | ground coffee + water bucket + 3 glass bottles | cooking pot |
| 2 Mocha (dig faster, for longer) | coffee + chocolate milk | anywhere |
| 2 Rice pudding (9 food; warms you) | 2 rice + milk bucket + sugar | cooking pot |
| Fish and rice (11 food; run faster) | 2 rice + a fish + herbs | cooking pot |
| 2 Hot sauce (warms you for a long time) | 3 chillies + vinegar + 2 glass bottles | cooking pot |
| Chilli con carne (14 food; warms you for a long time) | raw pork + 2 beans + tomato + chilli | cooking pot |

### Treats and the food contest

- **Treats** (chocolate, ice cream, cakes, sweets, mocha, rice pudding and trail mix) sell for 3 coins each at a
  market stall.
- At every festival the village holds a **food contest** as well as its produce show. Tap the bell holding a
  dish: a meal that does something for you, a treat, or one of the festival's favourites. You can enter once a
  day, and it costs you one of the dish.
- The judges like a filling dish, a treat more, and the festival's favourites most of all. First prize pays 16
  coins, second 9 and third 4, and each earns standing in the village.

| Festival | The judges' favourites |
| --- | --- |
| Blossom Fair (spring) | honey candy, candied peel, carrot cake, chocolate cherries, pickles |
| Midsummer Feast | ice creams, ice lollies, pizza, fish and chips |
| Harvest Festival | pumpkin bread, pork pie, roast pork, cheesy jacket potato, trail mix, smoked ham |
| Frost Fair | hot chocolate, mocha, chilli con carne, chicken soup, rice pudding, toffee |

### Crops and crop rotation

- **Carrots** and **potatoes** grow from themselves (village farms have rows of them). Bake a potato in the oven.
- **Pumpkin seeds** (4 from a pumpkin) grow a stem that puts a pumpkin beside it. A pumpkin and a torch make a
  **jack o'lantern**; a pumpkin, sugar and an egg bake a **pumpkin pie**.
- **Grapes** grow on a **trellis** (2 from 6 sticks): plant them at its foot.
- **Crop rotation**: planting the same crop over and over in the same soil tires it, and it grows more slowly
  (down to about a third). Change crops, or leave the soil for six days, and it recovers. Fertiliser freshens it.

### Winery and cheese

- A **wine press** (6 planks, 3 logs, an iron) presses 6 grapes and a bottle into **grape juice**; a **cheese
  press** (the same and a string) presses a milk bucket into **curds**. Neither needs fuel.
- An **oak barrel** (6 planks, an iron) ages what's in it: juice becomes **wine** after a day and **fine wine**
  after three more; curds become **cheese**, and cheese becomes **aged cheese**. Tap a barrel to see how they're
  coming on. Aged things sell for more.

### The distillery

A **distillery** (6 copper ingots, 3 bricks, a glass bottle) is a copper still over a firebox. It burns fuel
like an oven.

| Make | From |
| --- | --- |
| 2 New spirit | 6 wheat or 4 rice + a water bucket + 2 glass bottles (the empty bucket goes in its tray) |
| Rubbing alcohol | 2 new spirit (you get a bottle back) |
| Biofuel bucket | 8 plant matter + an empty bucket |

- **Whisky.** New spirit laid down in an oak barrel becomes **whisky** after two days, and **old whisky** after four
  more. Both warm you through, and old whisky sells for 7 coins at a stall.
- **Rubbing alcohol.** Craft it with a wool into 3 **bandages**. Tap with one in hand to heal 4 hearts and cure
  food poisoning.
- **Biofuel.** Plant matter is seeds, saplings, leaves, sugar cane, cactus, flowers, vegetables, fruit, cocoa
  pods, coffee cherries or sawdust. A biofuel bucket burns six times as long as coal in a stove, an oven or a
  steam engine, and you keep the bucket.

### New crops, cider and berry wine, cellars

- **Onions**, **beans**, **tomatoes** and **herbs** grow from themselves (village farms grow them, and farmers sell
  them). **Beans** never tire the soil: they leave it **rich**, so the next crop grows faster.
- New meals: **vegetable stew** (an onion, carrot, potato and herbs) and **tomato soup** (3 tomatoes, an onion and
  a water bucket) in the cooking pot, and **baked beans** (4 beans, a tomato) in the oven.
- The **wine press** also makes **apple juice** (4 apples) and **berry juice** (8 berries). In an oak barrel
  apple juice becomes **cider** and then **vintage cider**; berry juice becomes **berry wine** and then **fine
  berry wine**.
- A barrel in a **cellar** (no daylight reaching it from any side but below) ages things half as fast again.
  Tap a barrel to see whether it's in one.

### Honey varieties

- Hives and apiaries make honey after the flowers growing thickest around them:
  - **Lavender honey** comes from lavender.
  - **Blossom honey** comes from fruit trees.
  - **Golden honey** comes from dandelions.
  - With none of these, they make plain wildflower honey.
- Brew each in the cauldron with its flower (an apple or cherries for blossom honey). Lavender tea keeps you fed
  for longer, blossom tea makes you swift, and golden tea heals.

### Bee breeding

Wild hives hold colonies you can catch and breed into new kinds of bee.

- **Catching bees.** A **bee scoop** (3 sticks, 3 wool) takes the colony from a wild hive that has some honey in
  it: a **princess**, one or two **drones** and some honeycomb. The kind depends on the land: **woodland** or
  **meadow** bees in the green lands, **frost** bees in the tundra, **dune** bees in the desert. The hive is left
  empty, and new bees move in again in time.
- **The bee house** (6 planks, 2 honeycomb, an iron ingot) takes a princess, a drone and up to two **frames**.
  The princess and drone become a **queen**, who works for a number of spells (about 30 seconds each), filling
  the trays with combs. When her life is over she leaves a new princess and some drones. Each takes after
  one parent or the other, so a princess and drone of the same kind breed true.
- **Mutations.** Some pairs of different kinds now and then breed a new kind instead. Tooltips on a bee show
  what it needs, and the new kind's tooltip names its parents:

  | Parents | New kind |
  | --- | --- |
  | Woodland + Meadow | Common (makes more honeycomb, works faster) |
  | Common + Meadow | Garden (floral combs) |
  | Common + Woodland | Orchard (blossom combs; needs fruit trees) |
  | Frost + Dune | Hardy (needs no flowers, works in the rain) |
  | Common + Garden | Diligent (fast and productive) |
  | Hardy + Diligent | Rocky (mineral combs; works only underground) |
  | Dune + Hardy | Ember (ember combs; needs lava nearby) |
  | Diligent + Orchard | Royal (royal combs) |
  | Garden + Rocky | Glow (glow combs; works at night or in the dark, near glowcaps) |
  | Rocky + Frost | Crystal (crystal combs; underground) |
  | Royal + Rocky | Gilded (gilded combs) |
  | Crystal + Gilded | Starry (starry combs; only at night under the open sky) |

- **What bees need.** A queen stops work if her place doesn't suit her: the wrong climate (frost bees want the
  tundra or winter, dune and ember bees the desert or summer), the wrong time of day, rain falling on the house,
  or none of her flowers within 5 blocks. Most kinds work half as fast in winter. The house's panel says why
  she's idle. Full trays stop her too, so empty them, or put a hopper under the house.
- **Frames** make each spell yield more combs, and wear out: a **wooden frame** (4 sticks, a string; makes 2) adds
  half again, a **waxed frame** (a wooden frame and 2 beeswax) doubles it, and a **proven frame** (a waxed frame
  and 2 propolis) doubles it and lasts much longer.
- **The comb centrifuge** (4 iron, 3 planks, a small wooden gear and a bucket) is turned by a shaft and spins combs
  into honey drops and beeswax, with by-products: ice, sand and **propolis**, **pollen**, dirty iron, copper and
  tin dust, sulphur and coal dust, **royal jelly**, glow shells, crystal shards, dirty gold and silver dust,
  and, now and then, meteoric iron. The electric centrifuge spins combs too.
- **Honey products.** 4 honey drops and a bottle make a bottle of honey. 2 pollen make fertiliser. An apple and 2
  drops make a **honeyed apple**, which makes you swift for a while. The oven bakes a **honey cake** (3 flour,
  4 drops, an egg), and royal jelly is a filling, healing food. 6 drops and a bottle in the wine press make
  **honey must**, which ages in a barrel into **mead** (warms you) and then **fine mead** (heals you).

Example worlds to import from the Worlds screen (tap **Import** on a slot and pick the file):
- `worlds/minicraft-world-v31-showcase.json`: every kind of bee, comb and honey product.
- `worlds/minicraft-world-v31-farm.json`: crops at every growth stage, a farm controller, a scarecrow, an apple
  tree, the cooking pot and oven, the wine and cheese presses, and a barrel ageing wine and cheese.
- `worlds/minicraft-world-v31-logistics.json`: a stock chest with an extractor, a pipe line with a power junction
  on a solar panel, a sink chest taking the stock, an auto-crafter with a crafting pipe, and a sensor.

### Fine crops, shows and special trades

- A ripe crop sometimes comes up **fine**: more often in soil that beans have fed or under glass, less often in
  tired soil, and never in worn-out soil. Fine crops are better eating and sell well at a stall. Craft one back
  into the ordinary kind whenever you like. New achievement: **Prize Grower**.
- On a festival day, tap a village's bell holding fine produce to enter its **show**. Show three for first prize.
- **Friends** of a village are offered a special trade by each villager, and its **Heroes** a second one:
  - farmers: fertiliser and saddlebags
  - smiths: speed and yield upgrades
  - fishers: worms and treasure maps
  - clerics: golden tea and pearls

### Farm machines

- A **tree feller**, driven by a shaft, cuts down the tree in front of it and passes the logs (and a sapling or
  two) to whatever is behind it.
- A **planter** plants a sapling put into it on the grass or dirt in front of it, whenever there's room.
- A **block breaker** breaks the block in front of it each time its signal comes on, passing what it gives
  behind it. A **block placer** puts a block from the chest behind it into the space in front of it.
- An **animal station** shears alpacas, plucks ducks and milks yaks (into empty buckets put into it) within 5
  blocks, passing what it gets out of its back. Wheat put into it is fed to the animals, so coats and
  feathers grow back twice as fast.
- A **fishing net** set in water catches a fish every minute or so; a hopper underneath takes them out.

## Mining and metals

### Ores and metals

Ores sit in small veins in the stone; the deeper you dig, the rarer and more valuable they get.
Without a good enough pickaxe an ore breaks slowly and drops nothing. The heights below are for classic worlds.
In a tall world the layers are spread over the deeper rock: up to sea level, a height here is about 2⅓ times as
high (gold, 1–16 here, is found from about 2 up to 37), and above 24 it's 32 higher.

| Ore | Found at (Y) | Pickaxe needed | Smelts into |
| --- | --- | --- | --- |
| Bauxite | 16–56 | stone | aluminium ingot |
| Copper ore | 8–50 | stone | copper ingot |
| Tin ore | 6–40 | stone | tin ingot |
| Zinc ore | 6–40 | stone | zinc ingot |
| Lead ore | 4–34 | stone | lead ingot |
| Sulphur ore | 2–26 | stone | crush it for 2 sulphur (it can't be smelted) |
| Iron ore | 4–44 | copper-class | iron ingot |
| Silver ore | 2–22 | iron-class | silver ingot |
| Gold ore | 1–16 | iron-class | gold ingot |
| Tungsten ore | 1–9 (deep) | stainless steel | tungsten ingot (blast smelter or hotter) |
| Nickel ore | 4–36 | copper-class | nickel ingot |
| Uranium ore | 1–14 (deep) | stainless steel | uranium ingot (for fuel rods; blast smelter or hotter) |

Alloys, made in the smelter (coal or charcoal here is an ingredient, not the fuel):

| Alloy | From |
| --- | --- |
| 4 Bronze ingots | 3 copper + 1 tin |
| 4 Aluminium bronze ingots | 1 aluminium + 3 copper |
| 2 Electrum ingots | 1 silver + 1 gold |
| 4 Cupronickel ingots | 3 copper + 1 nickel |
| 1 Steel ingot | 1 iron + 1 coal or charcoal (blast smelter or hotter) |
| 2 Stainless steel ingots | 1 zinc + 1 iron + 1 coal or charcoal (blast smelter or hotter) |

Metal tools are made at a crafting table like stone ones: pickaxe or axe = 3 ingots + 2 sticks,
shovel = 1 ingot + 2 sticks. Their recipes show up once you carry that metal.

| Tier | Materials | Mines |
| --- | --- | --- |
| Wood | planks | stone, coal |
| Stone | cobblestone | + copper, tin, zinc, bauxite, lead, sulphur |
| Copper-class | copper, tin, zinc, aluminium (a little better than stone); bronze, aluminium bronze (better still) | + iron |
| Iron-class | iron; steel (better) | + silver, gold |
| Stainless steel | stainless steel | + tungsten |
| Tungsten | tungsten (the fastest) | anything |

Better tools also dig faster and hit night creatures harder.

### Oven and smelter

Tap one to open it, then move ingredients and fuel in from your inventory (tap a slot, then another).
While it has fuel and ingredients it keeps cooking, a batch at a time; tap the result to collect it.
Each piece of fuel cooks a set number of items (an oven batch counts as one): log or planks 1, stick ½,
coal or charcoal 10, slime fuel 40, lava bucket 100 (their empty buckets are left in the fuel slot). Fuel is only used while
something is cooking, so whatever's left of a piece waits for the next job.

| Station | Makes |
| --- | --- |
| Oven (6 cobblestone + 2 sand) | bread, cookies, cake, baked fish (see Food above), clay ball → brick, buffalo hide → leather |
| Smelter (8 cobblestone) | cobblestone → stone, sand → glass (flint dust + sand → 2 glass), log → charcoal, ores and ore dust → ingots, alloys (see above; not steel, stainless steel, tungsten or uranium, which need more heat), clay ball → brick, fire clay → fire brick |
| Blast smelter (smelter + 8 fire bricks) | everything the smelter does, twice as fast on the same fuel, and hot enough for steel, stainless steel, tungsten and uranium |
| Rock crusher | see **Water power and the rock crusher** below; no fuel, it's driven by a water wheel |
| Millstone, saw, trip hammer | see **More machines** below |

Bellows turned by a shaft and blowing into an oven, smelter or blast smelter make it work 1.5x as fast.
 The hunger bar holds 20 points (ten loaves).

### Gravel, flint and clay

**Gravel** lies in patches on lake and sea beds and in pockets in the rock; **clay** lies in the shallows.
Both need a shovel. Gravel sometimes drops **flint** instead (about 1 in 10), and clay breaks into 4
**clay balls**.

| Recipe | Where | Makes |
| --- | --- | --- |
| 3 gravel | 🎒 | 1 flint |
| 1 flint + 1 stick + 1 feather | crafting table | 4 arrows |
| 4 clay balls | 🎒 | 1 clay block |
| 1 clay ball | oven or smelter | 1 brick |
| 4 bricks | crafting table | 1 bricks block |
| 2 clay dust + 2 flint dust | 🎒 | 4 fire clay |
| 1 fire clay | smelter | 1 fire brick |
| 4 fire bricks | crafting table | 1 fire bricks block |
| 1 smelter + 8 fire bricks | crafting table | 1 blast smelter |
| 4 clay dust + 1 water bucket | 🎒 | 4 clay balls (and the bucket back) |

Flint dust and clay dust come from the rock crusher (below).

### Gunpowder and blasting

**Saltpetre** crusts the stone where caves (and cliffs) open up: mine it with a stone pickaxe. The rock
crusher also gets a little out of desert sandstone.

| Make | From | Where |
| --- | --- | --- |
| 4 Gunpowder | 2 saltpetre + 1 sulphur + 1 coal or charcoal, with the mortar | anywhere |
| 2 Blasting charges | 4 gunpowder + 1 clay ball + 1 wheat string | crafting table |

Place a charge and tap it to light the fuse: 3 seconds later it blows a round hole about 5 blocks across.
Three quarters of what it breaks comes to you (as if dug with an iron pickaxe) if you're within 24 blocks.
Charges in the blast go off too. Chests, machines, furniture, obsidian and bedrock are blast-proof. Stand
well back: the blast hurts anyone within about 5 blocks.

### The carpenter and crates

A **carpenter** (4 planks, 2 logs, 2 iron, a gear) is turned by a shaft, like the other machines.
- It makes 2 empty **crates** from 4 planks and 2 sticks.
- It packs 9 of a thing and an empty crate into a **crated** item ("Crated Cobblestone", "Crated Wheat", ...).
  Crated items stack to 64, so one slot holds 9 stacks.
- Put a crated item in to unpack it: you get the 9 back, and the empty crate goes in its tray.
- You can also unpack a crated item by hand at the crafting grid, but the crate breaks.
- Most bulk things can be crated: stone, dirt, sand and gravel, logs and planks, ores, ingots and dusts, coal, crops,
  fruit, flour and sugar, sticks, string, wool and so on. A hopper or a logistics pipe can feed a carpenter, so
  it can pack a farm's harvest as it comes in.

### Rubber and polymers

- **Tree taps** (3 planks, an iron ingot): put one against a tree trunk and latex slowly drips into it (it
  fills faster in good growing weather). Tap it to collect up to 4 latex.
- **The oven** cures 2 latex into a piece of **rubber**, and renders a piece of leather into **hide glue**.
- **The polymer press** (4 iron, 2 stone, a gear, 2 planks) is turned by a shaft, like the other machines. It
  moulds 4 sawdust and a hide glue into 2 **polymer pellets**, and presses 2 pellets into a **polymer sheet**.

| Make | From | Where |
| --- | --- | --- |
| 4 Insulated wire | 4 electrum wire + 1 rubber | crafting table |
| 4 Polymer blocks (10 colours) | 2 polymer sheets + 1 dye | anywhere |
| 2 Lumen panels | 2 polymer sheets + 1 glow shell | anywhere |
| Bounce pad | 4 rubber + 1 plank | crafting table |
| Padded boots | 3 rubber + 2 leather | crafting table |
| Polymer pickaxe, axe, shovel, sword | 3 / 3 / 1 / 2 polymer sheets + sticks | crafting table |
| Polymer boat | 5 polymer sheets + 2 sticks | crafting table |
| Demolition charge | 2 blasting charges + 1 polymer sheet + 1 copper ingot | crafting table |
| Detonator | 2 polymer sheets + 2 insulated wire + 1 copper ingot + 1 rubber | crafting table |

- **Insulated wire** works just like electrum wire, but carries twice the power. Every network of wires
  has a limit set by its weakest wire: electrum wire and cupronickel cable carry 48 units (a full four-rod
  reactor), insulated wire 96. If the machines on a network want more than its wires carry, they all slow
  down to share what gets through, and a power meter tells you so. One plain wire in an insulated run is
  enough to hold the whole network back.
- **Lumen panels** are clear and glow brightly. **Polymer blocks** are smooth, plain colour for building.
- **Bounce pads** throw you back up when you land on them, about three quarters as high as you fell. Hold jump
  to bounce higher, or sneak to stop. They never hurt.
- **Padded boots** take all the harm out of falls.
- **Polymer tools** dig as well as copper or bronze and are quicker than iron, but wear out sooner (350 uses).
  Mend them with polymer sheets.
- **The polymer boat** is half as fast again as a wooden one.
- **Demolition charges** have no fuse. Tap them with a **detonator** to link them (up to 16; a red light
  shows a charge is armed; tap again to unlink), go well away, and use the detonator anywhere else to set
  them all off one after another. Each blows a hole about 7 blocks across, and what it breaks comes to you if
  you're within 24 blocks. The detonator reaches 96 blocks.

### Lead, gold, silver, electrum and tungsten

| Make | Recipe (crafting table) | Use |
| --- | --- | --- |
| 4 Lead sinkers | 1 lead ingot | add one to a fishing rod (anywhere) for a **weighted rod**: fish bite twice as often |
| Lead bucket | 3 lead ingots | scoops up lava. A lava bucket burns for 100 in a smelter and gives the bucket back |
| Gold clock | 4 gold ingots + 1 glass | carried anywhere, the time shows next to your coordinates |
| Compass | 2 iron + 2 copper ingots + 1 glass | carried anywhere, shows which way you face and how far home is |
| 4 Silver arrows | 4 arrows + 1 silver ingot | twice the damage to night creatures; the bow uses them first |
| Mirror lamp | 1 lamp + 2 electrum ingots | burns slime fuel like a lamp, but lights a much wider area |
| Tungsten drill bit | 2 tungsten ingots + 1 steel ingot | for the drill |

### Ore washing, trace metals and slag

- Crushers, pulverizers and the jackhammer now give **dirty dust**. Smelt it as it is (4 dirty dust make 3
  ingots, with some slag), or clean it first in an **ore washer** (3 iron, 4 planks, a bucket and a gear, at a
  table). The washer needs turning power and water touching it on some side. Each dirty dust washes into a
  clean dust, sometimes with one more beside it, and some **sludge** (4 sludge make a clay block).
- **Trace metals**: ores carry a little of another metal. Washing iron sometimes gives nickel dust, copper gives
  gold, tin gives zinc, lead gives silver, bauxite gives iron, and so on. The recipe list shows each chance. New
  achievement: **Hidden Riches**.
- What a washer, sieve or smelter makes on the side goes into **by-product slots** to the right of the output.
  Tap one to collect it, or put a hopper underneath.
- Smelting ore sometimes leaves **slag**. 2 slag crush into fertiliser, and 4 slag with a clay ball make 4
  **slag bricks**.
- A **sieve** (4 planks, 4 sticks, 4 string) needs no power. It sifts gravel into sand with flint and now and
  then some dirty ore dust. It sifts dirt for **worms**, seeds, flint and saplings.

### Charcoal piles and cobble generators

- Stack logs, cover them all over with dirt, sand, gravel or stone, and light one log through a gap with a
  torch. A sealed pile smoulders into **charcoal heaps** (2 charcoal each). If air gets in while it burns, it
  flares up. New achievement: **Charcoal Burner**.
- Flowing water that touches lava now makes **cobblestone**, so a cobble generator works.

## Tools, weapons and armour

### Tools and gear

- The **chainsaw** (3 stainless steel, a battery, 2 electrum wire, 2 iron) cuts like the best axe and fells whole
  trees, using 3 charge a log, and gives you **sawdust** as well as the logs.
- 4 sawdust and a water bucket make 4 **paper** (you keep the bucket); 6 paper and a buffalo hide make a **book**,
  which opens the guide.
- **Backpacks** hold things you carry: a backpack (6 leather, 2 string) has 9 slots, an iron-framed one (8 leather,
  4 iron, 2 string) 18, and a stainless steel one (8 leather, 4 stainless steel, 2 hides) 27. Tap with one in hand to
  open it. A backpack can't go in a backpack.
- The **spanner** (3 steel): tap a machine with it to turn it to face the next way; hold it on a machine to pick it
  up with everything in it (and its charge), ready to put down somewhere else just as it was.
- The **grappling hook** (3 iron, 8 string): tap with it in hand to shoot it at a block up to 24 away, and it pulls
  you there and holds you. Jump to climb up onto the block, sneak or tap again to let go.

### Weapons and armour

Swords are 2 of the material + 1 stick: wooden (5 damage), stone (7), and every metal (8 plus the metal's
bonus, up to 13 for tungsten). They swing faster than other tools.

Armour comes in four pieces. Each point of armour takes 4% off the damage creatures (and blasts) do,
up to 80%. **Leather** is buffalo hide (tap a buffalo now and then) cured in the oven. **Plates** are
2 ingots at a crafting table, or 1 ingot in the trip hammer.

| Piece | Leather | Metal | Points: leather / bronze / iron / steel / stainless |
| --- | --- | --- | --- |
| Helmet | 5 leather | 3 plates + 1 wool | 1 / 2 / 2 / 3 / 3 |
| Chestplate | 8 leather | 5 plates + 2 wool | 3 / 4 / 6 / 7 / 8 |
| Leggings | 7 leather | 4 plates + 2 wool | 2 / 3 / 5 / 6 / 6 |
| Boots | 4 leather | 2 plates + 1 wool | 1 / 1 / 2 / 3 / 3 |

### Shields

| Make | Recipe (crafting table) |
| --- | --- |
| Wooden shield | 6 planks + 1 iron ingot (or 2 leather) |
| Iron shield | 4 iron plates + 1 leather |

Wear a shield in the fifth armour slot. It stops any hit or thorn that comes from in front of you, and
wears by how hard the hit was.

### Wear and repair

Tools, swords, armour and shields wear a little with each use (each block dug with the right tool, each
hit, each blow taken), shown by a bar on their slot. A worn-out one breaks. Wooden things last about
60 uses, stone 130, and metals more and more up to tungsten (1,500). Tap an **anvil** (5 iron ingots +
2 iron plates) holding a worn thing to mend half its wear with one piece of what it's made of: planks,
cobblestone, the metal's ingot, or leather. Wear can be turned off in the ☰ menu.

## Furniture, building and home

### Furniture (all at a crafting table)

| Make | From |
| --- | --- |
| Bed | 3 wool + 3 planks |
| Wooden Table | 3 planks + 4 sticks |
| Chair | 2 planks + 3 sticks |
| Shelf | 5 planks |
| Lamp | 1 glass + 2 cobblestone |
| 3 Carpets | 2 wool |
| Curtain | 2 wool + 1 stick |
| Door | 4 planks |
| Record Player | 4 planks + 1 iron ingot + 1 copper ingot |
| Armour Stand | 6 sticks + 2 planks |

Chairs face you when you place them; doors take two blocks. Beds are two blocks long: the foot goes
where you tap and the head (with the pillow) extends away from you. Tap a bed in the evening or at
night to sleep until morning (not while a creature is lurking nearby); any tap sets it as your respawn point.

Tap a crafting table or butter churn to open crafting there.

A **record player** plays music: tap it to put on a record (Morning Fields, Night Sky, Deep Caves, Under the
Waves, Village Square, Festival Day and First Snow, one tap each) and once more past the last to stop it. While
it plays, its music goes on and on (even with the Music slider at 0), loudest close by and fading out about 24
blocks away. In multiplayer everyone nearby hears it.

An **armour stand** faces you when you place it and needs room above it. Tap it to swap all your armour (and
your shield) with what it holds: hang a set up, put on another, and swap back whenever you like. Wear and
enchantments stay with each piece. Break the stand and its armour drops.

A **mirror** (2 glass and a silver ingot make 2) hangs flat on the side of a block. Mirrors hung side by side in
the same wall join into one big mirror. With **Live mirrors** on (☰ → Graphics) a mirror shows the world in
front of it, you included (in first person too). With it off, a mirror shows a plain silvery sheen.

A **security camera** (2 iron ingots, glass and a copper ingot) hangs on the side of a block or stands on top of
one. On a wall it looks straight out; standing on a block, it looks the way you were looking when you put it
down. Tap it to tilt it down a step (straight ahead, down, well down, then back).

A **monitor** (2 iron ingots, 2 glass and a copper ingot) is a full block whose screen faces you. Tap it to
watch the nearest camera; tap again for the next nearest, and so on, then off after the last. A toast says
which camera it's on and how far away. Monitors side by side or stacked in the same wall join into one big
screen showing one wide picture, so a wall of them makes a control room for a whole factory. Any monitor in
the screen tunes all of it. A camera that's broken, or too far away to be loaded, shows **NO SIGNAL**.
Cameras need no power. Screens you can see are redrawn in turn, one each frame, at a low resolution. In
multiplayer everyone sees what each monitor is tuned to.

### Storage, ladders and signs

| Make | Recipe (crafting table) |
| --- | --- |
| Chest (18 slots) | 8 planks |
| Iron-banded chest (36 slots) | 2 chests + 2 iron plates |
| 3 Ladders | 7 sticks |
| 4 Scaffolding | 6 sticks + 1 wheat string |
| 3 Signs | 6 planks + 1 stick |

A chest's panel has buttons to put your whole backpack in (not the hotbar) or take everything out.
Ladders hang on the side of a block. Tap a ladder with more ladders, or scaffolding with more scaffolding,
to build the column higher. Breaking a scaffold brings down the whole tower above it. You don't take fall
damage while climbing. Signs go on a wall or on top of a block; tap one to rewrite it.

### Building

| Make | Recipe (crafting table) |
| --- | --- |
| 6 Slabs | 3 planks, cobblestone, stone, stone bricks, bricks or sandstone |
| 4 Stairs | 6 of the same |
| 3 Fences | 4 planks + 2 sticks |
| Fence gate | 2 planks + 4 sticks |
| 16 Glass panes | 6 glass |
| 2 Trapdoors | 6 planks |
| 4 Mossy stone bricks | 4 stone bricks + 2 leaves |

A slab goes in the top or bottom half of a space, depending on where you tap; put a second slab of the
same kind on it to make the full block. Stairs climb away from you, and you walk up stairs and slabs
without jumping. Fences and glass panes join up to each other and to blocks beside them. Fences stand
too tall to jump over, and animals won't cross them, so they make good pens. Gates and trapdoors open
and shut when you tap them. A trapdoor shut over a hole is a floor you can walk on.

### Flowers and colour

Meadows of **poppies**, **dandelions**, **cornflowers**, **lavender** and **daisies** grow in temperate land. Grind
them with the mortar for red, yellow, blue, purple and white **dye**. Coal or charcoal makes black, and
cactus (or 4 leaves) makes green. Mix red + yellow for orange, red + white for pink, and blue + green for cyan.

| Make | From |
| --- | --- |
| 4 Dyed wool | 4 wool + 1 dye |
| 3 Dyed carpets | 2 dyed wool (crafting table) |
| 4 Stained glass | 4 glass + 1 dye |
| 4 Painted planks | 4 planks + 1 dye |

Or tap a placed block of wool, carpet, glass or planks holding a dye to colour it where it stands. Tap
a sign with a dye to colour its writing.

### Walls, pillars, doors, lights and paintings

**Walls** (in six stones) join up with each other, with gates and with solid blocks beside them; **pillars** come in stone and sandstone; and
**stairs** placed beside each other turn inside and outside corners. Dye a **door** or make **stained glass
panes** in any of the ten colours. Light rooms with an iron **lantern** (it hangs when placed under a block),
a gold **chandelier**, or **glow lamps** (crystal shards, stained glass and a torch) that cast light in their
own colour. Hang a **painting** on a wall: it picks the biggest of eight pictures that fits the space.

Light that shines through **stained glass** (blocks or panes) takes on its colour. A torch behind red glass
lights the room beyond it red, and a lamp boxed in blue glass gives blue light. With **Sun shadows** on,
sunlight through a stained-glass window or roof throws patches of its colours across the floor and walls.
The glass's leading (its dark edge) still casts a thin shadow.

### Metal blocks

Every metal that comes as ingots also packs into a solid **block of** that metal: 9 ingots at a crafting
table make one (iron, copper, tin, lead, zinc, aluminium, silver, gold, tungsten, bronze, electrum,
stainless steel, steel, aluminium bronze, nickel, cupronickel, uranium, invar and starsteel). Build with
them (they catch the sun like polished metal), or use them to store a lot of a metal in one slot: a block
breaks back down into 9 ingots anywhere, no table needed. A metal's blocks show in the recipe list once
you have some of that metal.

### Building and decorating

- **Sit** on a chair: tap it with an empty hand (or anything that isn't a block). Move or jump to stand up.
- A **shelf** or a **wooden table** shows an item on top: tap it holding the item to put it there, and tap with an
  empty hand to take it back. Breaking it drops what was on it.
- **Flower pots** (3 bricks): tap one with a flower, a sapling, a glowcap or a cactus to plant it; tap again with
  an empty hand to take it out.
- **Hanging baskets** (a flower pot, 2 string, an iron, 4 leaves) hang under a ceiling; **window boxes** (3 planks,
  dirt, 3 flowers) go on the side of a wall.
- **Iron bars** (16 from 6 iron) join up like glass panes.

### Home comforts

- A **fireplace** (5 bricks, 2 cobblestone, an iron): tap it with logs, planks, sticks or coal to light it. It
  lights and warms the room (you thaw out fast beside it). Build **chimney** blocks (2 from 3 bricks) straight up
  from it for the smoke, or the room fills with it.
- **Pin a recipe** (📌 beside it) to keep it on screen with how many of each thing you have and still need; it
  goes green when you've got everything. Up to three.
- The **mortar and pestle** now wears with use: each thing ground in it counts, and it breaks after 96 (the most
  worn one you carry is used first). Mend it at an anvil with cobblestone.
- **Auto-refill**: when the stack in your hand runs out, or a tool breaks, the next one of the same thing moves
  in from your backpack. Turn it off under ☰ if you'd rather not.

### Bookshelves, the journal and compost

- A **bookshelf** (6 planks, 3 books) near an enchanting altar (within 2 blocks, at the altar's level or one up)
  makes enchanting cheaper: one crystal shard less for every 5 shelves, down to half. Shelves also unlock three
  new enchantments: **Lucky** (4 shelves; a pickaxe gets an extra ore 1 time in 3), **Mending** (8; a tool or armour
  slowly mends itself while you carry it) and **Feather Fall** (12; boots that halve fall damage).
- A **journal** (a book, a feather, coal dust): tap with it in hand to write in it. "Note where I am" adds your
  position. What you write is kept with that journal.
- A **compost bin** (7 planks) rots sawdust, seeds, saplings, wheat, sugar cane and berries into **fertiliser**
  with no fuel or power. Tap a sapling or a crop with fertiliser to make it grow a stage (or a sapling into a tree).

### Kiln, terracotta and pottery

- A **kiln** (5 clay bricks, an iron, at a table) is fired with fuel like a furnace. It bakes clay blocks into
  **terracotta**, clay balls into bricks, an **unfired urn** (6 clay balls) into an **urn** (a 6-slot store), and
  coloured terracotta (4 terracotta and a dye) into shiny **glazed tiles**.
- **Roof tiles** (4 from 4 terracotta) for warm red roofs.

## Water power and machines

### Water power and the rock crusher

**Flowing water.** Fill a wooden bucket from still water (the sea refills behind it) and tap a block to
pour it out. Poured above sea level, it's a source: it falls straight down over edges, and on a floor
spreads out up to 15 blocks, a sixteenth of a block lower for each block it runs. Take the source back up with a bucket and the flow
drains away. Water at or below sea level just fills the hole, as before.

**Parts** (all at a crafting table):

| Part | Recipe |
| --- | --- |
| Water wheel | 8 planks + 4 sticks |
| Shaft (×4) | 2 planks / 2 stone / 2 stainless steel ingots |
| Small gear | 1 shaft + 4 planks / stone / stainless steel ingots (same material) |
| Large gear | 1 small gear + 4 more of the same material |
| Rock crusher | 3 bronze ingots + 4 cobblestone + 1 wooden large gear + 1 wooden small gear |

**Placing.** A part's axle points out of the face you tap. Tap the side of another part and the new one
lines up with it instead, so gears sit side by side; sneak while placing to keep the tapped face's axle
(for a gear at a corner). A water wheel's axle is always level.

**How they connect:**
- Shafts, gears and wheels join end to end along their axles.
- Two small gears side by side (on parallel axles) mesh, at the same speed.
- A large gear meshes with a small gear set **one block diagonally** from it across the axle. The small
  gear turns **twice as fast** as the large one; drive the small one and the large one turns at half speed.
- **Corners:** two small gears side by side with their axles at right angles mesh too, at the same speed,
  so rotation can turn a corner without a gearbox.
- Two large gears on parallel axles mesh with **one empty block** between them, at the same speed.
- Gears that only touch end to end (axle to axle) don't mesh. Look at a lone gear to see these rules.
- A shaft, gear or wheel whose axle points into a face of the rock crusher drives it.

**Power.** A water wheel turns at 1x while flowing (not still) water touches it above, below or at the
sides of its rim, and gives 8 power. The crusher takes 4 power for each 1x of speed. So:

| Setup | Crusher speed | Time per ore |
| --- | --- | --- |
| 1 wheel, no gearing (or 2 crushers at 1x) | 1x | 8 s |
| 1 wheel, geared up once | 2x | 4 s |
| 2 wheels, geared up twice | 4x | 2 s |
| 4 wheels, geared up three times | 8x | 1 s |

One network can drive several crushers if there's enough power. Wheels in one network must turn at the
same speed relative to each other.

**Materials.** Each shaft and gear can carry a limited load: wooden 16, stone 64, stainless steel 256.
The weakest part sets the limit for its whole network. Too much load (more than the wheels give, or more
than the weakest part can carry) and the whole network stops. The crusher's panel says why.

**What it crushes** (times at 1x):

| Input | Output |
| --- | --- |
| Any metal ore | 2 ore dust (12 s for tungsten), each of which smelts into 1 ingot |
| Sulphur ore | 2 sulphur |
| Cobblestone | 1 gravel |
| Gravel | 1 sand |
| Flint | 2 flint dust |
| Brick | 2 clay dust |
| 2 sandstone | 1 saltpetre (6 s) |

### More machines

Machines are driven like the crusher, by a shaft, gear or wheel whose axle points into any face. Each
one adds a load for each 1x of its speed. Tap one (with nothing in your hand, or a tool) to see how
it's running.

| Machine | Recipe (crafting table) | Load | What it does |
| --- | --- | --- | --- |
| Millstone | 4 stone + 1 stone small gear | 2 | wheat → flour (3 s), sugar cane → 2 sugar, coal or charcoal → 2 coal dust |
| Mechanical saw | 1 iron plate + 3 planks + 1 wooden small gear | 3 | log → 6 planks (3 s), plank → 3 sticks (2 s) |
| Trip hammer | 3 iron ingots + 3 logs + 1 wooden large gear | 4 | ingot → plate (6 s; bronze, iron, steel, stainless, copper), tungsten ingot → 4 filaments (10 s) |
| Bellows | 4 planks + 2 leather + 1 wooden shaft | 2 | the oven or smelter it blows into works 1.5x as fast |
| Pump | 4 lead ingots + 1 stone small gear + 1 lead pipe | 6 | beside still water, sends it through lead pipes; each spout joined to them pours a water source below it (stop the pump and the water goes back) |
| Drill | 1 tungsten drill bit + 3 steel ingots + 1 stone small gear | 6 | digs out the first block in front of it (or below, if placed looking down), up to 32 blocks away, and passes what it digs into whatever is behind it |
| Filament lamp | 1 glass + 1 tungsten filament + 2 copper ingots | 1 | glows brighter than any lamp while it's turning, with no fuel |
| Conveyor belt (×6) | 3 leather + 2 wooden shafts | ½ each | carries things along to what its end points at; a line of belts runs off one drive |

Lead pipes (1 lead ingot → 4) join up whichever way they touch; a spout is 2 pipes. A **hopper**
(3 iron plates + 1 chest) needs no power. It takes things one at a time out of the chest above it, or the
output of the machine above it, and passes them on to the chest, machine, belt or hopper it points at.
Pointing down into a machine, it fills the ingredients; from the side, it fills the fuel. Drills and
belts hand things on the same way.

A **windmill** (4 wool + 6 planks + 4 sticks) is a power source like a water wheel. It needs the eight
cells around its hub clear. It gives 1 power at sea level, a point more for every 5 blocks higher, up to 6.

### More power

- A **drive belt** links two shafts or gears on parallel axles up to 8 blocks apart: hold it, tap one, then
  the other. They turn together at the same speed.
- A **flywheel** joins up like a shaft. While the network has power to spare it spins up, and when the
  power drops (a steam engine runs out, say) it keeps the machines going for a while.
- A **tachometer** is driven like a machine but takes no load. Tap it to see the speed and load; it gives a
  signal while its network is stopped or overloaded.
- A **gear shift** joins like a shaft, but while it gets a signal its + end turns twice as fast as the other.

### Observers, gauges, harvesters, steam and switch rails

These build on the machines you already have:

- An **observer** watches the block in front of it and gives a short pulse of signal when that block changes.
  A **storage gauge** reads the chest, machine or cauldron in front of it and gives a steady signal while it
  holds anything (tap it to make it signal only when full). Both work doors, clutches, powered rails and
  switch rails like any other switch.
- A **harvester**, driven by a shaft like the drill, reaps ripe wheat, berries and sugar cane in the 5 × 5 patch
  in front of it, replants them and passes the harvest to whatever is behind it.
- A **steam engine** burns coal (or any fuel), fed by hand or by a hopper, and drives every shaft or gear
  pointing into it with more power than a water wheel. It needs water beside it (a cauldron of water will do).
- **Pumps** set beside lava pump lava through lead pipes, and a spout over a cauldron fills it with water.
- A **switch rail** joins a branch line to a straight one. It runs straight until it gets a signal, then sends
  carts onto the branch. Powered rails that aren't turning still brake carts, so they make station stops.

### Machine upgrades and quarry filters

- **Speed** (steel, electrum and a gear), **efficiency** (cupronickel and fire bricks) and **yield** (stainless
  steel, silver and gold) upgrades: tap a machine with one to fit it, up to two of each.
  - Speed makes it work half as fast again.
  - Efficiency makes a furnace, oven or kiln burn a third less fuel.
  - Yield sometimes gives one more from a crusher, pulverizer, washer, sieve, millstone or saw.
  - The machine's panel lists what's fitted, and a spanner keeps the upgrades in it. New achievement: **Souped Up**.
- Hang **item frames** on a quarry showing the things you want, and it keeps only those.

## Electricity and reactors

### Electricity

- A **generator** (4 iron, 4 copper, 2 electrum wire) makes electricity while a shaft or gear turns it: 4 power
  for each 1x it turns at, taking that much load from the shaft.
- **Electrum wire** (8 from an electrum ingot) lies on top of blocks like copper wire and carries electricity to
  every electric machine it touches. Electric machines set right beside each other join up too. It also carries
  signals, and joins up with copper wire.
- An **electric lamp** (iron, bronze or copper, glass and electrum) is brighter than a filament lamp, and uses 1 power.
- The **electric pulverizer** (4 stainless steel, electrum, flint, a lead pipe and a chest) crushes everything the
  rock crusher does, twice as fast, and gets half as much again: 3 dust from an ore, and a 1 in 4 chance of one
  more. It uses 6 power while it's working.
- A **battery** is 8 lead and a slime bucket (you keep the bucket). It comes flat: a **battery charger** (3 iron,
  2 copper, 4 electrum wire) fills one, or anything that runs on one, using 4 power while it charges.
- When the generators make less than the machines want, everything runs on the share there is: pulverizers and
  chargers slow down, and lamps go out below half. Tap a generator, lamp or wire to see how the network is doing.
- Hoppers, belts, elevators, ejectors, collectors and carts pass things on just as they are: a flat battery stays
  flat, a worn tool stays worn, and enchantments stay put.
- Battery-powered things are made with a battery and keep its charge. When one runs flat it tops itself up from
  any charged battery you carry:
  - The **portable electric lamp** (an electric lamp, a battery and iron): tap with it in hand to switch it on, and
    it lights the way around you from anywhere in your inventory. Its charge lasts about 16 minutes.
  - The **jackhammer** (4 stainless steel, a battery, 2 electrum wire) digs like a stainless steel pickaxe, only
    faster, and now and then shakes a dust off an ore as well as the ore. A charge breaks 200 blocks; flat, it's no
    better than your hands.
  - The **electric jetpack** (4 stainless steel, 2 batteries, 4 electrum wire, 2 leather) is worn in place of a
    chestplate. Hold jump in the air to climb, or to slow a fall. A charge gives 50 seconds of thrust.
  - The **electric drill** (a jackhammer, a tungsten drill bit, 2 cupronickel) digs a 3 × 3 square at a time
    across the face you're digging: the 8 blocks round the one you dig go too, if they're rock or earth that digs
    no slower. 4 charge a block, from 2000.
  - **Hover boots** (a battery, 4 leather, 2 aluminium, 2 electrum wire), worn as boots, let you fall no faster
    than a slow drift, so falls can't hurt you. Hold sneak to drop. 50 seconds of hovering from a charge.
  - **Night-vision goggles** (a battery, 2 glass, 2 leather, a crystal shard), worn as a helmet, let you see in
    the dark like a night tea, for 25 minutes on a charge.
  - The **magnet ring** (a battery, 2 nickel, 2 iron): tap with it in hand to switch it on, and it pulls loose
    things within 8 blocks to you while it's anywhere in your inventory. It only uses charge while it's pulling.

#### Making, storing and using more electricity

- A **solar panel** (3 glass, silver, 2 iron, 2 electrum wire) makes up to 2 power in full sun under open sky,
  less in the morning, evening and rain, and none at night.
- A **wind turbine** (a generator, 3 aluminium, 2 iron) makes 1 power at sea level, a point more every 6 blocks
  higher (up to 6), and half as much again in a storm. It needs the 8 blocks around it clear.
- **Cupronickel cable** (16 from a cupronickel ingot and a wool) carries electricity straight on in any
  direction: up walls, down shafts and across ceilings. It carries no signals, so it can run past levers and
  copper wire without mixing them up.
- A **grid battery** (4 batteries, 4 lead, 2 electrum wire) stores up to 2400 power-seconds. It soaks up whatever
  the generators make that the machines don't need (up to 8 power each) and gives it back when they're short, so
  solar panels can light your lamps at night.
- An **electric motor** (3 iron, 4 copper, 2 electrum wire, an iron gear) turns shafts like a steam engine: 6
  power with all the electricity it wants (it takes 8 while it has something to turn), less when the grid's short.
- A **power meter** (2 copper, glass, electrum wire) gives a signal while its grid is short of power. Tap it to
  have it signal while there's power to spare instead (to switch on an extra machine, say).
- Tap an **electric lamp** to have it come on only while it has a signal: a lever, a button, or a **daylight
  sensor** (3 glass, 2 copper, copper wire), which signals at night (or in the dark under a roof). Tap the sensor
  to have it signal by day instead.
- The **electric smelter** (a smelter, 4 stainless steel, 4 electrum wire) smelts everything the blast smelter does
  (steel, tungsten and uranium too) with no fuel, at twice the speed with all the power it wants (8).

#### Automation

- The **programmable crafter** (an auto-crafter, gold, 2 copper wire) takes up to four item frames: it makes the
  first, and steps on to the next each time it gets a signal.
- An **item counter** (a hopper, 3 copper, copper wire) passes things straight on out of its far side (the way you
  were looking when you put it down) and gives a short pulse after every 8 of them. Tap it to count 1, 2, 4, 8,
  16, 32 or 64.
- **Teleport pads** (2 from 4 crystal shards, 4 electrum, 4 cupronickel, 2 gold) pair up in the order you put them
  down. Each charges up on electricity (6 power, up to 60). Things put into one (by a hopper, belt or ejector)
  come out at the other, into the block under it or onto it, for 1 charge each. Stand on a pad with 40 charge
  (it glows) for a moment and you're sent to the other one, while its part of the world is loaded.
- The **quarry** (6 stainless steel, a tungsten drill bit, a chest, 4 cupronickel) digs out the 9 × 9 area in front
  of it a layer at a time, from its own level down to bedrock, and passes what it digs out of its back into a chest,
  hopper or belt. It takes 10 power, and half a second a block with all of it. It leaves machines, liquids and
  bedrock alone. Tap it to see how far it's got.

#### Geothermal, wireless charging, electric rails and lifts

- A **geothermal generator** (a generator, 4 obsidian, 2 stainless steel, a pipe) makes 2 power for every side of
  it that touches lava, day and night.
- A **wireless charger** (a battery charger, 2 crystal shards, 2 cupronickel, gold) tops up the battery-powered
  things in your inventory while you're within 8 blocks of it, using 6 power while it charges.
- **Electric rails** (6 from 6 powered rails and 2 electrum wire) speed carts along much faster than powered rails,
  using 2 power each while a cart is on them.
- A **lift** (4 stainless steel, an electric motor, 2 cupronickel, a pressure plate) carries you to the next lift
  straight above or below it, up to 48 blocks, through floors. Stand on it and jump to go up, or sneak to go down.
  It takes 4 power while it's carrying you.

#### Uranium and the reactor

**Uranium ore** is found deep down (Y 1–14) and needs a stainless steel pickaxe. Smelt it in a blast smelter (or crush it first) for
uranium ingots: 3 uranium and 2 stainless steel make a **fuel rod**, which lasts 10 minutes in a reactor.

The **reactor** (8 stainless steel, 8 lead, 2 tungsten, 2 generators, 2 glass) holds up to 4 fuel rods and makes
12 power for each. Each rod also heats it up. It cools itself a little, and much more for every side that touches
water: a reactor with water round it runs cool. Tap it to see how hot it is. Above 70 it glows red and an alarm
sounds; give it a signal (a lever, say) to stop it while it cools. Left at 100 it **melts down**: a huge explosion
that leaves a pool of lava where it stood, taking its rods with it.

#### Mob farms

Every new dungeon has a **monster spawner** in a corner. While you're within 20 blocks it brings out a creature
every 8 to 16 seconds (one kind per spawner), unless there are already four about or it has a signal. Night
creatures are now hurt by lava, by cactus beside them and by falls of more than four blocks, and what they drop
falls where they die: walk them off a ledge or into cactus, and catch the drops with a collector. A stainless steel
pickaxe (or better) takes a spawner with it.

Machines make a low hum while they turn, and electric ones a faint buzz, so you can hear a busy workshop.

### Nuclear waste and radiation

- A fuel rod that burns out in a reactor leaves a **spent fuel rod**, which is still radioactive: anywhere within
  6 blocks of one (in a chest, a machine or your inventory) you hear a Geiger counter and slowly lose health.
- A **lead-lined chest** (a chest, 8 lead) keeps the radiation in.
- A **hazmat suit** (four pieces of leather and lead) keeps it off you, and slows lava burns as well.
- The **centrifuge** (6 stainless steel, an electric motor, 2 invar, glass; 10 power) spins 3 uranium (ingots or
  dust) into **enriched uranium**, and spent rods back into uranium dust. 2 enriched uranium and 2 stainless steel
  make an **enriched fuel rod**, which lasts twice as long.

### Tesla coils, electric fences, the arc furnace and the freezer

- A **tesla coil** (3 invar, 6 copper, 4 electrum wire, a crystal shard) zaps night creatures within 7 blocks for
  6 damage every second or so, using 10 power while it has something to zap.
- **Electric fences** (6 from invar, 2 iron, 2 electrum wire) join up like fences and give anything that touches
  them a shock (1 damage to you, and animals run away), using 1 power each.
- The **arc furnace** (an electric smelter, 6 fire bricks, 2 tungsten, 4 electrum wire; 14 power) smelts everything
  twice as fast as a smelter, and makes **invar** (2 iron and a nickel make 3) and **starsteel** (2 meteoric iron,
  a tungsten and a coal).
- The **freezer** (4 stainless steel, an electric motor, 2 pipes, ice; 6 power) makes **ice** from water buckets
  (you get the bucket back) and **packed ice** from 4 ice. Every face of a reactor touching ice cools it twice as
  well as water, and packed ice three times as well. Ice beside a running reactor slowly melts.

## Signals and automation

### Signals and logic

- **Copper wire** (8 from a copper ingot) lies on top of blocks and carries a signal along the whole line it
  makes, side by side or a block up or down. Anything that switches on beside any part of it (a lever, button,
  pressure plate, observer, gauge or logic block) powers the whole line, and the wire powers whatever it
  touches, and the block it lies on, like a switch.
- **Inverters**, **delay blocks** and **latches** sit on top of a block and point away from you as you place
  them. Each takes its signal from the block behind it and gives its own to the block in front. An inverter
  is on while it gets no signal. A delay block passes its signal on after a moment: tap it to set ½, 1, 1½, 2,
  3, 4 or 5 seconds. A latch flips on or off each time its signal comes on (tap it to flip it by hand).
- Logic blocks work out their signal a tenth of a second after what feeds them changes. An inverter whose
  output loops back to its own input through wire flickers on and off; put a delay block in the loop for a
  slower **clock**.
- A **detector rail** gives a signal while a cart is on it.

### Switches, gearboxes and clutches

| Make | Recipe (crafting table) |
| --- | --- |
| Lever | 1 stick + 1 cobblestone |
| 2 Buttons | 1 stone |
| Pressure plate | 2 stone |
| Gearbox | 2 stone small gears + 4 cobblestone |
| Clutch | 2 stone shafts + 1 iron ingot |

A **lever** (on a wall or a floor) flips on and off, a **button** stays on for a moment, and a **pressure
plate** is on while you, an animal or a creature stands on it. A switch turns on whatever is beside it,
and whatever is beside the block it's fixed to:
- doors, fence gates and trapdoors open (and shut again when it goes off);
- a **clutch** (a shaft with an iron collar) only passes power on while it's switched on, so you can turn
  machines on and off without breaking anything;
- a **powered rail** pushes carts along. One that's not switched (or turned by a shaft) brakes and holds a
  cart, so a powered rail with a button beside it makes a station stop.

A **gearbox** takes power in or out of any face, so a shaft can turn a corner (or go up and down).

### Item frames, sorting hoppers and storage carts

| Make | Recipe (crafting table) |
| --- | --- |
| 2 Item frames | 6 sticks + 1 leather |
| 2 Loader rails | 2 rails + 1 hopper |
| Storage cart | 1 minecart + 1 chest |

Hang an **item frame** on the side of a block and tap it with something to show it there (tap again to
take it out). Frames hung on a **hopper** make it a **sorting hopper**: it only takes and passes on things
that match one of its frames. A hopper under a running belt takes things off the belt as they pass over
it (if it can), so a belt over a row of sorting hoppers sends each kind of thing to its own machine or chest.

A **storage cart** carries 18 slots of things: tap it to open it, double-tap and hold on it to pick it up (contents and
all). On a **loader rail** a storage cart stops while hoppers fill it (a hopper pointing at the rail) or
empty it (a hopper under the rail). It waits until nothing has moved for a moment, then rolls on.

### Moving things around

- An **ejector** throws what's in the chest or machine behind it out onto the ground in front: one thing every
  half second while it gets a signal. Tap it to make it throw a whole stack each time the signal comes on.
- A **collector** is a hopper that also pulls in loose things lying within 4 blocks of it.
- A **splitting belt** sends what reaches its end off to its left and right in turn; a **sorting belt** sends
  things matching an item frame hung on it off to the left, and the rest straight on.
- A **bucket elevator** (stack them into a column) is driven by a shaft like a belt. Things put into it by a
  belt, a hopper or dropped onto it are lifted up the column and out of the top, into a chest or hopper there,
  or onto the top.
- An **auto-crafter** makes whatever an item frame on it shows, a second at a time, whenever the ingredients
  are inside. Fill it with hoppers or belts and empty it with a hopper underneath.

## Logistics and liquids

### Liquids

- A **tank** holds 16 buckets of water or lava. Pour buckets in or take them out by hand, or fill it from a
  pump through lead pipes; a pump set beside a tank pumps out of it. A storage gauge reads it.
- A **valve** is a pipe that only lets liquid through while it gets a signal.
- Lava piped to an **oven**, **smelter**, **blast smelter** or **steam engine** burns as its fuel.
- A **sprinkler** on a water pipe makes crops in the 5 × 5 patch around it (and a block or two below) grow
  half again as fast.

### Logistics pipes

A routed item network, after the classic Logistics Pipes mod. Logistics pipes join up into a network. Each pipe
works the chests and machines it touches, according to its job:

- **Logistics pipe** (8 tubes, a gold ingot and a wire make 8): just a link.
- **Provider pipe** (a pipe and a hopper): offers what's in a chest, or what a machine has finished making, to
  the network. Tap it to offer everything except some things, or only some.
- **Crafting pipe** (a pipe and a crafting table): put it on an auto-crafter or a machine and choose one of its
  recipes. The network can then order that thing made: it sends the ingredients in and picks up what comes out.
  Crafting pipes chain together, so ordering a pickaxe with only planks in store first has sticks made.
- **Supplier pipe** (a pipe, 2 copper and a hopper): keeps a chest or machine stocked with what you set, up to
  the amount you set, ordering more (or having it made) as it's used. Fuel goes into a machine's fuel slot.
- **Item sink pipe** (a pipe and an item frame): takes in the things you set. As the **default route** it takes
  anything that has nowhere else to go.
- **Extractor pipe** (a pipe and an ejector): pulls things out of a chest, or a machine's output, and sends them
  to a sink.
- **Request table** (a pipe, a crafting table, 2 glass panes and gold): tap it to see everything the network
  has or can make (✦). Order any amount. If it can't be done, it tells you what's missing. Deliveries wait in the
  table: take them all from the order screen, or open it like a chest.
- **Power junction** (a pipe, a battery block and 4 wires): nothing moves without one on the network, wired to a
  powered grid. It draws 2 units.
- **Remote orderer** (a pipe, a crystal shard and 2 gold): tap a request table with it to link it, then use it
  anywhere the table's part of the world is loaded to order from there.
- Things fly along the pipes as little sprites. If their chest is full when they get there, they go to a sink,
  or drop out onto the floor. New achievement: **Supply Chain**.
- (Classic Logistics Pipes' satellite pipes and chassis modules are left out: a machine here takes all its
  ingredients on one block, and each module is its own pipe instead.)

### Logistics signals, liquid pipes and courier drones

- **Stock sensor pipe** (a logistics pipe and a daylight sensor): tap it to choose a thing (or water or lava),
  an amount, and whether it signals while the network has **less than** that or **at least** that. Wire it to
  lamps, doors, machines or anything else that takes a signal.
- A **power junction** that gets a signal (from a lever, wire or anything but the network's own pipes)
  **pauses** its part of the network.
- **Liquid provider pipe** (a logistics pipe, a pipe and a bucket): offers the water or lava in the tanks it
  touches. Dipped in a still pool of water or lava, it offers as much as you like.
- **Liquid supplier pipe** (a logistics pipe, a pipe and 2 copper): on a tank, tap it to keep the tank filled
  with water or lava up to a level. On an oven, smelter or steam engine, it keeps the fire fed with lava.
- **Liquid sink pipe** (a logistics pipe, a pipe and an item frame): on a tank or a bottler, it takes in liquid that
  has nowhere else to go.
- Liquids go along the pipes as buckets, 4 at a time at most. Whatever doesn't fit where it was sent goes **back
  where it came from**. If there's no room there either, it goes to a liquid sink, and if there's none (or they're
  all full), it's lost.
- **Bottler** (4 iron, a tank, a bucket and a hopper): pipe water or lava into it (with a liquid sink or supplier
  pipe) and put empty buckets in: it fills them, water into buckets and lava into lead buckets. Put an extractor
  pipe on it to send the full buckets off to an item sink and store them in chests.
- **Drone pad** (a logistics pipe, 4 iron, a crystal shard and a battery block): networks with a pad on the same
  channel (1 to 16; tap a pad to set it) work as one network. Anything one has can be ordered at the other's
  request table, crafting pipes on either can be used, and suppliers and sinks reach across. **Courier drones**
  fly things between the pads. Each part needs its own powered junction.
- **Drone pads keep their networks loaded**: every part of a network with a drone pad on it (and the chunks
  around its pipes) stays loaded however far away you go, so distant bases keep working and stay linked. Take
  the pad away and that part unloads as usual. New achievement: **Air Mail**.

### Belts, tubes and farm controller

- A **belt crossing** (2 belts, an iron) passes whatever a belt brings it straight on across, so two lines of belts
  can cross.
- A **farm controller** (2 copper, a copper wire, 4 wheat, 2 planks) watches the wheat within 7 blocks. It gives a
  signal once half of it is ripe (to set harvesters going), and tapping it tells you how the field is doing.
- **Pneumatic tubes** (6 from 4 glass and a copper) carry things from a belt, hopper or ejector, through all the
  tubes joined to them (up, down and round corners), to the nearest chest, machine or belt at the far end that will
  take them. Hang item frames on a tube beside a chest to make it take only those things.
- A **cable car** (4 iron, 2 glass, 3 planks): hold it and tap a zipline post to ride the line in a little gondola
  at an even speed, uphill as well as down. Sneak to get out.

## Transport

### Rails, minecarts and maps

| Make | Recipe (crafting table) |
| --- | --- |
| 16 Rails | 6 iron ingots + 1 stick |
| 6 Powered rails | 4 gold + 2 iron ingots + 1 stick |
| Minecart | 5 iron ingots |
| 3 Paper | 3 sugar cane |
| Map | 4 paper + 1 compass |

Rails lie on top of blocks and bend to join the rails beside them, so lay them in the order you want them
joined. A rail placed beside a rail one block higher (or lower) becomes a slope. Tap a rail holding a
minecart to set one down, tap the cart to get in, and hold forward to push off. Carts roll on by
themselves, slow gently, speed up downhill and roll back if they can't make it up a slope. A
**powered rail** turned by a shaft (from below or from the side) pushes carts along at up to 10 blocks a
second. One that isn't turning is a brake. Hold on a cart to pick it up.

Hold a **map** to see the land 64 blocks around you from above, with you as an arrow (north is up) and
home as a red dot.

### The glider

A **glider** (6 sticks, 4 wool, 2 leather, at a crafting table) is worn in place of a chestplate. Jump off
somewhere high, then **jump again in mid-air** to open it. You fly the way you look: level, it carries you along
at about 9 blocks a second, sinking gently (about one block down for every five forward); look down to dive and
pick up speed, look up to slow down and sink less; left and right steer. **Warm air rises** over fire, lava and
lit furnaces and fireplaces (up a chimney too), lifting you strongly, and gently over desert sand on a sunny day.
Sneak, or jump again, to fold it. Landing under it is soft, unless you dive hard into the ground. Other players
see you hanging under it.

### Ziplines, boats, balloons and rail stations

- **Zipline posts** (2 from 2 logs and an iron) and **zipline rope** (2 from 6 string and an iron): with rope in
  hand, tap one post and then another up to 40 blocks away to run a line between them (taking one rope). Tap a
  post with a grappling hook in hand to slide along the line toward the post you're facing (faster downhill).
  Sneak to let go. Breaking a post gives its ropes back.
- A **boat** (5 planks, 2 sticks): tap water with it to put it in, tap the boat to get in. Hold forward to row the
  way you look and back to slow down; tap to get out. Hold on a boat (or balloon) to pick it up.
- A **hot-air balloon** (12 wool, 8 string, 4 planks, 2 iron, a lantern): put it on the ground and get in. Jump to
  rise and sneak to sink; it moves as you walk. Its burner uses a coal or charcoal from your inventory every 45
  seconds of flight, and sinks gently to the ground when it runs out.
- A **rail station** (2 from 2 rails, bricks, copper wire) is a straight rail where carts stop and wait until it
  gets a signal (a button beside it, say) or you push off. A cart that reaches the end of the line turns round.

### Machines and trains

- **Radio transmitter** and **receiver** (3 copper, 2 wire, a glass each): a receiver gives a signal while any
  transmitter on the same channel has one, however far apart they are. Tap either with an empty hand to change its
  channel (1-8).
- A **sorting machine** (3 tubes, 3 iron, an item frame) sends each thing that goes into it down the pneumatic
  tube with a matching item frame on it, or else down a tube with no frames.
- A **locomotive** (a minecart, 6 iron, a steam engine): put it on a rail and tap it with coal or charcoal (one
  coal lasts a minute). It couples on the carts standing behind it and pulls them along, waits a few seconds at
  each rail station and sets off again by itself (or at once on a signal), and stops at the end of the line. Ride
  it and hold back to stop, forward to start. Turning round leaves its train behind.

### Rope ladders and rope bridges

- A **rope ladder** (4 from 4 string and 3 sticks): tap the side of a block with it, or the top of a cliff edge
  looking out over it, and it unrolls straight down to the ground, a piece for each block. Tap the ladder with
  more to make it longer; cut it (or what it hangs from) and it rolls back up into your bag.
- A **rope bridge** (4 from 3 planks and 3 string): tap the edge of a gap looking across it and the bridge lays
  itself out to the far side, with rope rails, as long as you have pieces for it.

### Canal locks

- Build a walled **chamber** of water between two stretches of canal at different heights, with **lock gates**
  (2 from 6 planks and an iron) in its ends, and put a **sluice wheel** (a log, 2 planks, 2 iron) on its bank.
- Turn the wheel: every gate shuts, the chamber fills or drains a layer at a time to the level of the next
  canal, and then that canal's gate swings open. Float a boat in, turn the wheel, and float out at the other
  level. New achievement: **Lock Keeper**.

### Chest boats and tenders

- A **chest boat** (a boat and a chest) carries 18 slots. Open them with 🎒 while you row, or sneak and tap it.
- A storage cart coupled right behind a **locomotive** is its **tender**: the locomotive takes on coal or
  charcoal from it as it runs out.

## Animals and creatures

### Night creatures

Night creatures come out in the dark: on the surface at night, and in caves at any time, but never where torches
light the ground. **Gloomlings** are quick shadow imps, **mossbacks** are slow, hard-hitting stone golems, and
**thornspitters** keep their distance and spit thorns. Fight them by tapping (an axe hits hardest) or with the bow;
they drop coal, cobblestone or arrows. Caught in daylight, they dissolve.

The new lands have creatures of their own. **Bog lurkers** come out of the swamps at night: squat, dripping
heaps of mud whose blows leave your legs clogged and slow for a few seconds (they drop mud and cattails).
**Cinder moths** flutter out on any night, anywhere, and torch light doesn't keep them away: it draws them, and
if you stand in the light they come for you from far off. They're weak and drop string. In the **red canyons**,
**scuttlers** sit curled up among the rocks as boulders, by day as well as by night, until you come within a few
blocks; then they unfold six legs and run at you, and curl up again once they lose you. They don't dissolve in
daylight, and drop terracotta and flint. **Hornbacks**, **bulwarks** and **stalkers** each fight their own way: see
[Creatures that fight differently](#creatures-that-fight-differently). Four difficulty levels in the ☰ menu:
**Peaceful** (they roam but only fight back if you attack them), **Worrying** (easy), **Scary** (hard) and
**Terrifying** (nightmare).

### Animal breeding

Feed two animals of the same kind their food and they look for a mate (hearts show over them): seeds for ducks,
wheat for buffalo, alpacas, yaks and camels, berries for newts, seeds for chickens, berries or wheat for pigs, and
a fish for tame wolves and cats. A young one appears,
growing up over 5 minutes, and the pair won't breed again for 5 more. A baby of tame parents is tame. An **animal
station** with 2 or more of a kind's food in it feeds pairs nearby, so a pen keeps itself stocked. Animals won't
breed when there are 12 or more about.

### Cats, chickens, pigs and riding buffalo

- **Cats** wander the plains: tame one with fish and it follows you about (tap it to make it stay).
- **Chickens** lay an **egg** every few minutes: fry it in the oven, or bake a cake with 3 flour, 2 sugar and 2 eggs.
  They breed on seeds.
- **Pigs** root up a **truffle** now and then (a snack, and the trader buys them). They breed on berries or wheat.
- A **saddle** (3 leather, 2 string, an iron): tap a grown buffalo with it, then tap the buffalo to ride it. A
  saddled buffalo waits where you leave it.
- A young animal takes its coat colour from one of its parents (and now and then has a new one), so you can breed
  for the colours you like. Tame animals keep their coats when you come back to a world.
- **Quick-stack**: the button in the backpack puts everything (except your hotbar, tools and backpacks) that a chest
  within 6 blocks already holds into that chest. In a chest, **Stack matching** does the same for just that chest.
- **Splitting stacks**: right-click a stack (or tap it with two fingers) in the backpack or a chest to split off half,
  one, or any number into the next empty slot.

### Creatures

- **Deer** live in the woods and plains. They bolt when you come near, unless you creep up holding sneak. They
  breed on berries.
- At night **owls** come to sit in the treetops and hoot, turning their heads to watch you; they fly off if you get
  close. **Bats** flit about in caves and out over the land at dusk. On warm (spring and summer) nights
  **fireflies** blink over the grass.
- Swat a bat out of the air by hitting it, and no more come for half a minute. Bats leave **bat guano** now and
  then as they fly about under ground, and a swatted one drops some. Guano burns as fuel (a little under half as
  long as coal). Grind 3 with the mortar into saltpetre for gunpowder, or craft 1 into 2 fertiliser.
- An **apiary** (8 planks, 3 honeycomb, a glass) is a bee box that holds more honey than a wild hive (5 levels). When
  it's full, tap it to take 3 honeycomb and 2 **beeswax** (or, holding a bottle, a bottle of honey, 2 honeycomb and
  2 beeswax). Any honeycomb can be made into beeswax too. 2 beeswax and a string make 3 **beeswax candles**.
- Throw a **stick** (the drop key, Q by default) and a tame wolf that isn't staying runs after it and brings it back
  to your feet.
- Now and then of a morning, a tame **cat** nearby leaves you a present: a feather, string, a fish, seeds,
  berries... or an old boot.

### Horses and stables

- Wild **horses** roam the grassland in small herds, in six coats. Feed one apples, carrots or sugar until it
  trusts you (it can take a few), then put a **saddle** on it and ride: steer with the joystick or WASD, jump to
  leap, tap to get off. Every horse has its own **speed** and **jump**, shown when you mount it; feed two tame
  horses to breed them, and the foal takes after its parents.
- A **stable** (6 planks, 2 logs, 6 wheat, at a table): tap it and your tame horses come home to it and wait by
  the manger. It tells you each one's speed and jump.
- New achievement: **Giddy-up**.

### Horse gear and stables

- **Saddlebags** (4 leather, 2 string, a chest): tap your saddled horse with them. While you ride, 🎒 opens
  their nine slots.
- **Horse armour** (6 iron, 2 leather): while you ride, creatures do you half the harm.
- Tap a stable with **wheat** or a **hay bale** (9 wheat) to fill its manger. Horses kept there eat it and come
  out **rested**: 15% faster and jumping higher for five minutes of riding.

### Berries, wolves, camels and the trader

**Berry bushes** grow wild on grass. Tap a ripe one to pick 2–3 berries (2 food each); it grows more.
Break a bush to take it and plant it on grass or dirt.

**Wolves** roam the tundra. Feed one raw or baked fish and it may decide it likes you. A tame wolf
wears a red collar, follows you and chases any night creature that comes near. Tap it to make it stay,
and again to call it. **Camels** wander the desert. Feed one wheat to tame it, then tap it to ride (steer
as you'd walk, tap to get off). Pets are saved with your world and catch up if you leave them behind.

Now and then on a fine day, a **wandering trader** turns up nearby with four offers. Tap the trader to
trade: rare things like tungsten, electrum, gold and stainless steel for things you have plenty of. The
trader moves on after a few minutes.

## Villages and trade

### Hamlets, villages, towns and cities

Settlements come in four sizes: a **hamlet** of three to five houses, a **village** of up to ten, a **town** of up to
twenty and, now and then, a **city** of thirty or more. Each has a cobbled square with the well and the bell in the
middle and a lantern at each corner, and roads running out of it: gravel in hamlets and villages, cobbles in towns
and cities, with side streets and street lamps in the bigger places. Roads keep to a gentle slope over hills and
cross rivers and ponds on plank bridges with fenced sides. Houses, fields and empty plots line the roads, each on
level ground with its door to the street, and the ground round it all is cut and built up to match and blends
back into the hills at the edges. (In the desert the roads and square are sandstone.)

What's built there depends on the size of the place and the land:

- **Homes**, each with a bed or two, a table and a chest: small cottages, long houses with two beds, and in towns
  and cities tall houses on two floors with a ladder up to the bedroom. Hamlets and villages build in timber; towns
  in timber, brick and cobblestone with tiled roofs; cities in brick and stone brick. Desert places build in
  sandstone with flat roofs. Some houses have a window box of flowers.
- A **church** in every village and bigger: a nave with pews, a carpet up the aisle, an altar with candles and
  coloured windows, and a square tower with a lantern at the top.
- A **smithy**, open to the street, with smelters by a fire-brick chimney, an anvil, a work table and a chest.
- In towns and cities, a **railsmith's** (with a length of track along the back) and a **machine shop** (a rock
  crusher, a millstone, a saw and a gearbox).
- **Market stalls** on the square, with barrels and hay bales beside them: one in a hamlet, up to eight in a city.
- **Guard towers** at the edge of a town: stone, with a ladder up to a lookout with battlements and a lantern.
- A city stands inside **walls**: two blocks thick, with battlements and a walk along the top, a tower at each
  corner, and a gate where each main road leaves, with a tower either side and a ladder up to the walk.

### The people

In the new villages the same people come out each day. Each sleeps in a bed of their own: whoever has the only bed
of a cottage lives alone, and the second bed of a house is a partner's, or a child's. By day each grown-up goes
off to work:

- the **cleric** at the church, the **blacksmith** at the smithy, and in towns and cities the **railsmith** and
  the **mechanic** at their workshops, each waiting outside the door for custom;
- a **farmer** for each field, out among the crops;
- a **cook** for every two market stalls, by the stall;
- and anyone left over is a farmer or a fisher, about the square.

They break at noon and spend the evening on the square before going home at dusk. **Blacksmiths** trade iron and
steel tools, swords, shields and armour; **railsmiths** rails of every kind, carts, stations and (dearly) a
locomotive; **mechanics** shafts, gears, gearboxes, belts, a spanner and machines; **cooks** pies, stews, soups,
cheese and jam. Like the others, each has something better for friends and heroes of the village.

**Children** play about the square at half size, and grow up after two days or so of play near the village,
taking up the job that's waiting for them (and the clothes that go with it). A village remembers who has grown up.

**Guards** (one in a village, two in a town, four in a city) wear a helmet and a red tabard and carry a spear.
They walk the rounds of the guard towers, the city gates and the square, and stay out all night: a night
creature that comes into the village is chased down and speared (see **Night raids** below). Guards and children
don't trade, but say hello.

The new layout comes in worlds made since Version 50, and in older worlds only in land you haven't been to yet:
anywhere you've already explored keeps its old village exactly as it was. A world played on a server keeps the
old villages unless the server's world was made with Version 50 or later.

### Village life and market stalls

- Villagers walk home at dusk and stay indoors through the night. Each morning the village **bell** rings
  (tap a bell to hear which village you're in).
- A **market stall** (6 planks, 4 logs, 3 wool) in a village: put things on it and passing villagers buy them for
  silver **coins**. Food, wine, cheese and pearls sell best. Traders take coins too.
- A village you trade with grows: after enough deals the villagers build a new house (up to six).
- The new kind of village (Version 50 and later) grows a house at a time, up to two more in a hamlet, three in a
  village, four in a town and five in a city:
  - It builds on a plot it left free, or on open land beside its roads. Once those are gone, it carries a main
    road on past its end and builds either side of the new stretch (a city stays inside its walls).
  - The house goes up by day over a few minutes, inside scaffolding, with one of the villagers at work on it.
    First the ground is levelled, then the floor, the walls and the roof.
  - A finished house stands empty at first. Each morning someone takes one of its beds: a family moves in, or a
    baby is born (a baby takes the longest to grow up).
  - The village won't start another house until every bed it has is taken.

### Night raids

- Now and then at night, while you're about a village that keeps guards (a village, town or city), a horn
  sounds out in the dark, the village bell rings the alarm, and night creatures gather at the end of one of its
  roads (outside a gate, round a city).
- They come at the village in waves, two for a village and three for a town or city, a bit bigger each time,
  and make for the square. The guards go after them wherever they are in the village.
- The raiders fight the guards, and you if you're nearer. A guard who takes too many blows is carried off
  wounded, and is back at the post the next day.
- Beat every wave and the villagers thank you with coins (more for a longer raid) and a lot of standing in the
  village. New achievement: **Hold the Line**.
- Whatever's left at dawn, or when you go away, slinks off into the dark.
- The better a village is doing (the more you're liked there, and the more it has built), the more it tempts
  them. There are no raids on festival days, and none on Peaceful.

### Village requests, reputation and festivals

- Each village wants something new every day: tap its **bell** to hear what, and tap it again holding the goods
  to hand them over for coins.
- Trading, selling at a village's stall and filling its requests earn its good opinion. A **Neighbour** is
  welcome; a **Friend** pays a fifth less at its traders, and a **Hero** about a third less. New achievement:
  **Local Hero**.
- On the fourth day of every season each village holds a **festival** (Blossom Fair, Midsummer Feast, Harvest
  Festival, Frost Fair): decorations go up round the well, stalls and requests pay double, the villagers stay up
  late, and **fireworks** go up after dark. Make your own fireworks (3 from a paper and a gunpowder) and tap with
  one in hand to send it up.
- **Snowmen** (3 snow, a carrot, a coal, 2 sticks) face you when you place them, and melt when spring comes.

### A settlement of your own

- Craft a **founding stone** (6 cobblestone, a gold ingot and 2 planks, at a crafting table) and set it down
  somewhere at least 96 blocks from any village to found a settlement of your own. It gets a name and goes on your
  map (**⚑**). You can only have one.
- **Build homes** round it: any bed with a roof over it, within 32 blocks of the stone, is a home (not the bed you
  sleep in, and not a house you bought). Each morning, while there's an empty home, someone new moves in, up to
  twelve. A settlement grows from a **Homestead** to a **Hamlet**, a **Village** and a **Town**.
- Settlers take up whatever work the place offers: an **anvil** brings a blacksmith, an **oven** a cook, a
  **bookshelf** a cleric; otherwise they farm or fish. By day they come out, go to work and trade with you like any
  villager, and at night they go home to bed.
- Each morning they bring what they've made to the stone (bread, baked fish, iron, healing tea, fish), keeping up
  to five days' worth. Tap the stone to see who lives there, **rename** the place and **collect** it all.
- Take a roof off or break a bed and whoever lived there moves on the next morning. Once no one lives there you
  can **pack up** the stone and found the settlement somewhere else.
- New achievements: **Founder** (your first settler) and **Township** (ten living there).

## Survival, dungeons and exploration

### When you die

Each world has its own stakes, shown under ☰ → **When you die**:

- **Leave a grave** (new survival worlds): everything you carry stays behind in a **grave**, a little headstone
  where you fell (on the nearest open ground; if you fell out of the world or into deep lava, it's put beside where
  you wake up). A quarter of your coins are lost for good. The grave is marked on your map and compass
  (**Grave (day …)**); tap it to take everything back (what won't fit falls at your feet), and it crumbles away.
  Graves can't be broken, and only yours give anything up: playing together, a stranger's grave just sits there,
  waiting for them. Your armour stays on you. Get your things back for **Back from the Grave**.
- **Keep everything**: you come back with all you carried, as before. Worlds made before graves start like this;
  the ☰ button switches between the two at any time.
- **Hardcore**: start one from **Worlds…** → **New hardcore**. One life: die, and the world is over (it stays
  over if you reload). The death screen offers a new hardcore world, or the worlds menu. A hardcore world can't
  switch to creative mode or change its stakes. Live to day 10 for **One Life**. (Not when playing together.)

### The Fallen Star

Long ago a star fell, and something that lives in the dark ate its light. Beat any lair's guardian (the Dune
Warden, the Frost Wraith or the Ember Lord) and you hear a whisper that sets you on the trail. It's in your quest
log (**J**) as **The Fallen Star**, one step at a time:

1. **The relics**: carry all three guardians' trophies at once (a **sun scarab**, a **frost heart** and an
   **ember core**).
2. **The Star Key**: craft one at a crafting table from the three relics, 4 crystal shards and 2 gold ingots.
3. **The Starfall**: with the key in your pack it tugs you towards the place the star came down, somewhere 500
   to 900 blocks out from the middle of the world (the same place for everyone in that world), and it goes on your
   map (**✦ The Starfall**). Get within 48 blocks and you find it: a crater of fused **starfall stone**, glinting
   with **star glass**, with a dark **star altar** on a dais in the middle.
4. **After dark**, tap the altar with the Star Key to set it in place, and **the Gloam** unfolds from the night:
   tall, dark and fast, with a ring of eyes and a cold star caught in its chest. It hits hard close up and throws
   fans of shadow thorns at range. Below 60% it calls gloomlings out of the dark (no more than five at once) and
   blinks about the crater; below 25% it beats the ground every few seconds, hurting and throwing back anyone close
   by who's standing on it (so jump). It fights even in a peaceful world. Walk off (more than 48 blocks) or die and
   it sinks back to wait: the key stays in the altar, and a tap after dark brings it back. By day the altar is cold.
5. **Beat it** and the star burns again: dawn breaks at once, every night creature near you is gone, and the altar
   becomes a **rekindled star** that lights the crater. You get the **Starlight Blade** (the strongest sword, 20
   damage, mended with starsteel) and 100 coins, and earn **Starlight**. From then on the nights are kinder (fewer
   creatures come out of the dark). A screen sums up your world so far, and you **keep playing**: there's no end to
   the world itself.
6. **A year on** (24 days), the star flickers and dims: the Gloam has gathered itself again, and the key sits in the
   altar waiting. Tap it after dark and the Gloam rises once more, stronger each year. Beat it again for 100 coins
   and a risen guardian's spoils, and dawn breaks as before.

Worlds where a lair guardian was already beaten pick the trail up when you load them. The guidebook's **The
Fallen Star** chapter opens early on and points the way, from finding your first lair to the end. Playing
together, the crater and the fight are shared: see [Playing together](#playing-together).

### Enchanting, meals, ailments and lairs

An **enchanting altar** (4 obsidian, 4 crystal shards and a gold ingot) puts enchantments on what you hold:
**Swift** (tools dig 40% faster), **Sturdy** (wears half as fast), **Keen** (weapons hit 3 harder, needs a sun
scarab), **Flame** (sets creatures alight, needs an ember core) and **Warmth** (armour keeps out the cold,
needs a frost heart). Enchanted things glow in the inventory.

A meal worth 6 or more food leaves you **well fed** for a while: hunger drains half as fast, and you heal
quicker. Spiders **poison** you; staying out in the tundra cold (or a winter night) **chills** you, slowing you
down until you warm up by a fire, wrap up or drink honey tea; and the desert sun at midday brings on
**heatstroke**, which makes you hungry fast, until you find shade or water. Healing tea cures all three.

Besides the Mossback King's dungeons there are three **lairs**: desert **tombs** (watch for dart traps on the
pressure plates) guarded by the **Dune Warden**, tundra **crypts** with the **Frost Wraith**, and deep
**fortresses** with the **Ember Lord**. Each guardian drops a treasure for the altar, and the crown it guards
protects you from sun, cold or fire. A bed now lets you sleep through a storm too, by day or night.

### Dungeons and the Mossback King

Rare rooms of mossy stone bricks lie deep underground (about one in forty chunks, between heights 8 and
34), with a glowing **shrine** in the middle and a chest or two of loot: ingots, gunpowder, silver arrows,
teas, sometimes a shield. Come near the shrine and its guardian, the **Mossback King**, rises to meet you.
He's huge, slow and hits very hard, with a health bar at the top of the screen. Beat him for his
**crown** (a helmet worth 5 armour points) and gold, and the shrine falls quiet. Leave and come back
and he's waiting again... a year later (see below).

### Risen guardians

A beaten guardian doesn't stay beaten. A year (24 days) after you beat the Mossback King or a lair guardian, its
shrine **stirs again** when you come near, and the guardian is waiting, **risen**: half as much health again and a
quarter harder hitting each time it rises (*Risen*, *Twice Risen*, *Thrice Risen*... up to eight times). Its name
on the health bar says how strong it has grown. Beat a risen guardian for its usual drops plus gold and crystal
shards, and starsteel from the twice risen on, and it falls quiet for another year. Playing together, everyone
sees the same guardian at the same strength. The guidebook's **Risen Again** goal asks you to beat one.

### Volcanoes, ruins, shipwrecks and meteorites

- **Volcanoes** are basalt cones with a lava crater and an obsidian rim; their rock is rich in tungsten and uranium.
- **Ruins** of old stone houses stand on flat grassland, with a loot chest of books, paper, maps, a journal and old
  iron tools, and sometimes a bookshelf.
- **Shipwrecks** lie on the deep sea bed, with a chest of gold, a compass, maps, gunpowder and fish.
- Once on some clear nights a **meteorite** streaks down 30 to 70 blocks away (a message tells you which way). It
  blasts a crater and leaves glowing **meteorite** rock: mine it with a tungsten pickaxe or better for **meteoric
  iron**. The arc furnace makes it into **starsteel**, for the best pickaxe, axe, shovel and sword of all.

### Lighthouses, maps, treasure, mist and snow

- **Lighthouses** stand here and there on the coast: red and white towers with a ladder up inside, a gallery round
  the top and a **lighthouse lamp** whose beams sweep round at night. The keeper's chest at the bottom often holds
  a treasure map. Make your own lamp from a lantern, 4 glass and 2 gold.
- An **explorer's map** (a map, a compass, a gold ingot): while you carry one, the ruins, shipwrecks, lighthouses,
  volcanoes, villages and lairs (an old tomb, a frozen crypt, a fire fortress: deep underground, but the map knows)
  you come near are marked on the world map.
- A **treasure map** (from lighthouse and shipwreck chests): tap with it in hand to read it. It tells you how far
  and which way the treasure is, and marks the spot with an X on the world map. Dig down there for a chest of gold,
  silver, crystal and sometimes starsteel.
- Some mornings a **mist** lies in the valleys, thickest at dawn and gone by mid-morning (thinner up high).
- While it snows, **snow settles** on the ground and on the trees under the open sky, and melts away again when
  winter is over (but not in the tundra).

### Sunken temples and sky islands

- **Sunken temples** lie on the sea bed: a vault with three levers in front. Set the levers right (the lamps over
  them hint which) and the gate opens on a chest of pearls, coins, gold, sea lanterns and sometimes diving gear.
- **Sky islands** float high over the land, with coloured pressure plates round a vault: step on them in the
  right order to open it.
- **Diving gear**: a **diving helmet** (5 copper, 2 glass) makes your air last five times as long, **flippers**
  (4 leather, a slime) make you swim faster, and an **air pump** (4 iron, 2 copper, 2 leather, a pipe) fills your
  air up while you're near it underwater. **Sea lanterns** (2 glass, a pearl) light the deep.
- New achievement: **Open Sesame**, for opening a temple's or an island's vault.
- **The Bellwarden.** Open a temple's vault and go back into its hall, and the drowned bell hanging there wakes. Each
  toll throws you back and squeezes the air out of you; its chains sweep the floor; from half its health it puts out
  the temple's lanterns one by one. Vents open in the floor: their bubbles let you breathe. Beaten, it leaves its
  **bell clapper** (with 4 bronze and 2 sticks, a **tidal hammer**, twice as hard on creatures in water, with a
  shockwave through the water round them) and a **bronze bell**: ring it by hand or with a signal and everyone in
  the world hears it, and which way it is.
- **The Squall.** Empty a sky island's vault, and in the next thunderstorm the Squall comes for it. It throws
  lightning (straight at you, if you're in metal armour) and only while its core is lit, just after a throw, can it be
  hurt. Its gusts shove you toward the edge, and below a third of its health it splits off little squalls. If the
  storm ends it goes. Beaten, it leaves its **storm core** (with 4 glass and 4 copper, 4 **stormglass**: power in a
  thunderstorm, or for a while after lightning strikes near it) and a **weather charm** (use it to call up the rain
  or clear it, once a day).
- Both come back a year (24 days) after they're beaten, stronger, and leave more. Playing together, everyone there
  shares the win. New achievements: **Silence Under the Sea** and **Eye of the Storm**.

## Inventory and recipes

### Recipes, sorting and the map

Search recipes by name (of what they make, or what goes in) at the top of the crafting list, tap ☆ to
favourite a recipe (favourites come first), and use ★ and ✓ to show only favourites or only what you can
make right now. **Sort backpack** (and **Sort** in a chest) stacks things up and puts them in order.

**Throwing things.** Press Q (Shift + Q for the whole stack), or hold a hotbar slot, to throw what you're
holding. It lies on the ground until you walk over it (things you've just thrown wait a moment first) and
vanishes after five minutes. A thrown item that lands on a running **conveyor belt** rides off along it, and
one that lands on a **hopper** drops in (sorting hoppers still only take what matches their frames). You can
also tap a belt or hopper holding an item to put it straight in. Breaking a chest, oven or machine **spills**
what was inside onto the ground, with enchantments and wear kept.

Tooltips (on by default, ☰ → Tooltips) name what the crosshair is on. In 🎒 they show the name and details of
the item under the mouse or the one you tap. Hover over a crafting recipe's ingredients or result, or a slot in
a chest or machine window, to see the same details.

If something you pick up won't fit in your inventory, it drops at your feet instead of being lost: make room
and walk over it to pick it up (loose items vanish after five minutes).

Holding the map, tap a sign to mark it on the map (named by its first line), or a bed. Tap it again
to take the mark off. Marks off the edge of the map show as arrows pointing toward them.

### The backpack and chests

- **Double-tap** a slot to gather the same things from the rest of your backpack (and the chest, if one is open)
  into that stack.
- **Shift-click** a slot (or **press and hold** it on a touch screen) to send the whole stack across: between the
  hotbar and the backpack, or between your backpack and an open chest or machine.
- Each item's tip says what it's **used in**.
- A **compass** now also shows the way to your nearest map waypoint.
- New achievement: **X Marks the Spot**, for digging up buried treasure.

### Finding things and taking pictures

- **Find in chests nearby**: type in the box under your backpack, and it lists every chest, barrel, urn, stall
  and net within 32 blocks that holds something matching, with how far and which way. **Show** marks it with a
  gold outline and a beam; **Take** (when it's in reach) moves what matched into your backpack.
- **Photo mode** (☰ → 📷 Photo mode, or F2): the HUD goes, the world holds still around you and the camera floats
  free (up to 48 blocks from you) so you can frame a shot. 📷 (or Enter) saves it as a PNG.

## Guidebook and music

### The guidebook

- Press **G** or tap 📖 for the **guidebook**: 19 chapters of goals, from your first log to a reactor, a
  logistics network, the Fallen Star and the Hush. Goals tick themselves off as you reach them. Each one shows how its item is made and has a
  small reward to claim. A gold dot on 📖 means a reward is waiting. A chapter opens once half of the one before
  it is done.

### Music

- Quiet music now plays, made as you listen, in a mood to suit where you are: day, night, caves, under water,
  villages, festivals and winter. Set its volume with the **Music** slider in the menu (0 turns it off).

## Writing and music

### Books

- Make **ink** from coal and a glass bottle, then a **Book and Quill** from a book, a feather and ink.
- Use the Book and Quill to write in it: up to 16 pages of 480 letters each, and a title. What you write is kept with
  the book, so you can put it away and come back to it.
- **Sign it** when it's done. It becomes a **written book** with your name on it, and nobody can change it after that.
- Use a written book to read it. Old books also turn up now and then in dungeon, lair and hall chests.
- A **lectern** (5 planks and 2 sticks at a table) holds a book for anyone to read. Tap it with a written book to set
  the book down, tap it again to read it, and use **Take the book** to pick it up. Breaking a lectern gives the
  book back.
- A **printing press** (3 iron ingots, 4 planks and ink at a table) makes copies. Tap it holding a written book, with a
  blank book and ink in your inventory, to print one more. It copies music rolls too (with a blank roll and ink).
  In creative mode copies are free.

### Instruments

- Five instruments to hold and play: the **lute**, **flute**, **hand drum**, **handbells** and **harp**.
- Use one to bring up its keys. Three rows of seven notes, low to high, cover three octaves of a scale (major, minor,
  Dorian or Mixolydian). Tap the keys, or use the keyboard: **Z** to **M** for the low row, **A** to **J** for the
  middle and **Q** to **U** for the top. **Esc** puts the instrument away. The game keeps going while you play.
- Carry a **blank music roll** (3 paper and a stick make 2) and tap **● Record**. Play your tune, tap **■ Stop**,
  give it a name and **Keep it**: it goes onto a **music roll** with your name on it.
- Use a music roll to hear it, and again to stop it.
- A **music box** (4 planks, 2 copper ingots and an iron ingot at a table) plays a roll over and over for everyone
  near it. Tap it with a roll to put it in and tap it again to take the roll out.

### Note blocks

- A **note block** (8 planks and a copper ingot at a table) plays one note when you tap it, and each tap tunes it
  up a step, across two octaves.
- The block under it picks the sound: wood gives a bass, stone or sand a drum, glass chimes, metal bells, wool a flute,
  clay, bricks or terracotta a marimba, grass or nothing a harp, and anything else a lute.
- A signal plays it too, once each time the signal comes on. A row of note blocks along a wire with delay blocks
  makes a tune. A solid block on top of a note block mutes it.
- With sound captions on, notes and music boxes show as captions, with an arrow towards them.

### Playing together

- Books and rolls are kept once, on the server, by a short code made from what's in them. Each item carries only that
  code. A game asks the server for a book's text the first time it needs it.
- The server checks each code against the text, so nobody can change a book someone else wrote.
- Notes from instruments and note blocks are passed on to everyone close enough to hear them.

## Banners and flags

Banners and flags carry a design of your own: a dyed cloth with up to six patterns on it, plus a name.

### Making them

- **Banner**: six wool and a stick, at a table. A new banner is plain white.
- **Flagpole** (four): an iron ingot and two sticks, at a table.
- **Loom**: four planks, three string and two sticks, at a table.

### The loom

Tap a loom while holding a banner to open it. Tapped holding anything else, it makes clothes (see
[Clothes](#clothes)).

- Pick a colour from the swatches.
- **Dye it** recolours the whole cloth. Each pattern button adds that pattern on top, in the chosen colour. Both cost
  one dye of that colour. In creative mode they're free.
- There are 22 patterns, including bands, halves, a cross, a border, a roundel, a diamond, a chevron, checks, stripes,
  a star, a sun, a tree and waves. A banner holds up to six.
- **Undo** takes off the last pattern. The dye isn't given back.
- Type a **name** to give the banner a name.
- **Copy** buttons appear for other designed banners in your bag. Copying a design onto a plain banner is free.

A banner's tooltip describes its design, and its icon shows the design.

### Putting them up

- On top of a block, a banner stands on its own pole.
- On the side of a block, it hangs on the wall.
- On a flagpole, it flies as a **flag** from the top of the pole, facing you. The wind makes it ripple, harder in rain
  and storms.
- Breaking a banner or flag gives it back with its design.
- A named banner or flag shows on the world map with its name, which makes it a good landmark.
- Flying a flag of your own design earns **Raise the Flag**.

### Playing together

Everyone sees the same designs, and a design that isn't valid is ignored.

## Waygates

A waygate is a carved stone plinth with a ring standing over it. Once it's attuned, it links up with every other
attuned waygate in the world, and you can step through to any of them. Until you've learned the old ways, though, a
gate is just dead stone.

### The Old Ways

- Make a **Waygate** at a table: six stone bricks, two crystal shards and an obsidian. Set it down: the ring faces
  you.
- Tap it. Carved around the ring is a riddle, and **The Old Ways** goes into your quest log (J). It asks for three
  **waystone shards**: one at each of the two old ruins or shipwrecks nearest where you started it, and one in the
  nearest old dungeon. Each place is marked on your map, one at a time.
- Get close to each place to find its shard. If there's no such place near enough, the shard turns up straight away.
- Bring all three shards back to any waygate and tap it. The shards fit into the ring and you learn how to make a
  **Portal Key**: two gold ingots, two crystal shards and a pearl, at a table. Until then, the key isn't in your
  crafting list, and auto-crafters won't make it.
- In creative mode you already know the old ways.

### Using gates

- Tap a waygate holding a portal key to **attune** it. The key is used up, the ring fills with a slow violet light,
  and the gate gets a name (Waygate 1, Waygate 2...). Type a new name in its panel.
- Tap an attuned gate to see every other attuned gate, how far away it is and which way. **Step through** to go
  there. You arrive standing in that gate's ring, facing out the way it faces.
- If the far gate has been broken or something's blocking it, you're set down on the ground beside it.
- Breaking an attuned gate gives back the gate and its key.
- Attuned gates show on the world map as violet rings with their names.
- New achievements: **The Old Ways** and **Stepping Through**.

### Thresholds

The old stories were right: a portal key opens other doors too.

- Tap an attuned gate (in the world) and choose **Open the other door**. It takes a second portal key. The ring's
  light turns pale gold, and the gate is now a **threshold**. It still works as a waygate.
- A threshold's list starts with **The Hush**. Step through and you come out at the threshold's **twin** in the
  Hush, at the same x and z divided by 8. So the Hush is a rough map of the world, eight times smaller.
- The twin is built the first time anyone goes through, on the nearest bit of island with room for it (or on a
  little platform of hushstone if there's no island near). It takes the name of the threshold it's twinned with.
- In the Hush, a threshold's list starts with **The world**. A twin takes you back to the threshold nearest the
  part of the world below it.
- The Landing has a threshold of its own. It takes you back the way you came: to the threshold you came through,
  or your bed, or where the world began.
- Gates in the Hush link up with each other, and gates in the world with each other, but not across: only
  thresholds cross over.
- Breaking a threshold gives back the gate and both keys. A twin, or the Landing's threshold, gives no keys (the
  Landing's comes back by itself).

### Playing together

Gates are shared: everyone sees everyone's gates and can step through to any of them. Each player follows The Old
Ways for themselves, though. You can't work a gate, even someone else's, until you've done it.

Thresholds and their twins are shared too. While you're in the Hush and a friend is in the world (or the other way
round), you can't see each other. What you build in the Hush is shared like anything else.

## Spears, crossbows, dodging and parrying

### Weapons

- **Flint Spear** (two sticks and two flint) and **Iron Spear** (two sticks and two iron ingots), at a table. Tap a
  creature to jab it: a spear reaches two blocks further than a sword. Hold to draw it back and let go to throw it.
  It flies in an arc and hits harder the further you drew it back. A thrown spear sticks where it lands, or drops
  where it hit; walk over it to pick it up again. It wears a little with each throw. Spears take Keen and Flame.
- **Crossbow** (three planks, two wheat string, an iron ingot and a stick), at a table. Hold to wind it. That takes
  an arrow (a silver one first), and it stays loaded until you shoot, even put away; a loaded crossbow has a ➶ on
  its slot. Tap to shoot. The bolt flies fast and flat, always hits for 11 (twice that with silver), and goes
  straight through a bulwark's slab.

### Dodging and parrying

- **Dodge** (C, ⤳, or d-pad down): a quick hop the way you're walking, or back if you're standing still. For a
  moment nothing can touch you, not even thorns. Then there's a second's pause before you can dodge again.
- **Parry**: swing at a creature with a sword, spear or axe, facing it, just before its blow lands. The blow is
  turned aside and the creature is left reeling for a couple of seconds. A reeling creature can't guard itself, and
  every hit on it lands half again as hard. A charge is too heavy to parry: get out of the way.

### Creatures that fight differently

- **Hornbacks** are stocky, horned beasts that keep to open ground. From a few blocks off one lowers its horns and
  paws the ground, then charges in a straight line. Step aside or dodge and it runs on past. If it hits you, it
  throws you a long way. If it runs into a wall, it stands dazed. They drop leather.
- **Bulwarks** carry a carved stone slab in front of them, and blows from the front glance off it. Get round their
  side, parry their slow, heavy swing (they haul their arm back first), or shoot them with a crossbow. They drop
  cobblestone, flint and sometimes iron.
- **Stalkers** are lean, striped hunters. They circle you a few blocks off, crouch, then pounce. Move as one
  springs and it lands on nothing, and is slow to gather itself. They drop hide.
- New achievements: **Turned Aside** (parry a blow) and **Headlong** (make a hornback charge into a wall).
- Playing together, everyone sees a creature drawing back, charging or reeling, and a bulwark's slab stops anyone's
  blows.

## Training wolves

A tame wolf can learn three skills, each up to three stars. Treats teach the first two stars; the third only comes
with practice.

### Treats and the whistle

- **Wolf Treat**: one raw fish and one wheat make four, no table needed.
- **Whistle**: a stick and some string.
- Use either one on your own tame wolf to open its panel. There you can:
  - give it a name, which everyone playing with you sees;
  - see its three skills, with stars and progress bars, and teach a lesson (one treat each);
  - give it orders.
- Blow the whistle anywhere else to call every wolf of yours within earshot (96 blocks). Each one drops whatever
  it was doing and comes to you, even if it was told to stay.

### Skills

- **Guard**: each star adds 2 to its bite and lets it go for creatures a little further off. It gets better each
  time it brings a creature down. Told to stay (tap it, or the "Stay and guard here" order), a trained guard keeps
  watch over that spot. It sees off any creature that comes within 8, 10 or 12 blocks, then goes back to its spot.
- **Herd**: "Round up animals" sends it after the ducks, buffalo, alpacas, yaks, pigs and chickens around you
  (20, 28 or 36 blocks off). It gets behind each one and drives it to you, up to 4, 7 or 10 animals in a go. Then it
  tells you how many it brought in. Each one counts as practice. Tame animals and horses are left alone.
- **Track**: pick a scent from the list, and the wolf leads you there. The list can include home (your bed, or where
  you started), your grave, a quest's lost item or shrine, the next step of The Old Ways, buried treasure, and the
  nearest village. It can follow a scent 100, 250 or 600 blocks. If you fall more than 14 blocks behind, it stops and
  barks until you catch up. When you reach the place it howls. Each find counts as a lot of practice.
- Name and training are saved with the wolf.
- New achievements: **Pack Leader** (a wolf reaches three stars in a skill) and **On the Scent** (follow your wolf
  to something it tracked down).

## Earthquakes, floods and wildfires

### Earthquakes

- **Where**: only in the red canyons, now and then.
- **What happens**:
  - First the ground rumbles. Then it shakes for several seconds, and the shaking jostles you about.
  - Rock breaks off the tops of nearby cliffs, tips over the edge and falls. Where it lands it leaves a heap of red sand rubble.
  - A falling rock hurts (a helmet helps).
  - In a cave, stalactites overhead come down too.
- **Staying safe**: keep away from the foot of a cliff while it lasts.

### Floods

- **When**: after a thunderstorm.
- **What happens**:
  - Rivers and lakes near you rise over their banks for a couple of minutes, and the water runs out over the low ground beside them.
  - Crops and plants it reaches are washed away (what they'd drop floats free).
  - Then the water goes back down.
- **Staying safe**: farm on raised beds or behind a low wall if your fields are by the water.

### Wildfires

- **When and where**: in summer, out in the dry grassland or the canyons, a grass fire now and then starts upwind of you. You get a warning saying which way the smoke is.
- **How it spreads**:
  - The wind drives it on over the dry grass.
  - It leaves the ground scorched to bare earth.
  - It stops at bare earth, sand, stone or water.
  - Rain puts it out.
- **Staying safe**: get out of its way, or dig a firebreak a couple of blocks wide across its path.
- **Any fire**: in a dry summer, any fire on dry grass spreads the same way, wildfire or not.

### Also

- Switch all three off in the menu: **Earthquakes, floods and wildfires: on/off**. They don't happen in creative mode.
- New achievements: **Still Standing** (live through an earthquake), **High Water** (see a river burst its banks after a storm) and **Smoke on the Wind** (live through a wildfire).
- Playing together, everyone near an earthquake feels it. What the floods and fires do to the land is shared like any other change.

## Translating the game

All the text the game shows is English in the code, and that English is the key to its translation:

- In the code, text is written as a tagged template: ``t`Wearing ${what}` `` (``T`...` `` in `js/main.js`, where `t`
  is often a local name; ``tn`...` `` in the server). Its key is the text with each `${...}` as `{0}`, `{1}`...
  (`Wearing {0}`). Names and other plain strings from tables go through `tr('...')`.
- `js/i18n.js` does the work. In English nothing is loaded and nothing is looked up.
- `node lang/extract.js` gathers every string (from the code, the data tables and `index.html`) and writes
  `lang/en.json`. Run it after changing any text and commit the file with the change. `node lang/extract.js --check`
  says what's missing or no longer used, and `tests/i18n.js` fails if anything is.
- A translation is `lang/<code>.json`, shaped like `en.json`: `{ "language": "Français", "strings": { "Stone":
  "Pierre", "Wearing {0}": "Vous portez {0}" } }`. The `{0}`s can move about. Text that changes with a number can
  give each plural form, chosen by the first number among its values: `"{0} apples": { "one": "{0} apple", "other":
  "{0} apples" }` (the forms are the language's own: `one`, `few`, `many`, `other`...). A key left out shows in
  English. Add the language to `LANGS` in `js/i18n.js` and it appears in ☰ → **Language**.
- `?lang=pseudo` in the address shows a test language: every string the game knows comes out accented, a third
  longer and in ⟦ ⟧. Anything still plain English hasn't been made translatable, and the extra length shows where
  longer languages would run out of room.
- Messages from the server travel as their key and values, and each player's game translates them.
- Generated names (villages, taverns, isles, rumours) are made of translated parts. Players' own words (names, signs,
  books, chat) are never translated.

## Making mods

Mods are small scripts that add blocks, items, recipes and chat commands, and react to what happens in the game.
A mod is a JavaScript file: no build step, no tools, nothing to install.

### Adding a mod

- Open the menu and choose **Mods…**.
- Add a mod in one of three ways:
  - by its web address,
  - from a `.js` file on your device,
  - or with **The example mod** (`mods/example-mod.js`, a good place to start reading).
- Then press **Reload the game**. Mods are loaded as the game starts.
- Each mod can be switched on and off, or removed. The panel says what each mod added, or why it didn't load.
- A mod can do anything a web page can, so only add mods you trust.
- If a mod stops the game from starting, add `?nomods` to the address to start without any, then remove it.

### A first mod

```js
export default function (mc) {
  mc.addBlock('glow_stone', { name: 'Glow Stone', texture: '#ffe080', light: 13, hardness: 1.2, tool: 'pick' });
  mc.addRecipe({ make: ['Glow Stone', 2], from: [['Cobblestone', 2], ['Torch', 1]] });
  mc.command('heal', () => { mc.player.health = 20; return 'All better'; });
  mc.on('morning', (day) => mc.toast(`Good morning! Day ${day}`));
}
```

A mod can instead export `{ name, version, setup(mc) }` to give itself a name and a version for the Mods panel.

### The `mc` API

| Call | What it does |
| --- | --- |
| `mc.addBlock(key, options)` | A new block. Returns its id. Options: `name`; `texture` (or `side`, `top`, `bottom`); `light` (0–15); `hardness` (seconds by hand); `tool` (`'pick'`, `'axe'`, `'shovel'`); `sound` (`'stone'`, `'wood'`, `'grass'`, `'sand'`, `'glass'`, `'metal'`, …); `shape` (`'cube'`, or `'cross'` for plants); `transparent`; `solid`; `drop` (what it drops instead of itself, or `null` for nothing) and `dropCount`; `onTap(block)` (see below); `id` |
| `mc.addItem(key, options)` | A new item. Returns its id. Options: `name`; `icon` (a texture); `food` (how much it fills you); `stack` (1–64); `about`; `onUse(ctx)` (see below); `id` |
| `mc.addRecipe({ make, from, table })` | A recipe. `make: [thing, count]`, `from: [[thing, count], …]`; `table: true` needs a crafting table |
| `mc.on(event, fn)` | Run `fn` when something happens (events below) |
| `mc.command(name, fn, help)` | A chat command. `/name` typed in the chat (T) calls `fn(args)`; what it returns is shown. `/help` lists them all |
| `mc.find(name)`, `mc.name(id)` | An id from a name (`'Stick'`) or a mod key, and back |
| `mc.toast(text, seconds)` | Show a message |
| `mc.strings(lang, table)` | Words in another language for your mod's own text: `mc.strings('fr', { 'Glow Stone': 'Pierre lumineuse', 'Healed {0}': 'Soigné {0}' })`. Call it before adding the blocks and items it names. Only the player's language is kept |
| `mc.t(key, values)` | Your text in the player's language, if `mc.strings` gave it: `mc.t('Healed {0}', [n])` |
| `mc.log(...)` | Write to the browser's console |
| `mc.player` | `x`, `y`, `z`; `health` and `hunger` (0–20, can be set); `held` (the id in your hand); `give(thing, n)`, `take(thing, n)`, `count(thing)`, `teleport(x, y, z)` |
| `mc.world` | `get(x, y, z)` and `set(x, y, z, thing)` (0 or `'air'` clears it); `top(x, z)` (the highest solid block); `spawn(kind, x, y, z)` (`'pig'`, `'deer'`, …); `day`; `hour` (0–24) |

- **Things**: wherever a block or item is wanted, give its id, its name (`'Cobblestone'`) or a mod key (`'mymod:glow_stone'`).
- **Textures**: a texture can be any of these:
  - a colour, `'#rrggbb'` or `[r, g, b]` (with a little grain on a block);
  - 16 rows of 16 letters with a palette, `{ pixels: ['aabb…', …], palette: { a: '#…', b: '#…' } }` (`.` is see-through);
  - `{ paint(t) }`, to draw it yourself: `t.set(x, y, [r, g, b])` on a block, or a 16 × 16 canvas context for an icon.

**Events**

| Event | Given | When |
| --- | --- | --- |
| `tick` | seconds since the last frame | every frame |
| `morning` | the day number | each sunrise |
| `worldLoaded` | | a world has been opened |
| `blockPlaced` | `{ x, y, z, id }` | you set a block down |
| `blockBroken` | `{ x, y, z, id }` | you broke a block |
| `useItem` | `{ id, target, mob }` | you used what's in your hand; return `true` if you dealt with it |

- **`onUse(ctx)`** runs when you use the item. `ctx` is `{ id, target, mob }`:
  - `target` is the block you're pointing at (`{ x, y, z, id, face }`), or `null`;
  - `mob` is the creature you're pointing at (`{ kind, x, y, z }`), or `null`.
  - Return `true` to use one up.
- **`onTap(block)`** runs when you tap the block. `block` is `{ x, y, z, id, held }`.
  - Return `true` if it did something.
  - Otherwise the tap carries on as usual, for example setting down the block in your hand.

### Ids and saved worlds

- Mods' blocks and items get ids 3800–3999. Each keeps its id in your browser for good, so worlds you save with them still know them.
- If you remove a mod, its blocks and items stay in your worlds, shown as "(mod missing)", until you add it back.
- Playing together, everyone needs the same mods, with the same ids. A mod can pin its ids with the `id` option (`mc.addBlock('glow_stone', { …, id: 3850 })`).
- Mods run on each player's own game. What they change in the world is shared like any other change.
- A mod that throws an error is reported once, and the game carries on.

## Skills

Doing things makes you better at them. Each of ten skills has a level from 1 to 20, raised by doing that thing.
Every level gives a little, and levels 5, 10, 15 and 20 unlock a perk.
- Press **K**, or tap **🏅 Skills** at the top of the guidebook, to see your skills: each one's level, how far it is to the next,
  what trains it and its perks.
- While you train a skill, a small bar above the hotbar shows its progress. Reaching a level pops up in the corner with
  what it gave you.
- Smelters, ovens and machines within 24 blocks of you work with your skill (faster, sometimes an extra product), and
  what they make trains it. Work they do while you're far away, or asleep, doesn't.
- Across all skills you tire less as you grow: hunger drains 0.4% slower for each level gained, up to 30% slower.
- Levels are kept with each world, like your backpack. Creative mode earns nothing.
- Levels take longer as you go: 10 experience for level 2, about 6,300 in all for level 20. A stone mined is 1, an ore 4,
  a log 1.5, a crop harvested 2, a block placed 1, a thing made by a station 1.5; crafting gives more for bigger recipes;
  fighting gives half the damage dealt, and 6 more for a defeat.

| Skill | Trained by | Every level | Perks |
| --- | --- | --- | --- |
| ⛏ **Mining** | Dig stone, ore and earth with a pickaxe or shovel. | +3% digging speed | 5: **Prospector**, 15% chance of an extra ore; 10: **Steady Hands**, digging makes you half as hungry; 15: **Prospector II**, 30% chance of an extra ore; 20: **Prospector III**, 45% chance of an extra ore |
| 🪓 **Woodcutting** | Chop logs and wooden things with an axe. | +3% chopping speed | 5: **Lumberjack**, 15% chance of an extra log for each log; 10: **Forester**, a felled tree leaves you a sapling; 15: **Lumberjack II**, 30% chance of an extra log; 20: **Lumberjack III**, 45% chance of an extra log |
| 🌾 **Farming** | Harvest ripe crops, and butcher farm animals. | +2% chance of an extra crop | 5: **Green Thumb**, fine crops come up half as often again; 10: **Butcher**, farm animals give an extra cut of meat; 15: **Green Thumb II**, fine crops come up twice as often; 20: **Bumper Crop**, another 20% chance of an extra crop |
| 🧱 **Building** | Place blocks. | +1.5% chance a block isn't used up | 5: **Long Arms**, reach a block further; 10: **Sure-footed**, falls hurt half as much; 15: **Long Arms II**, reach two blocks further; 20: **Cat's Feet**, falls hurt a quarter as much |
| 🔨 **Forging** | Craft things in 🎒, at a crafting table or not. | +1.5% chance of keeping an ingredient | 5: **Well Made**, tools and armour wear 15% slower; 10: **Thrifty**, another 10% chance of keeping an ingredient; 15: **Well Made II**, tools and armour wear 30% slower; 20: **Master Smith**, armour blocks 10% more of a hit |
| 🔥 **Smelting** | Smelt and fire things in smelters and kilns while you're near. | +2% speed of smelters and kilns near you | 5: **Good Yield**, 10% chance of an extra ingot or brick; 10: **Banked Fire**, fuel lasts 25% longer; 15: **Good Yield II**, 20% chance of an extra one; 20: **Good Yield III**, 30% chance of an extra one |
| 🍳 **Cooking** | Cook, brew, press, smoke and dry food while you're near. | +2% speed of ovens, pots and presses near you | 5: **Generous Helpings**, 10% chance of an extra portion; 10: **Gourmet**, food fills you 20% more; 15: **Generous Helpings II**, 20% chance of an extra portion; 20: **Gourmet II**, food fills you 40% more |
| ⚙ **Processing** | Run crushers, mills, saws, washers and other machines while you're near. | +2% speed of machines near you | 5: **Efficient**, 10% chance of an extra product; 10: **Keen Eye**, by-products (trace metals, slag...) half as likely again; 15: **Efficient II**, 20% chance of an extra product; 20: **Efficient III**, 30% chance of an extra product |
| ⚔ **Melee** | Fight creatures up close. | +4% damage up close | 5: **Quick Strikes**, swing 15% faster; 10: **Thick Skin**, creatures hurt you 10% less; 15: **Quick Strikes II**, swing 30% faster; 20: **Second Wind**, defeating a creature up close heals you a heart |
| 🏹 **Archery** | Hit creatures with arrows. | +4% arrow damage | 5: **Quick Draw**, draw the bow 20% faster; 10: **Fletcher**, 25% chance an arrow isn't used up; 15: **Quick Draw II**, draw the bow 40% faster; 20: **Fletcher II**, 50% chance an arrow isn't used up |

### Trainers and skill books

Villagers will teach you the skills of their trade, for coins. Lessons are sold as **skill books**, in the trade
panel under the villager's own trades (with a blue **📖 teaches…** label). Hold one and tap to read it: it gives half
of what your next level needs (at least 10), and is used up. A book is worth more early on, while levels come quickly.

| Trainer | Teaches |
| --- | --- |
| Farmer | Farming, Woodcutting |
| Smith, Blacksmith | Forging, Smelting |
| Railsmith | Building, Mining |
| Mechanic | Processing, Building |
| Cook, Fisher | Cooking |
| Guard (by day, with no raid on) | Melee, Archery |

- A lesson costs 3 coins, plus 2 for each level you already have in it, less what a village that likes you knocks off.
- Trainers only teach up to level 12; past that, you know more than they do.
- Old skill books turn up in ruins (any skill), dungeons (melee, archery, mining) and shipwrecks (building, archery), and
  the wandering trader sometimes has one from far away.
- Reading your first earns **Book Learning**. Books can't teach you anything in creative mode, or past level 20.

### Quests

Every village has two jobs going, new every three days. Any of its villagers will offer them: they're at the bottom
of the trade panel, in green, with **Accept**. You can take on three at a time.

| Job | What to do | Reward |
| --- | --- | --- |
| 📦 Delivery | Take a **parcel** to another village 100-600 blocks away, and hand it to any villager there | 3 coins + 1 for every 40 blocks; reputation in both villages |
| 🔎 Lost heirloom | Find a villager's **silver locket**, **pocket watch** or **signet ring**, lost at a ruin or a shipwreck nearby (walk, or swim, up to the spot), and bring it back | 5 coins + 1 for every 40 blocks, and a skill book |
| 🧺 Big order | Bring a lot of one thing: 128 cobblestone, 64 logs, 16 iron ingots, 48 wheat... | 8-14 coins |
| ⚔ Hunt | Defeat some of the creatures troubling the village: gloomlings, thornspitters, mossbacks, cave spiders or cinder moths (not in peaceful) | 4 coins + 2-4 a creature |

- Hand a job in at the village it's for (a delivery at the village it goes to), from the trade panel of any villager.
  Finishing one also earns the village's good opinion.
- Your **quest log** (J, or **📜 Quests** at the top of the guidebook) shows what you've taken on, how far along it is
  and which way to go. Where each job leads is marked 📜 on the world map. You can give a job up from the log.
- A village's bell mentions when it has jobs going. The same jobs come up for a village however often you look, and a
  job you've taken isn't offered again.
- Finish one for **Odd Jobs**, and ten for **Known on Every Road**.

### Signposts and wagons

- **Signposts** stand where each main road leaves a village (outside the gate of a walled city; by the well of a
  village from an older world, which gets its signpost, wagon and tavern the first time you come by too). Tap one to read its
  arms: the four nearest villages within 600 blocks, how far and which way. You can make them too (4 planks and a log
  at a crafting table make 2): one you put up points the way you're facing, and tells the way just the same.
- **Wagons**: every village has a big covered wagon (two blocks wide, three long, on big wheels) on its square, or,
  where the square is too crowded, just off it beside a road. A horse stands between its shafts: a shaggy yak in the
  snowy lands or high in the mountains, a camel in the desert. (A small wagon from an older world is swapped for a
  big one the first time you come by, if there's room.) Tap it to see the villages you've been to (you need to
  have walked into a village once for the wagon to know it), how far each is, the fare and how long the trip takes.
  The fare is 1 coin for every 60 blocks (at least 2), less if the village likes you. Time passes on the road
  (an hour for every 120 blocks), and your smelters, crops and machines at home carry on working as if you'd walked.
- The wagon sets you down on the destination's square, beside its first road out. You leave a horse, cart or boat
  behind. Playing together, the trip doesn't move the clock (it's everyone's): you just arrive.
- **On the road** something may happen, more likely the longer the trip: a cracked wheel (4 planks from your pack
  mend it; without them it costs two hours), a pedlar who gives you something for the company, a passenger with a
  rumour (marked on your map), or an **ambush**: halfway there the wagon stops and creatures come out of the ditch
  (sunlight doesn't drive these off). Beat them all and the wagon goes on, with 3 coins from the grateful wagoner
  (**Road Warden**); wander off or fall and it goes on without you. No ambushes in peaceful, or while playing
  together.
- Ride one for **Room for One More**.

### Taverns and rumours

- Every village, town and city (not a hamlet) has a **tavern**, put up the first time you come by: a long room by a
  road with a bar, barrels and a table, its sign out front with a lantern on a barrel beside the door. A walled city's
  is an inn just outside one of its gates, the hillside cleared for it if need be. Where there's no room to build, the
  tavern serves from a bar on the square, under a red cloth roof on four posts where there's room for one.
- An **innkeeper** in a wine-red robe and apron stands behind the bar all day; tap them (or the bar) to see what's on.
  Of an evening some of the villagers drift over and stand about outside the tavern before going home to bed.
- **Tap the bar** to buy a cider (2 coins), vegetable stew (3), fish pie (4) or pork pie (5), all cheaper if the
  village likes you.
- **Rent a room** (4 coins) in the evening, at night or in a storm to sleep till morning, as in your own bed (you can't
  while something hostile is about). It doesn't move your respawn point. Do it for **Bed and Board**. Playing
  together, a room counts as being in bed: the night passes once everyone is in a bed or a room.
- Playing together, each village's signposts, wagon and tavern are put up once, by the game of whoever is nearest, and
  everyone else finds them standing (and reads the same sign).
- **Hire a companion** (10 coins for 3 days): a sellsword drinks in every tavern (a different one each day), in a
  green travelling cloak and hood, with a sword. Hired, they follow you and fight any night creature near you, and
  trade blows doing it, so they get hurt; out of a fight for a few seconds, their wounds mend. Tap them to make them
  wait somewhere, and again to have them follow. Beaten, they limp back to the tavern you hired them from to mend:
  call in there the next day to bring them along again. Pay at any tavern for 3 more days; when their days are up,
  they go home. One at a time. Do it for **Good Company**.
- **A house of your own**: once a village counts you a **friend**, its tavern will sell you one of its houses (a
  cottage 40 coins, a long house 60, a tall house 70, less for a hero). The family living there moves in with the
  neighbours. Its bed becomes where you wake up, and it's marked on your map (**Home: …**). One house a village.
  Buy one for **A Place of Your Own**.
- **Stand a round** (1 coin, three times a day at each tavern) and the locals tell you what they know. That might be
  a ruin, a wreck, a lighthouse, a volcano, a sunken temple, a sky island, a lair, or a village you haven't been to,
  within about 380 blocks. Now and then it's a chest an old sailor buried. Each place you hear of is marked on your
  world map: a buried chest, just as if you'd read a treasure map. Once they've told you everything near, you get
  tips instead.
- The last eight rumours are kept in your quest log (J) under **Heard in the taverns**, with how far each place is
  from you now. Hear one for **Word Gets Around**.
- **Tales**: almost every innkeeper has a story to tell (it's at the bottom of the tavern panel): someone in their
  family went after a lair long ago and never came home. Hear it, and it goes in your quest log with three steps,
  each marked on your map: find their journal at a ruin or shipwreck near the village (its last pages mark the lair
  on your map), defeat what guards the lair (beaten before counts too), then go back to the tavern and tell the
  innkeeper how the story ends: 20 coins or more, two skill books and a lot of goodwill. Follow one tale at a time
  (it doesn't take up one of your three jobs); each tavern has just the one. Finish one for **How the Story Ends**.
- **The bounty board** (at the bottom of the tavern panel): two bounties at each tavern, new every 3 days, paying
  more than the villagers' jobs. They take up one of your three job places and go in your quest log and on your map:
  - 💀 put an end to the guardian of a lair near the village (coins and a skill book),
  - 👑 beat the Mossback King in an old dungeon near the village,
  - 🛡 ride guard on the wagon to a village you've been to (you ride free, and there's sure to be an ambush on the
    way; not in peaceful). It pays when you get there.
  A lair or dungeon bounty is claimed back at the tavern once its shrine has gone quiet. Claim one for
  **Bounty Hunter**.

## Worlds, creative mode, the map and achievements

☰ → **Worlds…** holds three worlds. Play any of them, start a new **survival**, **creative** or **hardcore** world in a slot,
**Export** a world to a file (to keep it, or move it to another device) and **Import** one into a slot.

In **creative mode** you can't be hurt or get hungry, blocks break at once and are never used up, and 🎒
has a **palette** of every block and item (the recipe search filters it). Press F (or 🕊) to fly. The
**copy wand** (in the palette) copies builds of up to 32,768 blocks: tap one corner, then the opposite corner,
then tap wherever you want copies. Made a mistake? **Ctrl + Z** (or the ↶ button) undoes your last place,
break or paste, up to 64 steps back. Switch a world between survival and creative under ☰ → Game mode.

**Blueprints** keep a build to make again, in any world. Craft **blank blueprints** (4 paper, a blue dye and a book
make four) and, holding one, tap two corners of a build (or tap once just after copying it with the copy wand). Name
it, and the blueprint keeps the build, up to 32 × 32 × 32, with which way each block faces, its shapes, the writing on
its signs and the designs on its banners (not what's inside chests or machines). Hold a saved blueprint and a ghost
of the build follows your aim, starting at the block you aim at and stretching away from you: **X** (or ⟳ Turn)
turns it and **H** (or ⇋ Flip) flips it. Tap to set it down. In creative it's built at once, and undo takes it back.
In survival it stays a ghost, and every matching block you place in it fills it in (turned the ghost's way). Carry a
**builder's satchel** (3 leather, 2 string, a blue dye) and it fills the ghost from your inventory, four blocks a
second, while you're within 8 blocks. Over the hotbar, a list shows what the nearest ghost still needs (green where
you carry enough). Ghosts are saved with the world; clear one with its ✕, or by holding break with a blueprint in
hand. A **blueprint book** (a book, 2 blue dye and a leather) keeps up to 54 blueprints. Use it to export one as a
small `.mcbp` file or as a code to copy and paste, and to import one into any world (in survival, onto a blank
blueprint). Blocks from mods are kept by their mod's name; where that mod isn't loaded they come in as a magenta
placeholder block. Playing together, ghosts are shared, and filling one in is ordinary building.

**Building shapes and paint.** Every material with slabs also has **vertical slabs** (6 from 3 blocks on a table, or
one from a slab): tapped onto a block's side one stands against it, tapped onto a top it goes on the far side, and a
second into the open half makes the full block. **Roof shingles** come in oak, tarred wood, slate, terracotta and
copper, each as a block, slab, stairs and vertical slab. Slate lies in pockets in the deep, and copper shingles weather
to green over the in-game years. Houses a village builds from now on are roofed in shingles. A **paint roller** (a
wool and two sticks) repaints coloured blocks where they stand: drop a dye onto it in your inventory to load 32 coats,
then tap wool, carpet, stained glass and panes, terracotta, glazed tile, painted planks, polymer, a door or a banner's
cloth. Sneak-tap to paint the 3 × 3 patch facing you.

The **world map** (M, ☰ → World map, or tap the corner map) shows all the land you've explored. Drag to look
around, pinch or scroll to zoom, and tap to put down a waypoint (or tap one to take it away). Waypoints show
on the hand-held map too.

A **cartography table** (4 planks, 2 paper, a compass) copies your map onto a paper as a **chart**, with the land
round you and your waypoints. At the table you can copy a chart, bring one up to date, lock one so it stays as it is,
merge several into one, and rename your waypoints. Tap with a chart to add its land and waypoints to your own map,
so a chart handed to a friend shares them.

☰ → **Guide & achievements** lists 89 achievements for each world (with a pop-up as you earn them) and a short
guide to how everything works.

## Recent fixes

- Leaves from a fruit tree drop that fruit tree's saplings, not oak saplings.
- Plants grow more slowly: crops take about 10 minutes (most of a 12-minute game day) to ripen, saplings about 15 minutes to grow
  into trees, and fruit about 10 minutes to come back. Rain, bees and sprinklers still speed them up, but less,
  and nothing grows almost at once any more. A night's sleep grows plants the same as the time it skips.

## Clothes

Four clothes slots sit under the armour slots in 🎒: **hat, coat, legs and feet**. Clothes are only for looks:
they're drawn over whatever armour you wear, and the armour still counts. Put a piece in its slot, or tap
holding it to put it on. Others see what you wear, and so do photo mode, the third-person view and armour
stands (which take your clothes along with your armour, and give them back).

- **Making them.** Tap a loom holding anything but a banner. Pick a colour, then a piece: each takes wool (a
  flower crown takes three flowers instead) and one dye of the colour, except white, which needs none.

  | Slot | Pieces (wool) |
  | --- | --- |
  | Hat | brimmed hat (2), woolly hat (1), hood (2), flower crown (3 flowers), cap (1), top hat (3) |
  | Coat | long coat (5), short jacket (3), apron (2), cloak (4), waistcoat (2), robe (6) |
  | Legs | trousers (3), shorts (2), skirt (2), long skirt (3), breeches (2), kilt (2) |
  | Feet | boots (2), sandals (1), clogs (1), slippers (1), tall boots (3), shoes (1) |

- **Recolouring.** Come to the loom holding a piece and dye it another colour (a dye), or drop a loaded paint
  roller on it in 🎒 (a coat of paint).
- **Workers' clothes.** Village workers sell their own: the farmer's straw hat, the cook's chef's hat, the
  mechanic's goggles, the smith's apron (blacksmiths and smiths), the cleric's robe, the harbourmaster's coat, the
  guard's tabard (from the blacksmith) and the fisher's boots.
- **A cape.** A banner in the coat slot hangs down your back as a cape, with its design.
- Making your first piece earns **Dressed the Part**.

## Version history

- **Water in sixteen levels, and a real tide (F10)**: flowing water now runs 15 blocks from its source, in sixteen
  levels, a sixteenth lower each block (running water in older saves carries on in the new levels). The tide is
  redone: at high tide the sea rises a block over everything within 64 blocks of the shore (all of a smaller lake)
  and runs out over the beach up to 15 blocks, flooding through plants, bushes and leaves (lily pads float up on it),
  instead of a two-block ring around the shore that left holes and
  stray patches in lakes. Each game works the tide out for itself, a little each frame, and it's never saved or sent,
  so old tide water in saves and on servers is cleared.
- **The desktop app (F9)**: Minicraft for Windows, macOS and Linux, running offline from its own files with its
  storage in the app's data folder; **Host a game** runs the multiplayer server inside the app for others on your
  network; real save and open dialogs; F11 for full screen, and no browser keys in the way. Version tags build the
  installers into a draft GitHub release. Also: the server's console has a `stop` command (saves, then stops).
- **Ready for translation (F8)**: every word the game shows (the page, menus, blocks and items, toasts, quests and
  the tavern, the guidebook, skills, achievements, death messages and captions) now goes through one translation
  step, with the English listed in `lang/en.json`; a Language setting that follows the browser; the server's
  messages sent as keys so each player reads them in their own language; and mods can add their own words. English
  only for now. Also: the skills window fits a phone at the biggest interface size.
- **Clothes, battery saver and interface size (F7)**: four clothes slots over your armour (hats, coats, legs and
  feet), 24 pieces made at a loom in any dye colour, recoloured there or with the paint roller, the village
  workers' own clothes to buy, and banners worn as capes, seen by everyone and on armour stands; a battery saver
  (30 fps, 10 in menus, a resolution level lower and the Low preset's effects, or auto when the battery runs low);
  and an interface size slider from 75% to 150%.
- **Two new guardians (F6)**: the Bellwarden, a drowned bell that wakes in a sunken temple once its vault is open
  (tolls that steal your air, sweeping chains, lanterns put out, bubble vents to breathe at), leaving its clapper for
  a tidal hammer and a bronze bell everyone hears; and the Squall, which comes for an emptied sky island in a
  thunderstorm (lightning drawn to metal armour, a core that can be hurt only while lit, gusts, a split), leaving its
  storm core for stormglass and a weather charm. Both come back a year on, stronger, and are shared fights.
- **Weather, crops and the coast (F5)**: a barometer and a weathervane that forecast the weather (and signal it);
  frost and hail that hurt tender crops, and fleece covers to keep them; tides on the shore; rock pools with mussels
  and sea glass; hot springs to bathe in; and a cartography table for charts to copy, merge, lock and share.
- **Building tools and shapes (F4)**: vertical slabs in every slab material; roof shingles in oak, tarred wood,
  slate (from new slate pockets in the deep), terracotta and copper (which weathers green), as blocks, slabs, stairs
  and vertical slabs, with villages' new houses roofed in them; and a paint roller that repaints coloured blocks in
  place, one at a time or 3 × 3.
- **Blueprints (F3)**: save a build (up to 32 × 32 × 32, with its signs and banners) on a blueprint, and build it
  again, turned or flipped, in any world. In creative it appears at once (and undo takes it back); in survival it's
  a ghost to fill in by hand or with a builder's satchel, with a list of what's still missing over the hotbar. A
  blueprint book keeps them, and shares them as a `.mcbp` file or a code to paste. Playing together, ghosts are
  shared.
- **Performance II (F2)**: new land is made and lit in the background, so walking and flying no longer jerk as it
  loads. Every chunk is drawn in a few big batches (a handful of draw calls, not one or two a chunk), and caves you
  can't see into aren't drawn at all: underground, most of the surface drops out too.
- **Performance I (F1)**: chunks are meshed in 16-high sections, so an edit re-meshes only the part it touches, and
  only the sections in view are drawn. That draws 22–60% fewer triangles at view distance 6. Creature models draw
  about half as many pieces, and creatures past the fog aren't drawn. Distant land is coarser further out. Browser
  tests now live in `tests/`.
- **Hush polish (R6)**: a map of the Hush (your map opens on it there, with the spires marked), a guidebook chapter
  for the Hush and five new achievements. Going between the realms was measured at about 1.3 to 1.5 seconds, with only
  the realm you're in kept loaded.
- **The Vigil (R5)**: the Hush's quest. Five shard spires to light with star motes (caught in glass jars) and hold
  against waves of echoes and hushwings; lit spires keep the dark away. With all five lit the Unlit comes down to the
  Landing: it splits off shades, drinks the light from lamps to heal, and calls up the mist. Beat it for the Dawnstone
  (no creatures spawn near it) and the Hushblade, and again a year on, stronger. Shared spires and a shared fight when
  playing together.
- **Life in the Hush (R4)**: the Hush's own creatures: mist moths (mistcloth, drawn to lantern light), driftbacks
  to ride, echoes that walk your path a few seconds behind you, hushwings that sweep you off edges, and the Quiet One,
  who trades in pictures. Gleam tools and armour, the mist glider and mist cloak, star motes, throwable lantern pods
  and the Hush Lantern.
- **The land of the Hush (R3)**: the Hush gets its land: islands of every size at many heights, old arch bridges,
  lantern groves, still pools of quietwater (which never flows), echo halls with chests, and gleam ore. Hushstone
  bricks and arch stone with slabs, stairs and walls, lanternwood, lantern pods and lamps. The mist sea slows your
  fall and gives you back; the breath follows the world's clock; sound is muffled there and beds do nothing.
- **Thresholds (R2)**: a second portal key turns an attuned waygate into a threshold, with a pale gold ring. Step
  through to its twin in the Hush, at an eighth of its x and z, and back. The Landing has a threshold too. Players in
  the other realm aren't seen. See [Thresholds](#thresholds).
- **The Hush (R1)**: the realm behind the waygates now exists, out past the edge of the world: hushstone islands
  under a still twilight sky. For now it's reached from the menu in creative mode. See [The Hush](#the-hush).
- **Mods**: a simple mod API. A mod is one JavaScript file that adds blocks, items, recipes and chat commands, and
  reacts to what happens. Add mods in the menu (**Mods…**). See [Making mods](#making-mods), and `mods/example-mod.js`.
- **Hazards**: earthquakes shake the red canyons and bring rock down off the cliffs, rivers flood after
  thunderstorms, and wildfires sweep the dry summer grassland with the wind. Each can be switched off. See
  [Earthquakes, floods and wildfires](#earthquakes-floods-and-wildfires).
- **Wolf training**: wolf treats and a whistle. Name your wolves and train them to guard a spot, round up animals
  and drive them to you, or track a scent (home, your grave, quests, treasure, villages) and lead you there. See
  [Training wolves](#training-wolves).
- **Combat depth**: spears to jab or throw, a crossbow that stays loaded, a dodge and a timed parry, and three new
  night creatures that fight differently: hornbacks charge, bulwarks hide behind stone slabs, and stalkers circle and
  pounce. See [Spears, crossbows, dodging and parrying](#spears-crossbows-dodging-and-parrying).
- **Waygates**: carved stone gates that link up with each other. Follow The Old Ways (three waystone shards, at
  ruins, wrecks and a dungeon) to learn the portal key, then set a key into each gate to attune it and step through
  to any other. See [Waygates](#waygates).
- **Banners and flags**: dye banners and add up to six of 22 patterns at a loom, then name them. Stand them up,
  hang them on walls or fly them as flags from flagpoles, where they ripple in the wind. Named ones mark the map. See
  [Banners and flags](#banners-and-flags).
- **Writing and music**: books to write, sign, read, set on lecterns and print; five instruments to play and record
  onto music rolls; music boxes; and note blocks that play on a tap or a signal. Old books turn up in chests. See
  [Writing and music](#writing-and-music).
- **Server admin**: a password to join, **operators**, names that stay with their players, a **whitelist**,
  **kick**, **ban** (for good or for a while), **mute**, **protected areas**, `/tp`, `/time`, `/weather`, `/pvp`,
  a welcome message, commands typed into the server's window, and a log of what operators do. See
  [Running a server](#running-a-server).
- **Accessibility and a guided start**: sound captions, colour-blind friendly colours, three text sizes, hold or
  toggle for sprint and sneak, and a card that walks new players through their first ten minutes. See
  [Accessibility](#accessibility) and [Getting started](#getting-started).
- **The deep**: a whole layer of world under the old bedrock, with 90-block caverns, moss and glowing fungus,
  cobalt, lost halls and the creatures that live down there. See [The deep layer](#the-deep-layer).
- **Sea voyages**: a **great sea** along one side of every new world, with large islands and their villages;
  **isles** out at sea (harbours with a harbourmaster, castaways' camps, and treasure isles
  with a chest buried under an X), **palm trees** and coconuts, **oyster beds** and pearls, **sea charts**, a
  **sailing ship** that runs before a daily wind, the **sea serpent** and its scales, and the **tide charm**.
  See [Isles and sea voyages](#isles-and-sea-voyages).
- **Settlements and risen guardians**: found a **settlement** of your own with a founding stone: build homes (a
  bed under a roof) and settlers move in, work, trade, and bring what they make to the stone each morning. Beaten
  guardians, the Mossback King, the lair guardians and the Gloam, **rise again** a year later, stronger each time,
  for richer spoils. See [A settlement of your own](#a-settlement-of-your-own) and
  [Risen guardians](#risen-guardians).
- **Shared star**: playing together, the Fallen Star is one quest for everyone: one crater, one Gloam, and
  everyone near it shares the win. A night creature whose player falls is taken on by the next player's game
  rather than frozen. A new guidebook chapter, **The Fallen Star**, opens early and leads from your first lair to
  the end.
- **Gaps C**: **The Fallen Star**, a quest to end on: bring the three lair guardians' relics together into a
  Star Key, find the Starfall crater, and face **the Gloam** after dark, a new boss in three phases. Win the
  Starlight Blade, a kinder night, and an ending screen. See [The Fallen Star](#the-fallen-star).
- **Gaps B**: **death stakes**: new worlds leave a grave where you fall holding everything you carried (less a
  quarter of your coins); or keep everything, or play **hardcore** with one life. **Companions**: hire a sellsword at
  any tavern to follow you and fight. **A house of your own**: buy one in a village that counts you a friend, and
  wake up there. See [When you die](#when-you-die) and [Taverns and rumours](#taverns-and-rumours).
- **Version 50** (in progress): **villages, stage 3**: the people. Each villager has a bed of their own and the
  same people come out each day; grown-ups go off to work at the church, the workshops, the fields and the market
  stalls, with new trades (blacksmith, railsmith, mechanic and cook); men and women dress apart; children grow up
  and take up a job; guards patrol the towers, gates and square and fight off night creatures. **Stage 2**: buildings. Homes with beds (cottages, long houses and tall
  two-floor houses, in timber, brick, stone or sandstone by the place and the land), a church with a tower, a
  smithy, a railsmith's and a machine shop, market stalls on the square, guard towers in towns, and walls with
  gates and towers round cities. **Stage 1**: Hamlets, villages, towns and cities, with a cobbled square,
  roads that keep to a gentle slope and bridge rivers, side streets and street lamps in towns and cities, and
  houses, fields and empty plots for growing into along the roads, all on levelled ground that blends into the
  land. Only in new worlds and land you haven't explored yet. See
  [Hamlets, villages, towns and cities](#hamlets-villages-towns-and-cities).
- **Version 49** (in progress): **skills**. Mining, Woodcutting, Farming, Building, Forging, Smelting, Cooking,
  Processing, Melee and Archery level up as you do them (K, or 🏅 Skills in the guidebook), each level giving a
  little and every fifth a perk: more ore, logs and crops, faster digging and machines, blocks not used up, longer
  reach, softer falls, tools that last, more filling food, harder hits, quicker swings and arrows that come back.
  Hunger drains slower as your skills grow. See [Skills](#skills).
- **Version 48** (in progress: speed): the world's shader is built with only the graphics effects that are
  switched on, so with effects off it is much faster again (about 5× in tests, faster than Version 45). With
  every effect off, the sun's shine on metal, ice and wet ground is off too; it's back from Low up. Changing a
  graphics setting can pause the game for a moment while the shader is rebuilt. A **Resolution** setting
  (☰ → Graphics): Auto draws phones at 1 pixel per screen point rather than 1.5 (about half the pixels on a
  sharp phone screen) and draws fewer while the game runs slowly, before the Auto graphics preset turns
  effects off; or pick a fixed level from 0.5× to 2×. Performance info shows the resolution in use.
  Chunks are now built in background workers, so walking into new land no longer stutters while their
  blocks are turned into triangles (browsers without module workers build them as before, twice as fast).
  Path tracing no longer washes everything out white: the light caught in the air was far too strong over
  long distances (it streaked like blowing sand as you moved). It now gives a light haze outdoors, and
  sunbeams still show in dark halls and under trees.
  Lighting tweaks: volumetric god rays are strongest at sunrise and sunset and faint in the middle of the day
  (they washed the afternoon out), and by night the moon casts faint blue-white rays of its own. With
  volumetric god rays, **Sun ray strength** and **Moon ray strength** sliders (0–200%) appear under the
  God rays setting. Torch light
  shafts are gentler, warmer (firelight, not white), no longer hang like fog round a bare torch, and have a
  **strength** slider (☰ → Graphics, 10–200%). With traced lighting, a wall the sun reaches from the side is
  no longer darkened by blocks overhead. Colour bleed no longer outlines hills against the sky. Live mirrors
  no longer flicker with stripes of the mirror's own face when seen straight on from a distance.
  Guidebook: once a chapter is open, the recipes its goals call for are always listed in 🎒, even before you
  carry the metal that would normally reveal them (the blast smelter and steam engine could stay hidden, and
  stop Steam and Steel). The Steel goal now explains fire bricks.
  On a Chromebook, a two-finger tap on the touchpad (its right click) now places blocks.
- **Version 47**: **volumetric god rays** (a third God rays setting: sunbeams in the air through roofs,
  windows and trees, from any angle, coloured by stained glass; classic stays for slower computers);
  **Cloud shadows**; path tracing: lava and every nearby light (in the sun too) light what's round them,
  reflections on metal, ice, glass, wet ground and water, and light in the air (sunbeams, the glow round lamps
  and lava).
- **Version 46**: **mirrors** (live reflections, joined across a wall of them; a **Live mirrors** switch in
  ☰ → Graphics), **security cameras** and **monitors** (joined into big screens, each tuned to a camera);
  light through **stained glass** takes on its colour (torch light always, sunlight with sun shadows on);
  softer sun shadow edges the farther a shadow falls (high sun shadows); sun glints on metal, ice and glass,
  and on wet ground after rain; a **Colour bleed** switch in ☰ → Graphics;
  **blocks** of every metal (9 ingots each, and back);
  **Torch light shafts** (a slider in ☰ → Graphics: light hanging in the air around the nearest lights, cut into
  beams by bars, doorways and pillars, and coloured by stained glass they shine through);
  **Traced lighting** (exact block shadows from the sun, shade in corners, sky light and reflections, traced
  through a 3D copy of the blocks around you);
  **Path tracing (WebGPU)** (sun, sky, bounced light and the nearest lights all traced, with animals and you
  traced at your real shape, slabs, stairs and fences casting their true shadows, and light coming through glass,
  stained glass and water);
  placing a gearbox or electric motor no longer turns it into a clutch or solar panel; a metal recipe
  (like the iron-banded chest) shows once you have that metal's plates, or everything it needs, not only its ingots.
- **Version 45**: gears mesh at corners (axles at right angles) and large gears mesh in pairs; a **Distance
  fog** switch in ☰ → Graphics; your own shadow in first person; in survival a short pause after each block
  breaks while you hold on, so you don't dig the one behind it by accident; closing a window with its key
  (E, M, G) takes the mouse back for looking, as its ✕ does; steel, stainless steel, tungsten and uranium need a blast
  smelter (or an electric smelter or arc furnace), not a plain smelter; a torch's flame glows the same on all four sides,
  and the fire in a lit oven, smelter or kiln glows (and blooms) like a flame.
- **Version 44**: the **glider** (wear it, jump in mid-air to open it, ride warm air over fires and lava);
  the sea comes alive: deep ocean in tall worlds, coral reefs, sea grass and kelp, schools of fish, jellyfish,
  sea turtles and dolphins; the **record player**; the **armour stand**; and **undo** in creative mode.
- **Version 43**: a taller world. Worlds are now 128 blocks high. New worlds sit higher, with the sea at 56,
  far deeper rock, caves and ore below it, and mountains to 116; worlds made before keep their ground as it was
  and gain 64 blocks of building room above. Clouds moved up to 136.
- **Version 42**: sprinting (double-tap forward, R, or push the touch stick past its rim); a PvP switch for
  multiplayer, the host's to flip; distant land: a blocky sketch of the world past the loaded chunks, out to
  the horizon.

- **Version 41**: only the shining parts of a light glow (uranium ore's flecks, not its stone); glowing plants
  lose a faint outline; you point at what's really in a cell (a torch's stick, a ladder, a flower), so you can
  aim past it, and the outline fits it; clouds; tall plants sway as one.

- **Version 40**: torch flames, lantern glass, lamps and other lights glow (and bloom), and look lit in
  daylight; a **Torch shadows by day** option; closing a window with its ✕ takes the mouse back for looking.
- **Version 39**: playing together grows up: a host keeps the time and weather for everyone, chests, machines,
  signs and frames are shared, crops, machines and creatures are run by the nearest player's game and seen by
  all, pets stay with their owners, things on the ground are shared (one player gets each), and the night
  passes when everyone's in bed.
- **Version 38**: you see what you hold (and your arm), your own character in a third-person view (V) with
  a choice of looks, working sounds for every machine, graphics presets with an Auto setting, gamepad support,
  ripples, wakes and splashes on the water, and playing together through the new Node.js server.
- **Version 37**: more fancy graphics: a low-cost setting for sun shadows, torch shadows for up to 50 lights
  with a redraw-rate slider, god rays, swaying leaves and plants, water reflections and an underwater ripple.
- **Version 36**: optional fancy graphics in the ☰ menu, all off by default: sun shadows, shadows from the
  nearest 1 to 5 torches and lamps, bloom, a water
  surface with waves, reflections and sun glints, water refraction, and caustics under sunlit water.
- **Version 35**: the carpenter and crates (9 of a thing to a crate, 64 crates to a slot), the distillery (whisky,
  rubbing alcohol and bandages, biofuel), things that don't fit in a full inventory drop at your feet instead of
  vanishing, bats can be swatted, bat guano (fuel, saltpetre, fertiliser), tooltips in crafting lists and machine
  windows, and a fix for the view sometimes spinning round when you move the mouse.
- **Version 34**: pork and chicken from farmed pigs and chickens, cream, ice cream and ice lollies, vinegar and
  pickles, smoking in the chimney, the drying rack, oven dishes (pizza, carrot cake, pumpkin bread, cheesy jacket
  potato), toffee and honey candy in the mould, coffee, rice and chillies and their dishes, treats at the market
  stall, and festival food contests.
- **Version 33**: cocoa trees, cocoa beans and powder, chocolate milk and hot chocolate, melted chocolate and the
  chocolate mould, chocolate bars, chocolate cake (eaten a slice at a time), chocolate cookies and cherries.
- **Version 32**: rubber and polymers (tree taps, latex, rubber, hide glue, the polymer press), insulated wire
  and the wire power limit, coloured polymer blocks, lumen panels, bounce pads, padded boots, polymer tools
  and the polymer boat, and demolition charges with a detonator.
- **Version 31**: bee breeding (bee scoops, bee houses, sixteen kinds of bee and their mutations, frames), the
  comb centrifuge, and honey drops, propolis, pollen, royal jelly, mead, honey cake and honeyed apples.
- **Version 30**: logistics signals (the stock sensor pipe and junctions that pause), liquid pipes, courier
  drones, liquid returns and sinks, bottlers, and drone pads that keep their networks loaded.
- **Version 29**: the guidebook, generated music, and logistics pipes.
- **Version 28**: ore washing, trace metals, slag, sieves, charcoal piles, cobblestone generators, machine
  upgrades, horse gear, honey varieties, fine crops and shows, bait and fish traps, chest boats and tenders.
- **Version 27**: horses and stables, village requests and reputation, festivals, new crops, cider and berry wine,
  cellars, kilns, rope ladders and bridges, canal locks, caves, and photo mode.
- **Version 26**: village life and market stalls, thunderstorms, more crops and crop rotation, the winery and
  cheese press, sunken temples and sky islands, diving gear, radios, a sorting machine, trains, fireplaces,
  pinned recipes and auto-refill.
- **Version 25**: decorating, fruit trees, the cooking pot, greenhouses, scarecrows, lighthouses, explorer and
  treasure maps, mist and snow, deer, owls, bats, fireflies, the apiary, belts, pneumatic tubes, cable cars, and
  inventory shortcuts.
- **Version 24**: bookshelves, the journal and compost, nuclear waste and radiation, tesla coils, electric fences,
  the arc furnace, the freezer, ziplines, boats, balloons, rail stations, volcanoes, ruins, shipwrecks, meteorites,
  cats, chickens, pigs, riding buffalo, and quick-stack.
- **Versions 19–23**: caves, enchanting and survival, signals, item logistics, drive belts, tanks, farms, the
  electricity grid, electric machines and tools, the 32 × 32 atlas, uranium and the reactor, and chainsaws and books.

## Code layout

| File | Purpose |
| --- | --- |
| `js/blocks.js` | Block & item definitions, break times, drops, recipes |
| `js/textures.js` | Procedural texture atlas, item icons, break cracks |
| `js/terrain.js` | Chunk-by-chunk terrain generation (every block is a pure function of seed and position) |
| `js/villages.js` | Village plans (sizes, roads, bridges, plots, houses, fields, levelled ground, city walls) and putting them into chunks |
| `js/buildings.js` | Village buildings: homes with beds, church, smithy, railsmith, machine shop, guard towers, market stalls |
| `js/world.js` | Chunk streaming, sunlight and torch light propagation across chunks, sending chunks to be meshed (in workers) and showing the results, water flow, raycasting |
| `js/mesher.js`, `js/mesh-worker.js` | Chunk meshing (face culling + AO + smooth light, separate water mesh) from a snapshot of a chunk and its border; the shapes of fences, walls, wires, stairs and water surfaces. The worker runs it off the main thread. Also which faces of each 16-high section can see each other, for cave culling |
| `js/gen-worker.js`, `js/light.js` | New land made and lit off the main thread: the worker sets up a generator like the game's and makes each chunk; `light.js` lights a chunk by itself (the world then joins the light up across chunk borders) |
| `js/batch.js` | Every chunk's meshes drawn as a few batches (one draw call each): each 16-high section a piece of one, checked against each camera's view and the cave culling before it's drawn |
| `js/blueprints.js`, `js/ghosts.js` | Blueprints: reading a build out of the world, turning and flipping it (each block finds its turned self among the blocks like it), the `.mcbp` file and its paste code; and drawing ghosts and the preview, one instanced mesh each |
| `js/store.js` | Saving edited chunks to IndexedDB, per world slot (16 bits per block; older one-byte chunks are widened as they load) |
| `js/legacy.js` | The old 128 × 128 generator, used once to migrate old saves |
| `js/held.js` | What you hold: blocks and items as solid shapes, your arm (first person) and your character (third person, and other players) |
| `js/ripples.js` | Rings, wakes and spray on the water |
| `js/net.js` | Multiplayer: talking to the server and showing the other players |
| `server/server.js` | The multiplayer server (Node.js, no packages): serves the game and keeps the shared world, its admin settings and commands |
| `desktop/main.js`, `desktop/preload.js` | The desktop app (Electron): serving the game from its own files at `app://minicraft/`, its window and keys, save dialogs, and hosting (running `server/server.js`); the preload gives the page `window.desktop` and nothing else |
| `js/i18n.js`, `lang/` | Translation: `t`/`tr`, plurals, the language picker and the test language; `lang/en.json` and `lang/extract.js`, which makes it |
| `js/writing.js` | Books and music rolls as data, shared by the server and the game: the limits, the checks, the codes, and the old books found in chests |
| `js/heraldry.js` | Banner designs as short codes, shared by the server and the game: the patterns, checking a design, and drawing one |
| `js/tunes.js` | The instruments' sounds and playing back a roll |
| `js/admin.js` | Rules the server and the game share: protected areas, what counts as using a block, ban and mute times |
| `js/player.js` | Player physics, collision (with half-height blocks and stepping up stairs) and swimming |
| `js/mobs.js` | Animals, pets, the trader, night creatures and the Mossback King: box models, behaviour and hunting, physics, spawning, difficulty |
| `js/arrows.js` | Arrows and thorns: flight, hits, sticking in blocks, pick-up |
| `js/fishing.js` | Fishing: the bobber's cast, bites and the line |
| `js/stations.js` | Ovens, smelters, blast smelters, chests, the auto-crafter and the shaft-driven machines that make things: their contents, fuel, recipes and cooking |
| `js/kinetics.js` | Water wheels, windmills, shafts, gears, gearboxes, clutches, gear shifts, flywheels and drive belts: power networks, gear ratios, load, and the turning models |
| `js/machines.js` | Pumps, pipes, valves, tanks and sprinklers, drills, filament lamps, hoppers, collectors, ejectors, belts (splitting and sorting), bucket elevators, sensors (observers, gauges, power meters, daylight sensors, item counters), the farm machines, quarries, spawners and teleport pads |
| `js/logic.js` | Copper wire and the logic blocks: inverters, delay blocks and latches |
| `js/electric.js` | Electricity: generators, solar panels, wind turbines, wire and cable, grid batteries, and what runs on it (lamps, pulverizers, smelters, chargers, motors, teleport pads, quarries) |
| `js/carts.js` | Minecarts and storage carts: rolling along rails, slopes, powered and loader rails, rail stations, riding |
| `js/vehicles.js` | Boats, sailing ships and hot-air balloons: floating, rowing, sailing with the wind, rising on coal, and riding |
| `js/signs.js` | Sign text (and its colour) and the panels that show it |
| `js/frames.js` | Item frames: what each holds, the pictures in them, and hopper filters |
| `js/weather.js` | Rain, snow and sandstorms: when they come, and the falling particles |
| `js/minimap.js` | The map you hold: the land drawn from above |
| `js/drops.js` | Loose items on the ground: throwing, bouncing, pick-up, and riding belts or dropping into hoppers |
| `js/worldmap.js` | The full-screen world map: explored chunks, panning, zoom and waypoints |
| `js/achievements.js` | The list of achievements |
| `js/logistics.js` | Logistics pipes: building networks, providers, crafting chains, suppliers, sinks, extractors, and items in transit |
| `js/guidebook.js` | The guidebook's chapters and goals |
| `js/skills.js` | Skills: their levels, experience and perks (main.js hands out the experience and applies them) |
| `js/music.js` | The generated music and its moods |
| `js/bees.js` | Bees buzzing around their hives |
| `js/apiculture.js` | Bee breeding: queens at work in bee houses, combs, young bees and mutations |
| `js/birds.js` | Crows that come down to eat ripe wheat, and the scarecrows that keep them off |
| `js/critters.js` | Owls, bats and fireflies |
| `js/sealife.js` | Fish, jellyfish, sea turtles and dolphins |
| `js/paintings.js` | Paintings: the pictures and the panels that show them |
| `js/sky.js` | Day/night cycle: sky colour, fog, sun, moon, stars, world brightness |
| `js/farland.js` | Distant land: a blocky sketch of the terrain past the loaded chunks, built from the generator a few tiles at a time |
| `js/sound.js` | Web Audio sound effects |
| `js/controls.js` | Touch joystick / look / tap / hold, plus desktop input and key bindings |
| `js/inventory.js` | 36-slot inventory |
| `js/mods.js`, `js/modboot.js` | Mods: loading them before the game starts, the `mc` API they're given, their ids, and running their events and commands |
| `mods/example-mod.js` | An example mod |
| `js/main.js` | Rendering, game loop, HUD, crafting UI, saving |
