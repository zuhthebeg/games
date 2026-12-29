import { PET_KINDS, petVoice } from './pets.js?v=20261229bh390';
// Read-only presentation of existing solo/replicated pet rows. No new wire events.
export class PetSoundView {
  constructor(play, preload = () => {}) { this.play = play; this.preload = preload; this.history = new Map(); this.time = 0; this.syncOnly = false; }
  update(rows, dt, listener, active = true) {
    if (active) this.time += Math.max(0, Math.min(10, Number(dt) || 0));
    const seen = new Set();
    for (const row of rows || []) {
      if (!PET_KINDS.includes(row.k) || !Number.isFinite(row.x) || !Number.isFinite(row.z)) continue;
      seen.add(row.id); const old = this.history.get(row.id), same = old?.k === row.k;
      if (!same) void this.preload(petVoice(row.k));
      const fresh = same && (old.st !== row.st || old.mv !== row.mv || row.t < old.t - .01);
      const special = fresh && (row.st === 'cast' && ['burst','skill','heal'].includes(row.mv) || row.st === 'atk' && row.mv === 'combo');
      const wake = same && old.st === 'down' && row.st !== 'down';
      let at = same ? old.at : -Infinity;
      const d = Math.hypot(row.x - (listener?.x || 0), row.z - (listener?.z || 0));
      if (active && !this.syncOnly && (special || wake) && this.time - at >= 2.5 && d < 24) {
        this.play('pet_' + petVoice(row.k), { volume: .45 / (1 + (d / 8) ** 2) }); at = this.time;
      }
      this.history.set(row.id, { k: row.k, st: row.st, mv: row.mv, t: row.t || 0, at });
    }
    for (const id of this.history.keys()) if (!seen.has(id)) this.history.delete(id);
    this.syncOnly = !active;
  }
  suspend() { this.syncOnly = true; }
  dispose() { this.history.clear(); this.syncOnly = true; }
}
