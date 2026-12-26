import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
const { STREAK, streakOf, streakShare, noteStreak } = await import('../js/streak.js');
const { t } = await import('../js/i18n.js');

test('clean wins build the streak, the bonus starts at the second and stops at the cap', () => {
  const save = {};
  const a = noteStreak(save, { win: true, carts: 0 }, 400); assert.deepEqual([a.n, a.pay], [1, 0]);
  const b = noteStreak(save, { win: true, carts: 0 }, 400); assert.deepEqual([b.n, b.share, b.pay], [2, .05, 20]);
  for (let i = 0; i < 10; i++) noteStreak(save, { win: true, carts: 0 }, 400);
  assert.equal(streakOf(save), 12); assert.equal(streakShare(12), STREAK.max); assert.equal(streakShare(6), .25); assert.equal(streakShare(4), .15);
});

test('a faint or a loss ends it; a broken one-win streak is not news', () => {
  const save = { streak: 4 };
  const f = noteStreak(save, { win: true, carts: 1 }, 400); assert.deepEqual([f.n, f.pay, f.broke, f.was], [0, 0, true, 4]);
  save.streak = 1; const l = noteStreak(save, { win: false, carts: 0 }, 0); assert.equal(l.broke, false); assert.equal(save.streak, 0);
  assert.equal(streakOf({ streak: 'x' }), 0); assert.equal(streakOf({ streak: -2 }), 0); assert.equal(streakOf(null), 0);
});

test('main.js pays it with the win, ends it on a loss, skips debug and replays, and shows it', () => {
  const m = fs.readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');
  assert.match(m, /if \(!res\.win && !duplicate && typeof noteStreak === 'function'\)/);
  assert.match(m, /if \(typeof noteStreak === 'function'\) \{ strk = noteStreak\(save, res, q\.shards\); save\.shards \+= strk\.pay; \}\n(\s+\/\/[^\n]*\n\s+if \(typeof noteMastery[^\n]*\n)?\s+persist\(\);/);
  assert.match(m, /rows\.push\(\['🔥 ' \+ t\('strk_row'\)/);
  assert.match(m, /\.join\(''\) \+ streakTag\(\)( \+ masteryTag\(\))?;/);
  for (const k of ['strk_row', 'strk_now', 'strk_next', 'strk_broke']) assert.notEqual(t(k), k, k);
});
