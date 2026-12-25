import {stain} from './reverb.mjs'
// At the crown of the cathedral the bronze angel descends. Its dial uses
// absolute floor coordinates, not screen angles; geometry shared with the HUD.
const {hypot,atan2,cos,sin,PI}=Math
export const belfry={x:0,z:0,name:'심부로',ink:'#ffb25c'}
export function ascend(w,player,spawn){
 const living=w.players.filter(a=>!a.away).length
 const team=w.players
 w.players=[]
 w.run={stage:4,glass:0,since:w.tick,altar:0,deadline:0}
 for(const [i,a] of team.entries()){
  const p=player(w,a.id)
  Object.assign(p,{x:(i-(team.length-1)*.5)*1.28,z:3.4,heading:PI,maul:a.maul,relics:a.relics,
   away:a.away,charge:Math.max(50,a.charge)})
 }
 const f=spawn(w,0,-1.5,'azrael')
 f.hp=f.maxHP=Math.round(1920*(1+.92*(living-1)))
 Object.assign(f,{radius:1.19,phase:'rest',pattern:0,target:0,cycle:0,open:0,wait:85,tx:f.x,tz:f.z})
}
export const hymns=[
 {name:'천추',wind:65,rest:82,r:3.28,leap:true,damage:32},
 {name:'육익',wind:60,rest:65,beams:3,width:.96,damage:32},
 {name:'일식',wind:66,rest:78,inner:1.76,r:7.8,damage:38},
 {name:'추락',wind:45,rest:44,r:2.94,leap:true,damage:31},
 {name:'종말',wind:54,rest:57,beams:4,width:1.08,damage:41}
]
export function judgment(f,p,m){
 const x=p.x-f.tx,z=p.z-f.tz
 if(m.beams){
  for(let i=0;i<m.beams;i++){
   const a=f.heading+i*PI/m.beams
   if(Math.abs(z*cos(a)-x*sin(a))<=m.width)return true
  }
  return false
 }
 const d=hypot(x,z)
 return d<=m.r&&d>=(m.inner||0)
}
const sequences=[[6,7,6,8],[7,9,8,9,7],[10,9,9,8,10,9]]
// Smoothstep on the remaining displacement: a mid-flight snapshot contains
// everything needed to continue the dive, even if the keeper disconnects.
export const launch=24,vertical=4
function remaining(t){
 const v=(t-vertical)/(launch-vertical)
 return v*v*(3-2*v)
}
export const recovery=(m,moon)=>moon?Math.ceil(.76*m.rest):m.rest
export function chime(w,f,wound){
 const emit=key=>w.events.push({key,id:f.id,x:f.tx,z:f.tz})
 if(--f.wait>0){
  if(f.phase==='wind'&&hymns[f.pattern-6].leap&&f.wait<=launch){
   if(f.wait===launch)emit('swoop')
   else if(f.wait<=vertical){f.x=f.tx;f.z=f.tz}
   else{
    const k=remaining(f.wait)/remaining(f.wait+1)
    f.x=f.tx+(f.x-f.tx)*k
    f.z=f.tz+(f.z-f.tz)*k
   }
  }
  return
 }
 if(f.phase==='wind'){
  const m=hymns[f.pattern-6]
  if(m.leap){f.x=f.tx;f.z=f.tz}
  emit(m.beams?'peal':'slam')
  for(const a of w.players)if(a.hp&&!a.away&&judgment(f,a,m))wound(w,f,a,m.damage)
  stain(w,f)
  f.phase='rest';f.wait=recovery(m,w.moon)
  return
 }
 const prey=w.players.filter(p=>p.hp&&!p.away)
 if(!prey.length){f.wait=1;return}
 const phase=+(f.hp<=f.maxHP*.67)+(f.hp<=f.maxHP*.34)
 if(phase>f.open){
  f.open=phase;f.cycle=0
  w.run.wings=w.tick
  emit('peal')
 }
 const seq=sequences[f.open],p=prey[f.target%prey.length]||prey[0]
 f.pattern=seq[f.cycle++%seq.length]
 // A distant keeper cannot bait a stationary ring while staying out of reach.
 if(f.pattern===8&&hypot(p.x-f.x,p.z-f.z)>6)f.pattern=9
 const m=hymns[f.pattern-6]
 if(m.leap)f.target=((f.target||0)+1)%prey.length
 f.heading=atan2(p.z-f.z,p.x-f.x)
 f.tx=m.leap?p.x:f.x;f.tz=m.leap?p.z:f.z
 f.phase='wind';f.wait=m.wind
 emit(m.leap?'chant':'grind')
}
