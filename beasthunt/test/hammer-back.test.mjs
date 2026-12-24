import test from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
const { WTYPES } = await import('bh/data');
const { hammerPose, hammerMove } = await import('../js/hammer-motion.js');
const { hmLightFeel, HM_BACK, HM_LIGHT } = await import('../js/hm-feel.js');

const node3 = WTYPES.hm.combo.moves[3];
const at = (t, combo, cur) => ({ state: 'atk', t, cur, combo });

test('B after light 1 plays the backhand; light 1 and the other branches keep their moves', () => {
  assert.equal(node3.sw, 'h', 'the data move is unchanged');
  assert.equal(hammerMove({ cur: node3, combo: 3 }), 'back');
  assert.equal(hammerMove({ cur: WTYPES.hm.light[0], combo: 0 }), 'h');
  assert.equal(hammerMove({ cur: WTYPES.hm.combo.moves[4], combo: 4 }), 'spin');
});

test('the backhand starts low on the left where light 1 ended and swings across to the right', () => {
  const start = hammerPose(at(0, 3, node3)), hit = hammerPose(at(node3.h0, 3, node3)), end = hammerPose(at(node3.h1, 3, node3));
  const l1end = hammerPose(at(WTYPES.hm.light[0].h1, 0, WTYPES.hm.light[0]));
  assert.ok(start.d[1] < -.5, 'head starts on the left'); assert.ok(l1end.d[1] < -.5, 'light 1 ends on the left');
  assert.ok(hit.d[0] > .8, 'head in front at contact'); assert.ok(hit.s[1] > .5, 'travelling to the right');
  assert.ok(end.d[1] > .5, 'ends on the right');
});

test('its hit flings debris to the right, light 1 to the left', () => {
  assert.equal(hmLightFeel('h', 3), HM_BACK); assert.equal(HM_BACK.jets[0].side, -1); assert.equal(HM_LIGHT.h.jets[0].side, 1);
  assert.equal(hmLightFeel('spin', 3), null);
});

test('B again after the backhand swings back from the right, so repeated presses alternate (round #82)', () => {
  const alt = { cur: node3, combo: 3, hmAlt: true };
  assert.equal(hammerMove(alt), 'h');
  const start = hammerPose({ state: 'atk', t: 0, cur: node3, combo: 3, hmAlt: true }), end = hammerPose({ state: 'atk', t: node3.h1, cur: node3, combo: 3, hmAlt: true });
  assert.ok(start.d[1] > .5, 'starts on the right, where the backhand ended'); assert.ok(end.d[1] < -.5, 'ends on the left');
  assert.equal(hmLightFeel('h', 3, 'h'), HM_LIGHT.h); assert.equal(hmLightFeel('h', 3, 'back'), HM_BACK);
});

test('syncHunterHammer picks the alternate swing when a node-3 blow follows a backhand', async () => {
  const { readFileSync } = await import('node:fs');
  const src = readFileSync(new URL('../js/hammer-motion.js', import.meta.url), 'utf8');
  assert.match(src, /hm\.alt = p\.state === 'atk' && p\.combo === 3 && p\.cur\?\.sw === 'h' && hm\.move === 'back';/);
  assert.match(src, /hm\.move = p\.state === 'atk' \? hammerMove\(pa\) : null;/);
  const g = readFileSync(new URL('../js/game.js', import.meta.url), 'utf8');
  assert.match(g, /hmLightFeel\(p\.cur\?\.sw, p\.combo, this\.H\?\.hm\?\.move\)/);
});
