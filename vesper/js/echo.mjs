// Guest-only presentation. Rewind to the newest authoritative acknowledgement,
// then replay just our own missing footwork, at most 300 ms. No clock sync:
// n identifies a local send time and the host supplies its first consumed tick.
import {previewStep,dt,combo,timing} from './battle.mjs'
const ms=dt*1000
export class Echo{
 constructor(){
  this.lead=0
  this.inputs=[]
  this.sounds=new Map()
 }
 confirmed(event,now){
  if(event.key!=='motion'||!(this.sounds.get(event.action)>now))return false
  this.sounds.delete(event.action)
  return true
 }
 draw(b,id,keys,n,now,arrival,play){
  const i=b.players.findIndex(p=>p.id===id),a=b.players[i],sync=b.sync?.[i]
  this.lead=0
  const history=this.inputs
  if(!sync||!a.hp||a.away||b.run?.altar||now-arrival>300){
   history.length=0;this.last=null
   return a
  }
  history.push({now,keys,n})
  while(history.length>1&&history[0].now<now-550)history.shift()
  const [ack,tick,travel,link,chain,buffer]=sync
  const marker=history.find(h=>h.n===ack)
  // A long interval between key sends can span an unconfirmed edge.
  // Don't skip it just because the old held input kept advancing on the host.
  const pending=history.find(h=>h.n>ack)
  const origin=marker?Math.min(marker.now+(b.tick-tick)*ms,(pending?.now??Infinity)-ms):history[0].now-ms
  // Old ack after suspension: wait for the next input echo, not a second roll.
  if(ack&&!marker&&history.some(h=>h.n&&h.n<=ack)){
   this.last=null;return a
  }
  const p={...a,travel:travel/1000,link,chain,buffer,iframes:0,victims:[]}
  const steps=Math.min(18,Math.max(0,Math.round((now-origin)/ms)))
  // Age of the newest authority frame plus an input trip. The acknowledged
  // tick is itself playable. Do not move a damage frame or predict a hit.
  this.lead=marker?Math.max(0,steps-1):0
  let at=0,prevX=p.x,prevZ=p.z
  const last=this.last,elapsed=last?Math.max(0,now-last.time):ms
  const fresh=elapsed/ms
  for(let j=1;j<=steps;j++){
   const end=now-(steps-j)*ms+ms*.48
   let rush=false,dodge=false,toll=false,tap=false
   while(at<history.length&&history[at].now<=end){
    const h=history[at++]
    if(h.now<=origin||h.now<now-300)continue
    rush||=h.keys.rush;dodge||=h.keys.dodge;toll||=h.keys.toll;tap||=h.keys.attack
   }
   const k=history[Math.max(0,at-1)].keys
   previewStep(b,p,{x:k.x,z:k.z,attack:k.attack||tap,dodge,rush,toll})
   const weight=Math.max(0,Math.min(1,steps-fresh-j+1))
   prevX+=(p.x-prevX)*weight;prevZ+=(p.z-prevZ)*weight
  }
  // Under long RTT the replay may already be winding up the next swing
  // before this one's sparks even reach us. Keep the confirmed follow-
  // through visible through 64%; never defer a roll, plunge or bell.
  const lead=Math.min(3,Math.max(0,Math.round((now-arrival)/ms)))
  if(combo.includes(a.action)&&p.action!==a.action&&
     (combo.includes(p.action)||p.action==='idle'||p.action==='run')&&
     a.age+lead<timing(a)[a.action]*.64){
   p.action=a.action;p.heading=a.heading;p.age=timing(a)[a.action]-1
  }
  // Only pose fields leave the replay. Even the HUD uses confirmed values.
  const pose={...a,x:p.x,z:p.z,heading:p.heading,age:p.age,action:p.action,step:p.step}
  // Show the draw immediately, but keep contact near the confirmed strike.
  // Otherwise a 160 ms round trip puts sparks on the recovery, after the
  // edge has crossed the target. Compress recovery instead of skipping wind-up.
  if(combo.includes(p.action)||p.action==='toll'){
   const duration=timing(p)[p.action],wind=Math.floor(duration*.21)
   const reported=a.action===p.action?a.age+lead:0
   const contact=p.action==='toll'?31:duration*.46
   const catchUp=Math.max(0,reported-contact)
   pose.age=Math.min(p.age,Math.max(wind,Math.round(reported+1+catchUp)))
  }
  if(last&&elapsed<120){
   const dx=last.x-prevX,dz=last.z-prevZ,d=Math.hypot(dx,dz)
   if(d<2.9&&d>.001){
    const ease=Math.exp(-elapsed/(d>.85?39:66))
    pose.x=Math.max(-b.bound,Math.min(b.bound,p.x+dx*ease))
    pose.z=Math.max(-b.bound,Math.min(b.bound,p.z+dz*ease))
   }
   // Never backtrack along a single blade ribbon when packet timing jitters.
   if(last.action===p.action&&p.action!=='run'&&p.action!=='idle'&&last.age-pose.age<8)
    pose.age=Math.max(last.age,pose.age)
  }
  if(p.action!==a.action&&p.action!==last?.action&&!['idle','run'].includes(p.action)&&!(this.sounds.get(p.action)>now)){
   this.sounds.set(p.action,now+480)
   play({key:'motion',action:p.action,x:p.x,z:p.z,id,maul:p.maul})
  }
  this.last={...pose,time:now}
  return pose
 }
}
