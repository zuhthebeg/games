// Fixed-step authority. No renderer, dates, timers, remote coordinates or client damage.
import {isIdol,sealed,rite} from './martyr.mjs'
import arcs from './arcs.mjs'
const {sin,cos,hypot,min,max,atan2,PI}=Math
export const dt=1/60,combo=['slash','backhand','cleave'],duration={slash:25,backhand:23,cleave:39,roll:24,toll:48,rush:22}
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
function advance(w,p,x,z){p.x=limit(p.x+x,-w.bound,w.bound);p.z=limit(p.z+z,-w.bound,w.bound)}
function begin(w,p,action,angle){
 p.action=action;p.age=0;p.victims=[];p.heading=angle
 if(action==='roll'){p.recover=48;p.iframes=19;p.perfect=false;p.buffer=0}
 event(w,'motion',p,{action})
}
// Y-up capsule vs sampled blade segment. Millimetres are converted once per swing tick.
export function cut(p,f,lo,hi){
 const s=sin(p.heading),c=cos(p.heading)
 const x=(f.x-p.x)*c-(f.z-p.z)*s,z=(f.x-p.x)*s+(f.z-p.z)*c
 if(z<-.24||x*x+z*z>10)return false
 for(let i=max(21,Math.floor(lo));i<=min(45,Math.ceil(hi));i++){
  let [ax,ay,az,bx,by,bz]=arcs[p.action][i]
  let dx=bx-ax,dz=bz-az
  let u=limit(((x*1000-ax)*dx+(z*1000-az)*dz)/max(1,dx*dx+dz*dz),0,1)
  let high=(ay+u*(by-ay))*.001
  if(high>2.23)continue
  if(hypot((ax+dx*u)*.001-x,(az+dz*u)*.001-z)<f.radius+.18)
    return true
 }
 return false
}
function hit(w,p,f,amount,stun,push){
 let a=face(p,f)
 if(p.relics?.includes(1)&&combo.includes(p.action))amount=Math.round(amount*1.35)
 if(p.relics?.includes(2)&&p.action==='rush')amount=Math.round(amount*1.6)
 if(isIdol(f)){
  const deflect=f.kind==='verena'&&sealed(w)
  if(deflect)amount=0
  else if(f.phase==='rest')amount=Math.round(amount*1.5)
  f.struck=w.tick;f.hp=max(0,f.hp-amount)
  if(!deflect&&p.action!=='toll')p.charge=min(100,p.charge+(p.relics?.includes(3)?12:8))
  if(!f.hp&&p.relics?.includes(1))p.hp=min(p.maxHP,p.hp+4)
  event(w,deflect?'guard':'cut',f,{by:p.id,a,amount,kill:!f.hp,kind:f.kind,heading:f.heading,action:p.action})
  if(!f.hp)event(w,f.kind==='verena'?'peal':'slam',f)
  return
 }
 if(f.kind==='smith'){
  const block=!f.stun&&f.phase!=='rest'&&p.action!=='toll'&&cos(face(f,p)-f.heading)>.1
  if(block){
   amount=Math.ceil(amount*.22);f.hp=max(0,f.hp-amount);f.struck=w.tick
   p.charge=min(100,p.charge+(p.relics?.includes(3)?3:2))
   if(!f.hp&&p.relics?.includes(1))p.hp=min(p.maxHP,p.hp+4)
   event(w,'guard',f,{by:p.id,amount,kill:!f.hp,kind:f.kind,a,heading:f.heading,action:p.action})
   return
  }
  amount=Math.round(amount*1.3);push*=.35;stun=min(stun,18)
 }
 f.hp=max(0,f.hp-amount);f.vx=sin(a)*push;f.vz=cos(a)*push;f.struck=w.tick;f.stun=stun;f.phase='track';f.wait=0
 if(p.action!=='toll')p.charge=min(100,p.charge+(p.relics?.includes(3)?8:5))
 if(!f.hp&&p.relics?.includes(1))p.hp=min(p.maxHP,p.hp+4)
 event(w,'cut',f,{by:p.id,a,amount,kill:!f.hp,kind:f.kind,heading:f.heading,action:p.action})
}
export const reach=6.15,fallRadius=1.48
// The keeper raises the blade slowly, then drops the bell on frame 31.
// No stun chaining by repeatedly hitting the same mob during the draw.
function toll(w,p){
 let n=++p.age
 if(n<=30){
  for(let f of w.foes){
   let d=dist(f,p)
   if(!f.hp||d>reach||f.kind==='anvil'||f.kind==='smith'||isIdol(f))continue
   if(f.phase!=='track'||!f.stun)f.struck=w.tick
   f.stun=6;f.wait=0;f.phase='track';f.vx=f.vz=0
   let pull=max(0,d-1.18)*(.055+.005*n)
   advance(w,f,sin(face(f,p))*pull,cos(face(f,p))*pull)
   f.lift=sin(PI*n/32)*1.12
  }
 }else if(n===31){
  if(p.relics?.includes(3))p.hp=min(p.maxHP,p.hp+24)
  event(w,'peal',p)
  for(let f of w.foes){
   if(f.hp&&dist(f,p)<=reach){
    f.lift=0
    hit(w,p,f,96,35,12)
   }
  }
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
 p.travel=lock?limit(dist(lock,p)-1,2.3,5.2):5.2
 begin(w,p,'rush',lock?face(p,lock):ang)
 p.cool=cooldown(p);p.iframes=14;p.buffer=0;p.chain=1;p.link=42
}
function rush(w,p,s,c){
 const n=p.age
 if(n<4||n>13)return
 let d=p.travel*(cos((n-4)*PI/10)-cos((n-3)*PI/10))*.5
 const x=p.x,z=p.z
 advance(w,p,s*d,c*d)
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
function control(w,p,inp){
 if(!p.hp||p.away)return
 for(const k of ['iframes','recover','cool','link','buffer'])if(p[k]>0)p[k]--
 let x=Number.isFinite(inp.x)?limit(inp.x,-1,1):0,z=Number.isFinite(inp.z)?limit(inp.z,-1,1):0
 let norm=hypot(x,z),walking=norm>.08,ang=walking?atan2(x,z):p.heading
 if(inp.attack)p.buffer=8
 if(inp.toll&&p.charge>=100&&p.action!=='toll'){
  p.charge=0;p.iframes=46;p.link=0;p.buffer=0
  begin(w,p,'toll',ang)
 }
 if(p.action==='toll')return toll(w,p)
 if(inp.dodge&&!p.recover)begin(w,p,'roll',ang)
 else if(inp.rush&&!p.cool&&p.action!=='roll')plunge(w,p,ang,walking)
 if(p.action==='idle'||p.action==='run'){
  if(p.buffer){
   const f=nearest(p,w.foes[0]?.kind==='verena'&&sealed(w)?w.foes.slice(1):w.foes,3.18)
   let a=f?face(p,f):ang
   if(f&&!walking&&dist(f,p)<.2)a=p.heading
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
 let len=duration[p.action],q=p.age/len,l=(++p.age)/len
 const s=sin(p.heading),c=cos(p.heading)
 if(p.action==='rush')rush(w,p,s,c)
 else if(p.action==='roll'){
  const amount=2.8*(cos(q*PI)-cos(l*PI))*.5
  advance(w,p,amount*s,amount*c)
 }else{
  const strong=p.action==='cleave'
  if(l>.22&&l<.42){
   let step=nearest(p,w.foes,1.02)||!nearest(p,w.foes,3.42)&&!walking?0:strong?.095:.076
   advance(w,p,s*step,c*step)
  }
  if(l>=.24&&q<=.57){
   for(let f of w.foes){
    if(!f.hp||p.victims.includes(f.id)||!cut(p,f,q*80,l*80))continue
    p.victims.push(f.id)
    hit(w,p,f,strong?58:26,strong?28:11,strong?9:1.75)
   }
   if(strong&&q<.45&&l>=.45)event(w,'slam',{id:p.id,x:p.x+2*s,z:p.z+2*c})
  }
 }
 if(p.age>=len){
  if(p.action!=='roll')p.link=22
  p.action='idle';p.age=0
 }
}
export function wound(w,f,p,damage){
 if(p.action==='roll'&&p.age<=9&&!p.perfect){
  p.perfect=true;p.recover=10;p.charge=min(100,p.charge+25);event(w,'perfect',p)
 }
 if(!p.iframes){
  p.hp=max(0,p.hp-damage);p.iframes=28;event(w,'hurt',p,{by:f.id})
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
function enemy(w,f){
 if(f.kind==='anvil'||!f.hp)return
 if(isIdol(f))return rite(w,f,wound)
 advance(w,f,f.vx*dt,f.vz*dt);f.vx*=.88;f.vz*=.88
 if(f.lift)f.lift=max(0,f.lift-.048)
 if(f.stun>0){f.stun--;return}
 let target=nearest(f,w.players,99)
 if(!target)return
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
    if(!p.hp||p.away||dist(p,f)>2.08||cos(face(f,p)-f.heading)<.47)continue
    wound(w,f,p,13)
   }
   f.wait=44;f.phase='rest'
  }else f.phase='track'
 }
}
export function step(w,inputs={}){
 w.tick++;w.events=[]
 for(let p of w.players)control(w,p,inputs[p.id]||{})
 for(let i=0;i<w.foes.length;i++){
  let a=w.foes[i];enemy(w,a)
  if(!a.hp||a.kind==='anvil'||isIdol(a))continue
  for(let j=0;j<i;j++){
   let b=w.foes[j];if(!b.hp||b.kind==='anvil'||isIdol(b))continue
   let d=dist(a,b)
   if(d>=a.radius+b.radius-.04)continue
   let k=(a.radius+b.radius-.04-d)*.32,s=sin(face(b,a))*k,c=cos(face(b,a))*k
   if(a.kind!=='smith')advance(w,a,s,c)
   if(b.kind!=='smith')advance(w,b,-s,-c)
  }
 }
 if(w.players.length>1)rescue(w)
 w.foes=w.foes.filter(f=>f.hp>0)
 return w.events
}

// A conscious ally stays within the seal for 1.2 s. Progress decays if separated.
export function rescue(w){
 for(let p of w.players){
  if(p.hp||p.away)continue
  let aid=w.players.some(a=>a.hp&&!a.away&&dist(a,p)<1.65)
  p.revive=max(0,(p.revive||0)+(aid?1:-2))
  if(p.revive>=72){
   p.revive=0;p.hp=Math.ceil(p.maxHP*.45);p.iframes=100;p.action='idle';p.age=0;p.buffer=0
   event(w,'perfect',p)
  }
 }
}
