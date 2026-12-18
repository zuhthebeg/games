import test from 'node:test'
import assert from 'node:assert/strict'
import { wakeCommand, intent } from './mc.mjs'
import { soundEvents, dealerLine } from './dealer.mjs'
test('wake on its own, punctuation and split recognition', () => {
  for (const name of [
    'MC',
    '엠 씨 님',
    '엠시',
    'MC 티오',
    'MC TO',
    'TO',
    '티오',
    '티 오야!',
    'T.O.',
    'TIO',
    '티오 님',
    '엠씨야',
    'MC님?',
  ]) {
    assert.equal(wakeCommand(name), '', name)
    assert.equal(intent(wakeCommand(name + ', 지금 몇 점이야?')), 'scores')
  }
  for (const text of [
    '포커 하자',
    '오늘 MC 누구야',
    'MCD',
    '티오프 시작',
    'today',
    '엠씨더맥스',
    '나도 티오',
    'tomorrow',
  ])
    assert.equal(wakeCommand(text), null, text)
  assert.equal(intent(wakeCommand('엠씨 블랙잭 시작해')), 'blackjack')
  assert.equal(intent(wakeCommand('티오, 누구 차례야?')), 'report')
})
test('one sound per public transition, not every clock update', () => {
  const table = { round: 1, phase: 'bet', dealer: [], people: [{ hand: [], locked: false }] }
  const deal = { ...table, phase: 'deal', people: [{ hand: [], locked: true }] }
  const card = { ...deal, people: [{ hand: [1], locked: true }] }
  assert.deepEqual(soundEvents(table, deal), ['chip'])
  assert.deepEqual(soundEvents(deal, card), ['card'])
  assert.deepEqual(soundEvents(card, structuredClone(card)), [])
  assert.deepEqual(soundEvents(card, { ...card, phase: 'dealer' }), [])
  assert.equal(dealerLine(table), 'bet')
  assert.equal(dealerLine(deal), 'deal')
  assert.equal(dealerLine(card), 'deal')
  for (const [change, note, line, fx] of [
    [1, '블랙잭', 'blackjack', 'win'],
    [1, '', 'player-win', 'win'],
    [0, '', 'push', 'draw'],
    [-1, '버스트', 'bust', 'lose'],
    [-1, '', 'dealer-win', 'lose'],
  ]) {
    const result = { ...table, phase: 'result', people: [{ ...table.people[0], note, change }] }
    assert.equal(dealerLine(result), line)
    assert.ok(soundEvents(table, result).includes(fx))
    assert.deepEqual(soundEvents(result, result), [])
  }
})

import { randomTheme } from './mc.mjs'
test('random category commands are distinct from shuffle and negative requests',()=>{
 for(const phrase of ['랜덤 주제로 시작해','카테고리 랜덤으로 틀어','주제 랜덤 하자']){
  assert.equal(randomTheme(phrase),true)
  assert.equal(intent(phrase),'song')
 }
 assert.equal(randomTheme('전체 랜덤'),false)
 assert.equal(intent('주제 랜덤으로 시작하지 마'),'help')
})
