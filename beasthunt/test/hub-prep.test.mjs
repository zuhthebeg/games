// Hub prep list (user 2026-12-21): on a phone the meal/trap/tool rows pushed the depart button off
// the screen; folded into one line it then opened too short to read ("탭으로 분리하던가해").
// The rows now live in their own hub tab; the hunt panel keeps one tappable summary line.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
const main = fs.readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');
const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
test('the prep rows live in their own hub tab', () => {
  assert.match(main, /const HUB_TABS = \[\['quest', 'Quest'\], \['prep', 'Prep'\],/);
  assert.match(html, /<button class="tab" id="tabPrep"><\/button>/);
  assert.match(html, /<div class="panel sub" id="panelPrep" hidden><div id="prepList"><\/div><\/div>/);
  assert.match(main, /\$\('prepList'\)\.innerHTML = /);
  for (const k of ['data-meal', 'data-trap', 'data-flash', 'data-oil', 'data-bomb', 'data-tranq']) assert.ok(main.includes(k), k);
  assert.ok(!main.includes('<details id="prep"'), 'no fold any more');
});
test('the hunt panel keeps a one-line summary that opens the tab, and depart never shrinks', () => {
  assert.match(main, /data-prepgo="1"/);
  assert.match(main, /if \(b\.dataset\.prepgo\) \{ tab = tab === 'prep' \? 'quest' : 'prep';/);
  assert.match(html, /#hunt>#depart,#hunt>#acts[^{]*\{flex-shrink:0\}/);
  assert.match(html, /#prepList \.ml\{/);
});
test('tab and summary text exist in every language', async () => {
  const src = fs.readFileSync(new URL('../js/i18n.js', import.meta.url), 'utf8');
  for (const k of ['prep_title', 'prep_none', 'tab_prep']) assert.equal((src.match(new RegExp(k + ':', 'g')) || []).length, 3, k);
});
