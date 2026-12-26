// Turn into the swing (round #100), view only. An attack aimed somewhere else than the hunter
// faced (the lock-on turning it to the beast, or the stick pointing back) set the sim's yaw at
// once, and the local hunter's body popped round in a single frame before the swing began. Now the
// drawn body turns from where it faced into the swing over a few frames of the wind-up, always
// done well before the blade lands (at most 60% of the way to the hit). Great sword and lance
// motion belong to their own thread and are left alone, as are moves that turn the body
// themselves (spins, the dual-blade counter dash, the bow's rolls).
export const ATK_TURN = Object.freeze({ min: .35, dur: .09, maxFrac: .6, weapons: Object.freeze(['db', 'kt', 'hm', 'bow']) });
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const own = (p) => p.counter || p.cur?.roll || p.cur?.dance || p.cur?.sw === 'spin' || p.cur?.sw === 'bat';
// s: per-hunter state; yaw: the yaw the body would be drawn at this frame. Returns the yaw to draw.
export function turnStep(s, p, yaw, dt, reduced = false) {
  const atk = p?.state === 'atk' && !!p.cur, ok = atk && !reduced && ATK_TURN.weapons.includes(p.weapon) && !own(p);
  const key = atk ? (p.attackTick ?? '') + ':' + (p.combo ?? '') + ':' + (p.cur.sw || '') : '';
  let out = yaw;
  if (ok) {
    if ((key !== s.key || (p.t || 0) < (s.t ?? 0) - 1e-6) && s.last !== undefined) {
      const d = wrap(s.last - yaw);
      s.off = Math.abs(d) > ATK_TURN.min ? d : 0; s.age = 0;
      s.T = Math.max(.03, Math.min(ATK_TURN.dur, (p.cur.h0 || .2) * ATK_TURN.maxFrac));
    }
    if (s.off) {
      s.age += Math.max(0, dt || 0); const k = Math.min(1, s.age / s.T), e = k * k * (3 - 2 * k);
      out = yaw + s.off * (1 - e); if (k >= 1) s.off = 0;
    }
  } else s.off = 0;
  s.key = key; s.t = p?.t || 0; s.last = out;
  return out;
}
