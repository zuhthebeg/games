import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
const THREE = await import('three');
const { BRACE, braceArm, braceWant, settleBrace, clearBrace } = await import('../js/hunter-brace.js');

// A tiny rig: spine up the Y axis, arms hanging down at the sides; the hunter faces +Z.
function rig() {
  const B = {}, mk = (n, parent, x, y, z) => { const b = new THREE.Bone(); b.name = n; b.position.set(x, y, z); (parent || root).add(b); B[n] = b; return b; };
  const root = new THREE.Group();
  mk('Spine', null, 0, 1, 0); mk('Spine1', B.Spine, 0, .15, 0); mk('Spine2', B.Spine1, 0, .15, 0); mk('Neck', B.Spine2, 0, .2, 0); mk('Head', B.Neck, 0, .1, 0);
  for (const [s, x] of [['Right', -.2], ['Left', .2]]) { mk(s + 'Arm', B.Spine2, x, .15, 0); mk(s + 'ForeArm', B[s + 'Arm'], 0, -.28, 0); mk(s + 'Hand', B[s + 'ForeArm'], 0, -.25, 0); }
  return { root, gs: { bones: B } };
}
const hand = (H, s) => H.gs.bones[s + 'Hand'].getWorldPosition(new THREE.Vector3());



test('a free hunter braces only while a beast within reach roars', () => {
  const p = { x: 0, z: 0, state: 'idle' };
  assert.equal(braceWant({ state: 'roar', x: 0, z: 10 }, p), 1);
  assert.equal(braceWant({ state: 'atk', x: 0, z: 10 }, p), 0);
  assert.equal(braceWant({ state: 'roar', x: 0, z: BRACE.reach + 1 }, p), 0);
  assert.equal(braceWant({ state: 'roar', x: 0, z: 5 }, { ...p, state: 'atk' }), 0, 'an attack plays on untouched');
  assert.equal(braceWant({ state: 'roar', x: 0, z: 5 }, { ...p, cur: {} }), 0);
  assert.equal(braceWant(null, p), 0);
});

test('the empty hand covers the face, so the bow stays in the bow hand', () => {
  assert.equal(braceArm('bow'), 'Right');
  for (const w of ['gs', 'db', 'hm', 'ln', 'kt']) assert.equal(braceArm(w), 'Left');
});

test('the free hand comes up in front of the face, and clearing restores the pose exactly', () => {
  const H = rig(), p = { x: 0, z: 0, state: 'idle', weapon: 'gs' }, m = { state: 'roar', x: 0, z: 8 };
  H.root.updateMatrixWorld(true); const rest = hand(H, 'Left').clone(), raw = H.gs.bones.LeftArm.quaternion.clone();
  assert.equal(settleBrace(H, p, m, 1, true), 1); H.root.updateMatrixWorld(true);
  const up = hand(H, 'Left'), head = H.gs.bones.Head.getWorldPosition(new THREE.Vector3());
  assert.ok(up.y > rest.y + .35 && up.y > head.y - .25, 'hand near face height');
  assert.ok(up.z > .1, 'hand in front of the body');
  assert.ok(up.x < rest.x, 'forearm crosses toward the middle');
  clearBrace(H); assert.ok(H.gs.bones.LeftArm.quaternion.angleTo(raw) < 1e-9);
  assert.equal(settleBrace(H, p, { ...m, state: 'idle' }, 1, true), 0);
});

test('game.js clears the brace first and poses it last in syncHunter', () => {
  const src = readFileSync(new URL('../js/game.js', import.meta.url), 'utf8');
  assert.match(src, /this\.braceClear\?\.\(H\); this\.leanClear\?\.\(H\);/);
  assert.match(src, /this\.stepDust\?\.\(H,p,dt\); this\.bracePose\?\.\(H,p,dt\); (this\.flinchPose\?\.\(H,p\); )?(this\.bouncePose\?\.\(H\); )?(this\.tiredPose\?\.\(H,p,dt\); )?(this\.breathPuff\?\.\(H,p,dt\); )?\} \}/);
  assert.match(src, /bracePose\(H, p, dt\) \{ if \(typeof settleBrace === 'function'/);
});
