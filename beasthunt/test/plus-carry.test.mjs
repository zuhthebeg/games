import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
const { ATK, FORGE, PLUS_MAX, PLUS_CARRY, plusCap, plusCapNext, carryPlus, plusCost, weaponPlus } = await import('bh/data');

test('the plus cap opens one step every three ranks, and only rank 15 reaches +10', () => {
  assert.deepEqual(Array.from({ length: ATK.length }, (_, i) => plusCap(i + 1)), [1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5, PLUS_MAX]);
  assert.equal(plusCapNext(1), 4); assert.equal(plusCapNext(4), 7); assert.equal(plusCapNext(12), 13); assert.equal(plusCapNext(13), 15); assert.equal(plusCapNext(15), null);
  assert.ok(plusCost(9, 'x', 3), 'the price table itself is unchanged');
});

const sv = (wp, wo = ['iron1', 'poison2', 'raw2']) => ({ wo: { gs: wo }, we: { gs: 'iron1' }, w: { gs: 1 }, wp: { gs: wp } });

test('forging carries the best plus of the rank below, any element line, up to the new cap', () => {
  assert.equal(carryPlus(sv({ poison2: 1, raw2: 0 }), 'gs', 'thunder3'), 1, 'another element line');
  assert.equal(carryPlus(sv({ raw2: 1 }), 'gs', 'raw3'), 1);
  assert.equal(carryPlus(sv({ raw2: 1 }), 'gs', 'nope3'), 0);
  assert.equal(carryPlus(sv({}), 'gs', 'ice3'), 0);
  const ten = { wo: { gs: ['ice14'] }, wp: { gs: { ice14: 8 } } };
  assert.ok(FORGE.ice15, 'a rank-15 ice node');
  assert.equal(carryPlus(ten, 'gs', 'ice15'), PLUS_CARRY, 'never more than +5 into rank 15');
  assert.equal(carryPlus({ wo: { gs: ['fire4'] }, wp: { gs: { fire4: 2 } } }, 'gs', 'fire5'), 2);
  assert.equal(carryPlus({ wo: { gs: ['ice3'] }, wp: { gs: { ice3: 1 } } }, 'gs', 'ice5'), 0, 'only one rank below counts');
});

test('a save above a cap keeps its plus; the cap only stops further tries', () => {
  const s = { weapon: 'gs', we: { gs: 'ice3' }, w: { gs: 3 }, wp: { gs: { ice3: 6 } } };
  assert.equal(weaponPlus(s, 'gs'), 6);
});

test('main.js caps weapon tries, carries the plus when forging (trade too), and shows it first', () => {
  const src = readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');
  assert.match(src, /if \(kind !== 'armor' && n >= plusCap\(plusRank\(kind, id\)\)\) return null;/);
  assert.match(src, /const carry = carryPlus\(save, k, id\); save\.wo\[k\]\.push\(id\); if \(carry > plusOf\(k, id\)\)/);
  assert.match(src, /if \(b\.dataset\.forge \|\| b\.dataset\.tradenode\) \{/, 'the trade path forges through the same code');
  assert.match(src, /carryLine\(k, id\)/);
});
