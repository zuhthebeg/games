// Recoverable health (2026-12-17): part of every blow the hunter takes stays on the
// health bar as a red strip. Keep out of harm's way for a moment and the red flows back
// into health on its own; take another hit and the wait starts over. Guarding turns most
// of the chip into red. Lingering chip (venom, burns) leaves none. It never touches damage
// dealt, so co-op hit claims stay as they were; only your own hunter carries it.
// Sim data: player.rh (red health) and player.rhT (sim clock when it starts flowing back)
// appear on the first blow and go away once the red is used up, so a hunt that never
// takes a blow keeps its old snapshots.
export const RECOVER = Object.freeze({
  hit: .4,     // share of a blow that turns red
  guard: .8,   // share of guard chip that turns red
  wait: 2.5,   // seconds without a blow before it flows back
  rate: .04,   // share of max health regained per second
});
const clear = (p) => { delete p.rh; delete p.rhT; };
// Called right after a blow lowered p.hp by dmg.
export function addRed(p, dmg, part, clock, wait = RECOVER.wait) {
  if (!p || !(dmg > 0) || !(p.hp > 0) || p.state === 'dead') return;
  const r = Math.min(p.maxHp - p.hp, (p.rh || 0) + dmg * part);
  if (r > 1e-6) { p.rh = Math.round(r * 100) / 100; p.rhT = clock + wait; }
}
// One sim step: the red never reaches past full health and flows back after the wait.
export function tickRed(p, dt, clock, k = 1) {
  if (!(p?.rh > 0)) return;
  if (p.state === 'dead' || !(p.hp > 0)) return clear(p);
  p.rh = Math.min(p.rh, p.maxHp - p.hp);
  if (p.rh <= 1e-6) return clear(p);
  if (clock < p.rhT) return;
  const h = Math.min(p.rh, RECOVER.rate * k * p.maxHp * dt);
  p.hp = Math.min(p.maxHp, p.hp + h); p.rh -= h;
  if (p.rh <= 1e-6) clear(p);
}
// What the health bar shows: health plus the red, as a share of max health.
export const redTop = (p) => Math.min(1, ((p?.hp || 0) + (p?.rh || 0)) / (p?.maxHp || 1));
