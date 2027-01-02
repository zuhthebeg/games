// Barrel bomb, drawn (2026-12-29). View only: bomb.js owns the fuse and the blast; game.js
// (syncBomb) places this barrel on the fuse's spot and blinks its spark. A squat, bulging red
// barrel of staves with three iron hoops, a black and yellow warning band, a lid with a curled
// fuse cord and a glowing spark at its end (userData.fuse).
import * as THREE from 'three';
export function buildBarrel() {
  const g = new THREE.Group();
  const prof = []; for (let i = 0; i <= 10; i++) { const u = i / 10; prof.push(new THREE.Vector2(.4 + .07 * Math.sin(Math.PI * u), u * .9)); }
  const bodyGeo = new THREE.LatheGeometry(prof, 16), bp = bodyGeo.attributes.position, bc = [];
  for (let i = 0; i < bp.count; i++) {
    const a = Math.atan2(bp.getZ(i), bp.getX(i)), y = bp.getY(i), stave = .5 + .5 * Math.cos(a * 16), band = y > .38 && y < .52;
    const col = band ? (Math.floor((a / (Math.PI * 2) + 1) * 10 + y * 12) % 2 ? new THREE.Color(0xf2c21c) : new THREE.Color(0x141210)) : new THREE.Color(0xd8402a).multiplyScalar(.86 + .2 * stave);
    bc.push(col.r, col.g, col.b);
  }
  bodyGeo.setAttribute('color', new THREE.Float32BufferAttribute(bc, 3)); bodyGeo.computeVertexNormals();
  g.add(new THREE.Mesh(bodyGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .6, emissive: 0x3a0a04, emissiveIntensity: .35, flatShading: true })));
  const iron = new THREE.MeshStandardMaterial({ color: 0x5a524c, roughness: .45, metalness: .5 });
  for (const [y, r] of [[.1, .425], [.8, .425], [.3, .46]]) { const h = new THREE.Mesh(new THREE.TorusGeometry(r, .03, 6, 20), iron); h.rotation.x = Math.PI / 2; h.position.y = y; g.add(h); }
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(.38, .4, .05, 16), iron); lid.position.y = .92; g.add(lid);
  const plug = new THREE.Mesh(new THREE.CylinderGeometry(.07, .08, .08, 8), iron); plug.position.set(.12, .98, 0); g.add(plug);
  const cord = new THREE.CatmullRomCurve3([[.12, 1, 0], [.14, 1.12, .03], [.06, 1.2, .08], [-.02, 1.22, .04]].map((p) => new THREE.Vector3(...p)));
  g.add(new THREE.Mesh(new THREE.TubeGeometry(cord, 12, .018, 5), new THREE.MeshStandardMaterial({ color: 0xd8c8a0, roughness: .9 })));
  const fuse = new THREE.Group(); fuse.position.set(-.02, 1.22, .04); g.add(fuse); g.userData.fuse = fuse;
  fuse.add(new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff0a0 })));
  const glow = new THREE.Mesh(new THREE.SphereGeometry(.28, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff9a30, transparent: true, opacity: .7, depthWrite: false, blending: THREE.AdditiveBlending }));
  fuse.add(glow);
  for (let k = 0; k < 4; k++) { const s = new THREE.Mesh(new THREE.OctahedronGeometry(.05), new THREE.MeshBasicMaterial({ color: 0xfff2b0 })); const a = k * 1.6; s.position.set(Math.cos(a) * .2, .08 + (k % 2) * .08, Math.sin(a) * .2); fuse.add(s); }
  return g;
}
