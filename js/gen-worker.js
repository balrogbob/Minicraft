// (F2) Makes land off the main thread, and lights it: see GenPool in world.js. The generator here is set up just like the game's
// (the same seed, and the same layout calls, replayed), so a chunk made here is the same, block for block.
import { Generator } from './terrain.js';
import { lightAlone } from './light.js';

let gen = null;
self.onmessage = (e) => {
  const m = e.data;
  if (m.setup) {
    gen = new Generator(m.setup.seed, m.setup.tall);
    for (const [name, args] of m.setup.calls) gen[name](...args);
    return;
  }
  try {
    const data = m.y0 ? gen.generateDeep(m.cx, m.cz) : m.hush ? gen.generateHush(m.cx, m.cz) : gen.generateChunk(m.cx, m.cz);
    const light = lightAlone(data, m.y0 < 0); // ((F2) and its light, as far as it goes by itself: see light.js)
    self.postMessage({ key: m.key, data, light }, [data.buffer, light.light.buffer, light.tint.buffer, light.sky.buffer]);
  } catch (err) {
    self.postMessage({ key: m.key, error: String(err?.stack ?? err) });
  }
};
