import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { ktChainFeel } from '../js/kt-feel.js';
test('katana chain lands harder at every step and the finish is the hardest', () => {
  const a = ktChainFeel(1, 'h'), b = ktChainFeel(2, 'h2'), c = ktChainFeel(3, 'v'), d = ktChainFeel(4, 'v');
  for (const k of ['size', 'shake', 'stop', 'fov']) { assert.ok(a[k] < b[k] && b[k] < c[k] && c[k] < d[k], k); }
  assert.equal(d.ring, true); assert.equal(c.ring, false); assert.equal(a.edge, false);
  assert.ok(d.stop <= .12 && d.shake <= .5, 'finish stays under the generic finisher kick');
});
test('a falling cut stands its streak up (the third, diagonal one leans), side cuts stay flat', () => {
  assert.ok(Math.abs(ktChainFeel(4, 'v').roll) > 1.2);
  const k = Math.abs(ktChainFeel(3, 'v').roll); assert.ok(k > .6 && k < 1.1, 'the kesa streak leans across');
  assert.ok(Math.abs(ktChainFeel(1, 'h').roll) < .5); assert.ok(Math.abs(ktChainFeel(2, 'h2').roll) < .5);
  assert.equal(ktChainFeel(3, 'v').edge, true);
  assert.deepEqual(ktChainFeel(undefined, 'h'), ktChainFeel(1, 'h'));
});
test('game.js uses the chain feel only for plain katana cuts', () => {
  const src = fs.readFileSync(new URL('../js/game.js', import.meta.url), 'utf8');
  assert.match(src, /chain=!\(cross\|\|draw\|\|iai\)\?ktChainFeel\(e\.comboStage,p\.cur\?\.sw\)/);
});
