// Animals (ducks, buffalo, alpacas, yaks, newts) that wander the world, and the night creatures
// (gloomlings, mossbacks, thornspitters) that come out in the dark and, depending on difficulty, hunt you.
//
// Each animal is a small hierarchy of shaded boxes (legs and heads on pivots so they can move),
// with simple behaviour: stand, wander, graze, and run away when bumped. They follow the same
// physics as the player (gravity, block collisions, stepping up one block) and float in water.
// They aren't saved: they're spawned fresh around wherever you are.
import * as THREE from 'three';
import { CRYSTAL_SHARD, SERPENT_SCALE, PEARL } from './blocks.js';
import { GLOW_FUNGUS, WARDEN_HEART, COBALT_INGOT, DEEP_MOSS } from './blocks.js';
import { MISTCLOTH, LANTERN_POD, GLASS_JAR, STAR_MOTE, GLEAM_INGOT } from './blocks.js';
import { BELL_CLAPPER, BRONZE_BELL, STORM_CORE, WEATHER_CHARM } from './blocks.js';
import { AIR, WATER, LEAVES, isLeaves, LOG, GRASS, SAND, DIRT, WOOL, BUCKET, MILK_BUCKET, SLIME_BUCKET, FEATHER, COAL, COBBLE, ARROW, HIDE, SNOW_GRASS, SNOW, KING_CROWN, GOLD_INGOT, MOSSY_BRICKS, RAW_FISH, BAKED_FISH, WHEAT, SALMON, BAKED_SALMON, ICEFISH, BAKED_ICEFISH,
  SUN_SCARAB, FROST_HEART, EMBER_CORE, SUN_MASK, FROST_CIRCLET, EMBER_CROWN, SILVER_INGOT, OBSIDIAN, STRING, BLOCKS, LAVA, SEEDS, BERRIES, EGG, TRUFFLE, SADDLE, APPLE, CARROT, SUGAR, STONE, GRAVEL, GLOW_SHELL, SADDLEBAGS, HORSE_ARMOUR, RAW_PORK, RAW_CHICKEN } from './blocks.js';
import { SEA_LEVEL, H, HUSH_MIST } from './terrain.js';
import { MUD, CATTAIL, FLINT, TERRA_COL, DRY_GRASS, RED_SAND } from './blocks.js';
import { LEATHER, IRON_INGOT } from './blocks.js';
import { skyBrightness, lightBrightness } from './world.js';
import { THORN_SPEED, THORN_GRAVITY } from './arrows.js';

const GRAVITY = 28;
const ECHO_DELAY = 3, ECHO_KEEP = 10; // (R4) how far behind you an echo walks, and how long your trail is kept (seconds)
const MAX_MOBS = 26;
const SPAWN_MIN_DIST = 24;
const SHORN_SECONDS = 150; // how long an alpaca's coat takes to grow back
const FEATHER_SECONDS = 30; // a plucked duck has no feather to spare for a while
const SLIME_SECONDS = 30; // nor a newt more slime
const HIDE_SECONDS = 120; // a buffalo sheds a loose patch of its shaggy hide now and then

// face brightness for box faces (+x, -x, +y, -y, +z, -z), matching the world's block shading
const SHADE = [0.8, 0.8, 1.0, 0.5, 0.65, 0.65].map((v) => Math.pow(v, 2.2));
const rand = (a, b) => a + Math.random() * (b - a);
const childScale = (youth) => 1 - 0.42 * Math.min(1, youth / CHILD_TIME * 1.6); // (a child is a bit over half size)
const pick = (list) => list[Math.floor(Math.random() * list.length)];

// Builds a model from coloured boxes. All boxes of one animal share its material, whose colour
// is set every frame from the light where the animal stands.
class Builder {
  constructor(material, glowMaterial) {
    this.material = material;
    this.glowMaterial = glowMaterial; // for eyes that shine in the dark: never darkened by lighting
    this.geometries = [];
  }

  box(parent, [w, h, d], color, [x, y, z] = [0, 0, 0], glow = false) {
    const g = new THREE.BoxGeometry(w, h, d);
    const c = new THREE.Color(color);
    const col = new Float32Array(24 * 3);
    for (let i = 0; i < 24; i++) {
      const s = SHADE[i >> 2];
      col[i * 3] = c.r * s; col[i * 3 + 1] = c.g * s; col[i * 3 + 2] = c.b * s;
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const m = new THREE.Mesh(g, glow ? this.glowMaterial : this.material);
    m.position.set(x, y, z);
    parent.add(m);
    this.geometries.push(g);
    return m;
  }

  // (F1) Merge the boxes hanging from each joint that share a material into one mesh, so a creature is a handful
  // of draw calls rather than dozens. Joints (pivots) stay, so it moves as before. A box the model keeps a handle to
  // in its parts (a saddle, a coat, a collar: things shown, hidden or recoloured later) is left as it is.
  merge(root, parts) {
    const keep = new Set();
    const walk = (v, depth) => {
      if (!v || typeof v !== 'object' || depth > 4) return;
      if (v.isObject3D) { keep.add(v); return; }
      for (const x of Array.isArray(v) ? v : Object.values(v)) walk(x, depth + 1);
    };
    walk(parts, 0);
    const nodes = [];
    root.traverse((o) => { if (!o.isMesh) nodes.push(o); });
    for (const node of nodes) {
      const byMat = new Map();
      for (const m of node.children) {
        if (!m.isMesh || keep.has(m) || m.children.length || !this.geometries.includes(m.geometry) || !m.visible) continue;
        (byMat.get(m.material) ?? byMat.set(m.material, []).get(m.material)).push(m);
      }
      for (const [material, list] of byMat) {
        if (list.length < 2) continue;
        const g = mergeBoxes(list);
        for (const m of list) { node.remove(m); m.geometry.dispose(); this.geometries.splice(this.geometries.indexOf(m.geometry), 1); }
        this.geometries.push(g);
        node.add(new THREE.Mesh(g, material));
      }
    }
  }

  pivot(parent, [x, y, z]) {
    const p = new THREE.Group();
    p.position.set(x, y, z);
    parent.add(p);
    return p;
  }
}

// (F1) One geometry from several boxes, each placed where its mesh sat (position, uv, normal and colour kept).
const MERGE_ATTRS = [['position', 3], ['normal', 3], ['uv', 2], ['color', 3]];
function mergeBoxes(list) {
  let nv = 0, ni = 0;
  for (const m of list) { nv += m.geometry.attributes.position.count; ni += m.geometry.index.count; }
  const arrays = MERGE_ATTRS.map(([, n]) => new Float32Array(nv * n)), index = new Uint16Array(ni);
  const v3 = new THREE.Vector3(), nm = new THREE.Matrix3();
  let v = 0, i = 0;
  for (const m of list) {
    m.updateMatrix();
    nm.getNormalMatrix(m.matrix);
    const a = m.geometry.attributes, count = a.position.count;
    for (let k = 0; k < count; k++) {
      v3.fromBufferAttribute(a.position, k).applyMatrix4(m.matrix); arrays[0].set([v3.x, v3.y, v3.z], (v + k) * 3);
      v3.fromBufferAttribute(a.normal, k).applyMatrix3(nm).normalize(); arrays[1].set([v3.x, v3.y, v3.z], (v + k) * 3);
    }
    arrays[2].set(a.uv.array, v * 2);
    arrays[3].set(a.color.array, v * 3);
    const src = m.geometry.index.array;
    for (let k = 0; k < src.length; k++) index[i + k] = src[k] + v;
    v += count; i += src.length;
  }
  const g = new THREE.BufferGeometry();
  MERGE_ATTRS.forEach(([name, n], k) => g.setAttribute(name, new THREE.BufferAttribute(arrays[k], n)));
  g.setIndex(new THREE.BufferAttribute(index, 1));
  return g;
}

const shade = (c) => { const k = 0.85; return (((c >> 16) & 255) * k) << 16 | (((c >> 8) & 255) * k) << 8 | ((c & 255) * k); };
const VILLAGER_LOOKS = {
  farmer: { robe: 0x7a6a3a, apron: 0x9a7a4a, legs: 0x4a3a2a, hat: 'straw' },
  smith: { robe: 0x5a5a62, apron: 0x2a2a2e, legs: 0x3a3a40, hat: 'cap' },
  fisher: { robe: 0x3a6a8a, apron: 0xc8b88a, legs: 0x2a3a4a, hat: 'cap' },
  cleric: { robe: 0x7a3a8a, apron: 0xd8c050, legs: 0x5a2a6a, hat: 'hood' },
  // (v50) the new villages' trades, their guards and their children
  blacksmith: { robe: 0x4a3a30, apron: 0x2a2420, legs: 0x302a28, hat: 'cap' },
  railsmith: { robe: 0x5a4a3a, apron: 0x8a5a2a, legs: 0x3a3028, hat: 'cap' },
  mechanic: { robe: 0x3a5068, apron: 0x3a5068, legs: 0x2a3a4c, hat: 'goggles' },
  cook: { robe: 0xe4e0d4, apron: 0xf4f0e8, legs: 0x5a4a3a, hat: 'chef' },
  innkeeper: { robe: 0x6a2a2e, apron: 0xece4d4, legs: 0x3a2a22 }, // (v50 polish: behind the tavern's bar)
  harbourmaster: { robe: 0x24345a, apron: 0xe8e4da, legs: 0x2a2a36, hat: 'cap' }, // (next Ca: a navy coat, on a harbour isle)
  guard: { robe: 0x8a8a92, apron: 0x9a2a2a, legs: 0x3a3a40, hat: 'helm' },
  child: { robe: 0x6a8a4a, apron: 0x6a8a4a, legs: 0x4a3a2a },
  sellsword: { robe: 0x4a5a3a, apron: 0x6a4a2a, legs: 0x3a3028, hat: 'hood' }, // (gaps B) a companion for hire: a travelling cloak
};
const CHILD_CLOTHES = [0x6a8a4a, 0x8a4a4a, 0x4a6a9a, 0xb08a3a, 0x7a5a8a];
const HAIR = [0x4a3a2a, 0x2a2018, 0x8a5a2a, 0xc8a860, 0x6a3a1a, 0x9a9a9a];

// A hulking golem with a sunken head, huge fists and glowing eyes (mossbacks, and the Ember Lord).
function golem(b, root, { stone, dark, moss, eye }) {
  const parts = { legs: [], arms: [] };
  const torso = parts.torso = b.pivot(root, [0, 1.0, 0]);
  b.box(torso, [1.15, 0.95, 0.8], stone, [0, 0.45, 0]);
  b.box(torso, [1.2, 0.22, 0.85], moss, [0, 0.98, -0.02]); // mossy shoulders
  b.box(torso, [0.5, 0.2, 0.06], moss, [0.25, 0.62, 0.41]);
  const head = parts.head = b.pivot(torso, [0, 0.95, 0.28]);
  b.box(head, [0.48, 0.4, 0.42], dark, [0, 0.1, 0.1]);
  b.box(head, [0.52, 0.1, 0.12], moss, [0, 0.3, 0.27]); // mossy brow
  for (const s of [-1, 1]) {
    b.box(head, [0.1, 0.06, 0.03], eye, [s * 0.12, 0.17, 0.32], true);
    const arm = b.pivot(torso, [s * 0.74, 0.85, 0]);
    b.box(arm, [0.36, 1.1, 0.4], stone, [0, -0.5, 0.05]);
    b.box(arm, [0.38, 0.12, 0.42], moss, [0, 0.02, 0.05]);
    b.box(arm, [0.44, 0.34, 0.46], dark, [0, -1.1, 0.08]); // fist
    parts.arms.push(arm);
    const leg = b.pivot(root, [s * 0.3, 1.0, 0]);
    b.box(leg, [0.42, 1.0, 0.46], dark, [0, -0.5, 0]);
    parts.legs.push(leg);
  }
  return parts;
}

// ---------- species ----------
// Models face +z with their feet at y = 0. Sizes are in blocks.
// w/h: collision box; sink: how deep they float in water; stride: leg swing speed.

const SPECIES = {
  duck: {
    w: 0.5, h: 0.65, speed: 1.2, fleeSpeed: 3.2, sink: 0.18, stride: 9, legSwing: 0.7,
    group: [2, 4], cap: 8, avoidWater: false, grazes: false,
    build(b, root) {
      const drake = Math.random() < 0.5;
      const body = drake ? 0x9c958a : 0x8c6b47;
      const parts = { legs: [] };
      const torso = parts.torso = b.pivot(root, [0, 0, 0]);
      b.box(torso, [0.42, 0.3, 0.6], body, [0, 0.3, 0]);
      b.box(torso, [0.4, 0.24, 0.18], drake ? 0x6e3b22 : body, [0, 0.3, 0.26]); // chest
      b.box(torso, [0.28, 0.12, 0.16], drake ? 0x2b2b2b : 0x6e5236, [0, 0.4, -0.34]); // tail
      for (const s of [-1, 1]) {
        b.box(torso, [0.06, 0.2, 0.44], drake ? 0x7c7368 : 0x7a5b3b, [s * 0.22, 0.33, -0.04]); // wing
        b.box(torso, [0.065, 0.06, 0.12], 0x2b55c8, [s * 0.225, 0.3, -0.06]); // blue wing patch
      }
      const head = parts.head = b.pivot(torso, [0, 0.42, 0.24]);
      if (drake) b.box(head, [0.2, 0.05, 0.2], 0xffffff, [0, 0, 0]); // white collar
      b.box(head, [0.22, 0.24, 0.26], drake ? 0x1d6b3c : 0x7f6040, [0, 0.13, 0.02]);
      b.box(head, [0.14, 0.06, 0.16], drake ? 0xe3b52a : 0xc98a2e, [0, 0.08, 0.21]); // bill
      for (const s of [-1, 1]) b.box(head, [0.03, 0.04, 0.04], 0x111111, [s * 0.112, 0.17, 0.08]);
      for (const s of [-1, 1]) {
        const leg = b.pivot(root, [s * 0.1, 0.15, 0.02]);
        b.box(leg, [0.05, 0.14, 0.05], 0xee8a1c, [0, -0.07, 0]);
        b.box(leg, [0.12, 0.02, 0.14], 0xee8a1c, [0, -0.14, 0.04]); // webbed foot
        parts.legs.push(leg);
      }
      return parts;
    },
  },

  buffalo: {
    w: 1.25, h: 1.85, speed: 1.1, fleeSpeed: 4.5, sink: 1.15, stride: 5, legSwing: 0.45,
    group: [2, 4], cap: 6, avoidWater: true, grazes: true, rideable: true, saddles: true, seat: 1.45,
    coats: [0x4b3323, 0x4b3323, 0x6a4a2e, 0x2a2420, 0xd0c6b4],
    build(b, root, opts = {}) {
      const fur = opts.coat ?? pick(this.coats), mane = new THREE.Color(fur).multiplyScalar(0.78).getHex(), dark = new THREE.Color(fur).multiplyScalar(0.5).getHex(), horn = 0xd8cdb5;
      const parts = { legs: [], coat: fur };
      parts.saddle = b.box(root, [1.0, 0.14, 0.7], 0x7a3a1a, [0, 1.55, -0.1]);
      parts.saddle.visible = false;
      parts.tame = (on) => { parts.saddle.visible = on; };
      b.box(root, [1.0, 0.85, 1.1], fur, [0, 1.05, -0.4]); // hindquarters
      b.box(root, [1.2, 1.1, 0.95], mane, [0, 1.15, 0.42]); // shaggy shoulders
      b.box(root, [0.9, 0.3, 0.7], mane, [0, 1.82, 0.32]); // hump
      const head = parts.head = b.pivot(root, [0, 1.2, 0.9]);
      b.box(head, [0.66, 0.66, 0.55], dark, [0, -0.18, 0.22]);
      b.box(head, [0.62, 0.2, 0.5], mane, [0, 0.2, 0.18]); // shaggy crown
      b.box(head, [0.46, 0.28, 0.14], 0x1a110a, [0, -0.32, 0.54]); // muzzle
      b.box(head, [0.36, 0.35, 0.3], dark, [0, -0.62, 0.2]); // beard
      for (const s of [-1, 1]) {
        b.box(head, [0.28, 0.12, 0.12], horn, [s * 0.44, 0.04, 0.2]);
        b.box(head, [0.1, 0.2, 0.1], horn, [s * 0.55, 0.18, 0.2]); // upturned horn tip
        b.box(head, [0.04, 0.06, 0.04], 0x0a0a0a, [s * 0.33, -0.08, 0.42]);
      }
      for (const [x, z] of [[-0.33, 0.55], [0.33, 0.55], [-0.33, -0.7], [0.33, -0.7]]) {
        const leg = b.pivot(root, [x, 0.65, z]);
        b.box(leg, [0.28, 0.6, 0.28], 0x2f1e12, [0, -0.3, 0]);
        b.box(leg, [0.3, 0.08, 0.3], 0x151515, [0, -0.6, 0]); // hoof
        parts.legs.push(leg);
      }
      const tail = parts.tail = b.pivot(root, [0, 1.35, -0.95]);
      b.box(tail, [0.1, 0.45, 0.1], dark, [0, -0.22, 0]);
      b.box(tail, [0.16, 0.14, 0.16], mane, [0, -0.48, 0]);
      return parts;
    },
  },

  // v27: wild horses roam the grassland. Win one over with apples, carrots or sugar, saddle it, and ride:
  // each horse has its own speed and jump, and foals take after their parents.
  horse: {
    w: 0.9, h: 1.75, speed: 1.3, fleeSpeed: 6.5, sink: 1.2, stride: 4.2, legSwing: 0.55,
    group: [2, 4], cap: 6, avoidWater: true, grazes: true, rideable: true, saddles: true, seat: 1.32, horse: true,
    coats: [0x7a4a2a, 0x7a4a2a, 0x9a5a2e, 0x2a2420, 0xe6dfd2, 0x8c8c8e, 0xc8a46a],
    build(b, root, opts = {}) {
      const coat = opts.coat ?? pick(this.coats), c = new THREE.Color(coat);
      const light = c.r + c.g + c.b > 2.2;
      const mane = light ? 0xb8b2a8 : c.clone().multiplyScalar(0.35).getHex(), dark = c.clone().multiplyScalar(0.7).getHex();
      const parts = { legs: [], coat };
      b.box(root, [0.72, 0.68, 1.45], coat, [0, 1.12, 0]); // body
      parts.saddle = b.box(root, [0.78, 0.12, 0.62], 0x5a2e14, [0, 1.5, -0.05]);
      const flap = b.box(root, [0.82, 0.3, 0.3], 0x5a2e14, [0, 1.35, -0.05]);
      parts.saddle.visible = false; flap.visible = false;
      b.box(root, [0.38, 0.75, 0.42], coat, [0, 1.62, 0.68]); // neck
      b.box(root, [0.12, 0.7, 0.36], mane, [0, 1.7, 0.56]); // mane
      const head = parts.head = b.pivot(root, [0, 1.95, 0.8]);
      b.box(head, [0.34, 0.36, 0.7], coat, [0, -0.02, 0.22]);
      b.box(head, [0.3, 0.26, 0.24], dark, [0, -0.08, 0.56]); // muzzle
      for (const sx of [-1, 1]) {
        b.box(head, [0.08, 0.16, 0.06], coat, [sx * 0.11, 0.24, 0.02]); // ears
        b.box(head, [0.04, 0.06, 0.06], 0x0a0a0a, [sx * 0.175, 0.06, 0.3]); // eyes
      }
      const bridle = b.box(head, [0.36, 0.06, 0.06], 0x3a2010, [0, -0.04, 0.48]);
      bridle.visible = false;
      for (const [x, z] of [[-0.24, 0.55], [0.24, 0.55], [-0.24, -0.55], [0.24, -0.55]]) {
        const leg = b.pivot(root, [x, 0.85, z]);
        b.box(leg, [0.18, 0.82, 0.2], coat, [0, -0.41, 0]);
        b.box(leg, [0.2, 0.12, 0.22], 0x2a2018, [0, -0.8, 0]); // hoof
        parts.legs.push(leg);
      }
      const tail = parts.tail = b.pivot(root, [0, 1.38, -0.72]);
      b.box(tail, [0.14, 0.7, 0.14], mane, [0, -0.32, -0.08]);
      parts.tame = (on) => { parts.saddle.visible = on; flap.visible = on; bridle.visible = on; };
      // v28: saddlebags hung either side behind the saddle, and armour: a steel chanfron and a mail blanket
      const bags = [-1, 1].map((sx) => b.box(root, [0.16, 0.34, 0.42], 0x6a3a1c, [sx * 0.44, 1.22, -0.48]));
      const plate = b.box(head, [0.38, 0.3, 0.5], 0xa8acb4, [0, 0.06, 0.28]);
      const mail = b.box(root, [0.76, 0.42, 0.9], 0x8c9098, [0, 1.3, 0.28]);
      parts.gear = (hasBags, armoured) => { for (const g of bags) g.visible = !!hasBags; plate.visible = mail.visible = !!armoured; };
      parts.gear(false, false);
      return parts;
    },
  },

  alpaca: {
    w: 0.8, h: 2.15, speed: 1.3, fleeSpeed: 4.2, sink: 1.35, stride: 6.5, legSwing: 0.5,
    group: [2, 3], cap: 6, avoidWater: true, grazes: true, wool: true,
    coats: [0xf1ece1, 0xf1ece1, 0xdcc09a, 0x8e5d3d, 0xa29c94, 0x3d3530],
    build(b, root, opts = {}) {
      const coat = opts.coat ?? pick(this.coats);
      const legColor = new THREE.Color(coat).multiplyScalar(0.85).getHex();
      const parts = { legs: [], fleece: [], tufts: [], coat };
      parts.fleece.push(b.box(root, [0.72, 0.66, 1.05], coat, [0, 1.0, 0])); // body
      parts.fleece.push(b.box(root, [0.3, 0.8, 0.3], coat, [0, 1.55, 0.42])); // neck
      const head = parts.head = b.pivot(root, [0, 1.92, 0.46]);
      b.box(head, [0.32, 0.3, 0.4], coat, [0, 0.04, 0.08]);
      parts.tufts.push(b.box(head, [0.36, 0.16, 0.3], coat, [0, 0.22, 0.02])); // fluffy topknot
      b.box(head, [0.2, 0.16, 0.16], 0x5e4c3e, [0, -0.04, 0.32]); // muzzle
      for (const s of [-1, 1]) {
        b.box(head, [0.07, 0.2, 0.06], coat, [s * 0.12, 0.33, -0.04]); // ears
        b.box(head, [0.04, 0.05, 0.04], 0x0a0a0a, [s * 0.163, 0.08, 0.18]);
      }
      for (const [x, z] of [[-0.2, 0.36], [0.2, 0.36], [-0.2, -0.36], [0.2, -0.36]]) {
        const leg = b.pivot(root, [x, 0.72, z]);
        parts.tufts.push(b.box(leg, [0.22, 0.26, 0.22], coat, [0, -0.08, 0])); // woolly thigh
        b.box(leg, [0.14, 0.66, 0.14], legColor, [0, -0.36, 0]);
        b.box(leg, [0.16, 0.06, 0.2], 0x352a22, [0, -0.69, 0.02]);
        parts.legs.push(leg);
      }
      const tail = parts.tail = b.pivot(root, [0, 1.12, -0.55]);
      b.box(tail, [0.18, 0.24, 0.14], coat, [0, -0.1, -0.02]);
      // a sheared alpaca is visibly slimmer until its coat grows back
      parts.shear = (shorn) => {
        parts.fleece[0].scale.set(shorn ? 0.78 : 1, shorn ? 0.82 : 1, shorn ? 0.9 : 1);
        parts.fleece[1].scale.set(shorn ? 0.72 : 1, 1, shorn ? 0.72 : 1);
        for (const t of parts.tufts) t.visible = !shorn;
      };
      return parts;
    },
  },

  yak: {
    w: 1.1, h: 1.75, speed: 1.0, fleeSpeed: 4.0, sink: 1.05, stride: 5.5, legSwing: 0.4,
    group: [2, 3], cap: 5, avoidWater: true, grazes: true, milk: true,
    coats: [0x2e2722, 0x2e2722, 0x4a3628, 0xe6e0d4],
    build(b, root, opts = {}) {
      const coat = opts.coat ?? pick(this.coats);
      const shag = new THREE.Color(coat).multiplyScalar(0.78).getHex();
      const white = coat === 0xe6e0d4;
      const horn = 0xe9e2cf;
      const parts = { legs: [], coat };
      b.box(root, [1.0, 0.8, 1.5], coat, [0, 1.05, 0]); // body
      b.box(root, [1.12, 0.42, 1.58], shag, [0, 0.62, 0]); // long hair hanging down like a skirt
      b.box(root, [0.9, 0.35, 0.6], coat, [0, 1.58, 0.35]); // shoulder hump
      const head = parts.head = b.pivot(root, [0, 1.15, 0.8]);
      b.box(head, [0.55, 0.5, 0.55], coat, [0, -0.1, 0.25]);
      b.box(head, [0.5, 0.18, 0.3], shag, [0, 0.2, 0.2]); // shaggy forelock
      b.box(head, [0.4, 0.25, 0.15], white ? 0x8a7a6a : 0x1f1a17, [0, -0.22, 0.56]); // muzzle
      for (const s of [-1, 1]) {
        // horns sweep out, up, then back
        b.box(head, [0.3, 0.1, 0.1], horn, [s * 0.38, 0.12, 0.25]);
        b.box(head, [0.1, 0.25, 0.1], horn, [s * 0.52, 0.28, 0.25]);
        b.box(head, [0.1, 0.1, 0.16], horn, [s * 0.52, 0.42, 0.17]);
        b.box(head, [0.04, 0.05, 0.04], 0x0a0a0a, [s * 0.28, -0.02, 0.48]);
      }
      for (const [x, z] of [[-0.32, 0.5], [0.32, 0.5], [-0.32, -0.5], [0.32, -0.5]]) {
        const leg = b.pivot(root, [x, 0.65, z]);
        b.box(leg, [0.24, 0.6, 0.24], shag, [0, -0.3, 0]);
        b.box(leg, [0.26, 0.07, 0.26], 0x161210, [0, -0.6, 0]);
        parts.legs.push(leg);
      }
      const tail = parts.tail = b.pivot(root, [0, 1.3, -0.76]);
      b.box(tail, [0.22, 0.5, 0.18], shag, [0, -0.25, -0.04]); // bushy tail
      return parts;
    },
  },

  // ---------- night creatures ----------
  // hostile: hp, damage (before the difficulty multiplier), reach and attackEvery for melee,
  // or ranged { min, max, every } for keeping a distance and spitting; weight: how often it spawns.

  gloomling: {
    w: 0.6, h: 1.1, speed: 1.2, chaseSpeed: 3.4, fleeSpeed: 3.4, sink: 0.7, stride: 12, legSwing: 0.8,
    avoidWater: true, hostile: true, shadow: true, hp: 10, damage: 3, reach: 1.4, attackEvery: 0.8, weight: 50,
    cause: 'A gloomling got you.',
    drops: () => (Math.random() < 0.5 ? [[COAL, 1]] : []),
    build(b, root) {
      // a small hunched shadow imp with long arms, pointed ears and glowing green eyes
      const skin = 0x2b2342, dark = 0x1a1528, eye = 0xb8ff6a;
      const parts = { legs: [], arms: [] };
      const torso = parts.torso = b.pivot(root, [0, 0.45, 0]);
      b.box(torso, [0.42, 0.42, 0.3], skin, [0, 0.12, -0.02]);
      const head = parts.head = b.pivot(torso, [0, 0.36, 0.08]);
      b.box(head, [0.46, 0.38, 0.4], skin, [0, 0.12, 0.06]);
      b.box(head, [0.22, 0.03, 0.02], 0x0b0910, [0, 0.01, 0.265]); // mouth
      for (const s of [-1, 1]) {
        b.box(head, [0.08, 0.26, 0.06], dark, [s * 0.2, 0.36, 0]); // pointed ears
        b.box(head, [0.1, 0.07, 0.03], eye, [s * 0.11, 0.15, 0.27], true);
        const arm = b.pivot(torso, [s * 0.26, 0.28, 0.02]);
        b.box(arm, [0.09, 0.5, 0.09], skin, [0, -0.25, 0.04]);
        b.box(arm, [0.12, 0.06, 0.12], dark, [0, -0.52, 0.06]); // claws
        parts.arms.push(arm);
        const leg = b.pivot(root, [s * 0.11, 0.42, 0]);
        b.box(leg, [0.12, 0.42, 0.12], dark, [0, -0.21, 0]);
        parts.legs.push(leg);
      }
      return parts;
    },
  },

  mossback: {
    w: 1.25, h: 2.2, speed: 0.8, chaseSpeed: 1.9, fleeSpeed: 1.9, sink: 1.4, stride: 4, legSwing: 0.45,
    avoidWater: true, hostile: true, hp: 30, damage: 7, reach: 1.9, attackEvery: 1.6, weight: 25, heavy: true,
    cause: 'A mossback flattened you.',
    drops: () => [[COBBLE, Math.random() < 0.5 ? 3 : 2]],
    build(b, root) { return golem(b, root, { stone: 0x6f6f69, dark: 0x55554f, moss: 0x4c7a2e, eye: 0xffb02e }); },
  },

  thornspitter: {
    w: 0.8, h: 1.4, speed: 0.9, chaseSpeed: 2.0, fleeSpeed: 2.0, sink: 0.9, stride: 10, legSwing: 0.6,
    avoidWater: true, hostile: true, hp: 12, damage: 4, ranged: { min: 5, max: 11, every: 2.4 }, weight: 25,
    cause: 'A thornspitter shot you full of thorns.',
    drops: () => [[ARROW, Math.random() < 0.5 ? 2 : 1]], // its thorns make good arrows
    build(b, root) {
      // a scuttling plant on four roots, with a bulbous pod head, a spitting mouth and red eyes
      const stem = 0x3b6a2a, pod = 0x6e9a32, dark = 0x24401a, eye = 0xff4a3a, thorn = 0xd9d2a8;
      const parts = { legs: [] };
      for (const [x, z] of [[-0.28, 0.28], [0.28, 0.28], [-0.28, -0.28], [0.28, -0.28]]) {
        const leg = b.pivot(root, [x, 0.4, z]);
        b.box(leg, [0.12, 0.42, 0.12], dark, [0, -0.2, 0]);
        parts.legs.push(leg);
      }
      b.box(root, [0.32, 0.55, 0.32], stem, [0, 0.62, 0]);
      for (const s of [-1, 1]) b.box(root, [0.42, 0.04, 0.18], stem, [s * 0.3, 0.6, 0]); // leaves
      const head = parts.head = b.pivot(root, [0, 0.9, 0]);
      b.box(head, [0.62, 0.5, 0.62], pod, [0, 0.2, 0]);
      b.box(head, [0.3, 0.22, 0.06], dark, [0, 0.16, 0.31]); // mouth
      for (const s of [-1, 1]) {
        b.box(head, [0.1, 0.07, 0.03], eye, [s * 0.18, 0.37, 0.31], true);
        b.box(head, [0.18, 0.06, 0.06], thorn, [s * 0.38, 0.22, 0]);
        b.box(head, [0.06, 0.06, 0.18], thorn, [0, 0.22 + s * 0.12, -0.38]);
      }
      b.box(head, [0.06, 0.18, 0.06], thorn, [0.1, 0.52, 0.05]);
      b.box(head, [0.06, 0.16, 0.06], thorn, [-0.12, 0.5, -0.08]);
      return parts;
    },
  },

  // the guardian of a dungeon shrine: a towering mossback wearing a crown of gold
  mossking: {
    w: 1.8, h: 3.2, speed: 0.7, chaseSpeed: 2.3, fleeSpeed: 2.3, sink: 2, stride: 3.2, legSwing: 0.45,
    avoidWater: true, hostile: true, boss: true, noBurn: true, hp: 140, damage: 9, reach: 2.7, attackEvery: 1.7, weight: 0, heavy: true,
    name: 'The Mossback King', cause: 'The Mossback King crushed you.',
    drops: () => [[KING_CROWN, 1], [GOLD_INGOT, 3 + Math.floor(Math.random() * 3)], [MOSSY_BRICKS, 4]],
    build(b, root) {
      const parts = SPECIES.mossback.build(b, root);
      root.scale.setScalar(1.45);
      const crown = b.pivot(parts.head, [0, 0.36, 0.1]);
      b.box(crown, [0.56, 0.12, 0.5], 0xf0c838, [0, 0, 0]);
      for (const [x, z] of [[-0.22, 0.2], [0, 0.2], [0.22, 0.2], [-0.22, -0.2], [0.22, -0.2]]) b.box(crown, [0.1, 0.16, 0.08], 0xf8d850, [x, 0.13, z]);
      b.box(crown, [0.08, 0.08, 0.04], 0xd02828, [0, 0.03, 0.26], true);
      return parts;
    },
  },

  // cave spiders: quick, low and nasty; their bite poisons you. They only live underground.
  spider: {
    w: 0.9, h: 0.5, speed: 1.4, chaseSpeed: 4.2, fleeSpeed: 4.2, sink: 0.4, stride: 16, legSwing: 0.5,
    avoidWater: true, hostile: true, caveOnly: true, hp: 8, damage: 2, reach: 1.3, attackEvery: 1, weight: 30, poisons: 6,
    cause: 'A cave spider\'s bite was too much for you.',
    drops: () => (Math.random() < 0.5 ? [[STRING, 1]] : []),
    build(b, root) {
      const body = 0x2a2420, dark = 0x16120e, eye = 0xff3030;
      const parts = { legs: [] };
      b.box(root, [0.5, 0.3, 0.55], body, [0, 0.3, -0.2]); // abdomen
      const head = parts.head = b.pivot(root, [0, 0.28, 0.15]);
      b.box(head, [0.34, 0.24, 0.3], dark, [0, 0, 0.1]);
      for (const sx of [-1, 1]) for (const k of [0, 1]) b.box(head, [0.05, 0.05, 0.02], eye, [sx * (0.05 + k * 0.08), 0.06 - k * 0.04, 0.26], true);
      for (const z of [0.2, 0.08, -0.04, -0.16]) for (const sx of [-1, 1]) {
        const leg = b.pivot(root, [sx * 0.18, 0.3, z]);
        b.box(leg, [0.5, 0.05, 0.05], dark, [sx * 0.25, -0.05, 0]);
        b.box(leg, [0.05, 0.3, 0.05], dark, [sx * 0.48, -0.18, 0]);
        parts.legs.push(leg);
      }
      return parts;
    },
  },

  // ---------- (gaps A) creatures of the new lands ----------
  // land: the only land it comes out in. A bog lurker wades out of the swamps at night; its muddy blows slow you.
  boglurker: {
    w: 0.95, h: 1.3, speed: 0.7, chaseSpeed: 2.6, fleeSpeed: 2.6, sink: 0.9, stride: 7, legSwing: 0.5,
    hostile: true, land: 'swamp', name: 'Bog Lurker', hp: 18, damage: 4, reach: 1.6, attackEvery: 1.3, weight: 70, mires: 3,
    cause: 'A bog lurker dragged you under.',
    drops: () => [[MUD, 1 + (Math.random() < 0.5 ? 1 : 0)], ...(Math.random() < 0.3 ? [[CATTAIL, 2]] : [])],
    build(b, root) {
      // a squat, broad thing of dripping mud, with a wide mouth, reeds growing from its back and yellow eyes
      const mud = 0x6a5636, dark = 0x40321e, reed = 0x6b7a34, eye = 0xf2d04a;
      const parts = { legs: [], arms: [] };
      const torso = parts.torso = b.pivot(root, [0, 0.35, 0]);
      b.box(torso, [0.86, 0.6, 0.7], mud, [0, 0.25, -0.05]);
      b.box(torso, [0.7, 0.12, 0.6], dark, [0, 0.58, -0.05]);
      for (const [x, z, hh] of [[-0.2, -0.2, 0.36], [0.05, -0.28, 0.44], [0.24, -0.12, 0.3]]) b.box(torso, [0.04, hh, 0.04], reed, [x, 0.64 + hh / 2, z]);
      const head = parts.head = b.pivot(torso, [0, 0.42, 0.3]);
      b.box(head, [0.72, 0.34, 0.36], mud, [0, 0.05, 0.12]);
      b.box(head, [0.56, 0.05, 0.02], 0x140e08, [0, -0.04, 0.31]); // mouth
      for (const sx of [-1, 1]) {
        b.box(head, [0.14, 0.12, 0.12], dark, [sx * 0.24, 0.24, 0.16]);
        b.box(head, [0.08, 0.06, 0.03], eye, [sx * 0.24, 0.25, 0.23], true);
        const arm = b.pivot(torso, [sx * 0.48, 0.38, 0.05]);
        b.box(arm, [0.16, 0.5, 0.16], mud, [0, -0.22, 0.04]);
        b.box(arm, [0.2, 0.08, 0.22], dark, [0, -0.5, 0.07]);
        parts.arms.push(arm);
        const leg = b.pivot(root, [sx * 0.24, 0.36, 0]);
        b.box(leg, [0.22, 0.36, 0.24], dark, [0, -0.18, 0.02]);
        parts.legs.push(leg);
      }
      return parts;
    },
  },
  // Cinder moths flutter out on any night, anywhere, and torch light doesn't keep them away: it draws them, and
  // they come for you from far off if you stand in it. Weak, but quick to find you.
  moth: {
    w: 0.6, h: 0.5, speed: 1.6, chaseSpeed: 3.6, fleeSpeed: 3.6, sink: 0.3, stride: 26, legSwing: 0.9,
    hostile: true, flies: true, toLight: true, name: 'Cinder Moth', hp: 4, damage: 1, reach: 1.3, attackEvery: 1.1, weight: 0, cap: 3,
    cause: 'A swarm of cinder moths wore you down.',
    drops: () => (Math.random() < 0.5 ? [[STRING, 1]] : []),
    build(b, root) {
      // a furry grey-brown body with glowing ember-orange spots on broad wings, and feathery feelers
      const fur = 0x5a4c40, wing = 0x7a6a58, ember = 0xff8a2a, eye = 0x1a1410;
      const parts = { legs: [], wings: [] };
      b.box(root, [0.14, 0.14, 0.44], fur, [0, 0.25, 0]);
      const head = parts.head = b.pivot(root, [0, 0.27, 0.22]);
      b.box(head, [0.14, 0.12, 0.1], fur, [0, 0, 0.04]);
      for (const sx of [-1, 1]) {
        b.box(head, [0.04, 0.04, 0.02], eye, [sx * 0.05, 0.02, 0.1]);
        b.box(head, [0.02, 0.02, 0.2], wing, [sx * 0.05, 0.08, 0.16]); // feelers
        const w = b.pivot(root, [sx * 0.07, 0.3, 0.02]);
        b.box(w, [0.36, 0.02, 0.34], wing, [sx * 0.19, 0, 0]);
        b.box(w, [0.1, 0.03, 0.1], ember, [sx * 0.22, 0, 0.04], true);
        parts.wings.push(w);
      }
      return parts;
    },
  },
  // In the red canyons, a scuttler sits curled up as a boulder (by day as well as night) until you come close.
  scuttler: {
    w: 0.95, h: 0.8, speed: 0, chaseSpeed: 3.9, fleeSpeed: 3.9, sink: 0.6, stride: 18, legSwing: 0.55,
    hostile: true, land: 'canyon', noBurn: true, lurks: 5, hp: 16, damage: 4, reach: 1.4, attackEvery: 1, weight: 60,
    avoidWater: true, cause: 'A scuttler sprang out of the rocks at you.',
    drops: () => [[TERRA_COL + 3, 1 + (Math.random() < 0.5 ? 1 : 0)], ...(Math.random() < 0.3 ? [[FLINT, 1]] : [])],
    build(b, root) {
      // a shell of banded rock, on six spiny legs that fold away underneath it
      const rock = 0xa85a36, band = 0xc9884e, dark = 0x5e3420, eye = 0xfff0a0;
      const parts = { legs: [] };
      const shell = parts.shell = b.pivot(root, [0, 0.3, 0]);
      b.box(shell, [0.9, 0.42, 0.86], rock, [0, 0.2, 0]);
      b.box(shell, [0.94, 0.1, 0.9], band, [0, 0.12, 0]);
      b.box(shell, [0.6, 0.16, 0.56], rock, [0, 0.48, -0.04]);
      const head = parts.head = b.pivot(shell, [0, 0.16, 0.44]);
      b.box(head, [0.36, 0.16, 0.1], dark, [0, 0, 0.02]);
      for (const sx of [-1, 1]) b.box(head, [0.06, 0.05, 0.03], eye, [sx * 0.1, 0.03, 0.08], true);
      for (const z of [0.25, 0, -0.25]) for (const sx of [-1, 1]) {
        const leg = b.pivot(root, [sx * 0.4, 0.34, z]);
        b.box(leg, [0.36, 0.06, 0.06], dark, [sx * 0.16, 0, 0]);
        b.box(leg, [0.06, 0.32, 0.06], dark, [sx * 0.33, -0.15, 0]);
        parts.legs.push(leg);
      }
      return parts;
    },
  },

  // ---------- (E5) creatures that fight in other ways ----------
  // A hornback lowers its head, paws the ground and charges in a straight line: step aside (or dodge) and it runs
  // on past, and if it runs into a wall it stands dazed for a moment, open to a hit.
  hornback: {
    w: 1.1, h: 1.3, speed: 0.9, chaseSpeed: 2.5, fleeSpeed: 2.5, sink: 1, stride: 8, legSwing: 0.6,
    avoidWater: true, hostile: true, openGround: true, hp: 26, damage: 5, reach: 1.7, attackEvery: 1.3, weight: 18, heavy: true,
    charges: { min: 4, max: 13, wind: 0.9, speed: 10.5, every: 4, dmg: 1.6 },
    name: 'Hornback', cause: 'A hornback ran you down.',
    drops: () => [[LEATHER, 1 + (Math.random() < 0.5 ? 1 : 0)]],
    build(b, root) {
      // a stocky, shaggy beast with a heavy brow and two horns curling forward, eyes glowing under the brow
      const hide = 0x4a3a52, shag = 0x352a3c, horn = 0xd8ccb0, eye = 0xff7a3a;
      const parts = { legs: [] };
      const body = parts.torso = b.pivot(root, [0, 0.62, 0]);
      b.box(body, [0.95, 0.62, 1.25], hide, [0, 0.12, -0.05]);
      b.box(body, [1.02, 0.4, 0.6], shag, [0, 0.3, 0.3]); // shaggy shoulders
      const head = parts.head = b.pivot(body, [0, 0.22, 0.62]);
      b.box(head, [0.56, 0.46, 0.5], shag, [0, 0, 0.2]);
      b.box(head, [0.42, 0.24, 0.16], hide, [0, -0.12, 0.48]); // muzzle
      for (const s of [-1, 1]) {
        b.box(head, [0.09, 0.06, 0.03], eye, [s * 0.16, 0.07, 0.455], true);
        b.box(head, [0.3, 0.1, 0.1], horn, [s * 0.36, 0.2, 0.2]);
        b.box(head, [0.1, 0.1, 0.32], horn, [s * 0.5, 0.2, 0.38]);
        b.box(head, [0.08, 0.16, 0.08], horn, [s * 0.5, 0.3, 0.56]);
      }
      for (const [x, z] of [[-0.3, 0.42], [0.3, 0.42], [-0.3, -0.48], [0.3, -0.48]]) {
        const leg = b.pivot(root, [x, 0.5, z]);
        b.box(leg, [0.22, 0.5, 0.22], shag, [0, -0.25, 0]);
        parts.legs.push(leg);
      }
      return parts;
    },
  },
  // A bulwark carries a slab of stone before it: hits from the front glance off it. Get round its side, parry its
  // slow swing (which leaves it reeling), or shoot it with a crossbow, whose bolts go through.
  bulwark: {
    w: 0.9, h: 1.9, speed: 0.8, chaseSpeed: 2.1, fleeSpeed: 2.1, sink: 1.2, stride: 6, legSwing: 0.5,
    avoidWater: true, hostile: true, guards: true, hp: 26, damage: 6, reach: 1.8, attackEvery: 1.6, windup: 0.55, weight: 16, heavy: true,
    name: 'Bulwark', cause: 'A bulwark battered you.',
    drops: () => [[COBBLE, 2], ...(Math.random() < 0.5 ? [[FLINT, 1]] : []), ...(Math.random() < 0.15 ? [[IRON_INGOT, 1]] : [])],
    build(b, root) {
      // a hunched figure of grey bark and stone, holding a carved slab in front of it, one eye glowing above it
      const bark = 0x4d4a44, dark = 0x33312d, slab = 0x8a8478, rune = 0x9fe0ff;
      const parts = { legs: [], arms: [] };
      const torso = parts.torso = b.pivot(root, [0, 0.85, 0]);
      b.box(torso, [0.72, 0.8, 0.5], bark, [0, 0.38, -0.04]);
      const head = parts.head = b.pivot(torso, [0, 0.8, 0.06]);
      b.box(head, [0.44, 0.4, 0.42], dark, [0, 0.14, 0.04]);
      b.box(head, [0.12, 0.08, 0.03], rune, [0.08, 0.18, 0.26], true);
      for (const s of [-1, 1]) {
        const arm = b.pivot(torso, [s * 0.46, 0.66, 0.02]);
        b.box(arm, [0.2, 0.7, 0.22], bark, [0, -0.32, 0.06]);
        parts.arms.push(arm);
        const leg = b.pivot(root, [s * 0.2, 0.85, 0]);
        b.box(leg, [0.24, 0.85, 0.26], dark, [0, -0.42, 0]);
        parts.legs.push(leg);
      }
      const shield = parts.shield = b.pivot(torso, [0, 0.36, 0.42]);
      b.box(shield, [0.95, 1.25, 0.12], slab, [0, 0, 0]);
      b.box(shield, [0.12, 0.5, 0.02], rune, [0, 0.1, 0.07], true);
      b.box(shield, [0.4, 0.08, 0.02], rune, [0, 0.2, 0.07], true);
      return parts;
    },
  },
  // A stalker circles you at a distance, low to the ground, then crouches and pounces. Move as it springs and it
  // lands on nothing, and is slow to gather itself.
  stalker: {
    w: 0.7, h: 0.8, speed: 1.2, chaseSpeed: 3.6, fleeSpeed: 3.6, sink: 0.6, stride: 16, legSwing: 0.7,
    avoidWater: true, hostile: true, hp: 14, damage: 4, reach: 1.4, attackEvery: 1, weight: 20,
    pounces: { min: 3.5, max: 8, wind: 0.6, every: 3.2, dmg: 1.5 },
    name: 'Stalker', cause: 'A stalker pounced on you.',
    drops: () => [[HIDE, 1], ...(Math.random() < 0.3 ? [[FEATHER, 1]] : [])],
    build(b, root) {
      // long and lean, dark with pale stripes, a narrow head, a long tail and pale blue eyes
      const fur = 0x2c3038, stripe = 0x6a7080, eye = 0x9ad8ff;
      const parts = { legs: [] };
      const body = parts.torso = b.pivot(root, [0, 0.45, 0]);
      b.box(body, [0.5, 0.34, 1.05], fur, [0, 0.06, 0]);
      for (const z of [-0.3, 0, 0.3]) b.box(body, [0.52, 0.05, 0.08], stripe, [0, 0.24, z]);
      const head = parts.head = b.pivot(body, [0, 0.12, 0.5]);
      b.box(head, [0.34, 0.28, 0.4], fur, [0, 0.02, 0.18]);
      for (const s of [-1, 1]) {
        b.box(head, [0.07, 0.05, 0.03], eye, [s * 0.1, 0.07, 0.385], true);
        b.box(head, [0.07, 0.14, 0.05], fur, [s * 0.12, 0.22, 0.06]); // ears
      }
      const tail = parts.tail = b.pivot(body, [0, 0.12, -0.52]);
      b.box(tail, [0.08, 0.08, 0.7], fur, [0, 0.06, -0.34]);
      for (const [x, z] of [[-0.17, 0.36], [0.17, 0.36], [-0.17, -0.36], [0.17, -0.36]]) {
        const leg = b.pivot(root, [x, 0.38, z]);
        b.box(leg, [0.13, 0.38, 0.13], fur, [0, -0.19, 0]);
        parts.legs.push(leg);
      }
      return parts;
    },
  },

  // the guardian of a desert tomb: a towering wrapped figure in a striped headdress that hurls sand
  dunewarden: {
    w: 1.0, h: 2.8, speed: 0.8, chaseSpeed: 2.2, fleeSpeed: 2.2, sink: 2, stride: 4, legSwing: 0.4,
    avoidWater: true, hostile: true, boss: true, noBurn: true, hp: 120, damage: 5, ranged: { min: 3, max: 14, every: 1.3 }, weight: 0,
    name: 'The Dune Warden', cause: 'The Dune Warden buried you in sand.', shot: 'sand',
    drops: () => [[SUN_SCARAB, 1], [SUN_MASK, 1], [GOLD_INGOT, 3 + Math.floor(Math.random() * 3)]],
    build(b, root) {
      const wrap = 0xd8caa0, dark = 0xa89870, blue = 0x2a4aa0, gold = 0xe8b830;
      const parts = { legs: [], arms: [] };
      const torso = parts.torso = b.pivot(root, [0, 1.3, 0]);
      b.box(torso, [0.8, 1.1, 0.5], wrap, [0, 0.55, 0]);
      for (let k = 0; k < 4; k++) b.box(torso, [0.82, 0.05, 0.52], dark, [0, 0.15 + k * 0.28, 0]);
      b.box(torso, [0.86, 0.2, 0.54], gold, [0, 1.0, 0]); // collar
      const head = parts.head = b.pivot(torso, [0, 1.15, 0]);
      b.box(head, [0.5, 0.55, 0.5], wrap, [0, 0.27, 0]);
      for (const sx of [-1, 1]) {
        b.box(head, [0.1, 0.06, 0.03], 0xffd040, [sx * 0.12, 0.32, 0.26], true);
        b.box(head, [0.14, 0.7, 0.5], blue, [sx * 0.32, 0.12, -0.02]); // headdress lappets
        for (let k = 0; k < 4; k++) b.box(head, [0.15, 0.06, 0.51], gold, [sx * 0.32, -0.15 + k * 0.17, -0.02]);
      }
      b.box(head, [0.56, 0.12, 0.56], gold, [0, 0.58, 0]);
      for (const sx of [-1, 1]) {
        const arm = b.pivot(torso, [sx * 0.52, 0.95, 0]);
        b.box(arm, [0.24, 1.0, 0.24], wrap, [0, -0.5, 0]);
        parts.arms.push(arm);
        const leg = b.pivot(root, [sx * 0.2, 1.3, 0]);
        b.box(leg, [0.3, 1.3, 0.32], wrap, [0, -0.65, 0]);
        parts.legs.push(leg);
      }
      return parts;
    },
  },

  // the guardian of an ice crypt: a pale, hooded wraith that flings shards of ice that chill you to the bone
  frostwraith: {
    w: 1.0, h: 2.6, speed: 0.9, chaseSpeed: 2.4, fleeSpeed: 2.4, sink: 2, stride: 3, legSwing: 0.2,
    avoidWater: true, hostile: true, boss: true, noBurn: true, hp: 110, damage: 4, ranged: { min: 5, max: 15, every: 1.5 }, weight: 0,
    name: 'The Frost Wraith', cause: 'The Frost Wraith froze you solid.', shot: 'frost',
    drops: () => [[FROST_HEART, 1], [FROST_CIRCLET, 1], [SILVER_INGOT, 3 + Math.floor(Math.random() * 3)]],
    build(b, root) {
      const robe = 0xb8d8ec, dark = 0x6a8aa8, glow = 0x9ff0ff;
      const parts = { legs: [], arms: [] };
      const torso = parts.torso = b.pivot(root, [0, 0.9, 0]);
      b.box(torso, [1.0, 0.9, 0.7], robe, [0, -0.4, 0]); // the robe's wide hem
      b.box(torso, [0.8, 1.0, 0.55], robe, [0, 0.5, 0]);
      for (const x of [-0.35, -0.1, 0.15, 0.38]) b.box(torso, [0.14, 0.3, 0.14], dark, [x, -0.9, 0.2]); // ragged hem
      const head = parts.head = b.pivot(torso, [0, 1.05, 0]);
      b.box(head, [0.62, 0.62, 0.62], robe, [0, 0.3, -0.04]); // hood
      b.box(head, [0.46, 0.42, 0.04], 0x101828, [0, 0.26, 0.28]); // the dark inside of the hood
      for (const sx of [-1, 1]) b.box(head, [0.08, 0.08, 0.03], glow, [sx * 0.11, 0.3, 0.3], true);
      for (const sx of [-1, 1]) {
        const arm = b.pivot(torso, [sx * 0.52, 0.9, 0]);
        b.box(arm, [0.22, 0.95, 0.22], robe, [0, -0.45, 0]);
        b.box(arm, [0.16, 0.2, 0.16], glow, [0, -0.98, 0], true);
        parts.arms.push(arm);
        const leg = b.pivot(root, [sx * 0.2, 0.4, 0]);
        b.box(leg, [0.2, 0.4, 0.2], dark, [0, -0.2, 0]);
        parts.legs.push(leg);
      }
      return parts;
    },
  },

  // the guardian of a deep fortress: a great golem of black rock with lava in its cracks. Standing close
  // to it burns.
  emberlord: {
    w: 1.8, h: 3.2, speed: 0.75, chaseSpeed: 2.4, fleeSpeed: 2.4, sink: 2, stride: 3.2, legSwing: 0.45,
    avoidWater: true, hostile: true, boss: true, noBurn: true, hp: 170, damage: 10, reach: 2.8, attackEvery: 1.6, weight: 0, heavy: true, burns: true,
    name: 'The Ember Lord', cause: 'The Ember Lord burned you to cinders.',
    drops: () => [[EMBER_CORE, 1], [EMBER_CROWN, 1], [OBSIDIAN, 4], [GOLD_INGOT, 2]],
    build(b, root) {
      const parts = golem(b, root, { stone: 0x3a2e2e, dark: 0x241c1c, moss: 0xff6a1a, eye: 0xffe060 });
      root.scale.setScalar(1.45);
      const crown = b.pivot(parts.head, [0, 0.36, 0.1]);
      b.box(crown, [0.56, 0.12, 0.5], 0x2a2020, [0, 0, 0]);
      for (const [x, z] of [[-0.22, 0.2], [0, 0.2], [0.22, 0.2], [-0.22, -0.2], [0.22, -0.2]]) b.box(crown, [0.1, 0.2, 0.08], 0xff7a20, [x, 0.15, z], true);
      return parts;
    },
  },

  // (gaps C) the Gloam, the dark at the bottom of the Starfall that every night creature crawls out of: a towering
  // shade of drifting black slabs, long-armed and long-clawed, with a hollow in its chest where a dead star glimmers
  // and a ring of pale eyes turning slowly round its head. It fights in three moods (see the Starfall in main.js).
  gloam: {
    w: 1.6, h: 4.2, speed: 0.9, chaseSpeed: 2.6, fleeSpeed: 2.6, sink: 2, stride: 2.6, legSwing: 0.35,
    avoidWater: false, hostile: true, boss: true, noBurn: true, finale: true, shadow: true, hp: 420, damage: 8, reach: 3.0, attackEvery: 1.5, weight: 0, heavy: true,
    name: 'The Gloam', cause: 'The Gloam swallowed your light.',
    drops: () => [[GOLD_INGOT, 6], [CRYSTAL_SHARD, 8]],
    build(b, root) {
      const dark = 0x15121f, slab = 0x221d33, edge = 0x332c4a, eye = 0xd8e4ff, star = 0xfff0c0;
      const parts = { legs: [], arms: [] };
      const torso = parts.torso = b.pivot(root, [0, 2.0, 0]);
      b.box(torso, [1.2, 1.5, 0.7], dark, [0, 0.75, 0]);
      b.box(torso, [1.5, 0.3, 0.9], slab, [0, 1.45, 0]); // shoulders
      for (const [x, y, w] of [[-0.45, 0.2, 0.5], [0.4, 0.5, 0.6], [-0.3, 1.0, 0.7]]) b.box(torso, [w, 0.22, 0.78], edge, [x, y, 0]); // drifting slabs
      // the hollow in its chest, and the dead star in it
      b.box(torso, [0.56, 0.56, 0.06], 0x05040a, [0, 0.85, 0.36]);
      parts.star = b.box(torso, [0.24, 0.24, 0.1], star, [0, 0.85, 0.34], true);
      const head = parts.head = b.pivot(torso, [0, 1.6, 0.05]);
      b.box(head, [0.62, 0.7, 0.6], dark, [0, 0.35, 0]);
      b.box(head, [0.4, 0.12, 0.05], eye, [0, 0.4, 0.31], true); // a slit of pale light
      // a crown of broken star shards
      for (const [x, z, h] of [[-0.24, 0.2, 0.3], [0, 0.24, 0.45], [0.24, 0.2, 0.3], [-0.24, -0.2, 0.25], [0.24, -0.2, 0.25]]) b.box(head, [0.08, h, 0.08], 0xa8b8f0, [x, 0.7 + h / 2, z], true);
      // a ring of eyes, turning
      const orbit = parts.orbit = b.pivot(head, [0, 0.4, 0]);
      for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; b.box(orbit, [0.12, 0.12, 0.12], eye, [Math.cos(a) * 0.85, Math.sin(k * 1.7) * 0.15, Math.sin(a) * 0.85], true); }
      for (const sx of [-1, 1]) {
        const arm = b.pivot(torso, [sx * 0.8, 1.35, 0]);
        b.box(arm, [0.28, 1.9, 0.28], slab, [0, -0.95, 0]);
        for (const dx of [-0.08, 0.08]) b.box(arm, [0.05, 0.4, 0.05], 0xc8d0f0, [dx, -2.05, 0.06]); // claws
        parts.arms.push(arm);
        const leg = b.pivot(root, [sx * 0.32, 2.0, 0]);
        b.box(leg, [0.4, 2.0, 0.44], dark, [0, -1.0, 0]);
        parts.legs.push(leg);
      }
      return parts;
    },
  },

  // tundra wolves: tame one with fish and it follows you and fights night creatures
  wolf: {
    w: 0.6, h: 0.85, speed: 1.4, chaseSpeed: 5.2, followSpeed: 5, fleeSpeed: 4.5, sink: 0.6, stride: 11, legSwing: 0.6,
    group: [1, 3], cap: 4, avoidWater: true, grazes: false, fights: true, tames: [RAW_FISH, BAKED_FISH, SALMON, BAKED_SALMON, ICEFISH, BAKED_ICEFISH],
    coats: [0x8a8a8e, 0x9c9a96, 0x6e6c6a, 0xd8d6d2],
    build(b, root, opts = {}) {
      const fur = opts.coat ?? pick(this.coats), pale = 0xd2d0cc, dark = 0x3a3a3c;
      const parts = { legs: [], coat: fur };
      b.box(root, [0.42, 0.38, 0.86], fur, [0, 0.55, -0.02]);
      b.box(root, [0.5, 0.42, 0.32], fur, [0, 0.6, 0.26]); // shaggy ruff
      const head = parts.head = b.pivot(root, [0, 0.72, 0.44]);
      b.box(head, [0.34, 0.3, 0.3], fur, [0, 0.02, 0.08]);
      b.box(head, [0.18, 0.14, 0.18], pale, [0, -0.06, 0.29]); // muzzle
      b.box(head, [0.06, 0.05, 0.04], 0x111111, [0, -0.01, 0.39]);
      for (const sx of [-1, 1]) {
        b.box(head, [0.08, 0.14, 0.06], dark, [sx * 0.11, 0.22, 0.02]); // ears
        b.box(head, [0.04, 0.04, 0.03], 0x1a1a1a, [sx * 0.09, 0.07, 0.235]);
      }
      parts.collar = b.box(root, [0.44, 0.08, 0.1], 0xc82828, [0, 0.66, 0.38]);
      parts.collar.visible = false;
      const stick = b.box(head, [0.5, 0.06, 0.06], 0x8a6a3a, [0, -0.08, 0.36]); // a fetched stick, held crosswise
      stick.visible = false;
      parts.carry = (on) => { stick.visible = on; };
      for (const [x, z] of [[-0.13, 0.28], [0.13, 0.28], [-0.13, -0.3], [0.13, -0.3]]) {
        const leg = b.pivot(root, [x, 0.38, z]);
        b.box(leg, [0.11, 0.38, 0.11], fur, [0, -0.19, 0]);
        parts.legs.push(leg);
      }
      const tail = parts.tail = b.pivot(root, [0, 0.66, -0.44]);
      b.box(tail, [0.11, 0.11, 0.36], fur, [0, -0.06, -0.16]);
      parts.tame = (on) => { parts.collar.visible = on; };
      return parts;
    },
  },

  // desert camels: tame one with wheat, then ride it
  camel: {
    w: 1.1, h: 2.2, speed: 1.0, followSpeed: 4.5, fleeSpeed: 4.2, sink: 1.3, stride: 4.5, legSwing: 0.45,
    group: [1, 2], cap: 3, avoidWater: true, grazes: true, rideable: true, tames: [WHEAT],
    build(b, root) {
      const coat = 0xc89a5e, dark = 0x9a7040, pale = 0xdcb880;
      const parts = { legs: [] };
      b.box(root, [0.8, 0.6, 1.4], coat, [0, 1.35, 0]);
      b.box(root, [0.62, 0.42, 0.6], dark, [0, 1.82, -0.05]); // hump
      parts.saddle = b.box(root, [0.86, 0.12, 0.62], 0xb02a2a, [0, 1.68, 0.38]);
      parts.saddle.visible = false;
      b.box(root, [0.3, 0.8, 0.32], coat, [0, 1.7, 0.78]); // neck
      const head = parts.head = b.pivot(root, [0, 2.05, 0.9]);
      b.box(head, [0.3, 0.3, 0.55], coat, [0, 0.02, 0.18]);
      b.box(head, [0.26, 0.2, 0.2], pale, [0, -0.06, 0.48]);
      for (const sx of [-1, 1]) { b.box(head, [0.06, 0.1, 0.06], dark, [sx * 0.12, 0.2, -0.02]); b.box(head, [0.04, 0.05, 0.04], 0x111111, [sx * 0.155, 0.08, 0.22]); }
      for (const [x, z] of [[-0.25, 0.5], [0.25, 0.5], [-0.25, -0.5], [0.25, -0.5]]) {
        const leg = b.pivot(root, [x, 1.1, z]);
        b.box(leg, [0.18, 1.1, 0.18], coat, [0, -0.55, 0]);
        b.box(leg, [0.22, 0.08, 0.26], dark, [0, -1.08, 0.02]);
        parts.legs.push(leg);
      }
      const tail = parts.tail = b.pivot(root, [0, 1.5, -0.7]);
      b.box(tail, [0.08, 0.5, 0.08], dark, [0, -0.25, 0]);
      parts.tame = (on) => { parts.saddle.visible = on; };
      return parts;
    },
  },

  // v24: cats (tame one with fish and it follows you about), chickens (they lay eggs) and pigs (they root up truffles)
  cat: {
    w: 0.45, h: 0.6, speed: 1.3, followSpeed: 5, fleeSpeed: 5, sink: 0.4, stride: 12, legSwing: 0.6,
    group: [1, 1], cap: 2, avoidWater: true, grazes: false, tames: [RAW_FISH, BAKED_FISH, SALMON, BAKED_SALMON, ICEFISH, BAKED_ICEFISH],
    coats: [0xd8862e, 0xd8862e, 0x2a2626, 0x8a8682, 0xeeeae2, 0x6a4a30],
    build(b, root, opts = {}) {
      const fur = opts.coat ?? pick(this.coats), pale = new THREE.Color(fur).lerp(new THREE.Color(0xffffff), 0.4).getHex();
      const dark = new THREE.Color(fur).multiplyScalar(0.6).getHex();
      const parts = { legs: [], coat: fur };
      b.box(root, [0.28, 0.26, 0.62], fur, [0, 0.36, 0]);
      for (const z of [-0.14, 0.02, 0.18]) b.box(root, [0.29, 0.04, 0.06], dark, [0, 0.48, z]); // tabby stripes
      const head = parts.head = b.pivot(root, [0, 0.46, 0.32]);
      b.box(head, [0.26, 0.22, 0.22], fur, [0, 0.04, 0.06]);
      b.box(head, [0.12, 0.08, 0.06], pale, [0, -0.02, 0.18]); // muzzle
      for (const sx of [-1, 1]) {
        b.box(head, [0.07, 0.08, 0.04], fur, [sx * 0.08, 0.19, 0.04]); // ears
        b.box(head, [0.04, 0.04, 0.02], 0x6ac040, [sx * 0.07, 0.07, 0.175], true); // green eyes
      }
      parts.collar = b.box(root, [0.3, 0.05, 0.08], 0x2a6ad8, [0, 0.42, 0.28]);
      parts.collar.visible = false;
      for (const [x, z] of [[-0.08, 0.22], [0.08, 0.22], [-0.08, -0.22], [0.08, -0.22]]) {
        const leg = b.pivot(root, [x, 0.24, z]);
        b.box(leg, [0.08, 0.24, 0.08], fur, [0, -0.12, 0]);
        parts.legs.push(leg);
      }
      const tail = parts.tail = b.pivot(root, [0, 0.46, -0.3]);
      b.box(tail, [0.06, 0.06, 0.4], fur, [0, 0.08, -0.18]);
      parts.tail.rotation.x = 0.6;
      parts.tame = (on) => { parts.collar.visible = on; };
      return parts;
    },
  },

  // deer: shy forest animals that bolt when you come near, unless you creep up on them (hold sneak)
  deer: {
    w: 0.7, h: 1.5, speed: 1.2, fleeSpeed: 6.5, sink: 1.0, stride: 8, legSwing: 0.55,
    group: [2, 4], cap: 6, avoidWater: true, grazes: true, shy: 9,
    coats: [0x9a6a3a, 0x8a5c30, 0xa8784a],
    build(b, root, opts = {}) {
      const coat = opts.coat ?? pick(this.coats), pale = 0xe8dcc8, dark = new THREE.Color(coat).multiplyScalar(0.7).getHex();
      const parts = { legs: [], coat };
      b.box(root, [0.42, 0.42, 0.95], coat, [0, 0.95, 0]);
      b.box(root, [0.3, 0.16, 0.5], pale, [0, 0.76, 0.02]); // pale belly
      for (const [x, z] of [[-0.12, 0.3], [0.12, -0.05], [-0.1, -0.25], [0.1, 0.2]]) b.box(root, [0.06, 0.02, 0.06], pale, [x * 1.6, 1.165, z]); // dapples
      b.box(root, [0.2, 0.5, 0.2], coat, [0, 1.25, 0.46]); // neck
      const head = parts.head = b.pivot(root, [0, 1.5, 0.52]);
      b.box(head, [0.24, 0.24, 0.36], coat, [0, 0.02, 0.1]);
      b.box(head, [0.14, 0.12, 0.12], dark, [0, -0.04, 0.3]); // muzzle
      b.box(head, [0.06, 0.04, 0.03], 0x111111, [0, 0, 0.365]);
      for (const sx of [-1, 1]) {
        b.box(head, [0.14, 0.08, 0.04], coat, [sx * 0.17, 0.1, 0.02]); // ears
        b.box(head, [0.03, 0.04, 0.03], 0x111111, [sx * 0.12, 0.06, 0.2]);
        // antlers
        b.box(head, [0.04, 0.3, 0.04], 0xc8b48a, [sx * 0.08, 0.3, 0.02]);
        b.box(head, [0.16, 0.04, 0.04], 0xc8b48a, [sx * 0.14, 0.38, 0.02]);
        b.box(head, [0.04, 0.14, 0.04], 0xc8b48a, [sx * 0.2, 0.46, 0.02]);
      }
      for (const [x, z] of [[-0.13, 0.36], [0.13, 0.36], [-0.13, -0.36], [0.13, -0.36]]) {
        const leg = b.pivot(root, [x, 0.75, z]);
        b.box(leg, [0.09, 0.75, 0.09], coat, [0, -0.37, 0]);
        b.box(leg, [0.1, 0.06, 0.1], 0x2a1e14, [0, -0.72, 0]);
        parts.legs.push(leg);
      }
      const tail = parts.tail = b.pivot(root, [0, 1.08, -0.48]);
      b.box(tail, [0.12, 0.16, 0.06], pale, [0, -0.04, -0.02]);
      return parts;
    },
  },

  chicken: {
    w: 0.4, h: 0.7, speed: 1.0, fleeSpeed: 3.6, sink: 0.2, stride: 12, legSwing: 0.7,
    group: [2, 4], cap: 7, avoidWater: true, grazes: true, lays: [EGG, 180, 360],
    hp: 4, livestock: () => [[RAW_CHICKEN, 1 + (Math.random() < 0.4 ? 1 : 0)], [FEATHER, Math.floor(Math.random() * 3)]], // (v34)
    coats: [0xf4f0e6, 0xf4f0e6, 0xb06a32, 0x3a3230, 0xd8b070],
    build(b, root, opts = {}) {
      const coat = opts.coat ?? pick(this.coats), wing = new THREE.Color(coat).multiplyScalar(0.82).getHex();
      const parts = { legs: [], coat };
      const torso = parts.torso = b.pivot(root, [0, 0, 0]);
      b.box(torso, [0.32, 0.3, 0.42], coat, [0, 0.38, 0]);
      b.box(torso, [0.2, 0.2, 0.12], wing, [0, 0.5, -0.24]); // tail feathers
      for (const s of [-1, 1]) b.box(torso, [0.05, 0.2, 0.3], wing, [s * 0.18, 0.4, -0.02]);
      const head = parts.head = b.pivot(torso, [0, 0.52, 0.2]);
      b.box(head, [0.18, 0.22, 0.16], coat, [0, 0.1, 0.02]);
      b.box(head, [0.08, 0.06, 0.1], 0xe8a020, [0, 0.1, 0.14]); // beak
      b.box(head, [0.05, 0.1, 0.12], 0xd02a2a, [0, 0.25, 0.02]); // comb
      b.box(head, [0.05, 0.08, 0.04], 0xd02a2a, [0, 0.02, 0.12]); // wattle
      for (const s of [-1, 1]) b.box(head, [0.02, 0.04, 0.04], 0x111111, [s * 0.09, 0.14, 0.06]);
      for (const s of [-1, 1]) {
        const leg = b.pivot(root, [s * 0.08, 0.23, 0]);
        b.box(leg, [0.04, 0.22, 0.04], 0xe8a020, [0, -0.11, 0]);
        b.box(leg, [0.1, 0.02, 0.12], 0xe8a020, [0, -0.22, 0.03]);
        parts.legs.push(leg);
      }
      return parts;
    },
  },

  pig: {
    w: 0.8, h: 0.85, speed: 1.0, fleeSpeed: 3.8, sink: 0.6, stride: 9, legSwing: 0.5,
    group: [2, 3], cap: 5, avoidWater: true, grazes: true, lays: [TRUFFLE, 300, 600],
    hp: 10, livestock: () => [[RAW_PORK, 2 + Math.floor(Math.random() * 2)]], // (v34)
    coats: [0xeaa0a0, 0xeaa0a0, 0xd89070, 0x4a3a36, 0xe8d8d0],
    build(b, root, opts = {}) {
      const coat = opts.coat ?? pick(this.coats), dark = new THREE.Color(coat).multiplyScalar(0.8).getHex();
      const parts = { legs: [], coat };
      b.box(root, [0.62, 0.52, 0.95], coat, [0, 0.58, 0]);
      const head = parts.head = b.pivot(root, [0, 0.64, 0.48]);
      b.box(head, [0.46, 0.42, 0.34], coat, [0, 0.02, 0.14]);
      b.box(head, [0.22, 0.16, 0.08], dark, [0, -0.06, 0.34]); // snout
      for (const sx of [-1, 1]) {
        b.box(head, [0.04, 0.04, 0.02], 0x3a2020, [sx * 0.05, -0.06, 0.385]); // nostrils
        b.box(head, [0.12, 0.12, 0.04], dark, [sx * 0.16, 0.24, 0.06]); // ears
        b.box(head, [0.04, 0.05, 0.03], 0x111111, [sx * 0.14, 0.1, 0.31]);
      }
      for (const [x, z] of [[-0.18, 0.3], [0.18, 0.3], [-0.18, -0.3], [0.18, -0.3]]) {
        const leg = b.pivot(root, [x, 0.32, z]);
        b.box(leg, [0.16, 0.32, 0.16], coat, [0, -0.16, 0]);
        b.box(leg, [0.17, 0.05, 0.17], 0x5a3a30, [0, -0.3, 0]);
        parts.legs.push(leg);
      }
      const tail = parts.tail = b.pivot(root, [0, 0.72, -0.48]);
      b.box(tail, [0.05, 0.12, 0.05], dark, [0, 0, -0.03]);
      return parts;
    },
  },

  // a wandering trader with a big pack, who swaps rare things for what you have plenty of
  trader: {
    w: 0.6, h: 1.85, speed: 0.8, fleeSpeed: 2, sink: 1, stride: 7, legSwing: 0.5,
    avoidWater: true, grazes: false, trader: true,
    build(b, root) {
      const robe = pick([0x2f4f8a, 0x6a2f7a, 0x2f6a4a]), skin = 0xd8a878, trim = 0xe0c050;
      const parts = { legs: [], arms: [] };
      const torso = parts.torso = b.pivot(root, [0, 0.8, 0]);
      b.box(torso, [0.5, 0.7, 0.32], robe, [0, 0.35, 0]);
      b.box(torso, [0.52, 0.08, 0.34], trim, [0, 0.05, 0]); // belt
      b.box(torso, [0.46, 0.6, 0.3], 0x7a5230, [0, 0.4, -0.3]); // pack
      b.box(torso, [0.5, 0.1, 0.34], 0x5c3c22, [0, 0.75, -0.3]);
      const head = parts.head = b.pivot(torso, [0, 0.72, 0]);
      b.box(head, [0.36, 0.36, 0.36], skin, [0, 0.18, 0]);
      b.box(head, [0.38, 0.12, 0.2], 0xe8e2d8, [0, 0.03, 0.1]); // beard
      b.box(head, [0.5, 0.06, 0.5], robe, [0, 0.38, 0]); // hat brim
      b.box(head, [0.3, 0.22, 0.3], robe, [0, 0.5, 0]);
      for (const sx of [-1, 1]) b.box(head, [0.05, 0.05, 0.03], 0x222222, [sx * 0.08, 0.22, 0.18]);
      for (const sx of [-1, 1]) {
        const arm = b.pivot(torso, [sx * 0.32, 0.65, 0]);
        b.box(arm, [0.14, 0.6, 0.14], robe, [0, -0.3, 0]);
        b.box(arm, [0.12, 0.1, 0.12], skin, [0, -0.64, 0]);
        parts.arms.push(arm);
        const leg = b.pivot(root, [sx * 0.12, 0.8, 0]);
        b.box(leg, [0.18, 0.8, 0.2], robe, [0, -0.4, 0]);
        parts.legs.push(leg);
      }
      return parts;
    },
  },

  // villagers live in the villages: each has a trade (farmer, smith, fisher or cleric) and swaps its goods
  villager: {
    w: 0.6, h: 1.8, speed: 0.8, fleeSpeed: 2.2, chaseSpeed: 3.2, sink: 1, stride: 7, legSwing: 0.5,
    avoidWater: true, grazes: false, trader: true, villager: true,
    build(b, root, opts = {}) {
      const role = opts.role ?? 'adult', woman = opts.sex === 'f';
      let look = VILLAGER_LOOKS[role === 'adult' ? opts.profession : role] ?? VILLAGER_LOOKS.farmer;
      if (role === 'child') { const c = pick(CHILD_CLOTHES); look = { ...look, robe: c, apron: c }; }
      const skin = pick([0xd8a878, 0xb07a50, 0x8a5a38, 0xe8c09a]), hair = pick(HAIR);
      const parts = { legs: [], arms: [] };
      const torso = parts.torso = b.pivot(root, [0, 0.78, 0]);
      b.box(torso, [0.48, 0.68, 0.3], look.robe, [0, 0.34, 0]);
      b.box(torso, [0.5, 0.42, 0.04], look.apron, [0, 0.22, 0.16]); // apron (a guard's tabard)
      if (woman) b.box(torso, [0.52, 0.42, 0.34], look.robe, [0, -0.12, 0]); // a skirt
      const head = parts.head = b.pivot(torso, [0, 0.7, 0]);
      b.box(head, [0.36, 0.38, 0.36], skin, [0, 0.19, 0]);
      b.box(head, [0.08, 0.14, 0.08], shade(skin), [0, 0.13, 0.21]); // nose
      for (const sx of [-1, 1]) b.box(head, [0.05, 0.05, 0.03], 0x222222, [sx * 0.09, 0.24, 0.18]);
      if (look.hat === 'straw') { b.box(head, [0.62, 0.05, 0.62], 0xd8c070, [0, 0.4, 0]); b.box(head, [0.36, 0.14, 0.36], 0xd8c070, [0, 0.48, 0]); }
      else if (look.hat === 'cap') b.box(head, [0.4, 0.1, 0.44], look.apron, [0, 0.42, 0.03]);
      else if (look.hat === 'hood') { b.box(head, [0.42, 0.14, 0.42], look.robe, [0, 0.42, 0]); b.box(head, [0.42, 0.3, 0.06], look.robe, [0, 0.24, -0.2]); }
      else if (look.hat === 'chef') { b.box(head, [0.4, 0.08, 0.4], 0xf4f4f0, [0, 0.42, 0]); b.box(head, [0.34, 0.22, 0.34], 0xf4f4f0, [0, 0.56, 0]); }
      else if (look.hat === 'helm') { b.box(head, [0.42, 0.16, 0.42], 0x9a9aa4, [0, 0.42, 0]); b.box(head, [0.06, 0.12, 0.06], 0x9a2a2a, [0, 0.56, 0]); b.box(head, [0.42, 0.22, 0.05], 0x8a8a94, [0, 0.26, -0.2]); }
      else if (look.hat === 'goggles') { b.box(head, [0.38, 0.1, 0.38], hair, [0, 0.42, 0]); b.box(head, [0.38, 0.06, 0.04], 0x2a2a2a, [0, 0.3, 0.18]); for (const sx of [-1, 1]) b.box(head, [0.1, 0.08, 0.03], 0x9ac8d8, [sx * 0.09, 0.3, 0.2]); }
      else b.box(head, [0.38, 0.1, 0.38], hair, [0, 0.42, 0]); // hair
      if (woman && look.hat !== 'hood') { // long hair, down the back and over the ears
        b.box(head, [0.4, 0.4, 0.08], hair, [0, 0.16, -0.2]);
        for (const sx of [-1, 1]) b.box(head, [0.05, 0.3, 0.3], hair, [sx * 0.2, 0.2, -0.04]);
      }
      for (const sx of [-1, 1]) {
        const arm = b.pivot(torso, [sx * 0.31, 0.64, 0]);
        b.box(arm, [0.14, 0.58, 0.14], look.robe, [0, -0.29, 0]);
        b.box(arm, [0.12, 0.1, 0.12], skin, [0, -0.62, 0]);
        if (opts.sword && sx > 0) { b.box(arm, [0.05, 0.06, 0.66], 0xc8ccd4, [0, -0.62, 0.45]); b.box(arm, [0.22, 0.05, 0.05], 0x8a6a3a, [0, -0.62, 0.11]); } // a sword
        if (role === 'guard' && sx > 0) { b.box(arm, [0.05, 1.5, 0.05], 0x6a4a2a, [0, -0.3, 0.12]); b.box(arm, [0.08, 0.16, 0.03], 0xb8b8c0, [0, 0.52, 0.12]); } // a spear
        parts.arms.push(arm);
        const leg = b.pivot(root, [sx * 0.12, 0.78, 0]);
        b.box(leg, [0.18, 0.78, 0.2], look.legs, [0, -0.39, 0]);
        parts.legs.push(leg);
      }
      return parts;
    },
  },

  // (gaps B) a companion you hire at a tavern: a sellsword in a travelling cloak who follows you and fights for you
  companion: {
    w: 0.6, h: 1.8, speed: 0.9, fleeSpeed: 3, chaseSpeed: 4.8, followSpeed: 4.8, sink: 1, stride: 7, legSwing: 0.5,
    avoidWater: true, grazes: false, fights: true, companion: true, cap: 0, hp: 24,
    build(b, root, opts = {}) { return SPECIES.villager.build(b, root, { ...opts, role: 'adult', profession: 'sellsword', sword: true }); },
  },

  // (next Ca) A sea serpent rises out of deep water at night, and in storms, and comes for anyone out on the sea.
  // It never leaves the water: get ashore, or fight it from a boat.
  serpent: {
    w: 1.1, h: 0.9, speed: 2.2, chaseSpeed: 4.6, fleeSpeed: 4.6, sink: 0.5, stride: 5, legSwing: 0,
    hostile: true, swims: true, noBurn: true, name: 'Sea Serpent', hp: 40, damage: 5, reach: 2.3, attackEvery: 1.5, weight: 0, cap: 1, heavy: true,
    cause: 'A sea serpent dragged you under.',
    drops: () => [[SERPENT_SCALE, 2 + Math.floor(Math.random() * 3)], ...(Math.random() < 0.35 ? [[PEARL, 1]] : [])],
    build(b, root) {
      // a long scaly body in a chain of segments (each hung from the one before, to wave), a finned crest and a
      // wide jaw with pale eyes
      const scale = 0x2f7f80, dark = 0x1c4e56, belly = 0x9ad0b8, fin = 0x5ab4a8, eye = 0xe8f0c8;
      const parts = { legs: [], serpent: [] };
      const head = parts.head = b.pivot(root, [0, 0.5, 0.7]);
      b.box(head, [0.62, 0.5, 0.8], scale, [0, 0, 0.3]);
      b.box(head, [0.56, 0.16, 0.7], belly, [0, -0.28, 0.34]); // the lower jaw
      for (const sx of [-1, 1]) { b.box(head, [0.08, 0.1, 0.1], eye, [sx * 0.3, 0.12, 0.5], true); b.box(head, [0.06, 0.3, 0.2], fin, [sx * 0.28, 0.3, 0.05]); }
      b.box(head, [0.06, 0.24, 0.5], fin, [0, 0.34, 0.1]);
      let prev = root, z = 0.3;
      for (let i = 0; i < 6; i++) {
        const k = 1 - i * 0.11, seg = b.pivot(prev, [0, i ? 0 : 0.5, i ? -0.62 : z]);
        b.box(seg, [0.6 * k, 0.5 * k, 0.66], i % 2 ? dark : scale, [0, 0, -0.33]);
        b.box(seg, [0.06, 0.22 * k, 0.4], fin, [0, 0.3 * k, -0.33]);
        parts.serpent.push(seg);
        prev = seg;
      }
      return parts;
    },
  },

  newt: {
    w: 0.3, h: 0.15, speed: 0.9, fleeSpeed: 2.6, sink: 0.08, stride: 16, legSwing: 0.6,
    group: [1, 2], cap: 5, avoidWater: false, grazes: false,
    build(b, root) {
      const orange = Math.random() < 0.6;
      const skin = orange ? 0xe0641c : 0x6a5233, belly = orange ? 0xf08a2a : 0xe07a20, spot = orange ? 0xb5241a : 0x2a2018;
      const parts = { legs: [], newt: true };
      const torso = parts.torso = b.pivot(root, [0, 0, 0]);
      b.box(torso, [0.16, 0.08, 0.3], skin, [0, 0.07, 0]);
      b.box(torso, [0.14, 0.02, 0.28], belly, [0, 0.03, 0]);
      const head = parts.head = b.pivot(torso, [0, 0.07, 0.15]);
      b.box(head, [0.14, 0.07, 0.12], skin, [0, 0, 0.06]);
      for (const s of [-1, 1]) b.box(head, [0.03, 0.03, 0.03], 0x111111, [s * 0.07, 0.03, 0.07]);
      const tail = b.pivot(torso, [0, 0.07, -0.15]);
      b.box(tail, [0.08, 0.06, 0.18], skin, [0, 0, -0.09]);
      const tip = b.pivot(tail, [0, 0, -0.18]);
      b.box(tip, [0.05, 0.05, 0.16], skin, [0, 0, -0.08]);
      parts.tailSegments = [tail, tip];
      for (const [x, z] of [[0.04, 0.06], [-0.05, -0.04], [0.03, -0.1]]) b.box(torso, [0.035, 0.012, 0.035], spot, [x, 0.116, z]);
      for (const [x, z] of [[-0.1, 0.1], [0.1, 0.1], [-0.1, -0.09], [0.1, -0.09]]) {
        const leg = b.pivot(torso, [x, 0.05, z]);
        b.box(leg, [0.08, 0.03, 0.035], skin, [Math.sign(x) * 0.03, -0.02, 0]);
        parts.legs.push(leg);
      }
      return parts;
    },
  },

  // (F5) Crabs scuttle sideways on the shore by the sea, round the rock pools.
  crab: {
    w: 0.4, h: 0.2, speed: 0.8, fleeSpeed: 2.4, sink: 0.05, stride: 10, legSwing: 0.7,
    group: [1, 3], cap: 6, avoidWater: false, grazes: false,
    build(b, root) {
      const shell = Math.random() < 0.7 ? 0xc0482a : 0x8a5a3a, claw = 0xd86a40;
      const parts = { legs: [] };
      const torso = parts.torso = b.pivot(root, [0, 0, 0]);
      b.box(torso, [0.32, 0.1, 0.22], shell, [0, 0.1, 0]);
      b.box(torso, [0.26, 0.03, 0.18], 0xe8b88a, [0, 0.05, 0]);
      const head = parts.head = b.pivot(torso, [0, 0.14, 0.11]);
      for (const sx of [-1, 1]) { b.box(head, [0.02, 0.06, 0.02], shell, [sx * 0.05, 0.03, 0]); b.box(head, [0.03, 0.03, 0.03], 0x111111, [sx * 0.05, 0.07, 0]); }
      for (const sx of [-1, 1]) { const c = b.pivot(torso, [sx * 0.14, 0.1, 0.12]); b.box(c, [0.08, 0.06, 0.1], claw, [0, 0, 0.05]); }
      for (const sx of [-1, 1]) for (const z of [-0.07, 0, 0.07]) {
        const leg = b.pivot(torso, [sx * 0.15, 0.08, z]);
        b.box(leg, [0.12, 0.025, 0.025], shell, [sx * 0.05, -0.03, 0]);
        parts.legs.push(leg);
      }
      return parts;
    },
  },

  // v27 F: cave creatures. Glowing beetles trundle about in the dark (tap one and it may shed its shell);
  // olms, pale and blind, keep to underground water.
  beetle: {
    w: 0.5, h: 0.3, speed: 0.6, fleeSpeed: 2, sink: 0, stride: 18, legSwing: 0.5,
    group: [1, 3], cap: 6, avoidWater: true, grazes: false, cave: true,
    build(b, root) {
      const shell = 0x1e3a2a, glow = 0x6af0a0, dark = 0x101814;
      const parts = { legs: [] };
      const torso = parts.torso = b.pivot(root, [0, 0, 0]);
      b.box(torso, [0.36, 0.16, 0.44], shell, [0, 0.16, -0.02]);
      b.box(torso, [0.04, 0.012, 0.4], dark, [0, 0.245, -0.02]); // the split between the wing cases
      for (const [x, z] of [[-0.1, -0.12], [0.1, -0.12], [-0.08, 0.06], [0.08, 0.06]]) b.box(torso, [0.07, 0.02, 0.08], glow, [x, 0.245, z], true);
      b.box(torso, [0.3, 0.06, 0.12], glow, [0, 0.1, -0.22], true); // its glowing tail end
      const head = parts.head = b.pivot(torso, [0, 0.14, 0.2]);
      b.box(head, [0.2, 0.1, 0.1], dark, [0, 0, 0.05]);
      for (const sx of [-1, 1]) b.box(head, [0.012, 0.012, 0.14], dark, [sx * 0.06, 0.05, 0.16]); // feelers
      for (const z of [0.1, -0.02, -0.14]) for (const sx of [-1, 1]) {
        const leg = b.pivot(torso, [sx * 0.17, 0.12, z]);
        b.box(leg, [0.12, 0.025, 0.025], dark, [sx * 0.06, -0.04, 0]);
        parts.legs.push(leg);
      }
      return parts;
    },
  },
  // ---------- (next Cb2) creatures of the deep ----------
  // deep: only comes out down in the deep layer. A gloomstalker hunts by the light of the lure on its brow; a
  // sporeback is a slow, heavy thing grown over with fungus, whose blows leave you choking on spores.
  gloomstalker: {
    w: 0.7, h: 2.3, speed: 1.0, chaseSpeed: 3.6, fleeSpeed: 3.6, sink: 1.2, stride: 7, legSwing: 0.6,
    avoidWater: true, hostile: true, deep: true, hp: 22, damage: 5, reach: 1.8, attackEvery: 1.0, weight: 40,
    cause: 'A gloomstalker caught you in the dark.',
    drops: () => (Math.random() < 0.4 ? [[CRYSTAL_SHARD, 1]] : []),
    build(b, root) {
      // tall and thin, grey-blue and eyeless, with long arms and a glowing lure on a stalk from its brow
      const skin = 0x55607a, dark = 0x323a4c, lure = 0x9ef0ff;
      const parts = { legs: [], arms: [] };
      const torso = parts.torso = b.pivot(root, [0, 1.25, 0]);
      b.box(torso, [0.42, 0.7, 0.26], skin, [0, 0.35, 0]);
      for (let k = 0; k < 3; k++) b.box(torso, [0.44, 0.04, 0.28], dark, [0, 0.2 + k * 0.18, 0]); // ribs
      const head = parts.head = b.pivot(torso, [0, 0.72, 0.04]);
      b.box(head, [0.3, 0.36, 0.34], skin, [0, 0.16, 0.04]);
      b.box(head, [0.22, 0.05, 0.02], 0x10131a, [0, 0.04, 0.22]); // a thin mouth
      b.box(head, [0.04, 0.34, 0.04], dark, [0, 0.48, 0.1]); // the stalk
      b.box(head, [0.04, 0.04, 0.2], dark, [0, 0.64, 0.2]);
      b.box(head, [0.12, 0.12, 0.12], lure, [0, 0.6, 0.32], true); // the lure
      for (const s of [-1, 1]) {
        const arm = b.pivot(torso, [s * 0.27, 0.62, 0]);
        b.box(arm, [0.09, 0.95, 0.09], skin, [0, -0.47, 0.04]);
        b.box(arm, [0.14, 0.12, 0.14], dark, [0, -0.98, 0.06]); // long fingers
        parts.arms.push(arm);
        const leg = b.pivot(root, [s * 0.12, 1.25, 0]);
        b.box(leg, [0.13, 1.25, 0.13], dark, [0, -0.62, 0]);
        parts.legs.push(leg);
      }
      return parts;
    },
  },
  sporeback: {
    w: 1.3, h: 1.3, speed: 0.7, chaseSpeed: 1.8, fleeSpeed: 1.8, sink: 0.9, stride: 6, legSwing: 0.4,
    avoidWater: true, hostile: true, deep: true, heavy: true, hp: 34, damage: 6, reach: 1.8, attackEvery: 1.6, weight: 25, poisons: 6,
    poisonText: 'The sporeback\'s spores leave you choking!',
    cause: 'A sporeback trampled you.',
    drops: () => [[GLOW_FUNGUS, 1 + (Math.random() < 0.5 ? 1 : 0)]],
    build(b, root) {
      // a low, broad, six-legged beast, its back a garden of glowing violet fungus
      const hide = 0x4a3e36, dark = 0x2c241e, cap = 0xb07cff, stem = 0xd8d0e0, eye = 0xffc040;
      const parts = { legs: [] };
      const torso = parts.torso = b.pivot(root, [0, 0.55, 0]);
      b.box(torso, [1.1, 0.55, 1.3], hide, [0, 0.1, 0]);
      for (const [x, z, h, w] of [[-0.25, -0.3, 0.3, 0.34], [0.28, 0.1, 0.42, 0.44], [-0.2, 0.38, 0.22, 0.26], [0.3, -0.42, 0.18, 0.24]]) {
        b.box(torso, [0.08, h, 0.08], stem, [x, 0.38 + h / 2, z]);
        b.box(torso, [w, 0.1, w], cap, [x, 0.42 + h, z], true);
      }
      const head = parts.head = b.pivot(torso, [0, 0.05, 0.65]);
      b.box(head, [0.6, 0.4, 0.34], dark, [0, 0, 0.15]);
      for (const s of [-1, 1]) b.box(head, [0.08, 0.06, 0.02], eye, [s * 0.18, 0.08, 0.33], true);
      for (const z of [0.4, 0, -0.4]) for (const s of [-1, 1]) {
        const leg = b.pivot(root, [s * 0.5, 0.5, z]);
        b.box(leg, [0.16, 0.5, 0.16], dark, [s * 0.04, -0.25, 0]);
        parts.legs.push(leg);
      }
      return parts;
    },
  },
  // the keeper of a lost hall: a hulking suit of hall-stone with nothing inside it but a cold blue light
  hollowwarden: {
    w: 1.1, h: 3.0, speed: 0.8, chaseSpeed: 2.4, fleeSpeed: 2.4, sink: 2, stride: 4, legSwing: 0.4,
    avoidWater: true, hostile: true, boss: true, deep: true, noBurn: true, hp: 160, damage: 9, reach: 2.3, attackEvery: 1.4, weight: 0,
    name: 'The Hollow Warden', cause: 'The Hollow Warden crushed you.',
    drops: () => [[WARDEN_HEART, 1], [COBALT_INGOT, 3 + Math.floor(Math.random() * 3)]],
    build(b, root) {
      const stone = 0x4a5068, dark = 0x2a2e3e, glow = 0x7ab8ff;
      const parts = { legs: [], arms: [] };
      const torso = parts.torso = b.pivot(root, [0, 1.35, 0]);
      b.box(torso, [1.0, 1.1, 0.6], stone, [0, 0.55, 0]);
      b.box(torso, [0.36, 0.4, 0.04], glow, [0, 0.62, 0.3], true); // the light inside, through a crack in its chest
      b.box(torso, [1.1, 0.22, 0.66], dark, [0, 1.04, 0]); // shoulders
      const head = parts.head = b.pivot(torso, [0, 1.15, 0]);
      b.box(head, [0.56, 0.6, 0.56], stone, [0, 0.3, 0]);
      b.box(head, [0.4, 0.08, 0.04], 0x0c0e14, [0, 0.34, 0.29]); // the slit of its helm
      for (const sx of [-1, 1]) b.box(head, [0.1, 0.05, 0.03], glow, [sx * 0.1, 0.34, 0.3], true);
      for (const sx of [-1, 1]) {
        const arm = b.pivot(torso, [sx * 0.65, 1.0, 0]);
        b.box(arm, [0.32, 1.15, 0.32], stone, [0, -0.55, 0]);
        b.box(arm, [0.4, 0.34, 0.4], dark, [0, -1.2, 0]); // great stone fists
        parts.arms.push(arm);
        const leg = b.pivot(root, [sx * 0.26, 1.35, 0]);
        b.box(leg, [0.36, 1.35, 0.4], dark, [0, -0.67, 0]);
        parts.legs.push(leg);
      }
      return parts;
    },
  },
  // a glimmer snail creeps over the glowmoss, its shell lit from within
  snail: {
    w: 0.4, h: 0.35, speed: 0.25, fleeSpeed: 0.5, sink: 0, stride: 6, legSwing: 0,
    group: [1, 2], cap: 5, avoidWater: true, grazes: false, cave: true,
    build(b, root) {
      const body = 0xb8c8b0, shell = 0x2a7a70, glow = 0x7affe0;
      const parts = { legs: [] };
      const torso = parts.torso = b.pivot(root, [0, 0, 0]);
      b.box(torso, [0.16, 0.08, 0.5], body, [0, 0.04, 0.02]);
      b.box(torso, [0.26, 0.26, 0.28], shell, [0, 0.2, -0.06]);
      b.box(torso, [0.27, 0.12, 0.12], glow, [0, 0.22, -0.06], true); // the light in its shell
      const head = parts.head = b.pivot(torso, [0, 0.08, 0.24]);
      for (const sx of [-1, 1]) b.box(head, [0.02, 0.14, 0.02], body, [sx * 0.04, 0.07, 0.02]);
      return parts;
    },
  },
  olm: {
    w: 0.25, h: 0.12, speed: 0.6, fleeSpeed: 1.8, sink: 0.06, stride: 16, legSwing: 0.6,
    group: [1, 2], cap: 4, avoidWater: false, grazes: false, cave: true,
    build(b, root) {
      const skin = 0xf0c8c0, gill = 0xe87890;
      const parts = { legs: [] };
      const torso = parts.torso = b.pivot(root, [0, 0, 0]);
      b.box(torso, [0.1, 0.07, 0.34], skin, [0, 0.06, 0]);
      const head = parts.head = b.pivot(torso, [0, 0.06, 0.17]);
      b.box(head, [0.1, 0.06, 0.12], skin, [0, 0, 0.06]);
      for (const sx of [-1, 1]) for (const k of [0, 1]) b.box(head, [0.05, 0.015, 0.015], gill, [sx * (0.07 + k * 0.01), 0.01 + k * 0.025, 0.0]); // frilly gills
      const tail = b.pivot(torso, [0, 0.06, -0.17]);
      b.box(tail, [0.06, 0.06, 0.18], skin, [0, 0, -0.09]);
      parts.tailSegments = [tail];
      for (const [x, z] of [[-0.07, 0.1], [0.07, 0.1], [-0.07, -0.1], [0.07, -0.1]]) {
        const leg = b.pivot(torso, [x, 0.04, z]);
        b.box(leg, [0.06, 0.02, 0.025], skin, [Math.sign(x) * 0.02, -0.02, 0]);
        parts.legs.push(leg);
      }
      return parts;
    },
  },
  // ---------- (R4) the Hush's creatures (spawned there only: see trySpawnHush) ----------
  // A mist moth flutters over the islands and the mist, drawn to anyone carrying lantern light. Tap one for a
  // shred of mistcloth (it needs a while to grow more).
  mistmoth: {
    w: 0.7, h: 0.4, speed: 1.1, fleeSpeed: 3.2, sink: 0, stride: 20, legSwing: 0, flies: true, hush: true,
    group: [1, 3], cap: 6, grazes: false, name: 'Mist Moth',
    build(b, root) {
      const body = 0xd8d0ee, wing = 0xeeeaff, vein = 0xb4a8e0, eye = 0x8a7ad8;
      const parts = { legs: [], wings: [] };
      parts.torso = b.pivot(root, [0, 0, 0]);
      b.box(root, [0.12, 0.12, 0.36], body, [0, 0.2, 0]);
      const head = parts.head = b.pivot(root, [0, 0.22, 0.18]);
      b.box(head, [0.12, 0.1, 0.08], body, [0, 0, 0.03]);
      for (const sx of [-1, 1]) {
        b.box(head, [0.03, 0.03, 0.02], eye, [sx * 0.04, 0.02, 0.07], true);
        b.box(head, [0.015, 0.015, 0.16], vein, [sx * 0.04, 0.07, 0.12]);
        const w = b.pivot(root, [sx * 0.06, 0.24, 0]);
        b.box(w, [0.42, 0.015, 0.4], wing, [sx * 0.22, 0, 0], true);
        b.box(w, [0.3, 0.02, 0.04], vein, [sx * 0.2, 0, 0.06]);
        parts.wings.push(w);
      }
      return parts;
    },
  },
  // A driftback is a great slow jelly that floats between the islands. Offer it a lantern pod and it lets you ride:
  // it drifts the way you face (look up to rise, down to sink), and waits in the air when you get off.
  driftback: {
    w: 1.6, h: 1.1, speed: 0.5, fleeSpeed: 1.2, sink: 0, stride: 3, legSwing: 0, flies: true, floats: true, hush: true,
    group: [1, 2], cap: 3, grazes: false, seat: 1.15, name: 'Driftback',
    build(b, root) {
      const bell = 0x7a88c0, rim = 0xa8b4e0, glow = 0xf0e0a0, frond = 0x8a98d8;
      const parts = { legs: [], fronds: [] };
      const torso = parts.torso = b.pivot(root, [0, 0.35, 0]);
      b.box(torso, [1.5, 0.55, 1.5], bell, [0, 0.4, 0], true); // (it glows softly all over)
      b.box(torso, [1.1, 0.25, 1.1], bell, [0, 0.78, 0], true);
      b.box(torso, [1.62, 0.12, 1.62], rim, [0, 0.12, 0], true);
      b.box(torso, [0.5, 0.3, 0.5], glow, [0, 0.42, 0], true); // the light in its middle
      for (const [x, z] of [[-0.55, -0.55], [0.55, -0.55], [-0.55, 0.55], [0.55, 0.55], [0, 0.6], [0, -0.6]]) {
        const f = b.pivot(torso, [x, 0.06, z]);
        b.box(f, [0.08, 0.7, 0.08], frond, [0, -0.35, 0]);
        parts.fronds.push(f);
      }
      parts.head = b.pivot(torso, [0, 0.4, 0.7]);
      for (const sx of [-1, 1]) b.box(parts.head, [0.08, 0.08, 0.04], 0x3a3a6a, [sx * 0.25, 0, 0.06]);
      return parts;
    },
  },
  // An echo is a pale copy of you that walks where you walked a few seconds ago, and swings where you swung. Stand
  // where you were and it catches you; step aside and it passes harmlessly. They come out in the dim half.
  echo: {
    w: 0.6, h: 1.8, speed: 0, chaseSpeed: 0, fleeSpeed: 0, sink: 1, stride: 8, legSwing: 0.6, hostile: true, hush: true, echo: true, noBurn: true, shadow: true,
    hp: 10, damage: 4, reach: 1.3, attackEvery: 0.8, weight: 0, cap: 3, name: 'Echo', cause: 'An echo of you caught you where you\'d been.',
    drops: () => [],
    build(b, root) {
      const pale = 0xa8a4c4, dim = 0x7e78a2, eye = 0xf8f4ff; // (it glows faintly: a pale shape in the dim)
      const parts = { legs: [], arms: [] };
      const torso = parts.torso = b.pivot(root, [0, 0.9, 0]);
      b.box(torso, [0.5, 0.75, 0.28], pale, [0, 0.37, 0], true);
      const head = parts.head = b.pivot(torso, [0, 0.75, 0]);
      b.box(head, [0.42, 0.42, 0.42], pale, [0, 0.21, 0], true);
      for (const sx of [-1, 1]) b.box(head, [0.08, 0.05, 0.02], eye, [sx * 0.1, 0.22, 0.22], true);
      for (const sx of [-1, 1]) {
        const arm = b.pivot(torso, [sx * 0.33, 0.7, 0]);
        b.box(arm, [0.16, 0.7, 0.16], dim, [0, -0.33, 0], true);
        parts.arms.push(arm);
        const leg = b.pivot(root, [sx * 0.12, 0.9, 0]);
        b.box(leg, [0.2, 0.9, 0.22], dim, [0, -0.45, 0], true);
        parts.legs.push(leg);
      }
      return parts;
    },
  },
  // A hushwing is a wide, pale ray that glides over the gaps in the dim half. It circles above you, then swoops: what
  // it hits, it sweeps off its feet, and over an edge that's a long way down.
  hushwing: {
    w: 1.8, h: 0.4, speed: 2.5, chaseSpeed: 9, fleeSpeed: 6, sink: 0, stride: 3, legSwing: 0, flies: true, hostile: true, hush: true, noBurn: true,
    hp: 12, damage: 3, reach: 1.5, attackEvery: 1, weight: 0, cap: 2, name: 'Hushwing', cause: 'A hushwing swept you away.',
    drops: () => (Math.random() < 0.5 ? [[MISTCLOTH, 1]] : []),
    build(b, root) {
      const top = 0x6a6290, under = 0xc8c0e8, eye = 0xf0d48a;
      const parts = { legs: [], wings: [] };
      parts.torso = b.pivot(root, [0, 0.2, 0]);
      b.box(parts.torso, [0.5, 0.2, 1.0], top, [0, 0, 0]);
      b.box(parts.torso, [0.48, 0.04, 0.98], under, [0, -0.11, 0]);
      parts.head = b.pivot(parts.torso, [0, 0, 0.5]);
      for (const sx of [-1, 1]) b.box(parts.head, [0.06, 0.06, 0.04], eye, [sx * 0.14, 0.06, 0.02], true);
      for (const sx of [-1, 1]) {
        const w = b.pivot(parts.torso, [sx * 0.25, 0, 0]);
        b.box(w, [0.7, 0.06, 0.8], top, [sx * 0.35, 0, 0]);
        b.box(w, [0.35, 0.05, 0.4], top, [sx * 0.78, 0, -0.1]);
        parts.wings.push(w);
      }
      const tail = b.pivot(parts.torso, [0, 0, -0.5]);
      b.box(tail, [0.06, 0.06, 0.9], top, [0, 0, -0.45]);
      parts.tail = tail;
      return parts;
    },
  },
  // (R5) A star mote: a speck of the star's light, drifting over the islands in the dim half. It shies away from you;
  // catch it in a glass jar.
  starmote: {
    w: 0.35, h: 0.35, speed: 0.9, fleeSpeed: 2.4, sink: 0, stride: 20, legSwing: 0, flies: true, hush: true, mote: true,
    group: [1, 1], cap: 3, grazes: false, name: 'Star Mote',
    build(b, root) {
      const parts = { legs: [] };
      const t = parts.torso = b.pivot(root, [0, 0.17, 0]);
      b.box(t, [0.16, 0.16, 0.16], 0xffffff, [0, 0, 0], true);
      for (const s of [[0.34, 0.04, 0.04], [0.04, 0.34, 0.04], [0.04, 0.04, 0.34]]) b.box(t, s, 0xd8e0ff, [0, 0, 0], true); // (its rays)
      parts.head = b.pivot(t, [0, 0, 0]);
      return parts;
    },
  },
  // (R5) The Unlit: the shadow the star's light left behind. A hollow figure, dark where everything else is bright, edged
  // with a thin pale light. It splits off shades of itself, pulls the light out of lamps near it to heal, and at the
  // last calls the mist up over the Landing (see the Vigil in main.js).
  unlit: {
    w: 1.2, h: 3.4, speed: 1.2, chaseSpeed: 3.1, fleeSpeed: 3, sink: 2, stride: 2.6, legSwing: 0.35,
    avoidWater: false, hostile: true, boss: true, noBurn: true, vigil: true, shadow: true, hush: true, hp: 520, damage: 9, reach: 2.6, attackEvery: 1.4, weight: 0, heavy: true,
    name: 'The Unlit', cause: 'The Unlit put out your light.',
    drops: () => [[GLEAM_INGOT, 8], [STAR_MOTE, 2]],
    build(b, root) {
      const dark = 0x030206, edge = 0xe8ecff, eye = 0xffffff;
      const parts = { legs: [], arms: [] };
      const torso = parts.torso = b.pivot(root, [0, 1.6, 0]);
      b.box(torso, [1.0, 1.3, 0.5], dark, [0, 0.65, 0]);
      for (const sx of [-1, 1]) b.box(torso, [0.04, 1.3, 0.52], edge, [sx * 0.52, 0.65, 0], true); // (its pale outline)
      b.box(torso, [1.04, 0.04, 0.52], edge, [0, 1.3, 0], true);
      const head = parts.head = b.pivot(torso, [0, 1.32, 0]);
      b.box(head, [0.56, 0.62, 0.5], dark, [0, 0.31, 0]);
      b.box(head, [0.6, 0.04, 0.52], edge, [0, 0.64, 0], true);
      for (const sx of [-1, 1]) b.box(head, [0.14, 0.04, 0.02], eye, [sx * 0.13, 0.34, 0.26], true);
      for (const sx of [-1, 1]) {
        const arm = b.pivot(torso, [sx * 0.66, 1.2, 0]);
        b.box(arm, [0.24, 1.6, 0.24], dark, [0, -0.8, 0]);
        b.box(arm, [0.26, 0.04, 0.26], edge, [0, -1.6, 0], true);
        parts.arms.push(arm);
        const leg = b.pivot(root, [sx * 0.28, 1.6, 0]);
        b.box(leg, [0.32, 1.6, 0.32], dark, [0, -0.8, 0]);
        b.box(leg, [0.04, 1.6, 0.34], edge, [sx * 0.17, -0.8, 0], true);
        parts.legs.push(leg);
      }
      return parts;
    },
  },
  // its shades: small dark copies of it that run at you
  // (F6) The Bellwarden: a drowned bronze bell the size of a hut, hanging in a sunken temple, with a body of chains and
  // weed below it. It doesn't walk: main.js hangs it, tolls it and sweeps its chains (see tickBellwarden).
  bellwarden: {
    w: 2.6, h: 3.6, speed: 0, chaseSpeed: 0, fleeSpeed: 0, sink: 0, stride: 4, legSwing: 0,
    avoidWater: false, hostile: true, boss: true, noBurn: true, flies: true, hp: 300, damage: 0, reach: 0, attackEvery: 99, weight: 0, heavy: true,
    name: 'The Bellwarden', cause: 'The Bellwarden tolled you down.',
    drops: () => [[BELL_CLAPPER, 1], [BRONZE_BELL, 1]],
    build(b, root) {
      const bronze = 0xa8743c, green = 0x4f9a80, dark = 0x2a2620, chain = 0x5a5f66, weed = 0x3d6b3a;
      const parts = { legs: [], arms: [], drift: true };
      const torso = parts.torso = b.pivot(root, [0, 3.6, 0]); // (it swings from the top)
      b.box(torso, [0.5, 0.4, 0.5], chain, [0, -0.1, 0]);
      b.box(torso, [1.4, 0.5, 1.4], bronze, [0, -0.5, 0]);
      b.box(torso, [2.0, 1.0, 2.0], bronze, [0, -1.2, 0]);
      b.box(torso, [2.5, 0.8, 2.5], bronze, [0, -2.0, 0]);
      b.box(torso, [2.7, 0.25, 2.7], green, [0, -2.45, 0]); // its lip, gone green
      for (const [x, z] of [[0.9, 0.5], [-0.7, -0.9], [0.2, 1.1]]) b.box(torso, [0.5, 0.3, 0.06], green, [x, -1.4, z]);
      b.box(torso, [2.2, 0.1, 2.2], dark, [0, -2.6, 0]); // the dark mouth
      const head = parts.head = b.pivot(torso, [0, -2.9, 0]);
      parts.clapper = b.box(head, [0.5, 0.7, 0.5], 0xd6a860, [0, -0.2, 0], true); // the clapper, glinting
      for (let k = 0; k < 6; k++) { // chains and weed trailing below: its arms, that sweep
        const a = (k / 6) * Math.PI * 2, arm = b.pivot(torso, [Math.cos(a) * 1.0, -2.5, Math.sin(a) * 1.0]);
        b.box(arm, [0.16, 1.6, 0.16], k % 2 ? chain : weed, [0, -0.8, 0]);
        b.box(arm, [0.3, 0.3, 0.3], chain, [0, -1.65, 0]);
        parts.arms.push(arm);
      }
      return parts;
    },
  },
  // (F6) The Squall: a creature of cloud round a crackling core, that comes for a sky island in a thunderstorm. It can
  // only be hurt while its core is lit (just after it throws lightning: see tickSquall), and splits below a third.
  squall: {
    w: 2.2, h: 2.4, speed: 2.2, chaseSpeed: 3.4, fleeSpeed: 3.4, sink: 0, stride: 3, legSwing: 0,
    avoidWater: false, hostile: true, boss: true, noBurn: true, flies: true, shielded: true, hp: 240, damage: 3, reach: 2.2, attackEvery: 1.6, weight: 0, heavy: true,
    name: 'The Squall', cause: 'The Squall threw you to the wind.',
    drops: () => [[STORM_CORE, 1], [WEATHER_CHARM, 1]],
    build(b, root) {
      const cloud = 0xc8ccd6, grey = 0x8a90a0, dark = 0x5a6070;
      const parts = { legs: [], arms: [], drift: true };
      const torso = parts.torso = b.pivot(root, [0, 1.2, 0]);
      for (const [w, h, d, x, y, z, c] of [[2.0, 1.0, 1.6, 0, 0, 0, grey], [1.4, 0.9, 1.4, 0.6, 0.5, 0.2, cloud], [1.5, 0.8, 1.2, -0.6, 0.4, -0.2, cloud], [1.1, 0.7, 1.0, 0, 0.9, 0, cloud], [1.6, 0.6, 1.2, 0, -0.6, 0.1, dark]]) b.box(torso, [w, h, d], c, [x, y, z]);
      const head = parts.head = b.pivot(torso, [0, 0.1, 0.75]);
      for (const sx of [-1, 1]) b.box(head, [0.22, 0.12, 0.06], 0xf4f6ff, [sx * 0.35, 0.1, 0.06], true); // eyes of light
      parts.coreDark = b.box(torso, [0.5, 0.5, 0.5], 0x30344a, [0, 0, 0.62]);
      parts.core = b.box(torso, [0.56, 0.56, 0.56], 0xfaf6b0, [0, 0, 0.62], true);
      parts.core.visible = false;
      for (let k = 0; k < 4; k++) { const arm = b.pivot(torso, [(k % 2 ? 1 : -1) * 1.1, -0.4, k < 2 ? 0.4 : -0.4]); b.box(arm, [0.4, 0.9, 0.4], grey, [0, -0.45, 0]); parts.arms.push(arm); }
      return parts;
    },
  },
  squallet: {
    w: 0.8, h: 0.9, speed: 2.6, chaseSpeed: 4, fleeSpeed: 4, sink: 0, stride: 6, legSwing: 0,
    avoidWater: false, hostile: true, summoned: true, flies: true, noBurn: true, hp: 20, damage: 2, reach: 1.4, attackEvery: 1.2, weight: 0, cap: 6,
    name: 'Little Squall', cause: 'A little squall caught you.',
    drops: () => [],
    build(b, root) { const p = SPECIES.squall.build(b, root); p.core.visible = true; p.coreDark.visible = false; return p; },
    scale: 0.4,
  },
  unlitshade: {
    w: 0.6, h: 1.6, speed: 1.4, chaseSpeed: 3.8, fleeSpeed: 3.8, sink: 0.7, stride: 10, legSwing: 0.7,
    avoidWater: false, hostile: true, hush: true, shadow: true, vigil: true, hp: 16, damage: 4, reach: 1.4, attackEvery: 0.9, weight: 0, cap: 6,
    name: 'Shade of the Unlit', cause: 'A shade of the Unlit caught you.',
    drops: () => [],
    build(b, root) { return SPECIES.unlit.build(b, root); },
    scale: 0.47,
  },
  // The Quiet One stands, tall and still, at the edge of an island. It never speaks: it holds out pictures of what it
  // will give, and what it wants for it.
  quietone: {
    w: 0.6, h: 2.6, speed: 0, fleeSpeed: 0, sink: 1, stride: 2, legSwing: 0, trader: true, quiet: true, hush: true,
    avoidWater: true, grazes: false, name: 'The Quiet One',
    build(b, root) {
      const robe = 0x3a3458, hem = 0xd8d0ee, face = 0x1a1828, eye = 0xf0d48a;
      const parts = { legs: [], arms: [] };
      const torso = parts.torso = b.pivot(root, [0, 0, 0]);
      b.box(torso, [0.62, 1.9, 0.44], robe, [0, 0.95, 0]); // a long robe to the ground
      b.box(torso, [0.64, 0.1, 0.46], hem, [0, 0.05, 0]);
      const head = parts.head = b.pivot(torso, [0, 1.9, 0]);
      b.box(head, [0.46, 0.62, 0.46], robe, [0, 0.31, 0]); // a tall hood
      b.box(head, [0.32, 0.4, 0.04], face, [0, 0.26, 0.22]);
      for (const sx of [-1, 1]) b.box(head, [0.06, 0.04, 0.02], eye, [sx * 0.08, 0.32, 0.25], true);
      for (const sx of [-1, 1]) {
        const arm = b.pivot(torso, [sx * 0.37, 1.8, 0]);
        b.box(arm, [0.14, 1.1, 0.16], robe, [0, -0.55, 0]);
        parts.arms.push(arm);
      }
      parts.legs = [b.pivot(root, [-0.1, 0, 0]), b.pivot(root, [0.1, 0, 0])];
      return parts;
    },
  },
};

// Breeding: what each animal can be fed to look for a mate. Two of a kind that have both been fed find each
// other and have a young one, which grows up over GROW_TIME; then they need BREED_REST before they'll breed
// again. They won't when there are already CROWD of their kind close by.
const BREED_FOOD = { duck: [SEEDS], buffalo: [WHEAT], alpaca: [WHEAT], yak: [WHEAT], camel: [WHEAT], newt: [BERRIES], chicken: [SEEDS], pig: [BERRIES, WHEAT], deer: [BERRIES], horse: [APPLE, CARROT, SUGAR] };
export const HORSE_TREATS = [APPLE, CARROT, SUGAR];
for (const [k, f] of Object.entries(BREED_FOOD)) SPECIES[k].breeds = f;
SPECIES.wolf.breeds = SPECIES.wolf.tames;
SPECIES.cat.breeds = SPECIES.cat.tames;
export const LOVE_TIME = 30, BREED_REST = 300, GROW_TIME = 300, CROWD = 12;
let heartTexture = null;
function heartSprite() {
  if (!heartTexture) {
    const c = document.createElement('canvas');
    c.width = c.height = 16;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#ff4a7a';
    for (const [x, y, w] of [[3, 3, 4], [9, 3, 4], [2, 4, 12], [2, 5, 12], [2, 6, 12], [3, 7, 10], [4, 8, 8], [5, 9, 6], [6, 10, 4], [7, 11, 2]]) ctx.fillRect(x, y, w, 1);
    ctx.fillStyle = '#ffc0d0'; ctx.fillRect(4, 4, 2, 1);
    heartTexture = new THREE.CanvasTexture(c);
    heartTexture.magFilter = THREE.NearestFilter;
  }
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: heartTexture, transparent: true, depthWrite: false }));
  sp.scale.set(0.35, 0.35, 0.35);
  return sp;
}

// (v50 polish) A creature's model on its own, for something that only stands there (the animal between a
// village wagon's shafts): box() adds to it, dispose() lets it go.
export function creatureModel(kind, opts = {}) {
  const material = new THREE.MeshBasicMaterial({ vertexColors: true }), glow = new THREE.MeshBasicMaterial({ vertexColors: true });
  glow.userData.ptGlow = true;
  const b = new Builder(material, glow), root = new THREE.Group(), parts = SPECIES[kind].build(b, root, opts);
  b.merge(root, parts);
  return {
    root, parts, material, box: (...a) => b.box(...a),
    dispose(scene) { scene.remove(root); for (const g of b.geometries) g.dispose(); material.dispose(); glow.dispose(); },
  };
}
export const MOB_KINDS = Object.keys(SPECIES);
export { SPECIES };
export const PROFESSIONS = ['farmer', 'smith', 'fisher', 'cleric']; // (the trades in the old villages)
// v50 (villages stage 3): in the new villages each grown-up has a job, most of them at one of its buildings:
export const WORK_JOBS = { church: 'cleric', smithy: 'blacksmith', railsmith: 'railsmith', machine: 'mechanic' };
export const JOB_NAMES = { farmer: 'Farmer', smith: 'Smith', fisher: 'Fisher', cleric: 'Cleric', blacksmith: 'Blacksmith', railsmith: 'Railsmith', mechanic: 'Mechanic', cook: 'Cook', innkeeper: 'Innkeeper', harbourmaster: 'Harbourmaster' };
const GUARDS = { hamlet: 0, village: 1, town: 2, city: 4 };
export const CHILD_TIME = 2 * 12 * 60; // seconds (two days) a child spends about the village before it's grown up
// (v50 stage 4) night raids: how many waves come at a village of each size, and how many creatures in the first
const RAID_WAVES = { village: 2, town: 3, city: 3 }, RAID_FIRST = { village: 3, town: 4, city: 5 };
const RAID_KINDS = ['gloomling', 'gloomling', 'gloomling', 'mossback', 'thornspitter'];
const GUARD_HP = 40;
const MAX_ABOUT = 12; // never more villagers (not counting guards) about at once
// Everyone who lives in a village, in a fixed order (so the same people come out each time): guards first,
// then whoever sleeps in each bed of each house. Each is { i, role: 'guard'|'adult'|'child', sex: 'm'|'f',
// job, house, work: { x, z, r } | null }. A child has a job waiting for it when it grows up.
export function villageFolk(v, grown) {
  // (v50 stage 4: a house the village builds fills a bed at a time, so who lives there changes with `moved` too)
  const sig = `${v.houses.length}:${v.houses.reduce((t, h) => t + (h.moved ?? 99), 0)}:${v.tavernSpot ? 1 : 0}:${v.houses.filter((h) => h.owned).length}`;
  if (v.folk && v.folkFor === sig) return v.folk;
  const was = v.folk;
  const hash = (i, k) => { let h = (v.x * 73856093) ^ (v.z * 19349663) ^ (i * 83492791) ^ (k * 2654435761); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const folk = [];
  const add = (o) => { const i = folk.length; folk.push({ i, sex: hash(i, 1) < 0.5 ? 'm' : 'f', work: null, house: null, ...o }); };
  if (v.layout !== 2) {
    // the old villages: one more than there are houses, up to 5 and then one a house (never more than 12)
    const n = v.houses.length ? Math.min(MAX_ABOUT, 5 + Math.max(0, v.houses.length - 5), v.houses.length + 1) : 0;
    for (let i = 0; i < n; i++) add({ role: i >= 4 && hash(i, 2) < 0.25 ? 'child' : 'adult', job: PROFESSIONS[i] ?? PROFESSIONS[Math.floor(hash(i, 3) * 4)], house: v.houses[i % v.houses.length] });
  } else {
    const at = (x, z, r) => ({ x: x + 0.5, z: z + 0.5, r });
    const jobs = [...v.works.filter((w) => WORK_JOBS[w.kind]).map((w) => ({ job: WORK_JOBS[w.kind], work: at(w.x + w.door[0] * 2, w.z + w.door[1] * 2, 2.5) })),
      ...v.farms.map((f) => ({ job: 'farmer', work: at(f.x, f.z, 3) })),
      ...v.stalls.slice(0, Math.ceil(v.stalls.length / 2)).map((s) => ({ job: 'cook', work: at(s.x + s.face[0] * 2, s.z + s.face[1] * 2, 2) })),
      { job: 'fisher', work: null }];
    // guards keep watch from the towers, the gates and the square
    const posts = [...(v.buildings ?? []).filter((b) => b.kind === 'tower').map((b) => at(b.x + b.face[0] * 4, b.z + b.face[1] * 4, 3)),
      ...(v.walls?.gates ?? []).map((g) => at(g.x - g.dir[0] * 3, g.z - g.dir[1] * 3, 3)), at(v.x + 3, v.z + 3, 5)];
    v.posts = posts;
    for (let i = 0; i < (GUARDS[v.size] ?? 0); i++) add({ role: 'guard', job: 'guard', work: posts[i % posts.length] });
    let j = 0;
    for (const hs of v.houses) {
      (hs.beds?.length ? hs.beds : [0]).slice(0, hs.moved ?? 99).forEach((_, b) => {
        // the second bed in a house is a child's, now and then (in the villages that have room to grow)
        const child = b > 0 && hash(folk.length, 2) < 0.45;
        // (once every job is taken, the rest farm the fields or go fishing)
        const farms = jobs.filter((o) => o.job === 'farmer'), fisher = jobs.at(-1), r = hash(folk.length, 4);
        const w = j < jobs.length ? jobs[j] : r < 0.5 || !farms.length ? fisher : farms[Math.floor((r - 0.5) * 2 * farms.length)];
        j++;
        add({ role: child ? 'child' : 'adult', job: w.job, work: w.work, house: hs });
      });
    }
  }
  // (v50 polish) a village with a tavern has an innkeeper, behind the bar from morning till late (last, so the
  // others keep their places in the list)
  if (v.tavernSpot) add({ role: 'adult', job: 'innkeeper', keeper: true, work: v.tavernSpot });
  // (gaps B) whoever lived in a house you've bought has moved in with the neighbours
  const spare = v.houses.filter((h) => !h.owned);
  for (const f of folk) if (f.house?.owned) f.house = spare.length ? spare[f.i % spare.length] : null;
  for (const f of folk) {
    if (f.role === 'child' && grown?.includes(f.i)) f.role = 'adult';
    const o = was?.[f.i]; // (the same person as before: keep how far a child has grown, and a guard's wounds)
    if (o) { if (o.youth != null && f.role === 'child') f.youth = o.youth; if (o.wounded) f.wounded = o.wounded; }
  }
  v.folk = folk; v.folkFor = sig;
  return folk;
}
const HOSTILE_KINDS = MOB_KINDS.filter((k) => SPECIES[k].hostile && !SPECIES[k].boss && !SPECIES[k].deep && !SPECIES[k].hush && !SPECIES[k].summoned);
// (next Cb2) what comes out in the deep: its own creatures, and the gloomlings and spiders that creep down there too
const DEEP_KINDS = [...MOB_KINDS.filter((k) => SPECIES[k].hostile && !SPECIES[k].boss && SPECIES[k].deep), 'gloomling', 'spider'];
const SURFACE_KINDS = HOSTILE_KINDS.filter((k) => !SPECIES[k].caveOnly);
const ANIMAL_CAP = MAX_MOBS;

// How night creatures behave at each difficulty:
//   cap: most at once; dmg: damage multiplier; sight: how far they notice you (0 = only if you
//   attack them); speed: movement and attack-rate multiplier; minDist: closest they can appear.
// (E6) How far a tame wolf has got with a skill (guard, herd or track), from its practice: 0 (not yet) to 3.
export const WOLF_LEVELS = [3, 10, 25];
export const wolfLevel = (xp) => WOLF_LEVELS.filter((t) => (xp ?? 0) >= t).length;

export const DIFFICULTY = {
  peaceful: { name: 'Peaceful', cap: 6, dmg: 0.5, sight: 0, speed: 0.9, minDist: 20,
    about: 'Night creatures still roam, but leave you alone unless you attack them.' },
  worrying: { name: 'Worrying', cap: 6, dmg: 0.6, sight: 14, speed: 0.9, minDist: 20,
    about: 'Easy: a few creatures come out at night and only notice you up close.' },
  scary: { name: 'Scary', cap: 12, dmg: 1.2, sight: 22, speed: 1.05, minDist: 16,
    about: 'Hard: more creatures, sharper eyes, harder hits.' },
  terrifying: { name: 'Terrifying', cap: 18, dmg: 1.8, sight: 30, speed: 1.2, minDist: 12,
    about: 'Nightmare: they swarm the dark and hunt you from far away.' },
};
export const DIFFICULTY_ORDER = ['peaceful', 'worrying', 'scary', 'terrifying'];

class Mob {
  constructor(kind, x, y, z, opts = {}) {
    this.profession = opts.profession;
    this.role = opts.role; this.sex = opts.sex; // (villagers: 'guard', 'adult' or 'child'; 'm' or 'f')
    this.kind = kind;
    this.spec = SPECIES[kind];
    this.pos = new THREE.Vector3(x, y, z);
    this.vel = new THREE.Vector3();
    this.kx = 0; this.kz = 0; // knockback
    this.yaw = rand(0, Math.PI * 2);
    this.heading = this.yaw;
    this.state = 'idle';
    this.timer = rand(0, 2);
    this.phase = 0;
    this.swing = 0; // leg swing amount, eased in and out
    this.headTilt = 0;
    this.onGround = false;
    this.inWater = false;
    this.flash = 0;
    this.soundTimer = rand(4, 20);
    this.shornFor = 0;
    this.featherFor = 0;
    this.slimeFor = 0;
    // night creatures
    this.hp = this.spec.hp ?? 0;
    this.angry = 0; // seconds left of hunting the player after being attacked
    this.attackCD = rand(0.5, 1.5);
    this.swingT = 0; // attack animation
    this.sees = false;
    this.seeTimer = 0;
    this.hunting = false;
    this.burn = 0; // dissolving in daylight
    this.dying = 0;
    this.material = new THREE.MeshBasicMaterial({ vertexColors: true });
    this.glowMaterial = new THREE.MeshBasicMaterial({ vertexColors: true });
    this.glowMaterial.userData.ptGlow = true; // (v46: it glows when path traced)
    const b = new Builder(this.material, this.glowMaterial);
    this.root = new THREE.Group();
    this.parts = this.spec.build(b, this.root, opts);
    b.merge(this.root, this.parts);
    this.coat = this.parts.coat; // passed on to its young
    if (this.spec.horse) {
      // how fast it gallops (blocks a second) and how high it jumps (blocks)
      this.gait = Math.min(12, Math.max(6, opts.gait ?? rand(7, 10)));
      this.leap = Math.min(2.6, Math.max(1, opts.leap ?? rand(1.1, 2)));
    }
    if (this.spec.lays) this.layFor = rand(this.spec.lays[1] * 0.3, this.spec.lays[2]);
    if (this.spec.scale) this.root.scale.setScalar(this.spec.scale); // ((R5) a shade is the Unlit, small)
    this.baseScale = this.root.scale.x;
    this.geometries = b.geometries;
  }

  // Make the model again (a child that has grown up, dressed for its job).
  rebuild(opts) {
    for (const g of this.geometries) g.dispose();
    this.root.clear();
    const b = new Builder(this.material, this.glowMaterial);
    this.parts = this.spec.build(b, this.root, opts);
    b.merge(this.root, this.parts);
    this.geometries = b.geometries;
    this.root.scale.setScalar(this.baseScale);
  }

  dispose(scene) {
    scene.remove(this.root);
    if (this.heart) { scene.remove(this.heart); this.heart.material.dispose(); this.heart = null; }
    for (const g of this.geometries) g.dispose();
    this.material.dispose();
    this.glowMaterial.dispose();
  }
}

export class MobManager {
  constructor(scene, sound) {
    this.scene = scene;
    this.sound = sound;
    this.mobs = [];
    this.world = null;
    this.spawnTimer = 0;
    this.hostileTimer = 0;
    this.onHurtPlayer = null; // (amount, cause, fromPos) when a creature hits the player
    this.onShoot = null; // (origin, dir, damage) when a thornspitter spits
    // v39 multiplayer: owns(x, z) says whether this game runs that part of the world (null playing alone).
    // Creatures elsewhere are puppets: drawn where the game that runs them says they are, with no mind of their own.
    this.owns = null;
    this.netId = 0; // your player number (who wins when two games both claim a creature)
    this.uidTag = Math.random().toString(36).slice(2, 7);
    this.uidN = 0;
    this.sentUids = new Set();
  }

  get animals() { return this.mobs.filter((m) => !m.spec.hostile).length; }
  get creatures() { return this.mobs.filter((m) => m.spec.hostile && !m.spec.boss).length; }

  // After the player respawns, creatures forget the grudge.
  calm() { for (const m of this.mobs) { m.angry = 0; m.hunting = false; } }

  reset(world) {
    for (const m of this.mobs) m.dispose(this.scene);
    this.mobs = [];
    this.world = world;
  }

  count(kind) {
    let n = 0;
    for (const m of this.mobs) if (m.kind === kind) n++;
    return n;
  }

  // ---------- spawning ----------

  // Top block of a column: { y, id }, or null under a tree (no spawning in canopies).
  surface(x, z) {
    const w = this.world;
    for (let y = H - 1; y > 0; y--) {
      const id = w.get(x, y, z);
      if (id === AIR) continue;
      if (isLeaves(id) || id === LOG) return null;
      return { y, id };
    }
    return null;
  }

  nearWater(x, y, z, r = 3) {
    for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
      if (this.world.isWater(x + dx, y, z + dz) || this.world.isWater(x + dx, y + 1, z + dz)) return true;
    }
    return false;
  }

  // Which animal (if any) would live at this column, and where its feet would go.
  habitat(x, z) {
    const s = this.surface(x, z);
    if (!s) return null;
    if (s.id === WATER) return { kinds: ['duck'], y: s.y + 0.875 - SPECIES.duck.sink, water: true };
    const y = s.y + 1;
    if (s.id === SNOW_GRASS || s.id === SNOW) return { kinds: ['yak', 'yak', 'alpaca', 'wolf'], y }; // the shaggy ones like the cold, yaks most of all
    if (s.id === DRY_GRASS) return { kinds: ['horse', 'horse', 'buffalo', 'buffalo', 'buffalo'], y }; // (gaps A) herds roam the steppe
    if (s.id === RED_SAND) return Math.random() < 0.3 ? { kinds: ['camel'], y } : null;
    if (s.id === MUD) return { kinds: ['duck', 'newt', 'newt'], y };
    if (s.id !== GRASS && s.id !== SAND && s.id !== DIRT) return null;
    if (s.id === SAND && s.y > SEA_LEVEL + 1 && !this.nearWater(x, s.y, z) && this.world.generator.biomeAt(x, z) === 'desert') return { kinds: ['camel'], y };
    if (s.id === SAND && s.y <= SEA_LEVEL + 1 && this.nearWater(x, s.y, z)) return { kinds: ['crab', 'crab', 'duck'], y }; // (F5) the shore
    if (this.nearWater(x, s.y, z)) return { kinds: ['duck', 'newt'], y };
    if (s.id !== GRASS) return null;
    if (s.y >= SEA_LEVEL + 12) return { kinds: ['alpaca', 'yak', 'yak'], y };
    if (s.y >= SEA_LEVEL + 2 && this.world.generator.surfaceLand?.(x, z, s.y) === 'forest') return { kinds: ['deer', 'deer', 'deer', 'pig', 'wolf'], y }; // (gaps A) deer in the old forests
    if (s.y >= SEA_LEVEL + 2) return { kinds: ['buffalo', 'buffalo', 'chicken', 'chicken', 'pig', 'cat', 'deer', 'deer', 'horse', 'horse'], y };
    return null;
  }

  // Is the animal's whole collision box (centred on (x, z), feet at y) free of solid blocks?
  hasRoom(kind, x, y, z) {
    const w = this.world, hw = SPECIES[kind].w / 2, h = SPECIES[kind].h;
    for (let by = Math.floor(y); by <= Math.floor(y + h - 1e-6); by++)
      for (let bz = Math.floor(z - hw); bz <= Math.floor(z + hw - 1e-6); bz++)
        for (let bx = Math.floor(x - hw); bx <= Math.floor(x + hw - 1e-6); bx++) {
          if (w.isSolid(bx, by, bz)) return false;
        }
    return true;
  }

  // Where an animal standing on column (x, z) at height y fits: the middle of the block, or (for the big ones that
  // overlap the blocks around) nudged onto one of its edges or corners. null if nowhere does.
  fit(kind, x, y, z) {
    for (const [ox, oz] of [[0.5, 0.5], [0, 0.5], [1, 0.5], [0.5, 0], [0.5, 1], [0, 0], [1, 0], [0, 1], [1, 1]]) {
      if (this.hasRoom(kind, x + ox, y, z + oz)) return [x + ox, z + oz];
      if (SPECIES[kind].w <= 1) return null; // anything narrower fits in the middle or not at all
    }
    return null;
  }

  trySpawn(player) {
    if (this.animals >= ANIMAL_CAP) return;
    const w = this.world;
    const far = Math.max(SPAWN_MIN_DIST + 8, w.renderDistance * 16 - 8);
    const a = rand(0, Math.PI * 2), d = rand(SPAWN_MIN_DIST, far);
    const x = Math.floor(player.pos.x + Math.cos(a) * d), z = Math.floor(player.pos.z + Math.sin(a) * d);
    if (!w.chunkAt(x, z) || (this.owns && !this.owns(x, z))) return;
    const hab = this.habitat(x, z);
    if (!hab) return;
    const kind = pick(hab.kinds);
    const spec = SPECIES[kind];
    if (this.count(kind) >= spec.cap) return;
    const n = Math.round(rand(spec.group[0], spec.group[1]));
    for (let i = 0; i < n && this.animals < ANIMAL_CAP && this.count(kind) < spec.cap; i++) {
      const gx = i ? x + Math.round(rand(-3, 3)) : x, gz = i ? z + Math.round(rand(-3, 3)) : z;
      if (!w.chunkAt(gx, gz)) continue;
      const h = i ? this.habitat(gx, gz) : hab;
      const at = h && h.kinds.includes(kind) && this.fit(kind, gx, h.y, gz);
      if (!at) continue;
      this.spawn(kind, at[0], h.y, at[1]);
    }
  }

  // Cave creatures: on bare stone (or gravel) floors well under a roof of rock, near you.
  trySpawnCave(player) {
    if (this.animals >= ANIMAL_CAP) return;
    const w = this.world, a = rand(0, Math.PI * 2), d = rand(8, 30);
    const x = Math.floor(player.pos.x + Math.cos(a) * d), z = Math.floor(player.pos.z + Math.sin(a) * d);
    const y0 = Math.floor(player.pos.y), deep = y0 < 0; // (next Cb: down in the deep layer, around you there)
    if (!w.chunkAt(x, z, y0) || (this.owns && !this.owns(x, z, y0))) return;
    const s = deep ? { y: 2 } : this.surface(x, z);
    for (let y = Math.min(y0 + 8, (s ? s.y : H) - 4); y > Math.max(w.minY + 2, y0 - 16); y--) {
      const floor = w.get(x, y - 1, z);
      if ((floor !== STONE && floor !== GRAVEL && floor !== DEEP_MOSS) || w.isSolid(x, y, z) || w.isSolid(x, y + 1, z) || w.isWater(x, y, z) || w.skyAt(x, y, z) > 0) continue;
      const wet = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dz]) => w.isWater(x + dx, y - 1, z + dz) || w.isWater(x + dx, y, z + dz));
      const kind = wet ? 'olm' : floor === DEEP_MOSS ? 'snail' : 'beetle';
      if (this.count(kind) < SPECIES[kind].cap && this.hasRoom(kind, x + 0.5, y, z + 0.5)) this.spawn(kind, x + 0.5, y, z + 0.5);
      return;
    }
  }

  spawnTrader(player) {
    const w = this.world;
    for (let k = 0; k < 12; k++) {
      const a = rand(0, Math.PI * 2), d = rand(10, 18);
      const x = Math.floor(player.pos.x + Math.cos(a) * d), z = Math.floor(player.pos.z + Math.sin(a) * d);
      if (!w.chunkAt(x, z) || (this.owns && !this.owns(x, z))) continue;
      const s = this.surface(x, z);
      if (!s || s.id === WATER || w.isWater(x, s.y, z) || !this.hasRoom('trader', x + 0.5, s.y + 1, z + 0.5)) continue;
      const m = this.spawn('trader', x + 0.5, s.y + 1, z + 0.5);
      m.leaveIn = 360;
      this.onTraderSpawn?.(m);
      return m;
    }
    return null;
  }

  // Villagers turn up around a village as you come near it, and stay close to home: each one of the village's
  // folk (see villageFolk), one at a time, at its own front door (a guard at its post). Only guards come out at night.
  spawnVillagers(player) {
    const w = this.world;
    const v = w.generator.nearestVillage(player.pos.x, player.pos.z, 1);
    if (!v || Math.hypot(v.x - player.pos.x, v.z - player.pos.z) > 80) return;
    if (this.owns && !this.owns(v.x, v.z)) return; // (the game nearest the village looks after its villagers)
    const folk = villageFolk(v, this.grownOf?.(v));
    const here = this.mobs.filter((m) => m.home === v), night = this.villagerNight();
    if (!night && !this.raid) for (const o of folk) o.wounded = false; // (patched up by day)
    const about = here.filter((m) => m.role !== 'guard').length;
    const f = folk.find((o) => !here.some((m) => m.folk === o.i) && !o.wounded && (o.role === 'guard' || o.keeper || (!night && about < MAX_ABOUT)));
    if (!f) return;
    const hs = f.house, p = f.role === 'guard' || f.keeper ? f.work : null;
    if (!hs && !p) return;
    const x = f.keeper ? Math.floor(p.x) : p ? Math.floor(p.x + rand(-1, 1)) : hs.x + hs.door[0] * 2 + Math.round(rand(-1, 1));
    const z = f.keeper ? Math.floor(p.z) : p ? Math.floor(p.z + rand(-1, 1)) : hs.z + hs.door[1] * 2 + Math.round(rand(-1, 1));
    if (!w.chunkAt(x, z)) return;
    const s = f.keeper ? { y: f.work.y - 1 } : this.surface(x, z); // (the innkeeper on the tavern's floor, not its roof)
    if (!s || w.isWater(x, s.y, z) || !this.hasRoom('villager', x + 0.5, s.y + 1, z + 0.5)) return;
    const m = this.spawn('villager', x + 0.5, s.y + 1, z + 0.5, { profession: f.role === 'adult' ? f.job : undefined, role: f.role, sex: f.sex });
    m.home = v; m.house = f.role === 'guard' || f.keeper ? null : hs; m.folk = f.i;
    if (f.role === 'guard') m.guardHp = GUARD_HP;
    if (f.role === 'child') { f.youth ??= CHILD_TIME * (0.4 + 0.6 * ((f.i * 0.618) % 1)); m.youth = f.youth; m.root.scale.setScalar(m.baseScale * childScale(m.youth)); }
    this.onVillagerSpawn?.(m);
    return m;
  }

  // A child about the village grows a little each second, and is grown up after CHILD_TIME: it takes up the
  // job waiting for it (and dresses for it).
  tickChild(m, dt) {
    const f = m.home?.folk?.[m.folk];
    m.youth = Math.max(0, m.youth - dt);
    if (f) f.youth = m.youth;
    m.root.scale.setScalar(m.baseScale * childScale(m.youth));
    if (m.youth > 0) return;
    m.role = 'adult';
    m.profession = f?.job ?? 'farmer';
    if (f) f.role = 'adult';
    m.trades = null;
    m.rebuild({ profession: m.profession, role: 'adult', sex: m.sex });
    this.onGrownUp?.(m);
  }

  // Where a villager means to be just now, and how far it wanders from there: its work by day (with a break
  // at noon, and the festival), otherwise the square. Children play about the square.
  anchorOf(m) {
    const v = m.home, f = v.folk?.[m.folk], h = this.hour ?? 12;
    // (v50 stage 4) one of them builds the village's new house, by day
    if (v.siteAt && v.siteAt.builder === m.folk && m.role === 'adult' && !this.festival && h >= 7 && h < 18) return v.siteAt;
    if (f?.keeper) return f.work; // (the innkeeper: always at the bar)
    if (f?.work && m.role !== 'child' && !this.festival && h >= 7.5 && h < 17 && (h < 12 || h >= 13)) return f.work;
    // (v50 polish) after work, some of them meet up outside the tavern before they go home
    if (v.tavernYard && m.role === 'adult' && h >= 17 && (m.folk ?? 0) % 3 === 0) return v.tavernYard;
    return { x: v.x + 0.5, z: v.z + 0.5, r: m.role === 'child' ? 10 : v.layout === 2 ? Math.min(20, v.radius * 0.5) : 16 };
  }

  // A guard walks the rounds of the village's posts, and goes for any night creature that comes near.
  thinkGuard(m, dt, player) {
    const v = m.home;
    m.attackCD = Math.max(0, (m.attackCD ?? 0) - dt);
    // (in a raid on its village, a guard goes for the raiders wherever they are in it)
    const raid = this.raid?.v === v;
    let target = null, best = raid ? (v.radius ?? 26) * 2 : 14;
    for (const o of this.mobs) {
      if (!o.spec.hostile || o.dying || o.puppet) continue;
      const d = Math.hypot(o.pos.x - m.pos.x, o.pos.z - m.pos.z);
      if (d < best && Math.hypot(o.pos.x - v.x, o.pos.z - v.z) < (v.radius ?? 26) + 8) { best = d; target = o; }
    }
    if (target) {
      m.state = 'chase';
      m.heading = Math.atan2(target.pos.x - m.pos.x, target.pos.z - m.pos.z);
      m.closeEnough = best < 1 + target.spec.w / 2;
      m.brisk = best > 8;
      if (best < 1.6 + target.spec.w / 2 && m.attackCD <= 0) {
        m.attackCD = 1;
        m.swingT = 0.3;
        this.hurt(target, 4, m.pos, true);
      }
      return;
    }
    if (m.state === 'chase') { m.state = 'idle'; m.timer = 1; }
    const posts = v.posts ?? [{ x: v.x + 0.5, z: v.z + 0.5, r: 5 }];
    m.post ??= posts[(m.folk ?? 0) % posts.length];
    const dx = m.post.x - m.pos.x, dz = m.post.z - m.pos.z;
    m.timer -= dt;
    m.brisk = Math.hypot(dx, dz) > 10;
    if (Math.hypot(dx, dz) > m.post.r) { m.state = 'walk'; m.heading = Math.atan2(dx, dz); return; }
    if (m.timer <= 0) {
      if (m.state === 'walk' || Math.random() < 0.3) { m.state = 'idle'; m.timer = rand(3, 8); }
      else { m.post = pick(posts); m.state = 'walk'; m.timer = 1; } // on to another post
    }
  }

  // ---------- (v50 stage 4) night raids ----------
  // Now and then, at night, while you're near a village that keeps guards, night creatures gather out past its
  // edge and come at it in waves, making for the square. The guards (and you) fight them off; a guard who takes
  // too many blows is carried off wounded, and is back at the post the next night. The raid is over when every
  // wave is beaten (the village is grateful: see onRaidEnd), or when morning comes or you go away (whatever's
  // left slinks off).
  raidable(v) { return v?.layout === 2 && RAID_WAVES[v.size] && (GUARDS[v.size] ?? 0) > 0; }

  // Start a raid on village v now (the game decides when: see tickRaid). Returns the raid, or null.
  startRaid(v, player) {
    if (this.raid || !this.raidable(v)) return null;
    // where they come from: out past the end of a main road (outside a gate, round a city)
    // (on the road itself, its last few blocks: off it the ground may drop away where the village was levelled)
    const ends = v.walls?.gates?.length ? v.walls.gates.map((g) => [g.x + g.dir[0] * 5, g.z + g.dir[1] * 5, g.dir])
      : (v.roads ?? []).filter((r) => r.main).map((r) => [r.to[0] - r.dir[0] * 3, r.to[1] - r.dir[1] * 3, r.dir]);
    if (!ends.length) ends.push([v.x + v.radius - 8, v.z, [1, 0]]);
    // (the side away from you if there's a choice, so you see them coming)
    ends.sort((a, b) => Math.hypot(b[0] - player.pos.x, b[1] - player.pos.z) - Math.hypot(a[0] - player.pos.x, a[1] - player.pos.z));
    this.raid = { v, from: ends[Math.floor(Math.random() * Math.min(2, ends.length))], waves: RAID_WAVES[v.size], wave: 0, next: 4, raiders: [], beaten: 0, wounded: 0 };
    this.onRaidStart?.(this.raid);
    return this.raid;
  }

  // One wave: RAID_FIRST creatures (and one more each wave after), spread about the place they come from.
  raidWave(r) {
    const w = this.world, n = RAID_FIRST[r.v.size] + r.wave;
    let made = 0;
    for (let k = 0; k < n * 4 && made < n; k++) {
      const [ux, uz] = r.from[2], a = Math.floor(rand(-3, 4)), o = Math.floor(rand(-1, 2));
      const x = r.from[0] + ux * a - uz * o, z = r.from[1] + uz * a + ux * o;
      if (!w.chunkAt(x, z)) continue;
      const s = this.surface(x, z);
      if (!s || w.isWater(x, s.y, z)) continue;
      const kind = r.wave === 0 && made === 0 ? 'gloomling' : pick(RAID_KINDS);
      if (!this.hasRoom(kind, x + 0.5, s.y + 1, z + 0.5)) continue;
      const m = this.spawn(kind, x + 0.5, s.y + 1, z + 0.5);
      m.raid = r;
      r.raiders.push(m);
      made++;
    }
    r.wave++;
    r.next = 70; // (the next wave comes when this one is nearly beaten, or after a while anyway)
    this.onRaidWave?.(r, made);
    return made;
  }

  // Each frame: maybe start a raid, send in the waves, and see whether it's over.
  tickRaid(dt, player, ctx) {
    const r = this.raid, night = this.hour != null && (this.hour > 19.5 || this.hour < 4.5);
    if (!r) {
      if (!night || !ctx.difficulty || ctx.difficulty === DIFFICULTY.peaceful || ctx.playerDead) return;
      const v = this.world.generator.nearestVillage(player.pos.x, player.pos.z, 1);
      if (!this.raidable(v) || Math.hypot(v.x - player.pos.x, v.z - player.pos.z) > v.radius + 24 || (this.owns && !this.owns(v.x, v.z))) return;
      // (one roll a night for each village, and only once you've been about it a while)
      const key = `${v.x},${v.z}:${ctx.day ?? 0}`;
      if (this.raidRolled === key) return;
      this.raidNear = (this.raidNear ?? 0) + dt;
      if (this.raidNear < 20) return;
      this.raidRolled = key; this.raidNear = 0;
      if (Math.random() < (this.raidChance?.(v) ?? 0.15)) this.startRaid(v, player);
      return;
    }
    r.raiders = r.raiders.filter((m) => { if (!m.dying && this.mobs.includes(m)) return true; if (m.dying) r.beaten++; return false; });
    const v = r.v, far = Math.hypot(v.x - player.pos.x, v.z - player.pos.z) > v.radius + 100;
    if (!night && this.hour > 4 && this.hour < 12 || far || ctx.playerDead) {
      // morning (or you've gone): whatever's left slinks off into the dark
      for (const m of r.raiders) { m.dispose(this.scene); this.mobs.splice(this.mobs.indexOf(m), 1); }
      this.raid = null;
      this.onRaidEnd?.(r, false);
      return;
    }
    r.next -= dt;
    if (r.wave < r.waves && (r.next <= 0 || (r.wave > 0 && r.raiders.length <= 1))) {
      if (!this.raidWave(r) && r.wave === 1) { this.raid = null; this.onRaidEnd?.(r, null); return; } // (nowhere for them to come from)
    }
    if (r.wave >= r.waves && !r.raiders.length) {
      this.raid = null;
      this.onRaidEnd?.(r, true);
    }
  }

  // A raider's mind: the player or a guard if one is near, otherwise on to the square.
  thinkRaider(m, dt, player, ctx) {
    const v = m.raid.v, spec = m.spec, diff = ctx.difficulty ?? DIFFICULTY.worrying;
    let foe = null, best = 9;
    for (const o of this.mobs) {
      if (o.role !== 'guard' || o.home !== v || o.dying) continue;
      const d = Math.hypot(o.pos.x - m.pos.x, o.pos.z - m.pos.z);
      if (d < best) { best = d; foe = o; }
    }
    const dp = Math.hypot(player.pos.x - m.pos.x, player.pos.z - m.pos.z);
    // (you, if you're nearer than any guard, or have hurt it, or it shoots)
    if (!ctx.playerDead && (dp < best + 2 || m.angry > 0 || (spec.ranged && dp < 16))) return false;
    if (foe) {
      m.state = 'chase';
      m.heading = Math.atan2(foe.pos.x - m.pos.x, foe.pos.z - m.pos.z);
      m.closeEnough = best < (spec.reach ?? 1.4) * 0.6;
      if (!spec.ranged && best < (spec.reach ?? 1.4) + 0.3 && m.attackCD <= 0) {
        m.attackCD = spec.attackEvery / diff.speed;
        m.swingT = 0.3;
        this.hurtGuard(foe, spec.damage * diff.dmg * 0.6, m); // (guards wear mail)
      }
      return true;
    }
    // on to the square, and mill about there
    const dx = v.x + 0.5 - m.pos.x, dz = v.z + 0.5 - m.pos.z, d = Math.hypot(dx, dz);
    if (d > 5) { m.state = 'chase'; m.heading = Math.atan2(dx, dz); m.closeEnough = false; return true; }
    return false;
  }

  // A guard takes a blow. Knocked down, it's carried off wounded (back the next night).
  hurtGuard(g, amount, from) {
    g.guardHp = (g.guardHp ?? GUARD_HP) - amount;
    g.flash = 0.25;
    const dx = g.pos.x - from.pos.x, dz = g.pos.z - from.pos.z, len = Math.hypot(dx, dz) || 1;
    g.kx = (dx / len) * 3; g.kz = (dz / len) * 3;
    this.sound?.mob('villager', 0.8);
    if (g.guardHp > 0) return;
    const f = g.home?.folk?.[g.folk];
    if (f) f.wounded = true;
    if (this.raid) this.raid.wounded++;
    g.dying = 0.4;
    this.sound?.poof();
    this.onGuardDown?.(g);
  }

  // Villagers go indoors from dusk until morning. (`hour` is set by the game each frame: 0..24.)
  villagerNight() { return this.hour != null && (this.hour > (this.festival ? 23 : 18.5) || this.hour < 6); } // they stay up late on festival days
  // The spot just outside a house's door.
  doorstep(hs) { return { x: hs.x + hs.door[0] + Math.sign(hs.door[0]) + 0.5, z: hs.z + hs.door[1] + Math.sign(hs.door[1]) + 0.5 }; }
  // A villager's evening: walk to its own front door and go in; come back out in the morning.
  // Returns true while it's indoors (hidden, and not moving).
  villagerHome(m, dt = 0) {
    const night = this.villagerNight();
    if (m.indoors) {
      if (night) return true;
      m.indoors = false; m.root.visible = true;
      const d = this.doorstep(m.house);
      m.pos.set(d.x, m.pos.y, d.z); m.vel.set(0, 0, 0);
      m.state = 'idle'; m.timer = 1;
      return false;
    }
    if (!night || !m.house || m.tame) { m.lateFor = 0; return false; }
    const d = this.doorstep(m.house), dx = d.x - m.pos.x, dz = d.z - m.pos.z;
    m.lateFor = (m.lateFor ?? 0) + dt; // (one that gets stuck on the way home slips in anyway after a while)
    if (Math.hypot(dx, dz) < 1.1 || m.lateFor > 40) {
      m.indoors = true; m.root.visible = false; m.vel.set(0, 0, 0);
      return true;
    }
    m.state = 'walk'; m.heading = Math.atan2(dx, dz); m.timer = Math.max(m.timer, 0.5); m.brisk = Math.hypot(dx, dz) > 8;
    return false;
  }

  // Put a specific animal at (x, y, z), feet at y. Handy for testing from the console.
  // ---------- (R4) the Hush ----------

  // Where you've been, for the echoes: main.js calls this every frame you're in the Hush, with whether you swung.
  record(player, swung) {
    const t = this.clock ?? 0, tr = (this.trail ??= []);
    const last = tr[tr.length - 1];
    if (last && t - last.t < 0.1) { if (swung) last.swing = true; return; }
    tr.push({ t, x: player.pos.x, y: player.pos.y, z: player.pos.z, yaw: player.yaw, swing: !!swung });
    while (tr.length && t - tr[0].t > ECHO_KEEP) tr.shift();
  }
  // Where you were `ago` seconds back (between the two samples either side), or null if that's before the trail.
  pastAt(ago) {
    const tr = this.trail ?? [], t = (this.clock ?? 0) - ago;
    if (!tr.length || tr[0].t > t) return null;
    for (let i = tr.length - 1; i >= 0; i--) {
      if (tr[i].t > t) continue;
      const a = tr[i], b = tr[i + 1] ?? a, k = b.t > a.t ? (t - a.t) / (b.t - a.t) : 0;
      return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z + (b.z - a.z) * k, yaw: a.yaw };
    }
    return null;
  }

  // The Hush's own creatures: mist moths about the islands, driftbacks in the open air between them, now and then
  // the Quiet One at an island's edge; and in the dim half (ctx.dim), echoes and hushwings, unless it's peaceful.
  trySpawnHush(player, ctx) {
    const w = this.world, P = player.pos;
    const at = (lo, hi) => { const a = rand(0, Math.PI * 2), d = rand(lo, hi); return [Math.floor(P.x + Math.cos(a) * d), Math.floor(P.z + Math.sin(a) * d)]; };
    const ok = (x, z) => w.chunkAt(x, z) && (!this.owns || this.owns(x, z));
    const open = (x, y, z, r = 1) => { for (let dy = -r; dy <= r + 1; dy++) for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) if (w.get(x + dx, y + dy, z + dz) !== AIR) return false; return true; };
    const r = Math.random();
    if (r < 0.25 && this.count('mistmoth') < SPECIES.mistmoth.cap) {
      const [x, z] = at(12, 40), s = ok(x, z) && this.surface(x, z);
      const y = s ? s.y + 3 : Math.floor(P.y + rand(-4, 6));
      if (ok(x, z) && y > HUSH_MIST + 3 && y < H - 3 && open(x, y, z, 0)) {
        for (let i = 0, n = Math.round(rand(1, 3)); i < n; i++) this.spawn('mistmoth', x + 0.5 + rand(-1, 1), y + rand(0, 1), z + 0.5 + rand(-1, 1));
      }
    } else if (r < 0.32 && this.count('driftback') < SPECIES.driftback.cap) {
      const [x, z] = at(16, 44), y = Math.floor(Math.max(HUSH_MIST + 6, P.y + rand(-3, 5)));
      if (ok(x, z) && y < H - 4 && open(x, y, z, 1)) { const m = this.spawn('driftback', x + 0.5, y, z + 0.5); m.flyTo = y; }
    } else if (r < 0.334 && !this.mobs.some((m) => m.kind === 'quietone')) {
      // at the edge of an island: a top block with the drop beside it
      const [x, z] = at(14, 36), s = ok(x, z) && this.surface(x, z);
      const edge = s && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dz]) => !this.surface(x + dx * 2, z + dz * 2));
      if (edge && this.hasRoom('quietone', x + 0.5, s.y + 1, z + 0.5)) {
        const m = this.spawn('quietone', x + 0.5, s.y + 1, z + 0.5);
        m.leaveIn = 300;
        this.onQuietSpawn?.(m);
      }
    } else if (r < 0.4 && ctx.dim && this.count('starmote') < SPECIES.starmote.cap) {
      const [x, z] = at(10, 32), s = ok(x, z) && this.surface(x, z);
      const y = s ? s.y + 2 + Math.floor(rand(0, 3)) : Math.floor(P.y + rand(-2, 5));
      if (ok(x, z) && y > HUSH_MIST + 3 && y < H - 3 && open(x, y, z, 0)) this.spawn('starmote', x + 0.5, y, z + 0.5);
    }
    const diff = ctx.difficulty;
    if (!ctx.dim || !diff || diff.sight <= 0 || this.creatures >= diff.cap) return;
    const r2 = Math.random();
    if (r2 < 0.12 && this.count('echo') < Math.min(SPECIES.echo.cap, Math.ceil(diff.cap / 4))) {
      // where you were, a moment ago: it'll walk your path from there
      const p = this.pastAt(ECHO_DELAY + 0.5);
      if (p && Math.hypot(p.x - P.x, p.z - P.z) > 1.5 && ok(Math.floor(p.x), Math.floor(p.z)) && !w.wardAt?.(p.x, p.z)) {
        this.spawnEcho(p, ECHO_DELAY + 0.5);
      }
    } else if (r2 < 0.2 && this.count('hushwing') < SPECIES.hushwing.cap) {
      const [x, z] = at(20, 36), y = Math.floor(P.y + rand(6, 10));
      if (ok(x, z) && y < H - 3 && open(x, y, z, 1) && !w.wardAt?.(x, z)) this.spawn('hushwing', x + 0.5, y, z + 0.5);
    }
  }

  // An echo, coming up where you were `ago` seconds back (it'll walk your path from there)
  spawnEcho(p = this.pastAt(ECHO_DELAY + 0.5), ago = ECHO_DELAY + 0.5) {
    if (!p) return null;
    const m = this.spawn('echo', p.x, p.y, p.z);
    if (!m) return null;
    m.yaw = m.heading = p.yaw + Math.PI; m.delay = ago; m.root.scale.setScalar(0.01);
    this.sound?.mob('echo', 0.6);
    return m;
  }
  // An echo walks your path from a few seconds ago (catching up a little at a time if it was spawned further back), and
  // swings wherever you swung. Stand where you were when it swings, or where it walks, and it hits you.
  thinkEcho(m, dt, player, ctx) {
    const diff = ctx.difficulty ?? DIFFICULTY.worrying;
    m.attackCD = Math.max(0, m.attackCD - dt);
    m.swingT = Math.max(0, m.swingT - dt);
    m.delay = Math.max(ECHO_DELAY, (m.delay ?? ECHO_DELAY) - dt * 0.15);
    m.root.scale.setScalar(Math.min(1, m.root.scale.x + dt * 2) * (1 - m.burn * 0.4));
    m.hunting = true; m.state = 'chase';
    const p = this.pastAt(m.delay);
    const d = Math.hypot(player.pos.x - m.pos.x, player.pos.z - m.pos.z), dy = Math.abs(player.pos.y - m.pos.y);
    if (!p || d > 48 || ctx.playerDead) { m.moving = false; if (d > 48) m.burn = 2; return; }
    const moved = Math.hypot(p.x - m.pos.x, p.z - m.pos.z);
    m.moving = moved > 0.01 * Math.max(1, dt * 60);
    m.pos.set(p.x, p.y, p.z); m.vel.set(0, 0, 0);
    m.heading = m.yaw = p.yaw;
    // did you swing at this point on your path?
    const now = (this.clock ?? 0) - m.delay;
    for (const q of this.trail) if (q.swing && q.t > (m.lastT ?? now) && q.t <= now) { m.swingT = 0.3; m.swung = true; }
    m.lastT = now;
    const hit = (k) => { m.attackCD = m.spec.attackEvery; this.onHurtPlayer?.(m.spec.damage * k * diff.dmg, m.spec.cause, m.pos.clone(), m.kind, m, {}); };
    if (m.swung) {
      m.swung = false;
      // its swing reaches out in front of it, the way you were facing
      const fx = m.pos.x - Math.sin(m.yaw) * 0.9, fz = m.pos.z - Math.cos(m.yaw) * 0.9;
      if (Math.hypot(player.pos.x - fx, player.pos.z - fz) < m.spec.reach && dy < 1.6) hit(1);
    } else if (d < 0.7 && dy < 1.4 && m.attackCD <= 0) hit(0.5); // (and walking into you hurts a little)
  }

  // A hushwing circles high over you, then swoops; whatever it hits, it sweeps off its feet. Then it climbs away.
  thinkHushwing(m, dt, player, ctx) {
    const diff = ctx.difficulty ?? DIFFICULTY.worrying;
    m.speedMul = diff.speed;
    m.attackCD = Math.max(0, m.attackCD - dt);
    const ex = player.pos.x - m.pos.x, ez = player.pos.z - m.pos.z, d = Math.hypot(ex, ez);
    if (ctx.playerDead || d > 60) { m.hunting = false; m.state = 'walk'; m.flyTo = null; return; }
    m.hunting = true;
    m.timer -= dt;
    if (m.state === 'swoop') {
      // straight at you
      m.heading = Math.atan2(ex, ez);
      m.flyTo = player.pos.y + 0.9;
      const dy = player.pos.y + 0.9 - (m.pos.y + 0.2);
      if (d < m.spec.reach && Math.abs(dy) < 1.3) {
        const l = d || 1;
        this.onHurtPlayer?.(m.spec.damage * diff.dmg, m.spec.cause, m.pos.clone(), m.kind, m, { sweep: { x: ex / l, z: ez / l } });
        m.state = 'climb'; m.timer = 2.5;
      } else if (m.timer <= 0) { m.state = 'climb'; m.timer = 2; }
    } else if (m.state === 'climb') {
      m.flyTo = player.pos.y + 9;
      if (m.timer <= 0) { m.state = 'circle'; m.timer = rand(3, 6); }
    } else {
      // round and round, high over you
      m.state = 'circle';
      m.flyTo = player.pos.y + 7;
      m.heading = Math.atan2(ex, ez) + (d > 9 ? 0.6 : Math.PI / 2);
      if (m.timer <= 0 && d < 24) { m.state = 'swoop'; m.timer = 3; this.sound?.mob('hushwing', 0.8); }
    }
  }
  speedOfHush(m) { return m.state === 'swoop' ? m.spec.chaseSpeed * (m.speedMul ?? 1) : m.state === 'climb' ? m.spec.speed * 2 : null; }

  spawn(kind, x, y, z, opts) {
    const m = new Mob(kind, x, y, z, opts);
    m.uid = `${this.uidTag}${++this.uidN}`;
    this.mobs.push(m);
    this.scene.add(m.root);
    return m;
  }

  // A monster spawner at (x, y, z) brings out one of the cave creatures (always the same kind for the same
  // spawner) on open floor near it, unless there are already a few about. Returns the creature, or null.
  spawnNear(x, y, z) {
    const w = this.world;
    const near = this.mobs.filter((m) => m.spec.hostile && !m.dying && Math.hypot(m.pos.x - x - 0.5, m.pos.y - y, m.pos.z - z - 0.5) < 9).length;
    if (near >= 4) return null;
    const kinds = HOSTILE_KINDS.filter((k) => !SPECIES[k].heavy);
    const kind = kinds[Math.abs((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) % kinds.length];
    for (let tries = 0; tries < 8; tries++) {
      const sx = x + Math.floor(rand(-3, 4)), sz = z + Math.floor(rand(-3, 4)), sy = y + Math.floor(rand(-1, 2));
      if (!w.isSolid(sx, sy - 1, sz) || w.isWater(sx, sy, sz) || !this.hasRoom(kind, sx + 0.5, sy, sz + 0.5)) continue;
      const m = this.spawn(kind, sx + 0.5, sy, sz + 0.5);
      this.sound?.poof();
      return m;
    }
    return null;
  }

  // A creature hurt by where it is rather than by you: lava, cactus, or a long fall. It isn't angered or
  // knocked back, and what it drops falls where it dies (so a mob farm's collectors can gather it).
  hurtByWorld(m, amount) {
    if (m.dying || !m.spec.hostile || m.spec.boss) return;
    m.hp -= amount;
    m.flash = 0.25;
    if (m.hp > 0) return;
    m.dying = 0.4;
    this.sound?.poof();
    this.onWorldKill?.(m, m.spec.drops());
  }

  // Night creatures appear in the dark: on the surface at night, or in caves at any time,
  // and never where a torch lights the ground well enough (light level 7 or more).
  trySpawnHostile(player, ctx) {
    const diff = ctx.difficulty, w = this.world;
    if (!diff || this.creatures >= diff.cap) return;
    if (this.calmer && Math.random() < 0.4) return; // (gaps C) with the Gloam gone, fewer creatures crawl out of the dark
    const far = Math.max(diff.minDist + 8, w.renderDistance * 16 - 8);
    const a = rand(0, Math.PI * 2), d = rand(diff.minDist, far);
    const x = Math.floor(player.pos.x + Math.cos(a) * d), z = Math.floor(player.pos.z + Math.sin(a) * d);
    // (next Cb) down in the deep layer: somewhere in its dark caves, around your height
    const py = Math.floor(player.pos.y);
    if (w.wardAt?.(x + 0.5, z + 0.5, py)) return; // ((R5) never near a Dawnstone)
    if (py < 0 && w.minY < 0) {
      if (!w.chunkAt(x, z, py) || (this.owns && !this.owns(x, z, py))) return;
      let y = null;
      for (let yy = Math.min(py + 16, -3); yy > Math.max(w.minY + 2, py - 24); yy--) {
        if (w.isSolid(x, yy - 1, z) && !w.isSolid(x, yy, z) && !w.isSolid(x, yy + 1, z) && !w.isWater(x, yy, z) && w.get(x, yy - 1, z) !== LAVA) { y = yy; break; }
      }
      if (y === null || w.lightAt(x, y, z) >= 7) return;
      const kinds = this.deepKinds ?? DEEP_KINDS;
      let r = Math.random() * kinds.reduce((t, k) => t + SPECIES[k].weight, 0), kind = kinds[0];
      for (const k of kinds) { r -= SPECIES[k].weight; if (r <= 0) { kind = k; break; } }
      if (this.hasRoom(kind, x + 0.5, y, z + 0.5)) this.spawn(kind, x + 0.5, y, z + 0.5);
      return;
    }
    if (!w.chunkAt(x, z) || (this.owns && !this.owns(x, z))) return;
    const s = this.surface(x, z);
    // (next Ca) out over deep water at night, or in a storm, a sea serpent may rise
    if (s && s.id === WATER && ((ctx.daylight ?? 1) < 0.5 || ctx.storm) && Math.random() < 0.3 && w.isWater(x, s.y - 8, z)
      && this.mobs.filter((o) => o.kind === 'serpent' && !o.dying).length < SPECIES.serpent.cap) {
      this.spawn('serpent', x + 0.5, s.y - 3, z + 0.5);
      return;
    }
    let y = -1, surface = false;
    if (s && s.id !== WATER && Math.random() < 0.5) {
      y = s.y + 1; surface = true;
    } else {
      // somewhere in a cave below: a floor with two open blocks above it
      for (let yy = 2 + Math.floor(Math.random() * Math.max(4, (s ? s.y : 40) - 4)); yy > 1; yy--) {
        if (w.isSolid(x, yy - 1, z) && !w.isSolid(x, yy, z) && !w.isSolid(x, yy + 1, z) && !w.isWater(x, yy, z)) { y = yy; break; }
      }
    }
    if (y < 1 || y >= H - 2 || !w.isSolid(x, y - 1, z) || w.isWater(x, y, z) || w.isWater(x, y - 1, z)) return;
    const light = Math.max(w.skyAt(x, y, z) * ctx.daylight, w.lightAt(x, y, z));
    // (gaps A) the new lands have creatures of their own
    const land = surface ? w.generator.surfaceLand?.(x, z, y - 1) ?? '' : '';
    const night = (ctx.daylight ?? 1) < 0.5, few = (k) => this.mobs.filter((o) => o.kind === k && !o.dying).length < (SPECIES[k].cap ?? 3);
    let kind;
    if (light >= 7) {
      // a scuttler lies among the canyon rocks by day as well as by night, and cinder moths come to the light
      if (surface && land === 'canyon' && few('scuttler') && Math.random() < 0.2) kind = 'scuttler';
      else if (surface && night && few('moth') && Math.random() < 0.35) kind = 'moth';
      else return;
    } else if (surface && night && few('moth') && Math.random() < 0.08) kind = 'moth';
    else {
      // (cave spiders keep to the dark under a roof of rock)
      const kinds = (surface || w.skyAt(x, y, z) > 0 ? SURFACE_KINDS : HOSTILE_KINDS).filter((k) => (!SPECIES[k].land || SPECIES[k].land === land) && (surface || !SPECIES[k].openGround));
      let r = Math.random() * kinds.reduce((t, k) => t + SPECIES[k].weight, 0);
      kind = kinds[0];
      for (const k of kinds) { r -= SPECIES[k].weight; if (r <= 0) { kind = k; break; } }
    }
    if (!this.hasRoom(kind, x + 0.5, y, z + 0.5)) return;
    this.spawn(kind, x + 0.5, y, z + 0.5);
  }

  // ---------- per-frame update ----------

  // light: { day, flicker, ambient } from the renderer, so animals are lit like the blocks around them.
  // ctx: { difficulty (a DIFFICULTY entry), daylight (0.22 at night .. 1 at noon), playerDead }
  update(dt, player, light, ctx = {}) {
    const w = this.world;
    if (!w) return;
    this.spawnTimer -= dt;
    if (ctx.hush) this.spawnTimer = this.traderTimer = this.villageTimer = this.hostileTimer = 1; // ((R1) nothing of the world's turns up in the Hush)
    if (ctx.hush && (this.hushTimer = (this.hushTimer ?? 0) - dt) <= 0) { this.hushTimer = 0.5; this.trySpawnHush(player, ctx); } // ((R4) only its own)
    this.clock = (this.clock ?? 0) + dt;
    if (this.spawnTimer <= 0) {
      this.spawnTimer = 0.4;
      this.trySpawn(player);
      if (Math.random() < 0.3) this.trySpawnCave(player);
    }
    // now and then, on a fine day, a wandering trader turns up nearby (one at a time)
    this.traderTimer = (this.traderTimer ?? 30) - dt;
    if (this.traderTimer <= 0) {
      this.traderTimer = 30;
      if ((ctx.daylight ?? 0) > 0.8 && !this.mobs.some((m) => m.spec.trader) && Math.random() < (ctx.traderChance ?? 0.12)) this.spawnTrader(player);
    }
    this.villageTimer = (this.villageTimer ?? 0) - dt;
    if (this.villageTimer <= 0) { this.villageTimer = 3; this.spawnVillagers(player); }
    this.tickRaid(dt, player, ctx);
    this.hostileTimer -= dt;
    if (this.hostileTimer <= 0) {
      this.hostileTimer = 0.5;
      if (ctx.difficulty) this.trySpawnHostile(player, ctx);
    }
    const despawn = w.renderDistance * 16 + 24, now = performance.now();
    this.frameNo = ((this.frameNo ?? 0) + 1) & 0xffff;
    for (let i = this.mobs.length - 1; i >= 0; i--) {
      const m = this.mobs[i];
      const dx = m.pos.x - player.pos.x, dz = m.pos.z - player.pos.z;
      const dist = Math.hypot(dx, dz);
      // (F1) past the fog a creature can't be seen: it isn't drawn, and its legs and head don't move
      m.far = dist > (this.scene.fog?.far ?? Infinity) + 4;
      m.material.visible = m.glowMaterial.visible = !m.far;
      if (m.puppet && !m.dying) {
        if (now - m.seen > 3000 || m.gone) { m.dispose(this.scene); this.mobs.splice(i, 1); continue; }
        this.puppet(m, dt, light);
        continue;
      }
      if (m.tame) {
        // a pet: waits where it is while its part of the world is unloaded; one following you that's
        // been left far behind catches up
        if (!m.sitting && dist > 40) { m.pos.set(player.pos.x + Math.sin(player.yaw) * 2, player.pos.y + 0.2, player.pos.z + Math.cos(player.yaw) * 2); m.vel.set(0, 0, 0); }
        if (!w.chunkAt(Math.floor(m.pos.x), Math.floor(m.pos.z), Math.floor(m.pos.y))) { m.root.visible = false; continue; }
        m.root.visible = true;
      } else if (dist > despawn || !w.chunkAt(Math.floor(m.pos.x), Math.floor(m.pos.z), Math.floor(m.pos.y)) || (m.spec.trader && (m.leaveIn -= dt) <= 0)) {
        if (m.spec.trader && dist < 30) this.sound?.poof();
        m.dispose(this.scene);
        this.mobs.splice(i, 1);
        continue;
      }
      // (F7) the battery saver: creatures out past the fog (but not pets or guardians) move every other frame
      if (this.slowFar && m.far && !m.tame && !m.spec.boss && !m.dying && ((this.frameNo + i) & 1)) continue;
      if (m.spec.mote && !ctx.dim && !m.dying && !m.puppet) m.dying = 0.4; // ((R5) star motes fade as the light comes back)
      if (m.dying) {
        // defeated: shrink away
        m.dying -= dt;
        const k = Math.max(0.01, m.dying / 0.4);
        m.root.scale.setScalar(k * m.baseScale);
        m.root.rotation.z = (1 - k) * 1.2;
        if (m.dying <= 0) { m.dispose(this.scene); this.mobs.splice(i, 1); }
        continue;
      }
      if (m.spec.hostile) {
        // caught in daylight: dissolve back into shadow ((R4) the Hush's creatures fade as its light breathes in)
        const head = Math.min(H - 1, Math.floor(m.pos.y + m.spec.h * 0.8));
        // ((R5) and near a lit spire or a Dawnstone they fade too, all but the Vigil's own)
        if (!m.spec.boss && !m.spec.vigil && !m.vigil && (m.wardT = (m.wardT ?? Math.random()) - dt) <= 0) { m.wardT = 1; m.warded = !!w.wardAt?.(m.pos.x, m.pos.z, m.pos.y); }
        if (m.warded || (m.spec.hush ? !ctx.dim && !m.spec.boss && !m.vigil : !m.spec.noBurn && !m.noBurn && ctx.daylight > 0.55 && w.skyAt(Math.floor(m.pos.x), head, Math.floor(m.pos.z)) >= 12)) m.burn += dt;
        else m.burn = Math.max(0, m.burn - dt);
        if (m.burn > 1.5) { this.sound?.poof(); m.dispose(this.scene); this.mobs.splice(i, 1); continue; }
        if (m.spec.echo) this.thinkEcho(m, dt, player, ctx);
        else if (m.kind === 'hushwing') this.thinkHushwing(m, dt, player, ctx);
        else this.thinkHostile(m, dt, player, ctx);
      } else if (m.ridden) {
        // ridden: goes where the rider steers
        m.state = ctx.ride && Math.abs(ctx.ride.moveZ) + Math.abs(ctx.ride.moveX) > 0.2 ? 'ride' : 'idle';
        if (ctx.ride) {
          const fx = -Math.sin(ctx.ride.yaw), fz = -Math.cos(ctx.ride.yaw), rx = Math.cos(ctx.ride.yaw), rz = -Math.sin(ctx.ride.yaw);
          const vx = fx * ctx.ride.moveZ + rx * ctx.ride.moveX, vz = fz * ctx.ride.moveZ + rz * ctx.ride.moveX;
          m.heading = Math.atan2(vx, vz);
          const rested = m.rested > 0 ? 1.15 : 1; // (v28: a horse fed at its stable has a spring in its step)
          if (m.rested > 0 && Math.hypot(vx, vz) > 0.2) m.rested = Math.max(0, m.rested - dt);
          m.rideSpeed = Math.min(1, Math.hypot(vx, vz)) * (m.gait ?? 7) * rested;
          m.wantJump = !!ctx.ride.jump;
          // (R4) a driftback drifts the way you face: look up to rise, down to sink (never into the mist)
          if (m.spec.floats) {
            const go = Math.min(1, Math.hypot(vx, vz));
            m.flyTo = Math.max(HUSH_MIST + 2.5, Math.min(H - 4, m.pos.y + Math.sin(ctx.ride.pitch ?? 0) * 3 * go + (ctx.ride.jump ? 1.5 : 0)));
            m.rideSpeed = go * 5;
          }
        }
      } else if (m.tame) {
        this.thinkPet(m, dt, player);
        if (m.love > 0) this.seekMate(m);
      } else {
        if (m.youth > 0) this.tickChild(m, dt);
        if (m.role === 'guard' && m.home) this.thinkGuard(m, dt, player);
        else if (m.house && this.villagerHome(m, dt)) continue;
        else if (!m.house || !this.villagerNight()) this.think(m, dt, player);
        if (m.love > 0) this.seekMate(m);
      }
      if (!m.spec.hostile) this.tickBreeding(m, dt);
      if (!m.spec.echo) this.move(m, dt); // (an echo goes exactly where you went: see thinkEcho)
      if (m.spec.hostile) this.worldHarm(m, dt);
      this.animate(m, dt);
      if (m.burn > 0) m.root.scale.setScalar((1 - m.burn * 0.4) * m.baseScale);
      this.light(m, light, dt);
      m.soundTimer -= dt;
      if (m.soundTimer <= 0) {
        m.soundTimer = rand(8, 25);
        if (dist < 22) this.sound?.mob(m.kind, 1 - dist / 22);
      }
      if (m.shornFor > 0 && (m.shornFor -= dt) <= 0) m.parts.shear?.(false);
      if (m.featherFor > 0) m.featherFor -= dt;
      if (m.hideFor > 0) m.hideFor -= dt;
      if (m.slimeFor > 0) m.slimeFor -= dt;
      // a hen lays an egg now and then, and a pig roots up a truffle
      if (m.spec.lays && !(m.baby > 0) && (m.layFor -= dt) <= 0) {
        m.layFor = rand(m.spec.lays[1], m.spec.lays[2]);
        if (m.onGround) { this.onLay?.(m, m.spec.lays[0]); if (dist < 16) this.sound?.mob(m.kind, 0.6); }
      }
    }
  }

  // Behaviour: idle / graze / walk somewhere / run away from the player after being bumped.
  think(m, dt, player) {
    const spec = m.spec;
    m.timer -= dt;
    if (spec.floats) m.flyTo ??= m.pos.y; // ((R4) a driftback holds its height)
    // (R4) a mist moth comes to anyone carrying lantern light (this.lure, set by main.js), and flutters round them
    if (m.kind === 'mistmoth' && this.lure && m.state !== 'flee') {
      const dx = player.pos.x - m.pos.x, dz = player.pos.z - m.pos.z, d = Math.hypot(dx, dz);
      if (d < 20) {
        m.heading = d > 2.5 ? Math.atan2(dx, dz) : m.heading + dt * 2.5;
        m.state = 'walk'; m.brisk = d > 2.5; m.timer = 0.5;
        m.flyTo = player.pos.y + 1.6 + Math.sin(m.phase * 0.2) * 0.4;
        return;
      }
    }
    if (m.kind === 'mistmoth') m.flyTo = null;
    // (E6) driven along by a herding wolf: it trots the way it's pushed
    if (m.drive) {
      if (performance.now() < m.drive.until) { m.state = 'walk'; m.heading = Math.atan2(m.drive.x - m.pos.x, m.drive.z - m.pos.z); m.brisk = true; m.timer = 0.6; return; }
      m.drive = null; m.brisk = false; m.state = 'idle'; m.timer = rand(2, 4);
    }
    // a shy animal (a deer) bolts from you when you come near, unless you creep up holding sneak
    if (spec.shy && !m.tame && !(m.love > 0) && m.state !== 'flee' && !this.sneaking && Math.hypot(m.pos.x - player.pos.x, m.pos.z - player.pos.z) < spec.shy) {
      m.state = 'flee'; m.timer = rand(2.5, 4);
      this.sound?.mob(m.kind, 0.6);
    }
    // villagers wander back toward the well (or their work) if they stray too far, and go straight there from afar
    if (m.home || m.stay) { // (next Ca: or the spot it keeps to, a harbourmaster in the hut)
      const a = m.stay ?? this.anchorOf(m), d = Math.hypot(m.pos.x - a.x, m.pos.z - a.z);
      if (d > a.r + 4 && m.state !== 'flee') { m.state = 'walk'; m.timer = Math.max(m.timer, 0.5); }
      m.brisk = d > a.r + 8; // (a long way to go: it steps out)
      if (m.state === 'walk' && d > a.r) m.heading = Math.atan2(a.x - m.pos.x, a.z - m.pos.z);
    }
    if (m.state === 'flee') {
      m.heading = Math.atan2(m.pos.x - player.pos.x, m.pos.z - player.pos.z) + Math.sin(m.timer * 3) * 0.3;
      if (m.timer <= 0) { m.state = 'idle'; m.timer = rand(1, 3); }
    } else if (m.timer <= 0) {
      const r = Math.random();
      if (m.state !== 'walk' && r < 0.55) {
        m.state = 'walk';
        m.heading = m.yaw + rand(-1.6, 1.6);
        m.timer = spec === SPECIES.newt ? rand(0.4, 1.4) : rand(1.5, 4.5);
      } else if (spec.grazes && r < 0.8) {
        m.state = 'graze';
        m.timer = rand(2, 5);
      } else {
        m.state = 'idle';
        m.timer = rand(1, 4);
      }
    }
  }

  // A tame wolf or camel: follows you (unless told to stay), and a wolf chases night creatures near you.
  thinkPet(m, dt, player) {
    m.attackCD = Math.max(0, (m.attackCD ?? 0) - dt);
    const guard = m.kind === 'wolf' ? wolfLevel(m.train?.guard) : 0; // (E6)
    if (m.sitting) {
      // (E6) a wolf trained to guard, told to stay, keeps watch over the spot: it sees off creatures that come near,
      // then goes back to it
      if (guard && m.post) {
        if (this.petFight(m, dt, m.post, 6 + 2 * guard, 6 + 2 * guard, guard)) return;
        if (Math.hypot(m.post.x - m.pos.x, m.post.z - m.pos.z) > 1.2) { m.state = 'follow'; m.heading = Math.atan2(m.post.x - m.pos.x, m.post.z - m.pos.z); return; }
      }
      m.state = 'idle'; return;
    }
    // fetching: run to the stick, then back to you (main.js sets and clears the goal). (E6) Or herding and tracking.
    if (m.goal) { m.state = 'follow'; m.heading = Math.atan2(m.goal.x - m.pos.x, m.goal.z - m.pos.z); return; }
    if (m.hold) { m.state = 'idle'; m.heading = m.yaw; return; } // (E6) waiting for you to catch up
    const dp = Math.hypot(player.pos.x - m.pos.x, player.pos.z - m.pos.z);
    if (m.spec.fights) {
      const comp = m.spec.companion;
      if (this.petFight(m, dt, player.pos, (comp ? 14 : 12) + 2 * guard, (comp ? 18 : 16) + 2 * guard, guard)) return;
    }
    if (dp > 4) { m.state = 'follow'; m.heading = Math.atan2(player.pos.x - m.pos.x, player.pos.z - m.pos.z); }
    else if (m.state === 'follow' && dp < 2.5) { m.state = 'idle'; m.timer = rand(1, 3); }
    else if (m.state !== 'follow') this.think(m, dt, player);
  }

  // A pet that fights goes for the nearest night creature (within `reach` of itself and `around` of `near`): true
  // while it's fighting. (E6) A wolf's guard training makes it bite harder.
  petFight(m, dt, near, reach, around, guard = 0) {
    const comp = m.spec.companion;
    {
      let target = null, best = reach;
      for (const o of this.mobs) {
        if (!o.spec.hostile || o.dying || o.puppet) continue;
        const d = Math.hypot(o.pos.x - m.pos.x, o.pos.z - m.pos.z);
        if (d < best && Math.abs(o.pos.y - m.pos.y) < 6 && Math.hypot(o.pos.x - near.x, o.pos.z - near.z) < around) { best = d; target = o; }
      }
      // (gaps B) a companion gets its breath back once a fight is over, and its wounds mend
      if (comp) { m.calm = target ? 0 : (m.calm ?? 0) + dt; if (m.calm > 6) m.hp = Math.min(m.spec.hp, m.hp + dt * 0.5); }
      if (target) {
        m.state = 'chase';
        m.heading = Math.atan2(target.pos.x - m.pos.x, target.pos.z - m.pos.z);
        m.closeEnough = best < 1 + target.spec.w / 2;
        if (best < 1.4 + target.spec.w / 2 && m.attackCD <= 0) {
          m.attackCD = 0.9;
          this.sound?.mob(m.kind, 0.8);
          const drops = this.hurt(target, comp ? 6 : 5 + 2 * guard, m.pos);
          if (drops.length) this.onPetKill?.(drops, m);
          // (gaps B) a companion trades blows: whatever it fights hits back, a bit (a boss, hard)
          if (comp && !target.dying) {
            m.hp -= Math.max(1, (target.spec.damage ?? 3) * (target.spec.boss ? 0.8 : 0.45));
            m.flash = 0.25;
            if (m.hp <= 0) { m.dying = 0.4; this.sound?.poof(); this.onCompanionDown?.(m); }
          }
        }
        return true;
      }
    }
    return false;
  }

  // Can the creature see the player (nothing solid between its eyes and theirs)?
  canSee(m, player) {
    const o = new THREE.Vector3(m.pos.x, m.pos.y + m.spec.h * 0.8, m.pos.z);
    const to = new THREE.Vector3(player.pos.x, player.pos.y + 1.5, player.pos.z).sub(o);
    const dist = to.length();
    if (dist < 0.01) return true;
    const hit = this.world.raycast(o, to.divideScalar(dist), dist, true);
    return !hit || hit.t >= dist - 0.3;
  }

  // Night creatures hunt the player when they notice them (or after being attacked);
  // otherwise they wander like animals.
  thinkHostile(m, dt, player, ctx) {
    const spec = m.spec, diff = ctx.difficulty ?? DIFFICULTY.worrying;
    m.speedMul = diff.speed;
    m.attackCD = Math.max(0, m.attackCD - dt);
    m.angry = Math.max(0, m.angry - dt);
    m.swingT = Math.max(0, m.swingT - dt);
    m.winding = m.state === 'wind' || m.windT > 0; m.rushing = m.state === 'charge' || m.state === 'leap'; // (E5, for the others to see)
    // (E5) a dazed creature (it ran into a wall, missed a pounce or had its blow parried) stands reeling
    if (m.dazed > 0) { m.dazed -= dt; m.state = 'dazed'; m.windT = 0; m.hunting = true; return; }
    if (m.raid && this.thinkRaider(m, dt, player, ctx)) return;
    const ex = player.pos.x - m.pos.x, ez = player.pos.z - m.pos.z;
    const ey = (player.pos.y + 0.9) - (m.pos.y + spec.h * 0.5);
    const d = Math.hypot(ex, ez);
    if ((m.seeTimer -= dt) <= 0) { m.seeTimer = 0.4; m.sees = d < 40 && this.canSee(m, player); }
    // (gaps A) a scuttler stays curled up as a boulder until you come close (or hit it), and curls up again
    // once it has lost you for a while
    if (spec.lurks) {
      if (!m.awake && (m.angry > 0 || (!ctx.playerDead && diff.sight > 0 && d < spec.lurks && Math.abs(ey) < 3))) { m.awake = true; m.lostFor = 0; }
      if (!m.awake) { m.state = 'idle'; m.hunting = false; m.timer = 1; return; }
    }
    // (E5) a charge or a pounce, once begun, goes on whether or not it can still see you
    if ((m.state === 'charge' || m.state === 'leap') && (spec.charges || spec.pounces) && !ctx.playerDead) {
      this.thinkLunge(m, dt, player, d, ey, Math.atan2(ex, ez), diff);
      return;
    }
    let range = m.angry > 0 ? 28 : diff.sight;
    // (gaps A) cinder moths find you from far off when you stand in the light
    if (spec.toLight && range > 0 && this.world.lightAt(Math.floor(player.pos.x), Math.floor(player.pos.y + 1), Math.floor(player.pos.z)) >= 7) range = Math.max(range, 32);
    const hunting = !ctx.playerDead && (m.raid ? d < 24 : range > 0 && d < range && (m.sees || m.angry > 0));
    if (!hunting) {
      if (m.hunting) { m.hunting = false; m.state = 'idle'; m.timer = rand(1, 3); }
      m.flyTo = null;
      if (spec.lurks) { if ((m.lostFor = (m.lostFor ?? 0) + dt) > 4) m.awake = false; m.state = 'idle'; return; }
      this.think(m, dt, player);
      return;
    }
    m.lostFor = 0;
    if (spec.flies) m.flyTo = m.hangY ?? player.pos.y + 0.9; // (F6: the Bellwarden hangs where it hangs)
    if (spec.swims) m.flyTo = player.pos.y + 0.1;
    if (!m.hunting) { m.hunting = true; this.sound?.mob(m.kind, Math.max(0.3, 1 - d / 30)); } // a warning noise
    const toward = Math.atan2(ex, ez);
    if ((spec.charges || spec.pounces) && this.thinkLunge(m, dt, player, d, ey, toward, diff)) { m.closeEnough = false; return; }
    if (spec.ranged) {
      const r = spec.ranged;
      if (d > r.max) { m.state = 'chase'; m.heading = toward; }
      else if (d < r.min) { m.state = 'retreat'; m.heading = toward + Math.PI; }
      else { m.state = 'aim'; m.heading = toward; }
      if (m.sees && d <= r.max + 3 && m.attackCD <= 0) {
        m.attackCD = r.every / diff.speed;
        m.swingT = 0.3;
        const origin = new THREE.Vector3(m.pos.x, m.pos.y + spec.h * 0.75, m.pos.z);
        // aim above the player by how far the thorn will drop on the way (a simple ballistic lead)
        const flight = d / THORN_SPEED;
        const drop = 0.5 * THORN_GRAVITY * flight * flight;
        const aim = new THREE.Vector3(player.pos.x, player.pos.y + 1.2 + drop, player.pos.z).sub(origin).normalize();
        this.sound?.spit();
        this.onShoot?.(origin, aim, spec.damage * diff.dmg * (m.dmgMul ?? 1), m.kind);
      }
    } else {
      m.state = 'chase';
      m.heading = toward;
      if (spec.windup) {
        // (E5) a slow, heavy swing: it draws back first (a moment to step away, or to parry), then strikes
        if (m.windT > 0) {
          if ((m.windT -= dt) <= 0) {
            m.windT = 0; m.attackCD = spec.attackEvery / diff.speed; m.swingT = 0.3;
            if (d < spec.reach + 0.5 && Math.abs(ey) < 1.6) this.onHurtPlayer?.(spec.damage * diff.dmg * (m.dmgMul ?? 1), spec.cause, m.pos.clone(), m.kind, m, {});
          }
        } else if (d < spec.reach && Math.abs(ey) < 1.6 && m.attackCD <= 0) m.windT = spec.windup / Math.max(0.7, diff.speed);
      } else if (d < spec.reach && Math.abs(ey) < 1.6 && m.attackCD <= 0) {
        m.attackCD = spec.attackEvery / diff.speed;
        m.swingT = 0.3;
        this.onHurtPlayer?.(spec.damage * diff.dmg * (m.dmgMul ?? 1), spec.cause, m.pos.clone(), m.kind, m, {});
      }
    }
    m.closeEnough = !spec.ranged && d < spec.reach * 0.6;
  }

  // (E5) A hornback's charge or a stalker's pounce. true while it's busy with one (or circling you before one).
  thinkLunge(m, dt, player, d, ey, toward, diff) {
    const spec = m.spec, L = spec.charges ?? spec.pounces;
    m.lungeCD = Math.max(0, (m.lungeCD ?? 1.5) - dt);
    const hit = (k, how) => this.onHurtPlayer?.(spec.damage * L.dmg * k * diff.dmg * (m.dmgMul ?? 1), spec.cause, m.pos.clone(), m.kind, m, how);
    if (m.state === 'wind') {
      m.heading = toward; // it keeps its eyes on you while it gathers itself
      if ((m.windT -= dt) > 0) return true;
      m.windT = 0;
      this.sound?.mob(m.kind, 1);
      if (spec.charges) { m.state = 'charge'; m.chargeT = 1.6; m.bonked = false; return true; }
      // spring so as to land where you are now: a fixed flight time, and the height to match
      const t = 0.55, dy = player.pos.y - m.pos.y;
      m.state = 'leap'; m.leapT = 0;
      m.leapV = { x: (player.pos.x - m.pos.x) / t, z: (player.pos.z - m.pos.z) / t };
      m.vel.y = (dy + 0.5 * GRAVITY * t * t) / t;
      m.onGround = false;
      return true;
    }
    if (m.state === 'charge') {
      m.chargeT -= dt;
      if (d < spec.w / 2 + 0.75 && Math.abs(ey) < 1.6) { hit(1, { charge: true }); m.state = 'chase'; m.lungeCD = L.every; return true; }
      if (m.bonked) { m.state = 'dazed'; m.dazed = 2.2; m.lungeCD = L.every; m.flash = 0.25; this.sound?.place?.('stone'); this.onBonk?.(m); return true; }
      if (m.chargeT <= 0) { m.state = 'chase'; m.lungeCD = L.every; return false; }
      return true;
    }
    if (m.state === 'leap') {
      m.leapT += dt;
      const landed = m.onGround || m.inWater || (m.vel.y <= 0 && this.world.isSolid(Math.floor(m.pos.x), Math.floor(m.pos.y - 0.05), Math.floor(m.pos.z)));
      if (m.leapT > 0.15 && landed || m.leapT > 2.5) {
        m.leapV = null; m.lungeCD = L.every;
        if (d < 1.7 && Math.abs(ey) < 1.8) { hit(1, { pounce: true }); m.state = 'chase'; }
        else { m.state = 'dazed'; m.dazed = 1.3; } // landed on nothing: slow to gather itself
      }
      return true;
    }
    if (!m.sees || !(m.onGround || m.inWater) || Math.abs(ey) > 2.5 || d < L.min) return false;
    if (d <= L.max && m.lungeCD <= 0) { m.state = 'wind'; m.windT = L.wind / Math.max(0.7, diff.speed); m.heading = toward; return true; }
    if (spec.pounces && d <= L.max + 2) { // circle round you while it waits for its moment
      m.circle ??= Math.random() < 0.5 ? 1 : -1;
      m.state = 'circle'; m.heading = toward + m.circle * (d < L.min + 1.5 ? 2.1 : 1.45);
      return true;
    }
    return false;
  }

  // (E5) Daze a creature for `secs` (its blow was parried): it stands reeling, and hits on it land harder.
  daze(m, secs) {
    if (m.dying || !this.take(m)) return false;
    m.dazed = secs; m.state = 'dazed'; m.windT = 0; m.flash = 0.25; m.leapV = null;
    m.attackCD = Math.max(m.attackCD ?? 0, 0.6);
    return true;
  }

  speedOf(m) {
    if (m.kind === 'hushwing') { const v = this.speedOfHush(m); if (v !== null) return v; }
    if (m.state === 'charge') return m.spec.charges?.speed ?? 0;
    if (m.state === 'circle') return m.spec.chaseSpeed * 0.6 * (m.speedMul ?? 1);
    if (m.state === 'ride') return m.rideSpeed ?? 0;
    if (m.state === 'follow') return m.spec.followSpeed ?? m.spec.speed * 3;
    if (m.state === 'flee') return m.spec.fleeSpeed;
    if (m.state === 'walk') return m.spec.speed * (m.inWater ? 0.6 : 1) * (m.brisk ? 2.2 : 1);
    if (m.state === 'chase') return m.closeEnough ? 0 : m.spec.chaseSpeed * (m.speedMul ?? 1);
    if (m.state === 'retreat') return m.spec.chaseSpeed * 0.7 * (m.speedMul ?? 1);
    return 0;
  }

  // Would stepping forward walk off a cliff (or, for land animals, into water)?
  badAhead(m, dx, dz) {
    const w = this.world, hw = m.spec.w / 2;
    const ax = Math.floor(m.pos.x + dx * (hw + 0.5)), az = Math.floor(m.pos.z + dz * (hw + 0.5));
    const fy = Math.floor(m.pos.y + 0.01);
    if (m.spec.avoidWater && (w.isWater(ax, fy, az) || w.isWater(ax, fy - 1, az))) return true;
    if (w.isSolid(ax, fy, az)) return false; // a wall or step: handled by stepping up or turning
    for (let d = 1; d <= 3; d++) if (w.isSolid(ax, fy - d, az) || w.isWater(ax, fy - d, az)) return false;
    return true;
  }

  // Move along one axis, stopping at the first solid block the leading face moves into.
  // Only newly entered cells are tested, so an animal that somehow overlaps a block can walk free
  // instead of being shoved through it.
  moveAxis(m, axis, delta) {
    if (!delta) return false;
    const w = this.world, p = m.pos, hw = m.spec.w / 2, h = m.spec.h;
    const lo = axis === 'y' ? p.y : p[axis] - hw;
    const hi = axis === 'y' ? p.y + h : p[axis] + hw;
    p[axis] += delta;
    // range of cells (along this axis) entered by the leading face, nearest first
    let first, last, step;
    if (delta > 0) { first = Math.floor(hi - 1e-6) + 1; last = Math.floor(hi + delta - 1e-6); step = 1; }
    else { first = Math.floor(lo) - 1; last = Math.floor(lo + delta); step = -1; }
    if ((last - first) * step < 0) return false;
    // the other two axes' cell ranges
    const r = (c, half) => [Math.floor(c - half), Math.floor(c + half - 1e-6)];
    const [ya, yb] = [Math.floor(p.y), Math.floor(p.y + h - 1e-6)];
    const [xa, xb] = r(p.x, hw), [za, zb] = r(p.z, hw);
    for (let c = first; (last - c) * step >= 0; c += step) {
      let solid = false;
      if (axis === 'x') { for (let y = ya; y <= yb && !solid; y++) for (let z = za; z <= zb; z++) if (w.isSolid(c, y, z)) { solid = true; break; } }
      else if (axis === 'z') { for (let y = ya; y <= yb && !solid; y++) for (let x = xa; x <= xb; x++) if (w.isSolid(x, y, c)) { solid = true; break; } }
      else { for (let z = za; z <= zb && !solid; z++) for (let x = xa; x <= xb; x++) if (w.isSolid(x, c, z)) { solid = true; break; } }
      if (!solid) continue;
      if (axis === 'y') {
        if (delta < 0) { p.y = c + 1; m.onGround = true; } else p.y = c - h - 1e-4;
      } else {
        p[axis] = delta > 0 ? c - hw - 1e-4 : c + 1 + hw + 1e-4;
      }
      return true;
    }
    return false;
  }

  canStepUp(m, dx, dz) {
    const w = this.world, hw = m.spec.w / 2;
    const ax = Math.floor(m.pos.x + Math.sign(dx) * (hw + 0.3)), az = Math.floor(m.pos.z + Math.sign(dz) * (hw + 0.3));
    const fy = Math.floor(m.pos.y + 0.01);
    for (let k = 1; k <= Math.ceil(m.spec.h); k++) if (w.isSolid(ax, fy + k, az)) return false;
    return w.isSolid(ax, fy, az) && !w.isTall(ax, fy, az); // nothing hops a fence
  }

  move(m, dt) {
    const w = this.world, spec = m.spec;
    let speed = this.speedOf(m);
    let dx = Math.sin(m.heading), dz = Math.cos(m.heading);
    const hunting = m.state === 'chase' || m.state === 'retreat' || m.state === 'aim' || m.state === 'follow' || m.state === 'charge' || m.state === 'circle' || m.state === 'wind';
    if (spec.swims) { // (a serpent turns back at the edge of the water)
      const ax = Math.floor(m.pos.x + dx * (spec.w / 2 + 0.6)), az = Math.floor(m.pos.z + dz * (spec.w / 2 + 0.6)), fy = Math.floor(m.pos.y + 0.3);
      if (speed && !w.isWater(ax, fy, az) && !w.isWater(ax, fy - 1, az)) {
        if (hunting) speed = 0; else { m.heading += rand(Math.PI * 0.6, Math.PI * 1.4); dx = Math.sin(m.heading); dz = Math.cos(m.heading); speed *= 0.3; }
      }
    } else if (m.state === 'ride' || spec.flies) { /* the rider decides; fliers go over edges and water */ } else if (speed && hunting && (m.onGround || m.inWater) && this.badAhead(m, dx, dz)) {
      speed = 0; // a hunter waits at the edge rather than wandering off
    } else if (speed && (m.onGround || m.inWater) && this.badAhead(m, dx, dz)) {
      m.heading += m.state === 'flee' ? Math.PI / 2 : rand(Math.PI * 0.6, Math.PI * 1.4);
      dx = Math.sin(m.heading); dz = Math.cos(m.heading);
      speed *= 0.3;
    }
    m.vel.x = dx * speed + m.kx;
    m.vel.z = dz * speed + m.kz;
    if (m.state === 'leap' && m.leapV) { m.vel.x = m.leapV.x; m.vel.z = m.leapV.z; } // (E5) in mid-pounce
    const decay = Math.exp(-5 * dt);
    m.kx *= decay; m.kz *= decay;

    // float in water, fall on land
    const fx = Math.floor(m.pos.x), fz = Math.floor(m.pos.z);
    m.inWater = w.isWater(fx, Math.floor(m.pos.y + 0.05), fz) || w.isWater(fx, Math.floor(m.pos.y + spec.h * 0.5), fz);
    if (spec.flies) {
      // (gaps A) a flier bobs along a couple of blocks over the ground (or water), or comes at your head
      const gy = Math.floor(m.pos.y);
      let ground = null;
      for (let k = 0; k < 10 && ground === null; k++) if (w.isSolid(fx, gy - k, fz) || w.isWater(fx, gy - k, fz)) ground = gy - k + 1;
      const want = m.flyTo ?? (ground !== null ? ground + 2.2 + Math.sin(m.phase * 0.1) * 0.6 : m.pos.y);
      m.vel.y += ((want - m.pos.y) * 6 - m.vel.y * 2.5) * dt;
      m.vel.y = Math.max(-5, Math.min(5, m.vel.y));
      m.inWater = false;
    } else if (spec.swims && m.inWater) {
      // under the surface, its crest just showing; or at your depth when it hunts you (never out of the water)
      let wy = Math.floor(m.pos.y + spec.h * 0.5);
      if (!w.isWater(fx, wy, fz)) wy = Math.floor(m.pos.y + 0.05);
      while (wy < H - 1 && w.isWater(fx, wy + 1, fz)) wy++;
      let floor = Math.floor(m.pos.y);
      while (floor > 1 && w.isWater(fx, floor - 1, fz)) floor--;
      const want = Math.max(floor + 0.1, Math.min(wy + 0.95 - spec.h * 0.8, m.flyTo ?? wy + 0.9 - spec.h * 0.75));
      m.vel.y += ((want - m.pos.y) * 5 - m.vel.y * 2.5) * dt;
      m.vel.y = Math.max(-4, Math.min(4, m.vel.y));
    } else if (m.inWater) {
      let wy = Math.floor(m.pos.y + 0.05);
      if (!w.isWater(fx, wy, fz)) wy = Math.floor(m.pos.y + spec.h * 0.5);
      while (wy < H - 1 && w.isWater(fx, wy + 1, fz)) wy++;
      const target = wy + 0.875 - spec.sink;
      m.vel.y += (target - m.pos.y) * 12 * dt;
      m.vel.y *= Math.max(0, 1 - 5 * dt);
    } else {
      m.vel.y = Math.max(m.vel.y - GRAVITY * dt, -30);
    }

    const steps = Math.max(1, Math.ceil((Math.abs(m.vel.y) + Math.abs(m.vel.x) + Math.abs(m.vel.z)) * dt / 0.3));
    const h = dt / steps;
    for (let i = 0; i < steps; i++) {
      const wasGround = m.onGround;
      const bx = this.moveAxis(m, 'x', m.vel.x * h);
      const bz = this.moveAxis(m, 'z', m.vel.z * h);
      m.onGround = false;
      if (this.moveAxis(m, 'y', m.vel.y * h)) m.vel.y = 0;
      if (m.ridden && m.wantJump && wasGround && m.leap) { m.vel.y = Math.sqrt(2 * GRAVITY * (m.leap * (m.rested > 0 ? 1.15 : 1) + 0.15)); m.wantJump = false; } // a horse leaps
      if ((bx || bz) && speed && spec.flies) m.vel.y = Math.max(m.vel.y, 3); // (up and over)
      else if ((bx || bz) && speed) {
        if ((wasGround || m.inWater) && this.canStepUp(m, dx, dz)) m.vel.y = Math.max(m.vel.y, m.inWater ? 6 : 7.5);
        else if (m.state === 'charge') m.bonked = true; // (E5) ran headlong into a wall
        else if (wasGround && !hunting) m.heading += rand(Math.PI * 0.5, Math.PI * 1.5); // a wall: turn away
      }
    }
    // turn smoothly toward the heading
    let diff = m.heading - m.yaw;
    diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    m.yaw += diff * Math.min(1, dt * (m.state === 'flee' || hunting ? 10 : 5));
    m.moving = speed > 0;
  }

  // What hurts a night creature where it is: lava (and it burns), cactus beside it, and falls of more than
  // four blocks.
  worldHarm(m, dt) {
    const w = this.world, fx = Math.floor(m.pos.x), fy = Math.floor(m.pos.y + 0.1), fz = Math.floor(m.pos.z);
    if (m.inWater || m.onGround) {
      const fall = (m.fallTop ?? m.pos.y) - m.pos.y;
      m.fallTop = m.pos.y;
      if (fall > 4 && !m.inWater) this.hurtByWorld(m, Math.round((fall - 3) * 2));
    } else m.fallTop = Math.max(m.fallTop ?? m.pos.y, m.pos.y);
    m.harmT = (m.harmT ?? 0) - dt;
    if (m.harmT > 0) return;
    const at = (x, y, z) => { const id = w.get(x, y, z); return id === LAVA || BLOCKS[id]?.variantOf === LAVA ? 'lava' : BLOCKS[id]?.prickly ? 'prickly' : null; };
    if (at(fx, fy, fz) === 'lava') { m.harmT = 0.5; this.hurtByWorld(m, 4); return; }
    const hw = m.spec.w / 2 + 0.1;
    for (const [dx, dz] of [[hw, 0], [-hw, 0], [0, hw], [0, -hw]]) {
      if (at(Math.floor(m.pos.x + dx), fy, Math.floor(m.pos.z + dz)) === 'prickly' || at(fx, fy - 1, fz) === 'prickly') { m.harmT = 0.5; this.hurtByWorld(m, 2); return; }
    }
  }

  animate(m, dt) {
    if (m.far) { m.root.position.copy(m.pos); m.root.rotation.y = m.yaw; return; } // (F1: out of sight)
    const p = m.parts, spec = m.spec;
    m.swing += ((m.moving ? 1 : 0) - m.swing) * Math.min(1, dt * 8);
    m.phase += dt * spec.stride * (m.state === 'flee' ? 1.6 : 1);
    const s = Math.sin(m.phase) * spec.legSwing * m.swing;
    if (p.serpent) { // the body waves as it swims, and the jaw gapes when it strikes
      p.serpent.forEach((seg, i) => { seg.rotation.y = Math.sin(m.phase - i * 0.9) * (i ? 0.35 : 0.2) * (0.4 + m.swing); seg.rotation.x = Math.sin(m.phase * 0.5 - i) * 0.08; });
      p.head.rotation.y = -Math.sin(m.phase) * 0.15 * (0.4 + m.swing);
    } else if (p.newt) {
      // newts scurry: legs paddle sideways and the body and tail wiggle
      p.legs.forEach((leg, i) => { leg.rotation.y = (i === 0 || i === 3 ? s : -s); });
      p.torso.rotation.y = Math.sin(m.phase * 0.5) * 0.25 * m.swing;
      p.tailSegments[0].rotation.y = -Math.sin(m.phase * 0.5) * 0.5 * (0.3 + m.swing);
      p.tailSegments[1].rotation.y = -Math.sin(m.phase * 0.5 - 1) * 0.6 * (0.3 + m.swing);
    } else if (p.legs.length === 2 && !p.arms) {
      p.legs[0].rotation.x = s; p.legs[1].rotation.x = -s;
      // ducks waddle on land and bob on water
      p.torso.rotation.z = m.inWater ? Math.sin(m.phase * 0.3) * 0.05 : Math.sin(m.phase) * 0.12 * m.swing;
    } else if (p.drift) { // ((F6) the Bellwarden's chains and the Squall's wisps: they drift, with no legs)
      p.arms.forEach((arm, i) => { arm.rotation.x = Math.sin(m.phase * 0.4 + i) * 0.25; arm.rotation.z = Math.cos(m.phase * 0.3 + i * 1.7) * 0.2; });
    } else if (p.arms) {
      // two-legged creatures: legs and arms swing opposite; arms lash out when attacking
      p.legs[0].rotation.x = s; p.legs[1].rotation.x = -s;
      const lash = m.swingT > 0 ? -1.4 * Math.sin((m.swingT / 0.3) * Math.PI) : 0;
      p.arms[0].rotation.x = -s * 0.8 + lash - (m.hunting ? 0.5 : 0);
      p.arms[1].rotation.x = s * 0.8 + lash - (m.hunting ? 0.5 : 0);
    } else {
      p.legs.forEach((leg, i) => { leg.rotation.x = (i === 0 || i === 3 ? s : -s); });
    }
    // (gaps A) a moth's wings beat; a scuttler folds its legs away and sits as a boulder while it lurks
    if (p.orbit) p.orbit.rotation.y += dt * 1.2; // (gaps C) the Gloam's eyes
    if (p.wings) p.wings.forEach((wg, i) => { wg.rotation.z = (i ? -1 : 1) * Math.sin(m.phase) * 0.9; });
    if (spec.lurks) {
      m.fold = (m.fold ?? 1) + ((m.hunting || m.awake || m.moving ? 0 : 1) - (m.fold ?? 1)) * Math.min(1, dt * 5);
      p.shell.position.y = 0.3 - 0.28 * m.fold;
      for (const leg of p.legs) leg.visible = m.fold < 0.6;
      p.head.visible = m.fold < 0.6;
    }
    // a thornspitter rears its head back to spit
    if (m.spec.ranged && p.head) p.head.rotation.x = m.swingT > 0 ? -0.6 * Math.sin((m.swingT / 0.3) * Math.PI) : 0;
    // grazing animals lower their heads to eat
    const tilt = m.state === 'graze' ? 0.95 : m.moving ? Math.sin(m.phase * 2) * 0.05 : 0;
    m.headTilt += (tilt - m.headTilt) * Math.min(1, dt * 4);
    if (p.head && !m.spec.ranged) p.head.rotation.x = m.headTilt;
    if (p.tail) p.tail.rotation.z = Math.sin(m.phase * 0.7 + 1) * 0.15;
    this.animateFight(m, p, dt);
    m.root.position.copy(m.pos);
    m.root.rotation.y = m.yaw;
  }

  // (E5) How a creature shows what it's about to do: a hornback lowers its horns, a stalker crouches low, a bulwark
  // hauls its arm back; a dazed one's head lolls.
  animateFight(m, p, dt) {
    const spec = m.spec;
    if (!spec.charges && !spec.pounces && !spec.windup) return;
    const winding = m.winding || m.state === 'wind' || m.windT > 0, rushing = m.rushing || m.state === 'charge' || m.state === 'leap';
    if (p.head) {
      if (spec.charges && (winding || rushing)) p.head.rotation.x = 0.55;
      p.head.rotation.z = m.dazed > 0 ? Math.sin(performance.now() / 90) * 0.35 : 0;
    }
    m.crouch = (m.crouch ?? 0) + ((spec.pounces && winding ? 1 : 0) - (m.crouch ?? 0)) * Math.min(1, dt * 10);
    if (p.torso && spec.pounces) p.torso.position.y = 0.45 - 0.18 * m.crouch;
    if (spec.windup && p.arms) {
      const back = winding ? -2.4 : 0;
      p.arms[1].rotation.x = Math.min(p.arms[1].rotation.x, back);
      if (p.shield) p.shield.rotation.x = m.dazed > 0 ? 0.6 : 0; // (reeling, its guard drops)
    }
  }

  // Same lighting as the blocks: max(daylight x sunlight, warm torch light, ambient).
  light(m, { day, flicker, ambient }, dt) {
    const w = this.world;
    const x = Math.floor(m.pos.x), y = Math.min(H - 1, Math.floor(m.pos.y + m.spec.h * 0.6)), z = Math.floor(m.pos.z);
    const sun = day * skyBrightness(w.skyAt(x, y, z));
    const t = lightBrightness(w.lightAt(x, y, z)) * flicker;
    let r = Math.max(sun, t, ambient), g = Math.max(sun, t * 0.86, ambient), b = Math.max(sun, t * 0.66, ambient);
    if (m.flash > 0) { // red flash when bumped
      m.flash -= dt;
      r = Math.max(r, 0.35); g *= 0.4; b *= 0.4;
    }
    m.material.color.setRGB(r, g, b);
  }

  // ---------- v39: sharing creatures between players ----------

  // A creature someone else's game runs: glide to where it was last said to be, and look the part.
  puppet(m, dt, light) {
    const k = 1 - Math.exp(-10 * dt), t = m.target;
    if (!t) return;
    if (m.pos.distanceToSquared(t) > 64) m.pos.copy(t);
    m.vel.set((t.x - m.pos.x) * 8, (t.y - m.pos.y) * 8, (t.z - m.pos.z) * 8);
    m.pos.lerp(t, k);
    let dy = m.tyaw - m.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    m.yaw += dy * k;
    const f = m.flags | 0;
    m.moving = !!(f & 1); m.state = f & 2 ? 'graze' : f & 4 ? 'flee' : m.moving ? 'walk' : 'idle';
    m.hunting = !!(f & 8); m.inWater = !!(f & 32); m.onGround = !!(f & 128);
    m.winding = !!(f & 512); m.dazed = f & 1024 ? 0.1 : 0; m.rushing = !!(f & 2048); // (E5)
    if (f & 16 && !(m.swingT > 0)) m.swingT = 0.3;
    if (m.swingT > 0) m.swingT -= dt;
    if (f & 64 && !(m.flash > 0)) m.flash = 0.25;
    if (!m.spec.hostile) this.tickBreeding(m, dt);
    this.animate(m, dt);
    this.light(m, light, dt);
  }

  // Is this creature yours for keeps (a pet you tamed, a horse that trusts you)?
  isPet(m) { return !m.puppet && !!(m.tame || (m.trusted && m.spec.horse)); }

  // Before you do anything to a creature: if another game runs it, yours takes it over for a while (so what
  // you do sticks, and the others see it). false (do nothing) if it's someone else's pet or someone else is
  // busy with it. A creature of your own just has its claim renewed.
  take(m) {
    if (!this.owns) return true;
    const now = performance.now();
    if (m.puppet) {
      if (m.claimed) return false;
      m.puppet = false;
      if (m.target) m.pos.copy(m.target);
      m.vel.set(0, 0, 0); m.timer = 1;
    }
    m.claimUntil = now + 8000;
    return true;
  }

  // Everything about a creature that someone else's copy needs (and needs to take it over).
  lookOf(m) {
    const o = { k: m.kind }, n = (v) => Math.round(v);
    if (m.coat != null) o.coat = m.coat;
    if (m.profession) o.prof = m.profession;
    if (m.petName) o.nm = m.petName; // (E6) a wolf's name
    if (m.role) o.role = m.role;
    if (m.sex) o.sex = m.sex;
    if (m.youth > 0) o.yo = n(m.youth);
    if (m.folk != null) o.fk = m.folk;
    if (m.spec.horse) { o.gait = +m.gait.toFixed(2); o.leap = +m.leap.toFixed(2); }
    if (m.tame) o.tame = 1;
    if (m.sitting) o.sit = 1;
    if (m.trusted) o.trust = 1;
    if (m.baby > 0) o.baby = n(m.baby);
    if (m.shornFor > 0) o.shorn = n(m.shornFor);
    if (m.featherFor > 0) o.fe = n(m.featherFor);
    if (m.hideFor > 0) o.hi = n(m.hideFor);
    if (m.slimeFor > 0) o.sl = n(m.slimeFor);
    if (m.love > 0) o.love = n(m.love);
    if (m.breedFor > 0) o.bf = n(m.breedFor);
    if (m.bags) o.bags = m.bags;
    if (m.armoured) o.arm = 1;
    if (m.spec.hostile) o.hp = m.hp;
    if (m.lit > 0) o.lit = 1; // (F6) the Squall's core
    if (m.hpMax) { o.hpm = m.hpMax; o.lv = m.level ?? 0; if (m.bossName) o.bn = m.bossName; } // (a guardian risen again)
    if (m.altar) o.alt = [m.altar.x, m.altar.y, m.altar.z]; // (the Gloam's crater)
    if (m.angry > 0) o.ang = n(m.angry);
    if (m.indoors) o.ind = 1;
    if (m.ridden) o.rid = 1;
    if (m.shed) o.shed = 1;
    if (m.home) o.home = [m.home.x, m.home.z, m.home.houses.indexOf(m.house)];
    if (m.trades) o.trades = m.trades;
    if (m.leaveIn != null) o.leave = n(m.leaveIn);
    if (m.stable) o.stable = m.stable;
    if (m.rested > 0) o.rested = n(m.rested);
    if (m.dying) o.dy = 1;
    return o;
  }

  applyLook(m, o) {
    if (!!o.tame !== !!m.tame) { m.tame = !!o.tame; m.parts.tame?.(m.tame); }
    m.sitting = !!o.sit; m.trusted = !!o.trust;
    const baby = o.baby ?? 0;
    if (baby > 0 || m.baby > 0) { m.baby = baby; m.root.scale.setScalar(m.baseScale * (1 - 0.5 * baby / GROW_TIME)); }
    const shorn = (o.shorn ?? 0) > 0;
    if (shorn !== m.shornFor > 0) m.parts.shear?.(shorn);
    m.shornFor = o.shorn ?? 0; m.featherFor = o.fe ?? 0; m.hideFor = o.hi ?? 0; m.slimeFor = o.sl ?? 0;
    m.love = o.love ?? 0; m.breedFor = o.bf ?? 0;
    if (!!o.bags !== !!m.bags || !!o.arm !== !!m.armoured) { m.bags = o.bags ?? null; m.armoured = !!o.arm; m.parts.gear?.(m.bags, m.armoured); }
    else if (o.bags) m.bags = o.bags;
    if (o.hp != null) m.hp = o.hp;
    m.lit = o.lit ? 1 : 0;
    if (o.hpm) { m.hpMax = o.hpm; m.level = o.lv ?? 0; m.dmgMul = 1 + 0.25 * m.level; if (typeof o.bn === 'string') m.bossName = o.bn.slice(0, 60); }
    if (Array.isArray(o.alt) && o.alt.length === 3 && o.alt.every(Number.isFinite)) m.altar = { x: o.alt[0], y: o.alt[1], z: o.alt[2] };
    m.angry = o.ang ?? 0;
    if (!!o.ind !== !!m.indoors) { m.indoors = !!o.ind; m.root.visible = !m.indoors; }
    m.ridden = !!o.rid; m.shed = !!o.shed;
    if ((o.role ?? m.role) !== m.role) { m.role = o.role; m.profession = o.prof; m.rebuild({ profession: o.prof, role: o.role, sex: o.sex }); }
    m.youth = o.yo ?? 0;
    m.petName = typeof o.nm === 'string' ? o.nm.slice(0, 16) : null; // (E6)
    if (m.role === 'child') m.root.scale.setScalar(m.baseScale * childScale(m.youth));
    if (o.fk != null) m.folk = o.fk;
    if (o.home && !m.home) {
      const v = this.world?.generator.nearestVillage(o.home[0], o.home[1], 1);
      if (v && v.x === o.home[0] && v.z === o.home[1]) { m.home = v; m.house = o.role === 'guard' ? null : v.houses[o.home[2]] ?? v.houses[0]; }
    }
    if (o.trades) m.trades = o.trades;
    if (o.leave != null) m.leaveIn = o.leave;
    m.stable = o.stable ?? m.stable ?? null; m.rested = o.rested ?? 0;
    if (o.dy && !m.dying) { m.dying = 0.4; this.sound?.poof(); }
  }

  // What to send the others (about ten times a second): the creatures this game runs that are near one of
  // them (near(x, z)), each as [uid, x, y, z, yaw, flags, look?] (look when it changed, or every few seconds),
  // and the uids of ones that are gone. flags: 1 moving, 2 grazing, 4 fleeing, 8 hunting, 16 striking,
  // 32 in water, 64 hurt, 128 on the ground, 256 not to be taken over (a pet, or someone's busy with it).
  netOut(near) {
    const now = performance.now(), l = [], seen = new Set();
    for (const m of this.mobs) {
      if (m.puppet || !m.uid || !near(m.pos.x, m.pos.z)) continue;
      if (m.ridden) m.claimUntil = now + 8000;
      seen.add(m.uid);
      const f = (m.moving ? 1 : 0) | (m.state === 'graze' ? 2 : 0) | (m.state === 'flee' ? 4 : 0) | (m.hunting ? 8 : 0) | (m.swingT > 0 ? 16 : 0) |
        (m.inWater ? 32 : 0) | (m.flash > 0 ? 64 : 0) | (m.onGround ? 128 : 0) | (this.isPet(m) || m.claimUntil > now ? 256 : 0) |
        (m.winding ? 512 : 0) | (m.dazed > 0 ? 1024 : 0) | (m.rushing ? 2048 : 0);
      const e = [m.uid, +m.pos.x.toFixed(2), +m.pos.y.toFixed(2), +m.pos.z.toFixed(2), +m.yaw.toFixed(2), f];
      const look = JSON.stringify(this.lookOf(m));
      if (look !== m.sentLook || now > (m.lookAt ?? 0)) { m.sentLook = look; m.lookAt = now + 2500; e.push(JSON.parse(look)); }
      l.push(e);
    }
    const g = [...this.sentUids].filter((u) => !seen.has(u) && !this.mobs.some((m) => m.uid === u && m.puppet)); // (one another game took over isn't gone)
    this.sentUids = seen;
    return { l, g };
  }

  // What another game (player `from`) says about the creatures it runs.
  netIn(from, l = [], g = []) {
    const now = performance.now(), byUid = new Map();
    for (const m of this.mobs) if (m.uid) byUid.set(m.uid, m);
    for (const e of l) {
      if (!Array.isArray(e) || typeof e[0] !== 'string') continue;
      const [uid, x, y, z, yaw, f, look] = e;
      let m = byUid.get(uid);
      if (m && !m.puppet && !m.dying) {
        // this game runs it too: who keeps it? (a pet or a claim beats where it is; between two claims, the
        // lower player number)
        const theirs = (f & 256) !== 0, mine = this.isPet(m) || m.claimUntil > now;
        if (theirs ? mine && this.netId < from : mine || this.owns?.(m.pos.x, m.pos.z, m.pos.y)) continue;
        m.puppet = true;
      }
      if (!m) {
        if (!look || !SPECIES[look.k] || look.dy) continue;
        m = this.spawn(look.k, x, y, z, { coat: look.coat, profession: look.prof, role: look.role, sex: look.sex, gait: look.gait, leap: look.leap });
        m.uid = uid; m.puppet = true; m.yaw = yaw;
        byUid.set(uid, m);
      }
      if (!m.puppet) continue;
      m.from = from; m.seen = now; m.claimed = (f & 256) !== 0;
      (m.target ??= new THREE.Vector3()).set(x, y, z);
      m.tyaw = yaw; m.flags = f;
      if (look) this.applyLook(m, look);
    }
    for (const uid of g) { const m = byUid.get(uid); if (m?.puppet && m.from === from && !m.dying) m.gone = true; }
  }

  // Each frame: take over puppets that have wandered into the part of the world this game runs (unless
  // someone's pet or busy with them), or whose game has gone quiet while they're here.
  netTakeOver(near) {
    if (!this.owns) return;
    const now = performance.now();
    for (const m of this.mobs) {
      if (!m.puppet || m.dying || !m.target) continue;
      // (a night creature near you whose game has stopped sending it, say because that player has died and is
      // looking at the death screen: yours to run now, so a fight isn't left frozen)
      const quiet = m.spec.hostile && now - (m.seen ?? now) > 1200 && near && Math.hypot(m.target.x - near.x, m.target.z - near.z) < 64;
      if (!quiet && (m.claimed || !this.owns(m.target.x, m.target.z, m.target.y))) continue;
      m.puppet = false; m.pos.copy(m.target); m.vel.set(0, 0, 0); m.state = 'idle'; m.timer = rand(0.5, 2);
    }
  }

  // Leaving a multiplayer world: everything is yours again (puppets vanish).
  netClear() {
    for (let i = this.mobs.length - 1; i >= 0; i--) if (this.mobs[i].puppet) { this.mobs[i].dispose(this.scene); this.mobs.splice(i, 1); }
    this.sentUids.clear();
  }

  // ---------- interaction ----------

  // Nearest animal hit by a ray: { mob, t } or null.
  raycast(o, d, maxDist) {
    let best = null;
    for (const m of this.mobs) {
      if (m.dying || m.indoors) continue;
      const hw = m.spec.w / 2;
      const min = [m.pos.x - hw, m.pos.y, m.pos.z - hw], max = [m.pos.x + hw, m.pos.y + m.spec.h, m.pos.z + hw];
      const oo = [o.x, o.y, o.z], dd = [d.x, d.y, d.z];
      let t0 = 0, t1 = maxDist, hit = true;
      for (let a = 0; a < 3 && hit; a++) {
        if (Math.abs(dd[a]) < 1e-9) {
          if (oo[a] < min[a] || oo[a] > max[a]) hit = false;
          continue;
        }
        let ta = (min[a] - oo[a]) / dd[a], tb = (max[a] - oo[a]) / dd[a];
        if (ta > tb) [ta, tb] = [tb, ta];
        t0 = Math.max(t0, ta); t1 = Math.min(t1, tb);
        if (t0 > t1) hit = false;
      }
      if (hit && (!best || t0 < best.t)) best = { mob: m, t: t0 };
    }
    return best;
  }

  // The player taps an animal while holding `held`. Returns { give, take, said }: items to give the
  // player and to take from them (as [[id, count], ...]), and a short message (or '').
  //   yak + empty bucket  -> milk bucket (the yak stays calm)
  //   newt + empty bucket -> slime bucket
  //   duck                -> a feather (one every so often)
  //   alpaca              -> wool (then its coat needs time to regrow)
  //   anything else just bumps the animal, which hops away and runs off
  interact(m, from, held) {
    const give = [], take = [];
    if (!this.take(m)) return { give, take, said: m.tame || m.trusted ? `That ${m.kind} belongs to someone else` : `Someone else is busy with that ${m.kind}`, theirs: true };
    if (held === BUCKET && m.spec.milk) {
      take.push([BUCKET, 1]); give.push([MILK_BUCKET, 1]);
      this.sound?.mob(m.kind, 0.8);
      this.sound?.splash(false);
      return { give, take, said: '' };
    }
    if (held === BUCKET && m.kind === 'newt') {
      if (m.slimeFor > 0) return { give, take, said: 'This newt needs time to make more slime' };
      m.slimeFor = SLIME_SECONDS;
      take.push([BUCKET, 1]); give.push([SLIME_BUCKET, 1]);
      m.state = 'flee'; m.timer = rand(1.5, 2.5);
      this.sound?.mob(m.kind, 1, true);
      return { give, take, said: '' };
    }
    // (gaps B) your companion waits where you tell it, or follows you again
    if (m.spec.companion) {
      if (!m.tame) return { give, take, said: '' };
      m.sitting = !m.sitting; m.state = 'idle';
      return { give, take, said: m.sitting ? `"I'll wait here for you," says ${m.name ?? 'your companion'}` : `"Lead on," says ${m.name ?? 'your companion'}` };
    }
    // (by day, and with no raid on, a guard will teach you to fight: see the trainers in main.js)
    if (m.role === 'guard' && !this.villagerNight() && !this.raid) return { give, take, said: '', trade: true };
    if (m.role === 'guard') return { give, take, said: pick(this.villagerNight() ? ['"Stay near the lamps after dark."', '"Keep close. Things come out of the dark."', `"I'll keep watch. Sleep well."`] : [`"All quiet in ${m.home?.name ?? 'the village'}."`, '"Move along, friend."', '"I keep watch from the towers and the gates."']) };
    if (m.role === 'child') return { give, take, said: pick(['"When I grow up I\'m going to be ' + (/^[aeiou]/.test(m.home?.folk?.[m.folk]?.job ?? 'f') ? 'an ' : 'a ') + (JOB_NAMES[m.home?.folk?.[m.folk]?.job] ?? 'Farmer').toLowerCase() + '!"', '"Tag! You\'re it!"', '"Have you seen a dragon? I have. Nearly."']) };
    if (m.spec.trader) return { give, take, said: '', trade: true };
    // (R4) a mist moth gives a shred of mistcloth (and needs a while to grow more); a driftback takes a lantern pod
    if (m.kind === 'mistmoth') {
      m.state = 'flee'; m.timer = rand(1.5, 2.5); m.heading = Math.atan2(m.pos.x - from.x, m.pos.z - from.z);
      if (m.clothFor > this.clock) return { give, take, said: 'The moth flutters away: it has no mistcloth to spare yet' };
      m.clothFor = (this.clock ?? 0) + 45;
      give.push([MISTCLOTH, 1]);
      return { give, take, said: '' };
    }
    // (R5) a star mote is caught in a glass jar
    if (m.kind === 'starmote') {
      if (held !== GLASS_JAR) return { give, take, said: 'It slips through your fingers like light. A glass jar might hold it' };
      take.push([GLASS_JAR, 1]); give.push([STAR_MOTE, 1]);
      m.dying = 0.4;
      return { give, take, said: '' };
    }
    if (m.kind === 'driftback') {
      if (held !== LANTERN_POD) return { give, take, said: 'The driftback bobs closer, curious. It might carry you, for a lantern pod' };
      take.push([LANTERN_POD, 1]);
      this.sound?.mob(m.kind, 0.6);
      return { give, take, said: '', ride: true };
    }
    if (m.kind === 'beetle') {
      if (m.shed) return { give, take, said: 'The beetle has nothing more to give' };
      m.shed = true; m.state = 'flee'; m.timer = rand(1.5, 2.5);
      give.push([GLOW_SHELL, 1]);
      return { give, take, said: 'The beetle sheds a glowing shell and scuttles off' };
    }
    if (m.spec.horse) {
      // a wild horse has to be won over before it takes a saddle; a tame one can still be fed (to breed)
      if (HORSE_TREATS.includes(held) && !m.tame && !m.trusted && !(m.baby > 0)) {
        take.push([held, 1]);
        this.sound?.mob(m.kind, 0.9);
        m.trust = (m.trust ?? 0) + 1;
        m.trustNeed ??= 2 + Math.floor(Math.random() * 3);
        if (m.trust >= m.trustNeed) { m.trusted = true; m.state = 'idle'; return { give, take, said: 'The horse nuzzles your hand: it trusts you now. Put a saddle on it to ride.' }; }
        return { give, take, said: 'The horse crunches it up and edges closer…' };
      }
      if (held === SADDLE && !m.tame && !m.trusted) return { give, take, said: 'The horse shies away from the saddle: win it over with apples, carrots or sugar first' };
      if (held === SADDLEBAGS || held === HORSE_ARMOUR) {
        if (!m.tame) return { give, take, said: 'Saddle the horse first' };
        if (held === SADDLEBAGS) {
          if (m.bags) return { give, take, said: 'This horse already has saddlebags' };
          m.bags = new Array(9).fill(null);
        } else {
          if (m.armoured) return { give, take, said: 'This horse already wears armour' };
          m.armoured = true;
        }
        take.push([held, 1]);
        m.parts.gear?.(m.bags, m.armoured);
        this.sound?.mob(m.kind, 0.8);
        return { give, take, said: held === SADDLEBAGS ? 'You buckle on the saddlebags: open them with 🎒 while you ride' : 'You fit the horse armour: while you ride, creatures do you half the harm' };
      }
      if (m.tame && HORSE_TREATS.includes(held)) {
        const said = this.feed(m);
        if (said) return { give, take, said };
        take.push([held, 1]);
        this.sound?.mob(m.kind, 0.9);
        return { give, take, said: 'The horse looks around for a mate' };
      }
    }
    if (m.spec.saddles && m.tame) return { give, take, said: '', ride: true };
    if (m.spec.saddles && held === SADDLE) {
      if (m.baby > 0) return { give, take, said: `This ${m.kind} is too young for a saddle` };
      take.push([SADDLE, 1]);
      this.setTame(m);
      m.sitting = true; // a saddled buffalo stays put until you ride it
      this.sound?.mob(m.kind, 0.9);
      return { give, take, said: `You saddle the ${m.kind}: tap it to ride` };
    }
    if (m.spec.breeds?.includes(held) && (!m.spec.tames || m.tame)) {
      const said = this.feed(m);
      if (said) return { give, take, said };
      take.push([held, 1]);
      this.sound?.mob(m.kind, 0.9);
      return { give, take, said: `The ${m.kind} looks around for a mate` };
    }
    if (m.spec.tames) {
      if (m.tame) {
        if (m.spec.rideable) return { give, take, said: '', ride: true };
        m.sitting = !m.sitting;
        m.state = 'idle';
        m.post = m.sitting ? { x: m.pos.x, y: m.pos.y, z: m.pos.z } : null; // (E6) where a guarding wolf keeps watch
        m.job = null; m.goal = null; m.hold = false;
        const who = m.petName ?? `Your ${m.kind}`;
        return { give, take, said: m.sitting ? (wolfLevel(m.train?.guard) ? `${who} stays here and keeps guard` : `${who} sits and waits here`) : `${who} follows you again` };
      }
      if (m.spec.tames.includes(held)) {
        take.push([held, 1]);
        this.sound?.mob(m.kind, 0.9);
        if (Math.random() < 0.4) {
          this.setTame(m);
          return { give, take, said: m.spec.rideable ? 'The camel trusts you now: tap it to ride' : m.kind === 'cat' ? 'The cat is your friend now: it follows you about. Tap it to make it stay.' : 'The wolf is your friend now: it follows you and fights night creatures. Tap it to make it stay.' };
        }
        return { give, take, said: m.spec.rideable ? 'The camel munches the wheat… and wants more' : `The ${m.kind} gulps the fish… and eyes you warily` };
      }
    }
    this.bump(m, from);
    if (m.spec.wool && m.shornFor <= 0) {
      m.shornFor = SHORN_SECONDS;
      m.parts.shear(true);
      give.push([WOOL, Math.random() < 0.5 ? 2 : 1]);
    }
    if (m.kind === 'duck' && m.featherFor <= 0) {
      m.featherFor = FEATHER_SECONDS;
      give.push([FEATHER, 1]);
    }
    if (m.kind === 'buffalo' && !(m.hideFor > 0)) {
      m.hideFor = HIDE_SECONDS;
      give.push([HIDE, 1]);
    }
    return { give, take, said: '' };
  }

  // Breeding timers, the heart over an animal looking for a mate, and a young one growing up.
  tickBreeding(m, dt) {
    if (m.breedFor > 0) m.breedFor -= dt;
    if (m.love > 0) m.love -= dt;
    if (m.love > 0 && !m.heart) { m.heart = heartSprite(); this.scene.add(m.heart); }
    if (m.heart) {
      if (m.love > 0 && !m.dying) m.heart.position.set(m.pos.x, m.pos.y + m.spec.h * (m.baby > 0 ? 0.6 : 1) + 0.3 + Math.sin(m.love * 4) * 0.06, m.pos.z);
      else { this.scene.remove(m.heart); m.heart.material.dispose(); m.heart = null; }
    }
    if (m.baby > 0) {
      m.baby = Math.max(0, m.baby - dt);
      m.root.scale.setScalar(m.baseScale * (1 - 0.5 * m.baby / GROW_TIME));
    }
  }

  // Feed an animal what it breeds on, so it looks for a mate. Returns '' if it took it, or why it wouldn't.
  feed(m) {
    if (m.dying || !m.spec.breeds) return 'It won\'t eat that';
    if (m.baby > 0) return `This ${m.kind} is too young to have young of its own`;
    if (m.breedFor > 0) return `This ${m.kind} isn't ready to have young again yet`;
    if (m.love > 0) return `This ${m.kind} is already looking for a mate`;
    m.love = LOVE_TIME;
    return '';
  }

  // Could this animal be fed to breed now?
  canBreed(m) { return !m.dying && !!m.spec.breeds && !(m.baby > 0) && !(m.breedFor > 0) && !(m.love > 0); }

  // An animal looking for a mate heads for the nearest other of its kind that's looking too; when they meet,
  // a young one is born between them.
  seekMate(m) {
    if (m.sitting || m.state === 'flee') return;
    let best = null, bd = 10;
    for (const o of this.mobs) {
      if (o === m || o.kind !== m.kind || !(o.love > 0) || o.dying) continue;
      const d = Math.hypot(o.pos.x - m.pos.x, o.pos.z - m.pos.z);
      if (d < bd && Math.abs(o.pos.y - m.pos.y) < 3) { bd = d; best = o; }
    }
    if (!best) return;
    if (bd > m.spec.w + 0.4) {
      m.state = 'walk';
      m.timer = 0.5;
      m.heading = Math.atan2(best.pos.x - m.pos.x, best.pos.z - m.pos.z);
      return;
    }
    for (const p of [m, best]) { p.love = 0; p.breedFor = BREED_REST; p.state = 'idle'; p.timer = rand(2, 4); }
    const crowd = this.mobs.filter((o) => o.kind === m.kind && !o.dying && Math.hypot(o.pos.x - m.pos.x, o.pos.z - m.pos.z) < 8).length;
    if (crowd >= CROWD) return;
    // the young one takes its coat from one parent or the other (and once in a while has a coat of its own)
    const coat = m.spec.coats && Math.random() < 0.9 ? pick([m.coat, best.coat]) : undefined;
    // a foal's speed and jump are about the average of its parents', give or take a little
    const stats = m.spec.horse ? { gait: (m.gait + best.gait) / 2 + rand(-0.8, 1), leap: (m.leap + best.leap) / 2 + rand(-0.2, 0.25) } : {};
    const baby = this.spawn(m.kind, (m.pos.x + best.pos.x) / 2, Math.max(m.pos.y, best.pos.y), (m.pos.z + best.pos.z) / 2, { coat, ...stats });
    if (m.spec.horse && (m.tame || best.tame || m.trusted || best.trusted)) baby.trusted = true; // (a foal grows up trusting you)
    baby.baby = GROW_TIME;
    baby.root.scale.setScalar(baby.baseScale * 0.5);
    if (m.tame && best.tame && !m.spec.saddles) this.setTame(baby);
    this.sound?.mob(m.kind, 1.3);
    this.onBred?.(baby);
  }

  setTame(m) {
    m.tame = true;
    m.state = 'idle';
    m.parts.tame?.(true);
  }

  // Pets to save: [kind, x, y, z, sitting, coat].
  pets() {
    return this.mobs.filter((m) => !m.puppet && (m.tame || (m.trusted && m.spec.horse)) && !m.dying && !m.spec.companion).map((m) => [m.kind, +m.pos.x.toFixed(2), +m.pos.y.toFixed(2), +m.pos.z.toFixed(2), !!m.sitting, m.coat ?? null,
      m.kind === 'wolf' ? { nm: m.petName ?? null, tr: m.train ?? null } : m.spec.horse ? { gait: +m.gait.toFixed(2), leap: +m.leap.toFixed(2), tame: !!m.tame, stable: m.stable ?? null, baby: Math.max(0, Math.round(m.baby ?? 0)),
        ...(m.bags ? { bags: m.bags.map((s) => (s ? { ...s } : null)) } : {}), ...(m.armoured ? { armoured: true } : {}), ...(m.rested > 0 ? { rested: Math.round(m.rested) } : {}) } : null]);
  }

  // The player hits a night creature for `amount`. It gets knocked back, flashes, and hunts the
  // player for a while (even on Peaceful). Returns its drops if that hit defeated it.
  // (E5) how: { pierce } for a crossbow bolt, which goes through a bulwark's slab. this.blocked says if the slab
  // took the hit (nothing else happens then).
  hurt(m, amount, from, quiet = false, how = {}) { // (quiet: a guard did it, so it isn't one of yours)
    this.blocked = false;
    if (m.dying || !m.spec.hostile || !this.take(m)) return [];
    if (m.spec.guards && !(m.dazed > 0) && !how.pierce && from) {
      const fx = from.x - m.pos.x, fz = from.z - m.pos.z, l = Math.hypot(fx, fz) || 1;
      if ((fx * Math.sin(m.yaw) + fz * Math.cos(m.yaw)) / l > 0.3) {
        this.blocked = true;
        m.angry = 30; m.seeTimer = 0;
        m.kx = -fx / l * 1.5; m.kz = -fz / l * 1.5;
        this.sound?.place?.('stone');
        return [];
      }
    }
    if (m.spec.shielded && !(m.lit > 0)) { // (F6) the Squall: only while its core is lit
      this.blocked = true; m.angry = 30;
      this.sound?.place?.('glass');
      return [];
    }
    if (m.dazed > 0) amount *= 1.5; // (E5) a reeling creature can't guard itself
    m.hp -= amount;
    m.angry = 30;
    m.seeTimer = 0;
    m.flash = 0.25;
    let dx = m.pos.x - from.x, dz = m.pos.z - from.z;
    const len = Math.hypot(dx, dz) || 1;
    const push = m.spec.heavy ? 2 : 6;
    m.kx = (dx / len) * push; m.kz = (dz / len) * push;
    if (m.onGround && !m.spec.heavy) m.vel.y = 4;
    this.sound?.mob(m.kind, 1, true);
    if (m.hp <= 0) {
      m.dying = 0.4;
      this.sound?.poof();
      if (quiet) return [];
      this.onDefeat?.(m);
      return m.spec.drops();
    }
    return [];
  }

  // (v34) Butcher a farm animal (a pig or a chicken: see spec.livestock). Only grown, untamed ones; it runs off
  // as if bumped until it falls. Returns { drops, why }: why is set (and nothing happens) if it can't be.
  butcher(m, amount, from) {
    if (m.dying || !m.spec.livestock) return { drops: [], why: 'only pigs and chickens are farmed for meat' };
    if (!this.take(m)) return { drops: [], why: `someone else is busy with this ${m.kind}` };
    if (m.baby > 0) return { drops: [], why: `this ${m.kind} is too young` };
    if (m.tame) return { drops: [], why: `this ${m.kind} is a pet` };
    m.hp -= amount;
    this.bump(m, from);
    if (m.hp > 0) return { drops: [] };
    m.dying = 0.4;
    this.sound?.poof();
    return { drops: m.spec.livestock().filter(([, n]) => n > 0) };
  }

  // Knock an animal back: it flashes red, hops away and runs off for a few seconds.
  bump(m, from) {
    if (!this.take(m)) return;
    let dx = m.pos.x - from.x, dz = m.pos.z - from.z;
    const len = Math.hypot(dx, dz) || 1;
    dx /= len; dz /= len;
    m.kx = dx * 6; m.kz = dz * 6;
    if (m.onGround || m.inWater) m.vel.y = 5;
    m.state = 'flee';
    m.timer = rand(3, 4.5);
    m.flash = 0.25;
    this.sound?.mob(m.kind, 1, true);
  }
}
