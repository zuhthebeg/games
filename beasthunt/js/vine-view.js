// Thorn snare, drawn (2026-12-26). View only: vines.js places it, the sim springs it. A dark patch
// of low thorny vines with a faint green pulse while it is ready. When it springs, thorned
// tendrils shoot up round the beast's legs for the hold, then the patch lies flat and brown and
// slowly greens up again as it grows back.
import * as THREE from 'three';
import { VINE } from './vines.js?v=20261225bh340';
const TAU = Math.PI * 2, N = 16;
export class VineView {
  constructor(scene, spot, low = false) {
    this.t = 0; this.objs = []; this.spot = spot;
    const leaf = this.leaf = new THREE.MeshStandardMaterial({ color: 0x2f6b2a, emissive: 0x1d5a12, emissiveIntensity: .25, roughness: .85, flatShading: true });
    const thorn = new THREE.MeshStandardMaterial({ color: 0x5b3a22, roughness: .9, flatShading: true });
    this.objs.push(leaf, thorn);
    const g = this.g = new THREE.Group(); g.position.set(spot.x, 0, spot.z); scene.add(g);
    const padGeo = new THREE.CircleGeometry(VINE.r + .2, 18); padGeo.rotateX(-Math.PI / 2); padGeo.translate(0, .03, 0);
    const pad = new THREE.Mesh(padGeo, new THREE.MeshStandardMaterial({ color: 0x1f3a17, roughness: 1, transparent: true, opacity: .8 })); g.add(pad); this.pad = pad; this.objs.push(padGeo, pad.material);
    // Coiled vines lying on the ground, and the tendrils that rise when it springs.
    this.coils = []; this.tendrils = [];
    for (let i = 0; i < N; i++) {
      const a = i / N * TAU + (i % 3) * .21, r = .35 + (i * 7 % 10) / 10 * VINE.r;
      const geo = new THREE.TorusGeometry(.22 + (i % 4) * .05, .045, 4, 8, Math.PI * 1.4); geo.rotateX(-Math.PI / 2 + .25);
      const c = new THREE.Mesh(geo, leaf); c.position.set(Math.sin(a) * r, .06, Math.cos(a) * r); c.rotation.y = a * 2; c.castShadow = !low; g.add(c); this.coils.push(c); this.objs.push(geo);
      const sp = new THREE.ConeGeometry(.05, .22, 4); sp.translate(0, .11, 0); const s = new THREE.Mesh(sp, thorn); s.position.set(Math.sin(a) * r, .05, Math.cos(a) * r); s.rotation.z = (i % 2 ? .4 : -.4); g.add(s); this.objs.push(sp);
    }
    for (let i = 0; i < 9; i++) {
      const geo = new THREE.CylinderGeometry(.03, .1, 1.6, 5); geo.translate(0, .8, 0);
      const m = new THREE.Mesh(geo, leaf); const a = i / 9 * TAU; m.position.set(Math.sin(a) * VINE.r * .7, 0, Math.cos(a) * VINE.r * .7); m.rotation.set(Math.cos(a) * -.35, 0, Math.sin(a) * .35); m.visible = false; g.add(m); this.tendrils.push(m); this.objs.push(geo);
    }
  }
  // vn: the sim's snare state; m: the beast (for where the tendrils close); clock: sim time.
  update(vn, m, clock, dt) {
    this.t += dt; const sp = this.spot, at = vn?.at ?? -1e9, rest = vn?.rest ?? 0;
    const held = clock - at < VINE.hold && clock >= at, wait = Math.max(0, rest - clock);
    const grow = wait > 0 ? Math.max(0, 1 - wait / VINE.back) : 1;
    const ready = wait <= 0;
    this.leaf.color.setHex(ready ? 0x2f6b2a : 0x5a4a2a); this.leaf.emissiveIntensity = ready ? .2 + .15 * Math.sin(this.t * 2.4) : .02;
    for (const c of this.coils) c.scale.set(1, .4 + .6 * grow, 1);
    const k = held ? Math.min(1, (clock - at) / .18) * Math.min(1, (at + VINE.hold - clock) / .3) : 0;
    const cx = m && held ? m.x - sp.x : 0, cz = m && held ? m.z - sp.z : 0;
    this.tendrils.forEach((t, i) => { t.visible = k > .02; if (!t.visible) return; const a = i / 9 * TAU + this.t * .6; t.position.set(cx + Math.sin(a) * .9, 0, cz + Math.cos(a) * .9); t.scale.set(1, k * (1 + .15 * Math.sin(this.t * 9 + i)), 1); t.rotation.set(Math.cos(a) * .45, 0, -Math.sin(a) * .45); });
  }
  dispose() { this.g.parent?.remove(this.g); for (const o of this.objs) o.dispose?.(); }
}
