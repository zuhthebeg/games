// Greatsword charged heavy "spinning flash" (2026-12-21, the user's pick): a level
// sweep; a full charge turns once more into a second sweep that also lands.
import test from 'node:test'; import assert from 'node:assert/strict';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
import { LEGACY_QUESTS } from './legacy-quests.mjs';
const { Sim, neutralInput } = await import('../js/sim.js');
const { WTYPES, moveIdOf, moveOf } = await import('../js/data.js');
const { gsClipName, gsClipTime, GS_SWEEP } = await import('../js/gs-phase.js');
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
});

test('the cut plays the rig level slash; a full charge hands over to the jump slam (swapped 2026-12-21)', () => {
  const a = WTYPES.gs.heavyFull, h = WTYPES.gs.heavy, p = (cur, t) => ({ weapon: 'gs', state: 'atk', combo: -1, cur, t });
  const h2 = { duration: 1.8, impact: [.7333, 1.0667] }, slam = { duration: 2.1667, impact: [1.2333, 1.3667] };
  assert.equal(gsClipName(p(h, .1)), 'h2'); assert.equal(gsClipName(p(h, .9)), 'h2');
  assert.equal(gsClipName(p(a, a.h0)), 'h2'); assert.equal(gsClipName(p(a, a.h0 + GS_SWEEP.swap)), 'heavy');
  assert.ok(Math.abs(gsClipTime(p(h, h.h0), h2) - h2.impact[0]) < 1e-9);
  assert.ok(Math.abs(gsClipTime(p(a, a.h1), slam) - slam.impact[0]) < 1e-9);
  let prev = -1; for (let t = 0; t <= h.dur; t += 1 / 60) { const v = gsClipTime(p(h, t), h2); assert.ok(v >= prev - 1e-9); prev = v; }
  prev = -1; for (let t = a.h0 + GS_SWEEP.swap; t <= a.dur; t += 1 / 60) { const v = gsClipTime(p(a, t), slam); assert.ok(v >= prev - 1e-9); prev = v; }
  const view = {}, hits = [];
  for (let t = 0; t <= a.dur; t += 1 / 60) if (crossedImpact({ weapon: 'gs', state: 'atk', combo: -1, cur: a, t }, view)) hits.push(t);
  assert.equal(hits.length, 2); assert.ok(hits[0] >= a.h0 && hits[1] >= a.h1);
  const one = {}; let n = 0;
  for (let t = 0; t <= h.dur; t += 1 / 60) if (crossedImpact({ weapon: 'gs', state: 'atk', combo: -1, cur: h, t }, one)) n++;
  assert.equal(n, 1);
});
test('charging coils into the level cut windup the release starts from', () => {
  const meta = { duration: 1.8, impact: [.733, 1.067] }, p = { weapon: 'gs', state: 'charge', t: 0 };
  assert.equal(gsClipName(p), 'h2'); assert.equal(gsClipTime(p, meta), 0);
  p.t = 1.2; assert.ok(Math.abs(gsClipTime(p, meta) - GS_SWEEP.from) < 1e-9);
  const r = { weapon: 'gs', state: 'atk', combo: -1, cur: WTYPES.gs.heavy, t: 0 };
  assert.ok(Math.abs(gsClipTime(r, meta) - GS_SWEEP.from) < 1e-9);
});
