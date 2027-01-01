// Glow moth swarms, drawn (2026-12-20). View only: swarm.js moves them, the sim decides when the
// local hunter caught one. Each swarm is a dozen small moths (dark body, two coloured wings that
// flap) circling with a faint glow on each;
// a caught swarm is gone until it comes back.
import * as THREE from 'three';
import { SWARM, swarmPos } from './swarm.js?v=20270101bh412';
const KIND = { heal: 0xffc35a, swift: 0x7ff4ff, vigor: 0x9dff6a };
const N = 12;
// One right wing, flat in the XZ plane and hinged on the z axis: a broad forewing and a smaller
// hindwing, dark at the hinge, the kind's colour across the middle, dark brown at the edges so
// even the gold kind stands off sand. The left
// wing is the same geometry mirrored by its group.
function wingGeo(col) {
  const c = new THREE.Color(col), dark = c.clone().multiplyScalar(.45), tip = c.clone().lerp(new THREE.Color(0x2a1a08), .55);
  const pts = [[0, .025, dark], [.15, .1, c], [.19, .015, tip], [0, -.01, dark], [.13, -.04, c], [.085, -.12, tip], [0, -.06, dark]];
  const pos = [], cols = [];
  for (const [x, z, k] of pts) { pos.push(x, 0, z); cols.push(k.r, k.g, k.b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  g.setIndex([0, 1, 2, 0, 2, 3, 3, 4, 5, 3, 5, 6]); g.computeVertexNormals(); return g;
}
export class SwarmView {
  constructor(scene, centres) {
    this.scene = scene; this.t = 0; this.objs = [];
    // Each moth: a dark body between two coloured wings that flap, solid enough to read on
    // bright sand or snow, with a small glow on it so the swarm still shines in the dark.
    const body = new THREE.CylinderGeometry(.014, .01, .11, 5); body.rotateX(Math.PI / 2);
    const bodyMat = new THREE.MeshBasicMaterial({ color: 0x2a2018 }); this.objs.push(body, bodyMat);
    this.items = centres.map((c, i) => {
      const col = KIND[c.k] || KIND.heal, g = new THREE.Group();
      const wg = wingGeo(col), mat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, opacity: .96 });
      const gp = new Float32Array(N * 3), glow = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(gp, 3)), new THREE.PointsMaterial({ color: col, size: .2, transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending }));
      glow.frustumCulled = false; this.objs.push(wg, mat, glow.geometry, glow.material);
      const moths = Array.from({ length: N }, (_, k) => {
        const m = new THREE.Group(), wr = new THREE.Group(), wl = new THREE.Group();
        wr.add(new THREE.Mesh(wg, mat)); wl.add(new THREE.Mesh(wg, mat)); wl.scale.x = -1;
        m.add(new THREE.Mesh(body, bodyMat), wr, wl); m.scale.setScalar(1.15 + (k % 3) * .12);
        m.userData = { a: k / N * Math.PI * 2, r: .35 + (k % 4) * .14, h: ((k * 37) % 10) / 10 - .5, s: 1.4 + (k % 3) * .35, wr, wl };
        g.add(m); return m;
      });
      g.add(glow); scene.add(g);
      return { g, moths, glow, c };
    });
  }
  // p: the local hunter (its p.sw ready times), clock: the sim clock.
  update(p, clock, dt) {
    this.t += dt;
    this.items.forEach((it, i) => {
      const ready = (p?.sw?.[i] ?? 0) <= clock; it.g.visible = ready; if (!ready) return;
      const at = swarmPos(it.c, clock); it.g.position.set(at.x, at.y, at.z);
      it.glow.material.opacity = .45 + Math.sin(this.t * 2.4 + i) * .12;
      const gp = it.glow.geometry.attributes.position.array;
      it.moths.forEach((m, k) => { const u = m.userData, a = u.a + this.t * u.s, flap = .25 + Math.sin(this.t * 20 + u.a * 5) * .85;
        m.position.set(Math.cos(a) * u.r, u.h * .8 + Math.sin(this.t * 3 + u.a * 2) * .15, Math.sin(a) * u.r);
        m.rotation.set(Math.sin(this.t * 2 + k) * .25, -a, 0); u.wr.rotation.z = flap; u.wl.rotation.z = -flap;
        gp[k * 3] = m.position.x; gp[k * 3 + 1] = m.position.y; gp[k * 3 + 2] = m.position.z; });
      it.glow.geometry.attributes.position.needsUpdate = true;
    });
  }
  dispose() { for (const it of this.items) this.scene.remove(it.g); for (const o of this.objs) o.dispose?.(); }
}
// Reach for the sim and the minimap.
export const SWARM_RAD = SWARM.rad;
