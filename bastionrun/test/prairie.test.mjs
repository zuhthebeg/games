import { test } from 'node:test'
import assert from 'node:assert/strict'
import { column, detach, reunite, pursuit, ambush } from '../prairie.mjs'
import { restore, conquer, medals, deploy, encounter, power } from '../river.mjs'
import { total, gain, attrition } from '../rules.mjs'

export function routes(p, direction, slip = false) {
  const b = deploy(p, 7), rows = b.stage[5]
  let best = null, count = [0, 0, 0, 0]
  for (let mask = 0; mask < 2 ** rows.length; mask++) {
    let a = [...b.army], c = column(), way = '', chased = 0, joined = 0
    for (const [i, r] of rows.entries()) {
      if (i === 1) { const d = detach(a, direction); a = d.army; c = d.column }
      const re = reunite(a, c, i); a = re.army; c = re.column; joined += re.joined
      const side = (mask >> i) & 1; way += side ? 'R' : 'L'
      a = gain(a, r[3 + side])
      if (slip && i === 1) a = attrition(a, Math.max(5, Math.ceil(total(a) * .22)))
      const e = encounter(b, i, a, true, ambush(c, i)); a = attrition(a, e.lost)
      const n = pursuit(a, i); chased += n; a = attrition(a, n)
      if (!total(a)) break
      a[0] += e.saved
    }
    const v = [power(b, a, false), power(b, a, true)]
    const index = Number(v[0] >= b.stage[4]) + 2 * Number(v[1] >= b.stage[4]); count[index]++
    if (index && (!best || Math.max(...v) > best.power)) best = { way, flank: v[0] > v[1] ? 'L' : 'R', n: total(a), power: Math.max(...v), chased, joined }
  }
  return { count, best }
}
test('detachment conserves each unit type; input is not mutated', () => {
  const a = [37, 14, 5]
  for (const side of [-1, 0, 1]) {
    const d = detach(a, side)
    assert.deepEqual(d.army.map((n, i) => n + d.column.reserve[i]), a)
    assert.deepEqual(a, [37, 14, 5])
    if (!side) assert.equal(total(d.column.reserve), 0)
  }
})
test('side chooses rendezvous; no duplicate reinforcements or ambush', () => {
  for (const side of [-1, 1]) {
    const d = detach([90, 30, 9], side), due = side < 0 ? 3 : 4
    assert.equal(reunite(d.army, d.column, due - 1).joined, 0)
    const r = reunite(d.army, d.column, due)
    assert.deepEqual(r.army, [90, 30, 9])
    assert.equal(r.joined, 43)
    assert.equal(ambush(r.column, due), 28)
    assert.equal(ambush(r.column, due + 1), 0)
    assert.equal(reunite(r.army, r.column, due).joined, 0)
    const cp = structuredClone(r); cp.column.reserve[0] = 0
    assert.equal(r.column.reserve[0], 30)
  }
})
test('large main column attracts cavalry; reserve does not count', () => {
  assert.equal(pursuit([64, 0, 0], 2), 0)
  assert.equal(pursuit([100, 0, 0], 1), 0)
  const d = detach([96, 0, 0], -1)
  assert.equal(pursuit(d.army, 2), 0)
  assert.equal(pursuit([96, 0, 0], 2), 18)
})
test('192 gate-direction routes; each direction has basic-army recovery path', () => {
  for (const side of [-1, 0, 1]) {
    for (const slip of [false, true]) {
      const r = routes(restore(null), side, slip)
      assert.equal(r.count.reduce((a, b) => a + b), 64)
      assert.ok(r.best, JSON.stringify({ side, slip, ...r }))
      if (side) assert.ok(r.best.joined)
    }
  }
})
test('all ships and supplies preserve viable side routes', () => {
  for (const ship of [0, 1, 2]) for (const supply of ['', 'shield', 'tower']) for (const side of [-1, 0, 1]) {
    const p = { ...restore(null), ship, supply }
    assert.ok(routes(p, side).best, JSON.stringify({ship,supply,side}))
  }
})
test('old harbour record remains; new foothold grants exactly three medals once', () => {
  let p = restore(null)
  for (const k of [0, 1, 3, 5, 6]) p = conquer(p, k, true, 100)
  p.best[7] = 450
  p = restore(JSON.stringify(p))
  assert.equal(p.prairie, false)
  const before = medals(p), raw = JSON.stringify(p)
  for (const n of [0, -1, NaN, Infinity, 1.5, 10001]) assert.equal(conquer(p, 7, true, n), p)
  assert.equal(JSON.stringify(p), raw)
  p = conquer(p, 7, true, 120)
  assert.equal(p.best[7], 450)
  assert.equal(medals(p), before + 3)
  assert.deepEqual(restore(JSON.stringify(p)), p)
  assert.deepEqual(conquer(p, 7, true, 120), p)
})
