// Immediate UI-space light, world-space debris and timing. Draw trails from the true blade endpoints.
import {depth,unit} from './sprites.mjs'
const {sin,cos,PI,max,min}=Math
export class Strikes {
 constructor(){this.trails=new Map();this.bits=[];this.waves=[];this.shake=0;this.stop=0}
 stamp(a,sample,clock){
  let p=this.trails.get(a.id)||[]
  if(!this.trails.has(a.id))this.trails.set(a.id,p)
  if(!['slash','backhand','cleave'].includes(a.action)){p.length=0;return}
  if(p.length&&p[p.length-1].age===a.age)return
  let [,,,,,,x,y,X,Y]=sample.f
  const next={age:a.age,x:a.x+x/unit,y:a.z*depth+y/unit,u:a.x+X/unit,v:a.z*depth+Y/unit,t:clock}
  if(p.length&&p[p.length-1].age>a.age)p.length=0
  p.push(next);while(p.length>22||clock-p[0].t>.153)p.shift()
 }
 event(e){
  const heavy=e.action==='cleave'||e.key==='slam'
  if(!['cut','hurt','slam','perfect'].includes(e.key))return
  const col=e.key==='hurt'?'#ff4452':e.key==='perfect'?'#7afbf6':'#ffb04d'
  const y=e.key==='slam'?0:.9
  this.shake=max(this.shake,heavy?6:2);this.stop=max(this.stop,heavy?.058:.023)
  if(heavy||e.key==='perfect')this.waves.push({...e,t:0,col})
  for(let i=0;i<(heavy?26:12)&&this.bits.length<350;i++){
   let r=Math.random(),a=(e.a||0)+Math.random()*PI*2,b=r*7+1
   this.bits.push({x:e.x,z:e.z,y,t:.16+r*.28,vx:sin(a)*b,vz:cos(a)*b,vy:Math.random()*6-1,col:i%3?col:'#fff9d9'})
  }
 }
 tick(dt){
  this.shake=max(0,this.shake-dt*42);this.stop=max(0,this.stop-dt)
  for(let i=this.bits.length-1;i>=0;i--){
   let b=this.bits[i]
   b.t-=dt;b.x+=b.vx*dt;b.z+=b.vz*dt;b.y+=b.vy*dt;b.vy-=22*dt
   if(b.y<0||b.t<=0)this.bits.splice(i,1)
  }
  this.waves=this.waves.filter(w=>(w.t+=dt)<.38)
 }
 // context already translated to screen position of world (0,0), units pixel per metre
 paint(p,u,clock){
  p.save();p.globalCompositeOperation='lighter'
  for(let a of this.trails.values()){
   for(let i=1;i<a.length;i++){
    let prev=a[i-1],q=a[i],life=max(0,1-(clock-q.t)/.167)
    if(!life)continue
    for(let [r,g,col] of [[.02,1.18,'#115479'],[.27,1.05,'#169992'],[.91,1,'#fffbc4']]){
     p.fillStyle=col;p.globalAlpha=.93*life;p.beginPath()
     for(let [pt,t] of [[prev,r],[prev,g],[q,g],[q,r]])p.lineTo((pt.x+t*(pt.u-pt.x))*u,(pt.y+t*(pt.v-pt.y))*u)
     p.closePath();p.fill()
    }
   }
  }
  for(let w of this.waves){
   p.strokeStyle=w.col;p.lineWidth=3;p.globalAlpha=1-w.t/.38
   let r=(1-(1-w.t/.38)**4)*u*1.8
   p.beginPath();p.ellipse(w.x*u,w.z*depth*u,r,r*depth,0,0,2*PI);p.stroke()
  }
  for(let b of this.bits){
   p.globalAlpha=min(1,b.t*6);p.strokeStyle=b.col;p.lineWidth=1.8
   p.beginPath();p.moveTo(b.x*u,(b.z*depth-b.y*.82)*u)
   p.lineTo((b.x-b.vx*.033)*u,((b.z-b.vz*.033)*depth-(b.y-b.vy*.033)*.82)*u)
   p.stroke()
  }
  p.restore()
 }
}
