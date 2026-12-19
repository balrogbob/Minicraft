// The deep layer under the world and the Hush past its edge: both stream, mesh and take edits like the world.
const { check, done, launch, openGame, goTo, settle } = require('./lib');

(async () => {
  const browser = await launch();
  const page = await openGame(browser, { seed: 4242 });
  const p0 = await page.evaluate(() => { const p = window.minicraft.player.pos; return { x: Math.floor(p.x), z: Math.floor(p.z) }; });

  // the deep layer
  await goTo(page, p0.x + 0.5, -40, p0.z + 0.5);
  const deep = await page.evaluate(() => { const w = window.minicraft.world; return { deep: w.deep.size, surface: w.chunks.size, ...w.meshStats() }; });
  check('the deep layer loads and meshes under you', deep.deep > 20 && deep.chunkIndices > 1000, deep);
  const dv = await page.evaluate(() => window.minicraft.world.verifyMeshes());
  check('the deep layer\'s meshes are right', dv.checked > 20 && dv.bad.length === 0, dv);
  // dig a hole through rock in the deep, across a section line
  const dig = await page.evaluate(({ x, z }) => {
    const w = window.minicraft.world;
    for (let y = -50; y <= -30; y++) w.setBlock(x + 2, y, z + 2, 0);
    return w.get(x + 2, -48, z + 2);
  }, p0);
  await settle(page);
  const dv2 = await page.evaluate(() => window.minicraft.world.verifyMeshes());
  check('digging in the deep shows', dig === 0 && dv2.bad.length === 0, { dig, dv2 });

  // the Hush
  const mid = await page.evaluate(async () => { const T = await import('/js/terrain.js'); return { x: T.HUSH_X + (T.HUSH_SIZE >> 1), z: T.HUSH_SIZE >> 1 }; });
  await goTo(page, mid.x + 0.5, 120, mid.z + 0.5);
  const hush = await page.evaluate(async () => { const w = window.minicraft.world, p = window.minicraft.player.pos, T = await import('/js/terrain.js'); return { inHush: T.inHush(p.x), deep: w.deep.size, ...w.meshStats() }; });
  check('the Hush loads and meshes', hush.inHush && hush.chunkMeshes > 10 && hush.deep === 0, hush);
  const hv = await page.evaluate(() => window.minicraft.world.verifyMeshes());
  check('the Hush\'s meshes are right', hv.checked > 10 && hv.bad.length === 0, hv);

  check('no errors', page.errors.length === 0, page.errors);
  await browser.close();
  done();
})().catch((e) => { console.log('FAIL crashed', e.message); process.exit(1); });
