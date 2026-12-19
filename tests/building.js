// (F4) Building: vertical slabs (their shape, placing them against a side, two making a full block), the paint
// roller (loading it with dye, repainting wool, a door's two halves and a banner, a 3 x 3 sneak patch, the coats it
// uses, undo in creative), roof shingles (their shapes, copper weathering, slate in the deep) and the shingle roofs
// of houses a village builds from now on.
const { check, done, launch, openGame } = require('./lib');

(async () => {
  const browser = await launch();
  const page = await openGame(browser, { seed: 777 });
  check('the game starts with no errors', page.errors.length === 0, page.errors);

  // ---------- the new blocks ----------
  const defs = await page.evaluate(async () => {
    const B = await import('./js/blocks.js');
    const n = B.SHAPE_MATS.length, bad = [];
    for (let m = 0; m < n; m++) for (let f = 0; f < 4; f++) {
      const d = B.BLOCKS[B.vslabId(m, f)];
      if (!d || !d.vslab || d.vslab.mat !== m || d.facing !== f || !d.boxes?.length || d.drop !== B.vslabId(m)) { bad.push(`${m}/${f}`); continue; }
      // the half it fills is on its facing side
      const [x0, , z0, x1, , z1] = d.boxes[0], [dx, dz] = B.FACING_DIRS[f];
      const cx = (x0 + x1) / 2 - 8, cz = (z0 + z1) / 2 - 8;
      if (Math.sign(cx) !== dx || Math.sign(cz) !== dz || (x1 - x0) * (z1 - z0) !== 128) bad.push(`${m}/${f} box`);
    }
    const shingles = B.SHINGLE_KINDS.map((k, i) => {
      const m = B.shingleMat(i), full = B.SHAPE_MATS[m]?.full;
      return full === B.SHINGLES + i && !!B.BLOCKS[B.slabId(m)] && !!B.BLOCKS[B.stairId(m, 2)] && !!B.BLOCKS[B.vslabId(m, 1)];
    });
    const rec = (id) => B.RECIPES.some((r) => r.out[0] === id);
    const ageing = [B.SHINGLES + 4, B.slabId(B.shingleMat(4)), B.stairId(B.shingleMat(4), 3), B.vslabId(B.shingleMat(5), 2)].map((id) => [B.BLOCKS[id].grows, B.BLOCKS[id].patina]);
    return { n, bad, shingles, recipes: [rec(B.vslabId(0)), rec(B.SHINGLES), rec(B.SHINGLES + 2), rec(B.SHINGLES + 4), rec(B.PAINT_ROLLER)], ageing,
      expect: [B.SHINGLES + 5, B.slabId(B.shingleMat(5)), B.stairId(B.shingleMat(5), 3), B.vslabId(B.shingleMat(6), 2)], old: [B.SHAPED, B.slabId(0), B.stairId(7, 3)] };
  });
  check('every slab material has vertical slabs facing each way, filling the half on that side', defs.n >= 15 && defs.bad.length === 0, defs.bad.slice(0, 5));
  check('five shingle materials (and the copper\'s two weathered looks) as blocks, slabs, stairs and vertical slabs', defs.shingles.length === 7 && defs.shingles.every(Boolean), defs.shingles);
  check('vertical slabs, shingles and the roller can be made', defs.recipes.every(Boolean), defs.recipes);
  check('copper shingles weather into the next look in every shape', defs.ageing.every(([g, p], i) => g === 'patina' && p === defs.expect[i]), defs);
  check('the old shape ids are unchanged', defs.old.join() === '530,530,1771', defs.old);

  // ---------- placing vertical slabs ----------
  const spot = await page.evaluate(async () => {
    const m = window.minicraft, w = m.world, B = await import('./js/blocks.js'), p = m.player.pos;
    const x0 = Math.floor(p.x) + 3, z0 = Math.floor(p.z) + 3;
    let y0 = 120; while (y0 > 0 && w.get(x0, y0, z0) === 0) y0--;
    y0 = Math.min(y0 + 1, 100);
    m.creative = true;
    if (!m.player.flying) m.toggleFly();
    for (let i = -2; i < 10; i++) for (let k = -2; k < 10; k++) { w.setBlock(x0 + i, y0 - 1, z0 + k, B.STONE); for (let j = 0; j < 5; j++) w.setBlock(x0 + i, y0 + j, z0 + k, 0); }
    m.player.pos.set(x0 - 1.5, y0 + 3.5, z0 - 1.5);
    return { x0, y0, z0 };
  });
  const vs = await page.evaluate(async ({ x0, y0, z0 }) => {
    const m = window.minicraft, w = m.world, B = await import('./js/blocks.js'), inv = m.inventory;
    const mat = 0;
    inv.slots[0] = { id: B.vslabId(mat), count: 10 }; inv.selected = 0;
    // against the east side of a stone block: it hugs that block (its half is on the west, toward the stone)
    w.setBlock(x0, y0, z0, B.STONE);
    m.target = { x: x0, y: y0, z: z0, nx: 1, ny: 0, nz: 0, id: B.STONE, t: 3 };
    m.controls.hooks.place();
    const side = w.get(x0 + 1, y0, z0);
    // into its open half: the full block
    m.target = { x: x0 + 1, y: y0, z: z0, nx: 1, ny: 0, nz: 0, id: side, t: 3 };
    m.controls.hooks.place();
    const full = w.get(x0 + 1, y0, z0);
    // on top of a block, looking along +z: it goes on the far side
    m.player.yaw = 0; m.player.pitch = -0.6;
    const ld = m.player.lookDir();
    m.target = { x: x0 + 4, y: y0 - 1, z: z0 + 4, nx: 0, ny: 1, nz: 0, id: B.STONE, t: 3 };
    m.controls.hooks.place();
    const top = w.get(x0 + 4, y0, z0 + 4);
    const dir = Math.abs(ld.x) > Math.abs(ld.z) ? [Math.sign(ld.x), 0] : [0, Math.sign(ld.z)];
    const wantTop = B.vslabId(mat, B.FACING_DIRS.findIndex(([a, b]) => a === dir[0] && b === dir[1]));
    // something standing in the open half is pushed into: a box for collision (and for picking)
    const boxes = B.BLOCKS[top].boxes;
    return { side, wantSide: B.vslabId(mat, 1), full, wantFull: B.SHAPE_MATS[mat].full, top, wantTop, solid: B.BLOCKS[top].solid, boxes, blast: true };
  }, spot);
  check('a vertical slab tapped onto a block\'s side stands against it', vs.side === vs.wantSide, vs);
  check('a second one into the open half makes the full block', vs.full === vs.wantFull, vs);
  check('one tapped onto a top goes to the far side, the way you look', vs.top === vs.wantTop && vs.solid && vs.boxes?.length === 1, vs);

  // ---------- the paint roller ----------
  const roll = await page.evaluate(async ({ x0, y0, z0 }) => {
    const m = window.minicraft, w = m.world, B = await import('./js/blocks.js'), inv = m.inventory;
    m.creative = false;
    const red = 2, blue = 7;
    inv.slots[0] = { id: B.PAINT_ROLLER, count: 1 }; inv.selected = 0;
    inv.slots[5] = { id: B.DYE + red, count: 5 };
    // empty: it says so and paints nothing
    w.setBlock(x0 + 2, y0, z0 + 2, B.WOOL);
    m.target = { x: x0 + 2, y: y0, z: z0 + 2, nx: 0, ny: 1, nz: 0, id: B.WOOL, t: 3 };
    m.controls.hooks.place();
    const dryLeft = w.get(x0 + 2, y0, z0 + 2);
    // a dye dropped onto it in the inventory loads it
    m.onInvSlot(5); m.onInvSlot(0);
    const loaded = { ...inv.slots[0] }, dyeLeft = inv.slots[5]?.count;
    m.onInvSlot(5); m.onInvSlot(0);
    const twice = m.rollerLoad(inv.slots[0]);
    // tap: the wool turns red; one coat
    inv.selected = 0;
    m.target = { x: x0 + 2, y: y0, z: z0 + 2, nx: 0, ny: 1, nz: 0, id: B.WOOL, t: 3 };
    m.controls.hooks.place();
    const wool = w.get(x0 + 2, y0, z0 + 2), afterOne = m.rollerLoad(inv.slots[0]).coats;
    // painting the same colour again takes nothing
    m.target = { ...m.target, id: wool };
    m.controls.hooks.place();
    const same = m.rollerLoad(inv.slots[0]).coats;
    // a door: both halves
    w.setBlock(x0 + 6, y0, z0 + 2, B.doorId(0, false, false)); w.setBlock(x0 + 6, y0 + 1, z0 + 2, B.doorId(0, false, true));
    m.target = { x: x0 + 6, y: y0 + 1, z: z0 + 2, nx: 0, ny: 0, nz: -1, id: w.get(x0 + 6, y0 + 1, z0 + 2), t: 3 };
    m.controls.hooks.place();
    const door = [w.get(x0 + 6, y0, z0 + 2), w.get(x0 + 6, y0 + 1, z0 + 2)].map((id) => [B.BLOCKS[id].color, B.BLOCKS[id].upper, B.isDoor(id)]);
    // a banner's cloth: its base colour, the design on it kept
    w.setBlock(x0 + 3, y0, z0 + 6, B.BANNER_STAND); m.frames.set(x0 + 3, y0, z0 + 6, 'B7a4m0|Flag');
    m.target = { x: x0 + 3, y: y0, z: z0 + 6, nx: 0, ny: 0, nz: -1, id: B.BANNER_STAND, t: 3 };
    m.controls.hooks.place();
    const banner = m.frames.get(x0 + 3, y0, z0 + 6);
    // a sneak-tap on the top of a 3 x 3 floor of mixed coloured blocks paints all nine
    const kinds = [B.WOOL, B.STAINED_GLASS + 4, B.TERRA_COL + 1, B.TERRACOTTA, B.PAINTED_PLANKS + 3, B.POLYMER_BLOCK + 5, B.dyedWool(blue), B.STAINED_PANE + 1, B.GLASS_PANE];
    let n = 0;
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) w.setBlock(x0 + 2 + a, y0 - 1, z0 + 6 + b, kinds[n++]);
    const before = m.rollerLoad(inv.slots[0]).coats;
    m.controls.downTouch = true;
    m.target = { x: x0 + 2, y: y0 - 1, z: z0 + 6, nx: 0, ny: 1, nz: 0, id: kinds[4], t: 3 };
    m.controls.hooks.place();
    m.controls.downTouch = false;
    const patch = [];
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) patch.push(B.BLOCKS[w.get(x0 + 2 + a, y0 - 1, z0 + 6 + b)].color);
    const after = m.rollerLoad(inv.slots[0]).coats;
    // a different colour washes out what was on it
    inv.slots[5] = { id: B.DYE + blue, count: 1 };
    m.onInvSlot(5); m.onInvSlot(0);
    const washed = m.rollerLoad(inv.slots[0]);
    // its load keeps through a save
    const kept = JSON.parse(JSON.stringify(inv.slots[0]));
    return { dryLeft, loaded, dyeLeft, twice, wool, wantWool: B.dyedWool(red), afterOne, same, door, banner, patch, before, after, washed, kept, slot: document.querySelector('#hotbar .slot .wear') ? 1 : 0 };
  }, spot);
  check('an empty roller paints nothing', roll.dryLeft === await page.evaluate(async () => (await import('./js/blocks.js')).WOOL), roll);
  check('a dye dropped on the roller loads it with 32 coats (and a second adds 32 more)', roll.loaded.paint === 2032 && roll.dyeLeft === 4 && roll.twice.c === 2 && roll.twice.coats === 64, roll);
  check('a tap repaints wool, one coat a block; the same colour again costs nothing', roll.wool === roll.wantWool && roll.afterOne === 63 && roll.same === 63, roll);
  check('a door is repainted, both halves', roll.door.every(([c, , d]) => c === 2 && d) && roll.door[0][1] === false && roll.door[1][1] === true, roll.door);
  check('a banner\'s cloth takes the colour and keeps its design', roll.banner === 'B2a4m0|Flag', roll.banner);
  check('a sneak-tap paints the 3 x 3 patch facing you, a coat each it changed', roll.patch.every((c) => c === 2) && roll.before - roll.after === 9, roll);
  check('a dye of another colour washes the old paint out', roll.washed.c === 7 && roll.washed.coats === 32, roll.washed);

  // ---------- creative undo ----------
  const undo = await page.evaluate(async ({ x0, y0, z0 }) => {
    const m = window.minicraft, w = m.world, B = await import('./js/blocks.js'), inv = m.inventory;
    m.creative = true;
    inv.slots[0] = { id: B.PAINT_ROLLER, count: 1, paint: 5 * 1000 + 20 }; inv.selected = 0;
    w.setBlock(x0 + 8, y0, z0 + 8, B.WOOL);
    m.target = { x: x0 + 8, y: y0, z: z0 + 8, nx: 0, ny: 1, nz: 0, id: B.WOOL, t: 3 };
    m.controls.hooks.place();
    const painted = w.get(x0 + 8, y0, z0 + 8);
    m.undoEdit();
    return { painted, want: B.dyedWool(5), back: w.get(x0 + 8, y0, z0 + 8), wool: B.WOOL };
  }, spot);
  check('painting is a block edit: creative undo takes it back', undo.painted === undo.want && undo.back === undo.wool, undo);

  // ---------- copper weathering, slate, village roofs ----------
  const age = await page.evaluate(async ({ x0, y0, z0 }) => {
    const m = window.minicraft, w = m.world, B = await import('./js/blocks.js');
    const st = B.stairId(B.shingleMat(4), 1);
    w.setBlock(x0 + 5, y0, z0 + 5, st); w.setBlock(x0 + 6, y0, z0 + 5, B.SHINGLES + 2);
    const r = Math.random;
    Math.random = () => 0; // (every chance comes up)
    try { w.tickPlants(5); } finally { Math.random = r; }
    return { now: w.get(x0 + 5, y0, z0 + 5), want: B.stairId(B.shingleMat(5), 1), slate: w.get(x0 + 6, y0, z0 + 5), slateWant: B.SHINGLES + 2 };
  }, spot);
  check('copper shingles weather (keeping their shape); slate shingles don\'t', age.now === age.want && age.slate === age.slateWant, age);

  const deep = await page.evaluate(async () => {
    const T = await import('./js/terrain.js'), B = await import('./js/blocks.js');
    const g = new T.Generator(12345); g.setDeepLayout?.(1);
    let n = 0, tot = 0;
    for (let cx = 0; cx < 3; cx++) for (let cz = 0; cz < 3; cz++) { const d = g.generateDeep(512 + cx, 512 + cz); for (const v of d) { tot++; if (v === B.SLATE) n++; } }
    return { share: n / tot };
  });
  check('slate lies in pockets in the deep', deep.share > 0.005 && deep.share < 0.1, deep);

  const roof = await page.evaluate(async () => {
    const m = window.minicraft, B = await import('./js/blocks.js'), V = await import('./js/buildings.js');
    const count = (b) => {
      const ids = new Map();
      V.buildBuilding((x, y, z, id) => ids.set(`${x},${y},${z}`, id), b);
      let shingle = 0, other = 0;
      for (const id of ids.values()) { const d = B.BLOCKS[id]; if (d?.stair || d?.slab) { if (B.isShingleMat(d.stair?.mat ?? d.slab?.mat)) shingle++; else other++; } }
      return [shingle, other];
    };
    const base = { kind: 'house', x: 0, y: 64, z: 0, face: [0, -1], style: 'timber', size: 'small' };
    const grown = m.withShingles({ ...base }), desert = m.withShingles({ ...base, style: 'desert' });
    return { old: count(base), grown: count(grown), shingle: grown.shingle, desert: desert.shingle ?? null, kinds: Array.from({ length: 40 }, () => m.withShingles({ ...base, style: 'stone' }).shingle) };
  });
  check('a house the village builds now has a shingle roof; one from when the world was made doesn\'t', roof.grown[0] > 10 && roof.grown[1] === 0 && roof.old[0] === 0 && roof.old[1] > 10, roof);
  check('a stone house roofs in slate (now and then copper); desert houses keep their flat roofs', roof.kinds.every((k) => k === 10 || k === 12) && roof.desert === null, roof);

  check('no errors along the way', page.errors.length === 0, page.errors.slice(0, 5));
  await browser.close();
  done();
})();
