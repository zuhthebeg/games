import test from 'node:test'; import assert from 'node:assert/strict';
import { Sim } from '../js/sim.js'; import { QUESTS, WTYPES, moveOf } from '../js/data.js';
import fs from 'node:fs';
const fn = (file, name) => { const src = fs.readFileSync(new URL('../js/' + file, import.meta.url), 'utf8'); const i = src.indexOf('export function ' + name); const j = src.indexOf('\n}\n', i); return new Function('return ' + src.slice(i + 7, j + 2))(); };
const dbClipName = fn('db-motion.js', 'dbClipName'), dbMoveName = fn('db-dance.js', 'dbMoveName');
const sim = () => new Sim(QUESTS[0], { weapon: 'db', w: { db: 1 }, armor: 1 }, 123);
const toFinish = () => { const s = sim(); for (let i = 0; i < 3; i++) s.startCombo(0, 0, false); s.startCombo(1, 0, false); return s; };
test('dual blades: B after the whirl finish rises into the X cut, the closing blow', () => {
  const s = toFinish(); assert.equal(s.p.combo, 5); assert.equal(s.p.cur.sw, 'spin');
  s.startCombo(1, 0, false);
  assert.equal(s.p.combo, 6); assert.equal(s.p.cur.sw, 'h3'); assert.equal(s.p.cur.branch, 'cross');
  assert.equal(s.p.comboStage, 4); assert.equal(s.p.cur.finisher, true); assert.equal(s.p.cur.multi, 2);
  s.startCombo(1, 0, false); assert.equal(s.p.combo, 3, 'B after the X cut starts over at the quick cut');
});
test('dual blades: the X cut stays a reward, not a faster loop', () => {
  const x = WTYPES.db.combo.moves[6], fin = WTYPES.db.combo.moves[5];
  assert.ok(x.mv * x.multi / x.dur < fin.mv * fin.multi / fin.dur + .2);
  assert.equal(WTYPES.db.combo.next[3][1], 3); assert.equal(WTYPES.db.combo.next[4][1], 3);
  assert.equal(moveOf(WTYPES.db, 'light:6'), x, 'coop guests resolve the same move');
});
test('dual blades: the X cut plays the crossing clip and both-hand X path', () => {
  const s = toFinish(); s.startCombo(1, 0, false);
  assert.equal(dbClipName(s.p), 'h3'); assert.equal(dbMoveName(s.p), 'h3');
});
