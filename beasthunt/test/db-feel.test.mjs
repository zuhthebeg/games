// Dual blades hit feel (round 2026-12-21): marks follow the cut, blades take turns,
// the chain lands harder, the closing hit of a multi-hit move stops short, X cut draws an X.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { dbChainFeel, DB_FEEL } from '../js/db-feel.js';
test('a sideways cut lies flat and its mirror cut tilts the other way', () => {
  const a = dbChainFeel(1, 'h'), b = dbChainFeel(2, 'h2');
  assert.ok(Math.abs(a.marks[0].roll) < .6 && Math.abs(b.marks[0].roll) < .6);
  assert.ok(Math.sign(a.marks[0].roll) !== Math.sign(b.marks[0].roll));
  assert.equal(a.marks.length, 2); assert.equal(a.close, false); assert.equal(a.ring, 0);
});
test('a downward chop stands its mark up and the blades take turns', () => {
  const r = dbChainFeel(3, 'v', 1, 3), l = dbChainFeel(3, 'v', 2, 3);
  assert.ok(r.marks[0].roll > 1 && l.marks[0].roll > .9); assert.notEqual(r.marks[0].roll, l.marks[0].roll);
});
test('each step of the chain lands harder', () => {
  const s = [1, 2, 3].map(k => dbChainFeel(k, 'h'));
  for (let i = 1; i < 3; i++) { assert.ok(s[i].marks[0].size > s[i - 1].marks[0].size); assert.ok(s[i].shake > s[i - 1].shake); assert.ok(s[i].stop > s[i - 1].stop); }
});
test('the closing hit of a multi-hit move gets an edge and a short stop; a whirl finish drops a ring', () => {
  const mid = dbChainFeel(4, 'spin', 3, 6), last = dbChainFeel(4, 'spin', 6, 6);
  assert.equal(mid.stop, 0); assert.equal(mid.ring, 0);
  assert.ok(last.close && last.ring > 2 && last.stop >= DB_FEEL.closeStop && last.marks.some(m => m.white));
});
test('the X cut draws two big crossing marks', () => {
  const x = dbChainFeel(4, 'h3', 2, 2);
  assert.equal(x.marks.length, 2); assert.ok(x.marks[0].roll > .6 && x.marks[1].roll < -.6);
  assert.equal(x.marks[0].size, DB_FEEL.cross.size); assert.ok(x.stop >= .08 && x.ring > 2);
});
test('the flurry closes each round with a small ring and grows a little each round', () => {
  const r1 = dbChainFeel(0, 'h', 8, 8, 1), r3 = dbChainFeel(0, 'h', 8, 8, 3), mid = dbChainFeel(0, 'h', 4, 8, 1);
  assert.ok(r1.ring > 0 && mid.ring === 0); assert.ok(r3.marks[0].size > r1.marks[0].size);
});
test('game.js uses it for dual blades and keeps reduced motion free of stops', () => {
  const g = fs.readFileSync(new URL('../js/game.js', import.meta.url), 'utf8');
  assert.match(g, /import \{ dbChainFeel \} from '\.\/db-feel\.js\?v=/);
  assert.match(g, /typeof dbChainFeel === 'function' \? dbChainFeel\(e\.comboStage, p\.cur\?\.sw, p\.hits, p\.cur\?\.multi/);
  assert.match(g, /if \(!this\.reducedMotion && \(f \? f\.stop/);
});
