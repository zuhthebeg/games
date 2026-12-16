import test from 'node:test'
import assert from 'node:assert/strict'
import { Holdem, five } from '../../pockettable/holdem.mjs'
import { Flags } from '../../flagtrip/party/rules.mjs'
function start(R, n) {
  const r = new R()
  for (let i = 0; i < n; i++) {
    const key = 'test' + i
    assert.equal(r.command({ Op: 'join', Action: 'join', Seat: i, Name: 'nick' + i }, key, 0), undefined)
    r.command({ Op: 'ready', Action: 'ready', Amount: 1 }, key, 0)
  }
  assert.equal(r.command({ Op: 'start', Action: 'start', Revision: r.rev, Rev: r.rev }, null, 0), undefined)
  return r
}
test('all 2598960 five-card ranks', () => {
  const totals = Array(9).fill(0)
  for (let a = 0; a < 48; a++)
    for (let b = a + 1; b < 49; b++)
      for (let c = b + 1; c < 50; c++)
        for (let d = c + 1; d < 51; d++)
          for (let e = d + 1; e < 52; e++) totals[Math.floor(five([a, b, c, d, e]) / 759375)]++
  assert.deepEqual(totals, [1302540, 1098240, 123552, 54912, 10200, 5108, 3744, 624, 40])
  assert.ok(five([12, 0, 1, 2, 3]) < five([0, 1, 2, 3, 4]))
})
test('only own hand before showdown, stale, out of turn and invalid stakes rejected', () => {
  const r = start(Holdem, 3)
  r.tick(3000)
  assert.equal(r.view(null, 3000).Mine, undefined)
  for (const p of r.live) {
    const v = r.view(p.key, 3000)
    assert.deepEqual(v.Mine, p.cards)
    assert.doesNotMatch(JSON.stringify(v), /Show|cards|test|deck|key/)
  }
  const p = r.seats[r.turn],
    c = { Op: 'call', Rev: r.rev }
  assert.ok(r.command(c, 'other', 3000))
  assert.ok(r.command({ ...c, Op: 'raise', Amount: 39 }, p.key, 3000))
  assert.equal(r.command(c, p.key, 3000), undefined)
  assert.ok(r.command(c, p.key, 3000))
  const late = r.seats[r.turn]
  r.tick(r.end)
  assert.ok(late.Fold)
})
test('side pots, odd chips and uncalled excess', () => {
  const r = start(Holdem, 4)
  r.board = [0, 16, 32, 46, 11]
  r.button = 3
  r.all.forEach((p, i) =>
    Object.assign(p, {
      Total: (i + 1) * 100,
      Stack: 900 - i * 100,
      cards: [
        [12, 25],
        [10, 23],
        [9, 22],
        [8, 21],
      ][i],
    }),
  )
  r.settle()
  assert.deepEqual(
    r.all.map((p) => p.Stack),
    [1300, 1100, 900, 700],
  )
  const q = start(Holdem, 3)
  q.button = 0
  q.board = [8, 9, 10, 11, 12]
  q.all.forEach((p, i) => Object.assign(p, { Total: 11, Stack: 989, cards: [i, i + 3], Fold: i === 2 }))
  q.settle()
  assert.deepEqual(
    q.all.map((p) => p.Won),
    [16, 17, 0],
  )
  assert.equal(q.view(null, 0).Seats[2].Show, undefined)
})
test('700 tournaments finish with all chips', () => {
  let seed = 34897
  const rand = (n) => (seed = (seed * 16807) % 2147483647) % n
  for (let n = 2; n <= 8; n++)
    for (let k = 0; k < 100; k++) {
      const r = start(Holdem, n)
      for (let i = 0; r.phase !== 'champion'; i++) {
        assert.ok(i < 3000)
        if (r.phase === 'result') r.start(0)
        else if (r.phase === 'play') {
          const p = r.seats[r.turn],
            { Call, Min, Max } = r.limits(p)
          assert.ok(!p.Fold && p.Stack > 0 && Call >= 0)
          assert.ok(
            r.act(
              Max && rand(4) === 0 ? 'raise' : Call && rand(4) === 0 ? 'fold' : 'call',
              Min + rand(Max - Min + 1),
              0,
            ),
          )
        } else r.tick(r.end)
        assert.equal(
          r.all.reduce((v, p) => v + p.Stack + (['result', 'champion'].includes(r.phase) ? 0 : p.Total), 0),
          n * 1000,
        )
      }
    }
})
test('memory privacy, no duplicate picks, no late submit, tied playoff', () => {
  const r = start(Flags, 3)
  for (let i = 1; i <= 4; i++) {
    r.tick(r.end)
    assert.equal(r.view('test0', 0).Seen, undefined)
    assert.equal(r.view(null, 0).Seen.length, 10)
    r.tick(r.end)
    const right = r.answer.map((v) => r.board.indexOf(v))
    assert.equal(new Set(right).size, 5)
    assert.ok(r.command({ Action: 'save', Seq: 1, Round: i, Picks: [0, 0] }, 'test0', 0))
    for (let j = 0; j < (i === 4 ? 1 : 2); j++)
      r.command({ Action: 'submit', Seq: 1, Round: i, Picks: right }, 'test' + j, 0)
    const v = r.view('test2', 0)
    assert.equal(v.Answer, undefined)
    assert.deepEqual(v.Picks, [])
    assert.doesNotMatch(JSON.stringify(v.People), /picks|test/)
    if (i === 4) assert.ok(!v.People[2].Active)
    r.tick(r.end)
    r.command({ Action: 'submit', Seq: 2, Round: i, Picks: right }, 'test2', 0)
    assert.equal(r.roster[2].Score, 0)
    r.command({ Action: 'next', Revision: r.rev }, null, 0)
  }
  assert.equal(r.phase, 'result')
  assert.deepEqual(r.leaders(), [1])
})
