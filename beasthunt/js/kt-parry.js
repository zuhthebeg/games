// Katana parry clash (round #60, view only). A katana parry used to play the same ring at the
// hunter's feet as a perfect dodge, so the block read as a dodge. Now it reads as steel on steel:
// the clash happens in front of the hunter, between the blade and the incoming blow, with two
// crossing streaks (the blade's and the blow's), sparks spraying out to both sides and a
// harder stop and shake than a dodge. Pure layout here; game.js draws it.
export const PARRY = Object.freeze({ reach: 1.05, y: 1.35, len: [3.2, 2.4], roll: .72, stop: .1, shake: .38, fov: 2.6, jet: 5, spray: .9 });
// px, pz: the hunter; sx, sz: where the blow came from (falls back to the hunter's facing yaw).
export function parryClash(px, pz, sx, sz, yaw = 0) {
  const dx = (sx ?? NaN) - px, dz = (sz ?? NaN) - pz, ok = Number.isFinite(dx) && Number.isFinite(dz) && Math.hypot(dx, dz) > .05;
  const toward = ok ? Math.atan2(dx, dz) : yaw;
  const P = PARRY;
  return {
    x: px + Math.sin(toward) * P.reach, y: P.y, z: pz + Math.cos(toward) * P.reach, toward,
    streaks: [{ white: true, len: P.len[0], roll: P.roll }, { white: false, len: P.len[1], roll: -P.roll }],
    // Sparks fly out sideways off the meeting edges, a little back toward the hunter.
    jets: [toward + Math.PI / 2 + P.spray * .3, toward - Math.PI / 2 - P.spray * .3],
    stop: P.stop, shake: P.shake, fov: P.fov,
  };
}
