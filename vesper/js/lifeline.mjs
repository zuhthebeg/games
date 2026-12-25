// Host wall time, never simulation time. A missing peer gets at most
// twelve seconds from going away, and all holds share one round budget.
// Only stall if *nobody* can play. Never advance a cast or rescue on hold.
export const seconds=12,seatTicks=360
const limit=seconds*1000
export class Lifeline{
 constructor(start){
  this.start=start
  this.missing=new Map()
  this.quit=new Set()
  this.remaining=limit
 }
 // A roster alone is not enough: a reloading survivor must first see the
 // frozen battlefield. Ignore replies to a different instant or seat.
 reply(id,t,now){
  if(t===this.tick&&now<this.until&&this.missing.get(id)+limit>now)this.missing.delete(id)
 }
 check(w,live,now,controls){
  const team=w.players
  // A suspended mobile browser can still be on the roster, receiving
  // snapshots, but stop sending frame inputs (normally every 40–60 ms).
  // Never remove such a keeper from danger while a teammate can play.
  const silent=p=>now-(controls?.get(p.id)?.now??this.start??now)>800
  const stalled=!team[0].hp&&!w.run?.altar&&team.every(p=>!p.hp||!live.has(p.id)||silent(p))
  for(let i=1;i<team.length;i++){
   const p=team[i]
   if(!live.has(p.id)||stalled&&p.hp){
    if(!this.missing.has(p.id))this.missing.set(p.id,now)
   }else if(!w.pause||!p.hp)this.missing.delete(p.id)
   // Keep a dropped voter's choice open, not a vacant seat from an
   // earlier room. This short grace never moves the council deadline.
   if(w.run?.altar&&!p.pick&&!p.away&&this.missing.has(p.id)&&!this.quit.has(p.id))
    p.reserve=seatTicks
   p.away=this.missing.has(p.id)
   if(!p.away||this.quit.has(p.id))delete p.reserve
   if(p.away&&!p.hp)p.revive=0
  }
  if(w.pause)this.remaining=Math.max(0,this.remaining-(now-this.last))
  this.last=now
  if(w.run?.altar||team.some(p=>p.hp&&!p.away)){
   this.tick=undefined
   delete w.pause
   return false
  }
  // Don't reverse a mutual kill. An empty exploration room is not a win.
  let ms=0
  if(w.foes.length||w.run?.stage===2&&w.run.passage||w.run?.stage===3&&!w.run.site){
   for(const p of team)if(p.hp&&!this.quit.has(p.id))
    ms=Math.max(ms,Math.min(this.remaining,this.missing.get(p.id)+limit-now))
  }
  if(ms>0){
   this.tick=w.tick
   this.until=now+ms
   w.pause=Math.ceil(ms/1000)
  }else delete w.pause
  return true
 }
}
export function validPause({p,pause,run}){
 return pause===undefined||Number.isInteger(pause)&&pause>0&&pause<=seconds&&
  !run?.altar&&p[0]?.[4]===0&&p.some(a=>a[4]>0)&&p.every(a=>!a[4]||a[12])
}

export function validSeats({p,seats,run,g}){
 return seats===undefined||!!run?.altar&&Array.isArray(seats)&&seats.length===p.length&&
  seats.every((n,i)=>n===0||i>0&&Number.isInteger(n)&&n>0&&n<=seatTicks&&p[i][12]===1&&g?.[i]?.[0]===0)
}
