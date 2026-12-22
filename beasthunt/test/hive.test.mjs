import test from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
const { Sim, neutralInput } = await import('../js/sim.js');
const { QUESTS } = await import('../js/data.js');
const { HIVE, hiveSpot } = await import('../js/hive.js');
const { podSpots } = await import('../js/pod.js');

const live = QUESTS.filter(q => Number.isFinite(q.arena));
function solo(q = live[0]) { const s = new Sim(q, { weapon: 'bow', w: { bow: 1 }, armor: 1 }, 123); s.m.think = 1e4; return s; }
const tick = (s, n = 1) => { for (let i = 0; i < n; i++) { s.stop = s.slow = 0; s.step({ [s.p.id]: neutralInput() }); s.drainEvents(); } };

test('every live hunting ground has one hive inside the arena, clear of the starts and the pods', () => {
  for (const q of live) {
    const h = hiveSpot(q); assert.ok(h, q.id);
    assert.ok(Math.hypot(h.x, h.z) < q.arena - 5);
    assert.ok(Math.hypot(h.x, h.z + 30) > 20 && Math.hypot(h.x, h.z - 12) > 20, q.id + ' starts');
    for (const p of podSpots(q)) assert.ok(Math.hypot(h.x - p.x, h.z - p.z) > 8, q.id + ' pod');
  }
  assert.equal(hiveSpot({ id: 'practice', arena: 50 }), null);
});

test('an arrow knocks the hive down and the swarm goes for a nearby beast', () => {
  const s = solo(), h = hiveSpot(s.q), m = s.m;
  m.x = h.x + 8; m.z = h.z; m.state = 'idle'; m.t = 0;
  s.arrows.push({ x: h.x + .5, z: h.z, y: 1.2, vx: 0, vz: 0, vy: 0, life: .5, raw: 1, mv: .3, owner: s.p.id, id: 999 });
  tick(s);
  assert.ok(s.hv.fall > 0, 'falling');
  tick(s, Math.ceil(HIVE.fall * 60) + 2);
  assert.ok(s.hv.swarm, 'swarm out');
  const hp0 = m.hp;
  tick(s, 90);
  assert.ok(m.bees > s.clock, 'bees on the beast');
  assert.equal(m.state, 'flinch');
  tick(s, 120);
  assert.ok(m.hp < hp0, 'stings');
  assert.ok(s.hv.rest > s.clock, 'grows back later');
});

test('a beast far away is spared and the swarm drifts off', () => {
  const s = solo(), h = hiveSpot(s.q), m = s.m;
  m.x = -h.x; m.z = -h.z; m.state = 'idle';
  s.arrows.push({ x: h.x, z: h.z, y: 1.2, vx: 0, vz: 0, vy: 0, life: .5, raw: 1, mv: .3, owner: s.p.id, id: 998 });
  tick(s, Math.ceil((HIVE.fall + HIVE.life) * 60) + 30);
  assert.ok(!(m.bees > 0)); assert.equal(s.hv.swarm, null);
});
