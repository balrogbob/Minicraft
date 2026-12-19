// Streaming voxel world: chunks are generated (or loaded) around the player and unloaded behind,
// with block light and sunlight flowing across chunk borders, chunk meshing and raycasting.
import * as THREE from 'three';
import {
  BLOCKS, AIR, LEAVES, LOG, isLeaves, FRUIT_SAPLING, FRUITS, fruitLeaves, saplingLeaves, GLASS, DIRT, GRASS, WATER, MAX_LIGHT, SUGAR_CANE, MAX_CANE_HEIGHT,
  PUMPKIN, isWheat, WATER_FLOW, WATER_FALL, WATER_WHEEL, isWaterId, isFlowing, waterLevel, LAVA, OBSIDIAN, COBBLE, FLOWERS, isFlower, isWetId,
  COLORS, STAINED_GLASS, STAINED_PANE,
} from './blocks.js';
import { PALM_SAPLING, PALM_FRONDS, PALM_CROWN, SAND, STONE, EXTRA_BLOCKS, plainBlock, QUIETWATER } from './blocks.js';

// Water wheels let water run through their cell (and over them); see waterAt().
const isWheel = (id) => id === WATER_WHEEL || id === WATER_WHEEL + 1;
const MOULD_SECONDS = 60; // (v33) seconds, on average, for each step of chocolate setting in a mould
const TAP_SECONDS = 90; // (v32) seconds, on average, for a tree tap to fill another level of latex
import { Generator, CHUNK, H, SEA_LEVEL, WORLD_SIZE, WORLD_CHUNKS, CHUNK_VOLUME, cellIndex, DEEP_Y, DEEP_KEY, MIN_Y, HUSH_X, HUSH_SIZE, HUSH_CX, HUSH_CHUNKS, HUSH_KEY, inHush } from './terrain.js';
import { lightBrightness, skyBrightness, shareShapes, meshJob, PW, PL, SECTIONS, SEC_ALL } from './mesher.js';
export { lightBrightness, skyBrightness };

export { CHUNK, H, SEA_LEVEL, WORLD_SIZE, WORLD_CHUNKS, DEEP_Y, DEEP_KEY, HUSH_X, HUSH_SIZE, HUSH_KEY, inHush };


export const chunkKey = (cx, cz) => cx * WORLD_CHUNKS + cz;

// Light-propagation queues hold packed global coordinates ((next Cb) y lifted by 128, so the deep layer's are
// positive too: see unpackY).
const S1 = 4 * WORLD_SIZE, S2 = S1 * S1; // ((R1) wide enough for the Hush, out past the world)
const pack = (x, y, z) => x + z * S1 + (y + 128) * S2;
const unpackY = (p) => Math.floor(p / S2) - 128;


// Sunlight level after one step into a block of type `id`. Full sunlight shining straight down
// through air or glass stays full; everything else (sideways, or down through leaves and water)
// loses one level per block. Both chunk lighting and the incremental updates use this rule.
function skyStep(level, down, id) {
  return down && level === MAX_LIGHT && !isLeaves(id) && !isWaterId(id) && !isWetId(id) ? MAX_LIGHT : level - 1;
}

// The nearest of a block's boxes (in 1/16 block) hit by a ray: { t, n: the face's normal } or null.
function rayBoxes(o, d, x, y, z, boxes, maxDist) {
  let best = null;
  const oo = [o.x, o.y, o.z], dd = [d.x, d.y, d.z];
  for (const b of boxes) {
    const min = [x + b[0] / 16, y + b[1] / 16, z + b[2] / 16], max = [x + b[3] / 16, y + b[4] / 16, z + b[5] / 16];
    let t0 = 0, t1 = maxDist, axis = -1, ok = true;
    for (let a = 0; a < 3 && ok; a++) {
      if (Math.abs(dd[a]) < 1e-9) { if (oo[a] < min[a] || oo[a] > max[a]) ok = false; continue; }
      let ta = (min[a] - oo[a]) / dd[a], tb = (max[a] - oo[a]) / dd[a];
      if (ta > tb) [ta, tb] = [tb, ta];
      if (ta > t0) { t0 = ta; axis = a; }
      t1 = Math.min(t1, tb);
      if (t0 > t1) ok = false;
    }
    if (!ok || (best && t0 >= best.t)) continue;
    const n = [0, 0, 0];
    if (axis >= 0) n[axis] = -Math.sign(dd[axis]);
    best = { t: t0, n };
  }
  return best;
}

const NEIGHBOURS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
// (F1) The sections (as bits) a change to the cell at height y (within its chunk) shows in: its own, the one next
// to it when it's on the section's edge, and any up to `up` blocks above it.
function secMask(y, up = 0) {
  const lo = Math.max(0, (y - 1) >> 4), hi = Math.min(SECTIONS - 1, (y + 1 + up) >> 4);
  let m = 0;
  for (let k = lo; k <= hi; k++) m |= 1 << k;
  return m;
}
const hasMesh = (c) => !!(c.solid || c.water);
// (F1) the attributes of a chunk mesh, and how many numbers each vertex has in each
const ATTRS = [['position', 3], ['uv', 2], ['color', 3], ['torch', 1], ['sky', 1]];
const _frustum = new THREE.Frustum(), _pv = new THREE.Matrix4();
const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const passes = (id) => id === AIR || BLOCKS[id].transparent;
// (v46) torch light shining through stained glass takes on its colour (an index into TINTS, like a glow lamp's)
const GLASS_TINT = new Map();
COLORS.forEach((c, i) => { GLASS_TINT.set(STAINED_GLASS + i, i + 1); GLASS_TINT.set(STAINED_PANE + i, i + 1); });

class Chunk {
  // y0: (next Cb) the world y of its bottom layer: 0, or DEEP_Y for a chunk of the deep layer
  constructor(cx, cz, data, y0 = 0) {
    this.cx = cx;
    this.cz = cz;
    this.y0 = y0;
    this.key = chunkKey(cx, cz) + (y0 ? DEEP_KEY : 0);
    this.data = data;
    this.light = new Uint8Array(CHUNK_VOLUME); // torch light
    this.tint = new Uint8Array(CHUNK_VOLUME); // the colour of that light (see TINTS in blocks.js)
    this.sky = new Uint8Array(CHUNK_VOLUME); // sunlight
    this.top = H - 1; // the highest layer with a block in it (worked out when it's lit)
    this.solid = null; // meshes ((F1) each holding its 16-high sections one after another: see applyMesh)
    this.water = null;
    this.dirtyMask = 0; // the sections that need meshing again (a bit each)
    this.secWant = new Array(SECTIONS).fill(0); // each section's newest mesh job
    this.secShown = new Array(SECTIONS).fill(0); // ...and the job it shows (or any begun before it was dropped)
    this.growing = new Set(); // local indices of plants that can still grow
    this.machines = new Set(); // local indices of water wheels, shafts, gears and crushers
    this.wards = new Set(); // (R5) local indices of blocks that keep the creatures of the dark off (a lit spire, a Dawnstone)
    this.hives = new Set(); // local indices of bee hives
    this.logic = new Set(); // local indices of wires and logic blocks (see logic.js)
  }
}

// Average seconds between growth steps for each kind of plant (only while its chunk is loaded).
// Average seconds for a plant to grow a step (a game day is 12 minutes): a crop ripens in about a day, a
// sapling becomes a tree in a day or so, and fruit takes most of a day to ripen.
const GROW_SECONDS = { wheat: 240, cane: 300, tree: 900, fruit: 600 };
const GROW_MAX_CHANCE = 0.5; // (no plant grows more than one step at a time, however much time has passed)
const SOIL_REST_DAYS = 6; // a season: soil left this long without the same crop has rested
// Leaves with no log within this many steps (through other leaves) decay.
const LEAF_REACH = 4;

// (v48) chunks are meshed in workers (mesh-worker.js) where the browser allows, so building a chunk's triangles
// (several milliseconds, tens on a phone) never holds up a frame. Without workers, or if they fail, meshing
// happens here as before. (?syncmesh in the address meshes here, for testing.)
const MESH_WORKERS = Math.max(1, Math.min(2, (globalThis.navigator?.hardwareConcurrency || 2) - 1));
const JOBS_PER_WORKER = 2;
class MeshPool {
  constructor(onDone, onBroken) {
    this.onDone = onDone; this.onBroken = onBroken;
    this.workers = []; this.busy = []; this.broken = null;
    try {
      for (let i = 0; i < MESH_WORKERS; i++) {
        const w = new Worker(new URL('./mesh-worker.js', import.meta.url), { type: 'module' });
        w.onmessage = (e) => { this.busy[i]--; this.onDone(e.data); };
        if (EXTRA_BLOCKS.length) w.postMessage({ blocks: EXTRA_BLOCKS.map((id) => [id, plainBlock(id)]) }); // (E8: mods' blocks)
        w.onerror = (e) => { e.preventDefault?.(); this.fail(new Error(`mesh worker: ${e.message || 'failed to start'}`)); };
        this.workers.push(w); this.busy.push(0);
      }
    } catch (err) { this.fail(err); }
  }
  fail(err) {
    if (this.broken) return;
    this.broken = err;
    this.dispose();
    this.onBroken(err);
  }
  get free() { return !this.broken && this.busy.some((b) => b < JOBS_PER_WORKER); }
  post(job, transfer) {
    let i = 0;
    for (let k = 1; k < this.busy.length; k++) if (this.busy[k] < this.busy[i]) i = k;
    this.busy[i]++;
    this.workers[i].postMessage(job, transfer);
  }
  dispose() { for (const w of this.workers) w.terminate(); this.workers = []; this.busy = []; }
}

export class World {
  // tall: (v43) the terrain profile, true for worlds made since v43 (see terrain.js)
  constructor(seed, store, tall = false) {
    this.seed = seed;
    this.tall = !!tall;
    this.generator = new Generator(seed, this.tall);
    this.store = store;
    this.chunks = new Map();
    this.deep = new Map(); // (next Cb) the deep layer's loaded chunks, by key (see DEEP_KEY)
    this.lastDeep = null;
    this.layers = { deep: false, surface: true }; // (next Cb) which layers are loaded around the player (see update)
    this.dirty = new Set(); // chunk keys needing a (re)mesh
    this.pending = new Set(); // chunk keys being loaded from storage
    this.unsaved = new Set(); // chunk keys edited since the last save
    this.flow = []; // cells to re-check for water spreading into them
    this.wheelWater = new Map(); // packed position -> water id running through a water wheel there
    this.flowTimer = 0;
    this.renderDistance = 6; // in chunks
    this.lastChunk = null;
    this.unloadTimer = 0;
    this.keepLoaded = new Set(); // "cx,cz" of chunks kept loaded however far away they are (v30: drone pads)
    this.ringCache = null;
    this.failed = new Map(); // chunk key -> time it failed to load; retried after a pause
    this.onError = null; // called with an Error if a chunk fails to generate, load or mesh
    // (v48) meshing: each job gets a number; a chunk shows the newest result that has come back. (F1) This is kept
    // per section (a chunk's secWant and secShown), as a job may mesh only some of a chunk's sections.
    this.meshSeq = 0;
    this.inFlight = new Map(); // job number -> [chunk key, its sections]
    this.pool = typeof Worker !== 'undefined' && !globalThis.location?.search.includes('syncmesh')
      ? new MeshPool((msg) => this.meshDone(msg), (err) => this.meshBroken(err)) : null;
  }

  // Report an error without letting it stop the streaming of other chunks.
  fail(key, err) {
    this.failed.set(key, performance.now());
    if (this.onError) this.onError(err);
    else console.error(err);
  }

  // ---------- block access ----------

  // The loaded chunk holding column (x, z), or null. (next Cb) With a y below 0, the deep layer's chunk there;
  // without one (or at y 0 and up), the chunk of the world above.
  chunkAt(x, z, y = 0) {
    const cx = x >> 4, cz = z >> 4;
    if (!this.inWorld(cx, cz)) return null;
    if (y < 0) {
      const ld = this.lastDeep;
      if (ld && ld.cx === cx && ld.cz === cz) return ld;
      const d = this.deep.get(chunkKey(cx, cz) + DEEP_KEY);
      if (d) this.lastDeep = d;
      return d ?? null;
    }
    const lc = this.lastChunk;
    if (lc && lc.cx === cx && lc.cz === cz) return lc;
    const c = this.chunks.get(chunkKey(cx, cz));
    if (c) this.lastChunk = c;
    return c ?? null;
  }
  // (next Cb) a loaded chunk by its key (a deep chunk's is its column's plus DEEP_KEY)
  byKey(key) { return key >= DEEP_KEY && key < HUSH_KEY ? this.deep.get(key) : this.chunks.get(key); } // ((R1) the Hush's are past them)
  // (next Cb) every loaded chunk: the world's, then the deep layer's
  *allChunks() { yield* this.chunks.values(); yield* this.deep.values(); }
  // (next Cb) the bottom of the world: 0, or DEEP_Y in a world with its deep layer
  get minY() { return MIN_Y; }

  inBounds(x, y, z) { return this.inWorld(x >> 4, z >> 4) && y >= (inHush(x) ? 0 : MIN_Y) && y < H; }

  get(x, y, z) {
    if (y < MIN_Y || y >= H) return AIR;
    const c = this.chunkAt(x, z, y);
    return c ? c.data[cellIndex(x, y, z)] : AIR;
  }

  // Used for player collision: the floor, world edges and not-yet-loaded chunks are solid.
  isSolid(x, y, z) {
    if (y < MIN_Y) return true;
    if (y >= H) return false;
    const c = this.chunkAt(x, z, y);
    if (!c) return true;
    return BLOCKS[c.data[cellIndex(x, y, z)]]?.solid ?? false;
  }

  isWater(x, y, z) { const id = this.waterAt(x, y, z); return isWaterId(id) || id === QUIETWATER; } // ((R3) quietwater swims like water)

  // The water in a cell: the block itself, except that a water wheel's cell can hold flowing water too
  // (kept in wheelWater rather than in the block data).
  waterAt(x, y, z) {
    const id = this.get(x, y, z);
    return isWheel(id) ? this.wheelWater.get(pack(x, y, z)) ?? AIR : isWetId(id) ? WATER : id; // (v44: sea plants stand in still water)
  }

  lightAt(x, y, z) {
    if (y < MIN_Y || y >= H) return 0;
    const c = this.chunkAt(x, z, y);
    return c ? c.light[cellIndex(x, y, z)] : 0;
  }

  // The colour of the torch light in a cell (an index into TINTS).
  tintAt(x, y, z) {
    if (y < MIN_Y || y >= H) return 0;
    const c = this.chunkAt(x, z, y);
    return c ? c.tint[cellIndex(x, y, z)] : 0;
  }

  // Torch light for a vertex: its brightness (0..1), plus twice its colour index (decoded by the shader).
  torchAt(x, y, z) { return lightBrightness(this.lightAt(x, y, z)) + 2 * this.tintAt(x, y, z); }

  skyAt(x, y, z) {
    if (y >= H) return MAX_LIGHT;
    if (y < MIN_Y) return 0;
    const c = this.chunkAt(x, z, y);
    return c ? c.sky[cellIndex(x, y, z)] : 0;
  }

  heightAt(x, z) {
    for (let y = H - 1; y >= 0; y--) if (this.get(x, y, z) !== AIR) return y;
    return 0;
  }

  // Player edit: records the change, updates light and marks chunks for remeshing.
  setBlock(x, y, z, id) {
    if (y < MIN_Y || y >= H) return;
    const c = this.chunkAt(x, z, y);
    if (!c) return;
    // lava and water that touch cool into obsidian
    // (v28: running water that reaches lava turns to cobblestone and leaves the lava be: break it and more
    // forms, so a block breaker there makes endless cobble)
    if (isFlowing(id) && NEIGHBOURS.some(([dx, dy, dz]) => this.get(x + dx, y + dy, z + dz) === LAVA)) id = COBBLE;
    else if (id === LAVA || isWaterId(id)) {
      for (const [dx, dy, dz] of NEIGHBOURS) {
        const n = this.get(x + dx, y + dy, z + dz);
        if (id === LAVA && isWaterId(n)) { id = OBSIDIAN; break; }
        if (id !== LAVA && n === LAVA) this.setBlock(x + dx, y + dy, z + dz, OBSIDIAN);
      }
    }
    const li = cellIndex(x, y, z), old = c.data[li];
    if (id === AIR && isWetId(old)) id = WATER; // (v44) a sea plant broken leaves its water behind
    c.data[li] = id;
    if (id !== AIR && y > c.top) c.top = y; // (see lightChunk)
    if (isWheel(old) && !isWheel(id)) this.wheelWater.delete(pack(x, y, z));
    // losing a log (or a leaf) may leave nearby leaves with nothing holding them up
    if (old === LOG && id !== LOG) this.checkLeavesAround(x, y, z, LEAF_REACH);
    else if (isLeaves(old) && !isLeaves(id)) this.checkLeavesAround(x, y, z, 1);
    this.unsaved.add(c.key);
    // (F1) a waterfall coming down onto a water wheel narrows for it, up to 24 blocks above, and a tall plant
    // sways as one, up to 8 blocks: those reach past the section next door
    const far = (b) => b === WATER_FALL || isWheel(b) || BLOCKS[b]?.shape === 'cross';
    this.markCellDirty(x, z, y, far(old) || far(id) ? 24 : 0);
    this.updateLight(x, y, z);
    // water nearby may now flow in, or drain away
    this.flow.push([x, y, z], [x + 1, y, z], [x - 1, y, z], [x, y + 1, z], [x, y - 1, z], [x, y, z + 1], [x, y, z - 1]);
    const def = BLOCKS[id];
    const isMachine = (d) => !!(d?.kinetic || d?.machine || d?.hopper || d?.sensor || d?.painting || d?.ejector || d?.farm || d?.electric || d?.spawner || d?.screen);
    if (isMachine(def)) c.machines.add(li); else c.machines.delete(li);
    if (def?.ward) c.wards.add(li); else c.wards.delete(li);
    if (isMachine(BLOCKS[old]) || isMachine(def)) this.machinesChanged = true;
    if (BLOCKS[old]?.electric || def?.electric) this.electricChanged = true;
    if (def?.hive >= 0) c.hives.add(li); else c.hives.delete(li);
    if (def?.logic) c.logic.add(li); else c.logic.delete(li);
    // this cell, and the one below (a sugar cane that's no longer, or now is, the top), may start or stop growing
    this.refreshGrowth(c, x, y, z);
    if (y > MIN_Y) this.refreshGrowth(this.chunkAt(x, z, y - 1) ?? c, x, y - 1, z);
  }

  // ---------- fences, panes and collision ----------

  // Fences and shut gates are too tall to step or jump onto.
  isTall(x, y, z) {
    const def = BLOCKS[this.get(x, y, z)];
    return def?.shape === 'fence' || def?.shape === 'wall' || (def?.gate && !def.open);
  }

  // What the player bumps into in a cell, as [x0, y0, z0, x1, y1, z1] boxes in world units (or null).
  // Unloaded chunks and the world floor are solid.
  collisionBoxes(x, y, z) {
    if (y < MIN_Y) return [[x, y, z, x + 1, y + 1, z + 1]];
    if (y >= H) return null;
    const c = this.chunkAt(x, z, y);
    if (!c) return [[x, y, z, x + 1, y + 1, z + 1]];
    const def = BLOCKS[c.data[cellIndex(x, y, z)]];
    if (!def || !def.solid) return null;
    let boxes = def.stair ? this.stairModel(x, y, z, def).map((b) => b.slice(0, 6)) : def.boxes;
    if (def.shape === 'fence' || def.shape === 'pane' || def.shape === 'wall') boxes = this.joinBoxes(def, x, y, z, def.shape === 'pane' ? 16 : 24);
    if (!boxes) return [[x, y, z, x + 1, y + 1, z + 1]];
    return boxes.map(([a, b, cc, d, e, f]) => [x + a / 16, y + b / 16, z + cc / 16, x + d / 16, y + e / 16, z + f / 16]);
  }

  // A fence, wall or pane: a post, with arms toward what it joins (so there's no gap), `top` pixels tall
  // (fences and walls are taller than a block to bump into, so you can't hop over them).
  joinBoxes(def, x, y, z, top) {
    const t = def.shape === 'fence' ? [6, 10] : def.shape === 'wall' ? [4, 12] : [7, 9];
    const boxes = [[t[0], 0, t[0], t[1], top, t[1]]];
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (!this.joins(def, x + dx, y, z + dz)) continue;
      boxes.push(dx > 0 ? [t[1], 0, t[0], 16, top, t[1]] : dx < 0 ? [0, 0, t[0], t[0], top, t[1]]
        : dz > 0 ? [t[0], 0, t[1], t[1], top, 16] : [t[0], 0, 0, t[1], top, t[0]]);
    }
    return boxes;
  }

  // What you point at in a cell (v41), as boxes in pixels (0..16), or null for the whole cell:
  // only what's there, so a torch, a ladder or a flower isn't a whole block to aim past.
  pickBoxes(x, y, z, id) {
    const def = BLOCKS[id];
    if (def.stair) return this.stairModel(x, y, z, def).map((b) => b.slice(0, 6));
    if (def.shape === 'fence' || def.shape === 'pane' || def.shape === 'wall') return this.joinBoxes(def, x, y, z, 16);
    if (def._pick !== undefined) return def._pick;
    let box = def.boxes ?? null;
    if (!box && def.shape === 'torch') {
      // a stick 2 px wide and 10 tall; a wall torch leans out from the wall, low down
      const [wx, wz] = def.wall ?? [0, 0], lift = def.wall ? 3.5 : 0;
      const span = (w) => (w ? [Math.min(8 + w * 6.7, 8 + w * 2.4) - 1.5, Math.max(8 + w * 6.7, 8 + w * 2.4) + 1.5] : [6, 10]);
      const [ax, bx] = span(wx), [az, bz] = span(wz);
      box = [[ax, lift, az, bx, lift + 10.5, bz]];
    } else if (!box && def.shape === 'cross') box = [[2, 0, 2, 14, 14, 14]];
    else if (!box && def.shape === 'wire') box = [[0, 0, 0, 16, 2, 16]];
    else if (!box && def.model) {
      // the space all its parts fill
      const b = [16, 16, 16, 0, 0, 0];
      for (const m of def.model) for (let i = 0; i < 3; i++) { b[i] = Math.min(b[i], m[i]); b[i + 3] = Math.max(b[i + 3], m[i + 3]); }
      box = b[3] > b[0] && b[4] > b[1] && b[5] > b[2] && !(b[0] === 0 && b[1] === 0 && b[2] === 0 && b[3] === 16 && b[4] === 16 && b[5] === 16) ? [b] : null;
    }
    def._pick = box;
    return box;
  }

  // ---------- plant growth ----------

  canGrow(c, x, y, z) {
    const id = c.data[cellIndex(x, y, z)];
    const grows = BLOCKS[id]?.grows;
    if (!grows) return false;
    if (grows === 'kelp') { // (v44) kelp: the top of a strand, with water above it and above that
      if (y + 2 >= c.y0 + H || c.data[cellIndex(x, y + 1, z)] !== WATER || c.data[cellIndex(x, y + 2, z)] !== WATER) return false;
      let height = 1;
      while (y - height >= c.y0 && c.data[cellIndex(x, y - height, z)] === id) height++;
      return height < 12;
    }
    if (grows !== 'up') return true;
    // sugar cane: only the top of a column shorter than the maximum, with air above
    if (y + 1 >= c.y0 + H || c.data[cellIndex(x, y + 1, z)] !== AIR) return false;
    let height = 1;
    while (y - height >= c.y0 && c.data[cellIndex(x, y - height, z)] === SUGAR_CANE) height++;
    return height < MAX_CANE_HEIGHT;
  }

  refreshGrowth(c, x, y, z) {
    const li = cellIndex(x, y, z);
    if (this.canGrow(c, x, y, z)) c.growing.add(li); else c.growing.delete(li);
  }

  // Called about once a second: each growing plant has a small chance to grow a step.
  tickPlants(dt) {
    this.growTimer = (this.growTimer ?? 0) + dt;
    if (this.growTimer < 1) return;
    const elapsed = this.growTimer;
    this.growTimer = 0;
    // bees: crops near a hive grow faster
    const hives = this.hiveList();
    const nearHive = (x, y, z) => hives.some(([hx, hy, hz]) => Math.abs(hx - x) + Math.abs(hz - z) <= 10 && Math.abs(hy - y) <= 6);
    const season = this.growthRate ?? 1;
    for (const c of this.allChunks()) {
      if (!c.growing.size) continue;
      for (const li of [...c.growing]) {
        const id = c.data[li];
        const def = BLOCKS[id];
        const x = c.cx * CHUNK + (li & 15), z = c.cz * CHUNK + ((li >> 4) & 15), y = (li >> 8) + c.y0;
        if (def.grows === 'fill') {
          // a cauldron out in the rain slowly fills up
          if (this.raining && this.skyAt(x, y + 1, z) >= MAX_LIGHT && Math.random() < elapsed / 25) this.setBlock(x, y, z, id + 1);
          continue;
        }
        if (def.grows === 'honey') { this.tickHive(x, y, z, id, elapsed); continue; }
        if (def.grows === 'latex') { this.tickTap(x, y, z, id, elapsed); continue; }
        if (def.grows === 'setting') { this.tickMould(x, y, z, id, elapsed); continue; }
        if (def.grows === 'fruit') { this.tickFruit(x, y, z, def, elapsed); continue; }
        const tired = def.crop || isWheat(id) ? this.soilFactor(x, y - 1, z) : 1;
        // plants grow faster in the rain, near bees, watered, and with the seasons
        // under glass (a greenhouse) crops grow as well in winter as in spring
        const grow = season < 1 && this.underGlass(x, y, z) ? 1.25 : season;
        const secs = def.grows === 'up' ? GROW_SECONDS.cane : def.grows === 'tree' ? GROW_SECONDS.tree : GROW_SECONDS.wheat;
        let chance = elapsed * (this.raining ? 1.5 : 1) * grow / secs;
        if (hives.length && nearHive(x, y, z)) chance *= 1.25;
        chance *= tired; // worn-out soil (the same crop over and over) grows slowly
        if (this.sprinkled?.some(([sx, sy, sz]) => Math.abs(sx - x) <= 2 && Math.abs(sz - z) <= 2 && sy - y >= 0 && sy - y <= 2)) chance *= 1.5; // watered
        // (v34) coffee and chillies grow only in warm land or under glass; rice only with water beside its ground
        if (def.crop?.needs === 'warm' && !this.warmLand(x, z) && !this.underGlass(x, y, z)) continue;
        if (def.crop?.needs === 'water' && ![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dz]) => isWaterId(this.get(x + dx, y - 1, z + dz)))) continue;
        if (Math.random() >= Math.min(GROW_MAX_CHANCE, chance)) continue;
        if (def.grows === 'up') this.setBlock(x, y + 1, z, SUGAR_CANE);
        else if (def.grows === 'kelp') this.setBlock(x, y + 1, z, id);
        else if (def.grows === 'pumpkin') this.growPumpkin(x, y, z);
        else if (def.grows === 'tree') {
          const leaves = saplingLeaves(id); // a fruit (or cocoa) tree is a little shorter
          if (leaves) this.growTree(x, y, z, 3 + Math.floor(Math.random() * 2), leaves); else this.growTree(x, y, z);
        }
        else this.setBlock(x, y, z, def.grows);
      }
    }
  }

  // A pumpkin vine sets a pumpkin on open ground beside it (one at a time).
  growPumpkin(x, y, z) {
    const sides = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    if (sides.some(([dx, dz]) => this.get(x + dx, y, z + dz) === PUMPKIN)) return false;
    const free = sides.filter(([dx, dz]) => this.get(x + dx, y, z + dz) === AIR && [GRASS, DIRT].includes(this.get(x + dx, y - 1, z + dz)));
    if (!free.length) return false;
    const [dx, dz] = free[Math.floor(Math.random() * free.length)];
    this.setBlock(x + dx, y, z + dz, PUMPKIN);
    return true;
  }

  // ---------- crop rotation ----------
  // Each patch of soil remembers what was last planted in it. Planting the same crop again tires it (up to 3);
  // something different, a season left fallow, or fertiliser freshens it up. `day` is set by the game.
  planted(x, y, z, kind) {
    this.soil ??= new Map();
    const k = `${x},${y},${z}`, was = this.soil.get(k), day = this.day ?? 1;
    let tired = 0;
    // (beans never tire the soil: they feed it, and whatever follows them grows faster)
    if (was && was.kind === kind && kind !== 'bean' && day - was.day < SOIL_REST_DAYS) tired = Math.min(3, was.tired + 1);
    const rich = !!was && was.kind === 'bean' && kind !== 'bean';
    this.soil.set(k, rich ? { kind, tired, day, rich } : { kind, tired, day });
    if (this.soil.size > 6000) this.soil.delete(this.soil.keys().next().value);
    return tired;
  }
  soilTired(x, y, z) { return this.soil?.get(`${x},${y},${z}`)?.tired ?? 0; }
  soilFactor(x, y, z) { return this.soil?.get(`${x},${y},${z}`)?.rich ? 1.4 : [1, 0.7, 0.5, 0.35][this.soilTired(x, y, z)]; }
  soilRich(x, y, z) { return !!this.soil?.get(`${x},${y},${z}`)?.rich; }
  restSoil(x, y, z) { const e = this.soil?.get(`${x},${y},${z}`); if (!e || !e.tired) return false; e.tired = 0; return true; }

  isFlowerAt(x, y, z) { return isFlower(this.get(x, y, z)); }

  // Is the first thing above (x, y, z), within 8 blocks, glass? (Plain or stained glass, or a glass pane.)
  underGlass(x, y, z) {
    for (let ty = y + 1; ty <= y + 8 && ty < H; ty++) {
      const id = this.get(x, ty, z);
      if (id === AIR) continue;
      const d = BLOCKS[id];
      return id === GLASS || d.name?.includes('Glass') || false;
    }
    return false;
  }

  // A fruit tree's leaves: about one in four bears fruit in summer and autumn; ripe fruit falls in winter.
  // (v33) Cocoa pods ripen in spring, summer and autumn, a third as fast, and don't fall in winter.
  tickFruit(x, y, z, def, elapsed) {
    const s = this.season ?? 0, f = def.fruit;
    if (f.ripe) {
      if (s === 3 && !f.tropical && Math.random() < elapsed / 60) this.setBlock(x, y, z, f.bare);
      return;
    }
    if ((f.tropical ? s === 3 : s !== 1 && s !== 2) || ((x * 7 + y * 13 + z * 31) & 3) !== 0) return;
    if (Math.random() < Math.min(GROW_MAX_CHANCE, elapsed * (this.raining ? 1.5 : 1) / (GROW_SECONDS.fruit * (f.tropical ? 3 : 1)))) this.setBlock(x, y, z, f.ripeId);
  }

  // Every loaded bee hive, as [x, y, z].
  hiveList() {
    const out = [];
    for (const c of this.allChunks()) for (const li of c.hives) out.push([c.cx * CHUNK + (li & 15), (li >> 8) + c.y0, c.cz * CHUNK + ((li >> 4) & 15)]);
    return out;
  }

  // A hive slowly fills with honey: faster with flowers around it (and slower in winter). As the bees
  // work, now and then a new flower springs up on the grass nearby.
  // A tree tap fills with latex while it's against a tree trunk: a level about every minute and a half (slower
  // in the cold of the year; in winter hardly at all).
  tapOnTree(x, y, z) { return [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dz]) => this.get(x + dx, y, z + dz) === LOG); }
  tickTap(x, y, z, id, elapsed) {
    if (!this.tapOnTree(x, y, z)) return;
    if (Math.random() < elapsed * Math.max(0.1, this.growthRate ?? 1) / TAP_SECONDS) this.setBlock(x, y, z, id + 1);
  }

  // (v33) Chocolate in a mould sets in two steps, about a minute each; twice as fast somewhere cold (snowy land,
  // winter, or ice or snow beside it), and half as fast beside something hot (lava or a fire).
  // (v34) the deserts and the warm land by them
  warmLand(x, z) { return this.generator?.biomeAt(x, z) === 'desert' || !!this.generator?.isCocoaLand(x, z); }
  mouldChill(x, y, z) {
    let k = 1;
    const near = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, -1, 0]].map(([dx, dy, dz]) => BLOCKS[this.get(x + dx, y + dy, z + dz)]);
    if ((this.season ?? 0) === 3 || this.generator?.biomeAt?.(x, z) === 'tundra' || near.some((d) => /Ice|Snow/.test(d?.name ?? ''))) k = 2;
    if (near.some((d) => d?.lit || /Lava|Fire|Furnace|Oven/.test(d?.name ?? ''))) k *= 0.5;
    return k;
  }
  tickMould(x, y, z, id, elapsed) {
    if (Math.random() < elapsed * this.mouldChill(x, y, z) / MOULD_SECONDS) this.setBlock(x, y, z, id + 1);
  }

  tickHive(x, y, z, id, elapsed) {
    const key = `${x},${y},${z}`;
    this.hiveFlowers ??= new Map();
    let f = this.hiveFlowers.get(key);
    if (!f || f.t < performance.now() - 30000) {
      let n = 0;
      for (let dy = -4; dy <= 2; dy++) for (let dz = -5; dz <= 5; dz++) for (let dx = -5; dx <= 5; dx++) if (isFlower(this.get(x + dx, y + dy, z + dz))) n++;
      f = { n, t: performance.now() };
      this.hiveFlowers.set(key, f);
    }
    const chance = elapsed * (1 + Math.min(8, f.n) / 2) * Math.max(0.3, this.growthRate ?? 1) / 240;
    if (Math.random() >= chance) return;
    this.setBlock(x, y, z, id + 1);
    if (Math.random() < 0.5) {
      const fx = x + Math.round((Math.random() - 0.5) * 8), fz = z + Math.round((Math.random() - 0.5) * 8);
      for (let fy = y + 2; fy >= y - 6; fy--) {
        if (this.get(fx, fy, fz) === GRASS) {
          if (this.get(fx, fy + 1, fz) === AIR) this.setBlock(fx, fy + 1, fz, FLOWERS[Math.floor(Math.random() * FLOWERS.length)].id);
          break;
        }
        if (this.get(fx, fy, fz) !== AIR) break;
      }
    }
  }

  // A sapling at (x, y, z) grows into a tree, if there's room for the trunk and it's on grass or dirt.
  // Returns true if it grew. Same shape as the trees in the generated world.
  growTree(x, y, z, trunk = 4 + Math.floor(Math.random() * 3), leaf = LEAVES) {
    if (this.get(x, y, z) === PALM_SAPLING) return this.growPalm(x, y, z); // (next Ca)
    const ground = this.get(x, y - 1, z);
    if (ground !== GRASS && ground !== DIRT) return false;
    const top = y + trunk - 1;
    if (top + 2 >= H) return false;
    for (let ty = y + 1; ty <= top + 1; ty++) if (this.get(x, ty, z) !== AIR) return false;
    this.setBlock(x, y - 1, z, DIRT);
    for (let ty = y; ty <= top; ty++) this.setBlock(x, ty, z, LOG);
    for (let ly = top - 2; ly <= top + 1; ly++) {
      const r = ly >= top ? 1 : 2;
      for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
        const corner = Math.abs(dx) === r && Math.abs(dz) === r;
        if (corner && (ly === top + 1 || Math.random() < 0.5)) continue;
        if (this.get(x + dx, ly, z + dz) === AIR && this.chunkAt(x + dx, z + dz, ly)) this.setBlock(x + dx, ly, z + dz, leaf);
      }
    }
    return true;
  }

  // (next Ca) A palm: a tall bare trunk with a crown of fronds. Grows on sand as well as grass.
  growPalm(x, y, z, trunk = 5 + Math.floor(Math.random() * 3)) {
    const ground = this.get(x, y - 1, z);
    if (ground !== GRASS && ground !== DIRT && ground !== SAND) return false;
    const top = y + trunk - 1;
    if (top + 2 >= H) return false;
    for (let ty = y + 1; ty <= top + 1; ty++) if (this.get(x, ty, z) !== AIR) return false;
    if (ground === GRASS) this.setBlock(x, y - 1, z, DIRT);
    for (let ty = y; ty <= top; ty++) this.setBlock(x, ty, z, LOG);
    for (const [dx, dy, dz] of PALM_CROWN) if (this.get(x + dx, top + dy, z + dz) === AIR && this.chunkAt(x + dx, z + dz, top + dy)) this.setBlock(x + dx, top + dy, z + dz, PALM_FRONDS);
    return true;
  }

  // ---------- leaf decay ----------

  // Queue the leaves within `r` of (x, y, z) to be checked a moment from now (staggered, so a cut
  // tree's crown thins out over a few seconds rather than vanishing at once).
  checkLeavesAround(x, y, z, r) {
    this.decay ??= new Map();
    for (let dy = -r; dy <= r; dy++) for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
      if (r === 1 && Math.abs(dx) + Math.abs(dy) + Math.abs(dz) !== 1) continue; // just the 6 neighbours
      const lx = x + dx, ly = y + dy, lz = z + dz;
      if (!isLeaves(this.get(lx, ly, lz))) continue;
      const key = `${lx},${ly},${lz}`;
      if (!this.decay.has(key)) this.decay.set(key, 0.4 + Math.random() * 2.6);
    }
  }

  // Is there a log within LEAF_REACH steps of this leaf, through other leaves? Leaves at the edge of
  // the loaded world count as held up, since we can't see what's past them.
  leafSupported(x, y, z) {
    const seen = new Set([`${x},${y},${z}`]);
    let frontier = [[x, y, z]];
    for (let step = 0; step < LEAF_REACH && frontier.length; step++) {
      const next = [];
      for (const [fx, fy, fz] of frontier) {
        for (const [dx, dy, dz] of NEIGHBOURS) {
          const nx = fx + dx, ny = fy + dy, nz = fz + dz;
          const key = `${nx},${ny},${nz}`;
          if (seen.has(key)) continue;
          seen.add(key);
          if (ny >= MIN_Y && ny < H && this.inBounds(nx, ny, nz) && !this.chunkAt(nx, nz, ny)) return true;
          const id = this.get(nx, ny, nz);
          if (id === LOG) return true;
          if (isLeaves(id)) next.push([nx, ny, nz]);
        }
      }
      frontier = next;
    }
    return false;
  }

  // Count down queued leaves; those with no log nearby fall. onLeafDecay(x, y, z) is told about each.
  tickLeaves(dt) {
    if (!this.decay?.size) return;
    for (const [key, t] of this.decay) {
      if (t - dt > 0) { this.decay.set(key, t - dt); continue; }
      this.decay.delete(key);
      const [x, y, z] = key.split(',').map(Number);
      if (!isLeaves(this.get(x, y, z)) || this.leafSupported(x, y, z)) continue;
      const was = this.get(x, y, z);
      this.setBlock(x, y, z, AIR); // queues its neighbours in turn
      this.onLeafDecay?.(x, y, z, was);
    }
  }

  // A cell's mesh (and AO/light sampling) can affect the chunks next door when it's on a border.
  // (next Cb) y says which layer (the world's when it isn't given); a cell at the seam between the layers
  // (y 0 or -1) is in the border of the chunk on the other side too.
  // (F1) And it can affect the section above or below its own when it's on a section's edge. up: how many blocks
  // above it can look different too (a waterfall over a water wheel, a tall plant swaying as one).
  markCellDirty(x, z, y = 0, up = 0) {
    const cx = x >> 4, cz = z >> 4, lx = x & 15, lz = z & 15;
    const xs = lx === 0 ? [cx, cx - 1] : lx === 15 ? [cx, cx + 1] : [cx];
    const zs = lz === 0 ? [cz, cz - 1] : lz === 15 ? [cz, cz + 1] : [cz];
    const deep = y < 0, seam = y === 0 || y === -1;
    const surfMask = deep ? 1 : secMask(y, up), deepMask = deep ? secMask(y - DEEP_Y, up) : 1 << (SECTIONS - 1);
    for (const a of xs) for (const b of zs) {
      const k = chunkKey(a, b);
      if (deep || seam) this.markDirty(k + DEEP_KEY, deepMask);
      if (!deep || seam) this.markDirty(k, surfMask);
    }
  }

  // (F1) Mesh these sections of a chunk again (all of them when no mask is given), if it's loaded.
  markDirty(key, mask = SEC_ALL) {
    const c = this.byKey(key);
    if (!c) return;
    c.dirtyMask |= mask;
    this.dirty.add(key);
  }

  // ---------- water ----------
  // Two kinds of water. Sea and lake water (and water poured below sea level) fills any open cell at or
  // below sea level that touches it, as still "source" water, so holes dug by the sea flood but it
  // never runs away. Water poured from a bucket above sea level is a source too, and runs: it falls
  // straight down over edges, and on a floor spreads sideways, one level weaker per block, for up to
  // 7 blocks. Flowing water drains away again when its source is taken.
  tickWater(dt) {
    if (!this.flow.length) return;
    this.flowTimer += dt;
    if (this.flowTimer < 0.25) return;
    this.flowTimer = 0;
    const batch = this.flow;
    this.flow = [];
    const seen = new Set();
    this.flowing = true; // (v39: multiplayer games each run their own water)
    try {
      for (const [x, y, z] of batch) {
        if (y < MIN_Y || y >= H) continue;
        const k = pack(x, y, z);
        if (seen.has(k) || !this.chunkAt(x, z, y)) continue;
        seen.add(k);
        this.updateWater(x, y, z);
      }
    } finally { this.flowing = false; }
  }

  updateWater(x, y, z) {
    const wheel = isWheel(this.get(x, y, z));
    let id = this.waterAt(x, y, z);
    const open = id === AIR || isFlowing(id);
    if (!open && id !== WATER) return;
    // the sea fills in (a wheel by the sea just sits in still water)
    if (open && y <= SEA_LEVEL && (this.get(x + 1, y, z) === WATER || this.get(x - 1, y, z) === WATER ||
      this.get(x, y, z + 1) === WATER || this.get(x, y, z - 1) === WATER || this.get(x, y + 1, z) === WATER)) {
      this.setWater(x, y, z, WATER, wheel);
      return;
    }
    // what a flowing cell should be, from the water around it
    if (open) {
      let want = AIR;
      if (isWaterId(this.waterAt(x, y + 1, z))) want = WATER_FALL;
      else {
        let m = 0;
        for (const [dx, dz] of SIDES) {
          const nid = this.waterAt(x + dx, y, z + dz);
          if (isWaterId(nid) && this.isFloor(x + dx, y - 1, z + dz)) m = Math.max(m, waterLevel(nid));
        }
        if (m >= 2) want = WATER_FLOW + m - 2;
      }
      if (want !== id) { this.setWater(x, y, z, want, wheel); id = want; }
      if (id === AIR) return;
    }
    // and where it runs from here: down if it can, otherwise out to the sides.
    // (Water wheels in the way work out their own water when their neighbours change.)
    const below = y > MIN_Y ? this.get(x, y - 1, z) : -1;
    if (below === AIR || (isFlowing(below) && below !== WATER_FALL)) {
      this.setBlock(x, y - 1, z, WATER_FALL);
    } else if (this.isFloor(x, y - 1, z)) {
      const next = waterLevel(id) - 1;
      if (next < 1) return;
      for (const [dx, dz] of SIDES) {
        const nid = this.get(x + dx, y, z + dz);
        if (!this.chunkAt(x + dx, z + dz, y)) continue;
        if (nid === AIR || (isFlowing(nid) && nid !== WATER_FALL && waterLevel(nid) < next)) this.setBlock(x + dx, y, z + dz, WATER_FLOW + next - 1);
      }
    }
  }

  // Set the water in a cell: a block, or for a water wheel, the water running through it.
  setWater(x, y, z, id, wheel) {
    if (!wheel) { this.setBlock(x, y, z, id); return; }
    const k = pack(x, y, z);
    if ((this.wheelWater.get(k) ?? AIR) === id) return;
    if (id === AIR) this.wheelWater.delete(k); else this.wheelWater.set(k, id);
    this.markCellDirty(x, z, y);
    this.flow.push([x + 1, y, z], [x - 1, y, z], [x, y + 1, z], [x, y - 1, z], [x, y, z + 1], [x, y, z - 1]);
  }

  // Can water rest on this cell and spread sideways over it? Anything but air, water and water wheels
  // (water runs on through those; the bottom of the world counts as a floor). Water running onto still
  // water just joins it.
  isFloor(x, y, z) {
    if (y < MIN_Y) return true;
    const id = this.get(x, y, z);
    return id !== AIR && !isWaterId(id) && !isWheel(id) && !isWetId(id);
  }

  // ---------- light ----------
  // Two channels, both flood-filled one level per block through non-opaque cells:
  // torch light (from emitting blocks) and sunlight (which also shines straight down unchanged).
  // Light only flows through loaded chunks; when a chunk loads it pulls light in from its neighbours.

  // Spread one channel ('light' or 'sky') outward from the packed cells in `queue`.
  spread(channel, queue) {
    const isSky = channel === 'sky';
    for (let h = 0; h < queue.length; h++) {
      const p = queue[h];
      const y = unpackY(p), r = p - (y + 128) * S2, z = Math.floor(r / S1), x = r - z * S1;
      const c = this.chunkAt(x, z, y);
      if (!c) continue;
      const level = c[channel][cellIndex(x, y, z)];
      if (level <= 1) continue;
      for (const [dx, dy, dz] of NEIGHBOURS) {
        const ny = y + dy;
        if (ny < MIN_Y || ny >= H) continue;
        const nx = x + dx, nz = z + dz;
        const nc = this.chunkAt(nx, nz, ny);
        if (!nc) continue;
        const li = cellIndex(nx, ny, nz);
        const id = nc.data[li];
        if (!passes(id)) continue;
        const next = isSky ? skyStep(level, dy === -1, id) : level - 1;
        if (next > nc[channel][li]) {
          nc[channel][li] = next;
          if (!isSky) nc.tint[li] = GLASS_TINT.get(id) ?? c.tint[cellIndex(x, y, z)]; // coloured light stays its colour as it spreads (and stained glass colours it)
          this.markCellDirty(nx, nz, ny);
          queue.push(pack(nx, ny, nz));
        }
      }
    }
  }

  // Darken everything lit through (x, y, z), then re-spread from brighter light at the edge of the dark area.
  remove(channel, x, y, z) {
    const isSky = channel === 'sky';
    const c0 = this.chunkAt(x, z, y);
    const dark = [[pack(x, y, z), c0[channel][cellIndex(x, y, z)]]];
    const relight = [];
    c0[channel][cellIndex(x, y, z)] = 0;
    this.markCellDirty(x, z, y);
    for (let h = 0; h < dark.length; h++) {
      const [p, level] = dark[h];
      const cy = unpackY(p), r = p - (cy + 128) * S2, cz = Math.floor(r / S1), cx = r - cz * S1;
      for (const [dx, dy, dz] of NEIGHBOURS) {
        const ny = cy + dy;
        if (ny < MIN_Y || ny >= H) continue;
        const nx = cx + dx, nz = cz + dz;
        const nc = this.chunkAt(nx, nz, ny);
        if (!nc) continue;
        const li = cellIndex(nx, ny, nz);
        const nl = nc[channel][li];
        if (!nl) continue;
        // for sunlight, a full-strength column below was lit by us even though it's just as bright
        if (nl < level || (isSky && dy === -1 && level === MAX_LIGHT && nl === MAX_LIGHT)) {
          nc[channel][li] = 0;
          this.markCellDirty(nx, nz, ny);
          dark.push([pack(nx, ny, nz), nl]);
        } else {
          relight.push(pack(nx, ny, nz));
        }
      }
    }
    this.spread(channel, relight);
  }

  // Recompute both channels after the block at (x, y, z) changed.
  updateLight(x, y, z) {
    const c = this.chunkAt(x, z, y);
    const li = cellIndex(x, y, z);
    const id = c.data[li];
    // sunlight
    if (c.sky[li] > 0) this.remove('sky', x, y, z);
    if (passes(id)) {
      if (y === H - 1) {
        c.sky[li] = skyStep(MAX_LIGHT, true, id);
        this.spread('sky', [pack(x, y, z)]);
      } else {
        this.spread('sky', this.litNeighbours('sky', x, y, z));
      }
    }
    // torch light
    if (c.light[li] > 0) this.remove('light', x, y, z);
    const emit = BLOCKS[id]?.light ?? 0;
    if (emit) {
      c.light[li] = emit;
      c.tint[li] = BLOCKS[id].tint;
      this.spread('light', [pack(x, y, z)]);
    } else if (passes(id)) {
      this.spread('light', this.litNeighbours('light', x, y, z));
    }
  }

  litNeighbours(channel, x, y, z) {
    const q = [];
    for (const [dx, dy, dz] of NEIGHBOURS) {
      const nx = x + dx, ny = y + dy, nz = z + dz;
      if (ny < MIN_Y || ny >= H) continue;
      const nc = this.chunkAt(nx, nz, ny);
      if (nc && nc[channel][cellIndex(nx, ny, nz)] > 0) q.push(pack(nx, ny, nz));
    }
    return q;
  }

  // Light a freshly loaded chunk: sunlight down its columns, its own torches, plus whatever
  // flows in across the borders from neighbours that are already loaded.
  // (next Cb) A deep chunk gets no sunlight of its own (only what comes down a shaft from the world above), and
  // light flows in across the seam between the layers as well as across the sides.
  lightChunk(c) {
    const x0 = c.cx * CHUNK, z0 = c.cz * CHUNK, deep = c.y0 < 0;
    const same = deep ? this.deep : this.chunks, kOff = deep ? DEEP_KEY : 0;
    const skyQ = [], lightQ = [];
    let top = H - 1;
    if (!deep) {
      // (v43) Chunks are 128 high, mostly empty air at the top. Above the highest block here and in the loaded
      // chunks around it, the light is full everywhere and nothing needs spreading, so it's just filled in.
      while (top > 0) {
        let empty = true;
        for (let i = top << 8, e = i + 256; i < e; i++) if (c.data[i] !== AIR) { empty = false; break; }
        if (!empty) break;
        top--;
      }
      c.top = top;
      let reach = top;
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) reach = Math.max(reach, this.chunks.get(chunkKey(c.cx + dx, c.cz + dz))?.top ?? top); // (one not loaded yet does this itself, when it is)
      const open = Math.min(H, reach + 2); // the layers from here up are open sky, all full light
      if (open < H) c.sky.fill(MAX_LIGHT, open << 8);
      for (let lz = 0; lz < CHUNK; lz++) for (let lx = 0; lx < CHUNK; lx++) {
        let level = MAX_LIGHT; // open sky above the world
        for (let y = open - 1; y >= 0; y--) {
          const li = cellIndex(lx, y, lz);
          const id = c.data[li];
          if (!passes(id)) break;
          level = skyStep(level, true, id);
          if (level <= 0) break;
          c.sky[li] = level;
          skyQ.push(pack(x0 + lx, y, z0 + lz));
        }
      }
    } else c.top = top;
    for (let li = 0; li < CHUNK_VOLUME; li++) {
      const e = BLOCKS[c.data[li]]?.light;
      if (e) {
        c.light[li] = e;
        c.tint[li] = BLOCKS[c.data[li]].tint;
        lightQ.push(pack(x0 + (li & 15), (li >> 8) + c.y0, z0 + ((li >> 4) & 15)));
      }
    }
    // the border cells of each loaded neighbour that face this chunk
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const n = same.get(chunkKey(c.cx + dx, c.cz + dz) + kOff);
      if (!n) continue;
      for (let i = 0; i < CHUNK; i++) for (let y = 0; y < Math.min(H, Math.max(n.top ?? H, top) + 2); y++) {
        const gx = dx === 1 ? x0 + CHUNK : dx === -1 ? x0 - 1 : x0 + i;
        const gz = dz === 1 ? z0 + CHUNK : dz === -1 ? z0 - 1 : z0 + i;
        const li = cellIndex(gx, y, gz);
        if (n.sky[li] > 1) skyQ.push(pack(gx, y + c.y0, gz));
        if (n.light[li] > 1) lightQ.push(pack(gx, y + c.y0, gz));
      }
    }
    // (next Cb) and across the seam: the layer of the chunk over (or under) this one that touches it
    const o = deep ? this.chunks.get(chunkKey(c.cx, c.cz)) : this.deep.get(chunkKey(c.cx, c.cz) + DEEP_KEY);
    if (o) {
      const oy = deep ? 0 : -1, li0 = (deep ? 0 : H - 1) << 8;
      for (let i = 0; i < 256; i++) {
        const p = pack(x0 + (i & 15), oy, z0 + (i >> 4));
        if (o.sky[li0 + i] > 1) skyQ.push(p);
        if (o.light[li0 + i] > 1) lightQ.push(p);
      }
    }
    this.spread('sky', skyQ);
    this.spread('light', lightQ);
  }

  // (R5) Is (x, z) within reach of a ward (a lit spire's crown, a Dawnstone) in a loaded chunk? (The furthest any
  // ward reaches is 64 blocks.)
  wardAt(x, z, y = 64) {
    const R = 64, deep = y < 0;
    for (let cz = Math.floor((z - R) / CHUNK); cz <= Math.floor((z + R) / CHUNK); cz++) for (let cx = Math.floor((x - R) / CHUNK); cx <= Math.floor((x + R) / CHUNK); cx++) {
      if (cx < 0 || cz < 0 || cz >= WORLD_CHUNKS) continue;
      const c = this.byKey(chunkKey(cx, cz) + (deep ? DEEP_KEY : 0));
      if (!c?.wards.size) continue;
      for (const li of c.wards) {
        const bx = cx * CHUNK + (li & 15), bz = cz * CHUNK + ((li >> 4) & 15), r = BLOCKS[c.data[li]]?.ward ?? 0;
        if ((bx + 0.5 - x) ** 2 + (bz + 0.5 - z) ** 2 < r * r) return true;
      }
    }
    return false;
  }

  // ---------- streaming ----------

  // y0: (next Cb) DEEP_Y for a chunk of the deep layer
  addChunk(cx, cz, data, y0 = 0) {
    const c = new Chunk(cx, cz, data, y0);
    c.secWant.fill(this.meshSeq); c.secShown.fill(this.meshSeq); // (results for an earlier copy of this chunk don't belong to it)
    (y0 ? this.deep : this.chunks).set(c.key, c);
    this.lightChunk(c);
    const x0 = cx * CHUNK, z0 = cz * CHUNK;
    for (let li = 0; li < CHUNK_VOLUME; li++) {
      const id = data[li];
      if (id < 15) continue; // (quick skip for the common blocks: none of these grow, flow or turn)
      const def = BLOCKS[id];
      if (def?.hive >= 0) c.hives.add(li);
      if (def?.logic) c.logic.add(li);
      if (def?.ward) c.wards.add(li);
      if (def?.grows && this.canGrow(c, x0 + (li & 15), (li >> 8) + y0, z0 + ((li >> 4) & 15))) c.growing.add(li);
      else if (def?.kinetic || def?.machine || def?.hopper || def?.sensor || def?.painting || def?.ejector || def?.farm || def?.electric || def?.spawner || def?.screen) { c.machines.add(li); this.machinesChanged = true; }
      else if (isFlowing(id)) this.flow.push([x0 + (li & 15), (li >> 8) + y0, z0 + ((li >> 4) & 15)]); // water left running
    }
    this.markDirty(c.key);
    // (next Cb) the chunk on the other side of the seam shows its border with this one differently now
    this.markDirty(chunkKey(cx, cz) + (y0 ? 0 : DEEP_KEY), y0 ? 1 : 1 << (SECTIONS - 1));
    return c;
  }

  // Square ring offsets within radius r, nearest first.
  ring(r) {
    if (this.ringCache?.r === r) return this.ringCache.list;
    const list = [];
    for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) list.push([dx, dz, dx * dx + dz * dz]);
    list.sort((a, b) => a[2] - b[2]);
    this.ringCache = { r, list };
    return list;
  }

  // (R1) the world, or the Hush out past it
  inWorld(cx, cz) {
    return cz >= 0 && ((cx >= 0 && cx < WORLD_CHUNKS && cz < WORLD_CHUNKS) || (cx >= HUSH_CX && cx < HUSH_CX + HUSH_CHUNKS && cz < HUSH_CHUNKS));
  }

  // A chunk can be meshed once its 8 neighbours are loaded (for face culling, AO and light at the edges).
  // (next Cb) its neighbours in its own layer (kOff: DEEP_KEY for the deep layer)
  meshReady(cx, cz, kOff = 0) {
    const same = kOff ? this.deep : this.chunks;
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      if (this.inWorld(cx + dx, cz + dz) && !same.has(chunkKey(cx + dx, cz + dz) + kOff)) return false;
    }
    return true;
  }

  // (next Cb) Which layers are loaded around a player at height py. In a world with its deep layer, that layer
  // loads once you're down to y 10 and goes again above y 15; the world above goes once you're 10 blocks into
  // the deep (y -10) and comes back above y -5. (Between the two, near the seam, both are there.)
  // (R1) The Hush (px out past the world) has no deep layer.
  layersAt(py, px = 0) {
    const L = this.layers;
    if (MIN_Y >= 0 || inHush(px)) { L.deep = false; L.surface = true; return L; }
    if (py < 10) L.deep = true; else if (py > 15) L.deep = false;
    if (py < -10) L.surface = false; else if (py > -5) L.surface = true;
    return L;
  }

  // Load and mesh chunks around (px, pz) within a time budget; unload far ones.
  // (next Cb) py: the player's height, for which layers to have loaded (see layersAt)
  update(px, pz, scene, materials, budgetMs = 6, dt = 0, py = H) {
    const t0 = performance.now();
    this.scene = scene; this.materials = materials; // (for meshes coming back from the workers)
    const pcx = Math.floor(px / CHUNK), pcz = Math.floor(pz / CHUNK);
    const R = this.renderDistance;
    const L = this.layersAt(py, px);
    // 1. load: one ring wider than we draw, so every drawn chunk has its neighbours
    // (and the chunks something keeps loaded, wherever they are: drone pads' networks). The layer you're in first.
    const kept = [...this.keepLoaded].map((s) => s.split(',').map(Number)).map(([cx, cz]) => [cx - pcx, cz - pcz]);
    const order = [];
    if (L.surface) order.push(0);
    if (L.deep) order[py < 0 ? 'unshift' : 'push'](DEEP_Y);
    if (!L.surface && kept.length) order.push(1); // (kept chunks of the world above, while you're down in the deep)
    for (const layer of order) {
      const y0 = layer === 1 ? 0 : layer, kOff = y0 ? DEEP_KEY : 0, map = y0 ? this.deep : this.chunks;
      const spots = layer === 1 ? kept : y0 ? this.ring(R + 1) : [...this.ring(R + 1), ...kept];
      for (const [dx, dz] of spots) {
        if (performance.now() - t0 > budgetMs * 0.5) break;
        const cx = pcx + dx, cz = pcz + dz;
        if (!this.inWorld(cx, cz)) continue;
        const key = chunkKey(cx, cz) + kOff;
        if (map.has(key) || this.pending.has(key)) continue;
        if (this.failed.has(key)) {
          if (t0 - this.failed.get(key) < 5000) continue; // retry a failed chunk every 5 s
          this.failed.delete(key);
        }
        const make = () => (y0 ? this.generator.generateDeep(cx, cz) : cx >= HUSH_CX ? this.generator.generateHush(cx, cz) : this.generator.generateChunk(cx, cz));
        if (this.store.has(key)) {
          this.pending.add(key);
          this.store.load(key).then((data) => {
            this.pending.delete(key);
            if (this.disposed || map.has(key)) return;
            try {
              this.addChunk(cx, cz, data ?? make(), y0);
            } catch (err) {
              map.delete(key);
              this.fail(key, err);
            }
          }, (err) => { this.pending.delete(key); this.fail(key, err); });
        } else {
          try {
            this.addChunk(cx, cz, make(), y0);
          } catch (err) {
            map.delete(key);
            this.fail(key, err);
          }
        }
      }
    }
    // 2. mesh: nearest dirty chunks that are in view distance and have all their neighbours
    if (this.dirty.size) {
      const list = [];
      for (const key of this.dirty) {
        const c = this.byKey(key);
        if (!c) { this.dirty.delete(key); continue; }
        const dx = c.cx - pcx, dz = c.cz - pcz;
        if (Math.max(Math.abs(dx), Math.abs(dz)) > R || !this.meshReady(c.cx, c.cz, c.y0 ? DEEP_KEY : 0)) continue;
        // (the layer you're in first)
        list.push([dx * dx + dz * dz + ((c.y0 < 0) !== (py < 0) ? 1e4 : 0), c]);
      }
      list.sort((a, b) => a[0] - b[0]);
      for (const [, c] of list) {
        // always mesh at least one chunk so edits show up even when generation is busy ((F1) one near you: a far
        // one can wait for a frame with time to spare)
        if (performance.now() - t0 > budgetMs && (c !== list[0][1] || list[0][0] > 2)) break;
        if (this.pool && !this.pool.broken && !this.pool.free) break; // (the workers have enough to do: the rest wait a frame)
        this.dirty.delete(c.key);
        try {
          this.meshChunk(c, scene, materials);
        } catch (err) {
          this.fail(c.key, err);
        }
      }
    }
    // 3. unload (and save) chunks well outside the loaded area, a couple of times a second
    // (next Cb: and every chunk of a layer that isn't wanted now, but for the ones something keeps loaded)
    this.unloadTimer -= dt;
    if (this.unloadTimer <= 0) {
      this.unloadTimer = 0.5;
      for (const c of [...this.allChunks()]) {
        const far = Math.max(Math.abs(c.cx - pcx), Math.abs(c.cz - pcz));
        const keep = !c.y0 && this.keepLoaded.has(`${c.cx},${c.cz}`);
        const wanted = c.y0 ? L.deep : L.surface;
        if ((far > R + 3 || !wanted) && !keep) this.unloadChunk(c, scene);
        else if ((far > R || !wanted) && hasMesh(c)) this.dropMeshes(c, scene); // out of view: free GPU memory
      }
    }
  }

  // Numbers for the performance overlay.
  stats(px, pz) {
    const pcx = Math.floor(px / CHUNK), pcz = Math.floor(pz / CHUNK), R = this.renderDistance;
    let drawn = 0, waiting = 0;
    for (const c of this.allChunks()) if (hasMesh(c)) drawn++;
    for (const key of this.dirty) {
      const c = this.byKey(key);
      if (c && Math.max(Math.abs(c.cx - pcx), Math.abs(c.cz - pcz)) <= R) waiting++;
    }
    return { loaded: this.chunks.size + this.deep.size, deep: this.deep.size, drawn, waiting: waiting + this.inFlight.size, pending: this.pending.size, failed: this.failed.size };
  }

  // (F1) Numbers for tests: how many chunk meshes there are and the triangles (indices / 3) in them, all told.
  meshStats() {
    let chunkMeshes = 0, chunkIndices = 0;
    for (const c of this.allChunks()) for (const m of [c.solid, c.water]) if (m) { chunkMeshes++; chunkIndices += m.geometry.index?.count ?? 0; }
    return { chunkMeshes, chunkIndices };
  }

  // (F1) For tests: mesh every chunk that's shown and up to date again, here and now, and list the ones whose
  // triangles don't match what's on screen (as [key, shown, fresh]): their count, and a checksum of the corners of
  // every triangle (its position, light and texture), which doesn't depend on the order they're in.
  verifyMeshes() {
    const bad = [];
    let n = 0;
    const sum = (pos, uv, torch, index) => {
      let t = 0;
      for (let j = 0; j < index.length; j++) {
        const v = index[j];
        t += pos[v * 3] * 1.3 + pos[v * 3 + 1] * 2.7 + pos[v * 3 + 2] * 5.1 + uv[v * 2] * 11 + uv[v * 2 + 1] * 13 + torch[v] * 17;
      }
      return t;
    };
    for (const c of this.allChunks()) {
      if (this.dirty.has(c.key) || this.meshing(c) || !hasMesh(c)) continue;
      const fresh = meshJob(this.snapshot(c));
      let a = 0, b = 0, ca = 0, cb = 0;
      for (const m of [c.solid, c.water]) {
        if (!m) continue;
        const at = m.geometry.attributes;
        a += m.geometry.index.count; ca += sum(at.position.array, at.uv.array, at.torch.array, m.geometry.index.array);
      }
      for (const sec of fresh.sections) for (const g of [sec.solid, sec.water]) if (g) { b += g.index.length; cb += sum(g.position, g.uv, g.torch, g.index); }
      n++;
      if (a !== b || Math.abs(ca - cb) > 1e-6 * Math.max(1, Math.abs(cb))) bad.push([c.key, a, b, ca, cb]);
    }
    return { checked: n, bad };
  }

  // Fraction of chunks within radius r of (px, pz) that are loaded and meshed (for the loading screen).
  // (next Cb) py: in the deep layer, its chunks
  readiness(px, pz, r, py = H) {
    const pcx = Math.floor(px / CHUNK), pcz = Math.floor(pz / CHUNK);
    const deep = py < 0 && MIN_Y < 0 && !inHush(px), map = deep ? this.deep : this.chunks, kOff = deep ? DEEP_KEY : 0;
    let ready = 0, total = 0;
    for (const [dx, dz] of this.ring(r)) {
      const cx = pcx + dx, cz = pcz + dz;
      if (!this.inWorld(cx, cz)) continue;
      total++;
      const c = map.get(chunkKey(cx, cz) + kOff);
      if (c && !this.dirty.has(c.key) && !this.meshing(c)) ready++;
    }
    return total ? ready / total : 1;
  }

  dropMeshes(c, scene) {
    for (let k = 0; k < SECTIONS; k++) c.secShown[k] = c.secWant[k]; // (a mesh still being made for it is no longer wanted)
    for (const kind of ['solid', 'water']) {
      if (c[kind]) { scene.remove(c[kind]); c[kind].geometry.dispose(); c[kind] = null; }
    }
    this.markDirty(c.key); // rebuild if it comes back into view
  }

  unloadChunk(c, scene) {
    if (this.unsaved.has(c.key)) { this.store.save(c.key, c.data); this.unsaved.delete(c.key); }
    this.dropMeshes(c, scene);
    this.dirty.delete(c.key);
    (c.y0 ? this.deep : this.chunks).delete(c.key);
    if (this.lastChunk === c) this.lastChunk = null;
    if (this.lastDeep === c) this.lastDeep = null;
    // (next Cb) the chunk on the other side of the seam closes over (or under) where this one was
    this.markDirty(chunkKey(c.cx, c.cz) + (c.y0 ? 0 : DEEP_KEY), c.y0 ? 1 : 1 << (SECTIONS - 1));
  }

  // Write every edited chunk to storage.
  saveChunks() {
    const writes = [];
    for (const key of this.unsaved) {
      const c = this.byKey(key);
      if (c) writes.push(this.store.save(key, c.data));
    }
    this.unsaved.clear();
    return Promise.all(writes);
  }

  dispose(scene) {
    this.disposed = true;
    for (const c of this.allChunks()) this.dropMeshes(c, scene);
    this.pool?.dispose();
    this.inFlight.clear();
    this.chunks.clear();
    this.deep.clear();
    this.dirty.clear();
  }

  // ---------- meshing ----------

  // Mesh a chunk's dirty sections: in a worker, or here if there are none. Either way from a snapshot of it and its
  // border (the whole column, which is cheap: the meshing is what costs).
  meshChunk(c, scene, materials) {
    c.rev = (c.rev ?? 0) + 1; // (v46: tells the traced-lighting picture to copy this chunk again, see voxels.js)
    const mask = c.dirtyMask || SEC_ALL;
    c.dirtyMask = 0;
    const job = this.snapshot(c);
    job.seq = ++this.meshSeq;
    job.key = c.key;
    job.secs = mask;
    for (let k = 0; k < SECTIONS; k++) if (mask & (1 << k)) c.secWant[k] = job.seq;
    if (this.pool && !this.pool.broken) {
      this.inFlight.set(job.seq, [c.key, mask]);
      this.pool.post(job, [job.data.buffer, job.light.buffer, job.sky.buffer, job.tint.buffer]);
      return;
    }
    this.applyMesh(c, job.seq, meshJob(job), scene, materials);
  }

  // A worker has finished a job
  meshDone(msg) {
    const [, mask] = this.inFlight.get(msg.seq) ?? [];
    this.inFlight.delete(msg.seq);
    const c = this.byKey(msg.key);
    if (this.disposed || !c) return;
    if (msg.error) {
      // (as good as done: don't hold up the loading screen)
      for (let k = 0; k < SECTIONS; k++) if ((mask ?? SEC_ALL) & (1 << k) && msg.seq > c.secShown[k]) c.secShown[k] = msg.seq;
      this.fail(c.key, new Error(msg.error));
      return;
    }
    this.applyMesh(c, msg.seq, msg, this.scene, this.materials);
  }

  // The workers stopped working (or never started): mesh here from now on, starting with the jobs they had
  meshBroken(err) {
    console.warn('Meshing on the main thread:', err?.message ?? err);
    for (const [key, mask] of this.inFlight.values()) this.markDirty(key, mask);
    this.inFlight.clear();
  }

  // Is a mesh being made for this chunk that it doesn't show yet?
  meshing(c) {
    for (let k = 0; k < SECTIONS; k++) if (c.secWant[k] > c.secShown[k]) return true;
    return false;
  }

  // Show a mesh job's result, section by section (unless a section already shows a newer one, or was dropped since).
  // (F1) A chunk's sections share one mesh (one draw call), laid out bottom to top; a section that's meshed again
  // is spliced in among the others, which are copied from the mesh as it was.
  applyMesh(c, seq, geo, scene, materials) {
    if (!scene) return;
    const fresh = new Map();
    for (const sec of geo.sections) {
      if (seq <= c.secShown[sec.s]) continue;
      c.secShown[sec.s] = seq;
      fresh.set(sec.s, sec);
    }
    if (!fresh.size) return;
    for (const kind of ['solid', 'water']) {
      const old = c[kind], oldR = old?.userData.ranges, oldG = old?.geometry;
      // what goes in each section: a fresh result, or what the mesh holds now
      const parts = [];
      let nv = 0, ni = 0;
      for (let k = 0; k < SECTIONS; k++) {
        const f = fresh.get(k);
        let part = null;
        if (f) { const a = f[kind]; if (a) part = { a, v0: 0, vn: a.position.length / 3, i0: 0, in: a.index.length, sphere: a.sphere }; }
        else if (oldR?.[k]?.in) part = { old: true, ...oldR[k] };
        parts.push(part);
        if (part) { nv += part.vn; ni += part.in; }
      }
      if (!ni) {
        if (old) { scene.remove(old); old.geometry.dispose(); c[kind] = null; }
        continue;
      }
      const g = new THREE.BufferGeometry(), arrays = {};
      for (const [name, n] of ATTRS) arrays[name] = new Float32Array(nv * n);
      const index = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
      const ranges = [];
      let v = 0, i = 0, lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
      for (let k = 0; k < SECTIONS; k++) {
        const p = parts[k];
        if (!p) { ranges.push(null); continue; }
        for (const [name, n] of ATTRS) {
          const src = p.old ? oldG.attributes[name].array.subarray(p.v0 * n, (p.v0 + p.vn) * n) : p.a[name];
          arrays[name].set(src, v * n);
        }
        const srcI = p.old ? oldG.index.array.subarray(p.i0, p.i0 + p.in) : p.a.index, shift = v - p.v0;
        for (let j = 0; j < p.in; j++) index[i + j] = srcI[j] + shift;
        const [, , , , ax, ay, az, bx, by, bz] = p.sphere, ox = c.cx * CHUNK, oy = c.y0, oz = c.cz * CHUNK;
        ranges.push({ v0: v, vn: p.vn, i0: i, in: p.in, sphere: p.sphere, world: new THREE.Box3(new THREE.Vector3(ax + ox, ay + oy, az + oz), new THREE.Vector3(bx + ox, by + oy, bz + oz)) });
        lo = [Math.min(lo[0], ax), Math.min(lo[1], ay), Math.min(lo[2], az)];
        hi = [Math.max(hi[0], bx), Math.max(hi[1], by), Math.max(hi[2], bz)];
        v += p.vn; i += p.in;
      }
      for (const [name, n] of ATTRS) g.setAttribute(name, new THREE.BufferAttribute(arrays[name], n));
      g.setIndex(new THREE.BufferAttribute(index, 1));
      const mid = new THREE.Vector3((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2);
      g.boundingSphere = new THREE.Sphere(mid, Math.hypot(hi[0] - mid.x, hi[1] - mid.y, hi[2] - mid.z));
      let mesh = old;
      if (mesh) { mesh.geometry.dispose(); mesh.geometry = g; }
      else {
        mesh = new THREE.Mesh(g, materials[kind]);
        // vertices are chunk-local; the mesh sits at the chunk origin (keeps float precision far from 0)
        mesh.position.set(c.cx * CHUNK, c.y0, c.cz * CHUNK);
        if (kind === 'water') { mesh.renderOrder = 1; mesh.layers.set(3); } // (water layer: see graphics.js)
        mesh.userData.chunk = c.key;
        mesh.onBeforeRender = (renderer, sc, camera, geometry) => this.cullSections(mesh, camera, geometry, renderer);
        c[kind] = mesh;
        scene.add(mesh);
      }
      mesh.userData.ranges = ranges;
    }
  }

  // (F1) Just before a chunk is drawn for the view (cullCamera, set by the game), draw only the run of its sections
  // from the lowest to the highest that are in view. Other pictures (shadows, mirrors) draw the whole chunk.
  cullSections(mesh, camera, geometry, renderer) {
    const r = mesh.userData.ranges;
    if (camera !== this.cullCamera || !r || this.noSectionCull) { geometry.setDrawRange(0, Infinity); return; }
    const frame = renderer.info.render.frame;
    if (this.cullFrame !== frame || this.cullCam !== camera) {
      this.cullFrame = frame; this.cullCam = camera;
      _frustum.setFromProjectionMatrix(_pv.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    }
    let a = -1, b = -1;
    for (let k = 0; k < r.length; k++) {
      const s = r[k];
      if (!s || !_frustum.intersectsBox(s.world)) continue;
      if (a < 0) a = k;
      b = k;
    }
    if (a < 0) geometry.setDrawRange(0, 0);
    else geometry.setDrawRange(r[a].i0, r[b].i0 + r[b].in - r[a].i0);
  }

  // A copy of a chunk with a one-block border from its neighbours, up to a layer above its highest block: all
  // the mesher needs (see MeshSource in mesher.js). (next Cb) Row 0 is the layer below it: the top of the deep
  // layer under a chunk of the world (when that's loaded); a deep chunk gets the bottom of the world's chunk
  // over it as its last row (when that's loaded: otherwise it's closed over, dark).
  snapshot(c) {
    const deep = c.y0 < 0, ny = deep ? H : Math.min(H, c.top + 2);
    const same = deep ? this.deep : this.chunks, other = deep ? this.chunks : this.deep, kOff = deep ? DEEP_KEY : 0, oOff = deep ? 0 : DEEP_KEY;
    const base = chunkKey(c.cx, c.cz);
    const lo = !deep && other.has(base + oOff), hi = deep && other.has(base + oOff);
    const rows = ny + 2, n = PL * rows;
    const data = new Uint16Array(n), light = new Uint8Array(n), sky = new Uint8Array(n), tint = new Uint8Array(n);
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      if (!this.inWorld(c.cx + dx, c.cz + dz)) continue;
      const k = chunkKey(c.cx + dx, c.cz + dz);
      const lx0 = dx < 0 ? 15 : 0, lx1 = dx > 0 ? 0 : 15, lz0 = dz < 0 ? 15 : 0, lz1 = dz > 0 ? 0 : 15;
      const copy = (nb, srcY, row) => {
        const nd = nb.data, nl = nb.light, ns = nb.sky, nt = nb.tint;
        for (let lz = lz0; lz <= lz1; lz++) {
          const src = (lz << 4) | (srcY << 8), dst = (lz + 1 + dz * 16) * PW + row * PL + 1 + dx * 16;
          for (let lx = lx0; lx <= lx1; lx++) { data[dst + lx] = nd[src + lx]; light[dst + lx] = nl[src + lx]; sky[dst + lx] = ns[src + lx]; tint[dst + lx] = nt[src + lx]; }
        }
      };
      const nb = dx || dz ? same.get(k + kOff) : c;
      if (nb) for (let y = 0; y < ny; y++) copy(nb, y, y + 1);
      const ob = (lo || hi) && other.get(k + oOff);
      if (ob) { if (lo) copy(ob, H - 1, 0); else copy(ob, 0, ny + 1); }
    }
    // (Cb1) a chunk of the world in a deep world, with the deep layer under it not loaded: a black floor at y -1,
    // so a shaft dug through y 0 shows black, not sky, until the deep layer is there
    const floor = !deep && !lo && MIN_Y < 0 && c.cx < HUSH_CX; // ((R1) not in the Hush: nothing under it at all)
    if (floor) data.fill(STONE, 0, PL);
    const wheels = [], x0 = c.cx * CHUNK - 1, z0 = c.cz * CHUNK - 1;
    for (const [k, id] of this.wheelWater) {
      const x = k % S1, z = Math.floor(k / S1) % S1, y = unpackY(k) - c.y0;
      if (x >= x0 && z >= z0 && x < x0 + PW && z < z0 + PW && y >= -1 && y <= ny) wheels.push(x - x0 + (z - z0) * PW + (y + 1) * PL, id);
    }
    return { cx: c.cx, cz: c.cz, top: c.top, ny, lo: lo || floor ? 1 : 0, floor: floor ? 1 : 0, hi: hi ? 1 : 0, cap: deep && !hi ? 1 : 0, data, light, sky, tint, wheels };
  }

  // Voxel DDA raycast. Returns { x, y, z, id, nx, ny, nz, t } for the first solid block hit (water is ignored);
  // t is the distance along the ray. With solidOnly, walk-through blocks (plants, torches) are skipped too.
  raycast(origin, dir, maxDist, solidOnly = false, liquids = false) {
    let x = Math.floor(origin.x), y = Math.floor(origin.y), z = Math.floor(origin.z);
    const sx = Math.sign(dir.x), sy = Math.sign(dir.y), sz = Math.sign(dir.z);
    const tdx = sx ? Math.abs(1 / dir.x) : Infinity;
    const tdy = sy ? Math.abs(1 / dir.y) : Infinity;
    const tdz = sz ? Math.abs(1 / dir.z) : Infinity;
    let tmx = sx ? (sx > 0 ? x + 1 - origin.x : origin.x - x) * tdx : Infinity;
    let tmy = sy ? (sy > 0 ? y + 1 - origin.y : origin.y - y) * tdy : Infinity;
    let tmz = sz ? (sz > 0 ? z + 1 - origin.z : origin.z - z) * tdz : Infinity;
    let nx = 0, ny = 0, nz = 0, t = 0;
    while (t <= maxDist) {
      const id = this.get(x, y, z);
      if (id !== AIR && (!BLOCKS[id].liquid || (liquids && (id === WATER || id === LAVA || id === QUIETWATER))) && (!solidOnly || BLOCKS[id].solid)) {
        // slabs, stairs, gates and trapdoors: the ray must hit one of their boxes, not just their cell
        // (and so must a torch, a ladder or a plant: see pickBoxes)
        const boxes = BLOCKS[id].liquid ? null : this.pickBoxes(x, y, z, id);
        if (!boxes) return { x, y, z, id, nx, ny, nz, t, boxes };
        const hit = rayBoxes(origin, dir, x, y, z, boxes, maxDist);
        if (hit) return { x, y, z, id, nx: hit.n[0], ny: hit.n[1], nz: hit.n[2], t: hit.t, boxes };
      }
      if (tmx < tmy && tmx < tmz) { x += sx; t = tmx; tmx += tdx; nx = -sx; ny = 0; nz = 0; }
      else if (tmy < tmz) { y += sy; t = tmy; tmy += tdy; nx = 0; ny = -sy; nz = 0; }
      else { z += sz; t = tmz; tmz += tdz; nx = 0; ny = 0; nz = -sz; }
    }
    return null;
  }
}
shareShapes(World); // (fences, walls, wires, stairs and water surfaces: see mesher.js)
