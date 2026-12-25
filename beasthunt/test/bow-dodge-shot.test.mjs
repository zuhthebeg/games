import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
const { RSHOT, rollShotYaw, bowClipName, BOW_CLIPS } = await import('../js/bow-motion.js');
const shot = (t, extra = {}) => ({ weapon: 'bow', state: 'roll', t, yaw: Math.PI / 2, rollShot: { at: .16, yaw: 0, done: t >= .16 }, ...extra });

test('the dodge shot looses facing the aim, then tumbles out of the roll', () => {
  assert.equal(bowClipName(shot(.05)), 'release'); assert.equal(bowClipName(shot(.2)), 'release');
  assert.equal(bowClipName(shot(RSHOT.out + .01)), 'roll'); assert.equal(bowClipName(shot(.6)), 'roll');
  assert.equal(bowClipName({ weapon: 'bow', state: 'roll', t: .2, yaw: 1 }), 'roll', 'a plain roll is a roll');
  assert.equal(bowClipName(shot(.2, { dv: 1 })), 'roll', 'no dive');
  assert.ok(RSHOT.out > .16 + .1, 'the arrow is gone before the tumble');
});

test('the body faces the aim at the shot and the roll direction after the turn', () => {
  assert.ok(Math.abs(rollShotYaw(shot(.1))) < 1e-9);
  assert.ok(Math.abs(rollShotYaw(shot(RSHOT.out + RSHOT.turn + .01)) - Math.PI / 2) < 1e-9);
  const mid = rollShotYaw(shot(RSHOT.out + RSHOT.turn / 2)); assert.ok(mid > .3 && mid < 1.3);
  assert.equal(rollShotYaw({ state: 'roll', t: .1, yaw: .7 }), .7);
  assert.ok(BOW_CLIPS.roll && BOW_CLIPS.release);
});

test('the local hunter keeps that facing; the remote rig uses it too', () => {
  const g = fs.readFileSync(new URL('../js/game.js', import.meta.url), 'utf8');
  assert.match(g, /this\.dbRushYaw\?\.\(p\); this\.bowShotYaw\?\.\(p\);/);
  assert.match(g, /bowShotYaw\(p\) \{ const q = this\.p; if \(typeof rollShotYaw !== 'function'/);
  const b = fs.readFileSync(new URL('../js/bow-motion.js', import.meta.url), 'utf8');
  assert.match(b, /rshot\(p\) \? rollShotYaw\(p\)/);
});
