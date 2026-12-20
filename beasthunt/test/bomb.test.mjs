import test from 'node:test'; import assert from 'node:assert/strict';
import { Sim } from '../js/sim.js'; import { QUESTS } from '../js/data.js';
import { BOMB, bombOfSave, pickBomb, takeBomb, bombCut } from '../js/bomb.js';
const q = QUESTS.find(q => q.id === 'q1') || QUESTS[0];
const sim = (save = {}) => { const s = new Sim(q, { weapon: 'gs', w: { gs: 1 }, armor: 1, bomb: 2, ...save }, 9); s.p.x = 0; s.p.z = 0; s.p.yaw = 0; s.m.x = 0; s.m.z = 2.4; s.m.state = 'idle'; return s; };
const run = (s, sec) => { for (let i = 0; i < sec * 60; i++) { s.updZones(1 / 60); s.clock += 1 / 60; } };
test('hub: buy up to two, a tap at the limit refunds; departure hands them to the hunt', () => {
  const save = { shards: 250 }; assert.ok(pickBomb(save)); assert.ok(pickBomb(save)); assert.equal(bombOfSave(save), 2); assert.equal(save.shards, 50);
  assert.ok(pickBomb(save)); assert.equal(bombOfSave(save), 0); assert.equal(save.shards, 250);
  const poor = { shards: 10 }; assert.equal(pickBomb(poor), false);
  const go = { bomb: 2 }; assert.equal(takeBomb(go), 2); assert.equal(go.bomb, undefined);
});
test('a set barrel blows after the fuse: 5% of the beast, and the hunter beside it is thrown', () => {
  const s = sim(), m = s.m, p = s.p, hp = m.hp, php = p.hp;
  assert.equal(p.bomb, 2); assert.ok(s.placeBomb()); assert.equal(p.bomb, 1);
  const z = m.zones.find(z => z.k === 'bomb'); assert.ok(Math.abs(z.z - BOMB.ahead) < 1e-6);
  assert.equal(s.placeBomb(), false, 'one burns at a time');
  run(s, BOMB.fuse - .1); assert.equal(m.hp, hp);
  run(s, .3); assert.equal(hp - m.hp, Math.round(m.maxHp * BOMB.dmg)); assert.ok(p.hp < php);
});
test('a pinned or downed beast takes the bigger share; out of reach takes nothing', () => {
  const s = sim(), m = s.m; s.placeBomb(); m.state = 'topple'; m.t = 0; m.dur = 5; const hp = m.hp; run(s, BOMB.fuse + .2);
  assert.equal(hp - m.hp, Math.round(m.maxHp * bombCut(true)));
  const far = sim(); far.placeBomb(); far.m.x = 30; far.m.z = 30; const h2 = far.m.hp; run(far, BOMB.fuse + .2); assert.equal(far.m.hp, h2);
});
test('co-op hunts neither carry nor set barrels; no bombs stays a clean save', () => {
  const s = sim(); s.network = { role: 'owner' }; assert.equal(s.placeBomb(), false);
  const none = new Sim(q, { weapon: 'gs', w: { gs: 1 }, armor: 1 }, 9); assert.equal('bomb' in none.p, false);
});
