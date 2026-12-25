// Fixed-step authority. No renderer, dates, timers, remote coordinates or client damage.
import arcs from './arcs.mjs'
const {sin,cos,hypot,min,max,atan2,PI}=Math
export const dt=1/60,combo=['slash','backhand','cleave'],duration={slash:25,backhand:23,cleave:39,roll:24}
const limit=(n,a,b)=>max(a,min(b,n))
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const face=(a,b)=>atan2(b.x-a.x,b.z-a.z)
export function world(){return {tick:0,seq:0,players:[],foes:[],events:[],bound:12}}
export function player(w,id){
 let p={id,x:0,z:0,heading:0,hp:120,maxHP:120,iframes:0,recover:0,action:'idle',age:0,chain:0,link:0,charge:0,step:0,buffer:0,victims:[],perfect:false}
 w.players.push(p);return p
}
export function spawn(w,x,z,kind='thrall'){
 const f={id:++w.seq,x,z,kind,heading:0,hp:kind==='anvil'?9999:81,radius:.38,phase:'track',wait:0,stun:0,vx:0,vz:0}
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
 f.hp=max(0,f.hp-amount);f.vx=sin(a)*push;f.vz=cos(a)*push;f.struck=w.tick;f.stun=stun;f.phase='track';f.wait=0
 p.charge=min(100,p.charge+4)
 event(w,'cut',f,{by:p.id,a,amount,kill:!f.hp,kind:f.kind,heading:f.heading,action:p.action})
}
function control(w,p,inp){
 if(!p.hp||p.away)return
 for(const k of ['iframes','recover','link','buffer'])if(p[k]>0)p[k]--
 let x=Number.isFinite(inp.x)?limit(inp.x,-1,1):0,z=Number.isFinite(inp.z)?limit(inp.z,-1,1):0
 let norm=hypot(x,z),walking=norm>.08,ang=walking?atan2(x,z):p.heading
 if(inp.attack)p.buffer=8
 if(inp.dodge&&!p.recover)begin(w,p,'roll',ang)
 if(p.action==='idle'||p.action==='run'){
  if(p.buffer){
   const f=nearest(p,w.foes,3.18)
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
 if(p.action==='roll'){
  const amount=2.8*(cos(q*PI)-cos(l*PI))*.5
  advance(w,p,amount*s,amount*c)
 }else{
  const strong=p.action==='cleave'
  if(l>.22&&l<.42){
   let step=nearest(p,w.foes,1.02)?0:strong?.095:.076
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
function enemy(w,f){
 if(f.kind==='anvil'||!f.hp)return
 advance(w,f,f.vx*dt,f.vz*dt);f.vx*=.88;f.vz*=.88
 if(f.stun>0){f.stun--;return}
 let target=nearest(f,w.players,99)
 if(!target)return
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
    if(p.action==='roll'&&p.age<=9&&!p.perfect){
     p.perfect=true;p.recover=10;p.charge=min(100,p.charge+25);event(w,'perfect',p)
    }
    if(!p.iframes){
     p.hp=max(0,p.hp-13);p.iframes=28;event(w,'hurt',p,{by:f.id})
    }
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
  if(!a.hp||a.kind==='anvil')continue
  for(let j=0;j<i;j++){
   let b=w.foes[j];if(!b.hp||b.kind==='anvil')continue
   let d=dist(a,b)
   if(d>=.72)continue
   let k=(.72-d)*.32,s=sin(face(b,a))*k,c=cos(face(b,a))*k
   advance(w,a,s,c);advance(w,b,-s,-c)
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
