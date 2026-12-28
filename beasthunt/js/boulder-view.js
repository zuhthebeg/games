// Rolling boulder, drawn (2026-12-18). View only: boulder.js places it, the sim rolls it.
// A big rough rock near the edge with a faint strip on the ground showing the way it rolls
// (brighter while the hunter leans on it). Rolling, it turns as it goes; at the end of the
// lane it bursts into chunks, and a new one fades in when the sim says it is back.
import * as THREE from 'three';
import { BOULDER, boulderPos, boulderReady } from './boulder.js?v=20261228bh376';
const LOOK = {
  forest: { c: 0x7d7f72, a: 0x5e8a36 }, snow: { c: 0x9fb9c8, a: 0xeaf6ff }, volcano: { c: 0x3a2e2c, a: 0xff5a1a }, crystal: { c: 0x4a4766, a: 0x9ff3ff },
  swamp: { c: 0x5f5d48, a: 0x6f8a32 }, cliff: { c: 0x9a9c92, a: 0xc9d6a2 }, dune: { c: 0xb8925c, a: 0x8a5e34 }, shore: { c: 0x76736a, a: 0x5aa58a }, abyss: { c: 0x2c2f46, a: 0x7ff6ff },
};
const hash = (x, y, z) => { const h = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453; return h - Math.floor(h); };
function boulderGeo(r) {
  const geo = new THREE.IcosahedronGeometry(1, 2), pos = geo.attributes.position, col = [], planes = [];
  for (let k = 0; k < 10; k++) { const y = 1 - (k + .5) / 10 * 2, rr = Math.sqrt(1 - y * y), a = k * 2.39996;
    if (y < -.55) continue; planes.push([new THREE.Vector3(Math.cos(a) * rr, y, Math.sin(a) * rr), .72 + .12 * hash(k, 3, 7)]); }
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.set(pos.getX(i), pos.getY(i), pos.getZ(i));
    const lump = 1 + .07 * (hash(Math.round(v.x * 4), Math.round(v.y * 4), Math.round(v.z * 4)) - .5);
    v.multiplyScalar(lump); let cut = 0;
    for (const [n, d] of planes) { const e = v.dot(n) - d; if (e > 0) { v.addScaledVector(n, -e); cut = Math.max(cut, e); } }
    pos.setXYZ(i, v.x * r * 1.04, v.y * r * .92, v.z * r);
    const b = 1.02 + .2 * hash(Math.round(v.x * 6), Math.round(v.y * 6), Math.round(v.z * 6)) + .1 * v.y - (cut > 0 ? 0 : .14);
    col.push(b, b, b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals(); return geo;
}
export class BoulderView {
  constructor(scene, biome, sp, low = false) {
    const L = LOOK[biome] || LOOK.forest;
    this.scene = scene; this.sp = sp; this.chunks = []; this.was = 'rest'; this.t = 0;
    this.mat = new THREE.MeshStandardMaterial({ color: L.c, roughness: .95, flatShading: true });
    this.acc = new THREE.MeshStandardMaterial({ color: L.a, roughness: .8, flatShading: true });
    this.g = new THREE.Group(); this.spin = new THREE.Group(); this.g.add(this.spin);
    // Rock shape (#126, 2026-12-28): the old jitter moved each face's corners by vertex index, so
    // faces split apart and the dark gaps read as lines drawn on a grey ball. Now the shape is cut
    // by a few flat planes (broad flat faces like a real boulder) with lumps keyed on position, so
    // faces stay joined, and darker crevices in vertex colour. Same radius and floor height.
    this.rockMat = new THREE.MeshStandardMaterial({ color: L.c, roughness: .95, flatShading: true, vertexColors: true });
    const rock = new THREE.Mesh(boulderGeo(BOULDER.r), this.rockMat); rock.castShadow = !low; rock.receiveShadow = true;
    this.spin.add(rock);
    // Its flat faces would lift it off the ground (or sink it) as it turns, so keep the lowest
    // point of the shape on the ground: a few hundred unique corners, checked every frame.
    const seen = new Set(), rp = rock.geometry.attributes.position; this.pts = [];
    for (let i = 0; i < rp.count; i++) { const key = `${rp.getX(i).toFixed(2)},${rp.getY(i).toFixed(2)},${rp.getZ(i).toFixed(2)}`; if (!seen.has(key)) { seen.add(key); this.pts.push(new THREE.Vector3(rp.getX(i), rp.getY(i), rp.getZ(i))); } }
    this.tmp = new THREE.Vector3();
    for (let k = 0; k < 3; k++) { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(.6, 0), this.acc); const a = k * 2.1; m.position.set(Math.cos(a) * 1.7, .9 - k * .6, Math.sin(a) * 1.7); m.scale.set(1, .4, 1); this.spin.add(m); }
    this.g.position.set(sp.x, BOULDER.r * .92, sp.z); scene.add(this.g);
    // The lane: a faint strip from the rock through the middle of the ground.
    const len = BOULDER.len, lgeo = new THREE.PlaneGeometry(BOULDER.r * 1.6, len); lgeo.rotateX(-Math.PI / 2);
    this.laneMat = new THREE.MeshBasicMaterial({ color: 0xfff1c4, transparent: true, opacity: .06, depthWrite: false, blending: THREE.AdditiveBlending });
    this.lane = new THREE.Mesh(lgeo, this.laneMat); this.lane.renderOrder = 1;
    this.lane.position.set(sp.x + sp.dx * len / 2, .04, sp.z + sp.dz * len / 2); this.lane.rotation.y = Math.atan2(sp.dx, sp.dz); scene.add(this.lane);
    // Axis the rock turns on while rolling: level and across the lane.
    this.axis = new THREE.Vector3(sp.dz, 0, -sp.dx).normalize();
  }
  // bd: the sim's boulder state; lean: 0..1 how far the hunter's push has got.
  update(bd, clock, lean, dt) {
    this.t += dt; const p = boulderPos(this.sp, bd, clock), state = !p ? 'gone' : p.rolling ? 'roll' : 'rest';
    if (state === 'gone' && this.was === 'roll') this.burst();
    if (state === 'rest' && this.was !== 'rest') this.spin.rotation.set(0, 0, 0);
    this.g.visible = !!p;
    if (p) {
      this.g.position.x = p.x; this.g.position.z = p.z;
      if (p.rolling) this.spin.rotateOnWorldAxis(this.axis, -BOULDER.v * dt / BOULDER.r);
      else { const w = lean > 0 ? Math.sin(this.t * 30) * .04 * lean : 0; this.g.position.x += this.sp.dx * w; this.g.position.z += this.sp.dz * w; }
      let low = 0; for (const q of this.pts) { const y = this.tmp.copy(q).applyQuaternion(this.spin.quaternion).y; if (y < low) low = y; }
      this.g.position.y = -low;
    }
    this.lane.visible = boulderReady(bd, clock) || state === 'roll';
    this.laneMat.opacity = state === 'roll' ? .16 : .05 + .03 * Math.sin(this.t * 2) + .18 * (lean || 0);
    this.was = state;
    for (let i = this.chunks.length - 1; i >= 0; i--) {
      const c = this.chunks[i]; c.t += dt; c.v.y -= 22 * dt; c.m.position.addScaledVector(c.v, dt); c.m.rotation.x += c.w * dt;
      if (c.m.position.y < c.s * .4) { c.m.position.y = c.s * .4; c.v.multiplyScalar(.35); c.v.y = Math.abs(c.v.y) * .3; }
      if (c.t > 2.2) c.m.scale.multiplyScalar(Math.max(0, 1 - dt * 3));
      if (c.t > 2.8) { this.scene.remove(c.m); c.m.geometry.dispose(); this.chunks.splice(i, 1); }
    }
  }
  burst() {
    const p = this.g.position;
    for (let k = 0; k < 10; k++) {
      const s = .4 + Math.random() * .6, m = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), k % 4 ? this.mat : this.acc);
      m.position.set(p.x + (Math.random() - .5) * 2, 1 + Math.random() * 1.5, p.z + (Math.random() - .5) * 2); m.castShadow = true; this.scene.add(m);
      const a = Math.random() * Math.PI * 2, v = 3 + Math.random() * 5;
      this.chunks.push({ m, s, t: 0, w: (Math.random() - .5) * 10, v: new THREE.Vector3(Math.cos(a) * v, 2 + Math.random() * 4, Math.sin(a) * v) });
    }
  }
}
