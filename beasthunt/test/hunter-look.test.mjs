import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// three is a bare import; the pure parts are read without it.
const src = readFileSync(new URL('../js/hunter-look.js', import.meta.url), 'utf8');
const pure = src.replace(/^import .*$/m, '').replace(/^const qa[\s\S]*$/m, '').replace(/export /g, '');
const { LOOK, lookAngles, canLook } = new Function(pure + '\nreturn { LOOK, lookAngles, canLook };')();

test('the head turns toward a monster to the side, within limits, and never round to the back', () => {
  // Body faces +z (yaw 0); monster to the right (+x) and ahead.
  const r = lookAngles(0, 1.6, 0, 0, 5, 1.6, 5);
  assert.ok(Math.abs(r.yaw - Math.PI / 4) < 1e-6);
  const far = lookAngles(0, 1.6, 0, 0, 10, 1.6, 0.1);
  assert.equal(far.yaw, LOOK.yaw, 'clamped');
  assert.equal(lookAngles(0, 1.6, 0, 0, 10, 1.6, .1, true).yaw, LOOK.walkYaw, 'less while walking');
  assert.deepEqual(lookAngles(0, 1.6, 0, 0, 0, 1.6, -5), { yaw: 0, pitch: 0 }, 'behind: no turn');
  assert.ok(lookAngles(0, 1.6, 0, 0, 0, 8, 4).pitch > 0 && lookAngles(0, 1.6, 0, 0, 0, 8, 4).pitch <= LOOK.up, 'tall head: look up');
});

test('only a free hunter looks; the game clears and applies it around the hunter pose (view only)', () => {
  assert.equal(canLook({ state: 'idle' }), true);
  assert.equal(canLook({ state: 'atk', cur: {} }), false);
  assert.equal(canLook({ state: 'roll' }), false);
  const g = readFileSync(new URL('../js/game.js', import.meta.url), 'utf8');
  assert.match(g, /clearLook\(H\); clearEase\(H\);/);
  assert.match(g, /settleLook\(H,p,this\.lookTarget\?\.\(\)/);
  assert.doesNotMatch(readFileSync(new URL('../js/sim.js', import.meta.url), 'utf8'), /hunter-look/);
});
