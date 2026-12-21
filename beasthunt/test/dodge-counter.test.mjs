// Perfect-dodge counters (user 2026-12-21): the greatsword brings back the old charged
// jump slam as it was; the lance answers with a shield bash that floors the beast.
import test from 'node:test'; import assert from 'node:assert/strict';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
import { LEGACY_QUESTS } from './legacy-quests.mjs';
const { Sim, neutralInput } = await import('../js/sim.js');
const { WTYPES, LANCE_BASH, moveIdOf, moveOf } = await import('../js/data.js');
const { gsClipName } = await import('../js/gs-phase.js');
const { strokeId } = await import('../js/gs-flow.js');
const at = (weapon, near = false) => { const s = new Sim(LEGACY_QUESTS[0], { weapon, w: { gs: 1, db: 1, bow: 1, hm: 1, ln: 1 }, armor: 1 }, 1); s.m.think = 1000; s.p.x = 0; s.p.z = 0; s.p.yaw = 0; s.m.x = 0; s.m.z = near ? 3 : 40; s.drainEvents(); return s; };
const step = s => { s.stop = s.slow = 0; s.step({ [s.p.id]: neutralInput() }); return s.drainEvents(); };

test('greatsword counter is the old jump slam move, not the spinning flash', () => {
  const s = at('gs'), p = s.p; s.startCounter(0, false);
  assert.deepEqual(p.cur, WTYPES.gs.dodgeCounter); assert.ok(!p.cur.sweep); assert.equal(p.cur.sw, 'v');
  assert.deepEqual([p.cur.dur, p.cur.h0, p.cur.h1, p.cur.arc], [.95, .28, .46, 1.3]);
  assert.equal(moveIdOf(p), 'counter'); assert.deepEqual(moveOf(WTYPES.gs, 'counter'), WTYPES.gs.dodgeCounter);
  assert.equal(gsClipName(p), 'heavy'); assert.equal(strokeId(p), -1);
});

test('lance counter shield-bashes straight away; a landed bash stuns the beast once per cooldown', () => {
  const s = at('ln', true), p = s.p, m = s.m; s.startCounter(0, false);
  assert.ok(p.cur.bash && !p.cur.rollIn && p.cur.h0 <= .25, 'straight into the bash'); assert.equal(moveIdOf(p), 'counter');
  const ev = []; for (let i = 0; i < 60 && !(p.hits > 0); i++) ev.push(...step(s));
  assert.equal(m.state, 'flinch'); assert.ok(Math.abs(m.dur - LANCE_BASH.stun) < 1e-9); assert.ok(m.bashCD > s.clock);
  assert.ok(ev.some(e => e.type === 'toast' && e.key === 'bash_stun'));
  m.state = 'idle'; m.t = 0; p.state = 'idle';
  s.startCounter(0, false); for (let i = 0; i < 60 && !(p.hits > 0); i++) step(s);
  assert.ok(!(m.state === 'flinch' && m.dur >= LANCE_BASH.stun - 1e-9), 'no second stun inside the cooldown');
  assert.ok(LANCE_BASH.cd > 10);
});

test('coop host accepts the counter wire move with its own contact window', async () => {
  const { HostSession } = await import('../js/net/host.js'), { envelope } = await import('../js/net/protocol.js'), { QUESTS } = await import('../js/data.js');
  for (const w of ['gs', 'ln']) {
    const save = weapon => ({ weapon, w: { gs: 1, db: 1, bow: 1, hm: 1, ln: 1 }, armor: 1 });
    const h = new HostSession({ quest: QUESTS[0], roster: { a: { save: save(w) }, b: { save: save('gs') } }, hunt: 'dc', host: 'b', seed: 123, transport: { sendState() {}, sendEvent() {} } });
    h.sim.m.think = 1000; h.sim.p.x = h.sim.m.x; h.sim.p.z = h.sim.m.z; let seq = 0;
    const atT = t => { while (h.sim.tick < t) h.tick(); }, send = (type, payload) => h.receive('a', envelope(type, 'dc', ++seq, { ...payload, ...(type === 'hit' ? { seq } : {}) }));
    const mv = WTYPES[w].dodgeCounter;
    atT(100); assert.ok(send('hunterAction', { id: 'a', startTick: 100, state: 'atk', moveId: 'counter' }), w);
    atT(100 + Math.ceil(mv.h0 * 60)); assert.ok(send('hit', { moveId: 'counter', actionTick: 100, hostTick: 100 + Math.ceil(mv.h0 * 60), part: 'head', raw: 20 }), w + ' hit');
    if (w === 'ln') { h.tick(); assert.equal(h.sim.m.state, 'flinch', 'a guest bash stuns the beast'); }
  }
});
