// Beast hit flash (2026-12-23, hit-feel round #69, view only). With #67 the beast's body moves
// when struck, but its skin never changed: a blow on a dark beast at night read as a miss. Now
// each hit of the local hunter lights the beast's own materials for a blink and lets them fade:
// white for a plain hit, orange on a weak spot, gold on a finisher, and a dull bounced blow gives
// only a faint grey. Only emissive is touched, and a value that another effect changed during the
// blink (glowing eyes, broken parts) is left as that effect set it.
export const MON_FLASH = Object.freeze({
  life: .15,                 // seconds from full to nothing
  mix: { hit: .42, weak: .55, fin: .7, dull: .16 },
  col: { hit: 0xffffff, weak: 0xffa040, fin: 0xffe08a, dull: 0xb0b0b0 },
});
export function flashKind(cls = '', finisher = false) {
  const c = String(cls).split(' ');
  return finisher ? 'fin' : c.includes('weak') ? 'weak' : c.includes('dull') ? 'dull' : 'hit';
}
// Strength left `t` seconds after the hit (ease out).
export const flashLeft = (t) => { const k = 1 - Math.max(0, t) / MON_FLASH.life; return k <= 0 ? 0 : k * k; };
export class MonFlash {
  constructor() { this.mats = null; this.t = 1e9; this.kind = 'hit'; this.root = null; this.tmp = null; }
  // Gather the beast's lit materials (once per model) and start a blink.
  hit(root, kind = 'hit') {
    if (!root) return;
    if (this.root !== root || !this.mats) {
      this.restore(); this.root = root; this.mats = [];
      const seen = new Set();
      root.traverse?.((o) => { for (const m of [].concat(o.material || [])) if (m?.emissive?.isColor && !seen.has(m)) { seen.add(m); this.mats.push({ m, base: m.emissive.clone(), bi: m.emissiveIntensity ?? 1, last: null }); } });
      this.tmp = this.mats[0]?.base.clone() ?? null;
    }
    // A fresh blink takes the materials as they are now; one over a running blink keeps its bases.
    if (this.t >= MON_FLASH.life) for (const e of this.mats) { e.base.copy(e.m.emissive); e.bi = e.m.emissiveIntensity ?? 1; e.last = null; }
    this.t = 0; this.kind = kind;
  }
  update(dt) {
    if (!this.mats || this.t >= MON_FLASH.life) return 0;
    this.t += Math.max(0, dt);
    const k = flashLeft(this.t) * (MON_FLASH.mix[this.kind] ?? MON_FLASH.mix.hit);
    if (k <= 0) { this.restore(); return 0; }
    const col = this.tmp.setHex(MON_FLASH.col[this.kind] ?? MON_FLASH.col.hit);
    for (const e of this.mats) {
      // Another effect set it since the last frame: that is the new base.
      if (e.last && (!e.m.emissive.equals(e.last) || e.m.emissiveIntensity !== e.li)) { e.base.copy(e.m.emissive); e.bi = e.m.emissiveIntensity; }
      e.m.emissive.copy(e.base).lerp(col, k); e.m.emissiveIntensity = Math.max(e.bi, 1);
      (e.last ??= e.base.clone()).copy(e.m.emissive); e.li = e.m.emissiveIntensity;
    }
    return k;
  }
  restore() {
    for (const e of this.mats || []) {
      if (e.last && e.m.emissive.equals(e.last) && e.m.emissiveIntensity === e.li) { e.m.emissive.copy(e.base); e.m.emissiveIntensity = e.bi; }
      e.last = null;
    }
    this.t = 1e9;
  }
}
