// Grass that gives way (2026-12-26, map round #95, view only). The tufts scattered over every
// hunting ground stood stiff while hunters ran and beasts charged straight through them. Now a
// tuft leans away from whatever is standing in it (a hunter's feet, a beast's body), flattened
// most at the centre, and springs back upright a moment after they pass. Every hunter sees it on
// their own screen; nothing here touches the sim, and the hunting ground does not grow.
import * as THREE from 'three';
export const GRASS = Object.freeze({ hunter: .9, roll: 1.3, beast: 1.15, max: 1.05, down: 16, up: 3.2 });
// How far a tuft at distance d from an actor of reach r leans (radians).
export const leanFor = (d, r) => (d < r ? GRASS.max * (1 - d / r) : 0);
// Who pushes grass this frame: hunters by their feet, the beast by its size.
export function grassActors(players, m, scale = 1) {
  const out = [];
  for (const p of players || []) if (p && p.state !== 'dead') out.push({ x: p.x, z: p.z, r: p.state === 'roll' ? GRASS.roll : GRASS.hunter });
  if (m && m.state !== 'dead' && (m.y || 0) < .6) out.push({ x: m.x, z: m.z, r: GRASS.beast * Math.max(.6, scale || 1) });
  return out;
}
const Y = new THREE.Vector3(0, 1, 0), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), Qa = new THREE.Quaternion(), A = new THREE.Vector3(), P = new THREE.Vector3(), S = new THREE.Vector3(), UP = new THREE.Vector3();
export class GrassBend {
  constructor(mesh) {
    this.mesh = mesh || null; this.n = mesh?.count || 0; this.base = [];
    for (let i = 0; i < this.n; i++) {
      mesh.getMatrixAt(i, M4); const pos = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3(); M4.decompose(pos, q, sc);
      this.base.push({ pos, q, sc, foot: new THREE.Vector3(pos.x, pos.y - .25 * sc.y, pos.z), lean: 0, dir: 0 });
    }
  }
  static find(group) { let hit = null; group?.traverse?.((o) => { if (!hit && o.isInstancedMesh && o.userData?.tufts) hit = o; }); return hit; }
  update(actors, dt) {
    if (!this.mesh || !(dt > 0)) return 0;
    let moved = 0;
    for (let i = 0; i < this.n; i++) {
      const b = this.base[i]; let want = 0, dir = b.dir;
      for (const a of actors) { const dx = b.pos.x - a.x, dz = b.pos.z - a.z; if (Math.abs(dx) > a.r || Math.abs(dz) > a.r) continue; const w = leanFor(Math.hypot(dx, dz), a.r); if (w > want) { want = w; dir = Math.atan2(dx, dz); } }
      if (want < 1e-4 && b.lean < 1e-3) { if (b.lean) { b.lean = 0; this.place(i, b); moved++; } continue; }
      const k = 1 - Math.exp(-(want > b.lean ? GRASS.down : GRASS.up) * dt);
      b.lean += (want - b.lean) * k; if (want > 1e-4) b.dir = dir;
      this.place(i, b); moved++;
    }
    if (moved) this.mesh.instanceMatrix.needsUpdate = true;
    return moved;
  }
  // Tilt the tuft about its foot, away from the push.
  place(i, b) {
    A.set(Math.cos(b.dir), 0, -Math.sin(b.dir)); Qa.setFromAxisAngle(A, b.lean); Q.copy(Qa).multiply(b.q);
    UP.set(0, .25 * b.sc.y, 0).applyQuaternion(Qa); P.copy(b.foot).add(UP);
    M4.compose(P, Q, S.copy(b.sc)); this.mesh.setMatrixAt(i, M4);
  }
}
