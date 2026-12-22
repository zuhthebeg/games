import test from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
const THREE = await import('three');
const { WOUND, woundLevel, woundBend, settleWound, clearWound } = await import('../js/hunter-wound.js');

const P = (hp, extra = {}) => ({ hp, maxHp: 100, state: 'idle', ...extra });

test('wound level starts below 35% health and is full at 12%', () => {
  assert.equal(woundLevel(P(50)), 0);
  assert.equal(woundLevel(P(35)), 0);
  assert.ok(woundLevel(P(25)) > .3 && woundLevel(P(25)) < .6);
  assert.equal(woundLevel(P(12)), 1);
  assert.equal(woundLevel(P(5)), 1);
  assert.equal(woundLevel(P(0)), 0, 'fainted');
  assert.equal(woundLevel(P(10, { state: 'dead' })), 0);
});

test('the bend hunches forward, breathes faster when worse, sways only while walking', () => {
  assert.deepEqual(woundBend(0, 1), { pitch: 0, roll: 0 });
  const still = woundBend(1, .3), walk = woundBend(1, .3, true);
  assert.ok(still.pitch > WOUND.hunch - WOUND.breath - 1e-9);
  assert.equal(still.roll, 0); assert.notEqual(walk.roll, 0);
  const r = woundBend(1, .3, true, true); assert.equal(r.roll, 0); assert.equal(r.pitch, WOUND.hunch, 'reduced motion: hunch only');
});

function rig() {
  const bones = {}; for (const n of ['Spine', 'Spine1', 'Spine2']) bones[n] = new THREE.Bone();
  return { root: new THREE.Group(), gs: { bones } };
}

test('settling bends the spine only while free, and clearing restores the pose exactly', () => {
  const H = rig(), sp = H.gs.bones.Spine, raw = sp.quaternion.clone();
  for (let i = 0; i < 60; i++) { clearWound(H); settleWound(H, P(8), 1 / 30, false, i / 30); }
  assert.ok(H.wound.w > .9);
  assert.ok(sp.quaternion.angleTo(raw) > .05, 'bent');
  clearWound(H); assert.ok(sp.quaternion.angleTo(raw) < 1e-9, 'restored');
  for (let i = 0; i < 90; i++) { clearWound(H); settleWound(H, P(8, { state: 'atk', cur: {} }), 1 / 30); }
  assert.ok(H.wound.w < .02, 'eases off during an attack');
  clearWound(H); assert.ok(sp.quaternion.angleTo(raw) < 1e-9);
});
