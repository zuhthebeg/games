import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Heat } from './heat.mjs'
import { install, sample } from '../wordheat/space.mjs?v=live1'
const read = (f) => readFileSync(new URL('../wordheat/ko/' + f, import.meta.url))
const db = install(
  read('vocab.txt').toString().trim().split('\n'),
  JSON.parse(read('pool.json')),
  read('space.bin'),
)
const people = Array.from({ length: 8 }, (_, i) => ({ name: '팀' + i, key: 'key' + i }))
const word = (g, i, w) =>
  g.command({ op: 'word', word: w, round: g.round, turn: g.turn }, 'key' + i, g.due - 100)
test('draw without replacement, shuffle after exhaustion', () => {
  const store = new Map()
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: (k) => store.get(k), setItem: (k, v) => store.set(k, v) },
  })
  const out = Array.from({ length: 470 }, () => sample(3, 'test')).flat()
  assert.equal(new Set(out.slice(0, 1403)).size, 1403)
  assert.equal(new Set(out.slice(-12)).size, 12)
  assert.ok(db.heat('기차', '철도') > db.heat('기차', '소파'))
  assert.ok(db.heat('바다', '파도') > db.heat('바다', '자동차'))
  assert.equal(db.heat('고양이', '고양이'), 100)
})
test('secret and pending stay private across resume, same-turn tie', () => {
  let g = new Heat(people, 0, { custom: ['고양이', '강아지', '도토리'] })
  assert.match(word(g, 2, 'xxxx@@'), /사전/)
  word(g, 0, '고양이')
  assert.ok(word(g, 0, '바다'))
  g = Object.setPrototypeOf(JSON.parse(JSON.stringify(g)), Heat.prototype)
  assert.equal(g.view('key0', 0).people[0].mine, '고양이')
  for (const k of [null, 'key1']) assert.doesNotMatch(JSON.stringify(g.view(k, 0)), /고양이|도토리|key0/)
  word(g, 1, '고양이')
  for (let i = 2; i < 8; i++) word(g, i, '호랑이')
  assert.deepEqual(
    g.people.map((x) => x.score),
    [5, 5, 2, 2, 2, 2, 2, 2],
  )
  g.tick(g.due)
  assert.equal(g.round, 2)
  assert.equal(g.phase, 'guess')
})
test('two separate temperatures, partial solve, stale entry, timeout', () => {
  const g = new Heat(people.slice(0, 1), 0, { pair: true })
  const [a, b] = g.answers
  word(g, 0, a)
  assert.equal(g.phase, 'show')
  assert.equal(g.view(null, 0).answer, undefined)
  assert.equal(g.view(null, 0).clues[0][0], a + ' ✓')
  g.tick(g.due)
  assert.ok(word(g, 0, a))
  word(g, 0, b)
  assert.equal(g.history[1].s[0], null)
  assert.equal(g.people[0].score, 10)
  assert.equal(g.phase, 'result')
  g.tick(g.due)
  word(g, 0, g.words[0])
  for (let i = 0; i < 40; i++) g.tick(g.due)
  assert.equal(g.phase, 'done')
  assert.equal(g.people[0].score, 16)
})
test('8 players 7 turns stay within private relay message limit', () => {
  const g = new Heat(people, 0, { pair: true })
  const tried = sample(56, 'long', g.words)
  for (let t = 0; t < 7; t++) {
    for (let i = 0; i < 8; i++) word(g, i, tried.pop())
    if (t !== 6) g.tick(g.due)
  }
  assert.equal(g.history.length, 56)
  assert.ok(Buffer.byteLength(JSON.stringify(g.view('key1', 0))) < 9500)
})
