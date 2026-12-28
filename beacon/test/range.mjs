import {run} from './balance.mjs'
for(const n of [1,2,4]){
 for(const style of [0,4]){
  const runs=Array.from({length:15},(_,i)=>run(n,i*519+3,style))
  const mean=k=>Math.round(runs.reduce((sum,r)=>r[k]+sum,0)/runs.length)
  console.log(n,style,'wins',runs.filter(r=>r[3]>0).length,'/15','time',mean(4),'hits',mean(7),'low hp',mean(8),'reserves',runs.filter(r=>r[9]).length)
 }
}
