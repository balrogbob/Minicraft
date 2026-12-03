// (E8) Loads the mods you've added (Menu → Mods) before the game itself starts, so their blocks and items are
// there from the beginning. main.js imports this first.
import { loadMods } from './mods.js';

await loadMods();
