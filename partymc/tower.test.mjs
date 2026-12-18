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
  c.command({ op: 'drop', match: 1, seq, turn: i, at: c.game.people[i].at + ms }, 'p' + i, t)
test('tower: server recomputes cuts, regrowth and a missed attempt retains high water mark', () => {
  const c = setup(1)
  assert.equal(intent('탑 쌓기 시작해'), 'tower')
  assert.deepEqual(games.arcade, ['song', 'flags', 'tower'])
  assert.ok(drop(c, 0, 100, 20))
  c.tick(3010)
  assert.ok(drop(c, 0, 3320, 99999))
  assert.equal(drop(c, 0, 3900, 800), undefined)
  const p = c.game.people[0]
  assert.equal(p.layers.at(-1)[1], 144)
  assert.ok(drop(c, 0, 4100, 760, 0))
  let t = 4700
  for (let i = 0; i < 3; i++) {
    assert.equal(drop(c, 0, t, Math.round(156000 / (205 + 10 * i))), undefined)
    t += 740
  }
  assert.equal(p.combo, 3)
  assert.equal(p.layers.at(-1)[1], 150)
  assert.equal(drop(c, 0, t + 700, 1379), undefined)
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
  let t = 10
  for (let i = 0; i < 8; i++) {
    c.tick((t += 3000))
    assert.equal(c.game.turn, i)
    assert.equal(c.game.phase, 'play')
    assert.ok(drop(c, (i + 1) % 8, t + 1000, 985))
    assert.equal(drop(c, i, t + 1100, 985), undefined)
    assert.ok(drop(c, i, t + 1150, 985, 0))
    if (i === 5) {
      c = Object.assign(new Cup(), JSON.parse(JSON.stringify(c)))
      c.tick(t + 1200)
      assert.equal(c.view('p5', t + 1200).game.me, 5)
      assert.ok(c.view('p5', t + 1200).game.people.every((p) => !('key' in p) && !('layers' in p)))
      assert.ok(c.command({ op: 'drop', turn: i, match: 0, seq: 1, at: t + 2040 }, null, t + 2040))
      assert.equal(
        c.command({ op: 'drop', turn: i, match: 1, seq: 1, at: t + 2040 }, null, t + 2040),
        undefined,
      )
    }
    c.tick((t += 20000))
  }
  c.tick(t + 5500)
  c.tick(t + 6500)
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
  c.tick(t + 3001)
  assert.equal(c.command({ op: 'drop', seq: 0, match: 3, turn: 0, at: t + 3986 }, 'p0', t + 3986), undefined)
  c.tick(t + 48000)
  c.tick(t + 54000)
  assert.equal(c.stage, 'final')
  assert.deepEqual(
    c.log.map((e) => e.delta[0]),
    [1, 15, 1],
  )
  assert.equal(c.view('p0', t + 54000).people[0].score, 17)
})
