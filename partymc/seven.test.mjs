import test from 'node:test'
import assert from 'node:assert/strict'
import { Cup } from './cup.mjs'
import { intent } from './mc.mjs'
function room(n) {
  const c = new Cup()
  c.command({ op: 'create', end: 99999999 }, null, 0)
  for (let i = 0; i < n; i++) {
    c.command({ op: 'join', name: '손님' + i }, 'p' + i, 1)
    c.command({ op: 'ready', ready: true }, 'p' + i, 2)
  }
  assert.equal(c.command({ op: 'start', type: 'seven' }, null, 3), undefined)
  return c
}
const cmd = (c, op, amount = 0) => ({ op, amount, match: c.match, round: c.game.hand, rev: c.game.rev })
test('separate seven from holdem', () => {
  for (const s of ['세븐 포커 하자', '7포커 시작', '세븐포커 시작해 줘']) assert.equal(intent(s), 'seven')
  assert.equal(intent('포커 하자'), 'poker')
})
test('simultaneous discard and open: no early leak, stale or duplicate choice', () => {
  const c = room(3),
    g = c.game
  for (const op of ['discard', 'open']) {
    assert.equal(g.phase, op)
    const a = cmd(c, op, 1)
    assert.ok(c.command({ ...a, amount: 9 }, 'p0', 5))
    assert.ok(c.command({ ...a, round: 0 }, 'p0', 5))
    for (let i = 0; i < 3; i++) {
      assert.equal(c.command(a, 'p' + i, 6), undefined)
      assert.ok(c.command(a, 'p' + i, 7))
      if (i < 2) assert.ok(c.view('p2', 8).game.Seats[0].Up.every((x) => x === null))
    }
  }
  assert.equal(g.street, 4)
  const v = c.view(null, 8).game
  assert.deepEqual(v.Seats[0].Up, [null, null, ...g.seats[0].cards.slice(2)])
  assert.equal(v.Mine, undefined)
  assert.ok(!v.deck)
})
for (const n of [1, 2, 6, 7, 8])
  test(n + ' seat checkdown, timeout, restore and chip conservation', () => {
    let c = room(n),
      t = 4,
      seen = new Set()
    for (let j = 0; j < 500 && c.stage !== 'final'; j++) {
      c.tick(t)
      const g = c.game,
        v = c.view(null, t).game
      assert.equal(
        g.all.reduce((a, p) => a + p.Stack + (g.phase === 'result' ? 0 : p.Total), 0),
        Math.max(n, 2) * 1000,
      )
      const cards = g.all.flatMap((p) => p.cards).concat(g.board, g.deck)
      assert.equal(cards.length, new Set(cards).size)
      assert.ok(cards.every((x) => Number.isInteger(x) && x >= 0 && x < 52))
      if (g.phase === 'play') {
        seen.add(g.street)
        for (const p of g.live) {
          const pub = v.Seats[p.Seat]
          assert.equal(pub.Show, undefined)
          assert.deepEqual(
            pub.Up,
            p.cards.map((x, i) => (i < 2 || i === 6 ? null : x)),
          )
          if (p.Seat < n) assert.deepEqual(c.view(p.key, t).game.Mine, p.cards)
        }
        if (g.turn < n) assert.equal(c.command(cmd(c, 'call'), 'p' + g.turn, t), undefined)
      }
      if (g.phase === 'result') {
        assert.equal(g.board.length, n === 8 ? 1 : 0)
        for (const p of g.live) {
          assert.equal(p.Best.length, 5)
          assert.equal(p.cards.length + g.board.length, 7)
        }
      }
      c = Object.assign(new Cup(), JSON.parse(JSON.stringify(c)))
      c.hydrate()
      t += g.phase === 'discard' || g.phase === 'open' ? 16000 : 2100
    }
    assert.equal(c.stage, 'final')
    assert.equal(c.log.length, 1)
    assert.equal(c.game.hand, 5)
    assert.deepEqual([...seen], [4, 5, 6, 7])
  })
test('all-in runs to seven, fold never reveals hidden cards', () => {
  const c = room(3)
  c.tick(20000)
  c.tick(40000)
  const g = c.game
  for (const op of ['raise', 'fold', 'call']) {
    assert.equal(c.command(cmd(c, op, g.limits(g.seats[g.turn]).Max), 'p' + g.turn, 40001), undefined)
  }
  for (let t = 42000; t < 47000; t += 2000) c.tick(t)
  assert.equal(g.street, 7)
  const seats = c.view(null, 46000).game.Seats.filter(Boolean)
  assert.equal(seats.filter((p) => p.Show).length, 2)
  const f = seats.find((p) => p.Fold)
  assert.equal(f.Show, undefined)
  assert.equal(f.Best, undefined)
  assert.equal(
    seats.reduce((a, p) => a + p.Stack, 0),
    3000,
  )
})
import { studRank } from './felt.mjs'
import { exposed } from './seven.mjs'
test('visible hand order and private best five', () => {
  assert.ok(exposed([0, 13]) > exposed([12, 11]))
  assert.ok(exposed([1, 14, 2, 15]) > exposed([12, 25, 11, 10]))
  assert.ok(exposed([0, 13, 26, 4]) > exposed([1, 14, 2, 15]))
  assert.equal(studRank([8, 9, 10, 11, 12, 25, 38]), '로열 플러시')
  assert.equal(studRank([8, 21, 34, 11, 24, 0]), '풀하우스')
  assert.equal(studRank([0, 13, 26, 39, 1, 2, 3]), '포카드')
})
test('fixed public order, showdown split and non-showdown win', () => {
  const c = room(2)
  c.tick(20000)
  c.tick(40000)
  const g = c.game
  const seat = g.seats[g.turn]
  assert.ok(g.live.every((p) => exposed(p.cards.slice(2)) <= exposed(seat.cards.slice(2))))
  assert.equal(c.command(cmd(c, 'fold'), seat.key, 40001), undefined)
  assert.ok(
    c
      .view(null, 40002)
      .game.Seats.filter(Boolean)
      .every((p) => !p.Show),
  )
  const d = room(2).game
  d.seats[0].cards = [8, 9, 10, 11, 12, 1, 2]
  d.seats[1].cards = [21, 22, 23, 24, 25, 14, 15]
  d.settle()
  assert.deepEqual(
    d.all.map((p) => p.Stack),
    [1000, 1000],
  )
})
test('casino keeps three tables in one room', () => {
  const c = room(2)
  c.command({ op: 'back' }, null, 4)
  c.command({ op: 'start', type: 'casino' }, null, 5)
  const kinds = []
  for (let t = 6; t < 9999999 && c.stage !== 'final'; t += 21000) {
    c.players.forEach((p) => c.touch(p.key, t))
    c.tick(t)
    if (kinds.at(-1) !== c.kind) kinds.push(c.kind)
  }
  assert.deepEqual(kinds, ['blackjack', 'poker', 'seven'])
  assert.equal(c.log.length, 3)
})
