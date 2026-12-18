import test from 'node:test'
import assert from 'node:assert/strict'
import { Cup, games } from './cup.mjs'
import { intent } from './mc.mjs'
function setup(n) {
  const c = new Cup()
  c.command({ op: 'create', end: 900000 }, null, 0)
  for (let i = 0; i < n; i++) {
    const name = 'p' + i
    c.command({ op: 'join', name }, name, 1)
    c.command({ op: 'ready', ready: true }, name, 1)
  }
  c.command({ op: 'start', type: 'tower' }, null, 10)
  return c
}
const drop = (c, i, t, ms, seq = c.game.people[i].seq) =>
  c.command({ op: 'drop', match: 1, seq, ms }, 'p' + i, t)
test('tower: server recomputes cuts, regrowth and a missed attempt retains high water mark', () => {
  const c = setup(1)
  assert.equal(intent('탑 쌓기 시작해'), 'tower')
  assert.deepEqual(games.arcade, ['song', 'flags', 'tower'])
  assert.ok(drop(c, 0, 100, 20))
  assert.ok(drop(c, 0, 3320, 99999))
  assert.equal(drop(c, 0, 4100, 800), undefined)
  const p = c.game.people[0]
  assert.equal(p.layers.at(-1)[1], 144)
  assert.ok(drop(c, 0, 5010, 760, 0))
  let t = 5200
  for (let i = 0; i < 3; i++) {
    assert.equal(drop(c, 0, t, Math.round(156000 / (205 + 10 * i))), undefined)
    t += 1050
  }
  assert.equal(p.combo, 3)
  assert.equal(p.layers.at(-1)[1], 150)
  assert.equal(drop(c, 0, t + 1000, 1379), undefined)
  assert.equal(p.last, 'miss')
  assert.equal(p.floor, 0)
  assert.equal(p.score, 4)
  c.tick(48010)
  assert.ok(drop(c, 0, 48020, 800))
  c.tick(54000)
  c.tick(55000)
  assert.equal(c.stage, 'final')
  assert.deepEqual(
    c.log.map((a) => a.delta),
    [[4]],
  )
})
test('tower: restored eight phones, no private keys in views, ties split, late events ignored', () => {
  let c = setup(8)
  c.tick(3010)
  for (let i = 0; i < 8; i++) assert.equal(drop(c, i, 4200, 985), undefined)
  c = Object.assign(new Cup(), JSON.parse(JSON.stringify(c)))
  c.tick(4700)
  assert.equal(c.view('p5', 4700).game.me, 5)
  assert.ok(c.view(null, 4700).game.people.every((p) => !('key' in p)))
  assert.equal(drop(c, 5, 5400, 937), undefined)
  assert.ok(c.command({ op: 'drop', ms: 890, seq: 2, match: 0 }, 'p5', 6900))
  assert.ok(drop(c, 5, 7000, NaN))
  c.tick(48010)
  c.tick(53500)
  c.tick(60000)
  assert.equal(c.log.length, 1)
  assert.deepEqual(c.log[0].delta, [3, 3, 3, 3, 3, 7, 3, 3])
  assert.equal(c.log[0].raw[5], 2)
})
test('one QR arcade advances music → flags → tower and settles each once', () => {
  const c = new Cup()
  let t = 10
  c.command({ op: 'create', end: 900000 }, null, 0)
  c.command({ op: 'join', name: '연습' }, 'p0', t)
  c.command({ op: 'ready', ready: true }, 'p0', t)
  c.command(
    { op: 'start', type: 'arcade', queue: [{ vid: 'quiz', answer: 0, choices: ['a', 'b', 'c', 'd'] }] },
    null,
    t,
  )
  c.tick((t += 3001))
  c.command({ op: 'playing', match: 1, id: 1 }, null, t)
  c.command({ op: 'guess', match: 1, id: 1, pick: 0 }, 'p0', t)
  c.tick(++t)
  c.tick((t += 6000))
  c.touch('p0', (t += 9000))
  c.tick(t)
  assert.equal(c.kind, 'flags')
  for (let i = 1; i <= 3; i++) {
    c.tick((t += 33100))
    c.command(
      {
        Action: 'submit',
        Round: i,
        Seq: 1,
        Picks: c.game.answer.map((v) => c.game.board.indexOf(v)),
        match: 2,
      },
      'p0',
      t,
    )
    c.tick(++t)
    c.tick((t += 7100))
  }
  c.touch('p0', (t += 9000))
  c.tick(t)
  assert.equal(c.kind, 'tower')
  assert.equal(c.command({ op: 'drop', seq: 0, match: 3, ms: 985 }, 'p0', t + 4200), undefined)
  c.tick(t + 48000)
  c.tick(t + 54000)
  assert.equal(c.stage, 'final')
  assert.deepEqual(
    c.log.map((e) => e.delta[0]),
    [1, 15, 1],
  )
  assert.equal(c.view('p0', t + 54000).people[0].score, 17)
})
