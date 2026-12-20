// (F9) The desktop app (desktop/, after `npm install` there), started as Playwright's Electron and shown on a
// virtual screen (tests/run.sh starts one): the game from the app's own files with no web server; what the app
// keeps out of reach; storage kept in the app's data folder across restarts; exports saved as files; full screen
// on F11, and the browser's keys (Ctrl+W, Ctrl+R, F5) doing nothing; and "Host a game": the server started in the
// app, a player in a browser joining it, stopping it (its world saved), and quitting while hosting.
const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');
const { chromium } = require('playwright');
const { check, done, launchApp, settle } = require('./lib');

const settings = { tips: false, guided: false, music: 0, volume: 0 };
async function gameWindow(app) {
  const page = await app.firstWindow();
  page.errors = [];
  page.on('pageerror', (e) => page.errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') page.errors.push(m.text()); });
  await page.waitForFunction(() => window.minicraft?.world && !window.minicraft.paused, null, { timeout: 120000 });
  await settle(page);
  return page;
}
const reachable = (port) => new Promise((resolve) => {
  const req = http.get({ host: '127.0.0.1', port, path: '/', timeout: 2000 }, (res) => { res.resume(); resolve(res.statusCode); });
  req.on('error', () => resolve(0)); req.on('timeout', () => { req.destroy(); resolve(0); });
});

(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'minicraft-app-'));
  const downloads = fs.mkdtempSync(path.join(os.tmpdir(), 'minicraft-dl-'));
  // the first start: storage set up as the other tests do it, through a blank first page
  let app = await launchApp({ dir, env: { MINICRAFT_START: 'about:blank', MINICRAFT_DOWNLOADS: downloads } });
  let blank = await app.firstWindow();
  await blank.evaluate(() => 0);
  await blank.goto('app://minicraft/index.html');
  await blank.evaluate((s) => { localStorage.clear(); localStorage.setItem('minicraft-settings-v1', JSON.stringify(s)); }, settings);
  await app.close();

  // ---------- the game, from the app's own files ----------
  app = await launchApp({ dir, env: { MINICRAFT_QUERY: '?seed=4242', MINICRAFT_DOWNLOADS: downloads } });
  let page = await gameWindow(app);
  check('it starts with no errors', page.errors.length === 0, page.errors);
  const where = await page.evaluate(async () => {
    const get = async (u) => (await globalThis.fetch(u).catch(() => ({ status: 0 }))).status;
    return { url: location.href, desktop: typeof window.desktop?.host === 'function', node: typeof window.require, process: typeof window.process,
      lang: await get('lang/en.json'), server: await get('server/server.js'), app: await get('desktop/main.js'), dot: await get('.gitignore'), tests: await get('tests/lib.js') };
  });
  check('the game runs from the app\'s own files (app://), with no web server', where.url.startsWith('app://minicraft/') && where.lang === 200, where);
  check('the page gets the app\'s window.desktop, and nothing of Node', where.desktop && where.node === 'undefined' && where.process === 'undefined', where);
  check('the server\'s, the app\'s and the tests\' files aren\'t served', where.server === 404 && where.app === 404 && where.dot === 404 && where.tests === 404, where);
  page.errors.length = 0; // (those four 404s)

  // ---------- storage, kept in the app's data folder ----------
  const spot = await page.evaluate(() => {
    const m = window.minicraft, p = m.player.pos, x = Math.floor(p.x) + 3, z = Math.floor(p.z) + 3, y = Math.floor(p.y) + 4;
    m.world.setBlock(x, y, z, 1);
    localStorage.setItem('minicraft-desktop-test', 'kept');
    m.saveGame();
    return { x, y, z };
  });
  await page.evaluate(() => window.minicraft.world.saveChunks?.());
  await page.waitForTimeout(1500);
  check('storage is kept in the app\'s data folder', ['Local Storage', 'IndexedDB'].every((d) => fs.existsSync(path.join(dir, d))), fs.readdirSync(dir));

  // ---------- an export is saved as a file ----------
  await page.evaluate(() => window.minicraft.exportSlot(window.minicraft.activeSlot));
  let file = '';
  for (let i = 0; i < 40 && !file; i++) { await page.waitForTimeout(250); file = fs.readdirSync(downloads).find((f) => f.endsWith('.json')) ?? ''; }
  let exported = null;
  try { exported = JSON.parse(fs.readFileSync(path.join(downloads, file), 'utf8')); } catch { /* */ }
  check('exporting a world saves a file (the app asks where; here, the test\'s folder)', !!exported && exported.minicraft && Number.isFinite(exported.save?.seed), { file, keys: exported && Object.keys(exported).slice(0, 6) });

  // ---------- keys: F11 for full screen; the browser's own keys do nothing ----------
  await page.evaluate(() => { window.__still = 'here'; });
  const win = await app.browserWindow(page);
  // (keys as the system sends them, through the app's own handling: Playwright's own key presses go round it)
  const key = async (keyCode, modifiers = []) => {
    await win.evaluate((w, [k, m]) => { w.focus(); w.webContents.sendInputEvent({ type: 'keyDown', keyCode: k, modifiers: m }); w.webContents.sendInputEvent({ type: 'keyUp', keyCode: k, modifiers: m }); }, [keyCode, modifiers]);
    await page.waitForTimeout(300);
  };
  await key('F11');
  await page.waitForTimeout(800);
  const full = await win.evaluate((w) => w.isFullScreen());
  await key('F11');
  await page.waitForTimeout(800);
  const back = await win.evaluate((w) => w.isFullScreen());
  check('F11 toggles full screen', full === true && back === false, { full, back });
  await page.evaluate(() => document.getElementById('btn-fullscreen').click());
  await page.waitForTimeout(800);
  const byButton = await win.evaluate((w) => w.isFullScreen());
  await page.evaluate(() => document.getElementById('btn-fullscreen').click());
  await page.waitForTimeout(800);
  check('the full-screen button makes the window full screen, and back', byButton === true && !(await win.evaluate((w) => w.isFullScreen())), byButton);
  await key('W', ['control']); await key('R', ['control']); await key('F5');
  await page.waitForTimeout(1000);
  const after = await page.evaluate(() => window.__still).catch(() => null);
  check('Ctrl+W, Ctrl+R and F5 neither close nor reload the game', after === 'here' && app.windows().length === 1, { after, windows: app.windows().length });

  // ---------- restart: everything's still there ----------
  await app.close();
  app = await launchApp({ dir, env: { MINICRAFT_QUERY: '?seed=4242', MINICRAFT_DOWNLOADS: downloads } });
  page = await gameWindow(app);
  const kept = await page.evaluate((s) => ({ ls: localStorage.getItem('minicraft-desktop-test'), block: window.minicraft.world.get(s.x, s.y, s.z) }), spot);
  check('after a restart, storage and the world\'s changes are still there', kept.ls === 'kept' && kept.block === 1, kept);

  // ---------- Host a game ----------
  const mp = await page.evaluate(() => { window.minicraft.openMenu(); document.getElementById('btn-mp').click(); const b = document.getElementById('btn-mp-host'); return { shown: !b.classList.contains('hidden'), text: b.textContent }; });
  check('in the app, Multiplayer has "Host a game"', mp.shown && /Host a game/.test(mp.text), mp);
  await page.evaluate(() => { document.getElementById('mp-name').value = 'Hosty'; document.getElementById('btn-mp-host').click(); });
  await page.waitForFunction(() => window.minicraft.net.live && window.minicraft.world && !window.minicraft.paused, null, { timeout: 60000 }).catch(() => {});
  const hosting = await page.evaluate(async () => ({ live: window.minicraft.net.live, status: await window.desktop.hosting(), info: document.getElementById('mp-host-info').textContent, button: document.getElementById('btn-mp-host').textContent }));
  const port = hosting.status?.port;
  check('pressing it starts the server in the app, and you join it', hosting.live && hosting.status?.hosting && port >= 8080, hosting);
  check('it shows the address for others, and a button to stop', /Stop hosting/.test(hosting.button) && /hosting/.test(hosting.info), hosting);
  const op = await page.evaluate(() => window.minicraft.net.op);
  check('the host is an operator', op === true, op);

  // a player in a browser joins it (the hosted server serves the game, too)
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await browser.newContext({ viewport: { width: 800, height: 450 } });
  await ctx.addInitScript((s) => { try { if (!sessionStorage.getItem('t')) { localStorage.setItem('minicraft-settings-v1', JSON.stringify(s)); sessionStorage.setItem('t', '1'); } } catch { /* */ } }, settings);
  const guest = await ctx.newPage();
  await guest.goto(`http://localhost:${port}/?seed=1`);
  await guest.waitForFunction(() => window.minicraft?.world && !window.minicraft.paused, null, { timeout: 120000 });
  const noHost = await guest.evaluate(() => document.getElementById('btn-mp-host').classList.contains('hidden'));
  check('in a browser there\'s no "Host a game"', noHost, noHost);
  await guest.evaluate(() => { document.getElementById('mp-name').value = 'Guest'; document.getElementById('mp-url').value = ''; document.getElementById('btn-mp-join').click(); });
  await guest.waitForFunction(() => window.minicraft.net.live, null, { timeout: 60000 }).catch(() => {});
  await page.waitForFunction(() => window.minicraft.net.remotes.size > 0, null, { timeout: 30000 }).catch(() => {});
  const together = await page.evaluate(() => [...window.minicraft.net.remotes.values()].map((r) => r.name));
  check('a player in a browser on the network joins the hosted game', together.includes('Guest'), together);

  // stop hosting: back to your own world, the server's world saved, the guest disconnected
  const t0 = Date.now();
  await page.evaluate(() => { window.minicraft.openMenu(); document.getElementById('btn-mp').click(); document.getElementById('btn-mp-host').click(); });
  for (let i = 0; i < 120; i++) {
    if (await page.evaluate(async () => !(await window.desktop.hosting()).hosting && !window.minicraft.net.live && !!window.minicraft.world && !window.minicraft.paused)) break;
    await page.waitForTimeout(500);
  }
  const stopped = await page.evaluate(async (t) => ({ secs: t, hosting: (await window.desktop.hosting()).hosting, live: window.minicraft.net.live, slot: window.minicraft.activeSlot, button: document.getElementById('btn-mp-host').textContent }), (Date.now() - t0) / 1000);
  const saved = path.join(dir, 'server', 'world.json');
  check('"Stop hosting" stops the server and takes you back to your own world', !stopped.hosting && !stopped.live && /Host a game/.test(stopped.button) && (await reachable(port)) === 0, stopped);
  check('the hosted world is saved in the app\'s data folder', fs.existsSync(saved) && typeof JSON.parse(fs.readFileSync(saved, 'utf8')).seed === 'number', saved);
  await guest.waitForFunction(() => !window.minicraft.net.live, null, { timeout: 20000 }).catch(() => {});
  check('the guest is told the game has gone', !(await guest.evaluate(() => window.minicraft.net.live)));

  // quitting while hosting stops (and saves) the server
  const again = await page.evaluate(async () => window.desktop.host({ name: 'Hosty' }));
  const before = fs.statSync(saved).mtimeMs;
  check('hosting again picks the same world up', again.hosting && (await reachable(again.port)) === 200, again);
  await page.waitForTimeout(500);
  await app.close();
  await new Promise((r) => setTimeout(r, 1500));
  check('quitting the app stops the server, saving its world', (await reachable(again.port)) === 0 && fs.statSync(saved).mtimeMs >= before, again.port);

  check('no errors in the app', page.errors.filter((e) => !/pointer ?lock|WebSocket/i.test(e)).length === 0, page.errors);
  await browser.close();
  fs.rmSync(dir, { recursive: true, force: true }); fs.rmSync(downloads, { recursive: true, force: true });
  done();
})();
