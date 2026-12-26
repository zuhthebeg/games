import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
const THREE = await import('three');
const { STEPS, footStep, stepLandings } = await import('../js/hunter-steps.js');

test('a foot lands once per lift, after it has cleared the ground', () => {
  const f = {}; const ys = [.12, .12, .2, .4, .6, .4, .2, .13, .12, .12, .3, .6, .13];
  const hits = ys.map((y) => footStep(f, y, 1 / 60)); assert.equal(hits.filter(Boolean).length, 2);
  const g = {}; assert.equal([.15, .17, .16, .18, .15].map((y) => footStep(g, y, 1 / 60)).some(Boolean), false, 'a shuffle is no step');
});

test('landings only come from a freely running hunter, at the foot', () => {
  const root = new THREE.Group(), L = new THREE.Bone(), R = new THREE.Bone(); root.add(L, R); R.position.set(-.2, .12, 0); L.position.set(.2, .12, 0);
  const H = { root, gs: { bones: { LeftFoot: L, RightFoot: R } } };
  const run = { state: 'idle', moving: 1 }, n = (p) => { let c = 0; for (const y of [.12, .5, .12, .5, .12]) { L.position.y = y; root.updateMatrixWorld(true); c += stepLandings(H, p, 1 / 60).length; } return c; };
  assert.equal(n(run), 2); assert.equal(n({ state: 'atk', cur: {}, moving: 1 }), 0); assert.equal(n({ state: 'idle', moving: 0 }), 0);
  L.position.y = .5; root.updateMatrixWorld(true); stepLandings(H, run, 1 / 60); L.position.y = .12; root.updateMatrixWorld(true);
  const [p] = stepLandings(H, run, 1 / 60); assert.ok(Math.abs(p.x - .2) < 1e-9);
});

test('game.js puffs dust after the hunter pose is settled', () => {
  const src = readFileSync(new URL('../js/game.js', import.meta.url), 'utf8');
  assert.match(src, /this\.victoryPose\?\.\(H,p,dt\); this\.stepDust\?\.\(H,p,dt\); (this\.bracePose\?\.\(H,p,dt\); )?(this\.flinchPose\?\.\(H,p\); )?(this\.bouncePose\?\.\(H\); )?(this\.tiredPose\?\.\(H,p,dt\); )?(this\.breathPuff\?\.\(H,p,dt\); )?\} \}/);
  assert.match(src, /this\.burst\('dust', f\.x, \.05, f\.z/);
});
