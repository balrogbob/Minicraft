// v41: distant land. Past the chunks that are loaded, the world goes on as a cheap blocky sketch of itself,
// worked out from the same terrain generator: hills, mountains with snow, sea, sand, snowy tundra and the other lands, in steps
// FAR_CELL blocks wide. It is built in square tiles a few at a time as you move, and it hides itself wherever
// the real chunks are, so it only ever fills the gap between them and the horizon.

import * as THREE from 'three';
import { CHUNK, SEA_LEVEL, SNOW_LINE } from './terrain.js';
import { gfxUniforms, gfxMaterials, GFX_PT_HEAD, GFX_CLOUD } from './graphics.js';

// (F1) Tiles come in three sizes, all STEPS x STEPS steps: the nearest 64 blocks wide in steps of 4, then 128 in
// steps of 8, then 256 in steps of 16, further out (a quadtree: a big tile too near splits into four smaller).
// So the far land is about half as many meshes, with fewer triangles the further they are.
const STEPS = 16;
const TILE = 64; // blocks per tile at the finest level (each level up doubles it)
const LEVELS = 3;
const SPLIT = [0, 64, 160]; // a tile of level L nearer than this past the loaded square splits into level L - 1
const SKIRT = 6; // tiles hang a short wall this deep round their edges, so no cracks show where sizes meet
export const FAR_REACH = 192; // how far past the loaded chunks it goes, in blocks
const PER_FRAME = 2; // tiles built per frame at most (each samples the generator 18 x 18 times)

// colours, in sRGB (converted when the mesh is built)
const C = {
  grass: [0.37, 0.6, 0.25], forest: [0.26, 0.47, 0.2], sand: [0.86, 0.8, 0.56], snow: [0.93, 0.95, 0.98],
  tundra: [0.82, 0.88, 0.86], swamp: [0.3, 0.4, 0.22], steppe: [0.74, 0.66, 0.38], canyon: [0.74, 0.42, 0.26], terra: [0.66, 0.4, 0.3],
  oldwood: [0.2, 0.38, 0.16], stone: [0.5, 0.5, 0.52], water: [0.2, 0.38, 0.72], ice: [0.72, 0.84, 0.94], dirt: [0.47, 0.36, 0.25],
};
const lin = (c) => c.map((v) => Math.pow(v, 2.2));
const CL = Object.fromEntries(Object.entries(C).map(([k, v]) => [k, lin(v)]));

export class FarLand {
  // gen: the world's terrain Generator; dayU: the daylight uniform the world materials use
  constructor(scene, gen, dayU) {
    this.scene = scene;
    this.gen = gen;
    this.tiles = new Map(); // "tx,tz" -> mesh
    this.group = new THREE.Group();
    this.group.name = 'far land';
    scene.add(this.group);
    this.uInner = { value: 96 }; // loaded chunks reach this far from uCentre (half a square's side)
    this.uCentre = { value: new THREE.Vector2() };
    this.material = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
    this.material.onBeforeCompile = (shader) => {
      shader.uniforms.uDay = dayU; shader.uniforms.uInner = this.uInner; shader.uniforms.uCentre = this.uCentre;
      shader.uniforms.uPTPass = gfxUniforms.uPTPass; shader.uniforms.uPTFar = gfxUniforms.uPTFar;
      shader.uniforms.uCloudMap = gfxUniforms.uCloudMap; shader.uniforms.uCloud = gfxUniforms.uCloud; shader.uniforms.uSunDir = gfxUniforms.uSunDir;
      shader.vertexShader = 'varying vec3 vFarP;\n' + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvFarP = (modelMatrix * vec4(position, 1.0)).xyz;');
      shader.fragmentShader = 'uniform float uDay;\nuniform float uInner;\nuniform vec2 uCentre;\nvarying vec3 vFarP;\nuniform vec3 uSunDir;\n' + GFX_PT_HEAD + GFX_CLOUD + shader.fragmentShader
        .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nvec2 farD = abs(vFarP.xz - uCentre);\nif (max(farD.x, farD.y) < uInner) discard; // (the real chunks are here)')
        .replace('#include <color_fragment>', '#include <color_fragment>\nvec3 farC = diffuseColor.rgb;\ndiffuseColor.rgb *= max(uDay, 0.03);\n#ifdef GFX_CLOUDS\nif (uCloud.w > 0.0) diffuseColor.rgb *= 1.0 - 0.6 * uCloud.w * gfxCloud(vFarP, uSunDir) * smoothstep(0.02, 0.25, uSunDir.y); // (F10: cloud shadows)\n#endif\n')
        // (v46: path tracing's plain pictures, see graphics.js)
        .replace('#include <dithering_fragment>', '#include <dithering_fragment>\n#ifdef GFX_PT\nif (uPTPass > 0.5) { vec3 fn = normalize(cross(dFdx(vFarP), dFdy(vFarP))); if (dot(fn, cameraPosition - vFarP) < 0.0) fn = -fn; gl_FragColor = gfxPTOut(farC, vFarP, fn, 0.0, 0.0); }\n#endif\n');
    };
    this.material.customProgramCacheKey = () => 'far-land:' + Object.keys(this.material.defines ?? {}).join(','); // (v48: see gfxDefines)
    gfxMaterials.add(this.material);
    this.material.userData.ptWorld = true;
    this.on = true;
  }

  setGenerator(gen) { if (gen !== this.gen) { this.gen = gen; this.clear(); } }

  clear() {
    for (const m of this.tiles.values()) { this.group.remove(m); m.geometry.dispose(); }
    this.tiles.clear();
  }

  dispose() { this.clear(); this.scene.remove(this.group); gfxMaterials.delete(this.material); this.material.dispose(); }

  // every frame: (cx, cz) the chunk the loaded square is centred on, r its radius in chunks
  update(camPos, cx, cz, r) {
    this.group.visible = this.on && !!this.gen && !this.hush; // ((R1) none in the Hush)
    if (!this.group.visible) return;
    const inner = (r + 0.5) * CHUNK; // (the loaded square runs from cx - r to cx + r chunks)
    this.uInner.value = inner - 2;
    this.uCentre.value.set((cx + 0.5) * CHUNK, (cz + 0.5) * CHUNK);
    const outer = inner + FAR_REACH;
    const ccx = (cx + 0.5) * CHUNK, ccz = (cz + 0.5) * CHUNK;
    const want = new Set(), todo = [];
    // from the biggest tiles down: a tile wholly in the loaded square or past the reach is skipped, one too near
    // for its size splits into four
    const visit = (L, tx, tz) => {
      const size = TILE << L, x0 = tx * size, z0 = tz * size;
      if (x0 >= ccx - inner && x0 + size <= ccx + inner && z0 >= ccz - inner && z0 + size <= ccz + inner) return;
      const dx = Math.max(0, Math.abs(x0 + size / 2 - camPos.x) - size / 2), dz = Math.max(0, Math.abs(z0 + size / 2 - camPos.z) - size / 2);
      const d = Math.hypot(dx, dz);
      if (d > outer) return;
      if (L > 0 && d < inner + SPLIT[L]) { for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) visit(L - 1, tx * 2 + i, tz * 2 + j); return; }
      const k = `${L},${tx},${tz}`;
      want.add(k);
      if (!this.tiles.has(k)) todo.push([d, L, tx, tz, k]);
    };
    const top = TILE << (LEVELS - 1);
    for (let tx = Math.floor((camPos.x - outer) / top); tx <= Math.floor((camPos.x + outer) / top); tx++) {
      for (let tz = Math.floor((camPos.z - outer) / top); tz <= Math.floor((camPos.z + outer) / top); tz++) visit(LEVELS - 1, tx, tz);
    }
    // tiles no longer wanted go once the ones taking their place are built (so no gap opens meanwhile), or at once
    // when they're past the reach
    for (const [k, m] of this.tiles) {
      if (want.has(k)) continue;
      if (todo.length && m.userData.d <= outer) continue;
      this.group.remove(m); m.geometry.dispose(); this.tiles.delete(k);
    }
    for (const m of this.tiles.values()) m.userData.d = Math.hypot(Math.max(0, Math.abs(m.userData.mid[0] - camPos.x) - m.userData.half), Math.max(0, Math.abs(m.userData.mid[1] - camPos.z) - m.userData.half));
    todo.sort((a, b) => a[0] - b[0]);
    for (const [, L, tx, tz, k] of todo.slice(0, PER_FRAME)) {
      const size = TILE << L;
      const m = new THREE.Mesh(this.buildTile(tx * size, tz * size, size / STEPS), this.material);
      m.matrixAutoUpdate = false;
      m.userData.noShadow = true;
      m.userData.mid = [tx * size + size / 2, tz * size + size / 2]; m.userData.half = size / 2; m.userData.d = 0;
      this.group.add(m);
      this.tiles.set(k, m);
    }
  }

  // one tile: a flat top for each step, at the land's height there (or the sea's), with walls down to the
  // lower neighbour on each side, so hills read as blocky steps
  // (F1) cell: blocks per step (4, 8 or 16, by the tile's size)
  buildTile(x0, z0, FAR_CELL) {
    const g = this.gen, N = STEPS + 2;
    const hs = new Float32Array(N * N), cols = new Array(N * N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = x0 + (i - 1) * FAR_CELL + FAR_CELL / 2, z = z0 + (j - 1) * FAR_CELL + FAR_CELL / 2;
      const h = g.height(x, z), biome = g.biomeAt(x, z), land = g.surfaceLand(x, z, h);
      let top = h + 1, c;
      if (h < SEA_LEVEL) { top = SEA_LEVEL + 0.9; c = biome === 'tundra' ? CL.ice : CL.water; }
      else if (land === 'canyon') c = CL.canyon; // (mesas are bare, however high)
      else if (h >= SNOW_LINE) c = CL.snow;
      else if (h >= SNOW_LINE - 6) c = CL.stone;
      else if (land === 'swamp') c = CL.swamp;
      else if (biome === 'desert' || h <= SEA_LEVEL + 1) c = CL.sand;
      else if (biome === 'tundra') c = CL.tundra;
      else if (land === 'forest') c = CL.oldwood;
      else if (land === 'steppe') c = CL.steppe;
      else c = (g.plants(x / 40, z / 40, 1) > 0.05 ? CL.forest : CL.grass); // (woods: a darker green)
      hs[j * N + i] = top; cols[j * N + i] = c;
    }
    const pos = [], col = [], idx = [];
    const quad = (a, b, cc, d, c, k) => {
      const n = pos.length / 3;
      pos.push(...a, ...b, ...cc, ...d);
      for (let q = 0; q < 4; q++) col.push(c[0] * k, c[1] * k, c[2] * k);
      idx.push(n, n + 1, n + 2, n, n + 2, n + 3);
    };
    for (let j = 1; j <= STEPS; j++) for (let i = 1; i <= STEPS; i++) {
      const h = hs[j * N + i], c = cols[j * N + i];
      const xa = x0 + (i - 1) * FAR_CELL, xb = xa + FAR_CELL, za = z0 + (j - 1) * FAR_CELL, zb = za + FAR_CELL;
      quad([xa, h, za], [xa, h, zb], [xb, h, zb], [xb, h, za], c, 1);
      const side = c === CL.canyon ? CL.terra : c === CL.grass || c === CL.forest || c === CL.tundra || c === CL.swamp || c === CL.steppe || c === CL.oldwood ? CL.dirt : c === CL.water || c === CL.ice ? CL.water : c;
      // walls where this step stands above a neighbour (that neighbour's own tile draws the rest)
      const hw = hs[j * N + i - 1], he = hs[j * N + i + 1], hn = hs[(j - 1) * N + i], hsouth = hs[(j + 1) * N + i];
      if (hw < h) quad([xa, hw, za], [xa, hw, zb], [xa, h, zb], [xa, h, za], side, 0.8);
      if (he < h) quad([xb, he, zb], [xb, he, za], [xb, h, za], [xb, h, zb], side, 0.8);
      if (hn < h) quad([xb, hn, za], [xa, hn, za], [xa, h, za], [xb, h, za], side, 0.65);
      if (hsouth < h) quad([xa, hsouth, zb], [xb, hsouth, zb], [xb, h, zb], [xa, h, zb], side, 0.65);
      // (F1) the skirt: round the tile's edge, a wall down past the lower of the two sides
      if (i === 1) { const b = Math.min(h, hw) - SKIRT; quad([xa, b, za], [xa, b, zb], [xa, h, zb], [xa, h, za], side, 0.8); }
      if (i === STEPS) { const b = Math.min(h, he) - SKIRT; quad([xb, b, zb], [xb, b, za], [xb, h, za], [xb, h, zb], side, 0.8); }
      if (j === 1) { const b = Math.min(h, hn) - SKIRT; quad([xb, b, za], [xa, b, za], [xa, h, za], [xb, h, za], side, 0.65); }
      if (j === STEPS) { const b = Math.min(h, hsouth) - SKIRT; quad([xa, b, zb], [xb, b, zb], [xb, h, zb], [xa, h, zb], side, 0.65); }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    geo.setIndex(idx);
    geo.computeBoundingSphere();
    return geo;
  }
}
