import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Cup } from './cup.mjs'
import { intent } from './mc.mjs'
function room(n, type, queue) {
  const c = new Cup()
  c.command({ op: 'create', end: 99999999 }, null, 0)
  for (let i = 0; i < n; i++) {
    const k = 'p' + i
    c.command({ op: 'join', name: k }, k, 1)
    c.command({ op: 'ready', ready: true }, k, 2)
  }
  assert.equal(c.command({ op: 'start', type, queue }, null, 3), undefined)
  return c
}
for (const n of [1, 2, 8])
  test(n + ' seat full course: no stale commands, correct scores, one settlement per game', () => {
    let c = room(n, 'all', [{ answer: 0, choices: ['a', 'b', 'c', 'd'], vid: 'x' }]),
      t = 3
    const kinds = new Set()
    for (let i = 0; i < 1200 && c.stage !== 'final'; i++) {
      kinds.add(c.kind)
      for (const p of c.players) c.touch(p.key, t)
      c.tick(t)
      const g = c.game
      if (c.stage === 'live') {
        if (c.kind === 'song' && g.phase === 'loading') c.command({ op: 'playing', match: 1, id: 1 }, null, t)
        if (c.kind === 'song' && g.phase === 'play')
          c.command({ op: 'guess', pick: 0, id: 1, match: 1 }, 'p0', t)
        if (c.kind === 'blackjack') {
          if (g.phase === 'play') {
            assert.equal(c.view(null, t).game.dealer[1], null)
            const action = { op: 'stand', rev: g.rev, round: g.round, match: c.match },
              key = g.people[g.turn].key
            assert.equal(c.command(action, key, t), undefined)
            assert.ok(c.command(action, key, t))
          }
        }
        if (c.kind === 'poker' && g.phase === 'play') {
          assert.equal(c.view(null, t).game.Mine, undefined)
          assert.equal(c.view('uninvited', t).game, undefined)
          assert.equal(
            c.view(null, t).game.Seats.some((p) => p?.Show),
            false,
          )
          if (g.turn < n) {
            const key = 'p' + g.turn,
              action = { op: 'call', match: c.match, round: g.hand, rev: g.rev }
            assert.deepEqual(c.view(key, t).game.Mine, g.seats[g.turn].cards)
            assert.ok(c.command({ ...action, match: c.match - 1 }, key, t))
            assert.equal(c.command(action, key, t), undefined)
            assert.ok(c.command(action, key, t))
          }
        }
      }
      c = Object.assign(new Cup(), JSON.parse(JSON.stringify(c)))
      c.hydrate()
      t += 4000
    }
    assert.equal(c.stage, 'final')
    assert.deepEqual([...kinds], ['song', 'flags', 'blackjack', 'poker'])
    assert.deepEqual(
      c.log.map((x) => x.id),
      [1, 2, 3, 4],
    )
    assert.equal(c.game.hand, 5)
    if (n > 1) {
      assert.equal(
        c.log[3].raw.reduce((a, x) => a + x),
        1000 * n,
      )
      for (const l of c.log)
        assert.equal(
          l.delta.reduce((a, x) => a + x),
          (n * (n - 1)) / 2,
        )
    } else for (const l of c.log.slice(2)) assert(l.delta[0] >= 0 && l.delta[0] <= 5)
  })
test('holdem all-in, fold privacy and early champion', () => {
  const c = room(3, 'poker')
  let t = 5000
  c.tick(t)
  const g = c.game
  const act = (op) => {
    const seat = g.turn
    assert.equal(
      c.command({ match: c.match, rev: g.rev, op, amount: 1000, round: g.hand }, 'p' + seat, t),
      undefined,
    )
    return seat
  }
  act('raise')
  const out = act('fold')
  act('call')
  while (g.phase === 'reveal') c.tick((t += 1600))
  for (const k of [null, 'p0', 'p1', 'p2']) {
    const v = c.view(k, t).game
    assert.equal(v.Seats[out].Show, undefined)
    assert.equal(v.Seats[out].Best, undefined)
    assert.equal(v.Seats.filter((p) => p?.Show).length, 2)
  }
  const d = room(2, 'poker')
  d.tick(t)
  // Distinct hands, no split pot.
  d.game.seats[0].cards = [12, 25]
  d.game.seats[1].cards = [0, 13]
  d.game.deck = [3, 16, 18, 33, 7, 11, 23, 1]
  for (const op of ['raise', 'call'])
    d.command({ op, amount: 1000, rev: d.game.rev, round: 1, match: 1 }, 'p' + d.game.turn, t)
  while (d.game.phase === 'reveal') d.tick((t += 1600))
  assert.equal(d.game.phase, 'champion')
  d.tick((t += 5500))
  assert.equal(d.stage, 'final')
  assert.equal(d.log.length, 1)
})
test('cards commands and negation', () => {
  assert.equal(intent('MC님, 포커 하자'), 'poker')
  assert.equal(intent('블랙잭 시작해 줘'), 'blackjack')
  assert.equal(intent('카드 게임 하자'), 'cards')
  assert.equal(intent('포커 시작하지 마'), 'help')
})
test('blackjack double, hidden dealer, timeouts and new game input boundaries', () => {
  const c = room(2, 'cards'),
    g = c.game
  g.people[0].hand=[6,2]
  g.people[1].hand=[5,7]
  g.dealer=[1,3]
  g.deck=[19,4]
  assert.equal(c.command({ op: 'bet', amount: 20, round: 1, match: 1 }, 'p0', 5), undefined)
  assert.equal(c.view(null, 6).game.people[0].bet, null)
  assert.equal(c.view('p1', 6).game.people[0].bet, null)
  c.tick(g.due)
  while (g.phase === 'deal') c.tick(g.due)
  const t = g.due - 1
  assert.equal(c.view(null, t).game.dealer[1], null)
  assert.equal(c.view('p1', t).game.dealer[1], null)
  assert.equal(c.command({ op: 'double', round: 1, match: 1, rev: g.rev }, 'p0', t), undefined)
  assert.equal(g.people[0].bet, 40)
  c.tick(g.due)
  assert.equal(g.phase, 'dealer')
  assert.equal(g.people[1].note, '자동 멈춤')
  assert.equal(c.view(null, g.due).game.dealer[1], null)
  while(g.phase==='dealer')c.tick(g.due)
  assert.equal(c.view(null, g.due).game.dealer[1],3)
  const h = room(2, 'poker')
  h.tick(5000)
  const fold = h.game.turn
  assert.ok(h.command({ op: 'bet', round: 1, match: 1, rev: h.game.rev, amount: 10 }, 'p' + fold, 5100))
  h.tick(h.game.end)
  assert.equal(h.game.seats[fold].Fold, true)
  assert.equal(
    h.view(null, 30000).game.Seats.some((x) => x?.Show),
    false,
  )
})
