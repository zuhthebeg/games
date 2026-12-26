import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
const { WTYPES } = await import('../js/data.js');
const { DB_CHAIN, chainBlendT } = await import('../js/db-dance.js');

test('a chained blow bridges into its wind-up, longer than a fresh start, and done well before it lands', () => {
  for (const w of ['db', 'kt']) for (const a of [...WTYPES[w].light, ...WTYPES[w].combo.moves.filter(Boolean)]) {
    const T = chainBlendT(a); assert.ok(T >= DB_CHAIN.min && T <= DB_CHAIN.max, w + a.sw);
    assert.ok(T <= Math.max(DB_CHAIN.min, a.h0 * .6) + 1e-9, w + ' ' + a.sw + ' lands after the bridge');
  }
  assert.ok(chainBlendT(WTYPES.kt.light[2]) > .1, 'the katana kesa gets a real bridge');
  assert.equal(chainBlendT(null), DB_CHAIN.min);
});

test('the dance uses the long bridge only when the last frame was already a blow', () => {
  const s = fs.readFileSync(new URL('../js/db-dance.js', import.meta.url), 'utf8');
  assert.match(s, /T: this\.lastKey && this\.lastKey !== 'stance' \? chainBlendT\(p\.cur\) : DB_CHAIN\.min/);
  assert.match(s, /this\.blend\.t \/ \(this\.blend\.T \|\| DB_CHAIN\.min\)/);
});
