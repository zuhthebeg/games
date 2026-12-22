import test from 'node:test';
import assert from 'node:assert/strict';
const { PARRY, parryClash } = await import('../js/kt-parry.js');

test('the clash sits between the hunter and the blow, at chest height', () => {
  const f = parryClash(0, 0, 0, 10, 2);
  assert.ok(Math.abs(f.x) < 1e-9 && Math.abs(f.z - PARRY.reach) < 1e-9 && f.y === PARRY.y);
  const g = parryClash(1, 1, 6, 1); assert.ok(Math.abs(g.x - (1 + PARRY.reach)) < 1e-9 && Math.abs(g.z - 1) < 1e-9);
});

test('with no blow source it uses the facing; streaks cross and sparks fly to both sides', () => {
  const f = parryClash(0, 0, undefined, undefined, Math.PI / 2);
  assert.ok(Math.abs(f.x - PARRY.reach) < 1e-9);
  assert.equal(f.streaks.length, 2); assert.equal(f.streaks[0].roll, -f.streaks[1].roll);
  const side = (a) => Math.sin(a - f.toward);
  assert.ok(side(f.jets[0]) > .5 && side(f.jets[1]) < -.5, 'one jet each side');
  assert.ok(f.stop > .07 && f.shake > .15, 'harder than a dodge (.15 shake)');
});
