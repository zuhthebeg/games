import { test } from 'node:test'
import assert from 'node:assert/strict'
import { stages, army, total, gain, loss, attrition, siege, safe } from '../rules.mjs'
test('counter units, hazards, doubling and siege roles', () => {
  assert.deepEqual(gain([7, 5, 3], 'x2'), [14, 10, 6])
  assert.ok(loss([15, 15, 0], ['A', 26]) < loss([30, 0, 0], ['A', 26]))
  assert.ok(loss([15, 0, 15], ['W', 26]) < loss([30, 0, 0], ['W', 26]))
  assert.ok(loss([30, 0, 0], ['P', 26]) < loss([0, 30, 0], ['P', 26]))
  assert.ok(siege([15, 0, 15], false) > siege([15, 0, 15], true))
  assert.ok(siege([30, 0, 0], true) > siege([30, 0, 0], false))
  for (const [z, good, bad] of [
    ['B', 0, 0.9],
    ['F', 0.8, 0],
    ['L', -0.8, 0.8],
    ['R', 0.8, -0.8],
  ]) {
    assert.equal(safe(z, good), true)
    assert.equal(safe(z, bad), false)
  }
})
for (const [i, s] of stages.entries())
  test(s[0] + ' has both winning and losing paths', () => {
    const choices = 2 ** s[5].length
    let wins = 0
    for (let j = 0; j < choices; j++) {
      let a = army(i)
      for (const [k, r] of s[5].entries()) {
        const b = gain(a, r[3 + ((j >> k) & 1)])
        const cost = loss(b, r)
        a = attrition(b, cost)
        assert.ok(a.every((v) => Number.isInteger(v) && v >= 0))
        assert.equal(total(a), Math.max(0, total(b) - cost))
        if (!total(a)) break
      }
      if (Math.max(siege(a, false), siege(a, true)) >= s[4]) wins++
    }
    assert.ok(wins > 0 && wins < choices)
  })
