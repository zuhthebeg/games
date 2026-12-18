// Topple finisher mark, drawn (2026-12-18). View only: the sim (finish.js) decides when the
// finisher is ready. A gold gem spins above the toppled beast's head with a pulsing ring, so
// the hunter sees where to stand and that a heavy press now swings the finishing blow.
import * as THREE from 'three';
export class FinishView {
  constructor(scene) {
    this.t = 0; this.g = new THREE.Group(); this.g.name = 'finish-mark'; this.g.visible = false; scene.add(this.g);
    this.mat = new THREE.MeshBasicMaterial({ color: 0xffd257, transparent: true, opacity: .92, depthTest: false });
    this.gem = new THREE.Mesh(new THREE.OctahedronGeometry(.34, 0), this.mat); this.gem.scale.set(1, 1.5, 1); this.gem.renderOrder = 999;
    this.ring = new THREE.Mesh(new THREE.TorusGeometry(.7, .07, 6, 28), this.mat); this.ring.rotation.x = Math.PI / 2; this.ring.renderOrder = 999;
    this.g.add(this.gem, this.ring);
  }
  // spot: { x, y, z } above the head while the finisher is ready, else null.
  update(spot, dt) {
    this.t += dt; this.g.visible = !!spot; if (!spot) return;
    this.g.position.set(spot.x, spot.y + .18 * Math.sin(this.t * 5), spot.z);
    this.gem.rotation.y = this.t * 3; this.ring.scale.setScalar(1 + .2 * Math.sin(this.t * 8)); this.mat.opacity = .7 + .25 * Math.sin(this.t * 8);
  }
}
