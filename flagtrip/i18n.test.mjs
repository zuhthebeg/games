import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {messages} from './messages.mjs'
import {codes} from './engine.js'
test('all flag labels and placeholders are translated',()=>{
 for(const [key,strings] of Object.entries(messages)){
  assert.equal(strings.length,3,key)
  for(const s of strings){
   assert.ok(s.trim(),key)
   assert.deepEqual(s.match(/\{\d+\}/g)?.sort(),strings[0].match(/\{\d+\}/g)?.sort(),key)
  }
 }
 for(const lang of ['ko','en','zh-TW']){
  const names=new Intl.DisplayNames([lang],{type:'region',fallback:'none'})
  for(const c of codes)assert.ok(names.of(c.toUpperCase()),lang+' '+c)
 }
})
test('solo, party and connection messages have dictionary entries',()=>{
 for(const path of ['index.html','app.js','party/index.html','party/room.html','party/room.js','../lib/party/link.js']){
  const src=readFileSync(new URL(path,import.meta.url),'utf8')
  for(const [,key] of src.matchAll(/(?:\b(?:t|translate)\(['"]|data-(?:text|label)=")([a-zA-Z0-9_]+)/g))assert.ok(messages[key],path+' '+key)
 }
})
