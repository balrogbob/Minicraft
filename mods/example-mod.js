// An example Minicraft mod. Add it in the game with Menu → Mods → "The example mod", then reload.
// It shows each part of the mod API: a block, an item, recipes, events and a chat command.
// See "Making mods" in the README for everything `mc` can do.
export default {
  name: 'Example Mod',
  version: '1.0',
  setup(mc) {
    // A block that gives off light. Colours can be '#rrggbb', or 16 rows of letters with a palette.
    mc.addBlock('glow_stone', {
      name: 'Glow Stone',
      texture: {
        pixels: [
          'aaaabaaaaaabaaaa', 'abbbbbaaabbbbbaa', 'abccbbaaabccbbaa', 'abccbaaaabccbaaa',
          'abbbaaabbbbaaaab', 'aaaaaabbccbbaaab', 'aaaaaabcccbaaaaa', 'abbbaabbcbbaaaaa',
          'bbcbbaaabbaaabbb', 'bcccbaaaaaaabccb', 'bbcbbaaabbbaabbb', 'abbbaaabccbaaaaa',
          'aaaaaaabccbaaaaa', 'aabbbaaabbaabbba', 'abccbaaaaaabccba', 'aabbaaaabaaabbaa',
        ],
        palette: { a: '#c9a046', b: '#f2d36b', c: '#fff6c0' },
      },
      light: 13,
      hardness: 1.2,
      tool: 'pick',
      sound: 'glass',
      // Tap it with an empty hand to see how bright it is.
      onTap(block) {
        if (block.held) return false; // (holding something: carry on as usual)
        mc.toast('The Glow Stone hums softly');
        return true;
      },
    });
    mc.addRecipe({ make: ['Glow Stone', 2], from: [['Cobblestone', 2], ['Torch', 1]] });

    // An item: a wand that, used, lifts you up onto the top of the column you're standing in.
    mc.addItem('sky_wand', {
      name: 'Sky Wand',
      stack: 1,
      about: 'Use it to rise to the top of where you are.',
      icon: {
        pixels: [
          '................', '............w...', '...........wyw..', '............w...',
          '..........s.....', '.........s......', '........s.......', '.......s........',
          '......s.........', '.....s..........', '....s...........', '...s............',
          '..s.............', '................', '................', '................',
        ],
        palette: { s: '#8a5a2b', w: '#ffffff', y: '#ffe066' },
      },
      onUse() {
        const top = mc.world.top(mc.player.x, mc.player.z);
        if (top == null) return false;
        mc.player.teleport(Math.floor(mc.player.x) + 0.5, top + 1, Math.floor(mc.player.z) + 0.5);
        mc.toast('Up you go!');
        return false; // (true would use one up)
      },
    });
    mc.addRecipe({ make: ['Sky Wand', 1], from: [['Stick', 1], ['Glow Stone', 1]], table: true });

    // A food made from the mod's own things.
    mc.addItem('glow_toast', { name: 'Glow Toast', food: 6, color: '#e0a040' });
    mc.addRecipe({ make: ['Glow Toast', 1], from: [['Bread', 1], ['Glow Stone', 1]] });

    // A chat command: type /heal in the chat (T).
    mc.command('heal', () => {
      mc.player.health = 20;
      mc.player.hunger = 20;
      return 'All better';
    }, '(fills your health and hunger)');
    mc.command('where', () => `You are at ${Math.floor(mc.player.x)}, ${Math.floor(mc.player.y)}, ${Math.floor(mc.player.z)} on day ${mc.world.day}`);

    // Events.
    mc.on('morning', (day) => mc.toast(`Good morning! Day ${day}`));
    let placed = 0;
    mc.on('blockPlaced', (b) => {
      if (b.id === mc.find('Glow Stone') && ++placed === 10) mc.toast('Ten Glow Stones: the night is yours');
    });
  },
};
