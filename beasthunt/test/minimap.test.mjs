import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { toMap, mapMarks, mapYaw, MINIMAP } from '../js/minimap.js';
import { sanitize, viewOf, DEFAULTS } from '../js/settings.js';
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);
test('minimap turns the ground so the camera forward is up and its right is right', () => {
  for (const cy of [0, .7, -2.1, Math.PI]) {
    const f = toMap(Math.sin(cy) * 25, Math.cos(cy) * 25, cy, 50); near(f[0], 0); near(f[1], .5);
    // Three.js camera looking along +z sees -x on its right.
    const r = toMap(-Math.cos(cy) * 10, Math.sin(cy) * 10, cy, 50); near(r[0], .2); near(r[1], 0);
  }
  const far = toMap(0, 400, 0, 50); near(Math.hypot(...far), MINIMAP.edge);
  near(mapYaw(1.2, 1.2), 0);
});
test('minimap marks: smashed pillars vanish, resting spots dim, the burrowed monster is a ring', () => {
  const list = mapMarks({ R: 50, cy: 0,
    pillars: [{ x: 0, z: 26, up: true }, { x: 20, z: -10, up: false }],
    gather: [{ x: 0, z: 34, k: 'herb', ready: true }, { x: 30, z: 0, k: 'ore', ready: false }],
    vents: [{ x: 0, z: 14, ready: false }],
    hunters: [{ x: 1, z: 2, yaw: 0, me: true }, { x: 5, z: 5, yaw: 1, down: true }],
    mon: { x: 0, z: 10, yaw: Math.PI, hidden: true } });
  assert.deepEqual(list.map((m) => m.k), ['pillar', 'vent', 'herb', 'ore', 'ally', 'me', 'mon']);
  assert.deepEqual(list.map((m) => m.on), [undefined, false, true, false, false, true, false]);
  assert.equal(mapMarks({ R: 50, cy: 0, mon: { x: 0, z: 0, dead: true } }).length, 0, 'a dead monster leaves the map');
});
test('minimap is on by default, can be switched off and rides the hunt view; HUD wires it', () => {
  assert.equal(DEFAULTS.minimap, true); assert.equal(sanitize({}).minimap, true); assert.equal(sanitize({ minimap: false }).minimap, false);
  assert.equal(viewOf(sanitize({ minimap: false })).minimap, false);
  const game = fs.readFileSync(new URL('../js/game.js', import.meta.url), 'utf8'), html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(game, /this\.updMap\?\.\(dt\)/); assert.match(game, /if \(!practice && ui\?\.el\?\.map\) this\.miniMap/);
  assert.match(html, /<canvas id="miniMap"/);
});
