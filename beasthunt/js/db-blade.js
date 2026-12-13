import * as THREE from 'three';
// Dual-blade prop (2026-12-13): a longer, slightly curved diamond-section blade
// with guard, wrapped grip and pommel. Tip points along -Y of the returned
// group (0,-.92,0); the flat faces the group's Z axis, the edges its X axis.
// Socket/hand placement is unchanged from the old 32-triangle prop.
export function buildDualBlade(steelColor, trimColor = 0xc6a77b, gripColor = 0x283238) {
  const g = new THREE.Group(); g.name = 'db-blade';
  const steel = new THREE.MeshStandardMaterial({ color: steelColor, metalness: .7, roughness: .28, emissive: steelColor, emissiveIntensity: .16, flatShading: true });
  const trim = new THREE.MeshStandardMaterial({ color: trimColor, metalness: .6, roughness: .4, flatShading: true });
  const grip = new THREE.MeshStandardMaterial({ color: gripColor, roughness: .9, flatShading: true });
  const N = 8, pos = [], idx = [];
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1), y = -.13 - .79 * t, w = .054 * (1 - Math.pow(t, 3.2)) + .002, h = .011 * (1 - t) + .0025, x = .055 * t * t;
    pos.push(x + w, y, 0, x, y, h, x - w, y, 0, x, y, -h);
  }
  for (let i = 0; i < N - 1; i++) for (let j = 0; j < 4; j++) { const a = i * 4 + j, b = i * 4 + (j + 1) % 4, c = a + 4, d = b + 4; idx.push(a, c, b, b, c, d); }
  idx.push(0, 1, 2, 0, 2, 3);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const blade = new THREE.Mesh(geo, steel); blade.name = 'db-blade-steel'; blade.castShadow = true; g.add(blade);
  const guard = new THREE.Mesh(new THREE.BoxGeometry(.2, .03, .045), trim); guard.position.y = -.115; g.add(guard);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(.026, .03, .2, 6), grip); handle.position.y = -.005; g.add(handle);
  const pommel = new THREE.Mesh(new THREE.OctahedronGeometry(.035, 0), trim); pommel.position.y = .105; g.add(pommel);
  return g;
}
