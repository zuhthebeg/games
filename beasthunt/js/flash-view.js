// Flash orb, drawn (2026-12-18). View only: the sim (flash.js) owns the throw and the blinding.
// A thrown orb is a small glowing ball on an arc; the burst is a white sphere that swells and
// fades with a strong light; a blinded beast has little stars circling over its head.
import * as THREE from 'three';
import { flashPos } from './flash.js?v=20261221bh199';
export class FlashView {
  constructor(scene) {
    this.t = 0; this.pop = 0;
    this.orb = new THREE.Mesh(new THREE.SphereGeometry(.16, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfff6c8 })); this.orb.visible = false; scene.add(this.orb);
    this.burstMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false });
    this.burst = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), this.burstMat); this.burst.visible = false; scene.add(this.burst);
    this.light = new THREE.PointLight(0xfff6c8, 0, 30, 1.4); scene.add(this.light);
    this.stars = new THREE.Group(); this.stars.visible = false; scene.add(this.stars);
    const sm = new THREE.MeshBasicMaterial({ color: 0xfff27a });
    for (let i = 0; i < 5; i++) { const s = new THREE.Mesh(new THREE.OctahedronGeometry(.16), sm); const a = i / 5 * Math.PI * 2; s.position.set(Math.sin(a), 0, Math.cos(a)); this.stars.add(s); }
  }
  // Called on the sim's flashPop event.
  popAt(x, z) { this.pop = .45; this.burst.position.set(x, 1.2, z); this.light.position.set(x, 2, z); }
  // fb: the thrown orb { x0, z0, x, z, t0, at } or null; m: monster; head: its head part or null.
  update(fb, m, head, def, clock, dt) {
    this.t += dt;
    this.orb.visible = !!fb;
    if (fb) { const q = flashPos(fb, clock); this.orb.position.set(q.x, q.y, q.z); this.orb.scale.setScalar(1 + .3 * Math.sin(this.t * 30)); }
    if (this.pop > 0) { this.pop = Math.max(0, this.pop - dt); const k = 1 - this.pop / .45; this.burst.visible = true; this.burst.scale.setScalar(1 + k * 5); this.burstMat.opacity = .85 * (1 - k); this.light.intensity = 9 * (1 - k); }
    else { this.burst.visible = false; this.light.intensity = 0; }
    const blind = m?.hold === 'flash' && m.state !== 'dead';
    this.stars.visible = blind;
    if (blind) { const s = Math.max(.8, (def?.scale || 1) * .9), h = head || m; this.stars.position.set(h.x, (m.y || 0) + (def?.dims?.h || 2) * (def?.scale || 1) * .9 + .6, h.z); this.stars.scale.setScalar(s); this.stars.rotation.y = this.t * 4; }
  }
}
