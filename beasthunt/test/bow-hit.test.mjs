import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const { BOW_HIT, bowHitFeel, arrowYaw } = await import('../js/bow-hit.js');

test('sparks jet along the flight, from the shooter through the hit', () => {
  assert.ok(Math.abs(arrowYaw(0, 0, 0, 10)) < 1e-9);
  assert.ok(Math.abs(arrowYaw(0, 0, 10, 0) - Math.PI / 2) < 1e-9);
  assert.equal(arrowYaw(1, 1, 1, 1, .7), .7, 'overlap falls back to facing');
});

test('every arrow kicks a little; a weak spot harder; a charged arrow jets longer', () => {
  const n = bowHitFeel(), w = bowHitFeel(true), c = bowHitFeel(false, true);
  assert.ok(n.stop > 0 && n.shake > 0 && n.jets >= 4);
  assert.ok(w.stop > n.stop && w.shake > n.shake && w.jets > n.jets);
  assert.ok(c.sp > n.sp && c.jets > n.jets);
  assert.ok(n.stop < .03, 'quick shots stay quick');
  assert.match(readFileSync(new URL('../js/game.js', import.meta.url), 'utf8'), /charged = mv >= 1\.2;\n\s+this\.bowArrowHit\?\.\(e, p, y, charged\);/);
});
