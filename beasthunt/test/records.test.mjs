import test from 'node:test';
import assert from 'node:assert/strict';
const { recHit, recHurt, noteRecords } = await import('../js/records.js');

test('hits build the chain and the biggest blow; a hit on you breaks the chain only', () => {
  const st = {};
  for (const d of [120, 340, 90]) recHit(st, d);
  recHurt(st); recHit(st, 50); recHit(st, 0);
  assert.equal(st.maxHit, 340); assert.equal(st.bestChain, 3); assert.equal(st.chain, 1);
});

test('records are per weapon, kept only for a real hunt, and only when beaten', () => {
  const save = {};
  const a = noteRecords(save, 'kt', { maxHit: 300, bestChain: 8 });
  assert.deepEqual(save.recs, { kt: { hit: 300, chain: 8 } }); assert.ok(a.newHit && a.newChain && a.bestHit === 0);
  const b = noteRecords(save, 'kt', { maxHit: 250, bestChain: 12 });
  assert.ok(!b.newHit && b.newChain && b.bestHit === 300);
  assert.deepEqual(save.recs.kt, { hit: 300, chain: 12 });
  noteRecords(save, 'kt', { maxHit: 999, bestChain: 99 }, false);
  assert.deepEqual(save.recs.kt, { hit: 300, chain: 12 }, 'a debug trial or replay keeps nothing');
  noteRecords(save, 'bow', { maxHit: 80, bestChain: 3 });
  assert.deepEqual(save.recs.bow, { hit: 80, chain: 3 });
  assert.equal(noteRecords(save, 'gs', {}), null, 'no hits, no row');
  assert.equal(noteRecords(save, 'nope', { maxHit: 1 }), null);
});
