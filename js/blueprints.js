// (F3) Blueprints: a saved copy of a build, at most 32 × 32 × 32, that can be built again (turned and flipped) in
// any world. This file is the part that doesn't need the game: reading a build out of the world, turning and
// flipping it, and writing it as a small file (or a code to copy and paste) and reading it back.
//
// A blueprint: { w, h, d, data: Uint16Array (cell i + w * (k + d * j), j going up), extras: Map(cell -> extra) }
//   an extra is the writing on a sign, { s: text, c: colour } (c null for plain black), or a banner's design { b }.
//
// The file (and the code, which is "MCBP-" and the file in base64url):
//   "MCBP", version 1, then numbers as varints and text as its byte count and UTF-8:
//   w, h, d, name, the palette (its size, then each: 0 and a block id, or 1 and a mod block's key and its mod's
//   name), the cells as runs (palette index, how many), then the extras (how many, then each: cell, 1 and the
//   sign's text and colour + 1, or 2 and the banner's design).
// A mod's block is kept by its key ("mymod:glow_stone"): read back where that mod isn't loaded, it turns into the
// placeholder block, and the blueprint says which mods it wanted.

import { BLOCKS, FACING_DIRS } from './blocks.js';

export const BP_MAX = 32, BP_VERSION = 1, CODE_PREFIX = 'MCBP-';
export const MAX_CODE = 56000; // (longest code kept: it has to fit in one message, playing together)
const MAGIC = [77, 67, 66, 80]; // "MCBP"

export const cellOf = (bp, i, j, k) => i + bp.w * (k + bp.d * j);

// ---------- reading a build out of the world ----------
// get(x, y, z) -> block id; extra(x, y, z, id) -> an extra or null.
export function capture(get, extra, x0, y0, z0, w, h, d) {
  const bp = { w, h, d, data: new Uint16Array(w * h * d), extras: new Map() };
  for (let j = 0; j < h; j++) for (let k = 0; k < d; k++) for (let i = 0; i < w; i++) {
    const id = get(x0 + i, y0 + j, z0 + k), n = cellOf(bp, i, j, k);
    bp.data[n] = id;
    const e = id ? extra(x0 + i, y0 + j, z0 + k, id) : null;
    if (e) bp.extras.set(n, e);
  }
  return bp;
}

// ---------- turning and flipping ----------
// Each block's pose: the way it faces, its axis, which wall a torch is on, a rail's ends and slope, a shaft's axis.
// Blocks that are the same but for their pose make a family, and turning a block means finding the one in its
// family with the turned pose (the nearest by id, where a family has more than one: paintings, say).
const dirOf = (dx, dz) => FACING_DIRS.findIndex(([a, b]) => a === dx && b === dz);
// (a quarter turn: +x goes to +z; a flip: x goes to -x)
const turnVec = ([dx, dz], r, flip) => {
  let a = flip ? -dx : dx, b = dz;
  for (let n = 0; n < r; n++) [a, b] = [-b, a];
  return [a, b];
};
const turnDir = (f, r, flip) => (f >= 0 && f < 4 ? dirOf(...turnVec(FACING_DIRS[f], r, flip)) : f);
const POSE_KEYS = new Set(['id', 'facing', 'axis', 'wall', 'model', 'boxes', 'variantOf', 'front', 'top', 'side', 'bottom', 'mod']);
function familyOf(b) {
  const o = {};
  for (const [k, v] of Object.entries(b)) {
    if (POSE_KEYS.has(k) || typeof v === 'function' || v === null || v === undefined) continue;
    if (k === 'kinetic' || k === 'rail') { const c = { ...v }; delete c.axis; delete c.ends; delete c.slope; delete c.junction; delete c.all; o[k] = c; continue; }
    if (typeof v === 'object' && !Array.isArray(v)) continue;
    o[k] = v;
  }
  return JSON.stringify(Object.entries(o).sort(([a], [b2]) => (a < b2 ? -1 : 1)));
}
const poseOf = (b) => ({
  f: b.facing ?? 0, a: b.axis ?? 0, w: b.wall ? dirOf(b.wall[0], b.wall[1]) : -1,
  ka: b.kinetic?.axis ?? -1, re: b.rail?.ends ? [...b.rail.ends].sort().join() : '', rs: b.rail?.slope ?? -1,
});
const poseKey = (p) => `${p.f}|${p.a}|${p.w}|${p.ka}|${p.re}|${p.rs}`;
function turnPose(p, r, flip, vary) {
  const odd = r % 2 === 1;
  return {
    f: vary.has('f') ? turnDir(p.f, r, flip) : p.f,
    // (a gate or curtain's axis is 0 across x, 1 across z; a shaft's is 0 x, 1 up, 2 z)
    a: vary.has('a') && odd && (p.a === 0 || p.a === 1) ? 1 - p.a : p.a,
    w: p.w >= 0 ? turnDir(p.w, r, flip) : -1,
    ka: odd && p.ka !== 1 && p.ka >= 0 ? 2 - p.ka : p.ka,
    re: p.re ? p.re.split(',').map((e) => turnDir(+e, r, flip)).sort().join() : '',
    rs: p.rs >= 0 ? turnDir(p.rs, r, flip) : p.rs,
  };
}
let families = null;
const turnCache = new Map();
function buildFamilies() {
  families = new Map(); // family -> { poses: Map(poseKey -> [ids]), vary: Set of the pose parts that differ in it }
  for (const b of BLOCKS) {
    if (!b) continue;
    const fam = familyOf(b);
    if (!families.has(fam)) families.set(fam, { poses: new Map(), vary: new Set(), first: null });
    const F = families.get(fam), p = poseOf(b), k = poseKey(p);
    if (!F.poses.has(k)) F.poses.set(k, []);
    F.poses.get(k).push(b.id);
    if (!F.first) F.first = p;
    else for (const c of ['f', 'a']) if (p[c] !== F.first[c]) F.vary.add(c);
  }
}
// The block a block turns into when its build is turned r quarter turns (after a flip, if flip).
export function turnId(id, r, flip) {
  r = ((r % 4) + 4) % 4;
  if (!id || (!r && !flip)) return id;
  const ck = id * 8 + r * 2 + (flip ? 1 : 0);
  if (turnCache.has(ck)) return turnCache.get(ck);
  const b = BLOCKS[id];
  let out = id;
  if (b && !b.rail?.junction) { // (switch rails stay as they are)
    if (!families) buildFamilies();
    const F = families.get(familyOf(b)), p = poseOf(b), q = turnPose(p, r, flip, F.vary), ids = F.poses.get(poseKey(q));
    // (where a family has several of a pose, the one in the same run of ids: paintings, say)
    const same = id - p.f + q.f;
    if (ids?.length) out = ids.includes(same) ? same : ids.reduce((best, x) => (Math.abs(x - id) < Math.abs(best - id) ? x : best));
  }
  turnCache.set(ck, out);
  return out;
}
export function forgetTurns() { families = null; turnCache.clear(); } // (when mods add blocks)

// The blueprint turned r quarter turns, after a flip across x if flip.
export function transform(bp, r, flip) {
  r = ((r % 4) + 4) % 4;
  if (!r && !flip) return bp;
  const odd = r % 2 === 1, W = odd ? bp.d : bp.w, D = odd ? bp.w : bp.d;
  const out = { w: W, h: bp.h, d: D, data: new Uint16Array(bp.data.length), extras: new Map() };
  const at = (i, k) => {
    let a = flip ? bp.w - 1 - i : i, b = k, w = bp.w, d = bp.d;
    for (let n = 0; n < r; n++) { [a, b] = [d - 1 - b, a]; [w, d] = [d, w]; }
    return [a, b];
  };
  for (let j = 0; j < bp.h; j++) for (let k = 0; k < bp.d; k++) for (let i = 0; i < bp.w; i++) {
    const n = cellOf(bp, i, j, k), [a, b] = at(i, k), m = a + W * (b + D * j);
    out.data[m] = turnId(bp.data[n], r, flip);
    const e = bp.extras.get(n);
    if (e) out.extras.set(m, e);
  }
  return out;
}

// ---------- writing and reading ----------
class Out {
  constructor() { this.b = []; }
  num(n) { n = Math.max(0, Math.floor(n)); while (n >= 128) { this.b.push((n & 127) | 128); n = Math.floor(n / 128); } this.b.push(n); }
  str(s) { const u = new TextEncoder().encode(String(s ?? '')); this.num(u.length); for (const x of u) this.b.push(x); }
}
class In {
  constructor(u) { this.u = u; this.p = 0; }
  byte() { if (this.p >= this.u.length) throw new Error('the blueprint is cut short'); return this.u[this.p++]; }
  num() { let n = 0, m = 1, x; do { x = this.byte(); n += (x & 127) * m; m *= 128; if (m > 2 ** 35) throw new Error('bad number'); } while (x & 128); return n; }
  str(max = 4000) { const n = this.num(); if (n > max) throw new Error('text too long'); const s = this.u.subarray(this.p, this.p + n); if (s.length < n) throw new Error('the blueprint is cut short'); this.p += n; return new TextDecoder().decode(s); }
}

// modOf(id) -> [key, mod name] for a mod's block, or null.
export function encode(bp, name, modOf = () => null) {
  const o = new Out();
  o.b.push(...MAGIC, BP_VERSION);
  o.num(bp.w); o.num(bp.h); o.num(bp.d); o.str(String(name ?? '').slice(0, 32));
  const pal = [], at = new Map();
  for (const id of bp.data) if (!at.has(id)) { at.set(id, pal.length); pal.push(id); }
  o.num(pal.length);
  for (const id of pal) {
    const m = modOf(id);
    if (m) { o.num(1); o.str(m[0]); o.str(m[1]); } else { o.num(0); o.num(id); }
  }
  for (let n = 0; n < bp.data.length;) {
    const id = bp.data[n];
    let run = 1;
    while (n + run < bp.data.length && bp.data[n + run] === id) run++;
    o.num(at.get(id)); o.num(run);
    n += run;
  }
  o.num(bp.extras.size);
  for (const [n, e] of bp.extras) {
    o.num(n);
    if (e.b !== undefined) { o.num(2); o.str(e.b); } else { o.num(1); o.str(e.s); o.num(e.c === null || e.c === undefined ? 0 : e.c + 1); }
  }
  return new Uint8Array(o.b);
}

// idOfKey(key) -> the id a mod's block has here, or 0; missing -> the placeholder's id. Throws if it isn't one.
export function decode(bytes, idOfKey = () => 0, missing = 0) {
  const u = new In(bytes);
  for (const m of MAGIC) if (u.byte() !== m) throw new Error('that isn\'t a blueprint');
  const v = u.byte();
  if (v !== BP_VERSION) throw new Error('that blueprint is from a newer game');
  const w = u.num(), h = u.num(), d = u.num();
  if (!(w >= 1 && h >= 1 && d >= 1 && w <= BP_MAX && h <= BP_MAX && d <= BP_MAX)) throw new Error('that blueprint is the wrong size');
  const name = u.str(200).slice(0, 32);
  const np = u.num();
  if (np > w * h * d || np > 65536) throw new Error('bad palette');
  const pal = [], mods = new Set();
  for (let n = 0; n < np; n++) {
    const kind = u.num();
    if (kind === 0) { const id = u.num(); pal.push(id === 0 || (id < 65536 && BLOCKS[id]) ? id : missing); }
    else if (kind === 1) { const key = u.str(80), mod = u.str(80), id = idOfKey(key); if (!id) mods.add(mod || key.split(':')[0]); pal.push(id || missing); }
    else throw new Error('bad palette');
  }
  const bp = { w, h, d, data: new Uint16Array(w * h * d), extras: new Map() };
  for (let n = 0; n < bp.data.length;) {
    const p = u.num(), run = u.num();
    if (p >= pal.length || run < 1 || n + run > bp.data.length) throw new Error('bad cells');
    bp.data.fill(pal[p], n, n + run);
    n += run;
  }
  const ne = u.num();
  if (ne > bp.data.length) throw new Error('bad extras');
  for (let n = 0; n < ne; n++) {
    const c = u.num(), kind = u.num();
    if (c >= bp.data.length) throw new Error('bad extras');
    if (kind === 1) { const s = u.str(200), col = u.num(); bp.extras.set(c, { s, c: col ? col - 1 : null }); }
    else if (kind === 2) bp.extras.set(c, { b: u.str(64) });
    else throw new Error('bad extras');
  }
  return { name, bp, mods: [...mods] };
}

// base64url, both ways
export function toCode(bytes) {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return CODE_PREFIX + btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export function fromCode(code) {
  const c = String(code ?? '').replace(/\s+/g, '');
  if (!c.startsWith(CODE_PREFIX)) throw new Error('that isn\'t a blueprint code');
  const b = c.slice(CODE_PREFIX.length);
  if (!/^[A-Za-z0-9_-]*$/.test(b)) throw new Error('that isn\'t a blueprint code');
  const s = atob(b.replace(/-/g, '+').replace(/_/g, '/'));
  const u = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
  return u;
}
// A file's bytes, or a code pasted into a text file: the blueprint's bytes.
export function fileBytes(u) {
  if (u.length >= 4 && MAGIC.every((m, i) => u[i] === m)) return u;
  return fromCode(new TextDecoder().decode(u));
}

// How many cells aren't air.
export const solidCount = (bp) => { let n = 0; for (const id of bp.data) if (id) n++; return n; };
