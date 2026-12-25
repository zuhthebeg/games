import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
const { WTYPES } = await import('../js/data.js');
const { hammerTrailLook, HAMMER_TRAIL, BLADE_TRAIL } = await import('../js/blade-trail.js');
const { hammerTier } = await import('../js/hammer-motion.js');
const H = WTYPES.hm;

test('the hammer ribbon builds with the combo and the finisher is white-hot', () => {
  const a = hammerTrailLook({ state: 'atk', cur: H.light[0], comboStage: 1 }, -1), c = hammerTrailLook({ state: 'atk', cur: H.light[2], comboStage: 3 }, -1);
  assert.ok(c.len > a.len && c.white >= a.white);
  const fin = hammerTrailLook({ state: 'atk', cur: H.combo.moves[5], comboStage: 4, combo: 5 }, -1);
  assert.equal(fin.len, BLADE_TRAIL.fin.len); assert.ok(fin.white > .3);
});

test('a charged release grows with its tier; the spin and the bat draw the full arc', () => {
  const at = (frac) => { const p = { state: 'atk', cur: H.heavy, combo: -1, frac }; return hammerTrailLook(p, hammerTier(p)); };
  const s = at(.1), u = at(.5), f = at(1);
  assert.deepEqual([s.len, u.len, f.len], [...HAMMER_TRAIL.len]); assert.ok(f.white > u.white && u.white > s.white);
  assert.equal(hammerTrailLook({ state: 'charge', t: 2 }, -1).len, BLADE_TRAIL.fin.len);
  assert.equal(hammerTrailLook({ state: 'atk', cur: H.bat, combo: -1 }, -1).len, BLADE_TRAIL.fin.len);
});

test('game.js draws the hammer ribbon as a BladeTrail with that look', () => {
  const g = fs.readFileSync(new URL('../js/game.js', import.meta.url), 'utf8');
  assert.match(g, /H\.hmTrail \|\|= typeof BladeTrail === 'function' \? new BladeTrail\(this\.scene\)/);
  assert.match(g, /hammerTrailLook\(p, hammerTier\(p\)\)/);
  assert.match(g, /FX_COL\.hm, hmLook\);/);
});
