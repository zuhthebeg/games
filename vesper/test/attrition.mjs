// Compare HP restored after each vigil before the full heal at the tower.
import {world,player} from '../js/battle.mjs'
import {enterGarden,paths} from '../js/vigil.mjs'
import {progress} from '../js/pilgrimage.mjs'
for(const moon of [false,true])for(const n of [1,4]){
 const samples=[]
 for(const maul of [false,true])for(const relics of [[1,3],[2,3],[1,2]])for(const order of [[0,1,2],[1,2,0],[2,0,1]]){
  const w=world();w.moon=moon
  for(let i=0;i<n;i++)Object.assign(player(w,'p'+i),{maul,relics})
  enterGarden(w)
  let index=0
  while(w.tick<6000&&index<3&&w.players.some(a=>a.hp)){
   const inputs={}
   for(const p of w.players){
    const d=f=>Math.hypot(f.x-p.x,f.z-p.z)
    const f=w.foes.slice().sort((a,b)=>d(a)-d(b))[0]||paths(w).find(s=>s.x===[-8,8,0][order[index]])
    const r=d(f)||.01
    inputs[p.id]={x:r>1.45?(f.x-p.x)/r:0,z:r>1.45?(f.z-p.z)/r:0,attack:f.kind&&r<2.5,rush:f.kind&&r>3.6,toll:f.kind&&p.charge===100}
   }
   const old=w.run.lights
   progress(w,inputs)
   if(old!==w.run.lights){
    samples.push(...w.players.map(p=>p.hp));index++
   }
  }
 }
 console.log(moon?'moon':'normal',n,'lit',samples.length/n,'/54, full hp',samples.filter(p=>p===120).length,'/',samples.length,'avg',Math.round(samples.reduce((s,v)=>s+v,0)/samples.length))
}
