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

test('perfect-dodge counter: the hammer full heavy, the lance shield bash', () => {
  for (const w of ['hm', 'ln']) {
    const s = at(w), p = s.p; s.startRoll(0); p.st = 50; p.t = .1; s.hurt(40, 0, 6, true); s.drainEvents();
    s.step({ [p.id]: { aimYaw: 0, light: true } }); let g = 0; while (p.state === 'roll' && g++ < 40) s.step({ [p.id]: { aimYaw: 0 } });
    assert.equal(p.state, 'atk', w); assert.deepEqual(p.cur, WTYPES[w].dodgeCounter || WTYPES[w].heavy); assert.equal(p.counter, true); assert.equal(p.frac, 1);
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

test('hammer spin view speeds up as it spins and the slam fires once per swing', () => {
  assert.equal(hammerSpin(0), 0); let last = 0; for (let t = .05; t < 2; t += .05) { const a = hammerSpin(t); assert.ok(a >= last); last = a; }
  assert.ok(hammerSpin(1.3) - hammerSpin(1.2) > hammerSpin(.3) - hammerSpin(.2));
  const view = {}, cur = WTYPES.hm.heavy, p = { weapon: 'hm', state: 'atk', cur, t: 0 };
  let fired = 0; for (let t = 0; t < cur.dur; t += 1 / 60) { p.t = t; if (crossedSlam(p, view)) fired++; }
  assert.equal(fired, 1);
});

test('lance: dodge held in place guards, a long attack press does not; a short press thrusts the 3-hit combo', () => {
  const s = at('ln'), p = s.p; s.m.z = 4;
  const step = input => s.step({ [p.id]: { aimYaw: 0, ...input } });
  // Holding attack no longer guards (user 2026-12-22): it is just the thrust.
  step({ light: true, attackHeld: true }); for (let i = 0; i < 20; i++) step({ attackHeld: true });
  assert.notEqual(p.state, 'guard');
  for (let i = 0; i < 40; i++) step({});
  s.m.think = 1e9; p.state = 'idle'; p.t = 0;
  // Dodge with no direction (user 2026-12-21): the shield comes up and stays while the button is held.
  step({ dodge: true, dodgeHeld: true }); assert.equal(p.state, 'guard');
  const x = p.x, z = p.z;
  for (let i = 0; i < 30; i++) step({ dodgeHeld: true });
  assert.equal(p.state, 'guard'); assert.ok(Math.hypot(p.x - x, p.z - z) < .05);
  const hp = p.hp; assert.equal(s.hurt(40, 0, 5, true), true); assert.equal(p.state, 'guard'); assert.ok(hp - p.hp < 10);
  for (let i = 0; i < 20; i++) step({});
  assert.notEqual(p.state, 'guard', 'letting go lowers the shield');
  // Dodge with a direction still rolls.
  const r = at('ln'); r.step({ [r.p.id]: { aimYaw: 0, dodge: true, dodgeHeld: true, moveZ: 127 } }); assert.equal(r.p.state, 'roll');
  // Short presses: thrust, thrust, upward thrust.
  const c = at('ln'), q = c.p, seen = [];
  for (let i = 0; i < 160; i++) { c.step({ [q.id]: { aimYaw: 0, light: i % 12 === 0, attackHeld: i % 12 < 2 } }); if (q.state === 'atk' && seen.at(-1) !== q.cur.sw) seen.push(q.cur.sw); }
  assert.deepEqual(seen.slice(0, 3), ['thrust', 'thrust2', 'thrustHi']);
});

for (const strong of [false,true]) test('lance: a perfect guard readies the free shield bash, strong='+strong, () => {
  const s = at('ln'), p = s.p;
  const step = input => s.step({ [p.id]: { aimYaw: 0, ...input } });
  step({ dodge: true, dodgeHeld: true }); assert.equal(p.state, 'guard');
  const hp = p.hp; assert.equal(s.hurt(40, 0, 5, true), false); assert.equal(p.hp, hp);
  assert.ok(s.drainEvents().some(e => e.type === 'guard' && e.just)); assert.ok(p.just > 0);
  step({ dodgeHeld: true, light: !strong, heavy: strong, heavyHeld: strong });
  assert.equal(p.state, 'atk'); assert.deepEqual(p.cur, strong?WTYPES.ln.powerCounter:WTYPES.ln.dodgeCounter); assert.ok(strong ? p.cur.sky && !p.cur.bash : p.cur.bash && !p.cur.rollIn); assert.equal(p.counter, true);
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
  const ch = hammerPose({ state: 'charge', t: 1 }); assert.ok(ch.d[2] < 0 && ch.d[0] < 0 && ch.crouch > .25, 'wind-up drags the head low behind');
  const sp = hammerPose({ state: 'charge', t: WTYPES.hm.heavy.spinAt + .5 }); assert.ok(sp.d[1] > .8, 'spin holds the head out to the side');
  // Linked blows start from the last follow-through, not the shoulder.
  const l2 = hammerPose({ state: 'atk', cur: h2, combo: 1, t: 0 }), f1 = hammerPose({ state: 'atk', cur: h, combo: 0, t: h.h1 });
  assert.ok(Math.abs(l2.d[1] - f1.d[1]) < .05 && l2.d[1] < -.5, 'uppercut picks up from the swing ending on the left');
  const bat = WTYPES.hm.bat, bw = hammerPose({ state: 'atk', cur: bat, combo: -2, t: bat.h0 * .78 }), bh = hammerPose({ state: 'atk', cur: bat, combo: -2, t: bat.h0 });
  assert.ok(bw.d[1] > .4 && bw.twist < -.5 && bh.d[0] > .8 && Math.abs(bh.d[2]) < .2, 'bat loads on the right, hits flat in front');
});

test('hammer heavy: a short hold slams, a long hold spins (stamina drains) and releases into the bat swing', () => {
  const H = WTYPES.hm.heavy, B = WTYPES.hm.bat;
  const hold = (n) => { const s = at('hm'), p = s.p; p.inv = 999; s.m.z = 40; const step = i => s.step({ [p.id]: { aimYaw: 0, ...i } });
    step({ heavy: true, heavyHeld: true }); for (let i = 0; i < n; i++) step({ heavyHeld: true }); return { s, p, step }; };
  // Short: slam at full charge, just before the spin point.
  { const { p, step } = hold(Math.round(H.charge * 60) + 5); assert.equal(p.state, 'charge'); step({}); assert.equal(p.state, 'atk'); assert.equal(p.cur.sw, 'heavy'); assert.equal(p.combo, -1); assert.ok(p.frac > .99); }
  // Long: spins, stamina falls, the release is the bat.
  { const { s, p, step } = hold(Math.round((H.spinAt + .6) * 60)); assert.equal(p.state, 'charge'); assert.equal(p.clv, 4); assert.ok(p.st < 100 - H.spinCost * .5);
    step({}); assert.equal(p.state, 'atk'); assert.deepEqual(p.cur, B); assert.equal(p.combo, -2); assert.ok(p.frac > .4 && p.frac < .6);
    assert.ok(p.mv > B.mv0 && p.mv < B.mv1); s.m.x = p.x; s.m.z = p.z + 3; s.drainEvents(); for (let i = 0; i < 40; i++) step({}); assert.ok(s.drainEvents().some(e => e.type === 'hit'), 'bat connects'); }
  // Empty stamina ends the spin with the swing on its own.
  { const { s, p, step } = hold(Math.round(H.spinAt * 60) + 2); p.st = 2; let g = 0; while (p.state === 'charge' && g++ < 30) step({ heavyHeld: true }); assert.equal(p.state, 'atk'); assert.equal(p.cur.sw, 'bat'); }
});

test('coop: the bat is its own wire move with its own power cap', async () => {
  const { moveIdOf, moveOf } = await import('../js/data.js');
  assert.equal(moveIdOf({ combo: -2 }), 'bat'); assert.equal(moveIdOf({ combo: -1 }), 'heavy'); assert.equal(moveIdOf({ combo: 2 }), 'light:2');
  assert.equal(moveOf(WTYPES.hm, 'bat'), WTYPES.hm.bat); assert.equal(moveOf(WTYPES.gs, 'bat'), null);
  const s = at('hm'); s.m.z = 3; const v = new HitClaims(); v.record(s);
  const p = { ...s.p, tier: 1 }, part = s.mParts().find(q => q.n === 'head') || s.mParts()[0];
  const raw = ATK[0] * WTYPES.hm.bat.mv1 * DMG_SCALE;
  const start=s.tick;
  assert.equal(v.observeAction(p.id,{id:p.id,state:'charge',moveId:'spin',startTick:start},1,p,s),true);
  s.tick+=180;const released=s.tick;
  assert.equal(v.observeAction(p.id,{id:p.id,state:'atk',moveId:'bat',startTick:released},2,p,s),true);
  s.tick+=25;v.record(s);
  assert.equal(v.validate(p.id, { seq: 0, hostTick: s.tick, actionTick: released, moveId: 'bat', part: part.n, raw }, p, s).ok, true);
  assert.equal(v.validate(p.id, { seq: 1, hostTick: s.tick, actionTick: s.tick, moveId: 'heavy', part: part.n, raw }, p, s).reason, 'raw');
});

test('hammer bat sends the beast sliding away and staggers it; a full-power bat knocks it down once per cooldown', () => {
  const H = WTYPES.hm.heavy, B = WTYPES.hm.bat;
  const batHit = (spinS, s0) => { const s = s0 || at('hm'), p = s.p; p.inv = 999; p.st = 100; p.x = 0; p.z = 0; p.yaw = 0; s.m.z = 40; s.m.state = 'topple'; s.m.t = 0; s.m.dur = 999; delete s.m.kb;
    const step = i => s.step({ [p.id]: { aimYaw: 0, ...i } }); let w = 0; while (p.state !== 'idle' && w++ < 300) step({});
    step({ heavy: true, heavyHeld: true }); for (let i = 0; i < Math.round((H.spinAt + spinS) * 60); i++) step({ heavyHeld: true });
    s.m.state = 'chase'; s.m.think = 99; p.x = 0; p.z = 0; p.yaw = 0; step({}); s.m.x = 0; s.m.z = 3; s.m.yaw = Math.PI; s.drainEvents();
    let g = 0; while (!s.m.kb && g++ < 60) step({});
    return { s, p, step }; };
  { const { s, step } = batHit(.6); assert.ok(s.m.kb, 'slides'); assert.equal(s.m.state, 'flinch'); const x0 = s.m.x, z0 = s.m.z;
    for (let i = 0; i < 60; i++) step({}); assert.ok(s.m.z - z0 > 1.5, 'pushed away from the hunter'); assert.ok(s.m.x - x0 > .5, 'and toward the swing side');
    assert.equal(s.m.kb, undefined, 'slide stops'); }
  { const { s } = batHit(B.spinFull + .2); assert.equal(s.m.state, 'topple'); assert.ok(s.drainEvents().some(e => e.type === 'batKO'));
    batHit(B.spinFull + .2, s); assert.equal(s.m.state, 'flinch', 'second full bat within the cooldown only staggers'); }
});

test('hammer spin turns the drawn body: the local root keeps the spin the hammer sync adds', async () => {
  const { readFileSync } = await import('node:fs');
  const src = readFileSync(new URL('../js/game.js', import.meta.url), 'utf8'), hm = readFileSync(new URL('../js/hammer-motion.js', import.meta.url), 'utf8');
  assert.match(hm, /H\.yawExtra = spin/);
  assert.match(src, /this\.H\.root\.rotation\.y = p\.yaw \+ p\.spin \+ \(this\.p\.weapon === 'hm' \? this\.H\.yawExtra/);
});

test('hammer blows heave up, sink into the load, then the body leads the downswing (2026-12-14)', async () => {
  const { hammerPose } = await import('../js/hammer-motion.js');
  const { hammerSwingAt, HM_PHASE } = await import('../js/hammer-timing.js');
  const H = WTYPES.hm.heavy, [h] = WTYPES.hm.light;
  assert.ok(H.h0 >= .4, 'released heavy lands after a real wind-up delay');
  for (const a of WTYPES.hm.light) assert.ok(H.h0 > a.h0 - .1, 'heavy is not faster to land than a light blow');
  const wind = hammerPose({ state: 'atk', cur: h, t: h.h0 * HM_PHASE.lift }), load = hammerPose({ state: 'atk', cur: h, t: hammerSwingAt(h) - 1e-4 });
  assert.ok(load.twist < wind.twist && load.crouch > wind.crouch, 'sinks deeper into the load before swinging');
  const mid = hammerPose({ state: 'atk', cur: h, t: (hammerSwingAt(h) + h.h0) / 2 }), hit = hammerPose({ state: 'atk', cur: h, t: h.h0 });
  const bodyK = (mid.twist - load.twist) / (hit.twist - load.twist), armK = (mid.d[0] - load.d[0]) / (hit.d[0] - load.d[0]);
  assert.ok(bodyK > armK + .2, 'body leads, the hammer head drags: ' + bodyK.toFixed(2) + ' vs ' + armK.toFixed(2));
  const over = hammerPose({ state: 'atk', cur: h, t: h.h0 + (h.h1 - h.h0) * .8 }), fol = hammerPose({ state: 'atk', cur: h, t: h.h1 - 1e-4 });
  assert.ok(over.d[1] < fol.d[1], 'momentum carries the head past the follow-through');
});

test('hammer whoosh plays as the downswing starts, not as the wind-up begins', async () => {
  const { GSSoundView } = await import('../js/gs-sound.js');
  const { hammerSwingAt } = await import('../js/hammer-timing.js');
  const played = [], v = new GSSoundView(n => played.push(n), () => {}), cur = WTYPES.hm.heavy, p = { id: 'a', weapon: 'hm', state: 'atk', cur, combo: -1, t: 0, x: 0, z: 0 };
  v.event({ type: 'sound', name: 'swingH' }, p, p); assert.equal(played.length, 0);
  v.update(p, p); p.t = hammerSwingAt(cur) - .02; v.update(p, p); assert.equal(played.length, 0);
  p.t = hammerSwingAt(cur) + .01; v.update(p, p); assert.equal(played.length, 1); p.t += .05; v.update(p, p); assert.equal(played.length, 1);
});

test('hammer head has weight: it trails the hands, meets the hit, kicks back and the knees take it (2026-12-14)', async () => {
  const { hammerPose, hammerWeight, HM_WEIGHT } = await import('../js/hammer-motion.js');
  const { hammerSwingAt } = await import('../js/hammer-timing.js');
  const { WTYPES } = await import('../js/data.js');
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const cur = WTYPES.hm.heavy, sw = hammerSwingAt(cur), st = {};
  hammerWeight(st, hammerPose({ state: 'atk', cur, combo: -1, t: 0 }), 0);
  let maxLag = 0, lagMid = 0, atHit = null, after = null;
  for (let i = 1; i / 60 <= cur.dur; i++) {
    const t = i / 60, pose = hammerPose({ state: 'atk', cur, combo: -1, t });
    const hit = t >= cur.h0 && !st.hitDone; if (hit) st.hitDone = 1;
    const lock = t > sw && t < cur.h0 ? ((t - sw) / (cur.h0 - sw)) ** 2 : 0;
    const w = hammerWeight(st, pose, 1 / 60, hit, lock), gap = dist(w.d, pose.d);
    maxLag = Math.max(maxLag, gap);
    if (Math.abs(t - .15) < .01) lagMid = gap;
    if (hit) atHit = { gap, crouch: w.crouch - pose.crouch, v: Math.hypot(...st.v) };
    if (Math.abs(t - cur.h0 - .1) < .01) after = { gap, crouch: w.crouch - pose.crouch };
    // hips go the other way from the head so the hunter braces against it
    if (Math.abs(w.d[0]) > .3) assert.ok(Math.sign(w.shift[0] - (pose.shift?.[0] || 0)) === -Math.sign(w.d[0]));
  }
  assert.ok(lagMid > .1, 'head trails during the lift');
  assert.ok(maxLag <= HM_WEIGHT.lag + 1e-9, 'arms keep the head within reach');
  assert.ok(atHit && atHit.gap < 1e-9 && atHit.v > 0, 'head lands on the hit and kicks back');
  assert.ok(atHit.crouch > HM_WEIGHT.dip * .9, 'knees dip on contact');
  assert.ok(after.gap > .01 && after.gap < HM_WEIGHT.lag, 'small rebound, settling');
  assert.ok(after.crouch < atHit.crouch, 'dip eases off');
});
