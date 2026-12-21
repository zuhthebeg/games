import test from 'node:test'; import assert from 'node:assert/strict';
import { Sim } from '../js/sim.js'; import { QUESTS, WTYPES } from '../js/data.js';
const sim = (w = 'gs') => { const s = new Sim(QUESTS[0], { weapon: w, w: { [w]: 1 }, armor: 1 }, 3); s.p.x = 0; s.p.z = 0; s.m.x = 0; s.m.z = 20; return s; };
const tap = (s, n = 1) => { s.p.buffer.roll = 1; if (s.p.weapon === 'ln') s.p.input = { ...s.p.input, moveZ: 127 }; // a lance dodge with no direction raises the shield (2026-12-21)
  for (let i = 0; i < n; i++) { s.updPlayer(1 / 60); s.clock += 1 / 60; } };
test('every dodge spends its stamina, a perfect dodge refunds none (user 2026-12-21)', () => {
  for (const w of ['gs', 'db', 'hm', 'ln', 'bow']) {
    const s = sim(w), p = s.p; tap(s); assert.equal(p.state, 'roll', w); assert.equal(p.st, 100 - WTYPES[w].rollCost, w);
    const st = p.st; s.perfectDodge(0, 0); assert.equal(p.st, st, w + ' perfect dodge keeps the cost');
  }
});
test('without the stamina for it the dodge does not go out and the bar is flagged', () => {
  const s = sim('gs'), p = s.p, ev = []; const emit = s.emit.bind(s); s.emit = (t, e) => { ev.push(t); return emit(t, e); };
  p.st = WTYPES.gs.rollCost - 1; p.stDelay = 5; tap(s);
  assert.equal(p.state, 'idle'); assert.ok(ev.includes('tired')); assert.equal(p.buffer.roll, 0);
});
test('back-to-back dodges run the bar down', () => {
  const s = sim('gs'), p = s.p; let rolls = 0;
  for (let k = 0; k < 8; k++) { tap(s); if (p.state === 'roll') rolls++; for (let i = 0; i < 40; i++) { s.updPlayer(1 / 60); s.clock += 1 / 60; } }
  assert.ok(rolls <= 5, 'rolls: ' + rolls); assert.ok(p.st < WTYPES.gs.rollCost + 30);
});
