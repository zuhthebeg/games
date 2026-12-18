// Shock trap, drawn (2026-12-18). View only: the sim (trap.js) owns the trap and the hold.
// A set trap is a dark plate with four prongs on the ground; it blinks while arming and
// glows blue once live. While the beast is held by it, blue arcs crackle around its feet.
import * as THREE from 'three';
export class TrapView {
  constructor(scene) {
    this.t = 0; this.g = new THREE.Group(); this.g.name = 'shock-trap'; this.g.visible = false; scene.add(this.g);
    this.glow = new THREE.MeshBasicMaterial({ color: 0x6fd3ff, transparent: true, opacity: .8 });
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(.55, .62, .12, 12), new THREE.MeshStandardMaterial({ color: 0x2b3340, roughness: .6, metalness: .5 }));
    plate.position.y = .06; this.g.add(plate);
    this.core = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, .14, 10), this.glow); this.core.position.y = .1; this.g.add(this.core);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, pr = new THREE.Mesh(new THREE.ConeGeometry(.07, .42, 5), this.glow); pr.position.set(Math.sin(a) * .42, .3, Math.cos(a) * .42); this.g.add(pr); }
    this.ring = new THREE.Mesh(new THREE.TorusGeometry(1, .06, 6, 36), this.glow); this.ring.rotation.x = Math.PI / 2; this.ring.visible = false; scene.add(this.ring);
    this.light = new THREE.PointLight(0x6fd3ff, 0, 7, 1.6); scene.add(this.light);
  }
  // tr: the set trap { x, z, at } or null; m: the monster; def: its definition (size); clock: sim time.
  update(tr, m, def, clock, dt) {
    this.t += dt; this.g.visible = !!tr;
    if (tr) { this.g.position.set(tr.x, 0, tr.z); const live = clock >= tr.at; this.glow.opacity = live ? .6 + .3 * Math.sin(this.t * 6) : (Math.sin(this.t * 20) > 0 ? .9 : .2); this.core.rotation.y = this.t * 2; }
    const held = m?.hold === 'trap' && m.state !== 'dead';
    this.ring.visible = held;
    if (held) { const r = Math.max(1.2, (def?.dims?.bw || 1) * (def?.scale || 1) * 1.1); this.ring.position.set(m.x, .25 + .15 * Math.sin(this.t * 30), m.z); this.ring.scale.setScalar(r * (1 + .08 * Math.sin(this.t * 40))); this.ring.rotation.z = this.t * 5; this.light.position.set(m.x, 1.2, m.z); this.light.intensity = 2 + Math.random() * 1.5; }
    else if (tr) { this.light.position.set(tr.x, .6, tr.z); this.light.intensity = clock >= tr.at ? .8 : 0; }
    else this.light.intensity = 0;
  }
}
