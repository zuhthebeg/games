// Immediate UI-space light, world-space debris and timing. Draw trails from the true blade endpoints.
import {contact} from './tempera.mjs'
import blade from './arcs.mjs'
import blows from './maul-arcs.mjs'
import {timing,shockRadius,impact} from './battle.mjs'
import {depth,unit,direction,tilt,drawWarden} from './sprites.mjs'
const {sin,cos,PI,max,min}=Math
export class Strikes {
 constructor(local,shared=false){this.local=local;this.shared=shared;this.marks=[];this.trails=new Map();this.fallen=[];this.echoes=[];this.bits=[];this.waves=[];this.shake=0;this.stop=0}
 stamp(a,sample,clock){
  const arcs=a.maul?blows:blade,duration=timing(a)
  let p=this.trails.get(a.id)||[]
  if(!this.trails.has(a.id))this.trails.set(a.id,p)
  if(p.action===a.action&&p.age===a.age&&p.heading===a.heading)return
  p.age=a.age;p.heading=a.heading
  if(p.action!==a.action)p.length=0
  p.action=a.action;p.maul=a.maul
  if((a.action==='roll'&&a.age%3===1||a.action==='rush'&&a.age<15)&&this.echoes.length<28)
   this.echoes.push({sample,x:a.x,z:a.z,life:a.action==='rush'?.135:.155})
  if(a.action==='rush')a={...a,action:'backhand',age:a.age*duration.backhand/duration.rush}
  if(a.action==='toll')a={...a,action:'cleave',age:duration.cleave*(a.age<26?a.age/100:.26+(a.age-26)*.74/22)}
  if(!Object.hasOwn(arcs,a.action)){p.length=0;return}
  const n=sample.intervals
  const i=Math.round(a.age*n/duration[a.action])
  if(i<3||p.at(-1)?.i>i){p.length=0;return}
  if(i>Math.ceil(n*.56)||p.at(-1)?.i===i)return
  // Connect adjacent baked cels via their dense blade capture, not a chord.
  const prev=p.at(-1),stop=Math.round(i*80/n)
  let heading=direction(a.heading)*PI/4,s=sin(heading),c=cos(heading)
  if(prev){
   for(let j=prev.stop+1;j<stop;j++){
    const [ax,ay,az,bx,by,bz]=arcs[a.action][j*(a.maul?4:1)],k=(j-prev.stop)/(stop-prev.stop)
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
 // Shared combat cannot stop the host clock. Hold only the contacting
 // cel and ribbon; leave feet, cancels, cooldowns and warnings live.
 pose(p){
  const h=this.hold
  if(!h||p.id!==this.local||!p.hp||p.action!==h.action)return p
  if(h.time<=0&&p.age>=h.at){this.hold=null;return p}
  const trail=this.trails.get(p.id)
  h.age??=max(h.at,trail?.action===p.action?trail.age:0)
  return {...p,age:max(h.age,p.age-5)}
 }
 event(e,hero){
  const owner=e.key==='cut'||e.key==='guard'?e.by:e.id
  const ally=typeof owner==='string'&&owner!==this.local&&this.local!=null
  const own=hero&&owner===hero.id
  const near=!hero||own||Math.hypot(hero.x-e.x,hero.z-e.z)<4
  if(own&&e.evade)this.glint={...e,t:0}
  if(own&&e.edge&&hero.action===e.action){
   const mark=contact(e,hero)
   if(this.marks.length<7)this.marks.push(mark)
   if(this.hold?.action!==e.action)this.hold={action:e.action,at:mark.age,time:mark.time}
  }
  if(e.kill&&['verena','azrael'].includes(e.kind))this.glory={...e,t:0}
  // A finisher has one shock front, regardless of how many bodies it catches.
  const heavy=e.key==='quake'||e.key==='peal'||e.key==='slam'
  if(!['cut','guard','quake','hurt','slam','peal','impale','perfect'].includes(e.key))return
  if(e.kill&&this.fallen.length<40){
   this.fallen.push({...e,time:0,dead:true})
  }
  const col=e.action==='frost'?'#65f5ff':e.key==='guard'?'#aac8ff':e.key==='peal'?'#65fff3':e.key==='impale'||e.key==='hurt'?'#ff4452':e.key==='perfect'?'#7afbf6':'#ffb04d'
  const y=e.key==='quake'||e.key==='peal'||e.key==='slam'?0:.9
  if(e.key!=='guard'&&near&&!ally&&e.action!=='frost'){
   this.shake=max(this.shake,heavy?6:e.edge&&hero?.maul?3:2)
   if(!this.shared)this.stop=max(this.stop,e.key==='quake'?.086:heavy?.058:.023)
  }
  if(heavy||e.key==='perfect'&&!(own&&e.evade)||e.key==='impale')this.waves.push({...e,t:0,col,ally})
  for(let i=0;i<(ally?4:heavy?26:e.action==='toll'?5:12)&&this.bits.length<350;i++){
   let r=Math.random(),a=(e.a||0)+Math.random()*PI*2,b=r*7+1
   this.bits.push({x:e.x,z:e.z,y:y+(e.loft||0)/.82,ally,t:.16+r*.28,vx:sin(a)*b,vz:cos(a)*b,vy:Math.random()*6-1,col:i%3?col:'#fff9d9'})
  }
 }
 tick(dt){
  if(this.hold&&(this.hold.time-=dt)<-.15)this.hold=null
  this.marks=this.marks.filter(m=>(m.t+=dt)<.19)
  if(this.glint&&(this.glint.t+=dt)>=.46)this.glint=null
  if(this.glory&&(this.glory.t+=dt)>=1.08)this.glory=null
  this.echoes=this.echoes.filter(a=>(a.life-=dt)>0)
  this.fallen=this.fallen.filter(f=>{
   f.time+=dt
   let d=f.kind==='verena'||f.kind==='azrael'||f.kind==='censer'?0:dt*(f.action==='toll'?12:f.action==='cleave'?6:3)*max(0,1-f.time*3)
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
  for(let [id,a] of this.trails){
   const opacity=id===this.local?.93:.48
   for(let i=1;i<a.length;i++){
    let prev=a[i-1],q=a[i],life=max(0,1-(clock-q.t)/.167)
    if(!life)continue
    for(let [r,g,col] of a.maul?[[-.08,1.25,'#690c0e'],[.23,1.06,'#f55d11'],[.86,1,'#fff5bb']]:[[.37,1.12,'#0b465c'],[.63,1.02,'#21a099'],[.944,1,'#fffbc4']]){
     p.fillStyle=col;p.globalAlpha=opacity*life;p.beginPath()
     for(let [pt,t] of [[prev,r],[prev,g],[q,g],[q,r]]){
      let scale=1+(t-1)*min(1,max(0,1-(clock-pt.t)/.167)*1.6)
      p.lineTo((pt.x+scale*(pt.u-pt.x))*u,(pt.y+scale*(pt.v-pt.y))*u)
     }
     p.closePath();p.fill()
    }
   }
  }
  for(let w of this.waves){
   p.strokeStyle=w.col;p.lineWidth=3;p.globalAlpha=(w.ally?.43:1)*(1-w.t/.38)
   let r=(1-(1-w.t/.38)**4)*u*(w.key==='quake'?shockRadius:1.8)
   if(w.key==='quake'){
    p.save();p.translate(w.x*u,w.z*u*depth);p.scale(1,depth)
    p.strokeStyle='#ff7526';p.lineWidth=2.2
    p.beginPath()
    for(let i=0;i<13;i++){
     p.rotate(2*PI/13)
     const side=sin(47*i)*.18*r
     p.moveTo(.15*r,0);p.lineTo(.54*r,side);p.lineTo(.61*r,.53*side)
     p.lineTo(r*(.8+.17*cos(37*i)),side)
    }
    p.stroke()
    const flare=p.createRadialGradient(0,0,0,0,0,r||1)
    flare.addColorStop(0,'#ffdd9d');flare.addColorStop(.45,'#ff681052');flare.addColorStop(1,'#ff530700')
    p.fillStyle=flare;p.fillRect(-r,-r,2*r,2*r)
    p.restore()
   }
   if(w.key==='quake'){
    // A broken gilt rim and rising slate, rather than additional danger circles.
    p.lineWidth=u*.044;p.strokeStyle='#ffc66e'
    for(let i=0;i<7;i++){
     const a=2*PI*i/7
     p.beginPath();p.ellipse(w.x*u,w.z*depth*u,r,r*depth,0,a,a+.68);p.stroke()
    }
    for(let i=0;i<21;i++){
     const a=i*2.4,d=r*(.55+.42*Math.abs(cos(i*79))),h=sin(PI*w.t/.38)*u
     p.save()
     p.translate(w.x*u+sin(a)*d,(w.z*u+cos(a)*d)*depth-h*(.12+.58*Math.abs(sin(i*91))))
     p.rotate(a+w.t*8);p.scale(u*.067,u*.139)
     p.beginPath();p.moveTo(-1,.8);p.lineTo(.61,.57);p.lineTo(.83,-.56);p.lineTo(-.26,-1);p.closePath()
     p.fillStyle='#ffe2a2';p.fill();p.globalCompositeOperation='source-over'
     p.fillStyle='#552433';p.translate(.23,.23);p.fill();p.restore()
    }
   }else{
    p.beginPath();p.ellipse(w.x*u,w.z*depth*u,r,r*depth,0,0,2*PI);p.stroke()
   }
  }
  for(let b of this.bits){
   p.globalAlpha=min(b.ally?.48:1,b.t*6);p.strokeStyle=b.col;p.lineWidth=1.8
   p.beginPath();p.moveTo(b.x*u,(b.z*depth-b.y*.82)*u)
   p.lineTo((b.x-b.vx*.033)*u,((b.z-b.vz*.033)*depth-(b.y-b.vy*.033)*.82)*u)
   p.stroke()
  }
  p.restore()
 }
}

// Only the wielder sees this sight. Draw under enemy warnings; cyan brackets
// rather than the red filled circles that tell the party to move.
export function aimQuake(c,p,u){
 const t=p.age/(timing(p).cleave*.45)
 if(t>=1)return
 const f=impact(p),r=shockRadius*u
 c.save()
 c.translate(f.x*u,f.z*u*depth);c.scale(1,depth)
 c.globalAlpha=.26+.6*t;c.strokeStyle='#87ffeb';c.lineWidth=2
 c.rotate(.5*(1-t))
 for(let i=0;i<4;i++){
  c.rotate(PI/2)
  c.beginPath();c.arc(0,0,r,-.38,.38);c.stroke()
  const x=r*(1-.87*t)
  c.beginPath();c.moveTo(x+.13*u,-.15*u);c.lineTo(x,0);c.lineTo(x+.13*u,.15*u);c.stroke()
 }
 c.restore()
}
