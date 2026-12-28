// Wild hive, drawn (2026-12-22). View only: hive.js places it, the sim drops it and sends the swarm.
// A bare dead tree with a long branch, a papery comb hive hanging under it, swaying a little. Knocked down, it
// drops; after that a buzzing cloud of gold specks flies to the beast and circles its head while
// the bees last. The hive grows back on the branch as its regrowth runs out.
import * as THREE from 'three';
import { HIVE } from './hive.js?v=20261229bh384';
const TAU = Math.PI * 2, N = 36;
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
// Bark: vertical grooves pushed into a tapering cylinder, a bend along its height, and colour
// darker in the grooves.
function shapeBark(geo, bend) {
  const p = geo.attributes.position, c = [];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), groove = .5 + .5 * Math.sin(a * 9 + y * .7), k = 1 - .09 * groove + .04 * (hash(i) - .5), o = bend(y);
    p.setXYZ(i, x * k + o.x, y, z * k + o.z);
    const col = new THREE.Color(0x2e261e).lerp(new THREE.Color(0x6a5c4c), 1 - groove * .8); c.push(col.r, col.g, col.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); geo.computeVertexNormals();
}
// A tapering limb along points pts, r0 at the root to r1 at the tip, with bark grooves.
function limb(pts, r0, r1) {
  const curve = new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), seg = 10, rad = 6, geo = new THREE.TubeGeometry(curve, seg, 1, rad, false), p = geo.attributes.position, c = [];
  for (let s = 0; s <= seg; s++) {
    const ctr = curve.getPointAt(s / seg), r = r0 + (r1 - r0) * s / seg;
    for (let q = 0; q <= rad; q++) {
      const n = s * (rad + 1) + q, groove = .5 + .5 * Math.sin(q / rad * TAU * 3 + s * .6), k = r * (1 - .1 * groove);
      p.setXYZ(n, ctr.x + (p.getX(n) - ctr.x) * k, ctr.y + (p.getY(n) - ctr.y) * k, ctr.z + (p.getZ(n) - ctr.z) * k);
      const col = new THREE.Color(0x2e261e).lerp(new THREE.Color(0x6a5c4c), 1 - groove * .8); c.push(col.r, col.g, col.b);
    }
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); geo.computeVertexNormals(); return geo;
}
// One bee for the swarm: a gold body with two dark stripes and pale wings, drawn once.
let beeTex = null;
function beeSprite() {
  if (beeTex || typeof document === 'undefined') return beeTex;
  const cv = document.createElement('canvas'); cv.width = cv.height = 32; const x = cv.getContext?.('2d');
  if (!x || typeof x.ellipse !== 'function') return null;
  x.fillStyle = 'rgba(210,225,240,.4)'; x.beginPath(); x.ellipse(11, 11, 5, 3.5, -.5, 0, TAU); x.ellipse(21, 11, 5, 3.5, .5, 0, TAU); x.fill();
  x.fillStyle = '#f2b628'; x.beginPath(); x.ellipse(16, 19, 9, 12, 0, 0, TAU); x.fill();
  x.fillStyle = '#1e1408'; x.fillRect(7, 16, 18, 4); x.fillRect(8, 23, 16, 4); x.beginPath(); x.arc(16, 10, 3.5, 0, TAU); x.fill();
  beeTex = new THREE.CanvasTexture(cv); beeTex.colorSpace = THREE.SRGBColorSpace; return beeTex;
}
export class HiveView {
  constructor(scene, spot, low = false) {
    this.t = 0; this.objs = []; this.spot = spot;
    const bark = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95, flatShading: true });
    const comb = new THREE.MeshStandardMaterial({ vertexColors: true, emissive: 0x4a2c06, emissiveIntensity: .3, roughness: .55, flatShading: true });
    const honey = new THREE.MeshStandardMaterial({ color: 0xe0a020, emissive: 0x6a3a04, emissiveIntensity: .45, roughness: .2, metalness: .1 });
    this.objs.push(bark, comb, honey);
    const g = this.g = new THREE.Group(); g.position.set(spot.x, 0, spot.z); g.rotation.y = Math.atan2(-spot.x, -spot.z);
    // A dead tree: a ridged, leaning trunk with flared roots, one long branch reaching out to
    // hold the hive and a few bare twigs, all tapering. Bark is grey-brown, darker in the grooves.
    const H = HIVE.h + 1.2, trunkGeo = new THREE.CylinderGeometry(.2, .42, H, 9, 8); trunkGeo.translate(0, H / 2, 0);
    shapeBark(trunkGeo, (y) => ({ x: -.12 * (y / H) * (y / H), z: .05 * Math.sin(y * 1.3) }));
    const trunk = new THREE.Mesh(trunkGeo, bark); trunk.castShadow = !low; g.add(trunk); this.objs.push(trunkGeo);
    const limbs = [];
    for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + .4; limbs.push(limb([[Math.cos(a) * .2, .45, Math.sin(a) * .2], [Math.cos(a) * .55, .12, Math.sin(a) * .55], [Math.cos(a) * .85, -.02, Math.sin(a) * .85]], .16, .05)); }
    limbs.push(limb([[-.05, HIVE.h + .35, 0], [.55, HIVE.h + .7, .04], [1.15, HIVE.h + .62, 0], [1.6, HIVE.h + .42, 0]], .13, .06));
    limbs.push(limb([[-.1, H - .25, 0], [-.45, H + .25, .1], [-.7, H + .75, .2]], .08, .02));
    limbs.push(limb([[-.08, H - .05, 0], [.05, H + .45, -.18], [.2, H + .9, -.3]], .07, .02));
    limbs.push(limb([[.8, HIVE.h + .68, 0], [1, HIVE.h + 1.05, .15], [1.05, HIVE.h + 1.35, .25]], .045, .015));
    limbs.forEach((x) => { const m = new THREE.Mesh(x, bark); m.castShadow = !low; g.add(m); this.objs.push(x); });
    // The hive: a papery teardrop of rough comb layers hanging on a short stalk, gold ridges and
    // darker amber grooves, a dark entrance near the bottom and honey seeping from it.
    const hive = this.hive = new THREE.Group(); hive.position.set(1.55, HIVE.h, 0);
    const prof = [];
    for (let i = 0; i <= 18; i++) {
      const u = i / 18, y = .25 - u * 1.12, base = Math.sin(Math.PI * Math.pow(u, .8)) * .44 + (u < .08 ? .05 : 0), ridge = .035 * Math.cos(u * 18 * Math.PI / 3);
      prof.push(new THREE.Vector2(Math.max(.012, base + ridge), y));
    }
    const hiveGeo = new THREE.LatheGeometry(prof, 14), hp = hiveGeo.attributes.position, hc = [];
    for (let i = 0; i < hp.count; i++) {
      const x = hp.getX(i), y = hp.getY(i), z = hp.getZ(i), a = Math.atan2(z, x), j = .03 * Math.sin(a * 5 + y * 9) * Math.min(1, Math.hypot(x, z) * 4);
      hp.setXYZ(i, x * (1 + j), y, z * (1 + j));
      const band = .5 + .5 * Math.cos(((.25 - y) / 1.12) * 18 * Math.PI / 3), c = new THREE.Color(0x7a4a14).lerp(new THREE.Color(0xd9a640), band).multiplyScalar(.85 + .15 * Math.sin(a * 3 + y * 5));
      hc.push(c.r, c.g, c.b);
    }
    hiveGeo.setAttribute('color', new THREE.Float32BufferAttribute(hc, 3)); hiveGeo.computeVertexNormals();
    const body = new THREE.Mesh(hiveGeo, comb); body.castShadow = !low; hive.add(body); this.objs.push(hiveGeo);
    const stalkGeo = new THREE.CylinderGeometry(.05, .09, .22, 6); stalkGeo.translate(0, .33, 0); const stalk = new THREE.Mesh(stalkGeo, comb); hive.add(stalk); this.objs.push(stalkGeo);
    const holeGeo = new THREE.CircleGeometry(.09, 10); holeGeo.scale(1, .75, 1); const hole = new THREE.Mesh(holeGeo, new THREE.MeshBasicMaterial({ color: 0x120a03 })); hole.position.set(0, -.55, .405); hole.rotation.x = .12; hive.add(hole); this.objs.push(holeGeo, hole.material);
    const lipGeo = new THREE.TorusGeometry(.095, .025, 4, 12); lipGeo.scale(1, .75, 1); const lip = new THREE.Mesh(lipGeo, comb); lip.position.copy(hole.position); lip.rotation.x = .12; hive.add(lip); this.objs.push(lipGeo);
    for (let k = 0; k < 3; k++) {
      const geo = new THREE.SphereGeometry(.035 + .01 * k, 6, 5); geo.scale(1, 1.6 + .5 * k, 1);
      const d = new THREE.Mesh(geo, honey); d.position.set(-.05 + k * .05, -.66 - .04 * k, .37 - .03 * k); hive.add(d); this.objs.push(geo);
    }
    g.add(hive); scene.add(g);
    // The swarm: little striped bees that buzz round a centre.
    const pos = new Float32Array(N * 3), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const tex = beeSprite(), mat = new THREE.PointsMaterial(tex ? { map: tex, size: low ? .34 : .3, transparent: true, alphaTest: .5, depthWrite: false } : { color: 0xf2c23a, size: low ? .26 : .22, transparent: true, depthWrite: false });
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
