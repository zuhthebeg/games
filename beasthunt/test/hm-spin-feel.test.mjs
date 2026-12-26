import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
const { HM_SPIN, hmSpinFeel, hmSpinYaw, hmLightFeel } = await import('../js/hm-feel.js');

test('spin contacts grow with how long the hammer has spun, the ring only near full', () => {
  const a = hmSpinFeel(0), b = hmSpinFeel(.6), c = hmSpinFeel(1.2), d = hmSpinFeel(5);
  for (const k of ['n', 'sp', 'len', 'shake', 'fov', 'stop']) { assert.ok(a[k] < b[k] && b[k] < c[k], k); assert.equal(c[k], d[k], k); }
  assert.equal(a.ring, false); assert.equal(c.ring, true); assert.ok(c.stop <= .03, 'the whirl keeps flowing');
  assert.equal(hmSpinFeel(-1).f, 0); assert.ok(Math.abs(hmSpinFeel(.6).f - .5) < 1e-9);
});

test('grit slings to the hunter\'s left of the line to the hit (the whirl turns left)', () => {
  const p = { x: 0, z: 0 }, ahead = { x: 0, z: 3 };
  assert.ok(Math.abs(hmSpinYaw(p, ahead) - Math.PI / 2) < 1e-9);
  assert.equal(hmLightFeel('heavy', -1), null, 'the light-chain feel stays out of it');
  assert.ok(HM_SPIN.roll < .2, 'a flat streak');
});

test('the game uses it only for contacts made while charging, and drops the generic stop there', () => {
  const g = fs.readFileSync(new URL('../js/game.js', import.meta.url), 'utf8');
  assert.match(g, /this\.hmLightHit\?\.\(e, p, y\);\n\s*this\.hmSpinHit\?\.\(e, p, y\);/);
  assert.match(g, /if \(p\.state !== 'charge' \|\| typeof hmSpinFeel !== 'function'\) return;/);
  assert.match(g, /bat \? \.14 : big \? \.07 : p\.state === "charge" \? 0 : \.035/);
});
