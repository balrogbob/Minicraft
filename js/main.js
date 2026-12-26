import * as THREE from 'three';
import './modboot.js'; // (E8: mods load first)
import { bindGame, emit as modEmit, runCommand, commands as modCommands, loaded as modsLoaded, modList, saveModList, call as modCall, modBlockOf, modBlockId } from './mods.js';
import { Viewmodel, Avatar, LOOKS, randomLook, gliderGroup, lightColour } from './held.js';
import { Ripples } from './ripples.js';
import { FarLand, FAR_REACH } from './farland.js';
import { Net } from './net.js';
import { blockedBy, isUse } from './admin.js';
import { Graphics, PT_ENABLED, GFX_DEFAULTS, GFX_NAMES, GFX_TOGGLES, SHADOW_LEVELS, TRACED_LEVELS, GODRAY_LEVELS, GFX_PRESETS, PRESET_ORDER, PRESET_NAMES, MAX_TORCH_SHADOWS, gfxUniforms, gfxMaterials, GFX_FRAG_HEAD, GFX_SUN_TERM, GFX_WATER, GFX_VERT_HEAD, GFX_VERT_DECODE, GFX_VERT_SWAY, WATER_LAYER, LATE_LAYER } from './graphics.js';
import {
  BLOCKS, RECIPES, TABLE, armourId, GEARBOX, MUSHROOM_STEW, APPLE_PIE, FISH_PIE, PUMPKIN_PIE, BAKED_POTATO, FISH_SOUP, BERRY_JAM, CHERRY_PIE, TRUFFLE_SOUP, AIR, WATER, TORCH, TORCH_WALL_W, WALL_TORCH_DIRS,
  GRASS, DIRT, SAND, SNOW, SNOW_GRASS, CHURN, SUGAR_CANE, BREAD, ITEMS, BOW, ARROW, BUCKET,
  WOOD_PICK, STONE_PICK, WOOD_AXE, STONE_AXE, WOOD_SHOVEL, STONE_SHOVEL,
  BED, BED_FOOT, CHAIR, LAMP, CARPET, CURTAIN, DOOR, SLIME_FUEL, FACING_DIRS, MAX_LAMP_FUEL,
  isBed, isChair, isLamp, isCurtain, isDoor, doorId, IRON_BARS, FLOWER_POT, HANGING_PLANT, WINDOW_BOX, POT_PLANTS, potOf,
  OVEN, SMELTER, stationKind, maxStack, FISHING_ROD, RAW_FISH, TOOL_TIERS, LOG, LEAVES, SAPLING, WHEAT_3, isLeaves, FRUITS, fruitLeaves, FRUIT_SAPLING, SCARECROW, COOK_POT, SNOW_LAYER, LIGHTHOUSE_LAMP, EXPLORER_MAP, TREASURE_MAP, STARSTEEL_INGOT, MAX_LIGHT, APIARY, MAX_APIARY, BEESWAX, CANDLE_BLOCK, CABLE_CAR, FARM_REACH, MARKET_STALL, COIN, GLASS_PANE, FURN_TABLE, GRAVEL, FIRE, isFlammable, isCrop, GRAPES, TRELLIS, GRAPE_VINE, PUMPKIN_SEEDS, CARROT, POTATO, AGING, WINE, FINE_WINE, CHEESE, AGED_CHEESE, VAULT_GATE, AIR_PUMP, PEARL, DIVING_HELMET, FLIPPERS, SEA_LANTERN,
  BLAST_SMELTER, CRUSHER, WATER_BUCKET, WATER_WHEEL, isWaterId, isFlowing,
  CHEST, IRON_CHEST, LADDER, SCAFFOLD, SIGN, SIGN_POST, isSign, isSword, ARMOUR_PIECES,
  SAW, TRIP_HAMMER, DRILL, HOPPER, BELT, WINDMILL, BELLOWS, PUMP, FILAMENT_LAMP, MILLSTONE,
  RAIL, POWERED_RAIL, MINECART, MAP, ICE, isRail, railId,
  LAVA, BLAST_CHARGE, LEAD_BUCKET, LAVA_BUCKET, GOLD_CLOCK, COMPASS, SILVER_ARROW, MIRROR_LAMP, WEIGHTED_ROD, isRod, metalTool, TOOL_MATERIALS,
  isBlock, isTorch, isWheat, itemName, breakTime, dropsFor, foodValue,
  COLORS, DYE, WOOL, dyedWool, dyedCarpet, DYED_WOOL, DYED_CARPET, STAINED_GLASS, PAINTED_PLANKS, GLASS, PLANKS,
  isFlower, isSlab, slabId, isVSlab, vslabId, SHAPE_MATS, FENCE_GATE, TRAPDOOR, isGate, isTrapdoor,
  LEVER, BUTTON, PRESSURE_PLATE, ITEM_FRAME, LOADER_RAIL, STORAGE_CART, isFrame,
  ANVIL, LOOT_CHEST, BOSS_SHRINE, SPENT_SHRINE, CAULDRON, GLASS_BOTTLE, maxWear,   BERRY_BUSH, BERRIES, STAINLESS_INGOT, STEEL_INGOT, COPPER_INGOT, WHEAT, COBBLE, FEATHER, COAL, CORNFLOWER,
  IRON_INGOT, GOLD_INGOT, SILVER_INGOT, ELECTRUM_INGOT, TUNGSTEN_INGOT, GUNPOWDER, NIGHT_TEA, HASTE_TEA, FIRE_TEA, HEAL_TEA, IRON_SHIELD, BAKED_FISH,
  GLOW_MUSHROOM, CRYSTAL_SHARD, HONEY_BOTTLE, HONEYCOMB, BEE_HIVE, MAX_HONEY, VILLAGE_BELL, SALMON, BAKED_SALMON, ICEFISH, PUFFERFISH, OLD_BOOT,
  OBSERVER, GAUGE, HARVESTER, STEAM_ENGINE, SWITCH_RAIL, switchRailId,
  TINTS, WALL, LANTERN, HANGING_LANTERN, CHANDELIER, PAINTING, ART, isWall,
  ENCHANT_ALTAR, LAIRS, ENCHANTS, hasEnch, HONEY_TEA, CRYSTAL_BLOCK, SUN_SCARAB, FROST_HEART, EMBER_CORE, OBSIDIAN, SANDSTONE,
  STICK, STRING, PAPER, CAKE, COOKIE, LEATHER, FISHING_ROD as ROD, WEIGHTED_ROD as WROD, SEEDS, FLOUR, BUTTER, COPY_WAND,
  ELECTRUM_WIRE, PULVERIZER, BATTERY, PORTABLE_LAMP, JACKHAMMER, JETPACK, CHARGE_USE, chargeCap, chargeLeft, ORES, oreDust, dirtyDust, WASHER,
  E_SMELTER, QUARRY, ITEM_COUNTER, TELEPAD, PROG_CRAFTER, PAD_PLAYER, ELECTRIC_DRILL, HOVER_BOOTS, NV_GOGGLES, MAGNET_RING, isElectricLamp, SPAWNER,
  WIRE, INVERTER, DELAY, LATCH, DETECTOR_RAIL, DRIVE_BELT, TREE_FELLER, PLANTER, BREAKER, PLACER, ANIMAL_STATION, EJECTOR, COLLECTOR, BELT_SPLITTER, BELT_SORTER,
  ELECTRIC_RAIL, LIFT, LIFT_REACH, WIRELESS_REACH, CHAINSAW, SAWDUST, SPANNER, GRAPPLE, isBackpack, kineticId, MELTDOWN, REACTOR_POWER, ROD_LIFE, BOOK,
  BOOKSHELF, JOURNAL, FERTILISER, SHELF_DISCOUNT, LEAD_CHEST, FREEZER, ARC_FURNACE, SPENT_ROD, RADIATION_REACH, hazmatId, TESLA_REACH, TESLA_DAMAGE, ELECTRIC_FENCE,
  RAIL_STATION, ZIP_POST, ZIP_LINE, ZIP_REACH, BOAT, BALLOON, CHARCOAL, METEORITE, METEORIC_IRON, metalSword, TRUFFLE,
  RADIO_TX, RADIO_RX, SORTING_MACHINE, LOCOMOTIVE, FIREPLACE, CHIMNEY, HEARTH_FUEL, STABLE,
  SNOWMAN, FIREWORK, PUMPKIN, JACK_O_LANTERN, EGG, POPPY, DANDELION, DAISY, LAVENDER,
  ONION, BEANS, TOMATO, HERBS, CIDER, VINTAGE_CIDER, BERRY_WINE, FINE_BERRY_WINE,
  KILN, ROPE_LADDER, ROPE_BRIDGE, BRIDGE_RAIL, LOCK_GATE, SLUICE_WHEEL, STALACTITE, STALAGMITE,
  CHARCOAL_HEAP, CLAY, STONE, UPGRADES, CHEST_BOAT, LP_TABLE, LP_POWER, REMOTE_ORDERER, DRONE_PAD, TANK_CAP, FINE_CROPS, isFine, WORM, SADDLEBAGS, GOLDEN_TEA, SPEED_UPGRADE, YIELD_UPGRADE, HAY_BALE, LAVENDER_HONEY, BLOSSOM_HONEY, GOLDEN_HONEY, FRUIT_LEAVES,
} from './blocks.js';
import { Smoke } from './smoke.js';
import { Fireworks } from './fireworks.js';
import { makePalette } from './voxels.js';
import { createAtlas, createGlowMask, createIcons, createCrackCanvases, createWaterCanvas, createHudIcons, paintSeason, ATLAS_COLS } from './textures.js';
import { World, CHUNK, WORLD_SIZE, chunkKey, DEEP_KEY, skyBrightness, lightBrightness, inHush, HUSH_X } from './world.js';
import { HUSH_LANDING, HUSH_MIST } from './terrain.js';
import { buildBuilding, houseStyle, tavernSignAt, shingleFor } from './buildings.js';
import { growthPlots, K_NONE, K_EDGE } from './villages.js';
import { localIndex, CHUNK_VOLUME, OLD_CHUNK_VOLUME, H, SEA_LEVEL, SNOW_LINE, WORLD_CHUNKS } from './terrain.js';
import { ChunkStore, toBlocks } from './store.js';
import { buildLegacyWorld, LEGACY_W } from './legacy.js';
import { Sky, DAY_LENGTH } from './sky.js';
import { Sound } from './sound.js';
import { Captions, arrowTo, CALLS } from './captions.js';
import { STEPS as GUIDED_STEPS, TIPS as GUIDED_TIPS, freshGuided, finishedGuided, cleanGuided, tickGuided } from './guided.js';
import { Music } from './music.js';
import { Logistics, CHANNELS, liquidIcon } from './logistics.js';
import { Apiculture, wildSpecies } from './apiculture.js';
import { BEE_SCOOP, BEE_SPECIES, princessOf, droneOf } from './blocks.js';
import { Player } from './player.js';
import { Inventory, SLOTS } from './inventory.js';
import { Controls, KEY_ACTIONS, DEFAULT_KEYS, keyLabel } from './controls.js';
import { WorldMap } from './worldmap.js';
import { ItemDrops } from './drops.js';
import { ACHIEVEMENTS, ACHIEVEMENT_IDS } from './achievements.js';
import { GUIDE, GOALS, chapterOpen, goalItem, goalShown } from './guidebook.js';
import { SKILLS, SKILL, MAX_LEVEL, xpToNext, perk, gain, hungerSaving, loadSkills, STATION_SKILL, STATION_PERKS } from './skills.js';
import { CRATED } from './blocks.js';
import { LILY_PAD } from './blocks.js';
import * as BK from './blocks.js';
import { GRAVE, FOUNDING_STONE, STARFALL_STONE, STAR_GLASS, STAR_ALTAR, STAR_KEY, STARLIGHT_BLADE } from './blocks.js';
import { SKILL_BOOK_OF, skillBookFor, PARCEL, HEIRLOOMS, SIGNPOST, WAGON, WAGON_FRONT, BIG_WAGON, BIG_WAGON_PARTS, VEG_STEW, PORK_PIE, TAVERN_COUNTER, BARREL, FENCE, isOre, COAL_ORE, SALTPETRE_ORE, CACTUS } from './blocks.js';
import { questOffers, questTarget, loadQuest, periodOf, MAX_QUESTS, HUNT_KINDS, QUEST_DAYS, taleFor, taleStep, loadTale, bountyOffers, oldWaysSpots, oldWaysStep, loadOldWays } from './quests.js';
import { MobManager, DIFFICULTY, DIFFICULTY_ORDER, SPECIES, JOB_NAMES, villageFolk, CHILD_TIME, creatureModel, wolfLevel } from './mobs.js';
import { ArrowManager } from './arrows.js';
import { Stations, STATION_KINDS, isFuel, inCellar, wetAt, upgradeStacks, upgradeRefusal } from './stations.js';
import { Fishing } from './fishing.js';
import { Kinetics } from './kinetics.js';
import { Electric } from './electric.js';
import { Signs } from './signs.js';
import { Machines } from './machines.js';
import { Carts, railBeyond } from './carts.js';
import { Vehicles, newBoatStore } from './vehicles.js';
import { MiniMap } from './minimap.js';
import { Frames, isDisplay } from './frames.js';
import { Crows } from './birds.js';
import { Critters } from './critters.js';
import { SeaLife } from './sealife.js';
import { Weather } from './weather.js';
import { Bees } from './bees.js';
import { Paintings, paintingCells } from './paintings.js';
import { Logic } from './logic.js';
import { BOOK_QUILL, WRITTEN_BOOK, BLANK_ROLL, MUSIC_ROLL, INK, NOTE_BLOCK, NOTE_PITCHES, isNoteBlock, LECTERN, isLectern, PRINTING_PRESS, MUSIC_BOX, isMusicBox, INSTRUMENT_OF, TERRACOTTA as E2_TERRACOTTA } from './blocks.js';
import { BLUEPRINT, BLUEPRINT_BOOK, BUILDERS_SATCHEL, MISSING_BLOCK } from './blocks.js';
import { MAX_CHART, CHART_MARKS } from './writing.js';
import { WEATHERVANE, FLEECE_COVER, TIDE_WATER, TIDE_FLOW, isTide, floodable, WATER_LEVELS, HOT_SPRING, TENDER_CROPS, CARTOGRAPHY_TABLE, CHART } from './blocks.js';
import { PAINT_ROLLER, ROLLER_COATS, ROLLER_MAX, STAINED_PANE, GLAZED_TILE, POLYMER_BLOCK, PAINTED_DOOR } from './blocks.js';
import { BP_MAX, MAX_CODE, capture as captureBp, encode as encodeBp, decode as decodeBp, transform as transformBp, solidCount as solidCountBp, toCode, fromCode, fileBytes, forgetTurns } from './blueprints.js';
import { CellCloud } from './ghosts.js';
import { cleanDoc, hashDoc, docProp, cleanDraft, LORE_DOCS, INSTRUMENT_NAMES, MAX_PAGES, PAGE_CHARS, MAX_NOTES, MAX_TIME, NOTE_SPAN, DOC_RE } from './writing.js';
import { Tunes, RollPlayer } from './tunes.js';
import { BANNER, BANNER_STAND, BANNER_WALL, FLAG, FLAGPOLE, LOOM, isBannerBlock } from './blocks.js';
import { WAYGATE, WAYSTONE_SHARD, PORTAL_KEY, HUSHSTONE } from './blocks.js';
import { IRON_SPEAR, CROSSBOW, isSpear } from './blocks.js';
import { WOLF_TREAT, WHISTLE } from './blocks.js';
import { DRY_GRASS, DRY_BUSH, DRY_TUFT, RED_SAND, TERRA_COL } from './blocks.js';
import { cleanPat, patProp, parsePat, makePat, drawBanner, describePat, PATTERNS, MAX_LAYERS } from './heraldry.js';
import { CLOTHES, CLOTH_STYLES, CLOTH_SLOTS, isClothes, clothSlot, lookClothes } from './clothes.js';
import { paintCloth } from './textures.js';
import { t as T, tr, translating, translatePage, lang as gameLang, LANGS } from './i18n.js';

// (F8) The game's names and words in the player's language (see i18n.js): block and item names and what they're
// for, achievements, the guidebook, creatures (and what killed you), trades, enchantments, colours, banner patterns.
// The English names are kept (`nameEn`) for the few things that go by them. Nothing to do in English.
function localise() {
  if (!translating()) return;
  for (const d of [...BLOCKS, ...Object.values(ITEMS)]) {
    if (!d) continue;
    if (typeof d.name === 'string') { d.nameEn ??= d.name; d.name = tr(d.nameEn); }
    if (typeof d.about === 'string') { d.aboutEn ??= d.about; d.about = tr(d.aboutEn); }
  }
  for (const a of ACHIEVEMENTS) { a.name = tr(a.name); a.about = tr(a.about); }
  for (const ch of GUIDE) { ch.name = tr(ch.name); for (const g of ch.goals) { g.name = tr(g.name); g.hint = tr(g.hint); } }
  for (const sp of Object.values(SPECIES)) for (const k of ['name', 'cause', 'poisonText']) if (typeof sp[k] === 'string') sp[k] = tr(sp[k]);
  for (const k of Object.keys(JOB_NAMES)) JOB_NAMES[k] = tr(JOB_NAMES[k]);
  for (const k of Object.keys(CALLS)) CALLS[k] = tr(CALLS[k]);
  for (const list of [Object.values(ENCHANTS), Object.values(PATTERNS), COLORS, ARMOUR_PIECES, CLOTH_SLOTS]) for (const o of list) if (typeof o?.name === 'string') { o.nameEn ??= o.name; o.name = tr(o.nameEn); }
  for (const d of [...Object.values(DIFFICULTY), ...Object.values(ENCHANTS)]) if (typeof d.about === 'string') d.about = tr(d.about);
  for (const d of Object.values(DIFFICULTY)) if (typeof d.name === 'string') d.name = tr(d.name);
  for (const k of SKILLS) { k.name = tr(k.name); k.how = tr(k.how); k.every.text = tr(k.every.text); for (const p of k.perks) { p.name = tr(p.name); p.text = tr(p.text); } }
  for (const a of KEY_ACTIONS) a[1] = tr(a[1]);
  for (const o of [GFX_NAMES, PRESET_NAMES, SHADOW_LEVELS, TRACED_LEVELS, GODRAY_LEVELS]) for (const k of Object.keys(o)) o[k] = tr(o[k]);
}
localise();
translatePage(); // (index.html's own words, and plain text put on the page later)

// v2 = the 16k x 16k streaming world (player state here, edited chunks in IndexedDB).
// v1 = the old 128 x 128 world, migrated into the middle of the big world on first launch.
const GAME_VERSION = '46'; // shown in the menu; bump with each release
const SAVE_KEY = 'minicraft-save-v2';
const LEGACY_SAVE_KEY = 'minicraft-save-v1';
const SETTINGS_KEY = 'minicraft-settings-v1';
const BASE_REACH = 5.5;
let REACH = BASE_REACH; // (v49: Building's Long Arms adds to it; (R4) and a gleam tool in your hand)
let skillReach = 0;
let skills = loadSkills(null), skillQuiet = false, skillHunger = 0; // (v49: see the skills section)
const $ = (id) => document.getElementById(id);

// ---------- storage (never trusted to exist) ----------
// Save slots: slot 0 is the original save (so worlds from before there were slots carry on as world 1).
const SLOT_COUNT = 3;
const MP_SLOT = 9; // (v38: a multiplayer world's local copy lives here, apart from your own worlds)
let activeSlot = 0; // the slot being played: settings.slot, or MP_SLOT while on a server
const saveKeyOf = (n) => (n ? `${SAVE_KEY}-s${n}` : SAVE_KEY);
function loadSave(key = saveKeyOf(activeSlot)) {
  try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
}
function writeSave(obj, slot = activeSlot) {
  try { localStorage.setItem(saveKeyOf(slot), JSON.stringify(obj)); return true; } catch { return false; }
}
// Settings live apart from the world so they survive "New world".
const settings = (() => {
  const defaults = { farLand: true, fog: true, gfxPreset: 'custom', res: 'auto', shaftStr: 100, sunRays: 100, moonRays: 100, sens: 6, volume: 70, music: 50, viewDistance: 6, perf: false, difficulty: 'worrying', wear: true, favs: [], pins: [], slot: 0, fov: 72, keys: {}, tips: true, doubleTap: true, gfx: {}, captions: false, cbUi: false, textSize: 0, sprintToggle: false, sneakToggle: false, guided: true, battery: 'off', uiScale: 100, lang: 'auto' };
  let s;
  try { s = { ...defaults, ...JSON.parse(localStorage.getItem(SETTINGS_KEY)) }; } catch { s = { ...defaults }; }
  s.slot = Math.max(0, Math.min(SLOT_COUNT - 1, s.slot | 0));
  s.fov = Math.max(50, Math.min(110, +s.fov || 72));
  s.uiScale = Math.max(75, Math.min(150, Math.round((+s.uiScale || 100) / 5) * 5)); // (F7)
  if (!['off', 'on', 'auto'].includes(s.battery)) s.battery = 'off';
  if (s.lang !== 'auto' && !LANGS.some((l) => l.code === s.lang)) s.lang = 'auto'; // (F8)
  if (!s.keys || typeof s.keys !== 'object') s.keys = {};
  if (!Array.isArray(s.pins)) s.pins = [];
  if (!s.look || typeof s.look !== 'object') s.look = randomLook(); // (v38: how your character looks)
  s.gfx = { ...GFX_DEFAULTS, ...(s.gfx && typeof s.gfx === 'object' ? s.gfx : {}) };
  s.gfx.torches = Math.max(0, Math.min(MAX_TORCH_SHADOWS, s.gfx.torches | 0));
  s.gfx.traced = Math.max(0, Math.min(2, s.gfx.traced | 0));
  s.gfx.godrays = Math.max(0, Math.min(2, s.gfx.godrays | 0)); // (v47: was on/off; on is classic)
  s.gfx.shafts = Math.max(0, Math.min(MAX_TORCH_SHADOWS, s.gfx.shafts | 0));
  s.gfx.torchRate = Math.max(1, Math.min(MAX_TORCH_SHADOWS, s.gfx.torchRate | 0 || 2));
  s.gfx.shadows = s.gfx.shadows === true ? 2 : Math.max(0, Math.min(2, s.gfx.shadows | 0)); // (v36 saved on/off)
  if (s.res !== 'auto' && !(+s.res > 0)) s.res = 'auto';
  s.shaftStr = Math.max(10, Math.min(200, +s.shaftStr || 100));
  s.textSize = Math.max(0, Math.min(2, s.textSize | 0));
  for (const k of ['sunRays', 'moonRays']) s[k] = Math.max(0, Math.min(200, Number.isFinite(+s[k]) ? +s[k] : 100));
  return s;
})();
activeSlot = settings.slot;
// (F7) The battery saver: off, on, or auto (on while the browser says the battery is low and not charging). While it's
// on the game runs at up to 30 fps (10 while paused or in a menu), draws a resolution level smaller, turns off what
// the Low graphics preset turns off, loads land more gently, and moves creatures out past the fog every other frame.
const battery = { low: false, frameAt: 0 };
const saving = () => settings.battery === 'on' || (settings.battery === 'auto' && battery.low);
function saverSkips(now) {
  if (!saving()) return false;
  const gap = paused ? 100 : 1000 / 30;
  if (now - battery.frameAt < gap - 4) return true; // (a few ms early is fine: frames come every 16.7 or so)
  battery.frameAt = now;
  return false;
}
function saveSettings() {
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch { /* storage unavailable */ }
}

// ---------- renderer / scene ----------
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
// (v48) render resolution, as pixels drawn per CSS pixel. A phone's screen packs 2-3 of its own pixels into each
// one, and drawing them all cost a lot of speed for a little sharpness. Auto draws phones at 1 (computers at up to
// 1.5, as before), and lowers it while the game runs slowly: before the Auto graphics preset turns effects off,
// down to RES_FLOOR, and below that only once every effect is off.
const RES_LEVELS = [0.5, 0.67, 0.75, 0.85, 1, 1.25, 1.5, 2];
const RES_FLOOR = 0.75;
const isPhone = matchMedia('(pointer: coarse)').matches;
const dpr = () => window.devicePixelRatio || 1;
const autoRes = { i: 0, cap: 0, capT: 0, timer: 4, fps: [], good: 0 };
// the levels Auto can use: up to 1 on a phone, 1.5 on a computer (and never past what the screen has)
const autoResLevels = () => { const top = Math.min(dpr(), isPhone ? 1 : 1.5); const l = RES_LEVELS.filter((r) => r < top - 0.01); l.push(top); return l; };
function resetAutoRes() { const l = autoResLevels(); autoRes.i = autoRes.cap = l.length - 1; autoRes.capT = 0; autoRes.fps = []; autoRes.good = 0; autoRes.timer = 4; }
resetAutoRes();
const fullRatio = () => settings.res === 'auto' ? autoResLevels()[Math.min(autoRes.i, autoResLevels().length - 1)] : Math.min(+settings.res, Math.max(1, dpr()));
// (F7) the battery saver draws a level smaller
const renderRatio = () => { const r = fullRatio(); return saving() ? [...RES_LEVELS].reverse().find((l) => l < r - 0.01) ?? r : r; };
let appliedRatio = 0;
function applyRes() {
  const r = renderRatio();
  if (r === appliedRatio) return;
  appliedRatio = r;
  renderer.setPixelRatio(r);
  renderer.setSize(window.innerWidth, window.innerHeight);
}
applyRes();
$('game').prepend(renderer.domElement);

const SKY = 0x87c5f5;
const scene = new THREE.Scene();
scene.background = new THREE.Color(SKY);
scene.fog = new THREE.Fog(SKY, 38, 80);

const camera = new THREE.PerspectiveCamera(settings.fov, window.innerWidth / window.innerHeight, 0.05, 160);
camera.rotation.order = 'YXZ';
camera.layers.enable(WATER_LAYER); camera.layers.enable(LATE_LAYER); // (see graphics.js)

const atlasCanvas = createAtlas();
const atlas = new THREE.CanvasTexture(atlasCanvas);
atlas.magFilter = THREE.NearestFilter;
atlas.minFilter = THREE.NearestFilter;
atlas.generateMipmaps = false;
atlas.colorSpace = THREE.SRGBColorSpace;
const material = new THREE.MeshBasicMaterial({ map: atlas, vertexColors: true, alphaTest: 0.5 });

// what glows on things that give off light (v41): a lamp's glass, a torch's flame, all of it;
// on a block like uranium ore, only its bright flecks (and not tiles plain blocks share, like a shrine's bricks)
const glowMask = (() => {
  const modes = new Map(), plain = new Set();
  const put = (t, m) => { if (t != null && modes.get(t) !== 'all' && modes.get(t) !== 'fire') modes.set(t, m); };
  for (const def of BLOCKS) {
    if (!def) continue;
    const faces = [def.top, def.side, def.bottom, def.front];
    if (!(def.light > 0)) { if (!def.model && !def.shape) for (const t of faces) plain.add(t); continue; }
    if (def.model) {
      for (const [, , , , , , tiles, glow] of def.model) if (glow) for (const t of typeof tiles === 'number' ? [tiles] : Object.values(tiles)) put(t, 'all');
    } else if (def.shape) put(def.shape === 'torch' ? def.top : def.side, 'all');
    else {
      // (v45) the fire in a lit oven, smelter or kiln front glows, flame and embers, so it blooms
      if (def.lit && def.front != null) modes.set(def.front, 'fire');
      for (const t of faces) put(t, def.liquid || def.sound === 'glass' ? 'all' : 'parts');
    }
  }
  for (const [t, m] of modes) if (m === 'parts' && plain.has(t)) modes.delete(t); // ('fire' fronts are only ever lit blocks')
  // (v46) the shiny tiles: metal, ice, glass, crystal (and obsidian), for the sun's highlight on them
  const shine = new Map();
  for (const [k, t] of Object.entries(TILES)) {
    if (/_ORE|_CHEST_/.test(k)) continue;
    if (/^(IRON|GOLD|STEEL|STAINLESS|COPPER|SILVER|BRONZE|TIN|LEAD|ZINC|ELECTRUM|NICKEL|TUNGSTEN|MIRROR_BACK)\b|^(IRON|GOLD|STEEL)/.test(k)) shine.set(t, 1);
    else if (/^(ICE|PACKED_ICE|GLASS|CRYSTAL|OBSIDIAN|CAMERA_LENS|MONITOR_SCREEN)$/.test(k)) shine.set(t, 0.6);
  }
  for (let i = 0; i < COLORS.length; i++) shine.set(TILES.STAINED + i, 0.6);
  for (let i = 0; i < METAL_BLOCKS.length; i++) shine.set(TILES.METAL_BLOCK + i, 1);
  const tex = new THREE.CanvasTexture(createGlowMask(atlasCanvas, modes, shine));
  tex.magFilter = tex.minFilter = THREE.NearestFilter; tex.generateMipmaps = false;
  return tex;
})();

// World lighting: each pixel gets max(daylight x sunlight, torch light, faint ambient).
// Sunlight and torch light are baked per vertex (how much of each reaches that spot);
// daylight is a uniform set by the sky, so nights darken everything the sun reaches,
// caves stay dark all day, and torches glow wherever they are.
const AMBIENT = 0.03; // linear; just enough to make out cave walls without a torch
const lightUniforms = { uGlowMap: { value: glowMask }, uHand: { value: new THREE.Vector4(0, 0, 0, 0) }, uDay: { value: 1 }, uFlicker: { value: 1 }, uAmbient: { value: AMBIENT }, uTints: { value: TINTS.map((c) => new THREE.Vector3(...c)) }, uWet: { value: 0 }, ...gfxUniforms };
function addTorchLight(mat, water = false) {
  // (sky also carries a "next to water" flag, +2, for caustics: see World.buildChunkGeometry)
  // (v48: each effect is compiled in only when it's on: see gfxDefines in graphics.js)
  gfxMaterials.add(mat);
  mat.customProgramCacheKey = () => (water ? 'world-water:' : 'world-solid:') + Object.keys(mat.defines ?? {}).join(',');
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, lightUniforms);
    // torch light comes in as brightness + 2 x its colour (see TINTS): decoded here, per vertex
    // (and a portable lamp you carry lights what's within HAND_REACH of you: uHand is where it is, and how bright)
    shader.vertexShader = `attribute float torch;\nattribute float sky;\nvarying vec3 vTorchC;\nvarying float vSky;\nvarying vec3 vWorldP;\nuniform vec3 uTints[${TINTS.length}];\n` + GFX_VERT_HEAD + shader.vertexShader
      .replace('#include <color_vertex>', '#include <color_vertex>\nfloat tintI = floor(torch * 0.5);\nvTorchC = (torch - tintI * 2.0) * uTints[int(tintI)];\n' + GFX_VERT_DECODE)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWorldP = (gfxModelM * vec4(position, 1.0)).xyz;\n' + GFX_VERT_SWAY); // ((F2) after <batching_vertex>, which it needs)
    // (v40: the bright parts of things that give off light, like a torch's flame or a lamp's glass, glow: brighter
    // than anything lit, by day too, and bright enough to bloom. v45: from the texture's own colour, not the face's
    // shading, so a torch's flame glows the same on all four sides)
    shader.fragmentShader = 'uniform sampler2D uGlowMap;\nuniform float uWet;\nuniform float uDay;\nuniform float uFlicker;\nuniform float uAmbient;\nuniform vec4 uHand;\nvarying vec3 vTorchC;\nvarying float vSky;\nvarying vec3 vWorldP;\nvarying float vGlow;\n' + GFX_FRAG_HEAD + shader.fragmentShader
      .replace('#include <color_fragment>',
        '#include <color_fragment>\nvec3 baseC = diffuseColor.rgb;\nfloat hl = 0.0;\nif (uHand.w > 0.0) hl = uHand.w * pow(clamp(1.0 - distance(vWorldP, uHand.xyz) / 13.0, 0.0, 1.0), 1.4);\n' + GFX_SUN_TERM +
        'diffuseColor.rgb *= max(max(max(sunT * sunC, vec3(uAmbient)), torchT), vec3(hl, hl * 0.96, hl * 0.86));\n' +
        // (v46) the sun's highlight on shiny things (metal, ice, glass), and on open ground wet with rain
        (water ? '' : '#ifdef GFX_SHINE\n{ float shine = texture2D(uGlowMap, vMapUv).b; vec3 N = gfxNormal(); vec3 V = normalize(cameraPosition - vWorldP);\n' +
          'float wet = uWet * step(0.7, N.y) * smoothstep(0.85, 1.0, vSky) * smoothstep(0.35, 0.65, fract(sin(dot(floor(vWorldP.xz * 2.0), vec2(12.99, 78.23))) * 437.58) * 0.5 + 0.5 * sin(vWorldP.x * 0.7 + 1.3 * sin(vWorldP.z * 0.5)));\n' +
          // (v46) with full traced lighting, shiny things and puddles mirror what's around them (the blocks, or the sky)
          '#ifdef GFX_VOX\nif (uVoxOn > 1.5) { float rk = max(shine * 0.6, wet * 0.5); if (rk > 0.02) { float fr = 0.25 + 0.75 * pow(1.0 - max(dot(N, V), 0.0), 4.0);\n' +
          '  diffuseColor.rgb = mix(diffuseColor.rgb, gfxVoxReflect(reflect(-V, N), N) * mix(vec3(1.0), baseC / max(vColor.rgb, vec3(0.2)), shine * 0.6), rk * fr); } }\n#endif\n' +
          'float k = max(shine, wet * 0.8);\n' +
          'if (k > 0.0 && sunT > 0.02 && uSunStr > 0.0) { float s = pow(max(dot(N, normalize(uSunDir + V)), 0.0), mix(28.0, 90.0, shine)); diffuseColor.rgb += min(sunC * s * k * sunT * uSunStr, vec3(0.7)); } }\n#endif\n') +
        (water ? '' : 'if (vGlow > 0.5) { vec2 gm = texture2D(uGlowMap, vMapUv).rg; vec3 glowC = baseC / max(vColor.rgb, vec3(0.25)); diffuseColor.rgb = mix(diffuseColor.rgb, max(diffuseColor.rgb, glowC * (1.7 + 0.25 * uFlicker + gm.y * (1.6 + 0.6 * uFlicker))), gm.x); }\n') + (water ? GFX_WATER : ''))
      // (v46) path tracing: the plain pictures it lights (the colour of the block without light, its distance,
      // which way it faces and how much it glows; see renderPathTraced in graphics.js)
      .replace('#include <dithering_fragment>', '#include <dithering_fragment>\n#ifdef GFX_PT\n' +
        'if (uPTPass > 0.5) { float ptE = vGlow > 0.5 ? texture2D(uGlowMap, vMapUv).r : 0.0;\n' +
        // (v47: and how shiny it is, for path-traced reflections: metal, glassy, or a wet patch of open ground after rain)
        (water ? '' : '  float ptS = texture2D(uGlowMap, vMapUv).b; vec3 ptN = gfxNormal(); gfxPTShine = ptS > 0.8 ? 2.0 : ptS > 0.3 ? 1.0 : 0.0;\n' +
          '  if (gfxPTShine < 0.5 && uWet > 0.0 && ptN.y > 0.7 && vSky > 0.85 && uWet * (fract(sin(dot(floor(vWorldP.xz * 2.0), vec2(12.99, 78.23))) * 437.58) * 0.5 + 0.5 * sin(vWorldP.x * 0.7 + 1.3 * sin(vWorldP.z * 0.5))) > 0.45) gfxPTShine = 3.0;\n') +
        '  gl_FragColor = gfxPTOut(baseC / max(vColor.rgb, vec3(0.05)), vWorldP, gfxNormal(), ptE, 0.0); if (uPTPass < 1.5) gl_FragColor.a = diffuseColor.a; }\n#endif\n');
  };
  mat.userData.ptWorld = true;
}
addTorchLight(material);

const waterTex = new THREE.CanvasTexture(createWaterCanvas());
waterTex.wrapS = waterTex.wrapT = THREE.RepeatWrapping;
waterTex.magFilter = THREE.NearestFilter;
waterTex.minFilter = THREE.NearestFilter;
waterTex.generateMipmaps = false;
waterTex.colorSpace = THREE.SRGBColorSpace;
const waterMat = new THREE.MeshBasicMaterial({
  map: waterTex, vertexColors: true, transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: false,
});
addTorchLight(waterMat, true);
const materials = { solid: material, water: waterMat };
// optional fancy graphics: shadows, bloom, water (see graphics.js)
const gfx = new Graphics(renderer, settings.gfx);
gfx.shaftStr = settings.shaftStr / 100;
gfx.sunRays = settings.sunRays / 100; gfx.moonRays = settings.moonRays / 100;
// (v46) traced lighting: the world, and each block's colour, for the 3D picture of the blocks around you
gfx.voxWorld = () => world;
gfx.voxPalette = makePalette(atlasCanvas);
// (v46) path tracing: the creatures (and you: your body casts light and shade even when you can't see it)
gfx.ptObjects = () => { const l = mobs ? mobs.mobs.map((m) => m.root) : []; if (avatar && !dead) l.push(avatar.root); return l; };
gfx.ptEnv = () => ({ day: lightUniforms.uDay.value, ambient: lightUniforms.uAmbient.value, wind: weather.storm ? 2.2 : weather.raining ? 1.5 : 1 });
// (v46) sunlight through stained glass takes on its colour (its leading still casts a shadow): see graphics.js
gfx.glass = {
  material, first: TILES.STAINED, count: COLORS.length, cols: ATLAS_COLS,
  colours: COLORS.map((c) => { const v = new THREE.Color().setRGB(c.rgb[0] / 255, c.rgb[1] / 255, c.rgb[2] / 255, THREE.SRGBColorSpace); const m = Math.max(v.r, v.g, v.b); return new THREE.Vector3(v.r, v.g, v.b).multiplyScalar(1 / Math.max(m, 0.35)); }),
};
// torch shadows: the nearest lights (not lava, not ones out in the sun) within 16 blocks (24 for many lights)
gfx.findLights = (n) => {
  if (!world || !player) return [];
  const px = Math.floor(player.pos.x), py = Math.floor(player.pos.y + 1), pz = Math.floor(player.pos.z);
  const day = lightUniforms.uDay.value, found = [], R = n > 5 ? 24 : 16, V = n > 5 ? 12 : 10;
  for (let y = py - V; y <= py + V; y++) for (let x = px - R; x <= px + R; x++) for (let z = pz - R; z <= pz + R; z++) {
    const id = world.get(x, y, z);
    if (id === AIR) continue;
    const def = BLOCKS[id];
    if (!def || !(def.light >= 6) || def.liquid) continue;
    if (!gfx.opts.torchDay && day * world.skyAt(x, y, z) / 15 > 0.35) continue; // drowned out by daylight (unless shadows by day are on)
    found.push({ x: x + 0.5, y: y + 0.55, z: z + 0.5, r: def.light + 1, c: TINTS[def.tint] ?? TINTS[0], d: (x - px) ** 2 + (y - py) ** 2 + (z - pz) ** 2 });
  }
  found.sort((a, b) => a.d - b.d);
  return found.slice(0, n);
};
// (v47) path tracing's lights: every light within 32 blocks, in sun or not, and the open tops of lava as lights too,
// gathered into patches 4 blocks across (a patch's light is as wide as the patch and stronger the more lava it holds)
gfx.findPTLights = (n) => {
  if (!world || !player) return [];
  const px = Math.floor(player.pos.x), py = Math.floor(player.pos.y + 1), pz = Math.floor(player.pos.z);
  const found = [], R = 32, V = 14, lava = new Map();
  for (let y = py - V; y <= py + V; y++) for (let x = px - R; x <= px + R; x++) for (let z = pz - R; z <= pz + R; z++) {
    const id = world.get(x, y, z);
    if (id === AIR) continue;
    const def = BLOCKS[id];
    if (!def || !(def.light >= 6)) continue;
    if (def.liquid) {
      if (id !== LAVA || world.get(x, y + 1, z) === LAVA) continue;
      const k = `${x >> 2},${y >> 2},${z >> 2}`, p = lava.get(k);
      if (p) { p.x += x; p.y += y; p.z += z; p.n++; } else lava.set(k, { x, y, z, n: 1 });
      continue;
    }
    found.push({ x: x + 0.5, y: y + 0.55, z: z + 0.5, r: def.light + 1, c: TINTS[def.tint] ?? TINTS[0], size: 0.3, d: (x - px) ** 2 + (y - py) ** 2 + (z - pz) ** 2 });
  }
  for (const p of lava.values()) {
    const x = p.x / p.n + 0.5, y = p.y / p.n + 1.0, z = p.z / p.n + 0.5, k = Math.min(2.4, 0.9 + p.n / 8);
    found.push({ x, y, z, r: 10 + Math.min(5, Math.sqrt(p.n) * 1.2), c: [1.0 * k, 0.42 * k, 0.12 * k], size: 3.5, d: (x - px) ** 2 + (y - py) ** 2 + (z - pz) ** 2 });
  }
  found.sort((a, b) => a.d - b.d);
  return found.slice(0, n);
};
// water reflections: the height of the water surface around you (the most common nearby, weighted by
// closeness), looked for twice a second
let waterLookT = 0;
function findWaterLevel(dt) {
  if ((waterLookT -= dt) > 0) return;
  waterLookT = 0.5;
  if (!settings.gfx.reflections || !world || !player) { gfx.waterY = null; return; }
  const ex = Math.floor(player.eye.x), ey = Math.floor(player.eye.y), ez = Math.floor(player.eye.z);
  const votes = new Map();
  for (let dx = -14; dx <= 14; dx += 2) for (let dz = -14; dz <= 14; dz += 2) {
    for (let y = ey; y >= ey - 24; y--) {
      const id = world.get(ex + dx, y, ez + dz);
      if (id === AIR) continue;
      if (id === WATER && world.get(ex + dx, y + 1, ez + dz) === AIR) votes.set(y, (votes.get(y) ?? 0) + 1 / (1 + Math.hypot(dx, dz)));
      break;
    }
  }
  let best = null, most = 0;
  for (const [y, v] of votes) if (v > most) { most = v; best = y; }
  gfx.waterY = best === null ? null : best + 0.875; // (the surface sits a little below the block top)
}
gfx.onFail = (key) => { goCustom(); settings.gfx[key] = key === 'torches' || key === 'shadows' || key === 'shafts' || key === 'traced' || key === 'godrays' ? 0 : false; saveSettings(); updateGfxLabels(); toast(T`${GFX_NAMES[key]} doesn't work on this device — turned off`, 4000); };

const sky = new Sky(scene);
const farLand = new FarLand(scene, null, lightUniforms.uDay); // (v41: the land past the loaded chunks)
const sound = new Sound();
const music = new Music(sound); // (v29)
sound.volume = settings.volume / 100;
music.volume = settings.music / 100;
// audio may only start after a user gesture
for (const ev of ['touchstart', 'pointerdown', 'keydown']) {
  window.addEventListener(ev, () => sound.unlock(), { capture: true, passive: true });
}

const icons = createIcons(atlasCanvas);
// (v38) what's in your hand, and you yourself (photo mode, third-person view)
const viewmodel = new Viewmodel(atlas, icons.canvases, ITEMS);
viewmodel.setLook(settings.look);
const avatar = new Avatar(settings.look, atlas, icons.canvases, ITEMS);
avatar.root.visible = false;
scene.add(avatar.root);
// v38: multiplayer (see net.js, and server/server.js)
const net = new Net({ scene, atlas, icons: icons.canvases, ITEMS, on: {
  welcome: (m) => mpWelcome(m), block: (x, y, z, id) => mpBlock(x, y, z, id), chat: (name, text, mine, sys) => addChat(name, text, mine, sys),
  role: () => renderMp(), tp: (p, by) => mpTp(p, by), admin: (m) => mpAdmin(m),
  doc: (h, v) => netDoc(h, v), tune: (m) => netTune(m),
  host: (me, name) => { if (me && weather.timer > 1e6) weather.timer = 120 + Math.random() * 300; addChat(null, me ? T`You are now the host: your game keeps the time and weather for everyone` : T`${name ?? T`Someone`} is now the host`); clockTimer = 0; renderMp(); },
  clock: (c) => applyClock(c),
  kv: (ch, k, v) => applyKv(ch, k, v),
  mobs: (from, l, g) => { if (worldReady && activeSlot === MP_SLOT) mobs.netIn(from, l, g); },
  drop: (m) => netDrop(m), got: (u) => netGot(u), gone: (u) => netGone(u), beds: (n, of, go) => netBeds(n, of, go),
  join: (name) => addChat(null, T`${name} joined`), leave: (name) => addChat(null, T`${name} left`), status: (st, why) => mpStatus(st, why),
  pvp: (on, by) => { addChat(null, on ? T`${by ?? T`The host`} turned PvP on: players can hurt each other` : T`${by ?? T`The host`} turned PvP off`); renderMp(); },
  hit: (m, r) => netHit(m, r), finale: (m) => netFinale(m), hazard: (m) => netHazard(m), vigil: (m) => netVigil(m),
  warden: (m) => netWarden(m), bell: (m) => netBell(m), // (F6)
} });
let viewMode = 0; // 0 first person, 1 behind you, 2 facing you
const VIEW_NAMES = [T`First person`, T`Third person (behind)`, T`Third person (front)`];
function swingArm() { swungSince = true; viewmodel.swing(); avatar.swing(); if (net.live) { const now = performance.now(); if (now - (swingArm.sent ?? 0) > 250) { swingArm.sent = now; net.send({ t: 'swing' }); } } }
// how bright it is where you stand (for your arm, what you hold, and your character)
function lightHere() {
  const x = Math.floor(player.pos.x), y = Math.min(H - 1, Math.floor(player.pos.y + 1.2)), z = Math.floor(player.pos.z);
  return {
    sun: lightUniforms.uDay.value * skyBrightness(world.skyAt(x, y, z)),
    torch: Math.max(lightBrightness(world.lightAt(x, y, z)) * lightUniforms.uFlicker.value, lightUniforms.uHand.value.w * 0.9),
    ambient: lightUniforms.uAmbient.value,
  };
}
// place the camera behind (or in front of) you, pulled in where a wall is in the way
function thirdPersonCamera(eye) {
  const d = player.lookDir();
  const back = viewMode === 1 ? d.clone().negate() : d.clone();
  let dist = 4;
  for (let t = 0.3; t <= 4; t += 0.1) {
    const p = eye.clone().addScaledVector(back, t);
    if (world.isSolid(Math.floor(p.x), Math.floor(p.y), Math.floor(p.z))) { dist = Math.max(0.3, t - 0.3); break; }
  }
  camera.position.copy(eye).addScaledVector(back, dist);
  camera.lookAt(eye);
}
function updateMe(dt) {
  const held = inventory.heldId();
  viewmodel.setItem(held);
  avatar.setHeld(held);
  const light = lightHere();
  const speed = Math.hypot(player.vel.x, player.vel.z);
  const swimming = player.inWater && !player.onGround && !riding && !ridingMob;
  avatar.root.visible = !dead && (photoMode || viewMode > 0);
  // in first person your body is hidden but still casts its shadow (sun and torches)
  const fpShadow = !dead && !avatar.root.visible;
  gfx.shadowOnly = fpShadow ? [avatar.root] : [];
  if (avatar.root.visible || fpShadow) avatar.update(dt, { pos: player.pos, yaw: player.yaw, pitch: player.pitch, speed, swimming, onGround: player.onGround, gliding: player.gliding, light });
  // (v44) in first person, the glider's wing and bar over and in front of you
  fpGlider.visible = player.gliding && !avatar.root.visible && !dead;
  if (fpGlider.visible) {
    const e = player.eye;
    fpGlider.position.set(e.x - Math.sin(player.yaw) * 0.3, e.y + 0.82, e.z - Math.cos(player.yaw) * 0.3); // (just overhead, the bar in your hands)
    fpGlider.rotation.set(0, player.yaw, 0);
    lightColour(fpGliderMat.color, light);
  }
  viewmodel.update(dt, { moving: Math.min(1, speed / 4.3), onGround: player.onGround, swimming, aspect: camera.aspect, light });
}
const fpGliderMat = new THREE.MeshBasicMaterial({ vertexColors: true });
const fpGlider = gliderGroup(fpGliderMat, []);
fpGlider.visible = false;
fpGlider.traverse((o) => { o.userData.noShadow = true; });
scene.add(fpGlider);
const mobs = new MobManager(scene, sound);
const arrows = new ArrowManager(scene, sound);
const fishing = new Fishing(scene, sound);

// ---------- night creatures ----------
const difficulty = () => DIFFICULTY[settings.difficulty] ?? DIFFICULTY.worrying;
// How hard each thing in your hand hits a creature (bare hand: 2). Creatures have 10-30 health.
const WEAPON_DAMAGE = { [WOOD_SHOVEL]: 3, [STONE_SHOVEL]: 4, [WOOD_PICK]: 3, [STONE_PICK]: 4, [WOOD_AXE]: 4, [STONE_AXE]: 6 };
let lastSwing = 0; // time of the last swing at a creature (a short pause between swings, in real time)
let miredUntil = 0; // (gaps A) slowed by a bog lurker's mud until then (performance.now())

// A creature's hit knocks you back away from it. (E5) A dodge is untouchable for a moment; a swing just before a
// blow lands (with a sword, spear or axe, facing it) parries it and leaves the creature reeling. A charge can't be
// parried (step aside), and knocks you a long way.
mobs.onHurtPlayer = (amount, cause, from, kind, m, how = {}) => {
  if (dead) return;
  if (dodging()) { toast(T`Dodged!`, 500); return; }
  if (m && !how.charge && parried(from)) {
    mobs.daze(m, PARRY_DAZE);
    sound.place('stone'); toast(T`Parried!`, 700); achieve('parry');
    return;
  }
  if (SPECIES[kind]?.poisons && !shieldBlocks(from, 0)) {
    poisoned = Math.max(poisoned, SPECIES[kind].poisons);
    toast(SPECIES[kind].poisonText ?? T`The spider's bite poisoned you!`, 1800);
    renderHealth();
  }
  if (SPECIES[kind]?.mires && !shieldBlocks(from, 0)) { miredUntil = performance.now() + SPECIES[kind].mires * 1000; toast(T`The bog lurker's mud clings to your legs!`, 1600); } // (gaps A)
  const dx = player.pos.x - from.x, dz = player.pos.z - from.z, len = Math.hypot(dx, dz) || 1;
  const knock = how.charge ? 13 : 7;
  player.kx = (dx / len) * knock; player.kz = (dz / len) * knock;
  if (player.onGround) player.vel.y = how.charge ? 6.5 : 4.5;
  if (how.sweep) { player.kx = how.sweep.x * 15; player.kz = how.sweep.z * 15; player.vel.y = Math.max(player.vel.y, 5.5); player.gliding = false; } // ((R4) a hushwing sweeps you off your feet)
  if (shieldBlocks(from, amount)) return;
  if (SPECIES[kind]?.deep && inventory.count(BK.DEEPWARD_CHARM) > 0) amount *= 0.5; // (next Cb2: the Deepward Charm)
  damage(armoured(amount), cause);
};
mobs.onBonk = () => achieve('bonk'); // (E5) a hornback charged into a wall
mobs.onShoot = (origin, dir, dmg, kind) => { const a = arrows.shootThorn(origin, dir, dmg); if (a) a.from = kind; };

function giveDrops(drops) {
  for (const [id, n] of drops) {
    if (inventory.add(id, n) > 0) toast(T`Inventory full: dropped at your feet`);
    else { toast(`+${n} ${itemName(id)}`, 1200); sound.pop(); }
  }
}
const hudIcons = createHudIcons();

// block highlight + break cracks
const highlight = new THREE.LineSegments(
  new THREE.EdgesGeometry(new THREE.BoxGeometry(1.004, 1.004, 1.004)),
  new THREE.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.55 }),
);
highlight.visible = false;
scene.add(highlight);

const crackTextures = createCrackCanvases().map((c) => {
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
  return t;
});
const crackMat = new THREE.MeshBasicMaterial({
  map: crackTextures[0], transparent: true, depthWrite: false,
  polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
});
const crack = new THREE.Mesh(new THREE.BoxGeometry(1.002, 1.002, 1.002), crackMat);
crack.visible = false;
scene.add(crack);

// ---------- game state ----------
let world, player, controls;
const inventory = new Inventory();
let paused = true;
let target = null; // raycast hit
let targetMob = null; // { mob, t } when the crosshair is on an animal (closer than any block)
let targetPlayer = null; // { id, r, t } when it's on another player, and PvP is on (v41)
let targetCart = null; // { cart, t } when the crosshair is on a minecart
const breakState = { key: '', progress: 0, pause: 0 };
const BREAK_PAUSE = 0.25; // seconds between blocks while breaking is held (survival)
let openedAt = null; // the station block (crafting table or churn) tapped to open crafting
const MAX_HUNGER = 20;
let hunger = MAX_HUNGER; // 0..20; each bread-loaf icon on the bar is 2 points
let day = 1; // days survived; goes up at each sunrise
const MAX_HEALTH = 20, MAX_AIR = 10;
let health = MAX_HEALTH; // 0..20; each heart is 2 points
let air = MAX_AIR; // seconds of breath left underwater
let poisoned = 0; // seconds of food poisoning left
let dead = false;
let fallTop = null; // highest point of the current fall, for fall damage
const timers = { regen: 0, starve: 0, poison: 0, drown: 0, lava: 0, fence: 0 };
let bowCharge = 0; // seconds the bow has been drawn (holding)
let bedSpawn = null; // { x, y, z } of the bed you last used: where you respawn
// (gaps B) What dying costs, per world: 'keep' (you keep everything: the old way, and creative), 'grave' (everything
// you carried waits in a grave where you fell, less a quarter of your coins) or 'hardcore' (one life: the world ends).
const STAKES = ['keep', 'grave', 'hardcore'];
let stakes = 'keep', worldOver = false;
let companion = null; // (gaps B) { name, until, home: { key, name, x, z }, down: day knocked out | null } while you have one hired
let homes = []; // (gaps B) houses you've bought: [{ key, name, x, y, z, bed: { x, y, z } }]
let graves = []; // [{ x, y, z, items: [stack | null], day }]: your graves, and what's in them (x null: not yet placed)
// Lit lamps: "x,y,z" -> seconds left in the fuel unit now burning (each unit lasts one in-game day).
const lamps = new Map();
const stations = new Stations(); // what's inside each oven and smelter
const kinetics = new Kinetics(scene, atlas); // water wheels, shafts and gears, and what they drive
const electric = new Electric(); // generators, electrum wire and the machines that run on electricity
const powerAt = (x, y, z) => kinetics.powerAt(x, y, z) || electric.speedAt(x, y, z);
const electricHooks = {
  setBlock: (x, y, z, id) => world.setBlock(x, y, z, id),
  signalAt: (x, y, z) => signalAt(x, y, z),
  daylight: () => sky.light,
  raining: () => weather.raining,
  storm: () => weather.raining && weather.storm, // (F6) stormglass
  wants: (n) => {
    const d = BLOCKS[n.id];
    if (d.quarry) return machines.quarryWants(n.x, n.y, n.z);
    if (d.rail) return carts.carts.some((c) => c.x === n.x && c.y === n.y && c.z === n.z); // an electric rail, while a cart's on it
    if (d.lift) return lift?.from === `${n.x},${n.y},${n.z}`; // a lift, while it's carrying you
    if (d.tesla) return !!teslaTarget(n); // a tesla coil, while there's a creature to zap
    return undefined;
  },
  wireless: (n, amount) => wirelessCharge(n, amount),
  meltdown: (x, y, z) => meltdown(x, y, z),
  alarm: (x, y, z, k) => {
    const d = Math.hypot(x + 0.5 - player.pos.x, y + 0.5 - player.pos.y, z + 0.5 - player.pos.z);
    if (d < 40) sound.alarm(Math.min(1, 1.2 - d / 40));
    if (d < 40 && (reactorWarned -= 1) <= 0) { reactorWarned = 8; toast(T`A reactor is overheating (${Math.round(k * 100)}%): cool it with water, take its rods out or give it a signal!`, 3500); }
  },
};
let reactorWarned = 0;
// What's inside backpacks, and inside machines taken up with a spanner: pack id -> contents. The stack holds
// the id as its `pack`, so the contents go wherever the stack goes (chests, belts, the ground) and are saved.
//   a backpack: { slots: [stack | null, ...] }
//   a machine:  { kind, inputs, fuel, out } (what was in it) and/or { charge } (a grid battery's or pad's)
//   a journal:  { note } (what's written in it)
const packs = new Map();
// (E2) what's written in books and played on music rolls, by hash (see the writing and music section)
const LORE_KEYS = new Set(LORE_DOCS.map(([h]) => h));
const docs = new Map(LORE_DOCS);
const docAsked = new Set();
let nextPack = 1;
function newPack(v) { const id = nextPack++; packs.set(id, v); return id; }
const cleanStack = (s) => (s && s.id > 0 && s.count > 0 ? {
  id: s.id, count: s.count, ...(s.wear > 0 ? { wear: +s.wear } : {}), ...(Array.isArray(s.ench) && s.ench.length ? { ench: s.ench.filter((e) => typeof e === 'string') } : {}),
  ...(s.on === true ? { on: true } : {}), ...(s.pack > 0 ? { pack: Math.floor(s.pack) } : {}), ...docProp(s), ...patProp(s),
} : null);
function loadPacks(list, next) {
  packs.clear();
  for (const e of Array.isArray(list) ? list : []) {
    if (!Array.isArray(e) || !(e[0] > 0) || !e[1] || typeof e[1] !== 'object') continue;
    const v = e[1], c = {};
    if (Array.isArray(v.slots)) c.slots = v.slots.slice(0, 54).map(cleanStack);
    if (typeof v.kind === 'string' && STATION_KINDS[v.kind]) {
      c.kind = v.kind;
      c.inputs = (Array.isArray(v.inputs) ? v.inputs : []).slice(0, 54).map(cleanStack);
      c.fuel = cleanStack(v.fuel); c.out = cleanStack(v.out);
    }
    if (v.charge > 0) c.charge = +v.charge;
    if (typeof v.note === 'string') c.note = v.note.slice(0, 4000);
    if (v.draft) c.draft = cleanDraft(v.draft); // (E2: a book being written)
    if (Number.isInteger(v.treasure)) c.treasure = v.treasure;
    packs.set(Math.floor(e[0]), c);
  }
  nextPack = Math.max(1, Math.floor(+next || 0), ...[...packs.keys()].map((k) => k + 1));
}
const signs = new Signs(scene); // what's written on each sign
const machines = new Machines(scene, icons); // pumps, drills, hoppers and belts
const logistics = new Logistics({ get world() { return world; }, stations, machines, electric }); // (v29: logistics pipes)
const apiculture = new Apiculture(); // (v31: bee houses)
// Where a bee house stands: is it day, is it raining, what season and what land.
const beeEnv = (x, y, z) => ({ day: sky.light > 0.5, raining: !!world.raining, season: seasonOf(day), biome: world.generator.biomeAt(x, z) });
const nightEnv = (x, y, z) => ({ ...beeEnv(x, y, z), day: false, raining: false });
const loose = new ItemDrops(scene, (id) => machines.makeSprite(id)); // items lying on the ground
const carts = new Carts(scene); // minecarts on rails
carts.onLoco = (c, what) => {
  const d = Math.hypot(c.pos.x - player.pos.x, c.pos.y - player.pos.y, c.pos.z - player.pos.z);
  const g = riding === c ? 1 : Math.max(0, 1 - d / 40);
  if (what === 'chuff') {
    sound.chuff(g * 0.8);
    if (d < 80) smoke.puff(c.pos.x + Math.sin(c.yaw) * 0.34, c.pos.y + 1.1, c.pos.z + Math.cos(c.yaw) * 0.34, { grey: 0.8, size: 0.45, life: 2.5, rise: 1.4 });
  }
  else if (what === 'hoot') sound.hoot(g);
  else if (what === 'couple') sound.place('stone');
  else if (what === 'tender' && riding === c) toast(T`The locomotive takes on coal from its tender (${c.loco.coal})`, 1500);
};
const vehicles = new Vehicles(scene); // boats and balloons
const ripples = new Ripples(scene); // (v38: rings, wakes and spray on the water)
const crows = new Crows(scene); // after ripe wheat (see birds.js)
const critters = new Critters(scene, sound); // owls, bats and fireflies
const sealife = new SeaLife(scene, sound); // (v44) fish, jellyfish, turtles and dolphins
sealife.onSting = () => { damage(1, T`stung by a jellyfish`); toast(T`Ouch! A jellyfish sting`); };
let riding = null; // the minecart you're sitting in
const minimap = new MiniMap($('map'), atlasCanvas);
const frames = new Frames(scene, icons); // what's shown in each item frame
const paintings = new Paintings(scene); // the pictures in paintings
const screens = new Screens(scene, renderer); // (v46) mirrors, and what security cameras see on monitors
screens.links = frames; // (a monitor's camera is kept with the item frames)
const weather = new Weather(scene);
weather.getWorld = () => world; // (to keep rain and snow off whatever's under cover)
const smoke = new Smoke(scene); // chimney and locomotive smoke
const fireworks = new Fireworks(scene);
fireworks.onBurst = (x, y, z) => {
  const d = Math.hypot(x - player.pos.x, y - player.pos.y, z - player.pos.z), g = Math.max(0, 1 - d / 160);
  if (g <= 0) return;
  sound.boom(0.22 * g);
  for (let i = 0; i < 4; i++) setTimeout(() => sound.crackle(0.6 * g), 250 + i * 120 + Math.random() * 100);
};
const bees = new Bees(scene, sound);
let ridingMob = null; // the camel you're riding
let boarded = null; // the boat or balloon you're in
let seated = null; // the chair you're sitting on: { x, y, z }
let targetVehicle = null; // { v, t } when the crosshair is on a boat or balloon
let zipping = null; // sliding along a zipline
// a cable car: a little red gondola that hangs from the line and carries you along it at an even speed
const CABLE_SPEED = 5;
const gondola = (() => {
  const g = new THREE.Group(), red = new THREE.MeshBasicMaterial({ color: 0xc82828 }), dark = new THREE.MeshBasicMaterial({ color: 0x5a5a60 });
  const glass = new THREE.MeshBasicMaterial({ color: 0xa8d4e8, transparent: true, opacity: 0.35 });
  const box = (w, h, d, m, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); g.add(b); };
  box(1.3, 0.12, 1.3, red, 0, 0, 0); // floor
  box(1.36, 0.1, 1.36, red, 0, 2.05, 0); // roof
  for (const [x, z] of [[-0.63, -0.63], [0.63, -0.63], [-0.63, 0.63], [0.63, 0.63]]) box(0.08, 2, 0.08, red, x, 1.03, z);
  for (const [w, d, x, z] of [[1.3, 0.04, 0, -0.64], [1.3, 0.04, 0, 0.64], [0.04, 1.3, -0.64, 0], [0.04, 1.3, 0.64, 0]]) { box(w, 0.6, d, red, x, 0.35, z); box(w, 1.2, d, glass, x, 1.25, z); }
  box(0.08, 0.7, 0.08, dark, 0, 2.45, 0); box(0.5, 0.12, 0.2, dark, 0, 2.8, 0); // hanger and wheels
  g.userData.mats = [red, dark, glass].map((m) => [m, m.color.clone()]);
  g.visible = false;
  scene.add(g);
  return g;
})();
machines.frames = frames; machines.carts = carts; machines.loose = loose;
machines.throwItem = (stack, pos, vel) => loose.spawn(stack, pos, vel, 0.5);
// v39: in multiplayer, things on the ground are shared. Something this game puts down (you threw it, or it
// happened in the part of the world your game runs) is sent to the others; what happens by itself in someone
// else's part (a machine spitting something out) comes from their game instead. Picking one up asks the server
// first, so only one of you gets it.
const looseSpawn = loose.spawn.bind(loose);
let dropN = 0;
function shareDrop(it) {
  if (!it) return it;
  it.uid = `${net.id}-${++dropN}`;
  net.send({ t: 'drop', u: it.uid, s: it.stack, p: [+it.pos.x.toFixed(2), +it.pos.y.toFixed(2), +it.pos.z.toFixed(2)], v: [+it.vel.x.toFixed(2), +it.vel.y.toFixed(2), +it.vel.z.toFixed(2)], d: it.delay });
  return it;
}
loose.spawn = (stack, pos, vel, delay) => {
  if (!mpOn() || !worldReady) return looseSpawn(stack, pos, vel, delay);
  if (!(net.capture > 0) && !ownsSpot(pos.x, pos.z, pos.y)) return null;
  return shareDrop(looseSpawn(stack, pos, vel, delay));
};
loose.share = () => mpOn();
loose.owns = (x, z, y) => ownsSpot(x, z, y);
loose.onTake = (it) => net.send({ t: 'take', u: it.uid });
function netDrop(m) {
  if (!worldReady || activeSlot !== MP_SLOT || loose.items.some((it) => it.uid === m.u)) return;
  const p = m.p, v = m.v ?? [0, 0, 0];
  const it = looseSpawn(m.s, { x: p[0], y: p[1], z: p[2] }, { x: v[0], y: v[1], z: v[2] }, m.d ?? 0);
  if (it) it.uid = m.u;
}
function netGot(u) {
  const it = loose.items.find((o) => o.uid === u);
  if (!it) return;
  loose.remove(it);
  const s = it.stack;
  const took = it.to ? machines.insert(world, stations, it.to[0], it.to[1], it.to[2], s, it.to[3], false) : pickUpLoose(s);
  if (s.count - took > 0) shareDrop(looseSpawn({ ...s, count: s.count - took }, it.pos, { x: 0, y: 0, z: 0 }, it.to ? 0.3 : 1));
}
function netGone(u) { const it = loose.items.find((o) => o.uid === u); if (it) loose.remove(it); }
// Whatever doesn't fit in the inventory drops at your feet, to pick up once you've made room.
inventory.overflow = (stack) => { if (!player) return; net.capture++; try { loose.spawn(stack, { x: player.pos.x, y: player.pos.y + 0.6, z: player.pos.z }, { x: 0, y: 1, z: 0 }, 1); } finally { net.capture--; } };
// An auto-crafter makes what the item frame on it shows: the first recipe for that thing.
const crafterRecipe = (x, y, z) => {
  const piped = logistics.crafterRecipe(x, y, z); // (a crafting pipe on it says what to make)
  if (piped) return piped;
  if (world.get(x, y, z) === PROG_CRAFTER) return progRecipe(x, y, z);
  const want = frames.around(world, x, y, z)[0];
  return want ? RECIPES.find((r) => r.out[0] === want && !r.secret) ?? null : null;
};
kinetics.engineOn = (x, y, z) => machines.engineOn(x, y, z);
kinetics.motorShare = (x, y, z) => electric.speedAt(x, y, z); // an electric motor turns on its share of the grid
machines.electric = electric;
machines.daylight = () => sky.light;
let padDing = 0;
machines.teleported = (x, y, z) => {
  // (a soft ding now and then as things arrive at a pad near you)
  const now = performance.now();
  if (now - padDing > 1500 && Math.hypot(x - player.pos.x, y - player.pos.y, z - player.pos.z) < 24) { padDing = now; sound.ding(); }
};
// a programmable crafter makes what the frame it's stepped to shows
const progRecipe = (x, y, z) => {
  const want = machines.progFrame(x, y, z, frames.around(world, x, y, z), signalAt(x, y, z));
  return want ? RECIPES.find((r) => r.out[0] === want && !r.secret) ?? null : null;
};
kinetics.engineStatus = (x, y, z) => machines.engineStatus(x, y, z);
// Bellows blowing into an oven or smelter (while they're turned) make it work half as fast again.
const boostAt = (x, y, z) => ([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]
  .some(([dx, dy, dz]) => world.get(x + dx, y + dy, z + dz) === BELLOWS && powerAt(x + dx, y + dy, z + dz) > 0) ? 1.5 : 1);
// Armour worn: an item id (or null) for helmet, chestplate, leggings and boots.
const armour = [null, null, null, null, null]; // (the fifth is the shield)
const armourWear = [0, 0, 0, 0, 0];
const armourEnch = [null, null, null, null, null]; // enchantments on what you're wearing
const clothes = [null, null, null, null]; // (F7) worn over the armour, for looks: hat, coat, legs, feet (stacks; a banner in the coat slot is a cape)
const armourPoints = () => armour.reduce((t, id) => t + (id ? ITEMS[id].armour.points : 0), 0);
// Each point of armour takes 4% off what creatures do to you, up to 80%.
const armourShare = () => Math.min(0.8, armourPoints() * 0.04);
const armoured = (amount) => { if (amount > 0) wearArmour(); return amount * (1 - Math.min(0.9, armourShare() * (1 + skillPerk('forging', 'armour')))) * (1 - skillPerk('melee', 'skin')) * (ridingMob?.armoured ? 0.5 : 1); }; // (an armoured horse takes half; v49: Master Smith, Thick Skin)
let caneToday = 0; // raw sugar cane eaten since sunrise: the 5th gives you food poisoning
const store = new ChunkStore();
let worldReady = false; // false while a world is loading: nothing gets saved until the player is placed

// (F1) ?seed=N in the address makes new worlds from that seed (for tests)
function newSeed() { const q = new URLSearchParams(location.search).get('seed'); return q && /^-?\d+$/.test(q) ? +q | 0 : (Math.random() * 2 ** 31) | 0; }

// View distance (in chunks) drives fog and the camera's far plane.
function applyViewDistance() {
  const r = settings.viewDistance;
  if (world) world.renderDistance = r;
  // (with distant land on, the fog moves out to where it ends, and the loaded chunks are clear to their edge)
  farLand.on = settings.farLand !== false;
  sky.fogFar = r * CHUNK + (farLand.on ? FAR_REACH : 0);
  sky.fogNear = farLand.on ? r * CHUNK * 0.8 : sky.fogFar * 0.55;
  sky.distanceFog = settings.fog !== false;
  camera.far = Math.max(160, sky.fogFar + 48);
  camera.updateProjectionMatrix();
  $('view-label').textContent = T`View distance: ${r * CHUNK} blocks`;
}

// The old 128 x 128 world is placed here, in the middle of the big world.
const LEGACY_OFFSET = WORLD_SIZE / 2 - LEGACY_W / 2;

// Rebuild a world saved by the previous version and store it as edited chunks in the big world.
async function migrateLegacyWorld(old) {
  $('load-text').textContent = T`Moving your world into the big world…`;
  await nextFrame();
  await store.clear();
  const blocks = buildLegacyWorld(old);
  const entries = [];
  const n = LEGACY_W / CHUNK, base = LEGACY_OFFSET / CHUNK;
  for (let cz = 0; cz < n; cz++) for (let cx = 0; cx < n; cx++) {
    const data = new Uint16Array(CHUNK_VOLUME);
    for (let y = 0; y < H; y++) for (let lz = 0; lz < CHUNK; lz++) for (let lx = 0; lx < CHUNK; lx++) {
      const x = cx * CHUNK + lx, z = cz * CHUNK + lz;
      data[localIndex(lx, y, lz)] = blocks[x + z * LEGACY_W + y * LEGACY_W * LEGACY_W];
    }
    entries.push([chunkKey(base + cx, base + cz), data]);
  }
  await store.saveMany(entries);
  const p = old.player && Number.isFinite(old.player.x) ? old.player : { x: 64.5, y: 50, z: 64.5, yaw: 0, pitch: 0 };
  const save = {
    seed: old.seed,
    inv: old.inv,
    autoJump: old.autoJump,
    time: old.time,
    player: { x: p.x + LEGACY_OFFSET, y: p.y, z: p.z + LEGACY_OFFSET, yaw: p.yaw, pitch: p.pitch },
    migrated: true,
  };
  writeSave(save);
  return save;
}

async function boot() {
  $('load-text').textContent = T`Opening save…`;
  if (!(await store.open())) toast(T`Storage is unavailable here, so this world won't be saved`, 5000);
  store.setSlot(settings.slot);
  let save = loadSave();
  const legacy = !save && settings.slot === 0 && loadSave(LEGACY_SAVE_KEY);
  if (legacy?.seed !== undefined) save = await migrateLegacyWorld(legacy);
  await startWorld(save);
  if (legacy?.seed !== undefined) toast(T`Your world now sits in the middle of a 16,384 × 16,384 block world.<br>Walk out past its edges to explore!`, 7000);
}

async function startWorld(save, opts = {}) {
  worldReady = false;
  paused = true;
  $('loading').classList.remove('hidden');
  if (world) world.dispose(scene);
  if (!save) await store.clear();
  const seed = save?.seed ?? newSeed();
  world = new World(seed, store, save ? !!save.tall : true); // (v43: new worlds are tall; older saves stay classic)
  world.cullCamera = camera; // (F1: chunks draw only the sections in this camera's view; F2: and only those it can see into)
  world.generator.setVillageLayout(...villageLayoutFor(save));
  world.generator.setBiomeLayout(...biomeLayoutFor(save));
  world.generator.setSeaLayout(!save || save.sea === 1 ? 1 : 0); // (next Ca: the great sea, in worlds made since)
  world.generator.setDeepLayout(!save || save.deep === 1 ? 1 : 0); // (next Cb: and the deep layer under it all)
  world.generator.setIsleLayout(...isleLayoutFor(save));
  farLand.setGenerator(world.generator);
  world.onError = reportError;
  // leaves falling from a tree you just cut drop their saplings and sticks to you, if you're nearby
  world.onLeafDecay = (x, y, z, was) => {
    const p = player.pos;
    if (dead || (x + 0.5 - p.x) ** 2 + (y + 0.5 - p.y) ** 2 + (z + 0.5 - p.z) ** 2 > 16 * 16) return;
    // a fruit tree's leaves give its own saplings (but not their fruit, which you'd pick)
    const fruit = BLOCKS[was]?.fruit;
    const drops = dropsFor(fruit ? fruit.bare : LEAVES, 0);
    if (drops.length) giveDrops(drops);
  };
  mobs.reset(world); bees.clear(); crows.clear(); critters.clear(); sealife.clear(); fires.clear(); hearths.clear(); smoke.clear(); fireworks.clear(); exitPhotoMode(); clearChestMark(); openGates.clear(); lockJobs.length = 0; piles.length = 0; mangers.clear(); clearRocks(); resetHazards(); strikeIn = 20; catGiftDay = -1; bellDay = -1; villageGrowth = new Map(); shownSeason = -1;
  kinetics.clear();
  kinetics.load(save?.kinetics);
  beltStart = null;
  for (const [k, f] of fuses) removeFuse(k, f);
  signs.load(save?.signs);
  frames.load(save?.frames);
  forgetTurns(); bpDecoded.clear(); bpPlacesOf = null; closeBpBook(); closeBpName(false); loadGhosts(save?.ghosts); // (F3)
  closeCarto(); // (F5)
  loose.load(save?.loose);
  pressedButtons.clear(); pressedPlates.clear(); detected.clear();
  logic.load(save?.logic);
  machines.load(save?.machines);
  logistics.load(save?.logistics); ordererLink = typeof save?.ordererLink === 'string' ? save.ordererLink : null;
  electric.load(save?.electric);
  loadPacks(save?.packs, save?.nextPack);
  loadDocs(save?.docs); boxPlayers.clear(); notesOn.clear(); rollPreview = null; if (playing) { playing.rec = null; closePlay(); }
  lift = null; releaseGrapple();
  carts.load(save?.carts);
  vehicles.load(save?.vehicles);
  loadZips(save?.zips);
  riding = null;
  ridingMob = null;
  boarded = null; zipping = null; gondola.visible = false; seated = null;
  arrows.reset();
  lastSwing = 0;
  applyViewDistance();
  $('load-text').textContent = T`Generating terrain…`;
  setProgress(0);
  await nextFrame();

  player.world = world;
  inventory.slots.fill(null);
  inventory.selected = 0;
  if (save?.inv) inventory.load(save.inv);
  inventory.onChange();

  if (save?.player && Number.isFinite(save.player.x)) {
    player.spawn(save.player.x, save.player.y, save.player.z);
    player.yaw = save.player.yaw || 0;
    player.pitch = save.player.pitch || 0;
  } else {
    respawn();
  }
  if (save && typeof save.autoJump === 'boolean') player.autoJump = save.autoJump;
  sky.time = Number.isFinite(save?.time) ? save.time : 0.02;
  hunger = Number.isFinite(save?.hunger) ? Math.max(0, Math.min(MAX_HUNGER, save.hunger)) : MAX_HUNGER;
  day = Number.isFinite(save?.day) ? Math.max(1, save.day | 0) : 1;
  health = Number.isFinite(save?.health) && save.health > 0 ? Math.min(MAX_HEALTH, save.health) : MAX_HEALTH;
  poisoned = Number.isFinite(save?.poisoned) ? Math.max(0, save.poisoned) : 0;
  bedSpawn = save?.bed && Number.isFinite(save.bed.x) ? save.bed : null;
  hushReturn = save?.hushReturn && Number.isFinite(save.hushReturn.x) ? save.hushReturn : null; // (R1)
  lanternDay = Number.isFinite(save?.lanternDay) ? save.lanternDay : -1; // (R4)
  lamps.clear();
  for (const [key, secs] of save?.lamps ?? []) if (typeof key === 'string' && Number.isFinite(secs)) lamps.set(key, secs);
  stations.load(save?.stations);
  for (let i = 0; i < 5; i++) {
    const id = save?.armour?.[i];
    armour[i] = ITEMS[id]?.armour?.piece === i ? id : null;
    armourWear[i] = armour[i] ? Math.max(0, +save?.armourWear?.[i] || 0) : 0;
    armourEnch[i] = armour[i] && Array.isArray(save?.armourEnch?.[i]) ? save.armourEnch[i] : null;
  }
  loadClothes(save?.clothes); // (F7)
  for (const k of Object.keys(effects)) effects[k] = Math.max(0, +save?.effects?.[k] || 0);
  caneToday = Number.isFinite(save?.caneToday) ? save.caneToday : 0;
  waypoints = Array.isArray(save?.waypoints) ? save.waypoints.filter((w) => w && [w.x, w.y, w.z].every(Number.isFinite)).map((w) => ({ x: w.x, y: w.y, z: w.z, name: String(w.name ?? 'Mark').slice(0, 16) })).slice(0, 12) : [];
  places = Array.isArray(save?.places) ? save.places.filter((p) => p && typeof p.kind === 'string' && [p.x, p.z].every(Number.isFinite)).slice(0, 400) : [];
  treasures = Array.isArray(save?.treasures) ? save.treasures.filter((t) => t && [t.x, t.z].every(Number.isFinite)) : [];
  quests = (Array.isArray(save?.quests) ? save.quests : []).map(loadQuest).filter(Boolean).slice(0, MAX_QUESTS);
  questsDone = Number.isInteger(save?.questsDone) ? save.questsDone : 0;
  tale = loadTale(save?.tale);
  oldWays = loadOldWays(save?.oldWays);
  talesDone = (Array.isArray(save?.talesDone) ? save.talesDone : []).filter((k) => typeof k === 'string').slice(-500);
  visited = (Array.isArray(save?.visited) ? save.visited : []).filter((e) => e && typeof e.key === 'string' && [e.x, e.z].every(Number.isFinite)).map((e) => ({ key: e.key, name: String(e.name ?? 'Village').slice(0, 40), x: e.x, z: e.z })).slice(0, 200);
  rumours = (Array.isArray(save?.rumours) ? save.rumours : []).map(loadRumour).filter(Boolean).slice(-RUMOURS_KEPT);
  catGiftDay = Number.isInteger(save?.catGiftDay) ? save.catGiftDay : -1;
  bellDay = Number.isInteger(save?.bellDay) ? save.bellDay : -1;
  world.soil = new Map((Array.isArray(save?.soil) ? save.soil : []).filter((e) => Array.isArray(e) && typeof e[0] === 'string' && e[1] && typeof e[1].kind === 'string'));
  for (const k of Array.isArray(save?.openGates) ? save.openGates.map((e) => (Array.isArray(e) ? e[0] : e)) : []) if (typeof k === 'string') openGates.set(k, LOCK_GATE);
  for (const [k, n] of Array.isArray(save?.mangers) ? save.mangers : []) if (typeof k === 'string' && n > 0) mangers.set(k, Math.min(MANGER_MAX, n | 0));
  for (const p of Array.isArray(save?.piles) ? save.piles : []) {
    if (!Array.isArray(p?.cells) || !Array.isArray(p.hole) || !(p.left > 0)) continue;
    piles.push({ cells: p.cells.filter((c) => Array.isArray(c) && c.length === 3).map((c) => c.map((v) => v | 0)), hole: p.hole.map((v) => v | 0), left: +p.left, total: +p.total || +p.left, puff: 0 });
  }
  for (const e of Array.isArray(save?.hearths) ? save.hearths : []) if (Array.isArray(e) && typeof e[0] === 'string' && Number.isFinite(e[1])) hearths.set(e[0], e[1]);
  for (const e of Array.isArray(save?.fires) ? save.fires : []) if (Array.isArray(e) && typeof e[0] === 'string' && Number.isFinite(e[1])) fires.set(e[0], e[1]);
  villageGrowth = new Map((Array.isArray(save?.villageGrowth) ? save.villageGrowth : []).filter((e) => Array.isArray(e) && typeof e[0] === 'string' && e[1] && Number.isFinite(e[1].deals))
    .map(([k, g]) => [k, { deals: g.deals, built: (Array.isArray(g.built) ? g.built : []).filter((h) => h && [h.x, h.y, h.z].every(Number.isFinite) && Array.isArray(h.door)),
      rep: Number.isFinite(g.rep) ? g.rep : 0, grown: Array.isArray(g.grown) ? g.grown.filter(Number.isInteger) : [], reqDay: Number.isInteger(g.reqDay) ? g.reqDay : -1, decorDay: Number.isInteger(g.decorDay) ? g.decorDay : -1,
      decor: (Array.isArray(g.decor) ? g.decor : []).filter((e) => Array.isArray(e) && e.length === 4 && e.every(Number.isFinite)),
      ...(Number.isInteger(g.fillDay) ? { fillDay: g.fillDay } : {}),
      ...(Array.isArray(g.qTaken) ? { qTaken: g.qTaken.filter((id) => typeof id === 'string').slice(-12) } : {}),
      ...(Array.isArray(g.posts) ? { posts: g.posts.filter(Number.isInteger) } : {}),
      ...(Array.isArray(g.wagon) && g.wagon.length === 4 && g.wagon.every(Number.isFinite) ? { wagon: g.wagon } : {}),
      ...(g.tavern?.none ? { tavern: { none: true } } : Array.isArray(g.tavern?.bar) && g.tavern.bar.length === 3 && g.tavern.bar.every(Number.isFinite) ? { tavern: { bar: g.tavern.bar, name: String(g.tavern.name ?? 'The Tavern').slice(0, 40), ...(Array.isArray(g.tavern.face) && g.tavern.face.length === 2 ? { face: g.tavern.face.map(Number) } : {}) } } : g.tavern?.b && [g.tavern.b.x, g.tavern.b.y, g.tavern.b.z].every(Number.isFinite) && Array.isArray(g.tavern.b.face)
        ? { tavern: { b: { kind: 'tavern', x: g.tavern.b.x, y: g.tavern.b.y, z: g.tavern.b.z, face: g.tavern.b.face.map(Number) }, name: String(g.tavern.name ?? 'The Tavern').slice(0, 40) } } : {}),
      ...(Number.isInteger(g.rumourDay) && Number.isInteger(g.rumourN) ? { rumourDay: g.rumourDay, rumourN: g.rumourN } : {}),
      ...(g.site?.b && [g.site.b.x, g.site.b.y, g.site.b.z].every(Number.isFinite) && Array.isArray(g.site.b.face) && Number.isInteger(g.site.i)
        ? { site: { b: { kind: 'house', x: g.site.b.x, y: g.site.b.y, z: g.site.b.z, face: g.site.b.face.map(Number), style: String(g.site.b.style), size: String(g.site.b.size), ...(Number.isInteger(g.site.b.shingle) ? { shingle: g.site.b.shingle } : {}),
          ...(g.site.b.road && [g.site.b.road.x, g.site.b.road.z, g.site.b.road.len, g.site.b.road.y, g.site.b.road.id].every(Number.isFinite) && Array.isArray(g.site.b.road.dir)
            ? { road: { x: g.site.b.road.x, z: g.site.b.road.z, dir: g.site.b.road.dir.map(Number), len: g.site.b.road.len, y: g.site.b.road.y, id: g.site.b.road.id } } : {}) }, i: g.site.i,
          scaf: (Array.isArray(g.site.scaf) ? g.site.scaf : []).filter((c) => Array.isArray(c) && c.length === 3 && c.every(Number.isFinite)) } } : {}) }]));
  beaconSpots = new Set(Array.isArray(save?.beacons) ? save.beacons.filter((k) => typeof k === 'string') : []);
  if (save?.weather) weather.set(!!save.weather.raining, Math.max(10, +save.weather.timer || 60), !!save.weather.storm);
  else weather.set(false);
  weather.shared = null;
  weather.plan = cleanPlan(save?.weather?.plan); weather.planAhead(); // (F5)
  creative = !!(save ? save.creative : opts.creative);
  // (gaps B) a world made before graves keeps everything you carry, as it always did; a new one leaves a grave
  stakes = STAKES.includes(save?.stakes) ? save.stakes : save && save.seed !== undefined && !(save.mpWorld !== undefined && !save.player) ? 'keep' : opts.hardcore ? 'hardcore' : 'grave';
  if (stakes === 'hardcore' && (activeSlot === MP_SLOT || creative)) stakes = 'grave';
  worldOver = stakes === 'hardcore' && !!save?.over;
  graves = (Array.isArray(save?.graves) ? save.graves : []).filter((g) => g && Array.isArray(g.items) && (g.x === null || [g.x, g.y, g.z].every(Number.isFinite)))
    .map((g) => ({ x: g.x, y: g.y, z: g.z, day: g.day | 0, items: g.items.map(cleanStack) })).slice(0, 20);
  updateStakesLabel();
  loadHomes(save?.homes);
  player.flying = creative && !!save?.flying;
  guided = save ? cleanGuided(save.guided) ?? finishedGuided() : freshGuided(); // (next D) only new worlds get the guided start
  guidedFrom = null; guideOpened = false; guidedTip = null; guidedTipT = 0; guidedDoneT = 0;
  achieved = new Set((Array.isArray(save?.achievements) ? save.achievements : []).filter((a) => ACHIEVEMENT_IDS.has(a)));
  landsSeen = new Set((Array.isArray(save?.lands) ? save.lands : []).filter((l) => LAND_NOTES[l]));
  guideDone = new Set((Array.isArray(save?.guidebook?.done) ? save.guidebook.done : []).filter((g) => GOAL_IDS.has(g)));
  guideClaimed = new Set((Array.isArray(save?.guidebook?.claimed) ? save.guidebook.claimed : []).filter((g) => guideDone.has(g)));
  skills = loadSkills(save?.skills);
  skillsChanged();
  worldMap.load(save?.explored);
  wand.a = null; wand.clip = null;
  air = MAX_AIR;
  dead = false;
  fallTop = null;
  $('death').classList.add('hidden');
  renderHunger();
  renderHealth();
  updateAutoJumpLabel();
  applyCreative();
  startPos = save?.start && Number.isFinite(save.start.x) ? save.start : { x: player.pos.x, z: player.pos.z };

  // build the area around the player before starting; the rest streams in while playing
  for (;;) {
    world.update(player.pos.x, player.pos.z, scene, materials, 40, 0, player.pos.y);
    const ready = world.readiness(player.pos.x, player.pos.z, 2, player.pos.y);
    setProgress(ready);
    if (ready >= 1) break;
    await nextFrame();
  }
  // pets come back where you left them (or beside you, if that's far away)
  for (const [kind, x, y, z, sitting, coat, h] of save?.pets ?? []) {
    if (!['wolf', 'camel', 'cat', 'buffalo', 'horse'].includes(kind) || ![x, y, z].every(Number.isFinite)) continue;
    // a horse kept at a stable waits there, however far away; other pets come to you if they're far off
    const stabled = kind === 'horse' && typeof h?.stable === 'string';
    const far = !stabled && Math.hypot(x - player.pos.x, z - player.pos.z) > 40;
    const opts = { ...(Number.isFinite(coat) ? { coat } : {}), ...(kind === 'horse' && h ? { gait: +h.gait || undefined, leap: +h.leap || undefined } : {}) };
    const m = far ? mobs.spawn(kind, player.pos.x + 1.5, player.pos.y + 0.2, player.pos.z + 1.5, opts) : mobs.spawn(kind, x, y, z, opts);
    if (kind !== 'horse' || h?.tame !== false) mobs.setTame(m);
    if (kind === 'horse') {
      m.trusted = true;
      if (stabled) m.stable = h.stable;
      if (h?.baby > 0) { m.baby = h.baby; m.root.scale.setScalar(m.baseScale * 0.5); }
      if (Array.isArray(h?.bags)) m.bags = Array.from({ length: 9 }, (_, i) => cleanStack(h.bags[i]));
      m.armoured = !!h?.armoured;
      m.rested = Math.max(0, +h?.rested || 0);
      m.parts.gear?.(m.bags, m.armoured);
    }
    m.sitting = !!sitting && !far;
    if (kind === 'wolf' && h) { // (E6) its name and training
      if (typeof h.nm === 'string' && h.nm.trim()) m.petName = cleanWolfName(h.nm);
      if (h.tr && typeof h.tr === 'object') m.train = Object.fromEntries(WOLF_SKILLS.map(([k]) => [k, Math.min(999, Math.max(0, +h.tr[k] || 0))]));
    }
    if (m.sitting) m.post = { x: m.pos.x, y: m.pos.y, z: m.pos.z };
  }
  loadCompanion(save?.companion);
  loadFinale(save?.finale);
  loadVigil(save?.vigil); // (R5)
  loadWardens(save); // (F6)
  loadSettlement(save?.settlement);
  risen = {};
  for (const [k, r] of Object.entries(save?.risen ?? {})) if (/^-?\d+,-?\d+,-?\d+$/.test(k) && r && Number.isFinite(r.day) && Number.isFinite(r.level)) risen[k] = { day: r.day, level: Math.min(8, Math.max(0, r.level | 0)) };
  lastMorning = 0;
  $('loading').classList.add('hidden');
  modEmit('worldLoaded'); // (E8)
  worldReady = true;
  paused = false;
  renderGuided();
  if (!save && (creative || !settings.guided)) toast(creative ? T`Creative mode: open 🎒 for every block and item. Press F (or 🕊) to fly.` : T`Hold on a tree to punch it and collect logs.<br>Tap 🎒 to craft.`, 5000);
  save || saveGame();
  if (worldOver) die(T`This hardcore world is over.`, true);
}

function respawn() {
  // at your bed if you've slept in one (and it's still there)
  if (bedSpawn) {
    const b = bedSpawn;
    const loaded = !!world.chunkAt(b.x, b.z);
    if (!loaded || isBed(world.get(b.x, b.y, b.z))) {
      player.spawn(b.x + 0.5, b.y + 1, b.z + 0.5);
      return;
    }
    bedSpawn = null;
    toast(T`Your bed was missing, so you woke up back where you started`);
  }
  // otherwise open grass near the middle of the world, found from the terrain function (no chunks needed)
  const s = world.generator.findSpawn();
  player.spawn(s.x + 0.5, s.h + 1, s.z + 0.5);
  player.yaw = Math.PI * 0.25;
  player.pitch = -0.2;
}

function setProgress(f) { $('load-bar').style.width = Math.round(f * 100) + '%'; }
const nextFrame = () => new Promise((r) => requestAnimationFrame(() => r()));

// (v50) Which villages a world has: [layout, old regions] for Generator.setVillageLayout. New worlds (and new
// server worlds) get the new villages everywhere. A world made before v50 gets them too, but only in land nobody has
// been to: every region with a chunk the map has seen, or a chunk that's been changed, keeps its old village
// exactly as it was. (A world played on an older server keeps the old villages, as other players' games would.)
function villageLayoutFor(save) {
  if (!save) return [2, []];
  if (save.mpWorld !== undefined) return [save.villages === 2 ? 2 : 1, []];
  if (save.villages === 2) return [2, Array.isArray(save.oldRegions) ? save.oldRegions.filter(Number.isFinite) : []];
  if (save.villages === 1 || !Array.isArray(save.explored) || save.explored.length >= 39000) return [1, []];
  return [2, exploredRegions(save)];
}
// Every 64-block region (4 x 4 chunks) with a chunk the map has seen, or a chunk that's been changed.
function exploredRegions(save) {
  const old = new Set();
  for (const k of [...save.explored, ...store.keys]) {
    if (!Number.isFinite(k)) continue;
    const cx = Math.floor(k / WORLD_CHUNKS), cz = k % WORLD_CHUNKS;
    old.add((cx >> 2) * 4096 + (cz >> 2));
  }
  return [...old];
}
// (gaps A) Which of the new lands a world has: [layout, old regions] for Generator.setBiomeLayout. New worlds have
// them all. A world made before them gets their ground, plants and trees (but not their new hills and hollows)
// in land nobody has been to; one played on an older server, none of it.
function biomeLayoutFor(save) {
  if (!save) return [2, []];
  if (save.mpWorld !== undefined) return [save.biomes === 2 ? 2 : 0, []];
  if (save.biomes === 2) return [2, []];
  if (save.biomes === 1) return [1, Array.isArray(save.biomeOld) ? save.biomeOld.filter(Number.isFinite) : []];
  if (save.biomes === 0 || !Array.isArray(save.explored) || save.explored.length >= 39000) return [0, []];
  return [1, exploredRegions(save)];
}
// (next Ca) Where a world has isles: [layout, old regions] for Generator.setIsleLayout. New worlds have them
// everywhere; a world made before them, only out where nobody has been; one played on an older server, none.
function isleLayoutFor(save) {
  if (!save) return [1, []];
  if (save.mpWorld !== undefined) return [save.isles === 1 ? 1 : 0, []];
  if (save.isles === 1) return [1, Array.isArray(save.isleOld) ? save.isleOld.filter(Number.isFinite) : []];
  if (save.isles === 0 || !Array.isArray(save.explored) || save.explored.length >= 39000) return [0, []];
  return [1, exploredRegions(save)];
}

function saveGame() {
  if (!world || !player || !worldReady) return false;
  world.saveChunks();
  const g = world.generator;
  return writeSave({
    seed: world.seed,
    ...(world.tall ? { tall: true } : {}),
    villages: g.villageLayout, ...(g.villageLayout === 2 && g.oldRegions.size ? { oldRegions: [...g.oldRegions] } : {}),
    biomes: g.biomeLayout, ...(g.biomeLayout === 1 && g.biomeOld.size ? { biomeOld: [...g.biomeOld] } : {}),
    isles: g.isleLayout, sea: g.seaLayout, deep: g.deepLayout, ...(g.isleLayout === 1 && g.isleOld.size ? { isleOld: [...g.isleOld] } : {}),
    ...(activeSlot === MP_SLOT ? { mpWorld: net.worldId } : {}),
    inv: inventory.serialize(),
    player: { x: player.pos.x, y: player.pos.y, z: player.pos.z, yaw: player.yaw, pitch: player.pitch },
    autoJump: player.autoJump,
    hunger,
    day,
    health,
    poisoned,
    bed: bedSpawn,
    ...(hushReturn ? { hushReturn } : {}), // (R1)
    ...(lanternDay >= 0 ? { lanternDay } : {}), // (R4)
    lamps: [...lamps],
    stations: stations.serialize(),
    signs: signs.serialize(), ghosts: saveGhosts(),
    frames: frames.serialize(), docs: saveDocs(),
    machines: machines.serialize(),
    logistics: logistics.serialize(), ordererLink,
    logic: logic.serialize(),
    kinetics: kinetics.serialize(),
    electric: electric.serialize(),
    packs: [...packs],
    nextPack,
    carts: carts.serialize(),
    vehicles: vehicles.serialize(),
    zips: zips.map((z) => z.ends),
    armour: [...armour],
    armourWear: [...armourWear],
    armourEnch: [...armourEnch],
    clothes: clothes.map((c) => c && { ...c }),
    effects: { ...effects },
    caneToday,
    weather: { raining: weather.raining, timer: Math.round(weather.timer), storm: !!weather.storm, plan: weather.planAhead().map(([r, t, st]) => [r, Math.round(t), st]) },
    pets: mobs.pets(),
    waypoints,
    places, treasures, quests, questsDone, tale, oldWays, talesDone, visited, rumours, beacons: [...beaconSpots], catGiftDay, villageGrowth: [...villageGrowth], bellDay, fires: [...fires], hearths: [...hearths], openGates: [...openGates], mangers: [...mangers], piles: piles.map((p) => ({ cells: p.cells, hole: p.hole, left: p.left, total: p.total })), soil: [...(world.soil ?? [])].slice(-4000),
    time: sky.time,
    creative,
    stakes, graves, ...(worldOver ? { over: true } : {}), companion: saveCompanion(), homes, finale, settlement, risen, ...(vigil ? { vigil } : {}), wardens, charmDay,
    flying: player.flying,
    achievements: [...achieved], lands: [...landsSeen], guided,
    guidebook: { done: [...guideDone], claimed: [...guideClaimed] },
    skills,
    explored: worldMap.serialize(),
    loose: loose.serialize(),
    start: startPos,
  });
}

// ---------- HUD ----------
let toastTimer;
function toast(html, ms = 2200) {
  const el = $('toast');
  el.innerHTML = html;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), ms);
}

// Errors are shown on screen (at most every few seconds) so problems on a tablet are visible.
let lastError = '', lastErrorShown = 0;
function reportError(err) {
  const msg = String(err?.message ?? err ?? 'unknown error');
  console.error(err);
  lastError = msg;
  if (performance.now() - lastErrorShown > 4000) {
    lastErrorShown = performance.now();
    const safe = msg.replace(/[<>&]/g, (ch) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' })[ch]);
    toast(T`Something went wrong: ${safe}`, 5000);
  }
}
window.addEventListener('error', (e) => reportError(e.error ?? e.message));
window.addEventListener('unhandledrejection', (e) => reportError(e.reason));

let nameTimer;
function showItemName() {
  const id = inventory.heldId();
  const el = $('item-name');
  const ench = inventory.held()?.ench;
  el.textContent = id ? itemName(id) + (ench?.length ? ` (${ench.map((e) => ENCHANTS[e]?.name).join(', ')})` : '') + (inventory.held()?.doc ? ` ${docTitle(inventory.held())}` : '') : '';
  el.classList.add('show');
  clearTimeout(nameTimer);
  nameTimer = setTimeout(() => el.classList.remove('show'), 1200);
}

function slotHTML(s) {
  if (!s) return '';
  let bar = '';
  if (s.wear > 0 && (maxWear(s.id) || chargeCap(s.id))) {
    const left = Math.max(0, 1 - s.wear / (maxWear(s.id) || chargeCap(s.id))); // (or, for battery-powered things, the charge left)
    bar = `<span class="wear"><i style="--w:${Math.round(left * 100)}%;--wc:hsl(${Math.round(settings.cbUi ? 30 + left * 180 : left * 120)},70%,${settings.cbUi ? Math.round(62 - left * 22) : 45}%)"></i></span>`;
  } else if (s.paint > 0) {
    // (F4) a paint roller's load: its colour, and how many coats are left
    const { c, coats } = rollerLoad(s);
    bar = `<span class="wear" title="${COLORS[c].name}: ${coats} coats"><i style="--w:${Math.round(Math.min(1, coats / ROLLER_MAX) * 100)}%;--wc:rgb(${COLORS[c].rgb.join(',')})"></i></span>`;
  }
  return `<img src="${s.pat ? bannerIcon(s.pat) : Number.isInteger(s.dye) && isClothes(s.id) ? clothIcon(s.id, s.dye) : icons[s.id]}" alt=""${s.ench?.length ? ' class="enchanted"' : ''}><span class="count">${s.count > 1 ? s.count : ''}</span>${bar}${s.loaded ? '<span class="loaded" title="Loaded">➶</span>' : ''}`;
}

const hotbarEls = [];
for (let i = 0; i < 9; i++) {
  const el = document.createElement('div');
  el.className = 'slot';
  el.addEventListener('pointerdown', (e) => { e.preventDefault(); selectSlot(i); startHotbarThrow(i); });
  for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) el.addEventListener(ev, stopHotbarThrow);
  $('hotbar').appendChild(el);
  hotbarEls.push(el);
}

// Hold a hotbar slot to throw what's in it, one at a time (the touch version of Q).
let hotbarThrow = null;
function startHotbarThrow(i) {
  stopHotbarThrow();
  hotbarThrow = setTimeout(function again() {
    if (inventory.selected !== i || !inventory.held() || !throwHeld(false)) { hotbarThrow = null; return; }
    hotbarThrow = setTimeout(again, 180);
  }, 450);
}
function stopHotbarThrow() { clearTimeout(hotbarThrow); hotbarThrow = null; }

// Take n from the stack in hand (in creative, nothing in hand is ever used up).
function takeFromHeld(n) {
  const s = inventory.held();
  if (!s || creative) return;
  s.count -= n;
  if (s.count <= 0) { inventory.slots[inventory.selected] = null; inventory.refill(s.id); }
  inventory.onChange();
}

// Throw one of what's in your hand (or the whole stack) out in front of you. Returns whether it threw.
function throwHeld(all) {
  const s = inventory.held();
  if (!s || paused || dead || !worldReady) return false;
  const n = all ? s.count : 1;
  const dir = player.lookDir();
  const from = player.eye.clone().addScaledVector(dir, 0.4);
  from.y -= 0.35;
  net.capture++;
  let it;
  try { it = loose.spawn({ ...s, count: n }, from, { x: dir.x * 5.5 + player.vel.x * 0.5, y: dir.y * 5.5 + 2, z: dir.z * 5.5 + player.vel.z * 0.5 }, 1.5); } finally { net.capture--; }
  if (it && s.id === STICK) it.thrown = true; // a tame wolf will fetch it
  if (it && s.id === BK.LANTERN_POD && !all) it.podLight = true; // ((R4) where it lands, it lights up: see tickPods)
  takeFromHeld(n);
  sound.click?.() ?? sound.pop();
  return true;
}

// Walking over a loose item picks it up: returns how many you took.
let pickToastAt = 0;
function pickUpLoose(s) {
  const left = s.wear || s.ench?.length || s.pack ? inventory.fitItem(s) : inventory.fit(s.id, s.count);
  const took = s.count - left;
  if (took > 0) {
    sound.pop();
    const now = performance.now();
    if (now - pickToastAt > 300) { pickToastAt = now; toast(`+${took} ${itemName(s.id)}`, 1000); }
  }
  return took;
}

function renderHotbar() {
  for (let i = 0; i < 9; i++) {
    hotbarEls[i].innerHTML = slotHTML(inventory.slots[i]);
    hotbarEls[i].classList.toggle('selected', i === inventory.selected);
  }
}

function selectSlot(i) {
  inventory.selected = i;
  renderHotbar();
  showItemName();
}

inventory.onChange = () => {
  renderHotbar();
  renderPins();
  if (openStationAt) renderStation();
  if (!$('inventory').classList.contains('hidden')) renderInventory();
};

// ---------- hunger bar ----------
// Ten bread loaves above the hotbar, each worth 2 points: full, half or empty.
const hungerEls = [];
for (let i = 0; i < MAX_HUNGER / 2; i++) {
  const el = document.createElement('span');
  el.className = 'food';
  el.innerHTML = '<img class="bg" alt=""><img class="fg" alt="">';
  $('hunger').appendChild(el);
  hungerEls.push(el);
}
let shownHunger = -1;
function renderHunger() {
  const h = Math.ceil(hunger);
  if (h === shownHunger) return;
  shownHunger = h;
  hungerEls.forEach((el, i) => {
    const fill = Math.max(0, Math.min(2, h - i * 2)); // 0, 1 or 2 points in this loaf
    if (!el.firstChild.src) { el.firstChild.src = icons[BREAD]; el.lastChild.src = icons[BREAD]; }
    el.lastChild.style.clipPath = `inset(0 ${100 - fill * 50}% 0 0)`;
  });
  $('hunger').classList.toggle('low', h <= 6);
}

// Hunger drains slowly over time, faster while walking or breaking blocks.
// A full bar lasts about 27 minutes standing still, or about 9 minutes of busy play.
let starvingWarned = false;
function updateHunger(dt) {
  if (creative) { hunger = MAX_HUNGER; player.speedMul = 1; return false; }
  const moving = Math.hypot(player.vel.x, player.vel.z) > 0.5;
  const rate = (1 / 80 + (moving ? 1 / 40 : 0) + (moving && player.sprinting ? 1 / 25 : 0) + (controls.breaking ? (1 - skillPerk('mining', 'digHunger')) / 50 : 0)) * (poisoned > 0 ? 4 : 1) *
    (effects.fed > 0 ? 0.5 : 1) * (ailments.heat >= 1 ? 2 : 1) * (1 - skillHunger); // (v49: you tire less as your skills grow)
  hunger = Math.max(0, hunger - rate * dt);
  // starving: you can only stagger along until you eat something; the cold slows you too
  player.speedMul = (hunger <= 0 ? 0.45 : 1) * (ailments.chill >= 1 ? 0.7 : 1) * (effects.swift > 0 ? 1.3 : 1) * (performance.now() < miredUntil ? 0.55 : 1) * (1 + BK.GLEAM_STEP * armour.filter(BK.isGleamArmour).length);
  if (hunger <= 0 && !starvingWarned) { starvingWarned = true; toast(T`You're starving! Eat something to get your strength back.`, 4000); }
  if (hunger > 2) starvingWarned = false;
  renderHunger();
}

// ---------- health ----------
// Ten hearts (2 points each), green while poisoned; bubbles show your breath underwater.
const heartEls = [], bubbleEls = [];
for (let i = 0; i < MAX_HEALTH / 2; i++) {
  const el = document.createElement('span');
  el.className = 'heart';
  el.innerHTML = `<img class="bg" src="${hudIcons.heart}" alt=""><img class="fg" src="${hudIcons.heart}" alt="">`;
  $('health').appendChild(el);
  heartEls.push(el);
  const b = document.createElement('img');
  b.className = 'bubble';
  b.src = hudIcons.bubble;
  b.alt = '';
  $('air').appendChild(b);
  bubbleEls.push(b);
}
let shownHealth = '';
function renderHealth() {
  const h = Math.ceil(health), sick = poisoned > 0;
  const key = h + (sick ? 'p' : '');
  if (key === shownHealth) return;
  shownHealth = key;
  heartEls.forEach((el, i) => {
    const fill = Math.max(0, Math.min(2, h - i * 2));
    el.lastChild.src = sick ? hudIcons.poison : hudIcons.heart;
    el.lastChild.style.clipPath = `inset(0 ${100 - fill * 50}% 0 0)`;
  });
  $('health').classList.toggle('low', h <= 6);
}
function renderAir() {
  const show = air < MAX_AIR;
  $('air').classList.toggle('hidden', !show);
  if (show) bubbleEls.forEach((b, i) => { b.style.visibility = i < Math.ceil(air) ? 'visible' : 'hidden'; });
}

function touchingPrickly() {
  const p = player.pos, r = 0.36;
  for (let y = Math.floor(p.y); y <= Math.floor(p.y + 1.7); y++)
    for (let z = Math.floor(p.z - r); z <= Math.floor(p.z + r); z++)
      for (let x = Math.floor(p.x - r); x <= Math.floor(p.x + r); x++) if (BLOCKS[world.get(x, y, z)]?.prickly) return true;
  return false;
}

function damage(amount, cause) {
  if (dead || amount <= 0 || creative) return;
  health = Math.max(0, health - amount);
  sound.hurt();
  const fx = $('hurt');
  fx.classList.remove('flash'); void fx.offsetWidth; fx.classList.add('flash');
  renderHealth();
  if (health <= 0) die(cause);
}

function die(cause, again = false) {
  if (dead && !again) return;
  dead = true;
  paused = true;
  controls.reset();
  document.exitPointerLock?.();
  let hint = T`You keep everything you were carrying.`;
  if (!creative && stakes === 'grave' && !again) hint = dropGrave();
  else if (!creative && stakes === 'grave') hint = T`What you carried waits in your grave.`;
  if (!creative && stakes === 'hardcore') {
    worldOver = true;
    hint = T`This was a hardcore world: one life, and it's over. Start again, if you dare.`;
    if (!again) saveGame();
  }
  $('death-cause').textContent = tr(cause);
  $('death-day').textContent = T`You made it to day ${day}.`;
  $('death-hint').textContent = hint;
  $('btn-respawn').classList.toggle('hidden', worldOver);
  $('death-over').classList.toggle('hidden', !worldOver);
  $('death').classList.remove('hidden');
}

// (gaps B) Leave a grave where you fell, holding everything you carried, less a quarter of your coins (gone for
// good). Returns what the death screen says about it.
function dropGrave() {
  const items = inventory.slots.map((st) => (st ? JSON.parse(JSON.stringify(st)) : null));
  let lose = Math.floor(inventory.count(COIN) / 4), lost = lose;
  for (let i = items.length - 1; i >= 0 && lose > 0; i--) {
    if (items[i]?.id !== COIN) continue;
    const n = Math.min(lose, items[i].count);
    items[i].count -= n; lose -= n;
    if (items[i].count <= 0) items[i] = null;
  }
  if (!items.some(Boolean)) return lost ? T`You lost ${lost} coins.` : T`You had nothing on you to lose.`;
  inventory.slots.fill(null);
  inventory.onChange();
  const g = { x: null, y: null, z: null, items, day };
  graves.push(g);
  while (graves.length > 20) graves.shift(); // (the oldest crumble away)
  placeGrave(g, player.pos);
  return T`Everything you carried lies in your grave${g.x === null ? '' : ' where you fell'}${lost ? `, but for ${lost} coins, lost for good` : ''}. Find it (it's on your map) and tap it to get it all back.`;
}
// Put a grave's stone near `at`: on open ground (air, water or a plant, with something solid under it), as close as can
// be. If there's nowhere (a fall into the void, or deep in lava) it waits, and goes where you wake up.
function placeGrave(g, at) {
  const x0 = Math.floor(at.x), z0 = Math.floor(at.z), y0 = Math.max(world.minY + 2, Math.min(H - 3, Math.floor(at.y)));
  const open = (x, y, z) => {
    const id = world.get(x, y, z), b = BLOCKS[id];
    return id === AIR || world.isWater(x, y, z) || (b && !b.solid && !b.liquid && b.hardness <= 0.3 && !stationKind(id) && id !== GRAVE);
  };
  for (let r = 0; r <= 4; r++) for (const dy of [0, 1, -1, 2, -2, 3, 4, -3, 5, 6]) for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
    if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
    const x = x0 + dx, y = y0 + dy, z = z0 + dz;
    if (y < world.minY + 1 || y >= H - 1 || !world.chunkAt(x, z, y) || !open(x, y, z) || !BLOCKS[world.get(x, y - 1, z)]?.solid) continue;
    net.capture++;
    try { world.setBlock(x, y, z, GRAVE); } finally { net.capture--; }
    Object.assign(g, { x, y, z });
    waypoints = waypoints.filter((w) => !(w.x === x && w.y === y && w.z === z));
    waypoints.push({ x, y, z, name: `Grave (day ${g.day})` });
    while (waypoints.length > 12) waypoints.shift();
    return true;
  }
  return false;
}
// Tap a grave: yours gives back everything in it (what won't fit falls at your feet) and crumbles away.
function openGrave(x, y, z) {
  const i = graves.findIndex((g) => g.x === x && g.y === y && g.z === z);
  if (i < 0) { toast(T`Someone's grave. Whatever they lost waits here for them.`); return; }
  const g = graves[i];
  graves.splice(i, 1);
  waypoints = waypoints.filter((w) => !(w.x === x && w.y === y && w.z === z));
  net.capture++;
  try { world.setBlock(x, y, z, AIR); } finally { net.capture--; }
  for (const st of g.items) if (st) inventory.addItem(st);
  inventory.onChange();
  sound.pop();
  toast(T`You gather up everything that was yours.`, 2600);
  achieve('grave');
}

function respawnPlayer() {
  if (worldOver) return;
  riding = null;
  respawn();
  health = MAX_HEALTH; hunger = MAX_HUNGER; air = MAX_AIR; poisoned = 0;
  fallTop = null; dead = false;
  player.vel.set(0, 0, 0);
  player.kx = player.kz = 0;
  mobs.calm();
  $('death').classList.add('hidden');
  paused = false;
  renderHealth(); renderHunger(); renderAir();
  for (const g of graves) if (g.x === null && placeGrave(g, player.pos)) toast(T`Your things were found, and laid in a grave beside where you woke`, 3200);
  saveGame();
}

// Per-frame health rules:
//   falls of more than 3 blocks hurt (1 point per extra block) unless you land in water;
//   breath lasts 10 s underwater, then you drown at 2 points a second;
//   an empty hunger bar costs a point every 4 s (it can't take your last point);
//   food poisoning costs a point every 2 s for its duration (also never the last point);
//   a well-fed player (hunger 16+) heals a point every 3 s, using up a little hunger.
function updateHealth(dt, wasGround, prevY) {
  // falling: track the highest point since leaving the ground (including where this step started)
  if (riding || ridingMob || boarded || zipping || seated || player.flying || player.thrusting || player.hovering || player.inWater || player.inLava || player.climbing || player.onGround && wasGround) fallTop = null;
  if (!player.onGround && !player.inWater) fallTop = Math.max(fallTop ?? prevY, prevY, player.pos.y);
  // (v44) under a glider a landing only hurts as much as your speed down: count the fall from the height a
  // drop to that speed would take
  if (player.gliding) fallTop = player.pos.y + (player.vel.y < 0 ? player.vel.y ** 2 / 56 : 0);
  else if (player.onGround && !wasGround && fallTop === null && !player.inWater) fallTop = prevY;
  if (player.onGround && !wasGround && fallTop !== null) {
    const fall = fallTop - player.pos.y;
    fallTop = null;
    const hurt = Math.floor((fall - 3) * (armourEnch[3]?.includes('feather') ? 0.5 : 1) * (skillPerk('building', 'fall') || 1)); // (v49: Sure-footed)
    // v32: a bounce pad throws you back up (hold jump to bounce higher, sneak to stop), and never hurts
    const pad = BLOCKS[world.get(Math.floor(player.pos.x), Math.floor(player.pos.y - 0.05), Math.floor(player.pos.z))]?.bounce;
    if (pad) {
      const back = Math.min(24, Math.sqrt(2 * 28 * Math.max(0, fall)) * 0.85);
      const v = controls.down ? 0 : Math.max(back, controls.jump ? pad : 0);
      if (v > 2) { player.vel.y = v; player.onGround = false; sound.place('wool'); }
    } else if (fall > 3.5 && hurt > 0 && !guarded('fall')) damage(hurt, T`You fell from a high place.`); // (padded boots: no fall damage)
  }
  // drowning
  const charm = inventory.count(BK.TIDE_CHARM) > 0; // (next Ca: carried, it makes you half as quick again in water, and your breath last three times as long)
  player.swimMul = (guarded('swim') ? 1.9 : 1) * (charm ? 1.5 : 1); // flippers
  sky.diving = guarded('water');
  if (player.eyeInWater) {
    // a diving helmet: breath lasts five times as long, and an air pump near you keeps it topped up
    if (sky.diving && airPumpNear(dt)) air = Math.min(MAX_AIR, air + dt * 2);
    else air = Math.max(0, air - dt / (sky.diving ? 5 : 1) / (charm ? 3 : 1));
    if (air <= 0 && (timers.drown += dt) >= 1) { timers.drown = 0; damage(2, T`You drowned.`); }
  } else {
    air = Math.min(MAX_AIR, air + dt * 5);
    timers.drown = 0;
  }
  renderAir();
  // cactus spines: a point every half second while you're up against one
  if (touchingPrickly()) {
    if ((timers.cactus = (timers.cactus ?? 0) - dt) <= 0) { timers.cactus = 0.5; damage(1, T`You hugged a cactus.`); }
  } else timers.cactus = 0;
  // lava burns: 3 points every half second
  if (player.inLava && !(effects.fire > 0) && !guarded('fire')) {
    if ((timers.lava -= dt) <= 0) { timers.lava = hazmatSuit() ? 1 : 0.5; damage(3, T`You tried to swim in lava.`); } // (a hazmat suit holds it off for longer)
  } else timers.lava = 0;
  // starving
  if (hunger <= 0) {
    if ((timers.starve += dt) >= 4) { timers.starve = 0; if (health > 1) damage(1, T`You starved.`); }
  } else timers.starve = 0;
  // food poisoning
  if (poisoned > 0) {
    poisoned = Math.max(0, poisoned - dt);
    if ((timers.poison += dt) >= 2) { timers.poison = 0; if (health > 1) damage(1, T`Food poisoning.`); }
    if (poisoned === 0) { renderHealth(); toast(T`You feel better`, 1500); }
  }
  $('sick').classList.toggle('show', poisoned > 0);
  // healing
  if (health < MAX_HEALTH && hunger >= (effects.fed > 0 ? 10 : 16) && poisoned <= 0) {
    if ((timers.regen += dt) >= (effects.fed > 0 ? 2 : 3)) {
      timers.regen = 0;
      health = Math.min(MAX_HEALTH, health + 1);
      hunger = Math.max(0, hunger - 0.5);
      renderHealth();
    }
  } else timers.regen = 0;
}

// ---------- bow ----------
const FULL_DRAW = 1; // seconds to draw the bow all the way
// Silver arrows are used first when you have them.
function shootArrow(power) {
  const silver = inventory.count(SILVER_ARROW) > 0;
  if (!silver && inventory.count(ARROW) <= 0) { toast(T`You need arrows`); return; }
  if (!(Math.random() < skillPerk('ranged', 'saveArrow'))) inventory.remove(silver ? SILVER_ARROW : ARROW, 1); // (Fletcher)
  arrows.shoot(player.eye, player.lookDir(), power, silver);
}

// ---------- fishing ----------
// Tap with the rod to cast; tap again to reel in. Reel in while the bobber is bobbing under (a bite) to catch a fish.
function useRod(id) {
  if (!fishing.active) {
    // a worm from your pack goes on the hook if you have one
    const bait = inventory.count(WORM) > 0;
    if (bait) inventory.remove(WORM, 1);
    fishing.cast(player.eye, player.lookDir(), id === WEIGHTED_ROD, bait);
    return;
  }
  const at = fishing.state?.pos?.clone(), baited = fishing.baited;
  if (!fishing.reel()) return;
  const [what, n, msg] = catchAt(at ?? player.pos, baited);
  if (inventory.add(what, n) > 0) { toast(T`Inventory full: your catch dropped at your feet`); return; }
  toast(msg, 1800);
  achieve('fish');
  sound.pop();
}

// What's on the hook depends on where you fish: salmon in rivers, icefish in the cold, pufferfish in warm
// water, and now and then some junk, or treasure.
const TREASURE = [[GOLD_INGOT, 1], [SILVER_INGOT, 2], [CRYSTAL_SHARD, 3], [IRON_INGOT, 2], [NIGHT_TEA, 1], [SILVER_ARROW, 4]];
function catchAt(pos, baited = false) {
  const x = Math.floor(pos.x), z = Math.floor(pos.z), r = Math.random() * (baited ? 0.95 : 1);
  const gen = world.generator, biome = gen.biomeAt(x, z);
  if (r < 0.05) { const [id, n] = TREASURE[Math.floor(Math.random() * TREASURE.length)]; return [id, n, `Treasure! You fished up ${n > 1 ? n + ' × ' : ''}${itemName(id).toLowerCase()}`]; }
  if (r < 0.12 && !baited) { const id = Math.random() < 0.6 ? OLD_BOOT : STICK; return [id, 1, T`You fished up ${id === OLD_BOOT ? 'an old boot' : 'a soggy stick'}`]; }
  let id = RAW_FISH;
  const f = Math.random();
  if (biome === 'tundra' && f < 0.6) id = ICEFISH;
  else if (gen.isRiver(x, z) && f < 0.6) id = SALMON;
  else if (biome === 'desert' && f < 0.3) id = PUFFERFISH;
  else if (biome !== 'desert' && f < 0.06) id = PUFFERFISH;
  return [id, 1, T`You caught ${id === RAW_FISH ? 'a fish' : id === PUFFERFISH ? 'a pufferfish' : 'a ' + itemName(id).replace('Raw ', '').toLowerCase()}!`];
}

// Where the line leaves the rod: a little to the right of and below your eye.
const rodTip = new THREE.Vector3();
function updateFishing(dt) {
  if (!fishing.active) return;
  if (!isRod(inventory.heldId()) || dead) { fishing.stop(); return; }
  const look = player.lookDir();
  rodTip.copy(player.eye).addScaledVector(look, 0.7);
  rodTip.x += Math.cos(player.yaw) * 0.3; rodTip.z -= Math.sin(player.yaw) * 0.3; rodTip.y -= 0.12;
  const ev = fishing.update(dt, world, rodTip, Math.max(lightUniforms.uDay.value, 0.3));
  if (ev === 'bite') toast(T`Something's biting! Tap to reel in`, 1200);
  else if (ev === 'escaped') toast(T`It got away…`, 1200);
  else if (ev === 'snapped') toast(T`You walked too far: the line reeled back in`, 1800);
}

// ---------- inventory / crafting UI ----------
let picked = -1;
const invEls = [];
function buildInventoryGrid() {
  const make = (i, parent) => {
    const el = document.createElement('div');
    el.className = 'slot';
    el.addEventListener('click', (e) => { if (e.shiftKey && i < SLOTS) quickMoveInv(i); else onInvSlot(i); showSlotTip(i); });
    if (i < SLOTS) holdOn(el, () => quickMoveInv(i));
    if (i < SLOTS) splitOn(el, () => ({ slot: { get: () => inventory.slots[i], set: (v) => { inventory.slots[i] = v; } }, list: inventory.slots, i, room: [inventory.slots], done: () => { picked = -1; inventory.onChange(); renderInventory(); } }));
    el.addEventListener('mouseenter', () => showSlotTip(i));
    el.addEventListener('mouseleave', () => { if (tipSlot === i) showSlotTip(picked); });
    parent.appendChild(el);
    invEls[i] = el;
  };
  for (let i = 9; i < SLOTS; i++) make(i, $('inv-grid'));
  for (let i = 0; i < 9; i++) make(i, $('inv-hotbar'));
  for (let k = 0; k < 5; k++) make(ARMOUR_SLOT + k, $('inv-armour'));
  for (let k = 0; k < 4; k++) make(CLOTHES_SLOT + k, $('inv-clothes'));
}
const ARMOUR_SLOT = 100; // the armour slots count as 100..104 in the inventory panel
const CLOTHES_SLOT = 110; // (F7) and the clothes slots 110..113
// what's in a slot of the inventory panel, the worn ones included
const panelStack = (i) => (i >= CLOTHES_SLOT ? clothes[i - CLOTHES_SLOT] : i >= ARMOUR_SLOT ? (armour[i - ARMOUR_SLOT] && { id: armour[i - ARMOUR_SLOT], count: 1, wear: armourWear[i - ARMOUR_SLOT], ench: armourEnch[i - ARMOUR_SLOT] }) : inventory.slots[i]);

// ---------- tooltips ----------
// In the inventory: the name (and a few details) of the slot under the mouse, or the one you tapped.
// In the world: the name of whatever the crosshair is on. Both can be turned off in the ☰ menu.
let tipSlot = -1;
function itemTipHTML(s) {
  const def = ITEMS[s.id];
  const bits = [];
  if (s.doc) bits.push(escapeHtml(docTitle(s) || T`Someone's work`));
  if (s.id === BANNER) bits.push(escapeHtml(describePat(bannerPat(s), COLOUR_NAMES)));
  if (isClothes(s.id) && Number.isInteger(s.dye)) bits.push(COLOUR_NAMES[s.dye] ?? '');
  if (def?.about) bits.push(def.about);
  if (foodValue(s.id)) bits.push(`${foodValue(s.id)} food`);
  if (def?.tool) bits.push(`${def.tool.type === 'pick' ? 'pickaxe' : def.tool.type}${def.tool.tier ? `, tier ${def.tool.tier}` : ''}`);
  if (def?.armour?.points) bits.push(`${def.armour.points} armour`);
  const mw = maxWear(s.id);
  if (mw) bits.push(`${Math.max(0, Math.round(100 - (s.wear ?? 0) / mw * 100))}% left`);
  if (chargeCap(s.id)) bits.push(`${Math.round(chargeLeft(s) / chargeCap(s.id) * 100)}% charged${s.on ? ' · switched on' : ''}`);
  const ench = (s.ench ?? []).map((k) => ENCHANTS[k]?.name).filter(Boolean);
  const uses = usedIn(s.id), names = [...new Set(uses.map((o) => itemName(o)))];
  const usedTxt = names.length ? T`Used in: ${names.slice(0, 6).join(', ')}${names.length > 6 ? ` and ${names.length - 6} more` : ''}` : '';
  return `<b>${itemName(s.id)}</b>${s.count > 1 ? ` × ${s.count}` : ''}` +
    (ench.length ? `<span class="ench">${ench.join(', ')}</span>` : '') + (bits.length ? `<span>${bits.join(' · ')}</span>` : '') +
    (usedTxt ? `<span class="used-in">${usedTxt}</span>` : '');
}
function showSlotTip(i) {
  const tip = $('inv-tip');
  tipSlot = i;
  const s = i < 0 ? null : panelStack(i);
  if (!settings.tips || !s || !invEls[i]) { tip.classList.remove('show'); return; }
  tip.innerHTML = itemTipHTML(s);
  tip.classList.add('show');
  // just above the slot, kept on screen
  placeTip(tip, invEls[i]);
}
// (v35) The same tooltips in crafting lists and machine windows: anything with data-tip="id" (and data-tip-or,
// a line naming the alternatives), and the slots of whatever station is open. Shown on hover.
function placeTip(tip, el) {
  // (next D) sizes measured on screen; with a bigger text size the tip is zoomed, so its own left and top are too
  const z = uiZoom(), r = el.getBoundingClientRect(), t = tip.getBoundingClientRect(), w = t.width, h = t.height;
  tip.style.left = Math.max(4, Math.min(window.innerWidth - w - 4, r.left + r.width / 2 - w / 2)) / z + 'px';
  tip.style.top = (r.top - h - 6 < 4 ? r.bottom + 6 : r.top - h - 6) / z + 'px';
}
const uiZoom = () => (TEXT_SIZES[settings.textSize]?.[1] ?? 1) * settings.uiScale / 100; // (F7: text size times the interface size)
let hoverTipEl = null;
document.addEventListener('mouseover', (e) => {
  const el = e.target.closest?.('[data-tip], #station .slot[data-area]');
  if (el === hoverTipEl) return;
  const tip = $('inv-tip');
  if (hoverTipEl && tipSlot < 0) tip.classList.remove('show');
  hoverTipEl = el;
  if (!el || !settings.tips) return;
  let s;
  if (el.dataset.tip) s = { id: +el.dataset.tip, count: 1 };
  else { try { s = stationSlot(el.dataset.area, +el.dataset.i).get(); } catch { s = null; } }
  if (!s) return;
  tipSlot = -1;
  tip.innerHTML = itemTipHTML(s) + (el.dataset.tipOr ? `<span class="ench">${el.dataset.tipOr}</span>` : '');
  tip.classList.add('show');
  placeTip(tip, el);
});
const capital = (t) => t.charAt(0).toUpperCase() + t.slice(1);
function lookName() {
  if (targetCart) {
    const c = targetCart.cart, l = c.loco;
    if (l) return `Locomotive${l.burn > 0 || l.coal > 0 ? ` (coal: ${l.coal}${l.burn > 0 ? ` + ${Math.ceil(l.burn)}s` : ''})` : ' (no coal)'}${c.towed?.length ? `, pulling ${c.towed.length}` : ''}`;
    return (c.store ? T`Storage Cart` : T`Minecart`) + (c.tow ? ' (coupled)' : '');
  }
  if (targetVehicle) return targetVehicle.v.kind === 'boat' ? (targetVehicle.v.sail ? T`Sailing Ship (sneak and tap to open the hold)` : targetVehicle.v.store ? T`Chest Boat (sneak and tap to open)` : targetVehicle.v.fast ? T`Polymer Boat` : T`Boat`) : 'Hot-Air Balloon';
  if (targetMob) {
    const m = targetMob.mob;
    const name = m.spec.name ?? (m.kind === 'villager' ? villagerLabel(m) : capital(m.kind));
    if (m.spec.horse) return horseLabel(m);
    if (m.petName) return `${m.petName} (${m.tame ? 'your ' : ''}${m.kind})`; // (E6) a named wolf
    return m.tame ? `${name} (tame)` : name;
  }
  if (target) {
    const def = BLOCKS[target.id];
    return def ? (def.variantOf && BLOCKS[def.variantOf] ? BLOCKS[def.variantOf].name : def.name) : '';
  }
  return '';
}
let shownLook = null;
function updateLookTip() {
  const name = settings.tips && !paused ? lookName() : '';
  if (name === shownLook) return;
  shownLook = name;
  const el = $('look-tip');
  el.textContent = name;
  el.classList.toggle('show', !!name);
}
buildInventoryGrid();

const armourPiece = (id) => ITEMS[id]?.armour?.piece ?? -1;
let lastInvTap = { i: -1, t: 0 };
function onInvSlot(i) {
  // a quick second tap on the same slot gathers up all the same things from the rest of the backpack into it
  const now = performance.now();
  if (lastInvTap.i === i && now - lastInvTap.t < DOUBLE_TAP && i < ARMOUR_SLOT && inventory.slots[i]) {
    lastInvTap = { i: -1, t: 0 };
    picked = -1;
    gatherInto(inventory.slots, i, [inventory.slots]);
    inventory.onChange();
    renderInventory();
    return;
  }
  lastInvTap = { i, t: now };
  if (picked < 0) {
    if (panelStack(i)) picked = i;
  } else if (picked === i) {
    picked = -1;
  } else if (i >= CLOTHES_SLOT || picked >= CLOTHES_SLOT) {
    swapClothes(i, picked); // (F7)
    picked = -1;
  } else if (i >= ARMOUR_SLOT || picked >= ARMOUR_SLOT) {
    // between the backpack and an armour slot: only the right piece goes in each slot
    const [k, s] = i >= ARMOUR_SLOT ? [i - ARMOUR_SLOT, picked] : [picked - ARMOUR_SLOT, i];
    if (s >= ARMOUR_SLOT) { picked = -1; renderInventory(); return; }
    const item = inventory.slots[s];
    if (item && armourPiece(item.id) !== k) toast(k === 4 ? T`That isn't a shield` : T`That isn't ${ARMOUR_PIECES[k].name.toLowerCase()} armour`);
    else {
      const worn = armour[k], wornWear = armourWear[k], wornEnch = armourEnch[k];
      armour[k] = item?.id ?? null;
      armourWear[k] = item?.wear ?? 0;
      armourEnch[k] = item?.ench ?? null;
      inventory.slots[s] = worn ? { id: worn, count: 1, ...(wornWear ? { wear: wornWear } : {}), ...(wornEnch ? { ench: wornEnch } : {}) } : null;
      sound.pop();
      inventory.onChange();
    }
    picked = -1;
  } else {
    if (!loadRoller(picked, i)) inventory.moveSlot(picked, i);
    picked = -1;
  }
  renderInventory();
}

// Tap with a piece of armour in hand to put it on (swapping with whatever you were wearing there).
function wearHeld() {
  const held = inventory.held();
  const k = armourPiece(held.id);
  const worn = armour[k], wornWear = armourWear[k], wornEnch = armourEnch[k];
  armour[k] = held.id;
  armourWear[k] = held.wear ?? 0;
  armourEnch[k] = held.ench ?? null;
  inventory.slots[inventory.selected] = worn ? { id: worn, count: 1, ...(wornWear ? { wear: wornWear } : {}), ...(wornEnch ? { ench: wornEnch } : {}) } : null;
  inventory.onChange();
  sound.pop();
  toast(k === 4 ? T`Carrying ${itemName(held.id).toLowerCase()}: it stops hits from in front of you` : T`Wearing ${itemName(held.id).toLowerCase()} · armour ${Math.round(armourShare() * 100)}%`, 1800);
}

// Is a block of this kind (a crafting table or butter churn) within reach?
function nearBlock(id) {
  const p = player.pos;
  const bx = Math.floor(p.x), by = Math.floor(p.y), bz = Math.floor(p.z);
  for (let y = by - 2; y <= by + 3; y++) for (let z = bz - 4; z <= bz + 4; z++) for (let x = bx - 4; x <= bx + 4; x++) {
    if (world.get(x, y, z) === id) return true;
  }
  return false;
}

function renderInventory() {
  if (tipSlot >= 0) requestAnimationFrame(() => showSlotTip(tipSlot)); // (what's in the slot may have changed)
  if (creative) renderPalette();
  for (let i = 0; i < SLOTS; i++) {
    invEls[i].innerHTML = slotHTML(inventory.slots[i]);
    invEls[i].classList.toggle('picked', i === picked);
  }
  for (let k = 0; k < 5; k++) {
    const el = invEls[ARMOUR_SLOT + k];
    el.innerHTML = armour[k] ? slotHTML({ id: armour[k], count: 1, wear: armourWear[k], ench: armourEnch[k] }) : `<span class="empty-armour">${['⛑', '👕', '👖', '👢', '🛡'][k]}</span>`;
    el.classList.toggle('picked', ARMOUR_SLOT + k === picked);
  }
  for (let k = 0; k < 4; k++) {
    const el = invEls[CLOTHES_SLOT + k];
    el.innerHTML = clothes[k] ? slotHTML(clothes[k]) : `<span class="empty-armour">${CLOTH_SLOTS[k].icon}</span>`;
    el.title = clothes[k] ? '' : CLOTH_SLOTS[k].name;
    el.classList.toggle('picked', CLOTHES_SLOT + k === picked);
  }
  $('armour-total').textContent = armourPoints() ? T`blocks ${Math.round(armourShare() * 100)}% of creature damage` : '';
  const hasTable = openedAt === TABLE || nearBlock(TABLE);
  const hasChurn = openedAt === CHURN || nearBlock(CHURN);
  $('table-status').textContent = T`— crafting table ${hasTable ? '✓' : '✗'} · butter churn ${hasChurn ? '✓' : '✗'}`;
  const list = $('recipes');
  list.innerHTML = '';
  const query = $('recipe-search').value.trim().toLowerCase();
  const favs = new Set(settings.favs);
  // favourites first, then everything else in the usual order
  const shown = RECIPES.filter((r) => favs.has(recipeKey(r))).concat(RECIPES.filter((r) => !favs.has(recipeKey(r))));
  let count = 0;
  const guided = goalShown(guideDone); // recipes the open guidebook chapters ask for are never hidden
  shown.forEach((r) => {
    if (r.secret && !knowsOldWays()) return; // (E4: the portal key, once you know the old ways)
    const haveAll = r.in.every(([id, n]) => countOf(id) >= n) && (r.tools ?? []).every((id) => inventory.count(id) > 0);
    // metal tools only show up once you have that metal (or its plates, or everything the recipe needs)
    if (r.metal && !(guided.has(r.out[0]) && !r.in.some(([id]) => idsOf(id).some((i) => CRATED[i]))) && countOf(r.metal) <= 0 && !haveAll && !idsOf(r.metal).some((id) => { const p = plateOf(id); return p >= PLATES && inventory.count(p) > 0; })) return;
    const fav = favs.has(recipeKey(r));
    if (favOnly && !fav) return;
    if (query && ![r.out[0], ...r.in.flatMap(([id]) => idsOf(id))].some((id) => itemName(id).toLowerCase().includes(query))) return;
    const stationOk = (!r.table || hasTable) && (!r.churn || hasChurn);
    const canMake = haveAll && stationOk && inventory.room(r.out[0]) >= r.out[1];
    if (canMakeOnly && !canMake) return;
    count++;
    const row = document.createElement('div');
    row.className = 'recipe' + (stationOk ? '' : ' locked');
    const ings = r.in.map(([id, n]) => {
      const miss = countOf(id) < n ? ' missing' : '';
      const first = idsOf(id)[0];
      return `<span class="ing${miss}" data-tip="${first}" data-tip-or="${idsOf(id).length > 1 ? idsOf(id).map(itemName).join(T` or `) : ''}"><img src="${icons[first]}" alt="">${n}</span>`;
    }).join('');
    // tools are needed but not used up
    const tools = (r.tools ?? []).map((id) => {
      const miss = inventory.count(id) > 0 ? '' : ' missing';
      return `<span class="ing tool${miss}" data-tip="${id}" data-tip-or="${T`${itemName(id)} (not used up)`}"><img src="${icons[id]}" alt="">${T`kept`}</span>`;
    }).join('');
    const also = (r.also ?? []).map(([id]) => T` + ${itemName(id)} back`).join('');
    const where = r.churn ? T` (churn)` : r.table ? ' 🛠' : '';
    row.innerHTML = `${ings}${tools}<span class="arrow">→</span><img class="outimg" src="${icons[r.out[0]]}" alt="" data-tip="${r.out[0]}">` +
      `<span class="name">${r.out[1] > 1 ? r.out[1] + ' × ' : ''}${itemName(r.out[0])}${also}${where}</span>`;
    const star = document.createElement('button');
    star.className = 'fav' + (fav ? ' on' : '');
    star.textContent = fav ? '★' : '☆';
    star.title = fav ? T`Remove from favourites` : T`Add to favourites`;
    star.addEventListener('click', () => {
      const k = recipeKey(r);
      settings.favs = fav ? settings.favs.filter((f) => f !== k) : [...settings.favs, k];
      saveSettings();
      renderInventory();
    });
    row.appendChild(star);
    // pin it to the screen, to keep track of what you still need for it
    const pinned = settings.pins.includes(recipeKey(r));
    const pin = document.createElement('button');
    pin.className = 'pinb' + (pinned ? ' on' : '');
    pin.textContent = '📌';
    pin.title = pinned ? T`Unpin from the screen` : T`Pin to the screen`;
    pin.addEventListener('click', () => togglePin(r));
    row.appendChild(pin);
    const btn = document.createElement('button');
    btn.className = 'btn';
    btn.textContent = T`Craft`;
    btn.disabled = !canMake;
    btn.addEventListener('click', () => {
      if (!r.in.every(([id, n]) => countOf(id) >= n) || (r.secret && !knowsOldWays())) return;
      const charge = batteriesTaken(r);
      for (const [id, n] of r.in) takeOf(id, n);
      for (const id of r.tools ?? []) wearTool(id);
      craftedSkill(r);
      const cap = chargeCap(r.out[0]);
      let lost = cap ? inventory.addItem({ id: r.out[0], count: 1, ...(charge < cap ? { wear: cap - charge } : {}) }) : inventory.add(r.out[0], r.out[1]);
      for (const [id, n] of r.also ?? []) lost += inventory.add(id, n);
      if (lost) toast(T`Inventory full: dropped at your feet`);
      sound.pop();
    });
    row.appendChild(btn);
    list.appendChild(row);
  });
  if (!count) list.innerHTML = `<p class="hint">${query ? T`Nothing matches "${query.replace(/[<>&"]/g, '')}".` : favOnly ? T`No favourites yet: tap the ☆ beside a recipe.` : T`Nothing you can make right now.`}</p>`;
}

// Pinned recipes: up to three, shown at the side of the screen with how many of each thing you have
// and still need. Pinned recipes stay pinned until you unpin them (or make the thing, if you like).
const MAX_PINS = 3;
function togglePin(r) {
  const k = recipeKey(r);
  if (settings.pins.includes(k)) settings.pins = settings.pins.filter((p) => p !== k);
  else {
    settings.pins = [...settings.pins, k].slice(-MAX_PINS);
    toast(T`Pinned: ${itemName(r.out[0])}`, 1200);
  }
  saveSettings();
  renderPins();
  renderInventory();
}
function renderPins() {
  const el = $('pins');
  if (!el) return;
  const rs = settings.pins.map((k) => RECIPES.find((r) => recipeKey(r) === k)).filter(Boolean);
  el.innerHTML = rs.map((r) => {
    const ings = r.in.map(([id, n]) => {
      const have = countOf(id), first = idsOf(id)[0];
      return `<span class="${have >= n ? 'have' : 'need'}"><img src="${icons[first]}" alt="">${Math.min(have, n)}/${n}</span>`;
    }).join(' ');
    const ready = r.in.every(([id, n]) => countOf(id) >= n);
    return `<div class="pin${ready ? ' ready' : ''}"><img src="${icons[r.out[0]]}" alt=""><span class="pname">${itemName(r.out[0])}${r.table ? ' 🛠' : ''}</span>${ings}</div>`;
  }).join('');
}

// What a recipe is called in the favourites list: what it makes and from what.
function recipeKey(r) { return `${r.out[0]}x${r.out[1]}:${r.in.map(([id, n]) => idsOf(id).join('|') + 'x' + n).join(',')}`; }
let favOnly = false, canMakeOnly = false;
$('recipe-search').addEventListener('input', () => renderInventory());
$('btn-fav-only').addEventListener('click', (e) => { favOnly = !favOnly; e.currentTarget.classList.toggle('on', favOnly); renderInventory(); });
$('btn-can-make').addEventListener('click', (e) => { canMakeOnly = !canMakeOnly; e.currentTarget.classList.toggle('on', canMakeOnly); renderInventory(); });

// Tidy a run of slots: stacks of the same thing are combined, and everything is put in order.
function sortSlots(slots, from = 0, to = slots.length) {
  const items = [];
  for (let i = from; i < to; i++) {
    const s = slots[i];
    if (!s) continue;
    const same = !s.wear && !s.ench && items.find((t) => t.id === s.id && !t.wear && !t.ench && t.count < maxStack(t.id));
    if (same) {
      const k = Math.min(s.count, maxStack(s.id) - same.count);
      same.count += k;
      if (s.count - k) items.push({ ...s, count: s.count - k });
    } else items.push({ ...s });
  }
  items.sort((a, b) => a.id - b.id || b.count - a.count);
  for (let i = from; i < to; i++) slots[i] = items[i - from] ?? null;
}
$('btn-sort').addEventListener('click', () => { sortSlots(inventory.slots, 9); picked = -1; sound.pop(); inventory.onChange(); });
$('btn-chest-sort').addEventListener('click', () => { const st = currentStation(); if (!st) return; sortSlots(st.inputs); stPicked = null; sound.pop(); renderStation(); });

// A recipe ingredient can be one id or a list of alternatives (coal or charcoal).
function idsOf(spec) { return Array.isArray(spec) ? spec : [spec]; }
function countOf(spec) { return idsOf(spec).reduce((t, id) => t + inventory.count(id), 0); }
// The charge in the batteries a recipe uses up (the ones inventory.remove takes: from the last slot back),
// which goes into what it makes. (A new battery comes flat.)
function batteriesTaken(r) {
  let n = r.in.find(([id]) => id === BATTERY)?.[1] ?? 0, charge = 0;
  for (let i = SLOTS - 1; i >= 0 && n > 0; i--) if (inventory.slots[i]?.id === BATTERY) { charge += chargeLeft(inventory.slots[i]); n--; }
  return charge;
}
function takeOf(spec, n) {
  for (const id of idsOf(spec)) {
    const k = Math.min(n, inventory.count(id));
    if (k) { inventory.remove(id, k); n -= k; }
  }
}

function openInventory(station = null) {
  const loading = !$('loading').classList.contains('hidden');
  if (!world || loading) return;
  openedAt = station;
  picked = -1;
  paused = true;
  controls.reset();
  document.exitPointerLock?.();
  $('inventory').classList.remove('hidden');
  renderInventory();
  renderChestResults();
}
function closeInventory() {
  closeSplit();
  tipSlot = -1;
  $('inv-tip').classList.remove('show');
  $('inventory').classList.add('hidden');
  paused = false;
  openedAt = null;
}
function toggleInventory() {
  if (photoMode) return;
  if (openStationAt) { closeStation(); return; }
  if (ridingMob?.bags && $('inventory').classList.contains('hidden') && $('menu').classList.contains('hidden')) { openSaddlebags(ridingMob); return; }
  if (boarded?.store && $('inventory').classList.contains('hidden') && $('menu').classList.contains('hidden')) { openBoatChest(boarded); return; }
  if ($('inventory').classList.contains('hidden')) {
    if ($('menu').classList.contains('hidden')) openInventory();
  } else closeInventory();
}

// ---------- ovens and smelters ----------
// Tap one to open it: move ingredients and fuel in from your inventory (tap a slot, then another),
// and tap the result to collect it. It keeps cooking while it has fuel and ingredients.
let openStationAt = null; // { x, y, z, kind }
let stPicked = null; // { area, i }: the slot you tapped first

function setStationLit(x, y, z, lit) {
  const d = BLOCKS[world.get(x, y, z)];
  world.setBlock(x, y, z, d.stationBase + d.facing + (lit ? 4 : 0));
}

const currentStation = () => openStationAt && (openStationAt.cart ? openStationAt.cart.store : stations.get(openStationAt.x, openStationAt.y, openStationAt.z, openStationAt.kind));

function stationSlot(area, i) {
  const st = currentStation();
  if (area === 'in') return { get: () => st.inputs[i], set: (v) => { st.inputs[i] = v; } };
  if (area === 'fuel') return { get: () => st.fuel, set: (v) => { st.fuel = v; } };
  if (area === 'out') return { get: () => st.out, set: (v) => { st.out = v; } };
  if (area === 'side') return { get: () => stations.sideSlots(st)[i], set: (v) => { stations.sideSlots(st)[i] = v; } };
  return { get: () => inventory.slots[i], set: (v) => { inventory.slots[i] = v; } };
}

function openStation(x, y, z, cart = null) {
  const t = !cart && treasures.find((tr) => tr.placed && !tr.found && tr.x === x && tr.y === y && tr.z === z);
  if (t) { t.found = true; toast(T`You found the buried treasure!`, 2500); sound.ding?.(); achieve('treasure'); }
  const kind = cart ? 'chest' : stationKind(world.get(x, y, z));
  const nIn = cart ? cart.store.inputs.length : STATION_KINDS[kind].inputs;
  if (!cart) stations.get(x, y, z, kind);
  openStationAt = { x, y, z, kind, cart };
  stPicked = null;
  paused = true;
  controls.reset();
  document.exitPointerLock?.();
  const K = STATION_KINDS[kind];
  $('station-title').textContent = cart ? cart.title ?? T`Storage Cart` : K.name;
  $('station').classList.toggle('storage', !!K.storage);
  // build the slots for this kind of station
  const make = (parent, area, i) => {
    const el = document.createElement('div');
    el.className = 'slot';
    el.dataset.area = area;
    el.dataset.i = i;
    el.addEventListener('click', (e) => { if (e.shiftKey) quickMoveStation(area, i); else onStationSlot(area, i); });
    holdOn(el, () => quickMoveStation(area, i));
    if (area === 'in' || area === 'inv') splitOn(el, () => {
      const st = currentStation();
      return st && { slot: stationSlot(area, i), list: area === 'in' ? st.inputs : inventory.slots, i, room: area === 'in' && STATION_KINDS[st.kind].storage ? [st.inputs, inventory.slots] : [inventory.slots],
        done: () => { stPicked = null; inventory.onChange(); renderStation(); } };
    });
    parent.appendChild(el);
  };
  const ins = $('st-inputs');
  ins.innerHTML = '';
  ins.style.gridTemplateColumns = K.storage ? '' : `repeat(${K.inputs > 1 ? 2 : 1}, var(--slot))`;
  for (let i = 0; i < nIn; i++) make(ins, 'in', i);
  for (const [id, area] of [['st-fuel', 'fuel'], ['st-out', 'out']]) {
    $(id).innerHTML = '';
    if (!K.storage && !K.holder && (area === 'out' || !(K.powered || K.crafter || K.nofuel))) make($(id), area, 0);
  }
  $('station').querySelector('.st-fuel-row').style.display = K.powered || K.crafter || K.holder || K.nofuel ? 'none' : '';
  $('st-side').innerHTML = '';
  if (!cart) for (let i = 0; i < (K.sides ?? 0); i++) make($('st-side'), 'side', i);
  $('st-side').classList.toggle('hidden', !K.sides || !!cart);
  $('st-inv').innerHTML = ''; $('st-hotbar').innerHTML = '';
  for (let i = 9; i < SLOTS; i++) make($('st-inv'), 'inv', i);
  for (let i = 0; i < 9; i++) make($('st-hotbar'), 'inv', i);
  // what it can make
  const shownRecipes = K.crafter ? [crafterRecipe(x, y, z)].filter(Boolean) : K.recipes;
  $('st-recipes').innerHTML = shownRecipes.map((r) => {
    const ing = r.in.map(([id, n]) => `<span class="ing" title="${idsOf(id).map(itemName).join(T` or `)}"><img src="${icons[idsOf(id)[0]]}" alt="">${n}</span>`).join('');
    const tools = (r.tools ?? []).map((id) => `<span class="ing tool" title="${T`${itemName(id)} (not used up)`}"><img src="${icons[id]}" alt="">${T`kept`}</span>`).join('');
    const side = (r.side ?? []).map(([id, p]) => `<span class="ing side" title="${T`${itemName(id)}: ${Math.round(p * 100)}% of the time`}"><img src="${icons[id]}" alt="">${Math.round(p * 100)}%</span>`).join('');
    return `<div class="recipe">${ing}${tools}<span class="arrow">→</span>` + (r.out ? `<img class="outimg" src="${icons[r.out[0]]}" alt="" data-tip="${r.out[0]}">` +
      `<span class="name">${r.out[1] > 1 ? r.out[1] + ' × ' : ''}${itemName(r.out[0])}</span>` : '') + (side ? `<span class="sides">${r.out ? '+ ' : ''}${side}</span>` : '') + '</div>';
  }).join('') + (kind === 'charger' ? T`<p class="hint">Put in a battery, or anything that runs on one (a portable lamp, jackhammer, jetpack, drill, chainsaw, hover boots, goggles or magnet ring): ` +
    T`it charges while it has electricity. Join it to a generator with electrum wire, or set it right beside one.</p>`
    : kind === 'reactor' ? T`<p class="hint">Put fuel rods in: each burns for ${ROD_LIFE / 60} minutes (an enriched rod twice as long), making ${REACTOR_POWER} power, and heats the reactor. ` +
    T`A burnt-out rod is left spent: nuclear waste, so keep it in a lead-lined chest. Water, ice or packed ice touching it (each face counts) cools it. If it gets too hot it melts down, so keep plenty of water round it, take rods out, or give it a ` +
    T`signal (a lever, or a power meter set to signal a shortfall) to push its control rods in and stop it.</p>`
    : K.holder ? `<p class="hint">${kind === 'planter' ? T`Put saplings, seeds or vegetables in (or feed them in with a hopper): it plants one on the grass or dirt in front of it whenever there's room.`
    : T`Put empty buckets in for milking yaks, and wheat to feed the animals (their coats grow back faster). Wheat, seeds or berries also feed pairs of animals so they have young. What it gets comes out of its back, into a chest, hopper or belt.`}</p>`
    : kind === 'winepress' || kind === 'cheesepress' ? T`<p class="hint">It needs no fuel or power. Lay what it makes down in an oak barrel to age: ${kind === 'winepress' ? T`grape juice becomes wine, apple juice cider and berry juice berry wine in a day, and finer still three days later` : T`curds become cheese in a day, and aged cheese three days later`}.</p>`
    : kind === 'bottler' ? T`<p class="hint">Pipe water or lava into it with a liquid sink or supplier pipe: it fills the buckets put in it (lava goes in lead buckets). It holds ${logistics.bottlerText(x, y, z)}.</p>`
    : kind === 'polypress' ? T`<p class="hint">Turn it with a shaft. Sawdust and hide glue (leather rendered in an oven) make polymer pellets; two pellets press into a sheet.</p>`
    : kind === 'beehouse' ? T`<p class="hint">Put in a princess and a drone (catch them from a wild hive with a bee scoop), and up to two frames for more combs. ` +
      T`The princess becomes a queen and works through her life filling the trays with combs, then leaves a new princess and some drones. ` +
      T`Each of them takes after one parent or the other, but two different species can now and then breed a new one. ` +
      T`Each species needs its own flowers nearby and its own time and place to work: see its tip. Spin the combs in a comb centrifuge.</p>`
    : kind === 'compost' ? T`<p class="hint">It needs no fuel or power: scraps just rot down, given time. Tap a crop or sapling with fertiliser to grow it a step.</p>`
    : kind === 'fishtrap' ? T`<p class="hint">Sink it in water and put worms in for bait: every so often something swims in. Collect the catch from the trays (or put a hopper under it).</p>`
    : kind === 'sieve' ? T`<p class="hint">It needs no fuel or power: you shake it by hand. What it sifts out (shown as a chance) collects in the trays on the right: keep them emptied (a hopper underneath does it), or things that don't fit are lost, and once they're full it stops.</p>`
    : kind === 'washer' ? T`<p class="hint">Times are at 1x speed. Drive it with a shaft like the rock crusher, and give it water: a source or flowing water touching any side. ` +
      T`Clean dust smelts one for one (dirty dust only three for four). The washings sometimes give an extra dust, a trace of another metal, and sludge (4 make clay).</p>`
    : kind === 'pcrafter' ? T`<p class="hint">Hang item frames on it (up to four) showing what to make: it makes the first, and steps on ` +
    T`to the next each time it gets a signal (a lever, button, item counter...). Fill it with hoppers or belts and empty it with a hopper underneath.</p>`
    : K.crafter ? T`<p class="hint">Hang an item frame on it showing what to make. Whenever the ingredients are inside, ` +
    T`it makes one, a second at a time, into the output slot: fill it with hoppers or belts and empty it with a hopper underneath.</p>`
    : K.electric ? T`<p class="hint">Times are at 1x speed: it runs at 2x with all the electricity it wants. Join it to a generator ` +
    T`with electrum wire or cable (or set it right beside one). ` + (kind === 'esmelter' ? T`It needs no fuel.</p>`
    : kind === 'arc' ? T`It needs no fuel, smelts twice as fast as the electric smelter, and makes invar and starsteel (from meteoric iron), which no fire is hot enough for.</p>`
    : kind === 'freezer' ? T`Water buckets come back empty. Packed ice cools a reactor better than water, and doesn't melt.</p>`
    : kind === 'centrifuge' ? T`Enriched uranium makes fuel rods that burn twice as long. Spent rods slowly give back a little uranium (and stop being waste).</p>`
    : T`It gets half as much again out of everything as the rock crusher, and sometimes one more.</p>`)
    : K.powered ? T`<p class="hint">Times are at 1x speed. Drive it with a water wheel or windmill by turning a shaft or gear ` +
    T`against any face; gear it up for more speed.` + (kind === 'crusher' ? T` Ore dust smelts into ingots, so crushing ore doubles what you get.` : '') + '</p>'
    : T`<p class="hint">Fuel, in items cooked per piece: log or planks 1, stick ½, coal or charcoal 10, ` +
    T`slime fuel 40, lava bucket 100 (their buckets are left in the fuel slot). Fuel is only used while something is cooking.` +
    (K.speed ? T` A blast smelter works twice as fast on the same fuel.` : '') +
    (K.water ? T` It needs water: tap it with a water bucket (or leave it out in the rain). Every two teas use a level.` : '') + '</p>');
  $('station').classList.remove('hidden');
  renderStation();
}

function closeStation() {
  closeSplit();
  $('station').classList.add('hidden');
  openStationAt = null;
  stPicked = null;
  paused = false;
}

function renderStation() {
  const st = currentStation();
  if (!st) return;
  const ups = upgradeStacks(st);
  $('st-upgrades').textContent = ups.length ? T`Upgrades: ${ups.map((u) => `${itemName(u.id).replace(' Upgrade', '').toLowerCase()} × ${u.count}`).join(', ')}` : '';
  for (const el of $('station').querySelectorAll('.slot')) {
    const area = el.dataset.area, i = +el.dataset.i;
    el.innerHTML = slotHTML(stationSlot(area, i).get());
    el.classList.toggle('picked', !!stPicked && stPicked.area === area && stPicked.i === i);
  }
  const K = STATION_KINDS[st.kind];
  if (K.storage) {
    $('st-status').textContent = T`${st.inputs.filter(Boolean).length} of ${st.inputs.length} slots used`;
    if (K.ages) {
      // a barrel: how the first thing that's ageing is coming along
      const i = st.inputs.findIndex((s) => s && AGING[s.id]);
      const s = st.inputs[i], cellar = inCellar(world, openStationAt.x, openStationAt.y, openStationAt.z);
      $('st-status').textContent = s ? T`${itemName(s.id)} → ${itemName(AGING[s.id][0])}: ${Math.floor(Math.min(1, (st.age?.[i] ?? 0) / (AGING[s.id][1] * DAY_LENGTH)) * 100)}% (${AGING[s.id][1]} day${AGING[s.id][1] > 1 ? 's' : ''} in all)${cellar ? T`, faster in the cellar` : ''}`
        : T`Lay down grape, apple or berry juice, or curds, to age: juice becomes wine (or cider) in a day, then something finer after three more; curds become cheese, then aged cheese. ${cellar ? T`This barrel is in a cellar: things age faster here` : T`A barrel where no daylight reaches (a cellar) ages things faster`}`;
    }
    return;
  }
  const r = stations.recipeFor(st, `${openStationAt.x},${openStationAt.y},${openStationAt.z}`);
  $('st-progress').style.width = `${r ? Math.min(100, (st.progress / r.time) * 100) : 0}%`;
  if (st.kind === 'charger') {
    const s = st.inputs[0], { x, y, z } = openStationAt;
    $('st-progress').style.width = s && chargeCap(s.id) ? `${chargeLeft(s) / chargeCap(s.id) * 100}%` : '0%';
    $('st-status').textContent = !s ? T`Put a battery in. ${electric.statusAt(x, y, z)}` : !s.wear ? T`${itemName(s.id)}: fully charged` :
      T`${itemName(s.id)}: ${Math.floor(chargeLeft(s) / chargeCap(s.id) * 100)}% charged. ${electric.statusAt(x, y, z)}`;
    return;
  }
  if (st.kind === 'beehouse') {
    $('st-progress').style.width = `${apiculture.progress(st) * 100}%`;
    $('st-status').textContent = apiculture.status(st);
    return;
  }
  if (st.kind === 'reactor') {
    const { x, y, z } = openStationAt, heat = (electric.heat.get(`${x},${y},${z}`) ?? 0) / MELTDOWN;
    $('st-progress').style.width = `${Math.min(100, heat * 100)}%`;
    $('st-status').textContent = electric.statusAt(x, y, z);
    return;
  }
  if (K.holder) {
    $('st-status').textContent = st.kind === 'ranch' ? `${machines.drillStatus(openStationAt.x, openStationAt.y, openStationAt.z)}` : T`${st.inputs.filter(Boolean).reduce((t, s) => t + s.count, 0)} saplings to plant`;
    return;
  }
  if (K.crafter) {
    const want = crafterRecipe(openStationAt.x, openStationAt.y, openStationAt.z);
    $('st-status').textContent = !want ? T`Hang an item frame on it showing what to make` : r ? T`Making ${itemName(want.out[0]).toLowerCase()}…` : T`Put in what ${itemName(want.out[0]).toLowerCase()} needs`;
    return;
  }
  const sideFull = !r && (st.side ?? []).length && st.side.every(Boolean) && K.recipes.some((q) => q.side && q.in.every(([id, n]) => stations.count(st, id) >= n));
  if (st.kind === 'sieve') {
    $('st-status').textContent = r ? T`Sifting ${itemName(r.in[0][0]).toLowerCase()}…` : sideFull ? T`The trays are full: take what's been sifted out` : T`Put gravel or dirt in`;
    return;
  }
  if (st.kind === 'fishtrap') {
    const wet = wetAt(world, openStationAt.x, openStationAt.y, openStationAt.z);
    $('st-status').textContent = !wet ? T`It needs to be in water` : r ? T`Baited: waiting for a bite…` : sideFull ? T`The trays are full: take out the catch` : T`Put worms in for bait`;
    return;
  }
  if (st.kind === 'washer' && !wetAt(world, openStationAt.x, openStationAt.y, openStationAt.z)) {
    $('st-status').textContent = T`It needs water touching it. ${kinetics.statusAt(openStationAt.x, openStationAt.y, openStationAt.z)}`;
    return;
  }
  if (sideFull) { $('st-status').textContent = T`The by-product slots are full: empty them to carry on`; return; }
  if (K.passive) {
    $('st-status').textContent = r ? T`Rotting down into ${itemName(r.out[0]).toLowerCase()}…` : T`Put plant scraps in: sawdust, leaves, seeds, saplings, wheat, cane, berries or flowers`;
    return;
  }
  if (STATION_KINDS[st.kind].powered) {
    const { x, y, z } = openStationAt;
    const power = K.electric ? electric.statusAt(x, y, z) : kinetics.statusAt(x, y, z);
    const verb = STATION_KINDS[st.kind].verb;
    $('st-status').textContent = r && st.speed > 0 ? `${verb} ${itemName(idsOf(r.in[0][0])[0]).toLowerCase()}… ${power}` : `${r ? '' : T`Put something in. `}${power}`;
    return;
  }
  if (K.water && !(BLOCKS[world.get(openStationAt.x, openStationAt.y, openStationAt.z)]?.water > 0)) {
    $('st-status').textContent = T`The cauldron is dry: tap it with a water bucket, or leave it out in the rain`;
    return;
  }
  $('st-flame').style.opacity = st.burn > 0 ? String(0.35 + 0.65 * (st.burn / (st.burnMax || 1))) : '0.12';
  const fuelLeft = st.burn > 1e-9 ? T` (fuel for ${+st.burn.toFixed(1)} more)` : '';
  const hot = !r && stations.tooHotFor(st);
  $('st-status').textContent = r ? (st.burn > 1e-9 || (st.fuel && isFuel(st.fuel.id)) ? T`Making ${itemName(r.out[0]).toLowerCase()}…${fuelLeft}` : T`Needs fuel`) :
    hot ? T`${itemName(hot.out[0])} needs more heat: smelt it in a blast smelter` : T`Put ingredients in${fuelLeft}`;
}

// Chest buttons: move everything in the backpack (not the hotbar) into the chest, or take it all out.
function chestMove(intoChest) {
  const st = currentStation();
  if (!st) return;
  const put = (slots, from, i) => {
    const s = from[i];
    if (!s) return;
    for (let j = 0; j < slots.length && s.count; j++) {
      const t = slots[j];
      if (t && t.id === s.id && !t.pack && !s.pack && t.count < maxStack(s.id)) { const k = Math.min(s.count, maxStack(s.id) - t.count); t.count += k; s.count -= k; }
    }
    for (let j = 0; j < slots.length && s.count; j++) if (!slots[j]) { slots[j] = { ...s }; s.count = 0; }
    if (!s.count) from[i] = null;
  };
  if (intoChest) for (let i = 9; i < SLOTS; i++) { if (!(openStationAt.cart?.backpack && isBackpack(inventory.slots[i]?.id))) put(st.inputs, inventory.slots, i); }
  else {
    for (let i = 0; i < st.inputs.length; i++) {
      const s = st.inputs[i];
      if (!s) continue;
      const left = inventory.addItem(s);
      st.inputs[i] = left ? { ...s, count: left } : null;
    }
  }
  sound.pop();
  inventory.onChange();
  renderStation();
}
// Quick-stack: backpack things (not the hotbar) that a chest already holds go into it, filling its stacks
// first and then its empty slots. Tools, enchanted things and backpacks stay with you. Returns how many moved.
function stackInto(slots) {
  let moved = 0;
  for (let i = 9; i < SLOTS; i++) {
    const s = inventory.slots[i];
    if (!s || s.wear || s.ench || s.pack || isBackpack(s.id) || !slots.some((t) => t && t.id === s.id)) continue;
    for (let j = 0; j < slots.length && s.count; j++) {
      const t = slots[j];
      if (t && t.id === s.id && !t.wear && !t.ench && t.count < maxStack(s.id)) { const k = Math.min(s.count, maxStack(s.id) - t.count); t.count += k; s.count -= k; moved += k; }
    }
    for (let j = 0; j < slots.length && s.count; j++) if (!slots[j]) { slots[j] = { ...s }; moved += s.count; s.count = 0; }
    if (!s.count) inventory.slots[i] = null;
  }
  return moved;
}
const QUICK_STACK_REACH = 6;
const QUICK_STACK_KINDS = ['chest', 'ironchest', 'leadchest'];
function quickStack() {
  const bx = Math.floor(player.pos.x), by = Math.floor(player.pos.y), bz = Math.floor(player.pos.z), R = QUICK_STACK_REACH;
  let moved = 0, chests = 0;
  for (let dy = -R; dy <= R; dy++) for (let dz = -R; dz <= R; dz++) for (let dx = -R; dx <= R; dx++) {
    const kind = stationKind(world.get(bx + dx, by + dy, bz + dz));
    if (!QUICK_STACK_KINDS.includes(kind)) continue;
    const n = stackInto(stations.get(bx + dx, by + dy, bz + dz, kind).inputs);
    if (n) { moved += n; chests++; }
  }
  sound.pop();
  inventory.onChange();
  toast(moved ? T`Stacked ${moved} item${moved > 1 ? 's' : ''} into ${chests} chest${chests > 1 ? 's' : ''} nearby` : T`No chest nearby holds any of the things in your backpack`);
  return moved;
}
$('btn-quick-stack').addEventListener('click', () => { picked = -1; quickStack(); });
$('btn-chest-match').addEventListener('click', () => {
  const st = currentStation();
  if (!st) return;
  const n = stackInto(st.inputs);
  sound.pop(); inventory.onChange(); renderStation();
  if (!n) toast(T`Nothing in your backpack matches what's in here`);
});
$('btn-chest-in').addEventListener('click', () => chestMove(true));
$('btn-chest-out').addEventListener('click', () => chestMove(false));

let lastStTap = { area: '', i: -1, t: 0 };
function onStationSlot(area, i) {
  const st = currentStation();
  if (!st) return;
  // a quick second tap gathers the same things (from the chest and your backpack) into the slot
  const now = performance.now();
  if (lastStTap.area === area && lastStTap.i === i && now - lastStTap.t < DOUBLE_TAP && (area === 'in' || area === 'inv') && stationSlot(area, i).get()) {
    lastStTap = { area: '', i: -1, t: 0 };
    stPicked = null;
    const storage = STATION_KINDS[st.kind].storage;
    gatherInto(area === 'in' ? st.inputs : inventory.slots, i, area === 'in' ? (storage ? [st.inputs, inventory.slots] : [inventory.slots]) : (storage ? [inventory.slots, st.inputs] : [inventory.slots]));
    inventory.onChange();
    renderStation();
    return;
  }
  lastStTap = { area, i, t: now };
  // tapping the result collects it
  if ((area === 'out' || area === 'side') && !stPicked) {
    const slot = stationSlot(area, i), got = slot.get();
    if (got) {
      const left = inventory.addItem(got);
      slot.set(left ? { id: got.id, count: left } : null);
      if (left) toast(T`Inventory full: dropped at your feet`); else sound.pop();
    }
    renderStation();
    return;
  }
  if (!stPicked) {
    if (stationSlot(area, i).get()) stPicked = { area, i };
    renderStation();
    return;
  }
  const fromArea = stPicked.area, fromI = stPicked.i;
  stPicked = null;
  if (fromArea === area && fromI === i) { renderStation(); return; }
  const from = stationSlot(fromArea, fromI), to = stationSlot(area, i);
  const a = from.get(), b = to.get();
  if (!a || area === 'out' || area === 'side') { renderStation(); return; } // nothing can be put into the result slots
  const K = STATION_KINDS[st.kind];
  if (area === 'in' && openStationAt.cart?.backpack && isBackpack(a.id)) { toast(T`A backpack won't go inside a backpack`); renderStation(); return; }
  if (area === 'in' && K?.accepts && !K.accepts.includes(a.id)) { toast(T`The ${K.name.toLowerCase()} won't take ${itemName(a.id).toLowerCase()}`); renderStation(); return; }
  if (area === 'fuel' && !isFuel(a.id)) { toast(T`${itemName(a.id)} won't burn`); renderStation(); return; }
  if (fromArea === 'fuel' && b && !isFuel(b.id)) { renderStation(); return; }
  if (b && b.id === a.id && !a.pack && !b.pack) {
    const k = Math.min(a.count, maxStack(a.id) - b.count);
    b.count += k; a.count -= k;
    if (!a.count) from.set(null);
  } else {
    from.set(b); to.set(a);
  }
  inventory.onChange();
  renderStation();
}

// ---------- v25: gathering stacks, quick moves ----------
const DOUBLE_TAP = 350; // ms
// Pull everything that stacks with list[i] out of the `sources` lists into it (up to a full stack).
function gatherInto(list, i, sources) {
  const s = list[i];
  if (!s || s.pack || s.wear || s.ench || maxStack(s.id) <= 1) return 0;
  let got = 0;
  for (const src of sources) for (let j = 0; j < src.length && s.count < maxStack(s.id); j++) {
    const t = src[j];
    if (!t || t === s || t.id !== s.id || t.pack || t.wear || t.ench) continue;
    const k = Math.min(t.count, maxStack(s.id) - s.count);
    s.count += k; t.count -= k; got += k;
    if (!t.count) src[j] = null;
  }
  if (got) { sound.pop(); toast(T`Gathered ${got} more ${itemName(s.id).toLowerCase()}`, 1200); }
  return got;
}
// Put the stack from[i] into `slots` (topping up stacks first, then empty slots). Returns how many went.
function moveStack(slots, from, i, ok = () => true) {
  const s = from[i];
  if (!s || !ok(s)) return 0;
  const n0 = s.count;
  for (let j = 0; j < slots.length && s.count; j++) {
    const t = slots[j];
    if (t && t !== s && t.id === s.id && !t.pack && !s.pack && !t.wear && !s.wear && t.count < maxStack(s.id)) { const k = Math.min(s.count, maxStack(s.id) - t.count); t.count += k; s.count -= k; }
  }
  for (let j = 0; j < slots.length && s.count; j++) if (!slots[j]) { slots[j] = { ...s }; s.count = 0; }
  if (!s.count) from[i] = null;
  return n0 - s.count;
}
// Shift-click (or press and hold) a slot in the backpack screen: between the hotbar and the backpack.
function quickMoveInv(i) {
  picked = -1;
  const into = i < 9 ? inventory.slots.slice(9) : inventory.slots.slice(0, 9);
  const moved = moveStack(into, inventory.slots, i);
  if (moved) {
    if (i < 9) for (let j = 9; j < SLOTS; j++) inventory.slots[j] = into[j - 9]; else for (let j = 0; j < 9; j++) inventory.slots[j] = into[j];
    sound.pop();
  }
  inventory.onChange();
  renderInventory();
}
// Shift-click (or press and hold) a slot with a chest, backpack or machine open: the whole stack goes across.
function quickMoveStation(area, i) {
  const st = currentStation();
  if (!st) return;
  stPicked = null;
  const K = STATION_KINDS[st.kind];
  let moved = 0;
  if (area === 'inv') {
    const a = inventory.slots[i];
    if (!a) return;
    if (openStationAt.cart?.backpack && isBackpack(a.id)) { toast(T`A backpack won't go inside a backpack`); return; }
    if (K.accepts && !K.accepts.includes(a.id)) { toast(T`The ${K.name.toLowerCase()} won't take ${itemName(a.id).toLowerCase()}`); return; }
    const ingredient = (K.recipes ?? []).some?.((r) => (r.in ?? []).some(([ing]) => (Array.isArray(ing) ? ing : [ing]).includes(a.id)));
    if (!K.storage && !K.crafter && !K.powered && !K.holder && isFuel(a.id) && !(st.fuel && st.fuel.id !== a.id) && !ingredient) {
      // fuel into the fuel slot
      const fuel = [st.fuel];
      moved = moveStack(fuel, inventory.slots, i);
      st.fuel = fuel[0];
    } else moved = moveStack(st.inputs, inventory.slots, i);
  } else {
    const slot = stationSlot(area, i), a = slot.get();
    if (!a) return;
    const left = inventory.addItem(a);
    moved = a.count - left;
    slot.set(left ? { ...a, count: left } : null);
    if (left) toast(T`Inventory full: dropped at your feet`);
  }
  if (moved) sound.pop();
  inventory.onChange();
  renderStation();
}
// Press and hold a slot (on a touch screen) to do `fn` instead of a tap.
function holdOn(el, fn) {
  let timer = 0, x0 = 0, y0 = 0;
  const cancel = () => { clearTimeout(timer); timer = 0; };
  el.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return;
    x0 = e.clientX; y0 = e.clientY;
    cancel();
    timer = setTimeout(() => { timer = 0; noClickUntil = performance.now() + 600; navigator.vibrate?.(15); fn(); }, 480);
  });
  el.addEventListener('pointermove', (e) => { if (timer && Math.hypot(e.clientX - x0, e.clientY - y0) > 10) cancel(); });
  for (const t of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(t, cancel);
}

// What each thing is used to make (crafting, and the machines and stations), worked out once.
let usedInMap = null;
function usedIn(id) {
  if (!usedInMap) {
    usedInMap = new Map();
    const add = (ing, out) => {
      for (const x of Array.isArray(ing) ? ing : [ing]) {
        if (!usedInMap.has(x)) usedInMap.set(x, new Set());
        usedInMap.get(x).add(out);
      }
    };
    for (const r of RECIPES) for (const [ing] of r.in) add(ing, r.out[0]);
    for (const K of Object.values(STATION_KINDS)) for (const r of Array.isArray(K.recipes) ? K.recipes : []) for (const [ing] of r.in ?? []) if (r.out) add(ing, r.out[0]);
  }
  return [...(usedInMap.get(id) ?? [])].filter((o) => o !== id);
}

// ---------- splitting a stack ----------
// Right-click a slot (or tap it with two fingers) for a little menu: split off half, one, or any number,
// into an empty slot (in the same chest or backpack first).
let splitting = null, noClickUntil = 0;
function splitOn(el, what) {
  el.addEventListener('contextmenu', (e) => { e.preventDefault(); openSplit(el, what()); });
  el.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 2) return;
    e.preventDefault();
    // the slot under the first finger (or this one)
    const t = e.touches[0], under = document.elementFromPoint(t.clientX, t.clientY)?.closest('.slot');
    if (under && under !== el) under.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
    else openSplit(el, what());
  }, { passive: false });
}
// a two-finger tap can let a click through as the fingers come up: swallow it
document.addEventListener('click', (e) => { if (performance.now() < noClickUntil && !e.target.closest('#split-menu')) { e.stopPropagation(); e.preventDefault(); } }, true);
function openSplit(el, w) {
  const s = w?.slot.get();
  if (!s) return;
  if (s.count < 2) { toast(T`There's only one of those`); return; }
  splitting = w;
  noClickUntil = performance.now() + 500;
  $('inv-tip').classList.remove('show');
  $('split-title').textContent = `${itemName(s.id)} × ${s.count}`;
  const range = $('split-range');
  range.max = s.count - 1;
  range.value = Math.floor(s.count / 2);
  $('split-n').textContent = range.value;
  const menu = $('split-menu');
  menu.classList.remove('hidden');
  const z = uiZoom(), r = el.getBoundingClientRect(), mr = menu.getBoundingClientRect(), mw = mr.width, mh = mr.height;
  menu.style.left = Math.max(4, Math.min(window.innerWidth - mw - 4, r.left + r.width / 2 - mw / 2)) / z + 'px';
  menu.style.top = Math.max(4, r.bottom + 6 + mh > window.innerHeight ? r.top - mh - 6 : r.bottom + 6) / z + 'px';
}
function closeSplit() { splitting = null; $('split-menu').classList.add('hidden'); }
function doSplit(n) {
  const w = splitting;
  closeSplit();
  const s = w?.slot.get();
  if (!s || s.count < 2) return;
  n = Math.max(1, Math.min(s.count - 1, Math.floor(n)));
  for (const slots of w.room) {
    // the next empty slot after this one (wrapping round), if it's in the same place
    const from = slots === w.list ? w.i : -1;
    let j = -1;
    for (let k = 1; k <= slots.length && j < 0; k++) { const c = (from + k + slots.length) % slots.length; if (!slots[c]) j = c; }
    if (j < 0) continue;
    slots[j] = { ...s, count: n };
    s.count -= n;
    sound.pop();
    w.done();
    return;
  }
  toast(T`There's no empty slot to split it into`);
}
$('split-range').addEventListener('input', (e) => { $('split-n').textContent = e.target.value; });
$('btn-split-half').addEventListener('click', () => doSplit(Math.floor((splitting?.slot.get()?.count ?? 0) / 2)));
$('btn-split-one').addEventListener('click', () => doSplit(1));
$('btn-split-go').addEventListener('click', () => doSplit(+$('split-range').value));
$('btn-split-cancel').addEventListener('click', closeSplit);
document.addEventListener('pointerdown', (e) => { if (splitting && !e.target.closest('#split-menu')) closeSplit(); }, true);

// ---------- actions ----------
// (v35) Swat a bat flitting in front of you (nearer than whatever block you're looking at).
function swatBat() {
  if (!critters.bats.length) return false;
  const reach = Math.min(REACH, target?.t ?? REACH, targetMob?.t ?? REACH);
  if (!critters.swatBat(player.eye, player.lookDir(), reach)) return false;
  sound.mob?.('bat', 1);
  achieve('bat');
  return true;
}
// Guano falls where a bat was (a swatted bat drops a bit more).
critters.onGuano = (pos, swatted) => loose.spawn({ id: GUANO, count: swatted ? 1 + Math.floor(Math.random() * 2) : 1 }, pos, { x: 0, y: swatted ? 1 : 0, z: 0 }, swatted ? 0.3 : 0);
// Tap the animal under the crosshair with whatever is in hand: milk a yak, pluck a duck,
// shear an alpaca, fill a bucket with newt slime, or just bump it.
// v41: hitting another player (PvP on): what's in your hand decides how hard, as with creatures. Their game
// takes the hit (and its armour and shield have their say); the server checks you're close enough.
function hitPlayer() {
  if (!targetPlayer || !net.pvp) return;
  const now = performance.now();
  if (now - lastSwing < (isSword(inventory.heldId()) ? 300 : 450)) return;
  lastSwing = now;
  swingArm();
  const held = inventory.held();
  const dmg = (WEAPON_DAMAGE[inventory.heldId()] ?? ITEMS[inventory.heldId()]?.tool?.damage ?? 1) + (hasEnch(held, 'keen') ? 3 : 0);
  const d = player.lookDir(), h = Math.hypot(d.x, d.z) || 1;
  net.send({ t: 'hit', to: targetPlayer.id, dmg, k: [+(d.x / h * 7).toFixed(2), +(d.z / h * 7).toFixed(2)] });
  wearOutHeld(1);
}
function netHit(m, r) {
  if (dead || activeSlot !== MP_SLOT) return;
  const from = r?.pos ?? player.pos;
  if (shieldBlocks(from, m.dmg)) return;
  damage(armoured(m.dmg), T`Beaten by ${m.name}`);
  player.kx += m.k?.[0] ?? 0; player.kz += m.k?.[1] ?? 0;
  if (player.onGround) player.vel.y = Math.max(player.vel.y, 4);
  if (dead) net.send({ t: 'slain', by: m.id });
}

function hitMob() {
  if (!targetMob) return;
  if (targetMob.mob.spec.hostile) {
    // fight a night creature: damage depends on what's in your hand
    const now = performance.now();
    if (now - lastSwing < (isSword(inventory.heldId()) ? (ITEMS[inventory.heldId()]?.quick ? 230 : 300) : 450) * (1 - skillPerk('melee', 'swing'))) return; // swords swing quicker ((R4) a gleam sword quicker still)
    lastSwing = now; parryAt = now;
    swingArm();
    const held = inventory.held(), m = targetMob.mob;
    const dmg = ((WEAPON_DAMAGE[inventory.heldId()] ?? ITEMS[inventory.heldId()]?.tool?.damage ?? 2) + (hasEnch(held, 'keen') ? 3 : 0)) * (1 + skillPerk('melee', 'meleeDmg'))
      * (m.spec.shadow ? ITEMS[inventory.heldId()]?.bane ?? 1 : 1); // ((R5) the Hushblade bites shadows twice as hard)
    if (hasEnch(held, 'flame') && !m.spec.burns) m.burning = 4;
    const wasDying = !!m.dying;
    giveDrops(mobs.hurt(m, tidalHit(m, dmg), player.pos)); // ((F6) a tidal hammer)
    if (mobs.blocked) { toast(T`It hides behind its slab: get round its side, or parry its swing`, 1500); wearOutHeld(1); return; }
    if (!wasDying) foughtSkill('melee', m, dmg);
    wearOutHeld(1);
    return;
  }
  // (v34) a sword or an axe butchers a pig or a chicken; nothing harms the other animals
  const heldTool = ITEMS[inventory.heldId()]?.tool?.type;
  if (targetMob.mob.spec.livestock && (heldTool === 'sword' || heldTool === 'axe')) {
    const now = performance.now();
    if (now - lastSwing < (heldTool === 'sword' ? 300 : 450)) return;
    lastSwing = now;
    const r = mobs.butcher(targetMob.mob, ITEMS[inventory.heldId()].tool.damage ?? 4, player.pos);
    if (r.why) { toast(r.why[0].toUpperCase() + r.why.slice(1), 1500); return; }
    if (r.drops.length) {
      if (skillPerk('farming', 'butcher')) r.drops.push([r.drops[0][0], 1]); // (Butcher)
      giveDrops(r.drops); achieve('butcher'); train('farming', 3);
    }
    wearOutHeld(1);
    return;
  }
  // (E6) a whistle or a treat, used on your own wolf, opens its training and orders
  if (targetMob.mob.kind === 'wolf' && targetMob.mob.tame && (inventory.heldId() === WHISTLE || inventory.heldId() === WOLF_TREAT)) {
    if (targetMob.mob.puppet) toast(T`That wolf answers to someone else`, 1500); else openWolfPanel(targetMob.mob);
    return;
  }
  const wasTame = targetMob.mob.tame;
  const r = mobs.interact(targetMob.mob, player.pos, inventory.heldId());
  if (!wasTame && targetMob.mob.tame) achieve('tame');
  if (r.trade && targetMob.mob.profession === 'innkeeper' && targetMob.mob.home) { openTavern(targetMob.mob.home.x, targetMob.mob.home.z, targetMob.mob); return; } // (v50 polish)
  if (r.trade) { openTrade(targetMob.mob); return; }
  if (r.ride) { mountMob(targetMob.mob); return; }
  for (const [id, n] of r.take) inventory.remove(id, n);
  for (const [id, n] of r.give) {
    if (inventory.add(id, n) > 0) toast(T`Inventory full: dropped at your feet`);
    else { toast(`+${n} ${itemName(id)}`, 1200); sound.pop(); }
  }
  if (r.give.some(([id]) => id === BK.STAR_MOTE) && r.take.some(([id]) => id === BK.GLASS_JAR)) achieve('starjar'); // (R6)
  if (r.said) toast(r.said);
}

// Raw sugar cane: a heart of health and half a point of food. Eating five or more in a day
// (they're counted from sunrise) gives you food poisoning.
function eatCane() {
  if (hunger > MAX_HUNGER - 1 && health >= MAX_HEALTH) { toast(T`You're not hungry`); return; }
  hunger = Math.min(MAX_HUNGER, hunger + 1);
  health = Math.min(MAX_HEALTH, health + 2);
  inventory.consumeHeld();
  sound.eat();
  caneToday++;
  if (caneToday >= 5) {
    poisoned = Math.max(poisoned, 20);
    toast(T`Too much raw sugar cane! You have food poisoning.`, 2500);
  } else {
    toast(T`Ate raw sugar cane (${caneToday} today${caneToday === 4 ? T`: any more and you'll feel sick` : ''})`, 1800);
  }
  renderHunger();
  renderHealth();
}

// (v35) A bandage heals 4 hearts and cures food poisoning.
function useBandage() {
  if (health >= MAX_HEALTH && !poisoned) { toast(T`You don't need a bandage`, 1500); return; }
  inventory.consumeHeld();
  health = Math.min(MAX_HEALTH, health + 8);
  poisoned = 0;
  sound.pop();
  toast(T`You bandage yourself up`, 1500);
  renderHealth();
}
function eat(id) {
  viewmodel.eat();
  if (ITEMS[id]?.drink === 'poison') {
    // drinking slime: you keep the bucket, and get food poisoning
    inventory.consumeHeld();
    inventory.add(BUCKET, 1);
    poisoned = 20;
    sound.gulp();
    toast(T`Yuck! You have food poisoning.`, 2500);
    renderHealth();
    return;
  }
  if (hunger > MAX_HUNGER - 1) { toast(T`You're not hungry`); return; } // (hunger drains constantly, so never exactly full)
  hunger = Math.min(MAX_HUNGER, hunger + foodValue(id) * (1 + skillPerk('cooking', 'filling')));
  inventory.consumeHeld();
  if (ITEMS[id]?.risky && Math.random() < ITEMS[id].risky) { poisoned = Math.max(poisoned, 15); toast(T`Ugh! That wasn't cooked: you have food poisoning.`, 2500); renderHealth(); } // (v34: raw chicken)
  if (foodValue(id) >= 6) {
    const was = effects.fed > 0;
    effects.fed = Math.max(effects.fed, foodValue(id) * 20); // a hearty meal keeps you going: the better the meal, the longer
    if (!was) toast(T`${ITEMS[id]?.bottle ? T`Drank` : T`Ate`} ${itemName(id).toLowerCase()}: you feel well fed`, 1600);
    achieve('eat');
  }
  const meal = ITEMS[id]?.meal;
  if (meal) {
    // a good meal does you good for a while
    effects[meal[0]] = Math.max(effects[meal[0]], meal[1]);
    if (meal[0] === 'heal') { poisoned = 0; renderHealth(); }
    if (meal[0] === 'warm') ailments.chill = 0;
    if (meal[0] === 'cool') ailments.heat = 0;
    toast(T`${itemName(id)}: you ${ITEMS[id].about}`, 1800);
  }
  if (ITEMS[id]?.bottle && inventory.add(GLASS_BOTTLE, 1)) toast(T`Inventory full: dropped at your feet`);
  if (ITEMS[id]?.honey) { inventory.add(GLASS_BOTTLE, 1); health = Math.min(MAX_HEALTH, health + 2); renderHealth(); }
  if (id === PUFFERFISH) { poisoned = Math.max(poisoned, 15); toast(T`Ugh! The pufferfish was poisonous.`, 2500); renderHealth(); }
  sound.eat();
  toast(`${ITEMS[id]?.bottle ? T`Drank` : T`Ate`} ${itemName(id).toLowerCase()}`, 1000);
  renderHunger();
}

// Is there water beside (not above or below) this block?
const waterBeside = (x, y, z) => world.isWater(x + 1, y, z) || world.isWater(x - 1, y, z) ||
  world.isWater(x, y, z + 1) || world.isWater(x, y, z - 1);

// ---------- furniture ----------

// Which of the four facings points from the block at (bx, bz) toward the player.
function facingTowardPlayer(bx, bz) {
  const vx = player.pos.x - (bx + 0.5), vz = player.pos.z - (bz + 0.5);
  if (Math.abs(vz) >= Math.abs(vx)) return vz > 0 ? 0 : 2;
  return vx < 0 ? 1 : 3;
}

// The other half of a two-block bed: the foot is one block from the head in the bed's facing direction.
function bedPartner(x, y, z) {
  const d = BLOCKS[world.get(x, y, z)];
  const [dx, dz] = FACING_DIRS[d.facing];
  return d.foot ? [x - dx, y, z - dz] : [x + dx, y, z + dz];
}

const bedPartnerOr = (x, y, z, id) => (isBed(id) ? bedPartner(x, y, z) : [x, y, z]);
function toggleDoor(x, y, z, force = false) {
  const d = BLOCKS[world.get(x, y, z)];
  const by = d.upper ? y - 1 : y; // the bottom half
  if (!force && !d.open && (player.overlapsBlock(x, by, z) || player.overlapsBlock(x, by + 1, z))) return; // don't shut it on yourself
  world.setBlock(x, by, z, doorId(d.facing, !d.open, false, d.doorBase));
  if (isDoor(world.get(x, by + 1, z))) world.setBlock(x, by + 1, z, doorId(d.facing, !d.open, true, d.doorBase));
  sound.door(!d.open);
}

function toggleCurtain(x, y, z) {
  const d = BLOCKS[world.get(x, y, z)];
  world.setBlock(x, y, z, CURTAIN + d.axis + (d.open ? 0 : 2));
  sound.swish();
}

// Fence gates and trapdoors swing open and shut when tapped (or switched: see signals).
function toggleHatch(x, y, z, open) {
  const d = BLOCKS[world.get(x, y, z)];
  const want = open ?? !d.open;
  if (want === d.open) return;
  const base = d.gate ? FENCE_GATE + d.axis : TRAPDOOR + d.facing;
  world.setBlock(x, y, z, base + (want ? (d.gate ? 2 : 4) : 0));
  sound.door(want);
}

const isCarpet = (id) => id === CARPET || (id > DYED_CARPET && id <= DYED_CARPET + 9);
// Tap a block holding a dye to colour it: wool, carpet, glass and planks (plain or already coloured),
// or the writing on a sign. Returns true if it took the dye.
function dyeBlock(x, y, z, c) {
  const id = world.get(x, y, z), def = BLOCKS[id];
  let to = 0;
  if (isSign(id)) {
    signs.setColor(x, y, z, c);
    inventory.consumeHeld();
    sound.pop();
    toast(T`The writing is ${COLORS[c].name.toLowerCase()} now`, 1500);
    return true;
  }
  if (id === WOOL || (id > DYED_WOOL && id <= DYED_WOOL + 9)) to = dyedWool(c);
  else if (isCarpet(id)) to = dyedCarpet(c);
  else if (id === GLASS || (id >= STAINED_GLASS && id < STAINED_GLASS + 10)) to = STAINED_GLASS + c;
  else if (id === PLANKS || (id >= PAINTED_PLANKS && id < PAINTED_PLANKS + 10)) to = PAINTED_PLANKS + c;
  if (!to || to === id) return false;
  world.setBlock(x, y, z, to);
  inventory.consumeHeld();
  sound.place(def.sound);
  return true;
}

const lampKey = (x, y, z) => `${x},${y},${z}`;
function lampDaysLeft(x, y, z) {
  const fuel = BLOCKS[world.get(x, y, z)].fuel;
  if (!fuel) return 0;
  return fuel - 1 + (lamps.get(lampKey(x, y, z)) ?? DAY_LENGTH) / DAY_LENGTH;
}

// Tap a lamp holding slime fuel to pour a unit in (the bucket stays with you); otherwise see how much is left.
function useLamp(x, y, z, held) {
  const fuel = BLOCKS[world.get(x, y, z)].fuel;
  if (held?.id === SLIME_FUEL) {
    if (fuel >= MAX_LAMP_FUEL) { toast(T`This lamp is already full`); return; }
    world.setBlock(x, y, z, BLOCKS[world.get(x, y, z)].lampBase + fuel + 1);
    if (!fuel) lamps.set(lampKey(x, y, z), DAY_LENGTH);
    inventory.consumeHeld();
    inventory.add(BUCKET, 1);
    sound.pour();
    toast(T`Lamp fuel: ${fuel + 1} of ${MAX_LAMP_FUEL}`, 1500);
    return;
  }
  if (!fuel) toast(T`This lamp is empty. Tap it holding slime fuel to fill it.`, 2500);
  else toast(T`Lamp fuel: ${fuel} of ${MAX_LAMP_FUEL} (about ${lampDaysLeft(x, y, z).toFixed(1)} days left)`, 2500);
}

// Lamps burn one unit of fuel per in-game day, but only while their part of the world is loaded.
function tickLamps(dt) {
  for (const [key, secs] of lamps) {
    const [x, y, z] = key.split(',').map(Number);
    if (!world.chunkAt(x, z)) continue;
    const id = world.get(x, y, z);
    if (!isLamp(id) || !BLOCKS[id].fuel) { lamps.delete(key); continue; }
    let left = secs - dt, fuel = BLOCKS[id].fuel;
    while (left <= 0 && fuel > 0) { fuel--; left += DAY_LENGTH; }
    if (fuel !== BLOCKS[id].fuel) world.setBlock(x, y, z, BLOCKS[id].lampBase + fuel);
    if (fuel > 0) lamps.set(key, left); else lamps.delete(key);
  }
}

// Sleep from evening until sunrise (and remember this bed as where you respawn).
const canSleepNow = () => sky.time > 0.46 || weather.raining;
function useBed(x, y, z) {
  if (inHush(x)) { toast(T`There's no night in the Hush to sleep through, and no rest: a bed here does nothing`, 3000); return; } // (R3)
  bedSpawn = { x, y, z };
  if (!canSleepNow()) { toast(T`Respawn point set. You can only sleep in the evening, at night or through a storm.`, 2500); return; }
  const lurking = mobs.mobs.some((m) => m.spec.hostile && !m.dying &&
    Math.hypot(m.pos.x - player.pos.x, m.pos.z - player.pos.z) < 12 && Math.abs(m.pos.y - player.pos.y) < 6);
  if (lurking) { toast(T`You can't sleep now: something is lurking nearby`, 2500); return; }
  bedDown();
}
// Lie down (in a bed, or a tavern's room) and sleep. Playing together, the night passes when everyone's in bed (v39).
function bedDown() {
  if (mpOn() && net.remotes.size) {
    inBed = { x: player.pos.x, z: player.pos.z };
    net.send({ t: 'bed', on: true });
    toast(T`You lie down. The night passes when everyone is in bed (move to get up).`, 3000);
    return;
  }
  goToSleep();
}
function goToSleep() {
  if (sky.time <= 0.46) { napThroughStorm(); return; }
  if (weather.raining) weather.set(false); // the storm blows over in the night
  sleepUntilMorning();
}
// v39: lying in bed waiting for the others. Getting up (moving away) or the evening passing tells the server.
let inBed = null, sleptAt = 0;
function netBeds(n, of, go) {
  if (go) {
    if (!inBed) return;
    inBed = null; sleptAt = performance.now();
    goToSleep();
    return;
  }
  if (inBed && n < of) toast(T`In bed: ${n} of ${of} sleeping`, 1800);
  else if (!inBed && n > 0) addChat(null, T`${n} of ${of} in bed: sleep to pass the night`);
}
function tickBed() {
  if (!inBed) return;
  if (!net.live || Math.hypot(player.pos.x - inBed.x, player.pos.z - inBed.z) > 1.5 || !canSleepNow()) {
    inBed = null;
    if (net.live) net.send({ t: 'bed', on: false });
    toast(T`You get up`, 1200);
  }
}
// Sleeping through a storm in the daytime: you nap a few hours and wake to clear skies.
async function napThroughStorm() {
  paused = true;
  controls.reset();
  $('sleep').classList.add('show');
  await new Promise((r) => setTimeout(r, 1000));
  const skip = Math.min(0.12, 0.46 - sky.time);
  sky.time += skip;
  weather.set(false);
  if (net.isHost) sendClock('slept');
  const secs = skip * DAY_LENGTH;
  skillQuiet = true;
  try { stations.tick(secs, world, setStationLit, powerAt, boostAt, crafterRecipe); } finally { skillQuiet = false; }
  apiculture.tick(secs, stations, world, beeEnv);
  tickLamps(secs);
  for (let i = 0, n = Math.max(1, Math.ceil(secs / 60)); i < n; i++) world.tickPlants(secs / n);
  hunger = Math.max(0, hunger - 1);
  renderHunger();
  await new Promise((r) => setTimeout(r, 300));
  $('sleep').classList.remove('show');
  sound.wake();
  toast(T`You nap until the storm blows over`, 2500);
  paused = false;
}
async function sleepUntilMorning() {
  paused = true;
  controls.reset();
  $('sleep').classList.add('show');
  await new Promise((r) => setTimeout(r, 1300));
  const skipped = (1 - sky.time) * DAY_LENGTH; // seconds of night slept through
  const together = mpOn() && !net.isHost; // (playing together, the host's game moves the clock on for everyone)
  if (!together) { sky.time = 0.001; day++; }
  caneToday = 0;
  if (net.isHost) sendClock('slept');
  skillQuiet = true;
  try { stations.tick(skipped, world, setStationLit, powerAt, boostAt, crafterRecipe); } finally { skillQuiet = false; }
  apiculture.tick(skipped, stations, world, nightEnv); // (night bees work while you sleep)
  tickLamps(skipped);
  const steps = Math.max(1, Math.ceil(skipped / 60)); // (a minute at a time, so plants grow as they would have)
  for (let i = 0; i < steps; i++) world.tickPlants(skipped / steps);
  hunger = Math.max(0, hunger - 3); // a night's sleep makes you a bit peckish
  achieve('sleep');
  renderHunger();
  saveGame();
  await new Promise((r) => setTimeout(r, 400));
  $('sleep').classList.remove('show');
  sound.wake();
  toast(together ? T`Good morning!` : T`Good morning! Day ${day}`, 2500);
  paused = false;
}

// A tool a recipe needs but doesn't use up (the mortar and pestle) wears by one each time: the most worn one
// you carry, so a spare stays fresh. If the one in your hand breaks, the next moves in.
function wearTool(id) {
  if (creative || !settings.wear || !maxWear(id)) return;
  let best = -1;
  inventory.slots.forEach((s, i) => { if (s?.id === id && (best < 0 || (s.wear ?? 0) > (inventory.slots[best].wear ?? 0))) best = i; });
  if (best < 0) return;
  const s = inventory.slots[best];
  s.wear = (s.wear ?? 0) + 1;
  if (s.wear >= maxWear(id)) {
    inventory.slots[best] = null;
    sound.breakBlock('stone');
    toast(T`Your ${itemName(id).toLowerCase()} broke!`, 2000);
    if (best === inventory.selected) inventory.refill(id);
  }
  inventory.onChange();
}

// ---------- wear and repair ----------
// Tools, weapons, armour and shields wear a little with each use and break when worn out (unless wear
// is turned off in the menu). An anvil puts them right with a piece of what they're made of.
function wearOutHeld(n) {
  const s = inventory.held();
  if (creative || !settings.wear || !s || !maxWear(s.id)) return;
  if (hasEnch(s, 'sturdy') && Math.random() < 0.5) return;
  if (Math.random() < skillPerk('forging', 'wear')) return; // (Well Made)
  s.wear = (s.wear ?? 0) + n;
  if (s.wear >= maxWear(s.id)) {
    inventory.slots[inventory.selected] = null;
    sound.breakBlock('stone');
    toast(T`Your ${itemName(s.id).toLowerCase()} broke!${inventory.refill(s.id) ? T` You take out another.` : ''}`, 2000);
  }
  inventory.onChange();
}
function wearArmour(k = -1, n = 1) {
  if (!settings.wear) return;
  for (let i = 0; i < 5; i++) {
    if (!armour[i] || !maxWear(armour[i]) || (k >= 0 ? i !== k : i === 4)) continue; // (a jetpack doesn't wear)
    if (armourEnch[i]?.includes('sturdy') && Math.random() < 0.5) continue;
    armourWear[i] += n;
    if (armourWear[i] >= maxWear(armour[i])) {
      toast(T`Your ${itemName(armour[i]).toLowerCase()} fell apart!`, 2000);
      sound.breakBlock('stone');
      armour[i] = null; armourWear[i] = 0; armourEnch[i] = null;
    }
  }
}
// A shield stops a hit (or a thorn) coming from in front of you; it wears by how hard the hit was.
function shieldBlocks(from, amount) {
  if (!armour[4] || !from) return false;
  const look = player.lookDir();
  const dx = from.x - player.pos.x, dz = from.z - player.pos.z, len = Math.hypot(dx, dz) || 1;
  const lookLen = Math.hypot(look.x, look.z) || 1;
  if ((dx * look.x + dz * look.z) / (len * lookLen) < 0.35) return false; // from the side or behind
  wearArmour(4, Math.max(1, Math.ceil(amount)));
  sound.place('stone');
  toast(T`Blocked!`, 600);
  return true;
}
// ---------- battery-powered things ----------
// A portable lamp, jackhammer or jetpack uses its own charge first, then tops itself up from a battery you're
// carrying (as much as it'll take), so spare batteries keep them going.
const JACK_DUST = 0.15; // the chance the jackhammer shakes a dust off an ore too
let chargeShown = 0; // seconds until the slots' charge bars are redrawn
function topUp(s) {
  for (const b of inventory.slots) {
    if (!s.wear) break;
    if (!b || b === s || b.id !== BATTERY || !chargeLeft(b)) continue;
    const k = Math.min(chargeLeft(b), s.wear);
    b.wear = (b.wear ?? 0) + k; s.wear -= k;
    if (s.wear <= 1e-9) delete s.wear;
    inventory.onChange();
  }
}
// Has it (or a battery you carry) any charge?
const hasCharge = (s) => creative || chargeLeft(s) > 1e-9 || inventory.slots.some((b) => b && b !== s && b.id === BATTERY && chargeLeft(b) > 1e-9);
// Use n charge from it; false if there isn't that much.
function drawCharge(s, n) {
  if (creative) return true;
  if (chargeLeft(s) < n) topUp(s);
  if (chargeLeft(s) < n) { if (s.wear !== chargeCap(s.id)) { s.wear = chargeCap(s.id); inventory.onChange(); } return false; }
  s.wear = (s.wear ?? 0) + n;
  return true;
}
// What's in hand, as far as digging goes: a flat jackhammer is no better than your bare hands.
function toolHeld() {
  const s = inventory.held();
  return s && chargeCap(s.id) && !hasCharge(s) ? 0 : s?.id ?? 0;
}
let nightSight = false; // wearing night-vision goggles with charge
const MAGNET_REACH = 8; // blocks a magnet ring pulls things from
function switchMagnet(s) {
  if (!s.on && !hasCharge(s)) { toast(T`The magnet ring is flat: charge it in a battery charger`, 2000); return; }
  s.on = !s.on;
  sound.click();
  toast(s.on ? T`Magnet ring on: it pulls loose things to you` : T`Magnet ring off`, 1500);
  inventory.onChange();
}

// Teleport pads: stand on a charged one for a moment and you're sent to its partner (and not straight back
// until you step off).
const PAD_WAIT = 0.8;
let padTime = 0, padArrived = '', padWarned = '';
function tickPads(dt) {
  const x = Math.floor(player.pos.x), y = Math.floor(player.pos.y + 0.01), z = Math.floor(player.pos.z), k = `${x},${y},${z}`;
  if (!BLOCKS[world.get(x, y, z)]?.pad || !player.onGround || riding || ridingMob || boarded) { padTime = 0; padArrived = ''; padWarned = ''; return; }
  if (k === padArrived) return;
  if ((padTime += dt) < PAD_WAIT) return;
  const to = machines.padPartner(x, y, z);
  const warn = (msg) => { if (padWarned !== k) { padWarned = k; toast(msg, 2500); } };
  if (!to) { warn(T`This teleport pad isn't paired: put down another one`); return; }
  const [px, py, pz] = to;
  if (!world.chunkAt(px, pz, py) || !BLOCKS[world.get(px, py, pz)]?.pad) { warn(T`The other pad is too far away (its part of the world isn't loaded)`); return; }
  if (world.isSolid(px, py + 1, pz) || world.isSolid(px, py + 2, pz)) { warn(T`There's no room to stand on the other pad`); return; }
  if (!electric.drawPad(x, y, z, PAD_PLAYER)) { warn(T`The pad needs charging: ${Math.round(electric.padCharge(x, y, z) * 100)}%`); return; }
  player.pos.set(px + 0.5, py + 0.13, pz + 0.5);
  player.vel.set(0, 0, 0);
  fallTop = null;
  padArrived = `${px},${py},${pz}`; padTime = 0;
  sound.ding();
  toast(T`Whoosh!`, 1000);
}

// A low hum from the machines turning and the electricity flowing near you.
let humTimer = 0;
function tickHum(dt) {
  if ((humTimer -= dt) > 0) return;
  humTimer = 0.5;
  const p = player.pos, R = 14;
  const near = (n) => Math.abs(n.x + 0.5 - p.x) < R && Math.abs(n.y + 0.5 - p.y) < R && Math.abs(n.z + 0.5 - p.z) < R;
  let mech = 0, elec = 0;
  for (const n of kinetics.nodes.values()) if (n.speed && near(n)) mech += n.part === 'machine' ? 1 : 0.3;
  for (const n of electric.nodes.values()) {
    if (!near(n)) continue;
    if (n.role === 'gen' && n.made > 0) elec += 1;
    else if (n.role === 'use' && n.want && electric.nets[n.net]?.share > 0) elec += 1;
  }
  sound.hum(paused || dead ? 0 : Math.min(1, mech / 8), paused || dead ? 0 : Math.min(1, elec / 6));
}

// v38: each working machine near you makes its own sound now and then (a saw rasps, a cauldron bubbles, an
// auto-crafter clacks), and items whoosh along logistics pipes.
const machineNext = new Map();
let machineTimer = 0, pipeNext = 0;
function tickMachineSounds(dt) {
  if ((machineTimer -= dt) > 0 || paused || dead) return;
  machineTimer = 0.25;
  const p = player.pos, R = 12, now = performance.now() / 1000;
  const heard = [];
  for (const [k, st] of stations.map) {
    const [x, y, z] = k.split(',').map(Number);
    const d = Math.hypot(x + 0.5 - p.x, y + 0.5 - p.y, z + 0.5 - p.z);
    if (d > R) continue;
    const K = STATION_KINDS[st.kind];
    if (!K || !(st.progress > 0)) continue;
    const working = K.powered ? (K.passive || st.speed > 0) : K.crafter || st.cooking || K.nofuel;
    if (working) heard.push([k, st.kind, d]);
  }
  heard.sort((a, b) => a[2] - b[2]);
  for (const [k, kind, d] of heard.slice(0, 4)) {
    if ((machineNext.get(k) ?? 0) > now) continue;
    machineNext.set(k, now + 0.8 + Math.random() * 1.4);
    sound.machine(kind, (1 - d / R) ** 1.5);
  }
  if (machineNext.size > 200) for (const [k, t] of machineNext) if (t < now) machineNext.delete(k);
  if (now > pipeNext) {
    let best = R;
    for (const t of logistics.transits) {
      const a = t.path?.[t.j ?? 0];
      if (a) best = Math.min(best, Math.hypot(a[0] + 0.5 - p.x, a[1] + 0.5 - p.y, a[2] + 0.5 - p.z));
    }
    if (best < R) { sound.pipe((1 - best / R) ** 1.5); pipeNext = now + 0.5 + Math.random() * 0.8; }
  }
}

// v38: the water surface (y) at or just around (x, y, z), or null if there's no water there.
function waterSurfaceAt(x, y, z) {
  const fx = Math.floor(x), fz = Math.floor(z), by = Math.floor(y);
  for (const dy of [0, -1, 1]) {
    let wy = by + dy;
    if (!world.isWater(fx, wy, fz)) continue;
    for (let i = 0; i < 6 && world.isWater(fx, wy + 1, fz); i++) wy++;
    return wy + 0.875;
  }
  return null;
}
// v38: rings on the water around anything swimming or floating near you, wakes behind boats, and now and
// then a duck has a splash about.
const rippleTimers = new WeakMap();
function tickRipples(dt) {
  if (paused) return;
  const p = player.pos, R = 40;
  const due = (o, every) => {
    const t = (rippleTimers.get(o) ?? Math.random() * every) - dt;
    if (t > 0) { rippleTimers.set(o, t); return false; }
    rippleTimers.set(o, every * (0.8 + Math.random() * 0.4));
    return true;
  };
  for (const m of mobs.mobs) {
    if (!m.inWater || m.dead || Math.abs(m.pos.x - p.x) > R || Math.abs(m.pos.z - p.z) > R) continue;
    const sy = waterSurfaceAt(m.pos.x, m.pos.y + 0.3, m.pos.z);
    if (sy === null) continue;
    const speed = Math.hypot(m.vel.x, m.vel.z), small = m.kind === 'duck' || m.kind === 'newt';
    const size = small ? 0.55 : 1.1;
    if (due(m, speed > 0.3 ? 0.35 : 1.8)) {
      ripples.ring(m.pos.x, sy, m.pos.z, size * (speed > 0.3 ? 1 : 0.7), speed > 0.3 ? 0.7 : 0.4, speed > 0.3 ? 1.4 : 2);
      // a little V behind a duck paddling along
      if (speed > 0.3) { const a = Math.atan2(m.vel.x, m.vel.z); ripples.ring(m.pos.x - Math.sin(a) * 0.3, sy, m.pos.z - Math.cos(a) * 0.3, size * 0.8, 0.5, 1.2, 1.8, a); }
    }
    if (m.kind === 'duck' && Math.random() < dt / 14) {
      ripples.splash(m.pos.x, sy, m.pos.z, 12, 0.55);
      if (Math.hypot(m.pos.x - p.x, m.pos.z - p.z) < 14) sound.splash(false);
    }
  }
  for (const v of vehicles.list) {
    if (v.kind !== 'boat' || Math.abs(v.pos.x - p.x) > R || Math.abs(v.pos.z - p.z) > R) continue;
    const sy = waterSurfaceAt(v.pos.x, v.pos.y, v.pos.z);
    if (sy === null) continue;
    const sp = Math.abs(v.speed ?? 0);
    if (sp > 0.6) {
      if (!due(v, Math.max(0.07, 0.3 - sp * 0.03))) continue;
      const fx = -Math.sin(v.yaw), fz = -Math.cos(v.yaw), sx = -fz, sz = fx, back = Math.sign(v.speed || 1);
      for (const side of [-1, 1]) {
        ripples.ring(v.pos.x - fx * 0.9 * back + sx * 0.45 * side, sy, v.pos.z - fz * 0.9 * back + sz * 0.45 * side, 0.7 + sp * 0.05, Math.min(0.9, 0.4 + sp * 0.06), 1.8, 1.6, v.yaw);
      }
      if (sp > 4 && Math.random() < 0.4) ripples.splash(v.pos.x + fx * 1.0 * back, sy, v.pos.z + fz * 1.0 * back, 3, 0.4);
    } else if (due(v, 2.2)) ripples.ring(v.pos.x, sy, v.pos.z, 1.3, 0.35, 2.2);
  }
  if (player.inWater && !boarded && !dead) {
    const sy = waterSurfaceAt(p.x, p.y + 0.5, p.z);
    if (sy !== null && sy - p.y < 1.9 && sy - p.y > 0) {
      const speed = Math.hypot(player.vel.x, player.vel.z);
      if (due(player, speed > 0.5 ? 0.3 : 1.5)) ripples.ring(p.x, sy, p.z, speed > 0.5 ? 1 : 0.8, speed > 0.5 ? 0.7 : 0.45, 1.6);
    }
  }
  ripples.update(dt, camera.position);
}

// A wireless charger tops up what you carry (things in your inventory first, then what you're wearing) while
// you're within WIRELESS_REACH of it. Returns whether anything needed charge; with amount 0 it only looks.
function wirelessCharge(n, amount) {
  if (dead || Math.hypot(player.pos.x - n.x - 0.5, player.pos.y + 0.9 - n.y - 0.5, player.pos.z - n.z - 0.5) > WIRELESS_REACH) return false;
  for (const s of inventory.slots) {
    if (!s || !chargeCap(s.id) || !(s.wear > 0)) continue;
    if (amount > 0) { s.wear = Math.max(0, s.wear - amount); if (s.wear <= 1e-9) { delete s.wear; inventory.onChange(); } else if ((chargeShown -= 1 / 60) <= 0) { chargeShown = 1; inventory.onChange(); } }
    return true;
  }
  for (let i = 0; i < armour.length; i++) {
    if (!armour[i] || !chargeCap(armour[i]) || !(armourWear[i] > 0)) continue;
    if (amount > 0) armourWear[i] = Math.max(0, armourWear[i] - amount);
    return true;
  }
  return false;
}

// Lifts: stand on one and jump to ride up to the next lift above in the same column (or sneak to go down to
// the next one below), while it has power. You pass up or down through anything between.
const LIFT_SPEED = 9;
let lift = null; // { from: "x,y,z", x, z, toY }
let liftWarned = '';
function tickLift(dt) {
  if (lift) {
    const goal = lift.toY + 1, dy = goal - player.pos.y, step = LIFT_SPEED * dt;
    player.pos.x += (lift.x + 0.5 - player.pos.x) * Math.min(1, dt * 8);
    player.pos.z += (lift.z + 0.5 - player.pos.z) * Math.min(1, dt * 8);
    player.vel.set(0, 0, 0);
    fallTop = null;
    if (Math.abs(dy) <= step) { player.pos.y = goal; player.onGround = true; lift = null; sound.ding(); electric.timer = 0; }
    else player.pos.y += Math.sign(dy) * step;
    return true;
  }
  const dir = controls.jump ? 1 : controls.down ? -1 : 0;
  if (!dir) { liftWarned = ''; return false; }
  if (!player.onGround || riding || ridingMob || boarded || player.flying) return false;
  const x = Math.floor(player.pos.x), y = Math.floor(player.pos.y - 0.05), z = Math.floor(player.pos.z), k = `${x},${y},${z}`;
  if (!BLOCKS[world.get(x, y, z)]?.lift) return false;
  const warn = (msg) => { if (liftWarned !== k + dir) { liftWarned = k + dir; toast(msg, 2200); } };
  let to = null;
  for (let ty = y + dir; Math.abs(ty - y) <= LIFT_REACH && ty >= world.minY && ty < H - 2; ty += dir) {
    if (BLOCKS[world.get(x, ty, z)]?.lift && !world.isSolid(x, ty + 1, z) && !world.isSolid(x, ty + 2, z)) { to = ty; break; }
  }
  if (to === null) { warn(dir > 0 ? T`There's no lift above this one to go up to` : T`There's no lift below this one to go down to`); return dir < 0; }
  if (!(electric.speedAt(x, y, z) > 0)) { warn(T`The lift has no power. ${electric.statusAt(x, y, z)}`); return dir < 0; }
  lift = { from: k, x, z, toY: to };
  electric.timer = 0;
  sound.click();
  return true;
}

// The grappling hook: tap to throw it at what you're looking at (up to GRAPPLE_REACH away); it catches on the
// first solid block and pulls you there, and you hang on it. Jump to climb up off it (onto a ledge), sneak
// (or tap again) to let go.
const GRAPPLE_REACH = 24, GRAPPLE_SPEED = 15;
let grapple = null; // { x, y, z, t, stuck, hang, line }
function throwGrapple() {
  const eye = player.eye, d = player.lookDir();
  let hit = null;
  for (let t = 0.6; t <= GRAPPLE_REACH; t += 0.1) {
    const x = eye.x + d.x * t, y = eye.y + d.y * t, z = eye.z + d.z * t;
    if (world.isSolid(Math.floor(x), Math.floor(y), Math.floor(z))) { hit = { x: eye.x + d.x * (t - 0.3), y: eye.y + d.y * (t - 0.3), z: eye.z + d.z * (t - 0.3), cell: [Math.floor(x), Math.floor(y), Math.floor(z)] }; break; }
  }
  if (!hit) { toast(T`The hook found nothing to catch on`, 1200); sound.click(); return; }
  releaseGrapple();
  const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
  const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0xd8c8a0 }));
  line.frustumCulled = false;
  scene.add(line);
  grapple = { ...hit, t: 0, stuck: 0, line };
  sound.bow?.(0.6);
  wearOutHeld(1);
}
function releaseGrapple() {
  if (!grapple) return;
  scene.remove(grapple.line); grapple.line.geometry.dispose(); grapple.line.material.dispose();
  grapple = null;
}
function tickGrapple(dt) {
  if (!grapple) return false;
  const g = grapple;
  g.t += dt;
  const to = new THREE.Vector3(g.x - player.pos.x, g.y - (player.pos.y + 0.9), g.z - player.pos.z), dist = to.length();
  if (g.vault) {
    // climbing up onto the ledge: up first, then across onto it
    const v = g.vault;
    v.t = Math.min(1, v.t + dt / 0.45);
    const up = Math.min(1, v.t * 2), across = Math.max(0, v.t * 2 - 1);
    player.pos.set(v.from.x + (v.to.x - v.from.x) * across, v.from.y + (v.to.y - v.from.y) * up, v.from.z + (v.to.z - v.from.z) * across);
    player.vel.set(0, 0, 0);
    fallTop = null;
    if (v.t >= 1) { player.onGround = true; releaseGrapple(); }
    return true;
  }
  if (controls.down || riding || ridingMob || boarded || zipping || dead || (!g.hang && g.t > 3)) { releaseGrapple(); return false; }
  if (g.hang && controls.jump && g.t > 0.3) {
    // climb up off the rope: onto the top of the block it's caught on if there's room there, or a hop
    const [cx, cy, cz] = g.cell;
    let ty = cy;
    while (ty < cy + 3 && world.isSolid(cx, ty, cz)) ty++;
    if (!world.isSolid(cx, ty, cz) && !world.isSolid(cx, ty + 1, cz) && ty - player.pos.y <= 3.2) {
      g.vault = { from: player.pos.clone(), to: new THREE.Vector3(cx + 0.5, ty, cz + 0.5), t: 0 };
      return true;
    }
    player.vel.y = 7.5;
    releaseGrapple();
    return false;
  }
  if (dist < 1.2 || g.stuck > 0.2) g.hang = true;
  if (g.hang) player.vel.set(0, 0, 0);
  else {
    const moved = player.pulled(dt, to.multiplyScalar(GRAPPLE_SPEED / dist));
    g.stuck = moved < GRAPPLE_SPEED * dt * 0.2 ? g.stuck + dt : 0;
  }
  fallTop = null;
  const pos = g.line.geometry.attributes.position;
  pos.setXYZ(0, player.pos.x, player.pos.y + 1.1, player.pos.z); pos.setXYZ(1, g.x, g.y, g.z); pos.needsUpdate = true;
  return true;
}

// A reactor that got too hot: it blows up (a much bigger blast than a blasting charge) and leaves its molten
// core behind as lava.
function meltdown(x, y, z) {
  stations.map.delete(`${x},${y},${z}`);
  if (openStationAt && openStationAt.x === x && openStationAt.y === y && openStationAt.z === z && !openStationAt.cart) closeStation();
  explode(x, y, z, 5.5, T`You were too close to a reactor when it melted down.`);
  world.setBlock(x, y, z, LAVA);
  for (let i = 0; i < 8; i++) {
    const lx = x + Math.round((Math.random() - 0.5) * 6), lz = z + Math.round((Math.random() - 0.5) * 6);
    for (let ly = y + 1; ly > y - 6; ly--) if (world.get(lx, ly, lz) === AIR && world.isSolid(lx, ly - 1, lz)) { world.setBlock(lx, ly, lz, LAVA); break; }
  }
  if (Math.hypot(x - player.pos.x, z - player.pos.z) < 80) toast(T`A reactor has melted down!`, 4000);
}

// The spanner: tap a machine to turn it round (the next way it can face, or its axle onto the next axis);
// hold on one to take it up with whatever's inside it.
const SPANNER_TIME = 0.4;
const spannerable = (d) => !!d && !d.spawner && !d.rail && !d.liquid && !(d.switch && !d.sensor && !d.logic) &&
  !!(d.station || d.machine || d.kinetic || d.hopper || d.belt || d.farm || d.electric || d.sensor || d.ejector || d.quarry || d.counter || d.engine || d.tank || d.logic || d.elevator || d.harvester || d.pad);
function spannerTurn(x, y, z) {
  const id = world.get(x, y, z), d = BLOCKS[id];
  if (!spannerable(d)) return false;
  const root = d.variantOf || id;
  let next = 0;
  for (let i = root; i < root + 48 && !next; i++) {
    const e = BLOCKS[i];
    if (!e || (i !== root && e.variantOf !== root) || e.name !== d.name) continue;
    if (e.facing === (d.facing + 1) % 4 && e.on === d.on && e.lit === d.lit && e.down === d.down && e.open === d.open && e.water === d.water) next = i;
  }
  if (!next && d.kinetic && d.kinetic.axis >= 0) {
    for (let a = 1; a < 3 && !next; a++) {
      const k = kineticId(d.kinetic.part, d.kinetic.mat, (d.kinetic.axis + a) % 3);
      if (BLOCKS[k]?.kinetic && k !== id) next = k;
    }
  }
  if (!next) { toast(T`The ${d.name.toLowerCase()} only goes one way round`, 1500); return true; }
  world.setBlock(x, y, z, next);
  logic.near(world, x, y, z);
  signalChanged(x, y, z);
  sound.place('stone');
  return true;
}
let spannerPack = -1; // while a machine is being taken up with the spanner: the pack its contents went in (0: none)
function spannerTake(x, y, z) {
  const id = world.get(x, y, z), k = `${x},${y},${z}`, kind = stationKind(id);
  let content = null;
  const st = kind && stations.map.get(k);
  if (st && ([...st.inputs, st.fuel, st.out, ...(st.side ?? [])].some(Boolean) || upgradeStacks(st).length)) {
    content = { kind, inputs: [...st.inputs, ...(st.side ?? [])].map((s) => (s ? { ...s } : null)), fuel: st.fuel && { ...st.fuel }, out: st.out && { ...st.out }, ...(st.up ? { up: { ...st.up } } : {}) };
    st.inputs.fill(null); st.fuel = null; st.out = null; st.side?.fill(null); delete st.up;
  }
  const charge = electric.store.get(k);
  if (charge > 0) { (content ??= {}).charge = charge; electric.store.delete(k); }
  if (openStationAt && !openStationAt.cart && openStationAt.x === x && openStationAt.y === y && openStationAt.z === z) closeStation();
  spannerPack = content ? newPack(content) : 0;
  try { breakBlock(x, y, z); } finally { spannerPack = -1; }
}
// Put back what was inside a machine taken up with the spanner, now it's been set down at (x, y, z).
function unpack(x, y, z, pid) {
  const c = packs.get(pid);
  packs.delete(pid);
  if (!c) return;
  const spill = [];
  if (c.kind) {
    const kind = stationKind(world.get(x, y, z));
    if (kind) {
      const st = stations.get(x, y, z, kind);
      c.inputs.forEach((s, i) => { if (!s) return; if (i < st.inputs.length && !st.inputs[i]) st.inputs[i] = s; else spill.push(s); });
      if (c.fuel) { if (!st.fuel) st.fuel = c.fuel; else spill.push(c.fuel); }
      if (c.out) { if (!st.out) st.out = c.out; else spill.push(c.out); }
      if (c.up) st.up = { ...c.up };
    } else spill.push(...c.inputs.filter(Boolean), c.fuel, c.out, ...upgradeStacks(c));
  }
  if (c.charge > 0) electric.store.set(`${x},${y},${z}`, c.charge);
  loose.spill(spill.filter(Boolean), x, y, z);
}

// Open a backpack in hand: like a chest you carry about.
// ---------- the journal ----------
// A book to write in: what's written is kept with the journal itself (in packs, like a backpack's contents).
let journalOpen = null;
function openJournal(s) {
  if (!(s.pack > 0) || !packs.has(s.pack)) { s.pack = newPack({ note: '' }); inventory.onChange(); }
  journalOpen = s;
  paused = true;
  controls.reset();
  document.exitPointerLock?.();
  $('journal-text').value = packs.get(s.pack).note ?? '';
  $('journal').classList.remove('hidden');
  setTimeout(() => $('journal-text').focus(), 50);
}
function closeJournal() {
  if (!journalOpen) return;
  const p = packs.get(journalOpen.pack);
  if (p) p.note = $('journal-text').value.slice(0, 4000);
  journalOpen = null;
  $('journal-text').blur();
  $('journal').classList.add('hidden');
  paused = false;
  saveGame();
}
$('btn-journal-done').addEventListener('click', closeJournal);
$('btn-journal-here').addEventListener('click', () => {
  const t = $('journal-text'), p = player.pos;
  const line = `Day ${day}: ${Math.floor(p.x)}, ${Math.floor(p.y)}, ${Math.floor(p.z)} - `;
  t.value = (t.value && !t.value.endsWith('\n') ? t.value + '\n' : t.value) + line;
  t.focus();
  t.selectionStart = t.selectionEnd = t.value.length;
});

// ---------- fertiliser ----------
// Tap a crop or a sapling with it to grow it a step (a sapling into a tree; sugar cane a block taller).
function fertilise(x, y, z) {
  const id = world.get(x, y, z), grows = BLOCKS[id]?.grows;
  // fertiliser on soil (or on a crop growing in it) freshens worn-out ground
  const soilY = [GRASS, DIRT].includes(id) ? y : y - 1;
  const freshened = world.restSoil(x, soilY, z);
  if (freshened && (soilY === y || !grows)) { toast(T`The soil is fresh again`, 1500); sound.place('grass'); return true; }
  if (grows === 'pumpkin') {
    if (!world.growPumpkin(x, y, z)) { toast(T`A pumpkin vine needs open grass or dirt beside it, and no pumpkin there already`, 2000); return false; }
    sound.place('grass'); return true;
  }
  if (!grows || grows === 'fill' || grows === 'honey' || grows === 'patina') { toast(T`Fertiliser helps crops and saplings grow`, 1500); return false; }
  if (grows === 'tree') world.growTree(x, y, z);
  else if (grows === 'up') {
    let top = y;
    while (world.get(x, top + 1, z) === SUGAR_CANE) top++;
    if (top - y >= 2 || world.get(x, top + 1, z) !== AIR) { toast(T`That sugar cane is as tall as it grows`, 1500); return false; }
    world.setBlock(x, top + 1, z, SUGAR_CANE);
  } else world.setBlock(x, y, z, grows);
  if (world.get(x, y, z) === id && grows === 'tree') { toast(T`There isn't room for that sapling to grow`, 1500); return false; }
  sound.place('grass');
  return true;
}

function openBackpack(s) {
  const size = ITEMS[s.id].backpack;
  if (!(s.pack > 0) || !packs.get(s.pack)?.slots) s.pack = newPack({ slots: new Array(size).fill(null) });
  const c = packs.get(s.pack);
  while (c.slots.length < size) c.slots.push(null);
  sound.click();
  openStation(0, 0, 0, { store: { kind: 'chest', inputs: c.slots }, title: itemName(s.id), backpack: s });
}

function switchHandLamp(s) {
  if (!s.on && !hasCharge(s)) { toast(T`The portable lamp is flat: charge it in a battery charger`, 2000); return; }
  s.on = !s.on;
  sound.click();
  toast(s.on ? T`Portable lamp on: it lights your way wherever you carry it` : T`Portable lamp off`, 1500);
  inventory.onChange();
}
// Mending: worn things mend themselves a little at a time while you carry (or wear) them.
let mendClock = 0;
function tickMending(dt) {
  if ((mendClock += dt) < 5) return;
  mendClock = 0;
  let changed = false;
  for (const s of inventory.slots) if (s?.wear > 0 && hasEnch(s, 'mending')) { s.wear--; changed = true; }
  for (let k = 0; k < armour.length; k++) if (armourWear[k] > 0 && armourEnch[k]?.includes('mending')) { armourWear[k]--; changed = true; }
  if (changed) inventory.onChange();
}

// (v44) The glider: worn in place of a chestplate (see Player.glide). Rising air lifts it: strongly over fire
// and lava (and up a chimney over a lit fireplace), gently over sand warmed by the sun.
let gliderWas = false;
function tickGlider(dt) {
  player.glider = (armour[1] === GLIDER || armour[1] === BK.MIST_GLIDER) && !riding && !ridingMob && !boarded && !zipping && !seated;
  player.glideSink = armour[1] === BK.MIST_GLIDER ? 0.5 : 1; // ((R4) mistcloth wings sink half as fast)
  if (player.gliding !== gliderWas) { sound.place('wool'); gliderWas = player.gliding; if (player.gliding) achieve('glider'); }
  let lift = 0;
  if (player.gliding) {
    const x = Math.floor(player.pos.x), z = Math.floor(player.pos.z), y0 = Math.floor(player.pos.y);
    for (let d = 1; d <= 24 && y0 - d > 0; d++) {
      const id = world.get(x, y0 - d, z);
      if (id === AIR || BLOCKS[id]?.chimney) continue;
      const def = BLOCKS[id], hot = id === FIRE || id === LAVA || (def?.lit && (def.station || def.hearth || def.engine || (def.nameEn ?? def.name) === "Cooking Pot"));
      if (hot) { lift = 6.5 * (1 - (d - 1) / 26); break; }
      if (world.isWater(x, y0 - d, z)) break;
      const sandy = id === SAND || id === SANDSTONE;
      if (sandy && sky.light > 0.6 && !(weather.level > 0.3)) lift = 2.0 * (1 - d / 30); // (a warm sunny day)
      break;
    }
  }
  player.updraft += (lift - player.updraft) * Math.min(1, dt * (lift > player.updraft ? 2 : 3));
}
function tickBatteryGear(dt) {
  tickMending(dt);
  tickRadiation(dt);
  tickZaps(dt);
  // the jetpack (worn in place of a chestplate) thrusts while you hold jump in the air
  const jet = armour[1] === JETPACK ? { id: JETPACK, ...(armourWear[1] ? { wear: armourWear[1] } : {}) } : null;
  if (jet && player.thrusting && !drawCharge(jet, CHARGE_USE.jetpack * dt)) toast(T`Your jetpack has run flat`, 1500);
  if (jet) armourWear[1] = jet.wear ?? 0;
  player.jetpack = !!jet && hasCharge(jet);
  tickGlider(dt);
  // a portable lamp that's switched on lights the way from anywhere in your inventory
  const lamp = inventory.slots.find((s) => s?.id === PORTABLE_LAMP && s.on);
  let shine = 0;
  if (lamp) {
    if (drawCharge(lamp, CHARGE_USE.lamp * dt)) shine = 0.95;
    else { lamp.on = false; toast(T`Your portable lamp has run flat`, 2000); inventory.onChange(); }
  }
  // (next Cb2) a Delver's Helmet's headlamp: on by itself wherever it's dark, shining a little ahead of you
  let hx = player.pos.x, hy = player.pos.y + 1.4, hz = player.pos.z;
  if (armour[0] === BK.DELVERS_HELMET) {
    const ex = Math.floor(hx), ey = Math.floor(hy), ez = Math.floor(hz);
    if (Math.max(world.lightAt(ex, ey, ez), world.skyAt(ex, ey, ez) * sky.light) < 8) {
      shine = Math.max(shine, 0.85);
      if (!lamp?.on) { hx -= Math.sin(player.yaw) * 2.5; hz -= Math.cos(player.yaw) * 2.5; }
    }
  }
  lightUniforms.uHand.value.set(hx, hy, hz, shine);
  // hover boots slow any fall (hold sneak to drop), while they have charge
  const boots = armour[3] === HOVER_BOOTS ? { id: HOVER_BOOTS, ...(armourWear[3] ? { wear: armourWear[3] } : {}) } : null;
  if (boots && player.hovering && !drawCharge(boots, CHARGE_USE.hover * dt)) toast(T`Your hover boots have run flat`, 1500);
  if (boots) armourWear[3] = boots.wear ?? 0;
  player.hover = !!boots && hasCharge(boots);
  // night-vision goggles let you see in the dark, using a little charge all the time you wear them
  const goggles = armour[0] === NV_GOGGLES ? { id: NV_GOGGLES, ...(armourWear[0] ? { wear: armourWear[0] } : {}) } : null;
  nightSight = !!goggles && drawCharge(goggles, CHARGE_USE.goggles * dt);
  if (goggles) armourWear[0] = goggles.wear ?? 0;
  // a magnet ring that's switched on pulls loose things to you
  const ring = inventory.slots.find((s) => s?.id === MAGNET_RING && s.on);
  let pulling = false;
  if (ring) {
    for (const it of loose.items) {
      if (it.age < it.delay) continue;
      const dx = player.pos.x - it.pos.x, dy = player.pos.y + 0.8 - it.pos.y, dz = player.pos.z - it.pos.z, d = Math.hypot(dx, dy, dz);
      if (d > MAGNET_REACH || d < 0.3) continue;
      // drawn steadily toward you, hopping over anything low in the way
      it.vel.x = dx / d * 6; it.vel.z = dz / d * 6;
      if (it.ground || it.vel.y < -2) it.vel.y = Math.max(2.5, dy * 3);
      it.ground = false;
      pulling = true;
    }
    if (pulling && !drawCharge(ring, CHARGE_USE.magnet * dt)) { ring.on = false; toast(T`Your magnet ring has run flat`, 2000); inventory.onChange(); }
  }
  // (redraw the charge bars now and then while things are using it)
  if ((jet && player.thrusting) || lamp || (boots && player.hovering) || goggles || pulling) { if ((chargeShown -= dt) <= 0) { chargeShown = 1; inventory.onChange(); } }
}
function useAnvil() {
  const s = inventory.held();
  if (!s || !maxWear(s.id)) { toast(T`Hold a worn tool, weapon, piece of armour or shield and tap the anvil to repair it`, 2500); return; }
  if (!s.wear) { toast(T`Your ${itemName(s.id).toLowerCase()} doesn't need repairing`); return; }
  const mat = ITEMS[s.id].repair;
  if (inventory.count(mat) < 1) { toast(T`You need ${itemName(mat).toLowerCase()} to repair this`); return; }
  inventory.remove(mat, 1);
  s.wear = Math.max(0, Math.round(s.wear - maxWear(s.id) * 0.5));
  if (!s.wear) delete s.wear;
  inventory.onChange();
  sound.place('stone');
  toast(T`Repaired with ${itemName(mat).toLowerCase()}: ${Math.round(100 - ((s.wear ?? 0) / maxWear(s.id)) * 100)}% as good as new`, 2000);
}

// ---------- teas ----------
const effects = { night: 0, haste: 0, fire: 0, heal: 0, warm: 0, fed: 0, swift: 0, cool: 0 }; // seconds left of each
const EFFECT_ICONS = { night: '🌙', haste: '⛏', fire: '🔥', heal: '💚', warm: '🍯', fed: '🍗', swift: '🏃', cool: '🍦' };
function drinkTea(id) {
  const [kind, secs] = ITEMS[id].tea;
  effects[kind] = Math.max(effects[kind], secs);
  if (kind === 'heal') { poisoned = 0; ailments.chill = 0; ailments.heat = 0; renderHealth(); } // a healing tea cures what ails you
  if (kind === 'warm') ailments.chill = 0;
  inventory.consumeHeld();
  if (inventory.add(GLASS_BOTTLE, 1)) toast(T`Inventory full: dropped at your feet`);
  sound.gulp();
  toast(T`${itemName(id)}: you ${ITEMS[id].about}`, 2000);
}
function tickEffects(dt) {
  for (const k of Object.keys(effects)) effects[k] = Math.max(0, effects[k] - dt);
  if (effects.heal > 0 && health < MAX_HEALTH) { health = Math.min(MAX_HEALTH, health + dt * 1.2); renderHealth(); }
  lightUniforms.uAmbient.value = effects.night > 0 || nightSight ? 0.3 : AMBIENT;
}
const effectsText = () => [...Object.entries(effects).filter(([, t]) => t > 0)
  .map(([k, t]) => `${EFFECT_ICONS[k]} ${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`),
...(ailments.chill >= 1 ? ['🥶 chilled'] : ailments.chill > 0.5 ? ['🥶 cold'] : []), ...(ailments.heat >= 1 ? ['🥵 heatstroke'] : ailments.heat > 0.5 ? ['🥵 hot'] : [])].join('  ');

// ---------- ailments ----------
// The tundra (and temperate land in winter) is bitterly cold at night and in snow: out under the sky
// without warm clothes (three pieces of armour, or a Warmth enchantment), a fire or torch nearby, or a
// honey tea, you get chilled: slow, and slowly hurt. The desert sun at midday and its sandstorms give you
// heatstroke if your head is bare: you go hungry twice as fast, and it hurts. A healing tea cures both.
const ailments = { chill: 0, heat: 0 }; // 0..1 as they build up; 1 or more and you're suffering
const guarded = (what) => armour.some((id) => ITEMS[id]?.guards === what);
// A full hazmat suit: all four pieces.
const hazmatSuit = () => [0, 1, 2, 3].every((k) => armour[k] === hazmatId(k));

// ---------- radiation ----------
// Spent fuel rods give off radiation: carried, lying about, or kept in anything but a lead-lined chest. Each
// one within RADIATION_REACH (more the closer it is) adds to the dose you take; enough of it hurts.
let radDose = 0, radClock = 0, radLevel = 0, radWarned = false;
function radiationAt(p) {
  let level = 0;
  const near = (x, y, z, n) => { const d = Math.hypot(x - p.x, y - p.y - 1, z - p.z); if (d < RADIATION_REACH) level += n * (1 - d / RADIATION_REACH); };
  const count = (list) => (list ?? []).reduce((t, s) => t + (s?.id === SPENT_ROD ? s.count : s?.pack > 0 ? count(packs.get(s.pack)?.slots ?? packs.get(s.pack)?.inputs) : 0), 0);
  level += count(inventory.slots);
  for (const it of loose.items) if (it.stack.id === SPENT_ROD) near(it.pos.x, it.pos.y, it.pos.z, it.stack.count);
  for (const [k, st] of stations.map) {
    if (STATION_KINDS[st.kind]?.shielded) continue;
    const n = count(st.inputs) + count([st.out]);
    if (!n) continue;
    const [x, y, z] = k.split(',').map(Number);
    near(x + 0.5, y + 0.5, z + 0.5, n);
  }
  return level;
}
function tickRadiation(dt) {
  if (dead || creative) return;
  if ((radClock += dt) >= 0.5) { radClock = 0; radLevel = radiationAt(player.pos); }
  if (radLevel < 0.05) { radDose = Math.max(0, radDose - dt); return; }
  if (Math.random() < Math.min(0.9, radLevel * dt * 6)) sound.geiger();
  if (hazmatSuit()) return;
  if (!radWarned) { radWarned = true; toast(T`Your skin prickles: radiation from spent fuel rods! Shut them away in a lead-lined chest, or wear a hazmat suit.`, 4000); }
  radDose += radLevel * dt;
  if (radDose >= 6) { radDose = 0; damage(1, T`You were poisoned by radiation.`); }
}

// ---------- tesla coils and electric fences ----------
const giveDropsAt = (drops, pos) => mobs.onWorldKill({ pos }, drops); // (what a creature drops, where it fell)
const isHostile = (m) => m.spec.hostile && !m.dying;
const teslaClock = new Map(); // "x,y,z" -> seconds until it can zap again
const bolts = []; // { line, t }
function teslaTarget(n) {
  let best = null, bd = TESLA_REACH;
  for (const m of mobs.mobs) {
    if (!isHostile(m) || m.puppet) continue;
    const d = Math.hypot(m.pos.x - n.x - 0.5, m.pos.y + 0.8 - n.y - 1, m.pos.z - n.z - 0.5);
    if (d < bd) { bd = d; best = m; }
  }
  return best;
}
function drawBolt(a, b) {
  const pts = [];
  for (let i = 0; i <= 8; i++) {
    const k = i / 8, j = i && i < 8 ? 0.35 : 0;
    pts.push(new THREE.Vector3(a.x + (b.x - a.x) * k + (Math.random() - 0.5) * j, a.y + (b.y - a.y) * k + (Math.random() - 0.5) * j, a.z + (b.z - a.z) * k + (Math.random() - 0.5) * j));
  }
  const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xc8e8ff }));
  scene.add(line);
  bolts.push({ line, t: 0.18 });
}
function tickZaps(dt) {
  for (const b of [...bolts]) if ((b.t -= dt) <= 0) { scene.remove(b.line); b.line.geometry.dispose(); b.line.material.dispose(); bolts.splice(bolts.indexOf(b), 1); }
  for (const n of electric.nodes.values()) {
    if (!BLOCKS[n.id]?.tesla) continue;
    const k = `${n.x},${n.y},${n.z}`, t = (teslaClock.get(k) ?? 0) - dt;
    if (t > 0) { teslaClock.set(k, t); continue; }
    teslaClock.delete(k);
    const share = electric.speedAt(n.x, n.y, n.z);
    if (!(share > 0)) continue;
    const m = teslaTarget(n);
    if (!m) continue;
    teslaClock.set(k, 1 / Math.min(1, share)); // a zap a second with all the power it wants
    drawBolt({ x: n.x + 0.5, y: n.y + 1, z: n.z + 0.5 }, { x: m.pos.x, y: m.pos.y + 0.8, z: m.pos.z });
    if (player.pos.distanceTo(m.pos) < 40) sound.zap();
    giveDropsAt(mobs.hurt(m, TESLA_DAMAGE, { x: n.x + 0.5, z: n.z + 0.5 }), m.pos);
  }
  // electric fences: a shock for anything that touches a live one
  const live = (x, y, z) => world.get(x, y, z) === ELECTRIC_FENCE && electric.speedAt(x, y, z) > 0;
  const touching = (p, half, h) => {
    for (let y = Math.floor(p.y); y <= Math.floor(p.y + h); y++) for (let z = Math.floor(p.z - half - 0.2); z <= Math.floor(p.z + half + 0.2); z++) for (let x = Math.floor(p.x - half - 0.2); x <= Math.floor(p.x + half + 0.2); x++) if (live(x, y, z)) return [x + 0.5, z + 0.5];
    return null;
  };
  for (const m of mobs.mobs) {
    if (m.dying || m.tame || m.puppet || (m.shock = (m.shock ?? 0) - dt) > 0 || m.pos.distanceTo(player.pos) > 48) continue;
    const at = touching(m.pos, m.spec.w / 2, m.spec.h);
    if (!at) continue;
    m.shock = 1;
    if (isHostile(m)) giveDropsAt(mobs.hurt(m, 3, { x: at[0], z: at[1] }), m.pos); else if (!m.spec.trader && !m.spec.villager) mobs.bump(m, { x: at[0], z: at[1] });
    if (player.pos.distanceTo(m.pos) < 24) sound.zap(0.4);
  }
  if ((timers.fence = (timers.fence ?? 0) - dt) <= 0 && !creative) {
    const at = touching(player.pos, 0.3, 1.8);
    if (at) {
      timers.fence = 1;
      const dx = player.pos.x - at[0], dz = player.pos.z - at[1], len = Math.hypot(dx, dz) || 1;
      player.kx = dx / len * 7; player.kz = dz / len * 7;
      sound.zap(0.6);
      damage(1, T`You touched an electric fence.`);
    }
  }
}
function tickAilments(dt) {
  if (dead) return;
  const x = Math.floor(player.pos.x), z = Math.floor(player.pos.z), head = Math.min(H - 1, Math.floor(player.eye.y));
  const biome = world.generator.biomeAt(x, z), outside = world.skyAt(x, head, z) >= 10;
  const coldLand = biome === 'tundra' || (biome === 'temperate' && seasonOf(day) === 3);
  const cold = coldLand && outside && (sky.light < 0.45 || (weather.raining && weather.level > 0.3));
  const warm = effects.warm > 0 || guarded('chill') || armourEnch.some((e) => e?.includes('warmth')) ||
    armour.slice(0, 4).filter(Boolean).length >= 3 || world.lightAt(x, head, z) >= 9 || ridingMob;
  ailments.chill = Math.max(0, ailments.chill + (cold && !warm ? dt / 45 : hearths.size && hearthNear() ? -dt / 3 : -dt / 12));
  const sun = sky.light > 0.95 && sky.time > 0.15 && sky.time < 0.35;
  const hot = biome === 'desert' && outside && (sun || (weather.raining && weather.level > 0.5));
  const shaded = armour[0] || effects.fire > 0 || effects.cool > 0 || guarded('heat'); // (v34: ice cream cools you)
  ailments.heat = Math.max(0, ailments.heat + (hot && !shaded ? dt / 50 : -dt / 15));
  for (const k of ['chill', 'heat']) {
    if (ailments[k] < 1) { timers[k] = 0; if (ailments[k] < 0.5) warned[k] = false; continue; }
    if (!warned[k]) { warned[k] = true; toast(k === 'chill' ? T`You're chilled to the bone! Find warmth, wrap up, or drink honey tea.` : T`Heatstroke! Get out of the sun, cover your head, or drink a healing tea.`, 3500); }
    if ((timers[k] = (timers[k] ?? 0) + dt) >= (k === 'chill' ? 8 : 10)) { timers[k] = 0; if (health > 1) damage(1, k === 'chill' ? T`You froze.` : T`Heatstroke.`); }
  }
  ailments.chill = Math.min(1.5, ailments.chill); ailments.heat = Math.min(1.5, ailments.heat);
}
const warned = { chill: false, heat: false };

// ---------- dungeons ----------
// Deep underground, rare stone-brick rooms hold a shrine and a chest or two of loot. Come near an
// active shrine and its guardian, the Mossback King, rises to meet you; beat it and the shrine goes quiet.
const LOOT = [
  [IRON_INGOT, 2, 6, 0.8], [GOLD_INGOT, 1, 3, 0.5], [SILVER_INGOT, 1, 3, 0.4], [ELECTRUM_INGOT, 1, 2, 0.25],
  [TUNGSTEN_INGOT, 1, 2, 0.15], [GUNPOWDER, 2, 6, 0.5], [SILVER_ARROW, 4, 8, 0.4], [BAKED_FISH, 2, 4, 0.6],
  [NIGHT_TEA, 1, 2, 0.35], [HASTE_TEA, 1, 2, 0.3], [FIRE_TEA, 1, 1, 0.25], [HEAL_TEA, 1, 2, 0.3], [IRON_SHIELD, 1, 1, 0.12],
  [skillBookFor('melee'), 1, 1, 0.15], [skillBookFor('ranged'), 1, 1, 0.12], [skillBookFor('mining'), 1, 1, 0.12],
];
// A lair's chests also hold things from its own land: crystal and gold in a tomb, frost and silver in a
// crypt, obsidian and fire tea in a fortress.
const LAIR_LOOT = {
  tomb: [[GOLD_INGOT, 2, 5, 0.9], [CRYSTAL_SHARD, 3, 8, 0.8], [HASTE_TEA, 1, 2, 0.4]],
  crypt: [[SILVER_INGOT, 2, 5, 0.9], [CRYSTAL_SHARD, 3, 8, 0.8], [HONEY_TEA, 1, 2, 0.5]],
  fortress: [[TUNGSTEN_INGOT, 1, 3, 0.8], [OBSIDIAN, 4, 8, 0.7], [FIRE_TEA, 1, 2, 0.6], [CRYSTAL_SHARD, 4, 10, 0.8]],
};
function lairNear(x, y, z) {
  const cx = Math.floor(x / CHUNK), cz = Math.floor(z / CHUNK);
  for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
    const L = world.generator.lairAt(cx + dx, cz + dz);
    if (L && Math.abs(L.x - x) <= 6 && Math.abs(L.z - z) <= 6 && y >= L.y0 && y <= L.y0 + 8) return L;
  }
  return null;
}
// An old ruined house keeps books, maps and old tools; a shipwreck keeps a sailor's things: gold, a compass, a
// map, fish and powder.
const ironAt = TOOL_MATERIALS.findIndex((m) => m.key === 'iron');
const RUIN_LOOT = [
  [BOOK, 1, 3, 0.8], [MAP, 1, 1, 0.35], [JOURNAL, 1, 1, 0.25], [PAPER, 2, 6, 0.6], [CRYSTAL_SHARD, 1, 4, 0.5],
  [metalTool(ironAt, 'pick'), 1, 1, 0.3], [metalTool(ironAt, 'axe'), 1, 1, 0.25], [metalTool(ironAt, 'shovel'), 1, 1, 0.25], [metalSword(ironAt), 1, 1, 0.2],
  // (v50 later 1) old skill books
  ...SKILL_BOOK_OF.map((s) => [skillBookFor(s), 1, 1, 0.06]),
];
const TEMPLE_LOOT = [
  [PEARL, 1, 3, 0.9], [COIN, 4, 12, 0.8], [GOLD_INGOT, 2, 5, 0.6], [SEA_LANTERN, 1, 3, 0.5], [DIVING_HELMET, 1, 1, 0.3], [FLIPPERS, 1, 1, 0.3], [TREASURE_MAP, 1, 1, 0.3],
];
const SKY_LOOT = [
  [STARSTEEL_INGOT, 1, 2, 0.4], [COIN, 6, 14, 0.8], [FEATHER, 4, 10, 0.6], [GOLD_INGOT, 2, 4, 0.5], [HASTE_TEA, 1, 1, 0.4], [EXPLORER_MAP, 1, 1, 0.3], [PEARL, 1, 1, 0.3],
];
const WRECK_LOOT = [
  [TREASURE_MAP, 1, 1, 0.45], [GOLD_INGOT, 2, 6, 0.8], [COMPASS, 1, 1, 0.45], [MAP, 1, 1, 0.35], [GUNPOWDER, 2, 6, 0.6], [RAW_FISH, 2, 5, 0.6], [SALMON, 1, 3, 0.4], [PAPER, 1, 3, 0.3],
  [skillBookFor('building'), 1, 1, 0.12], [skillBookFor('ranged'), 1, 1, 0.1],
];
// a lighthouse keeper's things
const LIGHTHOUSE_LOOT = [
  [TREASURE_MAP, 1, 1, 0.7], [EXPLORER_MAP, 1, 1, 0.25], [LANTERN, 1, 2, 0.5], [COMPASS, 1, 1, 0.3], [RAW_FISH, 2, 6, 0.6], [PAPER, 1, 4, 0.4], [COAL, 3, 8, 0.6],
];
// buried treasure: a pirate's hoard
const TREASURE_LOOT = [
  [GOLD_INGOT, 6, 14, 1], [SILVER_INGOT, 3, 8, 0.6], [CRYSTAL_SHARD, 3, 8, 0.6], [STARSTEEL_INGOT, 1, 2, 0.25], [COMPASS, 1, 1, 0.3], [GUNPOWDER, 2, 6, 0.4],
];
function placeLoot(x, y, z) {
  if (inHush(x)) return HUSH_LOOT; // (R3) an echo hall's chest
  const cx = Math.floor(x / CHUNK), cz = Math.floor(z / CHUNK), g = world.generator;
  const tp = g.templeAt?.(cx, cz), il = g.islandAt?.(cx, cz);
  if (tp && tp.chest[0] === x && tp.chest[1] === y && tp.chest[2] === z) return TEMPLE_LOOT;
  if (il && il.chest[0] === x && il.chest[1] === y && il.chest[2] === z) return SKY_LOOT;
  const l = g.lighthouseAt?.(cx, cz);
  if (l && Math.abs(l.x - x) <= 2 && Math.abs(l.z - z) <= 2) return LIGHTHOUSE_LOOT;
  const r = g.ruinAt?.(cx, cz), w = g.wreckAt?.(cx, cz);
  if (r && Math.abs(r.x - x) <= 6 && Math.abs(r.z - z) <= 6 && Math.abs(r.y - y) <= 2) return RUIN_LOOT;
  if (w && Math.abs(w.x - x) <= 8 && Math.abs(w.z - z) <= 6 && Math.abs(w.y - y) <= 2) return WRECK_LOOT;
  const hl = y < 0 && g.hallAt?.(cx, cz); // (next Cb2) a lost hall's chests
  if (hl && Math.abs(hl.x - x) <= 7 && Math.abs(hl.z - z) <= 7 && Math.abs(hl.y - y) <= 3) return HALL_LOOT;
  return isleLoot(x, y, z); // (next Ca)
}
const HALL_LOOT = [
  [BK.COBALT_INGOT, 2, 5, 0.8], [BK.GLOW_FUNGUS, 2, 6, 0.7], [BK.CRYSTAL_SHARD, 2, 6, 0.6], [BK.GOLD_INGOT, 2, 5, 0.6], [BK.COIN, 6, 16, 0.7],
  [BK.HALL_LAMP, 1, 3, 0.5], [BK.DELVERS_HELMET, 1, 1, 0.25], [BK.cobaltTool('sword'), 1, 1, 0.15], [BK.cobaltTool('pick'), 1, 1, 0.12],
];
// (E2) one chest in four holds one of the old books (see LORE in writing.js)
const loreBook = () => (Math.random() < 0.25 ? { id: WRITTEN_BOOK, count: 1, doc: LORE_DOCS[Math.floor(Math.random() * LORE_DOCS.length)][0] } : null);
function rollLoot(x, y, z) {
  const out = [];
  const place = x !== undefined && placeLoot(x, y, z);
  const table = place || [...LOOT, ...((x !== undefined && LAIR_LOOT[lairNear(x, y, z)?.kind]) || [])];
  for (const [id, a, b, p] of table) if (Math.random() < p) out.push([id, a + Math.floor(Math.random() * (b - a + 1))]);
  return out.length ? out : [[IRON_INGOT, 3]];
}
let bossTimer = 0;
function tickBoss(dt) {
  if ((bossTimer -= dt) > 0) return;
  bossTimer = 1;
  if (dead) return;
  const pcx = Math.floor(player.pos.x / CHUNK), pcz = Math.floor(player.pos.z / CHUNK);
  for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
    const d = world.generator.dungeonAt(pcx + dx, pcz + dz);
    if (d && world.get(d.x, d.y, d.z) === SPENT_SHRINE) { stirShrine(d.x, d.y, d.z, BOSS_SHRINE, T`The Mossback King`); continue; }
    if (!d || world.get(d.x, d.y, d.z) !== BOSS_SHRINE) continue;
    if (Math.hypot(d.x + 0.5 - player.pos.x, d.z + 0.5 - player.pos.z) > 9 || Math.abs(d.y - player.pos.y) > 5) continue;
    raiseBoss(d.x, d.y, d.z, 'mossking', BOSS_SHRINE, SPENT_SHRINE, T`The Mossback King`);
  }
  // the lairs: a desert tomb, a frozen crypt, a fortress deep down by the lava
  for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
    const L = world.generator.lairAt(pcx + dx, pcz + dz);
    if (!L) continue;
    const info = LAIRS[L.kind];
    if (world.get(L.x, L.y, L.z) === info.shrine + 3) { stirShrine(L.x, L.y, L.z, info.shrine, info.name); continue; }
    if (world.get(L.x, L.y, L.z) !== info.shrine) continue;
    if (Math.hypot(L.x + 0.5 - player.pos.x, L.z + 0.5 - player.pos.z) > 7 || Math.abs(L.y - player.pos.y) > 4) continue;
    raiseBoss(L.x, L.y, L.z, info.boss, info.shrine, info.shrine + 3, info.name);
  }
  // (next Cb2) the lost halls of the deep: each one's Hollow Warden
  if (player.pos.y < 0) for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
    const L = world.generator.hallAt(pcx + dx, pcz + dz);
    if (!L) continue;
    if (world.get(L.x, L.y, L.z) === BK.HALL_SHRINE + 1) { stirShrine(L.x, L.y, L.z, BK.HALL_SHRINE, T`The Hollow Warden`); continue; }
    if (world.get(L.x, L.y, L.z) !== BK.HALL_SHRINE) continue;
    if (Math.hypot(L.x + 0.5 - player.pos.x, L.z + 0.5 - player.pos.z) > 7 || Math.abs(L.y - player.pos.y) > 4) continue;
    raiseBoss(L.x, L.y, L.z, 'hollowwarden', BK.HALL_SHRINE, BK.HALL_SHRINE + 1, T`The Hollow Warden`);
  }
}
function raiseBoss(x, y, z, kind, shrine, spent, name) {
  const k = `${x},${y},${z}`;
  if (mobs.mobs.some((m) => m.shrine === k && !m.dying)) return;
  const m = mobs.spawn(kind, x + 0.5, y, z + 2.5);
  if (!m) return;
  Object.assign(m, { shrine: k, shrineId: shrine, spentId: spent, bossName: name });
  riseLevel(m, risen[k]?.level ?? 0, name);
  if (settings.difficulty !== 'peaceful') m.angry = 1e6;
  sound.boom(0.4);
  toast(T`${m.bossName} rises from the shrine!`, 3000);
}
mobs.onDefeat = (m) => {
  achieve(m.spec.boss ? 'boss' : 'fight');
  if (m.kind === 'hollowwarden') achieve('warden'); // (next Cb2)
  if (m.spec.finale) { winFinale(m); return; }
  if (m.kind === 'unlit') { winVigil(m); return; } // (R5)
  if (WARDENS[m.kind]) { winWarden(m); return; } // (F6)
  if (!m.spec.boss || !m.shrine) return;
  const [x, y, z] = m.shrine.split(',').map(Number);
  const shrine = m.shrineId ?? BOSS_SHRINE, spent = m.spentId ?? SPENT_SHRINE;
  if (world.get(x, y, z) === shrine) world.setBlock(x, y, z, spent);
  risen[m.shrine] = { day, level: Math.min(8, (m.level ?? 0) + 1) };
  giveDrops(risenSpoils(m.level ?? 0));
  toast(T`${m.bossName ?? T`The Mossback King`} is defeated! The shrine falls quiet (for a year).`, 4000);
  if (!finale && Object.values(LAIRS).some((L) => L.boss === m.kind)) startFinale(true);
};

// ---------- (gaps C) the Starfall and the Gloam ----------
// Long ago a star fell, and something that lives in the dark ate its light. Beat a lair's guardian and a whisper
// sets you on the trail: bring together the three guardians' relics, make a Star Key of them, find the crater where
// the star came down (it's put on your map), set the key in the altar there after dark, and face the Gloam. Win
// and the star burns again: dawn comes early, the nights are kinder from then on, and you get its light as a sword.
// Steps: 0 the relics, 1 the key, 2 go to the Starfall, 3 set the key after dark, 4 the fight, 5 done.
let finale = null; // { step, spot: {x, y, z} | null, built }
const FINALE_RELICS = [SUN_SCARAB, FROST_HEART, EMBER_CORE];
const FINALE_STEPS = [T`Bring together the three guardians' relics`, T`Make a Star Key at a crafting table`, T`Find the Starfall`, T`Set the Star Key in the altar, after dark`, T`Defeat the Gloam`, T`The star burns again`];
const STARFALL_R = 11;
function startFinale(loud) {
  if (finale) return;
  finale = { step: 0, spot: null, built: false };
  if (!loud) return;
  sound.ding(0.4);
  toast(T`As the guardian falls, a whisper: "There were three of us, set to keep the dark from the fallen star. Bring our three hearts together..." (It's in your quest log, J)`, 6500);
}
// Where the star came down: the same place for everyone in a world, 500 to 900 blocks out from the middle of it,
// on dry land and clear of villages.
function starfallSpot() {
  const g = world.generator, c = WORLD_SIZE / 2;
  let h = (g.seed ^ 0x57a2fa11) >>> 0;
  const rnd = () => { h = (Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) + 0x9e3779b9) >>> 0; return h / 4294967296; };
  for (let tries = 0; tries < 400; tries++) {
    const a = rnd() * Math.PI * 2, d = 500 + rnd() * 400;
    const x = Math.round(c + Math.cos(a) * d), z = Math.round(c + Math.sin(a) * d);
    let lo = Infinity, hi = -Infinity;
    for (let dz = -STARFALL_R; dz <= STARFALL_R; dz += 3) for (let dx = -STARFALL_R; dx <= STARFALL_R; dx += 3) {
      const y = g.height(x + dx, z + dz); lo = Math.min(lo, y); hi = Math.max(hi, y);
    }
    if (lo <= SEA_LEVEL + 1 || hi - lo > 12 || g.isRiver(x, z) || g.nearVillage?.(x, z)) continue;
    return { x, y: g.height(x, z) + 1, z };
  }
  return { x: c + 600, y: g.height(c + 600, c) + 1, z: c };
}
// (loaded, and playing together, with every change others made there already applied: no building it twice)
const starfallLoaded = (s) => [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 0]].every(([a, b]) => {
  const x = s.x + a * (STARFALL_R + 2), z = s.z + b * (STARFALL_R + 2);
  return world.chunkAt(x, z) && !pendingEdits.has(chunkKey(Math.floor(x / CHUNK), Math.floor(z / CHUNK)));
});
// The crater: a bowl of fused starfall stone with glints of star glass, the altar in the middle.
function buildStarfall(s) {
  net.capture++;
  try {
    const R = STARFALL_R, fy = s.y - 1;
    for (let dz = -R - 1; dz <= R + 1; dz++) for (let dx = -R - 1; dx <= R + 1; dx++) {
      const r = Math.hypot(dx, dz);
      if (r > R + 1.5) continue;
      const x = s.x + dx, z = s.z + dz;
      const n = ((x * 73856093) ^ (z * 19349663)) >>> 0;
      if (r > R) { // the raised rim
        const top = fy + 1 + (n % 2);
        for (let y = fy - 2; y <= top; y++) world.setBlock(x, y, z, STARFALL_STONE);
        for (let y = top + 1; y <= fy + 14; y++) if (world.get(x, y, z)) world.setBlock(x, y, z, 0);
        continue;
      }
      const floor = fy - Math.round((1 - r / R) * 2); // dished towards the middle
      for (let y = floor - 2; y <= floor; y++) world.setBlock(x, y, z, n % 9 === 0 && y === floor ? STAR_GLASS : STARFALL_STONE);
      for (let y = floor + 1; y <= fy + 16; y++) if (world.get(x, y, z)) world.setBlock(x, y, z, 0);
    }
    // the altar stands on a little dais in the bottom of the bowl
    const ay = fy - 1;
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) world.setBlock(s.x + dx, ay - 1, s.z + dz, STARFALL_STONE);
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) world.setBlock(s.x + dx, ay, s.z + dz, dx || dz ? STAR_GLASS : STARFALL_STONE);
    world.setBlock(s.x, ay + 1, s.z, STAR_ALTAR);
    s.y = ay + 1;
  } finally { net.capture--; }
}
const gloamMob = () => mobs.mobs.find((m) => m.spec.finale && !m.dying && !m.puppet);
const gloamAnywhere = () => mobs.mobs.some((m) => m.spec.finale && !m.dying); // (playing together: someone else's game may run it)
function summonGloam(at) {
  const s = at ?? finale.spot;
  const m = mobs.spawn('gloam', s.x + 0.5, s.y + 0.2, s.z + 6.5);
  if (!m) return null;
  m.angry = 1e6;
  m.altar = { x: s.x, y: s.y, z: s.z };
  Object.assign(m, { volley: 4, blink: 7, wave: 8, brood: 5 });
  riseLevel(m, finale?.step === 5 ? finale.level ?? 1 : 0, T`The Gloam`); // (back again, a year on: stronger)
  sound.boom(0.6);
  toast(T`The stars go out, one by one. Something vast unfolds from the dark: ${m.bossName ?? T`the Gloam`}!`, 4000);
  return m;
}
function useStarAltar(x, y, z, tid, held) {
  if (tid === STAR_ALTAR + 2) { toast(T`The star burns quietly, warm to the touch.`, 2200); return; }
  if (tid === STAR_ALTAR && held?.id !== STAR_KEY) { toast(T`An altar of fused stone, cold and dark. There's a hollow in the top, the size of a key: the Star Key.`, 2600); return; }
  if (!sky.isNight) { toast(T`The altar is cold. Whatever waits here only wakes after dark.`, 2400); return; }
  if (gloamAnywhere()) return;
  if (tid === STAR_ALTAR) {
    inventory.consumeHeld();
    net.capture++; try { world.setBlock(x, y, z, STAR_ALTAR + 1); } finally { net.capture--; }
  }
  // (playing together, anyone can wake it: a friend who hasn't followed the trail fights alongside you)
  if (finale && finale.step < 5) { finale.spot = { x, y, z }; finale.built = true; finale.step = 4; }
  summonGloam({ x, y, z });
}
let finaleTimer = 0;
function tickFinale(dt) {
  const g = gloamMob();
  if (g) tickGloam(g, dt); // (whoever's game runs it, quest or no quest)
  if (!finale || dead) return;
  if ((finaleTimer -= dt) <= 0) {
    finaleTimer = 1;
    if (finale.step === 0 && FINALE_RELICS.every((id) => inventory.count(id))) {
      finale.step = 1;
      sound.pop();
      toast(T`The three relics hum when they're together. Make a Star Key of them at a crafting table.`, 4000);
    }
    if (finale.step === 1 && inventory.count(STAR_KEY)) {
      finale.step = 2;
      finale.spot ??= starfallSpot();
      const s = finale.spot;
      if (!places.some((p) => p.kind === 'starfall')) places.push({ kind: 'starfall', x: s.x, z: s.z, name: T`The Starfall` });
      sound.ding(0.6);
      toast(T`The Star Key tugs ${wayTo(player.pos.x, player.pos.z, s.x, s.z)}, towards the place the star fell. It's on your world map.`, 5000);
    }
    if (finale.step === 2) {
      const s = finale.spot;
      if (Math.hypot(s.x - player.pos.x, s.z - player.pos.z) < 48 && starfallLoaded(s)) {
        const y = altarAt(s);
        if (y !== null) s.y = y; // (someone else got here first: playing together, it's the same crater)
        else if (!finale.built) buildStarfall(s);
        finale.built = true;
        finale.step = 3;
        toast(T`The Starfall: a crater of fused stone and star glass. Set the Star Key in the altar in the middle, after dark.`, 5000);
      }
    }
    if (finale.step === 4 && !gloamAnywhere()) finale.step = 3; // (it sank back: wake it again)
    // a year on, the star dims: its altar waits for the Gloam to be woken again
    const s = finale.spot;
    if (finale.dim && s && world.chunkAt(s.x, s.z) && world.get(s.x, s.y, s.z) === STAR_ALTAR + 2) { net.capture++; try { world.setBlock(s.x, s.y, s.z, STAR_ALTAR + 1); } finally { net.capture--; } }
  }
}
// The star altar's height at the Starfall's column, if it's there (and loaded).
function altarAt(s) {
  if (!world.chunkAt(s.x, s.z)) return null;
  for (let y = s.y + 16; y >= s.y - 16; y--) { const t = world.get(s.x, y, s.z); if (t >= STAR_ALTAR && t <= STAR_ALTAR + 2) return y; }
  return null;
}
// Anyone (this player, or another playing together) within reach of the crater.
function nearCrater(s, r) {
  if (!dead && Math.hypot(player.pos.x - s.x, player.pos.z - s.z) < r) return true;
  if (mpOn()) for (const o of net.remotes.values()) if (o.pos && Math.hypot(o.target.x - s.x, o.target.z - s.z) < r) return true;
  return false;
}
// The fight, in three phases: volleys of shadow thorns throughout; from 60% it calls gloomlings out of the dark and
// blinks about the crater; from 25% it beats the ground, and anyone standing close is thrown back.
function tickGloam(g, dt) {
  const s = g.altar ?? finale?.spot;
  if (!s) return;
  g.altar = s;
  // the fight lost (or walked away from): the Gloam sinks back, and waits at the altar for the next night
  if (!nearCrater(s, 48)) {
    g.dying = 0.01;
    if (Math.hypot(player.pos.x - s.x, player.pos.z - s.z) < 200) toast(T`The Gloam sinks back into the dark. It will wait at the altar.`, 3000);
    return;
  }
  g.volley ??= 4; g.blink ??= 7; g.wave ??= 8; g.brood ??= 5; // (taken over from another game)
  const frac = g.hp / (g.hpMax ?? g.spec.hp), phase = frac < 0.25 ? 3 : frac < 0.6 ? 2 : 1;
  g.angry = 1e6; // (it fights, even in a peaceful world)
  if (Math.hypot(g.pos.x - s.x - 0.5, g.pos.z - s.z - 0.5) > STARFALL_R + 4) { g.pos.set(s.x + 0.5, s.y + 0.2, s.z + 3.5); } // (kept to its crater)
  const chest = g.pos.clone().add(new THREE.Vector3(0, 3, 0)), to = player.pos.clone().add(new THREE.Vector3(0, 1, 0)).sub(chest);
  const far = to.length();
  if ((g.volley -= dt) <= 0 && far > 5 && far < 30) { // (thrown at range; close up, it uses its claws)
    g.volley = phase === 3 ? 3 : 6;
    to.normalize();
    for (let i = -2; i <= 2; i++) {
      const d = to.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), i * 0.22);
      arrows.shootThorn(chest.clone(), d, 2 * (difficulty().dmg ?? 1));
    }
    sound.whoosh?.() ?? sound.click();
  }
  if (phase < 2) return;
  if ((g.brood -= dt) <= 0) {
    g.brood = 9;
    const near = mobs.mobs.filter((m) => m.kind === 'gloomling' && !m.dying && m.pos.distanceTo(g.pos) < 24).length;
    for (let i = near; i < Math.min(5, near + 2); i++) {
      const a = Math.random() * Math.PI * 2;
      const k = mobs.spawn('gloomling', s.x + 0.5 + Math.cos(a) * 7, s.y + 0.5, s.z + 0.5 + Math.sin(a) * 7);
      if (k) k.angry = 1e6;
    }
  }
  if ((g.blink -= dt) <= 0) {
    g.blink = phase === 3 ? 5 : 7;
    const a = Math.random() * Math.PI * 2, r = 4 + Math.random() * 4;
    g.pos.set(s.x + 0.5 + Math.cos(a) * r, s.y + 0.2, s.z + 0.5 + Math.sin(a) * r);
    sound.pop();
  }
  if (phase < 3) return;
  if ((g.wave -= dt) <= 0) {
    g.wave = 8;
    sound.boom(0.5);
    const dx = player.pos.x - g.pos.x, dz = player.pos.z - g.pos.z, d = Math.hypot(dx, dz);
    if (d < 5 && player.onGround) {
      damage(armoured(6 * (difficulty().dmg ?? 1)), T`The Gloam beat the ground, and you with it.`);
      player.vel.x += (dx / (d || 1)) * 9; player.vel.z += (dz / (d || 1)) * 9; player.vel.y = 6; player.onGround = false;
    }
  }
}
// The Gloam beaten (in this game): the star is lit, and everyone else near the crater shares the win.
function winFinale(m) {
  const s = m.altar ?? finale?.spot;
  if (s && world.chunkAt(s.x, s.z) && (world.get(s.x, s.y, s.z) === STAR_ALTAR + 1 || world.get(s.x, s.y, s.z) === STAR_ALTAR)) {
    net.capture++; try { world.setBlock(s.x, s.y, s.z, STAR_ALTAR + 2); } finally { net.capture--; }
  }
  if (s && mpOn()) net.send({ t: 'finale', x: s.x, y: s.y, z: s.z, lv: m.level ?? 0 });
  starRekindled(s, m.pos, m.level ?? 0);
}
function netFinale(m) {
  if (activeSlot !== MP_SLOT || !worldReady) return;
  const s = { x: m.x, y: m.y, z: m.z };
  for (const k of mobs.mobs) if (k.spec.finale && !k.dying && Math.hypot(k.pos.x - s.x, k.pos.z - s.z) < 40) k.dying = 0.4;
  if (net.isHost) { sky.time = Math.max(sky.time, 0.97); sendClock('finale'); }
  if (dead || Math.hypot(player.pos.x - s.x, player.pos.z - s.z) > 64) return; // (only those who were there)
  toast(T`${m.name ?? T`A friend`} strikes the last blow!`, 2500);
  starRekindled(s, new THREE.Vector3(s.x + 0.5, s.y + 1, s.z + 0.5), Math.min(8, Math.max(0, m.lv | 0)));
}
function starRekindled(s, at, level = 0) {
  if (finale?.step === 5) { // (beaten again, a year on or with friends: the spoils, not the ending)
    finale.level = Math.min(8, Math.max(finale.level ?? 1, level) + 1); finale.won = day; finale.dim = false;
    giveDrops([[COIN, 100], ...risenSpoils(Math.max(1, level))]);
    sound.levelUp?.() ?? sound.ding(1);
    toast(T`The star burns again. The Gloam will be back, a year from now, and stronger.`, 4000);
    if (!mpOn() || net.isHost) { sky.time = Math.max(sky.time, 0.97); if (mpOn()) sendClock('finale'); }
    return;
  }
  finale = { step: 4, built: true, ...(finale ?? {}), spot: s ?? finale?.spot ?? null };
  if (s && !places.some((p) => p.kind === 'starfall')) places.push({ kind: 'starfall', x: s.x, z: s.z, name: T`The Starfall` });
  for (const k of mobs.mobs) if (k.spec.hostile && !k.spec.boss && !k.dying && !k.puppet && k.pos.distanceTo(player.pos) < 40) k.dying = 0.4; // (the dark lifts)
  finale.step = 5; finale.level = 1; finale.won = day; finale.dim = false;
  mobs.calmer = true;
  if (!mpOn() || net.isHost) { sky.time = Math.max(sky.time, 0.97); if (mpOn()) sendClock('finale'); } // (dawn, now)
  giveDrops([[STARLIGHT_BLADE, 1], [COIN, 100]]);
  for (let i = 0; i < 5; i++) setTimeout(() => fireworks.launch(at.x + (Math.random() - 0.5) * 10, at.y + 1, at.z + (Math.random() - 0.5) * 10), i * 450);
  sound.levelUp?.() ?? sound.ding(1);
  achieve('finale');
  saveGame();
  setTimeout(showFinale, 2500);
}
function showFinale() {
  if (dead) return;
  $('finale-stats').innerHTML = [
    ['Days', day], ['Achievements', `${achieved.size} of ${ACHIEVEMENTS.length}`], ['Quests done', questsDone], ['Places on your map', places.length],
  ].map(([k, v]) => `<div><b>${v}</b><span>${k}</span></div>`).join('');
  paused = true; controls.reset(); document.exitPointerLock?.();
  $('finale').classList.remove('hidden');
}
$('finale-go').addEventListener('click', () => { $('finale').classList.add('hidden'); paused = false; });
function loadFinale(f) {
  finale = null;
  if (f && Number.isFinite(f.step)) {
    const s = f.spot && [f.spot.x, f.spot.y, f.spot.z].every(Number.isFinite) ? { x: f.spot.x, y: f.spot.y, z: f.spot.z } : null;
    finale = { step: Math.max(0, Math.min(5, f.step | 0)), spot: s, built: !!f.built, level: Math.min(8, Math.max(1, f.level | 0)), won: Number.isFinite(f.won) ? f.won : day, dim: !!f.dim };
    if (finale.step >= 2 && !s) finale.step = 1;
    if (finale.step === 4) finale.step = 3; // (a fight in progress picks up again at the altar)
  } else if (achieved.has('boss') && Object.values(LAIRS).length) startFinale(false);
  mobs.calmer = finale?.step === 5;
}
function finaleCard(el) {
  if (!finale || finale.step === 5) return;
  const st = finale.step, s = finale.spot;
  const c = document.createElement('div');
  c.className = 'qs-card';
  c.innerHTML = '<div class="qs-head"><span class="qicon">✦</span><b></b></div><div class="qs-from"></div><div class="qs-prog"></div><div class="qs-way"></div>';
  c.querySelector('b').textContent = T`The Fallen Star (step ${st + 1} of 5)`;
  c.querySelector('.qs-from').textContent = T`A whisper from a beaten guardian · reward: the star's own light`;
  c.querySelector('.qs-prog').textContent = st === 0 ? `${FINALE_STEPS[0]}: ${FINALE_RELICS.map((id) => `${itemName(id)} ${inventory.count(id) ? '✓' : '✗'}`).join(', ')}` : FINALE_STEPS[st];
  if (s && st >= 2) { const d = Math.hypot(s.x - player.pos.x, s.z - player.pos.z); c.querySelector('.qs-way').textContent = d < 24 ? T`It's right here` : T`${Math.round(d)} blocks ${wayTo(player.pos.x, player.pos.z, s.x, s.z)}`; }
  else if (st === 0) c.querySelector('.qs-way').textContent = T`The guardians sleep in desert tombs, frozen crypts and fire fortresses (on your map once you know of them)`;
  el.appendChild(c);
}

// ---------- fire and traps ----------
// The Ember Lord scorches anyone close (unless the fire can't touch them); creatures struck with a
// Flame weapon burn for a few seconds; and stepping on a tomb's pressure plate sets its dart traps off.
const FACE_DIR = [[0, 1], [-1, 0], [0, -1], [1, 0]]; // facing 0..3 -> [dx, dz]
let fireTimer = 0, trapCool = 0, onPlate = null;
function tickHazards(dt) {
  if (dead) return;
  if ((fireTimer += dt) >= 1) {
    fireTimer = 0;
    for (const m of mobs.mobs) {
      if (m.dying) continue;
      if (m.spec.burns && m.pos.distanceTo(player.pos) < 2.6 && !(effects.fire > 0) && !guarded('fire')) damage(armoured(2), T`The Ember Lord burned you to a crisp.`);
      if (m.burning > 0 && !m.puppet) {
        m.burning -= 1;
        if (m.spec.hostile) giveDrops(mobs.hurt(m, 2, m.pos.clone().add(new THREE.Vector3(0, 0, 0.01))));
        else m.burning = 0;
      }
    }
  }
  trapCool = Math.max(0, trapCool - dt);
  const fx = Math.floor(player.pos.x), fz = Math.floor(player.pos.z), fy = Math.floor(player.pos.y - 0.05);
  // a plate goes off once as you step onto it (not again until you step off and back on)
  const plate = player.onGround && BLOCKS[world.get(fx, fy, fz)]?.trap ? `${fx},${fy},${fz}` : null;
  if (plate === onPlate) return;
  onPlate = plate;
  if (!plate || trapCool > 0) return;
  trapCool = 1;
  sound.click();
  let fired = 0;
  for (let y = fy; y <= fy + 4; y++) for (let z = fz - 9; z <= fz + 9; z++) for (let x = fx - 9; x <= fx + 9; x++) {
    const b = BLOCKS[world.get(x, y, z)];
    if (!b?.dart) continue;
    const [ddx, ddz] = FACE_DIR[b.facing ?? 0];
    const ox = x + 0.5 + ddx * 0.6, oz = z + 0.5 + ddz * 0.6, oy = y + 0.5;
    // only traps facing you, roughly in line with you
    const tx = player.pos.x - ox, tz = player.pos.z - oz;
    const along = tx * ddx + tz * ddz, across = Math.abs(tx * ddz - tz * ddx);
    if (along <= 0 || across > 1.6) continue;
    const dir = new THREE.Vector3(player.pos.x - ox, player.pos.y + 1 - oy, player.pos.z - oz).normalize();
    const a = arrows.shootThorn(new THREE.Vector3(ox, oy, oz), dir, 2);
    if (a) a.trap = true;
    fired++;
  }
  if (fired) toast(T`Click! Darts fly from the walls!`, 1200);
}

// ---------- the enchanting altar ----------
// Hold a tool, weapon or piece of armour and tap the altar: it offers the enchantments that suit what
// you hold, each paid for in crystal shards and, for the strongest, a trophy from a lair's guardian.
let altarOpen = false, altarShelves = 0;
// Bookshelves within 2 blocks of the altar, on its level or the one above.
function shelvesNear(x, y, z) {
  let n = 0;
  for (let dy = 0; dy <= 1; dy++) for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) if (world.get(x + dx, y + dy, z + dz) === BOOKSHELF) n++;
  return n;
}
// What an enchantment costs with this many bookshelves round the altar: a crystal shard off for every few.
function enchCost(e, shelves) {
  return e.cost.map(([id, n]) => [id, id === CRYSTAL_SHARD ? n - Math.min(Math.floor(n / 2), Math.floor(shelves / SHELF_DISCOUNT)) : n]);
}
function openAltar(x, y, z) {
  altarOpen = true;
  altarShelves = x === undefined ? 0 : shelvesNear(x, y, z);
  tradingWith = null;
  paused = true;
  controls.reset();
  document.exitPointerLock?.();
  sound.chime?.() ?? sound.pop();
  $('trade-title').textContent = T`Enchanting Altar`;
  $('trade').classList.remove('hidden');
  renderEnchants();
}
function renderEnchants() {
  const list = $('trades');
  list.innerHTML = '';
  const held = inventory.held();
  const opts = held ? Object.entries(ENCHANTS).filter(([, e]) => e.on(held.id)) : [];
  const shelfNote = altarShelves ? ` (${altarShelves} bookshelves nearby)` : T` Bookshelves round the altar make it cheaper, and teach it more.`;
  $('trade-hint').textContent = (!held ? T`Hold a tool, weapon or piece of armour to enchant it.` :
    !opts.length ? T`${itemName(held.id)} can't be enchanted.` : T`Enchant your ${itemName(held.id).toLowerCase()}:`) + shelfNote;
  for (const [key, e] of opts) {
    const row = document.createElement('div');
    row.className = 'recipe';
    const cost = enchCost(e, altarShelves), locked = (e.shelves ?? 0) > altarShelves;
    const have = cost.every(([id, n]) => inventory.count(id) >= n);
    const done = hasEnch(held, key);
    row.innerHTML = cost.map(([id, n]) => `<span class="ing${inventory.count(id) >= n ? '' : ' missing'}" title="${itemName(id)}"><img src="${icons[id]}" alt="">${n}</span>`).join('') +
      `<span class="arrow">→</span><span class="name"><b>${e.name}</b>: ${e.about}${locked ? T` <i>(needs ${e.shelves} bookshelves round the altar)</i>` : ''}</span>`;
    const btn = document.createElement('button');
    btn.className = 'btn';
    btn.textContent = done ? T`Done` : T`Enchant`;
    btn.disabled = done || locked || !have || held.count > 1;
    btn.addEventListener('click', () => {
      const h = inventory.held();
      if (!h || hasEnch(h, key) || locked || !cost.every(([id, n]) => inventory.count(id) >= n)) return;
      for (const [id, n] of cost) inventory.remove(id, n);
      h.ench = [...(h.ench ?? []), key];
      inventory.onChange();
      sound.levelUp?.() ?? sound.pop();
      toast(T`${itemName(h.id)} is now ${e.name}`, 1800);
      achieve('enchant');
      renderEnchants();
    });
    row.appendChild(btn);
    list.appendChild(row);
  }
}
function renderBossBar() {
  const boss = mobs.mobs.find((m) => m.spec.boss && !m.dying && m.pos.distanceTo(player.pos) < 32);
  $('boss-bar').classList.toggle('hidden', !boss);
  if (!boss) return;
  $('boss-name').textContent = boss.bossName ?? boss.spec.name;
  $('boss-fill').style.width = `${Math.max(0, (boss.hp / (boss.hpMax ?? boss.spec.hp)) * 100)}%`;
}

// ---------- riding camels ----------
function mountMob(m) {
  ridingMob = m;
  m.ridden = true;
  m.sitting = false;
  player.vel.set(0, 0, 0);
  sound.mob(m.kind, 0.8);
  if (m.spec.horse) { achieve('horse'); toast(T`Steer with the joystick (or WASD), jump to leap. Tap to get off. ${horseStats(m)}`, 3000); }
  else if (m.kind === 'driftback') toast(T`It drifts the way you face: look up to rise, down to sink. Tap to get off (mind where you are!)`, 3500);
  else toast(T`Steer with the joystick (or WASD). Tap to get off.`, 2500);
}
function dismount() {
  if (!ridingMob) return;
  const m = ridingMob;
  m.ridden = false;
  if (m.spec.floats) m.flyTo = m.pos.y; // ((R4) a driftback waits in the air where you left it)
  player.spawn(m.pos.x + 1.1, m.pos.y + 0.3, m.pos.z);
  ridingMob = null;
  // get off a horse near a stable and it goes in and waits there
  if (m.spec.horse) {
    const st = stableNear(m.pos.x, m.pos.y, m.pos.z, 12);
    if (st) { stableHorse(m, st); toast(T`Your horse settles in at the stable`, 1800); }
    else m.sitting = true;
  }
}

// ---------- v27 A: horses and stables ----------
const HORSE_COATS = { 0x7a4a2a: 'bay', 0x9a5a2e: 'chestnut', 0x2a2420: 'black', 0xe6dfd2: 'white', 0x8c8c8e: 'grey', 0xc8a46a: 'dun' };
const horseStats = (m) => `Speed ${m.gait.toFixed(1)}, jump ${m.leap.toFixed(1)}`;
function horseLabel(m) {
  const coat = HORSE_COATS[m.coat] ?? 'mottled';
  const who = m.baby > 0 ? 'Foal' : 'Horse';
  if (!m.tame && !m.trusted) return `${who} (wild, ${coat})`;
  return `${who} (${coat}${m.tame ? '' : ', trusts you'}) · ${horseStats(m)}`;
}
// The nearest stable within r blocks of a point: [x, y, z] or null.
function stableNear(px, py, pz, r) {
  let best = null, bd = Infinity;
  const bx = Math.floor(px), by = Math.floor(py), bz = Math.floor(pz);
  for (let y = by - 3; y <= by + 3; y++) for (let z = bz - r; z <= bz + r; z++) for (let x = bx - r; x <= bx + r; x++) {
    if (!BLOCKS[world.get(x, y, z)]?.stable) continue;
    const d = (x - bx) ** 2 + (z - bz) ** 2;
    if (d < bd) { bd = d; best = [x, y, z]; }
  }
  return best;
}
// Put a horse in at a stable: on a free spot beside the manger, waiting there.
function stableHorse(m, [x, y, z]) {
  m.stable = `${x},${y},${z}`;
  m.sitting = true;
  for (const [dx, dz] of [[0, 1], [1, 0], [0, -1], [-1, 0], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    const fx = x + dx * 2, fz = z + dz * 2;
    for (const fy of [y, y + 1, y - 1]) {
      if (!world.isSolid(fx, fy - 1, fz) || world.isSolid(fx, fy, fz) || world.isSolid(fx, fy + 1, fz)) continue;
      m.pos.set(fx + 0.5, fy, fz + 0.5); m.vel.set(0, 0, 0);
      m.heading = m.yaw = Math.atan2(x - fx, z - fz);
      return true;
    }
  }
  return false;
}
// Tap a stable: your horses (tame ones anywhere in the loaded world) come home to it, and it tells you about them.
function useStable(x, y, z) {
  const key = `${x},${y},${z}`;
  const mine = mobs.mobs.filter((m) => m.spec.horse && m.tame && !m.puppet && !m.dying && m !== ridingMob);
  let called = 0;
  for (const m of mine) {
    if (m.stable === key && Math.hypot(m.pos.x - x, m.pos.z - z) < 4) continue;
    if (Math.hypot(m.pos.x - x, m.pos.z - z) > 160) continue;
    if (stableHorse(m, [x, y, z])) called++;
  }
  const here = mine.filter((m) => m.stable === key);
  sound.mob('horse', 0.8);
  if (!here.length) { toast(T`No horses here. Saddle a horse you've won over, ride it here and get off nearby.`, 3000); return; }
  const feed = mangers.get(key) ?? 0;
  toast(T`${called ? T`${called} horse${called > 1 ? 's' : ''} came home. ` : ''}At this stable: ${here.map((m) => `${HORSE_COATS[m.coat] ?? 'mottled'} (${horseStats(m).toLowerCase()}${m.rested > 0 ? ', rested' : ''})`).join('; ')}. ` +
    (feed ? T`The manger holds ${feed} wheat.` : T`The manger is empty: tap the stable with wheat or a hay bale.`), 4500);
}
function followMount() {
  if (!mobs.mobs.includes(ridingMob)) { ridingMob = null; return; }
  player.pos.set(ridingMob.pos.x, ridingMob.pos.y + (ridingMob.spec.seat ?? 1.55), ridingMob.pos.z);
  player.vel.set(0, 0, 0);
  player.onGround = true;
  player.updateWaterState();
}
mobs.onPetKill = (drops, m) => { giveDrops(drops); if (m?.kind === 'wolf') trainWolf(m, 'guard', 1); }; // (E6) guarding is learnt by doing
// a hen's egg, or a truffle a pig has rooted up, left on the ground for you to pick up
mobs.onLay = (m, id) => loose.spawn({ id, count: 1 }, { x: m.pos.x, y: m.pos.y + 0.3, z: m.pos.z }, { x: 0, y: 1.5, z: 0 }, 0.3);

// ---------- the wandering trader ----------
// Turns up now and then on a fine day with four offers, rolled from these: what you give -> what you get.
const TRADES = [
  [[WHEAT, 24], [TUNGSTEN_INGOT, 1]], [[LOG, 16], [ELECTRUM_INGOT, 2]], [[COBBLE, 48], [GOLD_INGOT, 2]],
  [[WOOL, 8], [SILVER_INGOT, 2]], [[BREAD, 6], [GUNPOWDER, 4]], [[RAW_FISH, 8], [NIGHT_TEA, 1]],
  [[SAND, 32], [STAINLESS_INGOT, 1]], [[FEATHER, 6], [SILVER_ARROW, 6]], [[IRON_INGOT, 4], [TUNGSTEN_INGOT, 1]],
  [[COAL, 16], [STEEL_INGOT, 2]], [[BERRIES, 12], [HEAL_TEA, 1]], [[SUGAR_CANE, 16], [COPPER_INGOT, 4]],
  [[CORNFLOWER, 4], [HASTE_TEA, 1]], [[TRUFFLE, 3], [GOLD_INGOT, 2]], [[COPPER_INGOT, 8], [IRON_SHIELD, 1]],
  [[COIN, 10], [TUNGSTEN_INGOT, 1]], [[COIN, 8], [GOLD_INGOT, 2]],
  [[WHEAT, 8], [GRAPES, 4]], [[SEEDS, 12], [PUMPKIN_SEEDS, 3]], [[BREAD, 2], [CARROT, 6]], [[STICK, 16], [POTATO, 6]],
  // (v50 later 1) books of lessons from far away
  [[COIN, 9], [skillBookFor('smelting'), 1]], [[COIN, 9], [skillBookFor('processing'), 1]], [[PAPER, 8], [skillBookFor('mining'), 1]], [[LEATHER, 4], [skillBookFor('melee'), 1]],
];
mobs.onTraderSpawn = (m) => {
  const pool = [...TRADES];
  m.trades = [];
  for (let i = 0; i < 4 && pool.length; i++) m.trades.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  toast(T`A wandering trader has turned up nearby`, 3000);
};
// (F7) the clothes of each trade, which its workers sell
const jobCloth = (key, coins) => [[COIN, coins], [CLOTHES + CLOTH_STYLES.findIndex((st) => st.key === key), 1]];
// Villagers each have a trade, and offer three swaps from its list.
const VILLAGER_TRADES = {
  farmer: [[[LOG, 8], [BREAD, 4]], [[COBBLE, 24], [CAKE, 1]], [[STICK, 16], [WHEAT, 12]], [[FEATHER, 6], [BUTTER, 2]], [[BERRIES, 10], [COOKIE, 6]], [[COAL, 6], [FLOUR, 6]], [[COIN, 4], [CAKE, 1]], [[COIN, 2], [BREAD, 3]], [[COIN, 2], [CARROT, 4]], [[COIN, 2], [POTATO, 4]], [[COIN, 3], [PUMPKIN_SEEDS, 3]], [[COIN, 3], [GRAPES, 4]], [[COIN, 2], [ONION, 4]], [[COIN, 2], [BEANS, 6]], [[COIN, 2], [TOMATO, 4]], [[COIN, 2], [HERBS, 4]], jobCloth('straw', 3)],
  smith: [[[COAL, 12], [IRON_INGOT, 3]], [[LOG, 16], [STEEL_INGOT, 1]], [[GOLD_INGOT, 1], [STAINLESS_INGOT, 1]], [[COBBLE, 32], [COPPER_INGOT, 4]], [[LEATHER, 4], [IRON_SHIELD, 1]], [[CRYSTAL_SHARD, 4], [TUNGSTEN_INGOT, 1]], [[COIN, 6], [STEEL_INGOT, 2]], [[COIN, 5], [IRON_INGOT, 4]], jobCloth('smithapron', 4)],
  fisher: [[[STICK, 12], [BAKED_FISH, 3]], [[STRING, 4], [WROD, 1]], [[WHEAT, 16], [SALMON, 4]], [[COAL, 8], [BAKED_SALMON, 3]], [[BREAD, 4], [ROD, 1]], [[OLD_BOOT, 2], [LEATHER, 3]], [[COIN, 3], [BAKED_SALMON, 3]], jobCloth('fisherboots', 4)],
  cleric: [[[GOLD_INGOT, 1], [HEAL_TEA, 2]], [[BERRIES, 8], [NIGHT_TEA, 1]], [[HONEYCOMB, 3], [HASTE_TEA, 1]], [[SILVER_INGOT, 2], [CRYSTAL_SHARD, 4]], [[PAPER, 6], [FIRE_TEA, 1]], [[GLOW_MUSHROOM, 4], [NIGHT_TEA, 1]], [[COIN, 5], [HEAL_TEA, 1]], jobCloth('clericrobe', 6)],
  // (v50) the trades of the new villages' workshops and market
  blacksmith: [[[COIN, 6], [metalSword(ironAt), 1]], [[COIN, 5], [metalTool(ironAt, 'pick'), 1]], [[COIN, 4], [metalTool(ironAt, 'axe'), 1]], [[COIN, 2], [metalTool(ironAt, 'shovel'), 1]],
    [[COIN, 5], [armourId(2, 0), 1]], [[COIN, 8], [armourId(2, 1), 1]], [[COIN, 7], [armourId(2, 2), 1]], [[COIN, 4], [armourId(2, 3), 1]], [[COIN, 6], [IRON_SHIELD, 1]],
    [[COIN, 10], [metalSword(ironAt + 1), 1]], [[COAL, 12], [IRON_INGOT, 3]], jobCloth('smithapron', 4), jobCloth('tabard', 6)],
  railsmith: [[[COIN, 2], [RAIL, 8]], [[IRON_INGOT, 2], [RAIL, 12]], [[COIN, 4], [POWERED_RAIL, 4]], [[COIN, 3], [DETECTOR_RAIL, 2]], [[COIN, 3], [SWITCH_RAIL, 2]],
    [[COIN, 5], [MINECART, 1]], [[COIN, 7], [STORAGE_CART, 1]], [[COIN, 6], [RAIL_STATION, 1]], [[COIN, 4], [ROPE_BRIDGE, 4]], [[COIN, 18], [LOCOMOTIVE, 1]]],
  mechanic: [[[COIN, 3], [kineticId('shaft', 1), 4]], [[COIN, 4], [kineticId('gear', 1), 2]], [[COIN, 5], [kineticId('large', 1), 1]], [[COIN, 4], [GEARBOX, 1]],
    [[COIN, 4], [DRIVE_BELT, 4]], [[COIN, 5], [SPANNER, 1]], [[COIN, 10], [CRUSHER, 1]], [[COIN, 9], [SAW, 1]], [[COIN, 8], [MILLSTONE, 1]], [[COPPER_INGOT, 6], [kineticId('gear', 1), 2]], jobCloth('goggles', 5)],
  cook: [[[COIN, 2], [BAKED_POTATO, 3]], [[COIN, 3], [PUMPKIN_PIE, 1]], [[COIN, 5], [APPLE_PIE, 1]], [[COIN, 4], [FISH_PIE, 1]], [[COIN, 3], [MUSHROOM_STEW, 1]],
    [[COIN, 3], [FISH_SOUP, 1]], [[COIN, 3], [CHEESE, 2]], [[WHEAT, 12], [BREAD, 4]], [[COIN, 3], [BERRY_JAM, 2]], [[POTATO, 8], [BAKED_POTATO, 6]], jobCloth('chef', 3)],
  // (next Ca) on a harbour isle: buys what the sea gives up, sells what you need to sail it (the first two always)
  harbourmaster: [[[PEARL, 1], [COIN, 4]], [[COIN, 6], [BK.SEA_CHART, 1]], [[BK.PEARL_NECKLACE, 1], [COIN, 32]], [[BK.SERPENT_SCALE, 2], [COIN, 7]],
    [[COIN, 3], [BK.SAILCLOTH, 2]], [[COIN, 4], [BK.GRILLED_OYSTER, 4]], [[COIN, 2], [BK.COCONUT, 3]], [[COIN, 5], [BK.PALM_SAPLING, 2]], [[BK.OYSTER, 8], [COIN, 3]],
    [[COIN, 28], [BK.SAILING_SHIP, 1]], [[COIN, 6], [DIVING_HELMET, 1]], [[COIN, 5], [FLIPPERS, 1]], jobCloth('navycoat', 8)],
};
const PROFESSION_NAMES = JOB_NAMES;
// What a villager is called when you look at it: its job, or "Guard", or "Child".
function villagerLabel(m) {
  const who = m.role === 'guard' ? 'Guard' : m.role === 'child' ? 'Child' : PROFESSION_NAMES[m.profession] ?? 'Farmer';
  return m.home || m.isleName ? `${who} of ${m.home?.name ?? m.isleName}` : `Villager (${who.toLowerCase()})`;
}
// A village's children grow up (see mobs.tickChild): who has, is kept with the village.
mobs.grownOf = (v) => { markHomes(v); return villageGrowth.get(villageKey(v))?.grown; };
mobs.onGrownUp = (m) => {
  const g = villageEntry(m.home);
  if (!(g.grown ??= []).includes(m.folk)) g.grown.push(m.folk);
  if (Math.hypot(m.pos.x - player.pos.x, m.pos.z - player.pos.z) < 32) toast(T`One of the children of ${m.home.name} has grown up, and become the village's new ${PROFESSION_NAMES[m.profession].toLowerCase()}`, 3500);
};
// (v50 stage 4) Night raids (see mobs.tickRaid): the better a village does, the more it tempts the creatures of
// the night; never on a festival day.
mobs.raidChance = (v) => (festivalToday() ? 0 : 0.1 + Math.min(0.1, repOf(v) / 500) + Math.min(0.1, (villageGrowth.get(villageKey(v))?.built?.length ?? 0) * 0.03));
const raidHeard = (r) => Math.hypot(r.v.x - player.pos.x, r.v.z - player.pos.z) < r.v.radius + 60;
mobs.onRaidStart = (r) => {
  const d = Math.hypot(r.from[0] - player.pos.x, r.from[1] - player.pos.z);
  sound.horn(Math.max(0.3, 1 - d / 120));
  for (let k = 0; k < 4; k++) setTimeout(() => sound.ding(0.7), 1600 + k * 450); // (and the village bell rings the alarm)
  const dir = POINT_NAMES[pointOf(r.from[0] - r.v.x, r.from[1] - r.v.z)];
  toast(T`A horn sounds out of the dark ${dir ? T`to the ${dir} ` : ''}of ${r.v.name}: night creatures are coming! Help the guards hold the village`, 4500);
};
mobs.onRaidWave = (r, made) => { if (r.wave > 1 && made && raidHeard(r)) { sound.horn(0.6); toast(T`Another wave of creatures is coming at ${r.v.name}!`, 2500); } };
mobs.onGuardDown = (g) => { if (Math.hypot(g.pos.x - player.pos.x, g.pos.z - player.pos.z) < 48) toast(T`A guard of ${g.home.name} has been wounded, and carried off to be patched up`, 2600); };
mobs.onRaidEnd = (r, won) => {
  if (won === null) return;
  if (!won) { if (r.wave > 0 && raidHeard(r)) toast(T`The last of the creatures slink away from ${r.v.name} into the dark`, 2600); return; }
  const coins = 3 * r.waves + r.beaten;
  sound.ding(0.8);
  toast(T`The raid on ${r.v.name} is beaten off! The villagers come out to thank you`, 3500);
  giveDrops([[COIN, coins]]);
  addRep(r.v, 3 + r.waves);
  achieve('defend');
};
mobs.onVillagerSpawn = (m) => {
  const pool = m.role === 'guard' || m.role === 'child' ? [] : [...VILLAGER_TRADES[m.profession] ?? []]; // (guards only train you; children don't trade)
  m.trades = m.profession === 'harbourmaster' ? pool.splice(0, 2) : [];
  for (let i = 0; i < 3 && pool.length; i++) m.trades.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
};
// The way to the nearest village, as the trader tells it ("about 300 blocks north-east"), or ''.
function villageHint() {
  const v = world.generator.nearestVillage(player.pos.x, player.pos.z, 8);
  if (!v) return '';
  const dx = v.x - player.pos.x, dz = v.z - player.pos.z, d = Math.hypot(dx, dz);
  if (d < 48) return T` You're right by ${v.name}.`;
  return T` There's a village called ${v.name} about ${Math.round(d / 50) * 50} blocks ${POINT_NAMES[pointOf(dx, dz)]} of here.`;
}
const POINT_NAMES = { N: T`north`, NE: T`north-east`, E: T`east`, SE: T`south-east`, S: T`south`, SW: T`south-west`, W: T`west`, NW: T`north-west` };
let tradingWith = null;
function openTrade(m) {
  if (!m.trades) (m.spec.villager ? mobs.onVillagerSpawn : m.spec.quiet ? mobs.onQuietSpawn : mobs.onTraderSpawn)(m);
  if (m.spec.villager) {
    $('trade-title').textContent = m.role === 'guard' ? T`Guard of ${m.home?.name ?? T`the village`}` : T`${PROFESSION_NAMES[m.profession] ?? T`Villager`} of ${m.home?.name ?? m.isleName ?? T`the village`}`;
    $('trade-hint').textContent = m.role === 'guard' ? T`"Want to learn to hold a blade, or a bow? I'll teach you, for a few coins."`
      : m.profession === 'harbourmaster' ? T`"Pearls, scales, anything the sea gives up: I'll buy it. And if you're sailing on, you'll want a chart."` : tradeGreeting(m.home);
  } else if (m.spec.quiet) {
    $('trade-title').textContent = T`The Quiet One`;
    $('trade-hint').textContent = T`It says nothing. It only holds out pictures: what it wants, and what it will give for it.`;
  } else {
    $('trade-title').textContent = T`Wandering Trader`;
    $('trade-hint').textContent = T`"Rare things from far away! I'll take what you have plenty of.${villageHint()}" The trader moves on after a while.`;
  }
  tradingWith = m;
  paused = true;
  controls.reset();
  document.exitPointerLock?.();
  sound.mob(m.kind, 1);
  $('trade').classList.remove('hidden');
  renderTrades();
}
function closeTrade() { $('trade').classList.add('hidden'); tradingWith = null; altarOpen = false; paused = false; }
function renderTrades() {
  const list = $('trades');
  list.innerHTML = '';
  for (const [[gid, gn0], [oid, on], special] of [...tradingWith.trades, ...specialTrades(tradingWith), ...trainerTrades(tradingWith)]) {
    const gn = special ? gn0 : tradeCost(gn0, tradingWith.home);
    const row = document.createElement('div');
    const teaches = special === 'Trainer' && ITEMS[oid].skillBook;
    row.className = teaches ? 'recipe special trainer' : special ? 'recipe special' : 'recipe';
    if (teaches) row.title = T`A lesson in ${SKILL[teaches].name.toLowerCase()}: worth half a level (taught up to level ${TRAIN_MAX})`;
    else if (special) row.title = T`Only for ${special === 'Hero' ? 'heroes' : 'friends'} of ${tradingWith.home.name}`;
    const have = inventory.count(gid) >= gn;
    row.innerHTML = `<span class="ing${have ? '' : T` missing`}" title="${itemName(gid)}"><img src="${icons[gid]}" alt="">${gn}</span>` +
      `<span class="arrow">→</span><img class="outimg" src="${icons[oid]}" alt="" title="${itemName(oid)}"><span class="name">${on > 1 ? on + ' × ' : ''}${tradingWith.spec.quiet ? '' : itemName(oid)}${teaches ? T` <small class="teach">📖 teaches ${SKILL[teaches].name.toLowerCase()}</small>` : special ? ` <small>★ ${special}</small>` : ''}</span>`;
    const btn = document.createElement('button');
    btn.className = 'btn';
    btn.textContent = T`Trade`;
    btn.disabled = !have || inventory.room(oid) < on;
    btn.addEventListener('click', () => {
      if (inventory.count(gid) < gn) return;
      inventory.remove(gid, gn);
      inventory.add(oid, on);
      sound.pop();
      achieve('trade');
      if (tradingWith.home) { growVillage(tradingWith.home); addRep(tradingWith.home, 1); }
      renderTrades();
    });
    row.appendChild(btn);
    list.appendChild(row);
  }
  renderQuestRows(list, tradingWith);
}
$('btn-close-trade').addEventListener('click', closeTrade);
$('trade').addEventListener('click', (e) => { if (e.target.id === 'trade') closeTrade(); });

// ---------- switches and signals ----------
// Levers (flip on and off), buttons (on for a moment) and pressure plates (on while something stands on
// them) switch on the things beside them: doors, gates and trapdoors open, clutches engage and powered
// rails push carts along. A switch fixed to a block also reaches whatever touches that block.
const SIDES6 = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const pressedButtons = new Map(); // "x,y,z" -> seconds until it pops back out
const pressedPlates = new Map(); // "x,y,z" -> seconds since anything stood on it
const pressedRails = new Map(); // detector rails: "x,y,z" -> seconds since a cart was on it
const detected = pressedRails;
const logic = new Logic(); // wires, inverters, delay blocks and latches
// The block a switch passes its signal through: the one it's fixed to (or stands on); for a logic block,
// the one in front of it.
const attachedTo = (x, y, z, d) => (d.directed ? [x + FACING_DIRS[d.facing][0], y, z + FACING_DIRS[d.facing][1]]
  : d.floor ? [x, y - 1, z] : [x - FACING_DIRS[d.facing][0], y, z - FACING_DIRS[d.facing][1]]);
// Does the block at (nx, ny, nz) give a signal to its neighbour (x, y, z)? noWire: leave out wires (a
// line of wire only counts the signals that come from outside it).
function feeds(x, y, z, nx, ny, nz, noWire) {
  const d = BLOCKS[world.get(nx, ny, nz)];
  if (d?.switch) {
    if (!d.on || (noWire && d.logic === 'wire')) return false;
    // a logic block only signals the block in front of it
    if (d.directed) return nx + FACING_DIRS[d.facing][0] === x && ny === y && nz + FACING_DIRS[d.facing][1] === z;
    // (an observer or gauge doesn't power the block it's watching, or it would set itself off again)
    return !((d.sensor === 'observer' || d.sensor === 'gauge') && nx + FACING_DIRS[d.facing][0] === x && ny === y && nz + FACING_DIRS[d.facing][1] === z);
  }
  if (!d?.solid || d.shape !== 'cube') return false;
  // a switch fixed to this block passes its signal through it
  for (const [ex, ey, ez] of SIDES6) {
    const sx = nx + ex, sy = ny + ey, sz = nz + ez;
    if (sx === x && sy === y && sz === z) continue;
    const s = BLOCKS[world.get(sx, sy, sz)];
    if (!s?.switch || !s.on || (noWire && s.logic === 'wire')) continue;
    const [ax, ay, az] = attachedTo(sx, sy, sz, s);
    if (ax === nx && ay === ny && az === nz) return true;
  }
  return false;
}
function signalAt(x, y, z) {
  for (const [dx, dy, dz] of SIDES6) if (feeds(x, y, z, x + dx, y + dy, z + dz, false)) return true;
  return false;
}
kinetics.signalAt = signalAt;
machines.onSwitch = (x, y, z, on) => setSwitch(x, y, z, on);
machines.farmHooks = { treeAbove: (x, y, z) => treeAbove(x, y, z), catchAt: (pos) => catchAt(pos), mobs, playerPos: () => (dead ? null : player.pos) };
// creatures killed by a trap (lava, cactus, a long fall) drop what they carry where they die, for collectors
mobs.onWorldKill = (m, drops) => {
  for (const [id, n] of drops) loose.spawn({ id, count: n }, { x: m.pos.x, y: m.pos.y + 0.3, z: m.pos.z }, { x: (Math.random() - 0.5) * 2, y: 3, z: (Math.random() - 0.5) * 2 }, 0);
};
mobs.onBred = (baby) => { if (Math.hypot(baby.pos.x - player.pos.x, baby.pos.z - player.pos.z) < 24) toast(T`A young ${baby.kind} is born!`, 2200); };
machines.onBlockChanged = (x, y, z) => { logic.near(world, x, y, z); dropUnsupported(x, y, z); };
machines.signalAt = signalAt;
// (v30) stock sensors switch like other switches; a power junction getting a signal (not from the network's own sensors) pauses it
logistics.onSwitch = (x, y, z, on) => setSwitch(x, y, z, on);
logistics.onFlight = () => achieve('courier');
logistics.pausedAt = (x, y, z) => SIDES6.some(([dx, dy, dz]) => !BLOCKS[world.get(x + dx, y + dy, z + dz)]?.lpipe && feeds(x, y, z, x + dx, y + dy, z + dz, false));

function setSwitch(x, y, z, on) {
  const d = BLOCKS[world.get(x, y, z)];
  if (!d?.switch || d.on === on) return;
  const id = d.flip ? d.flip : d.switch === 'lever' ? LEVER + (d.floor ? 4 : d.facing) + (on ? 5 : 0)
    : d.switch === 'button' ? BUTTON + d.facing + (on ? 4 : 0)
      : d.switch === 'observer' ? OBSERVER + d.facing + (on ? 4 : 0)
        : d.switch === 'gauge' ? GAUGE + d.facing + (on ? 4 : 0) : PRESSURE_PLATE + (on ? 1 : 0);
  world.setBlock(x, y, z, id);
  if (!d.sensor && !d.logic && d.switch !== 'detector' && d.switch !== 'stock') sound.click();
  signalChanged(x, y, z);
}

// A switch at (x, y, z) changed: everything it can reach catches up.
function signalChanged(x, y, z) {
  const cells = new Map();
  const add = (cx, cy, cz) => { for (const [dx, dy, dz] of SIDES6) cells.set(`${cx + dx},${cy + dy},${cz + dz}`, [cx + dx, cy + dy, cz + dz]); };
  add(x, y, z);
  for (const [dx, dy, dz] of SIDES6) if (BLOCKS[world.get(x + dx, y + dy, z + dz)]?.solid) add(x + dx, y + dy, z + dz);
  world.machinesChanged = true; // clutches
  for (const [cx, cy, cz] of cells.values()) {
    const id = world.get(cx, cy, cz), d = BLOCKS[id];
    if (d?.logic) logic.mark(cx, cy, cz);
    if (isGate(id) || isTrapdoor(id)) toggleHatch(cx, cy, cz, signalAt(cx, cy, cz));
    else if (d?.rail?.junction) {
      const j = d.rail.junction, on = signalAt(cx, cy, cz);
      if (on !== j.curved) world.setBlock(cx, cy, cz, switchRailId(j.stem, j.branch, on));
    }
    else if (isDoor(id)) {
      const by = d.upper ? cy - 1 : cy;
      const on = signalAt(cx, by, cz) || signalAt(cx, by + 1, cz);
      if (on !== d.open) toggleDoor(cx, cy, cz, true);
    }
    else if (isNoteBlock(id)) noteSignal(cx, cy, cz);
  }
}

// A drive belt: tap a shaft or gear, then another on a parallel axle, to link them.
let beltStart = null;
function useDriveBelt() {
  if (!target || !BLOCKS[target.id].kinetic) { toast(T`Tap a shaft or gear, then another one, to link them with the drive belt`); beltStart = null; return; }
  const here = [target.x, target.y, target.z];
  if (!beltStart || beltStart.join() === here.join()) { beltStart = here; sound.click(); toast(T`Now tap the shaft or gear to link it to (up to 8 blocks away)`, 2500); return; }
  const why = kinetics.canBelt(beltStart, here);
  if (why) { toast(why, 2500); beltStart = null; return; }
  kinetics.addBelt(beltStart, here);
  beltStart = null;
  inventory.consumeHeld();
  sound.place('wool');
  toast(T`Linked with a drive belt`, 1500);
}

// Tap a logic block: a delay block goes on to its next setting, a latch flips over, and the others say
// what they're doing.
function useLogic(x, y, z, d) {
  sound.click();
  if (d.logic === 'delay') { toast(T`Delay block: passes its signal on after ${logic.cycleDelay(x, y, z)} s`, 2000); return; }
  if (d.logic === 'latch') { setSwitch(x, y, z, !d.on); toast(T`Latch: ${d.on ? T`off` : T`on`} (flips each time its signal comes on)`, 2000); return; }
  if (d.logic === 'inverter') { toast(T`Inverter: ${d.on ? T`on: it gets no signal` : T`off: it gets a signal`}`, 2000); return; }
  if (d.electric) { toast(T`Electrum wire: ${d.on ? T`carrying a signal` : T`no signal`}. ${electric.statusAt(x, y, z)}`, 2500); return; }
  toast(T`Copper wire: ${d.on ? T`carrying a signal` : T`no signal`}`, 1500);
}

// Buttons pop back out; pressure plates go down under you, animals and creatures, and up again after.
function tickSwitches(dt) {
  for (const [k, t] of pressedButtons) {
    if (t - dt > 0) { pressedButtons.set(k, t - dt); continue; }
    pressedButtons.delete(k);
    const [x, y, z] = k.split(',').map(Number);
    if (world.chunkAt(x, z, y)) setSwitch(x, y, z, false);
  }
  const standing = new Set();
  const feet = (px, py, pz) => {
    const x = Math.floor(px), y = Math.floor(py + 0.05), z = Math.floor(pz);
    if (BLOCKS[world.get(x, y, z)]?.switch === 'plate') standing.add(lampKey(x, y, z));
  };
  if (!dead && !riding) feet(player.pos.x, player.pos.y, player.pos.z);
  for (const m of mobs.mobs) if (!m.dying) feet(m.pos.x, m.pos.y, m.pos.z);
  for (const k of standing) {
    pressedPlates.set(k, 0);
    const [x, y, z] = k.split(',').map(Number);
    if (!BLOCKS[world.get(x, y, z)].on) setSwitch(x, y, z, true);
  }
  // detector rails: on while a cart is on them, and a moment after
  for (const c of carts.carts) {
    const id = world.get(c.x, c.y, c.z);
    if (BLOCKS[id]?.switch !== 'detector') continue;
    pressedRails.set(lampKey(c.x, c.y, c.z), 0);
    if (!BLOCKS[id].on) setSwitch(c.x, c.y, c.z, true);
  }
  for (const [k, t] of pressedRails) {
    if (t + dt < 0.3) { pressedRails.set(k, t + dt); continue; }
    pressedRails.delete(k);
    const [x, y, z] = k.split(',').map(Number);
    if (world.chunkAt(x, z, y)) setSwitch(x, y, z, false);
  }
  logic.update(dt, world, { feeds, set: setSwitch });
  for (const [k, t] of pressedPlates) {
    if (standing.has(k)) continue;
    if (t + dt < 0.4) { pressedPlates.set(k, t + dt); continue; }
    pressedPlates.delete(k);
    const [x, y, z] = k.split(',').map(Number);
    if (world.chunkAt(x, z, y)) setSwitch(x, y, z, false);
  }
}

// ---------- item frames ----------
// Tap an empty frame holding something to put one in it; tap a full one to take it out.
// (v46) tap a security camera to tilt it down a step (and back up after the lowest)
function tiltCamera(x, y, z, id) {
  const d = BLOCKS[id], tilt = (d.tilt + 1) % 3;
  world.setBlock(x, y, z, CAMERA + (d.floor ? 12 : 0) + tilt * 4 + d.facing);
  sound.click();
  toast([T`Camera looking straight ahead`, T`Camera tilted down`, T`Camera tilted well down`][tilt], 1200);
}
// ...and a monitor to watch the next camera (the nearest first), or switch it off after the last one
function tuneMonitor(x, y, z) {
  const on = screens.nextCamera(x, y, z);
  sound.click();
  if (!on) { toast(screens.cameras.size ? T`Monitor off` : T`No cameras nearby: put up a security camera first`, 1800); return; }
  const [cx, cy, cz] = on.at;
  toast(T`Camera ${on.index} of ${on.count} (${Math.round(Math.hypot(cx - x, cz - z))} blocks ${pointName(cx - x, cz - z)}${cy !== y ? `, ${Math.abs(cy - y)} ${cy > y ? 'up' : 'down'}` : ''})`, 2200);
}
function useFrame(x, y, z, held) {
  const item = frames.get(x, y, z);
  if (item) {
    frames.remove(x, y, z);
    giveDrops([[item, 1]]);
    return;
  }
  if (!held) { toast(T`Tap the frame holding something to show it here. On a hopper, it only lets matching things through.`, 3500); return; }
  frames.set(x, y, z, held.id);
  inventory.consumeHeld();
  sound.place('wood');
}

// ---------- v25 A: shelves and tables, flower pots, chairs ----------
// Tap the top of a shelf or table holding something (not a block) to stand it there; tap it again to take it back.
function useDisplay(x, y, z, held) {
  const item = frames.get(x, y, z);
  if (item) { frames.remove(x, y, z); giveDrops([[item, 1]]); return; }
  if (world.get(x, y + 1, z) !== AIR) { toast(T`There's no room on top of it`, 1500); return; }
  if (held.wear || held.ench || held.pack || held.on) { toast(T`Only plain things stand on a shelf`, 1500); return; }
  frames.set(x, y, z, held.id);
  inventory.consumeHeld();
  sound.place('wood');
}
// Tap an empty flower pot holding a flower, sapling, glowcap or cactus to plant it; tap a planted pot to take it out.
function usePot(x, y, z, id, held) {
  const k = potOf(id);
  if (k > 0) {
    world.setBlock(x, y, z, FLOWER_POT);
    giveDrops([[POT_PLANTS[k], 1]]);
    sound.breakBlock('grass');
    return true;
  }
  const j = POT_PLANTS.indexOf(held?.id ?? -1);
  if (j <= 0) { if (!held || !isBlock(held.id)) { toast(T`Tap the pot holding a flower, sapling, glowcap or cactus to plant it`, 2500); return true; } return false; }
  world.setBlock(x, y, z, FLOWER_POT + j);
  inventory.consumeHeld();
  sound.place('grass');
  return true;
}
// Sit on a chair: you face the way it faces until you move or jump.
function sitOn(x, y, z) {
  if (world.isSolid(x, y + 1, z)) { toast(T`There's no room to sit there`, 1500); return; }
  seated = { x, y, z };
  const [dx, dz] = FACING_DIRS[BLOCKS[world.get(x, y, z)].facing];
  player.yaw = Math.atan2(-dx, -dz);
  player.vel.set(0, 0, 0);
  sound.place('wood');
  toast(T`Move or jump to get up`, 1500);
}
function standUp() {
  const s = seated;
  seated = null;
  if (!s) return;
  const [dx, dz] = FACING_DIRS[BLOCKS[world.get(s.x, s.y, s.z)]?.facing ?? 0];
  const fx = s.x + dx, fz = s.z + dz;
  if (!world.isSolid(fx, s.y, fz) && !world.isSolid(fx, s.y + 1, fz)) player.spawn(fx + 0.5, s.y, fz + 0.5);
  else player.spawn(s.x + 0.5, s.y + 1, s.z + 0.5);
}
function followSeat() {
  const s = seated;
  if (!isChair(world.get(s.x, s.y, s.z)) || controls.jump || Math.abs(controls.moveX) + Math.abs(controls.moveZ) > 0.3) { standUp(); return; }
  player.pos.set(s.x + 0.5, s.y - 0.3, s.z + 0.5);
  player.vel.set(0, 0, 0);
  player.onGround = true;
  player.updateWaterState();
}

// ---------- rails and minecarts ----------
// A rail you place joins up to two rails beside it (or a block higher or lower, as a slope), preferring
// ones already pointing at it, and they bend round to meet it.
function railNeighbour(x, y, z, d) {
  const [dx, dz] = FACING_DIRS[d];
  for (const dy of [0, 1, -1]) if (isRail(world.get(x + dx, y + dy, z + dz))) return [x + dx, y + dy, z + dz, dy];
  return null;
}
const joinedEnds = (x, y, z) => BLOCKS[world.get(x, y, z)].rail.ends.filter((d) => railBeyond(world, x, y, z, d));
function placeRail(x, y, z, powered) {
  const cands = [];
  for (let d = 0; d < 4; d++) {
    const n = railNeighbour(x, y, z, d);
    if (!n) continue;
    const nr = BLOCKS[world.get(n[0], n[1], n[2])].rail;
    const pointsHere = (nr.all ?? nr.ends).includes((d + 2) % 4);
    if (pointsHere || joinedEnds(n[0], n[1], n[2]).length < 2) cands.push({ d, n, dy: n[3], pri: pointsHere ? 0 : 1 });
  }
  cands.sort((a, b) => a.pri - b.pri);
  let pick = cands.slice(0, 2);
  const straight = (a, b) => (a + 2) % 4 === b;
  if (pick.length === 2 && powered && !straight(pick[0].d, pick[1].d)) pick = pick.slice(0, 1); // powered (and electric) rails don't bend
  const up = pick.find((c) => c.dy === 1);
  if (up) pick = [up, ...pick.filter((c) => c !== up && straight(c.d, up.d))]; // a slope runs straight
  let ends;
  if (pick.length === 2) ends = [pick[0].d, pick[1].d];
  else if (pick.length === 1) ends = [pick[0].d, (pick[0].d + 2) % 4];
  else { const f = (facingTowardPlayer(x, z) + 2) % 4; ends = [f, (f + 2) % 4]; }
  world.setBlock(x, y, z, railId(ends, up && !powered ? up.d : -1, powered));
  for (const c of pick) {
    const [nx, ny, nz, dy] = c.n;
    const nr = BLOCKS[world.get(nx, ny, nz)].rail, back = (c.d + 2) % 4;
    if (nr.loader || nr.junction) continue; // loader rails stay straight, switch rails stay as they are
    if (nr.ends.includes(back) && (dy !== -1 || nr.slope === back)) continue; // already joined
    const keep = joinedEnds(nx, ny, nz).find((e) => e !== back);
    const nends = keep === undefined ? [back, (back + 2) % 4] : [keep, back];
    if (straight(nends[0], nends[1]) || !nr.powered) {
      const slope = dy === -1 && straight(nends[0], nends[1]) && !nr.powered ? back : -1; // a lower rail slopes up to meet this one
      if (dy === -1 && slope < 0) continue;
      world.setBlock(nx, ny, nz, railId(nends, slope, nr.electric ? 'electric' : nr.powered));
    }
  }
}

// A switch rail: its stem and straight run follow the rails already there (a straight line through it),
// and its branch goes off toward a third rail beside it; with none, it runs the way you're looking and
// branches to the right.
function placeSwitchRail(x, y, z) {
  const near = [0, 1, 2, 3].filter((d) => railNeighbour(x, y, z, d));
  const f = facingTowardPlayer(x, z);
  let stem = f, branch = (f + 3) % 4;
  const line = [0, 1].find((a) => near.includes(a) && near.includes(a + 2));
  const side = near.find((e) => line !== undefined && e % 2 !== line % 2);
  if (side !== undefined) {
    // a straight line with a rail off to one side: the stem is the end of the line nearer you
    stem = f % 2 === line % 2 ? f : line;
    branch = side;
  } else if (line === undefined && near.length >= 2) {
    // a corner: one way in, the other the branch
    const d = near.find((e) => e % 2 !== near[0] % 2);
    if (d !== undefined) { stem = near[0]; branch = d; }
  } else if (line !== undefined) stem = f % 2 === line % 2 ? f : line;
  world.setBlock(x, y, z, switchRailId(stem, branch, signalAt(x, y, z)));
  // the rails beside it turn to meet it
  for (const d of [stem, (stem + 2) % 4, branch]) {
    const n = railNeighbour(x, y, z, d);
    if (!n || n[3] !== 0) continue;
    const nr = BLOCKS[world.get(n[0], n[1], n[2])].rail, back = (d + 2) % 4;
    if (nr.loader || nr.junction || nr.powered || nr.ends.includes(back)) continue;
    const keep = joinedEnds(n[0], n[1], n[2]).find((e) => e !== back);
    world.setBlock(n[0], n[1], n[2], railId(keep === undefined ? [back, d] : [keep, back]));
  }
}

// ---------- boats and balloons ----------
// Put a boat on the water you're looking at, or a balloon on the block you're looking at.
function waterInSight() {
  const eye = player.eye, d = player.lookDir();
  for (let t = 0.5; t <= REACH; t += 0.25) {
    const x = Math.floor(eye.x + d.x * t), y = Math.floor(eye.y + d.y * t), z = Math.floor(eye.z + d.z * t);
    if (world.isWater(x, y, z)) return [x, y, z];
    if (world.isSolid(x, y, z)) return null;
  }
  return null;
}
function openBoatChest(v) {
  sound.click();
  openStation(0, 0, 0, { store: v.store, title: T`Chest Boat` });
}
function putVehicle(kind, chest = false, fast = false) {
  if (kind === 'boat') {
    const w = waterInSight();
    if (!w) { toast(T`Put a boat on water`, 1500); return false; }
    let y = w[1];
    while (world.isWater(w[0], y + 1, w[2])) y++;
    vehicles.add('boat', w[0] + 0.5, y + 0.55, w[2] + 0.5, player.yaw + Math.PI, 0, chest ? newBoatStore() : null, fast);
  } else {
    if (!target) return false;
    const { x, y, z } = target;
    if (vehicles.blocked(world, x + 0.5, y + 1, z + 0.5, 0.5, 2.6)) { toast(T`There isn't room for a balloon there`, 1500); return false; }
    vehicles.add('balloon', x + 0.5, y + 1, z + 0.5, player.yaw);
  }
  sound.place('wood');
  return true;
}
// (gaps A) a lily pad floats on the water you look at
function floatLily() {
  const w = waterInSight();
  if (!w) { toast(T`Float a lily pad on still water`, 1500); return; }
  let y = w[1];
  while (world.isWater(w[0], y + 1, w[2])) y++;
  if (world.get(w[0], y + 1, w[2]) !== AIR) return;
  world.setBlock(w[0], y + 1, w[2], LILY_PAD);
  inventory.consumeHeld();
  sound.place('grass');
}
function boardVehicle(v) {
  if (vehicles.list.some((o) => o !== v && o === boarded)) return;
  boarded = v;
  player.vel.set(0, 0, 0);
  sound.place('wood');
  toast(v.sail ? T`Hold forward to sail the way you look: fastest with the wind behind you, slowest into it. The wind is from the ${windFrom()} today. Open the hold with 🎒. Tap to get out.`
    : v.kind === 'boat' ? T`Hold forward to row the way you look, back to slow down. Tap to get out.${v.store ? T` Open the chest with 🎒.` : ''}`
    : T`Jump to rise, sneak to sink, and move as you walk. The burner uses coal or charcoal from your inventory. Tap to get out.`, 3500);
}
function leaveVehicle() {
  if (!boarded) return;
  const v = boarded;
  boarded = null;
  // step out onto land beside a boat if there is some, otherwise just stand up in it
  if (v.kind === 'boat') {
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
      const x = Math.floor(v.pos.x) + dx, z = Math.floor(v.pos.z) + dz;
      for (let y = Math.floor(v.pos.y) + 1; y >= Math.floor(v.pos.y) - 1; y--) {
        if (world.isSolid(x, y, z) && !world.isWater(x, y, z) && !world.isSolid(x, y + 1, z) && !world.isSolid(x, y + 2, z) && !world.isWater(x, y + 1, z)) { player.spawn(x + 0.5, y + 1, z + 0.5); return; }
      }
    }
  }
  player.spawn(v.pos.x, v.pos.y + (v.kind === 'boat' ? 0.6 : 0.15), v.pos.z);
}
function followVehicle() {
  if (!vehicles.list.includes(boarded)) { boarded = null; return; }
  player.pos.set(boarded.pos.x, boarded.pos.y + (boarded.kind === 'boat' ? 0.1 : 0.12), boarded.pos.z);
  player.vel.set(0, 0, 0);
  player.onGround = true;
  player.updateWaterState();
  fallTop = null;
}
// (next Ca) The wind a sailing ship runs before: a new quarter each day, veering a little through it. (Taken from the
// day and the time, so everyone in a shared world feels the same wind.) It blows toward this angle, in a boat's
// sense of yaw (along +x at π/2, +z at 0).
function windAngle() {
  const h = Math.sin(day * 12.9898 + 4.1) * 43758.5453;
  return (h - Math.floor(h)) * Math.PI * 2 + Math.sin(sky.time * Math.PI * 2) * 0.5 + (weather.storm ? Math.sin(sky.time * 90) * 0.3 : 0);
}
const windFrom = () => { const a = windAngle(); return pointName(-Math.sin(a), -Math.cos(a)); };
// The balloon's burner: a piece of coal or charcoal from your inventory.
function burnCoal() {
  if (creative) return true;
  for (const id of [COAL, CHARCOAL]) if (inventory.count(id) > 0) { inventory.remove(id, 1); return true; }
  toast(T`The balloon's burner is out of fuel: carry coal or charcoal`, 2500);
  return false;
}

// ---------- ziplines ----------
// Lines between pairs of zipline posts; tap a post holding a grappling hook to slide to the other end.
const zips = []; // { ends: [ax, ay, az, bx, by, bz], line }
let zipStart = null; // the first post you tapped with a rope
const zipTop = (x, y, z) => new THREE.Vector3(x + 0.5, y + 0.9, z + 0.5);
function drawZip(z) {
  const a = zipTop(...z.ends.slice(0, 3)), b = zipTop(...z.ends.slice(3)), len = a.distanceTo(b), pts = [];
  for (let i = 0; i <= 16; i++) { const k = i / 16; pts.push(a.clone().lerp(b, k).add(new THREE.Vector3(0, -Math.sin(k * Math.PI) * len * 0.03, 0))); }
  z.line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x3a3226 }));
  scene.add(z.line);
}
function loadZips(list) {
  for (const z of zips) { scene.remove(z.line); z.line.geometry.dispose(); }
  zips.length = 0; zipStart = null;
  for (const e of Array.isArray(list) ? list : []) if (Array.isArray(e) && e.length === 6 && e.every(Number.isFinite)) { const z = { ends: e.map(Math.floor) }; zips.push(z); drawZip(z); }
}
const zipsAt = (x, y, z) => zips.filter((l) => (l.ends[0] === x && l.ends[1] === y && l.ends[2] === z) || (l.ends[3] === x && l.ends[4] === y && l.ends[5] === z));
function linkZip(x, y, z) {
  if (!zipStart || world.get(...zipStart) !== ZIP_POST) { zipStart = [x, y, z]; toast(T`Now tap another zipline post to run the rope to`, 2000); return; }
  const [sx, sy, sz] = zipStart;
  zipStart = null;
  const d = Math.hypot(x - sx, y - sy, z - sz);
  if (d < 1) { toast(T`Tap a different post`, 1500); return; }
  if (d > ZIP_REACH) { toast(T`A zipline can be at most ${ZIP_REACH} blocks long`, 2000); return; }
  if (zipsAt(sx, sy, sz).some((l) => zipsAt(x, y, z).includes(l))) { toast(T`Those posts are already joined`, 1500); return; }
  const l = { ends: [sx, sy, sz, x, y, z] };
  zips.push(l); drawZip(l);
  inventory.consumeHeld();
  sound.place('wool');
  toast(T`Zipline up! Tap a post holding a grappling hook to slide along it`, 2500);
}
// Breaking a post takes its lines down: their ropes come back.
function unlinkZips(x, y, z) {
  const gone = zipsAt(x, y, z);
  for (const l of gone) { scene.remove(l.line); l.line.geometry.dispose(); zips.splice(zips.indexOf(l), 1); }
  return gone.length ? [[ZIP_LINE, gone.length]] : [];
}
function startZip(x, y, z, cable = false) {
  const lines = zipsAt(x, y, z);
  if (!lines.length) { toast(T`That post has no zipline: join it to another with a zipline rope`, 2000); return; }
  // the line that runs most nearly the way you're looking
  const look = player.lookDir(), here = zipTop(x, y, z);
  const other = (l) => (l.ends[0] === x && l.ends[1] === y && l.ends[2] === z ? l.ends.slice(3) : l.ends.slice(0, 3));
  const best = lines.map((l) => ({ l, to: other(l) })).sort((a, b) => zipTop(...b.to).sub(here).normalize().dot(look) - zipTop(...a.to).sub(here).normalize().dot(look))[0];
  const from = here, to = zipTop(...best.to);
  zipping = { from, to, end: best.to, len: from.distanceTo(to), d: 0, speed: cable ? CABLE_SPEED : 4, cable };
  if (cable) { gondola.visible = true; toast(T`Off you go! (sneak to get out)`, 1800); }
  sound.swish?.();
}
function letGoZip() { zipping = null; gondola.visible = false; player.vel.set(0, 0, 0); }
function tickZip(dt) {
  const z = zipping;
  if (controls.down || dead) { letGoZip(); return; }
  const drop = (z.from.y - z.to.y) / Math.max(1, z.len);
  if (!z.cable) z.speed = Math.max(4, Math.min(16, z.speed + drop * 14 * dt));
  z.d = Math.min(z.len, z.d + z.speed * dt);
  const k = z.d / z.len, p = z.from.clone().lerp(z.to, k);
  p.y -= Math.sin(k * Math.PI) * z.len * 0.03 + (z.cable ? 2.9 : 2.0); // hanging under the rope (in the gondola, lower)
  player.pos.copy(p);
  if (z.cable) {
    const lit = Math.max(0.3, lightUniforms.uDay.value);
    for (const [m, c] of gondola.userData.mats) m.color.copy(c).multiplyScalar(lit);
    gondola.position.set(p.x, p.y - 0.06, p.z); gondola.rotation.y = Math.atan2(z.to.x - z.from.x, z.to.z - z.from.z); }
  player.vel.set(0, 0, 0);
  fallTop = null;
  if (z.d < z.len) return;
  // off at the far post: step down beside it, back toward where you came from
  zipping = null; gondola.visible = false;
  const [ex, ey, ez] = z.end, back = z.from.clone().sub(z.to).setY(0).normalize();
  let fx = Math.floor(ex + 0.5 + back.x * 1.1), fz = Math.floor(ez + 0.5 + back.z * 1.1), fy = ey;
  while (fy < ey + 4 && (world.isSolid(fx, fy, fz) || world.isSolid(fx, fy + 1, fz))) fy++;
  player.spawn(fx + 0.5, fy, fz + 0.5);
  sound.place('wool');
}

function getInCart(cart) {
  riding = cart;
  player.vel.set(0, 0, 0);
  sound.place('stone');
  toast(T`Hold forward to push off, back to brake. Tap to get out.`, 2500);
  achieve('cart');
}
function getOutOfCart() {
  if (!riding) return;
  player.spawn(riding.pos.x, riding.pos.y + 0.7, riding.pos.z);
  riding = null;
}
// Sit in the cart: you go where it goes.
function followCart() {
  if (!carts.carts.includes(riding)) { riding = null; return; }
  player.pos.set(riding.pos.x, riding.pos.y - 0.32, riding.pos.z);
  player.vel.set(0, 0, 0);
  player.onGround = true;
  player.updateWaterState();
}

// ---------- signs ----------
let signAt = null; // the sign being written on
function editSign(x, y, z) {
  signAt = { x, y, z };
  paused = true;
  controls.reset();
  document.exitPointerLock?.();
  $('sign-text').value = signs.get(x, y, z);
  $('sign-edit').classList.remove('hidden');
  setTimeout(() => $('sign-text').focus(), 50);
}
function closeSign() {
  if (!signAt) return;
  const { x, y, z } = signAt;
  if (isSign(world.get(x, y, z))) signs.set(x, y, z, $('sign-text').value);
  signAt = null;
  $('sign-text').blur();
  $('sign-edit').classList.add('hidden');
  paused = false;
  saveGame();
}
$('btn-sign-done').addEventListener('click', closeSign);
$('sign-text').addEventListener('input', (e) => {
  // keep to 4 lines of 16 letters as you type
  const lines = e.target.value.split('\n');
  if (lines.length > 4 || lines.some((l) => l.length > 16)) {
    const pos = e.target.selectionStart;
    e.target.value = lines.slice(0, 4).map((l) => l.slice(0, 16)).join('\n');
    e.target.selectionStart = e.target.selectionEnd = Math.min(pos, e.target.value.length);
  }
});

// Placing a machine taken up with the spanner puts back what was inside it.
function place() {
  if (photoMode) return;
  const before = inventory.held();
  const pk = before?.pack > 0 && isBlock(before.id) ? before.pack : 0;
  const at = target && { x: target.x + target.nx, y: target.y + target.ny, z: target.z + target.nz };
  const was = at && world.get(at.x, at.y, at.z), had = before && isBlock(before.id) ? inventory.count(before.id) : -1;
  const why = before?.id === FOUNDING_STONE && at ? cantFound(at.x, at.z) : null;
  const refused = mpRefused, held0 = before ? inventory.count(before.id) : 0;
  if (modUse(before)) return; // (E8: a mod's item, or a mod's block tapped)
  placeRec = ghosts.size ? [] : null;
  try { placeInner(); } finally {
    const rec = placeRec;
    placeRec = null;
    if (rec) for (const [x, y, z] of rec) snapToGhost(x, y, z); // (F3)
  }
  if (at && world.get(at.x, at.y, at.z) !== was && world.get(at.x, at.y, at.z) !== AIR) modEmit('blockPlaced', { x: at.x, y: at.y, z: at.z, id: world.get(at.x, at.y, at.z) });
  if (mpRefused > refused) { // (E1: set down in a protected area: it stays in your hand)
    const lost = before ? held0 - inventory.count(before.id) : 0;
    if (lost > 0 && !creative) inventory.add(before.id, lost);
    mpProtectedToast();
    return;
  }
  if (before?.id === FOUNDING_STONE && at && was !== FOUNDING_STONE && world.get(at.x, at.y, at.z) === FOUNDING_STONE) {
    // (set down where it can't be: it comes straight back up)
    if (why) { net.capture++; try { world.setBlock(at.x, at.y, at.z, was ?? 0); } finally { net.capture--; } if (!creative) inventory.add(FOUNDING_STONE, 1); toast(why, 3000); }
    else foundSettlement(at.x, at.y, at.z);
  }
  if (at && had > 0 && !pk && !creative) builtSkill(before.id, had, was, at);
  if (!pk || (inventory.slots[inventory.selected] === before && before.count > 0)) return;
  const there = at && world.get(at.x, at.y, at.z);
  if (there && ((BLOCKS[there].variantOf || there) === before.id || BLOCKS[there].drop === before.id)) unpack(at.x, at.y, at.z, pk);
  else if (at) unpack(at.x, at.y, at.z, pk); // (spills what was inside)
}
function placeInner() {
  if (paused) return;
  const held = inventory.held();
  if (isRod(held?.id)) { useRod(held.id); return; }
  // with the bow in hand a tap always shoots (a quick, short shot), whatever you're looking at
  if (held?.id === BOW) { shootArrow(Math.max(0.25, Math.min(1, bowCharge / FULL_DRAW))); bowCharge = 0; return; }
  if (held?.id === CROSSBOW) { if (held.loaded) fireCrossbow(); else toast(T`Hold to wind the crossbow (it takes an arrow)`, 1600); return; }
  if (riding) { getOutOfCart(); return; }
  if (ridingMob) { dismount(); return; }
  if (boarded) { leaveVehicle(); return; }
  if (zipping) { letGoZip(); return; }
  if (targetCart) {
    const c = targetCart.cart;
    if (c.loco && (held?.id === COAL || held?.id === CHARCOAL)) {
      // stoke the locomotive's firebox
      const n = held.count;
      c.loco.coal += n; c.loco.running = true;
      takeFromHeld(n);
      sound.crackle(1);
      toast(T`The locomotive has ${c.loco.coal} coal${c.loco.burn > 0 ? T` and a fire going` : ''}`, 1800);
      return;
    }
    if (c.store) { sound.click(); openStation(c.x, c.y, c.z, c); } else getInCart(c);
    return;
  }
  if (targetVehicle) { if (targetVehicle.v.store && controls.down) openBoatChest(targetVehicle.v); else boardVehicle(targetVehicle.v); return; }
  if (held && ITEMS[held.id]?.vehicle && putVehicle(ITEMS[held.id].vehicle, ITEMS[held.id].chest, ITEMS[held.id].sail ? 2 : ITEMS[held.id].fast)) { inventory.consumeHeld(); return; }
  if (held?.id === LILY_PAD) { floatLily(); return; }
  if (held?.id === ZIP_LINE && target?.id === ZIP_POST) { linkZip(target.x, target.y, target.z); return; }
  if (held?.id === GRAPPLE && target?.id === ZIP_POST) { startZip(target.x, target.y, target.z); return; }
  if (held?.id === CABLE_CAR && target?.id === ZIP_POST) { startZip(target.x, target.y, target.z, true); return; }
  if (swatBat()) return;
  if (targetPlayer) { hitPlayer(); return; }
  if (targetMob) { hitMob(); return; }
  if (held?.id === WHISTLE) { blowWhistle(); return; } // (E6)
  if (held?.id === LOCOMOTIVE && target && isRail(target.id)) {
    if (carts.add(world, target.x, target.y, target.z, player.lookDir(), false, true)) {
      inventory.consumeHeld(); sound.place('stone');
      toast(T`Tap the locomotive with coal to fire it up`, 2500);
    }
    return;
  }
  if ((held?.id === MINECART || held?.id === STORAGE_CART) && target && isRail(target.id)) {
    if (carts.add(world, target.x, target.y, target.z, player.lookDir(), held.id === STORAGE_CART)) { inventory.consumeHeld(); sound.place('stone'); }
    return;
  }
  if (held?.id === COPY_WAND) { useWand(); return; }
  if (held?.id === BLUEPRINT) { useBlueprint(held); return; } // (F3)
  if (held?.id === PAINT_ROLLER) { useRoller(held, target); return; } // (F4)
  if (held?.id === CHART && !(target && target.id === CARTOGRAPHY_TABLE)) { readChart(held); return; } // (F5)
  if (held?.id === BLUEPRINT_BOOK) { openBpBook(held); return; }
  if (held?.id === DRIVE_BELT) { useDriveBelt(); return; }
  if (held && isBackpack(held.id)) { openBackpack(held); return; }
  // (E2) writing and music
  const e2At = target && (isLectern(target.id) || isMusicBox(target.id) || target.id === PRINTING_PRESS);
  if (held?.id === BOOK_QUILL && !e2At) { openBookEdit(held); return; }
  if (held?.id === WRITTEN_BOOK && held.doc && !e2At) { openBookRead(held.doc); return; }
  if (held?.id === MUSIC_ROLL && held.doc && !e2At) { previewRoll(held); return; }
  if (held && INSTRUMENT_OF[held.id] && !(target && isNoteBlock(target.id))) { openPlay(INSTRUMENT_OF[held.id]); return; }
  if (held?.id === BOOK) { openGuide(); return; }
  if (held && ITEMS[held.id]?.skillBook) { readSkillBook(held.id); return; }
  if (held?.id === JOURNAL) { openJournal(held); return; }
  if (held?.id === REMOTE_ORDERER) { useOrderer(target); return; }
  if (held?.id === TREASURE_MAP) { readTreasureMap(held); return; }
  if (held?.id === BK.SEA_CHART) { readSeaChart(); return; }
  if (held?.id === BK.WEATHER_CHARM) { useWeatherCharm(); return; } // (F6)
  if (held?.id === DETONATOR) { useDetonator(held, target); return; }
  if (held?.id === FIREWORK) { const l = player.lookDir(); fireworks.launch(player.pos.x + l.x * 1.2, player.pos.y + 1, player.pos.z + l.z * 1.2); sound.fuse(); inventory.consumeHeld(); return; }
  if (held?.id === FERTILISER && target && fertilise(target.x, target.y, target.z)) { inventory.consumeHeld(); return; }
  if (held?.id === GRAPPLE) { if (grapple) releaseGrapple(); else throwGrapple(); return; }
  if (held?.id === SPANNER && target && spannerTurn(target.x, target.y, target.z)) return;
  // tap a belt or hopper with an item (not a block, or a tool) to put it in: one on a belt, the lot into a hopper
  if (target && held && !isBlock(held.id) && !ITEMS[held.id]?.tool && (BLOCKS[target.id].belt || BLOCKS[target.id].hopper || BLOCKS[target.id].elevator)) {
    const n = machines.insert(world, stations, target.x, target.y, target.z, held, BLOCKS[target.id].belt ? 1 : held.count, false);
    if (n) { takeFromHeld(n); sound.place('wool'); } else toast(BLOCKS[target.id].belt ? T`The belt is full there` : T`That hopper has nowhere to put it`, 1500);
    return;
  }
  if (target && (target.id === TABLE || target.id === CHURN)) { sound.click(); openInventory(target.id); return; }
  if (target) {
    const { x: tx, y: ty, z: tz, id: tid } = target;
    if (held?.id === MAP && (isSign(tid) || isBed(tid))) { toggleWaypoint(tx, ty, tz, tid); return; }
    if (isBed(tid)) { useBed(tx, ty, tz); return; }
    if (isDoor(tid)) { toggleDoor(tx, ty, tz); return; }
    if (isCurtain(tid)) { toggleCurtain(tx, ty, tz); return; }
    if (isGate(tid) || isTrapdoor(tid)) { toggleHatch(tx, ty, tz); return; }
    if (BLOCKS[tid].switch === 'lever') { setSwitch(tx, ty, tz, !BLOCKS[tid].on); return; }
    if (tid === LP_TABLE && !(held && isBlock(held.id))) { openLogistics(tx, ty, tz, 'order'); return; }
    if (BLOCKS[tid].shape === 'lpipe' && !(held && isBlock(held.id))) { logistics.add(tx, ty, tz); openLogistics(tx, ty, tz, 'pipe'); return; }
    if (tid === DRONE_PAD && !(held && isBlock(held.id))) { logistics.add(tx, ty, tz); openLogistics(tx, ty, tz, 'pipe'); return; }
    if (tid === LP_POWER && !(held && isBlock(held.id))) { toast(`${logistics.status(tx, ty, tz)} ${electric.statusAt(tx, ty, tz)}`, 3000); return; }
    if (BLOCKS[tid].stable && (held?.id === HAY_BALE || held?.id === WHEAT)) { stockStable(tx, ty, tz, held.id); return; }
    if (BLOCKS[tid].stable && !(held && isBlock(held.id))) { useStable(tx, ty, tz); return; }
    if (BLOCKS[tid].hearth) {
      if (held && HEARTH_FUEL[held.id]) { feedHearth(tx, ty, tz, held); return; }
      if (!(held && isBlock(held.id))) {
        const left = hearths.get(`${tx},${ty},${tz}`);
        toast(left ? T`The fire will burn for ${hearthTime(left)}` : T`Tap the fireplace with logs, planks, sticks or coal to light it`, 2000);
        return;
      }
    }
    if ((BLOCKS[tid].sensor === 'radio' || BLOCKS[tid].sensor === 'radiotx') && !(held && isBlock(held.id))) {
      const ch = machines.nextChannel(tx, ty, tz);
      sound.click();
      toast(T`${BLOCKS[tid].sensor === 'radio' ? T`Radio receiver` : T`Radio transmitter`}: channel ${ch}`, 1500);
      return;
    }
    if (BLOCKS[tid].logic && !(held && isBlock(held.id))) { useLogic(tx, ty, tz, BLOCKS[tid]); return; }
    if (BLOCKS[tid].switch === 'button') { setSwitch(tx, ty, tz, true); pressedButtons.set(lampKey(tx, ty, tz), 1.5); return; }
    if (isFrame(tid)) { useFrame(tx, ty, tz, held); return; }
    if (isCamera(tid) && !(held && isBlock(held.id))) { tiltCamera(tx, ty, tz, tid); return; }
    if (isMonitor(tid) && !(held && isBlock(held.id))) { tuneMonitor(tx, ty, tz); return; }
    if (isRecordPlayer(tid) && !(held && isBlock(held.id))) { useRecordPlayer(tx, ty, tz, tid); return; }
    if (isNoteBlock(tid) && !(held && isBlock(held.id))) { tuneNoteBlock(tx, ty, tz, tid); return; }
    if (isLectern(tid) && !(held && isBlock(held.id))) { useLectern(tx, ty, tz, tid, held); return; }
    if (isMusicBox(tid) && !(held && isBlock(held.id))) { useMusicBox(tx, ty, tz, tid, held); return; }
    if (tid === PRINTING_PRESS && !(held && isBlock(held.id))) { usePress(held); return; }
    if (tid === LOOM && !(held && isBlock(held.id))) { openLoom(held); return; }
    if (tid === CARTOGRAPHY_TABLE && !(held && isBlock(held.id))) { openCarto(); return; } // (F5)
    if (tid === WAYGATE && !(held && isBlock(held.id))) { useGate(tx, ty, tz, held); return; }
    if (isStand(tid) && !(held && isBlock(held.id) && !ITEMS[held.id]?.armour)) { useStand(tx, ty, tz); return; }
    if (isDisplay(tid) && target.ny === 1 && (frames.get(tx, ty, tz) || (held && !isBlock(held.id)))) { useDisplay(tx, ty, tz, held); return; }
    if (isChair(tid) && !(held && isBlock(held.id))) { sitOn(tx, ty, tz); return; }
    if (potOf(tid) >= 0 && usePot(tx, ty, tz, tid, held)) return;
    if (held?.id === BEE_SCOOP && BLOCKS[tid].hive >= 0) { scoopHive(tx, ty, tz, tid); return; }
    if (BLOCKS[tid].tap >= 0 && !(held && isBlock(held.id))) { useTap(tx, ty, tz, tid); return; }
    if (BLOCKS[tid].apiary && (held?.id === GLASS_BOTTLE || !held || !isBlock(held.id))) {
      // an apiary: take the comb and wax by hand (and a bottle of honey too, if you hold a bottle)
      const lv = BLOCKS[tid].hive;
      if (lv >= MAX_APIARY) {
        world.setBlock(tx, ty, tz, APIARY);
        if (held?.id === GLASS_BOTTLE) { inventory.consumeHeld(); giveDrops([[honeyAt(tx, ty, tz), 1], [HONEYCOMB, 2], [BEESWAX, 2]]); }
        else giveDrops([[HONEYCOMB, 3], [BEESWAX, 2]]);
        sound.pop();
        toast(T`You take the frames of comb from the apiary`, 1500);
      } else toast(T`The bees are filling the frames (${lv}/${MAX_APIARY})`, 2000);
      return;
    }
    if (BLOCKS[tid].hive >= 0 && (held?.id === GLASS_BOTTLE || !held || !isBlock(held.id))) {
      const lv = BLOCKS[tid].hive;
      if (held?.id === GLASS_BOTTLE && lv >= MAX_HONEY) {
        world.setBlock(tx, ty, tz, BEE_HIVE);
        inventory.consumeHeld();
        const hid = honeyAt(tx, ty, tz);
        giveDrops([[hid, 1]]);
        sound.splash(false);
        toast(hid === HONEY_BOTTLE ? T`You fill a bottle with wildflower honey` : T`You fill a bottle with ${itemName(hid).toLowerCase()}`, 1800);
      } else toast(lv >= MAX_HONEY ? T`The hive is full of honey: tap it holding a glass bottle` : T`The bees are making honey (${lv}/${MAX_HONEY})`, 2000);
      return;
    }
    if (tid === ENCHANT_ALTAR) { openAltar(tx, ty, tz); return; }
    if (BLOCKS[tid].bell) { ringBell(tx, tz, held); return; }
    if (BLOCKS[tid].signpost) { readSignpost(tx, tz); return; }
    if (BLOCKS[tid].wagon) { openWagon(tx, tz); return; }
    if (BLOCKS[tid].tavern) { openTavern(tx, tz); return; }
    if (tid === SLUICE_WHEEL) { workLock(tx, ty, tz); return; }
    if (tid === LOG && held?.id === TORCH && lightCharcoalPile(tx, ty, tz, [target.nx, target.ny, target.nz])) return;
    if (tid === CHOC_MOULD || mouldFill(tid)) { useMould(tx, ty, tz, tid, held); return; }
    if (tid >= CHOC_CAKE && tid < CHOC_CAKE + CAKE_SLICES && !(held && isBlock(held.id))) { eatCakeSlice(tx, ty, tz, tid); return; }
    if (BLOCKS[tid].fruit?.ripe) {
      // pick the fruit off a fruit tree's leaves
      const f = BLOCKS[tid].fruit;
      world.setBlock(tx, ty, tz, f.bare);
      sound.breakBlock('leaves');
      giveDrops([[f.item, 1 + (Math.random() < 0.3 ? 1 : 0)]]);
      return;
    }
    if (tid === BERRY_BUSH + 1) {
      world.setBlock(tx, ty, tz, BERRY_BUSH);
      sound.breakBlock('leaves');
      giveDrops([[BERRIES, 2 + (Math.random() < 0.5 ? 1 : 0)]]);
      return;
    }
    if (held && ITEMS[held.id]?.dye !== undefined && dyeBlock(tx, ty, tz, ITEMS[held.id].dye)) return;
    if (isLamp(tid)) { useLamp(tx, ty, tz, held); return; }
    if (isSign(tid)) { editSign(tx, ty, tz); return; }
    if (tid === BLAST_CHARGE) { lightFuse(tx, ty, tz); toast(T`The fuse is lit! Stand back…`, 1500); return; }
    if ((tid === DEMO_CHARGE || tid === DEMO_CHARGE + 1) && held?.id !== DETONATOR) { toast(T`A demolition charge has no fuse: link it to a detonator`, 2000); return; }
    if (tid === ANVIL) { useAnvil(); return; }
    if (tid === GRAVE) { openGrave(tx, ty, tz); return; }
    if (tid >= STAR_ALTAR && tid <= STAR_ALTAR + 2) { useStarAltar(tx, ty, tz, tid, held); return; }
    if (tid >= BK.SPIRE_CROWN && tid <= BK.SPIRE_CROWN + 2) { useSpireCrown(tx, ty, tz, tid, held); return; } // (R5)
    if (tid === FOUNDING_STONE) { if (settlement && settlement.x === tx && settlement.y === ty && settlement.z === tz) openSettlement(); else toast(T`A founding stone: someone else's settlement`, 2000); return; }
    if (BLOCKS[tid].station === 'cauldron' && held?.id === WATER_BUCKET) {
      world.setBlock(tx, ty, tz, CAULDRON + 3);
      inventory.slots[inventory.selected] = { id: BUCKET, count: 1 };
      inventory.onChange();
      sound.splash(false);
      return;
    }
    if (tid === LOOT_CHEST) {
      // a dungeon chest: its loot is put in the first time it's opened
      const st = stations.get(tx, ty, tz, 'chest');
      rollLoot(tx, ty, tz).forEach(([id, n], i) => { st.inputs[i * 2 % st.inputs.length] = { id, count: n }; });
      const lore = loreBook(); if (lore) st.inputs[st.inputs.length - 1] = lore; // (E2) now and then, an old book
      world.setBlock(tx, ty, tz, CHEST);
    }
    if (stationKind(tid) && UPGRADES[held?.id]) { fitUpgrade(tx, ty, tz, held.id); return; }
    if (stationKind(tid)) { sound.click(); openStation(tx, ty, tz); return; }
    if (BLOCKS[tid].engine) {
      // feed a steam engine's firebox, or see how it's doing
      if (held && isFuel(held.id)) {
        const n = machines.insert(world, stations, tx, ty, tz, held.id, held.count, true);
        if (n) { inventory.remove(held.id, n); sound.place('stone'); toast(T`Steam engine: ${machines.engineText(tx, ty, tz)}`, 2000); achieve('engine'); return; }
      }
      toast(T`Steam engine: ${machines.engineText(tx, ty, tz)}. ${kinetics.statusAt(tx, ty, tz)}`, 3000);
      return;
    }
    if (BLOCKS[tid].ejector && !(held && isBlock(held.id))) {
      sound.click();
      toast(machines.toggleEjector(tx, ty, tz) ? T`Ejector: throws a whole stack each time its signal comes on` : T`Ejector: throws one thing at a time while it gets a signal`, 2500);
      return;
    }
    if (BLOCKS[tid].tank) {
      // pour a bucket in, or fill an empty one; otherwise see what's in it
      const pour = { [WATER_BUCKET]: [WATER, 1, BUCKET], [BUCKET]: [WATER, -1, WATER_BUCKET], [LAVA_BUCKET]: [LAVA, 1, LEAD_BUCKET], [LEAD_BUCKET]: [LAVA, -1, LAVA_BUCKET] }[held?.id];
      if (pour) {
        if (machines.pourTank(world, tx, ty, tz, pour[0], pour[1])) {
          if (held.count > 1) { inventory.consumeHeld(); if (inventory.add(pour[2], 1)) toast(T`Inventory full: dropped at your feet`); }
          else { inventory.slots[inventory.selected] = { id: pour[2], count: 1 }; inventory.onChange(); }
          sound.splash(false);
        } else toast(pour[1] > 0 ? T`The tank is full, or holds the other liquid` : T`There's not a bucketful of that in the tank`, 2000);
        return;
      }
      if (!(held && isBlock(held.id))) { toast(T`Tank: ${machines.tankText(tx, ty, tz)}`, 2000); return; }
    }
    if (BLOCKS[tid].farm && !BLOCKS[tid].station && !(held && isBlock(held.id))) {
      const f = BLOCKS[tid].farm;
      const about = f === 'breaker' ? 'breaks the block in front of it each time its signal comes on' : f === 'placer' ? 'puts a block from the chest behind it in front of it each time its signal comes on'
        : machines.drillStatus(tx, ty, tz);
      toast(`${BLOCKS[tid].name}: ${about}`, 2500);
      return;
    }
    if (BLOCKS[tid].valve && !(held && isBlock(held.id))) { toast(T`Valve: ${signalAt(tx, ty, tz) ? T`open (it has a signal)` : T`shut: give it a signal to let liquid through`}`, 2000); return; }
    if (BLOCKS[tid].elevator && !(held && isBlock(held.id))) { toast(T`Bucket elevator: ${machines.liftStatus(world, kinetics, tx, ty, tz)}`, 2500); return; }
    if (BLOCKS[tid].sensor === 'gauge' && !(held && isBlock(held.id))) {
      const full = machines.toggleGauge(tx, ty, tz);
      sound.click();
      toast(full ? T`Storage gauge: signals when what it watches is full` : T`Storage gauge: signals while what it watches holds anything`, 2500);
      return;
    }
    const handFree = !(held && isBlock(held.id));
    if (isElectricLamp(tid) && handFree) {
      sound.click();
      const sig = electric.toggleLampMode(tx, ty, tz);
      toast(sig ? T`Electric lamp: comes on only while it has a signal (a lever, daylight sensor...)` : T`Electric lamp: always on while it has power`, 2500);
      return;
    }
    if (BLOCKS[tid].sensor === 'meter' && handFree) {
      sound.click();
      toast(machines.toggleMeter(tx, ty, tz) ? T`Power meter: signals while there's power to spare. ${electric.statusAt(tx, ty, tz)}` : T`Power meter: signals while the grid is short of power. ${electric.statusAt(tx, ty, tz)}`, 3000);
      return;
    }
    if (BLOCKS[tid].sensor === 'farm' && handFree) {
      const r = machines.farmReport(world, tx, ty, tz);
      sound.click();
      toast(r.total ? T`Farm controller: ${r.total} wheat within ${FARM_REACH} blocks, ${r.ripe} ripe and ${r.growing} growing. It signals once half is ripe.` : T`Farm controller: no wheat within ${FARM_REACH} blocks`, 3500);
      return;
    }
    if (BLOCKS[tid].sensor === 'barometer' && handFree) { // (F5)
      sound.click();
      if (controls.down) toast(machines.toggleDaylight(tx, ty, tz) ? T`Barometer: signals only when a storm is coming` : T`Barometer: signals when rain is coming`, 2500);
      else toast(T`Barometer: ${forecastText(tx, ty, tz)}`, 4000);
      return;
    }
    if (BLOCKS[tid].sensor === 'bell' && handFree) { ringBronzeBell(tx, ty, tz); return; } // (F6)
    if (BLOCKS[tid].sensor === 'vane' && handFree) { sound.click(); toast(vaneText(), 3000); return; } // (F5)
    if (BLOCKS[tid].sensor === 'daylight' && handFree) {
      sound.click();
      toast(machines.toggleDaylight(tx, ty, tz) ? T`Daylight sensor: signals by day` : T`Daylight sensor: signals at night (and in the dark under a roof)`, 2500);
      return;
    }
    if (BLOCKS[tid].counter && handFree) {
      sound.click();
      toast(T`Item counter: a pulse after every ${machines.cycleCounter(tx, ty, tz)} things that pass through it`, 2500);
      return;
    }
    if (BLOCKS[tid].quarry && handFree) { toast(T`Quarry: ${machines.quarryStatus(tx, ty, tz)}`, 3000); return; }
    if (BLOCKS[tid].pad && handFree) {
      const p = machines.padPartner(tx, ty, tz);
      toast(T`Teleport pad: ${p ? T`paired with ${p[0]}, ${p[1]}, ${p[2]}` : T`not paired: put down another pad`}. ${electric.statusAt(tx, ty, tz)}`, 3000);
      return;
    }
    if (tid === SPAWNER && handFree) { toast(T`Monster spawner: brings out creatures while you're near, unless it has a signal. Trap them with cactus, lava or a long drop and collect what they leave`, 4000); return; }
    if (BLOCKS[tid].electric && handFree) {
      // a generator or an electric lamp: how its electricity is doing
      const gen = BLOCKS[tid].electric.role === 'gen';
      toast(`${BLOCKS[tid].name}: ${electric.statusAt(tx, ty, tz)}${gen ? T`. Its shaft: ${kinetics.statusAt(tx, ty, tz)}` : ''}`, 3000);
      return;
    }
    if (BLOCKS[tid].machine || BLOCKS[tid].kinetic) {
      // tap a machine (or a wheel or windmill) to see how it's running
      const what = BLOCKS[tid];
      let msg = kinetics.statusAt(tx, ty, tz);
      if ((tid >= DRILL && tid <= DRILL + 4) || what.harvester) if (powerAt(tx, ty, tz) > 0) msg = machines.drillStatus(tx, ty, tz);
      if (!(held && isBlock(held.id))) { toast(`${what.name}: ${msg}`, 2500); return; } // (holding a block, you place it)
    }
  }
  // sugar cane in hand: plant it if you're aiming at a good spot beside water, otherwise eat it
  if (held?.id === SUGAR_CANE) {
    const ground = target && (target.id === SAND || target.id === GRASS || target.id === DIRT);
    const plantable = target && target.ny === 1 && world.get(target.x, target.y + 1, target.z) === AIR &&
      (target.id === SUGAR_CANE || (ground && waterBeside(target.x, target.y, target.z)));
    if (!plantable) { eatCane(); return; }
  }
  if (held?.id === BK.HUSH_LANTERN) { useHushLantern(); return; }
  if (held?.id === BUCKET || held?.id === WATER_BUCKET || held?.id === BK.QUIET_BUCKET) { useBucket(held.id); return; }
  if (held?.id === LEAD_BUCKET || held?.id === LAVA_BUCKET) { useLeadBucket(held.id); return; }
  // grapes on a trellis plant a vine; a carrot or potato aimed at the top of soil is planted, not eaten
  if (held?.id === GRAPES && target?.id === TRELLIS) {
    if (![GRASS, DIRT].includes(world.get(target.x, target.y - 1, target.z))) { toast(T`The trellis needs to stand on grass or dirt for a vine to grow`, 2000); return; }
    world.setBlock(target.x, target.y, target.z, GRAPE_VINE);
    notePlanting(target.x, target.y, target.z, GRAPE_VINE);
    sound.place('leaves'); inventory.consumeHeld(); return;
  }
  const plantsCrop = held && isCrop(ITEMS[held.id]?.places) && target?.ny === 1 && ([GRASS, DIRT].includes(target.id) || (target.id === SAND && BLOCKS[ITEMS[held.id].places].crop.sandy)) && world.get(target.x, target.y + 1, target.z) === AIR;
  if (held?.id === BANDAGE) { useBandage(); return; }
  if (held && !plantsCrop && (foodValue(held.id) || ITEMS[held.id]?.drink)) { eat(held.id); return; }
  if (held && ITEMS[held.id]?.tea) { drinkTea(held.id); return; }
  if (held?.id === PORTABLE_LAMP) { switchHandLamp(held); return; }
  if (held?.id === MAGNET_RING) { switchMagnet(held); return; }
  if (held && ITEMS[held.id]?.armour) { wearHeld(); return; }
  if (held && isClothes(held.id)) { wearHeldClothes(); return; } // (F7)
  if (!target || !held) return;
  if (held.id === ROPE_LADDER) { hangRopeLadder(target); return; }
  if (held.id === ROPE_BRIDGE) { layBridge(target); return; }
  // ladders and scaffolding tapped with more of the same grow upward from the top of the column
  if ((held.id === LADDER && BLOCKS[target.id].climb && target.id !== SCAFFOLD) || (held.id === SCAFFOLD && target.id === SCAFFOLD)) {
    let ty = target.y;
    while (ty < H - 1 && world.get(target.x, ty + 1, target.z) === target.id) ty++;
    if (ty >= H - 1 || world.get(target.x, ty + 1, target.z) !== AIR) return;
    world.setBlock(target.x, ty + 1, target.z, target.id);
    sound.place('wood');
    inventory.consumeHeld();
    return;
  }
  // what goes into the world: the block itself, or what an item plants (seeds -> young wheat)
  if (held.id === BANNER) { placeBanner(held); return; } // (E3)
  if (held.id === WAYGATE) { placeGate(); return; } // (E4)
  let id = isBlock(held.id) ? held.id : ITEMS[held.id]?.places;
  if (!id) return;
  const x = target.x + target.nx, y = target.y + target.ny, z = target.z + target.nz;
  let there = world.get(x, y, z);
  if (isTide(there)) there = AIR; // (F5: the tide gives way)
  if (!world.inBounds(x, y, z) || (there !== AIR && !isWaterId(there))) return;
  if (id === TORCH) {
    // torches need a solid block to stand on or hang from, and can't go underwater or on ceilings
    if (there !== AIR || target.ny < 0 || !BLOCKS[target.id].solid || isTorch(target.id)) return;
    if (target.ny === 0) id = TORCH_WALL_W + WALL_TORCH_DIRS.findIndex(([dx, dz]) => dx === -target.nx && dz === -target.nz);
  } else if (isWetId(id)) {
    // (v44) sea plants go underwater, on the bottom (kelp can also go on top of kelp)
    if (there !== WATER) { toast(T`Plant it underwater`); return; }
    const t = BLOCKS[target.id];
    if (target.ny !== 1 || !((t.solid && !t.transparent) || (id === KELP && target.id === KELP))) { toast(T`Plant it on the bottom`); return; }
  } else if (isWheat(id) || isCrop(id)) {
    // seeds go on top of grass or dirt
    if (there !== AIR || target.ny !== 1 || (target.id !== GRASS && target.id !== DIRT)) { toast(T`Plant seeds on top of grass or dirt`); return; }
  } else if (id === BERRY_BUSH) {
    if (there !== AIR || target.ny !== 1 || (target.id !== GRASS && target.id !== DIRT)) { toast(T`Plant berry bushes on top of grass or dirt`); return; }
  } else if (isFlower(id)) {
    if (there !== AIR || target.ny !== 1 || (target.id !== GRASS && target.id !== DIRT)) { toast(T`Plant flowers on top of grass or dirt`); return; }
  } else if (isVSlab(id)) {
    // (F4) a vertical slab stands against one side of the space: against the block you tap the side of,
    // or on the far side when you tap a top or bottom; a second one into the open half makes the full block
    const mat = BLOCKS[id].vslab.mat;
    const tv = BLOCKS[target.id].vslab;
    const dirOf = (dx, dz) => FACING_DIRS.findIndex(([a, b]) => a === dx && b === dz);
    if (tv && tv.mat === mat && target.ny === 0) {
      const [fx, fz] = FACING_DIRS[BLOCKS[target.id].facing];
      if (target.nx === -fx && target.nz === -fz) {
        if (player.overlapsBlock(target.x, target.y, target.z)) return;
        world.setBlock(target.x, target.y, target.z, SHAPE_MATS[mat].full);
        sound.place(BLOCKS[id].sound);
        inventory.consumeHeld();
        return;
      }
    }
    if (there !== AIR && !isWaterId(there)) return;
    let f;
    if (target.ny === 0) f = dirOf(-target.nx, -target.nz);
    else {
      const ld = player.lookDir();
      f = Math.abs(ld.x) > Math.abs(ld.z) ? dirOf(Math.sign(ld.x), 0) : dirOf(0, Math.sign(ld.z) || 1);
    }
    if (f < 0) f = 0;
    if (player.overlapsBlock(x, y, z)) return;
    id = vslabId(mat, f);
  } else if (isSlab(id)) {
    // a slab onto a slab of the same kind makes the full block; otherwise it goes in the top or bottom
    // half of the space, by where on the block you tap
    const s = BLOCKS[id].slab;
    const tslab = BLOCKS[target.id].slab;
    if (tslab && tslab.mat === s.mat && ((target.ny === 1 && !tslab.top) || (target.ny === -1 && tslab.top))) {
      world.setBlock(target.x, target.y, target.z, SHAPE_MATS[s.mat].full);
      sound.place(BLOCKS[id].sound);
      inventory.consumeHeld();
      return;
    }
    const hitY = player.eye.y + player.lookDir().y * target.t - target.y;
    const top = target.ny === -1 || (target.ny === 0 && hitY > 0.5);
    if (there !== AIR && !isWaterId(there)) return;
    const half = BLOCKS[slabId(s.mat, top)].boxes[0];
    if (player.overlapsBlock(x, y + half[1] / 16, z) && player.pos.y < y + half[4] / 16 && player.pos.y + 1.8 > y + half[1] / 16) return;
    id = slabId(s.mat, top);
  } else if (id === GLOW_MUSHROOM) {
    if (there !== AIR || target.ny !== 1 || !BLOCKS[target.id].solid || BLOCKS[target.id].transparent) { toast(T`Mushrooms grow on top of a solid block`); return; }
  } else if (id === SAPLING) {
    if (there !== AIR || target.ny !== 1 || (target.id !== GRASS && target.id !== DIRT)) { toast(T`Plant saplings on top of grass or dirt`); return; }
  } else if (id === BK.PALM_SAPLING) {
    if (there !== AIR || target.ny !== 1 || (target.id !== GRASS && target.id !== DIRT && target.id !== SAND)) { toast(T`Plant a palm on top of sand, grass or dirt`); return; }
  } else if (id === SUGAR_CANE) {
    // sugar cane goes on top of more cane, or on sand, grass or dirt right beside water
    const ground = target.id === SAND || target.id === GRASS || target.id === DIRT;
    if (there !== AIR || target.ny !== 1 || !(target.id === SUGAR_CANE || (ground && waterBeside(target.x, target.y, target.z)))) {
      toast(T`Sugar cane needs sand, grass or dirt right next to water`); return;
    }
  } else if (isDoor(id)) {
    // a door stands on a block and takes two spaces; it faces you
    if (there !== AIR || target.ny !== 1 || world.get(x, y + 1, z) !== AIR) { toast(T`A door needs two free spaces on top of a block`); return; }
    if (player.overlapsBlock(x, y, z) || player.overlapsBlock(x, y + 1, z)) return;
    const f = facingTowardPlayer(x, z);
    world.setBlock(x, y, z, doorId(f, false, false, id));
    world.setBlock(x, y + 1, z, doorId(f, false, true, id));
    sound.place('wood');
    inventory.consumeHeld();
    return;
  } else if (id === BED) {
    // the foot goes where you tap and the head extends away from you; both spaces must be free
    const f = facingTowardPlayer(x, z);
    const [dx, dz] = FACING_DIRS[f];
    const hx = x - dx, hz = z - dz;
    if (there !== AIR || world.get(hx, y, hz) !== AIR) { toast(T`A bed needs two free spaces`); return; }
    if (player.overlapsBlock(x, y, z) || player.overlapsBlock(hx, y, hz)) return;
    world.setBlock(x, y, z, BED_FOOT + f);
    world.setBlock(hx, y, hz, BED + f);
    sound.place('wool');
    inventory.consumeHeld();
    return;
  } else if (id === HANGING_PLANT || id === WINDOW_BOX) {
    // a basket hangs under a block; a window box hangs on the side of one
    const up = id === HANGING_PLANT;
    if (there !== AIR || !BLOCKS[target.id].solid || (up ? target.ny !== -1 : target.ny !== 0)) { toast(up ? T`A hanging basket hangs from the underside of a block` : T`A window box hangs on the side of a block`); return; }
    world.setBlock(x, y, z, up ? id : id + FACING_DIRS.findIndex(([dx, dz]) => dx === -target.nx && dz === -target.nz));
    sound.place('grass');
    inventory.consumeHeld();
    return;
  } else if (id === LANTERN || id === CHANDELIER) {
    // a lantern stands on a block or hangs under one; a chandelier hangs from a ceiling
    if (there !== AIR || !BLOCKS[target.id].solid || target.ny === 0 || (id === CHANDELIER && target.ny !== -1)) {
      toast(id === CHANDELIER ? T`A chandelier hangs from the underside of a block` : T`A lantern stands on a block or hangs under one`); return;
    }
    world.setBlock(x, y, z, id === LANTERN && target.ny === -1 ? HANGING_LANTERN : id);
    sound.place('stone');
    inventory.consumeHeld();
    return;
  } else if (id === PAINTING) {
    // hung on the side of a block: the biggest picture that fits there (a random one of those)
    if (there !== AIR || !BLOCKS[target.id].solid || target.ny !== 0) { toast(T`Paintings hang on the side of a block`); return; }
    const f = FACING_DIRS.findIndex(([dx, dz]) => dx === target.nx && dz === target.nz);
    const fits = (a) => paintingCells(x, y, z, f, ART[a].w, ART[a].h).every(([cx, cy, cz]) => (cx === x && cy === y && cz === z) ||
      (world.get(cx, cy, cz) === AIR && world.isSolid(cx - target.nx, cy, cz - target.nz)));
    const ok = ART.map((a, i) => i).filter(fits);
    const big = Math.max(...ok.map((a) => ART[a].w * ART[a].h));
    const pick = ok.filter((a) => ART[a].w * ART[a].h === big);
    const art = pick[Math.floor(Math.random() * pick.length)];
    world.setBlock(x, y, z, PAINTING + art * 4 + f);
    achieve('paint');
    sound.place('wood');
    inventory.consumeHeld();
    toast(`"${ART[art].name}"`, 1500);
    return;
  } else if (id === SWITCH_RAIL) {
    if (there !== AIR || target.ny !== 1 || !BLOCKS[target.id].solid) { toast(T`Rails go on top of a block`); return; }
    placeSwitchRail(x, y, z);
    sound.place('stone');
    inventory.consumeHeld();
    return;
  } else if (id === RAIL || id === POWERED_RAIL || id === LOADER_RAIL || id === ELECTRIC_RAIL || id === RAIL_STATION) {
    // rails lie on top of a block, and bend to join the rails next to them (loader rails just run straight)
    if (there !== AIR || target.ny !== 1 || !BLOCKS[target.id].solid) { toast(T`Rails go on top of a block`); return; }
    if (id === LOADER_RAIL || id === RAIL_STATION) world.setBlock(x, y, z, id + (facingTowardPlayer(x, z) % 2));
    else placeRail(x, y, z, id === ELECTRIC_RAIL ? 'electric' : id === POWERED_RAIL);
    sound.place('stone');
    inventory.consumeHeld();
    return;
  } else if (id === WIRE || id === ELECTRUM_WIRE || id === INVERTER || id === DELAY || id === LATCH || id === DETECTOR_RAIL) {
    // wire and logic blocks lie on top of a block; logic blocks pass their signal on the way you're looking
    if (there !== AIR || target.ny !== 1 || !BLOCKS[target.id].solid || BLOCKS[target.id].shape !== 'cube') {
      const wire = id === WIRE || id === ELECTRUM_WIRE;
      toast(T`${BLOCKS[id].name}${wire ? '' : 's'} go${wire ? 'es' : ''} on top of a full block`); return;
    }
    if (id === DETECTOR_RAIL) id += facingTowardPlayer(x, z) % 2;
    else if (id !== WIRE && id !== ELECTRUM_WIRE) id += (facingTowardPlayer(x, z) + 2) % 4;
    world.setBlock(x, y, z, id);
    logic.near(world, x, y, z);
    signalChanged(x, y, z);
    sound.place('stone');
    inventory.consumeHeld();
    return;
  } else if (id === LEVER || id === BUTTON || id === ITEM_FRAME || id === PRESSURE_PLATE) {
    // switches and frames are fixed to the side of a solid block (a lever can also stand on top of one,
    // and a pressure plate only goes on top)
    if (there !== AIR || !BLOCKS[target.id].solid) return;
    const side = FACING_DIRS.findIndex(([dx, dz]) => dx === target.nx && dz === target.nz);
    if (id === PRESSURE_PLATE) { if (target.ny !== 1) { toast(T`Pressure plates go on top of a block`); return; } }
    else if (id === LEVER && target.ny === 1) id = LEVER + 4;
    else if (target.ny !== 0) { toast(T`${BLOCKS[id].name}s go on the side of a block`); return; }
    else id += side;
    world.setBlock(x, y, z, id);
    sound.place(BLOCKS[id].sound);
    inventory.consumeHeld();
    return;
  } else if (id === LADDER || id === SIGN) {
    // fixed to the side of a solid block, facing out of it; a sign can also stand on top of one
    if (there !== AIR || !BLOCKS[target.id].solid) return;
    if (id === SIGN && target.ny === 1) id = SIGN_POST + facingTowardPlayer(x, z);
    else if (target.ny !== 0) { toast(id === LADDER ? T`Ladders go on the side of a block` : T`Signs go on a wall or on top of a block`); return; }
    else id += FACING_DIRS.findIndex(([dx, dz]) => dx === target.nx && dz === target.nz);
    world.setBlock(x, y, z, id);
    sound.place('wood');
    inventory.consumeHeld();
    if (isSign(id)) editSign(x, y, z);
    return;
  } else if (id === MIRROR || id === CAMERA || id === MONITOR) {
    // (v46) a mirror hangs on the side of a block; a camera hangs on one or stands on top, looking the way you
    // look; a monitor faces you
    if (there !== AIR) return;
    const side = FACING_DIRS.findIndex(([dx, dz]) => dx === target.nx && dz === target.nz);
    if (id === MONITOR) id += facingTowardPlayer(x, z);
    else if (id === CAMERA && target.ny === 1 && BLOCKS[target.id].solid) id += 12 + (facingTowardPlayer(x, z) + 2) % 4;
    else if (target.ny !== 0 || !BLOCKS[target.id].solid) { toast(id === MIRROR ? T`Mirrors hang on the side of a block` : T`Cameras go on the side of a block or on top of one`); return; }
    else id += side;
    world.setBlock(x, y, z, id);
    sound.place(BLOCKS[id].sound);
    inventory.consumeHeld();
    if (isMonitor(id)) toast(T`Tap the monitor to pick a camera to watch`, 2500);
    return;
  } else if (id === LAMP || id === MIRROR_LAMP || isCarpet(id)) {
    if (there !== AIR || !world.isSolid(x, y - 1, z)) { toast(T`${BLOCKS[id].name}s need something solid underneath`); return; }
  } else {
    // chairs face you; curtains hang across your line of sight
    if (id === ARMOUR_STAND && world.get(x, y + 1, z) !== AIR) { toast(T`An armour stand needs room above it`); return; }
    if ([CHAIR, ARMOUR_STAND, SCARECROW, COOK_POT, OVEN, SMELTER, BLAST_SMELTER, CRUSHER, PULVERIZER, E_SMELTER, CHEST, IRON_CHEST, SAW, TRIP_HAMMER, LEAD_CHEST, FREEZER, ARC_FURNACE, MARKET_STALL, FIREPLACE, SNOWMAN, KILN, WASHER].includes(id)) id += facingTowardPlayer(x, z); // the front faces you
    else if (id === DRILL) id += player.pitch < -0.75 ? 4 : (facingTowardPlayer(x, z) + 2) % 4; // drills the way you're looking
    else if (id === ITEM_COUNTER) id += ((facingTowardPlayer(x, z) + 2) % 4) * 2; // passes things on the way you're looking
    else if ([OBSERVER, GAUGE, HARVESTER, EJECTOR, TREE_FELLER, PLANTER, BREAKER, PLACER, QUARRY, SIGNPOST].includes(id)) id += (facingTowardPlayer(x, z) + 2) % 4; // looks (or reaps) the way you're looking
    else if (id === STEAM_ENGINE || id === ANIMAL_STATION) id += facingTowardPlayer(x, z); // its firebox door faces you
    else if (id === BELT || id === BELT_SPLITTER || id === BELT_SORTER) id += (facingTowardPlayer(x, z) + 2) % 4; // carries things away from you
    else if (id === HOPPER || id === COLLECTOR) id += target.ny === 1 ? 4 : FACING_DIRS.findIndex(([dx, dz]) => dx === -target.nx && dz === -target.nz); // into the block you tapped
    else if (BLOCKS[id].kinetic) id = kineticVariant(id);
    else if (id === CURTAIN) id += facingTowardPlayer(x, z) % 2; // facing 0/2 -> hangs across x, 1/3 -> across z
    else if (BLOCKS[id].stair) id += facingTowardPlayer(x, z); // you walk up them away from you
    else if (id === FENCE_GATE) id += facingTowardPlayer(x, z) % 2; // across your way
    else if (id === TRAPDOOR) id += target.ny === 0 ? FACING_DIRS.findIndex(([dx, dz]) => dx === -target.nx && dz === -target.nz) : (facingTowardPlayer(x, z) + 2) % 4; // hinged on the block you tap
    if (BLOCKS[id].solid && player.overlapsBlock(x, y, z)) return;
  }
  world.setBlock(x, y, z, id);
  logic.near(world, x, y, z); // (a block put down beside a wire or logic block can change what it gets)
  if (BLOCKS[id].lpipe) logistics.add(x, y, z);
  sound.place(BLOCKS[id].sound);
  inventory.consumeHeld();
  if (isWheat(id) || isCrop(id)) notePlanting(x, y, z, id);
  if (id === LIGHTHOUSE_LAMP) beaconSpots.add(`${x},${y},${z}`);
  if (id === TELEPAD) {
    const p = machines.padPlaced(x, y, z);
    toast(p ? T`Teleport pad: paired with the pad at ${p[0]}, ${p[1]}, ${p[2]}` : T`Teleport pad: put down another one to pair it with this`, 3000);
  }
}

// Which way a shaft, gear or water wheel goes when placed: its axle points out of the face you tap,
// except against the side of another part, where it lines up with that part (so gears sit side by side).
// A water wheel's axle is always level: on top of a block it points the way you're looking.
function kineticVariant(id) {
  const k = BLOCKS[id].kinetic;
  if (k.axis < 0) return id; // (a gearbox has no axle: every face is an axle end)
  let axis = target.nx ? 0 : target.ny ? 1 : 2;
  const other = BLOCKS[target.id].kinetic;
  // (not a gearbox or engine: those have no axle; sneak to keep the tapped face's axle, for a gear at a corner)
  if (other && other.axis >= 0 && other.axis !== axis && !controls.down) axis = other.axis;
  if (k.part === 'wheel' || k.part === 'windmill') {
    if (axis === 1) { const look = player.lookDir(); axis = Math.abs(look.x) > Math.abs(look.z) ? 0 : 2; }
    return (k.part === 'wheel' ? WATER_WHEEL : WINDMILL) + (axis === 2 ? 1 : 0);
  }
  return id + axis;
}

// An empty bucket scoops up still water (the sea refills behind it); a full one pours it out where
// you tap. Water poured above sea level runs downhill: that's what turns water wheels.
function useBucket(id) {
  if (id === BUCKET) {
    const hit = world.raycast(player.eye, player.lookDir(), REACH, false, true);
    if (!hit || (hit.id !== WATER && hit.id !== BK.QUIETWATER)) { toast(T`Tap still water to fill the bucket`); return; }
    world.setBlock(hit.x, hit.y, hit.z, AIR);
    inventory.consumeHeld();
    if (inventory.add(hit.id === BK.QUIETWATER ? BK.QUIET_BUCKET : WATER_BUCKET, 1)) toast(T`Inventory full: dropped at your feet`);
    sound.splash(false);
    return;
  }
  if (!target) return;
  const x = target.x + target.nx, y = target.y + target.ny, z = target.z + target.nz;
  const there = world.get(x, y, z);
  if (!world.inBounds(x, y, z) || (there !== AIR && !isFlowing(there) && !isTide(there))) return;
  world.setBlock(x, y, z, id === BK.QUIET_BUCKET ? BK.QUIETWATER : WATER);
  inventory.slots[inventory.selected] = { id: BUCKET, count: 1 };
  inventory.onChange();
  sound.splash(false);
}

// A lead bucket scoops up lava (a wooden one would burn); a lava bucket pours it out again.
// Lava poured next to water cools into obsidian at once.
function useLeadBucket(id) {
  if (id === LEAD_BUCKET) {
    const hit = world.raycast(player.eye, player.lookDir(), REACH, false, true);
    if (!hit || hit.id !== LAVA) { toast(hit?.id === WATER ? T`Use a wooden bucket for water` : T`Tap lava to fill the lead bucket`); return; }
    world.setBlock(hit.x, hit.y, hit.z, AIR);
    inventory.consumeHeld();
    if (inventory.add(LAVA_BUCKET, 1)) toast(T`Inventory full: dropped at your feet`);
    sound.pour();
    return;
  }
  if (!target) return;
  const x = target.x + target.nx, y = target.y + target.ny, z = target.z + target.nz;
  const there = world.get(x, y, z);
  if (!world.inBounds(x, y, z) || (there !== AIR && !isFlowing(there))) return;
  if (player.overlapsBlock(x, y, z)) return;
  world.setBlock(x, y, z, LAVA);
  inventory.slots[inventory.selected] = { id: LEAD_BUCKET, count: 1 };
  inventory.onChange();
  sound.pour();
}

// ---------- blasting charges ----------
// Tap a charge to light its fuse; 3 seconds later it blows a round hole about 5 blocks across. Most of
// what it breaks is thrown to you (as if dug with an iron pickaxe) if you're within 24 blocks. Charges
// caught in the blast go off too. Chests, machines, furniture, obsidian and bedrock are blast-proof.
const fuses = new Map(); // "x,y,z" -> { t, mesh }
const fuseMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false });
const BLAST_RADIUS = 2.6;
const IRON_PICK = metalTool(TOOL_MATERIALS.findIndex((m) => m.key === 'iron'), 'pick');
function lightFuse(x, y, z, t = 3) {
  const k = `${x},${y},${z}`;
  if (fuses.has(k)) return;
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(1.02, 1.02, 1.02), fuseMat.clone());
  mesh.position.set(x + 0.5, y + 0.5, z + 0.5);
  scene.add(mesh);
  fuses.set(k, { t, mesh });
  sound.fuse();
}
function tickFuses(dt) {
  for (const [k, f] of fuses) {
    const [x, y, z] = k.split(',').map(Number);
    const R = chargeRadius(world.get(x, y, z));
    if (!R) { removeFuse(k, f); continue; }
    f.t -= dt;
    f.mesh.material.opacity = (Math.sin(f.t * (f.t < 1 ? 30 : 12)) * 0.5 + 0.5) * 0.55; // flashing faster as it burns down
    if (f.t <= 0) { removeFuse(k, f); explode(x, y, z, R, R > BLAST_RADIUS ? T`You were caught in a demolition blast.` : undefined, true); }
  }
}
function removeFuse(k, f) {
  scene.remove(f.mesh);
  f.mesh.geometry.dispose();
  f.mesh.material.dispose();
  fuses.delete(k);
}
const blastable = (def) => def && !def.blastproof && !def.liquid && !def.station && !def.kinetic && def.hardness !== Infinity &&
  (def.shape === 'cube' || def.shape === 'cross' || def.shape === 'torch' || def.climb || def.sign || def.slab || def.stair || def.vslab || def.shape === 'fence' || def.shape === 'pane' || def.shape === 'wall');
// (v32: a demolition charge, linked to a detonator, blows a bigger hole)
const chargeRadius = (id) => (id === BLAST_CHARGE ? BLAST_RADIUS : id === DEMO_CHARGE || id === DEMO_CHARGE + 1 ? DEMO_RADIUS : 0);
// gather: a charge's blast throws you what it breaks (a meltdown or a meteorite just destroys)
// (v39: in multiplayer an explosion is sent on by whoever's game it went off in)
function explode(...args) { net.capture++; try { return explodeHere(...args); } finally { net.capture--; } }
function explodeHere(x, y, z, R = BLAST_RADIUS, cause = T`You stood too close to a blasting charge.`, gather = false) {
  world.setBlock(x, y, z, AIR);
  const gathered = new Map(), span = Math.ceil(R);
  const near = gather && (x + 0.5 - player.pos.x) ** 2 + (y + 0.5 - player.pos.y) ** 2 + (z + 0.5 - player.pos.z) ** 2 < 24 * 24; // (a meltdown just destroys)
  const cleared = [];
  for (let dy = -span; dy <= span; dy++) for (let dz = -span; dz <= span; dz++) for (let dx = -span; dx <= span; dx++) {
    if (dx * dx + dy * dy + dz * dz > R * R) continue;
    const bx = x + dx, by = y + dy, bz = z + dz;
    const id = world.get(bx, by, bz);
    if (id === AIR) continue;
    if (chargeRadius(id)) { lightFuse(bx, by, bz, 0.25 + Math.random() * 0.2); continue; }
    const def = BLOCKS[id];
    if (!blastable(def)) continue;
    if (isSign(id)) signs.remove(bx, by, bz);
    world.setBlock(bx, by, bz, AIR);
    cleared.push([bx, by, bz]);
    if (near && Math.random() < 0.75) for (const [d, n] of dropsFor(id, IRON_PICK)) gathered.set(d, (gathered.get(d) ?? 0) + n);
  }
  for (const [bx, by, bz] of cleared) dropUnsupported(bx, by, bz);
  if (gathered.size) {
    let lost = 0;
    for (const [d, n] of gathered) lost += inventory.add(d, n);
    toast(T`Boom! ${[...gathered].map(([d, n]) => `+${n} ${itemName(d)}`).slice(0, 4).join(', ')}${lost ? T` (inventory full: the rest dropped at your feet)` : ''}`, 2200);
  }
  // the blast: a flash, a bang and a shove
  const dist = Math.hypot(x + 0.5 - player.pos.x, y + 0.5 - (player.pos.y + 0.9), z + 0.5 - player.pos.z);
  sound.boom(Math.max(0.15, 1 - dist / 40));
  flashBlast(x + 0.5, y + 0.5, z + 0.5);
  const reach = R + 2.9;
  if (dist < reach && !dead) {
    const len = dist || 1;
    player.kx = ((player.pos.x - x - 0.5) / len) * 10; player.kz = ((player.pos.z - z - 0.5) / len) * 10;
    player.vel.y = 6;
    damage(armoured(Math.round((reach - dist) * 3)), cause);
  }
  for (const m of mobs.mobs) {
    const d = Math.hypot(m.pos.x - x - 0.5, m.pos.y - y, m.pos.z - z - 0.5);
    if (d > reach) continue;
    if (m.spec.hostile) giveDrops(mobs.hurt(m, Math.round((reach - d) * 6), { x: x + 0.5, y, z: z + 0.5 }));
    else mobs.bump(m, { x: x + 0.5, y, z: z + 0.5 });
  }
}
// ---------- meteorites ----------
// Now and then on a clear night (no more than one a night) a meteorite streaks down somewhere near you. It
// blasts a crater and leaves a few lumps of meteorite rock in it: mine them (a tungsten pick or better) for
// meteoric iron, which the arc furnace makes into starsteel, the best metal there is.
const meteors = [];
let meteorNight = -1;
function tickMeteors(dt) {
  for (let i = meteors.length - 1; i >= 0; i--) {
    const m = meteors[i];
    m.t += dt;
    const k = Math.min(1, m.t / m.fall);
    m.mesh.position.set(m.from.x + (m.to.x - m.from.x) * k, m.from.y + (m.to.y - m.from.y) * k, m.from.z + (m.to.z - m.from.z) * k);
    m.trail.position.copy(m.mesh.position);
    m.trail.scale.setScalar(1 + k * 0.6);
    if (k < 1) continue;
    scene.remove(m.mesh, m.trail);
    meteors.splice(i, 1);
    landMeteor(m.to.x, m.to.y, m.to.z);
  }
  if (paused || dead || !sky.isNight || meteorNight === day || weather.raining || (mpOn() && !net.isHost)) return; // (v39: in multiplayer the host's sky has the meteors)
  if (Math.random() < dt / 600) { meteorNight = day; dropMeteor(); }
}
// Drop a meteorite (at (x, z), or somewhere 30-70 blocks away); returns where it'll land, or null.
function dropMeteor(x, z) {
  if (x === undefined) {
    const a = Math.random() * Math.PI * 2, d = 30 + Math.random() * 40;
    x = Math.floor(player.pos.x + Math.cos(a) * d); z = Math.floor(player.pos.z + Math.sin(a) * d);
  }
  if (!world.chunkAt(x, z)) return null;
  let y = H - 2;
  while (y > 1 && (world.get(x, y, z) === AIR || BLOCKS[world.get(x, y, z)]?.liquid)) y--;
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), new THREE.MeshBasicMaterial({ color: 0xffe0a0 }));
  const trail = new THREE.Mesh(new THREE.SphereGeometry(1.4, 12, 8), new THREE.MeshBasicMaterial({ color: 0xff8a3a, transparent: true, opacity: 0.45, depthWrite: false }));
  const from = { x: x + 0.5 - 40, y: H + 40, z: z + 0.5 - 25 }, to = { x: x + 0.5, y: y + 1, z: z + 0.5 };
  mesh.position.set(from.x, from.y, from.z);
  scene.add(mesh, trail);
  meteors.push({ mesh, trail, from, to, t: 0, fall: 3.5 });
  sound.zap?.(0.25);
  const dx = x - player.pos.x, dz = z - player.pos.z;
  toast(T`A meteorite streaks across the sky... it's coming down about ${Math.round(Math.hypot(dx, dz) / 10) * 10} blocks ${POINT_NAMES[pointOf(dx, dz)]}!`, 4000);
  return { x, y: y + 1, z };
}
function landMeteor(fx, fy, fz) {
  const x = Math.floor(fx), y = Math.floor(fy), z = Math.floor(fz);
  explode(x, y, z, 3, T`A meteorite fell on you.`);
  // the rock that survived the fall, glowing in the bottom of the crater
  const lumps = 3 + Math.floor(Math.random() * 3), spots = [[0, 0, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0], [1, 0, 1]];
  // the floor of the crater at (cx, cz): the first open block above solid ground, searching down from the rim
  const floorAt = (cx, cz) => { let by = y + 2; while (by > 1 && world.get(cx, by - 1, cz) === AIR) by--; return world.get(cx, by, cz) === AIR ? by : -1; };
  for (let i = 0; i < lumps; i++) {
    const [dx, , dz] = spots[i], by = floorAt(x + dx, z + dz);
    if (by > 0) world.setBlock(x + dx, by, z + dz, METEORITE);
  }
  for (const [dx, dz] of [[2, 0], [-2, 0], [0, 2], [0, -2], [2, 2], [-2, -2]]) {
    const by = floorAt(x + dx, z + dz);
    if (by > 0 && Math.random() < 0.5) world.setBlock(x + dx, by, z + dz, OBSIDIAN);
  }
}

const blasts = [];
function flashBlast(x, y, z) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.85, depthWrite: false }));
  mesh.position.set(x, y, z);
  scene.add(mesh);
  blasts.push({ mesh, t: 0 });
}
function tickBlasts(dt) {
  for (let i = blasts.length - 1; i >= 0; i--) {
    const b = blasts[i];
    b.t += dt;
    b.mesh.scale.setScalar(1 + b.t * 9);
    b.mesh.material.opacity = Math.max(0, 0.85 - b.t * 2.4);
    if (b.t > 0.36) { scene.remove(b.mesh); b.mesh.geometry.dispose(); b.mesh.material.dispose(); blasts.splice(i, 1); }
  }
}

function updateBreaking(dt) {
  // holding with the bow draws it; letting go shoots (a quick tap is handled by place())
  if (inventory.heldId() === BOW) {
    if (controls.breaking) bowCharge = Math.min(FULL_DRAW, bowCharge + dt * (1 + skillPerk('ranged', 'draw')));
    else if (bowCharge > 0) { shootArrow(Math.max(0.25, bowCharge / FULL_DRAW)); bowCharge = 0; }
    $('charge').style.setProperty('--charge', String(bowCharge / FULL_DRAW));
    $('charge').classList.toggle('show', bowCharge > 0);
    crack.visible = false;
    return;
  }
  if (bowCharge) { bowCharge = 0; $('charge').classList.remove('show'); }
  if (updateSpearAndCrossbow(dt)) { crack.visible = false; breakState.key = ''; breakState.progress = 0; return; }
  // the rod is for fishing, not digging: holding it does nothing
  if (isRod(inventory.heldId())) { crack.visible = false; breakState.key = ''; breakState.progress = 0; return; }
  // holding on an animal taps it again every half second instead of breaking blocks. The first
  // repeat waits half a second too, so a tap (which acts once, on release) never acts twice.
  // hold on a minecart to pick it up
  if (controls.breaking && targetCart) {
    breakState.cart = (breakState.cart ?? 0) + dt;
    if (breakState.cart >= 0.5) {
      const c = targetCart.cart;
      if (openStationAt?.cart === c) closeStation();
      carts.remove(c);
      targetCart = null;
      breakState.cart = 0;
      giveDrops([[c.loco ? LOCOMOTIVE : c.store ? STORAGE_CART : MINECART, 1], ...(c.loco?.coal ? [[COAL, c.loco.coal]] : []),
        ...(c.store?.inputs ?? []).filter(Boolean).map((it) => [it.id, it.count])]);
    }
    crack.visible = false;
    return;
  }
  if (controls.breaking && targetVehicle) {
    breakState.cart = (breakState.cart ?? 0) + dt;
    if (breakState.cart >= 0.5) {
      const v = targetVehicle.v;
      vehicles.remove(v);
      targetVehicle = null;
      breakState.cart = 0;
      if (v.store && openStationAt?.cart?.store === v.store) closeStation();
      giveDrops([[v.kind === 'boat' ? (v.sail ? BK.SAILING_SHIP : v.store ? CHEST_BOAT : v.fast ? POLYMER_BOAT : BOAT) : BALLOON, 1], ...(v.store?.inputs ?? []).filter(Boolean).map((it) => [it.id, it.count])]);
    }
    crack.visible = false;
    return;
  }
  breakState.cart = 0;
  if (!controls.breaking) breakState.mobCooldown = 0.5;
  breakState.mobCooldown = Math.max(0, breakState.mobCooldown - dt);
  if (controls.breaking && !breakState.mobCooldown && swatBat()) { breakState.mobCooldown = 0.5; breakState.key = ''; breakState.progress = 0; crack.visible = false; return; }
  if (controls.breaking && targetPlayer) {
    if (!breakState.mobCooldown) { hitPlayer(); breakState.mobCooldown = 0.5; }
    breakState.key = ''; breakState.progress = 0;
    crack.visible = false;
    return;
  }
  if (controls.breaking && targetMob) {
    if (!breakState.mobCooldown) { hitMob(); breakState.mobCooldown = 0.5; }
    breakState.key = ''; breakState.progress = 0;
    crack.visible = false;
    return;
  }
  if (controls.breaking && inventory.heldId() === COPY_WAND) { resetWand(); crack.visible = false; return; } // holding the wand still clears it
  if (controls.breaking && inventory.heldId() === BLUEPRINT) { crack.visible = false; return; } // (F3: it clears a ghost instead: see tickGhosts)
  if (!controls.breaking) breakState.pause = 0; // (let go and press again to start at once)
  // survival: a short pause after a block breaks before the next starts, so holding on doesn't dig the one behind it by accident
  if (breakState.pause > 0) { breakState.pause -= dt; crack.visible = false; return; }
  if (!controls.breaking || !target) {
    breakState.key = ''; breakState.progress = 0; breakState.tick = 0;
    crack.visible = false;
    return;
  }
  if (mpBlocked(target.x, target.z)) { crack.visible = false; mpProtectedToast(); return; } // (E1)
  const key = `${target.x},${target.y},${target.z}`;
  if (key !== breakState.key) { breakState.key = key; breakState.progress = 0; }
  if (inventory.heldId() === SPANNER && spannerable(BLOCKS[target.id])) {
    // holding the spanner on a machine takes it up, with what's inside it
    breakState.progress += dt / SPANNER_TIME;
    if (breakState.progress >= 1) { spannerTake(target.x, target.y, target.z); breakState.key = ''; breakState.progress = 0; crack.visible = false; target = null; }
    return;
  }
  const held = toolHeld();
  const t = breakTime(target.id, held);
  if (!isFinite(t)) { crack.visible = false; return; }
  if (creative) breakState.progress += dt / 0.12; // creative: everything breaks at once (one block every so often)
  else breakState.progress += dt * (effects.haste > 0 ? 1.5 : 1) * (hasEnch(inventory.held(), 'swift') ? 1.4 : 1) * digSkill(BLOCKS[target.id]) / Math.max(t, 0.05);
  breakState.tick = (breakState.tick || 0) - dt;
  if (breakState.tick <= 0) { sound.dig(BLOCKS[target.id].sound); breakState.tick = 0.24; swingArm(); }
  if (breakState.progress >= 1) {
    const hit = target;
    net.capture++; beginUndo();
    const brokenId = target.id;
    try {
      breakBlock(target.x, target.y, target.z);
      if (held === ELECTRIC_DRILL) drillAround(hit);
    } finally { net.capture--; endUndo(); }
    if (world.get(hit.x, hit.y, hit.z) !== brokenId) modEmit('blockBroken', { x: hit.x, y: hit.y, z: hit.z, id: brokenId }); // (E8)
    breakState.key = ''; breakState.progress = 0; breakState.tick = 0;
    if (!creative) breakState.pause = BREAK_PAUSE;
    crack.visible = false;
    target = null;
    return;
  }
  crack.visible = true;
  crack.position.set(target.x + 0.5, target.y + 0.5, target.z + 0.5);
  const stage = Math.min(crackTextures.length - 1, Math.floor(breakState.progress * crackTextures.length));
  if (crackMat.map !== crackTextures[stage]) { crackMat.map = crackTextures[stage]; crackMat.needsUpdate = true; }
}

// The electric drill digs out the 8 blocks round the one you dig as well (across the face you're digging),
// if they're plain rock or earth no slower to dig, while it has charge.
function drillAround(hit) {
  const [ua, ub] = hit.nx ? [[0, 1, 0], [0, 0, 1]] : hit.ny ? [[1, 0, 0], [0, 0, 1]] : [[1, 0, 0], [0, 1, 0]];
  const limit = breakTime(hit.id, ELECTRIC_DRILL) * 1.5 + 0.05;
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
    if (!a && !b) continue;
    if (toolHeld() !== ELECTRIC_DRILL) return; // (run flat)
    const x = hit.x + ua[0] * a + ub[0] * b, y = hit.y + ua[1] * a + ub[1] * b, z = hit.z + ua[2] * a + ub[2] * b;
    const id = world.get(x, y, z);
    if (!machines.quarryable(id) || id === LOOT_CHEST || !(breakTime(id, ELECTRIC_DRILL) <= limit) || mpBlocked(x, z)) continue;
    breakBlock(x, y, z);
  }
}

// Remove a block, collecting what it drops with the held item.
function breakBlock(x, y, z) {
  const id = world.get(x, y, z);
  const def = BLOCKS[id];
  if (!def || id === AIR) return;
  sound.breakBlock(def.sound);
  const tool = toolHeld();
  let drops = dropsFor(id, tool);
  if (spannerPack >= 0) drops = [[typeof def.drop === 'number' && def.drop ? def.drop : def.variantOf || id, 1]]; // taken up with a spanner
  else if (id === WHEAT_3 || def.crop?.ripe) drops = fineHarvest(drops, x, y, z);
  if (id === LOOT_CHEST) { drops.push(...rollLoot(x, y, z)); const lore = loreBook(); if (lore) inventory.addItem(lore); }
  if (tool === ELECTRIC_DRILL && def.hardness > 0) drawCharge(inventory.held(), CHARGE_USE.drill);
  if (tool === JACKHAMMER && def.hardness > 0) {
    // the jackhammer uses a little charge for each block, and now and then shakes some dust off an ore as well
    drawCharge(inventory.held(), CHARGE_USE.jackhammer);
    if (drops.length && ORES.some((o) => o.id === id && o.ingot) && Math.random() < JACK_DUST) drops.push([dirtyDust(id), 1]);
  }
  // a Lucky pickaxe now and then turns up a second ore
  if (hasEnch(inventory.held(), 'lucky') && drops.length && ORES.some((o) => o.id === id) && Math.random() < 1 / 3) drops.push([drops[0][0], 1]);
  if (ITEMS[inventory.heldId()]?.tool?.type === def.tool && def.hardness > 0) wearOutHeld(1);
  if (isDoor(id)) {
    // either half takes the whole door with it
    const oy = def.upper ? y - 1 : y + 1;
    if (isDoor(world.get(x, oy, z))) world.setBlock(x, oy, z, AIR);
    drops = [[def.doorBase, 1]];
  }
  if (isLamp(id)) lamps.delete(lampKey(x, y, z));
  if (isSign(id)) signs.remove(x, y, z);
  if (isSign(id) || isBed(id)) { dropWaypoint(x, y, z); dropWaypoint(...bedPartnerOr(x, y, z, id)); }
  if (isFrame(id) || isDisplay(id)) { const item = frames.remove(x, y, z); if (item) drops.push([item, 1]); }
  if (isLectern(id) || isMusicBox(id)) holderBroken(x, y, z);
  if (isBannerBlock(id)) bannerBroken(x, y, z);
  if (id === WAYGATE) gateBroken(x, y, z);
  if (isStand(id)) drops.push(...standDrops(x, y, z));
  if (id === ZIP_POST) drops.push(...unlinkZips(x, y, z));
  if (id === LIGHTHOUSE_LAMP) beaconSpots.delete(`${x},${y},${z}`);
  if (stationKind(id)) loose.spill(stations.removeStacks(x, y, z), x, y, z); // whatever was inside spills out
  if (def.lpipe) logistics.remove(x, y, z);
  if (def.station === 'bottler') machines.tanks.delete(`${x},${y},${z}`); // (the liquid in it is lost)
  if (isElectricLamp(id)) electric.signalLamps.delete(`${x},${y},${z}`);
  if (def.machine || def.engine || def.sensor || def.ejector || def.hopper || def.tank || def.farm || def.quarry || def.pad || def.spawner) loose.spill(machines.removeAt(x, y, z).map(([i, n, st]) => ({ id: i, count: n, ...st })), x, y, z); // and whatever was on a belt or in a drill
  if (isBed(id)) {
    // either half takes the whole bed with it
    const [ox, oy, oz] = bedPartner(x, y, z);
    if (isBed(world.get(ox, oy, oz))) world.setBlock(ox, oy, oz, AIR);
    const used = (bx, by, bz) => bedSpawn && bedSpawn.x === bx && bedSpawn.y === by && bedSpawn.z === bz;
    if (used(x, y, z) || used(ox, oy, oz)) bedSpawn = null;
    drops = [[BED, 1]];
  }
  // scaffolding: the whole tower above comes down with it
  if (id === SCAFFOLD) {
    let n = 0;
    for (let ty = y + 1; ty < H && world.get(x, ty, z) === SCAFFOLD; ty++) { world.setBlock(x, ty, z, AIR); n++; }
    if (n) drops.push([SCAFFOLD, n]);
  }
  // cutting a tree's trunk with an axe brings down the whole tree above it
  const felled = id === LOG && ITEMS[tool]?.tool?.type === 'axe' ? treeAbove(x, y, z) : [];
  if (tool === CHAINSAW && def.hardness > 0) {
    // the chainsaw uses charge for each log it cuts, and leaves sawdust besides
    drawCharge(inventory.held(), CHARGE_USE.chainsaw * (1 + felled.length));
    if (id === LOG) drops.push([SAWDUST, 1 + felled.length]);
    sound.saw();
  }
  world.setBlock(x, y, z, id === ICE ? WATER : AIR); // ice melts into water
  if (def.switch) signalChanged(x, y, z);
  if (def.logic) logic.removed(x, y, z);
  logic.near(world, x, y, z);
  dropUnsupported(x, y, z);
  for (const [lx, ly, lz] of felled) {
    world.setBlock(lx, ly, lz, AIR);
    dropUnsupported(lx, ly, lz);
  }
  if (felled.length) drops.push([LOG, felled.length]);
  if (felled.length) {
    sound.breakBlock('leaves');
    toast(T`Timber! +${felled.length + 1} Log`, 1800);
  }
  if (!creative && spannerPack < 0) drops = skillDrops(id, def, drops, felled.length);
  if (creative) {
    // creative: blocks you break aren't collected (the palette has them all)
  } else if (drops.length) {
    let lost = 0;
    for (const [d, n] of drops) lost += spannerPack > 0 && d === drops[0][0] && n === 1 ? inventory.addItem({ id: d, count: 1, pack: spannerPack }) : inventory.add(d, n);
    if (lost) toast(T`Inventory full: dropped at your feet`);
  } else if (def.needsTool) {
    const kind = def.tool === 'pick' ? 'pickaxe' : def.tool;
    if (def.tier > 1) {
      toast(T`You need a ${TOOL_TIERS[def.tier]} ${kind} or better to collect ${def.name}`, 2500);
    } else toast(T`You need a ${kind} to collect ${def.name}`);
  }
}

// The logs of a tree standing on the log at (x, y, z): every log joined to it at or above its height,
// highest first. Only counts as a tree if some of those logs touch leaves, so log buildings are safe.
const MAX_FELL = 64;
function treeAbove(x, y, z) {
  const seen = new Set([`${x},${y},${z}`]);
  const logs = [];
  const queue = [[x, y, z]];
  let leafy = false;
  while (queue.length && logs.length < MAX_FELL) {
    const [cx, cy, cz] = queue.shift();
    for (let dy = 0; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      const nx = cx + dx, ny = cy + dy, nz = cz + dz;
      if (ny < y) continue;
      const key = `${nx},${ny},${nz}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const id = world.get(nx, ny, nz);
      if (isLeaves(id)) leafy = true;
      else if (id === LOG && logs.length < MAX_FELL) { logs.push([nx, ny, nz]); queue.push([nx, ny, nz]); }
    }
  }
  return leafy ? logs.sort((a, b) => b[1] - a[1]) : [];
}

// Things resting on a block that was just removed pop off into the inventory: torches standing on
// it or hanging from it, wheat growing on it, and a whole column of sugar cane above it.
function dropUnsupported(x, y, z) {
  // a stalactite hanging from it comes down; a stalagmite standing on it pops off
  if (BLOCKS[world.get(x, y - 1, z)]?.stalactite) loosenStalactite(x, y - 1, z, 0.25);
  if (world.get(x, y + 1, z) === STALAGMITE) { world.setBlock(x, y + 1, z, AIR); giveDrops([[STALAGMITE, 1]]); }
  // a bridge's rope rails go with its deck; a rope ladder rolls up from where it was cut (or lost its hold)
  if ((BLOCKS[world.get(x, y + 1, z)]?.nameEn ?? BLOCKS[world.get(x, y + 1, z)]?.name) === 'Rope Rail') world.setBlock(x, y + 1, z, AIR);
  if (BLOCKS[world.get(x, y - 1, z)]?.ropeLadder) rollUpRope(x, y - 1, z);
  const check = [[x, y + 1, z, TORCH]];
  WALL_TORCH_DIRS.forEach(([dx, dz], i) => check.push([x - dx, y, z - dz, TORCH_WALL_W + i]));
  for (const [tx, ty, tz, id] of check) {
    if (world.get(tx, ty, tz) !== id) continue;
    world.setBlock(tx, ty, tz, AIR);
    inventory.add(TORCH, 1);
  }
  // ladders and signs fixed to it (each faces away from the block it hangs on), and a sign post on top
  FACING_DIRS.forEach(([dx, dz], f) => {
    const id = world.get(x + dx, y, z + dz), d = BLOCKS[id];
    if (id === ROPE_LADDER + f) { rollUpRope(x + dx, y, z + dz); return; }
    const hung = id === LADDER + f || id === SIGN + f || id === ITEM_FRAME + f || (d?.switch && !d.floor && d.facing === f) || (d?.hung === 'wall' && d.facing === f);
    if (hung) {
      world.setBlock(x + dx, y, z + dz, AIR);
      if (id === SIGN + f) signs.remove(x + dx, y, z + dz);
      if (id === ITEM_FRAME + f) { const item = frames.remove(x + dx, y, z + dz); if (item) inventory.add(item, 1); }
      inventory.add(d.drop, 1);
      if (d.switch) signalChanged(x + dx, y, z + dz);
    }
  });
  const onTop = BLOCKS[world.get(x, y + 1, z)];
  if (onTop?.switch && onTop.floor) {
    world.setBlock(x, y + 1, z, AIR);
    if (onTop.logic) logic.removed(x, y + 1, z);
    inventory.add(onTop.drop, 1);
    signalChanged(x, y + 1, z);
  }
  if (BLOCKS[world.get(x, y + 1, z)]?.hung === 'floor') { const d = BLOCKS[world.get(x, y + 1, z)]; world.setBlock(x, y + 1, z, AIR); inventory.add(d.drop, 1); }
  if (BLOCKS[world.get(x, y + 1, z)]?.post) {
    world.setBlock(x, y + 1, z, AIR);
    signs.remove(x, y + 1, z);
    inventory.add(SIGN, 1);
  }
  // lamps and carpets resting on it, and a door standing on it
  const above = world.get(x, y + 1, z);
  if (isRail(above)) {
    world.setBlock(x, y + 1, z, AIR);
    inventory.add(BLOCKS[above].drop, 1);
  } else if (isLamp(above) || isCarpet(above)) {
    lamps.delete(lampKey(x, y + 1, z));
    world.setBlock(x, y + 1, z, AIR);
    inventory.add(BLOCKS[above].drop, 1);
  } else if (isDoor(above) && !BLOCKS[above].upper) {
    world.setBlock(x, y + 1, z, AIR);
    if (isDoor(world.get(x, y + 2, z))) world.setBlock(x, y + 2, z, AIR);
    inventory.add(BLOCKS[above].doorBase, 1);
  }
  for (let ty = y + 1; ty < H; ty++) {
    const id = world.get(x, ty, z);
    if (!isWheat(id) && id !== SUGAR_CANE && id !== SAPLING && !isFlower(id) && id !== BERRY_BUSH && id !== BERRY_BUSH + 1 && !BLOCKS[id]?.wildPlant) break;
    for (const [d, n] of dropsFor(id, 0)) inventory.add(d, n);
    world.setBlock(x, ty, z, AIR);
    if (id !== SUGAR_CANE) break;
  }
  // (gaps A) a strand of moss hanging from it comes down with it
  for (let ty = y - 1; ty > world.minY && BLOCKS[world.get(x, ty, z)]?.hung === 'ceiling'; ty--) world.setBlock(x, ty, z, AIR);
}

// ---------- multiplayer (v38) ----------
// Joining a server plays its world in a slot of its own (your worlds are left alone). The server gives the
// seed and every block players have changed; the rest the game builds itself, as usual. Blocks you place or
// break go to the server and on to everyone else. (v39: so do the clock, chests and machines, creatures and
// things on the ground; each part of the world is run by the nearest player's game. Water flows on every game.)
const pendingEdits = new Map(); // chunk key -> [[x, y, z, id]] for parts of the world not loaded yet
let pendingTimer = 0, netApplying = false;
{
  const set = World.prototype.setBlock;
  // v39: in multiplayer, a change your game makes by itself (a crop growing, a leaf falling, a machine at work,
  // a fire spreading) only happens where your game runs that part of the world, and then goes to everyone;
  // elsewhere it comes from the game that does run it. What you do yourself always happens and goes to
  // everyone. Running water is left to each game: from the same blocks it flows the same way everywhere.
  World.prototype.setBlock = function (x, y, z, id) {
    if (this !== world || netApplying || !worldReady || !mpOn() || this.flowing) { set.call(this, x, y, z, id); return; }
    const mine = net.capture > 0;
    if (!mine && !ownsSpot(x, z, y)) return;
    if (mine && mpBlocked(x, z) && !isUse(BLOCKS, this.get(x, y, z), id)) { mpRefused++; return; } // (E1: a protected area)
    set.call(this, x, y, z, id);
    const now = this.get(x, y, z);
    net.send({ t: 'block', x, y, z, id: isTide(now) ? AIR : now, ...(mine ? { me: 1 } : {}) }); // (F10: the tide is each game's own)
  };
}
function mpDefaultUrl() {
  if (!/^https?:$/.test(location.protocol)) return 'ws://localhost:8080/mc';
  return `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/mc`;
}
function mpUrl(text) {
  let u = String(text || '').trim() || mpDefaultUrl();
  if (/^https?:\/\//i.test(u)) u = u.replace(/^http/i, 'ws');
  if (!/^wss?:\/\//i.test(u)) u = `ws://${u}`;
  if (!/\/mc\/?$/.test(new URL(u).pathname)) u = u.replace(/\/?$/, '/mc');
  return u;
}
function openMp() {
  $('menu').classList.add('hidden');
  $('mp').classList.remove('hidden');
  paused = true; controls.reset(); document.exitPointerLock?.();
  $('mp-url').value = settings.mpUrl || mpDefaultUrl();
  $('mp-name').value = settings.mpName || '';
  $('mp-pass').value = settings.mpPass || '';
  renderMp();
}
function closeMp() { $('mp').classList.add('hidden'); paused = false; }
function renderMp() {
  const on = activeSlot === MP_SLOT;
  $('btn-mp-join').classList.toggle('hidden', net.live);
  $('btn-mp-leave').classList.toggle('hidden', !on);
  $('btn-chat').classList.toggle('hidden', !net.live);
  const pv = $('btn-mp-pvp');
  pv.classList.toggle('hidden', !net.live);
  pv.textContent = T`PvP (players can hurt each other): ${net.pvp ? T`on` : T`off`}${net.mayPvp ? '' : net.opsSet ? T` (operators decide)` : T` (the host decides)`}`;
  pv.disabled = !net.mayPvp;
  const names = [...net.remotes.values()].map((r) => r.name);
  $('mp-players').textContent = net.live ? (names.length ? T`Also here: ${names.join(', ')}` : T`Nobody else is here yet`) : '';
  renderMpAdmin();
  renderHost();
}
function mpStatus(st, why) {
  const text = { connecting: 'Connecting…', open: T`Connected to ${net.url}`, failed: T`Could not reach the server (is it running, and is the address right?)`, lost: T`Lost the connection to the server: you're playing on your own copy now. Join again to carry on together.`, left: T`Not connected`, full: T`The server is full`, denied: why || T`The server didn't let you in`, kicked: `${why || 'You were sent off the server'}. You're playing on your own copy now.`, error: T`That address doesn't work${why ? ` (${why})` : ''}` }[st] ?? st;
  $('mp-status').textContent = text;
  if (st === 'lost' || st === 'failed' || st === 'full' || st === 'denied' || st === 'kicked') toast(text, 5000);
  renderMp();
}
$('btn-mp').addEventListener('click', openMp);
$('btn-close-mp').addEventListener('click', closeMp);
$('btn-mp-join').addEventListener('click', () => {
  let url;
  try { url = mpUrl($('mp-url').value); } catch { mpStatus('error'); return; }
  settings.mpUrl = $('mp-url').value.trim(); settings.mpName = $('mp-name').value.trim().slice(0, 20); settings.mpPass = $('mp-pass').value.slice(0, 64);
  // (E1) your game's own key: the server knows you by it, so nobody else can take your name there
  if (!/^[0-9a-f]{32}$/.test(settings.mpKey ?? '')) settings.mpKey = [...globalThis.crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('');
  saveSettings();
  net.connect(url, settings.mpName || 'Player', lookNow(), { key: settings.mpKey, pass: settings.mpPass });
});
$('btn-mp-leave').addEventListener('click', () => mpLeave());
// (F9) In the desktop app: host a game. The app runs the game's own server (with its world kept in the app's data
// folder), and you join it; others on your network join at the address shown, from the app or a browser.
const desktop = window.desktop ?? null;
let hosting = null; // { port, local, share } while the app's server runs
async function hostGame() {
  const b = $('btn-mp-host');
  b.disabled = true;
  if (hosting) {
    if (activeSlot === MP_SLOT || net.live) await mpLeave();
    await desktop.stopHost().catch(() => {});
    hosting = null;
  } else {
    const name = $('mp-name').value.trim().slice(0, 20) || settings.mpName || T`Player`;
    if (!$('mp-name').value.trim()) $('mp-name').value = name;
    const h = await desktop.host({ name }).catch((err) => ({ hosting: false, error: String(err?.message ?? err) }));
    if (h.hosting) {
      hosting = h;
      $('mp-url').value = h.local;
      $('btn-mp-join').click();
    } else toast(escapeHtml(T`The server couldn't start: ${h.error ?? T`no reason given`}`), 5000);
  }
  b.disabled = false;
  renderMp();
}
function renderHost() {
  const b = $('btn-mp-host'), info = $('mp-host-info');
  // (not while playing on someone else's server)
  b.classList.toggle('hidden', !desktop || (!hosting && (net.live || activeSlot === MP_SLOT)));
  b.textContent = hosting ? T`Stop hosting (saves its world)` : T`Host a game`;
  info.classList.toggle('hidden', !hosting);
  if (hosting) info.textContent = hosting.share.length ? T`You're hosting. Others on your network join at ${hosting.share.join(T` or `)} (in the app's Multiplayer, or in a browser).`
    : T`You're hosting, but no network was found: only this computer can join.`;
}
if (desktop) {
  $('btn-mp-host').addEventListener('click', hostGame);
  desktop.onHostStopped(() => { hosting = null; renderMp(); });
  desktop.hosting().then((h) => { if (h?.hosting) { hosting = h; renderMp(); } }).catch(() => {});
}
$('btn-mp-pvp').addEventListener('click', () => { if (net.mayPvp) net.send({ t: 'pvp', on: !net.pvp }); });
async function mpWelcome(m) {
  saveGame(); await world?.saveChunks();
  const key = saveKeyOf(MP_SLOT);
  let save = loadSave(key);
  if (!save || save.seed !== m.seed || save.mpWorld !== m.world || !!save.tall !== !!m.tall) {
    try { localStorage.removeItem(key); } catch { /* storage unavailable */ }
    await store.clear(MP_SLOT);
    save = { seed: m.seed, mpWorld: m.world, ...(m.tall ? { tall: true } : {}) };
  }
  save.villages = m.villages === 2 ? 2 : 1; // (v50: new villages, if the server's world was made for them)
  save.biomes = m.biomes === 2 ? 2 : 0; // (gaps A: the new lands, likewise)
  save.isles = m.isles === 1 ? 1 : 0; // (next Ca: isles at sea, likewise)
  save.sea = m.sea === 1 ? 1 : 0; // (and the great sea)
  save.deep = m.deep === 1 ? 1 : 0; // (next Cb: and the deep layer)
  worldReady = false;
  activeSlot = MP_SLOT; store.setSlot(MP_SLOT);
  pendingEdits.clear();
  for (const [x, y, z, id] of m.edits ?? []) queueEdit(x, y, z, id);
  $('mp').classList.add('hidden'); $('menu').classList.add('hidden');
  await startWorld(save);
  applyPending(true);
  applyKvAll(m.kv);
  loose.clear(); for (const d of m.drops ?? []) netDrop(d); // (what's lying about comes from the server)
  if (m.clock && !net.isHost) applyClock({ ...m.clock, why: 'join' });
  if (net.isHost && m.clock) { sky.time = m.clock.time; day = Math.max(1, m.clock.day | 0); weather.set(m.clock.raining, Math.max(10, m.clock.timer || 60), m.clock.storm); applySeason(); }
  toast(T`Joined the server${net.remotes.size ? T` (${net.remotes.size} other${net.remotes.size === 1 ? '' : 's'} here)` : ''}. Press ${keyLabel(controls.binds.chat)} to chat.`, 3500);
  renderMp();
}
async function mpLeave() {
  net.leave();
  pendingEdits.clear();
  closeMp();
  if (activeSlot === MP_SLOT) await switchSlot(settings.slot, loadSave(saveKeyOf(settings.slot)));
  renderMp();
}
function queueEdit(x, y, z, id) {
  if (isTide(id)) return; // (F10: the tide is each game's own; old servers may still hold some)
  const k = chunkKey(Math.floor(x / CHUNK), Math.floor(z / CHUNK)) + (y < 0 ? DEEP_KEY : 0); // (next Cb: the deep layer's waits for its own chunks)
  let list = pendingEdits.get(k);
  if (!list) pendingEdits.set(k, (list = []));
  list.push([x, y, z, id]);
}
// (R2) are others' changes to this spot still waiting for its part of the world to load?
const editsWaiting = (x, y, z) => pendingEdits.size > 0 && pendingEdits.has(chunkKey(Math.floor(x / CHUNK), Math.floor(z / CHUNK)) + (y < 0 ? DEEP_KEY : 0));
frames.waiting = editsWaiting;
function applyEdit(x, y, z, id) {
  if (world.get(x, y, z) === id) return;
  netApplying = true;
  try { world.setBlock(x, y, z, id); } finally { netApplying = false; }
}
function mpBlock(x, y, z, id) {
  if (isTide(id)) return;
  if (activeSlot !== MP_SLOT || !worldReady) { queueEdit(x, y, z, id); return; }
  if (world.chunkAt(x, z, y)) applyEdit(x, y, z, id); else queueEdit(x, y, z, id);
}
// edits waiting for their part of the world to load
function applyPending(now = false) {
  if (!pendingEdits.size || activeSlot !== MP_SLOT || !world) return;
  for (const [k, list] of pendingEdits) {
    const [x, y, z] = list[0];
    if (!world.chunkAt(x, z, y)) continue;
    for (const [ex, ey, ez, id] of list) applyEdit(ex, ey, ez, id);
    pendingEdits.delete(k);
  }
}
// v39: who runs what. Each part of the world is run by the game of the player nearest it (by chunk; on a tie,
// whoever joined first): its machines cook, its plants grow and its creatures roam there, and it tells the
// others. So a base far from everyone else still works while its builder is there.
const mpOn = () => net.live && activeSlot === MP_SLOT;
// (next Cb) In a world with its deep layer, only a game that has the layer of a spot (at height y) loaded can run
// it: for another player, as World.layersAt would have it at their height (without its memory of the last).
const remoteHasLayer = (py, y) => !(world.minY < 0) || (y < 0 ? py < 12.5 : py > -7.5);
function ownsSpot(x, z, y = 64) {
  if (!mpOn()) return true;
  const cx = Math.floor(x / CHUNK) * CHUNK + 8, cz = Math.floor(z / CHUNK) * CHUNK + 8;
  const mineOk = !(world.minY < 0) || (y < 0 ? world.layers.deep : world.layers.surface);
  const mine = mineOk ? (player.pos.x - cx) ** 2 + (player.pos.z - cz) ** 2 : Infinity;
  for (const [id, r] of net.remotes) {
    if (!r.pos || !remoteHasLayer(r.target.y, y)) continue;
    const d = (r.target.x - cx) ** 2 + (r.target.z - cz) ** 2;
    if (d < mine - 4 || (Math.abs(d - mine) <= 4 && id < net.id)) return false;
  }
  return mineOk;
}
stations.owns = (x, z, y) => ownsSpot(x, z, y);
mobs.owns = (x, z, y) => ownsSpot(x, z, y);
// v39: creatures. Each game runs the ones in its part of the world and, ten times a second, tells the others
// where those are (when they're anywhere near one of them); the others draw them as puppets.
let mobsTimer = 0;
function tickMobsNet() {
  mobs.netTakeOver(dead ? null : player.pos);
  const now = performance.now();
  if (now < mobsTimer || !mpOn() || !net.remotes.size) return;
  mobsTimer = now + 100;
  mobs.netId = net.id;
  const near = (x, z) => { for (const r of net.remotes.values()) if (r.pos && Math.abs(r.target.x - x) < 112 && Math.abs(r.target.z - z) < 112) return true; return false; };
  const { l, g } = mobs.netOut(near);
  if (l.length || g.length) net.send({ t: 'mobs', l, g });
}

// v39: what's in chests and machines, the writing on signs and what's in item frames is shared. Every half
// second each game looks for any that changed since it last sent or heard of them, and sends those.
const kvKnown = { st: new Map(), sign: new Map(), frame: new Map(), ghost: new Map() };
const KV = {
  st: {
    entries: () => stations.map,
    apply: (k, v) => { stations.setOne(k, v); return stations.map.get(k); },
  },
  sign: {
    entries: () => new Map([...signs.texts].map(([k, t]) => [k, [t, signs.colors.get(k) ?? null]])),
    apply: (k, v) => {
      const [x, y, z] = k.split(',').map(Number);
      if (!v) { signs.remove(x, y, z); return undefined; }
      signs.set(x, y, z, String(v[0] ?? ''));
      if (Number.isInteger(v[1])) signs.colors.set(k, v[1]); else signs.colors.delete(k);
      return [signs.texts.get(k), signs.colors.get(k) ?? null];
    },
  },
  // (F3) blueprint ghosts, by their lowest corner: { c: the build, as a code, n: its name }
  ghost: {
    entries: () => new Map([...ghosts].map(([k, g]) => [k, (g.kv ??= { c: g.code, n: g.name })])),
    apply: (k, v) => {
      if (!v) { clearGhost(k, true); return undefined; }
      const g = ghostFrom(k, v);
      if (!g) return undefined;
      ghosts.set(k, g); ghostsDirty = true;
      return (g.kv = { c: g.code, n: g.name });
    },
  },
  frame: {
    entries: () => frames.items,
    apply: (k, v) => { if ((Number.isInteger(v) && v > 0) || (typeof v === 'string' && (v[0] === 'A' || v[0] === 'M' || v[0] === 'H' || (v[0] === 'B' && cleanPat(v.slice(1))) || (v[0] === 'W' && cleanGate(v))) && v.length < 4000)) frames.items.set(k, v); else frames.items.delete(k); return frames.items.get(k); },
  },
};
const kvKey = (v) => (v === undefined || v === null ? '' : JSON.stringify(v));
function applyKv(ch, k, v) {
  if (!KV[ch] || activeSlot !== MP_SLOT) return;
  const got = KV[ch].apply(k, v);
  if (got === undefined || got === null) kvKnown[ch].delete(k); else kvKnown[ch].set(k, kvKey(got));
  if (ch === 'st' && openStationAt && !openStationAt.cart && `${openStationAt.x},${openStationAt.y},${openStationAt.z}` === k) {
    if (v) renderStation(); else closeStation();
  }
}
function applyKvAll(all) {
  for (const ch of Object.keys(kvKnown)) {
    kvKnown[ch].clear();
    for (const [k, v] of Object.entries(all?.[ch] ?? {})) applyKv(ch, k, v);
  }
}
let kvTimer = 0;
function tickKv(dt) {
  const t = performance.now(); // (real time, so a slow frame rate doesn't hold things up)
  if (!mpOn() || !worldReady || t < kvTimer) return;
  kvTimer = t + 500;
  for (const ch of Object.keys(KV)) {
    const known = kvKnown[ch], now = KV[ch].entries();
    for (const [k, v] of now) {
      const s = kvKey(v);
      if (known.get(k) === s) continue;
      known.set(k, s);
      net.send({ t: 'kv', ch, k, v });
    }
    for (const k of [...known.keys()]) {
      if (now.has(k)) continue;
      const [x, y, z] = k.split(',').map(Number);
      if (!world.chunkAt(x, z, y)) continue; // (not gone: just not loaded here)
      known.delete(k);
      net.send({ t: 'kv', ch, k, v: null });
    }
  }
}

// The host's game keeps the clock and the weather and sends them every couple of seconds (and at once when
// something changes); everyone else follows. (Each game still moves its own sun smoothly in between.)
let clockTimer = 0, lastClock = '';
function sendClock(why = '') {
  net.send({ t: 'clock', time: sky.time, day, raining: weather.raining, storm: !!weather.storm, timer: weather.timer, plan: weather.planAhead(), why });
  lastClock = `${day},${weather.raining},${!!weather.storm}`;
  clockTimer = performance.now() + 2000;
}
// (F5) A weather plan from a save or the host, checked over.
function cleanPlan(p) {
  return Array.isArray(p) ? p.slice(0, 6).filter((e) => Array.isArray(e) && Number.isFinite(+e[1])).map(([r, t, st]) => [!!r, Math.max(10, Math.min(3600, +t)), !!st]) : [];
}
function applyClock(c) {
  if (activeSlot !== MP_SLOT || !worldReady || net.isHost) return;
  const ahead = c.at ? Math.min(5, Math.max(0, (Date.now() - c.at) / 1000)) / DAY_LENGTH : 0; // (time on its way)
  const t = (c.time + ahead) % 1;
  let dt = t - sky.time; if (dt > 0.5) dt -= 1; if (dt < -0.5) dt += 1;
  if (Math.abs(dt) > 0.002 || c.why) sky.time = t;
  if (c.day !== day) {
    const was = day;
    day = Math.max(1, c.day | 0); caneToday = 0;
    if (day > was) { const turned = seasonOf(day) !== seasonOf(was); toast(turned ? T`Day ${day}: ${SEASONS[seasonOf(day)].arrives}` : T`Day ${day}`, turned ? 4000 : 2500); }
    applySeason();
  }
  if (c.raining !== weather.raining || !!c.storm !== !!weather.storm) weather.set(c.raining, 1e9, c.storm);
  else weather.timer = 1e9; // (only the host's weather changes by itself)
  weather.shared = { timer: Math.max(0, +c.timer || 0), plan: cleanPlan(c.plan), at: performance.now() }; // (F5: for forecasts)
  if (c.why === 'slept' && performance.now() - sleptAt > 6000) toast(T`The night was slept through`, 2000);
}
function tickClock(dt) {
  if (!net.isHost || activeSlot !== MP_SLOT || !worldReady) return;
  const now = `${day},${weather.raining},${!!weather.storm}`;
  if (performance.now() > clockTimer || now !== lastClock) sendClock();
}
function tickNet(dt) {
  tickClock(dt);
  tickKv(dt);
  if (worldReady) { tickMobsNet(); tickBed(); }
  if ((pendingTimer -= dt) <= 0) { pendingTimer = 0.4; applyPending(); }
  const p = player.pos;
  net.realmOf = inHush; // (R2)
  net.update(dt, net.live && activeSlot === MP_SLOT && !dead ? {
    pos: p, yaw: player.yaw, pitch: player.pitch, held: inventory.heldId(), speed: Math.hypot(player.vel.x, player.vel.z),
    swimming: player.inWater && !player.onGround, onGround: player.onGround, gliding: player.gliding,
  } : null, (pos) => {
    const x = Math.floor(pos.x), y = Math.min(H - 1, Math.max(0, Math.floor(pos.y + 1.2))), z = Math.floor(pos.z);
    return { sun: lightUniforms.uDay.value * skyBrightness(world.skyAt(x, y, z)), torch: lightBrightness(world.lightAt(x, y, z)) * lightUniforms.uFlicker.value, ambient: lightUniforms.uAmbient.value };
  });
}
// chat: T (or the 💬 button) opens a line to type in; the last few messages show for a while
function addChat(name, text, mine = false, sys = false) {
  const log = $('chat-log'), d = document.createElement('div');
  if (name) { const b = document.createElement('b'); b.textContent = `${name}${mine ? T` (you)` : ''}: `; d.append(b); }
  d.append(document.createTextNode(text));
  if (!name) d.style.fontStyle = 'italic';
  if (sys) d.classList.add('sys'); // (E1: an answer from the server, just for you: it stays a little longer)
  log.append(d);
  while (log.children.length > 14) log.firstChild.remove();
  const stay = sys ? 20000 : 10000;
  setTimeout(() => d.classList.add('fade'), stay);
  setTimeout(() => d.remove(), stay + 1200);
  renderMp();
}

// ---------- server admin (E1) ----------
// Operators can send players off, ban and mute them, move them, set the time and weather, and protect areas
// (see the commands with /help in chat; the server checks who may). In a protected area only operators and the
// players it allows can build or dig, though anyone can open its doors and pull its levers.
let mpRefused = 0, mpWarned = 0;
function mpBlocked(x, z) {
  if (!net.live || !net.areas.length || activeSlot !== MP_SLOT) return false;
  return !!blockedBy(net.areas, x, z, net.name, net.op);
}
function mpProtectedToast() {
  if (performance.now() - mpWarned < 2500) return;
  mpWarned = performance.now();
  const a = blockedBy(net.areas, player.pos.x, player.pos.z, net.name, net.op);
  toast(T`${a ? a.name : T`This area`} is protected: only operators${a?.allow?.length ? T` and ${a.allow.join(', ')}` : ''} can build here`, 2500);
}
function mpTp(p, by) {
  if (!worldReady || activeSlot !== MP_SLOT || dead) return;
  if (ridingMob) dismount();
  if (riding) getOutOfCart();
  if (boarded) leaveVehicle();
  player.spawn(p[0], p[1] + 0.05, p[2]);
  player.vel.set(0, 0, 0); fallTop = null;
  toast(by ? T`${by} moved you` : T`You were moved`, 2000);
}
// (the host's game keeps the clock and the weather, so an operator's /time and /weather come here)
function mpAdmin(m) {
  if (activeSlot !== MP_SLOT || !worldReady) return;
  if (m.what === 'time' && Number.isFinite(m.v)) sky.time = Math.max(0, Math.min(0.999, m.v));
  else if (m.what === 'weather') { if (m.v === 'clear') weather.set(false); else weather.set(true, undefined, m.v === 'storm'); }
  else return;
  sendClock('admin');
}
// the operators' part of the Multiplayer window: a row for each player
const mpCmd = (text) => net.send({ t: 'chat', text });
function renderMpAdmin() {
  const box = $('mp-admin');
  box.classList.toggle('hidden', !net.live || !net.op);
  if (!net.live || !net.op) { box.textContent = ''; return; }
  const sig = [...net.remotes.values()].map((r) => r.name).join('|');
  if (box.dataset.sig === sig && box.children.length) return;
  box.dataset.sig = sig;
  box.textContent = '';
  const head = document.createElement('p');
  head.className = 'hint'; head.textContent = T`You're an operator. Type /help in chat for everything you can do.`;
  box.append(head);
  const quick = document.createElement('div');
  quick.className = 'mp-row';
  for (const [label, cmd] of [['☀ Day', '/time day'], ['🌙 Night', '/time night'], ['Clear', '/weather clear'], ['Rain', '/weather rain']]) {
    const b = document.createElement('button'); b.className = 'btn small'; b.textContent = label;
    b.addEventListener('click', () => mpCmd(cmd)); quick.append(b);
  }
  box.append(quick);
  for (const r of net.remotes.values()) {
    const row = document.createElement('div'); row.className = 'mp-row';
    const n = document.createElement('span'); n.className = 'mp-who'; n.textContent = r.name; row.append(n);
    for (const [label, cmd, sure] of [[T`Go to`, `/tp ${r.name}`], [T`Bring`, `/tp ${r.name} ${net.name}`], [T`Mute`, `/mute ${r.name}`], [T`Kick`, `/kick ${r.name}`, true], [T`Ban`, `/ban ${r.name}`, true], [T`Make op`, `/op ${r.name}`, true]]) {
      const b = document.createElement('button'); b.className = 'btn small'; b.textContent = label;
      b.addEventListener('click', () => {
        // (the ones that can't be taken back ask once more)
        if (sure && b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = T`${label}: sure?`; setTimeout(() => { b.dataset.sure = ''; b.textContent = label; }, 3000); return; }
        mpCmd(cmd); b.dataset.sure = ''; b.textContent = label;
      });
      row.append(b);
    }
    box.append(row);
  }
  if (!net.remotes.size) { const p = document.createElement('p'); p.className = 'hint'; p.textContent = T`Nobody else is here.`; box.append(p); }
}
function openChat() {
  if (!net.live && !modCommands.size) { toast(T`Chat is for multiplayer: Menu → Multiplayer`); return; } // (E8: or a mod's commands)
  const inp = $('chat-input');
  inp.classList.remove('hidden');
  controls.reset();
  setTimeout(() => inp.focus(), 0);
}
function closeChat() { const inp = $('chat-input'); inp.value = ''; inp.classList.add('hidden'); inp.blur(); }
$('chat-input').addEventListener('keydown', (e) => {
  e.stopPropagation();
  if (e.key === 'Enter') {
    const t = e.target.value.trim();
    const r = t.startsWith('/') ? runCommand(t) : null; // (E8: a mod's command)
    if (r !== null) toast(escapeHtml(r || `${t.split(/\s+/)[0]}: done`), 2500);
    else if (t && net.live) net.send({ t: 'chat', text: t });
    closeChat();
  }
  else if (e.key === 'Escape') closeChat();
});
$('chat-input').addEventListener('blur', () => setTimeout(closeChat, 150));
$('btn-chat').addEventListener('click', openChat);

// ---------- menu ----------
function updateAutoJumpLabel() { $('btn-autojump').textContent = T`Auto-jump: ${player?.autoJump ? T`on` : T`off`}`; }
$('btn-respawn').addEventListener('click', respawnPlayer);
$('btn-close-station').addEventListener('click', closeStation);
$('station').addEventListener('click', (e) => { if (e.target.id === 'station') closeStation(); });
$('btn-menu').addEventListener('click', () => {
  paused = true; controls.reset(); document.exitPointerLock?.();
  $('menu').classList.remove('hidden');
});
$('btn-close-menu').addEventListener('click', () => { $('menu').classList.add('hidden'); paused = false; });
$('btn-autojump').addEventListener('click', () => { player.autoJump = !player.autoJump; updateAutoJumpLabel(); saveGame(); });
function updateWearLabel() { $('btn-wear').textContent = T`Tool wear: ${settings.wear ? T`on` : T`off`}`; }
function updateRefillLabel() { inventory.autoRefill = settings.autoRefill !== false; $('btn-refill').textContent = T`Auto-refill hotbar: ${inventory.autoRefill ? T`on` : T`off`}`; }
updateRefillLabel();
$('btn-refill').addEventListener('click', () => { settings.autoRefill = settings.autoRefill === false; updateRefillLabel(); saveSettings(); });
updateWearLabel();
$('btn-wear').addEventListener('click', () => { settings.wear = !settings.wear; updateWearLabel(); saveSettings(); });
function updateHazardsLabel() { $('btn-hazards').textContent = T`Earthquakes, floods and wildfires: ${settings.hazards === false ? T`off` : T`on`}`; } // (E7)
updateHazardsLabel();
$('btn-hazards').addEventListener('click', () => { settings.hazards = settings.hazards === false; updateHazardsLabel(); saveSettings(); });
$('btn-save').addEventListener('click', () => toast(saveGame() ? T`World saved` : T`Could not save (storage unavailable)`));
$('btn-worlds').addEventListener('click', openWorlds);
$('btn-close-worlds').addEventListener('click', closeWorlds);
$('btn-open-map').addEventListener('click', () => { $('menu').classList.add('hidden'); openMap(); });
$('btn-guide').addEventListener('click', () => { $('menu').classList.add('hidden'); openGuide(); });
$('btn-keys').addEventListener('click', () => { $('menu').classList.add('hidden'); $('keys').classList.remove('hidden'); renderKeys(); });
$('btn-close-keys').addEventListener('click', () => { controls.capture = null; $('keys').classList.add('hidden'); $('menu').classList.remove('hidden'); });
$('btn-keys-reset').addEventListener('click', () => { settings.keys = {}; applyKeys(); saveSettings(); renderKeys(); });
$('btn-mode').addEventListener('click', () => {
  if (stakes === 'hardcore' && !creative) { toast(T`A hardcore world has no creative mode: one life, no tricks`, 2400); return; }
  creative = !creative;
  applyCreative();
  updateStakesLabel();
  toast(creative ? T`Creative mode: no harm, no hunger, and every block in 🎒` : T`Survival mode`, 2200);
  saveGame();
});
$('fov').value = settings.fov;
let sprintFov = 0; // (v41: the view widens a little while you sprint)
function tickSprintFov(dt) {
  const want = player.gliding ? Math.min(1.5, Math.hypot(player.vel.x, player.vel.z, player.vel.y) / 12) : player.sprinting && Math.hypot(player.vel.x, player.vel.z) > 3 ? 1 : 0;
  const was = sprintFov;
  sprintFov += (want - sprintFov) * Math.min(1, dt * 8);
  if (Math.abs(sprintFov - was) > 1e-4) { camera.fov = settings.fov * (1 + 0.1 * sprintFov); camera.updateProjectionMatrix(); }
}
function applyFov() {
  camera.fov = settings.fov * (1 + 0.1 * sprintFov);
  camera.updateProjectionMatrix();
  $('fov-label').textContent = T`Field of view: ${settings.fov}°`;
}
applyFov();
$('fov').addEventListener('input', (e) => { settings.fov = +e.target.value; applyFov(); saveSettings(); });
$('version').textContent = T`Version ${GAME_VERSION}`;
function updateBreakLabel() { $('btn-break').textContent = T`Touch breaking: ${settings.doubleTap ? T`double-tap & hold` : 'hold'}`; }
updateBreakLabel();
$('btn-break').addEventListener('click', () => { settings.doubleTap = !settings.doubleTap; controls.doubleTapBreak = settings.doubleTap; updateBreakLabel(); saveSettings(); });
function updateTipsLabel() { $('btn-tips').textContent = T`Tooltips: ${settings.tips ? T`on` : T`off`}`; }
updateTipsLabel();

// ---------- (next D) accessibility: captions, colours, text size, hold-or-toggle keys ----------
const captions = new Captions($('captions'));
const TEXT_SIZES = [[T`Normal`, 1], [T`Large`, 1.2], [T`Larger`, 1.4]];
function applyAccess() {
  captions.on = !!settings.captions;
  if (!captions.on) captions.clear();
  document.body.classList.toggle('cb', !!settings.cbUi);
  // (F7) the interface size scales the HUD (--hud-zoom) and, with the text size, the panels and words (--ui-zoom);
  // the bigger the panels, the sooner they go to one column (the text-N classes, by the size they come to)
  const z = uiZoom(), step = z >= 1.3 ? 2 : z >= 1.1 ? 1 : 0;
  document.documentElement.style.setProperty('--ui-zoom', z);
  fitHud();
  for (let i = 1; i < TEXT_SIZES.length; i++) document.body.classList.toggle(`text-${i}`, step === i);
  if (controls) {
    controls.toggleSprint = !!settings.sprintToggle; controls.toggleSneak = !!settings.sneakToggle;
    if (!controls.toggleSprint) controls.sprintOn = false;
    if (!controls.toggleSneak) controls.sneakOn = false;
  }
  $('btn-text-size').textContent = T`Text size: ${TEXT_SIZES[settings.textSize][0]}`;
  $('ui-scale').value = settings.uiScale;
  $('ui-scale-label').textContent = T`Interface size: ${settings.uiScale}%`;
  $('btn-captions').textContent = T`Sound captions: ${settings.captions ? T`on` : T`off`}`;
  $('btn-cb').textContent = T`Colour-blind friendly colours: ${settings.cbUi ? T`on` : T`off`}`;
  $('btn-sprint-mode').textContent = T`Sprint key: ${settings.sprintToggle ? T`press to turn on and off` : 'hold'}`;
  $('btn-sneak-mode').textContent = T`Sneak key: ${settings.sneakToggle ? T`press to turn on and off` : 'hold'}`;
  $('btn-guided').textContent = T`Guided start: ${settings.guided ? T`on` : T`off`}`;
  renderToggles();
  renderGuided();
  if (worldReady) { renderHotbar(); if (!$('inventory').classList.contains('hidden')) renderInventory?.(); }
}
// (F7) the HUD at the interface size, but never wider than the screen (the hotbar on a phone held upright)
function fitHud() {
  const root = document.documentElement, el = $('hotbar-wrap'), want = settings.uiScale / 100;
  const was = +getComputedStyle(root).getPropertyValue('--hud-zoom') || 1, w = el.getBoundingClientRect().width / was;
  root.style.setProperty('--hud-zoom', w > 0 ? Math.max(0.5, Math.min(want, (window.innerWidth - 8) / w)) : want);
}
window.addEventListener('resize', () => fitHud());
// what a toggled sprint or sneak is doing, shown above the hotbar
function renderToggles() {
  const on = [];
  if (controls?.sprintOn) on.push('🏃 Sprinting');
  if (controls?.sneakOn) on.push('🐢 Sneaking');
  $('toggles').textContent = on.join('   ');
  $('toggles').classList.toggle('hidden', !on.length);
}
const flipSetting = (k) => () => { settings[k] = !settings[k]; saveSettings(); applyAccess(); };
for (const [id, k] of [['btn-captions', 'captions'], ['btn-cb', 'cbUi'], ['btn-sprint-mode', 'sprintToggle'], ['btn-sneak-mode', 'sneakToggle'], ['btn-guided', 'guided']]) $(id).addEventListener('click', flipSetting(k));
$('btn-text-size').addEventListener('click', () => { settings.textSize = (settings.textSize + 1) % TEXT_SIZES.length; saveSettings(); applyAccess(); });
// (F8) the language: the browser's (Automatic), or one picked; a change takes a reload
function langLabel() {
  const name = (c) => LANGS.find((l) => l.code === c)?.name ?? c;
  $('btn-lang').textContent = settings.lang === 'auto' ? T`Language: Automatic (${name(gameLang)})` : T`Language: ${name(settings.lang)}`;
}
$('btn-lang').addEventListener('click', () => {
  const cycle = ['auto', ...LANGS.map((l) => l.code)];
  settings.lang = cycle[(cycle.indexOf(settings.lang) + 1) % cycle.length];
  saveSettings(); langLabel();
  const want = settings.lang === 'auto' ? null : settings.lang;
  if (want && want !== gameLang) { toast(T`Changing the language…`, 1500); setTimeout(() => location.reload(), 600); }
});
langLabel();
$('ui-scale').addEventListener('input', (e) => { settings.uiScale = Math.max(75, Math.min(150, +e.target.value || 100)); saveSettings(); applyAccess(); });

// Sound captions: each sound worth knowing about gets a line, with an arrow where we know where it came from.
// (Your own footsteps, digging and clicks aren't captioned: you know you're making them.)
const SOUND_CAPTIONS = {
  boom: (g = 1) => g > 0.1 && T`Explosion`,
  thunder: () => T`Thunder`,
  fuse: () => T`Fuse fizzes`,
  alarm: () => T`Reactor alarm`,
  door: (open) => (open ? T`Door opens` : T`Door closes`),
  splash: () => T`Splash`,
  zap: () => T`Electric zap`,
  horn: () => T`Horn blows`,
  hoot: (g = 1) => g > 0.1 && T`Train whistle`,
  ding: () => T`Chime`,
  geiger: () => T`Geiger counter clicks`,
  arrowHit: () => T`Arrow hits`,
  crackle: (g = 1) => g > 0.25 && T`Fire crackles`,
  mob: (kind, g = 1, hurt = false) => {
    if (g <= 0.1) return null;
    const spec = SPECIES[kind], name = spec?.name ?? capital(kind);
    const text = hurt ? T`${name} hurt` : `${name} ${CALLS[kind] ?? (spec?.boss ? 'roars' : spec?.hostile ? 'snarls' : 'calls')}`;
    let near = null, best = 48;
    for (const m of mobs.mobs) {
      if (m.kind !== kind || m.dying) continue;
      const d = m.pos.distanceTo(player.pos);
      if (d < best) { best = d; near = m; }
    }
    return [text, near ? arrowTo(player.pos, player.yaw, near.pos.x, near.pos.z) : ''];
  },
};
for (const [fn, caption] of Object.entries(SOUND_CAPTIONS)) {
  if (typeof sound[fn] !== 'function') continue;
  const play = sound[fn].bind(sound);
  sound[fn] = (...a) => {
    const r = play(...a);
    if (captions.on) { const c = caption(...a); if (c) captions.show(...(Array.isArray(c) ? c : [c])); }
    return r;
  };
}

// ---------- (next D) the guided start ----------
let guided = finishedGuided(), guidedFrom = null, guideOpened = false, guidedTip = null, guidedTipT = 0, guidedDoneT = 0;
function guidedCtx() {
  const has = (id) => inventory.count(id) > 0;
  const ex = Math.floor(player.pos.x), ey = Math.floor(player.pos.y + 1.5), ez = Math.floor(player.pos.z);
  return {
    touch: isPhone, doubleTap: settings.doubleTap,
    key: (a) => keyLabel(controls?.binds?.[a] ?? DEFAULT_KEYS[a]),
    hasAny: (test) => inventory.slots.some((sl) => sl && test(itemName(sl.id))),
    achieved: (id) => achieved.has(id),
    hasTable: has(BK.TABLE), hasPick: has(BK.WOOD_PICK), hasStonePick: has(BK.STONE_PICK), hasCobble: has(BK.COBBLE), hasTorch: has(BK.TORCH),
    moved: guidedFrom ? Math.hypot(player.pos.x - guidedFrom.x, player.pos.z - guidedFrom.z) : 0,
    guideOpened, hunger, health, air, day,
    dusk: lightUniforms.uDay.value < 0.5 && world.skyAt(ex, ey, ez) >= 12,
    dark: world.skyAt(ex, ey, ez) < 3 && world.lightAt(ex, ey, ez) < 4,
  };
}
function renderGuided() {
  const card = $('start-card');
  const going = guided.step < GUIDED_STEPS.length;
  const show = !!settings.guided && worldReady && !creative && !photoMode && (going || guidedDoneT > 0 || !!guidedTip);
  card.classList.toggle('hidden', !show);
  if (!show) { $('sc-tip').classList.add('hidden'); return; }
  $('sc-count').textContent = going ? T`${guided.step + 1} of ${GUIDED_STEPS.length}` : '';
  const text = going ? GUIDED_STEPS[guided.step].text(guidedCtx()) : guidedDoneT > 0 ? T`That's everything. Have fun!` : '';
  $('sc-text').textContent = text;
  $('sc-text').classList.toggle('hidden', !text);
  $('sc-tip').textContent = guidedTip ?? '';
  $('sc-tip').classList.toggle('hidden', !guidedTip);
}
// once a second, from tickProgress
function tickGuidedStart() {
  if (!settings.guided || creative) return;
  guidedFrom ??= player.pos.clone();
  const before = guided.step;
  const r = tickGuided(guided, guidedCtx());
  if (r.tip) { guidedTip = r.tip; guidedTipT = 14; sound.pop(); }
  else if (guidedTipT > 0 && --guidedTipT <= 0) guidedTip = null;
  if (r.finished) { guidedDoneT = 8; sound.levelUp?.() ?? sound.pop(); }
  else if (guided.step !== before) sound.pop();
  else if (guidedDoneT > 0) guidedDoneT--;
  renderGuided();
}
// ✕ on the card: no more guiding in this world (the menu's Guided start setting turns it off everywhere)
$('sc-close').addEventListener('click', () => {
  guided.step = GUIDED_STEPS.length; guided.tips = GUIDED_TIPS.map((t) => t.id);
  guidedTip = null; guidedDoneT = 0;
  renderGuided();
  toast(T`Guided start closed for this world. Turn it back on for new worlds from the menu.`, 3000);
});
// (v38) your character's colours: each button steps through its part's colours
function updateLookButtons() {
  for (const part of Object.keys(LOOKS)) {
    const b = $(`btn-look-${part}`);
    const c = LOOKS[part][settings.look[part] % LOOKS[part].length];
    if (b) b.style.boxShadow = `inset 0 -6px 0 #${c.toString(16).padStart(6, '0')}`;
  }
}
for (const part of Object.keys(LOOKS)) {
  $(`btn-look-${part}`)?.addEventListener('click', () => {
    settings.look[part] = ((settings.look[part] ?? 0) + 1) % LOOKS[part].length;
    refreshLook();
    updateLookButtons(); saveSettings();
  });
}
updateLookButtons();
function updateGfxLabels() {
  const g = settings.gfx;
  $('btn-gfx-shadows').textContent = T`Sun shadows: ${SHADOW_LEVELS[g.shadows]}`;
  $('btn-gfx-traced').textContent = T`Traced lighting: ${TRACED_LEVELS[g.traced]}`;
  $('btn-gfx-godrays').textContent = T`God rays: ${GODRAY_LEVELS[g.godrays | 0]}`;
  // (v48) how strong the volumetric rays are, by sun and by moon: shown only with volumetric god rays
  for (const k of ['sun', 'moon']) {
    $(`${k}-ray-row`).classList.toggle('hidden', (g.godrays | 0) !== 2);
    $(`${k}-ray`).value = settings[`${k}Rays`];
    $(`${k}-ray-label`).textContent = T`${k === 'sun' ? T`Sun` : T`Moon`} ray strength: ${settings[`${k}Rays`] ? `${settings[`${k}Rays`]}%` : T`off`}`;
  }
  $('torch-shadows').value = g.torches;
  $('torch-shadows-label').textContent = T`Torch shadows: ${g.torches ? T`nearest ${g.torches}` : T`off`}`;
  $('torch-shafts').value = g.shafts;
  $('torch-shafts-label').textContent = T`Torch light shafts: ${g.shafts ? T`nearest ${g.shafts}` : T`off`}`;
  $('shaft-str').value = settings.shaftStr;
  $('shaft-str-label').textContent = T`Torch light shaft strength: ${settings.shaftStr}%`;
  $('torch-rate').value = g.torchRate;
  $('torch-rate-label').textContent = T`Torch shadows redrawn per frame: ${g.torchRate}`;
  for (const key of GFX_TOGGLES) { const b = $(`btn-gfx-${key}`); if (b) b.textContent = `${GFX_NAMES[key]}: ${g[key] ? T`on` : T`off`}`; }
}
updateGfxLabels();
// v38: presets. Picking one sets everything below; touching any one setting makes it Custom. Auto keeps
// stepping up or down a level to hold a smooth frame rate.
const PRESET_CYCLE = ['auto', ...PRESET_ORDER, 'custom'];
const autoGfx = { level: 2, ceiling: 4, timer: 8, fps: [], good: 0 };
function applyPreset(name, quiet = false) {
  const g = GFX_PRESETS[name === 'auto' ? PRESET_ORDER[autoGfx.level] : name];
  if (g) for (const [k, v] of Object.entries(g)) { settings.gfx[k] = v; gfx.set(k, v); }
  updateGfxLabels(); saveSettings();
  if (!quiet && name === 'auto') toast(T`Graphics: Auto (${PRESET_NAMES[PRESET_ORDER[autoGfx.level]]} for now)`, 2000);
}
function updatePresetLabel() {
  const p = settings.gfxPreset;
  $('btn-gfx-preset').textContent = T`Graphics preset: ${PRESET_NAMES[p] ?? T`Custom`}${p === 'auto' ? ` (${PRESET_NAMES[PRESET_ORDER[autoGfx.level]]})` : ''}`;
}
function goCustom() { if (settings.gfxPreset !== 'custom') { settings.gfxPreset = 'custom'; updatePresetLabel(); } }
$('btn-gfx-preset').addEventListener('click', () => {
  const i = PRESET_CYCLE.indexOf(settings.gfxPreset);
  let next = PRESET_CYCLE[(i + 1) % PRESET_CYCLE.length];
  if (next === 'custom') next = PRESET_CYCLE[0];
  settings.gfxPreset = next;
  if (next === 'auto') { autoGfx.level = 2; autoGfx.ceiling = 4; autoGfx.timer = 6; autoGfx.fps = []; autoGfx.good = 0; }
  applyPreset(next); updatePresetLabel();
});
// Auto: watch the frame rate while playing; below 40 fps step down a level (and don't climb back above
// it), comfortably above 57 for a while step up.
function tickAutoGfx(dt) {
  if (settings.gfxPreset !== 'auto' || paused || dead || document.hidden || saving()) return; // (not while the battery saver holds it at 30 fps)
  if (perf.fps) autoGfx.fps.push(perf.fps);
  if ((autoGfx.timer -= dt) > 0) return;
  autoGfx.timer = 5;
  const f = autoGfx.fps.sort((a, b) => a - b), med = f[f.length >> 1] ?? 60;
  autoGfx.fps = [];
  if (f.length < 4) return;
  let to = autoGfx.level;
  // (v48: while Auto resolution can still draw fewer pixels, it does that first; and it climbs back first)
  if (med < 40 && to > 0) { if (!autoResCanDrop()) { to--; autoGfx.ceiling = to; } autoGfx.good = 0; }
  else if (med > 57 && to < autoGfx.ceiling && !autoResCanRise()) { if (++autoGfx.good >= 2) { to++; autoGfx.good = 0; } }
  else autoGfx.good = 0;
  if (to !== autoGfx.level) {
    autoGfx.level = to; applyPreset('auto', true); updatePresetLabel();
    toast(T`Graphics: ${PRESET_NAMES[PRESET_ORDER[to]]} (auto, ${med} fps)`, 1800);
  }
}
updatePresetLabel();
// (F7) the battery saver holds the effects at the Low preset's (or under them, if they're lower already); the
// settings themselves are kept, and come back when it's off
{
  const set = gfx.set.bind(gfx), low = GFX_PRESETS.low;
  gfx.set = (k, v) => set(k, saving() && k in low ? (typeof v === 'number' ? Math.min(v, +low[k] || 0) : v && !!low[k]) : v);
}
let savingNow = null;
function applySaver() {
  const on = saving();
  $('btn-battery').textContent = T`Battery saver: ${settings.battery}${settings.battery === 'auto' ? ` (${on ? T`on now: the battery is low` : T`off for now`})` : ''}`;
  $('battery-about').textContent = on ? T`Saving the battery: 30 fps (10 in menus), a lower resolution, and the Low preset's effects.` : '';
  if (on === savingNow) return;
  savingNow = on;
  for (const [k, v] of Object.entries(settings.gfx)) gfx.set(k, v);
  applyRes(); updateResLabel();
  if (mobs) mobs.slowFar = on;
  if (worldReady) toast(on ? T`Battery saver on` : T`Battery saver off`, 1500);
}
$('btn-battery').addEventListener('click', () => {
  settings.battery = { off: 'on', on: 'auto', auto: 'off' }[settings.battery];
  saveSettings(); applySaver();
});
navigator.getBattery?.().then((b) => {
  const look = () => { battery.low = !b.charging && b.level <= 0.2; applySaver(); };
  for (const ev of ['levelchange', 'chargingchange']) b.addEventListener(ev, look);
  look();
}).catch(() => { /* (no battery to watch) */ });
if (settings.gfxPreset === 'auto') applyPreset('auto', true);
$('torch-shadows').addEventListener('input', (e) => { goCustom(); settings.gfx.torches = +e.target.value; gfx.set('torches', settings.gfx.torches); updateGfxLabels(); saveSettings(); });
$('torch-shafts').addEventListener('input', (e) => { goCustom(); settings.gfx.shafts = +e.target.value; gfx.set('shafts', settings.gfx.shafts); updateGfxLabels(); saveSettings(); });
// (v48) how bright the torch light shafts are: a setting of its own, not part of the presets
$('shaft-str').addEventListener('input', (e) => { settings.shaftStr = +e.target.value; gfx.shaftStr = settings.shaftStr / 100; updateGfxLabels(); saveSettings(); });
$('torch-rate').addEventListener('input', (e) => { goCustom(); settings.gfx.torchRate = +e.target.value; gfx.set('torchRate', settings.gfx.torchRate); updateGfxLabels(); saveSettings(); });
$('btn-gfx-traced').addEventListener('click', () => { goCustom(); settings.gfx.traced = (settings.gfx.traced + 1) % 3; gfx.set('traced', settings.gfx.traced); updateGfxLabels(); saveSettings(); });
for (const k of ['sun', 'moon']) $(`${k}-ray`).addEventListener('input', (e) => { settings[`${k}Rays`] = +e.target.value; gfx[`${k}Rays`] = settings[`${k}Rays`] / 100; updateGfxLabels(); saveSettings(); });
$('btn-gfx-godrays').addEventListener('click', () => { goCustom(); settings.gfx.godrays = ((settings.gfx.godrays | 0) + 1) % 3; gfx.set('godrays', settings.gfx.godrays); updateGfxLabels(); saveSettings(); });
$('btn-gfx-shadows').addEventListener('click', () => { goCustom(); settings.gfx.shadows = (settings.gfx.shadows + 1) % 3; gfx.set('shadows', settings.gfx.shadows); updateGfxLabels(); saveSettings(); });
if (!PT_ENABLED) $('btn-gfx-pathtrace')?.remove(); // (path tracing is off for now, see graphics.js)
for (const key of GFX_TOGGLES) {
  $(`btn-gfx-${key}`)?.addEventListener('click', () => { if (key !== 'pathtrace') goCustom(); settings.gfx[key] = !settings.gfx[key]; gfx.set(key, settings.gfx[key]); updateGfxLabels(); saveSettings(); });
}
$('btn-tips').addEventListener('click', () => { settings.tips = !settings.tips; updateTipsLabel(); saveSettings(); if (!settings.tips) $('inv-tip').classList.remove('show'); });
// (v48) resolution: Auto, or a fixed level (only those the screen can show)
const fmtRes = (r) => `${+r.toFixed(2)}×`;
function updateResLabel() {
  $('btn-res').textContent = settings.res === 'auto' ? T`Resolution: Auto (${fmtRes(renderRatio())})` : T`Resolution: ${fmtRes(+settings.res)}`;
}
$('btn-res').addEventListener('click', () => {
  const fixed = RES_LEVELS.filter((r) => r <= Math.max(1, dpr()) + 0.01);
  const cycle = ['auto', ...fixed];
  const i = cycle.findIndex((v) => String(v) === String(settings.res));
  settings.res = cycle[(i + 1) % cycle.length];
  if (settings.res === 'auto') resetAutoRes();
  applyRes(); updateResLabel(); saveSettings();
});
updateResLabel();
applySaver(); // (F7)
// Auto resolution: every few seconds, below 50 fps draw a level smaller; comfortably above 57 for a while, a level
// larger again (but not past a level that was too slow until half a minute has gone by)
const autoResCanDrop = () => settings.res === 'auto' && autoRes.i > 0 && (autoResLevels()[autoRes.i] > RES_FLOOR + 0.01 || settings.gfxPreset !== 'auto' || autoGfx.level === 0);
const autoResCanRise = () => settings.res === 'auto' && autoRes.i < autoResLevels().length - 1;
function tickAutoRes(dt) {
  if (settings.res !== 'auto' || paused || dead || document.hidden || saving()) return;
  if (perf.fps) autoRes.fps.push(perf.fps);
  if (autoRes.capT > 0 && (autoRes.capT -= dt) <= 0) autoRes.cap = autoResLevels().length - 1;
  if ((autoRes.timer -= dt) > 0) return;
  autoRes.timer = 3;
  const f = autoRes.fps.sort((a, b) => a - b), med = f[f.length >> 1] ?? 60;
  autoRes.fps = [];
  if (f.length < 4) return;
  let i = autoRes.i;
  if (med < 50 && autoResCanDrop()) { i--; autoRes.cap = i; autoRes.capT = 30; autoRes.good = 0; }
  else if (med > 57 && i < Math.min(autoRes.cap, autoResLevels().length - 1)) { if (++autoRes.good >= 2) { i++; autoRes.good = 0; } }
  else autoRes.good = 0;
  if (i !== autoRes.i) { autoRes.i = i; applyRes(); updateResLabel(); }
}
function updatePerfLabel() { $('btn-perf').textContent = T`Performance info: ${settings.perf ? T`on` : T`off`}`; }
updatePerfLabel();
$('perf').classList.toggle('hidden', !settings.perf);
$('btn-perf').addEventListener('click', () => {
  settings.perf = !settings.perf;
  $('perf').classList.toggle('hidden', !settings.perf);
  updatePerfLabel();
  saveSettings();
});
function updateDifficultyLabel() {
  $('btn-difficulty').textContent = T`Difficulty: ${difficulty().name}`;
  $('difficulty-about').textContent = difficulty().about;
}
// (gaps B) what dying costs in this world: keep everything, or leave a grave. A hardcore world stays hardcore.
const STAKES_ABOUT = {
  keep: [T`keep everything`, T`You come back with everything you were carrying.`],
  grave: [T`leave a grave`, T`What you carry stays in a grave where you fall (less a quarter of your coins) till you come back for it.`],
  hardcore: [T`hardcore`, T`One life. If you die, this world is over. (This can't be changed.)`],
};
function updateStakesLabel() {
  const [name, about] = STAKES_ABOUT[stakes];
  $('btn-stakes').textContent = T`When you die: ${name}`;
  $('btn-stakes').disabled = stakes === 'hardcore' || creative;
  $('stakes-about').textContent = creative ? T`Nothing can hurt you in creative mode.` : about;
}
$('btn-stakes').addEventListener('click', () => {
  if (stakes === 'hardcore' || creative) return;
  stakes = stakes === 'keep' ? 'grave' : 'keep';
  updateStakesLabel();
  saveGame();
});
$('btn-over-new').addEventListener('click', () => { $('death').classList.add('hidden'); dead = false; newWorldIn(settings.slot, false, null, true); });
$('btn-over-worlds').addEventListener('click', () => { $('death').classList.add('hidden'); dead = false; openWorlds(); });
updateDifficultyLabel();
$('btn-difficulty').addEventListener('click', () => {
  const i = DIFFICULTY_ORDER.indexOf(settings.difficulty);
  settings.difficulty = DIFFICULTY_ORDER[(i + 1) % DIFFICULTY_ORDER.length];
  updateDifficultyLabel();
  saveSettings();
});
$('view').value = settings.viewDistance;
$('view').addEventListener('input', (e) => {
  settings.viewDistance = +e.target.value;
  applyViewDistance();
  saveSettings();
});
const farLabel = () => { $('btn-far').textContent = T`Distant land: ${settings.farLand !== false ? T`on` : T`off`}`; };
farLabel();
// v45: distance fog can be turned off (the far edge of the world then shows; underwater still closes in)
const fogLabel = () => { $('btn-fog').textContent = T`Distance fog: ${settings.fog !== false ? T`on` : T`off`}`; };
fogLabel();
$('btn-fog').addEventListener('click', () => { settings.fog = settings.fog === false; applyViewDistance(); fogLabel(); saveSettings(); });
$('btn-far').addEventListener('click', () => { settings.farLand = settings.farLand === false; applyViewDistance(); farLabel(); saveSettings(); });
$('sens').value = settings.sens;
$('sens').addEventListener('input', (e) => { settings.sens = +e.target.value; controls.lookSens = settings.sens / 1000; saveSettings(); });
$('music').value = settings.music;
$('music').addEventListener('input', (e) => { settings.music = +e.target.value; music.volume = settings.music / 100; saveSettings(); });
$('volume').value = settings.volume;
$('volume').addEventListener('input', (e) => {
  settings.volume = +e.target.value;
  sound.volume = settings.volume / 100;
  sound.applyVolume();
  saveSettings();
});
$('volume').addEventListener('change', () => sound.pop());
$('btn-inventory').addEventListener('click', () => toggleInventory());
$('btn-close-inv').addEventListener('click', closeInventory);
$('inventory').addEventListener('click', (e) => { if (e.target.id === 'inventory') closeInventory(); });
$('btn-fullscreen').addEventListener('click', async () => {
  if (window.desktop) { window.desktop.fullscreen(); return; } // (F9: the app's window goes full screen, as F11 does)
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
      await screen.orientation?.lock?.('landscape').catch(() => {});
    } else await document.exitFullscreen();
  } catch { /* fullscreen not supported */ }
});

const jumpBtn = $('btn-jump');
const setJump = (v) => (e) => { e.preventDefault(); controls.jumpTouch = v; };
jumpBtn.addEventListener('touchstart', setJump(true), { passive: false });
jumpBtn.addEventListener('touchend', setJump(false), { passive: false });
jumpBtn.addEventListener('touchcancel', setJump(false), { passive: false });
jumpBtn.addEventListener('mousedown', setJump(true));
jumpBtn.addEventListener('mouseup', setJump(false));
const downBtn = $('btn-down');
const setDown = (v) => (e) => { e.preventDefault(); controls.downTouch = v; };
downBtn.addEventListener('touchstart', setDown(true), { passive: false });
downBtn.addEventListener('touchend', setDown(false), { passive: false });
downBtn.addEventListener('touchcancel', setDown(false), { passive: false });
downBtn.addEventListener('mousedown', setDown(true));
downBtn.addEventListener('mouseup', setDown(false));
$('btn-fly').addEventListener('click', () => toggleFly());
$('btn-dodge').addEventListener('pointerdown', (e) => { e.preventDefault(); dodge(); }); // (E5)
$('btn-undo').addEventListener('click', () => undoEdit());
$('map').addEventListener('click', () => { if (!paused) openMap(); });

// ---------- init ----------
player = null;
controls = null;
{
  // Player must exist before Controls; startWorld gives it the real world.
  player = new Player(null);
  // v40: closing a window with its ✕ (with the mouse) takes the mouse back for looking about, as a click on the
  // world would, unless another window is still open
  document.addEventListener('click', (e) => {
    const b = e.target.closest?.('button');
    if (!b || !/^(btn-close-|lp-close$|photo-exit$)/.test(b.id) || (e.pointerType && e.pointerType !== 'mouse')) return;
    if (!e.pointerType && !matchMedia('(pointer: fine)').matches) return;
    if (controls && !paused && !dead) controls.grabMouse();
  });
  controls = new Controls($('touch-layer'), player, {
    place: () => { swingArm(); net.capture++; beginUndo(); try { return place(); } finally { net.capture--; endUndo(); } },
    openChat,
    toggleView: () => { if (photoMode || dead) return; viewMode = (viewMode + 1) % 3; toast(VIEW_NAMES[viewMode], 1000); },
    selectSlot,
    scrollSlot: (d) => selectSlot((inventory.selected + d + 9) % 9),
    toggleInventory,
    toggleMap: () => (worldMap.open ? closeMap() : !paused && !dead && !photoMode && openMap()),
    toggleGuidebook: () => ($('guidebook').classList.contains('hidden') ? openGuidebook() : closeGuidebook()),
    toggleSkills: () => ($('skills').classList.contains('hidden') ? openSkills() : closeSkills()),
    toggleQuests: () => ($('quests').classList.contains('hidden') ? openQuests() : closeQuests()),
    toggleFly,
    throwItem: (all) => !photoMode && throwHeld(all),
    quickHold: () => inventory.heldId() === BOW || inventory.heldId() === CROSSBOW || isSpear(inventory.heldId()),
    dodge: () => dodge(),
    turnBlueprint: () => turnBlueprint(), flipBlueprint: () => flipBlueprint(), // (F3)
    onToggle: () => renderToggles(),
    isPaused: () => paused,
    toggleMenu: () => { if ($('menu').classList.contains('hidden')) { if (!paused) $('btn-menu').click(); } else $('btn-close-menu').click(); },
    back: () => {
      const shown = (id) => !$(id).classList.contains('hidden');
      if (!$('menu').classList.contains('hidden')) $('btn-close-menu').click();
      else if (shown('station')) closeStation();
      else if (shown('book')) closeBook();
      else if (shown('loom')) closeLoom();
      else if (shown('bp-book')) closeBpBook();
      else if (shown('carto')) closeCarto();
      else if (shown('bp-name')) closeBpName(false);
      else if (shown('gates')) closeGatePanel();
      else if (shown('wolf')) closeWolfPanel();
      else if (shown('mods')) closeModsPanel();
      else if (worldMap.open) closeMap();
      else if (shown('guidebook')) closeGuidebook();
      else if (shown('skills')) closeSkills();
      else if (shown('quests')) closeQuests();
      else if (shown('settle')) closeSettlement();
      else if (shown('finale')) $('finale-go').click();
      else if (shown('wagon')) closeWagon();
      else if (shown('tavern')) closeTavern();
      else if (shown('inventory')) toggleInventory();
    },
  });
  window.addEventListener('gamepadconnected', (e) => { if (e.gamepad.mapping === 'standard') toast(T`Gamepad connected: left stick walks, right stick looks, RT breaks, LT places`, 3500); });
  controls.lookSens = settings.sens / 1000;
  controls.doubleTapBreak = settings.doubleTap;
  applyKeys();
  applyAccess();
}
renderHotbar();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  appliedRatio = 0; applyRes(); // (v48: the screen may have changed: moved to another monitor, say)
  updateResLabel();
});
document.addEventListener('visibilitychange', () => { if (document.hidden) saveGame(); });
window.addEventListener('pagehide', saveGame);
setInterval(saveGame, 15000);

// ---------- creative mode ----------
// No harm and no hunger, blocks break at once and are never used up, the inventory gets a palette of
// every block and item, and you can fly. It's chosen per world (and can be switched from the menu).
let creative = false;
function applyCreative() {
  inventory.infinite = creative;
  if (!creative) player.flying = false;
  $('btn-fly').classList.toggle('hidden', !creative);
  $('btn-undo').classList.toggle('hidden', !creative);
  $('btn-hush').classList.toggle('hidden', !creative); // (R1)
  if (!creative) undoStack.length = 0;
  $('btn-fly').classList.toggle('on', player.flying);
  $('btn-down').classList.toggle('hidden', !player.flying);
  $('btn-mode').textContent = T`Game mode: ${creative ? T`Creative` : T`Survival`}`;
  $('palette-wrap').classList.toggle('hidden', !creative);
  if (creative) {
    hunger = MAX_HUNGER; health = MAX_HEALTH;
    for (const k of Object.keys(ailments)) ailments[k] = 0;
    poisoned = 0;
    renderHunger(); renderHealth();
  }
}
function toggleFly() {
  if (!creative || riding || ridingMob || photoMode) return creative; // (in creative the key is taken, even when it can't fly now)
  player.flying = !player.flying;
  player.vel.y = 0;
  fallTop = null;
  applyCreative();
  toast(player.flying ? T`Flying: jump to rise, Shift (or ⤓) to sink` : T`Flying off`, 1500);
  return true;
}

// The palette: every block and item, built once and filtered by the recipe search box.
let paletteBuilt = false;
function renderPalette() {
  const el = $('palette');
  if (!paletteBuilt) {
    paletteBuilt = true;
    const ids = [];
    for (let id = 1; id < BLOCKS.length; id++) if (isBlock(id) && icons[id] && !BLOCKS[id].placeholder) ids.push(id); // (E8: not stand-ins for missing mods)
    for (const k of Object.keys(ITEMS).map(Number).sort((a, b) => a - b)) if (icons[k] && !BLOCKS[k] && !ITEMS[k].placeholder) ids.push(k);
    for (const id of ids) {
      const img = document.createElement('img');
      img.src = icons[id]; img.alt = ''; img.title = itemName(id); img.dataset.name = itemName(id).toLowerCase();
      img.addEventListener('click', () => {
        if (inventory.fit(id, maxStack(id)) > 0) { toast(T`Inventory full`); return; }
        toast(`+${maxStack(id)} ${itemName(id)}`, 1000);
        sound.pop();
      });
      el.appendChild(img);
    }
  }
  const query = $('recipe-search').value.trim().toLowerCase();
  for (const img of el.children) img.style.display = !query || img.dataset.name.includes(query) ? '' : 'none';
}

// The copy wand: tap one corner, then the opposite one, to copy everything between them; then every tap
// pastes a copy against the face you tapped. Holding it still clears it.
const WAND_MAX = 32768;
const wand = { a: null, clip: null, sel: null };
function resetWand() {
  if (!wand.a && !wand.clip) return;
  wand.a = null; wand.clip = null; wand.sel = null;
  toast(T`Copy wand cleared: tap a corner to start a new copy`, 2000);
}
function useWand() {
  if (!target) { toast(T`Tap a block with the copy wand`); return; }
  if (wand.clip) { pasteClip(target); return; }
  const { x, y, z } = target;
  if (!wand.a) { wand.a = [x, y, z]; sound.click(); toast(T`First corner set: now tap the opposite corner`, 2200); return; }
  const [ax, ay, az] = wand.a;
  const x0 = Math.min(ax, x), y0 = Math.min(ay, y), z0 = Math.min(az, z);
  const w = Math.abs(ax - x) + 1, h = Math.abs(ay - y) + 1, d = Math.abs(az - z) + 1;
  if (w * h * d > WAND_MAX) { toast(T`That's ${w} × ${h} × ${d}: too big (at most ${WAND_MAX} blocks)`, 2500); return; }
  const data = new Uint16Array(w * h * d);
  for (let j = 0; j < h; j++) for (let k = 0; k < d; k++) for (let i = 0; i < w; i++) data[i + w * (k + d * j)] = world.get(x0 + i, y0 + j, z0 + k);
  wand.clip = { w, h, d, data };
  wand.sel = { x0, y0, z0, w, h, d }; // (F3: a blank blueprint saves what's here)
  wand.a = null;
  sound.click();
  toast(T`Copied ${w} × ${h} × ${d}. Tap where you want it; hold the wand still to clear it.`, 3500);
}
function pasteClip(t) {
  const { w, h, d, data } = wand.clip;
  let ox = t.x + t.nx, oy = t.y + t.ny, oz = t.z + t.nz;
  if (t.nx < 0) ox -= w - 1;
  if (t.ny < 0) oy -= h - 1;
  if (t.nz < 0) oz -= d - 1;
  let n = 0;
  for (let j = 0; j < h; j++) {
    const y = oy + j;
    if (y < world.minY + 1 || y >= H) continue;
    for (let k = 0; k < d; k++) for (let i = 0; i < w; i++) {
      const x = ox + i, z = oz + k, id = data[i + w * (k + d * j)];
      if (!world.chunkAt(x, z, y) || world.get(x, y, z) === id) continue;
      world.setBlock(x, y, z, id);
      n++;
    }
  }
  sound.place('stone');
  toast(T`Pasted ${n} block${n === 1 ? '' : 's'}`, 1500);
}

// ---------- (F3) blueprints ----------
// A blank blueprint saves a build: what the copy wand last copied, or the box between two corners tapped with the
// blueprint itself. The build goes into a doc (as a book's pages do), and the blueprint carries its hash. Held,
// a saved blueprint shows a ghost of the build where you aim; X turns it and H flips it. A tap sets it down: in
// creative, built at once (and undone with undo); otherwise as a ghost to fill in, block by block, by hand or with
// a builder's satchel. Ghosts are kept by their lowest corner, saved with the world and shared when playing together.
const BP_BOOK_SIZE = 54, MAX_GHOSTS = 24, SATCHEL_REACH = 8;
const ghosts = new Map(); // "x,y,z" -> { x, y, z, name, code, bp, left, missing: Map(item -> n) }
const ghostView = new CellCloud(scene, 0x66aaff, 0.22), bpPreview = new CellCloud(scene, 0xffffff, 0.18);
const bpHeld = { h: null, r: 0, flip: false, at: '' }; // the saved blueprint in hand, how it's turned, and where it's shown
const bpDecoded = new Map(); // doc hash -> { name, bp, mods } (or { error })
let bpSel = null, bpNaming = null, bookOpen = null, ghostTimer = 0, satchelTimer = 0, ghostsDirty = true, bpClearLatch = false;
let bpPlacesOf = null;
const bpRoot = (id) => { let r = id, n = 0; while (BLOCKS[r]?.variantOf && n++ < 8) r = BLOCKS[r].variantOf; return r; };
// The item a ghost's block takes: 0 for the top of a door or the head of a bed (they come with the other half), or
// where there's none to be had (a placeholder, water).
function bpItemFor(id) {
  const b = BLOCKS[id];
  if (!id || !b || b.liquid || b.placeholder || id === MISSING_BLOCK || b.upper || (bpRoot(id) === BED && !b.foot)) return 0;
  if (isBannerBlock(id)) return BANNER;
  if (!bpPlacesOf) { bpPlacesOf = new Map(); for (const [k, it] of Object.entries(ITEMS)) if (it?.places && !bpPlacesOf.has(it.places)) bpPlacesOf.set(it.places, +k); }
  const r = bpRoot(id);
  return bpPlacesOf.get(r) ?? r;
}
// Whether a ghost's cell needs building, and whether it's built: the same block or another state of it (an open door).
const bpNeeds = (id) => id && !BLOCKS[id]?.liquid && (bpItemFor(id) || BLOCKS[id]?.upper || (bpRoot(id) === BED && BLOCKS[id] && !BLOCKS[id].foot));
const bpBuilt = (have, want) => have === want || (have && bpRoot(have) === bpRoot(want));
function bpRead(h) {
  if (bpDecoded.has(h)) return bpDecoded.get(h);
  const d = docGet(h);
  if (!d || d.k !== 'p') return null;
  let v;
  try { v = decodeBp(fromCode(d.c), modBlockId, MISSING_BLOCK); } catch (err) { v = { error: err.message }; }
  bpDecoded.set(h, v);
  return v;
}
const isBlankBp = (s) => s?.id === BLUEPRINT && !s.doc;
// The extras kept with a build: the writing on signs and the designs on banners (not what's in chests).
function bpExtra(x, y, z, id) {
  if (isSign(id)) { const s = signs.get(x, y, z); return s ? { s, c: signs.colors.get(`${x},${y},${z}`) ?? null } : null; }
  if (isBannerBlock(id)) { const v = frames.get(x, y, z); return typeof v === 'string' && v[0] === 'B' ? { b: v.slice(1) } : null; }
  return null;
}
function bpPutExtra(x, y, z, e) {
  if (!e) return;
  const id = world.get(x, y, z);
  if (e.s !== undefined && isSign(id)) {
    signs.set(x, y, z, e.s);
    if (Number.isInteger(e.c)) signs.setColor(x, y, z, e.c);
    if (signAt && signAt.x === x && signAt.y === y && signAt.z === z) $('sign-text').value = signs.get(x, y, z);
  } else if (e.b !== undefined && isBannerBlock(id) && cleanPat(e.b)) frames.set(x, y, z, 'B' + cleanPat(e.b));
}

// Saving one: a blank blueprint in hand, on what the wand copied or on two corners tapped with it.
function useBlueprint(held) {
  if (held.doc) { setBlueprint(); return; }
  if (wand.sel) { askBpName(wand.sel); return; }
  if (!target) { toast(T`Tap a corner of the build to save with the blank blueprint`, 2200); return; }
  const { x, y, z } = target;
  if (!bpSel) { bpSel = [x, y, z]; sound.click(); toast(T`First corner set: now tap the opposite corner of the build`, 2200); return; }
  const [ax, ay, az] = bpSel;
  bpSel = null;
  const sel = { x0: Math.min(ax, x), y0: Math.min(ay, y), z0: Math.min(az, z), w: Math.abs(ax - x) + 1, h: Math.abs(ay - y) + 1, d: Math.abs(az - z) + 1 };
  askBpName(sel);
}
function askBpName(sel) {
  if (sel.w > BP_MAX || sel.h > BP_MAX || sel.d > BP_MAX) { toast(T`That's ${sel.w} × ${sel.h} × ${sel.d}: a blueprint holds at most ${BP_MAX} × ${BP_MAX} × ${BP_MAX}`, 3000); return; }
  bpNaming = sel;
  paused = true; controls.reset(); document.exitPointerLock?.();
  $('bp-name-size').textContent = `${sel.w} × ${sel.h} × ${sel.d}`;
  $('bp-name-text').value = '';
  $('bp-name').classList.remove('hidden');
  setTimeout(() => $('bp-name-text').focus(), 50);
}
function closeBpName(save) {
  if (!bpNaming) return;
  const sel = bpNaming;
  bpNaming = null;
  $('bp-name-text').blur();
  $('bp-name').classList.add('hidden');
  paused = false;
  if (save) saveBlueprint(sel, $('bp-name-text').value);
}
// Save the build in the box: a blank blueprint in hand becomes the saved one. Returns the doc's hash.
function saveBlueprint(sel, name) {
  const held = inventory.held();
  if (!isBlankBp(held)) { toast(T`Hold a blank blueprint to save a build`, 2000); return null; }
  // (a ruin's loot chest is kept as a plain chest: a blueprint can't make loot)
  const bp = captureBp((x, y, z) => { const id = world.chunkAt(x, z, y) ? world.get(x, y, z) : 0; return id === LOOT_CHEST ? CHEST : id; }, bpExtra, sel.x0, sel.y0, sel.z0, sel.w, sel.h, sel.d);
  if (!solidCountBp(bp)) { toast(T`There's nothing there to save`, 1800); return null; }
  name = String(name ?? '').trim().slice(0, 32) || T`Untitled build`;
  const code = toCode(encodeBp(bp, name, modBlockOf));
  if (code.length > MAX_CODE) { toast(T`That build has too much detail for one blueprint: try a smaller part of it`, 3000); return null; }
  const h = docPut({ k: 'p', t: name, a: myName(), c: code });
  if (!h) return null;
  if (held.count > 1) { held.count--; inventory.addItem({ id: BLUEPRINT, count: 1, doc: h }); } else { held.doc = h; }
  inventory.onChange();
  sound.click();
  toast(T`Saved "${escapeHtml(name)}" (${sel.w} × ${sel.h} × ${sel.d}). Hold it to see where it goes: X turns it, H flips it`, 3500);
  return h;
}

// Held: the ghost of the build where you aim, turned and flipped as you choose.
function heldBp() {
  const s = inventory.held();
  if (s?.id !== BLUEPRINT || !s.doc) return null;
  const v = bpRead(s.doc);
  if (!v || v.error) return null;
  if (bpHeld.h !== s.doc) { bpHeld.h = s.doc; bpHeld.r = 0; bpHeld.flip = false; bpHeld.at = ''; }
  return v;
}
function turnedBp(v) {
  const k = `${bpHeld.r},${bpHeld.flip}`;
  if (v.turned?.k !== k) v.turned = { k, bp: transformBp(v.bp, bpHeld.r, bpHeld.flip) };
  return v.turned.bp;
}
// Where a build goes when you tap with it: against the face you tap, starting at the block you aim at and
// stretching away from you (centred across your view).
function bpOrigin(bp, t) {
  let ox = t.x + t.nx, oy = t.y + t.ny, oz = t.z + t.nz;
  if (t.ny < 0) oy -= bp.h - 1;
  if (t.nx < 0) ox -= bp.w - 1;
  if (t.nz < 0) oz -= bp.d - 1;
  if (t.ny !== 0) {
    const look = player.lookDir();
    if (Math.abs(look.x) > Math.abs(look.z)) { if (look.x < 0) ox -= bp.w - 1; oz -= Math.floor((bp.d - 1) / 2); }
    else { if (look.z < 0) oz -= bp.d - 1; ox -= Math.floor((bp.w - 1) / 2); }
  } else if (t.nx === 0) ox -= Math.floor((bp.w - 1) / 2);
  else oz -= Math.floor((bp.d - 1) / 2);
  return [ox, oy, oz];
}
function turnBlueprint() { if (paused || !heldBp()) return false; bpHeld.r = (bpHeld.r + 1) % 4; bpHeld.at = ''; sound.click(); return true; }
function flipBlueprint() { if (paused || !heldBp()) return false; bpHeld.flip = !bpHeld.flip; bpHeld.at = ''; sound.click(); return true; }
function updateBpPreview() {
  const v = heldBp();
  const show = v && target && !paused && !photoMode;
  $('bp-bar').classList.toggle('hidden', !v || paused || photoMode);
  if (!show) { if (bpHeld.at) { bpHeld.at = ''; bpPreview.clear(); } return; }
  const bp = turnedBp(v), [ox, oy, oz] = bpOrigin(bp, target), at = `${ox},${oy},${oz},${bpHeld.r},${bpHeld.flip}`;
  if (at === bpHeld.at) return;
  bpHeld.at = at;
  const cells = [];
  for (let j = 0; j < bp.h; j++) for (let k = 0; k < bp.d; k++) for (let i = 0; i < bp.w; i++) if (bp.data[i + bp.w * (k + bp.d * j)]) cells.push(ox + i, oy + j, oz + k);
  bpPreview.set(cells, [[ox, oy, oz, bp.w, bp.h, bp.d]]);
}
// Set it down: built at once in creative, a ghost otherwise.
function setBlueprint() {
  const v = heldBp(), s = inventory.held();
  if (!v) { const r = s?.doc && bpRead(s.doc); toast(r?.error ? T`That blueprint can't be read: ${escapeHtml(r.error)}` : T`This blueprint is still on its way from the server`, 2500); return; }
  if (!target) { toast(T`Aim where the build should go`, 1500); return; }
  if (v.mods?.length) toast(T`Blocks from ${v.mods.map(escapeHtml).join(', ')} aren't here: they'll be placeholders`, 3000);
  const bp = turnedBp(v), [ox, oy, oz] = bpOrigin(bp, target);
  if (creative) { buildBp(bp, ox, oy, oz); return; }
  addGhost(ox, oy, oz, bp, v.name);
}
function buildBp(bp, ox, oy, oz) {
  let n = 0;
  beginUndo(); net.capture++;
  try {
    for (let j = 0; j < bp.h; j++) {
      const y = oy + j;
      if (y < world.minY + 1 || y >= H) continue;
      for (let k = 0; k < bp.d; k++) for (let i = 0; i < bp.w; i++) {
        const x = ox + i, z = oz + k, c = i + bp.w * (k + bp.d * j), id = bp.data[c];
        if (!world.chunkAt(x, z, y)) continue;
        if (world.get(x, y, z) !== id) { world.setBlock(x, y, z, id); n++; }
        bpPutExtra(x, y, z, bp.extras.get(c));
      }
    }
  } finally { net.capture--; endUndo(); }
  sound.place('stone');
  toast(T`Built ${n} block${n === 1 ? '' : 's'} (undo takes it back)`, 1800);
  return n;
}

// ---------- ghosts ----------
function ghostFrom(k, v) {
  if (!v || typeof v.c !== 'string' || v.c.length > MAX_CODE) return null;
  const [x, y, z] = k.split(',').map(Number);
  if (![x, y, z].every(Number.isInteger)) return null;
  try {
    const { bp } = decodeBp(fromCode(v.c), modBlockId, MISSING_BLOCK);
    return { x, y, z, name: String(v.n ?? '').slice(0, 32), code: v.c, bp, left: -1, missing: new Map() };
  } catch { return null; }
}
function addGhost(ox, oy, oz, bp, name) {
  if (ghosts.size >= MAX_GHOSTS) { toast(T`There are ${MAX_GHOSTS} blueprint ghosts already: finish or clear one first`, 2500); return null; }
  const code = toCode(encodeBp(bp, name, modBlockOf));
  const k = `${ox},${oy},${oz}`;
  const g = ghostFrom(k, { c: code, n: name });
  if (!g) return null;
  ghosts.set(k, g); ghostsDirty = true;
  checkGhost(g);
  sound.click();
  toast(g.left ? T`Ghost set down: ${g.left} block${g.left === 1 ? '' : 's'} to build. Place matching blocks in it, or carry a builder's satchel` : T`That's built already`, 3000);
  if (!g.left) ghosts.delete(k);
  return g;
}
function clearGhost(k, quiet) {
  if (!ghosts.delete(k)) return;
  ghostsDirty = true;
  if (!quiet) { sound.click(); toast(T`Blueprint ghost cleared`, 1500); }
}
// The ghost nearest you, and how far you are from its box.
function nearestGhost() {
  let best = null, bd = Infinity;
  const p = player.pos;
  for (const [k, g] of ghosts) {
    const dx = Math.max(g.x - p.x, 0, p.x - (g.x + g.bp.w)), dy = Math.max(g.y - p.y, 0, p.y - (g.y + g.bp.h)), dz = Math.max(g.z - p.z, 0, p.z - (g.z + g.bp.d));
    const d = Math.hypot(dx, dy, dz);
    if (d < bd) { bd = d; best = [k, g]; }
  }
  return best ? { k: best[0], g: best[1], d: bd } : null;
}
// Count what's left of a ghost (where its land is loaded): left < 0 means it isn't loaded yet.
function checkGhost(g) {
  const { bp } = g;
  let left = 0, loaded = false;
  g.missing.clear();
  for (let j = 0; j < bp.h; j++) {
    const y = g.y + j;
    for (let k = 0; k < bp.d; k++) for (let i = 0; i < bp.w; i++) {
      const id = bp.data[i + bp.w * (k + bp.d * j)];
      if (!bpNeeds(id)) continue;
      const x = g.x + i, z = g.z + k;
      if (!world.chunkAt(x, z, y)) continue;
      loaded = true;
      if (bpBuilt(world.get(x, y, z), id)) continue;
      left++;
      const it = bpItemFor(id);
      if (it) g.missing.set(it, (g.missing.get(it) ?? 0) + 1);
    }
  }
  g.left = loaded ? left : -1;
  return g.left;
}
// A block you set down in a ghost takes the ghost's own facing and shape (and a sign there gets its writing).
function snapToGhost(x, y, z) {
  const have = world.get(x, y, z);
  if (!have) return;
  for (const g of ghosts.values()) {
    const i = x - g.x, j = y - g.y, k = z - g.z;
    if (i < 0 || j < 0 || k < 0 || i >= g.bp.w || j >= g.bp.h || k >= g.bp.d) continue;
    const c = i + g.bp.w * (k + g.bp.d * j), want = g.bp.data[c];
    if (!want || !bpBuilt(have, want)) continue;
    if (have !== want) world.setBlock(x, y, z, want);
    bpPutExtra(x, y, z, g.bp.extras.get(c));
    ghostsDirty = true;
    return;
  }
}
// The satchel: a block a quarter second from what you carry, into the nearest ghost within reach, from the bottom up.
function tickSatchel() {
  if (creative || dead || !inventory.count(BUILDERS_SATCHEL)) return;
  const n = nearestGhost();
  if (!n || n.d > SATCHEL_REACH) return;
  const { g } = n, { bp } = g;
  for (let j = 0; j < bp.h; j++) {
    const y = g.y + j;
    if (y < world.minY + 1 || y >= H) continue;
    for (let k = 0; k < bp.d; k++) for (let i = 0; i < bp.w; i++) {
      const c = i + bp.w * (k + bp.d * j), id = bp.data[c];
      if (!bpNeeds(id)) continue;
      const x = g.x + i, z = g.z + k;
      if (!world.chunkAt(x, z, y)) continue;
      const there = world.get(x, y, z);
      if (bpBuilt(there, id) || (there !== AIR && !isWaterId(there))) continue;
      if (BLOCKS[id].solid && player.overlapsBlock(x, y, z)) continue;
      const it = bpItemFor(id);
      if (it && !inventory.count(it)) continue;
      if (!it && !bpPartnerBuilt(g, i, j, k, id)) continue; // (the top of a door goes on once its bottom is there)
      if (it) inventory.remove(it, 1);
      net.capture++;
      try { world.setBlock(x, y, z, id); } finally { net.capture--; }
      if (world.get(x, y, z) !== id) { if (it) inventory.add(it, 1); continue; } // (not allowed there)
      bpPutExtra(x, y, z, bp.extras.get(c));
      sound.place(BLOCKS[id].sound ?? 'stone');
      ghostsDirty = true;
      return;
    }
  }
}
function bpPartnerBuilt(g, i, j, k, id) {
  const b = BLOCKS[id], at = (a, bb, c) => (a >= 0 && bb >= 0 && c >= 0 && a < g.bp.w && bb < g.bp.h && c < g.bp.d ? g.bp.data[a + g.bp.w * (c + g.bp.d * bb)] : 0);
  if (b.upper) { const below = at(i, j - 1, k); return below && bpBuilt(world.get(g.x + i, g.y + j - 1, g.z + k), below); }
  if (bpRoot(id) === BED) { const [dx, dz] = FACING_DIRS[b.facing] ?? [0, 0], foot = at(i + dx, j, k + dz); return foot && bpBuilt(world.get(g.x + i + dx, g.y + j, g.z + k + dz), foot); }
  return true;
}
// Set down by you: blocks you place that land in a ghost take its shape (see place()).
let placeRec = null;
{
  const set = World.prototype.setBlock;
  World.prototype.setBlock = function (x, y, z, id) {
    set.call(this, x, y, z, id);
    if (placeRec && this === world && id && placeRec.length < 64) placeRec.push([x, y, z]);
  };
}
function tickGhosts(dt) {
  if (!worldReady) return;
  if ((satchelTimer -= dt) <= 0) { satchelTimer = 0.25; if (!paused) tickSatchel(); }
  // holding break with a blueprint in hand clears the ghost you're nearest (within 4 blocks)
  if (controls.breaking && inventory.heldId() === BLUEPRINT) {
    if (!bpClearLatch) { bpClearLatch = true; const n = nearestGhost(); if (n && n.d <= 4) clearGhost(n.k); }
  } else bpClearLatch = false;
  if ((ghostTimer -= dt) > 0 && !ghostsDirty) return;
  ghostTimer = 0.5;
  ghostsDirty = false;
  const cells = [], boxes = [], p = player.pos;
  for (const [k, g] of ghosts) {
    const was = g.left;
    checkGhost(g);
    if (g.left === 0) { ghosts.delete(k); if (was !== 0) { toast(T`"${escapeHtml(g.name || 'Blueprint')}" is built!`, 2500); sound.levelUp?.(); } continue; }
    if (Math.abs(g.x - p.x) > 160 || Math.abs(g.z - p.z) > 160) continue;
    boxes.push([g.x, g.y, g.z, g.bp.w, g.bp.h, g.bp.d]);
    const { bp } = g;
    for (let j = 0; j < bp.h; j++) for (let kk = 0; kk < bp.d; kk++) for (let i = 0; i < bp.w; i++) {
      const id = bp.data[i + bp.w * (kk + bp.d * j)];
      if (!bpNeeds(id)) continue;
      const x = g.x + i, y = g.y + j, z = g.z + kk;
      if (world.chunkAt(x, z, y) && !bpBuilt(world.get(x, y, z), id) && cells.length < 3 * 65536) cells.push(x, y, z);
    }
  }
  ghostView.set(cells, boxes);
  renderMissing();
}
// Above the hotbar: what the nearest ghost still needs, and whether you have it.
function renderMissing() {
  const n = nearestGhost(), el = $('bp-missing');
  if (!n || n.d > 24 || n.g.left <= 0 || photoMode) { el.classList.add('hidden'); return; }
  const items = [...n.g.missing].sort((a, b) => b[1] - a[1]).slice(0, 8);
  el.classList.remove('hidden');
  $('bp-missing-head').textContent = T`${n.g.name || T`Blueprint`}: ${n.g.left} to build`;
  $('bp-missing-list').innerHTML = items.map(([id, c]) => {
    const have = inventory.count(id);
    return `<span class="bp-need${have >= c ? ' ok' : ''}" title="${escapeHtml(itemName(id))}: ${have} of ${c}"><img src="${icons[id] ?? ''}" alt=""><b>${c}</b></span>`;
  }).join('');
}
function loadGhosts(list) {
  ghosts.clear(); ghostsDirty = true; bpSel = null; bpHeld.at = ''; bpPreview.clear();
  for (const e of Array.isArray(list) ? list.slice(0, MAX_GHOSTS) : []) {
    if (!Array.isArray(e) || typeof e[0] !== 'string') continue;
    const g = ghostFrom(e[0], e[1]);
    if (g) ghosts.set(e[0], g);
  }
}
const saveGhosts = () => [...ghosts].map(([k, g]) => [k, { c: g.code, n: g.name }]);

// ---------- the blueprint book ----------
// Keeps blueprints (their hashes, in packs like a backpack's contents), and exports and imports them.
function bookList(s) {
  if (!(s.pack > 0) || !Array.isArray(packs.get(s.pack)?.bps)) { s.pack = newPack({ bps: [] }); inventory.onChange(); }
  return packs.get(s.pack).bps;
}
function openBpBook(s) {
  bookOpen = s;
  bookList(s);
  paused = true; controls.reset(); document.exitPointerLock?.();
  $('bp-code').value = '';
  $('bp-book').classList.remove('hidden');
  renderBpBook();
}
function closeBpBook() {
  if (!bookOpen) return;
  bookOpen = null;
  $('bp-book').classList.add('hidden');
  $('bp-code').blur();
  paused = false;
}
function renderBpBook() {
  if (!bookOpen) return;
  const list = bookList(bookOpen);
  $('bp-book-count').textContent = T`${list.length} of ${BP_BOOK_SIZE}`;
  $('bp-book-list').innerHTML = list.length ? list.map((h, i) => {
    const d = docGet(h), v = bpRead(h);
    const size = v?.bp ? `${v.bp.w} × ${v.bp.h} × ${v.bp.d}` : v?.error ? 'can\'t be read' : '…';
    return `<li><span class="bp-title"><b>${escapeHtml(d?.t || 'Untitled')}</b> <small>${size}${d?.a ? ` · ${escapeHtml(d.a)}` : ''}</small></span>` +
      `<span class="bp-acts"><button class="btn small" data-bp="take" data-i="${i}">Take</button><button class="btn small" data-bp="file" data-i="${i}">File</button>` +
      `<button class="btn small" data-bp="code" data-i="${i}">Code</button><button class="btn small" data-bp="drop" data-i="${i}" aria-label="Remove">✕</button></span></li>`;
  }).join('') : T`<li class="hint">No blueprints yet. Put in the ones you carry, or import one.</li>`;
}
// Put every saved blueprint you carry into the book.
function bookPutAll() {
  const list = bookList(bookOpen);
  let n = 0;
  inventory.slots.forEach((s, i) => {
    if (s?.id !== BLUEPRINT || !s.doc || list.length >= BP_BOOK_SIZE) return;
    list.push(s.doc); n++;
    if (s.count > 1) s.count--; else inventory.slots[i] = null;
  });
  inventory.onChange();
  toast(n ? T`Put ${n} blueprint${n === 1 ? '' : 's'} in the book` : T`You aren't carrying any saved blueprints`, 1800);
  renderBpBook();
}
function bookTake(i) {
  const list = bookList(bookOpen), h = list[i];
  if (!h) return;
  if (!inventory.slots.some((x) => !x)) { toast(T`Your inventory is full`, 1500); return; }
  list.splice(i, 1);
  inventory.addItem({ id: BLUEPRINT, count: 1, doc: h });
  renderBpBook();
}
function bookCode(i) {
  const d = docGet(bookList(bookOpen)[i]);
  if (!d?.c) return null;
  $('bp-code').value = d.c;
  $('bp-code').select();
  navigator.clipboard?.writeText(d.c).then(() => toast(T`Blueprint code copied: paste it anywhere to share it`, 2200), () => toast(T`Copy the code from the box below`, 2000));
  return d.c;
}
function bookFile(i) {
  const d = docGet(bookList(bookOpen)[i]);
  if (!d?.c) return;
  const blob = new Blob([fromCode(d.c)], { type: 'application/octet-stream' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${(d.t || 'blueprint').replace(/[^\w -]+/g, '').trim() || 'blueprint'}.mcbp`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
// Import from a file's bytes or a code: in survival it goes onto a blank blueprint you carry. Returns the hash.
function bookImport(bytes) {
  const list = bookList(bookOpen);
  if (list.length >= BP_BOOK_SIZE) { toast(T`The book is full`, 1500); return null; }
  let v;
  try { v = decodeBp(bytes, modBlockId, MISSING_BLOCK); } catch (err) { toast(T`That didn't work: ${escapeHtml(err.message)}`, 2500); return null; }
  if (!creative && !inventory.slots.some(isBlankBp)) { toast(T`Importing a blueprint takes a blank blueprint`, 2200); return null; }
  const code = toCode(bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes));
  if (code.length > MAX_CODE) { toast(T`That blueprint is too big`, 2000); return null; }
  const h = docPut({ k: 'p', t: v.name || T`Imported build`, a: myName(), c: code });
  if (!h) return null;
  if (!creative) { const i = inventory.slots.findIndex(isBlankBp); if (--inventory.slots[i].count <= 0) inventory.slots[i] = null; inventory.onChange(); }
  list.push(h);
  renderBpBook();
  toast(T`Imported "${escapeHtml(v.name || 'Imported build')}" (${v.bp.w} × ${v.bp.h} × ${v.bp.d})${v.mods.length ? T`. Missing mods: ${v.mods.map(escapeHtml).join(', ')}` : ''}`, 3000);
  return h;
}
$('bp-book-list').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-bp]');
  if (!b || !bookOpen) return;
  const i = +b.dataset.i;
  if (b.dataset.bp === 'take') bookTake(i);
  else if (b.dataset.bp === 'file') bookFile(i);
  else if (b.dataset.bp === 'code') bookCode(i);
  else if (b.dataset.bp === 'drop') { bookList(bookOpen).splice(i, 1); renderBpBook(); }
});
$('btn-bp-putall').addEventListener('click', bookPutAll);
$('btn-bp-paste').addEventListener('click', () => { try { bookImport(fromCode($('bp-code').value)); } catch (err) { toast(T`That didn't work: ${escapeHtml(err.message)}`, 2500); } });
$('btn-bp-file').addEventListener('click', () => $('bp-file').click());
$('bp-file').addEventListener('change', async (e) => {
  const f = e.target.files?.[0];
  e.target.value = '';
  if (!f || f.size > 200000) return;
  try { bookImport(fileBytes(new Uint8Array(await f.arrayBuffer()))); } catch (err) { toast(T`That didn't work: ${escapeHtml(err.message)}`, 2500); }
});
$('btn-close-bp-book').addEventListener('click', closeBpBook);
$('bp-book').addEventListener('click', (e) => { if (e.target.id === 'bp-book') closeBpBook(); });
$('bp-code').addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') closeBpBook(); });
$('btn-bp-name-save').addEventListener('click', () => closeBpName(true));
$('btn-bp-name-cancel').addEventListener('click', () => closeBpName(false));
$('bp-name-text').addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') closeBpName(true); else if (e.key === 'Escape') closeBpName(false); });
$('btn-bp-turn').addEventListener('click', () => turnBlueprint());
$('btn-bp-flip').addEventListener('click', () => flipBlueprint());
$('btn-bp-clear').addEventListener('click', () => { const n = nearestGhost(); if (n) clearGhost(n.k); });

// ---------- (F5) forecasts, frost and hail, tides, hot springs ----------
const FORECAST_AHEAD = DAY_LENGTH / 2; // (half a day)
// What falls at a place: sand in the desert, snow in the cold (and in temperate land in winter), hail up high.
function skyKindAt(x, y, z) {
  const b = world.generator.biomeAt(Math.floor(x), Math.floor(z));
  return b === 'desert' ? 'sand' : b === 'tundra' || (b === 'temperate' && seasonOf(day) === 3) ? 'snow' : y > HAIL_HEIGHT() ? 'hail' : 'rain';
}
// A frost comes on some nights in spring and autumn, decided by the day (so a barometer can warn of it).
const FROST_AT = 0.9; // (the time of night it bites, just before dawn)
function frostNight(d) { const s = seasonOf(d), h = Math.sin(d * 78.233 + 1.7) * 43758.5453; return (s === 0 || s === 2) && h - Math.floor(h) < 0.4; }
function forecastText(x, y, z) {
  const f = weather.forecast(FORECAST_AHEAD), k = skyKindAt(x, y, z);
  const what = { sand: T`A sandstorm`, snow: 'Snow', hail: 'Hail', rain: 'Rain' }[k];
  let t = !f.rain ? 'Fair: no rain in the next half day' : f.in <= 0 ? `${what} now${f.storm ? ', with thunder' : ''}, and more to come` : `${what} likely ${f.in < 4 * DAY_LENGTH / 24 ? 'within a few hours' : 'later in the day'}${f.storm ? ', with a thunderstorm' : ''}`;
  if (frostNight(day) && sky.time > 0.4 && sky.time < FROST_AT && k !== 'sand') t += '. Frost likely tonight';
  return t;
}
// the way the next day's wind blows (its steady part: see windAngle), as a facing
function vaneFacing() {
  const h = Math.sin((day + 1) * 12.9898 + 4.1) * 43758.5453, a = (h - Math.floor(h)) * Math.PI * 2;
  const dx = Math.sin(a), dz = Math.cos(a);
  return Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? 3 : 1) : dz > 0 ? 0 : 2;
}
function vaneText() {
  const h = Math.sin((day + 1) * 12.9898 + 4.1) * 43758.5453, a = (h - Math.floor(h)) * Math.PI * 2;
  return T`Tomorrow's wind: from the ${pointName(-Math.sin(a), -Math.cos(a))}`;
}
machines.forecast = () => weather.forecast(FORECAST_AHEAD);
machines.vaneFacing = () => vaneFacing();
machines.onTurn = (x, y, z, f) => world.setBlock(x, y, z, WEATHERVANE + f);

// Frost and hail on tender crops (not in creative, on peaceful, or with hazards off). A crop is spared under glass,
// under a fleece cover, or with a fire or lamp close by (block light 10 or more where it grows).
const cropHarmOn = () => hazardsOn() && settings.difficulty !== 'peaceful';
let frostDone = 0, hailTimer = 0;
function tenderAt(id) { const d = BLOCKS[id]; return !!d?.crop && TENDER_CROPS.has(id - (d.crop.stage ?? 0)); }
function cropSpared(x, y, z) {
  return world.underGlass(x, y, z) || world.get(x, y + 1, z) === FLEECE_COVER || world.lightAt(x, y, z) >= 10 || world.skyAt(x, y + 1, z) < MAX_LIGHT - 1;
}
// A crop hurt: back a stage, or killed if it was just sown. Returns whether it was hurt.
function hurtCrop(x, y, z, id) {
  const st = BLOCKS[id].crop.stage ?? 0;
  world.setBlock(x, y, z, st > 0 ? id - 1 : AIR);
  return true;
}
function harmCrops(chance, test) {
  let n = 0;
  for (const c of world.chunks.values()) {
    if (!c.growing.size) continue;
    for (const li of [...c.growing]) {
      const id = c.data[li];
      if (!tenderAt(id)) continue;
      const x = c.cx * CHUNK + (li & 15), z = c.cz * CHUNK + ((li >> 4) & 15), y = li >> 8;
      if (test && !test(x, y, z)) continue;
      if (cropSpared(x, y, z) || Math.random() >= chance) continue;
      if (hurtCrop(x, y, z, id)) n++;
    }
  }
  return n;
}
function tickCropWeather(dt) {
  if (!cropHarmOn() || inHush(player.pos.x)) return;
  if (frostNight(day) && sky.time >= FROST_AT && sky.time < FROST_AT + 0.05 && frostDone !== day) {
    frostDone = day;
    const n = harmCrops(0.7);
    if (n) toast(T`A hard frost in the night: tender crops left in the open are hurt`, 3500);
  }
  if ((hailTimer -= dt) > 0) return;
  hailTimer = 6;
  if (weather.raining) harmCrops(0.08, (x, y, z) => skyKindAt(x, y + 1, z) === 'hail');
}

// Tides: the sea rises a block twice a day. (F10) At high tide all the sea within TIDE_REACH blocks of the shore
// rises (so all of a smaller lake or bay does), easing back down to the sea's own level over the next 15 blocks out,
// and at the shore it runs out over the beach as flowing water does, up to 15 blocks, a level lower each block. It
// floods through plants, bushes and leaves, which stay, standing in it (and lily pads float up on it).
// Each game works out its own tide from the land it has loaded, the same everywhere: the tide is never a change to
// the world, and isn't sent or kept (old tide water left in a save is cleared, or redone, when the tide is next
// worked out). Lock gates count as land.
const TIDE_REACH = 64;
const tideHigh = () => Math.sin(sky.time * Math.PI * 4) > 0;
let tideWas = null, tideTimer = 0, tideChunks = -1, tideBudget = 0, tideJob = null;
function tickTides(dt, now = false) {
  if (inHush(player.pos.x)) return;
  const high = tideHigh();
  tideTimer -= dt;
  if (high) {
    // when the tide turns, as land loads, and every so often (the shore may have been dug or built on); worked out a
    // little each frame, so it never holds a frame up
    if (!tideJob && (now || high !== tideWas || tideTimer <= 0 || (tideChunks !== world.chunks.size && tideTimer < 7))) {
      tideWas = high; tideTimer = 10; tideChunks = world.chunks.size;
      tideJob = layTide();
    }
    const until = now ? Infinity : performance.now() + 1.5;
    while (tideJob && performance.now() < until) if (tideJob.next().done) tideJob = null;
    return;
  }
  // low tide: clear it away, a few chunks a frame
  tideWas = high; tideJob = null;
  tideBudget = now ? Infinity : Math.min(8, tideBudget + dt * 120);
  for (const c of world.chunks.values()) {
    if (tideBudget < 1) break;
    if (c.tide === 0) continue;
    tideBudget--;
    tideFill(c, () => AIR, 0);
  }
}
// Set the tide cells of a chunk (open air or tide water a block over sea level) from want(lx, lz). high: 1 at high tide
function tideFill(c, want, high) {
  const Y = SEA_LEVEL + 1;
  let changed = false;
  for (let lz = 0; lz < CHUNK; lz++) for (let lx = 0; lx < CHUNK; lx++) {
    const i = localIndex(lx, Y, lz), was = c.data[i];
    if (floodable(was)) {
      // (F10) a plant, bush or leaves: the tide floods through it, and the plant stays
      const id = want(lx, lz), had = c.flooded?.get(i) ?? AIR;
      if (id === had) continue;
      if (id === AIR) c.flooded.delete(i); else (c.flooded ??= new Map()).set(i, id);
      changed = true;
      continue;
    }
    if (was !== AIR && !isTide(was)) continue;
    const id = want(lx, lz);
    if (id !== was) { c.data[i] = id; changed = true; if (id !== AIR && Y > c.top) c.top = Y; } // (see World.lightChunk)
  }
  c.tide = high;
  if (!changed) return;
  // (the water's surface slopes across into the chunks next door, and the sea's own surface hides under the tide)
  const mask = (1 << (SEA_LEVEL >> 4)) | (1 << (Y >> 4));
  for (const [dx, dz] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) world.markDirty(chunkKey(c.cx + dx, c.cz + dz), mask);
}
// Work out the tide over all the land loaded, and lay it (a step at a time: see tickTides).
function* layTide() {
  const Y = SEA_LEVEL + 1;
  let cx0 = Infinity, cz0 = Infinity, cx1 = -Infinity, cz1 = -Infinity;
  const list = [];
  for (const c of world.chunks.values()) {
    if (inHush(c.cx * CHUNK)) continue;
    list.push(c);
    cx0 = Math.min(cx0, c.cx); cx1 = Math.max(cx1, c.cx); cz0 = Math.min(cz0, c.cz); cz1 = Math.max(cz1, c.cz);
  }
  if (!list.length) return;
  const W = (cx1 - cx0 + 1) * CHUNK, D = (cz1 - cz0 + 1) * CHUNK, N = W * D;
  // each column: 0 not loaded, 1 sea (open above), 2 land, 3 beach (land at sea level, open above)
  const kind = new Uint8Array(N);
  let n = 0;
  for (const c of list) {
    if (++n % 32 === 0) yield;
    const ox = (c.cx - cx0) * CHUNK, oz = (c.cz - cz0) * CHUNK;
    for (let lz = 0; lz < CHUNK; lz++) for (let lx = 0; lx < CHUNK; lx++) {
      const sea = c.data[localIndex(lx, SEA_LEVEL, lz)], up = c.data[localIndex(lx, Y, lz)];
      const open = up === AIR || isTide(up) || floodable(up), wet = isWaterId(sea) || isWetId(sea);
      kind[(oz + lz) * W + ox + lx] = wet ? (open ? 1 : 2) : open && sea !== LOCK_GATE && BLOCKS[sea]?.solid ? 3 : 2;
    }
  }
  // how far each column of sea is from the shore (in half blocks: 2 straight, 3 diagonally)
  const far = new Uint16Array(N).fill(65535);
  for (let i = 0; i < N; i++) if (kind[i] >= 2) far[i] = 0;
  const step = (i, j, d) => { if (far[j] + d < far[i]) far[i] = far[j] + d; };
  for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) {
    const i = z * W + x;
    if (!x && z % 64 === 63) yield;
    if (!far[i]) continue;
    if (x > 0) step(i, i - 1, 2);
    if (z > 0) { step(i, i - W, 2); if (x > 0) step(i, i - W - 1, 3); if (x < W - 1) step(i, i - W + 1, 3); }
  }
  for (let z = D - 1; z >= 0; z--) for (let x = W - 1; x >= 0; x--) {
    const i = z * W + x;
    if (x === W - 1 && z % 64 === 0) yield;
    if (!far[i]) continue;
    if (x < W - 1) step(i, i + 1, 2);
    if (z < D - 1) { step(i, i + W, 2); if (x < W - 1) step(i, i + W + 1, 3); if (x > 0) step(i, i + W - 1, 3); }
  }
  // the tide's level over each column: full near the shore, easing down out to sea, and running out over the beach
  const level = new Uint8Array(N), queue = [];
  for (let i = 0; i < N; i++) {
    if (kind[i] !== 1) continue;
    const out = far[i] / 2 - TIDE_REACH;
    level[i] = out <= 0 ? WATER_LEVELS : Math.max(0, WATER_LEVELS - Math.ceil(out));
    if (out <= 0) queue.push(i);
  }
  for (let q = 0; q < queue.length; q++) {
    const i = queue[q], x = i % W, next = level[i] - 1;
    if (next < 1) continue;
    const run = (j) => { if (kind[j] === 3 && level[j] < next) { level[j] = next; queue.push(j); } };
    if (x > 0) run(i - 1);
    if (x < W - 1) run(i + 1);
    if (i >= W) run(i - W);
    if (i + W < N) run(i + W);
  }
  yield;
  for (const c of list) {
    if (++n % 32 === 0) yield;
    if (world.chunks.get(c.key) !== c) continue; // (gone since)
    const ox = (c.cx - cx0) * CHUNK, oz = (c.cz - cz0) * CHUNK;
    tideFill(c, (lx, lz) => {
      const l = level[(oz + lz) * W + ox + lx];
      return l >= WATER_LEVELS ? TIDE_WATER : l ? TIDE_FLOW + l - 1 : AIR;
    }, 1);
  }
}

// Hot springs: a bath heals slowly, thaws the chill, and leaves you warmed for a while.
let bathing = false;
function tickHotSpring(dt) {
  const p = player.pos, inSpring = world.get(Math.floor(p.x), Math.floor(p.y + 0.2), Math.floor(p.z)) === HOT_SPRING;
  if (inSpring && !bathing) toast(T`A hot spring: warm through, and mending`, 2000);
  bathing = inSpring;
  if (!inSpring || dead) return;
  health = Math.min(MAX_HEALTH, health + dt * 0.4);
  ailments.chill = 0;
  effects.warm = Math.max(effects.warm ?? 0, 240);
}
const steamAt = (x, y, z) => {
  const p = player.pos;
  if (Math.abs(x - p.x) < 40 && Math.abs(z - p.z) < 40) smoke.puff(x + 0.5, y + 1, z + 0.5, { grey: 0.95, size: 0.5, life: 3, rise: 1.1, spread: 0.4 });
};
function tickF5(dt) {
  world.onSteam = steamAt;
  tickCropWeather(dt);
  tickTides(dt);
  tickHotSpring(dt);
}

// ---------- (F5) the cartography table ----------
// A chart is a map on paper: a doc ({ k: 'm', ... }, see writing.js) holding the land explored near where it was made
// and the maker's waypoints. At the table you copy your map onto paper, copy a chart, bring one up to date with your
// map, lock it so it stays as it is, merge charts into one, and rename your waypoints. Tapping with a chart adds its
// land and waypoints to your own map, so a chart handed to a friend shares them.
let cartoOpen = false;
const cartoTicked = new Set();
const unChunk = (k) => [Math.floor(k / WORLD_CHUNKS), k % WORLD_CHUNKS];
// your map's land, nearest you first, as much as a chart holds
function myChartLand() {
  const pcx = Math.floor(player.pos.x / CHUNK), pcz = Math.floor(player.pos.z / CHUNK);
  return [...worldMap.explored].filter((k) => Number.isInteger(k)).map((k) => { const [cx, cz] = unChunk(k); return [k, (cx - pcx) ** 2 + (cz - pcz) ** 2]; })
    .sort((a, b) => a[1] - b[1]).slice(0, MAX_CHART).map(([k]) => k);
}
const myMarks = () => waypoints.slice(0, CHART_MARKS).map((w) => [w.x, w.y, w.z, w.name]);
function chartDoc(name, e, w, l = false) { return docPut({ k: 'm', t: name || 'Chart', a: myName(), e, w, l }); }
const chartSlots = () => inventory.slots.map((s, i) => [s, i]).filter(([s]) => s?.id === CHART && s.doc);
function openCarto() {
  cartoOpen = true; cartoTicked.clear();
  paused = true; controls.reset(); document.exitPointerLock?.();
  $('carto').classList.remove('hidden');
  renderCarto();
}
function closeCarto() {
  if (!cartoOpen) return;
  cartoOpen = false;
  $('carto').classList.add('hidden');
  document.activeElement?.blur?.();
  paused = false;
}
function renderCarto() {
  if (!cartoOpen) return;
  const charts = chartSlots();
  $('carto-charts').innerHTML = charts.length ? charts.map(([s, i]) => {
    const d = docGet(s.doc);
    return `<li><label><input type="checkbox" data-tick="${i}"${cartoTicked.has(i) ? ' checked' : ''}> <b>${escapeHtml(d?.t || 'Chart')}</b>${d?.l ? ' 🔒' : ''} <small>${d ? `${d.e.length} chunks, ${d.w.length} marks` : '…'}</small></label>` +
      `<span class="bp-acts"><button class="btn small" data-carto="copy" data-i="${i}">Copy</button>${d?.l ? '' : `<button class="btn small" data-carto="update" data-i="${i}">Update</button><button class="btn small" data-carto="lock" data-i="${i}">Lock</button>`}</span></li>`;
  }).join('') : T`<li class="hint">No charts on you. Copy your map onto a paper to make one.</li>`;
  $('carto-marks').innerHTML = waypoints.length ? waypoints.map((w, i) => `<li><input type="text" maxlength="16" data-mark="${i}" value="${escapeHtml(w.name)}"> <small>${w.x}, ${w.z}</small></li>`).join('')
    : T`<li class="hint">No waypoints: tap a sign or a bed with a map to mark one.</li>`;
}
function payPaper() {
  if (creative) return true;
  if (inventory.count(PAPER) < 1) { toast(T`That takes a paper`); return false; }
  inventory.remove(PAPER, 1);
  return true;
}
function cartoCopyMap(name) {
  if (!worldMap.explored.size && !waypoints.length) { toast(T`Your map is empty: explore a little first`); return null; }
  if (!payPaper()) return null;
  const h = chartDoc(name || T`My chart`, myChartLand(), myMarks());
  if (h) inventory.addItem({ id: CHART, count: 1, doc: h });
  inventory.onChange(); sound.pop(); renderCarto();
  return h;
}
function cartoAct(act, i) {
  const s = inventory.slots[i], d = s && docGet(s.doc);
  if (!d) return null;
  let h = null;
  if (act === 'copy') { if (!payPaper()) return null; inventory.addItem({ id: CHART, count: 1, doc: s.doc }); h = s.doc; }
  else if (d.l) { toast(T`That chart is locked`); return null; }
  else if (act === 'update') { h = chartDoc(d.t, [...new Set([...myChartLand(), ...d.e])].slice(0, MAX_CHART), mergeMarks(d.w, myMarks())); s.doc = h; }
  else if (act === 'lock') { h = chartDoc(d.t, d.e, d.w, true); s.doc = h; toast(T`${d.t} is locked: it stays as it is now`, 2000); }
  inventory.onChange(); sound.click(); renderCarto();
  return h;
}
function mergeMarks(a, b) {
  const out = [...a];
  for (const m of b) if (out.length < CHART_MARKS && !out.some((o) => o[0] === m[0] && o[1] === m[1] && o[2] === m[2])) out.push(m);
  return out;
}
// the ticked charts become one (unlocked), named after the first
function cartoMerge(list = [...cartoTicked]) {
  const got = list.map((i) => [i, inventory.slots[i]]).filter(([, s]) => s?.id === CHART && docGet(s.doc));
  if (got.length < 2) { toast(T`Tick two or more charts to merge`); return null; }
  const ds = got.map(([, s]) => docGet(s.doc));
  const e = [...new Set(ds.flatMap((d) => d.e))].slice(0, MAX_CHART), w = ds.reduce((acc, d) => mergeMarks(acc, d.w), []);
  const h = chartDoc(ds[0].t, e, w);
  got.forEach(([i], n) => { if (n === 0) inventory.slots[i].doc = h; else inventory.slots[i] = null; });
  cartoTicked.clear(); inventory.onChange(); sound.pop(); renderCarto();
  toast(T`Merged ${got.length} charts into ${ds[0].t}`, 2000);
  return h;
}
// Tap with a chart: its land and waypoints go onto your own map.
function readChart(s) {
  const d = docGet(s?.doc);
  if (!d) { toast(T`The chart is still on its way…`); return; }
  const before = worldMap.explored.size;
  for (const k of d.e) { if (worldMap.explored.size >= 40000) break; worldMap.explored.add(k); }
  let marks = 0;
  for (const [x, y, z, name] of d.w) {
    if (waypoints.length >= 12) break;
    if (waypoints.some((w) => w.x === x && w.y === y && w.z === z)) continue;
    waypoints.push({ x, y, z, name: name || 'Mark' }); marks++;
  }
  worldMap.tiles?.clear?.();
  sound.click();
  toast(T`${d.t}: ${worldMap.explored.size - before} new chunks and ${marks} waypoint${marks === 1 ? '' : 's'} on your map`, 2500);
}
$('btn-close-carto').addEventListener('click', closeCarto);
$('carto').addEventListener('click', (e) => { if (e.target.id === 'carto') closeCarto(); });
$('btn-carto-copy').addEventListener('click', () => { cartoCopyMap($('carto-name').value.trim()); $('carto-name').value = ''; });
$('btn-carto-merge').addEventListener('click', () => cartoMerge());
$('carto-charts').addEventListener('click', (e) => {
  const b = e.target.closest('[data-carto]');
  if (b) { cartoAct(b.dataset.carto, +b.dataset.i); return; }
  const t = e.target.closest('[data-tick]');
  if (t) { const i = +t.dataset.tick; if (t.checked) cartoTicked.add(i); else cartoTicked.delete(i); }
});
$('carto-marks').addEventListener('change', (e) => {
  const i = +e.target.dataset.mark;
  if (waypoints[i]) waypoints[i].name = e.target.value.trim().slice(0, 16) || waypoints[i].name;
});
for (const id of ['carto-name', 'carto-marks']) $(id).addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') closeCarto(); });

// (F4) A house a village builds now roofs with shingles (houses from when the world was made keep theirs).
function withShingles(b) { const m = shingleFor(b.style, Math.random()); if (m !== undefined) b.shingle = m; return b; }

// ---------- (F4) the paint roller ----------
// It holds one dye at a time (stack field paint = colour * 1000 + coats) and repaints a placed coloured
// block in that colour without breaking it: one coat a block. A sneak-tap does a 3 x 3 patch facing you.
const rollerLoad = (s) => ({ c: Math.floor((s?.paint ?? 0) / 1000), coats: (s?.paint ?? 0) % 1000 });
// What a block becomes painted colour c (or 0 if it isn't a paintable coloured block).
function paintedId(id, c) {
  const d = BLOCKS[id];
  if (!d) return 0;
  if (id === WOOL || (id > DYED_WOOL && id <= DYED_WOOL + 9)) return dyedWool(c);
  if (id === CARPET || (id > DYED_CARPET && id <= DYED_CARPET + 9)) return dyedCarpet(c);
  if (id >= STAINED_GLASS && id < STAINED_GLASS + 10) return STAINED_GLASS + c;
  if (id >= PAINTED_PLANKS && id < PAINTED_PLANKS + 10) return PAINTED_PLANKS + c;
  if (id === GLASS_PANE || (id >= STAINED_PANE && id < STAINED_PANE + 10)) return STAINED_PANE + c;
  if (id === E2_TERRACOTTA || (id >= TERRA_COL && id < TERRA_COL + 10)) return TERRA_COL + c;
  if (id >= GLAZED_TILE && id < GLAZED_TILE + 10) return GLAZED_TILE + c;
  if (id >= POLYMER_BLOCK && id < POLYMER_BLOCK + 10) return POLYMER_BLOCK + c;
  if (d.doorBase === DOOR || (d.doorBase >= PAINTED_DOOR && d.doorBase < PAINTED_DOOR + 160)) return PAINTED_DOOR + c * 16 + (id - d.doorBase);
  return 0;
}
// Paint one block; returns whether it took a coat.
function paintBlock(x, y, z, c) {
  const id = world.get(x, y, z);
  if (isBannerBlock(id)) {
    const v = frames.get(x, y, z);
    if (typeof v !== 'string' || v[0] !== 'B') return false;
    const { base, layers, name } = parsePat(v.slice(1));
    if (base === c) return false;
    frames.set(x, y, z, 'B' + makePat(c, layers, name));
    return true;
  }
  const to = paintedId(id, c);
  if (!to || to === id || !ownsSpot(x, z, y)) return false;
  world.setBlock(x, y, z, to);
  if (isDoor(id)) { // (both halves of a door)
    const oy = BLOCKS[id].upper ? y - 1 : y + 1, other = world.get(x, oy, z);
    if (isDoor(other) && BLOCKS[other].doorBase === BLOCKS[id].doorBase) world.setBlock(x, oy, z, paintedId(other, c));
  }
  return true;
}
function useRoller(held, target) {
  const { c, coats } = rollerLoad(held);
  if (!coats) { toast(T`Load the roller first: drop a dye on it in your inventory`, 2500); return; }
  if (!target) return;
  const cells = [[target.x, target.y, target.z]];
  if (controls.down) { // a 3 x 3 patch in the plane of the tapped face
    cells.length = 0;
    const [ax, ay, az] = target.ny ? [1, 0, 1] : target.nx ? [0, 1, 1] : [1, 1, 0];
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
      cells.push(ax && ay ? [target.x + a, target.y + b, target.z] : ax ? [target.x + a, target.y, target.z + b] : [target.x, target.y + a, target.z + b]);
    }
  }
  let left = coats;
  for (const [x, y, z] of cells) { if (left > 0 && paintBlock(x, y, z, c)) left--; }
  if (left === coats) return;
  if (left > 0) held.paint = c * 1000 + left; else delete held.paint;
  sound.place('wool');
  if (!left) toast(T`The roller is dry`, 1500);
  inventory.onChange();
}
// Drop a dye on the roller in the inventory: it loads that colour (another colour washes out what was on it).
function loadRoller(from, to) {
  const dye = inventory.slots[from], roller = inventory.slots[to];
  if (dye?.id === PAINT_ROLLER && isClothes(roller?.id)) return rollerClothes(dye, roller); // (F7) a loaded roller dropped on clothes
  if (roller?.id !== PAINT_ROLLER || !(dye?.id >= DYE && dye.id < DYE + 10)) return false;
  const c = dye.id - DYE, was = rollerLoad(roller);
  const coats = was.c === c ? was.coats : 0;
  if (coats + ROLLER_COATS > ROLLER_MAX) { toast(T`The roller is full`, 1500); return true; }
  roller.paint = c * 1000 + coats + ROLLER_COATS;
  if (--dye.count <= 0) inventory.slots[from] = null;
  sound.pop();
  toast(T`${COLORS[c].name} paint: ${coats + ROLLER_COATS} coats`, 1500);
  inventory.onChange();
  return true;
}

// ---------- achievements ----------
let achieved = new Set();
let startPos = null; // where this world began, for "Explorer"
let achToastTimer;
function achieve(id) {
  if (!worldReady || achieved.has(id) || !ACHIEVEMENT_IDS.has(id)) return;
  achieved.add(id);
  const a = ACHIEVEMENTS.find((x) => x.id === id);
  const el = $('ach-toast');
  el.innerHTML = T`<span class="icon">${a.icon}</span><span><small>Achievement</small><b>${a.name}</b></span>`;
  el.classList.add('show');
  clearTimeout(achToastTimer);
  achToastTimer = setTimeout(() => el.classList.remove('show'), 3500);
  sound.levelUp?.() ?? sound.pop();
}
const INGOT_IDS = Object.keys(ITEMS).map(Number).filter((k) => / Ingot$/.test(ITEMS[k].nameEn ?? ITEMS[k].name));
const METAL_PICKS = Object.keys(ITEMS).map(Number).filter((k) => ITEMS[k].tool?.type === 'pick' && k !== WOOD_PICK && k !== STONE_PICK);
let progressTimer = 0;
// Once a second: goals reached just by having something or being somewhere, and the map's explored land.
function tickProgress(dt) {
  if ((progressTimer -= dt) > 0) return;
  progressTimer = 1;
  worldMap.record(world);
  const has = (id) => inventory.count(id) > 0;
  if (has(LOG)) achieve('log');
  if (has(TABLE)) achieve('table');
  if (has(STONE_PICK)) achieve('stonepick');
  if (INGOT_IDS.some(has)) achieve('ingot');
  if (METAL_PICKS.some(has)) achieve('metalpick');
  if (has(CRYSTAL_SHARD)) achieve('diamond');
  if (player.pos.y < 10) achieve('deep');
  if (player.pos.y < 0 && world.minY < 0) { // (next Cb2)
    achieve('thedeep');
    if (player.onGround && world.get(Math.floor(player.pos.x), Math.floor(player.pos.y - 0.1), Math.floor(player.pos.z)) === BK.DEEP_MOSS) achieve('cavern');
  }
  if (inHush(player.pos.x)) achieve('hush'); // (R6)
  if (has(BK.GLEAM_INGOT)) achieve('gleam');
  if (player.pos.y > SNOW_LINE) achieve('peak'); // (v43: where the snow starts, in either kind of world)
  if (startPos && Math.hypot(player.pos.x - startPos.x, player.pos.z - startPos.z) > 1000) achieve('far');
  if (day >= 7) achieve('week');
  tickLands();
  tickGuidebook();
  tickGuidedStart(); // (next D)
}

// (gaps A) The first time you come into each of the new lands, a word about it; all four for "Wanderer".
const LAND_NOTES = {
  swamp: T`🌿 A swamp: still pools, reeds and mud, and moss hanging from the trees. Bog lurkers wade out of it at night.`,
  forest: T`🌲 An old forest: great dark trees, with ferns and toadstools underneath. Deer like it here.`,
  steppe: T`🌾 The steppe: dry golden grass and flat-topped thorn trees, where horses and buffalo run in herds.`,
  canyon: T`🏜 A red canyon: mesas of banded terracotta. Mind the rocks, as some of them are scuttlers.`,
};
let landsSeen = new Set();
function tickLands() {
  const x = Math.floor(player.pos.x), z = Math.floor(player.pos.z), g = world.generator;
  const land = g.surfaceLand(x, z, g.height(x, z));
  if (!LAND_NOTES[land] || landsSeen.has(land)) return;
  landsSeen.add(land);
  toast(LAND_NOTES[land], 5000);
  if (Object.keys(LAND_NOTES).every((l) => landsSeen.has(l))) achieve('lands');
}

// ---------- guide ----------
function openGuide() {
  paused = true; controls.reset(); document.exitPointerLock?.();
  renderAchievements();
  $('guide').classList.remove('hidden');
}
function renderAchievements() {
  $('ach-list').innerHTML = T`<p class="ach-count">${achieved.size} of ${ACHIEVEMENTS.length} achievements in this world</p>` +
    ACHIEVEMENTS.map((a) => `<div class="ach${achieved.has(a.id) ? ' got' : ''}"><span class="icon">${a.icon}</span><span><b>${a.name}${achieved.has(a.id) ? ' ✓' : ''}</b><span class="about">${a.about}</span></span></div>`).join('');
}
const guideTab = (ach) => {
  $('tab-ach').classList.toggle('on', ach); $('tab-guide').classList.toggle('on', !ach);
  $('ach-list').classList.toggle('hidden', !ach); $('guide-text').classList.toggle('hidden', ach);
};
$('tab-ach').addEventListener('click', () => guideTab(true));
$('tab-guide').addEventListener('click', () => guideTab(false));
$('btn-close-guide').addEventListener('click', () => { $('guide').classList.add('hidden'); paused = false; });


// ---------- v29 C: logistics pipes ----------
// The network itself is in logistics.js; here are its panels: setting up a pipe, and ordering at a request table.
const LP_INFO = {
  basic: [T`Logistics Pipe`, T`Joins the network up. It serves nothing itself.`],
  provider: [T`Provider Pipe`, T`Offers what's in the chests it touches (or what a machine it touches has made) to the network. Set it to offer everything except some things, or only some.`],
  crafting: [T`Crafting Pipe`, T`Put it on an auto-crafter or a machine and choose what it makes: the network can then order it, with its ingredients fetched (or made first) for it.`],
  supplier: [T`Supplier Pipe`, T`Keeps the chest or machine it touches stocked with what you set here, ordering more as it's used (fuel goes in a machine's fuel slot).`],
  sink: [T`Item Sink Pipe`, T`Takes in the things you set here, from extractors and anything that has nowhere else to go. As the default route it takes in anything.`],
  extractor: [T`Extractor Pipe`, T`Pulls things out of the chest it touches (or what a machine has made) and sends them off to an item sink.`],
  sensor: [T`Stock Sensor Pipe`, T`Gives a signal (to wires, doors, lamps...) while the network has less than some amount of a thing, or, set to, at least that much. A power junction that gets a signal pauses its network.`],
  fprovider: [T`Liquid Provider Pipe`, T`Offers the water or lava in the tanks it touches to the network. Dipped in a still pool, it offers as much as you like.`],
  fsupplier: [T`Liquid Supplier Pipe`, T`Keeps the tank it touches filled to the level you set, or the oven, smelter or steam engine it touches fed with lava as fuel.`],
  fsink: [T`Liquid Sink Pipe`, T`Takes in liquid that has nowhere else to go (more than its tank had room for, with no room back where it came from), into the tank or bottler it touches. A bottler fills buckets from it.`],
  pad: [T`Drone Pad`, T`Networks with a pad on the same channel are one network: courier drones fly things between the pads. Each part needs its own powered junction.`],
};
const SENSOR_STEPS = [1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024];
const TANK_STEPS = [1, 2, 4, 8, 12, 16];
const lpIconOf = (id) => (id === WATER || id === LAVA ? liquidIcon(id) : id);
const LP_STEPS = [1, 2, 4, 8, 16, 32, 64];
let lpOpen = null; // { x, y, z, mode: 'pipe' | 'order', pick, search, recipePick }
let ordererLink = null;
let keepTimer = 0; // (v30: drone pads keep their networks' chunks loaded; worked out each second) // the request table the remote orderer is linked to: "x,y,z"
logistics.onArrive = (dest, id, n) => {
  if (Math.hypot(dest.x - player.pos.x, dest.z - player.pos.z) < 48 || lpOpen?.mode === 'order') toast(T`📦 ${n > 1 ? n + ' × ' : ''}${itemName(id)} arrived at the request table`, 1800);
  if (lpOpen) renderLogistics();
};
function openLogistics(x, y, z, mode) {
  paused = true; controls.reset(); document.exitPointerLock?.();
  lpOpen = { x, y, z, mode, pick: null, search: '', qty: 1, msg: '', recipePick: false };
  $('lp-search').value = '';
  $('lp').classList.remove('hidden');
  sound.click();
  renderLogistics();
}
function closeLogistics() { $('lp').classList.add('hidden'); lpOpen = null; paused = false; }
const lpIcon = (id, extra = '') => `<img src="${icons[id] ?? ''}" alt="" ${extra}>`;
function renderLogistics() {
  if (!lpOpen) return;
  const { x, y, z, mode } = lpOpen;
  const id = world.get(x, y, z);
  if (!BLOCKS[id]?.lpipe) { closeLogistics(); return; }
  const cfg = logistics.config(x, y, z);
  const body = $('lp-body');
  $('lp-status').textContent = logistics.status(x, y, z);
  $('lp-search-row').classList.toggle('hidden', !(mode === 'order' || lpOpen.recipePick));
  if (mode === 'order') return renderOrders(body);
  const role = cfg?.role ?? BLOCKS[id].lpipe;
  const [name, about] = LP_INFO[role] ?? [BLOCKS[id].name, ''];
  $('lp-title').textContent = name;
  let html = `<p class="hint">${about}</p>`;
  if (role === 'crafting') {
    const inv = logistics.craftInv(`${x},${y},${z}`);
    if (!inv) html += T`<p class="lp-warn">Put it against an auto-crafter or a machine.</p>`;
    else if (lpOpen.recipePick) return renderRecipePick(body, inv);
    else {
      const r = cfg.recipe;
      html += `<p>On: <b>${escapeHtml(inv.K.name)}</b></p>`;
      html += r ? `<div class="lp-recipe">${lpIcon(r.out[0])} <b>${r.out[1] > 1 ? r.out[1] + ' × ' : ''}${escapeHtml(itemName(r.out[0]))}</b> from ${r.in.map(([i, n]) => `${n > 1 ? n + ' × ' : ''}${escapeHtml(itemName(idsOf(i)[0]))}`).join(', ')}</div>` : T`<p class="lp-warn">No recipe chosen yet.</p>`;
      html += `<button class="btn" id="lp-choose">${r ? 'Change recipe' : 'Choose recipe'}</button>`;
      if (cfg.orders.length) html += T`<p class="hint">Working on: ${cfg.orders.map((o) => `${o.left} × ${escapeHtml(itemName(o.id))}`).join(', ')}</p>`;
    }
  }
  if (role === 'sensor' || role === 'fprovider' || role === 'fsupplier' || role === 'fsink' || role === 'pad') { renderLpExtra(body, html, role, cfg, x, y, z); return; }
  if (role === 'provider' || role === 'sink' || role === 'supplier') {
    if (role === 'provider') html += `<button class="btn" id="lp-mode">${cfg.mode === 'include' ? 'Offers only these:' : 'Offers everything except these:'}</button>`;
    if (role === 'sink') html += T`<button class="btn" id="lp-fallback">Default route: ${cfg.fallback ? 'on (takes anything)' : 'off'}</button><p class="hint">Takes in:</p>`;
    if (role === 'supplier') html += T`<p class="hint">Keeps this much in stock:</p>`;
    html += '<div class="lp-ghosts">' + cfg.filter.map((s, i) => `<div class="lp-ghost" data-i="${i}">${s ? lpIcon(s.id) : ''}${s && role === 'supplier' ? `<span class="n">${s.count}</span>` : ''}${s && role === 'supplier' ? `<span class="pm"><button data-i="${i}" data-d="-1">−</button><button data-i="${i}" data-d="1">+</button></span>` : ''}</div>`).join('') + '</div>';
    const have = [...new Set(inventory.slots.filter(Boolean).map((s) => s.id))];
    html += T`<p class="hint">Tap a thing from your backpack to add it; tap a slot to clear it.</p><div class="lp-palette">${have.map((i) => `<button class="lp-pal" data-id="${i}" title="${escapeHtml(itemName(i))}">${lpIcon(i)}</button>`).join('') || '<i>Your backpack is empty.</i>'}</div>`;
  }
  body.innerHTML = html;
  body.querySelector('#lp-choose')?.addEventListener('click', () => { lpOpen.recipePick = true; lpOpen.search = ''; $('lp-search').value = ''; renderLogistics(); });
  body.querySelector('#lp-mode')?.addEventListener('click', () => { cfg.mode = cfg.mode === 'include' ? 'exclude' : 'include'; renderLogistics(); });
  body.querySelector('#lp-fallback')?.addEventListener('click', () => { cfg.fallback = !cfg.fallback; renderLogistics(); });
  body.querySelectorAll('.lp-ghost').forEach((el) => el.addEventListener('click', (e) => {
    if (e.target.closest('.pm')) return;
    cfg.filter[+el.dataset.i] = null; sound.click(); renderLogistics();
  }));
  body.querySelectorAll('.pm button').forEach((b) => b.addEventListener('click', () => {
    const s = cfg.filter[+b.dataset.i];
    if (!s) return;
    const at = LP_STEPS.findIndex((v) => v >= s.count), next = at + +b.dataset.d;
    if (next < 0) cfg.filter[+b.dataset.i] = null; else s.count = LP_STEPS[Math.min(LP_STEPS.length - 1, next)];
    sound.click(); renderLogistics();
  }));
  body.querySelectorAll('.lp-pal').forEach((b) => b.addEventListener('click', () => {
    const i = cfg.filter.findIndex((s) => !s), pid = +b.dataset.id;
    if (cfg.filter.some((s) => s?.id === pid)) return;
    if (i < 0) { toast(T`All nine slots are set: clear one first`, 1500); return; }
    cfg.filter[i] = { id: pid, count: Math.min(16, maxStack(pid)) };
    sound.click(); renderLogistics();
  }));
}
// (v30) The stock sensor, liquid pipes and drone pads.
function renderLpExtra(body, html, role, cfg, x, y, z) {
  const net = logistics.netAt(x, y, z), pk = `${x},${y},${z}`;
  const step = (list, v, d) => { const i = list.findIndex((s) => s >= v); return list[Math.max(0, Math.min(list.length - 1, (i < 0 ? list.length - 1 : i) + d))]; };
  if (role === 'sensor') {
    const f = cfg.filter[0], have = f ? logistics.amountOf(net, f.id) : 0;
    html += `<div class="lp-sense"><div class="lp-ghost" id="lp-sense-slot">${f ? lpIcon(lpIconOf(f.id)) : ''}</div>`;
    html += f ? T`<span>Signals while the network has <button class="btn small" id="lp-when">${cfg.when === 'above' ? 'at least' : 'less than'}</button>
      <button class="btn small" data-c="-1">−</button> <b>${f.count}</b> <button class="btn small" data-c="1">+</button> ${escapeHtml(itemName(f.id))}${isLiquidId(f.id) ? ' (buckets)' : ''}.<br>
      It has ${have === Infinity ? 'endless' : Math.floor(have)} now: <b>${logistics.sensed(net, cfg) ? 'signalling' : 'not signalling'}</b>.</span>` : T`<span>Choose what to watch:</span>`;
    html += '</div>';
    html += `<div class="lp-palette">${[WATER, LAVA, ...new Set(inventory.slots.filter(Boolean).map((s) => s.id))].map((i) => `<button class="lp-pal" data-id="${i}" title="${escapeHtml(itemName(i))}">${lpIcon(lpIconOf(i))}</button>`).join('')}</div>`;
    body.innerHTML = html;
    body.querySelectorAll('.lp-pal').forEach((b) => b.addEventListener('click', () => { cfg.filter[0] = { id: +b.dataset.id, count: cfg.filter[0]?.count ?? 16 }; sound.click(); renderLogistics(); }));
    body.querySelector('#lp-sense-slot').addEventListener('click', () => { cfg.filter[0] = null; renderLogistics(); });
    body.querySelector('#lp-when')?.addEventListener('click', () => { cfg.when = cfg.when === 'above' ? 'below' : 'above'; renderLogistics(); });
    body.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => { cfg.filter[0].count = step(SENSOR_STEPS, cfg.filter[0].count, +b.dataset.c); sound.click(); renderLogistics(); }));
    return;
  }
  if (role === 'fprovider') {
    const src = logistics.fluidSources(pk);
    html += src.length ? `<p>Offers: ${src.map((s) => `${s.amount === Infinity ? 'endless' : Math.floor(s.amount * 10) / 10 + ' buckets of'} ${s.liquid === LAVA ? 'lava' : 'water'}${s.tank ? ' (tank)' : ' (pool)'}`).join(', ')}</p>`
      : T`<p class="lp-warn">Put it against a tank with something in it, or dip it in a still pool of water or lava.</p>`;
    body.innerHTML = html;
    return;
  }
  if (role === 'fsink') {
    const tg = logistics.fluidTarget(pk);
    html += tg?.kind === 'tank' ? T`<p>Into the ${escapeHtml(tg.d.name.toLowerCase())}: it has ${Math.floor(machines.tank(tg.x, tg.y, tg.z).amount * 10) / 10} of ${tg.cap} buckets.</p>`
      : T`<p class="lp-warn">Put it against a tank or a bottler.</p>`;
    body.innerHTML = html;
    return;
  }
  if (role === 'fsupplier') {
    const tg = logistics.fluidTarget(pk);
    if (!tg) html += T`<p class="lp-warn">Put it against a tank, or an oven, smelter or steam engine.</p>`;
    else if (tg.kind === 'fire') html += T`<p>Feeds lava to the ${escapeHtml(tg.d.name.toLowerCase())} as fuel. Holding ${Math.floor((cfg.buf ?? 0) * 100)}% of a bucket.</p>`;
    else {
      const f = cfg.filter[0];
      html += T`<p>Keep the ${escapeHtml(tg.d.name.toLowerCase())} filled with ${[WATER, LAVA].map((l) => `<button class="btn small${f?.id === l ? ' on' : ''}" data-l="${l}">${l === LAVA ? 'lava' : 'water'}</button>`).join(' ')}`;
      if (f) html += ` up to <button class="btn small" data-c="-1">−</button> <b>${f.count}</b> <button class="btn small" data-c="1">+</button> buckets (of ${tg.cap})`;
      html += `.</p><p class="hint">It has ${Math.floor(machines.tank(tg.x, tg.y, tg.z).amount * 10) / 10} of ${tg.cap} now.</p>`;
    }
    body.innerHTML = html;
    body.querySelectorAll('[data-l]').forEach((b) => b.addEventListener('click', () => { cfg.filter[0] = { id: +b.dataset.l, count: cfg.filter[0]?.count ?? tg.cap }; sound.click(); renderLogistics(); }));
    body.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => { cfg.filter[0].count = Math.min(tg.cap, step(TANK_STEPS, cfg.filter[0].count, +b.dataset.c)); sound.click(); renderLogistics(); }));
    return;
  }
  // a drone pad
  const others = [...logistics.pipes].filter(([k, c]) => k !== pk && c.role === 'pad' && c.channel === cfg.channel).length;
  const linked = net?.pads?.filter((k) => k !== pk && logistics.pipes.get(k).channel === cfg.channel).length ?? 0;
  html += `<p>Channel <button class="btn small" data-ch="-1">−</button> <b>${cfg.channel}</b> <button class="btn small" data-ch="1">+</button></p>
    <p class="hint">${others ? `${others} other pad${others > 1 ? 's' : ''} on this channel; ${linked} linked now${linked < others ? ' (a pad links while its network is powered and its part of the world is loaded)' : ''}.` : 'No other pads on this channel yet.'}</p>`;
  body.innerHTML = html;
  body.querySelectorAll('[data-ch]').forEach((b) => b.addEventListener('click', () => {
    cfg.channel = ((cfg.channel - 1 + +b.dataset.ch + CHANNELS) % CHANNELS) + 1; logistics.dirty = true; sound.click(); renderLogistics();
  }));
}
const isLiquidId = (id) => id === WATER || id === LAVA;
// Choosing what a crafting pipe makes: the recipes of the thing it's on.
function renderRecipePick(body, inv) {
  const cfg = logistics.config(lpOpen.x, lpOpen.y, lpOpen.z), q = lpOpen.search.toLowerCase();
  const list = logistics.recipesFor(`${lpOpen.x},${lpOpen.y},${lpOpen.z}`).filter((r) => r.out && (!q || itemName(r.out[0]).toLowerCase().includes(q))).slice(0, 80);
  body.innerHTML = T`<p class="hint">What should the ${escapeHtml(inv.K.name.toLowerCase())} make? <button class="btn small" id="lp-back">Back</button></p>` +
    list.map((r, i) => `<button class="lp-row" data-i="${i}">${lpIcon(r.out[0])}<span><b>${r.out[1] > 1 ? r.out[1] + ' × ' : ''}${escapeHtml(itemName(r.out[0]))}</b><small>${r.in.map(([id, n]) => `${n > 1 ? n + ' × ' : ''}${escapeHtml(itemName(idsOf(id)[0]))}`).join(', ')}</small></span></button>`).join('');
  body.querySelector('#lp-back').addEventListener('click', () => { lpOpen.recipePick = false; renderLogistics(); });
  body.querySelectorAll('.lp-row').forEach((b) => b.addEventListener('click', () => { cfg.recipe = list[+b.dataset.i]; lpOpen.recipePick = false; sound.pop(); renderLogistics(); }));
}
// The request table: everything the network has or can make, to order.
function renderOrders(body) {
  const { x, y, z } = lpOpen, q = lpOpen.search.toLowerCase();
  $('lp-title').textContent = T`Request Table`;
  const all = logistics.orderable(x, y, z).filter((e) => !q || itemName(e.id).toLowerCase().includes(q)).sort((a, b) => itemName(a.id).localeCompare(itemName(b.id)));
  const st = stations.get(x, y, z, 'reqtable'), waiting = st.inputs.filter(Boolean).reduce((a, s) => a + s.count, 0);
  let html = `<div class="lp-list">${all.map((e) => `<button class="lp-row${lpOpen.pick === e.id ? ' on' : ''}" data-id="${e.id}">${lpIcon(e.id)}<span><b>${escapeHtml(itemName(e.id))}</b><small>${e.count ? e.count + ' in store' : ''}${e.count && e.craft ? ' · ' : ''}${e.craft ? '✦ can be made' : ''}</small></span></button>`).join('') || '<p class="hint">Nothing on offer: put provider pipes on chests, or crafting pipes on crafters.</p>'}</div>`;
  html += `<div class="lp-order"><span>${lpOpen.pick ? lpIcon(lpOpen.pick) + ' ' + escapeHtml(itemName(lpOpen.pick)) : 'Pick something above'}</span>
    <span class="qty"><button class="btn small" data-q="-1">−</button><input id="lp-qty" type="number" min="1" max="999" value="${lpOpen.qty}"><button class="btn small" data-q="1">+</button>
    ${[8, 16, 64].map((v) => `<button class="btn small" data-set="${v}">${v}</button>`).join('')}</span>
    <button class="btn" id="lp-request" ${lpOpen.pick ? '' : 'disabled'}>Request</button></div>
    <p class="lp-msg">${lpOpen.msg}</p>
    <div class="lp-buffer"><span>${waiting ? `${waiting} thing${waiting > 1 ? 's' : ''} waiting at the table` : 'Nothing waiting at the table'}</span><button class="btn small" id="lp-take" ${waiting ? '' : 'disabled'}>Take all</button><button class="btn small" id="lp-open">Open table</button></div>`;
  body.innerHTML = html;
  body.querySelectorAll('.lp-row').forEach((b) => b.addEventListener('click', () => { lpOpen.pick = +b.dataset.id; lpOpen.msg = ''; renderLogistics(); }));
  body.querySelectorAll('[data-q]').forEach((b) => b.addEventListener('click', () => { lpOpen.qty = Math.max(1, Math.min(999, lpOpen.qty + +b.dataset.q)); renderLogistics(); }));
  body.querySelectorAll('[data-set]').forEach((b) => b.addEventListener('click', () => { lpOpen.qty = +b.dataset.set; renderLogistics(); }));
  body.querySelector('#lp-qty').addEventListener('change', (e) => { lpOpen.qty = Math.max(1, Math.min(999, Math.floor(+e.target.value) || 1)); renderLogistics(); });
  body.querySelector('#lp-request').addEventListener('click', () => placeOrder());
  body.querySelector('#lp-take').addEventListener('click', () => {
    for (let i = 0; i < st.inputs.length; i++) { const s = st.inputs[i]; if (!s) continue; const left = inventory.fitItem(s); st.inputs[i] = left > 0 ? { ...s, count: left } : null; }
    sound.pop(); renderLogistics();
  });
  body.querySelector('#lp-open').addEventListener('click', () => { const { x: tx, y: ty, z: tz } = lpOpen; closeLogistics(); openStation(tx, ty, tz); });
}
function placeOrder() {
  const { x, y, z, pick, qty } = lpOpen;
  const r = logistics.request(x, y, z, pick, qty);
  if (r.ok) {
    const crafts = r.steps.filter((s) => s.craft).length;
    lpOpen.msg = `✔ Ordered ${qty} × ${escapeHtml(itemName(pick))}${crafts ? ` (${crafts} crafting job${crafts > 1 ? 's' : ''})` : ''}`;
    sound.ding?.(0.7);
    achieve('logistics');
  } else lpOpen.msg = r.reason ? `✖ ${escapeHtml(r.reason)}` : `✖ Missing: ${r.missing.map(([id, n]) => `${n} × ${escapeHtml(itemName(id))}`).join(', ')}`;
  renderLogistics();
}
function useOrderer(target) {
  if (target?.id === LP_TABLE) {
    ordererLink = `${target.x},${target.y},${target.z}`;
    toast(T`The remote orderer is linked to this request table`, 2000); sound.ding?.(0.6);
    return;
  }
  if (!ordererLink) { toast(T`Tap a request table with it first to link it`, 2000); return; }
  const [x, y, z] = ordererLink.split(',').map(Number);
  if (!world.chunkAt(x, z, y) || world.get(x, y, z) !== LP_TABLE) { toast(T`Its request table is too far away (or gone)`, 2000); return; }
  openLogistics(x, y, z, 'order');
}
$('lp-close').addEventListener('click', closeLogistics);
$('lp').addEventListener('click', (e) => { if (e.target.id === 'lp') closeLogistics(); });
$('lp-search').addEventListener('input', (e) => { if (lpOpen) { lpOpen.search = e.target.value; renderLogistics(); } });

// ---------- (E2) writing and music ----------
// Books are written in a Book and Quill (the pages kept with it, like a journal's) and signed into a Written Book;
// a written book or a recorded music roll carries only the hash of what's in it (see writing.js), and the text or
// tune itself is kept in `docs` (saved with the world; playing together, the server keeps them and sends one when
// a game needs it). Lecterns and music boxes keep what's in them with the item frames ('H' + { i: item, d: doc }).
const tunes = new Tunes(sound);
function docGet(h) {
  if (typeof h !== 'string') return null;
  const d = docs.get(h);
  if (d) return d;
  if (net.live && activeSlot === MP_SLOT && !docAsked.has(h)) { docAsked.add(h); net.send({ t: 'doc?', h }); }
  return null;
}
function docPut(d) {
  const c = cleanDoc(d);
  if (!c) return null;
  const h = hashDoc(c);
  docs.set(h, c);
  if (net.live && activeSlot === MP_SLOT) net.send({ t: 'doc', h, v: c });
  return h;
}
function netDoc(h, v) {
  const c = cleanDoc(v);
  if (!c || typeof h !== 'string' || hashDoc(c) !== h) return;
  docs.set(h, c); docAsked.delete(h);
  if (bookView?.h === h) renderBook();
}
function loadDocs(list) {
  docs.clear(); docAsked.clear();
  for (const [h, d] of LORE_DOCS) docs.set(h, d);
  for (const e of Array.isArray(list) ? list : []) { const c = Array.isArray(e) ? cleanDoc(e[1]) : null; if (c) docs.set(hashDoc(c), c); }
}
const saveDocs = () => [...docs].filter(([h]) => !LORE_KEYS.has(h));
const myName = () => ((net.live ? net.name : settings.mpName) || T`A traveller`).slice(0, 20);
function docTitle(s) { const d = s?.doc && docGet(s.doc); return d ? `"${d.t || 'Untitled'}"${d.a ? ` by ${d.a}` : ''}` : ''; }

// What a lectern or music box holds: { id, doc } or null.
function holderOf(x, y, z) {
  const v = frames.get(x, y, z);
  if (typeof v !== 'string' || v[0] !== 'H') return null;
  try { const o = JSON.parse(v.slice(1)); return o && o.i > 0 && DOC_RE.test(o.d ?? '') ? { id: o.i, count: 1, doc: o.d } : null; } catch { return null; }
}
function setHolder(x, y, z, s) {
  if (s) frames.set(x, y, z, 'H' + JSON.stringify({ i: s.id, d: s.doc }));
  else frames.remove(x, y, z);
}
// (broken: what it held drops out)
function holderBroken(x, y, z) {
  const s = holderOf(x, y, z);
  frames.remove(x, y, z);
  if (s) inventory.addItem(s);
  boxPlayers.delete(`${x},${y},${z}`);
}

// ---- books ----
let bookView = null; // { mode: 'edit' | 'read', stack, draft, h, page, at: lectern [x, y, z] }
function openBookEdit(stack) {
  if (!(stack.pack > 0) || !packs.get(stack.pack)) stack.pack = newPack({ draft: cleanDraft(null) });
  const p = packs.get(stack.pack);
  p.draft = cleanDraft(p.draft);
  bookView = { mode: 'edit', stack, draft: p.draft, page: 0 };
  showBook();
}
function openBookRead(h, at = null) {
  bookView = { mode: 'read', h, page: 0, at };
  showBook();
}
function showBook() {
  paused = true; controls.reset(); document.exitPointerLock?.();
  $('book').classList.remove('hidden');
  renderBook();
}
function closeBook() {
  if (!bookView) return;
  if (bookView.mode === 'edit') saveBookPage();
  bookView = null;
  $('book').classList.add('hidden');
  $('book-page').blur(); $('book-title').blur();
  paused = false;
}
function saveBookPage() {
  const v = bookView;
  if (!v || v.mode !== 'edit') return;
  v.draft.p[v.page] = $('book-page').value.slice(0, PAGE_CHARS);
  v.draft.t = $('book-title').value.slice(0, 32);
}
function renderBook() {
  const v = bookView;
  if (!v) return;
  const edit = v.mode === 'edit', d = edit ? null : docGet(v.h);
  const pages = edit ? v.draft.p : d?.p ?? [];
  v.page = Math.max(0, Math.min(v.page, Math.max(0, pages.length - 1)));
  $('book-head').textContent = edit ? T`Book and Quill` : d ? d.t || T`Untitled` : T`A book`;
  $('book-title').classList.toggle('hidden', !edit);
  $('book-page').classList.toggle('hidden', !edit);
  $('book-read').classList.toggle('hidden', edit);
  $('book-add').classList.toggle('hidden', !edit || pages.length >= MAX_PAGES);
  $('book-sign').classList.toggle('hidden', !edit);
  $('book-take').classList.toggle('hidden', !v.at);
  if (edit) {
    $('book-title').value = v.draft.t;
    $('book-page').value = pages[v.page] ?? '';
    $('book-by').textContent = T`Written by ${myName()}. Give it a title and sign it when you're done: then it can't be changed.`;
  } else {
    $('book-by').textContent = d ? T`by ${d.a || T`someone unknown`}` : '';
    $('book-read').textContent = d ? pages[v.page] ?? '' : T`Fetching the book…`;
  }
  $('book-num').textContent = pages.length ? T`Page ${v.page + 1} of ${pages.length}` : '';
  $('book-prev').disabled = v.page <= 0;
  $('book-next').disabled = v.page >= pages.length - 1;
}
function turnPage(k) {
  if (!bookView) return;
  saveBookPage();
  bookView.page += k;
  renderBook();
}
function signBook() {
  const v = bookView;
  if (!v || v.mode !== 'edit') return;
  saveBookPage();
  const title = v.draft.t.trim();
  if (!title) { toast(T`Give the book a title first`, 1800); $('book-title').focus(); return; }
  const pages = [...v.draft.p];
  while (pages.length > 1 && !pages[pages.length - 1].trim()) pages.pop();
  const h = docPut({ k: 'b', t: title, a: myName(), p: pages });
  const i = inventory.slots.indexOf(v.stack);
  if (!h || i < 0) { toast(T`The book has to be in your inventory to sign it`, 2000); return; }
  packs.delete(v.stack.pack);
  inventory.slots[i] = { id: WRITTEN_BOOK, count: 1, doc: h };
  inventory.onChange();
  sound.pop();
  achieve('author');
  toast(escapeHtml(T`You sign "${title}"`), 2000);
  closeBook();
}
function takeLecternBook() {
  const v = bookView;
  if (!v?.at) return;
  const [x, y, z] = v.at, s = holderOf(x, y, z), id = world.get(x, y, z);
  closeBook();
  if (!s || !isLectern(id)) return;
  setHolder(x, y, z, null);
  world.setBlock(x, y, z, LECTERN + BLOCKS[id].facing);
  inventory.addItem(s);
  sound.pop();
}
$('btn-close-book').addEventListener('click', closeBook);
$('book').addEventListener('click', (e) => { if (e.target.id === 'book') closeBook(); });
$('book-prev').addEventListener('click', () => turnPage(-1));
$('book-next').addEventListener('click', () => turnPage(1));
$('book-add').addEventListener('click', () => { if (!bookView || bookView.mode !== 'edit' || bookView.draft.p.length >= MAX_PAGES) return; saveBookPage(); bookView.draft.p.push(''); bookView.page = bookView.draft.p.length - 1; renderBook(); $('book-page').focus(); });
$('book-sign').addEventListener('click', signBook);
$('book-take').addEventListener('click', takeLecternBook);
for (const id of ['book-page', 'book-title']) $(id).addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') closeBook(); });
$('book-page').addEventListener('input', saveBookPage);
$('book-title').addEventListener('input', saveBookPage);

// ---- lecterns, the printing press and music boxes ----
function useLectern(x, y, z, id, held) {
  const f = BLOCKS[id].facing;
  if (id >= LECTERN + 4) { const s = holderOf(x, y, z); if (s) openBookRead(s.doc, [x, y, z]); return; }
  if (held?.id !== WRITTEN_BOOK || !held.doc) { toast(T`Tap the lectern with a written book to set it there for anyone to read`, 2500); return; }
  setHolder(x, y, z, held);
  inventory.consumeHeld();
  world.setBlock(x, y, z, LECTERN + 4 + f);
  sound.place('wood');
}
function usePress(held) {
  const book = held?.id === WRITTEN_BOOK, roll = held?.id === MUSIC_ROLL;
  if (!(book || roll) || !held.doc) { toast(T`Tap the press holding a written book (with a blank book and ink) or a music roll (with a blank roll and ink) to print a copy`, 3500); return; }
  const blank = book ? BOOK : BLANK_ROLL;
  if (!creative) {
    if (inventory.count(blank) < 1 || inventory.count(INK) < 1) { toast(T`To print a copy you need a ${book ? T`blank book` : T`blank music roll`} and ink`, 2500); return; }
    inventory.remove(blank, 1); inventory.remove(INK, 1);
  }
  inventory.addItem({ id: held.id, count: 1, doc: held.doc });
  sound.place('metal');
  toast(escapeHtml(T`Printed a copy of ${docTitle(held) || 'it'}`), 2000);
}
function useMusicBox(x, y, z, id, held) {
  const s = holderOf(x, y, z);
  if (s) {
    setHolder(x, y, z, null);
    world.setBlock(x, y, z, MUSIC_BOX);
    boxPlayers.delete(`${x},${y},${z}`);
    inventory.addItem(s);
    sound.click();
    return;
  }
  if (held?.id !== MUSIC_ROLL || !held.doc) { toast(T`Tap the music box with a music roll and it plays the tune over and over`, 2500); return; }
  setHolder(x, y, z, held);
  inventory.consumeHeld();
  world.setBlock(x, y, z, MUSIC_BOX + 1);
  sound.click();
  toast(escapeHtml(T`The music box plays ${docTitle(held) || 'its tune'}`), 2000);
}
// Every music box with a roll in earshot plays it (each game plays its own; they keep fairly close in step).
const BOX_REACH = 28;
const boxPlayers = new Map(); // "x,y,z" -> RollPlayer
let boxTimer = 0;
function tickMusicBoxes(dt) {
  const now = performance.now() / 1000;
  if ((boxTimer -= dt) <= 0) {
    boxTimer = 1;
    const seen = new Set();
    for (const [k, v] of frames.items) {
      if (typeof v !== 'string' || v[0] !== 'H') continue;
      const [x, y, z] = k.split(',').map(Number);
      if (Math.hypot(x + 0.5 - player.pos.x, y + 0.5 - player.pos.y, z + 0.5 - player.pos.z) > BOX_REACH + 4 || !isMusicBox(world.get(x, y, z))) continue;
      const s = holderOf(x, y, z), d = s && docGet(s.doc);
      if (!d || d.k !== 'r') continue;
      seen.add(k);
      if (boxPlayers.get(k)?.doc !== d) {
        boxPlayers.set(k, new RollPlayer(d, true));
        if (captions.on) captions.show(escapeHtml(`♪ A music box plays "${d.t || 'a tune'}"`), arrowTo(player.pos, player.yaw, x + 0.5, z + 0.5));
      }
    }
    for (const k of [...boxPlayers.keys()]) if (!seen.has(k)) boxPlayers.delete(k);
  }
  for (const [k, rp] of boxPlayers) {
    const [x, y, z] = k.split(',').map(Number);
    const g = hearGain(x + 0.5, y + 0.5, z + 0.5, BOX_REACH), pan = hearPan(x + 0.5, z + 0.5);
    rp.step(now, (inst, n) => tunes.play(inst, n, g * 0.8, pan));
  }
  if (rollPreview) { rollPreview.step(now, (inst, n) => tunes.play(inst, n, 0.8, 0)); if (rollPreview.done) rollPreview = null; }
}
const hearGain = (x, y, z, reach) => Math.max(0, Math.min(1, 1.15 - Math.hypot(x - player.pos.x, y - player.pos.y, z - player.pos.z) / reach));
const hearPan = (x, z) => {
  const dx = x - player.pos.x, dz = z - player.pos.z, d = Math.hypot(dx, dz) || 1;
  return ((dx * Math.cos(player.yaw) - dz * Math.sin(player.yaw)) / d) * 0.7;
};
// a music roll in your hand: use it to hear the tune (and again to stop it)
let rollPreview = null;
function previewRoll(held) {
  if (rollPreview) { rollPreview = null; toast(T`Stopped`, 900); return; }
  const d = docGet(held.doc);
  if (!d) { toast(T`Fetching the tune…`, 1200); return; }
  rollPreview = new RollPlayer(d, false);
  toast(escapeHtml(`♪ ${d.t || 'Untitled'}${d.a ? ` by ${d.a}` : ''} (${INSTRUMENT_NAMES[d.i]})`), 2500);
}

// ---- note blocks ----
// The block underneath picks the instrument.
function noteInstrument(x, y, z) {
  const id = world.get(x, y - 1, z), d = BLOCKS[id];
  if (!d || id === AIR) return 'harp';
  if (id === CLAY || id === BK.CLAY_BRICKS || id === E2_TERRACOTTA) return 'marimba';
  return { wood: 'bass', stone: 'drum', sand: 'drum', glass: 'chime', metal: 'bells', wool: 'flute', grass: 'harp', snow: 'chime' }[d.sound] ?? 'lute';
}
const NOTE_NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
const noteName = (n) => `${NOTE_NAMES[n % 12]}${3 + Math.floor(n / 12)}`;
const NOTE_BASE = 6; // a note block's lowest note: F♯3, two octaves up to F♯5
function playNoteBlock(x, y, z, share = true) {
  const id = world.get(x, y, z);
  if (!isNoteBlock(id)) return;
  if (world.get(x, y + 1, z) !== AIR && BLOCKS[world.get(x, y + 1, z)]?.solid) return; // (muffled)
  const inst = noteInstrument(x, y, z), n = id - NOTE_BLOCK + NOTE_BASE;
  heardNote(inst, n, x + 0.5, y + 0.5, z + 0.5);
  if (share && net.live && activeSlot === MP_SLOT) net.send({ t: 'tune', p: [x + 0.5, y + 0.5, z + 0.5], i: inst, n });
  notePuffs.push({ x: x + 0.5, y: y + 1.2, z: z + 0.5, n });
}
function heardNote(inst, n, x, y, z) {
  const g = hearGain(x, y, z, 40);
  if (g <= 0) return;
  tunes.play(inst, n, g, hearPan(x, z));
  if (captions.on) captions.show(`♪ ${INSTRUMENT_NAMES[inst] ?? 'Music'}`, arrowTo(player.pos, player.yaw, x, z));
}
function tuneNoteBlock(x, y, z, id) {
  const k = (id - NOTE_BLOCK + 1) % NOTE_PITCHES;
  world.setBlock(x, y, z, NOTE_BLOCK + k);
  playNoteBlock(x, y, z);
  toast(`♪ ${noteName(k + NOTE_BASE)} (${INSTRUMENT_NAMES[noteInstrument(x, y, z)]})`, 900);
}
const notesOn = new Set(); // note blocks with a signal on them (they play when it comes on)
function noteSignal(x, y, z) {
  const k = `${x},${y},${z}`, on = signalAt(x, y, z);
  if (on && !notesOn.has(k)) playNoteBlock(x, y, z);
  if (on) notesOn.add(k); else notesOn.delete(k);
}
function netTune(m) {
  if (!worldReady || activeSlot !== MP_SLOT || !Array.isArray(m.p) || !INSTRUMENT_NAMES[m.i]) return;
  heardNote(m.i, Math.max(0, Math.min(NOTE_SPAN - 1, m.n | 0)), m.p[0], m.p[1], m.p[2]);
}
// little notes that float up from a note block as it plays
const notePuffs = [];
const puffMat = new THREE.SpriteMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); g.font = 'bold 28px system-ui'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText('♪', 16, 27); const t = new THREE.CanvasTexture(c); return t; })(), transparent: true, depthWrite: false });
const puffs = [];
function tickNotePuffs(dt) {
  while (notePuffs.length) {
    const p = notePuffs.shift();
    const s = new THREE.Sprite(puffMat.clone());
    s.material.color.setHSL((p.n / 24) % 1, 0.8, 0.6);
    s.scale.set(0.4, 0.4, 1); s.position.set(p.x, p.y, p.z); s.userData.noShadow = true;
    scene.add(s); puffs.push({ s, life: 1.2 });
  }
  for (let i = puffs.length - 1; i >= 0; i--) {
    const p = puffs[i];
    p.life -= dt; p.s.position.y += dt * 0.8; p.s.material.opacity = Math.max(0, p.life / 1.2);
    if (p.life <= 0) { scene.remove(p.s); p.s.material.dispose(); puffs.splice(i, 1); }
  }
}

// ---- playing an instrument ----
// The keys on screen (and on the keyboard: three rows, low to high) play the notes of a scale over three octaves.
const PLAY_SCALES = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], mixolydian: [0, 2, 4, 5, 7, 9, 10] };
const PLAY_ROWS = [['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU'], ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ'], ['KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB', 'KeyN', 'KeyM']];
let playing = null; // { inst, rec: { start, notes } | null }
const playNoteOf = (deg) => Math.min(NOTE_SPAN - 1, 12 * Math.floor(deg / 7) + (PLAY_SCALES[$('play-scale').value] ?? PLAY_SCALES.major)[deg % 7]);
function openPlay(inst) {
  if (playing) { closePlay(); return; }
  playing = { inst, rec: null };
  controls.reset(); document.exitPointerLock?.();
  $('play-name').textContent = INSTRUMENT_NAMES[inst];
  $('play').classList.remove('hidden');
  $('play-save').classList.add('hidden');
  renderPlayKeys(); renderPlay();
}
function closePlay() {
  if (!playing) return;
  if (playing.rec?.notes.length && $('play-save').classList.contains('hidden')) { stopRecording(); return; } // (ask what to do with it first)
  playing = null;
  $('play').classList.add('hidden');
}
function renderPlayKeys() {
  const box = $('play-keys');
  box.textContent = '';
  PLAY_ROWS.forEach((row, r) => {
    const line = document.createElement('div'); line.className = 'play-row';
    row.forEach((code, i) => {
      const deg = (2 - r) * 7 + i, b = document.createElement('button');
      b.className = 'play-key'; b.dataset.deg = deg;
      b.innerHTML = `<b>${noteName(playNoteOf(deg)).replace(/\d$/, '')}</b><small>${code.slice(3)}</small>`;
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); playKey(deg); });
      line.append(b);
    });
    box.append(line);
  });
}
function renderPlay() {
  if (!playing) return;
  const rec = playing.rec, hasRoll = creative || inventory.count(BLANK_ROLL) > 0;
  const b = $('play-rec');
  b.textContent = rec ? T`■ Stop` : T`● Record`;
  b.disabled = !rec && !hasRoll;
  b.title = hasRoll ? '' : T`Carry a blank music roll to record`;
  $('play-status').textContent = rec ? (rec.notes.length ? T`Recording: ${rec.notes.length} note${rec.notes.length === 1 ? '' : 's'}` : T`Recording: play to start`) : hasRoll ? '' : T`Carry a blank music roll to record`;
}
function playKey(deg) {
  if (!playing) return;
  const n = playNoteOf(deg);
  tunes.play(playing.inst, n, 1, 0);
  if (net.live && activeSlot === MP_SLOT) net.send({ t: 'tune', p: [player.pos.x, player.pos.y + 1.5, player.pos.z], i: playing.inst, n });
  swingArm();
  const k = $('play-keys').querySelector(`[data-deg="${deg}"]`);
  if (k) { k.classList.add('down'); setTimeout(() => k.classList.remove('down'), 140); }
  const rec = playing.rec;
  if (rec) {
    const now = performance.now();
    if (rec.start === null) rec.start = now;
    const t = Math.round((now - rec.start) / 10);
    if (t > MAX_TIME || rec.notes.length >= MAX_NOTES) { stopRecording(); toast(T`That's as long as a roll can hold`, 2000); return; }
    rec.notes.push([t, n]);
    renderPlay();
  }
}
function stopRecording() {
  const rec = playing?.rec;
  if (!rec) return;
  if (!rec.notes.length) { playing.rec = null; renderPlay(); return; }
  $('play-save').classList.remove('hidden');
  $('play-title').value = '';
  setTimeout(() => $('play-title').focus(), 0);
  renderPlay();
}
function keepRecording() {
  const rec = playing?.rec;
  if (!rec?.notes.length) return;
  if (!creative && inventory.count(BLANK_ROLL) < 1) { toast(T`You need a blank music roll to keep it`, 2000); return; }
  const h = docPut({ k: 'r', t: $('play-title').value.trim() || 'Untitled', a: myName(), i: playing.inst, n: rec.notes });
  if (!h) return;
  if (!creative) inventory.remove(BLANK_ROLL, 1);
  inventory.addItem({ id: MUSIC_ROLL, count: 1, doc: h });
  achieve('composer');
  toast(escapeHtml(T`Your tune is on a music roll: "${docs.get(h).t}"`), 2200);
  playing.rec = null;
  $('play-save').classList.add('hidden');
  renderPlay();
}
$('play-rec').addEventListener('click', () => {
  if (!playing) return;
  if (playing.rec) stopRecording();
  else if (creative || inventory.count(BLANK_ROLL) > 0) { playing.rec = { start: null, notes: [] }; $('play-save').classList.add('hidden'); renderPlay(); }
});
$('play-keep').addEventListener('click', keepRecording);
$('play-discard').addEventListener('click', () => { if (playing) { playing.rec = null; $('play-save').classList.add('hidden'); renderPlay(); } });
$('play-close').addEventListener('click', () => { if (playing) { playing.rec = null; closePlay(); } });
$('play-scale').addEventListener('change', () => { renderPlayKeys(); $('play-scale').blur(); });
$('play-title').addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') keepRecording(); });
// while playing, the letter keys are the instrument's (and Escape puts it down)
window.addEventListener('keydown', (e) => {
  if (!playing || e.target?.tagName === 'INPUT' || e.target?.tagName === 'SELECT' || e.target?.tagName === 'TEXTAREA') return;
  if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); playing.rec = null; closePlay(); return; }
  for (let r = 0; r < 3; r++) {
    const i = PLAY_ROWS[r].indexOf(e.code);
    if (i < 0) continue;
    e.preventDefault(); e.stopPropagation();
    if (!e.repeat) playKey((2 - r) * 7 + i);
    return;
  }
}, true);

// ---------- (E3) banners and flags ----------
// A banner is made white; at a loom you dye it, add patterns (a dye each), name it, or copy another banner's design
// onto it. Set down, it stands on the ground, hangs on a wall, or flies from the top of a flagpole. What's on a placed
// banner is kept with the item frames ('B' + design), so it's saved and shared like them; frames.js draws the cloth.
const COLOUR_NAMES = COLORS.map((c) => c.name);
const bannerPat = (s) => cleanPat(s?.pat) ?? '0';
function bannerIcon(pat) {
  const cache = (bannerIcon.cache ??= new Map());
  let url = cache.get(pat);
  if (!url) {
    const c = document.createElement('canvas'); c.width = c.height = 32;
    const g = c.getContext('2d');
    g.fillStyle = '#7a4e2a'; g.fillRect(14, 0, 4, 32); g.fillRect(4, 1, 24, 3);
    g.save(); g.translate(6, 4); drawBanner(g, pat, 20, 26, COLORS.map((k) => k.rgb)); g.restore();
    url = c.toDataURL();
    if (cache.size > 200) cache.clear();
    cache.set(pat, url);
  }
  return url;
}
const facingToward = (x, z) => {
  const dx = player.pos.x - (x + 0.5), dz = player.pos.z - (z + 0.5);
  return Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? 3 : 1) : (dz > 0 ? 0 : 2);
};
// Set a banner down where you're looking: on top of a flagpole (a flag), on the side of a block, or on the ground.
function placeBanner(held) {
  if (!target) return;
  const pat = bannerPat(held);
  const { x: tx, y: ty, z: tz, id: tid, nx, ny, nz } = target;
  let x = tx + nx, y = ty + ny, z = tz + nz, id;
  if (tid === FLAGPOLE) {
    let top = ty;
    while (world.get(tx, top + 1, tz) === FLAGPOLE) top++;
    x = tx; y = top + 1; z = tz;
    id = FLAG + facingToward(x, z);
  } else if (ny === 1 && BLOCKS[tid].solid) id = BANNER_STAND + facingToward(x, z);
  else if (ny === 0 && BLOCKS[tid].solid) id = BANNER_WALL + FACING_DIRS.findIndex(([dx, dz]) => dx === nx && dz === nz);
  else { toast(T`Set a banner on the ground, on the side of a block, or on top of a flagpole`, 2500); return; }
  if (!world.inBounds(x, y, z) || world.get(x, y, z) !== AIR || player.overlapsBlock(x, y, z)) { toast(T`There's no room for it there`, 1500); return; }
  world.setBlock(x, y, z, id);
  frames.set(x, y, z, 'B' + pat);
  inventory.consumeHeld();
  sound.place('wool');
  if (id >= FLAG && parsePat(pat).layers.length) achieve('herald');
}
// (broken: it comes back as a banner with the same design)
function bannerBroken(x, y, z) {
  const v = frames.remove(x, y, z), pat = typeof v === 'string' && v[0] === 'B' ? cleanPat(v.slice(1)) : null;
  inventory.addItem({ id: BANNER, count: 1, ...(pat && pat !== '0' ? { pat } : {}) });
}
// The banners on the world map: those with a name.
function namedBanners() {
  const out = [];
  for (const [k, v] of frames.items) {
    if (typeof v !== 'string' || v[0] !== 'B' || !v.includes('|')) continue;
    const { base, name } = parsePat(v.slice(1));
    if (!name) continue;
    const [x, , z] = k.split(',').map(Number);
    out.push({ x, z, name, rgb: COLORS[base].rgb });
    if (out.length >= 200) break;
  }
  return out;
}

// ---- the loom ----
let loomStack = null, loomColour = 2;
function openLoom(held) {
  if (held?.id !== BANNER) { openClothesLoom(held); return; } // (F7) without a banner: clothes
  loomStack = held;
  $('loom-banner').classList.remove('hidden'); $('loom-clothes').classList.add('hidden');
  paused = true; controls.reset(); document.exitPointerLock?.();
  $('loom').classList.remove('hidden');
  $('loom-name').value = parsePat(bannerPat(held)).name;
  renderLoom();
}
function closeLoom() {
  if (!loomStack) return;
  loomStack = null; loomCloth = null;
  $('loom').classList.add('hidden');
  $('loom-name').blur();
  paused = false;
}
const loomHas = (c) => creative || inventory.count(DYE + c) > 0;
function loomSet(pat) {
  if (!loomStack || loomStack === LOOM_CLOTHES || inventory.slots.indexOf(loomStack) < 0) { closeLoom(); return; }
  if (pat === '0') delete loomStack.pat; else loomStack.pat = pat;
  inventory.onChange();
  renderLoom();
}
function loomSpend(c) {
  if (!loomHas(c)) { toast(T`You need ${COLOUR_NAMES[c].toLowerCase()} dye for that`, 1800); return false; }
  if (!creative) inventory.remove(DYE + c, 1);
  sound.place('wool');
  return true;
}
function renderLoom() {
  if (!loomStack) return;
  if (loomStack === LOOM_CLOTHES) { renderClothesLoom(); return; }
  const pat = bannerPat(loomStack), { base, layers, name } = parsePat(pat), rgb = COLORS.map((k) => k.rgb);
  const pv = $('loom-preview'), g = pv.getContext('2d');
  g.clearRect(0, 0, pv.width, pv.height);
  drawBanner(g, pat, pv.width, pv.height, rgb);
  const sw = $('loom-colours');
  sw.textContent = '';
  COLORS.forEach((c, i) => {
    const b = document.createElement('button');
    b.className = 'loom-swatch' + (i === loomColour ? ' on' : '') + (loomHas(i) ? '' : ' none');
    b.style.background = `rgb(${c.rgb.join(',')})`;
    b.title = b.ariaLabel = `${c.name}${loomHas(i) ? '' : T` (no dye)`}`;
    b.addEventListener('click', () => { loomColour = i; renderLoom(); });
    sw.append(b);
  });
  const box = $('loom-patterns');
  box.textContent = '';
  for (const [l, p] of Object.entries(PATTERNS)) {
    const b = document.createElement('button');
    b.className = 'loom-pattern'; b.title = b.ariaLabel = p.name;
    const c = document.createElement('canvas'); c.width = 20; c.height = 40;
    drawBanner(c.getContext('2d'), `${base === loomColour ? (loomColour ? 0 : 1) : base}${l}${loomColour}`, 20, 40, rgb);
    b.append(c);
    b.disabled = layers.length >= MAX_LAYERS || !loomHas(loomColour);
    b.addEventListener('click', () => { if (loomSpend(loomColour)) loomSet(makePat(base, [...layers, [l, loomColour]], name)); });
    box.append(b);
  }
  const have = creative ? 'creative: no dye needed' : `${inventory.count(DYE + loomColour)} ${COLOUR_NAMES[loomColour].toLowerCase()} dye`;
  $('loom-cost').textContent = T`(${layers.length} of ${MAX_LAYERS}; one dye each: ${have})`;
  $('loom-undo').disabled = !layers.length;
  $('loom-base').disabled = !loomHas(loomColour) || base === loomColour;
  $('loom-base').textContent = T`Dye it ${COLOUR_NAMES[loomColour].toLowerCase()}`;
  $('loom-about').textContent = describePat(pat, COLOUR_NAMES);
  // copy another banner's design onto this one
  const copy = $('loom-copy');
  copy.textContent = '';
  const seen = new Set([pat]);
  for (const s of inventory.slots) {
    if (s?.id !== BANNER || s === loomStack || !s.pat || seen.has(s.pat)) continue;
    seen.add(s.pat);
    const b = document.createElement('button');
    b.className = 'btn small loom-copy';
    const img = document.createElement('img'); img.src = bannerIcon(s.pat); img.alt = '';
    b.append(img, document.createTextNode(T` Copy ${describePat(s.pat, COLOUR_NAMES)}`));
    b.addEventListener('click', () => { loomSet(s.pat); $('loom-name').value = parsePat(s.pat).name; sound.place('wool'); });
    copy.append(b);
  }
}
$('btn-close-loom').addEventListener('click', closeLoom);
$('loom').addEventListener('click', (e) => { if (e.target.id === 'loom') closeLoom(); });
$('loom-undo').addEventListener('click', () => { const { base, layers, name } = parsePat(bannerPat(loomStack)); loomSet(makePat(base, layers.slice(0, -1), name)); });
$('loom-base').addEventListener('click', () => { const { layers, name } = parsePat(bannerPat(loomStack)); if (loomSpend(loomColour)) loomSet(makePat(loomColour, layers, name)); });
$('loom-name').addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape' || e.key === 'Enter') closeLoom(); });
$('loom-name').addEventListener('input', () => { if (!loomStack) return; const { base, layers } = parsePat(bannerPat(loomStack)); loomSet(makePat(base, layers, $('loom-name').value)); });


// ---------- (E4) waygates ----------
// A waygate is set down like a block, facing you, with an empty stone ring over it. Set a portal key into it and it's
// attuned: give it a name, and from then on it sends you to any other attuned gate. You only know how to make a key,
// and to work a gate, once you've followed "The Old Ways": three waystone shards, at two old ruins or wrecks and an old
// dungeon, brought back to a gate. Each gate is kept with the item frames ('W' + facing + attuned + '|' + name), so
// it's saved and shared like them; frames.js draws the ring. (R2) The third character is 0 for an empty ring, 1 for
// attuned, 2 for a threshold (a second key set into an attuned gate: it opens on the Hush too) and 3 for a threshold
// that was never made by anyone (the Landing's, and each threshold's twin in the Hush: breaking those gives no keys).
const GATE_RE = /^W[0-3][0-3](?:\|[^|<>]{1,20})?$/;
const isThreshold = (v) => v?.[2] === '2' || v?.[2] === '3';
function cleanGate(v) { return typeof v === 'string' && GATE_RE.test(v) && (v[2] === '0') === !v.includes('|') ? v : null; }
let oldWays = null; // { step: 0..4, spots: [ruin or wreck, ruin or wreck, dungeon] }
const knowsOldWays = () => creative || oldWays?.step === 4;
const gateOf = (x, y, z) => { const v = frames.get(x, y, z); return typeof v === 'string' && v[0] === 'W' ? v : null; };
const gateName = (v) => v.split('|')[1] ?? '';
function placeGate() {
  if (!target) return;
  const x = target.x + target.nx, y = target.y + target.ny, z = target.z + target.nz;
  if (!world.inBounds(x, y, z) || world.get(x, y, z) !== AIR || player.overlapsBlock(x, y, z)) { toast(T`There's no room for it there`, 1500); return; }
  world.setBlock(x, y, z, WAYGATE);
  frames.set(x, y, z, `W${facingToward(x, z)}0`);
  inventory.consumeHeld();
  sound.place('stone');
}
// (broken: an attuned gate gives its key back, as well as itself)
function gateBroken(x, y, z) {
  const v = frames.remove(x, y, z);
  if (v && (v[2] === '1' || v[2] === '2')) inventory.add(PORTAL_KEY, v[2] === '2' ? 2 : 1);
}
// every attuned gate: [{ x, y, z, name, f, th (a threshold) }]
function gateList() {
  const out = [];
  for (const [k, v] of frames.items) {
    if (typeof v !== 'string' || v[0] !== 'W' || v[2] === '0') continue;
    const [x, y, z] = k.split(',').map(Number);
    out.push({ x, y, z, name: gateName(v), f: +v[1], th: isThreshold(v) });
    if (out.length >= 200) break;
  }
  return out;
}
function startOldWays() {
  if (oldWays) return;
  oldWays = { step: 0, spots: oldWaysSpots(world.generator, Math.floor(player.pos.x), Math.floor(player.pos.z)) };
  sound.pop();
  toast(T`The gate is dead stone. Cut around its ring are words in an old hand: "Three shards of the first stones, brought home, will wake the way." (It's in your quest log, J, and on your map)`, 7000);
  tickOldWays();
}
function oldWaysShard(at) {
  inventory.add(WAYSTONE_SHARD, 1);
  sound.ding(0.6);
  const n = oldWays.step;
  oldWays.step++;
  toast(T`${at} you find a waystone shard, still faintly warm (${n + 1} of 3).${oldWays.step < 3 ? ` ${oldWaysStep(oldWays)[0]}${oldWaysStep(oldWays)[1] ? T` (it's on your map)` : ''}.` : T` Bring them to a waygate.`}`, 5000);
}
function tickOldWays() {
  if (!oldWays || oldWays.step > 2) return;
  const s = oldWays.spots[oldWays.step];
  if (!s) { oldWaysShard(T`Half buried under the gate's own plinth,`); return; }
  if (Math.hypot(s.x + 0.5 - player.pos.x, s.z + 0.5 - player.pos.z) > 6 || Math.abs(s.y - player.pos.y) > (s.place === 'dungeon' ? 6 : 12)) return;
  oldWaysShard(s.place === 'wreck' ? T`Wedged among the ship's timbers` : s.place === 'dungeon' ? T`Set into the shrine's old stones` : T`Among the fallen stones`);
}
function finishOldWays() {
  inventory.remove(WAYSTONE_SHARD, 3);
  oldWays.step = 4;
  sound.ding(0.9);
  achieve('oldways');
  toast(T`The three shards fit together in the ring, and the carvings light up one by one. You understand them now: how a portal key is made (it's in your crafting list), and how to set one into a gate.`, 7000);
  saveGame();
}
function oldWaysCard(el) {
  if (!oldWays || oldWays.step > 3) return;
  const [what, at] = oldWaysStep(oldWays);
  const c = document.createElement('div');
  c.className = 'qs-card';
  c.innerHTML = '<div class="qs-head"><span class="qicon">◎</span><b></b></div><div class="qs-from"></div><div class="qs-prog"></div><div class="qs-way"></div>';
  c.querySelector('b').textContent = T`The Old Ways (step ${oldWays.step + 1} of 4)`;
  c.querySelector('.qs-from').textContent = T`Carved around a waygate · reward: the portal key, and gates that work`;
  c.querySelector('.qs-prog').textContent = what + (oldWays.step === 3 ? T` (you have ${inventory.count(WAYSTONE_SHARD)})` : '');
  const d = at ? Math.hypot(at[0] - player.pos.x, at[1] - player.pos.z) : 0;
  c.querySelector('.qs-way').textContent = !at ? '' : d < 24 ? T`It's right here` : T`${Math.round(d)} blocks ${wayTo(player.pos.x, player.pos.z, at[0], at[1])}`;
  el.appendChild(c);
}
// Tapping a gate: start or finish the quest, attune it with a key, or (attuned, and knowing how) open the list of
// places it can send you.
let gateAt = null;
function useGate(x, y, z, held) {
  let v = gateOf(x, y, z);
  if (!v) { v = `W${facingToward(x, z)}0`; frames.set(x, y, z, v); } // (a gate from before: give it a facing)
  if (!knowsOldWays()) {
    if (oldWays?.step === 3) {
      if (inventory.count(WAYSTONE_SHARD) >= 3) finishOldWays();
      else toast(T`The ring wants three waystone shards: you have ${inventory.count(WAYSTONE_SHARD)}`, 2500);
    } else if (oldWays) toast(T`The gate is cold. ${oldWaysStep(oldWays)[0]}`, 3000);
    else startOldWays();
    return;
  }
  if (v[2] === '0') {
    if (held?.id !== PORTAL_KEY) { toast(T`The ring is empty: set a portal key into it to attune it`, 2500); return; }
    inventory.consumeHeld();
    let n = gateList().length + 1;
    while (gateList().some((g) => g.name === `Waygate ${n}`)) n++;
    frames.set(x, y, z, `W${v[1]}1|Waygate ${n}`);
    sound.ding(0.8);
    toast(T`The key sinks into the stone, and the ring fills with a slow violet light`, 3000);
  }
  openGatePanel(x, y, z);
}
function openGatePanel(x, y, z) {
  gateAt = { x, y, z };
  const v = gateOf(x, y, z);
  $('gate-name').value = gateName(v);
  $('gates-head').textContent = isThreshold(v) ? T`Threshold` : T`Waygate`;
  renderGatePanel();
  $('gates').classList.remove('hidden');
  paused = true; controls.reset(); document.exitPointerLock?.();
}
function closeGatePanel() {
  if (gateAt) {
    const v = gateOf(gateAt.x, gateAt.y, gateAt.z), name = $('gate-name').value.replace(/[\u0000-\u001f\u007f|<>]/g, '').trim().slice(0, 20);
    if (v && v[2] !== '0' && name && name !== gateName(v)) frames.set(gateAt.x, gateAt.y, gateAt.z, `W${v[1]}${v[2]}|${name}`);
  }
  gateAt = null;
  $('gates').classList.add('hidden');
  $('gate-name').blur();
  paused = false;
}
function renderGatePanel() {
  const list = $('gate-list');
  list.innerHTML = '';
  const v = gateOf(gateAt.x, gateAt.y, gateAt.z), hush = inHush(gateAt.x);
  // (R2) an attuned gate in the world can be made a threshold, with a second key
  $('btn-gate-other').classList.toggle('hidden', !(v?.[2] === '1' && !hush));
  if (isThreshold(v)) {
    const row = document.createElement('div');
    row.className = 'gate-row threshold';
    row.innerHTML = '<span class="gate-ring">◎</span><b></b><small></small>';
    row.querySelector('b').textContent = hush ? T`The world` : T`The Hush`;
    row.querySelector('small').textContent = hush ? (isLandingGate(gateAt) ? T`back the way you came` : T`the threshold nearest the world below`) : T`through the other door`;
    const b = document.createElement('button');
    b.className = 'btn small'; b.textContent = T`Step through`;
    b.addEventListener('click', () => crossThreshold());
    row.appendChild(b);
    list.appendChild(row);
  }
  const here = gateAt, others = gateList().filter((g) => !(g.x === here.x && g.y === here.y && g.z === here.z) && inHush(g.x) === inHush(here.x)) // ((R1) gates in the same realm)
    .map((g) => ({ ...g, d: Math.hypot(g.x - here.x, g.z - here.z) })).sort((a, b) => a.d - b.d);
  if (!others.length && !isThreshold(v)) { list.innerHTML = T`<p class="hint">No other gate is attuned yet. Build another waygate somewhere else and set a key into it.</p>`; return; }
  for (const g of others) {
    const row = document.createElement('div');
    row.className = 'gate-row';
    row.innerHTML = '<span class="gate-ring">◎</span><b></b><small></small>';
    row.querySelector('b').textContent = g.name;
    row.querySelector('small').textContent = T`${Math.round(g.d)} blocks ${wayTo(here.x, here.z, g.x, g.z)}`;
    const b = document.createElement('button');
    b.className = 'btn small'; b.textContent = T`Step through`;
    b.addEventListener('click', () => travelGate(g));
    row.appendChild(b);
    list.appendChild(row);
  }
}
// Off you go: a flash of violet, and you're standing in the other ring (once that part of the world has loaded,
// it's checked: if the gate's gone, or blocked, you're set down on the ground beside it).
let gateArrive = null;
async function travelGate(g) {
  closeGatePanel();
  if (ridingMob) dismount();
  if (riding) getOutOfCart();
  if (boarded) leaveVehicle();
  sound.ding(1.2);
  $('sleep').classList.add('show', 'gate-flash');
  await new Promise((r) => setTimeout(r, 700));
  player.spawn(g.x + 0.5, g.y + 1.02, g.z + 0.5);
  player.vel.set(0, 0, 0); fallTop = null;
  const [fx, fz] = FACING_DIRS[g.f] ?? [0, 1];
  player.yaw = Math.atan2(-fx, -fz); player.pitch = 0;
  gateArrive = { ...g, t: 20 };
  await new Promise((r) => setTimeout(r, 500));
  $('sleep').classList.remove('show', 'gate-flash');
  achieve('waygate');
  toast(T`You step out at ${g.name}`, 2000);
}
function tickGateArrive(dt) {
  const a = gateArrive;
  if (!a || !world.chunkAt(a.x, a.z, a.y) || editsWaiting(a.x, a.y, a.z)) { if (a && (a.t -= dt) < 0) gateArrive = null; return; }
  gateArrive = null;
  if (world.get(a.x, a.y, a.z) === WAYGATE && !world.isSolid(a.x, a.y + 1, a.z) && !world.isSolid(a.x, a.y + 2, a.z)) return;
  const gy = groundAt(a.x + 2, a.z) ?? a.y;
  player.spawn(a.x + 2.5, gy + 1.02, a.z + 0.5);
  player.vel.set(0, 0, 0); fallTop = null;
  toast(T`The far gate is gone, or blocked: you're set down beside where it was`, 3000);
}
$('btn-close-gates').addEventListener('click', closeGatePanel);
$('gates').addEventListener('click', (e) => { if (e.target.id === 'gates') closeGatePanel(); });
$('gate-name').addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape' || e.key === 'Enter') closeGatePanel(); });

// ---------- (E5) combat depth ----------
// Dodge: a quick hop the way you're walking (or back), untouchable for a moment. Parry: swing at a creature (with a
// sword, spear or axe, facing it) just before its blow lands, and it's turned aside and the creature left reeling.
// Spears jab from further off, or are thrown (hold to draw back); a crossbow is wound once and shoots when you like.
const DODGE_SECS = 0.4, DODGE_COOLDOWN = 1000, DODGE_PUSH = 15;
const PARRY_MS = 320, PARRY_DAZE = 1.8;
const SPEAR_DRAW = 0.8, SPEAR_REACH = 2, BOLT_DAMAGE = 11, WIND_SECS = 1.25;
let dodgeUntil = 0, dodgeReady = 0, parryAt = 0;
let spearCharge = 0, windCharge = 0, crossWait = false, dodgeShown = 0;
const dodging = () => performance.now() < dodgeUntil;
function dodge() {
  const now = performance.now();
  if (paused || dead || photoMode || player.flying || riding || ridingMob || boarded || zipping || player.gliding || now < dodgeReady) return false;
  if (!player.onGround && !player.inWater) return false;
  let mx = controls.moveX, mz = controls.moveZ;
  if (Math.hypot(mx, mz) < 0.2) { mx = 0; mz = -1; } // (standing still: hop back)
  const fx = -Math.sin(player.yaw), fz = -Math.cos(player.yaw), rx = Math.cos(player.yaw), rz = -Math.sin(player.yaw);
  let wx = fx * mz + rx * mx, wz = fz * mz + rz * mx;
  const l = Math.hypot(wx, wz) || 1; wx /= l; wz /= l;
  const push = DODGE_PUSH * (player.inWater ? 0.5 : 1);
  player.kx = wx * push; player.kz = wz * push;
  if (player.onGround) player.vel.y = Math.max(player.vel.y, 3);
  dodgeUntil = now + DODGE_SECS * 1000; dodgeReady = now + DODGE_COOLDOWN;
  hunger = Math.max(0, hunger - 0.05);
  sound.swish();
  return true;
}
// Was a creature's blow (from `from`) parried? A swing at a creature only just now, with a weapon, facing the blow.
function parried(from) {
  if (performance.now() - parryAt > PARRY_MS || !from) return false;
  if (!['sword', 'spear', 'axe'].includes(ITEMS[inventory.heldId()]?.tool?.type)) return false;
  const look = player.lookDir(), dx = from.x - player.pos.x, dz = from.z - player.pos.z;
  return (dx * look.x + dz * look.z) / ((Math.hypot(dx, dz) || 1) * (Math.hypot(look.x, look.z) || 1)) > 0.35;
}
// The touch button to dodge shows while a creature is hunting you close by (outside creative).
function tickDodgeButton(dt) {
  if ((dodgeShown -= dt) > 0) return;
  dodgeShown = 0.3;
  const near = !creative && !dead && mobs.mobs.some((m) => m.spec.hostile && !m.dying && m.hunting && m.pos.distanceToSquared(player.pos) < 256);
  $('btn-dodge').classList.toggle('hidden', !near);
}

// Holding with a spear draws it back (let go to throw; a short press just jabs); holding with a crossbow winds it.
// true while one of them is in hand (so nothing else happens with a held press).
function updateSpearAndCrossbow(dt) {
  const held = inventory.held(), id = held?.id ?? 0;
  const show = (k) => { $('charge').style.setProperty('--charge', String(k)); $('charge').classList.toggle('show', k > 0); };
  if (isSpear(id)) {
    if (controls.breaking) spearCharge = Math.min(SPEAR_DRAW, spearCharge + dt);
    else if (spearCharge > 0) {
      if (spearCharge >= 0.2) throwSpear(spearCharge / SPEAR_DRAW);
      else if (targetMob) hitMob();
      spearCharge = 0;
    }
    show(spearCharge >= 0.2 ? spearCharge / SPEAR_DRAW : 0);
    return true;
  }
  if (id === CROSSBOW) {
    if (!controls.breaking) { crossWait = false; windCharge = 0; } else if (held.loaded) { if (!crossWait) { fireCrossbow(); crossWait = true; } } else if (!crossWait) {
      windCharge += dt * (1 + skillPerk('ranged', 'draw'));
      if (windCharge >= WIND_SECS) { windCharge = 0; crossWait = true; loadCrossbow(held); }
    }
    show(windCharge / WIND_SECS);
    return true;
  }
  if (spearCharge || windCharge) { spearCharge = windCharge = 0; show(0); }
  return false;
}
function throwSpear(power) {
  const s = inventory.held();
  if (!s || !isSpear(s.id)) return;
  swingArm();
  const item = { ...s, count: 1 };
  if (!creative && settings.wear && !(hasEnch(s, 'sturdy') && Math.random() < 0.5)) item.wear = (item.wear ?? 0) + 1;
  if (item.wear >= maxWear(item.id)) { toast(T`Your ${itemName(s.id).toLowerCase()} broke as you threw it!`, 1800); item.broken = true; }
  if (!creative) { inventory.slots[inventory.selected] = null; inventory.refill(s.id); inventory.onChange(); }
  if (item.broken) { sound.breakBlock('stone'); return; }
  arrows.throwSpear(player.eye, player.lookDir(), power, item, item.id === IRON_SPEAR);
  parryAt = 0;
}
const spearThrowDamage = (a) => Math.round((ITEMS[a.spear.id]?.throwDmg ?? 6) * (0.45 + 0.55 * a.power)) + (hasEnch(a.spear, 'keen') ? 3 : 0);
// A thrown spear that hit something, or lay too long, drops where it is (shared in multiplayer: it's yours).
function dropSpear(a) {
  if (creative) return; // (in creative you kept it)
  net.capture++;
  try { loose.spawn({ ...a.spear, count: 1 }, { x: a.pos.x, y: a.pos.y, z: a.pos.z }, { x: 0, y: 1.5, z: 0 }, 0.2); } finally { net.capture--; }
}
// Winding takes an arrow (a silver one first); the crossbow stays loaded (even put away) until you shoot.
function loadCrossbow(s) {
  const silver = inventory.count(SILVER_ARROW) > 0;
  if (!silver && inventory.count(ARROW) <= 0) { toast(T`You need arrows`); return; }
  if (!(Math.random() < skillPerk('ranged', 'saveArrow'))) inventory.remove(silver ? SILVER_ARROW : ARROW, 1); // (Fletcher)
  s.loaded = silver ? 2 : 1;
  inventory.onChange();
  sound.click();
  toast(silver ? T`Loaded with a silver arrow` : T`Loaded`, 800);
}
function fireCrossbow() {
  const s = inventory.held();
  if (!s?.loaded) return;
  const silver = s.loaded === 2;
  delete s.loaded;
  arrows.shootBolt(player.eye, player.lookDir(), silver);
  wearOutHeld(1);
  inventory.onChange();
}

// ---------- v29 B: music ----------
// What the music should sound like here and now (see music.js).
let moodTimer = 0, moodNow = 'day';
function musicMood(dt) {
  if ((moodTimer -= dt) > 0) return moodNow;
  moodTimer = 1.5;
  const e = player.eye, x = Math.floor(e.x), y = Math.floor(e.y), z = Math.floor(e.z);
  const v = world.generator.nearestVillage(x, z, 1);
  const nearVillage = v && Math.hypot(v.x - e.x, v.z - e.z) < 56;
  moodNow = inHush(e.x) ? 'night' // ((R3) slow and sparse)
    : player.eyeInWater ? 'water'
    : !(world.skyAt(x, y, z) > 0) && y < SEA_LEVEL + 2 ? 'cave'
    : nearVillage && festivalToday() ? 'festival'
    : nearVillage && !sky.isNight ? 'village'
    : sky.isNight ? 'night'
    : seasonOf(day) === 3 ? 'winter' : 'day';
  return moodNow;
}

// ---------- v29 A: the guidebook ----------
// Chapters of goals (see guidebook.js), ticked off as you reach them, each with a reward to claim.
let guideDone = new Set(), guideClaimed = new Set(), gbChapter = 0;
const GOAL_IDS = new Set(GOALS.map((g) => g.id));
const GOAL_TESTS = {
  seaChart: () => places.filter((p) => p.kind === 'isle').length >= 5, // (next Ca)
  armour: () => armourShare() > 0,
  lairKnown: () => places.some((p) => p.kind === 'lair') || !!tale || !!finale || quests.some((q) => q.kind === 'lair'),
  lairBeaten: () => !!finale || FINALE_RELICS.some((id) => inventory.count(id) > 0),
  relics: () => (finale?.step ?? 0) >= 1 || FINALE_RELICS.every((id) => inventory.count(id) > 0),
  starfall: () => (finale?.step ?? 0) >= 3,
  risen: () => Object.values(risen).some((r) => r.level >= 2) || (finale?.level ?? 0) >= 2,
};
function goalMet(g) {
  const c = g.check;
  if (c.has != null) return [].concat(c.has).some((id) => inventory.count(id) > 0);
  if (c.count) return inventory.count(c.count[0]) >= c.count[1];
  if (c.ach) return achieved.has(c.ach);
  if (c.fn) return !!GOAL_TESTS[c.fn]?.();
  return false;
}
function tickGuidebook() {
  let fresh = null;
  GUIDE.forEach((ch, i) => {
    if (!chapterOpen(i, guideDone)) return;
    for (const g of ch.goals) if (!guideDone.has(g.id) && goalMet(g)) { guideDone.add(g.id); fresh = g; }
  });
  if (fresh) {
    toast(T`📖 ${fresh.name}: done! ${fresh.reward ? T`Claim your reward in the guidebook` : ''}`, 2600);
    sound.ding?.(0.8);
    if (!$('guidebook').classList.contains('hidden')) renderGuidebook();
  }
  $('btn-guidebook').classList.toggle('claim', unclaimed().length > 0);
}
const unclaimed = () => GOALS.filter((g) => g.reward && guideDone.has(g.id) && !guideClaimed.has(g.id));
function claimGoal(g) {
  if (!guideDone.has(g.id) || guideClaimed.has(g.id) || !g.reward) return;
  if (inventory.room(g.reward[0]) < g.reward[1]) { toast(T`Make room in your backpack first`, 1500); return; }
  guideClaimed.add(g.id);
  inventory.add(g.reward[0], g.reward[1]);
  sound.pop();
  $('btn-guidebook').classList.toggle('claim', unclaimed().length > 0);
  renderGuidebook();
}
// ---------- v49: skills ----------
// Doing things trains the skill for them (see skills.js): each level helps a little, and some unlock a perk.
// Levels go with the world's save, like the backpack. No experience in creative.
const TEND_REACH = 24; // blocks: stations and machines this near you work with your skill (and train it)
function skillPerk(id, key) { return perk(id, key, skills[id]?.level ?? 1); }
function skillsChanged() {
  skillReach = skillPerk('building', 'reach');
  REACH = BASE_REACH + skillReach;
  skillHunger = hungerSaving(Object.fromEntries(SKILLS.map((k) => [k.id, skills[k.id].level])));
  if (!$('skills').classList.contains('hidden')) renderSkills();
}
let skillPopTimer = 0;
const pct = (f) => `${+(f * 100).toFixed(1)}%`; // (0.015 -> "1.5%")
function train(id, xp) {
  if (creative || dead || !(xp > 0) || !skills[id]) return;
  const st = skills[id], k = SKILL[id];
  const reached = gain(st, xp);
  // a little bar over the hotbar shows what you're getting better at
  const pop = $('skill-pop');
  const frac = st.level >= MAX_LEVEL ? 1 : st.xp / xpToNext(st.level);
  pop.innerHTML = `<span>${k.icon} ${k.name} ${st.level}</span><i style="--f:${frac.toFixed(3)}"></i>`;
  if (!paused) pop.classList.add('show');
  clearTimeout(skillPopTimer);
  skillPopTimer = setTimeout(() => pop.classList.remove('show'), 2200);
  if (!reached.length) return;
  for (const lv of reached) {
    const p = k.perks.find((x) => x.lv === lv);
    const el = $('ach-toast');
    el.innerHTML = T`<span class="icon">${k.icon}</span><span><small>${k.name} level ${lv}</small><b>${p ? `${p.name}: ${p.text}` : `+${pct(k.every.per)} ${k.every.text}`}</b></span>`;
    el.classList.add('show');
    clearTimeout(achToastTimer);
    achToastTimer = setTimeout(() => el.classList.remove('show'), 3500);
  }
  sound.levelUp?.() ?? sound.pop();
  skillsChanged();
}
// How much faster you break a block with your Mining or Woodcutting.
function digSkill(def) {
  if (def?.tool === 'axe') return 1 + skillPerk('wood', 'chopSpeed');
  if (def?.tool === 'pick' || def?.tool === 'shovel') return 1 + skillPerk('mining', 'digSpeed');
  return 1;
}
// What counts as ore for Mining: the smeltable ores, and coal, saltpetre and the rest named "... Ore".
let SKILL_ORES = null;
const isSkillOre = (id) => (SKILL_ORES ??= new Set([...ORES.map((o) => o.id), ...Object.keys(BLOCKS).map(Number).filter((k) => / Ore$/.test(BLOCKS[k]?.name ?? ''))])).has(id);
// A block you broke: train the skill it took, and maybe get more for it. Returns the drops.
function skillDrops(id, def, drops, felled) {
  if (!drops.length) return drops;
  if (id === WHEAT_3 || def.crop?.ripe) {
    train('farming', 2);
    if (Math.random() < skillPerk('farming', 'extraCrop') + skillPerk('farming', 'bumper')) {
      const crop = drops.find(([d]) => FINE_CROPS[d] || Object.values(FINE_CROPS).includes(d)) ?? drops[0];
      drops = [...drops, [crop[0], 1]];
    }
    return drops;
  }
  if (!(def.hardness > 0)) return drops;
  if (def.tool === 'axe') {
    const logs = id === LOG ? 1 + felled : 0;
    train('wood', logs ? logs * 1.5 : 0.5);
    let extra = 0;
    for (let i = 0; i < logs; i++) if (Math.random() < skillPerk('wood', 'extraLog')) extra++;
    if (extra) drops.push([LOG, extra]);
    if (felled && skillPerk('wood', 'sapling')) drops.push([SAPLING, 1]);
  } else if (def.tool === 'pick' || def.tool === 'shovel') {
    const ore = isSkillOre(id);
    train('mining', ore ? 4 : def.tool === 'shovel' ? 0.5 : 1);
    if (ore && Math.random() < skillPerk('mining', 'extraOre')) drops.push([drops[0][0], 1]);
  }
  return drops;
}
// A block was put down from the hand (one fewer in the backpack, and the world changed there).
function builtSkill(id, had, was, at) {
  const now = world.get(at.x, at.y, at.z);
  if (now === was || now === AIR || inventory.count(id) !== had - 1) return;
  train('building', 1);
  if (Math.random() < skillPerk('building', 'spare')) {
    const s = inventory.slots[inventory.selected];
    if (!s) inventory.slots[inventory.selected] = { id, count: 1 }; else inventory.add(id, 1);
    inventory.onChange();
  }
}
// Something crafted in the backpack. (Packing and unpacking crates teaches nothing.)
function craftedSkill(r) {
  if (r.out[0] === BK.PEARL_NECKLACE) achieve('pearls'); // (next Ca)
  if ([r.out[0], ...r.in.flatMap(([id]) => idsOf(id))].some((id) => CRATED[id])) return;
  train('forging', Math.min(8, 0.5 + r.in.reduce((t, [, n]) => t + n, 0) / 4));
  if (Math.random() < skillPerk('forging', 'keepIng') + skillPerk('forging', 'thrifty')) {
    const plain = r.in.filter(([id]) => !Array.isArray(id) && !chargeCap(id));
    if (!plain.length) return;
    const [id] = plain[Math.floor(Math.random() * plain.length)];
    inventory.add(id, 1);
    toast(T`Thrifty: you kept a ${itemName(id).toLowerCase()}`, 1200);
  }
}
// A hit on a creature, up close or with an arrow.
function foughtSkill(id, m, dmg) {
  if (m.dying) questKill(m);
  if (m.dying && m.kind === 'serpent') achieve('serpent'); // (next Ca)
  train(id, Math.min(dmg, 20) * 0.5 + (m.dying ? 6 : 0));
  if (id === 'melee' && m.dying && skillPerk('melee', 'heal')) { health = Math.min(MAX_HEALTH, health + skillPerk('melee', 'heal')); renderHealth(); }
}
// Smelters, ovens and machines near you work with your skill, and what they make trains it.
const nearYou = (x, y, z) => Math.abs(x + 0.5 - player.pos.x) < TEND_REACH && Math.abs(z + 0.5 - player.pos.z) < TEND_REACH && Math.abs(y + 0.5 - player.pos.y) < TEND_REACH;
stations.tend = (kind, x, y, z) => {
  const sk = STATION_SKILL[kind];
  if (!sk || creative || dead || !nearYou(x, y, z)) return null;
  const P = STATION_PERKS[sk];
  return {
    speed: 1 + skillPerk(sk, P.speed), extra: skillPerk(sk, P.extra),
    side: sk === 'processing' ? skillPerk(sk, 'byproduct') || 1 : 1, fuel: sk === 'smelting' ? 1 + skillPerk(sk, 'fuel') : 1,
  };
};
stations.made = (kind, x, y, z) => {
  const sk = STATION_SKILL[kind];
  if (sk && !skillQuiet && nearYou(x, y, z)) train(sk, 1.5);
};
function renderSkills() {
  const total = SKILLS.reduce((t, k) => t + skills[k.id].level, 0);
  $('sk-total').textContent = T`Total level ${total} · hunger drains ${Math.round(skillHunger * 100)}% slower`;
  $('sk-list').innerHTML = SKILLS.map((k) => {
    const st = skills[k.id], max = st.level >= MAX_LEVEL, frac = max ? 1 : st.xp / xpToNext(st.level);
    const now = perk(k.id, k.every.key, st.level);
    const perks = k.perks.map((p) => `<li class="${st.level >= p.lv ? 'got' : ''}"><span class="lv">${p.lv}</span><b>${p.name}</b>: ${p.text}</li>`).join('');
    return `<div class="sk"><div class="sk-head"><span class="sk-icon">${k.icon}</span><b>${k.name}</b><span class="sk-lv">${T`Level ${st.level}`}${max ? T` (max)` : ''}</span></div>` +
      `<div class="sk-bar"><i style="width:${(frac * 100).toFixed(1)}%"></i></div>` +
      `<div class="sk-xp">${max ? T`Mastered` : T`${Math.floor(st.xp)} / ${xpToNext(st.level)} to level ${st.level + 1}`}</div>` +
      `<div class="sk-how">${k.how} ${T`Every level: +${pct(k.every.per)} ${k.every.text}`}${now ? T` (now +${pct(now)})` : ''}.</div>` +
      `<ul class="sk-perks">${perks}</ul></div>`;
  }).join('');
}
function openSkills() {
  if (paused || dead || photoMode) return;
  paused = true; controls.reset(); document.exitPointerLock?.();
  renderSkills();
  $('skills').classList.remove('hidden');
}
function closeSkills() { $('skills').classList.add('hidden'); paused = false; }
$('btn-skills').addEventListener('click', () => { closeGuidebook(); openSkills(); }); // (in the guidebook's title bar)
$('btn-close-skills').addEventListener('click', closeSkills);
$('skills').addEventListener('click', (e) => { if (e.target.id === 'skills') closeSkills(); });

function openGuidebook() {
  if (paused || dead || photoMode) return;
  guideOpened = true;
  paused = true; controls.reset(); document.exitPointerLock?.();
  // open at the first chapter with something to claim, or else still to do
  const open = GUIDE.map((_, i) => chapterOpen(i, guideDone));
  const claim = GUIDE.findIndex((ch, i) => open[i] && ch.goals.some((g) => g.reward && guideDone.has(g.id) && !guideClaimed.has(g.id)));
  const todo = GUIDE.findIndex((ch, i) => open[i] && ch.goals.some((g) => !guideDone.has(g.id)));
  gbChapter = claim >= 0 ? claim : todo >= 0 ? todo : 0;
  renderGuidebook();
  $('guidebook').classList.remove('hidden');
}
function closeGuidebook() { $('guidebook').classList.add('hidden'); paused = false; }
const gbIcon = (id) => (id && icons[id] ? `<img class="icon" src="${icons[id]}" alt="">` : '<span class="icon"></span>');
function renderGuidebook() {
  const total = GOALS.length, nDone = GOALS.filter((g) => guideDone.has(g.id)).length;
  $('gb-progress').textContent = T`${nDone} of ${total} goals`;
  const chs = $('gb-chapters');
  chs.innerHTML = '';
  GUIDE.forEach((ch, i) => {
    const open = chapterOpen(i, guideDone), done = ch.goals.filter((g) => guideDone.has(g.id)).length;
    const b = document.createElement('button');
    b.className = `gb-ch${i === gbChapter ? ' on' : ''}${open ? '' : ' locked'}`;
    const claim = ch.goals.some((g) => g.reward && guideDone.has(g.id) && !guideClaimed.has(g.id));
    b.innerHTML = `${open ? '' : '🔒 '}${ch.name}${claim ? '<span class="dot"></span>' : ''}<span class="n">${done}/${ch.goals.length}</span>`;
    b.title = open ? '' : T`Opens when half of "${GUIDE[ch.after].name}" is done`;
    if (open) b.addEventListener('click', () => { gbChapter = i; renderGuidebook(); });
    chs.appendChild(b);
  });
  const ch = GUIDE[gbChapter], list = $('gb-goals');
  list.innerHTML = '';
  if (!chapterOpen(gbChapter, guideDone)) { list.innerHTML = T`<p class="hint">Do half of "${GUIDE[ch.after].name}" to open this chapter.</p>`; return; }
  for (const g of ch.goals) {
    const done = guideDone.has(g.id), claimed = guideClaimed.has(g.id);
    const row = document.createElement('div');
    row.className = `gb-goal${done ? ' done' : ''}${done && g.reward && !claimed ? ' unclaimed' : ''}`;
    const item = goalItem(g), r = item && !g.check.ach && RECIPES.find((x) => x.out[0] === item);
    const made = r && !done ? T`<div class="made">Made from: ${r.in.map(([id, n]) => `${n > 1 ? n + ' × ' : ''}${gbIcon(id).replace('class="icon"', '')}${escapeHtml(itemName(id))}`).join(', ')}${r.table ? T` (at a table)` : ''}</div>` : '';
    const reward = g.reward ? T`<div class="reward">Reward: ${gbIcon(g.reward[0]).replace('class="icon"', '')}${g.reward[1] > 1 ? g.reward[1] + ' × ' : ''}${escapeHtml(itemName(g.reward[0]))}</div>` : '';
    row.innerHTML = `${gbIcon(item)}<div class="txt"><b>${escapeHtml(g.name)} ${done ? '<span class="tick">✓</span>' : ''}</b><div class="hint">${escapeHtml(g.hint)}</div>${made}${reward}</div>`;
    if (done && g.reward && !claimed) {
      const btn = document.createElement('button');
      btn.className = 'btn';
      btn.textContent = T`Claim`;
      btn.addEventListener('click', () => claimGoal(g));
      row.appendChild(btn);
    }
    list.appendChild(row);
  }
}
$('btn-guidebook').addEventListener('click', () => ($('guidebook').classList.contains('hidden') ? openGuidebook() : closeGuidebook()));
$('btn-close-guidebook').addEventListener('click', closeGuidebook);
$('guidebook').addEventListener('click', (e) => { if (e.target.id === 'guidebook') closeGuidebook(); });

// ---------- world map ----------
const worldMap = new WorldMap($('worldmap'), $('bigmap'), minimap, {
  marks: () => waypoints,
  banners: () => namedBanners(),
  places: () => worldMap.hush ? hushPlaces() : [...places, ...treasures.filter((t) => !t.found).map((t) => ({ kind: 'treasure', x: t.x, z: t.z, name: 'X' })),
    ...quests.map(questTarget).filter(Boolean).map(([x, z, name]) => ({ kind: 'quest', x, z, name })),
    ...(tale ? [taleStep(tale)[1]].map(([x, z, name]) => ({ kind: 'quest', x, z, name })) : []),
    ...(oldWays && oldWays.step < 3 && oldWaysStep(oldWays)[1] ? [oldWaysStep(oldWays)[1]].map(([x, z, name]) => ({ kind: 'quest', x, z, name })) : [])],
  gates: () => gateList().filter((g) => inHush(g.x) === !!worldMap.hush),
  home: () => worldMap.hush ? HUSH_LANDING : bedSpawn ?? (world.spawnCache ??= world.generator.findSpawn()),
  toggleMark(x, z, near) {
    if (near) { waypoints = waypoints.filter((w) => w !== near); toast(T`Removed ${near.name}`, 1200); sound.click(); return; }
    if (waypoints.length >= 12) { toast(T`You can have 12 waypoints at most: tap one to remove it`); return; }
    let n = 1;
    while (waypoints.some((w) => w.name === `Mark ${n}`)) n++;
    let y = world.generator.height(x, z);
    if (world.chunkAt(x, z)) for (y = H - 1; y > 0 && world.get(x, y, z) === AIR; y--);
    waypoints.push({ x, y, z, name: `Mark ${n}` });
    toast(T`Added Mark ${n}`, 1200);
    sound.click();
    achieve('map');
  },
});
function openMap() {
  if (!world || !worldReady) return;
  paused = true; controls.reset(); document.exitPointerLock?.();
  worldMap.record(world);
  worldMap.show(true, world, player);
}
// (R6) on the map of the Hush: the five shard spires (pale once lit), wherever you've been
function hushPlaces() {
  const out = [];
  for (let k = 0; k < 5; k++) {
    const s = spireAt(k), lit = !!vigil?.lit[k];
    out.push({ kind: lit ? 'spirelit' : 'spire', x: s.x, z: s.z, name: lit ? T`Lit spire` : T`Shard spire` });
  }
  return out;
}
function closeMap() {
  worldMap.show(false);
  paused = false;
}
$('btn-close-map').addEventListener('click', closeMap);
$('btn-map-in').addEventListener('click', () => worldMap.zoom(1.5));
$('btn-map-out').addEventListener('click', () => worldMap.zoom(1 / 1.5));
$('btn-map-me').addEventListener('click', () => worldMap.centre());

// ---------- keyboard keys ----------
function applyKeys() {
  controls.binds = { ...DEFAULT_KEYS };
  for (const [a, k] of Object.entries(settings.keys)) if (a in DEFAULT_KEYS && typeof k === 'string') controls.binds[a] = k;
}
function renderKeys(waiting = null) {
  const list = $('key-list');
  list.innerHTML = '';
  for (const [action, name] of KEY_ACTIONS) {
    const row = document.createElement('div');
    row.className = 'key-row';
    row.innerHTML = `<span>${name}</span>`;
    const btn = document.createElement('button');
    btn.className = 'btn' + (waiting === action ? ' waiting' : '');
    btn.textContent = waiting === action ? T`Press a key…` : keyLabel(controls.binds[action]);
    btn.addEventListener('click', () => {
      renderKeys(action);
      controls.capture = (code) => {
        if (code !== 'Escape') {
          // a key can only do one thing: whatever had it swaps to this action's old key
          const old = controls.binds[action];
          for (const [a, k] of Object.entries(controls.binds)) if (k === code && a !== action) settings.keys[a] = old;
          settings.keys[action] = code;
          applyKeys();
          saveSettings();
        }
        renderKeys();
      };
    });
    row.appendChild(btn);
    list.appendChild(row);
  }
}

// ---------- worlds (save slots) ----------
function slotSummary(n) {
  const s = loadSave(saveKeyOf(n));
  if (!s || s.seed === undefined) return null;
  return { day: s.day ?? 1, creative: !!s.creative, seed: s.seed, achievements: s.achievements?.length ?? 0, stakes: s.stakes, over: !!s.over };
}
function openWorlds() {
  $('menu').classList.add('hidden');
  $('worlds').classList.remove('hidden');
  renderWorlds();
}
function closeWorlds() {
  $('worlds').classList.add('hidden');
  $('menu').classList.remove('hidden');
}
function renderWorlds() {
  const box = $('slots');
  box.innerHTML = '';
  for (let n = 0; n < SLOT_COUNT; n++) {
    const sum = n === settings.slot && worldReady ? { day, creative, seed: world.seed, achievements: achieved.size, stakes, over: worldOver } : slotSummary(n);
    const card = document.createElement('div');
    card.className = 'slot-card' + (n === settings.slot ? ' current' : '');
    card.innerHTML = T`<h3>World ${n + 1}${n === settings.slot ? T` (playing)` : ''}</h3><div class="about">${sum ? T`Day ${sum.day} · ${sum.creative ? T`Creative` : sum.stakes === 'hardcore' ? (sum.over ? T`Hardcore (over)` : T`Hardcore`) : T`Survival`} · ${sum.achievements}/${ACHIEVEMENTS.length} achievements · seed ${sum.seed}` : T`Empty`}</div><div class="row"></div>`;
    const row = card.querySelector('.row');
    const add = (label, fn, danger) => {
      const b = document.createElement('button');
      b.className = 'btn' + (danger ? ' danger' : '');
      b.textContent = label;
      b.addEventListener('click', fn);
      row.appendChild(b);
    };
    if (sum && n !== settings.slot) add(T`Play`, () => switchSlot(n, loadSave(saveKeyOf(n))));
    add(T`New survival`, () => newWorldIn(n, false, sum));
    add(T`New creative`, () => newWorldIn(n, true, sum));
    add(T`New hardcore`, () => newWorldIn(n, false, sum, true));
    if (sum) add(T`Export`, () => exportSlot(n));
    add(T`Import`, () => { importTarget = n; $('import-file').value = ''; $('import-file').click(); });
    if (sum && n !== settings.slot) add(T`Delete`, () => deleteSlot(n), true);
    box.appendChild(card);
  }
}
async function switchSlot(n, save, opts) {
  if (activeSlot === MP_SLOT && net.ws) net.leave(true);
  saveGame();
  await world?.saveChunks();
  worldReady = false;
  settings.slot = n;
  saveSettings();
  store.setSlot(n); activeSlot = n;
  $('worlds').classList.add('hidden');
  $('menu').classList.add('hidden');
  await startWorld(save, opts);
}
function newWorldIn(n, asCreative, sum, hardcore = false) {
  if (sum && !confirm(T`Start a new ${asCreative ? 'creative' : hardcore ? 'hardcore' : 'survival'} world in World ${n + 1}? The world there now will be lost.`)) return;
  try { localStorage.removeItem(saveKeyOf(n)); } catch { /* storage unavailable */ }
  switchSlot(n, null, { creative: asCreative, hardcore });
}
async function deleteSlot(n) {
  if (!confirm(T`Delete World ${n + 1}? This can't be undone (unless you've exported it).`)) return;
  try { localStorage.removeItem(saveKeyOf(n)); } catch { /* storage unavailable */ }
  await store.clear(n);
  renderWorlds();
}

// A world file: the save itself, plus every chunk the player changed (as base64 of their block ids).
const toB64 = (u16) => {
  const b = new Uint8Array(u16.buffer, u16.byteOffset, u16.byteLength);
  let s = '';
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
  return btoa(s);
};
const fromB64 = (str) => {
  const s = atob(str), b = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
  return new Uint16Array(b.buffer);
};
async function exportSlot(n) {
  if (n === settings.slot) { saveGame(); await world.saveChunks(); }
  const save = loadSave(saveKeyOf(n));
  if (!save) { toast(T`Nothing to export`); return; }
  const chunks = (await store.dump(n)).map(([k, d]) => [k, toB64(d)]);
  const file = { minicraft: 'world', version: GAME_VERSION, save, chunks };
  const url = URL.createObjectURL(new Blob([JSON.stringify(file)], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `minicraft-world-${n + 1}-day-${save.day ?? 1}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  toast(T`Exported World ${n + 1} (${chunks.length} changed chunk${chunks.length === 1 ? '' : 's'})`, 2500);
}
let importTarget = 0;
$('import-file').addEventListener('change', async (e) => {
  const f = e.target.files?.[0];
  if (!f) return;
  let file;
  try { file = JSON.parse(await f.text()); } catch { file = null; }
  if (file?.minicraft !== 'world' || !file.save || !Number.isFinite(file.save.seed) || !Array.isArray(file.chunks)) { toast(T`That isn't a Minicraft world file`, 2500); return; }
  const n = importTarget;
  if (slotSummary(n) && !confirm(T`Replace World ${n + 1} with the imported world?`)) return;
  let chunks;
  try {
    chunks = file.chunks.filter(([k, d]) => Number.isFinite(k) && typeof d === 'string').map(([k, d]) => [k, fromB64(d)]).filter(([, d]) => d.length === CHUNK_VOLUME || d.length === OLD_CHUNK_VOLUME).map(([k, d]) => [k, toBlocks(d)]);
  } catch { toast(T`That world file is damaged`, 2500); return; }
  if (n === settings.slot) { worldReady = false; await world?.saveChunks(); }
  await store.clear(n);
  const was = store.slot;
  store.setSlot(n);
  await store.saveMany(chunks);
  store.setSlot(was);
  if (!writeSave(file.save, n)) { toast(T`Could not save the imported world (storage full?)`, 3000); return; }
  toast(T`Imported into World ${n + 1}`, 2000);
  await switchSlot(n, file.save);
});

// ---------- movement sounds ----------
const moveSnd = { dist: 0, swim: 0 };
function groundSound() {
  const p = player.pos;
  const id = world.get(Math.floor(p.x), Math.floor(p.y - 0.05), Math.floor(p.z));
  return BLOCKS[id]?.sound ?? 'grass';
}
function playMovementSounds(dt, wasGround, wasWater, fallSpeed) {
  const speed = Math.hypot(player.vel.x, player.vel.z);
  if (!wasWater && player.inWater) {
    sound.splash(fallSpeed > 5);
    const sy = waterSurfaceAt(player.pos.x, player.pos.y + 0.5, player.pos.z);
    if (sy !== null) ripples.splash(player.pos.x, sy, player.pos.z, Math.round(10 + Math.min(30, fallSpeed * 3)), Math.min(1.8, 0.6 + fallSpeed * 0.08));
  }
  if (player.inWater) {
    moveSnd.swim -= dt;
    if ((speed > 0.5 || controls.jump) && moveSnd.swim <= 0) {
      sound.splash(false); moveSnd.swim = 0.7;
      const sy = waterSurfaceAt(player.pos.x, player.pos.y + 0.5, player.pos.z);
      if (sy !== null && sy - player.pos.y < 1.9) ripples.splash(player.pos.x + Math.sin(-player.yaw) * -0.4, sy, player.pos.z - Math.cos(player.yaw) * 0.4, 6, 0.45);
    }
    return;
  }
  if (!wasGround && player.onGround && fallSpeed > 4) sound.step(groundSound());
  if (player.onGround && speed > 0.5) {
    moveSnd.dist += speed * dt;
    if (moveSnd.dist > 1.9) { moveSnd.dist = 0; sound.step(groundSound()); }
  }
}

// ---------- map waypoints ----------
// Holding a map, tap a sign (or a bed) to mark it on the map, named by the sign's first line; tap it
// again to take the mark off. Marks off the edge of the map show as arrows pointing toward them.
let waypoints = []; // [{ x, y, z, name }]
function toggleWaypoint(x, y, z, id) {
  if (isBed(id)) { const d = BLOCKS[id]; if (d.foot) [x, y, z] = bedPartner(x, y, z); }
  const i = waypoints.findIndex((w) => w.x === x && w.y === y && w.z === z);
  if (i >= 0) { const [w] = waypoints.splice(i, 1); toast(T`Took ${w.name} off the map`, 1500); sound.click(); return; }
  if (waypoints.length >= 12) { toast(T`The map has room for 12 marks: take one off first`); return; }
  const name = isSign(id) ? (signs.get(x, y, z).split('\n')[0].trim() || 'Sign') : 'Bed';
  waypoints.push({ x, y, z, name: name.slice(0, 16) });
  toast(T`Marked ${name} on the map`, 1500);
  sound.pop();
}
const dropWaypoint = (x, y, z) => { waypoints = waypoints.filter((w) => !(w.x === x && w.y === y && w.z === z)); };

// ---------- v25 C: explorer's map, treasure maps, lighthouse beams, morning fog, settling snow ----------
// Carrying an explorer's map, the ruins, wrecks, lighthouses, volcanoes, lairs and villages you come near are
// marked on the world map.
let places = []; // [{ kind, x, z, name }]
const PLACE_NAMES = { ruin: T`Ruin`, wreck: T`Shipwreck`, lighthouse: T`Lighthouse`, volcano: T`Volcano`, village: T`Village`, temple: T`Sunken Temple`, island: T`Sky Island`, lair: T`Lair`, belfry: T`The Drowned Belfry`, eyrie: T`The Squall's Eyrie` };
let exploreTimer = 0;
function tickExplore(dt) {
  if ((exploreTimer -= dt) > 0) return;
  exploreTimer = 2;
  if (!inventory.count(EXPLORER_MAP)) return;
  const g = world.generator, p = player.pos, pcx = Math.floor(p.x / CHUNK), pcz = Math.floor(p.z / CHUNK);
  const mark = (kind, x, z, name, said = name) => {
    if (Math.hypot(x - p.x, z - p.z) > 48 || places.some((q) => q.kind === kind && Math.abs(q.x - x) < 8 && Math.abs(q.z - z) < 8)) return;
    places.push({ kind, x: Math.round(x), z: Math.round(z), name: name ?? PLACE_NAMES[kind] });
    toast(T`Explorer's map: marked ${said ?? `a ${PLACE_NAMES[kind].toLowerCase()}`}`, 2000);
    sound.pop();
  };
  for (let cz = pcz - 3; cz <= pcz + 3; cz++) for (let cx = pcx - 3; cx <= pcx + 3; cx++) {
    const r = g.ruinAt?.(cx, cz); if (r) mark('ruin', r.x + 3, r.z + 3);
    const w = g.wreckAt?.(cx, cz); if (w) mark('wreck', w.x + 2, w.z);
    const l = g.lighthouseAt?.(cx, cz); if (l) mark('lighthouse', l.x, l.z);
    const v = g.volcanoAt?.(cx, cz); if (v) mark('volcano', v.x, v.z);
    const tp = g.templeAt?.(cx, cz); if (tp) mark('temple', tp.x, tp.z);
    const il = g.islandAt?.(cx, cz); if (il) mark('island', il.x, il.z);
    const L = g.lairAt?.(cx, cz); if (L) mark('lair', L.x, L.z, LAIR_NAMES[L.kind], `${L.kind === 'tomb' ? 'an' : 'a'} ${LAIR_NAMES[L.kind].toLowerCase()}`); // (a lair: deep underground, but the map knows)
  }
  const v = g.nearestVillage(p.x, p.z, 1);
  if (v) mark('village', v.x, v.z, v.name);
}

// A treasure map, the first time it's read, leads to a chest buried somewhere 120-280 blocks away on dry land.
// The chest is put in the ground once that part of the world is loaded.
// ---------- v50 (later 2): quests (see quests.js) ----------
let quests = [], questsDone = 0; // the jobs you've taken on, and how many you've finished
let tale = null, talesDone = []; // (village polish 2) the innkeeper's tale you're following, and the villages whose tales you've finished
const GATHER = [[COBBLE, 128, 10], [LOG, 64, 10], [PLANKS, 96, 8], [IRON_INGOT, 16, 14], [WHEAT, 48, 9], [GLASS, 32, 10], [TORCH, 48, 8],
  [BREAD, 16, 10], [WOOL, 24, 10], [COAL, 48, 9], [BAKED_FISH, 16, 10], [PAPER, 24, 9]];
const QUEST_IDS = { parcel: PARCEL, heirlooms: HEIRLOOMS, gather: GATHER, name: (id) => itemName(id) };
const QUEST_ICON = { deliver: '📦', fetch: '🔎', gather: '🧺', hunt: '⚔', lair: '💀', dungeon: '👑', escort: '🛡' };
const peacefulNow = () => settings.difficulty === 'peaceful';
// the jobs a village still has going today (not ones you've taken)
function villageQuests(v) {
  const g = villageEntry(v);
  return questOffers(world.generator, v, periodOf(day), QUEST_IDS, peacefulNow()).filter((q) => !(g.qTaken ?? []).includes(q.id));
}
const villageFromKey = (k, x, z) => { const v = world.generator.nearestVillage(x, z, 1); return v && villageKey(v) === k ? v : null; };
const questReady = (q) => (q.kind === 'deliver' ? inventory.count(PARCEL) > 0 : q.kind === 'fetch' ? q.found && inventory.count(q.item) > 0
  : q.kind === 'gather' ? inventory.count(q.item) >= q.n : q.kind === 'escort' ? false : q.got >= q.n);
function questProgress(q) {
  if (q.kind === 'deliver') return inventory.count(PARCEL) ? `carrying the parcel to ${q.to.name}` : 'you\'ve lost the parcel!';
  if (q.kind === 'fetch') return !q.found ? `lost at ${q.spot.place === 'wreck' ? 'a shipwreck' : 'a ruin'}` : inventory.count(q.item) ? `found: take it back to ${q.home.name}` : 'found, but you\'ve lost it again!';
  if (q.kind === 'gather') return `${Math.min(q.n, inventory.count(q.item))} / ${q.n} ${itemName(q.item).toLowerCase()}`;
  if (q.kind === 'lair' || q.kind === 'dungeon') return q.got ? `done: claim it at the tavern in ${q.home.name}` : `the shrine in ${q.spot.name} still burns`;
  if (q.kind === 'escort') return `take the wagon to ${q.to.name} (you ride free): it pays when you get there`;
  return `${Math.min(q.n, q.got)} / ${q.n} ${HUNT_KINDS[q.mob][1]} defeated`;
}
function questWay(q) {
  const t = questTarget(q);
  if (!t) return q.kind === 'hunt' ? T`They come out at night` + (q.mob === 'spider' ? ', in caves' : '') : '';
  const dx = t[0] - player.pos.x, dz = t[1] - player.pos.z, d = Math.hypot(dx, dz);
  return d < 24 ? `${t[2]} is right here` : `${t[2]}: ${Math.round(d)} blocks ${POINT_NAMES[pointOf(dx, dz)]}`;
}
const questReward = (q) => `${q.coins} coins${q.book ? ' and a skill book' : ''}`;
function acceptQuest(q, v) {
  if (quests.length >= MAX_QUESTS) { toast(T`You've taken on ${MAX_QUESTS} jobs already: finish one first (or give one up in your quest log, J)`, 3000); return false; }
  if (q.kind === 'deliver' && inventory.room(PARCEL) < 1) { toast(T`You have no room for the parcel`, 2000); return false; }
  const g = villageEntry(v);
  (g.qTaken ??= []).push(q.id);
  if (g.qTaken.length > 12) g.qTaken.splice(0, g.qTaken.length - 12);
  quests.push({ ...q, got: 0, found: false, day });
  if (q.kind === 'deliver') inventory.add(PARCEL, 1);
  sound.pop();
  toast(T`Quest taken: ${q.text}. ${questWay(quests.at(-1))} (it's in your quest log, J, and on your map)`, 4000);
  return true;
}
function finishQuest(q, here) {
  if (q.kind === 'deliver') inventory.remove(PARCEL, 1);
  else if (q.kind === 'fetch') inventory.remove(q.item, 1);
  else if (q.kind === 'gather') inventory.remove(q.item, q.n);
  quests.splice(quests.indexOf(q), 1);
  questsDone++;
  const drops = [[COIN, q.coins]];
  if (q.book) drops.push([skillBookFor(SKILL_BOOK_OF[Math.floor(Math.random() * SKILL_BOOK_OF.length)]), 1]);
  giveDrops(drops);
  sound.ding(0.8);
  const home = q.kind === 'deliver' || q.kind === 'escort' ? villageFromKey(q.home.key, q.home.x, q.home.z) : here;
  if (home) addRep(home, 6);
  if (q.kind === 'deliver') addRep(here, 3);
  if (q.bounty) {
    toast(q.kind === 'escort' ? T`The wagoner pays your bounty for guarding the road: ${questReward(q)}` : T`The innkeeper pays out the bounty: ${questReward(q)}`, 3600);
    achieve('bounty');
  } else toast(q.kind === 'deliver' ? T`The people of ${here.name} thank you for bringing it all the way from ${q.home.name}: ${questReward(q)}`
    : q.kind === 'fetch' ? T`"My ${q.who}'s ${itemName(q.item).toLowerCase()}! I never thought I'd see it again." ${questReward(q)}`
    : T`${here.name} thanks you: ${questReward(q)}`, 3600);
  achieve('quest');
  if (questsDone >= 10) achieve('quests10');
}
// In a villager's trade panel: things to hand in here, and the village's jobs going.
function renderQuestRows(list, m) {
  if (!m.spec.villager || !m.home || m.home.settlement || m.role === 'child') return;
  const v = m.home, key = villageKey(v);
  const row = (icon, html, label, ok, fn, cls = 'quest') => {
    const r = document.createElement('div');
    r.className = `recipe special ${cls}`;
    r.innerHTML = `<span class="qicon">${icon}</span><span class="name">${html}</span>`;
    if (label) {
      const b = document.createElement('button');
      b.className = 'btn'; b.textContent = label; b.disabled = !ok;
      b.addEventListener('click', () => { fn(); renderTrades(); });
      r.appendChild(b);
    }
    list.appendChild(r);
  };
  for (const q of [...quests]) {
    const here = q.kind === 'deliver' ? q.to.key === key : q.home.key === key;
    if (!here || q.bounty) continue; // (bounties are claimed at the tavern)
    const ok = questReady(q);
    row(QUEST_ICON[q.kind], `${q.text} <small>📜 ${ok ? `done! ${questReward(q)}` : questProgress(q)}</small>`, T`Hand in`, ok, () => finishQuest(q, v));
  }
  for (const q of villageQuests(v)) {
    if (quests.some((a) => a.id === q.id)) continue;
    row(QUEST_ICON[q.kind], `${q.text} <small>📜 job: ${questReward(q)}</small>`, 'Accept', quests.length < MAX_QUESTS, () => acceptQuest(q, v));
  }
}
// Creatures you defeat count toward hunts; lost things are found when you get to them.
function questKill(m) {
  for (const q of quests) {
    if (q.kind !== 'hunt' || q.mob !== m.kind || q.got >= q.n) continue;
    q.got++;
    toast(q.got >= q.n ? T`That's ${q.n} ${HUNT_KINDS[q.mob][1]}: go back to ${q.home.name} for your reward` : T`${q.got} / ${q.n} ${HUNT_KINDS[q.mob][1]} for ${q.home.name}`, 2200);
    return;
  }
}
let questTimer = 0;
function tickQuests(dt) {
  if ((questTimer -= dt) > 0) return;
  questTimer = 1;
  tickTale();
  tickOldWays();
  for (const q of quests) {
    if ((q.kind !== 'lair' && q.kind !== 'dungeon') || q.got) continue;
    const s = q.spot;
    if (!world.chunkAt(s.x, s.z) || world.get(s.x, s.y, s.z) !== (q.kind === 'lair' ? LAIRS[s.kind].shrine + 3 : SPENT_SHRINE)) continue;
    q.got = 1;
    sound.ding(0.6);
    toast(T`The shrine in ${s.name} has gone quiet: claim your bounty at the tavern in ${q.home.name}`, 3500);
  }
  for (const q of quests) {
    if (q.kind !== 'fetch' || q.found) continue;
    const s = q.spot;
    if (Math.hypot(s.x + 0.5 - player.pos.x, s.z + 0.5 - player.pos.z) > 5 || Math.abs(s.y - player.pos.y) > 10) continue;
    if (inventory.room(q.item) < 1) { toast(T`Something glints in the rubble here, but you have no room to pick it up`, 2000); continue; }
    inventory.add(q.item, 1);
    q.found = true;
    sound.pop();
    toast(T`You find the ${itemName(q.item).toLowerCase()} ${s.place === 'wreck' ? T`among the ship's timbers` : T`among the fallen stones`}! Take it back to ${q.home.name}`, 3500);
  }
}
// (village polish 2) An innkeeper's tale: the journal is found when you get to the ruin or wreck, and the lair's
// part is done once its guardian is beaten (its shrine gone quiet), whenever that was.
function tickTale() {
  if (!tale) return;
  if (tale.step === 0) {
    const s = tale.spot;
    if (Math.hypot(s.x + 0.5 - player.pos.x, s.z + 0.5 - player.pos.z) > 5 || Math.abs(s.y - player.pos.y) > 10) return;
    tale.step = 1;
    const L = tale.lair;
    if (!places.some((q) => q.kind === 'lair' && Math.abs(q.x - L.x) < 8 && Math.abs(q.z - L.z) < 8)) places.push({ kind: 'lair', x: L.x, z: L.z, name: LAIR_NAMES[L.kind] });
    sound.pop();
    toast(T`You find a battered journal ${s.place === 'wreck' ? T`among the ship's timbers` : T`among the fallen stones`}: ${tale.teller}'s ${tale.who}'s. Its last pages are a map to ${tale.lairName} (it's on your world map)`, 5000);
  } else if (tale.step === 1) {
    const L = tale.lair;
    if (!world.chunkAt(L.x, L.z) || world.get(L.x, L.y, L.z) !== LAIRS[L.kind].shrine + 3) return;
    tale.step = 2;
    sound.ding(0.6);
    toast(T`${tale.guard} guards ${tale.lairName} no more. Go back to ${tale.home.name} and tell ${tale.teller}`, 4500);
  }
}
function startTale(t) {
  if (tale) return;
  tale = { ...t, step: 0, day };
  sound.pop();
  tavernAt.said = `"${t.text} If you ever pass that way... I'd like to know what became of them." (It's in your quest log, J, and on your map.)`;
}
function finishTale(v) {
  if (!tale || tale.step !== 2 || tale.home.key !== villageKey(v)) return;
  const t = tale;
  tale = null;
  talesDone.push(t.home.key);
  giveDrops([[COIN, t.coins], [skillBookFor(SKILL_BOOK_OF[Math.floor(Math.random() * SKILL_BOOK_OF.length)]), 1], [skillBookFor(SKILL_BOOK_OF[Math.floor(Math.random() * SKILL_BOOK_OF.length)]), 1]]);
  addRep(v, 12);
  sound.ding(0.9);
  tavernAt.said = `${t.teller} is quiet a long while. "So that's where they ended up. I always hoped someone would finish it." ${t.teller} presses ${t.coins} coins and two old books on you, and the whole tavern raises a glass.`;
  achieve('tale');
}
// The quest log (J): what you've taken on, how far along it is and which way to go.
function renderQuestLog() {
  const el = $('qs-list');
  el.innerHTML = '';
  $('qs-count').textContent = T`${quests.length} / ${MAX_QUESTS} · ${questsDone} done`;
  if (tale) {
    const [what, [x, z]] = taleStep(tale), d = Math.hypot(x - player.pos.x, z - player.pos.z);
    const c = document.createElement('div');
    c.className = 'qs-card';
    c.innerHTML = '<div class="qs-head"><span class="qicon">📖</span><b></b></div><div class="qs-from"></div><div class="qs-prog"></div><div class="qs-way"></div>';
    c.querySelector('b').textContent = T`${tale.teller}'s tale (step ${tale.step + 1} of 3)`;
    c.querySelector('.qs-from').textContent = T`Told at ${tale.home.name} · reward: ${tale.coins} coins and two skill books`;
    c.querySelector('.qs-prog').textContent = what;
    c.querySelector('.qs-way').textContent = d < 24 ? T`It's right here` : T`${Math.round(d)} blocks ${wayTo(player.pos.x, player.pos.z, x, z)}`;
    const b = document.createElement('button');
    b.className = 'btn small'; b.textContent = T`Give up`;
    b.addEventListener('click', () => {
      if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = T`Really give up?`; return; }
      tale = null;
      renderQuestLog();
    });
    c.appendChild(b);
    el.appendChild(c);
  }
  finaleCard(el);
  oldWaysCard(el);
  vigilCard(el);
  if (!quests.length && !el.children.length) el.innerHTML = T`<p class="qs-none">No quests yet. Every village has two jobs going, new every ${QUEST_DAYS} days: ask any of its villagers (they're at the bottom of the trade panel).</p>`;
  for (const q of quests) {
    const c = document.createElement('div');
    c.className = 'qs-card';
    c.innerHTML = `<div class="qs-head"><span class="qicon">${QUEST_ICON[q.kind]}</span><b></b></div><div class="qs-from"></div><div class="qs-prog"></div><div class="qs-way"></div>`;
    c.querySelector('b').textContent = q.text;
    c.querySelector('.qs-from').textContent = T`For ${q.home.name} · reward: ${questReward(q)}`;
    c.querySelector('.qs-prog').textContent = questReady(q) ? T`Ready to hand in at ${q.kind === 'deliver' ? q.to.name : q.home.name}` : questProgress(q);
    c.querySelector('.qs-way').textContent = questWay(q);
    const b = document.createElement('button');
    b.className = 'btn small'; b.textContent = T`Give up`;
    b.addEventListener('click', () => {
      if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = T`Really give up?`; return; }
      if (q.kind === 'deliver' && inventory.count(PARCEL)) inventory.remove(PARCEL, 1);
      quests.splice(quests.indexOf(q), 1);
      renderQuestLog();
    });
    c.appendChild(b);
    el.appendChild(c);
  }
  // (v50 later 4) what you've heard in the taverns, newest first
  if (rumours.length) {
    const h = document.createElement('h3');
    h.className = 'qs-rumours'; h.textContent = T`🍺 Heard in the taverns`;
    el.appendChild(h);
  }
  for (const r of [...rumours].reverse()) {
    const c = document.createElement('div');
    c.className = 'qs-card rumour';
    c.innerHTML = '<div class="qs-head"></div><div class="qs-from"></div><div class="qs-way"></div>';
    c.querySelector('.qs-head').textContent = `"${r.text}."`;
    c.querySelector('.qs-from').textContent = T`At ${r.from}, day ${r.day}`;
    if (r.x !== undefined) { const d = Math.hypot(r.x - player.pos.x, r.z - player.pos.z); c.querySelector('.qs-way').textContent = T`${Math.round(d)} blocks ${wayTo(player.pos.x, player.pos.z, r.x, r.z)} of you`; }
    el.appendChild(c);
  }
}
function openQuests() {
  if (paused || dead || photoMode) return;
  paused = true; controls.reset(); document.exitPointerLock?.();
  renderQuestLog();
  $('quests').classList.remove('hidden');
}
function closeQuests() { $('quests').classList.add('hidden'); paused = false; }
$('btn-quests').addEventListener('click', () => { closeGuidebook(); openQuests(); }); // (in the guidebook's title bar)
$('btn-close-quests').addEventListener('click', closeQuests);
$('quests').addEventListener('click', (e) => { if (e.target.id === 'quests') closeQuests(); });

let treasures = []; // [{ id, x, z, y, placed, found }]
const pointName = (dx, dz) => ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][(Math.round(Math.atan2(dx, -dz) / (Math.PI / 4)) + 8) % 8];
function readTreasureMap(s) {
  let t = s.pack > 0 && packs.get(s.pack)?.treasure !== undefined ? treasures.find((tr) => tr.id === packs.get(s.pack).treasure) : null;
  if (!t) {
    t = treasureSpot(player.pos.x, player.pos.z);
    if (!t) { toast(T`The map is too faded to read`, 1800); return; }
    treasures.push(t);
    s.pack = newPack({ treasure: t.id });
    inventory.onChange();
  }
  if (t.found) { toast(T`This treasure has been found`, 1800); return; }
  const dx = t.x + 0.5 - player.pos.x, dz = t.z + 0.5 - player.pos.z, d = Math.hypot(dx, dz);
  toast(d < 3 ? T`X marks the spot: dig here!` : T`X marks the spot: ${Math.round(d)} blocks ${pointName(dx, dz)} (it's on your world map)`, 3000);
  sound.click();
}
let treasureTimer = 0;
function tickTreasure(dt) {
  if ((treasureTimer -= dt) > 0) return;
  treasureTimer = 2;
  for (const t of treasures) {
    if (t.placed || !world.chunkAt(t.x, t.z)) continue;
    let y = H - 2;
    while (y > 1 && !(world.isSolid(t.x, y, t.z) && !isLeaves(world.get(t.x, y, t.z)))) y--;
    t.y = Math.max(1, y - 2);
    world.setBlock(t.x, t.y, t.z, CHEST);
    const st = stations.get(t.x, t.y, t.z, 'chest');
    TREASURE_LOOT.forEach(([id, a, b, p], i) => { if (Math.random() < p) st.inputs[i * 2] = { id, count: a + Math.floor(Math.random() * (b - a + 1)) }; });
    t.placed = true;
  }
}

// Lighthouse lamps sweep two beams of light round at night.
let beaconSpots = new Set(); // lamps you've put down: "x,y,z"
const beams = new Map(); // "x,y,z" -> mesh
const beamMat = new THREE.MeshBasicMaterial({ color: 0xfff0b8, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
function beamMesh() {
  const g = new THREE.Group();
  for (const s of [1, -1]) {
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 3.2, 36, 12, 1, true), beamMat);
    cone.rotation.z = s * Math.PI / 2;
    cone.position.x = s * 18.4;
    g.add(cone);
  }
  return g;
}
let beamTimer = 0;
function tickBeams(dt) {
  const night = Math.max(0, Math.min(1, (0.55 - lightUniforms.uDay.value) * 2.5));
  beamMat.opacity = night * 0.32;
  for (const m of beams.values()) { m.rotation.y += dt * 0.9; m.visible = night > 0.02; }
  if ((beamTimer -= dt) > 0) return;
  beamTimer = 1;
  const want = new Set();
  const g = world.generator, pcx = Math.floor(player.pos.x / CHUNK), pcz = Math.floor(player.pos.z / CHUNK), r = Math.ceil(settings.viewDistance ?? 4) + 2;
  for (let cz = pcz - r; cz <= pcz + r; cz++) for (let cx = pcx - r; cx <= pcx + r; cx++) {
    const l = g.lighthouseAt?.(cx, cz);
    if (l && world.chunkAt(l.x, l.z) && world.get(l.x, l.lamp, l.z) === LIGHTHOUSE_LAMP) want.add(`${l.x},${l.lamp},${l.z}`);
  }
  for (const k of [...beaconSpots]) {
    const [x, y, z] = k.split(',').map(Number);
    if (!world.chunkAt(x, z)) continue;
    if (world.get(x, y, z) !== LIGHTHOUSE_LAMP) { beaconSpots.delete(k); continue; }
    if (Math.hypot(x - player.pos.x, z - player.pos.z) < (r + 2) * CHUNK) want.add(k);
  }
  for (const [k, m] of beams) if (!want.has(k)) { scene.remove(m); m.traverse((o) => o.geometry?.dispose()); beams.delete(k); }
  for (const k of want) {
    if (beams.has(k)) continue;
    const [x, y, z] = k.split(',').map(Number), m = beamMesh();
    m.position.set(x + 0.5, y + 0.45, z + 0.5);
    scene.add(m);
    beams.set(k, m);
  }
}

// Some mornings, mist lies in the valleys: thickest at dawn, gone by mid-morning, and thinner up high.
function mistNow() {
  const hours = (sky.time * 24 + 6) % 24;
  if (hours < 4.5 || hours > 9.5) return 0;
  const foggy = ((Math.imul(day + 1, 0x9e3779b1) ^ world.seed) >>> 0) % 100 < 40;
  if (!foggy || world.generator.biomeAt(Math.floor(player.pos.x), Math.floor(player.pos.z)) === 'desert') return 0;
  const t = hours < 6.5 ? (hours - 4.5) / 2 : 1 - (hours - 6.5) / 3;
  const low = Math.max(0.25, Math.min(1, 1 - (player.pos.y - SEA_LEVEL - 10) / 25));
  return Math.max(0, Math.min(1, t)) * low;
}

// Snow settles on the ground (and on leaves) under the open sky while it snows, and melts away out of winter
// (but not in the tundra).
let snowTimer = 0;
function tickSnow(dt) {
  if ((snowTimer -= dt) > 0) return;
  snowTimer = 0.25;
  const winter = seasonOf(day) === 3;
  const snowing = weather.raining && weather.kind === 'snow' && weather.level > 0.3;
  for (let k = 0; k < 4; k++) {
    const x = Math.floor(player.pos.x + (Math.random() - 0.5) * 48), z = Math.floor(player.pos.z + (Math.random() - 0.5) * 48);
    if (!world.chunkAt(x, z)) continue;
    let y = Math.min(H - 2, Math.floor(player.pos.y) + 24);
    while (y > Math.floor(player.pos.y) - 24 && world.get(x, y, z) === AIR) y--;
    const id = world.get(x, y, z);
    if (id === SNOW_LAYER || BLOCKS[id]?.snowman) {
      const tundra = world.generator.biomeAt(x, z) === 'tundra';
      if (!winter && !tundra && Math.random() < 0.5) world.setBlock(x, y, z, AIR);
      continue;
    }
    if (!snowing || world.skyAt(x, y + 1, z) < MAX_LIGHT) continue;
    const d = BLOCKS[id];
    if ((d?.shape === 'cube' && d.solid && !d.liquid && !d.station) || isLeaves(id)) world.setBlock(x, y + 1, z, SNOW_LAYER);
  }
}

// ---------- v25 D: pets that fetch and bring presents ----------
// Throw a stick (the drop key, or drag it out of your bag) and a tame wolf that isn't told to stay runs after it
// and brings it back. A tame cat, now and then of a morning, leaves you a present.
let catGiftDay = -1;
const CAT_GIFTS = [[FEATHER, 1, 2], [STRING, 1, 2], [RAW_FISH, 1, 1], [SEEDS, 2, 4], [BERRIES, 1, 3], [OLD_BOOT, 1, 1], [CARROT, 1, 2], [POTATO, 1, 2]];
function tickPets(dt) {
  for (const m of mobs.mobs) {
    if (m.kind !== 'wolf' || !m.tame || m.puppet || m.job) continue; // (E6: a wolf at work doesn't play fetch)
    if (m.sitting || m.dying) { if (m.fetch) { m.fetch = null; m.goal = null; } continue; }
    if (m.carrying) {
      // bring it back and drop it at your feet
      m.goal = player.pos;
      if (Math.hypot(m.pos.x - player.pos.x, m.pos.z - player.pos.z) < 2) {
        const dx = player.pos.x - m.pos.x, dz = player.pos.z - m.pos.z; // dropped (tossed) at your feet
        loose.spawn(m.carrying, { x: m.pos.x, y: m.pos.y + 0.5, z: m.pos.z }, { x: dx * 2, y: 2.5, z: dz * 2 }, 0);
        m.carrying = null; m.goal = null; m.parts.carry?.(false);
        sound.mob('wolf', 0.7);
      }
      continue;
    }
    if (m.fetch) {
      if (!loose.items.includes(m.fetch)) { m.fetch = null; m.goal = null; continue; } // someone picked it up
      m.goal = m.fetch.pos;
      if (m.fetch.ground && Math.hypot(m.pos.x - m.fetch.pos.x, m.pos.z - m.fetch.pos.z) < 1.1 && Math.abs(m.pos.y - m.fetch.pos.y) < 1.5) {
        m.carrying = { ...m.fetch.stack };
        loose.remove(m.fetch);
        m.fetch = null; m.parts.carry?.(true);
      }
      continue;
    }
    // look for a stick you've thrown
    const stick = loose.items.find((it) => it.thrown && !mobs.mobs.some((o) => o.fetch === it) && it.pos.distanceTo(m.pos) < 24);
    if (stick) { m.fetch = stick; m.goal = stick.pos; sound.mob('wolf', 0.5); }
  }
  // a cat's morning present
  const hours = (sky.time * 24 + 6) % 24;
  if (catGiftDay !== day && hours > 6.2 && hours < 10) {
    const cat = mobs.mobs.find((m) => m.kind === 'cat' && m.tame && !m.puppet && !m.dying && Math.hypot(m.pos.x - player.pos.x, m.pos.z - player.pos.z) < 32);
    if (cat) {
      catGiftDay = day;
      if (Math.random() < 0.6) {
        const [id, a, b] = CAT_GIFTS[Math.floor(Math.random() * CAT_GIFTS.length)];
        loose.spawn({ id, count: a + Math.floor(Math.random() * (b - a + 1)) }, { x: cat.pos.x, y: cat.pos.y + 0.4, z: cat.pos.z }, { x: 0, y: 2, z: 0 }, 0.5);
        sound.mob('cat', 0.8);
        toast(T`Your cat has left you a present: ${itemName(id)}`, 2500);
      }
    }
  }
}

// ---------- (E6) wolf training ----------
// A tame wolf can learn three things. Guard: it bites harder, and told to stay it keeps watch over the spot.
// Herd: it rounds up the animals around you and drives them to you. Track: it follows a scent (home, your grave,
// a quest, a village...) and leads you there, waiting when you fall behind. Treats teach the start of a skill (two
// stars); the third star only comes from doing the work. A whistle calls every wolf of yours back to you.
const WOLF_SKILLS = [
  ['guard', 'Guard', '🛡', 'bites harder; told to stay, it keeps watch over the spot'],
  ['herd', 'Herd', '🐑', 'rounds up the animals around you and drives them to you'],
  ['track', 'Track', '🐾', 'follows a scent and leads you to it'],
];
const LESSON_XP = 3, LESSON_CAP = 10; // a treat's lesson: +3, but only up to the second star
const HERDABLE = new Set(['duck', 'buffalo', 'alpaca', 'yak', 'pig', 'chicken']);
const TRACK_RANGE = [0, 100, 250, 600];
let wolfAt = null; // the wolf whose panel is open
const cleanWolfName = (t) => String(t).replace(/[\u0000-\u001f\u007f|<>]/g, '').trim().slice(0, 16);
const wolfLabel = (m) => m.petName ?? T`Your wolf`;
const myWolves = () => mobs.mobs.filter((m) => m.kind === 'wolf' && m.tame && !m.puppet && !m.dying);
function trainWolf(m, skill, xp) {
  m.train ??= { guard: 0, herd: 0, track: 0 };
  const was = wolfLevel(m.train[skill]);
  m.train[skill] = Math.min(999, (m.train[skill] ?? 0) + xp);
  const now = wolfLevel(m.train[skill]);
  if (now > was) {
    sound.ding(0.4);
    toast(T`${wolfLabel(m)} gets better at ${WOLF_SKILLS.find(([k]) => k === skill)[1].toLowerCase()}ing: ${'★'.repeat(now)}${'☆'.repeat(3 - now)}`, 2400);
    if (now >= 3) achieve('packleader');
  }
  if (wolfAt === m) renderWolfPanel();
}
function endWolfJob(m) { m.job = null; m.goal = null; m.hold = false; }

// Where your wolf could follow a scent to, nearest first (within its tracking range).
function trackTargets(m) {
  const range = TRACK_RANGE[wolfLevel(m.train?.track)], out = [];
  const add = (x, z, name) => { const d = Math.hypot(x - player.pos.x, z - player.pos.z); if (Number.isFinite(d) && d > 8 && d <= range) out.push({ x, z, name, d }); };
  const home = bedSpawn ?? (world.spawnCache ??= world.generator.findSpawn());
  if (home) add(home.x, home.z, bedSpawn ? 'your bed' : 'where you started');
  for (const g of graves) if (g.x !== null) add(g.x, g.z, 'your grave');
  for (const q of quests) {
    if (q.kind === 'fetch' && !q.found) add(q.spot.x, q.spot.z, `the lost ${itemName(q.item).toLowerCase()}`);
    else if ((q.kind === 'lair' || q.kind === 'dungeon') && !q.got) add(q.spot.x, q.spot.z, `the shrine in ${q.spot.name}`);
  }
  if (oldWays && oldWays.step < 3 && oldWaysStep(oldWays)[1]) { const [x, z, name] = oldWaysStep(oldWays)[1]; add(x, z, name); }
  for (const t of treasures) if (t.placed && !t.found) add(t.x, t.z, 'buried treasure');
  const v = villagesAround(player.pos.x, player.pos.z, range).find((e) => e.d > (e.v.radius ?? 30) + 10);
  if (v) add(v.v.x, v.v.z, v.v.name);
  return out.sort((a, b) => a.d - b.d);
}

function startHerd(m) {
  const lv = wolfLevel(m.train?.herd);
  if (!lv) { toast(T`${wolfLabel(m)} doesn't know how to herd yet: teach it with a treat`, 2000); return; }
  endWolfJob(m); m.sitting = false; m.post = null;
  m.job = { kind: 'herd', t: 90, max: 3 * lv + 1, done: 0, animal: null, at: 0, herded: new Set(), bark: 0 };
  sound.mob('wolf', 0.8);
  toast(T`${wolfLabel(m)} runs off to round up the animals`, 1800);
}
function startTrack(m, t) {
  endWolfJob(m); m.sitting = false; m.post = null;
  m.job = { kind: 'track', x: t.x, z: t.z, name: t.name, t: 900, bark: 0 };
  sound.mob('wolf', 0.8);
  toast(T`${wolfLabel(m)} sniffs the ground, and sets off ${wayTo(player.pos.x, player.pos.z, t.x, t.z)}: follow it to ${t.name}`, 2600);
}
function tickWolves(dt) {
  for (const m of mobs.mobs) {
    if (m.kind !== 'wolf' || !m.job || m.puppet) continue;
    if (m.dying || m.sitting || !m.tame) { endWolfJob(m); continue; }
    const j = m.job;
    j.t -= dt; j.bark -= dt;
    if (j.kind === 'herd') tickHerd(m, j, dt); else tickTrack(m, j);
  }
}
function tickHerd(m, j, dt) {
  const lv = wolfLevel(m.train?.herd), range = 12 + 8 * lv;
  const done = () => {
    toast(j.done ? T`${wolfLabel(m)} has brought in ${j.done} animal${j.done > 1 ? 's' : ''}` : T`${wolfLabel(m)} found nothing to round up`, 2200);
    sound.mob('wolf', 0.6); endWolfJob(m);
  };
  if (j.t <= 0 || j.done >= j.max) { done(); return; }
  let a = j.animal;
  if (a && (a.dying || !mobs.mobs.includes(a) || a === ridingMob || (j.at -= dt) <= 0)) { if (a) { a.drive = null; j.herded.add(a); } a = j.animal = null; }
  if (!a) {
    let best = range;
    for (const o of mobs.mobs) {
      if (!HERDABLE.has(o.kind) || o.tame || o.dying || o === ridingMob || o.spec.horse || j.herded.has(o) || (o.puppet && o.claimed)) continue;
      const dp = Math.hypot(o.pos.x - player.pos.x, o.pos.z - player.pos.z);
      if (dp > 5 && dp < best && Math.abs(o.pos.y - player.pos.y) < 12) { best = dp; a = o; }
    }
    if (!a) { done(); return; }
    j.animal = a; j.at = 25;
  }
  const dx = a.pos.x - player.pos.x, dz = a.pos.z - player.pos.z, dp = Math.hypot(dx, dz) || 1;
  if (dp < 5) { j.done++; j.herded.add(a); a.drive = null; a.brisk = false; a.state = 'idle'; a.timer = 6 + Math.random() * 4; j.animal = null; trainWolf(m, 'herd', 1); return; } // (it settles there a while)
  // get round behind it (away from you, swinging wide rather than barging into it), then push it your way
  const ux = dx / dp, uz = dz / dp, wx = m.pos.x - a.pos.x, wz = m.pos.z - a.pos.z;
  const along = wx * ux + wz * uz, side = wx * uz - wz * ux >= 0 ? 1 : -1;
  const g = along < 1 ? { x: a.pos.x + uz * side * 3 + ux, y: a.pos.y, z: a.pos.z - ux * side * 3 + uz } : { x: a.pos.x + ux * 2, y: a.pos.y, z: a.pos.z + uz * 2 };
  m.goal = g;
  if (along > 0.5 && Math.hypot(wx, wz) < 3.2) {
    if (mobs.take(a)) a.drive = { x: player.pos.x, z: player.pos.z, until: performance.now() + 1500 };
    if (j.bark <= 0) { sound.mob('wolf', 0.5); j.bark = 2.5; }
  }
}
function tickTrack(m, j) {
  const toT = Math.hypot(j.x - m.pos.x, j.z - m.pos.z), dp = Math.hypot(player.pos.x - m.pos.x, player.pos.z - m.pos.z);
  if (toT < 4 || Math.hypot(j.x - player.pos.x, j.z - player.pos.z) < 6) {
    sound.howl();
    toast(T`${wolfLabel(m)} has tracked down ${j.name}!`, 2600);
    trainWolf(m, 'track', 3); achieve('scent'); endWolfJob(m);
    return;
  }
  if (j.t <= 0) { toast(T`${wolfLabel(m)} has lost the scent`, 2000); endWolfJob(m); return; }
  // it waits for you if you fall behind (barking now and then), and sets off again once you catch up
  if (dp > 14) m.hold = true;
  else if (m.hold && dp < 8) m.hold = false;
  if (m.hold) { m.goal = null; m.yaw = Math.atan2(player.pos.x - m.pos.x, player.pos.z - m.pos.z); if (j.bark <= 0) { sound.mob('wolf', 0.6); j.bark = 3; } return; }
  const k = Math.min(6, toT) / toT;
  m.goal = { x: m.pos.x + (j.x - m.pos.x) * k, y: m.pos.y, z: m.pos.z + (j.z - m.pos.z) * k };
}
function blowWhistle() {
  sound.whistle();
  let n = 0;
  for (const m of myWolves()) {
    if (Math.hypot(m.pos.x - player.pos.x, m.pos.z - player.pos.z) > 96) continue;
    endWolfJob(m); m.sitting = false; m.post = null; m.fetch = null; n++;
  }
  toast(n ? (n > 1 ? T`${n} wolves come running` : T`${wolfLabel(myWolves().find((m) => !m.sitting && !m.job))} comes running`) : T`No wolf of yours is near enough to hear it`, 1600);
}

function openWolfPanel(m) {
  wolfAt = m;
  $('wolf-name').value = m.petName ?? '';
  renderWolfPanel();
  $('wolf').classList.remove('hidden');
  paused = true; controls.reset(); document.exitPointerLock?.();
}
function closeWolfPanel() {
  if (wolfAt) {
    const name = cleanWolfName($('wolf-name').value);
    wolfAt.petName = name || null;
  }
  wolfAt = null;
  $('wolf').classList.add('hidden');
  $('wolf-name').blur();
  paused = false;
}
function renderWolfPanel() {
  const m = wolfAt;
  if (!m) return;
  const treats = inventory.count(WOLF_TREAT);
  const rows = $('wolf-skills');
  rows.innerHTML = '';
  for (const [k, label, icon, about] of WOLF_SKILLS) {
    const xp = m.train?.[k] ?? 0, lv = wolfLevel(xp), next = [3, 10, 25][lv];
    const row = document.createElement('div');
    row.className = 'wolf-row';
    row.innerHTML = '<span class="wolf-icon"></span><div class="wolf-skill"><b></b><span class="wolf-stars"></span><small></small><div class="bar"><div></div></div></div>';
    row.querySelector('.wolf-icon').textContent = icon;
    row.querySelector('b').textContent = label;
    row.querySelector('.wolf-stars').textContent = '★'.repeat(lv) + '☆'.repeat(3 - lv);
    row.querySelector('small').textContent = about;
    const prev = [0, 3, 10, 25][lv];
    row.querySelector('.bar > div').style.width = `${next ? Math.round(((xp - prev) / (next - prev)) * 100) : 100}%`;
    const b = document.createElement('button');
    b.className = 'btn small';
    b.textContent = T`Teach (1 treat)`;
    b.disabled = !treats || xp >= LESSON_CAP;
    b.title = xp >= LESSON_CAP ? T`The last star only comes from practice` : treats ? '' : T`You have no wolf treats`;
    b.addEventListener('click', () => teachWolf(m, k));
    row.appendChild(b);
    rows.appendChild(row);
  }
  $('wolf-treats').textContent = T`Treats: ${treats}${treats ? '' : T` (make them from raw fish and wheat)`}`;
  const orders = $('wolf-orders');
  orders.innerHTML = '';
  const order = (text, fn, ok = true) => {
    const b = document.createElement('button');
    b.className = 'btn small'; b.textContent = text; b.disabled = !ok;
    b.addEventListener('click', () => { fn(); closeWolfPanel(); });
    orders.appendChild(b);
  };
  const guard = wolfLevel(m.train?.guard);
  if (m.sitting) order(T`Follow me`, () => { m.sitting = false; m.post = null; toast(T`${wolfLabel(m)} follows you again`, 1500); });
  else order(guard ? T`Stay and guard here` : T`Stay here`, () => { endWolfJob(m); m.sitting = true; m.state = 'idle'; m.post = { x: m.pos.x, y: m.pos.y, z: m.pos.z }; toast(guard ? T`${wolfLabel(m)} stays here and keeps guard` : T`${wolfLabel(m)} sits and waits here`, 1500); });
  order(m.job?.kind === 'herd' ? T`Rounding up…` : T`Round up animals`, () => startHerd(m), wolfLevel(m.train?.herd) > 0 && m.job?.kind !== 'herd');
  if (m.job) order('Stop', () => { endWolfJob(m); toast(T`${wolfLabel(m)} comes back to you`, 1500); });
  const list = $('wolf-track');
  list.innerHTML = '';
  if (!wolfLevel(m.train?.track)) { list.innerHTML = T`<p class="hint">Teach it to track, and it can lead you places.</p>`; return; }
  const ts = trackTargets(m);
  if (!ts.length) { list.innerHTML = T`<p class="hint">There's no scent it can follow from here.</p>`; return; }
  for (const t of ts.slice(0, 8)) {
    const row = document.createElement('div');
    row.className = 'gate-row';
    row.innerHTML = '<span class="wolf-icon">🐾</span><b></b><small></small>';
    row.querySelector('b').textContent = t.name;
    row.querySelector('small').textContent = T`${Math.round(t.d)} blocks ${wayTo(player.pos.x, player.pos.z, t.x, t.z)}`;
    const b = document.createElement('button');
    b.className = 'btn small'; b.textContent = T`Track`;
    b.addEventListener('click', () => { startTrack(m, t); closeWolfPanel(); });
    row.appendChild(b);
    list.appendChild(row);
  }
}
function teachWolf(m, k) {
  if ((m.train?.[k] ?? 0) >= LESSON_CAP || !inventory.count(WOLF_TREAT)) return;
  inventory.remove(WOLF_TREAT, 1);
  sound.eat?.();
  sound.mob('wolf', 0.5);
  trainWolf(m, k, Math.min(LESSON_XP, LESSON_CAP - (m.train?.[k] ?? 0)));
  renderWolfPanel();
}
$('btn-close-wolf').addEventListener('click', closeWolfPanel);
$('wolf').addEventListener('click', (e) => { if (e.target.id === 'wolf') closeWolfPanel(); });
$('wolf-name').addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape' || e.key === 'Enter') closeWolfPanel(); });

// ---------- v26 A: village life ----------
// Villagers go home at dusk and come out again when the bell rings in the morning. Trading with them, and
// selling to them from a market stall, makes a village prosper: every so many deals it builds another house
// (and another villager moves in).
let villageGrowth = new Map(); // "x,z" of the well -> { deals, built: [house, ...] }
let bellDay = -1;
const DEALS_PER_HOUSE = 12;
const villageKey = (v) => `${v.x},${v.z}`;
// The houses a village has built since it was first found go back on its list (the blocks themselves are
// saved with the world like any others).
function villageHouses(v) {
  if (!v || v.grown) return;
  v.grown = true;
  for (const h of villageGrowth.get(villageKey(v))?.built ?? []) if (!v.houses.some((o) => o.x === h.x && o.z === h.z)) v.houses.push({ ...h });
  markHomes(v);
  const t = villageGrowth.get(villageKey(v))?.tavern; // (v50 later 4, and its innkeeper)
  if (t && !t.none) settleTavern(v, t);
}
function growVillage(v, n = 1) {
  if (v.settlement) return; // (your own settlement grows as you build it homes)
  const g = villageEntry(v);
  g.deals += n;
  // (v50 stage 4) a new village builds only once every bed it has is slept in, and one house at a time
  if (v.layout === 2 && (g.site || g.built.some((h) => (h.moved ?? 99) < (h.beds?.length || 1)))) return;
  if (g.deals >= DEALS_PER_HOUSE * (g.built.length + 1) && g.built.length < (v.layout === 2 ? GROW_MAX[v.size] ?? 2 : 6)) {
    if (v.layout === 2) { startSite(v, g); return; }
    const h = buildVillageHouse(v);
    if (h) { g.built.push(h); v.houses.push({ ...h }); toast(T`${v.name} is doing well: the villagers have built a new house`, 3000); }
  }
}
// Find a level, clear patch 16-22 blocks from the well (in loaded ground) and build a house like the others.
function groundAt(x, z) {
  for (let y = H - 2; y > 1; y--) {
    const id = world.get(x, y, z);
    if (id === AIR || !BLOCKS[id]?.solid || isLeaves(id) || id === LOG) { if (id !== AIR && id !== undefined && (isLeaves(id) || id === LOG)) return null; continue; }
    return y;
  }
  return null;
}
function buildVillageHouse(v) {
  if (v.layout === 2) return buildOnPlot(v);
  const base = Math.random() * Math.PI * 2;
  for (let i = 0; i < 24; i++) {
    const a = base + i * 0.9, d = 16 + (i % 4) * 2;
    const hx = Math.round(v.x + Math.cos(a) * d), hz = Math.round(v.z + Math.sin(a) * d);
    if (v.houses.some((o) => Math.hypot(o.x - hx, o.z - hz) < 8) || (v.farm && Math.hypot(v.farm.x - hx, v.farm.z - hz) < 7)) continue;
    let ok = true, hy = null;
    for (let dz = -3; dz <= 3 && ok; dz++) for (let dx = -3; dx <= 3 && ok; dx++) {
      if (!world.chunkAt(hx + dx, hz + dz)) { ok = false; break; }
      const g = groundAt(hx + dx, hz + dz);
      if (g === null || world.isWater(hx + dx, g, hz + dz) || world.isWater(hx + dx, g + 1, hz + dz)) { ok = false; break; }
      if (hy === null && !dx && !dz) hy = g;
    }
    if (!ok) continue;
    hy = groundAt(hx, hz);
    for (let dz = -2; dz <= 2 && ok; dz++) for (let dx = -2; dx <= 2 && ok; dx++) if (Math.abs(groundAt(hx + dx, hz + dz) - hy) > 2) ok = false;
    if (!ok) continue;
    const ddx = v.x - hx, ddz = v.z - hz;
    const door = Math.abs(ddx) > Math.abs(ddz) ? [Math.sign(ddx) * 2, 0] : [0, Math.sign(ddz) * 2];
    const h = { x: hx, y: hy, z: hz, door };
    placeHouse(h);
    return h;
  }
  return null;
}
// (v50) A new village builds on one of the plots it left free by its roads, nearest the well first, if that part
// of the village is loaded and nobody has built over it.
function buildOnPlot(v) {
  for (const p of v.plots) {
    if (p.kind !== 'spare' || v.houses.some((o) => Math.abs(o.x - p.x) < 4 && Math.abs(o.z - p.z) < 4)) continue;
    let ok = true;
    for (let dz = -3; dz <= 3 && ok; dz++) for (let dx = -3; dx <= 3 && ok; dx++) {
      const x = p.x + dx, z = p.z + dz;
      if (!world.chunkAt(x, z)) ok = false;
      else for (let y = p.y + 1; y <= p.y + 4; y++) if (BLOCKS[world.get(x, y, z)]?.solid) { ok = false; break; }
    }
    if (!ok) continue;
    // (v50 stage 2) a home like the village's others, in its materials, with beds
    const b = { kind: 'house', x: p.x, y: p.y, z: p.z, face: p.face, style: houseStyle(v.size, v.biome, Math.random()), size: Math.random() < 0.5 ? 'small' : 'long' };
    withShingles(b); // (F4)
    const out = buildBuilding((x, y, z, id) => world.setBlock(x, y, z, id), b);
    return { x: p.x, y: p.y, z: p.z, door: out.door, beds: out.beds, size: b.size, style: b.style };
  }
  return null;
}
// (v50 stage 4) A new village's house goes up a layer at a time by day, over a few minutes, inside scaffolding at
// its corners, with one of the villagers at work on it. Finished, it stands empty until someone moves in: a bed
// a morning, a family from elsewhere or a baby born (see fillBeds).
const SITE_TIME = 150; // seconds of daylight a house takes to build
const GROW_MAX = { hamlet: 2, village: 3, town: 4, city: 5 }; // houses a village builds, at most
// (what a village will clear off land it builds on: the ground and what grows on it, never anything built there)
const WILD = new Set([AIR, GRASS, DIRT, SAND, STONE, GRAVEL, SNOW, SNOW_GRASS, CLAY, LOG, WATER, SANDSTONE, ICE, COAL_ORE, SALTPETRE_ORE, CACTUS, BERRY_BUSH]);
// (natural ground: what the land is made of, ore showing in a hillside, and what grows on it)
const wildAt = (x, y, z) => { const id = world.get(x, y, z), d = BLOCKS[id]; return WILD.has(id) || isLeaves(id) || isOre(id) || isFlower(id) || (d && !d.solid && !d.light && d.sound === 'leaves'); };
// (v50 stage 4) Once a village has used up its land, it builds out past the ends of its main roads: the road
// goes on (level, in the same stone) and the houses stand either side, as along the rest of it. Not round a city:
// its walls hem it in.
function roadEndPlots(v) {
  if (v.walls) return [];
  const out = [];
  for (const r of v.roads ?? []) {
    if (!r.main) continue;
    const [ux, uz] = r.dir, px = -uz, pz = ux, [ex, ez] = r.to, G = v.grid;
    const L = G ? G.tgt[(ex - G.bx0) + (ez - G.bz0) * G.W] : groundAt(ex, ez);
    if (!Number.isFinite(L)) continue;
    for (const t0 of [1, 10]) for (const s of [-1, 1]) {
      out.push({ x: ex + ux * (t0 + 3) + px * s * 5, y: L, z: ez + uz * (t0 + 3) + pz * s * 5, face: [-px * s, -pz * s],
        road: { x: ex + ux, z: ez + uz, dir: [ux, uz], len: t0 + 6, y: L, id: world.get(ex, L, ez) } });
    }
  }
  return out.sort((a, b) => a.road.len - b.road.len || Math.hypot(a.x - player.pos.x, a.z - player.pos.z) - Math.hypot(b.x - player.pos.x, b.z - player.pos.z));
}
// The columns of a road a site lays, each [x, z].
const roadCells = (rd) => { const out = []; for (let t = 0; t < rd.len; t++) for (let o = -1; o <= 1; o++) out.push([rd.x + rd.dir[0] * t - rd.dir[1] * o, rd.z + rd.dir[1] * t + rd.dir[0] * o]); return out; };
// Whether a column can be built on at height y: loaded, nothing built in the way, ground not far below.
function siteColumnOk(x, y, z) {
  if (!world.chunkAt(x, z)) return false;
  for (let yy = y - 1; yy <= y + 12; yy++) if (!wildAt(x, yy, z) || (yy <= y + 1 && world.isWater(x, yy, z))) return false;
  let y0 = y;
  while (y0 > y - 8 && (world.get(x, y0, z) === AIR || world.isWater(x, y0, z))) y0--;
  return y0 > y - 8;
}
function startSite(v, g) {
  const taken = (p) => v.houses.some((o) => Math.abs(o.x - p.x) < 8 && Math.abs(o.z - p.z) < 8) || (v.buildings ?? []).some((o) => Math.abs(o.x - p.x) < 8 && Math.abs(o.z - p.z) < 8);
  // the plots the plan left free first, then new land beside the roads
  for (const p of [...v.plots.filter((q) => q.kind === 'spare'), ...growthPlots(v), ...roadEndPlots(v)]) {
    if (taken(p)) continue;
    let ok = true;
    for (let dz = -3; dz <= 3 && ok; dz++) for (let dx = -3; dx <= 3 && ok; dx++) if (!siteColumnOk(p.x + dx, p.y, p.z + dz)) ok = false;
    // (a road out to it: over ground that's its own, or the road already laid)
    if (ok && p.road) for (const [x, z] of roadCells(p.road)) if (world.get(x, p.road.y, z) !== p.road.id && !siteColumnOk(x, p.road.y, z)) { ok = false; break; }
    if (!ok) continue;
    g.site = { b: { kind: 'house', x: p.x, y: p.y, z: p.z, face: p.face, style: houseStyle(v.size, v.biome, Math.random()), size: Math.random() < 0.5 ? 'small' : 'long', ...(p.road ? { road: p.road } : {}) }, i: 0, scaf: [] };
    withShingles(g.site.b); // (F4)
    if (Math.hypot(p.x - player.pos.x, p.z - player.pos.z) < 96) toast(T`${v.name} is doing well: the villagers have started building a new house`, 3000);
    return;
  }
}
// The blocks of a house, in the order they go up: each place once (the last word on it), lowest first, and the
// air inside (clearing the plot) before anything.
const siteLists = new WeakMap();
function siteList(site) {
  let list = siteLists.get(site);
  if (list) return list;
  const b = site.b, at = new Map();
  const out = buildBuilding((x, y, z, id) => { const k = `${x},${y},${z}`; at.delete(k); at.set(k, [x, y, z, id]); }, b);
  // first the ground: levelled to the road over the plot (cut down, or built up from below)
  const ground = [], top0 = world.get(b.x, b.y, b.z);
  const top = [GRASS, SAND, SNOW_GRASS, SNOW].includes(top0) ? top0 : GRASS, sub = top === SAND ? SAND : DIRT;
  const level = (x, z, y, id) => {
    for (let yy = y + 12; yy > y; yy--) if (wildAt(x, yy, z) && world.get(x, yy, z) !== AIR) ground.push([x, yy, z, AIR]);
    let y0 = y - 1;
    while (y0 > y - 8 && (world.get(x, y0, z) === AIR || world.isWater(x, y0, z))) y0--;
    for (let yy = y0 + 1; yy < y; yy++) ground.push([x, yy, z, sub]);
    ground.push([x, y, z, id]);
  };
  if (b.road) for (const [x, z] of roadCells(b.road)) if (world.get(x, b.road.y, z) !== b.road.id) level(x, z, b.road.y, b.road.id);
  for (let dz = -3; dz <= 3; dz++) for (let dx = -3; dx <= 3; dx++) level(b.x + dx, b.z + dz, b.y, top);
  list = [...ground, ...[...at.values()].sort((p, q) => ((q[3] === AIR) - (p[3] === AIR)) || p[1] - q[1])];
  list.out = out;
  siteLists.set(site, list);
  return list;
}
let siteCarry = 0;
function tickSite(v, dt) {
  const g = villageGrowth.get(villageKey(v)), site = g?.site;
  if (!site) { v.siteAt = null; return; }
  const b = site.b;
  v.siteAt ??= { x: b.x + b.face[0] * 4 + 0.5, z: b.z + b.face[1] * 4 + 0.5, r: 3, builder: -1 };
  // the builder: one of the grown-ups about (a farmer or fisher if there's one), till the house is done
  if (!mobs.mobs.some((m) => m.home === v && m.folk === v.siteAt.builder && !m.dying)) {
    const about = mobs.mobs.filter((m) => m.home === v && m.role === 'adult' && !m.dying);
    v.siteAt.builder = (about.find((m) => m.profession === 'farmer' || m.profession === 'fisher') ?? about[0])?.folk ?? -1;
  }
  if (mobs.villagerNight()) return;
  for (let dz = -4; dz <= 4; dz += 4) for (let dx = -4; dx <= 4; dx += 4) if (!world.chunkAt(b.x + dx, b.z + dz)) return;
  const list = siteList(site);
  siteCarry += dt * list.length / SITE_TIME;
  let placed = 0;
  while (siteCarry >= 1 && site.i < list.length) {
    siteCarry -= 1;
    const [x, y, z, id] = list[site.i++];
    if (world.get(x, y, z) === id) continue;
    world.setBlock(x, y, z, id);
    placed++;
    // the scaffolding at the back corners climbs with the walls
    if (id !== AIR) for (const s of [-1, 1]) {
      const ax = Math.abs(b.face[1]), az = Math.abs(b.face[0]), sx = b.x + ax * s * 4 - b.face[0] * 4, sz = b.z + az * s * 4 - b.face[1] * 4;
      for (let sy = b.y + 1; sy <= y; sy++) if (world.get(sx, sy, sz) === AIR) { world.setBlock(sx, sy, sz, SCAFFOLD); site.scaf.push([sx, sy, sz]); }
    }
  }
  if (placed && Math.random() < 0.4) {
    const d = Math.hypot(b.x - player.pos.x, b.y - player.pos.y, b.z - player.pos.z);
    if (d < 32) sound.place('wood');
  }
  if (site.i < list.length) return;
  // finished: down come the scaffolds, and the house goes on the village's list, empty
  for (const [x, y, z] of site.scaf) if (world.get(x, y, z) === SCAFFOLD) world.setBlock(x, y, z, AIR);
  const out = list.out, h = { x: b.x, y: b.y, z: b.z, door: out.door, beds: out.beds, size: b.size, style: b.style, moved: 0 };
  g.built.push(h);
  v.houses.push({ ...h });
  g.site = null; v.siteAt = null;
  g.fillDay = day;
  if (Math.hypot(b.x - player.pos.x, b.z - player.pos.z) < 96) toast(T`The new house in ${v.name} is finished. It's waiting for someone to move in`, 3200);
}
// A bed a morning in a house the village has built: whoever's bed it is (see villageFolk) moves in, or is born.
function fillBeds(v) {
  const g = villageGrowth.get(villageKey(v));
  if (!g?.built?.length) return;
  g.fillDay ??= day;
  while (g.fillDay < day) {
    g.fillDay++;
    const h = g.built.find((o) => (o.moved ?? 99) < (o.beds?.length || 1));
    if (!h) { g.fillDay = day; return; }
    h.moved++;
    const vh = v.houses.find((o) => o.x === h.x && o.z === h.z);
    if (vh) vh.moved = h.moved;
    const folk = villageFolk(v, g.grown), f = folk.filter((o) => o.house === vh).at(-1);
    if (f?.role === 'child') f.youth = CHILD_TIME; // (a newborn: the longest to grow up)
    if (Math.hypot(v.x - player.pos.x, v.z - player.pos.z) < 96 && f) {
      toast(f.role === 'child' ? T`A baby has been born in ${v.name}` : h.moved === 1 ? T`A family has moved into the new house in ${v.name}` : T`Someone new has come to live in ${v.name}`, 3000);
    }
  }
}
function placeHouse({ x, y, z, door }) {
  const set = (bx, by, bz, id) => world.setBlock(bx, by, bz, id);
  for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) {
    const wx = x + dx, wz = z + dz, edge = Math.abs(dx) === 2 || Math.abs(dz) === 2, corner = Math.abs(dx) === 2 && Math.abs(dz) === 2;
    for (let yy = y - 1; yy > y - 6; yy--) { const id = world.get(wx, yy, wz); if (id !== AIR && BLOCKS[id]?.solid && !world.isWater(wx, yy, wz)) break; set(wx, yy, wz, COBBLE); }
    set(wx, y, wz, edge ? COBBLE : PLANKS);
    for (let k = 1; k <= 3; k++) set(wx, y + k, wz, corner ? LOG : edge ? (k === 2 && (dx === 0 || dz === 0) ? GLASS_PANE : PLANKS) : AIR);
    set(wx, y + 4, wz, PLANKS);
    set(wx, y + 5, wz, edge ? AIR : slabId(0));
    for (let k = 6; k <= 8; k++) if (world.get(wx, y + k, wz) !== AIR && !BLOCKS[world.get(wx, y + k, wz)]?.solid) set(wx, y + k, wz, AIR);
  }
  const dx = x + door[0], dz = z + door[1], facing = door[1] ? 0 : 1;
  set(dx, y + 1, dz, doorId(facing, false, false));
  set(dx, y + 2, dz, doorId(facing, false, true));
  const bx = x - Math.sign(door[0]), bz = z - Math.sign(door[1]);
  const tw = door[0] > 0 ? 0 : door[0] < 0 ? 1 : door[1] > 0 ? 2 : 3;
  set(bx, y + 2, bz, TORCH_WALL_W + tw);
  const side = door[0] ? [0, 1] : [1, 0];
  set(x + side[0], y + 1, z + side[1], FURN_TABLE);
  set(x - side[0], y + 1, z - side[1], CHEST);
  // a path of gravel out of the door
  for (let k = 1; k <= 3; k++) {
    const px = dx + Math.sign(door[0]) * k, pz = dz + Math.sign(door[1]) * k, g = groundAt(px, pz);
    if (g !== null && [GRASS, DIRT].includes(world.get(px, g, pz))) set(px, g, pz, GRAVEL);
  }
}
// What villagers pay at a stall: [how many they take, coins]. Food by how filling it is, metal well, and
// building stuff cheaply.
function stallPrice(id) {
  if (isFine(id)) return [1, 4]; // (v28: the pick of the harvest)
  if (id === FINE_WINE || id === AGED_CHEESE || id === PEARL || id === VINTAGE_CIDER || id === FINE_BERRY_WINE) return [1, 6];
  if (id === OLD_WHISKY) return [1, 7]; // (v35)
  if (id === WHISKY) return [1, 4]; // the best things villagers can buy
  if (id === WINE || id === CHEESE || id === CIDER || id === BERRY_WINE) return [1, 3];
  if (ITEMS[id]?.treat) return [1, 3]; // (v34) villagers love a treat
  const food = foodValue(id);
  if (food) return food >= 6 ? [1, 2] : food >= 3 ? [1, 1] : [2, 1];
  if (id === GOLD_INGOT || id === STARSTEEL_INGOT) return [1, 5];
  if (/Ingot$/.test(ITEMS[id]?.name ?? '')) return [1, 2];
  if (id === COIN) return null;
  if (isBlock(id)) return [8, 1];
  return [4, 1];
}
const STALL_REACH = 9;
let stallTimer = 0;
// A villager near a stall, in the daytime, buys one lot of whatever is on it every so often and pays into it.
function tickStalls(dt) {
  stallTimer -= dt;
  if (stallTimer > 0) return;
  stallTimer = 2;
  if (mobs.villagerNight()) return;
  for (const [k, st] of stations.map) {
    if (st.kind !== 'stall') continue;
    st.sellIn = (st.sellIn ?? 18) - 2;
    if (st.sellIn > 0) continue;
    const [x, y, z] = k.split(',').map(Number);
    if (Math.hypot(x - player.pos.x, z - player.pos.z) > 96) continue;
    const buyer = mobs.mobs.find((m) => m.spec.villager && !m.indoors && !m.dying && Math.hypot(m.pos.x - x - 0.5, m.pos.z - z - 0.5) < STALL_REACH);
    if (!buyer) continue;
    const i = st.inputs.findIndex((s2) => s2 && s2.id !== COIN && stallPrice(s2.id));
    if (i < 0) continue;
    const stack = st.inputs[i], [n, coins0] = stallPrice(stack.id), coins = coins0 * (festivalToday() ? 2 : 1); // festival days pay double
    if (stack.count < n) continue;
    // room for the coins?
    const ci = st.inputs.findIndex((s2) => s2 && s2.id === COIN && s2.count + coins <= maxStack(COIN));
    const free = ci >= 0 ? ci : (stack.count === n ? i : st.inputs.findIndex((s2) => !s2));
    if (free < 0) continue;
    stack.count -= n;
    if (!stack.count) st.inputs[i] = null;
    if (st.inputs[free]?.id === COIN) st.inputs[free].count += coins; else st.inputs[free] = { id: COIN, count: coins };
    st.sellIn = 14 + Math.random() * 10;
    buyer.heading = Math.atan2(x + 0.5 - buyer.pos.x, z + 0.5 - buyer.pos.z); buyer.yaw = buyer.heading; buyer.state = 'idle'; buyer.timer = 2;
    const d = Math.hypot(x - player.pos.x, y - player.pos.y, z - player.pos.z);
    if (d < 20) { sound.mob('villager', 0.6 * (1 - d / 20)); sound.pop(); }
    if (openStationAt && openStationAt.x === x && openStationAt.y === y && openStationAt.z === z) renderStation?.();
    if (buyer.home) { growVillage(buyer.home); addRep(buyer.home, 0.5); }
  }
}
// The bell, first thing in the morning: the villagers come out.
function tickVillages(dt) {
  world.day = day;
  const hours = (sky.time * 24 + 6) % 24;
  mobs.hour = hours;
  const v = world.generator.nearestVillage(player.pos.x, player.pos.z, 1);
  if (v) villageHouses(v);
  if (v?.layout === 2) { tickSite(v, dt); if (!mobs.villagerNight()) fillBeds(v); }
  if (v) { tickRoadside(v); tickTavern(v); } // (v50 polish: in the old villages too)
  if (v && bellDay !== day && hours > 6.05 && hours < 9) {
    bellDay = day;
    const d = Math.hypot(v.x + 2 - player.pos.x, v.z - player.pos.z);
    const fest = festivalToday();
    if (d < 64) { sound.ding(Math.max(0.15, 1 - d / 64)); setTimeout(() => sound.ding(Math.max(0.15, 1 - d / 64) * 0.8), 700); toast(fest ? T`The bell rings in ${v.name}: it's the ${fest.name}! Stalls and requests pay double today, and there are fireworks after dark` : T`The bell rings in ${v.name}: the villagers are up and about`, fest ? 4000 : 2600); }
  }
  mobs.festival = !!festivalToday();
  if (v) tickFestival(v, hours, dt);
  tickStalls(dt);
}

// ---------- v50 (later 3): signposts and wagons ----------
// Where each main road leaves a new village a signpost stands, pointing the way to the villages nearest it (any
// signpost you put up does the same). On each village's square waits a wagon that takes you to any village you've
// been to, for a few coins: time passes on the road, as it would if you'd walked.
let visited = []; // [{ key, name, x, z }]: the new villages you've been to
// Other villages near (x, z), nearest first: [{ v, d, dir }] (up to 600 blocks).
function villagesAround(x, z, maxD = 600) {
  const g = world.generator, out = [], R = Math.ceil(maxD / 64), rx0 = Math.floor(x / 64), rz0 = Math.floor(z / 64);
  for (let rz = rz0 - R; rz <= rz0 + R; rz++) for (let rx = rx0 - R; rx <= rx0 + R; rx++) {
    const h = g.villageHead(rx, rz);
    if (!h) continue;
    const d = Math.hypot(h.x - x, h.z - z);
    if (d <= maxD) out.push([rx, rz, d]);
  }
  return out.sort((a, b) => a[2] - b[2]).map(([rx, rz, d]) => ({ v: g.villageAt(rx, rz), d })).filter((e) => e.v);
}
const wayTo = (fx, fz, tx, tz) => POINT_NAMES[pointOf(tx - fx, tz - fz)];
function readSignpost(x, z) {
  const here = world.generator.nearestVillage(x, z, 1), inHere = here && Math.hypot(here.x - x, here.z - z) < (here.radius ?? 30) + 12;
  const near = villagesAround(x, z).filter((e, i, all) => !(inHere && e.v.name === here.name) && all.findIndex((o) => o.v.name === e.v.name) === i).slice(0, 4); // (the nearest of any name)
  sound.click();
  if (!near.length) { toast(T`The signpost's arms are blank: there are no villages within 600 blocks of here`, 2600); return; }
  const arms = near.map((e) => `${e.v.name}, ${Math.round(e.d / 10) * 10} blocks ${wayTo(x, z, e.v.x, e.v.z)}`).join(' · ');
  toast(T`${inHere ? `${here.name} · ` : ''}Signpost: ${arms}`, 4500);
}
// Where a village's signposts go: just off the side of each main road where it runs out (outside the gate of a
// walled city), its arm pointing out along the road. [{ i, x, z, f }]
function postSpots(v) {
  const out = [];
  // (v50 polish) an old village has no roads: its one signpost stands a few steps from the well
  if (v.layout !== 2) return [{ i: 0, f: 0, cells: [[v.x + 4, v.z], [v.x - 4, v.z], [v.x, v.z + 4], [v.x, v.z - 4], [v.x + 4, v.z + 2], [v.x - 4, v.z - 2]] }];
  (v.roads ?? []).forEach((r, i) => {
    if (!r.main) return;
    const [ux, uz] = r.dir, f = FACING_DIRS.findIndex(([a, b]) => a === ux && b === uz);
    const gate = v.walls?.gates.find((gt) => gt.dir[0] === ux && gt.dir[1] === uz);
    // (just past the end, or if that's water or a cliff, a step or two back along it, on open ground)
    const cells = [];
    for (const back of gate ? [-4, -5, -3] : [-1, 0, 1, 2, 3]) {
      const bx = (gate ?? { x: r.to[0] }).x - ux * back, bz = (gate ?? { z: r.to[1] }).z - uz * back;
      for (const s of [1, -1]) {
        const x = bx - uz * 2 * s, z = bz + ux * 2 * s, G = v.grid, gi = G && x - G.bx0, gj = G && z - G.bz0;
        const k = G && gi >= 0 && gj >= 0 && gi < G.W && gj < G.W ? G.kind[gi + gj * G.W] : K_NONE;
        if (k === K_NONE || k === K_EDGE) cells.push([x, z]);
      }
    }
    out.push({ i, f, cells });
  });
  return out;
}
// The wagon stands on the square, along one side, two blocks long: on a side with no road out if there is one.
function wagonSpots(v) {
  // (v50 polish) in an old village, on the open ground round the well, if it's level there
  if (!v.plaza) {
    const out = [];
    for (const d of [7, 6, 8]) for (const [dx, dz] of [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, 1], [-1, -1], [1, -1]]) {
      const x = v.x + dx * d, z = v.z + dz * d, f = FACING_DIRS.findIndex(([a, b]) => a === -dz && b === dx) ?? 0;
      const [fx, fz] = FACING_DIRS[Math.max(0, f)], y = loadedAt(x, z) ? groundAt(x, z) : null;
      if (y != null && groundAt(x + fx, z + fz) === y) out.push({ x, y, z, f: Math.max(0, f) });
    }
    return out;
  }
  const P = v.plaza, ps = (P.x1 - P.x0) / 2, out = [];
  const roadOut = (d) => (v.roads ?? []).some((r) => r.main && r.dir[0] === d[0] && r.dir[1] === d[1]);
  const sides = [[1, 0], [-1, 0], [0, 1], [0, -1]].sort((a, b) => roadOut(a) - roadOut(b));
  for (const [dx, dz] of sides) {
    const wx = -dz, wz = dx, f = FACING_DIRS.findIndex(([a, b]) => a === wx && b === wz);
    for (const a of [0, -1, 1, -2, 2, -3, 3]) {
      if (roadOut([dx, dz]) && Math.abs(a) <= 2 && Math.abs(a + 1) <= 2) continue; // (not across the road's mouth)
      for (const back of [ps - 1, ps - 2]) {
        if (back < 2) continue;
        out.push({ x: v.x + dx * back + wx * a, y: P.y, z: v.z + dz * back + wz * a, f });
      }
    }
  }
  return out;
}
const loadedAt = (x, z) => !!world.chunkAt(x, z);
// Whether a village's square (an old village's middle) is loaded.
const squareLoaded = (v) => (v.plaza ? loadedAt(v.plaza.x0, v.plaza.z0) && loadedAt(v.plaza.x1, v.plaza.z1) : loadedAt(v.x - 10, v.z - 10) && loadedAt(v.x + 10, v.z + 10));
// (v50 polish) Playing together, the village's signposts, wagon and tavern are put up by the game that runs its
// middle (and go to everyone from there, as a player's own building does); the others find them already there.
function putUp(list) {
  net.capture++;
  try { for (const [x, y, z, id] of list) world.setBlock(x, y, z, id); } finally { net.capture--; }
}
const isWagonId = (id) => id >= WAGON && id < WAGON + 4;
// ---------- (v50 polish) the big wagon and its animal ----------
// The wagon on the square is two blocks wide, three long and two high (see BIG_WAGON), with a horse between its
// shafts: a yak in the cold or up in the mountains, a camel in the desert. g.wagon is [x, y, z, facing] of its
// back corner, on the ground. Where there isn't room for it, the small wagon of before stands there instead.
const isBigWagonId = (id) => id >= BIG_WAGON && id < BIG_WAGON + BIG_WAGON_PARTS * 4;
const bigWagonPart = (id) => Math.floor((id - BIG_WAGON) / 4);
// Its cells [x, y, z, id], standing at w (its back corner, w.y the ground under it).
function bigWagonCells(w) {
  const [fx, fz] = FACING_DIRS[w.f], [sx, sz] = FACING_DIRS[(w.f + 3) % 4], out = [];
  for (let k = 0; k < BIG_WAGON_PARTS; k++) {
    const i = k % 2, j = Math.floor(k / 2) % 3, l = Math.floor(k / 6);
    out.push([w.x + sx * i + fx * j, w.y + 1 + l, w.z + sz * i + fz * j, BIG_WAGON + k * 4 + w.f]);
  }
  return out;
}
// Whether it fits at w, the animal's two blocks in front included: level, clear ground, nothing right beside it,
// on the square (where there is one) and not across the mouth of a road. `gone`: cells to count as empty.
function bigWagonFits(v, w, gone) {
  const [fx, fz] = FACING_DIRS[w.f], [sx, sz] = FACING_DIRS[(w.f + 3) % 4], cols = [];
  for (let j = 0; j < 5; j++) for (let i = 0; i < 2; i++) cols.push([w.x + sx * i + fx * j, w.z + sz * i + fz * j]);
  const own = new Set(cols.map(([x, z]) => `${x},${z}`));
  // (flowers don't count: it stands among them)
  const empty = (x, y, z) => { const id = world.get(x, y, z); return id === AIR || isFlower(id) || !!gone?.has(`${x},${y},${z}`); };
  const P = w.road ? null : v.plaza;
  if (w.road && v.plaza && cols.some(([x, z]) => x >= v.plaza.x0 && x <= v.plaza.x1 && z >= v.plaza.z0 && z <= v.plaza.z1)) return false;
  // (the way from each road in across the square to the well stays open; and by a road, not on it)
  const mouth = (x, z) => (v.roads ?? []).some((r) => {
    if (!r.main) return false;
    const [dx, dz] = r.dir, b = (x - v.x) * dx + (z - v.z) * dz, a = (x - v.x) * -dz + (z - v.z) * dx;
    return b >= 2 && Math.abs(a) <= 1;
  });
  for (const [x, z] of cols) {
    if (!loadedAt(x, z)) return false;
    if (P && (x < P.x0 || x > P.x1 || z < P.z0 || z > P.z1 || mouth(x, z))) return false;
    if (w.road && roadAt(v, x, z)) return false;
    const g = world.get(x, w.y, z);
    if (!world.isSolid(x, w.y, z) || BLOCKS[g]?.liquid || isWagonId(g) || isBigWagonId(g)) return false;
    if (!empty(x, w.y + 1, z) || !empty(x, w.y + 2, z) || (!w.road && !empty(x, w.y + 3, z))) return false;
    if (!w.road) for (const [ox, oz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (!own.has(`${x + ox},${z + oz}`) && !empty(x + ox, w.y + 1, z + oz)) return false;
    }
    // (off the square: in the open, under the sky, not squeezed in by walls or in front of anybody's door)
    if (w.road) {
      if (world.skyAt(x, w.y + 3, z) < 15) return false;
      for (const [ox, oz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!own.has(`${x + ox},${z + oz}`) && world.isSolid(x + ox, w.y + 1, z + oz)) return false;
      for (let oz = -2; oz <= 2; oz++) for (let ox = -2; ox <= 2; ox++) if (isDoor(world.get(x + ox, w.y + 1, z + oz))) return false;
    }
  }
  return true;
}
// The spots to try: each of the small wagon's, either way round, and (on a square) right on its edge too.
function bigWagonSpots(v) {
  const out = [];
  for (const w of wagonSpots(v)) {
    const at = [w];
    if (v.plaza) {
      const P = v.plaza, ps = (P.x1 - P.x0) / 2, dx = Math.sign(w.x - v.x), dz = Math.sign(w.z - v.z), [fx, fz] = FACING_DIRS[w.f];
      // (moved out to the edge, across the way it runs)
      const ox = fx ? 0 : dx, oz = fz ? 0 : dz;
      if (Math.abs(w.x + ox - v.x) <= ps && Math.abs(w.z + oz - v.z) <= ps) at.unshift({ ...w, x: w.x + ox, z: w.z + oz });
    }
    for (const a of at) out.push(a, { ...a, f: (a.f + 2) % 4 });
  }
  // (no room on the square: then beside one of the main roads out, between the houses, a little way along)
  for (const r of v.roads ?? []) {
    if (!r.main || !r.from || !r.to) continue;
    const [ux, uz] = r.dir, [px, pz] = [-uz, ux], len = Math.abs(r.to[0] - r.from[0]) + Math.abs(r.to[1] - r.from[1]);
    for (let t = 1; t < len; t++) for (const s of [1, -1]) {
      const x = r.from[0] + ux * t + px * s * 2, z = r.from[1] + uz * t + pz * s * 2;
      const y = loadedAt(x, z) ? groundAt(x, z) : null;
      if (y == null) continue;
      const f = (FACING_DIRS.findIndex(([a, b]) => a === px * s && b === pz * s) + 1) % 4;
      out.push({ x, y, z, f, road: true });
    }
  }
  // (and failing that, anywhere level round about, nearest the well first)
  const R = Math.max(12, (v.radius ?? 24) - 4), P = v.plaza, ring = [];
  for (let dz = -R; dz <= R; dz++) for (let dx = -R; dx <= R; dx++) {
    const x = v.x + dx, z = v.z + dz, d = Math.hypot(dx, dz);
    if (d > R || d < 5 || (P && x >= P.x0 - 1 && x <= P.x1 + 1 && z >= P.z0 - 1 && z <= P.z1 + 1)) continue;
    ring.push([d, x, z]);
  }
  ring.sort((a, b) => a[0] - b[0]);
  for (const [, x, z] of ring) {
    const y = loadedAt(x, z) ? groundAt(x, z) : null;
    if (y != null && Math.abs(y - (P ? P.y : v.y)) <= 2) for (let f = 0; f < 4; f++) out.push({ x, y, z, f, road: true });
  }
  return out;
}
// Whether (x, z) is on one of a village's roads (they're three wide).
function roadAt(v, x, z) {
  return (v.roads ?? []).some((r) => {
    if (!r.from || !r.to) return false;
    const [ux, uz] = r.dir, t = (x - r.from[0]) * ux + (z - r.from[1]) * uz, o = (x - r.from[0]) * -uz + (z - r.from[1]) * ux;
    const len = Math.abs(r.to[0] - r.from[0]) + Math.abs(r.to[1] - r.from[1]);
    return t >= -1 && t <= len + 1 && Math.abs(o) <= 1;
  });
}
// Put up the big wagon if there's room, taking the place of `old` (the small wagon's two cells) if given.
function placeBigWagon(v, g, old) {
  const gone = new Set((old ?? []).map(([x, y, z]) => `${x},${y},${z}`));
  for (const w of bigWagonSpots(v)) {
    if (!bigWagonFits(v, w, gone)) continue;
    putUp([...(old ?? []).map(([x, y, z]) => [x, y, z, AIR]), ...bigWagonCells(w)]);
    g.wagon = [w.x, w.y + 1, w.z, w.f];
    return true;
  }
  return false;
}
// The animal between the shafts: by the land the village stands in.
function teamKind(x, y, z) {
  const b = world.generator.biomeAt(x, z);
  if (b === 'desert') return 'camel';
  return b === 'tundra' || y >= SNOW_LINE - 8 ? 'yak' : 'horse';
}
const TEAM_REAR = { horse: 0.76, yak: 0.84, camel: 0.74 }; // (from its middle back to its tail, where the shafts end)
const teams = new Map(); // village key -> { model, kind, x, y, z, yaw, t }
function setTeam(v, g) {
  const key = villageKey(v), have = teams.get(key);
  const w = g.wagon, big = w && w[1] >= 0 && loadedAt(w[0], w[2]) && world.get(w[0], w[1], w[2]) === BIG_WAGON + w[3];
  if (have && (!big || have.w.join() !== w.join())) { have.model.dispose(scene); teams.delete(key); }
  if (!big || teams.has(key)) return;
  const [fx, fz] = FACING_DIRS[w[3]], [sx, sz] = FACING_DIRS[(w[3] + 3) % 4];
  const kind = teamKind(w[0], w[1], w[2]), spec = SPECIES[kind], h = Math.abs([...key].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7));
  const model = creatureModel(kind, spec.coats ? { coat: spec.coats[h % spec.coats.length] } : {});
  // (a collar, and traces back along its sides to the shafts)
  const { root } = model, body = { horse: [0.72, 1.12, 0.62, 1.55], yak: [1.12, 1.05, 0.8, 1.3], camel: [0.8, 1.35, 0.72, 1.55] }[kind];
  model.box(root, [0.56, 0.5, 0.14], 0x3a2414, [0, body[3], body[2]]);
  for (const s of [-1, 1]) model.box(root, [0.05, 0.07, 1.5], 0x2a1a10, [s * (body[0] / 2 + 0.04), body[1] - 0.05, -0.05]);
  const ahead = 1.5 + TEAM_REAR[kind];
  const x = w[0] + 0.5 + sx * 0.5 + fx * (1 + ahead), z = w[2] + 0.5 + sz * 0.5 + fz * (1 + ahead);
  root.position.set(x, w[1], z);
  root.rotation.y = Math.atan2(fx, fz);
  scene.add(root);
  teams.set(key, { model, kind, w: [...w], x, y: w[1], z, t: h % 100 });
}
// Every frame: light them as the creatures are, let them shift about a little, and let go of the far ones.
function tickTeams(dt) {
  const L = { day: lightUniforms.uDay.value, flicker: lightUniforms.uFlicker.value, ambient: lightUniforms.uAmbient.value };
  for (const [key, tm] of teams) {
    if (Math.hypot(tm.x - player.pos.x, tm.z - player.pos.z) > 200 || !loadedAt(tm.x, tm.z)) { tm.model.dispose(scene); teams.delete(key); continue; }
    const x = Math.floor(tm.x), y = Math.min(H - 1, Math.floor(tm.y + 1.2)), z = Math.floor(tm.z);
    const sun = L.day * skyBrightness(world.skyAt(x, y, z)), t = lightBrightness(world.lightAt(x, y, z)) * L.flicker;
    tm.model.material.color.setRGB(Math.max(sun, t, L.ambient), Math.max(sun, t * 0.86, L.ambient), Math.max(sun, t * 0.66, L.ambient));
    tm.t += dt;
    const p = tm.model.parts;
    if (p.head) p.head.rotation.x = 0.12 + Math.sin(tm.t * 0.6) * 0.1 + Math.max(0, Math.sin(tm.t * 0.23) - 0.8) * 2; // (and now and then a nod)
    if (p.tail) p.tail.rotation.z = Math.sin(tm.t * 1.7) * 0.25;
  }
}
function tickRoadside(v) {
  const g = villageEntry(v), key = villageKey(v), mine = ownsSpot(v.x, v.z);
  if (Math.hypot(v.x - player.pos.x, v.z - player.pos.z) < (v.radius ?? 30) && !visited.some((e) => e.key === key)) {
    visited.push({ key, name: v.name, x: v.x, z: v.z });
    if (visited.length > 200) visited.shift();
  }
  g.posts ??= [];
  for (const sp of postSpots(v)) {
    if (g.posts.includes(sp.i)) continue;
    let done = false;
    if (sp.cells.some(([x, z]) => !loadedAt(x, z))) continue;
    // (one already there: put up by another player's game)
    if (sp.cells.some(([x, z]) => { const y = groundAt(x, z); return y != null && [y, y + 1].some((yy) => BLOCKS[world.get(x, yy, z)]?.signpost); })) { g.posts.push(sp.i); continue; }
    if (!mine) continue;
    for (const [x, z] of sp.cells) {
      const y = groundAt(x, z);
      if (y == null || BLOCKS[world.get(x, y, z)]?.liquid || world.get(x, y + 1, z) !== AIR || world.get(x, y + 2, z) !== AIR) continue;
      putUp([[x, y + 1, z, SIGNPOST + sp.f]]);
      done = true;
      break;
    }
    if (done !== null) g.posts.push(sp.i); // (put up, or no room for it: either way, not tried again)
  }
  // (v50 polish) the small wagon of before gives way to the big one, where there's room; and where another
  // player's game did that, or put up the big one, look again
  const W = g.wagon;
  if (W && W[1] >= 0 && loadedAt(W[0], W[2]) && squareLoaded(v)) {
    const id = world.get(W[0], W[1], W[2]);
    if (isWagonId(id)) {
      const [fx, fz] = FACING_DIRS[id - WAGON];
      if (mine && !wagonTried.has(key) && wagonRoomLoaded(v) && world.get(W[0] + fx, W[1], W[2] + fz) === WAGON_FRONT + id - WAGON) {
        wagonTried.add(key);
        placeBigWagon(v, g, [[W[0], W[1], W[2]], [W[0] + fx, W[1], W[2] + fz]]);
      }
    } else if (!isBigWagonId(id)) g.wagon = null;
  }
  if (!g.wagon && squareLoaded(v)) {
    // (looking all round takes a while: once a second will do)
    const now = performance.now();
    if (now - (wagonLook.get(key) ?? -1e9) < 1000) return;
    wagonLook.set(key, now);
    const spots = wagonSpots(v);
    for (const w of spots) for (const dy of [0, 1]) {
      const id = world.get(w.x, w.y + dy, w.z);
      if (!g.wagon && isWagonId(id)) g.wagon = [w.x, w.y + dy, w.z, id - WAGON]; // (already there)
    }
    // (one already there; beside a road, the ground's height there is the wagon's top: look down)
    for (const w of bigWagonSpots(v)) for (let y = w.y + 1; y >= w.y - (w.road ? 3 : 0) && !g.wagon; y--) {
      const id = world.get(w.x, y, w.z);
      if (isBigWagonId(id) && bigWagonPart(id) === 0) g.wagon = [w.x, y, w.z, (id - BIG_WAGON) % 4];
    }
    if (g.wagon || !mine) { setTeam(v, g); return; }
    if (placeBigWagon(v, g)) { setTeam(v, g); return; }
    if (!wagonRoomLoaded(v)) return; // (the roads out aren't all there yet to look along)
    const free = (x, y, z) => world.get(x, y + 1, z) === AIR && world.get(x, y + 2, z) === AIR && world.isSolid(x, y, z) && !BLOCKS[world.get(x, y, z)]?.liquid;
    for (const w of spots) {
      const [fx, fz] = FACING_DIRS[w.f];
      if (!free(w.x, w.y, w.z) || !free(w.x + fx, w.y, w.z + fz)) continue;
      // (and nothing standing right beside it: a stall, a lamp, the well)
      let clear = true;
      for (const [cx, cz] of [[w.x, w.z], [w.x + fx, w.z + fz]]) for (const [ox, oz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const id = world.get(cx + ox, w.y + 1, cz + oz);
        if (id !== AIR && !(cx + ox === w.x && cz + oz === w.z) && !(cx + ox === w.x + fx && cz + oz === w.z + fz)) clear = false;
      }
      if (!clear) continue;
      putUp([[w.x, w.y + 1, w.z, WAGON + w.f], [w.x + fx, w.y + 1, w.z + fz, WAGON_FRONT + w.f]]);
      g.wagon = [w.x, w.y + 1, w.z, w.f];
      break;
    }
    g.wagon ??= [0, -1, 0, 0]; // (no room for one)
  }
  setTeam(v, g);
}
// Whether the land round a village (as far as the big wagon might stand beside a road) is loaded.
const wagonRoomLoaded = (v) => { const r = Math.max(8, (v.radius ?? 30) - 6); return [[-1, -1], [1, -1], [-1, 1], [1, 1]].every(([a, b]) => loadedAt(v.x + a * r, v.z + b * r)); };
const wagonTried = new Set(); // (the villages whose small wagon has had its chance to become a big one, this time)
const wagonLook = new Map(); // (when each village was last looked round for room for its wagon)
// The wagon's fare and time on the road (in hours) for d blocks.
const wagonFare = (d, from) => tradeCost(Math.max(2, Math.round(d / 60)), from);
const wagonHours = (d) => Math.max(1, Math.round(d / 120));
let wagonFrom = null;
function openWagon(x, z) {
  const v = world.generator.nearestVillage(x, z, 1);
  if (!v || paused || dead) return;
  wagonFrom = v;
  paused = true; controls.reset(); document.exitPointerLock?.();
  renderWagon();
  $('wagon').classList.remove('hidden');
}
function closeWagon() { $('wagon').classList.add('hidden'); wagonFrom = null; paused = false; }
function renderWagon() {
  const v = wagonFrom, list = $('wagon-list');
  $('wagon-title').textContent = T`The ${v.name} wagon`;
  list.innerHTML = '';
  const dests = visited.filter((e) => e.key !== villageKey(v)).map((e) => ({ ...e, d: Math.hypot(e.x - v.x, e.z - v.z) })).sort((a, b) => a.d - b.d);
  $('wagon-hint').textContent = dests.length ? T`"Where to? I go anywhere you've been, by the roads. Time passes on the way, mind."`
    : T`"I only go to places you know. Come back once you've been to another village!"`;
  for (const e of dests) {
    const guard = quests.some((q) => q.kind === 'escort' && q.to.key === e.key); // (riding guard: you go free)
    const fare = guard ? 0 : wagonFare(e.d, v), hours = wagonHours(e.d), have = inventory.count(COIN) >= fare;
    const row = document.createElement('div');
    row.className = 'recipe';
    row.innerHTML = `<span class="ing${have ? '' : T` missing`}" title="${itemName(COIN)}"><img src="${icons[COIN]}" alt="">${fare}</span><span class="arrow">→</span>` +
      `<span class="name"></span>`;
    row.querySelector('.name').innerHTML = T`<b></b> <small>${Math.round(e.d / 10) * 10} blocks ${wayTo(v.x, v.z, e.x, e.z)} · ${hours} hour${hours > 1 ? 's' : ''}${guard ? T` · riding guard 🛡` : ''}</small>`;
    row.querySelector('b').textContent = e.name;
    const b = document.createElement('button');
    b.className = 'btn'; b.textContent = T`Travel`; b.disabled = !have;
    b.addEventListener('click', () => travelTo(e, fare, hours));
    row.appendChild(b);
    list.appendChild(row);
  }
}
// Time passing while you're away (on the road): the clock, and the world's slow work, as when you sleep.
function passTime(hours) {
  const secs = (hours / 24) * DAY_LENGTH;
  let t = sky.time + hours / 24;
  while (t >= 1) { t -= 1; day++; caneToday = 0; }
  sky.time = t;
  applySeason();
  skillQuiet = true;
  try { stations.tick(secs, world, setStationLit, powerAt, boostAt, crafterRecipe); } finally { skillQuiet = false; }
  tickLamps(secs);
  const steps = Math.max(1, Math.ceil(secs / 60));
  for (let i = 0; i < steps; i++) world.tickPlants(secs / steps);
}
// (village polish 3) Now and then something happens on the road, more likely the longer the trip: an ambush
// halfway (you're set down to fight it off, then the wagon goes on), a cracked wheel (your planks mend it, or it
// costs two hours), a pedlar sharing the road, or a passenger with a rumour. Riding guard for a bounty, the
// ambush is certain. (Playing together, nothing comes out of the ditch, and no time is lost.)
const PEDLAR_GIFTS = [[BREAD, 2], [TORCH, 8], [BAKED_POTATO, 3], [HONEY_TEA, 1]];
let ambush = null; // { from, to, rest, x, y, z, mobs, spawned, clear }
let nextRoadEvent = null; // (for testing: what happens on the next trip)
function roadEvent(hours, guard, together) {
  const fights = !together && !peacefulNow();
  if (nextRoadEvent) { const e = nextRoadEvent; nextRoadEvent = null; return e === 'ambush' && !fights ? null : e; }
  if (guard && fights) return 'ambush';
  if (Math.random() > Math.min(0.6, 0.2 + hours * 0.1)) return null;
  const list = ['wheel', 'pedlar', 'passenger', ...(fights ? ['ambush', 'ambush'] : [])];
  return list[Math.floor(Math.random() * list.length)];
}
// a dry spot about halfway along the way, or null
function halfway(from, to) {
  for (const t of [0.5, 0.42, 0.58, 0.34, 0.66, 0.26, 0.74]) {
    const x = Math.round(from.x + (to.x - from.x) * t), z = Math.round(from.z + (to.z - from.z) * t), h = world.generator.height(x, z);
    if (h > SEA_LEVEL + 1) return { x, y: h + 1, z };
  }
  return null;
}
async function travelTo(e, fare, hours) {
  if (inventory.count(COIN) < fare) return;
  const to = villageFromKey(e.key, e.x, e.z), from = wagonFrom;
  if (!to) { toast(T`The wagoner has never heard of the place`, 2000); return; }
  $('wagon').classList.add('hidden');
  if (ridingMob) dismount();
  if (riding) getOutOfCart();
  if (boarded) leaveVehicle();
  inventory.remove(COIN, fare);
  sound.pop();
  const together = mpOn(); // (playing together, the clock is everyone's: it doesn't move on for your trip)
  const guard = quests.some((q) => q.kind === 'escort' && q.to.key === e.key);
  let ev = roadEvent(hours, guard, together), mid = null;
  if (ev === 'ambush' && !(from && (mid = halfway(from, to)))) ev = guard ? null : 'wheel';
  $('sleep').classList.add('show');
  await new Promise((r) => setTimeout(r, 1300));
  if (ev === 'ambush') {
    const half = Math.max(1, Math.floor(hours / 2));
    if (!together) passTime(half);
    player.spawn(mid.x + 0.5, mid.y + 2, mid.z + 0.5);
    player.vel.set(0, 0, 0); fallTop = null;
    player.yaw = Math.atan2(-(to.x - mid.x), -(to.z - mid.z)); player.pitch = 0;
    ambush = { from, to, rest: Math.max(0, hours - half), x: mid.x, y: mid.y, z: mid.z, mobs: [], spawned: false, clear: 0 };
    await new Promise((res) => setTimeout(res, 900));
    $('sleep').classList.remove('show');
    wagonFrom = null; paused = false;
    toast(T`The wagon lurches to a stop: there's something in the road ahead...`, 3000);
    return;
  }
  let note = '';
  if (ev === 'wheel') {
    if (inventory.count(PLANKS) >= 4) { inventory.remove(PLANKS, 4); note = T`A wheel cracked on the way, and you mended it with 4 of your planks.`; }
    else if (together) note = T`A wheel cracked on the way: everyone got out to push.`;
    else { hours += 2; note = T`A wheel cracked on the way, and it took two hours to mend.`; }
  } else if (ev === 'pedlar') {
    const [id, n] = PEDLAR_GIFTS[Math.floor(Math.random() * PEDLAR_GIFTS.length)];
    giveDrops([[id, n]]);
    note = T`A pedlar shared the road and gave you ${n > 1 ? `${n} × ` : ''}${itemName(id).toLowerCase()} for the company.`;
  } else if (ev === 'passenger') {
    const r = hearRumour(to, 'a passenger on the wagon');
    note = T`A passenger said: "${r.text}."${r.kind !== 'tip' ? ' (It\'s on your map.)' : ''}`;
  }
  await arriveBy(to, together ? 0 : hours, note);
}
// The rest of the way: set down on the destination's square (in an old village, beside the well).
async function arriveBy(to, hours, note = '', fade = false) {
  if (fade) { $('sleep').classList.add('show'); await new Promise((r) => setTimeout(r, 1300)); }
  if (hours > 0) passTime(hours);
  const r = (to.roads ?? []).find((q) => q.main);
  const [ax, az] = r ? r.from : [to.x + 3, to.z];
  player.spawn(ax + 0.5, to.plaza ? to.plaza.y + 1 : to.y + 3, az + 0.5);
  player.vel.set(0, 0, 0);
  fallTop = null;
  if (r) { player.yaw = Math.atan2(r.dir[0], r.dir[1]) + Math.PI; player.pitch = 0; }
  await new Promise((res) => setTimeout(res, 900));
  $('sleep').classList.remove('show');
  wagonFrom = null; paused = false;
  addRep(to, 1);
  achieve('wagon');
  toast(T`${hours > 0 ? T`After ${hours} hour${hours > 1 ? 's' : ''} on the road, the` : T`The`} wagon sets you down in ${to.name}.${note ? ` ${note}` : ''}`, note ? 6000 : 3500);
  // (riding guard: the bounty's paid when you get there)
  const q = quests.find((a) => a.kind === 'escort' && a.to.key === villageKey(to));
  if (q) setTimeout(() => finishQuest(q, to), 1200);
  saveGame();
}
// The ambush: creatures come out of the ditch once that part of the world is loaded (and don't melt in the
// sun); beat them all and the wagon goes on. Wander off, or fall, and it goes on without you.
function tickAmbush(dt) {
  const a = ambush;
  if (!a) return;
  const quit = (why) => { ambush = null; for (const m of a.mobs) m.noBurn = false; if (why) toast(why, 3500); };
  if (dead) { quit(''); return; }
  if (!a.spawned) {
    if (!world.chunkAt(a.x, a.z)) return;
    a.spawned = true;
    // (stood on the real ground now it's here, out of any bank or tree)
    for (const [dx, dz] of [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2], [3, 3], [-3, -3]]) {
      const y = groundAt(a.x + dx, a.z + dz);
      if (y === null || world.isWater(a.x + dx, y + 1, a.z + dz)) continue;
      a.x += dx; a.z += dz; a.y = y + 1;
      player.spawn(a.x + 0.5, a.y, a.z + 0.5); player.vel.set(0, 0, 0); fallTop = null;
      break;
    }
    const n = 3 + (Math.random() < 0.5 ? 1 : 0), turn = Math.random() * Math.PI * 2;
    for (let i = 0; i < n; i++) {
      const ang = turn + (i / n) * Math.PI * 2, x = Math.round(a.x + Math.cos(ang) * 7), z = Math.round(a.z + Math.sin(ang) * 7), y = groundAt(x, z);
      const m = mobs.spawn(i % 3 === 2 ? 'thornspitter' : 'gloomling', x + 0.5, (y ?? a.y) + 1, z + 0.5);
      if (!m) continue;
      m.noBurn = true; m.angry = 1e6;
      a.mobs.push(m);
    }
    sound.boom(0.3);
    toast(T`Ambush! Creatures pour out of the ditch at the wagon: fight them off!`, 3500);
    return;
  }
  if (Math.hypot(player.pos.x - a.x, player.pos.z - a.z) > 40) { quit(T`You've left the wagon behind: it rolls on without you.`); return; }
  if (a.mobs.some((m) => !m.dying && mobs.mobs.includes(m))) return;
  if ((a.clear += dt) < 1.5) return;
  ambush = null;
  achieve('ambush');
  giveDrops([[COIN, 3]]);
  arriveBy(a.to, a.rest, T`You beat off the ambush on the way, and the grateful wagoner gave you 3 coins.`, true);
}
$('btn-close-wagon').addEventListener('click', closeWagon);
$('wagon').addEventListener('click', (ev) => { if (ev.target.id === 'wagon') closeWagon(); });

// ---------- v50 (later 4): taverns and rumours ----------
// Every village, town and city (not a hamlet) has a tavern on one of its plots by a road, with a sign out front.
// At its bar you can buy a drink or a hot meal, rent a room for the night, or stand a round (a coin) and hear
// what the locals say: where an old ruin is, a wreck, a lighthouse, a lair, a village you've not been to, now and
// then a buried chest. What you hear goes on your world map and in your quest log (J).
let rumours = []; // [{ text, kind, x, z, day, from }]: the last few you've heard
const RUMOURS_A_DAY = 3, RUMOUR_RANGE = 384, RUMOURS_KEPT = 8;
const TAVERN_ADJ = [T`Sleepy`, T`Merry`, T`Crooked`, T`Golden`, T`Rusty`, T`Laughing`, T`Wandering`, T`Thirsty`, T`Lucky`, T`Drowsy`, T`Painted`, T`Hungry`, T`Silver`, T`Muddy`, T`Whistling`, T`Patient`];
const TAVERN_NOUN = [T`Badger`, T`Lantern`, T`Kettle`, T`Heron`, T`Anvil`, T`Goose`, T`Barrel`, T`Fox`, T`Owl`, T`Wheel`, T`Plough`, T`Otter`, T`Hare`, T`Bucket`, T`Acorn`, T`Ferret`];
function tavernName(v) {
  let h = 2166136261;
  for (const c of `${world.generator.seed}:${villageKey(v)}:tavern`) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  h >>>= 0;
  return `The ${TAVERN_ADJ[h % TAVERN_ADJ.length]} ${TAVERN_NOUN[(h >>> 8) % TAVERN_NOUN.length]}`;
}
// (a village puts up its tavern the first time you come by: on a free plot, not one you're stood looking at)
// Where the innkeeper stands (behind the bar), and where folk meet outside in the evening.
function tavernSpots(v, t) {
  if (t?.b) {
    const { x, y, z } = t.b, [fx, fz] = t.b.face;
    return { spot: { x: x + fz - fx + 0.5, y: y + 1, z: z - fx - fz + 0.5, r: 0.4 }, yard: { x: x + fx * 5 + 0.5, z: z + fz * 5 + 0.5, r: 3 } };
  }
  if (t?.bar) {
    const [x, y, z] = t.bar, dx = v.x - x, dz = v.z - z;
    const [fx, fz] = t.face ?? (Math.abs(dx) > Math.abs(dz) ? [Math.sign(dx), 0] : [0, Math.sign(dz)]);
    return { spot: { x: x - fx + 0.5, y, z: z - fz + 0.5, r: 0.4 }, yard: { x: x + fx * 3 + 0.5, z: z + fz * 3 + 0.5, r: 3 } };
  }
  return null;
}
function settleTavern(v, t) {
  const s = tavernSpots(v, t);
  v.tavernSpot = s?.spot ?? null; v.tavernYard = s?.yard ?? null;
  if (t?.b) { const o = t.b; if (!(v.buildings ??= []).some((q) => q.x === o.x && q.z === o.z)) v.buildings.push({ ...o }); }
}
const isCounterId = (id) => id >= TAVERN_COUNTER && id < TAVERN_COUNTER + 4;
// (v50 polish) an old village (no plots of its own) builds its tavern on the edge of the village, facing the well
function oldVillagePlots(v) {
  const out = [];
  for (const d of [19, 22]) for (let a = 0; a < 16; a++) {
    const t = (a / 16) * Math.PI * 2, x = Math.round(v.x + Math.cos(t) * d), z = Math.round(v.z + Math.sin(t) * d);
    if (!loadedAt(x, z)) { out.push({ x, z, unloaded: true }); continue; }
    const y = groundAt(x, z), dx = v.x - x, dz = v.z - z;
    if (y == null) continue;
    out.push({ x, y, z, face: Math.abs(dx) > Math.abs(dz) ? [Math.sign(dx), 0] : [0, Math.sign(dz)] });
  }
  return out;
}
let tavernTimer = 0;
function tickTavern(v) {
  if (v.size === 'hamlet') return;
  const g = villageEntry(v);
  if (g.tavern) {
    // (a tavern built before there was an innkeeper had a barrel where the innkeeper stands: roll it away)
    if (!v.tavernChecked && v.tavernSpot && loadedAt(v.tavernSpot.x, v.tavernSpot.z)) {
      v.tavernChecked = true;
      const { x, y, z } = v.tavernSpot;
      if (world.get(Math.floor(x), y, Math.floor(z)) === BARREL && ownsSpot(v.x, v.z)) putUp([[Math.floor(x), y, Math.floor(z), AIR]]);
      // (and one whose sign came out blank gets its name written up)
      const s = g.tavern.b && tavernSignAt(g.tavern.b);
      if (s && isSign(world.get(...s)) && !signs.get(...s) && ownsSpot(v.x, v.z)) signs.set(...s, `${g.tavern.name ?? tavernName(v)}\nFood, Ale, Rooms`);
    }
    return;
  }
  if ((tavernTimer -= 1) > 0) return;
  tavernTimer = 30;
  const near = (o, p) => Math.abs(o.x - p.x) < 8 && Math.abs(o.z - p.z) < 8;
  const taken = (p) => v.houses.some((o) => near(o, p)) || (v.buildings ?? []).some((o) => near(o, p)) || (g.site && near(g.site.b, p)) || (v.farm && near(v.farm, p));
  const plots = v.layout === 2 ? [...v.plots.filter((q) => q.kind === 'spare'), ...growthPlots(v), ...roadEndPlots(v), ...innPlots(v)] : oldVillagePlots(v);
  const name = tavernName(v), mine = ownsSpot(v.x, v.z);
  // (one already standing, put up by another player's game: its bar is where the plot's would be)
  for (const p of plots) {
    if (p.unloaded || !loadedAt(p.x, p.z)) continue;
    const [fx, fz] = p.face, bx = p.x + fz, bz = p.z - fx;
    // (an old village's plot height is the ground's, which a tavern standing there hides: look down for its bar)
    for (let y = p.y + 1; y >= p.y - (v.layout === 2 ? 0 : 14); y--) {
      if (isCounterId(world.get(bx, y, bz))) { g.tavern = { b: { kind: 'tavern', x: p.x, y: y - 1, z: p.z, face: p.face }, name }; settleTavern(v, g.tavern); return; }
    }
  }
  if (squareLoaded(v)) for (const w of wagonSpots(v)) for (const dy of [1, 0]) {
    if (!isCounterId(world.get(w.x, w.y + dy, w.z))) continue;
    const ff = world.get(w.x, w.y + dy, w.z) - TAVERN_COUNTER;
    g.tavern = { bar: [w.x, w.y + dy, w.z], face: FACING_DIRS[ff], name }; settleTavern(v, g.tavern); return;
  }
  if (!mine) return;
  let waiting = false;
  for (const p of plots) {
    if (p.unloaded) { waiting = true; continue; }
    if (taken(p)) continue;
    let loaded = [[-4, -4], [4, -4], [-4, 4], [4, 4]].every(([dx, dz]) => loadedAt(p.x + dx, p.z + dz));
    if (loaded && p.road) loaded = roadCells(p.road).every(([x, z]) => loadedAt(x, z));
    if (!loaded) { waiting = true; continue; }
    let ok = true;
    for (let dz = -3; dz <= 3 && ok; dz++) for (let dx = -3; dx <= 3 && ok; dx++) if (!siteColumnOk(p.x + dx, p.y, p.z + dz)) ok = false;
    if (ok && p.road) for (const [x, z] of roadCells(p.road)) if (world.get(x, p.road.y, z) !== p.road.id && !siteColumnOk(x, p.road.y, z)) { ok = false; break; }
    if (!ok) continue;
    if (Math.hypot(p.x - player.pos.x, p.z - player.pos.z) < 20) { waiting = true; continue; } // (not right in front of you)
    const b = { kind: 'tavern', x: p.x, y: p.y, z: p.z, face: p.face, style: houseStyle(v.size ?? 'village', v.biome, 0.3), ...(p.road ? { road: p.road } : {}) };
    withShingles(b); // (F4)
    const list = siteList({ b });
    putUp(list);
    const out = list.out;
    if (out.sign) signs.set(out.sign[0], out.sign[1], out.sign[2], `${name}\nFood, Ale, Rooms`);
    g.tavern = { b: { kind: 'tavern', x: b.x, y: b.y, z: b.z, face: b.face }, name };
    settleTavern(v, g.tavern);
    return;
  }
  if (waiting || !squareLoaded(v)) return;
  // (no room for a house anywhere: the tavern serves from a bar on the square instead, its sign beside it, and
  // where there's room, under a red cloth roof on four posts with the barrels behind the innkeeper)
  const free = (x, y, z) => world.get(x, y + 1, z) === AIR && world.get(x, y + 2, z) === AIR && world.isSolid(x, y, z) && !BLOCKS[world.get(x, y, z)]?.liquid;
  // (a spot with room for the roof first; failing that, any spot)
  for (const roofed of [true, false]) for (const w of wagonSpots(v)) {
    const [fx, fz] = FACING_DIRS[w.f], cells = [[w.x - fx, w.z - fz], [w.x, w.z], [w.x + fx, w.z + fz]];
    if (!cells.every(([x, z]) => free(x, w.y, z))) continue;
    // (nothing beside it, and room behind it for the innkeeper)
    let clear = true;
    for (const [cx, cz] of cells) for (const [ox, oz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = cx + ox, z = cz + oz;
      if (!cells.some(([a, b]) => a === x && b === z) && world.get(x, w.y + 1, z) !== AIR) clear = false;
    }
    const dx = v.x - w.x, dz = v.z - w.z, face = Math.abs(dx) > Math.abs(dz) ? [Math.sign(dx), 0] : [0, Math.sign(dz)];
    if (!clear || !free(w.x - face[0], w.y, w.z - face[1])) continue;
    const ff = FACING_DIRS.findIndex(([a, b]) => a === face[0] && b === face[1]), roof = pavilion(w, [fx, fz], face);
    if (roofed && !roof.length) continue;
    putUp([[w.x, w.y + 1, w.z, TAVERN_COUNTER + ff], [w.x + fx, w.y + 1, w.z + fz, TAVERN_COUNTER + ff], [w.x - fx, w.y + 1, w.z - fz, SIGN_POST + ff], ...roof]);
    signs.set(w.x - fx, w.y + 1, w.z - fz, `${name}\nFood, Ale, Rooms`);
    g.tavern = { bar: [w.x, w.y + 1, w.z], face, name };
    settleTavern(v, g.tavern);
    return;
  }
  g.tavern = { none: true }; // (no room anywhere: no tavern here)
}
// The roof and posts over a bar on the square (5 along it, 3 deep: the bar's row, the innkeeper's behind it and
// a row in front for the customers), or nothing if they won't fit. The bar's own row is left to the caller.
function pavilion(w, [fx, fz], [ux, uz]) {
  if (fx * ux + fz * uz !== 0) return [];
  const at = (a, d) => [w.x + fx * a + ux * d, w.z + fz * a + uz * d], out = [];
  for (let d = -1; d <= 1; d++) for (let a = -2; a <= 2; a++) {
    const [x, z] = at(a, d), bar = d === 0 && Math.abs(a) <= 1;
    if (!world.isSolid(x, w.y, z) || BLOCKS[world.get(x, w.y, z)]?.liquid) return [];
    // (room up to the roof: a branch hanging over is cut back)
    for (let y = w.y + (bar ? 3 : 1); y <= w.y + 4; y++) {
      const id = world.get(x, y, z);
      if (isLeaves(id)) { if (y < w.y + 4) out.push([x, y, z, AIR]); } else if (id !== AIR) return [];
    }
    out.push([x, w.y + 4, z, DYED_WOOL + 2]);
    if ((a === -2 || a === 2) && d !== 0) for (let y = w.y + 1; y <= w.y + 3; y++) out.push([x, y, z, FENCE]);
  }
  const [b1x, b1z] = at(-1, -1), [b2x, b2z] = at(1, -1), [lx, lz] = at(0, 1);
  out.push([b1x, w.y + 1, b1z, BARREL], [b2x, w.y + 1, b2z, BARREL], [b2x, w.y + 2, b2z, BARREL], [lx, w.y + 3, lz, HANGING_LANTERN]);
  return out;
}
// (a walled city has no room inside: its tavern is an inn just outside one of its gates, the road carried out to it)
function innPlots(v) {
  const out = [];
  for (const gt of v.walls?.gates ?? []) {
    const [ux, uz] = gt.dir, px = -uz, pz = ux, ex = gt.x + ux, ez = gt.z + uz, id = world.get(gt.x, gt.y, gt.z);
    if (!BLOCKS[id]?.solid) continue;
    for (const t0 of [1, 6, 11, 16, 21]) for (const s of [-1, 1]) {
      out.push({ x: ex + ux * (t0 + 3) + px * s * 5, y: gt.y, z: ez + uz * (t0 + 3) + pz * s * 5, face: [-px * s, -pz * s],
        road: { x: ex + ux, z: ez + uz, dir: [ux, uz], len: t0 + 6, y: gt.y, id } });
    }
  }
  return out;
}
// The bill of fare: [item, coins]
const TAVERN_FARE = [[CIDER, 2], [VEG_STEW, 3], [FISH_PIE, 4], [PORK_PIE, 5]];
const ROOM_COINS = 4, ROUND_COINS = 1;
let tavernAt = null; // { v, g, said }
function openTavern(x, z, keeper = null) {
  const v = world.generator.nearestVillage(x, z, 1);
  if (!v || paused || dead) return;
  tavernAt = { v, g: villageEntry(v), said: null };
  paused = true; controls.reset(); document.exitPointerLock?.();
  renderTavern();
  $('tavern').classList.remove('hidden');
  if (keeper) sound.mob('villager', 1); else sound.click();
}
function closeTavern() { $('tavern').classList.add('hidden'); tavernAt = null; paused = false; }
function tavernRow(cost, html, label, ok, go, icon = '📖') {
  const row = document.createElement('div'), have = cost === null || inventory.count(COIN) >= cost;
  row.className = cost === null ? 'recipe special' : 'recipe';
  row.innerHTML = cost === null ? `<span class="qicon">${icon}</span><span class="name">${html}</span>`
    : `<span class="ing${have ? '' : T` missing`}" title="${itemName(COIN)}"><img src="${icons[COIN]}" alt="">${cost}</span><span class="arrow">→</span><span class="name">${html}</span>`;
  if (!label) { $('tavern-list').appendChild(row); return; }
  const b = document.createElement('button');
  b.className = 'btn'; b.textContent = label; b.disabled = !have || !ok;
  b.addEventListener('click', go);
  row.appendChild(b);
  $('tavern-list').appendChild(row);
}
function renderTavern() {
  const { v, g } = tavernAt;
  $('tavern-title').textContent = g.tavern?.name ?? T`The ${v.name} tavern`;
  $('tavern-hint').textContent = tavernAt.said ?? (sky.time > 0.46 ? T`"Evening! Come in out of the dark. What'll it be?"` : T`"Welcome, traveller. Sit yourself down: what can I get you?"`);
  $('tavern-list').innerHTML = '';
  for (const [id, c0] of TAVERN_FARE) {
    const c = tradeCost(c0, v);
    tavernRow(c, `<img class="ticon" src="${icons[id]}" alt=""> <b>${itemName(id)}</b>`, 'Buy', true, () => {
      if (inventory.count(COIN) < c) return;
      inventory.remove(COIN, c); giveDrops([[id, 1]]); sound.pop();
      tavernAt.said = `"There you are: one ${itemName(id).toLowerCase()}. Enjoy!"`;
      renderTavern();
    });
  }
  const room = tradeCost(ROOM_COINS, v);
  tavernRow(room, T`<b>A room for the night</b> <small>${canSleepNow() ? 'sleep till morning' : 'from the evening on'}</small>`, 'Rent', canSleepNow(), () => rentRoom(room));
  companionRows(v);
  homeRow(v, g);
  const heard = g.rumourDay === day ? g.rumourN ?? 0 : 0;
  tavernRow(ROUND_COINS, T`<b>Stand a round</b> <small>${heard < RUMOURS_A_DAY ? 'and hear the talk' : 'they\'ve told you all they know today'}</small>`, 'Listen', heard < RUMOURS_A_DAY, standRound);
  // (village polish 3) the bounty board: bounties to claim here, and the ones going
  const key = villageKey(v);
  for (const q of quests) {
    if (!q.bounty || q.home.key !== key || q.kind === 'escort') continue;
    const ok = questReady(q);
    tavernRow(null, `<b>${q.text}</b> <small>${ok ? `done! ${questReward(q)}` : questProgress(q)}</small>`, 'Claim', ok, () => { finishQuest(q, v); tavernAt.said = '"Well done! Here\'s what was promised, every coin."'; renderTavern(); }, QUEST_ICON[q.kind]);
  }
  for (const q of bountyOffers(world.generator, v, periodOf(day), visited, peacefulNow())) {
    if ((g.qTaken ?? []).includes(q.id) || quests.some((a) => a.id === q.id)) continue;
    tavernRow(null, `<b>${q.text}</b> <small>📌 bounty: ${questReward(q)}</small>`, T`Take it`, quests.length < MAX_QUESTS, () => { if (acceptQuest(q, v)) tavernAt.said = '"I\'ll pin your name to it. Good luck out there."'; renderTavern(); }, QUEST_ICON[q.kind]);
  }
  // (village polish 2) the innkeeper's tale
  const t = taleFor(world.generator, v);
  if (tale?.home.key === key && tale.step === 2) tavernRow(null, `<b>Tell ${tale.teller} how the story ends</b> <small>${tale.coins} coins and two skill books</small>`, 'Tell', true, () => { finishTale(v); renderTavern(); });
  else if (tale?.home.key === key) tavernRow(null, `<b>${tale.teller}'s tale</b> <small>${taleStep(tale)[0]}</small>`, '', false, () => {});
  else if (t && !talesDone.includes(key)) {
    tavernRow(null, `<b>${t.teller}, the innkeeper, has a story</b> <small>${tale ? 'finish the tale you\'re following first' : 'about a lair, and someone who never came home'}</small>`, T`Hear it`, !tale, () => { startTale(t); renderTavern(); });
  }
}
// ---------- (gaps B) companions for hire ----------
// A sellsword drinks in every tavern, looking for work: hire them and they follow you and fight whatever comes at
// you, for the days you've paid for. Hurt badly enough, they limp back to the tavern to mend; call in the next day
// to take them on again. Tap them to make them wait, and again to have them follow.
const COMPANION_COINS = 10, COMPANION_DAYS = 3;
const COMPANION_NAMES = ['Rowan', 'Brannoc', 'Tamsin', 'Edda', 'Garrick', 'Isolde', 'Corin', 'Maera', 'Hobb', 'Wenna', 'Alder', 'Sorrel', 'Fenna', 'Osric'];
const companionMob = () => mobs.mobs.find((m) => m.spec.companion && m.tame && !m.dying && !m.puppet);
function sellswordName(v) {
  const k = villageKey(v);
  let h = day * 31;
  for (let i = 0; i < k.length; i++) h = (h * 33 + k.charCodeAt(i)) >>> 0;
  return COMPANION_NAMES[h % COMPANION_NAMES.length];
}
function companionRows(v) {
  const key = villageKey(v), c = companion, cost = tradeCost(COMPANION_COINS, v);
  if (c && c.down !== null && c.home.key === key) {
    const ready = day > c.down;
    tavernRow(null, `<b>${c.name} is ${ready ? 'back on their feet' : 'mending upstairs'}</b> <small>${ready ? `and ready to go, to day ${c.until}` : 'come back tomorrow'}</small>`, T`Bring along`, ready, () => {
      c.down = null;
      spawnCompanion(player.pos.x + 1, player.pos.y + 0.2, player.pos.z + 1);
      tavernAt.said = `"Thanks for waiting," says ${c.name}. "Let's go."`;
      renderTavern();
    }, '🗡');
    return;
  }
  if (c) {
    tavernRow(cost, `<b>Keep ${c.name} on</b> <small>${COMPANION_DAYS} days more (paid to day ${c.until})</small>`, 'Pay', true, () => {
      if (inventory.count(COIN) < cost) return;
      inventory.remove(COIN, cost); c.until += COMPANION_DAYS; sound.pop();
      tavernAt.said = `"${c.name} will stay with you to day ${c.until}. Look after each other."`;
      renderTavern();
    });
    return;
  }
  const name = sellswordName(v);
  tavernRow(cost, `<b>Hire ${name}, a sellsword</b> <small>to follow you and fight at your side for ${COMPANION_DAYS} days</small>`, 'Hire', true, () => {
    if (inventory.count(COIN) < cost || companion) return;
    inventory.remove(COIN, cost);
    companion = { name, until: day + COMPANION_DAYS, home: { key, name: v.name, x: v.x, z: v.z }, down: null };
    spawnCompanion(player.pos.x + 1, player.pos.y + 0.2, player.pos.z + 1);
    sound.pop();
    achieve('companion');
    tavernAt.said = `${name} drains their mug and picks up a sword. "Right then. Where are we going?"`;
    renderTavern();
  });
}
function spawnCompanion(x, y, z, o = {}) {
  for (const m of mobs.mobs) if (m.spec.companion && m.tame && !m.puppet && !m.dying) { m.dying = 0.01; }
  const m = mobs.spawn('companion', x, y, z, { sex: companion.name.length % 2 ? 'm' : 'f' });
  mobs.setTame(m);
  m.name = companion.name;
  if (Number.isFinite(o.hp) && o.hp > 0) m.hp = Math.min(m.spec.hp, o.hp);
  m.sitting = !!o.sitting;
  return m;
}
mobs.onCompanionDown = (m) => {
  if (!companion) return;
  companion.down = day;
  toast(T`${m.name} is badly hurt, and limps back to the tavern in ${companion.home.name} to mend. Call in there tomorrow to take them on again.`, 4200);
};
// Each morning: a companion whose days are up goes home.
function companionMorning() {
  if (!companion || day < companion.until) return;
  const m = companionMob();
  if (m) m.dying = 0.4;
  toast(T`${companion.name} has served the days you paid for, and heads back to ${companion.home.name}. Good luck out there!`, 4000);
  companion = null;
}
function loadCompanion(c) {
  companion = null;
  if (!c || typeof c.name !== 'string' || !Number.isFinite(c.until) || !c.home || typeof c.home.key !== 'string') return;
  companion = { name: c.name.slice(0, 20), until: c.until, home: { key: c.home.key, name: String(c.home.name ?? ''), x: +c.home.x || 0, z: +c.home.z || 0 }, down: Number.isFinite(c.down) ? c.down : null };
  if (companion.down !== null) return;
  const near = [c.x, c.y, c.z].every(Number.isFinite) && Math.hypot(c.x - player.pos.x, c.z - player.pos.z) < 40;
  spawnCompanion(near ? c.x : player.pos.x + 1.5, near ? c.y : player.pos.y + 0.2, near ? c.z : player.pos.z + 1.5, { hp: c.hp, sitting: near && c.sitting });
}
function saveCompanion() {
  if (!companion) return null;
  const m = companionMob();
  return { ...companion, ...(m ? { x: +m.pos.x.toFixed(2), y: +m.pos.y.toFixed(2), z: +m.pos.z.toFixed(2), sitting: !!m.sitting, hp: Math.round(m.hp) } : {}) };
}

// ---------- (gaps B) a home in a village ----------
// Once a village counts you a friend, its tavern will sell you a house of your own (the family living there moves
// in with the neighbours). Its bed is where you wake up, and it's on your map.
const HOME_COINS = { small: 40, long: 60, tall: 70 };
const HOME_REP = 30;
function houseForSale(v) {
  for (let i = v.houses.length - 1; i >= 0; i--) {
    const h = v.houses[i];
    if (!h.owned && h.beds?.length && (h.moved ?? 99) >= h.beds.length) return h;
  }
  return null;
}
function markHomes(v) {
  const key = villageKey(v);
  for (const e of homes) {
    if (e.key !== key) continue;
    const h = v.houses.find((o) => o.x === e.x && o.z === e.z);
    if (h) h.owned = true;
  }
}
function homeRow(v, g) {
  if (v.layout !== 2) return;
  const key = villageKey(v), mine = homes.find((e) => e.key === key);
  if (mine) {
    const here = bedSpawn && bedSpawn.x === mine.bed.x && bedSpawn.y === mine.bed.y && bedSpawn.z === mine.bed.z;
    tavernRow(null, T`<b>Your house in ${v.name}</b> <small>${here ? 'you wake up there' : 'sleep in its bed to wake up there again'}</small>`, '', false, () => {}, '🏡');
    return;
  }
  const h = houseForSale(v);
  if (!h) return;
  const cost = tradeCost(HOME_COINS[h.size] ?? 50, v), friend = (g.rep ?? 0) >= HOME_REP;
  const what = h.size === 'small' ? 'a cottage' : h.size === 'tall' ? 'a tall house' : 'a long house';
  tavernRow(cost, T`<b>A house of your own</b> <small>${friend ? `${what}, bed and all` : `only for friends of ${v.name}`}</small>`, 'Buy', friend, () => buyHome(v, h, cost));
}
function buyHome(v, h, cost) {
  if (inventory.count(COIN) < cost || homes.some((e) => e.key === villageKey(v))) return;
  inventory.remove(COIN, cost);
  const [bx, bz, dy] = h.beds[0], bed = { x: bx, y: h.y + dy, z: bz };
  homes.push({ key: villageKey(v), name: v.name, x: h.x, y: h.y, z: h.z, bed });
  h.owned = true;
  // whoever lived there moves in with the neighbours (and anyone indoors comes out)
  const spare = v.houses.filter((o) => !o.owned);
  for (const m of mobs.mobs) {
    if (m.house !== h) continue;
    m.house = spare.length ? spare[(m.folk ?? 0) % spare.length] : null;
    if (m.indoors) { m.indoors = false; m.root.visible = true; }
  }
  bedSpawn = bed;
  const label = `Home: ${v.name}`.slice(0, 16);
  waypoints = waypoints.filter((w) => w.name !== label);
  waypoints.push({ x: bx, y: bed.y, z: bz, name: label });
  while (waypoints.length > 12) waypoints.shift();
  sound.pop();
  achieve('homeowner');
  tavernAt.said = '"It\'s yours! Here\'s the key. The family there has moved in with their cousins, glad of the coin."';
  renderTavern();
  saveGame();
}
function loadHomes(list) {
  homes = (Array.isArray(list) ? list : []).filter((e) => e && typeof e.key === 'string' && [e.x, e.y, e.z].every(Number.isFinite) && e.bed && [e.bed.x, e.bed.y, e.bed.z].every(Number.isFinite))
    .map((e) => ({ key: e.key, name: String(e.name ?? ''), x: e.x, y: e.y, z: e.z, bed: { x: e.bed.x, y: e.bed.y, z: e.bed.z } })).slice(0, 64);
}

function rentRoom(coins) {
  if (!canSleepNow() || inventory.count(COIN) < coins) return;
  const lurking = mobs.mobs.some((m) => m.spec.hostile && !m.dying && Math.hypot(m.pos.x - player.pos.x, m.pos.z - player.pos.z) < 12 && Math.abs(m.pos.y - player.pos.y) < 6);
  if (lurking) { tavernAt.said = '"Not with that thing prowling about! Deal with it first."'; renderTavern(); return; }
  inventory.remove(COIN, coins);
  const v = tavernAt.v;
  closeTavern();
  addRep(v, 0.5);
  achieve('tavern');
  bedDown();
}
// What the locals know: the places within RUMOUR_RANGE of the tavern, nearest first.
const rumourCache = new Map();
function rumourPlaces(v) {
  const key = villageKey(v);
  if (rumourCache.has(key)) return rumourCache.get(key);
  const g = world.generator, out = [], R = Math.ceil(RUMOUR_RANGE / CHUNK), cx0 = Math.floor(v.x / CHUNK), cz0 = Math.floor(v.z / CHUNK);
  for (let cz = cz0 - R; cz <= cz0 + R; cz++) for (let cx = cx0 - R; cx <= cx0 + R; cx++) {
    const r = g.ruinAt?.(cx, cz); if (r) out.push({ kind: 'ruin', x: r.x + 3, z: r.z + 3 });
    const w = g.wreckAt?.(cx, cz); if (w) out.push({ kind: 'wreck', x: w.x + 2, z: w.z });
    const l = g.lighthouseAt?.(cx, cz); if (l) out.push({ kind: 'lighthouse', x: l.x, z: l.z });
    const vo = g.volcanoAt?.(cx, cz); if (vo) out.push({ kind: 'volcano', x: vo.x, z: vo.z });
    const tp = g.templeAt?.(cx, cz); if (tp) out.push({ kind: 'temple', x: tp.x, z: tp.z });
    const il = g.islandAt?.(cx, cz); if (il) out.push({ kind: 'island', x: il.x, z: il.z });
    const L = g.lairAt?.(cx, cz); if (L) out.push({ kind: 'lair', x: L.x, z: L.z, lair: L.kind });
  }
  for (const t of g.islesNear?.(v.x, v.z, RUMOUR_RANGE) ?? []) out.push({ kind: 'isle', x: t.x, z: t.z, name: t.name, isle: t.kind }); // (next Ca)
  for (const e of villagesAround(v.x, v.z, RUMOUR_RANGE)) if (e.v.name !== v.name) out.push({ kind: 'village', x: e.v.x, z: e.v.z, name: e.v.name, key: villageKey(e.v) });
  const list = out.map((p) => ({ ...p, d: Math.hypot(p.x - v.x, p.z - v.z) })).filter((p) => p.d > 24 && p.d <= RUMOUR_RANGE).sort((a, b) => a.d - b.d);
  rumourCache.set(key, list);
  return list;
}
const knownPlace = (p) => places.some((q) => q.kind === p.kind && Math.abs(q.x - p.x) < 8 && Math.abs(q.z - p.z) < 8)
  || (p.kind === 'village' && visited.some((e) => e.key === p.key));
const LAIR_NAMES = { tomb: T`Old Tomb`, crypt: T`Frozen Crypt`, fortress: T`Fire Fortress` };
const RUMOUR_SAYS = {
  ruin: (w) => T`A shepherd swears there's an old ruined house ${w}, with books still on the shelves`,
  wreck: (w) => T`A fisherman says a ship broke up on the rocks ${w}: her hold might be full yet`,
  lighthouse: (w) => T`On a clear night you can see a lighthouse's beam ${w}`,
  volcano: (w) => T`There's a mountain ${w} that smokes and rumbles. Keep away, they say, unless you're after obsidian`,
  temple: (w) => T`Divers talk of a temple drowned under the sea ${w}`,
  island: (w) => T`A balloonist swears there's land floating in the sky ${w}`,
  lair: (w, p) => T`Nobody goes near the ${LAIR_NAMES[p.lair].toLowerCase()} ${w}: something guards it, and what it guards is gold`,
  village: (w, p) => T`There's a place called ${p.name} ${w}. Good people, and they're always after trade`,
  treasure: (w) => T`An old sailor drank here once and talked of a chest he buried ${w}. Nobody believed him`,
};
const RUMOUR_TIPS = [
  T`They say wine kept down in a cellar, in the cool and the dark, comes out finer`,
  T`Old Bram swears more gloomlings come out when it storms`,
  T`Make friends with a village and its people give you better prices. Be its hero, better still`,
  T`On the fourth day of every season there's a festival: stalls and requests pay double`,
  T`Bees, they say, make different honey from different flowers`,
  T`Ask the guards to teach you, and they'll show you how to fight. Not cheap, mind`,
  T`A wagon waits on every village square, to take you anywhere you've been before`,
  T`The villagers always have a job or two going: ask any of them`,
];
// A spot for a buried chest 120 to 280 blocks from (x0, z0), on dry land: a treasure, or null.
function treasureSpot(x0, z0) {
  const g = world.generator;
  for (let tries = 0; tries < 40; tries++) {
    const a = Math.random() * Math.PI * 2, d = 120 + Math.random() * 160;
    const x = Math.floor(x0 + Math.cos(a) * d), z = Math.floor(z0 + Math.sin(a) * d);
    if (x < 8 || z < 8 || x >= WORLD_SIZE - 8 || z >= WORLD_SIZE - 8) continue;
    const h = g.height(x, z);
    if (h <= SEA_LEVEL + 1 || h >= H - 4) continue;
    return { id: treasures.reduce((m, tr) => Math.max(m, tr.id), 0) + 1, x, z, y: null, placed: false, found: false };
  }
  return null;
}
function standRound() {
  const { v, g } = tavernAt;
  if (g.rumourDay !== day) { g.rumourDay = day; g.rumourN = 0; }
  if (g.rumourN >= RUMOURS_A_DAY || inventory.count(COIN) < ROUND_COINS) return;
  inventory.remove(COIN, ROUND_COINS);
  g.rumourN++;
  sound.pop();
  addRep(v, 0.2);
  const r = hearRumour(v, g.tavern?.name ?? v.name);
  tavernAt.said = `"${r.text}."${r.kind !== 'tip' ? ' (It\'s on your map now.)' : ''}`;
  renderTavern();
}
// Something the locals know about the country round a village (marked on your map), kept in your quest log.
function hearRumour(v, from) {
  const away = (x, z) => `${Math.round(Math.hypot(x - v.x, z - v.z) / 10) * 10} blocks ${wayTo(v.x, v.z, x, z)} of here`;
  const unknown = rumourPlaces(v).filter((p) => !knownPlace(p));
  let r = null;
  // (now and then, a buried chest: one time in six, more often once there's nothing else left to tell)
  if (Math.random() < (unknown.length ? 1 / 6 : 0.4) && treasures.filter((t) => !t.found).length < 4) {
    const t = treasureSpot(v.x, v.z);
    if (t) { treasures.push(t); r = { kind: 'treasure', x: t.x, z: t.z, text: RUMOUR_SAYS.treasure(away(t.x, t.z)) }; }
  }
  if (!r && unknown.length) {
    // (a different sort of place from last time if there's one: the nearest of a kind picked at random)
    const kinds = [...new Set(unknown.map((q) => q.kind))], last = rumours[rumours.length - 1]?.kind;
    const pickFrom = kinds.length > 1 ? kinds.filter((k) => k !== last) : kinds, kind = pickFrom[Math.floor(Math.random() * pickFrom.length)];
    const p = unknown.find((q) => q.kind === kind);
    r = { kind: p.kind, x: p.x, z: p.z, text: RUMOUR_SAYS[p.kind](away(p.x, p.z), p) };
    places.push({ kind: p.kind, x: Math.round(p.x), z: Math.round(p.z), name: p.kind === 'village' ? p.name : p.kind === 'lair' ? LAIR_NAMES[p.lair] : PLACE_NAMES[p.kind] });
  }
  if (!r) r = { kind: 'tip', text: RUMOUR_TIPS[Math.floor(Math.random() * RUMOUR_TIPS.length)] };
  r.day = day; r.from = from;
  rumours.push(r);
  if (rumours.length > RUMOURS_KEPT) rumours.shift();
  achieve('rumour');
  return r;
}
const loadRumour = (r) => (r && typeof r.text === 'string' && typeof r.kind === 'string'
  ? { text: r.text.slice(0, 240), kind: r.kind.slice(0, 16), day: Number.isInteger(r.day) ? r.day : 1, from: String(r.from ?? '').slice(0, 60),
    ...([r.x, r.z].every(Number.isFinite) ? { x: r.x, z: r.z } : {}) } : null);
$('btn-close-tavern').addEventListener('click', closeTavern);
$('tavern').addEventListener('click', (ev) => { if (ev.target.id === 'tavern') closeTavern(); });

// ---------- v27 B: requests, reputation and festivals ----------
// Each village asks for something new every day (tap its bell to hear what, and tap it again holding the goods
// to hand them over). Trading, selling at a stall and filling requests earn its good opinion: friends of the
// village get better prices, and its heroes better still. On the fourth day of every season it holds a festival:
// decorations go up round the well, stalls and requests pay double, the villagers stay up late and there are
// fireworks after dark.
const REP_TIERS = [[60, 'Hero', 0.65], [30, 'Friend', 0.8], [10, 'Neighbour', 1], [0, 'Stranger', 1]];
const repTier = (rep) => REP_TIERS.find(([n]) => rep >= n);
const repName = (tier) => ({ Hero: T`hero`, Friend: T`friend`, Neighbour: T`neighbour`, Stranger: T`stranger` })[tier] ?? tier; // (F8: shown, in the player's language)
function villageEntry(v) {
  villageHouses(v);
  let g = villageGrowth.get(villageKey(v));
  if (!g) villageGrowth.set(villageKey(v), g = { deals: 0, built: [] });
  g.rep ??= 0; g.reqDay ??= -1; g.decorDay ??= -1; g.decor ??= [];
  return g;
}
const repOf = (v) => villageGrowth.get(villageKey(v))?.rep ?? 0;
function addRep(v, n) {
  const g = villageEntry(v), before = repTier(g.rep);
  g.rep = Math.min(100, g.rep + n);
  const after = repTier(g.rep);
  if (after !== before) {
    toast(after[1] === 'Hero' ? T`${v.name} calls you its hero! The villagers give you their best prices` : T`The people of ${v.name} count you a ${repName(after[1])} now${after[2] < 1 ? T`: they give you better prices` : ''}`, 3200);
    if (after[1] === 'Hero') achieve('hero');
  }
}
// What a trade costs you here: friends and heroes of the village pay less.
const tradeCost = (n, v) => (v ? Math.max(1, Math.round(n * repTier(repOf(v))[2])) : n);
function tradeGreeting(v) {
  const t = v ? repTier(repOf(v))[1] : 'Stranger';
  return { Stranger: T`"Hello, traveller. Have a look at what I can offer."`, Neighbour: T`"Welcome, neighbour! Have a look at what I can offer."`,
    Friend: T`"Ah, my friend! For you, a better price."`, Hero: T`"Our hero! Take anything you like, for next to nothing."` }[t];
}
// [item, how many, coins]
const REQUESTS = [[BREAD, 6, 4], [CARROT, 12, 3], [POTATO, 12, 3], [EGG, 8, 3], [WOOL, 8, 4], [LOG, 24, 3], [PLANKS, 32, 3], [COBBLE, 48, 3],
  [TORCH, 16, 3], [IRON_INGOT, 6, 6], [BAKED_FISH, 6, 4], [PAPER, 8, 4], [GLASS, 12, 4], [WINE, 1, 5], [CHEESE, 2, 5], [CIDER, 1, 5], [ONION, 10, 3], [TOMATO, 10, 3]];
const SEASON_REQUESTS = [[[POPPY, 6, 2], [EGG, 12, 4]], [[WOOL, 12, 5], [BAKED_FISH, 8, 5]], [[PUMPKIN, 3, 4], [CARROT, 16, 4], [BERRY_WINE, 1, 5]], [[LOG, 32, 4], [TORCH, 24, 4]]];
function requestFor(v, d = day) {
  let h = 7;
  for (const c of `${villageKey(v)}:${d}`) h = (h * 31 + c.charCodeAt(0)) | 0;
  const pool = [...REQUESTS, ...SEASON_REQUESTS[seasonOf(d)]];
  return pool[Math.abs(h) % pool.length];
}
const FESTIVALS = [{ name: T`Blossom Fair` }, { name: T`Midsummer Feast` }, { name: T`Harvest Festival` }, { name: T`Frost Fair` }];
const festivalToday = (d = day) => ((d - 1) % SEASON_DAYS === 3 ? FESTIVALS[seasonOf(d)] : null);
function ringBell(x, z, held) {
  const v = world.generator.nearestVillage(x, z, 1);
  sound.ding();
  if (!v) { toast(T`Ding!`, 1500); return; }
  const g = villageEntry(v), [id, n, coins] = requestFor(v), fest = festivalToday(), tier = repTier(g.rep)[1];
  const head = T`${v.name}${fest ? T` (the ${fest.name})` : ''}: you are a ${repName(tier)} here.`;
  if (fest && held && isFine(held.id)) { showProduce(v, g, held); return; }
  if (fest && held && contestScore(held.id, seasonOf(day))) { foodContest(v, g, held, fest); return; }
  if (g.reqDay === day) { toast(T`${head} You've done what they asked today: come back tomorrow`, 3000); return; }
  if (held?.id === id && inventory.count(id) >= n) {
    inventory.remove(id, n);
    const pay = coins * (fest ? 2 : 1);
    giveDrops([[COIN, pay]]);
    g.reqDay = day;
    sound.pop(); setTimeout(() => sound.ding(0.6), 250);
    toast(T`The people of ${v.name} thank you for the ${itemName(id).toLowerCase()} and pay you ${pay} coin${pay > 1 ? 's' : ''}`, 3200);
    addRep(v, 8);
    return;
  }
  toast(T`${head} Today they need ${n} × ${itemName(id)} (${coins * (fest ? 2 : 1)} coins): tap the bell holding them${fest ? T`. Bring fine produce for the show, and a dish for the food contest!` : ''}${villageQuests(v).length ? T`. There are jobs going too: ask any villager` : ''}`, 4000);
}
// Decorations round the well: flowers in spring, lanterns in summer, jack-o'-lanterns in autumn and snowmen in winter.
// They go up on the morning of the festival and come down the next day (unless you've moved them).
const DECOR = [[POPPY, DANDELION, DAISY, LAVENDER], [LANTERN], [JACK_O_LANTERN], [SNOWMAN]];
let fireworkIn = 0;
function tickFestival(v, hours, dt) {
  const fest = festivalToday(), g = villageEntry(v);
  const near = Math.hypot(v.x - player.pos.x, v.z - player.pos.z);
  if (near > 96) return;
  const cx = v.x + 0.5, cz = v.z + 0.5;
  const loaded = (x, z) => !!world.chunkAt(x, z);
  if (fest && g.decorDay !== day && loaded(v.x - 6, v.z - 6) && loaded(v.x + 6, v.z + 6)) {
    takeDownDecor(g);
    g.decorDay = day;
    const kinds = DECOR[seasonOf(day)];
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2, x = Math.floor(cx + Math.cos(a) * 5), z = Math.floor(cz + Math.sin(a) * 5);
      const y = groundAt(x, z);
      if (y == null || world.get(x, y + 1, z) !== AIR || BLOCKS[world.get(x, y, z)]?.liquid) continue;
      let id = kinds[k % kinds.length];
      if (id === SNOWMAN) {
        // face the well
        const dx = cx - (x + 0.5), dz = cz - (z + 0.5);
        let best = 0;
        FACING_DIRS.forEach(([fx, fz], f) => { if (fx * dx + fz * dz > FACING_DIRS[best][0] * dx + FACING_DIRS[best][1] * dz) best = f; });
        id += best;
      }
      world.setBlock(x, y + 1, z, id);
      g.decor.push([x, y + 1, z, id]);
    }
  } else if (!fest && g.decor.length && g.decor.every(([x, , z]) => loaded(x, z))) takeDownDecor(g);
  // fireworks over the village after dark
  if (fest && hours > 19.5 && hours < 23 && near < 120 && (fireworkIn -= dt) <= 0) {
    fireworkIn = 1.2 + Math.random() * 2.5;
    const x = cx + (Math.random() - 0.5) * 12, z = cz + (Math.random() - 0.5) * 12, y = groundAt(Math.floor(x), Math.floor(z)) ?? v.y;
    fireworks.launch(x, y + 1.5, z);
    const d = Math.hypot(x - player.pos.x, z - player.pos.z);
    if (d < 40) sound.fuse();
  }
}
function takeDownDecor(g) {
  for (const [x, y, z, id] of g.decor) if (world.get(x, y, z) === id) world.setBlock(x, y, z, AIR);
  g.decor = [];
}


// ---------- v27 D: rope ladders and rope bridges ----------
// A rope ladder fixed to the side of a block (or to the edge of a drop: tap the top of the edge block, looking
// out over it) unrolls straight down until it reaches something, one piece from your hand for each block.
// Tap the ladder with more to make it longer. Cut it (or what it hangs from) and it rolls back up into your bag.
const MAX_ROPE = 48;
function hangRopeLadder(t) {
  const d = BLOCKS[t.id];
  let x, y, z, f;
  if (d.ropeLadder) {
    x = t.x; z = t.z; f = d.facing; y = t.y;
    while (y > 1 && BLOCKS[world.get(x, y - 1, z)]?.ropeLadder) y--;
    y--;
  } else {
    if (!d.solid) { toast(T`Rope ladders hang from the side of a solid block`); return; }
    let dx = t.nx, dz = t.nz;
    if (t.ny === 1) { const l = player.lookDir(); [dx, dz] = Math.abs(l.x) > Math.abs(l.z) ? [Math.sign(l.x), 0] : [0, Math.sign(l.z)]; } // over the edge
    else if (t.ny !== 0) { toast(T`Rope ladders hang from the side of a block, or over the edge of a drop`); return; }
    x = t.x + dx; y = t.y; z = t.z + dz; f = FACING_DIRS.findIndex(([fx, fz]) => fx === dx && fz === dz);
  }
  const held = inventory.held();
  let n = 0;
  while (n < Math.min(held.count, MAX_ROPE) && y > world.minY && world.get(x, y, z) === AIR) { world.setBlock(x, y, z, ROPE_LADDER + f); n++; y--; }
  if (!n) { toast(T`There's no room for the ladder to hang there`); return; }
  takeFromHeld(n);
  sound.place('wool');
  const more = y > world.minY && world.get(x, y, z) === AIR;
  toast(T`The rope ladder unrolls ${n} block${n > 1 ? 's' : ''} down${more ? T`: it doesn't reach the bottom yet (tap it with more)` : ''}`, 2000);
}
function rollUpRope(x, y, z) {
  let n = 0;
  while (y > world.minY && BLOCKS[world.get(x, y, z)]?.ropeLadder) { world.setBlock(x, y, z, AIR); n++; y--; }
  if (n) giveDrops([[ROPE_LADDER, n]]);
}
// A rope bridge is laid out from the block you tap, level with its top, the way you're facing, plank by plank
// until it reaches the other side (or you run out). Tap the end of one to carry on with it.
const MAX_BRIDGE = 48;
function layBridge(t) {
  const d = BLOCKS[t.id];
  if (!d.solid && d.bridge == null) { toast(T`Lay a rope bridge out from the top of a solid block`); return; }
  const l = player.lookDir(), along = Math.abs(l.x) > Math.abs(l.z), dx = along ? Math.sign(l.x) : 0, dz = along ? 0 : Math.sign(l.z), a = along ? 1 : 0;
  const held = inventory.held(), max = Math.min(held.count, MAX_BRIDGE);
  let x = t.x, z = t.z, n = 0, reached = false;
  for (let k = 0; k < 96 && n < max; k++) {
    x += dx; z += dz;
    const id = world.get(x, t.y, z);
    if (BLOCKS[id]?.bridge != null) continue; // over what's laid already
    if (id !== AIR) { reached = true; break; }
    world.setBlock(x, t.y, z, ROPE_BRIDGE + a);
    if (world.get(x, t.y + 1, z) === AIR) world.setBlock(x, t.y + 1, z, BRIDGE_RAIL + a);
    n++;
  }
  if (!n) { toast(T`There's nowhere to lay a bridge that way`); return; }
  if (!reached && n === max) { const id = world.get(x + dx, t.y, z + dz); reached = id !== AIR && BLOCKS[id]?.bridge == null; }
  takeFromHeld(n);
  sound.place('wood');
  toast(T`You lay out ${n} block${n > 1 ? 's' : ''} of rope bridge${reached ? T` to the other side` : T`: it doesn't reach across yet (tap its end with more)`}`, 2200);
}


// ---------- v27 E: canal locks ----------
// Turning a sluice wheel works the lock beside it. The chamber is the walled-in water (or air) next to the
// wheel, up to the bank it stands on; its gates are the lock gates in its walls (or the open gateways where
// they were). Beyond each gate is a stretch of canal, and the water there has a level. The wheel shuts every
// gate, fills or drains the chamber a layer at a time to the level of a canal on another side, and then opens
// that canal's gate (its cells fill with water up to the level, and the rest stand open).
const openGates = new Map(); // "x,y,z" of a lock gate that's standing open -> (the gate's id)
const lockJobs = []; // locks filling or draining: { cells, level, target, open: [gate cells], timer }
const MAX_CHAMBER = 600;
let lockTimer = 0;
function findLock(wx, wy, wz) {
  const top = wy - 1; // (the level of the bank the wheel stands on)
  const start = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dz]) => [wx + dx, top, wz + dz]).filter(([x, y, z]) => (world.get(x, y, z) === AIR || world.isWater(x, y, z)) && !openGates.has(`${x},${y},${z}`));
  if (!start.length) return null;
  // (the wheel has a chamber on one side and open bank or canal on the others: try each side)
  let best = null;
  for (const s of start) {
    const L = chamberFrom(s, top);
    if (L.cells) return L;
    best = L.noGates ? L : best ?? L;
  }
  return best;
}
function chamberFrom(from, top) {
  const seen = new Set(), cells = [], gates = new Map();
  const queue = [from];
  seen.add(from.join(','));
  while (queue.length) {
    const [x, y, z] = queue.pop();
    cells.push([x, y, z]);
    if (cells.length > MAX_CHAMBER) return { tooBig: true };
    for (const [dx, dy, dz] of [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, -1, 0], [0, 1, 0]]) {
      const nx = x + dx, ny = y + dy, nz = z + dz, k = `${nx},${ny},${nz}`;
      if (ny > top || ny < world.minY + 1 || seen.has(k)) continue;
      seen.add(k);
      const id = world.get(nx, ny, nz);
      if (id === LOCK_GATE || openGates.has(k)) { if (dy === 0) gates.set(k, [nx, ny, nz, dx, dz]); continue; }
      if (id === AIR || isWaterId(id)) queue.push([nx, ny, nz]);
    }
  }
  if (!gates.size) return { noGates: true };
  // the gates in each wall, and the canal level beyond them
  const ends = new Map(); // level -> [gate cells]
  for (const [, [x, y, z, dx, dz]] of gates) {
    let level = null;
    for (let cy = top + 1; cy >= top - 16 && level === null; cy--) if (world.isWater(x + dx, cy, z + dz) && !world.isWater(x + dx, cy + 1, z + dz)) level = cy;
    if (level === null) continue;
    if (!ends.has(level)) ends.set(level, []);
    ends.get(level).push([x, y, z]);
  }
  let level = -1;
  for (const [x, y, z] of cells) if (world.isWater(x, y, z) && y > level) level = y;
  if (level < 0) level = Math.min(...cells.map((c) => c[1])) - 1;
  return { cells, gates: [...gates.values()].map(([x, y, z]) => [x, y, z]), ends, level };
}
function workLock(x, y, z) {
  sound.place('wood');
  if (lockJobs.some((j) => j.wheel === `${x},${y},${z}`)) { toast(T`The lock is already working`, 1500); return; }
  const L = findLock(x, y, z);
  if (!L) { toast(T`A sluice wheel works the lock beside it: stand it on the bank, next to the chamber`, 3000); return; }
  if (L.tooBig) { toast(T`That isn't a lock chamber: the water beside the wheel needs walls and lock gates all round`, 3000); return; }
  if (L.noGates || !L.ends.size) { toast(T`The chamber needs lock gates in its walls, with canal water beyond them`, 3000); return; }
  const levels = [...L.ends.keys()].sort((a, b) => a - b);
  if (levels.length < 2) { toast(T`The canals on either side are at the same level: no lock is needed`, 2500); return; }
  // go to the next level up, or back to the bottom once it's at the top
  const target = levels.find((l) => l > L.level) ?? levels[0];
  // shut every gate first
  for (const [gx, gy, gz] of L.gates) { const k = `${gx},${gy},${gz}`; if (openGates.has(k)) { world.setBlock(gx, gy, gz, LOCK_GATE); openGates.delete(k); } }
  lockJobs.push({ wheel: `${x},${y},${z}`, cells: L.cells, level: L.level, target, open: L.ends.get(target), timer: 0.6 });
  sound.splash(true);
  toast(target > L.level ? T`The sluices open: the lock is filling` : T`The sluices open: the lock is draining`, 2200);
}
function tickLocks(dt) {
  if (!lockJobs.length) return;
  if ((lockTimer -= dt) > 0) return;
  lockTimer = 0.4;
  for (let i = lockJobs.length - 1; i >= 0; i--) {
    const j = lockJobs[i];
    if (j.level !== j.target) {
      if (j.level < j.target) { j.level++; for (const [x, y, z] of j.cells) if (y === j.level && world.get(x, y, z) === AIR) world.setBlock(x, y, z, WATER); }
      else { for (const [x, y, z] of j.cells) if (y === j.level && world.isWater(x, y, z)) world.setBlock(x, y, z, AIR); j.level--; }
      const [x, , z] = j.cells[0];
      if (Math.hypot(x - player.pos.x, z - player.pos.z) < 24 && Math.random() < 0.5) sound.splash(false);
      continue;
    }
    // there: open the gates on the side whose canal is at this level
    for (const [x, y, z] of j.open) { world.setBlock(x, y, z, y <= j.target ? WATER : AIR); openGates.set(`${x},${y},${z}`, LOCK_GATE); }
    sound.place('wood');
    const [x, , z] = j.cells[0];
    if (Math.hypot(x - player.pos.x, z - player.pos.z) < 32) toast(T`The lock gates swing open`, 1800);
    achieve('lock');
    lockJobs.splice(i, 1);
  }
}


// ---------- v27 F: falling stalactites ----------
// Walk under a stalactite in the dark and now and then one cracks and comes down. Dig out the rock one hangs
// from and it falls too. It hurts (a helmet helps), and shatters where it lands.
const shaking = []; // stalactites about to fall: { x, y, z, wait }
const fallingRocks = []; // { mesh, x, y, z, vy }
const rockGeo = new THREE.ConeGeometry(0.2, 0.9, 6).rotateX(Math.PI);
const rockMat = new THREE.MeshLambertMaterial({ color: 0xa08c74 });
let rockTimer = 0, rockWarned = false;
function loosenStalactite(x, y, z, wait = 0.8) {
  if (shaking.some((s) => s.x === x && s.y === y && s.z === z)) return;
  shaking.push({ x, y, z, wait });
  const d = Math.hypot(x + 0.5 - player.pos.x, y - player.pos.y, z + 0.5 - player.pos.z);
  if (d < 16) { sound.crackle(1 - d / 16); smoke.puff(x + 0.5, y + 0.9, z + 0.5, { grey: 0.6, size: 0.25, life: 1.2, rise: -0.4, spread: 0.4 }); }
  if (d < 6 && !rockWarned) { rockWarned = true; toast(T`Crack! Something overhead is coming loose: look out`, 2200); }
}
function clearRocks() { for (const r of fallingRocks) scene.remove(r.mesh); fallingRocks.length = 0; shaking.length = 0; }
function tickStalactites(dt) {
  for (let i = shaking.length - 1; i >= 0; i--) {
    const s = shaking[i];
    if ((s.wait -= dt) > 0) continue;
    shaking.splice(i, 1);
    if (!BLOCKS[world.get(s.x, s.y, s.z)]?.stalactite) continue;
    world.setBlock(s.x, s.y, s.z, AIR);
    const mesh = new THREE.Mesh(rockGeo, rockMat);
    mesh.position.set(s.x + 0.5, s.y + 0.5, s.z + 0.5);
    scene.add(mesh);
    fallingRocks.push({ mesh, x: s.x + 0.5, y: s.y + 0.5, z: s.z + 0.5, vy: 0 });
  }
  for (let i = fallingRocks.length - 1; i >= 0; i--) {
    const r = fallingRocks[i];
    r.vy -= 22 * dt; r.y += r.vy * dt;
    r.mesh.position.y = r.y;
    const p = player.pos, tip = r.y - 0.45;
    const hit = Math.abs(p.x - r.x) < 0.6 && Math.abs(p.z - r.z) < 0.6 && tip <= p.y + 1.8 && tip >= p.y - 0.2;
    const landed = world.isSolid(Math.floor(r.x), Math.floor(tip), Math.floor(r.z)) || world.isWater(Math.floor(r.x), Math.floor(tip), Math.floor(r.z)) || tip < 0;
    if (!hit && !landed) continue;
    scene.remove(r.mesh);
    fallingRocks.splice(i, 1);
    const d = Math.hypot(r.x - p.x, r.y - p.y, r.z - p.z);
    if (d < 20) sound.breakBlock('stone');
    if (hit) damage(armoured(4), T`Struck by a falling stalactite`);
    else if (Math.random() < 0.5) loose.spawn(STALACTITE, { x: r.x, y: Math.floor(tip) + 1.1, z: r.z }, { x: 0, y: 2, z: 0 }, 0);
  }
  if ((rockTimer -= dt) > 0) return;
  rockTimer = 0.5;
  const px = Math.floor(player.pos.x), py = Math.floor(player.pos.y + 1.6), pz = Math.floor(player.pos.z);
  if (dead || creative || world.skyAt(px, py, pz) >= 4) return;
  for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
    for (let y = py + 1; y < py + 10; y++) {
      const id = world.get(px + dx, y, pz + dz);
      if (id === AIR) continue;
      if (BLOCKS[id]?.stalactite && Math.random() < 0.05) loosenStalactite(px + dx, y, pz + dz);
      break;
    }
  }
}

// ---------- v27 G: find things in chests nearby; photo mode ----------
// Type in the box under the backpack to see which chests (barrels, urns, stalls and nets too) within
// SEARCH_REACH hold something whose name matches. "Show" marks the chest with a glowing outline and a beam
// for a while; "Take" (when it's in reach) moves what matched into your backpack.
const SEARCH_REACH = 32, TAKE_REACH = 6, MARK_TIME = 25;
function searchChests(q) {
  q = String(q ?? '').trim().toLowerCase();
  if (!q || !world) return [];
  const px = player.pos.x, py = player.pos.y, pz = player.pos.z, out = [];
  for (const [k, st] of stations.map) {
    if (!STATION_KINDS[st.kind]?.storage) continue;
    const [x, y, z] = k.split(',').map(Number);
    const dist = Math.hypot(x + 0.5 - px, y + 0.5 - py, z + 0.5 - pz);
    if (dist > SEARCH_REACH || stationKind(world.get(x, y, z)) !== st.kind) continue; // (a chest that's since been broken)
    const found = new Map();
    for (const s of st.inputs) if (s?.count > 0 && itemName(s.id).toLowerCase().includes(q)) found.set(s.id, (found.get(s.id) ?? 0) + s.count);
    if (found.size) out.push({ x, y, z, kind: st.kind, name: STATION_KINDS[st.kind].name, dist, items: [...found].map(([id, count]) => ({ id, count })) });
  }
  return out.sort((a, b) => a.dist - b.dist);
}
function whereIs(x, y, z) {
  const dx = x + 0.5 - player.pos.x, dz = z + 0.5 - player.pos.z, dy = y - Math.floor(player.pos.y);
  const flat = Math.round(Math.hypot(dx, dz));
  return (flat ? `${flat} block${flat > 1 ? 's' : ''} ${pointOf(dx, dz)}` : 'right here') + (dy > 1 ? `, ${dy} up` : dy < -1 ? `, ${-dy} down` : '');
}
// Move the matching things out of the chest at (x, y, z) into your backpack. Returns how many moved.
function takeFromChest(x, y, z, q) {
  const kind = stationKind(world.get(x, y, z));
  if (!kind || !STATION_KINDS[kind].storage) return 0;
  if (Math.hypot(x + 0.5 - player.pos.x, y + 0.5 - player.pos.y, z + 0.5 - player.pos.z) > TAKE_REACH + 0.5) { toast(T`That one's too far away to reach`); return 0; }
  q = String(q).trim().toLowerCase();
  const st = stations.get(x, y, z, kind);
  let moved = 0;
  st.inputs.forEach((s, i) => {
    if (!s?.count || !itemName(s.id).toLowerCase().includes(q)) return;
    const had = s.count, left = inventory.addItem(s);
    moved += had - left;
    st.inputs[i] = left ? { ...s, count: left } : null;
  });
  inventory.onChange();
  if (moved) sound.pop(); else toast(T`Inventory full: dropped at your feet`);
  return moved;
}
let chestMark = null; // { group, until }
function markChest(x, y, z) {
  clearChestMark();
  const mat = new THREE.LineBasicMaterial({ color: 0xffe066, depthTest: false, transparent: true, fog: false });
  const box = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.06, 1.06, 1.06)), mat);
  const beamGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0.55, 0), new THREE.Vector3(0, 14, 0)]);
  const beam = new THREE.Line(beamGeo, mat);
  const group = new THREE.Group();
  group.add(box, beam);
  group.position.set(x + 0.5, y + 0.5, z + 0.5);
  group.renderOrder = 999; box.renderOrder = 999; beam.renderOrder = 999;
  scene.add(group);
  chestMark = { group, mat, until: performance.now() + MARK_TIME * 1000 };
}
function clearChestMark() {
  if (!chestMark) return;
  scene.remove(chestMark.group);
  chestMark.group.traverse((o) => o.geometry?.dispose());
  chestMark.mat.dispose();
  chestMark = null;
}
function tickChestMark(now) {
  if (!chestMark) return;
  const left = (chestMark.until - now) / 1000;
  if (left <= 0) { clearChestMark(); return; }
  chestMark.mat.opacity = Math.min(1, left / 3) * (0.65 + 0.35 * Math.sin(now * 0.008));
  chestMark.group.visible = !photoMode; // (kept out of photos)
  // gone once you're standing next to it
  const p = chestMark.group.position;
  if (Math.hypot(p.x - player.pos.x, p.y - player.pos.y - 0.5, p.z - player.pos.z) < 1.8) chestMark.until = Math.min(chestMark.until, now + 1500);
}
function renderChestResults() {
  const q = $('chest-search').value, box = $('chest-results');
  if (!q.trim()) { box.innerHTML = ''; return; }
  const found = searchChests(q);
  if (!found.length) { box.innerHTML = T`<div class="cs-none">No chest within ${SEARCH_REACH} blocks holds “${escapeHtml(q.trim())}”.</div>`; return; }
  box.innerHTML = '';
  for (const r of found.slice(0, 12)) {
    const el = document.createElement('div');
    el.className = 'cs-box';
    el.innerHTML = `<div class="cs-head"><b>${r.name}</b><span>${whereIs(r.x, r.y, r.z)}</span></div>` +
      `<div class="cs-items">${r.items.map((it) => `<span class="cs-item"><img src="${icons[it.id]}" alt="" width="20" height="20">${it.count} ${escapeHtml(itemName(it.id))}</span>`).join('')}</div>`;
    const show = document.createElement('button');
    show.className = 'btn small'; show.textContent = T`Show`;
    show.addEventListener('click', () => { closeInventory(); markChest(r.x, r.y, r.z); toast(T`${r.name}: ${whereIs(r.x, r.y, r.z)} (look for the gold outline)`, 3500); });
    el.firstChild.appendChild(show);
    if (r.dist <= TAKE_REACH + 0.5) {
      const take = document.createElement('button');
      take.className = 'btn small'; take.textContent = T`Take`;
      take.addEventListener('click', () => { picked = -1; takeFromChest(r.x, r.y, r.z, q); renderInventory(); renderChestResults(); });
      el.firstChild.appendChild(take);
    }
    box.appendChild(el);
  }
}
function escapeHtml(s) { return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
$('chest-search').addEventListener('input', renderChestResults);

// Photo mode: the HUD goes, the player stands still, and the camera floats free (within PHOTO_LEASH blocks)
// so you can frame a shot. 📷 saves the picture as a PNG. F2 or the menu button go in; F2, Esc or ✕ come out.
const PHOTO_LEASH = 48, PHOTO_SPEED = 7;
let photoMode = false;
const photoCam = new THREE.Vector3();
const photoLift = { up: false, down: false };
let lastPhoto = null; // (the last picture's data URL, for tests)
function enterPhotoMode() {
  if (!world || !worldReady || dead || photoMode) return false;
  if (openStationAt) closeStation();
  for (const id of ['menu', 'inventory']) $(id).classList.add('hidden');
  photoMode = true;
  paused = false;
  controls.reset();
  photoCam.copy(player.eye);
  document.body.classList.add('photo');
  $('photo-bar').classList.remove('hidden');
  return true;
}
function exitPhotoMode() {
  if (!photoMode) return;
  photoMode = false;
  photoLift.up = photoLift.down = false;
  controls.reset();
  document.body.classList.remove('photo');
  $('photo-bar').classList.add('hidden');
}
function movePhotoCam(dt) {
  const fwd = new THREE.Vector3(-Math.sin(player.yaw) * Math.cos(player.pitch), Math.sin(player.pitch), -Math.cos(player.yaw) * Math.cos(player.pitch));
  const right = new THREE.Vector3(Math.cos(player.yaw), 0, -Math.sin(player.yaw));
  const lift = (controls.jump || photoLift.up ? 1 : 0) - (controls.down || photoLift.down ? 1 : 0);
  const step = new THREE.Vector3().addScaledVector(fwd, controls.moveZ).addScaledVector(right, controls.moveX);
  step.y += lift;
  if (step.lengthSq() > 1) step.normalize();
  step.multiplyScalar(PHOTO_SPEED * dt);
  // slide along the axes one at a time, so the camera can't go through walls
  for (const ax of ['x', 'y', 'z']) {
    if (!step[ax]) continue;
    const was = photoCam[ax];
    photoCam[ax] += step[ax];
    if (world.isSolid(Math.floor(photoCam.x), Math.floor(photoCam.y), Math.floor(photoCam.z))) photoCam[ax] = was;
  }
  const eye = player.eye, off = photoCam.clone().sub(eye);
  if (off.length() > PHOTO_LEASH) photoCam.copy(eye).add(off.setLength(PHOTO_LEASH));
  photoCam.y = Math.max(-10, Math.min(H + 30, photoCam.y));
}
function snapPhoto() {
  if (!photoMode) return null;
  document.body.classList.add('snapping');
  gfx.render(scene, camera);
  let url = null;
  try { url = (gfx.ptActive ? gfx.pt.canvas : renderer.domElement).toDataURL('image/png'); } catch (err) { reportError(err); }
  document.body.classList.remove('snapping');
  if (!url) return null;
  lastPhoto = url;
  const a = document.createElement('a');
  a.href = url;
  a.download = `minicraft-day${day}-${String(Math.floor(((sky.time * 24 + 6) % 24) * 100)).padStart(4, '0')}.png`;
  if (!navigator.webdriver) a.click();
  sound.pop();
  const fx = $('photo-bar');
  fx.style.opacity = '0.2'; setTimeout(() => { fx.style.opacity = ''; }, 250);
  return url;
}
$('btn-photo').addEventListener('click', enterPhotoMode);
$('photo-exit').addEventListener('click', exitPhotoMode);
$('photo-snap').addEventListener('click', snapPhoto);
for (const [id, k] of [['photo-up', 'up'], ['photo-down', 'down']]) {
  const b = $(id);
  b.addEventListener('pointerdown', (e) => { e.preventDefault(); photoLift[k] = true; });
  for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(ev, () => { photoLift[k] = false; });
}
window.addEventListener('keydown', (e) => {
  if (e.target?.tagName === 'INPUT' || e.target?.tagName === 'TEXTAREA') return;
  if (e.code === 'F2') { e.preventDefault(); if (photoMode) exitPhotoMode(); else if (!paused) enterPhotoMode(); }
  else if (photoMode && e.code === 'Escape') exitPhotoMode();
  else if (photoMode && (e.code === 'Enter' || e.code === 'KeyP')) snapPhoto();
  else if (e.code === 'KeyZ' && (e.ctrlKey || e.metaKey) && !e.shiftKey && creative && !paused) { e.preventDefault(); undoEdit(); }
});

// ---------- v44: the record player, the armour stand and creative undo ----------
// Tap a record player for the next record (and past the last one to stop it).
function useRecordPlayer(x, y, z, id) {
  const k = (BLOCKS[id].record + 1) % (RECORD_MOODS.length + 1);
  world.setBlock(x, y, z, RECORD_PLAYER + k);
  sound.click();
  toast(k ? T`Record player: "${RECORD_NAMES[k - 1]}"` : T`Record player: stopped`, 1800);
  recordTimer = 0;
}
// The nearest record player playing within earshot: { mood, gain } for the music, or null. (Looked for now and then.)
let recordTimer = 0, recordFound = null;
const RECORD_REACH = 24;
function recordNear(dt) {
  if ((recordTimer -= dt) > 0) return recordFound && { ...recordFound, gain: recordGain(recordFound) };
  recordTimer = 1.5;
  const px = Math.floor(player.pos.x), py = Math.floor(player.pos.y), pz = Math.floor(player.pos.z);
  let best = null, bestD = RECORD_REACH;
  for (let y = py - 8; y <= py + 8; y++) for (let z = pz - RECORD_REACH; z <= pz + RECORD_REACH; z++) for (let x = px - RECORD_REACH; x <= px + RECORD_REACH; x++) {
    const id = world.get(x, y, z);
    if (id <= RECORD_PLAYER || !isRecordPlayer(id)) continue;
    const d = Math.hypot(x + 0.5 - player.pos.x, y + 0.5 - player.pos.y, z + 0.5 - player.pos.z);
    if (d < bestD) { bestD = d; best = { x: x + 0.5, y: y + 0.5, z: z + 0.5, mood: RECORD_MOODS[BLOCKS[id].record - 1] }; }
  }
  recordFound = best;
  return best && { ...best, gain: recordGain(best) };
}
function recordGain(r) {
  const d = Math.hypot(r.x - player.pos.x, r.y - player.pos.y, r.z - player.pos.z);
  return Math.max(0, Math.min(1, 1.15 - d / RECORD_REACH));
}

// An armour stand's armour: [[id, wear, enchantments] or null] for each piece (helmet, chestplate, leggings,
// boots, shield), kept with the item frames (as a string, so it's shared in multiplayer like them).
function standGear(x, y, z) {
  const v = frames.get(x, y, z);
  try { const a = typeof v === 'string' && v[0] === 'A' ? JSON.parse(v.slice(1)) : null; if (Array.isArray(a)) return [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => a[i] ?? null); } catch { /* (none) */ }
  return [null, null, null, null, null, null, null, null, null];
}
function useStand(x, y, z) {
  const gear = standGear(x, y, z);
  if (gear.every((g) => !g) && armour.every((a) => !a) && clothes.every((c) => !c)) { toast(T`Wear some armour or clothes, then tap the stand to hang them up`, 2000); return; }
  const mine = armour.map((id, i) => (id ? [id, armourWear[i] ?? 0, armourEnch[i] ?? null] : null));
  for (let i = 0; i < 5; i++) {
    const g = gear[i];
    armour[i] = g?.[0] ?? null; armourWear[i] = g?.[1] ?? 0; armourEnch[i] = g?.[2] ?? null;
  }
  // (F7) and the clothes: [id, dye] (or [BANNER, design] for a cape)
  for (let k = 0; k < 4; k++) mine.push(clothes[k] ? [clothes[k].id, clothes[k].id === BANNER ? clothes[k].pat ?? '0' : clothes[k].dye ?? -1] : null);
  for (let k = 0; k < 4; k++) clothes[k] = standCloth(gear[5 + k], k);
  refreshLook();
  frames.set(x, y, z, mine.some(Boolean) ? 'A' + JSON.stringify(mine) : 0);
  inventory.onChange();
  sound.pop();
  toast(T`You swap armour with the stand · armour ${Math.round(armourShare() * 100)}%`, 1800);
}
function standDrops(x, y, z) {
  const gear = standGear(x, y, z);
  frames.remove(x, y, z);
  for (let k = 0; k < 4; k++) { const c = standCloth(gear[5 + k], k); if (c) inventory.addItem(c); } // (F7: clothes keep their colour)
  return gear.slice(0, 5).filter(Boolean).map(([id]) => [id, 1]);
}

// Creative undo: the blocks each tap or break of yours changes are noted (old blocks first), and Ctrl+Z (or the
// undo button) puts back the last lot. Only in creative mode; up to 64 steps.
const undoStack = [];
let undoRec = null, undoDepth = 0;
function beginUndo() { if (creative && !undoDepth++) undoRec = []; }
function endUndo() {
  if (!creative || --undoDepth > 0) { undoDepth = Math.max(0, undoDepth); return; }
  undoDepth = 0;
  if (undoRec?.length) { undoStack.push(undoRec); if (undoStack.length > 64) undoStack.shift(); }
  undoRec = null;
}
{
  const set = World.prototype.setBlock;
  World.prototype.setBlock = function (x, y, z, id) {
    if (undoRec && this === world && !this.flowing && !netApplying && undoRec.length < 40000) {
      const old = this.get(x, y, z);
      if (old !== id) undoRec.push([x, y, z, old]);
    }
    set.call(this, x, y, z, id);
  };
}
function undoEdit() {
  if (!creative) return;
  const step = undoStack.pop();
  if (!step) { toast(T`Nothing to undo`, 1200); return; }
  net.capture++;
  try { for (let i = step.length - 1; i >= 0; i--) { const [x, y, z, id] = step[i]; world.setBlock(x, y, z, id); } } finally { net.capture--; }
  sound.click();
  toast(T`Undone (${step.length} block${step.length === 1 ? '' : 's'}) · ${undoStack.length} more`, 1200);
}

// ---------- v28 E: fine crops, festival shows, special trades ----------
// A ripe crop sometimes comes up fine: one in sixteen as a rule, one in five from soil beans have fed, a bit
// more under glass, and seldom from tired soil.
function fineChance(x, y, z) {
  let c = world.soilRich(x, y - 1, z) ? 0.2 : 0.06;
  if (world.underGlass(x, y, z)) c += 0.04;
  return c * [1, 0.5, 0.25, 0][world.soilTired(x, y - 1, z)];
}
function fineHarvest(drops, x, y, z) {
  const i = drops.findIndex(([d]) => FINE_CROPS[d]);
  if (i < 0 || Math.random() >= fineChance(x, y, z) * (skillPerk('farming', 'fine') || 1)) return drops; // (v49: Green Thumb)
  const [d, n] = drops[i];
  achieve('fine');
  const out = drops.slice();
  out.splice(i, 1, [FINE_CROPS[d], 1], ...(n > 1 ? [[d, n - 1]] : []));
  return out;
}
// On a festival day the village holds a show: tap the bell with fine produce to enter it (once a day).
function showProduce(v, g, held) {
  if (g.showDay === day) { toast(T`You've already entered ${v.name}'s show today`, 2500); return; }
  g.showDay = day;
  const id = held.id, n = Math.min(held.count, 3);
  takeFromHeld(n);
  const place = n >= 3 ? 'first' : n === 2 ? 'second' : 'third', pay = [0, 4, 8, 14][n];
  giveDrops([[COIN, pay]]);
  addRep(v, 4 * n);
  sound.ding(); setTimeout(() => sound.ding(0.7), 220); setTimeout(() => sound.ding(0.9), 440);
  toast(T`Your ${itemName(id).toLowerCase()} win${n > 1 ? '' : 's'} ${place} prize at ${v.name}'s show! (${pay} coins)${n < 3 ? T` Show three for first prize` : ''}`, 3500);
}
// (v34) The food contest, on festival days too: one dish a day. First prize pays 16 coins (and a rosette in your
// achievements), second 9, third 4.
function foodContest(v, g, held, fest) {
  if (g.contestDay === day) { toast(T`You've already entered ${v.name}'s food contest today`, 2500); return; }
  g.contestDay = day;
  const id = held.id, score = contestScore(id, seasonOf(day)), fav = FESTIVAL_FAVOURITES[seasonOf(day)].includes(id);
  takeFromHeld(1);
  const n = score >= 15 ? 3 : score >= 9 ? 2 : 1, place = ['', 'third', 'second', 'first'][n], pay = [0, 4, 9, 16][n];
  giveDrops([[COIN, pay]]);
  addRep(v, 4 * n);
  if (n === 3) achieve('contest');
  sound.ding(); setTimeout(() => sound.ding(0.8), 220); if (n === 3) setTimeout(() => sound.ding(1), 440);
  const tip = n < 3 ? (fav ? T` Try something more filling next time` : T` The judges at the ${fest.name} like ${FESTIVAL_FAVOURITES[seasonOf(day)].slice(0, 3).map((f) => itemName(f).toLowerCase()).join(', ')}`) : '';
  toast(T`Your ${itemName(id).toLowerCase()} takes ${place} prize in ${v.name}'s food contest! (${pay} coins)${tip}`, 4000);
}
// Friends of a village are offered something special by each of its trades, and its heroes something more.
const SPECIAL_TRADES = {
  farmer: [[[COIN, 4], [FERTILISER, 8]], [[COIN, 8], [SADDLEBAGS, 1]]],
  smith: [[[COIN, 8], [SPEED_UPGRADE, 1]], [[COIN, 12], [YIELD_UPGRADE, 1]]],
  fisher: [[[COIN, 2], [WORM, 10]], [[COIN, 8], [TREASURE_MAP, 1]]],
  cleric: [[[COIN, 5], [GOLDEN_TEA, 1]], [[COIN, 8], [PEARL, 3]]],
  blacksmith: [[[COIN, 14], [metalSword(ironAt + 2), 1]], [[COIN, 20], [armourId(4, 1), 1]]],
  railsmith: [[[COIN, 8], [ELECTRIC_RAIL, 6]], [[COIN, 6], [LOADER_RAIL, 2]]],
  mechanic: [[[COIN, 8], [SPEED_UPGRADE, 1]], [[COIN, 12], [YIELD_UPGRADE, 1]]],
  cook: [[[COIN, 4], [CHERRY_PIE, 1]], [[COIN, 6], [TRUFFLE_SOUP, 2]]],
};
// (v50 later 1) Skill trainers: villagers teach the skills of their trade, and guards teach fighting, by selling
// you a book of lessons (read it to gain half a level). The price goes up with your level, they teach up to
// level TRAIN_MAX (past that you're better than they are), and a village that likes you charges less.
const TRAINS = { farmer: ['farming', 'wood'], blacksmith: ['forging', 'smelting'], smith: ['forging', 'smelting'], railsmith: ['building', 'mining'],
  mechanic: ['processing', 'building'], cook: ['cooking'], fisher: ['cooking'], guard: ['melee', 'ranged'] };
const TRAIN_MAX = 12;
const trainPrice = (s) => 3 + 2 * (skills[s]?.level ?? 1);
function trainerTrades(m) {
  if (!m.spec.villager || !m.home || m.role === 'child') return [];
  return (TRAINS[m.role === 'guard' ? 'guard' : m.profession] ?? []).filter((s) => (skills[s]?.level ?? 1) < TRAIN_MAX)
    .map((s) => [[COIN, tradeCost(trainPrice(s), m.home)], [skillBookFor(s), 1], 'Trainer']);
}
// Reading a skill book: half of what the next level takes (at least 10), and the book is used up.
function readSkillBook(id) {
  const s = ITEMS[id].skillBook, st = skills[s];
  if (!st) return;
  if (creative) { toast(T`There is nothing to learn in creative mode`, 1500); return; }
  if (st.level >= MAX_LEVEL) { toast(T`You know all there is to know about ${SKILL[s].name.toLowerCase()}`, 2000); return; }
  inventory.consumeHeld();
  sound.pop();
  toast(T`You read the ${ITEMS[id].name} from cover to cover, and learn a good deal about ${SKILL[s].name.toLowerCase()}`, 2600);
  train(s, Math.max(10, Math.round(xpToNext(st.level) * 0.5)));
  achieve('scholar');
}
function specialTrades(m) {
  if (!m.spec.villager || !m.home) return [];
  const t = repTier(repOf(m.home))[1], [friend, hero] = SPECIAL_TRADES[m.profession] ?? [];
  return [...(friend && (t === 'Friend' || t === 'Hero') ? [[...friend, 'Friend']] : []), ...(hero && t === 'Hero' ? [[...hero, 'Hero']] : [])];
}

// ---------- v28 D: horse gear, stables with hay, honey varieties ----------
// Saddlebags: while riding, 🎒 opens them (with your backpack below).
function openSaddlebags(m) {
  openStation(0, 0, 0, { store: { kind: 'chest', inputs: m.bags }, title: T`Saddlebags` });
}
// A stable's manger holds wheat (a hay bale is nine). Each horse kept there eats one when it needs it and is
// then rested: 15% faster and higher-jumping, for five minutes of riding.
const mangers = new Map(); // "x,y,z" of a stable -> wheat in its manger
const MANGER_MAX = 90, RESTED_TIME = 300;
function stockStable(x, y, z, id) {
  const k = `${x},${y},${z}`, have = mangers.get(k) ?? 0, add = id === HAY_BALE ? 9 : 1;
  if (have + add > MANGER_MAX) { toast(T`The manger is full (${have} wheat)`, 1500); return; }
  mangers.set(k, have + add);
  inventory.consumeHeld();
  sound.place('grass');
  toast(T`The manger holds ${have + add} wheat: horses kept here eat it and come out rested (15% faster, and jump higher)`, 2500);
}
let stableTimer = 0;
function tickStables(dt) {
  if ((stableTimer -= dt) > 0) return;
  stableTimer = 2;
  for (const m of mobs.mobs) {
    if (!m.spec.horse || !m.tame || m.puppet || !m.stable || m.ridden || m.dying || (m.rested ?? 0) > RESTED_TIME * 0.5) continue;
    const feed = mangers.get(m.stable) ?? 0;
    if (!feed) continue;
    const [x, , z] = m.stable.split(',').map(Number);
    if (Math.hypot(m.pos.x - x - 0.5, m.pos.z - z - 0.5) > 4) continue;
    mangers.set(m.stable, feed - 1);
    if (feed - 1 <= 0) mangers.delete(m.stable);
    m.rested = RESTED_TIME;
  }
}
// What honey a hive or apiary at (x, y, z) makes: after whichever flowers grow thickest around it.
const HONEY_FLOWERS = [[LAVENDER_HONEY, (id) => id === LAVENDER], [BLOSSOM_HONEY, (id) => BLOCKS[id]?.fruit != null || (id >= FRUIT_LEAVES && id < FRUIT_LEAVES + 6)], [GOLDEN_HONEY, (id) => id === DANDELION]];
function honeyAt(x, y, z, r = 6) {
  const n = HONEY_FLOWERS.map(() => 0);
  for (let dy = -3; dy <= 4; dy++) for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
    const id = world.get(x + dx, y + dy, z + dz);
    if (!id) continue;
    HONEY_FLOWERS.forEach(([, is], i) => { if (is(id)) n[i]++; });
  }
  const best = n.indexOf(Math.max(...n));
  return n[best] >= 3 ? HONEY_FLOWERS[best][0] : HONEY_BOTTLE;
}

// ---------- v28 C: machine upgrades ----------
function fitUpgrade(x, y, z, upId) {
  const kind = stationKind(world.get(x, y, z));
  const why = upgradeRefusal(kind, upId);
  if (why) { toast(why, 2500); return false; }
  const st = stations.get(x, y, z, kind), k = UPGRADES[upId];
  st.up ??= { speed: 0, eff: 0, yield: 0 };
  if ((st.up[k] ?? 0) >= 2) { toast(T`This ${STATION_KINDS[kind].name.toLowerCase()} already has two ${itemName(upId).toLowerCase()}s`, 2500); return false; }
  st.up[k] = (st.up[k] ?? 0) + 1;
  inventory.consumeHeld();
  sound.place('metal');
  const say = { speed: `works ${Math.round(1.5 ** st.up.speed * 100) / 100}× as fast`, eff: `burns ${Math.round((1 - 0.67 ** st.up.eff) * 100)}% less fuel`, yield: `gives one more ${st.up.yield * 12}% of the time` }[k];
  toast(T`${itemName(upId)} fitted: the ${STATION_KINDS[kind].name.toLowerCase()} now ${say}`, 3000);
  achieve('upgrade');
  return true;
}

// ---------- v28 B: charcoal piles ----------
// Stack logs, cover them over with earth (dirt, grass, clay, gravel or sand) leaving one log showing through
// a hole, and light that log with a torch. The pile smoulders, smoke curling from the hole, and when it's
// done every log has become a charcoal heap (two charcoal each). If air gets in anywhere else while it's
// burning, or a log is taken out, it flares up and burns away.
const PILE_COVER = new Set([DIRT, GRASS, CLAY, GRAVEL, SAND, COBBLE, STONE, CHARCOAL_HEAP]);
const MAX_PILE = 96, PILE_TIME = 40, PILE_PER_LOG = 4;
stations.onTrace = () => achieve('trace');
const piles = []; // { cells: [[x, y, z]...], hole: [x, y, z] (the air the pile was lit through), left, total, puff }
// The logs joined to (x, y, z), and the faces of the pile that open onto something other than earth.
function pileAt(x, y, z) {
  const cells = [], seen = new Set([`${x},${y},${z}`]), open = [], q = [[x, y, z]];
  while (q.length) {
    const [cx, cy, cz] = q.pop();
    cells.push([cx, cy, cz]);
    if (cells.length > MAX_PILE) return { cells, open, tooBig: true };
    for (const [dx, dy, dz] of SIDES6) {
      const nx = cx + dx, ny = cy + dy, nz = cz + dz, k = `${nx},${ny},${nz}`, id = world.get(nx, ny, nz);
      if (id === LOG) { if (!seen.has(k)) { seen.add(k); q.push([nx, ny, nz]); } continue; }
      if (!PILE_COVER.has(id)) open.push([nx, ny, nz]);
    }
  }
  return { cells, open };
}
function lightCharcoalPile(x, y, z, [nx, ny, nz]) {
  if (piles.some((p) => p.cells.some(([cx, cy, cz]) => cx === x && cy === y && cz === z))) { toast(T`That pile is already smouldering`, 1500); return true; }
  const P = pileAt(x, y, z), hole = [x + nx, y + ny, z + nz];
  if (P.tooBig) { toast(T`That's too many logs for one pile (at most ${MAX_PILE})`); return true; }
  const others = P.open.filter(([ox, oy, oz]) => ox !== hole[0] || oy !== hole[1] || oz !== hole[2]);
  if (P.cells.length < 2 || others.length) {
    // not a covered pile: just a torch on a log, unless it nearly is one
    if (P.cells.length >= 4 && others.length <= 6) { toast(T`Cover the pile over with earth first: ${others.length} more gap${others.length > 1 ? 's' : ''} to fill (leave only the hole you light it through)`, 3000); return true; }
    return false;
  }
  inventory.consumeHeld();
  const t = PILE_TIME + PILE_PER_LOG * P.cells.length;
  piles.push({ cells: P.cells, hole, left: t, total: t, puff: 0 });
  sound.crackle?.(0.8);
  toast(T`The pile catches and starts to smoulder (${P.cells.length} logs, about ${Math.round(t / 60 * 10) / 10} minutes). Keep the air out!`, 3500);
  return true;
}
function tickPiles(dt) {
  for (let i = piles.length - 1; i >= 0; i--) {
    const p = piles[i];
    const [hx, hy, hz] = p.hole;
    if (!world.chunkAt(hx, hz)) continue;
    p.left -= dt;
    if ((p.puff -= dt) <= 0) { p.puff = 0.35; smoke.puff(hx + 0.5, hy + 0.3, hz + 0.5, { grey: 0.45, size: 0.6, life: 5, rise: 1.1 }); }
    // check it's still sealed (now and then)
    if ((p.check = (p.check ?? 0) - dt) > 0 && p.left > 0) continue;
    p.check = 0.5;
    const intact = p.cells.every(([x, y, z]) => world.get(x, y, z) === LOG);
    const leaks = intact ? p.cells.flatMap(([x, y, z]) => SIDES6.map(([dx, dy, dz]) => [x + dx, y + dy, z + dz]))
      .filter(([x, y, z]) => !(x === hx && y === hy && z === hz) && !PILE_COVER.has(world.get(x, y, z)) && world.get(x, y, z) !== LOG) : [];
    if (!intact || leaks.length) {
      // air got in: it flares up
      piles.splice(i, 1);
      for (const [x, y, z] of p.cells) if (world.get(x, y, z) === LOG && Math.random() < 0.6) igniteAt(x, y, z, true);
      for (const [x, y, z] of leaks.slice(0, 6)) igniteAt(x, y, z);
      if (Math.hypot(hx - player.pos.x, hz - player.pos.z) < 40) toast(T`Air got into the charcoal pile and it flared up!`, 2500);
      continue;
    }
    if (p.left <= 0) {
      piles.splice(i, 1);
      for (const [x, y, z] of p.cells) world.setBlock(x, y, z, CHARCOAL_HEAP);
      if (Math.hypot(hx - player.pos.x, hz - player.pos.z) < 40) toast(T`The charcoal pile has burnt down: ${p.cells.length} heaps of charcoal under the earth`, 3000);
      achieve('charcoal');
    }
  }
}

// ---------- v26 E: temple and sky-island puzzles, diving ----------
// A sunken temple's vault opens when each of its three levers matches the lamp above it (lit: on, dark: off).
// A sky island's opens when you step on its plates in the order of the wool over the vault's gate.
let puzzleTimer = 0;
const islandSteps = new Map(); // island "x,z" -> plate indexes stepped on so far
let lastPlate = null;
function openVault(gate, water, msg) {
  for (const [x, y, z] of gate) world.setBlock(x, y, z, water ? WATER : AIR);
  sound.boom(0.4); setTimeout(() => sound.ding(0.6), 300);
  toast(msg, 3000);
  achieve('vault');
}
function tickPuzzles(dt) {
  if ((puzzleTimer -= dt) > 0) return;
  puzzleTimer = 0.2;
  const g = world.generator, pcx = Math.floor(player.pos.x / CHUNK), pcz = Math.floor(player.pos.z / CHUNK);
  const fx = Math.floor(player.pos.x), fy = Math.floor(player.pos.y + 0.05), fz = Math.floor(player.pos.z);
  for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
    const t = g.templeAt(pcx + dx, pcz + dz);
    if (t && world.chunkAt(t.x, t.z) && world.get(...t.gate[0]) === VAULT_GATE) {
      const ok = t.levers.every(([x, y, z], i) => { const d = BLOCKS[world.get(x, y, z)]; return d?.switch === 'lever' && d.on === t.code[i]; });
      if (ok) openVault(t.gate, true, T`With a deep grinding, the vault gate sinks into the floor`);
    }
    const il = g.islandAt(pcx + dx, pcz + dz);
    if (il && world.chunkAt(il.x, il.z) && world.get(...il.gate[0]) === VAULT_GATE) {
      const k = il.plates.findIndex(([x, y, z]) => x === fx && y === fy && z === fz);
      const key = `${il.x},${il.z}`;
      if (k < 0) { if (lastPlate === key) lastPlate = null; continue; }
      if (lastPlate === key) continue; // still standing on it
      lastPlate = key;
      const steps = [...(islandSteps.get(key) ?? []), k];
      if (il.order[steps.length - 1] !== k) {
        islandSteps.set(key, []);
        if (sound.ready) sound.tone(140, 0.35, 0.25, 'square', 90);
        toast(T`Clunk. The plates reset: that wasn't the right order`, 2000);
      } else if (steps.length === 3) {
        islandSteps.delete(key);
        openVault(il.gate, false, 'Click, click, click... and the vault gate slides away');
      } else {
        islandSteps.set(key, steps);
        sound.click();
      }
    }
  }
}
let pumpTimer = 0, pumpNear = false;
function airPumpNear(dt) {
  if ((pumpTimer -= dt) > 0) return pumpNear;
  pumpTimer = 1;
  pumpNear = false;
  const px = Math.floor(player.pos.x), py = Math.floor(player.pos.y), pz = Math.floor(player.pos.z);
  for (let y = py; y <= Math.min(H - 1, py + 24) && !pumpNear; y++) for (let dz = -12; dz <= 12 && !pumpNear; dz++) for (let dx = -12; dx <= 12; dx++) {
    if (world.get(px + dx, y, pz + dz) === AIR_PUMP) { pumpNear = true; break; }
  }
  return pumpNear;
}

// ---------- v26 C: crop rotation ----------
// The soil remembers what grew in it last (see world.planted): the same crop again tires it.
const CROP_NAMES = { wheat: T`wheat`, carrot: T`carrots`, potato: T`potatoes`, pumpkin: T`pumpkins`, grape: T`grapes`, onion: T`onions`, tomato: T`tomatoes`, herb: T`herbs` };
const cropKind = (id) => (isWheat(id) ? 'wheat' : BLOCKS[id]?.crop?.kind ?? null);
function notePlanting(x, y, z, id) {
  const kind = cropKind(id);
  if (!kind) return 0;
  const tired = world.planted(x, y - 1, z, kind);
  if (world.soilRich(x, y - 1, z)) toast(T`The beans have left this soil rich: this crop will grow faster`, 2200);
  else if (tired >= 1) toast(T`This soil is ${tired >= 3 ? T`worn out` : tired === 2 ? 'tired' : T`a little tired`} from ${CROP_NAMES[kind]}: rotate crops, rest it a season, or fertilise it`, 2600);
  return tired;
}

// ---------- v26 B: thunderstorms, fire, hail ----------
// Some spells of rain are thunderstorms: lightning strikes the ground now and then within sight, lights up the
// sky, and can set trees alight; the thunder follows a moment later. Up in the mountains rain falls as hail,
// which stings if your head's bare.
const HAIL_HEIGHT = () => SEA_LEVEL + 26; // (v43: by sea level, as tall worlds sit higher)
let strikeIn = 20, hailIn = 3, flashLevel = 0;
const fires = new Map(); // "x,y,z" -> seconds left burning

// ---------- fireplaces ----------
// A fireplace burns what you feed it (tap it with logs, planks, sticks or coal), lighting and warming the
// room. Smoke rises out of the top of a chimney built straight up from it; with no chimney it puffs out
// into the room instead.
const hearths = new Map(); // "x,y,z" -> seconds of fire left
const MAX_HEARTH = 1800;
let hearthTimer = 0, smokyWarned = false;
function feedHearth(x, y, z, held) {
  const per = HEARTH_FUEL[held.id];
  const k = `${x},${y},${z}`, left = hearths.get(k) ?? 0;
  const n = Math.max(0, Math.min(held.count, Math.ceil((MAX_HEARTH - left) / per)));
  if (!n) { toast(T`The fireplace is full of fuel`, 1500); return; }
  takeFromHeld(n);
  hearths.set(k, left + n * per);
  const id = world.get(x, y, z);
  if (!BLOCKS[id].lit) world.setBlock(x, y, z, id + 4);
  sound.crackle(1);
  toast(T`The fire will burn for ${hearthTime(left + n * per)}${chimneyTop(x, y, z) ? '' : T` (build a chimney on top for the smoke)`}`, 2200);
}
const hearthTime = (t) => (t >= 90 ? `${Math.round(t / 60)} minutes` : `${Math.ceil(t)} seconds`);
// The top of the chimney over a fireplace: the y of the topmost chimney block, or 0 for none.
function chimneyTop(x, y, z) {
  let top = 0;
  for (let h = y + 1; h < H && world.get(x, h, z) === CHIMNEY; h++) top = h;
  return top;
}
function tickHearths(dt) {
  if (!hearths.size) return;
  hearthTimer -= dt;
  const puff = hearthTimer <= 0;
  if (puff) hearthTimer = 0.35;
  for (const [k, left] of [...hearths]) {
    const [x, y, z] = k.split(',').map(Number);
    if (!world.chunkAt(x, z)) continue;
    const id = world.get(x, y, z);
    if (!BLOCKS[id]?.hearth) { hearths.delete(k); continue; }
    const t = left - dt;
    if (t <= 0) { hearths.delete(k); if (BLOCKS[id].lit) world.setBlock(x, y, z, id - 4); continue; }
    hearths.set(k, t);
    if (!puff) continue;
    const near = Math.hypot(x + 0.5 - player.pos.x, z + 0.5 - player.pos.z);
    if (near > 96) continue;
    const top = chimneyTop(x, y, z);
    if (top && !world.isSolid(x, top + 1, z)) smoke.puff(x + 0.5, top + 1.05, z + 0.5, { grey: 0.62, size: 0.55, life: 5, rise: 1 });
    else if (!top) {
      // no chimney: smoke billows out of the front into the room
      const [dx, dz] = FACING_DIRS[BLOCKS[id].facing];
      if (Math.random() < 0.5) smoke.puff(x + 0.5 + dx * 0.6, y + 0.8, z + 0.5 + dz * 0.6, { grey: 0.45, size: 0.4, life: 3, rise: 0.5, spread: 0.4 });
      if (near < 6 && !smokyWarned) { smokyWarned = true; toast(T`The room is filling with smoke! Build a chimney up from the fireplace.`, 3000); }
    }
  }
}
// A burning fireplace close by warms you quickly.
function hearthNear(r = 6) {
  const px = player.pos.x, py = player.pos.y, pz = player.pos.z;
  for (const k of hearths.keys()) {
    const [x, y, z] = k.split(',').map(Number);
    if (Math.abs(x + 0.5 - px) <= r && Math.abs(y - py) <= 3 && Math.abs(z + 0.5 - pz) <= r) return true;
  }
  return false;
}
function topBlock(x, z) {
  for (let y = H - 1; y > 0; y--) { const id = world.get(x, y, z); if (id !== AIR && !(BLOCKS[id]?.liquid && !world.isWater(x, y, z))) return y; }
  return null;
}
function lightning(x, z) {
  const y = topBlock(x, z);
  if (y === null) return false;
  weather.bolt(x, y, z);
  flashLevel = Math.max(flashLevel, 0.55 * Math.max(0.25, weather.level));
  const d = Math.hypot(x + 0.5 - player.pos.x, z + 0.5 - player.pos.z);
  setTimeout(() => sound.thunder(Math.max(0.2, 1 - d / 120), d < 24), Math.min(3000, d * 25));
  const id = world.get(x, y, z);
  if (isFlammable(id)) { igniteAt(x, y, z, true); for (const [dx, dy, dz] of SIDES6) if (Math.random() < 0.5) igniteAt(x + dx, y + dy, z + dz, true); }
  else if (world.get(x, y + 1, z) === AIR && !world.isWater(x, y, z) && Math.random() < 0.3 && BLOCKS[id]?.solid) igniteAt(x, y + 1, z);
  if (d < 3 && Math.abs(player.pos.y - y) < 4) damage(6, T`Struck by lightning`);
  for (const m of mobs.mobs) if (!m.dying && Math.hypot(m.pos.x - x - 0.5, m.pos.z - z - 0.5) < 2.5) { m.burning = 4; if (m.spec.hostile && !m.spec.boss && !m.spec.summoned) m.dying = 0.4; } // ((F6) not a guardian, or what it calls up)
  chargeStormglass(x, y, z); // (F6)
  return true;
}
// Set fire to the block at (x, y, z) (burning it away), or light the air there.
function igniteAt(x, y, z, replace = false) {
  if (fires.size > 240) return;
  const id = world.get(x, y, z);
  if (!(replace ? isFlammable(id) : id === AIR)) return;
  world.setBlock(x, y, z, FIRE);
  fires.set(`${x},${y},${z}`, 3 + Math.random() * 5);
}
let burnTimer = 0;
function tickFires(dt) {
  flashLevel = Math.max(0, flashLevel - dt * 2.5);
  $('flash').style.opacity = flashLevel.toFixed(2);
  burnTimer -= dt;
  if (burnTimer > 0 || !fires.size) return;
  const step = 0.5 - burnTimer; burnTimer = 0.5;
  let nearest = Infinity;
  for (const [k, left] of [...fires]) {
    const [x, y, z] = k.split(',').map(Number);
    if (world.get(x, y, z) !== FIRE) { fires.delete(k); continue; }
    const wet = world.raining && world.skyAt(x, y + 1, z) >= MAX_LIGHT;
    const t = left - step * (wet ? 3 : 1);
    if (t <= 0) { fires.delete(k); world.setBlock(x, y, z, AIR); if (world.get(x, y - 1, z) === DRY_GRASS) world.setBlock(x, y - 1, z, DIRT); continue; } // (E7: scorched)
    fires.set(k, t);
    for (const [dx, dy, dz] of SIDES6) if (Math.random() < (wet ? 0.015 : 0.065) * step * 2) igniteAt(x + dx, y + dy, z + dz, true);
    if (!wet && world.get(x, y - 1, z) === DRY_GRASS) spreadGrassFire(x, y, z, step); // (E7: a dry summer's grass burns)
    nearest = Math.min(nearest, Math.hypot(x + 0.5 - player.pos.x, y + 0.5 - player.pos.y, z + 0.5 - player.pos.z));
    // standing in it burns
    if (Math.floor(player.pos.x) === x && Math.floor(player.pos.z) === z && (Math.floor(player.pos.y) === y || Math.floor(player.pos.y + 1) === y)) damage(1, T`Burned`);
  }
  if (nearest < 16 && Math.random() < 0.7) sound.crackle(1 - nearest / 16);
}
function tickStorm(dt) {
  if (weather.raining && weather.storm && weather.kind !== 'snow' && weather.kind !== 'sand' && (weather.overcast ?? 0) > 0.6) {
    strikeIn -= dt;
    if (strikeIn <= 0) {
      strikeIn = 6 + Math.random() * 16;
      const a = Math.random() * Math.PI * 2, d = 6 + Math.random() * 64;
      const x = Math.floor(player.pos.x + Math.cos(a) * d), z = Math.floor(player.pos.z + Math.sin(a) * d);
      if (world.chunkAt(x, z)) lightning(x, z);
    }
  }
  // hail: a sting now and then if you're out in it with nothing on your head
  if (weather.kind === 'hail' && weather.level > 0.5 && !armour[0]) {
    hailIn -= dt;
    if (hailIn <= 0) { hailIn = 3 + Math.random() * 3; damage(1, T`Pelted by hailstones`); }
  }
}

// ---------- seasons ----------
// The year turns through four seasons of SEASON_DAYS days each. Crops grow fastest in summer and
// barely at all in winter; leaves turn in autumn and fall in winter, and winter frosts the grass and
// brings snow instead of rain.
const SEASON_DAYS = 6;
const SEASONS = [
  { name: T`Spring`, grow: 1.25, arrives: T`spring is here: fresh leaves and quick-growing crops` },
  { name: T`Summer`, grow: 1.5, arrives: T`summer: crops grow fastest now` },
  { name: T`Autumn`, grow: 1, arrives: T`autumn: the leaves are turning` },
  { name: T`Winter`, grow: 0.35, arrives: T`winter: frost, snow, and crops that barely grow` },
];
const seasonOf = (d) => Math.floor((d - 1) / SEASON_DAYS) % 4;
let shownSeason = -1;
function applySeason() {
  const s = seasonOf(day);
  if (s === shownSeason || !world) return;
  shownSeason = s;
  world.growthRate = SEASONS[s].grow;
  world.season = s;
  paintSeason(atlasCanvas, s);
  atlas.needsUpdate = true;
}

// ---------- clock and compass ----------
// The gold clock reads the time of day (sunrise is 6:00, sunset 18:00); the compass shows which way you
// face and which way home is (your bed, or where the world started you).
function clockTime() {
  const mins = Math.floor(((sky.time * 24 + 6) % 24) * 60);
  return `${Math.floor(mins / 60)}:${String(mins % 60).padStart(2, '0')}`;
}
const POINTS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
const pointOf = (dx, dz) => POINTS[(Math.round(Math.atan2(dx, -dz) / (Math.PI / 4)) + 8) % 8]; // -z is north
function compassText() {
  const look = player.lookDir();
  let home = bedSpawn;
  if (!home) home = (world.spawnCache ??= world.generator.findSpawn());
  const dx = home.x + 0.5 - player.pos.x, dz = home.z + 0.5 - player.pos.z, d = Math.hypot(dx, dz);
  // and the nearest of your waypoints
  let near = null, nd = Infinity;
  for (const w of waypoints) { const wd = Math.hypot(w.x + 0.5 - player.pos.x, w.z + 0.5 - player.pos.z); if (wd < nd) { nd = wd; near = w; } }
  const mark = near ? ` · ${near.name} ${nd < 2 ? 'here' : `${Math.round(nd)} ${pointOf(near.x + 0.5 - player.pos.x, near.z + 0.5 - player.pos.z)}`}` : '';
  return `facing ${pointOf(look.x, look.z)} · ${bedSpawn ? 'bed' : 'start'} ${d < 2 ? 'here' : `${Math.round(d)} ${pointOf(dx, dz)}`}${mark}`;
}

// ---------- main loop ----------
let last = performance.now();
let coordsTimer = 0;
let stationRefresh = 0;
let unsavedCount = 0, lastEditAt = 0;
const perf = { frames: 0, since: 0, fps: 0 };
let wallDt = 0;
function frame(now) {
  requestAnimationFrame(frame);
  if (saverSkips(now)) return; // (F7: the battery saver's frame rate)
  const dt = Math.min((now - last) / 1000, 0.05);
  wallDt = Math.min((now - last) / 1000, 1); // (v48: real time, for Auto graphics and resolution, which watch slow frames)
  last = now;
  if (!world) return;
  // gameplay, streaming and rendering are isolated so an error in one can't stop the others
  try { stepGame(now, dt); } catch (err) { reportError(err); }
  try {
    if (!dead) { stations.tick(dt, world, setStationLit, powerAt, boostAt, crafterRecipe); apiculture.tick(dt, stations, world, beeEnv); }
    if (!dead && worldReady) { logistics.update(dt); if ((keepTimer -= dt) <= 0) { keepTimer = 1; world.keepLoaded = new Set(logistics.loaderChunks()); } }
    if (openStationAt && (stationRefresh -= dt) <= 0) { stationRefresh = 0.15; renderStation(); }
  } catch (err) { reportError(err); }
  // (F1) the time each frame may spend loading and meshing land: less on a phone, whose frames have less to spare
  try { world.update(player.pos.x, player.pos.z, scene, materials, isPhone || saving() ? 3 : 6, dt, player.pos.y); } catch (err) { reportError(err); }
  farLand.hush = inHush(player.pos.x); // (R1: the distant land is the world's; there's none in the Hush)
  farLand.update(player.pos, Math.floor(player.pos.x / CHUNK), Math.floor(player.pos.z / CHUNK), settings.viewDistance);
  gfx.sunDir.copy(sky.sunDir); gfx.clouds = sky.cloudInfo(); gfx.overcast = weather?.overcast ?? 0; gfx.underwater = !!player.eyeInWater;
  // (v46) the ground gets wet while it rains and dries off slowly after (it glints in the sun, see addTorchLight)
  const wetU = lightUniforms.uWet;
  wetU.value = Math.max(0, Math.min(1, wetU.value + dt * (weather?.raining && weather.kind === 'rain' ? 0.05 : -0.008)));
  try { findWaterLevel(dt); } catch (err) { reportError(err); }
  try { renderScreens(); } catch (err) { reportError(err); }
  const hand = viewMode === 0 && !photoMode && !dead;
  gfx.overlay = hand ? drawHand : null; // (path tracing draws it on its own picture)
  gfx.render(scene, camera);
  if (hand && !gfx.ptActive) viewmodel.render(renderer);
  updatePerf(now);
}

// (v46) the mirrors' pictures and a security camera's view, drawn before the main view. In first person your
// body is hidden from you, but it's in the mirror (and on camera).
function drawHand(r) { viewmodel.render(r); }
function renderScreens() {
  camera.updateMatrixWorld();
  const body = !dead && !avatar.root.visible ? [avatar.root] : [];
  screens.render(camera, { mirrors: !!gfx.opts.mirrors, show: body, hide: [highlight, crack], sky: scene.fog?.color, uniforms: gfxUniforms });
}

function updatePerf(now) {
  perf.frames++;
  if (now - perf.since < 500) return;
  perf.fps = Math.round((perf.frames * 1000) / (now - perf.since));
  perf.frames = 0;
  perf.since = now;
  if (!settings.perf) return;
  const st = world.stats(player.pos.x, player.pos.z);
  $('perf').textContent = T`${perf.fps} fps · view ${settings.viewDistance * CHUNK} blocks · ${fmtRes(renderer.getPixelRatio())} (${renderer.domElement.width}×${renderer.domElement.height})\n` +
    T`chunks: ${st.loaded} loaded, ${st.drawn} drawn, ${st.waiting} waiting` +
    (st.pending ? T`, ${st.pending} reading` : '') + (st.failed ? T`, ${st.failed} failed` : '') +
    T`\nanimals: ${mobs.animals} · creatures: ${mobs.creatures} (${difficulty().name})` +
    (lastError ? T`\nlast error: ${lastError}` : '');
}

function stepGame(now, dt) {
  // the player waits (frozen) until the chunk they're standing in has loaded
  const here = world.chunkAt(Math.floor(player.pos.x), Math.floor(player.pos.z), Math.floor(player.pos.y));
  if (paused || !here) controls.pollPad(); // (a gamepad can still open and close menus)
  if (photoMode) {
    controls.update();
    movePhotoCam(dt);
    fireworks.update(dt);
  } else if (!paused && here) {
    controls.update();
    const wasGround = player.onGround, wasWater = player.inWater, fallSpeed = -player.vel.y, prevY = player.pos.y;
    fireworks.update(dt);
    smoke.update(dt, { x: 0.3 + (weather.storm ? 1.2 : 0), z: 0.12 }, sky.light);
    carts.update(dt, world, (x, y, z) => powerAt(x, y, z) || (signalAt(x, y, z) ? 1 : 0), riding && { cart: riding, push: controls.moveZ, look: player.lookDir() },
      { day: lightUniforms.uDay.value, flicker: lightUniforms.uFlicker.value, ambient: lightUniforms.uAmbient.value });
    vehicles.update(dt, world, boarded && { v: boarded, moveX: controls.moveX, moveZ: controls.moveZ, jump: controls.jump, down: controls.down, yaw: player.yaw },
      { day: lightUniforms.uDay.value, flicker: lightUniforms.uFlicker.value, ambient: lightUniforms.uAmbient.value }, { fuel: burnCoal, wind: windAngle });
    player.sprinting = false; // (until player.update says otherwise: not while riding, seated or carried)
    if (riding) followCart();
    else if (boarded) followVehicle();
    else if (seated) followSeat();
    else if (zipping) tickZip(dt);
    else if (ridingMob) followMount();
    else if (tickGrapple(dt) || tickLift(dt)) { /* carried by the hook or a lift */ }
    else player.update(dt, { moveX: controls.moveX, moveZ: controls.moveZ, jump: controls.jump, down: controls.down, sprint: controls.sprint && (creative || hunger > 6) });
    if (player.pos.y < world.minY - 20) respawn();
    tickSprintFov(dt);
    playMovementSounds(dt, wasGround, wasWater, fallSpeed);
    world.tickWater(dt);
    world.tickPlants(dt);
    world.tickLeaves(dt);
    tickLamps(dt);
    tickExplore(dt); tickTreasure(dt); tickQuests(dt); tickGateArrive(dt); tickThresholds(dt); tickMist(dt); tickHushLife(dt); tickVigil(dt); tickDodgeButton(dt); tickAmbush(dt); tickTeams(dt); tickLocks(dt); tickPiles(dt); tickStables(dt); tickStalactites(dt); tickSnow(dt); tickVillages(dt); tickStorm(dt); tickF5(dt); tickFires(dt); tickLandHazards(dt); modEmit('tick', dt); tickPuzzles(dt); tickHearths(dt);
    crows.update(dt, world, player.pos, {
      day: lightUniforms.uDay.value,
      eat: (x, y, z) => world.setBlock(x, y, z, WHEAT_3 - 2), // back to green shoots
      caw: (p) => { const d = p.distanceTo(player.pos); if (d < 24) sound.mob('crow', 1 - d / 28); },
    });
    {
      const hours = (sky.time * 24 + 6) % 24;
      critters.update(dt, world, player, {
        night: Math.max(0, Math.min(1, (0.55 - lightUniforms.uDay.value) * 2.5)), dusk: hours > 18.3 && hours < 20.5,
        season: seasonOf(day), raining: weather.raining, light: Math.max(lightUniforms.uDay.value, lightUniforms.uAmbient.value),
      });
      const tmp = world.generator?.temp?.(player.pos.x / 360, player.pos.z / 360, 2) ?? 0;
      sealife.update(dt, world, player, {
        night: Math.max(0, Math.min(1, (0.55 - lightUniforms.uDay.value) * 2.5)), warm: tmp > -0.05, swimming: !!player.inWater,
        light: Math.max(lightUniforms.uDay.value, lightUniforms.uAmbient.value) * (player.eyeInWater ? 0.8 : 1),
      });
    }
    tickPets(dt);
    tickWolves(dt);
    tickFuses(dt);
    tickSwitches(dt);
    tickProgress(dt);
    tickEffects(dt);
    captions.update(dt);
    tickMusicBoxes(dt); tickNotePuffs(dt);
    tickBoss(dt); tickWardens(dt);
    tickFinale(dt);
    tickSettlement(dt); tickIsles(dt);
    tickMorning();
    tickHazards(dt);
    tickAilments(dt);
    tickBatteryGear(dt);
    tickPads(dt);
    tickHum(dt);
    tickMachineSounds(dt);
    tickAutoGfx(wallDt);
    tickAutoRes(wallDt);
    try { tickRipples(dt); } catch (err) { reportError(err); }
    try { tickNet(dt); } catch (err) { reportError(err); }
    renderBossBar();
    updateHunger(dt);
    updateHealth(dt, wasGround, prevY);
    const picked = arrows.update(dt, {
      world, mobs, player, light: { day: lightUniforms.uDay.value, flicker: lightUniforms.uFlicker.value, ambient: lightUniforms.uAmbient.value },
      // arrows bump animals, and hurt creatures more the further the bow was drawn
      onHitMob: (m, arrow, from) => {
        if (arrow.spear) dropSpear(arrow);
        if (m.spec.hostile) {
          const base = arrow.spear ? spearThrowDamage(arrow) : arrow.bolt ? BOLT_DAMAGE : Math.round(2 + 6 * arrow.power);
          const dmg = base * (arrow.silver ? 2 : 1) * (1 + skillPerk(arrow.spear ? 'melee' : 'ranged', arrow.spear ? 'meleeDmg' : 'arrowDmg')), wasDying = !!m.dying;
          if (arrow.spear && hasEnch(arrow.spear, 'flame') && !m.spec.burns) m.burning = 4;
          giveDrops(mobs.hurt(m, dmg, from, false, { pierce: !!arrow.bolt }));
          if (mobs.blocked) toast(T`The ${SPECIES[m.kind].name?.toLowerCase() ?? m.kind}'s slab turns it aside`, 1200);
          else if (!wasDying) foughtSkill(arrow.spear ? 'melee' : 'ranged', m, dmg);
        }
        else mobs.bump(m, from);
      },
      onSpearLost: (a) => dropSpear(a),
      onHitPlayer: (dmg, from, a) => {
        if (dead || dodging() || shieldBlocks(from, dmg)) return;
        damage(armoured(dmg), a?.from && SPECIES[a.from] ? SPECIES[a.from].cause : a?.trap ? T`A dart trap got you.` : T`A thornspitter shot you full of thorns.`);
        if (SPECIES[a?.from]?.shot === 'frost' && !guarded('chill')) { ailments.chill = Math.min(1.5, ailments.chill + 0.35); }
      },
    });
    for (const id of picked) { if (typeof id === 'object') { if (inventory.addItem(id) > 0) dropSpear({ spear: id, pos: player.pos.clone().setY(player.pos.y + 1) }); } else inventory.add(id, 1); sound.pop(); }
    updateFishing(dt);
    bees.update(dt, world, player, { day: lightUniforms.uDay.value, flicker: lightUniforms.uFlicker.value, ambient: lightUniforms.uAmbient.value }, sky.light);
    mobs.sneaking = controls.down && player.onGround; // (deer let you creep up on them)
    const hushHere = inHush(player.pos.x);
    if (hushHere) { mobs.record(player, swungSince); mobs.lure = !dead && LURES.has(inventory.heldId()); } // ((R4) for the echoes and moths)
    swungSince = false;
    mobs.update(dt, player, { day: lightUniforms.uDay.value, flicker: lightUniforms.uFlicker.value, ambient: lightUniforms.uAmbient.value },
      { difficulty: difficulty(), daylight: sky.light, storm: !!weather.storm, playerDead: dead, day, hush: hushHere, dim: hushHere && (sky.breath ?? 1) < 0.5,
        ride: ridingMob && { moveX: controls.moveX, moveZ: controls.moveZ, yaw: player.yaw, pitch: player.pitch, jump: controls.jump } });
    if (ridingMob) followMount();
  }
  // write edited chunks to storage shortly (1.5 s) after the player stops changing them
  if (world.unsaved.size !== unsavedCount) { unsavedCount = world.unsaved.size; lastEditAt = now; }
  if (unsavedCount && now - lastEditAt > 1500 && worldReady) { world.saveChunks(); unsavedCount = 0; }
  kinetics.update(paused ? 0 : dt, world, { day: lightUniforms.uDay.value, flicker: lightUniforms.uFlicker.value, ambient: lightUniforms.uAmbient.value });
  for (const [x, y, z] of kinetics.dropped.splice(0)) loose.spawn({ id: DRIVE_BELT, count: 1 }, { x: x + 0.5, y: y + 0.5, z: z + 0.5 }, { x: 0, y: 2, z: 0 }, 0.5); // a drive belt that came off
  tickBlasts(dt);
  tickMeteors(dt);
  minimap.show(!paused && inventory.heldId() === MAP);
  minimap.update(world, player, bedSpawn ?? (world.spawnCache ??= world.generator.findSpawn()), waypoints);
  worldMap.draw();
  try {
    machines.tick(paused ? 0 : dt, world, kinetics, stations, { day: lightUniforms.uDay.value, flicker: lightUniforms.uFlicker.value, ambient: lightUniforms.uAmbient.value });
    electric.update(paused ? 0 : dt, world, kinetics, stations, electricHooks);
    loose.update(paused || dead ? 0 : dt, world, {
      player, pickup: pickUpLoose, canTake: (st) => (st.wear || st.ench?.length || st.pack ? inventory.slots.some((x) => !x) : inventory.room(st.id) > 0), insert: (x, y, z, item, n) => machines.insert(world, stations, x, y, z, item, n, false),
      light: { day: lightUniforms.uDay.value, flicker: lightUniforms.uFlicker.value, ambient: lightUniforms.uAmbient.value },
    });
  } catch (err) { reportError(err); }
  frames.update(dt, world, { day: lightUniforms.uDay.value, flicker: lightUniforms.uFlicker.value, ambient: lightUniforms.uAmbient.value });
  paintings.update(dt, world, { day: lightUniforms.uDay.value, flicker: lightUniforms.uFlicker.value, ambient: lightUniforms.uAmbient.value });
  screens.update(dt, world);
  signs.update(dt, world, { day: lightUniforms.uDay.value, flicker: lightUniforms.uFlicker.value, ambient: lightUniforms.uAmbient.value });
  tickGhosts(dt); updateBpPreview(); // (F3)
  coordsTimer -= dt;
  if (coordsTimer <= 0) {
    coordsTimer = 0.25;
    applySeason();
    $('coords').textContent = T`Day ${day} · ${SEASONS[seasonOf(day)].name}   X ${Math.floor(player.pos.x)}  Y ${Math.floor(player.pos.y)}  Z ${Math.floor(player.pos.z)}` +
      (inventory.count(GOLD_CLOCK) ? `   🕰 ${clockTime()}` : '') + (inventory.count(COMPASS) ? `   🧭 ${compassText()}` : '') +
      (effectsText() ? `   ${effectsText()}` : '') + (boarded?.sail ? T`   ⛵ wind from the ${windFrom()}` : '');
  }

  const eye = player.eye;
  camera.position.copy(photoMode ? photoCam : eye);
  if (quakeShake > 0 && !photoMode) camera.position.add(new THREE.Vector3((Math.random() - 0.5) * quakeShake, (Math.random() - 0.5) * quakeShake, (Math.random() - 0.5) * quakeShake)); // (E7)
  camera.rotation.set(player.pitch, player.yaw, 0);
  if (!photoMode && viewMode > 0) thirdPersonCamera(eye);
  try { updateMe(paused ? 0 : dt); } catch (err) { reportError(err); }

  const biome = world.generator.biomeAt(Math.floor(player.pos.x), Math.floor(player.pos.z));
  const hush = inHush(player.pos.x); // (R1: no weather in the Hush, and its own sky)
  // in winter it snows rather than rains in temperate land
  weather.update(paused ? 0 : dt, eye, biome === 'temperate' && seasonOf(day) === 3 ? 'tundra' : biome, hush ? 0 : world.skyAt(Math.floor(eye.x), Math.min(H - 1, Math.floor(eye.y) + 1), Math.floor(eye.z)),
    eye.y > HAIL_HEIGHT(), Math.cos(sky.time * Math.PI * 2), sky.light);
  sky.weather = hush ? { overcast: 0, level: 0, kind: 'rain' } : { overcast: weather.overcast, level: weather.level, kind: weather.kind };
  sky.hush = hush;
  world.raining = weather.raining && biome !== 'desert' && !hush;
  world.daylight = sky.light; // (v34: drying racks)
  sound.weather(paused ? 0 : weather.level, weather.kind);
  if (worldReady) music.update(dt, paused ? null : musicMood(dt), paused ? null : recordNear(dt));
  const before = sky.time;
  if (world && worldReady) { tickBeams(paused ? 0 : dt); sky.mist = inHush(player.pos.x) ? 0 : mistNow(); }
  sky.voidK = world.minY < 0 ? Math.max(0, Math.min(1, (-2 - eye.y) / 10)) : 0; // (Cb1: black below the surface layer)
  sky.clock = (day + sky.time) * DAY_LENGTH; // ((R3) the Hush breathes on the world's clock)
  sky.update(paused ? 0 : dt, eye, lightUniforms.uDay, player.eyeInWater);
  if (sky.time < before) { // the clock wrapped round to sunrise
    day++; caneToday = 0;
    if (stakes === 'hardcore' && day >= 10 && !creative) achieve('hardcore');
    const turned = seasonOf(day) !== seasonOf(day - 1);
    toast(turned ? T`Day ${day}: ${SEASONS[seasonOf(day)].arrives}` : T`Day ${day}`, turned ? 4000 : 2500);
    applySeason();
  }
  lightUniforms.uFlicker.value = 0.93 + 0.04 * Math.sin(now * 0.011) + 0.03 * Math.sin(now * 0.029);
  $('underwater').classList.toggle('show', player.eyeInWater);
  waterTex.offset.x = (waterTex.offset.x + dt * 0.06) % 1;
  waterTex.offset.y = (waterTex.offset.y + dt * 0.025) % 1;

  const look = player.lookDir();
  REACH = BASE_REACH + skillReach + (ITEMS[inventory.heldId()]?.reach ?? 0); // ((R4) gleam tools reach a block further)
  target = paused ? null : world.raycast(eye, look, REACH);
  targetMob = paused ? null : mobs.raycast(eye, look, REACH + (isSpear(inventory.heldId()) ? SPEAR_REACH : 0)); // (E5: a spear reaches further)
  if (targetMob && targetMob.t > REACH && !targetMob.mob.spec.hostile) targetMob = null; // (at night creatures only)
  targetCart = paused || riding ? null : carts.raycast(eye, look, REACH);
  if (targetCart && ((target && target.t < targetCart.t) || (targetMob && targetMob.t < targetCart.t))) targetCart = null;
  if (targetCart) { target = null; targetMob = null; }
  targetVehicle = paused || riding || boarded ? null : vehicles.raycast(eye, look, REACH);
  if (targetVehicle && ((target && target.t < targetVehicle.t) || (targetMob && targetMob.t < targetVehicle.t) || (targetCart && targetCart.t < targetVehicle.t))) targetVehicle = null;
  if (targetVehicle) { target = null; targetMob = null; targetCart = null; }
  // whichever is closer wins: an animal in front of a block, or a block in front of an animal
  if (targetMob && target && target.t < targetMob.t) targetMob = null;
  if (targetMob) target = null;
  // (another player, with PvP on: when nothing else is closer)
  targetPlayer = !paused && !photoMode && net.live && net.pvp && !riding && !boarded ? net.raycast(eye, look, REACH) : null;
  if (targetPlayer && [target, targetMob, targetCart, targetVehicle].some((o) => o && o.t < targetPlayer.t)) targetPlayer = null;
  if (targetPlayer) target = targetMob = targetCart = targetVehicle = null;
  if (photoMode) target = targetMob = targetCart = targetVehicle = null;
  if (target) {
    highlight.visible = true;
    // (round what's there: a torch's stick, a ladder's rungs, not the whole cell)
    const b = [16, 16, 16, 0, 0, 0];
    for (const p of target.boxes ?? [[0, 0, 0, 16, 16, 16]]) for (let i = 0; i < 3; i++) { b[i] = Math.min(b[i], p[i]); b[i + 3] = Math.max(b[i + 3], p[i + 3]); }
    highlight.scale.set((b[3] - b[0]) / 16, (b[4] - b[1]) / 16, (b[5] - b[2]) / 16);
    highlight.position.set(target.x + (b[0] + b[3]) / 32, target.y + (b[1] + b[4]) / 32, target.z + (b[2] + b[5]) / 32);
  } else highlight.visible = false;

  updateLookTip();
  tickChestMark(now);
  if (!paused && !photoMode) updateBreaking(dt);
  else crack.visible = false;
}
requestAnimationFrame(frame);

boot().catch(reportError);

// Keep the game files fresh (and playable offline). Only works on https or localhost.
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});

// expose for debugging in the console
window.minicraft = {
  get guided() { return guided; }, captions, applyAccess, tickGuidedStart, renderGuided, // (next D)
  gfx, highlight, get target() { return target; }, get controls() { return controls; }, farLand, viewmodel, avatar, swingArm, ripples, waterSurfaceAt, net, ownsSpot, get activeSlot() { return activeSlot; }, mpLeave, pendingEdits, get viewMode() { return viewMode; },
  get world() { return world; }, player, inventory, saveGame, sky, sound, breakBlock, mobs,
  get hunger() { return hunger; }, set hunger(v) { hunger = v; renderHunger(); },
  get day() { return day; },
  get paused() { return paused; },
  get health() { return health; }, set health(v) { health = v; renderHealth(); },
  get poisoned() { return poisoned; }, get dead() { return dead; }, get air() { return air; }, set air(v) { air = v; },
  arrows, fishing, kinetics, electric, lightUniforms, bees, catchAt, seasonOf, applySeason, set day(v) { day = v; applySeason(); }, frames, signalAt, setSwitch, logic, machines, carts, minimap, signs, armour, damage, placeRail, getInCart, getOutOfCart,
  get riding() { return riding; }, explode, lightFuse, fuses, clockTime, compassText, place, editSign, closeSign, openInventory, closeInventory, chestMove, lamps, tickLamps, sleepUntilMorning, stations, openStation, closeStation,
  get caneToday() { return caneToday; }, get creative() { return creative; }, set creative(v) { creative = v; applyCreative(); }, toggleFly, wand, useWand, get achieved() { return achieved; }, achieve, worldMap, openMap, closeMap, openGuide, switchSlot, store, saveGame, renderWorlds, openWorlds, exportSlot, get target() { return target; }, set target(v) { target = v; }, applyKeys, renderKeys, camera, get controls() { return controls; }, loose, throwHeld, get waypoints() { return waypoints; }, toggleWaypoint, sortSlots, quickStack, dropMeteor, get meteors() { return meteors; }, weather, openTrade, closeTrade, mountMob, dismount, get ridingMob() { return ridingMob; }, effects, armourWear, useAnvil, rollLoot, settings,
  get skills() { return skills; }, set skills(v) { skills = loadSkills(v); skillsChanged(); }, train, skillPerk, openSkills, closeSkills, get reach() { return REACH; },
  get bedSpawn() { return bedSpawn; }, fertilise, openJournal, closeJournal, get packs() { return packs; }, radiationAt, vehicles, boardVehicle, leaveVehicle, get boarded() { return boarded; }, get seated() { return seated; }, crows, onInvSlot, onStationSlot, quickMoveInv, quickMoveStation, usedIn, itemTipHTML, critters, tickPets, sealife, useRecordPlayer, recordNear, docs, docGet, docPut, openBookEdit, openBookRead, closeBook, signBook, takeLecternBook, openPlay, closePlay, playKey, keepRecording, stopRecording, get playing() { return playing; }, get bookView() { return bookView; }, tuneNoteBlock, noteInstrument, useLectern, usePress, useMusicBox, holderOf, boxPlayers, tunes, LORE_KEYS, placeBanner, bannerBroken, namedBanners, renderInventory, placeGate, useGate, gateBroken, gateList, travelGate, closeGatePanel, tickOldWays, startOldWays, knowsOldWays, dodge, dodging, parried, tickDodgeButton, throwSpear, loadCrossbow, fireCrossbow, updateSpearAndCrossbow, hitMob, get targetMob() { return targetMob; }, set targetMob(v) { targetMob = v; }, set parryAt(v) { parryAt = v; }, get oldWays() { return oldWays; }, set oldWays(o) { oldWays = o; }, openLoom, closeLoom, get loomStack() { return loomStack; }, ghosts, ghostView, bpPreview, bpHeld, bpOrigin, saveBlueprint, snapToGhost, tickSatchel, renderMissing, bpRead, setBlueprint, buildBp, addGhost, clearGhost, checkGhost, nearestGhost, tickGhosts, turnBlueprint, flipBlueprint, openBpBook, closeBpBook, bookImport, bookCode, bookTake, bookPutAll, bookList, saveGhosts, loadGhosts, askBpName, closeBpName, useBlueprint, paintedId, rollerLoad, withShingles, forecastText, vaneFacing, vaneText, frostNight, harmCrops, tickCropWeather, tickTides, tideHigh, cropSpared, tickHotSpring, skyKindAt, openCarto, closeCarto, cartoCopyMap, cartoAct, cartoMerge, readChart, myChartLand, get frostDone() { return frostDone; }, set frostDone(v) { frostDone = v; }, bannerIcon, useStand, undoEdit, undoStack, get catGiftDay() { return catGiftDay; }, get villageGrowth() { return villageGrowth; }, notePlanting, tickPuzzles, airPumpNear, useStable, stableNear, horseLabel, logistics, openLogistics, closeLogistics, placeOrder, get lpOpen() { return lpOpen; }, music, musicMood, get guideDone() { return guideDone; }, get guideClaimed() { return guideClaimed; }, tickGuidebook, openGuidebook, closeGuidebook, claimGoal, goalMet, fineChance, fineHarvest, showProduce, foodContest, specialTrades, trainerTrades, readSkillBook, get quests() { return quests; }, get visited() { return visited; }, readSignpost, postSpots, wagonSpots, tickTavern, tavernName, tavernSpots, oldVillagePlots, innPlots, pavilion, openTavern, closeTavern, standRound, rentRoom, rumourPlaces, get rumours() { return rumours; }, get tale() { return tale; }, set tale(t) { tale = t; }, get talesDone() { return talesDone; }, tickTale, renderTavern, get tavernAt() { return tavernAt; }, tickRoadside, bigWagonSpots, bigWagonFits, bigWagonCells, teams, openWagon, closeWagon, travelTo, get ambush() { return ambush; }, set nextRoadEvent(e) { nextRoadEvent = e; }, tickAmbush, hearRumour, bountyOffers, passTime, villagesAround, villageQuests, acceptQuest, finishQuest, questKill, tickQuests, openQuests, closeQuests, renderQuestLog, catchAt, stockStable, tickStables, mangers, openSaddlebags, honeyAt, apiculture, scoopHive, beeEnv, fitUpgrade, piles, lightCharcoalPile, tickPiles, searchChests, takeFromChest, markChest, get chestMark() { return chestMark; }, enterPhotoMode, exitPhotoMode, snapPhoto, get photoMode() { return photoMode; }, photoCam, get lastPhoto() { return lastPhoto; }, tickStalactites, loosenStalactite, fallingRocks, shaking, workLock, findLock, tickLocks, openGates, lockJobs, hangRopeLadder, layBridge, rollUpRope, fireworks, ringBell, requestFor, festivalToday, repOf, addRep, tradeCost, tickFestival, villageEntry, hearths, tickHearths, feedHearth, chimneyTop, smoke, renderPins, togglePin, lightning, igniteAt, fires, tickFires, tickStorm, growVillage, buildVillageHouse, startSite, fillBeds, roadEndPlots, siteColumnOk, stallPrice, tickStalls, tickVillages, set catGiftDay(v) { catGiftDay = v; }, get places() { return places; }, get treasures() { return treasures; }, readTreasureMap, tickTreasure, beams, tickBeams, beaconSpots: () => beaconSpots, mistNow, tickSnow, tickExplore, sitOn, standUp, useDisplay, zips, linkZip, startZip, get zipping() { return zipping; }, burnCoal, get health() { return health; }, set health(v) { health = v; }, paintings, screens, tuneMonitor, tiltCamera, placeSwitchRail, signalAt, ailments, armourEnch, openAltar, lairNear, useBed, eat, drinkTea,
};

// ---------- v31: catching bees ----------
// A bee scoop takes the colony out of a wild hive (one with honey in it): a princess and a drone or two of the
// local species, and whatever comb was in it. The empty hive is left behind for a new swarm.
function scoopHive(x, y, z, tid) {
  if (BLOCKS[tid].apiary) { toast(T`An apiary's bees won't leave it: scoop a wild hive`, 2200); return; }
  const lv = BLOCKS[tid].hive;
  if (lv < 1) { toast(T`No bees have moved into this hive yet`, 2000); return; }
  const sp = wildSpecies(world.generator.biomeAt(x, z)), drones = 1 + (Math.random() < 0.5 ? 1 : 0);
  world.setBlock(x, y, z, BEE_HIVE);
  giveDrops([[princessOf(sp), 1], [droneOf(sp), drones], ...(lv > 1 ? [[HONEYCOMB, lv - 1]] : [])]);
  sound.pop();
  toast(T`You scoop up a colony of ${BEE_SPECIES[sp].name.toLowerCase()} bees: a princess and ${drones === 1 ? T`a drone` : T`two drones`}`, 2500);
  achieve('bees');
}
apiculture.onYoung = (x, y, z, sp, mate, kids) => {
  const fresh = kids.filter((k) => k !== sp && k !== mate);
  if (!fresh.length) return;
  achieve('mutation');
  if (Math.hypot(x + 0.5 - player.pos.x, z + 0.5 - player.pos.z) < 32) toast(T`A new kind of bee in the bee house: ${[...new Set(fresh)].map((k) => BEE_SPECIES[k].name.toLowerCase()).join(' and ')}!`, 3000);
};

// ---------- v32: tree taps ----------
import { CHOC_MOULD, CHOC_CAKE, CAKE_SLICES, MOULD_BARS, MELTED_CHOC, CHOC_BAR, MOULD_FILLS, mouldFill } from './blocks.js';
import { FESTIVAL_FAVOURITES, contestScore, GUANO, BANDAGE, WHISKY, OLD_WHISKY } from './blocks.js';
import { GLIDER, isWetId, KELP, RECORD_PLAYER, RECORD_MOODS, RECORD_NAMES, isRecordPlayer, ARMOUR_STAND, isStand } from './blocks.js';
import { MIRROR, CAMERA, MONITOR, METAL_BLOCKS, isCamera, isMonitor, T as TILES, plateOf, PLATES } from './blocks.js';
import { Screens } from './screens.js';
import { TREE_TAP, LATEX, MAX_LATEX, POLYMER_BOAT, DEMO_CHARGE, DETONATOR, DEMO_RADIUS, DETONATOR_LINKS, DETONATOR_RANGE } from './blocks.js';
// Tapping a tree tap takes the latex in it.
function useTap(x, y, z, tid) {
  const lv = BLOCKS[tid].tap;
  if (lv > 0) {
    world.setBlock(x, y, z, TREE_TAP);
    giveDrops([[LATEX, lv]]);
    sound.pop();
    toast(T`You take ${lv} latex from the tap`, 1500);
    achieve('latex');
  } else toast(world.tapOnTree(x, y, z) ? T`Latex is dripping slowly into the tap (0/${MAX_LATEX})` : T`Put the tap against a tree trunk: latex drips into it`, 2000);
}
window.minicraft.useTap = useTap;

// A detonator remembers the demolition charges linked to it (in the item itself, so it keeps them when you
// put it away). Tap a charge to link it (or unlink it); use the detonator anywhere else to set them all off,
// one after another, as long as you're within DETONATOR_RANGE of each.
function useDetonator(held, target) {
  const links = (held.links ??= []);
  const id = target && world.get(target.x, target.y, target.z);
  if (target && (id === DEMO_CHARGE || id === DEMO_CHARGE + 1)) {
    const i = links.findIndex(([x, y, z]) => x === target.x && y === target.y && z === target.z);
    if (i >= 0) { links.splice(i, 1); world.setBlock(target.x, target.y, target.z, DEMO_CHARGE); toast(T`Charge unlinked (${links.length} linked)`, 1500); }
    else if (links.length >= DETONATOR_LINKS) toast(T`A detonator can only hold ${DETONATOR_LINKS} charges`, 1800);
    else { links.push([target.x, target.y, target.z]); world.setBlock(target.x, target.y, target.z, DEMO_CHARGE + 1); toast(T`Charge linked (${links.length} linked). Stand well back, then use the detonator.`, 2200); }
    sound.click(); inventory.onChange();
    return;
  }
  if (!links.length) { toast(T`No charges linked: tap demolition charges with the detonator first`, 2000); return; }
  let fired = 0, far = 0;
  for (const [x, y, z] of links) {
    if (world.get(x, y, z) !== DEMO_CHARGE + 1) continue;
    if (Math.hypot(x + 0.5 - player.pos.x, y + 0.5 - player.pos.y, z + 0.5 - player.pos.z) > DETONATOR_RANGE) { far++; continue; }
    lightFuse(x, y, z, 1 + fired * 0.15);
    fired++;
  }
  held.links = far ? links.filter(([x, y, z]) => world.get(x, y, z) === DEMO_CHARGE + 1 && !fuses.has(`${x},${y},${z}`)) : [];
  inventory.onChange();
  sound.click();
  if (fired) { toast(T`Detonating ${fired} charge${fired > 1 ? 's' : ''}!${far ? T` (${far} out of range)` : ''}`, 2000); achieve('demolition'); }
  else toast(far ? T`The linked charges are out of range` : T`None of the linked charges are left`, 2000);
}
window.minicraft.useDetonator = useDetonator;
// ---------- (next B) mornings ----------
// Whatever moved the day on (the sun coming up, sleeping through the night, or the host's clock playing
// together), the things that happen each morning happen once.
let lastMorning = 0;
function tickMorning() {
  if (!worldReady || day === lastMorning) return;
  const first = lastMorning === 0;
  lastMorning = day;
  if (first) return; // (just loaded: not a new morning)
  modEmit('morning', day); // (E8)
  companionMorning();
  settlementMorning();
  vigilMorning(); // (R5)
  if (finale?.step === 5 && !finale.dim && day >= (finale.won ?? day) + RISE_DAYS) {
    finale.dim = true;
    toast(T`Far off at the Starfall, the star flickers and dims: the Gloam has gathered itself again.`, 5000);
  }
}

// ---------- (next B) a settlement of your own ----------
// Set down a founding stone well away from other villages, and build homes round it: a bed with a roof over it
// is a home. Each morning, while there's a home standing empty, someone new moves in (up to twelve). They take
// up whatever work the place has to offer (an anvil, an oven, bookshelves; otherwise they farm), go about
// their day like any villager, trade with you, and each morning add a little of what they make to the stone's
// store for you to collect. Tap the stone to name the place, see who lives there and collect.
const SETTLE_R = 32, SETTLE_MAX = 12, SETTLE_STORE_DAYS = 5;
const SETTLER_NAMES = ['Aldo', 'Briony', 'Cass', 'Dorran', 'Elspeth', 'Fen', 'Gwyn', 'Hal', 'Ida', 'Jory', 'Kit', 'Linnet', 'Merrow', 'Nell', 'Orrin', 'Pell', 'Quill', 'Rue', 'Sable', 'Tobin', 'Una', 'Vesper', 'Wren', 'Yarrow'];
const SETTLE_NAMES = ['Hearthrest', 'Brightwater', 'Stonecross', 'Larkfield', 'Fernholt', 'Wildmere', 'Kettlebrook', 'Ambervale', 'Thistledown', 'Copperhill'];
const SETTLE_SIZES = [[10, T`Town`], [6, T`Village`], [3, T`Hamlet`], [0, T`Homestead`]];
const settleSize = (n) => SETTLE_SIZES.find(([k]) => n >= k)[1];
// what each kind of settler makes for you, each morning
const SETTLER_MAKES = { farmer: [BK.BREAD, 2], cook: [BK.BAKED_FISH, 2], blacksmith: [BK.IRON_INGOT, 1], cleric: [BK.HEAL_TEA, 1], fisher: [BK.RAW_FISH, 3] };
// the work a settlement offers, by the blocks round its stone
const SETTLE_WORK = [['blacksmith', (t) => t === BK.ANVIL], ['cook', (t) => t >= BK.OVEN && t < BK.OVEN + 8], ['cleric', (t) => t === BK.BOOKSHELF]];
let settlement = null; // { x, y, z, name, day, settlers: [{ name, sex, job, work, bed: {x, y, z}, day }], store: [[id, n]], last }
let settleV = null; // (the settlement, shaped like a village for the villagers who live there)

function settleVillage() {
  if (!settlement) { settleV = null; return null; }
  const S = settleV ??= { settlement: true, layout: 0, radius: 24, houses: [], folk: [], works: [], farms: [], stalls: [], buildings: [] };
  Object.assign(S, { x: settlement.x, y: settlement.y, z: settlement.z, name: settlement.name, size: 'settlement' });
  S.houses.length = 0; S.folk.length = 0;
  settlement.settlers.forEach((p, i) => {
    const h = { x: p.bed.x, y: p.bed.y, z: p.bed.z, door: [0, 0], beds: [] }; // (walks to the bed, and goes to sleep in it)
    S.houses.push(h);
    S.folk.push({ i, role: 'adult', sex: p.sex, job: p.job, work: p.work, house: h });
  });
  return S;
}
// Why a founding stone can't go here, or null.
function cantFound(x, z) {
  if (settlement) return T`You've founded ${settlement.name} already (tap its stone to pack it up while no one lives there)`;
  const v = world.generator.nearestVillage(x, z, 2);
  if (v && Math.hypot(v.x - x, v.z - z) < 96) return T`Too close to ${v.name}: found your own place further off`;
  return null;
}
function foundSettlement(x, y, z) {
  const n = (Math.abs(x * 7 + z * 13) >>> 0) % SETTLE_NAMES.length;
  settlement = { x, y, z, name: SETTLE_NAMES[n], day, settlers: [], store: [], last: day };
  settleVillage();
  places = places.filter((p) => p.kind !== 'settlement');
  places.push({ kind: 'settlement', x, z, name: settlement.name });
  const g = villageEntry(settleV); g.rep = Math.max(g.rep ?? 0, 40); // (your own people count you a friend)
  sound.ding(0.6);
  toast(T`You founded ${settlement.name}! Build homes round the stone (a bed with a roof over it): each morning, someone new moves into an empty one.`, 5500);
}
// The beds round the stone that count as homes: under a roof, and not the one you sleep in yourself.
function settleHomes() {
  const s = settlement, out = [];
  if (!s) return out;
  for (let dz = -SETTLE_R; dz <= SETTLE_R; dz++) for (let dx = -SETTLE_R; dx <= SETTLE_R; dx++) {
    const x = s.x + dx, z = s.z + dz;
    if (!world.chunkAt(x, z)) continue;
    for (let y = s.y - 8; y <= s.y + 16; y++) {
      const t = world.get(x, y, z);
      if (t < BK.BED || t >= BK.BED + 4) continue; // (the head of a bed)
      if (bedSpawn && Math.abs(bedSpawn.x - x) + Math.abs(bedSpawn.z - z) <= 1 && bedSpawn.y === y) continue;
      if (homes.some((h) => h.bed.x === x && h.bed.y === y && h.bed.z === z)) continue;
      let roof = false;
      for (let k = 1; k <= 12 && !roof; k++) roof = world.get(x, y + k, z) !== 0;
      if (roof) out.push({ x, y, z });
    }
  }
  return out;
}
const sameBed = (a, b) => a.x === b.x && a.y === b.y && a.z === b.z;
function settleWork(job) {
  const s = settlement;
  for (const [j, test] of SETTLE_WORK) {
    if (j !== job) continue;
    for (let dz = -SETTLE_R; dz <= SETTLE_R; dz++) for (let dx = -SETTLE_R; dx <= SETTLE_R; dx++) for (let y = s.y - 6; y <= s.y + 10; y++) {
      if (test(world.get(s.x + dx, y, s.z + dz))) return { x: s.x + dx + 0.5, z: s.z + dz + 0.5, r: 2.5 };
    }
  }
  return null;
}
// A new settler's work: whatever the place offers that fewest of them do already (farming, failing all else).
function pickJob() {
  const s = settlement, have = (j) => s.settlers.filter((p) => p.job === j).length;
  const offered = SETTLE_WORK.map(([j]) => j).filter((j) => settleWork(j));
  const jobs = [...offered, 'farmer', 'fisher'];
  return jobs.reduce((a, b) => (have(b) < have(a) ? b : a));
}
function settlementMorning() {
  const s = settlement;
  if (!s || !world.chunkAt(s.x, s.z) || world.get(s.x, s.y, s.z) !== FOUNDING_STONE) return;
  const homesNow = settleHomes();
  // anyone whose home is gone moves on
  for (const p of [...s.settlers]) {
    if (homesNow.some((h) => sameBed(h, p.bed))) continue;
    s.settlers.splice(s.settlers.indexOf(p), 1);
    toast(T`${p.name} has no home in ${s.name} any more, and moves on.`, 3500);
  }
  // what they've made since yesterday
  const days = Math.min(SETTLE_STORE_DAYS, Math.max(0, day - (s.last ?? day)));
  s.last = day;
  for (let d = 0; d < days; d++) for (const p of s.settlers) {
    const [id, n] = SETTLER_MAKES[p.job] ?? SETTLER_MAKES.farmer;
    const e = s.store.find((o) => o[0] === id);
    if (e) e[1] = Math.min(e[1] + n, n * SETTLE_STORE_DAYS * 4); else s.store.push([id, n]);
  }
  // someone new moves in
  const free = homesNow.filter((h) => !s.settlers.some((p) => sameBed(h, p.bed)));
  if (free.length && s.settlers.length < SETTLE_MAX) {
    const used = new Set(s.settlers.map((p) => p.name));
    const names = SETTLER_NAMES.filter((n) => !used.has(n));
    const name = names[(day * 7 + s.settlers.length * 3) % names.length];
    const job = pickJob();
    const p = { name, sex: SETTLER_NAMES.indexOf(name) % 2 ? 'f' : 'm', job, work: settleWork(job), bed: free[0], day };
    s.settlers.push(p);
    toast(T`${name} the ${(JOB_NAMES[job] ?? 'Farmer').toLowerCase()} has moved into ${s.name}! (${s.settlers.length} living there)`, 4000);
    sound.pop();
    achieve('founder');
    if (s.settlers.length >= 10) achieve('township');
  }
  settleVillage();
  const pl = places.find((q) => q.kind === 'settlement');
  if (pl) pl.name = `${s.name} (${settleSize(s.settlers.length)})`;
}
// The settlers turn up about the place as you come near, one at a time, at their own beds (by day).
let settleTimer = 0;
function tickSettlement(dt) {
  if ((settleTimer -= dt) > 0 || !settlement || dead) return;
  settleTimer = 1;
  const s = settlement, S = settleV ?? settleVillage();
  if (Math.hypot(s.x - player.pos.x, s.z - player.pos.z) > 80 || mobs.villagerNight()) return;
  const i = s.settlers.findIndex((p, k) => !mobs.mobs.some((m) => m.home === S && m.folk === k && !m.dying));
  if (i < 0) return;
  const p = s.settlers[i];
  if (!world.chunkAt(p.bed.x, p.bed.z)) return;
  const m = mobs.spawn('villager', p.bed.x + 0.5, p.bed.y + 0.6, p.bed.z + 0.5, { profession: p.job, role: 'adult', sex: p.sex });
  Object.assign(m, { home: S, house: S.houses[i], folk: i, settler: p.name, claimUntil: Infinity }); // (playing together: always run by the founder's game)
  mobs.onVillagerSpawn?.(m);
}
// The stone's panel: the place's name, who lives there, what's waiting to collect.
function openSettlement() {
  if (!settlement) return;
  paused = true; controls.reset(); document.exitPointerLock?.();
  renderSettlement();
  $('settle').classList.remove('hidden');
}
function closeSettlement() { $('settle').classList.add('hidden'); paused = false; }
function renderSettlement() {
  const s = settlement;
  if (!s) { closeSettlement(); return; }
  const homesNow = settleHomes(), free = homesNow.filter((h) => !s.settlers.some((p) => sameBed(h, p.bed))).length;
  $('settle-name').value = s.name;
  $('settle-size').textContent = T`${settleSize(s.settlers.length)} · founded on day ${s.day} · ${s.settlers.length} of ${SETTLE_MAX} living here`;
  $('settle-hint').textContent = free ? T`${free} home${free > 1 ? 's' : ''} standing empty: someone will move in tomorrow morning.` : s.settlers.length >= SETTLE_MAX ? T`Every home is full, and the place is as big as it gets.`
    : T`No empty homes: build another (a bed with a roof over it, within 32 blocks of the stone) and someone will move in.`;
  $('settle-folk').innerHTML = s.settlers.length ? s.settlers.map((p) => `<li><b>${p.name}</b>, ${(JOB_NAMES[p.job] ?? 'Farmer').toLowerCase()} <small>since day ${p.day}</small></li>`).join('') : T`<li><small>No one yet.</small></li>`;
  $('settle-store').innerHTML = s.store.length ? s.store.map(([id, n]) => `<span class="ing" title="${itemName(id)}"><img src="${icons[id]}" alt="">${n}</span>`).join('') : T`<small>Nothing yet: your settlers bring what they make each morning.</small>`;
  $('settle-collect').disabled = !s.store.length;
  $('settle-pack').classList.toggle('hidden', s.settlers.length > 0);
}
$('settle-collect').addEventListener('click', () => {
  if (!settlement?.store.length) return;
  giveDrops(settlement.store);
  settlement.store = [];
  sound.pop();
  renderSettlement();
});
$('settle-name').addEventListener('change', () => {
  const n = $('settle-name').value.replace(/[<>]/g, '').trim().slice(0, 24);
  if (!settlement || !n) return;
  settlement.name = n;
  settleVillage();
  const pl = places.find((q) => q.kind === 'settlement');
  if (pl) pl.name = `${n} (${settleSize(settlement.settlers.length)})`;
});
$('settle-pack').addEventListener('click', () => {
  const s = settlement;
  if (!s || s.settlers.length) return;
  net.capture++; try { if (world.get(s.x, s.y, s.z) === FOUNDING_STONE) world.setBlock(s.x, s.y, s.z, 0); } finally { net.capture--; }
  giveDrops([[FOUNDING_STONE, 1], ...s.store]);
  settlement = null; settleV = null;
  places = places.filter((p) => p.kind !== 'settlement');
  closeSettlement();
  toast(T`You pack up the founding stone, to set it down somewhere else.`, 2500);
});
$('settle-close').addEventListener('click', closeSettlement);
$('settle').addEventListener('click', (e) => { if (e.target.id === 'settle') closeSettlement(); });
function loadSettlement(o) {
  settlement = null; settleV = null;
  if (!o || ![o.x, o.y, o.z].every(Number.isFinite)) return;
  const bedOk = (b) => b && [b.x, b.y, b.z].every(Number.isFinite);
  settlement = {
    x: o.x, y: o.y, z: o.z, name: String(o.name ?? 'Hearthrest').slice(0, 24), day: o.day | 0, last: Number.isFinite(o.last) ? o.last : day,
    settlers: (Array.isArray(o.settlers) ? o.settlers : []).filter((p) => p && typeof p.name === 'string' && bedOk(p.bed)).slice(0, SETTLE_MAX)
      .map((p) => ({ name: p.name.slice(0, 20), sex: p.sex === 'f' ? 'f' : 'm', job: JOB_NAMES[p.job] ? p.job : 'farmer', work: p.work && Number.isFinite(p.work.x) ? { x: p.work.x, z: p.work.z, r: 2.5 } : null, bed: { x: p.bed.x, y: p.bed.y, z: p.bed.z }, day: p.day | 0 })),
    store: (Array.isArray(o.store) ? o.store : []).filter((e) => Array.isArray(e) && ITEMS[e[0]] && e[1] > 0).map(([id, n]) => [id, Math.min(999, n | 0)]),
  };
  settleVillage();
}

// ---------- (next B) the guardians rise again ----------
// A shrine whose guardian you beat stirs again a year (24 days) later, and what rises is stronger each time:
// half as much health again, a quarter as much harm again, for every time it's been beaten. It leaves more
// behind, too. The Gloam gathers itself again each year as well (see the Fallen Star).
const RISE_DAYS = 24, RISEN = ['', T`Risen`, T`Twice Risen`, T`Thrice Risen`];
let risen = {}; // shrine "x,y,z" -> { day: when last beaten, level: times beaten }
const risenTitle = (n) => RISEN[n] ?? `Risen ${n} Times`;
function riseLevel(m, level, name) {
  const L = Math.min(8, Math.max(0, level | 0));
  m.level = L;
  m.hpMax = Math.round(m.spec.hp * (1 + 0.5 * L));
  m.hp = m.hpMax;
  m.dmgMul = 1 + 0.25 * L;
  if (L) m.bossName = `${name}, ${risenTitle(L)}`;
}
// Called each second for a shrine near you that's gone quiet: once its year is up, it stirs.
function stirShrine(x, y, z, shrine, name) {
  const k = `${x},${y},${z}`, r = risen[k] ??= { day, level: 1 }; // (one beaten before shrines rose again: its year starts now)
  if (day < r.day + RISE_DAYS) return;
  net.capture++; try { world.setBlock(x, y, z, shrine); } finally { net.capture--; }
  sound.boom(0.3);
  toast(T`The shrine stirs again: ${name} has gathered its strength, and waits, ${risenTitle(r.level).toLowerCase()}.`, 4000);
}
// The rewards for beating one risen again, over what it always leaves.
const risenSpoils = (level) => (level > 0 ? [[BK.GOLD_INGOT, 2 * level], [BK.CRYSTAL_SHARD, 2 * level], ...(level >= 2 ? [[BK.STARSTEEL_INGOT, level - 1]] : [])] : []);

window.minicraft.gapsB = { // (gaps B) for tests
  get stakes() { return stakes; }, set stakes(v) { stakes = v; updateStakesLabel(); }, get worldOver() { return worldOver; }, get graves() { return graves; },
  get settlement() { return settlement; }, set settlement(v) { loadSettlement(v); }, settleHomes, settlementMorning, settleVillage, openSettlement, foundSettlement, cantFound, get risen() { return risen; }, stirShrine, raiseBoss, tickBoss, tickMorning,
  openGrave, placeGrave, respawnPlayer, get finale() { return finale; }, set finale(v) { finale = v; }, startFinale, starfallSpot, buildStarfall, summonGloam, gloamMob, useStarAltar, showFinale, get companion() { return companion; }, companionMob, companionMorning, get homes() { return homes; }, houseForSale, buyHome, newWorldIn,
};

// ---------- v33: the chocolate mould and chocolate cake ----------
// Tap an empty mould holding melted chocolate to pour it in; tap it once it's set to knock out the bars.
function useMould(x, y, z, tid, held) {
  if (tid === CHOC_MOULD) {
    const fill = MOULD_FILLS.find((f) => f.liquid === held?.id);
    if (!fill) { toast(T`Pour melted chocolate, melted toffee or honey syrup into the mould (from a cooking pot)`, 2400); return; }
    inventory.consumeHeld();
    if (inventory.add(GLASS_BOTTLE, 1)) toast(T`Inventory full: dropped at your feet`);
    world.setBlock(x, y, z, fill.poured);
    sound.pour();
    const chill = world.mouldChill(x, y, z);
    toast(T`Poured. Leave it to set${chill > 1 ? T`: it's nice and cold here, so it won't be long` : chill < 1 ? T`, though it's too warm here for it to set quickly` : ''}.`, 2200);
    return;
  }
  const { fill, stage } = mouldFill(tid);
  if (stage < 3) { toast(stage === 1 ? T`It's still runny` : T`It's nearly set`, 1500); return; }
  world.setBlock(x, y, z, CHOC_MOULD);
  sound.click();
  giveDrops([[fill.out, MOULD_BARS]]);
  if (fill.out === CHOC_BAR) achieve('chocolate');
}
function eatCakeSlice(x, y, z, tid) {
  if (hunger > MAX_HUNGER - 1) { toast(T`You're not hungry`); return; }
  const k = tid - CHOC_CAKE;
  hunger = Math.min(MAX_HUNGER, hunger + 5 * (1 + skillPerk('cooking', 'filling')));
  health = Math.min(MAX_HEALTH, health + 2);
  effects.fed = Math.max(effects.fed, 100);
  world.setBlock(x, y, z, k + 1 < CAKE_SLICES ? tid + 1 : AIR);
  sound.eat();
  toast(k + 1 < CAKE_SLICES ? T`Ate a slice of chocolate cake (${CAKE_SLICES - k - 1} left)` : T`Ate the last slice of chocolate cake`, 1500);
  renderHunger(); renderHealth();
}
window.minicraft.useMould = useMould;
window.minicraft.eatCakeSlice = eatCakeSlice;

// ---------- (next Ca) sea voyages: isles, their harbourmasters, sea charts ----------
const ISLE_SAYS = { harbour: T`a harbour and a harbourmaster`, camp: T`a castaway's camp`, treasure: T`an X in the sand` };
PLACE_NAMES.isle = 'Isle';
RUMOUR_SAYS.isle = (w, p) => T`Sailors talk of an isle called ${p.name} ${w}, with ${ISLE_SAYS[p.isle] ?? 'palms on it'}. You'd want a boat`;
// the things left in a castaway's chest, and buried on a treasure isle
const CAMP_LOOT = [
  [BK.COCONUT, 2, 5, 0.8], [BK.OYSTER, 2, 6, 0.6], [PEARL, 1, 2, 0.5], [STRING, 2, 6, 0.6], [BK.SAILCLOTH, 1, 2, 0.4], [FISHING_ROD, 1, 1, 0.3], [COIN, 2, 8, 0.6],
  [BK.SEA_CHART, 1, 1, 0.3], [BOOK, 1, 1, 0.2], [RAW_FISH, 2, 4, 0.5],
];
const ISLE_TREASURE_LOOT = [
  [GOLD_INGOT, 4, 10, 1], [PEARL, 2, 5, 0.8], [COIN, 8, 20, 0.9], [BK.PEARL_NECKLACE, 1, 1, 0.2], [BK.SEA_CHART, 1, 2, 0.5], [SILVER_INGOT, 2, 6, 0.5], [COMPASS, 1, 1, 0.3],
];
function isleLoot(x, y, z) {
  for (const t of world.generator.islesNear?.(x, z, 2) ?? []) {
    if (!t.chest || t.chest[0] !== x || t.chest[1] !== z) continue;
    if (t.kind === 'camp') return CAMP_LOOT;
    if (t.kind === 'treasure' && y < world.generator.height(x, z)) { achieve('isletreasure'); return ISLE_TREASURE_LOOT; }
  }
  return null;
}
const isleKnown = (t) => places.some((q) => q.kind === 'isle' && Math.abs(q.x - t.x) < 8 && Math.abs(q.z - t.z) < 8);
const markIsle = (t) => { if (!isleKnown(t)) places.push({ kind: 'isle', x: t.x, z: t.z, name: t.name }); };
// Isles go on your map as you come within sight of them; a harbour has its harbourmaster at home by day.
let isleTimer = 0;
function tickIsles(dt) {
  if ((isleTimer -= dt) > 0 || dead) return;
  isleTimer = 1;
  if (boarded?.sail && boarded.speed > 12.5) achieve('sailor');
  const g = world.generator, p = player.pos;
  for (const t of g.islesNear?.(p.x, p.z, 64) ?? []) {
    const d = Math.hypot(t.x - p.x, t.z - p.z);
    if (d < 64 && !isleKnown(t)) {
      markIsle(t);
      toast(T`You sight an isle: ${t.name}. It's on your map`, 2500);
      sound.pop();
    }
    if (d < t.R && p.y < SEA_LEVEL + 12 && p.y > SEA_LEVEL - 2) achieve('landfall');
    if (t.kind !== 'harbour' || d > 72) continue;
    const here = mobs.mobs.filter((m) => m.profession === 'harbourmaster' && !m.dying && Math.hypot(m.pos.x - t.x, m.pos.z - t.z) < 16);
    for (const m of here) { m.isleName = t.name; if (!m.puppet) m.stay = { x: t.x + 0.5, z: t.z + 0.5, r: 1.5 }; }
    if (here.length || mobs.villagerNight() || !world.chunkAt(t.x, t.z) || !ownsSpot(t.x, t.z)) continue;
    const y = g.height(t.x, t.z) + 1;
    if (world.get(t.x, y, t.z) !== AIR) continue; // (someone's built over the hut's floor)
    const m = mobs.spawn('villager', t.x + 0.5, y + 0.1, t.z + 0.5, { profession: 'harbourmaster', role: 'adult', sex: hash01(t.key) < 0.5 ? 'm' : 'f' });
    if (!m) continue;
    Object.assign(m, { isleName: t.name, stay: { x: t.x + 0.5, z: t.z + 0.5, r: 1.5 } });
    mobs.onVillagerSpawn?.(m);
  }
}
function hash01(n) { const h = Math.sin(n * 91.7 + 3.3) * 43758.5453; return h - Math.floor(h); }
// A sea chart: marks the three nearest isles you don't know yet (within 700 blocks), and is used up.
function readSeaChart() {
  const g = world.generator, p = player.pos;
  const isles = (g.islesNear?.(p.x, p.z, 700) ?? []).filter((t) => !isleKnown(t)).map((t) => ({ t, d: Math.hypot(t.x - p.x, t.z - p.z) }))
    .filter((e) => e.d <= 700).sort((a, b) => a.d - b.d).slice(0, 3);
  if (!isles.length) { toast(T`The chart shows no isles you don't already know within sailing distance`, 2500); return; }
  for (const { t } of isles) markIsle(t);
  inventory.consumeHeld();
  sound.click();
  const { t, d } = isles[0];
  toast(T`The chart shows ${isles.length === 1 ? T`an isle` : T`${isles.length} isles`}, now on your map. The nearest is ${t.name}, ${Math.round(d / 10) * 10} blocks ${pointName(t.x - p.x, t.z - p.z)}`, 4000);
}
window.minicraft.isles = () => world.generator.islesNear(player.pos.x, player.pos.z, 400).map((t) => ({ ...t }));
Object.assign(window.minicraft, { windAngle, windFrom, tickIsles, readSeaChart, isleLoot, putVehicle });
Object.assign(window.minicraft, { trainWolf, trackTargets, startHerd, startTrack, tickWolves, blowWhistle, openWolfPanel, closeWolfPanel, renderWolfPanel, teachWolf }); // (E6)
Object.defineProperty(window.minicraft, 'wolfAt', { get: () => wolfAt });

// ---------- (E7) hazards ----------
// The land itself can turn on you. In the red canyons the ground now and then shakes: rock breaks off the cliffs and
// comes down, and stalactites drop in caves. After a thunderstorm rivers and lakes rise over their banks for a while,
// washing away crops on low ground, then go down again. And in summer the dry grassland and canyons burn: a grass
// fire starts upwind and the wind drives it on; it burns over dry grass, leaves the ground scorched, and stops at
// bare earth, sand, stone or water (dig a firebreak). Rain puts it out. They can be switched off in the menu.
const QUAKE_SECS = 7, QUAKE_RUMBLE = 2.5, FLOOD_SECS = 150, FLOOD_RISE = 20, FLOOD_MAX = 60;
const CANYON_ROCK = new Set([E2_TERRACOTTA, RED_SAND, SANDSTONE, ...Array.from({ length: 10 }, (_, i) => TERRA_COL + i)]);
const DRY_FUEL = new Set([DRY_TUFT, DRY_BUSH]);
const hazardsOn = () => settings.hazards !== false && !creative;
let quake = null; // { t, x, z, rockIn, near }
let quakeShake = 0;
let quakeIn = 360 + Math.random() * 600, wildIn = 400 + Math.random() * 600;
let flood = null; // { t, cells: [[x, y, z]], todo: [[x, y, z]], washIn }
let stormSeen = false;
let wildfire = null; // { x, z, quiet }
const hazardRocks = []; // { mesh, x, y, z, vy, id }
const hazardRockGeo = new THREE.BoxGeometry(0.9, 0.9, 0.9);
const hazardRockMat = new THREE.MeshLambertMaterial({ color: 0xa4583a });
const landHere = () => world.generator.landAt?.(Math.floor(player.pos.x), Math.floor(player.pos.z));

function startQuake(x = player.pos.x, z = player.pos.z, tell = true) {
  if (quake) return false;
  quake = { t: QUAKE_SECS + QUAKE_RUMBLE, x, z, rockIn: QUAKE_RUMBLE, near: Math.hypot(x - player.pos.x, z - player.pos.z) < 48 };
  sound.thunder?.(0.5, false);
  toast(T`The ground rumbles under your feet…`, 2200);
  if (tell && mpOn()) net.send({ t: 'hazard', k: 'quake', x, z });
  return true;
}
// A block of the canyon wall that could break away: natural canyon rock at the top of a cliff (a drop beside it).
// [y, dx, dz]: its height, and which way the drop is.
function cliffRock(x, z) {
  const y = topBlock(x, z);
  if (y === null || Math.abs(y - player.pos.y) > 24 || !CANYON_ROCK.has(world.get(x, y, z))) return null;
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ny = topBlock(x + dx, z + dz); if (ny !== null && ny <= y - 3) return [y, dx, dz]; }
  return null;
}
// It breaks away and tips over the edge (dx, dz), then falls.
function dropRock(x, y, z, dx = 0, dz = 0) {
  const id = world.get(x, y, z);
  world.setBlock(x, y, z, AIR);
  x += dx; z += dz;
  const mesh = new THREE.Mesh(hazardRockGeo, hazardRockMat);
  mesh.position.set(x + 0.5, y + 0.5, z + 0.5);
  scene.add(mesh);
  hazardRocks.push({ mesh, x: x + 0.5, y: y + 0.5, z: z + 0.5, vy: 0, id });
}
function tickQuake(dt) {
  if (!quake) { quakeShake = Math.max(0, quakeShake - dt); return; }
  quake.t -= dt;
  const shaking = quake.t < QUAKE_SECS;
  const near = Math.max(0, 1 - Math.hypot(quake.x - player.pos.x, quake.z - player.pos.z) / 64);
  quakeShake = (shaking ? 0.16 : 0.04) * near * (0.6 + 0.4 * Math.sin(quake.t * 7));
  if (shaking && near > 0.2) {
    // the ground jolts you about, and the cliffs let go of their loose rock
    if (player.onGround && Math.random() < dt * 2) { player.kx += (Math.random() - 0.5) * 3 * near; player.kz += (Math.random() - 0.5) * 3 * near; }
    if ((quake.rockIn -= dt) <= 0) {
      quake.rockIn = 0.25;
      for (let i = 0; i < 6; i++) {
        const a = Math.random() * Math.PI * 2, d = 2 + Math.random() * 14, x = Math.floor(player.pos.x + Math.cos(a) * d), z = Math.floor(player.pos.z + Math.sin(a) * d);
        const c = world.chunkAt(x, z) ? cliffRock(x, z) : null;
        if (c) { dropRock(x, c[0], z, c[1], c[2]); break; }
      }
      if (Math.random() < 0.3) sound.breakBlock('stone');
      // and in a cave, the stalactites overhead
      const px = Math.floor(player.pos.x), py = Math.floor(player.pos.y + 1.6), pz = Math.floor(player.pos.z);
      for (let k = 0; k < 4; k++) {
        const sx = px + Math.floor(Math.random() * 9) - 4, sz = pz + Math.floor(Math.random() * 9) - 4;
        for (let y = py + 1; y < py + 12; y++) { const id = world.get(sx, y, sz); if (id === AIR) continue; if (BLOCKS[id]?.stalactite) loosenStalactite(sx, y, sz, 0.3); break; }
      }
    }
  }
  if (quake.t <= 0) {
    if (quake.near && !dead) { toast(T`The shaking stops. The dust settles.`, 2000); achieve('quake'); }
    quake = null;
  }
}
function tickHazardRocks(dt) {
  for (let i = hazardRocks.length - 1; i >= 0; i--) {
    const r = hazardRocks[i];
    r.vy -= 22 * dt; r.y += r.vy * dt;
    r.mesh.position.y = r.y;
    const p = player.pos, bottom = r.y - 0.45;
    const hit = Math.abs(p.x - r.x) < 0.8 && Math.abs(p.z - r.z) < 0.8 && bottom <= p.y + 1.8 && bottom >= p.y - 0.2;
    const bx = Math.floor(r.x), bz = Math.floor(r.z), by = Math.floor(bottom);
    const landed = world.isSolid(bx, by, bz) || world.isWater(bx, by, bz) || bottom < (world.minY ?? 0);
    if (!hit && !landed) continue;
    scene.remove(r.mesh);
    hazardRocks.splice(i, 1);
    if (Math.hypot(r.x - p.x, r.y - p.y, r.z - p.z) < 24) sound.breakBlock('stone');
    if (hit && !dead) damage(armoured(3), T`Crushed by falling rock`);
    // it comes to rest as a heap of rubble where it lands
    if (landed && world.get(bx, by + 1, bz) === AIR && !(Math.floor(p.x) === bx && Math.floor(p.z) === bz && Math.abs(p.y - by - 1) < 2)) world.setBlock(bx, by + 1, bz, RED_SAND);
  }
}

// Floods: after a thunderstorm, the water near you rises a block over its banks for a while.
function startFlood() {
  if (flood) return false;
  const px = Math.floor(player.pos.x), py = Math.floor(player.pos.y), pz = Math.floor(player.pos.z), cells = [];
  const top = Math.max(SEA_LEVEL + 8, py + 6), bottom = Math.min(SEA_LEVEL - 3, py - 8); // (rivers, and lakes up in the hills)
  for (let dz = -28; dz <= 28; dz++) for (let dx = -28; dx <= 28; dx++) {
    const x = px + dx, z = pz + dz;
    if (!world.chunkAt(x, z)) continue;
    for (let y = top; y >= bottom; y--) {
      const id = world.get(x, y, z);
      if (id === AIR) continue;
      if (id === WATER && world.get(x, y + 1, z) === AIR) {
        // water at a bank: the floodwater starts on the dry ground beside it, and runs on from there
        for (const [ax, az] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (world.get(x + ax, y + 1, z + az) === AIR && world.isSolid(x + ax, y, z + az)) cells.push([x + ax, y + 1, z + az]);
      }
      break;
    }
  }
  if (!cells.length) return false;
  for (let i = cells.length - 1; i > 0; i--) if (cells.findIndex((c) => c[0] === cells[i][0] && c[1] === cells[i][1] && c[2] === cells[i][2]) < i) cells.splice(i, 1);
  for (let i = cells.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [cells[i], cells[j]] = [cells[j], cells[i]]; }
  flood = { t: FLOOD_SECS, todo: cells.slice(0, FLOOD_MAX), cells: [], washIn: 1 };
  toast(T`After the storm the water is rising over its banks: keep to high ground, and watch your crops`, 3500);
  if (mpOn()) net.send({ t: 'hazard', k: 'flood', x: px, z: pz });
  return true;
}
const washable = (id) => { const b = BLOCKS[id]; return b && !b.solid && b.shape === 'cross' && !b.liquid && id !== FIRE; };
function tickFlood(dt) {
  if (!weather.raining) {
    if (stormSeen && hazardsOn()) { stormSeen = false; startFlood(); }
  } else if (weather.storm) stormSeen = true;
  if (!flood) return;
  const f = flood;
  f.t -= dt;
  if (f.t > FLOOD_SECS - FLOOD_RISE) {
    // rising: a few more places spill over each moment
    const n = Math.ceil(f.todo.length * Math.min(1, dt / Math.max(0.05, f.t - (FLOOD_SECS - FLOOD_RISE))));
    for (const c of f.todo.splice(0, n)) if (world.get(...c) === AIR) { world.setBlock(...c, WATER); f.cells.push(c); }
  } else if (f.todo.length) {
    for (const c of f.todo.splice(0)) if (world.get(...c) === AIR) { world.setBlock(...c, WATER); f.cells.push(c); }
  }
  // the floodwater carries off crops and plants on the low ground it reaches
  if ((f.washIn -= dt) <= 0) {
    f.washIn = 1;
    for (const [x, y, z] of f.cells) {
      for (let k = 0; k < 49; k++) {
        const wx = x + (k % 7) - 3, wz = z + Math.floor(k / 7) - 3;
        const id = world.get(wx, y, wz);
        if (!washable(id) || ![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([ax, az]) => world.isWater(wx + ax, y, wz + az))) continue;
        const drops = BLOCKS[id].drop;
        world.setBlock(wx, y, wz, AIR);
        const got = typeof drops === 'function' ? drops() : drops ? [[drops, 1]] : [[id, 1]];
        for (const [did, n] of got) if (did) loose.spawn({ id: did, count: n }, { x: wx + 0.5, y: y + 0.3, z: wz + 0.5 }, { x: 0, y: 1, z: 0 }, 0.3);
      }
    }
  }
  if (f.t <= 0) {
    for (const c of f.cells) if (world.get(...c) === WATER) world.setBlock(...c, AIR);
    const was = f.cells.length;
    flood = null;
    if (was) { toast(T`The floodwater is going down`, 2200); achieve('flood'); }
  }
}

// Wildfires: in summer, out in the dry grassland or the canyons, a fire starts upwind of you now and then.
function startWildfire() {
  const a = windAngle(), wx = Math.sin(a), wz = Math.cos(a); // (the way the wind blows)
  for (let tries = 0; tries < 12; tries++) {
    const d = 22 + Math.random() * 18, side = (Math.random() - 0.5) * 16;
    const x = Math.floor(player.pos.x - wx * d + wz * side), z = Math.floor(player.pos.z - wz * d - wx * side);
    if (!world.chunkAt(x, z)) continue;
    const y = topBlock(x, z);
    if (y === null) continue;
    let fx = x, fy = y, fz = z;
    if (DRY_FUEL.has(world.get(x, y, z)) && world.get(x, y - 1, z) === DRY_GRASS) fy = y;
    else if (world.get(x, y, z) === DRY_GRASS && world.get(x, y + 1, z) === AIR) fy = y + 1;
    else continue;
    world.setBlock(fx, fy, fz, FIRE); fires.set(`${fx},${fy},${fz}`, 4 + Math.random() * 3);
    wildfire = { x: fx, z: fz, quiet: 0 };
    toast(T`Smoke on the wind to the ${pointName(fx - player.pos.x, fz - player.pos.z)}: a grass fire, and the wind is bringing it this way. Get clear, or dig a firebreak`, 4500);
    if (mpOn()) net.send({ t: 'hazard', k: 'fire', x: fx, z: fz });
    return true;
  }
  return false;
}
// In a dry summer a fire on dry grass runs on to the grass around it, fastest with the wind behind it.
function spreadGrassFire(x, y, z, step) {
  if (seasonOf(day) !== 1 || fires.size > 400) return;
  const a = windAngle(), wx = Math.sin(a), wz = Math.cos(a);
  if (Math.random() < 0.12) smoke.puff(x + 0.5, y + 1, z + 0.5, { grey: 0.4, size: 0.8, life: 6, rise: 1.5, spread: 0.6 });
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const p = 0.35 * step * (1 + 1.6 * (dx * wx + dz * wz));
    if (p <= 0 || Math.random() > p) continue;
    for (const dy of [0, 1, -1]) {
      const cx = x + dx, cy = y + dy, cz = z + dz, id = world.get(cx, cy, cz);
      if (world.get(cx, cy - 1, cz) !== DRY_GRASS || !(id === AIR || DRY_FUEL.has(id))) continue;
      world.setBlock(cx, cy, cz, FIRE); fires.set(`${cx},${cy},${cz}`, 2 + Math.random() * 3);
      break;
    }
  }
}
function tickWildfire(dt) {
  const dry = hazardsOn() && seasonOf(day) === 1 && !weather.raining && sky.light > 0.5 && ['steppe', 'canyon'].includes(landHere());
  if (dry && !wildfire && (wildIn -= dt) <= 0) { wildIn = 500 + Math.random() * 700; startWildfire(); }
  if (!wildfire) return;
  let near = false;
  for (const k of fires.keys()) { const [x, , z] = k.split(',').map(Number); if (Math.hypot(x - wildfire.x, z - wildfire.z) < 96) { near = true; break; } }
  wildfire.quiet = near ? 0 : wildfire.quiet + dt;
  if (wildfire.quiet > 4) {
    if (!dead && Math.hypot(player.pos.x - wildfire.x, player.pos.z - wildfire.z) < 96) { toast(T`The fire has burned itself out`, 2000); achieve('wildfire'); }
    wildfire = null;
  }
}

function resetHazards() {
  for (const r of hazardRocks) scene.remove(r.mesh);
  hazardRocks.length = 0; quake = null; quakeShake = 0; flood = null; wildfire = null; stormSeen = false;
}
function tickLandHazards(dt) {
  if (hazardsOn() && !quake && landHere() === 'canyon' && (quakeIn -= dt) <= 0) { quakeIn = 420 + Math.random() * 700; startQuake(); }
  tickQuake(dt);
  tickHazardRocks(dt);
  tickFlood(dt);
  tickWildfire(dt);
}
// Someone else's earthquake shakes your ground too, if you're near.
function netHazard(m) {
  if (m.k === 'quake' && Math.hypot(m.x - player.pos.x, m.z - player.pos.z) < 64 && settings.hazards !== false) startQuake(m.x, m.z, false);
}
Object.assign(window.minicraft, { startQuake, startFlood, startWildfire, spreadGrassFire, tickLandHazards, resetHazards, dropRock, cliffRock, hazardRocks, landHere }); // (E7)
Object.defineProperty(window.minicraft, 'quake', { get: () => quake });
Object.defineProperty(window.minicraft, 'flood', { get: () => flood });
Object.defineProperty(window.minicraft, 'wildfire', { get: () => wildfire });

// ---------- (E8) mods ----------
// Mods are loaded by mods.js before the game starts (see there, and "Making mods" in the README). Here the game
// tells them what's happening, runs their items and blocks when they're used, and gives them a way to act.
function modUse(held) {
  const it = held && ITEMS[held.id];
  if (it?.modUse) {
    const r = modCall(it.mod, it.modUse, modUseCtx(held.id));
    if (r === true && !creative) takeFromHeld(1); // (true: one is used up)
    return true;
  }
  const def = target && BLOCKS[target.id];
  if (def?.modTap && !(held && isBlock(held.id) && controls.down)) { // (sneak to set a block against it instead)
    if (modCall(def.mod, def.modTap, { x: target.x, y: target.y, z: target.z, id: target.id, held: held?.id ?? 0 }) === true) return true;
  }
  return modEmit('useItem', modUseCtx(held?.id ?? 0));
}
const modUseCtx = (id) => ({
  id,
  target: target ? { x: target.x, y: target.y, z: target.z, id: target.id, face: { x: target.nx, y: target.ny, z: target.nz } } : null,
  mob: targetMob ? { kind: targetMob.mob.kind, x: targetMob.mob.pos.x, y: targetMob.mob.pos.y, z: targetMob.mob.pos.z } : null,
});
bindGame({
  toast: (text, secs = 2.5) => toast(escapeHtml(text), Math.max(0.5, Math.min(20, +secs || 2.5)) * 1000),
  player,
  health: () => health, setHealth: (v) => { health = Math.max(0, Math.min(MAX_HEALTH, +v || 0)); if (health <= 0 && !dead) damage(1, T`Done in by a mod`); },
  hunger: () => hunger, setHunger: (v) => { hunger = Math.max(0, Math.min(MAX_HUNGER, +v || 0)); },
  held: () => inventory.heldId(),
  give: (id, n) => { if (!id || !(ITEMS[id] || isBlock(id))) return false; inventory.add(id, Math.max(1, n | 0)); return true; },
  take: (id, n) => { n = Math.max(1, n | 0); if (!id || inventory.count(id) < n) return false; inventory.remove(id, n); return true; },
  count: (id) => inventory.count(id),
  teleport: (x, y, z) => { if ([x, y, z].every(Number.isFinite)) { player.spawn(x, y, z); player.vel.set(0, 0, 0); fallTop = null; } },
  get: (x, y, z) => world.get(x, y, z),
  set: (x, y, z, id) => { if (!Number.isInteger(id) || (id !== 0 && !BLOCKS[id]) || ![x, y, z].every(Number.isInteger)) return false; net.capture++; try { world.setBlock(x, y, z, id); } finally { net.capture--; } return true; },
  top: (x, z) => topBlock(x, z),
  spawn: (kind, x, y, z) => { if (!SPECIES[kind] || ![x, y, z].every(Number.isFinite)) return false; net.capture++; try { mobs.spawn(kind, x, y, z); } finally { net.capture--; } return true; },
  day: () => day,
  hour: () => (sky.time * 24 + 6) % 24,
});

// The Mods panel (Menu → Mods): what you've added, switch them on and off, add more.
function openModsPanel() {
  renderModsPanel();
  $('menu').classList.add('hidden');
  $('mods').classList.remove('hidden');
}
function closeModsPanel() {
  $('mods').classList.add('hidden');
  $('menu').classList.remove('hidden');
}
function renderModsPanel() {
  const box = $('mod-list'), list = modList();
  box.innerHTML = '';
  if (!list.length) { box.innerHTML = T`<p class="hint">No mods yet. Add one below: try the example mod to see what a mod can do.</p>`; return; }
  for (const e of list) {
    const got = modsLoaded.find((m) => m.id === e.id);
    const row = document.createElement('div');
    row.className = 'mod-row';
    row.innerHTML = '<div class="mod-info"><b></b><small></small></div>';
    row.querySelector('b').textContent = `${got?.name || e.name}${got?.version ? ` ${got.version}` : ''}`;
    const small = row.querySelector('small');
    if (!e.on) small.textContent = T`Off`;
    else if (!got) small.textContent = T`Added: reload the game to load it`;
    else if (!got.ok) { small.textContent = T`Didn't load: ${got.error}`; small.classList.add('err'); }
    else {
      const bits = [got.blocks.length && `${got.blocks.length} block${got.blocks.length > 1 ? 's' : ''}`, got.items.length && `${got.items.length} item${got.items.length > 1 ? 's' : ''}`,
        got.recipes && `${got.recipes} recipe${got.recipes > 1 ? 's' : ''}`, got.commands.length && got.commands.join(' ')].filter(Boolean);
      small.textContent = T`Loaded${bits.length ? `: ${bits.join(', ')}` : ''}`;
    }
    const tog = document.createElement('button');
    tog.className = 'btn small toggle' + (e.on ? ' on' : '');
    tog.textContent = e.on ? T`On` : T`Off`;
    tog.addEventListener('click', () => { saveModList(modList().map((m) => (m.id === e.id ? { ...m, on: !m.on } : m))); renderModsPanel(); });
    const del = document.createElement('button');
    del.className = 'btn small'; del.textContent = T`Remove`;
    del.addEventListener('click', () => { saveModList(modList().filter((m) => m.id !== e.id)); renderModsPanel(); });
    row.append(tog, del);
    box.appendChild(row);
  }
}
function addMod(entry) {
  const list = modList();
  const base = (entry.name || 'mod').toLowerCase().replace(/\.m?js$/, '').replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30) || 'mod';
  let id = base, k = 2;
  while (list.some((m) => m.id === id)) id = `${base}-${k++}`;
  if (entry.url && list.some((m) => m.url === entry.url)) { toast(T`That mod is already added`, 1600); return; }
  list.push({ id, name: entry.name.slice(0, 40), ...(entry.url ? { url: entry.url } : { src: entry.src }), on: true });
  saveModList(list);
  renderModsPanel();
  toast(T`Added "${escapeHtml(entry.name)}": reload the game to load it`, 2500);
}
$('btn-mods').addEventListener('click', openModsPanel);
$('btn-close-mods').addEventListener('click', closeModsPanel);
$('mods').addEventListener('click', (e) => { if (e.target.id === 'mods') closeModsPanel(); });
$('mod-url').addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') $('btn-mod-url').click(); });
$('btn-mod-url').addEventListener('click', () => {
  const u = $('mod-url').value.trim();
  if (!u) return;
  let name = u.split(/[?#]/)[0].split('/').pop() || 'mod';
  try { name = decodeURIComponent(name); } catch { /* (as it is) */ }
  addMod({ name, url: u });
  $('mod-url').value = '';
});
$('btn-mod-example').addEventListener('click', () => addMod({ name: 'example-mod.js', url: 'mods/example-mod.js' }));
$('btn-mod-file').addEventListener('click', () => $('mod-file').click());
$('mod-file').addEventListener('change', async (e) => {
  const f = e.target.files?.[0];
  e.target.value = '';
  if (!f) return;
  if (f.size > 512 * 1024) { toast(T`That file is too big for a mod (half a megabyte at most)`, 2500); return; }
  addMod({ name: f.name, src: await f.text() });
});
$('btn-mod-reload').addEventListener('click', () => window.location.reload());
Object.assign(window.minicraft, { modsLoaded, modList, saveModList, addMod, openModsPanel, closeModsPanel, renderModsPanel, runCommand, modUse }); // (E8)

// ---------- (R1) the Hush ----------
// The realm behind the waygates lies out past the world's edge (see HUSH_X in terrain.js). Going there and back
// is a step like a waygate's: a flash, then you're standing somewhere else while that part loads. hushReturn is
// where you left the world from, so you can go back to it.
let hushReturn = null;
async function realmStep(x, y, z, yaw, done) {
  if (ridingMob) dismount();
  if (riding) getOutOfCart();
  if (boarded) leaveVehicle();
  sound.ding(0.8);
  $('sleep').classList.add('show', 'gate-flash');
  await new Promise((r) => setTimeout(r, 700));
  player.spawn(x, y, z);
  player.vel.set(0, 0, 0); fallTop = null;
  if (Number.isFinite(yaw)) { player.yaw = yaw; player.pitch = 0; }
  await new Promise((r) => setTimeout(r, 500));
  $('sleep').classList.remove('show', 'gate-flash');
  done?.();
  updateHushButton();
}
function goToHush() {
  if (inHush(player.pos.x)) return Promise.resolve(false);
  hushReturn = { x: player.pos.x, y: player.pos.y, z: player.pos.z };
  const L = HUSH_LANDING;
  return realmStep(L.x + 0.5, L.y + 0.02, L.z + 0.5, 0, () => toast(T`The Hush: everything is very still`, 2500)).then(() => true);
}
function leaveHush() {
  if (!inHush(player.pos.x)) return Promise.resolve(false);
  // back where you left the world from; or failing that your bed, or where the world began
  const to = worldReturn();
  hushReturn = null;
  return realmStep(to.x, to.y, to.z, NaN, () => toast(T`Back in the world`, 2000)).then(() => true);
}
function updateHushButton() { $('btn-hush').textContent = inHush(player?.pos.x ?? 0) ? T`Back to the world` : T`Go to the Hush`; }
$('btn-hush').addEventListener('click', () => { $('menu').classList.add('hidden'); paused = false; if (inHush(player.pos.x)) leaveHush(); else goToHush(); });
Object.assign(window.minicraft, { goToHush, leaveHush, inHush: () => inHush(player.pos.x), HUSH_LANDING });
Object.defineProperty(window.minicraft, 'hushReturn', { get: () => hushReturn, configurable: true });

// ---------- (R2) thresholds ----------
// A second portal key set into an attuned gate (in the world) makes it a threshold, with a pale gold ring. Its list
// gains "The Hush": you step out at its twin, a threshold at the same x and z divided by 8 in the Hush, built the
// first time anyone goes through (on the nearest island there, or failing that on a little platform of hushstone).
// A threshold in the Hush takes you back to the world: the Landing's back the way you came (or to your bed, or the
// world's start), and any other to the threshold nearest the part of the world below it.
const nearLanding = (x, z) => inHush(x) && Math.abs(x - HUSH_LANDING.x) < 32 && Math.abs(z - HUSH_LANDING.z) < 32;
const LANDING_GATE = { x: HUSH_LANDING.x, y: HUSH_LANDING.y, z: HUSH_LANDING.z - 5 };
const isLandingGate = (g) => g.x === LANDING_GATE.x && g.y === LANDING_GATE.y && g.z === LANDING_GATE.z;
const twinSpot = (x, z) => ({ x: HUSH_X + Math.floor(x / 8), z: Math.max(0, Math.floor(z / 8)) });
function openOtherDoor() {
  const g = gateAt, v = g && gateOf(g.x, g.y, g.z);
  if (!v || v[2] !== '1' || inHush(g.x)) return false;
  if (!inventory.count(PORTAL_KEY)) { toast(T`It takes a second portal key to open the other door`, 2500); return false; }
  inventory.remove(PORTAL_KEY, 1);
  frames.set(g.x, g.y, g.z, `W${v[1]}2|${gateName(v)}`);
  sound.ding(0.5);
  achieve('threshold'); // (R6)
  toast(T`The second key turns, and the ring's light pales to gold. Through it, something very quiet is waiting.`, 4000);
  $('gates-head').textContent = T`Threshold`;
  renderGatePanel();
  return true;
}
// Where you go back to from the Landing: the gate you came through, your bed, or where the world began.
function worldReturn() {
  if (hushReturn && !inHush(hushReturn.x)) return hushReturn;
  if (bedSpawn && !inHush(bedSpawn.x)) return { x: bedSpawn.x + 0.5, y: bedSpawn.y + 1, z: bedSpawn.z + 0.5 };
  const s = world.generator.findSpawn();
  return { x: s.x + 0.5, y: s.h + 1, z: s.z + 0.5 };
}
let twinBuild = null; // { x, z, name, t } while a twin is waiting for its part of the Hush to load
async function crossThreshold() {
  const g = gateAt, v = g && gateOf(g.x, g.y, g.z);
  if (!isThreshold(v)) return false;
  if (inHush(g.x)) {
    // the Landing's goes back the way you came; any other to the world's threshold nearest the land below it
    if (!isLandingGate(g)) {
      const bx = (g.x - HUSH_X) * 8, bz = g.z * 8;
      const t = gateList().filter((o) => o.th && !inHush(o.x)).map((o) => ({ ...o, d: Math.hypot(o.x - bx, o.z - bz) })).sort((a, b) => a.d - b.d)[0];
      if (t && t.d < 400) { hushReturn = null; await travelGate(t); updateHushButton(); return true; }
    }
    closeGatePanel();
    const to = worldReturn();
    hushReturn = null;
    await realmStep(to.x, to.y, to.z, NaN, () => toast(T`Back in the world`, 2000));
    return true;
  }
  hushReturn = { x: g.x + 0.5, y: g.y + 1.02, z: g.z + 0.5 }; // (the gate you came through)
  const at = twinSpot(g.x, g.z), name = gateName(v);
  const twin = gateList().filter((o) => o.th && inHush(o.x) && !isLandingGate(o) && Math.abs(o.x - at.x) < 28 && Math.abs(o.z - at.z) < 28)
    .sort((a, b) => Math.hypot(a.x - at.x, a.z - at.z) - Math.hypot(b.x - at.x, b.z - at.z))[0];
  if (twin) { await travelGate(twin); updateHushButton(); return true; }
  closeGatePanel();
  twinBuild = { x: at.x, z: at.z, name, f: +v[1], t: 20 };
  await realmStep(at.x + 0.5, 100, at.z + 0.5, NaN, () => toast(T`The Hush: everything is very still`, 2500));
  return true;
}
// The twin is built once its part of the Hush has loaded: on the island top nearest the spot (with a little room
// around it), or on a new platform of hushstone. Until then you wait, held still, in the quiet.
function tickThresholds(dt) {
  if (inHush(player.pos.x) && nearLanding(player.pos.x, player.pos.z)) landingGate();
  const b = twinBuild;
  if (!b) return;
  if (!inHush(player.pos.x)) { if (b.armed) twinBuild = null; return; } // (not there yet: the flash)
  b.armed = true;
  player.vel.set(0, 0, 0); fallTop = null;
  const R = 24;
  let ready = true;
  for (let dz = -R; dz <= R && ready; dz += 8) for (let dx = -R; dx <= R; dx += 8) if (!world.chunkAt(b.x + dx, b.z + dz, 64) || editsWaiting(b.x + dx, 64, b.z + dz)) { ready = false; break; }
  if (!ready && (b.t -= dt) > 0) return;
  twinBuild = null;
  let best = null;
  if (ready) {
    for (let dz = -R; dz <= R; dz++) for (let dx = -R; dx <= R; dx++) {
      const d = dx * dx + dz * dz;
      if (d > R * R || (best && d >= best.d)) continue;
      const x = b.x + dx, z = b.z + dz, y = topSolid(x, z);
      if (y < 0 || y > 120 || !HUSH_GROUND.has(world.get(x, y, z))) continue; // ((R3) on stone, not in a tree)
      if ([HUSH_LANDING, LANDING_GATE].some((q) => Math.abs(x - q.x) <= 2 && Math.abs(z - q.z) <= 2)) continue; // (not in the Landing's way)
      if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([ox, oz]) => topSolid(x + ox, z + oz) !== y)) continue;
      best = { x, y: y + 1, z, d };
    }
  }
  if (!best) { // (no island near: a platform of hushstone)
    best = { x: b.x, y: 65, z: b.z };
    for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) if (world.get(b.x + dx, 64, b.z + dz) === AIR) world.setBlock(b.x + dx, 64, b.z + dz, HUSHSTONE);
  }
  for (let y = best.y; y < best.y + 3; y++) if (world.get(best.x, y, best.z) !== AIR) world.setBlock(best.x, y, best.z, AIR);
  world.setBlock(best.x, best.y, best.z, WAYGATE);
  frames.set(best.x, best.y, best.z, `W${b.f}3|${b.name || 'Threshold'}`);
  // (between frames, so this frame's fall check doesn't count the drop from where you waited)
  setTimeout(() => {
    player.spawn(best.x + 0.5, best.y + 1.02, best.z + 0.5);
    player.vel.set(0, 0, 0); fallTop = null;
    const [fx, fz] = FACING_DIRS[b.f] ?? [0, 1];
    player.yaw = Math.atan2(-fx, -fz); player.pitch = 0;
  }, 0);
  toast(T`You step out at ${b.name}'s twin, in the Hush`, 2500);
}
// the highest solid block in a column (-1 for none)
function topSolid(x, z) {
  for (let y = 126; y >= 0; y--) if (world.isSolid(x, y, z)) return y;
  return -1;
}
// The Landing always has its threshold (put back if it's gone, once that part has loaded).
function landingGate() {
  const L = LANDING_GATE;
  if (!world.chunkAt(L.x, L.z, L.y)) return;
  if (world.get(L.x, L.y, L.z) === WAYGATE) { if (!gateOf(L.x, L.y, L.z)) frames.set(L.x, L.y, L.z, 'W03|The Landing'); return; }
  if (world.get(L.x, L.y - 1, L.z) !== HUSHSTONE) return;
  if (world.get(L.x, L.y, L.z) !== AIR || world.get(L.x, L.y + 1, L.z) !== AIR) return;
  world.setBlock(L.x, L.y, L.z, WAYGATE);
  frames.set(L.x, L.y, L.z, 'W03|The Landing');
}
$('btn-gate-other').addEventListener('click', openOtherDoor);
Object.assign(window.minicraft, { openOtherDoor, crossThreshold, twinSpot, LANDING_GATE, tickThresholds, worldReturn, openGatePanel });
Object.defineProperty(window.minicraft, 'twinBuild', { get: () => twinBuild, configurable: true });

// ---------- (R3) the land of the Hush ----------
// The mist sea under the islands: falling into it slows you, and falling right through it puts you back on the last
// island you stood on (a few hearts down). Anything dropped in it is lost. Sounds are muffled in the Hush.
const HUSH_GROUND = new Set([HUSHSTONE, BK.HUSH_BRICKS, BK.ARCH_STONE, BK.GLEAM_ORE]);
const MIST_FALL = 5, MIST_FLOOR = 6, MIST_HURT = 6;
let lastFirm = null, mistTimer = 0;
function tickMist(dt) {
  const hush = inHush(player.pos.x);
  if (sound.muffled !== hush) sound.setMuffle(hush);
  if (!hush) { lastFirm = null; return; }
  const p = player.pos;
  if (player.onGround && p.y > HUSH_MIST + 2 && !dead) lastFirm = { x: p.x, y: p.y, z: p.z };
  if (p.y < HUSH_MIST && !player.flying && !dead) {
    player.vel.y = Math.max(player.vel.y, -MIST_FALL); fallTop = null; // (it holds you up, a little)
    if (p.y < MIST_FLOOR) mistGivesBack();
  }
  if ((mistTimer -= dt) > 0) return;
  mistTimer = 0.5;
  for (const it of [...loose.items]) if (inHush(it.pos.x) && it.pos.y < HUSH_MIST - 2) loose.remove(it); // (lost)
}
function mistGivesBack() {
  const L = HUSH_LANDING, to = lastFirm ?? { x: L.x + 0.5, y: L.y + 0.02, z: L.z + 0.5 };
  player.spawn(to.x, to.y + 0.02, to.z);
  player.vel.set(0, 0, 0); fallTop = null;
  if (ridingMob) dismount();
  damage(Math.min(MIST_HURT, health - 1), 'mist');
  toast(T`The mist gives you back`, 2500);
}
const HUSH_LOOT = [
  [BK.GLEAM_INGOT, 1, 3, 0.6], [BK.LANTERN_POD, 2, 6, 0.8], [BK.CRYSTAL_SHARD, 2, 5, 0.6], [BK.COIN, 4, 12, 0.7],
  [BK.LANTERN_LAMP, 1, 2, 0.4], [BK.QUIET_BUCKET, 1, 1, 0.3], [BK.PORTAL_KEY, 1, 1, 0.08],
];
Object.assign(window.minicraft, { tickMist, mistGivesBack, HUSH_MIST, useBucket, HUSH_LOOT });
Object.defineProperty(window.minicraft, 'lastFirm', { get: () => lastFirm, set: (v) => { lastFirm = v; }, configurable: true });

// ---------- (R4) life in the Hush ----------
// The creatures themselves are in mobs.js (see trySpawnHush): this is the gear, the Quiet One's trades, thrown pods
// and the Hush Lantern.
let swungSince = false; // (you swung since the last frame: the echoes copy it)
let lanternDay = -1; // the day the Hush Lantern last took you home
const LURES = new Set([BK.LANTERN_POD, BK.LANTERN_LAMP, BK.HUSH_LANTERN, BK.POD_LIGHT, BK.STAR_MOTE]); // (lantern light, which draws the moths)
// What the Quiet One gives, and what it wants for it: the world's goods for the Hush's
const QUIET_TRADES = [
  [[IRON_INGOT, 6], [BK.GLEAM_INGOT, 2]], [[BREAD, 6], [BK.GLEAM_INGOT, 1]], [[COAL, 24], [BK.GLEAM_INGOT, 1]], [[COIN, 12], [BK.GLEAM_INGOT, 2]],
  [[GOLD_INGOT, 4], [BK.STAR_MOTE, 1]], [[BK.APPLE, 8], [BK.STAR_MOTE, 1]], [[PEARL, 1], [BK.STAR_MOTE, 2]], [[BK.TORCH, 16], [BK.STAR_MOTE, 1]],
  [[WOOL, 8], [BK.MISTCLOTH, 2]], [[LEATHER, 4], [BK.MISTCLOTH, 2]], [[WHEAT, 16], [BK.LANTERN_POD, 6]], [[LOG, 16], [BK.LANTERN_PLANKS, 16]],
];
mobs.onQuietSpawn = (m) => {
  const pool = [...QUIET_TRADES];
  m.trades = [];
  for (let i = 0; i < 4 && pool.length; i++) m.trades.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  if (!m.trades.some(([, [id]]) => id === BK.STAR_MOTE)) m.trades[3] = QUIET_TRADES[4 + Math.floor(Math.random() * 4)]; // (always a star mote among them)
};
// The Hush Lantern: from the Hush, home to your bed (or where the world began), once a day.
function useHushLantern() {
  if (!inHush(player.pos.x)) { toast(T`Its light only means something in the Hush`, 2000); return Promise.resolve(false); }
  if (lanternDay === day) { toast(T`The lantern's light is spent for today: it burns again tomorrow`, 2500); return Promise.resolve(false); }
  lanternDay = day;
  const s = bedSpawn && !inHush(bedSpawn.x) ? null : world.generator.findSpawn();
  const to = s ? { x: s.x + 0.5, y: s.h + 1, z: s.z + 0.5 } : { x: bedSpawn.x + 0.5, y: bedSpawn.y + 1, z: bedSpawn.z + 0.5 };
  hushReturn = null;
  return realmStep(to.x, to.y, to.z, NaN, () => toast(T`The lantern's light carries you home`, 2500)).then(() => true);
}
function tickHushLife() {
  // a mist cloak lets you drift down slowly (sneak to drop)
  if (armour[1] === BK.MIST_CLOAK && !player.onGround && !player.flying && !player.inWater && !controls.down && !ridingMob && player.vel.y < -3.5) { player.vel.y = -3.5; fallTop = null; }
  // a thrown lantern pod, come to rest on something, becomes a pod light
  for (const it of loose.items) {
    if (!it.podLight || !it.ground) continue;
    const x = Math.floor(it.pos.x), y = Math.floor(it.pos.y + 0.05), z = Math.floor(it.pos.z);
    it.podLight = false;
    if (world.get(x, y, z) !== AIR || !world.isSolid(x, y - 1, z)) continue;
    world.setBlock(x, y, z, BK.POD_LIGHT);
    loose.remove(it);
    sound.place('leaves');
    break;
  }
}
Object.assign(window.minicraft, { useHushLantern, QUIET_TRADES, mobs, swingArm });
Object.defineProperty(window.minicraft, 'lanternDay', { get: () => lanternDay, set: (v) => { lanternDay = v; }, configurable: true });

// ---------- (R5) the Vigil ----------
// Reach the Landing and the faint star overhead sets you a task (it's in your quest log, J): five shard spires stand
// round the Landing, one at a time on your list. Set a star mote in a spire's crown in the dim half and hold the spire
// for a minute against echoes and hushwings; then it's lit for good, its lamps burn, and no creature of the dark comes
// near it. With all five lit the star flares, and the Unlit comes down to the Landing in the dim half: it splits off
// shades of itself, drinks the light from lamps near it to heal, and at the last calls the mist up around you. Beat it
// for the Dawnstone and the Hushblade. A year on it comes again, stronger. Steps: 0 the Landing, 1 the spires, 2 the
// Unlit, 3 done. Playing together, the spires are shared (they're blocks), and so is the fight.
let vigil = null; // { step, lit: [5 × bool], level, won, dim }
const VIGIL_STEPS = [T`Reach the Landing`, T`Light the five shard spires`, T`Face the Unlit at the Landing, in the dim half`, T`The Vigil is kept`];
const KINDLE_TIME = 60, KINDLE_REACH = 28;
let kindle = null; // the spire being held here: { k, x, y, z, left, wave }
let vigilTimer = 0;
const hushDim = () => (sky.breath ?? 1) < 0.5;
const spireAt = (k) => world.generator.hushSpire(k);
const unlitMob = () => mobs.mobs.find((m) => m.kind === 'unlit' && !m.dying && !m.puppet);
const unlitAnywhere = () => mobs.mobs.some((m) => m.kind === 'unlit' && !m.dying);
const spiresLit = () => (vigil?.lit ?? []).filter(Boolean).length;
function setQuiet(x, y, z, id) { net.capture++; try { world.setBlock(x, y, z, id); } finally { net.capture--; } }
function nearLandingAnyone(r) {
  const L = HUSH_LANDING;
  if (!dead && inHush(player.pos.x) && Math.hypot(player.pos.x - L.x, player.pos.z - L.z) < r) return true;
  if (mpOn()) for (const o of net.remotes.values()) if (o.pos && Math.hypot(o.target.x - L.x, o.target.z - L.z) < r) return true;
  return false;
}
function useSpireCrown(x, y, z, tid, held) {
  const k = [0, 1, 2, 3, 4].find((i) => { const c = spireAt(i).crown; return c[0] === x && c[1] === y && c[2] === z; });
  if (tid === BK.SPIRE_CROWN + 2) { toast(T`The spire burns, steady and bright. Nothing of the dark comes near it.`, 2400); return; }
  if (tid === BK.SPIRE_CROWN + 1) { toast(kindle ? T`Hold the spire! ${Math.ceil(kindle.left)} seconds to go` : T`A star mote kindles in the crown. Someone is holding this spire.`, 2200); return; }
  if (held?.id !== BK.STAR_MOTE) { toast(T`A crown of crystal round a dark hollow, the size of a star mote. Set one in it in the dim half.`, 2800); return; }
  if (!hushDim()) { toast(T`The crown won't take the mote while the Hush is bright: wait for the dim half.`, 2600); return; }
  if (k === undefined || kindle) return;
  inventory.consumeHeld();
  setQuiet(x, y, z, BK.SPIRE_CROWN + 1);
  kindle = { k, x, y, z, left: KINDLE_TIME, wave: 2 };
  sound.ding(0.5);
  toast(T`The mote kindles in the crown, and the dark notices. Hold the spire for a minute!`, 4000);
}
// Holding a spire: waves of echoes and hushwings (none in a peaceful world), and if you go too far off (or fall), the
// mote gutters out and drops back out of the crown.
function tickKindle(dt) {
  const K = kindle;
  if (!K) return;
  const there = world.chunkAt(K.x, K.z) && world.get(K.x, K.y, K.z) === BK.SPIRE_CROWN + 1;
  if (dead || !there || Math.hypot(player.pos.x - K.x - 0.5, player.pos.z - K.z - 0.5) > KINDLE_REACH) {
    kindle = null;
    if (there) { setQuiet(K.x, K.y, K.z, BK.SPIRE_CROWN); loose.spawn({ id: BK.STAR_MOTE, count: 1 }, { x: K.x + 0.5, y: K.y + 1.2, z: K.z + 0.5 }, { x: 0, y: 2, z: 0 }, 0.5); }
    toast(T`The mote gutters out and falls from the crown: the spire wasn't held.`, 3500);
    return;
  }
  const was = Math.ceil(K.left);
  K.left -= dt;
  if (was !== Math.ceil(K.left) && [30, 10].includes(Math.ceil(K.left))) toast(T`Hold on: ${Math.ceil(K.left)} seconds`, 1500);
  if ((K.wave -= dt) <= 0 && K.left > 4) {
    K.wave = 12;
    if (settings.difficulty !== 'peaceful') {
      const n = 2 + Math.floor((KINDLE_TIME - K.left) / 20);
      for (let i = 0; i < n; i++) { const e = mobs.spawnEcho(mobs.pastAt(2 + i * 1.5), 2 + i * 1.5); if (e) { e.vigil = true; e.angry = 1e6; } }
      if (K.left < 45) {
        const a = Math.random() * Math.PI * 2, w = mobs.spawn('hushwing', K.x + 0.5 + Math.cos(a) * 18, K.y + 9, K.z + 0.5 + Math.sin(a) * 18);
        if (w) { w.vigil = true; w.angry = 1e6; }
      }
    }
  }
  if (K.left > 0) return;
  kindle = null;
  lightSpire(K.k);
}
function lightSpire(k) {
  const s = spireAt(k);
  setQuiet(...s.crown, BK.SPIRE_CROWN + 2);
  for (const l of s.lamps) setQuiet(...l, BK.SHARD_LAMP + 1);
  vigil ??= { step: 1, lit: [false, false, false, false, false], level: 0 };
  vigil.lit[k] = true;
  achieve('spire'); // (R6)
  for (const m of mobs.mobs) if (m.spec.hostile && !m.spec.boss && !m.dying && !m.puppet && Math.hypot(m.pos.x - s.x, m.pos.z - s.z) < BK.SPIRE_WARD) m.dying = 0.4;
  sound.levelUp?.() ?? sound.ding(1);
  toast(T`The spire is lit! Its light spreads over the islands round it (${spiresLit()} of 5).`, 4000);
  modEmit('spireLit', k);
  checkVigil();
  saveGame();
}
// what's lit and what isn't, from the crowns themselves (playing together, someone else may have lit one)
function checkVigil() {
  if (!vigil) return;
  for (let k = 0; k < 5; k++) {
    const s = spireAt(k), [x, y, z] = s.crown;
    if (!world.chunkAt(x, z)) continue;
    const id = world.get(x, y, z);
    if (id === BK.SPIRE_CROWN + 2) {
      vigil.lit[k] = true;
      for (const l of s.lamps) if (world.get(...l) === BK.SHARD_LAMP) setQuiet(...l, BK.SHARD_LAMP + 1);
    } else if (id === BK.SPIRE_CROWN + 1 && kindle?.k !== k && !nearAnyoneElse(x, z, KINDLE_REACH)) {
      // a mote left kindling with nobody holding the spire (a game closed mid-hold): it falls back out
      setQuiet(x, y, z, BK.SPIRE_CROWN);
      loose.spawn({ id: BK.STAR_MOTE, count: 1 }, { x: x + 0.5, y: y + 1.2, z: z + 0.5 }, { x: 0, y: 2, z: 0 }, 0.5);
    }
  }
  if (vigil.step === 1 && spiresLit() === 5) {
    vigil.step = 2;
    sound.boom(0.4);
    toast(T`With the fifth spire lit, the faint star overhead flares. Something that was hiding from its light stirs... Go to the Landing in the dim half.`, 7000);
  }
}
function nearAnyoneElse(x, z, r) {
  if (mpOn()) for (const o of net.remotes.values()) if (o.pos && Math.hypot(o.target.x - x, o.target.z - z) < r) return true;
  return false;
}
function tickVigil(dt) {
  tickKindle(dt);
  const u = unlitMob();
  if (u) tickUnlit(u, dt);
  // the Unlit's mist, and the star: everyone's game works these out for itself
  const any = mobs.mobs.find((m) => m.kind === 'unlit' && !m.dying);
  sky.veil = any && (any.hp / (any.hpMax ?? any.spec.hp)) < 0.3 && nearLandingAnyone(48) ? 1 : 0;
  sky.starFlare = !vigil ? 0 : vigil.step === 3 ? (vigil.dim ? 0.4 : 1) : vigil.step === 2 ? 1 : spiresLit() * 0.12;
  if ((vigilTimer -= dt) > 0 || !worldReady) return;
  vigilTimer = 1;
  if (!inHush(player.pos.x) || dead) return;
  const L = HUSH_LANDING;
  if (!vigil && Math.hypot(player.pos.x - L.x, player.pos.z - L.z) < 40) {
    vigil = { step: 1, lit: [false, false, false, false, false], level: 0 };
    sound.ding(0.4);
    toast(T`Overhead, a great faint star. As you look up, a hush falls deeper still: five spires wait to be lit round the Landing. (It's in your quest log, J)`, 7000);
  }
  if (!vigil) return;
  checkVigil();
  // the Unlit comes down to the Landing, in the dim half (and again, a year on)
  if ((vigil.step === 2 || (vigil.step === 3 && vigil.dim)) && hushDim() && !unlitAnywhere() && Math.hypot(player.pos.x - L.x, player.pos.z - L.z) < 24 && ownsSpot(L.x, L.z)) summonUnlit(); // (playing together, only the game that runs the Landing calls it down)
}
function summonUnlit() {
  const L = HUSH_LANDING;
  const m = mobs.spawn('unlit', L.x + 0.5, L.y, L.z + 10.5);
  if (!m) return null;
  m.angry = 1e6;
  Object.assign(m, { split: 6, drain: 10 });
  riseLevel(m, vigil?.step === 3 ? vigil.level ?? 1 : 0, T`The Unlit`);
  sound.boom(0.6);
  toast(T`The star's light gutters, and a hole in it comes down to the Landing: ${m.bossName ?? T`the Unlit`}!`, 4500);
  return m;
}
// The fight: it splits off shades of itself throughout; from 60% it drinks the light out of lamps near it to heal;
// below 30% it calls the mist up over the Landing (see tickVigil).
function tickUnlit(u, dt) {
  const L = HUSH_LANDING;
  if (!nearLandingAnyone(56)) {
    u.dying = 0.01;
    if (inHush(player.pos.x) && Math.hypot(player.pos.x - L.x, player.pos.z - L.z) < 200) toast(T`The Unlit draws back into the dark. It will come again, in the dim half.`, 3000);
    return;
  }
  u.angry = 1e6;
  u.split ??= 6; u.drain ??= 10;
  if (Math.hypot(u.pos.x - L.x, u.pos.z - L.z) > 26) u.pos.set(L.x + 0.5, L.y, L.z + 6.5); // (kept to the Landing)
  const frac = u.hp / (u.hpMax ?? u.spec.hp);
  if ((u.split -= dt) <= 0) {
    u.split = frac < 0.3 ? 7 : 10;
    const near = mobs.mobs.filter((m) => m.kind === 'unlitshade' && !m.dying && m.pos.distanceTo(u.pos) < 30).length;
    for (let i = near; i < Math.min(6, near + 2); i++) {
      const a = Math.random() * Math.PI * 2;
      const s = mobs.spawn('unlitshade', u.pos.x + Math.cos(a) * 2.5, u.pos.y + 0.2, u.pos.z + Math.sin(a) * 2.5);
      if (s) { s.angry = 1e6; s.vigil = true; }
    }
    sound.poof();
  }
  if (frac < 0.6 && (u.drain -= dt) <= 0) {
    u.drain = 8;
    // the lamps near it go out, one by one, and it mends
    const x0 = Math.floor(u.pos.x), y0 = Math.floor(u.pos.y), z0 = Math.floor(u.pos.z);
    let drunk = 0;
    for (let dy = -3; dy <= 5 && drunk < 3; dy++) for (let dz = -10; dz <= 10 && drunk < 3; dz++) for (let dx = -10; dx <= 10 && drunk < 3; dx++) {
      const id = world.get(x0 + dx, y0 + dy, z0 + dz), d = BLOCKS[id];
      if (!d?.light || d.light < 8 || d.hardness === Infinity || d.liquid) continue;
      setQuiet(x0 + dx, y0 + dy, z0 + dz, AIR);
      drunk++;
    }
    if (drunk) {
      u.hp = Math.min(u.hpMax ?? u.spec.hp, u.hp + drunk * 0.05 * (u.hpMax ?? u.spec.hp));
      sound.whoosh?.() ?? sound.pop();
      toast(drunk > 1 ? T`The Unlit drinks the light out of ${drunk} lamps near it, and mends` : T`The Unlit drinks the light out of a lamp near it, and mends`, 2200);
    }
  }
}
// The Unlit beaten (in this game): everyone else at the Landing shares the win.
function winVigil(m) {
  if (mpOn()) net.send({ t: 'vigil', lv: m.level ?? 0 });
  vigilWon(m.level ?? 0);
}
function netVigil(m) {
  if (activeSlot !== MP_SLOT || !worldReady) return;
  for (const k of mobs.mobs) if ((k.kind === 'unlit' || k.kind === 'unlitshade') && !k.dying) k.dying = 0.4;
  const L = HUSH_LANDING;
  if (dead || !inHush(player.pos.x) || Math.hypot(player.pos.x - L.x, player.pos.z - L.z) > 64) return; // (only those who were there)
  toast(T`${m.name ?? T`A friend`} strikes the last blow!`, 2500);
  vigilWon(Math.min(8, Math.max(0, m.lv | 0)));
}
function vigilWon(level = 0) {
  for (const k of mobs.mobs) if (k.kind === 'unlitshade' && !k.dying && !k.puppet) k.dying = 0.4;
  if (vigil?.step === 3) { // (beaten again, a year on or with friends: the spoils, not the ending)
    vigil.level = Math.min(8, Math.max(vigil.level ?? 1, level) + 1); vigil.won = day; vigil.dim = false;
    giveDrops([[COIN, 100], [BK.STAR_MOTE, 2], ...risenSpoils(Math.max(1, level))]);
    sound.levelUp?.() ?? sound.ding(1);
    toast(T`The star burns full again. The Unlit will come back, a year from now, and stronger.`, 4000);
    saveGame();
    return;
  }
  vigil = { lit: [true, true, true, true, true], ...(vigil ?? {}), step: 3, level: 1, won: day, dim: false };
  giveDrops([[BK.DAWNSTONE, 1], [BK.HUSHBLADE, 1], [COIN, 100]]);
  const L = HUSH_LANDING;
  for (let i = 0; i < 5; i++) setTimeout(() => fireworks.launch(L.x + (Math.random() - 0.5) * 12, L.y + 1, L.z + (Math.random() - 0.5) * 12), i * 450);
  sound.levelUp?.() ?? sound.ding(1);
  achieve('vigil');
  toast(T`The Unlit comes apart into the light. The Vigil is kept! Take the Dawnstone home: no creature of the dark comes near it.`, 6000);
  saveGame();
}
function loadVigil(v) {
  vigil = null; kindle = null;
  if (!v || !Number.isFinite(v.step)) return;
  vigil = {
    step: Math.max(0, Math.min(3, v.step | 0)), lit: [0, 1, 2, 3, 4].map((k) => !!v.lit?.[k]), level: Math.min(8, Math.max(0, v.level | 0)),
    won: Number.isFinite(v.won) ? v.won : day, dim: !!v.dim,
  };
  if (vigil.step === 3) vigil.level ||= 1;
}
function vigilMorning() {
  if (vigil?.step === 3 && !vigil.dim && day >= (vigil.won ?? day) + RISE_DAYS) {
    vigil.dim = true;
    if (inHush(player.pos.x)) toast(T`Overhead, the star dims: the Unlit has gathered itself again. It waits for the dim half, at the Landing.`, 5000);
  }
}
function vigilCard(el) {
  if (!vigil || (vigil.step === 3 && !vigil.dim)) return;
  const st = vigil.step;
  const c = document.createElement('div');
  c.className = 'qs-card';
  c.innerHTML = '<div class="qs-head"><span class="qicon">✧</span><b></b></div><div class="qs-from"></div><div class="qs-prog"></div><div class="qs-way"></div>';
  c.querySelector('b').textContent = st === 3 ? T`The Vigil: the Unlit returns` : T`The Vigil (step ${st + 1} of 3)`;
  c.querySelector('.qs-from').textContent = T`The faint star over the Hush · reward: the Dawnstone and the Hushblade`;
  c.querySelector('.qs-prog').textContent = st === 1 ? T`${VIGIL_STEPS[1]}: ${spiresLit()} of 5 lit` : VIGIL_STEPS[Math.min(st, 2)];
  let to = null;
  if (st === 1) { const k = vigil.lit.findIndex((l) => !l); if (k >= 0) { const s = spireAt(k); to = { x: s.x, z: s.z, what: T`The next spire` }; } }
  else to = { x: HUSH_LANDING.x, z: HUSH_LANDING.z, what: T`The Landing` };
  if (to) {
    if (!inHush(player.pos.x)) c.querySelector('.qs-way').textContent = T`${to.what} is in the Hush`;
    else { const d = Math.hypot(to.x - player.pos.x, to.z - player.pos.z); c.querySelector('.qs-way').textContent = d < 16 ? T`${to.what}: it's right here` : T`${to.what}: ${Math.round(d)} blocks ${wayTo(player.pos.x, player.pos.z, to.x, to.z)}`; }
  }
  el.appendChild(c);
}
window.minicraft.vigil = { // (R5) for tests
  get vigil() { return vigil; }, set vigil(v) { loadVigil(v); }, get kindle() { return kindle; }, spireAt, useSpireCrown, lightSpire, summonUnlit, unlitMob, tickVigil, vigilWon, vigilMorning, checkVigil, KINDLE_TIME,
};

// ---------- (F6) the Bellwarden and the Squall ----------
// Two more guardians, kept like the lairs': beat one and it comes back a year (24 days) on, stronger, with more to
// leave behind; anyone there when it falls shares the win.
//   The Bellwarden: a drowned bronze bell, hanging in a sunken temple's front hall. Open the temple's vault and it
//   wakes. Each toll is a ring of pressure that throws you back and squeezes the air out of you; its chains sweep
//   the floor; from half its health it puts out the temple's lanterns one by one. Vents open in the floor, and
//   their bubbles give you breath. It leaves its clapper (for a tidal hammer) and itself, as a bronze bell.
//   The Squall: a cloud that comes for a sky island in a thunderstorm, once its vault's been emptied. It throws
//   lightning (at you, if you're in metal armour); it can be hurt only while its core is lit, just after a throw;
//   its gusts push you toward the edge; below a third of its health it splits off little squalls. It leaves its
//   storm core (for stormglass) and a weather charm.
// The game that owns the spot runs the guardian; each game feels its tolls and throws for itself (a puppet's look
// carries `lit`, which comes on at each toll and each throw).
let wardens = {}; // "kind:x,z" (its temple's or island's middle) -> { level: times beaten, won: the day it last was }
let charmDay = -1; // the day a weather charm was last used
const WARDENS = {
  bellwarden: { name: T`The Bellwarden`, drops: [[BK.BELL_CLAPPER, 1], [BK.BRONZE_BELL, 1]], place: 'belfry', ach: 'bellwarden' },
  squall: { name: T`The Squall`, drops: [[BK.STORM_CORE, 1], [BK.WEATHER_CHARM, 1]], place: 'eyrie', ach: 'squall' },
};
const wardenKey = (kind, s) => `${kind}:${s.x},${s.z}`;
const wardenDue = (k) => { const r = wardens[k]; return !r || day >= r.won + RISE_DAYS; };
const METAL_ARMOUR = new Set(['bronze', 'iron', 'steel', 'stainless']);
const wearingMetal = () => armour.some((id) => id && METAL_ARMOUR.has(ITEMS[id]?.armour?.mat));
function anyoneNear(x, y, z, r) {
  if (!dead && Math.hypot(player.pos.x - x, player.pos.y - y, player.pos.z - z) < r) return true;
  if (mpOn()) for (const [, q] of net.remotes) if (q.pos && Math.hypot(q.target.x - x, q.target.y - y, q.target.z - z) < r) return true;
  return false;
}
// the temple (for the Bellwarden) or the island (for the Squall) nearest (x, z)
function wardenSite(kind, x, z) {
  const g = world.generator, cx = Math.floor(x / CHUNK), cz = Math.floor(z / CHUNK);
  let best = null, bd = Infinity;
  for (let dz = -3; dz <= 3; dz++) for (let dx = -3; dx <= 3; dx++) {
    const s = kind === 'bellwarden' ? g.templeAt?.(cx + dx, cz + dz) : g.islandAt?.(cx + dx, cz + dz);
    if (!s) continue;
    const d = Math.hypot(s.x - x, s.z - z);
    if (d < bd) { bd = d; best = s; }
  }
  return best;
}
const guardianNear = (kind, x, z, r) => mobs.mobs.some((m) => m.kind === kind && !m.dying && Math.hypot(m.pos.x - x, m.pos.z - z) < r);
// a sunken temple's lanterns: on its roof, on its side walls, and those of its code that are lit
function templeLamps(t) {
  const x0 = t.x - 7, z0 = t.z - 7, b = t.y;
  return [[x0 + 5, b + 6, z0 + 5], [x0 + 9, b + 6, z0 + 5], [x0 + 5, b + 6, z0 + 10], [x0 + 9, b + 6, z0 + 10], [x0 + 3, b + 3, z0 + 6], [x0 + 11, b + 3, z0 + 6],
    ...t.levers.filter((_, i) => t.code[i]).map(([lx, ly, lz]) => [lx, ly + 2, lz + 1])];
}
function relightTemple(t) {
  if (!t) return;
  for (const [x, y, z] of templeLamps(t)) if (world.get(x, y, z) === BK.SEA_BRICK) world.setBlock(x, y, z, SEA_LANTERN);
}
function bellTone(gain = 1, pitch = 1) {
  if (!sound.ready || gain <= 0.01) return;
  sound.tone(196 * pitch, 2.6, 0.35 * gain, 'sine'); sound.tone(392 * pitch * 1.01, 1.6, 0.12 * gain, 'triangle'); sound.tone(587 * pitch, 0.9, 0.06 * gain, 'sine');
}

// waking
function wakeBellwarden(t) {
  const k = wardenKey('bellwarden', t), x0 = t.x - 7, z0 = t.z - 7, b = t.y;
  relightTemple(t);
  const m = mobs.spawn('bellwarden', x0 + 7.5, b + 1.4, z0 + 5.5);
  if (!m) return null;
  Object.assign(m, { site: k, hangY: b + 1.4, home: { x: x0 + 7.5, z: z0 + 5.5 }, temple: t, toll: 3, darkIn: 0, lit: 0 });
  riseLevel(m, wardens[k]?.level ?? 0, WARDENS.bellwarden.name);
  m.angry = 1e6;
  for (const [vx, vz] of [[5, 6], [9, 6], [7, 4]]) if (world.get(x0 + vx, b, z0 + vz) === BK.SEA_BRICK) world.setBlock(x0 + vx, b, z0 + vz, BK.BUBBLE_VENT);
  sound.boom(0.5); bellTone(1, 0.8);
  toast(T`The great bell stirs on its chains: ${m.bossName ?? T`the Bellwarden`} wakes! Breathe at the bubbling vents in the floor.`, 4500);
  return m;
}
function wakeSquall(il) {
  const k = wardenKey('squall', il);
  const m = mobs.spawn('squall', il.x + 0.5, il.top + 8, il.z + 0.5);
  if (!m) return null;
  Object.assign(m, { site: k, isle: { x: il.x + 0.5, z: il.z + 0.5, top: il.top }, throwT: 3, lit: 0, split: false });
  riseLevel(m, wardens[k]?.level ?? 0, WARDENS.squall.name);
  m.angry = 1e6;
  sound.thunder(0.8, true);
  toast(T`The storm gathers itself over the island: ${m.bossName ?? T`the Squall`} comes for what was taken! Strike its core while it's lit, just after it throws.`, 5000);
  return m;
}
function checkWardens() {
  if (dead || settings.difficulty === 'peaceful') return;
  const g = world.generator, p = player.pos, pcx = Math.floor(p.x / CHUNK), pcz = Math.floor(p.z / CHUNK);
  for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
    const t = g.templeAt?.(pcx + dx, pcz + dz);
    if (!t || !world.chunkAt(t.x, t.z) || world.get(...t.gate[0]) === VAULT_GATE) continue;
    const x0 = t.x - 7, z0 = t.z - 7, b = t.y;
    if (p.x < x0 + 4 || p.x >= x0 + 11 || p.z < z0 + 4 || p.z >= z0 + 11 || p.y < b + 0.5 || p.y >= b + 6) continue;
    if (!wardenDue(wardenKey('bellwarden', t)) || guardianNear('bellwarden', t.x, t.z, 24) || !ownsSpot(t.x, t.z, b)) continue;
    wakeBellwarden(t);
  }
  if (!(weather.raining && weather.storm)) return;
  for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) {
    const il = g.islandAt?.(pcx + dx, pcz + dz);
    if (!il || !world.chunkAt(il.x, il.z) || world.get(...il.chest) === LOOT_CHEST || Math.hypot(p.x - il.x, p.z - il.z) > 40) continue;
    if (!wardenDue(wardenKey('squall', il)) || guardianNear('squall', il.x, il.z, 80) || !ownsSpot(il.x, il.z, il.top)) continue;
    wakeSquall(il);
  }
}

// the fights, in the game that runs each
function tickBellwarden(m, dt) {
  if (!anyoneNear(m.home.x, m.hangY, m.home.z, 40)) { relightTemple(m.temple); m.dying = 0.01; return; }
  m.angry = 1e6;
  m.pos.set(m.home.x + Math.sin(performance.now() / 900) * 0.12, m.hangY, m.home.z); // (it hangs, and sways a little)
  const frac = m.hp / (m.hpMax ?? m.spec.hp);
  m.lit = Math.max(0, (m.lit ?? 0) - dt);
  if ((m.toll -= dt) <= 0) { m.toll = (frac < 0.5 ? 3.2 : 4.5) / Math.min(1.5, 1 + 0.06 * (m.level ?? 0)); m.lit = 0.6; }
  if (frac < 0.5 && (m.darkIn -= dt) <= 0) {
    m.darkIn = 1.6;
    const lamp = templeLamps(m.temple).find(([x, y, z]) => world.get(x, y, z) === SEA_LANTERN);
    if (lamp) { world.setBlock(...lamp, BK.SEA_BRICK); if (!m.darkened) { m.darkened = true; toast(T`The Bellwarden drinks the light: the temple's lanterns go dark, one by one`, 2500); } }
  }
}
function tickSquall(m, dt) {
  const I = m.isle;
  if (!(weather.raining && weather.storm) || !anyoneNear(I.x, I.top, I.z, 64)) {
    m.dying = 0.01;
    for (const s of mobs.mobs) if (s.kind === 'squallet' && !s.dying && !s.puppet) s.dying = 0.4;
    if (Math.hypot(player.pos.x - I.x, player.pos.z - I.z) < 64) toast(T`The Squall blows itself out. It will come back with the next storm.`, 3000);
    return;
  }
  m.angry = 1e6;
  m.hangY = Math.max(I.top + 3, player.pos.y + 3.5);
  if (Math.hypot(m.pos.x - I.x, m.pos.z - I.z) > 30) m.pos.set(I.x, I.top + 8, I.z); // (kept to its island)
  const frac = m.hp / (m.hpMax ?? m.spec.hp);
  m.lit = Math.max(0, (m.lit ?? 0) - dt);
  if ((m.throwT -= dt) <= 0) { m.throwT = frac < 1 / 3 ? 3.5 : frac < 2 / 3 ? 4.2 : 5; m.lit = 2.5; }
  if (!m.split && frac < 1 / 3) {
    m.split = true;
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2, s = mobs.spawn('squallet', m.pos.x + Math.cos(a) * 2, m.pos.y, m.pos.z + Math.sin(a) * 2);
      if (s) { s.angry = 1e6; riseLevel(s, m.level ?? 0, T`Little Squall`); }
    }
    sound.poof();
    toast(T`The Squall tears itself apart: little squalls spin off it!`, 2500);
  }
}
// what each game feels of a guardian near it (its own, or a puppet of another's)
function feelBellwarden(m, dt) {
  const tolled = m.lit > 0, dx = player.pos.x - m.pos.x, dz = player.pos.z - m.pos.z, d = Math.hypot(dx, dz) || 1;
  if (tolled && !m.wasToll) { // a toll: a ring of pressure
    bellTone(Math.max(0.15, 1 - d / 60), 0.8);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; smoke.puff(m.pos.x + Math.cos(a) * 2, m.pos.y + 0.3, m.pos.z + Math.sin(a) * 2, { grey: 0.95, size: 0.35, life: 1, rise: 0.2, spread: 0.6 }); }
    if (!dead && d < 9 && Math.abs(player.pos.y - m.pos.y) < 6) {
      const k = 10 * (1 - d / 12);
      player.kx = (dx / d) * k; player.kz = (dz / d) * k;
      air = Math.max(0, air - 3);
      damage(Math.round(2 * (m.dmgMul ?? 1)), m.spec.cause);
      renderAir();
    }
  }
  m.wasToll = tolled;
  // its chains sweep the floor
  m.sweepT = (m.sweepT ?? 4) - dt;
  if (m.sweepT <= 0) {
    m.sweepT = 6; m.sweeping = 0.8;
    sound.swish();
    if (!dead && d < 4.5 && player.pos.y < m.pos.y + 0.8 && Math.abs(player.pos.y - m.pos.y) < 3) { damage(Math.round(3 * (m.dmgMul ?? 1)), m.spec.cause); player.kx = (dx / d) * 6; player.kz = (dz / d) * 6; }
  }
  if (m.sweeping > 0) { m.sweeping -= dt; if (m.parts?.torso) m.parts.torso.rotation.y += dt * 8; }
}
function feelSquall(m, dt) {
  const lit = m.lit > 0;
  if (m.parts?.core) { m.parts.core.visible = lit; m.parts.coreDark.visible = !lit; }
  const dx = player.pos.x - m.pos.x, dz = player.pos.z - m.pos.z, d = Math.hypot(dx, dz) || 1;
  if (lit && !m.wasLit && !dead && d < 40) { // it throws lightning: at you, if you're in metal
    const metal = wearingMetal(), r = metal ? 0 : 3 + Math.random() * 3, a = Math.random() * Math.PI * 2;
    lightning(Math.floor(player.pos.x + Math.cos(a) * r), Math.floor(player.pos.z + Math.sin(a) * r));
    if (metal && !m.warnedMetal) { m.warnedMetal = true; toast(T`The Squall's lightning finds your metal armour!`, 2500); }
  }
  m.wasLit = lit;
  // its gusts push you toward the island's edge
  m.gustT = (m.gustT ?? 5) - dt;
  if (m.gustT <= 0) {
    m.gustT = 7;
    const I = m.isle ?? (m.isleAt ??= wardenSite('squall', m.pos.x, m.pos.z));
    if (I && !dead && d < 24) {
      const gx = player.pos.x - I.x, gz = player.pos.z - I.z, gd = Math.hypot(gx, gz) || 1;
      player.kx = (gx / gd) * 11; player.kz = (gz / gd) * 11;
      sound.whoosh?.() ?? sound.swish();
      toast(T`A gust shoves you toward the edge!`, 1200);
    }
  }
}
// bubble vents: breath for anyone over one in the water
function ventUnder() {
  const x = Math.floor(player.pos.x), z = Math.floor(player.pos.z), y = Math.floor(player.pos.y);
  for (let dy = 0; dy <= 4; dy++) if (world.get(x, y - dy, z) === BK.BUBBLE_VENT) return true;
  return false;
}
let wardenTimer = 0;
function tickWardens(dt) {
  if (!worldReady) return;
  for (const m of mobs.mobs) {
    if (m.dying) continue;
    if (m.kind === 'bellwarden') { if (!m.puppet && m.home) tickBellwarden(m, dt); if (!m.dying) feelBellwarden(m, dt); }
    else if (m.kind === 'squall') { if (!m.puppet && m.isle) tickSquall(m, dt); if (!m.dying) feelSquall(m, dt); }
  }
  if (player.eyeInWater && ventUnder()) { air = Math.min(MAX_AIR, air + dt * 6); renderAir(); }
  if ((wardenTimer -= dt) > 0) return;
  wardenTimer = 1;
  checkWardens();
}

// the win
function winWarden(m) {
  const lv = m.level ?? 0;
  if (mpOn()) net.send({ t: 'warden', kind: m.kind, x: Math.round(m.pos.x), z: Math.round(m.pos.z), lv });
  wardenWon(m.kind, m.pos.x, m.pos.z, lv, true);
}
function netWarden(m) {
  if (activeSlot !== MP_SLOT || !worldReady || !WARDENS[m.kind] || !Number.isFinite(m.x) || !Number.isFinite(m.z)) return;
  for (const k of mobs.mobs) if ((k.kind === m.kind || (m.kind === 'squall' && k.kind === 'squallet')) && !k.dying && Math.hypot(k.pos.x - m.x, k.pos.z - m.z) < 80) k.dying = 0.4;
  const near = !dead && Math.hypot(player.pos.x - m.x, player.pos.z - m.z) < 64;
  if (near) toast(T`${m.name ?? T`A friend`} strikes the last blow!`, 2500);
  wardenWon(m.kind, m.x, m.z, Math.min(8, Math.max(0, m.lv | 0)), false, !near);
}
function wardenWon(kind, x, z, level, mine, away = false) {
  const info = WARDENS[kind], s = wardenSite(kind, x, z);
  if (kind === 'squall') for (const k of mobs.mobs) if (k.kind === 'squallet' && !k.dying && !k.puppet && Math.hypot(k.pos.x - x, k.pos.z - z) < 80) k.dying = 0.4;
  if (s) {
    const k = wardenKey(kind, s);
    wardens[k] = { level: Math.min(8, Math.max(wardens[k]?.level ?? 0, level) + 1), won: day };
    if (kind === 'bellwarden') relightTemple(s);
    if (!places.some((p) => p.kind === info.place && p.x === s.x && p.z === s.z)) places.push({ kind: info.place, x: s.x, z: s.z, name: PLACE_NAMES[info.place] });
  }
  if (away) { saveGame(); return; } // (beaten by others, far off: only its year starts)
  giveDrops([[COIN, 60 + 20 * level], ...risenSpoils(level), ...(mine ? [] : info.drops)]);
  achieve(info.ach);
  sound.levelUp?.() ?? sound.ding(1);
  if (kind === 'bellwarden') bellTone(1, 1.2);
  toast(kind === 'bellwarden' ? T`The Bellwarden falls silent, and the temple's lanterns come back on. It will wake again a year from now, stronger.`
    : T`The Squall comes apart in a last thunderclap, and the storm eases. It will come again a year from now, stronger.`, 5000);
  saveGame();
}
function loadWardens(save) {
  wardens = {};
  for (const [k, r] of Object.entries(save?.wardens ?? {})) {
    if (/^(bellwarden|squall):-?\d+,-?\d+$/.test(k) && r && Number.isFinite(r.won)) wardens[k] = { level: Math.min(8, Math.max(0, r.level | 0)), won: r.won };
  }
  charmDay = Number.isFinite(save?.charmDay) ? save.charmDay : -1;
}

// the tidal hammer: twice as hard on a creature in water, and a shockwave through the water round it
function tidalHit(m, dmg) {
  if (!ITEMS[inventory.heldId()]?.tidal || !m.inWater) return dmg;
  for (const o of mobs.mobs) {
    if (o === m || o.dying || !o.spec.hostile || !o.inWater || o.pos.distanceTo(m.pos) > 3) continue;
    giveDrops(mobs.hurt(o, dmg * 0.5, player.pos));
  }
  smoke.puff(m.pos.x, m.pos.y + 0.5, m.pos.z, { grey: 0.95, size: 0.8, life: 0.8, rise: 0.4, spread: 1.2 });
  return dmg * 2;
}
// lightning charges stormglass within 4 of where it strikes
function chargeStormglass(x, y, z) {
  for (let dy = -4; dy <= 4; dy++) for (let dz = -4; dz <= 4; dz++) for (let dx = -4; dx <= 4; dx++) {
    if (world.get(x + dx, y + dy, z + dz) === BK.STORMGLASS && ownsSpot(x + dx, z + dz, y + dy)) world.setBlock(x + dx, y + dy, z + dz, BK.STORMGLASS + 1);
  }
}
// a bronze bell: rung by hand or by a signal, everyone hears it, and which way it is
function ringBronzeBell(x, y, z, fromNet = false, by = null) {
  const dx = x + 0.5 - player.pos.x, dz = z + 0.5 - player.pos.z, d = Math.hypot(dx, dz);
  bellTone(Math.max(0.25, 1 - d / 400));
  if (d > 6) addChat(null, T`${by ? T`${by}'s bell` : T`A bell`} rings, ${Math.round(d)} blocks to the ${pointName(dx, dz)}`);
  if (!fromNet && mpOn()) net.send({ t: 'bell', x, y, z });
}
machines.onBell = (x, y, z) => ringBronzeBell(x, y, z);
function netBell(m) {
  if (activeSlot !== MP_SLOT || !worldReady || ![m.x, m.y, m.z].every(Number.isFinite)) return;
  ringBronzeBell(m.x, m.y, m.z, true, m.name);
}
// a weather charm: calls up the rain, or clears it, once a day
function useWeatherCharm() {
  if (charmDay === day) { toast(T`The charm is spent for today. It wakes again tomorrow.`, 2500); return; }
  charmDay = day;
  const rain = !weather.raining;
  sound.ding(0.6);
  toast(rain ? T`You turn the charm: the clouds gather, and it starts to rain` : T`You turn the charm: the clouds break up, and the rain stops`, 3000);
  if (mpOn() && !net.isHost) { net.send({ t: 'charm', v: rain ? 'rain' : 'clear' }); return; }
  if (rain) weather.set(true); else weather.set(false);
  if (mpOn()) sendClock('admin');
}
window.minicraft.wardens = { // (F6) for tests
  get wardens() { return wardens; }, set wardens(v) { loadWardens({ wardens: v }); }, get charmDay() { return charmDay; }, set charmDay(v) { charmDay = v; },
  wardenSite, templeLamps, wakeBellwarden, wakeSquall, checkWardens, tickWardens, winWarden, wardenWon, netWarden, ventUnder, wearingMetal, useWeatherCharm, ringBronzeBell, chargeStormglass, tidalHit,
  get air() { return air; }, set air(v) { air = v; },
};

// ---------- (F7) clothes ----------
// Four slots beside the armour (hat, coat, legs, feet), only for looks: they're drawn over whatever armour you wear,
// and that still counts. A banner in the coat slot is worn as a cape. Others see them (they travel with your look),
// and so do photo mode, third person and armour stands. Made at a loom (tapped without a banner), recoloured there or
// with a loaded paint roller; the village workers sell their own.
const LOOM_CLOTHES = { clothes: true }; // (what the loom holds while it's making clothes)
let loomCloth = null; // (the piece of clothing you came to the loom holding, to recolour)
const fitsCloth = (s, k) => !s || clothSlot(s.id) === k || (k === 1 && s.id === BANNER);
const cleanDye = (d) => (Number.isInteger(d) && d >= 0 && d < COLORS.length ? d : undefined);
function clothStack(id, dye, pat) {
  if (id === BANNER) { const p = cleanPat(pat); return { id, count: 1, ...(p && p !== '0' ? { pat: p } : {}) }; }
  if (!isClothes(id)) return null;
  const d = cleanDye(dye);
  return { id, count: 1, ...(d !== undefined ? { dye: d } : {}) };
}
function loadClothes(list) {
  for (let k = 0; k < 4; k++) {
    const s = list?.[k];
    clothes[k] = s && fitsCloth(s, k) ? clothStack(s.id, s.dye, s.pat) : null;
  }
  refreshLook();
}
// your look with what you're wearing, for your own figure and everyone else's game
function lookNow() { return { ...settings.look, ...lookClothes(clothes, BANNER) }; }
function refreshLook() {
  const look = lookNow();
  avatar.setLook(look); viewmodel.setLook(look);
  if (net.live) net.send({ t: 'look', look });
}
// an armour stand's entry for a clothes slot ([id, dye] or [BANNER, design]) as a stack
const standCloth = (g, k) => (Array.isArray(g) && (clothSlot(g[0]) === k || (k === 1 && g[0] === BANNER)) ? clothStack(g[0], g[1], g[1]) : null);
// between the backpack and a clothes slot (i and j are panel slots, one of them a clothes slot)
function swapClothes(i, j) {
  const [k, s] = i >= CLOTHES_SLOT ? [i - CLOTHES_SLOT, j] : [j - CLOTHES_SLOT, i];
  if (s >= ARMOUR_SLOT) return; // (not between two worn slots)
  const item = inventory.slots[s];
  if (!fitsCloth(item, k)) { toast(k === 1 ? T`Only a coat (or a banner, as a cape) goes there` : T`Only ${['a hat', '', 'trousers or a skirt', 'boots or shoes'][k]} go${k ? '' : 'es'} there`, 1800); return; }
  inventory.slots[s] = clothes[k];
  clothes[k] = item ? { ...item, count: 1 } : null;
  sound.pop();
  inventory.onChange();
  refreshLook();
}
// tap holding a piece of clothing to put it on
function wearHeldClothes() {
  const held = inventory.held(), k = clothSlot(held.id);
  inventory.slots[inventory.selected] = clothes[k];
  clothes[k] = { ...held, count: 1 };
  inventory.onChange();
  sound.pop();
  refreshLook();
  toast(T`Wearing ${itemName(held.id).toLowerCase()}${Number.isInteger(held.dye) ? ` (${COLOUR_NAMES[held.dye].toLowerCase()})` : ''}`, 1500);
}
// a dyed piece's icon
function clothIcon(id, dye) {
  const cache = (clothIcon.cache ??= new Map()), key = id * 16 + dye;
  let url = cache.get(key);
  if (!url) {
    const small = document.createElement('canvas'); small.width = small.height = 16;
    paintCloth(small.getContext('2d'), id, dye);
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(small, 0, 0, 64, 64);
    url = c.toDataURL();
    cache.set(key, url);
  }
  return url;
}
// a loaded roller dropped on a piece of clothing in the inventory dyes it the roller's colour (a coat of paint)
function rollerClothes(roller, piece) {
  const { c, coats } = rollerLoad(roller);
  if (!(roller.paint > 0) || coats <= 0) { toast(T`Load the roller with a dye first`, 1500); return true; }
  if (piece.dye === c) { toast(T`It's ${COLOUR_NAMES[c].toLowerCase()} already`, 1200); return true; }
  piece.dye = c;
  if (coats > 1) roller.paint = c * 1000 + coats - 1; else delete roller.paint;
  sound.place('wool');
  toast(`${itemName(piece.id)}: ${COLOUR_NAMES[c].toLowerCase()}`, 1400);
  inventory.onChange();
  return true;
}
// The loom, tapped without a banner: make clothes (wool, or flowers for a crown, and a dye unless it's white), or
// recolour the piece you're holding (a dye).
const FLOWER_IDS = BK.FLOWERS.map((f) => f.id);
const flowerCount = () => FLOWER_IDS.reduce((n, id) => n + inventory.count(id), 0);
function clothCost(st) {
  return st.flowers ? `${st.flowers} flowers` : `${st.wool} wool`;
}
function canMakeCloth(st, c) {
  if (creative) return true;
  if (st.flowers ? flowerCount() < st.flowers : inventory.count(WOOL) < st.wool) return false;
  return c === 0 || inventory.count(DYE + c) > 0;
}
function openClothesLoom(held) {
  loomStack = LOOM_CLOTHES;
  loomCloth = held && isClothes(held.id) ? held : null;
  if (loomCloth && Number.isInteger(loomCloth.dye)) loomColour = loomCloth.dye;
  paused = true; controls.reset(); document.exitPointerLock?.();
  $('loom').classList.remove('hidden');
  $('loom-banner').classList.add('hidden'); $('loom-clothes').classList.remove('hidden');
  renderClothesLoom();
}
function makeCloth(i) {
  const st = CLOTH_STYLES[i], c = loomColour;
  if (!canMakeCloth(st, c)) { toast(T`You need ${clothCost(st)}${c ? T` and ${COLOUR_NAMES[c].toLowerCase()} dye` : ''}`, 1800); return; }
  if (!creative) {
    if (st.flowers) { let n = st.flowers; for (const id of FLOWER_IDS) { const k = Math.min(n, inventory.count(id)); if (k) { inventory.remove(id, k); n -= k; } } }
    else inventory.remove(WOOL, st.wool);
    if (c) inventory.remove(DYE + c, 1);
  }
  if (inventory.addItem({ id: CLOTHES + i, count: 1, dye: c }) > 0) toast(T`Inventory full: dropped at your feet`);
  else toast(T`Made ${COLOUR_NAMES[c].toLowerCase()} ${st.name.toLowerCase()}`, 1400);
  sound.place('wool');
  achieve('tailor');
  renderClothesLoom();
}
function recolourCloth() {
  const s = loomCloth, c = loomColour;
  if (!s || inventory.slots.indexOf(s) < 0) { loomCloth = null; renderClothesLoom(); return; }
  if (s.dye === c) return;
  if (!creative && !inventory.count(DYE + c)) { toast(T`You need ${COLOUR_NAMES[c].toLowerCase()} dye for that`, 1800); return; }
  if (!creative) inventory.remove(DYE + c, 1);
  s.dye = c;
  sound.place('wool');
  inventory.onChange();
  renderClothesLoom();
}
function renderClothesLoom() {
  const sw = $('loom-cl-colours');
  sw.textContent = '';
  COLORS.forEach((c, i) => {
    const b = document.createElement('button');
    const has = creative || !i || inventory.count(DYE + i) > 0;
    b.className = 'loom-swatch' + (i === loomColour ? ' on' : '') + (has ? '' : ' none');
    b.style.background = `rgb(${c.rgb.join(',')})`;
    b.title = b.ariaLabel = `${c.name}${has ? '' : T` (no dye)`}`;
    b.addEventListener('click', () => { loomColour = i; renderClothesLoom(); });
    sw.append(b);
  });
  const held = $('loom-cl-held');
  held.textContent = '';
  if (loomCloth && inventory.slots.indexOf(loomCloth) >= 0) {
    const b = document.createElement('button');
    b.className = 'btn small loom-copy';
    const img = document.createElement('img'); img.src = clothIcon(loomCloth.id, loomColour); img.alt = '';
    b.append(img, document.createTextNode(T` Dye your ${itemName(loomCloth.id).toLowerCase()} ${COLOUR_NAMES[loomColour].toLowerCase()} (a dye)`));
    b.disabled = loomCloth.dye === loomColour;
    b.addEventListener('click', recolourCloth);
    held.append(b);
  }
  const box = $('loom-cl-styles');
  box.textContent = '';
  CLOTH_STYLES.forEach((st, i) => {
    if (st.job) return; // (the workers' own clothes are bought from them)
    const b = document.createElement('button');
    b.className = 'loom-cloth' + (canMakeCloth(st, loomColour) ? '' : ' none');
    b.title = b.ariaLabel = `${st.name}: ${clothCost(st)}`;
    const img = document.createElement('img'); img.src = clothIcon(CLOTHES + i, loomColour); img.alt = '';
    b.append(img);
    b.addEventListener('click', () => makeCloth(i));
    box.append(b);
  });
  const have = creative ? 'creative: nothing needed' : `you have ${inventory.count(WOOL)} wool, ${flowerCount()} flowers, ${loomColour ? `${inventory.count(DYE + loomColour)} ${COLOUR_NAMES[loomColour].toLowerCase()} dye` : 'white needs no dye'}`;
  $('loom-cl-cost').textContent = `(${have})`;
}
Object.assign(window.minicraft, { clothes, lookNow, refreshLook, swapClothes, makeCloth, CLOTHES_SLOT, openClothesLoom, standGear, useStand, standDrops, renderInventory, applySaver, battery, saving, uiZoom, renderer, openMenu: () => $('btn-menu').click(), toast, LANGS });
