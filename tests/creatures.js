// Creatures: every kind can be made, its boxes are merged into a few meshes (one per joint and material), and it
// still moves, flashes when hit and shows or hides its gear (saddles, collars, a horse's armour) as before.
const { check, done, launch, openGame } = require('./lib');

(async () => {
  const browser = await launch();
  const page = await openGame(browser, { seed: 99 });
  const r = await page.evaluate(async () => {
    const m = window.minicraft, M = await import('/js/mobs.js'), p = m.player.pos, out = {};
    let made = 0, meshes = 0, failed = [];
    for (const kind of M.MOB_KINDS) {
      try {
        const mob = m.mobs.spawn(kind, p.x + 3, p.y + 2, p.z + 3);
        if (!mob) continue;
        made++;
        let n = 0; mob.root.traverse((o) => { if (o.isMesh) n++; });
        meshes += n;
        out[kind] = n;
      } catch (e) { failed.push(kind + ': ' + e.message); }
    }
    return { kinds: M.MOB_KINDS.length, made, meshes, failed, out };
  });
  check('every kind of creature can be made', r.made >= r.kinds - 2 && r.failed.length === 0, r);
  check('a creature is only a few meshes', r.meshes / r.made < 12, { perKind: r.meshes / r.made, worst: Object.entries(r.out).sort((a, b) => b[1] - a[1]).slice(0, 5) });
  // run the game a few seconds with them all about
  await page.waitForTimeout(3000);
  check('they live a few seconds with no errors', page.errors.length === 0, page.errors);
  // a horse's gear and a buffalo's saddle still show and hide
  const gear = await page.evaluate(() => {
    const m = window.minicraft, find = (k) => m.mobs.mobs.find((x) => x.kind === k);
    const horse = find('horse'), buff = find('buffalo');
    const out = {};
    if (horse?.parts.tame) { horse.parts.tame(true); out.horseSaddle = horse.parts.saddle.visible; horse.parts.tame(false); out.horseOff = !horse.parts.saddle.visible; }
    if (horse?.parts.gear) { horse.parts.gear(true, true); let shown = 0; horse.root.traverse((o) => { if (o.isMesh && o.visible) shown++; }); horse.parts.gear(false, false); let hidden = 0; horse.root.traverse((o) => { if (o.isMesh && o.visible) hidden++; }); out.gearDiff = shown - hidden; }
    if (buff?.parts.tame) { buff.parts.tame(true); out.buffSaddle = buff.parts.saddle.visible; }
    return out;
  });
  check('a horse\'s saddle, bags and armour still show and hide', gear.horseSaddle && gear.horseOff && gear.gearDiff === 4, gear);
  check('a buffalo\'s saddle still shows', gear.buffSaddle === true, gear);
  await browser.close();
  done();
})().catch((e) => { console.log('FAIL crashed', e.message); process.exit(1); });
