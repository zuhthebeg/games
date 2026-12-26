import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
await import('three');
const { FLINCH, flinchEnv, flinchDir, flinchWant } = await import('../js/hunter-flinch.js');

test('the throw rises fast, peaks, and is gone when the stagger ends', () => {
  assert.equal(flinchEnv(0), 0); assert.equal(flinchEnv(FLINCH.peak), 1);
  assert.ok(flinchEnv(.3) > 0 && flinchEnv(.3) < .5); assert.equal(flinchEnv(FLINCH.dur), 0); assert.equal(flinchEnv(-1), 0);
});

test('the push direction is read in the hunter frame (yaw 0 faces +Z, right is -X)', () => {
  const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} vs ${b}`);
  let d = flinchDir(0, -5, 0); near(d.back, 1); near(d.side, 0);   // pushed backward: blow in front
  d = flinchDir(0, 5, 0); near(d.back, -1);                           // pushed forward: blow from behind
  d = flinchDir(-5, 0, 0); near(d.side, 1); near(d.back, 0);         // pushed to its right
  d = flinchDir(0, 5, Math.PI); near(d.back, 1);                      // turned around, same push is now backward
  assert.deepEqual(flinchDir(0, 0, 1), { back: 1, side: 0 });
});

test('front blows lean the body back, side blows lean it with the push, only while staggered', () => {
  const at = { state: 'hit', t: FLINCH.peak };
  assert.ok(flinchWant({ ...at, kbx: 0, kbz: -6 }, 0).pitch < 0);
  assert.ok(flinchWant({ ...at, kbx: 0, kbz: 6 }, 0).pitch > 0);
  assert.ok(flinchWant({ ...at, kbx: -6, kbz: 0 }, 0).roll > 0);
  assert.ok(flinchWant({ ...at, kbx: 6, kbz: 0 }, 0).roll < 0);
  assert.equal(flinchWant({ ...at, state: 'idle' }, 0), null);
  assert.equal(flinchWant({ state: 'hit', t: 1 }, 0), null);
});

test('game.js clears the flinch with the other overlays and poses it last', () => {
  const src = readFileSync(new URL('../js/game.js', import.meta.url), 'utf8');
  assert.match(src, /this\.flinchClear\?\.\(H\); this\.braceClear\?\.\(H\);/);
  assert.match(src, /this\.bracePose\?\.\(H,p,dt\); this\.flinchPose\?\.\(H,p\); (this\.bouncePose\?\.\(H\); )?(this\.tiredPose\?\.\(H,p,dt\); )?(this\.breathPuff\?\.\(H,p,dt\); )?\} \}/);
  assert.match(src, /flinchPose\(H, p\) \{ if \(typeof settleFlinch === 'function'/);
});
