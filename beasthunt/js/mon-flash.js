// Beast hit flash (2026-12-23, hit-feel round #69, view only). With #67 the beast's body moves
// when struck, but its skin never changed: a blow on a dark beast at night read as a miss. Now
// each hit of the local hunter lights the whole beast for a blink and lets it fade: white for a
// plain hit, orange on a weak spot, gold on a finisher, a faint grey for a dull bounced blow.
// The beast's own materials get one shared tint uniform (added once, when the model appears),
// so glow maps, eyes and break effects keep working and a blink costs nothing per material.
export const MON_FLASH = Object.freeze({
  life: .15,                 // seconds from full to nothing
  mix: { hit: .26, weak: .34, fin: .45, dull: .1 },
  col: { hit: 0xffffff, weak: 0xffa040, fin: 0xffe08a, dull: 0xb0b0b0 },
});
export function flashKind(cls = '', finisher = false) {
  const c = String(cls).split(' ');
  return finisher ? 'fin' : c.includes('weak') ? 'weak' : c.includes('dull') ? 'dull' : 'hit';
}
// Strength left `t` seconds after the hit (ease out).
export const flashLeft = (t) => { const k = 1 - Math.max(0, t) / MON_FLASH.life; return k <= 0 ? 0 : k * k; };
const TAG = 'bhHitFlash';
// Add the tint to one material's shader. Returns true when the material was changed.
export function addTint(m, uniforms) {
  if (!m || m.userData?.[TAG] || typeof m.onBeforeCompile !== 'function') return false;
  const before = m.onBeforeCompile, key = m.customProgramCacheKey?.bind(m);
  m.onBeforeCompile = function (shader, renderer) {
    before?.call(this, shader, renderer);
    if (!shader.fragmentShader.includes('#include <dithering_fragment>')) return;
    shader.uniforms.uHit = uniforms.uHit; shader.uniforms.uHitCol = uniforms.uHitCol;
    shader.fragmentShader = 'uniform float uHit;\nuniform vec3 uHitCol;\n' + shader.fragmentShader.replace('#include <dithering_fragment>', 'gl_FragColor.rgb = mix(gl_FragColor.rgb, uHitCol, uHit);\n#include <dithering_fragment>');
  };
  m.customProgramCacheKey = function () { return (key ? key() : '') + '|' + TAG; };
  (m.userData ??= {})[TAG] = true; m.needsUpdate = true; return true;
}
export class MonFlash {
  constructor(Color) { this.uniforms = { uHit: { value: 0 }, uHitCol: { value: new Color(0xffffff) } }; this.t = 1e9; this.kind = 'hit'; this.mats = new Set(); this.root = null; this.seen = -1; }
  // Give the beast's materials the tint (new ones only; cheap to call each second).
  prepare(root) {
    if (!root) return 0;
    if (root !== this.root) { this.root = root; this.mats = new Set(); }
    let added = 0;
    root.traverse?.((o) => { if (!o.isMesh) return; for (const m of [].concat(o.material || [])) if (m && !this.mats.has(m)) { this.mats.add(m); if (addTint(m, this.uniforms)) added++; } });
    return added;
  }
  hit(root, kind = 'hit') { this.prepare(root); this.t = 0; this.kind = kind; this.uniforms.uHitCol.value.setHex(MON_FLASH.col[kind] ?? MON_FLASH.col.hit); this.apply(); }
  apply() { this.uniforms.uHit.value = flashLeft(this.t) * (MON_FLASH.mix[this.kind] ?? MON_FLASH.mix.hit); return this.uniforms.uHit.value; }
  update(dt) { if (this.t >= MON_FLASH.life) { this.uniforms.uHit.value = 0; return 0; } this.t += Math.max(0, dt); return this.apply(); }
}
