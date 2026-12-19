// (F7) Clothes: four slots (hat, coat, legs, feet) worn over your armour. They're only for looks: the armour under
// them still counts. Each piece is an item (CLOTHES + its index in CLOTH_STYLES) whose colour travels with the stack
// (its `dye`, a dye colour 0..9; with none, the piece's own colour). They're made at a loom from wool and dye, and
// recoloured there or with a loaded paint roller; the village workers' own clothes are bought from them. A banner in
// the coat slot is worn as a cape. The shapes below are drawn by the Avatar (held.js) and on armour stands (frames.js).

export const CLOTHES = 3455; // 3455..3486
export const CLOTH_SLOTS = [
  { key: 'hat', name: 'Hat', icon: '🎩' },
  { key: 'coat', name: 'Coat', icon: '🧥' },
  { key: 'legs', name: 'Legs', icon: '👗' },
  { key: 'feet', name: 'Feet', icon: '👞' },
];
// slot; the colour it's made in when not dyed (a dye index), or a fixed `tint`; wool it takes at the loom (job
// pieces aren't made there: `job` is who sells them)
export const CLOTH_STYLES = [
  { key: 'brimmed', name: 'Brimmed Hat', slot: 0, dye: 1, wool: 2 },
  { key: 'woolly', name: 'Woolly Hat', slot: 0, dye: 2, wool: 1 },
  { key: 'hood', name: 'Hood', slot: 0, dye: 5, wool: 2 },
  { key: 'flowers', name: 'Flower Crown', slot: 0, dye: 9, wool: 0, flowers: 3 },
  { key: 'cap', name: 'Cap', slot: 0, dye: 7, wool: 1 },
  { key: 'tophat', name: 'Top Hat', slot: 0, dye: 1, wool: 3 },
  { key: 'longcoat', name: 'Long Coat', slot: 1, dye: 7, wool: 5 },
  { key: 'jacket', name: 'Short Jacket', slot: 1, dye: 2, wool: 3 },
  { key: 'apron', name: 'Apron', slot: 1, dye: 0, wool: 2 },
  { key: 'cloak', name: 'Cloak', slot: 1, dye: 5, wool: 4 },
  { key: 'waistcoat', name: 'Waistcoat', slot: 1, dye: 8, wool: 2 },
  { key: 'robe', name: 'Robe', slot: 1, dye: 6, wool: 6 },
  { key: 'trousers', name: 'Trousers', slot: 2, dye: 7, wool: 3 },
  { key: 'shorts', name: 'Shorts', slot: 2, dye: 5, wool: 2 },
  { key: 'skirt', name: 'Skirt', slot: 2, dye: 9, wool: 2 },
  { key: 'longskirt', name: 'Long Skirt', slot: 2, dye: 8, wool: 3 },
  { key: 'breeches', name: 'Breeches', slot: 2, dye: 4, wool: 2 },
  { key: 'kilt', name: 'Kilt', slot: 2, dye: 2, wool: 2 },
  { key: 'boots', name: 'Boots', slot: 3, dye: 1, wool: 2 },
  { key: 'sandals', name: 'Sandals', slot: 3, dye: 3, wool: 1 },
  { key: 'clogs', name: 'Clogs', slot: 3, dye: 4, wool: 1 },
  { key: 'slippers', name: 'Slippers', slot: 3, dye: 9, wool: 1 },
  { key: 'tallboots', name: 'Tall Boots', slot: 3, dye: 1, wool: 3 },
  { key: 'shoes', name: 'Shoes', slot: 3, dye: 2, wool: 1 },
  // the village workers' clothes, bought from them
  { key: 'straw', name: 'Straw Hat', slot: 0, tint: 0xd8b860, job: 'farmer' },
  { key: 'chef', name: 'Chef\'s Hat', slot: 0, tint: 0xf4f0e8, job: 'cook' },
  { key: 'goggles', name: 'Mechanic\'s Goggles', slot: 0, tint: 0x5a4030, job: 'mechanic' },
  { key: 'smithapron', name: 'Smith\'s Apron', slot: 1, tint: 0x2a2420, job: 'blacksmith', shape: 'apron' },
  { key: 'clericrobe', name: 'Cleric\'s Robe', slot: 1, tint: 0x7a3a8a, job: 'cleric', shape: 'robe' },
  { key: 'navycoat', name: 'Harbourmaster\'s Coat', slot: 1, tint: 0x24345a, job: 'harbourmaster', shape: 'longcoat', trim: 0xd8b040 },
  { key: 'tabard', name: 'Guard\'s Tabard', slot: 1, tint: 0x9a2a2a, job: 'guard' },
  { key: 'fisherboots', name: 'Fisher\'s Boots', slot: 3, tint: 0xd8b830, job: 'fisher', shape: 'tallboots' },
];
export const isClothes = (id) => id >= CLOTHES && id < CLOTHES + CLOTH_STYLES.length;
export const clothStyle = (id) => (isClothes(id) ? CLOTH_STYLES[id - CLOTHES] : null);
export const clothSlot = (id) => clothStyle(id)?.slot ?? -1;

const hex = (rgb) => (rgb[0] << 16) | (rgb[1] << 8) | rgb[2];
// A worn piece's colour as 0xrrggbb: its dye, else its own colour. `colors` is blocks.js COLORS.
export function clothColour(id, dye, colors) {
  const st = clothStyle(id);
  if (!st) return 0x808080;
  if (Number.isInteger(dye) && dye >= 0 && dye < colors.length) return hex(colors[dye].rgb);
  return st.tint ?? hex(colors[st.dye ?? 0].rgb);
}
const shade = (c, k) => (Math.round(((c >> 16) & 255) * k) << 16) | (Math.round(((c >> 8) & 255) * k) << 8) | Math.round((c & 255) * k);

// The boxes of a piece, each [part, [w, h, d], colour, [x, y, z]], in the Avatar's parts' own frames (head, body,
// armL/armR, legL/legR; see Avatar.setLook). The avatar faces -z.
export function clothBoxes(id, c) {
  const st = clothStyle(id);
  if (!st) return [];
  const t = st.trim ?? shade(c, 0.62), out = [];
  const add = (part, size, col, pos) => out.push([part, size, col, pos]);
  const both = (side, size, col, pos) => { for (const p of side) add(p, size, col, pos); };
  const ARMS = ['armL', 'armR'], LEGS = ['legL', 'legR'];
  switch (st.shape ?? st.key) {
    // hats
    case 'brimmed': case 'straw':
      add('head', [0.68, 0.04, 0.68], c, [0, 0.43, 0]); add('head', [0.46, 0.18, 0.46], c, [0, 0.53, 0]); add('head', [0.47, 0.05, 0.47], t, [0, 0.47, 0]); break;
    case 'woolly':
      add('head', [0.47, 0.2, 0.47], c, [0, 0.44, 0]); add('head', [0.48, 0.07, 0.48], t, [0, 0.35, 0]); add('head', [0.11, 0.11, 0.11], 0xf0f0ea, [0, 0.6, 0]); break;
    case 'hood':
      add('head', [0.5, 0.12, 0.5], c, [0, 0.47, 0]); add('head', [0.5, 0.44, 0.1], c, [0, 0.24, 0.23]);
      add('head', [0.06, 0.38, 0.46], c, [-0.245, 0.28, 0.01]); add('head', [0.06, 0.38, 0.46], c, [0.245, 0.28, 0.01]);
      add('head', [0.44, 0.04, 0.04], t, [0, 0.41, -0.235]); break;
    case 'flowers':
      add('head', [0.47, 0.04, 0.47], 0x4a8a3a, [0, 0.45, 0]);
      for (let k = 0; k < 8; k++) {
        const a = k / 8 * Math.PI * 2;
        add('head', [0.08, 0.07, 0.08], k % 2 ? c : 0xf0e060, [Math.sin(a) * 0.22, 0.49, Math.cos(a) * 0.22]);
      }
      break;
    case 'cap':
      add('head', [0.46, 0.12, 0.46], c, [0, 0.45, 0]); add('head', [0.32, 0.03, 0.2], t, [0, 0.41, -0.31]); break;
    case 'tophat':
      add('head', [0.58, 0.03, 0.58], c, [0, 0.43, 0]); add('head', [0.36, 0.36, 0.36], c, [0, 0.62, 0]); add('head', [0.37, 0.06, 0.37], t, [0, 0.48, 0]); break;
    case 'chef':
      add('head', [0.46, 0.1, 0.46], c, [0, 0.45, 0]); add('head', [0.52, 0.22, 0.52], c, [0, 0.6, 0]); break;
    case 'goggles':
      add('head', [0.46, 0.06, 0.46], c, [0, 0.33, 0]);
      for (const x of [-0.09, 0.09]) { add('head', [0.12, 0.1, 0.04], 0x8a6a3a, [x, 0.33, -0.23]); add('head', [0.08, 0.06, 0.02], 0x9fd8e8, [x, 0.33, -0.252]); }
      break;
    // coats
    case 'longcoat':
      add('body', [0.54, 0.7, 0.31], c, [0, 1.09, 0]); add('body', [0.54, 0.36, 0.31], c, [0, 0.58, 0.02]);
      add('body', [0.04, 0.9, 0.02], t, [0, 0.9, -0.165]); both(ARMS, [0.21, 0.6, 0.24], c, [0, -0.27, 0]); both(ARMS, [0.22, 0.05, 0.25], t, [0, -0.55, 0]); break;
    case 'jacket':
      add('body', [0.54, 0.58, 0.31], c, [0, 1.13, 0]); add('body', [0.08, 0.3, 0.02], t, [-0.08, 1.26, -0.165]); add('body', [0.08, 0.3, 0.02], t, [0.08, 1.26, -0.165]);
      both(ARMS, [0.21, 0.5, 0.24], c, [0, -0.22, 0]); break;
    case 'apron':
      add('body', [0.44, 0.84, 0.03], c, [0, 0.94, -0.155]); add('body', [0.52, 0.04, 0.3], t, [0, 0.98, 0]); add('body', [0.06, 0.2, 0.03], t, [0, 1.3, -0.155]); break;
    case 'cloak':
      add('body', [0.62, 1.15, 0.06], c, [0, 0.83, 0.18]); add('body', [0.62, 0.08, 0.34], c, [0, 1.41, 0.01]); add('body', [0.08, 0.08, 0.03], 0xd8b040, [0, 1.36, -0.17]); break;
    case 'waistcoat':
      add('body', [0.53, 0.54, 0.3], c, [0, 1.12, 0]);
      for (const y of [1.25, 1.12, 0.99]) add('body', [0.04, 0.04, 0.02], 0xd8b040, [0, y, -0.16]);
      break;
    case 'robe': case 'clericrobe':
      add('body', [0.54, 0.7, 0.31], c, [0, 1.09, 0]); add('body', [0.58, 0.74, 0.36], c, [0, 0.4, 0]); add('body', [0.55, 0.05, 0.32], t, [0, 0.79, 0]);
      both(ARMS, [0.24, 0.55, 0.26], c, [0, -0.25, 0]); break;
    case 'tabard':
      add('body', [0.4, 0.9, 0.03], c, [0, 0.92, -0.155]); add('body', [0.4, 0.9, 0.03], c, [0, 0.92, 0.155]);
      add('body', [0.52, 0.06, 0.32], 0xd8b040, [0, 0.82, 0]); add('body', [0.14, 0.14, 0.02], 0xe8e8e0, [0, 1.15, -0.172]); break;
    // legs
    case 'trousers':
      both(LEGS, [0.25, 0.6, 0.27], c, [0, -0.3, 0]); add('body', [0.52, 0.07, 0.3], t, [0, 0.79, 0]); break;
    case 'shorts':
      both(LEGS, [0.25, 0.3, 0.27], c, [0, -0.15, 0]); add('body', [0.52, 0.07, 0.3], t, [0, 0.79, 0]); break;
    case 'skirt':
      add('body', [0.56, 0.36, 0.34], c, [0, 0.62, 0]); add('body', [0.52, 0.06, 0.3], t, [0, 0.79, 0]); break;
    case 'longskirt':
      add('body', [0.58, 0.72, 0.37], c, [0, 0.44, 0]); add('body', [0.52, 0.06, 0.3], t, [0, 0.79, 0]); break;
    case 'breeches':
      both(LEGS, [0.26, 0.46, 0.28], c, [0, -0.23, 0]); both(LEGS, [0.265, 0.05, 0.285], t, [0, -0.45, 0]); add('body', [0.52, 0.07, 0.3], t, [0, 0.79, 0]); break;
    case 'kilt':
      add('body', [0.56, 0.36, 0.34], c, [0, 0.62, 0]); add('body', [0.565, 0.04, 0.345], t, [0, 0.66, 0]); add('body', [0.565, 0.04, 0.345], t, [0, 0.54, 0]);
      add('body', [0.04, 0.36, 0.345], t, [0.12, 0.62, 0]); break;
    // feet
    case 'boots':
      both(LEGS, [0.26, 0.26, 0.31], c, [0, -0.63, -0.015]); both(LEGS, [0.265, 0.04, 0.315], t, [0, -0.52, -0.015]); break;
    case 'sandals':
      both(LEGS, [0.25, 0.04, 0.3], t, [0, -0.745, -0.015]); both(LEGS, [0.255, 0.03, 0.29], c, [0, -0.67, -0.015]); break;
    case 'clogs':
      both(LEGS, [0.26, 0.15, 0.35], c, [0, -0.685, -0.045]); break;
    case 'slippers':
      both(LEGS, [0.25, 0.1, 0.3], c, [0, -0.71, -0.02]); both(LEGS, [0.09, 0.07, 0.04], 0xf0f0ea, [0, -0.66, -0.175]); break;
    case 'tallboots': case 'fisherboots':
      both(LEGS, [0.26, 0.44, 0.31], c, [0, -0.54, -0.015]); both(LEGS, [0.27, 0.05, 0.315], t, [0, -0.34, -0.015]); break;
    case 'shoes':
      both(LEGS, [0.25, 0.13, 0.3], c, [0, -0.69, -0.02]); both(LEGS, [0.07, 0.05, 0.02], 0xd8b040, [0, -0.66, -0.172]); break;
  }
  return out;
}

// What's worn, for the look others see: { clothes: [[n, dye] or 0] x 4, cape: banner design or undefined }, from
// the four slots' stacks. A banner in the coat slot is a cape.
export function lookClothes(slots, BANNER) {
  const clothes = [0, 1, 2, 3].map((k) => { const s = slots[k]; return s && isClothes(s.id) ? [s.id - CLOTHES, Number.isInteger(s.dye) ? s.dye : -1] : 0; });
  const coat = slots[1];
  return { clothes, cape: coat?.id === BANNER ? coat.pat ?? '0' : undefined };
}
// The same, checked (from another player, or a save): bad entries are dropped.
export function cleanClothes(l) {
  const clothes = [0, 1, 2, 3].map((k) => {
    const e = l?.clothes?.[k];
    if (!Array.isArray(e)) return 0;
    const n = e[0] | 0, dye = e[1] | 0;
    return n >= 0 && n < CLOTH_STYLES.length && CLOTH_STYLES[n].slot === k ? [n, dye >= 0 && dye < 10 ? dye : -1] : 0;
  });
  const cape = typeof l?.cape === 'string' && l.cape.length <= 64 && !clothes[1] ? l.cape : undefined;
  return { clothes, cape };
}
