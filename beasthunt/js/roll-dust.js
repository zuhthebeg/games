// Roll dust (2026-12-25, feel round #85, view only). A dodge roll slid along the ground without
// touching it: only the long sprint dive kicked up dust. Now every roll does, at three beats of
// its 0.62 s: the push-off (a puff thrown back behind the feet), the shoulder hitting the ground
// mid-roll, and the landing as the hunter comes up (the biggest, a low skid spray). Every hunter
// on screen rolls dusty; reduced motion keeps one small puff per beat.
export const ROLL_DUST = Object.freeze({
  beats: Object.freeze([
    { t: .02, n: 5, sp: 2.2, back: .35 },
    { t: .22, n: 3, sp: 1.3, back: 0 },
    { t: .46, n: 7, sp: 2.0, back: -.25 },
  ]),
  life: .42,
});
// Beats crossed going from prevT to t within one roll (prevT < 0 at the roll's start).
export function rollBeats(prevT, t) {
  if (!(t >= 0)) return [];
  return ROLL_DUST.beats.filter((b) => prevT < b.t && t >= b.t);
}
// Where a beat's puff goes: `back` metres behind the hunter along its roll direction.
export const beatSpot = (p, b) => ({ x: p.x - Math.sin(p.yaw || 0) * b.back, z: p.z - Math.cos(p.yaw || 0) * b.back });
