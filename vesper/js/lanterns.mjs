// Candle niches around a fallen keeper. The gilt tips mark the exact
// boundary; green, not an interpolated footstep, confirms a connection.
import {reach,channel,shelter} from './aid.mjs'
import {depth} from './sprites.mjs'
const {PI,sin,cos,max,min}=Math,turn=PI*2
export function shrine(c,w,a,u,bits,reduced){
 const r=reach*u,q=(a.revive||0)/channel,color=bits?'#69ffe1':'#ffcf7b'
 c.save()
 c.translate(a.x*u,a.z*u*depth)
 c.save();c.scale(1,depth)
 c.beginPath();c.arc(0,0,r,0,turn)
 c.fillStyle=bits?'#25edc727':'#ffae3522';c.fill()
 c.lineWidth=5;c.strokeStyle='#190f1a';c.stroke()
 c.lineWidth=2;c.strokeStyle=color;c.stroke()
 c.setLineDash([r*.14,r*.09]);c.lineWidth=1.5
 c.beginPath();c.arc(0,0,r*.89,0,turn);c.stroke()
 c.setLineDash([])
 // Twelve diamonds, at most two fills.
 c.beginPath()
 for(let i=0;i<12;i++){
  if(i&&i===Math.ceil(q*12)){c.fillStyle='#e6fff6';c.fill();c.beginPath()}
  c.rotate(PI/6)
  const l=i%3?.09:.19
  c.moveTo(0,r*(1-l));c.lineTo(3,r);c.lineTo(0,r+5);c.lineTo(-3,r);c.closePath()
 }
 c.fillStyle=q>11/12?'#e6fff6':color;c.fill()
 c.restore()
 if(bits){
  for(const [i,p] of w.players.entries())if(bits&1<<i){
   const x=(p.x-a.x)*u,y=(p.z-a.z)*depth*u
   c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x/2,y/2+.48*u,0,0)
   c.lineWidth=4;c.strokeStyle='#0b2330';c.stroke()
   c.lineWidth=2;c.strokeStyle='#92ffec';c.stroke()
   if(!reduced){
    const t=w.tick%24/24
    c.fillStyle='#fffbd1';c.beginPath();c.arc(x*(1-t),y*(1-t)+u*.96*t*(1-t),3,0,turn);c.fill()
   }
  }
 }
 c.restore()
}
// Carry a pair of pierced brass wings through the immunity period.
export function wings(c,p,u,reduced){
 const t=1-p.grace/shelter,q=reduced?1:min(1,t*5),h=reduced?0:sin(q*PI)*.32
 c.save();c.translate(p.x*u,(p.z*depth-.56)*u);c.scale(u,u)
 c.globalAlpha=min(.88,p.grace/16)
 c.lineWidth=.028
 for(const side of [1,-1]){
  c.save();c.scale(side,1)
  const g=c.createLinearGradient(.18,0,.9,-.7)
  g.addColorStop(0,'#006566');g.addColorStop(.53,'#72f5dc');g.addColorStop(1,'#fffad3')
  for(let j=0;j<4;j++){
   let x=.62+.57*q-j*.102,y=-1.09-h+j*.32
   c.beginPath();c.moveTo(.14,.16+j*.06)
   c.quadraticCurveTo(.68,-.12+j*.11,x,y)
   c.quadraticCurveTo(x-.04,y+.73,.23,.33+j*.06);c.closePath()
   c.strokeStyle='#100f1c';c.lineWidth=.061;c.stroke()
   c.fillStyle=g;c.fill();c.strokeStyle='#ffdf96';c.lineWidth=.018;c.stroke()
  }
  c.restore()
 }
 c.restore()
}
export function halo(c,p,u){
 c.save();c.translate(p.x*u,p.z*u*depth)
 c.beginPath();c.ellipse(0,0,.77*u,.77*u*depth,0,-PI/2,-PI/2+turn*p.grace/shelter)
 c.lineWidth=5;c.strokeStyle='#112137';c.stroke()
 c.lineWidth=2.6;c.strokeStyle='#fff0a4';c.stroke()
 c.restore()
}
// Project offscreen seals along the line of sight. Nudge overlaps to
// another slot, reserving the controls, party list and local feet.
export function slot(used,dx,dy,W,H,top,bottom){
 const ox=W/2,oy=H/2
 const ratio=max(1,Math.abs(dx)/(ox-29),-dy/max(10,oy-top),dy/(oy-30))
 const x=ox+dx/ratio,y=oy+dy/ratio
 let best=Infinity,point
 for(let k=0;k<=6;k++){
  for(let j=0;j<(k?12:1);j++){
   const X=max(29,min(W-29,x+39*k*cos(j*PI/6))),Y=max(top,min(H-30,y+39*k*sin(j*PI/6)))
   if(X<W*.05+89&&Y<bottom||X>W*.95-166&&Y>H-(H<=450?186:205))continue
   const cost=(X-x)**2+(Y-y)**2
   if(cost>=best||used.some(p=>Math.hypot(p.x-X,p.y-Y)<38))continue
   best=cost;point={x:X,y:Y}
  }
  if(best<=(39*k)**2)break
 }
 point??={x,y}
 used.push(point)
 return {...point,off:ratio>1,angle:Math.atan2(dy,dx)}
}
export function beacon(c,W,H,used,dx,dy,top,bottom,p,i,bits){
 const {x,y,off,angle}=slot(used,dx,dy,W,H,top,bottom)
 const ink=bits?'#77ffdf':'#ffd381'
 c.save()
 c.translate(x,y)
 if(!off&&Math.hypot(dx+W/2-x,dy+H/2-y)>18){
  c.beginPath();c.moveTo(0,0);c.lineTo(dx+W/2-x,dy+H/2-y)
  c.lineWidth=3;c.strokeStyle='#101125';c.stroke()
  c.lineWidth=1;c.strokeStyle=ink;c.stroke()
 }
 c.beginPath();c.arc(0,0,15,0,turn);c.fillStyle='#120d1d';c.fill()
 c.lineWidth=2;c.strokeStyle=bits?'#266c6a':'#d99147';c.stroke()
 if(p.revive){
  c.beginPath();c.arc(0,0,15,-PI/2,-PI/2+turn*p.revive/channel)
  c.lineWidth=3.5;c.strokeStyle=ink;c.stroke()
 }
 c.fillStyle=ink;c.fillRect(-8,-3,16,4);c.fillRect(-2,-9,4,18)
 // Put the seat below the cross, never beside it like a heal amount.
 c.beginPath();c.arc(-11,11,7.5,0,turn);c.fillStyle='#120d1d';c.fill()
 c.font='bold 11px system-ui';c.textAlign='center';c.fillStyle='#fff2d7';c.fillText(i+1,-11,15)
 if(off){
  c.fillStyle=ink;c.rotate(angle);c.beginPath();c.moveTo(27,0);c.lineTo(18,-6);c.lineTo(18,6);c.closePath()
  c.strokeStyle='#211428';c.lineWidth=3;c.stroke();c.fill()
 }
 c.restore()
}

// An opening lancet window, one leaf per keeper. Rooted at the threshold
// (not the moving player); behind danger marks, never a target indicator.
const light=['','#ff9350','#e1a3ff','#7bf4ef','#ffcd74']
export function ingress(c,w,u,reduced){
 const r=w.run
 if(!r?.stage||reduced)return
 const t=(w.tick-r.since)/34
 if(t<0||t>=1)return
 const hue=light[r.stage],split=1-(1-t)**3
 c.save()
 c.translate(0,[0,2.6,2.6,9,3.4][r.stage]*u*depth)
 c.scale(u,u)
 const beam=c.createLinearGradient(0,-4,0,.12)
 beam.addColorStop(0,hue+'00');beam.addColorStop(.78,hue+'88');beam.addColorStop(1,'#fff4bd')
 for(const [i,p] of w.players.entries()){
  if(p.away)continue
  c.save()
  c.translate((i-(w.players.length-1)/2)*(r.stage===3?1.3:r.stage===4?1.28:1.25),0)
  const f=1-t*t
  c.globalAlpha=.74*f*f
  c.fillStyle=beam
  c.fillRect(-.49,-4,.98,4)
  for(let sign of [-1,1]){
   c.save()
   c.scale(sign,1);c.translate(.52*split,0)
   c.fillStyle=hue+'83';c.strokeStyle='#ffe9ad';c.lineWidth=.028
   c.beginPath();c.moveTo(0,0);c.lineTo(.31,-.21)
   c.quadraticCurveTo(.6,-1.63,0,-2.45)
   c.lineTo(.18,-1.1);c.closePath();c.fill();c.stroke()
   for(let j=0;j<6;j++){
    const h=(t*(1.7+j*.13)+j*.43)%2.75
    c.save();c.translate(.19+.19*sin(2*h+j),-h)
    c.rotate(.2*cos(j+t*4));c.scale(.047,.11)
    c.fillStyle=j%2?hue:'#ffefaf'
    c.beginPath();c.moveTo(0,-1);c.lineTo(1,0);c.lineTo(0,1);c.lineTo(-1,0);c.fill()
    c.restore()
   }
   c.restore()
  }
  c.restore()
 }
 c.restore()
}
