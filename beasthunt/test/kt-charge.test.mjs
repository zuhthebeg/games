import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
const { WTYPES } = await import('../js/data.js');
const { ktChargeVisualState } = await import('../js/kt-charge.js');
const C = WTYPES.kt.heavy.charge;

test('the katana draw shows a ring that fills over its own charge time with three stages', () => {
  assert.deepEqual(ktChargeVisualState({ weapon: 'kt', state: 'idle' }), { active: false, ratio: 0, stage: -1 });
  assert.equal(ktChargeVisualState({ weapon: 'gs', state: 'charge', t: 1 }).active, false);
  const half = ktChargeVisualState({ weapon: 'kt', state: 'charge', t: C / 2 });
  assert.ok(half.active && Math.abs(half.ratio - .5) < 1e-9 && half.stage === 1);
  assert.equal(ktChargeVisualState({ weapon: 'kt', state: 'charge', t: C * 2 }).stage, 3);
});

test('main.js installs it beside the greatsword and bow adapters, in both hunt paths', () => {
  const src = readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');
  assert.match(src, /attachBowChargePresentation\(owner\);if\(typeof attachKtChargePresentation==='function'\)attachKtChargePresentation\(owner\);/);
  assert.match(src, /attachBowChargePresentation\(hunt\);\n\s+if \(typeof attachKtChargePresentation === 'function'\) attachKtChargePresentation\(hunt\);/);
});
