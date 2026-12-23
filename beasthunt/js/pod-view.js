// Blast blooms, drawn (2026-12-18). View only: pod.js places them, the sim lights and bursts them.
// A pod is a fat bulb on a short stalk with a ring of leaves, glowing from inside. Ready, it
// breathes slowly; lit, it swells and flickers faster until it bursts; after a burst only the
// leaves stay, and the bulb grows back from a bud as its regrowth runs out.
import * as THREE from 'three';
import { POD, podLook, podRest } from './pod.js?v=20261223bh244';
const TAU = Math.PI * 2;
export class PodView {
  constructor(scene, biome, spots, low = false) {
    const L = podLook(biome); this.t = 0; this.objs = [];
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x3f6a2e, roughness: .9, flatShading: true, side: THREE.DoubleSide });
    this.objs.push(leafMat);
    this.items = spots.map((sp, i) => {
      const g = new THREE.Group(); g.position.set(sp.x, 0, sp.z); g.rotation.y = i * 1.9 + .4;
      const skin = new THREE.MeshStandardMaterial({ color: L.c, emissive: L.g, emissiveIntensity: .5, roughness: .55, flatShading: true });
      const glowMat = new THREE.MeshBasicMaterial({ color: L.g, transparent: true, opacity: .25, depthWrite: false, blending: THREE.AdditiveBlending });
      this.objs.push(skin, glowMat);
      for (let k = 0; k < 6; k++) { const geo = new THREE.ConeGeometry(.32, 1.3, 4, 1); geo.translate(0, .65, 0); const lf = new THREE.Mesh(geo, leafMat);
        const a = k * TAU / 6; lf.position.set(Math.sin(a) * .25, 0, Math.cos(a) * .25); lf.rotation.set(Math.cos(a) * 1.15, 0, -Math.sin(a) * 1.15); lf.scale.set(1, 1, .35); lf.castShadow = !low; g.add(lf); this.objs.push(geo); }
      const stalkGeo = new THREE.CylinderGeometry(.12, .18, .7, 6); stalkGeo.translate(0, .35, 0); const stalk = new THREE.Mesh(stalkGeo, leafMat); g.add(stalk); this.objs.push(stalkGeo);
      const bulbGeo = new THREE.IcosahedronGeometry(.62, 1), bulb = new THREE.Mesh(bulbGeo, skin); bulb.position.y = 1.05; bulb.castShadow = !low; g.add(bulb); this.objs.push(bulbGeo);
      // Ribs down the bulb so it reads as a seed pod, not a ball.
      for (let k = 0; k < 5; k++) { const geo = new THREE.TorusGeometry(.6, .05, 4, 12, Math.PI); const rib = new THREE.Mesh(geo, leafMat); rib.rotation.y = k * Math.PI / 5; bulb.add(rib); this.objs.push(geo); }
      const haloGeo = new THREE.SphereGeometry(1, 12, 8), halo = new THREE.Mesh(haloGeo, glowMat); halo.position.y = 1.05; g.add(halo); this.objs.push(haloGeo);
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
      it.skin.emissiveIntensity = .15 + 1.4 * glow;
      it.halo.position.y = it.bulb.position.y; it.halo.scale.setScalar(.9 * size + .3 * glow); it.glowMat.opacity = .08 + .3 * glow;
    });
  }
  dispose() { for (const o of this.objs) o.dispose?.(); }
}
