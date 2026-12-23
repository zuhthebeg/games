import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
const THREE = await import('three');
const { VICTORY, victoryArm, victoryWant, settleVictory, clearVictory } = await import('../js/hunter-victory.js');

// A tiny rig: spine up the Y axis, arms hanging down at the sides; the hunter faces +Z.
function rig() {
  const B = {}, mk = (n, parent, x, y, z) => { const b = new THREE.Bone(); b.name = n; b.position.set(x, y, z); (parent || root).add(b); B[n] = b; return b; };
  const root = new THREE.Group();
  mk('Spine', null, 0, 1, 0); mk('Spine1', B.Spine, 0, .15, 0); mk('Spine2', B.Spine1, 0, .15, 0); mk('Neck', B.Spine2, 0, .2, 0); mk('Head', B.Neck, 0, .1, 0);
  for (const [s, x] of [['Right', -.2], ['Left', .2]]) { mk(s + 'Arm', B.Spine2, x, .15, 0); mk(s + 'ForeArm', B[s + 'Arm'], 0, -.28, 0); mk(s + 'Hand', B[s + 'ForeArm'], 0, -.25, 0); }
  return { root, gs: { bones: B } };
}
const hand = (H, s) => H.gs.bones[s + 'Hand'].getWorldPosition(new THREE.Vector3());

test('the pose waits for a won kill, a moment, and a free hunter; the bow goes up in the bow hand', () => {
  const P = { state: 'idle' };
  assert.equal(victoryWant(false, 5, P), 0); assert.equal(victoryWant(true, VICTORY.delay - .1, P), 0);
  assert.equal(victoryWant(true, VICTORY.delay, P), 1); assert.equal(victoryWant(true, 5, { state: 'atk', cur: {} }), 0);
  assert.equal(victoryArm('bow'), 'Left'); assert.equal(victoryArm('gs'), 'Right'); assert.equal(victoryArm('kt'), 'Right');
});

test('the weapon hand rises above the head on its own side, and clearing restores the pose exactly', () => {
  const H = rig(); H.root.updateMatrixWorld(true);
  const raw = Object.fromEntries(Object.entries(H.gs.bones).map(([k, b]) => [k, b.quaternion.clone()])), h0 = hand(H, 'Right');
  let w = 0; for (let i = 0; i < 90; i++) { clearVictory(H); w = settleVictory(H, { state: 'idle', weapon: 'gs' }, 1 / 30, true, 5); }
  H.root.updateMatrixWorld(true);
  const h1 = hand(H, 'Right'), head = H.gs.bones.Head.getWorldPosition(new THREE.Vector3());
  assert.ok(w > .95); assert.ok(h1.y > head.y && h1.y > h0.y + .4, `${h0.y} -> ${h1.y}`); assert.ok(h1.x < 0, 'right side (local -X)');
  assert.ok(hand(H, 'Left').y < 1.2, 'the other arm stays down');
  clearVictory(H); for (const [k, b] of Object.entries(H.gs.bones)) assert.ok(b.quaternion.angleTo(raw[k]) < 1e-9, k);
  for (let i = 0; i < 90; i++) { clearVictory(H); settleVictory(H, { state: 'idle', weapon: 'bow' }, 1 / 30, true, 5); }
  H.root.updateMatrixWorld(true); assert.ok(hand(H, 'Left').y > 1.6 && hand(H, 'Left').x > 0, 'bow hand up on the left');
  clearVictory(H); for (let i = 0; i < 90; i++) { clearVictory(H); w = settleVictory(H, { state: 'idle', weapon: 'bow' }, 1 / 30, false, 0); } assert.equal(w, 0, 'eases away when the hunt is not won');
});

test('game.js clears it with the other overlays and poses after the wound', () => {
  const src = readFileSync(new URL('../js/game.js', import.meta.url), 'utf8');
  assert.match(src, /(this\.leanClear\?\.\(H\); )?this\.victoryClear\?\.\(H\); clearWound\(H\); clearLook\(H\); clearEase\(H\);/);
  assert.match(src, /settleWound\(H,p,dt,this\.reducedMotion,this\.clock\); (this\.leanPose\?\.\(H,p,dt\); )?this\.victoryPose\?\.\(H,p,dt\);/);
});
