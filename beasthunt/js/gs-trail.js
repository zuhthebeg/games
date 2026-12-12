import * as THREE from 'three';
// View-only greatsword slash ribbon. Samples the blade's base and tip in world
// space while a swing is in its active window and fades the strip out after.
// Never touches the simulation, the wire or the sword rig.
const N = 16;
// Combo stage tint: openers pale steel, later links warmer, finishers and
// charged slams gold-orange, so each step of a chain reads differently.
const TINT = [0xdfeaff, 0xffe3a8, 0xffa040, 0xffc14d, 0xff7a2a];
export class GSTrail {
  constructor(scene, low = false) {
    this.n = low ? 10 : N; this.samples = []; this.fade = 0; this.color = new THREE.Color(TINT[0]); this.alive = false;
    const g = new THREE.BufferGeometry(), count = this.n * 2;
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    const index = []; for (let i = 0; i < this.n - 1; i++) { const a = i * 2; index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    g.setIndex(index);
    this.mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .85, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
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
      const base = blade.localToWorld(new THREE.Vector3(0, 0, bb.min.z + len * .3)), tip = blade.localToWorld(new THREE.Vector3(0, 0, bb.max.z));
      this.samples.unshift([base, tip]); if (this.samples.length > this.n) this.samples.length = this.n;
      this.fade = 1;
    } else {
      this.alive = false; this.fade = Math.max(0, this.fade - dt * 5);
    }
    const s = this.samples, show = s.length > 1 && this.fade > 0;
    this.mesh.visible = show; if (!show) return;
    const pos = this.mesh.geometry.attributes.position, col = this.mesh.geometry.attributes.color;
    for (let i = 0; i < this.n; i++) {
      const [b, t] = s[Math.min(i, s.length - 1)], k = Math.max(0, 1 - i / (s.length - 1 || 1)) * this.fade;
      pos.setXYZ(i * 2, b.x, b.y, b.z); pos.setXYZ(i * 2 + 1, t.x, t.y, t.z);
      col.setXYZ(i * 2, this.color.r * k * .35, this.color.g * k * .35, this.color.b * k * .35);
      col.setXYZ(i * 2 + 1, this.color.r * k, this.color.g * k, this.color.b * k);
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
