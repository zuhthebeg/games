// Lance heavy (2026-12-21): a tap sets off a shell blast just past the opened
// muzzle (user: "폭발이지 쏘는게아냐"), a real hold releases the dash, and the dash keeps going through a monster's blow.
import test from 'node:test'; import assert from 'node:assert/strict';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
import { LEGACY_QUESTS } from './legacy-quests.mjs';
const { Sim, neutralInput } = await import('../js/sim.js');
const { WTYPES, LANCE_SHOT } = await import('../js/data.js');
const { muzzleOpen } = await import('../js/lance-motion.js');
const { buildLance } = await import('../js/heavy-arms.js');
const save = { weapon: 'ln', w: { gs: 1, db: 1, bow: 1, hm: 1, ln: 1 }, armor: 1 };
const at = () => { const s = new Sim(LEGACY_QUESTS[0], save, 1); s.p.x = 0; s.p.z = 0; s.p.yaw = 0; s.m.x = 0; s.m.z = 40; s.drainEvents(); return s; };
const step = (s, input = {}) => { s.stop = s.slow = 0; s.step({ [s.p.id]: { ...neutralInput(), ...input } }); return s.drainEvents(); };
const press = (s, frames) => { const ev = [...step(s, { heavy: true, heavyHeld: true })]; for (let i = 1; i < frames; i++) ev.push(...step(s, { heavyHeld: true })); ev.push(...step(s)); return ev; };

test('a tap of heavy is a close blast: one shell spent, no projectile, a late boom', () => {
  const s = at(), p = s.p, ammo = p.shellAmmo;
  assert.ok(ammo > 0);
  const ev = press(s, 6);
  assert.equal(p.state, 'atk'); assert.equal(p.combo, 3); assert.ok(p.cur.shell && p.cur.blast && !p.cur.shot);
  assert.equal(p.shellAmmo, ammo - 1);
  assert.ok(!ev.some(e => e.type === 'sound' && e.name === 'cannon'), 'not on the press');
  assert.ok(p.cur.h0 >= .4, 'a heavy fuse');
  for (let i = 0; i < 40; i++) ev.push(...step(s));
  assert.equal(s.arrows.length, 0);
  assert.equal(ev.filter(e => e.type === 'sound' && e.name === 'cannon').length, 1);
});

test('after the third thrust B is the finisher: the blast goes off twice', () => {
  const s = at(), p = s.p, f = WTYPES.ln.combo.moves[5];
  assert.ok(f.blast && f.finisher && f.multi === 2 && f.h1 > f.h0 + .2);
  assert.deepEqual(WTYPES.ln.combo.next[2].includes(5), true);
  s.startAtk(f, 0, 5, 0, false); const ev = [];
  for (let i = 0; i < 90; i++) ev.push(...step(s));
  assert.equal(ev.filter(e => e.type === 'sound' && e.name === 'cannon').length, 2);
  assert.ok(f.mv * 2 > WTYPES.ln.combo.moves[4].mv);
});

test('a tap with no shells left is a plain thrust; a hold past the tap is the dash', () => {
  const s = at(), p = s.p; p.shellAmmo = 0;
  press(s, 6); assert.equal(p.combo, 7); assert.ok(!p.cur.shell);
  const d = at(); press(d, Math.ceil((LANCE_SHOT.tap + .25) * 60));
  assert.equal(d.p.combo, -1); assert.ok(d.p.cur.dash);
});

test('the charged dash takes the damage but is not knocked out of the attack', () => {
  const s = at(), p = s.p; press(s, 50);
  assert.ok(p.cur.dash); step(s);
  const hp = p.hp, t = p.t;
  assert.equal(s.hurt(40, 0, 5, true), true);
  assert.ok(p.hp < hp, 'damage lands'); assert.equal(p.state, 'atk'); assert.ok(p.cur.dash); assert.equal(p.combo, -1);
  step(s); assert.ok(p.t > t, 'the dash runs on');
  // A normal thrust is still interrupted.
  const n = at(); n.startAtk(WTYPES.ln.light[0], 0, 0, 0, false); n.hurt(40, 0, 5, false); assert.equal(n.p.state, 'hit');
});

test('the muzzle opens before the blast, flashes on it and closes after; the leaves hinge open', () => {
  const a = WTYPES.ln.combo.moves[3], p = t => ({ state: 'atk', cur: a, t });
  assert.deepEqual(muzzleOpen({ state: 'idle' }), [0, 0]);
  assert.ok(muzzleOpen(p(0))[0] < .05 && muzzleOpen(p(a.h0))[0] > .99);
  assert.ok(muzzleOpen(p(a.h0))[1] > .99 && muzzleOpen(p(a.h0 + .2))[1] === 0);
  assert.ok(muzzleOpen(p(a.dur))[0] < .01);
  const l = buildLance(), m = l.userData.muzzle; assert.equal(m.hinges.length, 4);
  m.set(1, 1); assert.ok(m.hinges.every(h => h.rotation.z > .5)); assert.ok(m.bore.material.emissiveIntensity > 4);
  m.set(0, 0); assert.ok(m.hinges.every(h => h.rotation.z === 0));
});
