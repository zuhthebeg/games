// Footfall dust (2026-12-24, motion round #75, view only). A running hunter's feet touched the
// ground without a trace, so even a sprint looked like gliding over a painted floor. Now each
// foot that comes down while the hunter runs kicks up a small puff of dust where it lands, a
// little more in a sprint. The footfall is read from the animated foot bone itself (it drops back
// near its lowest point after lifting clear), so it lands in step with every rig's own run.
import * as THREE from 'three';

export const STEPS = Object.freeze({ lift: .08, plant: .03, rise: .02, n: 2, nFast: 4 });
const free = (p) => !!p && p.state === 'idle' && !p.spin && !p.cur;
// One foot: `rest` follows the lowest height seen (creeping up slowly), the foot arms once it
// lifts `lift` above rest and lands when it drops back within `plant`. Returns true on a landing.
export function footStep(f, y, dt) {
  if (f.rest === undefined) { f.rest = y; f.armed = false; return false; }
  f.rest = Math.min(y, f.rest + STEPS.rise * Math.max(0, dt));
  if (!f.armed) { if (y > f.rest + STEPS.lift) f.armed = true; return false; }
  if (y < f.rest + STEPS.plant) { f.armed = false; return true; }
  return false;
}
const v = new THREE.Vector3();
// Landings of a hunter's feet this frame: world positions, empty unless it runs freely.
export function stepLandings(H, p, dt) {
  const rig = H?.gs || H?.db || H?.bow || H?.ln, B = rig?.bones;
  if (!B?.LeftFoot || !B?.RightFoot || !H.root) return [];
  const s = H.steps ??= { L: {}, R: {} }, run = free(p) && p.moving > .3, out = [];
  const base = H.root.position.y;
  for (const [k, bone] of [['L', B.LeftFoot], ['R', B.RightFoot]]) {
    bone.getWorldPosition(v);
    const hit = footStep(s[k], v.y - base, dt);
    if (hit && run) out.push({ x: v.x, z: v.z });
  }
  return out;
}
