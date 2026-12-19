// The guidebook: chapters of goals that lead you through the game, from your first log to a nuclear reactor.
// Goals tick themselves off as you reach them (main.js checks them about once a second), and each has a small
// reward to claim. A chapter opens once enough of the one before it is done.
//
// A goal's `check` is one of:
//   { has: id }            have one in your inventory (or [id, ...]: any of them)
//   { count: [id, n] }     have n of it at once
//   { ach: 'id' }          earn that achievement
//   { fn: 'name' }         a test main.js knows (see GOAL_TESTS there)
//
// A goal may end with a list of more items whose recipes it needs (`shows`). Once a chapter is open, the recipes
// for everything its goals name are listed in 🎒 even before you carry the metal or part that would reveal them.
import * as B from './blocks.js';

const shaft = B.kineticId('shaft', 0), gear = B.kineticId('gear', 0);
const has = (id) => ({ has: id }), count = (id, n) => ({ count: [id, n] }), ach = (id) => ({ ach: id }), fn = (name) => ({ fn: name });

// [id, chapter title, chapter it follows (or -1), [goals]]; a goal is [id, name, check, hint, [reward id, n], shows?]
const CHAPTERS = [
  ['start', 'First Steps', -1, [
    ['log', 'Timber!', has(B.LOG), 'Hold still on a tree trunk to punch out a log.', [B.APPLE, 2]],
    ['planks', 'Planks', count(B.PLANKS, 8), 'Open 🎒 and turn logs into planks: four from each.', [B.STICK, 8]],
    ['table', 'A Place to Work', has(B.TABLE), 'Make a crafting table from planks in 🎒, then put it down and tap it to make tools.', [B.PLANKS, 8]],
    ['woodpick', 'Wooden Pickaxe', has(B.WOOD_PICK), 'Planks and sticks at the table. Now you can dig stone.', [B.TORCH, 4]],
    ['stonepick', 'Stone Age', has(B.STONE_PICK), 'Cobblestone and sticks make a tougher pickaxe that can mine iron.', [B.BREAD, 3]],
    ['torches', 'Light the Way', count(B.TORCH, 8), 'Coal (or charcoal) and sticks make torches. Night creatures avoid the light.', [B.COAL, 6]],
    ['bed', 'Somewhere to Sleep', has(B.BED), 'Wool and planks at the table. Sleep through the night, and wake here if you die.', [B.BREAD, 4]],
  ]],
  ['settle', 'Settling In', 0, [
    ['oven', 'Home Cooking', has(B.OVEN), 'An oven bakes bread and cooks meat and fish. It burns wood or coal.', [B.COAL, 8]],
    ['smelter', 'Smelting', has(B.SMELTER), 'A smelter turns ore into ingots. Feed it coal or charcoal.', [B.COAL, 8]],
    ['iron', 'Iron', has(B.IRON_INGOT), 'Mine iron ore with a stone pickaxe and smelt it.', [B.IRON_INGOT, 2]],
    ['metalpick', 'Metalworker', ach('metalpick'), 'Make a pickaxe from metal: it digs faster, lasts longer and can mine the harder ores.', [B.TORCH, 16]],
    ['chest', 'Storage', has(B.CHEST), 'A chest keeps things safe. Sort and quick-stack from its panel.', [B.PLANKS, 16]],
    ['armour', 'Dressed for Trouble', fn('armour'), 'Make a piece of armour and wear it: tap its slot in 🎒.', [B.HEAL_TEA, 1]],
    ['sleep', 'Sweet Dreams', ach('sleep'), 'Sleep in your bed at night.', [B.BREAD, 4]],
  ]],
  ['farm', 'Farm and Food', 1, [
    ['seeds', 'Seeds', has(B.SEEDS), 'Break tall grass for seeds, and plant them on dirt or grass near water.', [B.SEEDS, 8]],
    ['wheat', 'Harvest', has(B.WHEAT), 'Ripe wheat is golden. Bake three into bread.', [B.FERTILISER, 4]],
    ['bucket', 'Water Carrier', has(B.BUCKET), 'Iron makes a bucket for water, milk or lava.', [B.IRON_INGOT, 2]],
    ['fish', 'Gone Fishing', ach('fish'), 'Make a fishing rod, cast into water and tap when the bobber plunges.', [B.WORM, 6]],
    ['cookpot', 'A Proper Meal', has(B.COOK_POT), 'The cooking pot makes stews and soups that keep you fed for longer.', [B.CARROT, 6]],
    ['eat', 'Square Meal', ach('eat'), 'Eat a hearty meal and feel well fed.', [B.CAKE, 1]],
    ['tame', 'Best Friend', ach('tame'), 'Tame an animal: a wolf with fish, a cat, or a camel with wheat.', [B.RAW_FISH, 4]],
  ]],
  ['deep', 'Into the Deep', 1, [
    ['deep', 'Deep Down', ach('deep'), 'Dig down near the bottom of the world. Take torches.', [B.TORCH, 16]],
    ['copper', 'Copper', has(B.COPPER_INGOT), 'Copper ore is orange-flecked. It makes wire and bronze.', [B.COPPER_INGOT, 4]],
    ['tin', 'Tin', has(B.TIN_INGOT), 'Tin ore is pale grey. Alloy it with copper.', [B.TIN_INGOT, 2]],
    ['bronze', 'Bronze', has(B.BRONZE_INGOT), 'Copper and tin together in the smelter make bronze, for gears and better tools.', [B.BRONZE_INGOT, 2]],
    ['crystal', 'Crystal Clear', has(B.CRYSTAL_SHARD), 'Crystal grows deep underground. It makes the best tools.', [B.CRYSTAL_SHARD, 1]],
    ['map', 'Cartographer', has(B.MAP), 'A map shows the land you have seen. Open it with M.', [B.COMPASS, 1]],
  ]],
  ['wheels', 'Turning Wheels', 3, [
    ['wheel', 'Power from Nature', has([B.WATER_WHEEL, B.WINDMILL]), 'A water wheel in flowing water, or a windmill up high, turns the shafts beside it.', [shaft, 8]],
    ['shaft', 'Shafts', has(shaft), 'Shafts carry turning power along. Gears turn it round corners.', [gear, 2]],
    ['crusher', 'Crusher', has(B.CRUSHER), 'A turned crusher grinds ore into dust: two from each ore.', [B.COAL, 8]],
    ['mill', 'Millstone', has(B.MILLSTONE), 'Grinds wheat into flour and more.', [B.WHEAT, 8]],
    ['saw', 'Sawmill', has(B.SAW), 'A powered saw gets more planks from each log.', [B.LOG, 8]],
    ['belt', 'On the Move', has(B.BELT), 'Belts carry things along. Hoppers drop them into machines.', [B.HOPPER, 2]],
    ['crate', 'Packed Tight', has(Object.keys(B.CRATED).map(Number)), 'A carpenter turned by a shaft packs 9 of a thing into a crate: 64 crates fit in a slot.', [B.PLANKS, 16]],
  ]],
  ['steam', 'Steam and Steel', 4, [
    ['steel', 'Steel', has(B.STEEL_INGOT), 'Iron and coal in a blast smelter make steel. Crush clay and flint for fire clay, bake it into fire bricks in a smelter, and build the blast smelter from 8 of them and a smelter.', [B.STEEL_INGOT, 2], [B.FIRE_CLAY, B.BLAST_SMELTER]],
    ['engine', 'Full Steam', ach('engine'), 'A steam engine burns fuel and needs water: more power than any wheel.', [B.COAL, 16], [B.STEAM_ENGINE]],
    ['drill', 'Mining Drill', has(B.DRILL), 'A turned drill bores out the blocks in front of it.', [B.TORCH, 16]],
    ['crafter', 'Auto-crafter', has(B.AUTO_CRAFTER), 'It crafts by itself from what you feed it. A programmable crafter follows the recipe on its item frame.', [B.STEEL_INGOT, 2]],
    ['washer', 'Ore Washer', has(B.WASHER), 'Wash dirty dust for clean dust and a chance of trace metals. It needs water touching it.', [B.SPEED_UPGRADE, 1]],
    ['trace', 'Hidden Riches', ach('trace'), 'Wash ore until a trace of another metal turns up: silver from lead, gold from copper...', [B.GOLD_INGOT, 2]],
  ]],
  ['rails', 'Rails and Rides', 2, [
    ['rail', 'Railway', count(B.RAIL, 16), 'Rails from iron and sticks. They curve and slope by themselves.', [B.RAIL, 16]],
    ['cart', 'All Aboard', ach('cart'), 'Put a minecart on the rails and tap it to ride.', [B.POWERED_RAIL, 4]],
    ['loco', 'Locomotive', has(B.LOCOMOTIVE), 'It burns coal and pulls the carts coupled behind it. A storage cart right behind is its tender.', [B.COAL, 16]],
    ['boat', 'Afloat', has([B.BOAT, B.CHEST_BOAT]), 'Put a boat on water and row the way you look.', [B.FISH_TRAP, 1]],
    ['horse', 'Giddy-up', ach('horse'), 'Win a wild horse over with apples or carrots, saddle it and ride.', [B.HAY_BALE, 2]],
    ['balloon', 'Up and Away', has(B.BALLOON), 'A hot-air balloon rises on coal: jump to climb, sneak to sink.', [B.COAL, 16]],
  ]],
  ['electric', 'Electricity', 5, [
    ['generator', 'Generator', has(B.GENERATOR), 'Turn a generator with a shaft to make electricity.', [B.WIRE, 16]],
    ['wire', 'Wired Up', count(B.WIRE, 8), 'Wire carries power from generators to machines.', [B.WIRE, 16]],
    ['battery', 'Battery', has(B.GRID_BATTERY), 'Stores power for when the wheels stop.', [B.ELECTRUM_INGOT, 2]],
    ['esmelter', 'Electric Smelter', has(B.E_SMELTER), 'Smelts with no fuel at all.', [B.IRON_INGOT, 4]],
    ['pulverizer', 'Pulverizer', has(B.PULVERIZER), 'Grinds ore faster than a crusher.', [B.YIELD_UPGRADE, 1]],
    ['solar', 'Sunshine', has([B.SOLAR_PANEL, B.WIND_TURBINE]), 'Solar panels and wind turbines make power for free.', [B.GRID_BATTERY, 1]],
    ['jackhammer', 'Jackhammer', has(B.JACKHAMMER), 'A battery tool that breaks stone in a moment. Charge it at a charger.', [B.SPEED_UPGRADE, 1]],
  ]],
  ['logistics', 'Logistics', 7, [
    ['pipes', 'Logistics Pipes', has(B.LP_PIPE), 'Tubes, gold and wire make logistics pipes: a network that sends things where they\'re wanted.', [B.TUBE, 8]],
    ['provider', 'On Offer', has(B.LP_PROVIDER), 'A provider pipe on a chest offers what\'s in it to the network.', [B.CHEST, 2]],
    ['power', 'Power Junction', has(B.LP_POWER), 'Nothing moves without one on the network, wired to the grid.', [B.WIRE, 16]],
    ['table', 'Request Table', has(B.LP_TABLE), 'Order anything the network has, or can make, and it\'s brought to the table.', [B.GLASS_PANE, 4]],
    ['crafting', 'Crafting Pipe', has(B.LP_CRAFTING), 'On an auto-crafter or a machine, it lets the network make things: ingredients first.', [B.AUTO_CRAFTER, 1]],
    ['order', 'Supply Chain', ach('logistics'), 'Order something at a request table.', [B.GOLD_INGOT, 2]],
    ['remote', 'From Afar', has(B.REMOTE_ORDERER), 'Link a remote orderer to a request table and order from anywhere nearby.', [B.CRYSTAL_SHARD, 1]],
    ['sensor', 'Running Low', has(B.LP_SENSOR), 'A stock sensor pipe signals while the network runs short of something: wire it to a lamp, or a machine.', [B.WIRE, 8]],
    ['liquid', 'Liquid Assets', has([B.LP_FPROVIDER, B.LP_FSUPPLIER]), 'Liquid pipes fill tanks, and feed lava to ovens, smelters and engines.', [B.TANK, 1]],
    ['bottler', 'Bottled Up', has(B.BOTTLER), 'A bottler fills buckets from the liquid piped into it, to store in chests.', [B.BUCKET, 4]],
    ['courier', 'Air Mail', ach('courier'), 'Drone pads on the same channel join two networks: couriers fly between them.', [B.CRYSTAL_SHARD, 1]],
  ]],
  ['village', 'Village Life', 2, [
    ['trade', 'Fair Trade', ach('trade'), 'Find a village and trade with a villager, or a wandering trader.', [B.COIN, 4]],
    ['coin', 'Coins', count(B.COIN, 10), 'Sell at a market stall and fill the villages\' daily requests for coins.', [B.COIN, 5]],
    ['stall', 'Market Day', has(B.MARKET_STALL), 'Villagers buy what you put on your stall and pay into it.', [B.COIN, 5]],
    ['wine', 'Winemaker', has([B.WINE, B.CIDER, B.BERRY_WINE]), 'Press grapes, apples or berries, and age the juice in a barrel.', [B.GRAPES, 6]],
    ['cheese', 'Cheesemaker', has(B.CHEESE), 'Press curds in a cheese press and let them age.', [B.MILK_BUCKET, 1]],
    ['fine', 'Prize Grower', ach('fine'), 'Grow crops in good soil until one comes up fine. Show three at a festival.', [B.FERTILISER, 8]],
    ['hero', 'Local Hero', ach('hero'), 'Earn a village\'s highest regard. Heroes get special trades.', [B.COIN, 15]],
    ['wagon', 'Room for One More', ach('wagon'), 'Visit two villages, then take the wagon on one\'s square back to the other. Signposts at the roads\' ends point the way.', [B.COIN, 4]],
    ['rumour', 'Word Gets Around', ach('rumour'), 'Find the tavern in a village, town or city (look for its sign by the road), tap the bar and stand a round. What you hear goes on your map.', [B.COIN, 3]],
    ['quest', 'Odd Jobs', ach('quest'), 'Take on a job from a villager (at the bottom of the trade panel) and finish it. Your quest log is J.', [B.COIN, 5]],
    ['scholar', 'Book Learning', ach('scholar'), 'Buy a lesson from a village trainer (villagers teach their trade, guards teach fighting) and read it.', [B.COIN, 4]],
    ['defend', 'Hold the Line', ach('defend'), 'Help a village\'s guards beat off a night raid. Prosperous villages draw them.', [B.IRON_INGOT, 6]],
    ['founder', 'Founder', ach('founder'), 'Set down a founding stone well away from other villages and build homes round it (a bed with a roof over it). Each morning someone moves into an empty one.', [B.COIN, 20]],
  ]],
  ['bees', 'Busy Bees', 2, [
    ['scoop', 'Bee Scoop', has(B.BEE_SCOOP), 'Sticks and wool make a scoop for catching the bees in a wild hive with honey in it.', [B.WOOL, 3]],
    ['catch', 'Caught a Colony', ach('bees'), 'Scoop a wild hive for a princess and drones. The land decides what kind they are.', [B.HONEYCOMB, 2]],
    ['house', 'Bee House', has(B.BEE_HOUSE), 'Put a princess and a drone in a bee house among flowers, and they make combs.', [B.WOODEN_FRAME, 2]],
    ['spinner', 'Comb Centrifuge', has(B.COMB_CENTRIFUGE), 'Turn it with a shaft to spin combs into honey drops, beeswax and more.', [B.HONEYCOMB, 4]],
    ['mutation', 'New Blood', ach('mutation'), 'Mate a princess with a drone of a different kind: some pairs breed a new kind of bee.', [B.WAXED_FRAME, 1]],
    ['mead', 'Mead Hall', has([B.MEAD, B.FINE_MEAD]), 'Press honey drops into must at the wine press and age it in a barrel.', [B.HONEY_DROP, 8]],
  ]],
  ['polymer', 'Rubber and Polymers', 4, [
    ['tap', 'Sticky Fingers', ach('latex'), 'Put a tree tap against a trunk and collect the latex that drips into it.', [B.LATEX, 4]],
    ['rubber', 'Rubber', has(B.RUBBER), 'Cure latex in an oven for rubber.', [B.RUBBER, 2]],
    ['press', 'Polymer Press', has(B.POLYMER_PRESS), 'Turn a polymer press with a shaft: sawdust and hide glue become pellets, then sheets.', [B.HIDE_GLUE, 2]],
    ['inswire', 'Insulated Wire', has(B.INSULATED_WIRE), 'Sheathe electrum wire in rubber: it carries twice the power.', [B.INSULATED_WIRE, 4]],
    ['bounce', 'Bounce Pad', has(B.BOUNCE_PAD), 'Rubber on planks: land on it to bounce back up.', [B.RUBBER, 2]],
    ['boots', 'Soft Landing', has(B.PADDED_BOOTS), 'Padded boots take the harm out of falls.', [B.POLYMER_SHEET, 2]],
    ['boom', 'Controlled Demolition', ach('demolition'), 'Link demolition charges to a detonator, stand well back, and set them off.', [B.DEMO_CHARGE, 2]],
  ]],
  ['cocoa', 'Chocolate', 2, [
    ['pod', 'Cocoa Pods', has(B.COCOA_POD), 'Cocoa trees grow in the warm land by the deserts. Pick their ripe pods.', [B.SUGAR, 4]],
    ['powder', 'Cocoa Powder', has(B.COCOA_POWDER), 'Split pods for beans, roast them in an oven and grind them with the mortar.', [B.GLASS_BOTTLE, 3]],
    ['hotchoc', 'Hot Chocolate', has(B.HOT_CHOC), 'Mix chocolate milk, then heat it in an oven. It keeps the cold out.', [B.BUTTER, 2]],
    ['chocbar', 'Chocolatier', ach('chocolate'), 'Melt chocolate in the cooking pot, pour it into a mould and let it set.', [B.TIN_INGOT, 3]],
    ['chocake', 'Chocolate Cake', has(B.CHOC_CAKE), 'Bake a chocolate cake, set it down and share it out a slice at a time.', [B.EGG, 3]],
  ]],
  ['kitchen', 'Country Kitchen', 12, [
    ['butcher', 'Farm to Table', ach('butcher'), 'Pigs and chickens are farm animals: butcher a grown one with a sword or an axe.', [B.FLOUR, 4]],
    ['icecream', 'Ice Cream', has([B.CHOC_ICE_CREAM, B.CHERRY_ICE_CREAM, B.HONEY_ICE_CREAM]), 'Spin milk into cream in the comb centrifuge, then freeze it with sugar and a flavour.', [B.SUGAR, 4]],
    ['smoke', 'Smokehouse', has([B.SMOKED_FISH, B.SMOKED_HAM, B.SMOKED_CHEESE]), 'Hang fish, pork or cheese in a chimney over a burning fireplace.', [B.COAL, 8]],
    ['coffee', 'Morning Coffee', has(B.COFFEE), 'Coffee bushes grow by the deserts. Roast the cherries, grind them and brew them in the cooking pot.', [B.GLASS_BOTTLE, 3]],
    ['chilli', 'Some Like It Hot', has(B.CHILLI_CON_CARNE), 'Chillies grow in the desert. Cook them with pork, beans and a tomato.', [B.BEANS, 4]],
    ['whisky', 'Distiller', has([B.WHISKY, B.OLD_WHISKY]), 'Distil grain mash in a distillery, then lay the new spirit down in an oak barrel.', [B.GLASS_BOTTLE, 4]],
    ['contest', 'Blue Ribbon', ach('contest'), 'Win first prize in a festival food contest: the judges love their festival favourites.', [B.COIN, 8]],
  ]],
  ['master', 'Mastery', 7, [
    ['enchant', 'Spellbound', ach('enchant'), 'Enchant a tool at an altar. Bookshelves round it help.', [B.BOOK, 3]],
    ['quarry', 'Quarry', has(B.QUARRY), 'Digs out a whole area by itself. Item frames on it pick what it keeps.', [B.YIELD_UPGRADE, 1]],
    ['arc', 'Arc Furnace', has(B.ARC_FURNACE), 'Smelts fast on electricity, and makes invar and starsteel.', [B.EFFICIENCY_UPGRADE, 1]],
    ['starsteel', 'Starsteel', has(B.STARSTEEL_INGOT), 'Meteoric iron from a fallen star, alloyed in the arc furnace.', [B.STARSTEEL_INGOT, 1]],
    ['reactor', 'Splitting Atoms', has(B.REACTOR), 'A reactor runs on fuel rods and must be kept cool. Mind the radiation.', [B.ICE, 16]],
    ['boss', 'Shrine Breaker', ach('boss'), 'Defeat the guardian of a shrine or lair.', [B.GOLD_INGOT, 4]],
    ['treasure', 'X Marks the Spot', ach('treasure'), 'Follow a treasure map and dig where the X is.', [B.PEARL, 2]],
    ['jetpack', 'Lift-off', has(B.JETPACK), 'A battery-powered jetpack. Hold jump to fly.', [B.GOLD_INGOT, 4]],
  ]],
  // (next Ca) out to sea
  ['sea', 'Sea Voyages', 2, [
    ['landfall', 'Landfall', ach('landfall'), 'Isles lie out in the open sea: take a boat out past the coast, and set foot on one. They go on your map when you sight them.', [B.COCONUT, 3]],
    ['oyster', 'Shell Seeker', has(B.OYSTER), 'Oyster beds grow on the shoals round an isle. Break one for oysters (grill them in an oven), and now and then a pearl.', [B.OYSTER, 4]],
    ['chart', 'Charted Waters', fn('seaChart'), 'Know of five isles. A harbourmaster on a harbour isle sells sea charts (or make one from paper and a pearl): read one to mark the isles nearby.', [B.PAPER, 6]],
    ['ship', 'Under Sail', has(B.SAILING_SHIP), 'A chest boat, sailcloth, logs and string make a sailing ship. It goes with the wind: fastest with it behind you.', [B.SAILCLOTH, 2], [B.SAILCLOTH]],
    ['sailor', 'Before the Wind', ach('sailor'), 'Sail a ship at full speed with the wind behind you. The wind changes every day: it shows while you sail.', [B.COIN, 6]],
    ['dig', 'Buried on an Isle', ach('isletreasure'), 'A treasure isle has an X of red sand on it. Dig under the middle.', [B.SEA_CHART, 1]],
    ['serpent', 'Serpent Slayer', ach('serpent'), 'At night, or in a storm, a sea serpent may rise out of deep water. It never leaves the sea.', [B.PEARL, 2]],
    ['charm', 'Tide Charm', has(B.TIDE_CHARM), 'Serpent scales, pearls and silver make a tide charm: carry it to swim faster and hold your breath longer.', [B.PEARL, 2]],
  ]],
  // (next Cb2) down into the deep
  ['deep', 'The Deep', 2, [
    ['thedeep', 'The Deep', ach('thedeep'), 'Below height 0 lies the deep: dig down through the stone floor of the world. There\'s no sky down there, only what glows.', [B.TORCH, 16]],
    ['cavern', 'Under the Fungus', ach('cavern'), 'The great caverns of the deep rise up to 90 blocks, floored with glowmoss and lit by giant fungi. Walk on the moss.', [B.TORCH, 8]],
    ['helmet', 'A Light to Delve By', has(B.DELVERS_HELMET), 'Iron, glow fungus and glass make a Delver\'s Helmet: its headlamp lights up whenever it\'s dark.', [B.GLOW_FUNGUS, 3]],
    ['cobalt', 'Blue Metal', has(B.COBALT_INGOT), 'Cobalt ore is found only in the deep, and needs a tungsten pickaxe or better. Smelt it for cobalt: tools second only to starsteel.', [B.COAL, 8]],
    ['warden', 'Hall Keeper', ach('warden'), 'Lost halls stand in the great caverns, lit by cold blue lamps. Each has a Hollow Warden: beat it at its shrine.', [B.GOLD_INGOT, 4]],
    ['deepward', 'Deepward', has(B.DEEPWARD_CHARM), 'A warden\'s heart, cobalt and crystal make a Deepward Charm: carry it and the creatures of the deep do you half the harm.', [B.COBALT_INGOT, 2]],
  ]],
  // (the long road: from finding a lair to the end of the Fallen Star; opens early, so there's always a goal ahead)
  ['star', 'The Fallen Star', 1, [
    ['lair', 'Something Down There', fn('lairKnown'), 'Old tombs under the desert, crypts under the snow, fortresses down by the lava: each has a guardian. An explorer\'s map marks them, and tavern tales lead to them.', [B.TORCH, 16]],
    ['guardian', 'Guardian\'s Bane', fn('lairBeaten'), 'Go well armed, and beat a lair\'s guardian at its shrine. It leaves a relic behind.', [B.HEAL_TEA, 2]],
    ['relics', 'Three Hearts', fn('relics'), 'Carry all three guardians\' relics at once: a sun scarab, a frost heart and an ember core.', [B.CRYSTAL_SHARD, 4]],
    ['key', 'The Star Key', has(B.STAR_KEY), 'Make the Star Key from the three relics at a crafting table. It shows the way to the Starfall.', [B.GOLD_INGOT, 2]],
    ['starfall', 'The Starfall', fn('starfall'), 'Follow the Star Key to the crater where the star came down.', [B.TORCH, 16]],
    ['risen', 'Risen Again', fn('risen'), 'A year after you beat a guardian, its shrine stirs, and what rises is stronger. Beat one again.', [B.GOLD_INGOT, 4]],
    ['gloam', 'Starlight', ach('finale'), 'After dark, set the Star Key in the altar, and face what comes.', [B.COIN, 50]],
  ]],
  // (R6) the realm behind the waygates, from the first threshold to the end of the Vigil
  ['hush', 'The Hush', 17, [
    ['oldways', 'The Old Ways', ach('oldways'), 'Bring three waystone shards back to a waygate: two from old ruins or wrecks, one from a dungeon. Then you can make portal keys and work the gates.', [B.PORTAL_KEY, 1]],
    ['threshold', 'The Other Door', ach('threshold'), 'Set a second portal key into an attuned waygate in the world. Its ring pales to gold: a threshold, which opens on the Hush.', [B.TORCH, 16]],
    ['hush', 'Beyond the Veil', ach('hush'), 'Step through a threshold into the Hush: islands over the mist, with no weather, no night and no rest. Its light slowly ebbs and comes back, and in the dim half, things stir.', [B.LANTERN_POD, 4]],
    ['gleam', 'Gleaming', has(B.GLEAM_INGOT), 'Gleam ore hides in the rounded undersides of the islands. Smelt it for gleam: light tools that reach a block further.', [B.GLEAM_INGOT, 2]],
    ['lantern', 'A Way Home', has(B.HUSH_LANTERN), 'Gleam, a star mote and a lantern pod make a Hush Lantern: use it in the Hush to go home, once a day. The Quiet One trades star motes.', [B.LANTERN_POD, 2]],
    ['jar', 'Bottled Starlight', ach('starjar'), 'Star motes drift between the islands in the dim half. Make glass jars from glass, and tap one with a jar to catch it.', [B.GLASS_JAR, 3]],
    ['spire', 'First Light', ach('spire'), 'Five shard spires stand round the Landing: your map of the Hush shows them. Set a star mote in a crown in the dim half, and hold the spire for a minute.', [B.STAR_MOTE, 1]],
    ['vigil', 'The Vigil Kept', ach('vigil'), 'Light all five spires, then go back to the Landing in the dim half, and face the Unlit.', [B.COIN, 50]],
  ]],
  // (F5, F6) the weather, the shore, and the two guardians of sea and sky
  ['coast', 'Wind, Tide and Storm', 15, [
    ['barometer', 'Under Pressure', has(B.BAROMETER), 'Glass, copper and a wire make a barometer: tap it for the half day\'s weather. It gives a signal while rain is coming.', [B.COPPER_INGOT, 3]],
    ['vane', 'Which Way the Wind Blows', has(B.WEATHERVANE), 'Copper and sticks make a weathervane. It points the way tomorrow\'s wind will blow.', [B.STICK, 8]],
    ['mussels', 'From the Rock Pools', has(B.STEAMED_MUSSELS), 'At low tide, rock pools by the shore hold mussels (and sea glass). Steam three in an oven.', [B.BREAD, 3]],
    ['chart', 'Mapmaker', has(B.CHART), 'Make a cartography table, and copy your map onto paper. Hand the chart to a friend, and they can add your map and waypoints to theirs.', [B.PAPER, 6]],
    ['bellwarden', 'Silence Under the Sea', ach('bellwarden'), 'Open the vault of a sunken temple, and the bell in its hall wakes. Breathe at the bubbling vents in the floor.', [B.COIN, 50]],
    ['hammer', 'Tidal Hammer', has(B.TIDAL_HAMMER), 'The Bellwarden\'s clapper, bronze and sticks make a hammer that hits twice as hard in the water.', [B.BRONZE_INGOT, 4]],
    ['squall', 'Eye of the Storm', ach('squall'), 'Empty a sky island\'s vault, and in the next thunderstorm the Squall comes for it. Leave your metal armour at home.', [B.COIN, 50]],
    ['stormglass', 'Bottled Lightning', has(B.STORMGLASS), 'The Squall\'s storm core, glass and copper make stormglass: power in a thunderstorm, or for a while after lightning strikes near it.', [B.ELECTRUM_WIRE, 8]],
  ]],
];

export const GUIDE = CHAPTERS.map(([id, name, after, goals]) => ({
  id, name, after,
  goals: goals.map(([gid, gname, check, hint, reward, shows]) => ({ id: `${id}.${gid}`, name: gname, check, hint, reward: reward && reward[0] != null ? reward : null, shows: shows ?? [] })),
}));
export const GOALS = GUIDE.flatMap((c) => c.goals);

// A chapter opens once half the one it follows is done.
export function chapterOpen(i, done) {
  const after = GUIDE[i].after;
  if (after < 0) return true;
  const prev = GUIDE[after].goals;
  return prev.filter((g) => done.has(g.id)).length >= Math.ceil(prev.length / 2);
}

// The item a goal is about (for its icon and recipe), or 0.
export function goalItem(g) {
  const c = g.check;
  if (c.has != null) return Array.isArray(c.has) ? c.has[0] : c.has;
  if (c.count) return c.count[0];
  return g.reward?.[0] ?? 0;
}

// Every item whose recipe the open chapters' goals call for: what they ask you to have, and what they list as needed.
// (Only the recipes that make it: unpacking a crate of it stays hidden until you have the crate.)
export function goalShown(done) {
  const out = new Set();
  GUIDE.forEach((ch, i) => {
    if (!chapterOpen(i, done)) return;
    for (const g of ch.goals) {
      const c = g.check, ids = c.has != null ? [c.has].flat() : c.count ? [c.count[0]] : [];
      for (const id of [...ids, ...g.shows]) out.add(id);
    }
  });
  return out;
}
