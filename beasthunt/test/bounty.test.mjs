// Daily bounties (2026-12-15): three hunts a day with a twist, paid once each per day.
import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
import fs from 'node:fs';
register('./offline-loader.mjs',import.meta.url);
globalThis.self=globalThis;globalThis.location={search:''};
const B=await import('../js/bounty.js');
const {QUESTS,MONSTERS,TIME_LIMIT}=await import('../js/data.js');
const Q=(id)=>QUESTS.find((q)=>q.id===id);

test('same day, same bounties; a new day changes them; different monsters when possible', () => {
  const open = QUESTS.slice(0, 10);
  const a = B.dailyBounties('2026-12-15', open), b = B.dailyBounties('2026-12-15', open);
  assert.equal(a.length, 3); assert.deepEqual(a.map((x) => [x.q.id, x.kind, x.w]), b.map((x) => [x.q.id, x.kind, x.w]));
  assert.equal(new Set(a.map((x) => x.q.id)).size, 3);
  const days = new Set(); for (let d = 1; d <= 20; d++) days.add(B.dailyBounties('2027-01-' + String(d).padStart(2, '0'), open).map((x) => x.q.id + x.kind).join());
  assert.ok(days.size > 10);
  assert.deepEqual(B.dailyBounties('2026-12-15', []), []);
});

test('a fresh save with one monster still gets three different twists', () => {
  for (let d = 1; d <= 30; d++) {
    const l = B.dailyBounties('2026-11-' + d, [Q('q9')]);
    assert.equal(l.length, 3); assert.equal(new Set(l.map((x) => x.kind)).size, 3);
    for (const x of l) if (x.kind === 'parts') assert.ok(Object.values(MONSTERS[x.q.mon].brk).filter((v) => v != null).length >= 2);
  }
});

test('rewards scale with the quest and pay a rare part', () => {
  for (const q of QUESTS) { const r = B.bountyReward(q); assert.ok(r.shards >= 10 && r.shards <= q.shards, q.id); assert.ok(r.mat.n >= 1 && /_(gem|tail|blade|claw|horn|fang)$/.test(r.mat.k), q.id); }
});

test('conditions check the hunt, and each bounty pays once a day', () => {
  const q = Q('q9'), mk = (kind, w) => ({ i: 0, q, kind, w, ...B.bountyReward(q) });
  const win = { win: true, quest: q, time: 200, broke: { head: true, tail: true }, carts: 0 };
  assert.ok(B.bountyMet(mk('fast'), win)); assert.ok(!B.bountyMet(mk('fast'), { ...win, time: TIME_LIMIT * .7 + 1 }));
  assert.ok(B.bountyMet(mk('topple'), win, { topples: 2 })); assert.ok(!B.bountyMet(mk('topple'), win, { topples: 1 }));
  assert.ok(B.bountyMet(mk('weapon', 'hm'), win, { weapon: 'hm' })); assert.ok(!B.bountyMet(mk('weapon', 'hm'), win, { weapon: 'gs' }));
  assert.ok(B.bountyMet(mk('parts'), win)); assert.ok(!B.bountyMet(mk('parts'), { ...win, broke: { head: true } }));
  assert.ok(!B.bountyMet(mk('fast'), { ...win, win: false }));
  assert.ok(!B.bountyMet(mk('fast'), { ...win, quest: Q('q10') }));
  const save = { shards: 0, mats: {} }, list = [mk('fast'), { ...mk('parts'), i: 1 }, { ...mk('topple'), i: 2 }];
  const paid = B.payBounties(save, '2026-12-15', list, win, { topples: 0 });
  assert.equal(paid.length, 2); assert.deepEqual(save.bty, { d: '2026-12-15', m: 3 });
  assert.equal(save.shards, list[0].shards * 2); assert.equal(save.mats[list[0].mat.k], list[0].mat.n * 2);
  assert.equal(B.payBounties(save, '2026-12-15', list, win, {}).length, 0, 'not twice a day');
  assert.equal(B.payBounties(save, '2026-12-16', list, win, {}).length, 2, 'a new day pays again');
  const none = { shards: 0, mats: {} }; B.payBounties(none, 'x', list, { ...win, win: false }); assert.ok(!('bty' in none), 'save untouched without a payout');
});

test('every bounty text exists in all languages', () => {
  const src = fs.readFileSync(new URL('../js/i18n.js', import.meta.url), 'utf8');
  for (const k of ['bty', 'bty_fast', 'bty_topple', 'bty_weapon', 'bty_parts', 'bty_done', 'bty_paid']) assert.equal(src.split(k + ':').length - 1, 3, k);
});

test('a displayed daily stays payable after a story unlock, reload and duplicate result', () => {
  const day = '2026-12-16', open = QUESTS.slice(0, 1), expanded = QUESTS.slice(0, 2);
  let save = { shards: 0, mats: {} };
  const board = B.bountyBoard;
  const listed = board(save, day, open), b = listed.find((x) => x.kind === 'topple');
  save = JSON.parse(JSON.stringify(save));
  const res = { win: true, quest: b.q, time: B.BOUNTY.fast + 1, broke: {} };
  assert.deepEqual(B.payBounties(save, day, board(save, day, expanded), res, { topples: 2 }), [b]);
  assert.deepEqual(board(save, day, expanded), listed);
  assert.equal(B.paidMask(save, day), 1 << b.i);
  assert.equal(B.payBounties(save, day, board(save, day, expanded), res, { topples: 2 }).length, 0);
  const tomorrow = '2026-12-17';
  assert.deepEqual(board(save, tomorrow, expanded), B.dailyBounties(tomorrow, expanded));
  assert.equal(B.paidMask(save, tomorrow), 0);
});
