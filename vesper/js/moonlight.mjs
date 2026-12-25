import {radius,warning,fade} from './bloodmoon.mjs'
import {depth} from './sprites.mjs'
const tau=Math.PI*2

// Ground track beneath sprites, then a thin countdown and a coronet of
// glass above them. The outside line is the actual damage boundary.
export function moonlight(c,w,u,front,reduced){
 const e=w.run?.eclipse
 if(!e)return
 const left=e.at-w.tick,t=1-left/warning,r=radius*u
 const q=Math.max(0,-left/fade)
 for(const {x,z,reflect} of e.marks){
  const hot=left<=12,ink=reflect?'#83ffe2':hot?'#ffe2a0':'#ff8595'
  c.save()
  c.translate(x*u,z*u*depth)
  c.scale(1,depth)
  c.globalAlpha=1-q
  c.lineWidth=1.8
  const circle=a=>{c.beginPath();c.arc(0,0,a,0,tau)}
  if(!front){
   const pool=c.createRadialGradient(0,0,0,0,0,r)
   pool.addColorStop(0,'#2d0417aa')
   pool.addColorStop(.76,reflect?'#00e6b670':hot?'#ff36489e':'#ff0d4a42')
   pool.addColorStop(1,reflect?'#a8ffefde':'#ff2538bf')
   circle(r);c.fillStyle=pool;c.fill()
   c.strokeStyle='#3c0b22';c.lineWidth=5;c.stroke()
   c.rotate(reduced?0:t*.9)
   for(let i=0;i<12;i++){
    c.rotate(tau/12)
    c.fillStyle=ink
    c.beginPath();c.moveTo(-3,r*.88);c.lineTo(0,r*(i%3?.78:.64));c.lineTo(3,r*.88);c.fill()
   }
   c.restore()
   continue
  }
  circle(r);c.strokeStyle=reflect?'#6bfff1':'#ff244a';c.stroke()
  if(left>0){
   c.beginPath();c.arc(0,0,r,-tau*.25,(t-.25)*tau)
   c.lineWidth=3.2;c.strokeStyle=ink;c.stroke()
   c.lineWidth=1.5;c.strokeStyle=hot?'#fff6bd':'#ff6f93'
   if(!reduced){circle(r*(.08+.85*t));c.stroke()}
   // The teeth point inward as the crater fills, not outside its reach.
   for(let i=0;i<4;i++){
    c.rotate(tau/4)
    const length=hot?14:7
    c.beginPath();c.moveTo(-6,r-3);c.lineTo(0,r-length);c.lineTo(6,r-3);c.stroke()
   }
  }else if(!reduced){
   c.scale(1,1/depth)
   const progress=Math.min(1,(q+.06)*3)
   for(let i=0;i<17;i++){
    const a=i*tau/17,x=Math.cos(a)*r*.77,y=Math.sin(a)*r*depth*.77
    const h=r*(.32+.53*(Math.cos(i*34)+1))*progress
    c.fillStyle=reflect?'#06ebd899':'#ff1f4999'
    c.beginPath();c.moveTo(x-4,y);c.lineTo(x*.95,y-h*.83);c.lineTo(x+5,y);c.fill()
    c.strokeStyle=ink;c.lineWidth=i%3?1:2
    c.beginPath();c.moveTo(x,y-h*q);c.lineTo(x*.95,y-h);c.stroke()
   }
  }
  c.restore()
 }
}

// The nearest curse that's actually under your feet is the only one
// that gets a personal tell. It disappears as soon as you walk out.
export function moonSign(c,w,p,u){
 const e=w.run?.eclipse
 if(!p.hp||!e)return
 const left=e.at-w.tick
 if(left<=0||!e.marks.some(m=>Math.hypot(p.x-m.x,p.z-m.z)<=radius))return
 const size=Math.max(11,Math.min(16,u*.31)),hot=left<=10
 c.save()
 c.translate(p.x*u,(p.z*depth-2.06)*u-(w.players.length>1?21:8))
 c.fillStyle='#1b0a18f0'
 c.beginPath();c.arc(0,0,size+1,0,tau);c.fill()
 c.lineWidth=1.5;c.strokeStyle='#ff5261';c.stroke()
 c.beginPath();c.arc(0,0,size,-tau*.25,(.75-left/warning)*tau)
 c.strokeStyle=hot?'#fff1ae':'#ffcab0';c.lineWidth=2.5;c.stroke()
 c.scale(size*.069,size*.069)
 c.beginPath();c.moveTo(3,-10);c.bezierCurveTo(-15,-10,-12,12,1,10)
 c.quadraticCurveTo(8,9,10,3);c.bezierCurveTo(0,10,-8,-5,3,-10)
 c.fillStyle=hot?'#fff6a5':'#ff5256';c.fill()
 c.beginPath();c.moveTo(5,-9);c.lineTo(6,-5);c.lineTo(10,-4);c.lineTo(6,-3);c.lineTo(5,1);c.lineTo(4,-3);c.lineTo(0,-4);c.lineTo(4,-5);c.fill()
 c.restore()
}
