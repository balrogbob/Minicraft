// The distant land: it fills the view out past the loaded chunks with tiles that get bigger (and coarser) the
// further out they are, and keeps up as you move.
const { check, done, launch, openGame, goTo } = require('./lib');

(async () => {
  const browser = await launch();
  const page = await openGame(browser, { seed: 12345, settings: { viewDistance: 4, farLand: true } });
  const read = () => page.evaluate(() => {
    const f = window.minicraft.farLand, levels = [0, 0, 0];
    for (const k of f.tiles.keys()) levels[+k.split(',')[0]]++;
    return { tiles: f.tiles.size, levels, visible: f.group.visible };
  });
  await page.waitForTimeout(4000);
  const a = await read();
  check('the far land is built in three sizes of tile', a.visible && a.levels.every((n) => n > 0), a);
  check('it takes fewer tiles than one size would (under 60)', a.tiles < 60, a);
  // tiles don't overlap: no two cover the same spot
  const overlap = await page.evaluate(() => {
    const f = window.minicraft.farLand, boxes = [...f.tiles.keys()].map((k) => { const [L, tx, tz] = k.split(',').map(Number); const s = 64 << L; return [tx * s, tz * s, s]; });
    let n = 0;
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
      const [ax, az, as] = boxes[i], [bx, bz, bs] = boxes[j];
      if (ax < bx + bs && bx < ax + as && az < bz + bs && bz < az + as) n++;
    }
    return n;
  });
  check('no two tiles cover the same ground', overlap === 0, overlap);
  // walk 400 blocks away: the tiles follow
  const p = await page.evaluate(() => { const q = window.minicraft.player.pos; return { x: q.x, y: q.y, z: q.z }; });
  await goTo(page, p.x + 400, p.y + 20, p.z);
  await page.waitForTimeout(6000);
  const b = await read();
  const ok = await page.evaluate(() => {
    const f = window.minicraft.farLand, q = window.minicraft.player.pos;
    let near = 0;
    for (const m of f.tiles.values()) if (Math.hypot(m.userData.mid[0] - q.x, m.userData.mid[1] - q.z) < 500) near++;
    return near / f.tiles.size;
  });
  check('after moving, the far land is round where you are', b.tiles > 20 && ok > 0.95, { b, ok });
  check('no errors', page.errors.length === 0, page.errors);
  await browser.close();
  done();
})().catch((e) => { console.log('FAIL crashed', e.message); process.exit(1); });
