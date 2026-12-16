// Pet companions on screen (2026-12-15): a small copy of the beaten monster, a colored
// ring under it, and the heal pet's field. Reads plain rows (the solo sim's pets, or the
// world stream's decoded rows), never the sim itself.
import * as THREE from 'three';
import { buildMonsterActor } from './monster-actor.js?v=20261216bh74';
import { PETS, PET } from './pets.js?v=20261216bh74';

// Pet move -> monster clip and its length.
const CLIP = { bite: ['swipe', PET.atk.dur], combo: ['spin', PET.atk.combo.dur], burst: ['cast', 1.1], zap: ['swipe', PET.ctl.dur], skill: ['chain', PET.ctl.skill.dur], heal: ['nova', PET.heal.dur] };
export function petPose(row) {
  if (row.st === 'down') return { state: 'topple', t: row.t, dur: PET.down, moving: 0 };
  if (row.st === 'atk' || row.st === 'cast') { const [ak, a] = CLIP[row.mv] || ['swipe', .6]; return { state: 'atk', t: row.t, ak, atk: { w: 0, a, r: 0 }, moving: 0 }; }
  return { state: 'chase', t: row.t, moving: row.st === 'move' ? 1 : 0 };
}

export class PetView {
  constructor(scene) { this.scene = scene; this.pets = new Map(); this.fields = []; }
  update(rows, dt, smooth = false) {
    const seen = new Set();
    for (const row of rows || []) {
      if (row.x == null || !PETS[row.k]) continue;
      seen.add(row.id);
      let v = this.pets.get(row.id);
      if (!v || v.k !== row.k) { if (v) this.drop(row.id); v = this.make(row); }
      const k = smooth && dt > 0 ? 1 - Math.exp(-14 * dt) : 1;
      v.x += (row.x - v.x) * k; v.z += (row.z - v.z) * k;
      const dy = Math.atan2(Math.sin(row.yaw - v.yaw), Math.cos(row.yaw - v.yaw)); v.yaw += dy * k;
      v.actor.root.position.set(v.x, 0, v.z); v.actor.root.rotation.y = v.yaw;
      v.actor.motion?.sync(petPose(row), dt);
      v.ring.position.set(v.x, .05, v.z); v.ring.material.opacity = row.st === 'down' ? .15 : .55;
    }
    for (const id of [...this.pets.keys()]) if (!seen.has(id)) this.drop(id);
    for (const f of this.fields) {
      f.t += dt; const a = f.t / f.time;
      f.mesh.material.opacity = a < 1 ? .38 * Math.min(1, f.t * 4) * (1 - a * a) : 0;
      f.mesh.rotation.z += dt * .9; f.mesh.scale.setScalar(1 + .04 * Math.sin(f.t * 6));
    }
    this.fields = this.fields.filter((f) => { if (f.t < f.time) return true; this.scene.remove(f.mesh); f.mesh.geometry.dispose(); f.mesh.material.dispose(); return false; });
  }
  make(row) {
    const def = PETS[row.k], actor = buildMonsterActor(def.mon, def.h);
    const ring = new THREE.Mesh(new THREE.RingGeometry(.55, .72, 28), new THREE.MeshBasicMaterial({ color: def.col, transparent: true, opacity: .55, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2; this.scene.add(actor.root, ring);
    const v = { k: row.k, actor, ring, x: row.x, z: row.z, yaw: row.yaw || 0 };
    this.pets.set(row.id, v); return v;
  }
  drop(id) { const v = this.pets.get(id); if (!v) return; this.scene.remove(v.actor.root, v.ring); v.actor.dispose(); v.ring.geometry.dispose(); v.ring.material.dispose(); this.pets.delete(id); }
  // The heal pet's field: a soft gold disc where the hunter stood.
  field(e) {
    const mesh = new THREE.Mesh(new THREE.RingGeometry(e.r * .15, e.r, 40, 1), new THREE.MeshBasicMaterial({ color: PETS.lantern.col, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
    mesh.rotation.x = -Math.PI / 2; mesh.position.set(e.x, .06, e.z); this.scene.add(mesh);
    this.fields.push({ mesh, t: 0, time: e.time });
  }
  dispose() { for (const id of [...this.pets.keys()]) this.drop(id); for (const f of this.fields) { this.scene.remove(f.mesh); f.mesh.geometry.dispose(); f.mesh.material.dispose(); } this.fields = []; }
}
