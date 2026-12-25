import {family} from '../js/corona.mjs'
import {world,player,spawn} from '../js/battle.mjs'
import {start,progress} from '../js/pilgrimage.mjs'
import {paths} from '../js/vigil.mjs'
import {contains} from '../js/martyr.mjs'
import {radius} from '../js/bloodmoon.mjs'
function setup(n=1,maul=false,moon=false){
 const w=world()
 w.moon=moon
 for(let i=0;i<n;i++){
  const p=player(w,'s'+i)
  p.maul=maul
  p.x=(i-(n-1)*.5)*1.25
 }
 start(w)
 return w
}
function act(w,p,pair){
 const r=w.run
 if(r.altar)return {stage:r.stage,pick:pair[r.stage]}
 const dist=f=>Math.hypot(p.x-f.x,p.z-f.z)
 const weight=f=>dist(f)-(f.kind==='cantor'?4:f.kind==='censer'?50:0)
 const f=w.foes.slice().sort((a,b)=>weight(a)-weight(b))[0]||paths(w)[0]
 if(!f)return {}
 const d=dist(f)||.01
 const mark=r.eclipse,reflect=mark&&mark.at>=w.tick&&mark.at-w.tick<=6&&mark.marks.some(m=>dist(m)<=radius)
 const dodge=w.foes.some(e=>e.phase==='wind'&&e.wait<=6&&(e.pattern?contains(e,p):dist(e)<3))
 const walk=d>1.62||!f.kind
 return {x:walk?(f.x-p.x)/d:0,z:walk?(f.z-p.z)/d:0,attack:f.kind&&d<2.54,
  rush:f.kind&&d>3.6,toll:f.kind&&p.charge===100&&(!f.pattern||f.phase==='rest'),dodge:dodge||reflect}
}
// Exercise from a real challenge entry. Exact dodges are an upper bound,
// not a substitute for testing humans or real round trips.
for(const moon of [false,true])for(const maul of [false,true]){
 const failures=[]
 let low=Infinity,high=0
 for(let i=1;i<=6;i++)for(let j of [1,2,3,4,5,6,family(i)])if(i!==j){
  const w=setup(1,maul,moon)
  while(w.tick<8000&&w.players[0].hp&&!(w.run.stage===4&&!w.foes.length)){
   progress(w,{s0:act(w,w.players[0],[i,j])})
  }
  if(w.run.stage!==4||w.foes.length||w.players[0].relics?.[1]!==j)failures.push([i,j,w.run.stage,w.tick])
  else{low=Math.min(low,w.tick);high=Math.max(high,w.tick)}
 }
 if(failures.length)process.exitCode=1
 console.log({moon,maul,low,high,failed:failures.length,failures})
}
