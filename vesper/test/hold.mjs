import {family} from '../js/corona.mjs'
import {world,player} from '../js/battle.mjs'
import {progress,gifts} from '../js/pilgrimage.mjs'
import assert from 'node:assert/strict'
let attempts=0,wins=0
for(const moon of [false,true])for(let maul of [true,false])for(let n=1;n<=4;n++)for(let i=1;i<=gifts.length;i++)for(let j of [1,2,3,4,5,6,family(i)].filter(x=>x>i)){
 const w=world();w.moon=moon
 for(let a=0;a<n;a++)Object.assign(player(w,'p'+a),{maul,relics:[i,j]})
 w.run={stage:3,since:0,glass:0,altar:0,deadline:0,site:0,lights:7,pulse:0}
 progress(w,{})
 const k=Object.fromEntries(w.players.map(a=>[a.id,{attack:true}]))
 while(w.foes.length&&w.players.some(p=>p.hp)&&w.tick<3000)progress(w,k)
 attempts++
 if(!w.foes.length){
  wins++
  console.log('hold cleared',moon,maul,n,i,j,w.tick,w.players.map(p=>p.hp))
 }
}
console.log({attempts,wins})
assert.equal(wins,0)
