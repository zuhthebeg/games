import {depth} from './sprites.mjs'
import {tombs} from './vigil.mjs'
import {beneath,rite,wind,fade,half,arm} from './knell.mjs'
const {sin,cos,PI,min,max}=Math,tau=2*PI
// A single silhouette per tomb, cut in half-tones at the ridge.
// Coordinates are in the same local 54 px units as the stone plinth.
export function reliquary(c,index,y,ink,t){
 c.save()
 c.translate(0,y)
 const dark='#150e22',gold='#b47338',light='#ffe1a2'
 function cut(fill,points,stroke=dark,n=1.5){
  c.beginPath()
  for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
  c.closePath();c.fillStyle=fill;c.fill()
  if(stroke){c.strokeStyle=stroke;c.lineWidth=n;c.stroke()}
 }
 function gem(x,y,r){
  cut(ink,[x,y-r*1.44,x+r,y,x,y+r*1.44,x-r,y],light,1)
  cut('#fffcec',[x,y-r,x,y+r*.57,x-r*.61,y],null)
 }
 if(index===0){
  cut('#7993af',[-7,-15,7,-15,6,16,0,33,-6,16],light)
  cut('#fef4df',[-6,-12,0,-12,0,29,-6,15],null)
  cut('#684022',[-4,-39,4,-39,4,-17,-4,-17],light)
  for(let i=0;i<4;i++)cut(gold,[-4,i*4-36,4,i*4-38,4,i*4-36,-4,i*4-34],null)
  cut(gold,[-24,-23,-12,-17,12,-17,24,-23,19,-12,9,-13,0,-6,-9,-13,-19,-12],light)
  gem(0,-15,6);gem(0,-41,4)
  cut(ink,[0,-3,2,5,0,17,-2,5],'#976644',.85)
 }else if(index===1){
  for(const s of [-1,1]){
   c.strokeStyle=light;c.lineWidth=1.25;c.beginPath()
   c.moveTo(0,-36);c.lineTo(s*17,0);c.lineTo(s*14,18);c.stroke()
   gem(s*14,19,2)
  }
  cut('#51304b',[-18,-1,-8,-7,0,-25,8,-7,18,-1,12,12,0,20,-12,12],light)
  cut(gold,[-20,-4,-9,-8,0,-22,0,18,-12,10,-14,1],null)
  cut(ink,[-20,-3,20,-3,16,2,-16,2],light)
  gem(0,6,6);gem(0,-33,4)
  for(const s of [-1,1]){
   c.strokeStyle=ink+'bc';c.lineWidth=2.2;c.beginPath()
   c.moveTo(s*11,-8);c.bezierCurveTo(s*32,-20,s*(5+6*sin(t*.06)),-27,s*20,-44);c.stroke()
  }
 }else{
  cut(gold,[-25,-6,-14,10,-5,15,-10,24,10,24,5,15,14,10,25,-6,10,0,-10,0],light)
  for(let i=-1;i<=1;i++){
   const x=i*10,h=(i?27:45)+sin(t*.13+i*2)*6
   c.beginPath();c.moveTo(x-7,1)
   c.bezierCurveTo(x-14,-15,x+2,-17,x-5+i*6,-h)
   c.bezierCurveTo(x+9,-h*.53,x+14,-3,x+4,1)
   c.fillStyle=i?'#179acf':ink;c.fill()
   c.lineWidth=1.3;c.strokeStyle=ink;c.stroke()
  }
  cut('#fffef3',[-6,0,0,-20,6,0],null)
  cut('#5e3650',[-18,2,18,2,9,10,-9,10],light)
  gem(0,8,5)
 }
 c.restore()
}
function boundary(c,r){
 c.beginPath()
 if(r.site===1){
  for(let j=0;j<4;j++){
   c.lineTo(-half,-arm);c.lineTo(half,-arm);c.lineTo(half,-half)
   c.rotate(PI/2)
  }
  c.closePath()
 }else{
  c.arc(0,0,r.outer,0,tau)
  if(r.inner){c.moveTo(r.inner,0);c.arc(0,0,r.inner,0,tau,true)}
 }
}
function sigils(c,r,t,ink){
 // Four opposing blade tips / shelter shields / inward and outward embers.
 const n=r.site===1?4:r.site===2?8:20
 c.fillStyle=ink
 for(let i=0;i<n;i++){
  c.save();c.rotate(i*tau/n)
  if(r.site===1){
   c.translate(0,-arm+.25)
   c.beginPath()
   for(const [x,y] of [[0,3.3],[-.16,2.68],[-.16,.62],[-.55,.53],[-.47,.34],[-.08,.4],[0,0],[.08,.4],[.47,.34],[.55,.53],[.16,.62],[.16,2.68]])c.lineTo(x,y)
   c.fill()
   c.fillStyle='#722443';c.fillRect(-.055,.76,.11,1.8)
   c.fillStyle=ink;c.fillRect(-.03,3.44,.06,t*2.5)
  }else if(r.site===2){
   c.translate(0,-r.outer+.46)
   c.beginPath();c.moveTo(-.22,-.2);c.lineTo(.22,-.2);c.lineTo(.17,.05);c.lineTo(0,.24);c.lineTo(-.17,.05);c.closePath();c.fill()
   c.fillStyle='#136e67';c.fillRect(-.036,-.16,.072,.29);c.fillRect(-.124,-.086,.25,.065)
  }else{
   c.translate(0,-r.outer+.32)
   c.beginPath();c.moveTo(-.16,0);c.lineTo(0,.44);c.lineTo(.16,0);c.lineTo(0,.16);c.fill()
   if(r.inner){c.translate(0,r.outer-r.inner-.64);c.rotate(PI)
    c.beginPath();c.moveTo(-.16,0);c.lineTo(0,.44);c.lineTo(.16,0);c.fill()}
  }
  c.restore()
 }
}
// Shards are upright in screen space; only the footprint is foreshortened.
function eruption(c,r,q,ink){
 for(let i=0;i<32;i++){
  const a=r.site===1?r.angle+(i%4)*PI/2:i*tau/32
  const d=r.site===1?1+Math.floor(i/4)*.73:r.outer-(i%2?.25:1.1)
  const x=cos(a)*d,z=sin(a)*d*depth,h=(.8+.55*cos(i*163))*min(1,.42+q*4)
  c.save()
  c.translate(x,z)
  if(r.site===3){
   // A blue core breaks into a bent tongue and two embers. The outer
   // edge stays at the struck radius rather than growing into safe ground.
   const bend=.23*sin(i*65+q*6)
   c.scale(1,h*1.32)
   c.beginPath();c.moveTo(-.23,0)
   c.bezierCurveTo(-.46,-.31,.14,-.5,bend,-1.19)
   c.quadraticCurveTo(.31,-.62,.2,-.34)
   c.lineTo(.39,-.53);c.quadraticCurveTo(.36,-.14,.16,0)
   c.fillStyle='#1fbaffce';c.fill()
   c.beginPath();c.moveTo(-.16,0)
   c.quadraticCurveTo(-.2,-.29,bend*.5,-.65)
   c.lineTo(.14,0);c.fillStyle='#b8fff9';c.fill()
   c.fillStyle='#fff9cc';c.fillRect(bend,-1.32-q,.05,.15)
   c.fillRect(.26,-.75-q,.04,.1)
  }else if(r.site===1){
   c.scale(1,h*1.5)
   c.beginPath();c.moveTo(-.14,0);c.lineTo(-.1,-.76)
   c.lineTo(0,-1.12);c.lineTo(.1,-.76);c.lineTo(.14,0)
   c.fillStyle=ink;c.fill()
   c.beginPath();c.moveTo(0,0);c.lineTo(0,-1.12);c.lineTo(.095,-.76);c.lineTo(.14,0)
   c.fillStyle='#fffbe9';c.fill()
   c.fillStyle='#ffe497';c.fillRect(-.22,-.17,.44,.06)
  }else{
   c.beginPath();c.moveTo(-.12,0);c.lineTo(-.05,-h*.5)
   c.lineTo(.14*sin(i),-h);c.lineTo(.12,0)
   c.fillStyle=ink+'ae';c.fill()
  }
  c.restore()
 }
}
export function epitaph(c,w,u,front,reduced){
 const r=rite(w)
 if(!r)return
 const s=tombs[r.site-1],t=min(1,1-r.left/wind),q=max(0,-r.left/fade)
 const safe=r.site===2||w.run.answer===w.tick+r.left,hot=r.left<=14
 const ink=safe?'#84ffe3':hot?'#ffe698':'#ff815c'
 c.save()
 c.translate(s.x*u,s.z*u*depth);c.scale(u,u)
 c.globalAlpha=1-q
 c.save()
 c.scale(1,depth);c.rotate(r.angle)
 boundary(c,r)
 if(!front){
  c.fillStyle=safe?'#14b99e55':r.left<=0&&r.site===3?'#41d5ff58':hot?'#ff3d226b':'#b3153057';c.fill()
  c.strokeStyle='#170b1dcc';c.lineWidth=6/u;c.stroke()
  if(r.left>0)sigils(c,r,t,ink)
 }else{
  c.strokeStyle=ink;c.lineWidth=(hot?2.65:1.8)/u;c.stroke()
  if(r.left>0){
   c.strokeStyle=safe?'#edfff5':'#fff5ca';c.lineWidth=3/u
   if(r.site===1){
    for(let j=0;j<4;j++){
     c.rotate(PI/2);c.beginPath()
     c.moveTo(-half,-arm+(arm-half)*t);c.lineTo(-half,-arm)
     c.lineTo(half,-arm);c.lineTo(half,-arm+(arm-half)*t);c.stroke()
    }
   }else{
    c.beginPath();c.arc(0,0,r.outer,-PI/2,-PI/2+t*tau);c.stroke()
   }
  }
 }
 c.restore()
 if(!front&&r.left<=0&&!reduced)eruption(c,r,q,safe?ink:r.site===3?'#7ceaff':'#ffa349')
 c.restore()
}

// Local feet alone decide this badge. No UI timer or speculative damage.
// Linger neither after leaving the footprint nor during the lunar warning.
export function omen(c,w,p,u){
 if(!p.hp||w.run.eclipse?.at>w.tick)return
 const r=rite(w)
 if(!r||r.left<=0||!beneath(r,tombs[r.site-1],p))return
 const size=max(11,min(16,u*.31)),guard=r.site===2
 const color=guard?'#85ffe1':r.left<=14?'#ffe2a0':'#ff694a'
 c.save()
 c.translate(p.x*u,(p.z*depth-2.06)*u-(w.players.length>1?21:8))
 c.scale(size,size);c.lineWidth=1.6/size
 c.beginPath();c.arc(0,0,1,0,tau)
 c.fillStyle=guard?'#082f30':'#320f22';c.fill()
 c.strokeStyle=guard?'#21beac':'#ee4940';c.stroke()
 c.beginPath();c.arc(0,0,1,-PI/2,-PI/2+tau*(1-r.left/wind))
 c.lineWidth=3/size;c.strokeStyle='#fff6cd';c.stroke()
 c.fillStyle=color
 if(guard){
  c.beginPath();c.moveTo(-.51,-.52);c.lineTo(.51,-.52);c.lineTo(.4,.28)
  c.lineTo(0,.65);c.lineTo(-.4,.28);c.fill()
  c.fillStyle='#126561';c.fillRect(-.075,-.37,.15,.74);c.fillRect(-.29,-.19,.58,.14)
 }else if(r.site===1){
  for(let sign of [-1,1]){
   c.save();c.rotate(sign*.78);c.fillRect(-.09,-.49,.18,1.21)
   c.fillRect(-.32,.28,.64,.14)
   c.beginPath();c.moveTo(-.09,-.48);c.lineTo(0,-.79);c.lineTo(.09,-.48);c.fill()
   c.restore()
  }
 }else{
  c.beginPath();c.moveTo(0,.62);c.bezierCurveTo(-.89,.56,-.31,-.39,-.2,-.79)
  c.quadraticCurveTo(-.1,-.35,.16,-.18);c.lineTo(.36,-.48)
  c.bezierCurveTo(.57,-.07,.6,.55,0,.62);c.fill()
  c.fillStyle='#fffbe1';c.beginPath();c.moveTo(0,0);c.lineTo(-.14,.38);c.lineTo(.14,.38);c.fill()
 }
 c.restore()
}
