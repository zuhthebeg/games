import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
const { WTYPES } = await import('../js/data.js');
const { dbMoveName, ktStep, dbPathU } = await import('../js/db-dance.js');
const M = WTYPES.kt.combo.moves, name = (a, combo, weapon = 'kt') => dbMoveName({ weapon, state: 'atk', cur: a, combo });

test('katana B after the first cut is a thrust and after the second a wide sweep, not light cuts again', () => {
  assert.equal(M[3].branch, 'quick'); assert.equal(M[4].branch, 'sweep');
  assert.equal(M[3].sw, 'h2'); assert.equal(M[4].sw, 'h'); // sim data unchanged
  assert.equal(name(M[3], 3), 'ktThrust'); assert.equal(name(M[4], 4), 'ktSweep');
  assert.equal(name(WTYPES.kt.light[0], 0), 'h'); assert.equal(name(WTYPES.kt.light[1], 1), 'returnCut');
  assert.equal(name(M[5], 5), 'ktFinish');
  assert.notEqual(name(WTYPES.db.combo.moves[4], 4, 'db'), 'ktSweep', 'dual blades keep theirs');
});

test('both step in through the hit and come back to rest', () => {
  for (const [n, a] of [['ktThrust', M[3]], ['ktSweep', M[4]]]) {
    const hit = ktStep(n, dbPathU({ cur: a, t: (a.h0 + a.h1) / 2 }));
    assert.ok(hit.step >= .25 && hit.step <= .5 && hit.fwd > .1 && hit.fwd < hit.step, n);
    for (const u of [0, 1]) assert.equal(+ktStep(n, u).step.toFixed(6), 0, n);
  }
  assert.ok(ktStep('ktThrust', .5).step > ktStep('ktSweep', .5).step, 'the thrust lunges deepest');
});

test('the hits read as a stab and a sweep', () => {
  const g = fs.readFileSync(new URL('../js/game.js', import.meta.url), 'utf8');
  assert.match(g, /const tsuki=chain&&p\.combo===3, sweep=chain&&p\.combo===4;/);
});
