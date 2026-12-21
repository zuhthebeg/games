// Hub prep list (user 2026-12-21): on a phone the meal/trap/tool rows pushed the depart
// button off the screen. The list now folds into one summary line and scrolls when open.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
const main = fs.readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');
const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
test('the prep rows live in a foldable box that keeps its state across re-renders', () => {
  assert.match(main, /<details id="prep" \$\{prepOpen \? 'open' : ''\}><summary>/);
  assert.match(main, /prepOpen = e\.target\.open/);
  assert.equal((main.match(/\$\('meal'\)\.innerHTML \+=/g) || []).length, 0, 'no row is written past the box');
  for (const k of ['data-meal', 'data-trap', 'data-flash', 'data-oil', 'data-bomb']) assert.ok(main.includes(k), k);
});
test('the depart button never shrinks and the open list scrolls in its own box', () => {
  assert.match(html, /#prep \.prepBody\{overflow-y:auto;[^}]*max-height:min\(44vh,430px\)/);
  assert.match(html, /#hunt>#depart,#hunt>#acts[^{]*\{flex-shrink:0\}/);
  assert.match(html, /#hunt\{order:3;flex-shrink:1;/);
});
test('summary text exists in every language', async () => {
  const src = fs.readFileSync(new URL('../js/i18n.js', import.meta.url), 'utf8');
  assert.equal((src.match(/prep_title:/g) || []).length, 3); assert.equal((src.match(/prep_none:/g) || []).length, 3);
});
