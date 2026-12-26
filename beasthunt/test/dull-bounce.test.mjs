import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
await import('three');
const { BOUNCE, bounceWeight, isDull, bounceEnv, bouncePush } = await import('../js/dull-bounce.js');

test('only a dull blow glances, and the bow never bounces', () => {
  assert.equal(isDull({ cls: 'dull' }), true); assert.equal(isDull({ cls: 'dull e-fire' }), true);
  assert.equal(isDull({ cls: 'weak' }), false); assert.equal(isDull({ cls: '' }), false); assert.equal(isDull(null), false);
  assert.equal(bounceWeight('bow'), 0); assert.ok(bounceWeight('gs') > bounceWeight('db'));
});

test('the kick peaks fast and is gone soon after; reduced motion keeps the body in place', () => {
  assert.equal(bounceEnv(0), 0); assert.equal(bounceEnv(BOUNCE.peak), 1); assert.equal(bounceEnv(BOUNCE.life), 0); assert.equal(bounceEnv(-.1), 0);
  assert.ok(Math.abs(bouncePush(1, BOUNCE.peak) - BOUNCE.push) < 1e-9);
  assert.equal(bouncePush(1, BOUNCE.peak, true), 0);
  assert.ok(BOUNCE.push <= .12, 'a hand width, not a knock-back');
});

test('game.js glances on the local hit, poses the local hunter last, and pushes the drawn root after placement', () => {
  const src = readFileSync(new URL('../js/game.js', import.meta.url), 'utf8');
  assert.match(src, /this\.spiritHit\?\.\(e, p\);\n\s+this\.dullHit\?\.\(e, p\);/);
  assert.match(src, /this\.bounceClear\?\.\(H\); this\.flinchClear\?\.\(H\);/);
  assert.match(src, /this\.flinchPose\?\.\(H,p\); this\.bouncePose\?\.\(H\); (this\.tiredPose\?\.\(H,p,dt\); )?(this\.breathPuff\?\.\(H,p,dt\); )?\} \}/);
  assert.match(src, /this\.H\.root\.rotation\.y = this\.H\.ease\.yaw;\n\s+this\.bounceRoot\?\.\(\);/);
});
