import test from 'node:test'; import assert from 'node:assert/strict';
import { LEGACY_QUESTS } from './legacy-quests.mjs';
import { Sim } from '../js/sim.js';
import { WTYPES } from '../js/data.js';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
const { bowPoseTargets } = await import('../js/bow-pose.js');
const { dbPathU } = await import('../js/db-dance.js');
const save = weapon => ({ weapon, w: { gs: 1, db: 1, bow: 1 }, armor: 1 });
const rolled = (w, net) => { const s = new Sim(LEGACY_QUESTS[0], save(w), 1, net); s.p.x = 0; s.p.z = 0; s.m.x = 0; s.m.z = 8; s.startRoll(0); s.p.st = 50; return s; };
const step = (s, input = {}) => s.step({ [s.p.id]: { aimYaw: 0, ...input } });

test('a hit inside the roll i-frames is a perfect dodge: no damage, grace and a counter span, no stamina back (user 2026-12-21)', () => {
  for (const w of ['gs', 'db', 'bow']) {
    const s = rolled(w), p = s.p, hp = p.hp; p.t = .2; s.drainEvents();
    assert.equal(s.hurt(40, 0, 6, true), false); assert.equal(p.hp, hp); assert.equal(p.state, 'roll');
    assert.equal(p.just, 1); assert.equal(p.dodgeSafe, .6); assert.equal(p.st, 50); assert.equal(s.slow, .45);
    const ev = s.drainEvents(); assert.ok(ev.some(e => e.type === 'just' && e.playerId === p.id)); assert.ok(ev.some(e => e.type === 'sound' && e.name === 'just'));
    // Same roll cannot trigger twice; the rest of that attack cannot land either.
    assert.equal(s.hurt(40, 0, 6, true), false); assert.equal(p.st, 50); p.t = .5; assert.equal(s.hurt(40, 0, 6, true), false); assert.equal(p.hp, hp);
    // Late roll contact without a perfect dodge still glances as before.
    const t = rolled(w); t.p.t = .45; t.p.inv = 0; assert.ok(t.hurt(40, 0, 6, false)); assert.equal(t.p.just, undefined);
  }
});

test('attack during the span selects a light or power strike as a free counter aimed at the monster', () => {
  const frac = { gs: .8, bow: 1, db: 0 };
  for (const w of ['gs', 'db', 'bow']) for (const button of ['light', 'heavy']) {
    const s = rolled(w), p = s.p; p.t = .1; s.hurt(40, 3, 6, true); p.yaw = 2; s.drainEvents();
    let guard = 0; step(s, { [button]: true, heavyHeld: false });
    while (p.state === 'roll' && guard++ < 40) step(s);
    assert.equal(p.state, 'atk', w + ' ' + button); assert.deepEqual(p.cur, button==='heavy'?WTYPES[w].powerCounter:WTYPES[w].dodgeCounter); assert.equal(p.combo, -1); assert.equal(p.counter, true);
    assert.equal(p.frac, frac[w]); assert.ok(Math.abs(p.yaw - Math.atan2(s.m.x - p.x, s.m.z - p.z)) < 1e-9);
    assert.equal(p.just, undefined); assert.ok(p.st >= 50, 'free: no heavy stamina cost');
    assert.ok(s.drainEvents().some(e => e.type === 'counter' && e.weapon === w));
  }
});

test('the counter span expires; no attack means no counter, and roll/hit clear it', () => {
  const s = rolled('gs'), p = s.p; p.t = .1; s.hurt(40, 0, 6, true);
  for (let i = 0; i < 160 && p.just !== undefined; i++) step(s);
  assert.equal(p.just, undefined); step(s, { light: true }); assert.notEqual(p.counter, true);
  const r = rolled('db'); r.p.t = .1; r.hurt(40, 0, 6, true); r.p.state = 'hit'; r.p.t = 0; step(r); assert.equal(r.p.just, undefined);
});

test('coop owners never slow their fixed clock; world role never sees the dodge', () => {
  const owner = rolled('bow', { role: 'owner', localId: 'p1' }); owner.p.t = .1; assert.equal(owner.hurt(30, 0, 6, true), false); assert.equal(owner.p.just, 1); assert.equal(owner.slow, 0);
  const world = rolled('bow', { role: 'world', partySize: 1, localId: 'p1' }); world.p.t = .1; assert.equal(world.hurt(30, 0, 6, true), false); assert.equal(world.p.just, undefined);
});

test('counter arrows carry their flag for the view; plain arrows do not', () => {
  const s = rolled('bow'), p = s.p; p.t = .1; s.hurt(30, 0, 6, true); step(s, { light: true });
  let g = 0; while (!s.arrows.length && g++ < 80) step(s);
  assert.equal(s.arrows[0].counter, true); assert.equal(s.arrows[0].mv, WTYPES.bow.heavy.mv1);
  const q = new Sim(LEGACY_QUESTS[0], save('bow')); q.p.st = 100; step(q, { light: true }); g = 0; while (!q.arrows.length && g++ < 80) step(q);
  assert.equal('counter' in q.arrows[0], false);
});

test('bow crouch: charge sits then holds; release keeps the held crouch, kicks back, then stands', () => {
  const at = (t) => bowPoseTargets({ state: 'charge', t, moving: 0 });
  assert.equal(at(0).drop, 0); assert.ok(at(.11).drop > 0 && at(.11).drop < at(.3).drop); assert.equal(at(.3).drop, at(1.2).drop);
  const cur = WTYPES.bow.heavy, rel = (t, counter) => bowPoseTargets({ state: 'atk', t, cur, combo: -1, frac: 1, counter }, .2);
  assert.equal(rel(0).drop, .2); assert.equal(rel(cur.h0).kick, 0); assert.ok(rel(cur.h0 + .05).kick > .1); assert.ok(rel(cur.h0 + .4).drop < 1e-9);
  assert.ok(rel(cur.h0, true).drop > rel(cur.h0).drop); assert.ok(rel(cur.h0 + .05, true).kick > rel(cur.h0 + .05).kick);
});

test('dual blade path time puts the contact window in the middle band', () => {
  const cur = { h0: .2, h1: .3, dur: .5 };
  assert.equal(dbPathU({ cur, t: 0 }), 0); assert.ok(Math.abs(dbPathU({ cur, t: .2 }) - .35) < 1e-12); assert.ok(Math.abs(dbPathU({ cur, t: .3 }) - .65) < 1e-12); assert.equal(dbPathU({ cur, t: .5 }), 1);
});

test('strong dodge counters trade time, not safety or extra hits, for 20% power',()=>{
  for(const weapon of ['gs','ln','hm','bow','db']){
    const fire=button=>{
      const s=rolled(weapon),p=s.p;
      p.t=.1;s.hurt(40,3,6,true);
      step(s,{[button]:true});
      assert.ok(p.counter,weapon);
      return p;
    };
    const a=fire('light'),b=fire('heavy');
    assert.ok(!a.cur.power && b.cur.power);
    assert.ok(Math.abs(b.mv/a.mv-1.20)<1e-9,weapon);
    assert.ok(b.cur.h0>a.cur.h0 && b.cur.dur-b.cur.h1>a.cur.dur-a.cur.h1);
    assert.equal(a.cur.multi,b.cur.multi);
    for(const k of ['inv','dodgeSafe','st'])assert.equal(a[k],b[k],weapon+' '+k);
  }
});
