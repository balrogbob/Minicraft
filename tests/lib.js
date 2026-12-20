// Shared helpers for the browser tests: start the game in Chromium on a fixed seed, wait for the land round the
// player to be loaded and meshed, and record checks. Each test file is a plain Node script (see tests/README.md).
const { chromium, _electron } = require('playwright');
const fs = require('fs');
const os = require('os');
const path = require('path');

const BASE = process.env.BASE || 'http://localhost:8123/';
// (F9) DESKTOP=1 runs the same tests in the desktop app (desktop/, after npm install there) instead of Chromium:
// each browser context is the app started on a data folder of its own, its pages the app's windows. The game is then
// loaded from the app's own files; BASE is still the test server, for multiplayer.
const DESKTOP = !!process.env.DESKTOP;
const GAME = DESKTOP ? 'app://minicraft/' : BASE;
const GL_ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
let passed = 0, failed = 0;

function check(name, ok, info) {
  if (ok) { passed++; console.log(`PASS ${name}`); } else { failed++; console.log(`FAIL ${name}${info === undefined ? '' : ' ' + JSON.stringify(info).slice(0, 400)}`); }
  return ok;
}

// Print the totals and exit (non-zero if anything failed).
function done() {
  console.log(`${failed ? 'FAILED' : 'OK'} ${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
}

async function launch() { return DESKTOP ? desktopBrowser() : chromium.launch({ args: GL_ARGS }); }

// Start the desktop app (with a data folder of its own unless one's given). env: more for its environment
// (MINICRAFT_DOWNLOADS: save downloads there without asking; MINICRAFT_START: the first page, instead of the game).
async function launchApp(opts = {}) {
  const dir = opts.dir ?? fs.mkdtempSync(path.join(os.tmpdir(), 'minicraft-app-'));
  const app = await _electron.launch({
    // MINICRAFT_APP: a built app's own executable (desktop/dist/linux-unpacked/minicraft) instead of desktop/ run by Electron
    executablePath: process.env.MINICRAFT_APP || require(path.join(__dirname, '../desktop/node_modules/electron')),
    args: [...(process.env.MINICRAFT_APP ? [] : [path.join(__dirname, '../desktop')]), '--no-sandbox', ...GL_ARGS],
    env: { ...process.env, MINICRAFT_USER_DATA: dir, ...(opts.env ?? {}) },
  });
  app.dataDir = dir;
  return app;
}
// a stand-in for a browser whose contexts are copies of the app
function desktopBrowser() {
  const apps = [];
  return {
    async newContext(opts = {}) {
      const app = await launchApp({ env: { MINICRAFT_START: 'about:blank' } });
      apps.push(app);
      let used = false;
      const ctx = {
        app,
        async newPage() {
          let page;
          if (!used) { used = true; page = await app.firstWindow(); } else {
            const next = app.waitForEvent('window');
            await app.evaluate(() => globalThis.minicraftNewWindow('', 'about:blank'));
            page = await next;
          }
          const vp = opts.viewport ?? { width: 960, height: 540 };
          await (await app.browserWindow(page)).evaluate((w, v) => w.setContentSize(v.width, v.height), vp);
          // (a test's page.context().close() closes the app)
          const real = page.context(), own = real.close.bind(real);
          let going = false;
          real.close = () => { if (going) return own(); going = true; return app.close(); };
          return page;
        },
        close: () => app.close(),
      };
      return ctx;
    },
    async close() { for (const a of apps) await a.close().catch(() => {}); },
  };
}

// Open the game on a fresh new world. opts: { seed, settings (merged into the saved settings), query (extra
// address text), viewport, ctx (a browser context to reuse, for keeping storage) }.
async function openGame(browser, opts = {}) {
  const ctx = opts.ctx ?? await browser.newContext({ viewport: opts.viewport ?? { width: 960, height: 540 }, deviceScaleFactor: opts.dpr ?? 1 });
  const page = await ctx.newPage();
  page.errors = [];
  page.on('pageerror', (e) => page.errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') page.errors.push(m.text()); });
  const settings = { tips: false, guided: false, music: 0, volume: 0, ...(opts.settings ?? {}) };
  if (!opts.ctx) await page.addInitScript((s) => { try { if (!sessionStorage.getItem('t-init')) { localStorage.clear(); localStorage.setItem('minicraft-settings-v1', JSON.stringify(s)); sessionStorage.setItem('t-init', '1'); } } catch { /* */ } }, settings);
  const q = `?seed=${opts.seed ?? 12345}${opts.query ?? ''}`;
  await page.goto(GAME + q);
  await page.waitForFunction(() => window.minicraft?.world && !window.minicraft.paused, null, { timeout: 120000 });
  await settle(page);
  return page;
}

// Wait until every chunk in view round the player is meshed and nothing is waiting to be.
async function settle(page, timeout = 120000) {
  await page.waitForFunction(() => {
    const m = window.minicraft, w = m.world, p = m.player.pos;
    const s = w.stats(p.x, p.z);
    return w.readiness(p.x, p.z, w.renderDistance, p.y) >= 1 && s.waiting === 0 && s.pending === 0;
  }, null, { timeout, polling: 250 });
  await page.waitForTimeout(300);
}

// Put the player somewhere (flying, so they stay put) and wait for the land there.
async function goTo(page, x, y, z, yaw = 0, pitch = 0) {
  await page.evaluate(([x, y, z, yaw, pitch]) => {
    const m = window.minicraft;
    if (!m.player.flying) m.toggleFly?.();
    m.player.pos.set(x, y, z); m.player.vel?.set?.(0, 0, 0);
    m.player.yaw = yaw; m.player.pitch = pitch;
  }, [x, y, z, yaw, pitch]);
  await page.waitForTimeout(200);
  await settle(page);
}

// What is drawn: the renderer's numbers for one frame, and the chunk meshes in the scene.
// (The renderer's own counters only hold the last of the frame's passes, so every pass is added up here, over a
// whole frame, from one animation frame to the next.)
// only: 'chunks' or 'creatures' counts just those (everything else is hidden for the frame).
async function sceneStats(page, only = null) {
  return page.evaluate((only) => new Promise((res) => {
    const m = window.minicraft, r = m.gfx.renderer;
    const hidden = [];
    if (only) {
      const mobRoots = new Set(m.mobs.mobs.map((x) => x.root));
      const chunkMeshes = new Set();
      m.world.scene.traverse((o) => { if (o.userData.chunks) chunkMeshes.add(o); });
      const underMob = (o) => { for (let p = o; p; p = p.parent) if (mobRoots.has(p)) return true; return false; };
      m.world.scene.traverse((o) => {
        if (!(o.isMesh || o.isPoints || o.isLine || o.isSprite) || !o.visible) return;
        const keep = only === 'chunks' ? chunkMeshes.has(o) : underMob(o);
        if (!keep) { o.visible = false; hidden.push(o); }
      });
    }
    if (!r.__sum) {
      const render = r.render.bind(r);
      r.__sum = { calls: 0, triangles: 0 };
      r.render = (...a) => { render(...a); r.__sum.calls += r.info.render.calls; r.__sum.triangles += r.info.render.triangles; };
    }
    requestAnimationFrame(() => requestAnimationFrame(() => {
      r.__sum.calls = 0; r.__sum.triangles = 0;
      requestAnimationFrame(() => {
        const { calls, triangles } = r.__sum;
        let meshes = 0, visibleMeshes = 0;
        m.world.scene.traverse((o) => { if (o.isMesh) { meshes++; if (o.visible) visibleMeshes++; } });
        for (const o of hidden) o.visible = true;
        res({ calls, triangles, programs: r.info.programs?.length ?? 0, meshes, visibleMeshes, ...m.world.meshStats() });
      });
    }));
  }), only);
}

// An open cell for the camera underground: air with air above, under solid ground, near (x, z) between y lo and hi.
async function caveSpot(page, x, z, lo, hi) {
  return page.evaluate(([x, z, lo, hi]) => {
    const w = window.minicraft.world, B = (id) => id !== 0;
    for (let r = 0; r < 40; r++) for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
      for (let y = lo; y < hi; y++) {
        const X = x + dx, Z = z + dz;
        if (!w.chunkAt(X, Z, y)) continue;
        if (w.get(X, y, Z) === 0 && w.get(X, y + 1, Z) === 0 && w.get(X, y + 2, Z) === 0 && B(w.get(X, y - 1, Z))) {
          let roof = 0; for (let k = 3; k < 30; k++) if (B(w.get(X, y + k, Z))) roof++;
          if (roof > 6) return { x: X + 0.5, y, z: Z + 0.5 };
        }
      }
    }
    return null;
  }, [Math.floor(x), Math.floor(z), lo, hi]);
}

module.exports = { BASE, GAME, DESKTOP, launchApp, check, done, launch, openGame, settle, goTo, caveSpot, sceneStats };
