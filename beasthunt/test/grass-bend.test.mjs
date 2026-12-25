import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
const THREE = await import('three');
const { GRASS, leanFor, grassActors, GrassBend } = await import('../js/grass-bend.js');

test('grass leans most at the centre and not at all outside the reach', () => {
  assert.equal(leanFor(0, 1), GRASS.max); assert.equal(leanFor(1.2, 1), 0); assert.ok(leanFor(.5, 1) > 0 && leanFor(.5, 1) < GRASS.max);
  const a = grassActors([{ x: 0, z: 0, state: 'run' }, { x: 3, z: 0, state: 'roll' }, { x: 9, z: 9, state: 'dead' }], { x: 5, z: 5, state: 'walk', y: 0 }, 2);
  assert.equal(a.length, 3); assert.equal(a[1].r, GRASS.roll); assert.equal(a[2].r, GRASS.beast * 2);
  assert.equal(grassActors([], { x: 0, z: 0, state: 'fly', y: 3 }, 1).length, 0, 'a flying beast does not touch the grass');
});

test('a tuft tilts away about its foot and springs back after the hunter leaves', () => {
  const geo = new THREE.ConeGeometry(.14, .5, 3), im = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial(), 2), d = new THREE.Object3D();
  d.position.set(0, .22, 0); d.updateMatrix(); im.setMatrixAt(0, d.matrix); d.position.set(10, .22, 0); d.updateMatrix(); im.setMatrixAt(1, d.matrix);
  im.userData.tufts = true; const g = new THREE.Group(); g.add(im);
  const v = new GrassBend(GrassBend.find(g)); assert.equal(v.n, 2);
  for (let i = 0; i < 30; i++) v.update([{ x: -.3, z: 0, r: GRASS.hunter }], 1 / 60);
  const m = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3();
  im.getMatrixAt(0, m); m.decompose(p, q, s); const up = new THREE.Vector3(0, 1, 0).applyQuaternion(q);
  assert.ok(up.x > .3, 'leans away from the hunter (+x)'); assert.ok(Math.abs((p.y - .25 * Math.cos(v.base[0].lean)) - (.22 - .25)) < .02, 'foot stays put');
  im.getMatrixAt(1, m); m.decompose(p, q, s); assert.ok(Math.abs(p.x - 10) < 1e-6 && Math.abs(new THREE.Vector3(0, 1, 0).applyQuaternion(q).y - 1) < 1e-6, 'far tuft untouched');
  for (let i = 0; i < 180; i++) v.update([], 1 / 60);
  assert.ok(v.base[0].lean < .01, 'back upright');
});

test('the arena tags its tufts and game.js bends them every frame', () => {
  const md = fs.readFileSync(new URL('../js/models.js', import.meta.url), 'utf8'), g = fs.readFileSync(new URL('../js/game.js', import.meta.url), 'utf8');
  assert.match(md, /tufts\.userData\.tufts = true;/);
  assert.match(g, /const tf = GrassBend\.find\(ar\.group\); if \(tf\) this\.grassV = new GrassBend\(tf\);/);
  assert.match(g, /this\.grassV\.update\(grassActors\(this\.sim\.players, this\.sim\.m, this\.def\?\.scale\), dt\);/);
});
