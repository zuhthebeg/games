import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
const { WTYPES } = await import('../js/data.js');
const { WeaponSoundView, swingTimes, SWING_LEAD } = await import('../js/weapon-sound.js');
const rec = () => { const calls = []; return { calls, v: new WeaponSoundView((name, o) => calls.push({ name, ...o })) }; };
const me = (weapon, cur, t, extra = {}) => ({ id: 'p1', weapon, state: 'atk', cur, t, x: 0, z: 0, attackTick: 7, combo: 0, ...extra });

test('the whoosh waits for the blade: SWING_LEAD before contact, a spin whooshes twice', () => {
  const fin = WTYPES.kt.combo.moves[5]; assert.deepEqual(swingTimes(fin), [fin.h0 - SWING_LEAD]);
  const spin = WTYPES.db.combo.moves[5]; assert.equal(swingTimes(spin).length, 2);
  const { v, calls } = rec(), listener = me('kt', null, 0);
  v.event({ type: 'sound', name: 'swing', playerId: 'p1' }, [me('kt', fin, 0)], listener, 100);
  assert.equal(calls.length, 0, 'not at the start of a long wind-up');
  v.tick([me('kt', fin, fin.h0 - SWING_LEAD - .05)], listener); assert.equal(calls.length, 0);
  v.tick([me('kt', fin, fin.h0 - SWING_LEAD + .01)], listener); assert.equal(calls.filter(c => c.name === 'db_swing').length, 1);
  v.tick([me('kt', fin, fin.h1)], listener); assert.equal(calls.length, 1, 'once');
});

test('a hit plays a waiting whoosh first; a cancel drops it; remote hunters time it too', () => {
  const a = WTYPES.db.combo.moves[5], { v, calls } = rec(), L = me('bow', null, 0, { id: 'me' });
  v.event({ type: 'sound', name: 'swing', playerId: 'p1' }, [me('db', a, 0)], L, 1);
  v.hit(me('db', a, a.h0), L, 5); assert.deepEqual(calls.map(c => c.name), ['db_swing', 'db_hit']);
  const b = rec(); b.v.event({ type: 'sound', name: 'swing', playerId: 'p1' }, [me('db', a, 0)], L, 2);
  b.v.tick([{ ...me('db', a, .1), state: 'roll' }], L); b.v.tick([me('db', a, a.h1)], L); assert.equal(b.calls.length, 0, 'rolled out: dropped');
  const r = rec(), base = { id: 'r1', weapon: 'db', state: 'idle', t: 0, x: 0, z: 0 };
  r.v.update(Object.freeze(base), L, true);
  for (let i = 0; i <= 40; i++) r.v.update(Object.freeze({ ...base, state: 'atk', cur: { ...a }, startTick: 9, t: i / 40 }), L, true);
  assert.equal(r.calls.filter(c => c.name === 'db_swing').length, 2, 'fresh cur objects each frame still count as one action');
});

test('game.js ticks the local whooshes every frame', () => {
  const g = fs.readFileSync(new URL('../js/game.js', import.meta.url), 'utf8');
  assert.match(g, /this\.weaponSound\?\.tick\?\.\(this\.sim\.players, this\.p\);/);
});
