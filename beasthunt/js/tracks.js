// Beast tracks (2026-12-23, map round #65, view only). The ground used to forget the monster the
// moment it moved. Now a walking or charging beast presses dark footprints into the earth, left
// and right in turn at its own leg spread, and they fade out over a few seconds, so the field
// shows where it went and how fast (charges leave a longer, deeper trail). Flying, jumping or
// burrowed beasts and beasts with no legs leave none. Nothing here touches the sim.
import * as THREE from 'three';
export const TRACK = Object.freeze({ max: 48, life: 9, fade: 2.5, stride: 1.35, size: .42, air: .35, run: 7 });
// One step: from the last print spot (px, pz) to the beast now; returns the next print or null.
// legX: half the leg spread (m, unscaled); side alternates +1/-1; s: the beast's scale.
export function nextPrint(last, m, legX, s, side) {
  if (!legX || !m || (m.y || 0) > TRACK.air || m.state === 'dead') return null;
  const stride = TRACK.stride * s;
  if (last && Math.hypot(m.x - last.x, m.z - last.z) < stride) return null;
  const yaw = m.yaw || 0, off = legX * s * side;
  // Right of the beast's facing is (cos yaw, -sin yaw) in this world (+X is the left when facing +Z).
  return { x: m.x + Math.cos(yaw) * off, z: m.z - Math.sin(yaw) * off, yaw, side, size: TRACK.size * s };
}
export class BeastTracks {
  constructor(scene) {
    this.scene = scene; this.side = 1; this.last = null; this.prints = [];
    this.geo = new THREE.CircleGeometry(1, 12); this.geo.rotateX(-Math.PI / 2); this.geo.scale(.62, 1, 1);
  }
  add(p, deep) {
    if (this.prints.length >= TRACK.max) { const o = this.prints.shift(); this.scene.remove(o.mesh); o.mesh.material.dispose(); }
    const mat = new THREE.MeshBasicMaterial({ color: 0x2a2116, transparent: true, opacity: deep ? .5 : .34, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    const mesh = new THREE.Mesh(this.geo, mat); mesh.position.set(p.x, .03, p.z); mesh.rotation.y = p.yaw; mesh.scale.setScalar(p.size * (deep ? 1.2 : 1)); mesh.renderOrder = 1;
    this.scene.add(mesh); this.prints.push({ mesh, t: 0, a: mat.opacity });
  }
  // m: the beast; legX: its half leg spread; s: its scale; speed: m/s it moved this frame.
  update(m, legX, s, dt, speed = 0) {
    const p = nextPrint(this.last, m, legX, s, this.side);
    if (p) { this.add(p, speed > TRACK.run); this.last = { x: m.x, z: m.z }; this.side = -this.side; }
    if (m && (m.y || 0) > TRACK.air) this.last = null;
    for (const o of this.prints) { o.t += dt; const left = TRACK.life - o.t; o.mesh.material.opacity = left < TRACK.fade ? Math.max(0, o.a * left / TRACK.fade) : o.a; }
    while (this.prints.length && this.prints[0].t >= TRACK.life) { const o = this.prints.shift(); this.scene.remove(o.mesh); o.mesh.material.dispose(); }
  }
  dispose() { for (const o of this.prints) { this.scene.remove(o.mesh); o.mesh.material.dispose(); } this.prints = []; this.geo.dispose(); }
}
