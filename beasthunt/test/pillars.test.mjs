// Arena pillars (2026-12-15): three breakable stone columns per hunt. A charge that runs into
// one smashes it and topples the monster; standing pillars block hunters and monsters.
import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
register('./offline-loader.mjs',import.meta.url);
globalThis.self=globalThis;globalThis.location={search:''};
const P=await import('../js/pillars.js');
const {QUESTS}=await import('../js/data.js');
const {Sim}=await import('../js/sim.js');
const {encodeMonster,decodeMonster,VERSION}=await import('../js/net/protocol.js');
const save={v:1,weapon:'gs',w:{gs:3,db:3,bow:3},armor:3,shards:0,mats:{},clears:{}};
const Q=(id)=>QUESTS.find((q)=>q.id===id);

test('three fixed spots per quest, clear of both spawns; none in practice', () => {
  for (const q of QUESTS) {
    const s = P.pillarSpots(q);
    assert.equal(s.length, 3, q.id); assert.equal(P.pillarSpots({ ...q }), P.pillarSpots(q));
    for (const o of s) {
      assert.ok(Math.abs(Math.hypot(o.x, o.z) - P.PILLAR.ring) < .01);
      assert.ok(Math.hypot(o.x, o.z + 30) > 8, q.id + ' player spawn');
      assert.ok(Math.hypot(o.x, o.z - 12) > 8, q.id + ' monster spawn');
    }
  }
  assert.deepEqual(P.pillarSpots({ id: 'practice' }), []);
});

test('pillarAt finds standing pillars and pushOut moves bodies outside them', () => {
  const sp = P.pillarSpots(Q('q9')), o = sp[1];
  assert.equal(P.pillarAt(sp, 0, o.x + .5, o.z, 1), 1);
  assert.equal(P.pillarAt(sp, 2, o.x + .5, o.z, 1), -1, 'broken pillar is gone');
  const b = { x: o.x + .3, z: o.z };
  P.pushOut(b, sp, 0, .6);
  assert.ok(Math.hypot(b.x - o.x, b.z - o.z) >= P.PILLAR.rad + .6 - 1e-6);
  const c = { x: o.x + .3, z: o.z }; P.pushOut(c, sp, 2, .6); assert.equal(c.x, o.x + .3);
});

test('a charge into a pillar smashes it and topples the monster', () => {
  const s = new Sim(Q('q9'), save, 7), m = s.m, p = s.p, o = P.pillarSpots(s.q)[0];
  // Line the monster up 12 m before the pillar, facing it, with the hunter beyond.
  const ux = o.x / P.PILLAR.ring, uz = o.z / P.PILLAR.ring;
  m.x = o.x - ux * 12; m.z = o.z - uz * 12; m.yaw = Math.atan2(ux, uz);
  p.x = o.x + ux * 6; p.z = o.z + uz * 6; p.hp = p.maxHp = 1e6;
  const hp0 = m.hp;
  assert.equal(s.snapshot().pd, undefined);
  s.startMonAtk('charge');
  let toppled = false;
  for (let i = 0; i < 400 && !toppled; i++) { s.step({}); if (s.m.state === 'topple') toppled = true; }
  assert.ok(toppled, 'monster toppled');
  assert.equal(s.pd & 1, 1);
  assert.ok(s.m.hp < hp0);
  assert.equal(s.snapshot().pd, s.pd);
  const r = new Sim(Q('q9'), save, 7); r.restore(s.snapshot()); assert.equal(r.pd, s.pd);
  const enc = encodeMonster(s), dec = decodeMonster(JSON.parse(JSON.stringify(enc)));
  assert.equal(dec.pd, s.pd);
  assert.ok(VERSION >= 32);
});
