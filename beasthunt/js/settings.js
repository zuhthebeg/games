// Beast Hunt — local player settings (camera, sound, graphics, vibration).
// Sound: muted = every sound off (hub speaker button); volume/sfxOn = effects; music/musicOn = hunt music.
export const SETTINGS_KEY = 'beasthunt_settings_v1';
export const DEFAULTS = Object.freeze({ sens: 1, invertY: false, shake: 1, volume: .5, muted: false, sfxOn: true, music: .6, musicOn: true, quality: 'auto', vibrate: true, minimap: true });
const num = (v, lo, hi, d) => { const n = Number(v); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : d; };
export function sanitize(s) {
  const o = s && typeof s === 'object' ? s : {};
  return {
    sens: Math.round(num(o.sens, .4, 2, DEFAULTS.sens) * 10) / 10,
    invertY: o.invertY === true,
    shake: [0, .5, 1].includes(o.shake) ? o.shake : DEFAULTS.shake,
    volume: Math.round(num(o.volume, 0, 1, DEFAULTS.volume) * 100) / 100,
    muted: o.muted === true,
    // Effects (volume above) and music each have their own switch and level.
    sfxOn: o.sfxOn !== false,
    music: Math.round(num(o.music, 0, 1, DEFAULTS.music) * 100) / 100,
    musicOn: o.musicOn !== false,
    quality: o.quality === 'low' ? 'low' : 'auto',
    vibrate: o.vibrate !== false,
    // Hunt minimap in the HUD (2026-12-17); on unless switched off.
    minimap: o.minimap !== false,
  };
}
export function loadSettings(storage = globalThis.localStorage) {
  try { return sanitize(JSON.parse(storage?.getItem(SETTINGS_KEY) || 'null')); } catch (_) { return sanitize(null); }
}
export function saveSettings(s, storage = globalThis.localStorage) {
  const clean = sanitize(s);
  try { storage?.setItem(SETTINGS_KEY, JSON.stringify(clean)); } catch (_) { /* private mode */ }
  return clean;
}
// Camera options the Hunt reads every frame; presentation only, never on the wire.
export const viewOf = (s) => ({ sens: s.sens, invertY: s.invertY, shake: s.shake, minimap: s.minimap });
// Graphics quality rides the existing ?lowfx=1 switch. Returns the URL to load, or null if unchanged.
export function qualityHref(href, quality) {
  const u = new URL(href), low = u.searchParams.get('lowfx') === '1';
  if (quality === 'low' && !low) { u.searchParams.set('lowfx', '1'); return u.href; }
  if (quality !== 'low' && low) { u.searchParams.delete('lowfx'); return u.href; }
  return null;
}
