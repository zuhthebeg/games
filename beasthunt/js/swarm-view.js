// Glow moth swarms, drawn (2026-12-20). View only: swarm.js moves them, the sim decides when the
// local hunter caught one. Each swarm is a dozen small glowing wings fluttering round a soft halo;
// a caught swarm is gone until it comes back.
import * as THREE from 'three';
import { SWARM, swarmPos } from './swarm.js?v=20261224bh298';
const KIND = { heal: 0xffc35a, swift: 0x7ff4ff, vigor: 0x9dff6a };
const N = 12;
export class SwarmView {
  constructor(scene, centres) {
    this.scene = scene; this.t = 0; this.objs = [];
    const wing = new THREE.PlaneGeometry(.16, .1), halo = new THREE.SphereGeometry(.7, 10, 8); this.objs.push(wing, halo);
    this.items = centres.map((c, i) => {
      const col = KIND[c.k] || KIND.heal, g = new THREE.Group();
      const mat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .95, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
      const hm = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .12, depthWrite: false, blending: THREE.AdditiveBlending });
      this.objs.push(mat, hm);
      const moths = Array.from({ length: N }, (_, k) => { const m = new THREE.Mesh(wing, mat); m.userData = { a: k / N * Math.PI * 2, r: .35 + (k % 4) * .14, h: ((k * 37) % 10) / 10 - .5, s: 1.4 + (k % 3) * .35 }; g.add(m); return m; });
      const h = new THREE.Mesh(halo, hm); g.add(h); scene.add(g);
      return { g, moths, hm, c };
    });
  }
  // p: the local hunter (its p.sw ready times), clock: the sim clock.
  update(p, clock, dt) {
    this.t += dt;
    this.items.forEach((it, i) => {
      const ready = (p?.sw?.[i] ?? 0) <= clock; it.g.visible = ready; if (!ready) return;
      const at = swarmPos(it.c, clock); it.g.position.set(at.x, at.y, at.z);
      it.hm.opacity = .1 + Math.sin(this.t * 2.4 + i) * .04;
      for (const m of it.moths) { const u = m.userData, a = u.a + this.t * u.s;
        m.position.set(Math.cos(a) * u.r, u.h * .8 + Math.sin(this.t * 3 + u.a * 2) * .15, Math.sin(a) * u.r);
        m.rotation.set(0, -a, Math.sin(this.t * 22 + u.a * 5) * .9); }
    });
  }
  dispose() { for (const it of this.items) this.scene.remove(it.g); for (const o of this.objs) o.dispose?.(); }
}
// Reach for the sim and the minimap.
export const SWARM_RAD = SWARM.rad;
