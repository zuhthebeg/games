import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { register } from 'node:module'; register('./offline-loader.mjs', import.meta.url);
const { WTYPES } = await import('../js/data.js');
const { ktAltName, ktStep, dbPathU, dbMoveName } = await import('../js/db-dance.js');

test('katana B after B: node 3 links to itself, so the view alternates thrust and rising cut', () => {
  assert.deepEqual(WTYPES.kt.combo.next[3], [0, 3], 'sim data unchanged: B after the thrust is node 3 again');
  const M3 = WTYPES.kt.combo.moves[3]; let prev = 'returnCut'; const seq = [];
  for (let i = 0; i < 4; i++) { prev = ktAltName(dbMoveName({ weapon: 'kt', state: 'atk', cur: M3, combo: 3 }), prev); seq.push(prev); }
  assert.deepEqual(seq, ['ktThrust', 'ktRise', 'ktThrust', 'ktRise']);
  assert.equal(ktAltName('ktThrust', 'h'), 'ktThrust', 'a fresh branch starts with the thrust');
  assert.equal(ktAltName('ktSweep', 'ktThrust'), 'ktSweep');
  assert.equal(ktAltName('dbThrust', 'dbThrust'), 'dbThrust', 'dual blades keep theirs');
});

test('the rising cut steps in through the hit and comes back to rest', () => {
  const a = WTYPES.kt.combo.moves[3], hit = ktStep('ktRise', dbPathU({ cur: a, t: (a.h0 + a.h1) / 2 }));
  assert.ok(hit.step > .25 && hit.step < .45 && hit.fwd > .1 && hit.fwd < hit.step);
  for (const u of [0, 1]) assert.equal(+ktStep('ktRise', u).step.toFixed(6), 0);
});

test('the dance picks the move once per blow and the hit reads as a rising streak', () => {
  const d = fs.readFileSync(new URL('../js/db-dance.js', import.meta.url), 'utf8');
  assert.match(d, /this\.move = ktAltName\(base, this\.move\)/);
  const g = fs.readFileSync(new URL('../js/game.js', import.meta.url), 'utf8');
  assert.match(g, /const rise=tsuki&&p===this\.p&&this\.H\?\.db\?\.dance\?\.move==='ktRise';/);
});
