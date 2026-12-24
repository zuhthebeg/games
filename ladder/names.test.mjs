import test from 'node:test'
import assert from 'node:assert/strict'
import { parseText, namesFromText, namesFromLines } from './names.mjs'

const names = (text) => parseText(text).names
test('이름 나열', () => {
  for (const text of ['철수 영희 민수', '철수, 영희, 민수', '철수/영희/민수', '철수랑 영희랑 민수', '철수와 영희와 민수',
    '철수하고 영희하고 민수', '1. 철수\n2. 영희\n3. 민수', '철수 영희 민수 3명', '우리 철수 영희 민수 이렇게 세 명', '철수랑 영희, 민수', '철수 영희 민수로 해줘', '철수랑 영희랑 민수랑 사다리 타자'])
    assert.deepEqual(names(text), ['철수', '영희', '민수'], text)
  assert.deepEqual(names('지훈이랑 수빈이랑 김사랑'), ['지훈', '수빈', '김사랑'])
  assert.deepEqual(names('홍길동 팀장, 김영희 대리'), ['홍길동 팀장', '김영희 대리'])
  assert.deepEqual(names('Tom, Jane, 민수'), ['Tom', 'Jane', '민수'])
  assert.deepEqual(names('엄마 아빠 나 동생 점심내기'), ['엄마', '아빠', '나', '동생'])
})
test('인원수', async () => {
  for (const [text, count] of [['5명', 5], ['다섯 명', 5], ['우리 팀 6명', 6], ['4명이서 커피내기', 4], ['총 12명', 12], ['30명', 20]])
    assert.equal((await namesFromText(text)).count, count, text)
  assert.equal((await namesFromText('1명')).count, 0)
  assert.equal((await namesFromText('안녕')).count, 0)
})
test('내장 모델은 애매할 때만 쓰고, 지어낸 이름은 버린다', async () => {
  let asked = 0
  globalThis.LanguageModel = {
    availability: async () => 'available',
    create: async () => ({ destroy() {}, prompt: async () => (asked++, '{"names":["철수","영희","없는사람"],"count":0}') }),
  }
  assert.deepEqual((await namesFromText('철수 영희 민수')).names, ['철수', '영희', '민수'])
  assert.equal(asked, 0)
  const text = '오늘은 철수가 쏜다고 했으니까 영희도 불러서 하자'
  assert.deepEqual((await namesFromText(text)).names, ['철수', '영희'])
  assert.equal(asked, 1)
  globalThis.LanguageModel = { availability: async () => 'downloadable', create: () => assert.fail('내려받기를 시작하면 안 된다') }
  assert.deepEqual(await namesFromText(text), { count: 0, sure: false })
  delete globalThis.LanguageModel
})
test('사진 속 글자에서 이름만', () => {
  const line = (text, confidence = 90) => ({ words: text.split(' ').map((word) => ({ text: word, confidence })) })
  assert.deepEqual(namesFromLines([line('참가자 명단'), line('1. 김철수'), line('2. 이영희'), line('3. 김민서'), line('이시은'), line('|~ 하'), line('ㅁㄴ', 20), line('대화상대를 초대해 주세요')]), ['김철수', '이영희', '김민서', '이시은'])
})
