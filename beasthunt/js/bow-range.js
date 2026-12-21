// Bow damage by range (user 2026-12-21: "궁수 사거리별 데미지 보정넣어줘 · 시작부터 멀리서쏘는데
// 100퍼데미지는 좀 그래"). An arrow hits for full damage up to `full` m from where it left the
// bow, then loses damage evenly to `min` of it at `far` m and stays there beyond. Lance shells
// fly on the same arrow list but are not arrows, so they keep their damage. Pure rules.
export const BOW_RANGE = Object.freeze({ full: 14, far: 30, min: .55, life: .75, muzzle: .8 });
export function bowRangeMul(d) {
  const R = BOW_RANGE; if (!(d > R.full)) return 1;
  if (d >= R.far) return R.min;
  return 1 - (1 - R.min) * (d - R.full) / (R.far - R.full);
}
// Horizontal distance an arrow has flown, from its speed and the life it has used up.
export const arrowFlown = (a) => BOW_RANGE.muzzle + Math.hypot(a.vx || 0, a.vz || 0) * Math.max(0, BOW_RANGE.life - (a.life ?? BOW_RANGE.life));
