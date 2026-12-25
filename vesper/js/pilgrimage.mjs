import {detonate} from './reverb.mjs'
import {plating,quench,cooled,cycle,warnAt,blast} from './sluice.mjs'
// All run state lives on the host. stage changes preserve tick + enemy sequence.
import {canChoose} from './corona.mjs'
import {eclipse} from './bloodmoon.mjs'
import {step,player,spawn,wound,retaliate} from './battle.mjs'
import {enthrone} from './martyr.mjs'
import {vigil,strikeTomb} from './vigil.mjs'
import {populate} from './encounter.mjs'

export const rooms=['회랑','주조 공방','순교자의 제단','잿빛 묘지','종탑 심부']
export const gifts=[
 ['핏빛 장미','기본 공격 +35%','처치 시 체력 +4','#ff8672'],
 ['매의 깃','돌파 피해 +60%','돌파 대기 −40%','#f7c36b'],
 ['울림석','공격 충전 +60%','만종 시 체력 +24','#76f1df'],
 ['벼락 가시','3타 적중 시 낙뢰','최대 4명에 34 피해','#c9a1ff'],
 ['서리 거울','완벽 회피 시 반격','돌파 즉시 충전','#94d5ff'],
 ['태양의 인장','만종 시 일행 보호','보호막 18 부여','#fff2a3']
]
export const grace=25*60
export const roomName=w=>rooms[w.run?.stage||0]
export function start(w){
 populate(w)
 if(w.moon){
  for(const s of [-1,1]){
   spawn(w,s*5,-3,'smith').heading=-s*Math.PI/2
   spawn(w,s*3,7,'wisp').hp=55
  }
 }
 if(w.run===undefined)w.run={stage:0,since:0,glass:0,altar:0,deadline:0}
}
export function lane(t){
 // Raise pairs of iron grates in a different direction every second cycle.
 const i=Math.floor(t/cycle),v=t%cycle
 return {axis:i%2?'z':'x',centers:[[0],[-3,3],[-5,0,5],[-6,-2,2,6]][i%4],v}
}
export const width=1.04
export const span=(cold,centers)=>cold?(centers.length===1?2.18:1.42):width
export function furnace(w,inputs={}){
 quench(w,inputs)
 const cold=cooled(w.run,w.tick),damage=cold?84:42
 const {axis,centers,v}=lane(w.tick-w.run.since)
 if(v!==warnAt&&v!==blast)return
 const reach=span(cold,centers)
 const hit=a=>centers.some(x=>Math.abs(a[axis]-x)<=reach)
 const p=w.players[0]
 w.events.push({key:cold?(v===warnAt?'aegisTone':'crystal'):v===warnAt?'hiss':'forge',id:0,x:p.x,z:p.z})
 if(v!==blast)return
 for(const a of w.players)if(!cold&&a.hp&&!a.away&&hit(a))wound(w,{id:0},a,24)
 for(const f of w.foes)if(f.hp&&hit(f)){
  f.hp=Math.max(0,f.hp-damage)
  f.stun=Math.max(f.stun,24);f.struck=w.tick;f.phase='track';f.wait=0
  w.events.push({key:'cut',id:f.id,x:f.x,z:f.z,kill:!f.hp,kind:f.kind,a:f.heading,heading:f.heading,action:cold?'frost':'fire',amount:damage})
 }
 w.foes=w.foes.filter(f=>f.hp)
}
export const recovery=w=>w.moon?Math.min(58,26+w.run.glass*6):Math.min(90,48+w.run.glass*9)
function nextRoom(w){
 const heal=recovery(w),ward=plating(w.run)
 w.run={stage:w.run.stage+1,since:w.tick,glass:0,altar:0,deadline:0}
 const team=w.players
 w.players=[]
 for(const [i,a] of team.entries()){
  const p=player(w,a.id)
  if(ward)p.ward=ward
  p.maul=a.maul;p.away=a.away;p.relics=[...(a.relics||[]),a.pick||gifts.findIndex((_,i)=>!a.relics?.includes(i+1))+1]
  p.x=(i-(team.length-1)/2)*1.25
  p.z=2.6;p.hp=Math.min(p.maxHP,a.hp+heal);p.iframes=60;p.charge=a.charge
 }
 const count=team.filter(p=>!p.away).length
 if(w.run.stage===2)return enthrone(w,spawn,count)
 for(const s of [-1,1]){
  for(let i=0;i<6+count*2;i++){
   if(i===6||i===2&&count>=3)spawn(w,s*4.8,-4.6+i*.85,'smith').heading=-s*Math.PI/2
   else spawn(w,s*(3.6+i%3*.9),-4.6+i*.85)
  }
  spawn(w,s*3,-4,'cantor').delay=42+(s+1)*14
 }
 if(w.moon)for(const s of [-1,1])for(const z of [-7,7])spawn(w,s*7,z,'wisp').hp=55
 for(let i=0;i<count;i++)spawn(w,(i-(count-1)/2)*3,8,'cantor').delay=(count===4?74:112)+i*21
}
export function progress(w,inputs){
 const r=w.run
 if(r?.altar){
  w.events=[];w.tick++
  for(let p of w.players){
   if(p.reserve)p.reserve--
   const {pick,stage}=inputs[p.id]||{}
   if(!p.away&&!p.pick&&r.stage===stage&&canChoose(r,p.relics||[],pick))p.pick=pick
  }
  if(w.players[0].pick&&!r.deadline)r.deadline=w.tick+grace
  if(w.players.every(a=>a.away&&!a.reserve||a.pick)||r.deadline&&w.tick>=r.deadline)nextRoom(w)
  return w.events
 }
 step(w,inputs)
 if(!r)return w.events
 if(r.stage===1)furnace(w,inputs)
 if(r.stage===3)strikeTomb(w)
 if(w.moon)eclipse(w)
 if(r.stage===4)detonate(w,wound)
 retaliate(w)
 if(!w.foes.length)delete r.scar
 for(const e of w.events)if(e.kill&&e.kind==='cantor')r.glass++
 if(r.stage===2||r.stage===3)vigil(w)
 else if(!w.foes.length&&w.players.some(p=>p.hp&&!p.away)&&r.stage<rooms.length-1){
  delete r.eclipse;delete r.nextMoon;r.altar=w.tick
  for(let a of w.players){a.action='idle';a.age=0;a.revive=0}
 }
 return w.events
}
