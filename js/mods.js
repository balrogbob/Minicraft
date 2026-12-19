// (E8) Mods: small scripts that add blocks, items and recipes, and react to what happens in the game.
//
// A mod is a JavaScript module whose default export is a function given `mc`, the mod API (or an object
// { name, version, setup(mc) }). Mods are added in the menu (Menu → Mods), from a web address or a file, and kept
// in this browser. They're loaded here, before the game starts, so their blocks and items are part of the world
// from the beginning. See the README ("Making mods") for the whole API, and mods/example-mod.js for an example.
import { BLOCKS, ITEMS, RECIPES, itemName, defineBlock } from './blocks.js';
import { setTilePainter, setItemPainter, MOD_TILE_FIRST } from './textures.js';
import { t, tr, addStrings } from './i18n.js';

export const MOD_ID_FIRST = 3800, MOD_ID_LAST = 3999; // the ids mods' blocks and items get
const TILE_LAST = 1023;
const LIST_KEY = 'minicraft-mods', IDS_KEY = 'minicraft-mod-ids';
const EVENTS = ['tick', 'morning', 'worldLoaded', 'blockPlaced', 'blockBroken', 'useItem'];

const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* (no storage) */ } },
};

// The mods you've added: [{ id, name, url?, src?, on }]
export function modList() { const l = store.get(LIST_KEY, []); return Array.isArray(l) ? l.filter((m) => m && typeof m.id === 'string') : []; }
export function saveModList(l) { store.set(LIST_KEY, l); }

// What's been loaded this time: [{ id, name, version, ok, error, blocks, items, recipes, commands }]
export const loaded = [];
const handlers = Object.fromEntries(EVENTS.map((e) => [e, []]));
export const commands = new Map(); // "/name" -> { fn, help, mod }
let game = null; // filled in by the game once it's running (see bindGame)

// Ids: each mod thing's key ("mymod:glow_stone") keeps its id in this browser for good, so saved worlds still
// know it. A mod can ask for a particular id (3800..3999) to keep it the same on everyone's game.
const ids = store.get(IDS_KEY, {});
function idFor(key, kind, name, want) {
  if (ids[key] && ids[key].kind === kind) return ids[key].id;
  const taken = new Set(Object.values(ids).map((e) => e.id));
  let id = Number.isInteger(want) && want >= MOD_ID_FIRST && want <= MOD_ID_LAST && !taken.has(want) ? want : 0;
  for (let i = MOD_ID_FIRST; !id && i <= MOD_ID_LAST; i++) if (!taken.has(i)) id = i;
  if (!id) throw new Error('no ids left for mod blocks and items');
  ids[key] = { id, kind, name };
  store.set(IDS_KEY, ids);
  return id;
}

// (F3) For blueprints: a mod block's key and its mod's name, and the block a key is here (0 if its mod isn't loaded).
export function modBlockOf(id) {
  if (!(id >= MOD_ID_FIRST && id <= MOD_ID_LAST)) return null;
  for (const [key, e] of Object.entries(ids)) {
    if (e.id !== id || e.kind !== 'block') continue;
    const mod = loaded.find((m) => m.id === BLOCKS[id]?.mod);
    return [key, mod?.name ?? key.split(':')[0]];
  }
  return null;
}
export function modBlockId(key) {
  const e = ids[key];
  return e && e.kind === 'block' && BLOCKS[e.id] && !BLOCKS[e.id].placeholder ? e.id : 0;
}

// Anything can be named by its id, its mod key, or its name ("Stick", "Cobblestone").
let names = null;
export function thing(x) {
  if (Number.isInteger(x)) return x;
  if (typeof x !== 'string') return 0;
  if (ids[x]) return ids[x].id;
  if (!names) {
    names = new Map();
    // (by the English name, so a mod works in every language; F8)
    for (const b of BLOCKS) if (b && !b.variantOf && !b.liquid && b.name) names.set((b.nameEn ?? b.name).toLowerCase(), b.id);
    for (const [id, it] of Object.entries(ITEMS)) { const n = (it?.nameEn ?? it?.name)?.toLowerCase(); if (n && !names.has(n)) names.set(n, +id); }
  }
  return names.get(x.trim().toLowerCase()) ?? 0;
}

// ---- textures: a colour (with a little grain), or 16 rows of letters with a palette, or a paint function
const rgb = (c) => {
  if (Array.isArray(c)) return c.map((v) => Math.max(0, Math.min(255, +v || 0)));
  const m = /^#?([0-9a-f]{6})$/i.exec(String(c ?? ''));
  return m ? [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16)) : [200, 0, 200];
};
function pixelsOf(spec) {
  // -> 16 x 16 of [r, g, b] or null (clear)
  if (spec == null) spec = { color: '#cc33cc' };
  if (typeof spec === 'string' || Array.isArray(spec)) spec = { color: spec };
  if (Array.isArray(spec.pixels)) {
    const pal = Object.fromEntries(Object.entries(spec.palette ?? {}).map(([k, v]) => [k, rgb(v)]));
    return Array.from({ length: 16 }, (_, y) => Array.from({ length: 16 }, (_, x) => {
      const ch = String(spec.pixels[y] ?? '')[x] ?? '.';
      return ch === '.' || ch === ' ' ? null : pal[ch] ?? null;
    }));
  }
  return null;
}
let nextTile = MOD_TILE_FIRST;
function tileFor(spec) {
  if (nextTile > TILE_LAST) throw new Error('no room left in the texture atlas');
  const tile = nextTile++;
  if (spec && typeof spec === 'object' && typeof spec.paint === 'function') { setTilePainter(tile, (t) => spec.paint(t)); return tile; }
  const px = pixelsOf(spec);
  const base = rgb(spec?.color ?? spec);
  const grain = spec?.grain ?? 0.15;
  setTilePainter(tile, (t) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (px) { const c = px[y][x]; if (c) t.set(x, y, c); else t.set(x, y, [0, 0, 0], 0); } else t.set(x, y, t.vary(base, grain));
    }
  });
  return tile;
}
function iconFor(id, spec) {
  if (spec && typeof spec === 'object' && typeof spec.paint === 'function') { setItemPainter(id, (ctx) => spec.paint(ctx)); return; }
  const px = pixelsOf(spec), base = rgb(spec?.color ?? spec);
  setItemPainter(id, (ctx) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const c = px ? px[y][x] : (x > 3 && x < 12 && y > 3 && y < 12 ? base : null); // (just a colour: a plain square)
      if (!c) continue;
      ctx.fillStyle = `rgb(${c[0]},${c[1]},${c[2]})`;
      ctx.fillRect(x, y, 1, 1);
    }
  });
}

const SHAPES = ['cube', 'cross'];
const SOUNDS = ['stone', 'wood', 'grass', 'sand', 'gravel', 'glass', 'wool', 'leaves', 'metal', 'snow'];
const clean = (s, n = 40) => String(s ?? '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n);

// ---- the API a mod is given
function makeApi(mod) {
  const key = (k) => { const s = clean(k, 60).toLowerCase().replace(/[^a-z0-9_:.-]/g, '_'); return s.includes(':') ? s : `${mod.id}:${s}`; };
  const mc = {
    version: 1,
    // Blocks: mc.addBlock('glow_stone', { name: 'Glow Stone', texture: '#ffe080', light: 12, hardness: 1.5, tool: 'pick' })
    addBlock(k, o = {}) {
      const kk = key(k), name = clean(o.name ?? k) || kk;
      const id = idFor(kk, 'block', name, o.id);
      const side = tileFor(o.side ?? o.texture ?? o.color);
      const top = o.top != null ? tileFor(o.top) : side, bottom = o.bottom != null ? tileFor(o.bottom) : top;
      const shape = SHAPES.includes(o.shape) ? o.shape : 'cube';
      const drop = o.drop === null || o.drop === false ? 0 : o.drop != null ? () => { const d = thing(o.drop); return d ? [[d, Math.max(1, o.dropCount | 0 || 1)]] : []; } : id;
      defineBlock(id, {
        name, top, side, bottom, shape,
        hardness: Number.isFinite(o.hardness) ? Math.max(0, o.hardness) : 1,
        tool: ['pick', 'axe', 'shovel'].includes(o.tool) ? o.tool : null,
        light: Math.max(0, Math.min(15, o.light | 0)),
        sound: SOUNDS.includes(o.sound) ? o.sound : shape === 'cross' ? 'leaves' : 'stone',
        transparent: shape === 'cross' || !!o.transparent,
        solid: shape === 'cross' ? false : o.solid !== false,
        drop,
      });
      BLOCKS[id].mod = mod.id;
      BLOCKS[id].nameEn = name; BLOCKS[id].name = tr(name); // (F8: in the player's language, if the mod gave its strings)
      if (typeof o.onTap === 'function') BLOCKS[id].modTap = o.onTap;
      mod.blocks.push(id); names = null;
      return id;
    },
    // Items: mc.addItem('magic_wand', { name: 'Magic Wand', icon: { pixels: [...], palette: {...} }, stack: 1, onUse(ctx) {...} })
    addItem(k, o = {}) {
      const kk = key(k), name = clean(o.name ?? k) || kk;
      const id = idFor(kk, 'item', name, o.id);
      ITEMS[id] = { name: tr(name), nameEn: name, mod: mod.id };
      if (Number.isFinite(o.food) && o.food > 0) ITEMS[id].food = Math.min(20, o.food);
      if (Number.isInteger(o.stack) && o.stack >= 1) ITEMS[id].stack = Math.min(64, o.stack);
      if (o.about) ITEMS[id].about = tr(clean(o.about, 200));
      if (typeof o.onUse === 'function') ITEMS[id].modUse = o.onUse;
      iconFor(id, o.icon ?? o.texture ?? o.color);
      mod.items.push(id); names = null;
      return id;
    },
    // Recipes: mc.addRecipe({ make: ['Glow Stone', 4], from: [['Cobblestone', 4], ['Torch', 1]], table: true })
    addRecipe(r = {}) {
      const out = Array.isArray(r.make) ? r.make : [r.make, 1];
      const ins = (r.from ?? []).map((e) => (Array.isArray(e) ? e : [e, 1])).map(([t, n]) => [thing(t), Math.max(1, n | 0 || 1)]);
      const o = thing(out[0]);
      if (!o || !ins.length || ins.some(([t]) => !t)) throw new Error(`addRecipe: unknown thing in ${JSON.stringify(r)}`);
      RECIPES.push({ out: [o, Math.max(1, out[1] | 0 || 1)], in: ins, ...(r.table ? { table: true } : {}), mod: mod.id });
      mod.recipes++;
    },
    // Events: mc.on('tick', (dt) => ...), 'morning' (day), 'worldLoaded', 'blockPlaced' ({ x, y, z, id }),
    // 'blockBroken' ({ x, y, z, id }), 'useItem' ({ id, target }) (return true: you've dealt with it)
    on(ev, fn) {
      if (!handlers[ev]) throw new Error(`mc.on: no event "${ev}" (there are: ${EVENTS.join(', ')})`);
      if (typeof fn === 'function') handlers[ev].push({ fn, mod });
    },
    // Chat commands: mc.command('heal', (args) => { ...; return 'Healed!' }) gives you "/heal"
    command(name, fn, help = '') {
      const n = clean(name, 24).toLowerCase().replace(/[^a-z0-9_-]/g, '');
      if (n && typeof fn === 'function') { commands.set(`/${n}`, { fn, help: clean(help, 80), mod }); mod.commands.push(`/${n}`); }
    },
    // (F8) Words in other languages: mc.strings('fr', { 'Glow Stone': 'Pierre lumineuse', 'Healed {0}': 'Soigné {0}' })
    // (before adding the blocks and items they name); mc.t('Healed {0}', [n]) gives a string in the player's language.
    strings: (code, table) => addStrings(String(code), table),
    t: (key, vars) => t.fmt(String(key), vars),
    find: (name) => thing(name) || null, // the id of a block or item, by name or key
    name: (id) => itemName(id),
    toast: (text, secs = 2.5) => game?.toast(clean(text, 300), secs),
    log: (...a) => console.log(`[${mod.name}]`, ...a),
    // the player
    player: {
      get x() { return game?.player.pos.x; }, get y() { return game?.player.pos.y; }, get z() { return game?.player.pos.z; },
      get health() { return game?.health(); }, set health(v) { game?.setHealth(v); },
      get hunger() { return game?.hunger(); }, set hunger(v) { game?.setHunger(v); },
      get held() { return game?.held() ?? 0; },
      give: (t, n = 1) => game?.give(thing(t), n),
      take: (t, n = 1) => game?.take(thing(t), n),
      count: (t) => game?.count(thing(t)) ?? 0,
      teleport: (x, y, z) => game?.teleport(x, y, z),
    },
    // the world
    world: {
      get: (x, y, z) => game?.get(Math.floor(x), Math.floor(y), Math.floor(z)) ?? 0,
      set: (x, y, z, t) => game?.set(Math.floor(x), Math.floor(y), Math.floor(z), t === 0 || t === 'air' ? 0 : thing(t)),
      top: (x, z) => game?.top(Math.floor(x), Math.floor(z)) ?? null,
      spawn: (kind, x, y, z) => game?.spawn(String(kind), x, y, z),
      get day() { return game?.day() ?? 1; },
      get hour() { return game?.hour() ?? 12; },
    },
  };
  return Object.freeze(mc);
}

// ---- loading (before the game starts)
async function loadOne(entry) {
  const mod = { id: clean(entry.id, 40), name: clean(entry.name, 40) || entry.id, version: '', ok: false, error: '', blocks: [], items: [], recipes: 0, commands: [] };
  loaded.push(mod);
  if (!entry.on) { mod.error = 'switched off'; return; }
  let url = null;
  try {
    let m;
    if (entry.src) { url = URL.createObjectURL(new globalThis.Blob([entry.src], { type: 'text/javascript' })); m = await import(/* @vite-ignore */ url); }
    else m = await import(/* @vite-ignore */ new URL(entry.url, globalThis.location.href).href);
    const d = m.default ?? m;
    const setup = typeof d === 'function' ? d : d?.setup;
    if (typeof setup !== 'function') throw new Error('it has no setup function (export default function (mc) { ... })');
    if (d.name && typeof d !== 'function') mod.name = clean(d.name, 40);
    mod.version = clean(d.version ?? '', 12);
    await setup(makeApi(mod));
    mod.ok = true;
  } catch (err) {
    mod.error = clean(err?.message ?? err, 200);
    console.warn(`Mod "${mod.name}" didn't load:`, err);
  } finally {
    if (url) URL.revokeObjectURL(url);
  }
}
let missing = -1;
const missingTile = () => (missing >= 0 ? missing : (missing = tileFor({ color: '#c040c0', grain: 0.3 })));
// Things from mods that aren't here any more still need a name and a look, so the worlds they're in still load.
function placeholders() {
  for (const e of Object.values(ids)) {
    if (!e || !Number.isInteger(e.id) || e.id < MOD_ID_FIRST || e.id > MOD_ID_LAST) continue;
    if (e.kind === 'block' && !BLOCKS[e.id]) { defineBlock(e.id, { name: `${clean(e.name)} (mod missing)`, tex: missingTile(), hardness: 0.5 }); BLOCKS[e.id].placeholder = true; }
    if (e.kind === 'item' && !ITEMS[e.id]) { ITEMS[e.id] = { name: `${clean(e.name)} (mod missing)`, placeholder: true }; iconFor(e.id, '#c040c0'); }
  }
  // ...and ids this browser has never seen (a world or a player from a game with other mods) are unknown blocks
  for (let id = MOD_ID_FIRST; id <= MOD_ID_LAST; id++) {
    if (!BLOCKS[id] && !ITEMS[id]) { defineBlock(id, { name: 'Unknown mod block', tex: missingTile(), hardness: 0.5 }); BLOCKS[id].placeholder = true; }
  }
}
export async function loadMods() {
  const safe = /[?&]nomods\b/.test(globalThis.location?.search ?? ''); // (?nomods: start without any)
  if (!safe) for (const e of modList()) await loadOne(e);
  placeholders();
}

// ---- once the game is running
export function bindGame(g) { game = g; }
// Tell the mods something happened. For 'useItem', true back from any of them means it's been dealt with.
export function emit(ev, ...args) {
  let handled = false;
  for (const h of handlers[ev] ?? []) {
    try { if (h.fn(...args) === true) handled = true; } catch (err) { modError(h.mod, err); }
  }
  return handled;
}
export function modError(mod, err) {
  console.warn(`Mod "${mod?.name}":`, err);
  if (mod && !mod.warned) { mod.warned = true; game?.toast(t`The mod "${mod.name}" ran into a problem: ${clean(err?.message ?? err, 120)}`, 4); }
}
// "/heal 5": run a mod's command. Returns null when it isn't one.
export function runCommand(text) {
  const [name, ...args] = String(text).trim().split(/\s+/);
  const c = commands.get(name.toLowerCase());
  if (!c) {
    if (name === '/help' && commands.size) return [...commands].map(([n, v]) => `${n}${v.help ? ` ${v.help}` : ''}`).join(' · ');
    return null;
  }
  try { const r = c.fn(args); return r == null ? '' : clean(r, 300); } catch (err) { modError(c.mod, err); return ''; }
}
// A mod's own use of an item or a tap on its block.
export function call(mod, fn, ...args) { try { return fn(...args); } catch (err) { modError(loaded.find((m) => m.id === mod), err); return undefined; } }
export const modsActive = () => loaded.some((m) => m.ok);
