// Greatsword weight and single edge (2026-12-14): view-only clock, blade lag, lean, blade shape.
import test from 'node:test'; import assert from 'node:assert/strict';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
const { gsClipTime, gsLift, gsSettle, gsSwingAt } = await import('../js/gs-phase.js');
const { WTYPES } = await import('../js/data.js');

test('greatsword clock: slow heave, fast into the hit, comes to rest, heaved back; markers kept', () => {
  const a = WTYPES.gs.light[0], c = { duration: 1.27, impact: [.6, .8] };
  const at = t => gsClipTime({ state: 'atk', cur: a, t }, c);
  assert.equal(at(a.h0), .6); assert.ok(Math.abs(at(a.h1) - .8) < 1e-10); assert.ok(Math.abs(at(a.dur) - 1.27) < 1e-10);
  assert.ok(at(a.h0 / 2) < .6 / 2 * .7, 'first half of the wind-up covers well under half the clip');
  const late = (at(a.h0) - at(a.h0 - .02)) / .02, early = (at(.02) - at(0)) / .02;
  assert.ok(late > early * 4, 'the blade gathers speed into the hit');
  assert.ok(gsLift(1) === 1 && gsSettle(1) === 1 && gsSettle(0) === 0);
  assert.ok(gsSwingAt(a) > a.h0 / 2 && gsSwingAt(a) < a.h0);
});

test('greatsword blade trails the hands, is held within the wrists, and meets the hit exactly', async () => {
  const { gsBladeLag, gsLean, GS_WEIGHT } = await import('../js/gs-motion.js');
  const st = {}, ang = (a, b) => Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])));
  gsBladeLag(st, [0, 1, 0], 0);
  let out, maxLag = 0;
  for (let i = 1; i <= 12; i++) { const r = i / 12 * Math.PI / 2, want = [Math.sin(r), Math.cos(r), 0]; out = gsBladeLag(st, want, 1 / 60); maxLag = Math.max(maxLag, ang(out, want)); }
  assert.ok(maxLag > .1, 'the blade lags a fast swing');
  assert.ok(maxLag <= GS_WEIGHT.lag + 1e-6, 'but only so far');
  const want = [1, 0, 0]; out = gsBladeLag(st, want, 1 / 60, 0, true);
  assert.ok(ang(out, want) < 1e-9, 'on the hit frame the blade is where the hit is');
  const a = WTYPES.gs.light[0];
  assert.equal(gsLean({ state: 'atk', cur: a, t: a.h0 }), 0);
  const l1 = gsLean({ state: 'atk', cur: a, t: a.h0 + .06 }), l2 = gsLean({ state: 'atk', cur: a, t: a.h0 + .5 });
  assert.ok(l1 > .1 && l2 < l1 / 3, 'the trunk folds over the blow, then rises');
});

test('greatsword is single-edged: thick flat spine on one side, one bevelled edge, point on the centre line', async () => {
  const { GS_BLADE_STATIONS } = await import('../js/models.js');
  const { gsEdgeTurn } = await import('../js/gs-motion.js');
  const st = GS_BLADE_STATIONS(2.12);
  for (const [z, xs, xe, ts, tb] of st.slice(0, -1)) { assert.ok(xs > 0 && xe < 0, 'spine +x, edge -x at ' + z); assert.ok(ts > tb, 'spine thicker than the flat'); assert.ok(-xe > xs, 'broad toward the edge'); }
  const tip = st.at(-1); assert.equal(tip[0], 2.12); assert.ok(Math.abs(tip[1]) < .05 && tip[1] === tip[2]);
  assert.equal(gsEdgeTurn('v'), Math.PI); assert.equal(gsEdgeTurn('h'), 0); assert.equal(gsEdgeTurn('heavy'), 0);
});
