import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
const { WTYPES } = await import('../js/data.js');
const { hmChargeVisualState } = await import('../js/hm-charge.js');
const { hammerTier } = await import('../js/hammer-motion.js');
const H = WTYPES.hm.heavy;

test('the hammer ring fills over the charge and its stages are where the swing changes', () => {
  assert.equal(hmChargeVisualState({ weapon: 'hm', state: 'idle' }).active, false);
  assert.equal(hmChargeVisualState({ weapon: 'kt', state: 'charge', t: 1 }).active, false);
  for (const t of [.1, .5, .95, H.charge, H.charge + .2]) {
    const s = hmChargeVisualState({ weapon: 'hm', state: 'charge', t }), frac = Math.min(1, t / H.charge);
    const tier = hammerTier({ cur: { sw: 'heavy' }, combo: -1, frac });
    assert.equal(Math.min(2, s.stage), tier, `t=${t}`);
  }
  assert.equal(hmChargeVisualState({ weapon: 'hm', state: 'charge', t: H.charge }).stage, 3);
  assert.equal(hmChargeVisualState({ weapon: 'hm', state: 'charge', t: H.spinAt }).active, false, 'the spin has no ring');
});

test('main.js installs it beside the other charge adapters, in both hunt paths', () => {
  const src = readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');
  assert.match(src, /attachKtChargePresentation\(owner\);if\(typeof attachHmChargePresentation==='function'\)attachHmChargePresentation\(owner\);/);
  assert.match(src, /attachKtChargePresentation\(hunt\);\n\s+if \(typeof attachHmChargePresentation === 'function'\) attachHmChargePresentation\(hunt\);/);
});
