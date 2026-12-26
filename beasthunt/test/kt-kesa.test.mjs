import test from 'node:test'; import assert from 'node:assert/strict';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
const { WTYPES } = await import('../js/data.js');
const { dbMoveName, ktStep, dbPathU } = await import('../js/db-dance.js');
const { ktChainFeel } = await import('../js/kt-feel.js');

test('katana light 3 is the diagonal kesa cut; the dual blades and the katana B finish keep theirs', () => {
  const L3 = WTYPES.kt.light[2]; assert.equal(L3.sw, 'v', 'sim data unchanged');
  assert.equal(dbMoveName({ weapon: 'kt', state: 'atk', cur: L3, combo: 2 }), 'ktKesa');
  assert.equal(dbMoveName({ weapon: 'kt', state: 'atk', cur: WTYPES.kt.combo.moves[5], combo: 5 }), 'ktFinish');
  assert.equal(dbMoveName({ weapon: 'db', state: 'atk', cur: WTYPES.db.light[2], combo: 2 }), 'v', 'dual-blade third chop unchanged');
});

test('it steps in as deep as the old chop and comes back to rest', () => {
  const a = WTYPES.kt.light[2], mid = dbPathU({ cur: a, t: (a.h0 + a.h1) / 2 });
  assert.ok(Math.abs(ktStep('ktKesa', mid).step - ktStep('v', mid).step) < 1e-9);
  for (const u of [0, 1]) assert.equal(+ktStep('ktKesa', u).step.toFixed(6), 0);
});

test('its streak leans across, the finish still stands up', () => {
  const k = ktChainFeel(3, 'v').roll, f = ktChainFeel(4, 'v').roll;
  assert.ok(Math.abs(k) > .6 && Math.abs(k) < 1.1); assert.ok(Math.abs(f) > 1.2);
});
