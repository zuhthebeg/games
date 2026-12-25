import {chime,hymns,judgment} from './carillon.mjs'
// Verena's two censers shield her heart. All geometry here is in floor space;
// the client projects exactly these shapes, including in-between snapshot ticks.
export const isIdol=f=>f.kind==='verena'||f.kind==='censer'||f.kind==='azrael'
export const sealed=w=>w.foes.some(a=>a.kind==='censer'&&a.hp)
export function enthrone(w,spawn,count){
 const factor=1+.77*(count-1)
 const make=(x,z,kind,hp,radius,wait)=>{
  const f=spawn(w,x,z,kind)
  f.hp=f.maxHP=Math.round(hp*factor)
  Object.assign(f,{radius,wait,phase:'rest',pattern:0,cycle:0,tx:0,tz:0})
 }
 make(0,-.8,'verena',1020,1.05,98)
 for(const s of [-1,1])make(s*3.2,.6,'censer',358,.78,s===1?83:25)
}
export const moves=[
 null,
 {name:'낙인',wind:65,rest:107,r:2.18},
 {name:'십자형',wind:69,rest:85,line:1.05},
 {name:'파문',wind:57,rest:70,r:4.2},
 {name:'불의 장막',wind:56,rest:91,hole:2.54},
 {name:'순교',wind:53,rest:54,line:1.46},...hymns
]
export function contains(f,p){
 const m=moves[f.pattern],dx=p.x-f.tx,dz=p.z-f.tz
 if(f.kind==='azrael')return judgment(f,p,m)
 if(m.line){
  const c=Math.cos(f.heading),s=Math.sin(f.heading)
  return Math.min(Math.abs(dx*c+dz*s),Math.abs(dz*c-dx*s))<=m.line
 }
 const d=Math.hypot(dx,dz)
 return m.r?d<=m.r:d>=m.hole
}
export function rite(w,f,wound){
 if(f.kind==='azrael')return chime(w,f,wound)
 const body=f.kind==='verena'
 const emit=key=>w.events.push({key,id:f.id,x:f.tx,z:f.tz})
 if(body&&!f.open&&!sealed(w)){
  f.open=1;f.phase='rest';f.wait=116;f.pattern=f.cycle=0
  f.tx=f.x;f.tz=f.z;emit('peal')
  return
 }
 if(--f.wait>0)return
 if(f.phase==='wind'){
  emit(f.pattern===1?'impale':'slam')
  for(const p of w.players)if(p.hp&&!p.away&&contains(f,p))wound(w,f,p,body?34:24)
  f.phase='rest';f.wait=Math.ceil(moves[f.pattern].rest*(w.moon?.78:1))
  return
 }
 const live=w.players.filter(p=>p.hp&&!p.away)
 if(!live.length)return
 const target=live[(f.cycle+(f.x>0?1:0))%live.length]
 f.pattern=body?f.open?[3,4,5,3,5,4][f.cycle%6]:2:1
 f.tx=body?f.x:target.x;f.tz=body?f.z:target.z
 f.heading=Math.atan2(target.z-f.z,target.x-f.x)
 f.phase='wind';f.wait=moves[f.pattern].wind;f.cycle++
 emit(body?'grind':'chant')
}
