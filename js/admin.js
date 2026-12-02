// (E1) Server admin rules shared by the server (server/server.js) and the game: protected areas, and which
// block changes count as using something (opening a door) rather than building or digging.
//
// An area is { name, x, z, r, allow: [names] }: a circle r blocks across from (x, z), from the bottom of the world
// to the top. In one, only operators and the players on its allow list may place or break blocks; anyone may
// still use doors, gates, levers and the like.

export const MAX_AREAS = 64, MAX_RADIUS = 2000;

export const lower = (s) => String(s ?? '').toLowerCase();

// The protected area at (x, z) that `name` may not build in, or null where they may.
export function blockedBy(areas, x, z, name, op = false) {
  if (op || !Array.isArray(areas)) return null;
  const me = lower(name);
  for (const a of areas) {
    if ((x - a.x) ** 2 + (z - a.z) ** 2 > a.r * a.r) continue;
    if (!(a.allow ?? []).some((n) => lower(n) === me)) return a;
  }
  return null;
}

// The block a placed variant belongs to (an open door to the door, a mounted torch to the torch).
const root = (BLOCKS, id) => (id && BLOCKS[id] ? BLOCKS[id].variantOf || BLOCKS[id].doorBase || id : id);

// Is changing `was` (or an unknown block, when was is undefined) to `now` just using it, as with a door, a gate,
// a trapdoor or a lever? Both must be the same kind of thing, and something that has more than one state.
export function isUse(BLOCKS, was, now) {
  if (!now || !BLOCKS[now]) return false;
  const r = root(BLOCKS, now);
  const many = BLOCKS[now].variantOf || BLOCKS[now].doorBase || BLOCKS[r + 1]?.variantOf === r;
  if (!many || BLOCKS[r]?.liquid || BLOCKS[now].liquid) return false;
  return was === undefined || (was !== 0 && root(BLOCKS, was) === r);
}

// "30m", "2h", "3d" or a bare number of minutes, as milliseconds; null if it isn't a time
export function parseSpan(s) {
  const m = /^(\d{1,5})([mhd]?)$/i.exec(String(s ?? ''));
  if (!m) return null;
  return +m[1] * { '': 60e3, m: 60e3, h: 3600e3, d: 86400e3 }[m[2].toLowerCase()];
}
export function spanText(ms) {
  const m = Math.ceil(ms / 60e3);
  if (m < 120) return `${m} minute${m === 1 ? '' : 's'}`;
  const h = Math.round(m / 60);
  return h < 48 ? `${h} hours` : `${Math.round(h / 24)} days`;
}
