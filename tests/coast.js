// (F5) Wind, tide and weather: the forecast (planned ahead, and shared), the barometer's signal (and its storms-only
// mode), the weathervane; frost and hail on tender crops, and what spares them; the tides; rock pools and hot springs
// in the land; bathing; the cartography table's charts (copy, update, lock, merge, read); steamed mussels.
const path = require('path');
const { check, done, launch, openGame } = require('./lib');

(async () => {
  // ---------- the land: rock pools and hot springs (made here, without a browser) ----------
  const T = await import(path.resolve(__dirname, '../js/terrain.js')), B0 = await import(path.resolve(__dirname, '../js/blocks.js'));
  const g = new T.Generator(12345), n = { spring: 0, crust: 0, mussel: 0, glass: 0, poolChunks: 0, springChunks: 0 };
  for (let cx = -20; cx < 20; cx++) for (let cz = -20; cz < 20; cz++) {
    const d = g.generateChunk(cx, cz);
    let sp = 0, mu = 0;
    for (const v of d) {
      if (v === B0.HOT_SPRING) { n.spring++; sp++; } else if (v === B0.MINERAL_CRUST) n.crust++;
      else if (v === B0.MUSSEL_BED) { n.mussel++; mu++; } else if (v === B0.SEA_GLASS_PEBBLES) n.glass++;
    }
    if (sp) n.springChunks++; if (mu) n.poolChunks++;
  }
  check('rock pools along the shore, with mussels and sea glass', n.poolChunks >= 20 && n.mussel > 0 && n.glass > 0, n);
  check('hot springs, rare, ringed with mineral crust', n.springChunks >= 1 && n.springChunks < n.poolChunks && n.crust > 0, n);

  const browser = await launch();
  const page = await openGame(browser, { seed: 777 });
  check('the game starts with no errors', page.errors.length === 0, page.errors);

  // ---------- what's new ----------
  const defs = await page.evaluate(async () => {
    const B = await import('./js/blocks.js'), { STATION_KINDS } = await import('./js/stations.js');
    const rec = (id) => B.RECIPES.some((r) => r.out[0] === id);
    return {
      recipes: [B.WEATHERVANE, B.BAROMETER, B.FLEECE_COVER, B.CARTOGRAPHY_TABLE].map(rec), glass: B.RECIPES.some((r) => r.in.some(([id]) => id === B.SEA_GLASS)),
      mussels: STATION_KINDS.oven.recipes.some((r) => r.out[0] === B.STEAMED_MUSSELS && r.in[0][0] === B.MUSSEL),
      tide: [B.BLOCKS[B.TIDE_WATER].liquid, B.isWetId(B.TIDE_WATER), B.BLOCKS[B.TIDE_WATER].drop], spring: [B.BLOCKS[B.HOT_SPRING].liquid, B.BLOCKS[B.HOT_SPRING].grows],
      sensors: [B.BLOCKS[B.WEATHERVANE].sensor, B.BLOCKS[B.BAROMETER].sensor], tender: B.TENDER_CROPS.has(B.CARROT_CROP),
    };
  });
  check('a weathervane, a barometer, fleece covers and a cartography table can be made; sea glass makes glass', defs.recipes.every(Boolean) && defs.glass, defs);
  check('mussels steam in an oven', defs.mussels, defs);
  check('tide water is wet, and drops nothing; a hot spring steams', defs.tide[0] && defs.tide[1] && defs.tide[2] === 0 && defs.spring[0] && defs.spring[1] === 'steam', defs);
  check('the vane and the barometer are sensors; carrots are tender', defs.sensors.join() === 'vane,barometer' && defs.tender, defs);

  // ---------- the forecast ----------
  const fc = await page.evaluate(() => {
    const m = window.minicraft, w = m.weather, out = {};
    w.set(false, 100);
    out.plan = w.planAhead().length >= 4 && w.plan[0][0] === true;
    w.plan = [[true, 200, true], [false, 300, false]];
    out.f = w.forecast(360);
    out.text = m.forecastText(0, 30, 0);
    w.set(false, 1000); w.plan = [[true, 200, false]];
    out.fair = m.forecastText(0, 30, 0);
    out.far = w.forecast(360).rain;
    // the next spell is the one it said
    w.set(false, 0.05); w.plan = [[true, 222, true], [false, 300, false]];
    out.vane = [m.vaneText(), m.vaneFacing()];
    return out;
  });
  await page.waitForTimeout(400);
  fc.took = await page.evaluate(() => { const w = window.minicraft.weather, t = [w.raining, w.storm, Math.round(w.timer)]; w.set(false, 1000); return t; });
  check('the weather is planned ahead', fc.plan, fc);
  check('the forecast says what\'s coming, and when', fc.f.rain && fc.f.storm && fc.f.in === 100 && /Rain likely within a few hours, with a thunderstorm/.test(fc.text), fc);
  check('fair when no rain is coming in the next half day', !fc.far && /^Fair/.test(fc.fair), fc);
  check('the weather that comes is the weather forecast', fc.took[0] === true && fc.took[1] === true && fc.took[2] > 200, fc);
  check('the weathervane tells tomorrow\'s wind', /^Tomorrow's wind: from the/.test(fc.vane[0]) && fc.vane[1] >= 0 && fc.vane[1] < 4, fc);

  // ---------- the barometer and the vane, placed ----------
  const spot = await page.evaluate(async () => {
    const m = window.minicraft, w = m.world, B = await import('./js/blocks.js'), p = m.player.pos;
    const x = Math.floor(p.x) + 4, z = Math.floor(p.z) + 4, y = Math.min(110, Math.floor(p.y) + 20);
    w.setBlock(x, y, z, B.BAROMETER); w.setBlock(x + 2, y, z, B.WEATHERVANE);
    m.weather.set(false, 100); m.weather.plan = [[true, 200, false], [false, 300, false]];
    return { x, y, z };
  });
  await page.waitForTimeout(600);
  const baro = await page.evaluate(async ({ x, y, z }) => {
    const m = window.minicraft, w = m.world, B = await import('./js/blocks.js');
    return { on: w.get(x, y, z) === B.BAROMETER + 1, vane: w.get(x + 2, y, z) - B.WEATHERVANE, want: m.vaneFacing() };
  }, spot);
  check('a barometer signals while rain is coming', baro.on, baro);
  check('a weathervane turns to tomorrow\'s wind', baro.vane === baro.want, baro);
  await page.evaluate(({ x, y, z }) => window.minicraft.machines.toggleDaylight(x, y, z), spot); // (storms only)
  await page.waitForTimeout(600);
  const baro2 = await page.evaluate(async ({ x, y, z }) => {
    const m = window.minicraft, w = m.world, B = await import('./js/blocks.js'), out = {};
    out.noStorm = w.get(x, y, z) === B.BAROMETER;
    m.weather.plan = [[true, 200, true], [false, 300, false]];
    return out;
  }, spot);
  await page.waitForTimeout(600);
  const baro3 = await page.evaluate(async ({ x, y, z }) => {
    const m = window.minicraft, w = m.world, B = await import('./js/blocks.js');
    const on = w.get(x, y, z) === B.BAROMETER + 1;
    m.weather.set(false, 1000); m.weather.plan = [[true, 200, true]];
    return on;
  }, spot);
  await page.waitForTimeout(600);
  const baro4 = await page.evaluate(async ({ x, y, z }) => {
    const m = window.minicraft, w = m.world, B = await import('./js/blocks.js');
    return w.get(x, y, z) === B.BAROMETER;
  }, spot);
  check('set to storms only, it stays quiet for plain rain and signals for a storm', baro2.noStorm && baro3, { baro2, baro3 });
  check('it goes quiet when nothing is coming in the next half day', baro4, baro4);

  // ---------- frost and hail ----------
  const frost = await page.evaluate(async () => {
    const m = window.minicraft, w = m.world, B = await import('./js/blocks.js'), p = m.player.pos, out = {};
    m.creative = false; m.settings.difficulty = 'normal'; m.settings.hazards = true;
    const x0 = Math.floor(p.x) - 8, z0 = Math.floor(p.z) - 8;
    let y = 0; for (let k = 0; k < 9; k++) for (let i = 0; i < 9; i++) { let t = 160; while (t > 0 && w.get(x0 + i, t, z0 + k) === 0) t--; y = Math.max(y, t); }
    y += 3; // (a bed of dirt in the open, above everything round it)
    const at = (i) => [x0 + i * 2, y, z0];
    const sow = () => {
      for (let i = 0; i < 9; i++) { const [x, yy, z] = at(i); w.setBlock(x, yy - 1, z, B.DIRT); for (let j = 1; j < 4; j++) w.setBlock(x, yy + j, z, 0); }
      for (let i = 0; i < 6; i++) w.setBlock(...at(i), B.CARROT_CROP + 2);
      w.setBlock(...at(6), B.CARROT_CROP); // (just sown)
      w.setBlock(...at(7), B.WHEAT_0 + 2); // (hardy)
      const [fx, fy, fz] = at(1); w.setBlock(fx, fy + 1, fz, B.FLEECE_COVER);
      const [gx, gy, gz] = at(2); w.setBlock(gx, gy + 2, gz, B.GLASS);
    };
    sow();
    const read = () => [...Array(8).keys()].map((i) => w.get(...at(i)));
    out.spared = [m.cropSpared(...at(0)), m.cropSpared(...at(1)), m.cropSpared(...at(2))];
    out.hurt = m.harmCrops(1);
    out.after = read();
    out.want = [B.CARROT_CROP + 1, B.CARROT_CROP + 2, B.CARROT_CROP + 2, B.CARROT_CROP + 1, B.CARROT_CROP + 1, B.CARROT_CROP + 1, 0, B.WHEAT_0 + 2];
    // a frost night, just before dawn
    let d = m.day; while (!m.frostNight(d)) d++;
    sow();
    m.day = d; m.sky.time = 0.91; m.frostDone = 0;
    const rnd = Math.random; Math.random = () => 0;
    m.tickCropWeather(0.05);
    out.frost = read()[0] === B.CARROT_CROP + 1 && m.frostDone === d;
    // not on peaceful
    sow(); m.frostDone = 0; m.settings.difficulty = 'peaceful';
    m.tickCropWeather(0.05);
    out.peaceful = read()[0] === B.CARROT_CROP + 2;
    m.settings.difficulty = 'normal';
    // hail, up high: carrots on a mountain in a hailstorm
    const { SEA_LEVEL } = await import('./js/terrain.js'), hy = Math.max(y + 2, SEA_LEVEL + 30), [hx, , hz] = at(4);
    w.setBlock(hx, hy - 1, hz, B.DIRT); w.setBlock(hx, hy, hz, B.CARROT_CROP + 2);
    out.kind = m.skyKindAt(hx, hy + 1, hz); out.hy = hy;
    m.weather.set(true, 600);
    m.frostDone = m.day; m.tickCropWeather(7);
    out.hail = w.get(hx, hy, hz) === B.CARROT_CROP + 1;
    Math.random = rnd;
    m.weather.set(false, 1000);
    w.setBlock(hx, hy, hz, 0); w.setBlock(hx, hy - 1, hz, 0);
    return out;
  });
  check('a fleece cover and glass overhead spare a crop; nothing spares one in the open', !frost.spared[0] && frost.spared[1] && frost.spared[2], frost);
  check('frost sets tender crops back a stage, kills one just sown, and leaves hardy ones', frost.after.join() === frost.want.join(), frost);
  check('a frost comes on frost nights, just before dawn', frost.frost, frost);
  check('not on peaceful', frost.peaceful, frost);
  check('hail flattens crops up high', frost.kind === 'hail' && frost.hail, frost);

  // ---------- tides ----------
  const tide = await page.evaluate(async () => {
    const m = window.minicraft, w = m.world, B = await import('./js/blocks.js'), { SEA_LEVEL } = await import('./js/terrain.js');
    const count = () => { let n = 0, wrongY = 0; for (const c of w.chunks.values()) c.data.forEach((v, i) => { if (v === B.TIDE_WATER) { n++; if ((i >> 8) + (c.y0 ?? 0) !== SEA_LEVEL + 1) wrongY++; } }); return [n, wrongY]; };
    m.sky.time = 0.1; for (let i = 0; i < 400; i++) m.tickTides(0.1);
    const high = count(), hi = m.tideHigh();
    m.sky.time = 0.3; for (let i = 0; i < 400; i++) m.tickTides(0.1);
    const low = count(), lo = m.tideHigh();
    return { high, low, hi, lo };
  });
  check('at high tide the shore\'s edge fills, a block up, and nowhere else', tide.hi && tide.high[0] > 50 && tide.high[1] === 0, tide);
  check('at low tide it empties again', !tide.lo && tide.low[0] === 0, tide);

  // ---------- a hot spring ----------
  const bath = await page.evaluate(async () => {
    const m = window.minicraft, w = m.world, B = await import('./js/blocks.js'), p = m.player.pos;
    const x = Math.floor(p.x), y = Math.floor(p.y + 0.2), z = Math.floor(p.z), was = w.get(x, y, z);
    w.setBlock(x, y, z, B.HOT_SPRING);
    m.health = 10; m.ailments.chill = 30; m.effects.warm = 0;
    m.tickHotSpring(1);
    const out = { hp: m.health, chill: m.ailments.chill, warm: m.effects.warm };
    w.setBlock(x, y, z, was);
    return out;
  });
  check('a bath in a hot spring mends you, thaws the chill and warms you', bath.hp > 10 && bath.chill === 0 && bath.warm >= 240, bath);

  // ---------- charts ----------
  const chart = await page.evaluate(async () => {
    const m = window.minicraft, B = await import('./js/blocks.js'), inv = m.inventory, out = {};
    m.creative = false;
    for (let i = 0; i < inv.slots.length; i++) inv.slots[i] = null;
    inv.slots[0] = { id: B.PAPER, count: 5 };
    m.waypoints.length = 0;
    m.waypoints.push({ x: 10, y: 60, z: 20, name: 'Home' }, { x: -40, y: 70, z: 90, name: 'Mine' });
    const land = m.myChartLand();
    out.land = land.length;
    const h = m.cartoCopyMap('Home Lands');
    const slot = () => inv.slots.findIndex((s) => s?.id === B.CHART);
    const i = slot(), d = m.docGet(h);
    out.made = !!h && i >= 0 && d?.k === 'm' && d.t === 'Home Lands' && d.e.length === land.length && d.w.length === 2 && inv.count(B.PAPER) === 4;
    m.cartoAct('copy', i);
    out.copies = inv.slots.filter((s) => s?.id === B.CHART && s.doc === h).length;
    // a waypoint more, then bring the first up to date
    m.waypoints.push({ x: 5, y: 64, z: 5, name: 'Well' });
    const h2 = m.cartoAct('update', i);
    out.updated = m.docGet(h2)?.w.length === 3;
    // locked: it can't be updated
    const h3 = m.cartoAct('lock', i);
    out.locked = m.docGet(h3)?.l === true && m.cartoAct('update', i) === null;
    // merged: the two become one (unlocked)
    const j = inv.slots.findIndex((s, k) => s?.id === B.CHART && k !== i);
    const hm = m.cartoMerge([i, j]);
    out.merged = inv.slots.filter((s) => s?.id === B.CHART).length === 1 && m.docGet(hm)?.w.length === 3 && !m.docGet(hm).l;
    // read on a map without them: the land and the waypoints come back
    m.waypoints.length = 0;
    const had = m.worldMap.explored.size; m.worldMap.explored.clear();
    m.readChart(inv.slots[slot()]);
    out.read = { marks: m.waypoints.map((w) => w.name).join(), land: m.worldMap.explored.size, had };
    return out;
  });
  check('your map copies onto paper as a chart, with its land and waypoints', chart.land > 0 && chart.made, chart);
  check('a chart copies (for a friend)', chart.copies === 2, chart);
  check('a chart is brought up to date with your map', chart.updated, chart);
  check('a locked chart stays as it is', chart.locked, chart);
  check('charts merge into one', chart.merged, chart);
  check('reading a chart puts its land and waypoints on your map', chart.read.marks === 'Home,Mine,Well' && chart.read.land > 0, chart.read);

  check('no errors along the way', page.errors.length === 0, page.errors);
  await browser.close();
  done();
})();
