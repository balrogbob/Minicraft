// Playing together: two players join the test server, and a block one of them changes shows up for the other,
// meshed right. Needs the server from tests/run.sh (or `PORT=8123 node server/server.js`).
const { BASE, check, done, launch, openGame, settle } = require('./lib');

async function join(page, name) {
  await page.evaluate(([url, name]) => {
    document.getElementById('mp-url').value = url;
    document.getElementById('mp-name').value = name;
    document.getElementById('btn-mp-join').click();
  }, [BASE.replace(/^http/, 'ws').replace(/\/?$/, '/mc'), name]);
  await page.waitForFunction(() => window.minicraft.net.live && window.minicraft.world && !window.minicraft.paused, null, { timeout: 60000 });
  await settle(page);
}

(async () => {
  const browser = await launch();
  const a = await openGame(browser, { seed: 777 });
  const b = await openGame(browser, { seed: 778 });
  const tag = String(Date.now() % 100000); // (the server keeps names for the games that first used them)
  await join(a, 'Ada' + tag);
  await join(b, 'Bo' + tag);
  check('both players are connected', await a.evaluate(() => window.minicraft.net.live) && await b.evaluate(() => window.minicraft.net.live));

  // b goes to where a is
  const at = await a.evaluate(() => { const p = window.minicraft.player.pos; return { x: Math.floor(p.x), y: Math.floor(p.y), z: Math.floor(p.z) }; });
  await b.evaluate(({ x, y, z }) => { const m = window.minicraft; if (!m.player.flying) m.toggleFly(); m.player.pos.set(x + 2.5, y + 1, z + 0.5); }, at);
  await settle(b);

  // a builds a little tower through a section line, as the player would (so it goes to the server)
  const spot = { x: at.x + 4, z: at.z + 4 };
  const placed = await a.evaluate(({ x, z }) => {
    const m = window.minicraft, w = m.world;
    let y = 250; while (y > 0 && w.get(x, y, z) === 0) y--;
    y = Math.min(y, 100); // (the world is 128 high: keep the tower under the top)
    m.net.capture++; // (as if the player did it: it goes to everyone)
    try { for (let k = 1; k <= 20; k++) w.setBlock(x, y + k, z, 3); } finally { m.net.capture--; }
    return { y, top: w.get(x, y + 20, z) };
  }, spot);
  check('the tower is built', placed.top === 3, placed);
  await b.waitForFunction(({ x, z, y }) => window.minicraft.world.get(x, y + 20, z) === 3, { ...spot, y: placed.y }, { timeout: 15000 }).catch(() => {});
  const seen = await b.evaluate(({ x, z, y }) => window.minicraft.world.get(x, y + 20, z), { ...spot, y: placed.y });
  check('the other player sees the tower', seen === 3, { seen, placed });
  await settle(b);
  const v = await b.evaluate(() => window.minicraft.world.verifyMeshes());
  check('and their meshes match it', v.checked > 20 && v.bad.length === 0, v);

  // (F5) the forecast comes from the host's weather plan
  await a.evaluate(() => { const w = window.minicraft.weather; w.set(false, 300); w.plan = [[true, 222, true], [false, 400, false], [true, 150, false], [false, 500, false]]; window.minicraft.sendClock?.('test'); });
  await b.waitForTimeout(3000);
  const fc = await b.evaluate(() => { const f = window.minicraft.weather.forecast(1e4); return { f, plan: window.minicraft.weather.shared?.plan?.[0] }; });
  check('the other player\'s forecast comes from the host\'s weather plan', fc.f.rain && fc.f.storm && fc.plan?.[1] === 222, fc);

  // (F6) a guardian beaten by one is a win for the other, close by
  await a.evaluate(() => { const m = window.minicraft; m.wardens.winWarden({ kind: 'squall', level: 0, pos: m.player.pos.clone() }); });
  await b.waitForFunction(() => window.minicraft.achieved.has('squall'), null, { timeout: 10000 }).catch(() => {});
  const won = await b.evaluate(() => window.minicraft.achieved.has('squall'));
  check('a guardian beaten by one player is shared with the other close by', won, won);

  // (F7) what one player wears, the other sees: the clothes and a cape travel with their look
  await a.evaluate(async () => {
    const m = window.minicraft, C = await import('./js/clothes.js'), B = await import('./js/blocks.js');
    m.clothes[0] = { id: C.CLOTHES + 3, count: 1, dye: 9 }; m.clothes[1] = { id: B.BANNER, count: 1, pat: '7b4' };
    m.refreshLook();
  });
  await b.waitForFunction(() => [...window.minicraft.net.remotes.values()].some((r) => r.look?.cape), null, { timeout: 10000 }).catch(() => {});
  const dressed = await b.evaluate(() => { const r = [...window.minicraft.net.remotes.values()].find((x) => x.look?.cape); return r && { clothes: r.look.clothes, cape: r.look.cape, drawn: !!r.avatar.capeMat }; });
  check('what one player wears (a flower crown, a cape) the other sees', dressed && JSON.stringify(dressed.clothes) === JSON.stringify([[3, 9], 0, 0, 0]) && dressed.cape === '7b4' && dressed.drawn, dressed);

  check('no errors', a.errors.length === 0 && b.errors.length === 0, [...a.errors, ...b.errors]);
  await browser.close();
  done();
})().catch((e) => { console.log('FAIL crashed', e.message); process.exit(1); });
