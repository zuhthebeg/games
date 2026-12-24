import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const { ROLL_DUST, rollBeats, beatSpot } = await import('../js/roll-dust.js');

test('a roll kicks up dust three times: push-off, shoulder, landing, each once', () => {
  let prev = -1, hits = [];
  for (let t = 0; t <= .62; t += 1 / 60) { hits.push(...rollBeats(prev, t)); prev = t; }
  assert.deepEqual(hits.map((b) => b.t), ROLL_DUST.beats.map((b) => b.t));
  assert.ok(ROLL_DUST.beats[2].n > ROLL_DUST.beats[1].n, 'the landing is the biggest');
});

test('the push-off puff lands behind the hunter along the roll', () => {
  const f = beatSpot({ x: 0, z: 0, yaw: 0 }, ROLL_DUST.beats[0]);
  assert.ok(f.z < 0 && Math.abs(f.x) < 1e-9);
});

test('game.js puffs from stepDust, for every rolling hunter but not the dive', () => {
  const src = readFileSync(new URL('../js/game.js', import.meta.url), 'utf8');
  assert.match(src, /this\.rollDust\?\.\(H, p\);\n  \}/);
  assert.match(src, /if \(p\.state !== 'roll' \|\| p\.dv\) \{ H\.rollT = -1; return; \}/);
});
