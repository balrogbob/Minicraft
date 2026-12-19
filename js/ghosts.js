// (F3) How blueprint ghosts are drawn: each cell still to be built is a faint see-through block, all of them in one
// instanced mesh (one draw call), and each ghost has a thin outline round it.
import * as THREE from 'three';

const BOX = new THREE.BoxGeometry(0.92, 0.92, 0.92);

export class CellCloud {
  constructor(scene, color, opacity) {
    this.scene = scene;
    this.mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false });
    this.mesh = null; this.cap = 0;
    this.lineMat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: Math.min(1, opacity * 3) });
    this.boxes = [];
    this.m = new THREE.Matrix4();
  }
  // cells: a flat list x, y, z, ...; boxes: [[x0, y0, z0, w, h, d], ...] to outline.
  set(cells, boxes = []) {
    const n = cells.length / 3;
    if (n > this.cap) {
      if (this.mesh) { this.scene.remove(this.mesh); this.mesh.dispose(); }
      this.cap = Math.max(256, 1 << Math.ceil(Math.log2(n)));
      this.mesh = new THREE.InstancedMesh(BOX, this.mat, this.cap);
      this.mesh.frustumCulled = false; this.mesh.renderOrder = 3;
      this.scene.add(this.mesh);
    }
    if (this.mesh) {
      for (let i = 0; i < n; i++) { this.m.makeTranslation(cells[i * 3] + 0.5, cells[i * 3 + 1] + 0.5, cells[i * 3 + 2] + 0.5); this.mesh.setMatrixAt(i, this.m); }
      this.mesh.count = n;
      this.mesh.instanceMatrix.needsUpdate = true;
      this.mesh.visible = n > 0;
    }
    while (this.boxes.length > boxes.length) { const b = this.boxes.pop(); this.scene.remove(b); b.geometry.dispose(); }
    boxes.forEach(([x, y, z, w, h, d], i) => {
      if (!this.boxes[i]) {
        const g = new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1));
        this.boxes[i] = new THREE.LineSegments(g, this.lineMat);
        this.boxes[i].renderOrder = 3;
        this.scene.add(this.boxes[i]);
      }
      const b = this.boxes[i];
      b.position.set(x + w / 2, y + h / 2, z + d / 2);
      b.scale.set(w + 0.04, h + 0.04, d + 0.04);
      b.visible = true;
    });
  }
  clear() { this.set([], []); }
  get count() { return this.mesh?.visible ? this.mesh.count : 0; }
}
