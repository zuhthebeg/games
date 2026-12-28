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
  // Blade (#129, 2026-12-28): the old diamond section, 11 cm at its widest, was a thin grey line
  // from the hunting camera. Now a broader (15 cm) single-edged blade: a six-sided section with a
  // bright honed bevel on the cutting (+X) side and a darker, thicker spine, curving a touch more,
  // so it reads as two blades from behind. Length, tip, grip and socket unchanged.
  const edgeMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(steelColor).lerp(new THREE.Color(0xffffff), .55), metalness: .8, roughness: .16, flatShading: true });
  const spineMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(steelColor).multiplyScalar(.35), metalness: .6, roughness: .45, flatShading: true });
  const N = 9, pos = [], body = [], edge = [], spine = [];
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1), y = -.13 - .79 * t, w = .075 * (1 - Math.pow(t, 2.6)) + .003, h = .014 * (1 - t) + .003, x = .07 * t * t;
    // 0 edge, 1 bevel top, 2 spine top, 3 back, 4 spine bottom, 5 bevel bottom
    pos.push(x + w, y, 0, x + w * .45, y, h * .7, x - w * .55, y, h, x - w * .78, y, 0, x - w * .55, y, -h, x + w * .45, y, -h * .7);
  }
  const quad = (list, a, b, c, d) => list.push(a, c, b, b, c, d);
  for (let i = 0; i < N - 1; i++) for (let j = 0; j < 6; j++) { const a = i * 6 + j, bb = i * 6 + (j + 1) % 6, c = a + 6, d = bb + 6;
    quad(j === 0 || j === 5 ? edge : j === 2 || j === 3 ? spine : body, a, bb, c, d); }
  body.push(0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 5);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex([...body, ...edge, ...spine]); geo.addGroup(0, body.length, 0); geo.addGroup(body.length, edge.length, 1); geo.addGroup(body.length + edge.length, spine.length, 2);
  geo.computeVertexNormals();
  const blade = new THREE.Mesh(geo, [steel, edgeMat, spineMat]); blade.name = 'db-blade-steel'; blade.castShadow = true; g.add(blade);
  const guard = new THREE.Mesh(new THREE.BoxGeometry(.24, .035, .055), trim); guard.position.y = -.115; g.add(guard);
  for (const s of [-1, 1]) { const q = new THREE.Mesh(new THREE.OctahedronGeometry(.028, 0), trim); q.position.set(s * .125, -.105, 0); g.add(q); }
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(.026, .03, .2, 6), grip); handle.position.y = -.005; g.add(handle);
  for (const yy of [-.06, .0, .06]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(.031, .031, .016, 6), trim); r.position.y = yy; g.add(r); }
  const pommel = new THREE.Mesh(new THREE.OctahedronGeometry(.035, 0), trim); pommel.position.y = .105; g.add(pommel);
  return g;
}
