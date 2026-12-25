import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
const { WTYPES } = await import('../js/data.js');
const { ktStep, KT_STEP, IAI_LOW, dbPathU, dbMoveName } = await import('../js/db-dance.js');
const H = WTYPES.kt.heavy, mid = dbPathU({ cur: H, t: (H.h0 + H.h1) / 2 });

test('a full draw drives in deep and stays low; a tap draw is a short step', () => {
  const full = ktStep('iai', mid, 1), tap = ktStep('iai', mid, 0), half = ktStep('iai', mid, .5);
  assert.ok(full.step > .55 && full.drop > .1, 'deep and low');
  assert.ok(tap.step < .32 && tap.drop < .01, 'short and upright');
  assert.ok(half.step > tap.step && half.step < full.step);
  assert.deepEqual(ktStep('iai', mid), full, 'no charge given = full');
  const late = dbPathU({ cur: H, t: H.h1 + (H.dur - H.h1) * .45 });
  assert.ok(ktStep('iai', late, 1).step > ktStep('iai', late, 0).step + .2, 'zanshin: the full draw holds the stance longer');
  for (const f of [0, .5, 1]) for (const u of [1]) assert.equal(+ktStep('iai', u, f).step.toFixed(6), 0);
  assert.equal(IAI_LOW.step.at(-1)[1], 0);
});

test('the parry riposte steps in too, and the counter draw counts as full', () => {
  const R = WTYPES.kt.riposte; assert.ok(R.riposte);
  assert.equal(dbMoveName({ weapon: 'kt', state: 'atk', cur: R, combo: -1 }), 'draw');
  const s = ktStep('draw', dbPathU({ cur: R, t: (R.h0 + R.h1) / 2 })); assert.ok(s.step > .3);
  for (const u of [0, 1]) assert.ok(ktStep('draw', u).step < .05);
  const src = fs.readFileSync(new URL('../js/db-dance.js', import.meta.url), 'utf8');
  assert.match(src, /ktStep\(name, u, p\.cur\?\.drawCounter \? 1 : p\.frac\)/);
  assert.ok(KT_STEP.draw && KT_STEP.iai);
});
