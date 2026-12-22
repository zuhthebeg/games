import test from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
const { Sim, neutralInput } = await import('../js/sim.js');
const { WTYPES, QUESTS, moveIdOf, DMG_SCALE, moveOf } = await import('../js/data.js');

function solo() {
  const s = new Sim(QUESTS[0], { weapon: 'bow', w: { bow: 1 }, armor: 1 }, 123); s.m.think = 1e4; s.m.state = 'flinch'; s.m.dur = 1e4;
  s.p.x = s.m.x; s.p.z = s.m.z - 12; return s;
}
const tick = (s) => { s.stop = s.slow = 0; s.step({ [s.p.id]: neutralInput() }); s.drainEvents(); };

test('a bow dodge counter rolls while it shoots and looses as it comes out of the tumble', () => {
  const a = WTYPES.bow.dodgeCounter;
  assert.ok(a.dodge && a.shot && a.roll > 3 && a.h0 > .2 && a.h0 < a.rollT, 'fires mid-roll, before the roll ends');
  assert.equal(a.mv1, WTYPES.bow.heavy.mv1, 'same power as a full draw');
  assert.equal(moveOf(WTYPES.bow, 'counter'), a, 'co-op checks the counter by its own move');
});

test('a standing counter rolls to the side, alternating; the arrow still aims at the beast', () => {
  const s = solo(), p = s.p;
  const yaw0 = Math.atan2(s.m.x - p.x, s.m.z - p.z);
  s.startCounter(p.yaw, false);
  assert.equal(moveIdOf(p), 'counter');
  const side1 = Math.sign(Math.sin(p.croll.yaw - yaw0));
  const x0 = p.x, z0 = p.z; let arrow = null, shotT = null;
  for (let i = 0; i < 30; i++) { tick(s); const a = s.arrows.find(x => x.counter); if (a && !arrow) { arrow = { ...a }; shotT = p.t; } }
  const moved = Math.hypot(p.x - x0, p.z - z0);
  assert.ok(moved > 3.5, 'rolled ' + moved);
  // Mostly sideways to the beast, not toward or away from it.
  const along = ((p.x - x0) * Math.sin(yaw0) + (p.z - z0) * Math.cos(yaw0));
  assert.ok(Math.abs(along) < 1.2, 'sideways ' + along);
  assert.ok(arrow && shotT < WTYPES.bow.dodgeCounter.rollT, 'shot during the roll');
  assert.ok(Math.abs(Math.atan2(Math.sin(arrow.yaw - yaw0), Math.cos(arrow.yaw - yaw0))) < .25, 'aimed at the beast');
  while (p.state === 'atk') tick(s);
  s.startCounter(p.yaw, false);
  assert.equal(Math.sign(Math.sin(p.croll.yaw - Math.atan2(s.m.x - p.x, s.m.z - p.z))), -side1, 'next one rolls the other way');
});

test('with a direction held the counter rolls that way', () => {
  const s = solo(), p = s.p, x0 = p.x;
  s.startCounter(Math.PI / 2, true);
  for (let i = 0; i < 30; i++) tick(s);
  assert.ok(p.x - x0 > 3.5);
});

test('the view tumbles along the roll, then comes up low turning to the beast before it looses', async () => {
  const { bowClipName, crollYaw, CROLL } = await import('../js/bow-motion.js');
  const { bowPoseTargets, BOW_TUMBLE, BOW_COUNTER_CROUCH } = await import('../js/bow-pose.js');
  const a = WTYPES.bow.dodgeCounter;
  assert.equal(BOW_TUMBLE, CROLL.tumble);
  const p = (t) => ({ state: 'atk', cur: a, combo: -1, counter: true, t, yaw: 0, croll: { yaw: Math.PI / 2 } });
  assert.equal(bowClipName(p(.1)), 'roll');
  assert.equal(bowClipName(p(.27)), 'release');
  assert.ok(Math.abs(crollYaw(p(.05)) - Math.PI / 2) < 1e-6, 'faces the roll while tumbling');
  assert.ok(Math.abs(crollYaw(p(a.h0))) < 1e-6, 'faces the beast when it looses');
  assert.equal(bowPoseTargets(p(.1)).drop, 0, 'no crouch on the tumble');
  assert.ok(bowPoseTargets(p(.28), BOW_COUNTER_CROUCH).drop > .25, 'comes up low');
  assert.ok(bowPoseTargets(p(a.h0 + .03)).kick > .2, 'hard kick on the loose');
});
