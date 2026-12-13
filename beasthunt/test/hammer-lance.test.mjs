// Hammer and lance (2026-12-13): sim rules, coop claim bounds and code-built props.
import test from 'node:test'; import assert from 'node:assert/strict';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
import { LEGACY_QUESTS } from './legacy-quests.mjs';
const { Sim } = await import('../js/sim.js');
const { WTYPES, LANCE_GUARD, ATK, DMG_SCALE } = await import('../js/data.js');
const { HitClaims } = await import('../js/net/claims.js');
const { buildHammer, buildLance, buildShield } = await import('../js/heavy-arms.js');
const { hammerSpin, crossedSlam } = await import('../js/hammer-motion.js');
const save = weapon => ({ weapon, w: { gs: 1, db: 1, bow: 1, hm: 1, ln: 1 }, armor: 1 });
const at = (w, seed = 1) => { const s = new Sim(LEGACY_QUESTS[0], save(w), seed); s.p.x = 0; s.p.z = 0; s.p.yaw = 0; s.m.x = 0; s.m.z = 6; s.drainEvents(); return s; };

test('both new weapons are complete move sets with the shared tier table', () => {
  for (const w of ['hm', 'ln']) {
    const W = WTYPES[w]; assert.ok(W.light.length >= 3); assert.ok(W.heavy.charge > 0 && W.heavy.mv1 > W.heavy.mv0);
    for (const a of [...W.light, W.heavy]) assert.ok(a.h0 < a.h1 && a.h1 <= a.dur, w);
  }
  assert.equal(WTYPES.hm.heavy.slam, true); assert.equal(WTYPES.ln.heavy.multi, 3); assert.ok(WTYPES.ln.heavy.dash[1] > WTYPES.ln.heavy.dash[0]);
});

test('hammer blows to the head build up to a knock-out topple that gets harder each time', () => {
  const s = at('hm'), m = s.m, events = [];
  const th0 = m.maxHp * .1;
  for (let i = 0; i < 400 && !events.some(e => e.type === 'ko'); i++) { s.hitMonster('head', 30, 0, 6, 1); events.push(...s.drainEvents()); if (m.state === 'topple' && !events.some(e => e.type === 'ko')) { m.state = 'idle'; } }
  assert.ok(events.some(e => e.type === 'ko' && e.playerId === s.p.id)); assert.equal(m.state, 'topple');
  assert.ok(events.some(e => e.type === 'toast' && e.key === 'ko'));
  assert.ok(Math.abs(m.koTh - th0 * 1.45) < 1e-6, 'threshold grows');
  // Other weapons never build knock-out.
  const g = at('gs'); for (let i = 0; i < 50; i++) g.hitMonster('legs', 30, 0, 6, 1); assert.equal(g.m.ko, undefined);
});

test('lance hold is a frontal shield: perfect guard, block with chip and charge, open back', () => {
  const s = at('ln'), p = s.p; p.state = 'charge'; p.t = .1; p.clv = 0; const hp = p.hp, st = p.st;
  assert.equal(s.hurt(30, 0, 5, true), false); assert.equal(p.hp, hp); assert.equal(p.state, 'charge');
  assert.equal(p.t, WTYPES.ln.heavy.charge); assert.ok(p.st >= st);
  assert.ok(s.drainEvents().some(e => e.type === 'guard' && e.just));
  p.t = LANCE_GUARD.just + .2; const before = p.hp; assert.equal(s.hurt(40, 0, 5, false), true);
  assert.equal(p.state, 'charge'); assert.ok(before - p.hp >= 1 && before - p.hp < 10, 'chip only');
  assert.ok(s.drainEvents().some(e => e.type === 'guard' && !e.just));
  // From behind the shield does nothing.
  p.t = .6; const back = p.hp; s.hurt(40, 0, -5, true); assert.ok(p.hp < back - 10); assert.notEqual(p.state, 'charge');
});

test('lance charge releases into a travelling multi-hit dash thrust', () => {
  const s = at('ln'), p = s.p; s.m.z = 40;
  const step = input => s.step({ [p.id]: { aimYaw: 0, ...input } });
  step({ heavy: true, heavyHeld: true }); for (let i = 0; i < 80; i++) step({ heavyHeld: true });
  assert.equal(p.state, 'charge'); const z0 = p.z;
  step({ heavyHeld: false }); for (let i = 0; i < 40; i++) step({});
  assert.deepEqual(p.cur, WTYPES.ln.heavy); assert.ok(p.z - z0 > 2.5, 'dash travels: ' + (p.z - z0));
});

test('perfect-dodge counter launches the full heavy for both', () => {
  for (const w of ['hm', 'ln']) {
    const s = at(w), p = s.p; s.startRoll(0); p.st = 50; p.t = .1; s.hurt(40, 0, 6, true); s.drainEvents();
    s.step({ [p.id]: { aimYaw: 0, light: true } }); let g = 0; while (p.state === 'roll' && g++ < 40) s.step({ [p.id]: { aimYaw: 0 } });
    assert.equal(p.state, 'atk', w); assert.deepEqual(p.cur, WTYPES[w].heavy); assert.equal(p.counter, true); assert.equal(p.frac, 1);
  }
});

test('coop claims accept a lance dash hit a little past reach, reject over-power', () => {
  const s = at('ln'); const v = new HitClaims(); v.record(s);
  const p = { ...s.p, tier: 1, z: s.m.z - 7.4 };
  const raw = ATK[0] * WTYPES.ln.heavy.mv1 * DMG_SCALE;
  const part = s.mParts().find(q => q.n === 'head') || s.mParts()[0];
  const ok = v.validate(p.id, { seq: 0, hostTick: s.tick, actionTick: s.tick, moveId: 'heavy', part: part.n, raw }, p, s);
  assert.equal(ok.ok, true, ok.reason);
  const bad = v.validate(p.id, { seq: 1, hostTick: s.tick, actionTick: s.tick, moveId: 'heavy', part: part.n, raw: raw * 2 }, p, s);
  assert.equal(bad.reason, 'raw');
});

test('code-built hammer, lance and shield have shaped parts, not plain bars', () => {
  const h = buildHammer(0xc3c7cf, 0xc6a77b), l = buildLance(), sh = buildShield();
  const count = (r, n) => { let c = 0; r.traverse(o => { if (o.isMesh && (!n || o.name === n)) c++; }); return c; };
  assert.ok(h.userData.head, 'hammer head group'); assert.ok(count(h) >= 10); assert.ok(count(h, 'hunter-blade') >= 1);
  assert.ok(count(l) >= 8); assert.ok(count(l, 'hunter-edge') >= 1); assert.ok(count(sh) >= 5);
  assert.equal(h.userData.weaponColor, 0xc3c7cf);
});

test('hammer spin view speeds up with charge and the slam fires once per swing', () => {
  let last = 0; for (let t = .05; t < 2; t += .05) { const a = hammerSpin(t); assert.ok(a >= last); last = a; }
  assert.ok(hammerSpin(1.3) - hammerSpin(1.2) > hammerSpin(.5) - hammerSpin(.4));
  const view = {}, cur = WTYPES.hm.heavy, p = { weapon: 'hm', state: 'atk', cur, t: 0 };
  let fired = 0; for (let t = 0; t < cur.dur; t += 1 / 60) { p.t = t; if (crossedSlam(p, view)) fired++; }
  assert.equal(fired, 1);
});

test('lance: a long attack press raises the shield without poking; a short press thrusts the 3-hit combo', () => {
  const s = at('ln'), p = s.p; s.m.z = 4;
  const step = input => s.step({ [p.id]: { aimYaw: 0, ...input } });
  step({ light: true, attackHeld: true }); for (let i = 0; i < 20; i++) step({ attackHeld: true });
  assert.equal(p.state, 'guard'); assert.ok(!s.drainEvents().some(e => e.type === 'hit'), 'no poke before the guard');
  // Frontal block in the guard: chip only, stays guarding, shield cost from stamina.
  for (let i = 0; i < 20; i++) step({ attackHeld: true });
  const hp = p.hp, st = p.st; assert.equal(s.hurt(40, 0, 5, true), true);
  assert.equal(p.state, 'guard'); assert.ok(hp - p.hp >= 1 && hp - p.hp < 10); assert.ok(p.st < st);
  // Heavy from the guard braces into the charge.
  step({ attackHeld: true, heavy: true, heavyHeld: true }); assert.equal(p.state, 'charge');
  // Short presses: thrust, thrust, upward thrust.
  const c = at('ln'), q = c.p, seen = [];
  for (let i = 0; i < 160; i++) { c.step({ [q.id]: { aimYaw: 0, light: i % 12 === 0, attackHeld: i % 12 < 2 } }); if (q.state === 'atk' && seen.at(-1) !== q.cur.sw) seen.push(q.cur.sw); }
  assert.deepEqual(seen.slice(0, 3), ['thrust', 'thrust2', 'thrustHi']);
});

test('lance: a perfect guard in the opening of the shield readies a free full dash', () => {
  const s = at('ln'), p = s.p;
  const step = input => s.step({ [p.id]: { aimYaw: 0, ...input } });
  step({ light: true, attackHeld: true }); let g = 0; while (p.state !== 'guard' && g++ < 30) step({ attackHeld: true });
  const hp = p.hp; assert.equal(s.hurt(40, 0, 5, true), false); assert.equal(p.hp, hp);
  assert.ok(s.drainEvents().some(e => e.type === 'guard' && e.just)); assert.ok(p.just > 0);
  step({ attackHeld: true, heavy: true, heavyHeld: true });
  assert.equal(p.state, 'atk'); assert.deepEqual(p.cur, WTYPES.ln.heavy); assert.equal(p.counter, true); assert.equal(p.frac, 1);
});

test('hammer poses are its own: shoulder carry, side swing, floor uppercut, buried slam', async () => {
  const { hammerPose } = await import('../js/hammer-motion.js');
  const rest = hammerPose({ state: 'idle' }); assert.ok(rest.d[2] > .5 && rest.d[0] < 0, 'head up behind the shoulder');
  const [h, h2, v] = WTYPES.hm.light;
  const hw = hammerPose({ state: 'atk', cur: h, t: h.h0 * .62 }), hh = hammerPose({ state: 'atk', cur: h, t: h.h0 });
  assert.ok(hw.d[1] > .5 && hh.d[0] > .8, 'side swing goes from the right to the front');
  const uw = hammerPose({ state: 'atk', cur: h2, t: h2.h0 * .62 }), uh = hammerPose({ state: 'atk', cur: h2, t: h2.h0 });
  assert.ok(uw.d[2] < 0 && uh.d[2] > .5, 'uppercut rises from low');
  const vh = hammerPose({ state: 'atk', cur: v, t: v.h0 }); assert.ok(vh.d[2] < 0 && vh.crouch > .25, 'slam into the floor');
  const sp = hammerPose({ state: 'charge', t: 1 }); assert.ok(sp.d[1] > .8, 'spin holds the head out to the side');
});
