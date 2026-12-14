// Greatsword normal chain (2026-12-14): chop, rising cut, lift; poses chain end to start; a bite slows the swing.
import test from 'node:test'; import assert from 'node:assert/strict';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
const { WTYPES, GS_BITE, biteTicks } = await import('../js/data.js');
const { Sim, neutralInput } = await import('../js/sim.js');
const { gsComboPose, gsComboMove, GS_MOVES, GS_LIGHT, GS_READY, gsComboSwingAt } = await import('../js/gs-combo.js');
const L = WTYPES.gs.light;
const at = (node, t, start) => gsComboPose({ state: 'atk', cur: L[node], combo: node, t }, start);
const near = (a, b, e = 1e-6) => a.every((x, i) => Math.abs(x - b[i]) < e);

test('the chain is a chop, a rising cut and a lift, each heaved up longer than before', () => {
  assert.deepEqual(L.map(a => a.sw), GS_LIGHT);
  for (const a of L) assert.ok(a.h0 >= .38 && a.dur >= .95, a.sw);
  assert.ok(L[2].mv > L[1].mv && L[1].mv > L[0].mv);
  assert.equal(gsComboMove({ state: 'atk', cur: L[1], combo: 1 }), GS_MOVES.up);
  assert.equal(gsComboMove({ state: 'atk', cur: WTYPES.gs.combo.moves[3], combo: 3 }), null, 'B branch keeps its clip');
  assert.equal(gsComboMove({ state: 'atk', cur: WTYPES.gs.heavy, combo: -1 }), null, 'charged slam keeps its clip');
});
test('chop ends low with the tip down, the rising cut ends high on the left, the lift ends over the head', () => {
  const end = n => at(n, L[n].h1);
  assert.ok(end(0).d[2] < -.2 && end(0).g[2] < 1, 'chop buried low');
  assert.ok(end(1).d[2] > .6 && end(1).g[1] < -.2, 'rising cut over the left shoulder');
  assert.ok(end(2).g[2] > 1.7 && end(2).lift > .1, 'lift ends overhead, body raised');
  assert.ok(at(2, L[2].h0 * .6).crouch > .4, 'the lift loads from a deep squat');
});
test('a linked blow starts where the last follow-through left the blade', () => {
  for (let n = 1; n < 3; n++) {
    const start = GS_MOVES[GS_LIGHT[n - 1]].follow, p0 = at(n, 0, start);
    assert.ok(near(p0.g, start.g) && near(p0.d, start.d), 'stage ' + n);
  }
  assert.ok(near(at(0, 0).g, GS_READY.g));
  assert.ok(near(at(0, L[0].dur).g, GS_READY.g, 1e-3), 'hauled back to ready');
  for (const a of L) assert.ok(gsComboSwingAt(a) < a.h0 && gsComboSwingAt(a) > a.h0 * .5);
});
test('a chain blow that lands bites: the swing runs slow for a moment, and the coop chain bound allows it', () => {
  const s = new Sim({ mon: 'boar' }, { weapon: 'gs', w: { gs: 1 }, armor: 1 }, 1); s.p.lock = false; s.m.think = 999;
  Object.assign(s.p, { x: 0, z: 0, yaw: 0 }); s.mParts = () => [{ n: 'body', x: 0, z: 1, r: .5 }]; s.partBand = () => [0, 9];
  Object.assign(s.m, { state: 'flinch', dur: 10000 });
  s.startAtk(L[0], 0, 0, 0, false); let ticks = 0;
  while (s.p.state === 'atk' && ticks < 200) { s.step({ p1: neutralInput() }); ticks++; }
  const plain = Math.round(L[0].dur * 60), stop = Math.round(.06 * 60);
  assert.ok(ticks > plain + stop && ticks <= plain + stop + biteTicks('gs', 0) + 1, 'ticks ' + ticks);
  assert.equal(biteTicks('gs', 0), Math.ceil(GS_BITE.dur * (1 - GS_BITE.rate) * 60));
  assert.equal(biteTicks('gs', 3), 0); assert.equal(biteTicks('hm', 0), 0);
});
