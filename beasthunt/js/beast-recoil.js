// Beast recoil (2026-12-23, hit-feel round #67, view only). A blow drew sparks, rings and a camera
// stop, but the beast itself stood still as a post until its flinch animation fired: a hammer and
// a dual-blade tap moved it the same, which was not at all. Now every hit of the local hunter
// shoves the beast's whole body away from the hunter on a short spring, with a lean of the back
// away from the blow and a small dip, then lets it settle. Heavy weapons and big blows shove more,
// big beasts less; arrows barely nudge. The sim's position is untouched: only the drawn root moves.
export const RECOIL = Object.freeze({
  speed: 3.0,          // m/s of shove per unit of weight
  w: 16, z: .45,       // spring: angular frequency and damping ratio
  max: .32,            // metres the body may be pushed
  lean: .45,           // radians of lean per metre of push
  dip: .25,            // metres of dip per metre of push
  weapon: { db: .55, kt: .8, bow: .35, hm: 1.25, ln: .9, gs: 1.3 },
});
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
// How hard one hit shoves, before the beast's size.
export function recoilWeight(weapon, mv = 1, { finisher = false, weak = false } = {}) {
  const w = RECOIL.weapon[weapon] ?? .7;
  return w * clamp(mv || 1, .6, 2.2) * (finisher ? 1.5 : 1) * (weak ? 1.2 : 1);
}
export function newRecoil() { return { x: 0, z: 0, vx: 0, vz: 0 }; }
// Kick along the line from the hunter (hx,hz) to the hit point (x,z).
export function recoilKick(r, hx, hz, x, z, weight, scale = 1) {
  let dx = x - hx, dz = z - hz; const l = Math.hypot(dx, dz);
  if (l < 1e-4) return r; dx /= l; dz /= l;
  const v = RECOIL.speed * weight / Math.sqrt(Math.max(.5, scale || 1));
  r.vx += dx * v; r.vz += dz * v; return r;
}
// Damped spring back to rest; returns the push length.
export function recoilStep(r, dt) {
  if (!(dt > 0)) return Math.hypot(r.x, r.z);
  const k = RECOIL.w * RECOIL.w, c = 2 * RECOIL.z * RECOIL.w;
  for (let left = Math.min(dt, .1); left > 1e-6;) {
    const h = Math.min(left, 1 / 120); left -= h;
    r.vx += (-k * r.x - c * r.vx) * h; r.vz += (-k * r.z - c * r.vz) * h;
    r.x += r.vx * h; r.z += r.vz * h;
  }
  const l = Math.hypot(r.x, r.z);
  if (l > RECOIL.max) { const f = RECOIL.max / l; r.x *= f; r.z *= f; }
  if (l < 1e-4 && Math.hypot(r.vx, r.vz) < 1e-3) { r.x = r.z = r.vx = r.vz = 0; }
  return Math.min(l, RECOIL.max);
}
// Pose for the drawn root: offset, dip and lean (pitch about local X, roll about local Z) for a beast facing yaw.
export function recoilPose(r, yaw) {
  const l = Math.hypot(r.x, r.z), s = Math.sin(yaw), c = Math.cos(yaw);
  const fwd = r.x * s + r.z * c, side = r.x * c - r.z * s;
  return { x: r.x, z: r.z, y: -l * RECOIL.dip, pitch: fwd * RECOIL.lean, roll: -side * RECOIL.lean };
}
