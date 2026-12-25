import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
const { WTYPES } = await import('../js/data.js');
const { dbMoveName, dbStep, dbPathU } = await import('../js/db-dance.js');
const q = WTYPES.db.combo.moves[3];

test('dual-blade B from neutral is its own double thrust, not light 1 again', () => {
  assert.equal(q.branch, 'quick'); assert.equal(q.sw, 'h', 'sim data unchanged');
  assert.equal(dbMoveName({ weapon: 'db', state: 'atk', cur: q, combo: 3 }), 'dbThrust');
  assert.equal(dbMoveName({ weapon: 'db', state: 'atk', cur: WTYPES.db.light[0], combo: 0 }), 'h');
  assert.equal(dbMoveName({ weapon: 'kt', state: 'atk', cur: WTYPES.kt.combo.moves[3], combo: 3 }) === 'dbThrust', false, 'katana keeps its own');
  const hit = dbStep('dbThrust', dbPathU({ cur: q, t: (q.h0 + q.h1) / 2 }));
  assert.ok(hit.step > .3 && hit.fwd > .18, 'deep lunge on the thrust');
});

test('the thrust lands with streaks along the stab, not the side-cut marks', () => {
  const g = fs.readFileSync(new URL('../js/game.js', import.meta.url), 'utf8');
  assert.match(g, /const thrust = p\.combo === 3 && !p\.cur\?\.dance( && !rise)?;/);
});
