// Wild hive, drawn (2026-12-22). View only: hive.js places it, the sim drops it and sends the swarm.
// A bare dead tree with a branch, the hive hanging under it, swaying a little. Knocked down, it
// drops; after that a buzzing cloud of dark specks flies to the beast and circles its head while
// the bees last. The hive grows back on the branch as its regrowth runs out.
import * as THREE from 'three';
import { HIVE } from './hive.js?v=20261222bh216';
const TAU = Math.PI * 2, N = 26;
export class HiveView {
  constructor(scene, spot, low = false) {
    this.t = 0; this.objs = []; this.spot = spot;
    const bark = new THREE.MeshStandardMaterial({ color: 0x4a3a2c, roughness: .95, flatShading: true });
    const comb = new THREE.MeshStandardMaterial({ color: 0xc8922e, emissive: 0x5a3a08, emissiveIntensity: .35, roughness: .6, flatShading: true });
    const band = new THREE.MeshStandardMaterial({ color: 0x7a5418, roughness: .8, flatShading: true });
    this.objs.push(bark, comb, band);
    const g = this.g = new THREE.Group(); g.position.set(spot.x, 0, spot.z); g.rotation.y = Math.atan2(-spot.x, -spot.z);
    const trunkGeo = new THREE.CylinderGeometry(.22, .4, HIVE.h + 1.2, 6); trunkGeo.translate(0, (HIVE.h + 1.2) / 2, 0);
    const trunk = new THREE.Mesh(trunkGeo, bark); trunk.castShadow = !low; g.add(trunk);
    const brGeo = new THREE.CylinderGeometry(.08, .14, 1.9, 5); brGeo.rotateZ(Math.PI / 2 - .25); brGeo.translate(.9, HIVE.h + .55, 0);
    g.add(new THREE.Mesh(brGeo, bark));
    for (let k = 0; k < 3; k++) { const geo = new THREE.CylinderGeometry(.04, .08, 1, 4); geo.rotateZ(-.9 + k * .9); geo.translate(-.1 + k * .1, HIVE.h + 1.1 + k * .15, (k - 1) * .2); g.add(new THREE.Mesh(geo, bark)); this.objs.push(geo); }
    this.objs.push(trunkGeo, brGeo);
    // The hive: stacked rings of comb, fat in the middle, hanging from the branch's end.
    const hive = this.hive = new THREE.Group(); hive.position.set(1.55, HIVE.h, 0);
    const sizes = [.18, .32, .4, .42, .36, .24];
    sizes.forEach((r, k) => { const geo = new THREE.SphereGeometry(r, 8, 5); geo.scale(1, .55, 1); const m = new THREE.Mesh(geo, k % 2 ? band : comb); m.position.y = -k * .17; m.castShadow = !low; hive.add(m); this.objs.push(geo); });
    const holeGeo = new THREE.CircleGeometry(.07, 8); const hole = new THREE.Mesh(holeGeo, new THREE.MeshBasicMaterial({ color: 0x140c04 })); hole.position.set(0, -.5, .4); hive.add(hole); this.objs.push(holeGeo, hole.material);
    g.add(hive); scene.add(g);
    // The swarm: dark specks that buzz round a centre.
    const pos = new Float32Array(N * 3), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({ color: 0x241a08, size: low ? .14 : .11, transparent: true, opacity: .9, depthWrite: false });
    this.swarm = new THREE.Points(geo, mat); this.swarm.frustumCulled = false; this.swarm.visible = false; scene.add(this.swarm);
    this.seed = Array.from({ length: N }, (_, i) => [Math.sin(i * 12.9898) * 43758.5453 % 1, Math.sin(i * 78.233) * 12345.678 % 1, Math.sin(i * 3.14) * 999.1 % 1]);
    this.objs.push(geo, mat);
  }
  // hv: the sim's hive state; m: the beast; head: where its head is ({x,y,z}) or null.
  update(hv, m, head, clock, dt) {
    this.t += dt; const t = this.t, h = this.hive, sp = this.spot;
    const wait = hv ? Math.max(0, (hv.rest || 0) - clock) : 0, falling = hv?.fall != null;
    if (falling) { const k = 1 - Math.max(0, hv.fall) / HIVE.fall; h.visible = true; h.position.y = HIVE.h - (HIVE.h - .4) * k * k; h.rotation.z = k * 1.2; h.scale.setScalar(1); }
    else if (wait > 0) { const grow = Math.max(0, 1 - wait / (HIVE.back * .6)); h.visible = grow > .02; h.position.y = HIVE.h; h.rotation.z = 0; h.scale.setScalar(.2 + .8 * grow); }
    else { h.visible = true; h.position.y = HIVE.h; h.rotation.z = Math.sin(t * 1.3) * .06; h.scale.setScalar(1); }
    // Where the swarm buzzes: the cloud flying to the beast, the beast's head, or nowhere.
    let c = null, r = .7;
    if (hv?.swarm) { c = { x: hv.swarm.x, y: 1.4, z: hv.swarm.z }; r = .8; }
    else if (m && m.bees > clock && m.state !== 'dead' && head) { c = head; r = 1.1; }
    else if (!falling && !wait && !hv?.swarm) { c = { x: sp.x + Math.sin(this.g.rotation.y + Math.PI / 2) * 1.55, y: HIVE.h - .2, z: sp.z + Math.cos(this.g.rotation.y + Math.PI / 2) * 1.55 }; r = .35; }
    const sw = this.swarm; sw.visible = !!c; if (!c) return;
    const a = sw.geometry.attributes.position.array;
    for (let i = 0; i < N; i++) {
      const [s0, s1, s2] = this.seed[i], w = t * (5 + 4 * Math.abs(s0)) + i;
      a[i * 3] = c.x + Math.sin(w) * r * (.4 + Math.abs(s1)); a[i * 3 + 1] = c.y + Math.sin(w * 1.7 + s2 * TAU) * r * .5; a[i * 3 + 2] = c.z + Math.cos(w * 1.3) * r * (.4 + Math.abs(s2));
    }
    sw.geometry.attributes.position.needsUpdate = true;
  }
  dispose() { for (const o of this.objs) o.dispose?.(); }
}
