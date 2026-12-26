import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
const { MASTERY, MAX_MASTERY, masteryWins, masteryLevel, noteMastery } = await import('../js/mastery.js');

test('ten levels by won hunts per weapon, with the wins to the next', () => {
  assert.deepEqual(masteryLevel(0), { lv: 0, need: 1, next: 1 });
  assert.deepEqual(masteryLevel(1), { lv: 1, need: 2, next: 3 });
  assert.equal(masteryLevel(55).lv, MAX_MASTERY); assert.equal(masteryLevel(99).need, 0);
  for (let i = 1; i < MASTERY.wins.length; i++) assert.ok(MASTERY.wins[i] - MASTERY.wins[i - 1] >= MASTERY.wins[i - 1] - (MASTERY.wins[i - 2] ?? 0), 'steps grow');
});

test('a win counts for the weapon used and a new level pays a share of the quest once', () => {
  const save = {}; let r = noteMastery(save, 'kt', true, 400);
  assert.equal(save.mast.kt, 1); assert.equal(r.up, true); assert.equal(r.pay, 100); assert.equal(r.lv, 1);
  r = noteMastery(save, 'kt', true, 400); assert.equal(r.up, false); assert.equal(r.pay, 0); assert.equal(r.need, 1);
  r = noteMastery(save, 'kt', true, 800); assert.equal(r.lv, 2); assert.equal(r.pay, 200);
  assert.equal(masteryWins(save, 'db'), 0); r = noteMastery(save, 'db', false, 400); assert.equal(save.mast.db, undefined); assert.equal(r.pay, 0);
  assert.equal(masteryWins({ mast: { kt: -3 } }, 'kt'), 0); assert.equal(masteryWins({ mast: [] }, 'kt'), 0);
  const odd = { mast: 'x' }; noteMastery(odd, 'hm', true, 0); assert.deepEqual(odd.mast, { hm: 1 });
});

test('main counts real wins only, pays it, shows it, and keeps it through migration', () => {
  const m = fs.readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');
  const win = m.slice(m.indexOf('if (res.win && !duplicate) {'), m.indexOf("if (!duplicate && window.gtag)"));
  assert.match(win, /mst = noteMastery\(save, save\.weapon, true, q\.shards\); save\.shards \+= mst\?\.pay \|\| 0;/);
  assert.match(m, /streakTag\(\) \+ masteryTag\(\);/);
  assert.match(m, /\['wp', 'pf', 'recs', 'mast'\]/);
  const i = fs.readFileSync(new URL('../js/i18n.js', import.meta.url), 'utf8');
  for (const k of ['mst_row', 'mst_lv', 'mst_up', 'mst_need', 'mst_max']) assert.equal((i.match(new RegExp(k + ':', 'g')) || []).length, 3, k);
});
