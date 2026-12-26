// (F7) Clothes, the battery saver and the UI scale: the clothes items and their icons; making them at a loom, and
// recolouring them there or with a paint roller; the four clothes slots (only the right piece in each; a banner is a
// cape); drawn on your figure, on the viewmodel's sleeve and on armour stands; kept in the save; the workers' own
// clothes in their trades.
const { check, done, launch, openGame, settle } = require('./lib');

(async () => {
  const browser = await launch();
  const page = await openGame(browser, { seed: 4242 });
  check('the game starts with no errors', page.errors.length === 0, page.errors);

  // ---------- the items ----------
  const defs = await page.evaluate(async () => {
    const B = await import('./js/blocks.js'), C = await import('./js/clothes.js'), m = window.minicraft;
    const ids = C.CLOTH_STYLES.map((_, i) => C.CLOTHES + i);
    const free = ids.filter((id) => B.BLOCKS[id]);
    const perSlot = [0, 1, 2, 3].map((k) => C.CLOTH_STYLES.filter((st) => st.slot === k && !st.job).length);
    return { n: ids.length, made: C.CLOTH_STYLES.filter((st) => !st.job).length, jobs: C.CLOTH_STYLES.filter((st) => st.job).map((st) => st.job),
      perSlot, free: free.length, named: ids.every((id) => B.ITEMS[id]?.name && B.ITEMS[id].stack === 1 && B.ITEMS[id].clothes === C.clothSlot(id)), hint: m.CLOTHES_SLOT,
      shapes: ids.every((id) => C.clothBoxes(id, 0x808080).length > 0) };
  });
  check('24 pieces made at the loom, six for each slot, and 8 workers\' pieces', defs.made === 24 && defs.perSlot.every((n) => n === 6) && defs.jobs.length === 8, defs);
  check('each is an item that stacks to one, with a shape to wear', defs.named && defs.shapes && defs.free === 0, defs);

  // ---------- the loom: make a piece, recolour it ----------
  const loom = await page.evaluate(async () => {
    const m = window.minicraft, B = await import('./js/blocks.js'), C = await import('./js/clothes.js'), inv = m.inventory;
    m.creative = false;
    inv.slots.fill(null);
    inv.slots[1] = { id: B.WOOL, count: 10 }; inv.slots[2] = { id: B.DYE + 7, count: 2 }; inv.slots[3] = { id: B.DYE + 2, count: 1 };
    inv.selected = 0;
    m.openClothesLoom(null);
    const shown = !document.getElementById('loom-clothes').classList.contains('hidden') && document.getElementById('loom-banner').classList.contains('hidden');
    const buttons = document.querySelectorAll('#loom-cl-styles .loom-cloth').length;
    document.querySelectorAll('#loom-cl-colours .loom-swatch')[7].click(); // (blue)
    const coat = C.CLOTH_STYLES.findIndex((st) => st.key === 'longcoat');
    m.makeCloth(coat);
    const made = inv.slots.find((s) => s?.id === C.CLOTHES + coat), madeDye = made?.dye;
    const spent = { wool: inv.count(B.WOOL), blue: inv.count(B.DYE + 7) };
    // recolour it: come back to the loom holding it
    inv.selected = inv.slots.indexOf(made);
    document.getElementById('btn-close-loom').click();
    m.openClothesLoom(inv.held());
    document.querySelectorAll('#loom-cl-colours .loom-swatch')[2].click(); // (red)
    document.querySelector('#loom-cl-held button').click();
    const red = inv.held().dye, redLeft = inv.count(B.DYE + 2);
    // with no wool left for it, a robe can't be made
    m.makeCloth(C.CLOTH_STYLES.findIndex((st) => st.key === 'robe'));
    const robes = inv.slots.filter((s) => s?.id === C.CLOTHES + C.CLOTH_STYLES.findIndex((st) => st.key === 'robe')).length;
    document.getElementById('btn-close-loom').click();
    return { shown, buttons, made: made && { dye: madeDye }, spent, red, redLeft, robes, ach: m.achieved.has('tailor') };
  });
  check('tapped without a banner, the loom makes clothes (24 to choose from)', loom.shown && loom.buttons === 24, loom);
  check('a long coat takes 5 wool and a blue dye, and comes out blue', loom.made?.dye === 7 && loom.spent.wool === 5 && loom.spent.blue === 1, loom);
  check('held at the loom, it can be dyed red', loom.red === 2 && loom.redLeft === 0, loom);
  check('without enough wool nothing is made; making one earns "Dressed the Part"', loom.robes === 0 && loom.ach, loom);

  // ---------- the paint roller recolours clothes ----------
  const roll = await page.evaluate(async () => {
    const m = window.minicraft, B = await import('./js/blocks.js'), C = await import('./js/clothes.js'), inv = m.inventory;
    inv.slots.fill(null);
    inv.slots[0] = { id: B.PAINT_ROLLER, count: 1, paint: 5 * 1000 + 3 }; // (green, 3 coats)
    inv.slots[1] = { id: C.CLOTHES + 0, count: 1 };
    const els = document.querySelectorAll('#inv-hotbar .slot');
    els[0].click(); els[1].click();
    return { dye: inv.slots[1]?.dye, coats: inv.slots[0].paint % 1000 };
  });
  check('a loaded roller dropped on a hat dyes it (one coat)', roll.dye === 5 && roll.coats === 2, roll);

  // ---------- wearing them: the slots, your figure, your look ----------
  const wear = await page.evaluate(async () => {
    const m = window.minicraft, B = await import('./js/blocks.js'), C = await import('./js/clothes.js'), inv = m.inventory, S = m.CLOTHES_SLOT;
    const boxes = () => { let n = 0; m.avatar.root.traverse((o) => { if (o.isMesh) n++; }); return n; };
    inv.slots.fill(null);
    const before = boxes();
    inv.slots[0] = { id: C.CLOTHES + 6, count: 1, dye: 2 }; // a long coat
    m.swapClothes(S + 0, 0); // (not in the hat slot)
    const refused = m.clothes[0] === null && inv.slots[0]?.id === C.CLOTHES + 6;
    m.swapClothes(S + 1, 0);
    const coat = m.clothes[1]?.id === C.CLOTHES + 6 && !inv.slots[0];
    // tap holding a hat to put it on
    inv.slots[0] = { id: C.CLOTHES + 5, count: 1 }; inv.selected = 0; // a top hat
    m.target = null; m.controls.hooks.place();
    const hat = m.clothes[0]?.id === C.CLOTHES + 5;
    const after = boxes();
    const look = m.lookNow();
    const sleeve = m.viewmodel.shirt.getHexString();
    // armour still counts under them
    m.armour[1] = B.armourId(2, 1);
    const armourStill = m.armour[1] && m.clothes[1];
    m.armour[1] = null;
    // a banner in the coat slot is a cape
    m.swapClothes(S + 1, 1); // (coat off, into slot 1)
    inv.slots[2] = { id: B.BANNER, count: 1, pat: '2a5' };
    m.swapClothes(2, S + 1);
    const cape = { worn: m.clothes[1]?.id === B.BANNER, look: m.lookNow().cape, mat: !!m.avatar.capeMat };
    // the panel shows them
    m.renderInventory();
    const slots = [...document.querySelectorAll('#inv-clothes .slot')].map((el) => !!el.querySelector('img'));
    return { refused, coat, hat, more: after - before, look: look.clothes, sleeve, armourStill: !!armourStill, cape, slots };
  });
  check('a coat won\'t go in the hat slot, and does go in the coat slot', wear.refused && wear.coat, wear);
  check('tapping with a hat puts it on', wear.hat, wear);
  check('they\'re drawn on your figure', wear.more >= 8, wear);
  check('your look carries them (style and colour)', JSON.stringify(wear.look) === JSON.stringify([[5, -1], [6, 2], 0, 0]), wear.look);
  check('the first-person sleeve takes the coat\'s colour', wear.sleeve === 'b23028', wear.sleeve);
  check('armour still counts with clothes over it', wear.armourStill, wear);
  check('a banner in the coat slot is worn as a cape', wear.cape.worn && wear.cape.look === '2a5' && wear.cape.mat, wear.cape);
  check('the clothes slots show what\'s worn', wear.slots[0] && wear.slots[1] && !wear.slots[2], wear.slots);

  // ---------- the armour stand holds them too ----------
  const stand = await page.evaluate(async () => {
    const m = window.minicraft, B = await import('./js/blocks.js'), C = await import('./js/clothes.js'), inv = m.inventory;
    const p = m.player.pos, x = Math.floor(p.x) + 2, y = Math.floor(p.y), z = Math.floor(p.z);
    m.world.setBlock(x, y, z, B.ARMOUR_STAND);
    m.clothes[3] = { id: C.CLOTHES + 22, count: 1, dye: 4 }; // tall boots, yellow
    m.useStand(x, y, z);
    const gear = m.standGear(x, y, z), worn = m.clothes.map((c) => c?.id ?? null);
    // (the game draws it on a later frame: a few seconds at most, on a slow machine with the world busy)
    let n = 0;
    for (let t = 0; t < 24 && n < 6; t++) {
      await new Promise((r) => setTimeout(r, 250));
      n = 0; m.frames.panels.get(`${x},${y},${z}`)?.mesh.traverse((o) => { if (o.isMesh) n++; });
    }
    // and back
    m.useStand(x, y, z);
    const back = m.clothes.map((c) => c?.id ?? null), boots = m.clothes[3]?.dye;
    m.useStand(x, y, z);
    inv.slots.fill(null);
    const drops = m.standDrops(x, y, z);
    const got = inv.slots.filter(Boolean).map((s) => [s.id, s.dye ?? s.pat ?? null]);
    m.world.setBlock(x, y, z, 0);
    return { gear: gear.slice(5), worn, drawn: n, back, boots, drops, got };
  });
  check('the stand takes your clothes (with their colours, and the cape)', stand.gear[0]?.[0] && stand.gear[1]?.[1] === '2a5' && stand.gear[3]?.[1] === 4 && stand.worn.every((v) => v === null), stand);
  check('and draws them', stand.drawn >= 6, stand);
  check('and gives them back', stand.back[0] && stand.back[1] && !stand.back[2] && stand.back[3] && stand.boots === 4, stand);
  check('broken, it gives the clothes back as they were', stand.drops.length === 0 && stand.got.length === 3 && stand.got.some(([, d]) => d === '2a5'), stand);

  // ---------- kept with the world ----------
  await page.evaluate(async () => {
    const m = window.minicraft, C = await import('./js/clothes.js');
    m.clothes[0] = { id: C.CLOTHES + 1, count: 1, dye: 6 };
    m.clothes[2] = { id: C.CLOTHES + 14, count: 1 };
    m.saveGame();
  });
  await page.reload();
  await page.waitForFunction(() => window.minicraft?.world && !window.minicraft.paused, null, { timeout: 120000 });
  await settle(page);
  const kept = await page.evaluate(() => ({ clothes: window.minicraft.clothes.map((c) => c && [c.id, c.dye ?? null]), look: window.minicraft.lookNow().clothes }));
  check('what you wear is saved with the world', JSON.stringify(kept.clothes.slice(0, 3)) === JSON.stringify([[3456, 6], null, [3469, null]]), kept);

  // ---------- the workers sell their own ----------
  const trades = await page.evaluate(async () => {
    const m = window.minicraft, C = await import('./js/clothes.js');
    const sold = new Set();
    for (const prof of ['farmer', 'smith', 'fisher', 'cleric', 'blacksmith', 'mechanic', 'cook', 'harbourmaster']) {
      for (let k = 0; k < 30; k++) {
        const v = { spec: { villager: true }, profession: prof, role: null };
        m.mobs.onVillagerSpawn(v);
        for (const [, [id]] of v.trades) if (C.isClothes(id)) sold.add(C.CLOTH_STYLES[id - C.CLOTHES].key);
      }
    }
    return [...sold].sort();
  });
  check('the village workers sell their own clothes', trades.length === 8, trades);

  // ---------- (F7) the battery saver ----------
  const saver = await page.evaluate(async () => {
    const m = window.minicraft, s = m.settings;
    const frames = async (ms) => { let n = 0, at = m.battery.frameAt; const t0 = performance.now(); while (performance.now() - t0 < ms) { await new Promise((r) => setTimeout(r, 4)); if (m.battery.frameAt !== at) { n++; at = m.battery.frameAt; } } return n * 1000 / ms; };
    s.gfx.shadows = 2; s.gfx.bloom = true; s.gfx.water = true; m.gfx.set('shadows', 2); m.gfx.set('bloom', true);
    const ratio0 = m.renderer.getPixelRatio();
    s.battery = 'on'; m.applySaver();
    const on = { saving: m.saving(), shadows: m.gfx.opts.shadows, bloom: m.gfx.opts.bloom, water: m.gfx.opts.water, ratio: m.renderer.getPixelRatio(), slow: m.mobs.slowFar, kept: s.gfx.shadows };
    on.fps = await frames(1500);
    m.closeInventory?.();
    const wasPaused = m.paused;
    m.openMenu(); await new Promise((r) => setTimeout(r, 200));
    on.menuFps = await frames(1500);
    on.menuPaused = m.paused;
    document.getElementById('btn-close-menu').click();
    // auto: only while the battery is low and not charging
    s.battery = 'auto'; m.battery.low = false; m.applySaver();
    const autoOff = m.saving();
    m.battery.low = true; m.applySaver();
    const autoOn = m.saving();
    s.battery = 'off'; m.applySaver();
    const off = { saving: m.saving(), shadows: m.gfx.opts.shadows, bloom: m.gfx.opts.bloom, ratio: m.renderer.getPixelRatio(), slow: m.mobs.slowFar };
    return { ratio0, on, off, autoOff, autoOn, wasPaused, label: document.getElementById('btn-battery').textContent };
  });
  check('the battery saver turns off what the Low preset does (keeping your settings)', saver.on.saving && saver.on.shadows === 0 && !saver.on.bloom && saver.on.water && saver.on.kept === 2, saver.on);
  check('it draws a resolution level smaller, and moves far creatures less often', saver.on.ratio < saver.ratio0 && saver.on.slow, saver);
  check('it holds the game to 30 fps, and 10 in a menu', saver.on.fps <= 32 && saver.on.menuPaused && saver.on.menuFps <= 11 && saver.on.menuFps > 0, saver.on); // (no lower bound: a test browser draws slowly)
  check('auto: on only when the battery is low', !saver.autoOff && saver.autoOn, saver);
  check('turned off, everything comes back', !saver.off.saving && saver.off.shadows === 2 && saver.off.bloom && saver.off.ratio === saver.ratio0 && !saver.off.slow, saver.off);

  // ---------- (F7) the interface size ----------
  const scale = await page.evaluate(() => {
    const m = window.minicraft, s = m.settings, css = (k) => window.getComputedStyle(document.documentElement).getPropertyValue(k).trim();
    s.textSize = 1; s.uiScale = 150; m.applyAccess();
    const big = { ui: +css('--ui-zoom'), hud: +css('--hud-zoom'), zoom: m.uiZoom(), hotbar: document.getElementById('hotbar-wrap').getBoundingClientRect().height, label: document.getElementById('ui-scale-label').textContent };
    s.textSize = 0; s.uiScale = 75; m.applyAccess();
    const small = { ui: +css('--ui-zoom'), hud: +css('--hud-zoom'), hotbar: document.getElementById('hotbar-wrap').getBoundingClientRect().height };
    s.uiScale = 100; m.applyAccess();
    return { big, small };
  });
  check('the interface size scales the HUD, and the panels with the text size', Math.abs(scale.big.ui - 1.8) < 0.01 && scale.big.hud === 1.5 && Math.abs(scale.big.zoom - 1.8) < 0.01 && scale.small.ui === 0.75 && scale.big.hotbar > scale.small.hotbar * 1.8, scale);

  // (clicking the hidden inventory's slots from a script, with the game running, can ask for the mouse twice over)
  const errors = page.errors.filter((e) => !/Pointer is already locked/.test(e));
  check('no errors along the way', errors.length === 0, errors);
  // ---------- on a phone at 150%: the panels still fit on the screen ----------
  const phone = await openGame(browser, { seed: 4242, viewport: { width: 390, height: 844 } });
  const fit = await phone.evaluate(async () => {
    const m = window.minicraft, out = {};
    m.settings.uiScale = 150; m.applyAccess();
    const inside = (id) => { const r = document.querySelector(`#${id} > .panel`)?.getBoundingClientRect(); return r && { w: Math.round(r.width), h: Math.round(r.height), ok: r.left >= -1 && r.top >= -1 && r.right <= window.innerWidth + 1 && r.bottom <= window.innerHeight + 1 }; };
    m.openInventory(); await new Promise((r) => setTimeout(r, 200)); out.inventory = inside('inventory'); m.closeInventory();
    m.openMenu(); await new Promise((r) => setTimeout(r, 200)); out.menu = inside('menu');
    document.getElementById('btn-close-menu').click();
    m.openClothesLoom(null); await new Promise((r) => setTimeout(r, 200)); out.loom = inside('loom'); document.getElementById('btn-close-loom').click();
    const hb = document.getElementById('hotbar-wrap').getBoundingClientRect();
    out.hotbar = { ok: hb.left >= -1 && hb.right <= window.innerWidth + 1 && hb.bottom <= window.innerHeight + 1, w: Math.round(hb.width) };
    m.settings.uiScale = 100; m.applyAccess();
    return out;
  });
  check('on a phone at 150%, the inventory, menu and loom fit on the screen, and the hotbar shrinks to fit', ['inventory', 'menu', 'loom', 'hotbar'].every((k) => fit[k]?.ok), fit);
  await browser.close();
  done();
})();
