import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  escort,
  medals,
  rescues,
  sites,
  allowed,
  restore,
  conquer,
  deploy,
  power,
  encounter,
} from '../river.mjs'
import { pursuit } from '../prairie.mjs'
import { gain, total, attrition } from '../rules.mjs'
test('branches, permanent port, no duplicate flags or rewards', () => {
  for (const first of [1, 2])
    for (const second of [3, 4]) {
      let p = restore(null)
      for (const k of [0, first, second, 5, 6, 7]) {
        assert.ok(allowed(p, k))
        if (k < 6) assert.ok(!allowed(p, 7))
        p = conquer(p, k, false, 55)
        assert.deepEqual(conquer(p, k, false, 32), p)
        assert.deepEqual(restore(JSON.stringify(p)), p)
      }
      assert.equal(p.best.filter(Boolean).length, 6)
      assert.ok(allowed(p, 3 - first) && allowed(p, 7 - second))
    }
})
test('malformed saves cannot unlock port or inject tactics', () => {
  for (const raw of ['{}', '{', 'null', '{"best":[0,0,0,0,0,0,12,0],"slots":[9]}'])
    assert.deepEqual(restore(raw), restore(null))
})
export function simulate(k, p, slip = false, rescueOnly = false) {
  let b = deploy(p, k),
    count = [0, 0, 0, 0],
    routes = [],
    max = 0
  for (let mask = 0; mask < 2 ** b.stage[5].length; mask++) {
    let a = [...b.army],
      way = '',
      rescued = false
    for (const [i, r] of b.stage[5].entries()) {
      const side = (mask >> i) & 1
      way += side ? 'R' : 'L'
      a = gain(a, r[3 + side])
      if (b.task && escort(b, i, side, a)) {
        a = attrition(a, 8)
        rescued = true
      }
      if (slip && i === 1) a = attrition(a, Math.max(5, Math.ceil(total(a) * 0.22)))
      if (!total(a)) break
      const res = encounter(b, i, a, true)
      a = attrition(a, res.lost)
      if (b.prairie) a = attrition(a, pursuit(a, i))
      if (!total(a)) break
      a[0] += res.saved
    }
    if (rescueOnly && !rescued) continue
    const v = [power(b, a, false), power(b, a, true)]
    const j = Number(v[0] >= b.stage[4]) + 2 * Number(v[1] >= b.stage[4])
    count[j]++
    if (j && Math.max(...v) > max) {
      max = Math.max(...v)
      routes = [way, v[0] > v[1] ? 'L' : 'R']
    }
  }
  return { count, routes, max }
}
test('at least one recovery path with no perks, neither siege plan dominates the opening', () => {
  for (let k = 0; k < sites.length; k++) {
    const p = restore(null)
    assert.ok(simulate(k, p, true).routes.length, sites[k].name)
    const { count } = simulate(k, p)
    assert.ok(count[0] && count.slice(1).some(Boolean))
    if (k < 3) assert.ok(count[1] && count[2], sites[k].name + ' ' + count)
  }
})
test('each tactic changes actual losses or target, not just text', () => {
  const p = restore(null),
    plain = deploy(p, 3)
  const a = [60, 0, 0]
  p.slots = [1, 4]
  const b = deploy(p, 3)
  assert.ok(b.stage[4] < plain.stage[4])
  assert.ok(encounter(b, 1, a, false).lost > 0)
  assert.equal(encounter(b, 1, a, true).lost, 0)
  p.slots = [2, 3]
  const c = deploy(p, 3)
  assert.equal(plain.stage[5][4][1] - c.stage[5][4][1], 18)
  assert.ok(encounter(c, 0, [20, 0, 0], false).saved > 0)
})
test('harbour expeditions use only maritime perks and can refund', () => {
  let p = restore(null)
  for (const k of [0, 2, 4, 5, 6]) p = conquer(p, k, true, 123)
  assert.equal(medals(p), 15)
  assert.deepEqual(deploy(p, 7).perks, [1])
  p.ship = 1
  assert.equal(medals(restore(JSON.stringify(p))), 9)
  const b = deploy(p, 7)
  assert.equal(encounter(b, b.raft, [12, 0, 0], true).saved, 15)
  p.ship = 2
  assert.equal(power(deploy(p, 7), [20, 0, 0], true) - power(b, [20, 0, 0], true), 38)
  p.ship = 0
  assert.equal(medals(p), 15)
})
test('all rescue missions beatable and rewarded only once', () => {
  let p = restore(null)
  for (let i = 0; i < 7; i++) {
    const v = simulate(i, restore(null), false, true)
    assert.ok(v.routes.length, sites[i].name)
    p = conquer(p, i, true, 13, true)
    p = conquer(p, i, false, 14, true)
    assert.equal(medals(p), 4 * (i + 1))
    assert.equal(deploy(p, i).task, null)
  }
})
