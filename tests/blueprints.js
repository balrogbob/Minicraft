// (F3) Blueprints: turning and flipping blocks, the file and code, saving a build (with its signs and banners),
// building it in creative (and undoing it), a ghost in survival filled by hand and by the builder's satchel, the
// ghost saved with the world, the blueprint book's export and import, and the ghost shared when playing together.
// The last part needs the server from tests/run.sh (or `PORT=8123 node server/server.js`).
const { BASE, check, done, launch, openGame, settle } = require('./lib');

(async () => {
  const browser = await launch();
  const page = await openGame(browser, { seed: 4242 });
  check('the game starts with no errors', page.errors.length === 0, page.errors);

  // ---------- turning and flipping, the file and the code ----------
  const pure = await page.evaluate(async () => {
    const B = await import('./js/blocks.js'), P = await import('./js/blueprints.js');
    let bad = [], turned = 0;
    for (const b of B.BLOCKS) {
      if (!b) continue;
      const id = b.id, t = [id];
      for (let n = 0; n < 4; n++) t.push(P.turnId(t[n], 1, false));
      if (t[1] !== id) turned++;
      if (t[4] !== id && id !== 614) bad.push(`${id} ${b.name} turns ${t.join('>')}`);
      if (P.turnId(t[1], 1, false) !== P.turnId(id, 2, false) && id !== 614) bad.push(`${id} ${b.name}: two turns differ`);
      if (P.turnId(P.turnId(id, 0, true), 0, true) !== id) bad.push(`${id} ${b.name}: flipped twice isn't itself`);
    }
    // a stair turns its way round with the build; a torch on a wall stays on its wall
    const st = B.stairId(0, 0), dirs = B.FACING_DIRS;
    const stairOk = [0, 1, 2, 3].every((r) => { const f = B.BLOCKS[P.turnId(st, r, false)].facing; let [a, c] = dirs[0]; for (let n = 0; n < r; n++) [a, c] = [-c, a]; return dirs[f][0] === a && dirs[f][1] === c; });
    // a little build with a sign, a banner and a mod's block
    const cells = new Map([['1,0,2', st], ['0,0,0', B.STONE], ['4,1,6', B.SIGN + 1], ['2,1,3', B.BANNER_STAND], ['3,0,0', 3901]]);
    const bp = P.capture((x, y, z) => cells.get(`${x},${y},${z}`) ?? 0, (x, y, z, id) => (id === B.SIGN + 1 ? { s: 'Hello\nthere', c: 2 } : id === B.BANNER_STAND ? { b: '7a4m0|Test' } : null), 0, 0, 0, 5, 2, 7);
    const code = P.toCode(P.encode(bp, 'Little hut', (id) => (id === 3901 ? ['othermod:glow', 'Other Mod'] : null)));
    const back = P.decode(P.fromCode(code), () => 0, B.MISSING_BLOCK);
    const same = back.bp.data.every((v, i) => v === (bp.data[i] === 3901 ? B.MISSING_BLOCK : bp.data[i]));
    const t1 = P.transform(bp, 1, true), t4 = [1, 1, 1, 1].reduce((b2, r) => P.transform(b2, r, false), bp);
    const extrasOk = JSON.stringify([...back.bp.extras]) === JSON.stringify([...bp.extras]);
    let badFile = '';
    try { P.decode(new Uint8Array([1, 2, 3])); } catch (e) { badFile = e.message; }
    return { bad: bad.slice(0, 5), nbad: bad.length, turned, stairOk, codeLen: code.length, name: back.name, mods: back.mods, same, extrasOk,
      t1: [t1.w, t1.h, t1.d, P.solidCount(t1)], t4same: t4.data.every((v, i) => v === bp.data[i]), badFile };
  });
  check('every block turns back to itself after four quarter turns, and after two flips', pure.nbad === 0 && pure.turned > 500, pure);
  check('stairs turn round with the build', pure.stairOk, pure);
  check('a blueprint reads back the same from its code (with its sign, banner and name)', pure.same && pure.extrasOk && pure.name === 'Little hut' && pure.codeLen < 200, pure);
  check('a mod that isn\'t here is named, and its block is a placeholder', pure.mods.length === 1 && pure.mods[0] === 'Other Mod', pure);
  check('turned, the build is the other way round; turned four times, it\'s the same', pure.t1[0] === 7 && pure.t1[2] === 5 && pure.t1[3] === 5 && pure.t4same, pure);
  check('something that isn\'t a blueprint is refused', /isn't a blueprint/.test(pure.badFile), pure);

  // ---------- saving a build out of the world ----------
  const spot = await page.evaluate(async () => {
    const m = window.minicraft, w = m.world, B = await import('./js/blocks.js'), p = m.player.pos;
    const x0 = Math.floor(p.x) + 4, z0 = Math.floor(p.z) + 4;
    let y0 = 120; while (y0 > 0 && w.get(x0, y0, z0) === 0) y0--;
    y0 = Math.min(y0 + 1, 100);
    m.creative = true;
    // a floor, a stair facing one way, a sign with writing, a banner, a door and a wall torch
    for (let i = 0; i < 5; i++) for (let k = 0; k < 4; k++) w.setBlock(x0 + i, y0, z0 + k, B.PLANKS);
    for (let i = 0; i < 5; i++) for (let j = 1; j < 4; j++) for (let k = 0; k < 4; k++) w.setBlock(x0 + i, y0 + j, z0 + k, 0);
    w.setBlock(x0 + 1, y0 + 1, z0, B.stairId(0, 1));
    w.setBlock(x0 + 3, y0 + 1, z0 + 3, B.SIGN + 2); m.signs.set(x0 + 3, y0 + 1, z0 + 3, 'Welcome\nhome');
    w.setBlock(x0 + 2, y0 + 1, z0 + 2, B.BANNER_STAND + 1); m.frames.set(x0 + 2, y0 + 1, z0 + 2, 'B7a4m0|Hut');
    w.setBlock(x0 + 4, y0 + 1, z0 + 1, B.doorId(3, false, false)); w.setBlock(x0 + 4, y0 + 2, z0 + 1, B.doorId(3, false, true));
    w.setBlock(x0, y0 + 2, z0 + 3, 1);
    w.setBlock(x0 + 1, y0 + 2, z0 + 3, 16);
    return { x0, y0, z0 };
  });
  const saved = await page.evaluate(async ({ x0, y0, z0 }) => {
    const m = window.minicraft, B = await import('./js/blocks.js'), inv = m.inventory;
    inv.slots[inv.selected] = { id: B.BLUEPRINT, count: 3 };
    const h = m.saveBlueprint({ x0, y0, z0, w: 5, h: 3, d: 4 }, 'Hut');
    const held = inv.held(), named = inv.slots.find((s) => s?.id === B.BLUEPRINT && s.doc);
    const v = h && m.bpRead(h);
    return { h, heldCount: held?.count, namedDoc: named?.doc, doc: m.docs.get(h)?.t, size: v && [v.bp.w, v.bp.h, v.bp.d], extras: v && [...v.bp.extras.values()] };
  }, spot);
  check('a blank blueprint saves the build under its name (one blank used)', saved.h && saved.namedDoc === saved.h && saved.heldCount === 2 && saved.doc === 'Hut', saved);
  check('the blueprint keeps the sign\'s writing and the banner\'s design', saved.size?.join() === '5,3,4' && JSON.stringify(saved.extras).includes('Welcome') && JSON.stringify(saved.extras).includes('7a4m0|Hut'), saved);

  // ---------- creative: built at once, turned, and undone ----------
  const built = await page.evaluate(async ({ x0, y0, z0, h }) => {
    const m = window.minicraft, w = m.world, B = await import('./js/blocks.js'), P = await import('./js/blueprints.js'), inv = m.inventory;
    const i = inv.slots.findIndex((s) => s?.doc === h);
    inv.selected = i < 9 ? i : (inv.moveSlot?.(i, 0), 0);
    if (inv.held()?.doc !== h) { inv.slots[0] = { id: B.BLUEPRINT, count: 1, doc: h }; inv.selected = 0; }
    m.turnBlueprint(); // a quarter turn
    const ox = x0 + 10, oy = y0, oz = z0;
    const before = w.get(ox, oy + 1, oz);
    const v = m.bpRead(h), bp = P.transform(v.bp, 1, false);
    // tapped on the top of a block: the build goes on top of it, centred
    m.target = { x: ox + 2, y: oy - 1, z: oz + 2, nx: 0, ny: 1, nz: 0, id: w.get(ox + 2, oy - 1, oz + 2), t: 3 };
    const [gx, , gz] = m.bpOrigin(bp, m.target); // (where it goes: from the block aimed at, away from you)
    m.controls.hooks.place();
    let match = 0, total = 0;
    for (let j = 0; j < bp.h; j++) for (let k = 0; k < bp.d; k++) for (let ii = 0; ii < bp.w; ii++) { total++; if (w.get(gx + ii, oy + j, gz + k) === bp.data[ii + bp.w * (k + bp.d * j)]) match++; }
    // the stair, the sign and the banner: turned with it
    let sign = '', banner = '', stair = 0;
    for (let j = 0; j < bp.h; j++) for (let k = 0; k < bp.d; k++) for (let ii = 0; ii < bp.w; ii++) {
      const id = w.get(gx + ii, oy + j, gz + k);
      if (B.isSign(id)) sign = m.signs.get(gx + ii, oy + j, gz + k);
      if (B.isBannerBlock(id)) banner = m.frames.get(gx + ii, oy + j, gz + k);
      if (B.BLOCKS[id]?.stair) stair = id;
    }
    const undos = m.undoStack.length;
    m.undoEdit();
    let back = 0;
    for (let j = 0; j < bp.h; j++) for (let k = 0; k < bp.d; k++) for (let ii = 0; ii < bp.w; ii++) if (w.get(gx + ii, oy + j, gz + k) !== bp.data[ii + bp.w * (k + bp.d * j)]) back++;
    return { match, total, dims: [bp.w, bp.h, bp.d], sign, banner, stair, wantStair: P.turnId(B.stairId(0, 1), 1, false), undos, back, before };
  }, { ...spot, h: saved.h });
  check('creative: the turned build appears at once', built.match === built.total && built.dims.join() === '4,3,5', built);
  check('the stair, sign and banner come out turned and with their writing', built.stair === built.wantStair && built.sign === 'Welcome\nhome' && built.banner === 'B7a4m0|Hut', built);
  check('creative undo takes the build back', built.undos >= 1 && built.back > 5, built);

  // ---------- survival: a ghost to fill in ----------
  const ghost = await page.evaluate(async ({ x0, y0, z0, h }) => {
    const m = window.minicraft, w = m.world, B = await import('./js/blocks.js'), inv = m.inventory;
    m.creative = false;
    if (m.player.flying) m.toggleFly();
    const ox = x0, oy = y0, oz = z0 + 12;
    for (let i = -6; i < 11; i++) for (let k = -6; k < 11; k++) for (let j = 0; j < 4; j++) w.setBlock(ox + i, oy + j, oz + k, 0);
    for (let i = -6; i < 11; i++) for (let k = -6; k < 11; k++) w.setBlock(ox + i, oy - 1, oz + k, B.STONE);
    inv.slots[0] = { id: B.BLUEPRINT, count: 1, doc: h }; inv.selected = 0;
    while (m.bpHeld.r) m.turnBlueprint();
    m.target = { x: ox + 2, y: oy - 1, z: oz + 1, nx: 0, ny: 1, nz: 0, id: B.STONE, t: 3 };
    m.controls.hooks.place();
    const k = [...m.ghosts.keys()][0], g = m.ghosts.get(k);
    return { n: m.ghosts.size, k, left: g?.left, missing: g && Object.fromEntries(g.missing), built: w.get(ox + 1, oy + 1, oz) };
  }, { ...spot, h: saved.h });
  check('survival: the blueprint sets down a ghost, and builds nothing', ghost.n === 1 && ghost.left > 20 && ghost.built === 0, ghost);
  await page.waitForTimeout(800);
  const hud = await page.evaluate(() => ({ shown: !document.getElementById('bp-missing').classList.contains('hidden'), items: document.querySelectorAll('#bp-missing-list .bp-need').length, head: document.getElementById('bp-missing-head').textContent, drawn: window.minicraft.ghostView.count }));
  check('the ghost is drawn, and the hotbar shows what it still needs', hud.shown && hud.items >= 3 && /to build/.test(hud.head) && hud.drawn === ghost.left, { hud, ghost });

  // a stair put in by hand, facing the wrong way, takes the ghost's facing
  const byHand = await page.evaluate(async () => {
    const m = window.minicraft, w = m.world, B = await import('./js/blocks.js'), g = [...m.ghosts.values()][0];
    let at = null;
    for (let j = 0; j < g.bp.h && !at; j++) for (let k = 0; k < g.bp.d && !at; k++) for (let i = 0; i < g.bp.w && !at; i++) if (B.BLOCKS[g.bp.data[i + g.bp.w * (k + g.bp.d * j)]]?.stair) at = [g.x + i, g.y + j, g.z + k, g.bp.data[i + g.bp.w * (k + g.bp.d * j)]];
    const wrong = B.stairId(0, (B.BLOCKS[at[3]].facing + 2) % 4);
    w.setBlock(at[0], at[1] - 1, at[2], B.PLANKS); // (the floor under it first)
    m.checkGhost(g);
    const left0 = g.left;
    m.inventory.slots[1] = { id: B.stairId(0, 0), count: 1 }; m.inventory.selected = 1;
    m.target = { x: at[0], y: at[1] - 1, z: at[2], nx: 0, ny: 1, nz: 0, id: w.get(at[0], at[1] - 1, at[2]), t: 2 };
    m.player.pos.set(at[0] + 0.5 + 3 * B.FACING_DIRS[(B.BLOCKS[wrong].facing)][0], m.player.pos.y, at[2] + 0.5);
    m.controls.hooks.place();
    const got = w.get(at[0], at[1], at[2]);
    m.checkGhost(g);
    return { got, want: at[3], left0, left: g.left };
  });
  check('a matching block placed by hand fills the ghost, turned to the ghost\'s facing', byHand.got === byHand.want && byHand.left === byHand.left0 - 1, byHand);

  // the satchel fills the rest from the inventory, a few blocks a second, while you're near
  const fill = await page.evaluate(async () => {
    const m = window.minicraft, B = await import('./js/blocks.js'), inv = m.inventory, g = [...m.ghosts.values()][0];
    const need = Object.fromEntries(g.missing);
    inv.slots.fill(null);
    inv.slots[0] = { id: B.BUILDERS_SATCHEL, count: 1 }; inv.selected = 0;
    let i = 1;
    for (const [id, n] of Object.entries(need)) inv.slots[i++] = { id: +id, count: n + 2 };
    m.player.pos.set(g.x - 0.5, g.y + 0.01, g.z - 0.5);
    return { need, left: g.left };
  });
  const t0 = Date.now();
  await page.waitForFunction(() => window.minicraft.ghosts.size === 0, null, { timeout: 60000 }).catch(() => {});
  const secs = (Date.now() - t0) / 1000;
  const after = await page.evaluate(async ({ x0, y0, z0 }) => {
    const m = window.minicraft, w = m.world, B = await import('./js/blocks.js'), inv = m.inventory;
    const left = {};
    for (const s of inv.slots) if (s && s.id !== B.BUILDERS_SATCHEL) left[s.id] = (left[s.id] ?? 0) + s.count;
    let sign = '', banner = '';
    const ox = x0, oy = y0, oz = z0 + 12;
    for (let i = -6; i < 11; i++) for (let j = 0; j < 4; j++) for (let k = -6; k < 11; k++) {
      const id = w.get(ox + i, oy + j, oz + k);
      if (B.isSign(id)) sign = m.signs.get(ox + i, oy + j, oz + k);
      if (B.isBannerBlock(id)) banner = m.frames.get(ox + i, oy + j, oz + k);
    }
    return { ghosts: m.ghosts.size, left, sign, banner, hud: document.getElementById('bp-missing').classList.contains('hidden') };
  }, spot);
  check('the builder\'s satchel finishes the ghost from the inventory', after.ghosts === 0 && Object.keys(fill.need).every((id) => after.left[id] === 2), { fill, after });
  check('at a few blocks a second', secs > fill.left / 8 && secs < fill.left / 2 + 10, { secs, left: fill.left });
  check('the sign gets its writing and the banner its design; the list goes away', after.sign === 'Welcome\nhome' && after.banner === 'B7a4m0|Hut' && after.hud, after);

  // ---------- the ghost is saved with the world, and can be cleared ----------
  await page.evaluate(async ({ x0, y0, z0, h }) => {
    const m = window.minicraft, B = await import('./js/blocks.js'), inv = m.inventory;
    inv.slots.fill(null); inv.slots[0] = { id: B.BLUEPRINT, count: 1, doc: h }; inv.selected = 0;
    m.target = { x: x0 + 2, y: y0 - 1, z: z0 + 30, nx: 0, ny: 1, nz: 0, id: 3, t: 3 };
    m.controls.hooks.place();
    m.saveGame();
  }, { ...spot, h: saved.h });
  const kept = await page.evaluate(() => [...window.minicraft.ghosts.keys()]);
  await page.reload();
  await page.waitForFunction(() => window.minicraft?.world && !window.minicraft.paused, null, { timeout: 120000 });
  await settle(page);
  const reloaded = await page.evaluate(() => ({ keys: [...window.minicraft.ghosts.keys()], doc: window.minicraft.docs.size }));
  check('the ghost is saved with the world', kept.length === 1 && reloaded.keys.join() === kept.join(), { kept, reloaded });
  const cleared = await page.evaluate((k) => { const m = window.minicraft; m.player.pos.set(...k.split(',').map(Number)); m.clearGhost(m.nearestGhost().k); return m.ghosts.size; }, kept[0]);
  check('and it can be cleared', cleared === 0, cleared);

  // ---------- the blueprint book: put in, code, import ----------
  const book = await page.evaluate(async (h) => {
    const m = window.minicraft, B = await import('./js/blocks.js'), P = await import('./js/blueprints.js'), inv = m.inventory;
    inv.slots.fill(null);
    inv.slots[0] = { id: B.BLUEPRINT_BOOK, count: 1 }; inv.slots[1] = { id: B.BLUEPRINT, count: 1, doc: h }; inv.slots[2] = { id: B.BLUEPRINT, count: 2 };
    inv.selected = 0;
    m.controls.hooks.place(); // opens the book
    const open = !document.getElementById('bp-book').classList.contains('hidden');
    m.bookPutAll();
    const inBook = m.bookList(inv.slots[0]).length, carried = inv.slots[1];
    const code = m.bookCode(0);
    const rows0 = document.querySelectorAll('#bp-book-list li').length;
    const h2 = m.bookImport(P.fromCode(code));
    const blanks = inv.slots[2]?.count ?? 0;
    m.bookTake(0);
    const taken = inv.slots.some((s) => s?.id === B.BLUEPRINT && s.doc === h);
    m.closeBpBook();
    return { open, inBook, carried, rows0, same: h2 === h, blanks, after: m.bookList(inv.slots[0]).length, taken, paused: m.paused };
  }, saved.h);
  check('the blueprint book opens and takes the blueprints you carry', book.open && book.inBook === 1 && !book.carried && book.rows0 === 1, book);
  check('a blueprint\'s code imports again (on a blank, in survival), and can be taken out', book.same && book.blanks === 1 && book.taken && book.after === 1 && !book.paused, book);
  check('no errors so far', page.errors.length === 0, page.errors);
  await page.close();

  // ---------- playing together: the ghost is shared, filling it is an ordinary edit ----------
  const a = await openGame(browser, { seed: 777 }), b = await openGame(browser, { seed: 778 });
  const tag = String(Date.now() % 100000);
  const join = async (p, name) => {
    await p.evaluate(([url, n]) => { document.getElementById('mp-url').value = url; document.getElementById('mp-name').value = n; document.getElementById('btn-mp-join').click(); }, [BASE.replace(/^http/, 'ws').replace(/\/?$/, '/mc'), name]);
    await p.waitForFunction(() => window.minicraft.net.live && window.minicraft.world && !window.minicraft.paused, null, { timeout: 60000 });
    await settle(p);
  };
  await join(a, 'Bp' + tag); await join(b, 'Bq' + tag);
  const at = await a.evaluate(async () => {
    const m = window.minicraft, w = m.world, P = await import('./js/blueprints.js'), B = await import('./js/blocks.js'), p = m.player.pos;
    const x = Math.floor(p.x) + 3, z = Math.floor(p.z) + 3;
    let y = 120; while (y > 0 && w.get(x, y, z) === 0) y--;
    y = Math.min(y + 1, 100);
    const bp = { w: 2, h: 2, d: 1, data: new Uint16Array([B.STONE, B.STONE, B.PLANKS, B.PLANKS]), extras: new Map() };
    m.net.capture++; try { for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) w.setBlock(x + i, y + j, z, 0); } finally { m.net.capture--; }
    m.creative = false;
    m.addGhost(x, y, z, bp, 'Shared');
    return { x, y, z, k: `${x},${y},${z}`, P: !!P };
  });
  await b.evaluate(({ x, y, z }) => { const m = window.minicraft; if (!m.player.flying) m.toggleFly(); m.player.pos.set(x + 0.5, y + 4, z - 3.5); }, at);
  await settle(b);
  await b.waitForFunction((k) => window.minicraft.ghosts.has(k), at.k, { timeout: 15000 }).catch(() => {});
  const seenB = await b.evaluate((k) => ({ has: window.minicraft.ghosts.has(k), name: window.minicraft.ghosts.get(k)?.name }), at.k);
  check('the other player sees the ghost', seenB.has && seenB.name === 'Shared', seenB);
  await b.evaluate(({ x, y, z }) => { const m = window.minicraft; m.net.capture++; try { m.world.setBlock(x, y, z, 3); } finally { m.net.capture--; } }, at);
  await a.waitForFunction(({ x, y, z }) => window.minicraft.world.get(x, y, z) === 3, at, { timeout: 15000 }).catch(() => {});
  await a.waitForTimeout(800);
  const leftA = await a.evaluate((k) => { const m = window.minicraft, g = m.ghosts.get(k); m.checkGhost(g); return g.left; }, at.k);
  check('a block the other player puts in fills it for both', leftA === 3, leftA);
  await a.evaluate((k) => window.minicraft.clearGhost(k), at.k);
  await b.waitForFunction((k) => !window.minicraft.ghosts.has(k), at.k, { timeout: 15000 }).catch(() => {});
  check('clearing it clears it for both', await b.evaluate((k) => !window.minicraft.ghosts.has(k), at.k));
  check('no errors playing together', a.errors.length === 0 && b.errors.length === 0, [...a.errors, ...b.errors]);

  await browser.close();
  done();
})().catch((e) => { console.log('FAIL crashed', e.message); process.exit(1); });
