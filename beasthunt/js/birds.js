// Ground birds (2026-12-25, map round #86, view only). The hunting ground had no small life that
// reacts to the hunt. Now three little flocks peck at the grass in every live hunting ground. A
// roar close by, a beast that charges or comes near, or a hunter who runs up to them sends the
// whole flock up at once, away from whatever scared it, and BIRDS.back s later it glides back in
// and lands. So birds bursting into the air also tell you where the beast is. Every hunter sees
// it on their own screen; nothing here touches the sim, and the hunting ground does not grow.
import * as THREE from 'three';
const TAU = Math.PI * 2, D = Math.PI / 180;
export const BIRDS = Object.freeze({
  n: 8, spread: 2, ang: Object.freeze([90, 200, 345]), ring: Object.freeze([24, 21, 24]),
  hunt: 4.5, near: 2.2, beast: 8, far: 12, fast: 4.5, roar: 22,
  fly: 5.5, back: 40, land: 3, speed: 5, climb: 2.2, size: .45,
});
export const BIRD_LOOK = Object.freeze({
  forest: 0x2a2420, swamp: 0x30331f, snow: 0xe8edf2, volcano: 0x1c1a1a, crystal: 0x6a5aa0,
  cliff: 0x4a3426, dune: 0xb08a58, shore: 0xf0f0ea, abyss: 0x7fd8e8,
});
function qhash(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
const cache = new Map();
// Flocks sit between the other ground things: the pods are at +30/150/270 (19 m), the pillars at
// 0/120/240 (26 m), the hive at 285 (30 m). One is near the hunter's way in from (0,-30), so the
// first run toward the beast usually sends birds up.
export function birdSpots(q) {
  const id = q?.id ?? '';
  if (!id || id === 'practice' || !Number.isFinite(q?.arena)) return [];
  if (!cache.has(id)) {
    const off = (qhash(id + 'b') % 1000) / 1000 * .3 - .15;
    cache.set(id, Object.freeze(BIRDS.ang.map((g, i) => { const a = off + g * D, r = BIRDS.ring[i];
      return Object.freeze({ x: +(Math.sin(a) * r).toFixed(3), z: +(Math.cos(a) * r).toFixed(3) }); })));
  }
  return cache.get(id);
}
// What scares flock f right now? Returns the spot it flies away from, or null.
// m: the beast {x,z,state,spd}; hunters: [{x,z,moving}].
export function scareFrom(f, m, hunters) {
  if (m && !m.dead && !m.hidden) {
    const d = Math.hypot(m.x - f.x, m.z - f.z);
    if (m.state === 'roar' && d < BIRDS.roar) return { x: m.x, z: m.z };
    if (d < BIRDS.far && (m.spd || 0) > BIRDS.fast) return { x: m.x, z: m.z };
    if (d < BIRDS.beast && ((m.spd || 0) > .5 || m.state === 'atk')) return { x: m.x, z: m.z };
  }
  for (const h of hunters || []) {
    const d = Math.hypot(h.x - f.x, h.z - f.z);
    if (d < BIRDS.near || (h.moving && d < BIRDS.hunt)) return { x: h.x, z: h.z };
  }
  return null;
}
// sit -> (scared) fly -> gone -> land -> sit. Only a sitting flock can be scared.
export function flockStep(s, src, f, dt) {
  if (s.phase === 'sit') { if (src) { s.phase = 'fly'; s.t = 0; s.a = Math.atan2(f.x - src.x, f.z - src.z); } else s.t += dt; return s; }
  s.t += dt;
  if (s.phase === 'fly' && s.t >= BIRDS.fly) { s.phase = 'gone'; }
  else if (s.phase === 'gone' && s.t >= BIRDS.back) { s.phase = 'land'; s.t = 0; s.a += Math.PI * .6; }
  else if (s.phase === 'land' && s.t >= BIRDS.land) { s.phase = 'sit'; s.t = 0; }
  return s;
}
const jit = (i, k) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
// Where bird i of a flock homed at (hx,hz) is. Returns {x,y,z,yaw,flap} or null when it is gone.
export function birdPose(s, i, hx, hz, clock = 0) {
  const g = i * 2.39996, r = BIRDS.spread * Math.sqrt((i + .5) / BIRDS.n), x0 = hx + Math.sin(g) * r, z0 = hz + Math.cos(g) * r;
  if (s.phase === 'gone') return null;
  if (s.phase === 'sit') {
    const hop = Math.max(0, Math.sin(clock * (2.2 + jit(i, 1)) + i * 1.7)), peck = Math.max(0, Math.sin(clock * (5 + 2 * jit(i, 2)) + i));
    return { x: x0, y: hop > .96 ? (hop - .96) * 2.5 : 0, z: z0, yaw: g + Math.sin(clock * .4 + i) * .8, pitch: peck > .7 ? (peck - .7) * 2 : 0, flap: 0 };
  }
  const a = s.a + (jit(i, 3) - .5) * .7;
  if (s.phase === 'fly') {
    const t = Math.max(0, s.t - jit(i, 4) * .18), rr = BIRDS.speed * t * (.85 + .3 * jit(i, 5));
    return { x: x0 + Math.sin(a) * rr, y: .15 + BIRDS.climb * t * (1 + .3 * jit(i, 6)) + .5 * t * t, z: z0 + Math.cos(a) * rr, yaw: a, pitch: -.35, flap: 1 };
  }
  const k = 1 - Math.min(1, s.t / BIRDS.land), rr = 11 * k;
  return { x: x0 - Math.sin(a) * rr, y: 7 * k * k, z: z0 - Math.cos(a) * rr, yaw: a, pitch: .15 * k, flap: k > .15 ? .5 : 0 };
}
export class BirdFlocks {
  constructor(scene, biome, spots, low = false) {
    this.scene = scene; this.spots = spots || []; this.g = new THREE.Group(); scene.add(this.g);
    const col = BIRD_LOOK[biome] ?? BIRD_LOOK.forest, s = BIRDS.size;
    this.mat = new THREE.MeshLambertMaterial({ color: col, side: THREE.DoubleSide, emissive: biome === 'abyss' ? col : 0, emissiveIntensity: biome === 'abyss' ? .5 : 0 });
    this.body = new THREE.ConeGeometry(s * .32, s * 1.25, 5); this.body.rotateX(Math.PI / 2);
    const w = new THREE.BufferGeometry(); w.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, s * .28, 0, 0, -s * .3, s * 1.2, 0, -s * .1], 3)); w.computeVertexNormals(); this.wing = w;
    this.state = this.spots.map(() => ({ phase: 'sit', t: 0, a: 0 })); this.birds = [];
    this.spots.forEach((f, k) => { for (let i = 0; i < BIRDS.n; i++) {
      const b = new THREE.Group(), body = new THREE.Mesh(this.body, this.mat), L = new THREE.Mesh(this.wing, this.mat), R = new THREE.Mesh(this.wing, this.mat);
      R.scale.x = -1; L.position.set(s * .1, s * .08, 0); R.position.set(-s * .1, s * .08, 0); body.castShadow = !low;
      b.add(body, L, R); this.g.add(b); this.birds.push({ k, i, b, L, R }); } });
    this.scares = 0;
  }
  // m: the beast (with spd in m/s); hunters: [{x,z,moving}].
  update(m, hunters, clock, dt) {
    this.spots.forEach((f, k) => { const s = this.state[k], was = s.phase; flockStep(s, s.phase === 'sit' ? scareFrom(f, m, hunters) : null, f, dt); if (was === 'sit' && s.phase === 'fly') this.scares++; });
    for (const o of this.birds) {
      const f = this.spots[o.k], p = birdPose(this.state[o.k], o.i, f.x, f.z, clock + o.k * 3.1);
      if (!p) { o.b.visible = false; continue; }
      o.b.visible = true; o.b.position.set(p.x, p.y + BIRDS.size * .2, p.z); o.b.rotation.set(p.pitch, p.yaw, 0, 'YXZ');
      const fold = p.flap ? 1 : .4; o.L.scale.x = fold; o.R.scale.x = -fold;
      const w = p.flap ? Math.sin(clock * (20 + o.i) + o.i) * .9 * p.flap : .05;
      o.L.rotation.z = -w - (p.flap ? .1 : -.25); o.R.rotation.z = w + (p.flap ? .1 : -.25);
    }
  }
  dispose() { this.scene.remove(this.g); this.mat.dispose(); this.body.dispose(); this.wing.dispose(); }
}
