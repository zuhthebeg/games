// Hammer sweep (A then B, 2026-12-21): the body whirls one turn instead of the plain side swing.
import test from 'node:test'; import assert from 'node:assert/strict';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
const { WTYPES } = await import('../js/data.js');
const { hammerSweepTurn, hammerPose, SWEEP } = await import('../js/hammer-motion.js');
const a = WTYPES.hm.combo.moves[4];
test('the sweep is the whirl branch of the hammer', () => { assert.equal(a.sw, 'spin'); assert.equal(a.branch, 'sweep'); });
test('the root winds back, crosses the front at the hit and finishes one whole turn', () => {
  assert.ok(Math.abs(hammerSweepTurn(a, 0)) < 1e-12);
  assert.ok(hammerSweepTurn(a, a.h0 * .5) < 0, 'winds back first');
  assert.ok(Math.abs(hammerSweepTurn(a, a.h0) - SWEEP.front) < 1e-9, 'head in front at the hit');
  assert.ok(Math.abs(hammerSweepTurn(a, a.h1) - Math.PI * 2) < 1e-9); assert.equal(hammerSweepTurn(a, a.dur), Math.PI * 2);
  let last = -Infinity; for (let t = a.h0 * .5; t <= a.h1; t += 1 / 120) { const v = hammerSweepTurn(a, t); assert.ok(v >= last - 1e-9, 't=' + t); last = v; }
  assert.equal(hammerSweepTurn(WTYPES.hm.light[0], .3), 0, 'other blows do not turn');
});
test('during the whirl the head is held out at arm\'s length to the right', () => {
  const mid = hammerPose({ state: 'atk', cur: a, t: (a.h0 + a.h1) / 2, combo: 4 });
  assert.ok(mid.d[1] > .9, 'head points out to the right'); assert.ok(mid.g[1] > .3);
  const side = hammerPose({ state: 'atk', cur: WTYPES.hm.light[0], t: (WTYPES.hm.light[0].h0 + WTYPES.hm.light[0].h1) / 2, combo: 0 });
  assert.ok(side.d[1] < 0, 'light 1 still sweeps across to the left');
});
