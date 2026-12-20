import test from 'node:test'; import assert from 'node:assert/strict';
import { Sim } from '../js/sim.js'; import { QUESTS, WTYPES } from '../js/data.js'; import { flurryGoes } from '../js/spirit.js';
const DT = 1 / 60;
function flurry(prep) {
  const s = new Sim(QUESTS[0], { weapon: 'db', w: { db: 1 }, armor: 1 }, 7); const p = s.p;
  s.m.x = 0; s.m.z = 2.5; p.x = 0; p.z = 0; p.yaw = 0; s.m.hp = s.m.max = 1e7;
  prep?.(s, p); s.releaseDual(1, 0, false); return s;
}
function run(s, ticks, each) { const p = s.p, rounds = new Set(); let hits = 0; for (let i = 0; i < ticks; i++) { s.stop = 0; each?.(s, p, i); s.updPlayer(DT); s.clock += DT; if (p.state === 'atk' && p.cur?.dance) rounds.add(p.dl); hits = s.dmgDealt; } return { rounds: rounds.size, hits }; }
test('the flurry keeps cutting until stamina runs out, then stops', () => {
  const s = flurry(), p = s.p; assert.equal(p.dl, 1); assert.equal(p.st, 100 - WTYPES.db.dance.cost);
  let endSt = null; const r = run(s, 60 * 8, (s, p) => { if (endSt === null && p.state !== 'atk') endSt = p.st; });
  assert.ok(r.rounds >= 3, 'more than one round: ' + r.rounds);
  assert.ok(endSt < 1, 'ended on empty stamina: ' + endSt); assert.equal(p.state, 'idle'); assert.equal(p.dl, undefined);
});
test('the spirit stand keeps it going without spending stamina', () => {
  const s = flurry((s, p) => { p.sp = 100; p.spT = s.clock + 6; }), p = s.p;
  const st = p.st; const r = run(s, 60 * 5);
  assert.equal(p.state, 'atk'); assert.ok(r.rounds >= 3); assert.equal(p.st, st);
});
test('B during the flurry ends it after the round; a dodge cancels a later round', () => {
  const a = flurry(); run(a, 20); a.p.buffer.heavy = 1; run(a, 90); assert.notEqual(a.p.state, 'atk');
  const b = flurry(); run(b, 100); assert.equal(b.p.dl, 2); b.p.buffer.roll = 1; run(b, 1); assert.equal(b.p.state, 'roll');
  assert.equal(flurryGoes({ st: 0 }, 0), false); assert.equal(flurryGoes({ st: 5, dlStop: 1 }, 0), false);
});
