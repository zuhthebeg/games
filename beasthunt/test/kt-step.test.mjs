// Katana footwork (round 2026-12-21): the sword-side foot steps in through contact and the
// hips follow it forward; both come back by the end of recovery, so attack -> idle never pops.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
const { WTYPES } = await import('../js/data.js');
const { ktStep, KT_STEP, dbPathU, dbMoveName } = await import('../js/db-dance.js');
const name = a => dbMoveName({ weapon: 'kt', state: 'atk', cur: a });
test('every katana light cut and the draw have a step', () => {
  assert.deepEqual(WTYPES.kt.light.map(name), ['h', 'returnCut', 'ktKesa']);
  assert.equal(name(WTYPES.kt.heavy), 'iai');
  for (const n of ['h', 'returnCut', 'v', 'iai']) assert.ok(KT_STEP[n], n);
});
test('the step peaks through the hit window and the hips trail the front foot', () => {
  for (const a of [...WTYPES.kt.light, WTYPES.kt.heavy]) {
    const n = name(a), hit = ktStep(n, dbPathU({ cur: a, t: (a.h0 + a.h1) / 2 })), wind = ktStep(n, dbPathU({ cur: a, t: a.h0 * .3 }));
    assert.ok(hit.step >= .2 && hit.step <= (n === 'iai' ? .7 : .5), n + ' step ' + hit.step);
    assert.ok(hit.step > wind.step && hit.fwd > wind.fwd, n);
    assert.ok(hit.fwd > .1 && hit.fwd < hit.step, n + ' hips trail');
  }
  const [h, r, v] = WTYPES.kt.light, at = a => ktStep(name(a), dbPathU({ cur: a, t: a.h1 })).step;
  assert.ok(at(v) > at(h) && at(h) > at(r), 'the falling cut steps deepest');
});
test('start and end at rest, so blends never pop', () => {
  for (const n of ['h', 'returnCut', 'v']) { for (const u of [0, 1]) { const s = ktStep(n, u); assert.equal(+s.step.toFixed(6), 0); assert.equal(+s.fwd.toFixed(6), 0); } }
  const e = ktStep('iai', 1); assert.equal(+e.step.toFixed(6), 0); assert.equal(ktStep('spin', .5), null);
});
test('db-dance applies the katana steps to the katana', () => {
  const src = fs.readFileSync(new URL('../js/db-dance.js', import.meta.url), 'utf8');
  assert.match(src, /p\.weapon === 'kt' \? ktStep\(name, u, p\.cur\?\.drawCounter \? 1 : p\.frac\)/);
});
test('the B finish has its own rising cut instead of replaying the third chop', async () => {
  const { WTYPES } = await import('../js/data.js'); const fin = WTYPES.kt.combo.moves[5];
  assert.equal(fin.branch, 'finish');
  assert.equal(dbMoveName({ weapon: 'kt', state: 'atk', cur: fin, combo: 5 }), 'ktFinish');
  assert.equal(dbMoveName({ weapon: 'kt', state: 'atk', cur: WTYPES.kt.light[2], combo: 2 }), 'ktKesa');
  assert.equal(dbMoveName({ weapon: 'db', state: 'atk', cur: fin, combo: 5 }), 'v', 'dual blades keep theirs');
  const s = ktStep('ktFinish', dbPathU({ cur: fin, t: (fin.h0 + fin.h1) / 2 }));
  assert.ok(s.step > .3 && s.fwd > .1 && s.fwd < s.step);
  for (const u of [0, 1]) assert.equal(+ktStep('ktFinish', u).step.toFixed(6), 0);
  const src = fs.readFileSync(new URL('../js/db-dance.js', import.meta.url), 'utf8');
  assert.match(src, /ktFinish:\{R:KF_R,L:H_L,/);
});
