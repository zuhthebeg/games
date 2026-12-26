import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
const { BREATH, coldAir, breathHard, breathGap, breathTick } = await import('../js/hunter-breath.js');

test('cold air: the snowfield always, the temperate maps only at night, never the hot ones', () => {
  assert.equal(coldAir('snow', 'clear'), true); assert.equal(coldAir('forest', 'night'), true);
  assert.equal(coldAir('forest', 'clear'), false); assert.equal(coldAir('volcano', 'night'), false); assert.equal(coldAir('dune', 'night'), false);
});

test('the harder the hunter works, the quicker the breath', () => {
  const rest = { state: 'idle', st: 100 }, walk = { ...rest, moving: .3 }, run = { ...rest, moving: 1 }, sprint = { ...run, spr: 1 }, spent = { ...rest, st: 10 };
  const gaps = [rest, walk, run, sprint, spent].map(p => breathGap(breathHard(p)));
  for (let i = 1; i < gaps.length; i++) assert.ok(gaps[i] < gaps[i - 1], String(gaps));
  assert.equal(breathHard({ state: 'down', st: 100 }), -1); assert.equal(breathGap(-1), 0);
});

test('a breath goes out once per gap, with its effort', () => {
  const s = {}, p = { state: 'idle', st: 100, moving: 1 }; let n = 0, hard = null;
  for (let t = 0; t < 10; t += 1 / 60) { const h = breathTick(s, p, 1 / 60); if (h != null) { n++; hard = h; } }
  assert.ok(Math.abs(n - 10 / BREATH.run) <= 1, String(n)); assert.equal(hard, .6);
  const q = { state: 'dead' }; assert.equal(breathTick(s, q, .1), null); assert.equal(s.t, undefined);
});

test('the game puffs from the head after the pose is set, only in cold air', () => {
  const g = fs.readFileSync(new URL('../js/game.js', import.meta.url), 'utf8');
  assert.match(g, /this\.coldAir = typeof coldAir === 'function' && coldAir\(d\.biome, wx\);/);
  assert.match(g, /this\.tiredPose\?\.\(H,p,dt\); this\.breathPuff\?\.\(H,p,dt\); \} \}/);
  assert.match(g, /if \(!this\.coldAir \|\| typeof breathTick !== 'function'/);
});
