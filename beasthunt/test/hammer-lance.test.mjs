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
