import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Cup, points } from './cup.mjs'
function party() {
  const c = new Cup()
  c.command({ op: 'create', end: 10000000 }, null, 0)
  for (const name of ['a', 'b', 'c', 'd']) {
    c.command({ op: 'join', name }, name, 1)
    c.command({ op: 'ready', ready: true }, name, 1)
  }
  return c
}
test('ties and idempotent manual results', () => {
  assert.deepEqual(points([4, 3, 3, 1]), [3, 1.5, 1.5, 0])
  const c = party(),
    cmd = { op: 'score', values: [1, 1, 3, 4], rev: c.rev }
  for (const k of ['a', null, null]) c.command(cmd, k, 10)
  assert.equal(c.log.length, 1)
  assert.deepEqual(c.log[0].delta, [2.5, 2.5, 1, 0])
  c.command({ op: 'undo', id: 1 }, null, 11)
  assert.equal(c.view(null, 12).rounds, 0)
  c.tick(c.end)
  c.command({ ...cmd, rev: c.rev }, null, c.end + 1)
  assert.equal(c.log.length, 1)
})
test('one room, public fields, offline wait, restored session, sudden death', () => {
  let c = party(),
    t = 50
  c.command(
    { op: 'start', type: 'both', queue: [{ vid: 'hidden', answer: 2, choices: ['a', 'b', 'c', 'd'] }] },
    null,
    t,
  )
  c.tick((t += 3000))
  assert.equal(c.view('a', t).game.vid, undefined)
  c.command({ op: 'playing', match: 1, id: 1 }, null, t)
  c.command({ op: 'guess', pick: 0, id: 1, match: 1 }, 'a', t)
  assert.equal(c.view('b', t).game.pick, null)
  assert.equal(c.view('b', t).game.answer, undefined)
  c.command({ op: 'guess', pick: 2, id: 1, match: 1 }, 'b', t)
  c.tick(++t)
  c.tick((t += 6000))
  assert.equal(c.log.length, 1)
  c = Object.assign(new Cup(), JSON.parse(JSON.stringify(c)))
  c.tick((t += 9000))
  assert.equal(c.stage, 'interval')
  for (const k of 'abcd') c.touch(k, t)
  c.tick(++t)
  assert.equal(c.kind, 'flags')
  for (let i = 1; i <= 4; i++) {
    c.tick((t += 3100))
    assert.equal(c.view('a', t).game.Seen, undefined)
    c.tick((t += 30000))
    assert.equal(c.view('a', t).game.Answer, undefined)
    for (const k of 'abcd') {
      const picks = c.game.answer.map((x) => c.game.board.indexOf(x))
      c.command({ Action: 'submit', Round: i, Seq: 1, Picks: picks, match: 2 }, k, t)
    }
    c.tick(++t)
    c.tick((t += 7100))
  }
  assert.equal(c.stage, 'final')
  assert.equal(c.log.length, 2)
  assert.equal(c.view('b', t).people[1].score, 4.5)
})
import { intent, leader } from './mc.mjs'
test('speech permissions are separate from scores', () => {
  assert.equal(intent('티오야 2000년대 노래부터 가자'), 'song')
  assert.equal(intent('지금 몇 점이야'), 'scores')
  assert.equal(intent('국기 게임 시작하지 마'), 'help')
  assert.equal(intent('종합 순위'), 'total')
  assert.equal(
    leader([
      { score: 1, name: 'A' },
      { score: 3, name: 'B' },
    ]),
    'B 2점 차 선두!',
  )
})
test('a new phone cannot take a seat, edit results or read a live hand after the roster locks', () => {
  const c = party()
  c.command({ op: 'score', values: [1, 2, 3, 4], rev: c.rev }, null, 2)
  const stranger = 'other-device'
  c.command({ op: 'join', name: 'a' }, stranger, 3)
  c.command({ op: 'undo', id: 1 }, stranger, 4)
  c.command({ op: 'score', values: [4, 3, 2, 1], rev: c.rev }, stranger, 5)
  assert.equal(c.view(stranger, 6).me, undefined)
  assert.equal(c.players.length, 4)
  assert.equal(c.view('a', 6).people[0].score, 3)
  assert.equal(c.view('a', 6).rounds, 1)
  c.command({ op: 'start', type: 'flags' }, null, 7)
  assert.equal(c.view(stranger, 8).game, undefined)
  assert.ok(c.view('a', 8).game)
})
test('one player: ready required, 10 songs + 15 flags = 25, no tiebreak or rank conversion', () => {
  const c = new Cup()
  let t = 1
  c.command({ op: 'create', end: 10000000 }, null, 0)
  const start = {
    op: 'start',
    type: 'both',
    queue: Array.from({ length: 10 }, () => ({ vid: 'hidden', answer: 2, choices: ['a', 'b', 'c', 'd'] })),
  }
  assert.ok(c.command(start, null, t))
  c.command({ op: 'join', name: '민준' }, 'solo', t)
  assert.ok(c.command(start, null, t))
  c.command({ op: 'ready', ready: true }, 'solo', t)
  assert.equal(c.command(start, null, t), undefined)
  c.tick((t += 3001))
  for (let id = 1; id <= 10; id++) {
    c.command({ op: 'playing', match: 1, id }, null, t)
    c.command({ op: 'guess', pick: 2, id, match: 1 }, 'solo', t)
    c.tick(++t)
    c.tick((t += 6000))
  }
  assert.equal(c.stage, 'interval')
  c.touch('solo', (t += 9000))
  c.tick(t)
  for (let i = 1; i <= 3; i++) {
    c.tick((t += 33100))
    assert.equal(c.game.phase, 'pick')
    c.command(
      {
        Action: 'submit',
        Round: i,
        Seq: 1,
        Picks: c.game.answer.map((x) => c.game.board.indexOf(x)),
        match: 2,
      },
      'solo',
      t,
    )
    c.tick(++t)
    c.tick((t += 7100))
  }
  assert.equal(c.stage, 'final')
  assert.equal(c.view('solo', t).people[0].score, 25)
  assert.equal(c.log.length, 2)
  c.command({ op: 'back' }, null, t)
  assert.equal(c.locked, false)
  assert.equal(c.view(null, t).people[0].score, 0)
  assert.equal(c.command({ op: 'join', name: '준이' }, 'new', t), undefined)
})

test('extra points coexist with the live match, automatic settlement and undo', () => {
  let c = party()
  c.command({ op: 'start', type: 'tower' }, null, 2)
  const cmd = { op: 'adjust', rev: c.rev, values: [3, 0, -1, 1], note: 'Charades' }
  for (const k of ['a', 'b']) c.command(cmd, k, 3)
  for (const values of [[1], [0, 0, 0, 0], [1.1, 0, 0, 0], ['5', 0, 0, 0], [1000, 0, 0, 0]])
    c.command({ ...cmd, values }, null, 3)
  assert.equal(c.log.length, 0)
  const before = JSON.stringify(c.game)
  c.command(cmd, null, 3)
  c.command(cmd, null, 3)
  assert.equal(JSON.stringify(c.game), before)
  assert.equal(c.log.length, 1)
  assert.equal(c.view(null, 4).rounds, 0)
  assert.equal(c.view('b', 4).log, undefined)
  assert(!JSON.stringify(c.view('b', 4)).includes('Charades'))
  assert.deepEqual(
    c.view('a', 4).people.map((p) => p.score),
    cmd.values,
  )
  c = Object.assign(new Cup(), JSON.parse(JSON.stringify(c)))
  c.tick(5)
  assert.equal(c.kind, 'tower')
  assert.equal(c.match, 1)
  c.game.people.forEach((p, i) => (p.score = i))
  c.settle(100)
  c.settle(101)
  assert.deepEqual(
    c.view('c', 102).people.map((p) => p.score),
    [3, 1, 1, 4],
  )
  assert.equal(c.view(null, 102).rounds, 1)
  const undo = { op: 'undoAdjust', id: c.log[0].id }
  c.command(undo, 'c', 103)
  assert.equal(c.log[0].void, undefined)
  c.command(undo, null, 104)
  assert.deepEqual(
    c.view('c', 105).people.map((p) => p.score),
    [0, 1, 2, 3],
  )
  assert.equal(c.view(null, 105).latest.kind, 'tower')
  c.command({ ...cmd, rev: c.rev }, null, 106)
  c.command(undo, null, 107)
  c.command({ ...cmd, rev: c.rev }, null, c.end)
  assert.equal(c.log.length, 3)
  assert.equal(c.view('a', c.end).people[0].score, 3)
})
test('activity points survive practice reset and lobby roster changes', () => {
  const c = new Cup()
  c.command({ op: 'create', end: 5000 }, null, 0)
  const join = (name) => {
    c.command({ op: 'join', name }, name, 1)
    c.command({ op: 'ready', ready: true }, name, 1)
  }
  join('A')
  c.command({ op: 'start', type: 'tower' }, null, 2)
  c.command({ op: 'adjust', values: [2], rev: c.rev }, null, 3)
  c.settle(4)
  c.command({ op: 'back' }, null, 5)
  join('B')
  const stale = { op: 'adjust', values: [2, 1], rev: c.rev }
  join('C')
  c.command(stale, null, 6)
  c.command({ op: 'remove', i: 0 }, null, 7)
  c.command({ op: 'adjust', values: [0, 0, 6], rev: c.rev }, null, 8)
  c.command({ op: 'remove', i: 1 }, null, 9)
  assert.deepEqual(
    c.view('A', 10).people.map((p) => [p.name, p.score]),
    [
      ['A', 2],
      ['C', 6],
    ],
  )
})
