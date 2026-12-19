// Performance numbers (not pass/fail): what one frame draws and how fast frames come, at a few spots on a fixed
// seed, with every graphics option off. `node perf.js [out.json]` also writes them to a file, to compare runs.
// Chromium here draws with a software GPU, so frame rates are only good for comparing runs on the same machine.
const fs = require('fs');
const { launch, openGame, goTo, caveSpot, sceneStats } = require('./lib');

const ONLY = process.env.ONLY; // (just the walk: ONLY=walk)

const VIEWS = [
  { name: 'surface, looking out', y: 'ground+12', yaw: 0.6, pitch: -0.15 },
  { name: 'surface, looking down', y: 'ground+30', yaw: 2.2, pitch: -0.9 },
  { name: 'in a cave', cave: [8, -12], yaw: 1.0, pitch: 0 }, // (F2: open space under the surface: see caveSpot)
  { name: 'inside rock, deep down', y: -30, yaw: 1.0, pitch: 0 }, // (the camera in solid rock: no cave culling)
  { name: 'in a cave in the deep', cave: [-110, -20], yaw: 0.7, pitch: 0 },
];

// (F2) The walking hitch: fly in a straight line (speed blocks a second, for ms) and time the world's own work on
// the main thread in each frame (loading, lighting and handing out chunks, and taking meshes back), with the CPU
// slowed down like a phone's (rate). Frame rates here are mostly drawing; this is the part that makes walking jerky.
async function walk(page, { speed = 16, ms = 12000, rate = 4 } = {}) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate });
  const r = await page.evaluate(({ speed, ms }) => new Promise((res) => {
    const m = window.minicraft, w = m.world, p = m.player.pos, x0 = p.x;
    let work = 0;
    const wrap = (name) => { const f = w[name].bind(w); w[name] = (...a) => { const t = performance.now(); try { return f(...a); } finally { work += performance.now() - t; } }; return f; };
    const names = ['update', 'meshDone', 'genDone'].filter((n) => typeof w[n] === 'function');
    const orig = names.map(wrap);
    const frames = [];
    const t0 = performance.now();
    const step = () => {
      frames.push(work); work = 0;
      const t = performance.now() - t0;
      p.x = x0 + speed * t / 1000; m.player.vel?.set?.(0, 0, 0);
      if (t < ms) requestAnimationFrame(step);
      else {
        names.forEach((n, i) => { w[n] = orig[i]; });
        frames.shift();
        const s = [...frames].sort((a, b) => a - b), q = (f) => s[Math.min(s.length - 1, Math.floor(f * s.length))];
        res({ frames: frames.length, mean: frames.reduce((a, b) => a + b, 0) / frames.length, p95: q(0.95), max: s[s.length - 1], over16: frames.filter((f) => f > 16).length, over33: frames.filter((f) => f > 33).length });
      }
    };
    requestAnimationFrame(step);
  }), { speed, ms });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  for (const k of ['mean', 'p95', 'max']) r[k] = Math.round(r[k] * 10) / 10;
  return r;
}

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
    let yOut = p0.y;
    for (const v of ONLY === 'walk' ? [] : VIEWS) {
      const ground = await page.evaluate(({ x, z }) => { const w = window.minicraft.world; let y = 250; while (y > 0 && w.get(Math.floor(x), y, Math.floor(z)) === 0) y--; return y; }, p0);
      let x = p0.x, z = p0.z, y;
      if (v.cave) {
        if (v.cave[0] < 0) await goTo(page, p0.x, -30, p0.z); // (the deep layer loads once you're down there)
        const spot = await caveSpot(page, p0.x, p0.z, v.cave[0], v.cave[1] < 0 && v.cave[0] > 0 ? ground + v.cave[1] : v.cave[1]);
        if (!spot) { out[prof.name][v.name] = null; continue; }
        ({ x, y, z } = spot);
      } else y = typeof v.y === 'number' ? v.y : ground + +v.y.split('+')[1];
      if (v === VIEWS[0]) yOut = y;
      const t1 = Date.now();
      await goTo(page, x, y, z, v.yaw, v.pitch);
      const settleMs = Date.now() - t1;
      await page.waitForTimeout(500);
      const s = await sceneStats(page);
      const f = await fps(page);
      // the same frame, just the chunks and just the creatures (their number nearby is down to chance)
      const ch = await sceneStats(page, 'chunks'), cr = await sceneStats(page, 'creatures');
      const mobs = await page.evaluate(() => window.minicraft.mobs.mobs.length);
      out[prof.name][v.name] = { calls: s.calls, chunkCalls: ch.calls, chunkTriangles: ch.triangles, creatureCalls: cr.calls, creatures: mobs, otherCalls: s.calls - ch.calls - cr.calls, triangles: s.triangles, meshes: s.meshes, visibleMeshes: s.visibleMeshes, chunkMeshes: s.chunkMeshes, programs: s.programs, fps: f, settleMs };
    }
    await goTo(page, p0.x, Math.max(yOut, 70), p0.z, -Math.PI / 2, -0.1); // (looking the way it flies: east)
    out[prof.name].walk = await walk(page);
    out[prof.name].errors = page.errors.length;
    await page.context().close();
  }
  await browser.close();
  console.log(JSON.stringify(out, null, 1));
  if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify(out, null, 1));
})().catch((e) => { console.log('FAIL crashed', e.message); process.exit(1); });
