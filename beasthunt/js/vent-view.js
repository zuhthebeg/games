// Arena vents, drawn (2026-12-16). View only: vents.js places them, the sim wakes them.
// A vent is a dark scorched patch with a glowing star of cracks. Ready, it breathes softly so
// hunters can find it; waking, it flares and steams; resting after a burst, it goes cold and
// slowly warms back up.
import * as THREE from 'three';
import { VENT, ventLook, ventRest } from './vents.js?v=20261223bh251';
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
      const core = flat(new THREE.CircleGeometry(.55, 10), glow, .05);
      // A broken lip of rock round the mouth.
      for (let k = 0; k < 6; k++) { const geo = new THREE.DodecahedronGeometry(.28 + (k % 3) * .09, 0), r = new THREE.Mesh(geo, rim); const a = k * TAU / 6 + .3;
        r.position.set(Math.sin(a) * .85, .12, Math.cos(a) * .85); r.scale.set(1, .55, 1); r.castShadow = !low; g.add(r); this.objs.push(geo); }
      const plumeGeo = new THREE.CylinderGeometry(.5, 1.1, 5, 10, 1, true), plume = new THREE.Mesh(plumeGeo, steam); plume.position.y = 2.5; g.add(plume); this.objs.push(plumeGeo);
      scene.add(g);
      return { g, core, glow, rim, steam, plume };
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
      it.steam.opacity = puff; it.plume.visible = puff > .01; it.plume.scale.set(1 + puff, 1 + puff * 1.5, 1 + puff); it.plume.rotation.y += dt * 2;
    });
  }
  dispose() { for (const o of this.objs) o.dispose?.(); }
}
