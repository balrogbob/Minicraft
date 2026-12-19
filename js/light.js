// (F2) A new chunk's light, worked out on its own: sunlight down every open column and spread from there, and the
// light of every block that gives off light, spread as far as it reaches inside the chunk. That's all that needs
// nothing but the chunk itself, so it can be done in a worker as the land is made (see gen-worker.js). The light
// that crosses into it from its neighbours, or out of it into them, is added once it's in the world
// (World.lightChunk), and only where one side would brighten the other.
import { BLOCKS, AIR, MAX_LIGHT, isLeaves, isWaterId, isWetId, COLORS, STAINED_GLASS, STAINED_PANE } from './blocks.js';
import { CHUNK, H, CHUNK_VOLUME } from './terrain.js';

// Sunlight level after one step into a block of type `id`. Full sunlight shining straight down
// through air or glass stays full; everything else (sideways, or down through leaves and water)
// loses one level per block. Both chunk lighting and the incremental updates use this rule.
export function skyStep(level, down, id) {
  return down && level === MAX_LIGHT && !isLeaves(id) && !isWaterId(id) && !isWetId(id) ? MAX_LIGHT : level - 1;
}
export const passes = (id) => id === AIR || BLOCKS[id].transparent;
// (v46) torch light shining through stained glass takes on its colour (an index into TINTS, like a glow lamp's)
export const GLASS_TINT = new Map();
COLORS.forEach((c, i) => { GLASS_TINT.set(STAINED_GLASS + i, i + 1); GLASS_TINT.set(STAINED_PANE + i, i + 1); });

// Light a chunk's blocks (data: its ids, by local index x + z * 16 + y * 256) by themselves. deep: a chunk of the
// deep layer (no sky over it: its sunlight comes only through the seam, from the world above).
// Returns { light, tint, sky, top }: top is the highest layer with a block in it (the top layer, deep down).
export function lightAlone(data, deep) {
  const light = new Uint8Array(CHUNK_VOLUME), tint = new Uint8Array(CHUNK_VOLUME), sky = new Uint8Array(CHUNK_VOLUME);
  let top = H - 1;
  const q = [];
  if (!deep) {
    // (v43) Chunks are 128 high, mostly empty air at the top. Above the highest block, the light is full everywhere
    // and nothing needs spreading, so it's just filled in.
    while (top > 0) {
      let empty = true;
      for (let i = top << 8, e = i + 256; i < e; i++) if (data[i] !== AIR) { empty = false; break; }
      if (!empty) break;
      top--;
    }
    const open = Math.min(H, top + 2);
    if (open < H) sky.fill(MAX_LIGHT, open << 8);
    for (let col = 0; col < 256; col++) {
      let level = MAX_LIGHT; // open sky above the world
      for (let y = open - 1; y >= 0; y--) {
        const li = col | (y << 8), id = data[li];
        if (!passes(id)) break;
        level = skyStep(level, true, id);
        if (level <= 0) break;
        sky[li] = level;
        q.push(li);
      }
    }
    spreadIn(data, sky, null, q, true);
  }
  q.length = 0;
  for (let li = 0; li < CHUNK_VOLUME; li++) {
    const def = BLOCKS[data[li]];
    if (def?.light) { light[li] = def.light; tint[li] = def.tint; q.push(li); }
  }
  spreadIn(data, light, tint, q, false);
  return { light, tint, sky, top };
}

// Spread one kind of light from the cells in q as far as it goes without leaving the chunk.
function spreadIn(data, level, tint, q, isSky) {
  for (let h = 0; h < q.length; h++) {
    const li = q[h], l = level[li];
    if (l <= 1) continue;
    const x = li & 15, z = (li >> 4) & 15, y = li >> 8;
    for (let k = 0; k < 6; k++) {
      let ni;
      if (k === 0) { if (x === CHUNK - 1) continue; ni = li + 1; }
      else if (k === 1) { if (x === 0) continue; ni = li - 1; }
      else if (k === 2) { if (y === H - 1) continue; ni = li + 256; }
      else if (k === 3) { if (y === 0) continue; ni = li - 256; }
      else if (k === 4) { if (z === CHUNK - 1) continue; ni = li + 16; }
      else { if (z === 0) continue; ni = li - 16; }
      const id = data[ni];
      if (!passes(id)) continue;
      const next = isSky ? skyStep(l, k === 3, id) : l - 1;
      if (next > level[ni]) {
        level[ni] = next;
        if (tint) tint[ni] = GLASS_TINT.get(id) ?? tint[li];
        q.push(ni);
      }
    }
  }
}
