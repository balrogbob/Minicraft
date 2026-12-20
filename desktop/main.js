// (F9) Minicraft's desktop app: the game in its own window, from its own files, with no web server and no
// network needed. Run it with `npm start` here (or `npm run desktop` in the repo's folder); `npm run dist`
// makes an installer.
//
// - The game is served to the window from app://minicraft/, a scheme of the app's own (the browser won't load the
//   game's modules and workers from file:// pages). Its storage (settings, worlds, blueprints) is kept in the
//   app's data folder, apart from any browser's, so clearing a browser's data doesn't touch it.
// - "Host a game" (in Multiplayer) starts the game's own server (server/server.js, run by the app as Node) with its
//   world in the app's data folder; quitting the app, or "Stop hosting", saves that world and stops it.
// - Exports (worlds, blueprints, photos) ask where to save; importing opens the system's file picker.
// - F11 (Ctrl+Cmd+F on a Mac) toggles full screen. There's no browser menu, so Ctrl+W, Ctrl+R and F5 do nothing.
// - For the tests (tests/desktop.js, and DESKTOP=1 tests/run.sh): MINICRAFT_USER_DATA (a data folder of their own),
//   MINICRAFT_DOWNLOADS (save there without asking), MINICRAFT_QUERY (added to the game's address) and
//   MINICRAFT_START (another first page).
'use strict';

const { app, BrowserWindow, Menu, dialog, ipcMain, protocol, shell } = require('electron');
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const SCHEME = 'app';
const ORIGIN = `${SCHEME}://minicraft`;
// the game's files: the repo's folder when run from here, or the copy beside the app once installed
const GAME = app.isPackaged ? path.join(process.resourcesPath, 'game') : path.resolve(__dirname, '..');
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8', '.md': 'text/plain; charset=utf-8', '.wasm': 'application/wasm',
};
const HIDDEN = [/^\/server\//, /^\/desktop\//, /^\/tests\//, /(^|\/)\./];

// (tests) a separate data folder, and downloads saved there without asking
if (process.env.MINICRAFT_USER_DATA) app.setPath('userData', process.env.MINICRAFT_USER_DATA);
const DOWNLOADS = process.env.MINICRAFT_DOWNLOADS || '';

// A game wants the graphics card even where the browser would rule it out (older cards and drivers): the game
// turns its effects down by itself if it's slow.
app.commandLine.appendSwitch('ignore-gpu-blocklist');
// it's a game that runs offline: no browser updates or other calls home
app.commandLine.appendSwitch('disable-component-update');

protocol.registerSchemesAsPrivileged([{ scheme: SCHEME, privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true, codeCache: true } }]);

async function serve(req) {
  const url = new URL(req.url);
  let p = decodeURIComponent(url.pathname);
  if (p === '/' || p === '') p = '/index.html';
  const file = path.join(GAME, p);
  if (url.host !== 'minicraft' || !file.startsWith(GAME + path.sep) || HIDDEN.some((r) => r.test(p))) return new Response('Not found', { status: 404 });
  try {
    const data = await fs.promises.readFile(file);
    return new Response(data, { headers: { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-cache' } });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}

// ---------- the window ----------
const windows = new Set();
function createWindow(query = '', start = process.env.MINICRAFT_START) {
  const win = new BrowserWindow({
    width: 1280, height: 800, minWidth: 360, minHeight: 300, backgroundColor: '#87b6e8', title: 'Minicraft', show: false, autoHideMenuBar: true,
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false, backgroundThrottling: false },
  });
  windows.add(win);
  win.on('closed', () => windows.delete(win));
  win.once('ready-to-show', () => win.show());
  // links to anywhere else open in the system's browser; the window itself never leaves the game
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith(ORIGIN + '/')) { e.preventDefault(); if (/^https?:/.test(url)) shell.openExternal(url); } });
  // F11 for full screen (and Ctrl+Shift+I for the developer tools); the browser's own keys aren't there to get in the way
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11' || (process.platform === 'darwin' && input.control && input.meta && input.key.toLowerCase() === 'f')) { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
    else if ((input.control || input.meta) && input.shift && input.key.toLowerCase() === 'i') { win.webContents.toggleDevTools(); e.preventDefault(); }
  });
  win.loadURL(start || `${ORIGIN}/index.html${query}`); // ((tests) MINICRAFT_START: another first page)
  return win;
}
global.minicraftNewWindow = createWindow; // (for the tests: a second window on the same data)

// On a Mac the app menu has to exist (for Quit, and copy and paste in text boxes); elsewhere there's none.
function setMenu() {
  if (process.platform !== 'darwin') { Menu.setApplicationMenu(null); return; }
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { role: 'appMenu' },
    { label: 'Edit', submenu: [{ role: 'undo' }, { role: 'redo' }, { type: 'separator' }, { role: 'cut' }, { role: 'copy' }, { role: 'paste' }, { role: 'selectAll' }] },
    { label: 'View', submenu: [{ role: 'togglefullscreen' }] },
    { role: 'windowMenu' },
  ]));
}

// ---------- saving files: ask where ----------
const SAVE_KINDS = { '.json': ['Minicraft world', ['json']], '.mcbp': ['Minicraft blueprint', ['mcbp']], '.png': ['Picture', ['png']] };
function onDownload(e, item) {
  const name = item.getFilename();
  if (DOWNLOADS) { item.setSavePath(path.join(DOWNLOADS, name)); return; }
  const kind = SAVE_KINDS[path.extname(name).toLowerCase()];
  item.setSaveDialogOptions({ title: 'Save', defaultPath: path.join(app.getPath('documents'), name), filters: kind ? [{ name: kind[0], extensions: kind[1] }, { name: 'All files', extensions: ['*'] }] : [] });
}

// ---------- hosting a game ----------
let host = null; // { proc, port, stopping }
const lanAddresses = () => Object.values(os.networkInterfaces()).flat().filter((n) => n && n.family === 'IPv4' && !n.internal).map((n) => n.address);
const hostInfo = () => (host?.port ? { hosting: true, port: host.port, local: `ws://localhost:${host.port}/mc`, share: lanAddresses().map((a) => `http://${a}:${host.port}`) } : { hosting: false });

function startServer(port, name) {
  return new Promise((resolve) => {
    const dir = path.join(app.getPath('userData'), 'server');
    fs.mkdirSync(dir, { recursive: true });
    // the app's own executable, run as Node (it has Node in it)
    const proc = spawn(process.execPath, [path.join(GAME, 'server', 'server.js')], {
      env: { ...process.env, ELECTRON_RUN_AS_NODE: '1', PORT: String(port), DATA: path.join(dir, 'world.json'), ...(name ? { OPS: name } : {}) },
      stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true,
    });
    let out = '', done = false;
    const finish = (ok) => { if (!done) { done = true; resolve(ok ? proc : null); } };
    proc.stdout.on('data', (d) => { out += d; if (/server running/i.test(out)) finish(true); });
    proc.stderr.on('data', (d) => { out += d; });
    proc.on('exit', () => { finish(false); if (host?.proc === proc) { host = null; for (const w of windows) w.webContents.send('host:stopped'); } });
    setTimeout(() => finish(false), 15000);
  });
}
async function startHost(opts = {}) {
  if (host?.port) return hostInfo();
  const name = String(opts.name ?? '').replace(/[^\w .-]/g, '').slice(0, 20);
  for (let port = 8080; port < 8090; port++) { // (the next port along if one's taken)
    const proc = await startServer(port, name);
    if (proc) { host = { proc, port }; return hostInfo(); }
  }
  return { hosting: false, error: 'The server couldn\'t start (ports 8080 to 8089 are all taken?)' };
}
function stopHost() {
  const h = host;
  if (!h) return Promise.resolve(hostInfo());
  host = null;
  return new Promise((resolve) => {
    const t = setTimeout(() => { try { h.proc.kill(); } catch { /* (gone) */ } }, 5000);
    h.proc.once('exit', () => { clearTimeout(t); resolve(hostInfo()); });
    try { h.proc.stdin.write('stop\n'); } catch { h.proc.kill(); } // (it saves the world, then stops)
  });
}

ipcMain.handle('host:start', (e, opts) => startHost(opts));
ipcMain.handle('host:stop', () => stopHost());
ipcMain.handle('host:status', () => hostInfo());
ipcMain.handle('win:fullscreen', (e) => { const w = BrowserWindow.fromWebContents(e.sender); w?.setFullScreen(!w.isFullScreen()); return w?.isFullScreen(); });
ipcMain.handle('app:info', () => ({ version: app.getVersion(), platform: process.platform, data: app.getPath('userData') }));

// ---------- the app ----------
if (!app.requestSingleInstanceLock({}) && !process.env.MINICRAFT_USER_DATA) app.quit();
else {
  app.on('second-instance', () => { const w = [...windows][0]; if (w) { if (w.isMinimized()) w.restore(); w.focus(); } });
  app.whenReady().then(() => {
    protocol.handle(SCHEME, serve);
    setMenu();
    require('electron').session.defaultSession.on('will-download', onDownload);
    createWindow(process.env.MINICRAFT_QUERY || '');
    app.on('activate', () => { if (!windows.size) createWindow(); });
  });
  app.on('window-all-closed', () => { if (process.platform !== 'darwin' || process.env.MINICRAFT_USER_DATA) app.quit(); });
  // the hosted world is saved before the app goes
  let quitting = false;
  app.on('before-quit', (e) => {
    if (!host || quitting) return;
    e.preventDefault(); quitting = true;
    stopHost().finally(() => app.quit());
  });
  process.on('uncaughtException', (err) => { dialog.showErrorBox('Minicraft', String(err?.stack ?? err)); });
}
