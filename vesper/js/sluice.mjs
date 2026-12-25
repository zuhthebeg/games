// One discharge per furnace cycle. Each bronze socket can release coolant
// once per visit. The mask and last opened socket survive missing packets.
export const cycle=139,warnAt=34,blast=105
export const sockets=[[-3.65,3.4],[3.65,3.4],[0,-4.4]]
export const radius=1.08,pulse=2.82
const count=mask=>(mask&1)+((mask>>1)&1)+((mask>>2)&1)
export const plating=r=>6*count(r.valves)
export const cooled=(r,t)=>r.vent!==undefined&&Math.floor((r.vent-r.since)/cycle)===Math.floor((t-r.since)/cycle)
export function quench(w,inputs){
 const r=w.run
 if(r.valves===7||!w.foes.length)return
 const ready=!cooled(r,w.tick)&&(w.tick-r.since)%cycle<blast
 // Deterministic tie breaker: nearest keeper to an unused seal. No extra
 // reward for stacking, disconnected proxies or a corpse dragged over it.
 let best=radius,slot
 for(const p of w.players){
  // A sword's auto-lunge alone must not open a sluice. A keeper who
  // actually walked onto a cooling plate can stay for the next beat.
  const input=inputs[p.id]
  const deliberate=['run','roll','rush'].includes(p.action)||Math.hypot(input?.x||0,input?.z||0)>.08
  const last=p.pad
  p.pad=undefined
  if(!p.hp||p.away)continue
  for(let i=0;i<sockets.length;i++)if(!(r.valves&(1<<i))){
   const [x,z]=sockets[i],d=Math.hypot(p.x-x,p.z-z)
   if(d>radius||(!deliberate&&last!==i))continue
   p.pad=i
   if(ready&&d<=best){best=d;slot=i}
  }
 }
 if(slot===undefined)return
 r.valves|=1<<slot
 r.vent=w.tick;r.socket=slot;r.glass++
 const [x,z]=sockets[slot]
 // The pressure wave opens a way back out, but doesn't shorten an air combo.
 for(const f of w.foes)if(f.hp&&Math.hypot(f.x-x,f.z-z)<=pulse){
  f.stun=Math.max(f.stun,22);f.phase='track';f.wait=0;f.struck=w.tick
 }
 w.events.push({key:'quench',id:0,x,z})
}
export function validSluice(r,t){
 const {valves,vent,socket,since,altar,stage,glass}=r
 if([valves,vent,socket].every(a=>a===undefined))return true
 return stage===1&&Number.isInteger(valves)&&valves>0&&valves<=7&&
  Number.isInteger(socket)&&socket>=0&&socket<3&&!!(valves&(1<<socket))&&
  Number.isSafeInteger(vent)&&vent>=since&&vent<=(altar||t)&&(vent-since)%cycle<blast&&
  count(valves)<=glass&&count(valves)<=1+Math.floor((vent-since)/cycle)
}
