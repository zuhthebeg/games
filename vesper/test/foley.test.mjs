import {test} from 'node:test'
import assert from 'node:assert/strict'
import {strikeBuffer} from '../js/foley.mjs'
test('foley has bounded transients, audible attack and decays at device rates',()=>{
 for(let rate of [44100,48000])for(let k of ['slash','backhand','cleave','cut','shatter','warn','bite','roll','hurt','perfect','grind','guard','forge','hiss','slam','quake','toll','peal','rush','chant','impale','omen']){
  let data=strikeBuffer(k,rate),peak=0,power=0
  for(let n of data){peak=Math.max(peak,Math.abs(n));power+=n*n}
  assert.ok(peak>.1&&peak<1.28&&power/data.length>.0001,k)
  assert.ok(data.subarray(-256).every(n=>Math.abs(n)<.001))
 }
})
