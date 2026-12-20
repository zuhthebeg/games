// Lance thrusts (2026-12-21): the shield-side foot steps in and the hips follow,
// so the body drives the point, not the arm alone.
import test from 'node:test'; import assert from 'node:assert/strict';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
const { WTYPES } = await import('../js/data.js');
const { lancePose } = await import('../js/lance-motion.js');
const at = (a, t) => lancePose({ state: 'atk', cur: a, t });
test('each thrust steps in and carries the hips forward at the reach', () => {
  for (const a of WTYPES.ln.light) {
    const cock = at(a, a.h0 * .99), reach = at(a, a.h1), rest = lancePose({ state: 'idle' });
    assert.ok(reach.step > cock.step && reach.fwd > cock.fwd, a.sw);
    assert.ok(reach.fwd >= .1 && reach.step <= .45 && reach.fwd < reach.step, a.sw + ' hips trail the front foot');
    assert.equal(rest.fwd ?? 0, 0); assert.equal(rest.step ?? 0, 0);
  }
});
test('the deeper second thrust steps further than the first', () => {
  const [t1, t2] = WTYPES.ln.light; assert.ok(at(t2, t2.h1).step > at(t1, t1.h1).step);
});
test('blends in and out of a thrust start and end at rest without a pop', () => {
  const a = WTYPES.ln.light[0];
  const start = at(a, 0), end = at(a, a.dur);
  assert.ok(Math.abs(start.step) < 1e-9 && Math.abs(start.fwd) < 1e-9);
  assert.ok(Math.abs(end.step) < .02 && Math.abs(end.fwd) < .02);
  for (let t = 0; t < a.dur; t += 1 / 60) { const p = at(a, t), q = at(a, t + 1 / 60); assert.ok(Math.abs(q.step - p.step) < .08, 't=' + t); }
});
test('guard, charge, dash and shell shot keep their stance (no step)', () => {
  assert.equal(lancePose({ state: 'guard', t: 1 }).step ?? 0, 0);
  assert.equal(lancePose({ state: 'charge', t: 1 }).step ?? 0, 0);
  const shot = WTYPES.ln.combo.moves[3]; assert.ok(shot.shell); assert.equal(at(shot, shot.h0).step ?? 0, 0);
});
