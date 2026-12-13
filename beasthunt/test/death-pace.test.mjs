import test from 'node:test';
import assert from 'node:assert/strict';
import { deathPace, FALL } from '../js/death-pace.js';

test('death pace skips a slow wind-up and reaches the floor hit within FALL seconds', () => {
  // Mowu-like clip: still until .6s, falls to the floor at 2.0s, settles after.
  const h = t => t < .6 ? 1.28 : t < 2 ? 1.28 - (t - .6) / 1.4 * .83 : .7;
  const p = deathPace(h, 4.6);
  assert.ok(p.hit <= FALL + 1e-9);
  assert.ok(p.time(0) > .4 && p.time(0) < .65, 'wind-up skipped');
  assert.ok(Math.abs(h(p.time(p.hit)) - .45) < .12, 'body is at the floor when the hit lands');
  assert.ok(p.time(10) < 4.6, 'clamped to the clip');
  for (let t = 0; t < 4; t += .05) assert.ok(p.time(t + .05) >= p.time(t), 'monotonic');
});

test('a clip that never falls plays at its own speed', () => {
  const p = deathPace(() => 1, 3);
  assert.equal(p.time(1.2), 1.2);
});

test('game lands the body when the skinned clip meets the floor', async () => {
  const fs = await import('node:fs');
  const game = fs.readFileSync(new URL('../js/game.js', import.meta.url), 'utf8');
  const actor = fs.readFileSync(new URL('../js/monster-actor.js', import.meta.url), 'utf8');
  assert.match(game, /air: this\.G\?\.motion\?\.deathHit \|\| DEATH\.air/);
  assert.match(actor, /w\.pace\.time\(/);
});
