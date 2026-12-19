import test from 'node:test'
import assert from 'node:assert/strict'
import { displayName,seatName } from './profile.mjs'
test('Only public profile names, no guest, email or control characters',()=>{
  for(const u of [null, {nickname:'guest',isAnonymous:true},{email:'someone@example.org'},{nickname:'someone@example.org'}])assert.equal(displayName(u),'')
  assert.equal(displayName({nickname:' 샘 플\n '}),'샘 플')
  assert.equal(displayName({nickname:'12345678901🎅X'}),'12345678901🎅')
})
test('Party seats satisfy the eight-character limit and avoid collisions',()=>{
 assert.equal(seatName('이름',[]),'이름')
 assert.equal(seatName('ABCD🎅12345',[{name:'abcd🎅123'},{name:'ABCD🎅122'}]),'ABCD🎅124')
 assert.equal(seatName('TeSt',[{name:'test'}]),'TeSt2')
})
