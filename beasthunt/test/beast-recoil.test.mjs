import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { RECOIL, recoilWeight, newRecoil, recoilKick, recoilStep, recoilPose } from '../js/beast-recoil.js';
const peak = (weapon, mv, opts, scale = 1) => {
  const r = newRecoil(); recoilKick(r, 0, 0, 0, 3, recoilWeight(weapon, mv, opts), scale);
  let pk = 0; for (let i = 0; i < 90; i++) pk = Math.max(pk, recoilStep(r, 1 / 60));
  return { pk, rest: Math.hypot(r.x, r.z, r.vx, r.vz) };
};

test('heavier weapons and bigger blows shove further, then the body settles back', () => {
  const bow = peak('bow', 1), db = peak('db', 1), kt = peak('kt', 1), hm = peak('hm', 1), big = peak('hm', 1.8), fin = peak('hm', 1.8, { finisher: true });
  assert.ok(bow.pk < db.pk && db.pk < kt.pk && kt.pk < hm.pk && hm.pk < big.pk && big.pk < fin.pk);
  assert.ok(kt.pk > .05 && big.pk > .15 && fin.pk <= RECOIL.max + 1e-9);
  for (const x of [bow, db, kt, hm, big, fin]) assert.ok(x.rest < 1e-3, 'back at rest in 1.5 s');
  assert.ok(peak('hm', 1.8, {}, 2).pk < big.pk, 'a bigger beast moves less');
});

test('the push goes away from the hunter and the back leans the same way', () => {
  const r = newRecoil(); recoilKick(r, 0, 0, 0, 3, 1); recoilStep(r, .05);
  assert.ok(r.z > 0 && Math.abs(r.x) < 1e-9);
  const facing = recoilPose(r, 0), away = recoilPose(r, Math.PI), side = recoilPose(r, Math.PI / 2);
  assert.ok(facing.pitch > 0 && away.pitch < 0 && Math.abs(side.pitch) < 1e-9 && side.roll !== 0 && facing.y < 0);
  const still = newRecoil(); recoilStep(still, 1 / 60); assert.deepEqual(recoilPose(still, 1), { x: 0, z: 0, y: -0, pitch: 0, roll: -0 });
});

test('game.js kicks on the local hunter hit and draws after the interpolated body is placed', () => {
  const src = readFileSync(new URL('../js/game.js', import.meta.url), 'utf8');
  assert.match(src, /weaponHitFeel\(e\) \{\n\s+const p = this\.p; if \(!p \|\| !this\.parts\) return;\n\s+this\.recoilHit\?\.\(e, p\);/);
  assert.match(src, /this\.G\.root\.position\.set\(m\.x,m\.y,m\.z\);[\s\S]{0,1400}this\.beastRecoil\?\.\(dt\);\n(\s+this\.monFlashPrep\?\.\(\); this\.monFlashV\?\.update\(dt\);\n)?(\s+this\.spiritGlowTick\?\.\(\);\n)?\s+\/\/ Recovery is an explicit re-entry boundary/);
});
