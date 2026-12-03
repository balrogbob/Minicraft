// (E3) Banners and flags: what's on one, as a short string, and how to draw it. Shared by the game and the server.
//
//   "<base colour><pattern><colour>...|<name>"   e.g. "7a4m0|Harbour Watch": blue, a yellow band across the top,
//   a white roundel, named "Harbour Watch"
//
// Colours are the ten dye colours (0..9, see COLORS in blocks.js); patterns are letters, drawn in order over the
// base, up to MAX_LAYERS of them. The name (optional) shows on the map.

export const MAX_LAYERS = 6, NAME_CHARS = 20;
export const PAT_RE = /^[0-9](?:[a-v][0-9]){0,6}(?:\|[^|]{0,20})?$/;

// Each pattern: a name, and how to draw it in colour `c` on a w x h cloth.
export const PATTERNS = {
  a: { name: 'Top band', draw: (g, w, h) => g.fillRect(0, 0, w, h * 0.25) },
  b: { name: 'Bottom band', draw: (g, w, h) => g.fillRect(0, h * 0.75, w, h * 0.25) },
  c: { name: 'Left band', draw: (g, w, h) => g.fillRect(0, 0, w * 0.33, h) },
  d: { name: 'Right band', draw: (g, w, h) => g.fillRect(w * 0.67, 0, w * 0.33, h) },
  e: { name: 'Upright stripe', draw: (g, w, h) => g.fillRect(w * 0.36, 0, w * 0.28, h) },
  f: { name: 'Middle band', draw: (g, w, h) => g.fillRect(0, h * 0.42, w, h * 0.16) },
  g: { name: 'Cross', draw: (g, w, h) => { g.fillRect(w * 0.42, 0, w * 0.16, h); g.fillRect(0, h * 0.42, w, h * 0.1); } },
  h: { name: 'Diagonal cross', draw: (g, w, h) => { line(g, 0, 0, w, h, w * 0.16); line(g, w, 0, 0, h, w * 0.16); } },
  i: { name: 'Slant', draw: (g, w, h) => line(g, 0, 0, w, h, w * 0.26) },
  j: { name: 'Top half', draw: (g, w, h) => g.fillRect(0, 0, w, h / 2) },
  k: { name: 'Left half', draw: (g, w, h) => g.fillRect(0, 0, w / 2, h) },
  l: { name: 'Border', draw: (g, w, h) => { const t = w * 0.1; g.fillRect(0, 0, w, t); g.fillRect(0, h - t, w, t); g.fillRect(0, 0, t, h); g.fillRect(w - t, 0, t, h); } },
  m: { name: 'Roundel', draw: (g, w, h) => { g.beginPath(); g.arc(w / 2, h / 2, w * 0.28, 0, Math.PI * 2); g.fill(); } },
  n: { name: 'Diamond', draw: (g, w, h) => poly(g, [[w / 2, h * 0.22], [w * 0.88, h / 2], [w / 2, h * 0.78], [w * 0.12, h / 2]]) },
  o: { name: 'Chevron', draw: (g, w, h) => poly(g, [[0, h * 0.82], [w / 2, h * 0.5], [w, h * 0.82], [w, h], [w / 2, h * 0.68], [0, h]]) },
  p: { name: 'Checks', draw: (g, w, h) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) if ((x + y) % 2) g.fillRect(x * w / 4, y * h / 8, w / 4 + 0.5, h / 8 + 0.5); } },
  q: { name: 'Stripes', draw: (g, w, h) => { for (let y = 0; y < 7; y += 2) g.fillRect(0, (y + 0.5) * h / 7.5, w, h / 7.5); } },
  r: { name: 'Point', draw: (g, w, h) => poly(g, [[0, h * 0.55], [w, h * 0.55], [w / 2, h]]) },
  s: { name: 'Star', draw: (g, w, h) => {
    const pts = [];
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = (i % 2 ? 0.13 : 0.32) * w; pts.push([w / 2 + Math.cos(a) * r, h * 0.45 + Math.sin(a) * r]); }
    poly(g, pts);
  } },
  t: { name: 'Sun', draw: (g, w, h) => {
    g.beginPath(); g.arc(w / 2, h * 0.42, w * 0.16, 0, Math.PI * 2); g.fill();
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; line(g, w / 2 + Math.cos(a) * w * 0.22, h * 0.42 + Math.sin(a) * w * 0.22, w / 2 + Math.cos(a) * w * 0.34, h * 0.42 + Math.sin(a) * w * 0.34, w * 0.05); }
  } },
  u: { name: 'Tree', draw: (g, w, h) => {
    g.fillRect(w * 0.45, h * 0.5, w * 0.1, h * 0.3);
    poly(g, [[w / 2, h * 0.15], [w * 0.8, h * 0.55], [w * 0.2, h * 0.55]]);
  } },
  v: { name: 'Waves', draw: (g, w, h) => {
    g.lineWidth = h * 0.045; g.beginPath();
    for (const y0 of [0.58, 0.72, 0.86]) for (let x = 0; x <= w; x += w / 16) { const y = h * y0 + Math.sin(x / w * Math.PI * 4) * h * 0.025; if (x === 0) g.moveTo(x, y); else g.lineTo(x, y); }
    g.stroke();
  } },
};
function line(g, x0, y0, x1, y1, width) { g.lineWidth = width; g.lineCap = 'butt'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
function poly(g, pts) { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); }

const clipName = (s) => String(s ?? '').replace(/[\u0000-\u001f\u007f|]/g, '').trim().slice(0, NAME_CHARS);

// A banner's design from anywhere (a save, another player, the server): a clean copy, or null.
export function cleanPat(p) {
  if (typeof p !== 'string' || p.length > 64) return null;
  const [design, ...rest] = p.split('|');
  const name = clipName(rest.join(''));
  const s = design + (name ? `|${name}` : '');
  return PAT_RE.test(s) ? s : null;
}
// For copying a stack's details: { pat } if it carries one, or nothing.
export const patProp = (s) => { const p = cleanPat(s?.pat); return p ? { pat: p } : {}; };

// { base, layers: [[letter, colour], ...], name }
export function parsePat(p) {
  const c = cleanPat(p) ?? '0';
  const [d, name = ''] = c.split('|');
  const layers = [];
  for (let i = 1; i + 1 < d.length; i += 2) layers.push([d[i], +d[i + 1]]);
  return { base: +d[0], layers, name };
}
export function makePat(base, layers, name) {
  return cleanPat(`${base}${layers.slice(0, MAX_LAYERS).map(([l, c]) => l + c).join('')}${name ? `|${clipName(name)}` : ''}`);
}

// Draw a design onto a 2D canvas context (w x h). `rgb` is the colour list (COLORS[i].rgb).
export function drawBanner(g, pat, w, h, rgb) {
  const { base, layers } = parsePat(pat);
  const css = (i) => `rgb(${rgb[i].join(',')})`;
  g.save();
  g.fillStyle = css(base); g.fillRect(0, 0, w, h);
  for (const [l, c] of layers) {
    g.fillStyle = g.strokeStyle = css(c);
    PATTERNS[l]?.draw(g, w, h);
  }
  // a little shading down the cloth's folds
  const grad = g.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0, 'rgba(0,0,0,0.10)'); grad.addColorStop(0.5, 'rgba(255,255,255,0.04)'); grad.addColorStop(1, 'rgba(0,0,0,0.12)');
  g.fillStyle = grad; g.fillRect(0, 0, w, h);
  g.restore();
}

// "Blue banner: Top band, Roundel" (for tooltips)
export function describePat(p, colourNames) {
  const { base, layers, name } = parsePat(p);
  const parts = layers.map(([l, c]) => `${colourNames[c].toLowerCase()} ${PATTERNS[l].name.toLowerCase()}`);
  return `${name ? `"${name}": ` : ''}${colourNames[base]}${parts.length ? ` with ${parts.join(', ')}` : ''}`;
}
