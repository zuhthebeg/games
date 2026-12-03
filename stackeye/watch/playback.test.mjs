import { test } from 'node:test';
import assert from 'node:assert/strict';
import { playback, BUFFER_MS } from './playback.mjs';
const base = [60, 180];
const play = (blocks = [base], perfect = false, x = 0, dir = 1) => ({
  blocks, floor: blocks.length - 1, state: 'play', perfect, moving: [x, blocks.at(-1)[1], dir]
});
const put = (p, frame, time, baseline = false, late = 0) => {
  p.push(frame, time);
  let result;
  p.advance(time + BUFFER_MS + late, baseline, (next, effect) => { result = [next, effect]; });
  assert.equal(result[0], frame);
  return result[1];
};
test('short buffer delays confirmed score and eases moving block toward right or left cut', () => {
  for (const dir of [-1, 1]) {
    const p = playback(), x = dir < 0 ? 60 : 90;
    put(p, play(), 0);
    const landed = play([base, [x, 150]]);
    p.push(landed, 350);
    p.advance(469, false, () => assert.fail('confirmed score advanced early'));
    assert.ok(Math.abs(p.movingX(469) - (dir < 0 ? 30 : 90)) < .1);
    assert.equal(p.movingX(469, true), 0);
    p.advance(470, false, (frame, drop) => {
      assert.equal(frame, landed);
      assert.deepEqual(drop, { kind: 'cut', level: 1, x: dir < 0 ? 30 : 240, w: 30, dir, aim: dir < 0 ? 30 : 90 });
    });
  }
});
test('perfect combo counts once per observed floor; first/reconnected/late frames do not replay', () => {
  const p = playback(), one = play([base, base], true), two = play([base, base, base], true);
  put(p, play(), 0);
  assert.equal(put(p, one, 400).combo, 1);
  assert.equal(put(p, one, 800), null);
  assert.equal(put(p, two, 1200).combo, 2);
  p.reset();
  assert.equal(put(p, one, 1600), null);
  assert.equal(put(p, two, 2000).combo, null);
  assert.equal(put(p, play([base, base, base, base], true), 2400, false, 500), null);
});
test('miss animates outside the stack, without changing confirmed game over; skips coalesced floors', () => {
  const p = playback(), one = play();
  put(p, one, 0);
  const over = { ...one, state: 'over', moving: null };
  const miss = put(p, over, 350);
  assert.equal(miss.kind, 'miss'); assert.ok(miss.x + miss.w <= 60 || miss.x >= 240);
  assert.equal(put(p, over, 700), null);
  put(p, one, 1050);
  assert.equal(put(p, { ...over, blocks: [base, base], floor: 1 }, 1400), null);
  put(p, one, 1750);
  assert.equal(put(p, over, 2100, true), null);
});
test('resync preserves continuous position at the update, then converges', () => {
  const p = playback(); put(p, play(), 0);
  const at = 470, before = p.movingX(at);
  put(p, play([base], false, 120, -1), 350);
  assert.ok(Math.abs(p.movingX(at) - before) < .001);
  assert.ok(Math.abs(p.movingX(at + 180) - 93) < .001);
});
