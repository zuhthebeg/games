import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
const THREE = await import('three');
const { PRINTS, PRINT_LOOK, softGround, printOf, HunterPrints } = await import('../js/hunter-prints.js');

test('soft ground keeps prints, hard ground none', () => {
  for (const b of ['snow', 'dune', 'swamp', 'shore', 'volcano']) assert.ok(softGround(b), b);
  for (const b of ['forest', 'cliff', 'crystal', 'abyss', undefined]) assert.equal(softGround(b), false, String(b));
  const p = printOf(1, 2, .5), s = printOf(1, 2, .5, true);
  assert.deepEqual([p.x, p.z, p.yaw], [1, 2, .5]); assert.ok(s.l > p.l * 3 && s.w > p.w && s.deep);
});

test('prints fade out after their life and never pile up past the cap', () => {
  const sc = new THREE.Scene(), v = new HunterPrints(sc, 'snow');
  for (let i = 0; i < PRINTS.max + 10; i++) v.add(printOf(i * .3, 0, 0));
  assert.equal(v.prints.length, PRINTS.max);
  v.update(PRINTS.life - 1); assert.ok(v.prints[0].mesh.material.opacity < PRINT_LOOK.snow.a && v.prints[0].mesh.material.opacity > 0);
  v.update(1.01); assert.equal(v.prints.length, 0); assert.equal(sc.children.length, 0);
  const hard = new HunterPrints(sc, 'forest'); hard.add(printOf(0, 0, 0)); hard.update(.1); assert.equal(hard.prints.length, 0); hard.dispose(); v.dispose();
});

test('game.js leaves a print on every step and a scuff where a roll ends', () => {
  const g = fs.readFileSync(new URL('../js/game.js', import.meta.url), 'utf8');
  assert.match(g, /this\.printsV\?\.add\(printOf\(f\.x, f\.z, p\.yaw\)\)/);
  assert.match(g, /if \(b\.back < 0 && typeof printOf === 'function'\) this\.printsV\?\.add\(printOf\(f\.x, f\.z, p\.yaw, true\)\)/);
  assert.match(g, /this\.birdsTick\?\.\(dt\); this\.printsV\?\.update\(dt\);/);
  assert.match(g, /this\.printsV = new HunterPrints\(sc, d\.biome\)/);
});
