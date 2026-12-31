// Break drops, drawn (2026-12-22). View only: the sim drops the piece and picks it up.
// A glowing piece shaped like its part (horn, claw, tail tip, scale) spins and bobs above a ring
// of light on the ground, with a thin beam so it can
// be found across the arena. It blinks through its last seconds, and pops when picked up.
import * as THREE from 'three';
import { DROP } from './drops.js?v=20261231bh402';
const TINT = { head: 0xffe7a0, arms: 0x9fd8ff, tail: 0xffb46a };
export const dropTint = (part) => TINT[part] ?? 0xd8ffb0;
// Visibility while blinking: steady until the last DROP.blink s, then on/off faster and faster.
export function dropShow(left, t) {
  if (left > DROP.blink) return 1;
  const hz = 2 + (1 - Math.max(0, left) / DROP.blink) * 6;
  return Math.sin(t * hz * Math.PI * 2) > -.2 ? 1 : 0;
}
// The piece's shape says which part it came from: a curved horn from the head, a hooked claw
// from the arms, a spiked tail tip from the tail, a ridged scale plate from anything else.
function taper(curve, r0, r1, seg = 12, rad = 6) {
  const g = new THREE.TubeGeometry(curve, seg, 1, rad, false), p = g.attributes.position;
  for (let s = 0; s <= seg; s++) { const c = curve.getPointAt(s / seg), r = r0 + (r1 - r0) * s / seg; for (let q = 0; q <= rad; q++) { const n = s * (rad + 1) + q; p.setXYZ(n, c.x + (p.getX(n) - c.x) * r, c.y + (p.getY(n) - c.y) * r, c.z + (p.getZ(n) - c.z) * r); } }
  g.computeVertexNormals(); return g;
}
const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
function pieceFor(part, mat) {
  const outer = new THREE.Group(), g = new THREE.Group(), add = (geo) => { const m = new THREE.Mesh(geo, mat); g.add(m); return m; };
  g.scale.setScalar(1.4); outer.add(g);
  if (part === 'head') {
    add(taper(new THREE.CatmullRomCurve3([V(-.12, -.32), V(-.02, -.05), V(.06, .18), V(.02, .4)]), .11, .008));
    add(new THREE.TorusGeometry(.1, .03, 5, 10)).position.set(-.12, -.3, 0);
  } else if (part === 'arms') {
    add(new THREE.SphereGeometry(.1, 7, 5)).position.y = -.18;
    for (let k = -1; k <= 1; k++) add(taper(new THREE.CatmullRomCurve3([V(k * .07, -.16, 0), V(k * .1, .05, .02), V(k * .07, .25, .1), V(k * .03, .3, .22)]), .045, .006));
  } else if (part === 'tail') {
    for (let k = 0; k < 3; k++) { const r = .12 - k * .028; add(new THREE.CylinderGeometry(r * .85, r, .14, 7)).position.y = -.28 + k * .15; }
    add(new THREE.ConeGeometry(.06, .28, 6)).position.y = .29;
    for (const sd of [-1, 1]) { const f = add(new THREE.ConeGeometry(.03, .14, 4)); f.position.set(sd * .07, .08, 0); f.rotation.z = -sd * .9; }
  } else {
    const plate = add(new THREE.CylinderGeometry(.24, .24, .05, 6)); plate.scale.set(1, 1, 1.35); plate.rotation.x = Math.PI / 2;
    const ridge = add(new THREE.BoxGeometry(.04, .5, .06)); ridge.position.z = .03;
  }
  // A thin dark rim round every piece (an inflated back-face copy), so pale or orange pieces stand
  // off sand and snow as well as dark ground.
  const RIM = new THREE.MeshBasicMaterial({ color: 0x2a1608, side: THREE.BackSide });
  for (const m of [...g.children]) {
    const geo = m.geometry.clone(), p = geo.attributes.position, n = geo.attributes.normal;
    for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i) * .022, p.getY(i) + n.getY(i) * .022, p.getZ(i) + n.getZ(i) * .022);
    const o = new THREE.Mesh(geo, RIM); o.position.copy(m.position); o.rotation.copy(m.rotation); o.scale.copy(m.scale); g.add(o);
  }
  return outer;
}
export class DropsView {
  constructor(scene) { this.scene = scene; this.t = 0; this.live = new Map(); this.pops = []; }
  make(d) {
    const g = new THREE.Group(), c = dropTint(d.part);
    const mat = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: .75, roughness: .35, flatShading: true });
    const shard = pieceFor(d.part, mat); shard.position.y = .9; g.add(shard);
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
      v.shard.scale.setScalar(grow);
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
