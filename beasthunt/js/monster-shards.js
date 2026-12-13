// Render-only authored breaks for monsters whose GLB carries its own breakable
// parts (Crystal Reaper). The Blender build names rigid bone-parented nodes
//   BRK_<part>_stub*  stays on the body, re-lit as a cracked core
//   BRK_<part>_tip* / BRK_<part>_end*  snaps off and falls as debris
// so a break changes the silhouette instead of only showing a toast. No sim edits.
import * as T from 'three';
const NAME = /^BRK_(head|arms|tail)_(stub|tip|end)/;

export function attachAuthoredBreaks(model, crack = 0xb06bff) {
  const parts = {};
  model.traverse((o) => {
    const m = NAME.exec(o.name || '');
    if (!m) return;
    // Only the outermost named node: a Group's child meshes ride along with it.
    for (let p = o.parent; p; p = p.parent) if (NAME.test(p.name || '')) return;
    const e = (parts[m[1]] ||= { stubs: [], tips: [], broken: false });
    (m[2] === 'stub' ? e.stubs : e.tips).push(o);
  });
  if (!Object.keys(parts).length) return null;
  const glowing = [];
  model.traverse((o) => {
    if (!o.isMesh) return;
    for (const mat of Array.isArray(o.material) ? o.material : [o.material])
      if (mat?.emissive && mat.emissiveIntensity > 0 && !glowing.some((g) => g.mat === mat)) glowing.push({ mat, base: mat.emissiveIntensity });
  });
  const cracked = new T.MeshStandardMaterial({ color: 0x2a1d44, emissive: crack, emissiveIntensity: 1.6, roughness: .55, metalness: .1, flatShading: true });
  const api = { parts, has: (part) => !!parts[part] };
  // Hands back world-space copies of the snapped pieces; the originals hide.
  api.snap = (part) => {
    const e = parts[part];
    if (!e || e.broken) return [];
    e.broken = true; model.updateMatrixWorld(true);
    for (const s of e.stubs) s.traverse((o) => { if (o.isMesh) o.material = cracked; });
    const pieces = [];
    for (const tip of e.tips) {
      // Blender bone-parenting keeps the art's own origin, so pivot the falling
      // copy on its world-space centre instead of the bone joint.
      const centre = new T.Box3().setFromObject(tip, true).getCenter(new T.Vector3());
      const piece = new T.Group(), copy = tip.clone(true); piece.name = 'monster-shard-debris';
      tip.matrixWorld.decompose(copy.position, copy.quaternion, copy.scale);
      copy.position.sub(centre); piece.position.copy(centre); piece.add(copy);
      piece.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
      tip.visible = false; pieces.push(piece);
    }
    return pieces;
  };
  // Crystals flare when enraged and go dark on death.
  let last = -1;
  api.glow = (enr, dead) => {
    const k = dead ? .15 : enr ? 2.2 : 1;
    if (k === last) return; last = k;
    for (const g of glowing) g.mat.emissiveIntensity = g.base * k;
    cracked.emissiveIntensity = 1.6 * (dead ? .2 : enr ? 1.6 : 1);
  };
  return api;
}
