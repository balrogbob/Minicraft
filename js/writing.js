// (E2) Writing and music: what's written in a book, or played onto a music roll, as a "doc". A finished book or
// roll never changes, so each is known by a short hash of what's in it: the item only carries that hash (as its
// `doc`), and the doc itself is kept once, in the world's save (and, playing together, by the server, which
// checks the hash, so nobody can change a book another player wrote). Shared by the game and the server.
//
//   a book: { k: 'b', t: title, a: author, p: [page text, ...] }
//   a roll: { k: 'r', t: title, a: author, i: instrument, n: [[time in hundredths of a second, note], ...] }
//   (F3) a blueprint: { k: 'p', t: name, a: author, c: the build, as a code (see blueprints.js) }
//   (F5) a chart: { k: 'm', t: name, a: author, e: [explored chunk keys], w: [[x, y, z, waypoint name], ...], l: locked }
//
// A note is a semitone above NOTE_LOW (so 0..NOTE_SPAN-1).

export const MAX_PAGES = 16, PAGE_CHARS = 480, TITLE_CHARS = 32, AUTHOR_CHARS = 20;
export const MAX_NOTES = 800, MAX_TIME = 18000; // (3 minutes)
export const NOTE_LOW = 48, NOTE_SPAN = 37; // C3 .. C6
export const DOC_RE = /^[0-9a-f]{16}$/;
export const MAX_BP_CODE = 56000; // (as MAX_CODE in blueprints.js)
export const MAX_CHART = 6000, CHART_MARKS = 12; // (F5) the land a chart holds, in chunks, and its waypoints

// Instruments: the ones you can hold and play, and the sounds a note block makes over different blocks.
export const INSTRUMENTS = ['lute', 'flute', 'drum', 'bells', 'harp', 'bass', 'chime', 'marimba', 'horn'];
export const INSTRUMENT_NAMES = { lute: 'Lute', flute: 'Flute', drum: 'Drum', bells: 'Bells', harp: 'Harp', bass: 'Bass', chime: 'Chimes', marimba: 'Marimba', horn: 'Horn' };

const clip = (s, n) => String(s ?? '').replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '').slice(0, n);

// A doc, checked over (from a save, another player or the server): a clean copy, or null if it isn't one.
export function cleanDoc(d) {
  if (!d || typeof d !== 'object') return null;
  const t = clip(d.t, TITLE_CHARS).trim(), a = clip(d.a, AUTHOR_CHARS).trim();
  if (d.k === 'b') {
    if (!Array.isArray(d.p)) return null;
    const p = d.p.slice(0, MAX_PAGES).map((x) => clip(x, PAGE_CHARS));
    return p.length ? { k: 'b', t, a, p } : null;
  }
  if (d.k === 'p') {
    if (typeof d.c !== 'string' || d.c.length > MAX_BP_CODE || !/^MCBP-[A-Za-z0-9_-]+$/.test(d.c)) return null;
    return { k: 'p', t, a, c: d.c };
  }
  if (d.k === 'm') {
    if (!Array.isArray(d.e) || !Array.isArray(d.w)) return null;
    const e = [...new Set(d.e.slice(0, MAX_CHART).filter((k) => Number.isInteger(k)))];
    const w = d.w.slice(0, CHART_MARKS).filter((m) => Array.isArray(m) && m.slice(0, 3).every(Number.isFinite)).map(([x, y, z, n]) => [Math.round(x), Math.round(y), Math.round(z), clip(n, 16)]);
    return { k: 'm', t, a, e, w, l: !!d.l };
  }
  if (d.k === 'r') {
    if (!Array.isArray(d.n)) return null;
    const i = INSTRUMENTS.includes(d.i) ? d.i : 'lute';
    const n = [];
    let last = 0;
    for (const e of d.n.slice(0, MAX_NOTES)) {
      if (!Array.isArray(e)) continue;
      const tt = Math.round(+e[0]), m = Math.round(+e[1]);
      if (!(tt >= last && tt <= MAX_TIME) || !(m >= 0 && m < NOTE_SPAN)) continue;
      n.push([tt, m]); last = tt;
    }
    return n.length ? { k: 'r', t, a, i, n } : null;
  }
  return null;
}

// FNV-1a, 64 bits (as two 32-bit halves), over the doc written out in a fixed order: 16 hex digits.
export function hashDoc(d) {
  const s = JSON.stringify(d.k === 'b' ? [d.k, d.t, d.a, d.p] : d.k === 'p' ? [d.k, d.t, d.a, d.c] : d.k === 'm' ? [d.k, d.t, d.a, d.e, d.w, d.l] : [d.k, d.t, d.a, d.i, d.n]);
  let h1 = 0x811c9dc5, h2 = 0xcbf29ce4;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ c ^ (h1 >>> 7), 0x01000193) >>> 0;
  }
  return h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0');
}

// For copying a stack's details: { doc } if it carries one, or nothing.
export const docProp = (s) => (typeof s?.doc === 'string' && DOC_RE.test(s.doc) ? { doc: s.doc } : {});

// How long a roll plays, in seconds.
export const rollLength = (d) => (d?.n?.length ? d.n[d.n.length - 1][0] / 100 + 1 : 0);

// A book being written (in a Book and Quill: kept with the item, like a journal): { t, p: [pages] }
export function cleanDraft(v) {
  if (!v || typeof v !== 'object') return { t: '', p: [''] };
  const p = (Array.isArray(v.p) ? v.p : ['']).slice(0, MAX_PAGES).map((x) => clip(x, PAGE_CHARS));
  return { t: clip(v.t, TITLE_CHARS), p: p.length ? p : [''] };
}

// Books found in the world: a few old stories, in ruins, lost halls and shipwrecks.
export const LORE = [
  { k: 'b', t: 'Notes on the Deep', a: 'A Delver', p: [
    'Day one below the old floor. The stone here is warm, and the dark is not empty. Something clicks in the far halls when the lamps go low.',
    'The glowmoss eats nothing and asks for nothing. Where it grows, the walls breathe slowly. I have started sleeping beside it.',
    'Found a hall today, older than any village up above. Its keeper stands at the shrine and does not move until you cross the threshold.',
    'If you are reading this, turn back before the lamps fail. Or bring more lamps. I wish I had brought more lamps.',
  ] },
  { k: 'b', t: 'The Salt Road', a: 'Mara of the Isles', p: [
    'They say the great sea has no far shore. I have sailed it for thirty years and I say it has a hundred, and each one is a stranger to the last.',
    'Keep the wind on your shoulder and your water barrel full. Trust the harbourmasters, but count your pearls twice.',
    'When the water turns dark and smooth and the gulls go quiet, steer away. Whatever coils under it has no love for hulls.',
  ] },
  { k: 'b', t: 'A Farmer\'s Almanac', a: 'Old Wren', p: [
    'Spring: plant everything. Summer: water everything. Autumn: argue with the crows. Winter: sit by the fire and tell lies about the harvest.',
    'Never plant the same crop in the same field twice running. The soil sulks.',
    'Bees are better neighbours than most people. Feed them flowers and they will forgive you anything.',
  ] },
  { k: 'b', t: 'Songs Without Words', a: 'The Wandering Bard', p: [
    'Every village has a tune, if you listen. The smithy keeps the beat, the well keeps the drone, and the children carry the melody wherever they run.',
    'A note block remembers its pitch until you tap it again. Set a row of them in order, run a wire past, and the whole street will sing.',
    'Play softly at night. The creatures do not care for music, but the neighbours care even less for being woken.',
  ] },
  { k: 'b', t: 'Of Stars That Fall', a: 'An Unknown Hand', p: [
    'It came down in the year the river froze, a light brighter than noon, and where it struck the stone turned to glass.',
    'Those who went to see it came back quiet. They spoke of a shape in the crater that watched the sky as if waiting to go home.',
  ] },
];
export const LORE_DOCS = LORE.map((d) => [hashDoc(d), d]);
