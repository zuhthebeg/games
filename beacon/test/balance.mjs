import {step,create} from '../sim.mjs'
import {pilot} from './pilot.mjs'
import assert from 'node:assert/strict'
export function run(n,seed,style,read=()=>{}){
 const s=create(n,seed),marks=[]
 let stage=0,hits=0,low=100
 for(let i=0;i<30*600&&!s.over;i++){
  step(s,s.players.map(p=>style<0?{}:pilot(s,p,style)))
  hits+=s.events.filter(e=>e.k===2).length
  low=Math.min(low,...s.players.map(p=>p.hp))
  if(s.stage!==stage){marks.push(Math.round(s.time));stage=s.stage}
  read(s);s.events.length=0
 }
 return [n,seed,style,s.over,Math.round(s.time),marks.join('/'),s.players.reduce((n,p)=>n+p.kills,0),hits,low,s.reserve]
}
if(import.meta.url.endsWith(process.argv[1])){
 console.log('players seed style result time marks kills hits low reserve')
 for(const n of [1,2,3,4])for(const style of [0,1,4,-1])console.log(...run(n,842+style,style))
}
