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
  v.update(PRINTS.life - 1); assert.ok(v.batch.geometry.attributes.color.getW(0) < PRINT_LOOK.snow.a && v.batch.geometry.attributes.color.getW(0) > 0);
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

test('a boot and a roll share one snow batch with distinct stamps, no opaque corners, no stale quads', () => {
  const scene = new THREE.Scene(), v = new HunterPrints(scene, 'snow');
  v.add(printOf(0, 0, Math.PI/2)); v.update(2); v.add(printOf(2, 4, 0, true));
  assert.deepEqual(scene.children, [v.batch]);
  const { position, uv } = v.batch.geometry.attributes;
  assert.ok(position.getX(2) > position.getX(0));
  assert.equal(uv.getX(0), 0); assert.equal(uv.getX(4), .5);
  const map = v.batch.material.map, {data, width, height} = map.image;
  const alpha = (x,y) => data[4*(y*width+x)+3];
  for (const x of [0,width/2-1,width/2,width-1]) {
    for (const y of [0,height-1]) assert.equal(alpha(x,y), 0);
  }
  assert.ok(alpha(width/4, height*.75)>128 && alpha(width*.75, height/2)>128);
  v.update(PRINTS.life-2);
  assert.equal(v.batch.geometry.drawRange.count, 6);
  assert.equal(uv.getX(0), .5); assert.ok(position.getZ(0)>3);
  let disposed = false; map.addEventListener('dispose',()=>disposed=true);
  v.dispose(); assert.ok(disposed); assert.equal(scene.children.length,0);
});

test('non-snow prints still fade and expire on soft ground',()=>{
  const scene = new THREE.Scene(), v = new HunterPrints(scene, 'swamp');
  v.add(printOf(0, 0, 0)); v.update(PRINTS.life - 1);
  assert.ok(v.prints[0].mesh.material.opacity < PRINT_LOOK.swamp.a && v.prints[0].mesh.material.opacity > 0);
  v.update(1.1); assert.equal(scene.children.length, 0); v.dispose();
});
