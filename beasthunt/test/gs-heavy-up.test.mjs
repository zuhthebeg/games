// Greatsword heavy (2026-12-14): a short heavy press is a rising cut (the chop clip
// played backwards); the full-charge slam's blade turns over the top in the body's plane.
import test from 'node:test'; import assert from 'node:assert/strict';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
const { gsClipName, gsClipTime, GS_UP } = await import('../js/gs-phase.js');
const { WTYPES } = await import('../js/data.js');
const { gsSlamAngle, GS_SLAM_PATH } = await import('../js/gs-motion.js');

test('a short heavy press rises from low through the hit and over the head, then settles to ready', () => {
  const a = WTYPES.gs.combo.moves[3], c = { duration: 1.27, impact: [.6, .8] };
  assert.equal(a.sw, 'up'); assert.equal(gsClipName({ state: 'atk', cur: a, combo: 3 }), 'v');
  const at = t => gsClipTime({ state: 'atk', cur: a, t }, c);
  assert.equal(at(0), GS_UP.low); assert.equal(at(a.h0), GS_UP.hit);
  assert.ok(Math.abs(at(a.h1) - GS_UP.top) < 1e-9); assert.ok(Math.abs(at(a.dur)) < 1e-9);
  let prev = at(0); for (let t = .01; t <= a.dur; t += .01) { const v = at(t); assert.ok(v <= prev + 1e-12, 'clip only runs backwards'); prev = v; }
});
test('the full-charge slam heaves the tip behind the head, then brings it over the top onto the floor', () => {
  const a = WTYPES.gs.heavy, impact = -17;
  const th = t => gsSlamAngle(a, t, impact);
  assert.equal(th(0), GS_SLAM_PATH.hold);
  assert.ok(th(GS_SLAM_PATH.top) > 180, 'tip behind the head at the top');
  assert.equal(th(a.h0), impact); assert.equal(th((a.h0 + a.h1) / 2), impact);
  let prev = th(GS_SLAM_PATH.top); for (let t = GS_SLAM_PATH.top; t <= a.h0; t += .005) { const v = th(t); assert.ok(v <= prev + 1e-9, 'downswing passes over the top, never back'); prev = v; }
  assert.ok(th(a.dur) > 60, 'lifted back up after the hit');
});
