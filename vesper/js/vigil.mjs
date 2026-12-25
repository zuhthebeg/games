// World coordinates shared by navigation, markers, spawning and capture.
import {knell} from './knell.mjs'
import {ascend,belfry} from './carillon.mjs'
import {player,spawn} from './battle.mjs'
export const crossing={x:0,z:-7,name:'묘지로',ink:'#85ffec'}
export const tombs=[
 {x:-8,z:4,name:'검의 묘',ink:'#ffc277'},
 {x:8,z:4,name:'향의 묘',ink:'#e7baff'},
 {x:0,z:-8,name:'불의 묘',ink:'#7cedfa'}
]
export const lit=r=>tombs.filter((_,i)=>r.lights&(1<<i)).length
export const roaming=w=>w.run?.stage===2&&!w.foes.length||w.run?.stage===3
export function paths(w){
 const r=w.run
 if(!roaming(w)||w.foes.length)return []
 if(r.stage===2)return w.tick-r.passage>=60?[crossing]:[]
 if(r.lights===7)return [belfry]
 return tombs.filter((_,i)=>!(r.lights&(1<<i)))
}
function near(w,site){
 return w.players.some(a=>a.hp&&!a.away&&Math.hypot(a.x-site.x,a.z-site.z)<1.58)
}
export function enterGarden(w){
 const team=w.players
 w.run={stage:3,glass:0,since:w.tick,altar:0,deadline:0,lights:0,site:0,pulse:0}
 w.players=[]
 for(const [i,old] of team.entries()){
  const a=player(w,old.id)
  Object.assign(a,{maul:old.maul,away:old.away,relics:[...old.relics],charge:old.charge,x:(i-(team.length-1)*.5)*1.3,z:9})
 }
}
function summon(w){
 const r=w.run,site=tombs[r.site-1],level=lit(r),second=r.pulse===1
 const n=w.players.filter(a=>!a.away).length
 const total=(w.moon?5:3)+level+n*2+(second?0:2)
 const kinds=[['smith','thrall','thrall','wisp'],['cantor','thrall','wisp','thrall'],['wisp','thrall','thrall','wisp']][r.site-1]
 for(let i=0;i<total;i++){
  const angle=i*Math.PI*2/total+.65*r.pulse
  const clamp=x=>Math.min(11.8,Math.max(-11.8,x))
  const radius=4.2+.55*(i%3)
  const kind=second&&i===0?['wisp','cantor','smith'][level]:kinds[i%4]
  const a=spawn(w,clamp(site.x+Math.sin(angle)*radius),clamp(site.z+Math.cos(angle)*radius),kind)
  a.heading=Math.atan2(site.x-a.x,site.z-a.z)
  a.stun=18+i;a.struck=w.tick
  if(kind==='cantor')a.delay=20+i*5
  if(kind==='wisp')a.hp=55
 }
 r.pulse++
 w.events.push({key:'grind',id:0,x:site.x,z:site.z})
}
export function strikeTomb(w){
 if(w.run.site)knell(w,tombs[w.run.site-1])
}
export function vigil(w){
 const r=w.run
 if(!w.players.some(a=>a.hp&&!a.away))return
 if(r.stage===2){
  if(w.foes.length)return
  if(!r.passage)r.passage=w.tick
  if(w.tick-r.passage>=72&&near(w,crossing))enterGarden(w)
  return
 }
 if(r.lights===7){
  if(near(w,belfry))ascend(w,player,spawn)
  return
 }
 if(!r.site){
  const index=tombs.findIndex((s,i)=>!(r.lights&(1<<i))&&near(w,s))
  if(index<0)return
  r.site=index+1;r.chime=w.tick
  summon(w)
 }else if(r.pulse===1&&w.foes.length<=1+lit(r))summon(w)
 else if(!w.foes.length){
  r.lights|=1<<(r.site-1);r.site=r.pulse=0;delete r.chime;delete r.answer
  // A completed vigil rekindles the whole party, including fallen companions.
  const count=w.players.filter(a=>!a.away).length
  const pool=(w.moon?15:30)+Math.min(5,r.glass)*(w.moon?3:6)
  // A living keeper should never finish worse off than a resurrected ally.
  for(const p of w.players){
   if(!p.hp){p.action='idle';p.revive=p.age=p.buffer=0}
   p.hp=Math.min(p.maxHP,Math.max(pool,p.hp+Math.ceil(pool/Math.sqrt(count))))
   p.charge=Math.min(100,p.charge+20)
   if(!p.away)w.events.push({key:'perfect',id:p.id,x:p.x,z:p.z})
  }
  r.glass=0
 }
}
