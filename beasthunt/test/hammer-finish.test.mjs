import test from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
const { WTYPES } = await import('../js/data.js');
const { hammerPose, hammerMove } = await import('../js/hammer-motion.js');

const fin = WTYPES.hm.combo.moves[5];

test('B after the slam plays its own rising swing, not the slam again', () => {
  assert.equal(fin.sw, 'v', 'data move unchanged (sim and wire)');
  assert.equal(hammerMove({ cur: fin, combo: 5 }), 'golf');
  assert.equal(hammerMove({ cur: WTYPES.hm.light[2], combo: 2 }), 'v', 'the slam itself stays a slam');
  const slamHit = hammerPose({ state: 'atk', cur: WTYPES.hm.light[2], combo: 2, t: WTYPES.hm.light[2].h0 });
  const p = (t) => hammerPose({ state: 'atk', cur: fin, combo: 5, t });
  // Starts where the slam left the head: low and in front, not back on the shoulder.
  const s0 = p(0); assert.ok(s0.d[0] > .5 && s0.d[2] < 0, 'starts from the buried slam');
  // Loads low behind the right hip.
  const w = p(fin.h0 * .5); assert.ok(w.d[0] < 0 && w.d[2] < 0 && w.twist < -.3, 'drags back low behind');
  // Contact: the head swings forward and up, unlike the slam's downward hit.
  const h = p(fin.h0); assert.ok(h.d[0] > .5 && h.d[2] > .3 && slamHit.d[2] < 0, 'rising contact');
  // Wraps over the left shoulder.
  const f = p(fin.h1); assert.ok(f.d[1] < -.2 && f.twist > .5 && f.g[2] > 1.3, 'ends high on the left');
});

test('the rising finisher lands with the waist-high shock ring, not a floor crack', async () => {
  const { readFileSync } = await import('node:fs');
  const g = readFileSync(new URL('../js/game.js', import.meta.url), 'utf8');
  assert.match(g, /p\.cur\?\.sw === 'bat' \|\| hammerMove\(p\) === 'golf'/);
});
