// All three rites derive from a single host timestamp. The second wave
// never resets the warning and joining mid-rite needs no history.
import {wound,perfectWindow,protect,tombRiposte} from './battle.mjs'
export const wind=62,fade=23,interval=151
export const half=.86,arm=6.5,sanctuary=2.46,core=2.64,rim=5.24
export function rite(w){
 const {site,chime}=w.run
 if(!site||chime==null)return
 const period=site===3&&!w.moon?86:interval
 const age=w.tick-chime
 const cycle=Math.floor(age/period),left=wind-age%period
 if(left<=-fade)return
 const alt=cycle%2===1
 return {site,left,alt,angle:site===1&&alt?Math.PI/4:0,
  inner:site===3&&!alt?core:0,outer:site===2?sanctuary:alt?core:rim}
}
export function beneath(r,s,p){
 const x=Math.abs(p.x-s.x),z=Math.abs(p.z-s.z)
 if(r.site===1){
  const a=r.alt?Math.abs(x-z)*Math.SQRT1_2:Math.min(x,z)
  const b=r.alt?(x+z)*Math.SQRT1_2:Math.max(x,z)
  return a<=half&&b<=arm
 }
 const d=Math.hypot(x,z)
 return d>=r.inner&&d<=r.outer
}
export function knell(w,s){
 const r=rite(w)
 if(!r||!w.foes.length)return
 const sound=key=>w.events.push({key,id:0,x:s.x,z:s.z})
 if(r.left===wind-7)sound(['warn','chant','hiss'][r.site-1])
 if(r.left)return
 const alive=w.players.filter(p=>p.hp&&!p.away)
 const inside=alive.filter(p=>beneath(r,s,p))
 if(r.site===2){
  // One keeper can tend the incense while allies chase the choir.
  // It cancels casts, but does not kill distant enemies for free.
  if(!inside.length)return
  for(const p of alive)protect(w,p,12,s)
  for(const f of w.foes)if(f.kind==='cantor'&&f.phase==='wind'){
   f.phase='track';f.stun=32;f.wait=0;f.delay=42;f.struck=w.tick
   w.events.push({key:'mirror',id:f.id,x:f.x,z:f.z,sx:s.x,sz:s.z})
  }
  sound('perfect')
  w.run.answer=w.tick
  return
 }
 for(const p of inside)wound(w,{id:0},p,r.site===1?19:14)
 const keeper=inside.find(perfectWindow)
 sound(keeper?'perfect':r.site===1?'impale':'forge')
 if(!keeper)return
 w.run.answer=w.tick
 // A simultaneous counter has one owner, never multiply damage per peer.
 for(const f of w.foes)if(beneath(r,s,f))tombRiposte(w,keeper,f)
 w.foes=w.foes.filter(f=>f.hp)
}
