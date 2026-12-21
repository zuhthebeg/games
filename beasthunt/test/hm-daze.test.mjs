import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DAZE, dazeStars, dazeSpin, dazeAlpha, dazeHitFeel } from '../js/hm-daze.js';

test('stars count the knockout meter in thirds', () => {
  assert.equal(dazeStars(0, 100), 0);
  assert.equal(dazeStars(5, 100), 1);
  assert.equal(dazeStars(40, 100), 2);
  assert.equal(dazeStars(70, 100), 3);
  assert.equal(dazeStars(150, 100), 3);
  assert.equal(dazeStars(10, 0), 0);
});

test('stars spin faster near the knockout and fade after the last head blow', () => {
  assert.ok(dazeSpin(1) > dazeSpin(0));
  assert.equal(dazeAlpha(0), 1);
  assert.equal(dazeAlpha(DAZE.show - .1), 1);
  assert.ok(dazeAlpha(DAZE.show + DAZE.fade / 2) > 0 && dazeAlpha(DAZE.show + DAZE.fade / 2) < 1);
  assert.equal(dazeAlpha(DAZE.show + DAZE.fade + .1), 0);
  assert.ok(dazeHitFeel(.9).ring > dazeHitFeel(.1).ring);
});

test('the hammer hit feel marks head blows and the frame draws the stars (view only)', () => {
  const g = readFileSync(new URL('../js/game.js', import.meta.url), 'utf8');
  assert.match(g, /this\.dazeHit\?\.\(\);/);
  assert.match(g, /this\.dazeView\?\.\(dt\);/);
  const sim = readFileSync(new URL('../js/sim.js', import.meta.url), 'utf8');
  assert.doesNotMatch(sim, /hm-daze/);
});
