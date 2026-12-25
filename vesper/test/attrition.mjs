// Compare HP restored after each vigil before the full heal at the tower.
import {world,player} from '../js/battle.mjs'
import {rite,beneath} from '../js/knell.mjs'
import {radius} from '../js/bloodmoon.mjs'
import {enterGarden,paths,tombs} from '../js/vigil.mjs'
import {progress} from '../js/pilgrimage.mjs'
for(const moon of [false,true])for(const n of [1,4]){
 const samples=[]
 for(const maul of [false,true])for(const relics of [[1,3],[2,3],[1,2]])for(const order of [[0,1,2],[1,2,0],[2,0,1]]){
  const w=world();w.moon=moon
  for(let i=0;i<n;i++)Object.assign(player(w,'p'+i),{maul,relics})
  enterGarden(w)
  // Optional controlled comparison: delay the decision to roll by a
  // fixed number of ticks. Not a full network or human benchmark.
  const delay=Number(process.env.REACT),queue=new Map()
  let index=0
  while(w.tick<6000&&index<3&&w.players.some(a=>a.hp)){
   const inputs={}
   for(const p of w.players){
    const d=f=>Math.hypot(f.x-p.x,f.z-p.z)
    const f=w.foes.slice().sort((a,b)=>d(a)-d(b))[0]||paths(w).find(s=>s.x===[-8,8,0][order[index]])
    const r=d(f)||.01
    const r0=rite(w),e=w.run.eclipse
    const threat=r0?.site!==2&&r0?.left>0&&r0.left<=14&&beneath(r0,tombs[r0.site-1],p)||
      e&&e.at>w.tick&&e.at-w.tick<=14&&e.marks.some(m=>d(m)<=radius)||
      w.foes.some(a=>a.phase==='wind'&&a.wait<=14&&d(a)<3)
    if(Number.isFinite(delay)&&threat&&!p.recover&&!queue.has(p))queue.set(p,w.tick+delay)
    const dodge=queue.get(p)===w.tick
    if(dodge)queue.delete(p)
    inputs[p.id]={dodge,x:r>1.45?(f.x-p.x)/r:0,z:r>1.45?(f.z-p.z)/r:0,attack:f.kind&&r<2.5,rush:f.kind&&r>3.6,toll:f.kind&&p.charge===100}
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
