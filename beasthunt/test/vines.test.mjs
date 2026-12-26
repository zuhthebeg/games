import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
const { Sim, neutralInput } = await import('../js/sim.js');
const { QUESTS } = await import('../js/data.js');
const { VINE, vineSpot } = await import('../js/vines.js');
const { podSpots } = await import('../js/pod.js');
const { hiveSpot } = await import('../js/hive.js');
const { boulderSpot } = await import('../js/boulder.js');

const live = QUESTS.filter(q => Number.isFinite(q.arena));
function solo(q = live[0]) { const s = new Sim(q, { weapon: 'kt', w: { kt: 1 }, armor: 1 }, 123); s.m.think = 1e4; return s; }
const tick = (s, n = 1) => { for (let i = 0; i < n; i++) { s.stop = s.slow = 0; s.step({ [s.p.id]: neutralInput() }); s.drainEvents(); } };

test('every live hunting ground has one thorn patch inside the arena, clear of the starts and the other props', () => {
  for (const q of live) {
    const v = vineSpot(q); assert.ok(v, q.id);
    assert.ok(Math.hypot(v.x, v.z) < q.arena - 5);
    assert.ok(Math.hypot(v.x, v.z + 30) > 14 && Math.hypot(v.x, v.z - 12) > 20, q.id + ' starts');
    for (const p of podSpots(q)) assert.ok(Math.hypot(v.x - p.x, v.z - p.z) > 6, q.id + ' pod');
    const h = hiveSpot(q); assert.ok(Math.hypot(v.x - h.x, v.z - h.z) > 8, q.id + ' hive');
    const b = boulderSpot(q); if (b) assert.ok(Math.hypot(v.x - b.x, v.z - b.z) > 6, q.id + ' boulder');
  }
  assert.equal(vineSpot({ id: 'practice', arena: 50 }), null);
});

test('the beast stepping in is held, the patch is spent, and it grows back', () => {
  const s = solo(), v = vineSpot(s.q), m = s.m; tick(s);
  m.x = v.x; m.z = v.z; m.state = 'idle'; m.t = 0; delete m.hold;
  tick(s);
  assert.equal(m.hold, 'trap'); assert.equal(m.state, 'flinch'); assert.ok(Math.abs(m.dur - VINE.hold) < 1e-6);
  const rest = s.vn.rest; assert.ok(rest > s.clock + VINE.back - 1);
  tick(s, Math.ceil(VINE.hold * 60) + 5); assert.notEqual(m.hold, 'trap');
  m.state = 'idle'; m.t = 0; tick(s, 3); assert.notEqual(m.hold, 'trap', 'spent');
  s.clock = rest + .01; m.state = 'idle'; m.t = 0; delete m.hold; tick(s); assert.equal(m.hold, 'trap', 'grown back');
});

test('flying beasts pass over it, and co-op has none', () => {
  const src = fs.readFileSync(new URL('../js/sim.js', import.meta.url), 'utf8');
  assert.match(src, /if \(!this\.network\) \{[^\n]*this\.updVine\(\);/);
  assert.match(src, /m\.air \|\| m\.under \|\| m\.hold \|\| !vineCaught\(sp, this\.mParts\(\)\)/);
});
