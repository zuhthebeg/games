import {Lifeline,validPause,validSeats} from './lifeline.mjs'
import {aidMask,validAid} from './aid.mjs'
import {validScar} from './reverb.mjs'
import {validUnison} from './unison.mjs'
import {validSluice} from './sluice.mjs'
// Vesper uses the common DO's volatile rt channel only. No plugin state or
// nominal sender in payload. The host simulates; other peers supply controls.
import {isIdol,moves} from './martyr.mjs'
import {validMoon} from './bloodmoon.mjs'
import {canChoose,validBuild} from './corona.mjs'
import {rooms} from './pilgrimage.mjs'
const quant=n=>Math.round(n*1000)
const acts=['idle','run','slash','backhand','cleave','roll','toll','rush'], phases=['track','wind','rest']
const clean=n=>Number.isFinite(n)?Math.max(-1,Math.min(n,1)):0
export function pack(b,events,round){
 return {v:1,...(b.pause?{pause:b.pause}:{}),...(b.moon?{moon:1}:{}),r:round,t:b.tick,b:b.bound,
  ...(b.run?{run:{...b.run},g:b.players.map(p=>[p.pick||0,...(p.relics||[])])}:{}),
  ...(b.players.some(p=>p.reserve)?{seats:b.players.map(p=>p.reserve||0)}:{}),
  ...(b.players.some(p=>p.grace||p.revive)?{aid:b.players.map(p=>p.grace||-aidMask(b,p))}:{}),
  ...(b.players.some(p=>p.ward)?{ward:b.players.map(p=>p.ward||0)}:{}),
  p:b.players.map(a=>[a.id,quant(a.x),quant(a.z),quant(a.heading),a.hp,a.maxHP,acts.indexOf(a.action),a.age,quant(a.step),a.charge,a.recover,a.revive||0,+!!a.away,a.cool,+!!a.maul]),
  f:b.foes.map(a=>[a.id,quant(a.x),quant(a.z),quant(a.heading),a.hp,phases.indexOf(a.phase),a.wait,a.stun,a.struck??-1,a.kind,...(isIdol(a)?[quant(a.tx),quant(a.tz),a.maxHP,a.pattern,a.open||0]:a.kind==='cantor'?[quant(a.tx||0),quant(a.tz||0),quant(a.lift||0)]:a.lift?[quant(a.lift)]:[])]),
  e:events.map(a=>({...a,x:quant(a.x)/1000,z:quant(a.z)/1000,a:a.a==null?undefined:quant(a.a)/1000,heading:a.heading==null?undefined:quant(a.heading)/1000}))}
}
export function unpack(d){
 if(!Number.isSafeInteger(d.t)||!Number.isSafeInteger(d.r)||d.p.length>4||d.f.length>150||!Array.isArray(d.e))throw Error('snapshot')
 if(d.t<0||d.r<1||!Number.isFinite(d.b)||d.b<1||d.e.length>512)throw Error('bounds')
 if(d.ward!==undefined&&(!Array.isArray(d.ward)||d.ward.length!==d.p.length||
  d.ward.some((v,i)=>!Number.isInteger(v)||v<0||v>18||v&&!d.p[i][4])))throw Error('ward')
 for(const a of d.p){
  if(typeof a[0]!=='string'||a.length!==15||![0,1].includes(a[14])||!a.slice(1).every(Number.isFinite)||!acts[a[6]]||a[5]<=0)throw Error('player')
 }
 if(!validSeats(d))throw Error('seats')
 if(!validPause(d))throw Error('pause')
 if(!validAid(d))throw Error('aid')
 for(const a of d.f){
  if(!Array.isArray(a)||!a.slice(10).every(Number.isFinite)||!a.slice(0,9).every(Number.isFinite)||!phases[a[5]]||typeof a[9]!=='string'||!a[9])throw Error('enemy')
  if(isIdol({kind:a[9]})){
   const [,x,z,,hp,phase,wait,,,,tx,tz,maxHP,pattern,open]=a
   const angel=a[9]==='azrael'
   if(angel?(pattern&&pattern<6||d.run?.stage!==4):pattern>5)throw Error('enemy rite')
   if(a.length!==15||maxHP<1||hp>maxHP||hp<1||!(angel?[0,1,2]:[0,1]).includes(open)||
      !Number.isInteger(pattern)||pattern<0||pattern>=moves.length||
      !Number.isInteger(wait)||wait<1||wait>116||phase===0||
      phase===1&&(!pattern||wait>moves[pattern].wind)||
      [x,z,tx,tz].some(n=>Math.abs(n)>d.b*1000))throw Error('enemy rite')
  }else if(a[9]==='cantor'?a.length!==13:![10,11].includes(a.length))throw Error('enemy')
 }
 for(const e of d.e){
  if(e.evade!==undefined&&(e.evade!==true||e.key!=='perfect'||!d.p.some(p=>p[0]===e.id)||
    !Number.isFinite(e.a)||![e.x,e.z].every(x=>Number.isFinite(x)&&Math.abs(x)<=12)))throw Error('evade')
  if(e.key==='mercy'&&(!d.p.some(p=>p[0]===e.id)||!Number.isInteger(e.heal)||e.heal<1||e.heal>14))throw Error('heal')
  if(['thorn','returning','chalice'].includes(e.key)&&(!d.p.some(p=>p[0]===e.id)||
    ![e.x,e.z].every(n=>Number.isFinite(n)&&Math.abs(n)<=12)||
    e.key!=='chalice'&&![e.sx,e.sz].every(n=>Number.isFinite(n)&&Math.abs(n)<=20)))throw Error('crown')
  if(e.edge!==undefined&&(!['cut','guard'].includes(e.key)||!['slash','backhand','cleave'].includes(e.action)||
    !Number.isInteger(e.edge)||e.edge<1||e.edge>32||!Number.isFinite(e.a)||!d.p.some(p=>p[0]===e.by)))throw Error('edge')
  if(e.hilt!==undefined&&(e.hilt!==true||!e.edge||!d.p.some(p=>p[0]===e.by&&!p[14])))throw Error('hilt')
  if(e.loft!==undefined&&(!Number.isFinite(e.loft)||e.loft<0||e.loft>2))throw Error('loft')
  if(e.open!==undefined&&![0,1,2].includes(e.open))throw Error('wings')
  if(['arc','mirror','aegis'].includes(e.key)&&![e.sx,e.sz].every(x=>Number.isFinite(x)&&Math.abs(x)<=12))throw Error('beam')
  if(typeof e.key!=='string'||!Number.isFinite(e.x)||!Number.isFinite(e.z)||e.kill&&(!Number.isFinite(e.a)||!Number.isFinite(e.heading)))throw Error('event')
 }
 if(d.sync&&(!Array.isArray(d.sync)||d.sync.length!==d.p.length||d.sync.some(a=>
   !Array.isArray(a)||a.length!==6||!a.every(Number.isSafeInteger)||a.some(n=>n<0)||
   a[1]>d.t||a[2]>5200||a[3]>42||a[4]>2||a[5]>8)))throw Error('sync')
 if(!validMoon(d))throw Error('moon')
 if(d.run){
  if(!validScar(d))throw Error('scar')
  if(!validUnison(d))throw Error('unison')
  if(!validSluice(d.run,d.t))throw Error('sluice')
  const {stage,since,glass,altar,deadline,passage,lights,site,pulse}=d.run
  const {wings,chime,answer}=d.run
  if(stage===3&&site&&chime===undefined||
     chime!==undefined&&(stage!==3||!site||!Number.isSafeInteger(chime)||chime<since||chime>d.t)||
     answer!==undefined&&(chime===undefined||!Number.isSafeInteger(answer)||answer<chime||answer>d.t))throw Error('grave')
  if(wings!==undefined&&(stage!==4||!Number.isSafeInteger(wings)||wings<since||wings>d.t))throw Error('wings')
  // A campaign cannot end on an empty corridor or foundry frame.
  // Never show a phantom victory before the first populated scene arrives.
  if((stage===0||stage===1)&&!altar&&!d.f.length&&d.p.some(p=>p[4]&&!p[12]))throw Error('incomplete room')
  if(stage===4&&(d.f.length>1||d.f.length&&d.f[0][9]!=='azrael'))throw Error('bell')
  if(stage===2&&!d.f.length&&(!Number.isSafeInteger(passage)||passage<since||passage>d.t))throw Error('passage')
  // Last lantern can take the final survivor with it. Keep the site unlit
  // and deliver that terminal frame even though no enemies remain.
  const mutual=site&&!d.f.length&&!d.p.some(a=>a[4]&&!a[12])
  if(stage===3&&(![lights,site,pulse].every(Number.isSafeInteger)||lights<0||lights>7||site<0||site>3||pulse<0||pulse>2||
    !!pulse!==!!site||(!mutual&&!!site!==!!d.f.length)||(site&&(lights&(1<<(site-1))))))throw Error('grave')
  if(![stage,since,glass,altar,deadline].every(x=>Number.isSafeInteger(x)&&x>=0)||stage>=rooms.length||since>d.t||altar>d.t||altar&&stage>=2||
   !Array.isArray(d.g)||d.g.length!==d.p.length||d.g.some(a=>!Array.isArray(a)||a.length!==Math.min(stage,2)+1||
    !validBuild(a.slice(1))||a[0]!==0&&(!altar||!canChoose(d.run,a.slice(1),a[0]))))throw Error('relic')
 }
 const base=([id,x,z,h,hp])=>({id,x:x/1000,z:z/1000,heading:h/1000,hp})
 return {pause:d.pause,sync:d.sync,moon:d.moon===1,tick:d.t,bound:d.b,events:d.e,run:d.run,
  players:d.p.map((a,i)=>({...base(a),reserve:d.seats?.[i]||0,aid:Math.max(0,-(d.aid?.[i]||0)),grace:Math.max(0,d.aid?.[i]||0),ward:d.ward?.[i]||0,...(d.run?{pick:d.g[i][0],relics:d.g[i].slice(1)}:{}),maxHP:a[5],action:acts[a[6]]||'idle',age:a[7],step:a[8]/1000,charge:a[9],recover:a[10],revive:a[11],away:!!a[12],cool:a[13],maul:!!a[14]})),
  foes:d.f.map(a=>({...base(a),phase:phases[a[5]],wait:a[6],stun:a[7],struck:a[8],kind:a[9],...(a.length===15?{maxHP:a[12],pattern:a[13],open:a[14]}:{}),lift:a.length>10&&a.length<15?a.at(-1)/1000:0,tx:a[10]/1000||0,tz:a[11]/1000||0}))}
}
export class Controls{
 constructor(){this.keys=new Map()}
 set(id,d,now){
  const prev=this.keys.get(id)
  if(!Number.isSafeInteger(d.n)||d.n<=(prev?.n??-1))return
  // A paused tab must not replay an expired tap with the next heartbeat.
  const old=prev&&now-prev.now<=300?prev:null
  this.keys.set(id,{n:d.n,now,ack:prev?.ack,pick:d.pick,stage:d.stage,x:clean(d.x),z:clean(d.z),attack:!!d.attack,tap:!!d.attack||!!old?.tap,rush:!!d.rush||!!old?.rush,toll:!!d.toll||!!old?.toll,dodge:!!d.dodge||!!old?.dodge})
  return true
 }
 take(id,now,tick){
  const k=this.keys.get(id)
  if(!k||now-k.now>300)return {}
  if(k.ack?.n!==k.n)k.ack={n:k.n,tick}
  let i={...(k.pick?{pick:k.pick,stage:k.stage}:{}),x:k.x,z:k.z,attack:k.attack||k.tap,dodge:k.dodge,...(k.rush?{rush:true}:{}),...(k.toll?{toll:true}:{})}
  k.tap=k.dodge=k.rush=k.toll=false;return i
 }
}
// Render between two accepted frames. Never mutate the authoritative samples.
export function blend(prev,next,k){
 if(!prev||prev.run?.stage!==next.run?.stage||k>=1)return next
 const mix=(old,a)=>{
  if(!old||old.id!==a.id)return a
  let p={...a,x:old.x+(a.x-old.x)*k,z:old.z+(a.z-old.z)*k}
  // Smooth the wing stroke without delaying damage, the locked decal or
  // the instant the bell lands. Never drift toward a finished cast.
  if(a.kind==='azrael'){
   if(a.phase!==old.phase||a.pattern!==old.pattern)return a
   if(old.wait>=a.wait)p.stroke=old.wait+(a.wait-old.wait)*k
  }
  if(a.kind&&(a.lift||old.lift))p.lift=(old.lift||0)*(1-k)+(a.lift||0)*k
  if(old.action==='run'&&a.action==='run')p.step=(old.step+((1+a.step-old.step)%1)*k)%1
  if(old.action&&old.action===a.action&&a.age>=old.age)p.age=Math.round(old.age+(a.age-old.age)*k)
  return p
 }
 let foes=new Map(prev.foes.map(a=>[a.id,a]))
 return {...next,players:next.players.map((a,i)=>mix(prev.players[i],a)),foes:next.foes.map(a=>mix(foes.get(a.id),a))}
}
const $=s=>document.querySelector(s)
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const random=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(x=>alphabet[x%32]).join('')
export class Party{
 constructor(host,code,onFrame,onBegin,maul=false,moon=false,company=()=>{}){
  this.company=company
  this.moon=host&&moon
  this.mauls=new Set()
  this.host=host;this.code=code;this.round=0;this.onFrame=onFrame;this.onBegin=onBegin
  this.ctrl=new Controls();this.live=new Set();this.team=[];this.ready=new Set()
  this.uid='v-'+random(12)
  try{
   this.uid=sessionStorage.getItem('vs:'+code)||this.uid
   sessionStorage.setItem('vs:'+code,this.uid)
  }catch{}
  if(maul)this.mauls.add(this.uid)
  this.last=performance.now();this.sent=-100;this.n=0;this.queue=[]
  this.ws=new MultiplayerWSClient({room:'VS-'+code,gameType:'vesper',userId:this.uid,workerBase:'wss://relay-do-poc.zuhejbeg.workers.dev'})
  const ws=this.ws
  // After a host outage the old roster may be wrong. Do not let any
  // attacks land until we know who is still in this room.
  ws.onOpen=()=>{if(this.closed)return;this.connected=!host;this.last=performance.now()}
  ws.onPreStartFail=()=>{
   if(this.closed)return
   this.connected=false;this.company();$('#launch').disabled=true;this.status('연결이 끊겼어 · 다시 연결 중')
   clearTimeout(this.retry);this.retry=setTimeout(()=>{this.retry=null;ws.connect()},900)
  }
  ws.onRoomClosed=()=>this.fail('방이 닫혔어')
  ws.onNotice=()=>this.fail('연결할 수 없는 방이야')
  ws.onRoster=d=>{
   if(this.closed)return
   if(!this.owner){
    if(host!==(d.hostUser===this.uid))return this.fail(host?'이미 사용 중인 코드야':'열려 있는 방이 아니야')
    this.owner=d.hostUser
   }
   this.connected=true
   this.live=new Set(d.players.map(p=>p.user))
   for(let id of this.ready)if(!this.live.has(id)){this.ready.delete(id);this.ctrl.keys.delete(id);if(!this.round)this.mauls.delete(id)}
   if(!host)this.send({hello:1,maul:+maul})
   this.refresh()
  }
  ws.onRt=(from,d)=>{
   if(d?.v!==1||this.closed)return
   if(host){
    if(!this.live.has(from)||from===this.uid)return
    if(d.hello){
     if((this.round&&!this.team.includes(from))||(!this.round&&!this.ready.has(from)&&this.ready.size>=3)){
      this.send({full:from});return
     }
     if(!this.round){
      if(d.maul===1)this.mauls.add(from)
      else this.mauls.delete(from)
     }
     this.line?.quit.delete(from);this.ready.add(from);this.refresh()
    }
    if(d.r===this.round&&this.team.includes(from)){
     if(d.quit)this.line.quit.add(from)
     const now=performance.now()
     if(this.ctrl.set(from,d,now)&&Number.isSafeInteger(d.seen))this.line.reply(from,d.seen,now)
    }
   }else if(from===this.owner){
    if(d.bye)return this.fail('방장이 전투를 종료했어')
    if(d.full===this.uid)return this.fail('이미 출정했거나 자리가 없어')
    if(d.wait){
     if(this.round||!Number.isInteger(d.wait)||d.wait<1||d.wait>4)return
     this.last=performance.now();this.moon=d.moon===1
     const team=d.team
     if(Array.isArray(team)&&team.length===d.wait&&team[0]===this.owner&&new Set(team).size===team.length&&
        team.includes(this.uid)&&Number.isInteger(d.arms)&&d.arms>=0&&d.arms<16){
      company(team.map((_,i)=>d.arms>>i&1),team.indexOf(this.uid))
     }
     this.status((this.moon?'혈월 · ':'')+d.wait+' / 4 · 방장이 출정을 결정해')
     return
    }
    if(d.r<this.round||d.r===this.round&&d.t<this.tick)return
    let b
    try{b=unpack(d)}catch{return}
    if(!b.players.some(a=>a.id===this.uid))return
    this.last=performance.now();this.status('')
    if(d.r===this.round&&d.t===this.tick){
     if(this.pause===b.pause)return
     b.events=[]
    }
    this.pause=b.pause
    const fresh=this.round!==d.r
    this.round=d.r;this.tick=d.t;this.onFrame(b,fresh)
   }
  }
  this.timer=setInterval(()=>{
   // A suspended tab or a peer that never echoes a close frame can keep
   // a WebSocket CLOSING for 30s. Detach its late callbacks before retrying.
   const socket=ws._ws
   if(socket.readyState===2&&!this.retry){
    socket.onclose=socket.onmessage=null
    ws.onPreStartFail()
   }
   if(host&&!this.round)this.refresh()
   if(!host&&performance.now()-this.last>15000&&!this.live.has(this.owner))return this.fail('방장과의 연결이 끊겼어')
   if(!host&&performance.now()-this.last>2600){
    this.status('방장 응답 대기 중')
    this.send({hello:1,maul:+maul})
   }
  },1000)
 }
 get online(){return !this.closed&&this.connected&&this.ws._ws?.readyState===1}
 status(s){$('#notice').textContent=s;$('#waiting').textContent=s}
 fail(s){if(this.closed)return;this.close();this.status(s);$('#launch').disabled=true}
 send(d){
  const socket=this.ws._ws
  if(!this.connected||this.closed||socket?.readyState!==1||socket.bufferedAmount>=32768)return false
  this.ws.sendRt({v:1,...d});return true
 }
 refresh(){
  if(this.closed||!this.host||!this.owner||!this.connected)return
  if(this.round){this.status('');return}
  const team=[this.uid,...this.ready],n=team.length
  const weapons=team.map(id=>+this.mauls.has(id))
  this.company(weapons,0)
  this.send({wait:n,moon:+this.moon,team,arms:weapons.reduce((m,v,i)=>m|v<<i,0)})
  this.status((this.moon?'혈월 · ':'')+n+' / 4 · '+(n>1?'출정 가능':'동료를 기다리는 중'))
  $('#launch').disabled=n<2
 }
 start(){
  if(this.closed||!this.connected||!this.ready.size&&!this.round)return
  if(!this.round)this.team=[this.uid,...this.ready]
  this.round++;this.line=new Lifeline(performance.now());this.ctrl=new Controls();this.queue=[];this.sent=-100
  for(const id of this.team)if(!this.live.has(id))this.line.quit.add(id)
  this.onBegin(this.team)
 }
 transmit(b,events,now,finish){
  this.queue.push(...events)
  if(this.queue.length>512)this.queue.splice(0,this.queue.length-512)
  if(b.pause&&this.pause===b.pause&&now-this.sent<250)return
  if(!this.pause&&now-this.sent<(finish?500:50)&&!events.some(e=>e.kill||e.key==='rekindle'||e.key==='stain'||e.key==='quench'||e.key==='unison'||e.key==='perfect'||e.key==='motion'&&e.id!==this.uid)&&b.players.some(a=>a.hp&&!a.away))return
  if(finish&&now-this.sent<500)return
  const d=pack(b,this.queue,this.round)
  d.sync=b.players.map(a=>{
   const ack=this.ctrl.keys.get(a.id)?.ack
   return [ack?.n||0,ack?.tick||0,quant(a.travel||0),a.link||0,a.chain||0,a.buffer||0]
  })
  if(this.send(d)){this.pause=b.pause;this.queue.length=0;this.sent=now}
 }
 drive(input,now){
  const turning=Math.abs(input.x-this.x)>.25||Math.abs(input.z-this.z)>.25||
   (Math.hypot(input.x,input.z)>.08)!==(Math.hypot(this.x,this.z)>.08)
  if(!turning&&now-this.sent<40&&!input.rush&&!input.toll&&!input.dodge&&input.attack===this.attack)return
  if(this.send({...input,r:this.round,n:++this.n,...(this.pause?{seen:this.tick}:{})})){
   this.sent=now;this.attack=input.attack;this.x=input.x;this.z=input.z
   return this.n
  }
 }
 close(){
  if(!this.host&&this.round)this.send({r:this.round,quit:1})
  if(this.host&&this.owner)this.send({bye:1})
  this.company();this.closed=true;clearTimeout(this.retry);clearInterval(this.timer);this.ws.leaveRoom()
 }
}
export const newCode=()=>random(6)
