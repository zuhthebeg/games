import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
const THREE = await import('three');
const { LEAN, leanWant, settleLean, clearLean } = await import('../js/hunter-lean.js');
const rig = () => { const bones = {}; for (const n of ['Spine', 'Spine1', 'Head']) bones[n] = new THREE.Bone(); return { root: new THREE.Group(), db: { bones } }; };
const RUN = { state: 'idle', moving: 1 };

test('only a free, moving hunter leans, into the turn and within the limit', () => {
  assert.deepEqual(leanWant({ state: 'idle', moving: 0 }, 5), { roll: 0, pitch: 0 });
  assert.deepEqual(leanWant({ state: 'atk', cur: {}, moving: 1 }, 5), { roll: 0, pitch: 0 });
  assert.ok(leanWant(RUN, 2).roll < 0 && leanWant(RUN, -2).roll > 0);
  assert.equal(leanWant(RUN, 50).roll, -LEAN.max); assert.equal(leanWant(RUN, 0).pitch, LEAN.fwd);
});

test('turning the drawn body builds the lean, stopping eases it away, and clearing restores the pose', () => {
  const H = rig(), raw = H.db.bones.Spine.quaternion.clone();
  let a = 0; for (let i = 0; i < 30; i++) { clearLean(H); H.root.rotation.y += 4 / 30; a = settleLean(H, RUN, 1 / 30); }
  assert.ok(H.lean.roll < -.1, String(H.lean.roll)); assert.ok(a > .1);
  clearLean(H); assert.ok(H.db.bones.Spine.quaternion.angleTo(raw) < 1e-9, 'restored');
  for (let i = 0; i < 90; i++) { clearLean(H); a = settleLean(H, { state: 'idle', moving: 0 }, 1 / 30); }
  assert.equal(a, 0); assert.equal(settleLean(rig(), RUN, 1 / 30, true), 0, 'reduced motion: none');
});

test('game.js clears it with the other overlays and leans after the wound, before the victory pose', () => {
  const src = readFileSync(new URL('../js/game.js', import.meta.url), 'utf8');
  assert.match(src, /this\.leanClear\?\.\(H\); this\.victoryClear\?\.\(H\); clearWound\(H\); clearLook\(H\); clearEase\(H\);/);
  assert.match(src, /settleWound\(H,p,dt,this\.reducedMotion,this\.clock\); this\.leanPose\?\.\(H,p,dt\); this\.victoryPose\?\.\(H,p,dt\);/);
});
