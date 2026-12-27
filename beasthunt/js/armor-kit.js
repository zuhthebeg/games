// Armor kit (2026-12-13): the forged armor tier now shows on Maria, Erika and Arissa.
// Code-built pieces ride the Mixamo bones, so they follow every clip with no new assets.
// Each tier adds: 1 leather bracers · 2 shoulder plates · 3 steel cuffs and rims · 4 second plate
// and neck guard · 5 gold trim and studs · 6 spikes · 7 glowing runes · 8 circlet ·
// 9 bigger plates, third spike, crest gem · 10 a lantern wisp that circles the hunter ·
// 11 a second wisp on the opposite side · 12 crystal fins fanning from the back ·
// 13 two frost horns sweeping back from the circlet · 14 a flame halo standing behind the shoulders ·
// 15 a third wisp and a glowing heart crystal on the chest, like the Prism Colossus.
// Presentation only: no sim, save or co-op data changes.
import * as THREE from 'three';
export const ARMOR_FIT = {
  maria:  { pR: .118, lift: .03, fore: [.062, .047], neck: .072, head: [.105, .098, .112, 0] },
  erika:  { pR: .098, fore: [.056, .045], neck: .068, head: [.088, .1, .128, .012] },
  arissa: { pR: .098, fore: [.06, .047], neck: .066, head: [.1, .082, .112, .04] },
};
const TRIM = [0xc6a77b, 0xe8c35a];
export function armorPieces(tier) {
  const t = Math.max(1, Math.min(15, tier | 0));
  return { bracers: true, pauldrons: t >= 2, steel: t >= 3, rims: t >= 3, lame: t >= 4, gorget: t >= 4,
    gold: t >= 5, studs: t >= 5, spikes: t >= 9 ? 3 : t >= 6 ? 2 : 0, runes: t >= 7,
    circlet: t >= 8, crest: t >= 9, big: t >= 9, wisp: t >= 10, wisps: t >= 15 ? 3 : t >= 11 ? 2 : t >= 10 ? 1 : 0, fins: t >= 12, horns: t >= 13, halo: t >= 14, heart: t >= 15 };
}
const bonesOf = (model) => { const b = {}; model.traverse((o) => { if (o.isBone) b[o.name.replace('mixamorig:', '').replace('mixamorig', '')] = o; }); return b; };
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .55, metalness: .5, flatShading: true, ...o });
function frame(model, bone, axisLocal) {
  const inv = model.getWorldQuaternion(new THREE.Quaternion()).invert();
  const q = inv.multiply(bone.getWorldQuaternion(new THREE.Quaternion())).invert();
  const up = new THREE.Vector3(0, 1, 0).applyQuaternion(q);
  const x = (axisLocal ? axisLocal.clone() : new THREE.Vector3(1, 0, 0).applyQuaternion(q)).normalize();
  const y = up.sub(x.clone().multiplyScalar(up.dot(x))).normalize();
  const z = new THREE.Vector3().crossVectors(x, y);
  const g = new THREE.Group(); g.name = 'armor-kit';
  g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  const ms = model.getWorldScale(new THREE.Vector3()).x, bs = bone.getWorldScale(new THREE.Vector3()).x;
  g.scale.setScalar(ms / bs); g.userData.armorKit = true; bone.add(g); return g;
}
const part = (geo, mat, shadow = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = shadow; m.name = 'armor-piece'; return m; };
function pauldron(g, R, p, M, lift) {
  const cap = new THREE.Group(); cap.rotation.z = -.5; cap.scale.set(1, .62, 1.12); cap.position.set(.025, .01 + (lift || 0), 0); g.add(cap);
  cap.add(part(new THREE.SphereGeometry(R, 18, 8, 0, Math.PI * 2, 0, 1.15), M.plate));
  if (p.rims) { const rim = part(new THREE.TorusGeometry(R * Math.sin(1.15), R * .06, 6, 24), M.trim); rim.rotation.x = Math.PI / 2; rim.position.y = R * Math.cos(1.15); cap.add(rim); }
  if (p.rims) {
    // Model pass 2026-12-27: an upswept flange on the outer half of the rim and a raised
    // ridge over the crown, so the plate reads as forged steel (and shows its outline) from
    // behind, where the camera always is. Inner half stays open toward the neck.
    const rr = R * Math.sin(1.15), ry = R * Math.cos(1.15), fh = R * (p.big ? .34 : .26);
    const fl = part(new THREE.CylinderGeometry(rr * 1.34, rr * 1.0, fh, 18, 1, true, Math.PI / 2 - Math.PI * .42, Math.PI * .84), M.plate);
    fl.position.y = ry + fh * .35; cap.add(fl);
    const lip = part(new THREE.TorusGeometry(rr * 1.34, R * .045, 5, 16, Math.PI * .84), M.trim); lip.rotation.set(Math.PI / 2, 0, -Math.PI * .42); lip.position.y = ry + fh * .85; cap.add(lip);
    const ridge = part(new THREE.TorusGeometry(R * 1.01, R * .06, 4, 14, 1.9), M.trim); ridge.rotation.y = Math.PI / 2; ridge.rotation.z = Math.PI / 2 - .95; cap.add(ridge);
  }
  if (p.lame) {
    const lame = new THREE.Group(); lame.rotation.z = -1.35; lame.scale.set(1, .6, 1.08); lame.position.set(R * .22, -R * .2 + (lift || 0) * .5, 0); g.add(lame);
    lame.add(part(new THREE.SphereGeometry(R * .82, 16, 6, 0, Math.PI * 2, .35, .75), M.plate));
    if (p.rims) { const r2 = part(new THREE.TorusGeometry(R * .82 * Math.sin(1.1), R * .055, 6, 22), M.trim); r2.rotation.x = Math.PI / 2; r2.position.y = R * .82 * Math.cos(1.1); lame.add(r2); }
  }
  if (p.studs) { const s = part(new THREE.OctahedronGeometry(R * .13), M.gem); s.position.y = R * 1.01; cap.add(s); }
  if (p.runes) { const r = part(new THREE.TorusGeometry(R * Math.sin(.72) * 1.01, R * .035, 4, 24), M.rune, false); r.rotation.x = Math.PI / 2; r.position.y = R * Math.cos(.72) * 1.01; cap.add(r); }
  const spikes = p.spikes === 3 ? [[.5, Math.PI / 2], [.5, -Math.PI / 2], [.42, Math.PI]] : p.spikes ? [[.5, Math.PI / 2], [.5, -Math.PI / 2]] : [];
  for (const [th, ph] of spikes) {
    const n = new THREE.Vector3(Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)), len = R * (p.spikes === 3 ? .62 : .48);
    const c = part(new THREE.ConeGeometry(R * .11, len, 6), M.trim);
    c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n); c.position.copy(n.multiplyScalar(R * .98 + len * .45)); cap.add(c);
  }
}
function bracer(g, L, r0, r1, p, M) {
  const len = L * .42, mid = L * .64;
  const band = part(new THREE.CylinderGeometry(r1, r0, len, 16, 1, true), M.bracer); band.rotation.z = -Math.PI / 2; band.position.x = mid; g.add(band);
  if (p.steel) for (const [x, r] of [[mid + len / 2, r1], [mid - len / 2, r0]]) { const c = part(new THREE.TorusGeometry(r * 1.02, r * .14, 5, 18), M.trim); c.rotation.y = Math.PI / 2; c.position.x = x; g.add(c); }
  if (p.runes) { const c = part(new THREE.TorusGeometry((r0 + r1) / 2 * 1.04, (r0 + r1) * .03, 4, 18), M.rune, false); c.rotation.y = Math.PI / 2; c.position.x = mid; g.add(c); }
}
export function attachArmorKit(model, tier, skin, armorColor) {
  const fit = ARMOR_FIT[skin], b = bonesOf(model);
  if (!fit || !b.LeftArm || !b.RightArm || !b.LeftForeArm || !b.RightForeArm || !b.Head) return null;
  model.updateMatrixWorld(true);
  const p = armorPieces(tier), col = new THREE.Color(armorColor);
  const M = {
    plate: std(armorColor, { side: THREE.DoubleSide, metalness: p.steel ? .62 : .15, roughness: p.steel ? .42 : .8 }),
    bracer: std(p.steel ? armorColor : 0x6a4a2c, { side: THREE.DoubleSide, metalness: p.steel ? .6 : .05, roughness: p.steel ? .45 : .9 }),
    trim: std(TRIM[p.gold ? 1 : 0], { metalness: .85, roughness: .3 }),
    gem: std(col.clone().lerp(new THREE.Color(0xffffff), .35).getHex(), { metalness: .2, roughness: .15, emissive: col, emissiveIntensity: .55 }),
    rune: new THREE.MeshBasicMaterial({ color: col.clone().lerp(new THREE.Color(0xffffff), .45), toneMapped: false }),
  };
  const kit = { tier, skin, pieces: p, groups: [], materials: Object.values(M) };
  const pR = fit.pR * (p.big ? 1.14 : 1);
  for (const side of ['Left', 'Right']) {
    const arm = b[side + 'Arm'], fore = b[side + 'ForeArm'];
    const clav = b[side + 'Shoulder']; // plates hang from the collarbone so a lowered arm slides under them
    if (p.pauldrons) { const g = clav ? frame(model, clav, arm.position) : frame(model, arm, fore.position); if (clav) g.position.copy(arm.position); pauldron(g, pR, p, M, fit.lift); kit.groups.push(g); }
    const hand = b[side + 'Hand'], L = hand ? hand.getWorldPosition(new THREE.Vector3()).distanceTo(fore.getWorldPosition(new THREE.Vector3())) / model.getWorldScale(new THREE.Vector3()).x : .25;
    const g = frame(model, fore, hand ? hand.position : new THREE.Vector3(0, 1, 0)); bracer(g, L, fit.fore[0], fit.fore[1], p, M); kit.groups.push(g);
  }
  const neck = b.Neck;
  if (p.gorget && neck) {
    const g = frame(model, neck, null), r = fit.neck;
    const band = part(new THREE.CylinderGeometry(r, r * 1.3, .045, 20, 1, true), M.plate); band.rotation.x = .22; band.position.y = -.004; g.add(band);
    const edge = part(new THREE.TorusGeometry(r * 1.3, .008, 5, 22), M.trim); edge.rotation.x = Math.PI / 2 + .22; edge.position.y = -.026; g.add(edge);
    kit.groups.push(g);
  }
  let wisp = null; const wisps = [];
  if (p.circlet) {
    const g = frame(model, b.Head, null), [h, rx, rz, dz] = fit.head;
    const ring = part(new THREE.TorusGeometry(1, .009, 5, 32), M.trim); ring.rotation.x = Math.PI / 2; ring.scale.set(rx, rz, 1); ring.position.set(0, h, dz); g.add(ring);
    if (p.crest) { const gem = part(new THREE.OctahedronGeometry(.016), M.gem); gem.scale.set(1, 1.5, .6); gem.position.set(0, h + .012, dz + rz); g.add(gem); }
    if (p.horns) for (const sd of [-1, 1]) {
      // A frost horn on each temple, curving up and back like the Frost Tusk's tusks.
      const hn = part(new THREE.ConeGeometry(.018, .11, 5), M.gem); hn.position.set(sd * rx * .78, h + .045, dz + rz * .2); hn.rotation.set(-.75, 0, -sd * .55); g.add(hn);
      const tip = part(new THREE.ConeGeometry(.011, .06, 4), M.trim); tip.position.set(sd * rx * .95, h + .1, dz - rz * .25); tip.rotation.set(-1.4, 0, -sd * .3); g.add(tip);
    }
    kit.groups.push(g);
  }
  if (p.wisp && b.Spine2) {
    const g = frame(model, b.Spine2, null);
    for (let i = 0; i < p.wisps; i++) {
      const w = part(new THREE.IcosahedronGeometry(.045, 1), M.rune, false);
      const halo = part(new THREE.SphereGeometry(.1, 12, 8), new THREE.MeshBasicMaterial({ color: col.clone().lerp(new THREE.Color(0xfff2b0), .5), transparent: true, opacity: .28, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }), false);
      kit.materials.push(halo.material); w.add(halo); g.add(w); wisps.push(w);
    }
    wisp = wisps[0]; kit.groups.push(g);
  }
  if (p.fins && b.Spine2) {
    // Three glowing crystal fins fanned behind the shoulders (the back is -Z on these rigs).
    const g = frame(model, b.Spine2, null);
    for (const i of [-1, 0, 1]) {
      const f = part(new THREE.OctahedronGeometry(.06), M.gem); f.scale.set(.45, 3.2 - Math.abs(i) * .6, .3);
      f.position.set(i * .075, .1 - Math.abs(i) * .03, -.13); f.rotation.set(-.35, 0, -i * .42); g.add(f);
    }
    kit.groups.push(g);
  }
  if (p.halo && b.Spine2) {
    // A ring of fire upright behind the shoulders, like the Magma Hydra's burning crest.
    const g = frame(model, b.Spine2, null);
    const ring = part(new THREE.TorusGeometry(.2, .012, 6, 36), new THREE.MeshBasicMaterial({ color: 0xff8a2a, toneMapped: false }), false); ring.position.set(0, .26, -.17); g.add(ring);
    const glow = part(new THREE.TorusGeometry(.2, .035, 8, 36), new THREE.MeshBasicMaterial({ color: 0xff5a10, transparent: true, opacity: .35, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }), false); glow.position.copy(ring.position); g.add(glow);
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, f = part(new THREE.ConeGeometry(.018, .07, 4), M.gem, false); f.position.set(Math.cos(a) * .22, .26 + Math.sin(a) * .22, -.17); f.rotation.z = a - Math.PI / 2; g.add(f); }
    kit.materials.push(ring.material, glow.material); kit.groups.push(g);
  }
  if (p.heart && b.Spine2) {
    // A violet heart crystal set in the chest plate, ringed by four small shards.
    const g = frame(model, b.Spine2, null), vio = new THREE.MeshStandardMaterial({ color: 0xd6b8ff, emissive: 0x7a3ad0, emissiveIntensity: 1.4, roughness: .2, metalness: .1, flatShading: true });
    const gem = part(new THREE.OctahedronGeometry(.055, 0), vio, false); gem.position.set(0, .12, .17); gem.scale.set(1, 1.4, .7); g.add(gem);
    const glow = part(new THREE.SphereGeometry(.075, 10, 8), new THREE.MeshBasicMaterial({ color: 0xb07aff, transparent: true, opacity: .3, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }), false); glow.position.copy(gem.position); g.add(glow);
    for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + Math.PI / 4, f = part(new THREE.ConeGeometry(.014, .05, 4), vio, false); f.position.set(Math.cos(a) * .075, .12 + Math.sin(a) * .075, .16); f.rotation.z = a - Math.PI / 2; g.add(f); }
    kit.materials.push(vio, glow.material); kit.groups.push(g);
  }
  const pulse = p.runes ? (M.rune.userData.base = M.rune.color.clone(), M.rune) : null;
  let driver = wisp; if (!driver) for (const g of kit.groups) g.traverse((o) => { if (!driver && o.isMesh && o.material === M.rune) driver = o; });
  if (driver && (pulse || wisp)) driver.onBeforeRender = () => {
    const t = performance.now() / 1000;
    if (pulse) pulse.color.copy(pulse.userData.base).multiplyScalar(.75 + .45 * (.5 + .5 * Math.sin(t * 2.6)));
    wisps.forEach((w, i) => { const a = t * 1.3 + i * Math.PI * 2 / wisps.length; w.position.set(Math.cos(a) * .42, .28 + Math.sin(t * 2.1 + i * 1.7) * .06, Math.sin(a) * .42); });
  };
  model.userData.armorKit = kit;
  return kit;
}
