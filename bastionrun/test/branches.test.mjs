import { test } from 'node:test'
import assert from 'node:assert/strict'
import { restore, conquer, allowed, deploy, medals, encounter } from '../river.mjs'
import { detach, reunite, ambush } from '../prairie.mjs'
import { routes } from './prairie-routes.mjs'
const seed = () => {
  let p = restore(null)
  for (const k of [0, 1, 3, 5, 6, 7]) p = conquer(p, k, true, 100)
  return p
}
test('legacy eight-slot foothold migrates without extra rewards or river changes', () => {
  const old = seed()
  old.best = old.best.slice(0, 8)
  delete old.prairieSlot
  old.ship = 1
  old.captain = true
  old.rescued = [0, 1, 3]
  old.best[7] = 450
  const raw = JSON.stringify(old),
    p = restore(raw)
  assert.deepEqual(p.best.slice(0, 8), old.best)
  for (const key of ['ship', 'captain', 'rescued', 'slots', 'supply'])
    assert.deepEqual(p[key], old[key])
  assert.equal(medals(p), old.best.slice(0, 7).filter(Boolean).length * 3 + 3 + 3 - 6)
  assert.equal(medals(conquer(p, 7, true, 120)), medals(p))
  assert.equal(p.best[7], 450)
  assert.equal(JSON.stringify(old), raw)
  old.prairie = false
  old.best.push(123, 123)
  old.prairieSlot = 9
  const bad = restore(JSON.stringify(old))
  assert.equal(allowed(bad, 8), false)
  assert.deepEqual(bad.best.slice(8), [0, 0, 0, 0, 0])
  assert.equal(bad.prairieSlot, 0)
})
test('both branches independently open; only first conquest grants reward', () => {
  for (const k of [8, 9]) {
    let p = seed(),
      before = medals(p)
    assert.ok(allowed(p, k))
    const river = p.best.slice(0, 8)
    for (const n of [0, -1, NaN, 10001, 1.5]) assert.equal(conquer(p, k, true, n), p)
    p = conquer(p, k, true, 100)
    assert.equal(medals(p), before + 3)
    assert.equal(p.prairieSlot, k)
    assert.deepEqual(p.best.slice(0, 8), river)
    assert.equal(medals(conquer(p, k, true, 99)), before + 3)
    assert.deepEqual(restore(JSON.stringify(p)), p)
    p = conquer(p, 17 - k, false, 110)
    assert.equal(medals(p), before + 6)
    assert.equal(p.prairieSlot, k)
  }
})
test('384 gate-direction paths and recovery; maritime supplies and each regional tactic', () => {
  for (const k of [8, 9])
    for (const side of [-1, 0, 1])
      for (const slip of [false, true]) {
        const result = routes(restore(null), side, slip, k)
        assert.equal(
          result.count.reduce((a, b) => a + b),
          64,
        )
        assert.ok(result.best, JSON.stringify({ k, side, slip, result }))
        if (side) assert.ok(result.best.joined)
      }
  for (const k of [7, 8, 9])
    for (const ship of [0, 1, 2])
      for (const supply of ['', 'shield', 'tower'])
        for (const prairieSlot of [0, 8, 9])
          for (const side of [-1, 0, 1])
            assert.ok(
              routes({ ...seed(), ship, supply, prairieSlot }, side, false, k).best,
              JSON.stringify({ k, ship, supply, prairieSlot, side }),
            )
})
test('regional rewards alter rendezvous and real ambush loss, never river loadout', () => {
  const p = seed(),
    plain = deploy(p, 9),
    a = [120, 0, 0],
    d = detach(a, 1)
  p.prairieSlot = 8
  const early = deploy(p, 9)
  assert.equal(early.meet[1], plain.meet[1] - 1)
  assert.equal(reunite(d.army, d.column, 4, plain).joined, 0)
  assert.equal(reunite(d.army, d.column, 4, early).joined, 40)
  p.prairieSlot = 9
  const signal = deploy(p, 9),
    r = reunite(d.army, d.column, 5, signal)
  assert.equal(ambush(r.column, 5, plain), 28)
  assert.equal(ambush(r.column, 5, signal), 40)
  assert.ok(
    encounter(signal, 5, a, false, ambush(r.column, 5, signal)).lost <
      encounter(plain, 5, a, false, ambush(r.column, 5, plain)).lost,
  )
  assert.equal(ambush(r.column, 4, signal), 0)
  assert.deepEqual(deploy(p, 3).perks, p.slots)
})
