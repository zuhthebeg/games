import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Heat } from './heat.mjs'
import { install, sample } from '../wordheat/space.mjs?v=assoc1'
const read = (f) => readFileSync(new URL('../wordheat/ko/' + f, import.meta.url))
const db = install(
  read('vocab.txt').toString().trim().split('\n'),
  JSON.parse(read('pool.json')),
  read('space.bin'),
  read('relations.bin'),
  JSON.parse(read('clues.json')),
)
const people = Array.from({ length: 8 }, (_, i) => ({ name: '팀' + i, key: 'key' + i }))
const word = (g, i, w) =>
  g.command({ op: 'word', word: w, round: g.round, turn: g.turn }, 'key' + i, g.due - 100)
await Promise.all(['en', 'zh-TW'].map(prepareNative))
test('draw without replacement, shuffle after exhaustion', () => {
  const store = new Map()
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: (k) => store.get(k), setItem: (k, v) => store.set(k, v) },
  })
  const out = Array.from({ length: 490 }, () => sample(3, 'test')).flat()
  assert.equal(new Set(out.slice(0, 1403)).size, 1403)
  assert.equal(new Set(out.slice(1403 - 48, 1403 + 48)).size, 96)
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
test('even stale pair requests start three successive single-word puzzles', () => {
  const custom = ['고양이', '강아지', '도토리']
  const g = new Heat(people.slice(0, 1), 0, { pair: true, custom })
  for (const answer of custom) {
    assert.deepEqual(g.answers, [answer])
    assert.equal(g.view(null, 0).clues.length, 1)
    assert.equal(g.limit, 5)
    word(g, 0, answer)
    assert.equal(g.phase, 'result')
    assert.deepEqual(g.history[0].s, [100])
    assert.ok(word(g, 0, answer))
    g.tick(g.due)
  }
  assert.equal(g.phase, 'done')
  assert.equal(g.people[0].score, 15)
})
test('8 players 5 turns stay within private relay message limit', () => {
  const g = new Heat(people, 0)
  const tried = sample(40, 'long', g.words)
  for (let t = 0; t < 5; t++) {
    for (let i = 0; i < 8; i++) word(g, i, tried.pop())
    if (t !== 4) g.tick(g.due)
  }
  assert.equal(g.history.length, 40)
  assert.ok(Buffer.byteLength(JSON.stringify(g.view('key1', 0))) < 9500)
})
import {
  prepareNative,
  native,
  canonical,
  wordKeys,
  word as nativeWord,
  clues,
} from './wordpack.mjs?v=assoc1'
import { intent, wakeCommand } from './mc.mjs'
test('International pack round trips, clues and simultaneous native guesses', () => {
  for (const loc of ['en', 'zh-TW']) {
    for (const k of wordKeys) {
      assert.equal(canonical(nativeWord(k, loc)), k)
      assert.ok(db.ids.has(k))
      const hints = clues(db, k, [k], loc, 1)
      assert.equal(hints.length, 5)
      assert.ok(hints.every((h) => h && !/[가-힣]/.test(h) && h !== nativeWord(k, loc)))
    }
    const g = new Heat(people.slice(0, 2), 0, { language: loc, custom: ['고양이'] })
    assert.doesNotMatch(JSON.stringify(g.view(null, 0).clues), /[가-힣]/)
    assert.match(g.command({ op: 'word', round: 1, turn: 1, word: 'xxz123' }, 'key0', 10), /사전/)
    g.command({ op: 'word', round: 1, turn: 1, word: 'Cat' }, 'key0', 100)
    assert.equal(g.view('key1', 110).people[0].mine, undefined)
    g.command({ op: 'word', round: 1, turn: 1, word: '貓咪' }, 'key1', 200)
    assert.equal(g.view(null, 201).answer, nativeWord('고양이', loc))
    assert.deepEqual(
      g.people.map((p) => p.score),
      [5, 5],
    )
  }
})
test('party MC languages', () => {
  for (const [txt, k] of [
    ['主持人，開始疊疊塔', 'tower'],
    ['MC, start Music Buzzer', 'song'],
    ['MC, play random theme', 'song'],
    ['主持人，開始隨機主題', 'song'],
    ['MC, start seven card stud', 'seven'],
    ['主持人，誰領先', 'scores'],
    ['MC, explain the rules', 'rules'],
    ['MC, do not start blackjack', 'help'],
  ])
    assert.equal(intent(wakeCommand(txt)), k)
})
test('30 seconds per turn in all modes; reveal immediately when all submit', () => {
  for (const options of [{}, { pair: true }, { custom: ['고양이'] }]) {
    const g = new Heat(people.slice(0, 2), 0, options)
    assert.equal(g.view(null, 0).seconds, 30)
    g.tick(15001)
    assert.equal(g.phase, 'guess')
    const miss = ['바다', '강아지', '자동차'].find((w) => !g.answers.includes(w))
    assert.equal(word(g, 0, miss), undefined)
    g.tick(29999)
    assert.equal(g.phase, 'guess')
    g.tick(30000)
    assert.equal(g.phase, 'show')
    const next = g.due
    g.tick(next)
    assert.equal(g.view(null, next).seconds, 30)
    for (const p of g.people) {
      g.command({ op: 'word', word: g.answers[0], round: g.round, turn: g.turn }, p.key, next + 500)
    }
    assert.equal(g.phase, 'result')
  }
})

test('localized hints, free guesses and exact scores stay in their own pack', () => {
  for (const [loc, near, far] of [
    ['en', 'whiskers', 'airplane'],
    ['zh-TW', '鬍鬚', '飛機'],
  ]) {
    const pack = native(loc)
    for (const key of wordKeys) {
      assert.equal(pack.score(key, pack.guess(nativeWord(key, loc))), 100)
      const hints = pack.hints(key, [key])
      assert.ok(hints.length >= 6)
      for (const h of hints) {
        const id = pack.guess(h)
        assert.ok(id && id !== key && pack.score(key, id) < 100)
      }
    }
    const g = new Heat(people.slice(0, 2), 0, { language: loc, custom: ['고양이'] })
    assert.equal(word(g, 0, near), undefined)
    assert.ok(!JSON.stringify(g.view('key1', 0)).includes(near))
    assert.equal(word(g, 1, far), undefined)
    const h = g.view(null, 0).history
    assert.equal(h[0].w, near)
    assert.ok(h[0].s[0] > h[1].s[0] && h[0].s[0] < 100)
  }
})
