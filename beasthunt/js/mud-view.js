// Mud pools, drawn (2026-12-18). View only: mud.js places them, the sim slows and sticks.
// A pool is a dark, slightly glossy patch with a ragged edge and a few clods round its rim.
// Bubbles rise and pop now and then; a slow sheen drifts over a pool that can catch the beast,
// and a pool that just caught it churns and dulls until it has settled again.
import * as THREE from 'three';
import { MUD, mudLook, mudRest } from './mud.js?v=20261230bh394';
const TAU = Math.PI * 2;
export class MudView {
  constructor(scene, biome, spots, low = false) {
    const L = mudLook(biome);
    this.scene = scene; this.t = 0; this.objs = [];
    this.items = spots.map((sp, i) => {
      const g = new THREE.Group(); g.position.set(sp.x, 0, sp.z); g.rotation.y = i * 1.9 + .4;
      const mud = new THREE.MeshStandardMaterial({ color: new THREE.Color(L.c).multiplyScalar(.72), roughness: .12, metalness: .12, transparent: true, opacity: .95, depthWrite: false });
      const wet = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .3, depthWrite: false });
      const sheen = new THREE.MeshBasicMaterial({ color: L.s, transparent: true, opacity: .2, depthWrite: false, blending: THREE.AdditiveBlending });
      const clod = new THREE.MeshStandardMaterial({ color: L.c, roughness: .9, flatShading: true });
      const bub = new THREE.MeshStandardMaterial({ color: L.s, roughness: .2, transparent: true, opacity: .75 });
      this.objs.push(mud, wet, sheen, clod, bub);
      // Ragged edge: a disc whose rim wobbles in and out.
      const rag = (r, n, amp, seed) => { const geo = new THREE.CircleGeometry(r, n), pos = geo.attributes.position;
        for (let k = 1; k < pos.count; k++) { const a = Math.atan2(pos.getY(k), pos.getX(k)), f = 1 + amp * (Math.sin(a * 3 + seed) * .6 + Math.sin(a * 7 + seed * 2.3) * .4);
          pos.setXY(k, pos.getX(k) * f, pos.getY(k) * f); }
        geo.rotateX(-Math.PI / 2); this.objs.push(geo); return geo; };
      const flat = (geo, mat, y) => { const m = new THREE.Mesh(geo, mat); m.position.y = y; m.renderOrder = 1; g.add(m); return m; };
      flat(rag(MUD.r * 1.12, 36, .08, i * 3.1), wet, .025);
      const pool = flat(rag(MUD.r, 36, .07, i * 3.1 + 1), mud, .035); pool.receiveShadow = true;
      const shine = flat(rag(MUD.r * .55, 20, .15, i * 5.7), sheen, .04);
      // Raised lip of drier mud (#128, 2026-12-28): the pool was a flat brown disc on the grass. A low
      // berm now rings it, its inner foot on the pool's edge (the edge the sim uses, MUD.r), so the
      // wet, glossy middle sits in a shallow bowl that reads as a puddle from hunting distance.
      const dry = new THREE.MeshStandardMaterial({ color: new THREE.Color(L.c).lerp(new THREE.Color(0xffffff), .12), roughness: .95, flatShading: true });
      this.objs.push(dry);
      { const R = MUD.r, prof = [[R * .97, .02], [R * 1.03, .12], [R * 1.1, .15], [R * 1.22, .06], [R * 1.34, -.02]].map(([r, y]) => new THREE.Vector2(r, y));
        const geo = new THREE.LatheGeometry(prof, 40), bp = geo.attributes.position, seed = i * 3.1 + 1;
        for (let v = 0; v < bp.count; v++) { const x = bp.getX(v), z = bp.getZ(v), a = Math.atan2(-z, x), f = 1 + .07 * (Math.sin(a * 3 + seed) * .6 + Math.sin(a * 7 + seed * 2.3) * .4);
          bp.setX(v, x * f); bp.setZ(v, z * f); bp.setY(v, bp.getY(v) * (.75 + .5 * Math.abs(Math.sin(a * 5 + seed)))); }
        geo.computeVertexNormals(); const berm = new THREE.Mesh(geo, dry); berm.receiveShadow = true; berm.castShadow = !low; g.add(berm); this.objs.push(geo); }
      for (let k = 0; k < 9; k++) { const geo = new THREE.DodecahedronGeometry(.22 + (k % 3) * .1, 0), c = new THREE.Mesh(geo, clod), a = k * TAU / 9 + (k % 2) * .25;
        c.position.set(Math.sin(a) * MUD.r * (1.06 + (k % 3) * .06), .13, Math.cos(a) * MUD.r * (1.06 + (k % 3) * .06)); c.scale.set(1, .45, 1); c.castShadow = !low; g.add(c); this.objs.push(geo); }
      const bubbles = [];
      for (let k = 0; k < 4; k++) { const geo = new THREE.SphereGeometry(.16, 8, 6), b = new THREE.Mesh(geo, bub); b.visible = false; g.add(b); this.objs.push(geo);
        bubbles.push({ b, t: k * .9 + i * .4, x: 0, z: 0 }); }
      scene.add(g);
      return { g, shine, sheen, bubbles, churn: 0 };
    });
  }
  // rest: the sim's ms (clock times a pool settles again; solo only), stuck: index of a pool
  // that just caught the beast (from the sim's mudStuck event) or -1.
  update(rest, clock, dt, stuck = -1) {
    this.t += dt; const t = this.t;
    this.items.forEach((it, i) => {
      if (i === stuck) it.churn = 1;
      it.churn = Math.max(0, it.churn - dt * .5);
      const wait = mudRest(rest, i, clock), ready = wait <= 0;
      it.sheen.opacity = (ready ? .16 + .1 * Math.sin(t * 1.3 + i) : .05 + .1 * (1 - wait / MUD.cd)) + .25 * it.churn;
      it.shine.position.x = Math.sin(t * .4 + i) * .9; it.shine.position.z = Math.cos(t * .33 + i * 2) * .9; it.shine.rotation.y = t * .15;
      const rate = 1 + 3 * it.churn;
      for (const q of it.bubbles) {
        q.t -= dt * rate;
        if (q.t <= 0) { q.t = 1.4 + ((i * 7 + q.x * 13) % 1 + 1) % 1 * 2.2; const a = (t * 2.7 + i * 1.3 + q.t) % TAU, r = MUD.r * .75 * Math.abs(Math.sin(t * 1.9 + q.t));
          q.x = Math.sin(a) * r; q.z = Math.cos(a) * r; q.life = 0; }
        q.life = (q.life ?? 0) + dt * rate; const k = q.life / .7;
        q.b.visible = k < 1; if (k < 1) { q.b.position.set(q.x, .04, q.z); q.b.scale.setScalar(.3 + k * (.7 + .6 * it.churn)); q.b.scale.y *= .6; }
      }
    });
  }
  dispose() { for (const it of this.items) this.scene.remove(it.g); for (const o of this.objs) o.dispose?.(); this.items = []; this.objs = []; }
}
