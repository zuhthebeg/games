// Arena vents, drawn (2026-12-16). View only: vents.js places them, the sim wakes them.
// A vent is a dark scorched patch with a glowing star of cracks. Ready, it breathes softly so
// hunters can find it; waking, it flares and steams; resting after a burst, it goes cold and
// slowly warms back up.
import * as THREE from 'three';
import { VENT, ventLook, ventRest } from './vents.js?v=20261229bh385';
const TAU = Math.PI * 2;
export class VentView {
  constructor(scene, biome, spots, low = false) {
    const L = ventLook(biome);
    this.scene = scene; this.t = 0; this.objs = [];
    this.items = spots.map((sp, i) => {
      const g = new THREE.Group(); g.position.set(sp.x, 0, sp.z); g.rotation.y = i * 2.4 + .7;
      const scorch = new THREE.MeshBasicMaterial({ color: 0x15110e, transparent: true, opacity: .55, depthWrite: false });
      const glow = new THREE.MeshBasicMaterial({ color: L.c, transparent: true, opacity: .6, depthWrite: false, blending: THREE.AdditiveBlending });
      const rim = new THREE.MeshStandardMaterial({ color: L.sc, emissive: L.se, emissiveIntensity: .4, roughness: .8, flatShading: true });
      const steam = new THREE.MeshBasicMaterial({ color: L.c, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
      this.objs.push(scorch, glow, rim, steam);
      const flat = (geo, mat, y) => { geo.rotateX(-Math.PI / 2); const m = new THREE.Mesh(geo, mat); m.position.y = y; m.renderOrder = 1; g.add(m); this.objs.push(geo); return m; };
      flat(new THREE.CircleGeometry(VENT.r * .8, 18), scorch, .03);
      // Star of cracks: thin glowing slivers from the centre, two of them forked.
      for (let k = 0; k < 7; k++) {
        const a = k * TAU / 7 + (k % 2) * .2, len = 1.4 + (k * 37 % 10) / 10 * 1.2;
        const c = flat(new THREE.PlaneGeometry(.16, len), glow, .045); c.rotation.y = a; c.position.set(Math.sin(a) * len * .5, .045, Math.cos(a) * len * .5);
        if (k % 3 === 0) { const b = a + .5, l2 = len * .5, f = flat(new THREE.PlaneGeometry(.11, l2), glow, .046);
          f.rotation.y = b; f.position.set(Math.sin(a) * len * .7 + Math.sin(b) * l2 * .5, .046, Math.cos(a) * len * .7 + Math.cos(b) * l2 * .5); }
      }
      // Mound and mouth (#127, 2026-12-28): the vent used to be bright glowing pebbles round a flat
      // star, which read as a pile of orange flakes. Now a low cone of dark scorched rock with a crater
      // mouth whose inner wall glows, a few dark stones on its lip and a faint wisp always rising,
      // so it reads as a hole that steams or spits fire. Footprint, timing and warnings unchanged.
      const rock = new THREE.MeshStandardMaterial({ color: new THREE.Color(0x231d19).lerp(new THREE.Color(L.sc), .14), roughness: .95, flatShading: true });
      const wisp = new THREE.MeshBasicMaterial({ color: biome === 'volcano' ? 0xd8ccc0 : L.c, transparent: true, opacity: .07, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
      this.objs.push(rock, wisp);
      const lathe = (pts, mat) => { const geo = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 11), pp = geo.attributes.position;
        for (let v = 0; v < pp.count; v++) { const x = pp.getX(v), z = pp.getZ(v), a = Math.atan2(z, x), f = 1 + .09 * Math.sin(a * 3 + i * 1.7) + .05 * Math.sin(a * 7 + i);
          pp.setX(v, x * f); pp.setZ(v, z * f); }
        geo.computeVertexNormals(); const m = new THREE.Mesh(geo, mat); m.castShadow = !low; m.receiveShadow = true; g.add(m); this.objs.push(geo); return m; };
      lathe([[1.55, 0], [1.25, .2], [.95, .4], [.74, .52]], rock);
      lathe([[.84, .5], [.74, .55], [.6, .5], [.46, .32]], rim);
      const core = new THREE.Mesh(new THREE.CircleGeometry(.5, 10), glow); core.geometry.rotateX(-Math.PI / 2); core.position.y = .34; g.add(core); this.objs.push(core.geometry);
      for (let k = 0; k < 5; k++) { const geo = new THREE.DodecahedronGeometry(.18 + (k % 3) * .07, 0), r = new THREE.Mesh(geo, rock); const a = k * TAU / 5 + .3;
        r.position.set(Math.sin(a) * (.82 + (k % 2) * .5), .5 - (k % 2) * .3, Math.cos(a) * (.82 + (k % 2) * .5)); r.scale.set(1, .6, 1); r.castShadow = !low; g.add(r); this.objs.push(geo); }
      const wispGeo = new THREE.CylinderGeometry(.18, .5, 2.6, 8, 1, true), wispM = new THREE.Mesh(wispGeo, wisp); wispM.position.y = 1.8; g.add(wispM); this.objs.push(wispGeo);
      const plumeGeo = new THREE.CylinderGeometry(.5, 1.1, 5, 10, 1, true), plume = new THREE.Mesh(plumeGeo, steam); plume.position.y = 3.1; g.add(plume); this.objs.push(plumeGeo);
      scene.add(g);
      return { g, core, glow, rim, steam, plume, wisp, wispM };
    });
  }
  // rest: the sim's m.vr (clock times), zones: m.zones (a waking vent is a zone of kind 'vent').
  update(rest, zones, clock, dt) {
    this.t += dt; const t = this.t;
    this.items.forEach((it, i) => {
      const z = zones?.find((q) => q.k === 'vent' && q.vi === i), wait = ventRest(rest, i, clock);
      let heat, puff = 0;
      if (z && z.t < z.d) { const k = z.t / z.d; heat = .7 + .3 * Math.abs(Math.sin(t * (8 + 16 * k))); puff = .12 + .25 * k; }
      else if (z) { heat = 1; puff = Math.max(0, .45 * (1 - (z.t - z.d) / VENT.life)); }
      else if (wait > 0) heat = .08 + .3 * Math.max(0, 1 - wait / VENT.cd);
      else heat = .5 + .2 * Math.sin(t * 2.2 + i * 2);
      it.glow.opacity = .15 + .75 * heat; it.rim.emissiveIntensity = .1 + 1.1 * heat; it.core.scale.setScalar(.7 + .5 * heat);
      it.wisp.opacity = (.05 + .14 * heat) * (1 - Math.min(1, puff * 3)); it.wispM.rotation.y -= dt * .7; it.wispM.scale.set(1 + .08 * Math.sin(t * 1.3 + i), 1, 1 + .08 * Math.cos(t * 1.1 + i));
      it.steam.opacity = puff; it.plume.visible = puff > .01; it.plume.scale.set(1 + puff, 1 + puff * 1.5, 1 + puff); it.plume.rotation.y += dt * 2;
    });
  }
  dispose() { for (const o of this.objs) o.dispose?.(); }
}
