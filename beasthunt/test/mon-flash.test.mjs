import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
const THREE = await import('three');
const { MON_FLASH, MonFlash, flashKind, flashLeft, addTint } = await import('../js/mon-flash.js');
const beast = () => {
  const root = new THREE.Group(), skin = new THREE.MeshStandardMaterial({ color: 0x333333 }), eye = new THREE.MeshStandardMaterial({ emissive: 0xff2200 });
  root.add(new THREE.Mesh(new THREE.BoxGeometry(), skin), new THREE.Mesh(new THREE.BoxGeometry(), [skin, eye]));
  return { root, skin, eye };
};
const compile = (m) => { const sh = { uniforms: {}, vertexShader: '', fragmentShader: 'void main(){\n#include <dithering_fragment>\n}' }; m.onBeforeCompile(sh, null); return sh; };

test('the blink is chosen by the hit and fades out', () => {
  assert.equal(flashKind('weak el'), 'weak'); assert.equal(flashKind('', true), 'fin'); assert.equal(flashKind('dull'), 'dull'); assert.equal(flashKind('crit'), 'hit');
  assert.equal(flashLeft(0), 1); assert.equal(flashLeft(MON_FLASH.life), 0); assert.ok(flashLeft(.05) < 1 && flashLeft(.05) > flashLeft(.1));
});

test('every beast material gets one shared tint, once, and keeps its own shader hooks', () => {
  const { root, skin, eye } = beast(), f = new MonFlash(THREE.Color);
  let own = 0; eye.onBeforeCompile = () => { own++; };
  assert.equal(f.prepare(root), 2); assert.equal(f.prepare(root), 0, 'no second rebuild');
  const a = compile(skin), b = compile(eye);
  assert.equal(own, 1); assert.match(a.fragmentShader, /mix\(gl_FragColor\.rgb, uHitCol, uHit\);\n#include <dithering_fragment>/);
  assert.equal(a.uniforms.uHit, b.uniforms.uHit, 'one uniform for the whole beast');
  assert.notEqual(skin.customProgramCacheKey(), new THREE.MeshStandardMaterial().customProgramCacheKey());
  assert.equal(addTint(skin, f.uniforms), false);
});

test('a hit sets the colour and strength, which fade to nothing', () => {
  const { root } = beast(), f = new MonFlash(THREE.Color);
  f.hit(root, 'weak'); assert.equal(f.uniforms.uHitCol.value.getHex(), MON_FLASH.col.weak); assert.equal(f.uniforms.uHit.value, MON_FLASH.mix.weak);
  f.update(.05); assert.ok(f.uniforms.uHit.value > 0 && f.uniforms.uHit.value < MON_FLASH.mix.weak);
  for (let i = 0; i < 20; i++) f.update(1 / 60); assert.equal(f.uniforms.uHit.value, 0);
  f.hit(root, 'fin'); assert.equal(f.uniforms.uHit.value, MON_FLASH.mix.fin);
});

test('game.js lights the beast on the local hunter hit and fades it each frame', () => {
  const src = readFileSync(new URL('../js/game.js', import.meta.url), 'utf8');
  assert.match(src, /this\.recoilHit\?\.\(e, p\);\n\s+this\.monFlashHit\?\.\(e\);/);
  assert.match(src, /this\.beastRecoil\?\.\(dt\);\n\s+this\.monFlashPrep\?\.\(\); this\.monFlashV\?\.update\(dt\);/);
});
