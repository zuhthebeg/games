// Greatsword charged heavy "spinning flash" (2026-12-21, the user's pick): a level
// sweep; a full charge turns once more into a second sweep that also lands.
import test from 'node:test'; import assert from 'node:assert/strict';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
import { LEGACY_QUESTS } from './legacy-quests.mjs';
const { Sim, neutralInput } = await import('../js/sim.js');
const { WTYPES, moveIdOf, moveOf } = await import('../js/data.js');
const { heavyRoot, strokeId } = await import('../js/gs-flow.js');
const { crossedImpact } = await import('../js/gs-impact.js');
const save = { weapon: 'gs', w: { gs: 1, db: 1, bow: 1, hm: 1, ln: 1 }, armor: 1 };
const at = () => { const s = new Sim(LEGACY_QUESTS[0], save, 1); s.p.x = 0; s.p.z = 0; s.p.yaw = 0; s.m.x = 0; s.m.z = 40; s.drainEvents(); return s; };
const step = (s, input = {}) => { s.stop = s.slow = 0; s.step({ [s.p.id]: { ...neutralInput(), ...input } }); return s.drainEvents(); };
const hold = (s, frames) => { step(s, { heavy: true, heavyHeld: true }); for (let i = 1; i < frames; i++) step(s, { heavyHeld: true }); step(s); };

test('a partial charge is one level sweep; a full charge is the two-cut turn', () => {
  const s = at(); hold(s, 50);
  assert.equal(s.p.combo, -1); assert.ok(s.p.cur.sweep && !s.p.cur.full); assert.equal(s.p.cur.sw, 'h');
  assert.equal(moveIdOf(s.p), 'heavy');
  const f = at(); hold(f, Math.ceil((WTYPES.gs.heavy.charge + .25) * 60));
  assert.ok(f.p.cur.full); assert.equal(f.p.cur.multi, 2);
  assert.equal(moveIdOf(f.p), 'heavyFull'); assert.equal(moveOf(WTYPES.gs, 'heavyFull'), WTYPES.gs.heavyFull);
  assert.equal(strokeId(f.p), 8); assert.equal(strokeId(s.p), 7);
});

test('the full charge turns exactly once between the cuts and lands two impacts', () => {
  const a = WTYPES.gs.heavyFull;
  assert.ok(Math.abs(heavyRoot(a, a.h0)) < 1e-12); assert.ok(Math.abs(Math.abs(heavyRoot(a, a.h1)) - 2 * Math.PI) < 1e-9);
  assert.equal(heavyRoot(WTYPES.gs.heavy, .4), 0);
  const view = {}, hits = [];
  for (let t = 0; t <= a.dur; t += 1 / 60) if (crossedImpact({ weapon: 'gs', state: 'atk', combo: -1, cur: a, t }, view)) hits.push(t);
  assert.equal(hits.length, 2); assert.ok(hits[0] >= a.h0 && hits[1] >= a.h1);
  const one = {}; let n = 0; const h = WTYPES.gs.heavy;
  for (let t = 0; t <= h.dur; t += 1 / 60) if (crossedImpact({ weapon: 'gs', state: 'atk', combo: -1, cur: h, t }, one)) n++;
  assert.equal(n, 1);
});
