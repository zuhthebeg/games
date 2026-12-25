import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
const { WTYPES } = await import('../js/data.js');
const { chainAltName, dbStep, dbPathU, dbMoveName } = await import('../js/db-dance.js');

test('dual-blade B after B: node 3 links to itself, so the view alternates thrust and double rising cut', () => {
  assert.deepEqual(WTYPES.db.combo.next[3], [0, 3], 'sim data unchanged: B after the thrust is node 3 again');
  const M3 = WTYPES.db.combo.moves[3]; let prev = 'h'; const seq = [];
  for (let i = 0; i < 4; i++) { prev = chainAltName(dbMoveName({ weapon: 'db', state: 'atk', cur: M3, combo: 3 }), prev); seq.push(prev); }
  assert.deepEqual(seq, ['dbThrust', 'dbRise', 'dbThrust', 'dbRise']);
  assert.equal(chainAltName('dbThrust', 'dbLow'), 'dbThrust', 'a fresh branch starts with the thrust');
  assert.equal(chainAltName('ktThrust', 'ktThrust'), 'ktThrust', 'katana B after the thrust is a draw, not node 3');
});

test('the rising cut steps in through the hit and comes back to rest', () => {
  const a = WTYPES.db.combo.moves[3], hit = dbStep('dbRise', dbPathU({ cur: a, t: (a.h0 + a.h1) / 2 }));
  assert.equal(hit.foot, 'R'); assert.ok(hit.step > .2 && hit.step < .4 && hit.fwd > .1 && hit.fwd < hit.step);
  for (const u of [0, 1]) assert.equal(+dbStep('dbRise', u).step.toFixed(6), 0);
});

test('the dance picks the move once per blow and the hit reads as a rising V', () => {
  const d = fs.readFileSync(new URL('../js/db-dance.js', import.meta.url), 'utf8');
  assert.match(d, /this\.move = chainAltName\(base, this\.move\)/);
  const g = fs.readFileSync(new URL('../js/game.js', import.meta.url), 'utf8');
  assert.match(g, /const rise = p\.combo === 3 && !p\.cur\?\.dance && this\.H\?\.db\?\.dance\?\.move === 'dbRise';/);
});
