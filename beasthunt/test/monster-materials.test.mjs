// Material audit (2026-12-13): every monster drops its own parts, named for what it has.
import test from 'node:test'; import assert from 'node:assert/strict';
const { MONSTERS, QUESTS, PREFIX, FORGE, UPG, rollLoot, lootTable, migrateMats } = await import('../js/data.js');
const { matName } = await import('../js/i18n.js');

test('no two monsters share a material prefix except a beast and its own legacy clone', () => {
  const seen = {};
  for (const q of QUESTS) { const p = PREFIX[q.mon]; assert.ok(!seen[p] || seen[p] === q.mon, `${q.mon} shares ${p} with ${seen[p]}`); seen[p] = q.mon; }
  assert.deepEqual([PREFIX.boar, PREFIX.frost, PREFIX.ember], ['m', 'u', 'h']);
});
test('Maw, Mutant and Pumpkinhulk drop their own named parts, no tail, and a blade from the weapon', () => {
  for (const id of ['q1', 'q2', 'q3']) {
    const q = QUESTS.find((x) => x.id === id), p = PREFIX[q.mon];
    const loot = rollLoot(q, { head: true, arms: true, legs: true }, () => .3);
    assert.ok(Object.keys(loot).every((k) => k.startsWith(p + '_')), JSON.stringify(loot));
    assert.ok(!(p + '_tail' in loot) && loot[p + '_blade'] === 1 && loot[p + '_gem'] === 1);
    assert.ok(lootTable(q).every((x) => x.k.startsWith(p + '_') && !x.k.endsWith('_tail')));
    for (const x of lootTable(q)) assert.ok(!/가시엄니|서리갈기|잿불뿔/.test(matName(x.k)), matName(x.k));
  }
});
test('every material a recipe needs drops somewhere, and every mutant part has a use', () => {
  const drop = new Set(QUESTS.flatMap((q) => lootTable(q).map((x) => x.k)));
  const need = new Set([...Object.values(FORGE).flatMap((n) => Object.keys(n.mats)), ...UPG.slice(1).flatMap((u) => Object.keys(u.a))]);
  for (const k of need) assert.ok(drop.has(k), k);
  for (const k of drop) if (/^[muh]_/.test(k)) assert.ok(need.has(k), k);
});
test('old saves move the mutant heart crystals (and the parts paired with them) to the new names', () => {
  const m = migrateMats({ b_gem: 2, b_hide: 10, b_fang: 1, f_gem: 1, e_gem: 1, e_horn: 5, b_tail: 3 });
  assert.deepEqual(m, { m_gem: 2, b_hide: 4, m_hide: 6, m_fang: 1, u_gem: 1, h_gem: 1, e_horn: 3, h_horn: 2, b_tail: 3 });
  assert.deepEqual(migrateMats({ ...m }), m);
});
