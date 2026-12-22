import test from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
const THREE = await import('three');
const { STICK, stickPose, glanceVel, StuckArrows } = await import('../js/arrow-stick.js');

test('the shaft points along the flight and a set length sits inside the hit', () => {
  const s = stickPose(0, 1.35, 0, 0, 1.35, 10);
  assert.deepEqual(s.dir, [0, 0, 1]);
  assert.ok(Math.abs(s.at[2] - (10 - (STICK.len / 2 - STICK.sink))) < 1e-9);
  const w = stickPose(0, 1.35, 0, 0, 1.35, 10, true);
  assert.ok(w.at[2] > s.at[2], 'a weak-spot hit sinks deeper');
  const v = glanceVel([0, 0, 1]); assert.ok(v[2] < 0 && v[1] > 0, 'a glance flips back and up');
});

test('a stuck arrow rides with the beast, works loose after its life and is gone after the fall', () => {
  const scene = new THREE.Scene(), root = new THREE.Group(); scene.add(root);
  const sa = new StuckArrows(scene), a = sa.add(root, { x: 0, y: 1.35, z: 0 }, { x: 0, y: 1.2, z: 6 });
  assert.equal(a.g.parent, root);
  const before = a.g.getWorldPosition(new THREE.Vector3()); root.position.x += 3; root.updateMatrixWorld(true);
  assert.ok(Math.abs(a.g.getWorldPosition(new THREE.Vector3()).x - before.x - 3) < 1e-6, 'moves with the beast');
  for (let t = 0; t < STICK.life + .05; t += .05) sa.update(.05);
  assert.equal(a.g.parent, scene, 'loose after its life');
  for (let t = 0; t < STICK.fall + .1; t += .05) sa.update(.05);
  assert.equal(sa.list.length, 0); assert.equal(a.g.parent, null);
});

test('a glancing hit never sticks and is gone within a second and a half', () => {
  const scene = new THREE.Scene(), root = new THREE.Group(); scene.add(root);
  const sa = new StuckArrows(scene), a = sa.add(root, { x: 0, y: 1.35, z: 0 }, { x: 0, y: 1.2, z: 6 }, true);
  assert.equal(a.g.parent, scene);
  for (let t = 0; t < 1.5; t += .05) sa.update(.05);
  assert.equal(sa.list.length, 0);
});

test('at most STICK.max arrows at once', () => {
  const scene = new THREE.Scene(), root = new THREE.Group(); scene.add(root);
  const sa = new StuckArrows(scene);
  for (let i = 0; i < STICK.max + 5; i++) sa.add(root, { x: 0, y: 1.35, z: 0 }, { x: i * .1, y: 1.2, z: 6 });
  assert.ok(sa.list.length <= STICK.max);
  sa.dispose(); assert.equal(sa.list.length, 0);
});
