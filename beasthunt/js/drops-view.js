// Break drops, drawn (2026-12-22). View only: the sim drops the piece and picks it up.
// A glowing shard spins and bobs above a ring of light on the ground, with a thin beam so it can
// be found across the arena. It blinks through its last seconds, and pops when picked up.
import * as THREE from 'three';
import { DROP } from './drops.js?v=20261225bh308';
const TINT = { head: 0xffe7a0, arms: 0x9fd8ff, tail: 0xffb46a };
export const dropTint = (part) => TINT[part] ?? 0xd8ffb0;
// Visibility while blinking: steady until the last DROP.blink s, then on/off faster and faster.
export function dropShow(left, t) {
  if (left > DROP.blink) return 1;
  const hz = 2 + (1 - Math.max(0, left) / DROP.blink) * 6;
  return Math.sin(t * hz * Math.PI * 2) > -.2 ? 1 : 0;
}
export class DropsView {
  constructor(scene) { this.scene = scene; this.t = 0; this.live = new Map(); this.pops = []; }
  make(d) {
    const g = new THREE.Group(), c = dropTint(d.part);
    const shard = new THREE.Mesh(new THREE.OctahedronGeometry(.28, 0), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: .9, roughness: .3, flatShading: true }));
    shard.scale.set(.7, 1.3, .7); shard.position.y = .9; g.add(shard);
    const ring = new THREE.Mesh(new THREE.RingGeometry(.55, .75, 24), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .55, depthWrite: false, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = .04; g.add(ring);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(.05, .12, 4, 6, 1, true), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .22, depthWrite: false, blending: THREE.AdditiveBlending }));
    beam.position.y = 2; g.add(beam);
    g.position.set(d.x, 0, d.z); this.scene.add(g);
    return { g, shard, ring, beam, x: d.x, z: d.z, c, born: this.t };
  }
  kill(v, popped) {
    this.scene.remove(v.g);
    v.g.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
    if (popped) {
      const m = new THREE.Mesh(new THREE.RingGeometry(.2, .32, 24), new THREE.MeshBasicMaterial({ color: v.c, transparent: true, opacity: .9, depthWrite: false, side: THREE.DoubleSide }));
      m.rotation.x = -Math.PI / 2; m.position.set(v.x, .9, v.z); this.scene.add(m); this.pops.push({ m, t: 0 });
    }
  }
  // drops: the sim's list; clock: sim seconds.
  update(drops, clock, dt) {
    this.t += dt; const t = this.t, seen = new Set();
    for (const d of drops || []) {
      let v = this.live.get(d); if (!v) { v = this.make(d); this.live.set(d, v); }
      seen.add(d);
      const grow = Math.min(1, (t - v.born) / .35), left = d.end - clock;
      v.g.visible = !!dropShow(left, t);
      v.shard.rotation.y = t * 2.2; v.shard.position.y = .9 + Math.sin(t * 3) * .12 + (1 - grow) * 1.2;
      v.shard.scale.set(.7 * grow, 1.3 * grow, .7 * grow);
      v.ring.scale.setScalar(1 + Math.sin(t * 4) * .08); v.ring.material.opacity = .4 + Math.sin(t * 4) * .15;
    }
    for (const [d, v] of this.live) if (!seen.has(d)) { this.kill(v, d.end - clock > .05); this.live.delete(d); }
    this.pops = this.pops.filter((p) => {
      p.t += dt; const k = p.t / .45;
      if (k >= 1) { this.scene.remove(p.m); p.m.geometry.dispose(); p.m.material.dispose(); return false; }
      p.m.scale.setScalar(1 + k * 5); p.m.material.opacity = .9 * (1 - k); p.m.position.y = .9 + k * .6; return true;
    });
  }
}
