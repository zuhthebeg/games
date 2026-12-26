import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
const { ATK_TURN, turnStep } = await import('../js/atk-turn.js');
const run = (s, p, yaw, frames, dt = 1 / 60) => { const out = []; for (let i = 0; i < frames; i++) { out.push(turnStep(s, p, yaw, dt)); p.t = (p.t || 0) + dt; } return out; };

test('a new attack aimed elsewhere turns the body over a few frames, done before the hit', () => {
  const s = {}; turnStep(s, { weapon: 'kt', state: 'idle', yaw: 0 }, 0, 1 / 60);
  const p = { weapon: 'kt', state: 'atk', cur: { sw: 'h', h0: .2 }, combo: 0, attackTick: 5, t: 0 };
  const ys = run(s, p, Math.PI / 2, 12);
  assert.ok(Math.abs(ys[0]) < .2, 'starts where it faced'); for (let i = 1; i < ys.length; i++) assert.ok(ys[i] >= ys[i - 1] - 1e-9, 'turns one way');
  const doneBy = Math.min(ATK_TURN.dur, .2 * ATK_TURN.maxFrac); assert.ok(Math.abs(ys[Math.ceil(doneBy * 60)] - Math.PI / 2) < 1e-6, 'on target before the hit');
});

test('small changes, the next frames of the same blow and own-turn moves are left alone', () => {
  const s = {}; turnStep(s, { weapon: 'db', state: 'idle' }, 0, 1 / 60);
  assert.equal(turnStep(s, { weapon: 'db', state: 'atk', cur: { sw: 'h', h0: .18 }, combo: 0, t: 0 }, .2, 1 / 60), .2, 'under the threshold');
  for (const [w, cur, extra] of [['gs', { sw: 'h', h0: .3 }, {}], ['ln', { sw: 'h', h0: .3 }, {}], ['db', { sw: 'spin', h0: .2 }, { counter: true }], ['bow', { roll: true, h0: .2 }, {}], ['hm', { sw: 'bat', h0: .4 }, {}]]) {
    const t = {}; turnStep(t, { weapon: w, state: 'idle' }, 0, 1 / 60);
    assert.equal(turnStep(t, { weapon: w, state: 'atk', cur, combo: -1, t: 0, ...extra }, 2, 1 / 60), 2, w);
  }
  const r = {}; turnStep(r, { weapon: 'kt', state: 'idle' }, 0, 1 / 60);
  assert.equal(turnStep(r, { weapon: 'kt', state: 'atk', cur: { sw: 'h', h0: .2 }, combo: 0, t: 0 }, 2, 1 / 60, true), 2, 'reduced motion');
});

test('a combo link that turns gets its own short turn', () => {
  const s = {}, a = { weapon: 'hm', state: 'atk', cur: { sw: 'h', h0: .35 }, combo: 0, t: 0 };
  run(s, a, 0, 30);
  const b = { weapon: 'hm', state: 'atk', cur: { sw: 'h2', h0: .4 }, combo: 1, t: 0 };
  assert.ok(Math.abs(turnStep(s, b, 1.2, 1 / 60)) < .2);
});

test('the game applies it after the other root-yaw corrections', () => {
  const g = fs.readFileSync(new URL('../js/game.js', import.meta.url), 'utf8');
  assert.match(g, /this\.dbRushYaw\?\.\(p\); this\.bowShotYaw\?\.\(p\); this\.atkTurnYaw\?\.\(p, dt\);/);
});
