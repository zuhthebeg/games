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
    this.dark = new THREE.MeshStandardMaterial({ color: new THREE.Color(L.c).multiplyScalar(.55), roughness: .95, flatShading: true });
    this.acc = new THREE.MeshStandardMaterial({ color: L.a, roughness: .7, flatShading: true, emissive: L.glow ? L.a : 0x000000, emissiveIntensity: L.glow ? 1.1 : 0 });
    this.items = spots.map((sp, i) => {
      const g = new THREE.Group(); g.position.set(sp.x, 0, sp.z); g.rotation.y = i * 2.1;
      const whole = new THREE.Group(), stump = new THREE.Group();
      const mk = (geo, mat, parent, y, ry = 0) => { const m = new THREE.Mesh(geo, mat); m.position.y = y; m.rotation.y = ry; m.castShadow = !low; m.receiveShadow = true; parent.add(m); return m; };
      // Model pass 2026-12-27: weathered carved blocks instead of smooth stacked drums. Rough
      // (jittered) stone, dark mortar joints, a carved rune face, a heavy chipped lintel with
      // moss or icicles hanging off it and rubble at the foot. Same footprint (R) and height.
      const rough = (geo, amt, seed) => { const pos = geo.attributes.position;
        for (let v = 0; v < pos.count; v++) { const x = pos.getX(v), y = pos.getY(v), z = pos.getZ(v), h = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719 + seed) * 43758.5453, n = (h - Math.floor(h)) - .5;
          const r = Math.hypot(x, z) || 1; pos.setXYZ(v, x + x / r * n * amt, y + n * amt * .4, z + z / r * n * amt); }
        geo.computeVertexNormals(); return geo; };
      mk(rough(new THREE.CylinderGeometry(R * 1.25, R * 1.45, .8, 7, 1), .14, i), this.mat, whole, .4);
      // [top radius, bottom radius, height]: each block starts narrower than the top of the one
      // below it, so a ledge shows at every joint (#121), and the blocks sit visibly askew.
      const blocks = [[R * .98, R * 1.05, 2.4], [R * .84, R * .9, 2.2], [R * .72, R * .78, 2.0]];
      let y = .8;
      blocks.forEach(([r0, r1, h], k) => {
        const m = mk(rough(new THREE.CylinderGeometry(r0, r1, h, 7, 2), .16, i * 3 + k), this.mat, whole, y + h / 2, .2 + k * .45);
        m.position.x = (k % 2 ? .13 : -.1); m.position.z = (k === 1 ? .08 : -.04); m.rotation.z = (k % 2 ? .025 : -.02); y += h;
        if (k < blocks.length - 1) { const j = mk(new THREE.CylinderGeometry(r0 * (L.glow ? 1.01 : .97), r0 * (L.glow ? 1.01 : .97), L.glow ? .16 : .12, 7), L.glow ? this.acc : this.dark, whole, y, .2 + k * .45); j.position.x = m.position.x; j.position.z = m.position.z; }
      });
      // Carved face: a sunken panel with a column of rune marks (glowing in glow biomes).
      const face = mk(new THREE.BoxGeometry(R * .75, 1.9, .12), this.dark, whole, 2.0); face.position.z = R * .9;
      for (let k = 0; k < 4; k++) { const rn = mk(new THREE.BoxGeometry(R * (k % 2 ? .3 : .42), .14, .06), L.glow ? this.acc : this.mat, whole, 1.25 + k * .5); rn.position.z = R * .9 + .035; rn.rotation.z = (k % 2 ? .25 : -.15); }
      // Lintel: a rough slab with one corner broken off and tilted.
      const top = y;
      mk(rough(new THREE.BoxGeometry(R * 2.35, .7, R * 2.2, 3, 1, 3), .13, i + 9), this.mat, whole, top + .35, .4);
      const chip = mk(rough(new THREE.BoxGeometry(R * .8, .5, R * .7, 1, 1, 1), .1, i + 11), this.mat, whole, top + .85, .9); chip.position.x = R * .55; chip.rotation.z = .28;
      // Glow biomes light the block joints (above) instead of a round ring, which stuck out of
      // the seven-sided, offset blocks on one side.
      if (L.glow) mk(new THREE.OctahedronGeometry(.55, 0), this.acc, whole, top + 1.5).scale.set(.8, 1.6, .8);
      else if (L.ice) { for (let k = 0; k < 6; k++) { const a = k * 1.05 + .3, ic = mk(new THREE.ConeGeometry(.13, .7 + (k % 3) * .35, 5), this.acc, whole, top - .3 - (k % 3) * .17); ic.rotation.x = Math.PI; ic.position.x = Math.cos(a) * R * 1.05; ic.position.z = Math.sin(a) * R * 1.05; } }
      else {
        const band = mk(new THREE.CylinderGeometry(R * 1.0, R * 1.06, .45, 7), this.acc, whole, H * .3, .2); band.scale.set(1.02, 1, 1.02);
        // A moss strand with an uneven width and a ragged, thinning end (#122), not a flat ribbon.
      const strand = (w, len, seed, hang = false) => { const geo = new THREE.BoxGeometry(w, len, .09, 1, 5, 1), pos = geo.attributes.position;
        for (let v = 0; v < pos.count; v++) { const y = pos.getY(v), t = y / len + .5, lvl = Math.round(t * 5), h = Math.sin(lvl * 12.9898 + seed * 78.233) * 43758.5453;
          const end = hang ? t : 1 - t, f = (.5 + .5 * (h - Math.floor(h))) * (end < .25 ? .25 + end * 3 : 1);
          pos.setX(v, pos.getX(v) * f + (h - Math.floor(h) - .5) * .06); }
        geo.computeVertexNormals(); return geo; };
      // Moss creeping up the body from the ground in a few long strands (#121).
        blocks.forEach(([r0, r1, h], k) => { const yb = .8 + blocks.slice(0, k).reduce((a, b) => a + b[2], 0);
          for (const a0 of [1.1, 3.4, 5.2]) { if ((k + a0 * 2) % 3 < .8) continue; const a = a0 + i * .6 + k * .3, len = h * (.55 + ((k + i) % 3) * .15), rr = (r0 + r1) / 2 + .03;
            const v = mk(strand(.3, len, k * 7 + i + a0), this.acc, whole, yb + len / 2 + .05); v.position.x = Math.cos(a) * rr + (k % 2 ? .13 : -.1); v.position.z = Math.sin(a) * rr; v.rotation.y = -a + Math.PI / 2; } });
        // Moss hanging off the lintel in uneven strands.
        for (let k = 0; k < 7; k++) { const a = k * .9 + i, len = .6 + ((k * 7 + i) % 4) * .45, d = mk(strand(.34, len, k * 5 + i, true), this.acc, whole, top - len / 2 + .05); d.position.x = Math.cos(a) * R * 1.12; d.position.z = Math.sin(a) * R * 1.12; d.rotation.y = -a + Math.PI / 2; }
      }
      for (let k = 0; k < 3; k++) { const rb = mk(rough(new THREE.DodecahedronGeometry(.3 + (k % 2) * .18, 0), .08, i + k), this.mat, whole, .22); const a = k * 2.2 + i * .7 + .5; rb.position.x = Math.cos(a) * R * 1.65; rb.position.z = Math.sin(a) * R * 1.65; }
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
