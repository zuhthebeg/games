// Mixed party sensitivity. Each keeper samples the telegraph a few ticks
// apart. No knowledge of future RNG, no input when knocked down.
import {world,player,spawn} from '../js/battle.mjs'
import {ascend} from '../js/carillon.mjs'
import {progress} from '../js/pilgrimage.mjs'
import {contains} from '../js/martyr.mjs'
const builds=[[4,11],[5,12],[3,13],[6,13]]
const trials=+process.env.TRIALS||12
for(const moon of [false,true])for(const n of process.env.FOUR?[4]:[1,2,3,4]){
 const results=[]
 for(const dodge of [0,1,2,3]){
  let wins=0,life=0,time=0,hits=0,wounds=0
  for(let j=0;j<trials;j++){
   const w=world();w.moon=moon
   for(let i=0;i<n;i++)Object.assign(player(w,'p'+i),{maul:!!((i+j)%2),relics:builds[(i+j)%4]})
   ascend(w,player,spawn)
   // Vary input polling and the first attack; a fixed no-dodge team
   // otherwise samples four rotations of the same opener three times.
   // Longer trials vary spawn spacing, approach side and input offset.
   if(j>=12)for(const [i,p] of w.players.entries()){
    p.x+=.66*Math.sin(4.2*i+j);p.z+=.8*Math.sin(j*2.1-i)
   }
   const keys={},stride=1+Math.floor(j%12/4)*3
   while(w.foes.length&&w.players.some(p=>p.hp)&&w.tick<3600){
    const f=w.foes[0],e=w.run.eclipse
    for(let [i,p] of w.players.entries()){
     if((w.tick+i+(j>=12?j%5:0))%stride)continue
     const x=f.x-p.x,z=f.z-p.z,d=Math.hypot(x,z)
     const margin=6+((i*7+f.cycle*5+j)%9)
     const read=f.phase==='wind'&&f.wait<=margin&&contains(f,p)
     const mark=e&&e.at>w.tick&&e.at-w.tick<=margin&&e.marks.some(m=>Math.hypot(m.x-p.x,m.z-p.z)<=2.04)
     const react=dodge===3||dodge===2&&(i+j+f.cycle)%3!==0||dodge===1&&i===j%n
     keys[p.id]={x:d>1.5?x/d:0,z:d>1.5?z/d:0,attack:d<2.6,rush:d>3.5,toll:p.charge===100,dodge:react&&(read||mark)}
    }
    const ev=progress(w,keys)
    hits+=ev.filter(e=>e.key==='unison').length
    wounds+=ev.filter(e=>e.key==='hurt').length
   }
   if(!w.foes.length)wins++
   time+=w.tick
   life+=w.players.reduce((s,p)=>s+p.hp,0)
  }
  results.push([wins,Math.round(life/trials/n),Math.round(time/trials),+(hits/trials).toFixed(1),+(wounds/trials/n).toFixed(1)])
 }
 console.log(moon?'moon':'normal',n,JSON.stringify(results))
}
