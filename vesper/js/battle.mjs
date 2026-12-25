import {reach as aidReach,channel,shelter} from './aid.mjs'
import {force} from './reverb.mjs'
import {prime,answer,decay} from './unison.mjs'
// Fixed-step authority. No renderer, dates, timers, remote coordinates or client damage.
import {isIdol,sealed,rite} from './martyr.mjs'
import {launch} from './carillon.mjs'
import arcs from './arcs.mjs'
import blows from './maul-arcs.mjs'
const {sin,cos,hypot,min,max,atan2,PI}=Math
export const dt=1/60,combo=['slash','backhand','cleave'],duration={slash:25,backhand:23,cleave:39,roll:24,toll:48,rush:22}
const slow={...duration,slash:35,backhand:34,cleave:51}
export const timing=p=>p.maul?slow:duration
export const shockRadius=2.28
const flight=52
// Ground contact at sample 36; the lead marker uses the same local point.
export function impact(p){
 const [ax,,az,bx,,bz]=blows.cleave[36*4],dx=(ax+bx)/2000,dz=(az+bz)/2000
 const s=sin(p.heading),c=cos(p.heading)
 return {id:p.id,x:p.x+dx*c+dz*s,z:p.z+dz*c-dx*s}
}
const limit=(n,a,b)=>max(a,min(b,n))
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const face=(a,b)=>atan2(b.x-a.x,b.z-a.z)
export function world(){return {tick:0,seq:0,players:[],foes:[],events:[],bound:12}}
export function player(w,id){
 let p={id,x:0,z:0,heading:0,hp:120,maxHP:120,iframes:0,recover:0,cool:0,action:'idle',age:0,chain:0,link:0,charge:0,step:0,buffer:0,victims:[],perfect:false}
 w.players.push(p);return p
}
export function spawn(w,x,z,kind='thrall'){
 const f={id:++w.seq,x,z,kind,heading:0,hp:kind==='anvil'?9999:kind==='smith'?198:kind==='cantor'?72:81,radius:kind==='smith'?.56:.38,phase:'track',wait:0,stun:0,vx:0,vz:0}
 w.foes.push(f);return f
}
function event(w,key,a,more={}){w.events.push({key,t:w.tick,id:a.id,x:a.x,z:a.z,...more})}
function nearest(point,list,reach){
 let chosen=null
 for(let f of list)if(f.hp>0&&!f.away&&dist(point,f)<reach){chosen=f;reach=dist(point,f)}
 return chosen
}
// A deliberate stick can pick a flank at the start of each combo beat.
// Keep the close assist if the indicated direction has no reachable body.
function focus(w,p,ang,norm){
 const list=w.foes[0]?.kind==='verena'&&sealed(w)?w.foes.slice(1):w.foes
 let chosen,score=Infinity
 if(norm>=.42)for(const f of list){
  if(!f.hp||f.away)continue
  const d=dist(p,f)
  if(d<.2||d>2.48)continue
  const aim=cos(ang-face(p,f))
  if(aim<.64)continue
  const weight=d+(1-aim)*3.2
  if(weight<score){score=weight;chosen=f}
 }
 return chosen||nearest(p,list,3.18)
}
function advance(w,p,x,z){p.x=limit(p.x+x,-w.bound,w.bound);p.z=limit(p.z+z,-w.bound,w.bound)}
function begin(w,p,action,angle){
 p.action=action;p.age=0;p.arcSpent=false;p.victims=[];p.heading=angle
 if(action==='roll'){p.recover=48;p.iframes=max(p.grace||0,19);p.perfect=false;p.buffer=0}
 event(w,'motion',p,{action,...(p.maul&&combo.includes(action)?{maul:1}:{})})
}
// Y-up capsule vs sampled blade segment. Millimetres are converted once per swing tick.
export function cut(p,f,lo,hi){
 const s=sin(p.heading),c=cos(p.heading)
 const x=(f.x-p.x)*c-(f.z-p.z)*s,z=(f.x-p.x)*s+(f.z-p.z)*c
 if(z<-.24||x*x+z*z>10)return false
 const scale=p.maul?4:1
 for(let i=max(21,Math.floor(lo))*scale;i<=min(45,Math.ceil(hi))*scale;i++){
  let [ax,ay,az,bx,by,bz]=(p.maul?blows:arcs)[p.action][i]
  // The haft hits at point blank too. Trace it back from the head to the grip.
  if(p.maul){
   ax-=.94*(bx-ax);ay-=.94*(by-ay);az-=.94*(bz-az)
  }
  // A roll can end inside a body. During the central pass only, test
  // the bracer partway from chest to guard against that same capsule.
  // Do not widen the sword or extend its reach behind the keeper.
  if(i>=30*scale&&i<=35*scale&&z>=-.2&&x*x+z*z<.38**2&&
    hypot(ax*.000375-x,az*.000375-z)<f.radius+(p.maul?.24:.18))return true
  let dx=bx-ax,dz=bz-az
  let u=limit(((x*1000-ax)*dx+(z*1000-az)*dz)/max(1,dx*dx+dz*dz),0,1)
  let high=(ay+u*(by-ay))*.001
  if(high>2.23)continue
  if(hypot((ax+dx*u)*.001-x,(az+dz*u)*.001-z)<f.radius+(p.maul?.31:.18))
    return true
 }
 return false
}
// Finish the whole weapon sweep before resolving its one discharge. A spell
// never recursively starts another attack or refills the bell.
function hit(w,p,f,amount,stun,push,spell=false,reflected=false){
 if(!spell&&p.action==='cleave'&&!p.arcSpent&&p.relics?.includes(4)){
  p.arcSpent=true;p.spark=f
 }
 const edge=!spell&&combo.includes(p.action)?{edge:p.age,...(f.lift?{loft:Math.round(f.lift*100)/100}:{})}:null
 // A compact guard strike clears one shoulder of space after a
 // crossing. No extra damage, charge or stun; heavy armour still holds.
 if(edge&&!p.maul&&dist(p,f)<.38&&!isIdol(f)){
  edge.hilt=true
  push=max(push,6.1)
 }
 // Coincident centres have no bearing. Kick along the actual stroke,
 // not world south (or a different direction from floating-point noise).
 let a=edge&&dist(p,f)<(edge.hilt?.2:.001)?p.heading:face(p,f)
 if(!spell&&p.relics?.includes(1)&&combo.includes(p.action))amount=Math.round(amount*1.35)
 if(!spell&&p.relics?.includes(2)&&p.action==='rush')amount=Math.round(amount*1.6)
 if(isIdol(f)){
  const deflect=f.kind==='verena'&&sealed(w)
  if(deflect)amount=0
  else if(f.kind==='azrael'){
   // The bell mouth opens on recoil. Its bronze casing absorbs glancing blows.
   amount=Math.round(amount*(f.phase==='wind'?.42:f.pattern?1.68:1))
  }else if(f.phase==='rest')amount=Math.round(amount*1.5)
  if(!spell&&!reflected&&(edge||p.action==='rush'))amount+=answer(w,f,p)
  f.struck=w.tick;f.hp=max(0,f.hp-amount)
  if(!f.hp&&w.run?.unison&&!w.run.unison.hit)delete w.run.unison
  if(!spell&&!deflect&&p.action!=='toll')p.charge=min(100,p.charge+(p.relics?.includes(3)?12:8))
  if(!f.hp&&p.relics?.includes(1))p.hp=min(p.maxHP,p.hp+4)
  event(w,deflect?'guard':'cut',f,{...edge,by:p.id,a,amount,kill:!f.hp,kind:f.kind,heading:f.heading,action:p.action,
   ...(!f.hp&&f.kind==='azrael'?{open:f.open}:{})})
  if(!f.hp)event(w,f.kind==='censer'?'slam':'peal',f)
  return
 }
 if(f.kind==='smith'){
  const block=!(p.maul&&p.action==='cleave')&&!f.stun&&f.phase!=='rest'&&p.action!=='toll'&&cos(face(f,p)-f.heading)>.1
  if(block){
   amount=Math.ceil(amount*.22);f.hp=max(0,f.hp-amount);f.struck=w.tick
   if(!spell)p.charge=min(100,p.charge+(p.relics?.includes(3)?3:2))
   if(!f.hp&&p.relics?.includes(1))p.hp=min(p.maxHP,p.hp+4)
   event(w,'guard',f,{...edge,by:p.id,amount,kill:!f.hp,kind:f.kind,a,heading:f.heading,action:p.action})
   return
  }
  amount=Math.round(amount*1.3);push*=.35;stun=min(stun,18)
 }
 f.hp=max(0,f.hp-amount);f.vx=sin(a)*push;f.vz=cos(a)*push;f.struck=w.tick;f.stun=max(stun,f.air||0,spell?f.stun:0);f.phase='track';f.wait=0
 if(!spell&&p.action!=='toll')p.charge=min(100,p.charge+(p.relics?.includes(3)?8:5))
 if(!f.hp&&p.relics?.includes(1))p.hp=min(p.maxHP,p.hp+4)
 event(w,'cut',f,{...edge,by:p.id,a,amount,kill:!f.hp,kind:f.kind,heading:f.heading,action:p.action})
 if(!f.hp&&f.kind==='smith')protect(w,p,10,f)
}
// Only completed gestures release a crown. Trace the actual clamped dash
// backwards, or project a lance along the planted finishing stroke.
function pierce(w,p,back){
 const x=back?p.origin.x:p.x+sin(p.heading)*6.8,z=back?p.origin.z:p.z+cos(p.heading)*6.8
 const dx=x-p.x,dz=z-p.z
 event(w,back?'returning':'thorn',p,{sx:x,sz:z})
 for(const f of w.foes)if(f.hp){
  const t=limit(((f.x-p.x)*dx+(f.z-p.z)*dz)/max(.001,dx*dx+dz*dz),0,1)
  if(hypot(f.x-p.x-dx*t,f.z-p.z-dz*t)<=f.radius+(back?1.12:.81))
   hit(w,p,f,back?72:f.kind==='azrael'?23:46,14,back?0:4,true)
 }
}
function beam(w,p,from,f,ice){
 event(w,ice?'mirror':'arc',f,{by:p.id,sx:from.x,sz:from.z})
 // The bronze tower grounds half of a lightning discharge.
 hit(w,p,f,ice?68:f.kind==='azrael'?17:34,ice?23:10,1,true)
}
function lightning(w,p){
 const seed=p.spark
 p.spark=null
 const seen=new Set()
 let from=seed
 for(let i=0;i<4;i++){
  const f=nearest(from,w.foes.filter(a=>!seen.has(a)&&!(a.kind==='verena'&&sealed(w))),3.8)
  if(!f)break
  beam(w,p,i?from:f,f,false)
  seen.add(f);from=f
 }
}
// Resolve after the attacker finishes its state transition. Multiple hits,
// furnace and moon on the same roll can only queue a single counter.
export function retaliate(w){
 let fired=false
 for(const p of w.players)if(p.counter){
  p.counter=false
  const f=nearest(p,w.foes.filter(a=>!(a.kind==='verena'&&sealed(w))),7.5)
  if(f){beam(w,p,p,f,true);fired=true}
 }
 if(fired)w.foes=w.foes.filter(f=>f.hp)
}
export function protect(w,p,value,source){
 if((p.ward||0)>=value)return
 p.ward=value
 event(w,'aegis',p,{sx:source.x,sz:source.z})
}
export const reach=6.15,fallRadius=1.48
// The keeper raises the blade slowly, then drops the bell on frame 31.
// No stun chaining by repeatedly hitting the same mob during the draw.
function toll(w,p){
 let n=++p.age
 if(w.preview){if(n>=duration.toll){p.action='idle';p.age=0}return}
 if(n<=30){
  for(let f of w.foes){
   let d=dist(f,p)
   if(!f.hp||d>reach||f.kind==='anvil'||f.kind==='smith'||isIdol(f))continue
   if(f.phase!=='track'||!f.stun)f.struck=w.tick
   f.stun=6;f.wait=0;f.phase='track';f.vx=f.vz=0
   let pull=max(0,d-1.18)*(.055+.005*n)
   advance(w,f,sin(face(f,p))*pull,cos(face(f,p))*pull)
   f.air=0;f.lift=sin(PI*n/32)*1.12
  }
 }else if(n===31){
  if(p.relics?.includes(3))p.hp=min(p.maxHP,p.hp+24)
  if(p.relics?.includes(6))for(const a of w.players)if(a.hp&&!a.away)protect(w,a,18,p)
  event(w,'peal',p)
  for(let f of w.foes){
   if(f.hp&&dist(f,p)<=reach){
    f.lift=0
    hit(w,p,f,96,35,12)
   }
  }
 }else if(n===44&&p.relics?.includes(13)){
  event(w,'chalice',p)
  // Inside one bell stroke, synchronized cups share a single heal.
  // Staggered casts still reward active coordination.
  for(const a of w.players)if(a.hp&&a.hp<a.maxHP&&!a.away&&!(a.blessedUntil>w.tick)){
   const heal=min(a.maxHP-a.hp,14)
   a.hp+=heal;a.blessedUntil=w.tick+duration.toll
   event(w,'mercy',a,{heal})
  }
  for(const f of w.foes)if(f.hp&&dist(f,p)<=reach)hit(w,p,f,48,14,6,true)
 }else if(n>=duration.toll){p.action='idle';p.age=0}
}
export const rushCooldown=148
export const cooldown=p=>p.relics?.includes(2)?89:rushCooldown
// Snap a neutral plunge to a chanting enemy; a deliberate stick direction
// overrides that choice. Leave room for the next basic attack at the far end.
function plunge(w,p,ang,walking){
 let best=Infinity,lock
 for(const f of w.foes){
  let d=dist(p,f),align=cos(ang-face(p,f))
  if(!f.hp||f.kind==='verena'&&sealed(w)||d>6.9||walking&&align<.84)continue
  const score=Math.abs(d-5)+(1-align)*(walking?12:.35)-(f.kind==='cantor'?4:0)
  if(score<best){lock=f;best=score}
 }
 if(!w.preview&&p.relics?.includes(12))p.origin={x:p.x,z:p.z}
 p.travel=lock?limit(dist(lock,p)-1,2.3,5.2):5.2
 begin(w,p,'rush',lock?face(p,lock):ang)
 p.cool=cooldown(p);p.iframes=max(p.grace||0,14);p.buffer=0;p.chain=1;p.link=42
}
function rush(w,p,s,c){
 const n=p.age
 if(n===18&&!w.preview&&p.relics?.includes(12))pierce(w,p,true)
 if(n<4||n>13)return
 let d=p.travel*(cos((n-4)*PI/10)-cos((n-3)*PI/10))*.5
 const x=p.x,z=p.z
 advance(w,p,s*d,c*d)
 if(w.preview)return
 for(let f of w.foes){
  if(!f.hp||p.victims.includes(f.id))continue
  // Swept edge of the dash from the previous to the current step.
  let along=limit((f.x-x)*s+(f.z-z)*c,0,d+.86)
  if(hypot(f.x-x-s*along,f.z-z-c*along)>f.radius+.49)continue
  p.victims.push(f.id)
  hit(w,p,f,39,22,2.4)
  if(f.kind!=='smith'&&!isIdol(f))f.lift=.55
 }
}
// Don't pull a stationary keeper toward the incoming danger circle.
// Directed attacks, pursuit skills and blade contact still work in flight.
const inbound=f=>f?.kind==='azrael'&&f.phase==='wind'&&[6,9].includes(f.pattern)&&f.wait<=launch
function control(w,p,inp){
 if(!p.hp||p.away)return
 for(const k of ['grace','iframes','recover','cool','link','buffer'])if(p[k]>0)p[k]--
 let x=Number.isFinite(inp.x)?limit(inp.x,-1,1):0,z=Number.isFinite(inp.z)?limit(inp.z,-1,1):0
 let norm=hypot(x,z),walking=norm>.08,ang=walking?atan2(x,z):p.heading
 if(inp.attack)p.buffer=8
 if(inp.toll&&p.charge>=100&&p.action!=='toll'){
  p.charge=0;p.iframes=max(p.grace||0,46);p.link=0;p.buffer=0
  begin(w,p,'toll',ang)
 }
 if(p.action==='toll')return toll(w,p)
 if(inp.dodge&&!p.recover)begin(w,p,'roll',ang)
 else if(inp.rush&&!p.cool&&p.action!=='roll')plunge(w,p,ang,walking)
 if(p.action==='idle'||p.action==='run'){
  if(p.buffer){
   const f=focus(w,p,ang,norm)
   let a=f?face(p,f):ang
   if(f&&dist(f,p)<.2)a=norm>=.42?ang:p.heading
   p.chain=p.link?(p.chain+1)%3:0;p.buffer=0
   begin(w,p,combo[p.chain],a)
  }else{
   p.action=walking?'run':'idle';p.heading=ang;p.age++
   if(walking){
    let v=4.44*dt/max(1,norm);advance(w,p,x*v,z*v);p.step=(p.step+.035)%1
   }
   return
  }
 }
 let len=timing(p)[p.action],q=p.age/len,l=(++p.age)/len
 const s=sin(p.heading),c=cos(p.heading)
 if(p.action==='rush')rush(w,p,s,c)
 else if(p.action==='roll'){
  const amount=2.8*(cos(q*PI)-cos(l*PI))*.5
  advance(w,p,amount*s,amount*c)
 }else{
  const strong=p.action==='cleave'
  if(l>.22&&l<.42){
   const planted=!walking&&(inbound(w.foes[0])||!nearest(p,w.foes,3.42))
   const step=planted||nearest(p,w.foes,1.02)?0:p.maul?.057:strong?.095:.076
   // A neutral swing must not drag the rescuer across a seal.
   // Walk-attack, rush, recoil and roll still commit to their full travel.
   if(step&&(walking||!w.players?.some(a=>!a.hp&&!a.away&&dist(p,a)<aidReach&&
      hypot(p.x+s*step-a.x,p.z+c*step-a.z)>=aidReach)))advance(w,p,s*step,c*step)
  }
  // Step out of the follow-through only when pursuing through open
  // space. Contact, the blade path and the close-range cancel stay planted.
  if(l>.62&&walking&&inp.attack&&!nearest(p,w.foes,2.86)){
   const speed=3.85*dt/max(1,norm)*sin(PI*(l-.62)/.38)
   advance(w,p,x*speed,z*speed)
  }
  if(!w.preview&&strong&&p.maul){
   if(q<.45&&l>=.45){
    // Ground contact, sample 36. One impact per target, no separate blade hit.
    const mark=impact(p)
    event(w,'quake',mark)
    for(let f of w.foes)if(f.hp&&dist(mark,f)<=shockRadius+f.radius){
     const airborne=!!f.air
     f.air=f.lift=0
     hit(w,p,f,airborne?118:90,28,airborne?12:8)
    }
   }
  }else if(!w.preview&&l>=.24&&q<=.57){
   for(let f of w.foes){
    if(!f.hp||p.victims.includes(f.id)||!cut(p,f,q*80,l*80))continue
    p.victims.push(f.id)
    if(p.maul){
     const launch=p.action==='backhand'
     hit(w,p,f,launch?39:37,launch?flight:14,launch?1.5:2)
     if(launch&&f.hp&&f.kind!=='smith'&&f.kind!=='anvil'&&!isIdol(f))f.air=flight
    }else hit(w,p,f,strong?58:26,strong?28:11,strong?9:1.75)
   }
   if(strong&&q<.45&&l>=.45)event(w,'slam',{id:p.id,x:p.x+2*s,z:p.z+2*c})
  }
 }
 if(!w.preview&&p.action==='cleave'&&q<.57&&l>=.57&&p.relics?.includes(11))pierce(w,p,false)
 if(p.age>=len){
  if(p.action!=='roll')p.link=22
  p.action='idle';p.age=0
 }
}
// Reuse the exact movement, target selection and cancel windows; never run
// damage, enemy mutation, drops or authority-side progression for this pose.
export function previewStep(w,p,input){
 control({preview:true,players:w.players,bound:w.bound,foes:w.foes,tick:w.tick,events:[]},p,input)
}
export const perfectWindow=p=>p.action==='roll'&&p.age<=9
export function wound(w,f,p,damage){
 if(perfectWindow(p))prime(w,f,p)
 if(perfectWindow(p)&&!p.perfect){
  if(p.relics?.includes(5)){p.cool=0;p.counter=true}
  p.perfect=true;p.recover=10;p.charge=min(100,p.charge+25);event(w,'perfect',p,{evade:true,a:p.heading})
 }
 if(!p.iframes){
  let amount=w.moon?Math.round(damage*1.26):damage
  if(p.ward){
   const absorb=min(p.ward,amount)
   amount-=absorb;p.ward-=absorb
   event(w,'guard',p,{by:f.id})
  }
  p.iframes=28
  if(amount){p.hp=max(0,p.hp-amount);event(w,'hurt',p,{by:f.id})}
 }
}
// A cantor locks the ground when the brass wings open. A melee hit breaks the cast.
function cantor(w,f,target){
 if(f.phase==='track'){
  f.heading=face(f,target)
  const d=dist(target,f)
  if(f.delay>0)f.delay--
  if(d>6.6)advance(w,f,sin(f.heading)*dt*2.2,cos(f.heading)*dt*2.2)
  else if(!f.delay){
   f.phase='wind';f.wait=57;f.tx=target.x;f.tz=target.z
   event(w,'chant',f)
  }
 }else if(--f.wait<=0){
  if(f.phase==='wind'){
   const mark={id:f.id,x:f.tx,z:f.tz}
   event(w,'impale',mark)
   for(let p of w.players)if(p.hp&&!p.away&&dist(p,mark)<=fallRadius)wound(w,f,p,21)
   f.phase='rest';f.wait=76
  }else f.phase='track'
 }
}
export const hammerReach=1.82,hammerRadius=2.17
export function hammerPoint(f){return {x:f.x+sin(f.heading)*hammerReach,z:f.z+cos(f.heading)*hammerReach}}
function smith(w,f,target){
 if(f.phase==='track'){
  let turn=face(f,target)-f.heading
  f.heading+=limit(atan2(sin(turn),cos(turn)),-.054,.054)
  if(cos(turn)<.95)return
  if(dist(target,f)>3.04)advance(w,f,sin(f.heading)*dt*2,cos(f.heading)*dt*2)
  else{f.vx=f.vz=0;f.phase='wind';f.wait=64;event(w,'grind',f)}
 }else if(--f.wait<=0){
  if(f.phase==='wind'){
   const mark=hammerPoint(f)
   event(w,'slam',{...mark,id:f.id})
   for(let p of w.players)if(p.hp&&!p.away&&dist(p,mark)<=hammerRadius)wound(w,f,p,32)
   f.phase='rest';f.wait=86
  }else f.phase='track'
 }
}
export const fuse=49,blast=2.55
// A wounded lantern loses its fuse; killing it early prevents all blast damage.
function lantern(w,f,target){
 if(f.phase==='track'){
  f.heading=face(f,target)
  if(dist(f,target)>1.66)advance(w,f,sin(f.heading)*dt*3.64,cos(f.heading)*dt*3.64)
  else{f.phase='wind';f.wait=fuse;f.vx=f.vz=0;event(w,'hiss',f)}
 }else if(--f.wait<=0){
  f.hp=0
  event(w,'slam',f)
  event(w,'cut',f,{kill:true,kind:f.kind,heading:f.heading,a:f.heading,action:'burst'})
  for(const p of w.players)if(p.hp&&!p.away&&dist(f,p)<=blast)wound(w,f,p,30)
 }
}
export const bites=(f,p)=>dist(p,f)<=2.08&&cos(face(f,p)-f.heading)>=.47
function enemy(w,f){
 if(f.kind==='anvil'||!f.hp)return
 if(isIdol(f))return rite(w,f,wound)
 advance(w,f,f.vx*dt,f.vz*dt);f.vx*=.88;f.vz*=.88
 if(f.air){
  const t=1-(--f.air)/flight
  f.lift=4.92*t*(1-t)
 }else if(f.lift)f.lift=max(0,f.lift-.048)
 if(f.stun>0){f.stun--;return}
 let target=nearest(f,w.players,99)
 if(!target)return
 if(f.kind==='wisp')return lantern(w,f,target)
 if(f.kind==='smith')return smith(w,f,target)
 if(f.kind==='cantor')return cantor(w,f,target)
 if(f.phase==='track'){
  f.heading=face(f,target)
  if(dist(target,f)>1.45){
   advance(w,f,sin(f.heading)*dt*1.77,cos(f.heading)*dt*1.77)
  }else{f.phase='wind';f.wait=35;event(w,'warn',f)}
 }else if(--f.wait<=0){
  if(f.phase==='wind'){
   event(w,'bite',f,{a:f.heading})
   for(let p of w.players){
    if(!p.hp||p.away||!bites(f,p))continue
    wound(w,f,p,13)
   }
   f.wait=44;f.phase='rest'
  }else f.phase='track'
 }
}
export function step(w,inputs={}){
 w.tick++;w.events=[]
 for(let p of w.players){
  if(p.repel){
   const a=p.repel,d=a.n*force
   if(p.hp&&!p.away)advance(w,p,a.x*d,a.z*d)
   if(!--a.n)delete p.repel
  }
  control(w,p,inputs[p.id]||{})
  if(p.spark)lightning(w,p)
 }
 for(let i=0;i<w.foes.length;i++){
  let a=w.foes[i];enemy(w,a)
  if(!a.hp||a.kind==='anvil'||isIdol(a))continue
  for(let j=0;j<i;j++){
   let b=w.foes[j];if(!b.hp||b.kind==='anvil'||isIdol(b))continue
   let d=dist(a,b)
   if(d>=a.radius+b.radius-.04)continue
   let k=(a.radius+b.radius-.04-d)*.32,s=sin(face(b,a))*k,c=cos(face(b,a))*k
   if(a.kind!=='smith'&&!(a.kind==='wisp'&&a.phase==='wind'))advance(w,a,s,c)
   if(b.kind!=='smith'&&!(b.kind==='wisp'&&b.phase==='wind'))advance(w,b,-s,-c)
  }
 }
 retaliate(w)
 decay(w)
 if(w.players.length>1)rescue(w)
 w.foes=w.foes.filter(f=>f.hp>0)
 return w.events
}

// A conscious ally stays within the seal for 1.2 s. Progress decays if separated.
export function rescue(w){
 for(let p of w.players){
  if(p.hp)continue
  if(p.away){p.revive=0;continue}
  let aid=w.players.some(a=>a.hp&&!a.away&&a.grace!==shelter&&dist(a,p)<aidReach)
  p.revive=max(0,(p.revive||0)+(aid?1:-2))
  if(p.revive>=channel){
   p.revive=0;p.hp=Math.ceil(p.maxHP*.45);p.iframes=p.grace=shelter;p.action='idle'
   p.age=p.buffer=0
   event(w,'rekindle',p)
  }
 }
}

// Reflected moonfire uses real armor, posture and kill rules. A single
// parry cannot hit more than once even when two allied seals overlap.
export function lunarRiposte(w,p,f){hit(w,p,f,49,21,2.3,false,true)}
// Tomb counters use the same armor but cannot feed the first keeper extra charge per victim.
export function tombRiposte(w,p,f){hit(w,p,f,49,21,2.3,true)}
