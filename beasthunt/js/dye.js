// Hunter scarf and dye (2026-12-14): every Mixamo hunter (Maria, Erika, Arissa) wears a
// scarf whose colour the player picks at the forge. Four colours are free; the rest open
// as hunt medals pile up (a medal = all three challenges of one quest). The two tails
// flutter back while running and drift in the wind when still (view only: no sim data;
// co-op partners see each other's colour through the lobby profile).
import * as THREE from 'three';
import { earned, goalsMask } from './challenges.js?v=20261221bh164';

export const DYES = [
  { id: 'crimson', col: 0xb3262b, need: 0 },
  { id: 'navy', col: 0x26407e, need: 0 },
  { id: 'moss', col: 0x4f6b2c, need: 0 },
  { id: 'sand', col: 0xc29a62, need: 0 },
  { id: 'snow', col: 0xeef2f6, need: 1 },
  { id: 'gold', col: 0xe3b23c, need: 2, metal: true },
  { id: 'violet', col: 0x7446d4, need: 4 },
  { id: 'sky', col: 0x52c3f0, need: 6 },
  { id: 'ember', col: 0xff6a1a, need: 9, glow: true },
  { id: 'aurora', col: 0x6affd8, need: 14, glow: true, aurora: true },
];
export const NO_SCARF = 'none';
export const DEFAULT_DYE = 'crimson';
export const ECLIPSE = Object.freeze({id:'eclipse', col:0x9773ed, glow:true});
export const MOON_COST = Object.freeze({y_blade:2, y_tail:2, y_gem:1});
export const canWeave = save => !save.moonSilk && Object.entries(MOON_COST).every(([k,n]) => save.mats?.[k] >= n);
export function weaveMoon(save) {
  if (!canWeave(save)) return false;
  for (const [k,n] of Object.entries(MOON_COST)) save.mats[k] -= n;
  save.moonSilk = true; save.dye = ECLIPSE.id;
  return true;
}
export const dyeById = (id) => id === ECLIPSE.id ? ECLIPSE : DYES.find((d) => d.id === id) || null;

// How many quests have all their challenges done (the medal count).
export function medalCount(clears, quests, monsters) {
  let n = 0;
  for (const q of quests) { const m = goalsMask(q, monsters[q.mon]); if (m && (earned(clears?.[q.id]) & m) === m) n++; }
  return n;
}
export const dyeOpen = (d, medals) => !!d && medals >= d.need;
// The colour to wear: the saved pick if it is still open, else the default.
export function wornDye(save, medals = Infinity) {
  const id = save?.dye;
  if (id === ECLIPSE.id && (save.moonSilk === true || medals === Infinity)) return id;
  if (id === NO_SCARF) return NO_SCARF;
  const d = dyeById(id);
  return d && dyeOpen(d, medals) ? d.id : DEFAULT_DYE;
}
// Colours that the medal count `after` opens which `before` did not.
export const newlyOpen = (before, after) => DYES.filter((d) => d.need > before && d.need <= after);

const SCARF_FIT = { maria: .072, erika: .068, arissa: .066 };
const bonesOf = (model) => { const b = {}; model.traverse((o) => { if (o.isBone) b[o.name.replace('mixamorig:', '').replace('mixamorig', '')] = o; }); return b; };
// A group on `bone` whose axes match the model's (y up, +z forward), scaled to model units.
function neckFrame(model, bone) {
  const g = new THREE.Group(); g.name = 'hunter-scarf';
  const mq = model.getWorldQuaternion(new THREE.Quaternion()), bq = bone.getWorldQuaternion(new THREE.Quaternion());
  g.quaternion.copy(bq.invert().multiply(mq));
  g.scale.setScalar(model.getWorldScale(new THREE.Vector3()).x / bone.getWorldScale(new THREE.Vector3()).x);
  bone.add(g); return g;
}

const SEG = 6, SEG_L = .088;
export function attachScarf(model, skin, dyeId) {
  if (dyeId === NO_SCARF) return null;
  const r = SCARF_FIT[skin], d = dyeById(dyeId) || dyeById(DEFAULT_DYE), b = bonesOf(model), neck = b.Neck;
  if (!r || !neck) return null;
  model.updateMatrixWorld(true);
  // Ride the upper chest, not the neck: an archer's head turns to the target while the
  // body stands side-on, and the tails should hang down the back, not over a shoulder.
  const chest = b.Spine2 || b.Spine1 || neck, g = neckFrame(model, chest);
  if (chest !== neck) g.position.copy(chest.worldToLocal(neck.getWorldPosition(new THREE.Vector3())));
  const mat = new THREE.MeshStandardMaterial({ color: d.col, roughness: d.metal ? .38 : .85, metalness: d.metal ? .55 : 0, flatShading: true, side: THREE.DoubleSide,
    emissive: d.glow ? d.col : 0x000000, emissiveIntensity: d.glow ? .45 : 0 });
  const mk = (geo) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.name = 'scarf-piece'; return m; };
  // Wrap: a flattened loop sitting low on the neck, wider than the gorget.
  const wrap = mk(new THREE.TorusGeometry(r * 1.38, r * .3, 6, 20)); wrap.rotation.x = Math.PI / 2 + .18; wrap.scale.set(1, 1.05, .8); wrap.position.set(0, -.02, .004); g.add(wrap);
  const knot = mk(new THREE.IcosahedronGeometry(r * .42, 0)); knot.scale.set(1.25, .9, .8); knot.position.set(.02, -.045, -r * 1.42); g.add(knot);
  // Two tails hanging from the knot, each a chain of hinged cloth strips.
  const tails = [];
  for (const [side, len, w] of [[1, SEG, .07], [-1, SEG - 1, .062]]) {
    const root = new THREE.Group(); root.position.set(.02 + side * .02, -.05, -r * 1.62); root.rotation.z = side * .12; g.add(root);
    let parent = root; const joints = [];
    for (let i = 0; i < len; i++) {
      const j = new THREE.Group(); if (i) j.position.y = -SEG_L; parent.add(j);
      const s = mk(new THREE.BoxGeometry(w * (1 - i * .06), SEG_L * 1.08, .014)); s.position.y = -SEG_L / 2; j.add(s);
      joints.push(j); parent = j;
    }
    // A notched end, like a swallow tail.
    const tip = mk(new THREE.ConeGeometry(w * .45, .03, 3)); tip.rotation.z = Math.PI; tip.position.y = -SEG_L - .012; parent.add(tip);
    tails.push({ side, joints, lift: .1, sway: 0 });
  }
  // Flutter: read the hunter's own movement each frame (render time, no sim state).
  const last = new THREE.Vector3(), now = new THREE.Vector3(), q = new THREE.Quaternion();
  let t0 = 0, init = false;
  wrap.onBeforeRender = () => {
    const t = performance.now() / 1000, dt = Math.min(.05, init ? t - t0 : 0); t0 = t;
    model.getWorldPosition(now); const v = now.clone().sub(last); last.copy(now);
    if (!init) { init = true; return; }
    if (dt <= 0) return;
    v.divideScalar(dt).applyQuaternion(model.getWorldQuaternion(q).invert());
    const speed = Math.hypot(v.x, v.z), fwd = Math.max(0, v.z), lat = Math.max(-1, Math.min(1, -v.x * .12));
    if (d.id === ECLIPSE.id) {
      mat.color.setHSL(.61 + Math.sin(t*1.7)*.13, .82, .63); mat.emissive.copy(mat.color);
    }
    if (d.aurora) mat.color.setHSL((t * .08) % 1, .75, .6), mat.emissive.copy(mat.color);
    for (const tl of tails) {
      const target = Math.min(1.25, .12 + fwd * .14 + speed * .03);
      tl.lift += (target - tl.lift) * Math.min(1, dt * 6); tl.sway += (lat - tl.sway) * Math.min(1, dt * 5);
      const n = tl.joints.length;
      tl.joints.forEach((j, i) => {
        const wave = Math.sin(t * (3 + speed * .9) - i * .9 + tl.side) * (.05 + tl.lift * .16);
        j.rotation.x = (i ? tl.lift / n : .22 + tl.lift / n * 1.6) + wave;
        j.rotation.z = tl.sway * .18 + Math.sin(t * 1.3 + i * .6 + tl.side * 2) * .04;
      });
    }
  };
  const scarf = { group: g, material: mat, tails, dye: d.id };
  model.userData.scarf = scarf;
  return scarf;
}
