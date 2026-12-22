import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
const { WTYPES } = await import('../js/data.js');
const { dbMoveName, isDbRush, dbPathU, RUSH } = await import('../js/db-dance.js');

const H = WTYPES.db.heavy;
const ctr = (extra = {}) => ({ weapon: 'db', state: 'atk', cur: H, combo: -1, counter: true, t: .3, ...extra });

test('the dodge counter plays the dash; the B whirlwind and other hunters keep the whirl', () => {
  assert.equal(H.sw, 'spin', 'data move unchanged (sim and wire)');
  assert.equal(dbMoveName(ctr()), 'dbRush');
  assert.equal(dbMoveName(ctr({ counter: false })), 'spin');
  assert.equal(dbMoveName({ ...ctr(), weapon: 'kt' }) === 'dbRush', false);
  assert.equal(isDbRush(ctr({ state: 'idle' })), false);
});

test('the dash faces the run (no whirl), runs on stride legs and keeps the feet unpivoted', () => {
  const src = readFileSync(new URL('../js/db-motion.js', import.meta.url), 'utf8');
  assert.match(src, /rush \? 0 : p\.state === 'atk' && p\.cur\?\.sw === 'spin' \? whirlwindTurns/);
  assert.match(src, /p\.counter && p\.combo === -1 && p\.cur\?\.sw === 'spin'\) return 'walkF'/);
  assert.match(src, /groundPivot\(b,p\.state==='atk' && p\.cur\?\.sw==='spin' && !rush\)/);
  assert.match(readFileSync(new URL('../js/game.js', import.meta.url), 'utf8'), /dbRushYaw\(p\) \{ if \(typeof isDbRush === 'function' && isDbRush\(this\.p\)\) this\.H\.root\.rotation\.y -= p\.spin/, 'the local hunter root ignores the sim spin during the dash');
  assert.ok(RUSH.lean > .2 && RUSH.drop > .1, 'leans into the run');
});

test('hits land while the blades cross the front: the hit window maps over the cutting keys', () => {
  const u0 = dbPathU(ctr({ t: H.h0 })), u1 = dbPathU(ctr({ t: H.h1 }));
  assert.ok(u0 >= .34 && u0 <= .36 && u1 >= .64 && u1 <= .66, `${u0} ${u1}`);
});
