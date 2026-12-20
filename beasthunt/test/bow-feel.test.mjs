import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { looseFeel } from '../js/bow-feel.js';
test('a full draw kicks harder than a quick shot, and only a full draw holds a beat', () => {
  const q = looseFeel(.35), mid = looseFeel(1.1), full = looseFeel(2);
  for (const k of ['fov', 'shake', 'snap']) assert.ok(q[k] < mid[k] && mid[k] < full[k], k);
  assert.equal(q.stop, 0); assert.equal(q.ring, 0); assert.equal(q.dust, 0);
  assert.ok(full.stop > 0 && full.stop <= .08 && full.ring > 0 && full.dust > 0);
  assert.ok(full.fov <= 1.6 && full.shake <= .35, 'stays under hit feedback');
  assert.ok(looseFeel(.4, true).k >= .8, 'a counter shot feels like a full draw');
});
test('game.js plays the loose feel for the local hunter only', () => {
  const src = fs.readFileSync(new URL('../js/game.js', import.meta.url), 'utf8');
  assert.match(src, /e\.name === 'shot' && this\.p\?\.weapon === 'bow'/);
  assert.match(src, /a\.owner === this\.localId && !a\.shell/);
});
