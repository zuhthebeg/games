import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
const { WTYPES } = await import('../js/data.js');
const { dbMoveName, isDbRush } = await import('../js/db-dance.js');
const c = WTYPES.db.combo.moves;

test('dual-blade B after the second cut is a low whirl, the finisher keeps the tall spin', () => {
  assert.equal(c[4].sw, 'spin'); assert.equal(c[5].sw, 'spin'); assert.equal(c[4].multi, 4, 'sim data unchanged');
  assert.equal(dbMoveName({ weapon: 'db', state: 'atk', cur: c[4], combo: 4 }), 'dbLow');
  assert.equal(dbMoveName({ weapon: 'db', state: 'atk', cur: c[5], combo: 5 }), 'spin');
  const rush = { weapon: 'db', state: 'atk', cur: c[4], combo: -1, counter: 1 };
  assert.ok(isDbRush(rush)); assert.equal(dbMoveName(rush), 'dbRush', 'dash counter untouched');
  assert.equal(dbMoveName({ weapon: 'db', state: 'atk', cur: c[4], combo: 4, counter: 1 }) === 'dbLow', false);
});

test('the low whirl sinks, leans in and holds the blades out at knee height', () => {
  const src = fs.readFileSync(new URL('../js/db-dance.js', import.meta.url), 'utf8');
  const m = src.match(/  dbLow: \{ R: LS_R, L: mirror\(LS_R\), yaw: \[\[0, 0\], \[1, 0\]\], pitch: \[\[0, 0\], \[\.3, ([\d.]+)\][^\n]*drop: \[\[0, 0\], \[\.3, ([\d.]+)\]/);
  assert.ok(m, 'dbLow move'); assert.ok(+m[1] >= .25 && +m[2] >= .2, 'lean and crouch');
  const ls = src.match(/const LS_R = \[([^\n]*)\];/)[1];
  assert.match(ls, /K\(\.32, \[-\.5\d, -\.4\d,/, 'blades low and wide');
  const sp = src.match(/  spin: \{ R: S_R[^\n]*drop: \[\[0, 0\], \[\.3, ([\d.]+)\]/); assert.ok(+sp[1] < .15, 'finisher stays upright');
});
