import test from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
const THREE = await import('three');
const { BIRDS, birdSpots, scareFrom, flockStep, birdPose, BirdFlocks } = await import('../js/birds.js');
import { readFileSync } from 'node:fs';

test('three flocks per live hunting ground, none in practice, clear of the starts', () => {
  const s = birdSpots({ id: 'q1', arena: 50 }); assert.equal(s.length, 3);
  for (const f of s) { assert.ok(Math.hypot(f.x, f.z + 30) > 8, 'hunter start'); assert.ok(Math.hypot(f.x, f.z - 12) > 10, 'beast start'); assert.ok(Math.hypot(f.x, f.z) < 30); }
  assert.deepEqual(birdSpots({ id: 'practice', arena: 50 }), []); assert.deepEqual(birdSpots({ id: 'q2' }), []);
  assert.equal(birdSpots({ id: 'q1', arena: 50 }), s, 'cached');
});

test('a roar, a charge, a near beast or a running hunter scares; a far idle beast or a still hunter a few m off does not', () => {
  const f = { x: 0, z: 0 };
  assert.ok(scareFrom(f, { x: 15, z: 0, state: 'roar' }, []));
  assert.ok(scareFrom(f, { x: 10, z: 0, state: 'walk', spd: 8 }, []));
  assert.ok(scareFrom(f, { x: 6, z: 0, state: 'walk', spd: 2 }, []));
  assert.equal(scareFrom(f, { x: 6, z: 0, state: 'idle', spd: 0 }, []), null);
  assert.equal(scareFrom(f, { x: 30, z: 0, state: 'roar' }, []), null);
  assert.equal(scareFrom(f, { x: 5, z: 0, state: 'roar', dead: true }, []), null);
  assert.ok(scareFrom(f, null, [{ x: 3, z: 0, moving: true }]));
  assert.equal(scareFrom(f, null, [{ x: 3, z: 0, moving: false }]), null);
  assert.ok(scareFrom(f, null, [{ x: 1.5, z: 0, moving: false }]));
});

test('flock flies away from the scare, is gone, glides back and lands', () => {
  const f = { x: 0, z: 0 }, s = { phase: 'sit', t: 0, a: 0 };
  flockStep(s, { x: 0, z: -5 }, f, .1); assert.equal(s.phase, 'fly'); assert.ok(Math.abs(s.a) < 1e-9, 'away = +z');
  s.t = 1; const p = birdPose(s, 0, 0, 0, 0); assert.ok(p.y > 2 && p.z > 3, 'up and away');
  flockStep(s, null, f, BIRDS.fly); assert.equal(s.phase, 'gone'); assert.equal(birdPose(s, 0, 0, 0), null);
  flockStep(s, null, f, BIRDS.back); assert.equal(s.phase, 'land');
  const a = birdPose(s, 2, 0, 0); s.t = BIRDS.land * .99; const b = birdPose(s, 2, 0, 0); assert.ok(a.y > b.y && b.y < .1);
  flockStep(s, null, f, .1); assert.equal(s.phase, 'sit');
  flockStep(s, null, f, .1); assert.equal(s.phase, 'sit');
});

test('view hides gone birds and counts scares; game.js ticks it after the field goal', () => {
  const sc = new THREE.Scene(), v = new BirdFlocks(sc, 'snow', birdSpots({ id: 'q1', arena: 50 }));
  assert.equal(v.birds.length, 3 * BIRDS.n);
  const f = v.spots[0]; v.update({ x: f.x + 5, z: f.z, state: 'roar' }, [], 0, .016); assert.equal(v.state[0].phase, 'fly'); assert.ok(v.scares >= 1);
  for (let i = 0; i < 400; i++) v.update(null, [], i * .016, .016);
  assert.ok(v.birds.filter((o) => o.k === 0).every((o) => !o.b.visible)); assert.ok(v.birds.filter((o) => o.k === 1).every((o) => o.b.visible)); v.dispose();
  const src = readFileSync(new URL('../js/game.js', import.meta.url), 'utf8');
  assert.match(src, /this\.trackBeast\?\.\(dt\); this\.fieldTick\?\.\(\); this\.birdsTick\?\.\(dt\);/);
  assert.match(src, /birdsTick\(dt\) \{\n\s+const B = this\.birdsV/);
});
