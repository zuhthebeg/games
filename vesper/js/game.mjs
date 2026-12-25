import {loadWarden,drawWarden,depth,unit} from './sprites.mjs'
import {arena} from './court.mjs'
import {Strikes} from './burst.mjs'
import {player,spawn,world,step,dt,duration} from './battle.mjs'
const $=s=>document.querySelector(s),canvas=$('canvas'),ctx=canvas.getContext('2d')
let W,H,U,D,hero,battle,fx,stick,attackID,hit=false,last=0,acc=0,wall=0,done=false,held=new Set(),press=false
function size(){
 W=innerWidth;H=innerHeight;D=Math.min(2,devicePixelRatio);U=Math.max(37,Math.min(W/9.6,H/7.5,74))
 canvas.width=W*D;canvas.height=H*D
}
size();addEventListener('resize',size)
let floor=arena(),sample=await loadWarden()
function reset(){
 hero=player(battle=world(),'self');fx=new Strikes();done=false
 for(let i=0;i<14;i++){
  let a=i*2.39,d=3.6+i*.38
  spawn(battle,d*Math.cos(a),d*Math.sin(a))
 }
 $('#over').hidden=true;held.clear();stick=attackID=null;hit=press=false
}
function input(){
 let x=(held.has('KeyD')||held.has('ArrowRight'))-(held.has('KeyA')||held.has('ArrowLeft'))
 let z=(held.has('KeyS')||held.has('ArrowDown'))-(held.has('KeyW')||held.has('ArrowUp'))
 let out={x:stick?stick.dx/40:x,z:stick?stick.dy/40:z,attack:hit||attackID!=null||held.has('KeyJ'),dodge:press}
 press=hit=false;return out
}
addEventListener('keydown',e=>{held.add(e.code);if(e.code==='Space'&&!e.repeat)press=true})
addEventListener('keyup',e=>held.delete(e.code))
addEventListener('blur',()=>{held.clear();attackID=stick=null;hit=press=false})
canvas.onpointerdown=e=>{if(stick)return;canvas.setPointerCapture(e.pointerId);stick={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0}}
canvas.onpointermove=e=>{if(stick?.id!==e.pointerId)return;stick.dx=e.clientX-stick.x;stick.dy=e.clientY-stick.y}
canvas.onlostpointercapture=e=>{if(stick?.id===e.pointerId)stick=null}
$('#attack').onpointerdown=e=>{e.currentTarget.setPointerCapture(e.pointerId);hit=true;attackID=e.pointerId}
$('#attack').onlostpointercapture=e=>{if(attackID===e.pointerId)attackID=null}
$('#dodge').onpointerdown=()=>press=true
function pose(p){
 return sample({action:p.action,phase:p.action==='run'?p.step:p.action==='idle'?battle.tick%144/144:Math.min(1,p.age/duration[p.action]),heading:p.heading})
}
function ellipse(x,y,a,b,fill){
 ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill()
}
function paint(){
 const u=U,k=u/unit
 ctx.setTransform(D,0,0,D,0,0)
 ctx.fillStyle='#100e1b';ctx.fillRect(0,0,W,H)
 floor(ctx,hero.x,hero.z,W,H,u)
 ctx.save();ctx.translate(W/2-hero.x*u,H/2-hero.z*u*depth)
 const units=[...battle.foes,...battle.players].sort((a,b)=>a.z-b.z)
 for(let a of units){
  let x=a.x*u,y=a.z*u*depth
  ellipse(x,y,u*.54,u*.16,'#0d0917a8')
  if(a.phase==='wind'){
   ctx.save();ctx.translate(x,y);ctx.scale(1,depth)
   ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,2.08*u,Math.PI/2-a.heading-1.08,Math.PI/2-a.heading+1.08)
   ctx.closePath();ctx.fillStyle='#ff213542';ctx.strokeStyle='#ff775a';ctx.lineWidth=1.5;ctx.fill();ctx.stroke();ctx.restore()
  }
 }
 for(let a of units){
  let x=a.x*u,y=a.z*u*depth
  if(!a.kind){
   ctx.strokeStyle='#91ffe2c0';ctx.lineWidth=1.8;ctx.beginPath();ctx.ellipse(x,y,u*.59,u*.59*depth,0,0,Math.PI*2);ctx.stroke()
   drawWarden(ctx,pose(a),x,y,k)
  }else{
   // First hit-test foes; replace with authored enemy flipbooks before release.
   ctx.save();if(a.z>=hero.z&&Math.abs(hero.x-a.x)<.88&&a.z-hero.z<2.51)ctx.globalAlpha=.44;ctx.translate(x,y);ctx.scale(k,k);ctx.rotate(a.stun>0?-.27:0)
   let color=a.stun>0?'#ff9e7e':'#3f1f35'
   ctx.fillStyle=color;ctx.strokeStyle='#100c16';ctx.lineWidth=2;ctx.beginPath()
   for(let [dx,dy] of [[0,-80],[-16,-57],[-22,-22],[-29,-1],[-5,-8],[0,0],[13,-7],[24,-4],[16,-38],[21,-52]])ctx.lineTo(dx,dy)
   ctx.closePath();ctx.stroke();ctx.fill()
   for(let s of [-1,1]){
    ctx.fillStyle='#b06853';ctx.beginPath();ctx.moveTo(s*3,-51);ctx.lineTo(s*22,-38);ctx.lineTo(s*16,-55);ctx.lineTo(s*24,-79);ctx.closePath();ctx.fill()
   }
   ellipse(0,-52,9,15,'#180e23');ellipse(0,-52,3,7,'#ff543b');ellipse(0,-52,1,5,'#ffd992')
   ctx.restore()
  }
 }
 fx.paint(ctx,u,wall)
 ctx.restore()
 let shade=ctx.createRadialGradient(W*.5,H*.5,0,W*.5,H*.5,Math.hypot(W,H)*.57)
 shade.addColorStop(.35,'#06061600');shade.addColorStop(.95,'#060616be');ctx.fillStyle=shade;ctx.fillRect(0,0,W,H)
 if(stick){
  let d=Math.max(1,Math.hypot(stick.dx,stick.dy)/44)
  ellipse(stick.x,stick.y,44,44,'#fff2d527');ellipse(stick.x+stick.dx/d,stick.y+stick.dy/d,17,17,'#fff2d586')
 }
 $('#hp').style.width=100*hero.hp/hero.maxHP+'%'
 $('#mana').style.width=hero.charge+'%'
 $('#label').textContent='잔당  '+battle.foes.length
 $('#dodge').style.opacity=hero.recover?.46:1
}
function frame(now){
 let elapsed=Math.min(.075,(now-last)*.001);last=now;wall+=elapsed;fx.tick(elapsed)
 if(!done)acc+=elapsed*(fx.stop>0?.1:1)
 while(acc>=dt&&!done){
  acc-=dt
  let events=step(battle,{self:input()})
  for(let a of events)fx.event(a)
  fx.stamp(hero,pose(hero),wall)
  if(!hero.hp||battle.foes.length===0){
   done=true;acc=0
   $('#over').innerHTML='<h2>'+(hero.hp?'회랑 확보':'종이 멎었다')+'</h2><button>다시 도전</button>'
   $('#over').hidden=false;$('#over button').onclick=reset
  }
 }
 paint();requestAnimationFrame(frame)
}
reset();requestAnimationFrame(frame)
