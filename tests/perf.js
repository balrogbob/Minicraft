// Performance numbers (not pass/fail): what one frame draws and how fast frames come, at a few spots on a fixed
// seed, with every graphics option off. `node perf.js [out.json]` also writes them to a file, to compare runs.
// Chromium here draws with a software GPU, so frame rates are only good for comparing runs on the same machine.
const fs = require('fs');
const { launch, openGame, goTo, sceneStats } = require('./lib');

const VIEWS = [
  { name: 'surface, looking out', y: 'ground+12', yaw: 0.6, pitch: -0.15 },
  { name: 'surface, looking down', y: 'ground+30', yaw: 2.2, pitch: -0.9 },
  { name: 'in a cave', y: -30, yaw: 1.0, pitch: 0 },
];

async function fps(page, ms = 4000) {
  return page.evaluate((ms) => new Promise((res) => {
    let n = 0; const t0 = performance.now();
    const f = () => { n++; if (performance.now() - t0 < ms) requestAnimationFrame(f); else res(Math.round((n / (performance.now() - t0)) * 10000) / 10); };
    requestAnimationFrame(f);
  }), ms);
}

(async () => {
  const out = {};
  const browser = await launch();
  for (const prof of [{ name: 'desktop', viewport: { width: 960, height: 540 }, dpr: 1 }, { name: 'phone', viewport: { width: 400, height: 225 }, dpr: 2 }]) {
    const t0 = Date.now();
    const page = await openGame(browser, { seed: 12345, viewport: prof.viewport, dpr: prof.dpr, settings: { viewDistance: 6, gfxPreset: 'custom', gfx: {}, res: prof.dpr, perf: false } });
    const loadMs = Date.now() - t0;
    const p0 = await page.evaluate(() => { const p = window.minicraft.player.pos; return { x: p.x, y: p.y, z: p.z }; });
    out[prof.name] = { loadMs };
    for (const v of VIEWS) {
      const ground = await page.evaluate(({ x, z }) => { const w = window.minicraft.world; let y = 250; while (y > 0 && w.get(Math.floor(x), y, Math.floor(z)) === 0) y--; return y; }, p0);
      const y = typeof v.y === 'number' ? v.y : ground + +v.y.split('+')[1];
      const t1 = Date.now();
      await goTo(page, p0.x, y, p0.z, v.yaw, v.pitch);
      const settleMs = Date.now() - t1;
      await page.waitForTimeout(500);
      const s = await sceneStats(page);
      const f = await fps(page);
      // the same frame, just the chunks and just the creatures (their number nearby is down to chance)
      const ch = await sceneStats(page, 'chunks'), cr = await sceneStats(page, 'creatures');
      const mobs = await page.evaluate(() => window.minicraft.mobs.mobs.length);
      out[prof.name][v.name] = { calls: s.calls, chunkCalls: ch.calls, chunkTriangles: ch.triangles, creatureCalls: cr.calls, creatures: mobs, otherCalls: s.calls - ch.calls - cr.calls, triangles: s.triangles, meshes: s.meshes, visibleMeshes: s.visibleMeshes, chunkMeshes: s.chunkMeshes, programs: s.programs, fps: f, settleMs };
    }
    out[prof.name].errors = page.errors.length;
    await page.context().close();
  }
  await browser.close();
  console.log(JSON.stringify(out, null, 1));
  if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify(out, null, 1));
})().catch((e) => { console.log('FAIL crashed', e.message); process.exit(1); });
