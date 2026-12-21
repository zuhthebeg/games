// Arena gathering spots, drawn (2026-12-16). View only: gather.js places them, the sim decides
// when the local hunter picked one. A ready spot glows with a soft light shaft so it can be
// found mid-fight; standing on it fills a ring; a picked spot shows a small sprout regrowing.
import * as THREE from 'three';
import { GATHER, gatherWait } from './gather.js?v=20261221bh189';
const TAU = Math.PI * 2, TAU6 = TAU / 6, TAU5 = TAU / 5;
const KIND = { herb: { c: 0x63d65a, e: 0x2f8f2a }, dew: { c: 0x8fe3ff, e: 0x3aa8e0 }, ore: { c: 0xffb347, e: 0xd2661c } };
export class GatherView {
  constructor(scene, spots, low = false) {
    this.scene = scene; this.t = 0; this.objs = [];
    this.items = spots.map((sp, i) => {
      const K = KIND[sp.k] || KIND.herb, g = new THREE.Group(); g.position.set(sp.x, 0, sp.z); g.rotation.y = i * 1.9;
      const mat = new THREE.MeshStandardMaterial({ color: K.c, emissive: K.e, emissiveIntensity: .7, roughness: .6, flatShading: true });
      const glowMat = new THREE.MeshBasicMaterial({ color: K.c, transparent: true, opacity: .35, depthWrite: false, side: THREE.DoubleSide });
      const fillMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .85, depthWrite: false, side: THREE.DoubleSide });
      const beamMat = new THREE.MeshBasicMaterial({ color: K.c, transparent: true, opacity: .16, depthWrite: false, blending: THREE.AdditiveBlending });
      this.objs.push(mat, glowMat, fillMat, beamMat);
      const plant = new THREE.Group(), add = (geo, parent = plant) => { const m = new THREE.Mesh(geo, mat); m.castShadow = !low; parent.add(m); this.objs.push(geo); return m; };
      if (sp.k === 'herb') for (let k = 0; k < 6; k++) { const l = add(new THREE.ConeGeometry(.16, .95, 4)); const a = k * TAU6; l.position.set(Math.cos(a) * .28, .42, Math.sin(a) * .28); l.rotation.set(Math.sin(a) * .55, 0, -Math.cos(a) * .55); }
      else if (sp.k === 'dew') { const st = add(new THREE.CylinderGeometry(.05, .06, .8, 5)); st.position.y = .4;
        for (let k = 0; k < 5; k++) { const pt = add(new THREE.SphereGeometry(.2, 6, 4)); const a = k * TAU5; pt.scale.set(1, .35, .6); pt.position.set(Math.cos(a) * .24, .86, Math.sin(a) * .24); pt.rotation.y = -a; }
        const c = add(new THREE.IcosahedronGeometry(.14, 0)); c.position.y = .9; }
      else for (let k = 0; k < 4; k++) { const r = add(new THREE.OctahedronGeometry(.28 - k * .03, 0)); const a = k * 1.7; r.scale.set(.8, 1.7, .8); r.position.set(k ? Math.cos(a) * .38 : 0, .4 - k * .05, k ? Math.sin(a) * .38 : 0); r.rotation.z = k ? (k - 2) * .35 : 0; }
      const ringGeo = new THREE.RingGeometry(GATHER.rad * .82, GATHER.rad, 32), ring = new THREE.Mesh(ringGeo, glowMat); ring.rotation.x = -Math.PI / 2; ring.position.y = .06;
      const fillGeo = new THREE.RingGeometry(GATHER.rad * .6, GATHER.rad * .78, 32, 1, 0, TAU), fill = new THREE.Mesh(fillGeo, fillMat); fill.rotation.x = -Math.PI / 2; fill.position.y = .07; fill.visible = false;
      const beamGeo = new THREE.CylinderGeometry(.35, .6, 9, 10, 1, true), beam = new THREE.Mesh(beamGeo, beamMat); beam.position.y = 4.5;
      this.objs.push(ringGeo, fillGeo, beamGeo);
      g.add(plant, ring, fill, beam); scene.add(g);
      return { g, plant, ring, fill, beam, glowMat, fillMat, beamMat, pct: -1 };
    });
  }
  // p: the local hunter (its p.gat / p.gp), clock: the sim clock.
  update(p, clock, dt) {
    this.t += dt;
    this.items.forEach((it, i) => {
      const wait = gatherWait(p, i, clock), ready = wait <= 0, grow = ready ? 1 : Math.max(.15, 1 - wait / GATHER.back) * .55;
      it.plant.scale.setScalar(grow); it.plant.position.y = ready ? Math.sin(this.t * 2 + i) * .05 : 0; it.plant.rotation.y += dt * (ready ? .6 : .1);
      it.beam.visible = ready; it.ring.visible = ready;
      if (ready) { it.glowMat.opacity = .28 + Math.sin(this.t * 3 + i) * .1; it.beamMat.opacity = .12 + Math.sin(this.t * 2.2 + i) * .05; }
      const gp = p?.gp?.i === i ? Math.min(1, p.gp.t / GATHER.need) : 0;
      it.fill.visible = gp > 0;
      if (gp > 0 && Math.abs(gp - it.pct) > .02) { it.pct = gp; it.fill.geometry.dispose(); it.fill.geometry = new THREE.RingGeometry(GATHER.rad * .6, GATHER.rad * .78, 32, 1, Math.PI / 2, -TAU * gp); }
    });
  }
  dispose() { for (const it of this.items) { this.scene.remove(it.g); it.fill.geometry.dispose(); } for (const o of this.objs) o.dispose?.(); }
}
