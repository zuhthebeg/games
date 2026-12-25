// Immediate UI-space light, world-space debris and timing. Draw trails from the true blade endpoints.
import arcs from './arcs.mjs'
import {duration} from './battle.mjs'
import {depth,unit,direction,tilt,drawWarden} from './sprites.mjs'
const {sin,cos,PI,max,min}=Math
export class Strikes {
 constructor(){this.trails=new Map();this.fallen=[];this.echoes=[];this.bits=[];this.waves=[];this.shake=0;this.stop=0}
 stamp(a,sample,clock){
  let p=this.trails.get(a.id)||[]
  if(!this.trails.has(a.id))this.trails.set(a.id,p)
  if((a.action==='roll'&&a.age%3===1||a.action==='rush'&&a.age<15)&&this.echoes.length<28)
   this.echoes.push({sample,x:a.x,z:a.z,life:a.action==='rush'?.135:.155})
  if(a.action==='rush')a={...a,action:'backhand',age:a.age*duration.backhand/duration.rush}
  if(a.action==='toll')a={...a,action:'cleave',age:duration.cleave*(a.age<26?a.age/100:.26+(a.age-26)*.74/22)}
  if(!Object.hasOwn(arcs,a.action)){p.length=0;return}
  const n=a.action==='cleave'?14:11
  const i=Math.round(a.age*n/duration[a.action])
  if(i<3||p.at(-1)?.i>i){p.length=0;return}
  if(i>Math.ceil(n*.56)||p.at(-1)?.i===i)return
  // Connect adjacent baked cels via their dense blade capture, not a chord.
  const prev=p.at(-1),stop=Math.round(i*80/n)
  let heading=direction(a.heading)*PI/4,s=sin(heading),c=cos(heading)
  if(prev){
   for(let j=prev.stop+1;j<stop;j++){
    const [ax,ay,az,bx,by,bz]=arcs[a.action][j],k=(j-prev.stop)/(stop-prev.stop)
    const x=prev.px*(1-k)+a.x*k,y=(prev.pz*(1-k)+a.z*k)*depth
    p.push({x:x+(ax*c+az*s)*.001,y:y+((az*c-ax*s)*depth-ay*cos(tilt))*.001,
     u:x+(bx*c+bz*s)*.001,v:y+((bz*c-bx*s)*depth-by*cos(tilt))*.001,t:prev.t*(1-k)+clock*k})
   }
  }
  let [,,,,,,x,y,X,Y]=sample.f
  p.push({i,stop,px:a.x,pz:a.z,x:a.x+x/unit,y:a.z*depth+y/unit,u:a.x+X/unit,v:a.z*depth+Y/unit,t:clock})
  while(p.length>1&&clock-p[0].t>.17)p.shift()
 }
 shadows(p,u){
  p.save();p.globalCompositeOperation='lighter'
  for(const a of this.echoes){
   p.globalAlpha=a.life*1.9
   drawWarden(p,a.sample,a.x*u,a.z*depth*u,u/unit)
  }
  p.restore()
 }
 event(e){
  if(e.kill&&e.kind==='verena')this.glory={...e,t:0}
  const heavy=e.key==='peal'||e.action==='cleave'||e.key==='slam'
  if(!['cut','guard','hurt','slam','peal','impale','perfect'].includes(e.key))return
  if(e.kill&&this.fallen.length<40){
   this.fallen.push({...e,time:0,dead:true})
  }
  const col=e.key==='guard'?'#aac8ff':e.key==='peal'?'#65fff3':e.key==='impale'||e.key==='hurt'?'#ff4452':e.key==='perfect'?'#7afbf6':'#ffb04d'
  const y=e.key==='peal'||e.key==='slam'?0:.9
  if(e.key!=='guard'){this.shake=max(this.shake,heavy?6:2);this.stop=max(this.stop,heavy?.058:.023)}
  if(heavy||e.key==='perfect'||e.key==='impale')this.waves.push({...e,t:0,col})
  for(let i=0;i<(heavy?26:e.action==='toll'?5:12)&&this.bits.length<350;i++){
   let r=Math.random(),a=(e.a||0)+Math.random()*PI*2,b=r*7+1
   this.bits.push({x:e.x,z:e.z,y,t:.16+r*.28,vx:sin(a)*b,vz:cos(a)*b,vy:Math.random()*6-1,col:i%3?col:'#fff9d9'})
  }
 }
 tick(dt){
  if(this.glory&&(this.glory.t+=dt)>=1.08)this.glory=null
  this.echoes=this.echoes.filter(a=>(a.life-=dt)>0)
  this.fallen=this.fallen.filter(f=>{
   f.time+=dt
   let d=f.kind==='verena'||f.kind==='censer'?0:dt*(f.action==='toll'?12:f.action==='cleave'?6:3)*max(0,1-f.time*3)
   f.x+=d*sin(f.a);f.z+=d*cos(f.a)
   return f.time<.56
  })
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
    for(let [r,g,col] of [[.37,1.12,'#0b465c'],[.63,1.02,'#21a099'],[.944,1,'#fffbc4']]){
     p.fillStyle=col;p.globalAlpha=.93*life;p.beginPath()
     for(let [pt,t] of [[prev,r],[prev,g],[q,g],[q,r]]){
      let scale=1+(t-1)*min(1,max(0,1-(clock-pt.t)/.167)*1.6)
      p.lineTo((pt.x+scale*(pt.u-pt.x))*u,(pt.y+scale*(pt.v-pt.y))*u)
     }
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
