// At the place the locked attack struck, leave an icon of the keeper who
// slipped through. Dye a single actual cel per confirmed dodge. No atlas copy.
import {depth,unit,drawWarden} from './sprites.mjs'
let plate,last
const {sin,cos,PI}=Math
function silver(sample){
 if(!plate){
  plate=document.createElement('canvas')
  plate.width=256;plate.height=160
 }
 if(last===sample.f)return plate
 last=sample.f
 const c=plate.getContext('2d')
 c.clearRect(0,0,256,160)
 drawWarden(c,sample,128,130,1)
 c.globalCompositeOperation='source-atop'
 const g=c.createLinearGradient(0,18,0,132)
 g.addColorStop(0,'#fffacd');g.addColorStop(.28,'#96ffeb85')
 g.addColorStop(.45,'#08aba494');g.addColorStop(1,'#003b5700')
 c.fillStyle=g;c.fillRect(0,0,256,160)
 c.globalCompositeOperation='source-over'
 return plate
}
export function afterglass(c,mark,sample,u,reduced){
 const t=mark.t/.46,f=1-t,ease=1-f*f*f
 c.save();c.translate(mark.x*u,mark.z*depth*u)
 c.scale(u/unit,u/unit)
 const y=-50
 c.globalAlpha=.92*f
 // A gold broken aureole reads even over a red detonation.
 c.lineWidth=2;c.strokeStyle='#ffe79d'
 const radius=reduced?38:24+ease*23
 c.beginPath()
 for(let j=0;j<8;j++){
  const a=j*PI/4+(reduced?0:.37*ease)
  c.moveTo(radius*cos(a),y+radius*sin(a))
  c.arc(0,y,radius,a,a+.51)
 }
 c.stroke()
 c.globalCompositeOperation='lighter'
 if(!reduced){
  const img=silver(sample)
  c.globalAlpha=.85*f
  // Break the image along its lead seams rather than scaling the whole body.
  for(let i=0;i<8;i++){
   const drift=(i-3.5)*t*t*19
   c.drawImage(img,i*32,0,32,160,i*32-128+drift,-130-t*t*(28+18*sin(i*7)),32,160)
  }
 }
 c.globalAlpha=f*f
 for(let j=0;j<8;j++){
  c.save()
  c.translate(0,y);c.rotate(j*PI/4)
  c.translate(0,-radius)
  const reach=j%2?12:24
  c.beginPath();c.moveTo(0,-reach);c.lineTo(4,0);c.lineTo(0,reach*.75);c.lineTo(-4,0)
  c.fillStyle=j%2?'#ffbc50':'#69ffdc';c.fill()
  c.restore()
 }
 c.restore()
}
