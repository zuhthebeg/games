// Thorn snare, drawn (2026-12-26). View only: vines.js places it, the sim springs it. A dark patch
// of low thorny vines with a faint green pulse while it is ready. When it springs, thorned
// tendrils shoot up round the beast's legs for the hold, then the patch lies flat and brown and
// slowly greens up again as it grows back.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { VINE } from './vines.js?v=20270101bh410';
const TAU = Math.PI * 2;
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
// A thorn: a small four-sided cone at p pointing along dir, brown at the root, pale at the tip.
function cone(p, dir, r, len, tint = true) {
  const g = new THREE.ConeGeometry(r, len, 4); g.translate(0, len / 2, 0);
  if (tint) { const ps = g.attributes.position, c = []; for (let i = 0; i < ps.count; i++) { const t = ps.getY(i) / len, col = new THREE.Color(0x3a1e10).lerp(new THREE.Color(0xf4ecd6), Math.min(1, t * 1.4)); c.push(col.r, col.g, col.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); }
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir)); g.translate(p.x, p.y, p.z); return g;
}
// A leaf: a flat pointed diamond lying out from the cane at p.
function leafAt(p, dir, size, spin) {
  const g = new THREE.BufferGeometry(), w = size * .45;
  g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, w, .01, size * .45, 0, 0, size, -w, .01, size * .45], 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, .5, 0, 1, -1, .5], 2)); g.setIndex([0, 2, 1, 0, 3, 2]);
  const flat = new THREE.Vector3(dir.x, 0, dir.z); if (flat.lengthSq() < 1e-4) flat.set(Math.cos(spin), 0, Math.sin(spin));
  g.rotateX(-.35 + .3 * Math.sin(spin)); g.rotateY(Math.atan2(flat.x, flat.z)); g.translate(p.x, p.y, p.z); return g;
}
export class VineView {
  constructor(scene, spot, low = false) {
    this.t = 0; this.objs = []; this.spot = spot;
    const leaf = this.leaf = new THREE.MeshStandardMaterial({ color: 0x3f8a2e, emissive: 0x1d5a12, emissiveIntensity: .25, roughness: .8, flatShading: true, side: THREE.DoubleSide });
    const stem = this.stem = new THREE.MeshStandardMaterial({ color: 0x46552a, roughness: .9, flatShading: true });
    const thorn = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .7, flatShading: true });
    this.objs.push(leaf, stem, thorn);
    const g = this.g = new THREE.Group(); g.position.set(spot.x, 0, spot.z); scene.add(g);
    // A ragged patch of trampled dark earth, darkest at the middle, not a clean disc.
    const R = VINE.r + .2, padGeo = new THREE.CircleGeometry(R, 30), pp = padGeo.attributes.position, pc = [];
    for (let i = 0; i < pp.count; i++) {
      const x = pp.getX(i), y = pp.getY(i), d = Math.hypot(x, y) / R, a = Math.atan2(y, x);
      const k = d > .99 ? .86 + .1 * Math.sin(a * 3 + 1) + .08 * Math.sin(a * 7) + .06 * hash(i) : 1; pp.setXY(i, x * k, y * k);
      const c = new THREE.Color(0x142010).lerp(new THREE.Color(0x2c3218), Math.min(1, d * d * 1.1)); pc.push(c.r, c.g, c.b);
    }
    padGeo.setAttribute('color', new THREE.Float32BufferAttribute(pc, 3)); padGeo.rotateX(-Math.PI / 2); padGeo.translate(0, .03, 0);
    const pad = new THREE.Mesh(padGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, transparent: true, opacity: .88 })); g.add(pad); this.pad = pad; this.objs.push(padGeo, pad.material);
    // A low bramble: thorny canes tangled across the patch, a few standing taller, leafy along
    // their length. One group, so the spent patch can flatten as before.
    const bush = new THREE.Group(); g.add(bush); this.coils = [bush]; this.tendrils = [];
    const canes = [], thorns = [], leaves = [];
    for (let i = 0; i < 20; i++) {
      // Canes start anywhere in the patch and run across it, low and tangled; a few stand taller.
      const tall = i % 7 === 3, sr = Math.sqrt(hash(i + 9)) * VINE.r * .8, sa = hash(i + 3) * TAU, dirA = hash(i + 17) * TAU, turn = (hash(i + 21) - .5) * 2.4;
      const h = tall ? .38 + .1 * hash(i + 5) : .06 + .13 * hash(i + 5), len = tall ? .55 : .6 + .55 * hash(i + 13), x0 = Math.cos(sa) * sr, z0 = Math.sin(sa) * sr;
      const pts = [];
      for (let j = 0; j <= 5; j++) {
        const u = j / 5, a = dirA + turn * u, hump = tall ? Math.sin(Math.PI * u * .85) : Math.abs(Math.sin(Math.PI * u * (1 + (i % 2))));
        let x = x0 + Math.cos(a) * len * u, z = z0 + Math.sin(a) * len * u; const r = Math.hypot(x, z), lim = VINE.r * .95; if (r > lim) { x *= lim / r; z *= lim / r; }
        pts.push(new THREE.Vector3(x, .03 + hump * h, z));
      }
      const curve = new THREE.CatmullRomCurve3(pts), seg = 20, rad = 5, tube = new THREE.TubeGeometry(curve, seg, tall ? .045 : .04, rad, false), tp = tube.attributes.position;
      for (let s = 0; s <= seg; s++) {
        const c = curve.getPointAt(s / seg), k = 1 - .6 * s / seg;
        for (let q = 0; q <= rad; q++) { const n = s * (rad + 1) + q; tp.setXYZ(n, c.x + (tp.getX(n) - c.x) * k, c.y + (tp.getY(n) - c.y) * k, c.z + (tp.getZ(n) - c.z) * k); }
      }
      tube.computeVertexNormals(); canes.push(tube);
      for (let u = .06; u < .97; u += .09) {
        const at = curve.getPointAt(u), tan = curve.getTangentAt(u), side = new THREE.Vector3(0, 1, 0).cross(tan).normalize(), up = tan.clone().cross(side).normalize();
        const spin = u * 9 + i, dir = side.multiplyScalar(Math.cos(spin)).add(up.multiplyScalar(Math.abs(Math.sin(spin)))).normalize();
        thorns.push(cone(at, dir, .036 * (1.1 - u * .5), .19 * (1.1 - u * .4)));
        if (hash(i * 31 + Math.round(u * 100)) > .45) leaves.push(leafAt(at, dir.clone().negate(), .15 + .09 * hash(i * 7 + u * 50), spin));
      }
    }
    // Leafy clumps between the canes give the patch body from the hunting camera.
    for (let i = 0; i < 9; i++) {
      const r = Math.sqrt(hash(i + 60)) * VINE.r * .75, a = hash(i + 70) * TAU, at = new THREE.Vector3(Math.cos(a) * r, .05 + .08 * hash(i + 80), Math.sin(a) * r);
      for (let j = 0; j < 6; j++) { const s = j / 6 * TAU + i; leaves.push(leafAt(at, new THREE.Vector3(Math.cos(s), 0, Math.sin(s)), .2 + .08 * hash(i * 6 + j), s)); }
    }
    const caneM = new THREE.Mesh(mergeGeometries(canes), stem), thornM = new THREE.Mesh(mergeGeometries(thorns), thorn), leafM = new THREE.Mesh(mergeGeometries(leaves), leaf);
    for (const m of [caneM, thornM, leafM]) { m.castShadow = !low; bush.add(m); this.objs.push(m.geometry); }
    canes.concat(thorns, leaves).forEach((x) => x.dispose());
    // The tendrils that shoot up round the beast when it springs: curved, tapering, thorned.
    for (let i = 0; i < 9; i++) {
      const bend = .18 + .1 * hash(i + 40), curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(.05, .55, 0), new THREE.Vector3(-bend * .4, 1.1, 0), new THREE.Vector3(-bend, 1.6, 0)]);
      const seg = 12, rad = 5, tube = new THREE.TubeGeometry(curve, seg, .09, rad, false), tp = tube.attributes.position;
      for (let s = 0; s <= seg; s++) { const c = curve.getPointAt(s / seg), k = 1 - .75 * s / seg; for (let q = 0; q <= rad; q++) { const n = s * (rad + 1) + q; tp.setXYZ(n, c.x + (tp.getX(n) - c.x) * k, c.y + (tp.getY(n) - c.y) * k, c.z + (tp.getZ(n) - c.z) * k); } }
      tube.computeVertexNormals(); const parts = [tube];
      for (let u = .15; u < .9; u += .15) { const at = curve.getPointAt(u), a = u * 11 + i; parts.push(cone(at, new THREE.Vector3(Math.cos(a), .35, Math.sin(a)).normalize(), .03, .14, false)); }
      const geo = mergeGeometries(parts); parts.forEach((x) => x.dispose());
      const m = new THREE.Mesh(geo, stem); const a = i / 9 * TAU; m.position.set(Math.sin(a) * VINE.r * .7, 0, Math.cos(a) * VINE.r * .7); m.rotation.set(Math.cos(a) * -.35, 0, Math.sin(a) * .35); m.visible = false; g.add(m); this.tendrils.push(m); this.objs.push(geo);
    }
  }
  // vn: the sim's snare state; m: the beast (for where the tendrils close); clock: sim time.
  update(vn, m, clock, dt) {
    this.t += dt; const sp = this.spot, at = vn?.at ?? -1e9, rest = vn?.rest ?? 0;
    const held = clock - at < VINE.hold && clock >= at, wait = Math.max(0, rest - clock);
    const grow = wait > 0 ? Math.max(0, 1 - wait / VINE.back) : 1;
    const ready = wait <= 0;
    this.leaf.color.setHex(ready ? 0x3f8a2e : 0x6a5a30); this.stem.color.setHex(ready ? 0x46552a : 0x4a3a22); this.leaf.emissiveIntensity = ready ? .2 + .15 * Math.sin(this.t * 2.4) : .02;
    for (const c of this.coils) c.scale.set(1, .4 + .6 * grow, 1);
    const k = held ? Math.min(1, (clock - at) / .18) * Math.min(1, (at + VINE.hold - clock) / .3) : 0;
    const cx = m && held ? m.x - sp.x : 0, cz = m && held ? m.z - sp.z : 0;
    this.tendrils.forEach((t, i) => { t.visible = k > .02; if (!t.visible) return; const a = i / 9 * TAU + this.t * .6; t.position.set(cx + Math.sin(a) * .9, 0, cz + Math.cos(a) * .9); t.scale.set(1, k * (1 + .15 * Math.sin(this.t * 9 + i)), 1); t.rotation.set(Math.cos(a) * .45, 0, -Math.sin(a) * .45); });
  }
  dispose() { this.g.parent?.remove(this.g); for (const o of this.objs) o.dispose?.(); }
}
