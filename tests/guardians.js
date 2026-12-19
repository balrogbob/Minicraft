// (F6) The Bellwarden and the Squall: what they are and what they leave; the Bellwarden waking when a sunken temple's
// vault is open, its toll (thrown back, breath squeezed out), the bubble vents, the lanterns it puts out and lights
// again when it falls; the Squall coming for an emptied sky island in a thunderstorm, its core (hurt only while lit),
// lightning that spares it, its split, and leaving when the storm ends; both coming back a year on, stronger; the
// tidal hammer, stormglass, the bronze bell and the weather charm.
const { check, done, launch, openGame, goTo } = require('./lib');

(async () => {
  const browser = await launch();
  const page = await openGame(browser, { seed: 777 });
  check('the game starts with no errors', page.errors.length === 0, page.errors);

  // ---------- what they are ----------
  const defs = await page.evaluate(async () => {
    const B = await import('./js/blocks.js'), { SPECIES } = await import('./js/mobs.js'), { ACHIEVEMENT_IDS } = await import('./js/achievements.js'), { GOALS } = await import('./js/guidebook.js');
    const rec = (id) => B.RECIPES.some((r) => r.out[0] === id);
    const drops = (k) => SPECIES[k].drops().map(([id]) => id);
    return {
      bosses: ['bellwarden', 'squall'].every((k) => SPECIES[k]?.boss && SPECIES[k].hostile), shielded: !!SPECIES.squall.shielded, summoned: !!SPECIES.squallet?.summoned,
      bellDrops: drops('bellwarden').join() === [B.BELL_CLAPPER, B.BRONZE_BELL].join(), squallDrops: drops('squall').join() === [B.STORM_CORE, B.WEATHER_CHARM].join(),
      recipes: [rec(B.TIDAL_HAMMER), rec(B.STORMGLASS)], hammer: !!B.ITEMS[B.TIDAL_HAMMER]?.tidal, glass: [B.BLOCKS[B.STORMGLASS].electric?.storm, B.BLOCKS[B.STORMGLASS + 1].grows],
      bell: B.BLOCKS[B.BRONZE_BELL].sensor, ach: ['bellwarden', 'squall'].every((a) => ACHIEVEMENT_IDS.has(a)), goals: GOALS.filter((g) => g.id.startsWith('coast.')).length,
    };
  });
  check('the Bellwarden and the Squall are guardians; the Squall is shielded and its little squalls are called up', defs.bosses && defs.shielded && defs.summoned, defs);
  check('the Bellwarden leaves its clapper and a bronze bell; the Squall its storm core and a weather charm', defs.bellDrops && defs.squallDrops, defs);
  check('a tidal hammer and stormglass can be made from what they leave', defs.recipes.every(Boolean) && defs.hammer && defs.glass[0] && defs.glass[1] === 'discharge', defs);
  check('a bronze bell rings on a signal; two achievements; the guidebook has goals for both', defs.bell === 'bell' && defs.ach && defs.goals >= 8, defs);

  // ---------- the Bellwarden ----------
  const t = await page.evaluate(() => {
    const m = window.minicraft, g = m.world.generator, p = m.player.pos, pcx = Math.floor(p.x / 16), pcz = Math.floor(p.z / 16);
    for (let r = 0; r < 60; r++) for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
      const t = g.templeAt(pcx + dx, pcz + dz); if (t) return t;
    }
    return null;
  });
  check('there is a sunken temple to test with', !!t, t);
  await goTo(page, t.x + 0.5, t.y + 1.5, t.z - 1.5);
  const bw = await page.evaluate(async (t) => {
    const m = window.minicraft, W = m.wardens, w = m.world, B = await import('./js/blocks.js'), out = {};
    const bells = () => m.mobs.mobs.filter((k) => k.kind === 'bellwarden' && !k.dying);
    m.player.pos.set(t.x + 0.5, t.y + 1.5, t.z - 1.5); m.player.vel.set(0, 0, 0);
    W.checkWardens();
    out.shut = bells().length;
    for (const [x, y, z] of t.gate) w.setBlock(x, y, z, 0); // (the vault opened)
    W.checkWardens();
    const b = bells()[0];
    out.woke = !!b; out.level = b?.level; out.hp = b?.hpMax;
    const x0 = t.x - 7, z0 = t.z - 7;
    out.vents = [[5, 6], [9, 6], [7, 4]].filter(([vx, vz]) => w.get(x0 + vx, t.y, z0 + vz) === B.BUBBLE_VENT).length;
    W.checkWardens(); out.one = bells().length;
    // a toll: thrown back, breath squeezed out
    m.player.pos.set(b.pos.x + 3, t.y + 1.2, b.pos.z); m.player.kx = m.player.kz = 0;
    W.air = 10; m.health = 20;
    b.toll = 0; W.tickWardens(0.02); W.tickWardens(0.02);
    out.toll = { air: W.air, kx: m.player.kx, hp: m.health };
    // over a vent, its bubbles give you breath
    m.player.pos.set(x0 + 5.5, t.y + 1.2, z0 + 6.5);
    out.vent = W.ventUnder();
    // from half its health, the lanterns go out one by one
    const lit = () => W.templeLamps(t).filter(([x, y, z]) => w.get(x, y, z) === B.SEA_LANTERN).length;
    out.lamps0 = lit();
    b.hp = b.hpMax * 0.4; b.darkIn = 0; b.toll = 99; W.tickWardens(0.02);
    out.lamps1 = lit();
    b.darkIn = 0; W.tickWardens(0.02);
    out.lamps2 = lit();
    // the win
    const day = m.day;
    m.mobs.hurt(b, 1e4, m.player.pos);
    out.dying = !!b.dying;
    out.rec = W.wardens[`bellwarden:${t.x},${t.z}`]; out.day = day;
    out.relit = lit();
    out.ach = m.achieved.has('bellwarden');
    out.place = m.places.some((p) => p.kind === 'belfry' && p.x === t.x && p.z === t.z);
    return out;
  }, t);
  check('the Bellwarden sleeps while the vault is shut', bw.shut === 0, bw);
  check('it wakes when you\'re in the temple with the vault open, and only one', bw.woke && bw.level === 0 && bw.hp === 300 && bw.one === 1, bw);
  check('three bubble vents open in the floor', bw.vents === 3, bw);
  check('a toll throws you back, squeezes the air out of you and hurts', bw.toll.air <= 7.5 && bw.toll.kx > 1 && bw.toll.hp < 20, bw.toll);
  check('over a vent you can breathe', bw.vent, bw);
  check('from half its health it puts the lanterns out, one at a time', bw.lamps0 >= 6 && bw.lamps1 === bw.lamps0 - 1 && bw.lamps2 === bw.lamps0 - 2, bw);
  check('beaten: its year starts, the lanterns come back on, an achievement and a place on the map', bw.dying && bw.rec?.level === 1 && bw.rec?.won === bw.day && bw.relit === bw.lamps0 && bw.ach && bw.place, bw);

  const again = await page.evaluate((t) => {
    const m = window.minicraft, W = m.wardens;
    const bells = () => m.mobs.mobs.filter((k) => k.kind === 'bellwarden' && !k.dying);
    m.player.pos.set(t.x + 0.5, t.y + 1.5, t.z - 1.5);
    W.checkWardens();
    const soon = bells().length;
    m.day += 24;
    W.checkWardens();
    const b = bells()[0];
    const out = { soon, back: !!b, level: b?.level, hp: b?.hpMax, name: b?.bossName };
    if (b) b.dying = 0.01;
    return out;
  }, t);
  check('it doesn\'t wake again until a year (24 days) on, and then it\'s stronger', again.soon === 0 && again.back && again.level === 1 && again.hp === 450 && /Risen/.test(again.name), again);

  // ---------- the Squall ----------
  const il = await page.evaluate(() => {
    const m = window.minicraft, g = m.world.generator, p = m.player.pos, pcx = Math.floor(p.x / 16), pcz = Math.floor(p.z / 16);
    for (let r = 0; r < 60; r++) for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
      const il = g.islandAt(pcx + dx, pcz + dz); if (il) return il;
    }
    return null;
  });
  check('there is a sky island to test with', !!il, il);
  await goTo(page, il.x + 0.5, il.top + 1.2, il.z + 0.5);
  const sq = await page.evaluate(async (il) => {
    const m = window.minicraft, W = m.wardens, w = m.world, B = await import('./js/blocks.js'), out = {};
    const squalls = (k = 'squall') => m.mobs.mobs.filter((q) => q.kind === k && !q.dying);
    m.player.pos.set(il.x + 0.5, il.top + 1.2, il.z + 0.5); m.player.vel.set(0, 0, 0);
    m.weather.set(true, 600, true);
    W.checkWardens(); out.full = squalls().length; // (its chest not yet taken)
    w.setBlock(...il.chest, B.CHEST);
    m.weather.set(false); W.checkWardens(); out.calm = squalls().length; // (no storm)
    m.weather.set(true, 600, true); W.checkWardens();
    const s = squalls()[0];
    out.woke = !!s;
    // its core: dark, and it can't be hurt
    s.lit = 0; s.throwT = 99; W.tickWardens(0.02);
    const hp0 = s.hp; m.mobs.hurt(s, 20, m.player.pos);
    out.shrugged = s.hp === hp0 && m.mobs.blocked; out.dark = !s.parts.core.visible && s.parts.coreDark.visible;
    // it throws lightning, and its core lights: now it can be
    s.throwT = 0; W.tickWardens(0.02);
    out.lit = s.lit > 0 && s.parts.core.visible;
    m.mobs.hurt(s, 20, m.player.pos);
    out.hurt = s.hp < hp0;
    // lightning doesn't kill it
    m.lightning(Math.floor(s.pos.x), Math.floor(s.pos.z));
    out.spared = !s.dying;
    // metal armour draws the lightning
    out.metal0 = W.wearingMetal();
    const iron = Object.keys(B.ITEMS).map(Number).find((id) => B.ITEMS[id]?.armour?.mat === 'iron');
    m.armour[0] = iron; out.metal1 = W.wearingMetal(); m.armour[0] = null;
    // below a third, it splits
    s.hp = s.hpMax * 0.3; s.throwT = 99; W.tickWardens(0.02);
    out.split = squalls('squallet').length;
    // the win
    m.mobs.hurt(s, 1e4, m.player.pos); // (lit still)
    out.dying = !!s.dying;
    out.rec = W.wardens[`squall:${il.x},${il.z}`];
    out.lets = squalls('squallet').length;
    out.ach = m.achieved.has('squall');
    out.place = m.places.some((p) => p.kind === 'eyrie');
    // another, a year on: it leaves when the storm ends
    m.day += 24; W.checkWardens();
    const s2 = squalls()[0];
    out.back = s2?.level;
    m.weather.set(false); W.tickWardens(0.02);
    out.left = !!s2?.dying;
    return out;
  }, il);
  check('the Squall stays away while the island\'s chest is full, or with no storm', sq.full === 0 && sq.calm === 0, sq);
  check('it comes in a thunderstorm once the chest is taken', sq.woke, sq);
  check('while its core is dark it can\'t be hurt', sq.shrugged && sq.dark, sq);
  check('it throws lightning and its core lights, and then it can be hurt', sq.lit && sq.hurt, sq);
  check('its own lightning doesn\'t kill it; metal armour is noticed', sq.spared && !sq.metal0 && sq.metal1, sq);
  check('below a third of its health it splits off three little squalls', sq.split === 3, sq);
  check('beaten: its year starts, the little squalls go, an achievement and a place on the map', sq.dying && sq.rec?.level === 1 && sq.lets === 0 && sq.ach && sq.place, sq);
  check('a year on it comes again, stronger, and leaves when the storm ends', sq.back === 1 && sq.left, sq);

  // ---------- what they leave ----------
  const items = await page.evaluate(async () => {
    const m = window.minicraft, W = m.wardens, w = m.world, B = await import('./js/blocks.js'), out = {}, p = m.player.pos;
    // stormglass: power in a thunderstorm, or charged by lightning
    const x = Math.floor(p.x) + 2, z = Math.floor(p.z), y = Math.floor(p.y) + 3;
    w.setBlock(x, y, z, B.STORMGLASS);
    const node = (id) => ({ x, y, z, id, ...B.BLOCKS[id].electric });
    m.weather.set(false);
    out.calm = m.electric.made(node(B.STORMGLASS), w, m.kinetics, m.stations);
    m.weather.set(true, 600, true);
    out.storm = m.electric.made(node(B.STORMGLASS), w, m.kinetics, m.stations);
    m.weather.set(false);
    W.chargeStormglass(x, y - 1, z);
    out.charged = w.get(x, y, z) === B.STORMGLASS + 1;
    out.chargedPower = m.electric.made(node(B.STORMGLASS + 1), w, m.kinetics, m.stations);
    w.setBlock(x, y, z, 0);
    // the tidal hammer: twice as hard on a creature in water
    const inv = m.inventory;
    inv.slots[0] = { id: B.TIDAL_HAMMER, count: 1 }; inv.selected = 0;
    const fake = { pos: p.clone(), inWater: true, spec: {} };
    out.wet = W.tidalHit(fake, 10);
    fake.inWater = false; out.dry = W.tidalHit(fake, 10);
    inv.slots[0] = null;
    // the weather charm: once a day
    W.charmDay = -1;
    const was = m.weather.raining;
    W.useWeatherCharm(); out.turned = m.weather.raining !== was;
    W.useWeatherCharm(); out.once = m.weather.raining !== was;
    out.saved = W.charmDay === m.day;
    return out;
  });
  check('stormglass gives power in a thunderstorm, none in calm weather', items.calm === 0 && items.storm > 0, items);
  check('lightning near stormglass charges it, and charged it gives power without a storm', items.charged && items.chargedPower > 0, items);
  check('the tidal hammer hits twice as hard in water', items.wet === 20 && items.dry === 10, items);
  check('a weather charm turns the weather, once a day', items.turned && items.once && items.saved, items);

  // ---------- alive for a while: drawn and moving, frame after frame ----------
  await page.evaluate(({ t, il }) => {
    const m = window.minicraft, W = m.wardens;
    m.weather.set(true, 600, true);
    W.wakeBellwarden(t); W.wakeSquall(il);
  }, { t, il });
  await page.waitForTimeout(1500);
  const alive = await page.evaluate(() => {
    const m = window.minicraft, l = m.mobs.mobs.filter((k) => (k.kind === 'bellwarden' || k.kind === 'squall') && !k.dying);
    const n = l.length; for (const k of l) k.dying = 0.01;
    m.weather.set(false, 1000);
    return n;
  });
  check('both live through a second and a half of frames without an error', alive >= 1 && page.errors.length === 0, { alive, errors: page.errors.slice(0, 2) });

  // ---------- kept in the save ----------
  const saved = await page.evaluate(() => {
    const m = window.minicraft;
    m.saveGame();
    const w = m.wardens.wardens;
    m.wardens.wardens = { 'bellwarden:1,2': { level: 99, won: 3 }, 'junk:1,2': { level: 1, won: 1 }, 'squall:x': {} };
    const clean = m.wardens.wardens;
    return { keys: Object.keys(w).length, clean };
  });
  check('the guardians\' years are saved, and a bad save is cleaned', saved.keys === 2 && Object.keys(saved.clean).join() === 'bellwarden:1,2' && saved.clean['bellwarden:1,2'].level === 8, saved);

  check('no errors along the way', page.errors.length === 0, page.errors);
  await browser.close();
  done();
})();
