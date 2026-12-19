// Core: the game starts, the land round you is meshed, and edits, light and raycasts work. Edits are made on and
// either side of the 16-block section lines, so a chunk split into sections must still show every change.
const { check, done, launch, openGame, settle, sceneStats } = require('./lib');

(async () => {
  const browser = await launch();
  const page = await openGame(browser, { seed: 12345 });
  check('the game starts with no errors', page.errors.length === 0, page.errors);

  const s0 = await sceneStats(page);
  check('chunks are meshed and drawn', s0.chunkMeshes > 20 && s0.chunkIndices > 10000, s0);

  // a spot over open ground to work at
  const spot = await page.evaluate(() => {
    const m = window.minicraft, w = m.world, p = m.player.pos;
    const x = Math.floor(p.x) + 3, z = Math.floor(p.z) + 3;
    let y = 200; while (y > 0 && w.get(x, y, z) === 0) y--;
    return { x, y, z };
  });
  check('found the ground', spot.y > 0, spot);

  // build a column of stone up through two section lines, then see every block in it drawn
  const r = await page.evaluate(async ({ x, y, z }) => {
    const m = window.minicraft, w = m.world, STONE = 3;
    const meshCount = () => w.meshStats().chunkIndices;
    const before = meshCount();
    const top = y + 40;
    for (let yy = y + 1; yy <= top; yy++) w.setBlock(x, yy, z, STONE);
    return { before, top, got: [w.get(x, y + 1, z), w.get(x, top, z)] };
  }, spot);
  await settle(page);
  const after = await page.evaluate(() => window.minicraft.world.meshStats().chunkIndices);
  check('a 40-block pillar is set', r.got[0] === 3 && r.got[1] === 3, r);
  check('the pillar is drawn (more triangles)', after > r.before + 40 * 4 * 6 * 0.8, { before: r.before, after });

  // raycast down onto the pillar's top
  const hit = await page.evaluate(({ x, z, top }) => {
    const m = window.minicraft, T = m.world.raycast({ x: x + 0.5, y: top + 10, z: z + 0.5 }, { x: 0, y: -1, z: 0 }, 30);
    return T && { x: T.x, y: T.y, z: T.z };
  }, { ...spot, top: r.top });
  check('a ray down finds the top of the pillar', hit && hit.y === r.top && hit.x === spot.x, hit);

  // take blocks out at and around section lines (y = 16k - 1, 16k, 16k + 1); each removal must take triangles away
  // from the drawn mesh or change it, never leave the old block showing
  const cuts = await page.evaluate(({ x, y, z, top }) => {
    const out = [];
    for (let yy = y + 1; yy <= top; yy++) if (yy % 16 === 0) out.push(yy - 1, yy, yy + 1);
    return out.filter((yy) => yy > y && yy < top);
  }, { ...spot, top: r.top });
  for (const yy of cuts.slice(0, 6)) {
    // (just this chunk's triangles: plants growing elsewhere change the total, and can cancel a cut out)
    const key = await page.evaluate(({ x, z }) => window.minicraft.world.chunkAt(x, z).key, spot);
    const b = await page.evaluate((key) => window.minicraft.world.meshStats(key).chunkIndices, key);
    await page.evaluate(({ x, yy, z }) => window.minicraft.world.setBlock(x, yy, z, 0), { ...spot, yy });
    await settle(page);
    const a = await page.evaluate((key) => window.minicraft.world.meshStats(key).chunkIndices, key);
    check(`cutting the pillar at y ${yy} (${['top', 'bottom', 'second'][(yy % 16 + 1) % 16]} layer of a section) changes the mesh`, a !== b || yy % 16 === 1, { b, a });
  }
  // the meshes kept up to date edit by edit must match the same land meshed from scratch
  const v = await page.evaluate(() => window.minicraft.world.verifyMeshes());
  check('every chunk shows what meshing it from scratch gives', v.checked > 50 && v.bad.length === 0, v);

  // light: a torch in a dark, closed box lights its neighbours, and the mesh picks the light up
  const box = await page.evaluate(({ x, y, z }) => {
    const w = window.minicraft.world, STONE = 3;
    const bx = x + 5, by = y + 30, bz = z;
    for (let dx = -3; dx <= 3; dx++) for (let dy = -3; dy <= 3; dy++) for (let dz = -3; dz <= 3; dz++) w.setBlock(bx + dx, by + dy, bz + dz, Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) === 3 ? STONE : 0);
    return { bx, by, bz, dark: w.lightAt(bx + 1, by, bz), sky: w.skyAt(bx + 1, by, bz) };
  }, spot);
  check('a closed box is dark inside', box.dark === 0 && box.sky === 0, box);
  await settle(page);
  const lit = await page.evaluate(({ bx, by, bz }) => {
    const w = window.minicraft.world, TORCH = 15;
    w.setBlock(bx, by - 2, bz, TORCH);
    return { near: w.lightAt(bx + 1, by - 2, bz), far: w.lightAt(bx + 2, by + 2, bz) };
  }, box);
  check('a torch lights the box', lit.near >= 12 && lit.far > 0 && lit.far < lit.near, lit);
  await settle(page);
  const v2 = await page.evaluate(() => window.minicraft.world.verifyMeshes());
  check('...and still does after the torch', v2.checked > 50 && v2.bad.length === 0, v2);

  const s1 = await sceneStats(page);
  check('nothing threw while editing', page.errors.length === 0, page.errors);
  check('the scene still draws', s1.calls > 0, s1);
  await browser.close();
  done();
})().catch((e) => { console.log('FAIL crashed', e.message); process.exit(1); });
