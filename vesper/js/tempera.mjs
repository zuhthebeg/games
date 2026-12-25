// A personal impact accent. Use the nearest captured sweep direction, not
// the enemy's facing, for the ink cut. Heights are screen-space metres.
import {depth,direction,tilt} from './sprites.mjs'
import {timing} from './battle.mjs'
import blade from './arcs.mjs'
import blows from './maul-arcs.mjs'
const {cos,sin,PI,min,max,atan2}=Math
export function contact(e,p){
 const paths=(p.maul?blows:blade)[e.action]
 const len=timing(p)[e.action],scale=p.maul?4:1
 const a=direction(p.heading)*PI/4,c=cos(a),s=sin(a)
 const heavy=e.action==='cleave'
 let best=Infinity,angle=PI/2,at=e.edge
 // Search only forward from first contact to the next two simulation
 // ticks. Freeze on extension rather than on a lifted overhead weapon.
 for(let i=Math.floor(e.edge*80/len);i<=Math.min(46,Math.ceil((e.edge+2)*80/len));i++){
  const [, , ,x,y,z]=paths[i*scale]
  const score=heavy?Math.abs(i-(p.maul?36:34)):1-cos(atan2(x,z)+a-e.a)
  if(score>=best)continue
  best=score;at=i*len/80
  const [,,,nx,ny,nz]=paths[(i+1)*scale]
  angle=atan2(((nz-z)*c-(nx-x)*s)*depth-(ny-y)*cos(tilt),(nx-x)*c+(nz-z)*s)
 }
 const guard=e.key==='guard'
 const hilt=e.hilt&&!guard
 if(hilt)angle=atan2(cos(e.a)*depth,sin(e.a))
 const time=guard?.035:hilt?.051:heavy?p.maul?.082:.064:p.maul?.055:.038
 return {x:e.x,y:e.z*depth-(e.loft||0)-(heavy&&p.maul?.24:.78),angle,
  action:e.action,hilt,age:max(e.edge,at),time,maul:p.maul,guard,heavy,t:0}
}
function nib(c,length,width,ink){
 c.fillStyle=ink;c.beginPath()
 c.moveTo(-length*.71,0);c.lineTo(0,-width);c.lineTo(length,0);c.lineTo(0,width)
 c.closePath();c.fill()
}
export function strokes(c,marks,u,reduced){
 for(const m of marks){
  const t=m.t/.19,f=1-t
  const guard=m.guard,hammer=m.maul&&!guard
  const ink=guard?'#9dafff':hammer?'#ff883b':'#35f4ed'
  c.save();c.translate(m.x*u,m.y*u)
  c.rotate(m.angle)
  const size=u*(m.heavy?1.25:1)*(reduced?.72:1)
  c.scale(size,size)
  c.globalCompositeOperation='source-over'
  c.globalAlpha=f*(reduced?.68:1)
  if(m.hilt){
   // Pair of notched brass guards, flying off along the shove.
   // Keep the core hollow so the helmet reads through body contact.
   const r=reduced?.54:.28+.63*(1-f*f)
   for(const side of [-1,1]){
    c.save();c.scale(1,side)
    for(const [color,width] of [['#231325',.119],['#ffac41',.081],['#fff6cf',.036]]){
     c.strokeStyle=color;c.lineWidth=width*f
     c.beginPath();c.moveTo(r+.29,.08);c.lineTo(r+.05,.27)
     c.quadraticCurveTo(r-.02,.59,r-.54,.57)
     c.lineTo(r-.66,.66);c.stroke()
    }
    c.translate(r+.12,.44);c.rotate(.48)
    nib(c,.22*f,.066*f,'#fff6da')
    c.restore()
   }
   c.translate(r+.32,0)
   nib(c,.47*f,.091*f,'#ffa43d')
   nib(c,.38*f,.042*f,'#fff9dc')
  }else if(hammer){
   // A splintered bronze rosette. Hollow out as the fragments lift.
   for(let i=0;i<9;i++){
    c.rotate(2*PI/9)
    c.save()
    c.translate((reduced?.25:.22+.68*t)*(1+.22*sin(91*i)),0)
    nib(c,i%2?.25:.46,.104*f,'#672027')
    nib(c,i%2?.2:.41,.077*f,ink)
    nib(c,i%2?.12:.33,.044*f,'#fffdd4')
    c.restore()
   }
  }else{
   const len=guard?.55:1.22+.29*t
   c.translate(reduced?0:t*.43,0)
   nib(c,len,.115*f,'#0d182b')
   nib(c,len*.93,.079*f,ink)
   nib(c,len*.81,.039*f,'#fffed9')
   c.rotate(guard?PI/2:1.16)
   nib(c,.51*f,.055*f,ink)
   nib(c,.48*f,.03*f,'white')
  }
  if(!reduced&&t<.5){
   c.globalCompositeOperation='lighter'
   c.globalAlpha=.7*(1-2*t)
   c.rotate(.47)
   nib(c,.55,.18,ink);c.rotate(PI/2);nib(c,.44,.13,'#fffdd6')
  }
  c.restore()
 }
}
