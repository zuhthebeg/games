// Stuck arrows (2026-12-22, hit-feel round #58), view only. An arrow that lands now stays in
// the beast where it struck, at the angle it flew in, and rides along with it; a few seconds on
// it works loose and drops. A blocked ('dull') hit glances off and tumbles away instead, so a bad
// angle reads at a glance. A weak-spot hit sinks deeper. Nothing here touches the sim.
import * as THREE from 'three';
export const STICK = Object.freeze({ max: 14, life: 6, fall: .7, len: .9, sink: .28, weak: .4, g: 9 });
// Where the shaft goes: from the shooter's bow (fx, fy, fz) to the hit (hx, hy, hz). Returns the
// unit flight direction and the shaft's centre, set back from the hit so `sink` of it is buried.
export function stickPose(fx, fy, fz, hx, hy, hz, weak = false) {
  let dx = hx - fx, dy = hy - fy, dz = hz - fz; const n = Math.hypot(dx, dy, dz) || 1; dx /= n; dy /= n; dz /= n;
  const back = STICK.len / 2 - (weak ? STICK.weak : STICK.sink);
  return { dir: [dx, dy, dz], at: [hx - dx * back, hy - dy * back, hz - dz * back] };
}
// A glance: the arrow flips off the surface, back toward the shooter and up.
export function glanceVel(dir) { return [-dir[0] * 2.2 + dir[2] * .8, 3.2, -dir[2] * 2.2 - dir[0] * .8]; }
const Z = new THREE.Vector3(0, 0, 1);
export class StuckArrows {
  constructor(scene) {
    this.scene = scene; this.list = [];
    const shaft = new THREE.CylinderGeometry(.022, .022, STICK.len, 6); shaft.rotateX(Math.PI / 2);
    // Two crossed fletching vanes along the tail: lay the plane along +z, turn it about the shaft, slide it back.
    const vane = (r) => { const g = new THREE.PlaneGeometry(.09, .22); g.rotateX(Math.PI / 2); g.rotateZ(r); g.translate(0, 0, -STICK.len / 2 + .12); return g; };
    const fl = vane(Math.PI / 4), fl2 = vane(-Math.PI / 4);
    this.geo = { shaft, fl, fl2 };
    this.mat = { shaft: new THREE.MeshStandardMaterial({ color: 0xe6d3a8, emissive: 0x3a2e18, roughness: .6 }), fl: new THREE.MeshStandardMaterial({ color: 0xe0553a, emissive: 0x5a160c, roughness: .8, side: THREE.DoubleSide }) };
  }
  make() {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(this.geo.shaft, this.mat.shaft), new THREE.Mesh(this.geo.fl, this.mat.fl), new THREE.Mesh(this.geo.fl2, this.mat.fl));
    return g;
  }
  // root: the beast's moving root (or null); from/hit: world points; dull: glanced off; weak: weak spot.
  add(root, from, hit, dull = false, weak = false) {
    if (this.list.length >= STICK.max) this.drop(this.list.find((a) => !a.v) || this.list[0], true);
    const s = stickPose(from.x, from.y, from.z, hit.x, hit.y, hit.z, weak), g = this.make();
    g.position.set(...s.at); g.quaternion.setFromUnitVectors(Z, new THREE.Vector3(...s.dir));
    this.scene.add(g);
    const a = { g, t: 0, v: null, spin: 0 };
    if (dull || !root) { a.v = dull ? glanceVel(s.dir) : [0, 0, 0]; a.spin = dull ? 14 : 4; a.t = dull ? 0 : STICK.life; }
    else root.attach(g);
    this.list.push(a); return a;
  }
  // Loosen: back into the world, falling with a little spin.
  drop(a, now = false) {
    if (!a || a.v) { if (a && now) this.kill(a); return; }
    this.scene.attach(a.g); a.v = [0, -.5, 0]; a.spin = 5; a.t = STICK.life;
    if (now) this.kill(a);
  }
  kill(a) { a.g.parent?.remove(a.g); this.list = this.list.filter((x) => x !== a); }
  update(dt) {
    for (const a of [...this.list]) {
      a.t += dt;
      if (!a.v) { if (a.t >= STICK.life || !a.g.parent?.parent) this.drop(a); continue; }
      a.v[1] -= STICK.g * dt; a.g.position.x += a.v[0] * dt; a.g.position.y += a.v[1] * dt; a.g.position.z += a.v[2] * dt;
      a.g.rotateX(a.spin * dt);
      if (a.g.position.y < .05) { a.g.position.y = .05; a.v[0] *= .3; a.v[2] *= .3; a.v[1] = 0; a.spin *= .3; }
      const left = (a.t > STICK.life ? STICK.life + STICK.fall : 1.2) - a.t;
      if (left <= 0) this.kill(a);
    }
  }
  clear() { for (const a of [...this.list]) this.kill(a); }
  dispose() { this.clear(); this.geo.shaft.dispose(); this.geo.fl.dispose(); this.geo.fl2.dispose(); this.mat.shaft.dispose(); this.mat.fl.dispose(); }
}
