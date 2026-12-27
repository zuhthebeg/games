import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
// A tiny page: enough DOM for the show's words and its painted textures.
const ctx = new Proxy({}, { get: (_, k) => k === 'createRadialGradient' || k === 'createLinearGradient' ? () => ({ addColorStop() {} }) : () => {}, set: () => true });
class El { constructor() { this.style = { setProperty() {} }; this.kids = []; this.on = {}; this.classList = { set: new Set(), add: (c) => this.classList.set.add(c) }; this.parts = {}; }
  set innerHTML(_) {} querySelector(s) { return this.parts[s] ||= new El(); } get children() { return [this.parts.a ||= new El(), this.parts.b ||= new El()]; }
  append(...x) { this.kids.push(...x); } appendChild(x) { this.kids.push(x); } remove() { this.gone = true; } setAttribute() {} getContext() { return ctx; } addEventListener(k, f) { this.on[k] = f; } }
globalThis.document ??= { createElement: () => new El(), createElementNS: () => new El() };
globalThis.window ??= globalThis; const keys = {}; window.addEventListener = (k, f) => { keys[k] = f; }; window.removeEventListener = (k) => { delete keys[k]; };
const { forgeTimeline, startForgeShow, FORGE_GUARD } = await import('../js/forge-show.js');

const show = (o = {}) => {
  const log = { sfx: [], renders: 0, reveal: 0, end: 0 }, stage = Object.assign(new El(), { clientWidth: 390, clientHeight: 844 });
  const s = startForgeShow({ renderer: { shadowMap: { enabled: false }, render(scene, cam) { log.renders++; cam.updateMatrixWorld(); assert.ok(cam.matrixWorld.elements.every(Number.isFinite), 'camera stays finite'); } }, stage, kind: 'gs', look: { tier: 15, color: 0xff7a3a, elem: 'fire' }, armor: 6, color: 0xff7a3a, n: 7, risky: true, ok: true, shake: 1,
    text: { name: '', step: '', rate: '', skip: 'skip', close: 'close', title: '', big: '', lines: ['a', ['b', 1, 2]], bar: null }, sfx: (n) => log.sfx.push(n), onReveal: () => log.reveal++, onEnd: () => log.end++, ...o });
  return { s, log, stage, el: stage.kids[0], run(sec) { for (let i = 0; i < sec * 60 && !s.ended; i++) s.frame(1 / 60); } };
};

test('a sure try is brisk, a risky one holds its breath, the last steps longest', () => {
  const sure = forgeTimeline(3, false), risky = forgeTimeline(7, true), top = forgeTimeline(10, true);
  assert.ok(sure.reveal < 2 && risky.reveal > sure.reveal && top.reveal > risky.reveal && top.reveal < 4);
  assert.equal(sure.ticks.length, 0); assert.ok(risky.ticks.length >= 3);
  for (const T of [sure, risky, top]) { assert.ok(T.blows.every((b, i) => !i || b > T.blows[i - 1])); assert.ok(T.ticks.every((x, i) => x > T.hush && x < T.reveal && (!i || x > T.ticks[i - 1]))); assert.ok(T.close > T.reveal + 2); }
});

test('every weapon and the armour play through to the end, won or lost', () => {
  for (const kind of ['gs', 'db', 'bow', 'hm', 'ln', 'kt', 'armor']) for (const ok of [true, false]) {
    const x = show({ kind, ok, n: ok ? 10 : 6 }); x.run(12);
    assert.deepEqual([x.log.reveal, x.log.end, x.el.gone], [1, 1, true], kind);
    assert.equal(x.log.sfx.includes('plusMax'), ok); assert.equal(x.log.sfx.includes('plusFail'), !ok); assert.equal(keys.keydown, undefined, 'keys are handed back');
  }
  const x = show({ look: 1, kind: 'gs', n: 1, risky: false }); x.run(9); assert.ok(x.log.sfx.includes('plusWin')); assert.equal(x.log.end, 1);
});

test('the piece lies across the anvil through the blows and stands point up only on a success', () => {
  const tip = (s) => { const q = s.piece.quaternion; return [2 * (q.w * q.z - q.x * q.y), -(1 - 2 * (q.x * q.x + q.z * q.z))]; }; // where -Y (the point) goes: x, y
  const win = show(); win.run(1.4); assert.ok(tip(win.s)[0] > .99, 'the point runs along the anvil'); win.run(3); assert.ok(tip(win.s)[1] > .99, 'point up');
  const lose = show({ ok: false }); lose.run(4.5); assert.ok(tip(lose.s)[0] > .97, 'still lying there');
});

test('a tap skips to the outcome and a second one closes; a double tap does neither', () => {
  const x = show(), tap = () => x.el.on.click({ stopPropagation() {} });
  tap(); assert.equal(x.log.reveal, 0, 'the tap that pressed the button does not skip');
  x.run(FORGE_GUARD.skip + .1); tap(); assert.equal(x.log.reveal, 1); tap(); assert.equal(x.log.end, 0);
  x.run(1); assert.equal(x.log.reveal, 1, 'revealed once'); tap(); assert.equal(x.log.end, 1); tap(); assert.equal(x.log.end, 1);
  const k = show(); k.run(.6); const e = { key: 'Enter', preventDefault() {}, stopImmediatePropagation() {} }; keys.keydown(e); assert.equal(k.log.reveal, 1); k.s.end();
});

test('main.js pays, rolls and saves before the show, and the show itself never touches the save', () => {
  const main = readFileSync(new URL('../js/main.js', import.meta.url), 'utf8'), src = readFileSync(new URL('../js/forge-show.js', import.meta.url), 'utf8');
  const body = main.slice(main.indexOf('else if (b.dataset.plus) {'), main.indexOf('else if (b.dataset.equip'));
  const at = ['if (forgeShow ||', 'payCost(save, c)', 'Math.random() < chance', 'persist();', 'playForge('].map((s) => body.indexOf(s));
  assert.ok(at.every((v, i) => v > 0 && (!i || v > at[i - 1])), 'order: guard, pay, roll, save, show');
  const play = main.slice(main.indexOf('function playForge('), main.indexOf("$('hub').addEventListener('keydown'"));
  assert.doesNotMatch(play, /persist\(|save\.\w+(\[[^\]]+\])?\s*[-+]?=[^=>]/); assert.doesNotMatch(src, /localStorage|persist|\bsave\b\./);
  const audio = readFileSync(new URL('../js/audio.js', import.meta.url), 'utf8'), i18n = readFileSync(new URL('../js/i18n.js', import.meta.url), 'utf8');
  for (const c of ['anvil', 'plusTick', 'plusWin', 'plusMax', 'plusFail']) assert.match(audio, new RegExp(`^  ${c}\\(\\) \\{`, 'm'));
  for (const k of ['fs_ok', 'fs_max', 'fs_fail', 'fs_keep', 'fs_next', 'fs_skip', 'fs_close']) assert.equal(i18n.split(k + ':').length - 1, 3, k);
});
