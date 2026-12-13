// Render-only breakable head crest for the Mixamo monsters (Maw, Mutant,
// Pumpkinhulk). Two curved horns ride the head bone; a head break snaps their
// upper segments off (handed back in world space to fall) and leaves glowing
// stubs, so the break is visible rather than only a toast. No sim edits.
import * as T from 'three';
const LOOK = {
  boar: { color: 0xe3d3b0, tip: 0x8a7458, broken: 0xffd29a, glow: 0xff7a35, rough: .55 },
  frost: { color: 0xa9e2fa, tip: 0xeefaff, broken: 0xd8f6ff, glow: 0x4fb6ff, rough: .2, emissive: 0x2a7fb4 },
  ember: { color: 0x5b463a, tip: 0xff7a2a, broken: 0xffb070, glow: 0xff5a10, rough: .6 },
};
const SHAPE = { frost: { len: 1.25, spread: .3, rise: .8, back: .25, out: .25 }, ember: { len: 1.15, spread: .36, rise: .7, back: .35, out: .55 } };
const HEAD = /mixamorig(Head|HeadTop_End)$/;

// Bind-pose head extent from vertices skinned mostly to the head bones.
export function measureHead(model) {
  model.updateMatrixWorld(true);
  const box = new T.Box3(), v = new T.Vector3();
  model.traverse((m) => {
    if (!m.isSkinnedMesh) return;
    const si = m.geometry.attributes.skinIndex, sw = m.geometry.attributes.skinWeight, bones = m.skeleton.bones;
    for (let i = 0; i < si.count; i++) {
      let w = 0;
      for (let j = 0; j < 4; j++) if (HEAD.test(bones[si.getComponent(i, j)]?.name || '')) w += sw.getComponent(i, j);
      if (w >= .5) box.expandByPoint(m.getVertexPosition(i, v).applyMatrix4(m.matrixWorld));
    }
  });
  return box.isEmpty() ? null : box;
}

export function attachHeadCrest(model, id, height) {
  const look = LOOK[id], shape = SHAPE[id];
  if (!look) return null;
  if (id === 'boar') return attachFangShards(model, height);
  let bone = null;
  model.traverse((o) => { if (o.isBone && o.name === 'mixamorigHead') bone = o; });
  const box = bone && measureHead(model);
  if (!box) return null;
  const size = box.getSize(new T.Vector3()), width = Math.min(Math.max(size.x, size.z), height * .16), top = new T.Vector3((box.min.x + box.max.x) / 2, box.max.y - size.y * .12, (box.min.z + box.max.z) / 2);
  // Crest axes = world axes in bind pose (y up, +z forward), counter-scaled.
  const crest = new T.Group(); crest.name = 'monster-head-crest';
  crest.position.copy(bone.worldToLocal(top.clone()));
  crest.quaternion.copy(bone.getWorldQuaternion(new T.Quaternion()).invert());
  crest.scale.setScalar(1 / bone.getWorldScale(new T.Vector3()).x);
  bone.add(crest);
  const base = new T.MeshStandardMaterial({ color: look.color, roughness: look.rough, metalness: .05, emissive: look.emissive || 0, emissiveIntensity: look.emissive ? .3 : 0, flatShading: true });
  const tip = new T.MeshStandardMaterial({ color: look.tip, roughness: look.rough, emissive: id === 'ember' ? look.glow : (look.emissive || 0), emissiveIntensity: id === 'ember' ? 1.2 : look.emissive ? .4 : 0, flatShading: true });
  const L = width * shape.len, r0 = width * .12, horns = [];
  for (const side of [-1, 1]) {
    const horn = new T.Group(); horn.name = 'monster-horn'; horn.position.set(side * width * shape.spread, 0, 0); crest.add(horn);
    // Three tapered segments bending up, back and out: a curved horn, not a stick.
    const dirs = [[side * shape.out * .5, 1, -shape.back * .3], [side * shape.out, shape.rise, -shape.back], [side * shape.out * .6, shape.rise * .4, -shape.back * 1.3]];
    const radii = [r0, r0 * .68, r0 * .38, 0], lens = [.36, .36, .28], segs = [];
    let at = new T.Vector3(), parent = horn;
    for (let k = 0; k < 3; k++) {
      const dir = new T.Vector3(...dirs[k]).normalize(), len = L * lens[k];
      const g = new T.CylinderGeometry(radii[k + 1] + (k === 2 ? r0 * .02 : 0), radii[k], len, 6); g.translate(0, len / 2, 0);
      const seg = new T.Mesh(g, k === 2 ? tip : base); seg.name = 'monster-horn-seg'; seg.castShadow = true; seg.frustumCulled = false;
      seg.position.copy(at); seg.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir); horn.add(seg);
      segs.push(seg); at = at.clone().addScaledVector(dir, len * .92);
    }
    horns.push({ horn, segs });
  }
  const crestApi = { group: crest, horns, broken: false };
  // Head break: keep each horn's base as a glowing stub; the rest falls.
  crestApi.snap = () => {
    if (crestApi.broken) return [];
    crestApi.broken = true; crest.updateMatrixWorld(true);
    const broken = new T.MeshStandardMaterial({ color: look.broken, emissive: look.glow, emissiveIntensity: .7, roughness: .7, flatShading: true });
    const pieces = [];
    for (const { segs } of horns) {
      segs[0].material = broken;
      for (const seg of segs.slice(1)) {
        const piece = new T.Mesh(seg.geometry, seg.material); piece.name = 'monster-horn-debris'; piece.castShadow = true;
        seg.matrixWorld.decompose(piece.position, piece.quaternion, piece.scale);
        seg.visible = false; pieces.push(piece);
      }
    }
    return pieces;
  };
  return crestApi;
}

// Maw (2026-12-13): horns did not suit it. It wears nothing extra; a head break
// knocks a spray of fang shards out of its head instead.
function attachFangShards(model, height) {
  let bone = null;
  model.traverse((o) => { if (o.isBone && o.name === 'mixamorigHead') bone = o; });
  const box = bone && measureHead(model);
  if (!box) return null;
  const api = { group: null, horns: [], broken: false, shards: true };
  api.snap = () => {
    if (api.broken) return [];
    api.broken = true; model.updateMatrixWorld(true);
    const center = box.getCenter(new T.Vector3()), local = model.worldToLocal(center.clone());
    bone.parent.updateMatrixWorld(true);
    const at = new T.Vector3(), head = bone.getWorldPosition(new T.Vector3()), bind = model.localToWorld(local.clone());
    at.copy(head).add(new T.Vector3(0, (bind.y - head.y) * .5, 0));
    const tooth = new T.MeshStandardMaterial({ color: 0xf1e6c8, roughness: .5, flatShading: true }), pieces = [];
    for (let i = 0; i < 6; i++) {
      const len = height * (.07 + (i % 3) * .02), g = new T.ConeGeometry(height * .018, len, 5);
      const piece = new T.Mesh(g, tooth); piece.name = 'monster-fang-debris'; piece.castShadow = true;
      piece.position.copy(at).add(new T.Vector3(Math.sin(i * 1.7) * height * .05, Math.cos(i * 2.3) * height * .03, Math.cos(i * 1.7) * height * .05));
      piece.rotation.set(i * .9, i * 1.3, i * .4); pieces.push(piece);
    }
    return pieces;
  };
  return api;
}
