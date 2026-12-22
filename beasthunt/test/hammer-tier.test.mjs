import test from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
const { WTYPES } = await import('../js/data.js');
const { hammerPose, hammerMove, hammerTier } = await import('../js/hammer-motion.js');

const H = WTYPES.hm.heavy;
const rel = (frac, t) => ({ state: 'atk', cur: H, combo: -1, frac, t });

test('a charged release grows with the charge: side swing, rising strike, then the slam', () => {
  assert.equal(H.sw, 'heavy', 'data move unchanged (sim and wire)');
  assert.equal(hammerMove(rel(0)), 'hside');
  assert.equal(hammerMove(rel(.3)), 'hside');
  assert.equal(hammerMove(rel(.34)), 'hup');
  assert.equal(hammerMove(rel(.66)), 'hup');
  assert.equal(hammerMove(rel(2 / 3)), 'heavy');
  assert.equal(hammerMove(rel(1)), 'heavy');
});

test('unknown charge (remote hunter), bat swing, lights and the finisher keep their moves', () => {
  assert.equal(hammerTier({ state: 'atk', cur: H, combo: -1 }), -1);
  assert.equal(hammerMove({ state: 'atk', cur: H, combo: -1 }), 'heavy');
  assert.equal(hammerMove({ cur: WTYPES.hm.bat, combo: -2, frac: .1 }), 'bat');
  assert.equal(hammerMove({ cur: WTYPES.hm.light[2], combo: 2, frac: .1 }), 'v');
  assert.equal(hammerMove({ cur: WTYPES.hm.combo.moves[5], combo: 5, frac: .1 }), 'golf');
});

test('at contact the head is level for the side swing, up for the rising strike, down for the slam', () => {
  const at = (f) => hammerPose(rel(f, H.h0 + 1e-4));
  const side = at(.1), up = at(.5), slam = at(1);
  assert.ok(Math.abs(side.d[2]) < .2, 'side swing head level ' + side.d[2]);
  assert.ok(side.s[1] < -.8, 'side swing travels across the body');
  assert.ok(up.d[2] > .5 && up.s[2] > .8, 'rising strike head up and travelling up');
  assert.ok(slam.d[2] < -.2 && slam.s[2] < -.8, 'full charge still buries the slam');
  assert.ok(up.lift > slam.lift - .2 && up.lift > .05, 'rising strike lifts onto the toes');
});

test('every release pose stays as smooth as the slam from the wind-up through recovery', () => {
  for (const f of [.1, .5, 1]) {
    let prev = hammerPose(rel(f, 0));
    for (let t = .01; t <= H.dur; t += .01) {
      const o = hammerPose(rel(f, t));
      const jump = Math.max(...o.g.map((v, i) => Math.abs(v - prev.g[i])), ...o.d.map((v, i) => Math.abs(v - prev.d[i])));
      assert.ok(jump < .3, `frac ${f} t ${t.toFixed(2)} jump ${jump}`);
      prev = o;
    }
  }
});
