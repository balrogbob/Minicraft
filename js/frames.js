// Item frames: a small wooden frame hung on the side of a block, showing one item. A frame hung on a
// hopper makes it a sorting hopper: it only lets through things that match a frame on it (see machines.js).
// What each frame holds is kept here by position (and saved with the world); the item is drawn as a
// flat picture in the frame, lit like the blocks around it.
import * as THREE from 'three';
import { BLOCKS, ITEMS, FACING_DIRS, isFrame, SHELF, FURN_TABLE, isStand, isMonitor, isLectern, isMusicBox, isBannerBlock, bannerKind, COLORS, WAYGATE, BANNER } from './blocks.js';
import { drawBanner } from './heraldry.js';
import { clothBoxes, clothColour, clothSlot } from './clothes.js';

// Shelves and tables show one thing standing on top of them.
export const isDisplay = (id) => id === SHELF || id === FURN_TABLE;
import { skyBrightness, lightBrightness } from './world.js';

const key = (x, y, z) => `${x},${y},${z}`;
// A box with each face shaded like the blocks are (tops brightest, undersides darkest).
const FACE_SHADE = [0.8, 0.8, 1, 0.55, 0.9, 0.7]; // +x, -x, +y, -y, +z, -z
function shadedBox(w, h, d) {
  const geo = new THREE.BoxGeometry(w, h, d), n = geo.attributes.position.count, c = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const f = FACE_SHADE[Math.floor(i / 4)]; c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = f; }
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
  return geo;
}
const STAND_COLOURS = {
  leather: 0x8a5a32, bronze: 0xc0804a, iron: 0xc8ccd2, steel: 0x8e98a2, stainless: 0xe2e8ee, polymer: 0x3a9ad0, starsteel: 0x6a58d0,
  hazmat: 0xe8d030, glider: 0xd84a3a, jetpack: 0x707880, hover: 0x60c0e0, goggles: 0x404448, meteoric: 0x5a4a5a,
};

export class Frames {
  constructor(scene, icons) {
    this.scene = scene;
    this.icons = icons;
    this.items = new Map(); // "x,y,z" -> item id
    this.panels = new Map(); // "x,y,z" -> { mesh, item, id }
    this.textures = new Map();
    this.timer = 0;
    this.clock = 0; // (E3: for waving banners)
  }

  get(x, y, z) { return this.items.get(key(x, y, z)) ?? 0; }
  set(x, y, z, id) { if (id) this.items.set(key(x, y, z), id); else this.items.delete(key(x, y, z)); }
  // A frame was broken or emptied: returns the item it held (or 0).
  remove(x, y, z) { const id = this.get(x, y, z); this.items.delete(key(x, y, z)); return id; }

  // The items shown in frames hung on the block at (x, y, z): a hopper's filter.
  around(world, x, y, z) {
    const out = [];
    FACING_DIRS.forEach(([dx, dz], f) => {
      const fx = x + dx, fz = z + dz, id = world.get(fx, y, fz);
      if (isFrame(id) && BLOCKS[id].facing === f) { const item = this.get(fx, y, fz); if (item) out.push(item); }
    });
    return out;
  }

  update(dt, world, light) {
    this.clock += dt;
    this.wave(light.wind ?? 1);
    this.swirl(dt);
    this.timer -= dt;
    if (this.timer <= 0) {
      this.timer = 0.25;
      for (const [k, p] of this.panels) {
        const [x, y, z] = k.split(',').map(Number);
        if (this.items.get(k) !== p.item || world.get(x, y, z) !== p.id || !world.chunkAt(x, z, y)) this.drop(k, p);
      }
      for (const [k, item] of this.items) {
        if (this.panels.has(k)) continue;
        const [x, y, z] = k.split(',').map(Number);
        if (!world.chunkAt(x, z, y) || this.waiting?.(x, y, z)) continue; // (R2: playing together, not while others' changes there are still to come)
        const id = world.get(x, y, z);
        if (!isFrame(id) && !isDisplay(id) && !isStand(id) && !isMonitor(id) && !isLectern(id) && !isMusicBox(id) && !isBannerBlock(id) && id !== WAYGATE) { this.items.delete(k); continue; }
        if (id === WAYGATE) { if (typeof item === 'string' && item[0] === 'W') this.panels.set(k, this.makeGate(x, y, z, item)); continue; }
        if (isMonitor(id) || isLectern(id) || isMusicBox(id)) continue; // (E2: a lectern's book, a music box's roll: 'H' + { i, d })
        if (isBannerBlock(id)) { if (typeof item === 'string' && item[0] === 'B') this.panels.set(k, this.makeBanner(x, y, z, id, item)); continue; }
        if (isStand(id) !== (typeof item === 'string')) continue; // (not yet in step)
        this.panels.set(k, this.make(x, y, z, id, item));
      }
    }
    for (const [k, p] of this.panels) {
      const [x, y, z] = k.split(',').map(Number);
      const ly = p.top ? y + 1 : y; // (a shelf is solid: light it from above)
      const sun = light.day * skyBrightness(world.skyAt(x, ly, z));
      const t = lightBrightness(world.lightAt(x, ly, z)) * light.flicker;
      const r = Math.max(sun, t, light.ambient), g = Math.max(sun, t * 0.86, light.ambient), b = Math.max(sun, t * 0.66, light.ambient);
      if (p.mats) for (const m of p.mats) m.color.copy(m.userData.base).multiply({ r, g, b });
      else p.mesh.material.color.setRGB(r, g, b);
    }
  }

  // (E3) A banner: its cloth (drawn from its design), with a pole and crossbar for one standing on the ground or a
  // bar for one on a wall; a flag flies out sideways from the top of its pole.
  makeBanner(x, y, z, id, item) {
    const kind = bannerKind(id), flag = kind === 'flag';
    const cw = flag ? 64 : 40, ch = flag ? 40 : 80;
    const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
    drawBanner(cv.getContext('2d'), item.slice(1), cw, ch, COLORS.map((c) => c.rgb));
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.magFilter = THREE.NearestFilter;
    const g = new THREE.Group(), mats = [], geos = [];
    const mat = (c, map) => { const m = new THREE.MeshBasicMaterial({ color: c, map, side: THREE.DoubleSide, vertexColors: !map }); m.userData.base = new THREE.Color(c); mats.push(m); return m; };
    const wood = mat(0x8a5a32);
    const box = (w, h, d, px, py, pz) => { const geo = shadedBox(w, h, d); geos.push(geo); const b = new THREE.Mesh(geo, wood); b.position.set(px, py, pz); g.add(b); };
    // the cloth: w x h, hung from its top edge (or, for a flag, flown from its left edge)
    const w = flag ? 1.35 : 0.82, h = flag ? 0.82 : 1.42;
    const geo = new THREE.PlaneGeometry(w, h, flag ? 10 : 2, flag ? 2 : 8);
    geo.translate(flag ? w / 2 : 0, flag ? 0 : -h / 2, 0);
    geos.push(geo);
    const cloth = new THREE.Mesh(geo, mat(0xffffff, tex));
    if (kind === 'stand') { box(0.094, 0.95, 0.094, 0, 1.475, 0); box(0.92, 0.06, 0.06, 0, 1.9, 0.06); cloth.position.set(0, 1.87, 0.1); }
    else if (kind === 'wall') cloth.position.set(0, 0.9, -0.39);
    else cloth.position.set(0.05, 0.84 - h / 2, 0);
    g.add(cloth);
    const [fx, fz] = FACING_DIRS[BLOCKS[id].facing];
    g.position.set(x + 0.5, y, z + 0.5);
    g.rotation.y = Math.atan2(fx, fz);
    this.scene.add(g);
    return { mesh: g, item, id, mats, geos, top: true, tex, cloth: { geo, base: Float32Array.from(geo.attributes.position.array), flag, w, h, phase: (x * 7 + z * 13) % 10 } };
  }

  // (E4) A waygate: a ring of carved stone standing over its plinth, facing the way it was set, and (once it's
  // attuned) a slow violet swirl filling it. (R2) A threshold's swirl is pale gold.
  makeGate(x, y, z, item) {
    const g = new THREE.Group(), mats = [], geos = [];
    const mat = (c) => { const m = new THREE.MeshBasicMaterial({ color: c, vertexColors: true }); m.userData.base = new THREE.Color(c); mats.push(m); return m; };
    const stone = mat(0x5c5a6a);
    const ring = new THREE.TorusGeometry(0.98, 0.14, 8, 28);
    const n = ring.attributes.position.count, col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const v = 0.7 + 0.3 * Math.max(0, ring.attributes.position.getY(i)); col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = v; }
    ring.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geos.push(ring);
    const rm = new THREE.Mesh(ring, stone); rm.position.y = 2.02; g.add(rm);
    for (const sx of [-0.78, 0.78]) { const geo = shadedBox(0.3, 0.32, 0.36); geos.push(geo); const b = new THREE.Mesh(geo, stone); b.position.set(sx, 1.16, 0); g.add(b); }
    let disc = null;
    if (item[2] !== '0') {
      const geo = new THREE.CircleGeometry(0.86, 32); geos.push(geo);
      const dm = new THREE.MeshBasicMaterial({ color: item[2] === '1' ? 0x9a70ff : 0xf0d48a, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
      disc = new THREE.Mesh(geo, dm); disc.position.y = 2.02; g.add(disc);
    }
    const [fx, fz] = FACING_DIRS[+item[1] || 0];
    g.position.set(x + 0.5, y, z + 0.5);
    g.rotation.y = Math.atan2(fx, fz);
    this.scene.add(g);
    return { mesh: g, item, id: WAYGATE, mats, geos, top: true, disc, phase: (x * 3 + z * 5) % 7 };
  }
  swirl(dt) {
    for (const p of this.panels.values()) {
      if (!p.disc) continue;
      p.disc.rotation.z += dt * 0.8;
      p.disc.material.opacity = 0.42 + 0.14 * Math.sin(this.clock * 2.2 + p.phase);
    }
  }

  // the cloth of every banner moves a little in the wind (and more in a storm)
  wave(wind) {
    const t = this.clock;
    for (const p of this.panels.values()) {
      const c = p.cloth;
      if (!c) continue;
      const pos = c.geo.attributes.position, a = pos.array, b = c.base;
      for (let i = 0; i < a.length; i += 3) {
        if (c.flag) {
          const u = b[i] / c.w; // 0 at the pole .. 1 at the far end
          a[i + 2] = Math.sin(t * 4 * wind - u * 6 + c.phase) * 0.09 * u * wind;
          a[i] = b[i] * (1 - 0.04 * u * Math.abs(Math.sin(t * 2 + c.phase)));
        } else {
          const u = -b[i + 1] / c.h; // 0 at the top .. 1 at the bottom
          a[i + 2] = Math.sin(t * 1.7 * wind + u * 3 + c.phase + b[i] * 2) * 0.05 * u * wind;
        }
      }
      pos.needsUpdate = true;
    }
  }

  make(x, y, z, id, item) {
    if (isStand(id)) return this.makeStand(x, y, z, id, item);
    let tex = this.textures.get(item);
    if (!tex) {
      tex = new THREE.TextureLoader().load(this.icons[item] ?? '');
      tex.magFilter = THREE.NearestFilter; tex.minFilter = THREE.NearestFilter; tex.colorSpace = THREE.SRGBColorSpace;
      this.textures.set(item, tex);
    }
    if (isDisplay(id)) {
      // standing on top, always turned toward you
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, alphaTest: 0.5 }));
      sprite.scale.set(0.55, 0.55, 1);
      sprite.position.set(x + 0.5, y + 1 + 0.27, z + 0.5);
      this.scene.add(sprite);
      return { mesh: sprite, item, id, top: true };
    }
    const mat = new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.5, polygonOffset: true, polygonOffsetFactor: -1 });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(9 / 16, 9 / 16), mat);
    const [fx, fz] = FACING_DIRS[BLOCKS[id].facing];
    const out = 1.2 / 16 - 0.5 + 0.004;
    mesh.position.set(x + 0.5 + fx * out, y + 0.5, z + 0.5 + fz * out);
    mesh.rotation.y = Math.atan2(fx, fz);
    this.scene.add(mesh);
    return { mesh, item, id };
  }

  // (v44) The armour on an armour stand, as blocky pieces in each one's colour (see standGear in main.js).
  makeStand(x, y, z, id, item) {
    let gear = [];
    try { gear = JSON.parse(item.slice(1)); } catch { /* (empty) */ }
    const g = new THREE.Group(), mats = [], geos = [];
    const mat = (c) => { const m = new THREE.MeshBasicMaterial({ color: c, vertexColors: true }); m.userData.base = new THREE.Color(c); mats.push(m); return m; };
    const box = (w, h, d, m, px, py, pz) => { const geo = shadedBox(w, h, d); geos.push(geo); const b = new THREE.Mesh(geo, m); b.position.set(px, py, pz); g.add(b); };
    const colourOf = (gid) => STAND_COLOURS[ITEMS[gid]?.armour?.mat] ?? 0xe0b030;
    const [helm, chest, legs, boots, shield] = [0, 1, 2, 3, 4].map((i) => gear[i]?.[0]);
    if (helm) { const m = mat(colourOf(helm)); box(0.36, 0.2, 0.36, m, 0, 1.78, 0); box(0.38, 0.06, 0.38, m, 0, 1.66, 0); }
    if (chest) {
      const m = mat(colourOf(chest));
      if (ITEMS[chest]?.armour?.mat === 'glider') { box(1.4, 0.04, 0.5, m, 0, 1.4, -0.25); box(0.04, 0.5, 0.04, m, 0, 1.15, -0.2); }
      else { box(0.56, 0.62, 0.3, m, 0, 1.08, 0); for (const sd of [-1, 1]) box(0.18, 0.5, 0.22, m, sd * 0.38, 1.12, 0); }
    }
    if (legs) { const m = mat(colourOf(legs)); for (const sd of [-1, 1]) box(0.22, 0.5, 0.26, m, sd * 0.13, 0.5, 0); box(0.5, 0.12, 0.28, m, 0, 0.74, 0); }
    if (boots) { const m = mat(colourOf(boots)); for (const sd of [-1, 1]) box(0.24, 0.16, 0.32, m, sd * 0.13, 0.16, 0.02); }
    if (shield) { const m = mat((ITEMS[shield]?.nameEn ?? ITEMS[shield]?.name)?.includes('Iron') ? 0xb8bcc2 : 0x9a6a3a); box(0.06, 0.5, 0.4, m, -0.5, 1.0, 0.15); }
    // (F7) clothes over the armour, as a person wears them (the shapes are a person's: see clothes.js), turned to
    // face the same way; a banner in the coat slot hangs behind as a cape
    const cl = new THREE.Group(), byColour = new Map();
    cl.rotation.y = Math.PI; g.add(cl);
    const at = { body: [0, 0, 0], head: [0, 1.55, 0], armL: [-0.36, 1.38, 0], armR: [0.36, 1.38, 0], legL: [-0.13, 0.76, 0], legR: [0.13, 0.76, 0] };
    for (let k = 0; k < 4; k++) {
      const e = gear[5 + k];
      if (!Array.isArray(e)) continue;
      if (k === 1 && e[0] === BANNER && typeof e[1] === 'string') {
        const cv = document.createElement('canvas'); cv.width = 20; cv.height = 40;
        drawBanner(cv.getContext('2d'), e[1], 20, 40, COLORS.map((c) => c.rgb));
        const tex = new THREE.CanvasTexture(cv); tex.magFilter = THREE.NearestFilter; tex.colorSpace = THREE.SRGBColorSpace;
        const m = new THREE.MeshBasicMaterial({ color: 0xffffff, map: tex, side: THREE.DoubleSide }); m.userData.base = new THREE.Color(0xffffff); mats.push(m);
        const geo = new THREE.PlaneGeometry(0.56, 1.12); geos.push(geo);
        const cape = new THREE.Mesh(geo, m); cape.position.set(0, 0.86, 0.19); cape.rotation.y = Math.PI; cl.add(cape);
        continue;
      }
      if (clothSlot(e[0]) !== k) continue;
      for (const [part, size, col, pos] of clothBoxes(e[0], clothColour(e[0], e[1], COLORS))) {
        let m = byColour.get(col);
        if (!m) { m = mat(col); byColour.set(col, m); }
        const geo = shadedBox(...size); geos.push(geo);
        const b = new THREE.Mesh(geo, m), o = at[part];
        b.position.set(o[0] + pos[0], o[1] + pos[1], o[2] + pos[2]);
        cl.add(b);
      }
    }
    const [fx, fz] = FACING_DIRS[BLOCKS[id].facing];
    g.position.set(x + 0.5, y, z + 0.5);
    g.rotation.y = Math.atan2(fx, fz);
    this.scene.add(g);
    return { mesh: g, item, id, mats, geos, top: true };
  }

  drop(k, p) {
    if (p.mats) { this.scene.remove(p.mesh); for (const m of p.mats) { m.map?.dispose(); m.dispose(); } for (const geo of p.geos) geo.dispose(); p.tex?.dispose(); p.disc?.material.dispose(); this.panels.delete(k); return; }
    this.scene.remove(p.mesh);
    if (!p.top) p.mesh.geometry.dispose(); // (sprites share one geometry)
    p.mesh.material.dispose();
    this.panels.delete(k);
  }

  clear() {
    for (const [k, p] of this.panels) this.drop(k, p);
    this.items.clear();
  }

  serialize() { return [...this.items]; }

  load(list) {
    this.clear();
    for (const [k, id] of list ?? []) if (typeof k === 'string' && ((Number.isInteger(id) && id > 0) || (typeof id === 'string' && (id[0] === 'A' || id[0] === 'M' || id[0] === 'H' || id[0] === 'B' || id[0] === 'W')))) this.items.set(k, id);
  }
}
