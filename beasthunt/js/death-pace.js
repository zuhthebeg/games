// Beast Hunt — monster death pacing (view only).
// Authored death clips start with a slow wind-up and take ~2s to reach the floor,
// which reads as a limp flop. Skip the wind-up, reach the floor hit in FALL seconds,
// then let the rest of the clip (the settle) play at its own speed.
export const FALL = .62;

// heightAt(t): body height at clip time t (any unit). Returns {hit, time(t)} where hit is
// the death time (s) the body meets the floor and time maps death time -> clip time.
export function deathPace(heightAt, dur, n = 48) {
  const end = dur * .9, ys = [];
  for (let i = 0; i <= n; i++) ys.push(heightAt(end * i / n));
  const h0 = ys[0], low = Math.min(...ys), drop = h0 - low;
  const clamp = t => Math.min(dur - 1e-5, Math.max(0, t));
  if (!(drop > 1e-6)) return { hit: FALL, time: clamp };
  const at = k => end * ys.findIndex(y => y <= h0 - drop * k) / n;
  const start = Math.max(0, at(.04) - end / n), hitClip = at(.9);
  const fall = Math.max(.05, Math.min(FALL, hitClip - start)), speed = (hitClip - start) / fall;
  return { hit: fall, time: t => clamp(t < fall ? start + t * speed : hitClip + (t - fall)) };
}
