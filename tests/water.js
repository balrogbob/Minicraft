// (F10) Water in sixteen levels, and the tide.
// - A source is level 16 and running water a level lower each block out, so it runs 15 blocks; it's drawn in
//   sixteenths, and drains away when the source is taken. Running water saved in the old eight levels runs on.
// - At high tide the sea within 64 blocks of the shore rises a block (all of a small lake), running out over the
//   beach a level lower each block; nowhere else changes, nothing is left out of the drawing, and none of it is a
//   change to the world (it isn't saved or sent). At low tide it all goes, old tide water from a save included.
// - It floods through plants, bushes, leaves and lily pads, which stay, standing in it: drawn with the water round
//   them, swum in, the tide left behind when one is broken, and a plant set in the tide flooded.
// - A server drops tide water kept by older versions.
const path = require('path');
const fs = require('fs');
const os = require('os');
const { spawn } = require('child_process');
const { check, done, launch, openGame } = require('./lib');

(async () => {
  // ---------- a server drops the tide older versions kept ----------
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mc-water-'));
  const data = path.join(dir, 'world.json');
  fs.writeFileSync(data, JSON.stringify({ seed: 5, tall: true, edits: { '1,57,1': 1947, '2,57,2': 1970, '3,60,3': 1 } }));
  const srv = spawn(process.execPath, [path.resolve(__dirname, '../server/server.js')], { env: { ...process.env, DATA: data, PORT: '8197' } });
  let log = '';
  srv.stdout.on('data', (d) => { log += d; });
  for (let i = 0; i < 50 && !/Loaded/.test(log); i++) await new Promise((r) => setTimeout(r, 100));
  srv.kill();
  fs.rmSync(dir, { recursive: true, force: true });
  check('a server drops the tide water older versions kept', /seed 5, 1 changed blocks/.test(log), log.trim());

  const browser = await launch();
  const page = await openGame(browser, { seed: 4242 });
  check('the game starts with no errors', page.errors.length === 0, page.errors);

  // ---------- the blocks ----------
  const defs = await page.evaluate(async () => {
    const B = await import('./js/blocks.js');
    const flows = []; for (let l = 1; l < 16; l++) flows.push(B.flowId(l));
    return {
      levels: B.WATER_LEVELS, source: B.waterLevel(B.WATER), fall: B.waterLevel(B.WATER_FALL),
      flows: flows.map((id) => [B.isWaterId(id), B.isFlowing(id), B.waterLevel(id), B.BLOCKS[id]?.name]),
      old: [0, 1, 2, 3, 4, 5, 6].map((k) => [B.isFlowing(B.OLD_FLOW + k), B.waterLevel(B.OLD_FLOW + k)]),
      tide: [B.isWaterId(B.TIDE_WATER), B.isFlowing(B.TIDE_WATER), B.waterLevel(B.TIDE_WATER), B.isTide(B.TIDE_FLOW + 14), B.waterLevel(B.TIDE_FLOW + 4), B.isWetId(B.TIDE_WATER), B.BLOCKS[B.TIDE_WATER].drop],
    };
  });
  check('sixteen levels: a source is 16, running water 1 to 15', defs.levels === 16 && defs.source === 16 && defs.fall === 16 &&
    defs.flows.every(([w, f, l, name], i) => w && f && l === i + 1 && name === 'Water'), defs);
  check('running water saved in the old eight levels reads as the nearest new level', defs.old.every(([f, l], k) => f && l === 2 * (k + 1)), defs.old);
  check('tide water is water, of its own (not running water), and drops nothing', defs.tide.join() === 'true,false,16,true,5,false,0', defs.tide);

  // ---------- running water: 15 blocks, a level lower each ----------
  const run = await page.evaluate(async () => {
    const m = window.minicraft, w = m.world, B = await import('./js/blocks.js');
    const p = m.player.pos, x0 = Math.floor(p.x), z0 = Math.floor(p.z), y = 118;
    for (let dz = -20; dz <= 20; dz++) for (let dx = -20; dx <= 20; dx++) { w.setBlock(x0 + dx, y - 1, z0 + dz, B.STONE); w.setBlock(x0 + dx, y, z0 + dz, B.AIR); }
    w.setBlock(x0, y, z0, B.WATER);
    const settle = () => { for (let i = 0; i < 80; i++) w.tickWater(0.3); };
    settle();
    const along = []; for (let d = 0; d <= 17; d++) along.push(B.waterLevel(w.get(x0 + d, y, z0)));
    const diag = B.waterLevel(w.get(x0 + 5, y, z0 + 5)); // (it runs round corners: 10 blocks away by its path)
    let wet = 0; for (let dz = -20; dz <= 20; dz++) for (let dx = -20; dx <= 20; dx++) if (B.isWaterId(w.get(x0 + dx, y, z0 + dz))) wet++;
    const heights = []; for (let d = 0; d <= 15; d += 5) heights.push(+w.waterHeight(x0 + d, y, z0, w.get(x0 + d, y, z0)).toFixed(3));
    // water saved in the old levels, next to a source: it runs on in the new ones
    w.setBlock(x0, y, z0, B.AIR); settle();
    let left = 0; for (let dz = -20; dz <= 20; dz++) for (let dx = -20; dx <= 20; dx++) if (B.isWaterId(w.get(x0 + dx, y, z0 + dz))) left++;
    w.setBlock(x0, y, z0, B.WATER);
    for (let d = 1; d <= 7; d++) { w.chunkAt(x0 + d, z0).data[((x0 + d) & 15) | ((z0 & 15) << 4) | (y << 8)] = B.OLD_FLOW + 7 - d; w.flow.push([x0 + d, y, z0]); }
    settle();
    const migrated = []; for (let d = 1; d <= 3; d++) migrated.push(w.get(x0 + d, y, z0));
    w.setBlock(x0, y, z0, B.AIR); settle();
    return { along, diag, wet, heights, left, migrated, want: [B.flowId(15), B.flowId(14), B.flowId(13)] };
  });
  check('a source runs 15 blocks, a level lower each block', run.along.join() === '16,15,14,13,12,11,10,9,8,7,6,5,4,3,2,1,0,0', run.along);
  check('it spreads out on every side, round corners', run.diag === 6 && run.wet > 400, run);
  check('it\'s drawn lower the further it runs, in sixteenths', run.heights.every((h, i) => !i || h < run.heights[i - 1]) && Math.abs(run.heights[3] - 0.875 / 16) < 0.01, run.heights);
  check('take the source and it all drains away', run.left === 0, run.left);
  check('running water saved in the old levels runs on in the new ones', run.migrated.join() === run.want.join(), run);

  // ---------- the tide ----------
  const tide = await page.evaluate(async () => {
    const m = window.minicraft, w = m.world, B = await import('./js/blocks.js'), { SEA_LEVEL } = await import('./js/terrain.js');
    const Y = SEA_LEVEL + 1;
    // old tide water left in a save: cleared at low tide
    let oc = null;
    m.sky.time = 0.375; m.tickTides(0, true);
    let li = -1; for (const c of w.chunks.values()) { for (let i = Y << 8; i < (Y + 1) << 8; i++) if (c.data[i] === B.AIR) { li = i; break; } if (li >= 0) { oc = c; break; } }
    const was = oc.data[li];
    oc.data[li] = B.TIDE_WATER; oc.tide = undefined;
    m.tickTides(0, true);
    const oldCleared = oc.data[li] === was;
    const unsaved = w.unsaved.size;
    m.sky.time = 0.125; m.tickTides(0, true);
    const high = m.tideHigh();
    let full = 0, run = 0, wrongY = 0, onSea = 0, seaLeft = 0, bad = 0, hidden = 0;
    const lv = (x, z) => B.waterLevel(w.waterAt(x, Y, z)); // (a flooded plant stands in the tide)
    for (const c of w.chunks.values()) {
      for (let i = 0; i < c.data.length; i++) {
        const v = c.data[i];
        if (!B.isTide(v)) continue;
        const y = i >> 8, x = c.cx * 16 + (i & 15), z = c.cz * 16 + ((i >> 4) & 15);
        if (y !== Y) { wrongY++; continue; }
        if (y > c.top) hidden++;
        const sea = w.get(x, SEA_LEVEL, z);
        if (v === B.TIDE_WATER) { full++; if (B.isWaterId(sea)) onSea++; continue; }
        run++;
        // running out over the beach: a level below the highest tide beside it
        if (!B.isWaterId(sea)) { const n = Math.max(lv(x + 1, z), lv(x - 1, z), lv(x, z + 1), lv(x, z - 1)); if (n !== B.waterLevel(v) + 1) bad++; }
      }
      // the lake by the start is small: all of it rises
      for (let lz = 0; lz < 16; lz++) for (let lx = 0; lx < 16; lx++) {
        const x = c.cx * 16 + lx, z = c.cz * 16 + lz;
        if (Math.abs(x - 8201) > 24 || Math.abs(z - 8184) > 12) continue;
        if (B.isWaterId(w.get(x, SEA_LEVEL, z)) && w.get(x, Y, z) === B.AIR) seaLeft++;
      }
    }
    // how far up the beach it runs
    let beach = 0; for (const c of w.chunks.values()) for (let i = Y << 8; i < (Y + 1) << 8; i++) if (B.isTide(c.data[i]) && c.data[i] !== B.TIDE_WATER && !B.isWaterId(w.get(c.cx * 16 + (i & 15), SEA_LEVEL, c.cz * 16 + ((i >> 4) & 15)))) beach++;
    const edits = w.unsaved.size - unsaved;
    m.sky.time = 0.375; m.tickTides(0, true);
    let left = 0; for (const c of w.chunks.values()) for (let i = Y << 8; i < (Y + 1) << 8; i++) if (B.isTide(c.data[i])) left++;
    return { high, full, run, wrongY, onSea, seaLeft, bad, hidden, beach, edits, left, low: !m.tideHigh(), oldCleared };
  });
  check('at high tide the sea rises a block, and the lake by the start all of it', tide.high && tide.full > 400 && tide.onSea === tide.full && tide.seaLeft === 0 && tide.wrongY === 0, tide);
  check('at the shore it runs out over the beach, a level lower each block', tide.beach > 20 && tide.bad === 0, tide);
  check('every bit of it is drawn (the chunks know it\'s there)', tide.hidden === 0, tide);
  check('the tide isn\'t a change to the world: nothing to save', tide.edits === 0, tide);
  check('at low tide it all goes, old tide water left in a save too', tide.low && tide.left === 0 && tide.oldCleared, tide);

  // ---------- plants in the tide ----------
  const veg = await page.evaluate(async () => {
    const m = window.minicraft, w = m.world, B = await import('./js/blocks.js'), { SEA_LEVEL } = await import('./js/terrain.js');
    const Y = SEA_LEVEL + 1;
    m.sky.time = 0.125; m.tickTides(0, true);
    // nothing that grows stops it: every plant, bush or leaf beside the tide is flooded
    let flooded = 0, dry = 0, solidStops = 0;
    const kinds = new Set();
    for (const c of w.chunks.values()) for (let i = Y << 8; i < (Y + 1) << 8; i++) {
      const id = c.data[i], x = c.cx * 16 + (i & 15), z = c.cz * 16 + ((i >> 4) & 15);
      if (!B.floodable(id)) continue;
      if (c.flooded?.has(i)) { flooded++; kinds.add(B.BLOCKS[id].name); continue; }
      const wet = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, d]) => B.waterLevel(w.waterAt(x + a, Y, z + d)) > 1 && B.isTide(w.waterAt(x + a, Y, z + d)));
      if (wet && B.BLOCKS[w.get(x, SEA_LEVEL, z)]?.solid) dry++;
    }
    for (const id of [B.STONE, B.SAND, B.GRASS]) if (B.floodable(id)) solidStops++;
    // a cell of tide water on the beach: plant a fern in it
    let at = null;
    for (const c of w.chunks.values()) { for (let i = Y << 8; i < (Y + 1) << 8; i++) if (B.isTide(c.data[i]) && !B.isWaterId(c.data[i - 256])) { at = [c.cx * 16 + (i & 15), c.cz * 16 + ((i >> 4) & 15), c.data[i]]; break; } if (at) break; }
    const [x, z, tide] = at;
    w.setBlock(x, Y, z, B.FERN);
    const planted = [w.get(x, Y, z) === B.FERN, w.waterAt(x, Y, z) === tide, w.isWater(x + 0.5, Y + 0.5, z + 0.5) || w.isWater(x, Y, z)];
    // drawn: the snapshot for the mesher carries the water standing in it, and the section has both
    const c = w.chunkAt(x, z), job = w.snapshot(c);
    const snap = job.floods.length > 0;
    const { MeshSource } = await import('./js/mesher.js');
    const src = new MeshSource(job), at2 = src.at(x, Y, z);
    const drawnWet = src.waterAt(x, Y, z) === tide && src.get(x, Y, z) === B.FERN && at2 >= 0;
    // broken, it leaves the tide's water behind
    w.setBlock(x, Y, z, B.AIR);
    const broken = w.get(x, Y, z) === tide && !c.flooded?.has((x & 15) | ((z & 15) << 4) | (Y << 8));
    // and at low tide the plants are left standing, dry
    w.setBlock(x, Y, z, B.FERN);
    m.sky.time = 0.375; m.tickTides(0, true);
    let wetLeft = 0; for (const ch of w.chunks.values()) wetLeft += ch.flooded?.size ?? 0;
    const stands = w.get(x, Y, z) === B.FERN && w.waterAt(x, Y, z) === B.FERN;
    w.setBlock(x, Y, z, B.AIR);
    return { flooded, dry, kinds: [...kinds], solidStops, planted, snap, drawnWet, broken, wetLeft, stands };
  });
  check('the tide floods through plants, bushes and leaves (and only solid ground stops it)', veg.flooded > 50 && veg.dry === 0 && veg.solidStops === 0, veg);
  check('a plant set in the tide stands in its water, and you swim there', veg.planted.every(Boolean), veg.planted);
  check('it\'s drawn with the water round it', veg.snap && veg.drawnWet, veg);
  check('a flooded plant broken leaves the tide\'s water behind', veg.broken, veg);
  check('at low tide the plants are left standing, dry', veg.wetLeft === 0 && veg.stands, veg);

  // ---------- the tide a frame at a time ----------
  const frames = await page.evaluate(async () => {
    const m = window.minicraft, worst = [];
    m.sky.time = 0.125;
    for (let f = 0; f < 60; f++) { const t0 = performance.now(); m.tickTides(1 / 60); worst.push(performance.now() - t0); await new Promise((r) => requestAnimationFrame(r)); }
    m.sky.time = 0.375; m.tickTides(0, true);
    return { worst: Math.max(...worst), chunks: m.world.chunks.size };
  });
  check('working the tide out never holds a frame up long', frames.worst < 12, frames);
  check('no errors along the way', page.errors.length === 0, page.errors);

  await browser.close();
  done();
})();
