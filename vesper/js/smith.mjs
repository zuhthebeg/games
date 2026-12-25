// Cinder guard. Shield tracks the locked azimuth; the hammer ends at the
// same ground point used by the authority. Open shield while recovering.
import {depth} from './sprites.mjs'
import {hammerPoint,hammerRadius} from './battle.mjs'
const {PI,sin,cos,min,max,abs}=Math
const ink='#100e1a',steel='#485063',shadow='#262234',rib='#b9b4a6',gold='#e2a45c',rust='#843d27',hot='#ff511e',sun='#fff3b0'
export function hazard(c,f,u,edge){
 if(f.dead||f.phase!=='wind'&&!(f.phase==='rest'&&f.wait>71))return
 const p=hammerPoint(f),t=f.phase==='wind'?1-f.wait/64:1
 c.save();c.translate(p.x*u,p.z*u*depth);c.scale(u*hammerRadius,u*hammerRadius*depth)
 c.globalAlpha=t<1?1:(f.wait-71)/15
 c.lineWidth=.03;c.strokeStyle=t>.8?'#fff2a3':'#ff633e'
 c.beginPath();c.arc(0,0,1,0,PI*2)
 if(!edge){
  c.fillStyle='#da1b283f';c.fill();c.stroke()
  c.beginPath();c.arc(0,0,t,0,PI*2);c.fillStyle='#ff692350';c.fill()
 }else{
  c.stroke()
  for(let i=0;i<8;i++){
   c.rotate(PI/4)
   c.beginPath();c.moveTo(-.09,1.05);c.lineTo(0,.87);c.lineTo(.09,1.05);c.stroke()
  }
 }
 c.restore()
}
export function smith(c,f,tick,u,hero){
 const s=sin(f.heading),b=cos(f.heading),wind=f.phase==='wind',rest=f.phase==='rest'
 const t=wind?1-f.wait/64:0,fall=wind?max(0,(t-.86)/.14)**2:rest?min(1,f.wait/42):0
 const raised=wind?min(1,t*1.8)*(1-fall):0,open=rest||f.stun
 const foot=rest||wind||f.stun||f.dead?0:sin((tick+f.id)*.16)
 const flash=tick-f.struck<4&&f.struck>=0
 const die=f.dead?min(1,f.time*2.45):0
 function plate(fill,...coords){
  c.beginPath()
  for(let i=0;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1])
  c.closePath();c.fillStyle=fill;c.fill()
 }
 function bar(x,y,X,Y,col,w){
  c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=col;c.lineWidth=w;c.stroke()
 }
 function disc(x,y,r,col){c.beginPath();c.arc(x,y,r,0,PI*2);c.fillStyle=col;c.fill()}
 c.save();c.translate(f.x*u,f.z*u*depth);c.scale(u/100,u/100)
 if(f.z>=hero.z&&abs(f.x-hero.x)<1.21&&f.z-hero.z<3.5)c.globalAlpha=.57
 if(die){c.rotate(die*(sin(f.a)<0?-1:1)*1.47);c.globalAlpha*=1-die}
 const bodyY=-119-6*abs(foot)+24*fall-9*raised+(f.stun?12:0)
 function shield(){
  c.save();c.translate(64*s+30*b,bodyY+35*b+21)
  c.rotate(open?1.14:.08*s)
  c.scale(.42+.6*abs(b),1)
  plate(ink,-64,-65,-50,-46,0,-79,50,-46,64,-65,55,39,0,84,-55,39)
  for(let d of [-1,1]){
   c.save();c.scale(d,1)
   plate(rust,0,-72,50,-40,59,-51,50,36,0,76)
   plate(gold,0,-72,50,-40,59,-51,52,-25,0,-57)
   plate(flash?sun:steel,0,-61,48,-29,41,32,0,68)
   plate(shadow,0,-35,40,-17,33,25,0,58)
   for(let i=0;i<3;i++){
    let y=-24+i*21
    plate(ink,10,y+15,38,y-4,36,y+9,10,y+27)
    plate(open?rust:hot,13,y+17,34,y+3,34,y+7,13,y+22)
    disc(45-i*2,y+9,3,rib)
   }
   c.restore()
  }
  plate(ink,0,-58,16,4,0,63,-16,4)
  plate(gold,0,-53,9,3,0,57,-9,3)
  plate(sun,0,-53,0,57,-9,3)
  disc(0,2,22,ink);disc(0,2,17,rust);disc(0,2,12,open?shadow:hot)
  plate(sun,0,-9,6,1,0,13,-6,1)
  c.restore()
 }
 function hammer(){
  let x=(s*48-b*99)*(1-fall)+s*182*fall-s*94*raised
  let y=(bodyY-62+b*36-101*raised)*(1-fall)+(b*182*depth-25)*fall
  const a=bodyY-12
  bar(-34*b,a,x,y,ink,21);bar(-34*b,a,x,y,gold,10);bar(-34*b,a,x,y,rust,5)
  disc(-34*b*.61+x*.39,a*.61+y*.39,19,ink);disc(-34*b*.61+x*.39,a*.61+y*.39,14,steel)
  c.save();c.translate(x,y);c.rotate(.24*b*(1-fall)-raised*.62)
  plate(ink,-55,-28,-38,-38,37,-38,54,-27,54,26,37,37,-37,37,-55,26)
  plate(steel,-48,-21,-34,-32,34,-32,48,-21,48,21,-48,21)
  plate(rib,-48,-21,-34,-32,34,-32,48,-21)
  plate(shadow,-47,-14,48,-14,48,22,-47,22)
  for(let i of [-38,-27,27,38])bar(i,-23,i,23,raised>.48?sun:gold,6)
  disc(0,0,24,ink);disc(0,0,20,rust);disc(0,0,15,hot);disc(0,0,raised>.48?14:7,sun)
  c.restore()
 }
 if(b<=0)shield()
 if(b<-.22)hammer()
 for(let d of [-1,1]){
  c.save();c.scale(d,1)
  let x=32+d*foot*s*19,y=-11+d*foot*b*14
  bar(27,bodyY+15,x,y,ink,43);bar(27,bodyY+15,x,y,steel,31)
  plate(ink,x-18,y-33,x+16,y-33,x+29,y+9,x-21,y+7)
  plate(steel,x-14,y-32,x+12,y-32,x+20,y,x-17,y)
  plate(rib,x-15,y-30,x+17,y-31,x+14,y-24,x-15,y-20)
  c.translate(0,bodyY)
  plate(ink,-3,-43,43,-63,69,-10,49,48,0,72)
  plate(shadow,0,-40,42,-49,53,-14,38,43,0,62)
  for(let j=0;j<4;j++){
   const y=-26+j*18
   plate(steel,0,y,40,y-13,36,y,0,y+14)
   plate(gold,1,y+12,38,y-3,36,y+2,1,y+16)
  }
  plate(ink,20,-48,46,-92,56,-68,83,-16,63,6,32,-9)
  plate(flash?sun:steel,29,-47,46,-80,74,-24,63,-3,40,-15)
  plate(rib,26,-48,46,-80,57,-59,43,-67)
  plate(gold,29,-43,64,-47,69,-37,29,-32)
  disc(52,-25,9,ink);disc(52,-25,6,hot)
  c.restore()
 }
 c.save();c.translate(s*21,bodyY-53+b*7)
 plate(ink,-37,3,-31,-37,0,-61,29,-40,38,3,19,38,0,48,-22,33)
 plate(flash?sun:steel,-31,2,-27,-31,0,-53,25,-35,31,1,0,35)
 plate(gold,-32,-10,-19,-39,0,-53,0,-44,-18,-29,-20,-10)
 plate(shadow,0,-48,24,-33,30,0,0,37)
 if(b>-.4){
  c.translate(s*10,0)
  plate(ink,-26,-15,0,-10,24,-16,17,18,0,38,-19,17)
  plate(hot,-28,-12,0,-6,25,-12,18,1,0,9,-19,1)
  plate(sun,-22,-9,0,-4,19,-8,0,1)
  for(let i=-1;i<=1;i++)bar(i*8,5,i*7,27-abs(i)*6,gold,4)
 }else{
  disc(0,0,19,ink);disc(0,0,14,hot);disc(0,0,8,sun)
 }
 c.restore()
 if(b>=-.22)hammer()
 if(b>0)shield()
 if(!f.dead){
  bar(-43,-246,43,-246,ink,11)
  bar(-42,-246,-42+84*f.hp/198,-246,open?'#8cffe5':gold,5)
 }
 c.restore()
}
