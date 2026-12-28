import {create,move,clamp,dist} from './sim.mjs'
import {encode,decode} from './wire.mjs'
const now=()=>performance.now()
const uid=()=>Array.from(crypto.getRandomValues(new Uint8Array(12)),n=>n.toString(16).padStart(2,'0')).join('')
const legal=id=>typeof id==='string'&&/^[a-f0-9]{24}$/.test(id)
export const code=()=>uid().slice(0,6).toUpperCase()
function identity(room,host){
 const key='beacon.slot.'+room
 try{
  if(!host){
   const id=sessionStorage.getItem(key)
   if(legal(id))return id
   const fresh=uid();sessionStorage.setItem(key,fresh);return fresh
  }
 }catch{}
 return uid()
}
function smooth(a,b,f){
 a.x+=(b.x-a.x)*f;a.z+=(b.z-a.z)*f
 if('aim' in a)a.aim+=Math.atan2(Math.sin(b.aim-a.aim),Math.cos(b.aim-a.aim))*f
}
export class Link{
 constructor(room,host,ui){
  this.room=room;this.host=host;this.ui=ui;this.id=identity(room,host)
  this.team=host?[this.id]:[];this.live=new Set();this.ready=new Set();this.out=new Set()
  this.last=now();this.round=this.serial=0;this.heard=new Map()
  const ws=this.ws=new MultiplayerWSClient({room:'LB-'+room,userId:this.id,gameType:'beacon',workerBase:'wss://relay-do-poc.zuhejbeg.workers.dev'})
  ws.onPreStartFail=()=>{
   if(this.closed||this.retry)return
   this.connected=false;this.paint()
   this.retry=setTimeout(()=>{this.retry=null;if(!this.closed)ws.connect()},850)
  }
  ws.onNotice=()=>this.fail('방에 입장할 수 없어요')
  ws.onRoomClosed=()=>this.fail('방장이 방을 닫았어요')
  ws.onRoster=d=>{
   if(this.closed)return
   if(!this.owner){
    if(!legal(d.hostUser)||host!==(d.hostUser===this.id))return this.fail(host?'방을 다시 만들어 주세요':'방 코드를 확인하세요')
    this.owner=d.hostUser
   }
   this.connected=true
   this.live=new Set(d.players.map(p=>p.user))
   if(host&&!this.state){
    this.team=this.team.filter(id=>this.live.has(id))
    for(const id of this.ready)if(!this.live.has(id))this.ready.delete(id)
   }
   this.pulse();this.paint()
  }
  ws.onRt=(from,d)=>{
   if(this.closed||!this.connected||!d||d.v!==1||!legal(from)||from===this.id)return
   if(host&&this.live.has(from))this.guest(from,d)
   else if(!host&&from===this.owner)this.update(d)
  }
  this.timer=setInterval(()=>this.pulse(),350)
 }
 send(d){
  const s=this.ws._ws
  if(!this.closed&&this.connected&&s?.readyState===1&&s.bufferedAmount<24576)this.ws.sendRt({v:1,...d})
 }
 get me(){return this.team.indexOf(this.id)}
 get bad(){return !this.connected||(!this.host&&now()-this.last>2600)}
 get canStart(){
  const peers=this.team.slice(1).filter(id=>this.live.has(id)&&!this.out.has(id))
  return this.host&&!this.bad&&(!this.state||this.state.over)&&peers.length&&peers.every(id=>this.ready.has(id))
 }
 paint(){if(!this.closed)this.ui.paint(this)}
 fail(msg){if(!this.closed){this.close();this.ui.fail(msg)}}
 close(){
  this.send(this.host?{bye:1}:{quit:1});this.closed=true
  clearInterval(this.timer);clearTimeout(this.retry);this.ws.leaveRoom()
 }
 pulse(){
  if(this.closed)return
  if(this.bad&&now()-this.last>19000)return this.fail('연결이 끊겼어요 · 다시 입장하세요')
  if(this.ws._ws?.readyState===2&&!this.retry){
   this.ws._ws.onclose=this.ws._ws.onmessage=null;this.ws.onPreStartFail()
  }
  if(this.connected){
   if(this.host){
    this.last=now()
    if(this.state&&!this.state.over)for(let i=1;i<this.team.length;i++){
     const id=this.team[i],gone=now()-(this.heard.get(id)||0)
     if(gone>530)this.inputs[i]={}
     if(gone>4600||this.out.has(id))this.state.players[i].off=1
    }
    this.roster()
   }else this.send({h:1,r:this.round,y:this.wants?1:0})
  }
  this.paint()
 }
 roster(){
  this.send({r:this.round,t:this.team,y:[...this.ready],o:[...this.out],e:this.state?.over?encode(this.state):undefined})
 }
 guest(id,d){
  const i=this.team.indexOf(id)
  if(d.quit){
   this.ready.delete(id)
   if(i>0){
    if(this.state){this.out.add(id);this.state.players[i].off=1}
    else this.team.splice(i,1)
   }
   this.roster();this.paint();return
  }
  if(i<0){
   if(!d.h)return
   if(this.state||this.team.length>=4)return this.send({full:id})
   this.team.push(id);this.roster()
  }
  if(d.r!==this.round)return
  if(d.h){
   if(!this.state||this.state.over){
    if(d.y===1)this.ready.add(id);else this.ready.delete(id)
    this.paint()
   }
   return
  }
  if(!this.state||this.state.over||i<1||this.out.has(id))return
  const u=d.u
  if(!Array.isArray(u)||u.length!==6||!u.every(Number.isSafeInteger)||u[0]<=this.seen[i])return
  this.heard.set(id,now());this.state.players[i].off=0
  this.seen[i]=u[0]
  const prior=this.inputs[i]
  this.inputs[i]={x:clamp(u[1],-100,100)/100,z:clamp(u[2],-100,100)/100,
   dash:prior.dash||u[3]>this.dashes[i],ult:prior.ult||u[4]>this.bursts[i],pick:u[5]}
  this.dashes[i]=Math.max(this.dashes[i],u[3]);this.bursts[i]=Math.max(this.bursts[i],u[4])
 }
 begin(round,s){
  this.round=round;this.state=s;this.ready.clear();this.out.clear();this.wants=false
  this.pending=[];this.nextSend=0;this.serial=0;this.remote=null
  this.inputSeq=Date.now()*100;this.dashSeq=this.ultSeq=0
  this.inputs=this.team.map(()=>({}));this.seen=this.team.map(()=>0)
  this.dashes=this.seen.slice();this.bursts=this.seen.slice()
  for(const id of this.team)this.heard.set(id,now())
  this.ui.begin(this)
 }
 action(){
  if(!this.host){this.wants=!this.wants;this.pulse();return}
  if(!this.canStart)return
  this.team=this.team.filter(id=>this.live.has(id)&&!this.out.has(id))
  this.begin(this.round+1,create(this.team.length,crypto.getRandomValues(new Uint32Array(1))[0]))
  this.roster();this.snapshot()
 }
 snapshot(events=[]){
  this.pending.push(...events)
  if(this.nextSend>now()&&!this.state.over)return
  this.send({r:this.round,s:++this.serial,b:encode(this.state,this.pending)})
  this.pending.length=0;this.nextSend=now()+86
 }
 update(d){
  if(d.bye)return this.fail('방장이 방을 닫았어요')
  if(d.full===this.id)return this.fail('출발했거나 가득 찬 방이에요')
  if(!Number.isSafeInteger(d.r)||d.r<this.round)return
  if(d.t){
   if(!Array.isArray(d.t)||d.t.length>4||d.t[0]!==this.owner||!d.t.every(legal)||
      !d.t.includes(this.id)||!Array.isArray(d.y)||!Array.isArray(d.o))return
   this.team=d.t
   if(d.r>this.round)this.begin(d.r,create(d.t.length))
   this.ready=new Set(d.y);this.out=new Set(d.o)
   if(d.e&&!this.state?.over){
    try{this.state=decode(d.e,this.team.length)}catch{return}
   }
   this.last=now();this.paint();return
  }
  if(!this.state||d.r!==this.round||!Number.isSafeInteger(d.s)||d.s<=this.serial||this.state.over)return
  let s
  try{s=decode(d.b,this.team.length)}catch{return}
  const prev=this.state
  this.last=now();this.serial=d.s
  // Preserve the display position across snapshots. Authoritative health,
  // objective state, cooldowns and hit events apply immediately.
  this.remote=structuredClone(s)
  if(!s.over&&s.time>0&&prev.time>=0&&prev.stage===s.stage){
   const copy=(p,q)=>{if(q&&dist(p,q)<5){p.x=q.x;p.z=q.z}}
   s.players.forEach((p,i)=>copy(p,prev.players[i]))
   for(const e of s.enemies)copy(e,prev.enemies.find(q=>e.id===q.id))
   copy(s.drone,prev.drone)
   if(s.boss&&prev.boss){
    copy(s.boss,prev.boss)
    s.boss.pieces.forEach((p,i)=>copy(p,prev.boss.pieces[i]))
   }
  }
  this.state=s
  this.ui.events(s.events)
  if(s.over)this.paint()
 }
 control(input,dt){
  const s=this.state,r=this.remote,i=this.me
  if(input.dash)this.dashSeq=this.inputSeq+1
  if(input.ult)this.ultSeq=this.inputSeq+1
  if(input.dash||input.ult||input.pick||now()>=this.nextSend){
   this.send({r:this.round,u:[++this.inputSeq,Math.round(input.x*100),Math.round(input.z*100),this.dashSeq,this.ultSeq,input.pick||0]})
   this.nextSend=now()+49
  }
  if(!r||s.over||s.time<0||s.draft||this.bad)return
  const f=1-Math.exp(-dt*15)
  s.players.forEach((p,j)=>{
   const q=r.players[j]
   if(i===j){
    move(p,input,Math.min(dt,.085),i===s.carry)
    // Predict locally, blending back to the owner's position on release.
    const d=dist(p,q)
    smooth(p,q,1-Math.exp(-dt*(d>2.1?12:p.walk?3.7:17)))
   }else smooth(p,q,f)
  })
  for(let j=0;j<s.enemies.length;j++)smooth(s.enemies[j],r.enemies[j],f)
  smooth(s.drone,r.drone,f)
  if(s.boss){
   smooth(s.boss,r.boss,f)
   s.boss.pieces.forEach((p,j)=>smooth(p,r.boss.pieces[j],f))
  }
 }
}
