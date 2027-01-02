// Blast blooms, drawn (2026-12-18). View only: pod.js places them, the sim lights and bursts them.
// A pod is a fat bulb on a short stalk with a ring of leaves, glowing from inside. Ready, it
// breathes slowly; lit, it swells and flickers faster until it bursts; after a burst only the
// leaves stay, and the bulb grows back from a bud as its regrowth runs out.
import * as THREE from 'three';
import { POD, podLook, podRest } from './pod.js?v=20270103bh414';
const TAU = Math.PI * 2;
export class PodView {
  constructor(scene, biome, spots, low = false) {
    const L = podLook(biome); this.t = 0; this.objs = [];
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x3f6a2e, roughness: .9, flatShading: true, side: THREE.DoubleSide });
    const seamMat = new THREE.MeshStandardMaterial({ color: 0x2a1a0c, roughness: .8 });
    this.objs.push(leafMat, seamMat);
    this.items = spots.map((sp, i) => {
      const g = new THREE.Group(); g.position.set(sp.x, 0, sp.z); g.rotation.y = i * 1.9 + .4;
      const skin = new THREE.MeshStandardMaterial({ color: L.c, emissive: L.g, emissiveIntensity: .5, roughness: .55, flatShading: true, vertexColors: true });
      const glowMat = new THREE.MeshBasicMaterial({ color: L.g, transparent: true, opacity: .25, depthWrite: false, blending: THREE.AdditiveBlending });
      this.objs.push(skin, glowMat);
      for (let k = 0; k < 6; k++) { const geo = new THREE.ConeGeometry(.34, 1.55, 4, 1); geo.translate(0, .77, 0); const lf = new THREE.Mesh(geo, leafMat);
        const a = k * TAU / 6; lf.position.set(Math.sin(a) * .25, 0, Math.cos(a) * .25); lf.rotation.set(Math.cos(a) * 1.15, 0, -Math.sin(a) * 1.15); lf.scale.set(1, 1, .35); lf.castShadow = !low; g.add(lf); this.objs.push(geo); }
      const stalkGeo = new THREE.CylinderGeometry(.12, .18, .7, 6); stalkGeo.translate(0, .35, 0); const stalk = new THREE.Mesh(stalkGeo, leafMat); g.add(stalk); this.objs.push(stalkGeo);
      // Bulb (#125, 2026-12-28): a ball with dark torus ribs read as a striped ball at hunting distance.
      // Now a lobed teardrop pod (six lobes, darker in the grooves) that narrows to a point, with a
      // crown of sepals on top, and a tighter, taller glow instead of a round halo.
      const prof = [[.05, -.55], [.36, -.44], [.6, -.2], [.63, .08], [.5, .34], [.3, .56], [.12, .74], [0, .86]].map(([r, y]) => new THREE.Vector2(r, y));
      const bulbGeo = new THREE.LatheGeometry(prof, 18), bp = bulbGeo.attributes.position, col = [];
      for (let v = 0; v < bp.count; v++) { const x = bp.getX(v), z = bp.getZ(v), a = Math.atan2(z, x), lobe = Math.abs(Math.cos(a * 3)), f = .84 + .22 * lobe;
        bp.setX(v, x * f); bp.setZ(v, z * f); const c = .22 + .78 * lobe * lobe; col.push(c, c, c); }
      bulbGeo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); bulbGeo.computeVertexNormals();
      const bulb = new THREE.Mesh(bulbGeo, skin); bulb.position.y = 1.05; bulb.castShadow = !low; g.add(bulb); this.objs.push(bulbGeo);
      // Dark seams down the six grooves (#126) so the lobes read at 6 m even while it glows.
      for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3, pts = prof.map((q) => new THREE.Vector3(Math.cos(a) * q.x * .86, q.y, Math.sin(a) * q.x * .86));
        const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 14, .035, 4, false); bulb.add(new THREE.Mesh(geo, seamMat)); this.objs.push(geo); }
      for (let k = 0; k < 5; k++) { const geo = new THREE.ConeGeometry(.09, .42, 3); geo.translate(0, .21, 0); const sp2 = new THREE.Mesh(geo, leafMat), a = k * TAU / 5;
        sp2.position.set(Math.sin(a) * .1, .74, Math.cos(a) * .1); sp2.rotation.set(Math.cos(a) * .75, 0, -Math.sin(a) * .75); bulb.add(sp2); this.objs.push(geo); }
      const haloGeo = new THREE.SphereGeometry(.85, 12, 8), halo = new THREE.Mesh(haloGeo, glowMat); halo.position.y = 1.05; halo.scale.y = 1.25; g.add(halo); this.objs.push(haloGeo);
      scene.add(g);
      return { g, bulb, skin, halo, glowMat };
    });
  }
  // rest: the sim's bl (clock times); zones: m.zones (a lit pod is a zone of kind 'pod').
  update(rest, zones, clock, dt) {
    this.t += dt; const t = this.t;
    this.items.forEach((it, i) => {
      const z = zones?.find((q) => q.k === 'pod' && q.bi === i), wait = podRest(rest, i, clock);
      let size, glow;
      if (z && z.t < z.d) { const k = z.t / z.d; size = 1 + .45 * k + .06 * Math.sin(t * (14 + 30 * k)); glow = .7 + .3 * Math.abs(Math.sin(t * (10 + 24 * k))); }
      else if (z || wait > 0) { const grow = z ? 0 : Math.max(0, 1 - wait / POD.back); size = .12 + .7 * grow * grow; glow = .05 + .25 * grow; }
      else { size = 1 + .04 * Math.sin(t * 2 + i * 2); glow = .45 + .15 * Math.sin(t * 2 + i * 2); }
      it.bulb.scale.setScalar(size); it.bulb.position.y = .35 + .7 * Math.min(1, size);
      it.skin.emissiveIntensity = .08 + .8 * glow;
      it.halo.position.y = it.bulb.position.y + .1; it.halo.scale.setScalar(.9 * size + .25 * glow); it.halo.scale.y *= 1.25; it.glowMat.opacity = .05 + .22 * glow;
    });
  }
  dispose() { for (const o of this.objs) o.dispose?.(); }
}
