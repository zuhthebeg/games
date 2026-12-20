// Hunter spirit (2026-12-16): a third bar under stamina. Landing blows fills it, a
// perfect dodge or perfect guard fills a big piece, and once it is full the hunter
// can let it out (F / R, or the flame button on touch) for a short stand:
// no stamina spent, a quarter less damage taken, and heavy blows only stagger
// instead of knocking the hunter down. It never changes damage dealt, so co-op
// hit claims stay exactly as they were; only your own hunter (hunter-owned in
// co-op) carries it. Sim data: player.sp appears on the first gain and player.spT
// (sim clock when the stand ends) only while it runs, so a hunt that never lands a
// blow keeps its old snapshots.
export const SPIRIT = Object.freeze({
  max: 100,
  hit: Object.freeze([2, 4, 9]), // per landed blow: base + per motion value, capped
  just: 20,                       // perfect dodge / perfect guard
  dur: 10,                        // seconds the stand lasts
  cut: .75,                       // damage taken while it runs
  pulse: 15,                      // ticks between aura sparks
});
export const spiritGain = (mv) => Math.min(SPIRIT.hit[2], SPIRIT.hit[0] + SPIRIT.hit[1] * Math.max(0, Number(mv) || 0));
export const spiritOn = (p, clock) => !!p && p.spT > clock;
export const spiritFull = (p) => !!p && p.sp >= SPIRIT.max;
// Stamina cost multiplier: nothing is spent while the stand runs.
export const spiritStamina = (p, clock) => (spiritOn(p, clock) ? 0 : 1);
// Dual-blade flurry (user 2026-12-21): it keeps cutting while stamina lasts, and the
// stand (which spends none) keeps it going; B during it ends it after this round.
export const flurryGoes = (p, clock) => !!p && !p.dlStop && (spiritOn(p, clock) || p.st > 1e-6);
// Adds to the bar; returns true when this gain filled it. No gain while the stand runs.
export function addSpirit(p, n, clock) {
  if (!p || !(n > 0) || spiritOn(p, clock) || p.state === 'dead') return false;
  const was = p.sp || 0; if (was >= SPIRIT.max) return false;
  p.sp = Math.min(SPIRIT.max, Math.round((was + n) * 100) / 100);
  return p.sp >= SPIRIT.max;
}
// Can let it out now: full, not already running, and on its feet (a light stagger is fine).
export const canRelease = (p, clock) => spiritFull(p) && !spiritOn(p, clock) && !['dead', 'down', 'stun', 'drink'].includes(p.state);
