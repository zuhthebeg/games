// Field goals (2026-12-24, content round #74). A solo hunt was one long fight with nothing to aim
// for between the opening and the kill. Now, from `first` s into the hunt and then `gap` s after
// each one ends, a short goal pops up under the beast's health bar with a countdown: land a run of
// hits, strike weak spots, go a while untouched while still fighting, or break a part. Each goal
// met pays a little Luma on a won hunt (shown on the result card). Goals never ask for more time:
// they ride on the fight that is already happening. Pure rules: the caller feeds events and time.
export const FIELD = Object.freeze({
  first: 40, gap: 65,
  kinds: {
    hits: { t: 20, need: { db: 9, kt: 8, bow: 8, ln: 7, hm: 5, gs: 4 } },
    weak: { t: 25, need: 4 },
    clean: { t: 20, need: 3 },          // hits needed while untouched
    brk: { t: 35, need: 1 },
  },
  pay: .05, payMin: 20,
});
export const fieldPay = (shards) => Math.max(FIELD.payMin, Math.round((shards | 0) * FIELD.pay));
export function goalNeed(kind, weapon) { const n = FIELD.kinds[kind]?.need; return typeof n === 'object' ? (n[weapon] ?? 6) : n; }
export class FieldGoal {
  constructor(weapon, rnd = Math.random) { this.weapon = weapon; this.rnd = rnd; this.goal = null; this.next = FIELD.first; this.done = 0; this.tried = 0; this.last = null; }
  // Called every frame with the hunt time; `canBreak` says whether an unbroken part is left.
  tick(time, { canBreak = false, active = true } = {}) {
    this.last = null;
    const g = this.goal;
    if (g) {
      if (!active) { this.goal = null; return null; }
      if (g.have >= g.need) { this.goal = null; this.done++; this.next = time + FIELD.gap; return (this.last = 'won'); }
      if (time >= g.end) { this.goal = null; this.next = time + FIELD.gap; return (this.last = 'lost'); }
      return null;
    }
    if (!active || time < this.next) return null;
    const pool = ['hits', 'weak', 'clean', ...(canBreak ? ['brk'] : [])];
    const kind = pool[Math.min(pool.length - 1, Math.floor(this.rnd() * pool.length))];
    this.goal = { kind, have: 0, need: goalNeed(kind, this.weapon), end: time + FIELD.kinds[kind].t, t: FIELD.kinds[kind].t };
    this.tried++; return (this.last = 'start');
  }
  // Events from the hunt: a hit by the local hunter (weak or not), being hit, a part broken.
  note(type, weak = false) {
    const g = this.goal; if (!g) return;
    if (type === 'hit') { if (g.kind === 'hits' || g.kind === 'clean') g.have++; else if (g.kind === 'weak' && weak) g.have++; }
    else if (type === 'hurt' && g.kind === 'clean') g.have = 0;
    else if (type === 'break' && g.kind === 'brk') g.have++;
  }
  left(time) { return this.goal ? Math.max(0, this.goal.end - time) : 0; }
}
