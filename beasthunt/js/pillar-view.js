// Arena pillars, drawn (2026-12-15). View only: the sim owns where they stand and which fell.
import * as THREE from 'three';
const LOOK = {
  forest: { c: 0x8a8c80, a: 0x5e8a36 }, snow: { c: 0xa6cfe4, a: 0xeaf6ff, ice: true }, volcano: { c: 0x2a2124, a: 0xff5a1a, glow: true },
  crystal: { c: 0x3b3958, a: 0x9ff3ff, glow: true }, swamp: { c: 0x5a5a46, a: 0x6f8a32 }, cliff: { c: 0x9a9c92, a: 0xc9d6a2 },
  dune: { c: 0xc39a62, a: 0x8a5e34 }, shore: { c: 0x76736a, a: 0x5aa58a }, abyss: { c: 0x23263a, a: 0x7ff6ff, glow: true },
};
const H = 7.2, R = 1.75;
export class PillarView {
  constructor(scene, biome, spots, low = false) {
    const L = LOOK[biome] || LOOK.forest;
    this.scene = scene; this.mask = 0; this.chunks = [];
    this.mat = new THREE.MeshStandardMaterial({ color: L.c, roughness: L.ice ? .35 : .9, metalness: L.ice ? .1 : 0, flatShading: true, transparent: !!L.ice, opacity: L.ice ? .92 : 1 });
    this.acc = new THREE.MeshStandardMaterial({ color: L.a, roughness: .7, flatShading: true, emissive: L.glow ? L.a : 0x000000, emissiveIntensity: L.glow ? 1.1 : 0 });
    this.items = spots.map((sp, i) => {
      const g = new THREE.Group(); g.position.set(sp.x, 0, sp.z); g.rotation.y = i * 2.1;
      const whole = new THREE.Group(), stump = new THREE.Group();
      const mk = (geo, mat, parent, y, ry = 0) => { const m = new THREE.Mesh(geo, mat); m.position.y = y; m.rotation.y = ry; m.castShadow = !low; m.receiveShadow = true; parent.add(m); return m; };
      mk(new THREE.CylinderGeometry(R * 1.25, R * 1.4, .7, 7), this.mat, whole, .35);
      mk(new THREE.CylinderGeometry(R * .9, R, H * .55, 7), this.mat, whole, .7 + H * .275, .2);
      mk(new THREE.CylinderGeometry(R * .82, R * .92, H * .38, 7), this.mat, whole, .7 + H * .55 + H * .19, .6);
      mk(new THREE.BoxGeometry(R * 2.3, .6, R * 2.3), this.mat, whole, H + .9, .4);
      // Accent: moss band, frost cap, lava seam, crystal tip or a glowing rune ring.
      if (L.glow) { const seam = mk(new THREE.TorusGeometry(R * .95, .09, 4, 14), this.acc, whole, H * .45); seam.rotation.x = Math.PI / 2; mk(new THREE.OctahedronGeometry(.55, 0), this.acc, whole, H + 1.6).scale.set(.8, 1.6, .8); }
      else { const band = mk(new THREE.CylinderGeometry(R * .97, R * 1.04, .5, 7), this.acc, whole, H * .3, .2); band.scale.set(1.02, 1, 1.02); }
      mk(new THREE.CylinderGeometry(R * 1.25, R * 1.4, .7, 7), this.mat, stump, .35);
      const sh = mk(new THREE.CylinderGeometry(R * .7, R, 1.6, 7), this.mat, stump, 1.3, .3); sh.rotation.z = .12;
      for (let k = 0; k < 4; k++) { const r = mk(new THREE.DodecahedronGeometry(.45 + (k % 2) * .25, 0), this.mat, stump, .3); const a = k * 1.7 + i; r.position.x = Math.cos(a) * 2.4; r.position.z = Math.sin(a) * 2.4; }
      stump.visible = false; g.add(whole, stump); scene.add(g);
      return { g, whole, stump };
    });
  }
  update(mask, dt) {
    mask |= 0;
    if (mask !== this.mask) {
      this.items.forEach((it, i) => { if ((mask >> i & 1) && !(this.mask >> i & 1)) this.shatter(it); });
      this.mask = mask;
    }
    for (let i = this.chunks.length - 1; i >= 0; i--) {
      const c = this.chunks[i]; c.t += dt; c.v.y -= 22 * dt; c.m.position.addScaledVector(c.v, dt); c.m.rotation.x += c.w * dt; c.m.rotation.z += c.w * .7 * dt;
      if (c.m.position.y < c.s * .4) { c.m.position.y = c.s * .4; c.v.multiplyScalar(.35); c.v.y = Math.abs(c.v.y) * .3; }
      if (c.t > 2.6) { c.m.scale.multiplyScalar(Math.max(0, 1 - dt * 3)); }
      if (c.t > 3.2) { this.scene.remove(c.m); c.m.geometry.dispose(); this.chunks.splice(i, 1); }
    }
  }
  shatter(it) {
    it.whole.visible = false; it.stump.visible = true;
    const p = it.g.position;
    for (let k = 0; k < 12; k++) {
      const s = .35 + Math.random() * .6, m = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), k % 4 ? this.mat : this.acc);
      m.position.set(p.x + (Math.random() - .5) * 2, 1.5 + Math.random() * H * .8, p.z + (Math.random() - .5) * 2); m.castShadow = true; this.scene.add(m);
      const a = Math.random() * Math.PI * 2, sp = 3 + Math.random() * 6;
      this.chunks.push({ m, s, t: 0, w: (Math.random() - .5) * 10, v: new THREE.Vector3(Math.cos(a) * sp, 2 + Math.random() * 5, Math.sin(a) * sp) });
    }
  }
}
