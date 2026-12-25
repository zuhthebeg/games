// The tongueless Cantor. Jointed gilt organ vanes, wax tear, a hollow mitre,
// and floating indigo vestments. Local coordinates in hundredths of a metre.
import {depth} from './sprites.mjs'
import {reach,fallRadius} from './battle.mjs'
const {PI,sin,cos,min,max}=Math,turn=2*PI
const ink='#150f21',gold='#dea05e',pale='#ffeca4',rust='#834032',wine='#6e1235'
function poly(c,fill,stroke,...pts){
 c.beginPath()
 for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
 if(fill){c.closePath();c.fillStyle=fill;c.fill()}
 if(stroke){c.strokeStyle=stroke;c.stroke()}
}
function arc(c,x,y,r,color,width=1,start=0,end=turn){
 c.lineWidth=width;c.strokeStyle=color;c.beginPath();c.arc(x,y,r,start,end);c.stroke()
}
function blaze(c,x,y,r,color){
 let l=c.createRadialGradient(x,y,0,x,y,r)
 l.addColorStop(0,color);l.addColorStop(1,'#ff260000')
 c.fillStyle=l;c.fillRect(x-r,y-r,2*r,2*r)
}
export function drawCantor(c,f,tick,u,hero){
 const t=tick/19+f.id,wind=f.phase==='wind',attack=wind?1-f.wait/57:f.phase==='rest'?max(0,(f.wait-61)/15):0
 const lift=sin(attack*PI/2),dead=f.dead?min(1,f.time*2.4):0
 const side=sin(f.heading),front=cos(f.heading)
 c.save();c.translate(f.x*u,f.z*u*depth);c.scale(u/100,u/100)
 if(f.z>=hero.z&&Math.abs(hero.x-f.x)<.82&&f.z-hero.z<3)c.globalAlpha=.5
 if(f.dead){c.globalAlpha*=1-dead*.93;c.rotate(dead*(sin(f.a)>0?1:-1)*1.3);c.scale(1,1-dead*.61)}
 if(f.stun)c.rotate(-.19*min(1,f.stun/6))
 c.translate(0,-108+6*sin(t)-20*lift)
 c.lineJoin='round'
 const shine=f.stun&&tick-f.struck<4
 // Reliquary halo, spikes and paired folding pipes.
 arc(c,0,-37,34,ink,6)
 arc(c,0,-37,35,gold,2.4)
 arc(c,0,-37,29,rust,2)
 for(let i=-3;i<=3;i++){
  c.save();c.translate(0,-37);c.rotate(i*.42)
  c.lineWidth=2;poly(c,pale,rust,-3,-34,0,-45-i%2*4,3,-34,0,-29)
  c.restore()
 }
 for(let dir of [-1,1]){
  c.save();c.scale(dir,1)
  c.translate(17,1);c.rotate(.15-.66*lift+.06*cos(t))
  for(let j=3;j>=0;j--){
   const x=j*10+6,y=-56+j*14+sin(t+j)*3-lift*j*8
   c.lineWidth=3
   poly(c,rust,ink,x-8,19-j*3,x,y,x+12,y-10,x+7,10-j*2,x,35-j*5)
   poly(c,gold,null,x-6,15,x,y,x+5,y-4,x+1,9-j*2)
   poly(c,pale,null,x,y,x+12,y-10,x+11,y-5,x,y+4)
   poly(c,ink,null,x+1,y+9,x+6,y+5,x+4,y+18)
   poly(c,wind?'#ff3930':'#4c2231',null,x+4,y+19,x+7,y+15,x+5,4)
  }
  c.restore()
 }
 // Tattered hems and split mantle flutter independently of the upper shell.
 const silk=c.createLinearGradient(-34,0,35,0)
 silk.addColorStop(0,'#a78cbe');silk.addColorStop(.18,'#53496e');silk.addColorStop(.48,ink);silk.addColorStop(.88,'#482f58');silk.addColorStop(1,'#b85b71')
 for(let j=-2;j<=2;j++){
  const x=j*11,tip=x*1.42+sin(t*1.8+j)*9-side*9,y=90-Math.abs(x)+cos(t+j)*7
  c.lineWidth=3;poly(c,silk,ink,x-10,-5,x+9,0,tip+6,y-19,tip+12,y-8,tip+2,y-11,tip-3,y+8,tip-8,y-21)
  poly(c,j%2?rust:gold,null,x+2,2,tip+4,y-19,tip-1,y-11)
 }
 c.lineWidth=4;poly(c,shine?pale:wine,ink,-25,-11,-18,3,-6,47,1,70,17,24,24,-8)
 poly(c,'#e42a40',null,-16,0,0,42,16,-1,0,58)
 for(let dir of [-1,1]){
  c.save();c.scale(dir,1)
  c.lineWidth=3;poly(c,gold,ink,0,29,19,-20,35,-10,25,4,10,17,0,43)
  poly(c,pale,null,4,25,19,-19,34,-10,19,-12)
  poly(c,rust,null,8,23,23,-8,29,-7)
  // Gloved hands hold a floating ruby between them.
  c.translate(25,0);c.rotate(.31-lift*1.5)
  poly(c,silk,ink,-9,2,7,-6,15,29,2,49,-9,26)
  poly(c,gold,ink,-8,19,11,21,15,28,-7,27)
  poly(c,pale,ink,-6,27,9,28,7,35,-1,38,-10,33)
  c.restore()
 }
 c.save();c.translate(side*10,-32)
 c.lineWidth=4;poly(c,shine?pale:gold,ink,-17,6,-23,-32,-10,-23,0,-46,10,-21,22,-31,17,6,0,38)
 poly(c,'#744139',null,0,-44,9,-13,19,-26,14,4,0,32)
 poly(c,pale,null,-18,-24,-7,-10,0,-42,2,-8,17,-20,0,0)
 if(front>-.4){
  c.translate(side*4,0)
  poly(c,ink,null,-13,-5,0,0,13,-7,9,10,0,26,-10,9)
  poly(c,'#ff3447',null,-11,1,11,-2,0,9)
  poly(c,pale,null,-7,1,7,0,0,4)
 }else poly(c,wine,null,-6,-9,0,-27,6,-9,0,20)
 c.restore()
 const y=19-4*sin(t)
 blaze(c,0,y,28+lift*45,'#ff1d23f0')
 c.lineWidth=2;poly(c,wind?pale:'#ff5142',pale,0,y-12,6,y,0,y+12,-6,y)
 c.restore()
}

// Circle and countdown share the damage radius exactly. Rim is repeated over effects.
export function sigil(c,f,u,edge=false){
 const wind=f.phase==='wind',post=f.phase==='rest'&&f.wait>58
 if(f.dead||(!wind&&!post))return
 let x=f.tx*u,y=f.tz*u*depth,r=fallRadius*u,q=wind?1-f.wait/57:1,age=76-f.wait
 c.save();c.translate(x,y)
 if(post)c.globalAlpha=1-age/18
 c.save();c.scale(1,depth)
 if(!edge){
  blaze(c,0,0,r,wind?'#ff002864':'#ff6514')
  arc(c,0,0,r*.84,'#ff132735',r*.3)
  for(let i=0;i<8;i++){
   c.rotate(PI/4);poly(c,'#ff4229ab',null,-r*.065,r*.85,0,r*.57,r*.065,r*.85,0,r*1.13)
  }
 }else{
  arc(c,0,0,r,'#3f091bcd',5)
  arc(c,0,0,r,q>.83?pale:'#ff4c43',2.4)
  arc(c,0,0,r*(1-q)+.1,'#ffb274',1.8)
  for(let i=0;i<4;i++){
   c.rotate(PI/2)
   poly(c,pale,null,0,r*.82,r*.07,r*1.07,-r*.07,r*1.07)
  }
 }
 c.restore()
 if(edge&&q>.62){
  if(wind)c.globalAlpha=(q-.62)/.38
  c.translate(0,wind?-u*(.32+max(0,(1-q)*7))**2:age*u*.012)
  blaze(c,0,0,.76*u,'#ff4b2195')
  c.scale(u/100,u/100)
  c.lineWidth=3
  poly(c,'#ff2e20',wine,0,5,-17,-50,-6,-42,0,-190,6,-42,17,-50)
  poly(c,'#fff8ba',null,0,3,-9,-41,0,-34,0,-155,5,-34,11,-42)
 }
 c.restore()
}

// A turquoise stained-glass rose contracts into the keeper's sword.
export function bell(c,a,u,mine){
 let q=min(1,a.age/31),r=reach*u
 c.save();c.translate(a.x*u,a.z*u*depth);c.scale(1,depth)
 c.globalAlpha=(mine?.95:.39)*min(1,a.age/6,(48-a.age)/13)
 c.globalCompositeOperation='lighter'
 const k=q<1?1-q**3*.78:.22+.85*(1-(1-(a.age-31)/17)**4)
 arc(c,0,0,r,'#52cfba80',2)
 arc(c,0,0,r*k,'#8dfad9',q<1?2:4)
 arc(c,0,0,r*k*.93,'#ffce78',1.2)
 c.rotate(q*1.1)
 for(let j=0;j<12;j++){
  c.rotate(PI/6)
  poly(c,'#09504b66','#40cab18a',0,r*k,-.14*r*k,.76*r*k,0,.24*r*k,.14*r*k,.76*r*k)
  poly(c,pale,null,0,r,-.015*r,.94*r,0,r*.89,.015*r,.94*r)
  let d=((j*.37+1-q)%1)*r
  c.lineWidth=2;poly(c,null,'#c8ffdf',0,d,5,d+r*.09)
 }
 c.restore()
}

// Spectral bronze bell. Scale falls with the last fifth of the cast; an
// engraved split down its shell aligns with the break in the nave's bell.
export function apparition(c,a,u,mine){
 const q=min(1,a.age/31),age=max(0,a.age-31)
 const alpha=min(1,q*3,(16-age)/12)
 if(alpha<=0)return
 c.save()
 c.translate(a.x*u,a.z*u*depth-u*(.38+2.38*(1-q**6)))
 c.globalCompositeOperation='lighter'
 c.globalAlpha=alpha*(mine?.67:.24)*(1-.72*min(1,age/4))
 c.scale(u/67,u/67)
 c.rotate(.11*sin(q*PI*2))
 const g=c.createLinearGradient(-72,0,72,0)
 for(let [x,color] of [[0,'#67fff6'],[.13,'#067b70'],[.29,'#486648'],[.36,'#8a8557'],[.5,'#032532'],[.8,'#003031'],[.92,'#2aa298'],[1,'#fef3b6']])g.addColorStop(x,color)
 arc(c,0,-111,14,'#eba95e',4)
 c.lineWidth=1.5
 c.beginPath();c.moveTo(-74,-2)
 c.bezierCurveTo(-40,-29,-67,-95,0,-104)
 c.bezierCurveTo(67,-95,40,-29,74,-2)
 c.quadraticCurveTo(0,17,-74,-2);c.closePath()
 c.fillStyle=g;c.fill();c.strokeStyle='#74ffe2';c.stroke()
 for(let [h,w] of [[-78,41],[-74,43],[-34,53],[-28,54],[-10,68],[0,74]]){
  c.beginPath();c.moveTo(-w,h);c.quadraticCurveTo(0,h+16,w,h)
  c.strokeStyle=h===-10?pale:'#85fdec';c.lineWidth=h===-10?4:1.6;c.stroke()
 }
 for(let i=-2;i<=2;i++){
  let x=i*18,y=-47-i*i
  poly(c,null,pale,x-8,y,x,y-17,x+8,y,x,y+16,x-8,y)
 }
 poly(c,pale,null,19,-82,11,-52,24,-43,9,-24,16,5,9,5,3,-26,20,-42,8,-49)
 c.restore()
}

// Receding glass fracture under the impact rather than a full-screen flash.
export function fracture(c,w,u){
 const life=min(1,w.t/.38),reach=u*(1-(1-life)**5)
 c.save();c.translate(w.x*u,w.z*u*depth);c.scale(1,depth)
 c.globalAlpha=.92*(1-life)
 for(let i=0;i<13;i++){
  const r=reach*(3.3+sin(i*12.31))
  c.rotate(turn/13)
  c.lineWidth=2
  poly(c,'#22635e','#0c1225',0,0,r*.34,-11,r*.56,4,r*.61,-7,r,-13,r*.57,2,r*.52,16,r*.33,1)
  poly(c,null,'#ffffcd',0,0,r*.34,-7,r*.56,7,r*.61,-5,r,-13)
  poly(c,null,'#9effe6',r*.56,7,r*.73,14,r*.79,36)
 }
 c.restore()
}
