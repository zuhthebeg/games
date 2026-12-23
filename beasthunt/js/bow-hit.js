// Bow arrow impact feel (round #64, view only). A normal arrow used to land with five loose sparks
// and nothing else, so quick shots hardly read as hits. Now every arrow punches through: sparks jet
// out the far side along the arrow's flight, a tight ring pops at the point and the view kicks for
// a few frames. A weak-spot arrow sprays orange and stops a touch longer; a charged arrow keeps its
// own big ring (game.js) and gets a longer jet on top.
export const BOW_HIT = Object.freeze({ jets: 5, sp: 8, ring: .9, stop: .018, shake: .08, fov: .35, weak: { jets: 8, sp: 10, ring: 1.2, stop: .032, shake: .14, fov: .55 }, charged: { jets: 9, sp: 13 } });
// Flight yaw of the arrow, from the shooter (sx, sz) to the hit (hx, hz); fallback yaw if they overlap.
export function arrowYaw(sx, sz, hx, hz, yaw = 0) {
  const dx = hx - sx, dz = hz - sz;
  return Math.hypot(dx, dz) > .05 ? Math.atan2(dx, dz) : yaw;
}
export function bowHitFeel(weak = false, charged = false) {
  const B = BOW_HIT, w = weak ? B.weak : null;
  return {
    jets: charged ? B.charged.jets : w ? w.jets : B.jets,
    sp: charged ? B.charged.sp : w ? w.sp : B.sp,
    ring: w ? w.ring : B.ring,
    stop: w ? w.stop : B.stop, shake: w ? w.shake : B.shake, fov: w ? w.fov : B.fov,
  };
}
