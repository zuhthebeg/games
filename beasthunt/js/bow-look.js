// Bow dress by weapon line and grade (2026-12-14). The bow prop lives in the left-hand
// socket: limbs along +Y, grip at the origin, the string side at +X, so the back of the
// bow (the side that faces the target) is -X. Ornaments sit on that back side and on the
// tips; higher grades add more and bigger pieces, glow harder, and at the top grade a
// few shards circle the grip. View only: nothing here reaches the sim.
import * as THREE from 'three';

const RAW = 0xdfe6ee;
const ARROW_COL = { raw: 0xfff3c4, poison: 0x9be35a, ice: 0x8fe0ff, thunder: 0xffe25a, fire: 0xff7a3a, crystal: 0xc79bff };
export const bowGrade = rank => rank >= 11 ? 3 : rank >= 6 ? 2 : 1;

const Y = new THREE.Vector3(0, 1, 0);
function piece(geo, mat, x = 0, y = 0, z = 0, rz = 0, rx = 0) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, 0, rz); m.castShadow = true; return m;
}
const cone = (r, h, n = 5) => new THREE.ConeGeometry(r, h, n);
const shard = (r, sy, sz = .6) => { const g = new THREE.OctahedronGeometry(r, 0); g.scale(1, sy, sz); return g; };

// One ornament, grown along +Y from its root, size s (metres ~ .2 * s tall).
function shape(elem, s, mats) {
  const g = new THREE.Group(), { main, deep, core } = mats;
  switch (elem) {
    case 'fire':
      g.add(piece(cone(.045 * s, .22 * s), main, 0, .11 * s));
      g.add(piece(cone(.028 * s, .14 * s), main, .03 * s, .07 * s, 0, -.5));
      g.add(piece(cone(.028 * s, .14 * s), main, -.03 * s, .07 * s, 0, .5));
      g.add(piece(cone(.02 * s, .12 * s), core, 0, .07 * s));
      break;
    case 'ice':
      g.add(piece(shard(.045 * s, 3.2), main, 0, .14 * s));
      g.add(piece(shard(.03 * s, 2.6), main, .04 * s, .08 * s, 0, -.45));
      g.add(piece(shard(.03 * s, 2.6), main, -.04 * s, .08 * s, 0, .45));
      break;
    case 'thunder': {
      const seg = new THREE.BoxGeometry(.022 * s, .11 * s, .018 * s);
      g.add(piece(seg, main, .012 * s, .05 * s, 0, .55));
      g.add(piece(seg, main, -.012 * s, .13 * s, 0, -.6));
      g.add(piece(seg, main, .012 * s, .21 * s, 0, .55));
      g.add(piece(cone(.02 * s, .08 * s, 4), core, -.005 * s, .29 * s));
      break;
    }
    case 'poison':
      g.add(piece(cone(.03 * s, .2 * s, 4), deep, 0, .1 * s));
      g.add(piece(cone(.022 * s, .13 * s, 4), deep, .04 * s, .07 * s, 0, -.6));
      g.add(piece(cone(.022 * s, .13 * s, 4), deep, -.04 * s, .07 * s, 0, .6));
      g.add(piece(new THREE.SphereGeometry(.035 * s, 7, 5), main, 0, .03 * s));
      g.add(piece(new THREE.SphereGeometry(.018 * s, 6, 4), main, 0, .2 * s));
      break;
    case 'crystal':
      g.add(piece(shard(.05 * s, 3, .8), main, 0, .14 * s));
      g.add(piece(shard(.035 * s, 2.4, .8), main, .045 * s, .09 * s, 0, -.35));
      g.add(piece(shard(.03 * s, 2.2, .8), main, -.05 * s, .07 * s, 0, .5));
      g.add(piece(shard(.02 * s, 2, .8), core, .01 * s, .04 * s, .03 * s, 0, .4));
      break;
    default: { // raw: flat steel fins with a bright edge
      const fin = cone(.045 * s, .22 * s, 4); fin.scale(1, 1, .22);
      g.add(piece(fin, main, 0, .11 * s));
      g.add(piece(cone(.012 * s, .16 * s, 4), core, 0, .12 * s));
    }
  }
  return g;
}
function mount(bow, node, pos, dir) {
  node.position.set(...pos);
  node.quaternion.setFromUnitVectors(Y, new THREE.Vector3(...dir).normalize());
  bow.add(node); return node;
}

// Limb boards (#130, 2026-12-29). From the hunting camera, behind the archer, the bow is seen
// edge-on: its limbs are a round rod 10 cm thick and every ornament sits on its back, hidden
// behind it. So every bow gets flat recurve boards along both limbs, wide across Z (the
// direction the camera sees as width) and thin along X, with bright edges in the line's colour
// and a bright nock cap at each tip. The rod, the grip and the socket stay as they are.
const LIMB = [[0, .1, 0], [.02, .28, 0], [.12, .5, .01], [.22, .62, .02]];
function limbBoards(bow, limbMat, trimMat, edgeCol) {
  const edge = new THREE.MeshStandardMaterial({ color: edgeCol, emissive: edgeCol, emissiveIntensity: .35, metalness: .6, roughness: .3, flatShading: true });
  const board = limbMat || new THREE.MeshStandardMaterial({ color: 0x6a6f78, flatShading: true });
  for (const sy of [1, -1]) {
    const pts = LIMB.map(([x, y, z]) => new THREE.Vector3(x - .012, y * sy, z)), pos = [], idx = [], n = pts.length;
    pts.forEach((p, i) => { const w = .075 - .045 * i / (n - 1), t = .016;
      pos.push(p.x - t, p.y, p.z - w, p.x - t, p.y, p.z + w, p.x + t, p.y, p.z + w, p.x + t, p.y, p.z - w); });
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < 4; j++) { const a = i * 4 + j, b = i * 4 + (j + 1) % 4, c = a + 4, d = b + 4; idx.push(a, b, c, b, d, c, a, c, b, b, c, d); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, board); m.castShadow = true; m.name = 'bow-limb-board'; bow.add(m);
    for (const sz of [1, -1]) {
      const curve = new THREE.CatmullRomCurve3(pts.map((p, i) => new THREE.Vector3(p.x, p.y, p.z + sz * (.075 - .045 * i / (n - 1)))));
      const e = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, .011, 4, false), edge); bow.add(e);
    }
    const tip = pts[n - 1], cap = new THREE.Mesh(new THREE.OctahedronGeometry(.04, 0), trimMat || edge); cap.position.copy(tip); cap.scale.set(.8, 1.4, 1.2); bow.add(cap);
  }
}

// Dress a bow group for an element line at a forge rank. Returns the arrow colour.
export function dressBow(bow, elem, rank, limbMat, trimMat) {
  const line = ARROW_COL[elem] ? elem : 'raw', grade = bowGrade(rank || 1), col = line === 'raw' ? RAW : ARROW_COL[line];
  bow.userData.elem = line; bow.userData.grade = grade; bow.userData.arrowCol = ARROW_COL[line];
  limbBoards(bow, limbMat, trimMat, line === 'raw' ? 0xf4f7fb : col);
  if (line === 'raw' && (rank || 1) < 2) return bow;
  const glow = line === 'raw' ? (grade === 3 ? .5 : 0) : [.45, .85, 1.35][grade - 1];
  const main = new THREE.MeshStandardMaterial({ color: col, emissive: line === 'raw' ? 0xffffff : col, emissiveIntensity: glow, metalness: line === 'raw' ? .85 : .3, roughness: line === 'raw' ? .25 : .4, flatShading: true });
  const deep = new THREE.MeshStandardMaterial({ color: 0x2f5a1e, roughness: .6, flatShading: true });
  const core = new THREE.MeshStandardMaterial({ color: line === 'raw' ? 0xfff0c0 : 0xffffff, emissive: line === 'raw' ? (grade === 3 ? 0xffd27a : 0x000000) : col, emissiveIntensity: line === 'raw' ? .6 : glow + .6, flatShading: true });
  const mats = { main, deep, core }, mk = s => shape(line, s, mats);
  const pulse = [main, core];
  // Every dressed bow: a pair on the mid limbs and a gem on the grip.
  for (const sy of [1, -1]) mount(bow, mk(.8), [-.01, .36 * sy, 0], [-1, .55 * sy, 0]);
  bow.add(piece(new THREE.OctahedronGeometry(.045, 0), core, -.06, 0, 0));
  if (grade >= 2) {
    // Tips crowned, a second pair further out and the grip bound in trim.
    for (const sy of [1, -1]) {
      mount(bow, mk(1), [.22, .62 * sy, .02], [-.25, sy, 0]);
      mount(bow, mk(.9), [.1, .5 * sy, 0], [-1, .9 * sy, 0]);
      bow.add(piece(new THREE.TorusGeometry(.06, .012, 5, 10), trimMat, 0, .11 * sy, -.02, 0, Math.PI / 2));
    }
  }
  let orbit = null;
  if (grade >= 3) {
    // Wings swept back from the inner limbs, side fins at the grip, the limbs themselves
    // lit, and shards circling the grip.
    for (const sy of [1, -1]) mount(bow, mk(1.8), [.0, .26 * sy, 0], [-1, .3 * sy, 0]);
    for (const sz of [1, -1]) mount(bow, mk(1.1), [-.03, 0, .05 * sz], [-.55, 0, sz]);
    if (line !== 'raw' && limbMat) { limbMat.emissive?.setHex(col); limbMat.emissiveIntensity = .35; pulse.push(limbMat); }
    orbit = new THREE.Group(); orbit.position.set(-.1, 0, 0); bow.add(orbit);
    for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2, n = mk(.5); n.position.set(0, Math.cos(a) * .2, Math.sin(a) * .2); n.quaternion.setFromUnitVectors(Y, new THREE.Vector3(0, Math.cos(a), Math.sin(a))); orbit.add(n); }
  }
  const base = pulse.map(m => m.emissiveIntensity);
  // Called each frame by the bow motion: a slow glow pulse and the orbit turning.
  bow.userData.tick = t => {
    const k = grade === 1 ? .12 : grade === 2 ? .2 : .35, w = 1 + Math.sin(t * (2 + grade)) * k;
    pulse.forEach((m, i) => { m.emissiveIntensity = base[i] * w; });
    if (orbit) orbit.rotation.x = t * 1.6;
  };
  return bow;
}
