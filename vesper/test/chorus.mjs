// Repeated four-of-a-kind builds against the bronze angel, no dodge,
// no manual skill timing. Compare pressure and overhealing per party.
import {world,player,spawn} from '../js/battle.mjs'
import {progress} from '../js/pilgrimage.mjs'
import {ascend} from '../js/carillon.mjs'
for(const moon of [false,true])for(const maul of [false,true]){
 const results={}
 for(const relics of [[1,3],[1,11],[3,6],[3,13],[6,13],[2,12],[5,12]]){
  const w=world();w.moon=moon
  for(let i=0;i<4;i++)Object.assign(player(w,'a'+i),{maul,relics})
  ascend(w,player,spawn)
  let count=0
  while(w.foes.length&&w.players.some(p=>p.hp)&&w.tick<5200){
   const f=w.foes[0]
   const keys={}
   for(const p of w.players){
    const x=f.x-p.x,z=f.z-p.z,d=Math.hypot(x,z)
    keys[p.id]={x:d>1.5?x/d:0,z:d>1.5?z/d:0,attack:d<2.6,rush:d>3.5,toll:p.charge===100}
   }
   count+=progress(w,keys).filter(e=>e.key==='chalice').length
  }
  results[relics]=w.foes.length?'X':w.players.reduce((s,p)=>s+p.hp,0)+'/'+count
 }
 console.log(moon?'moon':'normal',maul?'hammer':'blade',JSON.stringify(results))
}
