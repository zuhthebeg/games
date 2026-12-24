// Rolling boulder, drawn (2026-12-18). View only: boulder.js places it, the sim rolls it.
// A big rough rock near the edge with a faint strip on the ground showing the way it rolls
// (brighter while the hunter leans on it). Rolling, it turns as it goes; at the end of the
// lane it bursts into chunks, and a new one fades in when the sim says it is back.
import * as THREE from 'three';
import { BOULDER, boulderPos, boulderReady } from './boulder.js?v=20261224bh301';
const LOOK = {
  forest: { c: 0x7d7f72, a: 0x5e8a36 }, snow: { c: 0x9fb9c8, a: 0xeaf6ff }, volcano: { c: 0x3a2e2c, a: 0xff5a1a }, crystal: { c: 0x4a4766, a: 0x9ff3ff },
  swamp: { c: 0x5f5d48, a: 0x6f8a32 }, cliff: { c: 0x9a9c92, a: 0xc9d6a2 }, dune: { c: 0xb8925c, a: 0x8a5e34 }, shore: { c: 0x76736a, a: 0x5aa58a }, abyss: { c: 0x2c2f46, a: 0x7ff6ff },
};
export class BoulderView {
  constructor(scene, biome, sp, low = false) {
    const L = LOOK[biome] || LOOK.forest;
    this.scene = scene; this.sp = sp; this.chunks = []; this.was = 'rest'; this.t = 0;
    this.mat = new THREE.MeshStandardMaterial({ color: L.c, roughness: .95, flatShading: true });
    this.acc = new THREE.MeshStandardMaterial({ color: L.a, roughness: .8, flatShading: true });
    this.g = new THREE.Group(); this.spin = new THREE.Group(); this.g.add(this.spin);
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(BOULDER.r, 1), this.mat); rock.castShadow = !low; rock.receiveShadow = true;
    const pos = rock.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) { const k = 1 + .12 * Math.sin(i * 12.9898) * Math.cos(i * 4.1414); pos.setXYZ(i, pos.getX(i) * k, pos.getY(i) * k * .92, pos.getZ(i) * k); }
    rock.geometry.computeVertexNormals(); this.spin.add(rock);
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
