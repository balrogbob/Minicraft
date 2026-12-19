// (F8) Translation: lang/en.json has every string the game shows, and nothing it doesn't; the test language
// (?lang=pseudo, every known string accented and a third longer) reaches the page, the menus, the inventory, block and
// item names, toasts, the death screen and the server's messages; plurals and filled-in keys; strings from mods; the
// language picker; and the longer text still fits the panels, on a laptop and on a phone. Needs the server from
// tests/run.sh for the server's messages.
const { execFileSync } = require('child_process');
const path = require('path');
const { BASE, check, done, launch, openGame } = require('./lib');

// text on the page that's showing and isn't in the test language (each string, once)
async function untranslated(page, sel) {
  return page.evaluate((sel) => {
    const out = new Set();
    for (const root of document.querySelectorAll(sel)) {
      const w = document.createTreeWalker(root, globalThis.NodeFilter.SHOW_TEXT);
      for (let n; (n = w.nextNode());) {
        const el = n.parentElement;
        if (!el || el.closest('.hidden') || !el.offsetParent || el.closest('#chat-log')) continue;
        const s = n.nodeValue.replace(/⟦[^⟧]*⟧/g, '').trim();
        if (/[a-z]{3}/i.test(s)) out.add(s.slice(0, 60));
      }
    }
    return [...out];
  }, sel);
}
// buttons and headings whose text runs out of them, and panels wider or taller than the window (and not scrolling)
async function overflow(page, sel) {
  return page.evaluate((sel) => {
    const out = [];
    for (const root of document.querySelectorAll(sel)) {
      for (const e of root.querySelectorAll('button, .btn, label, h2, h3')) {
        if (e.offsetParent && e.scrollWidth > e.clientWidth + 2) out.push(`${e.id || e.className}: ${e.textContent.slice(0, 30)}`);
      }
      const panel = root.querySelector(':scope > div') ?? root, r = panel.getBoundingClientRect();
      if (panel.offsetParent && (r.left < -1 || r.right > window.innerWidth + 1)) out.push(`${root.id} is ${Math.round(r.width)} wide`);
    }
    return out;
  }, sel);
}

(async () => {
  // ---------- the strings file ----------
  let listed = '', ok = true;
  try { listed = execFileSync('node', [path.join(__dirname, '../lang/extract.js'), '--check'], { encoding: 'utf8' }); } catch (e) { ok = false; listed = e.stdout; }
  const count = +(/(\d+) strings/.exec(listed)?.[1] ?? 0);
  check('lang/en.json has every string in the game and none it doesn\'t use (node lang/extract.js)', ok && count > 3000, listed.split('\n').slice(-8).join('\n'));

  const browser = await launch();

  // ---------- English: nothing is loaded, nothing changes ----------
  const en = await openGame(browser, { seed: 4242 });
  const plain = await en.evaluate(async () => {
    const I = await import('./js/i18n.js'), B = await import('./js/blocks.js');
    return { lang: I.lang, on: I.translating(), stone: B.BLOCKS[B.STONE].name, menu: document.getElementById('btn-lang').textContent, t: I.t`${3} apples` };
  });
  check('in English no table is loaded, and the words are as written', plain.lang === 'en' && !plain.on && plain.stone === 'Stone' && plain.t === '3 apples' && /Automatic/.test(plain.menu), plain);
  check('the game starts with no errors', en.errors.length === 0, en.errors);
  await en.context().close();

  // ---------- the test language ----------
  const page = await openGame(browser, { seed: 4242, query: '&lang=pseudo' });
  check('it starts with no errors in the test language', page.errors.length === 0, page.errors);
  const ps = await page.evaluate(async () => {
    const I = await import('./js/i18n.js'), B = await import('./js/blocks.js'), m = window.minicraft;
    const stone = B.BLOCKS[B.STONE], torch = B.BLOCKS[B.TORCH];
    m.toast(I.t`Inventory full: dropped at your feet`);
    return { lang: I.lang, html: document.documentElement.lang, stone: stone.name, stoneEn: stone.nameEn, about: torch.about, toast: document.getElementById('toast').textContent,
      menu: document.getElementById('btn-menu')?.title ?? '', newWorld: document.getElementById('btn-worlds').textContent, lang2: document.getElementById('btn-lang').textContent,
      unknown: I.t`Words nobody wrote down ${5}`, ach: (await import('./js/achievements.js')).ACHIEVEMENTS[0].name };
  });
  check('block names and what they\'re for are translated, and the English name kept', ps.stone.startsWith('⟦') && ps.stoneEn === 'Stone' && (!ps.about || ps.about.startsWith('⟦')), ps);
  check('the page\'s own words and achievements are translated', ps.newWorld.startsWith('⟦') && ps.lang2.startsWith('⟦') && ps.ach.startsWith('⟦'), ps);
  check('a toast is translated', ps.toast.startsWith('⟦'), ps.toast);
  check('a string with no translation shows as written', ps.unknown === 'Words nobody wrote down 5', ps.unknown);

  // plurals, filled-in keys (as the server sends them, one inside another), and strings from mods
  const fmt = await page.evaluate(async () => {
    const I = await import('./js/i18n.js');
    I.addStrings('pseudo', { '{0} apples': { one: 'one apple', other: '{0} apples!' }, 'Found {0} in {1}': '{1} has {0}', 'the old well': 'the deep well', 'Glow Stone': 'Shiny Stone' });
    I.addStrings('fr', { 'Glow Stone': 'Pierre lumineuse' }); // (another language: not kept)
    return { one: I.t`${1} apples`, many: I.t`${4} apples`, nested: I.t.fmt('Found {0} in {1}', ['a key', { k: 'the old well', v: [] }]), tr: I.tr('Glow Stone'),
      byName: I.t.fmt('{0} apples', { n: 1 }) };
  });
  check('a plural picks its form by the number', fmt.one === 'one apple' && fmt.many === '4 apples!' && fmt.byName === 'one apple', fmt);
  check('a key filled in from elsewhere, with a key among its values, is translated through', fmt.nested === 'the deep well has a key', fmt);
  check('strings added for this language are used (and another language\'s aren\'t)', fmt.tr === 'Shiny Stone', fmt);

  // the death screen
  const death = await page.evaluate(async () => {
    const m = window.minicraft, { SPECIES } = await import('./js/mobs.js');
    m.creative = false;
    m.damage(999, Object.values(SPECIES).find((sp) => sp.cause).cause); // (a creature's own words, as when it gets you)
    await new Promise((r) => setTimeout(r, 300));
    const out = { cause: document.getElementById('death-cause').textContent, day: document.getElementById('death-day').textContent, hint: document.getElementById('death-hint').textContent };
    document.getElementById('btn-respawn').click();
    return out;
  });
  check('the death screen says what happened in the player\'s language', death.cause.startsWith('⟦') && death.day.startsWith('⟦') && death.hint.startsWith('⟦'), death);

  // ---------- every word on the menus, and the longer words fit ----------
  await page.evaluate(() => window.minicraft.openMenu());
  await page.waitForTimeout(300);
  const menuLeft = await untranslated(page, '#menu');
  check('everything on the menu is translated', menuLeft.length === 0, menuLeft);
  const menuOver = await overflow(page, '#menu');
  check('the menu\'s longer words fit (laptop)', menuOver.length === 0, menuOver);
  await page.evaluate(() => { document.getElementById('btn-mp').click(); });
  await page.waitForTimeout(200);
  const mpLeft = await untranslated(page, '#mp'), mpOver = await overflow(page, '#mp');
  check('the multiplayer panel is translated and fits', mpLeft.length === 0 && mpOver.length === 0, { mpLeft, mpOver });
  await page.evaluate(() => { document.getElementById('mp').classList.add('hidden'); document.getElementById('menu').classList.add('hidden'); window.minicraft.renderInventory?.(); });
  await page.evaluate(() => document.getElementById('btn-inventory').click());
  await page.waitForTimeout(300);
  const invLeft = await untranslated(page, '#inventory'), invOver = await overflow(page, '#inventory');
  check('the inventory is translated and fits', invLeft.length === 0 && invOver.length === 0, { invLeft, invOver });
  await page.keyboard.press('Escape');
  const more = {};
  for (const [btn, sel] of [['btn-guidebook', '#guidebook'], ['btn-skills', '#skills']]) {
    await page.evaluate((b) => { document.querySelectorAll('.overlay').forEach((o) => { if (o.id !== 'loading') o.classList.add('hidden'); }); document.getElementById(b).click(); }, btn);
    await page.waitForTimeout(300);
    more[sel] = await untranslated(page, sel);
  }
  check('the guidebook and the skills (perks and all) are translated', Object.values(more).every((l) => l.length === 0), more);
  await page.evaluate(() => document.querySelectorAll('.overlay').forEach((o) => { if (o.id !== 'loading') o.classList.add('hidden'); }));

  // on a phone, at the biggest interface size
  const phone = await openGame(browser, { seed: 4242, query: '&lang=pseudo', viewport: { width: 390, height: 760 }, settings: { uiScale: 150 } });
  await phone.evaluate(() => window.minicraft.openMenu());
  await phone.waitForTimeout(300);
  const phoneOver = await overflow(phone, '#menu');
  check('the menu\'s longer words fit on a phone at 150%', phoneOver.length === 0, phoneOver);
  await phone.evaluate(() => { document.getElementById('menu').classList.add('hidden'); document.getElementById('btn-inventory').click(); });
  await phone.waitForTimeout(300);
  const phoneInv = await overflow(phone, '#inventory');
  check('the inventory fits on a phone at 150%', phoneInv.length === 0, phoneInv);
  await phone.evaluate(() => { document.getElementById('inventory').classList.add('hidden'); document.getElementById('btn-skills').click(); });
  await phone.waitForTimeout(300);
  const phoneSk = await phone.evaluate(() => { const l = document.getElementById('sk-list'); return [l.scrollWidth, l.clientWidth]; });
  check('the skills fit across a phone at 150%', phoneSk[0] <= phoneSk[1] + 1, phoneSk);
  check('no errors on the phone', phone.errors.length === 0, phone.errors);
  await phone.context().close();

  // ---------- the language picker ----------
  const picker = await page.evaluate(() => {
    const b = document.getElementById('btn-lang');
    return { label: b.textContent, langs: (window.minicraft.LANGS ?? []).length };
  });
  check('the picker in ☰ shows the language', picker.label.startsWith('⟦'), picker);

  // ---------- the server's messages travel as keys ----------
  await page.evaluate((url) => {
    document.getElementById('mp-url').value = url;
    document.getElementById('mp-name').value = 'Lang' + (Date.now() % 10000);
    document.getElementById('btn-mp-join').click();
  }, BASE.replace(/^http/, 'ws').replace(/\/?$/, '/mc'));
  await page.waitForFunction(() => window.minicraft.net.live && window.minicraft.world && !window.minicraft.paused, null, { timeout: 60000 });
  await page.evaluate(() => window.minicraft.net.send({ t: 'chat', text: '/who' }));
  await page.waitForFunction(() => /pl[aá][yý][ií][nñ]g/.test(document.getElementById('chat-log').textContent), null, { timeout: 10000 }).catch(() => {});
  const chat = await page.evaluate(() => document.getElementById('chat-log').textContent);
  check('"/who" comes back from the server as a key and is shown in the player\'s language', /⟦[^⟧]*pláýíñg/.test(chat), chat.slice(-200));

  check('no errors', page.errors.filter((e) => !/pointer ?lock/i.test(e)).length === 0, page.errors);
  await browser.close();
  done();
})();
