import {validName} from '../lib/party/random.mjs'
export class Room{
 constructor(){
  this.phase='lobby'
  this.people=[]
  this.rev=this.id=this.done=this.goal=0
  this.queue=[]
  this.topic=''
 }
 touch(key,t){
  const p=this.people.find(p=>p.key===key)
  if(p)p.last=t
 }
 remaining(t){return this.phase==='count'?Math.max(0,Math.ceil((this.begin-t)/1000)):this.phase==='play'?Math.max(0,Math.ceil((this.until-t)/1000)):0}
 stamp(t){return [this.rev,this.remaining(t),...this.people.map(p=>t-p.last<9000)].join(':')}
 tick(t){
  if(this.phase==='count'&&t>=this.begin){
   this.phase='loading'
   this.waitUntil=t+45000
   this.rev++
  }
  if(this.phase==='play'&&t>=this.until)this.finish('')
  if(this.phase==='loading'&&t>=this.waitUntil)this.cancel()
 }
 cancel(){
  this.phase='skip'
  this.current=null
  this.rev++
 }
 finish(winner){
  this.winner=winner
  this.done++
  this.phase='result'
  this.rev++
 }
 command(c,key,t){
  this.tick(t)
  if(!c||typeof c!=='object')return '잘못된 요청'
  if(key!==null){
   const me=this.people.find(p=>p.key===key)
   if(c.op==='join'&&this.phase==='lobby'){
    if(me)return
    if(!validName(c.name))return '이름은 1~8자로 적어 줘.'
    if(this.people.length>=8)return '8명이 모두 찼어.'
    if(this.people.some(p=>p.name===c.name.trim()))return '이미 사용 중인 이름이야.'
    this.people.push({name:c.name.trim(),key,last:t,score:0,pick:null})
    this.rev++
    return
   }
   // A handset may request one advance after settlement, never supply a
   // deck, impersonate the display, or discard an unanswered question.
   if(c.op==='next'&&me?.remote&&c.id===this.id&&['skip','result'].includes(this.phase)){
    return this.command({op:'next'},null,t)
   }
   if(c.op!=='guess'||!me||this.phase!=='play'||c.id!==this.id)return '지금은 답을 받을 수 없어.'
   if(me.pick!==null||!Number.isInteger(c.pick)||c.pick<0||c.pick>=4)return '한 곡에 한 번만 선택할 수 있어.'
   me.pick=c.pick
   this.rev++
   if(me.pick===this.current.answer){
    me.score++
    this.finish(me.name)
   }else if(this.people.every(p=>p.pick!==null))this.finish('')
   return
  }
  if(c.op==='assign'&&this.phase==='lobby'){
   const target=this.people.find(p=>p.name===c.name)
   if(c.name!==null&&(!target||t-target.last>=9000))return '연결된 참가자를 선택해 줘.'
   for(const p of this.people)p.remote=p===target
   this.rev++
   return
  }
  if(c.op==='reset'){
   const people=this.people.filter(p=>t-p.last<9000)
   const {id,rev}=this
   Object.assign(this,new Room(),{people,id,rev:rev+1,current:null,winner:''})
   for(const p of people){p.score=0;p.pick=null}
   return
  }
  if(c.op==='start'&&this.phase==='lobby'){
   if(!c.queue?.length||!this.people.some(p=>t-p.last<9000))return '폰으로 먼저 참가해 줘.'
   this.people=this.people.filter(p=>t-p.last<9000)
   this.queue=c.queue
   this.goal=Math.min(10,this.queue.length)
   this.topic=c.topic
   this.halftime=c.halftime===true
  }else if(c.op==='next'&&['result','skip'].includes(this.phase)){
   if(!this.queue.length||this.done>=this.goal)return '게임 종료'
   if(this.halftime&&this.done===5&&this.phase==='result'){
    this.halftime=false
    this.phase='break'
    this.rev++
    return
   }
  }else if(c.op==='resume'&&this.phase==='break'&&c.id===this.id){
   // Only the DJ screen can proceed after the intermission.
  }else if(c.id===this.id&&c.op==='playing'&&this.phase==='loading'){
   this.phase='play'
   this.until=t+30000
   this.rev++
   return
  }else if(c.id===this.id&&c.op==='ended'&&this.phase==='play'){
   this.finish('')
   return
  }else if(c.id===this.id&&c.op==='skip'&&['loading','play'].includes(this.phase)){
   this.cancel()
   return
  }else return
  this.current=this.queue.shift()
  this.id++
  this.winner=''
  for(const p of this.people)p.pick=null
  this.waitUntil=t+45000
  // Give a participating DJ time to look at their phone before the title appears.
  const countdown=c.op==='start'&&(c.countdown===true||this.people.some(p=>p.remote))
  this.phase=countdown?'count':'loading'
  this.begin=t+(countdown?3000:0)
  this.rev++
 }
 view(key,t){
  const me=this.people.find(p=>p.key===key)
  const result=this.phase==='result',active=this.phase==='play'
  const host=key===null
  return {phase:this.phase,topic:this.topic,id:this.id,rev:this.rev,
   done:this.done,goal:this.goal,over:(result||this.phase==='skip')&&(this.done>=this.goal||!this.queue.length),
   people:this.people.map(p=>({name:p.name,online:t-p.last<9000,score:p.score,remote:!!p.remote})),
   me:me?.name,remote:!!me?.remote,pick:me?.pick,seconds:this.remaining(t),
   ...(host&&(active||this.phase==='loading')?{vid:this.current.vid}:{}),
   ...(result||active?{choices:this.current.choices}:{}),
   ...(result?{winner:this.winner,answer:this.current.answer,artist:this.current.artist}:{})}
 }
}
