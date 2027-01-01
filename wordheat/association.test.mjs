import { readFileSync } from 'node:fs'
import { install } from './space.mjs?v=assoc1'
import { pct, planHints, mulberry, LEVELS } from './ai.mjs?v=assoc1'
import test from 'node:test'
import assert from 'node:assert/strict'
const file = (k) => readFileSync(new URL('./ko/' + k, import.meta.url))
const db = install(
  String(file('vocab.txt')).trim().split('\n'),
  JSON.parse(file('pool.json')),
  file('space.bin'),
  file('relations.bin'),
  JSON.parse(file('clues.json')),
)
test('real associations beat orthographic accidents, including short words', () => {
  for (const triple of [
    '망치 못 망고',
    '망치 못 멸치',
    '칫솔 치약 깃털',
    '주사기 바늘 주사위',
    '기차 선로 마차',
    '망치 못질 망고',
  ]) {
    const [a, b, c] = triple.split(' ')
    assert.ok(db.heat(a, b) > db.heat(a, c), triple)
    assert.ok(db.heat(a, b) >= 95 && db.heat(a, c) < 95)
  }
  assert.equal(db.heat('토끼', '뛴다쀏'), null)
})
test('all target rows, hint secrecy and independent AI estimates', () => {
  const row = new Uint8Array(db.words.length)
  assert.equal(db.targets.length, 1403)
  const rng = mulberry(45)
  for (const a of db.targets) {
    assert.equal(db.heat(a, a), 100)
    const list = db.clues[a]
    assert.ok(list.length >= 5 && new Set(list).size === list.length, a)
    const indices = list.map((w) => db.ids.get(w))
    for (const i of indices) {
      const w = db.words[i]
      assert.ok(w && !w.includes(a) && !a.includes(w), a)
      row[i] = db.raw(a, w)
      assert.ok(row[i] < 100 && pct(db.estimate(a, w)) < 95, a)
    }
    for (const level of Object.keys(LEVELS)) {
      const plan = planHints(level, row, a, db.words, rng, { indices })
      assert.ok(plan.length >= 2 && plan.length <= 5, a + ' ' + level + ' ' + plan)
      assert.ok(
        plan.slice(0, -1).every((w) => db.heat(a, w) < 95),
        a,
      )
      assert.ok(db.heat(a, plan.at(-1)) >= 95, a)
    }
  }
})
