// (F2) Every chunk's meshes in a few big ones: each 16-high section of each chunk is a piece of a BatchedMesh, and a
// whole BatchedMesh is drawn with a single draw call (WebGL's multi-draw), instead of one or two for every chunk.
// Before each picture (the view, a shadow, a mirror) each works out which of its pieces are in that camera's view,
// by their boxes, and for the view itself which aren't hidden away in caves (`cull`: see World.caveCull), and
// sorts them: the near ones first, or for water the far ones first, so it blends right.
//
// The pieces go in pages (ChunkPage) of a fixed size, each a BatchedMesh, added as they're needed: a page that's
// full is never made bigger (that would mean copying everything in it and sending it all to the GPU again, a long
// pause), another is started; one that's emptied is let go (but the last). In a page, room for a piece is found
// among the gaps pieces have left (the best fit: gaps next to each other are joined up), since three.js's own
// BatchedMesh only ever adds pieces at the end of its buffers, and compacts them (optimize) by copying the lot.
import * as THREE from './lib/three.module.min.js';

const ATTRS = [['position', 3], ['uv', 2], ['color', 3], ['torch', 1], ['sky', 1]];
const GRAIN = 64; // room is given in steps this big
const roomFor = (n) => Math.ceil(n / GRAIN) * GRAIN;
const _frustum = new THREE.Frustum(), _m = new THREE.Matrix4(), _cam = new THREE.Vector3(), _dir = new THREE.Vector3();

// Free room in a buffer: gaps as [start, size], in order. take() finds the smallest that fits; give() puts room
// back, joined to the gaps on either side.
class Gaps {
  constructor(size) { this.list = [[0, size]]; }
  take(n) {
    let best = -1;
    for (let i = 0; i < this.list.length; i++) if (this.list[i][1] >= n && (best < 0 || this.list[i][1] < this.list[best][1])) best = i;
    if (best < 0) return -1;
    const g = this.list[best], at = g[0];
    if (g[1] === n) this.list.splice(best, 1); else { g[0] += n; g[1] -= n; }
    return at;
  }
  give(at, n) {
    const L = this.list;
    let i = 0;
    while (i < L.length && L[i][0] < at) i++;
    L.splice(i, 0, [at, n]);
    if (i + 1 < L.length && L[i][0] + L[i][1] === L[i + 1][0]) { L[i][1] += L[i + 1][1]; L.splice(i + 1, 1); }
    if (i > 0 && L[i - 1][0] + L[i - 1][1] === L[i][0]) { L[i - 1][1] += L[i][1]; L.splice(i, 1); }
  }
}

export class ChunkPage extends THREE.BatchedMesh {
  constructor(material, vertices) {
    super(1024, vertices, vertices * 2, material);
    this.frustumCulled = false; // (each piece is checked on its own)
    this.pieces = []; // by instance id: { page, inst, geo, box (world), mx, my, mz (its middle), chunk, s, d } or null
    this.count = 0;
    this.gapsV = new Gaps(vertices); this.gapsI = new Gaps(vertices * 2);
    this.order = [];
    this.cull = null; // (camera) -> null, or a test a piece must pass to be drawn in that camera's picture
    this.drawn = 0; // pieces drawn in the last picture
    this.visible = false; // (until its first piece: it has no buffers before that)
  }

  // Add a geometry as a piece (null if there's no room for it here)
  add(g, nv, ni, c, s, ox, oy, oz) {
    const rv = roomFor(nv), ri = roomFor(ni);
    const vs = this.gapsV.take(rv);
    if (vs < 0) return null;
    const is = this.gapsI.take(ri);
    if (is < 0) { this.gapsV.give(vs, rv); return null; }
    // (BatchedMesh adds at its _next* starts: pointed at the room chosen here; nothing else uses them)
    this._nextVertexStart = vs; this._nextIndexStart = is;
    const geo = this.addGeometry(g, rv, ri);
    if (this._instanceInfo.length >= this.maxInstanceCount && !this._availableInstanceIds.length) this.setInstanceCount(this.maxInstanceCount * 2); // (small: just its textures)
    const inst = this.addInstance(geo);
    this.setMatrixAt(inst, _m.makeTranslation(ox, oy, oz));
    const p = { page: this, inst, geo, box: new THREE.Box3(), mx: 0, my: 0, mz: 0, chunk: c, s, d: 0 };
    this.pieces[inst] = p;
    this.count++;
    this.visible = true;
    return p;
  }
  // Put a geometry in place of a piece's, if it fits the piece's room (and doesn't leave most of it empty)
  replace(p, g, nv, ni) {
    const info = this._geometryInfo[p.geo];
    if (nv > info.reservedVertexCount || ni > info.reservedIndexCount || roomFor(nv) * 2 < info.reservedVertexCount) return false;
    this.setGeometryAt(p.geo, g);
    return true;
  }
  remove(p) {
    const info = this._geometryInfo[p.geo];
    this.gapsV.give(info.vertexStart, info.reservedVertexCount);
    this.gapsI.give(info.indexStart, info.reservedIndexCount);
    this.deleteInstance(p.inst);
    info.active = false; this._availableGeometryIds.push(p.geo); this._visibilityChanged = true; // (deleteGeometry, without its search for the instance)
    this.pieces[p.inst] = null;
    this.count--;
  }

  // The arrays of one piece as it is drawn (for tests: see World.verifyMeshes): positions, uvs, torch light, and
  // its indices counted from its own first vertex.
  arrays(p) {
    const info = this._geometryInfo[p.geo], at = this.geometry.attributes;
    const v0 = info.vertexStart, n = info.vertexCount;
    const index = this.geometry.index.array.slice(info.indexStart, info.indexStart + info.indexCount).map((x) => x - v0);
    return { position: at.position.array.subarray(v0 * 3, (v0 + n) * 3), uv: at.uv.array.subarray(v0 * 2, (v0 + n) * 2), torch: at.torch.array.subarray(v0, v0 + n), index };
  }
  indexCount(p) { return this._geometryInfo[p.geo].indexCount; }

  // Which pieces this picture draws, and in what order (in place of BatchedMesh's own: by box, not sphere, and
  // with the cave test for the view)
  onBeforeRender(renderer, scene, camera, geometry) {
    const bytes = geometry.getIndex().array.BYTES_PER_ELEMENT;
    const starts = this._multiDrawStarts, counts = this._multiDrawCounts, ids = this._indirectTexture.image.data;
    _frustum.setFromProjectionMatrix(_m.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    const test = this.cull?.(camera) ?? null;
    _cam.setFromMatrixPosition(camera.matrixWorld);
    _dir.set(0, 0, -1).transformDirection(camera.matrixWorld);
    const order = this.order, pieces = this.pieces;
    order.length = 0;
    for (let i = 0; i < pieces.length; i++) {
      const p = pieces[i];
      if (!p || !_frustum.intersectsBox(p.box) || (test && !test(p))) continue;
      p.d = (p.mx - _cam.x) * _dir.x + (p.my - _cam.y) * _dir.y + (p.mz - _cam.z) * _dir.z;
      order.push(p);
    }
    if (this.material.transparent) order.sort((a, b) => b.d - a.d); else order.sort((a, b) => a.d - b.d);
    const info = this._geometryInfo;
    for (let k = 0; k < order.length; k++) {
      const g = info[order[k].geo];
      starts[k] = g.start * bytes; counts[k] = g.count; ids[k] = order[k].inst;
    }
    this._indirectTexture.needsUpdate = true;
    this._multiDrawCount = order.length;
    this._visibilityChanged = false;
    this.drawn = order.length;
  }
}

// All the chunk pieces of one kind (solid blocks, or water): the pages they're in.
// pageSize: vertices in a page (1 << 19 is 20 MB of them, and 4 MB of indices); setup(page) for each new page.
export class ChunkBatch {
  constructor(material, scene, pageSize, setup) {
    this.material = material; this.scene = scene; this.pageSize = pageSize; this.setup = setup;
    this.pages = [];
  }
  get drawn() { let n = 0; for (const p of this.pages) n += p.drawn; return n; }
  get count() { let n = 0; for (const p of this.pages) n += p.count; return n; }

  // Put a mesher result `a` in as section s of chunk c, in place of piece `old` (or null). Returns the piece (which
  // can be a new one), or null when a is empty.
  set(old, a, c, s, ox, oy, oz) {
    if (!a || !a.index.length) { if (old) this.remove(old); return null; }
    const g = new THREE.BufferGeometry();
    for (const [name, n] of ATTRS) g.setAttribute(name, new THREE.BufferAttribute(a[name], n));
    g.setIndex(new THREE.BufferAttribute(a.index, 1));
    const nv = a.position.length / 3, ni = a.index.length;
    let p = old && old.page.replace(old, g, nv, ni) ? old : null;
    if (!p) {
      if (old) this.remove(old, true);
      for (const page of this.pages) if ((p = page.add(g, nv, ni, c, s, ox, oy, oz))) break;
      if (!p) {
        const page = new ChunkPage(this.material, Math.max(this.pageSize, roomFor(nv)));
        this.setup(page);
        this.scene.add(page);
        this.pages.push(page);
        p = page.add(g, nv, ni, c, s, ox, oy, oz);
      }
    }
    // its box: from the mesher (chunk-local), moved to where the chunk is
    const [, , , , x0, y0, z0, x1, y1, z1] = a.sphere;
    p.box.min.set(x0 + ox, y0 + oy, z0 + oz); p.box.max.set(x1 + ox, y1 + oy, z1 + oz);
    p.mx = (x0 + x1) / 2 + ox; p.my = (y0 + y1) / 2 + oy; p.mz = (z0 + z1) / 2 + oz;
    const info = p.page._geometryInfo[p.geo];
    info.boundingBox = new THREE.Box3(new THREE.Vector3(x0, y0, z0), new THREE.Vector3(x1, y1, z1));
    info.boundingSphere = info.boundingBox.getBoundingSphere(new THREE.Sphere());
    return p;
  }
  // keep: don't let its page go even if it's empty now (a piece is about to go in again)
  remove(p, keep = false) {
    const page = p.page;
    page.remove(p);
    if (!keep && !page.count && this.pages.length > 1) {
      this.pages.splice(this.pages.indexOf(page), 1);
      page.removeFromParent();
      page.dispose();
    }
  }
  dispose() { for (const p of this.pages) { p.removeFromParent(); p.dispose(); } this.pages = []; }
}
