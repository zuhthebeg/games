import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const { hmLightFeel, hmJetYaws, HM_LIGHT } = await import('../js/hm-feel.js');

test('each normal blow has its own feel; charged, bat, sweep and finisher keep theirs', () => {
  assert.equal(hmLightFeel('h', 0), HM_LIGHT.h);
  assert.equal(hmLightFeel('h2', 1), HM_LIGHT.h2);
  assert.equal(hmLightFeel('v', 2), HM_LIGHT.v);
  assert.equal(hmLightFeel('heavy', -1), null); assert.equal(hmLightFeel('bat', -2), null);
  assert.equal(hmLightFeel('spin', 3), null); assert.equal(hmLightFeel('v', 5), null);
});

test('debris goes the way the hammer swung', () => {
  const left = hmJetYaws(HM_LIGHT.h.jets[0], 0); assert.ok(left.every((a) => Math.abs(Math.sin(a) - 1) < 1e-9), 'side swing flings to the left (+x)');
  assert.ok(HM_LIGHT.h2.jets[0].up > 5 && Math.abs(HM_LIGHT.h2.roll - Math.PI / 2) < .3, 'uppercut goes up, streak upright');
  const all = hmJetYaws(HM_LIGHT.v.jets[0], 0); assert.equal(all.length, HM_LIGHT.v.jets[0].n);
  const sx = all.reduce((s, a) => s + Math.sin(a), 0), sz = all.reduce((s, a) => s + Math.cos(a), 0);
  assert.ok(Math.hypot(sx, sz) < 1e-9, 'slam blows out all round');
  assert.ok(HM_LIGHT.v.stop > HM_LIGHT.h.stop && HM_LIGHT.v.shake > HM_LIGHT.h2.shake, 'slam stops hardest');
  assert.match(readFileSync(new URL('../js/game.js', import.meta.url), 'utf8'), /this\.dazeHit\?\.\(\);\n\s+this\.hmLightHit\?\.\(e, p, y\);/);
});
