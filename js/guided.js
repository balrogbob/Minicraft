// (next D) The guided start: a small card that walks a new player through their first ten minutes or so, one
// step at a time, plus one-off tips at the moments they matter (the first dusk, the first time you're hungry,
// low on air, hurt, or somewhere dark). main.js builds the context each second; this file only decides.
//
// ctx: { touch, doubleTap, key(action), hasAny(test on an item's name), achieved(id), hasTable, hasPick, hasStonePick, hasCobble, hasTorch, moved, guideOpened,
//        hunger, health, air, dusk, dark, day }

export const STEPS = [
  {
    id: 'walk',
    text: (c) => c.touch ? 'Drag on the left side of the screen to walk, and on the right side to look around.' : `Walk with ${['forward', 'left', 'back', 'right'].map(c.key).join(' ')}, and move the mouse to look around. ${c.key('jump')} jumps.`,
    done: (c) => c.moved >= 6,
  },
  {
    id: 'log',
    text: (c) => c.touch ? `Find a tree. ${c.doubleTap ? 'Double-tap its trunk and keep holding' : 'Hold on its trunk'} to chop it, then walk over the log to pick it up.` : 'Find a tree. Hold the left mouse button on its trunk to chop it, then walk over the log to pick it up.',
    done: (c) => c.achieved('log') || c.hasAny((n) => /\bLog$/.test(n)),
  },
  {
    id: 'planks',
    text: (c) => `Open your inventory (${c.touch ? 'tap 🎒' : `press ${c.key('inventory')}`}) and turn your logs into planks.`,
    done: (c) => c.hasAny((n) => /Planks$/.test(n)) || c.achieved('table'),
  },
  {
    id: 'table',
    text: () => 'Make a crafting table from 4 planks, and put it down on the ground.',
    done: (c) => c.achieved('table') || c.hasTable,
  },
  {
    id: 'pick',
    text: (c) => `Open the crafting table (${c.touch ? 'tap it' : 'right-click it'}). Make sticks, then a wooden pickaxe.`,
    done: (c) => c.hasPick || c.hasStonePick || c.achieved('stonepick'),
  },
  {
    id: 'stone',
    text: () => 'Hold the pickaxe and dig down into the grey stone to collect cobblestone.',
    done: (c) => c.hasCobble || c.hasStonePick || c.achieved('stonepick'),
  },
  {
    id: 'stonepick',
    text: () => 'Make a stone pickaxe at the crafting table. It digs faster, and can mine iron.',
    done: (c) => c.hasStonePick || c.achieved('stonepick'),
  },
  {
    id: 'torch',
    text: () => 'Look for coal ore (stone with black spots) and make torches from coal and sticks. Creatures shy away from the light.',
    done: (c) => c.hasTorch,
  },
  {
    id: 'guide',
    text: (c) => `That's the start! Open the guidebook (${c.touch ? 'tap 📖' : `press ${c.key('guidebook')}`}) for more goals to work towards.`,
    done: (c) => c.guideOpened,
  },
];

// one-off tips, each shown once per world, while the guided start is on and for its first few days
export const TIPS = [
  { id: 'dusk', when: (c) => c.dusk, text: () => 'Night is coming. Creatures come out in the dark: stay by your torches, or wall yourself in until morning.' },
  { id: 'hungry', when: (c) => c.hunger <= 8, text: (c) => `You're getting hungry. Hold some food and ${c.touch ? 'tap' : 'right-click'} to eat: apples, berries, fish and cooked meat all help.` },
  { id: 'hurt', when: (c) => c.health <= 10, text: () => 'You\'re hurt. Your health comes back by itself while your food bar is fairly full.' },
  { id: 'air', when: (c) => c.air <= 6, text: (c) => `Running out of air! Swim up (${c.touch ? 'hold ⤒' : `hold ${c.key('jump')}`}) before it's gone.` },
  { id: 'dark', when: (c) => c.dark, text: () => 'It\'s dark down here. Put down torches to see, and to keep creatures from appearing.' },
];
export const TIP_DAYS = 3; // tips stop after this many days

export const freshGuided = () => ({ step: 0, tips: [] });
export const finishedGuided = () => ({ step: STEPS.length, tips: [] });
export function cleanGuided(g) {
  if (!g || typeof g !== 'object') return null;
  return { step: Math.max(0, Math.min(STEPS.length, g.step | 0)), tips: Array.isArray(g.tips) ? g.tips.filter((t) => TIPS.some((x) => x.id === t)) : [] };
}

// Advance through any steps already done (several can be at once), and pick a tip to show.
// Returns { step: the step now shown or null when all done, finished: true the moment the last one is done, tip }
export function tickGuided(g, c) {
  let finished = false;
  while (g.step < STEPS.length && STEPS[g.step].done(c)) { g.step++; if (g.step === STEPS.length) finished = true; }
  let tip = null;
  if (c.day <= TIP_DAYS) {
    for (const t of TIPS) {
      if (g.tips.includes(t.id) || !t.when(c)) continue;
      g.tips.push(t.id);
      tip = t.text(c);
      break;
    }
  }
  return { step: g.step < STEPS.length ? STEPS[g.step] : null, finished, tip };
}
