// Shock trap, drawn (2026-12-18). View only: the sim (trap.js) owns the trap and the hold.
// A set trap is a six-sided iron plate with a yellow and black rim, a copper coil round a glowing
// core and four copper-tipped prongs, with a thin ring on the ground at its reach; it blinks while
// arming and glows blue once live. While the beast is held by it, blue arcs crackle around its feet.
import * as THREE from 'three';
import { TRAP } from './trap.js?v=20261231bh407';
export class TrapView {
  constructor(scene) {
    this.t = 0; this.g = new THREE.Group(); this.g.name = 'shock-trap'; this.g.visible = false; scene.add(this.g);
    this.glow = new THREE.MeshBasicMaterial({ color: 0x6fd3ff, transparent: true, opacity: .8 });
    const steel = new THREE.MeshStandardMaterial({ color: 0x3a4250, roughness: .45, metalness: .7, flatShading: true });
    const copper = new THREE.MeshStandardMaterial({ color: 0xc87a3a, emissive: 0x3a1a08, emissiveIntensity: .3, roughness: .35, metalness: .8, flatShading: true });
    const hazard = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .6, metalness: .3, flatShading: true });
    // A six-sided iron plate with a yellow and black warning rim, so the set trap reads at a glance.
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(.6, .68, .12, 6), steel); plate.position.y = .06; this.g.add(plate);
    const rimGeo = new THREE.CylinderGeometry(.72, .74, .07, 24, 1, true), rp = rimGeo.attributes.position, rc = [];
    for (let i = 0; i < rp.count; i++) { const a = Math.atan2(rp.getZ(i), rp.getX(i)), on = Math.floor((a / (Math.PI * 2) + 1) * 12 + rp.getY(i) * 6) % 2; rc.push(...(on ? [.95, .76, .1] : [.08, .08, .09])); }
    rimGeo.setAttribute('color', new THREE.Float32BufferAttribute(rc, 3)); const rim = new THREE.Mesh(rimGeo, hazard); rim.position.y = .05; this.g.add(rim);
    // The charge column: a copper coil wound round a glowing core, capped with a steel disc.
    this.core = new THREE.Group(); this.core.position.y = .12; this.g.add(this.core);
    this.core.add(new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, .62, 8), this.glow).translateY(.31));
    this.core.add(new THREE.Mesh(new THREE.IcosahedronGeometry(.13, 0), this.glow).translateY(.66));
    const helix = new THREE.CatmullRomCurve3(Array.from({ length: 41 }, (_, i) => new THREE.Vector3(Math.cos(i * .8) * .17, .03 + i * .0095, Math.sin(i * .8) * .17)));
    this.core.add(new THREE.Mesh(new THREE.TubeGeometry(helix, 120, .022, 5), copper));
    this.core.add(new THREE.Mesh(new THREE.TorusGeometry(.17, .035, 5, 8), steel).rotateX(Math.PI / 2).translateZ(-.45));
    // Four copper-tipped prongs leaning out from the plate's corners.
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + Math.PI / 4, arm = new THREE.Group(); arm.position.set(Math.sin(a) * .42, .1, Math.cos(a) * .42); arm.rotation.set(Math.cos(a) * .35, 0, -Math.sin(a) * .35); this.g.add(arm);
      arm.add(new THREE.Mesh(new THREE.CylinderGeometry(.035, .05, .34, 5), steel).translateY(.17));
      arm.add(new THREE.Mesh(new THREE.ConeGeometry(.05, .16, 5), copper).translateY(.42));
      arm.add(new THREE.Mesh(new THREE.SphereGeometry(.06, 6, 4), this.glow).translateY(.52));
    }
    // A glowing hexagon inlaid in the plate's top.
    const inlay = new THREE.Mesh(new THREE.RingGeometry(.36, .48, 6), this.glow); inlay.rotation.x = -Math.PI / 2; inlay.position.y = .125; this.g.add(inlay);
    // The reach on the ground: a thin ring where the beast springs it, so the spot shows from afar.
    this.reach = new THREE.Mesh(new THREE.RingGeometry(TRAP.reach - .14, TRAP.reach, 40), new THREE.MeshBasicMaterial({ color: 0x1e9bff, transparent: true, opacity: .8, depthWrite: false, side: THREE.DoubleSide }));
    this.reach.rotation.x = -Math.PI / 2; this.reach.position.y = .04; this.g.add(this.reach);
    this.ring = new THREE.Mesh(new THREE.TorusGeometry(1, .06, 6, 36), this.glow); this.ring.rotation.x = Math.PI / 2; this.ring.visible = false; scene.add(this.ring);
    this.light = new THREE.PointLight(0x6fd3ff, 0, 7, 1.6); scene.add(this.light);
  }
  // tr: the set trap { x, z, at } or null; m: the monster; def: its definition (size); clock: sim time.
  update(tr, m, def, clock, dt) {
    this.t += dt; this.g.visible = !!tr;
    if (tr) { this.g.position.set(tr.x, 0, tr.z); const live = clock >= tr.at; this.glow.opacity = live ? .6 + .3 * Math.sin(this.t * 6) : (Math.sin(this.t * 20) > 0 ? .9 : .2); this.core.rotation.y = this.t * 2; this.reach.material.opacity = live ? .65 + .2 * Math.sin(this.t * 3) : .3; }
    const held = m?.hold === 'trap' && m.state !== 'dead';
    this.ring.visible = held;
    if (held) { const r = Math.max(1.2, (def?.dims?.bw || 1) * (def?.scale || 1) * 1.1); this.ring.position.set(m.x, .25 + .15 * Math.sin(this.t * 30), m.z); this.ring.scale.setScalar(r * (1 + .08 * Math.sin(this.t * 40))); this.ring.rotation.z = this.t * 5; this.light.position.set(m.x, 1.2, m.z); this.light.intensity = 2 + Math.random() * 1.5; }
    else if (tr) { this.light.position.set(tr.x, .6, tr.z); this.light.intensity = clock >= tr.at ? .8 : 0; }
    else this.light.intensity = 0;
  }
}
