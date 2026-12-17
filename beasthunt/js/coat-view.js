// Mutant's ice coat, drawn (2026-12-18). View only: the sim (COAT) owns the coat and its health.
// Jagged ice plates ring the Mutant's body while the coat holds, a cold light glows on it, and
// the plates shrink as hunters chip the coat away, so the closer they are to breaking it the
// smaller the shell. When the coat goes, the plates vanish (the sim bursts the ice).
import * as THREE from 'three';
const N = 9;
export class CoatView {
  constructor(scene) {
    this.t = 0; this.g = new THREE.Group(); this.g.name = 'ice-coat'; this.g.visible = false; scene.add(this.g);
    this.mat = new THREE.MeshStandardMaterial({ color: 0xcff4ff, emissive: 0x3aa8ff, emissiveIntensity: .7, roughness: .15, metalness: .1, transparent: true, opacity: .78, flatShading: true });
    this.geo = new THREE.OctahedronGeometry(1, 0);
    this.plates = Array.from({ length: N }, (_, i) => { const m = new THREE.Mesh(this.geo, this.mat); m.castShadow = false; this.g.add(m); return { m, a: i * Math.PI * 2 / N + (i % 3) * .3, y: .25 + (i * 37 % 10) / 10 * .7, w: .8 + (i * 53 % 10) / 25 }; });
    this.light = new THREE.PointLight(0x8fdcff, 0, 9, 1.6); this.g.add(this.light);
  }
  // m: the monster state (m.coat = { hp, max, until }); def: its definition (size).
  update(m, def, dt) {
    const c = m?.coat; this.t += dt; this.g.visible = !!c && m.state !== 'dead'; if (!this.g.visible) { this.light.intensity = 0; return; }
    const s = def.scale || 1, h = (def.dims?.h || 2) * s, r = Math.max(.7, (def.dims?.bw || 1) * s * .75), f = Math.max(.15, Math.min(1, c.hp / (c.max || 1)));
    this.g.position.set(m.x, 0, m.z); this.g.rotation.y = (m.yaw || 0) + this.t * .25;
    for (const p of this.plates) {
      const k = (.42 + .3 * p.w) * h * .32 * (.45 + .55 * f);
      p.m.position.set(Math.sin(p.a) * r, h * p.y, Math.cos(p.a) * r); p.m.scale.set(k * .55, k * 1.5, k * .55); p.m.rotation.set(.35 * Math.sin(p.a * 2), p.a, .25 * Math.cos(p.a));
    }
    this.mat.opacity = .45 + .35 * f; this.mat.emissiveIntensity = .5 + .3 * Math.sin(this.t * 3);
    this.light.position.set(0, h * .7, 0); this.light.intensity = 1.2 + .5 * f;
  }
}
