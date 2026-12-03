// (v48) Builds chunk meshes off the main thread: see MeshPool in world.js and meshJob in mesher.js.
import { meshJob, resultBuffers } from './mesher.js';
import { BLOCKS } from './blocks.js';

self.onmessage = (e) => {
  const job = e.data;
  if (job.blocks) { for (const [id, def] of job.blocks) BLOCKS[id] = def; return; } // (E8: blocks added by mods)
  try {
    const r = meshJob(job);
    r.seq = job.seq; r.key = job.key;
    self.postMessage(r, resultBuffers(r));
  } catch (err) {
    self.postMessage({ seq: job.seq, key: job.key, error: String(err?.stack ?? err) });
  }
};
