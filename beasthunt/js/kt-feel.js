// Katana chain hit feel: the streak follows the blade and each step of the chain lands harder.
// stage is the combo stage the sim reports (1..4, 4 = the finish branch); sw is the move's swing.
// A falling cut ('v') stands its streak up and adds a white edge; stage 4 also drops a ring.
export const KT_FEEL = { size: 2.4, step: .45, fall: .6, roll: -1.32, kesa: -.82, shake: [.08, .07, .06], stop: [.02, .016, .015], fov: [.25, .25] };
export function ktChainFeel(stage, sw) {
  const s = Math.max(1, Math.min(4, stage | 0 || 1)), fall = sw === 'v', F = KT_FEEL;
  return {
    size: +(F.size + F.step * s + (fall ? F.fall : 0)).toFixed(3),
    // The third cut (stage 3) is the diagonal kesa cut (#102): its streak leans across instead of standing up.
    roll: fall ? (s === 3 ? F.kesa : F.roll) : sw === 'h2' ? -.36 : .36,
    edge: fall || s >= 3,
    ring: s >= 4,
    sparks: 7 + 2 * s,
    shake: +(F.shake[0] + F.shake[1] * s + (fall ? F.shake[2] : 0)).toFixed(3),
    stop: +(F.stop[0] + F.stop[1] * s + (fall ? F.stop[2] : 0)).toFixed(3),
    fov: +(F.fov[0] + F.fov[1] * s).toFixed(3),
  };
}
