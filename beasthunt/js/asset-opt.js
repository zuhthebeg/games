// Compressed copies of the large textured GLBs (2026-12-20).
// Made by tools/asset-opt/optimize.mjs; the originals in assets/ never change.
//   desktop: assets/opt/<rel>   — textures as WebP, same resolution
//   mobile:  assets/opt/m/<rel> — WebP capped at 1024 px (touch devices, ?lowfx=1)
// sha256 is the ORIGINAL file the copy was made from; test/asset-opt.test.mjs
// fails when an original changes without a new copy. Delete a line to fall back
// to the original for that file.
export const ASSET_OPT = Object.freeze({
// <generated>
  'hunter-maria-gs.glb': { sha256: 'ef0677d47d57d7e8832cda916ca0231dbaba57f8e2dd4dbb032ce2ce5d9b8ff6', bytes: 16962452, desktop: 4382120, mobile: 2933144 },
  'hunter-erika-bow.glb': { sha256: 'dcd3155b1716962eb30979091a12100e9c35af11170e63a715e78e9a5cec59ac', bytes: 23702900, desktop: 5526700, mobile: 4749256 },
  'hunter-arissa-db.glb': { sha256: 'f39412780e92e3c1de87b8f77f17fa884b2dcee655db99449ff323fe5d4c9cdd', bytes: 8625928, desktop: 5205316, mobile: 5205316 },
  'warrok.glb': { sha256: '8af1fc53791dd67db100d7a5d732dc82c77d9f3095c53d9f8f638bb2ce4170fd', bytes: 13277476, desktop: 2998516, mobile: 2419892 },
  'monsters/Maw.glb': { sha256: '818453466c349974994de74cbebc1eb46b129111c0bf85e97bee7a9835ab3099', bytes: 14159492, desktop: 3336060, mobile: 2514068 },
  'monsters/Mutant.glb': { sha256: '087043fdb8a7199c3c1eed6efb021933b18ff20e5cc6535b4466cb36c2d74f78', bytes: 17356628, desktop: 3946936, mobile: 2209024 },
  'monsters/Pumpkinhulk.glb': { sha256: '6c2e99ae73218a17fb6f31354b38b01d4bb1944db4bd76549f3a9cb2818b8574', bytes: 14492216, desktop: 3474068, mobile: 2287276 },
// </generated>
});
const q = () => (typeof location === 'undefined' ? '' : location.search);
// ?assets=orig|desktop|mobile forces a variant (for side-by-side checks).
export function assetTier() {
  const f = /[?&]assets=(orig|desktop|mobile)\b/.exec(q());
  if (f) return f[1];
  if (/[?&]lowfx=1/.test(q())) return 'mobile';
  try { if (matchMedia('(pointer:coarse)').matches) return 'mobile'; } catch (_) { /* no DOM */ }
  return 'desktop';
}
// original: the original GLB's full URL ('…/assets/monsters/Maw.glb?v=…').
// Returns the URL to load: the compressed copy for this device, or the original
// when the file has no copy (or ?assets=orig). One request per load, as before:
// every listed copy exists (test/asset-opt.test.mjs) and WebP decodes in all
// browsers the game supports.
export function assetUrl(original, tier = assetTier()) {
  const u = new URL(original), m = /\/assets\/(.+\.glb)$/.exec(u.pathname), e = m && ASSET_OPT[m[1]];
  if (!e || tier === 'orig') return original;
  u.pathname = u.pathname.replace('/assets/' + m[1], '/assets/' + (tier === 'mobile' ? 'opt/m/' : 'opt/') + m[1]);
  u.search = '?v=' + e.sha256.slice(0, 10);
  return u.href;
}
