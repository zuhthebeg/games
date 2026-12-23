import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
const THREE = await import('three');
const { MON_FLASH, MonFlash, flashKind, flashLeft } = await import('../js/mon-flash.js');
const beast = () => {
  const root = new THREE.Group(), skin = new THREE.MeshStandardMaterial({ color: 0x333333 }), eye = new THREE.MeshStandardMaterial({ emissive: 0xff2200, emissiveIntensity: 2 });
  root.add(new THREE.Mesh(new THREE.BoxGeometry(), skin), new THREE.Mesh(new THREE.BoxGeometry(), [skin, eye]));
  return { root, skin, eye };
};

test('the blink is chosen by the hit and fades out', () => {
  assert.equal(flashKind('weak el'), 'weak'); assert.equal(flashKind('', true), 'fin'); assert.equal(flashKind('dull'), 'dull'); assert.equal(flashKind('crit'), 'hit');
  assert.equal(flashLeft(0), 1); assert.equal(flashLeft(MON_FLASH.life), 0); assert.ok(flashLeft(.05) < 1 && flashLeft(.05) > flashLeft(.1));
});

test('a hit lights the skin and returns every material to what it was', () => {
  const { root, skin, eye } = beast(), f = new MonFlash();
  f.hit(root, 'weak'); assert.equal(f.mats.length, 2, 'shared materials once');
  f.update(1 / 60); assert.ok(skin.emissive.r > .4 && skin.emissive.b < skin.emissive.r, 'orange on the weak spot');
  for (let i = 0; i < 20; i++) f.update(1 / 60);
  assert.equal(skin.emissive.getHex(), 0x000000); assert.equal(eye.emissive.getHex(), 0xff2200); assert.equal(eye.emissiveIntensity, 2); assert.equal(skin.emissiveIntensity, 1);
});

test('an effect that changes a glow mid-blink keeps its own value', () => {
  const { root, eye } = beast(), f = new MonFlash();
  f.hit(root); f.update(1 / 60); eye.emissive.setHex(0x00ff00); eye.emissiveIntensity = 3;
  for (let i = 0; i < 20; i++) f.update(1 / 60);
  assert.equal(eye.emissive.getHex(), 0x00ff00); assert.equal(eye.emissiveIntensity, 3);
  f.hit(root, 'fin'); f.update(1 / 60); f.hit(root, 'hit'); for (let i = 0; i < 20; i++) f.update(1 / 60);
  assert.equal(eye.emissive.getHex(), 0x00ff00, 'a blink over a blink still ends on the real base');
});

test('game.js lights the beast on the local hunter hit and fades it each frame', () => {
  const src = readFileSync(new URL('../js/game.js', import.meta.url), 'utf8');
  assert.match(src, /this\.recoilHit\?\.\(e, p\);\n\s+this\.monFlashHit\?\.\(e\);/);
  assert.match(src, /this\.beastRecoil\?\.\(dt\);\n\s+this\.monFlashV\?\.update\(dt\);/);
});
