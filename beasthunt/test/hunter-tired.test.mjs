import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
const THREE = await import('three');
const { TIRED, tiredWant, tiredHz, settleTired, clearTired } = await import('../js/hunter-tired.js');

function rig() {
  const B = {}, root = new THREE.Group(), mk = (n, parent, y) => { const b = new THREE.Bone(); b.name = n; b.position.set(0, y, 0); (parent || root).add(b); B[n] = b; return b; };
  mk('Spine', null, 1); mk('Spine1', B.Spine, .15); mk('Spine2', B.Spine1, .15); mk('Neck', B.Spine2, .2); mk('Head', B.Neck, .1);
  return { root, gs: { bones: B } };
}

test('low stamina tires a free hunter, with hysteresis; attacks and rolls are left alone', () => {
  assert.equal(tiredWant({ state: 'idle', st: 10 }), 1);
  assert.equal(tiredWant({ state: 'idle', st: 80 }), 0);
  assert.equal(tiredWant({ state: 'idle', st: 30 }, 0), 0, 'not yet tired');
  assert.equal(tiredWant({ state: 'idle', st: 30 }, 1), 1, 'stays tired until over the off line');
  assert.equal(tiredWant({ state: 'roll', st: 5 }), 0); assert.equal(tiredWant({ state: 'idle', st: 5, cur: {} }), 0);
  assert.ok(tiredHz(0) > tiredHz(TIRED.on), 'faster breaths with an empty bar');
});

test('the tired pose hunches forward and clearing restores the bones exactly', () => {
  const H = rig(), p = { state: 'idle', st: 5 }, raw = H.gs.bones.Spine1.quaternion.clone();
  for (let i = 0; i < 40; i++) { clearTired(H); settleTired(H, p, .05); }
  H.root.updateMatrixWorld(true);
  const head = H.gs.bones.Head.getWorldPosition(new THREE.Vector3());
  assert.ok(head.z > .03, 'head ahead of the hips: hunched forward');
  clearTired(H); assert.ok(H.gs.bones.Spine1.quaternion.angleTo(raw) < 1e-9);
});

test('game.js clears it first and poses it last in syncHunter', () => {
  const src = readFileSync(new URL('../js/game.js', import.meta.url), 'utf8');
  assert.match(src, /this\.tiredClear\?\.\(H\); this\.bounceClear\?\.\(H\);/);
  assert.match(src, /this\.bouncePose\?\.\(H\); this\.tiredPose\?\.\(H,p,dt\); (this\.breathPuff\?\.\(H,p,dt\); )?\} \}/);
});
