import test from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
const { WTYPES } = await import('../js/data.js');
const { bowPoseTargets, BOW_RHYTHM } = await import('../js/bow-pose.js');
const { looseFeel } = await import('../js/bow-feel.js');

const L = WTYPES.bow.light;
const at = (combo, t) => bowPoseTargets({ state: 'atk', cur: L[combo], combo, t });

test('each quick shot sits lower into the draw and kicks back harder than the one before', () => {
  const draw = [0, 1, 2].map(c => at(c, L[c].h0 - .01).drop), kick = [0, 1, 2].map(c => at(c, L[c].h0 + .03).kick);
  assert.ok(draw[0] < draw[1] && draw[1] < draw[2], 'draw crouch grows');
  assert.ok(kick[0] < kick[1] && kick[1] < kick[2], 'release kick grows');
  assert.ok(Math.abs(draw[2] - BOW_RHYTHM[2].drop) < .01);
  assert.ok(at(2, L[2].h0 + .4).drop < .01, 'stands back up after the shot');
  assert.equal(at(2, 0).drop, 0, 'starts upright');
});

test('the third quick shot closes the volley with a firmer push and a ring at the feet', () => {
  const one = looseFeel(L[0].mv, false, 1), three = looseFeel(L[2].mv, false, 3);
  assert.equal(one.ring, 0);
  assert.ok(three.ring > 0 && three.fov > one.fov && three.shake > one.shake);
  assert.equal(looseFeel(WTYPES.bow.heavy.mv1, false, 3).k, 1, 'a full draw is unchanged');
});

test('the game takes the shot stage from the hunter still in that attack (arrows carry no stage solo)', async () => {
  const { readFileSync } = await import('node:fs');
  const g = readFileSync(new URL('../js/game.js', import.meta.url), 'utf8');
  assert.match(g, /q\.combo >= 0 && q\.combo <= 2 \? q\.combo \+ 1 : 0;\n    const f = looseFeel\(e\.mv, e\.counter, stage\)/);
});
