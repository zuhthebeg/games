import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const { BREAK_FEEL, breakSpot } = await import('../js/break-feel.js');

test('the break bursts at the broken part, or the beast middle when the part is unknown', () => {
  assert.deepEqual(breakSpot([{ n: 'head', x: 3, z: 4 }, { n: 'tail', x: -2, z: 1 }], 'tail', { x: 0, z: 0 }, 2.5), { x: -2, y: 2.5, z: 1 });
  assert.deepEqual(breakSpot([], 'horn', { x: 7, z: 8 }, 3), { x: 7, y: 3, z: 8 });
  assert.deepEqual(breakSpot(null, 'head', null), { x: 0, y: 2, z: 0 });
});

test('a break stops and shakes harder than an ordinary blow', () => {
  assert.ok(BREAK_FEEL.stop >= .1 && BREAK_FEEL.shake >= .8, 'heavier than the usual hit stop (about .035) and shake');
});

test('game.js runs it on every break event, right after the per-monster break visual', () => {
  const src = readFileSync(new URL('../js/game.js', import.meta.url), 'utf8');
  assert.match(src, /case 'break': this\.breakVisual\(e\.part\); this\.breakFeel\?\.\(e\.part\);/);
  assert.match(src, /breakFeel\(part\) \{\n\s+if \(typeof breakSpot !== 'function'/);
});
