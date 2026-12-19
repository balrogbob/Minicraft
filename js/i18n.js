// (F8) Translation. Every piece of text the game shows is English in the code, and that English is the key: t`...` is
// a tagged template (the key is its text with each ${...} as {0}, {1}, ...), tr('...') looks up a plain string, and
// t.fmt(key, vars) fills in a key that came from somewhere else (a message from the server). A language file,
// lang/<code>.json, maps each key to its translation: { "strings": { "Wearing {0}": "..." } }; a value may be
// { "one": "...", "other": "..." } (or any of the plural forms of the language) for text that changes with a number,
// chosen by the first number among the {n} (or the one named by "#": "1"). lang/en.json lists every key (it's made
// by lang/extract.js, and a test fails if one is missing or unused). Mods add their own with addStrings.
//
// The language follows the browser unless one is picked in ☰ (settings.lang); changing it takes a reload. English
// costs nothing: no file is loaded and t`` just joins its parts. `?lang=pseudo` is a test language: every known key
// comes out accented and a third longer, to show what isn't translated yet and how longer text fits.

export const LANGS = [
  { code: 'en', name: 'English' },
];
const SETTINGS_KEY = 'minicraft-settings-v1';

function pickLang() {
  let want = 'auto';
  try { want = new URLSearchParams(location.search).get('lang') ?? JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? '{}')?.lang ?? 'auto'; } catch { /* (no storage) */ }
  if (want === 'pseudo') return want;
  if (want !== 'auto' && LANGS.some((l) => l.code === want)) return want;
  for (const l of (typeof navigator !== 'undefined' && navigator.languages) || []) {
    const hit = LANGS.find((x) => x.code === l || x.code === l.split('-')[0]);
    if (hit) return hit.code;
  }
  return 'en';
}

export const lang = typeof location === 'undefined' ? 'en' : pickLang();
let table = null; // key -> translation (null: English, nothing to look up)
const plurals = new Intl.PluralRules(lang === 'pseudo' ? 'en' : lang);

// a test language: accented letters, a third longer, in ⟦ ⟧ (the {n} and any markup are left as they are)
const ACCENT = { a: 'á', e: 'é', i: 'í', o: 'ö', u: 'ü', c: 'ç', n: 'ñ', y: 'ý', A: 'Å', E: 'É', I: 'Î', O: 'Ø', U: 'Û', C: 'Ç', N: 'Ñ' };
export function pseudo(s) {
  if (typeof s !== 'string' || s.startsWith('⟦')) return s;
  let out = '', depth = 0, letters = 0;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === '<' || ch === '{') depth++;
    if (!depth && /[a-z]/i.test(ch)) { out += ACCENT[ch] ?? ch; letters++; } else out += ch;
    if ((ch === '>' || ch === '}') && depth) depth--;
  }
  return `⟦${out}${'·'.repeat(Math.ceil(letters / 3))}⟧`;
}

if (lang !== 'en' && typeof fetch !== 'undefined') {
  try {
    const file = lang === 'pseudo' ? 'en' : lang;
    const res = await fetch(`lang/${file}.json`);
    const strings = (await res.json()).strings ?? {};
    table = {};
    for (const [k, v] of Object.entries(strings)) table[k] = lang === 'pseudo' ? pseudo(k) : v;
  } catch { table = null; } // (and it's English)
}

// Mods' strings: { key: translation } for a language (only the current one's are kept).
export function addStrings(code, strings) {
  if (code !== lang || lang === 'en' || !strings || typeof strings !== 'object') return;
  table ??= {};
  for (const [k, v] of Object.entries(strings)) if (typeof k === 'string' && (typeof v === 'string' || (v && typeof v === 'object'))) table[k] = v;
}

const keyOf = (strings) => strings.reduce((a, s, i) => (i ? `${a}{${i - 1}}${s}` : s), '');
function pick(v, vars) {
  if (typeof v === 'string') return v;
  const list = Array.isArray(vars) ? vars : Object.values(vars ?? {});
  const n = v['#'] !== undefined ? +(Array.isArray(vars) ? vars[+v['#']] : vars?.[v['#']]) : +list.find((x) => typeof x === 'number' || (typeof x === 'string' && x !== '' && !isNaN(x)));
  return v[plurals.select(Number.isFinite(n) ? n : 0)] ?? v.other ?? '';
}
// (a value may itself be a key with its values, as the server sends them: { k, v })
const fill = (s, vars) => s.replace(/\{(\w+)\}/g, (m, k) => {
  const x = vars?.[k];
  return x === undefined ? m : x && typeof x === 'object' && typeof x.k === 'string' ? t.fmt(x.k, x.v) : String(x);
});

// t`Wearing ${what}`: the text in the player's language
export function t(strings, ...vals) {
  if (!table) { let s = strings[0]; for (let i = 0; i < vals.length; i++) s += vals[i] + strings[i + 1]; return s; }
  const key = keyOf(strings), v = table[key];
  if (v === undefined) { let s = strings[0]; for (let i = 0; i < vals.length; i++) s += vals[i] + strings[i + 1]; return s; }
  return fill(pick(v, vals), vals);
}
// a key that came already made (from the server, a mod or a list): vars is an array (for {0}, {1}...) or an object
t.fmt = (key, vars) => fill(table && table[key] !== undefined ? pick(table[key], vars) : String(key), vars);
// a plain string (a name, a label)
export const tr = (s) => (table && typeof s === 'string' && typeof table[s] === 'string' ? table[s] : s);
export const translating = () => !!table;

// The page's own text (index.html), and anything put on it later as plain text: translated where it's a key. Only
// done when not in English.
const ATTRS = ['title', 'placeholder', 'aria-label'];
function doNode(n) {
  if (n.nodeType === 3) {
    const raw = n.nodeValue, s = raw.trim();
    if (!s || !/[a-z]/i.test(s)) return;
    const to = tr(s);
    if (to !== s) n.nodeValue = raw.replace(s, to);
  } else if (n.nodeType === 1) {
    if (n.tagName === 'SCRIPT' || n.tagName === 'STYLE') return;
    for (const a of ATTRS) { const v = n.getAttribute(a); if (v) { const to = tr(v.trim()); if (to !== v.trim()) n.setAttribute(a, to); } }
    for (const c of n.childNodes) doNode(c);
  }
}
export function translatePage(root = document.body) {
  if (!table) return;
  document.documentElement.lang = lang === 'pseudo' ? 'en' : lang;
  doNode(root);
  if (translatePage.watching) return;
  translatePage.watching = true;
  new globalThis.MutationObserver((list) => {
    for (const m of list) {
      if (m.type === 'characterData') doNode(m.target);
      else if (m.type === 'attributes') doNode(m.target);
      else for (const n of m.addedNodes) doNode(n);
    }
  }).observe(root, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
}
