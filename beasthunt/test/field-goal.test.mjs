import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const { FIELD, FieldGoal, fieldPay, goalNeed } = await import('../js/field-goal.js');
const seq = (...v) => { let i = 0; return () => v[i++ % v.length]; };

test('the first goal comes a while into the hunt, then one per gap after each ends', () => {
  const f = new FieldGoal('db', seq(0));
  assert.equal(f.tick(FIELD.first - 1), null); assert.equal(f.tick(FIELD.first), 'start');
  assert.equal(f.goal.kind, 'hits'); assert.equal(f.goal.need, goalNeed('hits', 'db'));
  assert.equal(f.tick(FIELD.first + FIELD.kinds.hits.t), 'lost'); assert.equal(f.done, 0);
  assert.equal(f.tick(FIELD.first + FIELD.kinds.hits.t + FIELD.gap - 1), null);
  assert.equal(f.tick(FIELD.first + FIELD.kinds.hits.t + FIELD.gap), 'start'); assert.equal(f.tried, 2);
});

test('hits, weak spots, a clean run and a break each count only what they ask', () => {
  const weak = new FieldGoal('gs', seq(.4)); weak.tick(FIELD.first); assert.equal(weak.goal.kind, 'weak');
  weak.note('hit'); weak.note('hit', true); assert.equal(weak.goal.have, 1);
  for (let i = 0; i < 3; i++) weak.note('hit', true); assert.equal(weak.tick(FIELD.first + 1), 'won'); assert.equal(weak.done, 1);
  const clean = new FieldGoal('kt', seq(.7)); clean.tick(FIELD.first); assert.equal(clean.goal.kind, 'clean');
  clean.note('hit'); clean.note('hit'); clean.note('hurt'); assert.equal(clean.goal.have, 0);
  const brk = new FieldGoal('hm', seq(.99)); brk.tick(FIELD.first, { canBreak: true }); assert.equal(brk.goal.kind, 'brk');
  brk.note('break'); assert.equal(brk.tick(FIELD.first + 1), 'won');
  const none = new FieldGoal('hm', seq(.99)); none.tick(FIELD.first, { canBreak: false }); assert.notEqual(none.goal.kind, 'brk', 'no break goal with every part broken');
  const off = new FieldGoal('db'); off.tick(FIELD.first); assert.equal(off.tick(FIELD.first + 1, { active: false }), null); assert.equal(off.goal, null, 'the kill ends a goal silently');
  assert.equal(fieldPay(100), FIELD.payMin); assert.equal(fieldPay(2000), 100);
});

test('the hunt, HUD and result card are wired; only a solo hunt gets goals', () => {
  const game = readFileSync(new URL('../js/game.js', import.meta.url), 'utf8'), main = readFileSync(new URL('../js/main.js', import.meta.url), 'utf8'), html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(game, /this\.recNote\?\.\(e\.damage\); this\.fieldNote\?\.\('hit', e\);/);
  assert.match(game, /this\.trackBeast\?\.\(dt\); this\.fieldTick\?\.\(\);/);
  assert.match(game, /if \(typeof FieldGoal !== 'function' \|\| this\.session \|\| this\.practice/);
  assert.match(main, /save\.shards \+= fieldPay\(q\.shards\) \* hunt\.stats\.field\.done/); assert.ok(html.includes('id="fieldGoal"'));
});
