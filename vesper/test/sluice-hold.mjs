import {world,player} from '../js/battle.mjs'
import {start,progress} from '../js/pilgrimage.mjs'
for(const moon of [false,true]){
 let wins=0,taps=0,total=0
 for(let n=1;n<=4;n++)for(let pick=1;pick<=6;pick++)for(let build of [0,1,2,3]){
  const w=world()
  w.moon=moon
  for(let i=0;i<n;i++)player(w,'p'+i).maul=build===1||build===2&&i%2===1||build===3&&i%2===0
  start(w);w.run.altar=1;w.foes=[]
  progress(w,Object.fromEntries(w.players.map(p=>[p.id,{stage:0,pick}])))
  for(const a of w.players){a.hp=Number(process.env.HP||97);a.charge=10}
  const held=Object.fromEntries(w.players.map(p=>[p.id,{attack:true}]))
  while(w.tick<2500&&w.foes.length&&w.players.some(a=>a.hp))progress(w,held)
  if(w.run.valves)taps++
  if(w.run.altar){wins++;console.log({n,pick,build,t:w.tick,hp:w.players.map(a=>a.hp)})}
  total++
 }
 console.log({moon,total,wins,taps})
 if(wins||taps)process.exitCode=1
}
