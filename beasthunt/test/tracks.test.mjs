import test from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
const THREE = await import('three');
const { TRACK, nextPrint, BeastTracks } = await import('../js/tracks.js');

test('a print every stride, alternating sides at the leg spread; none in the air or without legs', () => {
  const m = { x: 0, z: 0, yaw: 0, y: 0, state: 'walk' };
  const a = nextPrint(null, m, 1, 1, 1); assert.ok(Math.abs(a.x - 1) < 1e-9 && Math.abs(a.z) < 1e-9);
  assert.equal(nextPrint({ x: 0, z: 0 }, { ...m, z: TRACK.stride * .5 }, 1, 1, 1), null, 'not yet a stride');
  const b = nextPrint({ x: 0, z: 0 }, { ...m, z: TRACK.stride * 1.1 }, 1, 1, -1); assert.ok(b.x < 0, 'other side');
  assert.equal(nextPrint(null, { ...m, y: 2 }, 1, 1, 1), null, 'flying');
  assert.equal(nextPrint(null, m, 0, 1, 1), null, 'no legs');
  assert.equal(nextPrint(null, { ...m, state: 'dead' }, 1, 1, 1), null);
  assert.ok(Math.abs(nextPrint(null, m, 1, 2, 1).size - TRACK.size * 2) < 1e-9, 'scales with the beast');
});

test('prints fade and go, and never pile past the cap', () => {
  const scene = new THREE.Scene(), t = new BeastTracks(scene), m = { x: 0, z: 0, yaw: 0, y: 0 };
  for (let i = 0; i < 80; i++) { m.z += TRACK.stride * 1.05; t.update(m, 1, 1, 1 / 30, 3); }
  assert.ok(t.prints.length <= TRACK.max && t.prints.length > 20);
  for (let i = 0; i < (TRACK.life + 1) * 30; i++) t.update(m, 1, 1, 1 / 30, 0);
  assert.equal(t.prints.length, 0); assert.equal(scene.children.length, 0);
  t.dispose();
});
