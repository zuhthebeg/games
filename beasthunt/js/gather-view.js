// Arena gathering spots, drawn (2026-12-16). View only: gather.js places them, the sim decides
// when the local hunter picked one. A ready spot glows with a soft light shaft so it can be
// found mid-fight (fading as you walk up to it); standing on it fills a ring; a picked spot shows
// a small sprout regrowing. Herbs are a leafy rosette with glowing buds, dew a pale lily cupping a
// glowing drop, ore a dark rock with glowing crystals.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { GATHER, gatherWait } from './gather.js?v=20261229bh390';
const TAU = Math.PI * 2, TAU6 = TAU / 6, TAU5 = TAU / 5;
const KIND = { herb: { c: 0x8cf06a, e: 0x2f8f2a, leaf: 0x3f8a34 }, dew: { c: 0x9fe9ff, e: 0x3aa8e0, leaf: 0x3f7f4a }, ore: { c: 0xffb347, e: 0xd2661c, leaf: 0x3f8a34 } };
// Shared materials for the kinds' natural parts (made once, never disposed per view).
KIND.dew.petal = new THREE.MeshStandardMaterial({ color: 0xe8f6ff, emissive: 0x3aa8e0, emissiveIntensity: .25, roughness: .5, flatShading: true, side: THREE.DoubleSide });
KIND.ore.rock = new THREE.MeshStandardMaterial({ color: 0x5a5560, roughness: .95, flatShading: true });
// A leaf: a pointed blade of width w and length len rising from the origin along +x, curling up
// (curl > 0) or down at its tip.
function leafGeo(w, len, curl) {
  const pos = [], idx = [], n = 5;
  for (let i = 0; i <= n; i++) { const u = i / n, x = u * len, y = Math.sin(u * 1.4) * len * .45 + curl * u * u * len * .5, half = w * Math.sin(Math.PI * Math.min(1, u * 1.1)) * .5; pos.push(x, y, -half, x, y + half * .25, 0, x, y, half); }
  for (let i = 0; i < n; i++) { const a = i * 3, b = a + 3; idx.push(a, b, a + 1, a + 1, b, b + 1, a + 1, b + 1, a + 2, a + 2, b + 1, b + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// A crystal: a six-sided prism with a pointed cap, base at the origin.
function crystalGeo(r, h) {
  const g = new THREE.CylinderGeometry(r * .85, r, h, 6, 1); g.translate(0, h / 2, 0);
  const cap = new THREE.ConeGeometry(r * .85, r * 1.6, 6); cap.translate(0, h + r * .8, 0);
  const m = mergeGeometries([g.toNonIndexed(), cap.toNonIndexed()]); g.dispose(); cap.dispose(); m.computeVertexNormals(); return m;
}
// A light shaft: an open cone of height h whose vertex colour fades from the kind's colour at
// the ground to black (nothing, with additive blending) at the top.
function shaftGeo(r0, r1, h, col, k) {
  const g = new THREE.CylinderGeometry(r0, r1, h, 12, 6, true); g.translate(0, h / 2, 0);
  const p = g.attributes.position, c = [], base = new THREE.Color(col);
  for (let i = 0; i < p.count; i++) { const t = 1 - p.getY(i) / h, f = k * t * t; c.push(base.r * f, base.g * f, base.b * f); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g;
}
export class GatherView {
  constructor(scene, spots, low = false) {
    this.scene = scene; this.t = 0; this.objs = [];
    this.items = spots.map((sp, i) => {
      const K = KIND[sp.k] || KIND.herb, g = new THREE.Group(); g.position.set(sp.x, 0, sp.z); g.rotation.y = i * 1.9;
      // Natural parts keep their own colour and only the glowing parts carry the kind's light.
      const mat = new THREE.MeshStandardMaterial({ color: K.c, emissive: K.e, emissiveIntensity: .9, roughness: .4, flatShading: true });
      const leafMat = new THREE.MeshStandardMaterial({ color: K.leaf, emissive: K.e, emissiveIntensity: .12, roughness: .75, flatShading: true, side: THREE.DoubleSide });
      const glowMat = new THREE.MeshBasicMaterial({ color: K.c, transparent: true, opacity: .35, depthWrite: false, side: THREE.DoubleSide });
      const fillMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .85, depthWrite: false, side: THREE.DoubleSide });
      const beamMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .5, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
      const moteMat = new THREE.PointsMaterial({ color: K.c, size: .12, transparent: true, opacity: .9, depthWrite: false, blending: THREE.AdditiveBlending });
      this.objs.push(mat, leafMat, glowMat, fillMat, beamMat, moteMat);
      const plant = new THREE.Group(), add = (geo, m = mat, parent = plant) => { const o = new THREE.Mesh(geo, m); o.castShadow = !low; parent.add(o); this.objs.push(geo); return o; };
      if (sp.k === 'herb') {
        // A herb: a rosette of curved, pointed leaves round a stalk of glowing buds.
        for (let k = 0; k < 7; k++) { const a = k / 7 * TAU, l = add(leafGeo(.2, .62, .35 + .1 * (k % 2)), leafMat); l.rotation.y = -a + Math.PI / 2; l.position.set(Math.cos(a) * .05, .02, Math.sin(a) * .05); }
        add(new THREE.CylinderGeometry(.025, .035, .7, 5), leafMat).position.y = .35;
        for (let k = 0; k < 5; k++) { const a = k * 2.4, h = .45 + k * .07, b = add(new THREE.SphereGeometry(.06 - k * .006, 6, 4)); b.scale.set(1, 1.4, 1); b.position.set(Math.cos(a) * .07, h, Math.sin(a) * .07); }
      } else if (sp.k === 'dew') {
        // A dew lily: pale curled petals cupping a glowing drop on a bent stem, two leaves below.
        const st = add(new THREE.CylinderGeometry(.03, .045, .78, 5), leafMat); st.position.y = .39; st.rotation.z = .08;
        for (let k = 0; k < 2; k++) { const l = add(leafGeo(.16, .6, .5), leafMat); l.rotation.y = k * Math.PI + .5; }
        const cup = new THREE.Group(); cup.position.set(.03, .8, 0); plant.add(cup);
        for (let k = 0; k < 6; k++) { const p = add(leafGeo(.13, .34, -.6), K.petal, cup); p.rotation.y = -k / 6 * TAU; p.rotation.x = 0; }
        const drop = add(new THREE.LatheGeometry([[0, -.1], [.08, -.06], [.09, .01], [.05, .09], [0, .17]].map(([x, y]) => new THREE.Vector2(x, y)), 8), mat, cup); drop.position.y = .08;
      } else {
        // An ore seam: a dark rock with a cluster of six-sided crystals breaking out of it.
        const rock = add(new THREE.DodecahedronGeometry(.42, 0), K.rock); rock.scale.set(1.15, .55, 1); rock.position.y = .16; rock.rotation.y = .4;
        const xs = [[0, 0, .62, .13, 0], [.22, .08, .44, .1, .5], [-.2, .1, .4, .09, -.55], [.08, -.2, .34, .08, .35], [-.1, .22, .3, .07, -.3]];
        for (const [x, z, h, r, tilt] of xs) { const c = add(crystalGeo(r, h)); c.position.set(x, .22, z); c.rotation.set(z * 1.6, 0, -tilt); }
      }
      const ringGeo = new THREE.RingGeometry(GATHER.rad * .82, GATHER.rad, 32), ring = new THREE.Mesh(ringGeo, glowMat); ring.rotation.x = -Math.PI / 2; ring.position.y = .06;
      const fillGeo = new THREE.RingGeometry(GATHER.rad * .6, GATHER.rad * .78, 32, 1, 0, TAU), fill = new THREE.Mesh(fillGeo, fillMat); fill.rotation.x = -Math.PI / 2; fill.position.y = .07; fill.visible = false;
      // The marker shaft: a slim core inside a wider haze, both brightest at the ground and fading
      // to nothing at the top, so it reads from across the arena without walling off the screen
      // up close. It dims as the local hunter walks up to it and is gone within 4 m.
      const beam = new THREE.Group(); beam.position.y = 0;
      for (const [r0, r1, h, k] of [[.12, .2, 7, 1], [.38, .7, 5.5, .45]]) beam.add(new THREE.Mesh(shaftGeo(r0, r1, h, K.c, k), beamMat));
      beam.children.forEach((m) => this.objs.push(m.geometry));
      const mp = new Float32Array(10 * 3), motes = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(mp, 3)), moteMat); motes.frustumCulled = false;
      this.objs.push(ringGeo, fillGeo, motes.geometry);
      g.add(plant, ring, fill, beam, motes); scene.add(g);
      return { g, plant, ring, fill, beam, motes, glowMat, fillMat, beamMat, moteMat, sp, pct: -1 };
    });
  }
  // p: the local hunter (its p.gat / p.gp), clock: the sim clock.
  update(p, clock, dt) {
    this.t += dt;
    this.items.forEach((it, i) => {
      const wait = gatherWait(p, i, clock), ready = wait <= 0, grow = ready ? 1 : Math.max(.15, 1 - wait / GATHER.back) * .55;
      it.plant.scale.setScalar(grow); it.plant.position.y = ready ? Math.sin(this.t * 2 + i) * .05 : 0; it.plant.rotation.y += dt * (ready ? .6 : .1);
      it.beam.visible = ready; it.ring.visible = ready;
      it.motes.visible = ready;
      if (ready) {
        const d = p ? Math.hypot(p.x - it.sp.x, p.z - it.sp.z) : 99, near = Math.min(1, Math.max(0, (d - 4) / 9)); it.beam.visible = near > .02;
        it.glowMat.opacity = .28 + Math.sin(this.t * 3 + i) * .1; it.beamMat.opacity = (.42 + Math.sin(this.t * 2.2 + i) * .12) * near;
        const a = it.motes.geometry.attributes.position.array;
        for (let k = 0; k < 10; k++) { const u = (this.t * .25 + k / 10) % 1, w = k * 2.4 + this.t * .7; a[k * 3] = Math.cos(w) * (.25 + .3 * (k % 3) / 2); a[k * 3 + 1] = .3 + u * 3.2; a[k * 3 + 2] = Math.sin(w) * (.25 + .3 * (k % 3) / 2); }
        it.motes.geometry.attributes.position.needsUpdate = true; it.moteMat.opacity = .85 * near;
      }
      const gp = p?.gp?.i === i ? Math.min(1, p.gp.t / GATHER.need) : 0;
      it.fill.visible = gp > 0;
      if (gp > 0 && Math.abs(gp - it.pct) > .02) { it.pct = gp; it.fill.geometry.dispose(); it.fill.geometry = new THREE.RingGeometry(GATHER.rad * .6, GATHER.rad * .78, 32, 1, Math.PI / 2, -TAU * gp); }
    });
  }
  dispose() { for (const it of this.items) { this.scene.remove(it.g); it.fill.geometry.dispose(); } for (const o of this.objs) o.dispose?.(); }
}
