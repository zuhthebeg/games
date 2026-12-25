// Dual blades footwork (round 2026-12-21): the foot of the cutting blade steps in through
// contact, the hips follow; the whirl and the flurry keep their feet; all return to rest.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
const { WTYPES } = await import('../js/data.js');
const { dbStep, DB_STEP, dbPathU, dbMoveName } = await import('../js/db-dance.js');
const W = WTYPES.db, name = (a, combo) => dbMoveName({ weapon: 'db', state: 'atk', cur: a, combo });
test('the light cuts step with the foot of the cutting blade', () => {
  assert.deepEqual(W.light.map((a, i) => name(a, i)), ['h', 'h2', 'v']);
  assert.equal(DB_STEP.h.foot, 'R'); assert.equal(DB_STEP.h2.foot, 'L'); assert.equal(DB_STEP.v.foot, 'R');
});
test('every stepping move peaks through its hit window with the hips trailing', () => {
  const moves = [...W.light.map((a, i) => [a, i]), [W.combo.moves[3], 3], [W.combo.moves[6], 6]];
  for (const [a, i] of moves) {
    const n = name(a, i), s = dbStep(n, dbPathU({ cur: a, t: (a.h0 + a.h1) / 2 })), w = dbStep(n, dbPathU({ cur: a, t: a.h0 * .3 }));
    assert.ok(s, n); assert.ok(s.step >= .18 && s.step <= .4, n + ' ' + s.step); assert.ok(s.step > w.step && s.fwd > w.fwd, n);
    assert.ok(s.fwd > .08 && s.fwd < s.step, n);
  }
});
test('the whirl and the flurry keep their feet; every step starts and ends at rest', () => {
  assert.equal(dbStep('spin', .5), null); assert.equal(name(W.combo.moves[4], 4), 'dbLow'); assert.equal(dbStep('dbLow', .5), null); assert.equal(name(W.combo.moves[5], 5), 'spin');
  for (const n of Object.keys(DB_STEP)) for (const u of [0, 1]) assert.equal(+dbStep(n, u).step.toFixed(6), 0, n);
  const src = fs.readFileSync(new URL('../js/db-dance.js', import.meta.url), 'utf8');
  assert.match(src, /p\.weapon === 'db' && !p\.cur\?\.dance \? dbStep\(name, u\)/);
  assert.match(src, /feet\[st\.foot === 'L' \? 0 : 1\]/);
});
