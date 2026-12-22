import test from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
const { Sim, neutralInput } = await import('../js/sim.js');
const { QUESTS, PREFIX, MONSTERS } = await import('../js/data.js');
const { DROP, dropMat, dropSpot, withPicked } = await import('../js/drops.js');
const { dropShow } = await import('../js/drops-view.js');

const live = QUESTS.filter(q => Number.isFinite(q.arena));
function solo(q = live[0]) { const s = new Sim(q, { weapon: 'bow', w: { bow: 1 }, armor: 1 }, 123); s.m.think = 1e4; return s; }
const tick = (s, n = 1) => { for (let i = 0; i < n; i++) { s.stop = s.slow = 0; s.step({ [s.p.id]: neutralInput() }); s.drainEvents(); } };

test('materials match what a break pays', () => {
  assert.equal(dropMat('m', 'head'), 'm_horn');
  assert.equal(dropMat('m', 'tail'), 'm_tail');
  assert.equal(dropMat('m', 'arms'), 'm_claw');
  assert.equal(dropMat('w', 'arms', true), 'w_blade');
  assert.equal(dropMat(undefined, 'head'), null);
});

test('the piece lands between the part and the hunter, at most DROP.off away', () => {
  const a = dropSpot(0, 0, 10, 0); assert.equal(a.x, DROP.off); assert.equal(a.z, 0);
  const b = dropSpot(0, 0, 1, 0); assert.ok(b.x > 0 && b.x < 1);
  const c = dropSpot(3, 3, 3, 3); assert.ok(Math.hypot(c.x - 3, c.z - 3) > 1);
  assert.deepEqual(withPicked({ a: 1 }, { a: 2, b: 1 }), { a: 3, b: 1 });
});

test('a solo break drops a piece; walking over it adds the material to the win loot', () => {
  const s = solo(), q = s.q, k = dropMat(PREFIX[q.mon], 'head', !!(MONSTERS[q.mon].actor || MONSTERS[q.mon].loot === 'parts'));
  s.breakPart('head');
  assert.equal(s.drops.length, 1); const d = s.drops[0];
  assert.equal(d.k, k);
  tick(s, 5); assert.equal(s.drops.length, 1, 'stays while nobody is near');
  s.p.x = d.x; s.p.z = d.z; tick(s);
  assert.equal(s.drops.length, 0); assert.equal(s.picked[k], 1);
  s.win = true; s.over = true; const r = s.result();
  assert.ok(r.loot[k] >= 2, 'break pay plus the picked piece');
  assert.deepEqual(r.picked, { [k]: 1 });
});

test('a piece left alone fades after DROP.life, and a loss pays nothing extra', () => {
  const s = solo(); s.breakPart('head'); const d = s.drops[0];
  s.p.x = d.x + 20; s.p.z = d.z; s.clock = d.end + .1; tick(s);
  assert.equal(s.drops.length, 0); assert.equal(s.picked, undefined);
  assert.equal(dropShow(20, 0), 1);
  let off = 0; for (let t = 0; t < 2; t += .01) if (!dropShow(1, t)) off++; assert.ok(off > 0, 'blinks at the end');
});

test('co-op hunts drop nothing', () => {
  const s = solo(); s.network = true; s.breakPart('head'); assert.ok(!s.drops?.length);
});
