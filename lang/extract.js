// (F8) Gathers every piece of text the game shows, and writes it to lang/en.json (each key is its own English).
//
//   node lang/extract.js          write lang/en.json
//   node lang/extract.js --check  say what lang/en.json is missing, or has that's no longer used (exit 1 if any)
//
// The text is found in:
// - the code: every t`...` (T`...` in main.js, where t is often a local; tn`...` in the server), its key the text with each ${...} as {0}, {1}...; and tr('...');
// - the game's data: block and item names and what they're for, achievements, the guidebook, enchantments, colours,
//   banner patterns, armour pieces, clothes slots, creature calls, skills and their perks, the keyboard actions
//   (imported), and creatures' names, what killed you,
//   difficulties and village jobs (read from mobs.js, which can't be imported here), and the graphics options' names
//   (read from graphics.js);
// - index.html: its text, and its title, placeholder and aria-label attributes.
// A translation (lang/<code>.json) has the same keys. Run this after changing any text, and commit en.json with it.
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const ROOT = path.resolve(__dirname, '..');

// ---- a small JavaScript lexer: just enough to find tagged templates, skipping strings, comments and regexes
const ESC = { n: '\n', t: '\t', r: '\r', b: '\b', f: '\f', v: '\v', 0: '\0' };
function cook(raw) {
  return raw.replace(/\\(u\{([0-9a-fA-F]+)\}|u([0-9a-fA-F]{4})|x([0-9a-fA-F]{2})|\r?\n|.)/g, (m, all, u1, u2, x) => {
    if (u1 || u2 || x) return String.fromCodePoint(parseInt(u1 || u2 || x, 16));
    if (all === '\n' || all === '\r\n') return '';
    return ESC[all] ?? all;
  });
}
const KEYWORDS_BEFORE_REGEX = new Set(['return', 'typeof', 'case', 'do', 'else', 'in', 'of', 'new', 'delete', 'void', 'throw', 'yield', 'await']);
function taggedTemplates(src, tags) {
  const keys = [];
  let i = 0;
  const n = src.length;
  // the stack: what we're inside ('code' with a brace depth, or a template being read)
  const stack = [{ kind: 'code', depth: 0 }];
  let lastSig = ''; // the last significant character in code (to tell a regex from a division)
  let lastWord = '';
  while (i < n) {
    const top = stack[stack.length - 1], c = src[i];
    if (top.kind === 'tpl') {
      if (c === '\\') { top.cur += src.slice(i, i + 2); i += 2; continue; }
      if (c === '`') {
        stack.pop();
        top.quasis.push(top.cur);
        if (top.tagged) keys.push(top.quasis.map(cook).reduce((a, s, k) => (k ? `${a}{${k - 1}}${s}` : s), ''));
        i++; lastSig = ')'; lastWord = ''; continue;
      }
      if (c === '$' && src[i + 1] === '{') { top.quasis.push(top.cur); top.cur = ''; stack.push({ kind: 'code', depth: 1, inTpl: true }); i += 2; lastSig = '{'; continue; }
      top.cur += c; i++; continue;
    }
    // code
    if (c === '/' && src[i + 1] === '/') { const e = src.indexOf('\n', i); i = e < 0 ? n : e; continue; }
    if (c === '/' && src[i + 1] === '*') { const e = src.indexOf('*/', i + 2); i = e < 0 ? n : e + 2; continue; }
    if (c === '\'' || c === '"') {
      let j = i + 1;
      while (j < n && src[j] !== c) { if (src[j] === '\\') j++; j++; }
      i = j + 1; lastSig = 'x'; lastWord = ''; continue;
    }
    if (c === '`') {
      // tagged by one of ours? (the word just before it, not a property)
      const m = /([A-Za-z_$][\w$]*)$/.exec(src.slice(Math.max(0, i - 12), i));
      const before = m ? src[i - m[1].length - 1] : '';
      stack.push({ kind: 'tpl', tagged: !!m && tags.includes(m[1]) && before !== '.' && !/[\w$]/.test(before ?? ''), quasis: [], cur: '' });
      i++; continue;
    }
    if (c === '/') {
      const regex = !lastSig || '(,=:[!&|?{};+-*%<>~^'.includes(lastSig) || KEYWORDS_BEFORE_REGEX.has(lastWord);
      if (regex) {
        let j = i + 1, cls = false;
        while (j < n) {
          const d = src[j];
          if (d === '\\') { j += 2; continue; }
          if (d === '[') cls = true; else if (d === ']') cls = false; else if (d === '/' && !cls) break; else if (d === '\n') break;
          j++;
        }
        i = j + 1;
        while (i < n && /[a-z]/i.test(src[i])) i++;
        lastSig = 'x'; lastWord = ''; continue;
      }
      lastSig = '/'; lastWord = ''; i++; continue;
    }
    if (c === '{') { top.depth++; lastSig = '{'; lastWord = ''; i++; continue; }
    if (c === '}') {
      top.depth--;
      if (top.inTpl && top.depth === 0) { stack.pop(); i++; continue; }
      lastSig = '}'; lastWord = ''; i++; continue;
    }
    if (/[A-Za-z_$]/.test(c)) {
      let j = i + 1;
      while (j < n && /[\w$]/.test(src[j])) j++;
      lastWord = src.slice(i, j); lastSig = 'x'; i = j; continue;
    }
    if (/\s/.test(c)) { i++; continue; }
    if (/[0-9]/.test(c)) { lastSig = 'x'; lastWord = ''; i++; continue; }
    lastSig = c; lastWord = ''; i++;
  }
  return keys;
}
// tr('...') and tr("...") with a plain string
function trCalls(src) {
  const out = [];
  for (const m of src.matchAll(/(?<![\w$.])tr\((['"])((?:\\.|(?!\1)[^\\])*)\1\)/g)) out.push(cook(m[2]));
  return out;
}

// ---- index.html: text and three attributes, as the page has them (entities decoded, each piece trimmed)
const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: '\'', nbsp: '\u00a0', hellip: '…', mdash: '—', ndash: '–', times: '×', middot: '·', rarr: '→', larr: '←' };
const decode = (s) => s.replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e) => (e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : +e.slice(1)) : ENTITIES[e] ?? m));
function pageStrings(html) {
  const out = [];
  const body = html.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<!--[\s\S]*?-->/g, '');
  for (const m of body.matchAll(/>([^<]+)</g)) { const s = decode(m[1]).trim(); if (/[a-z]/i.test(s)) out.push(s); }
  for (const m of body.matchAll(/\s(?:title|placeholder|aria-label)="([^"]*)"/g)) { const s = decode(m[1]).trim(); if (/[a-z]/i.test(s)) out.push(s); }
  // (the page's title, in the head, too)
  const title = /<title>([^<]*)<\/title>/i.exec(html);
  if (title) out.push(decode(title[1]).trim());
  return out;
}

// ---- mobs.js's text, read from its source
function mobStrings(src) {
  const out = [];
  for (const m of src.matchAll(/\b(?:name|cause|poisonText|about): '((?:\\.|[^'\\])*)'/g)) out.push(cook(m[1]));
  const jobs = /export const JOB_NAMES = \{([^}]*)\}/.exec(src);
  if (jobs) for (const m of jobs[1].matchAll(/: '((?:\\.|[^'\\])*)'/g)) out.push(cook(m[1]));
  return out;
}

// graphics.js's option names (it imports three.js, so it's read too)
function graphicsStrings(src) {
  const out = [];
  for (const m of src.matchAll(/export const (?:GFX_NAMES|PRESET_NAMES|SHADOW_LEVELS|TRACED_LEVELS|GODRAY_LEVELS) = [[{]([^\]}]*)[\]}]/g)) {
    for (const v of m[1].matchAll(/'((?:\\.|[^'\\])*)'/g)) out.push(cook(v[1]));
  }
  return out;
}

async function gather() {
  const keys = new Set();
  const add = (s) => { if (typeof s === 'string' && /[a-z]/i.test(s)) keys.add(s); };
  const jsDir = path.join(ROOT, 'js');
  for (const f of fs.readdirSync(jsDir).filter((f) => f.endsWith('.js')).sort()) {
    const src = fs.readFileSync(path.join(jsDir, f), 'utf8');
    taggedTemplates(src, ['t', 'T']).forEach(add);
    trCalls(src).forEach(add);
    if (f === 'mobs.js') mobStrings(src).forEach(add);
    if (f === 'graphics.js') graphicsStrings(src).forEach(add);
  }
  taggedTemplates(fs.readFileSync(path.join(ROOT, 'server/server.js'), 'utf8'), ['tn']).forEach(add);
  pageStrings(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8')).forEach(add);
  const load = (f) => import(pathToFileURL(path.join(jsDir, f)).href);
  const [B, A, G, H, C, CL, S, K] = await Promise.all(['blocks.js', 'achievements.js', 'guidebook.js', 'heraldry.js', 'captions.js', 'clothes.js', 'skills.js', 'controls.js'].map(load));
  for (const d of [...B.BLOCKS, ...Object.values(B.ITEMS)]) if (d) { add(d.name); add(d.about); }
  for (const a of A.ACHIEVEMENTS) { add(a.name); add(a.about); }
  for (const ch of G.GUIDE) { add(ch.name); for (const g of ch.goals) { add(g.name); add(g.hint); } }
  for (const e of Object.values(B.ENCHANTS)) { add(e.name); add(e.about); }
  for (const o of [...Object.values(H.PATTERNS), ...B.COLORS, ...B.ARMOUR_PIECES, ...CL.CLOTH_SLOTS]) add(o.name);
  for (const v of Object.values(C.CALLS)) add(v);
  for (const k of S.SKILLS) { add(k.name); add(k.how); add(k.every.text); for (const p of k.perks) { add(p.name); add(p.text); } }
  for (const a of K.KEY_ACTIONS) add(a[1]);
  return [...keys].sort();
}

async function main() {
  const file = path.join(__dirname, 'en.json');
  const keys = await gather();
  if (process.argv.includes('--check')) {
    let have = {};
    try { have = JSON.parse(fs.readFileSync(file, 'utf8')).strings ?? {}; } catch { /* (none yet) */ }
    const missing = keys.filter((k) => !(k in have)), want = new Set(keys), unused = Object.keys(have).filter((k) => !want.has(k));
    for (const k of missing) console.log(`missing: ${JSON.stringify(k)}`);
    for (const k of unused) console.log(`unused: ${JSON.stringify(k)}`);
    console.log(`${keys.length} strings; ${missing.length} missing from lang/en.json, ${unused.length} unused`);
    process.exit(missing.length || unused.length ? 1 : 0);
  }
  const out = { language: 'English', note: 'Made by lang/extract.js: every key is its own English. Don\'t edit by hand.', strings: Object.fromEntries(keys.map((k) => [k, k])) };
  fs.writeFileSync(file, JSON.stringify(out, null, 1) + '\n');
  console.log(`${keys.length} strings written to lang/en.json`);
}

if (require.main === module) main().catch((e) => { console.error(e); process.exit(1); });
module.exports = { gather, taggedTemplates, cook, pageStrings };
