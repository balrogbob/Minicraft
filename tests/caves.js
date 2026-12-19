// (F2) Land made in workers, chunks drawn as one batch, and cave culling.
// - A chunk made in a worker is the same, block for block, as one made on the main thread (surface, deep, Hush).
// - Cave culling leaves sections out (in a cave, most of the surface; on the surface, most caves), and what's
//   drawn is the same picture to the pixel: each view is drawn twice in the same instant, culling on and off.
// - That holds after digging, and the batches' bookkeeping holds after flying a long way and back.
const { launch, openGame, settle, goTo, caveSpot, check, done } = require('./lib');

// Draw the view with cave culling on and then off, in the same instant, and count the pixels that differ.
async function compare(page) {
  return page.evaluate(() => {
    const m = window.minicraft, w = m.world, r = m.gfx.renderer, gl = r.getContext(), cam = w.cullCamera;
    const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight;
    cam.updateMatrixWorld();
    const grab = (off) => {
      w.noCaveCull = off;
      r.setRenderTarget(null);
      r.render(w.scene, cam);
      const px = new Uint8Array(W * H * 4);
      gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px);
      return { px, drawn: w.batches.solid.drawn + w.batches.water.drawn };
    };
    const on = grab(false), off = grab(true);
    w.noCaveCull = false;
    let diff = 0;
    for (let i = 0; i < on.px.length; i += 4) if (Math.abs(on.px[i] - off.px[i]) + Math.abs(on.px[i + 1] - off.px[i + 1]) + Math.abs(on.px[i + 2] - off.px[i + 2]) > 12) diff++;
    return { diff, frac: diff / (W * H), drawnOn: on.drawn, drawnOff: off.drawn, culled: w.caveCull(cam) !== null };
  });
}

(async () => {
  const browser = await launch();
  const page = await openGame(browser, { settings: { viewDistance: 5, gfxPreset: 'custom', gfx: {}, perf: false } });
  const p0 = await page.evaluate(() => { const p = window.minicraft.player.pos; return { x: p.x, y: p.y, z: p.z }; });

  // 1. the same land from a worker as from the main thread
  const same = await page.evaluate(async () => {
    const w = window.minicraft.world, g = w.generator;
    const worker = new Worker(new URL('./js/gen-worker.js', location.href), { type: 'module' });
    worker.postMessage({ setup: { seed: w.seed, tall: w.tall, calls: w.genCalls } });
    const ask = (job) => new Promise((res) => { worker.onmessage = (e) => res(e.data); worker.postMessage(job); });
    const out = [];
    const jobs = [[500, 500, 0], [130, 900, 0], [500, 500, -128], [77, 31, -128], [2112, 64, 0], [2121, 70, 0]]; // (the Landing, and open sky beside it)
    for (const [cx, cz, y0] of jobs) {
      const hush = cx >= 2048; // (the Hush starts at chunk 2048, out past the world)
      const r = await ask({ key: 1, cx, cz, y0, hush });
      const mine = y0 ? g.generateDeep(cx, cz) : hush ? g.generateHush(cx, cz) : g.generateChunk(cx, cz);
      let d = 0; for (let i = 0; i < mine.length; i++) if (mine[i] !== r.data[i]) d++;
      out.push({ cx, cz, y0, d, err: r.error ?? null, blocks: mine.reduce((a, b) => a + (b ? 1 : 0), 0) });
    }
    worker.terminate();
    return { out, workers: !!w.gens && !w.gens.broken };
  });
  check('land is made in workers here', same.workers);
  check('a worker makes the same land as the main thread (surface, deep, Hush)', same.out.every((o) => o.d === 0 && !o.err && (o.blocks > 0 || o.cx >= 2048)) && same.out.find((o) => o.cx === 2112).blocks > 0, same.out);

  // 1b. the light round the player is settled: no cell anywhere next to one it could be brighter from (light is
  // worked out a chunk at a time in the workers, then joined up across the borders: see World.lightChunk)
  const settled = await page.evaluate(async () => {
    const { skyStep, passes } = await import('./js/light.js');
    const w = window.minicraft.world, p = window.minicraft.player.pos, pcx = Math.floor(p.x / 16), pcz = Math.floor(p.z / 16);
    const D = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
    let cells = 0; const bad = [];
    for (let cz = pcz - 2; cz <= pcz + 2; cz++) for (let cx = pcx - 2; cx <= pcx + 2; cx++) {
      const c = w.chunkAt(cx * 16, cz * 16);
      for (let li = 0; li < 32768; li++) {
        const x = cx * 16 + (li & 15), z = cz * 16 + ((li >> 4) & 15), y = li >> 8, id = c.data[li];
        if (!passes(id)) continue;
        cells++;
        for (const [dx, dy, dz] of D) {
          const ny = y - dy; if (ny < 0 || ny >= 128) continue; // (the cell it could get light from)
          const nc = w.chunkAt(x - dx, z - dz, ny); if (!nc) continue;
          const ni = ((x - dx) & 15) | (((z - dz) & 15) << 4) | (ny << 8);
          const s = nc.sky[ni], l = nc.light[ni];
          if ((s > 1 && skyStep(s, dy === -1, id) > c.sky[li]) || (l > 1 && l - 1 > c.light[li])) { if (bad.length < 5) bad.push([x, y, z, dx, dy, dz, s, c.sky[li], l, c.light[li]]); }
        }
      }
    }
    return { cells, bad };
  });
  check('the light is settled across chunk borders', settled.cells > 100000 && settled.bad.length === 0, settled);

  // 2. on the surface: the picture is the same with cave culling, and some sections (caves) are left out
  for (const [yaw, pitch] of [[0.6, -0.15], [2.2, -0.9], [4.0, -0.3]]) {
    await goTo(page, p0.x, p0.y + 12, p0.z, yaw, pitch);
    const c = await compare(page);
    check(`surface view (yaw ${yaw}): the same picture with cave culling`, c.frac < 0.0005 && c.culled, c);
    if (yaw === 0.6) check('...and it draws fewer sections', c.drawnOn < c.drawnOff, c);
  }

  // 3. in a cave under the surface: most of the surface is left out, and the picture is the same
  const cave = await caveSpot(page, p0.x, p0.z, 8, Math.floor(p0.y) - 12);
  check('found a cave to stand in', !!cave, cave);
  if (cave) {
    for (const yaw of [0, 1.6, 3.2, 4.8]) {
      await goTo(page, cave.x, cave.y, cave.z, yaw, 0.1);
      const c = await compare(page);
      check(`in a cave (yaw ${yaw}): the same picture with cave culling`, c.frac < 0.0005 && c.culled, c);
      if (yaw === 0) check(`...and most of what's around isn't drawn`, c.drawnOn < c.drawnOff * 0.6, c);
    }
    // dig out round the camera: the picture still matches once it's meshed again
    await page.evaluate(({ x, y, z }) => { const w = window.minicraft.world; for (let dx = -3; dx <= 3; dx++) for (let dy = 0; dy <= 3; dy++) for (let dz = 1; dz <= 6; dz++) w.setBlock(Math.floor(x) + dx, y + dy, Math.floor(z) + dz, 0); }, cave);
    await settle(page);
    await page.waitForTimeout(400);
    const c = await compare(page);
    check('after digging a room: the same picture with cave culling', c.frac < 0.0005 && c.culled, c);
  }

  // 4. down in the deep layer
  await goTo(page, p0.x, -30, p0.z, 0, 0); // (the deep layer loads once you're down there)
  const deep = await caveSpot(page, p0.x, p0.z, -110, -20);
  if (deep) {
    await goTo(page, deep.x, deep.y, deep.z, 0.7, 0);
    const c = await compare(page);
    check('in the deep layer: the same picture with cave culling', c.frac < 0.0005 && c.culled, c);
  } else check('found a cave in the deep layer', false);

  // 5. fly a long way and back: every chunk still shows what meshing it from scratch gives, and the batches hold
  // just the pieces the chunks say they have
  for (const dx of [160, 320, 0]) await goTo(page, p0.x + dx, p0.y + 12, p0.z, 0, 0);
  const v = await page.evaluate(() => {
    const w = window.minicraft.world;
    let pieces = 0; for (const c of w.allChunks()) pieces += c.pieces;
    const inBatch = w.batches.solid.count + w.batches.water.count;
    return { ...w.verifyMeshes(), pieces, inBatch };
  });
  check('after flying away and back, every chunk matches a fresh mesh', v.checked > 50 && v.bad.length === 0, { checked: v.checked, bad: v.bad.slice(0, 3) });
  check('...and the batches hold just the chunks\' pieces', v.pieces === v.inBatch, v);
  check('nothing threw', page.errors.length === 0, page.errors.slice(0, 3));
  await browser.close();
  done();
})().catch((e) => { console.log('FAIL crashed', e.message); process.exit(1); });
