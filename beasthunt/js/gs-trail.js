import * as THREE from 'three';
// View-only greatsword slash ribbon. Samples the blade in world space while a
// swing is in its active window and fades the strip out after.
// Never touches the simulation, the wire or the sword rig.
// Three rows per sample (inner, middle, tip edge): the inner edge is fully
// dark so the ribbon reads as a soft arc behind the edge, not a solid fan.
const N = 10, ROWS = 3, SPAN = [.5, .8, 1], GAIN = [0, .32, .78];
// Combo stage tint: openers pale steel, later links warmer, finishers and
// charged slams gold-orange, so each step of a chain reads differently.
const TINT = [0xdfeaff, 0xffe3a8, 0xffa040, 0xffc14d, 0xff7a2a];
export class GSTrail {
  constructor(scene, low = false) {
    this.n = low ? 7 : N; this.samples = []; this.fade = 0; this.color = new THREE.Color(TINT[0]); this.alive = false;
    const g = new THREE.BufferGeometry(), count = this.n * ROWS;
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    const index = [];
    for (let i = 0; i < this.n - 1; i++) for (let r = 0; r < ROWS - 1; r++) {
      const a = i * ROWS + r, b = a + ROWS; index.push(a, a + 1, b, a + 1, b + 1, b);
    }
    g.setIndex(index);
    this.mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .9, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
    this.mesh.name = 'gs-slash-trail'; this.mesh.frustumCulled = false; this.mesh.visible = false; this.mesh.renderOrder = 3;
    scene.add(this.mesh);
  }
  // stage: 0..4 index into TINT. active: blade is inside a swing's hit window.
  update(dt, blade, active, stage) {
    if (active && blade) {
      if (!this.alive) { this.samples.length = 0; this.alive = true; }
      this.color.setHex(TINT[Math.max(0, Math.min(TINT.length - 1, stage))]);
      blade.updateWorldMatrix(true, false);
      if (!blade.geometry.boundingBox) blade.geometry.computeBoundingBox();
      const bb = blade.geometry.boundingBox, len = bb.max.z - bb.min.z;
      this.samples.unshift(SPAN.map((f) => blade.localToWorld(new THREE.Vector3(0, 0, bb.min.z + len * f))));
      if (this.samples.length > this.n) this.samples.length = this.n;
      this.fade = 1;
    } else {
      this.alive = false; this.fade = Math.max(0, this.fade - dt * 7);
      // Let the tail chase the blade out instead of freezing in place.
      if (this.samples.length > 1 && this.fade < .7) this.samples.pop();
    }
    const s = this.samples, show = s.length > 1 && this.fade > 0;
    this.mesh.visible = show; if (!show) return;
    const pos = this.mesh.geometry.attributes.position, col = this.mesh.geometry.attributes.color, c = this.color;
    for (let i = 0; i < this.n; i++) {
      const row = s[Math.min(i, s.length - 1)], age = Math.max(0, 1 - i / (s.length - 1 || 1)), k = age * age * this.fade;
      for (let r = 0; r < ROWS; r++) {
        const v = i * ROWS + r, p = row[r], g = GAIN[r] * k;
        pos.setXYZ(v, p.x, p.y, p.z); col.setXYZ(v, c.r * g, c.g * g, c.b * g);
      }
    }
    pos.needsUpdate = true; col.needsUpdate = true;
  }
}
// Which tint a greatsword move gets: light chain by step, B-branch links and
// the spin finisher warmer, charged slams by charge tier.
export function trailStage(p) {
  if (p.combo === -1 || p.cur?.charge > 0) return 2 + Math.min(2, Math.floor(p.clv || 0));
  if (p.cur?.sw === 'spin') return 4;
  return Math.max(0, Math.min(3, p.combo ?? 0));
}
