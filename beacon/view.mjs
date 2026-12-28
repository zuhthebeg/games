import * as T from 'three'
import {factory,PI,TAU,V,transform} from './forge.mjs'
import {actors,palette,hex} from './actors.mjs'
import {effects} from './effects.mjs'
import {station} from './station.mjs'
import {target,clamp,dist,enemyStats} from './sim.mjs'

function rescue(F){
 const craft=F.part(b=>{
  b.ball(0xff6425,0,0,0,1.32,1.09,2.54,-.6,14)
  b.ball(0x122c42,0,.2,1.17,1.24,.87,1.51,-.88,16)
  b.rod(0xff923a,[0,.14,-1],[0,.64,-6],.709,.18,-.52)
  b.rod(0xff6425,[0,.52,-5.82],[0,2.1,-6.49],.38,.08)
  b.cyl(0x15273c,0,1.18,0,.19,.98)
  for(const i of [-1,1]){
   b.box(0x263042,i*1.32,-1.31,.22,.11,.104,4)
   b.ball(i<0?0xfe4333:0x64ffdf,i*1.31,0,0,.12,.12,.12,1)
   for(const j of [-1,1])b.rod(0xb2b9aa,[i*.77,-.38,j],[i*1.32,-1.3,j],.08)
  }
 },1,false)
 const rotor=F.part(b=>{for(let i=0;i<3;i++)b.rod(0x192635,[0,0,0],[Math.sin(i*TAU/3)*5.62,0,Math.cos(i*TAU/3)*5.62],.14,.073)},1,false)
 const m=new T.Matrix4()
 return (s,t,fx,lift)=>{
  if(s?.stage!==4)return
  const f=Math.max(0,1-s.age/8)
  m.copy(transform(-f*22,5.2+f*6+lift*6+.36*Math.cos(t*2),21+f*8-lift*12,0,-2.38-lift*1.2,.11*f))
  craft(m);rotor(m,0,1.68,0,0,t*33)
  fx.light(0xffffb2,-f*22,4.6+lift*6,19.3-lift*12,6,.9)
 }
}
export function view(canvas,overlay){
 const renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:false,powerPreference:'high-performance'})
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(45,1,.12,195)
 const U={lamp:{value:new V(0,12.72,-21)},beam:{value:new V()},clock:{value:0},flash:{value:0},on:{value:1}}
 const F=factory(scene,U),fx=effects(scene,U,cam),world=station(scene,F,U),crew=actors(F,fx),heli=rescue(F)
 const ctx=overlay.getContext('2d'),look=new V(),proj=new V()
 let w=0,h=0,t=0,lift=0,slow=0,quality=1,mode=0,wasHome=true,tracked=-1,reduced=false,frameTime=0
 const anchor={x:0,z:0}
 function resize(){
  w=innerWidth;h=innerHeight
  const ratio=Math.min(devicePixelRatio,1.75),max=[550000,1350000,2300000][quality]
  renderer.setPixelRatio(Math.min(ratio,Math.sqrt(max/(w*h))))
  renderer.setSize(w,h,false)
  overlay.width=w*ratio;overlay.height=h*ratio;ctx.setTransform(ratio,0,0,ratio,0,0)
  cam.aspect=w/h
 }
 function camera(s,me,dt){
  const aspect=w/h
  if(!s){
   const f=Math.exp(-t*.58),mobile=aspect<.85
   const cx=5.1+(mobile?.38:1.8)*f+Math.sin(t*.22)*(mobile?.22:.63),cy=(mobile?2.42:2.09)+.48*f,cz=14+2.72*f
   const fov=(mobile?58:46)+f*5
   const scale=Math.tan(fov*PI/360)*aspect
   const bearing=Math.atan2(-cx,cz+21)-Math.atan(scale*(mobile?.49:.34))
   const tilt=mobile?.096:.114
   cam.fov=fov;cam.position.set(cx,cy,cz)
   cam.rotation.order='YXZ';cam.rotation.set(tilt,-bearing,0)
   // Diver stands on the service hatch. Camera cranes away from it on boot.
   const rest=Math.atan2(-5.1,35)-Math.atan(scale*(mobile?.49:.34))+Math.atan(scale*(mobile?-.24:.44))
   const d=mobile?8.42:7.22
   anchor.x=5.1+d*Math.sin(rest);anchor.z=14-d*Math.cos(rest)
   wasHome=true;tracked=-1
  }else{
   const self=s.players[me],p=self.hp?self:s.players.find(p=>p.hp&&!p.off)||self
   tracked=p.id
   const factor=wasHome?1:1-Math.exp(-dt*7.7)
   const boss=s.stage===3
   const wide=clamp(aspect/.85,.44,1)
   // Follow the diver more closely in portrait, but frame both claws at reveal.
   const b=boss?s.boss:null
   const reveal=b?clamp((3.8-s.age)/2.2,0,1):0
   let size=Math.max(boss?26:22,Math.min(40,(boss?19:15.65)/aspect))
   let cx=p.x*(.87-.21*wide),cz=p.z*.789-(boss?1.61:.47)
   if(b){
    const weight=(1-wide)*.45+.22+reveal*.30
    const dx=clamp((b.x-p.x)*weight,-size*aspect*.30,size*aspect*.30)
    cx=p.x+dx
    cz=p.z+clamp((b.z-p.z)*(.36+.20*reveal),-size*.29,4.6)
    if(reveal>0){
     size+=reveal*Math.max(0, (Math.abs(p.z-b.z)+9)*1.24-size)
     cx+=(b.x-cx)*reveal*.35
    }
   }
   const pitch=.937+.091*(1-wide)-.105*reveal,distance=size/(2*Math.tan(.355))
   if(b&&aspect>1.65)cz-=Math.min(2.35,Math.max(0,(p.z-b.z)*.27))
   const pulling=s.over?Math.min(1,dt*2):0
   look.lerp(proj.set(cx,0,cz),reveal>.99?1:factor+pulling*(1-factor))
   const zoom=s.time<0?1+.4*(-s.time/3)**2:1
   const jiggle=reduced?0:fx.shake
   cam.fov=40.68
   cam.position.set(look.x+jiggle*Math.sin(t*61),distance*zoom*Math.sin(pitch),look.z+distance*zoom*Math.cos(pitch)+jiggle*Math.cos(t*78))
   if(lift>0){
    const k=lift*lift*(3-2*lift)
    cam.position.lerp(proj.set(13,7,32),k)
    // Keep the helicopter to the right of the desktop result panel.
    proj.set(w>=900?-22:-9,7.5,-11).lerp(look,1-k)
    cam.lookAt(proj)
   }else cam.lookAt(look)
   wasHome=false
  }
  cam.updateProjectionMatrix();cam.updateMatrixWorld()
 }
 function xy(p,y=0){
  proj.set(p.x,y,p.z).project(cam)
  return [(proj.x*.5+.5)*w,(.5-.5*proj.y)*h]
 }
 function caption(text,x,y,color,size=12){
  ctx.textAlign='center';ctx.font='800 '+size+'px system-ui,sans-serif'
  ctx.lineJoin='round';ctx.strokeStyle='#041320';ctx.lineWidth=4;ctx.strokeText(text,x,y)
  ctx.fillStyle=color;ctx.fillText(text,x,y)
 }
 function bar(p,y,r,amt,c){
  const [x,z]=xy(p,y)
  ctx.fillStyle='#08121dcc';ctx.fillRect(x-r-1,z-1,r*2+2,5)
  ctx.fillStyle=c;ctx.fillRect(x-r,z,r*2*amt,3)
 }
 function marker(p,y,text,c){
  const [tx,ty]=xy(p,y),cx=w/2,cy=h/2
  const top=w<=510?158:h<480?74:121,bottom=h-(h<480?68:123)
  const x=clamp(tx,52,w-52)
  let v=clamp(ty,Math.min(h*.4,top),bottom)
  if(x>w-168&&v>h-105)v=h-105
  const edge=x!==tx||v!==ty
  const angle=edge?Math.atan2(ty-v,tx-x):PI/2
  ctx.save();ctx.translate(x,v);ctx.rotate(angle)
  ctx.beginPath();ctx.moveTo(9,0);ctx.lineTo(-6,8);ctx.lineTo(-2,0);ctx.lineTo(-6,-8);ctx.closePath()
  ctx.strokeStyle='#041526';ctx.lineWidth=3;ctx.stroke();ctx.fillStyle=c;ctx.fill();ctx.restore()
  caption(text,x,v-13,c,13)
 }
 function labels(s,me){
  ctx.clearRect(0,0,w,h)
  if(!s||s.over||s.draft)return
  const self=s.players[me],g=target(s)
  if(s.stage!==3){
   const label=g.guard?'봉쇄갑':s.stage===0?'중계기 '+(s.part+1):s.stage===1?s.carry===-1?'전지':'발전기':s.stage===2?'수송기':'탈출'
   if(!s.tasks)marker(g,1.67,label+' '+Math.round(dist(self,g))+'m',g.guard?'#f3adff':'#ffdf79')
  }
  for(const e of s.enemies)if(e.hp<enemyStats[e.kind][0]||e.guard)bar(e,1.87,13,e.hp/(e.guard?138:enemyStats[e.kind][0]),e.guard?'#cc75ff':'#ff6166')
  if(s.boss)for(const e of s.boss.pieces)if(e.hp&&(s.part?e.kind===6:e.kind<6)){
   bar(e,3.5,29,e.hp/e.max,'#ff6147')
   if(!s.part||dist(self,e)>11)marker(e,3.94,s.part?'핵':'집게','#ffa476')
  }
  for(const p of s.players)if(!p.off){
   if(!p.hp){marker(p,.92,'P'+(p.id+1)+' 구조','#7cffbf');continue}
   const c=hex(palette[p.id]),[x,y]=xy(p,2.72)
   bar(p,2.52,18,p.hp/p.max,p.hp<p.max*.27?'#ff5748':c)
   if(p.id!==me||s.age<5)caption(p.id===me?'나':'P'+(p.id+1),x,y-4,c)
  }
  if(fx.hurt>.01){
   const grad=ctx.createRadialGradient(w*.5,h*.5,h*.2,w*.5,h*.5,Math.hypot(w,h)*.5)
   grad.addColorStop(0,'#ff331100');grad.addColorStop(1,'#ff331196')
   ctx.fillStyle=grad;ctx.globalAlpha=fx.hurt;ctx.fillRect(0,0,w,h);ctx.globalAlpha=1
  }
 }
 function render(s,me,dt){
  t+=dt
  lift=s?.over===1&&!reduced?Math.min(1,lift+dt*.23):0
  if(!mode&&dt<.3&&dt>0){
   frameTime+=dt
   slow+=(dt>.038?1:-.43);slow=clamp(slow,-48,18)
   if(frameTime>2&&((slow>=17&&quality>0)||(slow<=-47&&quality<1))){
    quality+=slow>0?-1:1;w=0;frameTime=slow=0
   }
  }
  if(w!==innerWidth||h!==innerHeight)resize()
  camera(s,me,dt);F.reset()
  fx.begin(t,dt,!quality);U.clock.value=t
  U.on.value=s?[.22,.4,.66,.9,1.32][s.stage]:1
  if(reduced)U.flash.value*=.14
  world(t,fx,s);crew.draw(s,t,dt,s?null:anchor);heli(s,t,fx,lift)
  if(s)fx.play(s)
  fx.flush(dt);F.flush(quality>0||!s)
  renderer.render(scene,cam);labels(s,me)
 }
 return {render,event(e,me){if(!e.k)crew.shoot(e.i);fx.event(e,me)},reset(){wasHome=true;lift=0;fx.reset()},
  settings(m,reduce){mode=m;quality=[1,0,2][mode];reduced=reduce;w=0},
  stats(){return {quality,tracked,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,
   resolution:[canvas.width,canvas.height],hero:xy(anchor,1.6),lamp:xy({x:0,z:-21},12.72)}}}
}
