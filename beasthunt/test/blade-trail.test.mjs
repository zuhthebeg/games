import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
const THREE = await import('three');
const { BLADE_TRAIL, bladeTrailLook, bladeTrailColor, BladeTrail } = await import('../js/blade-trail.js');
const pair = (i) => ({ base: new THREE.Vector3(i * .1, 1, 0), tip: new THREE.Vector3(i * .1, 2, 0) });

test('later combo stages leave longer, brighter ribbons; the closing cut the longest and whitest', () => {
  const s1 = bladeTrailLook({ comboStage: 1, cur: {} }), s4 = bladeTrailLook({ comboStage: 4, cur: {} }), fin = bladeTrailLook({ comboStage: 4, cur: { finisher: true } });
  assert.ok(s1.len < s4.len && s1.bright < s4.bright && s4.white < fin.white);
  assert.equal(bladeTrailLook({ counter: true, cur: {} }).len, BLADE_TRAIL.fin.len);
  assert.equal(bladeTrailLook({ comboStage: 9, cur: {} }).len, BLADE_TRAIL.len[4]);
  assert.equal(bladeTrailColor(0x5ad1ff, null), 0x5ad1ff);
  const c = new THREE.Color(bladeTrailColor(0x3080ff, fin)); assert.ok(c.r > new THREE.Color(0x3080ff).r, 'whiter');
});

test('a ribbon keeps no more samples than its look allows', () => {
  const scene = new THREE.Scene(), t = new BladeTrail(scene), look = bladeTrailLook({ comboStage: 1, cur: {} });
  for (let i = 0; i < 20; i++) t.update(1 / 60, pair(i), true, 0x5ad1ff, look);
  assert.equal(t.samples.length, look.len);
  for (let i = 0; i < 20; i++) t.update(1 / 60, pair(i), true, 0x5ad1ff, bladeTrailLook({ comboStage: 4, cur: { finisher: true } }));
  assert.equal(t.samples.length, BLADE_TRAIL.fin.len); assert.ok(t.mesh.visible);
});

test('game.js draws the dual-blade and katana ribbons with the combo look', () => {
  const src = readFileSync(new URL('../js/game.js', import.meta.url), 'utf8');
  assert.match(src, /new BladeTrail\(this\.scene\), new BladeTrail\(this\.scene\)/);
  assert.match(src, /H\.dbTrails\[0\]\.update\(dt, tips\.R, active, col, look\); H\.dbTrails\[1\]\.update\(dt, tips\.L, active && p\.weapon!=='kt', col, look\);/);
});
